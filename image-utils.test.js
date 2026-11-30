import test from 'node:test';
import assert from 'node:assert/strict';
import {dimensions,outputName,crc32,createZip} from './image-utils.js';
import {execFileSync} from 'node:child_process';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
test('fit preserves landscape/portrait proportions and prevents upscaling',()=>{
  const opts={mode:'fit',maxWidth:1000,maxHeight:1000};
  assert.deepEqual(dimensions(4000,2000,opts),{width:1000,height:500});
  assert.deepEqual(dimensions(2000,4000,opts),{width:500,height:1000});
  assert.deepEqual(dimensions(400,200,opts),{width:400,height:200});
  assert.deepEqual(dimensions(400,200,{...opts,upscale:true}),{width:1000,height:500});
  assert.deepEqual(dimensions(400,200,{mode:'height',maxHeight:100}),{width:200,height:100});
  assert.deepEqual(dimensions(400,200,{mode:'width',maxWidth:300}),{width:300,height:150});
  assert.throws(()=>dimensions(10000,10000,opts));
  assert.throws(()=>dimensions(100,100,{mode:'fit',maxWidth:0,maxHeight:100}));
  assert.throws(()=>dimensions(100,100,{mode:'width',maxWidth:8192,upscale:true}));
});
test('filenames preserve Unicode, sanitize paths and prevent case-insensitive collisions',()=>{
  const used=new Set(),opts={naming:'original'};
  assert.equal(outputName('旅行.png',0,opts,'webp',used),'旅行.webp');
  assert.equal(outputName('旅行.jpg',1,opts,'webp',used),'旅行-2.webp');
  assert.equal(outputName('PHOTO.png',2,opts,'webp',used),'PHOTO.webp');
  assert.equal(outputName('photo.png',3,opts,'webp',used),'photo-2.webp');
  assert.equal(outputName('../../CON.png',4,opts,'jpg',used).includes('/'),false);
  assert.equal(outputName('CON.png',5,opts,'jpg',used),'image-CON.jpg');
  assert.equal(outputName('x.png',0,{naming:'sequence',prefix:'博客/封面',start:7},'png',used),'博客-封面-007.png');
});
test('ZIP is independently readable, with valid CRC and Unicode filenames',async()=>{
  assert.equal(crc32(new TextEncoder().encode('123456789')),0xcbf43926);
  const entries=[{name:'旅行-001.webp',blob:new Blob([Uint8Array.from([0,1,2,255])])},{name:'test.png',blob:new Blob(['image fixture'])}];
  const zip=await createZip(entries),dir=await mkdtemp(join(tmpdir(),'tellutips-zip-'));
  try{
    const path=join(dir,'images.zip');await writeFile(path,new Uint8Array(await zip.arrayBuffer()));
    const result=execFileSync('python3',['-c',`import zipfile,sys
with zipfile.ZipFile(sys.argv[1]) as z:
 assert z.testzip() is None
 assert z.namelist()==['旅行-001.webp','test.png']
 assert z.read('旅行-001.webp')==bytes([0,1,2,255])
 assert z.read('test.png')==b'image fixture'
 print('ZIP verified')`,path],{encoding:'utf8'});
    assert.match(result,/ZIP verified/);
  }finally{await rm(dir,{recursive:true,force:true});}
});
