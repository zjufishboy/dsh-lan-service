import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import test from 'node:test'

const root = resolve(import.meta.dirname, '..')
const read = (path: string): string => readFileSync(resolve(root, path), 'utf8')
const manifest = JSON.parse(read('package.json')) as {
  name: string
  version: string
  type: string
  engines: { node: string; dsh: string }
  exports: Record<string, string>
  files: string[]
  dsh: { bundle: { patch: string }; client: { platform: string; inject: string[] } }
}

test('DSH bundle manifest declares both halves, locales, icon, and supported DSH range', () => {
  assert.equal(manifest.name, '@zjufishboy/dsh-lan-service')
  assert.equal(manifest.type, 'module')
  assert.equal(manifest.engines.dsh, '^0.3.0-rc.3')
  assert.equal(manifest.dsh.bundle.patch, './cordis.patch.yml')
  assert.equal(manifest.dsh.client.platform, 'web')
  assert.ok(manifest.dsh.client.inject.includes('@deepseek-ai/dsh-client-ui-settings'))
  assert.ok(manifest.dsh.client.inject.includes('@deepseek-ai/dsh-client-locale'))
  assert.equal(manifest.exports['.'], './lib/index.js')
  assert.equal(manifest.exports['./client'], './lib/client.js')
  assert.equal(manifest.exports['./icon'], './icon.svg')
  for (const file of ['lib', 'locale', 'icon.svg', 'cordis.patch.yml', 'README.md', 'README.en.md', 'LICENSE']) {
    assert.ok(manifest.files.includes(file), `files should include ${file}`)
  }
  const patch = read(manifest.dsh.bundle.patch)
  assert.match(patch, /id:\s*lan-service/u)
  assert.match(patch, /name:\s*'@zjufishboy\/dsh-lan-service'/u)
  assert.equal(existsSync(resolve(root, 'lib/index.js')), true)
  assert.equal(existsSync(resolve(root, 'lib/client.js')), true)
})

test('display metadata is localized and the icon is an SVG inside the package', () => {
  for (const locale of ['en', 'zh']) {
    const metadata = JSON.parse(read(`locale/${locale}.json`)) as { meta: { title: string; description: string } }
    assert.ok(metadata.meta.title.length > 0)
    assert.ok(metadata.meta.description.length > 40)
  }
  const en = JSON.parse(read('locale/en.json')) as { meta: { title: string } }
  const zh = JSON.parse(read('locale/zh.json')) as { meta: { title: string } }
  assert.equal(en.meta.title, 'LAN service')
  assert.equal(zh.meta.title, '局域网服务')
  const icon = read('icon.svg')
  assert.match(icon, /^<svg[^>]+xmlns="http:\/\/www\.w3\.org\/2000\/svg"/u)
  assert.doesNotMatch(icon, /<script|<style|onload=/iu)
})

test('both READMEs state that the plugin was written by AI', () => {
  const zh = read('README.md')
  const en = read('README.en.md')
  assert.match(zh, /本插件由 AI 编写/u)
  assert.match(zh, /\[English\]\(README\.en\.md\)/u)
  assert.match(en, /this plugin was written by AI/iu)
  assert.match(en, /\[简体中文\]\(README\.md\)/u)
})
