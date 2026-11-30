import {processPDF} from './pdf-core.js';
async function imageLoader(file,options){
 let image,canvas;
 try{
  image=await createImageBitmap(file);
  if(image.width*image.height>40000000)throw Error('图片不能超过 4000 万像素');
  canvas=new OffscreenCanvas(image.width,image.height);const ctx=canvas.getContext('2d');if(!ctx)throw Error('浏览器无法创建图片画布');ctx.fillStyle='#fff';ctx.fillRect(0,0,image.width,image.height);ctx.drawImage(image,0,0);
  const quality=Number(options.quality);if(!Number.isInteger(quality)||quality<50||quality>100)throw Error('图片质量须为 50–100');
  const blob=await canvas.convertToBlob({type:'image/jpeg',quality:quality/100});return {bytes:await blob.arrayBuffer(),type:'image/jpeg'};
 }catch(e){throw Error(`${file.name}：${e.name==='InvalidStateError'?'图片损坏或无法解码':e.message}`);}
 finally{image?.close();if(canvas)canvas.width=canvas.height=0;}
}
self.onmessage=async({data})=>{try{const result=await processPDF(data,(done,total,message)=>self.postMessage({progress:{done,total,message}}),imageLoader);self.postMessage({result},(result.outputs||[]).map(o=>o.bytes.buffer));}catch(e){self.postMessage({error:e.message||'处理失败，请检查文件'});}};
