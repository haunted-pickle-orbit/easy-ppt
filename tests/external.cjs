// Offline, real browser test. Build a minimal third-party OOXML deck in memory.
const assert=require('node:assert/strict');
const path=require('node:path');
const {chromium}=require('playwright');
async function main(){
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true,chromiumSandbox:true});
  try{
    const page=await browser.newPage({offline:true});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
    for(const name of ['vendor/jszip.min','src/subjects','src/library','src/layers','src/design','src/scene',
      'src/templates','src/external','src/powerpoint']){
      await page.addScriptTag({path:path.resolve(__dirname,'..',name+'.js')});
    }
    const test=await page.evaluate(async()=>{
      const z=new JSZip();
      const ns='xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
      const xy=(x,y,w,h)=>'<a:off x="'+x*9525+'" y="'+y*9525+'"/><a:ext cx="'+w*9525+'" cy="'+h*9525+'"/>';
      const frame=(...args)=>'<p:spPr><a:xfrm>'+xy(...args)+'</a:xfrm></p:spPr>';
      const fill=hex=>'<a:solidFill><a:srgbClr val="'+hex+'"/></a:solidFill>';
      const box=(type,text,rect,run='',pPr='')=>'<p:sp><p:nvSpPr><p:nvPr>'+
        (type?'<p:ph type="'+type+'"/>':'')+'</p:nvPr></p:nvSpPr>'+rect+
        '<p:txBody><a:p>'+pPr+'<a:r>'+run+'<a:t>'+text+'</a:t></a:r></a:p></p:txBody></p:sp>';
      const pic=(id,rect)=>'<p:pic><p:blipFill><a:blip r:embed="'+id+'"/></p:blipFill>'+rect+'</p:pic>';
      const slide=(rows,bg='')=>'<p:sld '+ns+'><p:cSld>'+bg+'<p:spTree>'+rows+'</p:spTree></p:cSld></p:sld>';
      z.file('ppt/presentation.xml','<p:presentation '+ns+'><p:sldIdLst><p:sldId r:id="a"/><p:sldId r:id="b"/></p:sldIdLst><p:sldSz cx="9144000" cy="6858000"/></p:presentation>');
      z.file('ppt/_rels/presentation.xml.rels','<Relationships><Relationship Id="a" Type="slide" Target="slides/slide1.xml"/><Relationship Id="b" Type="slide" Target="slides/slide2.xml"/></Relationships>');
      z.file('ppt/slides/slide1.xml',slide(
        pic('skip',frame(0,0,18,18))+pic('img',frame(0,0,960,720))+
        box('ftr','页脚',frame(0,648,80,64))+
        box('ctrTitle','古诗课',frame(60,20,750,96),'<a:rPr sz="3600" b="1">'+fill('2e4248')+'<a:ea typeface="KaiTi"/></a:rPr>','<a:pPr algn="ctr"><a:lnSpc><a:spcPct val="115000"/></a:lnSpc></a:pPr>')+
        box('subTitle','先读一遍',frame(60,124,750,68),'','<a:pPr algn="r"><a:defRPr sz="2400" b="0"><a:latin typeface="SimSun"/></a:defRPr></a:pPr>')+
        '<p:grpSp><p:grpSpPr><a:xfrm>'+xy(90,200,600,400)+'<a:chOff x="9525" y="9525"/><a:chExt cx="2857500" cy="1905000"/></a:xfrm></p:grpSpPr>'+
        box('body','读出节奏',frame(16,11,180,140),'<a:rPr sz="2250"><a:ea typeface="黑体"/>'+fill('123456')+'</a:rPr>')+
        '</p:grpSp>'+box('body','想象画面',frame(630,300,240,90))+
        pic('img',frame(750,450,180,180)),
        '<p:bg><p:bgPr>'+fill('fef5de')+'</p:bgPr></p:bg>'));
      z.file('ppt/slides/_rels/slide1.xml.rels','<Relationships><Relationship Id="skip" Type="image" Target="https://invalid.example/c.png" TargetMode="External"/><Relationship Id="img" Type="image" Target="../media/p.png"/></Relationships>');
      z.file('ppt/media/p.png','iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+X2Z0AAAAASUVORK5CYII=',{base64:true});
      z.file('ppt/slides/slide2.xml',slide(box('','无占位符标题',frame(0,12,870,130),'<a:rPr><a:ea typeface="Microsoft YaHei UI"/></a:rPr>')+
        box('','正文保留',frame(-1000,0,40,60),'<a:rPr sz="NaN"><a:ea typeface="陌生字体"/>'+fill('XYZ')+'</a:rPr>')));
      const pages=await PPT.importDeck(await z.generateAsync({type:'blob'}));
      const [one,two]=pages;
      Object.assign(one,Design.restore(one.haoduDesign,one.extras,0));
      const order=buildScene(one,0,2).map(o=>o.role).filter(Boolean);
      const again=await PPT.importDeck(await PPT.exportDeck([one]));
      return {warnings:pages.warnings.slice(),body:one.body,title:one.title,subtitle:one.subtitle,
        other:two.haoduDesign.design.boxes,layout:one.layout,theme:one.theme,order,
        design:one.design,pictures:[one.media,one.attachments[0]].map(m=>[m.name,m.file.size]),
        restored:again[0].haoduDesign.design,secondWarnings:again.warnings.slice()};
    });
    assert.deepEqual(errors,[]);
    assert.equal(test.title,'古诗课');
    assert.equal(test.subtitle,'先读一遍');
    assert.equal(test.body,'读出节奏\n想象画面');
    assert.equal(test.theme,'paper');
    assert.equal(test.layout,'simple');
    assert.equal(test.design.background,'#FEF5DE');
    assert.deepEqual(test.order,['media','title','subtitle','body','media1']);
    assert.deepEqual(test.design.boxes.title,{x:80,y:20,w:1000,h:96,size:48,bold:true,line:1.15,font:'楷体',color:'#2E4248',align:'center'});
    assert.deepEqual(test.design.boxes.subtitle,{x:80,y:124,w:1000,h:68,size:32,bold:false,font:'宋体',align:'right'});
    assert.deepEqual(test.design.boxes.body,{x:160,y:220,w:480,h:280,size:30,font:'黑体',color:'#123456'});
    assert.deepEqual(test.design.boxes.media,{x:0,y:0,w:1280,h:720});
    assert.deepEqual(test.design.boxes.media1,{x:1000,y:450,w:240,h:180});
    assert.equal(test.other.title.font,'微软雅黑');
    assert.deepEqual(test.other.body,{});
    assert.ok(test.pictures.every(([name,size])=>name==='p.png'&&size>0));
    assert.equal(test.warnings.filter(t=>t.includes('外部 PPT')).length,1);
    assert.ok(test.warnings.some(t=>t.includes('外部链接')));
    assert.deepEqual(test.secondWarnings,[]);
    assert.deepEqual(test.restored,test.design);
    console.log('PASS external PPTX positions, styles, first body, groups, layers, skipped links, native round trip');
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
