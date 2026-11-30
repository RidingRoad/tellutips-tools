import {runWorkbench} from './workbench-engine.js';
self.onmessage=async({data})=>{try{self.postMessage({result:await runWorkbench(data.id,data.text,data.options)});}catch(e){self.postMessage({error:e.message||'处理失败'});}};
