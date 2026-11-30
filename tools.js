import {localFileTools} from './local-file-tools.js';
import {workbenchTools} from './workbench-catalog.js';
import {mediaDefinitions} from './media-catalog.js';
import {interactiveTools} from './interactive-tools.js';
export const tools = [
 ...localFileTools,
 {id:'pdf-reorder',name:'PDF 页面重排',category:'PDF 工具',icon:'⇄',desc:'按指定顺序重新排列全部页面，支持批量和 ZIP 下载。',tag:'新增'},
 {id:'pdf-number',name:'PDF 加页码',category:'PDF 工具',icon:'№',desc:'在页面底部添加连续数字页码，支持批量和 ZIP 下载。',tag:'新增'},
 ...workbenchTools,...mediaDefinitions,...interactiveTools,
 {id:'json',name:'JSON 格式化',category:'开发工具',icon:'{ }',desc:'格式化、压缩与校验 JSON，让数据清晰可读。',tag:'热门'},
 {id:'base64',name:'Base64 编解码',category:'编码转换',icon:'B₆₄',desc:'文本与 Base64 相互转换，支持中文和 Unicode。'},
 {id:'url',name:'URL 编解码',category:'编码转换',icon:'%20',desc:'安全编码或解码 URL 参数中的特殊字符。'},
 {id:'timestamp',name:'时间戳转换',category:'开发工具',icon:'◷',desc:'Unix 时间戳与日期互转，支持秒和毫秒。',tag:'热门'},
 {id:'text',name:'文本统计与处理',category:'文本工具',icon:'Aa',desc:'统计字数、清理空白、去重行与转换大小写。'},
 {id:'password',name:'随机密码生成',category:'安全工具',icon:'✳',desc:'自定义长度和字符类型，生成安全的随机密码。'},
 {id:'uuid',name:'UUID 生成器',category:'开发工具',icon:'⌘',desc:'一键批量生成标准 UUID v4，随用随复制。'},
 {id:'hash',name:'SHA 哈希计算',category:'安全工具',icon:'#',desc:'计算文本的 SHA-256、SHA-384 或 SHA-512 摘要。'},
 {id:'color',name:'颜色格式转换',category:'设计工具',icon:'◒',desc:'输入 HEX 或 RGB，获取三种颜色格式与实时预览。'},
 {id:'image',name:'图片批量处理',category:'图片工具',icon:'▧',desc:'批量压缩、转换格式、调整尺寸与命名，ZIP 打包下载。',tag:'推荐'},
 {id:'radix',name:'进制转换',category:'开发工具',icon:'01',desc:'二、八、十、十六进制整数转换，支持大整数。'},
 {id:'pdf-watermark',name:'PDF 加水印',category:'PDF 工具',icon:'▨',desc:'批量添加中文文字水印，自定义颜色、透明度和角度。',tag:'新增'},
 {id:'pdf-rotate',name:'PDF 页面旋转',category:'PDF 工具',icon:'↻',desc:'批量旋转全部或指定页面，保留文字与矢量内容。',tag:'新增'},
 {id:'pdf-delete',name:'PDF 删除页面',category:'PDF 工具',icon:'⊟',desc:'按页码范围批量删除页面，保持剩余页面顺序。',tag:'新增'},
 {id:'pdf-compress',name:'PDF 压缩',category:'PDF 工具',icon:'▤',desc:'批量优化 PDF 大小，支持扫描件压缩和 ZIP 下载。',tag:'新增'},
 {id:'pdf-images',name:'PDF 转图片',category:'PDF 工具',icon:'▧',desc:'批量将 PDF 页面转为 PNG 或 JPEG，自定义清晰度并打包。',tag:'新增'},
 {id:'pdf-merge',name:'PDF 合并',category:'PDF 工具',icon:'▣',desc:'按顺序合并多个 PDF，保留原页面尺寸与旋转。',tag:'新增'},
 {id:'pdf-split',name:'PDF 拆分',category:'PDF 工具',icon:'◫',desc:'按页码范围、每页或固定页数拆分，支持 ZIP 打包。',tag:'新增'},
 {id:'images-pdf',name:'图片转 PDF',category:'PDF 工具',icon:'▧',desc:'多张图片按顺序生成 PDF，自定义纸张、方向与边距。',tag:'新增'},
 {id:'qrcode',name:'二维码生成器',category:'图片工具',icon:'▦',desc:'文字和网址生成二维码，支持 PNG、SVG 下载。',tag:'新增'},
 {id:'regex',name:'正则表达式测试',category:'开发工具',icon:'.*',desc:'测试匹配、捕获组和位置，复杂表达式自动超时保护。',tag:'新增'},
 {id:'diff',name:'文本差异对比',category:'文本工具',icon:'±',desc:'逐行比较两份文本，清楚标出新增、删除和未变内容。',tag:'新增'},
 {id:'csv',name:'CSV / JSON 互转',category:'开发工具',icon:'⇄',desc:'转换表格与对象数组，支持引号、换行和自定义分隔符。',tag:'新增'},
 {id:'html',name:'HTML 转义与反转义',category:'编码转换',icon:'&;',desc:'转换 HTML 特殊字符、常用实体及数字实体。',tag:'新增'},
 {id:'unicode',name:'Unicode 编解码',category:'编码转换',icon:'U+',desc:'文本与 Unicode 转义互转，支持中文和 Emoji。',tag:'新增'},
 {id:'date',name:'日期计算器',category:'生活工具',icon:'▤',desc:'计算日期间隔、增加或减少天数，轻松安排日程。',tag:'新增'},
 {id:'unit',name:'常用单位换算',category:'生活工具',icon:'⇌',desc:'长度、质量、温度、面积、体积、时间与存储单位换算。',tag:'新增'},
 {id:'slug',name:'Slug 生成器',category:'文本工具',icon:'a-b',desc:'将标题转换为简洁的网址路径，保留中文。'}
];
export function encode64(s){return btoa(Array.from(new TextEncoder().encode(s),b=>String.fromCharCode(b)).join(''));}
export function decode64(s){return new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(s.replace(/\s/g,'')),c=>c.charCodeAt(0)));}
export function convertRadix(s,base){const chars='0123456789abcdef';let t=s.trim().toLowerCase(),sign=1n;if(t.startsWith('-')){sign=-1n;t=t.slice(1);}if(!t||![2,8,10,16].includes(base))throw Error('请输入有效整数');let n=0n;for(const c of t){let v=chars.indexOf(c);if(v<0||v>=base)throw Error('输入包含不属于当前进制的字符');n=n*BigInt(base)+BigInt(v);}return n*sign;}
export function slug(s){return s.normalize('NFKC').toLowerCase().trim().replace(/[^\p{L}\p{N}\s-]/gu,'').replace(/[\s-]+/g,'-').replace(/^-|-$/g,'');}
export function parseColor(s){let r,g,b;if(/^#?[\da-f]{6}$/i.test(s)||/^#?[\da-f]{3}$/i.test(s)){let h=s.replace('#','');if(h.length===3)h=[...h].map(c=>c+c).join('');[r,g,b]=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16));}else{const m=s.match(/^rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)$/i);if(!m)throw Error('请输入 HEX（如 #6366f1）或 RGB（如 rgb(99, 102, 241)）');[r,g,b]=m.slice(1).map(Number);if([r,g,b].some(v=>v>255))throw Error('RGB 数值必须在 0–255 之间');}let [a,c,d]=[r,g,b].map(v=>v/255),max=Math.max(a,c,d),min=Math.min(a,c,d),delta=max-min,l=(max+min)/2,h=0,sat=0;if(delta){sat=delta/(1-Math.abs(2*l-1));h=(max===a?((c-d)/delta)%6:max===c?(d-a)/delta+2:(a-c)/delta+4)*60;if(h<0)h+=360;}return {hex:'#'+[r,g,b].map(v=>v.toString(16).padStart(2,'0')).join(''),rgb:`rgb(${r}, ${g}, ${b})`,hsl:`hsl(${Math.round(h)}, ${Math.round(sat*100)}%, ${Math.round(l*100)}%)`};}
export function randomPassword(length,groups){if(!Number.isInteger(length)||length<4||length>128)throw Error('密码长度须为 4–128');if(!groups.length)throw Error('请至少选择一种字符类型');const pool=groups.join('');const pick=n=>{const a=new Uint32Array(1),limit=Math.floor(4294967296/n)*n;do{crypto.getRandomValues(a);}while(a[0]>=limit);return a[0]%n;};const result=groups.map(g=>g[pick(g.length)]);while(result.length<length)result.push(pool[pick(pool.length)]);for(let i=result.length-1;i>0;i--){const j=pick(i+1);[result[i],result[j]]=[result[j],result[i]];}return result.join('');}
