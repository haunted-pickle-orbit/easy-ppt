// 统编小学语文六三制。按册标注目录参考版本，年季不代表印次。
// 只收单元内主要课文、识字与拼音等条目。组合课按篇列出，group 标明上位课题。
// kind 与 focus 为自拟教学建议，非教材原文。来源与覆盖说明见 data/README.md。
window.TEXTBOOKS = [
  {
    "grade": 1,
    "term": "上",
    "edition": "统编版 · 2024 秋",
    "source": "https://hantang.github.io/yuwen/%E4%B8%80%E5%B9%B4%E7%BA%A7%E4%B8%8A%E5%86%8C/",
    "reference": "https://www.pep.com.cn/bks/xxyw/jzjd/202505/W020250531415592673618.pdf",
    "units": [
      {"name": "第一单元", "lessons": [
        {"title":"天地人","kind":"literacy","focus":"谁能指一指天、地、人？"},
        {"title":"金木水火土","kind":"literacy","focus":"你能边读边用手指比出数字吗？"},
        {"title":"口耳目手足","kind":"literacy","focus":"你能一边读一边指给同桌看吗？"},
        {"title":"日月山川","kind":"literacy","focus":"哪个字看起来最像图中的景物？"}
      ]},
      {"name": "第二单元", "lessons": [
        {"title":"a o e","kind":"literacy","focus":"读这三个韵母时嘴形怎么变？"},
        {"title":"i u ü","kind":"literacy","focus":"读哪一个音时嘴唇要向前撮？"},
        {"title":"b p m f","kind":"literacy","focus":"嘴前放张纸，读b和p哪次纸动得大？"},
        {"title":"d t n l","kind":"literacy","focus":"读d和t时，哪个音送出的气更强？"}
      ]},
      {"name": "第三单元", "lessons": [
        {"title":"g k h","kind":"literacy","focus":"你能把它们和韵母拼起来吗？"},
        {"title":"j q x","kind":"literacy","focus":"小ü和它们相拼时怎么写？"},
        {"title":"z c s","kind":"literacy","focus":"谁能把这三个平舌音读准？"},
        {"title":"zh ch sh r","kind":"literacy","focus":"读这四个音时舌尖怎样动？"},
        {"title":"y w","kind":"literacy","focus":"你能找出课本里带它们的音节吗？"}
      ]},
      {"name": "第四单元", "lessons": [
        {"title":"ai ei ui","kind":"literacy","focus":"读这些韵母时怎样变换口形？"},
        {"title":"ao ou iu","kind":"literacy","focus":"读ou和iu时，先发的音相同吗？"},
        {"title":"ie üe er","kind":"literacy","focus":"哪个韵母读到最后要卷起舌尖？"},
        {"title":"an en in un ün","kind":"literacy","focus":"读到最后，舌尖碰在哪里？"},
        {"title":"ang eng ing ong","kind":"literacy","focus":"读一读，an和ang有什么不同？"}
      ]},
      {"name": "第五单元", "lessons": [
        {"title":"秋天","kind":"nature","focus":"课文里哪些变化告诉你秋天来了？"},
        {"title":"江南","kind":"poem","focus":"你能用手势表示鱼儿游的方向吗？"},
        {"title":"雪地里的小画家","kind":"nature","focus":"小动物在雪地里留下了什么画？"},
        {"title":"四季","kind":"nature","focus":"选一个季节，你想用什么语气读？"}
      ]},
      {"name": "第六单元", "lessons": [
        {"title":"对韵歌","kind":"literacy","focus":"你能在儿歌里找到哪几对词？"},
        {"title":"日月明","kind":"literacy","focus":"两个字合在一起会变成什么字？"},
        {"title":"小书包","kind":"literacy","focus":"小书包里藏着哪些文具的名字？"},
        {"title":"升国旗","kind":"literacy","focus":"升国旗时，我们应该怎么做？"}
      ]},
      {"name": "第七单元", "lessons": [
        {"title":"小小的船","kind":"nature","focus":"天上的什么像一只小船？"},
        {"title":"影子","kind":"nature","focus":"读一读，影子都跑到哪里去了？"},
        {"title":"两件宝","kind":"life","focus":"怎样用自己的两件宝做一件事？"}
      ]},
      {"name": "第八单元", "lessons": [
        {"title":"比尾巴","kind":"story","focus":"你能用问句来比一比尾巴吗？"},
        {"title":"乌鸦喝水","kind":"story","focus":"乌鸦怎样让瓶里的水升高？"},
        {"title":"雨点儿","kind":"story","focus":"大雨点儿和小雨点儿想去哪儿？"}
      ]}
    ]
  },
  {
    "grade": 1,
    "term": "下",
    "edition": "统编版 · 2026 春",
    "source": "https://hantang.github.io/yuwen/%E4%B8%80%E5%B9%B4%E7%BA%A7%E4%B8%8B%E5%86%8C/",
    "reference": "https://www.pep.com.cn/bks/xxyw/jzjd/202510/W020251016520796433248.pdf",
    "units": [
      {"name": "第一单元", "lessons": [
        {"title":"春夏秋冬","kind":"literacy","focus":"看到哪幅图你就能猜到季节？"},
        {"title":"姓氏歌","kind":"literacy","focus":"你能像儿歌里那样介绍自己的姓吗？"},
        {"title":"小青蛙","kind":"literacy","focus":"给“青”换个偏旁能变出哪些字？"},
        {"title":"猜字谜","kind":"literacy","focus":"哪个词帮你猜出了谜底？"}
      ]},
      {"name": "第二单元", "lessons": [
        {"title":"热爱中国共产党","kind":"culture","focus":"哪一句你最想大声读给大家听？"},
        {"title":"吃水不忘挖井人","kind":"culture","focus":"乡亲们为什么忘不了挖井人？"},
        {"title":"我多想去看看","kind":"life","focus":"课文中的小朋友最想去哪儿看什么？"}
      ]},
      {"name": "第三单元", "lessons": [
        {"title":"小公鸡和小鸭子","kind":"story","focus":"两个好朋友是怎样互相帮助的？"},
        {"title":"树和喜鹊","kind":"story","focus":"树和喜鹊为什么后来都快乐了？"},
        {"title":"怎么都快乐","kind":"life","focus":"一个人和小伙伴们分别能玩什么？"}
      ]},
      {"name": "第四单元", "lessons": [
        {"title":"静夜思","kind":"poem","focus":"诗人看见月亮后想到了什么？"},
        {"title":"夜色","kind":"life","focus":"走出家门后，“我”眼中的夜晚变了吗？"},
        {"title":"端午粽","kind":"culture","focus":"课文从哪些方面介绍了粽子？"}
      ]},
      {"name": "第五单元", "lessons": [
        {"title":"动物儿歌","kind":"literacy","focus":"谁在什么地方做什么？"},
        {"title":"古对今","kind":"literacy","focus":"哪两个字意思正好相反？"},
        {"title":"操场上","kind":"literacy","focus":"哪些动作跟手有关，哪些跟脚有关？"},
        {"title":"人之初","kind":"literacy","focus":"哪两句读起来最有节奏？"}
      ]},
      {"name": "第六单元", "lessons": [
        {"title":"池上","kind":"poem","focus":"是什么留下了小娃来过的痕迹？","group":"古诗二首"},
        {"title":"小池","kind":"poem","focus":"诗里哪两个小伙伴碰到了一起？","group":"古诗二首"},
        {"title":"浪花","kind":"nature","focus":"浪花的哪些动作让你觉得它很调皮？"},
        {"title":"荷叶圆圆","kind":"story","focus":"小伙伴们把荷叶当作什么？"},
        {"title":"要下雨了","kind":"science","focus":"哪些小动物告诉我们快下雨了？"}
      ]},
      {"name": "第七单元", "lessons": [
        {"title":"文具的家","kind":"life","focus":"贝贝怎么做才能让文具回家？"},
        {"title":"一分钟","kind":"life","focus":"元元多睡了一分钟，后来怎样了？"},
        {"title":"动物王国开大会","kind":"story","focus":"狗熊的通知里还少了哪些信息？"},
        {"title":"小猴子下山","kind":"story","focus":"小猴子为什么空着手回家了？"}
      ]},
      {"name": "第八单元", "lessons": [
        {"title":"棉花姑娘","kind":"story","focus":"谁能帮棉花姑娘治好病？"},
        {"title":"咕咚","kind":"story","focus":"大家为什么跑起来，又为什么停下？"},
        {"title":"小壁虎借尾巴","kind":"story","focus":"小壁虎最后发现自己的尾巴怎样了？"}
      ]}
    ]
  },
  {
    "grade": 2,
    "term": "上",
    "edition": "统编版 · 2026 秋",
    "source": "https://hantang.github.io/yuwen/%E4%BA%8C%E5%B9%B4%E7%BA%A7%E4%B8%8A%E5%86%8C/",
    "reference": "https://www.pep.com.cn/bks/xxyw/jzjd/202510/W020251016520796433248.pdf",
    "units": [
      {"name": "第一单元", "lessons": [
        {"title":"小蝌蚪找妈妈","kind":"story","focus":"找妈妈时，小蝌蚪的身体有哪些变化？"},
        {"title":"我是什么","kind":"science","focus":"“我”会变成哪些样子？"},
        {"title":"植物妈妈有办法","kind":"science","focus":"种子离开妈妈时请了谁帮忙？"}
      ]},
      {"name": "第二单元", "lessons": [
        {"title":"场景歌","kind":"literacy","focus":"哪个量词和图中的事物最相配？"},
        {"title":"树之歌","kind":"literacy","focus":"哪个特点能让你一下认出这种树？"},
        {"title":"拍手歌","kind":"literacy","focus":"你能边拍手边说出动物的名字吗？"},
        {"title":"田家四季歌","kind":"literacy","focus":"四季里农民伯伯分别在忙什么？"}
      ]},
      {"name": "第三单元", "lessons": [
        {"title":"彩虹","kind":"life","focus":"“我”想在彩虹上为家人做什么？"},
        {"title":"去外婆家","kind":"life","focus":"去外婆家的路上有什么有趣的事？"},
        {"title":"数星星的孩子","kind":"story","focus":"孩子是用什么办法观察星星的？"}
      ]},
      {"name": "第四单元", "lessons": [
        {"title":"登鹳雀楼","kind":"poem","focus":"想看得更远，诗人要怎么做？","group":"古诗二首"},
        {"title":"望庐山瀑布","kind":"poem","focus":"诗人把瀑布想象成了什么？","group":"古诗二首"},
        {"title":"黄山奇石","kind":"nature","focus":"哪块石头最有趣，它像什么？"},
        {"title":"日月潭","kind":"nature","focus":"清晨和中午的日月潭有什么不同？"},
        {"title":"葡萄沟","kind":"nature","focus":"哪些词让你感到葡萄又多又美？"}
      ]},
      {"name": "第五单元", "lessons": [
        {"title":"坐井观天","kind":"story","focus":"青蛙和小鸟看到的天为什么不一样？"},
        {"title":"寒号鸟","kind":"story","focus":"喜鹊和寒号鸟怎样准备过冬？"},
        {"title":"我要的是葫芦","kind":"story","focus":"叶子生了虫，葫芦怎么也掉了？"}
      ]},
      {"name": "第六单元", "lessons": [
        {"title":"八角楼上","kind":"culture","focus":"哪个动作让你感到他工作很专心？"},
        {"title":"朱德的扁担","kind":"culture","focus":"战士们为什么要把扁担藏起来？"},
        {"title":"难忘的泼水节","kind":"culture","focus":"哪个场面让人感受到节日的欢乐？"},
        {"title":"刘胡兰","kind":"culture","focus":"你从哪些话里感受到刘胡兰的坚定？"}
      ]},
      {"name": "第七单元", "lessons": [
        {"title":"江雪","kind":"poem","focus":"周围的景物怎样衬托江上的小船？","group":"古诗二首"},
        {"title":"敕勒歌","kind":"poem","focus":"风吹过后，草原上出现了什么？","group":"古诗二首"},
        {"title":"雾在哪里","kind":"nature","focus":"雾把什么藏起来了，又发生了什么？"},
        {"title":"雪孩子","kind":"story","focus":"雪孩子救出小白兔后去了哪里？"}
      ]},
      {"name": "第八单元", "lessons": [
        {"title":"称赞","kind":"story","focus":"一句称赞给小伙伴带来什么变化？"},
        {"title":"纸船和风筝","kind":"story","focus":"纸船和风筝怎样让朋友和好？"},
        {"title":"快乐的小河","kind":"story","focus":"小河的快乐可以从哪些地方看出来？"}
      ]}
    ]
  },
  {
    "grade": 2,
    "term": "下",
    "edition": "统编版 · 2026 春",
    "source": "https://www.yuntaigo.com/weixin/bookInfo4Weixin.action?bookID=7007446",
    "reference": "https://www.yeyulingfeng.com/wendang/91710557.html",
    "units": [
      {"name": "第一单元", "lessons": [
        {"title":"咏柳","kind":"poem","focus":"诗人把春风想象成了什么？","group":"古诗二首"},
        {"title":"村居","kind":"poem","focus":"哪些景物让你感到春天来了？","group":"古诗二首"},
        {"title":"找春天","kind":"nature","focus":"孩子们在哪里找到了春天？"},
        {"title":"开满鲜花的小路","kind":"story","focus":"这条小路上的花是从哪儿来的？"},
        {"title":"邓小平爷爷植树","kind":"culture","focus":"哪个动作让你看出他栽树很认真？"}
      ]},
      {"name": "第二单元", "lessons": [
        {"title":"雷锋叔叔，你在哪里","kind":"poem","focus":"哪些地方留下了雷锋叔叔的足迹？"},
        {"title":"千人糕","kind":"life","focus":"一块糕要经过哪些人的劳动？"},
        {"title":"我不是最弱小的","kind":"story","focus":"萨沙做了什么来保护比他弱小的生命？"}
      ]},
      {"name": "第三单元", "lessons": [
        {"title":"神州谣","kind":"literacy","focus":"从哪个词里能读出山河的气势？"},
        {"title":"传统节日","kind":"literacy","focus":"哪个节日的习俗让你印象最深？"},
        {"title":"“贝”的故事","kind":"literacy","focus":"带贝字旁的字常常和什么有关？"},
        {"title":"中国美食","kind":"literacy","focus":"从哪些字能看出食物的做法？"}
      ]},
      {"name": "第四单元", "lessons": [
        {"title":"彩色的梦","kind":"poem","focus":"彩色铅笔画出了哪些景物？"},
        {"title":"一匹出色的马","kind":"life","focus":"妹妹的“马”是什么，为什么说它出色？"},
        {"title":"枫树上的喜鹊","kind":"story","focus":"“我”听懂了喜鹊们的哪些话？"}
      ]},
      {"name": "第五单元", "lessons": [
        {"title":"亡羊补牢","kind":"story","focus":"养羊人改变了什么，结果怎样？","group":"寓言二则"},
        {"title":"揠苗助长","kind":"story","focus":"为什么越想禾苗快长，结果反而越糟？","group":"寓言二则"},
        {"title":"画杨桃","kind":"life","focus":"换个位置看，杨桃的样子有什么变化？"},
        {"title":"小马过河","kind":"story","focus":"老牛和松鼠为什么说得不一样？"}
      ]},
      {"name": "第六单元", "lessons": [
        {"title":"绝句","kind":"poem","focus":"诗里哪几种颜色组成了春天的画面？","group":"古诗二首"},
        {"title":"晓出净慈寺送林子方","kind":"poem","focus":"诗人用哪两种颜色写出了西湖的夏天？","group":"古诗二首"},
        {"title":"雷雨","kind":"nature","focus":"雷雨前后，窗外的景物有什么变化？"},
        {"title":"要是你在野外迷了路","kind":"science","focus":"天然的指南针怎样帮我们辨别方向？"},
        {"title":"太空生活趣事多","kind":"science","focus":"太空中做哪件日常小事很特别？"}
      ]},
      {"name": "第七单元", "lessons": [
        {"title":"大象的耳朵","kind":"story","focus":"大象为什么又把耳朵放了下来？"},
        {"title":"蜘蛛开店","kind":"story","focus":"每次换招牌后，蜘蛛遇到了什么难题？"},
        {"title":"青蛙卖泥塘","kind":"story","focus":"青蛙为什么最后不想卖泥塘了？"},
        {"title":"小毛虫","kind":"story","focus":"小毛虫经历了怎样的变化？"}
      ]},
      {"name": "第八单元", "lessons": [
        {"title":"羿射九日","kind":"story","focus":"羿为什么要射下九个太阳？"},
        {"title":"黄帝的传说","kind":"culture","focus":"黄帝从观察中得到了什么启发？"},
        {"title":"大禹治水","kind":"culture","focus":"大禹用什么办法治理洪水？"}
      ]}
    ]
  },
  {
    "grade": 3,
    "term": "上",
    "edition": "统编版 · 2026 秋",
    "source": "https://dzkbw.org/book/5727.html",
    "reference": "https://www.pep.com.cn/bks/xxyw/jzjd/202510/W020251016516675066625.pdf",
    "units": [
      {"name": "第一单元", "lessons": [
        {"title":"大青树下的小学","kind":"life","focus":"校园里上课和下课的声音有何不同？"},
        {"title":"花的学校","kind":"poem","focus":"雨一来，花孩子们会做些什么？"},
        {"title":"不懂就要问","kind":"story","focus":"孙中山为什么坚持把问题问明白？"}
      ]},
      {"name": "第二单元", "lessons": [
        {"title":"望洞庭","kind":"poem","focus":"诗人怎样描绘远望时的湖山？","group":"古诗三首"},
        {"title":"山行","kind":"poem","focus":"哪一处景色让诗人停下了车？","group":"古诗三首"},
        {"title":"夜书所见","kind":"poem","focus":"诗人从远处的灯火想到了什么？","group":"古诗三首"},
        {"title":"铺满金色巴掌的水泥道","kind":"nature","focus":"水泥道上的“金色巴掌”指什么？"},
        {"title":"秋天的雨","kind":"nature","focus":"秋雨给哪些景物带来了颜色？"},
        {"title":"听听，秋的声音","kind":"poem","focus":"闭上眼，你听到了哪几种声音？"}
      ]},
      {"name": "第三单元", "lessons": [
        {"title":"总也倒不了的老屋","kind":"story","focus":"哪个细节能帮你猜到老屋会怎么答？"},
        {"title":"犟龟","kind":"story","focus":"小乌龟遇到劝阻时是怎么做的？"},
        {"title":"小狗学叫","kind":"story","focus":"从小狗学叫的经历能猜出怎样的结尾？"}
      ]},
      {"name": "第四单元", "lessons": [
        {"title":"宝葫芦的秘密（节选）","kind":"story","focus":"王葆为什么那么想得到宝葫芦？"},
        {"title":"在牛肚子里旅行","kind":"story","focus":"红头是怎样一步步脱险的？"},
        {"title":"一块奶酪","kind":"story","focus":"蚂蚁队长面对奶酪渣时在想什么？"}
      ]},
      {"name": "第五单元", "lessons": [
        {"title":"搭船的鸟","kind":"nature","focus":"哪些动词写出了翠鸟捕鱼的敏捷？"},
        {"title":"金色的草地","kind":"nature","focus":"草地的颜色为什么会变？"}
      ]},
      {"name": "第六单元", "lessons": [
        {"title":"富饶的西沙群岛","kind":"nature","focus":"文中的哪些景物能说明这里很富饶？"},
        {"title":"海滨小城","kind":"nature","focus":"作者带我们依次看到了哪些地方？"},
        {"title":"美丽的小兴安岭","kind":"nature","focus":"小兴安岭哪个季节的景色最吸引你？"},
        {"title":"香港，璀璨的明珠","kind":"nature","focus":"哪一处描写让你想到了“明珠”？"}
      ]},
      {"name": "第七单元", "lessons": [
        {"title":"鹿柴","kind":"poem","focus":"诗里写了声音，为什么还让人觉得静？","group":"古诗三首"},
        {"title":"望天门山","kind":"poem","focus":"哪些词让你感到船正在向前行？","group":"古诗三首"},
        {"title":"饮湖上初晴后雨","kind":"poem","focus":"晴天和雨天的西湖各美在哪里？","group":"古诗三首"},
        {"title":"大自然的声音","kind":"nature","focus":"作者怎样写出风声的不同？"},
        {"title":"读不完的大书","kind":"nature","focus":"大自然为什么像一本读不完的书？"}
      ]},
      {"name": "第八单元", "lessons": [
        {"title":"司马光","kind":"culture","focus":"情况危急时，司马光做了什么？"},
        {"title":"一定要争气","kind":"culture","focus":"哪些行动最能说明他在争气？"},
        {"title":"手术台就是阵地","kind":"culture","focus":"白求恩为什么把手术台比作阵地？"},
        {"title":"一个粗瓷大碗","kind":"culture","focus":"一个碗怎样让我们读懂人物的心意？"}
      ]}
    ]
  },
  {
    "grade": 3,
    "term": "下",
    "edition": "统编版 · 2026 春",
    "source": "https://www.kebiao.org/textbooks/ed_fd12a07ca60f79e50bb8/standards",
    "reference": "https://www.pep.com.cn/bks/xxyw/jzjd/202607/W020260728510105386075.pdf",
    "units": [
      {"name": "第一单元", "lessons": [
        {"title":"绝句","kind":"poem","focus":"从哪两种小动物身上能感受到春意？","group":"古诗三首"},
        {"title":"惠崇春江晚景","kind":"poem","focus":"诗里什么景物是画上看不到的？","group":"古诗三首"},
        {"title":"三衢道中","kind":"poem","focus":"诗人一路看到了什么，听到了什么？","group":"古诗三首"},
        {"title":"燕子","kind":"nature","focus":"你能用哪些词说清燕子飞行的样子？"},
        {"title":"荷花","kind":"nature","focus":"哪些句子写出了荷花不同的姿态？"},
        {"title":"昆虫备忘录","kind":"science","focus":"哪种昆虫的特点最值得记下来？"}
      ]},
      {"name": "第二单元", "lessons": [
        {"title":"守株待兔","kind":"story","focus":"农夫为什么再也没等到兔子？"},
        {"title":"会摇尾巴的狼","kind":"story","focus":"狼的话可信不可信，怎样判断？"},
        {"title":"鹿角和鹿腿","kind":"story","focus":"鹿对角和腿的看法为什么变了？"},
        {"title":"池子与河流","kind":"story","focus":"池子和河流选择了怎样不同的生活？"}
      ]},
      {"name": "第三单元", "lessons": [
        {"title":"海底世界","kind":"science","focus":"作者从哪几个方面介绍海底世界？"},
        {"title":"石蜂","kind":"science","focus":"观察石蜂时，作者发现了什么？"},
        {"title":"小虾","kind":"science","focus":"哪些动作让你觉得小虾很有趣？"}
      ]},
      {"name": "第四单元", "lessons": [
        {"title":"元日","kind":"poem","focus":"诗中描写了哪些过年的习俗？","group":"古诗三首"},
        {"title":"清明","kind":"poem","focus":"诗人怎样写出路上行人的心情？","group":"古诗三首"},
        {"title":"九月九日忆山东兄弟","kind":"poem","focus":"诗人为什么在重阳节格外思念家人？","group":"古诗三首"},
        {"title":"纸的发明","kind":"culture","focus":"从书写材料的变化能看出纸的哪些好处？"},
        {"title":"赵州桥","kind":"culture","focus":"赵州桥的设计巧妙在哪里？"},
        {"title":"一幅名扬中外的画","kind":"culture","focus":"哪处细节把画中的街市写活了？"}
      ]},
      {"name": "第五单元", "lessons": [
        {"title":"胡萝卜先生的长胡子","kind":"story","focus":"根据前面的故事，长胡子还会帮到谁？"},
        {"title":"我变成了一棵树","kind":"story","focus":"变成树以后，“我”遇到了哪些趣事？"}
      ]},
      {"name": "第六单元", "lessons": [
        {"title":"童年的水墨画","kind":"poem","focus":"哪个动作让童年的画面活了起来？"},
        {"title":"肥皂泡","kind":"life","focus":"哪些词写出了泡泡又轻又薄？"},
        {"title":"灰雀","kind":"story","focus":"男孩的话前后有什么变化？"},
        {"title":"我不能失信","kind":"life","focus":"面对两难的选择，宋庆龄怎么做？"}
      ]},
      {"name": "第七单元", "lessons": [
        {"title":"火烧云","kind":"nature","focus":"天上的云怎样变换颜色和形状？"},
        {"title":"暴风雨来临之前","kind":"nature","focus":"哪些变化让你感觉暴风雨就要来了？"},
        {"title":"我们奇妙的世界","kind":"nature","focus":"作者从哪些平常事物中发现了奇妙？"}
      ]},
      {"name": "第八单元", "lessons": [
        {"title":"慢性子裁缝和急性子顾客","kind":"story","focus":"顾客的要求变了几次，裁缝怎样应对？"},
        {"title":"漏","kind":"story","focus":"老虎和贼心里的“漏”到底是什么？"},
        {"title":"枣核","kind":"story","focus":"枣核怎样把个子小变成了优势？"}
      ]}
    ]
  },
  {
    "grade": 4,
    "term": "上",
    "edition": "统编版 · 2026 秋",
    "source": "https://www.kebiao.org/textbooks/ed_61e94d087b64c600ad3f/standards",
    "reference": "https://www.ywcbs.com/jyyw/jcjy/szjy/202610/P020261010504663859592.pdf",
    "units": [
      {"name": "第一单元", "lessons": [
        {"title":"观潮","kind":"nature","focus":"潮水靠近时，声音和形状怎样变化？"},
        {"title":"繁星","kind":"nature","focus":"在不同地方看星星，作者感受有何不同？"},
        {"title":"秋晚的江上","kind":"poem","focus":"哪几个动作让傍晚的江面有了动感？","group":"现代诗二首"},
        {"title":"花牛歌","kind":"poem","focus":"花牛在草地上的哪些动作最有趣？","group":"现代诗二首"}
      ]},
      {"name": "第二单元", "lessons": [
        {"title":"一个豆荚里的五粒豆","kind":"story","focus":"哪一粒豆子的经历最让你想追问？"},
        {"title":"夜间飞行的秘密","kind":"science","focus":"几次试验分别解答了什么问题？"},
        {"title":"方帽子店","kind":"story","focus":"店主和孩子对帽子的想法有什么不同？"},
        {"title":"田忌赛马","kind":"story","focus":"双方的马没变，比赛结果为什么变了？"}
      ]},
      {"name": "第三单元", "lessons": [
        {"title":"暮江吟","kind":"poem","focus":"诗人从傍晚到夜里看到了哪些景色？","group":"古诗三首"},
        {"title":"题西林壁","kind":"poem","focus":"站的位置不同，看到的山有什么变化？","group":"古诗三首"},
        {"title":"雪梅","kind":"poem","focus":"梅和雪各有什么长处？","group":"古诗三首"},
        {"title":"爬山虎的脚","kind":"science","focus":"哪些动词写清了爬山虎向上爬的过程？"},
        {"title":"蟋蟀的住宅","kind":"science","focus":"哪些细节说明蟋蟀建造住宅很用心？"}
      ]},
      {"name": "第四单元", "lessons": [
        {"title":"盘古开天地","kind":"story","focus":"盘古的身体发生了哪些神奇的变化？"},
        {"title":"精卫填海","kind":"culture","focus":"精卫为什么不停地把木石投进海里？"},
        {"title":"普罗米修斯","kind":"story","focus":"普罗米修斯为人类做出了怎样的选择？"},
        {"title":"女娲补天","kind":"story","focus":"女娲为修补天空做了哪些事？"}
      ]},
      {"name": "第五单元", "lessons": [
        {"title":"麻雀","kind":"story","focus":"作者怎样写出老麻雀面对猎狗的勇气？"},
        {"title":"爬天都峰","kind":"life","focus":"“我”和老爷爷怎样互相鼓励？"}
      ]},
      {"name": "第六单元", "lessons": [
        {"title":"长城","kind":"culture","focus":"作者从远看写到近看，分别写了什么？"},
        {"title":"颐和园","kind":"culture","focus":"跟着作者的脚步，你会经过哪些景点？"},
        {"title":"秦兵马俑","kind":"culture","focus":"哪些细节能让游客想象兵马俑的神态？"}
      ]},
      {"name": "第七单元", "lessons": [
        {"title":"牛和鹅","kind":"life","focus":"“我”对鹅的态度为什么发生了变化？"},
        {"title":"一只窝囊的大老虎","kind":"life","focus":"演出前后，“我”的心情怎样变化？"},
        {"title":"陀螺","kind":"life","focus":"陀螺比赛怎样改变了“我”的心情？"},
        {"title":"王戎不取道旁李","kind":"culture","focus":"王戎根据什么判断李子是苦的？"}
      ]},
      {"name": "第八单元", "lessons": [
        {"title":"我将无我，不负人民","kind":"culture","focus":"哪件事能帮你理解题目里的“无我”？"},
        {"title":"为中华之崛起而读书","kind":"culture","focus":"什么经历促使周恩来立下志向？"},
        {"title":"延安，我把你追寻","kind":"poem","focus":"诗人反复追寻的是怎样的精神？"},
        {"title":"出塞","kind":"poem","focus":"诗中写到的边关景物寄托了怎样的愿望？","group":"古诗三首"},
        {"title":"凉州词","kind":"poem","focus":"琵琶声响起，诗里的气氛有什么变化？","group":"古诗三首"},
        {"title":"夏日绝句","kind":"poem","focus":"诗人借项羽的故事表明了怎样的态度？","group":"古诗三首"}
      ]}
    ]
  },
  {
    "grade": 4,
    "term": "下",
    "edition": "统编版 · 旧版·请对照课本",
    "source": "https://hantang.github.io/yuwen/%E5%9B%9B%E5%B9%B4%E7%BA%A7%E4%B8%8B%E5%86%8C/",
    "reference": "https://dzkbw.org/book/5730.html",
    "units": [
      {"name": "第一单元", "lessons": [
        {"title":"四时田园杂兴（其二十五）","kind":"poem","focus":"哪种小动物的活动更显村庄的安静？","group":"古诗词三首"},
        {"title":"宿新市徐公店","kind":"poem","focus":"诗人怎样写出了孩子追蝶的情趣？","group":"古诗词三首"},
        {"title":"清平乐·村居","kind":"poem","focus":"你最想画下这一家人的哪个瞬间？","group":"古诗词三首"},
        {"title":"乡下人家","kind":"nature","focus":"你最喜欢哪一幅乡村生活图景？"},
        {"title":"天窗","kind":"life","focus":"小小的天窗怎样打开了想象的世界？"},
        {"title":"三月桃花水","kind":"nature","focus":"作者把流水的声音和样子比作什么？"}
      ]},
      {"name": "第二单元", "lessons": [
        {"title":"琥珀","kind":"science","focus":"哪些推测是从琥珀里的细节得出的？"},
        {"title":"飞向蓝天的恐龙","kind":"science","focus":"文中怎样解释恐龙与鸟类的关系？"},
        {"title":"纳米技术就在我们身边","kind":"science","focus":"哪个例子帮你理解纳米技术的用途？"},
        {"title":"千年梦圆在今朝","kind":"science","focus":"哪几件事串起了中国人的飞天梦想？"}
      ]},
      {"name": "第三单元", "lessons": [
        {"title":"繁星（七一）","kind":"poem","focus":"哪些画面组成了诗人难忘的回忆？","group":"短诗三首"},
        {"title":"繁星（一三一）","kind":"poem","focus":"连续发问传达出诗人怎样的感情？","group":"短诗三首"},
        {"title":"繁星（一五九）","kind":"poem","focus":"两处“风雨”的意思有什么不同？","group":"短诗三首"},
        {"title":"绿","kind":"poem","focus":"诗人笔下的绿色是怎样动起来的？"},
        {"title":"白桦","kind":"poem","focus":"诗中写到的光和雪怎样装点白桦？"},
        {"title":"在天晴了的时候","kind":"poem","focus":"雨后的小径上有哪些新鲜的发现？"}
      ]},
      {"name": "第四单元", "lessons": [
        {"title":"猫","kind":"nature","focus":"哪些事例写出了猫性格的不同面？"},
        {"title":"母鸡","kind":"nature","focus":"作者对母鸡的态度为什么变了？"},
        {"title":"白鹅","kind":"nature","focus":"从哪些地方能感受到白鹅的高傲？"}
      ]},
      {"name": "第五单元", "lessons": [
        {"title":"海上日出","kind":"nature","focus":"太阳升起时，颜色和光线怎样变化？"},
        {"title":"记金华的双龙洞","kind":"nature","focus":"你能按游览顺序画出一条路线吗？"}
      ]},
      {"name": "第六单元", "lessons": [
        {"title":"囊萤夜读","kind":"culture","focus":"车胤怎样解决夜间读书的困难？","group":"文言文二则"},
        {"title":"铁杵成针","kind":"culture","focus":"老妇人的话给了李白什么启发？","group":"文言文二则"},
        {"title":"小英雄雨来（节选）","kind":"story","focus":"哪个情节体现了雨来的机智和勇敢？"},
        {"title":"我们家的男子汉","kind":"life","focus":"哪件小事让你读出了孩子的成长？"},
        {"title":"芦花鞋","kind":"story","focus":"一双芦花鞋怎样串起故事中的几件事？"}
      ]},
      {"name": "第七单元", "lessons": [
        {"title":"芙蓉楼送辛渐","kind":"poem","focus":"诗人用什么形象表达自己的心意？","group":"古诗三首"},
        {"title":"塞下曲","kind":"poem","focus":"诗人用哪些景物写出了夜里的紧张？","group":"古诗三首"},
        {"title":"墨梅","kind":"poem","focus":"诗人借墨梅表达了怎样的志向？","group":"古诗三首"},
        {"title":"黄继光","kind":"culture","focus":"哪些动作让你感受到黄继光的勇敢？"},
        {"title":"“诺曼底号”遇难记","kind":"story","focus":"船长下达命令时，船上的情况怎样？"},
        {"title":"挑山工","kind":"life","focus":"挑山工走得不快，为什么能走到前面？"}
      ]},
      {"name": "第八单元", "lessons": [
        {"title":"宝葫芦的秘密（节选）","kind":"story","focus":"王葆为什么那么想得到宝葫芦？"},
        {"title":"巨人的花园","kind":"story","focus":"花园的变化和巨人的做法有什么关系？"},
        {"title":"海的女儿","kind":"story","focus":"小人鱼的哪一次选择最让你感动？"}
      ]}
    ]
  },
  {
    "grade": 5,
    "term": "上",
    "edition": "统编版 · 2026 秋",
    "source": "https://www.ai2book.com/diandu/book/45870",
    "reference": "https://www.ywcbs.com/jyyw/jcjy/szjy/202610/P020261010504664143550.pdf",
    "units": [
      {"name": "第一单元", "lessons": [
        {"title":"桂花雨","kind":"life","focus":"记忆中的桂花香为什么特别难忘？"},
        {"title":"落花生","kind":"life","focus":"父亲把花生与别的果实相比，想说明什么？"},
        {"title":"珍珠鸟","kind":"nature","focus":"从哪些细节可以看出珍珠鸟越来越放心？"}
      ]},
      {"name": "第二单元", "lessons": [
        {"title":"冀中的地道战","kind":"culture","focus":"地道的哪些设计解决了具体的难题？"},
        {"title":"将相和","kind":"story","focus":"哪几件事让你读懂了将相之间的变化？"},
        {"title":"什么比猎豹的速度更快","kind":"science","focus":"作者怎样借助比较让我们感受速度？"},
        {"title":"“诺曼底号”遇难记","kind":"story","focus":"船长下达命令时，船上的情况怎样？"}
      ]},
      {"name": "第三单元", "lessons": [
        {"title":"猎人海力布","kind":"story","focus":"海力布在关键时刻做出了怎样的选择？"},
        {"title":"牛郎织女（一）","kind":"story","focus":"老牛在牛郎的生活中起了什么作用？"},
        {"title":"牛郎织女（二）","kind":"story","focus":"哪些情节寄托了人们对团圆的愿望？"}
      ]},
      {"name": "第四单元", "lessons": [
        {"title":"示儿","kind":"poem","focus":"诗人临终仍牵挂着什么？","group":"古诗三首"},
        {"title":"题临安邸","kind":"poem","focus":"诗人为什么要向眼前的歌舞发问？","group":"古诗三首"},
        {"title":"己亥杂诗","kind":"poem","focus":"诗人借风雷表达了怎样的愿望？","group":"古诗三首"},
        {"title":"少年中国说（节选）","kind":"culture","focus":"哪个形象最能表现少年中国的朝气？"},
        {"title":"圆明园的毁灭","kind":"culture","focus":"为什么写毁灭之前要详写园中的景物？"},
        {"title":"梅兰芳蓄须明志","kind":"culture","focus":"梅兰芳用哪些行动表明了自己的决心？"}
      ]},
      {"name": "第五单元", "lessons": [
        {"title":"太阳","kind":"science","focus":"哪些说明方法帮你理解了太阳的特点？"},
        {"title":"金字塔夕照","kind":"nature","focus":"光线如何改变了眼前的景色？","group":"金字塔"},
        {"title":"不可思议的金字塔","kind":"culture","focus":"哪一组数据让你感受到金字塔的宏伟？","group":"金字塔"}
      ]},
      {"name": "第六单元", "lessons": [
        {"title":"慈母情深","kind":"life","focus":"哪个场景最让你感受到母亲的不易？"},
        {"title":"父爱之舟","kind":"life","focus":"哪些关于小船的回忆承载了父爱？"},
        {"title":"航天员写给孩子的信","kind":"life","focus":"信中的哪处细节最能传达牵挂？"}
      ]},
      {"name": "第七单元", "lessons": [
        {"title":"山居秋暝","kind":"poem","focus":"诗人怎样用声音写出山中的宁静？","group":"古诗三首"},
        {"title":"枫桥夜泊","kind":"poem","focus":"夜半的钟声怎样衬托旅人的心情？","group":"古诗三首"},
        {"title":"早春呈水部张十八员外","kind":"poem","focus":"为什么远看有草色，近看却不明显？","group":"古诗三首"},
        {"title":"第一场雪","kind":"nature","focus":"雪前、雪中和雪后各有什么景象？"},
        {"title":"白鹭","kind":"nature","focus":"作者怎样用具体画面表现白鹭的美？"}
      ]},
      {"name": "第八单元", "lessons": [
        {"title":"古人谈读书","kind":"culture","focus":"哪一种读书方法能用在今天的学习中？"},
        {"title":"忆读书","kind":"life","focus":"哪些阅读经历影响了作者对书的选择？"},
        {"title":"走遍天下书为侣","kind":"life","focus":"作者会用哪些方法反复读同一本书？"}
      ]}
    ]
  },
  {
    "grade": 5,
    "term": "下",
    "edition": "统编版 · 旧版·请对照课本",
    "source": "https://dzkbw.org/book/5732.html",
    "reference": "https://www.pep.com.cn/products/zhytu/gjshnj/csxp/tbzc/202306/t20230629_1984172.shtml",
    "units": [
      {"name": "第一单元", "lessons": [
        {"title":"四时田园杂兴（其三十一）","kind":"poem","focus":"儿童模仿大人的动作有什么趣味？","group":"古诗三首"},
        {"title":"稚子弄冰","kind":"poem","focus":"哪些声音串起了孩子玩冰的经历？","group":"古诗三首"},
        {"title":"村晚","kind":"poem","focus":"哪个字最能表现牧童的自在？","group":"古诗三首"},
        {"title":"祖父的园子","kind":"life","focus":"园子里的哪些活动让人感到自由？"},
        {"title":"月是故乡明","kind":"life","focus":"写各地的月亮怎样衬出思乡之情？"},
        {"title":"梅花魂","kind":"life","focus":"外祖父珍爱梅花的背后藏着怎样的感情？"}
      ]},
      {"name": "第二单元", "lessons": [
        {"title":"草船借箭","kind":"story","focus":"哪些安排说明诸葛亮事先已有打算？"},
        {"title":"景阳冈","kind":"story","focus":"从哪些动作能读出武松的勇猛？"},
        {"title":"猴王出世","kind":"story","focus":"石猴凭什么成为猴王？"},
        {"title":"红楼春趣","kind":"story","focus":"放风筝时，不同人物的表现有何不同？"}
      ]},
      {"name": "第三单元", "lessons": [
        {"title":"汉字真有趣","kind":"literacy","focus":"怎样从字形或字音里发现汉字的趣味？","group":"遨游汉字王国"},
        {"title":"我爱你，汉字","kind":"literacy","focus":"你能用什么资料说明汉字的变化？","group":"遨游汉字王国"}
      ]},
      {"name": "第四单元", "lessons": [
        {"title":"从军行","kind":"poem","focus":"诗中的景物怎样衬托将士的决心？","group":"古诗三首"},
        {"title":"秋夜将晓出篱门迎凉有感","kind":"poem","focus":"一个“望”字里藏着怎样的期盼？","group":"古诗三首"},
        {"title":"闻官军收河南河北","kind":"poem","focus":"诗人听到消息后有哪些出人意料的举动？","group":"古诗三首"},
        {"title":"青山处处埋忠骨","kind":"culture","focus":"哪些细节让你看到人物心里的矛盾？"},
        {"title":"军神","kind":"culture","focus":"沃克医生对刘伯承的态度为什么改变？"},
        {"title":"清贫","kind":"culture","focus":"被搜身时的对话怎样表现人物的品格？"}
      ]},
      {"name": "第五单元", "lessons": [
        {"title":"摔跤","kind":"story","focus":"哪些动作写出了小嘎子的机灵？","group":"人物描写一组"},
        {"title":"他像一棵挺脱的树","kind":"story","focus":"哪处外貌描写让你记住了祥子？","group":"人物描写一组"},
        {"title":"两茎灯草","kind":"story","focus":"严监生一直伸着两根手指是为什么？","group":"人物描写一组"},
        {"title":"刷子李","kind":"story","focus":"曹小三的心情怎样衬托师傅的技艺？"}
      ]},
      {"name": "第六单元", "lessons": [
        {"title":"自相矛盾","kind":"culture","focus":"卖矛和盾的人为什么无法回答？"},
        {"title":"田忌赛马","kind":"story","focus":"双方的马没变，比赛结果为什么变了？"},
        {"title":"跳水","kind":"story","focus":"情况紧急时，船长为什么让孩子跳水？"}
      ]},
      {"name": "第七单元", "lessons": [
        {"title":"威尼斯的小艇","kind":"nature","focus":"小艇停下后，水城的夜晚有何变化？"},
        {"title":"牧场之国","kind":"nature","focus":"作者怎样写出牧场白天和夜晚的不同？"},
        {"title":"金字塔夕照","kind":"nature","focus":"光线如何改变了眼前的景色？","group":"金字塔"},
        {"title":"不可思议的金字塔","kind":"culture","focus":"哪一组数据让你感受到金字塔的宏伟？","group":"金字塔"}
      ]},
      {"name": "第八单元", "lessons": [
        {"title":"杨氏之子","kind":"culture","focus":"杨氏之子的回答巧妙在哪里？"},
        {"title":"手指","kind":"life","focus":"作者怎样让五根手指有了不同的性格？"},
        {"title":"童年的发现","kind":"life","focus":"“我”怎样从一个问题走向新的发现？"}
      ]}
    ]
  },
  {
    "grade": 6,
    "term": "上",
    "edition": "统编版 · 2026 秋",
    "source": "https://www.ai2book.com/diandu/book/45886",
    "reference": "https://www.sohu.com/a/1084141342_120904083",
    "units": [
      {"name": "第一单元", "lessons": [
        {"title":"草原","kind":"nature","focus":"作者怎样把草原的辽阔写到眼前？"},
        {"title":"丁香结","kind":"nature","focus":"作者由花上的结想到了生活中的什么？"},
        {"title":"宿建德江","kind":"poem","focus":"诗人眼里的江边暮色藏着怎样的心情？","group":"古诗词三首"},
        {"title":"六月二十七日望湖楼醉书","kind":"poem","focus":"哪几个动作写出了天气的突变？","group":"古诗词三首"},
        {"title":"西江月·夜行黄沙道中","kind":"poem","focus":"哪些声音和气味让你走进夏夜？","group":"古诗词三首"}
      ]},
      {"name": "第二单元", "lessons": [
        {"title":"七律·长征","kind":"poem","focus":"诗人怎样写出红军面对困难的气概？"},
        {"title":"狼牙山五壮士","kind":"culture","focus":"哪些细节写出了五位战士的选择？"},
        {"title":"开国大典","kind":"culture","focus":"哪个场面让你感受到人群的激动？"},
        {"title":"我的战友邱少云","kind":"culture","focus":"作者如何通过周围的动静来写邱少云？"}
      ]},
      {"name": "第三单元", "lessons": [
        {"title":"竹节人","kind":"life","focus":"想教同学做竹节人，你会细读哪几段？"},
        {"title":"宇宙生命之谜","kind":"science","focus":"作者用哪些条件判断生命能否存在？"},
        {"title":"故宫博物院","kind":"culture","focus":"你会依据哪些材料设计参观路线？"}
      ]},
      {"name": "第四单元", "lessons": [
        {"title":"桥","kind":"story","focus":"读到结尾再回看，哪些细节有了新意？"},
        {"title":"穷人","kind":"story","focus":"桑娜的哪些想法写出了内心的挣扎？"},
        {"title":"金色的鱼钩","kind":"story","focus":"老班长怎样用行动照顾战友？"}
      ]},
      {"name": "第五单元", "lessons": [
        {"title":"灯光","kind":"culture","focus":"哪几处灯光把过去和现在连在了一起？"},
        {"title":"盼","kind":"life","focus":"哪几件事写出了“我”的急切盼望？"}
      ]},
      {"name": "第六单元", "lessons": [
        {"title":"只有一个地球","kind":"science","focus":"文中用哪些证据说明地球需要保护？"},
        {"title":"青山不老","kind":"nature","focus":"题目中的“不老”还有什么含义？"},
        {"title":"三黑和土地","kind":"poem","focus":"哪些动作表现了三黑对土地的喜爱？"},
        {"title":"浪淘沙（其一）","kind":"poem","focus":"诗人由眼前的黄河想象到了哪里？","group":"古诗三首"},
        {"title":"江南春","kind":"poem","focus":"诗中哪些景物共同构成了江南春色？","group":"古诗三首"},
        {"title":"书湖阴先生壁","kind":"poem","focus":"哪些字让山水像人一样有了情意？","group":"古诗三首"}
      ]},
      {"name": "第七单元", "lessons": [
        {"title":"两小儿辩日","kind":"culture","focus":"两个孩子各用了什么证据来推断？","group":"文言文二则"},
        {"title":"曹冲称象","kind":"culture","focus":"曹冲怎样把称大象变成称别的东西？","group":"文言文二则"},
        {"title":"表里的生物","kind":"life","focus":"“我”的猜想经历了哪些变化？"},
        {"title":"他们那时候多有趣啊","kind":"story","focus":"故事里的学校与今天的学校有何不同？"}
      ]},
      {"name": "第八单元", "lessons": [
        {"title":"少年闰土","kind":"story","focus":"哪些事让“我”觉得闰土见多识广？"},
        {"title":"好的故事","kind":"nature","focus":"作者在梦境中看到了怎样的画面？"},
        {"title":"我的伯父鲁迅先生","kind":"life","focus":"一件小事怎样让你读懂伯父的为人？"},
        {"title":"有的人——纪念鲁迅有感","kind":"poem","focus":"诗中的对比让你对“活着”有何思考？"}
      ]}
    ]
  },
  {
    "grade": 6,
    "term": "下",
    "edition": "统编版 · 旧版·请对照课本",
    "source": "https://dzkbw.org/book/5734.html",
    "reference": "https://www.kebiao.org/textbooks/ed_65220055b0e922eb6a1e/standards",
    "units": [
      {"name": "第一单元", "lessons": [
        {"title":"北京的春节","kind":"culture","focus":"哪些日子写得详细，为什么这样安排？"},
        {"title":"腊八粥","kind":"life","focus":"八儿等粥时的心情怎样变化？"},
        {"title":"寒食","kind":"poem","focus":"诗中哪些细节写出了寒食节的景象？","group":"古诗三首"},
        {"title":"迢迢牵牛星","kind":"poem","focus":"反复出现的叠词有怎样的表达效果？","group":"古诗三首"},
        {"title":"十五夜望月","kind":"poem","focus":"诗人怎样借眼前的月色引出思念？","group":"古诗三首"},
        {"title":"藏戏","kind":"culture","focus":"藏戏有哪些让你过目不忘的特点？"}
      ]},
      {"name": "第二单元", "lessons": [
        {"title":"鲁滨逊漂流记（节选）","kind":"story","focus":"鲁滨逊怎样看待困境中的有利条件？"},
        {"title":"骑鹅旅行记（节选）","kind":"story","focus":"身体变小后，男孩看世界有何不同？"},
        {"title":"汤姆·索亚历险记（节选）","kind":"story","focus":"从哪个片段能看出汤姆的性格？"}
      ]},
      {"name": "第三单元", "lessons": [
        {"title":"匆匆","kind":"life","focus":"作者怎样让看不见的时间变得可感？"},
        {"title":"那个星期天","kind":"life","focus":"从早到晚，孩子的期待发生了什么变化？"}
      ]},
      {"name": "第四单元", "lessons": [
        {"title":"马诗","kind":"poem","focus":"诗人借马表达了怎样的愿望？","group":"古诗三首"},
        {"title":"石灰吟","kind":"poem","focus":"石灰经历的考验怎样映照人的品格？","group":"古诗三首"},
        {"title":"竹石","kind":"poem","focus":"哪些字写出了竹子面对风雨的态度？","group":"古诗三首"},
        {"title":"十六年前的回忆","kind":"culture","focus":"父亲的哪些言行给“我”留下深刻印象？"},
        {"title":"为人民服务","kind":"culture","focus":"作者用哪些事例来说明自己的观点？"},
        {"title":"董存瑞舍身炸暗堡","kind":"culture","focus":"当时的哪些细节让你感受到形势危急？"}
      ]},
      {"name": "第五单元", "lessons": [
        {"title":"学弈","kind":"culture","focus":"两个人跟同一位老师学，结果为何不同？","group":"文言文二则"},
        {"title":"两小儿辩日","kind":"culture","focus":"两个孩子各用了什么证据来推断？","group":"文言文二则"},
        {"title":"真理诞生于一百个问号之后","kind":"science","focus":"几个事例在论证观点时有什么共同点？"},
        {"title":"表里的生物","kind":"life","focus":"“我”的猜想经历了哪些变化？"},
        {"title":"他们那时候多有趣啊","kind":"story","focus":"故事里的学校与今天的学校有何不同？"}
      ]},
      {"name": "第六单元", "lessons": [
        {"title":"回忆往事","kind":"life","focus":"哪件事最值得放进你的成长纪念册？","group":"难忘小学生活"},
        {"title":"依依惜别","kind":"life","focus":"你想用哪件具体的事向同伴表达谢意？","group":"难忘小学生活"}
      ]}
    ]
  }
];
