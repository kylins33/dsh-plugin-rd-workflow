# 图表骨架

这些都是起点。只保留能回答当前问题的节点和关系，删除无关部分。

> 总架构图、模块架构图和状态机必须写进 `docs/rd/ARCHITECTURE.md` 或对应模块文档（Mermaid 源码），并遵守 `../../rd-workflow/references/architecture-templates.md` 的同步标记；不要把必填架构图只放在 `docs/rd/diagrams/`。

## 类型选择

| 问题 | 图型 | 优先工具 |
| --- | --- | --- |
| 系统由哪些模块/外部系统组成，边界在哪 | 总架构/上下文图 | 文档内 Mermaid `flowchart`；必须放 `ARCHITECTURE.md`，archify HTML 只能作补充 |
| 模块内部组件、接口和边界如何组织 | 模块架构图 | 文档内 Mermaid `flowchart`；必须放对应模块文档 |
| 模块之间谁依赖谁 | 依赖图 | 架构文档内用 Mermaid；专题图可用 archify 或 Mermaid |
| 有哪些状态、什么事件触发转换 | 状态图 | 文档内 Mermaid `stateDiagram-v2`；模块状态机放模块文档，跨模块状态机放 `ARCHITECTURE.md` |
| 一次调用按什么顺序经过谁 | 时序图 | archify；否则 Mermaid `sequenceDiagram` |
| 数据从哪来、经过什么、存到哪 | 数据流图 | archify；否则 Mermaid `flowchart` |
| 实体和关系 | ERD | archify；否则 Mermaid `erDiagram` |
| 事件顺序/阶段 | 时间线 | archify；否则 Mermaid `timeline` |

使用 archify 时，按该技能的流程从仓库证据生成；作为补充图放进仓库的图表目录并登记索引，不替代架构/模块文档里的必填 Mermaid 主图。下面只给 Mermaid 的最小骨架。

## 架构/上下文

```mermaid
flowchart LR
  user[用户] --> app[应用入口]
  subgraph appBoundary[应用边界]
    app --> api[接口层]
    api --> domain[领域逻辑]
    domain --> store[(存储)]
  end
  api --> ext[外部服务]
```

只保留主要路径和关键边界；节点多时合并，不要把所有类都画上去。

## 模块依赖

```mermaid
flowchart TD
  web[web] --> core[core]
  api[api] --> core
  core --> infra[infra]
```

边从依赖方指向被依赖方。公共接口或契约可以在索引里列出，不要把每个函数都写成节点。

## 时序

```mermaid
sequenceDiagram
  participant C as 客户端
  participant A as API
  participant D as 领域服务
  participant S as 存储
  C->>A: 请求
  A->>D: 执行用例
  D->>S: 读取/写入
  S-->>D: 结果
  D-->>A: 结果
  A-->>C: 响应
```

只画本次要说明的路径；失败路径需要时用 `alt`/`else` 或 `Note` 标出。

## 数据流

```mermaid
flowchart LR
  src[数据源] --> ingest[采集]
  ingest --> normalize[规范化]
  normalize --> store[(存储)]
  store --> consumer[消费方]
```

边上写数据名称或变换动作，而不只是箭头。

## 状态/生命周期

```mermaid
stateDiagram-v2
  [*] --> 待处理
  待处理 --> 处理中: 开始
  处理中 --> 完成: 成功
  处理中 --> 失败: 错误
  失败 --> 待处理: 重试
  完成 --> [*]
```

只画真实存在的状态和事件；不要把普通步骤混进状态机。

## ERD

```mermaid
erDiagram
  USER ||--o{ ORDER : places
  ORDER ||--|{ ORDER_ITEM : contains

  USER {
    string id
    string name
  }
  ORDER {
    string id
    string userId
    string status
  }
```

只列关键字段和关系，不复制完整的数据库 schema。

## 时间线

```mermaid
timeline
  title 事件时间线
  第 1 天 : 发现 : 定位
  第 2 天 : 修复 : 验证
```

只保留有证据的日期或阶段。

## 图表目录索引

```markdown
# 图表索引

> 图从代码和运行证据生成；结构变化后要更新对应图表和本索引。

| 图表 | 回答的问题 | 图型 | 源文件/证据 | 最后验证 | 关联地图章节 |
| --- | --- | --- | --- | --- | --- |
| [auth-sequence.md](./auth-sequence.md) | 登录请求经过哪些模块 | 时序 | auth/*, tests/auth | YYYY-MM-DD | 核心流程 / 登录 |
```
