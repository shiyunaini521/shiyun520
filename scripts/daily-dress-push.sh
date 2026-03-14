#!/bin/bash
# 每晚22:00 GMT+8 推送次日穿搭指南
# 通过 openclaw sessions_send 触发主 agent 生成并发送

export PATH="/root/.nvm/versions/node/v22.22.0/bin:$PATH"

TOMORROW=$(TZ=Asia/Shanghai date -d "+1 day" +%Y-%m-%d)

# 发送指令给主 agent session
openclaw sessions send \
  --session "agent:main:feishu:direct:ou_7ac2b2838e17ea892231597a9019291c" \
  --message "现在是每晚10点定时推送时间。请为诗韵生成明天（${TOMORROW}）的穿搭指南并发送到飞书。按照 memory/dress-color-rule.md 的模板，查天气、算吉色、查黄历，然后用 message 工具发送。" \
  2>&1 | tee /tmp/dress-push-$(date +%Y%m%d).log
