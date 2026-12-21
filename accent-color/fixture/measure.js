// web/sample.html の data-probe を付けた要素について、計算された色を読む。
// 結果は window.__result に置き、各要素の下にも文字で出す(色だけで見比べなくて済むように)。

/** rgb()/rgba()/color() の文字列から 0〜1 の sRGB を取り出す。読めなければ null */
function parseRgb(value) {
  const m = value.match(/rgba?\(([^)]+)\)/)
  if (m) {
    const [r, g, b, a = 1] = m[1].split(/[ ,/]+/).filter(Boolean).map(Number)
    if (a === 0) return null // 透明な背景(帯ではない要素)はコントラスト比を出さない
    return [r / 255, g / 255, b / 255]
  }
  const c = value.match(/color\(srgb ([^)]+)\)/)
  if (c) return c[1].split(/[ /]+/).filter(Boolean).slice(0, 3).map(Number)
  return null
}

/** WCAG 2 のコントラスト比 */
function contrast(a, b) {
  const lum = (rgb) => {
    const [r, g, bl] = rgb.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl
  }
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
  return Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100
}

const probes = {}
for (const el of document.querySelectorAll('[data-probe]')) {
  const cs = getComputedStyle(el)
  const bg = cs.backgroundColor
  const fg = cs.color
  const pb = parseRgb(bg)
  const pf = parseRgb(fg)
  const row = {
    accentColor: cs.accentColor,
    background: bg,
    color: fg,
    contrast: pb && pf ? contrast(pb, pf) : null,
  }
  probes[el.dataset.probe] = row
  const out = document.createElement('output')
  out.textContent = `accent-color: ${row.accentColor}\n背景: ${row.background}\n文字: ${row.color}${row.contrast ? `\nコントラスト比: ${row.contrast}:1` : ''}`
  el.after(out)
}

window.__result = {
  userAgent: navigator.userAgent,
  supports: {
    'color: AccentColor': CSS.supports('color', 'AccentColor'),
    'color: AccentColorText': CSS.supports('color', 'AccentColorText'),
    'accent-color: red': CSS.supports('accent-color', 'red'),
  },
  forcedColors: matchMedia('(forced-colors: active)').matches,
  probes,
}

// 手で開いたブラウザ(本物の Safari など)の結果も残せるよう、?save=名前 のときだけサーバーへ送る
const name = new URLSearchParams(location.search).get('save')
if (name) {
  const res = await fetch(`/save?name=${encodeURIComponent(name)}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(window.__result) })
  const note = document.createElement('p')
  note.textContent = res.ok ? '保存しました。このタブは閉じてかまいません' : `保存できませんでした(${res.status})`
  document.body.prepend(note)
}
