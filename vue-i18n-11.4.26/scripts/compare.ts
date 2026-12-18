// 各ケースを before / after の両方に通し、出力を並べて表示する。記事に貼る「文字の差分」はここから取る。
// 実行: pnpm compare  (または npm run compare)

import { cases } from '../fixture/cases.ts'
import { load, sides } from '../src/translate.ts'

const loaded = await Promise.all(sides.map((s) => load(s)))

for (const l of loaded) {
  console.log(`${l.side}: vue-i18n ${l.version} / @intlify/shared ${l.sharedVersion}`)
}

for (const c of cases) {
  console.log(`\n=== ${c.id} — ${c.note}`)
  console.log(`入力  : ${c.message}`)
  const results = loaded.map((l) => ({ side: l.side, ...l.translate(c.message) }))
  for (const r of results) {
    console.log(`${r.side.padEnd(6)}: ${r.output}`)
    for (const w of r.warnings) console.log(`        警告: ${w}`)
  }
  const same = results[0].output === results[1].output
  const verdict = same ? '同じ' : '違う'
  const ok = (c.expect === 'same') === same
  console.log(`結果  : ${verdict}(想定は ${c.expect === 'same' ? '同じ' : '違う'}${ok ? '' : ' ← 想定と食い違う'})`)
}
