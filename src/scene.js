// 预览与 OOXML 使用相同的场景和分行算法，避免投影时让素材遮住课文。
window.styles = {
  pond:['荷塘清影','#154535','#236752','#e2f0df','#fcf8f0'],
  dusk:['星河夜色','#253664','#3b527d','#dfe6f5','#fbf6ef'],
  court:['古韵庭院','#3e3a2f','#745431','#f3e6cf','#faf6ee'],
  river:['清溪河岸','#184743','#196858','#dcf0e2','#fbf7f0'],
  meadow:['青青牧场','#254b26','#466919','#e9f1d1','#fcf8f1'],
  forest:['林间小径','#1a432c','#396239','#deedda','#fbf6ee'],
  campus:['校园晨光','#254751','#2f6577','#d9eaf0','#fbf6ef'],
  paper:['素笺留白','#353733','#665536','#f3ead7','#fcfaf3'],
  watch:['怀表探秘','#173f41','#835020','#f5e6ce','#fbf7ef'],
  science:['观察笔记','#1d4644','#29675c','#dbefe7','#fcf8f0'],
  study:['书卷墨香','#3a3633','#785135','#f2e6d2','#fbf7ee'],
  space:['星际探索','#1b3c60','#425680','#e1e7fb','#fbf7ef'],
  bamboo:['春山书声','#174a38','#397555','#e2efdf','#f9f6f1'],
  ink:['水墨诗韵','#243e56','#45627c','#e1e9ee','#faf7f1'],
  sunrise:['金色晨读','#633613','#9c531f','#fae6c8','#fcf7ed'],
  peach:['桃林童话','#712f39','#a64353','#fae2df','#fcf7f0'],
  lake:['碧池探趣','#12505a','#18707e','#d9f2f2','#fbf9f3'],
  indigo:['星夜漫读','#323361','#595387','#eae6f7','#fcf6ef'],
  autumn:['枫林晚照','#782e1d','#9e3a19','#f8e0cf','#fff8ed'],
  snow:['松雪冬青','#294466','#385984','#e1eaf5','#fcf6ed'],
  sea:['海上朝阳','#163f61','#16608b','#daeef9','#faf8f2'],
  festival:['灯火迎春','#7b191b','#ac3021','#ffe3c1','#fff4e5'],
  gala:['星光跨年','#222c60','#3f4696','#e0e6fc','#fbf8ef'],
  party:['缤纷迎新','#184e54','#a1413e','#ffe1cf','#fdf9f1'],
  lion:['瑞狮贺岁','#8a221a','#a63812','#fce5be','#fff7ed'],
  moon:['月满中秋','#253d66','#45587e','#e1e9f3','#faf7ef'],
  national:['锦绣中华','#831710','#b52c15','#fbe1c5','#fff5e8'],
  pledge:['晨光誓言','#224936','#336a56','#e5efde','#fbf9f2'],
  history:['红船故事','#73211d','#8e3a25','#f4ddc7','#fff5e8'],
  service:['致敬军人','#224636','#436338','#e5ead9','#fcf9f1']
};
window.themeUsage={pond:'荷塘 · 水面',dusk:'星空 · 望月',court:'文言文 · 庭院',river:'河流 · 溪水',meadow:'草地 · 牧场',forest:'森林 · 树木',campus:'校园 · 操场',paper:'识字 · 精读',watch:'怀表 · 齿轮',science:'科普 · 观察',study:'古文 · 历史',space:'宇宙 · 航天',
  bamboo:'青山 · 写景',ink:'古诗 · 山水',sunrise:'田野 · 村庄',peach:'桃花 · 春景',lake:'池塘 · 荷叶',indigo:'月夜 · 想象',
  autumn:'秋景 · 丰收',snow:'冬日 · 雪景',sea:'海洋 · 日出',festival:'春节晚会',gala:'元旦晚会',party:'元旦联欢',lion:'春节联欢',moon:'中秋节',national:'国庆节',pledge:'小学生宣誓',history:'党史学习',service:'爱国主题班会'};
window.buildScene = (() => {
  const measure=document.createElement('canvas').getContext('2d');
  function wrap(text,w,size,bold,font) {
    measure.font=(bold?'bold ':'')+size+'px "'+font+'",sans-serif';
    const result=[];
    for (const para of text.replace(/\r/g,'').split('\n')){
      let line='';
      for(const char of para){
        if(line && measure.measureText(line+char).width>w*.94){
          // 避免整句的末尾只剩一个问号，或把左引号留在行末。
          const chars=Array.from(line);
          const keep=/[，。？！、：；”’》）…]/u.test(char)||/[（“‘《]$/u.test(line);
          if(keep&&chars.length>1){line=chars.pop();result.push(chars.join(''))}
          else{result.push(line);line=''}
        }
        line+=char;
      }
      result.push(line);
    }
    return result;
  }
  return function buildScene(s,index,total){
    const t=Object.hasOwn(styles,s.theme)?s.theme:'bamboo';
    const [,ink,accent,tint,paper]=styles[t];
    const output=[],d=cleanDesign(s.design);
    function box(role,x,y,w,h){
      const o=d.boxes[role]||{};
      w=o.w??w;h=o.h??h;
      return {x:Math.max(0,Math.min(1280-w,o.x??x)),y:Math.max(0,Math.min(720-h,o.y??y)),w,h};
    }
    const shape=(kind,x,y,w,h,fill,radius=0)=>output.push({kind,x,y,w,h,fill,radius});
    const rect=(...args)=>shape('rect',...args);
    function text(role,content,x,y,w,h,start,color,bold=false,align='left'){
      if(!content&&!role.startsWith('extra'))return;
      const opts=d.boxes[role]||{};
      ({x,y,w,h}=box(role,x,y,w,h));
      const line=opts.line||1.35;
      const font=opts.font||Templates.font(d.template)||(s.layout==='reading'&&role!=='page'?'楷体':'微软雅黑');
      color=opts.color||color;align=opts.align||align;bold=opts.bold??bold;
      let size=opts.size||start,lines;
      do {
        lines=wrap(content,w,size,bold,font);
        if(size<=12||lines.length*size*line<=h&&!(lines.length===2&&!content.includes('\n')&&lines[1].length<=2&&size>start*.85)) break;
        size=Math.max(12,size-1);
      }while(true);
      const overflow=lines.length*size*line>h+1;
      output.push({kind:'text',role,x,y,w,h,size,line,font,color,bold,align,text:lines.join('\n'),overflow,shrunk:!!opts.size&&opts.size>size});
    }
    const art=(y,h)=>{
      if(d.art===false)return;
      if(ART[t]){
        // Remove clear sky before fitting the lower strip. Preserve faces and dials.
        const top=t==='watch'||Subjects.group(d.animal)==='日月天气'&&t!=='dusk'?0:Math.min(.28,1-h*3/1280);
        const w=t==='watch'?Math.min(1280,h*3):1280;
        output.push({kind:'landscape',src:ART[t],x:(1280-w)/2,y,w,h,crop:{top}});
      }
      output.push(...Library.figures(d,s.layout,s.media,t));
    };
    const cover=s.layout==='cover', end=s.layout==='end', m=s.media;
    const pageNo=()=>{
      if(d.page??(!cover&&s.layout!=='simple')){
        rect(1105,56,105,52,tint,24);
        text('page',(index+1)+' / '+total,1105,56,105,52,25,ink,true,'center');
      }
    };
    rect(0,0,1280,720,d.background||paper);
    if(!m&&Templates.compose({s,d,t,cover,end,rect,shape,text,art,pageNo,output,box,index,total})){
      // 模板与默认排版共用文字适配、可编辑形状和媒体坐标。
    }else if(cover&&!m){
      art(294,426);
      pageNo();
      rect(578,45,124,6,accent,3);
      text('title',s.title,58,60,1164,146,92,ink,true,'center');
      text('subtitle',s.subtitle,86,207,1108,80,43,accent,true,'center');
      text('body',s.body,136,290,1008,120,33,ink,false,'center');
    }else if(!m&&t==='watch'&&d.art!==false&&s.layout==='activity'&&(!d.animal||d.animal==='none')){
      // Alternate the clock face, the observer and the movement on close reading pages.
      const [left,right]=[[0,.693],[.612,0],[.274,.375]][(index+2)%3];
      const w=1125*(1-left-right);
      output.push({kind:'landscape',src:ART[t],x:963-w/2,y:302,w,h:375,crop:{left,right,top:0}});
      rect(0,0,1280,10,accent);pageNo();
      text('title',s.title,78,35,1016,99,58,ink,true);
      const q=box('subtitle',78,160,1132,106);
      if(s.subtitle)rect(Math.max(0,q.x-15),q.y,Math.min(1280-q.x+15,q.w+30),q.h,tint,15);
      text('subtitle',s.subtitle,78,160,1132,106,42,ink,true);
      text('body',s.body,78,300,604,355,43,ink);
    }else if(!m&&s.layout==='reading'){
      art(465,255);pageNo();
      text('title',s.title,190,32,900,112,68,ink,true,'center');
      text('subtitle',s.subtitle,80,150,1120,74,38,accent,false,'center');
      text('body',s.body,84,232,1112,332,56,ink,false,'center');
    }else if(!m&&s.layout==='columns'){
      art(449,271);pageNo();
      text('title',s.title,70,40,1015,105,57,ink,true);
      rect(72,158,1136,3,tint);
      const q=box('subtitle',98,215,392,276);
      if(s.subtitle)rect(q.x,q.y,q.w,q.h,tint,22);
      text('subtitle',s.subtitle,98,215,392,276,44,accent,true,'center');
      text('body',s.body,546,185,660,350,40,ink);
    }else if(!m&&s.layout==='simple'){
      if(d.art)art(535,185);pageNo();
      text('title',s.title,90,36,1000,118,62,ink,true);
      text('subtitle',s.subtitle,90,160,1100,95,42,accent,true);
      const y=s.subtitle?266:158;
      text('body',s.body,90,y,1100,(d.art?575:681)-y,48,ink);
    }else{
      const bottom=m?.position==='bottom' && m.type!=='audio', audio=m?.type==='audio'&&!s.attachments?.length;
      const side=m&&!bottom&&!audio;
      const left=side&&m.position==='left';
      const center=!m && end;
      const start=left?650:78;
      const width=side?555:1124;
      if(!m)art(440,280);
      if(audio&&s.layout!=='simple')art(506,214);
      if(s.layout!=='simple')rect(0,0,1280,10,accent);
      text('title',s.title,78,35,1016,99,58,ink,true);
      pageNo();
      rect(78,148,1126,3,tint);
      if(side) {
        text('subtitle',s.subtitle,start,188,width,135,40,accent,true);
        text('body',s.body,start,334,width,303,36,ink);
      } else if(bottom) {
        text('subtitle',s.subtitle,72,159,1136,65,40,accent,true,'center');
        text('body',s.body,70,228,1140,134,32,ink,false,'center');
      } else {
        const noSub=!s.subtitle;
        if(!noSub){
          const q=box('subtitle',110,190,1060,90);
          if(s.layout!=='simple')rect(Math.max(0,q.x-15),q.y,Math.min(1280-q.x+15,q.w+30),q.h,tint,15);
          text('subtitle',s.subtitle,110,190,1060,90,42,ink,true,center?'center':'left');
        }
        const y=noSub?182:305;
        text('body',s.body,110,y,1060,(audio?498:450)-y,46,ink,false,center?'center':'left');
      }
      if(m){
        let x=left?72:652,y=192,w=556,h=442;
        if(bottom){x=202;y=379;w=876;h=315}
        if(audio){x=m.position==='left'?92:m.position==='right'?980:536;y=510;w=208;h=85}
        else {
          const ratio=m.width&&m.height?m.width/m.height:16/9;
          const W=Math.min(w,h*ratio),H=W/ratio;
          x+=(w-W)/2;y+=(h-H)/2;w=W;h=H;
        }
        output.push({kind:'media',role:'media',...box('media',x,y,w,h),fill:tint});
      }
    }
    (s.extras||[]).forEach((line,i)=>text('extra'+i,line,100+(i%2)*548,570-75*(Math.floor(i/2)%8),504,72,34,accent,true,'center'));
    return Layers.scene(s,output,box,d);
  };
})();
