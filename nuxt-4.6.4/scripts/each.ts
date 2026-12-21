// versions/* のそれぞれで pnpm を同時に動かす(install か build)
import { spawn } from 'node:child_process'
import { readdirSync } from 'node:fs'
import { join } from 'node:path'

const task = process.argv[2]
const args = task === 'install' ? ['install', '--no-frozen-lockfile'] : ['run', 'build']
const root = join(import.meta.dirname, '..', 'versions')
const runs = readdirSync(root).map(v => new Promise<[string, number]>((resolve) => {
  const p = spawn('pnpm', args, { cwd: join(root, v), stdio: ['ignore', 'pipe', 'pipe'] })
  let log = ''
  p.stdout.on('data', d => (log += d))
  p.stderr.on('data', d => (log += d))
  p.on('close', (code) => {
    if (code !== 0)
      console.error(`--- ${v} の出力 ---\n${log.slice(-3000)}`)
    resolve([v, code ?? 1])
  })
}))
const results = await Promise.all(runs)
for (const [v, code] of results)
  console.log(`${code === 0 ? '✓' : '✕'} ${task} ${v}`)
if (results.some(([, code]) => code !== 0))
  process.exit(1)
