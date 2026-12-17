import assert from 'node:assert/strict'
import test from 'node:test'
import { languageFromAcceptLanguage, renderPortalPage } from '../src/host/portal.ts'

test('languageFromAcceptLanguage picks Chinese or English', () => {
  assert.equal(languageFromAcceptLanguage(undefined), 'en')
  assert.equal(languageFromAcceptLanguage('zh-CN,zh;q=0.9,en;q=0.8'), 'zh')
  assert.equal(languageFromAcceptLanguage('en-US,en;q=0.9,zh;q=0.8'), 'en')
  assert.equal(languageFromAcceptLanguage('fr-FR,fr;q=0.9'), 'en')
  assert.equal(languageFromAcceptLanguage('zh-TW;q=0.7,en;q=0.8'), 'en')
})

test('portal page is parameter-free until the button is used', () => {
  const html = renderPortalPage({ token: 'launch token/with&chars', language: 'zh', host: '192.168.31.78:3081' })
  assert.match(html, /<html lang="zh-CN">/u)
  assert.match(html, /即将进入 DeepSeek Harness/u)
  assert.match(html, /href="\/\?token=launch%20token%2Fwith%26chars"/u)
  assert.match(html, /http:\/\/192\.168\.31\.78:3081\//u)
  assert.match(html, /进入 DeepSeek Harness/u)
  assert.doesNotMatch(html, /<script/iu)
})

test('portal page explains when sign-in is unavailable and escapes the host', () => {
  const html = renderPortalPage({ token: null, language: 'en', host: 'x"><script>alert(1)</script>' })
  assert.match(html, /<html lang="en">/u)
  assert.match(html, /role="link" aria-disabled="true"/u)
  assert.match(html, /class="enter disabled"/u)
  assert.match(html, /A sign-in credential is not available right now/u)
  assert.doesNotMatch(html, /<script>alert/u)
  assert.match(html, /&lt;script&gt;/u)
})
