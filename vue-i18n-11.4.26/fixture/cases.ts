// 比べる翻訳文の一覧。Node の比較 (scripts/compare.ts、test/) とブラウザ (web/) の両方がここを読む。
//
// expect の意味:
//   'changed' … 11.4.25 と 11.4.26 でサニタイズ結果が変わるはずのもの(修正の対象)
//   'same'    … 整った翻訳文。リリースノートでは「変わらない」とされている
// fires の意味(ブラウザで v-html に描いたとき、onerror が動くか):
//   { before, after } … 動くなら true
//
// onerror の中身は alert() にしない。ダイアログはスクリーンショットに写らないため、
// body に印を付けて、ページ側の CSS で「✕ 実行された」の帯を出す。

export type Case = {
  id: string
  note: string
  message: string
  expect: 'changed' | 'same'
  fires: { before: boolean; after: boolean }
}

// ブラウザで onerror が動いたことを示す印。web/page.html の CSS がこれを見て帯を出す
const MARK = 'document.body.dataset.fired=1'

export const cases: Case[] = [
  {
    id: 'attack',
    note: '勧告の再現入力。encoding の / を名前つき文字参照 &sol; で書く',
    message: `<math><annotation-xml encoding="text&sol;html"><style/>a</style><!--</style><img src=x onerror=${MARK}>--></annotation-xml></math>`,
    expect: 'changed',
    fires: { before: true, after: false },
  },
  {
    id: 'control-literal',
    note: '勧告の対照。encoding を文字参照なしの text/html で書く(11.4.25 でも無害化される)',
    message: `<math><annotation-xml encoding="text/html"><style/>a</style><!--</style><img src=x onerror=${MARK}>--></annotation-xml></math>`,
    expect: 'changed',
    fires: { before: false, after: false },
  },
  {
    id: 'well-formed',
    note: '整った翻訳文。どちらの版でも同じ出力になるはず',
    message: 'ようこそ、<strong>ゲスト</strong>さん。<a href="/guide">使い方</a>をご覧ください。',
    expect: 'same',
    fires: { before: false, after: false },
  },
  // TODO(本人): 実際のサイトで v-html に渡していそうな翻訳文を足す。
  //   リリースノートは「整った翻訳文は変わらない」と言っているので、それを確かめる 'same' の例が要る。
  //   例: SVG のアイコンを含む文、<br> で改行する文、<style> を含む文(整った書き方)、属性に & を含むリンク
];
