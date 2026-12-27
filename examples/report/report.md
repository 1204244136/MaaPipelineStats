## MaaPipelineDemo · MaaPipelineStats

分析范围　全部兼容组合 · 3 组

<details><summary>查看组合及任务数</summary>

1. Base / ADB · 3 个任务
2. Base / Win32 · 2 个任务
3. Desktop / Win32 · 3 个任务

各组合分别分析，共用任务只计一次。纯 Pipeline 和 Pipeline 主导合并为 Pipeline 主导，Agent 侧同理。其他主流程分歧列为待确认。

</details>

### 自动化任务是怎么实现的？

**主要由 Pipeline 实现 25.0%（1/4） · 将待确认全部计入时上限 50.0% · 主要由 Agent 实现 50.0%**

| 纯 Pipeline | Pipeline 主导 | 混合实现 | Agent 主导 | 纯 Agent | 待确认 |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 0 | 0 | 0 | 2 | 1 |

共 4 个任务。纯 Pipeline 和 Pipeline 主导计入分子。混合实现和待确认保留在分母中。仅见单步 3 个。上限只考虑待确认项。

Agent 调回 Pipeline 的任务 1/4  ·  未见 3  ·  未能确认 0

只见内置操作 1  ·  内置和外部都有 1  ·  只见外部操作 1  ·  证据不足 1

识别和动作中使用内置能力的比例 55.6%（按 3 个任务等权平均）

注册匹配 1/1  ·  动态调用点解析 1/1  ·  改图参数解析 —  ·  信息不全 0 个任务

Agent 启动子任务的有 1 个，调用单独识别的有 0 个，调用单独动作的有 0 个。可重叠。通知和改配置不计入回调。

内置比例按每个任务的内置识别和动作数除以内置、外部组件或命令、代码直接操作三类的总数，再对有操作的任务取平均。只统计能找到的操作。

### 任务明细与回调

| 任务 | 主流程 | Agent 调回了什么 | 新增节点 | 内置 / 外部 / 直接 | 内置占比 | 未决项 |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| 领取奖励<br><small>全部组合</small> | 纯 Pipeline | 未见 Custom 回调 | 0 | 3 / 0 / 0 | 100.0% | 0 |
| 导出识别结果<br><small>全部组合</small> | 纯 Agent | 子任务 · 1 个目标 | 2 | 2 / 1 / 0 | 66.7% | 0 |
| 调用脚本<br><small>适用 1/3 组</small> | 纯 Agent | 未见 Custom 回调 | 0 | 0 / 1 / 0 | 0.0% | 0 |
| 预留入口<br><small>适用 1/3 组</small> | 待确认 | 未见 Custom 回调 | 0 | 0 / 0 / 0 | — | 0 |

新增节点按任务比较展开前后的可达节点集合。各组合的能力去重后计算内置占比，未决项可能影响结果。

<details><summary>全路径统计和逐任务证据</summary>

沿所有可达路径，只见 Pipeline 控制且无未决项的有 2/4（50.0%），包含双方控制的共 2/4（50.0%）。公共组件可能影响多项任务。


#### 领取奖励 · ClaimStart · 全部组合

- 主流程　只发现资源中的内置操作。
- 入口　ClaimStart 按配置转向 ClaimReward、AlreadyClaimed。
- 全路径　Pipeline 独立
- Pipeline 跳转样例　ClaimStart → ClaimReward、AlreadyClaimed

#### 导出识别结果 · FindRecord · 全部组合

- 主流程　业务执行只见外部代码。入口检查、转发和通知不计为业务步骤。 FollowUp 按参数转发。
- Forward → FollowUp → CheckExport → 返回 FollowUp
- 入口　FindRecord 按配置转向 Forward。
- 全路径　Pipeline 独立
- Pipeline 跳转样例　FindRecord → Forward　/　CheckExport → RunScript
- Forward → FollowUp → 子任务 CheckExport（条件路径） · agent/bridge.py L13

#### 调用脚本 · RunScript · 组合 3

- 主流程　业务执行只见外部代码。入口检查、转发和通知不计为业务步骤。
- 入口　RunScript 只见一次识别或动作，未见多步选路。
- 全路径　单步
- 入口 RunScript，只定位到一个操作步骤。

#### 预留入口 · Placeholder · 组合 1

- 主流程　没有找到有效业务步骤
- 入口　入口没有可确认的有效步骤。
- 全路径　待确认
- 尚无足够的有效操作或编排证据。

</details>

### 仅按资源与默认选项统计

**资源图任务平均内置占比 50.0%**　可判定 3/4　|　**Pipeline 源码占比 59.1%**

共选入 4 / 4 个任务。静态分析读取了 1 份 Pipeline。源码体积统计覆盖所有纳入目录。

| 仅内置 | 混合 | 仅外部 | 待确认 |
| ---: | ---: | ---: | ---: |
| 1 | 1 | 1 | 1 |

每个可判定任务按内置节点数 ÷（内置节点数 + 外部节点数）计算，再对任务取等权平均。纯跳转不计，同一节点可各计一次。待确认任务不进入平均值。

跨任务按名称去重后，9 个节点中有 7 个静态可达。内置 3 个，外部 2 个，其中 0 个兼有两者。

> 1 个任务在资源图中证据不足或引用不完整，参见资源图明细。

### 资源图明细

| 任务 | 判定 | 内置占比 | 内置 | 外部 | 分支节点 | 可达 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 领取奖励 | 仅内置 | 100.0% | 2 | 0 | 1 | 3 |
| 导出识别结果 | 混合 | 50.0% | 1 | 1 | 0 | 2 |
| 调用脚本 | 仅外部 | 0.0% | 0 | 1 | 0 | 1 |
| 预留入口 | 待确认 | — | 0 | 0 | 0 | 1 |

### 源码构成

| 类别 | 字节数 |
| --- | ---: |
| Pipeline | 854 |
| Python | 590 |

共 1 份 Pipeline 和 2 份 Agent 源文件。包含生成文件、注释与空白。

<details><summary>查看入口、证据样例和未解析引用</summary>

- **领取奖励** → ClaimStart（tasks/daily.json） · 全部组合
  - 内置　AlreadyClaimed　resource/base/pipeline/tasks.json
- **导出识别结果** → FindRecord（tasks/daily.json） · 全部组合
  - 内置　FindRecord　resource/base/pipeline/tasks.json
  - 外部　Forward　resource/base/pipeline/tasks.json
- **调用脚本** → RunScript（tasks/daily.json） · 组合 3
  - 外部　RunScript　resource/base/pipeline/tasks.json
- **预留入口** → Placeholder（tasks/daily.json） · 组合 1
  - 缺少有效操作或含未知的协议类型。

</details>

仅反映静态可达关系。只展开各组合中可静态解析的默认选项和 Agent 调用，不能据此推断运行耗时、开发工作量或项目质量。
