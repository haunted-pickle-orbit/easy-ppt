// 课堂任务均为自拟教学建议。篇名和主问题来自本地目录，字义及原句以老师手中的课本为准。
// 参阅人教社《小学语文》文言文教学研究、四上与五下同步字词学习手册目录
// https://www.pep.com.cn/bks/xxyw/jzjd/202506/W020250608627762647437.pdf
// https://www.pep.com.cn/products/zhytu/gjshnj/csxp/tbzc/202306/t20230628_1984166.shtml
// https://www.pep.com.cn/products/zhytu/gjshnj/csxp/tbzc/202306/t20230629_1984172.shtml
// 六上新版增收文言《曹冲称象》 https://news.iqilu.com/shandong/yuanchuang/2026/0904/5941981.shtml
window.TaskBank = (() => {
  'use strict';
  const name = v => String(v||'').trim().replace(/^《(.+)》$/,'$1');
  const len = s => Array.from(s).length;
  // 每课四条，依次练习朗读、释义、找依据和用自己的话复述。
  const classics = new Map();
  function unit(title,read,explain,prove,retell,hint) {
    classics.set(title,{steps:[read,explain,prove,retell],hint});
  }
  unit('司马光',
    '读出紧急/哪一处节奏可以加快？/圈出孩子落水后的动作/把众人和司马光的反应对读',
    '认一认“瓮”/孩子掉进了什么地方？/看注释，指一指图中的瓮/说说水和孩子的位置',
    '谁想到了办法/哪些动作改变了结果？/找出司马光做的两件事/联系水流出来后的情形说一说',
    '把人物说清楚/谁落水，又是谁想办法？/先交代地点和险情/再讲司马光的行动和结果',
    '请孩子把省略的称呼补进讲述，分清落水的孩子、其他孩子和司马光。');
  unit('守株待兔',
    '读出转折/从哪一句开始写等待？/分别读撞树和等待两处/商量在哪里停顿',
    '“株”在哪里/这个字指的是整棵树吗？/对照注释，在图上找树桩/用自己的话解释题目',
    '兔子还会来吗/农夫为什么放下农具？/找出他碰巧得到兔子的经过/再读等兔子的结果，比较两次',
    '讲清因果/农夫错在哪里？/按偶然得兔、等待、结果来讲/用一句话说出你的提醒',
    '让孩子说明为什么一次偶然的收获不能保证下次也有，避免只说农夫懒。');
  unit('精卫填海',
    '读准两个名字/女娃和精卫有什么联系？/圈出名字，分开读前后两处/按事情的先后停一停',
    '把动作读懂/“衔”写的是怎样的动作？/查注释，看看衔的是什么/把动作和目的连起来说',
    '小小的鸟和大海/哪些字写出精卫一直在做？/找表示次数或经常的字/联系木石和大海的大小谈感受',
    '讲一个神话/精卫为什么要填海？/先讲女娃在东海的遭遇/再说精卫怎样往返山海之间',
    '帮助学生区分神话中的变化和现实中的自然现象，理解人物特点要有词句支持。');
  unit('王戎不取道旁李',
    '读出不同反应/其他孩子和王戎哪里不同？/圈出写众人动作的词/再读王戎的反应，突出差别',
    '说清“走”的意思/这里的“走”是慢慢走吗？/对照注释看孩子们的动作/把意思放回句中说给同桌听',
    '王戎怎么知道/他还没尝，凭什么判断？/找李树的位置和果实的数量/想想若是甜李，会有什么不同',
    '还原推理/王戎看到了什么，想到了什么？/先讲观察，再讲判断/最后用课文结尾核对结果',
    '把“道旁”和果实多这两条线索放在一起，区分事先判断与事后验证。');
  unit('囊萤夜读',
    '分两层读/先写车胤怎样，后写什么事？/给概括和举例分界/把写夜读的句子读慢些',
    '读懂“囊”/题目里的“囊”指什么动作？/找出装萤火虫的物件/结合注释说说题目的意思',
    '夜读的难处/车胤遇到了什么困难？/找出写家境和照明的词/再找解决办法，对照着说',
    '讲给同桌听/哪个例子能读出勤奋？/先说家中遇到的困难/再讲夏夜的办法和读书情形',
    '请学生先查课下注释，再连接家贫、缺油和夏夜读书这几处信息。课堂只做阅读理解。');
  unit('铁杵成针',
    '读出一问一答/哪一句是老妇人的回答？/先读李白看到的情景/再读两人的问答，分清说话人',
    '读懂“去”和“还”/李白前后的去向有何不同？/圈出表示离开和返回的字/结合注释说说他回去做什么',
    '改变从哪里开始/李白为什么改变了主意？/找老妇人的动作和回答/比较李白相遇前后的做法',
    '转述溪边相遇/怎样讲清李白的变化？/先说中途离开，接着说相遇/最后讲他听完之后怎样做',
    '用自己的话补足对话中的人物，区分学业中断和回去继续学习。');
  unit('少年中国说（节选）',
    '排比的节奏/相似句子怎样越读越有力量？/找出形式相似的两句/标明停顿和重音，接力读',
    '读懂“则”/这个字连接了哪两层意思？/选一组前后相应的短句/换成今天的说法，连起来讲',
    '想象红日/哪个形象让你感到蓬勃朝气？/选一个比喻，描述眼前画面/说说它和作者的期望有何联系',
    '把期望说具体/作者怎样把少年与国家联系起来？/选一组排比，说出两者关系/再举一个意象，解释自己的理解',
    '这是近代作品节选。结合上下文理解排比与比喻，区分文中的形象和读者自己的联想。');
  unit('古人谈读书',
    '不同的读书声音/哪几句话可以放在一起读？/先分清不同段落的出处/选择一组句子读好停顿',
    '一个字的意思/哪一个字最影响你理解句子？/查注释，把字义放回句子/用今天的话说出读书建议',
    '读书要用心/哪些话能说明用心的重要？/找出谈读书时如何用心的句子/用相邻的句子补上理由',
    '古人的读书建议/哪条办法能用在今天？/说清你选的是哪一段/先讲原意，再举一个学习例子',
    '不同印次选段可能有所变化。先按手中课本确认篇目，尊重各段出处，避免把不同作者的话合在一起。');
  unit('自相矛盾',
    '分角色读问答/叫卖和追问的语气有何不同？/找出两句夸口的话/分别读出自信和疑问',
    '读懂“誉”/这里的“誉”表示什么？/找出两处夸口的内容/结合注释把它们讲给同桌听',
    '两句话能都对吗/问题出在哪些说得太满的词？/圈出两句话中表示全部的词/假设一句成立，另一句会怎样？',
    '讲清矛盾/为什么最后答不上来？/用自己的话转述两种说法/再讲旁人的追问和结果',
    '聚焦语言逻辑。让学生解释两句绝对判断为什么不能同时成立，再举日常说法中的例子。');
  unit('杨氏之子',
    '一问一答见机巧/对话中哪些字要重读？/找出杨梅和孔雀所在的句子/分角色读出打趣和回应的语气',
    '读懂“未闻”/换成直接否认，语气变了吗？/先查注释，再说回答的意思/把两种说法对读给同桌听',
    '姓氏里的巧思/孩子为什么会提到孔雀？/把两个姓和两个事物分别配对/说说回答怎样呼应了上一句',
    '复述一场做客/谁来了？孩子怎样作答？/交代来客和招待时的水果/再转述对话，讲清巧妙之处',
    '板书两组姓氏和事物，比较对答的共同结构，再体会回应中的委婉。');
  unit('学弈',
    '读出两种学法/从哪里换到另一个人？/标出写两个学生的分界/一人读一处，听出不同',
    '先弄懂题目/“弈”是什么意思？/借助注释说说向谁学什么/再读开头，介绍这位老师',
    '同师不同果/作者把差别归因于聪明程度吗？/找出两人听讲时各自在想什么/联系结尾的问答说明理由',
    '讲一讲两位学生/怎样让听众听清差别？/先交代同一位老师/再讲两人的学习状态和结果',
    '用两栏并列比较注意力和学习结果。让学生回到结尾，说明作者对原因的判断。');
  unit('两小儿辩日',
    '把两种说法分开/谁认为早晨更近？/同桌各选一位孩子/把自己的看法和理由连着读',
    '两个时间词/文中怎样说早晨和中午？/找出表示两个时段的词/依照注释说出一组比较',
    '两人怎样找依据/两位孩子各凭什么判断远近？/一栏记看到的大小/另一栏记感到的冷热，再比较',
    '讲一场争辩/怎样让两个人的理由不混在一起？/分别讲清观点与依据/最后说孔子怎样回应',
    '注意区分看到的大小、感到的冷热与推断出的距离。重点是复原论证，不能把其中任一推断直接作为科学结论。');
  unit('曹冲称象',
    '连着读清步骤/曹冲的办法从哪里说起？/标出曹冲提出办法的部分/按动作先后划分停顿',
    '把动作说具体/古文怎样写做记号这一步？/找到对应的字，查课下注释/画出记号，边指边说句意',
    '同一条水线/为什么要记下水面的位置？/画出两次装载后的水线/对照原句，解释记号的作用',
    '复述称象的办法/每一步为什么要这样做？/先说怎样留下记号/再解释怎样换成可称量的物品',
    '按六上文言版本处理，替换物以老师手中的课文为准。请学生说出同船、同水位与载重的联系。');

  const highlights = {
    '表里的生物':[
      '证据/给发现分三栏/“我”亲眼看见了小蝎子吗？/把齿轮和摆动的东西记在所见栏/再分开记父亲的话和自己的猜想',
      '复述/一只表引出的猜想/“我”的想法怎样一步步变化？/从表声说起，再讲表盖打开后/最后说“我”为什么相信了父亲'],
    '小马过河':[
      '朗读/河边的两种声音/谁说得平静，谁说得着急？/一人读老牛的话，一人读松鼠的话/听一听，哪几个词最能传出语气',
      '证据/把河水画在纸上/同样的水，谁觉得更深？/画一条水线，排好三种动物/联系结尾，说小马自己的感受'],
    '荷花':[
      '品词/哪个字更有生机/把“冒”换成“长”，感觉一样吗？/读读荷叶挤在一起的样子/用手势表示花是怎样长出来的',
      '表达/一朵花的名片/花瓣展开了多少？/选一朵，写清花瓣的姿态/请同桌对照课文，猜一猜'],
    '太阳':[
      '证据/太阳有多远/哪个数字帮你理解了距离？/找出数字，连同单位一起读/遮住数字再读，比一比效果',
      '比较/把太阳和地球放一起/用地球作比较说明了什么？/找出有关大小的句子/说说你原来怎样想，现在怎样想',
      '复述/太阳和我们的生活/为什么说太阳和生活有关？/从课文选一件身边的事/按先后说清它与太阳的联系']
  };
  const oldPoems = new Set(['江南','静夜思','江雪','敕勒歌','咏柳']);
  function source(ctx) {
    if (ctx.kind && ctx.focus && ctx.group) return ctx;
    const title=name(ctx.title);
    const row=window.Graph?.rows.find(r=>r.title===title &&
      (!ctx.grade||r.grade===Number(ctx.grade)) && (!ctx.term||r.term===ctx.term));
    return row?{...row,...ctx}:ctx;
  }
  function genre(ctx={}) {
    ctx=source(ctx);
    const title=name(ctx.title);
    if (title==='曹冲称象' && Number(ctx.grade)===2) return '现代文';
    if (classics.has(title)||/^文言文[二两三]则/.test(ctx.group||title)) return '文言文';
    if (ctx.kind==='literacy') return ctx.group==='遨游汉字王国'?'综合性学习':'识字与拼音';
    if (oldPoems.has(title)||/^古诗词?[二两三四五]首/.test(ctx.group||title)) return '古诗词';
    if (ctx.kind==='poem') return '现代诗';
    return '现代文';
  }
  function list(ctx={}) {
    ctx=source(ctx);
    const title=name(ctx.title), type=genre(ctx);
    if (!title || ctx.eventId) return [];
    const key=[ctx.grade,ctx.term,title].join('-');
    const out=[];
    function put(id,category,head,question,body,hint){
      if (!head||!question||!body||len(head)>12||len(question)>20) return;
      const rows=body.split('\n');
      if (rows.length>3||rows.some(row=>len(row)>16)) return;
      if (out.some(t=>t.title===head || t.body===body)) return;
      out.push({id:key+'-'+id,category,title:head,subtitle:question,body,
        notes:'教学建议\n《'+title+'》 · '+category+'\n'+hint});
    }
    function parse(id,category,spec,note){
      const [head,q,...lines]=spec.split('/');
      put(id,category,head,q,lines.join('\n'),note);
    }
    const lesson=type==='文言文' && classics.get(title);
    if (lesson) lesson.steps.forEach((spec,i)=>parse('text'+i,['朗读','释义','证据','复述'][i],spec,lesson.hint));
    if (Object.hasOwn(highlights,title)) highlights[title].forEach((row,i)=>{
      const [category,...rest]=row.split('/');
      parse('focus'+i,category,rest.join('/'),'先请同桌分别作答，再对照本课相关句段，说明哪处文字支持自己的判断。');
    });
    const practice=window.Knowledge?.task(ctx);
    if(practice)put('practice','练习',practice.title,practice.subtitle,practice.body,practice.notes);
    const q=String(ctx.focus||'').trim();
    if (q && len(q)<=20) {
      const low=Number(ctx.grade)<=2;
      const poem=type==='古诗词'||type==='现代诗';
      const words=type==='识字与拼音';
      const label=poem?'循诗句找答案':words?'指一指，读一读':'从书中找答案';
      const what=words?'在课本中找一找，指给同桌看\n试着读一遍，再听同桌读':
        poem?'找出回应问题的诗句\n圈一个关键词，说说你的理解':
        low?'把手指放在找到的那句话下面\n读一读，再说出自己的想法':
        '划出与问题有关的词句\n用一处细节说明你的看法';
      put('question',words?'认读':'证据',label,q,what,'让学生先独立思考，再展示找到的字词或句子。答案有分歧时，请双方回到课文核对。');
    }
    if (type==='古诗词') {
      parse('poem0','诵读','读出诗的节奏/哪里稍停，意思更清楚？/边读边用斜线标一处停顿/同桌接读，相互听一听','从诗句的意思出发安排停顿，不把词组拆开。');
      parse('poem1','释义','借注释读诗/哪个字帮助你读懂了全句？/对照注释找出这个字的含义/放回原句，用自己的话说一说','诗中没有注释的字可联系上下句理解。');
    } else if(type==='现代诗'){
      parse('rhythm','朗读','诗行里的节奏/哪一行最适合轻声读？/标出想重读和轻读的词/换一种读法，比较传达的感受','先完整地读一个诗节，按语意决定换行处是否稍停。');
    }
    // 只传课程字段，保证任务库不会带入页数、已选任务、自填目标和粘贴的原文。
    const {grade,term,unit,kind,group}=ctx;
    const slides=window.Lesson.generate({title,grade,term,unit,kind,group,focus:q,count:5});
    slides.slice(1,-1).forEach((s,i)=>put('lesson'+i,['初读','细读','交流'][i],
      s.title,s.subtitle,s.body,s.notes.replace(/^教学建议\s*/,'').trim()));
    return out;
  }
  function apply(ctx,slides,taskId=ctx.taskId) {
    if (!Array.isArray(slides)||ctx.eventId) return slides;
    const auto=!taskId;
    if (auto && genre(ctx)!=='文言文') return slides;
    const tasks=list(ctx);
    const choice=auto?tasks.find(t=>t.id.endsWith('-text2')):tasks.find(t=>t.id===taskId);
    if (!choice) return slides;
    const options=slides.map((s,i)=>({s,i})).filter(({s,i})=>i>0&&i<slides.length-1&&s.layout==='activity'&&
      !s.media && !/老师补充|教师补充|课文原文|课文片段|原文共读/.test((s.title||'')+(s.notes||'')) &&
      !(ctx.excerpt&&s.body&&String(ctx.excerpt).includes(s.body)));
    if (!options.length) return slides;
    const seen=options.find(({s})=>s.title===choice.title&&s.body===choice.body);
    const place=seen || (choice.category==='朗读'||choice.category==='初读'?options[0]:
      choice.category==='复述'||choice.category==='练习'?options.at(-1):options[1]||options[0]);
    const {title,subtitle,body,notes}=choice;
    return slides.map((s,i)=>i===place.i?{...s,title,subtitle,body,notes}:s);
  }
  return Object.freeze({list,genre,apply});
})();
