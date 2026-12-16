// 每页独立样式。预览、放映、草稿和 PPTX 都只接受下面的可显示字段。
window.Design=(()=>{
  const layouts={cover:'封面',activity:'课堂问答',reading:'诗文朗读',columns:'左右分栏',end:'居中总结',simple:'简洁留白'};
  const fonts=['微软雅黑','楷体','宋体','黑体'];
  const boxNames={title:'标题',subtitle:'引导语',body:'正文',media:'素材'};
  for(let i=0;i<8;i++)boxNames['extra'+i]='文字框 '+(i+1);
  const validColor=c=>typeof c==='string'&&/^#[0-9a-fA-F]{6}$/.test(c);
  const clamp=(num,min,max)=>Math.max(min,Math.min(max,num));
  const slide=()=>S.slides[S.index];
  window.cleanDesign=raw=>{
    const out={boxes:{}};
    if(!raw||typeof raw!=='object')return out;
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
      for(const [name,min,max] of [['x',0,1280],['y',0,720],['w',12,1280],['h',10,720],['size',12,120]]){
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
      design:cleanDesign(data?.design),extras:Array.isArray(extras)?extras.slice(0,8).map(x=>String(x??'').slice(0,20000)):[]};
  }
  function copy(s){
    return {...s,design:cleanDesign(s.design),extras:[...(s.extras||[])],media:s.media?{...s.media}:null};
  }
  function auto(s){
    const d=s.design=cleanDesign(s.design);
    for(const [key,b] of Object.entries(d.boxes)){
      if(key.startsWith('extra'))continue;
      for(const p of ['x','y','w','h'])delete b[p];
    }
  }
  function setText(s,k,val){
    if(k.startsWith('extra'))s.extras[+k.slice(5)]=val;
    else s[k]=val;
  }
  function getText(s,k){return k.startsWith('extra')?s.extras?.[+k.slice(5)]:s[k]}
  function tabHeader(){
    return `<div class="tabs">${['内容','页面设计'].map((label,i)=>`<button data-act="panel" data-v="${i}" aria-pressed="${Number(!!S.designTab)===i}">${label}</button>`).join('')}</div>`;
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
      ${role!=='media'?`<textarea rows="2" placeholder="填写文字" aria-label="当前文字" data-edit="${role}">${esc(getText(s,role))}</textarea>
      <div class="fontbar"><select data-design="font" aria-label="字体">${options(Object.fromEntries(fonts.map(f=>[f,f])),o.font)}</select>
      <label><input type="number" min="9" max="90" step="0.25" aria-label="字号（磅）" value="${Math.round((d.boxes[role]?.size||o.size)*75)/100}" data-design="size">磅</label>
      <input type="color" aria-label="字体颜色" data-design="color" value="${o.color}"></div>
      <div class="layoutOptions typeset"><button data-act="bold" aria-pressed="${o.bold}"><b>加粗</b></button>
      ${Object.entries({left:'左对齐',center:'居中',right:'右对齐'}).map(([k,v])=>`<button data-act="align" data-v="${k}" aria-pressed="${o.align===k}">${v}</button>`).join('')}</div>`:''}
      <div class="coords">${Object.entries({x:'横向',y:'纵向',w:'宽度',h:'高度'}).map(([k,v])=>`<label>${v}<input type="number" data-design="${k}" value="${Math.round(o[k])}" min="0" max="${k==='x'||k==='w'?1280:720}"></label>`).join('')}</div>
      <div class="row between">${btn('resetBox','恢复该元素',null,'link')}${role.startsWith('extra')?btn('delExtra','删除文字框','Trash2','link danger'):''}</div>`:'<small>可点击“加文字框”添加文字。</small>'}
      <div class="row buttons">${btn('resetPage','恢复自动排版','RotateCcw','plain')}</div></div>`;
  }
  function fieldEdit(k,v){
    const s=slide(),d=s.design=cleanDesign(s.design);
    if(k==='role'){S.role=v;paint();return}
    if(k==='theme'){
      s.theme=v;delete d.background;
    }else if(k==='animalSize'){
      d.animalSize=+v;
    }else if(['page','art','background','animalSide'].includes(k)){
      d[k]=v;
    }else if(S.role){
      const b=d.boxes[S.role]??={};
      if(['x','y','w','h','size'].includes(k)){
        if(v===''||!Number.isFinite(+v))return;
        const o=selected();if(!o)return;
        if(k==='size')b.size=clamp(+v/.75,12,120);
        else if(k==='x'||k==='y')b[k]=clamp(+v,0,k==='x'?1280-o.w:720-o.h);
        else if(S.role==='media'){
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
        s.layout=v;auto(s);delete s.design.page;delete s.design.art;break;
      case 'resetPage':auto(s);break;
      case 'resetBox':if(s.design)delete s.design.boxes[S.role];break;
      case 'bold':return fieldEdit('bold',!selected().bold);
      case 'align':return fieldEdit('align',v);
      case 'clone':
        if(S.slides.length>=80)return notify('最多可编辑 80 页。');
        if(Disk.totalBytes(S.slides)+(s.media?.file.size||0)>Disk.MAX)return notify('复制此页后素材会超过 90 MB，请先移除部分素材。');
        S.slides.splice(S.index+1,0,copy(s));S.index++;break;
      case 'extra':
        if((s.extras||[]).length>=8)return notify('每页可额外添加 8 个文字框。');
        S.designTab=true;S.role='extra'+(s.extras??=[]).length;s.extras.push('在这里输入文字');
        changed();paint();$('.designPanel textarea')?.select();return;
      case 'delExtra':{
        if(!S.role?.startsWith('extra')||!confirm('删除这个文字框？'))return;
        const n=+S.role.slice(5);
        const boxes=(s.design=cleanDesign(s.design)).boxes;
        s.extras.splice(n,1);
        for(let i=n;i<s.extras.length;i++){
          if(boxes['extra'+(i+1)])boxes['extra'+i]=boxes['extra'+(i+1)];
          else delete boxes['extra'+i];
        }
        delete boxes['extra'+s.extras.length];S.role='body';break;
      }
      default:return;
    }
    changed();paint();
  }
  function pointer(e){
    const item=e.target.closest('#preview [data-object]');
    if(!item||e.button!==0||!e.isPrimary||e.target.closest('video,audio')||busy)return;
    e.preventDefault();
    const frame=$('#preview').getBoundingClientRect();
    const s=slide(),key=item.dataset.object;
    const o=contents().find(x=>x.role===key);
    if(!o)return;
    const resizing=e.target.closest('.grip');
    item.setPointerCapture(e.pointerId);
    let moved=false;
    function move(ev){
      const dx=(ev.clientX-e.clientX)*1280/frame.width,dy=(ev.clientY-e.clientY)*720/frame.height;
      if(!moved&&Math.abs(dx)+Math.abs(dy)<4)return;
      moved=true;
      const d=s.design=cleanDesign(s.design);
      const b=d.boxes[key]??={};
      if(resizing){
        if(key==='media'){
          const ratio=Math.max((o.w+dx)/o.w,(o.h+dy)/o.h);
          const r=clamp(ratio,Math.min(1,60/Math.max(o.w,o.h)),Math.min((1280-o.x)/o.w,(720-o.y)/o.h));
          b.w=o.w*r;b.h=o.h*r;
        }else{
          b.w=clamp(o.w+dx,40,1280-o.x);b.h=clamp(o.h+dy,28,720-o.y);
        }
        item.style.width=b.w/12.8+'%';item.style.height=b.h/7.2+'%';
      }else{
        b.x=clamp(Math.round(o.x+dx),0,1280-o.w);b.y=clamp(Math.round(o.y+dy),0,720-o.h);
        item.style.left=b.x/12.8+'%';item.style.top=b.y/7.2+'%';
      }
      item.classList.add('moving');
    }
    function end(){
      item.removeEventListener('pointermove',move);item.removeEventListener('lostpointercapture',end);
      S.designTab=true;S.role=key;if(moved)changed();paint();
    }
    item.addEventListener('pointermove',move);item.addEventListener('lostpointercapture',end);
  }
  document.addEventListener('pointerdown',pointer);
  document.addEventListener('change',e=>{
    const el=e.target;
    if(el.dataset.design)fieldEdit(el.dataset.design,el.type==='checkbox'?el.checked:el.value);
  });
  return {layouts,restore,copy,auto,setText,tabHeader,panel,act,boxNames};
})();
