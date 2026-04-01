# OpenClaw 多智能体路由

> 来源: https://docs.openclaw.ai/zh-CN/concepts/multi-agent
> 抓取时间: 2026-03-31

## 概述

目标：多个*隔离的*智能体（独立的工作区 + `agentDir` + 会话），加上多个渠道账户（例如两个 WhatsApp）在一个运行的 Gateway 网关中。入站消息通过绑定路由到智能体。

## 什么是"一个智能体"？

一个 **智能体** 是完全独立作用域的大脑，拥有：
- **工作区**（文件、AGENTS.md/SOUL.md/USER.md、本地笔记、人设规则）
- **状态目录**（`agentDir`）用于认证配置文件、模型注册表和每智能体配置
- **会话存储**（聊天历史 + 路由状态）位于 `~/.openclaw/agents/<agentId>/sessions`

认证配置文件是 **每智能体独立的**：
```
~/.openclaw/agents/<agentId>/agent/auth-profiles.json
```
主智能体凭证不会自动共享。切勿在智能体之间重用 agentDir（会导致认证/会话冲突）。如果想共享凭证，请将 `auth-profiles.json` 复制到另一个智能体的 `agentDir`。

Skills 通过每个工作区的 `skills/` 文件夹实现每智能体独立，共享的 Skills 可从 `~/.openclaw/skills` 获取。

Gateway 网关可以托管一个智能体（默认）或多个智能体并行。

**工作区注意事项：** 每个智能体的工作区是默认 cwd，而不是硬性沙箱。相对路径在工作区内解析，但绝对路径可以访问主机的其他位置，除非启用了沙箱隔离。

## 路径映射

- 配置：`~/.openclaw/openclaw.json`（或 `OPENCLAW_CONFIG_PATH`）
- 状态目录：`~/.openclaw`（或 `OPENCLAW_STATE_DIR`）
- 工作区：`~/.openclaw/workspace`（或 `~/.openclaw/workspace-<agentId>`）
- 智能体目录：`~/.openclaw/agents/<agentId>/agent`（或 `agents.list[].agentDir`）
- 会话：`~/.openclaw/agents/<agentId>/sessions`

## 单智能体模式（默认）

- `agentId` 默认为 `main`
- 会话键为 `agent:main:<mainKey>`
- 工作区默认为 `~/.openclaw/workspace`（或设置 `OPENCLAW_PROFILE` 时为 `~/.openclaw/workspace-<profile>`）
- 状态默认为 `~/.openclaw/agents/main/agent`

## 智能体助手

使用向导添加新的隔离智能体：
```bash
openclaw agents add work
openclaw agents list --bindings
```

## 多智能体模式

每个 `agentId` 是完全隔离的人格：
- 不同的电话号码/账户（每渠道 accountId）
- 不同的人格（每智能体工作区文件）
- 独立的认证 + 会话

这让多个人共享一个 Gateway 网关服务器，同时保持他们的 AI"大脑"和数据隔离。

## 一个 WhatsApp 号码，多个人（私信分割）

可以将不同的 WhatsApp 私信路由到不同的智能体，同时保持一个 WhatsApp 账户。使用 `peer.kind: "dm"` 匹配发送者 E.164（如 `+15551234567`）。回复仍然来自同一个 WhatsApp 号码（无每智能体发送者身份）。

重要细节：直接聊天折叠到智能体的主会话键，因此真正的隔离需要每人一个智能体。

```json5
{
  agents: {
    list: [
      { id: "alex", workspace: "~/.openclaw/workspace-alex" },
      { id: "mia", workspace: "~/.openclaw/workspace-mia" },
    ],
  },
  bindings: [
    { agentId: "alex", match: { channel: "whatsapp", peer: { kind: "dm", id: "+15551230001" } } },
    { agentId: "mia", match: { channel: "whatsapp", peer: { kind: "dm", id: "+15551230002" } } },
  ],
  channels: {
    whatsapp: {
      dmPolicy: "allowlist",
      allowFrom: ["+15551230001", "+15551230002"],
    },
  },
}
```

注意事项：
- 私信访问控制是每 WhatsApp 账户全局的（配对/允许列表），而不是每智能体
- 对于共享群组，将群组绑定到一个智能体或使用广播群组

## 路由规则（优先级从高到低）

1. `peer` 匹配（精确私信/群组/频道 id）
2. `guildId`（Discord）
3. `teamId`（Slack）
4. 渠道的 `accountId` 匹配
5. 渠道级匹配（`accountId: "*"`）
6. 回退到默认智能体（`agents.list[].default`，否则列表中的第一个条目，默认：`main`）

## 多账户/电话号码

支持多账户的渠道（如 WhatsApp）使用 `accountId` 识别每个登录。每个 `accountId` 可路由到不同智能体。

## 概念

- `agentId`：一个"大脑"（工作区、每智能体认证、每智能体会话存储）
- `accountId`：一个渠道账户实例（如 WhatsApp 账户 "personal" vs "biz"）
- `binding`：通过 (channel, accountId, peer) 以及可选的 guild/team id 将入站消息路由到 agentId
- 直接聊天折叠到 `agent:<agentId>:<mainKey>`（每智能体"主"；`session.mainKey`）

## 配置示例

### 两个 WhatsApp → 两个智能体
```json5
{
  agents: {
    list: [
      { id: "home", default: true, name: "Home", workspace: "~/.openclaw/workspace-home", agentDir: "~/.openclaw/agents/home/agent" },
      { id: "work", name: "Work", workspace: "~/.openclaw/workspace-work", agentDir: "~/.openclaw/agents/work/agent" },
    ],
  },
  bindings: [
    { agentId: "home", match: { channel: "whatsapp", accountId: "personal" } },
    { agentId: "work", match: { channel: "whatsapp", accountId: "biz" } },
    { agentId: "work", match: { channel: "whatsapp", accountId: "personal", peer: { kind: "group", id: "1203630...@g.us" } } },
  ],
  tools: {
    agentToAgent: { enabled: false, allow: ["home", "work"] },
  },
  channels: {
    whatsapp: {
      accounts: { personal: {}, biz: {} },
    },
  },
}
```

### WhatsApp 日常 + Telegram 深度工作
```json5
{
  agents: {
    list: [
      { id: "chat", name: "Everyday", workspace: "~/.openclaw/workspace-chat", model: "anthropic/claude-sonnet-4-5" },
      { id: "opus", name: "Deep Work", workspace: "~/.openclaw/workspace-opus", model: "anthropic/claude-opus-4-5" },
    ],
  },
  bindings: [
    { agentId: "chat", match: { channel: "whatsapp" } },
    { agentId: "opus", match: { channel: "telegram" } },
  ],
}
```

### 同一渠道，一个对等方到 Opus
```json5
{
  bindings: [
    { agentId: "opus", match: { channel: "whatsapp", peer: { kind: "dm", id: "+15551234567" } } },
    { agentId: "chat", match: { channel: "whatsapp" } },
  ],
}
```

对等方绑定始终获胜，因此将它们放在渠道级规则之上。

### 家庭群组智能体（沙箱 + 工具限制）
```json5
{
  agents: {
    list: [{
      id: "family",
      workspace: "~/.openclaw/workspace-family",
      identity: { name: "Family Bot" },
      groupChat: { mentionPatterns: ["@family", "@familybot", "@Family Bot"] },
      sandbox: { mode: "all", scope: "agent" },
      tools: {
        allow: ["exec", "read", "sessions_list", "sessions_history", "sessions_send", "sessions_spawn", "session_status"],
        deny: ["write", "edit", "apply_patch", "browser", "canvas", "nodes", "cron"],
      },
    }],
  },
  bindings: [{
    agentId: "family",
    match: { channel: "whatsapp", peer: { kind: "group", id: "120363999999999999@g.us" } },
  }],
}
```

注意事项：
- 工具允许/拒绝列表是工具，不是 Skills。如果 skill 需要运行二进制文件，请确保 `exec` 被允许且二进制文件存在于沙箱中
- 对于更严格的限制，设置 `agents.list[].groupChat.mentionPatterns` 并为渠道保持群组允许列表启用

## 每智能体沙箱和工具配置（v2026.1.6+）

每个智能体可以有自己的沙箱和工具限制：

```json5
{
  agents: {
    list: [
      {
        id: "personal",
        workspace: "~/.openclaw/workspace-personal",
        sandbox: { mode: "off" },  // 个人智能体无沙箱
      },
      {
        id: "family",
        workspace: "~/.openclaw/workspace-family",
        sandbox: {
          mode: "all",
          scope: "agent",
          docker: {
            setupCommand: "apt-get update && apt-get install -y git curl",
          },
        },
        tools: {
          allow: ["read"],
          deny: ["exec", "write", "edit", "apply_patch"],
        },
      },
    ],
  },
}
```

注意：
- `setupCommand` 位于 `sandbox.docker` 下，在容器创建时运行一次
- 当解析的 scope 为 "shared" 时，每智能体 `sandbox.docker.*` 覆盖会被忽略
- `tools.elevated` 是全局的且基于发送者，不能按智能体配置
- 如果需要每智能体边界，使用 `agents.list[].tools` 拒绝 `exec`
- 对于群组定向，使用 `agents.list[].groupChat.mentionPatterns` 使 @提及清晰地映射到目标智能体

参见多智能体沙箱和工具了解详细示例。
