import assert from 'node:assert/strict'
import test from 'node:test'
import { renderRemotePortalPage } from '../src/host/remote-portal.ts'

test('public remote page is a blank manual-token form with no embedded token or script', () => {
  const html = renderRemotePortalPage({ language: 'zh', host: '106.15.2.253', error: null })
  assert.match(html, /<html lang="zh-CN">/u)
  assert.match(html, /<form method="post" action="\/remote\/auth" autocomplete="off">/u)
  assert.match(html, /<input id="dsh-remote-token" name="token" type="password" required/u)
  assert.match(html, /请输入 DSH 登录令牌/u)
  assert.doesNotMatch(html, /<script/iu)
  assert.equal(html.includes('?token='), false)
  assert.equal(html.includes('autofocus'), true)
})

test('public remote page localizes errors and escapes the host', () => {
  const html = renderRemotePortalPage({ language: 'en', host: 'x"><script>alert(1)</script>', error: 'invalid_token' })
  assert.match(html, /<html lang="en">/u)
  assert.match(html, /The token is invalid or expired/u)
  assert.match(html, /role="alert"/u)
  assert.doesNotMatch(html, /<script>alert/u)
})

test('missing token and rate limit errors have their own messages', () => {
  const zhMissing = renderRemotePortalPage({ language: 'zh', host: 'h', error: 'missing_token' })
  const enRate = renderRemotePortalPage({ language: 'en', host: 'h', error: 'rate_limited' })
  assert.match(zhMissing, /请先输入 DSH 登录令牌/u)
  assert.match(enRate, /Too many attempts/u)
})
