# vue-i18n 11.4.25 → 11.4.26 の検証(GHSA-c5hr-7299-fgvf)

[English follows Japanese.](#english)

`escapeParameter: true` で翻訳文を `v-html` に描くとき、11.4.22〜11.4.25 のサニタイザーをすり抜けて `onerror` が動く翻訳文があった。11.4.26 で修正された。このディレクトリでは、同じ翻訳文を 2 つの版に通して、出力の文字列とブラウザでの動きを比べる。

- 勧告: https://github.com/intlify/vue-i18n/security/advisories/GHSA-c5hr-7299-fgvf
- リリースノート: https://github.com/intlify/vue-i18n/releases/tag/v11.4.26

## 版(すべて完全一致で固定)

| パッケージ | 版 | 入れ方 |
|---|---|---|
| vue-i18n(before) | 11.4.25 | `"vue-i18n-before": "npm:vue-i18n@11.4.25"` |
| vue-i18n(after) | 11.4.26 | `"vue-i18n-after": "npm:vue-i18n@11.4.26"` |
| vue | 3.5.47 | 勧告の再現と同じ版 |
| vitest | 5.1.1 | |
| @playwright/test | 1.65.1 | |

npm の別名で 2 つの版を 1 つの `package.json` に並べているので、1 回の install で両方が入る。pnpm 11 は既定で、公開から 1 日(`minimumReleaseAge` の既定値 1440 分)たっていない版を入れようとすると、`pnpm-workspace.yaml` に例外を自動で足す。検証では例外を足さず、1 日以上前の版に固定する。

**動かした環境**: Node 22.23.2、pnpm 11.28.5。スクリプトは `.ts` を `node` で直接動かすので、型の除去が既定で有効な Node 22.18 以降が要る(`engines` に記載)。`npm install` と `npm run compare`・`npx vitest run` でも同じ結果になることを確かめた。型チェック(tsc)は入れていないので、走らせていない。

## 使い方

```sh
pnpm install          # npm install でもよい
pnpm compare          # 各ケースを両方の版に通し、出力を並べて表示する(記事に貼る文字の差分)
pnpm test             # Vitest。出力を test/__snapshots__/ のスナップショットと照らす
pnpm shots            # Playwright。Chromium・Firefox・WebKit で onerror が動くかを確かめ、shots/ に画面を撮る
pnpm serve            # 手で見るとき。http://127.0.0.1:4178/?case=attack
```

## 構成

| 場所 | 役割 |
|---|---|
| `fixture/cases.ts` | 比べる翻訳文の一覧と、それぞれの想定(出力が変わるか、onerror が動くか) |
| `src/translate.ts` | 版ごとに `createI18n({ escapeParameter: true })` → `t()` を通す。読み込んだ版も返す |
| `scripts/compare.ts` | 出力を並べて表示する |
| `test/compare.test.ts` | 出力をスナップショットに固定する |
| `scripts/serve.ts` | ブラウザ用の配信(Node の標準機能だけ) |
| `web/page.html` | 片方の版で `v-html` に描く。onerror が動くと赤い帯が出る |
| `web/index.html` | before と after を左右に並べる(撮影用) |
| `e2e/shots.spec.ts` | 3 ブラウザで確かめて撮る |

`onerror` の中身は `alert()` ではなく `document.body.dataset.fired=1` にしてある。ダイアログはスクリーンショットに写らないため。

## 確かめた結果(2026-12-19、macOS)

- `pnpm compare`: 11.4.25 の `attack` の出力は、勧告に載っている出力と同じ(`</style>` が 1 つ消え、`onerror` が残る)。11.4.26 は `<annotation-xml` の開始タグを文字にし、`<style>a</style>` と終了タグを書く。整った翻訳文(`well-formed`)はどちらの版でも同じ。
- `pnpm shots`: `attack` は 3 ブラウザとも、11.4.25 で onerror が動き、11.4.26 で動かない。`control-literal` と `well-formed` はどちらの版でも動かない。Firefox で動くことは、勧告には書かれていない(勧告で確かめているのは Chromium・Chrome・WebKit)。

## StackBlitz について

`pnpm compare` と `pnpm test` は Node だけで動くので、StackBlitz でも動く見込み。ただし、まだ試していない。`pnpm compare` と `pnpm serve` は `.ts` を `node` で直接動かすので、StackBlitz の Node が 22.18 より古いと動かない。`pnpm test` は Vitest が `.ts` を変換するので、この条件を受けない。StackBlitz で開くには、このディレクトリを公開の GitHub リポジトリに置く必要がある。Playwright(`pnpm shots`)は StackBlitz では動かない。

---

<a id="english"></a>

# Verifying vue-i18n 11.4.25 → 11.4.26 (GHSA-c5hr-7299-fgvf)

With `escapeParameter: true`, some translations rendered with `v-html` got past the sanitizer in 11.4.22–11.4.25 and ran an `onerror` handler. 11.4.26 fixes this. This directory passes the same translations through both versions and compares the output strings and the behaviour in browsers.

- Advisory: https://github.com/intlify/vue-i18n/security/advisories/GHSA-c5hr-7299-fgvf
- Release notes: https://github.com/intlify/vue-i18n/releases/tag/v11.4.26

## Versions (all pinned exactly)

| Package | Version | How |
|---|---|---|
| vue-i18n (before) | 11.4.25 | `"vue-i18n-before": "npm:vue-i18n@11.4.25"` |
| vue-i18n (after) | 11.4.26 | `"vue-i18n-after": "npm:vue-i18n@11.4.26"` |
| vue | 3.5.47 | Same as the advisory's reproduction |
| vitest | 5.1.1 | |
| @playwright/test | 1.65.1 | |

Both versions sit in one `package.json` as npm aliases, so a single install gets both. By default, pnpm 11 adds an exception to `pnpm-workspace.yaml` when you install a version published less than a day ago (`minimumReleaseAge` defaults to 1440 minutes). Here no exception is added; every version is at least a day old.

**Tested with**: Node 22.23.2 and pnpm 11.28.5. The scripts run `.ts` files directly with `node`, which needs Node 22.18 or later, where type stripping is on by default (see `engines`). `npm install` with `npm run compare` and `npx vitest run` gave the same results. There is no type check (tsc), so none was run.

## Usage

```sh
pnpm install          # npm install also works
pnpm compare          # print each case's output from both versions side by side (the text diff for the article)
pnpm test             # Vitest: check the output against the snapshots in test/__snapshots__/
pnpm shots            # Playwright: check whether onerror runs in Chromium, Firefox and WebKit, and save screenshots to shots/
pnpm serve            # to look by hand: http://127.0.0.1:4178/?case=attack
```

## Layout

| Path | Role |
|---|---|
| `fixture/cases.ts` | The translations to compare, and what each is expected to do (output changes or not, onerror runs or not) |
| `src/translate.ts` | Runs `createI18n({ escapeParameter: true })` → `t()` for each version and reports the version it loaded |
| `scripts/compare.ts` | Prints the outputs side by side |
| `test/compare.test.ts` | Freezes the outputs as snapshots |
| `scripts/serve.ts` | Serves the browser pages (Node built-ins only) |
| `web/page.html` | Renders with `v-html` in one version; a red bar appears if onerror runs |
| `web/index.html` | Shows before and after side by side (for screenshots) |
| `e2e/shots.spec.ts` | Checks the three browsers and takes the screenshots |

The `onerror` body is `document.body.dataset.fired=1`, not `alert()`, because dialogs do not appear in screenshots.

## Results (2026-12-19, macOS)

- `pnpm compare`: the 11.4.25 output for `attack` matches the output in the advisory (one `</style>` is removed and `onerror` is kept). 11.4.26 turns the `<annotation-xml` start tag into text and writes `<style>a</style>` with its end tag. The well-formed translation (`well-formed`) is the same in both versions.
- `pnpm shots`: for `attack`, onerror runs with 11.4.25 and does not run with 11.4.26 in all three browsers. For `control-literal` and `well-formed` it runs in neither version. The advisory does not mention Firefox (it was confirmed on Chromium, Chrome and WebKit).

## About StackBlitz

`pnpm compare` and `pnpm test` need only Node, so they should run on StackBlitz, but this has not been tried yet. `pnpm compare` and `pnpm serve` run `.ts` directly with `node`, so they fail if the Node on StackBlitz is older than 22.18. `pnpm test` is not affected, because Vitest transforms the `.ts` files itself. To open the directory there, it has to be in a public GitHub repository. Playwright (`pnpm shots`) does not run on StackBlitz.
