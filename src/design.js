// 每页独立样式。预览、放映、草稿和 PPTX 都只接受下面的可显示字段。
window.Design=(()=>{
  const layouts={cover:'封面',activity:'课堂问答',reading:'诗文朗读',columns:'左右分栏',end:'居中总结',simple:'简洁留白'};
  const fonts=['微软雅黑','楷体','宋体','黑体'];
  const boxNames=Layers.roles;
  const validColor=c=>typeof c==='string'&&/^#[0-9a-fA-F]{6}$/.test(c);
  const clamp=(num,min,max)=>Math.max(min,Math.min(max,num));
  const slide=()=>S.slides[S.index];
  window.cleanDesign=raw=>{
    const out={boxes:{}};
    if(!raw||typeof raw!=='object')return out;
    Layers.settings(raw,out);
    if(validColor(raw.background))out.background=raw.background;
    if(Library.valid(raw.animal))out.animal=raw.animal;
    if(out.animal&&out.animal!=='none'&&Array.isArray(raw.partners)){
      const list=[...new Set(raw.partners.filter(v=>Library.valid(v)&&v!=='none'&&v!==out.animal))].slice(0,2);
      if(list.length)out.partners=list;
    }
    if(['left','right'].includes(raw.animalSide))out.animalSide=raw.animalSide;
    if([60,80,100,120].includes(raw.animalSize))out.animalSize=raw.animalSize;
    for(const prop of ['art','page'])if(typeof raw[prop]==='boolean')out[prop]=raw[prop];
    for(const key of Object.keys(boxNames)){
      const src=raw.boxes?.[key];
      if(!src||typeof src!=='object')continue;
      const b={};
      for(const [name,min,max] of [['x',0,1280],['y',0,720],['w',12,1280],['h',10,720],['size',12,120],['line',1,2.5]]){
        if(Number.isFinite(src[name]))b[name]=clamp(src[name],min,max);
      }
      if(validColor(src.color))b.color=src.color;
      if(fonts.includes(src.font))b.font=src.font;
      if(typeof src.bold==='boolean')b.bold=src.bold;
      if(['left','center','right'].includes(src.align))b.align=src.align;
      out.boxes[key]=b;
    }
    return out;
  };
  function restore(data,extras,i){
    return {theme:typeof data?.theme==='string'&&Object.hasOwn(styles,data.theme)?data.theme:'bamboo',
      layout:typeof data?.layout==='string'&&Object.hasOwn(layouts,data.layout)?data.layout:i?'activity':'cover',
      design:cleanDesign(data?.design),extras:Array.isArray(extras)?extras.slice(0,32).map(x=>String(x??'').slice(0,20000)):[]};
  }
  function copy(s){
    return Layers.pack({...s,design:cleanDesign(s.design),extras:[...(s.extras||[])]},m=>({...m}));
  }
  function auto(s){
    const d=s.design=cleanDesign(s.design);
    for(const [key,b] of Object.entries(d.boxes)){
      if(/^(extra|shape)/.test(key)||Layers.locked(key,s))continue;
      for(const p of ['x','y','w','h'])delete b[p];
    }
  }
  function setText(s,k,val){
    if(k.startsWith('extra'))s.extras[+k.slice(5)]=val;
    else s[k]=val;
  }
  function getText(s,k){return k.startsWith('extra')?s.extras?.[+k.slice(5)]:s[k]}
  function tabHeader(){
    return `<div class="tabs">${['内容','页面设计'].map((label,i)=>`<button data-act="panel" data-v="${i}" aria-pressed="${Number(!!S.designTab)===i}">${label}</button>`).join('')}${btn('canvas','看画面',null,'touchOnly')}</div>`;
  }
  const options=(items,val)=>Object.entries(items).map(([key,label])=>`<option value="${key}" ${key===val?'selected':''}>${esc(label)}</option>`).join('');
  const themes=()=>Object.fromEntries(Object.entries(styles).map(([k,v])=>[k,v[0]+' · '+themeUsage[k]]));
  const contents=()=>buildScene(slide(),S.index,S.slides.length).filter(o=>Object.hasOwn(boxNames,o.role));
  const selected=()=>contents().find(o=>o.role===S.role);
  function panel(){
    const s=slide(),d=cleanDesign(s.design);
    const all=contents();
    let o=all.find(item=>item.role===S.role)||all[0];
    S.role=o?.role;
    const role=o?.role;
    const art=d.art??(s.layout!=='simple');
    const page=d.page??!['cover','simple'].includes(s.layout);
    return `<div class="designPanel">
      ${Library.panel()}
      <div class="row between"><strong>本页模板</strong>${btn('allTheme','风格应用到全部页',null,'link')}</div>
      <select id="localTheme" aria-label="本页模板" data-design="theme">${options(themes(),s.theme)}</select>
      <div class="layoutOptions">${Object.entries(layouts).map(([k,name])=>`<button data-act="layout" data-v="${k}" aria-pressed="${k===s.layout}">${name}</button>`).join('')}</div>
      <div class="switches"><label><input type="checkbox" data-design="art" ${art?'checked':''}>插画</label><label><input type="checkbox" data-design="page" ${page?'checked':''}>页码</label>
      <label>底色<input type="color" aria-label="页面底色" data-design="background" value="${d.background||styles[s.theme][4]}"></label></div>
      ${s.media?'<small>有素材时优先使用图文排版，可直接拖动调整。</small>':''}
      <div class="row between groupTitle"><strong>选中元素</strong>${btn('extra','加文字框','Plus','link')}</div>
      ${o?`<select aria-label="选中元素" data-design="role">${options(Object.fromEntries(all.map(x=>[x.role,boxNames[x.role]])),role)}</select>
      ${Layers.controls(o)}
      ${Layers.locked(role)?'<small>已锁定，解锁后才可调整。</small>':`
      ${role.startsWith('shape')?`<label>形状填色 <input type="color" data-design="color" value="${o.fill}"></label>`:''}
      ${Layers.isText(role)?`<textarea rows="2" placeholder="填写文字" aria-label="当前文字" data-edit="${role}">${esc(getText(s,role))}</textarea>
      <div class="fontbar"><select data-design="font" aria-label="字体">${options(Object.fromEntries(fonts.map(f=>[f,f])),o.font)}</select>
      <label><input type="number" min="9" max="90" step="0.25" aria-label="字号（磅）" value="${Math.round((d.boxes[role]?.size||o.size)*75)/100}" data-design="size">磅</label>
      <input type="color" aria-label="字体颜色" data-design="color" value="${o.color}"></div>
      <label class="lineSpace">行距 <select aria-label="行距" data-design="line">${[1,1.15,1.35,1.5,1.75,2,2.5].map(n=>`<option value="${n}" ${o.line===n?'selected':''}>${n} 倍</option>`).join('')}</select></label>
      <div class="layoutOptions typeset"><button data-act="bold" aria-pressed="${o.bold}"><b>加粗</b></button>
      ${Object.entries({left:'左对齐',center:'居中',right:'右对齐'}).map(([k,v])=>`<button data-act="align" data-v="${k}" aria-pressed="${o.align===k}">${v}</button>`).join('')}</div>`:''}
      <div class="coords">${Object.entries({x:'横向',y:'纵向',w:'宽度',h:'高度'}).map(([k,v])=>`<label>${v}<input type="number" data-design="${k}" value="${Math.round(o[k])}" min="0" max="${k==='x'||k==='w'?1280:720}"></label>`).join('')}</div>
      <div class="row between">${btn('resetBox','恢复该元素',null,'link')}${role.startsWith('extra')?btn('delExtra','删除文字框','Trash2','link danger'):''}</div>`}`:'<small>可点击“加文字框”添加文字。</small>'}
      <div class="row buttons">${btn('resetPage','恢复自动排版','RotateCcw','plain')}</div></div>`;
  }
  function fieldEdit(k,v){
    const s=slide(),d=s.design=cleanDesign(s.design);
    if(k==='role'){S.role=v;paint();return}
    if(k==='theme'){
      s.theme=v;delete d.background;delete d.template;
    }else if(k==='animalSize'){
      d.animalSize=+v;
    }else if(['page','art','background','animalSide'].includes(k)){
      d[k]=v;
    }else if(S.role&&!Layers.locked(S.role)){
      const b=d.boxes[S.role]??={};
      if(k==='line')b.line=+v;
      else if(['x','y','w','h','size'].includes(k)){
        if(v===''||!Number.isFinite(+v))return;
        const o=selected();if(!o)return;
        if(k==='size')b.size=clamp(+v/.75,12,120);
        else if(k==='x'||k==='y')b[k]=clamp(+v,0,k==='x'?1280-o.w:720-o.h);
        else if(/^(media|figure)/.test(S.role)){
          const scale=clamp(+v/o[k],Math.min(1,60/Math.max(o.w,o.h)),Math.min((1280-o.x)/o.w,(720-o.y)/o.h));
          b.w=o.w*scale;b.h=o.h*scale;
        }else b[k]=clamp(+v,30,k==='w'?1280-o.x:720-o.y);
      }else if(['align','color','bold','font'].includes(k))b[k]=v;
    }
    s.design=cleanDesign(d);changed();paint();
  }
  function act(a,v){
    const s=slide();
    switch(a){
      case 'panel':S.designTab=v==='1';return paint();
      case 'allTheme':
        if(!confirm('将“'+styles[s.theme][0]+'”应用到所有页面？每页的文字、字号和位置会保留。'))return;
        S.original.theme=S.ctx.theme=s.theme;
        for(const page of S.slides){page.theme=s.theme;if(page.design)delete page.design.background}
        break;
      case 'layout':
        s.layout=v;auto(s);delete s.design.template;delete s.design.blank;delete s.design.page;delete s.design.art;break;
      case 'resetPage':auto(s);break;
      case 'resetBox':if(Layers.locked(S.role))return;if(s.design)delete s.design.boxes[S.role];break;
      case 'bold':return fieldEdit('bold',!selected().bold);
      case 'align':return fieldEdit('align',v);
      case 'clone':
        if(S.slides.length>=80)return notify('最多可编辑 80 页。');
        if(Disk.totalBytes(S.slides)+Disk.totalBytes([s])>Disk.MAX)return notify('复制此页后素材会超过 90 MB，请先移除部分素材。');
        S.slides.splice(S.index+1,0,copy(s));S.index++;break;
      case 'extra':
        if((s.extras||[]).length>=32)return notify('每页可额外添加 32 个文字框。');
        S.designTab=true;S.role='extra'+(s.extras??=[]).length;s.extras.push('在这里输入文字');
        changed();paint();if(Mobile.touch())$('.edit').scrollIntoView({block:'start'});$('.designPanel textarea')?.select();return;
      case 'delExtra':{
        if(!S.role?.startsWith('extra')||!confirm('删除这个文字框？'))return;
        if(!Layers.locked(S.role))Layers.remove(s,S.role);break;
      }
      default:return;
    }
    changed();paint();
  }
  // 同一套坐标供鼠标、触控笔、单指平移和双指缩放使用。
  let drag=null;
  function begin(e){
    const frame=$('#preview');
    if(!frame?.contains(e.target)||busy||e.button!==0)return;
    if(drag&&e.pointerType==='touch'&&drag.points.size===1){
      e.preventDefault();frame.setPointerCapture(e.pointerId);
      drag.points.set(e.pointerId,e);drag.pinch=distance(drag);
      drag.origin=contents().find(x=>x.role===drag.key);return;
    }
    const item=e.target.closest('[data-object]');
    if(!item||!e.isPrimary||e.target.closest('video,audio'))return;
    const key=item.dataset.object;
    if(Layers.locked(key))return notify('该元素已锁定，可在图层中解锁。');
    const all=contents(),origin=all.find(o=>o.role===key);
    if(!origin)return;
    e.preventDefault();frame.setPointerCapture(e.pointerId);
    const guides=[[0,640,1280],[0,360,720]];
    for(const o of all)if(o!==origin){
      guides[0].push(o.x,o.x+o.w/2,o.x+o.w);guides[1].push(o.y,o.y+o.h/2,o.y+o.h);
    }
    drag={key,item,origin,frame,guides,rect:frame.getBoundingClientRect(),e,points:new Map([[e.pointerId,e]]),resize:!!e.target.closest('.grip')};
  }
  function distance(d){
    const [a,b]=d.points.values();return Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY));
  }
  function snap(v,size,axis,skip){
    const g=drag;
    let nearest=skip?0:Math.min(18,7*1280/g.rect.width),shift=0,mark;
    for(const target of g.guides[axis])for(const delta of [0,size/2,size]){
      const dif=target-v-delta;
      if(Math.abs(dif)<nearest){shift=dif;nearest=Math.abs(dif);mark=target}
    }
    if(mark!=null){
      const guide=document.createElement('i');guide.className='guide '+(axis?'horizontal':'vertical');
      guide.style[axis?'top':'left']=mark/(axis?7.2:12.8)+'%';g.frame.append(guide);
    }
    return v+shift;
  }
  function move(ev){
    const g=drag;if(!g?.points.has(ev.pointerId))return;
    g.points.set(ev.pointerId,ev);
    const {origin:o,rect,item,key,e}=g;
    const dx=(ev.clientX-e.clientX)*1280/rect.width,dy=(ev.clientY-e.clientY)*720/rect.height;
    if(!g.moved&&!g.pinch&&Math.abs(dx)+Math.abs(dy)<5)return;
    g.moved=true;
    const s=slide(),d=s.design=cleanDesign(s.design),b=d.boxes[key]??={};
    g.frame.querySelectorAll('.guide').forEach(n=>n.remove());
    if(g.pinch||g.resize){
      if(g.pinch||/^(figure|media)/.test(key)){
        const ratio=g.pinch?distance(g)/g.pinch:1+(dx*o.w+dy*o.h)/(o.w*o.w+o.h*o.h);
        const max=Math.min((1280-o.x)/o.w,(720-o.y)/o.h);
        const r=clamp(ratio,Math.min(1,60/Math.max(o.w,o.h)),max);
        b.w=o.w*r;b.h=o.h*r;g.edge=ratio>max;
      }else{
        b.w=clamp(o.w+dx,40,1280-o.x);b.h=clamp(o.h+dy,28,720-o.y);
        g.edge=o.w+dx>1280-o.x||o.h+dy>720-o.y;
      }
      item.style.width=b.w/12.8+'%';item.style.height=b.h/7.2+'%';
    }else{
      const x=snap(Math.round(o.x+dx),o.w,0,ev.altKey),y=snap(Math.round(o.y+dy),o.h,1,ev.altKey);
      b.x=clamp(x,0,1280-o.w);b.y=clamp(y,0,720-o.h);
      g.edge=b.x!==x||b.y!==y;
      item.style.left=b.x/12.8+'%';item.style.top=b.y/7.2+'%';
    }
    item.classList.add('moving');
  }
  function end(e){
    if(!drag?.points.has(e.pointerId))return;
    const g=drag;drag=null;
    S.designTab=true;S.role=g.key;if(g.moved)changed();paint();
    if(g.edge)notify('已到页面边缘，元素保留在画面内。');
  }
  document.addEventListener('pointerdown',begin);
  document.addEventListener('pointermove',move);
  for(const name of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(name,end);
  document.addEventListener('change',e=>{
    const el=e.target;
    if(el.dataset.design)fieldEdit(el.dataset.design,el.type==='checkbox'?el.checked:el.value);
  });
  return {layouts,restore,copy,auto,setText,tabHeader,panel,act,boxNames};
})();
