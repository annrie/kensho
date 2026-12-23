# kensho

[English follows Japanese.](#english)

記事で取り上げたライブラリの版違いや、ブラウザごとの CSS の違いを、手元で確かめるための検証用リポジトリです。題材ごとに 1 つのディレクトリを置き、版は完全一致で固定しています。

| ディレクトリ | 内容 | StackBlitz |
|---|---|---|
| [`vue-i18n-11.4.26`](./vue-i18n-11.4.26) | vue-i18n 11.4.25 と 11.4.26 で、`escapeParameter` のサニタイズ結果を比べる(GHSA-c5hr-7299-fgvf) | [開く](https://stackblitz.com/~/github.com/annrie/kensho?startScript=vue-i18n-11.4.26&file=vue-i18n-11.4.26/fixture/cases.ts) |
| [`japanese-text-spacing`](./japanese-text-spacing) | `text-autospace`・`text-spacing-trim`・`word-break: auto-phrase` の効き方を、ブラウザごとに幅を測って比べる | [開く](https://stackblitz.com/~/github.com/annrie/kensho?startScript=japanese-text-spacing&file=japanese-text-spacing/web/sample.html) |
| [`nuxt-4.6.4`](./nuxt-4.6.4) | Nuxt 4.6.3・4.6.4・4.7.1 で、本番のエラーページに残る値、`swr` がキャッシュする応答、`%2F` を含むパスへのルートルールを比べる | — |
| [`accent-color`](./accent-color) | Chrome 159 で `AccentColor`・`AccentColorText` が `accent-color` に追従するかを、ブラウザごとに計算された色で比べる | [開く](https://stackblitz.com/~/github.com/annrie/kensho?startScript=accent-color&file=accent-color/web/sample.html) |
| [`bottom-sheet`](./bottom-sheet) | CSS のスクロールスナップで作るボトムシートを、自作の最小版と pure-web-bottom-sheet 1.1.1 で比べる。JavaScript なしで動く所も確かめる | [開く](https://stackblitz.com/~/github.com/annrie/kensho?startScript=bottom-sheet&file=bottom-sheet/web/mini.html) |

「—」のディレクトリは、バージョンごとにサイトを組み立てるので、手元で動かします。StackBlitz のリンクを開くと、一番上の `package.json` にある同じ名前のスクリプトが走り、右側のプレビューに結果の画面が出ます。StackBlitz の npm(10.8.2)は、npm の別名で入れた 2 つの版をうまく解決できないので、pnpm を使っています。

使い方は各ディレクトリの README を見てください。

---

<a id="english"></a>

# kensho

A repository for checking, on your own machine, what the articles cover: how versions of a library differ, or how browsers handle CSS. Each topic has its own directory, and every version is pinned exactly.

| Directory | What it checks | StackBlitz |
|---|---|---|
| [`vue-i18n-11.4.26`](./vue-i18n-11.4.26) | Compares the `escapeParameter` sanitizer output of vue-i18n 11.4.25 and 11.4.26 (GHSA-c5hr-7299-fgvf) | [Open](https://stackblitz.com/~/github.com/annrie/kensho?startScript=vue-i18n-11.4.26&file=vue-i18n-11.4.26/fixture/cases.ts) |
| [`japanese-text-spacing`](./japanese-text-spacing) | Measures, browser by browser, what `text-autospace`, `text-spacing-trim` and `word-break: auto-phrase` change | [Open](https://stackblitz.com/~/github.com/annrie/kensho?startScript=japanese-text-spacing&file=japanese-text-spacing/web/sample.html) |
| [`nuxt-4.6.4`](./nuxt-4.6.4) | Compares, on Nuxt 4.6.3, 4.6.4 and 4.7.1, what stays on production error pages, which responses `swr` caches, and route rules on paths containing `%2F` | — |
| [`accent-color`](./accent-color) | Compares, browser by browser, whether `AccentColor` and `AccentColorText` follow `accent-color` (changed in Chrome 159), using computed colors | [Open](https://stackblitz.com/~/github.com/annrie/kensho?startScript=accent-color&file=accent-color/web/sample.html) |
| [`bottom-sheet`](./bottom-sheet) | Compares a bottom sheet built with CSS scroll snap: a minimal hand-written version and pure-web-bottom-sheet 1.1.1, with and without JavaScript | [Open](https://stackblitz.com/~/github.com/annrie/kensho?startScript=bottom-sheet&file=bottom-sheet/web/mini.html) |

Directories marked "—" build a site for each version, so run them locally. The StackBlitz link runs the script of the same name in the top-level `package.json`, and shows the result page in the preview on the right. The npm on StackBlitz (10.8.2) fails to resolve the two versions installed as npm aliases, so pnpm is used instead.

See the README in each directory for usage.
