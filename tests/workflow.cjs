// 用 Playwright 与本机 Edge 检查单文件课件。截图只写到命令行指定的输出目录。
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const out=process.argv[2];
const filename=path.resolve(__dirname,'..','昊好读.html');
async function main(){
 const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',chromiumSandbox:true,headless:true});
 try{
  const page=await b.newPage({viewport:{width:1586,height:992},offline:true});
  const errors=[],network=[];
  page.setDefaultTimeout(5000);
  page.on('pageerror',e=>{errors.push(e.message);console.error('ERROR',e.message)});
  page.on('console',m=>{if(['warning','error'].includes(m.type()))errors.push(m.text().slice(0,200))});
  page.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())});
  await page.goto(pathToFileURL(filename).href);
  const shot=async name=>{if(out){fs.mkdirSync(out,{recursive:true});await page.screenshot({path:path.join(out,name+'.png'),fullPage:true})}};
  const click=(action,value)=>page.locator('[data-act="'+action+'"]'+(value!=null?'[data-v="'+value+'"]':'')).first().click();
  const size=async(width,height)=>{await page.setViewportSize({width,height}); await page.waitForTimeout(120); const d=await page.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.scrollHeight]);console.log('View',width,height,'content',d);assert.ok(d[0]<=width+1)};
  console.log('Title:',await page.title(),await page.locator('h1').innerText());
  assert.match(await page.title(),/昊好读/);
  await shot('home');
  await size(390,844);await shot('phone');
  await size(1366,768);await shot('laptop');
  await click('grade',3);await click('term','下');
  await shot('units');await click('unit','0');await shot('lessons');
  await page.getByRole('button',{name:/^荷花/}).first().click();
  await shot('topic');await click('graph');await shot('graph');await click('close');
  assert.equal(await page.locator('.swatch.chosen').getAttribute('data-v'),'pond');
  if(out){
   const example=await page.evaluate(async()=>{
    const deck=Lesson.generate({...S.ctx,count:5});
    const blob=await PPT.exportDeck(deck,{title:'荷花'});
    const rd=new FileReader();
    return new Promise(ok=>{rd.onload=()=>ok(rd.result.split(',')[1]);rd.readAsDataURL(blob)});
   });
   fs.writeFileSync(path.join(out,'荷花-五页示例.pptx'),Buffer.from(example,'base64'));
  }
  await click('theme','ink');
  await click('next');await click('count',6);await click('next');
  assert.equal(await page.locator('.thumb').count(),6);
  await shot('editor');
  await click('page',1);await shot('second');
  await page.locator('[data-edit="title"]').fill('找一找荷花的样子');
  assert.ok((await page.locator('#preview').innerText()).includes('找一找荷花的样子'));
  await click('later');assert.ok((await page.locator('.current').innerText()).includes('找一找荷花的样子'));
  await click('play');await page.keyboard.press('ArrowRight');await shot('show');await page.keyboard.press('Escape');
  await size(390,844);await shot('editphone');
  await click('revise');await size(390,844);await shot('topicphone');
  await click('back');await click('manual');
  await page.locator('#manualTitle').fill('自选课题');
  await click('useManual');
  await page.locator('[data-context="excerpt"]').evaluate(el=>el.parentElement.open=true);
  await page.locator('[data-context="excerpt"]').fill('我们来到稻田里，看看秋天的颜色。');
  await click('next');await page.locator('.pickExample').waitFor();await click('next');await click('count',4);page.once('dialog',d=>d.accept());await click('next');
  assert.equal(await page.locator('.thumb').count(),4);
  assert.ok((await page.locator('#pages').innerText()).includes('稻田'));
  const stats=await page.evaluate(()=>{
   let scenes=0,over=[],smallest=100,exact=0;const stylesUsed=new Set();
   for (const row of Graph.rows){
    if(Lesson.describe(row).matched)exact++;
    for(const count of [4,5,6]){
     const slides=TaskBank.apply(row,Lesson.generate({...row,count}));
     for(const [i,s] of slides.entries()){
      const scene=buildScene(s,i,count);scenes++;stylesUsed.add(s.theme);
      for(const o of scene)if(o.kind==='text'&&o.role!=='page'){
       if(o.overflow||o.x<0||o.y<0||o.x+o.w>1280||o.y+o.h>720)over.push(row.title);
       smallest=Math.min(smallest,o.size);
      }
     }
    }
   }
   return {books:TEXTBOOKS.length,rows:Graph.rows.length,exact,scenes,over,smallest,stylesUsed:[...stylesUsed]};
  });
  console.log('Layout checks',stats,'Errors',errors,'network requests',network);
  assert.equal(stats.over.length,0);assert.equal(errors.length,0);assert.equal(network.length,0);
 } finally{await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
