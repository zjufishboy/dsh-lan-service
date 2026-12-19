/** The public FRP entry page. It never embeds a token and never signs anyone in automatically. */
import type { PortalLanguage } from './portal.ts'

export type RemotePortalError = 'missing_token' | 'invalid_token' | 'rate_limited' | 'exchange_failed' | null

const COPY = {
  zh: {
    htmlLang: 'zh-CN',
    pageTitle: 'DeepSeek Harness · 公网访问',
    tag: 'FRP 远程访问',
    heading: '请输入 DSH 登录令牌',
    description: '这是公网专用入口，不会自动登录或跳转。请从运行 DSH 的电脑上复制启动地址或「设置 → Remote connection」登录链接中的令牌，然后在这里手动提交。',
    label: 'DSH 登录令牌或完整登录链接',
    placeholder: '粘贴令牌或完整登录链接',
    button: '验证令牌并进入 DSH',
    after: '提交后由网关校验令牌并设置浏览器会话 Cookie，令牌不会出现在跳转后的地址栏中。',
    notice: '令牌等同于所有者登录凭据。请勿在公共设备上保存它；如果不慎泄露，请重启 DSH 使旧的启动令牌失效。',
    errors: {
      missing_token: '请先输入 DSH 登录令牌（也可以粘贴完整登录链接）。',
      invalid_token: '令牌无效或已过期，请检查后重试。',
      rate_limited: '尝试次数过多，请稍后再试。',
      exchange_failed: '暂时无法与 DSH 完成登录校验，请稍后重试。',
    },
  },
  en: {
    htmlLang: 'en',
    pageTitle: 'DeepSeek Harness · Public access',
    tag: 'FRP remote access',
    heading: 'Enter your DSH sign-in token',
    description: 'This is the dedicated public entry. It never signs in or redirects automatically. On the computer running DSH, copy the token from the launch URL or from the login link under Settings → Remote connection, then submit it here.',
    label: 'DSH sign-in token or full login link',
    placeholder: 'Paste the token or a full login link',
    button: 'Verify token and enter DSH',
    after: 'The gateway verifies the token and sets a browser session cookie. The token is not placed in the address bar after redirect.',
    notice: 'The token is equivalent to an owner sign-in credential. Do not save it on a shared device; if it leaks, restart DSH so old launch tokens stop working.',
    errors: {
      missing_token: 'Enter a DSH sign-in token (or paste a full login link) first.',
      invalid_token: 'The token is invalid or expired. Check it and try again.',
      rate_limited: 'Too many attempts. Wait a little and try again.',
      exchange_failed: 'Could not verify the token with DSH right now. Try again in a moment.',
    },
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

export interface RemotePortalOptions {
  readonly language: PortalLanguage
  readonly host: string
  readonly error?: RemotePortalError
}

/** Render the manual-token page as one self-contained HTML document. */
export function renderRemotePortalPage(options: RemotePortalOptions): string {
  const copy = COPY[options.language]
  const error = options.error === null || options.error === undefined ? null : copy.errors[options.error]
  const errorHtml = error === null
    ? ''
    : `<div class="error" role="alert">${escapeHtml(error)}</div>`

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
  --glow-a: rgba(59, 130, 246, .22);
  --glow-b: rgba(45, 212, 191, .18);
  --card: rgba(255, 255, 255, .93);
  --stroke: rgba(15, 23, 42, .10);
  --ink: #0f172a;
  --muted: #526077;
  --accent: #2563eb;
  --accent-strong: #1d4ed8;
  --accent-ink: #ffffff;
  --pill: rgba(37, 99, 235, .10);
  --pill-ink: #1e40af;
  --field: #ffffff;
  --error-bg: rgba(220, 38, 38, .09);
  --error-stroke: rgba(220, 38, 38, .40);
  --error-ink: #b91c1c;
  --shadow: 0 28px 70px rgba(15, 23, 42, .16);
}
@media (prefers-color-scheme: dark) {
  :root {
    --bg: #07111f;
    --glow-a: rgba(37, 99, 235, .26);
    --glow-b: rgba(13, 148, 136, .16);
    --card: rgba(15, 26, 44, .90);
    --stroke: rgba(148, 163, 184, .20);
    --ink: #eef4ff;
    --muted: #9fb0c8;
    --accent: #4f8ef7;
    --accent-strong: #6aa2ff;
    --accent-ink: #04101f;
    --pill: rgba(96, 165, 250, .14);
    --pill-ink: #bfdbfe;
    --field: #0b1729;
    --error-bg: rgba(248, 113, 113, .12);
    --error-stroke: rgba(248, 113, 113, .40);
    --error-ink: #fecaca;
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
    radial-gradient(60% 48% at 12% 6%, var(--glow-a), transparent 65%),
    radial-gradient(55% 45% at 92% 96%, var(--glow-b), transparent 70%),
    var(--bg);
}
.card {
  width: min(100%, 460px);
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
.description { margin: 0 0 24px; font-size: 14.5px; color: var(--muted); }
.error {
  margin: 0 0 18px;
  padding: 11px 13px;
  border: 1px solid var(--error-stroke);
  border-radius: 12px;
  background: var(--error-bg);
  color: var(--error-ink);
  font-size: 13.5px;
  line-height: 1.55;
}
form { display: flex; flex-direction: column; gap: 10px; margin: 0; }
label { font-size: 13px; font-weight: 600; color: var(--ink); }
input {
  width: 100%;
  height: 48px;
  padding: 0 13px;
  border: 1px solid var(--stroke);
  border-radius: 12px;
  background: var(--field);
  color: var(--ink);
  font: inherit;
  font-size: 16px;
  outline: none;
  -webkit-appearance: none;
}
input::placeholder { color: var(--muted); opacity: .85; }
input:focus-visible { border-color: var(--accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 28%, transparent); }
button {
  width: 100%;
  min-height: 54px;
  margin-top: 6px;
  padding: 12px 20px;
  border: 0;
  border-radius: 15px;
  font: inherit;
  font-size: 16px;
  font-weight: 650;
  cursor: pointer;
  color: var(--accent-ink);
  background: linear-gradient(180deg, var(--accent), var(--accent-strong));
  box-shadow: 0 12px 28px rgba(37, 99, 235, .26);
  -webkit-tap-highlight-color: transparent;
}
button:hover { filter: brightness(1.05); }
button:focus-visible { outline: 3px solid var(--accent); outline-offset: 4px; }
.after { margin: 16px 0 0; font-size: 12.5px; line-height: 1.6; color: var(--muted); }
.notice {
  display: flex; gap: 8px; align-items: flex-start;
  margin: 22px 0 0;
  padding-top: 18px;
  border-top: 1px solid var(--stroke);
  font-size: 12.5px;
  color: var(--muted);
}
.notice svg { flex: none; margin-top: 3px; }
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
  ${errorHtml}
  <form method="post" action="/remote/auth" autocomplete="off">
    <label for="dsh-remote-token">${escapeHtml(copy.label)}</label>
    <input id="dsh-remote-token" name="token" type="password" required autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${escapeHtml(copy.placeholder)}" autofocus>
    <button type="submit">${escapeHtml(copy.button)}</button>
  </form>
  <p class="after">${escapeHtml(copy.after)}</p>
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
