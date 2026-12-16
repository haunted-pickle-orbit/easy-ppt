// 插画是课堂示意，按课题分开标注实物与人物类型。形象不对应历史人物的真实容貌。
window.Subjects=(()=>{
  const sets={
    动物:{pony:'小马',ox:'老牛',squirrel:'松鼠',rabbit:'白兔',fox:'狐狸',crow:'乌鸦',frog:'青蛙',cat:'猫',elephant:'大象',duck:'鸭子',goose:'白鹅',swallow:'燕子',tiger:'老虎',monkey:'猴子',fish:'小鱼',butterfly:'蝴蝶',tadpole:'小蝌蚪',bird:'小鸟'},
    人物:{scholar:'诗人',pupil:'古代书童',sage:'古代老者',herder:'吹笛牧童',farmer:'农夫',fisher:'渔翁',teacher:'老师',reader:'小学生',mother:'母子'},
    植物:{whiteLotus:'白荷花',lotus:'粉荷花',willow:'柳树',plum:'梅花',bambooPlant:'竹子',maple:'枫叶',sunflower:'向日葵',pine:'松树',osmanthus:'桂花',vine:'爬山虎',dandelion:'蒲公英',burr:'苍耳',pea:'豌豆',pomegranate:'石榴',peanut:'花生',grape:'葡萄',gourd:'葫芦',lilac:'丁香'},
    日月天气:{sun:'太阳',fullMoon:'满月',crescent:'弯月',stars:'星星',rainbow:'彩虹',rainCloud:'雨云',snowflake:'雪花'},
    山水舟船:{mountain:'青山',boat:'小舟'}
  };
  const labels=Object.assign({},...Object.values(sets));
  const group=k=>Object.keys(sets).find(n=>Object.hasOwn(sets[n],k));
  const library=new Map();
  function tag(keys,titles){
    for(const t of titles.split('|')){
      const list=library.get(t)||[];
      for(const key of keys.split(' '))if(!list.includes(key))list.push(key);
      library.set(t,list);
    }
  }
  tag('whiteLotus','荷花|池上');tag('lotus','晓出净慈寺送林子方|小池|江南|荷叶圆圆');
  tag('dandelion burr pea','植物妈妈有办法');tag('dandelion','金色的草地');tag('peanut','落花生');
  tag('grape','葡萄沟');tag('gourd','我要的是葫芦|宝葫芦的秘密（节选）');tag('lilac','丁香结');
  tag('willow','咏柳|村居|绝句|春夏秋冬');
  tag('plum','雪梅|梅花魂|墨梅');tag('maple','山行|秋天的雨|枫树上的喜鹊');
  tag('osmanthus','桂花雨');tag('bambooPlant','竹石|惠崇春江晚景');tag('vine','爬山虎的脚');
  tag('pine','树之歌|山居秋暝|美丽的小兴安岭');
  tag('sun','太阳|海上日出|羿射九日|日月山川|日月明|两小儿辩日|登鹳雀楼');
  tag('fullMoon','静夜思|日月山川|日月明|月是故乡明|十五夜望月|望洞庭|山居秋暝|宿建德江|走月亮');
  tag('crescent','小小的船|暮江吟');tag('stars','数星星的孩子|繁星|小小的船|迢迢牵牛星|牛郎织女（二）');
  tag('rainbow','彩虹');tag('rainCloud','雨点儿|雷雨|我是什么|要下雨了|暴风雨来临之前|六月二十七日望湖楼醉书|盼');
  tag('snowflake','第一场雪|雪孩子|雪地里的小画家|白桦|江雪');
  tag('mountain','黄山奇石|望庐山瀑布|日月山川|题西林壁|望天门山|登鹳雀楼|爬天都峰|鹿柴|挑山工|青山不老');
  tag('boat','父爱之舟|池上|枫桥夜泊|江雪|宿建德江|望天门山');
  tag('herder','村晚|清明');tag('fisher','江雪');tag('farmer','田家四季歌|守株待兔|揠苗助长|四时田园杂兴（其二十五）|四时田园杂兴（其三十一）');
  tag('scholar','静夜思|望庐山瀑布|登鹳雀楼|早春呈水部张十八员外|闻官军收河南河北|秋夜将晓出篱门迎凉有感|清明|题临安邸|九月九日忆山东兄弟');
  tag('pupil','司马光|囊萤夜读|铁杵成针|王戎不取道旁李|两小儿辩日|学弈|杨氏之子|曹冲称象|人之初|稚子弄冰');
  tag('sage','古人谈读书|学弈|两小儿辩日|对韵歌');
  tag('teacher','画杨桃|回忆往事|依依惜别|大青树下的小学');
  tag('reader','小书包|文具的家|一分钟|操场上|回忆往事|依依惜别|画杨桃|大青树下的小学|怎么都快乐|走遍天下书为侣|忆读书|竹节人');
  tag('mother','慈母情深|那个星期天|彩虹');
  const rules=[
    ['whiteLotus',/白荷花|白莲/],['dandelion',/蒲公英/],['burr',/苍耳/],['pea',/豌豆/],['pomegranate',/石榴/],
    ['peanut',/落花生|花生米/],['grape',/葡萄/],['gourd',/葫芦/],['lilac',/丁香/],
    ['lotus',/荷花|荷叶|莲花|莲叶/],['willow',/柳树|柳条|柳叶|杨柳|咏柳/],['plum',/红梅|梅花|腊梅/],['maple',/枫树|枫叶|枫林/],
    ['osmanthus',/桂花/],['pine',/松树|松林|青松/],['sunflower',/向日葵/],['vine',/爬山虎/],['bambooPlant',/竹子|竹林|翠竹/],
    ['sun',/太阳|朝阳|日出|夕阳/],['crescent',/弯月|弯弯的月|月牙|新月/],['fullMoon',/圆月|满月|明月|月光|月亮/],['stars',/星星|星空/],
    ['rainbow',/彩虹/],['rainCloud',/大雨|雨天|下雨|雷雨/],['snowflake',/雪花|下雪/],['mountain',/青山|高山|山峰/],['boat',/小船|小舟|渔船/],
    ['teacher',/老师|教师/],['reader',/小学生|小同学/],['mother',/妈妈|母亲/],['pupil',/书童/],['sage',/老者/],['scholar',/诗人/],['herder',/牧童/],['fisher',/渔翁/],['farmer',/农夫|农民/]
  ];
  function matches(ctx,title){
    if(library.has(title))return [...library.get(title)];
    if(ctx.id||ctx.eventId||/日月潭|表里的生物|一匹出色的马|小小的船/.test(title))return [];
    const out=rules.filter(([,re])=>re.test(title)).sort((a,b)=>title.search(a[1])-title.search(b[1])).map(([k])=>k);
    return out.filter(k=>!(k==='fullMoon'&&out.includes('crescent')||k==='lotus'&&out.includes('whiteLotus')));
  }
  function position(o,layout,media,theme){
    const k=o.key;
    if(!Object.hasOwn(sets.日月天气,k))return o;
    const cover=layout==='cover'&&!media;
    const n=(cover?125:media?70:99)*Math.min(1,o.h/(cover?210:140));
    const w=Math.min(o.w,n*RATIOS[k]),h=w/RATIOS[k];
    const right=o.x>640;
    const sky=theme==='dusk';
    const inset=sky?172:78;
    return {...o,x:right?1280-w-inset:inset,y:media?605:cover?(sky?457:299):sky?505:452,w,h};
  }
  return {sets,labels,group,matches,position};
})();
