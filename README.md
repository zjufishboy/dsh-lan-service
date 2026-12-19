# DSH 局域网服务（dsh-lan-service）

[简体中文](README.md) | [English](README.en.md)

[![DSH plugin](https://img.shields.io/badge/DSH%20plugin-%5E0.3.0--rc.3-4f46e5)](https://github.com/zjufishboy/dsh-lan-service)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/license-MIT-22a06b)](LICENSE)
[![AI written](https://img.shields.io/badge/AI%20written-yes-f59e0b)](#ai-编写声明)

## AI 编写声明

> [!IMPORTANT]
> **AI 编写声明：本插件由 AI 编写。** 本仓库的源代码、测试、构建脚本、图标和文档均由 AI 生成。使用前请自行审阅源码，并在可信环境中评估其安全性。

`dsh-lan-service` 是一个 DeepSeek Harness（DSH）Web 插件。它在 **设置 → 局域网服务** 中提供两个可独立开启的入口：**局域网网关**开启后，DSH 仍只监听原来的一个地址，插件另外启动一个局域网反向代理，把 HTTP、SSE 流式响应和 WebSocket 转发到 DSH，并显示一个**不含任何链接参数**的局域网二维码；**FRP 远程访问**（可选）通过你自己的 frps 服务器提供公网 HTTPS 入口，公网 `/remote/` 页面不内嵌 token，必须由访问者手动输入 DSH 登录令牌。登录与访问记录只允许在本机或局域网查看。

本插件面向运行 Web GUI 的 DSH 配置（`web` profile），需要 DSH 的默认启动令牌登录。默认关闭。

## 目录

- [文档](#文档)
- [功能特性](#功能特性)
- [工作原理](#工作原理)
- [环境要求](#环境要求)
- [安装](#安装)
- [使用方法](#使用方法)
- [FRP 远程访问（可选）](#frp-远程访问可选)
- [配置项](#配置项)
- [安全说明与已知限制](#安全说明与已知限制)
- [常见问题](#常见问题)
- [开发](#开发)
- [第三方许可](#第三方许可)
- [许可证](#许可证)

## 文档

| 文档 | 语言 |
| --- | --- |
| [使用 dsh-lan-service 配置 FRP 远程访问](docs/frp.md) | 中文 |

## 功能特性

- **设置项“局域网服务”**：作为独立设置分区出现在 DSH 设置侧栏中，包含导航图标、说明文案和“开启局域网访问”复选框。
- **真正的局域网转发**：在可配置端口（默认 `3081`）上启动 HTTP 反向代理，保留浏览器发送的 `Host`，转发普通请求、请求体、流式响应（SSE）和 WebSocket 升级。
- **不改变 DSH 自身监听**：DSH 的 Web 服务继续监听原来的回环地址，不需要也不支持改成 `0.0.0.0`。
- **无参数二维码**：二维码内容只是 `http://<局域网 IP>:<端口>/lan/`，不包含查询字符串或 URL 片段。
- **中间页确认跳转**：扫码打开中间页（`/lan/`）；点击按钮后才跳转到带启动令牌的 DSH 入口，由 DSH 完成登录并重定向回干净的 `/`。
- **权限仍由 DSH 校验**：局域网请求的凭据校验委托给 DSH 自己的 `connection.authentication`，本插件不另建账号或会话。
- **多网卡选择**：自动优先选择 RFC 1918 私网 IPv4 地址（`192.168/16` → `10/8` → `172.16/12`），也可在设置页切换本机其他局域网地址；非私网地址会明确标注并显示风险提示。
- **默认关闭、即时生效**：复选框状态通过 DSH 配置编辑器持久化；启用、停用、切换端口或地址都无需重启 DSH。
- **可选 FRP 远程访问**：开关默认关闭，且与局域网开关独立。勾选后仅启动本地 `frpc` 子进程并连接你的 frps；取消勾选立即停止并关闭本地端口。DSH 或插件重载后，只要开关仍然勾选就会自动恢复 frpc。本插件不注册 Windows 服务，也不做开机自启动。
- **公网手动令牌中间页**：公网二维码只指向 `https://<公网主机>/remote/`。该页面没有脚本、没有内嵌 token、不会自动提交或跳转，访问者必须手动粘贴 DSH 令牌或完整登录链接。公网入口**禁止直接使用 `?token=` 链接登录**：带 token 查询参数的公网请求在网关层被阻止并 303 跳回 `/remote/`，不会转发给 DSH；只有局域网入口保留直接 token 按钮流程。
- **仅本机/局域网可见的访问日志**：记录中间页打开、手动令牌成功/失败、限流以及公网直接 token 尝试被阻止的事件。日志不记录 token 或 Cookie；公网页面隐藏日志入口，公网 Host 访问日志 API 会被网关和 Host 路由两层拒绝（403）。
- **中英文界面**：设置页、插件元数据、中间页均支持中文与英文；中间页按 `Accept-Language` 自动选择语言。
- **TypeScript 工程化**：严格类型检查、esbuild 构建、`node:test` 单元测试、GitHub Actions CI，以及可选的 DSH 插件详情元数据。

## 工作原理

```text
  ┌──────────────────────────┐
  │ 手机 / 同一局域网的设备   │
  └─────────────┬────────────┘
                │ 扫二维码：http://192.168.x.x:3081/lan/（无参数）
                ▼
  ┌──────────────────────────┐        点击按钮：/?token=...
  │ 中间页 (由 Host 渲染)     │ ──────────────────────────────┐
  └──────────────────────────┘                               ▼
                                              ┌──────────────────────────────┐
  本机浏览器 ── http://127.0.0.1:3080 ───────▶│ DSH Web 监听（只绑定一个地址）│
                                              │  Token / Connection 认证     │
                                              └──────────────▲───────────────┘
                                                             │ HTTP / SSE / WebSocket
                                                             │ 保留 Host、Cookie、Origin
                                              ┌──────────────┴───────────────┐
                                              │ 局域网网关 0.0.0.0:3081       │
                                              │ 仅放行已选 LAN 地址的同源请求 │
                                              └──────────────────────────────┘
```

1. **设置与持久化**：Host 侧注册两个仅所有者可调用的精确 Fetch 路由（`GET /api/lan-service/state`、`POST /api/lan-service/config`）。设置页读取状态；勾选复选框通过 DSH 的 `configEditor` 写入本插件行的 `enabled` 字段。配置字段都是 `volatile`，因此修改即时提交到正在运行的插件实例。
2. **局域网网关**：`enabled` 为真时，Host 用 `node:http` 在 `0.0.0.0:<port>` 创建监听器，并把请求转发到 `webServer.getOrigin()`（默认 `http://127.0.0.1:3080`）。网关只接受 `Host` 为已选局域网 IP（或回环地址）且端口完全匹配的请求，同时检查 `Origin` / `Sec-Fetch-Site`，拒绝跨站浏览器请求。
3. **让 DSH 接受新的访问来源**：DSH 的浏览器信任栅栏默认只接受回环地址、监听地址和 `trustedHosts`。插件在网关运行期间，以 `prepend` 方式注册 `webserver/authorize` 监听器，只为自己网关的 `IP:端口` 放行；随后仍调用 DSH 的 `connection.authentication.authenticate()` 验证 Cookie/令牌。网关停止后，该放行立即失效。
4. **二维码与中间页**：状态中的 `entryUrl` 是 `http://<IP>:<port>/lan/`。设置页在浏览器中生成二维码，因此二维码本身不含参数。扫码访问 `/lan/` 时，Host 现场从 `webserver/entry-url` 取得 DSH 启动令牌，渲染自包含的中间页（CSP 禁止脚本、`Cache-Control: no-store`、`Referrer-Policy: no-referrer`）。按钮目标是 `/?token=…`；DSH 校验后下发 `HttpOnly` 会话 Cookie 并 303 重定向到 `./`。
5. **停用/卸载**：取消勾选、修改端口/地址、禁用插件或卸载插件时，旧监听器会关闭并销毁其 HTTP、SSE 与 WebSocket 连接；不会残留后台端口。

6. **FRP 远程访问（可选）**：`remoteEnabled` 为真且配置完整时，同一个网关额外接受 `https://<公网主机>` 这个 authority（公网访问经 Nginx → frps → 本地 frpc → 网关）。若只开远程访问，网关只绑定 `127.0.0.1`；若同时开局域网访问，则仍绑定 `0.0.0.0` 并按 Host 区分两种 authority。公网 Host 不能打开 `/lan/` 自动登录页，也不能访问 `/api/lan-service/logs*`。`frpc` 由插件用生成的本地配置启动，连接成功、退出或超时状态会进入设置页状态。

## 环境要求

| 项目 | 要求 |
| --- | --- |
| DSH | `^0.3.0-rc.3`（已在 `0.3.0-rc.3` / Windows 11 / Node `26.15.0` 上验证） |
| DSH 配置 | 能提供 `webServer`、`connection`、`connection.authentication` 的 Web profile（`web`） |
| DSH 凭据 | 能提供 `credentials` 服务（用于保存 frps 认证 token）；FRP 远程访问需要 |
| 登录方式 | DSH 默认的启动令牌登录（`@deepseek-ai/dsh-host-authentication-token`）已启用 |
| DSH 上游 | 目前要求 DSH 的 Web 监听使用**明文 HTTP**（默认即为 HTTP） |
| 构建 | Node.js `^24.22.3 \|\| >=26.13.1`、pnpm `10.x`（仅开发/重新构建时需要） |
| 网络 | 手机与电脑在同一局域网；需要允许系统防火墙放行所选 TCP 端口 |
| FRP 可选组件 | 公网服务器上的 frps（已验证 `0.72.1`）、Nginx HTTPS 反向代理，以及本机的 `frpc` 可执行文件 |

> DSH Web 监听若自身启用了 TLS（`--tls-cert` / `--tls-key`），本插件当前不会启动网关，并在设置页显示 `unsupported-upstream-tls` 对应的提示。原因是 DSH 给 HTTPS 监听签发的 Cookie 带 `Secure`，无法在明文 LAN 链路上发送。DSH 位于 TLS 终止反向代理之后、但自身仍为 HTTP 监听时可以使用（实际局域网入口由本插件提供，仍为 HTTP）。

## 安装

### 从本地目录安装（推荐）

仓库已提交构建产物 `lib/index.js` 与 `lib/client.js`，因此**不需要先构建**即可作为本地 DSH 插件目录安装。

1. 获取仓库：

   ```sh
   git clone https://github.com/zjufishboy/dsh-lan-service.git
   ```

2. 在 DSH Web GUI 的插件管理页面选择添加本地插件，并指向该目录；或者由 Agent 使用 `plugin_manager` 的 `install_bundle`，把目标设为该目录的绝对路径。

   本仓库在维护时使用了如下调用：

   ```json
   { "action": "install_bundle", "target": "C:\\path\\to\\dsh-lan-service" }
   ```

3. 安装结果应为 `application: "applied"`。在 **设置** 侧栏会出现 **局域网服务**（英文界面为 **LAN service**）。

> 如果只想安装而不运行构建脚本，本包没有运行时第三方依赖（构建时已把所需代码打包进 `lib/`）。

### 从源码构建后安装

```sh
git clone https://github.com/zjufishboy/dsh-lan-service.git
cd dsh-lan-service
pnpm install
pnpm build
```

然后在 DSH 中按上面的本地目录方式安装/链接该目录。若已经安装过，可重载插件或再次启用该行让构建产物生效。

## 使用方法

1. 打开 DSH Web GUI，进入 **设置 → 局域网服务**。
2. 勾选 **开启局域网访问**。设置页会保存配置并启动网关；状态徽标显示“已开启”。如果本机有多块网卡（例如 VPN 与 Wi-Fi），会出现“局域网地址”下拉框，请选择手机能访问的地址。
3. 网关卡启动后，下方显示二维码、“中间页地址”和“在本机浏览器中打开中间页”的链接。二维码编码的就是不带任何查询参数的中间页地址，例如：

   ```text
   http://192.168.1.20:3081/lan/
   ```

4. 用同一局域网内的手机相机或浏览器扫码。手机会打开 **中间页**，页面上显示“即将进入 DeepSeek Harness”和 **进入 DeepSeek Harness** 按钮。
5. 点击按钮后，浏览器跳转到 `/?token=…`，DSH 校验令牌、设置 `HttpOnly` 会话 Cookie，并重定向回 `/`，进入正常的 DSH Web GUI。
6. 用完后回到设置页取消勾选，即可立即停止局域网监听。

> 二维码里没有 `?token=` 或其他参数；带参数的跳转只发生在中间页按钮被点击之后，因此满足“扫码访问不允许携带链接参数”的限制。

### 设置页显示的内容

- **复选框与状态徽标**：开启/关闭局域网访问，显示已开启/已关闭。
- **地址选择**（多网卡时）：选择要写入二维码的局域网 IPv4 地址。
- **二维码**：白底黑码，固定高对比度，在浅色和深色主题下均可扫描。
- **中间页地址**：纯文本展示，便于复制或排查。
- **提示**：说明二维码无参数、点击按钮才携带登录凭据，以及防火墙端口提示。
- **错误提示**：没有可用局域网地址、端口占用、DSH 上游为 HTTPS、配置无效等都会在页面上给出对应说明。
- **重试**：启动失败时显示对应原因与“重试”按钮；修复网络或配置后可直接重试，无需反复勾选开关。

### FRP 远程访问（可选）

远程访问**默认关闭**，与局域网开关互相独立。在设置页“FRP 远程访问”区域填写下面四项后保存，再勾选 **开启远程访问（FRP）** 即可；首次勾选也会一并保存当前表单。

1. **FRP 服务器地址**：frps 的公网 IP 或域名（示例为 `203.0.113.10`）。
2. **FRP 控制端口**：frps 的 `bindPort`（示例为 `7000`）。
3. **公网 HTTPS URL**：例如 `https://203.0.113.10`。必须是 `https://` 源地址，不能带路径、查询参数或账号信息。
4. **FRP 认证 token**：与 frps 的 `auth.token` 一致。保存后只显示“已保存”，状态 API 不会返回明文。
5. **frpc 可执行文件路径**（可选）：留空使用 `$DSH_HOME/lan-service/frpc/frpc.exe`（非 Windows 为 `frpc`）；也可以填写实际安装路径。

连接步骤：

1. 本机需要准备 `frpc`（已验证官方 `0.72.1`）。插件**不会自动下载**可执行文件；请从官方发布渠道获取并核对校验值。Windows 发布包在某些机器上会被 Defender 误报，如需使用请只在确认 SHA256 与官方一致后把**专用目录**加入排除项，不要关闭整个实时防护。
2. 公网主机上需要部署好 frps、HTTPS 反向代理和证书。关键配置是：frps `bindPort = 7000`、`vhostHTTPPort = 18080`（只监听 `127.0.0.1`）、`auth.method = "token"`、`transport.tls.force = true`；Nginx 在 443 终止 TLS 后把 `/` 代理到 `http://127.0.0.1:18080`，保留 `Host`、`Upgrade`，并设置 `X-Real-IP $remote_addr`。对于仅用 IP 的公网入口，可用 Let's Encrypt IP 证书（`certbot certonly --ip-address … --preferred-profile shortlived`），无需域名。对外还需放行 frps 控制端口（示例为 TCP 7000）以及 80/443。
3. 在设置页勾选远程开关后，插件会把生成的 frpc 配置写入本机 `$DSH_HOME/lan-service/frpc.runtime.toml`（best-effort `0600`，仅运行时存在，停用后删除），启动 frpc 并等待其输出 `start proxy success`。状态变为 **已连接** 后显示公网二维码，内容为 `https://<公网主机>/remote/`（无参数）。
4. 访问者扫码后进入 `/remote/` 手动表单，必须输入 DSH 启动令牌，或粘贴完整登录链接（`https://…/?token=…`）。提交后网关在服务端向 DSH 兑换令牌，下发带 `HttpOnly; Secure; SameSite=Strict` 的 DSH 会话 Cookie，然后 303 到 `/`。
5. 公网直接访问 `https://<公网主机>/?token=…` 会被网关拦截并 303 跳回 `/remote/`，不会转发给 DSH，也不会建立会话；该尝试会以“直接 token 链接已被阻止”写入本地日志。手动表单的失败尝试按来源 IP 限流（10 次失败 / 10 分钟，成功会清零）。
6. 取消勾选远程开关会立即停止 frpc，并关闭公网入口对应的本地网关（若局域网开关也关闭则端口一起释放）。DSH 正常重启或插件重载后，只要 `remoteEnabled` 仍为 `true`，网关和 frpc 会自动重新启动。

**登录记录在哪里看？** 设置页下方的 **远程访问登录记录** 卡片只能从本机或局域网打开时显示；可刷新、清空。记录保存在 `$DSH_HOME/lan-service/access-log.jsonl`，最多保留 500 条，不含 token/Cookie。公网页面不请求日志 API；即使直接访问 Host 路由，公网 Host 也会得到 403。日志中的“来源 IP”在公网链路上取自 Nginx 写入的 `X-Real-IP`，而不是 frpc 看到的 `127.0.0.1`。

> 仓库只包含 DSH 插件；frps、Nginx 与证书由你的服务器环境提供。上面给出的是已验证部署的关键点，不是全自动安装脚本。

## 配置项

配置位于插件行 `lan-service` 下，可在 DSH 的 profile patch 中调整；默认值与 Schema 一致：

```yaml
- id: lan-service
  name: '@zjufishboy/dsh-lan-service'
  config:
    enabled: false      # 是否启用局域网网关（设置页复选框写入此字段）
    port: 3081          # 局域网监听端口（1–65535）
    address: ""         # 指定局域网 IPv4 地址；空字符串表示自动选择首选地址
    remoteEnabled: false             # 是否开启 FRP 远程访问（设置页远程复选框写入）
    remoteServerAddr: ""             # frps 地址；例如 203.0.113.10
    remoteServerPort: 7000           # frps 控制端口
    remotePublicUrl: ""              # 公网 HTTPS 源地址；例如 https://203.0.113.10
    remoteFrpcPath: ""               # frpc 路径；留空使用默认路径
```

| 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `false` | 是否启用局域网访问。可在设置页切换，`volatile` 即时生效。 |
| `port` | `integer`（1–65535） | `3081` | 局域网监听端口；与 DSH 自身的 `3080` 端口相互独立。 |
| `address` | `string` | `""` | 指定二维码使用的本机局域网 IPv4 地址。设置页只允许选择当前存在的地址；手动填入不存在的地址时会回退到自动首选地址。 |
| `remoteEnabled` | `boolean` | `false` | 是否启用 FRP 远程访问并启动本地 frpc。默认关闭。 |
| `remoteServerAddr` | `string` | `""` | frps 的主机名或 IP。 |
| `remoteServerPort` | `integer`（1–65535） | `7000` | frps 的 `bindPort`。 |
| `remotePublicUrl` | `string` | `""` | 公网 HTTPS 源地址，例如 `https://203.0.113.10`。只接受 `https://` 且不带路径/查询参数。 |
| `remoteFrpcPath` | `string` | `""` | frpc 可执行文件路径；留空使用 `$DSH_HOME/lan-service/frpc/frpc.exe`（Windows）。 |

所有字段都是 `volatile`：修改会保存到 profile patch 并立即作用于当前运行实例（切换端口/地址会重建监听器）。即使 `enabled: true`，只要 `address` 不存在或端口无法绑定，状态中会给出明确 `error`，设置页按对应错误提示展示。

FRP 认证 token **不写入 profile 配置**，而是保存为 DSH 凭据记录 `lan-service/frp-token`（`kind: grant`，`payload.token`）。状态里只有 `remote.hasToken` 布尔值；设置页的 token 输入框留空表示保留原值。也可以从设置页清除已保存的 token。

## 安全说明与已知限制

**请认真阅读本节。**

- **这是所有者级访问入口**：开启后，任何能访问该局域网地址、并拿到中间页/其按钮链接的人，都可以用当前 DSH 进程的启动令牌登录为所有者。中间页里的令牌**不是一次性令牌**，在 DSH 进程重启前可重复使用；本插件不提供逐次扫码的独立邀请凭据。
- **仅在可信局域网使用**：不要在公共 Wi-Fi、不可信的企业网络或可被外部访问的网络上开启；用完请取消勾选。默认关闭。
- **明文 HTTP**：局域网监听本身是 HTTP。令牌与 Cookie 会明文经过局域网；不推荐在不可信网络使用，也不要在中间页/浏览器中分享登录后的 URL。
- **没有 TLS 局域网入口**：当前版本不提供 LAN 侧的 HTTPS。需要传输加密时请使用可信的专用网络/VPN，或等待后续版本。DSH 监听为 HTTPS 时网关明确拒绝启动（见“环境要求”）。
- **Host/Origin 防护**：网关只接受 Host 与已选 LAN 地址（或回环地址）及端口匹配的请求，拒绝跨站 `Sec-Fetch-Site: cross-site` 和不同源的 `Origin`。扫码或从设置页外链打开 `/lan/`、`/remote/` 的顶层 GET/HEAD 导航是例外：浏览器会把手机相机扫码或跨站链接标为 `cross-site`，若一律拒绝会导致入口页 403；这些入口页本身是公开、无脚本的 HTML。公网 Host 的直接 `/?token=` GET 会先被送到网关处理，然后强制重定向至 `/remote/`，不会转发给 DSH；所有 API、WebSocket 和 POST 表单仍要求严格同源。这降低 DNS rebinding/CSRF 风险，但不能替代网络层隔离。
- **浏览器设备主动访问**：本插件不修改 DSH 的 `trustedHosts`、不写入其他插件配置，也不绕过 DSH 的认证；唯一新增的信任面是网关运行期间对自身 `IP:端口` 的 `webserver/authorize` 放行。
- **仅 IPv4**：局域网地址发现仅支持非回环 IPv4 地址，忽略 `127.*`、`169.254.*` 与 IPv6。多个私网地址时自动排序，VPN/虚拟网卡可能也会出现在下拉列表中，请选择手机实际可达的地址。
- **非私网地址警示**：不在 RFC 1918 私网范围内的 IPv4 地址（例如部分 VPN 网卡地址）仍可能作为可选地址出现，但下拉列表会将其标注为“非私网地址”，设置页会显示额外警示；只有确认该网络可信时才使用。
- **系统防火墙**：Windows 等系统可能阻止入站连接。需要在防火墙中允许所选 TCP 端口（默认 3081）的入站连接；本插件不会自动修改防火墙规则。
- **手机必须可达**：两端需在同一局域网，路由器需允许客户端互访（部分访客 Wi-Fi 会隔离客户端）。
- **令牌登录依赖**：中间页按钮依赖 DSH 的 `webserver/entry-url` 启动令牌入口。如果该登录提供者被禁用，中间页会显示“无法获取登录凭据”的提示而不提供伪造入口。
- **仅针对 DSH Web profile**：需要 `webServer`、`connection`、`connection.authentication` 服务；其他没有这些服务的 profile 不会加载该插件。
- **视觉验证范围**：本版本已通过严格类型检查、构建、单元测试以及运行中的 DSH 状态/HTTP/WebSocket 验证；未进行人工桌面浏览器的视觉回归。若实际界面有排版问题，请携带浏览器版本与截图反馈。

### FRP 远程访问的额外安全说明

- **公网入口是所有者级入口**：`/remote/` 需要 DSH 启动令牌。该令牌在 DSH 进程重启前可重复使用，不是一次性邀请码；拿到它的人等同于所有者。请只在 HTTPS 下输入，不要通过聊天或公共设备传递。若不慎泄露，重启 DSH 使旧启动令牌失效。
- **公网页面不内嵌 token**：`/remote/` 的 CSP 禁止脚本，表单通过 `POST /remote/auth` 提交；页面不输出 DSH 启动令牌，不做自动提交/自动跳转。公网入口已在网关层禁止 `?token=` 直接登录：任何带 token 查询参数的公网请求都不会转发给 DSH，GET/HEAD 会 303 到 `/remote/`，其他方法返回 403；手动表单是公网唯一的登录方式，局域网网关的直接 token 流程不受影响。
- **扫码/外链与 CSRF**：入口页（`/lan/`、`/remote/`）的顶层 GET/HEAD 导航不会因 `Sec-Fetch-Site: cross-site` 被误拦；公网直接 token GET 也会到达网关被重定向到 `/remote/`，但绝不会转发到 DSH；`POST /remote/auth`、全部 API 与 WebSocket 仍严格拒绝跨站标记和错误 `Origin`。
- **令牌与 Cookie 不进入日志**：只记录事件类型、来源 IP、公网 Host 与短原因（如 `invalid_token`、`status_401`）。日志文件在本机 DSH 数据目录，公网 Host 的日志 API 返回 403；设置页在公网访问时隐藏日志卡片。日志包含来源 IP，属于访问者隐私数据，请按需清理。
- **frps token 的保存**：token 存在 DSH credentials 记录中；启动 frpc 时才会写入本地运行时 TOML（仅运行期间存在，停用后尽力删除，含 token，请勿提交/分享该文件）。状态 API、README 和日志不包含该 token。
- **IP 证书与 TLS**：公网 HTTPS 在 Nginx 终止；网关只接受公网 host 的 `https:` Origin，并给下游 DSH 会话 Cookie 补上 `Secure`。frpc 到 frps 的连接强制 TLS，但 frps 的认证 token 仍应使用高强度随机值并只保存在服务器和 DSH 凭据中。
- **仅信任受控反向代理**：网关在公网 authority 下把 Nginx 传入的 `X-Real-IP` 用于日志和限流，这依赖 Nginx 覆盖该头（`proxy_set_header X-Real-IP $remote_addr`）。不要把 frps vhost 直接暴露给公网，否则来源 IP 可能被伪造、限流可被绕过。
- **强制进程生命周期**：正常取消勾选、禁用插件、重载插件时 frpc 会被停止；若 DSH 进程被强杀，Windows 上的 frpc 子进程可能残留，请在任务管理器中结束 `frpc.exe` 后重新开启。本插件不注册系统服务或开机启动。

## 常见问题

**Q：扫码后手机一直打不开页面？**

确认手机和电脑连接同一个 Wi-Fi/局域网，并在设置页选择正确的局域网地址；检查电脑防火墙是否允许该 TCP 端口入站；确保路由器未开启“AP 隔离/访客网络隔离”。可以在手机浏览器中手动输入设置页显示的中间页地址排查。

**Q：勾选了开关但没有出现二维码？**

查看是哪种错误提示：

- `未找到可用的局域网 IPv4 地址`：电脑没有连接 Wi-Fi/以太网，插上网线或连接 Wi-Fi 后重试。
- `无法在端口 3081 上启动局域网监听`：端口被占用。修改 profile patch 中的 `port`（必须是 1–65535 的整数）后重试。
- `DSH Web 当前使用 HTTPS 监听`：当前网关只支持 DSH 的明文 HTTP 监听；请关闭 DSH 自带的 TLS，或等待支持 LAN HTTPS 的版本。
- 没有“可编辑”权限 / 保存失败：当前 profile 被更高优先级层锁定或不是可编辑 profile；请检查 profile patch 的覆盖关系。

**Q：为什么不用 DSH 自带的 Remote connection 二维码登录？**

自带的远程二维码登录要求 DSH 已有一个“非回环、可信任”的对外地址（`publicUrl` 与 `trustedHosts`），并且它生成的一次性邀请 URL 本身包含 `?login=qr`。本插件的目标是：DSH 只监听原有地址，由插件额外提供局域网入口；二维码只指向无参数中间页，点击按钮后才携带登录凭据跳转。

**Q：开启局域网访问后还能同时从本机 `127.0.0.1:3080` 访问吗？**

可以。DSH 原监听保持不变；本机仍用原地址访问，插件只是额外开放局域网网关端口。

**Q：怎么停用或卸载？**

在设置页取消勾选即可立即关闭监听（配置保留为 `enabled: false`）。也可以禁用/移除插件本身，卸载会释放监听端口并清理所有连接。

**Q：远程开关显示失败，或没有出现公网二维码？**

先看设置页的错误原因：`remote-config-incomplete` / `remote-public-url-invalid` 是配置缺失或 URL 不是 HTTPS 源地址；`remote-token-missing` 是还没保存 frps token；`frpc-missing` 是路径下没有可执行文件；`frpc-exited` 多半是 frps 未运行、7000 未放行、token 不一致或 frps 未启用强制 TLS（本插件启用 `transport.tls.enable = true`）。`frpc-timeout` 说明进程已启动但还没报告连接成功，可稍后刷新日志/状态。确认公网入口可访问时，`curl https://<公网主机>/remote/` 应返回手动登录页而不是 404。

**Q：公网登录后看不到访问日志？**

这是有意的：日志只在本机或局域网查看，并且公网 Host 访问日志 API 会被拒绝（403）。请回到本机 DSH 的设置页刷新“远程访问登录记录”。日志不记录 token/Cookie，所以看不到完整登录链接属于正常行为。

## 开发

### 目录结构

```text
dsh-lan-service/
├─ src/
│  ├─ host/
│  │  ├─ index.ts        # Host 插件：生命周期、配置、状态/配置路由、授权桥
│  │  ├─ gateway.ts      # HTTP / SSE / WebSocket 反向代理与中间页路由
│  │  ├─ portal.ts       # 自包含中间页 HTML 与中英文文案
│  │  ├─ remote-portal.ts # 公网手动令牌中间页（无脚本、无内嵌令牌）
│  │  ├─ frpc.ts         # frpc 子进程管理与生成的运行时配置
│  │  ├─ audit.ts        # 本机有界访问日志（JSONL）
│  │  ├─ network.ts      # 局域网 IPv4 发现、排序与选择
│  │  ├─ trust.ts        # Host/Origin 同源校验
│  │  └─ contracts.ts    # 本插件使用到的 DSH Host API 类型声明
│  ├─ client/
│  │  ├─ index.tsx       # 设置分区组件、状态 Hook、导航图标
│  │  ├─ qr.tsx          # 基于 qrcode-generator 的 SVG 二维码
│  │  ├─ locale.ts       # 中英文界面词典
│  │  ├─ styles.ts       # 仅使用 DSH 主题 token 的样式
│  │  └─ jsx.d.ts        # 经典 JSX 转换所需的 React 19 类型别名
│  └─ shared/            # Host/Client 共享常量与状态类型
├─ tests/                # node:test 单元测试
├─ scripts/build.mjs     # esbuild 构建脚本
├─ lib/                  # 提交到仓库的构建产物
├─ locale/               # 插件管理器读取的标题/描述元数据（en / zh）
├─ icon.svg              # 插件图标
├─ cordis.patch.yml      # DSH bundle patch
└─ .github/workflows/    # CI
```

### 开发命令

需要 Node.js（与 DSH 相同版本要求）和 pnpm 10：

```sh
pnpm install        # 安装开发依赖
pnpm typecheck      # tsc --noEmit（严格模式）
pnpm build          # 生成 lib/index.js 与 lib/client.js
pnpm test           # 运行 node:test 测试
pnpm check          # typecheck → build → test
```

`pnpm-workspace.yaml` 使用 `nodeLinker: hoisted`，以便在 Windows 上直接获得可执行的 esbuild 二进制。构建脚本用 `spawnSync` 以 `stdio: inherit` 调用 esbuild CLI，因此也能在受限的沙箱环境中构建。

### 测试覆盖

- **网络地址**：私有网段优先级、去重、回环/链路本地过滤、地址选择回退。
- **信任校验**：精确 Host/端口、回环例外、`Origin` 同源与 `Sec-Fetch-Site`。
- **中间页**：中英文选择、无参数入口、按钮目标、HTML 转义、CSP 相关输出。
- **网关**：真实本地 HTTP 服务，验证 Host/Cookie/Origin/请求体透传、`Set-Cookie` 多值、SSE 流式响应、WebSocket 升级隧道、拒绝错误 Host/Origin、停用时关闭升级连接。
- **Client 构建产物**：在 Node `vm` 中执行 `lib/client.js`，验证懒加载工厂、注入声明的 `slots`/`locale`，以及 `settings.section` 与 `settings.section.icon` 的注册、双语词典数量。
- **FRP 远程访问**：真实本地 HTTP 目标验证 `/remote/` 手动表单、完整登录链接解析、303 + `Secure` Cookie、错误/限流、公网直接 `/?token=` 链接被阻止且不转发给 DSH、局域网仍允许直接 token 流程、公网 Host 下 `/lan/` 404 与日志 API 403、跨源拒绝；审计日志的边界、持久化与损坏行容忍也有独立测试。

### 兼容性说明

本项目针对 DSH `0.3.0-rc.3` 的公开扩展点编写：

- Host 使用 `webserver/authorize`、`webserver/entry-url`、`loader/volatile-update`、`connection.fetch.register`、`connection.authentication.authenticate`、`credentials.readRecord/modifyRecord/deleteRecord`、`ctx.get('configEditor')`。
- Client 使用 `ctx.slots.inject/register`、`ctx.locale.register/bind` 与 `settings.section` / `settings.section.icon` 槽位。
- 这些接口可能随 DSH 版本调整；升级 DSH 后请先运行 `pnpm check` 并在运行中的 DSH 上重新验证。

## 第三方许可

构建产物中打包了以下 MIT 许可的第三方库（完整许可见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)）：

- `qrcode-generator`（Copyright © 2009 Kazuhiko Arase）— 二维码矩阵编码，打包在 Client 构建产物中。
- `@deepseek-ai/schemastery` 与 `@deepseek-ai/cosmokit`（Copyright © 2021-present Shigma）— Config Schema 与工具函数，打包在 Host 构建产物中。

React 是 DSH 浏览器模块表中的共享基线模块，不由本插件打包。

## 许可证

[MIT](LICENSE) © 2026 zjufishboy

本项目是一个社区插件，与 DeepSeek 官方无隶属关系。DeepSeek Harness 及相关名称归其各自权利人所有。
