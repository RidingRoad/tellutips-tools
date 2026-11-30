import {createTracker,CONSENT_KEY} from './analytics-core.js';
let tracker;
export function trackResult(status){try{tracker?.track('tool_result',status);}catch{}}
export function initAnalytics(tools){
 let storage;try{storage=window.localStorage;}catch{storage={getItem:()=>null,setItem:()=>{}};}
 tracker=createTracker({win:window,doc:document,location:window.location,storage,navigator:window.navigator,tools});
 const panel=document.createElement('section');panel.className='analytics-choice';panel.setAttribute('aria-label','访问统计偏好');panel.hidden=true;
 panel.innerHTML='<div><strong>帮助我们改进工具</strong><p>允许 Google Analytics 统计页面访问与工具使用？统计不包含文件、文件名、输入文字或密钥。拒绝不影响使用。<a href="/privacy/">隐私说明</a></p><p id="analytics-state" role="status"></p></div><div class="actions"><button class="secondary" id="analytics-no">拒绝统计</button><button class="primary" id="analytics-yes">允许统计</button></div>';
 document.body.append(panel);const state=panel.querySelector('#analytics-state'),yes=panel.querySelector('#analytics-yes');
 function open(){panel.hidden=false;state.textContent=tracker.blocked?'浏览器已启用 Global Privacy Control，本页不加载统计。':tracker.read()==='granted'?'当前：已允许，可随时撤回。':tracker.read()==='denied'?'当前：已拒绝统计。':'默认不加载统计，选择允许后才会连接 Google。';yes.disabled=tracker.blocked;}
 panel.querySelector('#analytics-no').onclick=()=>{tracker.choose('denied');panel.hidden=true;};yes.onclick=()=>{tracker.choose('granted');panel.hidden=true;};
 const settings=document.querySelector('#analytics-settings');if(settings)settings.onclick=open;
 if(!tracker.read()&&!tracker.blocked)open();else tracker.start();
 window.addEventListener('storage',e=>{if(e.key===CONSENT_KEY){tracker.read()==='granted'?tracker.start():tracker.stop();}});
 const starts=new Set(['run','alternate','now','wb-run','media-run','lf-run','extra-run','pdf-run','pb-run','batch-run']);
 document.addEventListener('click',e=>{const target=e.target.closest?.('button,a');if(!target)return;if(starts.has(target.id)&&!target.disabled)tracker.track('tool_start');if(target.matches('a[download]')&&target.closest('#controls'))tracker.track('tool_download');},true);
}
