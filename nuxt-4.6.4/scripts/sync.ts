// src/ のアプリを versions/* に写す。4 つの版で同じソースを組み立てるため
import { cpSync, readdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
for (const v of readdirSync(join(root, 'versions'))) {
  const dest = join(root, 'versions', v)
  for (const name of ['app', 'server', 'nuxt.config.ts']) {
    rmSync(join(dest, name), { recursive: true, force: true })
    cpSync(join(root, 'src', name), join(dest, name), { recursive: true })
  }
  console.log(`写した: versions/${v}`)
}
