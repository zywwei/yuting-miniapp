# yuting-miniapp 全量代码审查报告

**审查日期**：2026-08-29
**审查范围**：`miniprogram/` 全部业务源码（排除 `node_modules` / `miniprogram_npm` / 第三方库）
**审查方式**：逐文件人工阅读 + 脚本化全量校验（事件绑定、路径配置、词表数据）

---

## 一、审查概况

| 项目 | 数量 |
|---|---|
| 业务源码文件（js/wxml/wxss/json） | 约 920 个 |
| 逐行阅读的 .js 文件 | 60+ 个（核心层、云函数、笔记、首页、识字、刷牙、习惯、测验引擎） |
| 脚本全量校验的 WXML | 195 个 |
| 路径配置校验（app.json / 页面 json / tabBar / 组件引用） | 全部通过，0 问题 |
| 识字词表数据校验 | 1358 字全部通过，0 问题 |
| **发现问题总数** | **44 条**（P0：2，P1：27，P2：15） |

> **复核说明（重要）**：初稿曾判定 4 条 P0，经两轮独立复核 + 人工回读源码后**下调 2 条**：
> - 「AI 配置测试接口无限流」→ **P2-15**（实际存在 5 次/60 秒限流，且用调用者自带 key）
> - 「笔记置顶功能失效」→ **P1-27**（数据实际已保存，仅抛异常 + Toast 不显示，非功能失效）
>
> 另：保留的 P0-1 经 git 历史核查后**精确化了影响范围**（存量数据与新数据表现不同，见该条目）。
> 审查过程详见文末第七节。

### 数据校验结论（已通过，非缺陷）

- **识字词表**：L1(394) / L2(430) / L3(336) / L4(198) 共 1358 字，**无双字词混入**（业务规则符合），**无 id 重复**，**无字重复**，`pinyin` / `meaning` / `level` 字段全部齐全且 level 归类正确。
- **成就数据**：80 个成就，`maxProgress` 全部定义，无除零风险。
- **页面与组件路径**：`app.json` 主包页面、全部分包页面、tabBar 的 `pagePath`/`iconPath`、`usingComponents` 引用的组件文件 —— **全部存在，0 缺失**。
- **WXML 事件绑定**：195 个 WXML 中仅 1 处处理函数缺失（见 P1-24）。
- **定时器清理**：全项目 20 处 `setInterval` 均有对应 `clearInterval`。
- **敏感信息**：未发现硬编码 API Key、secret、IP 直连。

---

## 二、P0 严重缺陷（必须立即修复）

### P0-1 点赞与评论功能对新数据 100% 失效（含影响范围精确界定）

**文件**：`miniprogram/cloudfunctions/interaction/index.js:68, 110, 143`
**根因**：云函数用 `db.collection(name).doc(targetId).get()` 按文档 `_id` 查询，但客户端传入的是**业务 id**（如笔记 id），两者不一致。

证据链：
1. `cloud.js:1243-1265` 上传笔记时 `uploadData` **不含 `_id` 字段**；
2. `record/index.js:232` `const id = record._id` 为 `undefined` → 走第 286 行 `db.add({data: record})`，**云端 `_id` 由数据库随机生成**，业务 id 存在 `id` 字段里；
3. 客户端 `pages/notes/detail.wxml:104` 传 `targetId="{{noteId}}"`（业务 id）；
4. `interaction/index.js:68` `doc(业务id)` 查不到 → 抛错 → `return { code: -3, msg: '记录不存在' }`。

**影响范围（经 git 历史核查后精确化，各集合表现不同）**：

关键分界点是 commit `40f35a0`（**2026-06-19 17:51**），该提交把客户端直连数据库改为走云函数，同时去掉了 `_id`：

| 集合 | 该时间点**之前**创建的数据 | 该时间点**之后**创建的数据 |
|---|---|---|
| `notes` | ✅ 可用（旧代码第 406 行 `_id: note.id`） | ❌ 失效 |
| `drawings` | ✅ 可用（旧代码第 48 行 `_id: drawing.id`） | ❌ 失效 |
| `brushingRecords` | ✅ 可用（旧代码第 146 行 `_id: record.id`） | ❌ 失效 |
| `habitRecords` | ❌ **失效**（旧代码第 715 行 add 就**不带** `_id`，全历史都随机） | ❌ 失效 |

> 注：另一类集合 `stallProducts` / `stallSales` / `accountBooks` / `bookEntries` 至今仍带 `_id`（`cloud.js:2993`、`createUploader` 第 1737 行），不受影响 —— 但它们**本来就不在** `interaction` 的 `COLLECTION_MAP` 映射表里，即从未支持点赞评论。
>
> 结论：`interaction` 能操作的 4 个集合中，3 个的新数据 + 1 个的全量数据失效。**对于持续产生的新数据，点赞与评论等同于不可用。**

**两种失败表现不同，注意区分**：
- **点赞**：`toggleLike` / `applyLike` 的 `doc().get()` 抛异常 → 返回 `-3`；客户端 `like-bar.js:94` 只在 `code === 0` 时更新，业务失败既不提示也不重试，表现为**点了没反应**。
- **评论**：更隐蔽 —— `addComment:143` 的目标存在性校验先失败，根本写不进 `comments` 集合；而 `getComments`（第 223-241 行）是按 `targetId` **字段**查询的，不报错，永远返回空数组 → 界面只表现为**「评论一直是 0」**，不弹任何错误。

**修复**：`interaction` 云函数改为 `record/index.js` 中 `updateRecord` 同款双查找 —— 先 `doc(id)`，失败后 `where({ id, familyId })` 查询。

---

### P0-2 受邀者可自报角色直接获得管理员权限（权限提升）

**文件**：`miniprogram/cloudfunctions/family/index.js:186-187`
**代码**：
```js
const permissions = (role === 'father' || role === 'mother') ? ['admin'] : ['editor']
```
**问题**：`role` 完全由客户端传入。任何人拿到邀请码，自称「爸爸」即成为 admin，可移除/禁用其他成员（`removeMember` / `disableMember` 只保护创建者）。

**这不是"客户端可伪造"的理论漏洞，而是产品 UI 流程本身就开放了自报角色**：
- `packageFamily/pages/family/role-select/role-select.js:4-11` 提供 8 个角色选项，包含「爸爸」「妈妈」
- `join.js:14` `role: options.role || 'other'`，第 40/53 行直接透传给云函数
- 用户拿到邀请码 → 选「爸爸」→ 提交，即成为管理员，**无需任何技术手段**

**影响**：家庭管理员权限可被任意受邀者获取。复核确认服务端**无任何削弱条件** —— `removeMember` / `disableMember` / `enableMember` / `addChild` 均只校验 `permissions` 含 `admin`，因此自报「爸爸」者可移除、禁用除创建者外的**全部**成员（`isFamilyCreator` 只保护创建者一人）。

> 注：代码注释（第 548-551 行）已承认此问题，但仅用「保护创建者」做了缓解，未根治。

**修复**：受邀加入一律给 `['editor']`，admin 必须由现有 admin 显式授权（新增 `grantAdmin` 接口）。

---

## 三、P1 重要缺陷

### 【同步与数据一致性】

**P1-1 通用图片上传误触发「画作 LRU 清理」，导致已同步画作被静默删除**
`cloud.js:747`（刷牙）、`cloud.js:2573`（习惯打卡）、`cloud.js:1783`（通用上传器 `createUploaderWithImage`）调用 `util.saveImageToPersistent(path)` 时**未传 prefix**，取默认值 `'drawing'`。而 `util.js:172` 的判定是 `if (prefix === 'drawing')` 才执行画作 LRU 淘汰。
**影响**：刷一次牙、打一次卡就会触发画作清理逻辑；已同步画作超过 50 张时会被批量删除并移除记录。

**P1-2 `mergeAndHealV2` 缺少墓碑清除逻辑**
`cloud.js:1500-1507` 在云端删除成功后**没有调用 `removeTombstoneByKey`**（对比 `mergeAndHeal` 第 1431-1437 行有）。
**影响**：墓碑保留 30 天，期间每个 fetch 周期都重复发起同一个删除请求（正是 `mergeAndHeal` 注释中标注要避免的 C7 问题）。

**P1-3 上传笔记时 `images` 数组 filter 导致索引错位**
`cloud.js:1250-1252`：部分图片上传失败后，用 `filter` 剔除失败项再上传云端，云端数组被压缩；而本地 `record.images` 保留原位。
**影响**：本地与云端图片数组错位、数量不符，下次 `fetchNotes` 合并且云端覆盖本地后会丢图或错图。
**对比**：`updateBrushingRecord`（第 994 行）用 `cloudImages.push(img)` 占位保留索引，处理正确 —— 两处口径不一致。

**P1-4 `getSingleton` 把所有异常伪装成「云端无数据」**
`record/index.js:663-674` 的 `catch` 一律 `return { code: 0, data: null }`。网络抖动、权限错误都会被当成「云端没有这份单例」。
**影响**：客户端误判后，下一次 upload 会用本地旧数据覆盖云端新数据（数据回滚）。
**修复**：区分「文档不存在」与「查询失败」，后者应返回非 0 业务码。

**P1-5 习惯/刷牙记录上传不校验云端返回码即出队**
`cloud.js:2634-2638`（习惯）、`cloud.js:818-821`（刷牙）：`await callFunction(...)` 后直接 `syncQueue.dequeue()` + `synced = true`，**未校验 `res.result.code`**。
**影响**：云端返回 -4（内容过长）等业务失败时，队列项被清除且标记为已同步，自愈逻辑（只补传 `!synced`）也不会重传 → **该记录永久丢失**。

**P1-6 未选中孩子时写入的记录云端永久查不回**
`record/index.js:169` `childId: data.childId || ''`。若写入时 `childId` 为空（如切换家庭后的空窗期，见 `app.js:230` 注释），云端记录 `childId=''`；之后 `listRecords` 用 `where.childId = 当前孩子` 查询 → **永远查不到**，而本地数据已迁移到 `key_<childId>`。

**P1-7 `syncQueue` 的 failed 列表无容量上限且无异常保护**
`sync-queue.js:126-130` `appendToFailed` 中 `saveFailed(failed)` 无 `try/catch`；第 243-256 行 `failedItems.forEach(appendToFailed)` 若抛异常，会导致其后的 `saveQueue(remaining)` **不执行**，本轮成功项无法出队。

---

### 【统计口径错误】

**P1-8 两个模块的「周起始日」不一致**
- `brushing-utils.js:80`：`(now.getDay() + 6) % 7` → **周一**为周起始
- `habit-manager.js:122`：`now.getDay()` → **周日**为周起始

**影响**：刷牙周完成率与习惯周完成率口径不同，同一天两个百分比对不上。

**P1-9 周完成率用固定的 7 天做分母，把未来日期算作未完成**
`brushing-utils.js:89-101` 与 `habit-manager.js:126-138` 均遍历 7 天（含本周尚未到来的日期）。
**影响**：周一即使早晚都刷完，周完成率最高也只有 **14%**（1/7），只有周日才可能达到 100%。统计数字严重失真。
**修复**：分母改为「本周已过天数」。

**P1-10 自定义习惯共用 `type: 'custom'`，打卡数据互相串号**
`habit-manager.js:145` 新建习惯固定 `type: 'custom'`；而 `getTodayHabits`（第 43 行）按 `r.type === habit.type` 统计。
**影响**：添加两个自定义习惯（如「练琴」「跳绳」）后，给「练琴」打卡会同时让「跳绳」的完成数 +1。
> 注：`pages/index/index.js:305` 与 `checkin.js:142-148` 已按 `habitId` 精确隔离（P1-7 修复），但 `habit-manager.js` 与 `achievements.js:42` 仍是旧口径 —— **首页与习惯页显示不一致**。

**P1-11 成就「早起鸟 / 夜猫子」不限定今日**
`achievements.js:45-52`：`records.some(r => r.time && r.time < '07:00')`，遍历**全部历史记录**。
**影响**：历史上任意一天 7 点前打过卡，该成就即刻永久达成，与「今日早起」的语义不符。

**P1-12 `achievements.js` 里用刷牙的 streak 函数统计习惯连续天数**
`achievements.js:34` 调用 `util.calcBrushingStreak()`。而 `calcBrushingStreak`（brushing-utils.js）在「今天没打卡」时仍返回 ≥1，`calcStreak`（habit-manager.js:100-113）则今天没打卡直接归零。
**影响**：同一份数据，成就页与习惯统计页的连续天数不一致。

---

### 【崩溃与健壮性】

**P1-13 故事进度 / 角色数据缺字段兜底，脏数据直接崩溃**
`util.js:43` `progress.enemyCurrentHp[enemyId]`、`util.js:66` `progress.defeatedEnemies.indexOf(...)`、`util.js:130` `avatar.exp += exp` —— 三处都是「取到旧对象就用」，未做字段合并。
**影响**：存储中若存在早期版本写入的局部对象（缺 `enemyCurrentHp` / `defeatedEnemies` / `exp`），直接 `TypeError` 崩溃（刷牙故事、角色升级全挂）。
**修复**：`getStoryProgress` / `getAvatarData` 应做默认值深合并（`Object.assign({}, defaults, stored)`）。

**P1-14 `addAvatarExp` 的 while 循环在 `expToNext === 0` 时死循环**
`util.js:134-149`：`while (avatar.exp >= avatar.expToNext)` 且 `expToNext = Math.floor(expToNext * 1.5)`。若脏数据导致 `expToNext = 0`，`0 * 1.5 = 0` → **无限循环，小程序卡死**。

**P1-15 评论接口无权限过滤，可读取私有笔记的评论**
`interaction/index.js:223-241` `getComments` 仅按 `familyId + targetType + targetId` 查询，**未校验该目标对当前成员是否可见**。
**影响**：若某条笔记是 `private`（仅创建者可见），其他成员虽看不到笔记，但只要拿到 `targetId` 就能通过 `getComments` 读到其评论内容。

**P1-16 笔记日历跨年时月份变成 0 和 13**
`pages/notes/index.js:591` `year + '-' + (month - 1) + '-' + day`（1 月时 month-1 = **0**）；第 631 行 `month + 1`（12 月时 = **13**）。
**影响**：1 月/12 月日历的上月、下月补位格子日期非法；点击这些格子时 `parseInt(parts[1])` 得到 0 或 13，过滤不出任何笔记。

**P1-17 日历选中态逐一 setData，单次点击触发 42 次视图通信**
`pages/notes/index.js:718-725` 在 for 循环内逐项 `this.setData({['calendarDays[i].selected']: ...})`。
**修复**：构造一个 updates 对象后一次性 setData。

---

### 【游戏与交互逻辑】

**P1-18 刷牙「提前结束」与自然结束获得完全相同的奖励**
`brushing-timer.js:1408-1421`：`completeTimer()` 中无条件调用 `util.defeatEnemy()` 推进章节、击败敌人。而 `finishEarly()`（第 1215 行）允许只刷 1 个区域就结算。
**影响**：刷 1 个区（约 20 秒）点「提前结束」，与刷满 2 分钟一样击败敌人、推进章节、获得满血战报。**游戏激励体系失效**。

**P1-19 「完成刷牙」按钮无防重入，连点产生重复记录**
`brushing-timer.js:1425-1429`：`if (!this._recordSaved) { await saveBrushingRecord(); this._recordSaved = true }`。`await` 期间 `_recordSaved` 仍为 false。
**影响**：快速连点两次 → 写入两条刷牙记录 → 统计、连续天数全部虚增。

**P1-20 习惯打卡草稿按 `habitType` 存取，自定义习惯互相串草稿**
`checkin.js:63 / 82 / 85` 使用 `wx.getStorageSync('checkinDraft_' + habitType)`，而打卡数据本身已按 `habitId` 隔离（第 142-148 行）。
**影响**：所有自定义习惯（`type` 均为 `'custom'`）共用 `checkinDraft_custom`。在习惯 A 填一半返回，打开习惯 B 会读到 A 的草稿，且保存/放弃时会误删。

**P1-21 习惯打卡图片上传无重复防护**
`cloud.js:2582-2584` `localRecords.unshift(fullRecord)` 直接入数组（对比 `uploadBrushingRecord` 第 759-766 行有 `findIndex` 去重）。连点打卡会产生重复记录。

**P1-22 测验抽题用随机重试，题库小时会少出题**
`quiz-engine.js:168-178`：内层 `for (t = 0; t < usable.length && !card; t++)` 随机抽样直到抽到未用过的卡片。题库 5 条时取第 5 题的失败概率约 33%。
**影响**：出卷题目数少于设定的 `count`（如要 10 题只出 8 题）。
**修复**：先洗牌再顺序取，O(1) 保证。

**P1-23 测验页面对空题库无兜底**
`quiz-engine.js:165` 题库 < 4 条时返回空卷 `questions: []`，而 `pages/cards/quiz/index.js:32` 直接取 `quiz.questions[0]`（undefined）。
**影响**：页面渲染 undefined，白屏或报错。

**P1-24 `toggleThinkingLoading` 事件处理函数不存在**
`packageCreate/pages/create/ai-chat/index.wxml:240` 绑定 `bindtap="toggleThinkingLoading"`，但 `index.js` 中**无此函数**（全量脚本校验确认，195 个 WXML 中唯一一处）。
**影响**：点击无响应，控制台报「Component does not have a method」警告。

---

### 【云函数其他缺陷】

**P1-25 `updateRecord` 的字段级权限配置形同虚设（逻辑死代码）**
`record/index.js:325` 调用 `canEdit(member, record, collection)` —— **未传第 4 个参数 `field`**。而 `canEdit`（第 89-112 行）在 `field` 为空时会跳过字段级判断，直接 `return record.createdBy === member._id`。
**影响**：非创建者在此处就被拒（-2），永远走不到第 333-338 行的逐字段校验。因此 `FIELD_PERMISSIONS` 中配置的 `habitRecords.editable = ['note','score','images']`（允许他人编辑）**完全不生效**。

**P1-26 `addChild` 的 childId 用 `Date.now()` 生成，可能冲突**
`family/index.js:99` 与 `family/index.js:468` 均为 `'c_' + Date.now()`，且**无唯一性校验**。
**影响**：同一毫秒内创建两个孩子 → 相同 childId → 按 childId 隔离的全部数据（学习进度、习惯、刷牙、游戏）串号。
**修复**：加随机后缀 + 创建前查重。

**P1-27 笔记置顶每次点击都抛未捕获 TypeError，成功提示不显示**
`pages/notes/index.js:927` 对 `noteManager.updateNote()` 调用 `.catch()`，但 `utils/note-manager.js:60` 的 `updateNote` 是**普通同步函数**（无 `async`），返回笔记对象或 `null` → 必然抛 `TypeError: ....catch is not a function`。

**注意：这是"报错 + 无反馈"，不是"功能失效"**（初稿误判为 P0，已下调）。执行顺序是：
1. `childStorage.set('notes', notes)` 本地写入 ✅ 已生效
2. `this.loadNotes()` 列表刷新 ✅ 已生效
3. `updateNote()` 内部再次本地写入 + 发起 `cloud.updateNoteInCloud()` 云端同步 ✅ 已生效
4. `.catch()` 在**返回之后**才执行 → 抛异常

**真实后果**：置顶数据本地与云端都已正确保存，但每次点击都抛一条未捕获异常，且 `wx.showToast({ title: '已置顶' })` 不执行 → **用户点了没任何反馈，容易重复点击**。
**修复**：删掉 `.catch()`，或给 `updateNote` 加 `async`（注意会影响 `add.js:1168` 的调用）。

**~~P1-28 两个学科列表页缺「标记完成」功能~~ → 已降级为 P2-20（初判有误）**

> **修正说明**：初判为"英语听力、数学练习两个页面缺 `markAsCompleted` 方法"。进一步核查 WXML 后发现 —— **37 个学科列表页的 WXML 全部只有 `bindtap="goDetail"` 一个事件，没有任何页面存在「标记完成」按钮**。因此其余 35 个页面 JS 里的 `markAsCompleted` 方法**从未被 WXML 调用，是未接线的死代码**。
>
> 真实结论：所有学科列表页都不具备标记已学功能（用户只能进详情页标记），`english-listening` / `math-practice` 只是连这段死代码都没有。**属死代码 + 待确认产品设计，非功能缺陷，降级为 P2-20。**

---

## 五之二、第二阶段：全页面穷举审查（167 个页面）

应要求对 `app.json` 注册的全部 **167 个页面**做逐页打标（清单见 `PAGE_REVIEW_CHECKLIST_20260829.md`），覆盖 **35040 行 JS**。

### 5.1 全量自动体检结果

对 167 页统一执行机械检查，结果**整体健康**：

| 检查项 | 结果 |
|---|---|
| `require` 目标文件是否存在 | ✅ 全部存在 |
| **跨分包引用违规** | ✅ 0 处（分包未互相引用，符合小程序限制） |
| 跳转目标（`navigateTo`/`redirectTo`/`switchTab`/`reLaunch`）是否存在 | ✅ 全部存在 |
| 生命周期方法重复定义 | ✅ 0 处 |
| `setInterval` 是否有 `clearInterval` | ✅ 20 处全部配对 |
| 定时器与 `onUnload` 未配对 | ⚠️ 15 处（均为短延时 `setTimeout`，其中仅 2 处为 3000ms） |
| 空 `catch` 块 | ⚠️ 6 处（`notes/index` x2、`notes/add` x1、`brushing-stats` x1、`family/settings` x2） |
| callback 风格云调用缺 `fail` 回调 | ⚠️ 1 处（`pages/notes/index` 的 `getTempFileURL`） |

### 5.2 模板同质页群的结构比对

`packageLearn` 的 106 个页面中，**74 个是模板生成**，已用脚本全量比对：

- **37 个学科列表页**：校验 `listAdapter.loadList(dataKey)`、`markAsLearned(learnKey)`、详情页跳转路径三者对齐 → **全部一致**，仅发现 P1-28 的两页功能遗漏。
- **37 个标准详情页**（128 行模板）：校验第 17 行 `this._module` 与第 42 行 `normalizeDetailItem()` 的模块名 → **全部一致，0 处复制遗漏**。
- **4 个国学经典详情页**：详见 P2-16。

> 说明：这类页面若人工逐个读会重复消耗，采用「精读 1 个样板 + 脚本比对全部关键值」，对"复制模板改漏一处"这类风险的实际检出率高于逐个泛读。

### 5.3 本阶段新增缺陷

**P2-16 国学经典详情页朗读功能读出 undefined（200 条数据受影响）**
`packageLearn/pages/classics/{gwd,idioms,confucius,poetry-rules}/detail/index.js` 第 95 行统一为：
```js
var text = item.title + '。' + item.content
```
但四个模块的数据字段名各不相同，且 `classics-data.js` 的 `loadModuleData`（第 45-49 行）**只追加 `learned` 字段，不做字段名归一**（对比 `modulesData` 走 `normalizeDetailItem` 有归一）：

| 模块 | 数据实际字段 | `title` | `content` | 朗读结果 |
|---|---|---|---|---|
| 古文观止（60 条） | title/source/content/meaning | ✓ | ✓ | 正常 |
| **成语故事（80 条）** | idiom/pinyin/meaning/story | ✗ | ✗ | `undefined。undefined` |
| **论语孟子（80 条）** | source/quote/meaning/lesson | ✗ | ✗ | `undefined。undefined` |
| **诗词格律（40 条）** | title/structure/example/rules | ✓ | ✗ | `五言绝句。undefined` |

**注意：页面显示不受影响** —— 四个 WXML 是按各自数据的真实字段名单独编写的（成语绑 `item.idiom`、论语绑 `item.quote`），已逐一对齐核实。问题只出在朗读与学习记录标题：
- 朗读：上述 200 条中 160 条读出 `undefined`
- 学习记录：`markAsLearned(module, id, item.title)` 对成语/论语传 undefined，但 `classics-data.js:100` 有 `title: title || id` 兜底，故记录不会损坏，只是学习历史里显示成 id 而非成语名

**P2-17 笔记缩略图加载失败静默无提示**
`pages/notes/index.js` 的 `_convertCloudUrls`（第 442-465 行）调用 `wx.cloud.getTempFileURL` 只配了 `success`，**无 `fail`** —— 网络异常时缩略图不显示且无任何提示（全量扫描中唯一一处）。

### 5.4 覆盖强度说明（如实标注）

| 强度 | 页面数 | 说明 |
|---|---|---|
| 逐行精读 | 13 | 核心链路页面，逐行读完 |
| 模板群（精读样板 + 全量比对） | 74 | 结构一致性已用脚本全量验证 |
| **自动体检（未逐行精读）** | **80** | 仅通过机械检查，逻辑缺陷可能漏检 |

未逐行精读的 80 页主要是：`packageCreate` 的游戏页（猜拳/骰子/俄罗斯方块/飞行棋/摆摊/记账本）、`packageLearn` 的各学科首页、主包 `habits`/`learn`/`create`/`achievement`/`parent`、`packageHabits` 的 `detail`/`brushing`/`brushing-stats`、`packageFamily` 的 `create`/`settings`/`role-select`。

> 这 80 页的机械检查（路径、引用、定时器、生命周期）已全部通过，但**业务逻辑层面的缺陷需要逐页精读才能发现**。如需继续，建议按模块分批推进。

---

## 六、第三阶段：逐行精读（进行中）

按用户要求改为逐行精读，逐页推进并实时打标。

### 6.1 `packageHabits/pages/habits/brushing/brushing.js`（669 行，已逐行读完）

**P1-29 刷牙手动打卡可产生同日同时段重复记录**
第 385 行用 `existingRecords.find(r => r.date === today && r.timeOfDay === modalTime)` 查重，但：
1. 查重依赖 `await cloud.fetchBrushingRecords(today)`，云端未及时同步时查不到 → 放行；
2. `confirmScore` **无防重入锁**，快速连点两次会在两次云端查询返回前各写一条。
而同一文件 `loadRecords` 的 `pickLatest`（第 267-273 行）注释明确写着「"重新刷牙"可能产生同日同时段多条，取最新一条」—— 说明系统**允许**同日多记录，此处查重形同虚设。
**修复**：`confirmScore` 加 `_submitting` 锁（同 `notes/add.js:1068` 的做法）。

**P1-30 同日多记录时，加/删照片会更新到错误的记录**
`addPhoto`（第 483 行）与 `deletePhoto`（第 538 行）都调 `cloud.updateBrushingRecord(timeOfDay, ...)`，而该函数按 `find(r => r.date === today && r.timeOfDay === timeOfDay)` 取**第一条**命中（`cloud.js:960-965`）。
但页面 `loadRecords` 用 `pickLatest` 展示的是**最新的那一条**。当用户"重新刷牙"产生多条后，加照片会改到最早那条，界面上看起来"照片没加上"。

**P2-18 「补拍照片」默认给 1 分，拉低平均分**
第 494 行：无记录时补拍照片会新建记录并硬编码 `score: 1`（最低分）。而 `getBrushingStats` 的 `avgScore` 是全量记录均值 → 补拍越多平均分越低。建议标记为「补拍」不计入评分，或继承 score 为空。

**P2-19 `onShow` 未 await `applyEditedPhoto`，存在竞态**
第 66-70 行：`await this.loadRecords()` → `this.applyEditedPhoto()`（**未 await**，其本身是 async 且末尾也会调 `loadRecords`）→ `this.loadStoryProgress()`。三者执行顺序不保证，从画画编辑器返回时可能读到旧数据。

**业务口径确认（已核对一致）**：早晚判定统一为 `hour >= 14 ? 'evening' : 'morning'`（第 83 行与第 150 行一致），即**中午 12 点刷牙记为「早上」**。若业务上希望午间归为晚上，需同时改这两处。

### 6.3 学科首页进度显示：两个 `getModuleProgress` 返回类型不同，模板混用（已全量核查 11 个学科）

**根因**：项目里有两个同名函数，**返回值类型完全不同**：
- `learn-data.js:212` `getModuleProgress(module)` → 返回**数字**（`Object.keys(progress[module]||{}).length`）
- `modules-data.js:217` / `classics-data.js:116` `getModuleProgress(module)` → 返回**对象** `{ learned, total, percent }`

而 11 个学科首页的 WXML 模板**统一**写作：
```xml
{{progress[item.id] || 0}}/{{item.count}}
<view style="width: {{item.count > 0 ? (progress[item.id] || 0) / item.count * 100 : 0}}%">
```
即**按数字使用**。全量核查结果：

| 学科 | 取值函数 | 返回 | 结果 |
|---|---|---|---|
| math / chinese / english-ext / coding / art / speaking / social / sports / life（9 个） | `learnData` | 数字 | ✅ 正常 |
| **science**（4 个模块） | `modulesData` | 对象 | ❌ 显示 `[object Object]/146`，进度条 `width: NaN%` |
| **classics**（4 个模块） | `classicsData` | 对象 | ❌ 显示 `[object Object]/60`，进度条 `width: NaN%` |

> 讽刺的是 `science/index.js:29-30` 的注释已经写明「modulesData 入参是连字符键，与 learnData 按驼峰存储键取值不同，混用会导致进度恒为 0」—— **注释只警告了入参格式，没发现返回类型才是真正的坑**，该页因此踩中。

**P1-31 科学、国学经典两个学科首页的进度条显示异常**
影响 8 个模块入口。修复二选一：改用 `learnData.getModuleProgress`（需确认存储键对齐），或 WXML 改为 `{{progress[item.id].learned || 0}}`。

**P1-32 数学首页漏取 3 个模块的进度**
`math/index.js:33-37` 的 `loadProgress` 只取了 `formulas` / `concepts` / `practice` 三项，而页面有 **6 个模块**，缺 `problems`（应用题）、`geometry`（几何证明）、`olympiad`（奥数竞赛）→ 这三个入口的进度恒显示 `0/N`，进度条恒为 0%。
（其余 10 个学科的模块数与取进度数已用脚本逐一核对，均匹配。）

### 6.4 已排除的误判（记录备查）

| 初判 | 核实结果 |
|---|---|
| `cloud.isCloudReady` 未导出，编辑照片永远不同步 | ❌ 误判。cloud.js:3375 已导出 `isCloudReady: isCloudReady`，调用正常 |
| classics 四模块详情页数据全空（P0） | ❌ 误判。四个 WXML 按各自字段单独编写，显示正常，仅朗读与记录标题受影响 |
| `getModelPrices` 漏 await | ❌ 误判。同步函数，无需 await |
| `ai-settings` 6 处云调用未 await | ❌ 误判。callback 风格（`success:` 回调），非 Promise |

---

## 四、P2 隐患与体验问题

| 编号 | 位置 | 问题 |
|---|---|---|
| P2-1 | `cloud.js:386` | 画作上传用 `tempFilePath` 而非已持久化的 `savedPath`，上传成功后再把本地 `imagePath` 覆盖为 `cloud://`，导致**离线时画作无法本地展示** |
| P2-2 | `cloud.js:505` + `577` | `selfHealDrawings` 的异步回写与 `fetchDrawings` 第 511 行的 `setData` 存在竞态，可能覆盖期间新增的画作 |
| P2-3 | `cloud.js:216` | 语音文件用 `saveImageToPersistent(voice, 'note')`，但实际落盘文件名后缀是 `.png` |
| P2-4 | `pages/notes/add.js:1116` | 语音上传失败时回退本地临时路径，云端 `sanitizeMediaFields` 会删除该字段 → **语音在本地是失效链接、在云端为空** |
| P2-5 | `pages/notes/add.js:1175` | 清空图片时 `imagePath: ''` 被云端 `sanitizeMediaFields` 删除字段 → **云端保留旧图，跨设备不同步**（需显式 `_.remove()` 或允许空串） |
| P2-6 | `components/like-bar/like-bar.js:94` | 云函数返回业务失败码（非 0）时既不提示也不入队，**静默失败**；仅网络异常才走 catch 入队 |
| P2-7 | `family/index.js:174` | `inviteCodeExpireAt` 字段缺失时 `new Date(undefined)` 为 Invalid Date，比较结果为 false → **邀请码永久有效** |
| P2-8 | `family/index.js:697` | `updateChildAvatar` 只校验「是否家庭成员」，**不校验 admin**，`childId` 也不校验归属 → 任意成员可改任意孩子头像 |
| P2-9 | `family/index.js:741` | `leaveFamily` 禁止管理员退出，但系统**没有提供转让管理员 / 解散家庭接口** → 管理员被永久锁死 |
| P2-10 | `pages/notes/index.js:321` | `note.images[0].startsWith(...)` 未判断元素是否为字符串，脏数据会抛 TypeError |
| P2-11 | `achievements.js:109` | `sale.items.length` 未判空（同期 `dice-utils` / `rps-utils` / `slots` 都有 `total === 0` 保护）→ 脏订单数据会崩溃 |
| P2-12 | `achievements.js:403` | 合并成就仅用 `length` 变化判断，云端解锁时间更早但数量相同时**不回写**，「保留最早解锁时间」策略失效 |
| P2-13 | `packageLearn/pages/numbers/index.js:242` | `Math.round((score / total) * 100)` 未处理 `total === 0` → 显示 `NaN%` |
| P2-14 | `utils/util.js:231` | `deleteBrushingRecord` 只删本地、不同步云端，**且全项目无调用方**（`brushing-stats.js:461` 走的是 `cloud.removeBrushingRecord`）→ 死代码 + 危险 API 暴露 |
| P2-15 | `cloudfunctions/ai-chat/index.js:441-461` | `testConfig` 缺 `isAdmin` 校验（对照 `saveConfig:378` 有校验），也**不在** `DAILY_QUOTA`（第 169-173 行）内。**危害有限，已从 P0 下调**：① 第 107 行的 `checkRateLimit` 在 switch 之前全局生效，第 243 行配了 `testConfig: 5次/60秒`（按 OPENID 维度）；② 用的是调用者自传的 `event.apiKey`，**不读家庭库存的付费密钥**，费用记在调用者自己账上；③ `callAIModel` 走 `MODEL_DEFAULTS` 白名单、baseUrl 硬编码、消息固定为「你好」，无法 SSRF 或构造任意请求。实质影响仅限非管理员可借云函数出口 IP 探测自有 key 有效性，及失败时回显 provider 原文（第 456 行）。建议补齐 `isAdmin` + `DAILY_QUOTA` 条目，属纵深防御 |

---

## 五、修复优先级建议

**第一批（阻断发布）**：P0-1、P0-2
**第二批（功能正确性）**：P1-1 ~ P1-12（数据一致性与统计口径）
**第三批（稳定性）**：P1-13 ~ P1-17（崩溃与健壮性）
**第四批（游戏与交互）**：P1-18 ~ P1-27
**第五批（体验打磨）**：P2 全部

---

## 七、审查过程备注（结论可信度）

本次审查对**全部初始 4 条 P0** 做了两轮独立复核（子代理复审 + 人工回读源码），两轮共修正 3 处判断：

| 结论 | 第一轮复核 | 第二轮复核（找反证） |
|---|---|---|
| `testConfig` 无限流 | ❌ **误判，下调 P2-15** | — |
| 点赞评论失效 | ✅ 成立，补充「评论表现为一直是 0」 | ⚠️ **影响范围需精确化**：`git show 7b7f3ee` 证实 2026-06-19 17:51（`40f35a0`）之前旧代码客户端直连写库且带 `_id`，故 **notes/drawings/brushingRecords 的存量数据仍可用**；而 habitRecords 旧代码就不带 `_id`，**全历史失效**。已改写该条目 |
| 置顶崩溃 | ✅ 确认 `updateNote` 无 async | ⚠️ **严重性高估，下调 P1-27**：`.catch()` 在 `updateNote` 返回**之后**执行，此前本地写入、列表刷新、云端同步**均已完成**。真实后果是抛异常 + Toast 不显示，不是数据没保存 |
| 自报角色得 admin | — | ✅ **成立且比初判更严重**：非"客户端伪造"，而是 `role-select` 页面正常 UI 就把「爸爸」「妈妈」开放给用户自选；服务端无任何削弱条件，可移除/禁用除创建者外全部成员 |

**同时排除的误报**：复核中曾提出 `getModelPrices` 在 switch 中未 `await`（`ai-chat/index.js:139`），经核实该函数是**同步函数**（第 1264 行无 async，直接返回价格表对象），不 await 是正确的，**非缺陷**。

### 关于子代理的可靠性

本轮共使用 5 个子代理（2 次失败、3 次成功）：
- **失败**：首次并行派发 2 个，均报 `Empty stream: upstream gateway sent only placeholder chunks without any model output (chunks=1~2, bytes=760)` —— 网关侧瞬时故障，模型零输出，与 prompt 内容无关（内容问题会导致错误答案，不会导致零输出）。后续改为串行派发全部成功。
- **价值**：3 个复核子代理中，1 个纠正了我的高估（testConfig），2 个补充了细节，1 个找到了 git 历史反证；同时产出 1 条误报（getModelPrices）。
- **结论**：子代理适合"带着怀疑独立复核已形成的结论"，**不适合开放式探索**；产出必须逐条回读源码验证，双向纠错。

---

## 六、关于本次审查覆盖度的说明

以下部分**未逐行覆盖**，如需要可继续深挖：
- `packageCreate/pages/create/` 下的 20+ 个游戏页面（猜拳、骰子、俄罗斯方块、飞行棋、摆摊、记账本等）—— 仅做了模式扫描与关键函数抽查
- `packageLearn/pages/` 下除 `cards/` 外的 15 个学科页面（古诗、数字、英语、数学、科学等）—— 仅审查了共用的 `quiz-engine.js` / `learn-progress.js` / `cards-data.js`
- `packageHabits/pages/habits/` 的 `detail.js`（855 行）、`brushing.js`（668 行）、`brushing-stats.js`（479 行）
- `packageFamily/` 全部页面
- 所有 `.wxml` / `.wxss` 的视觉与布局一致性
