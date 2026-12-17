import assert from 'node:assert/strict'
import test from 'node:test'
import { buildLanUrl, chooseLanAddress, listLanAddresses } from '../src/host/network.ts'
import { isPrivateIPv4 } from '../src/shared/ip.ts'

test('listLanAddresses keeps usable IPv4 interfaces and prefers private ranges', () => {
  const addresses = listLanAddresses({
    VPN: [{ address: '26.213.164.175', family: 'IPv4', internal: false }],
    Ethernet: [
      { address: '192.168.31.78', family: 'IPv4', internal: false },
      { address: 'fe80::1', family: 'IPv6', internal: false },
    ],
    Docker: [
      { address: '172.17.0.1', family: 'IPv4', internal: false },
      { address: '10.0.0.5', family: 'IPv4', internal: false },
    ],
    Loopback: [
      { address: '127.0.0.1', family: 'IPv4', internal: true },
      { address: '169.254.3.4', family: 'IPv4', internal: false },
    ],
    Duplicate: [{ address: '192.168.31.78', family: 4, internal: false }],
  })
  assert.deepEqual(addresses, ['192.168.31.78', '10.0.0.5', '172.17.0.1', '26.213.164.175'])
})

test('chooseLanAddress honors a present preference and otherwise falls back', () => {
  const addresses = ['192.168.31.78', '10.0.0.5']
  assert.equal(chooseLanAddress(addresses, '10.0.0.5'), '10.0.0.5')
  assert.equal(chooseLanAddress(addresses, '192.168.99.99'), '192.168.31.78')
  assert.equal(chooseLanAddress(addresses, ''), '192.168.31.78')
  assert.equal(chooseLanAddress([], '10.0.0.5'), null)
})

test('buildLanUrl builds parameter-free entry and app URLs', () => {
  assert.equal(buildLanUrl('192.168.31.78', 3081, '/lan/'), 'http://192.168.31.78:3081/lan/')
  assert.equal(buildLanUrl('192.168.31.78', 3081, '/'), 'http://192.168.31.78:3081/')
  assert.equal(buildLanUrl('192.168.31.78', 3081, 'lan/'), 'http://192.168.31.78:3081/lan/')
  assert.equal(buildLanUrl('192.168.31.78', 3081, '/lan/').includes('?'), false)
})

test('isPrivateIPv4 recognizes the three RFC 1918 ranges only', () => {
  assert.equal(isPrivateIPv4('192.168.31.78'), true)
  assert.equal(isPrivateIPv4('10.0.0.5'), true)
  assert.equal(isPrivateIPv4('172.16.0.1'), true)
  assert.equal(isPrivateIPv4('172.31.255.254'), true)
  assert.equal(isPrivateIPv4('172.32.0.1'), false)
  assert.equal(isPrivateIPv4('26.213.164.175'), false)
  assert.equal(isPrivateIPv4('8.8.8.8'), false)
  assert.equal(isPrivateIPv4('not-an-ip'), false)
})
