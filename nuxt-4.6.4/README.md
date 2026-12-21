# Nuxt 4.6.4 で変わった動き

[English follows Japanese.](#english)

Nuxt 4.6.4（2026-11-02 のセキュリティリリース）で変わった次の 3 つを、同じアプリを 4 つの組み合わせで組み立てて比べる。

- 本番でページの描画に失敗したときの、エラーページと埋め込みデータに残る値
- `swr` のルートルールがキャッシュする応答（POST、Cookie、`Cache-Control: private` / `no-store`）
- `%2F`（エンコードされたスラッシュ）を含むパスへのルートルール

- 記事: [nuxtation](https://nuxtation.phantomoon.com/blog/nuxt-4-6-4-behavior-changes)、[Zenn](https://zenn.dev/annrie/articles/18f2e2d49d3253)
- リリースノート: https://github.com/nuxt/nuxt/releases/tag/v4.6.4

| フォルダー | Nuxt | nitropack | 位置づけ |
|---|---|---|---|
| `versions/v4.6.3-nitro2.13.5` | 4.6.3 | 2.13.5 | 修正の前 |
| `versions/v4.6.3` | 4.6.3 | 2.14.0 | 4.6.3 を今入れた場合（`^2.13.5` で 2.14 系が入る） |
| `versions/v4.6.4` | 4.6.4 | 2.13.6 | 公開されたときの組み合わせ |
| `versions/v4.7.1` | 4.7.1 | 2.14.0 | 最新 |

アプリのソースは `src/` に 1 つだけ置き、`scripts/sync.ts` が各フォルダーに写す。

## 動かし方

Node.js 22.18 以降と pnpm が要る。

```sh
pnpm install:all   # 4 つのフォルダーに依存を入れる
pnpm build         # src/ を写して、4 つを同時に本番ビルドする
pnpm compare       # 4 つのサーバーを 3401〜3404 番で立て、同じ要求を送って表に出す
```

結果の全体は `results/<フォルダー名>.json` に残る。

## 結果（2026-12-21）

| 項目 | 4.6.3 + 2.13.5 | 4.6.3 + 2.14.0 | 4.6.4 + 2.13.6 | 4.7.1 |
|---|---|---|---|---|
| `new Error()` の説明がエラーページに出る | 出る | 出る | 出ない（Server Error） | 出ない |
| `$fetch` の失敗をそのまま投げたときの API の説明と内側の URL | 出る | 出る | 出ない | 出ない |
| `createError(e)` で包んで投げ直したとき | 出る | 出る | **出る** | **出る** |
| 値を選んで `createError({ ... })` を投げ直したとき | 選んだ値だけ | 選んだ値だけ | 選んだ値だけ | 選んだ値だけ |
| swr: POST をキャッシュする | する | しない | しない | しない |
| swr: Cookie を付けた応答をキャッシュする | する | しない | しない | しない |
| swr: `private` / `no-store` の応答をキャッシュする | する | しない | しない | しない |
| `/api/**` のルールが `/api%2Fping` に効く | 効かない | 効かない | 効く | 効く |

- エラーの詳細とエンコードされたスラッシュは Nuxt 側の修正、キャッシュは nitropack 側の修正。4.6.3 のままでも、今インストールすると nitropack 2.14 が入り、キャッシュの修正だけは入る
- 隠された詳細は、サーバーのログには `[unhandled]` の印付きで残る

---

<a id="english"></a>

# Behavior changes in Nuxt 4.6.4

Builds the same app with four combinations of Nuxt and nitropack and compares three changes in Nuxt 4.6.4 (the security release of 2026-11-02):

- What remains on the error page and in the embedded payload when page rendering fails in production
- Which responses the `swr` route rule caches (POST, cookies, `Cache-Control: private` / `no-store`)
- Route rules on paths containing `%2F` (an encoded slash)

- Article (in Japanese): [nuxtation](https://nuxtation.phantomoon.com/blog/nuxt-4-6-4-behavior-changes), [Zenn](https://zenn.dev/annrie/articles/18f2e2d49d3253)
- Release notes: https://github.com/nuxt/nuxt/releases/tag/v4.6.4

| Folder | Nuxt | nitropack | Role |
|---|---|---|---|
| `versions/v4.6.3-nitro2.13.5` | 4.6.3 | 2.13.5 | Before the fix |
| `versions/v4.6.3` | 4.6.3 | 2.14.0 | 4.6.3 installed today (`^2.13.5` resolves to 2.14) |
| `versions/v4.6.4` | 4.6.4 | 2.13.6 | As released |
| `versions/v4.7.1` | 4.7.1 | 2.14.0 | Latest |

The app source lives only in `src/`; `scripts/sync.ts` copies it into each folder.

## Running it

Requires Node.js 22.18 or later and pnpm.

```sh
pnpm install:all   # install dependencies in the four folders
pnpm build         # copy src/ and build all four for production in parallel
pnpm compare       # start the four servers on ports 3401-3404, send the same requests and print a table
```

Full results are saved to `results/<folder>.json`.

## Results (2026-12-21)

| Check | 4.6.3 + 2.13.5 | 4.6.3 + 2.14.0 | 4.6.4 + 2.13.6 | 4.7.1 |
|---|---|---|---|---|
| The message of `new Error()` shows on the error page | Yes | Yes | No (Server Error) | No |
| API message and internal URL when a failed `$fetch` is thrown as is | Yes | Yes | No | No |
| When rethrown wrapped as `createError(e)` | Yes | Yes | **Yes** | **Yes** |
| When rethrown as `createError({ ... })` with chosen values | Chosen values only | Chosen values only | Chosen values only | Chosen values only |
| swr caches POST | Yes | No | No | No |
| swr caches responses that set a cookie | Yes | No | No | No |
| swr caches `private` / `no-store` responses | Yes | No | No | No |
| The `/api/**` rule applies to `/api%2Fping` | No | No | Yes | Yes |

- The error details and the encoded slash are fixed in Nuxt; caching is fixed in nitropack. Even on 4.6.3, a fresh install pulls in nitropack 2.14, which already has the caching fix
- The hidden details still appear in the server log, marked `[unhandled]`
