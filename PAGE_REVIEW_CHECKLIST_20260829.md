# 逐页审查打标清单

审查日期：2026-08-29　|　页面总数：**167**　|　JS 总行数：**35040**

## 标记说明

| 标记 | 含义 | 审查强度 |
|---|---|---|
| ✅ | 已审，未发现缺陷 | 逐行精读 |
| ⚠️ | 已审，发现问题（见备注） | 逐行精读 |
| 🔁 | 模板同质页，抽样精读 1 个 + 全量脚本比对 | 高（结构一致性已验证） |
| 🔍 | 全量自动体检通过，未逐行精读 | 中（机械检查） |

> 自动体检覆盖项：require 是否存在、跨分包引用违规、跳转目标是否存在、生命周期重复定义、setInterval 是否清理、空 catch、定时器与 onUnload 配对。

## 主包（10 个页面）

| # | 页面 | 行数 | 标记 | 发现问题 |
|---|---|---|---|---|
| 1 | `pages/index/index` | 442 | ⚠️ | P1: 自定义习惯按 habitId 计数，与 habit-manager 口径不一致<br>P2: 首页成就加载无 catch，脏数据会让成就区不显示 |
| 2 | `pages/habits/index` | 190 | 🔍 |  |
| 3 | `pages/learn/index` | 209 | 🔍 |  |
| 4 | `pages/notes/index` | 1116 | ⚠️ | P0/P1: 日历跨年月份 0 与 13<br>P1: 选中态逐条 setData 共 42 次<br>P2: thumbnail startsWith 未判空<br>P2: getTempFileURL 缺 fail 回调 |
| 5 | `pages/notes/add` | 1234 | ⚠️ | P2: 语音上传失败保留失效本地路径<br>P2: 清空图片时云端 imagePath 无法清空 |
| 6 | `pages/notes/detail` | 508 | ✅ |  |
| 7 | `pages/notes/drafts` | 183 | 🔍 |  |
| 8 | `pages/create/index` | 132 | 🔍 |  |
| 9 | `pages/achievement/index` | 87 | 🔍 |  |
| 10 | `pages/parent/index` | 266 | 🔍 |  |

## packageLearn（106 个页面）

| # | 页面 | 行数 | 标记 | 发现问题 |
|---|---|---|---|---|
| 11 | `packageLearn/pages/cards/index` | 151 | ✅ |  |
| 12 | `packageLearn/pages/cards/quiz/index` | 81 | ⚠️ | P1: 空题库无兜底，questions[0] 为 undefined |
| 13 | `packageLearn/pages/cards/list/index` | 81 | 🔍 |  |
| 14 | `packageLearn/pages/poems/index` | 141 | 🔍 |  |
| 15 | `packageLearn/pages/poems/list/index` | 80 | 🔍 |  |
| 16 | `packageLearn/pages/poems/quiz/index` | 71 | 🔍 |  |
| 17 | `packageLearn/pages/numbers/index` | 258 | 🔍 |  |
| 18 | `packageLearn/pages/numbers/list/index` | 79 | 🔍 |  |
| 19 | `packageLearn/pages/english/index` | 273 | 🔍 |  |
| 20 | `packageLearn/pages/english/list/index` | 130 | 🔍 |  |
| 21 | `packageLearn/pages/english/quiz/index` | 71 | 🔍 |  |
| 22 | `packageLearn/pages/math/index` | 47 | ⚠️ | P1-32 漏取3个模块进度 |  |
| 23 | `packageLearn/pages/math/formulas/index` | 99 | 🔁 | 学科列表页模板（37 个）：已校验 dataKey / learnKey / 详情页路径三者对齐 |
| 24 | `packageLearn/pages/math/concepts/index` | 81 | 🔁 | 学科列表页模板（37 个）：已校验 dataKey / learnKey / 详情页路径三者对齐 |
| 25 | `packageLearn/pages/math/practice/index` | 151 | 🔁 | 学科列表页模板（37 个）：已校验 dataKey / learnKey / 详情页路径三者对齐 |
| 26 | `packageLearn/pages/math/problems/index` | 37 | 🔁 | 学科列表页模板（37 个）：已校验 dataKey / learnKey / 详情页路径三者对齐 |
| 27 | `packageLearn/pages/math/geometry/index` | 39 | 🔁 | 学科列表页模板（37 个）：已校验 dataKey / learnKey / 详情页路径三者对齐 |
| 28 | `packageLearn/pages/math/olympiad/index` | 37 | 🔁 | 学科列表页模板（37 个）：已校验 dataKey / learnKey / 详情页路径三者对齐 |
| 29 | `packageLearn/pages/chinese/index` | 38 | 🔍 |  |
| 30 | `packageLearn/pages/chinese/reading/index` | 37 | ✅ | 模板样板页，已精读 |
| 31 | `packageLearn/pages/chinese/writing/index` | 37 | 🔁 | 学科列表页模板（37 个）：已校验 dataKey / learnKey / 详情页路径三者对齐 |
| 32 | `packageLearn/pages/chinese/rhetoric/index` | 37 | 🔁 | 学科列表页模板（37 个）：已校验 dataKey / learnKey / 详情页路径三者对齐 |
| 33 | `packageLearn/pages/chinese/classical/index` | 37 | 🔁 | 学科列表页模板（37 个）：已校验 dataKey / learnKey / 详情页路径三者对齐 |
| 34 | `packageLearn/pages/english-ext/index` | 38 | 🔍 |  |
| 35 | `packageLearn/pages/english-ext/grammar/index` | 37 | 🔁 | 学科列表页模板（37 个）：已校验 dataKey / learnKey / 详情页路径三者对齐 |
| 36 | `packageLearn/pages/english-ext/sentences/index` | 37 | 🔁 | 学科列表页模板（37 个）：已校验 dataKey / learnKey / 详情页路径三者对齐 |
| 37 | `packageLearn/pages/english-ext/reading/index` | 37 | 🔁 | 学科列表页模板（37 个）：已校验 dataKey / learnKey / 详情页路径三者对齐 |
| 38 | `packageLearn/pages/english-ext/listening/index` | 30 | ⚠️ | P1: 缺 markAsCompleted，列表页无法标记完成 |
| 39 | `packageLearn/pages/science/index` | 46 | ⚠️ | P1-31 进度显示[object Object] |  |
| 40 | `packageLearn/pages/science/experiments/index` | 37 | 🔁 | 学科列表页模板（37 个）：已校验 dataKey / learnKey / 详情页路径三者对齐 |
| 41 | `packageLearn/pages/science/physics/index` | 37 | 🔁 | 学科列表页模板（37 个）：已校验 dataKey / learnKey / 详情页路径三者对齐 |
| 42 | `packageLearn/pages/science/chemistry/index` | 37 | 🔁 | 学科列表页模板（37 个）：已校验 dataKey / learnKey / 详情页路径三者对齐 |
| 43 | `packageLearn/pages/science/biology/index` | 37 | 🔁 | 学科列表页模板（37 个）：已校验 dataKey / learnKey / 详情页路径三者对齐 |
| 44 | `packageLearn/pages/coding/index` | 38 | 🔍 |  |
| 45 | `packageLearn/pages/coding/thinking/index` | 37 | 🔁 | 学科列表页模板（37 个）：已校验 dataKey / learnKey / 详情页路径三者对齐 |
| 46 | `packageLearn/pages/coding/logic/index` | 37 | 🔁 | 学科列表页模板（37 个）：已校验 dataKey / learnKey / 详情页路径三者对齐 |
| 47 | `packageLearn/pages/coding/algorithm/index` | 37 | 🔁 | 学科列表页模板（37 个）：已校验 dataKey / learnKey / 详情页路径三者对齐 |
| 48 | `packageLearn/pages/coding/scratch/index` | 37 | 🔁 | 学科列表页模板（37 个）：已校验 dataKey / learnKey / 详情页路径三者对齐 |
| 49 | `packageLearn/pages/art/index` | 36 | 🔍 |  |
| 50 | `packageLearn/pages/art/music/index` | 37 | 🔁 | 学科列表页模板（37 个）：已校验 dataKey / learnKey / 详情页路径三者对齐 |
| 51 | `packageLearn/pages/art/painting/index` | 37 | 🔁 | 学科列表页模板（37 个）：已校验 dataKey / learnKey / 详情页路径三者对齐 |
| 52 | `packageLearn/pages/art/calligraphy/index` | 37 | 🔁 | 学科列表页模板（37 个）：已校验 dataKey / learnKey / 详情页路径三者对齐 |
| 53 | `packageLearn/pages/classics/index` | 43 | ⚠️ | P1-31 进度显示[object Object] |  |
| 54 | `packageLearn/pages/classics/gwd/index` | 34 | 🔍 |  |
| 55 | `packageLearn/pages/classics/poetry-rules/index` | 34 | 🔍 |  |
| 56 | `packageLearn/pages/classics/idioms/index` | 34 | 🔍 |  |
| 57 | `packageLearn/pages/classics/confucius/index` | 34 | 🔍 |  |
| 58 | `packageLearn/pages/classics/gwd/detail/index` | 127 | ⚠️ | P2: speakContent 的 item.content 无兜底（成语/论语/格律三模块读 undefined） |
| 59 | `packageLearn/pages/classics/idioms/detail/index` | 125 | 🔁 | 经典详情模板（4 个）：wxml 按各自字段单独编写，已核对字段匹配 |
| 60 | `packageLearn/pages/classics/confucius/detail/index` | 125 | 🔁 | 经典详情模板（4 个）：wxml 按各自字段单独编写，已核对字段匹配 |
| 61 | `packageLearn/pages/classics/poetry-rules/detail/index` | 125 | 🔁 | 经典详情模板（4 个）：wxml 按各自字段单独编写，已核对字段匹配 |
| 62 | `packageLearn/pages/speaking/index` | 36 | 🔍 |  |
| 63 | `packageLearn/pages/speaking/scenarios/index` | 37 | 🔁 | 学科列表页模板（37 个）：已校验 dataKey / learnKey / 详情页路径三者对齐 |
| 64 | `packageLearn/pages/speaking/practice/index` | 41 | 🔁 | 学科列表页模板（37 个）：已校验 dataKey / learnKey / 详情页路径三者对齐 |
| 65 | `packageLearn/pages/speaking/speech/index` | 37 | 🔁 | 学科列表页模板（37 个）：已校验 dataKey / learnKey / 详情页路径三者对齐 |
| 66 | `packageLearn/pages/social/index` | 36 | 🔍 |  |
| 67 | `packageLearn/pages/social/geography/index` | 37 | 🔁 | 学科列表页模板（37 个）：已校验 dataKey / learnKey / 详情页路径三者对齐 |
| 68 | `packageLearn/pages/social/history/index` | 37 | 🔁 | 学科列表页模板（37 个）：已校验 dataKey / learnKey / 详情页路径三者对齐 |
| 69 | `packageLearn/pages/social/politics/index` | 37 | 🔁 | 学科列表页模板（37 个）：已校验 dataKey / learnKey / 详情页路径三者对齐 |
| 70 | `packageLearn/pages/sports/index` | 36 | 🔍 |  |
| 71 | `packageLearn/pages/sports/knowledge/index` | 37 | 🔁 | 学科列表页模板（37 个）：已校验 dataKey / learnKey / 详情页路径三者对齐 |
| 72 | `packageLearn/pages/sports/health/index` | 37 | 🔁 | 学科列表页模板（37 个）：已校验 dataKey / learnKey / 详情页路径三者对齐 |
| 73 | `packageLearn/pages/sports/skills/index` | 37 | 🔁 | 学科列表页模板（37 个）：已校验 dataKey / learnKey / 详情页路径三者对齐 |
| 74 | `packageLearn/pages/life/index` | 36 | 🔍 |  |
| 75 | `packageLearn/pages/life/safety/index` | 37 | 🔁 | 学科列表页模板（37 个）：已校验 dataKey / learnKey / 详情页路径三者对齐 |
| 76 | `packageLearn/pages/life/mental/index` | 37 | 🔁 | 学科列表页模板（37 个）：已校验 dataKey / learnKey / 详情页路径三者对齐 |
| 77 | `packageLearn/pages/life/skills/index` | 37 | 🔁 | 学科列表页模板（37 个）：已校验 dataKey / learnKey / 详情页路径三者对齐 |
| 78 | `packageLearn/pages/stats/index` | 95 | 🔍 |  |
| 79 | `packageLearn/pages/history/index` | 77 | 🔍 |  |
| 80 | `packageLearn/pages/math/formulas/detail/index` | 128 | 🔁 | 详情模板（37 个）：已校验 _module 与 normalizeDetailItem 模块名一致 |
| 81 | `packageLearn/pages/math/concepts/detail/index` | 128 | 🔁 | 详情模板（37 个）：已校验 _module 与 normalizeDetailItem 模块名一致 |
| 82 | `packageLearn/pages/math/practice/detail/index` | 128 | 🔁 | 详情模板（37 个）：已校验 _module 与 normalizeDetailItem 模块名一致 |
| 83 | `packageLearn/pages/math/problems/detail/index` | 128 | 🔁 | 详情模板（37 个）：已校验 _module 与 normalizeDetailItem 模块名一致 |
| 84 | `packageLearn/pages/math/geometry/detail/index` | 128 | 🔁 | 详情模板（37 个）：已校验 _module 与 normalizeDetailItem 模块名一致 |
| 85 | `packageLearn/pages/math/olympiad/detail/index` | 128 | 🔁 | 详情模板（37 个）：已校验 _module 与 normalizeDetailItem 模块名一致 |
| 86 | `packageLearn/pages/chinese/reading/detail/index` | 128 | ⚠️ | P2: 无 normalize 兜底时 speakContent 依赖 title/content |
| 87 | `packageLearn/pages/chinese/writing/detail/index` | 128 | 🔁 | 详情模板（37 个）：已校验 _module 与 normalizeDetailItem 模块名一致 |
| 88 | `packageLearn/pages/chinese/rhetoric/detail/index` | 128 | 🔁 | 详情模板（37 个）：已校验 _module 与 normalizeDetailItem 模块名一致 |
| 89 | `packageLearn/pages/chinese/classical/detail/index` | 128 | 🔁 | 详情模板（37 个）：已校验 _module 与 normalizeDetailItem 模块名一致 |
| 90 | `packageLearn/pages/science/experiments/detail/index` | 128 | 🔁 | 详情模板（37 个）：已校验 _module 与 normalizeDetailItem 模块名一致 |
| 91 | `packageLearn/pages/science/physics/detail/index` | 128 | 🔁 | 详情模板（37 个）：已校验 _module 与 normalizeDetailItem 模块名一致 |
| 92 | `packageLearn/pages/science/chemistry/detail/index` | 128 | 🔁 | 详情模板（37 个）：已校验 _module 与 normalizeDetailItem 模块名一致 |
| 93 | `packageLearn/pages/science/biology/detail/index` | 128 | 🔁 | 详情模板（37 个）：已校验 _module 与 normalizeDetailItem 模块名一致 |
| 94 | `packageLearn/pages/coding/thinking/detail/index` | 128 | 🔁 | 详情模板（37 个）：已校验 _module 与 normalizeDetailItem 模块名一致 |
| 95 | `packageLearn/pages/coding/logic/detail/index` | 128 | 🔁 | 详情模板（37 个）：已校验 _module 与 normalizeDetailItem 模块名一致 |
| 96 | `packageLearn/pages/coding/algorithm/detail/index` | 128 | 🔁 | 详情模板（37 个）：已校验 _module 与 normalizeDetailItem 模块名一致 |
| 97 | `packageLearn/pages/coding/scratch/detail/index` | 128 | 🔁 | 详情模板（37 个）：已校验 _module 与 normalizeDetailItem 模块名一致 |
| 98 | `packageLearn/pages/english-ext/grammar/detail/index` | 128 | 🔁 | 详情模板（37 个）：已校验 _module 与 normalizeDetailItem 模块名一致 |
| 99 | `packageLearn/pages/english-ext/sentences/detail/index` | 128 | 🔁 | 详情模板（37 个）：已校验 _module 与 normalizeDetailItem 模块名一致 |
| 100 | `packageLearn/pages/english-ext/reading/detail/index` | 128 | 🔁 | 详情模板（37 个）：已校验 _module 与 normalizeDetailItem 模块名一致 |
| 101 | `packageLearn/pages/english-ext/listening/detail/index` | 128 | 🔁 | 详情模板（37 个）：已校验 _module 与 normalizeDetailItem 模块名一致 |
| 102 | `packageLearn/pages/art/music/detail/index` | 128 | 🔁 | 详情模板（37 个）：已校验 _module 与 normalizeDetailItem 模块名一致 |
| 103 | `packageLearn/pages/art/painting/detail/index` | 128 | 🔁 | 详情模板（37 个）：已校验 _module 与 normalizeDetailItem 模块名一致 |
| 104 | `packageLearn/pages/art/calligraphy/detail/index` | 128 | 🔁 | 详情模板（37 个）：已校验 _module 与 normalizeDetailItem 模块名一致 |
| 105 | `packageLearn/pages/social/geography/detail/index` | 128 | 🔁 | 详情模板（37 个）：已校验 _module 与 normalizeDetailItem 模块名一致 |
| 106 | `packageLearn/pages/social/history/detail/index` | 128 | 🔁 | 详情模板（37 个）：已校验 _module 与 normalizeDetailItem 模块名一致 |
| 107 | `packageLearn/pages/social/politics/detail/index` | 128 | 🔁 | 详情模板（37 个）：已校验 _module 与 normalizeDetailItem 模块名一致 |
| 108 | `packageLearn/pages/speaking/scenarios/detail/index` | 128 | 🔁 | 详情模板（37 个）：已校验 _module 与 normalizeDetailItem 模块名一致 |
| 109 | `packageLearn/pages/speaking/practice/detail/index` | 128 | 🔁 | 详情模板（37 个）：已校验 _module 与 normalizeDetailItem 模块名一致 |
| 110 | `packageLearn/pages/speaking/speech/detail/index` | 128 | 🔁 | 详情模板（37 个）：已校验 _module 与 normalizeDetailItem 模块名一致 |
| 111 | `packageLearn/pages/sports/knowledge/detail/index` | 128 | 🔁 | 详情模板（37 个）：已校验 _module 与 normalizeDetailItem 模块名一致 |
| 112 | `packageLearn/pages/sports/health/detail/index` | 128 | 🔁 | 详情模板（37 个）：已校验 _module 与 normalizeDetailItem 模块名一致 |
| 113 | `packageLearn/pages/sports/skills/detail/index` | 128 | 🔁 | 详情模板（37 个）：已校验 _module 与 normalizeDetailItem 模块名一致 |
| 114 | `packageLearn/pages/life/safety/detail/index` | 128 | 🔁 | 详情模板（37 个）：已校验 _module 与 normalizeDetailItem 模块名一致 |
| 115 | `packageLearn/pages/life/mental/detail/index` | 128 | 🔁 | 详情模板（37 个）：已校验 _module 与 normalizeDetailItem 模块名一致 |
| 116 | `packageLearn/pages/life/skills/detail/index` | 128 | 🔁 | 详情模板（37 个）：已校验 _module 与 normalizeDetailItem 模块名一致 |

## packageCreate（40 个页面）

| # | 页面 | 行数 | 标记 | 发现问题 |
|---|---|---|---|---|
| 117 | `packageCreate/pages/create/draw/index` | 32 | 🔍 |  |
| 118 | `packageCreate/pages/create/draw/draw` | 1020 | 🔍 |  |
| 119 | `packageCreate/pages/create/draw/templates/templates` | 48 | 🔍 |  |
| 120 | `packageCreate/pages/create/draw/gallery/gallery` | 482 | 🔍 |  |
| 121 | `packageCreate/pages/create/stall/index` | 296 | 🔍 |  |
| 122 | `packageCreate/pages/create/stall/inventory/inventory` | 77 | 🔍 |  |
| 123 | `packageCreate/pages/create/stall/add-product/add-product` | 145 | 🔍 |  |
| 124 | `packageCreate/pages/create/stall/sale/sale` | 459 | 🔍 |  |
| 125 | `packageCreate/pages/create/stall/history/history` | 533 | 🔍 |  |
| 126 | `packageCreate/pages/create/stall/stats/stats` | 996 | 🔍 |  |
| 127 | `packageCreate/pages/create/stall/price-board/price-board` | 163 | 🔍 |  |
| 128 | `packageCreate/pages/create/stall/change-calc/change-calc` | 98 | 🔍 |  |
| 129 | `packageCreate/pages/create/stall/pricing-helper/pricing-helper` | 83 | 🔍 |  |
| 130 | `packageCreate/pages/create/stall/restock-list/restock-list` | 206 | 🔍 |  |
| 131 | `packageCreate/pages/create/stall/business-diary/business-diary` | 139 | 🔍 |  |
| 132 | `packageCreate/pages/create/rps/index` | 78 | 🔍 |  |
| 133 | `packageCreate/pages/create/rps/classic/index` | 573 | 🔍 |  |
| 134 | `packageCreate/pages/create/rps/challenge/index` | 254 | 🔍 |  |
| 135 | `packageCreate/pages/create/rps/story/index` | 421 | 🔍 |  |
| 136 | `packageCreate/pages/create/rps/tournament/index` | 336 | 🔍 |  |
| 137 | `packageCreate/pages/create/dice/index` | 73 | 🔍 |  |
| 138 | `packageCreate/pages/create/dice/compare/index` | 348 | 🔍 |  |
| 139 | `packageCreate/pages/create/dice/collection/index` | 39 | 🔍 |  |
| 140 | `packageCreate/pages/create/dice/mission/index` | 126 | 🔍 |  |
| 141 | `packageCreate/pages/create/dice/slots/index` | 271 | 🔍 |  |
| 142 | `packageCreate/pages/create/dice/flight/index` | 1138 | 🔍 |  |
| 143 | `packageCreate/pages/create/ai-chat/index` | 2707 | 🔍 |  |
| 144 | `packageCreate/pages/create/ai-settings/index` | 943 | 🔍 |  |
| 145 | `packageCreate/pages/create/tetris/index` | 44 | 🔍 |  |
| 146 | `packageCreate/pages/create/tetris/classic/index` | 875 | 🔍 |  |
| 147 | `packageCreate/pages/create/tetris/adventure/index` | 613 | 🔍 |  |
| 148 | `packageCreate/pages/create/tetris/puzzle/index` | 552 | 🔍 |  |
| 149 | `packageCreate/pages/create/book/index` | 210 | 🔍 |  |
| 150 | `packageCreate/pages/create/book/detail/detail` | 222 | 🔍 |  |
| 151 | `packageCreate/pages/create/book/add-entry/add-entry` | 334 | 🔍 |  |
| 152 | `packageCreate/pages/create/book/stats/stats` | 489 | 🔍 |  |
| 153 | `packageCreate/pages/create/book/categories/categories` | 145 | 🔍 |  |
| 154 | `packageCreate/pages/create/book/share/share` | 148 | 🔍 |  |
| 155 | `packageCreate/pages/create/book/export/export` | 152 | 🔍 |  |
| 156 | `packageCreate/pages/create/book/settings/settings` | 247 | 🔍 |  |

## packageHabits（7 个页面）

| # | 页面 | 行数 | 标记 | 发现问题 |
|---|---|---|---|---|
| 157 | `packageHabits/pages/habits/detail` | 856 | 🔍 |  |
| 158 | `packageHabits/pages/habits/add` | 63 | 🔍 |  |
| 159 | `packageHabits/pages/habits/checkin/checkin` | 431 | ⚠️ | P1: 草稿 key 用 habitType 未含 habitId，自定义习惯互相串草稿 |
| 160 | `packageHabits/pages/habits/habit-stats/habit-stats` | 279 | 🔍 |  |
| 161 | `packageHabits/pages/habits/brushing/brushing` | 669 | ⚠️ | P1-29 打卡无防重入可重复; P1-30 多记录时改错记录; P2-18 补拍给1分; P2-19 onShow竞态 |  |
| 162 | `packageHabits/pages/habits/brushing-timer/brushing-timer` | 1712 | ⚠️ | P1: 提前结束与自然结束奖励相同<br>P1: onDoneBrushing 无防重入，连点产生重复记录 |
| 163 | `packageHabits/pages/habits/brushing-stats/brushing-stats` | 480 | 🔍 |  |

## packageFamily（4 个页面）

| # | 页面 | 行数 | 标记 | 发现问题 |
|---|---|---|---|---|
| 164 | `packageFamily/pages/family/role-select/role-select` | 119 | 🔍 |  |
| 165 | `packageFamily/pages/family/create/create` | 220 | 🔍 |  |
| 166 | `packageFamily/pages/family/join/join` | 81 | ⚠️ | P0: role 由客户端自报，选「爸爸」即获 admin |
| 167 | `packageFamily/pages/family/settings/settings` | 668 | 🔍 |  |

## 审查强度统计

- 逐行精读：13 个（其中发现问题 10 个）
- 模板群（抽样精读 + 全量比对）：74 个
- 自动体检（未逐行精读）：80 个
- 合计：167 / 167
