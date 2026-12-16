// 教学建议与可核对的资料分开建档。查找必须有册次和完整题名，不能用相似标题推断作者或生字。
window.Knowledge = (() => {
  'use strict';
  const builtIn=new Map(), saved=new Map(), problems=[];
  const prefix='haohaodu.knowledge.v1.';
  const keyOf=(book,title)=>book+'|'+title;
  const tidy=value=>String(value??'').replace(/[\u0000-\u001f]+/g,' ').trim();
  const escaped=s=>String(s??'').replace(/[&<>"']/g,t=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[t]));
  const width=s=>Array.from(s).length;
  const fields={
    author:['作者或原作署名',55],words:['认读字词，用顿号分隔',150],
    point:['知识点，用顿号分隔',60],priority:['教学重点',80],difficulty:['教学难点',80],
    sourceNote:['我的依据，如印次、页码或资料名称',150]
  };
  // 同一细分知识点优先，跨单元迁移时可再按同类阅读能力关联。
  const abilities=new Map();
  for(const [ability,names] of Object.entries({
    '识字方法':'看图识字 字形联想 分类识字 偏旁表义 图文对照',
    '拼音辨读':'辨音正音 听音辨形 拼读音节',
    '朗读表达':'节奏朗读 语气朗读 对话朗读 口头表达 句式练习',
    '词语理解':'方位词 词语配对 词语搭配 品味词语 联系语境',
    '观察描写':'景物变化 多感官观察 观察顺序 动静描写 抓住特征 场面描写 细节描写',
    '写人方法':'动作描写 心情变化 人物品质 语言描写 人物心理 侧面描写 外貌描写',
    '想象与修辞':'诗中画面 想象表达 比喻联想 拟人表达',
    '抒情方式':'借景抒情 借事抒情 托物言志 借物抒情 借物喻人',
    '阅读推断':'因果关系 细节推断 预测验证 推理判断 提问阅读 故事起因',
    '信息梳理':'提取信息 分类整理 信息配对 资料整理 目的阅读 联系生活 观点与证据',
    '叙述顺序':'事件顺序 顺序复述 线索梳理 过程说明 游览顺序',
    '文章结构':'反复结构 总分结构 中心与材料 详略安排 伏笔照应',
    '说明方法':'举例说明 作比较 说明方法 列数字',
    '比较阅读':'对比阅读 视角比较',
    '古文阅读':'文言释义'
  })) for(const item of names.split(' '))abilities.set(item,ability);
  const labels={
    '1上':['语文探源','人教社 · 一上修订说明'],
    '1下':['语文探源','人教社 · 低年级选文衔接'],
    '2上':['语文探源','人教社 · 低年级选文衔接'],
    '2下':['配套教案目录','教材目录预览'],
    '3上':['电子课本网','人教社 · 三上修订说明'],
    '3下':['课标对应表','人教社 · 三下编排说明'],
    '4上':['课标对应表','语文出版社 · 配套书目录'],
    '4下':['语文探源','电子课本网'],
    '5上':['天天点读','语文出版社 · 配套书目录'],
    '5下':['电子课本网','人教社 · 旧版同步字词手册目录'],
    '6上':['天天点读','美英桥 · 家长整理的目录'],
    '6下':['电子课本网','课标对应表']
  };
  const extra={
    '2下':['人教社 · 低年级选文衔接','https://www.pep.com.cn/bks/xxyw/jzjd/202510/W020251016520796433248.pdf'],
    '6上':['齐鲁网 · 新版篇目变化','https://news.iqilu.com/shandong/yuanchuang/2026/0904/5941981.shtml']
  };
  const references={
    '表里的生物':['武汉市教育局 · 研读课例','https://jyj.wuhan.gov.cn/zwdt/jydt/202510/t20251031_2670279.shtml'],
    '太阳':['人教社 · 说明文教学参考','https://www.pep.com.cn/bks/xxyw/jzjd/202601/W020260121369040718026.pdf'],
    '囊萤夜读':['人教社 · 文言文教学参考','https://www.pep.com.cn/bks/xxyw/jzjd/202506/W020250608627762647437.pdf']
  };
  function record(r,field,label,url){
    if(!/^https:\/\/[^\s"'<>]+$/.test(url)) { problems.push('链接格式有误 '+r.key); return; }
    if(!r.sources.some(v=>v.url===url&&v.field===field))r.sources.push({field,label,url});
  }
  for(const book of window.TEXTBOOKS){
    const code=book.grade+book.term;
    const notes=new Map();
    for(const line of (window.READING_PRACTICE[code]||'').trim().split('\n')){
      const [title,point,priority,difficulty,...rest]=line.trim().split('|');
      if(rest.length||!abilities.has(point)||!priority||!difficulty||width(priority)>16||width(difficulty)>16||notes.has(title)){
        problems.push('阅读活动有误 '+code+' '+title);continue;
      }
      notes.set(title,{point,priority,difficulty});
    }
    for(const unit of book.units) for(const item of unit.lessons){
      const {title,focus}=item, key=keyOf(code,title);
      if(builtIn.has(key)||!notes.has(title)||!focus||width(focus)>20){
        problems.push('课名或问题不匹配 '+key);continue;
      }
      const r={key,title,focus,edition:book.edition,unit:unit.name,grade:book.grade,term:book.term,
        author:'',words:'',sourceNote:'',sources:[],...notes.get(title)};
      r.storageKey=prefix+[key,r.edition,r.unit].join('|');
      notes.delete(title);
      record(r,'catalog',labels[code][0]+' · 本册目录参考',book.source);
      record(r,'reference',labels[code][1],book.reference);
      const older=window.Lesson.bookReference(book);
      if(older&&!r.sources.some(v=>v.url===older.url))record(r,'legacy',older.label,older.url);
      if(extra[code])record(r,'reference',...extra[code]);
      if(Object.hasOwn(references,title))record(r,'lesson',...references[title]);
      builtIn.set(key,r);
    }
    for(const title of notes.keys())problems.push('活动没有对应课文 '+code+' '+title);
  }
  for(const [book,title,field,value,label,url] of window.READING_EVIDENCE){
    const key=keyOf(book,title), r=builtIn.get(key);
    if(!r||!['author','words'].includes(field)||r[field]||!value||!label){
      problems.push('资料未能对应 '+key);continue;
    }
    record(r,field,label,url);
    if(r.sources.some(v=>v.field===field))r[field]=value;
  }
  function lookup(ctx={}){
    if(ctx.eventId)return;
    const r=builtIn.get(keyOf(String(ctx.grade)+ctx.term,tidy(ctx.title).replace(/^《(.+)》$/,'$1')));
    if(!r||(ctx.unit&&r.unit!==ctx.unit)||(ctx.edition&&ctx.edition!==r.edition))return;
    return r;
  }
  function changes(r,obj) {
    const diff={};
    for(const [key,[label,max]] of Object.entries(fields)) {
      if(!Object.hasOwn(obj,key))continue;
      if(typeof obj[key]!=='string')throw new Error(label+'格式有误');
      const value=tidy(obj[key]);
      if(width(value)>max)throw new Error(label+'最多可填 '+max+' 字');
      if(!value&&['point','priority','difficulty'].includes(key))throw new Error('请填写'+label);
      if(value!==r[key])diff[key]=value;
    }
    return diff;
  }
  function load(r){
    if(!saved.has(r.key)){
      try {
        const data=JSON.parse(window.localStorage?.getItem(r.storageKey)||'{}');
        saved.set(r.key,changes(r,data));
      }catch{saved.set(r.key,{});}
    }
    return saved.get(r.key);
  }
  const split=s=>[...new Set(s.split(/[、,，;；\s]+/).filter(Boolean))];
  function profile(ctx){
    const r=lookup(ctx);
    if(!r)return null;
    const edit=load(r), p={...r,...edit,overrides:Object.keys(edit)};
    p.points=split(p.point);
    p.abilities=[...new Set(p.points.map(v=>abilities.get(v)).filter(Boolean))];
    p.vocabulary=split(p.words);
    return p;
  }
  function save(ctx,input){
    const r=lookup(ctx);
    if(!r)throw new Error('请先在课本目录中选课');
    const edits=changes(r,{...load(r),...input});
    try{
      if(Object.keys(edits).length)window.localStorage.setItem(r.storageKey,JSON.stringify(edits));
      else window.localStorage.removeItem(r.storageKey);
    }catch{throw new Error('本机未能保存，请检查存储空间或浏览器设置。');}
    saved.set(r.key,edits);
    window.Graph?.refreshKnowledge?.();
    return profile(r);
  }
  function reset(ctx){
    const r=lookup(ctx);
    if(!r)throw new Error('课文不在目录中');
    return save(r,r);
  }
  function task(ctx){
    const r=lookup(ctx);
    if(!r)return null;
    const p=profile(ctx);
    // 教师可以写更长的备课笔记。只有适合大字投影的完整步骤才进正文，禁止截断改写。
    const short=p.priority.length<=16&&p.difficulty.length<=16&&p.priority.length>2&&p.difficulty.length>2;
    const step=short?p:r;
    return {title:width(p.point)<=10?p.point+'练习':r.point+'练习',subtitle:r.focus,
      body:step.priority+'\n'+step.difficulty,
      notes:'立足本课，先独立完成，再与同桌核对。重点是'+p.priority+'。难点是'+p.difficulty+'。'};
  }
  const button=(action,title,primary=false)=>'<button type="button" class="'+(primary?'primary':'plain')+'" data-knowledge-action="'+action+'">'+title+'</button>';
  function markup(ctx,editing=false,status=''){
    const p=profile(ctx);
    if(!p)return '<p>未匹配到本册课文，作者与认读字词待核对。</p>';
    const local=k=>p.overrides.includes(k)?' <small>（老师补充）</small>':'';
    const facts=(k,name)=>'<p><b>'+name+'</b>　'+escaped(p[k]||'未核实，请对照课本')+local(k)+'</p>';
    const refs=p.sources.slice().sort((a,b)=>Number(!['author','words','lesson'].includes(a.field))-Number(!['author','words','lesson'].includes(b.field)));
    const evidence=refs.map(v=>{
      const field=v.field==='words'?'认读参考 · ':v.field==='author'?'原作参考 · ':'';
      return '<li><a href="'+escaped(v.url)+'" rel="noopener noreferrer" target="_blank">'+escaped(field+v.label)+'</a></li>';
    }).join('');
    const intro='<h3>课文资料与教学建议</h3><p>'+escaped(p.edition+' · '+p.unit+' · 《'+p.title+'》')+'</p>';
    const actions='<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px">';
    const oldSample=p.sources.some(s=>s.field==='words'&&s.label.includes('旧版'))&&!p.overrides.includes('words');
    const view=facts('author','原作署名')+facts('words',oldSample?'认读举例（旧版参考）':'认读举例')+
      '<p style="font-size:.9em">署名仅供核对原作。字词来自公开课例或资料整理，完整生字表和本册认读要求尚待核实。</p>'+
      facts('point','知识点')+facts('priority','重点建议')+facts('difficulty','难点建议')+
      (p.sourceNote?facts('sourceNote','核对记录'):'')+
      '<details style="line-height:1.8"><summary>查看来源与版本说明（联网）</summary>'+
      '<p>目录按学期整理，印次以学校用书为准。出版社的旧版目录和配套材料可用于对照，不能据此确认新册所有内容。活动、提问和重难点均为原创教学建议。</p>'+
      (p.overrides.length?'<p>以下链接对应内置资料。标为老师补充的内容仅保存在本机。</p>':'')+
      '<ul>'+evidence+'</ul></details>'+actions+button('edit','修改本课资料')+'</div>';
    const form=editing?'<p>只修改本机这一册的本课资料。认读举例和作者可留空。每步不超过 16 字时可用作投影练习。</p>'+
      Object.entries(fields).map(([k,[label,max]])=>'<label class="field" style="display:block;margin:12px 0">'+label+
        '<input style="display:block;width:100%" data-knowledge-field="'+k+'" maxlength="'+max+'" value="'+escaped(p[k])+'"></label>').join('')+
      actions+button('save','保存到本机',true)+button('cancel','取消')+(p.overrides.length?button('reset','恢复内置资料'):'')+'</div>':'';
    return '<section data-knowledge-key="'+escaped(p.key)+'">'+intro+(editing?form:view)+
      '<p aria-live="polite" data-knowledge-status>'+escaped(status)+'</p></section>';
  }
  if(typeof document!=='undefined')document.addEventListener('click',e=>{
    const btn=e.target.closest?.('button[data-knowledge-action]');
    if(!btn)return;
    const block=btn.closest('[data-knowledge-key]'),r=builtIn.get(block?.dataset.knowledgeKey);
    if(!block||!r)return;
    e.preventDefault();
    const action=btn.dataset.knowledgeAction;
    let status='';
    try{
      if(action==='save'){
        const values=Object.fromEntries(Array.from(block.querySelectorAll('[data-knowledge-field]'),el=>[el.dataset.knowledgeField,el.value]));
        save(r,values);
        status='已保存在本机。重新选课时可使用更新的资料。';
      }
      if(action==='reset'){
        if(!window.confirm('恢复本课内置资料并清除本课的本机修改？'))return;
        reset(r);status='已恢复内置资料。';
      }
      block.outerHTML=markup(r,action==='edit',status);
    }catch(error){block.querySelector('[data-knowledge-status]').textContent=error.message;}
  });
  return Object.freeze({profile,markup,task,save,reset,problems});
})();
