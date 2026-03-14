#!/bin/bash
# 生成明日穿搭指南 -> /tmp/dress-guide-tomorrow.txt
export TZ=Asia/Shanghai

T_YEAR=$(date -d "+1 day" +%Y)
T_MONTH=$(date -d "+1 day" +%-m)
T_DAY=$(date -d "+1 day" +%-d)
T_WEEKDAY_NUM=$(date -d "+1 day" +%u)
declare -a WEEKDAYS=("" "星期一" "星期二" "星期三" "星期四" "星期五" "星期六" "星期日")
WEEKDAY_CN=${WEEKDAYS[$T_WEEKDAY_NUM]}

# 获取天气
WEATHER_JSON=$(curl -s "https://api.open-meteo.com/v1/forecast?latitude=23.02&longitude=113.12&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weathercode&timezone=Asia/Shanghai&forecast_days=2")

# 下载黄历
curl -sk "https://www.laohuangli.net/$T_YEAR/$T_YEAR-$T_MONTH-$T_DAY.html" > /tmp/_hl.html 2>/dev/null

# Python 处理所有逻辑
export T_YEAR T_MONTH T_DAY WEEKDAY_CN
python3 - "$WEATHER_JSON" << 'PYEOF'
import json, re, random, os, sys
from datetime import date

T_YEAR = int(os.environ['T_YEAR'])
T_MONTH = int(os.environ['T_MONTH'])
T_DAY = int(os.environ['T_DAY'])
WEEKDAY_CN = os.environ['WEEKDAY_CN']
w = json.loads(sys.argv[1])

temp_max = w['daily']['temperature_2m_max'][1]
temp_min = w['daily']['temperature_2m_min'][1]
precip = w['daily']['precipitation_probability_max'][1]
wcode = w['daily']['weathercode'][1]

codes = {0:'晴',1:'大部晴朗',2:'多云',3:'阴天',45:'雾',48:'雾凇',51:'小毛毛雨',53:'毛毛雨',55:'大毛毛雨',61:'小雨',63:'中雨',65:'大雨',71:'小雪',73:'中雪',75:'大雪',80:'小阵雨',81:'中阵雨',82:'大阵雨',95:'雷暴'}
weather_desc = codes.get(wcode, '多云')

if temp_max >= 30: dress = '轻薄透气，注意防晒'
elif temp_max >= 25: dress = '薄长袖或T恤即可，舒适为主'
elif temp_max >= 20:
    dress = '早晚微凉，建议薄外套或开衫，白天单层长袖' if temp_min < 15 else '薄外套或卫衣，舒适温度'
elif temp_max >= 15: dress = '外套+长裤，注意保暖'
elif temp_max >= 10: dress = '厚外套或大衣，注意防寒'
else: dress = '羽绒服或厚棉服，做好保暖'
if precip > 50: dress += '，记得带伞'

# 五行吉色
cycle = ['金','土','水','水','土','木','木','土','火','火','土','金']
diff = (date(T_YEAR, T_MONTH, T_DAY) - date(2026, 2, 16)).days
wx = cycle[diff % 12]
cm = {
    '金': ('黑色、深灰色、蓝色系','白色、银色、杏色、乳白色系','青色、绿色、翠色、浅绿色系'),
    '土': ('白色、银色、杏色、乳白色系','黄色、咖色、棕色、卡其褐色系','黑色、深灰色、蓝色系'),
    '水': ('青色、绿色、翠色、浅绿色系','黑色、深灰色、蓝色系','红色、粉色、橙色、紫色、花色系'),
    '木': ('红色、粉色、橙色、紫色、花色系','青色、绿色、翠色、浅绿色系','黄色、咖色、棕色、卡其褐色系'),
    '火': ('黄色、咖色、棕色、卡其、褐色系','红色、粉色、橙色、紫色、花色系','白色、银色、杏色、乳白色系'),
}
daji, ciji, buyi = cm[wx]

# 黄历解析
with open('/tmp/_hl.html', 'r', errors='ignore') as f:
    html = f.read()

# 农历
nl_m = re.search(r'农历[^<]*?(正月|二月|三月|四月|五月|六月|七月|八月|九月|十月|冬月|腊月)\s*(初[一二三四五六七八九十]+|十[一二三四五六七八九]+|二十[一二三四五六七八九]*|三十|廿[一二三四五六七八九])', html)
nongli = (nl_m.group(1) + nl_m.group(2)) if nl_m else '未知'

# 建除
jc_area = html[html.find('十二神'):html.find('十二神')+300] if '十二神' in html else ''
jc_m = re.search(r'(建|除|满|平|定|执|破|危|成|收|开|闭)', jc_area)
jianchu = jc_m.group() + '日' if jc_m else ''

# 宜忌
clean = re.sub(r'<[^>]+>', '\n', html)
lines = [l.strip() for l in clean.split('\n') if l.strip()]
yi, ji, special, mode = [], [], '', None
for l in lines:
    if l == '宜' or '所宜' in l: mode = 'yi'; continue
    if l == '忌' or '所忌' in l: mode = 'ji'; continue
    if any(k in l for k in ['彭祖','吉神','凶神','胎神']): break
    if '日值' in l and '大事勿用' in l:
        special = re.sub(r'[【】]', '', l); continue
    if mode == 'yi' and 1 < len(l) <= 6 and l[0] != '【': yi.append(l)
    elif mode == 'ji' and 1 < len(l) <= 6 and l[0] != '【': ji.append(l)

# 冲煞
cs = re.search(r'冲\([^)]+\)\S{1,3}', html)
sha = re.search(r'煞[东南西北]', html)
chongsha = re.sub(r'<[^>]*>?', '', cs.group()).strip() if cs else ''
if sha: chongsha = chongsha + ' ' + sha.group()

quotes = [
    '春风不急，花自会开。做好今天的事，明天自然可期',
    '每一个平凡的日子，都值得被认真对待',
    '你比想象中更有力量，加油',
    '慢慢来，比较快。稳稳走，比较远',
    '今天也要做一个温暖的人呀',
    '生活不会辜负每一个努力的人',
    '保持微笑，好运自然来',
    '把每一天都当作一个小小的新开始',
    '你的努力，时间都看得见',
    '心若向阳，处处皆是温暖',
    '不急不躁，稳中求进',
    '愿你所行皆坦途，所遇皆温柔',
]

sp = f'\n⚠️ {special}' if special else ''
jc_part = f'（{jianchu}）' if jianchu else ''

output = f"""🌅 明日穿搭指南

📅 {T_YEAR}年{T_MONTH}月{T_DAY}日 {WEEKDAY_CN}
🏮 农历{nongli}

━━━━━━━━━━━━━━

🌤 天气（佛山）
温度：{temp_min}~{temp_max}°C，{weather_desc}
降水概率：{precip}%
👗 {dress}

━━━━━━━━━━━━━━

🎨 明日穿衣吉色（{wx}日）

✅ 大吉：{daji}
→ 办事易成，易招贵人

🟡 次吉：{ciji}
→ 有利于商务沟通、合作

🚫 不宜：{buyi}
→ 办事效率差，易徒劳无功

━━━━━━━━━━━━━━

📜 黄历宜忌{jc_part}

宜：{"、".join(yi[:12])}
忌：{"、".join(ji[:8])}{sp}

{chongsha}

━━━━━━━━━━━━━━

{random.choice(quotes)} 🦞"""

with open('/tmp/dress-guide-tomorrow.txt', 'w') as f:
    f.write(output)
print(output)
PYEOF
