import {unzipLocal} from './local-file-utils.js';
self.onmessage=async({data})=>{try{const entries=await unzipLocal(data);self.postMessage({entries},entries.map(x=>x.bytes.buffer));}catch(e){self.postMessage({error:e.message});}};
