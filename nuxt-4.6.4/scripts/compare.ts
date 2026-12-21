// versions/* の本番ビルドを同時に立て、同じ要求を送って結果を比べる
// 先に `pnpm build` を済ませておく。結果は results/<版>.json と画面の表に出す
import { spawn } from 'node:child_process'
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const versions = readdirSync(join(root, 'versions')).sort()
const BASE_PORT = 3401

// エラーのページで、本文のどこかに残っているかを見る文字列
const MARKERS = {
  'new Error の説明': 'dummy-secret',
  'createError の message': 'createError で作った説明',
  'createError の data': 'data に入れた値',
  'API の message': 'API の中の説明',
  'API の data': 'API の data',
} as const

function decode(s: string) {
  return s.replace(/&quot;/g, '"').replace(/&#39;/g, '\'').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
}

async function waitReady(base: string) {
  for (let i = 0; i < 100; i++) {
    try {
      await fetch(`${base}/api/ping`)
      return
    }
    catch {
      await new Promise(r => setTimeout(r, 100))
    }
  }
  throw new Error(`${base} が立ち上がらない`)
}

async function checkErrors(base: string) {
  const out: Record<string, unknown> = {}
  for (const page of ['/error-plain', '/error-create', '/error-404', '/error-fetch', '/error-fetch-wrap', '/error-fetch-pick']) {
    const html = await fetch(base + page, { headers: { accept: 'text/html' } })
    const body = await html.text()
    const pre = body.match(/<pre id="err">([\s\S]*?)<\/pre>/)?.[1]
    const json = await fetch(base + page, { headers: { accept: 'application/json' } })
    out[page] = {
      status: html.status,
      // エラーページ(error.vue)に届いた値
      shown: pre ? JSON.parse(decode(pre)) : null,
      // HTML のどこか(埋め込みデータを含む)に残っていた文字列
      leftInHtml: Object.entries(MARKERS).filter(([, m]) => body.includes(m)).map(([k]) => k),
      json: { status: json.status, body: (await json.text()).slice(0, 400) },
    }
  }
  return out
}

async function twice(base: string, path: string, method = 'GET') {
  const res = []
  for (let i = 0; i < 2; i++) {
    const r = await fetch(base + path, { method })
    const body = method === 'HEAD' ? '' : await r.text()
    res.push({
      status: r.status,
      n: body ? (JSON.parse(body) as { n: number }).n : null,
      cacheControl: r.headers.get('cache-control'),
      setCookie: r.headers.has('set-cookie'),
    })
  }
  return {
    // 2 回目の n が 1 回目と同じなら、2 回目はキャッシュから返った
    cached: res[0].n !== null && res[0].n === res[1].n,
    responses: res,
  }
}

async function checkCache(base: string) {
  return {
    'GET plain': await twice(base, '/api/swr/plain'),
    'POST plain': await twice(base, '/api/swr/plain', 'POST'),
    'GET cookie': await twice(base, '/api/swr/cookie'),
    'GET private': await twice(base, '/api/swr/private'),
    'GET nostore': await twice(base, '/api/swr/nostore'),
  }
}

async function checkEncodedSlash(base: string) {
  const out: Record<string, unknown> = {}
  for (const path of ['/api/ping', '/api%2Fping', '/api%2fping']) {
    const r = await fetch(base + path)
    out[path] = { status: r.status, rule: r.headers.get('x-kensho-rule') }
  }
  return out
}

const servers = versions.map((v, i) => {
  const port = BASE_PORT + i
  const p = spawn('node', ['.output/server/index.mjs'], {
    cwd: join(root, 'versions', v),
    env: { ...process.env, PORT: String(port), HOST: '127.0.0.1', NODE_ENV: 'production' },
    stdio: 'ignore',
  })
  return { v, base: `http://127.0.0.1:${port}`, p }
})

try {
  const results = await Promise.all(servers.map(async ({ v, base }) => {
    await waitReady(base)
    return {
      version: v,
      errors: await checkErrors(base),
      cache: await checkCache(base),
      encodedSlash: await checkEncodedSlash(base),
    }
  }))

  mkdirSync(join(root, 'results'), { recursive: true })
  for (const r of results)
    writeFileSync(join(root, 'results', `${r.version}.json`), `${JSON.stringify(r, null, 2)}\n`)

  // 画面には要点だけを表で出す
  const rows: Record<string, Record<string, string>> = {}
  const put = (k: string, v: string, val: string) => ((rows[k] ??= {})[v] = val)
  for (const r of results) {
    for (const [page, e] of Object.entries(r.errors) as [string, { status: number, shown: { message?: string } | null, leftInHtml: string[] }][]) {
      put(`${page} の状態コード`, r.version, String(e.status))
      put(`${page} の message`, r.version, e.shown?.message ?? '(なし)')
      put(`${page} で残った文字列`, r.version, e.leftInHtml.join('、') || '(なし)')
    }
    for (const [k, c] of Object.entries(r.cache))
      put(`swr: ${k}`, r.version, c.cached ? '✓ キャッシュから' : '✕ 毎回実行')
    for (const [k, s] of Object.entries(r.encodedSlash) as [string, { status: number, rule: string | null }][])
      put(`ルール: ${k}`, r.version, `${s.status} / ${s.rule ? '✓ 効く' : '✕ 効かない'}`)
  }
  const table = Object.entries(rows).map(([k, vals]) => ({ 項目: k, ...vals }))
  console.table(table)
}
finally {
  for (const s of servers)
    s.p.kill()
}
