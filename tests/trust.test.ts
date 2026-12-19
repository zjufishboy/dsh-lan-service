import assert from 'node:assert/strict'
import test from 'node:test'
import { isLanHostAllowed, isSafeBrowserRequest, isSafeGatewayRequest, readHeader } from '../src/host/trust.ts'

test('isLanHostAllowed accepts only the LAN address or allowed loopback on the exact port', () => {
  assert.equal(isLanHostAllowed('192.168.31.78:3081', '192.168.31.78', 3081), true)
  assert.equal(isLanHostAllowed('192.168.31.78:9999', '192.168.31.78', 3081), false)
  assert.equal(isLanHostAllowed('192.168.31.79:3081', '192.168.31.78', 3081), false)
  assert.equal(isLanHostAllowed('127.0.0.1:3081', '192.168.31.78', 3081), true)
  assert.equal(isLanHostAllowed('localhost:3081', '192.168.31.78', 3081), true)
  assert.equal(isLanHostAllowed('127.0.0.1:3081', '192.168.31.78', 3081, false), false)
  assert.equal(isLanHostAllowed('[::1]:3081', '192.168.31.78', 3081), true)
  assert.equal(isLanHostAllowed('evil.example:3081', '192.168.31.78', 3081), false)
  assert.equal(isLanHostAllowed('192.168.31.78:3081/path', '192.168.31.78', 3081), false)
  assert.equal(isLanHostAllowed(undefined, '192.168.31.78', 3081), false)
})

test('readHeader reads both Fetch Headers and Node-style records', () => {
  assert.equal(readHeader(new Headers({ 'Accept-Language': 'zh-CN' }), 'accept-language'), 'zh-CN')
  assert.equal(readHeader({ 'accept-language': 'zh-CN' }, 'Accept-Language'), 'zh-CN')
  assert.equal(readHeader({ origin: ['http://a.test', 'http://b.test'] }, 'origin'), 'http://a.test')
  assert.equal(readHeader({}, 'origin'), undefined)
})

test('isSafeBrowserRequest rejects cross-site and mismatched origins but allows plain requests', () => {
  assert.equal(isSafeBrowserRequest({ host: '192.168.31.78:3081' }), true)
  assert.equal(isSafeBrowserRequest({ host: '192.168.31.78:3081', origin: 'http://192.168.31.78:3081' }), true)
  assert.equal(isSafeBrowserRequest({
    host: '192.168.31.78:3081', origin: 'http://192.168.31.78:3081', 'sec-fetch-site': 'same-origin',
  }), true)
  assert.equal(isSafeBrowserRequest({ host: '192.168.31.78:3081', origin: 'http://evil.example' }), false)
  assert.equal(isSafeBrowserRequest({ host: '192.168.31.78:3081', origin: 'https://192.168.31.78:3081' }), false)
  assert.equal(isSafeBrowserRequest({ host: '192.168.31.78:3081', origin: 'null' }), false)
  assert.equal(isSafeBrowserRequest({
    host: '192.168.31.78:3081', origin: 'http://192.168.31.78:3081', 'sec-fetch-site': 'cross-site',
  }), false)
  assert.equal(isSafeBrowserRequest({
    host: '106.15.2.253', origin: 'https://106.15.2.253',
  }, 'https'), true)
  assert.equal(isSafeBrowserRequest({
    host: '106.15.2.253', origin: 'http://106.15.2.253',
  }, 'https'), false)
})

test('entry-portal navigations from a QR scanner or external link are allowed without weakening APIs', () => {
  const crossSite = { host: '106.15.2.253', 'sec-fetch-site': 'cross-site', 'sec-fetch-mode': 'navigate' }
  assert.equal(isSafeGatewayRequest(crossSite, 'https', 'remote', 'GET', '/remote/'), true)
  assert.equal(isSafeGatewayRequest(crossSite, 'https', 'remote', 'GET', '/remote'), true)
  assert.equal(isSafeGatewayRequest(crossSite, 'https', 'remote', 'HEAD', '/remote/'), true)
  assert.equal(isSafeGatewayRequest({ ...crossSite, origin: 'http://127.0.0.1:3080' }, 'https', 'remote', 'GET', '/remote/'), true)
  assert.equal(isSafeGatewayRequest(crossSite, 'https', 'remote', 'GET', '/?token=abc'), true)
  // Chrome sends this on our no-referrer form: same-origin Fetch Metadata but
  // an opaque Origin value. Only the exact remote auth POST gets this exception.
  const noReferrerForm = {
    host: '106.15.2.253', origin: 'null', 'sec-fetch-site': 'same-origin',
    'sec-fetch-mode': 'navigate', 'sec-fetch-dest': 'document',
  }
  assert.equal(isSafeGatewayRequest(noReferrerForm, 'https', 'remote', 'POST', '/remote/auth'), true)
  assert.equal(isSafeGatewayRequest({ ...noReferrerForm, 'sec-fetch-site': 'cross-site' }, 'https', 'remote', 'POST', '/remote/auth'), false)
  assert.equal(isSafeGatewayRequest({ ...noReferrerForm, 'sec-fetch-mode': 'cors' }, 'https', 'remote', 'POST', '/remote/auth'), false)
  assert.equal(isSafeGatewayRequest({ ...noReferrerForm, origin: 'https://evil.example' }, 'https', 'remote', 'POST', '/remote/auth'), false)
  assert.equal(isSafeGatewayRequest(noReferrerForm, 'https', 'remote', 'POST', '/api/lan-service/state'), false)
  assert.equal(isSafeGatewayRequest(crossSite, 'https', 'remote', 'POST', '/remote/auth'), false)
  assert.equal(isSafeGatewayRequest(crossSite, 'https', 'remote', 'GET', '/'), false)
  assert.equal(isSafeGatewayRequest(crossSite, 'https', 'remote', 'GET', '/api/lan-service/state'), false)
  assert.equal(isSafeGatewayRequest(crossSite, 'https', 'remote', 'GET', '/lan/'), false)
  assert.equal(isSafeGatewayRequest(crossSite, 'https', 'remote', 'GET', '/remote/../../api/x'), false)
  assert.equal(isSafeGatewayRequest(crossSite, 'http', 'lan', 'GET', '/lan/'), true)
  assert.equal(isSafeGatewayRequest(crossSite, 'http', 'lan', 'GET', '/api/lan-service/logs'), false)
})
