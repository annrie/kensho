// 記事に載せる画像を撮る。
// スマートフォンの幅に縮めても文字が読めるよう、画面を小さくして、文字を大きめに撮る。
// 実行: pnpm shots → shots/stops.png(3 つの高さ)、shots/space.png(透明な余白を見えるようにしたもの)

import { mkdir } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium, type Browser } from '@playwright/test'
import { start } from './serve.ts'

const shots = join(dirname(fileURLToPath(import.meta.url)), '..', 'shots')
await mkdir(shots, { recursive: true })
const server = await start(0)
const address = server.address()
if (!address || typeof address === 'string') throw new Error('ポートを取得できない')
const base = `http://127.0.0.1:${address.port}`

const size = { width: 230, height: 440 }
const stops = [['25%', '25%'], ['50%', '50%（最初）'], ['75%', '75%']] as const

/** 1 つの高さに止めて撮る */
async function frame(browser: Browser, path: string, at: string) {
  const page = await browser.newPage({ viewport: size, deviceScaleFactor: 3 })
  await page.goto(base + path)
  await page.click('#open')
  await page.waitForTimeout(500)
  const top = await page.evaluate((at) => {
    const menu = document.getElementById('menu')!
    const y = Math.round(menu.clientHeight * parseFloat(at) / 100)
    menu.scrollTo({ top: y, behavior: 'instant' })
    return y
  }, at)
  await page.waitForTimeout(500)
  const actual = await page.evaluate(() => Math.round(document.getElementById('menu')!.scrollTop))
  if (Math.abs(actual - top) > 1) throw new Error(`${path}: ${top}px に止まらない(${actual}px)`)
  const image = await page.screenshot()
  await page.close()
  return image
}

const browser = await chromium.launch({ channel: 'chrome' })
try {
  await Promise.all(([['/mini', 'stops'], ['/mini?show=space', 'space']] as const).map(async ([path, file]) => {
    const images = await Promise.all(stops.map(([at]) => frame(browser, path, at)))
    const page = await browser.newPage({ viewport: { width: 760, height: 520 }, deviceScaleFactor: 2 })
    await page.setContent(`<style>body{margin:0;padding:12px;background:#fff;color:#1f2937;font:600 28px/1.3 system-ui,sans-serif;display:flex;gap:14px;box-sizing:border-box;width:760px}
      figure{margin:0;flex:1}img{display:block;width:100%;box-sizing:border-box;border:2px solid #1f2937;border-radius:12px}figcaption{margin-bottom:8px;white-space:nowrap;text-align:center}</style>
      ${images.map((image, i) => `<figure><figcaption>${stops[i]![1]}</figcaption><img src="data:image/png;base64,${image.toString('base64')}"></figure>`).join('')}`)
    await page.waitForFunction(() => [...document.images].every(image => image.complete))
    await page.locator('body').screenshot({ path: join(shots, `${file}.png`) })
    await page.close()
    console.log(`shots/${file}.png`)
  }))
} finally {
  await browser.close()
  server.close()
  server.closeAllConnections()
}
