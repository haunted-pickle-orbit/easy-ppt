window.Editor = (() => {
  const slide=()=>S.slides[S.index];
  const positions={left:'左边',right:'右边',bottom:'下方'};
  const placeIcon={left:'PanelLeft',right:'PanelRight',bottom:'PanelBottom'};
  const typeName={video:'视频',image:'图片',audio:'音频'};
  function canvasAt(i,live=true,s=S.slides[i]){
    const scene=buildScene(s,i,S.slides.length||5);
    const body=scene.map(o=>{
      const at=`left:${o.x/12.8}%;top:${o.y/7.2}%;width:${o.w/12.8}%;height:${o.h/7.2}%`;
      if(o.kind==='landscape'){
        const {left=0,right=0,top=0}=o.crop||{},w=1-left-right;
        return `<div class="obj art" data-art="${s.theme}" style="${at};background-size:${100/w}% ${100/(1-top)}%;background-position:${left+right?100*left/(left+right):0}% bottom"></div>`;
      }
      const editable=live&&S.step===6&&!$('#modal').classList.contains('theater')&&Object.hasOwn(Design.boxNames,o.role);
      const mark=editable?` data-object="${o.role}" data-active="${!!S.designTab&&o.role===S.role}"`:'';
      const handles=editable?'<i class="grip" title="拖动修改大小"></i>':'';
      if(o.kind==='animal')return `<div class="obj figure"${mark} data-animal="${o.key}" aria-label="${Library.names[o.key]}" style="${at};background-image:var(--animal-${o.key})">${handles}</div>`;
      if(o.kind==='text')return `<div class="obj stext"${mark} style="${at};line-height:${o.line};color:${o.color};font-size:${o.size/12.8}cqw;font-family:'${o.font}',sans-serif;text-align:${o.align};font-weight:${o.bold?700:400}"><div>${esc(o.text)}</div>${handles}</div>`;
      if(o.kind==='media'){
        const m=Layers.byRole(s,o.role), url=Disk.getUrl(m.file);
        let inside='';
        if(m.type==='image')inside=`<img src="${url}" alt="${esc(m.name)}">`;
        else if(!live||m.unreadable)inside=icon(m.type==='audio'?'Volume2':'CirclePlay',26);
        else if(m.type==='audio')inside=`<audio preload="metadata" controls src="${url}"></audio>`;
        else inside=`<video preload="metadata" playsinline controls src="${url}"></video>`;
        return `<div class="obj medium ${m.type}"${mark} style="${at}">${inside}${editable?'<i class="mover">拖动素材</i>':''}${handles}</div>`;
      }
      return `<div class="obj"${mark} style="${at};background:${o.fill};border-radius:${o.kind==='ellipse'?'50%':(o.radius||0)/12.8+'cqw'}">${handles}</div>`;
    }).join('');
    return `<div class="slide">${body}</div>`;
  }
  function bindArt(root=document){
    for(const el of root.querySelectorAll('[data-art]'))el.style.backgroundImage='var(--'+el.dataset.art+')';
  }
  function preview(){
    return `<section class="preview" id="preview" aria-label="第 ${S.index+1} 页预览">${canvasAt(S.index)}
      <div class="zones">${Object.entries(positions).map(([key,label])=>`<div data-zone="${key}">放在${label}</div>`).join('')}</div></section>`;
  }
  function thumbs(){
    return S.slides.map((s,i)=>`<button data-act="page" data-page="${i}" data-v="${i}" aria-label="第 ${i+1} 页 ${esc(s.title)}" class="thumb ${i===S.index?'current':''}"><span>${i+1}</span>${canvasAt(i,false)}</button>`).join('');
  }
  function mediaPanel(){
    const m=slide().media;
    return `<div class="mediaBox" data-insert="1"><div class="row between"><strong>第 ${S.index+1} 页素材</strong>
      <small>${Layers.media(slide()).length} / 12</small></div>
      ${Layers.media(slide()).map((file,i)=>`<div class="fileRow"><button data-act="selectLayer" data-v="${Layers.mediaKey(i)}">${typeName[file.type]} · ${esc(file.name)}</button><button data-act="removeMedia" data-v="${i}" class="link danger" ${Layers.locked(Layers.mediaKey(i))?'disabled':''}>移除</button></div>`).join('')}
      <button data-act="addMedia" class="dropbox">${icon('Upload',22)}<span>${Mobile.touch()?'选择照片、音频或视频':'拖入音频、视频或图片，也可点选'}</span></button>
      <div class="row pos">${Object.entries(positions).map(([k,v])=>`<button data-act="position" data-v="${k}" class="${(m?.position||S.pos)===k?'chosen':''}">${icon(placeIcon[k],17)}${v}</button>`).join('')}</div>
      <small>${m?(m.unreadable?'此格式无法预览，请更换素材。':'可在上方更换位置，文字会自动避让。'):'MP3、WAV、M4A、MP4、PNG、JPG、GIF · 单个最大 60 MB'}</small></div>`;
  }
  function render(){
    const s=slide(),n=S.slides.length;
    return `<div class="studio">
      <div class="tools"><div class="row">
        ${btn('revise',S.ctx.eventId?'调整活动':S.ctx.grade?'调整选课':'新建课件','ArrowLeft','plain')}
        <h1 tabindex="-1" title="${esc(S.ctx.title)}">${esc(S.ctx.title)}</h1></div>
        <div class="row actions">${btn('draft','保存草稿','Save','plain')}${Mobile.android()?btn('share','分享',null,'plain'):''}${btn('play','放映','Play','plain')}${btn('export','导出 PPT','Download','primary')}</div></div>
      <div class="desk">
        <aside class="strip"><div class="pages" id="pages">${thumbs()}</div>${btn('addPage','加一页','Plus','plain')}</aside>
        <article>
          ${Layers.tools()}
          <div class="canvasbar">${btn('editNow','改文字',null,'touchOnly link')}${btn('extra','加文字框','Plus','link')}${btn('clone','复制本页','FilePlus2','link')}${btn('blank','空白页',null,'touchOnly link')}<small>拖动文字可移位，拖右下角可缩放</small></div>
          ${preview()}
          <div class="bar row between">
            <div class="row">${ib('earlier','前移一页','ArrowUp',!S.index)}${ib('later','后移一页','ArrowDown',S.index===n-1)}
            ${ib('deletePage','删除本页','Trash2',n===1)}</div>
            <div class="row">${ib('prev','上一页','ChevronLeft',!S.index)}第 ${S.index+1} / ${n} 页${ib('nextPage','下一页','ChevronRight',S.index===n-1)}</div>
            ${btn('new','重新选课','BookOpen','link')}
          </div>
          <div id="sizeNotice" role="status"></div>
          ${mediaPanel()}
        </article>
        <aside class="edit">
          ${Design.tabHeader()}
          ${S.designTab?Design.panel():contentPanel(s)}
        </aside>
      </div>
    </div>`;
  }
  function contentPanel(s){
    const extra=(s.extras||[]).map((t,i)=>['extra'+i,'文字框 '+(i+1),2,t]);
    return `<div class="row between"><strong>编辑第 ${S.index+1} 页</strong>${S.ctx.grade?btn('graph','选课依据','Network','link'):''}</div>
    ${S.ctx.grade&&S.index>0?btn('pickTask','从任务库更换本页内容','BookOpen','link'):''}
    ${[['title','标题',1],['subtitle','引导语',2],['body','正文',4],...extra,['notes','教师备注',4]].map(([k,l,rows,text])=>
      `<label class="field">${l}${k==='notes'?'<small>不在放映画面显示，导出后会写入备注</small>':''}
      <textarea ${Layers.locked(k)?'readonly title="已锁定，解锁后修改"':''} data-edit="${k}" rows="${rows}" spellcheck="false" maxlength="20000">${esc(text??s[k]??'')}</textarea></label>`).join('')}
      <label class="field">本页模板<select data-design="theme">${Object.entries(styles).map(([key,[name]])=>`<option value="${key}" ${key===s.theme?'selected':''}>${name} · ${themeUsage[key]}</option>`).join('')}</select></label>`;
  }
  function checkSize(){
    const items=buildScene(slide(),S.index,S.slides.length).filter(o=>o.kind==='text'&&o.role!=='page');
    const small=items.some(o=>o.size<25),over=items.some(o=>o.overflow);
    const boxes=buildScene(slide(),S.index,S.slides.length).filter(o=>o.kind==='text'||o.kind==='media'||o.role?.startsWith('shape')||o.role?.startsWith('figure'));
    const overlap=boxes.some((a,i)=>boxes.slice(i+1).some(b=>Math.min(a.x+a.w,b.x+b.w)>Math.max(a.x,b.x)+3&&Math.min(a.y+a.h,b.y+b.h)>Math.max(a.y,b.y)+3));
    $('#sizeNotice').textContent=over?'文字超出了页面，请删减或分到下一页。':overlap?'部分元素的边框重叠，请检查位置或恢复自动排版。':small?'本页字较小，建议精简内容或增加一页。':items.some(o=>o.shrunk)?'字号已按文字框大小自动缩小。拉大文字框可恢复。':'';
  }
  function after(){
    bindArt();
    $('.current')?.scrollIntoView({block:'nearest',inline:'nearest'});
    checkSize();
  }
  function updateText(node){
    if(Layers.locked(node.dataset.edit))return;
    Design.setText(slide(),node.dataset.edit,node.value.slice(0,20000));
    $('#preview').outerHTML=preview();
    $('.current .slide').outerHTML=canvasAt(S.index,false);
    bindArt();checkSize();changed(S.index+'-'+node.dataset.edit);
  }
  async function insert(file,i=S.index,position=slide()?.media?.position||S.pos){
    if(S.step!==6||!S.slides[i])throw Error('先选好课文并生成课件，再把素材拖到要插入的那一页。');
    const s=S.slides[i];
    const n=Layers.media(s).length;
    if(n>=12)throw Error('每页最多可以放 12 个素材，请换一页再插入。');
    if(Disk.totalBytes(S.slides)+file.size>Disk.MAX)throw Error('整套课件的媒体合计请控制在 90 MB 内。');
    const m=await Disk.media(file,position);
    if(!n)s.media=m;
    else (s.attachments??=[]).push(m);
    S.role=Layers.mediaKey(n);
    if(n&&position!==s.media.position){
      const d=s.design=cleanDesign(s.design);
      const ratio=m.type==='audio'?3.4:m.width/m.height;
      const w=Math.min(360,210*ratio),h=w/ratio;
      d.boxes[S.role]={x:position==='bottom'?640-w/2:position==='left'?72:1208-w,y:position==='bottom'?690-h:350-h/2,w,h};
    }
    Disk.gc(S.slides);
    S.index=i;S.pos=position;changed();paint();
    notify(typeName[m.type]+'已插入第 '+(i+1)+' 页，可拖动调整位置。');
  }
  function page(i){
    if(i<0||i>=S.slides.length)return;
    S.index=i;S.role='title';S.pos=slide().media?.position||'right';paint();
  }
  function present(){
    const d=$('#modal');
    d.className='theater';
    d.innerHTML=`<div class="screen">${canvasAt(S.index)}</div><div class="controls">${ib('playPrev','上一页','ChevronLeft',S.index===0)}<span id="modaltitle">${S.index+1} / ${S.slides.length}</span>${ib('playNext','下一页','ChevronRight',S.index===S.slides.length-1)}${btn('exit','退出放映','X','plain')}</div>`;
    bindArt(d);
    if(!d.open)d.showModal();
  }
  function advance(delta){
    const n=S.index+delta;
    if(n>=0&&n<S.slides.length){S.index=n;present()}
  }
  async function act(a,v){
    const slides=S.slides,i=S.index;
    switch(a){
      case 'editNow':S.designTab=false;paint();$('.edit').scrollIntoView({block:'start'});return;
      case 'canvas':$('#preview').scrollIntoView({block:'center'});return;
      case 'play':Mobile.fullscreen(true);return present();
      case 'playNext':return advance(1);
      case 'playPrev':return advance(-1);
      case 'exit':return closeDialog();
      case 'page':return page(+v);
      case 'prev':return page(i-1);
      case 'nextPage':return page(i+1);
      case 'earlier':case 'later':{
        const j=a==='earlier'?i-1:i+1;
        if(!slides[j])return;
        [slides[j],slides[i]]=[slides[i],slides[j]];changed();return page(j);
      }
      case 'addPage':
        if(slides.length>=80)return notify('最多可编辑 80 页。');
        slides.splice(i+1,0,{theme:slide().theme,layout:'activity',title:'一起想一想',subtitle:'',body:'',notes:''});
        changed();return page(i+1);
      case 'deletePage':
        if(slides.length<=1||!confirm('删除第 '+(i+1)+' 页和它的素材？'))return;
        slides.splice(i,1);Disk.gc(slides);changed();return page(Math.min(i,slides.length-1));
      case 'addMedia':return $('#addmedia').click();
      case 'removeMedia':
        if(!Layers.locked(Layers.mediaKey(+v))&&confirm('移除这个素材？')){Layers.remove(slide(),Layers.mediaKey(+v));changed();paint()}
        return;
      case 'position':
        S.pos=v;if(slide().media){slide().media.position=v;Design.auto(slide());changed()}return paint();
      case 'draft':
        if(Mobile.android())return dialog('保存草稿',`<p>存入本机可以在“我的课件”找到。想换到电脑继续编辑，请保存或分享 .haodu 文件。</p><div class="quick">${btn('localNew','存入本机',null,'primary')}${btn('saveCopy','保存文件',null,'plain')}${btn('localShare','分享草稿',null,'plain')}</div>`);
        // 电脑浏览器直接下载，另存本机的入口位于“我的课件”。
      case 'saveCopy':
        if($('#modal').open)closeDialog();
        await Disk.draft(slides,S.original);S.dirty=false;Recovery.save();return notify('已生成 .haodu 草稿，下次可用“导入课件”继续修改。');
      case 'share':case 'export':{
        const j=slides.findIndex((s,index)=>buildScene(s,index,slides.length).some(o=>o.overflow));
        if(j>=0){page(j);throw Error('第 '+(j+1)+' 页的文字放不下，请拆分或精简后再导出。')}
        const name=Disk.cleanName(slides[0].title||S.ctx.title);
        const blob=await PPT.exportDeck(slides,{title:name});
        await Disk.save(blob,name+'.pptx',a==='share');notify('已生成“'+name+'.pptx”。');return;
      }
      default:return Design.act(a,v);
    }
  }
  return {canvasAt,bindArt,render,after,updateText,insert,act,advance};
})();
