// node tests/shelf.cjs [output-folder]   (run on the freshly built 昊好读.html)
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const out=path.resolve(process.argv[2]||path.join(require('node:os').tmpdir(),'haodu-shelf'));
const url=require('node:url').pathToFileURL(path.resolve(__dirname,'..','昊好读.html')).href;

async function main(){
  fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true,chromiumSandbox:true});
  try {
    const p=await browser.newPage({viewport:{width:1440,height:900},offline:true,acceptDownloads:true});
    const errors=[];
    p.setDefaultTimeout(12000);
    p.on('dialog',d=>d.accept());
    p.on('pageerror',e=>errors.push(e.message));
    p.on('request',r=>{if(/^https?:/i.test(r.url()))errors.push(r.url());});
    const button=(a,v)=>p.locator('[data-act="'+a+'"]'+(v===undefined?'':'[data-v="'+v+'"]')).first();
    const click=(a,v)=>button(a,v).click();
    const modal=p.locator('#modal');
    const preview=p.locator('#preview');
    const photo=async(name,target=preview)=>{
      await p.evaluate(()=>document.fonts.ready);
      await target.screenshot({path:path.join(out,name+'.png'),animations:'disabled'});
    };
    async function generate(title){
      await p.waitForFunction(t=>S.step===4 && S.ctx.title===t,title);
      await click('next');
      await p.waitForFunction(()=>S.step===5);
      await click('next');
      await preview.waitFor();
      assert.deepEqual(await p.evaluate(()=>[S.step,S.index,S.slides[0].title]),[6,0,title]);
    }
    async function expectFigure(key){
      assert.equal(await p.evaluate(()=>S.slides[0].design?.animal),key,'封面主体 '+key);
      const image=preview.locator('[data-animal="'+key+'"]').first();
      await image.waitFor({state:'visible'});
      // 等到背景图实际可解码，防止只检查占位框而错过丢失的图片数据。
      assert.ok(await image.evaluate(async el=>{
        const bg=getComputedStyle(el).backgroundImage;
        const src=bg.match(/^url\(["']?(.+?)["']?\)$/)?.[1];
        if(!src) return false;
        const img=new Image();
        img.src=src;
        await img.decode();
        return img.naturalWidth>0 && img.naturalHeight>0;
      }),'无法显示主体图 '+key);
    }
    await p.goto(url);
    await click('shelf');
    await modal.waitFor({state:'visible'});
    for(const tab of ['植物','日月天气','人物']){
      await click('shelfTab',tab);await photo('shelf-'+tab,modal);
      assert.equal(await modal.locator('[data-act="shelfAsset"]').count(),tab==='植物'?18:tab==='人物'?9:7);
    }
    await click('shelfTab','文言文');
    const row=modal.locator('[data-act="shelfLesson"]').filter({hasText:'两小儿辩日'}).first();
    await row.waitFor();
    await photo('shelf-classics',modal);
    await row.click();
    const choice=modal.locator('[data-act="useTask"]').filter({hasText:'释义'}).first();
    const taskTitle=(await choice.locator('strong').first().innerText()).trim();
    assert.ok(taskTitle,'释义任务没有标题');
    await photo('shelf-definitions',modal);
    await choice.click();
    await generate('两小儿辩日');
    const index=await p.evaluate(t=>S.slides.findIndex(s=>s.title===t),taskTitle);
    assert.ok(index>0,'选定的释义任务未出现在课件里 '+taskTitle);
    await expectFigure('sun');
    await photo('shelf-debate-sun');
    const [sample]=await Promise.all([p.waitForEvent('download'),click('export')]);
    await sample.saveAs(path.join(out,'两小儿辩日-五页示例.pptx'));
    await click('page',String(index));
    assert.ok((await preview.innerText()).includes(taskTitle));
    await photo('shelf-debate-task');

    const cases=[['荷花','whiteLotus'],['静夜思','fullMoon'],['小小的船','crescent'],
      ['竹石','bambooPlant'],['太阳','sun'],['司马光','pupil']];
    for(const [title,figure] of cases){
      await click('new');
      await click('search');
      await p.locator('#query').fill(title);
      await p.locator('#results [data-act="lesson"]').first().click();
      await generate(title);
      await expectFigure(figure);
      await photo('shelf-'+figure+'-'+title);
      if(title==='静夜思'){
        const [sample]=await Promise.all([p.waitForEvent('download'),click('export')]);
        await sample.saveAs(path.join(out,'静夜思-五页示例.pptx'));
      }
    }

    await click('panel','1');
    await click('animals');
    await click('figureTab','人物');
    await button('chooseAnimal','teacher').waitFor({state:'visible'});
    await photo('shelf-people',modal);
    await click('chooseAnimal','teacher');
    await expectFigure('teacher');
    const figures=()=>p.evaluate(()=>S.slides.map(s=>[s.title,s.theme,s.design?.animal]));
    const before=await figures();
    const name='shelf-teacher-roundtrip';
    const file=path.join(out,name+'.pptx');
    const [dl]=await Promise.all([p.waitForEvent('download'),click('export')]);
    await dl.saveAs(file);
    assert.ok(fs.statSync(file).size>0);
    await p.locator('#upload').setInputFiles(file);
    // 使用与课名不同的文件名，等待异步导入完成后再核验。
    await p.waitForFunction(n=>S.ctx.title===n && S.step===6,name);
    assert.deepEqual(await figures(),before);
    await expectFigure('teacher');
    await photo('shelf-teacher-imported');
    assert.deepEqual(errors,[]);
    console.log('PASS · offline shelf, selected task, sun, six covers, teacher PPTX round-trip', {taskTitle,out});
  }finally{
    await browser.close();
  }
}
main().catch(err=>{console.error(err);process.exitCode=1;});
