import assert from 'node:assert/strict'
import http from 'node:http'
import net from 'node:net'
import test from 'node:test'
import { extractTokenInput, LanGateway, normalizePublicHost } from '../src/host/gateway.ts'
import type { RemoteAccessLogInput } from '../src/host/audit.ts'

const PUBLIC_HOST = '203.0.113.10'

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
        resolve({ status: res.statusCode ?? 0, headers: res.headers, body: Buffer.concat(chunks).toString('utf8') })
      })
    })
    req.on('error', reject)
    if (options.body !== undefined) req.write(options.body)
    req.end()
  })
}

function formHeaders(ip = '203.0.113.9'): Record<string, string> {
  return {
    host: PUBLIC_HOST,
    origin: `https://${PUBLIC_HOST}`,
    'sec-fetch-site': 'same-origin',
    'content-type': 'application/x-www-form-urlencoded',
    'x-real-ip': ip,
  }
}

test('public FRP authority: manual-token page, token exchange, blocked direct-token links, logs block', async (t) => {
  const seen: Array<{ url: string | undefined; host: string | undefined }> = []
  const target = http.createServer((req, res) => {
    seen.push({ url: req.url, host: req.headers.host })
    if (req.url === '/?token=good-token') {
      res.writeHead(303, {
        location: './',
        'set-cookie': 'dsh-auth-test=abc; Max-Age=3600; Path=/; HttpOnly; SameSite=Strict',
      })
      res.end()
      return
    }
    if (req.url === '/?token=bad-token') {
      res.writeHead(401, { 'content-type': 'text/plain' })
      res.end('unauthorized')
      return
    }
    res.writeHead(200, {
      'content-type': 'application/json',
      'set-cookie': 'dsh-auth-test=abc; Path=/; HttpOnly',
    })
    res.end(JSON.stringify({ url: req.url, host: req.headers.host, cookie: req.headers.cookie }))
  })
  await new Promise<void>((resolve) => { target.listen(0, '127.0.0.1', resolve) })
  const targetPort = (target.address() as net.AddressInfo).port
  const audit: RemoteAccessLogInput[] = []
  const gateway = new LanGateway(new URL(`http://127.0.0.1:${targetPort}`), {
    isLanHostAllowed: () => false,
    remote: {
      host: PUBLIC_HOST,
      renderPage: (_request, error) => ({
        statusCode: 200,
        headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' },
        body: `<!doctype html><form method="post" action="/remote/auth"><input type="password" name="token">${error ?? ''}</form>`,
      }),
    },
    audit: entry => { audit.push(entry) },
    log: () => undefined,
  })
  const port = await gateway.listen(0, '127.0.0.1')
  const publicHeaders = { host: PUBLIC_HOST, origin: `https://${PUBLIC_HOST}`, 'x-real-ip': '203.0.113.9' }

  try {
    await t.test('helpers normalize public hosts and pasted login links', () => {
      assert.equal(normalizePublicHost('203.0.113.10:443'), '203.0.113.10')
      assert.equal(normalizePublicHost('Example.COM:8443'), 'example.com:8443')
      assert.equal(extractTokenInput('abc123'), 'abc123')
      assert.equal(extractTokenInput('https://203.0.113.10/?token=from-link&x=1'), 'from-link')
      assert.equal(extractTokenInput('  '), null)
    })

    await t.test('GET /remote/ renders a blank manual-token form and audit entry', async () => {
      const response = await request(port, { path: '/remote/', headers: publicHeaders })
      assert.equal(response.status, 200)
      assert.equal(response.headers['cache-control'], 'no-store')
      assert.match(response.body, /action="\/remote\/auth"/u)
      assert.match(response.body, /type="password" name="token"/u)
      assert.equal(response.body.includes('good-token'), false)
      assert.equal(response.body.includes('?token='), false)
      assert.equal(audit.at(-1)?.event, 'portal_opened')
      assert.equal(audit.at(-1)?.sourceIp, '203.0.113.9')
      const redirect = await request(port, { path: '/remote', headers: publicHeaders })
      assert.equal(redirect.status, 308)
      assert.equal(redirect.headers.location, '/remote/')
    })

    await t.test('QR scanner / external-link navigation gets the portal instead of 403', async () => {
      const scannerHeaders = {
        host: PUBLIC_HOST,
        'sec-fetch-site': 'cross-site',
        'sec-fetch-mode': 'navigate',
        'sec-fetch-user': '?1',
        'sec-fetch-dest': 'document',
        'x-real-ip': '203.0.113.9',
      }
      const scanned = await request(port, { path: '/remote/', headers: scannerHeaders })
      assert.equal(scanned.status, 200)
      assert.match(scanned.body, /action="\/remote\/auth"/u)
      // Opening the displayed "Open entry page" link from the local DSH
      // settings origin is a cross-site GET; the public portal must still render.
      const fromSettings = await request(port, {
        path: '/remote/',
        headers: { ...scannerHeaders, origin: 'http://127.0.0.1:3080' },
      })
      assert.equal(fromSettings.status, 200)
      // The relaxation must not leak to APIs or state-changing requests.
      const api = await request(port, { path: '/api/lan-service/state', headers: scannerHeaders })
      assert.equal(api.status, 403)
      const post = await request(port, {
        method: 'POST', path: '/remote/auth',
        headers: { ...scannerHeaders, 'content-type': 'application/x-www-form-urlencoded' },
        body: 'token=good-token',
      })
      assert.equal(post.status, 403)
      // A direct token link from a cross-site navigation is redirected to the
      // manual portal and never exchanged for a session.
      const direct = await request(port, { path: '/?token=good-token', headers: scannerHeaders })
      assert.equal(direct.status, 303)
      assert.equal(direct.headers.location, '/remote/')
      assert.equal(direct.headers['set-cookie'], undefined)
    })

    await t.test('public authority cannot open the LAN auto-login page or logs API', async () => {
      for (const path of ['/lan', '/lan/', '/lan/index.html']) {
        const response = await request(port, { path, headers: publicHeaders })
        assert.equal(response.status, 404)
      }
      const logs = await request(port, { path: '/api/lan-service/logs', headers: publicHeaders })
      assert.equal(logs.status, 403)
      const logsClear = await request(port, { method: 'POST', path: '/api/lan-service/logs/clear', headers: publicHeaders, body: '{}' })
      assert.equal(logsClear.status, 403)
    })

    await t.test('cross-origin API and wrong-scheme authenticated requests are refused', async () => {
      const api = await request(port, {
        path: '/api/lan-service/state',
        headers: { host: PUBLIC_HOST, origin: 'https://evil.example', 'sec-fetch-site': 'cross-site' },
      })
      assert.equal(api.status, 403)
      const wrongScheme = await request(port, {
        path: '/', headers: { host: PUBLIC_HOST, origin: `http://${PUBLIC_HOST}` },
      })
      assert.equal(wrongScheme.status, 403)
    })

    await t.test('manual token submission exchanges it for a Secure DSH cookie', async () => {
      const response = await request(port, {
        method: 'POST',
        path: '/remote/auth',
        headers: formHeaders(),
        body: new URLSearchParams({ token: 'good-token' }).toString(),
      })
      assert.equal(response.status, 303)
      assert.equal(response.headers.location, '/')
      const cookies = response.headers['set-cookie'] ?? []
      assert.equal(cookies.length, 1)
      assert.match(cookies[0] ?? '', /dsh-auth-test=abc/u)
      assert.match(cookies[0] ?? '', /;\s*Secure/u)
      assert.equal(audit.at(-1)?.event, 'login_success')
      assert.equal(audit.at(-1)?.detail, 'manual_token')
      const last = seen.at(-1)
      assert.equal(last?.url, '/?token=good-token')
      assert.equal(last?.host, PUBLIC_HOST)
    })

    await t.test('same-origin no-referrer form POST with Origin: null is accepted', async () => {
      const response = await request(port, {
        method: 'POST',
        path: '/remote/auth',
        headers: {
          ...formHeaders('203.0.113.13'),
          origin: 'null',
          'sec-fetch-site': 'same-origin',
          'sec-fetch-mode': 'navigate',
          'sec-fetch-dest': 'document',
        },
        body: new URLSearchParams({ token: 'good-token' }).toString(),
      })
      assert.equal(response.status, 303)
      assert.equal(response.headers.location, '/')
      assert.match(String(response.headers['set-cookie']), /;\s*Secure/u)
    })

    await t.test('full login link is accepted too', async () => {
      const response = await request(port, {
        method: 'POST',
        path: '/remote/auth',
        headers: formHeaders('203.0.113.10'),
        body: new URLSearchParams({ token: `https://${PUBLIC_HOST}/?token=good-token` }).toString(),
      })
      assert.equal(response.status, 303)
      assert.equal(audit.at(-1)?.event, 'login_success')
    })

    await t.test('invalid or missing tokens stay on the page, set no cookie, and are logged', async () => {
      const bad = await request(port, {
        method: 'POST',
        path: '/remote/auth',
        headers: formHeaders('203.0.113.11'),
        body: new URLSearchParams({ token: 'bad-token' }).toString(),
      })
      assert.equal(bad.status, 401)
      assert.equal(bad.headers['set-cookie'], undefined)
      assert.match(bad.body, /invalid_token/u)
      assert.equal(audit.at(-1)?.event, 'login_failed')
      assert.equal(audit.at(-1)?.detail, 'invalid_token')

      const missing = await request(port, {
        method: 'POST',
        path: '/remote/auth',
        headers: formHeaders('203.0.113.12'),
        body: 'token=',
      })
      assert.equal(missing.status, 400)
      assert.match(missing.body, /missing_token/u)
      assert.equal(audit.at(-1)?.event, 'login_failed')
      assert.equal(audit.at(-1)?.detail, 'missing_token')
    })

    await t.test('direct /?token=... is blocked on the public authority and never forwarded to DSH', async () => {
      const before = seen.length
      const good = await request(port, { path: '/?token=good-token', headers: publicHeaders })
      assert.equal(good.status, 303)
      assert.equal(good.headers.location, '/remote/')
      assert.equal(good.headers['set-cookie'], undefined)
      assert.equal(seen.length, before)
      assert.equal(audit.at(-1)?.event, 'direct_login_blocked')
      assert.equal(audit.at(-1)?.detail, 'query_token_disabled_on_public_entry')

      // The block covers every public path and method, not only the root GET.
      const otherPath = await request(port, { path: '/echo?token=good-token', headers: publicHeaders })
      assert.equal(otherPath.status, 303)
      assert.equal(otherPath.headers.location, '/remote/')
      assert.equal(seen.length, before)
      const post = await request(port, {
        method: 'POST', path: '/?token=good-token', headers: formHeaders('203.0.113.14'), body: '',
      })
      assert.equal(post.status, 403)
      assert.equal(seen.length, before)
      assert.equal(audit.at(-1)?.event, 'direct_login_blocked')
      assert.equal(JSON.stringify(audit).includes('good-token'), false)
    })

    await t.test('repeated failures from one source IP are rate limited', async () => {
      const ip = '203.0.113.99'
      for (let index = 0; index < 10; index += 1) {
        const response = await request(port, {
          method: 'POST', path: '/remote/auth', headers: formHeaders(ip),
          body: new URLSearchParams({ token: 'bad-token' }).toString(),
        })
        assert.equal(response.status, 401)
      }
      const before = seen.length
      const limited = await request(port, {
        method: 'POST', path: '/remote/auth', headers: formHeaders(ip),
        body: new URLSearchParams({ token: 'good-token' }).toString(),
      })
      assert.equal(limited.status, 429)
      assert.match(limited.body, /rate_limited/u)
      assert.equal(seen.length, before)
      assert.equal(audit.at(-1)?.event, 'rate_limited')
    })

    await t.test('ordinary proxied public requests add Secure to DSH cookies', async () => {
      const response = await request(port, { path: '/echo', headers: publicHeaders })
      assert.equal(response.status, 200)
      assert.match(String(response.headers['set-cookie']), /;\s*Secure/u)
    })
  } finally {
    await gateway.close()
    await new Promise<void>((resolve) => {
      target.close(() => { resolve() })
      target.closeAllConnections()
    })
  }
})
