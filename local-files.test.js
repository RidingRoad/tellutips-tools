import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createZip} from './image-utils.js';
import {unzipLocal,safeZipPath} from './local-file-utils.js';
import {removeColor} from './advanced-media.js';
import {runExtended,inferType} from './extended-engine.js';
test('ZIP extracts Store and independent Python Deflate with Unicode and exact CRC',async()=>{
 const zip=await createZip([{name:'目录/你好.txt',blob:new Blob(['你好\nzero\0'])}]);
 const result=await unzipLocal(await zip.arrayBuffer());assert.equal(new TextDecoder().decode(result[0].bytes),'你好\nzero\0');
 const bytes=execFileSync('python3',['-c',"import zipfile,io,sys\nb=io.BytesIO()\nwith zipfile.ZipFile(b,'w',zipfile.ZIP_DEFLATED) as z:z.writestr('目录/你好.txt','hello'*1000)\nsys.stdout.buffer.write(b.getvalue())"]);
 assert.equal(new TextDecoder().decode((await unzipLocal(bytes))[0].bytes),'hello'.repeat(1000));
 await assert.rejects(unzipLocal(bytes,{maxBytes:10}),/限制/);
 const bad=new Uint8Array(await zip.arrayBuffer());bad[30+new TextEncoder().encode('目录/你好.txt').length]^=1;await assert.rejects(unzipLocal(bad),/校验/);
});
test('ZIP rejects traversal, duplicate paths and truncated input',async()=>{
 for(const path of ['../a','/a','C:\\a','a/../b','a//b','a\0b'])assert.throws(()=>safeZipPath(path));
 const zip=await createZip([{name:'A.txt',blob:new Blob(['a'])},{name:'a.txt',blob:new Blob(['b'])}]);await assert.rejects(unzipLocal(await zip.arrayBuffer()),/重名/);await assert.rejects(unzipLocal(new Uint8Array(4)),/不完整/);
});
test('Color removal respects tolerance and preserves other pixel alpha',()=>{const data=new Uint8ClampedArray([255,255,255,255,245,250,250,128,255,0,0,200]);assert.deepEqual([...removeColor(data,'#ffffff',10)],[255,255,255,0,245,250,250,0,255,0,0,200]);});
test('New generators reject reserved names and excessive expansion',async()=>{assert.throws(()=>inferType({},'default'));await assert.rejects(runExtended('url-batch','x'.repeat(2001)+'{n}',{}));await assert.rejects(runExtended('world-time','2026-02-30T12:00:00Z',{zones:'UTC'}));await assert.rejects(runExtended('text-workflow','x',{action:'prefix',arg:'x'.repeat(1001),replacement:''}));});
