const assert=require('node:assert/strict');
global.window=global;
require('../data/textbooks.js');
require('../src/lesson.js');
require('../src/graph.js');
require('../src/tasks.js');
const {list,genre,apply}=TaskBank;
const len=s=>Array.from(s).length;
const classes={}, classical=new Set();
let count=0,checks=0;
for (const ctx of Graph.rows) {
  const tasks=list(ctx),type=genre(ctx);
  classes[type]=(classes[type]||0)+1;
  count+=tasks.length;
  assert.ok(tasks.length>=3,ctx.title);
  assert.equal(tasks.length,new Set(tasks.map(t=>t.id)).size);
  assert.ok(tasks.some(t=>t.subtitle===ctx.focus),ctx.title);
  assert.deepEqual(tasks,list({...ctx,goal:'我的改写',excerpt:'课堂材料',count:4,taskId:'abc'}));
  if(type==='文言文'){
    classical.add(ctx.title);
    assert.deepEqual(tasks.slice(0,4).map(t=>t.category),['朗读','释义','证据','复述']);
  }
  for(const t of tasks) {
    assert.ok(t.id && t.category && t.title && t.subtitle && t.body && t.notes);
    assert.ok(len(t.title)<=12 && len(t.subtitle)<=20,t.title);
    assert.ok(t.body.split('\n').length<=3 && t.body.split('\n').every(x=>len(x)<=16));
  }
  for(const n of [4,5,6]){
    const c={...ctx,count:n,excerpt:'一段老师自己输入的材料。'};
    const pages=Lesson.generate(c).map((s,i)=>({...s,design:{rank:i}}));
    const orig=JSON.stringify(pages);
    const auto=apply(c,pages,'');
    if(type==='文言文') assert.ok(auto.some(s=>s.title===tasks[2].title));
    else assert.deepEqual(auto,pages);
    assert.deepEqual(apply(c,pages,'missing'),pages);
    for(const t of tasks) {
      const edited=apply(c,pages,t.id);
      assert.equal(edited.length,n);
      assert.deepEqual(edited[0],pages[0]);
      assert.deepEqual(edited.at(-1),pages.at(-1));
      assert.ok(edited.some(s=>s.title===t.title&&s.body===t.body&&s.subtitle===t.subtitle));
      assert.equal(edited.filter((s,i)=>s!==pages[i]).length,1);
      edited.forEach((s,i)=>{
        if(pages[i].title==='老师补充的材料') assert.deepEqual(s,pages[i]);
        assert.deepEqual(s.design,pages[i].design);
        assert.equal(s.theme,pages[i].theme);
        assert.equal(s.layout,pages[i].layout);
      });
      checks++;
    }
    assert.equal(JSON.stringify(pages),orig);
  }
}
for(const title of ['司马光','精卫填海','守株待兔','王戎不取道旁李','囊萤夜读','铁杵成针','古人谈读书','杨氏之子','自相矛盾','曹冲称象','学弈','两小儿辩日']) assert.ok(classical.has(title));
assert.equal(genre({title:'曹冲称象',grade:2}),'现代文');
assert.equal(genre({title:'曹冲称象',grade:6}),'文言文');
assert.equal(genre({title:'静夜思'}),'古诗词');
assert.equal(genre({title:'《望天门山》'}),'古诗词');
assert.equal(genre({title:'花的学校'}),'现代诗');
assert.equal(genre({title:'a o e'}),'识字与拼音');
assert.equal(genre({title:'亡羊补牢'}),'现代文');
assert.equal(list({title:'测试',eventId:'party'}).length,0);
for(const title of ['荷花','表里的生物','小马过河','太阳']) assert.ok(list({title}).length>=6);
console.log({classes,lessons:Graph.rows.length,classical:classical.size,tasks:count,applications:checks});
