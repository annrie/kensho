// 各ケースを 3 つのブラウザで開き、before / after それぞれで onerror が動いたかを確かめ、
// 左右に並べた画面を shots/<ケース>-<ブラウザ>.png に撮る。
// 実行: pnpm shots  (ブラウザを 1 つに絞るなら pnpm shots --project=chromium)

import { expect, test } from '@playwright/test'
import { cases } from '../fixture/cases.ts'

// 配信の対応づけを間違えて、違う版を撮ってしまわないための確認に使う
const expectedVersion = { before: '11.4.25', after: '11.4.26' } as const

for (const c of cases) {
  test(`${c.id}: before は${c.fires.before ? '動く' : '動かない'}、after は${c.fires.after ? '動く' : '動かない'}`, async ({ page, browserName }) => {
    await page.goto(`/?case=${c.id}`)

    for (const side of ['before', 'after'] as const) {
      const frame = page.frameLocator(`#${side}`)
      const body = frame.locator('body')
      // 準備完了かエラーのどちらかを待つ。エラーなら、待ち時間切れではなく理由が分かる形で落とす
      await frame.locator('body[data-ready], body[data-error]').waitFor({ timeout: 10_000 })
      const error = await body.getAttribute('data-error')
      if (error !== null) throw new Error(`${side} のページでエラー: ${error}`)

      await expect(frame.locator('#title')).toHaveText(`${side}: vue-i18n ${expectedVersion[side]}`)

      // 1. 実際に onerror が動いたか(body の印)。画像の失敗を待ってから見るので、時間に頼る部分が残る
      const fired = (await body.getAttribute('data-fired')) !== null
      expect.soft(fired, `${side}(${browserName})で onerror が動いたか`).toBe(c.fires[side])
      // 2. 勧告が回帰テストに挙げている基準: 描いた DOM に onerror 属性を持つ要素があるか。時間に頼らない
      const handlers = await frame.locator('#app [onerror]').count()
      expect.soft(handlers > 0, `${side}(${browserName})の DOM に onerror 属性の要素があるか`).toBe(c.fires[side])
    }

    await page.screenshot({ path: `shots/${c.id}-${browserName}.png`, fullPage: true })
  })
}
