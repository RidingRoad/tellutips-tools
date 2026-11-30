export function validateEditOptions(kind,o){
 if(!['watermark','rotate','delete','reorder','number'].includes(kind))throw Error('未知页面操作');
 if(kind==='reorder'&&!o.ranges?.trim())throw Error('请填写全部页码的新顺序');
 if(kind==='number'&&(!Number.isInteger(o.start)||o.start<0||o.start>999999))throw Error('起始页码须为 0–999999');
 if(kind==='delete'&&!o.ranges?.trim())throw Error('请填写要删除的页码，例如 2,4-6');
 if(kind==='rotate'&&![90,180,270].includes(o.angle))throw Error('请选择有效旋转角度');
 if(kind==='watermark'){
  if(typeof o.text!=='string'||!o.text.trim()||[...o.text].length>80||/[\r\n]/.test(o.text))throw Error('水印须为 1–80 个字符的单行文字');
  if(!/^#[0-9a-f]{6}$/i.test(o.color)||![-45,0,45].includes(o.angle))throw Error('水印颜色或角度无效');
  if(!Number.isInteger(o.opacity)||o.opacity<10||o.opacity>80)throw Error('不透明度须为 10–80');
  if(!Number.isInteger(o.width)||o.width<20||o.width>80)throw Error('水印宽度须为 20–80');
 }
}
// Position a stamp in the visible CropBox, compensating for existing page rotation.
export function watermarkPlacement(box,rotation,aspect,{width,angle}){
 const r=((rotation%360)+360)%360;if(![0,90,180,270].includes(r)||!(box.width>0&&box.height>0&&aspect>0))throw Error('页面尺寸或旋转不受支持');
 const vw=r%180?box.height:box.width,vh=r%180?box.width:box.height,a=angle*Math.PI/180;
 let w=vw*width/100,h=w/aspect;const scale=Math.min(1,vw*.9/(Math.abs(Math.cos(a))*w+Math.abs(Math.sin(a))*h),vh*.9/(Math.abs(Math.sin(a))*w+Math.abs(Math.cos(a))*h));w*=scale;h*=scale;
 const u=vw/2-Math.cos(a)*w/2+Math.sin(a)*h/2,v=vh/2-Math.sin(a)*w/2-Math.cos(a)*h/2;
 const [x,y]=r===0?[u,v]:r===90?[box.width-v,u]:r===180?[box.width-u,box.height-v]:[v,box.height-u];
 return {x:box.x+x,y:box.y+y,width:w,height:h,angle:r+angle};
}
export async function makeWatermark(o){
 await document.fonts.ready;const canvas=document.createElement('canvas');const ctx=canvas.getContext('2d');if(!ctx)throw Error('浏览器无法创建水印');
 const font='96px system-ui, "PingFang SC", "Microsoft YaHei", sans-serif';ctx.font=font;const measured=ctx.measureText(o.text.trim());const scale=Math.min(1,2000/Math.max(1,measured.width));canvas.width=Math.ceil(measured.width*scale)+32;canvas.height=Math.ceil(144*scale)+32;ctx.font=`${96*scale}px system-ui, "PingFang SC", "Microsoft YaHei", sans-serif`;ctx.fillStyle=o.color;ctx.textBaseline='middle';ctx.fillText(o.text.trim(),16,canvas.height/2);
 try{const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('水印生成失败')),'image/png'));return new Uint8Array(await blob.arrayBuffer());}finally{canvas.width=canvas.height=0;}
}
