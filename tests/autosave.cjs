// Run against the actual offline build. A disposable profile is reused across
// browser processes. Do not stub storage or call any autosave entry point here.
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const {pathToFileURL}=require('node:url');
const {createHash}=require('node:crypto');

const url=pathToFileURL(path.resolve(__dirname,'..','昊好读.html')).href;
const title='小马过河';
const body='老牛和松鼠的说法为什么不一样？\n找出它们各自的理由。';
const latest='换个角度再想一想。小马最后怎样做了？';
const extra='先听，再说';
const notes='提醒学生结合课文说明理由。';

// One second of deterministic PCM, supplied only as bytes, never as a file path.
function sample(){
  const wave=Buffer.alloc(44+16000);
  wave.write('RIFF');wave.write('WAVEfmt ',8);wave.write('data',36);
  for(const [k,v] of [[4,wave.length-8],[16,16],[24,8000],[28,16000],[40,16000]])wave.writeUInt32LE(v,k);
  for(const [k,v] of [[20,1],[22,1],[32,2],[34,16]])wave.writeUInt16LE(v,k);
  for(let i=0;i<8000;i++)wave.writeInt16LE(Math.round(1600*Math.sin(i*2*Math.PI*440/8000)),44+2*i);
  return wave;
}
const audio=sample();
const digest=createHash('sha256').update(audio).digest('hex');
const click=(page,action,value)=>page.locator('[data-act="'+action+'"]'+(value===undefined?'':'[data-v="'+value+'"]')).first().click();
const saved=page=>page.locator('[data-save-state="saved"]').first().waitFor({state:'attached',timeout:15000});
const edit=(page,key,value)=>page.locator('[data-edit="'+key+'"]').fill(value);
const choose=(page,key,value)=>page.locator('[data-design="'+key+'"]').selectOption(value);

async function verifyDeck(page,expectedBody){
  await page.locator('#preview audio').waitFor();
  assert.equal(await page.locator('.thumb').count(),5);
  assert.equal(await page.locator('.thumb.current').getAttribute('data-page'),'2');
  assert.equal(await page.locator('.studio h1').innerText(),title);
  assert.equal(await page.locator('#preview [data-object="extra0"]').innerText(),extra);
  assert.equal(await page.locator('#preview [data-object="body"]').evaluate(el=>el.textContent.replace(/\s/g,'')),
    expectedBody.replace(/\s/g,''));
  const state=await page.evaluate(async()=>{
    const s=S.slides[S.index],m=s.media;
    const hash=await crypto.subtle.digest('SHA-256',await m.file.arrayBuffer());
    return {
      step:S.step, index:S.index, course:S.ctx.title, original:S.original?.title,
      body:s.body, notes:s.notes, extras:s.extras, theme:s.theme, layout:s.layout,
      font:s.design.boxes.body.font, align:s.design.boxes.body.align,
      media:[m.name,m.position,m.type], mediaCount:S.slides.filter(s=>s.media).length,
      hash:Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('')
    };
  });
  assert.deepEqual(state,{
    step:6,index:2,course:title,original:title,body:expectedBody,notes,extras:[extra],
    theme:'snow',layout:'reading',font:'宋体',align:'center',
    media:['小马朗读.wav','left','audio'],mediaCount:1,hash:digest
  });
  await page.waitForFunction(()=>{
    const a=document.querySelector('#preview audio');
    return a && !a.error && a.readyState>=1 && Math.abs(a.duration-1)<.01;
  });
}

async function main(){
  const tmp=fs.realpathSync(os.tmpdir());
  const profile=fs.mkdtempSync(path.join(tmp,'haodu-autosave-'));
  const errors=[];
  async function visit(test){
    const context=await chromium.launchPersistentContext(profile,{
      channel:process.env.BROWSER_CHANNEL||'msedge',chromiumSandbox:true,headless:true,
      viewport:{width:1440,height:960},offline:true,acceptDownloads:false
    });
    try{
      const page=context.pages()[0]||await context.newPage();
      page.setDefaultTimeout(10000);
      page.on('pageerror',e=>errors.push(e.message));
      page.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())});
      page.on('download',()=>errors.push('自动保存不应下载文件'));
      page.on('dialog',async d=>{
        if(d.type()==='beforeunload'||(d.type()==='confirm'&&d.message().includes('返回选课页')))await d.accept();
        else{errors.push(d.message());await d.dismiss()}
      });
      await page.goto(url);
      await test(page);
      assert.deepEqual(errors,[]);
    }finally{
      await context.close(); // persistent context owns this browser process
    }
  }
  try{
    await visit(async page=>{
      await click(page,'search');
      await page.locator('#query').fill(title);
      await page.locator('#results [data-act="lesson"]').filter({hasText:title}).first().click();
      await click(page,'next');await click(page,'count',5);await click(page,'next');
      await click(page,'page',1);
      await edit(page,'body',body);await edit(page,'notes',notes);
      await click(page,'position','left');
      await page.locator('#addmedia').setInputFiles({name:'小马朗读.wav',mimeType:'audio/wav',buffer:audio});
      await page.locator('#preview audio').waitFor();
      await click(page,'panel',1);await choose(page,'theme','snow');
      await click(page,'layout','reading');await choose(page,'role','body');
      await choose(page,'font','宋体');await click(page,'align','center');
      await click(page,'extra');await edit(page,'extra0',extra);
      await click(page,'panel',0);
      await click(page,'later'); // move the edited page and its media as one unit
      await verifyDeck(page,body);
      await saved(page);
    });
    await visit(async page=>{
      await verifyDeck(page,body);
      console.log('PASS · 重启浏览器，恢复第 3 页、文字、设计和完整音频');
      await click(page,'panel',0);
      await edit(page,'body','还未写完');
      await edit(page,'body',latest);
      await page.reload(); // no delay or explicit save between input and refresh
      await verifyDeck(page,latest);
      await saved(page);
      console.log('PASS · 连续输入后立即刷新，无文字回退');
      await click(page,'new');await click(page,'grade',3);await click(page,'term','下');
      await click(page,'unit',0);
      await page.locator('[data-act="lesson"]').filter({hasText:'荷花'}).first().click();
      await page.locator('#ownGoal').fill('用自己的话描述荷花的样子');
      await click(page,'theme','ink');
      await saved(page);
    });
    await visit(async page=>{
      await page.locator('#ownGoal').waitFor();
      assert.equal(await page.locator('#ownGoal').inputValue(),'用自己的话描述荷花的样子');
      assert.equal(await page.locator('.swatch.chosen').getAttribute('data-v'),'ink');
      assert.deepEqual(await page.evaluate(()=>[S.step,S.ctx.grade,S.ctx.term,S.ctx.unitIndex,S.ctx.title]),[4,3,'下',0,'荷花']);
      await click(page,'resume');
      await verifyDeck(page,latest);
      console.log('PASS · 选课进度和此前编辑的课件独立恢复');
    });
  }finally{
    // Restrict cleanup strictly to the freshly created child of the OS temp folder.
    assert.equal(path.dirname(fs.realpathSync(profile)),tmp);
    assert.match(path.basename(profile),/^haodu-autosave-[\w-]+$/);
    fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:250});
  }
}
main().catch(error=>{console.error(error);process.exitCode=1});
