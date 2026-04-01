# OpenClaw GitHub README 摘要

> 来源: https://github.com/OpenClaw/OpenClaw
> 抓取时间: 2026-03-31

## 项目简介

OpenClaw 是一个运行在自己设备上的个人 AI 助手。
- 支持 24+ 渠道：WhatsApp、Telegram、Slack、Discord、Google Chat、Signal、iMessage、BlueBubbles、IRC、Microsoft Teams、Matrix、Feishu、LINE、Mattermost、Nextcloud Talk、Nostr、Synology Chat、Tlon、Twitch、Zalo、Zalo Personal、**WeChat**、WebChat
- 支持语音唤醒（macOS/iOS）和持续语音（Android）
- 支持 Live Canvas 可视化工作区 + A2UI
- 支持 macOS/iOS/Android 伴侣应用

## 赞助商

OpenAI、Vercel、Blacksmith、Convex

## 订阅（OAuth）

- OpenAI (ChatGPT/Codex)

模型说明：虽然支持多种提供商/模型，为获得最佳体验和更低的 prompt-injection 风险，建议使用最强的最新一代模型。
- Models 配置 + CLI: docs.openclaw.ai/concepts/models
- Auth profile rotation (OAuth vs API keys) + fallbacks: docs.openclaw.ai/concepts/model-failover

## 架构

```
WhatsApp / Telegram / Slack / Discord / ... / WeChat / WebChat
 │
 ▼
┌───────────────────────────────┐
│ Gateway                       │
│ (control plane)               │
│ ws://127.0.0.1:18789          │
└──────────────┬────────────────┘
 │
 ├─ Pi agent (RPC)
 ├─ CLI (openclaw …)
 ├─ WebChat UI
 ├─ macOS app
 └─ iOS / Android nodes
```

## 核心特性

1. **Local-first Gateway** — 单一控制平面，管理会话、渠道、工具和事件
2. **多渠道收件箱** — 24+ 消息平台
3. **多智能体路由** — 入站渠道/账户/对等方路由到隔离智能体（工作区 + 每智能体会话）
4. **Voice Wake + Talk Mode** — macOS/iOS 语音唤醒 + Android 持续语音（ElevenLabs + 系统 TTS 回退）
5. **Live Canvas** — 智能体驱动的可视化工作区 + A2UI
6. **一等工具** — 浏览器、Canvas、Nodes、Cron、Sessions、Discord/Slack actions
7. **伴侣应用** — macOS 菜单栏 + iOS/Android nodes
8. **Onboarding + Skills** — 向导驱动设置 + 内置/托管/工作区 skills
9. **Session 工具** — sessions_list / sessions_history / sessions_send 跨会话协调

## 安装

```bash
npm install -g openclaw@latest
openclaw onboard --install-daemon
```

运行时要求：Node 24（推荐）或 Node 22.16+。支持 npm、pnpm、bun。

## 开发频道

- stable: 标记发布（vYYYY.M.D），npm dist-tag latest
- beta: 预发布标签（vYYYY.M.D-beta.N），npm dist-tag beta
- dev: main 分支头部，npm dist-tag dev

切换频道：`openclaw update --channel stable|beta|dev`

## 安全

- DM 配对模式（dmPolicy="pairing"）：未知发送者收到配对码，机器人不处理消息
- 批准：`openclaw pairing approve`（发送者加入本地白名单）
- 公开入站 DM 需要显式 opt-in：dmPolicy="open" + allowFrom 包含 "*"
- `openclaw doctor` 检查风险配置

## 配置

最小配置 `~/.openclaw/openclaw.json`：
```json
{
  "agent": {
    "model": "anthropic/claude-opus-4-6"
  }
}
```

完整配置参考：https://docs.openclaw.ai/gateway/configuration

## 工作区

- 根目录：`~/.openclaw/workspace`（可通过 agents.defaults.workspace 配置）
- 注入的 prompt 文件：AGENTS.md、SOUL.md、TOOLS.md
- Skills：`~/.openclaw/workspace/skills/<name>/SKILL.md`

## WeChat 集成（新增）

官方腾讯插件，通过 `@tencent-weixin/openclaw-weixin`（iLink Bot API）：
- 私聊模式（暂不支持群组）
- v2.x 需要 OpenClaw >= 2026.3.22
- 安装：`openclaw plugins install "@tencent-weixin/openclaw-weixin"`
- 登录：`openclaw channels login --channel openclaw-weixin`（扫二维码）
- 需要 WeChat ClawBot 插件（WeChat > Me > Settings > Plugins），由腾讯逐步推出

## Tailscale 集成

OpenClaw 可自动配置 Tailscale Serve（tailnet-only）或 Funnel（公开），Gateway 保持绑定到 loopback。

配置 `gateway.tailscale.mode`：
- `off`：无 Tailscale 自动化（默认）
- `serve`：tailnet-only HTTPS（默认使用 Tailscale 身份头）
- `funnel`：公开 HTTPS（需要共享密码认证）

注意：
- `gateway.bind` 必须保持 loopback
- Serve 可强制要求密码：`gateway.auth.mode: "password"` 或 `gateway.auth.allowTailscale: false`
- Funnel 拒绝启动除非设置 `gateway.auth.mode: "password"`
- 可选：`gateway.tailscale.resetOnExit` 在关闭时撤销 Serve/Funnel

## 远程部署

可在小型 Linux 实例上运行 Gateway。客户端通过 Tailscale Serve/Funnel 或 SSH 隧道连接，仍可配对设备节点执行设备本地操作。

- Gateway 主机默认运行 exec 工具和渠道连接
- 设备节点通过 node.invoke 运行设备本地操作

## macOS 节点模式

macOS app 可在节点模式运行，通过 Gateway WebSocket 公布能力 + 权限映射。支持：
- `system.run` 运行本地命令
- `system.notify` 发布用户通知
- `canvas.*`、`camera.*`、`screen.record`、`location.get` 也通过 node.invoke 路由

Elevated bash（主机权限）与 macOS TCC 分离：
- 使用 `/elevated on|off` 切换每会话 elevated 访问
- Gateway 通过 `sessions.patch` 持久化每会话切换

## Session 工具

- `sessions_list` — 发现活动会话及其元数据
- `sessions_history` — 获取会话的转录日志
- `sessions_send` — 向另一个会话发送消息；可选 reply-back ping-pong + announce 步骤（REPLY_SKIP, ANNOUNCE_SKIP）

## ClawHub

ClawHub 是最小的 skill 注册表。启用后，智能体可自动搜索并拉取新 skill。网站：https://clawhub.com

## 群组命令

- `/status` — 紧凑会话状态
- `/new` 或 `/reset` — 重置会话
- `/compact` — 压缩会话上下文
- `/think` — off|minimal|low|medium|high|xhigh（GPT-5.2 + Codex 模型）
- `/verbose on|off`
- `/usage off|tokens|full`
- `/restart` — 重启 gateway（仅限所有者）
- `/activation mention|always` — 群组激活切换

## 伴侣应用

### macOS app
- Gateway 和健康的菜单栏控制
- Voice Wake + push-to-talk 覆盖层
- WebChat + 调试工具
- 通过 SSH 远程 gateway 控制

### iOS app
- 作为节点通过 Gateway WebSocket 配对
- 语音触发转发 + Canvas 界面

### Android app
- 通过设备配对作为 WS 节点配对
- Connect/Chat/Voice 标签 + Canvas、Camera、Screen capture、Android 设备命令

## 沙箱

- 默认：主会话工具在主机运行
- 群组/渠道安全：设置 `agents.defaults.sandbox.mode: "non-main"` 在 Docker 沙箱中运行非主会话
- 沙箱默认：白名单 bash/process/read/write/edit/sessions_*；黑名单 browser/canvas/nodes/cron/discord/gateway

## 渠道配置

支持 WhatsApp、Telegram、Slack、Discord、Signal、BlueBubbles、iMessage（传统）、Microsoft Teams、WeChat、WebChat 等。各渠道配置方式详见文档。

## 浏览器控制（可选）

```json
{
  "browser": {
    "enabled": true,
    "color": "#FF4500"
  }
}
```

## 文档

- 官网：https://openclaw.ai
- 文档：https://docs.openclaw.ai
- 源码：https://github.com/openclaw/openclaw
- 社区：https://discord.com/invite/clawd
- Skills：https://clawhub.com
- DeepWiki：https://deepwiki.com/openclaw/openclaw

## 贡献者

由 Peter Steinberger 和社区构建。
特别感谢 Mario Zechner（pi-mono）和 Adam Doppelt（lobster.bot）。
贡献者列表持续扩展（已超过 200+ 贡献者）。
