import {validateEditOptions,watermarkPlacement} from './pdf-edit-utils.js';
import {PDFDocument, PDFName, PDFDict, StandardFonts, degrees} from './vendor-pdf-lib.mjs';
import {cleanName} from './image-utils.js';
export const PDF_LIMITS={files:30,fileBytes:50*1024*1024,totalBytes:150*1024*1024,pages:1000,outputs:100};
export function parsePages(text,count){
 if(!Number.isInteger(count)||count<1)throw Error('PDF 没有可用页面');
 if(!text.trim())throw Error('请填写页码范围，例如 1-3,5');
 const values=[],seen=new Set();
 for(const token of text.trim().split(/[,，]/)){
  const m=token.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);if(!m)throw Error('页码格式无效，请使用 1-3,5 这样的格式');
  const start=Number(m[1]),end=Number(m[2]||m[1]);if(start<1||end>count||start>end)throw Error(`页码须在 1–${count} 内，范围起点不能大于终点`);
  for(let n=start;n<=end;n++){if(seen.has(n))throw Error(`同一组内页码 ${n} 重复`);seen.add(n);values.push(n-1);}
 }
 return values;
}
export function splitPlan(count,{mode,ranges='',chunkSize=1}){
 let groups;
 if(mode==='ranges'){groups=ranges.split(/[;；\n]/).filter(s=>s.trim()).map(s=>parsePages(s,count));if(!groups.length)throw Error('请填写至少一组页码');}
 else if(mode==='each'||mode==='chunks'){
  const step=mode==='each'?1:Number(chunkSize);if(!Number.isInteger(step)||step<1||step>count)throw Error(`每份页数须为 1–${count} 的整数`);
  if(Math.ceil(count/step)>PDF_LIMITS.outputs)throw Error('最多生成 100 份 PDF，请增加每份页数或使用页码范围');
  groups=[];for(let start=0;start<count;start+=step)groups.push(Array.from({length:Math.min(step,count-start)},(_,i)=>start+i));
 }else throw Error('拆分方式无效');
 if(groups.length>PDF_LIMITS.outputs||groups.reduce((n,g)=>n+g.length,0)>PDF_LIMITS.pages)throw Error('最多生成 100 份文件、合计 1000 页');
 return groups;
}
export function imagePlacement(width,height,{paper='a4',orientation='auto',margin=10}={}){
 if(!Number.isFinite(width)||!Number.isFinite(height)||width<=0||height<=0)throw Error('图片尺寸无效');
 if(!['a4','letter','image'].includes(paper)||!['auto','portrait','landscape'].includes(orientation))throw Error('页面设置无效');
 margin=Number(margin);if(!Number.isFinite(margin)||margin<0||margin>40)throw Error('页边距须为 0–40 毫米');
 const inset=margin*72/25.4;let pw,ph;
 if(paper==='image'){pw=width*.75+2*inset;ph=height*.75+2*inset;}else{
  [pw,ph]=paper==='a4'?[595.2756,841.8898]:[612,792];
  if(orientation==='landscape'||orientation==='auto'&&width>height)[pw,ph]=[ph,pw];
 }
 if(pw>14400||ph>14400)throw Error('生成页面过大，请缩小图片或改用 A4');
 const scale=Math.min((pw-2*inset)/width,(ph-2*inset)/height),w=width*scale,h=height*scale;
 return {pageWidth:pw,pageHeight:ph,x:(pw-w)/2,y:(ph-h)/2,width:w,height:h};
}
export async function loadStaticPDF(file){
 let doc;
 try{doc=await PDFDocument.load(await file.arrayBuffer(),{updateMetadata:false,throwOnInvalidObject:true});}
 catch(e){if(e.message?.includes('encrypted'))throw Error('此 PDF 已加密，请先用原软件解密后再处理');throw Error('无法读取 PDF，文件可能损坏或不受支持');}
 if(doc.getPageCount()<1||doc.getPageCount()>PDF_LIMITS.pages)throw Error('仅支持 1–1000 页的 PDF');
 if(doc.getForm().getFields().length)throw Error('暂不支持含交互表单或签名字段的 PDF，请先用原软件导出普通 PDF');
 for(const page of doc.getPages()){
  const annotations=page.node.Annots();if(!annotations)continue;
  for(let i=0;i<annotations.size();i++){const a=annotations.lookup(i);if(a instanceof PDFDict&&a.get(PDFName.of('Subtype'))?.toString()==='/Widget')throw Error('暂不支持含表单控件或签名控件的 PDF');}
 }
 return doc;
}
function validateFiles(files){if(!files.length||files.length>PDF_LIMITS.files)throw Error('请选择 1–30 个文件');if(files.some(f=>!f.size||f.size>PDF_LIMITS.fileBytes)||files.reduce((n,f)=>n+f.size,0)>PDF_LIMITS.totalBytes)throw Error('单个文件须在 50 MB 内，每批总大小在 150 MB 内');}
function outputName(name,fallback){return cleanName((name||fallback).replace(/\.pdf$/i,''))+'.pdf';}
async function save(doc,name){doc.setProducer('TelluTips browser-local PDF tools');doc.setCreator('TelluTips');const bytes=await doc.save();if(bytes.length>PDF_LIMITS.totalBytes)throw Error('生成文件超过 150 MB，请减少文件数量');return {name,bytes,pages:doc.getPageCount()};}
export async function processPDF({kind,files,options={}},progress=()=>{},imageLoader=null){
 validateFiles(files);
 if(kind==='inspect'){
  const result=[];for(let i=0;i<files.length;i++){try{const doc=await loadStaticPDF(files[i]);result.push({pages:doc.getPageCount()});}catch(e){result.push({error:e.message});}progress(i+1,files.length,`检查文件 ${i+1}/${files.length}`);}return {inspections:result};
 }
 if(['watermark','rotate','delete','reorder','number'].includes(kind)){
  validateEditOptions(kind,options);if(files.length!==1)throw Error('每次处理一份 PDF');
  const doc=await loadStaticPDF(files[0]),indices=options.ranges?.trim()?parsePages(options.ranges,doc.getPageCount()):doc.getPageIndices();let output=doc;
  if(kind==='reorder'){
   if(indices.length!==doc.getPageCount())throw Error('重排须包含每一页且各出现一次');output=await PDFDocument.create();for(const page of await output.copyPages(doc,indices))output.addPage(page);
  }else if(kind==='number'){
   const font=await doc.embedFont(StandardFonts.Helvetica);for(let j=0;j<indices.length;j++){const p=doc.getPage(indices[j]),b=p.getCropBox(),r=((p.getRotation().angle%360)+360)%360;if(![0,90,180,270].includes(r))throw Error('页面旋转不受支持');const w=r%180?b.height:b.width,h=r%180?b.width:b.height;if(w<60||h<60)throw Error('页面太小，无法添加页码');const label=String(options.start+j),size=12,u=(w-font.widthOfTextAtSize(label,size))/2,v=18;const [x,y]=r===0?[u,v]:r===90?[b.width-v,u]:r===180?[b.width-u,b.height-v]:[v,b.height-u];p.drawText(label,{x:b.x+x,y:b.y+y,size,font,rotate:degrees(r)});}
  }else if(kind==='delete'){
   if(indices.length===doc.getPageCount())throw Error('不能删除全部页面，至少保留一页');
   const removed=new Set(indices);output=await PDFDocument.create();const pages=await output.copyPages(doc,doc.getPageIndices().filter(i=>!removed.has(i)));pages.forEach(p=>output.addPage(p));
  }else if(kind==='rotate'){
   for(const i of indices){const p=doc.getPage(i);p.setRotation(degrees(((p.getRotation().angle+options.angle)%360+360)%360));}
  }else{
   if(!(options.stamp instanceof Uint8Array)||options.stamp.length>2*1024*1024)throw Error('水印图像无效');const stamp=await doc.embedPng(options.stamp);
   for(const i of indices){const p=doc.getPage(i),pos=watermarkPlacement(p.getCropBox(),p.getRotation().angle,stamp.width/stamp.height,options);p.drawImage(stamp,{x:pos.x,y:pos.y,width:pos.width,height:pos.height,rotate:degrees(pos.angle),opacity:options.opacity/100});}
  }
  progress(1,1,'页面处理完成');return {outputs:[await save(output,outputName(files[0].name.replace(/\.pdf$/i,'')+'-'+kind,'processed'))]};
 }
 if(kind==='optimize'){
  if(files.length!==1)throw Error('每次优化一个文件');const doc=await loadStaticPDF(files[0]);const bytes=await doc.save({useObjectStreams:true,addDefaultPage:false});return {outputs:[{name:files[0].name,bytes,pages:doc.getPageCount()}]};
 }
 if(kind==='merge'){
  if(files.length<2)throw Error('请至少添加两个 PDF');
  const output=await PDFDocument.create();let total=0;
  for(let i=0;i<files.length;i++){progress(i,files.length,`读取 ${files[i].name}`);const source=await loadStaticPDF(files[i]);total+=source.getPageCount();if(total>PDF_LIMITS.pages)throw Error('合并后不能超过 1000 页');const pages=await output.copyPages(source,source.getPageIndices());pages.forEach(p=>output.addPage(p));progress(i+1,files.length,`已合并 ${total} 页`);}
  return {outputs:[await save(output,outputName(options.name,'tellutips-merged'))]};
 }
 if(kind==='split'){
  if(files.length!==1)throw Error('拆分时请选择一个 PDF');const source=await loadStaticPDF(files[0]),groups=splitPlan(source.getPageCount(),options),base=cleanName(files[0].name.replace(/\.pdf$/i,'')),outputs=[];let total=0;
  for(let i=0;i<groups.length;i++){const output=await PDFDocument.create();const pages=await output.copyPages(source,groups[i]);pages.forEach(p=>output.addPage(p));const saved=await save(output,`${base}-part-${String(i+1).padStart(3,'0')}.pdf`);total+=saved.bytes.length;if(total>PDF_LIMITS.totalBytes)throw Error('拆分结果总大小超过 150 MB，请减少范围');outputs.push(saved);progress(i+1,groups.length,`已生成 ${i+1}/${groups.length} 份 PDF`);}
  return {outputs};
 }
 if(kind==='images'){
  const output=await PDFDocument.create();let total=0;
  for(let i=0;i<files.length;i++){
   progress(i,files.length,`处理图片 ${i+1}/${files.length}`);
   const data=imageLoader?await imageLoader(files[i],options):{bytes:await files[i].arrayBuffer(),type:files[i].type};
   total+=data.bytes.byteLength;if(total>PDF_LIMITS.totalBytes)throw Error('处理后图片超过 150 MB，请降低质量或减少图片');
   const image=data.type==='image/png'?await output.embedPng(data.bytes):data.type==='image/jpeg'?await output.embedJpg(data.bytes):null;if(!image)throw Error('图片格式不支持');
   const position=imagePlacement(image.width,image.height,options),page=output.addPage([position.pageWidth,position.pageHeight]);page.drawImage(image,{x:position.x,y:position.y,width:position.width,height:position.height});progress(i+1,files.length,`已排版 ${i+1}/${files.length} 张图片`);
  }
  return {outputs:[await save(output,outputName(options.name,'tellutips-images'))]};
 }
 throw Error('未知处理方式');
}
