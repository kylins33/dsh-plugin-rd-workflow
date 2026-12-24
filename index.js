/**
 * dsh-plugin-rd-workflow
 *
 * Adds one short, profile-wide R&D operating agreement to the system prompt.
 * The project memory files themselves live in each repository under docs/rd/;
 * this plugin never writes them. Skills come from the sibling skill provider
 * row in cordis.patch.yml.
 */

export const name = 'rd-workflow'

export const inject = ['systemPrompt']

export const SECTION_TEXT = [
  '## 研发工作流（dsh-rd-workflow）',
  '',
  '当工作区存在 docs/rd/ 时，遵循以下约定：',
  '- 若 docs/rd/ 存在但缺 ARCHITECTURE.md 或模块文档，先按架构文档模板从代码证据补建初版，再计划或改代码。',
  '- 计划或改代码前，读 docs/rd/PROJECT_MAP.md 的功能清单、相关章节、已有问题与实验区，docs/rd/ARCHITECTURE.md 的总架构图，以及 docs/rd/FORBIDDEN.md 中覆盖受影响模块的生效条目和受影响模块的模块文档。',
  '- 模块拆分时先为每个模块建立 docs/rd/modules/mod-模块名.md 初稿；模块开始工作前至少有身份/职责、写入范围、总架构图同步块和模块架构图初稿，验收/合并前补全模块架构图、状态机（或明确无状态机）、接口、数据与依赖和变更记录。总架构图在 docs/rd/ARCHITECTURE.md，总架构图块由 lead 用同步脚本写入所有模块文档；模块增删改时由 lead 更新 PROJECT_MAP 模块索引、ARCHITECTURE 模块表和 TEAM 文档路径。',
  '- 修 bug 或行为异常前先加载 rd-diagnose：复现问题、定位根因和具体代码并留下证据，再改实现；把复现、证据、根因、修复和回归写进 PROJECT_MAP.md 的“问题排查记录”。',
  '- 新功能或探索性改动先加载 rd-experiment：在独立实验区进行，保持主工作区干净；把路径、分支、基线、状态和合并结果写进 PROJECT_MAP.md 的“实验区”。派工前确保实验区工作目录里已有当前可读的 ARCHITECTURE、TEAM、PROJECT_MAP 和受影响模块文档。',
  '- 开始和收尾都逐项核对 PROJECT_MAP.md 的“功能清单与验收”，确认没有功能遗漏，并更新状态和证据。',
  '- 每个工作片结束后，在 docs/rd/THINKING.md 追加简短记录（意图、证据、决定、结果）。模块、接口、流程、依赖、命令、职责、功能清单、问题或实验区变化时，更新 docs/rd/PROJECT_MAP.md 及其变更记录；确认过的坑和禁止动作写入 docs/rd/FORBIDDEN.md。',
  '- 多模块或非平凡任务由主会话担任 lead：需求、拆分、集成和最终答复留在主会话；独立模块工作交给具名模块子智能体（用 subagent 新建干净上下文，不用 subagent_fork；先加载 rd-team，按 docs/rd/TEAM.md 的职责书）。PROJECT_MAP/THINKING/FORBIDDEN/TEAM/ARCHITECTURE 等共享记忆和模块文档中的总架构图块只由 lead 写；每个模块智能体维护自己模块文档的模块内容；要求子智能体返回简短结构化报告。新根会话按职责书重建同名模块智能体。',
  '- 走最短有效路径，避免绕路：优先复用现有代码与能力，不新增与验收无关的功能、抽象、依赖或重构。目标本身要求性能、重构或删除时，允许必要的架构级修复和删除，不用最小补丁回避根因；实现前加载 rd-no-detour。',
  '- 验证与规则下沉：用户可见或硬件行为在实现前用 rd-verify 做预览/仿真确认；完成必须有测试和效果预览证据（硬件还要仿真与实机日志），没有证据不得标“已完成”。重复错误按 rd-correct 落到架构、类型、Lint、CI 或测试，最后才写入提示词或文档；实机异常先采日志并回到仿真/测试复现；评审发现须有复现、测试或测量证据，无证据的只作假设。',
  '- 涉及文档或图表时，使用 rd-doc 或 rd-diagram，并保持项目地图、总架构文档、模块文档与图表链接最新；总架构变化后由 lead 同步所有模块文档并用 architecture-sync.mjs 核对。',
  '',
  '若工作区是软件项目但还没有 docs/rd/：不要自行创建记忆文件。需要初始化或接手项目时（例如用户说开始新项目、先摸清仓库、初始化研发流程），加载 rd-start 技能（用户也可输入 /rd-start）；否则先完成用户当前请求，最多简短提醒可以初始化。',
].join('\n')

export function apply(ctx) {
  ctx.effect(() => ctx.systemPrompt.section({
    name: 'rd-workflow:instructions',
    order: 20,
    interpolate: false,
    text: SECTION_TEXT,
  }), 'rd-workflow.systemPrompt.section()')
}
