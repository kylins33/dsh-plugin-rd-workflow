# 是否为 dsh-plugin-rd-workflow 引入 SQLite 长期记忆

调研日期：2026-12-22。基于插件仓库与 DSH 0.2.2-rc.3 安装核验；未改代码或 README/USAGE。

## 结论先行

**现在不需要为插件增加 SQLite 长期记忆。** 需要区分三层：

| 层 | 正确归属 | 本插件应做什么 |
| --- | --- | --- |
| (a) 原始会话/工具事件 | DSH | 复用其 JSONL 与 FTS5/可选 session-search，不另建。 |
| (b) 项目知识/决策 | 本插件 | `docs/rd/` Markdown 保持唯一事实源。 |
| (c) 检索/索引 | 分层复用 | 会话用 DSH，文档用现有 read/grep；不复制数据。 |

“给 AI Agent 做长期记忆，可能一个 SQLite 数据库就够了”是 [BestBlogs 中文转述](https://ai.lzw.me/best-blogs/article/2134928609123111301)的正文标题，[Decodo 的解释文](https://decodo.com/blog/ai-agent-memory)标题也相近；它不是 [Hatchery 原文](https://hatchery.build/blog/the-bitter-lesson-for-agent-memory)的完整主张。原文要的是不可变事件日志作事实源、FTS5/只读 SQL/agentic search 作检索，并另提 L0 热缓存、L1 索引、L2 日志的分层（未实现）。原文的对照对象是 agent 的历史经历回忆/问答，没有主张用数据库替代团队维护的项目文档。

## 文章实际主张

Hatchery（Arjun Kumar，2026-12-02，[原文](https://hatchery.build/blog/the-bitter-lesson-for-agent-memory)）让 agent 用 `sessions_list/search/read/query`（跨会话）或 `describe/search/query`（单会话）检索完整事件；写入时不抽取、不摘要。它在 DolphinBench、LongMemEval V1/V2、BEAM、Continual Learning Bench 上称原始日志达到或超过专用记忆系统，例如 DolphinBench 85.7%（$4.73）对 Graphon 84.0%（$11.84）、Mem0 70.7%（$96.21）；对最强模型，写入时生成 wiki 的“dreaming”无稳定增益。作者结论是：记忆系统应降低对不可变日志的搜索成本，把压缩推迟到查询时。SQLite 是其实现选择，不是全部主张。

## 证据与局限

- **双方都有商业立场。** Hatchery 以 RL/benchmark 环境为业务，文章末尾正为产品导流；Hindsight 回应（[原文](https://hindsight.ai/oss/blog/2026/12/07/bitter-lesson-of-the-bitter-lesson)）来自记忆系统厂商，自述“We build one of those memory systems”。两者都不是独立结论。
- **可复现，但不独立。** 代码、轨迹、打分和成本日志公开（[`clavia-labs/agent-memory-benchmarks`](https://github.com/clavia-labs/agent-memory-benchmarks)）；但实验由厂商运行，BEAM-100K/500K/1M 的提示词用 20 道 BEAM-100K 题调过，评分依赖 LLM 裁判，模型只覆盖 OpenAI 与 Anthropic 系列、未测 DeepSeek，本次检索未发现独立复现，文章也未报告时延。
- **反驳数据同样自测。** Hindsight 在同一 agent（Claude Haiku 5.5）中报告 DolphinBench 原始日志 70.3% 对 Hindsight 71.3%，基本打平；但 CL Bench 数据库迁移后原始日志下降，且随历史增长 token 成本与时延上升。MemoryTax（[arXiv:2610.29823](https://arxiv.org/abs/2610.29823)，单作者预印本，一条对话、每格一次运行）发现 Claude Opus 5.5 下编码 agent Pi 达 99%、记忆系统更像弱模型的昂贵补丁，但样本有限，不能裁决。

这些证据支持“原始日志是很强的基线，效果取决于模型和任务”，不足以支持用 SQLite 替代人工策展的项目知识。基准测的是回忆/问答，不测团队代码决策、审计与版本控制。

## 与我们插件/DSH 的关系

插件现有 39 个上游技能、11 个 `rd-*` 技能和一段 profile 级系统提示；`index.js` 只注册系统提示，`cordis.patch.yml` 只增加技能提供者与提示行，没有模型工具、网络客户端或后台进程。`docs/rd/` 是仓库内 Markdown：安装时不写文件，运行 `rd-start` 才创建；它随 Git 共享、可进入实验 worktree、按分支合并，共享记忆由 lead 维护。这些是团队级项目知识需要的属性。

DSH 0.2.2-rc.3 已经提供底层路线：`dsh-session-persistence-jsonl` 是权威的逐会话追加 JSONL 日志（默认 zstd，无删除 API）；`dsh-session-query` 统一读取和搜索会话；`dsh-session-query-sqlite` 是独立的 SQLite FTS5 派生索引，明确不修改持久化存储。可选 bundle `dsh-experimental-session-search` 在本机 Desktop 配置中关闭；启用后提供 `session_search`、`session_event_search`、`session_trace`、`session_event_trace`、`session_event_read` 五个只读工具，这五个工具没有任意 SQL 查询入口；索引首次搜索时建立、重启后重建，跨会话访问要求 cwd 完全一致，且排除当前会话。

因此，原始事件记忆应留在 DSH：它本地、可能含敏感工具输出，不宜进 Git；项目知识则必须团队共享。把两者合进同一个 SQLite 会破坏其中一种属性，把原始日志复制进 `docs/rd` 是明显重复。正确关系是**分层、关联、不复制**：DSH 负责事件与本地检索，`docs/rd` 负责策展知识与决策，文档用路径、提交、问题编号指向证据。另需注意 worktree 的 cwd 不同，DSH 搜索不会自动跨分支；随 Git 复制的 `docs/rd` 反而提供跨分支连续性。这也是插件应保留 Markdown 的独立理由。

## 是否需要加入及若加入的最小可选方案

**不加入，** 不增 SQLite 存储、schema、依赖、模型工具、守护进程或提示词。若由插件新增，它会带来工具 schema 或常驻提示、重建与失效处理以及新依赖；这与插件不新增工具、保持主会话干净和 `rd-no-detour` 最短路径约束相悖，当前也没有足以抵消这些成本的证据。

若要改善跨会话召回，最小动作只是文档指引：用户可自行启用 DSH 官方的 `@deepseek-ai/dsh-experimental-session-search`，插件不注册自己的工具。本次不修改 README/USAGE。

若未来仍要评估某个 SQLite 组件，唯一可接受的形态是 **`docs/rd` 的本地派生索引**：Markdown 仍是唯一事实源；索引放在未纳入 Git 的本地缓存，由可选脚本按内容重建；只索引文档，不索引原始会话；不新增模型工具、网络或守护进程，沿用现有 shell 调用，并优先复用 DSH 提供的工作区搜索。它仅在以下条件同时成立时才有价值：`docs/rd` 已大到 read/grep 经常漏检；有一批带已知答案的真实问题，基线会漏掉已存在条目；原型能在不引入陈旧或错误命中的前提下提高召回并减少定位轮次或 token。可用 20–30 条历史问题对照，无显著收益即放弃；条件不成立就不做。

## 决策边界/后续观察指标

改变“不加入”结论需要：① 无利益冲突的独立复现在代码/团队决策任务和 DeepSeek 等模型上证明原始日志显著优于策展文档，并解决跨成员共享与敏感信息合规；② 实际使用出现可复核的重复漏检——事后确认存在某个 FEAT、问题记录或禁止项，但开工时 read/grep 没找到——或 `docs/rd` 规模成为明显瓶颈；③ DSH 上游不再提供所需会话检索，或开始提供工作区文档搜索，届时优先集成或指引，不自建。

建议记录：每任务“已有记忆漏检”次数、定位记忆消耗的轮次/token、`docs/rd` 规模与陈旧记录数、DSH 可选包的可用性与采用情况。**厂商排行榜更新本身不应触发插件决策**；只有独立证据或真实漏检上升才值得重新立项。

## 来源

**网络来源**
- [Hatchery 原文（Arjun Kumar，2026-12-02）](https://hatchery.build/blog/the-bitter-lesson-for-agent-memory)；[Hatchery 首页](https://hatchery.build/)（自述做 RL environments/benchmark，团队页列有作者 Arjun Kumar）。
- [Hindsight 回应（2026-12-07）](https://hindsight.ai/oss/blog/2026/12/07/bitter-lesson-of-the-bitter-lesson)。
- [实验代码与复现说明](https://github.com/clavia-labs/agent-memory-benchmarks)（README 说明 BEAM 提示调优及公开轨迹、打分、成本日志；第三方预注册文档记为 `hatchery-build/memory`，该地址本次 404）。
- [BestBlogs 中文转述](https://ai.lzw.me/best-blogs/article/2134928609123111301)（正文标题与用户描述相符）；[Decodo 解释文](https://decodo.com/blog/ai-agent-memory)（更新于 2026-12-17）。二者均为二手概述。
- [MemoryTax（arXiv:2610.29823，2026-10-21）](https://arxiv.org/abs/2610.29823)。

**插件与 DSH 本地依据**
- 插件：[README](../../README.md)、[index.js](../../index.js)、[cordis.patch.yml](../../cordis.patch.yml)。
- DSH 0.2.2-rc.3 包文档：`D:\Dsharness\resources\app.asar\dsh\node_modules\@deepseek-ai\` 下的 `dsh-session-persistence-jsonl/README.md`、`dsh-session-query/README.md`、`dsh-session-query-sqlite/README.md`、`dsh-tool-session-query/README.md`、`dsh-experimental-session-search/README.md`。
- 本机 Desktop profile 核验（2026-12-22）：`session-query-sqlite` 行启用；`dsh-experimental-session-search` bundle 未启用；当前模型工具目录无 `session_*` 工具，与 bundle 关闭一致。
