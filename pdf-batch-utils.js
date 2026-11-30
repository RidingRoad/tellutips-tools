import {cleanName} from './image-utils.js';
export const BATCH_LIMITS={files:20,input:150*1024*1024,file:50*1024*1024,output:150*1024*1024,pages:100,pixels:16000000,edge:8192};
export function renderSize(width,height,dpi){
 if(![72,100,150,200,300].includes(Number(dpi)))throw Error('请选择有效分辨率');
 if(!Number.isFinite(width)||!Number.isFinite(height)||width<=0||height<=0)throw Error('页面尺寸无效');
 const scale=Number(dpi)/72,w=Math.max(1,Math.ceil(width*scale-1e-8)),h=Math.max(1,Math.ceil(height*scale-1e-8));
 if(w>BATCH_LIMITS.edge||h>BATCH_LIMITS.edge||w*h>BATCH_LIMITS.pixels)throw Error('页面过大，请降低 DPI（每页最多 1600 万像素、边长 8192）');
 return {scale,width:w,height:h};
}
export function uniqueStem(name,used){let stem=cleanName(name.replace(/\.pdf$/i,''));if(/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i.test(stem))stem='pdf-'+stem;let next=stem,n=2;while(used.has(next.toLowerCase()))next=`${stem}-${n++}`;used.add(next.toLowerCase());return next;}
export function chooseSmaller(original,candidate){return candidate.size<original.size?{blob:candidate,saved:original.size-candidate.size,kept:false}:{blob:original,saved:0,kept:true};}
export function validateBatchOptions(options,compress){if(compress&&!['structure','raster'].includes(options.mode))throw Error('请选择压缩模式');if(!compress&&!['png','jpeg'].includes(options.format))throw Error('请选择图片格式');if(!compress||options.mode==='raster'){renderSize(72,72,options.dpi);if((compress||options.format==='jpeg')&&(!Number.isInteger(options.quality)||options.quality<40||options.quality>100))throw Error('JPEG 质量须为 40–100');}}
