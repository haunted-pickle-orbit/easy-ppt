// Regression tests for events, design, dragging, and native document round trips.
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path'), fs=require('node:fs'),assert=require('node:assert/strict');
const out=process.argv[2]||require('node:os').tmpdir();
const root=path.resolve(__dirname,'..');
const file=pathToFileURL(path.join(root,'昊好读.html')).href;
async function main(){
  fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',chromiumSandbox:true,headless:true});
  try{
    const page=await browser.newPage({viewport:{width:1440,height:900},offline:true,acceptDownloads:true});
    page.setDefaultTimeout(6000);
    const errors=[];
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
    page.on('console',m=>{if(['warning','error'].includes(m.type()))errors.push(m.text().slice(0,160))});
    page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
    const shot=name=>page.screenshot({path:path.join(out,name+'.png'),fullPage:true});
    const click=(a,v)=>page.locator('[data-act="'+a+'"]'+(v!==undefined?'[data-v="'+v+'"]':'')).first().click();
    const select=(key,v)=>page.locator('[data-design="'+key+'"]').selectOption(v);
    const snapshot=()=>page.evaluate(()=>JSON.parse(JSON.stringify(S.slides.map(s=>({title:s.title,layout:s.layout,theme:s.theme,design:cleanDesign(s.design),extras:s.extras||[]})))));
    async function save(a,name){
      const [dl]=await Promise.all([page.waitForEvent('download'),click(a)]);
      const fn=path.join(out,name);
      await dl.saveAs(fn);return fn;
    }
    async function enter(){
      if(page.url()===file)await page.evaluate(()=>localStorage.removeItem('haodu.current.v1'));
      await page.goto(file);await page.waitForSelector('.grades');
    }
    await enter();await shot('start');
    await click('events');await shot('events');
    assert.equal(await page.locator('[data-act=event]').count(),9);
    for(const width of [390,1366]){
      await page.setViewportSize({width,height:768});
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
      if(width===390)await shot('mobile-activities');
    }
    await click('event','gala');
    await page.locator('[data-context=host]').fill('三年级一班');
    await page.locator('[data-context=excerpt]').fill('合唱《春天来了》\n诗歌朗诵《新年》\n器乐合奏');
    await shot('gala');await click('makeEvent');
    assert.ok((await page.locator('.pages').innerText()).includes('合奏'));
    await save('export','元旦晚会-示例.pptx');
    await click('page',1);await click('panel',1);
    await select('theme','snow');await click('layout','reading');
    await select('role','body');await select('font','楷体');
    const size=page.locator('[data-design=size]');
    await size.fill('26');await size.press('Enter');await page.locator('[data-design=size]').blur();
    await click('align','center');await click('bold');
    const before=(await snapshot())[1];
    assert.equal(before.theme,'snow');assert.equal(before.design.boxes.body.font,'楷体');assert.ok(Math.abs(before.design.boxes.body.size*.75-26)<.01);
    await click('clone');
    await select('theme','national');await click('extra');
    await page.locator('.designPanel textarea').fill('元旦快乐');
    const box=page.locator('#preview [data-object="extra0"]');
    const pos=await box.boundingBox();
    assert.ok(pos);
    await page.mouse.move(pos.x+40,pos.y+20);
    await page.mouse.down();await page.mouse.move(pos.x+130,pos.y+10,{steps:7});await page.mouse.up();
    await page.waitForTimeout(100);
    const moved=await box.boundingBox();assert.ok(moved.x-pos.x>80);
    const grip=await box.locator('.grip').boundingBox();
    await page.mouse.move(grip.x+5,grip.y+6);await page.mouse.down();
    await page.mouse.move(grip.x+62,grip.y+14,{steps:4});await page.mouse.up();
    await page.waitForTimeout(130);
    const resized=await box.boundingBox();
    assert.ok(resized.width-moved.width>38);
    await shot('design');
    const state=await snapshot();
    assert.equal(state.length,6);assert.equal(state[0].theme,'gala');assert.deepEqual(state[1],before);
    assert.equal(state[2].extras[0],'元旦快乐');assert.equal(state[2].theme,'national');
    const draft=await save('draft','版式测试.haodu');
    const ppt=await save('export','版式测试.pptx');
    for(const filename of [draft,ppt]){
      await enter();await page.locator('#upload').setInputFiles(filename);
      await page.waitForSelector('.thumb');
      assert.deepEqual(await snapshot(),state);
    }
    await enter();await click('events');await click('event','pledge');
    const test='这里是校方已核对的示例材料。'.repeat(8);
    await page.locator('[data-context=excerpt]').fill(test);await click('eventCount',4);await click('makeEvent');
    assert.equal(await page.evaluate(()=>S.slides.slice(1,-1).map(s=>s.body).join('')),test);
    const result=await page.evaluate(()=>{
      let rendered=0;const overflow=[];
      for(const e of Events.list)for(const count of [4,5,6]){
        const deck=Events.generate({eventId:e.id,count});
        for(const [i,s] of deck.entries())for(const layout of Object.keys(Design.layouts)){
          rendered++;
          if(buildScene({...s,layout},i,count).some(o=>o.overflow))overflow.push([e.id,i,layout]);
        }
      }
      return {rendered,overflow};
    });
    assert.equal(result.overflow.length,0);assert.deepEqual(errors,[]);
    console.log('PASS',result,'Offline event generation, drag, resize, copy, fonts, draft, PPTX round trips and full text checks.');
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
