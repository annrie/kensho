# 日本語の文字組み CSS の検証

[English follows Japanese.](#english)

`text-autospace`・`text-spacing-trim`・`word-break: auto-phrase` を指定すると何が変わるかを、ブラウザごとに幅を測って比べる。

- 記事: [phantomoon](https://phantomoon.com/archives/japanese-text-spacing/)、[Zenn](https://zenn.dev/annrie/articles/d60c7284769d43)
- きっかけ: [日本語サイトで指定しておきたいCSS 2026年版](https://qiita.com/tofu_frontend/items/6a1bb7d80a58736eef0e)(@tofu_frontend さん)
- 仕様: https://drafts.csswg.org/css-text-4/

![指定する前と後を並べた見本](./shots/compare.png)

## 使い方

```sh
pnpm serve     # 見本を開く(http://127.0.0.1:4179/)。/ が前と後、/narrow.html が狭い列、/measure.html が測定
pnpm install   # 下の 2 つを使うときだけ要る
pnpm measure   # Chrome(本体)・Firefox・WebKit(Playwright 1.65.1)で測り、results/ に書く
pnpm shots     # 見本の画像を shots/ に撮る
```

Firefox と WebKit は、先に `pnpm exec playwright install firefox webkit` で入れる。スクリプトは `.ts` を `node` で直接動かすので、Node 22.18 以降が要る。

本物の Safari の結果は、`pnpm serve` を動かして `http://127.0.0.1:4179/measure.html?save=safari` を Safari で開くと `results/safari.json` に残る。

## 測り方

1em = 100px にして、文字列を 1 行で描いた幅を `Range.getBoundingClientRect()` で測り、em で表す。書体は Hiragino Sans(macOS)。半角スペースの幅などは書体で変わる。

## 分かったこと(2026-12-19〜20、macOS、Chrome 159・Firefox 159・WebKit 27.2・Safari 27.3)

Safari 27.3(本物)の結果は、WebKit 27.2 と全項目で一致した。

### text-autospace

| | Chrome | Firefox | WebKit |
|---|---|---|---|
| 何も書かないときの値 | `no-autospace` | `no-autospace` | `no-autospace` |
| `normal` で入る空き(「Web制作」) | 0.125em | 0.125em | 0.125em |
| 手で入れた半角スペース(「Web 制作」) | 約 0.333em | 約 0.333em | 約 0.333em |
| 半角スペースがある所に `normal` | 変わらない | 変わらない | 変わらない |
| `<a>`・`<b>`・`<code>` をまたぐ所 | 入る | 入る | **入らない** |
| 親に `normal` を指定したときの `<pre>`・`<code>` | `normal` を継ぐ | `no-autospace` のまま | `normal` を継ぐ |
| `lang` が `ja`・`en`・空 | 差なし | 差なし | 差なし |

- 仕様書の初期値は `normal` だが、実装はどれも `no-autospace`。
- タグをまたぐ所の扱いは、仕様書では「行の中のタグの境目は無視して、隣り合うかを判断する」。WebKit の結果はこれと合わない。WebKit の既知の不具合で、2026-12-20 の時点で未解決: https://bugs.webkit.org/show_bug.cgi?id=299306
- 初期値を仕様どおり `normal` に変える件も WebKit に報告がある(同じ時点で未解決): https://bugs.webkit.org/show_bug.cgi?id=287355
- `input`・`textarea`・`button` は 3 つとも親の `normal` を継ぐ。

### text-spacing-trim(Chrome だけが対応)

- 何も書かないときの値は `normal` で、連続する約物(「は、「」「」「」「。」」)は**指定しなくても詰まる**。`space-all` で詰めなくなる。
- 行頭の「 は、`normal` では全角のまま、`trim-start` ですべての行が半角幅に詰まる。`space-first` は 1 行目だけ全角。
- 行を作る側の要素(ブロック)に指定する。`span` に指定しても行頭は詰まらない。
- **見本の落とし穴(Chrome 159)**: 同じ文字列を同じページに別の値で並べると、後から描いたほうの 1 行目が、先に描いた結果のままになる。見本では値ごとに文字列を変えるか、ページを分ける(この見本は iframe で分けている)。既知の不具合かどうかは確かめていない。

### word-break: auto-phrase(Chrome だけが対応)

- 文節の切れ目で改行する。`lang="en"` にすると効かない。
- **狭い列を押し広げる**: 文節の途中で改行しないぶん、見出しの最小の幅が広がる。幅 150px の grid に置いた見出しは 208px になった。`overflow-wrap: anywhere` も指定すると 150px に収まる(`web/narrow.html`)。
- 本文に使うと右端がそろわない。幅 350px の段落で、右端の空きの平均が 11px から 65px になった。

---

<a id="english"></a>

# Checking CSS for Japanese text spacing

This directory measures, browser by browser, what changes when you set `text-autospace`, `text-spacing-trim` and `word-break: auto-phrase`.

- Articles (in Japanese): [phantomoon](https://phantomoon.com/archives/japanese-text-spacing/), [Zenn](https://zenn.dev/annrie/articles/d60c7284769d43)
- What prompted it (in Japanese): [CSS worth setting on Japanese sites, 2026 edition](https://qiita.com/tofu_frontend/items/6a1bb7d80a58736eef0e) by @tofu_frontend
- Specification: https://drafts.csswg.org/css-text-4/

## Usage

```sh
pnpm serve     # Open the samples (http://127.0.0.1:4179/): / is before and after, /narrow.html a narrow column, /measure.html the measurements
pnpm install   # Only needed for the two commands below
pnpm measure   # Measure in Chrome, Firefox and WebKit (Playwright 1.65.1) and write to results/
pnpm shots     # Take the sample screenshots into shots/
```

Install Firefox and WebKit first with `pnpm exec playwright install firefox webkit`. The scripts run `.ts` files directly with `node`, so Node 22.18 or later is required.

To record results from the real Safari, run `pnpm serve` and open `http://127.0.0.1:4179/measure.html?save=safari` in Safari. They are saved to `results/safari.json`.

## How it measures

With 1em set to 100px, each string is drawn on one line and its width is read with `Range.getBoundingClientRect()`, then expressed in em. The font is Hiragino Sans on macOS; values such as the width of a typed space depend on the font.

## Findings (19–20 December 2026, macOS, Chrome 159, Firefox 159, WebKit 27.2, Safari 27.3)

The real Safari 27.3 matched WebKit 27.2 on every item.

### text-autospace

| | Chrome | Firefox | WebKit |
|---|---|---|---|
| Value when nothing is set | `no-autospace` | `no-autospace` | `no-autospace` |
| Gap added by `normal` ("Web制作") | 0.125em | 0.125em | 0.125em |
| A space typed by hand ("Web 制作") | about 0.333em | about 0.333em | about 0.333em |
| `normal` where a space already exists | no change | no change | no change |
| Across `<a>`, `<b>` and `<code>` boundaries | added | added | **not added** |
| `<pre>` and `<code>` when the parent is `normal` | inherit `normal` | stay `no-autospace` | inherit `normal` |
| `lang` set to `ja`, `en` or empty | no difference | no difference | no difference |

- The initial value in the specification is `normal`, but all three browsers use `no-autospace`.
- The specification says inline element boundaries are ignored when deciding whether characters are adjacent. WebKit does not do this; it is a known bug, still open on 20 December 2026: https://bugs.webkit.org/show_bug.cgi?id=299306
- Changing WebKit's initial value to `normal` is also tracked, and was open on the same date: https://bugs.webkit.org/show_bug.cgi?id=287355
- `input`, `textarea` and `button` inherit `normal` from the parent in all three.

### text-spacing-trim (Chrome only)

- The value when nothing is set is `normal`, and consecutive punctuation is **already tightened without any CSS**. `space-all` turns that off.
- An opening bracket at the start of a line stays full width with `normal`. `trim-start` trims it on every line, and `space-first` keeps only the first line full width.
- Set it on the element that creates the lines (a block). Setting it on a `span` does not trim the start of a line.
- **A trap when making samples (Chrome 159)**: if the same string appears on one page with different values, the first line of the later one keeps the result of the earlier one. Use different strings or separate pages; these samples use iframes. Whether this is a known bug has not been checked.

### word-break: auto-phrase (Chrome only)

- Lines break between phrases. It has no effect with `lang="en"`.
- **It can push a narrow column wider**: because lines no longer break inside a phrase, the minimum width of a heading grows. A heading in a 150px grid became 208px wide. Adding `overflow-wrap: anywhere` brought it back to 150px (`web/narrow.html`).
- In body text the right edge becomes ragged. In a 350px paragraph, the average gap at the right edge went from 11px to 65px.
