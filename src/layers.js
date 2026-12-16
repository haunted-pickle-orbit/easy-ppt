// 编辑模型按页保存。File 对象只读，历史中的每次按键无需拷贝整个视频。
window.Layers=(()=>{
  const roles={title:'标题',subtitle:'引导语',body:'正文',media:'素材 1'};
  for(const [prefix,n,label] of [['extra',32,'文字框'],['shape',20,'形状'],['media',12,'素材'],['figure',3,'插画']])
    for(let i=prefix==='media'?1:0;i<n;i++)roles[prefix+i]=label+' '+(i+1);
  const shapes={rect:'矩形',round:'圆角矩形',ellipse:'椭圆'};
  const isText=k=>/^(title|subtitle|body|extra\d+)$/.test(k);
  const media=s=>[s.media,...s.attachments||[]].filter(Boolean);
  const mediaKey=i=>i?'media'+i:'media';
  const byRole=(s,k)=>k==='media'?s.media:s.attachments?.[Number(k.slice(5))-1];
  function pack(s,fn){
    const copy={...s,media:s.media?fn(s.media):null};
    if(s.attachments?.length)copy.attachments=s.attachments.map(fn);
    return copy;
  }
  function settings(raw,d){
    for(const key of ['order','locked']){
      if(Array.isArray(raw[key])){
        const a=[...new Set(raw[key].filter(k=>typeof k==='string'&&Object.hasOwn(roles,k)))];
        if(a.length)d[key]=a;
      }
    }
    if(Array.isArray(raw.shapes)&&raw.shapes.length)d.shapes=raw.shapes.slice(0,20).map(k=>Object.hasOwn(shapes,k)?k:'rect');
    if(raw.blank===true)d.blank=true;
    if(window.Templates?.valid(raw.template))d.template=raw.template;
  }
  function scene(s,output,box,d){
    if(d.blank)output=output.filter((o,i)=>!i||o.role&&o.role!=='page'||o.kind==='landscape'||o.kind==='animal');
    const all=media(s);
    if(all.length>1){
      const main=output.find(o=>o.role==='media');
      const n=all.length,cols=n<=3?1:n<=8?2:3,rows=Math.ceil(n/cols);
      const onLeft=s.media.position==='left',bottom=s.media.position==='bottom'&&s.media.type!=='audio';
      const width=bottom?1100:548,x=bottom?90:onLeft?74:652;
      for(const [i,m] of all.entries()){
        const k=mediaKey(i);
        let w=width/(bottom?Math.min(4,n):cols),h=(bottom?326:492)/(bottom?Math.ceil(n/4):rows);
        const a=x+i%(bottom?4:cols)*w,b=(bottom?377:170)+Math.floor(i/(bottom?4:cols))*h;
        const ratio=m.type==='audio'?3.4:(m.width&&m.height?m.width/m.height:16/9);
        const W=Math.min(w-12,(h-12)*ratio,m.type==='audio'?290:1280);
        const H=W/ratio;
        const pos=box(k,a+(w-W)/2,b+(h-H)/2,W,H);
        if(i===0&&main)Object.assign(main,pos);
        else output.push({kind:'media',role:k,...pos});
      }
    }
    let f=0;
    for(const o of output)if(o.kind==='animal'){
      o.role='figure'+f++;
      if(Subjects.group(o.key)==='日月天气'&&!d.boxes[o.role]){
        const body=output.find(b=>b.role==='body');
        if(body&&!d.boxes.body?.y&&o.x<body.x+body.w&&o.x+o.w>body.x)
          o.y=Math.max(o.y,Math.min(720-o.h,body.y+body.h+6));
      }
      Object.assign(o,box(o.role,o.x,o.y,o.w,o.h));
    }
    for(const [i,type] of (d.shapes||[]).entries()){
      const key='shape'+i;
      output.push({kind:type==='ellipse'?'ellipse':'rect',role:key,...box(key,490+i%4*40,276+i%5*35,255,114),radius:type==='round'?27:0,fill:d.boxes[key]?.color||'#e3a348'});
    }
    if(d.order?.length){
      const rank=o=>!Object.hasOwn(roles,o.role)?-2:d.order.includes(o.role)?d.order.indexOf(o.role):d.order.length;
      output.sort((a,b)=>rank(a)-rank(b));
    }
    return output;
  }
  const current=()=>S.slides[S.index];
  const items=()=>buildScene(current(),S.index,S.slides.length).filter(o=>Object.hasOwn(roles,o.role));
  const locked=(k,s=current())=>s?.design?.locked?.includes(k);
  const keyName=(k,s=current())=>k.startsWith('media')?byRole(s,k)?.name:k.startsWith('shape')?shapes[s.design?.shapes?.[+k.slice(5)]]:roles[k];
  const clone=()=>({slides:S.slides.map(Design.copy),index:S.index,role:S.role,original:{...S.original}});
  let stack=[],forward=[],last,ref,typing='',stamp=0;
  function sync(){
    if(ref===S.slides)return;
    ref=S.slides;stack=[];forward=[];typing='';last=S.slides.length?clone():null;
  }
  function record(k){
    if(!last||ref!==S.slides){sync();return}
    if(!k||typing!==k||Date.now()-stamp>650){
      stack.push(last);
      if(stack.length>32)stack.shift();
    }
    stamp=Date.now();typing=k;forward=[];last=clone();
    if($('#undoTools'))$('#undoTools').innerHTML=undoButtons();
  }
  function history(redo){
    const source=redo?forward:stack,target=redo?stack:forward;
    if(!source.length)return;
    target.push(clone());
    const data=source.pop();
    S.slides=ref=data.slides;S.index=data.index;S.role=data.role;S.original=data.original;S.ctx={...data.original};
    S.changed=S.dirty=true;typing='';last=clone();Disk.gc(S.slides);paint();
  }
  function undoButtons(){
    return `<button data-act="undo" ${stack.length?'':'disabled'}>撤销</button><button data-act="redo" ${forward.length?'':'disabled'}>重做</button>`;
  }
  function tools(){
    return `<div class="freeTools">${btn('freeMode',S.free?'返回简单模式':'自由编辑','PencilLine','plain')}<span id="undoTools">${undoButtons()}</span>${S.free?btn('openLayers','图层',null,'plain')+btn('newShape','加形状',null,'plain'):''}${btn('templates','模板',null,'plain')}${btn('blank','空白页','Plus','plain')}</div>`;
  }
  function controls(o){
    if(!o||!S.free)return '';
    const key=o.role,frozen=locked(key);
    return `<div class="layerActions">${btn('toggleLock',frozen?'解锁':'锁定')}${!frozen?btn('topLayer','置顶')+btn('bottomLayer','置底')+(key.startsWith('figure')?'':btn('dupLayer','复制'))+btn('removeLayer','删除',null,'danger'):''}</div>`;
  }
  function panel(){
    const all=items().reverse();
    dialog('本页图层',`<p>上方的元素显示在前面。点名称即可编辑。</p>${all.map(o=>`<div class="layerRow"><button data-act="selectLayer" data-v="${o.role}">${esc(keyName(o.role))}　${esc(o.text?.slice(0,15)||'')}</button><button class="plain" data-act="toggleLock" data-v="${o.role}">${locked(o.role)?'解锁':'锁定'}</button></div>`).join('')||'<p>这是空白页，可添加文字、素材和形状。</p>'}`);
  }
  function renumber(d,prefix,n,mediaMode=false){
    const key=i=>mediaMode?mediaKey(i):prefix+i;
    const limit=mediaMode?12:prefix==='shape'?20:32;
    const next=k=>{
      if(k===key(n))return null;
      if(!k.startsWith(prefix))return k;
      const i=+k.slice(prefix.length);
      return i>n?key(i-1):k;
    };
    for(const type of ['locked','order'])if(d[type])d[type]=d[type].map(next).filter(Boolean);
    for(let i=n;i<limit;i++){
      if(d.boxes[key(i+1)])d.boxes[key(i)]=d.boxes[key(i+1)];else delete d.boxes[key(i)];
    }
  }
  function remove(s,k){
    const d=s.design=cleanDesign(s.design);
    if(k.startsWith('media')){
      const n=+(k.slice(5)||0),all=media(s);all.splice(n,1);
      s.media=all.shift()||null;s.attachments=all;renumber(d,'media',n,true);Disk.gc(S.slides);
    }else if(k.startsWith('extra')){const i=+k.slice(5);s.extras.splice(i,1);renumber(d,'extra',i)}
    else if(k.startsWith('shape')){const i=+k.slice(5);d.shapes.splice(i,1);renumber(d,'shape',i)}
    else if(k.startsWith('figure')){
      const list=[d.animal,...d.partners||[]];list.splice(+k.slice(6),1);
      d.animal=list.shift()||'none';d.partners=list;renumber(d,'figure',+k.slice(6));
    }else if(isText(k)){s[k]='';delete d.boxes[k]}
    S.role='title';
  }
  function duplicate(s,d,o){
    const k=o.role;
    let to;
    if(k.startsWith('media')){
      const m=byRole(s,k);
      if(media(s).length>=12||Disk.totalBytes(S.slides)+m.file.size>Disk.MAX)return notify('请减少素材数量或文件大小。');
      to=mediaKey(media(s).length);(s.attachments??=[]).push({...m});
    }else if(k.startsWith('shape')){
      if(d.shapes.length>=20)return notify('本页形状已满。');
      to='shape'+d.shapes.length;d.shapes.push(d.shapes[+k.slice(5)]);
    }else if(isText(k)){
      if((s.extras?.length||0)>=32)return notify('本页文字框已满。');
      to='extra'+(s.extras??=[]).length;
      s.extras.push(k.startsWith('extra')?s.extras[+k.slice(5)]:s[k]);
    }else return;
    d.boxes[to]={...d.boxes[k],x:Math.min(o.x+24,1280-o.w),y:Math.min(o.y+24,720-o.h),w:o.w,h:o.h};
    if(isText(k))for(const name of ['font','size','align','color','bold','line'])d.boxes[to][name]=o[name];
    S.role=to;
  }
  function act(a,v){
    const s=current(),key=v||S.role;
    if(a==='undo'||a==='redo')return history(a==='redo');
    if(a==='freeMode'){S.free=!S.free;S.designTab=S.free;paint();return}
    if(a==='openLayers')return panel();
    if(a==='selectLayer'){closeDialog();S.designTab=true;S.role=v;return paint()}
    if(a==='blank'){
      if(S.slides.length>=80)return notify('最多可编辑 80 页。');
      S.slides.splice(++S.index,0,{layout:'simple',theme:'paper',design:{blank:true,boxes:{},background:'#ffffff'},title:'',subtitle:'',body:'',notes:''});
      S.role='title';S.designTab=false;changed();paint();return;
    }
    if(a==='newShape')return dialog('添加形状','<div class="shapeChoices">'+Object.entries(shapes).map(([k,label])=>`<button data-act="putShape" data-v="${k}"><i class="${k}"></i>${label}</button>`).join('')+'</div>');
    const d=s.design=cleanDesign(s.design);
    if(a==='putShape'){
      if((d.shapes||[]).length>=20)return notify('本页最多添加 20 个形状。');
      closeDialog();S.role='shape'+(d.shapes??=[]).length;d.shapes.push(v);S.designTab=true;
    }else if(a==='toggleLock'){
      d.locked=locked(key)?d.locked.filter(k=>k!==key):[...d.locked||[],key];
      if(v){changed();paint();return panel()}
    }else{
      if(!key||locked(key))return;
      if(a==='removeLayer'){
        if(!confirm('删除当前元素？可用撤销恢复。'))return;
        remove(s,key);
      }else if(a==='dupLayer')duplicate(s,d,items().find(o=>o.role===key));
      else{
        const order=items().map(o=>o.role).filter(k=>k!==key);
        d.order=a==='topLayer'?[...order,key]:[key,...order];
      }
    }
    changed();paint();
  }
  document.addEventListener('keydown',e=>{
    if(S.step!==6||$('#modal').open||e.target.closest('input,select,textarea')||busy)return;
    if((e.ctrlKey||e.metaKey)&&['z','y'].includes(e.key.toLowerCase())){
      e.preventDefault();history(e.shiftKey||e.key.toLowerCase()==='y');
    }
  });
  return {roles,isText,media,pack,byRole,mediaKey,settings,scene,locked,sync,record,controls,tools,act,remove};
})();
