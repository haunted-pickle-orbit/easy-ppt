const assert = require('node:assert/strict');

const root=require('node:path').resolve(__dirname,'..');
global.window=global;
require(root+'/data/textbooks.js');
require(root+'/src/lesson.js');
require(root+'/src/graph.js');
const themes=['indigo','bamboo','peach','lake','sunrise','ink'];
const len=s=>Array.from(s).length;
let decks=0;
const problems=new Set(), originals=new Set(), activities=new Set(), bodies=new Set();
function test(ctx) {
  const goals=Lesson.goals(ctx), theme=ctx.theme||Lesson.recommend(ctx);
  assert.ok(goals.length>=3 && goals.every(Boolean) && new Set(goals).size===goals.length);
  assert.ok(themes.includes(theme));
  const slides=Lesson.generate(ctx);
  decks++;
  assert.equal(slides.length,ctx.count);
  assert.equal(slides[0].title,ctx.title);
  assert.equal(slides[0].layout,'cover');
  assert.equal(slides.at(-1).layout,'end');
  assert.equal(slides.slice(1,-1).every(s=>s.layout==='activity'),true);
  assert.ok(slides[0].notes.includes(ctx.goal||goals[0]));
  assert.ok(slides[0].notes.includes(ctx.focus));
  if (ctx.excerpt) assert.ok(slides.some(s=>s.body.includes('春水托住一片小叶子')));
  for(const s of slides) {
    assert.ok(typeof s.body==='string' && s.title && s.subtitle && s.body && s.notes.includes('教学建议'));
    assert.equal(s.theme,theme);
    if(s.layout!=='cover' && len(s.title)>12) problems.add('长标题 '+s.title);
    if(len(s.subtitle)>20) problems.add('长问题 '+s.subtitle);
    if(s.body.split('\n').some(x=>len(x)>16) || s.body.split('\n').length>3) problems.add('长正文 '+s.body);
    if(s.body.includes('…') && !ctx.excerpt) problems.add('截断 '+s.body);
    if(/undefined|NaN|\[object |提示词|大模型|知识图谱/.test(JSON.stringify(s))) problems.add('异常 '+s.title);
    if(s.body.split('\n').some(x=>x.length<=2)) problems.add('孤行 '+s.body);
  }
  if(ctx.count===5 && !ctx.goal && !ctx.excerpt) {
    activities.add(slides.slice(1,-1).map(s=>s.body).join(' '));
    bodies.add(slides.slice(1,-1).map(s=>s.title).join(' '));
  }
}
for(const ctx of Graph.rows) {
  const d = Lesson.describe(ctx);
  if(d.matched) { originals.add(ctx.title); assert.ok(d.sourceUrl); }
  for(const count of [4,5,6]) {
    const c={...ctx,count};
    test(c);
    for(const goal of Lesson.goals(c)) test({...c,goal,theme:themes[(ctx.grade+count)%6]});
    test({...c,goal:'在句子中圈出动作',excerpt:'春水托住一片小叶子。'});
  }
}
for(const kind of Object.keys(Graph.kindNames)) for(const grade of [1,3,5]) {
  const c={title:'新课《无名》',kind,grade,focus:'新课可以怎样读？',count:6};
  test(c); assert.ok(!Lesson.describe(c).matched);
}
assert.equal(Lesson.describe({title:'秋天的'}).matched,false);
assert.equal(Lesson.describe({title:'《秋天》'}).matched,true);
assert.equal(Lesson.describe({title:'__proto__'}).matched,false);
assert.equal(Lesson.describe({title:'constructor'}).matched,false);
const e={grade:3,title:'荷花',focus:'荷叶的颜色怎样？',excerpt:'小狗在门外。荷叶的颜色浅绿。'};
assert.ok(Lesson.generate(e).some(x=>x.body.includes('荷叶的颜色浅绿')));
console.log('lessons',Graph.rows.length,'decks',decks,'original',originals.size,'bodies',activities.size,'headings',bodies.size,'problems',problems.size);
for(const issue of problems) console.log(issue);
assert.ok(!problems.size);
assert.equal(Lesson.describe({title:'曹冲称象',grade:6}).kind,'culture');
assert.equal(Lesson.describe({title:'曹冲称象',grade:2}).kind,'story');
assert.notDeepEqual(Lesson.goals({title:'绝句',grade:2}),Lesson.goals({title:'绝句',grade:3}));
assert.equal(Lesson.describe({title:'绝句',grade:6}).matched,false);
assert.equal(Lesson.generate({title:'秋天',grade:1,theme:'peach',count:4})[0].theme,'peach');
const long = {title:'新课',grade:6,goal:'甲'.repeat(44),focus:'乙'.repeat(42),excerpt:'丙'.repeat(5000),count:6};
const deck=Lesson.generate(long);
assert.ok(deck[0].notes.includes(long.goal) && deck[0].notes.includes(long.focus));
assert.ok(deck.some(s=>s.notes.includes(long.excerpt)));
assert.ok(deck.every(s=>s.body.split('\n').length<=3 && s.body.split('\n').every(x=>len(x)<=16)));
for(const ctx of Graph.rows){
  const copy = JSON.stringify(ctx);
  const goals = Lesson.goals(ctx);
  const decks=goals.map(goal=>Lesson.generate({...ctx,goal,count:4}));
  assert.notEqual(decks[0].at(-1).body,decks[1].at(-1).body);
  assert.notEqual(decks[1].at(-1).body,decks[2].at(-1).body);
  assert.equal(JSON.stringify(ctx),copy);
  assert.deepEqual(Lesson.generate({...ctx,goal:goals[0],count:4}),decks[0]);
}
console.log('Edition separation, long text, goal-dependent practice and repeatability passed');
