'use strict';
const $=s=>document.querySelector(s);
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const S={ctx:{},step:0,original:null,index:0,slides:[],dirty:false,changed:false,pos:'right'};
let timer,busy=false;
function icon(name,size=21){
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${(ICONS[name]||[]).map(([tag,attrs])=>'<'+tag+' '+Object.entries(attrs).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')}</svg>`;
}
function btn(a,label,image,cls=''){
  return `<button data-act="${a}" class="${cls}">${image?icon(image):''}${esc(label)}</button>`;
}
function ib(a,label,image,disabled=false){
  return `<button class="ib" title="${label}" aria-label="${label}" data-act="${a}" ${disabled?'disabled':''}>${icon(image)}</button>`;
}
function notify(text){
  clearTimeout(timer);
  const target=$('#toast');target.textContent=text;target.classList.add('on');
  timer=setTimeout(()=>target.classList.remove('on'),4800);
}
function dialog(title,body){
  const m=$('#modal');
  m.className='';
  m.innerHTML=`<div class="dialogtop row between"><h2 id="modaltitle">${esc(title)}</h2>${ib('close','关闭','X')}</div>${body}`;
  if(!m.open)m.showModal();
}
function closeDialog(){
  const m=$('#modal'),wasShow=m.classList.contains('theater');
  m.close();m.innerHTML='';m.className='';
  if(wasShow){Mobile.fullscreen(false);paint()}
}
function changed(k){S.changed=true;S.dirty=true;Layers.record(k);Recovery.save()}
function paint(){
  Layers.sync();
  const top=S.designTab&&$('.designPanel')?$('.edit').scrollTop:0;
  document.body.classList.toggle('editing',S.step===6);
  document.body.dataset.step=S.step;
  $('#app').innerHTML=S.step===6?Editor.render():S.step>6?Activities.render():Wizard.render();
  Mobile.after();
  if(S.step===6){Editor.after();if(top)$('.edit').scrollTop=top}
  document.title=(S.step===6?S.ctx.title+' · ':'')+'昊好读 · 小学语文';
  Recovery.save();
}
function show(index){
  if(index!==4)S.templateStage=false;
  if(index===6){S.designTab=false;S.role='title';S.pos=S.slides[S.index]?.media?.position||'right'}
  S.step=index;paint();
  window.scrollTo({top:0,behavior:'instant'});
  $('#app h1')?.focus({preventScroll:true});
}
function help(){
  dialog('昊好读 · 使用帮助',`<h3>从课本做一份短课件</h3>
    <p>依次选年级、册次、单元和课文，或直接搜索课名。核对教学目标和风格，再选 4、5 或 6 页。想更贴近课本，可以补充一小段原文。</p>
    <p>收录 ${TEXTBOOKS.length} 册目录、${Graph.rows.length} 个篇目与学习条目。部分组合课按篇列出，版本请以手中教材为准。未找到的课题可在选课文时手动填写。</p>
    <h3>晚会、节日与班会</h3><p>从首页打开“节日与班会”，选择活动，再填写班级、节目单或课堂材料。涉及宣誓、史料的内容以老师核对过的原稿为准。</p>
    <h3>自己设计每一页</h3><p>点击画面中的文字进入“页面设计”。直接拖动可移位，拖动选框右下角可改大小。加文字框、调字体或改变底色默认只影响本页。可复制整页、恢复自动排版，或单独将模板风格应用到全部页。</p>
    <h3>编辑和放映</h3><p>点击缩略图选页，在编辑栏修改文字。将本机图片、音频或视频拖到预览的左边、右边或下方。每页最多 12 份，单个最大 60 MB，合计不超过 90 MB。放映时用左右方向键翻页，按 Esc 退出。</p>
    <h3>怎么搭配插画和任务？</h3><p>首页的“素材与任务库”可按年级、文言文、古诗词和插画查找课文。人物、动物、植物、日月天气和环境可以分别选择。“仅背景”会隐藏前景。页面设计里可添加同伴，单独改一页，或把组合应用到所有页。视频和大图优先展示老师的素材。</p>
    <h3>如何保留修改？</h3><p>看到“已自动保存”，就能在同一台设备、同一应用或浏览器从原入口恢复上一次进度。点击保存状态可清除记录。开始新课、清理浏览器或换电脑前，请先把重要课件保存成 .haodu 草稿，再从“导入课件”打开。</p>
    <p>导出 PPT 后请用 PowerPoint 或 WPS 复查。其他 .pptx 导入后会按本工具的风格重新排版，保留文字、备注和每页最多 12 个素材，不能完整还原图表和动画。旧版 .ppt 请先另存为 .pptx。</p>
    <h3>资料留在本机</h3><p>生成、预览和导出都可离线使用。仅在打开来源或检查更新时联网。课堂活动是原创建议，资料不足时使用通用练习，请老师审核后再上课。</p>`);
}
async function openFile(file){
  if(S.slides.length&&S.dirty&&!confirm('导入会替换尚未保存的课件，要继续吗？'))return;
  const {slides,ctx}=await Disk.open(file);
  S.free=false;S.slides=slides;S.ctx=ctx;S.original={...ctx};S.index=0;S.changed=true;S.dirty=false;S.pos='right';
  Disk.gc(slides);show(6);
  if(slides.warnings?.length)dialog('已导入，请核对',slides.warnings.slice(0,10).map(s=>'<p>'+esc(s)+'</p>').join(''));
  else notify('已导入 '+slides.length+' 页。请逐页核对内容。');
}
function filePrompt(){
  dialog('导入课件',`<p>请从本机选择文件，也可以直接拖进窗口。</p>
    <p><strong>.haodu 草稿</strong><br>恢复昊好读里保存的课件和素材。</p>
    <p><strong>PowerPoint 课件（.pptx）</strong><br>提取文字、备注和每页最多 12 个素材，重新排版。原图表、复杂版式和动画可能丢失。文件最大 100 MB，最多 80 页。旧版 .ppt 请先另存为 .pptx。</p>
    ${btn('pickFile','选择本地文件','FolderOpen','primary')}`);
}
async function run(task){
  if(busy)return;
  busy=true;
  const t=setTimeout(()=>{document.body.classList.add('busy');$('#app').inert=true},300);
  try{await task()}
  catch(err){if(err.name==='AbortError')return;console.error(err);Disk.gc(S.slides);dialog('请检查一下','<p>'+esc(err instanceof SyntaxError?'文件格式有误，请检查后再导入。':err.message)+'</p>')}
  finally{busy=false;clearTimeout(t);document.body.classList.remove('busy');$('#app').inert=false}
}
function handle(a,v){
  if(['freeMode','undo','redo','openLayers','selectLayer','blank','newShape','putShape','toggleLock','topLayer','bottomLayer','dupLayer','removeLayer'].includes(a))return Layers.act(a,v);
  if(a.startsWith('tpl')||a==='templates')return Templates.act(a,v);
  if(a.startsWith('local'))return Mobile.act(a,v);
  if(a.startsWith('shelf')||a==='useTask'||a==='pickTask')return Shelf.act(a,v);
  if(['animals','environments','chooseAnimal','chooseEnv','resetPair','allPair','partner','addPartner','removePartner','figureTab'].includes(a))return Library.act(a,v);
  switch(a){
    case 'saveInfo':return Recovery.info();
    case 'forget':return Recovery.forget();
    case 'backup':closeDialog();return Editor.act('draft');
    case 'close':return closeDialog();
    case 'help':return help();
    case 'import':return filePrompt();
    case 'pickFile':closeDialog();return $('#upload').click();
    case 'resume':S.ctx={...S.original};return show(6);
    case 'new':S.templateStage=false;if(!S.slides.length||!S.dirty||confirm('返回选课页？仍可点击“回到已有课件”继续修改。')){S.ctx={};show(0)}return;
    case 'revise':S.templateStage=false;
      if(S.ctx.eventId){show(8);return Activities.check()}
      if(!S.ctx.grade)return handle('new');
      return show(4);
    case 'graph':return Wizard.act(a,v);
  }
  if(a==='events'||S.step>6)return Activities.act(a,v);
  return S.step===6?Editor.act(a,v):Wizard.act(a,v);
}
function onFile(files,action){
  if(!files.length)return;
  const list=Array.from(files);
  if(list.length>1&&list.some(f=>['pptx','ppt','haodu'].includes(Disk.extension(f.name))))return notify('请一次导入一个课件。');
  run(async()=>{for(const file of list)await action(file)});
}
document.addEventListener('click',ev=>{
  const b=ev.target.closest('button[data-act]');
  if(!b||b.disabled)return;
  run(()=>handle(b.dataset.act,b.dataset.v));
});
document.addEventListener('input',e=>{
  if(e.target.dataset.edit)Editor.updateText(e.target);
  const field=e.target.dataset.context;
  if(field){
    S.ctx[field]=e.target.value;Recovery.save();
    if(field==='goal')for(const b of document.querySelectorAll('.goals button')){
      const active=b.textContent===e.target.value;
      b.classList.toggle('chosen',active);b.setAttribute('aria-pressed',active);
    }
  }
});
$('#modal').addEventListener('cancel',e=>{e.preventDefault();closeDialog()});
document.addEventListener('keydown',e=>{
  if($('#modal').classList.contains('theater')){
    if(e.key==='ArrowRight'||e.key==='PageDown')Editor.advance(1);
    if(e.key==='ArrowLeft'||e.key==='PageUp')Editor.advance(-1);
  }
});
$('#upload').onchange=e=>{onFile(e.target.files,openFile);e.target.value=''};
$('#loadTemplate').onchange=e=>{onFile(e.target.files,Templates.importFile);e.target.value=''};
$('#addmedia').onchange=e=>{onFile(e.target.files,f=>Editor.insert(f));e.target.value=''};
function clearDrag(){
  document.body.classList.remove('dragging');
  document.querySelectorAll('.over').forEach(n=>n.classList.remove('over'));
}
function region(ev){
  const frame=$('#preview');
  if(!frame||!frame.contains(ev.target))return null;
  const box=frame.getBoundingClientRect();
  return ev.clientY>box.top+.69*box.height?'bottom':ev.clientX>box.left+.5*box.width?'right':'left';
}
document.addEventListener('dragover',ev=>{
  if(!ev.dataTransfer.types.includes('Files'))return;
  ev.preventDefault();clearDrag();
  if(S.step!==6)return;
  const area=region(ev);
  if(area){document.body.classList.add('dragging');$('[data-zone="'+area+'"]').classList.add('over')}
  else ev.target.closest('[data-page],.dropbox')?.classList.add('over');
});
document.addEventListener('dragleave',ev=>{if(!ev.relatedTarget)clearDrag()});
document.addEventListener('drop',ev=>{
  ev.preventDefault();
  const area=region(ev);clearDrag();if(busy)return;
  const thumb=ev.target.closest('[data-page]'),media=ev.target.closest('[data-insert]');
  if($('#modal').open)closeDialog();
  onFile(ev.dataTransfer.files,f=>{
    if(['pptx','haodu','ppt'].includes(Disk.extension(f.name)))return openFile(f);
    if(S.step!==6||!(area||thumb||media))return notify('请把素材拖到课件预览区、缩略图或素材栏。');
    const target=thumb?+thumb.dataset.page:S.index;
    return Editor.insert(f,target,area||S.slides[target]?.media?.position||(target===S.index?S.pos:'right'));
  });
});
window.addEventListener('beforeunload',e=>{if(S.dirty&&Recovery.unsafe()){e.preventDefault();e.returnValue=''}});
for(const [k,url] of Object.entries(ART))document.documentElement.style.setProperty('--'+k,'url("'+url+'")');
for(const [k,url] of Object.entries(FIGURES))document.documentElement.style.setProperty('--animal-'+k,'url("'+url+'")');
$('#top').innerHTML=`<button class="brand" data-act="new" aria-label="昊好读，返回选课">
<svg viewBox="0 0 60 52" width="50" height="46" fill="none" aria-hidden="true">
<g stroke="#d77b30" stroke-width="2.6" stroke-linecap="round"><path d="M30 2v4M16 6l3 3M44 6l-3 3M9 15l4 1M51 15l-4 1"/></g>
<path d="M19 19a11 11 0 0122 0l-11 5z" fill="#ec9f49"/>
<g stroke="currentColor" stroke-width="3" stroke-linejoin="round"><path d="M30 48Q20 42 3 44V22L9 22M30 48Q40 42 57 44V22L51 22"/>
<path d="M30 46Q21 38 8 39V18Q21 17 30 25Q39 17 52 18V39Q39 38 30 46Z" fill="#fffdf5"/><path d="M30 25V46"/></g></svg>昊好读</button>
<span class="subject">小学语文</span>
<div class="topactions">${btn('localList','我的课件','FolderOpen','wideNav')}${btn('localSettings','设置',null,'wideNav')}<button id="localSave" data-act="saveInfo" title="查看和管理本机自动保存" aria-live="polite">正在读取…</button>${btn('import','导入课件','Upload')}${btn('help','使用帮助','CircleHelp')}</div>`;
run(Recovery.start);
