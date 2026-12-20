// 見本ページを配る小さなサーバー(Node の標準機能だけ)。web/ と fixture/ の決まったファイルだけを返す。
// 実行: pnpm serve → http://127.0.0.1:4179/ (前と後の見本)、/narrow.html (狭い列)、/measure.html (測定)

import { createServer } from 'node:http'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

const files: Record<string, [file: string, type: string]> = {
  '/': ['web/compare.html', 'text/html; charset=utf-8'],
  '/sample.html': ['web/sample.html', 'text/html; charset=utf-8'],
  '/narrow.html': ['web/narrow.html', 'text/html; charset=utf-8'],
  '/measure.html': ['web/measure.html', 'text/html; charset=utf-8'],
  '/fixture/measure.js': ['fixture/measure.js', 'text/javascript; charset=utf-8'],
}

export function start(port: number) {
  const server = createServer(async (req, res) => {
    const { pathname, searchParams } = new URL(req.url ?? '/', 'http://localhost')
    if (pathname === '/save' && req.method === 'POST') {
      // 手で開いたブラウザの結果。ほかのサイトから書き換えられないよう、この見本のページからの JSON だけを受け取る。
      // 書ける名前は下の 3 つだけにし、大きさも制限する
      const host = `127.0.0.1:${port}`
      if (req.headers.host !== host || req.headers.origin !== `http://${host}` || req.headers['content-type'] !== 'application/json') {
        res.writeHead(403).end('この見本のページからだけ保存できます')
        return
      }
      const name = searchParams.get('name') ?? ''
      let body = ''
      for await (const chunk of req) {
        body += chunk
        if (body.length > 100_000) break
      }
      try {
        if (!['safari', 'firefox-app', 'edge'].includes(name)) throw new Error('知らない名前')
        const json = JSON.stringify(JSON.parse(body), null, 2)
        await mkdir(join(root, 'results'), { recursive: true })
        await writeFile(join(root, 'results', `${name}.json`), `${json}\n`)
        console.log(`保存: results/${name}.json`)
        res.writeHead(204).end()
      } catch (err) {
        res.writeHead(400).end(String(err))
      }
      return
    }
    const hit = files[pathname]
    if (!hit) {
      res.writeHead(404).end('not found')
      return
    }
    try {
      const body = await readFile(join(root, hit[0]))
      res.writeHead(200, { 'content-type': hit[1], 'cache-control': 'no-store' }).end(body)
    } catch (err) {
      console.error(err)
      res.writeHead(500).end(String(err))
    }
  })
  return new Promise<typeof server>((resolve, reject) => {
    server.once('error', reject)
    server.listen(port, '127.0.0.1', () => resolve(server))
  })
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT ?? 4179)
  await start(port)
  const base = `http://127.0.0.1:${port}`
  console.log(`前と後の見本: ${base}/\n狭い列: ${base}/narrow.html\n測定: ${base}/measure.html`)
}
