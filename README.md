# MaaPipelineStats

从 [MaaFramework](https://github.com/MaaXYZ/MaaFramework) 的任务入口出发，沿 Pipeline 和 Agent 的双向调用追踪流程由谁编排，并展示识别、动作及源码构成。支持本地 CLI 和离线打包的 GitHub Action。

[![示例报告](examples/report/summary.svg)](examples/report/report.md)

默认分析项目声明的**全部兼容资源包与控制器组合**。上图的[演示项目](examples/demo)有 3 种兼容组合，分别可用 3、2、3 项任务。共用任务只计一次，合计 4 项。[任务明细](examples/report/report.md)和[机器可读报告](examples/report/report.json)使用同一份分析结果。

## 本地使用

需要 Node.js 22 或更高版本。在本仓库根目录执行以下命令。

```sh
npm ci --ignore-scripts
node bin/cli.js examples/demo --out maa-stats/demo
node bin/cli.js examples/demo --controller ADB --out maa-stats/demo-adb
```

省略 `--out` 时只打印摘要，`--json` 将完整 JSON 写入标准输出。分析过程不会加载 Agent、执行被测项目的命令或上传源码。

| 输出文件 | 用途 |
| --- | --- |
| `report.html` | 离线交互报告。可搜索任务、节点或组件，按主流程、回调和操作类型筛选，展开查看源码位置与未决项 |
| `report.md` | 逐任务查看入口、分支、判定、节点样例与未解析引用 |
| `report.json` | 查看完整文件清单、资源层顺序、任务证据及原始计数 |
| `summary.svg` | 展示两侧主导比例、各主流程分类的任务数和 Agent 源码语言 |
| `badge.svg` | 展示主要由 Pipeline 实现的任务百分比和分数，例如 ![示例徽章](examples/report/badge.svg) |

## 怎么看结果

摘要图中，分类徽标的数字表示任务数，底色对应上方的分布条。Agent 语言徽标按纳入统计的源码字节数从多到少排列，反映整个项目的源码构成，不能据此判断某项任务实际调用了哪些语言。语言图标取自 [Simple Icons](https://github.com/simple-icons/simple-icons/tree/6.23.0/icons)，已嵌入 SVG，可离线查看。

首页按任务回答“自动化任务是怎么实现的？”。打开本地 [report.html](examples/report/report.html)，点击分类卡片筛选，悬停或按 Tab 查看定义和示例，按 Esc 关闭提示。可以搜索任务、节点和组件，隐藏仅见单步的任务。筛选只改变列表。展开任务可查主路径、资源分支、代码调用位置、返回点和未决项。

**主要由 Pipeline 实现的任务占比** = （纯 Pipeline + Pipeline 主导）÷ 所选范围内的全部 PI 任务。每项任务一票。Agent 侧合并纯 Agent 与 Agent 主导。混合实现单列，不给两边各分一半。待确认留在分母中。上限展示把全部待确认都划入 Pipeline 的假设，不是统计置信区间。没有任务时比率为空。

| 实现方式 | 判断依据 |
| --- | --- |
| 纯 Pipeline | 只见资源内置步骤 |
| Pipeline 主导 | 资源安排步骤，代码执行局部计算、动作或按配置转发 |
| 混合实现 | 资源组织阶段，代码还选择业务路线、控制循环或调度独立阶段 |
| Agent 主导 | 代码安排流程，资源提供子任务、动作或识别 |
| 纯 Agent | 业务只见外部实现，资源可以有入口检查、转发或通知。外部命令也归在这里 |
| 待确认 | 关键实现、调度目标或可执行步骤缺失，或各组合的主流程归属无法统一 |

**单步**是附加标志。只有一次可见操作边界时也能区分内置操作与外部实现，但不能据此推断内部复杂度。已有分类仍可带“部分证据”，表示存在未解决的信息。总览里的主流程、内置操作和子任务调用允许重叠。

### 主流程的六步分析

1. 按任务、配置覆盖上下文、节点和调用方式建立状态。保留普通后继、锚点、JumpBack 的返回来源。错误恢复与中断单列。单独运行识别或动作不会自动进入其后继。
2. 沿正常后继反向标记能到达动作的节点。用强连通分量找循环，用反图上的支配关系找汇合点。跳过空链、只剩一条业务去向的识别前缀和可证明的检查汇合。单独的内置识别仍可作为有效操作。
3. 区分代码中指定的任务、参数列表转发、循环或筛选、控制器操作、改图和通知。多个可能的 Go 后继保留为候选，不合成有顺序的 next。改写后继和同时启停多个资源节点可构成代码控制证据。
4. 同步调用记录调用点和返回到当前组件后的候选后继，异步投递不连返回边。按参数转发的唯一子任务继续分析。外层已有安排时，参数指定的阶段和代码调用的子流程分别展示。独立代码阶段可使外层归入混合，深层帮助函数或长子流程不会凭节点多取得外层控制权。
5. 依据正常路径的顺序、分支、循环、代码调度和缺口归类。未确认的条件转发若仅在末尾且无后续业务，保留诊断。每个任务最多展开 512 个子流程入口、24 层，累计区域遍历量超过 80000 时停止继续展开。超限记待确认。
6. 汇总任务并保留逐项证据。JSON 的 agentBridge.mainFlows 包含 counts、share、upper、agentShare、single、partial。每个任务的 mainFlow 含 kind、confidence、explanation、regions、calls、evidence、guards、recovery 和 gaps。各区域按可见结构归纳，调用后的候选不保证会执行。原始入口 firstDecision 仅用于辅助核查。

例如，先 OCR 再让 Python 循环操作控制器，归为纯 Agent。如果同一循环反复调用有一百个节点的资源子任务，归为 Agent 主导。若任务列表由资源给出且代码按原顺序执行，归为 Pipeline 主导。代码自行筛选任务时需重新判断。

这是静态启发式判断。一个组件可能隐藏未识别的外部调用。回调链可解析也不能证明业务语义、调用次数或耗时。状态合并、条件覆盖、公共导航和平台差异都可能改变结论。不要把比例当作项目质量排名。

### 全路径统计与兼容字段

原有 **Pipeline 独立编排率** 和 **Pipeline 参与编排率** 保留在 JSON 与 Markdown 的全路径详情里。两项比率的分母都是所选范围内去重后的 PI 任务数。没有选中任务时显示破折号。

| 编排分类 | 证据 |
| --- | --- |
| Pipeline 独立 | 找到资源中的流程控制，未发现 Agent 控制证据，且没有未决项 |
| 共同编排 | 两侧均有控制证据。若部分路径仍有疑问，同时标记信息缺失 |
| Agent 编排 | 只找到代码中的流程控制，且没有未决项 |
| 单步 | 有可识别的操作，没有足够证据说明存在多步编排 |
| 待确认 | 既没有有效操作，也没有控制证据，或未决项会影响单侧归类 |

- **独立编排率**等于 Pipeline 独立任务数除以总任务数。**参与编排率**把共同编排的任务也计入分子。单步、待确认均留在分母中。
- Pipeline 控制证据包括连接有效步骤的声明式顺序、分支、循环，以及可追溯到参数的多步转发或候选列表。只经过空跳转到一次操作不增加控制证据。
- Agent 控制证据包括循环、条件选择、多个执行调用点、改写后继或锚点等。沿可达路径采集证据，公共辅助函数也可能使多个任务归入共同编排。一个复杂的外部实现如果只有一个可见边界，仍可能归为单步。
- **业务回调**单独记录。能定位到资源中的子任务、识别、动作或经临时入口转回资源的候选时，记为已定位。只改图、读配置、调用控制器、发送通知都不算回到业务节点。未见表示在分析范围内没有找到。存在未决项且没有正向证据时显示待确认。
- 例如示例中的 `FindRecord → Forward → FollowUp → CheckExport → RunScript`。Python 读取参数并转发给 `run_task`。两次 OCR 都在检查是否可以继续，转发后的业务仅见外部命令，所以主流程归在纯 Agent，业务回调仍存在。只调用一次 `run_recognition` 也不会沿该节点的动作和后继继续走。

### 展开后的内置能力占比

每项任务计算 `B / (B + C + D)`，再对分母非零的任务等权平均。B 是资源中实际发现的内置识别与动作，C 是非透明 Custom 或外部命令，D 是代码直接执行的能力。B 和 C 按节点名与识别或动作分别去重，组合识别中的同类能力合计一次。D 按源码调用点与操作类型去重，临时节点内的操作按节点名与操作类型去重。转发、通知和空操作不增加内置能力。该比例反映已解析部分。部分信息缺失的任务仍可能有可统计的能力。

报告还保留**仅资源图**对照。它使用各组合相同的资源层和默认选项，追踪到 Agent 边界为止。按节点分别计内置和外部证据，取可判定任务的平均值。示例中三项比例分别为 100%、50%、0%，预留入口待确认，因此资源图为 50%。两种比例的统计单位不同，不应把差值全部归因于回调。

### 证据与覆盖率

`report.json` 采用版本 2。新增 `agentBridge.firstDecisions` 和 `agentBridge.operationMix` 两组任务计数。逐任务的 `firstDecision` 含 `owner`、决策节点 `node`、资源候选 `next`、控制组件 `components` 和判定说明 `explanation`。`operationMix` 保存操作类别。资源图保存在 `graph`，跨语言结果保存在 `agentBridge`。每个任务的 `relationships` 列出节点、来源文件、注册位置和调用点。每条调用的 `op`、`origin`、`conditional`、`status`、`targetFile` 区分操作、参数来源、条件路径、解析状态和目标资源。临时入口同时列出 `candidates` 与当前可达的 `accepted`。新增节点数等于展开后的可达资源节点名集合减去相同任务资源图的可达集合大小。

| 覆盖项 | 计算方法 |
| --- | --- |
| 编排可判定 | 已归入前四类的任务数 / 选中任务数 |
| 注册匹配 | 唯一匹配到实现的可达 Custom 数 / 可达 Custom 总数，按类型与名称去重 |
| 动态调用点解析 | 所有已见上下文都能解析的动态调用点 / 发现的动态调用点，按文件、行号和调用类型去重 |
| 改图参数解析 | `coverage.mutationSites` 单列已发现的改图、后继及锚点调用，所有已见上下文均能提取参数才算解析成功。不能据此推断执行结果 |
| 部分信息缺失 | 存在配置或调用未决项的任务数，可与共同编排重叠 |

动态调用点覆盖只衡量分析器已发现的非字面量任务、识别与动作调用。Go 支持部分嵌套 JSON 标签、定长数组、数值下标、多参数格式化、条件过滤及直接传入的函数回调。未知键的有限映射只列出能匹配资源的 `possibleTargets`，不把这些候选当作已调用。没有适用样本的比例显示破折号。解析器未覆盖的语法、间接调用和代码路径仍可能漏报。

### Pipeline 源码占比

`Pipeline 字节数 / (Pipeline 字节数 + Agent 源码字节数)`。默认统计所有识别出的平台目录，包含生成文件、注释和格式空白。任务定义、界面配置、多语言文本、图片、测试、构建输出、工具和第三方依赖不计入。发现 Agent 声明或外部调用却没找到 Agent 源文件时，比例留空并给出提示。

源码占比反映文件体积。任务平均内置占比反映静态结构。两项都无法说明一个自定义组件内部有多少工作、实际运行频率、作者是否使用 AI 或工程质量。比较前请核对资源包、控制器、可判定数和源码范围。

## 选择分析范围

不传参数时，分析器在每组兼容配置下分别加载资源、控制器附加层和默认选项，应用任务和选项的可用范围，并按控制器能确定的宿主平台解析 Agent。互斥配置的节点不会相互覆盖。只传一个筛选条件时，另一侧仍保留全部兼容项。

```sh
node bin/cli.js examples/demo                                 # 3 组，共 4 项任务
node bin/cli.js examples/demo --controller Win32              # 2 组，共 3 项任务
node bin/cli.js examples/demo --resource Base --controller Win32  # 1 组，共 2 项任务
```

- **任务去重**以主文件和导入文件中的任务声明为单位。至少在一组中可用就纳入统计。多个声明即使共用入口也分别计数。某项任务适用的组合数不会增加它的权重。
- **分类差异**可在 HTML 和 Markdown 的任务详情查看。各组主流程一致时沿用该分类。「纯 Pipeline」与「Pipeline 主导」合并为「Pipeline 主导」，Agent 侧同理。其他主流程分歧列为「待确认」。全路径编排与入口归属各自比较，不一致的那一项列为「待确认」。所有适用组合都为单步时才标为单步，任一组合确认业务回调就计为已定位。
- **节点和能力**先在各组合内独立追踪，再按原有去重规则取并集。只在实际出现分支的组合里记录分支节点。资源图在任一适用组合缺少判定依据时，该任务的资源图分类为「待确认」。同一份源码、注册名或调用点不会因重复出现在多个组合而重复计数。
- **JSON 明细**中，`profile.filters` 保存筛选条件，`profile.combinations` 逐组给出资源包、控制器、资源层顺序和任务数。`profile.resource`、`profile.controller` 仅在对应值唯一时保留该值，多种加载顺序时顶层 `profile.layers` 为空。多组合报告中的 `profileIds` 是组合数组的下标，从 0 起算。`agentBridge.tasks[].variants` 按结论分组。HTML 和 Markdown 的组合编号从 1 起算。

| 参数 | 行为 |
| --- | --- |
| `--interface <路径>` | 指定 PI 文件。默认查找根目录或 `assets/` 下的 `interface.json`、`interface.jsonc` |
| `--resource <名字>`、`--controller <名字>` | 按名称筛选。两项都指定时锁定单个组合。名称不存在或组合不兼容时报错 |
| `--pipeline-root <路径>` | 为各组合替换 Pipeline 目录，可多次指定，按传入顺序叠加。没有声明加载路径且未传此参数时，分别分析发现的各个 Pipeline 目录 |
| `--agent-root <路径>` | 替换 Agent 源码搜索范围，可多次指定 |
| `--exclude <路径>` | 按完整文件或目录前缀排除，可多次指定，不使用 glob |
| `--out <目录>` | 写入五份报告，可覆盖同名报告。相对于当前命令行目录 |

输入路径相对于被测项目根目录。Git 工作树读取已跟踪路径的当前文件内容，包含未提交编辑。普通目录递归读取常规文件。不会跟随软链接或自动检出子模块。

默认发现 `agent/`、`agents/`、`assets/agent/` 等目录，以及带有相应项目标记的根级 Go、Python、Rust 布局。源码体积覆盖 Go、Python、C/C++、C#、JS/TS、Rust、Java、Kotlin、Lua、Swift、Dart 等语言。语法树分析覆盖 Go、Python、C/C++、JavaScript 和 TypeScript（含 TSX）。检测规则见 [sources.js](src/sources.js)。特殊布局请核对 JSON 的 `sources.agentFiles` 和 `sources.pipelineFiles`。

```sh
node bin/cli.js ../project --resource Base --controller ADB --agent-root backend --agent-root extensions --exclude backend/generated
```

## GitHub Actions

在被测项目的 `.github/workflows/` 目录下添加以下工作流。示例跟随 `main` 分支更新。需要固定版本时，可把 `@main` 替换为已审核的完整提交 SHA。

```yaml
name: Pipeline stats
on: [push, workflow_dispatch]
permissions:
  contents: read
jobs:
  stats:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
        with:
          persist-credentials: false
      - uses: 1204244136/MaaPipelineStats@main
        id: stats
        with:
          project: .
          report-dir: maa-stats
      - uses: actions/upload-artifact@v7
        with:
          name: maa-stats
          path: maa-stats/
```

Action 已打包依赖，自动写入 Job Summary。可选输入 `interface`、`resource`、`controller` 与 CLI 一致。`agent-roots`、`pipeline-roots` 和 `exclude` 每行写一个路径。主流程输出为 `pipeline-led-percent`、`pipeline-led-upper-percent`、`agent-led-percent`、`main-mixed-count`、`main-unknown-count`、`main-single-count`。保留入口分组计数 `entry-pipeline-count`、`entry-agent-count`、`entry-joint-count`、`entry-single-count`、`entry-unknown-count`。输出 `independent-percent`、`participation-percent`、`expanded-builtin-percent`、`registration-percent`、`dynamic-percent` 为 0–100 数值，无分母时为空。计数包括 `callback-count`、`unknown-count` 和 `partial-count`。保留资源图的 `builtin-percent`、`task-count`、`assessed-count`、`delegated-count` 和源码的 `pipeline-percent`。

Action 默认只生成报告并写入 Job Summary。上面的工作流还会上传报告作为构建产物。详细报告包含任务名、节点名和源码相对路径，公开前请检查内容。若只需在 README 展示摘要，可将 `summary.svg` 或 `badge.svg` 保存到文档目录，再用相对路径引用。

## 静态分析边界

- 按 [PI V2](https://github.com/MaaXYZ/MaaFramework/blob/main/docs/en_us/3.3-ProjectInterfaceV2.md) 读取主文件和 `import` 下的任务。按资源与控制器筛选，依次应用资源层、控制器附加层及任务自身的 `pipeline_override`。不把 preset、pretask 或选项枚举项当作任务。
- 按 [Pipeline 协议](https://github.com/MaaXYZ/MaaFramework/blob/main/docs/en_us/3.1-PipelineProtocol.md) 解析新旧格式、组合识别、命名子识别、`next`、`on_error`、`interrupt`、`JumpBack` 与锚点。每个任务独立遍历。循环去重，禁用节点、零次命中上限节点、StopTask 后继和同组无条件命中后的候选不增加执行证据。
- 分支节点按可到达两个或更多不同执行后继的节点计数，包括错误路径。跨节点锚点取当前任务可达赋值的并集，无法复现运行时先后顺序。
- 资源层加载各自的 `default_pipeline.json` 或 JSONC。节点首次定义时应用当时的默认值。按全局、资源、控制器、任务的顺序应用可解析的默认选项及嵌套选项，最后叠加任务覆盖。不读用户保存的设置。遇到未指定默认值的单选，只合并各候选共有的字段并标记未决。密码输入不取值。
- 通过 Tree-sitter 分析注册点、常量、对象字段、有限集合、参数传递和部分跨函数调用。Go 按可确定的宿主平台过滤常见构建标签。未建模完整编译条件、反射、持久状态、事件回调、外部进程以及所有跨模块分派。多重注册无法区分时保留未决。没有按项目名称或组件名称定制规则。
- 单次调用的覆盖与调用方隔离。可解析的改图影响后续路径，条件改图保留可能分支。临时节点只作路由或代码能力。对递归和组合数量设有上限，达到限制时保留诊断。单个文件超过 400 万字符会跳过语法分析。语法树局部出错的文件尽量提取可识别部分，文件清单在 `agentBridge.parse`。
- 分析过程不启动 Agent，不连接设备，不收集运行数据。报告适合复查流程归属，不能证明路径运行过，也无法衡量工程质量、开发投入或 AI 使用情况。
- 无 PI 时仍可统计源码体积。需要实际任务入口才能计算任务平均内置占比。损坏的 JSONC 或缺失的导入文件会中止分析，避免默默漏算。

## 开发与验证

```sh
npm ci --ignore-scripts
npm test
npm run build
npm run demo
npm run check
```

`npm run check` 运行测试，并检查打包后的 Action 和演示报告能否复现。CI 还会执行本仓库的 Action，核对输出变量及五份报告。
