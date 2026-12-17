/** The small, dependency-free intermediate page shown after scanning the QR code. */

export type PortalLanguage = 'zh' | 'en'

const COPY = {
  zh: {
    htmlLang: 'zh-CN',
    pageTitle: 'DeepSeek Harness · 局域网访问',
    tag: '局域网服务',
    heading: '即将进入 DeepSeek Harness',
    description: '你正在通过局域网访问运行在电脑上的 DeepSeek Harness。点击下方按钮，完成登录并进入。',
    button: '进入 DeepSeek Harness',
    unavailable: '当前无法获取登录凭据。请确认 DSH 的启动令牌登录已启用，然后刷新此页面或重新开启局域网服务。',
    nextLabel: '按钮将跳转到',
    notice: '此页面包含设备登录凭据，在 DSH 重启前可重复使用，且通过明文 HTTP 传输。请勿截图或分享给他人，仅建议在可信的局域网内使用。',
  },
  en: {
    htmlLang: 'en',
    pageTitle: 'DeepSeek Harness · LAN access',
    tag: 'LAN service',
    heading: 'You are about to enter DeepSeek Harness',
    description: 'You are reaching DeepSeek Harness on this computer over the local network. Tap the button below to sign in and continue.',
    button: 'Enter DeepSeek Harness',
    unavailable: 'A sign-in credential is not available right now. Make sure token login is enabled in DSH, then refresh this page or turn LAN access off and on again.',
    nextLabel: 'The button will open',
    notice: 'This page carries a device sign-in credential that is reusable until DSH restarts and is delivered over plain HTTP. Do not screenshot or share it. Use it only on a trusted local network.',
  },
} as const

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

/**
 * Choose the page language from an Accept-Language header. Chinese wins when
 * it is present with at least as high a quality as English; otherwise English.
 */
export function languageFromAcceptLanguage(header: string | undefined): PortalLanguage {
  if (header === undefined || header.trim() === '') return 'en'
  const candidates = header.split(',').map((part) => {
    const [rawTag, ...rawParams] = part.trim().split(';')
    const tag = (rawTag ?? '').trim().toLowerCase()
    let quality = 1
    for (const param of rawParams) {
      const [key, rawValue] = param.trim().split('=')
      if (key?.toLowerCase() === 'q') {
        const parsed = Number(rawValue)
        quality = Number.isFinite(parsed) ? parsed : 0
      }
    }
    return { tag, quality }
  }).filter(entry => entry.quality > 0 && (entry.tag === 'zh' || entry.tag.startsWith('zh-') || entry.tag === 'en' || entry.tag.startsWith('en-')))
  candidates.sort((left, right) => right.quality - left.quality)
  return candidates[0]?.tag.startsWith('zh') === true ? 'zh' : 'en'
}

export interface PortalPageOptions {
  /** Process launch token. When absent, the page explains that sign-in is unavailable. */
  readonly token: string | null
  readonly language: PortalLanguage
  /** The LAN authority's host[:port], shown for orientation. */
  readonly host: string
}

/** Render the intermediate portal page as one self-contained HTML document. */
export function renderPortalPage(options: PortalPageOptions): string {
  const copy = COPY[options.language]
  const host = options.host
  const target = options.token === null ? null : `/?token=${encodeURIComponent(options.token)}`
  const targetLabel = `http://${host}/`
  const action = target === null
    ? `<span class="enter disabled" role="link" aria-disabled="true">${escapeHtml(copy.button)}<span class="arrow" aria-hidden="true">→</span></span>
       <p class="unavailable" role="alert">${escapeHtml(copy.unavailable)}</p>`
    : `<a class="enter" href="${escapeHtml(target)}">${escapeHtml(copy.button)}<span class="arrow" aria-hidden="true">→</span></a>`

  return `<!doctype html>
<html lang="${copy.htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="light dark">
<meta name="robots" content="noindex, nofollow">
<title>${escapeHtml(copy.pageTitle)}</title>
<style>
:root {
  color-scheme: light dark;
  --bg: #eef3fb;
  --bg-glow-a: rgba(59, 130, 246, .22);
  --bg-glow-b: rgba(45, 212, 191, .18);
  --card: rgba(255, 255, 255, .92);
  --stroke: rgba(15, 23, 42, .10);
  --ink: #0f172a;
  --muted: #526077;
  --accent: #2563eb;
  --accent-strong: #1d4ed8;
  --accent-ink: #ffffff;
  --pill: rgba(37, 99, 235, .10);
  --pill-ink: #1e40af;
  --warn: #b45309;
  --shadow: 0 28px 70px rgba(15, 23, 42, .16);
}
@media (prefers-color-scheme: dark) {
  :root {
    --bg: #07111f;
    --bg-glow-a: rgba(37, 99, 235, .26);
    --bg-glow-b: rgba(13, 148, 136, .16);
    --card: rgba(15, 26, 44, .88);
    --stroke: rgba(148, 163, 184, .20);
    --ink: #eef4ff;
    --muted: #9fb0c8;
    --accent: #4f8ef7;
    --accent-strong: #6aa2ff;
    --accent-ink: #04101f;
    --pill: rgba(96, 165, 250, .14);
    --pill-ink: #bfdbfe;
    --warn: #fbbf24;
    --shadow: 0 28px 70px rgba(0, 0, 0, .45);
  }
}
* { box-sizing: border-box; }
html, body { min-height: 100%; }
body {
  margin: 0;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: max(clamp(18px, 5vw, 40px), env(safe-area-inset-top))
    max(clamp(18px, 5vw, 40px), env(safe-area-inset-right))
    max(clamp(18px, 5vw, 40px), env(safe-area-inset-bottom))
    max(clamp(18px, 5vw, 40px), env(safe-area-inset-left));
  color: var(--ink);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif;
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
  background:
    radial-gradient(60% 48% at 12% 6%, var(--bg-glow-a), transparent 65%),
    radial-gradient(55% 45% at 92% 96%, var(--bg-glow-b), transparent 70%),
    var(--bg);
}
.card {
  width: min(100%, 430px);
  padding: clamp(26px, 6vw, 38px);
  border: 1px solid var(--stroke);
  border-radius: 26px;
  background: var(--card);
  box-shadow: var(--shadow);
  backdrop-filter: blur(18px);
}
.brand { display: flex; align-items: center; gap: 10px; margin-bottom: 28px; }
.mark {
  width: 38px; height: 38px; flex: none;
  display: grid; place-items: center;
  border-radius: 11px;
  color: #fff;
  background: linear-gradient(145deg, #3b82f6, #0f766e);
  box-shadow: 0 8px 20px rgba(37, 99, 235, .28);
}
.brand-name { font-size: 15px; font-weight: 650; letter-spacing: .01em; }
.pill {
  display: inline-block;
  margin-bottom: 12px;
  padding: 5px 11px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: .02em;
  color: var(--pill-ink);
  background: var(--pill);
}
h1 { margin: 0 0 14px; font-size: clamp(25px, 6.6vw, 31px); line-height: 1.25; letter-spacing: -.02em; font-weight: 720; }
.description { margin: 0 0 26px; font-size: 15.5px; color: var(--muted); }
.enter {
  display: flex; align-items: center; justify-content: center; gap: 10px;
  width: 100%; min-height: 54px;
  padding: 12px 20px;
  border-radius: 15px;
  font-size: 16px; font-weight: 650;
  text-decoration: none;
  color: var(--accent-ink);
  background: linear-gradient(180deg, var(--accent), var(--accent-strong));
  box-shadow: 0 12px 28px rgba(37, 99, 235, .26);
  transition: transform .15s ease, box-shadow .15s ease, filter .15s ease;
  -webkit-tap-highlight-color: transparent;
}
.enter:hover { transform: translateY(-1px); box-shadow: 0 16px 32px rgba(37, 99, 235, .32); }
.enter:active { transform: translateY(0); filter: brightness(.97); }
.enter:focus-visible { outline: 3px solid var(--accent); outline-offset: 4px; }
.enter.disabled { opacity: .5; cursor: not-allowed; box-shadow: none; }
.arrow { font-size: 19px; line-height: 1; transform: translateY(-1px); }
.unavailable {
  margin: 14px 0 0;
  padding: 12px 14px;
  border: 1px solid color-mix(in srgb, var(--warn) 45%, transparent);
  border-radius: 12px;
  color: var(--warn);
  font-size: 13px;
}
.next { margin: 20px 0 0; font-size: 12.5px; color: var(--muted); }
.next code {
  display: block;
  margin-top: 4px;
  font: 12.5px/1.55 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  overflow-wrap: anywhere;
  color: var(--ink);
}
.notice {
  display: flex; gap: 8px; align-items: flex-start;
  margin: 22px 0 0;
  padding-top: 18px;
  border-top: 1px solid var(--stroke);
  font-size: 12.5px;
  color: var(--muted);
}
.notice svg { flex: none; margin-top: 3px; }
@media (prefers-reduced-motion: reduce) {
  .enter { transition: none; }
}
</style>
</head>
<body>
<main class="card">
  <div class="brand">
    <span class="mark" aria-hidden="true">
      <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="2.2"></circle>
        <path d="M12 3.5v4.2M12 16.3v4.2M3.5 12h4.2M16.3 12h4.2"></path>
        <path d="M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3"></path>
      </svg>
    </span>
    <span class="brand-name">DeepSeek Harness</span>
  </div>
  <span class="pill">${escapeHtml(copy.tag)}</span>
  <h1>${escapeHtml(copy.heading)}</h1>
  <p class="description">${escapeHtml(copy.description)}</p>
  ${action}
  <p class="next">${escapeHtml(copy.nextLabel)}<code>${escapeHtml(targetLabel)}</code></p>
  <p class="notice">
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="4" y="10" width="16" height="10" rx="2.5"></rect>
      <path d="M8 10V7a4 4 0 0 1 8 0v3"></path>
    </svg>
    <span>${escapeHtml(copy.notice)}</span>
  </p>
</main>
</body>
</html>
`
}
