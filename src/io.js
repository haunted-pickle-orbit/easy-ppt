// 课件和素材仅在本机读写。导入草稿时只还原白名单字段。
window.Disk = (() => {
  const types={mp4:'video/mp4',mp3:'audio/mpeg',wav:'audio/wav',m4a:'audio/mp4',png:'image/png',jpeg:'image/jpeg',jpg:'image/jpeg',gif:'image/gif'};
  const extension=name=>name.split('.').pop().toLowerCase();
  const urls=new Map();
  const getUrl=file=>{
    if(!urls.has(file))urls.set(file,URL.createObjectURL(file));
    return urls.get(file);
  };
  function gc(slides) {
    const alive=new Set(slides.flatMap(s=>Layers.media(s).map(m=>m.file)));
    for(const [file,url] of urls) if(!alive.has(file)){URL.revokeObjectURL(url);urls.delete(file)}
  }
  const cleanName=name=>String(name||'语文课件').replace(/[\\/:*?"<>|\x00-\x1f]/g,'').slice(0,60).trim()||'课件';
  async function save(blob,name,share=false) {
    if(window.HaoduNative?.save)return HaoduNative.save(blob,name,share);
    if(share&&navigator.share)return navigator.share({files:[new File([blob],name,{type:blob.type})]});
    const url=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=url; a.download=name; document.body.append(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
  }
  const fileData=file=>new Promise((resolve,reject)=>{
    const rd=new FileReader();
    rd.onload=()=>resolve(rd.result.split(',')[1]);
    rd.onerror=()=>reject(Error('素材读取失败，请重新选择。'));
    rd.readAsDataURL(file);
  });
  async function media(file,position='right',validate=true){
    const mime=types[extension(file.name)];
    if(!mime || typeof mime!=='string')throw Error('请选择 MP4、MP3、M4A、WAV、PNG、JPG 或 GIF。');
    if(file.size>60*1024*1024 || !file.size)throw Error('请选择非空且不超过 60 MB 的素材。');
    const type=mime.split('/')[0];
    if(file.type!==mime)file=new File([file],file.name,{type:mime});
    const result={file,name:file.name,type,position:['left','right','bottom'].includes(position)?position:'right'};
    const node=document.createElement(type==='image'?'img':type);
    await new Promise((resolve,reject)=>{
      let timer=setTimeout(fail,25000);
      function done(){
        clearTimeout(timer);
        result.width=node.naturalWidth||node.videoWidth;
        result.height=node.naturalHeight||node.videoHeight;
        resolve();
      }
      function fail(){
        clearTimeout(timer);
        if(validate)reject(Error('素材无法在浏览器中打开，请换成常用的 MP4（H.264）、MP3 或图片格式。'));
        else{result.unreadable=true;resolve()}
      }
      node.onerror=fail;
      node.preload='metadata';
      node[type==='image'?'onload':'onloadedmetadata']=done;
      node.src=getUrl(file);
    });
    return result;
  }
  const fields=['grade','term','unitIndex','unit','title','kind','focus','id','goal','theme','excerpt','count','edition','group','eventId','host','animal','taskId','template','custom'];
  function context(ctx) {
    const copy={};
    for(const k of fields){
      if(typeof ctx[k]==='string')copy[k]=ctx[k].slice(0,k==='excerpt'?5000:180);
      if(typeof ctx[k]==='number'&&Number.isInteger(ctx[k]))copy[k]=ctx[k];
    }
    return copy;
  }
  const MAX=90*1024*1024;
  function totalBytes(slides){
    return slides.flatMap(Layers.media).reduce((sum,m)=>sum+(m.file?.size||0),0);
  }
  async function draft(slides,ctx,share=false){
    return save(await makeDraft(slides,ctx),cleanName(ctx.title)+'.haodu',share);
  }
  async function makeDraft(slides,ctx){
    if(totalBytes(slides)>MAX)throw Error('草稿的素材合计不能超过 90 MB，请压缩大文件后再试。');
    const copy=[];
    for(const s of slides){
      const data=[];
      for(const m of Layers.media(s))data.push({name:m.name,position:m.position,data:await fileData(m.file)});
      copy.push({...s,media:data.shift()||null,attachments:data});
    }
    const json=JSON.stringify({format:'haodu/1',ctx:context(ctx),slides:copy});
    return new Blob([json],{type:'application/octet-stream'});
  }
  async function open(file){
    const ext=extension(file.name);
    if(ext==='pptx'){
      const slides=await PPT.importDeck(file);
      if(!slides.length)throw Error('没有读到幻灯片。');
      for(const [i,s] of slides.entries()){
        Object.assign(s,Design.restore(s.haoduDesign,s.extras,i));delete s.haoduDesign;
        const items=[];
        for(const m of Layers.media(s)){
          const item=await media(m.file,m.position,false);items.push(item);
          if(item.unreadable)(slides.warnings??=[]).push('第 '+(i+1)+' 页媒体在本机不能预览。');
        }
        s.media=items.shift()||null;s.attachments=items;
      }
      return {slides,ctx:{title:file.name.slice(0,-5),theme:slides[0].theme,count:slides.length}};
    }
    if(ext!=='haodu')throw Error('请导入 .pptx 或 .haodu 文件，老版 .ppt 请先另存为 .pptx。');
    if(file.size>135*1024*1024)throw Error('草稿过大。');
    const obj=JSON.parse(await file.text());
    if(obj?.format!=='haodu/1'||!Array.isArray(obj.slides)||!obj.slides.length||obj.slides.length>80)throw Error('这不是可用的昊好读草稿。');
    const ctx=context(obj.ctx||{}),slides=[];
    if(!Object.hasOwn(styles,ctx.theme))ctx.theme='bamboo';
    if(!Library.valid(ctx.animal))delete ctx.animal;
    if(!Events.list.some(e=>e.id===ctx.eventId))delete ctx.eventId;
    if(ctx.grade&&!Graph.book(ctx.grade,ctx.term)?.units?.[ctx.unitIndex])delete ctx.grade;
    for(const row of obj.slides){
      const s=Design.restore(row,row.extras,slides.length);
      for (const k of ['title','subtitle','body','notes'])s[k]=String(row[k]||'').slice(0,20000);
      if(row.attachments&&(!Array.isArray(row.attachments)||row.attachments.length>11))throw Error('草稿的单页素材过多。');
      for(const {name,data,position} of Layers.media(row)){
        if(typeof name!=='string'||name.length>256||typeof data!=='string'||data.length>85*1024*1024)throw Error('草稿中的媒体信息不完整。');
        const raw=atob(data),arr=new Uint8Array(raw.length);
        for(let i=0;i<arr.length;i++)arr[i]=raw.charCodeAt(i);
        const item=await media(new File([arr],name),position,false);
        if(!s.media)s.media=item;else (s.attachments??=[]).push(item);
      }
      slides.push(s);
      if(totalBytes(slides)>MAX)throw Error('草稿中素材合计超过 90 MB。');
    }
    return {slides,ctx};
  }
  return {getUrl,gc,cleanName,save,media,draft,makeDraft,open,extension,totalBytes,MAX,context};
})();
