// 每一条指定插画环境、构图、字形与预览课题。课堂内容始终来自用户当前选择。
window.Templates=(()=>{
  const catalog={
    ink:['水墨长卷','ink','scroll','楷体','山水入画','mountain'],
    dusk:['月夜诗笺','dusk','poem','楷体','静夜思','fullMoon'],
    peach:['春日花信','peach','letter','宋体','春天的信','swallow'],
    pond:['夏日荷塘','pond','poem','楷体','荷花','whiteLotus'],
    autumn:['秋叶手账','autumn','notebook','宋体','秋天的雨','maple'],
    snow:['冬日初雪','snow','frame','黑体','雪孩子','snowflake'],
    river:['清溪童话','river','picture','微软雅黑','小马过河','pony'],
    forest:['森林伙伴','forest','dialogue','黑体','森林里的故事','squirrel'],
    sea:['海洋世界','sea','bubbles','微软雅黑','海底世界','fish'],
    space:['星空宇宙','space','orbit','黑体','探索宇宙','stars'],
    festival:['灯火迎春','festival','festival','宋体','春节联欢','none'],
    bamboo:['国风山水','bamboo','seal','楷体','山水之间','boat'],
    campus:['校园日记','campus','notebook','微软雅黑','校园生活','pupil'],
    chalk:['黑板粉笔','paper','chalk','楷体','今天学什么','none'],
    sunrise:['田园风光','sunrise','panorama','宋体','田园四季','farmer'],
    history:['红色记忆','history','banner','黑体','红船故事','none'],
    picture:['儿童绘本','meadow','picture','黑体','故事里的朋友','rabbit'],
    pinyin:['拼音识字','paper','pinyin','微软雅黑','一起来拼读','none'],
    grid:['书法田字格','paper','grid','楷体','写好汉字','none'],
    calm:['简约护眼','paper','calm','微软雅黑','静心阅读','none'],
    science:['科普探索','science','lab','黑体','观察与发现','none'],
    watch:['怀表探秘','watch','watch','微软雅黑','表里的生物','none'],
    court:['古文书院','court','scroll','楷体','文言文阅读','sage'],
    lake:['池边观察','lake','bubbles','微软雅黑','池塘里的故事','frog'],
    moon:['月满中秋','moon','poem','楷体','月圆中秋','none'],
    gala:['星光跨年','gala','orbit','黑体','元旦晚会','none'],
    party:['缤纷迎新','party','dialogue','微软雅黑','元旦联欢','none'],
    lion:['瑞狮贺岁','lion','festival','黑体','新春联欢','none'],
    national:['锦绣中华','national','banner','黑体','国庆主题班会','none'],
    pledge:['晨光誓言','pledge','frame','黑体','我们的誓言','none'],
    service:['致敬军人','service','banner','黑体','致敬军人','none'],
    study:['古籍精读','study','seal','宋体','打开书卷','scholar'],
    indigo:['星夜想象','indigo','letter','楷体','星夜漫读','crescent']
  };
  const valid=id=>typeof id==='string'&&Object.hasOwn(catalog,id);
  const font=id=>valid(id)?catalog[id][3]:null;
  function compose({s,d,t,cover,end,rect,shape,text,art,pageNo,output}){
    if(!valid(d.template)||d.blank)return false;
    const kind=catalog[d.template][2];
    if(kind==='watch')return false;
    let [,ink,accent,tint]=styles[t];
    const center='center',left='left',white='#ffffff';
    const oval=(x,y,w,h,c)=>shape('ellipse',x,y,w,h,c);
    const title=(x,y,w,h,size=cover?82:59,col=ink,align=left)=>text('title',s.title,x,y,w,h,size,col,true,align);
    const sub=(x,y,w,h,size=41,col=accent,align=left)=>text('subtitle',s.subtitle,x,y,w,h,size,col,true,align);
    const body=(x,y,w,h,size=cover?34:43,col=ink,align=left)=>text('body',s.body,x,y,w,h,size,col,false,align);
    const painted=!['grid','pinyin','chalk','calm'].includes(kind);
    if(painted)art(cover?294:443,cover?426:277);
    const band=(x,y,w,h,c=tint,r=14)=>rect(x,y,w,h,c,r);
    const rule=(x,y,w,c=accent)=>rect(x,y,w,4,c);
    const centered=(y=40)=>{title(198,y,822,130,cover?88:64,ink,center);sub(104,y+137,1072,94,40,accent,center);body(134,y+238,1012,cover?126:185,cover?34:43,ink,center)};
    const stamp=(x,y)=>{rect(x,y,46,52,'#ab4330',4);rect(x+5,y+5,36,42,'#fff7e6');rect(x+9,y+9,28,34,'#ab4330')};
    switch(kind){
      case 'scroll':
        for(const x of [44,1211]){band(x,31,20,420,'#947451',8);band(x-3,50,26,380,'#d5bd8e',2)}
        rect(65,53,1145,2,'#af9264');stamp(1034,89);centered(70);break;
      case 'poem':
        rule(485,46,124);rule(671,46,124);oval(630,36,20,20,accent);
        title(182,61,916,128,cover?94:67,ink,center);sub(130,195,1020,73,39,accent,center);
        body(140,277,1000,cover?128:196,cover?35:53,ink,center);break;
      case 'letter':
        band(84,54,12,335,accent,6);rule(135,195,780,tint);
        title(132,60,961,119);sub(135,213,1035,81);body(135,302,1015,cover?103:162);break;
      case 'notebook':
        for(let i=0;i<8;i++)oval(46,44+i*57,18,18,tint);
        rect(97,24,3,464,accent);
        for(let y=165;y<465;y+=94)rect(114,y,1048,2,tint);
        title(146,35,935,116);sub(146,172,1020,84);body(146,264,1010,cover?135:184);break;
      case 'frame':
        band(72,44,984,130,tint,30);band(80,52,968,114,white,23);
        title(116,55,902,106);sub(100,189,1080,86);body(100,288,1080,cover?116:168);break;
      case 'picture':
        band(76,62,90,13,accent,6);band(181,62,42,13,tint,6);
        title(76,87,1015,121);sub(78,211,1110,84);
        body(cover?365:325,301,845,cover?122:150,cover?34:42,ink,'right');break;
      case 'dialogue':
        title(87,35,995,126);band(76,178,490,225,tint,38);
        oval(129,393,38,38,tint);oval(110,435,17,17,tint);
        sub(98,186,446,201,43,accent,center);body(601,169,596,cover?226:267);break;
      case 'bubbles':
        for(const [x,y,r] of [[58,44,53],[137,97,27],[33,147,19],[1140,245,71],[1098,326,22]]){
          oval(x,y,r,r,tint);oval(x+r*.23,y+r*.18,r*.24,r*.24,white)
        }
        title(184,35,890,132,cover?83:59,ink,center);sub(98,176,975,85,40,accent,center);body(122,274,950,cover?132:183,42,ink,center);break;
      case 'orbit':
        band(0,0,1280,161,ink,0);oval(53,38,85,85,accent);oval(69,52,45,45,'#f2ce7b');
        title(170,17,910,128,cover?77:58,white);sub(97,186,1094,86);body(97,284,1080,cover?126:163);break;
      case 'festival':
        for(const x of [94,1044]){rect(x+33,0,4,78,accent);oval(x,66,70,92,accent);rect(x+28,150,14,34,'#d19a45')}
        title(175,49,855,130,cover?85:62,ink,center);sub(116,193,1048,79,40,accent,center);
        rule(385,278,510,'#c79c54');body(109,294,1062,cover?108:155,40,ink,center);break;
      case 'seal':
        stamp(93,82);title(173,49,901,119);rect(104,185,2,217,accent);
        sub(147,179,1048,94);body(147,284,1025,cover?120:167);break;
      case 'chalk':
        output[0].fill=d.background||'#17483c';
        for(const y of [9,693])rect(0,y,1280,17,'#b69773');
        band(956,676,89,13,'#f7f4e5',6);band(1061,676,55,13,'#f5d08d',6);
        title(94,62,957,144,cover?93:65,white);rule(90,214,1080,'#94c7a8');
        sub(95,238,1080,123,48,'#ffe29b');body(95,374,1080,254,49,'#f9fcf5');break;
      case 'panorama':
        title(90,23,990,127);rule(88,160,165);
        sub(84,179,1093,89,40,accent,'right');body(210,278,964,cover?119:156,40,ink,'right');break;
      case 'banner':
        rect(0,0,55,407,ink);rect(65,0,7,407,'#d6a550');
        title(126,57,953,124);band(120,192,1062,89,tint,3);
        sub(144,194,1014,85);body(132,294,1030,cover?109:155);break;
      case 'grid':
        for(const y of [69,344]){
          const x=92,r=235,c='#ab5144';
          for(const k of [0,r]){rect(x+k,y,3,r,c);rect(x,y+k,r+3,3,c)}
          for(let i=0;i<r;i+=18){rect(x+i,y+r/2,9,2,c);rect(x+r/2,y+i,2,9,c)}
        }
        title(397,63,690,146);sub(402,229,794,116);body(403,360,792,245,49);break;
      case 'pinyin':
        title(92,33,980,121);
        for(let i=0;i<4;i++)rect(86,180+i*51,1102,3,i===1||i===2?'#df9689':'#b54c3e');
        sub(95,192,1085,124,66,ink,center);body(92,368,1097,258,57,ink,center);break;
      case 'calm':
        output[0].fill=d.background||'#eaf2e4';
        rect(79,68,16,92,'#55906c');title(131,40,904,145,cover?77:54,'#244e38');
        sub(102,209,1082,101,44,'#357353');body(102,322,1060,290,51,'#244e38');break;
      case 'lab':
        band(0,0,1280,16,ink,0);title(72,39,984,119);
        band(72,176,1128,102,tint);oval(99,207,34,34,accent);sub(152,179,1024,92);
        body(151,286,1008,cover?121:162);break;
      default:return false;
    }
    pageNo();return true;
  }
  function choose(s,id){
    const [,theme]=catalog[id];s.theme=theme;
    const d=s.design=cleanDesign(s.design);
    delete d.blank;delete d.background;d.template=id;d.art=true;
    for(const key of ['title','subtitle','body'])if(!Layers.locked(key,s))delete d.boxes[key];
  }
  function sample(id,c){
    const [name,theme,,,lesson,figure]=catalog[id];
    const match=c?.theme===theme;
    const s={title:match&&c?.title||lesson,subtitle:match&&c?.goal||name,body:'',theme,layout:'cover',
      design:{animal:match&&c?.title?Library.selected(c):figure,template:id,boxes:{}}};
    return Editor.canvasAt(0,false,s);
  }
  const label=c=>c.custom?'我的模板':valid(c.template)?catalog[c.template][0]:styles[c.theme][0];
  const opener=c=>`<div class="templateBar">${btn('templates','选择完整模板','Presentation','plain')}<span>${label(c)}</span></div>`;
  const recommend=c=>valid(c.theme)?c.theme:'calm';
  function step(c){
    return `<div class="settings">${Library.wizard(c)}<div class="pickExample">${sample(valid(c.template)?c.template:recommend(c),c)}</div>${opener(c)}</div>`;
  }
  const favoriteKey='haodu.favorite';
  function favorites(){try{return new Set(JSON.parse(localStorage.getItem(favoriteKey)||'[]').filter(valid))}catch{return new Set()}}
  let favOnly=false;
  function gallery(){
    const c=S.step===6?{...S.ctx,theme:S.slides[S.index].theme}:S.ctx;
    const fav=favorites(),key=recommend(c);
    const ids=[...new Set([key,...fav,...Object.keys(catalog)])].filter(k=>!favOnly||fav.has(k));
    dialog('课件模板',`<div class="quick">${btn('tplFilter',favOnly?'全部模板':'我的收藏',null,'plain')}${btn('tplMine','自制模板',null,'plain')}
      ${btn('tplLoad','导入模板',null,'plain')}${S.step===6?btn('tplSave','存为模板',null,'primary'):''}</div>
      <p>${S.step===6?'选择后可以应用到本页或全部页，文字保留。':'选课后可套用模板，星标保存在当前设备。'}</p>
      <div class="templateGrid">${ids.map(id=>`<div class="templateCard"><button data-act="tplChoose" data-v="${id}">${sample(id,c)}<span>${key===id&&c.title?'推荐 · ':''}${catalog[id][0]}</span></button><button class="star" data-act="tplFav" data-v="${id}" aria-pressed="${fav.has(id)}" aria-label="收藏${catalog[id][0]}">${fav.has(id)?'★':'☆'}</button></div>`).join('')||'点击模板旁的星号即可收藏。'}</div>`);
    $('#modal').classList.add('templateModal');Editor.bindArt($('#modal'));
  }
  async function mine(){
    const rows=await Mobile.list('template');
    dialog('自制模板',`<div class="quick">${btn('templates','全部模板',null,'plain')}${btn('tplLoad','导入模板',null,'plain')}</div><p>选择后可以把版式、形状和素材应用到新课件。已有的照片、音视频和课文文字会优先保留。</p>
    ${rows.map(r=>`<div class="bookRow"><button data-act="tplChoose" data-v="${r.id}">${esc(r.name)} · ${r.count} 页</button><button class="danger" data-act="tplDelete" data-v="${r.id}">删除</button></div>`).join('')||'可导入 .pptx 或 .haodu，也可在编辑时存为模板。'}`);
  }
  async function importFile(file){
    const {slides,ctx}=await Disk.open(file);
    await Mobile.add('template',Disk.cleanName(file.name.replace(/\.[^.]+$/,'')),await Disk.makeDraft(slides,ctx),slides.length);
    Disk.gc(S.slides);await mine();
    if(slides.warnings?.length)$('#modal .dialogtop').insertAdjacentHTML('afterend','<p>'+esc(slides.warnings.slice(0,3).join(' '))+'</p>');
  }
  async function applyTo(deck,c,offset=0){
    if(c.custom){
      const file=await Mobile.get(c.custom);
      if(!file)throw Error('找不到对应的自制模板，请重新选择。');
      const {slides}=await Disk.open(new File([file],'自制.haodu'));
      const result=deck.map((s,i)=>{
        const base=slides[(i+offset)%slides.length],d=cleanDesign(base.design);
        const next={...s,theme:base.theme,layout:base.layout,design:d};
        if(!s.media){next.media=base.media;next.attachments=base.attachments}
        return next;
      });
      if(Disk.totalBytes(result)+(deck.length===1&&S.slides.includes(deck[0])?Disk.totalBytes(S.slides)-Disk.totalBytes(deck):0)>Disk.MAX)throw Error('模板中的素材较大，请先减少素材。');
      result.forEach((s,i)=>Object.assign(deck[i],s));
    }else if(valid(c.template))for(const s of deck)if(!s.design?.blank||s.title||s.body||S.step===6)choose(s,c.template);
  }
  async function act(a,id){
    switch(a){
      case 'templates':favOnly=false;return gallery();
      case 'tplFilter':favOnly=!favOnly;return gallery();
      case 'tplMine':return mine();
      case 'tplLoad':return dialog('导入自制模板',`<p>支持昊好读草稿或 PPTX。其他软件制作的课件会提取可识别的版式与素材，无法完全还原母版、图表与动画。请先预览。</p>${btn('tplFile','选择模板文件','FolderOpen','primary')}`);
      case 'tplFile':closeDialog();return $('#loadTemplate').click();
      case 'tplSave':return dialog('保存自制模板',`<label class="field">模板名称<input id="styleName" value="${esc(S.ctx.title)}" maxlength="60"></label><p>当前课件作为模板副本保存在本机。套用时使用版式、形状和素材，保留新课的文字。</p>${btn('tplStore','保存','Save','primary')}`);
      case 'tplStore':await Mobile.add('template',Disk.cleanName($('#styleName').value),await Disk.makeDraft(S.slides,S.original),S.slides.length);return mine();
      case 'tplDelete':if(confirm('删除这个自制模板？')){await Mobile.remove(id);return mine()}return;
      case 'tplFav':{
        const set=favorites();set.has(id)?set.delete(id):set.add(id);localStorage.setItem(favoriteKey,JSON.stringify([...set]));
        const star=$('#modal [data-act=tplFav][data-v="'+id+'"]');
        star.textContent=set.has(id)?'★':'☆';star.setAttribute('aria-pressed',set.has(id));return;
      }
      case 'tplChoose':
        if(S.step===6)return dialog('应用模板',`<p>会更新版式，保留当前课文文字。可用撤销恢复。</p><div class="quick"><button class="primary" data-act="tplPage" data-v="${id}">仅此页</button><button class="plain" data-act="tplAll" data-v="${id}">全部页</button></div>`);
        if(S.step!==4){closeDialog();return notify('选好课文后，在模板步骤中使用这套模板。')}
        if(valid(id)){S.ctx.template=id;S.ctx.theme=catalog[id][1];delete S.ctx.custom}
        else{S.ctx.custom=id;delete S.ctx.template}
        closeDialog();return paint();
      case 'tplPage':case 'tplAll':{
        const one=a==='tplPage';
        await applyTo(one?[S.slides[S.index]]:S.slides,valid(id)?{template:id}:{custom:id},one?S.index:0);
        closeDialog();Disk.gc(S.slides);changed();paint();return;
      }
    }
  }
  return {valid,font,compose,step,act,importFile,applyTo,opener,catalog,recommend};
})();
