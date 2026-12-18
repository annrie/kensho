// ブラウザで確かめるための小さな配信サーバー(Node の標準機能だけ)。
//   /                  → web/index.html(before と after を左右に並べる)
//   /page.html         → web/page.html(片方の版で v-html に描く)
//   /cases.json        → fixture/cases.ts の中身
//   /vendor/vue.global.js、/vendor/{before,after}/vue-i18n.global.js → node_modules の配布物
// 実行: pnpm serve → http://127.0.0.1:4178/?case=attack

import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { cases } from '../fixture/cases.ts'
import { here, packageDir } from '../src/translate.ts'

const root = join(here, '..')
const port = Number(process.env.PORT ?? 4178)

const files: Record<string, string> = {
  '/': join(root, 'web/index.html'),
  '/index.html': join(root, 'web/index.html'),
  '/page.html': join(root, 'web/page.html'),
  '/vendor/vue.global.js': join(packageDir(here, 'vue'), 'dist/vue.global.js'),
  '/vendor/before/vue-i18n.global.js': join(packageDir(here, 'vue-i18n-before'), 'dist/vue-i18n.global.js'),
  '/vendor/after/vue-i18n.global.js': join(packageDir(here, 'vue-i18n-after'), 'dist/vue-i18n.global.js'),
}

const types: Record<string, string> = {
  html: 'text/html; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
}

createServer(async (req, res) => {
  const { pathname } = new URL(req.url ?? '/', 'http://localhost')
  try {
    if (pathname === '/cases.json') {
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
      res.end(JSON.stringify(cases))
      return
    }
    const file = files[pathname]
    if (!file) {
      res.writeHead(404).end('not found')
      return
    }
    const body = await readFile(file)
    const ext = file.split('.').pop() ?? ''
    res.writeHead(200, { 'content-type': types[ext] ?? 'application/octet-stream', 'cache-control': 'no-store' })
    res.end(body)
  } catch (err) {
    console.error(err)
    res.writeHead(500).end(String(err))
  }
}).listen(port, '127.0.0.1', () => {
  console.log(`http://127.0.0.1:${port}/?case=attack`)
})
