import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import http from 'node:http'
import net from 'node:net'
import type { Duplex } from 'node:stream'
import test from 'node:test'
import { LanGateway } from '../src/host/gateway.ts'

interface RawResponse {
  status: number
  headers: http.IncomingHttpHeaders
  body: string
}

function request(
  port: number,
  options: { method?: string; path?: string; headers?: Record<string, string>; body?: string },
): Promise<RawResponse> {
  return new Promise((resolve, reject) => {
    const req = http.request({
      host: '127.0.0.1',
      port,
      method: options.method ?? 'GET',
      path: options.path ?? '/',
      headers: options.headers ?? {},
    }, (res) => {
      const chunks: Buffer[] = []
      res.on('data', (chunk: Buffer) => { chunks.push(chunk) })
      res.on('end', () => {
        resolve({
          status: res.statusCode ?? 0,
          headers: res.headers,
          body: Buffer.concat(chunks).toString('utf8'),
        })
      })
    })
    req.on('error', reject)
    if (options.body !== undefined) req.write(options.body)
    req.end()
  })
}

function upgradeEcho(port: number, host: string, path: string, waitForEcho = true): Promise<{ client: net.Socket; text: string }> {
  return new Promise((resolve, reject) => {
    const client = net.connect(port, '127.0.0.1')
    let text = ''
    const timer = setTimeout(() => { client.destroy(); reject(new Error(`upgrade timed out; received: ${text.slice(0, 300)}`)) }, 3000)
    let sentPayload = false
    const finish = (): void => {
      clearTimeout(timer)
      client.off('data', onData)
      resolve({ client, text })
    }
    const onData = (chunk: Buffer): void => {
      text += chunk.toString('utf8')
      if (!waitForEcho && text.includes('\r\n\r\n')) { finish(); return }
      if (waitForEcho && text.includes('\r\n\r\n') && !sentPayload) {
        sentPayload = true
        client.write('hello-through-upgrade')
      }
      if (waitForEcho && text.includes('hello-through-upgrade')) finish()
    }
    client.on('data', onData)
    client.on('error', (error) => { clearTimeout(timer); reject(error) })
    client.on('connect', () => {
      client.write(
        `GET ${path} HTTP/1.1\r\n`
        + `Host: ${host}\r\n`
        + 'Connection: Upgrade\r\n'
        + 'Upgrade: test-echo\r\n'
        + 'Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\r\n'
        + 'Sec-WebSocket-Version: 13\r\n'
        + `Origin: http://${host}\r\n\r\n`,
      )
    })
  })
}

test('LAN gateway proxies HTTP, SSE and upgrades with Host/Origin admission', async (t) => {
  const target = http.createServer((req, res) => {
    if (req.url === '/sse') {
      res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' })
      res.write('data: one\n\n')
      setTimeout(() => { res.end('data: two\n\n') }, 20)
      return
    }
    if (req.url === '/set-cookie') {
      res.writeHead(200, { 'content-type': 'text/plain', 'set-cookie': ['a=b; Path=/; HttpOnly', 'c=d; Path=/'] })
      res.end('cookies')
      return
    }
    const chunks: Buffer[] = []
    req.on('data', (chunk: Buffer) => { chunks.push(chunk) })
    req.on('end', () => {
      res.writeHead(200, { 'content-type': 'application/json', 'x-target': 'yes' })
      res.end(JSON.stringify({
        method: req.method,
        url: req.url,
        host: req.headers.host,
        origin: req.headers.origin,
        cookie: req.headers.cookie,
        body: Buffer.concat(chunks).toString('utf8'),
      }))
    })
  })
  const targetUpgradedSockets = new Set<Duplex>()
  target.on('upgrade', (req, socket) => {
    targetUpgradedSockets.add(socket)
    socket.on('close', () => { targetUpgradedSockets.delete(socket) })
    const key = req.headers['sec-websocket-key'] ?? ''
    const accept = crypto.createHash('sha1')
      .update(`${key}258EAFA5-E914-47DA-95CA-C5AB0DC85B11`)
      .digest('base64')
    socket.write(
      'HTTP/1.1 101 Switching Protocols\r\n'
      + 'Upgrade: test-echo\r\n'
      + 'Connection: Upgrade\r\n'
      + `Sec-WebSocket-Accept: ${accept}\r\n\r\n`,
    )
    socket.on('data', (chunk: Buffer) => { socket.write(chunk) })
  })

  await new Promise<void>((resolve) => { target.listen(0, '127.0.0.1', resolve) })
  const targetPort = (target.address() as net.AddressInfo).port
  const lanAddress = '192.168.50.10'
  let lanPort = 0
  const gateway = new LanGateway(new URL(`http://127.0.0.1:${targetPort}`), {
    isLanHostAllowed: host => host === `${lanAddress}:${lanPort}` || host === `127.0.0.1:${lanPort}`,
    renderPortal: () => ({
      statusCode: 200,
      body: '<!doctype html><p>portal</p>',
      headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-portal': 'yes' },
    }),
    log: () => undefined,
  })
  lanPort = await gateway.listen(0, '127.0.0.1')
  const host = `${lanAddress}:${lanPort}`

  try {
    await t.test('unknown Host is refused', async () => {
      const response = await request(lanPort, { headers: { host: `evil.example:${lanPort}` } })
      assert.equal(response.status, 403)
      assert.match(response.body, /Forbidden/u)
    })

    await t.test('intermediate page is served on the LAN authority only', async () => {
      const response = await request(lanPort, {
        path: '/lan/',
        headers: { host, 'accept-language': 'zh-CN' },
      })
      assert.equal(response.status, 200)
      assert.equal(response.headers['x-portal'], 'yes')
      assert.equal(response.headers['cache-control'], 'no-store')
      assert.match(response.body, /portal/u)

      const redirect = await request(lanPort, { path: '/lan', headers: { host } })
      assert.equal(redirect.status, 308)
      assert.equal(redirect.headers.location, '/lan/')

      const post = await request(lanPort, { method: 'POST', path: '/lan/', headers: { host } })
      assert.equal(post.status, 405)
      assert.equal(post.headers.allow, 'GET, HEAD')

      const forbidden = await request(lanPort, { path: '/lan/', headers: { host: `evil.example:${lanPort}` } })
      assert.equal(forbidden.status, 403)

      // Scanning the LAN QR with a phone camera is a cross-site top-level
      // navigation; the safe button portal must still render.
      const scanned = await request(lanPort, {
        path: '/lan/', headers: { host, 'sec-fetch-site': 'cross-site', 'sec-fetch-mode': 'navigate' },
      })
      assert.equal(scanned.status, 200)
    })

    await t.test('LAN authority keeps direct /?token=... login links', async () => {
      const response = await request(lanPort, { path: '/?token=lan-link', headers: { host } })
      assert.equal(response.status, 200)
      const echoed = JSON.parse(response.body) as Record<string, unknown>
      assert.equal(echoed.url, '/?token=lan-link')
    })

    await t.test('HTTP proxy preserves Host, Cookie, Origin, path and body', async () => {
      const response = await request(lanPort, {
        method: 'POST',
        path: '/echo?x=1',
        headers: {
          host,
          origin: `http://${host}`,
          cookie: 'session=abc; other=def',
          'content-type': 'text/plain',
          'x-custom': 'kept',
        },
        body: 'hello body',
      })
      assert.equal(response.status, 200)
      assert.equal(response.headers['x-target'], 'yes')
      const echoed = JSON.parse(response.body) as Record<string, unknown>
      assert.equal(echoed.method, 'POST')
      assert.equal(echoed.url, '/echo?x=1')
      assert.equal(echoed.host, host)
      assert.equal(echoed.origin, `http://${host}`)
      assert.equal(echoed.cookie, 'session=abc; other=def')
      assert.equal(echoed.body, 'hello body')
    })

    await t.test('Set-Cookie arrays survive the proxy', async () => {
      const response = await request(lanPort, { path: '/set-cookie', headers: { host } })
      assert.equal(response.status, 200)
      assert.deepEqual(response.headers['set-cookie'], ['a=b; Path=/; HttpOnly', 'c=d; Path=/'])
    })

    await t.test('cross-origin browser requests are refused', async () => {
      const response = await request(lanPort, {
        headers: { host, origin: 'http://evil.example' },
      })
      assert.equal(response.status, 403)
      const crossSite = await request(lanPort, {
        headers: { host, origin: `http://${host}`, 'sec-fetch-site': 'cross-site' },
      })
      assert.equal(crossSite.status, 403)
    })

    await t.test('streaming responses are relayed without buffering', async () => {
      const response = await request(lanPort, { path: '/sse', headers: { host } })
      assert.equal(response.status, 200)
      assert.equal(response.headers['content-type'], 'text/event-stream')
      assert.equal(response.body, 'data: one\n\ndata: two\n\n')
    })

    await t.test('WebSocket upgrades are tunnelled byte-for-byte', async () => {
      const { client, text } = await upgradeEcho(lanPort, host, '/ws')
      assert.match(text, /^HTTP\/1\.1 101 Switching Protocols\r\n/u)
      assert.match(text, /upgrade: test-echo/iu)
      assert.match(text, /hello-through-upgrade/u)
      client.destroy()
    })

    await t.test('a refused upgrade gets an HTTP error, not a tunnel', async () => {
      const { client, text } = await upgradeEcho(lanPort, `evil.example:${lanPort}`, '/ws', false)
      assert.match(text, /^HTTP\/1\.1 403 Forbidden\r\n/u)
      client.destroy()
    })

    await t.test('closing the gateway terminates open upgraded sockets and stops listening', async () => {
      const { client, text } = await upgradeEcho(lanPort, host, '/ws')
      assert.match(text, /hello-through-upgrade/u)
      const closed = new Promise<void>((resolve) => { client.once('close', () => { resolve() }) })
      await gateway.close()
      await Promise.race([
        closed,
        new Promise((_, reject) => { setTimeout(() => { reject(new Error('upgraded socket stayed open')) }, 1500) }),
      ])
      await assert.rejects(
        new Promise<void>((resolve, reject) => {
          const socket = net.connect(lanPort, '127.0.0.1')
          socket.once('connect', () => { socket.destroy(); resolve() })
          socket.once('error', reject)
        }),
      )
    })
  } finally {
    await gateway.close()
    for (const socket of targetUpgradedSockets) socket.destroy()
    targetUpgradedSockets.clear()
    await new Promise<void>((resolve) => {
      target.close(() => { resolve() })
      target.closeAllConnections()
    })
  }
})
