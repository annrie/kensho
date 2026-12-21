// ④ Cookie を付ける API
let n = 0
export default defineEventHandler((event) => {
  setCookie(event, 'kensho', 'dummy')
  return { n: ++n }
})
