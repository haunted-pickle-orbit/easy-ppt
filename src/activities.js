// 活动入口与语文按册选课并行，生成后复用同一编辑器。
window.Activities=(()=>{
  const lookup=id=>Events.list.find(r=>r.id===id);
  function render(){
    const c=S.ctx;
    if(S.step===7)return `<section class="activityList">
      <div class="row between">${btn('leave','返回选课','ArrowLeft','plain')}${S.slides.length?btn('resume','回到已有课件','Undo2','plain'):''}</div>
      <h1 tabindex="-1">节日与班会</h1>
      <p class="lead">选一个活动，再填班级和内容。</p>
      <div class="gallery">${Events.list.map(e=>`<button data-act="event" data-v="${e.id}" style="background-image:var(--${e.theme})">
      <strong>${e.title}</strong><small>${e.hint}</small></button>`).join('')}</div>
      </section>`;
    const e=lookup(c.eventId),isParty=['gala','party','festival','lion'].includes(c.eventId);
    const label=isParty?'节目单':c.eventId==='pledge'?'学校确认的宣誓原文':c.eventId==='history'?'核对过的史料和出处':c.eventId==='service'?'核对过的事迹材料':'活动材料';
    const help=isParty?'每行一个节目，按演出顺序填写。':c.eventId==='pledge'?'请粘贴学校确认的完整原文。留空时仅提供活动流程。':'可粘贴一段已核对的文字，留空时使用示例活动流程。';
    return `<section class="eventForm"><div class="row">${btn('events','返回活动模板','ArrowLeft','plain')}</div>
    <h1 tabindex="-1">${e.title}</h1><p class="lead">${e.hint}</p>
    <div class="evSetup">
    <div><label class="field">活动标题<input maxlength="42" data-context="title" placeholder="${e.title}" value="${esc(c.title)}"></label>
      <label class="field">学校或班级（选填）<input maxlength="35" data-context="host" value="${esc(c.host)}" placeholder="在这里填写署名"></label>
      <label class="field">${label}（选填）<textarea rows="5" maxlength="5000" data-context="excerpt" placeholder="${help}">${esc(c.excerpt)}</textarea></label>
      <p class="lengthTip" role="status"></p></div>
    <div><div class="eventArt" style="background-image:var(--${e.theme})"><strong>${esc(styles[e.theme][0])}</strong><small>${e.category}</small></div>
    <strong>页数</strong><div class="countRow">${[4,5,6].map(n=>`<button data-act="eventCount" data-v="${n}" class="plain ${c.count===n?'chosen':''}">${n} 页</button>`).join('')}</div>
    ${btn('makeEvent','生成 '+c.count+' 页课件','BookOpen','primary')}</div>
    </div></section>`;
  }
  function check(){
    if(S.step!==8||!$('.lengthTip'))return;
    $('.lengthTip').textContent=Events.fits(S.ctx)?'':'原稿超过当前页数的容量，正文不会节选。可增加页数，或将完整原稿保留在教师备注里。';
  }
  document.addEventListener('input',e=>{if(e.target.dataset.context==='excerpt')queueMicrotask(check)});
  function act(a,v){
    switch(a){
      case 'leave':S.ctx={};return show(0);
      case 'events':return show(7);
      case 'event':{
        const entry=lookup(v);
        if(S.ctx.eventId!==v)S.ctx={eventId:v,title:entry.title,theme:entry.theme,host:S.ctx.host||'',count:5,excerpt:''};
        show(8);check();return;
      }
      case 'eventCount':S.ctx.count=+v;paint();check();return;
      case 'makeEvent':{
        if(S.slides.length&&S.changed&&!confirm('生成新课件会替换已有课件和素材，确定继续？'))return;
        if(!Events.fits(S.ctx)&&!confirm('全部内容放不下。将完整材料放入教师备注，投影中提示使用原稿，继续吗？'))return;
        S.ctx.title=S.ctx.title.trim()||lookup(S.ctx.eventId).title;
        S.slides=Events.generate(S.ctx);S.index=0;S.original={...S.ctx};S.changed=false;S.dirty=true;
        Disk.gc(S.slides);return show(6);
      }
    }
  }
  return {render,act,check};
})();
