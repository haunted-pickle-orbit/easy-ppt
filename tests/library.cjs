// Exercise both independent libraries, their recommendation rules, and PPTX round-trip.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs');
const out=process.argv[2]||require('node:os').tmpdir();
const url=require('node:url').pathToFileURL(path.resolve(__dirname,'..','昊好读.html')).href;
async function main(){
  fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',chromiumSandbox:true,headless:true});
  try{
    const p=await browser.newPage({viewport:{width:1440,height:900},acceptDownloads:true,offline:true});
    const errors=[];
    p.setDefaultTimeout(8000);
    p.on('pageerror',e=>errors.push(e.message));
    p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
    p.on('dialog',d=>d.accept());
    const click=(a,v)=>p.locator('[data-act="'+a+'"]'+(v?'[data-v="'+v+'"]':'')).first().click();
    const photo=async (name,sel)=>{await p.evaluate(()=>document.fonts.ready);await (sel?p.locator(sel):p).screenshot({path:path.join(out,name+'.png')})};
    const pair=()=>p.evaluate(()=>[S.slides[S.index].theme,S.slides[S.index].design?.animal]);
    const lesson=async title=>{
      await click('search');await p.locator('#query').fill(title);
      await p.locator('#results [data-act="lesson"]').first().click();
    };
    const save=async name=>{
      const [dl]=await Promise.all([p.waitForEvent('download'),click('export')]);
      const file=path.join(out,name+'.pptx');await dl.saveAs(file);return file;
    };
    await p.goto(url);
    const result=await p.evaluate(()=>{
      const tests=['小马过河','表里的生物','小蝌蚪找妈妈','狐狸过河','森林里的狐狸','松鼠在草地上','池塘边的青蛙','田忌赛马','一匹出色的马','燕子','猫','一只窝囊的大老虎'];
      return tests.map(title=>[Lesson.recommend({title}),Library.selected({title})]);
    });
    assert.deepEqual(result,[['river','pony'],['watch','none'],['lake','tadpole'],['river','fox'],['forest','fox'],['meadow','squirrel'],['lake','frog'],['study','none'],['meadow','none'],['bamboo','swallow'],['paper','cat'],['campus','none']]);
    await lesson('小马过河');await photo('pony-pick');
    await click('animals');assert.equal(await p.locator('.animalTile').count(),19);
    await photo('animal-library');
    await click('chooseAnimal','squirrel');
    await click('environments');assert.equal(await p.locator('.library .swatch').count(),30);
    await photo('environment-library');await click('chooseEnv','forest');
    assert.deepEqual(await p.evaluate(()=>[S.ctx.theme,S.ctx.animal]),['forest','squirrel']);
    await click('resetPair');await click('next');await click('next');
    assert.deepEqual(await pair(),['river','pony']);
    await photo('pony-cover','#preview');await photo('pony-editor');
    await click('page','1');await photo('pony-inside','#preview');
    assert.equal(await p.locator('#preview [data-animal]').count(),3);
    await click('panel','1');
    await click('removePartner','ox');await click('partner');await click('addPartner','ox');
    assert.equal(await p.locator('#preview [data-animal]').count(),3);
    await save('小马过河-五页示例');
    await click('animals');await click('chooseAnimal','ox');
    await p.locator('[data-design="animalSize"]').selectOption('80');
    await p.locator('[data-design="animalSide"]').selectOption('right');
    await click('environments');await click('chooseEnv','meadow');
    assert.deepEqual(await pair(),['meadow','ox']);
    assert.deepEqual(await p.evaluate(()=>[S.slides[0].theme,S.slides[0].design.animal]),['river','pony']);
    await p.reload();await p.locator('#preview [data-animal="ox"]').waitFor();
    const get=()=>p.evaluate(()=>S.slides.map(s=>[s.theme,s.design?.animal,s.design?.animalSize,s.design?.animalSide,s.design?.partners]));
    const compare=await get();
    const changedFile=await save('组合回读测试');
    await p.locator('#upload').setInputFiles(changedFile);
    await p.waitForFunction(()=>S.ctx.title==='组合回读测试');
    assert.deepEqual(await get(),compare);
    assert.equal(await p.evaluate(()=>S.slides.filter(s=>s.media).length),0);
    await click('panel','1');await click('allPair');
    const same=await get();assert.ok(same.every(([t,k])=>t==='river'&&k==='pony'));
    await click('new');await lesson('表里的生物');await click('next');await click('next');
    assert.deepEqual(await pair(),['watch','none']);
    await photo('watch-cover','#preview');await photo('watch-editor');
    await save('表里的生物-五页示例');
    await click('page','1');await photo('watch-inside','#preview');
    await click('saveInfo');await click('forget');await p.waitForSelector('.grades');
    assert.equal(await p.evaluate(()=>localStorage.getItem('haodu.current.v1')),null);
    assert.deepEqual(errors,[]);
    console.log('PASS · 18 animals, 30 scenes, independent changes, restart, editable PPTX, forget');
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
