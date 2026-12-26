# MaaPipelineStats

从 [MaaFramework](https://github.com/MaaXYZ/MaaFramework) 的任务入口出发，沿 Pipeline 和 Agent 的双向调用追踪流程由谁编排，并展示识别、动作及源码构成。支持本地 CLI 和离线打包的 GitHub Action。

[![示例报告](examples/report/summary.svg)](examples/report/report.md)

上图来自仓库内的[演示项目](examples/demo)。[任务明细](examples/report/report.md)和[机器可读报告](examples/report/report.json)使用同一份分析结果。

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
| `report.html` | 离线交互报告。可搜索任务、节点或组件，按入口、回调和操作类型筛选，展开查看源码位置与未决项 |
| `report.md` | 逐任务查看入口、分支、判定、节点样例与未解析引用 |
| `report.json` | 查看完整文件清单、资源层顺序、任务证据及原始计数 |
| `summary.svg` | 展示入口选路分布、Agent 回调任务数和静态分析限制 |
| `badge.svg` | 展示入口由 Pipeline 选下一步的任务数与总数，例如 ![示例徽章](examples/report/badge.svg) |

## 怎么看结果

打开本地的 [report.html](examples/report/report.html)，先看三个问题。悬停或用 Tab 聚焦卡片可查看定义、分母、示例和缺失信息，按 Esc 收起提示。点击卡片或用下拉框筛选，展开任务可复查跳转、组件注册和调用位置。触屏可展开“怎么计算”。

1. **任务开始后，谁选下一步？** 从 PI 入口沿唯一有实际操作的路径跳过空节点和透明的单目标参数转发。遇到有效的顺序、分支、循环或参数指定的步骤，就看同一位置是否也有代码调度。代码选定子任务、控制执行或改写路线时记 Agent，同时有两侧证据记双方。只见一次操作和缺乏证据分别列出。这个结果只描述首次决定，入口前置检查也可能算作首次决定。
2. **往后用了哪些操作？** 看只见内置、内置和外部都有、只见外部和证据不足四类。外部包含非透明组件、外部命令和代码直接操作。未找到任何操作或只见内置但仍有未决项时，列为证据不足。存在外部证据的任务也可能还有未决项。点击“只见外部操作”可复查任务是否只是调用了代码。
3. **Agent 有没有调回 Pipeline？** 查实际找到了哪些子任务、识别或动作。单独读取配置、发通知、直接操作控制器不算回调。候选目标与已解析的目标分开列出。

比如一个入口先按 OCR 结果跳转，后面调用公共导航组件，导航代码又启动了几个子任务。此时入口由 Pipeline 选下一步，全路径两侧都有控制，同时能查到业务回调。三项可以同时成立。

### 全路径统计与兼容字段

原有 **Pipeline 独立编排率** 和 **Pipeline 参与编排率** 保留在 JSON 与 Markdown 的全路径详情里。两项比率的分母都是当前资源包、控制器选中的全部 PI 任务。每个任务一票。没有选中任务时显示破折号。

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
- 例如示例中的 `FindRecord → Forward → FollowUp → CheckExport → RunScript`。Python 读取参数并转发给 `run_task`。这条路径由资源配置顺序，Python 转发本身不额外获得编排权。只调用一次 `run_recognition` 也不会沿该节点的动作和后继继续走。

### 展开后的内置能力占比

每项任务计算 `B / (B + C + D)`，再对分母非零的任务等权平均。B 是资源中实际发现的内置识别与动作，C 是非透明 Custom 或外部命令，D 是代码直接执行的能力。B 和 C 按节点名与识别或动作分别去重，组合识别中的同类能力合计一次。D 按源码调用点与操作类型去重，临时节点内的操作按节点名与操作类型去重。转发、通知和空操作不增加内置能力。该比例反映已解析部分。部分信息缺失的任务仍可能有可统计的能力。

报告还保留**仅资源图**对照。此图加载同一份默认配置，但不跨越 Agent。它按节点分别计内置和外部证据，取可判定任务的平均值。示例中三项比例分别为 100%、50%、0%，预留入口待确认，因此资源图为 50%。两种比例的统计单位不同，不应把差值全部归因于回调。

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

| 参数 | 行为 |
| --- | --- |
| `--interface <路径>` | 指定 PI 文件。默认查找根目录或 `assets/` 下的 `interface.json`、`interface.jsonc` |
| `--resource <名字>`、`--controller <名字>` | 指定资源包与控制器。默认按声明顺序选择首个兼容组合 |
| `--pipeline-root <路径>` | 替换自动识别的 Pipeline 目录，可多次指定，按传入顺序叠加。直接指向含节点文件的目录 |
| `--agent-root <路径>` | 替换 Agent 源码搜索范围，可多次指定 |
| `--exclude <路径>` | 按完整文件或目录前缀排除，可多次指定，不使用 glob |
| `--out <目录>` | 写入五份报告，可覆盖同名报告。相对于当前命令行目录 |

输入路径相对于被测项目根目录。Git 工作树读取已跟踪路径的当前文件内容，包含未提交编辑。普通目录递归读取常规文件。不会跟随软链接或自动检出子模块。

默认发现 `agent/`、`agents/`、`assets/agent/` 等目录，以及带有相应项目标记的根级 Go、Python、Rust 布局。源码体积覆盖 Go、Python、C/C++、C#、JS/TS、Rust、Java、Kotlin、Lua、Swift、Dart 等语言。语法树分析覆盖 Go、Python、C/C++、JavaScript 和 TypeScript（含 TSX）。检测规则见 [sources.js](src/sources.js)。特殊布局请核对 JSON 的 `sources.agentFiles` 和 `sources.pipelineFiles`。

```sh
node bin/cli.js ../project --resource Base --controller ADB --agent-root backend --agent-root extensions --exclude backend/generated
```

## GitHub Actions

仓库当前为私有。默认可在本仓库使用 `uses: ./`。其他仓库需要先具备[访问此私有 Action 的权限](https://docs.github.com/en/actions/how-tos/reuse-automations/share-across-private-repositories)。下面展示有访问权限时的用法，稳定复用时可将 `main` 固定到审核过的提交。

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

Action 已打包依赖，自动写入 Job Summary。可选输入 `interface`、`resource`、`controller` 与 CLI 一致。`agent-roots`、`pipeline-roots` 和 `exclude` 每行写一个路径。新增入口分组计数 `entry-pipeline-count`、`entry-agent-count`、`entry-joint-count`、`entry-single-count`、`entry-unknown-count`。输出 `independent-percent`、`participation-percent`、`expanded-builtin-percent`、`registration-percent`、`dynamic-percent` 为 0–100 数值，无分母时为空。计数包括 `callback-count`、`unknown-count` 和 `partial-count`。保留资源图的 `builtin-percent`、`task-count`、`assessed-count`、`delegated-count` 和源码的 `pipeline-percent`。

默认流程只生成报告，不提交或发布文件。要嵌入 README，可将所选 SVG 保存到被测仓库中的文档目录，再用相对路径引用。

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
