// 各ブラウザで web/measure.html を開き、測った値を results/<名前>.json に書く。
// 実行: pnpm measure(入っていないブラウザは飛ばし、その旨を出す)

import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium, firefox, webkit } from '@playwright/test'
import { start } from './serve.ts'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const port = Number(process.env.PORT ?? 4179)
const targets = [
  { name: 'chrome', launch: () => chromium.launch({ channel: 'chrome' }) },
  { name: 'firefox', launch: () => firefox.launch() },
  { name: 'webkit', launch: () => webkit.launch() },
]

const server = await start(port)
await mkdir(join(root, 'results'), { recursive: true })
let failed = false
await Promise.all(targets.map(async ({ name, launch }) => {
  try {
    const browser = await launch()
    try {
      const page = await browser.newPage({ locale: 'ja-JP' })
      page.on('pageerror', (e) => console.error(`${name}: ${e.message}`))
      await page.goto(`http://127.0.0.1:${port}/measure.html`)
      await page.waitForFunction('window.__result', undefined, { timeout: 15_000 })
      const result = { version: browser.version(), ...(await page.evaluate('window.__result') as object) }
      await writeFile(join(root, 'results', `${name}.json`), `${JSON.stringify(result, null, 2)}\n`)
      console.log(`${name} ${browser.version()}: results/${name}.json`)
    } finally {
      await browser.close()
    }
  } catch (err) {
    failed = true
    console.error(`${name}: 測れなかった — ${(err as Error).message.split('\n')[0]}`)
  }
}))
server.close()
server.closeAllConnections() // 開いたままの接続を待つと、終わらないことがある
if (failed) process.exitCode = 1
