# kensho

[English follows Japanese.](#english)

記事で取り上げたライブラリの版違いを、手元で確かめるための検証用リポジトリです。題材ごとに 1 つのディレクトリを置き、版は完全一致で固定しています。

| ディレクトリ | 内容 | StackBlitz |
|---|---|---|
| [`vue-i18n-11.4.26`](./vue-i18n-11.4.26) | vue-i18n 11.4.25 と 11.4.26 で、`escapeParameter` のサニタイズ結果を比べる(GHSA-c5hr-7299-fgvf) | [開く](https://stackblitz.com/github/annrie/kensho/tree/main/vue-i18n-11.4.26) |

使い方は各ディレクトリの README を見てください。

---

<a id="english"></a>

# kensho

A repository for checking, on your own machine, how the versions of a library covered in an article differ. Each topic has its own directory, and every version is pinned exactly.

| Directory | What it checks | StackBlitz |
|---|---|---|
| [`vue-i18n-11.4.26`](./vue-i18n-11.4.26) | Compares the `escapeParameter` sanitizer output of vue-i18n 11.4.25 and 11.4.26 (GHSA-c5hr-7299-fgvf) | [Open](https://stackblitz.com/github/annrie/kensho/tree/main/vue-i18n-11.4.26) |

See the README in each directory for usage.
