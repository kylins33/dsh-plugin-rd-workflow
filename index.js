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
  '- 计划或改代码前，读 docs/rd/PROJECT_MAP.md 的功能清单、相关章节、已有问题与实验区，以及 docs/rd/FORBIDDEN.md 中覆盖受影响模块的生效条目。',
  '- 修 bug 或行为异常前先加载 rd-diagnose：复现问题、定位根因和具体代码并留下证据，再改实现；把复现、证据、根因、修复和回归写进 PROJECT_MAP.md 的“问题排查记录”。',
  '- 新功能或探索性改动先加载 rd-experiment：在独立实验区进行，保持主工作区干净；把路径、分支、基线、状态和合并结果写进 PROJECT_MAP.md 的“实验区”。',
  '- 开始和收尾都逐项核对 PROJECT_MAP.md 的“功能清单与验收”，确认没有功能遗漏，并更新状态和证据。',
  '- 每个工作片结束后，在 docs/rd/THINKING.md 追加简短记录（意图、证据、决定、结果）。模块、接口、流程、依赖、命令、职责、功能清单、问题或实验区变化时，更新 docs/rd/PROJECT_MAP.md 及其变更记录；确认过的坑和禁止动作写入 docs/rd/FORBIDDEN.md。',
  '- 多模块或非平凡任务由主会话担任 lead：需求、拆分、集成和最终答复留在主会话；独立模块工作交给具名模块子智能体（用 subagent 新建干净上下文，不用 subagent_fork；先加载 rd-team，按 docs/rd/TEAM.md 的职责书）。共享记忆文件只由 lead 写；要求子智能体返回简短结构化报告。新根会话按职责书重建同名模块智能体。',
  '- 走最短有效路径，避免绕路：优先复用现有代码与能力，不新增与验收无关的功能、抽象、依赖或重构，达标即停。实现前加载 rd-no-detour。',
  '- 涉及文档或图表时，使用 rd-doc 或 rd-diagram，并保持项目地图与图表链接最新。',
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
