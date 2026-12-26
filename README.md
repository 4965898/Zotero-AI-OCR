# Zotero AI OCR

<p align="center">
  <img src="addon/content/icons/favicon.png" alt="AI OCR Logo" width="96" height="96">
</p>

<p align="center">
  <strong>AI OCR</strong> — 基于 AI 的 Zotero 文档 OCR 识别插件
</p>

<p align="center">
  <a href="https://github.com/4965898/Zotero-AI-OCR">GitHub</a> ·
  <a href="#安装">安装</a> ·
  <a href="#使用方法">使用方法</a> ·
  <a href="#配置说明">配置说明</a>
</p>

---

## 简介

**AI OCR** 是一款 Zotero 7/8/9/10/11 插件，支持调用 **PaddleOCR**、**MinerU**、**面壁智能 MiniCPM-OCR** 和 **AI 视觉大模型**对 PDF 文档和图片进行 OCR 识别，并将识别结果以 Markdown 笔记的形式附加到 Zotero 条目中。

### 主要特性

- 🤖 **多引擎支持** — PaddleOCR + MinerU + 面壁智能 + 12+ AI 视觉大模型平台
- 🧠 **AI 视觉模型** — 支持 OpenAI、Gemini、DeepSeek、通义千问、智谱 GLM、Kimi、月之暗面、Groq、Mistral、浦源书生、小米 MiMo、NVIDIA NIM 等平台
- 🔧 **自定义引擎** — 支持添加任意 OpenAI 兼容或 Gemini 兼容的 API 端点，可保存多个自定义引擎
- 📄 **识别指定页面** — 支持输入页码范围（如 1-5, 8, 10-12）对 PDF 的指定页面进行 OCR，特别适合大型文档
- 🔖 **AI 生成目录书签** — 自动定位目录页，AI 提取目录条目与层级，自动换算印刷页码偏移，一键生成可跳转的 PDF 书签（移植自 autoContents）
- ✏️ **自定义提示词** — 可为 AI 视觉模型设置自定义 OCR 提示词，灵活适配不同识别场景
- 📝 **Markdown 笔记** — 识别结果自动生成 Zotero 笔记，支持自定义命名模板
- ⚡ **异步 API** — PaddleOCR 引擎全面支持异步调用模式
- 🖼️ **图片注释 OCR** — 支持对 PDF 区域截图注释进行 OCR，结果以评论形式附加到注释
- 🔄 **批量识别** — 支持同时选择多个条目进行批量 OCR
- 🔁 **自动 OCR** — 可选在添加新 PDF 附件时自动触发识别
- ⚙️ **高级功能** — 每个引擎提供独立的高级选项（公式识别、表格识别、OCR 开关等）
- 🔗 **多端点管理** — 支持为每个引擎配置多个 API 端点，可切换活跃端点
- 🌐 **中英双语** — 完整的中文和英文界面

## 安装

1. 从 [Releases](https://github.com/4965898/Zotero-AI-OCR/releases) 页面下载最新版本的 `.xpi` 文件
2. 打开 Zotero（支持 Zotero 7 / 8 / 9 / 10 / 11），进入 **工具 → 插件**
3. 点击右上角齿轮图标，选择 **Install Add-on From File**
4. 选择下载的 `.xpi` 文件，确认安装
5. 重启 Zotero

## 使用方法

所有右键功能均已收纳进 **AI OCR** 次级菜单：右键条目 → **AI OCR**。

### 基本识别

1. 在 Zotero 中选中一个或多个包含 PDF 附件的条目
2. 右键点击 → **AI OCR** → **AI OCR 识别**
3. 等待识别完成，结果将自动添加为该条目的笔记

### 批量识别

1. 选中多个条目
2. 右键点击 → **AI OCR** → **批量 AI OCR 识别**
3. 插件将依次处理所有 PDF 附件

### 识别指定页面

1. 选中一个包含 PDF 附件的条目
2. 右键点击 → **AI OCR** → **识别指定页面**
3. 在弹出的对话框中输入页码范围（如 `1-5, 8, 10-12`）
4. 插件将仅识别指定页面，结果合并为一个笔记附加到条目上

> 💡 此功能特别适合超大型 PDF，可只对需要的几页或某个章节进行 OCR。PaddleOCR 和 AI 视觉模型均支持此功能，MinerU 暂不支持。

### AI 生成目录书签

为扫描版 PDF（自带目录页的中英文书籍）自动生成可跳转的书签：

1. 选中包含 PDF 附件的条目
2. 右键点击 → **AI OCR** → **AI 生成目录书签**，弹出「AI 识别目录」对话框：
   - **手动指定目录页**：直接输入目录所在的 PDF 页码（如 `3-4, 7`，注意是 PDF 页码而非印刷页码），或点选下方页面缩略图（前 40 页，与输入框双向同步）
   - **一键 AI 自动定位**：点击「AI 定位目录页」按钮，无需选择直接进入 AI 定位流程
   - **AI 自动定位**：留空直接点「开始 AI 识别」，由 AI 滑窗投票定位目录页
3. 点「开始 AI 识别」后弹窗关闭，各阶段（定位/提取/层级/偏移/写入）在右下角进度窗显示
4. 完成后在 PDF 阅读器左侧「目录」面板中即可点击跳转

> 💡 原理与 autoContents 一致：滑动窗口投票定位目录页、逐页提取 CSV 条目、首页 few-shot 判定层级、采样众数计算页码偏移、罗马数字前言页码单独处理。
>
> ⚠️ 注意：
>
> - 需使用 **AI 视觉模型** 或 **自定义引擎**（当前引擎为 PaddleOCR / MinerU / 面壁智能时会提示切换）
> - 非加密 PDF 直接原地写入书签；**加密 PDF**（读秀/超星扫描件等）无法原地写入，会询问是否生成「光栅化副本」（每页转为图片的新 PDF 附件），书签写入副本，原文件保持不变
> - 识别与调用均为 AI 视觉模型多轮调用，整本书约需 20-40 次 API 调用，请留意额度；过程中可随时右键 → **AI OCR** → **取消 OCR 任务** 中止
> - 若 PDF 已在阅读器中打开，写入书签后需重新打开标签页才能刷新目录

### 图片注释 OCR

1. 在 PDF 阅读器中，使用「选择区域」工具框选 PDF 某一区域，创建图片注释
2. 在左侧边栏找到该图片注释，可通过以下两种方式触发 OCR：
   - 点击注释标题行末尾的 **OCR** 按钮
   - 点击注释右上角 **三点菜单** → 选择 **OCR 识别此图片**
3. 等待识别完成，结果将以评论形式附加到该注释下方

> 💡 PaddleOCR 和 AI 视觉模型均支持此功能，MinerU 仅支持完整 PDF 文档，不支持图片注释识别。

### 切换引擎

- **方法一**：右键菜单 → **AI OCR** → **切换 OCR 引擎** → 选择目标引擎
- **方法二**：插件设置 → 顶部引擎下拉框

### 高级选项

右键菜单 → **AI OCR** → **OCR 高级选项** → 勾选/取消当前引擎支持的高级功能

## 配置说明

打开 **Zotero → 编辑 → 设置 → AI OCR** 进入插件设置。

### 通用设置

| 设置项       | 说明                                |
| ------------ | ----------------------------------- |
| OCR 引擎     | 选择识别引擎（顶部全局选择）        |
| 笔记命名规则 | 默认 / Zotero 命名规则 / 自定义模板 |
| 自动 OCR     | 新 PDF 附件添加时自动识别           |
| 并发数       | 批量识别时的并发数（1-10）          |

### AI 视觉模型配置

选择 AI 引擎后，在 **AI 视觉模型配置** 标签页中设置：

| 设置项       | 说明                                                                 |
| ------------ | -------------------------------------------------------------------- |
| API Key      | 对应平台的 API 密钥                                                  |
| 模型名称     | 可编辑下拉框，自动获取平台可用模型列表，也可手动输入其他视觉模型     |
| API Base URL | 默认已预填，一般无需修改                                             |
| 自定义提示词 | 留空使用默认提示词，填写后所有 AI 视觉模型和自定义引擎均使用该提示词 |

> 💡 各平台的 API Key 获取方式见下方引擎详情。

### 自定义引擎

在 **自定义引擎** 标签页中，可添加任意 OpenAI 兼容或 Gemini 兼容的 API：

| 设置项       | 说明                                                                                                            |
| ------------ | --------------------------------------------------------------------------------------------------------------- |
| 引擎名称     | 自定义显示名称                                                                                                  |
| API 完整地址 | 兼容两种填法：填到 base 即可（如 `https://api.example.com/v1`，自动拼接 `/chat/completions`），或填完整端点地址 |
| API Key      | 认证密钥                                                                                                        |
| 模型名称     | 可编辑下拉框，填好 API 地址后自动获取该地址下的模型列表，也可手动输入                                           |
| 最大 Tokens  | 默认 4096                                                                                                       |
| Temperature  | 默认 0.1                                                                                                        |

> 💡 插件会根据 URL 自动识别 API 格式：包含 `generativelanguage.googleapis.com` 的地址使用 Gemini 格式，其他地址使用 OpenAI 兼容格式。

### API 端点管理

为 PaddleOCR / MinerU / 面壁智能引擎配置 API 端点：

**PaddleOCR 引擎：**

- URL：`https://paddleocr.aistudio-app.com`
- Token：在 [AI Studio](https://aistudio.baidu.com/) 获取的 API Token

**MinerU 引擎：**

- URL：`https://mineru.net`
- Token：在 [MinerU 官网](https://mineru.net/apiManage/docs) 申请的 Bearer Token

**面壁智能引擎：**

- URL：`https://api.modelbest.ai`
- Token：在 [面壁智能开放平台](https://platform.modelbest.ai/) 申请的 API Key

> 💡 URL 只需填写域名部分，插件会自动拼接 API 路径。选用上述引擎且尚无端点时，会自动创建一条官方默认端点（URL 已预填，只需填入 Token）。

### 自定义命名模板

选择"自定义"命名规则后，可使用以下变量：

| 变量                    | 说明                 |
| ----------------------- | -------------------- |
| `{{ firstCreator }}`    | 第一作者             |
| `{{ authors }}`         | 所有作者（逗号分隔） |
| `{{ year }}`            | 出版年份             |
| `{{ title }}`           | 文献标题             |
| `{{ itemType }}`        | 条目类型             |
| `{{ attachmentTitle }}` | 附件标题             |

**参数修饰符**（支持单引号和双引号）：

| 参数       | 说明                     | 示例                                             |
| ---------- | ------------------------ | ------------------------------------------------ |
| `suffix`   | 添加后缀                 | `{{ year suffix=' - ' }}`                        |
| `prefix`   | 添加前缀                 | `{{ year prefix='(' }}`                          |
| `max`      | 最大数量（用于 authors） | `{{ authors max='1' suffix=' et al.' }}`         |
| `truncate` | 截断长度                 | `{{ title truncate='50' }}`                      |
| `case`     | 大小写转换               | `case='upper'` / `case='lower'` / `case='title'` |

**示例模板：**

```
{{ firstCreator suffix=' - ' }}{{ year suffix=' - ' }}OCR Result
{{ authors max='1' suffix='_' }}{{ year }}_{{ title truncate='30' }}
```

## 引擎详情

### AI 视觉模型引擎

插件支持以下 AI 平台的视觉大模型，将 PDF 逐页渲染为图片后发送给模型进行 OCR：

| 引擎       | 平台       | 默认模型                                        | API Key 获取                                    |
| ---------- | ---------- | ----------------------------------------------- | ----------------------------------------------- |
| OpenAI     | OpenAI     | `gpt-4o`                                        | [平台设置](https://platform.openai.com/)        |
| Gemini     | Google     | `gemini-2.5-flash`                              | [AI Studio](https://aistudio.google.com/)       |
| DeepSeek   | DeepSeek   | `deepseek-chat`                                 | [开放平台](https://platform.deepseek.com/)      |
| 通义千问   | 阿里云     | `qwen-vl-max`                                   | [百炼平台](https://bailian.console.aliyun.com/) |
| 智谱 GLM   | 智谱 AI    | `glm-4v-flash`                                  | [开放平台](https://open.bigmodel.cn/)           |
| Kimi       | 月之暗面   | `moonshot-v1-auto`                              | [开放平台](https://platform.moonshot.cn/)       |
| Ollama     | 本地部署   | `qwen2.5vl:7b`                                  | 无需 Key                                        |
| OpenRouter | OpenRouter | `qwen/qwen3-vl-235b-a22b-instruct:free`         | [平台设置](https://openrouter.ai/)              |
| Groq       | Groq       | `meta-llama/llama-4-maverick-17b-128e-instruct` | [控制台](https://console.groq.com/)             |
| Mistral AI | Mistral    | `mistral-ocr-latest`                            | [平台设置](https://console.mistral.ai/)         |
| 浦源书生   | 浦源       | `internvl3.5-241b-a28b`                         | [开放平台](https://chat.intern-ai.org.cn/)      |
| 小米 MiMo  | 小米       | `mimo-v2.5`                                     | [开放平台](https://xiaomimimo.com/)             |
| NVIDIA NIM | NVIDIA     | `moonshotai/kimi-k2.6`                          | [NIM 平台](https://build.nvidia.com/)           |

> 💡 AI 视觉模型引擎不支持原生 PDF 输入，插件会自动将 PDF 逐页渲染为图片后发送。你也可以在模型名称中填入该平台支持的其他视觉模型。

### PaddleOCR 引擎

| 引擎             | 说明                    | 高级功能                                                                         |
| ---------------- | ----------------------- | -------------------------------------------------------------------------------- |
| PP-OCRv6         | 基础文字识别            | 方向矫正、扭曲矫正、文本行方向                                                   |
| PP-StructureV3   | 文档结构解析（布局 v3） | 方向矫正、扭曲矫正、文本行方向、图表识别、印章识别、表格识别、公式识别、版面分析 |
| PP-StructureV4   | 文档结构解析（布局 v4） | 方向矫正、扭曲矫正、文本行方向、图表识别、印章识别、表格识别、公式识别、版面分析 |
| PaddleOCR-VL-1.6 | 增强视觉语言模型        | 方向矫正、扭曲矫正、图表识别                                                     |
| PaddleOCR-VL-1.8 | 增强视觉语言模型        | 方向矫正、扭曲矫正、图表识别、页面几何形变矫正                                   |

### 面壁智能引擎

| 引擎          | 说明                             | 高级功能               |
| ------------- | -------------------------------- | ---------------------- |
| ModelBest-OCR | MiniCPM-OCR-1.0 文档解析（免费） | 图片方向矫正、印章识别 |

> 面壁智能 document-parse 模型免费提供。PDF 由服务端按页解析（最多 500 页，144 DPI），无需客户端渲染，加密扫描件同样适用；单图走同步接口直传识别。

### MinerU 引擎

| 引擎            | 说明                 | 高级功能                     |
| --------------- | -------------------- | ---------------------------- |
| MinerU-pipeline | 文档解析（默认模型） | OCR 识别、公式识别、表格识别 |
| MinerU-vlm      | 文档解析（推荐模型） | OCR 识别、公式识别、表格识别 |
| MinerU-HTML     | HTML 文档解析        | 无                           |

> MinerU 引擎仅支持异步 API，文件大小限制 200MB，页数限制 200 页。

## 项目结构

```
src/
├── index.ts                    # 入口文件
├── addon.ts                    # 插件类定义
├── hooks.ts                    # 生命周期钩子（窗口钩子、偏好观察者）
├── utils/
│   ├── prefs.ts                # 偏好设置工具（含自定义引擎管理）
│   ├── window.ts               # 取触发操作的窗口及其选中条目
│   ├── locale.ts               # 本地化工具
│   ├── toc-algorithms.ts       # 目录书签纯算法层（CSV 修复/罗马数字/层级树，可单测）
│   └── ztoolkit.ts             # ZToolkit 创建
└── modules/
    ├── ocr-engine.ts           # OCR 引擎核心逻辑（AI 平台配置与调用）
    ├── context-menu.ts         # 右键菜单与 OCR 处理
    ├── toc-generator.ts        # AI 生成目录书签（定位目录页/提取/层级/偏移/写入）
    ├── toc-preflight.ts        # 目录页预选弹窗
    ├── annotation-ocr.ts       # 图片注释 OCR（侧边栏按钮）
    ├── auto-ocr.ts             # 自动 OCR 功能
    └── preferenceScript.ts     # 偏好设置面板逻辑（含自定义引擎管理）

addon/
├── bootstrap.js                # 插件引导（注册 chrome、加载主脚本）
├── manifest.json               # WebExtension 清单
├── prefs.js                    # 默认偏好设置
├── content/
│   ├── preferences.xhtml       # 设置面板 UI
│   ├── prefs-init.js           # 设置面板加载器
│   ├── zoteroPane.css          # 样式
│   └── icons/                  # 图标
└── locale/
    ├── zh-CN/                  # 中文本地化
    └── en-US/                  # 英文本地化

test/                           # 由 `npm test` 打进测试运行器，在真实的 Zotero 里执行
├── startup.test.ts             # 启动冒烟
├── toc-algorithms.test.ts      # 目录算法单元测试
├── context-menu.test.ts        # 右键菜单真实 UI 测试
└── preferences.test.ts         # 设置面板真实 UI 测试
```

## 更新日志

### v1.14.0

- 🆕 **适配 Zotero 11 正式版** — Zotero 11 已于 2026-12-21 发布（Mozilla 平台由 Firefox 140 升至 153，新增多个主窗口与多个库标签页）。v1.12.0 是对照 beta 做的预适配，本版逐条对照正式版源码与官方迁移文档复核并补齐，Zotero 7 / 8 / 9 / 10 行为不变
  - **子菜单按窗口填充**：「切换引擎」「高级选项」此前借全局「活动窗口」的文档生成。Zotero 11 的 `onMainWindowLoad` 早于该窗口库视图的创建，多窗口时新窗口的这两个子菜单会是空的；现在每个窗口填自己的
  - **操作作用于触发它的窗口**：右键菜单的各项识别与目录书签，改为读取菜单所在窗口的选中条目，不再依赖全局「活动窗口」（多窗口 / 多库标签下它可能指向别的窗口）
  - **菜单图标**：Zotero 11 起 XUL 菜单图标改由 `--menuitem-icon` 渲染，只设 `list-style-image` 会丢失图标；现在两者同时设置
  - **高级选项开关**：改按 `hasAttribute("checked")` 读取勾选状态。Zotero 11 的 `checked` 是纯存在性布尔属性，旧的 `getAttribute("checked") === "true"` 在属性值不是 `"true"` 时会把每次点击都存成关闭
  - **设置页显隐**：补上 v1.12.0 漏掉的两处——「自定义命名模板」输入行在 Zotero 11 下选了「自定义」也不会出现
  - **脚本加载**：bootstrap.js 统一走 `loadSubScriptWithOptions({ allowUnsafeURL: true })`（Zotero 7 起可用），不再依赖 Zotero 暂时开启的兼容开关，也避免主脚本加载失败时被重复执行
  - **启动提示只显示一次**：Zotero 11 每新开一个主窗口都会触发窗口钩子，此前每次都会弹「插件已就绪」
  - **ztoolkit 全插件共用一份**：不再在窗口钩子里重建，关闭某个窗口时也不再对共用实例做整批注销（多窗口下会波及其他窗口），反复开关窗口不再累积监听器
  - **统一的刷新入口**：引擎 / 高级功能 / 自定义引擎三项偏好任一变化，所有主窗口的「切换引擎」「高级选项」子菜单都由偏好观察者统一刷新
  - `strict_max_version` 维持 `11.*`（Zotero 官方在 dev 列表确认该写法覆盖整个 11 系列）
- 🐛 **设置页跟随外部切换的引擎** — 设置页注册的偏好观察者因键名与回调形式写错，在所有 Zotero 版本里都从未生效（每打开一次设置页还会遗留一个观察者）；现在引擎在右键菜单里被切换时，已打开的设置页会同步到新引擎，关闭设置页后也不再被插件持有
- 🐛 **PDF 已有未加载的阅读器标签页时不再报「无法获取 PDF 渲染环境」** — 此时 `Zotero.Reader.open()` 只选中该标签页并返回 `undefined`，AI 视觉引擎与目录书签的页面渲染会直接失败；现在改为等待该标签页的阅读器就绪后复用，且不关闭用户自己的标签页
- 🧪 **新增在 Zotero 内运行的真实 UI 测试** — 右键菜单的注册、图标、子菜单刷新、点击切换引擎、新旧两种勾选写法、自定义引擎、卸载后重载；以及真实打开设置页验证显隐与引擎同步（共 10 个，`npm test`）
  - 验证范围：以上改动已在 Zotero 9.0.6 真机上通过全部 42 个用例（同一组测试在 v1.13.2 上有 7 个失败）；Zotero 11 上的适配为对照正式版源码逐条完成，**尚未在真实的 Zotero 11 上运行验证**，遇到问题请提 issue

### v1.13.2

- 🐛 **修复自定义引擎 + 思考型模型时目录条目提取报「extract CSV invalid」** — 自定义引擎此前从未发送「关闭模型思考」参数，思考型模型（如 GLM-5.3-Flash）会把 `max_tokens` 全部耗在 `reasoning_content` 上（`finish_reason: length`），正文为空，导致 CSV 解析失败
  - 自定义引擎调用统一携带 `thinking: {type: "disabled"}` 与 `enable_thinking: false`，端点不支持时自动去掉参数重试
  - 若模型仍只返回思考内容，错误信息直接提示「思考内容耗尽输出上限」，不再显示难以理解的 `extract CSV invalid`

### v1.13.1

- 🐛 **修复自定义引擎目录识别报「自定义引擎未找到」** — v1.11.0 引入的 `getVisionChatConfigForEngine` 在查找自定义引擎时错误地截掉了 `custom-` 前缀，而自定义引擎存储的 ID 本身带该前缀，导致 AI 目录识别（生成 PDF 书签）始终找不到已配置的自定义引擎；普通 OCR 路径不受影响。现在按完整 ID 查找，与 OCR/连接测试路径一致

### v1.13.0

- 🆕 **PaddleOCR-VL 1.8** — 新增 `PaddleOCR-VL-1.8` 引擎，与现有 `PaddleOCR-VL-1.6` 并存，可在设置与右键菜单中切换
  - 采用 PP-DocLayoutV4 版面分析，原生支持四点框（Polygon）与阅读顺序预测，复杂报纸、古籍、手写稿、拍照文档的版面定位更准确
  - 新增「页面几何形变矫正」（`useLayoutDeform`）高级开关，默认开启；自动估计平移、旋转、错切、透视参数并矫正裁图，提升下游识别精度
  - 基础识别能力提升：OmniDocBench v1.6 得分 97.44%，生僻字识别精度由 47.92% 提升至 98.91%，并新增 8 种中国少数民族文字支持
- 🆕 **PP-StructureV4 布局引擎** — 新增 `PP-StructureV4` 引擎（文档结构解析 · 布局 v4），与 PP-StructureV3 并存，可在设置与右键菜单中切换

### v1.12.0

- 🆕 **适配 Zotero 10 / 11** — 声明支持范围扩展至 Zotero 7 / 8 / 9 / 10 / 11，旧版本行为不变
  - `strict_max_version` 从 `9.*` 提升至 `11.*`（Zotero 正式版仍强制校验兼容上限，beta 版不校验）
  - **Zotero 11 脚本加载**：Firefox 148+ 拒绝对 `file:`/`jar:` URI 的 `loadSubScript`，bootstrap.js 改为失败时以 `loadSubScriptWithOptions({ allowUnsafeURL: true })` 重试（Zotero 10 及更早版本走原路径，不受影响）
  - **XUL 布尔属性**：Zotero 11 起 `hidden`/`disabled`/`checked` 为纯存在性属性，`setAttribute("hidden", "false")` 仍会隐藏元素——设置页两处表单显隐改用 `.hidden` 布尔属性
  - **偏好设置面板**：移除内联 `onload` 事件处理器，改走官方 `Zotero.PreferencePanes.register({ scripts })` 机制（Zotero 11 计划强制的 Chrome 基线 CSP 会拦截内联事件处理器；面板脚本由 Zotero 自行加载并处理 `allowUnsafeURL`）
  - **右键菜单完整注销**：新增 `unregisterContextMenu`，在库视图 `onMainWindowUnload` 与插件停用时移除全部菜单元素——Zotero 11 要求 unload 完整撤销 load（窗口可反复加载/卸载库视图），Zotero 10 的 MenuManager 自动清理也不覆盖本插件的原生 DOM 注册方式
  - **依赖升级**：`zotero-plugin-toolkit` 5.2.0 → 6.0.0（移除全局模块，插件未使用）、`zotero-plugin-scaffold` 0.8.8 → 0.9.4
  - 🐛 **图片注释 OCR 评论改为纯文本** — 注释评论是纯文本字段，旧版写入的 `<strong>OCR (引擎):</strong><br/><p><h2>…</h2></p>` 会原样显示；现在仅追加识别文本本身（自动剥离标题/粗体/链接等格式标记与表格分隔行），不再带引擎前缀与 HTML；再次 OCR 时会顺带把旧版本写入的 HTML 评论还原为纯文本
  - **兼容性审查结论**：未使用 Zotero 10 移除的单数选择器（`getCollectionTreeRow` / `getSelectedCollection` 等）、`Zotero.HTTP.download`、`Zotero.CookieSandbox`、`fulltextWord` 搜索条件；右键菜单锚点 `zotero-itemmenu`、Reader 事件 API（`createAnnotationContextMenu` / `renderSidebarAnnotationHeader`）、`Zotero.Promise` 在 Zotero 11 源码中均保留

### v1.11.0

- 🔖 **AI 生成目录书签** — 将本机工具 [autoContents](https://github.com/4965898/autoContents) 的"AI 识别目录并生成书签"能力移植进插件，扫描版 PDF 一键生成可跳转书签
  - **滑窗定位目录页**：前 20 页按 4 页窗口步进扫描、窗口投票，冲突页单页仲裁，取最长连续区间；未命中自动向后扩展（上限 100 页）
  - **逐页提取目录条目**：视觉模型按 CSV 输出标题与页码，含全角逗号修复、引导点剔除、null 页码回填等忠实移植的修复逻辑
  - **层级判定**：以首页目录图及其 CSV 为 few-shot 示例判定篇/章/节层级，跨页层级对齐 + 全局归一化
  - **印刷页码偏移换算**：正文随机采样 5 页识别"物理页 - 印刷页"偏移取众数（弱票自动加采 5 页）；目录含罗马数字页码时另采样前 20% 页计算前言偏移
  - **写入书签**：pdf-lib 手工构建 `/Outlines` 书签树直接写回原 PDF（根节点"目录"自动生成）；加密 PDF（读秀/超星）无法原地写入时，询问后生成"光栅化副本"新附件并写入书签，原文件不动
  - 全流程可在右键 → **取消 OCR 任务** 中安全中止，进度窗分阶段显示
  - **生成前弹窗手动指定目录页**：参照 sumatrapdf-plus 的交互，弹出「AI 识别目录」对话框——输入目录页 PDF 页码或点选页面缩略图（前 40 页，双向同步），留空或点击「AI 定位目录页」按钮则 AI 自动定位；定位不准时无需碰运气重跑
  - **结果提示**：进度窗从启动即显示各阶段进展；成功提示停留 8 秒，失败除进度窗外额外弹模态提示，不再错过结果
- 🪄 **右键菜单收纳** — 所有功能收进「AI OCR」次级菜单（带插件图标），原「切换 OCR 引擎」「OCR 高级选项」降为第三级，不再占用右键菜单版面
- 🧩 **通用视觉对话核心** — 从单图 OCR 调用中抽取 `callVisionChat` 通用图文消息函数，OCR 原路径行为不变；目录生成的 prompt 夹图、多图 few-shot 布局复用同一核心（含关闭思考参数、重试、思考内容剥离）
- 🧪 **纯算法层单测** — 目录 CSV 修复、罗马数字转换、连续区间合并、层级树构建等纯逻辑抽至 `toc-algorithms.ts` 并补充单元测试

### v1.10.0

- 🆕 **面壁智能 MiniCPM-OCR 引擎** — 接入面壁智能开放平台免费提供的 document-parse 文档解析 API
  - PDF 走异步任务接口，由服务端按页解析（最多 500 页，144 DPI），不依赖客户端渲染，加密扫描件同样适用
  - 单图（图片注释 OCR、指定页兜底）走同步接口，直传 base64 图片，无需先上传文件
  - 支持高级选项：图片方向矫正（upright，自适应旋转）、印章识别（recognize_seal）
  - 在「API 端点管理」中配置：URL 填 `https://api.modelbest.ai`，Token 填开放平台申请的 API Key
- 🗑️ **移除无问芯穹平台** — 从引擎列表和配置中移除 AI-Infinigence（该平台不再维护）
- 🔁 **浦源书生切换 API 地址** — API Base 由 `https://chat.intern-ai.org.cn/api/v1` 更换为 `https://discovery-api.intern-ai.org.cn/v1`（在设置中自定义过 API 地址的用户需同步更新）
- ⚡ **模型名称支持自动获取** — AI 视觉模型配置与自定义引擎的「模型名称」均改为可编辑下拉框，自动拉取可用模型列表（OpenAI 兼容平台走 `/models`，Gemini 走 listModels 并过滤视觉模型，Ollama 走本地 `/api/tags`），切换引擎或修改 API Key / API 地址后自动刷新；平台未开放列表接口（如豆包）时仍可手动输入
- 🐛 **修复 MinerU 高级开关无法关闭** — 此前取消勾选"启用公式识别"等开关后，请求中不携带该字段，服务端默认值照常生效；现在所有引擎显式传递布尔值，取消勾选真正生效
- 🔧 **自定义引擎地址兼容两种填法** — API 地址填裸 base（如 `http://127.0.0.1:3066/v1`）或完整端点地址均可：识别调用会自动拼接 `/chat/completions`，与模型列表获取的归一化规则一致
- 🗑️ **移除残留的同步 API 模式** — v1.7.0 起 PaddleOCR 仅支持异步，设置中早已隐藏的"API 模式"选择器及相关死代码（含一条引用了不存在路径的断链）一并清除
- 🤝 **统一友好错误提示 + 自动重试** — 所有引擎的 HTTP 错误按状态码转换为可操作提示（认证失败 / 额度不足 / 限流 / 文件过大等）；429、5xx 与网络错误自动退避重试（GET 2 次、POST 1 次）
- ⏹️ **任务取消** — 右键菜单新增「取消 OCR 任务」，正在进行的轮询与逐页识别会在检查点安全中止，进度窗显示"识别已取消"
- 🪄 **端点自动预填** — 选用 PaddleOCR / MinerU / 面壁智能且尚无端点时，自动创建官方默认端点，URL 预填只需填 Token
- 🌐 **界面文案 i18n** — 右键引擎菜单、设置引擎下拉与提示项全部走语言文件，补齐英文翻译
- 🖼️ **批量 OCR 图片注释** — 新增右键菜单入口，一次性识别所选条目（含子附件）下的全部图片注释，结果逐条追加到注释评论，单条失败不中断
- 🧹 **代码质量** — TypeScript 类型检查由 53 个错误清零并纳入 CI；prettier / eslint 存量问题全部修复

### v1.9.7

- 🐛 **关闭/剥离模型思考内容** — 修复思考型模型（豆包、InternVL、Qwen3、GLM-4.5+ 等）把推理过程混入 OCR 结果的问题，双层处理：
  - **请求层关闭思考**：对支持该参数的平台自动附加关闭思考参数（豆包/智谱 `thinking: {type: "disabled"}`、阿里/硅基流动 `enable_thinking: false`、OpenRouter `reasoning: {enabled: false}`）；若平台/模型不支持该参数导致请求失败，自动去掉参数重试一次
  - **响应层剥离兜底**：所有引擎（含不支持关闭参数的平台与自定义引擎）的识别结果统一剥离思考标签（完整块、未闭合尾随块）并解开 answer 标签包裹；Gemini 格式额外过滤带 thought 标记的思考 parts
  - 附带收益：关闭思考后响应更快、token 消耗更少

### v1.9.6

- 🐛 **修复 AI 视觉模型整本识别返回"空白图片"** — 修复使用 AI 视觉模型引擎（浦源书生、豆包等）识别 PDF 时，所有页面被识别为"这是一张空白的纯白色图片"的问题
  - **根因**：PDF 页面渲染走的 `getDocument({data})` 重新解析路径，对加密 PDF（读秀/超星扫描件）会静默产出空白图片；AI 模型只是如实描述了收到的空白图
  - **修复方案**：改为直接复用 Zotero 阅读器中 pdf.js viewer 已加载的文档对象（`PDFViewerApplication.pdfDocument`）渲染页面——viewer 打开时已完成解密，渲染结果与屏幕显示完全一致
  - 该方案作为最高优先级渲染路径，原有的 getDocument、iframe sandbox、chrome compartment 三级回退全部保留
  - 同时惠及：AI 引擎指定页识别的逐页渲染兜底、自定义引擎的 PDF 识别
- ⚡ 后台 Reader 的等待逻辑优化：pdfDocument 就绪即继续，不再干等 pdfjsLib

### v1.9.5

- 🐛 **修复"识别指定页面"返回空内容** — 修复 PaddleOCR 引擎识别指定页面后，笔记仅有页码标题而无正文的问题
  - **根因一（加密 PDF）**：读秀/超星等来源的扫描 PDF 通常带有空口令加密，pdf-lib 无法解密抽页；此前抽页失败会被静默回退到逐页图片渲染，导致用户无感知地拿到空结果。现已在抽页前检测加密状态，加密 PDF 自动改传原始完整 PDF（服务端可正常解密识别），按页返回后再过滤出请求页码
  - **根因二（空白渲染）**：页面渲染画布原先创建在阅读器外层窗口，与 pdf.js 分属不同 compartment，跨安全边界传参导致渲染出空白图片。现改为在 pdf.js 所在 iframe 内创建画布（同 compartment），从根源修复
  - **三层递进策略**：抽取指定页生成临时 PDF 上传 → 加密 PDF 或结果无文本时自动改传原始完整 PDF 并按页码过滤 → 逐页渲染仅作最后兜底，任何一种 PDF 都能拿到可靠结果
- ⚡ **指定页识别性能优化** — PaddleOCR 引擎由每页一次 API 调用合并为整份一次调用，减少排队等待与配额消耗
- 📝 此前版本的"识别指定页面"依赖 pdf.js 跨 compartment 渲染，对部分 PDF（尤其加密扫描件）会静默产出空白图片，本版本彻底重构了该链路

### v1.9.4

- 🐛 **修复右键菜单消失** — 修复升级 toolkit 5.2.0 后右键菜单不显示的问题
  - toolkit 5.2.0 完全移除了 `Menu` 类，原 `ztoolkit.Menu.register` 调用全部抛异常
  - 改用 Zotero 原生 DOM API（`createElementNS`）注册菜单项，恢复全部 5 个右键菜单
- 🐛 **修复启动提示窗不自动关闭** — 修复启动时进度窗口停留不消失的问题
  - 用 `try/finally` 确保 `startCloseTimer` 始终执行，避免异常中断导致窗口停留
  - 替换已废弃的 `Zotero.Promise.delay` 为标准 `setTimeout`

### v1.9.3

- 🆕 **Zotero 8/9 兼容** — 扩展支持范围至 Zotero 7 / 8 / 9
  - `strict_max_version` 从 `8.*` 提升至 `9.*`
  - 升级 `zotero-plugin-toolkit` 至稳定版 5.2.0（适配 `ZoteroToolkit` 新导入路径）
  - 升级 `zotero-types` 至稳定版 4.1.3、`zotero-plugin-scaffold` 至 0.8.8
  - 移除所有 beta 依赖，全面采用稳定版

### v1.9.2

- 🐛 **修复图片注释 OCR 无响应** — 修复点击 OCR 按钮毫无反应的问题
  - 修复注释 ID 解析 bug：`params.annotation.id` 始终为 Zotero 条目 key（8 位字母数字字符串），原 `parseInt` 逻辑会对以数字开头的 key（约 28%）误判为数字 ID，导致查找失败
  - 改用 `Zotero.Items.getByLibraryAndKey` 直接查找，与 Zotero 官方 `reader.js` 实现保持一致
  - 修复跨 compartment 场景下 `stopPropagation` 异常导致的静默失败
- 🆕 **新增三点菜单入口** — 图片注释 OCR 现可通过注释右上角三点菜单触发，与 Zotero 原生交互一致
- ⚡ **优化图片获取** — 优先使用 `params.annotation.image` 中已加载的 data URI，避免冗余 `toJSON` 调用

### v1.9.0

- 🆕 **PP-OCRv6 支持** — 升级 PaddleOCR 引擎至最新 PP-OCRv6 模型，替换原有 PP-OCRv5
- 📈 PP-OCRv6 相比 v5 提供更高精度和更广泛的语言支持

### v1.8.0

- 🖼️ **图片注释 OCR** — 新增对 PDF 区域截图注释的 OCR 功能
  - 在 PDF 阅读器左侧边栏的图片注释标题行末尾显示 OCR 按钮
  - 点击按钮即可对截图注释进行 OCR 识别
  - 识别结果以评论形式附加到注释下方
  - 支持 PaddleOCR 和所有 AI 视觉模型引擎（MinerU 不支持单张图片识别）

### v1.7.0

- ⚡ PaddleOCR 全面适配异步 API，移除同步模式
- 🔄 升级 VL-1.5 至 VL-1.6
- 🐛 修复页面范围 OCR 的 PDF 渲染问题

### v1.6.0

- 📄 新增识别指定页面功能 — 支持输入页码范围（如 1-5, 8, 10-12）
- ✏️ 新增自定义提示词 — 可为 AI 视觉模型设置自定义 OCR 提示词
- 🔄 更新多个引擎的默认模型

### v1.5.0

- 🤖 初始公开版本
- 🧠 支持 PaddleOCR、MinerU 和 12+ AI 视觉大模型平台
- 🔧 支持自定义引擎（OpenAI 兼容 / Gemini 兼容）
- 🔄 支持批量识别和自动 OCR
- ⚙️ 支持高级选项（公式识别、表格识别等）
- 🌐 中英双语界面

## 开发

### 环境要求

- Node.js >= 18
- npm >= 9
- Zotero 7 / 8 / 9 / 10 / 11

### 构建与调试

```bash
# 安装依赖
npm install

# 开发模式（自动重载）
npm start

# 构建 XPI
npm run build

# 代码检查
npm run lint:check

# 自动修复
npm run lint:fix
```

构建产物位于 `.scaffold/build/` 目录。

## 致谢

- [PaddleOCR](https://github.com/PaddlePaddle/PaddleOCR) — 百度飞桨 OCR 引擎
- [MinerU](https://github.com/opendatalab/MinerU) — 开源文档解析引擎
- [zotero-plugin-template](https://github.com/windingwind/zotero-plugin-template) — Zotero 插件开发模板
- [zotero-plugin-toolkit](https://github.com/windingwind/zotero-plugin-toolkit) — Zotero 插件开发工具库

## 许可证

[AGPL-3.0-or-later](LICENSE)

## 赞助

如果你觉得本插件不错，可以请我喝杯咖啡 ☕

<p align="center">
  <img src="doc/images/alipay.jpg" alt="支付宝" width="200">
</p>

---

<p align="center">
  Developed by <a href="https://github.com/4965898">Daxoel</a> · <a href="https://github.com/4965898/Zotero-AI-OCR">GitHub</a>
</p>
