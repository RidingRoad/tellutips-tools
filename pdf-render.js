import * as pdfjs from './pdfjs/pdf.mjs';
import {renderSize,BATCH_LIMITS} from './pdf-batch-utils.js';
pdfjs.GlobalWorkerOptions.workerSrc=new URL('./pdfjs/pdf.worker.mjs',import.meta.url).href;
export async function renderPDF(file,options,signal,onPage){
 if(signal.aborted)throw new DOMException('已停止','AbortError');
 const base=new URL('./pdfjs/',import.meta.url).href;
 const task=pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer()),cMapUrl:base+'cmaps/',cMapPacked:true,standardFontDataUrl:base+'standard_fonts/',wasmUrl:base+'wasm/',iccUrl:base+'iccs/',isEvalSupported:false,stopAtErrors:true,enableXfa:false,canvasMaxAreaInBytes:64000000,disableWorkerRendering:true});
 let renderTask;const abort=()=>{renderTask?.cancel();void task.destroy();};signal.addEventListener('abort',abort,{once:true});if(signal.aborted)abort();
 task.onPassword=()=>{void task.destroy();};
 try{
  const doc=await task.promise;if(doc.isPureXfa)throw Error('暂不支持 XFA 表单');
  if(doc.numPages>BATCH_LIMITS.pages)throw Error('单份 PDF 最多 100 页');
  for(let n=1;n<=doc.numPages;n++){
   if(signal.aborted)throw new DOMException('已停止','AbortError');
   const page=await doc.getPage(n),original=page.getViewport({scale:1}),size=renderSize(original.width,original.height,options.dpi),viewport=page.getViewport({scale:size.scale});
   const canvas=document.createElement('canvas');canvas.width=size.width;canvas.height=size.height;
   try{
    const ctx=canvas.getContext('2d');if(!ctx)throw Error('浏览器无法创建画布');
    renderTask=page.render({canvasContext:ctx,viewport,background:'rgb(255,255,255)',annotationMode:pdfjs.AnnotationMode.ENABLE});await renderTask.promise;
    if(signal.aborted)throw new DOMException('已停止','AbortError');
    const type=options.format==='png'?'image/png':'image/jpeg';const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('图片编码失败')),type,options.quality/100));
    if(signal.aborted)throw new DOMException('已停止','AbortError');await onPage({blob,page:n,pages:doc.numPages,width:original.width,height:original.height,pixelWidth:size.width,pixelHeight:size.height});
   }finally{renderTask=null;canvas.width=canvas.height=0;page.cleanup();}
  }
 }catch(e){if(signal.aborted)throw new DOMException('已停止','AbortError');throw e;}finally{signal.removeEventListener('abort',abort);await task.destroy();}
}
