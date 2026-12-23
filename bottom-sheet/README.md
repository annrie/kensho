# CSS のスクロールスナップで作るボトムシートの検証

[English follows Japanese.](#english)

画面の下から出てくるボトムシートを、CSS のスクロールスナップと Popover API で作る。自作の最小版と [pure-web-bottom-sheet](https://github.com/viliket/pure-web-bottom-sheet) 1.1.1 を同じ手順で操作し、JavaScript なしで動く所と要る所を比べる。

![自作の最小版を 3 つの高さに止めたところ](./shots/stops.png)

## 使い方

```sh
pnpm install
pnpm serve     # 見本を開く(http://127.0.0.1:4181/)
pnpm measure   # Chrome(本体)・Firefox・WebKit(Playwright 1.65.1)で操作して測り、results/ に書く
pnpm shots     # 記事の画像を shots/ に撮る
```

Firefox と WebKit は、先に `pnpm exec playwright install firefox webkit` で入れる。スクリプトは `.ts` を `node` で直接動かすので、Node 22.18 以降が要る。

## 結果(2026-12-23、macOS、画面は 390×800)

Chrome 159.0.8154.113、Firefox 159.0、WebKit 27.2 で測った。数字は、画面の下からシートの上端までの高さ。

| 操作 | 自作の最小版 | ライブラリ | ライブラリ(JavaScript なし) |
|---|---|---|---|
| 開いた直後 | 360px | 388px | 388px |
| ホイールを 120 回す | 540px | 582px | 582px |
| 外側をクリック、Escape | 閉じる | 閉じる | 閉じる |
| 下まで戻す、Home キー | 180px(25% で止まる) | 閉じる | 0px(見えないが、開いたまま) |

3 つのブラウザで同じ結果だった。「ライブラリ(JavaScript なし)」は、`pure-web-bottom-sheet/ssr` のテンプレートを宣言的 Shadow DOM として HTML に書き込んだもの。

自作の最小版から 1 つずつ外すと、次のようになる。

| 外すもの | 起きること |
|---|---|
| 初期位置の指定 | 50% ではなく 25% で開く。開き直すと、前の位置のまま |
| `display: flow-root` | 上端が 20px 低くなる。末尾の手前で止まる(Chrome・Firefox は 16px 手前、WebKit は 1 画面分から先へ進めない) |
| iPhone 向けの回避 | iPhone の Safari 27.3 で、なぞってもシートが動かない([WebKit 183870](https://bugs.webkit.org/show_bug.cgi?id=183870)) |

iPhone の結果は、同じ指定の見本を実機で操作して確かめた。`pnpm measure` では測れない。

---

<a id="english"></a>

# Checking a bottom sheet built with CSS scroll snap

This directory builds a bottom sheet with CSS scroll snap and the Popover API. It runs the same steps on a minimal hand-written version and on [pure-web-bottom-sheet](https://github.com/viliket/pure-web-bottom-sheet) 1.1.1, to see what works without JavaScript and what needs it.

## Usage

```sh
pnpm install
pnpm serve     # open the samples (http://127.0.0.1:4181/)
pnpm measure   # drive Chrome (installed), Firefox and WebKit (Playwright 1.65.1), write results/
pnpm shots     # take the images for the article into shots/
```

Install Firefox and WebKit first with `pnpm exec playwright install firefox webkit`. The scripts run `.ts` files directly with `node`, so Node 22.18 or later is required.

## Results (2026-12-23, macOS, 390×800 viewport)

Measured on Chrome 159.0.8154.113, Firefox 159.0 and WebKit 27.2. Numbers are the distance from the bottom of the screen to the top edge of the sheet.

| Action | Minimal version | Library | Library without JavaScript |
|---|---|---|---|
| Just opened | 360px | 388px | 388px |
| Wheel by 120 | 540px | 582px | 582px |
| Click outside, Escape | closes | closes | closes |
| Scroll back to the bottom, Home key | 180px (stops at 25%) | closes | 0px (invisible but still open) |

All three browsers gave the same results. "Library without JavaScript" embeds the template from `pure-web-bottom-sheet/ssr` in the HTML as declarative shadow DOM.

Removing one thing at a time from the minimal version:

| Removed | What happens |
|---|---|
| Initial position rule | Opens at 25% instead of 50%, and reopens at the previous position |
| `display: flow-root` | The top edge drops by 20px, and scrolling stops before the end (16px short on Chrome and Firefox; WebKit cannot get past the first screenful) |
| Workaround for iPhone | On Safari 27.3 on iPhone, dragging does not move the sheet ([WebKit 183870](https://bugs.webkit.org/show_bug.cgi?id=183870)) |

The iPhone result comes from operating samples with the same rules on a real device. `pnpm measure` does not cover it.
