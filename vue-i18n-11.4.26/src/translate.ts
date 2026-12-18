// before / after の vue-i18n を読み込み、escapeParameter: true で翻訳文を通す。
// 読者が実際に使う道(createI18n → t)を通すので、@intlify/shared の sanitizeTranslatedHtml を直接は呼ばない。

import { createRequire } from 'node:module'
import { existsSync, readFileSync, realpathSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

export type Side = 'before' | 'after'
export const sides: Side[] = ['before', 'after']

// パッケージの置き場所を探す。exports に ./package.json が無くても困らないよう、
// 本体の入口ファイルから上へたどり、最初に見つかった name 付きの package.json の階層を返す。
// fromDir は「どこから見たときの name か」。pnpm では依存の依存は、その依存の実体からしか見えない。
export function packageDir(fromDir: string, name: string): string {
  const req = createRequire(join(fromDir, 'noop.js'))
  let dir = dirname(realpathSync(req.resolve(name)))
  for (;;) {
    if (existsSync(join(dir, 'package.json'))) {
      const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')) as { name?: string }
      if (pkg.name) return dir
    }
    const parent = dirname(dir)
    if (parent === dir) throw new Error(`${name} の package.json が見つからない(${fromDir} から)`)
    dir = parent
  }
}

function versionOf(dir: string): string {
  return (JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')) as { version: string }).version
}

export const here = dirname(fileURLToPath(import.meta.url))

export type Loaded = {
  side: Side
  /** 実際に読み込んだ vue-i18n の版 */
  version: string
  /** その vue-i18n から見える @intlify/shared(サニタイザーの本体)の版 */
  sharedVersion: string
  translate: (message: string) => { output: string; warnings: string[] }
}

export async function load(side: Side): Promise<Loaded> {
  const alias = `vue-i18n-${side}`
  const dir = packageDir(here, alias)
  const version = versionOf(dir)
  const sharedVersion = versionOf(packageDir(dir, '@intlify/shared'))

  const mod = (await import(alias)) as typeof import('vue-i18n-after')

  const translate = (message: string) => {
    // サニタイザーの開発用の警告も記録する(勧告では、攻撃の入力に対して出る警告の種類も確かめている)
    const warnings: string[] = []
    const original = console.warn
    console.warn = (...args: unknown[]) => warnings.push(args.map(String).join(' '))
    try {
      const i18n = mod.createI18n({
        legacy: false,
        locale: 'en',
        escapeParameter: true,
        messages: { en: { m: message } },
      })
      return { output: i18n.global.t('m'), warnings }
    } finally {
      console.warn = original
    }
  }

  return { side, version, sharedVersion, translate }
}
