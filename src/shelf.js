// 素材和任务都可沿教材篇目回到备课向导。课文只引用目录和教学问题。
window.Shelf=(()=>{
  const categories=['课堂任务','文言文','古诗词',...Object.keys(Subjects.sets),'环境'];
  let tab,course,source,filter,stage;
  const entries=new Map();
  function courseTasks(r){
    if(!entries.has(r.id))entries.set(r.id,TaskBank.list(r));
    return entries.get(r.id);
  }
  const book=r=>Graph.gradeName(r.grade)+r.term+'册 · '+r.unit;
  function open(title,html){
    dialog(title,html);$('#modal').classList.add('library');$('#modal').scrollTop=0;
  }
  const button=(a,v,text,cls='')=>`<button class="${cls}" data-act="${a}" data-v="${esc(v)}">${text}</button>`;
  const nav=()=>'<div class="shelfTabs">'+categories.map(n=>`<button data-act="shelfTab" data-v="${n}" aria-pressed="${tab===n}">${n}</button>`).join('')+'</div>';
  function list(){
    const q=($('#shelfQuery')?.value||'').trim();
    const g=$('#shelfGrade')?.value;
    const skill=$('#shelfSkill')?.value;
    const rows=Graph.rows.filter(r=>(!g||r.grade===+g)&&(!filter||filter(r))&&
      (!skill||courseTasks(r).some(t=>t.category===skill))&&(!q||
      [r.title,r.focus,r.group,TaskBank.genre(r),...Library.matches(r).flatMap(k=>[Library.names[k],Subjects.group(k),['fullMoon','crescent'].includes(k)?'月亮':'']),
       ...courseTasks(r).flatMap(t=>[t.category,t.title,t.subtitle])].join(' ').includes(q)));
    $('#shelfCount').textContent=rows.length+' 条';
    $('#shelfRows').innerHTML=rows.map(r=>button('shelfLesson',r.id,
      `<strong>${esc(r.title)}</strong><small>${book(r)} · ${TaskBank.genre(r)}</small><span>${esc(r.focus)}</span>`,'shelfCard')).join('')||'<p>这组条件没有匹配的课文，试试其他年级或课名。</p>';
  }
  function browse(group,caption=''){
    filter=group;stage='browse';
    open('素材与任务库',nav()+`<p>${caption||'选一篇课文查看任务和插画。每条任务都可以直接用于课件。'}</p>
      <div class="shelfSearch"><input id="shelfQuery" placeholder="搜课名、素材或问题，如 月亮、荷花" aria-label="搜索教材条目">
      <select id="shelfGrade" aria-label="筛选年级"><option value="">全部年级</option>${Array.from({length:6},(_,i)=>'<option value="'+(i+1)+'">'+Graph.gradeName(i+1)+'</option>').join('')}</select>
      <select id="shelfSkill" aria-label="筛选任务"><option value="">全部任务</option>${['认读','初读','细读','朗读','诵读','释义','品词','证据','比较','复述','表达','交流'].map(k=>'<option>'+k+'</option>').join('')}</select>
      <small id="shelfCount"></small></div><div id="shelfRows" class="shelfGrid"></div>`);
    $('#shelfQuery').oninput=list;$('#shelfGrade').onchange=$('#shelfSkill').onchange=list;list();
  }
  function category(n){
    tab=n;source=null;
    if(['文言文','古诗词','课堂任务'].includes(tab)){
      return browse(tab==='课堂任务'?null:r=>TaskBank.genre(r)===tab);
    }
    const env=n==='环境';
    const items=env?Object.keys(styles):Object.keys(Subjects.sets[n]);
    const html=items.map(k=>{
      const count=Graph.rows.filter(r=>env?Lesson.recommend(r)===k:Library.matches(r).includes(k)).length;
      return button('shelfAsset',k,`<i style="background-image:var(--${env?k:'animal-'+k},none)"></i><strong>${env?styles[k][0]:Library.names[k]}</strong><small>${count?count+' 条教材关联':'自由搭配'}</small>`,'animalTile');
    }).join('');
    open('素材与任务库',nav()+`<p>${env?'环境和主题':'插画'}共 ${items.length} 款。点一张图查看关联课文或选择其他篇目搭配。${n==='人物'?'人物为示意形象。':''}</p><div class="animals ${env?'backdrops':''}">${html}</div>`);
  }
  function detail(ctx,from){
    course=ctx;stage=from;
    const skill=$('#shelfSkill')?.value;
    const tasks=TaskBank.list(ctx).sort((a,b)=>Number(b.category===skill)-Number(a.category===skill));
    const main=Library.selected(ctx);
    const intro=[main==='none'?'':Library.names[main],styles[ctx.theme||Lesson.recommend(ctx)][0]].filter(Boolean).join(' ＋ ');
    const back=from==='browse'?btn('shelfBack','返回课文列表','ArrowLeft','link'):'';
    const how=from==='page'?'选择任务替换本页文字和教师备注。':'选一个任务放进课件，其他环节按课文搭配。';
    const choice=from==='page'?'':button('useTask','','按课文自动安排','plain');
    open('《'+ctx.title+'》的课堂任务',`<div class="row between">${back}${choice}</div><p>${esc(book(ctx))} · ${TaskBank.genre(ctx)}　${esc(intro)}<br>${how}</p>
      <div class="shelfGrid tasks">${tasks.map(t=>button('useTask',t.id,`<small>${esc(t.category)}</small><strong>${esc(t.title)}</strong><span>${esc(t.subtitle)}</span><div>${esc(t.body)}</div>`,'shelfCard')).join('')}</div>`);
  }
  function wizard(c){
    const list=TaskBank.list(c),t=list.find(x=>x.id===c.taskId);
    return `<button class="taskPick" data-act="pickTask">${icon('BookOpen',21)}<strong>课堂任务库</strong><span>${TaskBank.genre(c)} · ${t?esc(t.title):'自动安排，可选 '+list.length+' 项'}</span>${icon('ChevronRight',19)}</button>`;
  }
  function act(a,v){
    if(a==='shelf')return category('课堂任务');
    if(a==='shelfTab')return category(v);
    if(a==='shelfAsset'||a==='shelfBack'){
      if(a==='shelfAsset')source=v;
      if(!source)return category(tab);
      const env=tab==='环境',name=env?styles[source][0]:Library.names[source];
      const match=r=>env?Lesson.recommend(r)===source:Library.matches(r).includes(source);
      const any=Graph.rows.some(match);
      browse(any?match:null,any?'与“'+name+'”关联的课文，选课时会带上这张图。':'“'+name+'”可自由搭配，选一篇想用的课文。');
      if(any)$('#shelfRows').insertAdjacentHTML('afterend',btn('shelfAll','搭配其他课文','Plus','link'));
      return;
    }
    if(a==='shelfAll')return browse(null,'在全册中选择一篇课文搭配这张插画。');
    if(a==='shelfLesson'){
      const r=Graph.byId(v);
      const ctx={...r,goal:Lesson.goals(r)[0],theme:Lesson.recommend(r),count:5,excerpt:''};
      if(source)ctx[tab==='环境'?'theme':'animal']=source;
      return detail(ctx,'browse');
    }
    if(a==='pickTask')return detail(S.ctx,S.step===6?'page':'wizard');
    if(a==='useTask'){
      const t=TaskBank.list(course).find(x=>x.id===v);
      if(stage==='page'){
        if(!t||!confirm('将本页的文字和教师备注换成“'+t.title+'”？插画和素材会保留。'))return;
        const {title,subtitle,body,notes}=t;
        Object.assign(S.slides[S.index],{title,subtitle,body,notes});
        closeDialog();changed();paint();return;
      }
      S.ctx={...course,taskId:t?.id||''};
      closeDialog();show(4);
    }
  }
  return {act,wizard};
})();
