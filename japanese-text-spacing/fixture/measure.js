// ブラウザの中で、文字列の幅を em 単位で測る。1em = 100px(web/measure.html)。
// 結果は window.__result に置く。Playwright からも、ページを手で開いても読める。

const EM = 100

/** 文字列を 1 行で描き、その幅を em で返す */
function widthOf(html, css = {}, { lang } = {}) {
  // 行頭の詰め(text-spacing-trim)は行を作る側の要素に効くので、span ではなく div に指定する
  const line = document.createElement('div')
  line.className = 'case'
  if (lang !== undefined) line.lang = lang
  for (const [k, v] of Object.entries(css)) line.style.setProperty(k, v)
  line.innerHTML = html
  document.body.append(line)
  const range = document.createRange()
  range.selectNodeContents(line)
  const w = range.getBoundingClientRect().width / EM
  line.remove()
  return Math.round(w * 1000) / 1000
}

/** 指定した幅の箱に流し込み、実際に折り返された行ごとの文字列を返す */
function linesOf(text, css = {}, { lang = 'ja', widthEm = 8 } = {}) {
  const box = document.createElement('div')
  box.lang = lang
  box.style.width = `${widthEm * EM}px`
  for (const [k, v] of Object.entries(css)) box.style.setProperty(k, v)
  box.textContent = text
  document.body.append(box)
  const node = box.firstChild
  const lines = []
  let lastTop = null
  for (let i = 0; i < text.length; i++) {
    const r = document.createRange()
    r.setStart(node, i)
    r.setEnd(node, i + 1)
    const rect = r.getBoundingClientRect()
    const mid = Math.round(rect.top + rect.height / 2)
    if (lastTop === null || Math.abs(mid - lastTop) > EM / 2) {
      lines.push('')
      lastTop = mid
    }
    lines[lines.length - 1] += text[i]
  }
  box.remove()
  return lines
}

const AUTOSPACE = {
  '指定なし': {},
  'normal': { 'text-autospace': 'normal' },
  'no-autospace': { 'text-autospace': 'no-autospace' },
}

const TRIM = {
  '指定なし': {},
  'normal': { 'text-spacing-trim': 'normal' },
  'space-all': { 'text-spacing-trim': 'space-all' },
  'trim-start': { 'text-spacing-trim': 'trim-start' },
  'palt': { 'font-feature-settings': '"palt"' },
}

const table = (rows, variants, opt) =>
  Object.fromEntries(
    rows.map((text) => [text, Object.fromEntries(Object.entries(variants).map(([n, css]) => [n, widthOf(text, css, opt)]))]),
  )

/** 要素ごとに、親で normal を指定したとき、実際にどの値が効いているか */
function inheritedOn() {
  const root = document.createElement('div')
  root.style.setProperty('text-autospace', 'normal')
  root.innerHTML = '<p>a</p><pre>a</pre><code>a</code><time>a</time><input><textarea></textarea><button>a</button>'
  document.body.append(root)
  const out = Object.fromEntries(
    [...root.children].map((el) => [el.localName, getComputedStyle(el).getPropertyValue('text-autospace') || '(非対応)']),
  )
  root.remove()
  return out
}

/** 自動で入った空き(normal の幅 − no-autospace の幅) */
const gapOf = (html) => Math.round((widthOf(html, AUTOSPACE.normal) - widthOf(html, AUTOSPACE['no-autospace'])) * 1000) / 1000

/**
 * 5 文字ぶんの幅に流したとき、各行の先頭にある「 の幅。
 * Chrome 159 は、同じ文字列を別の値で先に描いていると、1 行目にその結果を使い回すことがある。
 * 値ごとに違う文字列を渡して避ける。
 */
function lineStart(css, text) {
  const box = document.createElement('div')
  box.style.width = `${5 * EM}px`
  for (const [k, v] of Object.entries(css)) box.style.setProperty(k, v)
  box.textContent = text
  document.body.append(box)
  const widths = [0, 5].map((i) => {
    const r = document.createRange()
    r.setStart(box.firstChild, i)
    r.setEnd(box.firstChild, i + 1)
    return Math.round(r.getBoundingClientRect().width) / EM
  })
  box.remove()
  return widths.join('・')
}

const LINE_START_TEXTS = ['「あいうえ「おかきく', '「けこさし「すせそた', '「ちつてと「なにぬね', '「のはひふ「へほまみ', '「むめもや「ゆよらり']

await document.fonts.ready

const HEADING = '読みやすい日本語のために見出しの改行位置を整える'

window.__result = {
  userAgent: navigator.userAgent,
  supports: Object.fromEntries(
    [
      ['text-autospace', 'normal'],
      ['text-autospace', 'no-autospace'],
      ['text-autospace', 'ideograph-alpha'],
      ['text-autospace', 'replace'],
      ['text-spacing-trim', 'normal'],
      ['text-spacing-trim', 'trim-start'],
      ['word-break', 'auto-phrase'],
    ].map(([p, v]) => [`${p}: ${v}`, CSS.supports(p, v)]),
  ),
  initial: {
    'text-autospace': getComputedStyle(document.body).getPropertyValue('text-autospace') || '(非対応)',
    'text-spacing-trim': getComputedStyle(document.body).getPropertyValue('text-spacing-trim') || '(非対応)',
  },
  autospace: table(['Web制作', 'Web 制作', '2026年', '2026 年', 'CSS(日本語)', '第3回', 'カタカナABC'], AUTOSPACE),
  gapAcrossTags: Object.fromEntries(
    ['Web制作', '<span>Web</span>制作', '<a href="#">Web</a>制作', '<b>Web</b>制作', '<code>Web</code>制作', '制作<a href="#">Web</a>'].map((h) => [h, gapOf(h)]),
  ),
  autospaceLang: {
    'lang=ja': widthOf('Web制作', AUTOSPACE.normal, { lang: 'ja' }),
    'lang=en': widthOf('Web制作', AUTOSPACE.normal, { lang: 'en' }),
    'lang=(空)': widthOf('Web制作', AUTOSPACE.normal, { lang: '' }),
  },
  inherited: inheritedOn(),
  trim: table(['「', 'です。「', 'は、「', '」「', '。」', '）、（'], TRIM),
  lineStart: Object.fromEntries(Object.entries(TRIM).map(([n, css], i) => [n, lineStart(css, LINE_START_TEXTS[i])])),
  phrase: {
    '指定なし': linesOf(HEADING),
    'auto-phrase (lang=ja)': linesOf(HEADING, { 'word-break': 'auto-phrase' }),
    'auto-phrase (lang=en)': linesOf(HEADING, { 'word-break': 'auto-phrase' }, { lang: 'en' }),
    'text-wrap: balance': linesOf(HEADING, { 'text-wrap': 'balance' }),
    'auto-phrase + balance': linesOf(HEADING, { 'word-break': 'auto-phrase', 'text-wrap': 'balance' }),
  },
}

// 手で開いたブラウザ(本物の Safari など)の結果も残せるよう、?save=名前 のときだけサーバーへ送る
const name = new URLSearchParams(location.search).get('save')
const note = document.createElement('pre')
note.style.font = '14px/1.6 ui-monospace, monospace'
note.textContent = JSON.stringify(window.__result, null, 2)
if (name) {
  const res = await fetch(`/save?name=${encodeURIComponent(name)}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(window.__result) })
  note.textContent = `${res.ok ? '保存しました。このタブは閉じてかまいません' : `保存できませんでした(${res.status})`}\n\n${note.textContent}`
}
document.body.append(note)
