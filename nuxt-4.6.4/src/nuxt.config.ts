// 4 つの版で共通の設定。scripts/sync.ts が versions/* に写す
export default defineNuxtConfig({
  compatibilityDate: '2026-10-01',
  devtools: { enabled: false },
  telemetry: false,
  routeRules: {
    // ④ キャッシュ: この下の API は swr で 60 秒キャッシュする
    '/api/swr/**': { swr: 60 },
    // ⑤ エンコードされたスラッシュ: /api%2Fping にもこのヘッダーが付くかを見る
    '/api/**': { headers: { 'x-kensho-rule': 'api' } },
  },
})
