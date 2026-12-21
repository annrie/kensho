// ④ 何もしない API。呼ばれるたびに n が増える
let n = 0
export default defineEventHandler(() => ({ n: ++n }))
