const chapters = [
  [3,'产品概览','Overview'],[8,'友商产品对比','Comparison'],
  [12,'版权与审核','Compliance'],[14,'采购与服务','Services']
];
const titles = ['封面','目录','资源内容规模','产品介绍视频','艺术专业的作用与意义','人文专业的作用与意义','理工专业的作用与意义',
  '资源规模对比','图像品质对比','搜索功能比对','教学功能对比',
  '作品来源与版权','意识形态与内容审核','配套活动与服务','单位接入与采购服务'];
const pad = n => String(n).padStart(2,'0');
const folio = n => n>2 ? pad(n-2) : '';
const folioCount = titles.length-2;
const icon = path => `<svg aria-hidden="true" viewBox="0 0 24 24">${path}</svg>`;
const arrow = icon('<path d="M3 12h18l-7-7m7 7-7 7"/>');
const focusIcon = icon('<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6m-3-3v6"/>');
const playIcon = icon('<path d="M6 3v18l15-9z" fill="currentColor" stroke="none"/>');
const shieldIcon = icon('<path d="M12 3 5 6.2v5.4c0 4.6 3.1 8.8 7 10.4 3.9-1.6 7-5.8 7-10.4V6.2L12 3z"/><path d="m9.2 12.1 2.1 2.1 3.7-3.8"/>');
const jump = (n,text,cls='link') => `<button class="${cls}" data-page="${n}">${text}${arrow}</button>`;
const esc = text => text.replace(/[&<>"]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));
const picture = (file,label,cls='') => /\bplain\b/.test(cls)
  ? `<div class="photo ${cls}"><img src="media/${file}.webp" alt="${label}"></div>`
  : `<button class="photo ${cls}" data-photo="${file}" aria-label="放大：${label}"><img src="media/${file}.webp" alt="${label}"><i>${focusIcon}</i></button>`;
const figure = (file,label,cls='') => `<figure>${picture(file,label,cls)}<figcaption>${label}</figcaption></figure>`;
const facts = items => `<dl>${items.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
const numbers = items => `<div class="numbers">${items.map(([num,desc])=>`<div><b>${num}</b><small>${desc}</small></div>`).join('')}</div>`;
const tabs = (items,id) => `<div class="tabs" id="${id}">${items.map((t,i)=>`<button data-tab="${i}" aria-pressed="${!i}">${t}</button>`).join('')}</div>`;
const section = (n,title,body,action='',cls='') => {
  const [start,name,en] = [...chapters].reverse().find(([p])=>p<=n);
  return `<article class="spread ${cls}"><div class="heading"><div>
    <div class="eyebrow">${pad(chapters.findIndex(([p])=>p===start)+1)}　${name} <span>/　${en}</span></div>
    <h1>${title}</h1></div>${action}</div>${body}</article>`;
};
const split = (left,right,cls='') => `<div class="split ${cls}"><div>${left}</div><div>${right}</div></div>`;
const cover = () => `<article class="cover">
  <div class="intro">
    <div class="eyebrow">院校评估汇报</div>
    <div class="lockup"><h1>艺术维基</h1><h2>全球艺术资源库</h2></div>
    <p>全新艺境，由此开启</p>
    <div class="actions"><button class="primary" data-cover-video>${playIcon}观看介绍视频 <small>03:44</small></button></div>
  </div></article>`;

function directory(){
  const groups=chapters.map(([start,cn,en],i)=>`<section>
    <h2>${cn}<small>${en}</small></h2>
    ${titles.slice(start-1,(chapters[i+1]?.[0]||titles.length+1)-1).map((t,j)=>`<button data-page="${start+j}"><b>${folio(start+j)}</b>${t}${arrow}</button>`).join('')}
    </section>`).join('');
  return `<article class="spread directory"><div class="heading"><h1>目录 <small>Contents</small></h1></div>
    <div class="groups">${groups}</div><div class="notes">使用键盘方向键、底部分页或左右滑动浏览　·　按 Esc 关闭弹窗</div></article>`;
}
const videoPage = () => section(4,'产品介绍视频',
  `<div class="screen"><video controls playsinline preload="metadata" poster="media/video3.webp" src="media/overview.mp4" aria-label="艺术维基全功能版介绍片"></video>
  <aside><h3>视频小节</h3>
  ${[[0,'产品简介与资源规模'],[57,'高清图像浏览'],[76,'组合检索与以图搜图'],[117,'作品关联与元数据'],[144,'教学自由标注'],[187,'龙脉书典'],[197,'AI问答与文章创作']].map(([s,t])=>`<button data-time="${s}"><b>${pad(Math.floor(s/60))}:${pad(s%60)}</b>${t}</button>`).join('')}
  </aside></div>`);

const reel = items => {
  const row = ([kind,name,file,count]) => `<div class="reel-item"><img src="media/majors/${file}" alt=""><small>${kind}</small><span>${esc(name)}</span>${count?`<b>${count.toLocaleString('zh-CN')} 幅</b>`:''}</div>`;
  const html = items.map(row).join('');
  return `<section class="resource-reel" tabindex="0" aria-label="代表性资源，自下向上滚动"><h2>代表性资源</h2><div class="reel-view"><div class="reel"><div>${html}</div><div aria-hidden="true">${html}</div></div></div></section>`;
};
const majorPage = (n,title,lead,reasons,items) => section(n,title,
  `<div class="major-layout"><section><p class="lead">${lead}</p>${facts(reasons)}</section>${reel(items)}</div>`,'','major-page');
const artMajorPage = () => majorPage(5,titles[4],
  '艺术判断依赖细看。笔锋、墨色、绢纹和颜料层次，要放大到接近原作的尺度，临摹和赏析才有可以讨论的对象。作者、馆藏、题跋和印鉴这些可核对的档案，则让史论研究和创作参考回到可靠的出处。',
  [
    ['课堂临摹','书法、绘画课可放大碑帖、笔触和绢本纹理，对照局部讲解用笔、结构和设色。'],
    ['创作参考','按材质、流派、画幅、比例和主色调查找参考作品，服务素描、色彩、设计和毕业创作。'],
    ['史论研究','结合作者、馆藏、题跋、印鉴和相关作品，开展风格比较、版本核对和专题阅读。'],
    ['教学展示','教师可标注画面、生成讲解视频，并把课程作品用于课堂放映和院系展览。'],
    ['全国推广','结合观致·数字展播系统，可将师生课程作品与创作成果向全国使用单位推广宣传。']
  ],
  [
    ['套系','北山十宝·宋刻淳化阁帖（泉州本，陆恭旧藏本）','39b6028168cc.webp',42],
    ['套系','北山十宝·唐颜真卿大字麻姑仙坛记（何绍基旧藏本）','fbb82aca3054.webp',35],
    ['套系','明王宠真行草书','d4e2507eafa4.webp',128],
    ['套系','清代弘仁《黄山图册》','fb2070e8309e.webp',60],
    ['套系','法海寺明代壁画','032f8c962db5.webp',57],
    ['套系','龙门造像千种','40defbd5f3d7.webp',301],
    ['套系','欧文·琼斯《装饰法则》插图集','0dbfc4d338cd.webp',114],
    ['套系','字形纹章图案集（Schriften Atlas）','fd7a6b722bee.webp',158],
    ['套系','鲁迅郑振铎合编木刻水印笺纸集《北平笺谱》','14786a405415.webp',299],
    ['书籍','虎丘图卷','eb4e96127a77.webp'],
    ['书籍','历代画像传','0a1099bafc36.webp'],
    ['书籍','花卉装饰图案 31种(Floriated ornament.a series of thirty-one designs)','e374e90dc270.webp'],
    ['书籍','御刻三希堂石渠宝笈法帖 1-16卷 共32卷','a22792d44fd6.webp'],
    ['书籍','郁冈斋墨妙 十卷','5ea2989f19c4.webp'],
    ['书籍','胡氏印存','4e246b53fa80.webp']
  ]);
const humanitiesPage = () => majorPage(6,titles[5],
  '人文专业要讲清一个时代，文字和图像都是材料。照片、舆图、碑刻和古籍图像保存了文献之外的现场；和史料放在一起读，制度、城市与社会生活才有可以指认的细节。',
  [
    ['文史互证','历史照片、舆图、墓志和人物图像可与文献对读，讲解制度、城市和社会生活。'],
    ['经典图像','《诗经》《离骚》《红楼梦》等文学图像，便于在文本之外观察人物、场景和传播。'],
    ['古籍阅读','书籍栏目收录方志、史书和文学典籍，可供课程指定阅读和专题资料查找。'],
    ['通识教学','学生即使不熟悉艺术术语，也可以从画面中的人物、器物和场景进入历史与文化议题。']
  ],
  [
    ['套系','1945年日本停战投降文件集','8dc594e150c1.webp',18],
    ['套系','国际日本文化研究中心历史地图集','a63420650d42.webp',1478],
    ['套系','《亚细亚大观》影集','00e60403c7a2.webp',1575],
    ['套系','历代帝王圣贤名臣大儒遗像','aaa707b4aa61.webp',72],
    ['套系','《孔子圣迹图》辑1·明代版本','5f93eafb200e.webp',36],
    ['套系','北京大学(燕京大学)老照片','e610da121de9.webp',2236],
    ['套系','布里斯托尔大学“中国历史照片”项目','12fc202070e2.webp',23901],
    ['套系','唐代《开成石经》拓片集','14dd4067fa5e.webp',250],
    ['套系','历代墓志铭拓片集','2ae8bb07cc71.webp',675],
    ['套系','费正清“稻田课”教学幻灯片','565ff94b43e8.webp',839],
    ['套系','清代门应兆《补绘离骚图册》','f3416c528ea8.webp',157],
    ['套系','宋代马和之《诗经图卷》','d2f7397e0edc.webp',16],
    ['套系','绀纸金银文字《大唐西域记》','5bc6f6016547.webp',269],
    ['套系','清代孙温《红楼梦》工笔彩绘图册','41a19dcf031e.webp',205],
    ['书籍','华阳国志 十二卷','c43dff6e9822.webp'],
    ['书籍','史记评林 卷1至30 总130卷 补史记1卷','cc45c307ca46.webp'],
    ['书籍','《楚辞集注》【宋】朱熹（1130-1200） 张肇林校','621ba0a8f01d.webp'],
    ['书籍','黄山志定本','0fef345e04f3.webp'],
    ['书籍','塔里木盆地考古记','46dda9718003.webp']
  ]);
const stemPage = () => majorPage(7,titles[6],
  '理工知识最终要回到可观察的对象。营造图稿、工艺图谱、本草和星图，记录了结构如何建成、材料如何加工、仪器如何使用。建筑、工程、农学、医学和自然科学课程借助这些图像，可以把原理和具体的工序、标本与测算对上看。',
  [
    ['工程营造','铁路、建筑、舟船和营造图稿可用于建筑史、工程制图和结构对照。'],
    ['工艺流程','制瓷、造纸、纺织、采矿和金属加工图谱，便于讲解材料、工序和工具。'],
    ['博物医药','本草、鸟类、植物、海洋生物和医学典籍，可为农学、药学和生命科学提供图像史料。'],
    ['测算观察','星图、舆图和天文仪器图，可配合科技史课程理解古代观测与测绘。']
  ],
  [
    ['套系','京张路工撮影','2dc86810b8aa.webp',180],
    ['套系','梁思成《宋营造法式图注》','2f52df14e3f6.webp',38],
    ['套系','梁思成手绘中国古建筑图稿集','8574110680f7.webp',59],
    ['套系','北京皇城建筑装饰','bacd59651584.webp',81],
    ['套系','日本国建筑装饰图','11da51158a96.webp',54],
    ['套系','中国自然历史绘画·煤炭开采工艺图谱','8ace77818f03.webp',12],
    ['套系','中国自然历史绘画·玻璃制造工艺图谱','cb8e656c60b1.webp',12],
    ['套系','中国自然历史绘画·金属手工艺图谱','8d58d9220356.webp',144],
    ['套系','中国自然历史绘画·舟船图谱','cac3534644d1.webp',24],
    ['套系','清代《陶瓷谱图册》','bc70b5de4fbc.webp',14],
    ['套系','清代《新诗造纸书画谱》','4e05ba15c441.webp',24],
    ['套系','清代《御题棉花图册》','5029e7bee781.webp',20],
    ['套系','清代聂璜《海错图》','85bcde2735f5.webp',164],
    ['套系','约瑟夫·雷杜德《手绘植物图谱》','7653bd6587ac.webp',144],
    ['套系','约翰·古尔德《亚洲鸟类图谱》','56fdf79ea579.webp',530],
    ['套系','清代南怀仁《新制灵台仪象志图》','a0f1fc7c1e3f.webp',104],
    ['套系','梵蒂冈图书馆藏清代星图','400b01945dea.webp',24],
    ['套系','中外舆图与星图合集','155c324024d4.webp',239],
    ['套系','哈尔滨傅家甸特大瘟疫纪实相册','7dba65a51cea.webp',61],
    ['书籍','天工开物 上中下卷 明崇祯十年涂绍煃刊本','6323aaed627c.webp'],
    ['书籍','几何原本 六卷 明万历時期刊本','bb74d55a7643.webp'],
    ['书籍','农政全书 卷01至28 总六十卷','36f0bca7bae1.webp'],
    ['书籍','黄帝内经素问','ebb1ef8cae2e.webp'],
    ['书籍','本草品汇精要 共42卷 缺卷7.8.19.20.21.24-33','c47f686db8ea.webp'],
    ['书籍','园冶(3卷)','de09a1d70799.webp'],
    ['书籍','京张路工摄影 上卷','e82e066fa778.webp'],
    ['书籍','宇宙学汇编（Compendium of Cosmography）','832999a29459.webp']
  ]);
const works = [
  ['米芾','蜀素帖','书法教学 · 笔画与绢本纹理',0.746,0.49,24,1237.4],
  ['维米尔','戴珍珠耳环的少女','油画教学 · 局部光影与笔触',0.46,0.43,3.8,11722.1],
  ['克里姆特','斯托克莱特别墅餐厅壁饰九幅草图','装饰设计 · 纹样与整体构图',0.53,0.5,11,20530]
];
const resources = () => section(3,titles[2],
  `${numbers([['227.81<em>万幅</em>','作品图像'],['112<em>个</em>','国家和地区'],['2,473<em>所</em>','艺术机构'],['16,809<em>位</em>','艺术家'],['5,700<em>余册</em>','书籍'],['39.36<em> TB</em>','图像文件总量']])}
  <div class="zoom-bar">${tabs(['米芾 · 书法','维米尔 · 油画','克里姆特 · 装饰画'],'artTabs')}<div id="work-title"></div></div>
  <div class="viewer"><div id="osd" aria-label="作品查看器，拖动平移，滚轮或双指缩放"></div>
    <div class="zoom-tools"><button data-zoom="out" aria-label="缩小">−</button><button data-zoom="in" aria-label="放大">＋</button><button data-zoom="home">全图</button><button data-zoom="detail">看细节</button></div>
  </div><div class="notes"><div><button id="mode" class="link"></button></div></div>`,'','zoom-page');

const rights=()=>section(12,'作品来源与知识产权',split(
  figure('monet','莫奈《干草堆，雪景效果，早晨》 · 保罗·盖蒂博物馆','plain'),
  `${facts([['公共版权作品','作者去世50年以上（部分国家为60年、70年）、进入公有领域的作品可自由使用。'],
    ['CC0共享版权作品','查阅原发布机构或权利人的 CC0 声明，确认适用的图像版本与范围。<small>CC0 是“知识共享”组织的版权协议，此协议权利人放弃著作权，允许自由使用（包括商用）。目前，全球约 2,100 所艺术机构以此协议共享作品。</small>'],
    ['签约授权作品','依据艺术家或艺术机构的授权协议区分展示、分发等权利。仅获展示授权的作品不提供原图下载。']])}
    <blockquote class="pledge">1. 本产品上线至今，尚无1例版权相关纠纷与诉讼。<br>2. 一切版权责任由产品开发单位承担，与使用单位无关。</blockquote>`));
const review=()=>section(13,'意识形态与内容安全',
  `<div class="safety"><div class="four" aria-label="四重审核机制"><span class="shield" aria-hidden="true">${shieldIcon}</span>${[
    ['专业人工审核','全库作品由人工逐幅审核图像与元数据，涉及政治、民族、色情、宗教、暴恐等敏感内容的作品严格审查、全面下架。'],
    ['自研元数据与图像审核','使用自研技术筛查作品文字信息和图像风险。'],
    ['“阿里云”内容审核服务','辅助识别敏感文本及存在风险的图像。'],
    ['“阿里云”资源强制扫描审核','本产品数据和文件均存储于“阿里云”服务器，自动接受“阿里云”强制扫描审核，是最为严格、智能的兜底安全保障。']
  ].map(([h,p],i)=>`<section><b>0${i+1}</b><h3>${h}</h3><p>${p}</p></section>`).join('')}</div>
  <p class="note">可根据校方要求协商专项排查、目录报备及问题反馈处理方式，具体以双方确认的保障方案为准。</p></div>`,'<small>四重审核机制</small>');

const products=[
  ['艺术维基',227.81,'全球艺术图像、人文文献与教学工具'],
  ['橙艺艺术在线',1.5,'艺术图书约 1.7 万册，视频教程 1,000 余小时'],
  ['ArtLib 世界艺术鉴赏库',32.91,'中外艺术鉴赏、艺术专题与艺术故事'],
  ['雅昌艺术教育课堂',63.85,'中国艺术图像，支持题材、技法等筛选'],
  ['中华珍宝馆',66,'中国历代书画为主，支持局部内容检索']
];
const scalePage=()=>{
  const wikiCount=products.find(([name])=>name==='艺术维基')[1];
  const rows=products.filter(([name])=>name!=='橙艺艺术在线').map(([name,n,p])=>`
    <div><strong>${name}</strong><div class="bar"><i style="width:${n/wikiCount*100}%"></i></div><b>${n}</b>
      <span class="ratio">${name==='艺术维基'?'—':`约 ${(wikiCount/n).toFixed(2)} 倍`}</span><p>${p}</p></div>`).join('');
  return section(8,'资源规模对比',
    `<div class="bars"><small><span>作品图像数量　/　万幅</span><span>艺术维基 ÷ 对比产品</span></small>${rows}</div>
    <p class="note"><strong>橙艺艺术在线</strong>　主要内容为艺术图书与视频课程，与以上主打艺术作品图像的产品定位有较大区别，不以图像数量衡量（艺术图像约1.5万幅），故不纳入上表。</p>`);
};
const pairs=[
  [1,2,'梵高《星月夜》','ArtLib','',2467.8,42.1,[0.474,0.427,0.495,0.484]],
  [9,10,'维米尔《戴珍珠耳环的少女》','ArtLib','',11.45*1024,37.7,[0.50,0.21,0.40,0.38]],
  [4,5,'张择端《清明上河图》','ArtLib','比较街市人物、店招和屋檐细节；长卷研究还应核对卷尾、题跋与印鉴的收录范围。',3.66*1024,54,[0.367,0.41,0.232,0.38]]
];
const quality=()=>section(9,'图像品质抽样对比',
  `<div id="comparison"></div>
  <table class="compare-table" id="compareTable">
    <thead><tr><th>作品</th><th>艺术维基</th><th>对照方</th><th>体积对比</th></tr></thead>
    <tbody></tbody>
  </table>`,'','compare-page');
const searchProducts=['艺术维基·全球艺术资源库','ArtLib 世界艺术鉴赏库','雅昌艺术教育课堂','中华珍宝馆'];
const searchFeatures=[
  ['AI 自然语言问答检索','可用自然语言提问，查找作品及元数据','有此功能，长期报错无法使用','不支持','不支持'],
  ['关键字检索','中英文作者名、作品名及元数据全文；支持二次检索和容错','作品名、作者名或简介；不支持英文、全文、二次检索和容错','作者名、作品名模糊检索','作者名、作品名；不支持英文、二次检索和容错'],
  ['双语互译检索','中英文自动互查，如“中国”与“China”','不支持','不支持','不支持'],
  ['组合条件检索','7 项：国家、流派、材质、体积、画幅、比例、主色调','3 项：作品名、作者名、简介','4 项：分类、题材、技法、型制','不支持'],
  ['分类检索','各栏目均可按关键字或多项属性检索','艺术机构、艺术家可按名称或简介检索','不支持','可按画面对象分类，如松树'],
  ['元数据标签跳转检索','点击画幅、比例、材质、收藏机构等标签查找同类作品','可点击作者名、收藏机构检索','不支持','不支持'],
  ['以图搜图','支持电脑上传、手机扫码上传或粘贴图片网址，查找相同或相似作品','有此功能，长期报错无法使用','不支持','可按画面局部内容检索'],
  ['色彩检索','可按 18 种主色调检索','不支持','不支持','不支持']
];
const featurePage=()=>section(10,titles[9],
  `<div class="matrix"><table aria-label="四款产品的搜索功能比对">
    <thead><tr><th scope="col">检索功能</th>${searchProducts.map(name=>`<th scope="col">${name}</th>`).join('')}</tr></thead>
    <tbody>${searchFeatures.map(([feature,...cells])=>`<tr><th scope="row">${feature}</th>${cells.map((text,i)=>`<td data-product="${searchProducts[i]}">${text}</td>`).join('')}</tr>`).join('')}</tbody>
  </table></div>`);
const teachFeatures=[
  ['图像多倍放大欣赏','Deep Zoom 多倍放大仍保持精度；可旋转、镜像，调节色彩，并自由标注','有；不支持几何调节、色彩调节和自由标注','有“查看高清大图”，放大后图像严重模糊；不支持几何调节、色彩调节和自由标注','有；不支持几何调节、色彩调节和自由标注'],
  ['版权作品保护','缩略图和图像瓦片加水印，瓦片展示有扰码混淆','缩略图和图像瓦片无水印，下载工具可拼合为完整图像','缩略图和图像瓦片无水印，下载工具可拼合为完整图像','缩略图和图像瓦片无水印，下载工具无法直接拼合为完整图像'],
  ['作品图像色调与色彩分析','展示主色调，并以柱状图显示主要色彩构成及占比','无相同或类似功能','无相同或类似功能','无相同或类似功能'],
  ['主题展播屏保','无操作默认 2 分钟后自动展播；预设 230 余套主题，也可展播本单位内容','无相同或类似功能','无相同或类似功能','无相同或类似功能'],
  ['知识分享','网站、H5 和小程序均可分享任意页面','小程序可分享，网站未见分享','小程序可分享，网站未见分享','小程序可分享，网站未见分享'],
  ['壁纸生成','按设备屏幕尺寸选取画面，一键生成壁纸','无','无','无'],
  ['视频生成','在画面中模拟摄像机镜头漫游，生成可用于教学的高清4K视频。','无','无','无'],
  ['元数据一键复制','可一键复制作品全部元数据，粘贴到其他软件使用','无','无','无'],
  ['元数据勘误补正','可提交勘误或补充，审核后展示','无','无','无'],
  ['作品原图下载','约 56% 的作品可下载原图（部分作品受版权限制不提供下载服务）','支持下载较小体积的作品图像','未见下载按钮','付费用户可下载']
];
const teachPage=()=>section(11,titles[10],
  `<div class="matrix matrix-scroll" tabindex="0" aria-label="四款产品的教学功能对比"><table aria-label="四款产品的教学功能对比">
    <thead><tr><th scope="col">对比功能</th>${searchProducts.map(name=>`<th scope="col">${name}</th>`).join('')}</tr></thead>
    <tbody>${teachFeatures.map(([feature,...cells])=>`<tr><th scope="row">${feature}</th>${cells.map((text,i)=>`<td data-product="${searchProducts[i]}">${text}</td>`).join('')}</tr>`).join('')}</tbody>
  </table></div>`,'','teach-page');
const sceneCard = (s,i,clone) => `<button data-scene="${i}" ${clone?'tabindex="-1" aria-hidden="true"':`aria-label="${s.video?'播放':'查看'}：${esc(s.title)}"`}><img src="media/scenes/t/${s.id}.webp" alt="">${s.video?'<b>视频</b>':''}<span>${esc(s.title)}</span></button>`;
const events=()=>{
  const [start,name,en]=[...chapters].reverse().find(([p])=>p<=14);
  const wall = scenes.map((s,i)=>sceneCard(s,i,false)).join('');
  const loop = scenes.map((s,i)=>sceneCard(s,i,true)).join('');
  return `<article class="spread halves"><section>
    <div class="heading"><div><div class="eyebrow">${pad(chapters.findIndex(([p])=>p===start)+1)}　${name} <span>/　${en}</span></div>
    <h1>${titles[13]}</h1></div></div>
    <h2>活动</h2>${facts([
      ['多种线上活动','线上知识有奖竞猜、名画猜猜猜、艺术拼图挑战赛……'],
      ['线下展览活动','200余种主题展览，结合图文展板、大屏展播与现场竞猜活动。']
    ])}<div class="exhibit-row">${[5,1,2,3,4].map(n=>picture(`fujian-${n}`,`福建省图书馆 · 艺术维基线下主题展 ${n}`)).join('')}</div><h2>服务</h2>${facts([
      ['作品原图下载服务','正式使用单位师生可下载全库 56% 以上版权许可分发、传播的作品原图。'],
      ['师生成果推广服务','具有一定艺术创作水平的师生，可在艺术维基中免费创建专栏、发表作品，提升艺术影响力。'],
      ['院校成果推广服务','可将学校自有教学成果、文化成果制作成专辑，既可在本校各类屏幕、电子白板等设备播放，也可经学校授权后在全国其<b>观致·数字展播系统</b>使用单位推广宣传。<button class="primary inline" data-video="https://cdn.longmai.link/%E8%A7%82%E8%87%B4%E4%BA%A7%E5%93%81%E4%BB%8B%E7%BB%8D%C2%B7%E5%86%85%E5%AE%B9%E7%AF%87-720%28%E9%99%95%E8%A5%BF%E9%BE%99%E8%84%89%E4%BA%91%29.mp4">'+playIcon+'了解观致产品</button>']
    ])}</section><section class="scenes" aria-label="应用场景照片，自下向上缓慢滚动"><div class="marquee"><div class="masonry">${wall}</div><div class="masonry">${loop}</div></div></section></article>`;
};
const procurement=()=>section(15,'单位接入与采购服务',split(
  `<div class="closing-copy">${facts([
    ['单位接入','校园网固定 IP 授权，校内师生免个人注册直接访问；<br>校外支持学校 VPN、CARSI 认证后访问（也可免费对接校方其他认证系统）。'],
    ['试用评估','邀请专业院系、通识教育部门和馆员共同试用，记录课程备课、文献检索和读者活动的使用反馈。'],
    ['采购与续订','核对授权范围、下载额度、培训与活动支持履约情况；<br>结合访问报表、下载报表、校方自有统计系统数据、师生反馈意见等评估。']
  ])}</div><p class="procurement-note">说明：<br>本资料中艺术维基功能与数据统计日期为2026年12月21日；<br>本资料中友商产品信息经由公开信息整理，无法保证实时性、准确性，请评估单位自行索取相关资料评估对比。</p>`,
  `<section class="contact closing"><h2>艺术维基·全球艺术资源库</h2><p>全新艺境，由此开启</p><p>欢迎试用，敬请指导！</p></section>`,'procurement'));
const pages=[cover,directory,resources,videoPage,artMajorPage,humanitiesPage,stemPage,scalePage,quality,featurePage,teachPage,rights,review,events,procurement];
