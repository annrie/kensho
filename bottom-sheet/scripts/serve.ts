// 見本ページを配る小さなサーバー(Node の標準機能だけ)。決まったページだけを返す。
// 実行: pnpm serve → http://127.0.0.1:4181/

import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { bottomSheetTemplate } from 'pure-web-bottom-sheet/ssr'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const html = 'text/html; charset=utf-8'
const pages: Record<string, string> = { '/': 'index', '/mini': 'mini', '/popover': 'popover', '/dialog': 'dialog' }

const body = Array.from({ length: 30 }, (_, i) => `<p>項目 ${i + 1}</p>`).join('\n    ')

// 透明な余白と、止まる位置を見えるようにする(?show=space)
const showSpace = `<style>
body > p, #behind { visibility: hidden; }
.sheet-space { background: repeating-linear-gradient(45deg, #1e3a8a26 0 6px, transparent 6px 14px); outline: 2px dashed #1e3a8a; outline-offset: -2px; }
.sheet-stop { height: 2px; background: #c2410c; }
.sheet-stop::after { content: var(--label) "で止まる"; position: absolute; right: 6px; bottom: 3px; font-size: 24px; font-weight: 600; line-height: 1.2; padding: 0 4px; color: #7c2d12; background: #fff; }
</style>`

// ?without= で外せるもの。ここに無い名前は受け付けない(正規表現に入れるため)
const parts = new Set(['initial', 'flow-root', 'ios', 'motion'])

/** 「without:名前」の印がある行(または start と end の間)を取り除く */
function without(source: string, name: string) {
  const block = new RegExp(`/\\* without:${name}:start \\*/[\\s\\S]*?/\\* without:${name}:end \\*/\\n?`)
  const line = new RegExp(`^.*/\\* without:${name} \\*/.*\\n`, 'm')
  const result = source.replace(block, '').replace(line, '')
  if (result === source) throw new Error(`外す所が見つからない: ${name}`)
  return result
}

async function render(name: string, query: URLSearchParams) {
  let page = await readFile(join(root, 'web', `${name}.html`), 'utf8')
  for (const part of query.getAll('without')) page = without(page, part)
  if (query.get('js') === 'off') page = page.replace(/<!-- js:start -->[\s\S]*?<!-- js:end -->\n?/, '')
  if (query.get('show') === 'space') {
    page = page.replace('<!-- show -->', () => showSpace).replace(/style="--at: (\d+%)"/g, `style="--at: $1; --label: '$1'"`)
  }
  return page
    .replace('<!-- template:sheet -->', () => bottomSheetTemplate)
    .replace('<!-- body -->', () => body)
}

export function start(port: number) {
  const server = createServer(async (req, res) => {
    const { pathname, searchParams } = new URL(req.url ?? '/', 'http://localhost')
    try {
      if (pathname === '/pure-web-bottom-sheet.js') {
        const file = join(root, 'node_modules/pure-web-bottom-sheet/dist/browser.min.js')
        res.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8' }).end(await readFile(file))
        return
      }
      if (!Object.hasOwn(pages, pathname)) {
        res.writeHead(404).end('not found')
        return
      }
      if (searchParams.getAll('without').some(name => !parts.has(name))) {
        res.writeHead(400, { 'content-type': 'text/plain; charset=utf-8' }).end('without に使えない名前です')
        return
      }
      const page = await render(pages[pathname]!, searchParams)
      res.writeHead(200, { 'content-type': html, 'cache-control': 'no-store' }).end(page)
    } catch (err) {
      console.error(err)
      res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' }).end(String(err))
    }
  })
  return new Promise<typeof server>((resolve, reject) => {
    server.once('error', reject)
    server.listen(port, '127.0.0.1', () => resolve(server))
  })
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT ?? 4181)
  await start(port)
  console.log(`見本: http://127.0.0.1:${port}/`)
}
