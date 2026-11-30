export function parseCSV(text, delimiter = ',') {
  if (![',',';','\t'].includes(delimiter)) throw Error('分隔符无效');
  text = text.replace(/^\uFEFF/,'');
  if (!text) throw Error('请输入 CSV 内容');
  if (text.length > 200000) throw Error('请将输入控制在 20 万字符以内');
  const rows = []; let row = [], field = '', quoted = false, closed = false;
  const cell = () => {row.push(field);field='';closed=false;};
  const line = () => {cell();rows.push(row);row=[];if(rows.length>5001)throw Error('最多支持 5000 行数据');};
  for(let i=0;i<text.length;i++) {
    const c=text[i];
    if(quoted){if(c==='"'){if(text[i+1]==='"'){field+='"';i++;}else{quoted=false;closed=true;}}else field+=c;continue;}
    if(c===delimiter){cell();continue;}
    if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;line();continue;}
    if(closed)throw Error('引号闭合后应为分隔符或换行');
    if(c==='"'){if(field)throw Error('字段内的双引号需要使用双引号包裹，并写为两个双引号');quoted=true;}else field+=c;
  }
  if(quoted)throw Error('CSV 存在未闭合的双引号');
  if(row.length||field||closed||!["\n","\r"].includes(text.at(-1)))line();
  const headers=rows.shift();
  if(headers.some(h=>!h.trim())||new Set(headers).size!==headers.length)throw Error('首行必须是非空且不重复的列名');
  return rows.map((values,i)=>{if(values.length!==headers.length)throw Error(`第 ${i+2} 行列数与表头不一致`);return Object.fromEntries(headers.map((h,j)=>[h,values[j]]));});
}
export function jsonToCSV(text, delimiter=',', safe=true) {
  if(text.length>200000)throw Error('请将输入控制在 20 万字符以内');
  const rows=JSON.parse(text);
  if(!Array.isArray(rows)||!rows.length||rows.length>5000||rows.some(r=>!r||Array.isArray(r)||typeof r!=='object'))throw Error('请输入含 1–5000 个对象的 JSON 数组');
  const keys=[...new Set(rows.flatMap(Object.keys))];if(!keys.length)throw Error('对象至少需要一个字段');
  const cell=v=>{let s=v==null?'':typeof v==='object'?JSON.stringify(v):String(v);if(safe&&/^[\s]*[=+@-]|^[\t\r\n]/.test(s))s="'"+s;return /["\r\n]/.test(s)||s.includes(delimiter)?'"'+s.replace(/"/g,'""')+'"':s;};
  return [keys.map(cell).join(delimiter),...rows.map(r=>keys.map(k=>cell(Object.hasOwn(r,k)?r[k]:'')).join(delimiter))].join('\r\n');
}
export function escapeHTML(text){return text.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
export function unescapeHTML(text){return text.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi,(all,entity)=>{const named={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:'\u00a0'};if(entity[0]!=='#')return named[entity.toLowerCase()];const n=entity[1].toLowerCase()==='x'?parseInt(entity.slice(2),16):Number(entity.slice(1));if(n>0x10ffff||n>=0xd800&&n<=0xdfff||n===0)throw Error('实体包含无效 Unicode 码点');return String.fromCodePoint(n);});}
export function encodeUnicode(text){return text.split('').map(c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0')).join('');}
export function decodeUnicode(text){
  let result='';
  for(let i=0;i<text.length;){
    if(text[i]==='\\'&&text[i+1]==='u'){
      const match=text.slice(i).match(/^\\u(?:\{([\da-fA-F]{1,6})\}|([\da-fA-F]{4}))/);
      if(!match)throw Error('Unicode 转义无效，请使用 \\uXXXX 或 \\u{XXXXX}');
      const n=parseInt(match[1]||match[2],16);if(n>0x10ffff)throw Error('Unicode 码点超出范围');
      result+=String.fromCodePoint(n);i+=match[0].length;
    }else result+=text[i++];
  }return result;
}
export function diffLines(before,after){
  if(before.length>100000||after.length>100000)throw Error('每侧最多 10 万字符');
  const a=before?before.replace(/\r\n?/g,'\n').split('\n'):[],b=after?after.replace(/\r\n?/g,'\n').split('\n'):[];
  if(a.length>1000||b.length>1000)throw Error('每侧最多 1000 行，请分段对比');
  const width=b.length+1, table=new Uint16Array((a.length+1)*width);
  for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--)table[i*width+j]=a[i]===b[j]?1+table[(i+1)*width+j+1]:Math.max(table[(i+1)*width+j],table[i*width+j+1]);
  let i=0,j=0,result=[];
  while(i<a.length||j<b.length){if(i<a.length&&j<b.length&&a[i]===b[j]){result.push({type:'same',text:a[i++],old:i,new:++j});}else if(i<a.length&&(j===b.length||table[(i+1)*width+j]>=table[i*width+j+1]))result.push({type:'remove',text:a[i++],old:i,new:null});else result.push({type:'add',text:b[j++],old:null,new:j});}
  return result;
}
const DAY=86400000;
export function calendarDate(value){if(!/^\d{4}-\d{2}-\d{2}$/.test(value)||Number(value.slice(0,4))<100)throw Error('请选择 0100–9999 年的有效日期');const n=Date.parse(value+'T00:00:00Z');if(!Number.isFinite(n)||new Date(n).toISOString().slice(0,10)!==value)throw Error('日期无效');return n;}
export function dateDifference(a,b){return (calendarDate(b)-calendarDate(a))/DAY;}
export function addDays(a,days){if(!Number.isInteger(days)||Math.abs(days)>1000000)throw Error('天数必须是 -1000000 到 1000000 的整数');const result=new Date(calendarDate(a)+days*DAY).toISOString().slice(0,10);calendarDate(result);return result;}
export const unitGroups={
  length:{name:'长度',units:{m:['米',1],cm:['厘米',.01],mm:['毫米',.001],km:['千米',1000],inch:['英寸',.0254],ft:['英尺',.3048],mile:['英里',1609.344]}},
  mass:{name:'质量',units:{kg:['千克',1],g:['克',.001],mg:['毫克',.000001],tonne:['吨',1000],lb:['磅',.45359237],oz:['盎司',.028349523125]}},
  area:{name:'面积',units:{m2:['平方米',1],cm2:['平方厘米',.0001],km2:['平方千米',1000000],ha:['公顷',10000],ft2:['平方英尺',.09290304]}},
  volume:{name:'体积',units:{L:['升',1],mL:['毫升',.001],m3:['立方米',1000],gal:['美制加仑',3.785411784]}},
  temperature:{name:'温度',units:{C:['摄氏度',1],F:['华氏度',1],K:['开尔文',1]}},
  data:{name:'数据存储',units:{B:['字节 B',1],KB:['KB（1000 B）',1000],MB:['MB',1e6],GB:['GB',1e9],TB:['TB',1e12],KiB:['KiB（1024 B）',1024],MiB:['MiB',1048576],GiB:['GiB',1073741824]}},
  time:{name:'时间长度',units:{s:['秒',1],min:['分钟',60],h:['小时',3600],day:['天',86400],week:['周',604800]}}
};
export function convertUnit(value,group,from,to){if(String(value).trim()===''||!Number.isFinite(Number(value)))throw Error('请输入有效有限数字');const n=Number(value),g=unitGroups[group];if(!g?.units[from]||!g.units[to])throw Error('单位不匹配');let result;if(group==='temperature'){const c=from==='C'?n:from==='F'?(n-32)*5/9:n-273.15;if(c< -273.15-1e-10)throw Error('温度不能低于绝对零度');result=to==='C'?c:to==='F'?c*9/5+32:c+273.15;}else{if(n<0)throw Error('此类数值不能为负数');result=n*g.units[from][1]/g.units[to][1];}if(!Number.isFinite(result))throw Error('结果超出支持范围');return Object.is(result,-0)?0:result;}
export function regexMatches(pattern,flags,text){
  if(pattern.length>2000||text.length>100000)throw Error('表达式最多 2000 字符，文本最多 10 万字符');
  if(/[^gimsuy]/.test(flags)||new Set(flags).size!==flags.length)throw Error('标志仅支持不重复的 g i m s u y');
  const regex=new RegExp(pattern,flags),matches=[];let m;
  while((m=regex.exec(text))!==null){matches.push({index:m.index,text:m[0],groups:m.slice(1).map(x=>x??null)});if(!regex.global||matches.length>=1000)break;if(m[0]===''){const point=text.codePointAt(regex.lastIndex);regex.lastIndex+=regex.unicode&&point>0xffff?2:1;}}
  return {matches,truncated:regex.global&&matches.length===1000};
}
