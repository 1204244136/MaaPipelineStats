## MaaPipelineDemo · MaaPipelineStats

**任务平均内置占比 50.0%**　可判定 3/4　|　**Pipeline 源码占比 80.6%**

当前组合为 Base / ADB，共选入 4 / 4 个任务。静态分析读取了 1 份 Pipeline。源码体积统计覆盖所有纳入目录。

| 仅内置 | 混合 | 仅外部 | 待确认 |
| ---: | ---: | ---: | ---: |
| 1 | 1 | 1 | 1 |

每个可判定任务按内置节点数 ÷（内置节点数 + 外部节点数）计算，再对任务取等权平均。纯跳转不计，同一节点可各计一次。待确认任务不进入平均值。

跨任务按名称去重后，7 个节点中有 6 个静态可达。内置 3 个，外部 1 个，其中 0 个兼有两者。

> 1 个任务证据不足或引用不完整，参见任务明细。

### 任务明细

| 任务 | 判定 | 内置占比 | 内置 | 外部 | 分支节点 | 可达 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 领取奖励 | 仅内置 | 100.0% | 2 | 0 | 1 | 3 |
| 导出识别结果 | 混合 | 50.0% | 1 | 1 | 0 | 2 |
| 调用脚本 | 仅外部 | 0.0% | 0 | 1 | 0 | 1 |
| 预留入口 | 待确认 | — | 0 | 0 | 0 | 1 |

### 源码构成

| 类别 | 字节数 |
| --- | ---: |
| Pipeline | 633 |
| Python | 152 |

共 1 份 Pipeline 和 1 份 Agent 源文件。包含生成文件、注释与空白。

<details><summary>查看入口、证据样例和未解析引用</summary>

- **领取奖励** → ClaimStart（tasks/daily.json）
  - 内置　AlreadyClaimed　resource/base/pipeline/tasks.json
- **导出识别结果** → FindRecord（tasks/daily.json）
  - 内置　FindRecord　resource/base/pipeline/tasks.json
  - 外部　RunScript　resource/base/pipeline/tasks.json
- **调用脚本** → RunScript（tasks/daily.json）
  - 外部　RunScript　resource/base/pipeline/tasks.json
- **预留入口** → Placeholder（tasks/daily.json）
  - 缺少有效操作或含未知的协议类型。

</details>

仅反映静态可达关系。未展开选项、运行时改图和外部实现，不能据此推断运行耗时、开发工作量或项目质量。
