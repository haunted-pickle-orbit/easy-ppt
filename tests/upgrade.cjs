// node tests/upgrade.cjs <output> <short WAV> <H.264 MP4> (uses local test fixtures only)
const {chromium}=require('playwright');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),url=require('node:url').pathToFileURL(path.join(root,'昊好读.html')).href;
const [out,wav,video]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const errors=[];
async function main(){
  const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true,chromiumSandbox:true});
  async function page(mobile){
    const p=await b.newPage({hasTouch:mobile,isMobile:mobile,acceptDownloads:true,offline:true,
      viewport:mobile?{width:390,height:844}:{width:1440,height:960}});
    p.on('pageerror',e=>{errors.push(e.message);console.error(e)});
    p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
    p.on('dialog',d=>d.accept());p.setDefaultTimeout(10000);
    await p.goto(url);
    const choose=(a,v)=>p.locator('[data-act="'+a+'"]'+(v!=null?'[data-v="'+v+'"]':'')+':visible').first();
    const click=async(a,v)=>{
      const selector='[data-act="'+a+'"]'+(v!=null?'[data-v="'+v+'"]':'')+':visible';
      await p.waitForFunction(()=>!busy);
      const button=a==='selectLayer'?p.locator('dialog[open] '+selector).first():choose(a,v);
      return button[mobile?'tap':'click']();
    };
    const shot=async (name,sel)=>{await p.waitForTimeout(130);await (sel?p.locator(sel):p).screenshot({path:path.join(out,name+'.png')})};
    const download=async (a,name)=>{
      const [d]=await Promise.all([p.waitForEvent('download'),click(a)]);
      const file=path.join(out,name);await d.saveAs(file);return file;
    };
    const inspect=async ()=>{
      const data=await p.evaluate(()=>({media:Layers.media(S.slides[0]).map(m=>[m.type,m.file.size]),
        geometry:buildScene(S.slides[0],0,S.slides.length).filter(o=>o.kind==='media').map(({role,x,y,w,h})=>({role,x,y,w,h})),
        style:cleanDesign(S.slides[0].design),extra:S.slides[0].extras}));
      return data;
    };
    const size=async (width,height)=>{
      await p.setViewportSize({width,height});await p.waitForTimeout(150);
      const dim=await p.evaluate(()=>[document.documentElement.clientWidth,document.documentElement.scrollWidth]);
      assert.equal(dim[0],dim[1],JSON.stringify({width,height,dim}));
    };
    return {p,click,shot,download,inspect,size};
  }
  try{
    const {p,click,shot,download,inspect}=await page(false);
    await click('search');await p.locator('#query').fill('小马过河');await click('lesson');
    await click('templates');await shot('templates');
    assert.equal(await p.locator('.templateCard').count(),33);
    await click('tplFav','river');await click('tplFilter');assert.equal(await p.locator('.templateCard').count(),1);
    await click('tplChoose','river');await click('next');await p.locator('#pageCount').fill('7');await click('back');await click('next');
    assert.equal(await p.locator('#pageCount').inputValue(),'7');await click('next');
    assert.equal(await p.locator('.thumb').count(),7);
    await shot('lesson-v3');await click('freeMode');await click('newShape');await click('putShape','ellipse');await click('dupLayer');
    await click('undo');assert.equal(await p.locator('#preview [data-object^=shape]').count(),1);
    await click('redo');assert.equal(await p.locator('#preview [data-object^=shape]').count(),2);
    await click('removeLayer');await click('openLayers');await click('selectLayer','shape0');await click('bottomLayer');await click('toggleLock');
    assert.equal(await p.evaluate(()=>Layers.locked('shape0')),true);
    await click('extra');await p.locator('.designPanel textarea').fill('想一想，再说一说。');
    await p.locator('[data-design=line]').selectOption('1.5');
    await click('topLayer');
    await p.locator('#addmedia').setInputFiles([path.join(root,'assets','animals','pony.png'),wav,video]);
    await p.waitForFunction(()=>!busy&&Layers.media(S.slides[0]).length===3);
    await p.waitForFunction(()=>$('#localSave').dataset.saveState==='saved');
    await click('openLayers');await click('selectLayer','media1');await click('bottomLayer');
    await click('openLayers');await click('selectLayer','shape0');await click('toggleLock');
    const setNum=async (k,v)=>{const input=p.locator('[data-design='+k+']');await input.fill(String(v));await input.blur()};
    await setNum('w',90);await setNum('h',66);await setNum('x',1150);await setNum('y',29);await click('toggleLock');
    await click('openLayers');await click('selectLayer','extra0');await setNum('y',640);
    const expected=await inspect();assert.equal(expected.style.boxes.extra0.line,1.5);
    assert.equal(expected.geometry.length,3);assert.deepEqual(expected.media.map(x=>x[0]),['image','audio','video']);
    fs.writeFileSync(path.join(out,'geometry.json'),JSON.stringify(expected));
    await p.reload();await p.waitForSelector('#preview video');assert.deepEqual(await inspect(),expected);
    await shot('multi');await click('localList');await click('localNew');await click('localStore');await click('localOpen');
    await p.waitForFunction(()=>!busy&&!$('#modal').open);assert.deepEqual(await inspect(),expected);
    const draft=await download('draft','multi.haodu');const ppt=await download('export','multi.pptx');
    await p.locator('#upload').setInputFiles(ppt);await p.waitForFunction(()=>!busy&&S.ctx.title==='multi');
    assert.deepEqual(await inspect(),expected);
    await click('templates');await click('tplSave');await click('tplStore');await click('tplChoose');await click('tplAll');
    await click('blank');assert.equal(await p.locator('#preview [data-object]').count(),0);
    await click('extra');await p.locator('.designPanel textarea').fill('自选活动');await click('undo');await click('undo');
    await click('undo');assert.equal(await p.locator('.thumb').count(),7);
    await p.locator('#loadTemplate').setInputFiles(ppt);await p.waitForSelector('[data-act=tplChoose]');
    await click('tplChoose');await click('tplPage');await p.waitForFunction(()=>!busy);
    await p.locator('[data-edit=title]').first().fill('导入后仍可改标题');await download('export','edited.pptx');
    console.log('PASS 多素材、锁定、图层、撤销、恢复、本机作品库、草稿、模板与 PPTX 往返');
    const m=await page(true);
    for(const [width,height] of [[320,690],[360,800],[412,915],[390,844]])await m.size(width,height);
    await m.shot('touch-home');
    await m.click('grade',3);await m.click('term','下');await m.click('unit',0);await m.p.getByRole('button',{name:/^荷花/}).first().tap();
    await m.p.locator('#ownGoal').fill('读出荷花的不同样子');await m.click('next');await m.shot('touch-choose');
    await m.click('back');assert.equal(await m.p.locator('#ownGoal').inputValue(),'读出荷花的不同样子');
    await m.click('next');await m.click('next');await m.click('count',4);await m.click('next');
    await m.p.waitForSelector('#preview');await m.shot('touch-editor');
    for(const [width,height] of [[320,690],[360,800],[412,915],[390,844]])await m.size(width,height);
    await m.click('play');await m.size(844,390);await m.shot('landscape');await m.click('exit');await m.size(390,844);
    await m.p.locator('#upload').setInputFiles(draft);await m.p.waitForFunction(()=>!busy&&S.slides.length===7);
    assert.deepEqual(await m.inspect(),expected);
    const img=m.p.locator('#preview [data-object="media"]');await img.scrollIntoViewIfNeeded();
    const c=await m.p.context().newCDPSession(m.p);
    const dispatch=(type,points)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],id)=>({x,y,id}))});
    let box=await img.boundingBox(),x=box.x+box.width/2,y=box.y+box.height/2;
    await dispatch('touchStart',[[x,y]]);await dispatch('touchMove',[[x-34,y+11]]);await dispatch('touchEnd',[]);
    await m.p.waitForTimeout(250);let moved=await img.boundingBox();assert.ok(moved.x<box.x-15);
    x=moved.x+moved.width/2;y=moved.y+moved.height/2;
    await dispatch('touchStart',[[x-8,y],[x+8,y]]);
    await dispatch('touchMove',[[x-12,y],[x+12,y]]);await dispatch('touchEnd',[]);await m.p.waitForTimeout(200);
    let scaled=await img.boundingBox();assert.ok(scaled.width>moved.width+5,JSON.stringify({moved,scaled}));
    const back=await m.download('draft','return.haodu');
    await p.locator('#upload').setInputFiles(back);await p.waitForFunction(()=>!busy&&S.ctx.title==='小马过河');
    assert.deepEqual(await inspect(),await m.inspect());
    console.log('PASS 触摸分步、手机多尺寸、横屏、拖动、双指缩放、跨视口双向草稿');
    const stats=await p.evaluate(()=>{
      const issues=[],profiles=new Set();let pages=0;
      for(const [id,[name,theme,,,title,figure]] of Object.entries(Templates.catalog)){
        const row=Graph.rows.find(r=>r.title===title)||Graph.rows.find(r=>r.title==='荷花');
        for(const [i,s] of Lesson.generate({...row,count:6}).entries()){
          s.design={animal:figure,boxes:{},template:id};s.theme=theme;
          const scene=buildScene(s,i,6);pages++;
          if(i===0)profiles.add(JSON.stringify(scene.map(o=>[o.kind,o.x,o.y,o.w,o.h,o.font])));
          for(const o of scene)if(o.overflow||o.x<-.1||o.y<-.1||o.x+o.w>1280.1||o.y+o.h>720.1)issues.push([id,i,o.role]);
        }
      }
      return {issues,profiles:profiles.size,pages};
    });
    console.log(stats);assert.equal(stats.issues.length,0);assert.ok(stats.profiles>=20);assert.deepEqual(errors,[]);
  }finally{await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
