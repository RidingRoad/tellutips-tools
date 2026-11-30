import {trackResult} from './analytics.js';
import {parseCSV,jsonToCSV,escapeHTML,unescapeHTML,encodeUnicode,decodeUnicode,diffLines,dateDifference,addDays,unitGroups,convertUnit} from './extra-utils.js';
const area=(id,label,value='')=>`<label class="field">${label}<textarea id="${id}" spellcheck="false">${escapeHTML(value)}</textarea></label>`;
const select=(id,label,options)=>`<label class="field">${label}<select id="${id}">${options.map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select></label>`;
const input=(id,label,type,value,attrs='')=>`<label class="field">${label}<input id="${id}" type="${type}" value="${value}" ${attrs}></label>`;
const examples={
 csv:'name,code,note\n小明,001,"包含逗号,也保留"\n小红,002,"第一行\n第二行"',
 html:'<a href="https://tools.tellutips.com/?a=1&b=2">你好</a>',
 unicode:'你好，TelluTips 👋',
 diff:['第一行：保持不变\n第二行：旧内容\n第三行：保留','第一行：保持不变\n第二行：新内容\n第三行：保留\n第四行：新增'],
 regex:'联系 hello@example.com 或 team@tellutips.com',
 qrcode:'https://tools.tellutips.com/'
};
export function mountExtra(t,c,notify){
 const $=s=>c.querySelector(s); let run, worker=null, pendingReject=null, revision=0, urls=[], downloadText='',downloadName='result.txt';
 const hint=document.querySelector('#instructions');
 const common=`<div class="actions"><button class="primary" id="extra-run">开始处理</button><button class="secondary" id="extra-example">填入示例</button><button class="secondary" id="extra-clear">清空</button></div><p id="extra-status" role="status" class="hint"></p><div id="extra-output" hidden><label class="field">处理结果<textarea id="extra-result" readonly spellcheck="false"></textarea></label><div class="actions"><button class="secondary" id="extra-copy">复制结果</button><a class="secondary" id="extra-download" download>下载结果</a></div></div>`;
 function clearResult(){revision++;urls.forEach(u=>URL.revokeObjectURL(u));urls=[];downloadText='';$('#extra-output').hidden=true;$('#extra-status').textContent='';if($('#diff-view'))$('#diff-view').replaceChildren();if($('#qr-preview')){$('#qr-preview').replaceChildren();$('#qr-downloads').hidden=true;}document.querySelector('#error').hidden=true;}
 function showError(error){const el=document.querySelector('#error');el.textContent=error.message||String(error);el.hidden=false;}
 function result(text,name='result.txt'){downloadText=text;downloadName=name;$('#extra-result').value=text;$('#extra-output').hidden=false;const blob=new Blob([name.endsWith('.csv')?'\uFEFF':'',text],{type:'text/plain;charset=utf-8'});const url=URL.createObjectURL(blob);urls.push(url);$('#extra-download').href=url;$('#extra-download').download=name;}
 function sample(){pendingReject?.();if(t.id==='diff'){ $('#extra-input').value=examples.diff[0];$('#extra-second').value=examples.diff[1];}else if(t.id==='csv')$('#extra-input').value=$('#convert-direction').value==='to-json'?examples.csv:JSON.stringify([{name:'小明',code:'001',note:'你好,世界'},{name:'小红',code:'002',note:'第一行\n第二行'}],null,2);else if(examples[t.id])$('#extra-input').value=examples[t.id];if(t.id==='regex')$('#regex-pattern').value='[\\w.+-]+@[\\w.-]+\\.[A-Za-z]{2,}';clearResult();}
 if(['csv','html','unicode'].includes(t.id)){
  let settings='';
  if(t.id==='csv')settings=`<div class="settings">${select('convert-direction','转换方向',[['to-json','CSV → JSON'],['to-csv','JSON → CSV']])}${select('delimiter','CSV 分隔符',[[',','逗号'],[';','分号'],['tab','制表符（TSV）']])}</div><label class="check"><input id="csv-safe" type="checkbox" checked>CSV 导出时防止单元格被识别为公式</label>`;
  else settings=select('convert-direction','转换方向',[['encode',t.id==='html'?'HTML 转义':'文本 → Unicode'],['decode',t.id==='html'?'HTML 反转义':'Unicode → 文本']]);
  c.innerHTML=settings+area('extra-input','输入内容')+common;
  run=()=>{const text=$('#extra-input').value;if(text.length>200000)throw Error('输入最多 20 万字符');const direction=$('#convert-direction').value;
   if(t.id==='csv'){const d=$('#delimiter').value==='tab'?'\t':$('#delimiter').value;result(direction==='to-json'?JSON.stringify(parseCSV(text,d),null,2):jsonToCSV(text,d,$('#csv-safe').checked),direction==='to-json'?'converted.json':'converted.csv');}
   else result(t.id==='html'?(direction==='encode'?escapeHTML(text):unescapeHTML(text)):(direction==='encode'?encodeUnicode(text):decodeUnicode(text)));
  };
  hint.textContent=t.id==='csv'?'首行作为列名，支持引号、双引号转义和字段内换行；CSV 转 JSON 将所有字段保留为字符串，避免丢失前导零。JSON 输入须为对象数组，嵌套值转为 JSON 字符串。最多 5000 行、20 万字符；默认在疑似公式前加单引号，下载的 CSV 带 UTF-8 BOM。':t.id==='html'?'转义 &、<、>、双引号和单引号；反转义支持 amp、lt、gt、quot、apos、nbsp 及十进制/十六进制数字实体，仅解码一层。结果作为纯文本展示，不执行 HTML。':'支持 UTF-16 的 \\uXXXX 转义及 \\u{XXXXX} 码点解码，Emoji 会编码为一对代理项。仅处理 Unicode 转义，不执行输入代码。';
 }
 if(t.id==='diff'){
  c.innerHTML=`<div class="editors">${area('extra-input','原始文本')}${area('extra-second','修改后的文本')}</div>${common}<div class="diff-legend"><span>＋ 新增</span><span>− 删除</span><span>＝ 未改变</span></div><div id="diff-view" class="diff-view" aria-label="逐行差异"></div>`;
  run=()=>{const rows=diffLines($('#extra-input').value,$('#extra-second').value),adds=rows.filter(r=>r.type==='add').length,removes=rows.filter(r=>r.type==='remove').length;$('#extra-status').textContent=adds||removes?`新增 ${adds} 行，删除 ${removes} 行`:'两份文本完全相同（忽略换行符类型）';const fragment=document.createDocumentFragment();for(const row of rows){const el=document.createElement('div');el.className='diff-line '+row.type;const nums=document.createElement('span');nums.className='diff-numbers';nums.textContent=`${row.old??'—'} / ${row.new??'—'}`;const code=document.createElement('code');code.textContent=({add:'+ ',remove:'− ',same:'  '})[row.type]+row.text;el.append(nums,code);fragment.append(el);}$('#diff-view').append(fragment);result(rows.map(r=>({add:'+ ',remove:'- ',same:'  '})[r.type]+r.text).join('\n'),'comparison.txt');};
  hint.textContent='按行对比两段文本，以符号和颜色同时标记增删。每侧最多 1000 行、10 万字符；统一 CRLF/LF 换行符后比较，其他空白保留。修改的行显示为一次删除和一次新增；左右行号便于定位。';
 }
 if(t.id==='regex'){
  c.innerHTML=`<div class="settings">${input('regex-pattern','正则表达式（不带两侧 /）','text','')}${input('regex-flags','标志','text','g','maxlength="6"')}</div>${area('extra-input','测试文本')}${common}`;
  run=async()=>{const data={pattern:$('#regex-pattern').value,flags:$('#regex-flags').value,text:$('#extra-input').value};if(!data.pattern)throw Error('请输入正则表达式');if(data.pattern.length>2000||data.text.length>100000)throw Error('表达式最多 2000 字符，文本最多 10 万字符');
   const response=await new Promise((resolve,reject)=>{worker=new Worker(new URL('./regex-worker.js',import.meta.url),{type:'module'});let timer;const finish=(err,value)=>{clearTimeout(timer);worker?.terminate();worker=null;pendingReject=null;err?reject(err):resolve(value);};pendingReject=()=>finish(Error('输入已改变，请重新测试'));timer=setTimeout(()=>finish(Error('匹配超过 2 秒，已停止。请简化表达式或缩短文本。')),2000);worker.onmessage=e=>finish(e.data.error?Error(e.data.error):null,e.data.result);worker.onerror=()=>finish(Error('正则线程加载失败，请刷新重试'));worker.postMessage(data);});
   result(JSON.stringify(response.matches,null,2),'matches.json');$('#extra-status').textContent=`${response.truncated?'已达到上限，仅显示前':'找到'} ${response.matches.length} 个匹配；index 为从 0 开始的 UTF-16 字符索引。`;
  };
  hint.textContent='使用 JavaScript 正则语法；g 全局匹配、i 忽略大小写、m 多行、s 点匹配换行、u Unicode、y 粘连。结果包含匹配文本、位置和捕获组。匹配在独立线程运行，超过 2 秒自动停止，最多返回 1000 项。';
 }
 if(t.id==='date'){
  const now=new Date(),today=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
  c.innerHTML=select('date-mode','计算方式',[['difference','两个日期相差天数'],['offset','日期加减天数']])+`<div class="settings">${input('date-start','开始日期','date',today,'min="0100-01-01" max="9999-12-31"')}${input('date-end','结束日期','date',today,'min="0100-01-01" max="9999-12-31"')}${input('date-days','增加天数（负数表示减少）','number','7','min="-1000000" max="1000000" disabled')}</div>${common}`;
  run=()=>{if($('#date-mode').value==='difference'){const days=dateDifference($('#date-start').value,$('#date-end').value);result(`相差 ${days} 天\n绝对间隔：${Math.abs(days)} 天\n按开始日期到结束日期计算，不额外包含结束日。`);}else{const value=$('#date-days').value;if(!value.trim())throw Error('请输入天数');result(addDays($('#date-start').value,Number(value)));}};
  $('#date-mode').onchange=()=>{$('#date-end').disabled=$('#date-mode').value!=='difference';$('#date-days').disabled=$('#date-mode').value!=='offset';};
  hint.textContent='计算公历日期间隔或向前/向后推算日期。按日历日计算，不受夏令时影响；不是工作日或法定节假日计算器。支持 0100–9999 年。';
 }
 if(t.id==='unit'){
  c.innerHTML=`<div class="settings">${select('unit-group','换算类别',Object.entries(unitGroups).map(([k,v])=>[k,v.name]))}${input('unit-value','输入数值','text','1','inputmode="decimal"')}</div><div class="settings">${select('unit-from','原单位',[])}${select('unit-to','目标单位',[])}</div>${common}`;
  const units=()=>{const entries=Object.entries(unitGroups[$('#unit-group').value].units);for(const id of ['unit-from','unit-to']){$('#'+id).replaceChildren(...entries.map(([key,[label]])=>new Option(label,key)));}$('#unit-to').selectedIndex=1;};units();$('#unit-group').onchange=units;
  run=()=>{const n=convertUnit($('#unit-value').value,$('#unit-group').value,$('#unit-from').value,$('#unit-to').value);result(`${Number(n.toPrecision(12))} ${unitGroups[$('#unit-group').value].units[$('#unit-to').value][0]}`);};
  hint.textContent='支持长度、质量、面积、体积、温度、存储和时间长度换算。KB/MB 使用十进制，KiB/MiB 使用二进制；加仑为美制。结果保留最多 12 位有效数字，浮点计算可能有舍入误差。';
 }
 if(t.id==='qrcode'){
  c.innerHTML=`${area('extra-input','二维码内容（网址或文字）')}<div class="settings">${select('qr-level','容错等级',[['M','M · 约 15%'],['L','L · 约 7%'],['Q','Q · 约 25%'],['H','H · 约 30%']])}${select('qr-size','PNG 目标尺寸',[[512,'约 512 px'],[256,'约 256 px'],[1024,'约 1024 px']])}</div>${common}<div class="qr-preview" id="qr-preview"></div><div id="qr-downloads" class="actions" hidden><a class="primary" id="qr-png" download="tellutips-qr.png">下载 PNG</a><a class="secondary" id="qr-svg" download="tellutips-qr.svg">下载 SVG</a></div>`;
  run=async()=>{const text=$('#extra-input').value,level=$('#qr-level').value,target=Number($('#qr-size').value),version=revision;const {makeQR,qrSVG}=await import('./qr-utils.js');if(version!==revision)return;const qr=makeQR(text,level),count=qr.getModuleCount(),cell=Math.max(1,Math.floor(target/(count+8))),side=(count+8)*cell;const canvas=document.createElement('canvas');canvas.width=canvas.height=side;canvas.setAttribute('aria-label','生成的二维码');canvas.setAttribute('role','img');const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,side,side);ctx.fillStyle='#000';for(let r=0;r<count;r++)for(let col=0;col<count;col++)if(qr.isDark(r,col))ctx.fillRect((col+4)*cell,(r+4)*cell,cell,cell);const png=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(version!==revision)return;if(!png)throw Error('PNG 生成失败');const pngURL=URL.createObjectURL(png),svgURL=URL.createObjectURL(new Blob([qrSVG(qr)],{type:'image/svg+xml'}));urls.push(pngURL,svgURL);$('#qr-preview').append(canvas);$('#qr-png').href=pngURL;$('#qr-svg').href=svgURL;$('#qr-downloads').hidden=false;$('#extra-status').textContent=`已生成 ${side} × ${side} px 二维码，包含四模块白色边距。下载后可用手机扫码。`;};
  hint.textContent='输入网址或文字，生成静态二维码并下载 PNG/SVG。支持中文和 Emoji，最多 1200 个 UTF-8 字节。二维码直接包含输入内容，无中转链接、无平台有效期；网址是否可访问取决于目标网站。实际 PNG 尺寸向下对齐整数模块，避免模糊。';
 }
 if(!run)return false;
 $('#extra-run').textContent=({qrcode:'生成二维码',regex:'测试匹配',diff:'对比文本',date:'计算日期',unit:'开始换算'})[t.id]||'开始转换';
 if(['date','unit'].includes(t.id)){$('#extra-example').hidden=true;$('#extra-clear').hidden=true;}
 $('#extra-example').onclick=sample;
 $('#extra-clear').onclick=()=>{pendingReject?.();clearResult();c.querySelectorAll('textarea:not([readonly])').forEach(el=>el.value='');};
 $('#extra-copy').onclick=async()=>{try{await navigator.clipboard.writeText(downloadText);notify('已复制到剪贴板');}catch{showError(Error('复制失败，请手动选择结果复制'));}};
 c.addEventListener('input',event=>{if(event.target.id==='extra-result')return;pendingReject?.();clearResult();});
 c.addEventListener('change',event=>{if(event.target.tagName==='SELECT'){pendingReject?.();clearResult();}});
 $('#extra-run').onclick=async()=>{clearResult();const version=revision;$('#extra-run').disabled=true;try{await run();if(version===revision)trackResult('success');}catch(error){if(version===revision){trackResult('error');showError(error);}}finally{$('#extra-run').disabled=false;}};
 window.addEventListener('pagehide',e=>{pendingReject?.();if(!e.persisted)urls.forEach(u=>URL.revokeObjectURL(u));});
 return true;
}
