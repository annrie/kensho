// ④ Cache-Control: private を付ける API
let n = 0
export default defineEventHandler((event) => {
  setResponseHeader(event, 'cache-control', 'private')
  return { n: ++n }
})
