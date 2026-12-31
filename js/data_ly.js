'use strict';
// 洛阳 · 2000 场景（非商业社区改版）。地理来自 OpenStreetMap（geo_ly.js，现代数据，含洛河、伊河、瀍河、涧河四水、
// 邙山北岭与伊阙龙门山），覆盖 35 km × 29 km（老城丽景门/洛邑古城、隋唐洛阳城应天门、西工王城广场、洛阳火车站、
// 涧西「一五」工业基地、洛南新区开元湖与体育中心、龙门高铁站、龙门石窟世界遗产、伊滨科教新城、北郊机场与白马寺）。
// 本文件补充 2000 年起的片区开放、无地铁开局、十三朝古都重度地下考古与文保、四水跨河、涧西老工业区转型、
// 2000 龙门石窟入遗、2010 郑西高铁洛阳龙门站、图内洛阳北郊机场（08/26 跑道 + 3D 航站楼）、中国洛阳牡丹文化节、
// 本地任务与人民币经营参数。坐标单位为格（250 m），用 ll(纬度, 经度) 换算。
(function (CM) {
  const G = CM.GEOS && CM.GEOS.ly; if (!G) return;
  const U = CM.U;
  const P = G.proj, ll = function (lat, lon) { return [+((lon - P.lon0) * P.kx).toFixed(2), +((P.lat0 - lat) * P.ky).toFixed(2)]; };
  const poly = function (pts) { return pts.map(function (p) { return ll(p[0], p[1]); }); };
  const at = function (lat, lon, o) { const p = ll(lat, lon); return Object.assign({ x: p[0], y: p[1] }, o); };
  const anchor = function (name, lat, lon, r) { const p = ll(lat, lon); return { name: name, x: p[0], y: p[1], r: r || 3 }; };

  const ST0 = {}, ST1 = {};
  for (const p of G.places || []) {
    if (p[3] === 0 && !ST0[p[0]]) ST0[p[0]] = p;
    if (p[3] === 1 && !ST1[p[0]]) ST1[p[0]] = p;
  }
  const sa = function (name, r) { const p = ST0[name] || ST1[name]; return p ? { name: name, x: p[1], y: p[2], r: r || 3 } : null; };
  const stAt = function (name, lat, lon) { const p = ST0[name] || ST1[name]; return p ? [p[1], p[2]] : ll(lat, lon); };
  const rlAt = function (name, lat, lon) { const p = ST1[name] || ST0[name]; return p ? [p[1], p[2]] : ll(lat, lon); };

  // 关键功能多边形
  const R4 = function (n, s, w, e) { return poly([[n, w], [n, e], [s, e], [s, w]]); };
  const LYA_AIR = R4(34.7495, 34.7325, 112.3700, 112.4060);
  const MANGSHAN_HILL = R4(34.7690, 34.7360, 112.4250, 112.5650);
  const LONGMEN_SCENIC = R4(34.5680, 34.5350, 112.4520, 112.4950);
  const SUITANG_CORE = R4(34.6920, 34.6680, 112.4420, 112.4920);
  const LUONAN_NEW = R4(34.6520, 34.5900, 112.4050, 112.5020);
  const YIBIN_NEW = R4(34.6300, 34.5400, 112.5150, 112.6350);

  // 背景交通：陇海铁路、焦柳铁路与 2010 年通车的郑西高速铁路（洛阳龙门站）
  const BG_LINES = [
    { id: 'ly_longhai', kind: 'rail', name: '陇海铁路（洛阳西—洛阳—洛阳东—白马寺）', color: '#8d2424', speed: 90, head: [[2000, 26], [2015, 22]],
      stops: [['洛阳西', ...rlAt('洛阳西', 34.6985, 112.3531)], ['洛阳', ...rlAt('洛阳', 34.6873, 112.4357)], ['洛阳东', ...rlAt('洛阳东', 34.6984, 112.4797)], ['白马寺', ...rlAt('白马寺', 34.7176, 112.5887)]] },
    { id: 'ly_zhengxi_hsr', kind: 'rail', name: '郑西高铁（洛阳龙门高速走廊）', color: '#0077b6', speed: 250, head: [[2010.2, 16], [2020, 10]], y0: [2010, 2],
      stops: [['洛阳龙门', ...rlAt('洛阳龙门', 34.5943, 112.4527)]] },
  ];

  // 路面公交比重
  const MODES = [
    { id: 'bus', name: '洛阳公交（含古城文旅与跨河干线）', color: '#c83e4d', share: [[2000, 0.30], [2010, 0.28], [2020, 0.22], [2030, 0.19]] },
  ];
  const BG_SHARE = [2000, 2005, 2010, 2015, 2020, 2025, 2030].map(function (y) { return [y, +MODES.reduce(function (s, m) { return s + CM.U.interp(m.share, y); }, 0).toFixed(3)]; });

  const data = {
    traits: [
      { use: 'archaeo', level: 'heavy', star: true, icon: 'building', label: '十三朝古都重度地下考古',
        text: '隋唐洛阳城、东周王城与汉魏故城层层叠压在城区之下，地铁隧道掘进极易触及历史遗址并产生额外考古与文保费用',
        regions: ['suitang_core', 'old_town'],
        why: '洛阳是夏、商、周、汉、魏、隋、唐等十三朝古都，地下分布着五大都城遗址；地铁 1、2 号线建设中曾大范围开展前置考古与遗址避让保护。' },
      { use: 'crossing', star: true, icon: 'bridge', label: '洛河伊河四水穿城',
        text: '洛河与伊河自西向东横贯古都，把涧西、西工、老城与洛南新区、伊滨新城分隔两岸，跨河地铁是打通南北新老城的关键命脉',
        why: '洛阳城市空间呈「北老城、中洛南、东南伊滨」跨河展开，王城大桥、牡丹桥、龙门大桥早晚高峰长期承压。' },
      { use: 'tourism', star: true, icon: 'camera', label: '牡丹文化节、龙门石窟与盛唐国风文旅',
        text: '四月中国洛阳牡丹文化节、世界遗产龙门石窟、应天门、洛邑古城与白马寺吸引海量全国游客，旺季客流剧增',
        why: '2000 年龙门石窟列入世界文化遗产，近年应天门、天堂明堂与洛邑古城引爆汉服文旅热潮，四月牡丹花会更令全城客运迎来年度巅峰。' },
      { use: 'conserve', level: 'mid', icon: 'building', label: '隋唐遗址与洛邑古城文保',
        text: '应天门、天堂明堂、丽景门与老城十字街严格限制高架与地表破坏，轨交穿行需采用地下工法并保护古迹风貌',
        regions: ['suitang_core'],
        guards: ['ly_yingtian', 'ly_baima'],
        why: '隋唐洛阳城国家遗址公园与洛邑古城构成洛阳核心文保轴线，地面高架受限。' },
      { use: 'newDistrict', icon: 'building', label: '跨洛河建设洛南新区与伊滨科教新城',
        text: '2000 年代起市政府南迁洛南新区（开元湖/泉舜/奥体），2010 年代再跨伊河拓展伊滨大学城与科创中心，重塑古都格局',
        why: '为避免压占老城地下遗址，洛阳采取「保护老城、跨河向南向东发展」战略，建成开元湖政务轴与伊滨科技城。' },
      { use: 'transition', level: 'mid', icon: 'building', label: '涧西「一五」老工业基地转型',
        text: '第一拖拉机厂、洛轴、中信重工等「一五」苏式红砖厂区与苏式街坊在 2000 年代经历改制转型，转向先进装备制造与文创街区',
        region: ['jianxi'],
        close: { y: 2004, m: 3, title: '涧西老工业区深化国企改制', desc: '部分传统重工与厂区重组外迁，涧西片区就业短期承压。' },
        renew: { y: 2012, m: 6, title: '先进装备制造与广州市场历史街区焕新', desc: '高端装备制造、工业文旅与现代商圈带动涧西重焕活力。' },
        why: '涧西区曾聚集全国「一五」期间 156 项重点工程中的 7 项，见证了新中国工业化与现代转型历程。' },
      { use: 'foresight', level: 'mid', icon: 'flag', label: '洛阳龙门高铁站提前布局',
        id: 'ly-longmen-hsr', at: 'ly_longmen_hsr', ym: [2010, 2], before: 2009, r: 6, region: 'luonan_new', title: '郑西高铁通车 · 洛阳龙门站启用',
        hit: '郑西高铁将洛阳纳入全国高速铁路网，早已修到高铁广场的{st}站迅速把海量高铁与石窟游客接入全城！',
        miss: '洛阳龙门高铁站迎来大客流，可地铁尚未修抵洛南，旅客只能依赖长距离地面公交进城。',
        why: '2010 年 2 月郑西高铁通车后，洛阳龙门站跃升豫西最大高铁门户，与地铁 2 号线无缝换乘。' },
      { use: 'roadTransit', icon: 'bus', label: '中州路与跨洛河大桥公交', text: '老城东西干道中州路与牡丹桥、王城大桥常年拥堵，轨道交通可立竿见影分流跨河通勤',
        why: '洛阳呈带状组团与跨河结构，中州路—王城大道—龙门大道是全城公交绝对主干。' },
      { use: 'modeChart', existing: true, why: '洛阳常规公交出行占比为估算。' },
      { use: 'scenic', label: '邙山北岭与龙门石窟世界遗产保护区', why: '北侧邙山陵墓群生态林地与南侧龙门石窟伊阙峡谷均为严格风景文物保护区，禁止地面商业开发。' },
      { use: 'finance', flavor: 'cn' },
    ],
    city: '洛阳', festivals: ['spring', 'lantern', 'lypeony', 'guoqing'],
    riverName: '洛河', hsrYear: 2010,
    roadsAtStart: true,
    stages: [[2007, '千年古都与跨河起步'], [2014, '郑西高铁与洛南成型'], [2021, '中西部非省会首通双线地铁']], stageLast: '盛唐文旅与伊滨新时代',
    eras: [
      { id: 'ly-e1', from: 2000, name: '千年古都与跨河起步', tag: '史实',
        summary: '史实：2000 年 11 月龙门石窟列入世界文化遗产，洛阳启动跨洛河南迁规划建设洛南新区；老城、西工王城广场与涧西苏式工业城依然承载全城绝大部分人口与就业，尚无地铁。估算：跨洛河与中州路东西通勤压力渐显。',
        grow: { pop: { xigong: 1.15, jianxi: 1.05, old_town: 0.9, luonan_new: 2.2 },
          jobs: { xigong: 1.25, luonan_new: 2.4, old_town: 1.15, jianxi: 1.0 } },
        demand: { decayHW: 0.96 },
        corridors: [{ a: 'jianxi', b: 'xigong', f: 1.3 }, { a: 'xigong', b: 'old_town', f: 1.25 }, { a: 'luonan_new', b: 'xigong', f: 1.2 }],
        goals: [{ id: 'ly-g1', type: 'connect', months: 48, reward: 46000, title: '中州路东西主脉：牡丹广场到应天门与丽景门', desc: '沿中州路串起涧西、西工王城与隋唐老城核心。连接牡丹广场、王城公园、应天门与丽景门。', anchors: [sa('牡丹广场'), sa('王城公园'), sa('应天门'), sa('丽景门')].filter(Boolean) }] },
      { id: 'ly-e2', from: 2010, name: '郑西高铁、洛南崛起与伊滨启航', tag: '史实',
        summary: '史实：2010 年 2 月郑西高铁洛阳龙门站通车，洛南新区开元湖商圈、博物馆群与体育中心全面成熟，东翼伊滨新区启动建设；2016 年洛阳地铁获批动工。估算：洛南新区人口岗位激增，跨洛河南北通勤跃升为主走廊。',
        grow: { pop: { luonan_new: 2.6, yibin_new: 2.4, luolong_outer: 1.8, xigong: 1.05, old_town: 0.85 },
          jobs: { luonan_new: 2.8, yibin_new: 2.4, xigong: 1.3, jianxi: 1.25 } },
        demand: { sh: 1.08, hub: 1.18, lz: 1.15, decayHW: 1.06 },
        corridors: [{ a: 'luonan_new', b: 'xigong', f: 1.35 }, { a: 'luonan_new', b: 'yibin_new', f: 1.25 }],
        goals: [{ id: 'ly-g2', type: 'connect', months: 48, reward: 52000, title: '跨洛河南北轴：洛阳火车站直抵龙门高铁', desc: '跨越洛河打通老城普速火车站与洛南高铁门户！连接洛阳火车站、解放路、文博园、开元湖与龙门高铁。', anchors: [sa('洛阳火车站'), sa('解放路'), sa('文博园'), sa('开元湖'), sa('龙门高铁')].filter(Boolean) }] },
      { id: 'ly-e3', from: 2021, name: '双线地铁通车与盛唐文旅出圈', tag: '史实',
        summary: '史实：2021 年洛阳地铁 1 号线与 2 号线同年开通，成为中西部首个开通地铁的非省会城市；应天门、洛邑古城汉服体验与龙门石窟夜游引爆全国文旅！估算：旅游休闲与高铁接驳客流创新高。',
        grow: { pop: { yibin_new: 2.2, luonan_new: 1.8, luolong_outer: 1.5, chanhe_e: 1.4 },
          jobs: { luonan_new: 1.9, yibin_new: 2.1, suitang_core: 1.5, old_town: 1.4 } },
        demand: { lz: 1.32, hub: 1.22, decayHW: 1.12 },
        corridors: [{ a: 'yibin_new', b: 'luonan_new', f: 1.35 }, { a: 'luonan_new', b: 'suitang_core', f: 1.3 }] },
      { id: 'ly-e4', from: 2027, name: '模拟未来', tag: '模拟',
        summary: '模拟：此后的发展按模型推演，不代表真实历史。估算：洛阳持续围绕洛南、伊滨与高新片区深化跨河轨网。',
        grow: { pop: { yibin_new: 1.6, luolong_outer: 1.5, outer: 1.4 }, jobs: { yibin_new: 1.7, luonan_new: 1.5 } },
        demand: { lz: 1.25, hub: 1.18 } },
    ],
    briefing: {
      lead: '十三朝古都洛阳坐拥洛河、伊河、瀍河、涧河四水环抱，北有隋唐洛阳城与涧西「一五」红砖工业区，南跨洛河即是开元湖洛南新区与龙门石窟世界遗产。2000 年开局时尚无地铁，你将在重度地下考古的考验下规划穿城与跨河轨网，迎接 2010 年郑西高铁洛阳龙门站通车、每年四月中国洛阳牡丹文化节与中西部非省会双线地铁时代！',
      modes: [
        ['metro', '古都地铁与考古考验', '穿行隋唐洛阳城与老城地下须防考古加价与文保限高，跨洛河与伊河串联南北新老城。'],
        ['bus', '中州路与跨河公交', '轨网建成前，中州路、王城大道与牡丹桥公交承担全城主力客流。'],
        ['rail', '洛阳站与 2010 洛阳龙门高铁站', '陇海线普速客流汇聚洛阳站；2010 年起郑西高铁洛阳龙门站跃升区域超级门户。'],
        ['plane', '图内洛阳北郊机场（LYA）', '位于邙山南麓的北郊机场（08/26 跑道）连接全国主要城市，紧邻老城北翼。'],
      ],
    },
    airport: null,
    linkRoadYears: true,
    bg: {
      name: '洛阳公交与陇海/郑西铁路', share: BG_SHARE, modes: MODES,
      road: [[2000, 0.28], [2015, 0.36], [2025, 0.35]], slow: [[2000, 1.20], [2015, 1.34], [2025, 1.32]],
      speed: [[2000, 18]], wait: [[2000, 11], [2015, 8.5], [2024, 7]],
      fare: [[2000, 1.0], [2012, 1.5], [2024, 2.0]],
      maxShare: 0.74, waitCap: 18, lines: BG_LINES,
    },
    // 洛阳北郊机场 08/26 跑道（OSM 实测）
    runways: [
      { a: ll(34.73858, 112.37463), b: ll(34.74402, 112.40110), from: 2000 },
    ],
    regions: [
      { id: 'lya_air', name: '洛阳北郊机场（LYA）', poly: LYA_AIR, open: null, hub: true, empty: true, lockNote: '机场跑道区域不开发，可在南侧航站楼周边设站接驳', note: '豫西重要民航支线与飞行学院枢纽机场（史实）' },
      { id: 'mangshan_hill', name: '邙山北岭陵墓生态保护区', poly: MANGSHAN_HILL, scenic: true, relief: 2, open: null, note: '「生在苏杭、葬在北邙」古墓群与生态山岭：地面不可开发' },
      { id: 'longmen_scenic', name: '龙门石窟世界遗产保护区', poly: LONGMEN_SCENIC, scenic: true, relief: 2, open: null, note: '2000 年列入 UNESCO 世界文化遗产的伊阙峡谷石窟：地面不可开发' },
      { id: 'suitang_core', name: '隋唐洛阳城与洛邑古城核心', poly: SUITANG_CORE, open: 2000, plan: 'oldmix', note: '应天门、天堂明堂、丽景门、十字街与洛邑古城文保核心区（史实）' },
      { id: 'luonan_new', name: '洛南新区（开元湖·龙门高铁·奥体）', poly: LUONAN_NEW, open: 2002, plan: 'cbd', note: '2000 年代起跨洛河建成的市政府、开元湖商圈、洛阳博物馆与龙门高铁新城（史实）' },
      { id: 'yibin_new', name: '伊滨科教新城（伊河南岸）', poly: YIBIN_NEW, open: 2010, plan: 'mix', note: '跨伊河拓展的高校园区、龙门实验室与东部科创中心（史实）' },
      { id: 'xigong', name: '西工主城（王城广场·洛阳火车站）', district: ['西工区'], open: 2000, plan: 'cbd', note: '周王城广场、王城公园、洛阳站与中心商业区（史实）' },
      { id: 'jianxi', name: '涧西工业城（牡丹广场·一拖）', district: ['涧西区'], open: 2000, plan: 'resind', note: '「一五」红砖工业遗产、上海市场、牡丹广场与河南科技大学（史实）' },
      { id: 'old_town', name: '老城区（丽景门·邙山南麓）', district: ['老城区'], open: 2000, plan: 'oldmix', note: '金元明清古城肌理、老城十字街夜市与道北片区（史实）' },
      { id: 'chanhe_e', name: '瀍河与白马寺东翼', district: ['瀍河回族区'], open: 2000, plan: 'mix', note: '瀍河老城、洛阳东站、杨湾与东翼白马寺走廊（史实）' },
      { id: 'luolong_outer', name: '洛龙与关林外围片区', district: ['洛龙区'], open: 2005, plan: 'mix', note: '关林庙、隋唐遗址植物园与洛龙东西延伸片区（史实）' },
      { id: 'mengjin_yanshi', name: '孟津·白马寺·偃师近郊', district: ['孟津区', '偃师区', '宜阳县', '伊川县', '新安县'], open: 2012, plan: 'res', note: '洛阳都市圈东西南北近郊走廊（史实）' },
    ],
    defaultRegion: { id: 'outer', name: '洛阳外围河谷与丘陵', open: 2016, plan: 'res', sim: true },
    plans: CM.DATA.plans,
    // 2000 年人口与就业中心（估算，市区范围约 185 万人）
    centers: [
      at(34.6740, 112.4380, { pop: 56000, jobs: 142000, r: 1.2 }), // 西工王城广场·解放路
      at(34.6873, 112.4357, { pop: 42000, jobs: 88000, r: 1.1 }),  // 洛阳火车站·道南
      at(34.6815, 112.4648, { pop: 48000, jobs: 92000, r: 1.1 }),  // 应天门·丽景门·洛邑古城
      at(34.6575, 112.3908, { pop: 58000, jobs: 118000, r: 1.3 }), // 涧西牡丹广场·上海市场·一拖
      at(34.6750, 112.3550, { pop: 32000, jobs: 56000, r: 1.2 }),  // 涧西西翼·谷水·秦岭路
      at(34.6880, 112.5020, { pop: 36000, jobs: 64000, r: 1.2 }),  // 瀍河·塔湾·洛阳东
      at(34.6186, 112.4540, { pop: 28000, jobs: 58000, r: 1.3 }),  // 洛南新区开元湖·泉舜
      at(34.6360, 112.4950, { pop: 32000, jobs: 54000, r: 1.2 }),  // 关林商贸城
      at(34.5978, 112.4564, { pop: 20000, jobs: 36000, r: 1.2 }),  // 洛阳龙门高铁站片区
      at(34.5950, 112.5500, { pop: 18000, jobs: 34000, r: 1.3 }),  // 伊滨新城
      at(34.7235, 112.5994, { pop: 14000, jobs: 26000, r: 1.1 }),  // 白马寺片区
    ],
    rural: { pop: 260, jobs: 75 },
    roadYears: { '连霍高速': 2001, '二广高速': 2006, '王城大道快速路': 2019, '古城快速路': 2017 },
    bridgeYears: { '王城大桥': 2000, '牡丹桥': 2000, '洛阳桥': 2000, '瀛洲大桥': 2007, '新街跨洛河大桥': 2019 }, bridgeDefaultYear: 2000,
    railYears: { '郑西高铁': 2010 },
    simRoads: [],
    landmarks: [
      Object.assign(at(34.6790, 112.4517), { id: 'ly_yingtian', name: '隋唐洛阳城应天门与天堂明堂', w: 230, d: 180, year: 2011, kind: 'palace' }),
      Object.assign(at(34.6852, 112.4758), { id: 'ly_luoyi', name: '洛邑古城与丽景门', w: 200, d: 160, year: 2000, kind: 'temple' }),
      Object.assign(at(34.6673, 112.4205), { id: 'ly_wangcheng', name: '王城公园（牡丹花会主场）', w: 260, d: 210, year: 2000, kind: 'garden' }),
      Object.assign(at(34.6873, 112.4357), { id: 'ly_station', name: '洛阳火车站', w: 220, d: 115, year: 2000, kind: 'hall' }),
      Object.assign(at(34.6575, 112.3908), { id: 'ly_peony_sq', name: '涧西牡丹广场与「一五」工业遗产', w: 220, d: 170, year: 2000, kind: 'hall' }),
      Object.assign(at(34.6438, 112.4395), { id: 'ly_museum', name: '洛阳博物馆（隋唐植物园）', w: 240, d: 180, year: 2011, kind: 'expo' }),
      Object.assign(at(34.6186, 112.4540), { id: 'ly_kaiyuan', name: '开元湖音乐喷泉与洛南商圈', w: 220, d: 180, year: 2005, kind: 'expo' }),
      Object.assign(at(34.6232, 112.4315), { id: 'ly_sports', name: '洛阳新区体育中心', w: 270, d: 220, year: 2006, kind: 'stadium' }),
      Object.assign(at(34.5943, 112.4527), { id: 'ly_longmen_hsr', name: '洛阳龙门站（郑西高铁）', w: 260, d: 140, year: 2010, kind: 'hall' }),
      Object.assign(at(34.5556, 112.4697), { id: 'ly_longmen_grotto', name: '龙门石窟世界文化遗产', w: 240, d: 180, year: 2000, kind: 'temple', shore: true }),
      Object.assign(at(34.7235, 112.5994), { id: 'ly_baima', name: '白马寺（中国第一古刹）', w: 210, d: 170, year: 2000, kind: 'temple' }),
      Object.assign(at(34.6060, 112.4180), { id: 'ly_haust', name: '河南科技大学（开元校区）', w: 300, d: 230, year: 2005, kind: 'campus' }),
    ],
    facilities: [
      // 图内洛阳北郊机场
      { id: 'ly_lya', n: '洛阳北郊机场（LYA）', t: 'air', at: ll(34.7413, 112.3879), rw: [ll(34.73858, 112.37463), ll(34.74402, 112.40110)], y0: 2000,
        pax: [[2000, 0.5], [2012, 1.4], [2019, 2.8], [2025, 3.2], [2038, 4.4]], note: '坐落邙山南麓的豫西民航枢纽机场，直通全国热点文旅航线。' },
      // 铁路枢纽
      { id: 'ly_rail_main', n: '洛阳火车站', t: 'rail', lm: 'ly_station', pax: [[2000, 5.2], [2010, 6.2], [2020, 4.5], [2025, 4.8]] },
      { id: 'ly_rail_longmen', n: '洛阳龙门高铁站', t: 'rail', lm: 'ly_longmen_hsr', y0: [2010, 2], pax: [[2010.2, 4.6], [2018, 9.4], [2025, 12.6]] },
      // 商圈、文旅、场馆、高校与医院
      { id: 'ly_xigong_cbd', n: '西工王城广场与中央百货商圈', t: 'cbd', at: stAt('周王城广场', 34.6738, 112.4376), w: [[2000, 0.095], [2020, 0.088]] },
      { id: 'ly_luonan_cbd', n: '洛南开元湖与泉舜商务中心', t: 'cbd', lm: 'ly_kaiyuan', y0: 2005, w: [[2005, 0.035], [2024, 0.086]] },
      { id: 'ly_jianxi_shop', n: '涧西牡丹广场与万达商圈', t: 'shop', lm: 'ly_peony_sq', w: 0.072 },
      { id: 'ly_longmen_f', n: '龙门石窟世界遗产景区', t: 'scenic', lm: 'ly_longmen_grotto', tour: true, w: [[2000, 0.068], [2024, 0.092]] },
      { id: 'ly_suitang_f', n: '应天门·洛邑古城国风景区', t: 'scenic', lm: 'ly_yingtian', tour: true, w: [[2000, 0.048], [2024, 0.088]] },
      { id: 'ly_baima_f', n: '白马寺景区', t: 'scenic', lm: 'ly_baima', tour: true, w: 0.042 },
      { id: 'ly_sports_f', n: '洛阳新区体育中心', t: 'stadium', lm: 'ly_sports', y0: 2006, w: 0.036 },
      { id: 'ly_haust_f', n: '河南科技大学', t: 'uni', lm: 'ly_haust', y0: 2005, w: 0.058 },
      { id: 'ly_lynu_f', n: '洛阳师范学院（伊滨校区）', t: 'uni', at: ll(34.5880, 112.5620), y0: 2015, w: 0.042 },
      { id: 'ly_hosp1', n: '河南科技大学第一附属医院', t: 'hosp', at: ll(34.6565, 112.4050), w: 0.056 },
      { id: 'ly_hosp2', n: '洛阳市中心医院', t: 'hosp', at: stAt('王城公园', 34.6673, 112.4205), w: 0.050 },
    ],
    districtLabels: [],
    tourism: [[2000, 1.05], [2010, 1.65], [2019, 2.35], [2020.3, 0.75], [2024, 2.95], [2040, 3.15]],
    events: [
      { y: 2000, m: 11, tag: '史实', title: '龙门石窟列入世界文化遗产名录', desc: '跨越北魏至盛唐的卢舍那大佛与十万尊造像跻身世界遗产，古都文旅能级跃升。' },
      { y: 2003, m: 6, tag: '史实', title: '洛阳跨洛河大建洛南新区', desc: '为保护老城地下隋唐遗址，洛阳拉开跨洛河南拓大幕，开元湖政务轴与体育中心陆续兴建。', fx: { grow: { region: ['luonan_new'], jobs: 1.9, years: 8 } } },
      { y: 2010, m: 2, tag: '史实', title: '郑西高铁通车 · 洛阳龙门站启用', desc: '中西部首条时速 350 公里高铁贯通洛阳，龙门站迅速成为中原西部高铁核心！', task: { id: 'ly-e1', type: 'facShare', fac: 'ly_rail_longmen', target: 0.26, months: 42, rewardMonths: 1, title: '郑西高铁门户：直通洛阳龙门站', desc: '让洛阳龙门高铁站到发旅客中至少 26% 乘坐你的地铁线路！' } },
      { y: 2011, m: 4, tag: '史实', title: '隋唐洛阳城明堂天堂与洛阳博物馆新馆开放', desc: '盛唐建筑群重现洛阳中轴，四月牡丹文化节迈向国家级文旅盛会。' },
      { y: 2014, m: 6, tag: '史实', title: '大运河与丝绸之路双入世界遗产', desc: '含嘉仓、定鼎门与汉魏故城同步入遗，洛阳成为坐拥三项世界遗产的历史名城。' },
      { y: 2021, m: 3, tag: '史实', title: '史实背景：洛阳地铁 1、2 号线同年通车', desc: '现实中洛阳于 2021 年双线齐发，成为中西部首个迈入地铁时代的非省会城市；本局路网完全由你自主绘就。' },
      { y: 2023, m: 4, tag: '史实', title: '盛唐汉服与牡丹文化节文旅出圈', desc: '应天门夜游、洛邑古城汉服与龙门石窟引爆全网打卡热潮，四月客流屡创新高！', fx: { demand: { lz: 1.4, hub: 1.25, months: 6, fade: 3 } }, task: { id: 'ly-e2', type: 'facShare', fac: 'ly_suitang_f', target: 0.28, months: 36, rewardMonths: 1, title: '盛唐文旅热：畅游应天门与洛邑古城', desc: '让前往应天门与洛邑古城景区的游客中至少 28% 乘坐你的地铁！' } },
      { y: 2027, m: 1, tag: '模拟', title: '进入模拟发展阶段', desc: '此后人口、道路与片区变化按模拟规则推演，不代表真实历史。' },
    ],
    histTasks: [
      { id: 'ly1', appear: [2000, 6], deadline: [2009, 12], type: 'connect', reward: 46000, title: '中州路古都主轴：牡丹广场到应天门与丽景门', desc: '把涧西红砖工业城、西工王城中心与隋唐老城连成洛阳第一条东西地铁。连接牡丹广场、王城公园、应天门与丽景门。', anchors: [sa('牡丹广场'), sa('王城公园'), sa('应天门'), sa('丽景门')] },
      { id: 'ly2', appear: [2003, 1], deadline: [2012, 12], type: 'connect', reward: 50000, title: '跨洛河南北骨干：洛阳火车站到开元湖与龙门高铁', desc: '打通老城火车站与洛南行政、高铁核心的跨洛河通道。连接洛阳火车站、解放路、文博园、开元湖与龙门高铁。', anchors: [sa('洛阳火车站'), sa('解放路'), sa('文博园'), sa('开元湖'), sa('龙门高铁')] },
      { id: 'ly3', appear: [2006, 1], deadline: [2015, 12], type: 'connect', reward: 48000, title: '西进涧西重工带：牡丹广场到上海市场与谷水', desc: '把 1 号线继续向西延伸服务涧西重工基地与西部居住区。连接牡丹广场、上海市场、武汉路与谷水。', anchors: [sa('牡丹广场'), sa('上海市场'), sa('武汉路'), sa('谷水')] },
      { id: 'ly4', appear: [2008, 1], deadline: [2017, 12], type: 'connect', reward: 48000, title: '东穿瀍河老城：丽景门到洛邑古城与杨湾', desc: '把东西干线向东跨过瀍河延伸至塔湾与杨湾。连接丽景门、洛邑古城、塔湾与杨湾。', anchors: [sa('丽景门'), sa('洛邑古城'), sa('塔湾'), sa('杨湾')] },
      { id: 'ly5', appear: [2010, 1], deadline: [2019, 12], type: 'connect', reward: 50000, title: '北上邙山与国花路：解放路到二乔路', desc: '向北串联洛阳火车站、国花路牡丹园与邙岭片区。连接解放路、洛阳火车站、国花路与二乔路。', anchors: [sa('解放路'), sa('洛阳火车站'), sa('国花路'), sa('二乔路')] },
      { id: 'ly6', appear: [2012, 1], deadline: [2021, 12], type: 'coverage', target: 0.36, reward: 54000, title: '覆盖古都逾三成半居民', desc: '步行 15 分钟可达地铁站的人口不低于全图人口的 36%。' },
      { id: 'ly7', appear: [2014, 1], deadline: [2023, 12], type: 'connect', reward: 52000, title: '洛南科教文体环：体育中心到兴洛湖与八里堂', desc: '加密洛南新区奥体、市民之家与龙门站周边轨道服务。连接体育中心、市民之家、兴洛湖与八里堂。', anchors: [sa('体育中心'), sa('市民之家'), sa('兴洛湖'), sa('八里堂')] },
      { id: 'ly8', appear: [2016, 1], deadline: [2025, 12], type: 'connect', reward: 54000, title: '世界遗产石窟专线：龙门高铁直抵龙门石窟', desc: '把高铁旅客与市民快捷送抵世界遗产龙门石窟景区北门！连接开元湖、龙门高铁与龙门石窟。', anchors: [sa('开元湖'), sa('龙门高铁'), anchor('龙门石窟', 34.5690, 112.4695, 4)] },
      { id: 'ly9', appear: [2018, 1], deadline: [2026, 12], type: 'connect', reward: 54000, title: '跨伊河挺进伊滨新城', desc: '跨越伊河把洛南核心与伊滨大学城、龙门实验室连为一体。连接八里堂、关林与伊滨中心。', anchors: [sa('八里堂'), sa('关林'), anchor('伊滨中心', 34.5950, 112.5550, 4)] },
      { id: 'ly10', appear: [2020, 1], deadline: [2026, 12], type: 'connect', reward: 52000, title: '古刹与空港连线：杨湾到白马寺与北郊机场', desc: '把东西轴东延至中国第一古刹白马寺，并让轨网衔接洛阳北郊机场。连接杨湾与白马寺。', anchors: [sa('杨湾'), sa('白马寺')] },
    ].map(function (t) { if (t.anchors) t.anchors = t.anchors.filter(Boolean); return t; }),
    dynTasks: [
      { id: 'lyd1', from: [2006, 1], to: [2024, 12], type: 'connect', months: 36, reward: 38000, title: '北郊空港快线', desc: '为北郊机场提供便捷地下轨道接驳。连接二乔路与北郊机场。', anchors: [sa('二乔路'), anchor('北郊机场', 34.7320, 112.3870, 4)] },
      { id: 'lyd2', from: [2012, 1], to: [2026, 12], type: 'connect', months: 36, reward: 40000, title: '涧西—洛南跨河直连', desc: '绕开中心老城，直接连通涧西与洛南奥体/高校片区。连接牡丹广场、牡丹桥与体育中心。', anchors: [sa('牡丹广场'), sa('牡丹桥'), sa('体育中心')] },
      { id: 'lyd3', from: [2016, 1], to: [2026, 12], type: 'connect', months: 36, reward: 40000, title: '关林商贸与老城联结', desc: '串联关林商贸城与洛邑古城文旅轴。连接关林与洛邑古城。', anchors: [sa('关林'), sa('洛邑古城')] },
    ].map(function (t) { t.anchors = t.anchors.filter(Boolean); return t; }),
    taskNote: '历史主题任务参考洛阳地铁 1、2 号线与洛南/伊滨/龙门石窟规划走廊，不要求复刻真实线位。',
    scenarios: [
      { id: 'ly-sc1', theme: '洛阳：跨河古都', title: '跨洛河串联老城与龙门高铁', type: 'budgetConnect', from: [2002, 1], to: [2022, 12], months: 60, rewardMonths: 3, budgetX: 1.65,
        anchors: [['洛阳火车站', 3], ['解放路', 3], ['开元湖', 3], ['龙门高铁', 3]],
        desc: '洛河把老城与洛南新区一分为二。在预算内修通下穿洛河的南北干线，把洛阳火车站、解放路、开元湖与龙门高铁站连成一条高效纵轴。',
        tips: ['解放路是洛阳最繁忙的十字换乘节点，提前预留与中州路东西线换乘条件', '注意避让隋唐洛阳城重度考古遗址以压缩附加成本', '可沿王城大道或定鼎门中轴高效过河'] },
      { id: 'ly-sc2', theme: '洛阳：牡丹花城', title: '西工老城与涧西高密度覆盖', type: 'regionCov', from: [2008, 1], to: [2026, 12], months: 66, rewardMonths: 3,
        regions: ['xigong', 'suitang_core', 'jianxi'], areaName: '西工、隋唐古城与涧西核心', target: 0.68,
        desc: '四月牡丹花会期间全城游人如织。通过东西南北十字成网，让西工、隋唐古城与涧西 68% 以上居民步行可达地铁站。',
        tips: ['中州路东西干线配涧西—洛南跨河支线能快速拉升覆盖', '保护老城地下遗址同时在应天门、王城公园加密站点服务文旅大客流'] },
    ],
    dataNote: [
      ['真实地理', 'hist', '洛河/伊河/瀍河/涧河水系、干道、陇海铁路与郑西高铁走廊、林地、区街边界与 42 座真实地铁/铁路站名来自 OpenStreetMap（© OpenStreetMap 贡献者，ODbL 1.0），按 250 m 网格投影。'],
      ['史实参考', 'hist', '2000 龙门石窟入遗、2003 洛南新区启动、2010 郑西高铁洛阳龙门站通车、2011 隋唐洛阳城遗址与洛阳博物馆、2014 大运河/丝路入遗、2021 洛阳地铁 1/2 号线同年开通。'],
      ['估算', 'est', '2000 年人口与就业分布、增长曲线、公交比重、机场与高铁客流、考古概率与经营参数。'],
      ['模拟', 'sim', '2026 年之后的发展、居民出行选择、道路拥堵、客流与财政结果。真实的洛阳地铁不会自动出现。'],
      ['', '', '本图为非商业社区改版地图，模拟结果不得作为真实洛阳交通规划预测。'],
    ],
    // 线路配色参考洛阳地铁牡丹红、天青蓝与盛唐金
    lineColorsNice: ['#d62828', '#0072bc', '#e68a00', '#2e9e5b', '#7b4397', '#0097a7', '#c2185b', '#5d4037'],
  };

  data.places = (G.places || []).map(function (p) { return [p[0], p[1], p[2], p[3]]; });
  for (const lm of data.landmarks) lm.real = true;

  (CM.MAP_LIST = CM.MAP_LIST || []).push({
    id: 'ly', name: '洛阳', title: '洛阳 · 2000', sub: '真实地理 · 2000 年起 · 人民币 · 十三朝古都考古与四水跨河 · 社区扩展',
    desc: '十三朝古都与中西部首个非省会双线地铁城：从 2000 年龙门石窟入遗起步，在隋唐洛阳城重度地下考古的考验下跨洛河、伊河串联涧西工业城、西工王城、洛南新区与伊滨新城，迎接 2010 郑西高铁与牡丹花会国风热潮。',
    facts: [['范围', '35 km × 29 km'], ['起始', '2000 年'], ['人口', '约 185 万'], ['货币', '人民币（CNY）'], ['制式', '地铁'], ['模式', '经营挑战 / 自由建造']],
    modes: ['challenge', 'free'], kind: 'real', mapVersion: 1,
    region: '中国内地', tagline: '十三朝古都重度考古，跨洛河伊河串联应天门、龙门石窟与盛唐花会', difficulty: 2, tags: ['重度考古', '四水跨河', '牡丹文旅', '工业转型', '社区扩展'],
    intro: '洛阳坐落于洛河与伊河交汇的河洛盆地，北枕邙山、南望龙门，地下叠压着东周王城、汉魏故城与隋唐洛阳城遗址。2000 年开局时尚无地铁，老城与涧西「一五」红砖工业区承载全城核心客流。你需要权衡重度考古成本，跨洛河建设连接洛南新区、2010 年启用的郑西高铁洛阳龙门站、龙门石窟世界遗产与伊滨科教新城的骨干轨网，并在每年四月迎接国色天香的牡丹文化节客流高峰！',
    features: [
      ['building', '十三朝古都重度地下考古', '隋唐洛阳城与老城地下掘进需应对考古保护费，倒逼合理规划跨河与外围线位'],
      ['bridge', '洛河与伊河跨河拓展', '跨洛河发展洛南新区、再跨伊河建设伊滨大学城，打破老城单核瓶颈'],
      ['camera', '牡丹文化节与盛唐文旅', '龙门石窟、应天门、洛邑古城与白马寺带来强劲的节庆与周末文旅票款'],
      ['plane', '洛阳龙门高铁与北郊机场', '2010 郑西高铁洛阳龙门站与图内北郊机场 08/26 跑道构成豫西空铁双门户'],
    ],
    highlights: [[2000, '龙门石窟入遗'], [2003, '跨洛河建洛南新区'], [2010, '郑西高铁洛阳龙门站'], [2011, '应天门明堂遗址开放'], [2021, '1、2 号线同年通车背景'], [2023, '汉服盛唐文旅大潮']],
    geo: G, data: data,
    cfg: {
      W: 140, H: 116, ZONE: 4, START: { y: 2000, m: 1, d: 1, minute: 360 },
      workWeek: { sat: [[2000, 0.54], [2020, 0.44]], school: [[2000, 0.42], [2020, 0.28]] },
      growth: Object.assign({}, CM.CFG.growth, {
        popCurve: [[2000, 1.85e6], [2005, 2.02e6], [2010, 2.25e6], [2015, 2.48e6], [2020, 2.75e6], [2026, 2.95e6], [2035, 3.12e6], [2050, 3.25e6], [2300, 3.35e6]],
        histEnd: 2026,
        jobsRatio: [[2000, 0.48], [2012, 0.51], [2024, 0.54]],
      }),
      money: { code: 'CNY', unit: '元', wan: '万元', yi: '亿元', sym: '¥' },
      econBase: 2000,
      cost: Object.assign({}, CM.CFG.cost, {
        trackPerKm: { underground: 15500, surface: 3800, elevated: 6800 },
        riverPerKm: { underground: 26500, surface: 12500, elevated: 14500 },
        hillPerKm: 5200, protectedPerKm: 7500,
        station: { underground: { S: 11500, M: 19000, L: 30000 }, elevated: { S: 4800, M: 7800, L: 12500 }, surface: { S: 2800, M: 4600, L: 7500 } },
        demolishPerCell: 22000,
        inflation: [[2000, 0.025], [2010, 0.034], [2020, 0.022], [2027, 0.02]],
      }),
      ops: Object.assign({}, CM.CFG.ops, { carKmCost: 0.0014, stationDaily: { S: 1.2, M: 2.0, L: 3.3 }, inflation: [[2000, 0.025], [2015, 0.029], [2027, 0.02]] }),
      fareDefault: { mode: 'dist', base: 2, step: 1, stepKm: 6, cap: 8 }, fareRange: { min: 0, max: 14, step: 0.5, scale: true },
      economy: Object.assign({}, CM.CFG.economy, {
        startFunds: 185000,
        grantBase: [[2000, 4400], [2008, 6800], [2015, 9800], [2020, 12200], [2025, 13800], [2035, 14800], [2050, 15500]],
        debtLimit: -125000, rewardScale: 0.14,
        bonds: { local: { rate: [[2000, 0.048], [2012, 0.043], [2020, 0.034], [2035, 0.032]], quotaMonths: 6, capMonths: 28 }, ct: { spread: 0.015, quotaMonths: 4, capMonths: 18 }, term6: 0.004 },
      }),
      choice: Object.assign({}, CM.CFG.choice, {
        carAccess: 6.0,
        vot: [[2000, 10], [2010, 20], [2020, 35], [2030, 44]],
        carCostPerKm: [[2000, 0.58], [2015, 0.76], [2025, 0.86]],
        parking: [[2000, 2], [2015, 5], [2025, 9]],
        occupancy: [[2000, 2.1], [2015, 1.65], [2025, 1.5]],
        hoRate: [[2000, 0.25], [2015, 0.32], [2025, 0.37]],
        workerRate: [[2000, 0.45], [2015, 0.48], [2025, 0.50]],
        distDecayHW: [[2000, 5.2], [2015, 6.8], [2025, 7.8]],
        distDecayHO: [[2000, 2.8], [2015, 3.6], [2025, 4.2]],
        purposeShare: { sc: [[2000, 0.22], [2025, 0.19]], md: [[2000, 0.06], [2025, 0.08]], lz: [[2000, 0.24], [2025, 0.32]] },
      }),
      road: Object.assign({}, CM.CFG.road, { capGrowth: [[2000, 0.95], [2012, 1.32], [2024, 1.62], [2040, 1.75]] }),
      macro: {
        area: '地图范围（洛阳市西工、老城、涧西、瀍河、洛龙与伊滨新区）', region: '中国内地',
        gdp0: 2600000, revRatio: [[2000, 0.090], [2015, 0.102], [2030, 0.110]], revElastic: 1.2,
        prod: [[2000, 0.072], [2010, 0.082], [2018, 0.056], [2024, 0.048], [2035, 0.036]],
        infl: [[2000, 0.015], [2008, 0.045], [2015, 0.020], [2022, 0.018], [2027, 0.020]], longRun: { infl: 0.02 }, histEnd: 2026,
        struct: { trade: 0.52, fin: 0.44, ind: 0.72, tour: 0.85, prop: 0.58 },
        events: [
          { id: 'gfc2008', y: 2008, m: 10, scale: 0.5 },
          { id: 'ly_hsr2010', y: 2010, m: 2, kind: 'boom', scope: '本地', title: '郑西高铁贯通提振中原副中心', desc: '洛阳融入郑州半小时高铁圈，商贸会展与旅游消费加速升温。', lv: [0.012, 0.016, 0.012, 0.006, 0] },
          { id: 'covid2020', y: 2020, m: 2, scale: 0.75 },
          { id: 'ly_hanfu2023', y: 2023, m: 4, kind: 'boom', scope: '本地', title: '盛唐国风文旅与牡丹花会消费爆发', desc: '应天门与洛邑古城引爆全国汉服文旅热，带动酒店餐饮与文旅经济走强。', lv: [0.018, 0.016, 0.008, 0] },
        ],
      },
    },
    cam: { cx: 60, cy: 48, zoom: 15 },
  });
})(window.CM);
