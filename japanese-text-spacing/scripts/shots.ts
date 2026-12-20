// 記事に載せる画像を撮り、見本の行の分かれ方と、狭い列での幅を書き出す。
// 実行: pnpm shots → shots/ に compare.png・narrow.png、標準出力に測った値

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

const lines = (id: string) => {
  const el = document.getElementById(id)!
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  const range = document.createRange()
  const out: string[] = []
  let top: number | null = null
  for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
    for (let i = 0; i < node.data.length; i++) {
      range.setStart(node, i)
      range.setEnd(node, i + 1)
      const box = range.getBoundingClientRect()
      if (!box.width) continue
      if (top === null || box.top > top + box.height * 0.7) out.push('')
      top = box.top
      out[out.length - 1] += node.data[i]
    }
  }
  return out.join('／')
}

const browsers = [
  ['Chrome', () => chromium.launch({ channel: 'chrome' })],
  ['Firefox', () => firefox.launch()],
  ['WebKit', () => webkit.launch()],
] as const

try {
  for (const [name, launch] of browsers) {
    const browser = await launch()
    const page = await browser.newPage({ viewport: { width: 784, height: 640 }, deviceScaleFactor: 2 })
    await page.goto(`${base}/`)
    for (const frame of page.frames().slice(1)) {
      const state = frame.url().endsWith('on') ? '後' : '前'
      for (const id of ['spacing', 'trim', 'phrase']) console.log(`${name} ${state} ${id}: ${await frame.evaluate(lines, id)}`)
      console.log(`${name} ${state} code の幅: ${await frame.evaluate(() => {
        const range = document.createRange()
        range.selectNodeContents(document.getElementById('code')!)
        return range.getBoundingClientRect().width
      })}`)
    }
    if (name === 'Chrome') await page.screenshot({ path: join(shots, 'compare.png'), fullPage: true })

    await page.goto(`${base}/narrow.html`)
    for (const id of ['none', 'only', 'both']) {
      const width = await page.evaluate(key => document.querySelector(`#${key} h2`)!.getBoundingClientRect().width, id)
      console.log(`${name} 幅 150px の列の見出し ${id}: ${width}px`)
    }
    if (name === 'Chrome') await page.screenshot({ path: join(shots, 'narrow.png'), clip: { x: 0, y: 0, width: 784, height: 200 } })
    await browser.close()
  }
}
finally {
  server.close()
}
