# MaaPipelineStats

从 [MaaFramework](https://github.com/MaaXYZ/MaaFramework) 的任务入口出发，查看哪些步骤使用框架内置能力，哪些交给了 Agent 或外部命令。可在本地运行，也可以作为 GitHub Action 生成报告。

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
| `report.md` | 逐任务查看入口、分支、判定、节点样例与未解析引用 |
| `report.json` | 查看完整文件清单、资源层顺序、任务证据及原始计数 |
| `summary.svg` | 在 README 中展示两项指标与任务分布 |
| `badge.svg` | 展示任务平均内置占比和可判定数，例如 ![示例徽章](examples/report/badge.svg) |

## 怎么看结果

先看**任务构成**。若入口直接把工作交给 Python、Go 或其他 Agent，只有 `Custom`、`Command` 或 `Shell` 执行证据，这个任务会归为「仅外部」。同样使用 Python 的项目，如果由 Pipeline 负责识别、操作和分支，只在局部使用自定义组件，报告会列出两类证据和分支数。

| 判定 | 任务入口静态可达的内容 |
| --- | --- |
| 仅内置 | 有 OCR、模板匹配、点击、滑动等内置识别或动作，未发现外部执行 |
| 混合 | 同时发现内置和外部执行 |
| 仅外部 | 只有外部执行证据，仍可能存在 Pipeline 分支和跳转 |
| 待确认 | 存在未解析引用、未知类型，或只有空操作与流程控制 |

### 任务平均内置占比

对单个任务，令 **B** 为具备内置识别或动作的可达节点数，**E** 为具备外部识别或动作的可达节点数。任务内按节点名去重，分别统计两类证据。一个节点如果用 Custom 识别再 Click，就给 B 和 E 各加 1。纯跳转、DirectHit、DoNothing、StopTask 不增加任一项。

每个可判定任务先算 `B / (B + E)`，再对这些比例取算术平均。待确认任务单独列出，完全无法判定时显示破折号。可判定数始终和结果一起展示。

例如，一个任务有 150 个内置节点，另一个只有 1 个调用脚本的节点。两者等权得到 **50%**。直接合并节点会得到 99.3%，掩盖第二个任务完全委托给脚本的事实。示例项目还包含一个混合任务和一个预留入口，结果是 `(100% + 50% + 0%) / 3 = 50%`，可判定 3/4。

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
| `--out <目录>` | 写入四份报告，可覆盖同名报告。相对于当前命令行目录 |

输入路径相对于被测项目根目录。Git 工作树读取已跟踪路径的当前文件内容，包含未提交编辑。普通目录递归读取常规文件。不会跟随软链接或自动检出子模块。

默认发现 `agent/`、`agents/`、`assets/agent/` 等目录，以及带有相应项目标记的根级 Go、Python、Rust 布局。支持 Go、Python、C/C++、C#、JS/TS、Rust、Java、Kotlin、Lua、Swift、Dart 等源码。检测规则见 [sources.js](src/sources.js)。特殊布局请核对 JSON 的 `sources.agentFiles` 和 `sources.pipelineFiles`。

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

Action 已打包依赖，自动写入 Job Summary。可选输入 `interface`、`resource`、`controller` 与 CLI 一致。`agent-roots`、`pipeline-roots` 和 `exclude` 每行写一个路径。输出 `builtin-percent`、`pipeline-percent` 是不带百分号的 0–100 数值，不可用时为空。另有 `task-count`、`assessed-count` 和 `delegated-count`。

默认流程只生成报告，不提交或发布文件。要嵌入 README，可将所选 SVG 保存到被测仓库中的文档目录，再用相对路径引用。

## 静态分析边界

- 按 [PI V2](https://github.com/MaaXYZ/MaaFramework/blob/main/docs/en_us/3.3-ProjectInterfaceV2.md) 读取主文件和 `import` 下的任务。按资源与控制器筛选，依次应用资源层、控制器附加层及任务自身的 `pipeline_override`。不把 preset、pretask 或选项枚举项当作任务。
- 按 [Pipeline 协议](https://github.com/MaaXYZ/MaaFramework/blob/main/docs/en_us/3.1-PipelineProtocol.md) 解析新旧格式、组合识别、命名子识别、`next`、`on_error`、`interrupt`、`JumpBack` 与锚点。每个任务独立遍历。循环去重，禁用节点、零次命中上限节点、StopTask 后继和同组无条件命中后的候选不增加执行证据。
- 分支节点按可到达两个或更多不同执行后继的节点计数，包括错误路径。跨节点锚点取当前任务可达赋值的并集，无法复现运行时先后顺序。
- 不展开选项及其默认值、`default_pipeline.json`、运行时改图、Custom 内部回调或 Agent 反向启动的任务。仅通过这些路径触发的能力可能被漏计。重复设置任务入口、共享公共节点或拆分节点也会影响等权结果。
- 无 PI 时仍可统计源码体积。需要实际任务入口才能计算任务平均内置占比。损坏的 JSONC 或缺失的导入文件会中止分析，避免默默漏算。

## 开发与验证

```sh
npm ci --ignore-scripts
npm test
npm run build
npm run demo
npm run check
```

`npm run check` 运行测试，并检查打包后的 Action 和演示报告能否复现。CI 还会执行本仓库的 Action，核对输出变量及四份报告。
