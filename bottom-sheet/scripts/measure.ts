// 見本を 3 つのブラウザで操作し、シートの上端の高さ(画面の下から何 px か)と開閉を測る。
// 実行: pnpm measure → results/<ブラウザ>.json

import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium, firefox, webkit, type Browser, type Page } from '@playwright/test'
import { start } from './serve.ts'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
await mkdir(join(root, 'results'), { recursive: true })
const server = await start(0)
const address = server.address()
if (!address || typeof address === 'string') throw new Error('ポートを取得できない')
const base = `http://127.0.0.1:${address.port}`
const viewport = { width: 390, height: 800 }

/** シートの状態。閉じていれば '閉'、開いていれば上端の高さとスクロールの位置 */
const state = (page: Page) => page.evaluate(() => {
  const menu = document.getElementById('menu')!
  if (!menu.matches(':popover-open, [open]')) return '閉'
  const scroller = menu.matches('dialog') ? menu.querySelector('bottom-sheet')! : menu
  const panel = scroller.shadowRoot?.querySelector('.sheet') ?? scroller.querySelector('.sheet-panel')!
  const px = Math.round(innerHeight - panel.getBoundingClientRect().top)
  return `${px}px(位置 ${Math.round(scroller.scrollTop)}/${scroller.scrollHeight - scroller.clientHeight})`
})

const settle = (page: Page, ms = 900) => page.waitForTimeout(ms) // スナップと開閉の動きが終わるまで

async function open(page: Page, path: string) {
  await page.goto(base + path)
  await page.click('#open')
  await settle(page)
}

async function wheel(page: Page, delta: number) {
  await page.mouse.move(195, 760)
  await page.mouse.wheel(0, delta)
  await settle(page)
}

async function operate(page: Page, path: string) {
  const result: Record<string, string> = {}
  await open(page, path)
  result['開いた直後'] = await state(page)
  await wheel(page, 120)
  result['ホイール +120'] = await state(page)
  await wheel(page, 3000)
  result['ホイール +3000'] = await state(page)
  await page.keyboard.press('Escape')
  await settle(page)
  result['Escape'] = await state(page)
  await page.click('#open')
  await settle(page)
  result['開き直し'] = await state(page)
  await wheel(page, -3000)
  result['下まで戻す'] = await state(page)
  await open(page, path)
  await page.locator('[tabindex="0"]').focus()
  await page.keyboard.press('Home')
  await settle(page)
  result['Home キー'] = await state(page)
  await open(page, path)
  await page.mouse.click(300, 200)
  await settle(page)
  result['外側をクリック'] = await state(page)
  return result
}

/** JavaScript なしで下まで戻したあと、ボタンを 2 回押す */
async function hiddenButOpen(page: Page) {
  await open(page, '/popover?js=off')
  await wheel(page, -3000)
  const states = [await state(page)]
  for (let i = 0; i < 2; i++) {
    await page.click('#open')
    await settle(page)
    states.push(await state(page))
  }
  return states
}

async function behind(page: Page) {
  await open(page, '/mini')
  await page.mouse.move(300, 200)
  await page.mouse.wheel(0, 300)
  await settle(page)
  return { 'ページの scrollY': await page.evaluate(() => Math.round(scrollY)), 'シート': await state(page) }
}

/** 動きを減らす設定で、開くときに動くもの */
async function motion(browser: Browser, path: string, reducedMotion: 'reduce' | 'no-preference') {
  const context = await browser.newContext({ reducedMotion })
  const page = await context.newPage()
  await page.goto(base + path)
  const result = await page.evaluate(async () => {
    const dialog = document.querySelector('dialog')!
    dialog.showModal()
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    return dialog.getAnimations().map(a => `${(a as CSSTransition).transitionProperty} ${a.effect!.getTiming().duration}ms`).join(', ') || '動きなし'
  })
  await context.close()
  return result
}

const browsers = [
  ['chrome', () => chromium.launch({ channel: 'chrome' })],
  ['firefox', () => firefox.launch()],
  ['webkit', () => webkit.launch()],
] as const

const paths = ['/mini', '/mini?without=initial', '/mini?without=flow-root', '/popover', '/popover?js=off', '/dialog']

await Promise.all(browsers.map(async ([name, launch]) => {
  try {
    const browser = await launch()
    try {
      const withPage = async <T>(run: (page: Page) => Promise<T>) => {
        const page = await browser.newPage({ viewport })
        page.on('pageerror', err => console.error(`${name}: ${err.message}`))
        try {
          return await run(page)
        } finally {
          await page.close()
        }
      }
      const [operations, hidden, back, ...motions] = await Promise.all([
        Promise.all(paths.map(async path => [path, await withPage(page => operate(page, path))] as const)),
        withPage(hiddenButOpen),
        withPage(behind),
        motion(browser, '/dialog?without=motion', 'no-preference'),
        motion(browser, '/dialog?without=motion', 'reduce'),
        motion(browser, '/dialog', 'reduce'),
      ])
      const result = {
        version: browser.version(),
        operations: Object.fromEntries(operations),
        'JavaScript なしで下まで戻し、ボタンを 2 回押す': hidden,
        'シートの外でホイールを 300 回す': back,
        '開くときの動き': { 'ふつうの設定': motions[0], '動きを減らす設定': motions[1], '動きを減らす設定 + 止める CSS': motions[2] },
      }
      await writeFile(join(root, 'results', `${name}.json`), `${JSON.stringify(result, null, 2)}\n`)
      console.log(`${name} ${browser.version()}: results/${name}.json`)
    } finally {
      await browser.close()
    }
  } catch (err) {
    process.exitCode = 1
    console.error(`${name}: 測れなかった — ${(err as Error).message.split('\n')[0]}`)
  }
}))
server.close()
server.closeAllConnections()
