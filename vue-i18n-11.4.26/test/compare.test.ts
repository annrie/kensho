// 各ケースの before / after の出力を、スナップショットに固定する。
// 初回の実行で test/__snapshots__/ に実際の出力が書かれる。中身を読んで勧告やリリースノートと照らし、
// 納得してから残す。版を上げて出力が変わると、ここが落ちて差分が出る。

import { beforeAll, describe, expect, it } from 'vitest'
import { cases } from '../fixture/cases.ts'
import { load, sides, type Loaded } from '../src/translate.ts'

let loaded: Loaded[]

beforeAll(async () => {
  loaded = await Promise.all(sides.map((s) => load(s)))
})

it('読み込んだ版が想定どおり', () => {
  expect(loaded.map((l) => [l.side, l.version, l.sharedVersion])).toEqual([
    ['before', '11.4.25', '11.4.25'],
    ['after', '11.4.26', '11.4.26'],
  ])
})

describe.each(cases)('$id', (c) => {
  it(`before と after が「${c.expect === 'same' ? '同じ' : '違う'}」`, () => {
    const [before, after] = loaded.map((l) => l.translate(c.message).output)
    if (c.expect === 'same') expect(after).toBe(before)
    else expect(after).not.toBe(before)
  })

  it('出力がスナップショットと一致する', () => {
    const out = Object.fromEntries(loaded.map((l) => [l.side, l.translate(c.message).output]))
    expect(out).toMatchSnapshot()
  })
})
