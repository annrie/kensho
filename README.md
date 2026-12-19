# kensho

[English follows Japanese.](#english)

記事で取り上げたライブラリの版違いを、手元で確かめるための検証用リポジトリです。題材ごとに 1 つのディレクトリを置き、版は完全一致で固定しています。

| ディレクトリ | 内容 | StackBlitz |
|---|---|---|
| [`vue-i18n-11.4.26`](./vue-i18n-11.4.26) | vue-i18n 11.4.25 と 11.4.26 で、`escapeParameter` のサニタイズ結果を比べる(GHSA-c5hr-7299-fgvf) | [開く](https://stackblitz.com/~/github.com/annrie/kensho?startScript=vue-i18n-11.4.26&file=vue-i18n-11.4.26/fixture/cases.ts) |

StackBlitz のリンクを開くと、一番上の `package.json` にある同じ名前のスクリプトが走り、install・比較・テストのあと、右側のプレビューに結果の画面が出ます。StackBlitz の npm(10.8.2)は、npm の別名で入れた 2 つの版をうまく解決できないので、pnpm を使っています。

使い方は各ディレクトリの README を見てください。

---

<a id="english"></a>

# kensho

A repository for checking, on your own machine, how the versions of a library covered in an article differ. Each topic has its own directory, and every version is pinned exactly.

| Directory | What it checks | StackBlitz |
|---|---|---|
| [`vue-i18n-11.4.26`](./vue-i18n-11.4.26) | Compares the `escapeParameter` sanitizer output of vue-i18n 11.4.25 and 11.4.26 (GHSA-c5hr-7299-fgvf) | [Open](https://stackblitz.com/~/github.com/annrie/kensho?startScript=vue-i18n-11.4.26&file=vue-i18n-11.4.26/fixture/cases.ts) |

The StackBlitz link runs the script of the same name in the top-level `package.json`, which installs, compares and tests, then shows the result page in the preview on the right. The npm on StackBlitz (10.8.2) fails to resolve the two versions installed as npm aliases, so pnpm is used instead.

See the README in each directory for usage.
