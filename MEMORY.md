# MEMORY.md - 虾宝的长期记忆

> 精华记忆，定期从每日日志中筛选更新。上次整理：2026-03-14

---

## 👤 诗韵
- 位置：广东省佛山市
- 时区：GMT+8
- 沟通风格：自然简洁，不要废话，真实真诚
- 问"在吗"时先回"在"，在忙加"稍等"（2026-03-01 确认）

## 📌 重要决策
- 每晚22:00 GMT+8 自动推送次日穿搭指南（天气+穿衣吉色+黄历宜忌+待办）
- 公众号写作按 memory/gongzhonghao-methodology.md 方法论来
- findyi风格：短句一行一句、情绪冲击、口语化
- ayawawa风格：女性价值框架、理性分析、数据佐证

## 🔧 技术配置
- 穿搭推送 cron job ID: a5d3e46a-4042-4bee-aeb1-09cb9fbe6d32
- 推送脚本: /root/.openclaw/workspace/scripts/gen-dress-guide.sh
- 穿衣吉色规则: memory/dress-color-rule.md
- 天气API: Open-Meteo (佛山 lat=23.02, lon=113.12)
- 黄历: laohuangli.net (curl -sk)
- 五行循环起始: 2026-02-16 = 金日
- 黄历不要加干支纪年
- cron 用 announce 模式投递到飞书

## ⚠️ 踩坑教训
- systemd service 文件 (~/.config/systemd/user/openclaw-gateway.service) 里有 OPENCLAW_GATEWAY_TOKEN 环境变量，会覆盖 openclaw.json 配置
- 改 gateway 配置后必须 daemon-reload + restart
- 重启 gateway 会断开 agent 连接，需要诗韵手动跑或等自动恢复
- isolated session 里 message 工具发送会失败，用 announce 模式代替

## 📝 待办
- [ ] 等诗韵投喂公众号写作技巧资料
- [ ] 飞书 wiki 文档权限问题未解决

## 🚫 已知限制
- 飞书目前只能发文字，不能直接发图片（可提供链接）
