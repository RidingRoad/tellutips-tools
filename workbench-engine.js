import {extendedDefinitions} from './extended-catalog.js';
import {runExtended} from './extended-engine.js';
import {utf8Hex,hexUTF8,morse,cidr,fractions,calculate,moneyUpper,loan,tableText,crxZip,magicBytes,torrentInfo} from './workbench-utils.js';
export async function runWorkbench(id,text,o){
 if(text.length>200000)throw Error('输入最多 20 万字符');
 if(extendedDefinitions.some(d=>d.id===id))return runExtended(id,text,o);
 const plain=(value,name='result.txt')=>({text:typeof value==='string'?value:JSON.stringify(value,null,2),name});
 if(id==='hex-text')return plain(o.direction==='decode'?hexUTF8(text):utf8Hex(text));
 if(id==='morse')return plain(morse(text,o.direction==='decode'));
 if(id==='cidr')return plain(cidr(text));
 if(id==='fraction')return plain(fractions(o.a,o.b,o.op));
 if(id==='calculator')return plain(String(calculate(text)));
 if(id==='money-uppercase')return plain(moneyUpper(text));
 if(id==='table-generator')return plain(tableText(text,o.format==='ascii'),o.format==='ascii'?'table.txt':'table.md');
 if(id==='loan'){const result=loan(Number(o.principal),Number(o.rate),Number(o.months),o.mode);return plain(`总利息：${result.interest.toFixed(2)} 元\n总还款：${result.total.toFixed(2)} 元\n\n期数,还款,本金,利息,余额\n`+result.rows.map(r=>r.join(',')).join('\n'),'repayment.txt');}
 if(id==='zodiac'){const year=Number(text.trim());if(!Number.isInteger(year)||year<1||year>9999)throw Error('年份须为 1–9999');return plain(`${year} 年：${'鼠牛虎兔龙蛇马羊猴鸡狗猪'[((year-4)%12+12)%12]}（春节前请按农历核对）`);}
 if(id==='font-css')return plain('font-family: "'+[...text].map(c=>'\\'+c.codePointAt(0).toString(16)+' ').join('')+'";','font.css');
 if(id==='torrent')return plain(await torrentInfo(new Uint8Array(o.bytes)));
 if(id==='html-entities')return plain(text?Array.from(text).map(c=>`${c}\t&#${c.codePointAt(0)};\t&#x${c.codePointAt(0).toString(16)};`).join('\n'):'');
 if(id==='magicbytes')return plain(magicBytes(new Uint8Array(o.bytes)));
 if(id==='crx-extract')return {bytes:crxZip(new Uint8Array(o.bytes)),name:'extension.zip',mime:'application/zip'};
 if(id==='download-link'){
  const encode=s=>btoa(String.fromCharCode(...new TextEncoder().encode(s))),decode=s=>new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(s),c=>c.charCodeAt(0)));let value=text.trim();
  if(o.direction==='decode'){if(value.startsWith('thunder://')){value=decode(value.slice(10));if(!value.startsWith('AA')||!value.endsWith('ZZ'))throw Error('迅雷封装无效');value=value.slice(2,-2);}else if(value.startsWith('qqdl://'))value=decode(value.slice(7));else if(value.startsWith('flashget://')){value=decode(value.slice(11).split('&')[0]);if(!value.startsWith('[FLASHGET]')||!value.endsWith('[FLASHGET]'))throw Error('快车封装无效');value=value.slice(10,-10);}else if(!/^https?:\/\//.test(value))throw Error('不支持此链接协议');}
  else{if(!/^https?:\/\//.test(value))throw Error('请输入 HTTP/HTTPS 链接');value=o.direction==='thunder'?'thunder://'+encode('AA'+value+'ZZ'):o.direction==='flashget'?'flashget://'+encode('[FLASHGET]'+value+'[FLASHGET]'):'qqdl://'+encode(value);}return plain(value);
 }
 const lib=await import('./workbench/lib.js');return lib.run(id,text,o);
}
