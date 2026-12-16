// 本机作品库只把文件存在设备自身。索引单独存，列出作品无需读取所有视频。
window.Mobile=(()=>{
  const android=()=>window.HaoduNative?.platform==='android';
  const touch=()=>android()||matchMedia('(max-width:760px), (pointer:coarse) and (max-width:1100px)').matches;
  let base;
  const version='0.3.0',release='https://github.com/haunted-pickle-orbit/easy-ppt/releases/latest';
  function database(){
    return base??=new Promise((resolve,reject)=>{
      const r=indexedDB.open('haodu.books.v1',1);
      r.onupgradeneeded=()=>{for(const k of ['index','files'])r.result.createObjectStore(k)};
      r.onsuccess=()=>resolve(r.result);
      r.onerror=r.onblocked=()=>reject(Error('无法访问本机作品库，请先保存为草稿文件。'));
    });
  }
  async function operation(write,fn){
    const db=await database();
    return new Promise((resolve,reject)=>{
      const tx=db.transaction(['index','files'],write?'readwrite':'readonly');
      tx.onabort=()=>reject(Error('本机保存失败，请检查可用空间并备份草稿。'));
      const req=fn(tx.objectStore('index'),tx.objectStore('files'));
      tx.oncomplete=()=>resolve(req?.result);
    });
  }
  async function add(kind,name,blob,count){
    const id=crypto.getRandomValues(new Uint32Array(4)).join('-');
    await operation(true,(index,files)=>{
      index.put({kind,name,id,count,time:Date.now()},id);files.put(blob,id);
    });
    return id;
  }
  const list=async kind=>(await operation(false,index=>index.getAll())).filter(x=>x.kind===kind).sort((a,b)=>b.time-a.time);
  const get=id=>operation(false,(_,files)=>files.get(id));
  const remove=id=>operation(true,(index,files)=>{index.delete(id);files.delete(id)});
  async function books(){
    const rows=await list('book');
    dialog('我的课件',`<div class="quick">${btn('import','导入课件','Upload','plain')}${S.slides.length?btn('localNew','存入本机','Save','primary'):''}</div>
    ${S.slides.length?`<p>正在编辑　${esc(S.original.title)}　${btn('localResume','继续编辑',null,'link')}</p>`:''}
    <p>自动保存保留上次进度。存入本机后，下次新建课件也能在这里找到它。</p>
    ${rows.map(({id,name,time,count})=>`<div class="bookRow"><button data-act="localOpen" data-v="${id}"><strong>${esc(name)}</strong><small>${count} 页 · ${new Date(time).toLocaleString('zh-CN')}</small></button>
    <div><button data-act="localRename" data-v="${id}">改名</button><button data-act="localBackup" data-v="${id}">导出</button><button class="danger" data-act="localDelete" data-v="${id}">删除</button></div></div>`).join('')||'<p>还没有另存的课件。</p>'}`);
  }
  function settings(){
    dialog('设置与帮助',`<h3>昊好读　${version}</h3>
      <p>课文、模板与生成程序已内置。无需登录，断网也能备课。自动保存和收藏仅在本机，请在换机、卸载、清理数据前导出草稿。</p>
      <div class="quick">${btn('help','使用帮助','CircleHelp','plain')}${btn('saveInfo','管理上次进度',null,'plain')}${btn('templates','我的模板',null,'plain')}</div>
      <h3>版本更新</h3><p>仅在你点击后连接 GitHub 检查新版本。课件和素材留在本机。</p>
      ${btn('localCheck','检查更新',null,'primary')}<p id="newVersion" role="status"></p>`);
  }
  async function check(){
    const target=$('#newVersion');target.textContent='正在检查…';
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),6500);
    try{
      let tag;
      if(android()&&HaoduNative.checkUpdate){target.textContent="请查看系统提示。";return HaoduNative.checkUpdate()}
      else{
        const response=await fetch('https://api.github.com/repos/haunted-pickle-orbit/easy-ppt/releases/latest',{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'});
        if(!response.ok)throw Error();tag=(await response.json()).tag_name;
      }
      tag=String(tag?.tag_name||tag||'').replace(/^v/,'');
      if(!/^\d+\.\d+\.\d+$/.test(tag))throw Error();
      const delta=tag.split('.').map((x,i)=>+x-version.split('.')[i]).find(x=>x);
      target.innerHTML=delta>0?`发现 ${tag}，<a href="${release}" target="_blank" rel="noopener noreferrer">打开下载页</a>`:'已是最新版本。';
    }catch{target.textContent='暂时无法检查更新。可以继续离线备课。'}
    finally{clearTimeout(timer)}
  }
  async function act(a,id){
    switch(a){
      case 'localList':return books();
      case 'localResume':closeDialog();return handle('resume');
      case 'localSettings':return settings();
      case 'localCheck':return check();
      case 'localNew':
        dialog('存入我的课件',`<label class="field">课件名称<input id="bookName" maxlength="60" value="${esc(S.original.title)}"></label>${btn('localStore','保存一份','Save','primary')}`);return;
      case 'localStore':
        await add('book',Disk.cleanName($('#bookName').value),await Disk.makeDraft(S.slides,S.original),S.slides.length);
        S.dirty=false;Recovery.save();return books();
      case 'localRename':{
        const item=await operation(false,index=>index.get(id));
        dialog('修改课件名称',`<label class="field">课件名称<input id="bookName" maxlength="60" value="${esc(item.name)}"></label><button class="primary" data-act="localName" data-v="${id}">保存</button>`);return;
      }
      case 'localName':{
        const item=await operation(false,index=>index.get(id));item.name=Disk.cleanName($('#bookName').value);
        await operation(true,index=>index.put(item,id));return books();
      }
      case 'localBackup':return Disk.save(await get(id),(await operation(false,index=>index.get(id))).name+'.haodu');
      case 'localOpen':{const blob=await get(id);closeDialog();return openFile(new File([blob],'课件.haodu'))}
      case 'localDelete':if(confirm('从我的课件中删除这份副本？')){await remove(id);return books()}return;
      case 'localShare':closeDialog();return Disk.draft(S.slides,S.original,true);
    }
  }
  for(const query of ['(max-width:760px)','(pointer:coarse) and (max-width:1100px)']){
    matchMedia(query).addEventListener('change',()=>{
      if(!document.body||!document.querySelector('#app h1'))return;
      const mode=touch();
      if(mode!==document.body.classList.contains('touch')){
        if(!mode)S.templateStage=false;
        if(S.step<=5&&!$('#modal').open)paint();else after();
      }
    });
  }
  function after(){
    document.body.classList.toggle('touch',touch());
    $('#navbar').innerHTML=[['new','首页','BookOpen'],['localList','我的课件','FolderOpen'],['shelf','素材库','Network'],['localSettings','设置','settings']].map(([a,label,img])=>
      `<button data-act="${a}" ${a===(S.step===6?'localList':'new')?'aria-current="page"':''}>${img==='settings'?'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M3 6h5m4 0h9M3 12h11m4 0h3M3 18h5m4 0h9"/><circle cx="10" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="10" cy="18" r="2"/></svg>':icon(img,22)}${label}</button>`).join('');
    Editor.bindArt();
  }
  async function fullscreen(enable){
    try{
      if(window.HaoduNative?.fullscreen)return HaoduNative.fullscreen(enable);
      if(enable){
        await document.documentElement.requestFullscreen();
        if(touch())await screen.orientation.lock('landscape');
      }else{
        screen.orientation?.unlock?.();if(document.fullscreenElement)await document.exitFullscreen();
      }
    }catch{/* 浏览器不允许锁定方向时仍使用全屏对话框。 */}
  }
  function back(){
    if($('#modal').open)closeDialog();
    else if(S.step===6)handle('new');
    else if(S.step>0&&S.step<=5)Wizard.act('back');
    else if(S.step>6)show(0);
    else return false;
    return true;
  }
  return {android,touch,after,act,fullscreen,back,add,list,get,remove};
})();
