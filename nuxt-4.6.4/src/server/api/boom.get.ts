// ① ページから呼ばれて失敗する API
export default defineEventHandler(() => {
  throw createError({
    statusCode: 503,
    message: 'API の中の説明',
    data: { hint: 'API の data' },
  })
})
