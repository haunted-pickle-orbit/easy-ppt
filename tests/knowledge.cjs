// node tests/knowledge.cjs     加 --browser 可在无网络的 Edge 中检查本机编辑、重载和恢复
const assert=require('node:assert/strict');
const path=require('node:path'), fs=require('node:fs');
const root=path.resolve(__dirname,'..');
const scripts=['data/textbooks.js','src/lesson.js','src/tasks.js','src/knowledge.js','src/graph.js'];
const cache=new Map();
global.window=global;
global.localStorage={getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k)};
scripts.forEach(f=>require(path.join(root,f)));
const rows=Graph.rows;
const lesson=(t,g)=>rows.find(r=>r.title===t&&(!g||r.grade===g));
const nodeTypes=r=>new Set(Graph.neighbours(r.id).map(v=>v.type));
const sample=lesson('荷花'),profile=Knowledge.profile;
assert.deepEqual(Knowledge.problems,[]);
assert.equal(rows.length,366);
assert.equal(TEXTBOOKS.length,12);
const practice=new Set();
let authors=0,words=0,cases=0;
for(const r of rows){
  const p=profile(r);
  assert.ok(p&&p.points.length&&p.abilities.length&&p.priority&&p.difficulty,r.title);
  assert.equal(p.edition,r.edition);
  assert.ok(p.sources.some(s=>s.field==='catalog'&&s.url===r.source));
  assert.ok(p.sources.some(s=>new URL(s.url).hostname==='www.pep.com.cn'));
  assert.ok(p.sources.every(s=>new URL(s.url).protocol==='https:'&&s.label));
  assert.equal(Boolean(p.author),p.sources.some(s=>s.field==='author'));
  assert.equal(Boolean(p.words),p.sources.some(s=>s.field==='words'));
  const types=nodeTypes(r);
  for(const t of ['来源','目标','教学重点','教学难点','知识点'])assert.ok(types.has(t),r.title+' '+t);
  assert.ok(Graph.neighbours(r.id).some(v=>v.rel==='相关课文'&&v.type==='课文'));
  assert.equal(types.has('作者'),Boolean(p.author));
  assert.equal(types.has('生字词'),Boolean(p.words));
  const html=Knowledge.markup(r);
  assert.ok(html.includes(r.edition)&&html.includes('查看来源'));
  if(p.author)authors++; else assert.match(html,/未核实/);
  if(p.words)words++; else assert.match(html,/未核实/);
  assert.ok(Graph.related(r).length>0);
  for(const x of Graph.related(r)){
    assert.notEqual(x.title,r.title);
    assert.ok(profile(x).abilities.some(t=>p.abilities.includes(t)));
  }
  const a=TaskBank.list(r).find(t=>t.id.endsWith('-practice'));
  assert.ok(a,r.title);
  assert.equal(a.subtitle,r.focus);
  assert.equal(a.body,p.priority+'\n'+p.difficulty);
  assert.ok(a.title.length<=12&&a.subtitle.length<=20&&a.body.split('\n').every(l=>l.length<=16));
  practice.add(a.body);
  for(const count of [4,5,6]){
    const ctx={...r,count,excerpt:'试讲时教师自行提供的课堂材料。'};
    const slides=TaskBank.apply(ctx,Lesson.generate(ctx),a.id);
    assert.equal(slides.length,count);
    assert.ok(slides.some(s=>s.body===a.body),r.title);
    assert.ok(slides.some(s=>s.notes.includes(ctx.excerpt)),r.title);
    cases++;
  }
}
assert.equal(practice.size,rows.length);
assert.equal(authors,102);
assert.equal(words,156);
assert.equal(profile({...sample,edition:'未知版本'}),null);
assert.equal(profile({...sample,grade:6}),null);
assert.equal(profile({title:'荷花'}),null);
assert.equal(profile(sample).author,'叶圣陶');
assert.equal(profile(lesson('小马过河')).author,'彭文席');
assert.equal(profile(lesson('表里的生物')).author,'冯至');
assert.equal(profile(lesson('静夜思')).author,'李白');
assert.equal(Lesson.recommend(sample),'pond');
assert.equal(Lesson.recommend(lesson('静夜思')),'dusk');
assert.equal(Graph.search('荷花')[0].title,'荷花');
assert.ok(Graph.search('叶圣陶').includes(sample));
assert.ok(Graph.search('借景抒情').includes(lesson('静夜思')));
assert.ok(Graph.search('蓬').includes(sample));
assert.ok(Graph.search('三年级下册第一单元荷花').includes(sample));
const two=lesson('绝句',2),three=lesson('绝句',3);
assert.notEqual(profile(two).priority,profile(three).priority);
const old=profile(two);
Knowledge.save(two,{author:'测试署名<script>',words:'测试词语、试写',point:'口头表达',sourceNote:'班用书 1 页'});
assert.ok(Graph.search('测试署名').includes(two));
assert.match(Knowledge.markup(two),/测试署名&lt;script&gt;/);
assert.equal(profile(three).author,'杜甫');
assert.ok(Graph.neighbours(two.id).some(n=>n.type==='作者'&&n.label==='测试署名<script>'));
assert.throws(()=>Knowledge.save(two,{priority:'空'.repeat(81)}));
Knowledge.reset(two);
assert.deepEqual(profile(two),old);
assert.ok(!Graph.search('测试署名').length);
assert.equal(cache.size,0);
global.localStorage.setItem=()=>{throw Error('quota')};
assert.throws(()=>Knowledge.save(two,{author:'保存失败'}),/本机未能保存/);
assert.deepEqual(profile(two),old);
console.log({lessons:rows.length,authors,words,activities:practice.size,applications:cases,nodes:Graph.nodes.size});

async function browserTest(){
  const out=path.resolve(process.argv[3]||path.join(require('node:os').tmpdir(),'haodu-knowledge'));
  fs.mkdirSync(out,{recursive:true});
  const browser=await require('playwright').chromium.launch({channel:'msedge',headless:true,chromiumSandbox:true});
  try{
    const page=await browser.newPage({offline:true,viewport:{width:1200,height:900}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('dialog',d=>d.accept());
    page.on('request',r=>{if(/^https?:/i.test(r.url()))errors.push(r.url())});
    const html=path.join(out,'knowledge.html');
    fs.writeFileSync(html,'<!doctype html><meta charset="utf-8"><style>'+fs.readFileSync(path.join(root,'src/style.css'),'utf8')+
      '</style><dialog id="modal"></dialog>'+scripts.map(f=>'<script>'+fs.readFileSync(path.join(root,f),'utf8')+'</script>').join('')+
      '<script>const r=Graph.search("荷花")[0]; const modal=document.getElementById("modal");modal.innerHTML=Knowledge.markup(r); modal.showModal()</script>');
    await page.goto(require('node:url').pathToFileURL(html).href);
    const click=key=>page.locator('[data-knowledge-action="'+key+'"]').click();
    const modal=page.locator('#modal');
    await modal.screenshot({path:path.join(out,'knowledge.png')});
    await click('edit');
    await page.locator('[data-knowledge-field=author]').fill('演示署名');
    await page.locator('[data-knowledge-field=words]').fill('课堂用词、试读');
    await click('save');
    await page.reload();
    assert.match(await modal.innerText(),/演示署名/);
    assert.equal(await page.evaluate(()=>Graph.search('课堂用词')[0].title),'荷花');
    await click('edit');await click('reset');await page.reload();
    assert.match(await modal.innerText(),/叶圣陶/);
    assert.doesNotMatch(await modal.innerText(),/演示署名/);
    assert.deepEqual(errors,[]);
    console.log('Edge offline knowledge editor passed');
  }finally{await browser.close()}
}
if(process.argv[2]==='--browser')browserTest().catch(e=>{console.error(e);process.exitCode=1});
