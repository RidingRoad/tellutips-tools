# TelluTips 工具箱

网站：https://tools.tellutips.com/

源码：https://github.com/RidingRoad/tellutips-tools

面向 `https://tools.tellutips.com` 的纯静态免费在线工具集合。无需后端、数据库或 API 密钥。二维码库随站点托管，不依赖外部服务。浏览器本地计算，不上传工具输入内容。

## 本地运行

需要 Node.js 22 或更高版本；测试还需要 Python 3（用于独立校验 ZIP），无需 npm install。

```sh
npm test
npm run build
npm run dev
```

打开 http://127.0.0.1:4173 。编辑源码后重新运行 npm run build 并刷新浏览器。dist 为构建产物，不要直接编辑。

## 已实现工具

JSON 格式化/压缩、Base64 编解码（支持 Unicode）、URL 参数编解码、时间戳转换、文本统计/去重/大小写、密码生成、UUID v4 批量生成、SHA 哈希、颜色格式转换、图片批量压缩/缩放/转换/命名/ZIP 打包、进制转换（BigInt）、Slug 生成。

首页支持搜索、分类、空状态及 `/` 搜索快捷键。每款工具均有静态 HTML 地址、标题、描述和 canonical；构建生成 sitemap.xml、robots.txt 和 404 页面。

## GitHub Pages 发布

1. 在自己的 GitHub 账号下创建仓库（例如 tellutips-tools）。GitHub Free 方案使用公开仓库。把本目录源码提交到 main 分支，不要上传服务器信息、密钥或其他项目文件。
2. 在仓库 Settings → Pages → Build and deployment 中选择 GitHub Actions。
3. 推送 main 或手动运行 Deploy GitHub Pages 工作流。工作流自动测试、构建并发布 dist。
4. 在 Settings → Pages → Custom domain 中设置 tools.tellutips.com。建议先完成 GitHub 账号下的域名验证。
5. 在 tellutips.com 的 DNS 管理平台添加如下记录（若已有 tools 记录，先确认用途再修改）：

| 类型 | 主机记录 | 记录值 |
| --- | --- | --- |
| CNAME | tools | ridingroad.github.io |

记录值不包含 https://，不包含仓库名称，也不是 *.pages.github.io。先绑定 GitHub Pages 自定义域名，再添加 DNS 记录。等待 DNS 和证书生效后，勾选 Enforce HTTPS。

使用 Actions 发布时，必须在 Pages 设置中绑定域名，dist/CNAME 本身不能代替此设置。站点使用根路径资源，适用于 tools.tellutips.com 或用户名.github.io 根站点；未经修改不适用于 github.io/仓库名/ 子路径预览。

官方说明：https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site

## 代码结构

- tools.js：工具注册表、可单独测试的核心转换逻辑
- app.js：主页与工具交互
- style.css：响应式布局
- build.mjs：静态页面生成器
- serve.mjs：仅本地回环地址的预览服务器
- tools.test.js：Unicode、整数精度、颜色、Slug、密码边界测试
- .github/workflows/pages.yml：GitHub Pages 自动部署

添加工具时，在注册表加入元信息，并在 app.js 实现对应界面与处理函数。

## 已知边界

- JSON 使用原生 JSON.parse，重复键保留最后一个，超出安全整数范围的值应使用字符串。
- Base64 工具面向 UTF-8 文本，不是任意二进制文件解码器。
- 颜色输入支持 HEX 和 RGB，输出 HEX、RGB、HSL。
- 图片只支持 JPEG、PNG、WebP；每张限制 20 MB、4000 万像素，每批最多 100 张且输入/输出分别不超过 200 MB，输出边长不超过 8192。JPEG 透明区域填白；动画仅导出静态帧，原始 EXIF 等元数据不保留。PNG 为无损编码，质量参数不生效；编码后的文件可能更大。
- SHA、密码和 UUID 依赖现代浏览器的 Web Crypto；请使用 HTTPS（localhost 开发可用）。
- 当前没有广告、统计脚本、账号、服务端存储或第三方字体请求。

## 本次验证

已通过 5 组 Node 核心逻辑测试、静态构建与 JavaScript 语法检查。浏览器检查了首页、搜索、JSON 格式化和错误提示，并检查 390px 手机布局。未完成所有工具的浏览器端端到端覆盖；图片下载还需实际文件验收。2026-11-30 已上传至 RidingRoad/tellutips-tools，GitHub Actions 构建和部署成功；Cloudflare 已添加 tools → ridingroad.github.io（DNS only）。HTTPS 证书由 GitHub Pages 签发。


## 图片批量处理更新

支持多选/拖放、逐张解码、按比例适应宽高/指定宽度/指定高度、默认不放大小图、JPEG/PNG/WebP/保持原格式、保留文件名或前缀序号命名（自动处理重名）、逐张下载与 ZIP 打包。设置和队列变化会清理旧结果，处理时可停止，单个损坏文件不会阻止其他文件。图片不上传，图片处理无运行时第三方依赖。

已通过 8 组自动测试及构建；浏览器验证混合文件批处理、损坏文件隔离、尺寸与不放大、中文命名和重名、三种输出格式及 390px 布局。ZIP 使用 Python 标准库独立验证 UTF-8 文件名、CRC 和解包内容。

## 在线工具调研与扩展（2026-11-30）

通过 Google 搜索“在线工具”，实际查看以下站点的功能目录，独立实现适合静态站及本地处理的功能，不复制其页面内容或品牌样式：

- https://tool.lu/tool/：正则测试、二维码、文本对比、日期和单位换算等。
- https://www.iamwawa.cn/：文本处理、编码解码、日期、单位换算、二维码等。
- https://tool.browser.qq.com/：文本对比、Unicode、二维码、日期/单位换算，另有 PDF 和 OCR 等功能。

本轮新增 8 项，总计 20 个工具：二维码生成（PNG/SVG）、正则测试、文本差异对比、CSV/JSON 互转、HTML 转义/反转义、Unicode 编解码、日期计算、常用单位换算。新增工具均在浏览器本地运行，不发送输入内容。PDF/OCR/实时查询不在本轮实现范围内。

二维码使用随站点部署的 qrcode-generator 2.0.4（MIT），按需加载，无外部 CDN 或生成 API 请求；来源及许可见 THIRD-PARTY-NOTICES.txt。正则使用 module Worker，2 秒超时后终止。CSV 默认导出时防止公式执行，输入限制 20 万字符/5000 行，CSV 转 JSON 保留字符串；HTML 仅处理常用命名实体及数字实体；日期计算是公历日历日，不含节假日规则。

实现：extra-tools.js（界面）、extra-utils.js（核心逻辑）、regex-worker.js、qr-utils.js、vendor-qrcode.mjs。build.mjs 自动按注册表生成工具数量、页面与 sitemap。

验证：17 组自动测试全部通过；用独立 jsQR 解码器验证网址和中文/Emoji 二维码；浏览器逐一验证新增工具、复杂正则超时、首页搜索与 390px 手机布局。jsQR 仅用于本地验收，不随站点部署。


## PDF 工具更新（2026-11-30）

新增 PDF 合并、PDF 拆分、图片转 PDF，站点共 23 个工具。PDF-lib 1.17.1（MIT）随站点部署，处理时按需加载本地 module Worker，无外部 CDN、上传 API 或服务端处理。来源和许可见 THIRD-PARTY-NOTICES.txt。

- 合并：支持调整文件顺序，保留页面尺寸和旋转。
- 拆分：支持页码范围（如 3,1；2）、逐页拆分、固定页数分组；逐份下载或 ZIP 打包。
- 图片转 PDF：JPEG/PNG/WebP 每张一页，支持排序、A4/Letter/96 DPI 原图尺寸、自动或指定方向、边距与质量。转换为 JPEG，透明区域填白，动画仅保留静态帧，不提供 OCR。
- 每批最多 30 个文件，单个 50 MB、总计 150 MB；PDF 最多 1000 页，拆分最多 100 份，处理 120 秒超时可取消。支持普通静态 PDF；加密、交互表单、签名字段不支持。文档级书签、附件等结构不保留，内部跳转链接可能失效。

实现：pdf-tools.js、pdf-core.js、pdf-worker.js、vendor-pdf-lib.mjs；测试：pdf-core.test.js。
验证：21 项自动测试通过；Chrome 验证合并排序、范围错误、拆分与 ZIP、多张图片生成 PDF、手机布局无横向溢出；Poppler 独立提取输出文本验证页序，并渲染图片 PDF 检查排版。测试样本不包含所有第三方生成器或复杂 PDF 结构。


## 批量 PDF 压缩与转图片（2026-11-30）

新增 `/tools/pdf-compress/` 与 `/tools/pdf-images/`，总计 25 个工具。

- 压缩提供保留文字/矢量的结构优化，以及将页面渲染为 JPEG 后重建 PDF 的扫描件模式。扫描件模式有损，文字不可搜索/选择，不保留交互链接、书签和附件。结果不更小时返回原文件并明确标注，不承诺固定压缩率。
- 转图片支持 PNG/JPEG、72/100/150/200/300 DPI 和 JPEG 质量。按页导出，保留可见页面方向和尺寸比例，白色背景。ZIP 使用源文件名作为文件夹，中文、重名、大小写碰撞会安全处理。
- 两者均支持多选、拖放、逐份错误隔离、停止、已完成结果下载与 ZIP。每批最多 20 份、100 页，单份 50 MB，输入/输出分别最多 150 MB；每页最多 1600 万像素、边长 8192，超限提示降低 DPI。每份 120 秒超时。暂不支持加密 PDF、交互表单、签名字段。仅输出成功完成的整份文件，停止保留此前已完成结果。
- 使用本地托管的 PDF.js 6.5.438（Apache-2.0）及字体/CMap/ICC/WASM 资源，无外部 CDN 或文件上传。`vendor-pdfjs.tgz` 为官方 npm 原始包，构建时校验 SHA-256 并通过系统 tar 解包所需资源；无需构建时联网下载。构建要求 Node 22+、tar。处理模块按需加载；PDF.js 在 Worker 中解析，页面逐页渲染，及时释放画布。
- 新模块：pdf-batch.js、pdf-render.js、pdf-batch-utils.js；pdf-core.js 增加结构优化；pdf-batch.test.js 覆盖资源边界、命名、不增大策略、结构压缩和独立 ZIP 解包。

验证：26 项自动测试通过。Chrome 检查 PNG/JPEG 批处理、旋转页、错误隔离、两种压缩模式、未缩小时保留原件、取消处理和 ZIP。实际下载 PNG 与压缩 PDF ZIP，以 Python 校验 CRC/文件目录；Poppler 检查输出页数、方向与图像渲染，结构优化 PDF 可提取原文字。扫描件测试样本 3.72 MB → 493.8 KB（约 87%），文字样本结构优化约 49%，不代表所有文件效果。未覆盖所有复杂 PDF 结构与浏览器版本。


## PDF 页面编辑更新（2026-11-30）

新增 PDF 加水印、页面旋转、删除页面，总计 28 个工具，均复用批量队列、错误隔离、停止、逐份下载与 ZIP。

- 水印：1–80 字单行中文/英文文字，居中、颜色、10–80% 不透明度、20–80% 相对宽度、水平/正负 45°。使用本机字体将水印编码为透明 PNG，保留原 PDF 文字和矢量内容；定位适配旋转和非零 CropBox。水印不是加密或防复制。
- 旋转：全部或指定页面，叠加顺时针 90°、180°、逆时针 90°，不栅格化原页面。
- 删除：页码从 1 开始，支持逗号和范围，保持剩余页序，禁止删除全部页面。重建文档不保留文档级书签、附件；内部链接可能失效，不能用作安全脱敏。
- 批量设置统一应用到每份文件；越界、重复范围、损坏、加密、表单/签名文件分别报错。每批最多 20 份、100 页，单份 50 MB、输入/输出各 150 MB，单份 120 秒超时。处理在本地 Worker 中完成，无新增运行时外部依赖。

新增 pdf-edit-utils.js 和 pdf-edit.test.js；31 项自动测试覆盖叠加旋转、页序、删除边界、指定页水印和旋转 CropBox 定位。Chrome 验证三项批处理及错误隔离、ZIP 结果链接；独立 Poppler 检查核心逻辑生成样本的页序、方向与水印渲染。浏览器下载完成事件在本次环境中未可靠返回，不能据此确认每次点击已保存到磁盘。

静态资源按内容哈希发布到 `/v/<hash>/`，所有相对导入、Worker 和 PDF.js 资源处于同一版本目录，避免新页面混用缓存旧脚本；保留 `/assets/` 路径兼容未刷新的旧页面。


## 本地工具库扩展（2026-11-30）

新增 71 个路由，共 99 个工具页面。新增开发/文本转换、图表、媒体、音频、文件、生活计算工具，以及 PDF 重排和页码。所有输入在浏览器内处理；组件随站点托管，不使用云处理 API。麦克风仅在用户点击调音并授权后读取，不录制或上传。

对 tool.lu 目录 140 个项目的逐项评估在 `tool-lu-audit.json`，构建输出 `/coverage/`。其中 52 个本次覆盖主要功能、10 个原有主要功能、26 个部分覆盖、52 个待接入；不是功能细项完全等同声明。未接入项列出模型、运行时、数据许可或联网依赖，不发布占位工具入口。

验证：Node 自动化测试覆盖数值边界、字节格式、全部主要解析库、CSR 的 OpenSSL 验签、PDF 顺序和选择页码。内置浏览器实际操作开发/文本/媒体工具，验证二维码中文 Emoji 往返；独立用 Pillow/wave/Poppler 检查 GIF 帧时长、WAV 时长、PNG DPI、PDF 旋转页面页码。真实麦克风未获本次测试授权，因此只对六根标准吉他弦的合成信号作算法验证。浏览器组件差异和手机大文件内存仍需使用者设备验收。

扩展组件打包为 `vendor-workbench.tgz`，SHA-256 由 `vendor-workbench.sha256` 校验。构建不联网，组件按需加载；许可、依赖版本、锁文件随站点 `/licenses/` 发布。复现：提取归档内 package-lock.json，在独立构建目录按该锁文件 npm ci（使用 lockfile 根 packages[""] 的 dependencies 生成 package.json），然后运行 `node vendor-workbench-build.mjs /path/to/build-directory`。生产应用不依赖开发机 node_modules。Java formatter 固定 2.6.8，更新版本需重新评估 WASM 资源。

## 2026-11-30 多站点本地工具扩展

新增 48 个工具，站点总计 147 个。新增模块为 `extended-*`（36 个文本/编码/计算工具）、`advanced-media.js`（8 个图片/音频工具）和 `local-file-*`（4 个文件工具）。无新增服务端、API 密钥或远程运行时依赖。

`/coverage/sources/` 由 `build-source-audit.mjs` 生成，记录用户指定的 7 个工具站、2 篇文章的读取情况、实际功能范围和后续依赖。此清单不是全部工具等价覆盖声明；知乎正文访问受限，未声称已核对。

ZIP 打包采用 Store，解压支持普通 Store/Deflate ZIP（50 MB/500 项上限、CRC 与安全路径检查）；不支持 ZIP64/加密。PDF 提取文字不包含 OCR。音频输出 44.1 kHz 16-bit WAV；图片转 GIF 最多 20 帧；纯色转透明不是 AI 抠图。字幕支持 SRT/VTT 与时间平移。AES 使用随机 salt/IV、PBKDF2-SHA256 250000 次及 AES-256-GCM，导出本站 v1 JSON 包；JWT 支持解析与 HS256 验签，不替代业务声明验证。

验证：58 项 Node 测试；浏览器实际上传、处理、下载 PNG/GIF/WAV/ZIP/PDF 文字；独立 Pillow/wave/zipfile 检查尺寸、透明像素、GIF 帧与时长、WAV 采样率/时长、ZIP 字节一致性。浏览器还验证编码、字幕、JSON 类型、时区与 CSS 预览。

## GA4 访问统计（2026-11-30）

沿用 tellutips GA4 资源 354245690，为工具站建立独立网站数据流 TelluTips Tools（16444723654），衡量 ID `G-RSMXZGPSYK`。已关联 Search Console 的 tellutips.com 域资源，注册事件维度 Tool ID (`tool_id`)、Tool Category (`tool_category`)、Tool Result (`result_status`)。旧博客的数据流保持原样。

`analytics-core.js` 和 `analytics.js` 实现访客主动允许后才加载的统计：拒绝或未选择时无 GA 请求，GPC 启用时不加载，localhost 不发送。页脚可撤回，选择保存在 localStorage；GA cookie 限工具站域名、90 天不自动续期。关闭增强型衡量、Google Signals 与广告个性化。手动 page_view 使用固定目录路径与标题、来源只保留 origin；不发送查询参数/片段、文件名、输入内容、密钥和错误原文。隐私页为 `/privacy/`。

事件：`tool_start`（处理按钮）、`tool_result`（success/error/partial/cancelled）、`tool_download`（下载链接触发，不代表落盘成功）。基础文本、Workbench、媒体、图片批处理、PDF 与本地文件处理已接入；互动式工具仅页面统计，部分取消流程计为 error。自定义维度用于报告/探索，实时报告可确认收数。统计不回补启用前的数据，拒绝和网络拦截会导致统计低于实际使用量。

62 项自动测试覆盖原功能及统计默认关闭、拒绝、GPC、localhost、字段白名单、撤回/重新允许与 URL 清理。GA 本身会处理连接 IP、浏览器/设备、会话与访问时间，不能将“文件本地处理”表述成“整个网页完全不联网”。

GA4 标签容器 `GTM-MS8JZ25Q`：初始化触发器须启用等待 gtag config，关闭自动事件检测与用户提供的数据收集。全局隐私参数必须排在 js 初始化命令之前，避免新版标签默认 page_view 绕过网页配置。修改标签后需在生产环境检查实际 collect 请求，不仅依赖模拟测试。
