const assert=require('node:assert/strict');
global.window=global;
require('../src/events.js');
const {list,generate,fits}=Events;
const ids=['gala','party','festival','lion','moon','national','pledge','history','service'];
const themes=[...ids,'bamboo','sunrise','indigo','peach','lake','ink','autumn','snow','sea','river','meadow','forest','campus','paper','science','study','watch','space','dusk','court','pond'];
assert.deepEqual(list.map(event=>event.id),ids);
const length=s=>Array.from(s).length;
let checks=0;
function verify(ctx) {
  const input={...ctx};
  const slides=generate(ctx);
  assert.deepEqual(ctx,input);
  assert.deepEqual(slides,generate(ctx));
  assert.equal(slides.length,ctx.count);
  assert.equal(slides[0].layout,'cover');
  assert.equal(slides.at(-1).layout,'end');
  assert.ok(slides.slice(1,-1).every(s=>s.layout==='activity'));
  if(ctx.title) assert.equal(slides[0].title,ctx.title);
  if(ctx.host) assert.equal(slides[0].body,ctx.host);
  for(const s of slides) {
    assert.equal(s.theme,ctx.theme||ctx.eventId);
    for(const key of ['title','subtitle','body','notes']) assert.ok(typeof s[key]==='string' && s[key].trim(),key);
    assert.ok(s.notes.includes('教师提示'));
    if(!ctx.title) assert.ok(length(s.title)<=12,s.title);
    assert.ok(length(s.subtitle)<=20,s.subtitle);
    if(!ctx.excerpt && !ctx.host) {
      assert.ok(s.body.split('\n').length<=3);
      assert.ok(s.body.split('\n').every(row=>length(row)<=16),s.body);
    }
    assert.ok(!/undefined|\[object Object\]|NaN/.test(JSON.stringify(s)));
  }
  checks++;
  return slides;
}
for(const e of list) {
  assert.ok(e.title && e.hint && e.category);
  assert.equal(e.id,e.theme);
  for(const count of [4,5,6]) {
    const ctx={eventId:e.id,count};
    assert.equal(fits(ctx),true);
    const defaults=verify(ctx);
    assert.equal(defaults[0].title,e.title);
    assert.ok(!/我宣誓|全体起立|全体跟读|必须宣誓|[0-9]{4}年/.test(JSON.stringify(defaults)));
    for(const theme of themes) {
      const sample='第一段　保留两个空格  \r\n第二段，标点不变！';
      const custom=verify({...ctx,title:'自定活动名称',host:'班级署名',theme,excerpt:sample});
      assert.ok(custom.some(s=>s.body===sample));
      assert.ok(custom.some(s=>s.notes.endsWith(sample)));
    }
    const large='很长的原稿。'.repeat(250);
    assert.equal(fits({...ctx,excerpt:large}),false);
    const deck=verify({...ctx,excerpt:large});
    assert.ok(deck.some(s=>s.notes.endsWith(large)));
    assert.ok(deck.some(s=>s.subtitle.includes('完整原稿')));
    assert.ok(!deck.some(s=>s.body.includes('很长的原稿')));
    defaults[0].title='测试修改';
    defaults[1].body='测试修改';
    assert.ok(!JSON.stringify(generate(ctx)).includes('测试修改'));
  }
}
// 分页后逐字符还原整个输入，包括空格、标点、换行和代理对。
for(const [count,excerpt] of [[4,'甲'.repeat(64)+'，'+'乙'.repeat(95)],[5,'🔶甲乙丙'.repeat(53)],[6,'  一段话。\r\n'.repeat(16)]]){
  const ctx={eventId:'pledge',count,excerpt};
  assert.equal(fits(ctx),true);
  const slides=verify(ctx);
  const shown=slides.filter(s=>s.title.startsWith('宣誓原文'));
  assert.ok(shown.length>1);
  assert.equal(shown.map(s=>s.body).join(''),excerpt);
  assert.ok(shown.some(s=>s.notes.endsWith(excerpt)));
}
for(const count of [4,5,6]){
  const ctx={eventId:'pledge',count};
  const allowed=80*(count-2);
  assert.equal(fits({...ctx,excerpt:'字'.repeat(allowed)}),true);
  assert.equal(fits({...ctx,excerpt:'字'.repeat(allowed+1)}),false);
  assert.ok(generate(ctx).some(s=>s.body.includes('可以') || s.subtitle.includes('选择')));
}
assert.ok(generate({eventId:'pledge',theme:'constructor'}).every(s=>s.theme==='pledge'));
assert.equal(generate({eventId:'__proto__'})[0].title,list[0].title);
assert.equal(generate({eventId:'gala',count:120}).length,5);
assert.equal(fits({excerpt:'   \n '}),true);
console.log('Events tests passed:',list.length,'templates,',themes.length,'themes,',checks,'generated decks');
