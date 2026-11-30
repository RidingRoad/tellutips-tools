// Pure image planning and ZIP helpers; no network requests or third-party services.
export const MAX_PIXELS = 40_000_000;
export function dimensions(width, height, {mode, maxWidth, maxHeight, upscale = false}) {
  if (!(width > 0 && height > 0) || width * height > MAX_PIXELS) throw Error('原图不能超过 4000 万像素');
  const valid = n => Number.isInteger(n) && n >= 1 && n <= 8192;
  if (['width','fit'].includes(mode) && !valid(maxWidth)) throw Error('宽度须为 1–8192 的整数');
  if (['height','fit'].includes(mode) && !valid(maxHeight)) throw Error('高度须为 1–8192 的整数');
  if (!['original','width','height','fit'].includes(mode)) throw Error('请选择尺寸模式');
  let scale = mode === 'width' ? maxWidth / width : mode === 'height' ? maxHeight / height : mode === 'fit' ? Math.min(maxWidth / width, maxHeight / height) : 1;
  if (!upscale) scale = Math.min(1, scale);
  const w = Math.max(1, Math.round(width * scale)), h = Math.max(1, Math.round(height * scale));
  if (w > 8192 || h > 8192 || w * h > MAX_PIXELS) throw Error('输出边长不能超过 8192，且不能超过 4000 万像素，请缩小尺寸');
  return {width: w, height: h};
}
export function cleanName(value) {
  return value.normalize('NFC').replace(/[\x00-\x1f\x7f<>:"/\\|?*]/g, '-').replace(/[. ]+$/g, '').replace(/^[. ]+/g, '').slice(0, 90).trim() || 'image';
}
export function outputName(original, index, {naming, prefix, start}, extension, used) {
  const stem = naming === 'sequence' ? `${cleanName(prefix)}-${String(start + index).padStart(3, '0')}` : cleanName(original.replace(/\.[^.]+$/, ''));
  let base = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i.test(stem) ? `image-${stem}` : stem;
  let name = `${base}.${extension}`, suffix = 2;
  while (used.has(name.toLowerCase())) name = `${base}-${suffix++}.${extension}`;
  used.add(name.toLowerCase());
  return name;
}
const crcTable = Uint32Array.from({length:256}, (_, i) => {
  let c = i; for (let j=0;j<8;j++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0;
});
export function crc32(bytes) { let c = 0xffffffff; for (const b of bytes) c = crcTable[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
// ZIP STORE: images are already encoded/compressed. UTF-8 filenames, CRC-32, no ZIP64.
export async function createZip(entries) {
  if (!entries.length || entries.length > 65535) throw Error('没有可打包的图片，或文件数量超限');
  const parts = [], central = []; let offset = 0, centralSize = 0;
  const now = new Date(), time = (now.getHours()<<11)|(now.getMinutes()<<5)|(now.getSeconds()>>1), date = ((Math.max(1980,now.getFullYear())-1980)<<9)|((now.getMonth()+1)<<5)|now.getDate();
  for (const {name, blob} of entries) {
    const filename = new TextEncoder().encode(name), data = new Uint8Array(await blob.arrayBuffer());
    if (filename.length > 65535 || data.length + offset > 0xffffffff) throw Error('ZIP 文件过大');
    const crc = crc32(data), local = new Uint8Array(30 + filename.length), lv = new DataView(local.buffer);
    lv.setUint32(0,0x04034b50,true); lv.setUint16(4,20,true); lv.setUint16(6,0x0800,true);
    lv.setUint16(10,time,true); lv.setUint16(12,date,true); lv.setUint32(14,crc,true);
    lv.setUint32(18,data.length,true); lv.setUint32(22,data.length,true); lv.setUint16(26,filename.length,true); local.set(filename,30);
    const record = new Uint8Array(46 + filename.length), cv = new DataView(record.buffer);
    cv.setUint32(0,0x02014b50,true); cv.setUint16(4,20,true); cv.setUint16(6,20,true); cv.setUint16(8,0x0800,true);
    cv.setUint16(12,time,true); cv.setUint16(14,date,true); cv.setUint32(16,crc,true); cv.setUint32(20,data.length,true); cv.setUint32(24,data.length,true);
    cv.setUint16(28,filename.length,true); cv.setUint32(42,offset,true); record.set(filename,46);
    parts.push(local, blob); central.push(record); offset += local.length + data.length; centralSize += record.length;
  }
  const end = new Uint8Array(22), ev = new DataView(end.buffer);
  ev.setUint32(0,0x06054b50,true); ev.setUint16(8,entries.length,true); ev.setUint16(10,entries.length,true);
  ev.setUint32(12,centralSize,true); ev.setUint32(16,offset,true);
  return new Blob([...parts,...central,end],{type:'application/zip'});
}
