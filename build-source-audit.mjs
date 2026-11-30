import {mkdir,writeFile} from 'node:fs/promises';
import {extendedDefinitions} from './extended-catalog.js';
import {advancedMediaTools} from './advanced-media.js';
import {localFileTools} from './local-file-tools.js';
export async function buildSourceAudit(tools,assetBase){
 const sources=[
 ['即时工具','https://www.67tool.com/','已读取公开工具目录','图片旋转、圆形裁剪、滤镜、GIF 合成、音频拼接与音量调整。音频只输出 WAV；未实现其所有音视频格式与高级编辑。'],
 ['ToolHelper','https://www.toolhelper.cn/','已读取公开工具目录','补充 Base32/Base58/Base64URL、Quoted-Printable、Gzip/Deflate、JWT、PPI、目录树等。JWT 当前只解析和 HS256 验签；未支持所有 Base 编码及签名算法。'],
 ['蛙蛙工具','https://www.iamwawa.cn/','已读取公开工具目录','补充 JSON 转 TypeScript、工作日、统计、数字与日期能力。工作日不内置法定假期和调休；ISBN 校验转换与 ISBN 条码生成并非同一功能。'],
 ['懒人工具','https://www.lanren-tools.com/','已读取公开工具目录','现有 JSON/CSV/YAML、PDF 与图片工具可复用；新增圆形裁剪、图片调色及纯色转透明。OFD、Excel、Word 高保真互转未完成。'],
 ['Kalvin 在线工具','https://tools.kalvinbg.cn/','已读取公开页面','复用现有编码、格式化、图片与文本工具，补充文本整理、命名转换等。页面列出的查询与服务端执行能力不视为本地已实现。'],
 ['ToolKnit','https://toolknit.com/','已读取公开工具目录','补充 ZIP 打包、解压与 PDF 文字提取。ZIP 打包为 Store；解压只支持 Store/Deflate、UTF-8/ASCII 文件名，不含密码或多卷格式。'],
 ['Toolbox365','http://www.toolbox365.cn/','已读取公开工具目录','补充字幕转换与整体时间调整、音频合并、JWT 解析验签、ZIP 文件操作。未覆盖 ASS/LRC、双语字幕、时间轴拉伸、RAR/7z、加密 ZIP 与全部 JWT 算法。'],
 ['掘金工具文章','https://juejin.cn/post/7277489136717463563','已提取文章公开外链','文章外链包含正则、代码编辑运行、可视化算法、函数绘图等。本站已有正则和代码格式化；远程代码执行站不作为纯静态工具接入。'],
 ['知乎工具文章','https://zhuanlan.zhihu.com/p/457785452','访问受限（403）','本次未取得正文，不声称已逐项核对文章中的工具。'],
 ];
 const pending=[
 ['浏览器端大型依赖','OCR/语音识别/背景分离需要本地模型及 WASM/WebGPU，先评估模型许可证、中文准确率、下载体积、内存和移动端兼容，再按需加载。文件可以继续留在本地。'],
 ['复杂文件与媒体','RAR/7z/加密 ZIP 可评估 libarchive/zip.js；视频多格式转码可评估 FFmpeg.wasm；Excel 可评估 SheetJS；Word/OFD 高保真互转需要独立渲染与兼容性验证。不是仅增加一个入口即可完成。'],
 ['更多轻量本地功能','批量二维码/条码、JSON Schema/XML/SQL 转换、ASS/LRC 与双语字幕、秒表/番茄钟等仍可继续扩展；本次未把这些未实现项目计入工具数量。'],
 ['数据与联网能力','IP 归属、DNS/WHOIS、ICP备案、汇率、天气、翻译、在线 AI 等需要授权数据、维护数据包或外部 API；如后续接入，应另行说明联网范围、数据发送目的地及费用。'],
 ['在线执行平台','文章中的 Judge0、在线编译器和数据库执行环境一般需要隔离运行环境；受支持语言也可探索浏览器 WASM 方案，但不能承诺任意语言和包都能本地运行。'],
 ];
 const fresh=[...extendedDefinitions.map(x=>x.id),...advancedMediaTools.map(x=>x.id),...localFileTools.map(x=>x.id)];const entries=fresh.map(id=>{const t=tools.find(t=>t.id===id);if(!t)throw Error('Missing integration route '+id);return t;});
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const report={checked:'2026-11-30',scope:'本次新增功能对照；不是各站全部工具的逐项覆盖声明',total:tools.length,added:entries.map(({id,name,category,desc})=>({id,name,category,desc})),sources:sources.map(([name,url,status,note])=>({name,url,status,note})),pending:pending.map(([name,plan])=>({name,plan}))};
 await mkdir('dist/coverage/sources',{recursive:true});await writeFile('dist/coverage/sources/audit.json',JSON.stringify(report,null,2));
 await writeFile('dist/coverage/sources/index.html',`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>多站点功能整合 | TelluTips</title><link rel="stylesheet" href="${assetBase}/style.css"><style>main{max-width:1000px;margin:40px auto;padding:24px}article{background:white;border:1px solid #ddd;border-radius:12px;padding:20px;margin:16px 0}p{line-height:1.8}a{color:#5946dc}li{margin:12px 0}</style><main><a href="/">← 工具首页</a> · <a href="/coverage/">tool.lu 对照</a><h1>多站点功能整合</h1><p>2026-11-30：本次新增 ${entries.length} 个工具，总计 ${tools.length} 个。所有新增工具在浏览器本地处理，不使用外站 iframe 或上传用户文件。这是本次实现范围，不表示已经完整复刻这些网站的全部功能。</p><p><a href="audit.json" download>下载结构化清单</a></p><h2>新增工具</h2><ul>${entries.map(t=>`<li><a href="/tools/${t.id}/">${esc(t.name)}</a>：${esc(t.desc)}</li>`).join('')}</ul><h2>参考来源与差异</h2>${sources.map(([name,url,status,note])=>`<article><h3><a href="${url}" rel="noreferrer">${esc(name)}</a></h3><p>${esc(status)} · ${esc(note)}</p></article>`).join('')}<h2>后续依赖与方案</h2>${pending.map(([name,plan])=>`<article><h3>${esc(name)}</h3><p>${esc(plan)}</p></article>`).join('')}</main></html>`);
}
