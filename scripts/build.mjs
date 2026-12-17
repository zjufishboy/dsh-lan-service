#!/usr/bin/env node
/**
 * Build both halves of the DSH bundle with the esbuild CLI.
 *
 * Host:   src/host/index.ts   -> lib/index.js  (ESM, Node; dependencies bundled)
 * Client: src/client/index.tsx -> lib/client.js (lazy-CJS __ModuleLoader__ factory;
 *         React is the shared baseline external, everything else is bundled)
 *
 * The CLI binary is spawned with inherited stdio instead of the esbuild JS
 * service API so the same script also works inside restricted Windows
 * sandboxes where piped child-process stdio is unavailable.
 */
import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { mkdirSync, readFileSync, rmSync, statSync, unlinkSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const require = createRequire(import.meta.url)
const manifest = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'))
const lib = resolve(root, 'lib')

const esbuildDir = dirname(require.resolve('esbuild/package.json'))
const platformPackage = `@esbuild/${process.platform}-${process.arch}`
const platformDir = dirname(require.resolve(`${platformPackage}/package.json`, { paths: [esbuildDir] }))
const esbuildBin = resolve(platformDir, process.platform === 'win32' ? 'esbuild.exe' : 'bin/esbuild')

function runEsbuild(args) {
  const result = spawnSync(esbuildBin, args, { cwd: root, stdio: 'inherit' })
  if (result.error) throw result.error
  if (result.status !== 0) throw new Error(`esbuild exited with status ${String(result.status)}`)
}

function prependBanner(file, banner) {
  writeFileSync(file, `${banner}\n${readFileSync(file, 'utf8')}`, 'utf8')
}

rmSync(lib, { recursive: true, force: true })
mkdirSync(lib, { recursive: true })

runEsbuild([
  'src/host/index.ts',
  '--bundle',
  '--format=esm',
  '--platform=node',
  '--target=node24',
  '--outfile=lib/index.js',
  '--legal-comments=eof',
  '--log-level=warning',
])
prependBanner(
  resolve(lib, 'index.js'),
  '/* @zjufishboy/dsh-lan-service — Host half. Built from TypeScript sources in this repository. */',
)

const clientChunk = resolve(lib, 'client.code.js')
runEsbuild([
  'src/client/index.tsx',
  '--bundle',
  '--format=cjs',
  '--platform=browser',
  '--target=es2022',
  `--outfile=${clientChunk}`,
  '--external:react',
  '--define:process.env.NODE_ENV="production"',
  '--jsx=transform',
  '--jsx-factory=h',
  '--jsx-fragment=Fragment',
  '--legal-comments=eof',
  '--log-level=warning',
])

const clientCode = readFileSync(clientChunk, 'utf8')
unlinkSync(clientChunk)
const bundled = [
  '/* @zjufishboy/dsh-lan-service — Client half. Built from TypeScript sources in this repository. */',
  'window.__ModuleLoader__.load({',
  `  id: ${JSON.stringify(manifest.name)},`,
  '  factory(require) {',
  '    var module = { exports: {} };',
  '    var exports = module.exports;',
  clientCode,
  '    return module.exports;',
  '  },',
  '});',
  '',
].join('\n')
writeFileSync(resolve(lib, 'client.js'), bundled, 'utf8')

for (const file of ['index.js', 'client.js']) {
  const bytes = statSync(resolve(lib, file)).size
  console.log(`built lib/${file} (${(bytes / 1024).toFixed(1)} KiB)`)
}
