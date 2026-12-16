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
    book.units.forEach((unit,j)=>{
      const u=add(b+':'+j,unit.name,'单元',b,'包含');
      unit.lessons.forEach((item,k)=>{
        const id=add(u+':'+k,item.title,'课文',u,'学习');
        const row={...item,grade,term,edition,source,unit:unit.name,unitIndex:j,id};
        rows.push(row);
        add('k:'+item.kind,kindNames[item.kind]||'课文阅读','类型',id,'归类');
        if(item.focus)add(id+':focus',item.focus,'引导问题',id,'提问');
        for (const goal of Lesson.goals(row)) add('goal:'+goal,goal,'目标',id,'练习');
        add('theme:'+Lesson.recommend(row), Lesson.recommend(row),'风格',id,'推荐');
        for(const key of window.Library?.matches(row)||[])add('figure:'+key,Library.names[key],Subjects.group(key),id,'相关插画');
      });
    });
  }
  const neighbours = id=>(links.get(id)||[]).map(e=>({...nodes.get(e.to),rel:e.rel}));
  const related = row=>{
    const seen = new Set(neighbours(row.id).filter(n=>n.type==='目标').map(n=>n.id));
    return rows.filter(r=>r.kind===row.kind && r.id!==row.id && r.title!==row.title)
      .map(r=>({r,score:neighbours(r.id).filter(n=>seen.has(n.id)).length*2+(r.grade===row.grade?1:0)}))
      .sort((a,b)=>b.score-a.score).slice(0,4).map(v=>v.r);
  };
  function search(q){
    const query=norm(q);
    if(!query)return [];
    return rows.filter(r=>norm([r.title,r.group,gradeName(r.grade),r.term+'册',r.unit].join(' ')).includes(query)
       ||norm(gradeName(r.grade)+r.term+'册'+r.unit+r.title).includes(query))
      .sort((a,b)=>Number(norm(b.title)===query)-Number(norm(a.title)===query));
  }
  return {rows,nodes,links,kindNames,gradeName,search,neighbours,related,
    book:(g,t)=>TEXTBOOKS.find(b=>b.grade===g&&b.term===t),
    byId:id=>rows.find(r=>r.id===id)};
})();
