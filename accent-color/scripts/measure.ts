// 各ブラウザで見本を開き、計算された色を results/<名前>.json に書く。
// 実行: pnpm measure(入っていないブラウザは飛ばし、その旨を出す)
// Edge は、変わる前の Chromium(159 より前)として使う。chrome-forced は、強制カラーモードをまねた Chrome
// 一度に起動すると Edge が時間切れになったことがあるので、1 つずつ順に測る

import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium, firefox, webkit, type Browser } from '@playwright/test'
import { start } from './serve.ts'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const port = Number(process.env.PORT ?? 4180)
const targets: { name: string, launch: () => Promise<Browser>, forced?: boolean }[] = [
  { name: 'chrome', launch: () => chromium.launch({ channel: 'chrome' }) },
  { name: 'chrome-forced', launch: () => chromium.launch({ channel: 'chrome' }), forced: true },
  { name: 'edge', launch: () => chromium.launch({ channel: 'msedge' }) },
  { name: 'firefox', launch: () => firefox.launch() },
  { name: 'webkit', launch: () => webkit.launch() },
]

const server = await start(port)
await mkdir(join(root, 'results'), { recursive: true })
let failed = false
for (const { name, launch, forced } of targets) {
  try {
    const browser = await launch()
    try {
      const page = await browser.newPage({ locale: 'ja-JP', colorScheme: 'light' })
      if (forced) await page.emulateMedia({ forcedColors: 'active' })
      page.on('pageerror', (e) => console.error(`${name}: ${e.message}`))
      await page.goto(`http://127.0.0.1:${port}/`)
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
}
server.close()
server.closeAllConnections() // 開いたままの接続を待つと、終わらないことがある
if (failed) process.exitCode = 1
