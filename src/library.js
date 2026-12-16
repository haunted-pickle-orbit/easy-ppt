// 课题中的主体与场景分别查找。教材篇目优先用人工标注，防止把比喻或同音字当作动物。
window.Library=(()=>{
  const names={none:'仅背景',...Subjects.labels};
  const lessons={
    动物王国开大会:'fox tiger',小狗学叫:'fox',景阳冈:'tiger',宿新市徐公店:'butterfly',清平乐村居:'lotus',
    小马过河:'pony ox squirrel',小公鸡和小鸭子:'duck',小青蛙:'frog',小蝌蚪找妈妈:'tadpole frog',青蛙卖泥塘:'frog',坐井观天:'frog bird',
    小猴子下山:'monkey',守株待兔:'rabbit',大象的耳朵:'elephant',曹冲称象:'elephant',乌鸦喝水:'crow',燕子:'swallow',猫:'cat',
    白鹅:'goose',花牛歌:'ox',牛和鹅:'goose ox',麻雀:'bird',灰雀:'bird',雪孩子:'rabbit',纸船和风筝:'squirrel',
    小松鼠:'squirrel',蝴蝶的家:'butterfly',珍珠鸟:'bird',比尾巴:'monkey rabbit squirrel duck',荷叶圆圆:'frog fish',
    '树和喜鹊':'bird',小壁虎借尾巴:'fish ox swallow',小池:'',小马:'pony',江南:'fish',三衢道中:'bird'
  };
  const terms={pony:/小马驹|小马(?!虎|达)/,ox:/老牛|黄牛|小牛|水牛|奶牛/,squirrel:/松鼠/,rabbit:/小兔|白兔|兔子|野兔/,fox:/狐狸/,crow:/乌鸦/,frog:/青蛙|小蛙/,cat:/小猫|花猫|猫咪|家猫/,elephant:/大象|小象/,duck:/鸭子|小鸭|野鸭/,goose:/白鹅|大鹅|小鹅/,swallow:/燕子|春燕/,tiger:/老虎|小虎(?!队)/,monkey:/猴子|小猴/,fish:/小鱼|鱼儿|金鱼/,butterfly:/蝴蝶/,tadpole:/蝌蚪/,bird:/小鸟|鸟儿|麻雀|灰雀/};
  const valid=k=>typeof k==='string'&&Object.hasOwn(names,k);
  function matches(c){
    const title=String(c?.title||'').replace(/[《》\s]/g,'');
    const more=Subjects.matches(c,title);
    if(Object.hasOwn(lessons,title))return [...lessons[title].split(' ').filter(Boolean),...more];
    if(c?.id||c?.eventId||/表里的生物|一只窝囊的大老虎|一匹出色的马|牵牛星|田忌赛马/.test(title))return more;
    return [...Object.keys(terms).filter(k=>terms[k].test(title)).sort((a,b)=>title.search(terms[a])-title.search(terms[b])),...more];
  }
  const selected=c=>valid(c.animal)?c.animal:matches(c)[0]||'none';
  const image=k=>k==='none'?'<i class="noAnimal"></i>':`<i style="background-image:var(--animal-${k})"></i>`;
  const options=c=>[...new Set([...matches(c),'none',...Object.keys(names)])];
  function figure(d,layout,media,theme){
    const k=d.animal;if(!valid(k)||k==='none')return;
    const cover=layout==='cover'&&!media;
    const small=['squirrel','frog','butterfly','tadpole','fish','bird','swallow'].includes(k);
    const ratio=RATIOS[k],size=(d.animalSize||100)/100;
    const max=cover?275:media?105:198;
    const h=Math.min(max,max*.84*(small?.74:1)*size,(cover?395:265)/ratio),w=h*ratio;
    const right=d.animalSide==='right'||(media?.position==='left'&&!d.animalSide);
    const inset=['tadpole','fish'].includes(k)?(cover?345:355):cover?94:75;
    const x=right?1280-w-inset:inset;
    const flying=['swallow','butterfly'].includes(k);
    const y=(cover?687:704)-h-(flying&&!media?(cover?100:55):0);
    return Subjects.position({kind:'animal',src:FIGURES[k],key:k,x,y,w,h},layout,media,theme);
  }
  function figures(d,layout,media,theme){
    const primary=figure(d,layout,media,theme);
    if(!primary)return [];
    if(!d.partners?.length)return [primary];
    // 把同一组动物的脚放在同一高度，方便比较个头。尺寸是课堂示意，非生物比例尺。
    const scale={elephant:1,ox:.97,tiger:.86,pony:.73,monkey:.56,fox:.53,goose:.48,cat:.4,duck:.38,rabbit:.37,squirrel:.32,tadpole:.24};
    const keys=[d.animal,...d.partners].sort((a,b)=>(scale[b]||.29)-(scale[a]||.29));
    const cover=layout==='cover'&&!media,baseline=cover?674:689;
    const max=media?81:cover?224:185;
    const shapes=keys.map(key=>{
      const h=Math.min(max*1.22,max*(scale[key]||.29)/(scale[keys[0]]||.29)*(d.animalSize||100)/100);
      return {key,h,w:h*RATIOS[key]};
    });
    const factor=Math.min(1,(cover?532:452)/shapes.reduce((n,s)=>n+s.w,0));
    const right=d.animalSide==='right'||(media?.position==='left'&&!d.animalSide);
    let edge=43;
    return shapes.map(({key,w,h})=>{
      w*=factor;h*=factor;
      const x=right?1280-edge-w:edge;
      edge+=w+10;
      return {kind:'animal',src:FIGURES[key],key,x,y:baseline-h,w,h};
    });
  }
  function tile(k,c,a){
    const on=k===c.theme;
    return `<button data-act="${a}" data-v="${k}" style="background-image:var(--${k},none)" class="swatch ${on?'chosen':''}" aria-pressed="${on}"><span>${styles[k][0]}<small>${themeUsage[k]}</small></span>${Lesson.recommend(c)===k&&!c.eventId?'<b>推荐</b>':''}</button>`;
  }
  function pickers(c){
    const k=selected(c);
    return `<div class="pickers">
      <button data-act="animals"><span class="animalThumb">${image(k)}</span><span>${Subjects.group(k)||'素材'}库<strong>${names[k]}</strong></span>${icon('ChevronRight',17)}</button>
      <button data-act="environments"><span class="sceneThumb" style="background-image:var(--${c.theme},none)"></span><span>环境库<strong>${styles[c.theme][0]}</strong></span>${icon('ChevronRight',17)}</button>
    </div>`;
  }
  function wizard(c){
    const t=Lesson.recommend(c),k=matches(c)[0]||'none',auto=c.theme===t&&selected(c)===k;
    const row=[...new Set([t,c.theme,'ink','paper',...(k!=='none'?['river','forest','meadow']:['bamboo','study','science'])])].slice(0,5);
    return `<div class="row between"><strong>搭配插画</strong>${auto?'<small>人物、动植物、日月和背景可以分开换</small>':btn('resetPair','恢复推荐','Undo2','link')}</div>
    <div class="pairBox">${pickers(c)}<div class="why"><b>推荐　${k==='none'?'':names[k]+' ＋ '}${styles[t][0]}</b><small>${esc(Lesson.reason(c))}</small></div></div>
    <div class="themes">${row.map(t=>tile(t,c,'theme')).join('')}</div>`;
  }
  const current=()=>{
    if(S.step!==6)return S.ctx;
    const s=S.slides[S.index];return {...S.ctx,theme:s.theme,animal:s.design?.animal||'none'};
  };
  function panel(){
    const c=current(),s=S.slides[S.index],d=cleanDesign(s.design);
    const left=d.animalSide!=='right';
    const partners=d.partners||[];
    return `<div class="row between"><strong>本页插画</strong>${btn('allPair','组合应用到全部页',null,'link')}</div>${pickers(c)}
      ${c.animal!=='none'?`<div class="partners">${partners.map(k=>`<button data-act="removePartner" data-v="${k}" title="移除${names[k]}">${names[k]} ${icon('X',14)}</button>`).join('')}${partners.length<2?btn('partner','添加同伴','Plus','link'):''}</div>`:''}
      ${c.animal!=='none'?`<div class="figureOptions"><label>位置<select data-design="animalSide"><option value="left" ${left?'selected':''}>左侧</option><option value="right" ${left?'':'selected'}>右侧</option></select></label><label>大小<select data-design="animalSize">${[60,80,100,120].map(v=>`<option value="${v}" ${(d.animalSize||100)===v?'selected':''}>${v}%</option>`).join('')}</select></label></div>`:''}`;
  }
  let mode;
  function act(a,v){
    const c=current(),s=S.slides[S.index],editor=S.step===6;
    const tab=a==='figureTab'?v:Subjects.group(selected(c))||'动物';
    if(a==='figureTab')a=mode;
    if(a==='partner'||a==='animals'||a==='environments'){
      mode=a;
      const animals=a!=='environments',matched=matches(c);
      const keys=[...new Set([c.theme,...(!c.eventId?[Lesson.recommend(c)]:[]),...Object.keys(styles)])];
      const choices=options(c).filter(k=>k==='none'||Subjects.group(k)===tab).filter(k=>a!=='partner'||(k!=='none'&&k!==c.animal&&!s.design?.partners?.includes(k)));
      const list=animals?choices.map(k=>`<button class="animalTile ${selected(c)===k?'chosen':''}" data-act="${a==='partner'?'addPartner':'chooseAnimal'}" data-v="${k}" aria-pressed="${selected(c)===k}">${image(k)}<span>${names[k]}</span>${matched.includes(k)?'<small>课文相关</small>':''}</button>`).join(''):keys.map(k=>tile(k,c,'chooseEnv')).join('');
      const tabs=Object.keys(Subjects.sets).map(n=>`<button data-act="figureTab" data-v="${n}" aria-pressed="${n===tab}">${n}</button>`).join('');
      dialog(animals?tab+'库':'环境库',`<p>${editor?'选择后只改变这一页。':'选择后用于整套课件，生成后也能逐页调整。'}${animals?'保留当前环境。':'保留当前主体。'}</p>${animals?'<div class="shelfTabs">'+tabs+'</div>':''}<div class="${animals?'animals':'themes'}">${list}</div>`);
      $('#modal').classList.add('library');$('#modal').scrollTop=0;return;
    }
    if(a==='allPair'){
      if(!editor||!confirm('把本页插画、位置、大小和环境用于全部页？每页的文字、版式和素材会保留。'))return;
      const d=cleanDesign(s.design);
      for(const page of S.slides){
        page.theme=c.theme;
        page.design={...cleanDesign(page.design),animal:c.animal,partners:d.partners?.slice(),animalSide:d.animalSide,animalSize:d.animalSize,art:d.art??s.layout!=='simple'};
        delete page.design.background;
      }
      for(const ctx of [S.original,S.ctx])Object.assign(ctx,{theme:c.theme,animal:c.animal});
    }else if(a==='resetPair'){
      S.ctx.theme=Lesson.recommend(c);delete S.ctx.animal;delete S.ctx.template;delete S.ctx.custom;
    }else{
      closeDialog();
      const d=editor?s.design=cleanDesign(s.design):c;
      if(a==='chooseAnimal'&&valid(v)){d.animal=v;delete d.partners;if(editor&&v!=='none')d.art=true}
      if(a==='addPartner'&&valid(v)&&v!=='none'){(d.partners??=[]).push(v);d.art=true}
      if(a==='removePartner')d.partners=d.partners.filter(k=>k!==v);
      if(a==='chooseEnv'&&Object.hasOwn(styles,v)){
        if(editor){s.theme=v;delete d.background;delete d.template;d.art=true}
        else {c.theme=v;delete c.template;delete c.custom}
      }
    }
    if(editor)changed();
    paint();
  }
  return {names,valid,matches,selected,wizard,panel,figures,act};
})();
