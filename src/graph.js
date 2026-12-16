// 课名不作全局主键，同名课文按册次、单元和课序区分。所有关系均在本地建立。
window.Graph = (() => {
  const rows=[], nodes=new Map(), links=new Map();
  const kindNames = {nature:'自然观察',poem:'诗词诵读',story:'故事阅读',life:'生活感悟',
    science:'科学探索',culture:'文化传承',literacy:'识字与拼音'};
  const gradeName=g=>'一二三四五六'[g-1]+'年级';
  const norm=text=>String(text||'').normalize('NFKC').replace(/[《》“”\s·，。！？、]/g,'').toLowerCase();
  function add(id, label, type, parent, rel) {
    if (!nodes.has(id)) nodes.set(id,{id,label,type});
    if (parent) {
      if (!links.has(parent)) links.set(parent,[]);
      links.get(parent).push({to:id,rel});
    }
    return id;
  }
  for (const book of TEXTBOOKS){
    const {grade,term,edition,source}=book;
    const g='g'+grade,b=g+term;
    if(!nodes.has(g))add(g,gradeName(grade),'年级');
    add(b,term+'册','册次',g,'分册');
    add(b+':edition',edition,'版本',b,'目录版本');
    book.units.forEach((unit,j)=>{
      const u=add(b+':'+j,unit.name,'单元',b,'包含');
      unit.lessons.forEach((item,k)=>{
        const id=add(u+':'+k,item.title,'课文',u,'学习');
        const row={...item,grade,term,edition,source,unit:unit.name,unitIndex:j,id};
        rows.push(row);
        add('k:'+item.kind,kindNames[item.kind]||'课文阅读','类型',id,'归类');
        if(item.focus)add(id+':focus',item.focus,'引导问题',id,'提问');
        add('theme:'+Lesson.recommend(row), Lesson.recommend(row),'风格',id,'推荐');
        for(const key of window.Library?.matches(row)||[])add('figure:'+key,Library.names[key],Subjects.group(key),id,'相关插画');
      });
    });
  }
  const neighbours = id=>(links.get(id)||[]).map(e=>({...nodes.get(e.to),rel:e.rel}));
  const baseNodes=new Map(nodes),baseLinks=new Map([...links].map(([k,v])=>[k,v.slice()]));
  const relatedMap=new Map(), indices=new Map(), ids=new Map(rows.map(r=>[r.id,r]));
  const related=row=>(relatedMap.get(row?.id)||[]).slice();
  function connect(from,to,rel){
    if(!links.has(from))links.set(from,[]);
    if(!links.get(from).some(e=>e.to===to&&e.rel===rel))links.get(from).push({to,rel});
  }
  // 从固定目录重建可编辑部分。恢复默认后，旧作者、字词和跨课关系不会残留在搜索结果里。
  function refreshKnowledge(){
    links.clear();nodes.clear();relatedMap.clear();indices.clear();
    for(const [key,value]of baseNodes)nodes.set(key,value);
    for(const [key,value]of baseLinks)links.set(key,value.slice());
    const tags=new Map();
    for(const row of rows){
      const id=row.id,p=window.Knowledge?.profile(row);
      const goals=Lesson.goals(row);
      const index=[row.title,row.group,gradeName(row.grade),row.term+'册',row.unit];
      const skills=new Set();
      tags.set(id,skills);
      function attach(type,key,name,rel,weight=0,source=''){
        const to=add(key,name,type);
        connect(id,to,rel);connect(to,id,'对应课文');
        if(weight)skills.add(to);
        if(source)connect(to,source,'资料依据');
      }
      for(const g of goals)attach('目标','goal:'+g,g,'练习',1);
      if(p){
        const teacher='local:'+id;
        if(p.overrides.length)add(teacher,p.sourceNote||'教师本机补充','来源',id,'个人修改');
        const provenance=field=>{
          if(p.overrides.includes(field))return teacher;
          const url=p.sources.find(s=>s.field===field)?.url;
          return url?'ref:'+url:'';
        };
        for(const s of p.sources){
          const ref=add('ref:'+s.url,s.label,'来源');
          nodes.get(ref).url=s.url;
          connect(id,ref,({words:'认读参考',author:'原作参考',legacy:'旧版对照'})[s.field]||'资料参考');
        }
        if(p.author)attach('作者','author:'+p.author,p.author,p.overrides.includes('author')?'教师填写署名':'原作署名',0,provenance('author'));
        for(const w of p.vocabulary)attach('生字词','word:'+w,w,p.overrides.includes('words')?'教师填写字词':'认读举例',0,provenance('words'));
        for(const k of p.points)attach('知识点','point:'+k,k,'练习内容',1,provenance('point'));
        for(const k of p.abilities)attach('阅读能力','ability:'+k,k,'学习方向',1);
        attach('教学重点','priority:'+id,p.priority,'重点建议',0,provenance('priority'));
        attach('教学难点','difficulty:'+id,p.difficulty,'难点建议',0,provenance('difficulty'));
        index.push(p.author,p.words,p.point,...p.abilities,p.priority,p.difficulty);
      }
      indices.set(id,{direct:norm(gradeName(row.grade)+row.term+'册'+row.unit+row.title),
        full:index.concat([row.focus,...goals]).map(norm).filter(Boolean)});
    }
    for(const row of rows){
      const scores=new Map();
      for(const tag of tags.get(row.id)){
        const weight=tag.startsWith('point:')?100:tag.startsWith('ability:')?30:1;
        for(const edge of links.get(tag)||[]){
          if(edge.rel!=='对应课文')continue;
          const other=ids.get(edge.to);
          if(other.title===row.title||other.id===row.id)continue;
          scores.set(other,(scores.get(other)||0)+weight);
        }
      }
      const ranked=[...scores].filter(([other,s])=>s>=30||(!window.Knowledge&&other.kind===row.kind))
        .map(([r,score])=>({r,score:score+(r.kind===row.kind?3:0)-Math.abs(r.grade-row.grade)}))
        .sort((a,b)=>b.score-a.score).slice(0,4).map(m=>m.r);
      relatedMap.set(row.id,ranked);
      for(const other of ranked)connect(row.id,other.id,'相关课文');
    }
  }
  refreshKnowledge();
  function search(q){
    const query=norm(q);
    if(!query)return [];
    const results=[];
    for(const row of rows){
      const entry=indices.get(row.id),title=norm(row.title);
      const rank=title===query?0:title.includes(query)?1:entry.direct.includes(query)?2:
        entry.full.includes(query)?3:entry.full.some(s=>s.includes(query))?4:5;
      if(rank<5)results.push({row,rank});
    }
    return results.sort((a,b)=>a.rank-b.rank).map(r=>r.row);
  }
  return {rows,nodes,links,kindNames,gradeName,search,neighbours,related,refreshKnowledge,
    book:(g,t)=>TEXTBOOKS.find(b=>b.grade===g&&b.term===t),
    byId:id=>ids.get(id)};
})();
