// 从外部 PPTX 的当前页提取可编辑的常用样式。仅处理已解析 XML，媒体和文字由 PPT.importDeck 持有。
window.External=(()=>{
  'use strict';
  const warning='外部 PPT 已按常用版式导入。多个正文框会合并，采用首框样式。母版、特殊字体、裁剪和动画可能无法还原，请逐页检查。';
  const fonts=new Map([
    ['微软雅黑','微软雅黑'],['microsoft yahei','微软雅黑'],['microsoft yahei ui','微软雅黑'],
    ['楷体','楷体'],['楷体_gb2312','楷体'],['kaiti','楷体'],['kaiti_gb2312','楷体'],
    ['宋体','宋体'],['simsun','宋体'],['黑体','黑体'],['simhei','黑体']
  ]);
  const all=(node,key)=>node?.getElementsByTagNameNS('*',key)||[];
  const first=(node,key)=>all(node,key)[0];
  const child=(node,key)=>Array.from(node?.children||[]).find(n=>n.localName===key);
  const attr=(node,key)=>node?.getAttribute(key)??'';
  const value=(node,key)=>/^[+-]?\d+$/.test(attr(node,key))?Number(attr(node,key)):NaN;
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));

  function color(node){
    const fill=child(node,'solidFill');
    const hex=attr(child(fill,'srgbClr'),'val')||attr(child(fill,'sysClr'),'lastClr');
    if(/^[a-f\d]{6}$/i.test(hex))return '#'+hex.toUpperCase();
  }

  // 分组中的坐标相对于 chOff、chExt。逐层转换为页面坐标，再缩放到编辑器画布。
  function frame(shape,pw,ph){
    const tr=child(child(shape,'spPr'),'xfrm'),off=child(tr,'off'),ext=child(tr,'ext');
    let x=value(off,'x'),y=value(off,'y'),w=value(ext,'cx'),h=value(ext,'cy');
    for(let p=shape.parentElement;p;p=p.parentElement){
      if(p.localName!=='grpSp')continue;
      const g=child(child(p,'grpSpPr'),'xfrm');
      if(!g)continue;
      const origin=child(g,'off'),start=child(g,'chOff');
      const size=child(g,'ext'),base=child(g,'chExt');
      const dx=value(size,'cx')/value(base,'cx'),dy=value(size,'cy')/value(base,'cy');
      x=value(origin,'x')+(x-value(start,'x'))*dx;
      y=value(origin,'y')+(y-value(start,'y'))*dy;
      w*=dx;h*=dy;
    }
    if(![x,y,w,h].every(Number.isFinite)||w<=0||h<=0||x>=pw||y>=ph||x+w<=0||y+h<=0)return {};
    w=clamp(w*1280/pw,12,1280);h=clamp(h*720/ph,10,720);
    return {x:clamp(x*1280/pw,0,1280-w),y:clamp(y*720/ph,0,720-h),w,h};
  }

  // 采用第一段有文字的首个文本运行，缺失属性依次查段落、列表和默认样式。
  function style(shape){
    const tx=child(shape,'txBody');
    const p=Array.from(all(tx,'p')).find(n=>n.textContent.trim());
    const r=Array.from(p?.children||[]).find(n=>['r','fld'].includes(n.localName)&&n.textContent.trim());
    const pp=child(p,'pPr'),list=child(tx,'lstStyle');
    const level=clamp(Number(attr(pp,'lvl'))||0,0,8);
    const paragraphs=[pp,child(list,'lvl'+(level+1)+'pPr'),child(list,'defPPr')];
    const candidates=[child(r,'rPr'),...paragraphs.map(n=>child(n,'defRPr')),child(p,'endParaRPr')];
    const pick=key=>candidates.map(n=>attr(n,key)).find(Boolean);
    const b={},size=Number(pick('sz')),bold=pick('b');
    if(Number.isFinite(size)&&size>0)b.size=clamp(size/75,12,120);
    if(['0','1','true','false'].includes(bold))b.bold=bold==='1'||bold==='true';
    const font=candidates.flatMap(n=>['ea','latin'].map(k=>fonts.get(attr(child(n,k),'typeface').trim().toLowerCase()))).find(Boolean);
    if(font)b.font=font;
    const paint=candidates.map(color).find(Boolean);
    if(paint)b.color=paint;
    const align=paragraphs.map(n=>attr(n,'algn')).find(Boolean);
    if(['l','ctr','r'].includes(align))b.align=align==='l'?'left':align==='ctr'?'center':'right';
    const line=paragraphs.map(n=>value(child(child(n,'lnSpc'),'spcPct'),'val')).find(n=>n>0);
    if(line)b.line=clamp(line/100000,1,2.5);
    return b;
  }

  // 分类规则与 powerpoint.js 中的 slideText 对齐，避免把合并正文的样式套在标题上。
  function textFrames(doc){
    const result={},loose=[];
    for(const shape of all(doc,'sp')){
      if(shape.closest('Fallback')||!child(shape,'txBody')?.textContent.trim())continue;
      const name=attr(first(shape,'cNvPr'),'name'),type=attr(first(shape,'ph'),'type');
      if(name.startsWith('EasyPPT:label ')||['hdr','ftr','sldNum','dt'].includes(type))continue;
      if(name==='EasyPPT:title'||['title','ctrTitle'].includes(type))result.title??=shape;
      else if(name==='EasyPPT:subtitle'||type==='subTitle')result.subtitle??=shape;
      else if(name==='EasyPPT:body')result.body??=shape;
      else if(/^EasyPPT:extra([0-9]|[12]\d|3[01])$/.test(name))result[name.slice(8)]=shape;
      else if(loose.length<2)loose.push(shape);
    }
    if(!result.title&&loose.length)result.title=loose.shift();
    if(!result.body&&loose.length)result.body=loose[0];
    return result;
  }

  function read(doc,data,w,h){
    if(data.haoduDesign)return '';
    if(![w,h].every(n=>Number.isFinite(n)&&n>0))return warning;
    const boxes={},order=new Map();
    const bg=child(first(doc,'bg'),'bgPr');
    const design={boxes,art:false,page:false,background:color(bg)||'#FFFFFF'};
    for(const [role,shape] of Object.entries(textFrames(doc))){
      boxes[role]={...frame(shape,w,h),...style(shape)};
      order.set(shape,role);
    }
    // 媒体解析器会跳过外链、超限文件。按原框的 EMU 尺寸匹配，不能只按 pic 的序号猜。
    const pictures=Array.from(all(doc,'pic'));
    for(const [i,item] of [data.media,...data.attachments||[]].filter(Boolean).entries()){
      const index=pictures.findIndex(pic=>{
        const size=child(child(child(pic,'spPr'),'xfrm'),'ext');
        return (!item.width||Math.abs(value(size,'cx')-item.width*9525)<1)&&
          (!item.height||Math.abs(value(size,'cy')-item.height*9525)<1);
      });
      if(index<0)continue;
      const pic=pictures.splice(index,1)[0],key=i?'media'+i:'media';
      const rect=frame(pic,w,h);
      if(!rect.w)continue;
      boxes[key]=rect;
      order.set(pic,key);
    }
    // 整页配图可能在标题后面，保留源文件的前后顺序。
    if(order.size>1)design.order=[...order.keys()].sort((a,b)=>a.compareDocumentPosition(b)&4?-1:1).map(node=>order.get(node));
    data.haoduDesign={theme:'paper',layout:'simple',design};
    return warning;
  }
  return {read};
})();
