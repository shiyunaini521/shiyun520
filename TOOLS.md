# TOOLS.md - 虾宝的环境笔记

## 穿搭推送
- 脚本: /root/.openclaw/workspace/scripts/gen-dress-guide.sh
- 已取消定时 cron（2026-03-22），需要时手动触发

## 每日热点推送
- 脚本: /root/.openclaw/workspace/scripts/gen-daily-hotspot.sh
- cron ID: 4e559436-47f8-4354-802d-8572132e0699
- 时间: 每天 07:30 GMT+8
- 内容: 全球热点5条 + 经济热点5条 + 社会热点5条 + AI科技热点5条 + 个人建议
- 模式: announce（飞书投递）

## Gateway
- systemd: ~/.config/systemd/user/openclaw-gateway.service
- 改配置后: systemctl --user daemon-reload && systemctl --user restart openclaw-gateway

## 图片生成
- 技能: ali-image-gen
- 模型: qwen-image-2.0（默认）
- API KEY: 已配置到 DASHSCOPE_API_KEY 环境变量

## 搜索（默认）
- 技能: tavily（**默认搜索工具**，优先于 web_search）
- API KEY: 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
- 已配置到环境变量 TAVILY_API_KEY
- 用法: node skills/tavily-search/scripts/search.mjs "query"
- 新闻搜索加 --topic news；深度研究加 --deep

## 渠道
- 飞书: 文字消息，暂不支持图片直发
