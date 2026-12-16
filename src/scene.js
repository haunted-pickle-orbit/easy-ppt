// 预览与 OOXML 使用相同的场景和分行算法，避免投影时让素材遮住课文。
window.styles = {
  bamboo:['春山书声','#174a38','#397555','#e2efdf','#f9f6f1'],
  ink:['水墨诗韵','#243e56','#45627c','#e1e9ee','#faf7f1'],
  sunrise:['金色晨读','#633613','#9c531f','#fae6c8','#fcf7ed'],
  peach:['桃林童话','#712f39','#a64353','#fae2df','#fcf7f0'],
  lake:['碧池探趣','#12505a','#18707e','#d9f2f2','#fbf9f3'],
  indigo:['星夜漫读','#323361','#595387','#eae6f7','#fcf6ef']
};
window.buildScene = (() => {
  const measure=document.createElement('canvas').getContext('2d');
  function wrap(text,w,size,bold) {
    measure.font=(bold?'bold ':'')+size+'px "Microsoft YaHei",sans-serif';
    const result=[];
    for (const para of text.replace(/\r/g,'').split('\n')){
      let line='';
      for(const char of para){
        if(line && measure.measureText(line+char).width>w*.94){
          result.push(line);
          line='';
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
    const output=[];
    const shape=(kind,x,y,w,h,fill,radius=0)=>output.push({kind,x,y,w,h,fill,radius});
    const rect=(...args)=>shape('rect',...args);
    function text(role,content,x,y,w,h,start,color,bold=false,align='left'){
      if(!content)return;
      let size=start,lines;
      do {
        lines=wrap(content,w,size,bold);
        if(lines.length*size*1.35<=h || size<=12) break;
        size-=1;
      }while(true);
      const overflow=lines.length*size*1.35>h+1;
      output.push({kind:'text',role,x,y,w,h,size,color,bold,align,text:lines.join('\n'),overflow});
    }
    const art=(y,h)=>output.push({kind:'landscape',src:ART[t],x:0,y,w:1280,h});
    const cover=s.layout==='cover', end=s.layout==='end', m=s.media;
    rect(0,0,1280,720,paper);
    if(cover&&!m){
      art(292,428);
      rect(578,64,124,6,accent,3);
      text('title',s.title,58,82,1164,150,92,ink,true,'center');
      text('subtitle',s.subtitle,86,233,1108,80,43,accent,true,'center');
      text('body',s.body,136,320,1008,126,33,ink,false,'center');
    }else{
      const bottom=m?.position==='bottom' && m.type!=='audio', audio=m?.type==='audio';
      const side=m&&!bottom&&!audio;
      const left=side&&m.position==='left';
      const center=!m && end;
      const start=left?650:78;
      const width=side?555:1124;
      if(!m)art(cover?340:505,cover?380:215);
      if(audio)art(568,152);
      rect(0,0,1280,10,accent);
      text('title',s.title,78,35,1016,99,58,ink,true);
      rect(1105,56,105,52,tint,24);
      text('page',(index+1)+' / '+total,1105,56,105,52,25,ink,true,'center');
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
          rect(78,186,1124,99,tint,20);
          text('subtitle',s.subtitle,110,190,1060,90,42,ink,true,center?'center':'left');
        }
        const y=noSub?182:305;
        text('body',s.body,110,y,1060,(audio?498:560)-y,46,ink,false,center?'center':'left');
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
        output.push({kind:'media',x,y,w,h,fill:tint});
      }
    }
    return output;
  };
})();
