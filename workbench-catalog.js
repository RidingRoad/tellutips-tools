import {extendedDefinitions} from './extended-catalog.js';
const text=(id,name,category,desc,example,fields=[],help='')=>({id,name,category,desc,example,fields,help,icon:'⌘',tag:'新增'});
const choice=(key,label,values,value)=>({key,label,type:'select',values,value:value??values[0][0]});
const num=(key,label,value,min,max)=>({key,label,type:'number',value,min,max});
const str=(key,label,value='')=>({key,label,type:'text',value});
export const workbenchDefinitions=[
 ...extendedDefinitions,
 text('torrent','种子文件分析','文件工具','解析本地 Torrent 元数据并生成 Magnet。',null,[{key:'file',label:'选择 .torrent 文件（最多 20 MB）',type:'file'}],'支持 BitTorrent v1/hybrid，不联网下载资源。'),
 text('html-entities','HTML 字符编码表','编码转换','查看字符的十进制和十六进制 HTML 实体。','<>&\" © ® ™ ¥ € ✓ →'),
 text('coordinate','地图坐标系转换','开发工具','在 WGS84、GCJ02 与 BD09 坐标间近似转换。','116.404,39.915',[choice('direction','转换方向',[['wgs84togcj02','WGS84 → GCJ02'],['gcj02towgs84','GCJ02 → WGS84'],['gcj02tobd09','GCJ02 → BD09'],['bd09togcj02','BD09 → GCJ02']])],'经度在前、纬度在后。采用公开近似算法，不用于测绘或导航精度保证。'),
 ...[['js-format','JavaScript 格式化','babel','const x={a:1,b:[2,3]};'],['css-format','CSS 格式化','css','body{color:red;margin:0}'],['html-format','HTML 格式化','html','<div><p>Hello</p></div>'],['java-format','Java 格式化','java','class Hello{public static void main(String[] args){System.out.println("Hello");}}'],['php-format','PHP 格式化','php','<?php $a = [1,2,3]; echo $a[0];']].map(([id,name,parser,example])=>({...text(id,name,'开发工具','解析并格式化代码，只处理文本，不执行代码。',example,[], '支持语法美化，不执行、解密或反混淆程序。'),parser})),
 text('sql-format','SQL 格式化','开发工具','按所选 SQL 方言排版查询语句。','select id,name from users where id > 10 order by id;', [choice('dialect','SQL 方言',[['sql','标准 SQL'],['mysql','MySQL'],['postgresql','PostgreSQL'],['sqlite','SQLite']])]),
 text('xml-format','XML 格式化','开发工具','检查 XML 结构并格式化，保留混合内容。','<root><item id="1">Hello</item></root>',[],'拒绝 DOCTYPE，不解析外部实体；含混合文本的节点保持内容顺序。'),
 text('yaml-convert','YAML / JSON 互转','开发工具','解析 YAML 与 JSON 并互相转换。','name: TelluTips\nitems:\n  - one\n  - two',[choice('direction','转换方向',[['json','YAML → JSON'],['yaml','JSON → YAML']])],'使用安全核心类型；拒绝重复键和过量别名，不执行自定义标签。'),
 text('markdown-editor','Markdown 编辑器','文本工具','编辑 Markdown，查看安全预览并导出 HTML。','# Hello\n\n**你好**，TelluTips。\n\n- 本地预览\n- 导出 HTML',[],'支持常用 Markdown。预览禁用脚本、外部资源和交互；不执行原始 HTML。'),
 text('asciidoc-editor','AsciiDoc 编辑器','文本工具','本地转换 AsciiDoc 文档并预览 HTML。','= Hello\n\nThis is *AsciiDoc*.',[],'使用安全模式；不允许 include、文件读取和网络内容。'),
 text('mermaid-editor','Mermaid 编辑器','设计工具','将 Mermaid 文本渲染为图表并导出 SVG。','flowchart LR\n  A[开始] --> B[处理]\n  B --> C[完成]',[],'严格安全模式，最多 2 万字符；不执行图表回调或加载外部图片。'),
 text('code-highlight','代码着色','开发工具','将代码转为带语法高亮的 HTML。','const message = "Hello";',[choice('language','语言',[['javascript','JavaScript'],['python','Python'],['java','Java'],['css','CSS'],['sql','SQL'],['xml','HTML/XML'],['bash','Shell']])]),
 text('chinese-convert','中文简繁转换','文本工具','简体、繁体及地区词汇转换。','软件与数据库，让工作更简单。',[choice('direction','转换方向',[['s2t','简体 → 繁体'],['t2s','繁体 → 简体'],['s2tw','简体 → 台湾繁体'],['s2hk','简体 → 香港繁体']])]),
 text('pinyin','汉字转拼音','文本工具','输出带声调、数字声调或无声调拼音。','你好，重庆银行。',[choice('tone','声调',[['symbol','音调符号'],['num','数字声调'],['none','无声调']])],'使用词典推断多音字，专有名词请核对；本工具不包含五笔或粤语。'),
 text('hex-text','Hex 字符串转换','编码转换','UTF-8 文本和十六进制字节互转。','你好 👋',[choice('direction','方向',[['encode','文本 → Hex'],['decode','Hex → 文本']])]),
 text('morse','摩斯电码','编码转换','编码和解码英文字母、数字及常用标点。','HELLO WORLD',[choice('direction','方向',[['encode','编码'],['decode','解码']])],'字母间空格，单词间 /；不支持中文音译。'),
 text('cidr','IPv4 子网计算','开发工具','计算子网掩码、地址范围和可用主机范围。','192.168.1.10/24',[],'支持 IPv4；/31 按点对点网络计算，/32 为主机路由。'),
 text('punycode','Punycode 转换','编码转换','国际化域名与 ASCII Punycode 互转。','例子.中国',[choice('direction','方向',[['ascii','域名 → Punycode'],['unicode','Punycode → 域名']])],'只处理域名标签，不查询 DNS，不判定域名注册状态。'),
 text('useragent','User-Agent 分析','开发工具','解析浏览器、系统、设备和渲染引擎信息。','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0.0.0 Safari/537.36',[],'基于 UA 字符串推断，不保证设备真实性；浏览器隐私简化可能隐藏信息。'),
 text('cron','Cron 执行时间','开发工具','在指定时区计算接下来的计划执行时间。','0 9 * * 1-5',[str('timezone','IANA 时区','Asia/Shanghai'),num('count','计算次数',10,1,100)],'支持五段和六段 Cron。仅计算时间，不创建或执行系统计划。'),
 text('fraction','分数计算器','生活工具','精确计算分数、最大公约数和最小公倍数。',null,[str('a','数值 A','1/3'),choice('op','运算',[['+','加'],['-','减'],['*','乘'],['/','除'],['gcd','最大公约数'],['lcm','最小公倍数']]),str('b','数值 B','2/5')],'使用 BigInt 有理数运算，分母不可为零。'),
 text('calculator','文本计算器','生活工具','计算含括号、四则运算和乘方的表达式。','(12 + 3) * 4 / 2^2',[],'支持 + - * / % ^；采用双精度浮点数，不执行代码或访问对象。'),
 text('money-uppercase','数字转中文大写','文本工具','将金额转换为中文大写人民币文本。','123456.78',[],'支持最多 12 位整数、两位小数，不自动四舍五入。'),
 text('download-link','下载链接转换','编码转换','转换 HTTP 与迅雷、旋风、快车编码链接。','https://example.com/file.zip',[choice('direction','方向',[['decode','解码链接'],['thunder','转为迅雷'],['flashget','转为快车'],['qqdl','转为旋风']])],'仅转换链接文本，不下载文件；旧客户端协议可能不再受支持。'),
 text('htpasswd','htpasswd 生成','安全工具','本地生成 Apache bcrypt 密码记录。',null,[str('username','用户名','user'),{key:'password',label:'密码',type:'password',value:''},num('cost','bcrypt cost',10,4,12)],'使用 bcrypt，密码以 UTF-8 计算不得超过 72 字节。不会上传密码或配置服务器。'),
 text('text-digest','文本摘要计算','开发工具','计算文本的 MD5、SHA-1、SHA-256 摘要。','Hello',[choice('algorithm','摘要算法',[['MD5','MD5'],['SHA1','SHA-1'],['SHA256','SHA-256']])],'摘要不可解密；MD5/SHA-1 仅用于兼容校验，不用于密码存储。'),
 text('table-generator','文本表格生成','文本工具','将制表符分隔的内容转为 Markdown 或 ASCII 表格。','名称\t数量\n苹果\t3\n香蕉\t5',[choice('format','输出格式',[['markdown','Markdown'],['ascii','ASCII']])],'首行为表头，最多 500 行、30 列；输入可直接从表格软件复制。'),
 text('relationship','亲戚称谓计算','生活工具','输入亲属关系链，查找中文称谓。','爸爸的哥哥',[choice('sex','自己的性别',[['1','男'],['0','女']]),choice('reverse','称谓方向',[['0','我称呼对方'],['1','对方称呼我']])],'地区称谓可能不同，复杂关系可能有多个答案。'),
 text('loan','贷款还款计算','生活工具','计算等额本息与等额本金的每月还款表。',null,[num('principal','本金（元）',100000,1,1000000000),num('rate','年利率（%）',3.5,0,100),num('months','期数（月）',120,1,600),choice('mode','还款方式',[['equal-payment','等额本息'],['equal-principal','等额本金']])],'固定利率数学估算，不含费用、调息或银行逐期舍入规则，不构成贷款报价。'),
 text('zodiac','生肖年份查询','生活工具','按公历年份查看常见生肖年份对应。','2026',[],'按公历年份粗略映射；春节前出生者应按农历年份核对。'),
 text('font-css','中文字体 CSS 编码','开发工具','将字体名称转换为 CSS Unicode 转义。','微软雅黑',[],'只生成 CSS 文本，不下载或分发字体。'),
 text('file-hash','文件哈希计算','文件工具','在本地计算文件 MD5/SHA 摘要。',null,[{key:'file',label:'选择文件（最多 50 MB）',type:'file'},choice('algorithm','算法',[['SHA256','SHA-256'],['SHA1','SHA-1'],['MD5','MD5']])],'文件内容不上传；MD5/SHA-1 仅用于兼容性校验。'),
 text('magicbytes','文件头识别','文件工具','读取文件头，识别常见文件格式。',null,[{key:'file',label:'选择文件（最多 50 MB）',type:'file'}]),
 text('crx-extract','CRX 转 ZIP','文件工具','提取本地 CRX2/CRX3 文件中的 ZIP 数据。',null,[{key:'file',label:'选择 CRX 文件（最多 50 MB）',type:'file'}],'只处理本地扩展包，不从商店下载、不安装扩展、不校验发行签名。'),
 text('csr','CSR 证书申请生成','安全工具','本地生成 RSA 2048 私钥与证书申请。',null,[str('commonName','域名（Common Name）','example.com'),str('organization','组织（可选）','')],'私钥仅在本机生成，请自行妥善保存。生成 CSR 不等于签发证书，不会提交给 CA。'),
 text('barcode','条形码生成','图片工具','生成 CODE128、EAN13 或 CODE39 条形码。','123456789012',[choice('format','格式',[['CODE128','CODE128'],['EAN13','EAN13'],['CODE39','CODE39']])],'EAN13 输入需满足校验规则。生成 SVG，不向外部服务发送内容。'),
];
for(const d of workbenchDefinitions.filter(x=>['js-format','css-format'].includes(x.id))){d.name=d.name.replace('格式化','格式化与压缩');d.fields.push(choice('mode','处理方式',[['format','格式化'],['minify','压缩']]));d.desc='本地解析、格式化或压缩代码，不执行代码。';d.help='压缩会重新生成代码，请保留原件并在项目中验证；不提供任意解密或反混淆。';}
export const workbenchTools=workbenchDefinitions.map(({id,name,category,desc,icon,tag})=>({id,name,category,desc,icon,tag}));
