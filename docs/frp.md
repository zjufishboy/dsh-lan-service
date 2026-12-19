# 使用 dsh-lan-service 配置 FRP 远程访问

本文只说明如何通过 `dsh-lan-service` 的 **FRP 远程访问** 功能，把运行 DSH Web 的电脑通过自己的 frps 服务器开放到公网 HTTPS 入口。

## 前置条件

- DSH Web profile 正在运行，并已启用 DSH 默认的启动令牌登录。
- 一台可从公网访问的服务器，已安装并运行 frps。下文示例使用控制端口 `7000`、HTTP vhost 端口 `18080`。
- 一个已解析到服务器的域名（示例为 `dsh.example.com`）和覆盖该域名的有效 HTTPS 证书；在公网使用域名时，请按服务器所在地的法规完成必要的域名实名、备案等手续。
- 本机有可用的 `frpc`。插件不会自动下载可执行文件；默认路径是 `$DSH_HOME/lan-service/frpc/frpc.exe`（Windows）或 `$DSH_HOME/lan-service/frpc/frpc`（其他系统），`$DSH_HOME` 未设置时通常是 `~/.dsh`。也可在设置页填写其他安装路径。
- 服务器及云防火墙放行 frps 控制端口（示例 `7000`）和 HTTPS 端口 `443`；如使用 HTTP-01 方式签发证书，还需放行 `80`。

## 1. 准备服务端

### 1.1 frps

以下是关键配置示例，请替换认证 token 和路径：

```toml
bindAddr = "0.0.0.0"
bindPort = 7000
proxyBindAddr = "127.0.0.1"
vhostHTTPPort = 18080

auth.method = "token"
auth.token = "REPLACE_WITH_A_LONG_RANDOM_TOKEN"

transport.tls.force = true
```

- `bindPort` 是 frps 控制端口，本机 frpc 必须能够访问。
- `vhostHTTPPort` 只监听回环地址，由 Nginx 在服务器内部转发。
- 插件生成的 frpc 配置会启用 TLS 并携带认证 token，因此 frps 的 token 必须与设置页一致，并支持 TLS。

### 1.2 Nginx HTTPS 反向代理

公网 `443` 由 Nginx 终止 TLS，再转发到 frps 的 HTTP vhost 端口。关键配置示例：

```nginx
map $http_upgrade $connection_upgrade {
    default upgrade;
    ''      close;
}

server {
    listen 443 ssl http2;
    server_name dsh.example.com;

    ssl_certificate     /etc/letsencrypt/live/dsh.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/dsh.example.com/privkey.pem;

    location / {
        proxy_pass http://127.0.0.1:18080;
        proxy_http_version 1.1;

        proxy_set_header Host $http_host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto https;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection $connection_upgrade;

        proxy_buffering off;
        proxy_request_buffering off;
        proxy_read_timeout 3600s;
        proxy_send_timeout 3600s;
        client_max_body_size 0;
    }
}
```

必须保留 `Host`（且与插件中的公网 HTTPS URL 主机名一致）和 `X-Real-IP`。`Upgrade`、`Connection` 用于 WebSocket；关闭缓冲用于流式响应。证书文件路径按实际情况替换。

## 2. 准备本机 frpc

1. 从 frp 官方发布页面获取与系统匹配的 `frpc`（已验证可用版本为 `0.72.1`），并核对官方校验值。
2. 放置到默认目录，或在设置页填写实际可执行文件路径：
   - Windows：`$DSH_HOME/lan-service/frpc/frpc.exe`
   - 其他系统：`$DSH_HOME/lan-service/frpc/frpc`
3. 不需要手动启动 frpc。由插件启动和管理该进程；如果已有一个手动启动的 frpc 占用同名代理或本地端口，请先停止它。

## 3. 在插件中配置

1. 打开本机 DSH Web GUI，进入 **设置 → 局域网服务 → FRP 远程访问**。
2. 填写以下字段：

| 设置页字段 | 填写内容 |
| --- | --- |
| FRP 服务器地址 | frps 的公网地址，例如 `frps.example.com` |
| FRP 控制端口 | frps 的 `bindPort`，示例为 `7000` |
| 公网 HTTPS URL | 指向本次访问入口的 HTTPS 源地址，例如 `https://dsh.example.com`；只能包含协议、主机名和可选端口，不能带路径、查询参数或账号信息 |
| FRP 认证 token | 与 frps 的 `auth.token` 相同的值 |
| frpc 可执行文件路径（可选） | 留空使用默认路径；否则填写本机 frpc 的完整路径 |

3. 点击 **保存远程设置**，确认页面显示 token 已保存（输入框会显示已保存提示，token 不会回显）。
4. 勾选 **开启远程访问（FRP）**。首次勾选会同时保存当前表单并启动本地 frpc。
5. 等待状态徽标从 **连接中…** 变为 **已连接**。连接成功后设置页会显示二维码和公网入口地址 `https://dsh.example.com/remote/`。

说明：

- 默认不勾选，远程访问与局域网开关互相独立。
- token 输入框留空表示保留已保存的 token；点击 **清除已保存 token** 会删除它。清除 token 后，frpc 需要重新填写并保存 token 才能连接。
- 修改公网 URL、frps 地址/端口或 token 并保存后，插件会按需重建网关并重新启动 frpc；等待状态重新变为 **已连接**。

## 4. 访问和登录

- 二维码只包含公网入口地址 `https://dsh.example.com/remote/`，不带参数。
- 访问者打开 `/remote/` 后看到手动表单，需要输入 DSH 启动令牌或完整登录链接（例如 `https://dsh.example.com/?token=…`）。
- 该页面不内嵌 token、不包含脚本、不会自动提交或自动跳转。
- 提交有效令牌后，网关向 DSH 换取会话 Cookie（`HttpOnly`、`Secure`、`SameSite=Strict`），然后重定向到 `/`。
- 公网入口禁止直接访问 `https://dsh.example.com/?token=…`：带 `token` 查询参数的公网请求在网关层被阻止，GET/HEAD 会 303 跳回 `/remote/`，不会转发给 DSH，也不会建立会话。只有局域网入口（启用时）保留直接 token 按钮流程。
- DSH 启动令牌可在运行 DSH 的电脑上，从启动地址或本机设置页的登录链接中复制。它不是一次性令牌，在 DSH 进程重启前可重复使用；不要通过聊天或公共设备传递。
- 使用新域名后，旧 IP 地址上的 DSH 登录 Cookie 不能复用，需要在域名下重新登录。

## 5. 验证

1. 在设置页确认状态为 **已连接**，公网入口为 `https://dsh.example.com/remote/`。
2. 在本机或手机浏览器打开该入口，应看到手动输入令牌的页面。
3. 输入当前 DSH 令牌，应进入正常的 DSH Web GUI。
4. 在设置页下方的 **远程访问登录记录** 中应能看到本次“打开中间页”和“令牌登录成功”等事件。
5. 若连接失败，先查看设置页显示的错误（配置不完整、公网 URL 无效、缺少 token、找不到 frpc、frpc 退出或超时等），再检查 frps 是否运行、控制端口是否放行、两边 token 是否一致，以及 Nginx 是否把请求正确转发到 frps。

## 6. 自动恢复与停用

- DSH 正常重启或插件重载后，如果远程开关仍保持勾选，插件会自动重新启动网关和 frpc。
- 取消勾选 **开启远程访问（FRP）** 会立即停止本地 frpc，并撤销公网入口。
- 本插件不注册系统服务，也不设置开机启动。
- 如果 DSH 进程被强制终止，系统上的 frpc 子进程可能残留；请手动结束 `frpc.exe`（Windows）或 `frpc`（其他系统）后，再重新开启远程访问。

## 7. 日志与安全提示

- 只有在本机或局域网打开设置页时才能查看 **远程访问登录记录**；公网页面不显示该卡片，公网 Host 请求日志 API 会返回 403。
- 日志记录打开中间页、令牌登录成功/失败、限流以及公网直接 token 尝试被阻止的事件；不记录 token 或 Cookie。记录保存在 `$DSH_HOME/lan-service/access-log.jsonl`，最多保留 500 条。
- 公网链路上的来源 IP 取自 Nginx 写入的 `X-Real-IP`。只应在受控反向代理之后运行，并确保 Nginx 覆盖该请求头。
- 建议 Nginx 访问日志只记录 `$request_method $uri $server_protocol`（或等效脱敏），不要记录查询字符串；公网直接 token 链接已在插件层被阻止，但请求仍会先到达 Nginx，日志中不应留下 token。
- 手动表单的失败尝试按来源 IP 限流：10 次失败/10 分钟，成功登录会清零。
- 插件启动 frpc 时会生成本机运行时配置 `$DSH_HOME/lan-service/frpc.runtime.toml`，其中包含 frps 认证 token；该文件只在运行期间存在，停用后会尽力删除。不要提交或分享它，也不要把真实 token 写入本文档或仓库。
- `auth.token` 和 DSH 启动令牌都是敏感凭据。请使用高强度随机 token，并按需清理访问日志。

## 8. 更换域名

只使用一个域名时，不需要修改插件代码：

1. 为域名准备覆盖它的 HTTPS 证书，并更新 Nginx 的 `server_name`、证书和 `Host` 转发配置。
2. 在插件设置页把 **公网 HTTPS URL** 改为新的 `https://新域名`，保存并等待重新连接。
3. 二维码和入口会自动变为 `https://新域名/remote/`；frps 地址、端口和 token 不需要改动。

当前版本只支持一个 `remotePublicUrl`，因此 frpc 只注册一个公网主机名。切换到域名后，旧 IP 入口会停止匹配；如果希望 IP 和域名（或多个域名）同时可访问，需要扩展插件支持多个公网主机名，并相应配置 Nginx 的多站点/证书。
