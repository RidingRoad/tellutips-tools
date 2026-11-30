import {regexMatches} from './extra-utils.js';
self.onmessage=({data})=>{try{self.postMessage({result:regexMatches(data.pattern,data.flags,data.text)});}catch(error){self.postMessage({error:error.message});}};
