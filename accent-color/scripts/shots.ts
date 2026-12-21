// 記事に載せる画像を撮る。
// 実行: pnpm shots → shots/ に <ブラウザ>.png(見本の全体)、compare.png(Edge 155 と Chrome 159 の 3〜5 番)、trap.png(Chrome 159 の 7・8 番)

import { mkdir } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium, firefox, webkit } from '@playwright/test'
import { start } from './serve.ts'

const shots = join(dirname(fileURLToPath(import.meta.url)), '..', 'shots')
await mkdir(shots, { recursive: true })
const server = await start(0)
const address = server.address()
if (!address || typeof address === 'string') throw new Error('ポートを取得できない')
const base = `http://127.0.0.1:${address.port}`

// Edge は、変わる前の Chromium(159 より前)として撮る
const browsers = [
  ['chrome', () => chromium.launch({ channel: 'chrome' })],
  ['edge', () => chromium.launch({ channel: 'msedge' })],
  ['firefox', () => firefox.launch()],
  ['webkit', () => webkit.launch()],
] as const

// 記事用に切り出す枠(見本の番号)
const parts: Record<string, Buffer[]> = {}
const pick = async (page: import('@playwright/test').Page, numbers: number[]) =>
  Promise.all(numbers.map(n => page.locator('section.case').nth(n - 1).screenshot()))

/** 切り出した枠を、見出しを付けて横に並べ、1 枚の画像にする */
async function compose(rows: { label: string, images: Buffer[] }[], file: string) {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 400 }, deviceScaleFactor: 1 })
    const html = rows.map(r => `<h2>${r.label}</h2><div class="row">${r.images.map(b => `<img src="data:image/png;base64,${b.toString('base64')}">`).join('')}</div>`).join('')
    await page.setContent(`<style>body{margin:24px;font:600 28px/1.4 system-ui,"Hiragino Sans",sans-serif;color:#1f2937;background:#fff}h2{font-size:28px;margin:8px 0 12px}.row{display:flex;gap:24px;align-items:flex-start;margin-bottom:24px}img{width:520px}</style>${html}`)
    await page.screenshot({ path: join(shots, file), fullPage: true })
    console.log(`shots/${file}`)
  }
  finally {
    await browser.close()
  }
}

try {
  for (const [name, launch] of browsers) {
    const browser = await launch()
    try {
      const page = await browser.newPage({ viewport: { width: 900, height: 800 }, deviceScaleFactor: 2, locale: 'ja-JP', colorScheme: 'light' })
      await page.goto(`${base}/`)
      await page.waitForFunction('window.__result', undefined, { timeout: 15_000 })
      await page.screenshot({ path: join(shots, `${name}.png`), fullPage: true })
      console.log(`${name} ${browser.version()}: shots/${name}.png`)
      if (name === 'chrome' || name === 'edge') parts[`${name}-compare`] = await pick(page, [3, 4, 5])
      if (name === 'chrome') parts.trap = await pick(page, [7, 8])
    }
    finally {
      await browser.close()
    }
  }
  if (parts['edge-compare']) {
    await compose([
      { label: 'Edge 155(変わる前)', images: parts['edge-compare'] },
      { label: 'Chrome 159', images: parts['chrome-compare'] },
    ], 'compare.png')
  }
  await compose([{ label: 'Chrome 159', images: parts.trap }], 'trap.png')
}
finally {
  server.close()
  server.closeAllConnections()
}
