# AccentColor と accent-color の検証

[English follows Japanese.](#english)

Chrome 159 で、システムカラーの `AccentColor`・`AccentColorText` が、要素の `accent-color` の値に追従するようになった。この変更を、ブラウザごとに計算された色で比べる。

- 記事: [phantomoon](https://phantomoon.com/archives/accent-color/)、[Zenn](https://zenn.dev/annrie/articles/0f44615cb4cb4e)
- 一次情報: [Chrome 159 のリリースノート](https://chromestatus.com/release-notes/159)、[機能のページ](https://chromestatus.com/feature/6207138742534144)
- 仕様: https://www.w3.org/TR/css-color-4/#css-system-colors (2026-12-17 版。「AccentColor は accent-color から値を取る。強制カラーモードのときを除く」)
- デモ(機能の作者): https://kyerebo.github.io/demos/system-accent-color/index.html

![Chrome 159 で見本を開いたところ](./shots/chrome.png)

## 使い方

```sh
pnpm serve     # 見本を開く(http://127.0.0.1:4180/)
pnpm install   # 下の 2 つを使うときだけ要る
pnpm measure   # Chrome(本体)・Edge・Firefox・WebKit(Playwright 1.65.1)で測り、results/ に書く
pnpm shots     # 見本の画像を shots/ に撮る
```

Firefox と WebKit は、先に `pnpm exec playwright install firefox webkit` で入れる。Edge は入っていなければ飛ばす。スクリプトは `.ts` を `node` で直接動かすので、Node 22.18 以降が要る。

本物の Safari と Firefox の結果は、`pnpm serve` を動かして `http://127.0.0.1:4180/?save=safari`(Firefox は `?save=firefox-app`)を開くと `results/` に残る。

## 測り方

見本の各枠に、`background: AccentColor; color: AccentColorText` の帯を置き、`getComputedStyle()` で背景と文字の色を読む。コントラスト比は WCAG 2 の式で出す。数値は帯の下にも文字で出している。

変わる前の Chromium として Edge 155 を使った。Chrome 159 で機能(`CSSSystemAccentColorKeyword`)を `--disable-blink-features` と `--disable-features` で切ろうとしたが、どちらも結果が変わらなかった。

## 分かったこと(2026-12-21、macOS、OS のアクセントカラーは既定のまま)

使ったブラウザ: Chrome 159.0.8154.113、Edge 155.0.4283.60、Firefox 159.0(Playwright)、Firefox 162.0.1(本体)、WebKit 27.2(Playwright)、Safari 27.3(本体)。Safari 27.3 の結果は、WebKit 27.2 と全項目で一致した。

| `accent-color` | Chrome 159 | Edge 155 | Firefox | Safari・WebKit |
|---|---|---|---|---|
| 指定なし(`auto`) | `rgb(0,117,255)` に白 | 同じ | 本体 `rgb(0,122,255)`、Playwright `rgb(0,96,223)` に白 | `rgb(0,122,255)` に黒 |
| `#1e3a8a`(紺) | **紺に白(10.36:1)** | 指定なしと同じ | 指定なしと同じ | 指定なしと同じ |
| `#c2410c`(朱) | **朱に白(5.18:1)** | 同上 | 同上 | 同上 |
| `#fde047`(黄) | **黄に黒(15.93:1)** | 同上 | 同上 | 同上 |
| 入れ子で黄に上書き | 内側だけ黄 | 同上 | 同上 | 同上 |

- 追従するのは Chrome 159 だけ。ほかのブラウザでは、フォーム部品は `accent-color` の色になるのに、`AccentColor` を使った部品は固定の青のまま。
- `CSS.supports('color', 'AccentColor')` はどれも `true`。追従するかどうかは、CSS からは見分けられない。
- `accent-color: auto` のとき、Chrome はふつうのタブで OS の色を使わない(デモの説明では、Web アプリとしてインストールしたときだけ使う)。`color-scheme: dark` でも同じ色。

### 色が決まる場所(Chrome 159)

- **`color` を継ぐ**: 親に `accent-color: #1e3a8a; color: AccentColor`、子に `accent-color: #fde047` だけを書くと、子の文字は紺のまま。仕様では、システムカラーの計算値は対応する色そのものなので、親で色が決まってから継がれる。
- **カスタムプロパティ**: 親に `--brand: AccentColor` を書き、子(`accent-color: #fde047`)で `background: var(--brand)` にすると黄になる。登録していない変数は、使う所で値が解決される。
- **`@property` で `<color>` として登録した変数**: 同じ書き方で紺になる。登録した変数は書いた要素で色に決まるため。このとき `AccentColorText` は子の黄に合わせて黒になり、紺に黒で 2.03:1 まで落ちた。

### どのブラウザでも同じ色にする書き方

```css
.card { --accent: #1e3a8a; accent-color: var(--accent); }
.card .button { background: var(--accent); color: contrast-color(var(--accent)); }
```

`contrast-color()` は、ここで使った全ブラウザ(Edge 155 も)で通り、紺に白、黄に黒になった(見本の 10 番)。

### 強制カラーモード(まねただけ)

Playwright の `emulateMedia({ forcedColors: 'active' })` で Chrome を強制カラーモードにすると、`accent-color` の計算値が `auto` になり、`AccentColor` は固定の青に戻った。macOS でまねた結果で、Windows のハイコントラストでは試していない。

### 試していないこと

- Web アプリとしてインストールしたときの `auto`
- Windows の本物の強制カラーモード
- Android の Chrome

---

<a id="english"></a>

# Checking AccentColor and accent-color

In Chrome 159, the system colors `AccentColor` and `AccentColorText` started to follow the element's `accent-color` value. This directory compares the computed colors browser by browser.

- Articles (in Japanese): [phantomoon](https://phantomoon.com/archives/accent-color/), [Zenn](https://zenn.dev/annrie/articles/0f44615cb4cb4e)
- Primary sources: [Chrome 159 release notes](https://chromestatus.com/release-notes/159), [feature entry](https://chromestatus.com/feature/6207138742534144)
- Specification: https://www.w3.org/TR/css-color-4/#css-system-colors (17 December 2026 draft: AccentColor takes its value from accent-color, unless Forced Colors Mode is enabled)
- Demo by the feature's author: https://kyerebo.github.io/demos/system-accent-color/index.html

## Usage

```sh
pnpm serve     # Open the samples (http://127.0.0.1:4180/)
pnpm install   # Only needed for the two commands below
pnpm measure   # Measure in Chrome, Edge, Firefox and WebKit (Playwright 1.65.1) and write to results/
pnpm shots     # Take screenshots of the samples into shots/
```

Install Firefox and WebKit first with `pnpm exec playwright install firefox webkit`. Edge is skipped if it is not installed. The scripts run `.ts` files directly with `node`, so Node 22.18 or later is required.

To record results from the real Safari or Firefox, run `pnpm serve` and open `http://127.0.0.1:4180/?save=safari` (or `?save=firefox-app` in Firefox). They are saved to `results/`.

## How it measures

Each sample has a band styled with `background: AccentColor; color: AccentColorText`. The background and text colors are read with `getComputedStyle()`, and the contrast ratio uses the WCAG 2 formula. The values are also printed under each band.

Edge 155 serves as the Chromium from before the change. Turning the feature (`CSSSystemAccentColorKeyword`) off in Chrome 159 with `--disable-blink-features` or `--disable-features` did not change any result.

## Findings (21 December 2026, macOS, default system accent color)

Browsers: Chrome 159.0.8154.113, Edge 155.0.4283.60, Firefox 159.0 (Playwright), Firefox 162.0.1 (app), WebKit 27.2 (Playwright), Safari 27.3 (app). Safari 27.3 matched WebKit 27.2 on every item.

| `accent-color` | Chrome 159 | Edge 155 | Firefox | Safari / WebKit |
|---|---|---|---|---|
| Not set (`auto`) | white on `rgb(0,117,255)` | same | white on `rgb(0,122,255)` (app), `rgb(0,96,223)` (Playwright) | black on `rgb(0,122,255)` |
| `#1e3a8a` (navy) | **white on navy (10.36:1)** | same as not set | same as not set | same as not set |
| `#c2410c` (vermilion) | **white on vermilion (5.18:1)** | same | same | same |
| `#fde047` (yellow) | **black on yellow (15.93:1)** | same | same | same |
| Overridden to yellow in a nested element | only the inner one turns yellow | same | same | same |

- Only Chrome 159 follows. In the other browsers, form controls take the `accent-color`, but anything using `AccentColor` stays a fixed blue.
- `CSS.supports('color', 'AccentColor')` is `true` everywhere, so CSS cannot tell whether the keyword follows `accent-color`.
- With `accent-color: auto`, Chrome does not use the OS color in a normal tab (the demo says it does only for sites installed as web apps). `color-scheme: dark` gives the same color.

### Where the color is decided (Chrome 159)

- **Inherited `color`**: with `accent-color: #1e3a8a; color: AccentColor` on the parent and only `accent-color: #fde047` on the child, the child's text stays navy. The specification says the computed value of a system color is the color itself, so it is decided on the parent and then inherited.
- **Custom properties**: with `--brand: AccentColor` on the parent and `background: var(--brand)` on the child (`accent-color: #fde047`), the background is yellow. An unregistered property is resolved where it is used.
- **A property registered as `<color>` with `@property`**: the same pattern gives navy, because a registered property is computed on the element that declares it. `AccentColorText` still follows the child's yellow and becomes black, so the contrast drops to 2.03:1 (black on navy).

### Getting the same colors in every browser

```css
.card { --accent: #1e3a8a; accent-color: var(--accent); }
.card .button { background: var(--accent); color: contrast-color(var(--accent)); }
```

`contrast-color()` worked in every browser used here, Edge 155 included: white on navy and black on yellow (sample 10).

### Forced colors mode (emulated only)

With Chrome put into forced colors mode by Playwright's `emulateMedia({ forcedColors: 'active' })`, the computed `accent-color` became `auto` and `AccentColor` went back to the fixed blue. This was emulated on macOS; Windows high contrast was not tried.

### Not tried

- `auto` on a site installed as a web app
- Real forced colors mode on Windows
- Chrome on Android
