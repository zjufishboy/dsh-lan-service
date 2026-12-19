import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import vm from 'node:vm'

interface Registration {
  id: string
  factory(require: (id: string) => unknown): {
    inject: string[]
    apply(ctx: unknown): void
  }
}

test('built client registers the lazy factory and the LAN service settings section', () => {
  const source = readFileSync(new URL('../lib/client.js', import.meta.url), 'utf8')
  let registration: Registration | undefined
  const sandbox = {
    window: {
      __ModuleLoader__: {
        load(value: Registration) { registration = value },
      },
    },
  }
  vm.runInNewContext(source, sandbox, { filename: 'lib/client.js' })
  assert.equal(registration?.id, '@zjufishboy/dsh-lan-service')
  assert.equal(typeof registration?.factory, 'function')

  const reactStub = { createElement: () => null, Fragment: Symbol('fragment') }
  const moduleExports = registration?.factory((id: string) => {
    if (id === 'react') return reactStub
    throw new Error(`unexpected external require: ${id}`)
  })
  assert.deepEqual([...(moduleExports?.inject ?? [])], ['slots', 'locale'])
  assert.equal(typeof moduleExports?.apply, 'function')

  const calls: unknown[] = []
  const ctx = {
    effect(callback: () => () => void, label: string) {
      calls.push(['effect', label])
      return callback()
    },
    locale: {
      register(namespace: string, dictionaries: { en: Record<string, string>; zh: Record<string, string> }) {
        calls.push(['locale.register', namespace, Object.keys(dictionaries.en).length, Object.keys(dictionaries.zh).length])
        return () => undefined
      },
      bind(namespace: string) {
        return (key: string) => `${namespace}:${key}`
      },
    },
    slots: {
      inject(slot: string, callback: () => unknown) {
        calls.push(['slots.inject', slot])
        return callback()
      },
      register(options: { name: string; id: string; label?: (() => string) }, component: unknown) {
        calls.push([
          'slots.register',
          options.name,
          options.id,
          typeof component === 'function',
          typeof options.label === 'function' ? options.label() : null,
        ])
        return () => undefined
      },
    },
  }
  moduleExports?.apply(ctx)
  assert.deepEqual(calls, [
    ['effect', 'lan-service: locale dictionaries'],
    ['locale.register', 'lanService', 81, 81],
    ['slots.inject', 'settings.section'],
    ['slots.register', 'settings.section', 'lan-service', true, 'lanService:nav'],
    ['slots.inject', 'settings.section.icon'],
    ['slots.register', 'settings.section.icon', 'lan-service', true, null],
  ])
})
