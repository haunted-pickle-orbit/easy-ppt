// 快照同步保存文字和排版。素材只写入一次，写完再切换快照，以防关窗中断写入。
window.Recovery=(()=>{
  const key='haodu.current.v1',files=new WeakMap();
  let ready=false,db,writing=false,again=false,previous=null,blocked=false;
  const status=()=>document.getElementById('localSave');
  const mark=(state,label)=>{
    const el=status();el.dataset.saveState=state;el.textContent=label;
  };
  function database(){
    return db??=new Promise((ok,fail)=>{
      const r=indexedDB.open('haodu.assets.v1',1);
      r.onupgradeneeded=()=>r.result.createObjectStore('media');
      r.onsuccess=()=>ok(r.result);
      r.onerror=r.onblocked=()=>fail(Error('无法打开本机素材库'));
    });
  }
  async function transact(mode,exec){
    const base=await database();
    return new Promise((ok,fail)=>{
      const t=base.transaction('media',mode);
      t.oncomplete=()=>ok();
      t.onabort=()=>fail(t.error||Error('保存中断'));
      exec(t.objectStore('media'));
    });
  }
  function cleanup(ids){
    if(!ids.length)return;
    transact('readwrite',store=>{for(const id of ids)store.delete(id)}).catch(()=>{});
  }
  function fail(){
    mark('failed','未能自动保存');
    notify('无法保存到此浏览器。请点击“保存草稿”备份，再关闭窗口。');
  }
  const conflict=()=>{blocked=true;mark('conflict','另一窗口已修改');notify('请先保存草稿，再刷新查看另一窗口的修改。')};
  const record=s=>s?JSON.parse(s):{};
  async function save(){
    if(!ready||blocked)return;
    if(writing){again=true;return}
    writing=true;
    try{
      do{
        again=false;
        const missing=new Map(),ids=new Set(),stored=new Set(record(previous).ids||[]);
        const slides=S.slides.map(s=>Layers.pack(s,({file,...meta})=>{
          const known=files.get(file);
          const id=stored.has(known)?known:missing.get(file)||crypto.randomUUID?.()||crypto.getRandomValues(new Uint32Array(4)).join('-');
          if(!stored.has(id))missing.set(file,id);
          ids.add(id);
          return {...meta,id};
        }));
        if(missing.size){
          mark('pending','正在保存素材…');
          // 复制文件字节，原来的 U 盘拔掉后仍能打开素材。
          const payload=await Promise.all([...missing].map(async ([file,id])=>[id,new File([await file.arrayBuffer()],file.name,{type:file.type})]));
          await transact('readwrite',store=>{for(const [id,blob] of payload)store.put(blob,id)});
          for(const [file,id] of missing)files.set(file,id);
          if(again){cleanup([...missing.values()]);continue}
        }
        const {step,index,ctx,original,changed,dirty,pos,role,designTab}=S;
        const next=JSON.stringify({step,index,ctx,original,slides,changed,dirty,pos,role,designTab,free:S.free,templateStage:S.templateStage,ids:[...ids],time:Date.now()});
        if(localStorage.getItem(key)!==previous){conflict();return}
        localStorage.setItem(key,next);
        const old=record(previous).ids||[];
        previous=next;
        mark('saved','已自动保存');
        cleanup(old.filter(id=>!ids.has(id)));
      }while(again);
    }catch{fail()}
    finally{writing=false}
  }
  function validContext(data){
    const c=Disk.context(data||{});
    if(!Object.hasOwn(styles,c.theme))delete c.theme;
    if(!Events.list.some(e=>e.id===c.eventId))delete c.eventId;
    if(c.grade&&!Number.isInteger(c.grade))delete c.grade;
    if(c.count&&![4,5,6].includes(c.count)&&!Number.isInteger(c.count))delete c.count;
    return c;
  }
  async function restore(data){
    if(!Array.isArray(data.slides)||data.slides.length>80||!Number.isInteger(data.step)||data.step<0||data.step>8)throw Error();
    const ctx=validContext(data.ctx),step=data.step;
    if((step===8&&!ctx.eventId)||(step===6&&!data.slides.length)||
       (step>=2&&step<=5&&!Graph.book(ctx.grade,ctx.term))||
       (step>=3&&step<=5&&!Graph.book(ctx.grade,ctx.term)?.units?.[ctx.unitIndex])||
       ((step===4||step===5)&&!ctx.theme))throw Error();
    const sources=new Map();
    if(data.ids?.length)await transact('readonly',store=>{
      for(const id of data.ids){
        const r=store.get(id);r.onsuccess=()=>sources.set(id,r.result);
      }
    });
    const slides=data.slides.map((row,i)=>{
      const s=Design.restore(row,row.extras,i);
      for(const k of ['title','subtitle','body','notes'])s[k]=String(row[k]??'').slice(0,20000);
      return Layers.pack({...s,media:row.media,attachments:row.attachments},({id,name,type,position,width,height,unreadable})=>{
        const file=sources.get(id);
        if(!(file instanceof Blob)||!['audio','video','image'].includes(type))throw Error();
        files.set(file,id);
        return {file,name,type,position,width,height,unreadable};
      });
    });
    Object.assign(S,{ctx,original:data.original?validContext(data.original):null,slides,step,
      index:Number.isInteger(data.index)&&slides[data.index]?data.index:0,changed:!!data.changed,dirty:!!data.dirty,
      pos:['left','right','bottom'].includes(data.pos)?data.pos:'right',
      role:Object.hasOwn(Design.boxNames,data.role)?data.role:'title',free:!!data.free,templateStage:!!data.templateStage,designTab:!!data.designTab});
  }
  async function start(){
    try{
      previous=localStorage.getItem(key);
      if(previous){
        await restore(record(previous));
        mark('saved','已自动保存');
      }else mark('empty','本机自动保存');
      paint();
      if(S.step===8)Activities.check();
      if(previous)notify(S.step===6?'已恢复上次课件 · 第 '+(S.index+1)+' 页':'已恢复上次进度');
    }catch{
      blocked=true;
      mark('failed','恢复失败');
      Object.assign(S,{ctx:{},original:null,step:0,slides:[],index:0,dirty:false,changed:false});
      paint();
      notify('无法读取本机进度。可导入草稿，或点击“恢复失败”清除旧记录后重试。');
    }
    ready=true;
  }
  function info(){
    dialog('本机自动保存',`<p>同一台设备、同一个应用或浏览器，用原来的入口打开，会接着上次选课或编辑。这里只保留最近一份，重新生成或导入会替换它。</p>
    <p>清理浏览器数据、无痕窗口、切换浏览器或移动程序可能使记录丢失。多份课件、换机和长期备份请另存 .haodu 草稿。</p>
    <div class="row between">${S.slides.length?btn('backup','另存一份草稿','Save','primary'):''}${btn('forget','清除本机进度','Trash2','link danger')}</div>`);
  }
  async function forget(){
    if(writing)return notify('正在保存素材，请稍后再试。');
    if(!confirm('清除这台设备上的上次选课、课件和缓存素材并返回首页？已下载的草稿和 PPT 会保留。'))return;
    localStorage.removeItem(key);previous=null;
    try{await transact('readwrite',store=>store.clear())}catch{notify('进度已清除，浏览器未能清除素材缓存。')}
    location.reload();
  }
  return {start,save,info,forget,unsafe:()=>writing||blocked||status()?.dataset.saveState==='failed'};
})();
