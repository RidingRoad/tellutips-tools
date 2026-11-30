import qrcode from './vendor-qrcode.mjs';
qrcode.stringToBytes = text => Array.from(new TextEncoder().encode(text));
export function makeQR(text,level='M') {
  if(!text.trim())throw Error('请输入文字或网址');
  if(new TextEncoder().encode(text).length>1200)throw Error('内容最多 1200 个 UTF-8 字节，请缩短文字');
  if(!['L','M','Q','H'].includes(level))throw Error('容错等级无效');
  try{const qr=qrcode(0,level);qr.addData(text,'Byte');qr.make();return qr;}catch{throw Error('内容超过当前容错等级的容量，请缩短内容或降低容错等级');}
}
export function qrSVG(qr){const count=qr.getModuleCount(),side=count+8;let path='';for(let r=0;r<count;r++)for(let c=0;c<count;c++)if(qr.isDark(r,c))path+=`M${c+4} ${r+4}h1v1h-1z`;return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${side} ${side}" width="${side*8}" height="${side*8}" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${side}v${side}H0z"/><path fill="#000" d="${path}"/></svg>`;}
