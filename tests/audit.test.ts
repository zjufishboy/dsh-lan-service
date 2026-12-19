import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { RemoteAccessLog } from '../src/host/audit.ts'

test('remote access audit log is bounded, persists, and returns newest first', () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'dsh-lan-audit-'))
  try {
    const file = path.join(dir, 'access-log.jsonl')
    const log = new RemoteAccessLog(file, 3)
    log.append({ sourceIp: '203.0.113.1', host: '106.15.2.253', event: 'portal_opened' })
    log.append({ sourceIp: '203.0.113.2', host: '106.15.2.253', event: 'login_failed', detail: 'invalid_token' })
    log.append({ sourceIp: '203.0.113.3', host: '106.15.2.253', event: 'login_success', detail: 'manual_token' })
    log.append({ sourceIp: '203.0.113.4', host: '106.15.2.253', event: 'direct_login_failed', detail: 'status_401' })
    const latest = log.list()
    assert.equal(latest.length, 3)
    assert.equal(latest[0]?.sourceIp, '203.0.113.4')
    assert.equal(latest[0]?.event, 'direct_login_failed')
    assert.equal(latest[2]?.sourceIp, '203.0.113.2')
    assert.ok(latest.every(entry => typeof entry.at === 'string' && typeof entry.id === 'string'))

    const reloaded = new RemoteAccessLog(file, 3)
    assert.deepEqual(reloaded.list().map(entry => entry.sourceIp), ['203.0.113.4', '203.0.113.3', '203.0.113.2'])
    assert.equal(readFileSync(file, 'utf8').trim().split('\n').length, 3)

    reloaded.clear()
    assert.deepEqual(reloaded.list(), [])
    assert.equal(readFileSync(file, 'utf8'), '')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('audit log ignores malformed stored lines', () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'dsh-lan-audit-'))
  try {
    const file = path.join(dir, 'access-log.jsonl')
    const valid = JSON.stringify({ id: 'a', at: new Date().toISOString(), sourceIp: '1.2.3.4', host: 'h', event: 'portal_opened' })
    const invalidEvent = JSON.stringify({ id: 'b', at: new Date().toISOString(), sourceIp: '1.2.3.4', host: 'h', event: 'not-an-event' })
    writeFileSync(file, `${valid}\nnot json\n${invalidEvent}\n`, 'utf8')
    const log = new RemoteAccessLog(file, 10)
    assert.equal(log.list().length, 1)
    assert.equal(log.list()[0]?.id, 'a')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
