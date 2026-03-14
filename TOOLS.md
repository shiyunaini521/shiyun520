# TOOLS.md - 虾宝的环境笔记

## 穿搭推送
- 脚本: /root/.openclaw/workspace/scripts/gen-dress-guide.sh
- cron ID: a5d3e46a-4042-4bee-aeb1-09cb9fbe6d32
- 模式: announce（飞书投递）

## Gateway
- systemd: ~/.config/systemd/user/openclaw-gateway.service
- 改配置后: systemctl --user daemon-reload && systemctl --user restart openclaw-gateway

## 渠道
- 飞书: 文字消息，暂不支持图片直发
