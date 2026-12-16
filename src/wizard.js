// 选课向导只从已选的册次和单元向下展开；返回时保留未修改的内容。
window.Wizard = (() => {
  const labels=['年级','册次','单元','课文','主题','页数','预览'];
  const headings=['这节课，教几年级？','用的是哪一册？','这次备哪个单元？','要讲哪一篇？','这节课，重点学什么？','准备做几页？'];
  function trail(){
    const c=S.ctx;
    return [c.grade&&Graph.gradeName(c.grade),c.term&&c.term+'册',c.unit,c.title&&'《'+c.title+'》'].filter(Boolean).slice(0,Math.min(S.step,4)).join(' · ');
  }
  function progress(){
    return '<nav class="steps" aria-label="制作进度">'+labels.map((title,i)=>{
      const current=S.step===i,done=i<S.step;
      return `<button data-act="go" data-v="${i}" ${done?'':'disabled'} ${current?'aria-current="step"':''} class="${current?'active':done?'done':''}"><span>${done?icon('Check',19):i+1}</span>${title}</button>`;
    }).join('')+'</nav>';
  }
  function choice(a,id,title,index,extra=''){
    return `<button class="choice" data-act="${a}" data-v="${esc(id)}">${index?`<i class="num c${(index-1)%6}">${index}</i>`:''}<span>${esc(title)}${extra?`<small>${esc(extra)}</small>`:''}</span>${icon('ChevronRight',23)}</button>`;
  }
  const book=()=>Graph.book(S.ctx.grade,S.ctx.term);
  const sourceLink=(b,label='目录来源')=>b&&/^https:\/\//.test(b.source)?`<a href="${esc(b.source)}" target="_blank" rel="noopener noreferrer">${label}</a>`:'';
  function page(){
    const c=S.ctx,b=book(),current=S.step;
    if(current===4&&S.templateStage)return Templates.step(c);
    switch(current){
      case 0:return `<div class="choices grades">${Array.from({length:6},(_,i)=>choice('grade',i+1,Graph.gradeName(i+1),i+1)).join('')}</div>`;
      case 1:return `<div class="choices two">${['上','下'].map((term,i)=>choice('term',term,term+'册',i+1,Graph.book(c.grade,term)?.edition||'可手动录入')).join('')}</div>`;
      case 2:return `<div class="choices units">${b.units.map((u,i)=>choice('unit',i,u.name,0,u.lessons.slice(0,2).map(r=>r.title).join('、')+'…')).join('')}</div>
        <p class="source">${esc(b.edition)}　${sourceLink(b)}　请按手边课本核对。</p>`;
      case 3:{
        const rows=Graph.rows.filter(r=>r.grade===c.grade&&r.term===c.term&&r.unitIndex===c.unitIndex);
        return `<div class="choices two units">${rows.map(r=>choice('lesson',r.id,r.title,0,r.group||Graph.kindNames[r.kind])).join('')}</div>
        <div class="center">${btn('manual','目录里没有？自己填课名','PencilLine','link')}</div>`;
      }
      case 4:{
        const list=Lesson.goals(c);
        return `<div class="settings">
        <div class="row between"><strong>教学目标</strong>${btn('graph','查看选课依据','Network','link')}</div>
        <div class="goals">${list.map((item,i)=>`<button data-act="goal" data-v="${i}" aria-pressed="${c.goal===item}" class="option ${c.goal===item?'chosen':''}">${icon(c.goal===item?'CheckCircle2':'BookText',19)}${esc(item)}</button>`).join('')}</div>
        <label class="field">我的教学目标<input id="ownGoal" data-context="goal" maxlength="44" value="${esc(c.goal)}" placeholder="也可以在这里自己写目标"></label>
        ${Mobile.touch()?'<small>也可点输入框，用手机输入法的麦克风说出教学目标。</small>':''}
        ${Shelf.wizard(c)}${Mobile.touch()?'':Library.wizard(c)+Templates.opener(c)}
        <label class="field">课堂主问题<input data-context="focus" maxlength="42" value="${esc(c.focus||'')}" placeholder="留空则使用教学建议"></label>
        <details ${c.excerpt?'open':''}><summary>补充课文片段或课堂材料（选填）</summary>
        <p>粘贴本课的一段话，系统选择其中一句用于课堂朗读，较长的句子会节选。请先核对原文。</p>
        <textarea data-context="excerpt" rows="4" maxlength="5000" placeholder="在此粘贴，不会上传">${esc(c.excerpt||'')}</textarea></details></div>`;
      }
      case 5:return `<div class="choices counts">${[4,5,6].map((n,i)=>`<button class="choice ${c.count===n?'chosen':''}" data-act="count" data-v="${n}" aria-pressed="${c.count===n}"><span>${n} 页<small>${['精简练习','常规短课 · 推荐','多一次活动'][i]}</small></span>${c.count===n?icon('CheckCircle2',24):''}</button>`).join('')}</div>
      <label class="customCount">自定页数 <input type="number" inputmode="numeric" min="1" max="80" id="pageCount" value="${c.count}"></label><small>1 至 80 页，超过 6 页的部分留空供补充。</small>
      <p class="summary">${esc(c.goal)}　·　${Library.selected(c)==='none'?'':Library.names[Library.selected(c)]+' ＋ '}${esc(styles[c.theme][0])}</p>`;
    }
  }
  function render(){
    const n=S.step;
    const pickTemplate=n===4&&S.templateStage;
    const part=n+(pickTemplate||n===5?1:0);
    const steps=Mobile.touch()?`<div class="mobileSteps"><span>第 ${part+1} 步，共 7 步</span><progress max="7" value="${part+1}"></progress></div>`:progress();
    return steps+`<section class="wizard w${n}"><h1 tabindex="-1">${pickTemplate?'为课文选一套模板':headings[n]}</h1>
      <p class="lead">${n?esc(trail()):'选择年级，开始制作语文课件。'}</p>${page()}
      <div class="footer">${n?btn('back','上一步','ArrowLeft','plain'):''}
      ${n<4?btn('search','直接搜索课文','Search','link search'):btn('next',n===4?(Mobile.touch()&&!pickTemplate?'下一步，选模板':'下一步，选页数'):'生成 '+S.ctx.count+' 页课件',n===4?'ArrowRight':'BookOpen','primary')}
      ${!n?btn('events','节日与班会','Presentation','link eventsLink'):''}
      ${!n?btn('shelf','素材与任务库','BookOpen','link'):''}
      ${S.slides.length?btn('resume','回到已有课件','Undo2','plain'):''}</div></section>`;
  }
  function search(){
    dialog('直接搜索课文',`<input id="query" placeholder="输入课名，如 荷花、古诗二首" maxlength="45" aria-label="输入课名"><div id="results" class="results"><p>输入一个或多个字，搜索全部年级。</p></div>`);
    $('#query').focus();
    $('#query').oninput=e=>{
      const q=e.target.value.trim(),rows=Graph.search(q);
      $('#results').innerHTML=rows.slice(0,45).map(r=>choice('lesson',r.id,r.title,0,Graph.gradeName(r.grade)+r.term+'册 · '+r.unit+(r.group?' · '+r.group:''))).join('')
        + (rows.length>45?'<p>结果较多，请再多输入几个字。</p>':'')
        + (!rows.length?'<p>可先选择年级、册次和单元，再手动填写课名。</p>':'');
    };
  }
  function graph(){
    const c=S.ctx, d=Lesson.describe(c),r=Graph.byId(c.id),b=book();
    const path=[Graph.gradeName(c.grade),c.term+'册',c.unit,c.title,Graph.kindNames[c.kind]||'阅读',c.goal];
    const related=r?Graph.related(r):[];
    dialog('这节课的知识图谱',`<div class="network">${path.map(x=>'<span>'+esc(x)+'</span>').join(icon('ChevronRight',18))}</div>
       <h3>选课依据</h3><p>${r?esc(b.edition)+'　'+sourceLink(b):'课题由老师填写。'} ${c.group?'所属课题为《'+esc(c.group)+'》。':''}</p>
       <p>${d.matched?'匹配到本课的原创教学设计。':'使用对应年级和课文类型的通用活动。'}课堂问题和练习都是教学建议，请对照纸质课本核对。</p>
       ${d.sourceUrl&&/^https:\/\//.test(d.sourceUrl)?'<p>'+sourceLink({source:d.sourceUrl},esc(d.source))+'</p>':''}
       <p>推荐环境为“${esc(styles[d.theme]?.[0])}”。${esc(Lesson.reason(c))}</p>
       ${Library.matches(c).length?'<p>可选配图包括'+Library.matches(c).map(k=>Library.names[k]).join('、')+'。人物为示意形象。</p>':''}
       ${window.Knowledge?.markup(c)||''}
       ${related.length?'<h3>相近的阅读练习</h3>'+related.map(v=>'<p>'+esc(Graph.gradeName(v.grade)+v.term+'册 · '+v.unit+'《'+v.title+'》')+'<br>'+esc(v.focus)+'</p>').join(''):''}`);
  }
  function pick(row){
    closeDialog();
    S.templateStage=false;
    const same=row.id&&S.ctx.id===row.id;
    if(!same){
      S.ctx={...row,goal:Lesson.goals(row)[0],theme:Lesson.recommend(row),count:5,excerpt:''};
    }
    show(4);
  }
  function manual(){
    dialog('手动添加课题',`<label class="field">课文名称<input id="manualTitle" maxlength="40" placeholder="请填写课名"></label>
    <label class="field">内容类型<select id="manualKind">${Object.entries(Graph.kindNames).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label>
    ${btn('useManual','使用这个课题','Check','primary')}`);
    $('#manualTitle').focus();
  }
  async function act(a,v){
    const c=S.ctx;
    switch(a){
      case 'search':return search();
      case 'graph':return graph();
      case 'manual':return manual();
      case 'useManual':{
        const title=$('#manualTitle').value.trim();
        if(!title)return notify('请填写课文名称。');
        return pick({grade:c.grade,term:c.term,unit:c.unit,unitIndex:c.unitIndex,title,kind:$('#manualKind').value,focus:''});
      }
      case 'go':S.templateStage=false;return show(+v);
      case 'back':
        if(S.step===4&&S.templateStage){S.templateStage=false;return show(4)}
        S.templateStage=S.step===5&&Mobile.touch();return show(S.step-1);
      case 'grade':if(c.grade!==+v)S.ctx={grade:+v};return show(1);
      case 'term':if(c.term!==v)S.ctx={grade:c.grade,term:v};return show(2);
      case 'unit':if(c.unitIndex!==+v)S.ctx={grade:c.grade,term:c.term,unitIndex:+v,unit:book().units[+v].name};return show(3);
      case 'lesson':return pick(Graph.byId(v));
      case 'goal': c.goal=Lesson.goals(c)[+v];return paint();
      case 'theme':c.theme=v;delete c.template;delete c.custom;return paint();
      case 'count':c.count=+v;return paint();
      case 'next':
        if(S.step===4){
          c.goal=c.goal.trim()||Lesson.goals(c)[0];
          if(Mobile.touch()&&!S.templateStage){S.templateStage=true;return show(4)}
          if(!c.template&&!c.custom&&Templates.valid(c.theme))c.template=c.theme;
          S.templateStage=false;return show(5);
        }
        const count=Number($('#pageCount').value);
        if(!Number.isInteger(count)||count<1||count>80)return notify('请输入 1 到 80 之间的整数。');
        c.count=count;
        if(S.slides.length&&S.changed&&!confirm('重新生成会替换正在编辑的课件，包括素材。要继续吗？'))return;
        const deck=TaskBank.apply(c,Lesson.generate({...c,count:Math.min(6,Math.max(4,count))}),c.taskId);
        if(count<4)deck.length=count;
        while(deck.length<count)deck.splice(deck.length-1,0,{theme:c.theme,layout:'simple',title:'',subtitle:'',body:'',notes:'',design:{blank:true,boxes:{}}});
        await Templates.applyTo(deck,c);
        S.slides=deck;S.index=0;S.original={...c};S.changed=false;S.dirty=true;
        Disk.gc(S.slides);return show(6);
    }
  }
  document.addEventListener('input',e=>{
    if(e.target.id!=='pageCount')return;
    const n=+e.target.value;
    if(Number.isInteger(n)&&n>=1&&n<=80){
      S.ctx.count=n;Recovery.save();
      document.querySelector('.footer [data-act=next]').textContent='生成 '+n+' 页课件';
      for(const b of document.querySelectorAll('[data-act=count]')){
        b.classList.toggle('chosen',+b.dataset.v===n);b.setAttribute('aria-pressed',+b.dataset.v===n);
      }
    }
  });
  return {render,act,progress};
})();
