// ④ Cache-Control: no-store を付ける API
let n = 0
export default defineEventHandler((event) => {
  setResponseHeader(event, 'cache-control', 'no-store')
  return { n: ++n }
})
