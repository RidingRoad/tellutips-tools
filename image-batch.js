import {trackResult} from './analytics.js';
import {dimensions, outputName, createZip} from './image-utils.js';
const MB = 1024 * 1024, MAX_TOTAL = 200 * MB;
const formats = {'image/jpeg':'jpg','image/png':'png','image/webp':'webp'};
const size = n => n >= MB ? `${(n/MB).toFixed(2)} MB` : `${(n/1024).toFixed(1)} KB`;
export function mountImageBatch(container) {
  container.innerHTML = `
    <div class="batch-intro"><div><span class="eyebrow">IMAGE STUDIO</span><h2>一次处理，整批带走。</h2><p>压缩、转换、调整尺寸与命名，一次完成。</p></div><span class="local-badge">✓ 图片不上传</span></div>
    <label class="upload batch-upload" id="dropzone"><span class="upload-symbol" aria-hidden="true">▧</span><strong>选择多张图片，或拖放到这里</strong><span>JPEG / PNG / WebP · 每张最多 20 MB · 最多 100 张，共 200 MB</span><input id="files" type="file" multiple accept="image/jpeg,image/png,image/webp" aria-label="选择图片（可多选）"></label>
    <div class="batch-settings">
      <fieldset><legend>格式与质量</legend><label class="field">输出格式<select id="image-format"><option value="image/webp">WebP</option><option value="image/jpeg">JPEG（白色背景）</option><option value="image/png">PNG（无损编码）</option><option value="original">保持原格式</option></select></label><label class="field">输出质量（1–100）<input id="image-quality" type="number" min="1" max="100" value="80"></label><p class="hint">PNG 不使用质量参数。压缩后的文件可能比原图更大。</p></fieldset>
      <fieldset><legend>尺寸调整</legend><label class="field">缩放方式<select id="resize-mode"><option value="fit">适应最大宽高</option><option value="original">保留原始尺寸</option><option value="width">指定宽度</option><option value="height">指定高度</option></select></label><div class="dimension-fields"><label class="field">最大宽度（px）<input id="image-width" type="number" value="1920" min="1" max="8192"></label><label class="field">最大高度（px）<input id="image-height" type="number" value="1920" min="1" max="8192"></label></div><label class="check"><input id="allow-upscale" type="checkbox">允许放大小图</label><p class="hint">保持比例，不裁切、不拉伸。原图最多 4000 万像素，输出边长最多 8192 px。</p></fieldset>
      <fieldset><legend>批量命名</legend><label class="field">命名方式<select id="naming-mode"><option value="original">保留原文件名</option><option value="sequence">统一前缀 + 序号</option></select></label><label class="field">文件名前缀<input id="name-prefix" value="tellutips" maxlength="80" disabled></label><label class="field">起始序号<input id="name-start" type="number" min="1" max="999999" value="1" disabled></label><p class="hint">按队列顺序编号；重名自动加后缀，避免覆盖。</p></fieldset>
    </div>
    <div class="batch-toolbar"><div class="actions"><button id="batch-run" class="primary" disabled>开始批量处理</button><button id="batch-cancel" class="secondary" hidden>停止处理</button><button id="batch-clear" class="secondary" disabled>清空队列</button></div><p id="batch-summary" role="status" aria-live="polite">还没有添加图片</p></div>
    <progress id="batch-progress" value="0" max="1" aria-label="批量处理进度" hidden></progress>
    <p id="batch-notice" class="batch-notice" role="status" hidden></p>
    <div id="image-list" class="image-list" aria-label="图片队列"></div>
    <div id="batch-results" class="batch-results" hidden><div><strong id="result-summary"></strong><p class="hint">ZIP 包含本轮成功处理的图片；失败项可移除后重试。</p></div><button id="zip-download" class="primary">打包下载 ZIP</button><a id="zip-ready" class="secondary" hidden>再次下载 ZIP</a></div>`;
  const $ = s => container.querySelector(s);
  let items = [], busy = false, cancelled = false, zipURL = null, revision = 0;
  function notice(message) { $('#batch-notice').textContent = message; $('#batch-notice').hidden = !message; }
  function revokeZip() { if(zipURL) URL.revokeObjectURL(zipURL); zipURL=null; $('#zip-ready').hidden=true; }
  function discard(item) { if(item.url) URL.revokeObjectURL(item.url); item.url=null; item.blob=null; }
  function invalidate() { revision++; revokeZip(); items.forEach(i=>{discard(i);i.state='等待处理';i.error=false;}); $('#batch-results').hidden=true; $('#batch-progress').hidden=true; }
  function controls() {
    container.querySelectorAll('.batch-settings input,.batch-settings select').forEach(el=>el.disabled=busy);
    $('#files').disabled=busy; $('#batch-run').disabled=busy||!items.length; $('#batch-clear').disabled=busy||!items.length;
    $('#batch-cancel').hidden=!busy; $('#batch-cancel').disabled=cancelled; $('#zip-download').disabled=busy;
    if(!busy){ const mode=$('#resize-mode').value; $('#image-width').disabled=!['fit','width'].includes(mode); $('#image-height').disabled=!['fit','height'].includes(mode); $('#allow-upscale').disabled=mode==='original'; $('#image-quality').disabled=$('#image-format').value==='image/png'; $('#name-prefix').disabled=$('#name-start').disabled=$('#naming-mode').value==='original'; }
  }
  function render() {
    const list=$('#image-list'); list.replaceChildren();
    items.forEach((item,index)=>{
      const row=document.createElement('div'); row.className='image-row';
      const thumb=document.createElement(item.url?'img':'span'); thumb.className='image-thumb';
      if(item.url){thumb.src=item.url;thumb.alt=`${item.name} 处理结果预览`;}else{thumb.textContent='▧';thumb.setAttribute('aria-hidden','true');}
      const info=document.createElement('div');info.className='image-row-info';
      const title=document.createElement('strong');title.textContent=item.file.name;
      const status=document.createElement('p'); status.className=item.error?'image-failure':'hint';
      status.textContent=item.blob?`${item.width} × ${item.height} · ${size(item.file.size)} → ${size(item.blob.size)} · ${item.blob.size<=item.file.size?'减少':'增加'} ${Math.abs((1-item.blob.size/item.file.size)*100).toFixed(1)}%`: `${size(item.file.size)} · ${item.state}`;
      info.append(title,status);
      if(item.blob){const name=document.createElement('span');name.className='output-name';name.textContent=item.name;info.append(name);}
      const actions=document.createElement('div');actions.className='image-row-actions';
      if(item.url){const a=document.createElement('a');a.href=item.url;a.download=item.name;a.className='secondary';a.textContent='下载';a.setAttribute('aria-label',`下载 ${item.name}`);actions.append(a);}
      const remove=document.createElement('button');remove.className='secondary';remove.textContent='移除';remove.disabled=busy;remove.setAttribute('aria-label',`移除 ${item.file.name}`);remove.onclick=()=>{discard(item);items.splice(index,1);invalidate();notice('队列已更新，请重新处理。');render();};actions.append(remove);
      row.append(thumb,info,actions);list.append(row);
    });
    const success=items.filter(i=>i.blob), failed=items.filter(i=>i.error).length;
    $('#batch-summary').textContent=items.length?`${items.length} 张图片 · 共 ${size(items.reduce((n,i)=>n+i.file.size,0))}${busy?' · 正在处理':''}`:'还没有添加图片';
    $('#batch-results').hidden=!success.length;
    if(success.length){const before=success.reduce((n,i)=>n+i.file.size,0),after=success.reduce((n,i)=>n+i.blob.size,0);$('#result-summary').textContent=`已完成 ${success.length}/${items.length} 张${failed?`，失败 ${failed} 张`:''} · ${size(before)} → ${size(after)}`;}
    controls();
  }
  function addFiles(files) {
    if(busy)return;
    let total=items.reduce((n,i)=>n+i.file.size,0), errors=[], added=0;
    for(const file of files){let error=!formats[file.type]?'仅支持 JPEG、PNG、WebP':!file.size?'文件为空':file.size>20*MB?'单张超过 20 MB':items.length>=100?'最多添加 100 张':total+file.size>MAX_TOTAL?'总大小不能超过 200 MB':'';
      if(error){errors.push(`${file.name}：${error}`);continue;}
      items.push({file,state:'等待处理'});total+=file.size;added++;
    }
    if(added)invalidate(); notice([added?`已添加 ${added} 张图片。`:'',...errors.slice(0,5),errors.length>5?`另有 ${errors.length-5} 个文件未添加。`:''].filter(Boolean).join('\n'));$('#files').value='';render();
  }
  $('#files').onchange=e=>addFiles(e.target.files);
  const drop=$('#dropzone');for(const name of ['dragenter','dragover'])drop.addEventListener(name,e=>{e.preventDefault();if(!busy)drop.classList.add('dragging');});
  drop.addEventListener('dragleave',()=>drop.classList.remove('dragging'));drop.addEventListener('drop',e=>{e.preventDefault();drop.classList.remove('dragging');addFiles(e.dataTransfer.files);});
  $('.batch-settings').addEventListener('input',()=>{if(busy)return;const had=items.some(i=>i.blob);invalidate();if(had)notice('设置已改变，请重新处理后下载。');render();});
  $('#batch-clear').onclick=()=>{invalidate();items=[];notice('');render();};
  $('#batch-cancel').onclick=()=>{cancelled=true;controls();notice('正在停止，将保留已完成的图片。');};
  $('#batch-run').onclick=async()=>{
    const settings={mode:$('#resize-mode').value,maxWidth:Number($('#image-width').value),maxHeight:Number($('#image-height').value),upscale:$('#allow-upscale').checked,format:$('#image-format').value,quality:Number($('#image-quality').value),naming:$('#naming-mode').value,prefix:$('#name-prefix').value,start:Number($('#name-start').value)};
    try {dimensions(1,1,{...settings,upscale:false});if(settings.format!=='image/png'&&(!Number.isInteger(settings.quality)||settings.quality<1||settings.quality>100))throw Error('质量须为 1–100 的整数');if(settings.naming==='sequence'&&(!settings.prefix.trim()||!Number.isInteger(settings.start)||settings.start<1||settings.start>999999))throw Error('请填写文件名前缀，起始序号须为 1–999999 的整数');}catch(e){notice(e.message);trackResult('error');return;}
    invalidate();busy=true;cancelled=false;notice('正在逐张处理，请保持此页面打开。');$('#batch-progress').hidden=false;$('#batch-progress').max=items.length;$('#batch-progress').value=0;render();
    let total=0, used=new Set();
    for(let index=0;index<items.length;index++){
      if(cancelled)break;
      const item=items[index];item.state='处理中…';render();
      let bitmap,canvas;
      try{
        bitmap=await createImageBitmap(item.file);if(cancelled){item.state='未处理';break;}
        const d=dimensions(bitmap.width,bitmap.height,settings), format=settings.format==='original'?item.file.type:settings.format;
        canvas=document.createElement('canvas');canvas.width=d.width;canvas.height=d.height;
        const ctx=canvas.getContext('2d');if(!ctx)throw Error('浏览器无法创建绘图画布');
        if(format==='image/jpeg'){ctx.fillStyle='#ffffff';ctx.fillRect(0,0,d.width,d.height);}
        ctx.drawImage(bitmap,0,0,d.width,d.height);
        const blob=await new Promise(resolve=>canvas.toBlob(resolve,format,settings.quality/100));
        if(cancelled){item.state='未处理';break;}
        if(!blob||blob.type!==format)throw Error('当前浏览器不支持此格式编码，请尝试 PNG 或 JPEG');
        if(total+blob.size>MAX_TOTAL)throw Error('输出总大小超过 200 MB，请降低尺寸或分批处理');
        total+=blob.size;item.blob=blob;item.width=d.width;item.height=d.height;item.name=outputName(item.file.name,index,settings,formats[format],used);item.url=URL.createObjectURL(blob);item.state='已完成';
      }catch(e){item.error=true;item.state=e.name==='InvalidStateError'?'图片无法解码，文件可能损坏':e.message||'处理失败';}
      finally{bitmap?.close();if(canvas){canvas.width=canvas.height=0;}}
      $('#batch-progress').value=index+1;render();await new Promise(resolve=>setTimeout(resolve,0));
    }
    items.filter(i=>!i.blob&&!i.error).forEach(i=>i.state=cancelled?'已停止，尚未处理':'未处理');
    busy=false;const successes=items.filter(i=>i.blob).length;trackResult(cancelled?'cancelled':items.some(i=>i.error)?successes?'partial':'error':'success');notice(`${cancelled?'已停止':'处理完成'}：成功 ${successes} 张，失败 ${items.filter(i=>i.error).length} 张${cancelled?`，未处理 ${items.filter(i=>!i.blob&&!i.error).length} 张`:''}。${successes?'可逐张下载或打包 ZIP。':'请检查图片和设置后重试。'}`);render();
  };
  $('#zip-download').onclick=async()=>{
    const entries=items.filter(i=>i.blob).map(i=>({name:i.name,blob:i.blob})), version=revision;
    if(!entries.length)return;
    $('#zip-download').disabled=true;$('#zip-download').textContent='正在打包…';
    try{const zip=await createZip(entries);if(version!==revision)return;revokeZip();zipURL=URL.createObjectURL(zip);const a=$('#zip-ready');a.href=zipURL;a.download='tellutips-images.zip';a.hidden=false;a.textContent=`下载 ZIP · ${size(zip.size)}`;a.click();notice('ZIP 已准备好。若下载未开始，请点击“下载 ZIP”。');}
    catch(e){notice(`打包失败：${e.message}，可尝试逐张下载或分批处理。`);}
    finally{$('#zip-download').textContent='打包下载 ZIP';$('#zip-download').disabled=busy;}
  };
  window.addEventListener('pagehide',event=>{if(!event.persisted){revokeZip();items.forEach(discard);}});
  render();
}
