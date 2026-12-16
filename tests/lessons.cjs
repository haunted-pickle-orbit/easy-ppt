const assert = require('node:assert/strict');

const root=require('node:path').resolve(__dirname,'..');
global.window=global;
require(root+'/data/textbooks.js');
require(root+'/src/lesson.js');
require(root+'/src/graph.js');
const themes=['indigo','bamboo','peach','lake','sunrise','ink','autumn','snow','sea','festival',
  'gala','party','lion','moon','national','pledge','history','service','watch','river','meadow','paper','science','campus','forest','study','space','dusk','court','pond'];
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
    for(const goal of Lesson.goals(c)) test({...c,goal,theme:themes[(ctx.grade+count)%themes.length]});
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
const recommendations = {
  autumn:['秋天','秋天的雨','山行','铺满金色巴掌的水泥道','听听，秋的声音'],
  snow:['雪地里的小画家','雪孩子','江雪','白桦','雪梅','第一场雪','稚子弄冰'],
  sea:['海上日出','观潮','富饶的西沙群岛','浪花','海滨小城','海底世界','精卫填海','海的女儿'],
  festival:['元日','传统节日','腊八粥','北京的春节'],
  indigo:['枫桥夜泊','夜色'],dusk:['静夜思','小小的船','十五夜望月','山居秋暝'],
  bamboo:['春夏秋冬','日月潭'],
  ink:['清明','寒食'],
  lake:['小蝌蚪找妈妈','小青蛙'],pond:['小池','荷花'],
  sunrise:['乡下人家','田家四季歌'],
  peach:['开满鲜花的小路','找春天'],
  watch:['表里的生物'],river:['小马过河','小公鸡和小鸭子','小虾','鹿角和鹿腿'],
  meadow:['草原','花牛歌','金色的草地','牧场之国'],
  science:['飞向蓝天的恐龙','琥珀','昆虫备忘录'],space:['宇宙生命之谜','太空生活趣事多'],
  paper:['天地人','宝葫芦的秘密（节选）','桂花雨','匆匆'],
  forest:['猎人海力布','树和喜鹊'],study:['田忌赛马','自相矛盾'],court:['司马光','学弈'],
  campus:['大青树下的小学','操场上'],
  national:['开国大典'],history:['七律·长征'],service:['雷锋叔叔，你在哪里']
};
for(const [theme,titles] of Object.entries(recommendations)) for(const title of titles){
  const matches=Graph.rows.filter(row=>row.title===title);
  assert.ok(matches.length,'课文未收录 '+title);
  for(const row of matches){
    assert.equal(Lesson.recommend(row),theme,title);
    assert.equal(Lesson.describe(row).theme,theme,title);
    assert.ok(Lesson.generate(row).every(s=>s.theme===theme),title);
    assert.ok(Graph.neighbours(row.id).some(n=>n.type==='风格'&&n.label===theme),title);
  }
}
for(const theme of themes) for(const count of [4,5,6]){
  const ctx={title:'秋天',grade:1,theme,count};
  assert.ok(Lesson.generate(ctx).every(s=>s.theme===theme),'手选风格 '+theme);
}
assert.deepEqual(new Set(Graph.rows.map(r=>Lesson.recommend(r))),new Set(Object.keys(recommendations)));
for(const ctx of Graph.rows){
  assert.ok(Lesson.reason(ctx).length>0);
  assert.equal(Lesson.recommend(ctx)==='watch',ctx.title==='表里的生物');
  assert.notEqual(Lesson.reason(ctx),'用素笺衬托文字，让学生从课文中想象场景。',ctx.title);
}
for(const kind of ['story','life','literacy','culture'])assert.equal(Lesson.recommend({title:'一个新故事',kind}),'paper');
for(const ctx of Graph.rows.filter(r=>r.title==='表里的生物')){
  const deck=Lesson.generate({...ctx,count:4});
  assert.ok(Lesson.describe(ctx).matched);
  assert.ok(deck.some(s=>s.body.includes('齿轮')&&s.body.includes('小蝎子')));
}
assert.equal(Lesson.recommend({title:'《表里的生物》'}),'watch');
assert.equal(Lesson.recommend({title:'《一匹出色的马》'}),'meadow');
for(const [title,t] of [['《秋日的枫林》','autumn'],['冬日松林','snow'],['海边的清晨','sea'],['元宵灯会','festival']]){
  assert.equal(Lesson.recommend({title,kind:'life'}),t);
}
assert.ok(Lesson.generate({title:'海上日出',theme:'invalid'}).every(s=>s.theme==='sea'));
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
