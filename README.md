# dsh-plugin-rd-workflow

DeepSeek Harness 的研发工作流插件。目标是持续提高代码质量：通过需求对齐、可追溯的项目记忆、可复现的问题排查、独立实验区、验证/预览证据、清晰的主会话/模块智能体分工、模块架构图与状态机文档、规则下沉、最短路径约束和文档图表同步，让每次改动更可靠、更易维护。它把 Matt Pocock 的工程技能、项目记忆、主会话 lead 与模块子智能体、验证/规则下沉、最短路径约束、文档和图表流程放在一个包内。

> 仓库：[kylins33/dsh-plugin-rd-workflow](https://github.com/kylins33/dsh-plugin-rd-workflow)
> 完整介绍、分享方式和日常具体用法见 [USAGE.md](./USAGE.md)。

- 不新增模型工具，不新增网络客户端，不替用户改仓库。
- 复用 DSH 内置的 `subagent`、文件、Shell 和技能能力。
- 项目记忆是普通 Markdown 文件，不依赖本插件也能阅读和迁移。

## 包含内容

**上游技能**：来自 [mattpocock/skills](https://github.com/mattpocock/skills) 1.3.2，commit `6634aff3416b6cd9cc6ac825ab68349096ff35eb`，MIT 许可。共 39 个技能，已按 DSH 的单层发现规则拍平到 `skills/<name>/`：

- 官方插件发布的 27 个技能，含 `/setup-matt-pocock-skills`、`/grill-with-docs`、`/to-spec`、`/to-tickets`、`/implement`、`/wayfinder`、`/ask-matt`、`/tdd`、`/code-review` 等。
- 上游 `in-progress` 的 9 个和 `misc` 的 3 个技能也一并收录；上游 `deprecated` 目录为空。

**研发工作流技能（14 个）**：

| 触发 | 类型 | 作用 |
| --- | --- | --- |
| `/rd-workflow` | 模型和用户 | 研发工作流操作手册：核心记忆、总架构与模块文档、工作循环、lead 与模块智能体规则 |
| `/rd-start` | 模型和用户 | 项目启动：先确认需求，再通读项目，建立项目地图、总架构图、模块文档初稿、团队和记忆 |
| `/rd-team` | 模型和用户 | lead 拆分模块、核对模块文档、派工委派、续派、集成和重建模块智能体 |
| `/rd-diagnose` | 模型和用户 | 修 bug 前先复现、定位根因和具体代码、留证据，再修复并记录 |
| `/rd-experiment` | 模型和用户 | 新功能/探索性改动在独立实验区进行，保持主工作区干净 |
| `/rd-verify` | 模型和用户 | 生成/维护项目验证 skill；实现前预览/仿真确认，完成后证明测试、效果预览、仿真和实机日志 |
| `/rd-correct` | 模型和用户 | 把重复错误和用户纠正落成最高杠杆的执行约束（架构/类型/Lint/CI/测试，文档最后） |
| `/rd-no-detour` | 模型和用户 | 最短有效路径：按目标选择必要改动，允许结构级修复和删除，不用最小补丁代替根因修复 |
| `/rd-doc` | 模型和用户 | 写/更新 README、设计文档、ADR、API 文档、运维手册 |
| `/rd-diagram` | 模型和用户 | 更新总架构图、模块架构图、状态机，以及其他依赖、时序、数据流、ERD、时间线图 |
| `/rd-map` | 仅用户 | 显式创建或刷新 `docs/rd/PROJECT_MAP.md` |
| `/rd-think` | 仅用户 | 向 `docs/rd/THINKING.md` 追加一条思考记录 |
| `/rd-forbidden` | 仅用户 | 向 `docs/rd/FORBIDDEN.md` 登记一条禁止项或坑 |
| `/rd-audit` | 仅用户 | 审计 AGENTS.md、skills、文档和杂草注释，把规则下沉或删除 |

“仅用户”技能不出现在模型技能目录里，只通过 `/命令` 主动触发；日常维护由系统提示中的约定和 `rd-workflow` 的规则完成。

**一段常驻系统提示**：插件在启用期间给本配置下每个会话追加约一段“研发工作流”约定，要求读取 `docs/rd/`、维护记忆、修 bug 先复现定位、新功能进实验区、做测试与效果预览、核对功能清单、维护总架构图与每模块文档、把重复纠偏下沉到执行约束、主会话做 lead、走最短有效路径。它只在工作区是软件项目或存在 `docs/rd/` 时才起作用。禁用本插件即可同时移除所有技能和这段提示。

## 项目记忆与架构文档

在仓库中使用时，记忆固定在：

| 文件 | 内容 |
| --- | --- |
| `docs/rd/PROJECT_MAP.md` | 项目地图：项目概览、运行与验证、功能清单与验收、模块索引、核心流程、数据、接口与状态、问题排查记录、实验区、外部依赖、不变量与约束、风险与盲区、待确认问题、关联文档与图表、变更记录 |
| `docs/rd/THINKING.md` | 思考记录：只追加的意图、证据、选项取舍、决定、结果 |
| `docs/rd/FORBIDDEN.md` | 禁止文件：已确认的禁止动作与坑、范围、根因、安全替代方案、解除条件 |
| `docs/rd/TEAM.md` | 团队职责：模块边界、`mod-<模块>` 职责书、模块文档路径、派工记录、重建说明 |
| `docs/rd/ARCHITECTURE.md` | 总架构：总架构图、模块关系与文档索引、跨模块流程、全局状态机、架构约束、变更记录 |
| `docs/rd/modules/mod-<模块>.md` | 每模块文档：总架构图同步块、模块架构图、状态机、公共接口、数据与依赖、测试/风险、变更记录 |

`docs/rd/` 只在用户真正运行 `rd-start` 或相关流程时才会被创建，安装插件本身不会写任何仓库。

### 架构图与模块文档

- **模块拆分时就有文档**：`rd-start` 在拆分模块时先为每个模块建立 `docs/rd/modules/mod-<模块>.md` 初稿；`rd-team` 在派工前核对并确保目标工作区（实验区或主工作区）带齐文档；没有模块文档不派工。模块智能体维护模块内容，总架构图块由 lead 统一同步。
- **模块文档分两阶段**：开始工作前至少有身份/职责、写入范围、总架构图同步块和模块架构图初稿；模块验收/合并前必须包含与 `ARCHITECTURE.md` 完全一致的总架构图、完整模块架构图，以及状态机（有状态或生命周期就必须画；没有就写“无状态机”并说明原因）、接口、测试/风险与变更记录。
- **总架构图**只在 `docs/rd/ARCHITECTURE.md` 中维护一份；模块文档同步同一段内容。总架构变化时由 lead 先更新 `ARCHITECTURE.md`，再在主工作区运行 `node skills/rd-workflow/scripts/architecture-sync.mjs --cwd <仓库根目录> --write` 写入所有模块文档并核对；模块智能体不手工同步该图块，也不被切到主工作区。
- **持续更新**：模块架构、状态机、接口、依赖或总架构变化时更新对应文档；文档内用 Mermaid 源码作为主图，Archify 生成的 HTML 只作为补充，不能替代文档里的主图。实验区里的 `docs/rd/` 是工作副本，派工前必须已带入当前文档；模块文档改动通过实验分支提交或补丁交付，合并后由 lead 在主工作区收口，不能依赖未跟踪文件随 merge 回来。
- 旧项目已有 `docs/rd/` 但缺 `ARCHITECTURE.md` 或模块文档时，先按模板从代码证据补建，再计划或改代码。
- 具体模板、同步标记和检查规则见 `skills/rd-workflow/references/architecture-templates.md`。

### 验证、预览与规则下沉

- **`rd-verify`**：创建或维护项目级 `verify-<app>` skill（默认 `.agents/skills/verify-<app>/SKILL.md`，沿用项目已有 skill 目录约定），包含功能地图和 Launch / Doctor / Drive / Evidence / Cleanup。UI 改动在实现前用真实构建或可交互原型预览确认；硬件先仿真/回放再实机；纯 CLI/库同样可用，不强制虚构 UI 或硬件步骤。完成后必须有测试和效果预览（硬件还有仿真与实机日志）证据；实机异常按 `INV` 回流仿真、测试和日志。项目没有既有证据目录时用项目约定目录（可用 `verification/evidence/<日期>/`）。项目验证 skill 由 lead 或指定验证所有者维护，模块智能体只回报增量；新建后从项目根目录新会话或刷新技能目录时加载。
- **`rd-correct`**：同类错误或用户纠正反复出现时，把约束优先落到架构/API、类型、Lint/编译、CI、测试或运行时检查；文档、提示词和 skill 是最后一层。需要证明新约束能挡住旧错误，并在 `FORBIDDEN.md` 记录执行方式和证据。
- **`/rd-audit`**：用户显式触发的文本审计。清点 AGENTS.md、CLAUDE.md、skills、README、架构/需求文档和注释，把可执行规则下沉，删除过期/重复文本和杂草注释；高影响且不可自动化的规则可做盲测，默认不做全量盲测。

## 使用方式

1. 确认插件已在 **Plugins** 中启用。
2. 项目开始时运行 `/rd-start`，或者在自然语言里明确要求初始化研发工作流。它会先确认需求、拆分功能清单，再读项目，写 `docs/rd/`、初版 `ARCHITECTURE.md` 总架构图和每个模块的文档初稿。
3. 如果还要使用上游的 `/to-spec`、`/to-tickets`、`/implement` 等流程，再在每个仓库运行一次 `/setup-matt-pocock-skills` 配置 issue tracker、triage labels 和领域文档位置；它不是安装步骤，也不是 `rd-*` 的前置条件。
4. 动手前先过质量闸门：修复问题按 `/rd-diagnose` 先复现、定位根因和具体代码、留证据；新功能或探索性改动按 `/rd-experiment` 建独立实验区；核对功能清单，确认这次对应哪些 `FEAT-xxx`。完成后用 `rd-verify` 检查测试与效果预览/仿真证据；没有所需证据不能算完成。
5. 通过闸门后，需求确认完毕再运行 `/rd-team` 或直接让模型继续。主会话会按模块用 `subagent` 建立 `mod-<模块>`；派工前核对 `rd-start` 已建立的模块文档、把它带进目标工作区，并把功能/问题编号、模块文档、实验区路径和验证方式写进派工提示。
6. 后续每次工作结束，lead 对照功能清单检查遗漏，并更新项目地图（含功能清单、问题排查记录、实验区）、总架构与模块文档、思考记录、禁止文件和团队派工记录。需要显式整理时用 `/rd-map`、`/rd-think`、`/rd-forbidden`；治理 AGENTS.md、skills 和杂草注释用 `/rd-audit`。

### 智能体团如何保持主会话干净

- 主会话只负责需求、拆分、下发、成果汇总、集成和用户答复。
- 模块智能体用 `subagent` 新建干净上下文，不使用继承主会话历史的 `subagent_fork`。
- 同一根会话内用 `send_message` 找同名模块智能体继续派工；模块智能体保持自己的连续上下文。
- 新的根会话看不到旧根会话的子智能体，因此按 `docs/rd/TEAM.md` 的职责书重建同名智能体，而不是假设它记得过去。
- PROJECT_MAP、THINKING、FORBIDDEN、TEAM、ARCHITECTURE 等共享记忆只由 lead 写；每个模块智能体维护自己模块文档的模块内容，总架构图块由 lead 同步，其余记忆变化在报告中返回“记忆增量”。
- 要求模块智能体返回短的结构化报告：结果、修改文件、测试与预览/仿真/实机验证、模块文档更新、总架构影响、记忆增量、风险。主会话不粘贴大段子日志。
- DSH 的 Agent Teams 共享任务板是可选能力；流程不依赖它。需要时在根会话的模型与推理菜单中开启 Agent Teams（智能体团队）。

### 先复现、进实验区、做验证、核对功能清单

- **先诊断再改**：修复 bug、回归或异常前，按 `rd-diagnose` 先复现并定位根因和具体代码，有证据后才改实现；排查记录写进 `PROJECT_MAP.md` 的“问题排查记录”。
- **新功能进实验区**：新功能、探索性重构或需要试错的工作，按 `rd-experiment` 在独立 worktree（配合实验分支）或独立目录进行，保持主工作区干净；记录到 `PROJECT_MAP.md` 的“实验区”。只在主工作区切换分支不算隔离；派工前确保实验区里有当前可读的架构、团队、项目地图和模块文档。
- **测试和效果都要有证据**：用户可见或硬件相关改动按 `rd-verify` 验证；实现前方向未定时先做预览/仿真并确认，完成后必须有测试、效果预览、必要的仿真和实机日志；没有所需证据不标完成。
- **重复纠偏下沉为约束**：同一类错误或用户纠正反复出现时，按 `rd-correct` 优先修复架构、类型、Lint、CI 或测试，最后才改文档/提示词；把执行方式和证据写进已有记录。
- **功能清单防遗漏**：每个已确认需求和必须保持的现有行为对应一个 `FEAT-xxx`；开工和收尾都逐项核对状态与证据，不悄悄删除或标成“不覆盖”。
- **架构图与状态机**：模块拆分/生成时先建立专属文档，模块验收前补全模块架构图、状态机和接口；总架构、模块架构、状态机或接口变化时持续更新，并核对总架构图在全部模块文档中一致。
- 问题排查记录、实验区、功能清单、总架构文档和模块文档都保存在仓库里，不只留在当前会话里。

### 不走绕路

`rd-no-detour` 要求任何实现前先做范围判断：请求、验收、现有实现/参考、目标层级、必要改动和不做清单。按“复用 → 扩展既有接缝 → 新增”的顺序选择，不新增与验收无关的功能、抽象、依赖、配置、重构或文档。目标本身要求性能、重构或删除时，允许必要的架构级修复和删除；局部修补反复失败时先验证前提，不用最小补丁代替根因修复。扩大范围要有证据并记入思考记录；较大改动仍在实验区进行。

## 文档与图表

- `rd-doc` 根据现有文档布局选择 README、设计文档、ADR、API、运维手册或入门指南，并使用 `rd-doc/references/doc-templates.md` 的骨架。学术论文和 Office 文件仍使用 DSH 对应的学术写作或 Office 技能。
- `rd-diagram` 先确定图表要回答的问题，再选图型。总架构图、模块架构图和状态机必须作为 Mermaid 源码写入 `ARCHITECTURE.md` 或对应模块文档，并保持总架构图同步；Archify 生成的 HTML 只作为补充。其他专题图优先复用 Archify，没有则用 Markdown 中的 Mermaid，放在 `docs/rd/diagrams/` 并登记索引、链接回项目地图。

## 与其他技能的关系

- 上游技能按用户可否主动触发分为 user-invoked 与 model-invoked；模型不会自动加载 `/grill-with-docs`、`/to-spec`、`/implement` 等仅用户技能，需要用户输入命令。
- `/ask-matt` 可帮助在上游技能之间选择；本插件的 `rd-start` 负责研发启动和项目记忆，两者互补。
- 同一技能名在 DSH 中会按层级去重。用户在 `~/.agents/skills` 或项目里已有的同名技能会优先于本插件内置的同名副本；插件内置版本在本地没有同名技能时生效。因此 `pr`、`perfect-docs`、`writing-for-agents`、`implement-spec` 等本地缺失的技能会直接可用，而已有本地旧副本的技能仍使用本地版本。若想让插件内置版本接管同名技能，需要先移除或改名本地副本；插件不会自动删除、改动这些副本。
- 插件不包含 Archify、Office、学术写作等技能；它们如果已在当前环境安装，会被 `rd-diagram` 等流程按名称复用。

## 安装、更新与卸载

- 从 Git 安装（推荐）：
  - 有 DSH CLI 时运行 `dsh plugin --profile desktop add https://github.com/kylins33/dsh-plugin-rd-workflow.git`（把 `desktop` 换成实际 profile）。
  - 桌面端没有 `dsh` 命令时，先 `git clone https://github.com/kylins33/dsh-plugin-rd-workflow.git`，或者在仓库页面选择 **Code → Download ZIP**；解压后在 **Plugins → Add plugin** 中选择包含 `package.json` 的文件夹。
- 安装一次即可：这是 profile 级插件，安装后该 profile 的所有会话都能使用；不需要另外安装上游技能或依赖。详细步骤和验证见 [USAGE.md](./USAGE.md) 第 2 节。
- 通过本地目录链接安装时，`skills/`、`index.js`、`cordis.patch.yml` 等文件必须留在原目录，不要移动或删除。
- 更新上游技能时，重新拉取 `mattpocock/skills`，把 `skills/<bucket>/<name>/` 拍平替换到本包 `skills/`，保留上游许可，更新 `upstream.json` 与本说明中的版本/commit。
- 卸载：在 **Plugins** 中禁用或移除本插件。它不会删除用户仓库里的 `docs/rd/`，也不会删除 `~/.agents/skills` 中的任何副本。

## 文件结构

```text
dsh-plugin-rd-workflow/
├─ index.js                   系统提示约定（Host 插件）
├─ cordis.patch.yml           技能提供者 + 系统提示行
├─ locale/                    插件标题与说明
├─ icon.svg                   插件图标
├─ skills/                    39 个上游技能 + 14 个研发工作流技能（含 rd-workflow/scripts/architecture-sync.mjs）
├─ licenses/                  上游与设计参考的 MIT 许可全文
├─ THIRD_PARTY_NOTICES.md     上游归属与修改说明
├─ upstream.json              上游版本、commit 与收录范围
├─ USAGE.md                   完整安装、分享与日常使用指南
└─ README.md
```

## 边界与已知限制

- 安装本插件不修改任何项目；`docs/rd/` 由后续技能流程写入，用户显式运行 `rd-verify` 时才会创建或更新项目级验证 skill。系统提示只负责引导，仓库还没有 `docs/rd/` 时不会自动创建记忆，需要用户明确启动 `rd-start`。
- 子智能体只在当前根会话的 subagent 树中可发现和续聊；跨主会话的模块连续性来自 `TEAM.md`、`ARCHITECTURE.md`、模块文档和记忆文件，不是子智能体的持久记忆。
- 依赖仓库中的模型能够看到 `docs/rd/`；如果使用不读取项目文件的模型或宿主，需要手动把相关文件作为上下文提供。系统提示约定仅在启用本插件的 DSH 配置中生效。
- 验证和规则下沉仍是技能/工作流约束，不替代项目自己的测试、Lint、CI、仿真器、真实设备或人工 review；插件不会生成通用模拟器，也不会强制修改项目工具链。`rd-verify` 生成的项目验证 skill 和其中的命令、事实需要项目实际运行验证。
- 插件没有独立 Web 面板或可视化预览，交互入口是 Plugins 页面、斜杠命令和系统提示。
- 上游部分技能会按自己的说明调用外部 CLI（例如 GitHub 的 `gh`）或网络；这些由上游技能在需要时使用，本插件本身不发起网络请求。

## 许可

插件自身代码、新增技能和文档采用 MIT 许可（见 [LICENSE](./LICENSE)）。随包分发的 Matt Pocock 技能采用上游 MIT 许可，版权与许可全文见 [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) 和 [licenses/mattpocock-skills-LICENSE.txt](./licenses/mattpocock-skills-LICENSE.txt)。

`rd-verify` 的项目验证 skill 结构、`rd-correct` 的执行层优先思路和 `/rd-audit` 的文档审计方法，参考了 [pstack](https://github.com/cursor/plugins/tree/main/pstack)（Lauren Tan / Poteto，MIT）。本包没有复制 pstack 的技能文件；归属与许可说明见 [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)。
