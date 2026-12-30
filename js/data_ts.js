'use strict';
// 天水 · 2000 场景（非商业社区改版）。地理来自 OpenStreetMap（geo_ts.js，现代数据，含藉河与渭河河谷、秦岭北麓与陇山丘陵），
// 覆盖 36 km × 24 km（秦州古城伏羲庙、兰天广场、天水师大、五里铺、成纪新城、藉河风情线、阳坡东、麦积区桥南/马跑泉、
// 天水火车站、天水南站高铁枢纽、天水麦积山机场、花牛镇与社棠工业园）。
// 本文件补充 2000 年起的片区开放、无地铁开局（现实中天水尚无地铁，2020 年开通特色藉河谷有轨电车示范线）、
// 地铁 + 现代有轨电车（tram 制式）双制式协作、秦州伏羲古城文保、2017 宝兰高铁天水南站、图内天水麦积山机场（10/28 跑道）、
// 东南缘麦积山石窟风景门户、2024「天水麻辣烫」文旅出圈事件、本地任务与人民币经营参数。坐标单位为格（250 m），用 ll(纬度, 经度) 换算。
(function (CM) {
  const G = CM.GEOS && CM.GEOS.ts; if (!G) return;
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
  const THQ_AIR = poly([[34.5665, 105.8425], [34.5665, 105.8795], [34.5535, 105.8795], [34.5535, 105.8425]]);
  const NANGUO_SCENIC = R4(34.5660, 34.5440, 105.7020, 105.7440);
  const YUQUAN_HILL = R4(34.6020, 34.5870, 105.7050, 105.7520);
  const QINZHOU_OLD = R4(34.5865, 34.5700, 105.7020, 105.7420);
  const CHENGJI_NEW = R4(34.5860, 34.5630, 105.7680, 105.8400);

  // 背景交通：陇海铁路（普速干线）与 2017 年通车的宝兰高速铁路
  const BG_LINES = [
    { id: 'ts_longhai', kind: 'rail', name: '陇海铁路（天水站—社棠普速干线）', color: '#8d2424', speed: 80, head: [[2000, 35], [2015, 28]],
      stops: [['天水', ...rlAt('天水', 34.5675, 105.8970)], ['社棠', ...rlAt('社棠', 34.5525, 105.9810)]] },
    { id: 'ts_baolan_hsr', kind: 'rail', name: '宝兰高铁（天水南站高速走廊）', color: '#0077b6', speed: 240, head: [[2017.5, 18], [2024, 12]], y0: [2017, 7],
      stops: [['天水南', ...rlAt('天水南', 34.5443, 105.8473)]] },
  ];

  // 路面公交与城际班线比重
  const MODES = [
    { id: 'bus', name: '天水公交（含 1/6 路秦麦快线）', color: '#2b7bba', share: [[2000, 0.28], [2010, 0.25], [2020, 0.20], [2030, 0.17]] },
  ];
  const BG_SHARE = [2000, 2005, 2010, 2015, 2020, 2025, 2030].map(function (y) { return [y, +MODES.reduce(function (s, m) { return s + CM.U.interp(m.share, y); }, 0).toFixed(3)]; });

  const data = {
    traits: [
      { use: 'crossing', star: true, icon: 'bridge', label: '藉河—渭河东西狭长双城河谷',
        text: '秦州古城与麦积城区相距近 18 公里，沿狭长的藉河与渭河谷地东西排开，南北群山夹峙，全城通勤高度集中在一条河谷主轴上',
        why: '天水是典型的「两山夹一河、一市双核」河谷带状城市，秦州、成纪新城与麦积串联成 20 余公里的带状组团，极为适合高效轴向轨道与现代有轨电车。' },
      { use: 'conserve', level: 'light', star: true, icon: 'building', label: '伏羲古城与南北宅子文保',
        text: '秦州西关伏羲庙、玉泉观与明清南北宅子老街巷道狭窄，高架受限，轨交穿城需保护古建筑风貌',
        regions: ['qinzhou_old'],
        guards: ['ts_fuxi', 'ts_yuquan'],
        why: '天水是国家历史文化名城与中华人文始祖伏羲诞生地，秦州老城西关与中城集中保存着明代伏羲庙与古民居群。' },
      { use: 'tourism', star: true, icon: 'camera', label: '伏羲故里、麦积山石窟与天水麻辣烫',
        text: '夏至公祭伏羲大典、中国四大石窟之一麦积山石窟与 2024 年火遍全网的「天水麻辣烫」带来爆发式文旅与高铁客流',
        why: '天水兼具八千年大地湾文化、伏羲文化与麦积山世界遗产；2024 年春季天水麻辣烫破圈出圈，单月外地游客暴涨数倍，令天水南站与秦州老城接驳经受极限考验。' },
      { use: 'newDistrict', icon: 'building', label: '成纪新城与藉河风情带缝合双城',
        text: '过去秦州与麦积之间隔着大片农田与河滩；2010 年代起成纪新城、藉河蓄水景观带与天水南站把两区缝合成连片都市走廊',
        why: '为破解「秦麦分离」的带状结构，天水沿藉河两岸规划成纪新城与天秀大桥，并以 2020 年投运的有轨电车示范线将两区直接相连。' },
      { use: 'foresight', level: 'mid', icon: 'flag', label: '天水南站高铁新城提前布局',
        id: 'ts-south-hsr', at: 'ts_south', ym: [2017, 7], before: 2015, r: 6, region: 'huaniu_south', title: '宝兰高铁开通 · 天水南站启用',
        hit: '宝兰高铁把天水接入全国高速铁路网，早已修到高铁广场的{st}站迅速把进出站旅客分流至秦州老城与麦积城区。',
        miss: '宝兰高铁开通令天水南站客流激增，可高铁站与秦州老城相距十几公里，旅客只得排队挤上公交和出租车。',
        why: '2017 年 7 月宝兰高铁通车后，天水南站跃升陇东南最大高铁枢纽，2024 年麻辣烫热潮期间单日到发旅客屡创历史新高。' },
      { use: 'roadTransit', icon: 'bus', label: '秦麦单通道与成纪大道公交', text: '南北山地限制道路拓展，秦州到麦积全靠成纪大道与羲皇大道两条沿河动脉，早晚高峰与节假日极易拥堵',
        why: '天水河谷东西长、南北窄，1 路、6 路公交长期高负荷往返秦州与麦积之间，有轨电车或地铁能显著压缩跨区通勤时间。' },
      { use: 'modeChart', existing: true, why: '天水常规公交出行占比为估算。' },
      { use: 'portal', label: '麦积山石窟世界遗产（东南缘接驳）', why: '中国四大石窟之一的麦积山石窟坐落麦积东南 24 km 的秦岭深处，经甘泉镇与麦积旅游专线吸引大批中外游客。' },
      { use: 'scenic', label: '南郭寺与玉泉观山地风貌区', why: '秦州城南南郭寺山麓与城北玉泉观山坡为城市风景保护绿地，地面不得大规模商业开发。' },
      { use: 'finance', flavor: 'cn' },
    ],
    city: '天水', festivals: ['spring', 'lantern', 'tsfuxi', 'guoqing'],
    riverName: '藉河', hsrYear: 2017,
    roadsAtStart: true,
    stages: [[2008, '秦麦双城与藉河起步'], [2017, '成纪新城与藉河风情带'], [2020, '宝兰高铁时代'], [2024, '有轨电车与双城融合']], stageLast: '陇东南轨交文旅新时代',
    eras: [
      { id: 'ts-e1', from: 2000, name: '秦麦双城与藉河起步', tag: '史实',
        summary: '史实：2000 年的天水由西侧秦州古城（市政府、伏羲庙、老商圈）和东侧麦积铁路工业城（天水火车站、老军工与花牛苹果产区）双核组成，尚无城市轨道交通；藉河尚未蓄水成景。估算：两区依托陇海铁路与老公路各自运行，跨区公交耗时漫长。',
        grow: { pop: { qinzhou_old: 0.9, qinzhou_w: 1.35, maiji_core: 1.3, huaniu_south: 1.25 },
          jobs: { qinzhou_old: 1.25, maiji_core: 1.25, qinzhou_w: 1.2 } },
        demand: { decayHW: 0.95 },
        corridors: [{ a: 'qinzhou_old', b: 'maiji_core', f: 1.25 }, { a: 'qinzhou_w', b: 'qinzhou_old', f: 1.2 }],
        goals: [{ id: 'ts-g1', type: 'connect', months: 48, reward: 42000, title: '秦州古城第一线：伏羲庙到五里铺', desc: '先用低造价现代有轨电车或地铁串起秦州老城核心。连接天水师大、伏羲庙、兰天广场与五里铺。', anchors: [sa('天水师大'), sa('伏羲庙'), sa('兰天广场'), sa('五里铺')].filter(Boolean) }] },
      { id: 'ts-e2', from: 2010, name: '成纪新城与双城缝合', tag: '史实',
        summary: '史实：天水全面治理藉河打造十里风情线，启动秦麦之间的成纪新城、天水工业博物馆与三阳川规划，2017 年 7 月宝兰高铁天水南站建成通车，陇东南迈入高铁时代。估算：成纪新城与高铁片区迅速聚集新居民与商办岗位。',
        grow: { pop: { chengji_new: 2.8, huaniu_south: 2.2, qinzhou_w: 1.4, maiji_core: 1.35, shetang_e: 1.5, qinzhou_old: 0.7 },
          jobs: { chengji_new: 2.6, huaniu_south: 2.3, maiji_core: 1.4, qinzhou_old: 1.2, shetang_e: 1.6 } },
        demand: { sh: 1.08, hub: 1.15, decayHW: 1.05 },
        corridors: [{ a: 'chengji_new', b: 'qinzhou_old', f: 1.3 }, { a: 'huaniu_south', b: 'maiji_core', f: 1.25 }],
        goals: [{ id: 'ts-g2', type: 'connect', months: 48, reward: 48000, title: '藉河电车脊梁：五里铺到天水火车站', desc: '沿藉河风光带打通秦麦两区大动脉。连接五里铺、成纪新城、阳坡东与天水火车站。', anchors: [sa('五里铺'), sa('成纪新城'), sa('阳坡东'), sa('天水火车站')].filter(Boolean) }] },
      { id: 'ts-e3', from: 2020, name: '有轨电车与「天水麻辣烫」文旅出圈', tag: '史实',
        summary: '史实：2020 年 5 月天水有轨电车示范线（一期）开通，成为西北罕见的河谷观光通勤电车；2024 年春「天水麻辣烫」引爆全国文旅热潮，伏羲庙、古城四合院与麦积山迎来前所未有的高铁游客潮。估算：旅游休闲客流与高铁枢纽接驳需求陡增。',
        grow: { pop: { chengji_new: 1.9, huaniu_south: 1.8, shetang_e: 1.6, qinzhou_w: 1.35, qinzhou_old: 0.75 },
          jobs: { qinzhou_old: 1.45, huaniu_south: 1.9, chengji_new: 1.8, maiji_core: 1.45, shetang_e: 1.55 } },
        demand: { lz: 1.32, hub: 1.25, decayHW: 1.1 },
        corridors: [{ a: 'huaniu_south', b: 'qinzhou_old', f: 1.35 }, { a: 'chengji_new', b: 'maiji_core', f: 1.25 }] },
      { id: 'ts-e4', from: 2027, name: '模拟未来', tag: '模拟',
        summary: '模拟：此后的发展按模型推演，不代表真实历史。估算：天水沿藉河—渭河谷地与三阳川新城继续向东西拓展。',
        grow: { pop: { chengji_new: 1.5, huaniu_south: 1.5, shetang_e: 1.4, outer: 1.4 }, jobs: { chengji_new: 1.5, huaniu_south: 1.5, shetang_e: 1.4 } },
        demand: { lz: 1.22, hub: 1.18 } },
    ],
    briefing: {
      lead: '天水在现实中至今没有地铁，却凭借一条沿着藉河蜿蜒的现代有轨电车和 2024 年火遍全国的麻辣烫走出独特路径。2000 年开局时，西边的秦州伏羲古城与东边的麦积铁路城区相隔近二十公里、全靠河谷公路串联。你可以从低成本的现代有轨电车（tram 制式）起步沿着藉河串联双城，也可以大胆规划干线地铁，迎接 2017 年宝兰高铁天水南站通车与 2024 年全网文旅大客流！',
      modes: [
        ['tram', '现代有轨电车与地铁自由组合', '开局即可建设低造价的地面/高架现代有轨电车（tram 制式）沿藉河穿城，也可在核心主轴建设大运量地铁。'],
        ['bus', '秦麦跨区公交', '1 路与 6 路沿成纪大道往返两区，是轨道建成前的绝对主力。'],
        ['rail', '天水站与 2017 天水南站', '陇海普速铁路经停麦积天水站；2017 年宝兰高铁开通后，天水南站成为高铁与文旅超级入口。'],
        ['plane', '麦积山机场与麦积山石窟', '图内麦积山机场紧邻天水南站；东南缘可接驳世界遗产麦积山石窟景区。'],
      ],
    },
    airport: null,
    linkRoadYears: true,
    bg: {
      name: '天水公交与陇海/宝兰铁路', share: BG_SHARE, modes: MODES,
      road: [[2000, 0.24], [2015, 0.34], [2025, 0.36]], slow: [[2000, 1.15], [2015, 1.28], [2025, 1.32]],
      speed: [[2000, 18]], wait: [[2000, 12], [2015, 9], [2024, 7.5]],
      fare: [[2000, 1.0], [2012, 1.5], [2024, 2.0]],
      maxShare: 0.72, waitCap: 18, lines: BG_LINES,
    },
    // 天水麦积山机场 10/28 跑道（OSM 实测）
    runways: [
      { a: ll(34.56262, 105.84541), b: ll(34.55763, 105.87531), from: 2000 },
    ],
    regions: [
      { id: 'thq_air', name: '天水麦积山机场', poly: THQ_AIR, open: null, hub: true, empty: true, lockNote: '机场跑道区域不开发，可在航站楼北侧或南侧设站接驳', note: '军民合用支线机场，2008 年复航民航客运（史实）' },
      { id: 'nanguo_scenic', name: '南郭寺山地风景保护区', poly: NANGUO_SCENIC, scenic: true, relief: 2, open: null, note: '杜甫题诗的秦州城南古寺与慧音山保护区：地面不能开发' },
      { id: 'yuquan_hill', name: '玉泉观北山风貌区', poly: YUQUAN_HILL, scenic: true, relief: 2, open: null, note: '秦州北山玉泉观道观与绿屏保护地：地面不能开发' },
      { id: 'qinzhou_old', name: '秦州伏羲古城（中城·西关·大城）', poly: QINZHOU_OLD, open: 2000, plan: 'oldmix', island: true, note: '伏羲庙、天水古城、兰天广场与麻辣烫打卡核心区（史实）' },
      { id: 'chengji_new', name: '成纪新城与藉河风情带', poly: CHENGJI_NEW, open: 2005, plan: 'cbd', note: '连接秦州与麦积的河谷滨水新城、天秀大桥与市一中片区（史实）' },
      { id: 'qinzhou_w', name: '秦州主城东西翼（天水郡·七里墩·东关）', streets: ['西关街道', '中城街道', '大城街道', '东关街道', '石马坪街道', '七里墩街道', '天水郡街道'], open: 2000, plan: 'mix', island: true, note: '天水师大、秦州西十里、五里铺与天水工业博物馆（史实）' },
      { id: 'maiji_core', name: '麦积主城（道北·桥南·马跑泉）', streets: ['道北街道', '北道埠街道', '桥南街道', '马跑泉镇'], open: 2000, plan: 'mix', island: true, note: '天水火车站、麦积商贸核心与马跑泉行政文教片区（史实）' },
      { id: 'huaniu_south', name: '花牛镇与天水南站高铁新城', streets: ['花牛镇'], open: 2002, plan: 'mix', note: '宝兰高铁天水南站枢纽、麦积山机场门户与花牛苹果产区（史实）' },
      { id: 'shetang_e', name: '社棠与麦积东翼产业园', streets: ['社棠镇', '甘泉镇', '麦积镇'], open: 2008, plan: 'resind', note: '天水经开区社棠工业园与通往麦积山石窟的东南走廊（史实）' },
      { id: 'taijing_n', name: '太京·玉泉·中滩河谷外延', streets: ['太京镇', '玉泉镇', '中滩镇', '渭南镇', '皁郊镇'], open: 2012, plan: 'res', note: '藉河上游西翼与渭河谷地北翼近郊城镇带（史实）' },
    ],
    defaultRegion: { id: 'outer', name: '天水周边秦岭陇山丘陵', open: 2018, plan: 'res', sim: true },
    plans: CM.DATA.plans,
    // 2000 年人口与就业中心（估算，秦州+麦积两区合计约 116 万人）
    centers: [
      at(34.5812, 105.7245, { pop: 42000, jobs: 108000, r: 1.1 }), // 秦州龙城广场·大城·兰天广场
      at(34.5798, 105.7145, { pop: 36000, jobs: 72000, r: 1.0 }),  // 伏羲庙·西关·古城
      at(34.5735, 105.6950, { pop: 28000, jobs: 48000, r: 1.2 }),  // 天水师大·天水郡·西十里
      at(34.5825, 105.7610, { pop: 26000, jobs: 42000, r: 1.1 }),  // 五里铺·工业博物馆
      at(34.5762, 105.7980, { pop: 18000, jobs: 30000, r: 1.2 }),  // 成纪新城·藉河景观带
      at(34.5675, 105.8935, { pop: 44000, jobs: 96000, r: 1.2 }),  // 麦积区中心·天水火车站·道北
      at(34.5615, 105.8820, { pop: 32000, jobs: 58000, r: 1.1 }),  // 麦积桥南·马跑泉
      at(34.5495, 105.8475, { pop: 22000, jobs: 38000, r: 1.2 }),  // 花牛镇·天水南站片区
      at(34.5730, 105.9480, { pop: 20000, jobs: 42000, r: 1.3 }),  // 社棠工业园
      at(34.5900, 105.6620, { pop: 18000, jobs: 26000, r: 1.2 }),  // 秦州西翼·机电学院
      at(34.5020, 105.9250, { pop: 14000, jobs: 22000, r: 1.2 }),  // 甘泉镇（麦积山门户）
    ],
    rural: { pop: 210, jobs: 60 },
    roadYears: { '连霍高速': 2009, '成纪大道': 2000, '羲皇大道': 2006, '天水绕城高速': 2018 },
    bridgeYears: { '天秀大桥': 2014 }, bridgeDefaultYear: 2000,
    railYears: { '宝兰高铁': 2017 },
    simRoads: [],
    landmarks: [
      Object.assign(at(34.5798, 105.7145), { id: 'ts_fuxi', name: '天水伏羲庙与古城', w: 180, d: 150, year: 1483, kind: 'temple' }),
      Object.assign(at(34.5812, 105.7245), { id: 'ts_square', name: '龙城广场与兰天商圈', w: 160, d: 130, year: 2000, kind: 'hall' }),
      Object.assign(at(34.5890, 105.7235), { id: 'ts_yuquan', name: '玉泉观古建筑群', w: 150, d: 120, year: 2000, kind: 'temple' }),
      Object.assign(at(34.5565, 105.7240), { id: 'ts_nanguo', name: '南郭寺（诗圣碑林）', w: 140, d: 120, year: 2000, kind: 'temple' }),
      Object.assign(at(34.5778, 105.7580), { id: 'ts_indmus', name: '天水工业博物馆', w: 180, d: 130, year: 2019, kind: 'expo' }),
      Object.assign(at(34.5735, 105.7025), { id: 'ts_tsnu', name: '天水师范学院', w: 240, d: 180, year: 2000, kind: 'campus' }),
      Object.assign(at(34.5675, 105.8970), { id: 'ts_station', name: '天水火车站（陇海线）', w: 210, d: 110, year: 2000, kind: 'hall' }),
      Object.assign(at(34.5443, 105.8473), { id: 'ts_south', name: '天水南站（宝兰高铁）', w: 250, d: 135, year: 2017, kind: 'hall' }),
      Object.assign(at(34.5750, 105.7985), { id: 'ts_sports', name: '天水体育中心（成纪新城）', w: 260, d: 210, year: 2018, kind: 'stadium' }),
      Object.assign(at(34.5625, 105.8870), { id: 'ts_maiji_sq', name: '麦积商埠与马跑泉公园', w: 190, d: 150, year: 2000, kind: 'garden' }),
    ],
    facilities: [
      // 图内麦积山机场 + 东南缘世界遗产麦积山石窟门户
      { id: 'ts_thq', n: '天水麦积山机场（THQ）', t: 'air', at: ll(34.5601, 105.8604), rw: [ll(34.56262, 105.84541), ll(34.55763, 105.87531)], y0: 2008,
        pax: [[2008, 0.3], [2016, 0.7], [2024, 1.3], [2035, 2.0]], note: '2008 年复航民航客运的河谷支线机场，紧邻天水南站与电车走廊。' },
      { id: 'ts_maijishan_ext', n: '麦积山石窟世界遗产（东南缘接驳）', t: 'rail', at: ll(34.4750, 105.9750), ext: ['SE', 22], y0: 2000, tour: true,
        pax: [[2000, 1.2], [2014, 2.6], [2018, 3.8], [2024, 6.2], [2035, 7.5]], note: '中国四大石窟之一「东方雕塑陈列馆」，2014 年随丝绸之路列入世界文化遗产。' },
      // 铁路总站
      { id: 'ts_rail_main', n: '天水火车站', t: 'rail', lm: 'ts_station', pax: [[2000, 3.6], [2012, 4.8], [2018, 3.2], [2024, 3.8]] },
      { id: 'ts_rail_south', n: '天水南站（宝兰高铁）', t: 'rail', lm: 'ts_south', y0: [2017, 7], pax: [[2017.5, 4.2], [2020, 5.2], [2024, 9.8], [2035, 11.5]] },
      // 商圈、文旅、高校与医院
      { id: 'ts_qinzhou_cbd', n: '秦州兰天广场与古城商圈', t: 'cbd', lm: 'ts_square', tour: true, w: [[2000, 0.088], [2024, 0.105]] },
      { id: 'ts_fuxi_f', n: '天水伏羲庙与麻辣烫美食街', t: 'scenic', lm: 'ts_fuxi', tour: true, w: [[2000, 0.048], [2024, 0.088]] },
      { id: 'ts_maiji_cbd', n: '麦积火车站与商贸核心', t: 'shop', at: stAt('天水火车站', 34.5655, 105.8930), w: 0.068 },
      { id: 'ts_chengji_cbd', n: '成纪新城政务与商务区', t: 'cbd', at: stAt('成纪新城', 34.5762, 105.7980), y0: 2012, w: [[2012, 0.025], [2024, 0.064]] },
      { id: 'ts_indmus_f', n: '天水工业博物馆', t: 'venue', lm: 'ts_indmus', y0: 2019, tour: true, w: 0.030 },
      { id: 'ts_sports_f', n: '天水体育中心', t: 'stadium', lm: 'ts_sports', y0: 2018, w: 0.032 },
      { id: 'ts_tsnu_f', n: '天水师范学院', t: 'uni', lm: 'ts_tsnu', w: 0.056 },
      { id: 'ts_jidian_u', n: '甘肃机电职业技术学院', t: 'uni', at: stAt('机电学院', 34.5682, 105.6623), w: 0.034 },
      { id: 'ts_hosp1', n: '天水市第一人民医院', t: 'hosp', at: ll(34.5792, 105.7345), w: 0.052 },
      { id: 'ts_hosp2', n: '天水市第二人民医院（麦积）', t: 'hosp', at: ll(34.5635, 105.8915), w: 0.042 },
    ],
    districtLabels: [],
    tourism: [[2000, 0.65], [2014, 1.15], [2018, 1.55], [2020.3, 0.6], [2024.2, 2.85], [2026, 2.45], [2040, 2.65]],
    events: [
      { y: 2000, m: 1, tag: '史实', title: '2000 年的陇上江南·天水', desc: '秦州古城与麦积铁路城区沿着狭长的藉河东西遥望，城市尚无一公里轨道交通。用低造价现代有轨电车起步，或一步到位规划干线地铁，全由你决定！' },
      { y: 2008, m: 9, tag: '史实', title: '天水麦积山机场正式复航民航客运', desc: '位于麦积花牛镇的麦积山机场迎来定期民航航班，陇东南空中门户重新打开。' },
      { y: 2012, m: 6, tag: '史实', title: '成纪新城与藉河十里风情线成型', desc: '蓄水成湖的藉河风情线与成纪新城建设加速，秦州与麦积之间的空地逐步连成一片。', fx: { grow: { region: ['chengji_new'], jobs: 1.8, years: 8 } } },
      { y: 2014, m: 6, tag: '史实', title: '麦积山石窟列入世界文化遗产名录', desc: '作为「丝绸之路：长安—天山廊道的路网」重要遗产点，麦积山石窟国际知名度大增，文旅客流攀升。' },
      { y: 2017, m: 7, tag: '史实', title: '宝兰高铁通车 · 天水南站启用', desc: '丝路高铁贯通宝鸡与兰州，天水南站正式投入运营！高铁把西安、兰州周末客流源源不断送进天水。', task: { id: 'ts-e1', type: 'facShare', fac: 'ts_rail_south', target: 0.24, months: 42, rewardMonths: 1, title: '宝兰高铁接驳：直通天水南站', desc: '宝兰高铁为天水带来爆发式铁路客流。让天水南站到发旅客中至少 24% 乘坐你的有轨电车或地铁。' } },
      { y: 2020, m: 5, tag: '史实', title: '史实背景：天水有轨电车示范线通车', desc: '现实中五里铺至天水火车站的 12.9 km 天水有轨电车正式运营，成为丝路河谷的亮丽风景线；本局路网仍由你自主规划。' },
      { y: 2024, m: 3, tag: '史实', title: '「天水麻辣烫」火遍全网 · 文旅大爆发', desc: '一碗手擀粉配甘谷辣椒让天水瞬间成为全国顶流文旅之城！天水南站、伏羲庙与古城四合院迎来海量全国各地游客。', fx: { demand: { lz: 1.55, hub: 1.35, months: 10, fade: 3 } }, task: { id: 'ts-e2', type: 'facShare', fac: 'ts_fuxi_f', target: 0.26, months: 36, rewardMonths: 1, title: '麻辣烫文旅热：高效接驳伏羲古城', desc: '全国各地食客与游客蜂拥涌入秦州伏羲庙与古城四合院。让前往伏羲庙与美食街的客流中至少 26% 乘坐你的轨道交通！' } },
      { y: 2027, m: 1, tag: '模拟', title: '进入模拟发展阶段', desc: '此后人口、道路与片区变化按模拟规则推演，不代表真实历史。' },
    ],
    histTasks: [
      { id: 'ts1', appear: [2000, 6], deadline: [2008, 12], type: 'connect', reward: 42000, title: '秦州古城轴线：伏羲庙到兰天广场与五里铺', desc: '可用有轨电车或地铁连接天水师大、伏羲庙、兰天广场与五里铺，缓解秦州老城拥堵。', anchors: [sa('天水师大'), sa('伏羲庙'), sa('兰天广场'), sa('五里铺')] },
      { id: 'ts2', appear: [2003, 1], deadline: [2012, 12], type: 'connect', reward: 48000, title: '藉河东西贯通：五里铺到成纪新城与麦积', desc: '沿藉河风光带把秦州东口与麦积主城连成一线。连接五里铺、成纪新城、藉河景观公园与阳坡东。', anchors: [sa('五里铺'), sa('成纪新城'), sa('藉河景观公园'), sa('阳坡东')] },
      { id: 'ts3', appear: [2006, 1], deadline: [2015, 12], type: 'connect', reward: 48000, title: '麦积老铁路枢纽：阳坡东到天水火车站', desc: '把藉河走廊向东延伸进麦积商贸核心与陇海线总站。连接阳坡东、市一中、麦积公交总站与天水火车站。', anchors: [sa('阳坡东'), sa('市一中'), sa('麦积公交总站'), sa('天水火车站')] },
      { id: 'ts4', appear: [2009, 1], deadline: [2018, 12], type: 'connect', reward: 44000, title: '西延学府带：伏羲庙到西十里与机电学院', desc: '为秦州西部的天水郡、西十里与机电学院片区提供快速轨道。连接伏羲庙、赤峪路、西十里与机电学院。', anchors: [sa('伏羲庙'), sa('赤峪路'), sa('西十里'), sa('机电学院')] },
      { id: 'ts5', appear: [2012, 1], deadline: [2021, 12], type: 'coverage', target: 0.34, reward: 52000, title: '覆盖河谷超三成居民', desc: '步行 15 分钟可达有轨电车或地铁车站的人口不低于全图人口的 34%。' },
      { id: 'ts6', appear: [2015, 1], deadline: [2022, 12], type: 'connect', reward: 54000, title: '高铁与空港联运：阳坡东、天水南站到天水机场', desc: '配合宝兰高铁开通，打通高铁站、麦积山机场与藉河主轴的快捷换乘。连接阳坡东、东二十里铺、天水南站与天水机场。', anchors: [sa('阳坡东'), sa('东二十里铺'), sa('天水南站'), sa('天水机场')] },
      { id: 'ts7', appear: [2017, 1], deadline: [2024, 12], type: 'connect', reward: 56000, title: '高铁直通秦州古城：天水南站到伏羲庙', desc: '把高铁旅客与麻辣烫游客高效送抵秦州中心！连接天水南站、成纪新城、工业博物馆与伏羲庙。', anchors: [sa('天水南站'), sa('成纪新城'), sa('工业博物馆'), sa('伏羲庙')] },
      { id: 'ts8', appear: [2019, 1], deadline: [2026, 12], type: 'connect', reward: 50000, title: '工业遗产与滨水线：诸葛军垒到天秀大桥', desc: '沿藉河北岸串起老三线工业遗址与新城。连接兰天广场、诸葛军垒、工业博物馆与天秀大桥。', anchors: [sa('兰天广场'), sa('诸葛军垒'), sa('工业博物馆'), sa('天秀大桥')] },
      { id: 'ts9', appear: [2020, 1], deadline: [2026, 12], type: 'connect', reward: 52000, title: '东进社棠经开区', desc: '把麦积主城轨网向东延伸至社棠工业园与渭河谷地产业带。连接天水火车站、潘集寨与社棠。', anchors: [sa('天水火车站'), sa('潘集寨'), sa('社棠')] },
      { id: 'ts10', appear: [2022, 1], deadline: [2026, 12], type: 'connect', reward: 54000, title: '麦积山石窟旅游专线', desc: '修通通往东南麦积山石窟门户的快捷旅游轨道。连接天水南站、天水火车站与甘泉（麦积山门户）。', anchors: [sa('天水南站'), sa('天水火车站'), anchor('甘泉（麦积山门户）', 34.4820, 105.9550, 4)] },
    ].map(function (t) { if (t.anchors) t.anchors = t.anchors.filter(Boolean); return t; }),
    dynTasks: [
      { id: 'tsd1', from: [2005, 1], to: [2024, 12], type: 'connect', months: 36, reward: 36000, title: '三阳川北翼联络线', desc: '打通秦州城北向渭河盆地的通勤新通道。连接五里铺与南河川。', anchors: [sa('五里铺'), sa('南河川')] },
      { id: 'tsd2', from: [2012, 1], to: [2026, 12], type: 'connect', months: 36, reward: 38000, title: '城西职教直通车', desc: '把景坤西郡与城西院校片区直接接入兰天广场商圈。连接景坤西郡三中、天水师大与兰天广场。', anchors: [sa('景坤西郡三中'), sa('天水师大'), sa('兰天广场')] },
      { id: 'tsd3', from: [2018, 1], to: [2026, 12], type: 'connect', months: 36, reward: 40000, title: '成纪新家园加密接驳', desc: '把市一中与成纪新家园大社区直接连到高铁天水南站。连接成纪新家园、白崖村与天水南站。', anchors: [sa('成纪新家园'), sa('白崖村'), sa('天水南站')] },
    ].map(function (t) { t.anchors = t.anchors.filter(Boolean); return t; }),
    taskNote: '天水在现实中尚无地铁，2020 年开通了藉河有轨电车示范线。任务鼓励你灵活使用有轨电车或地铁，串联秦州伏羲古城、成纪新城、天水南站与麦积城区。',
    scenarios: [
      { id: 'ts-sc1', theme: '天水：无地铁之城', title: '以现代有轨电车贯通秦州与麦积', type: 'budgetConnect', from: [2000, 1], to: [2022, 12], months: 60, rewardMonths: 3, budgetX: 1.65,
        anchors: [['伏羲庙', 3], ['五里铺', 3], ['阳坡东', 3], ['天水火车站', 3]],
        desc: '面对百万级河谷中小城市的有限财政，无需一开始就豪建深埋地铁！在预算内沿着藉河修通伏羲庙、五里铺、阳坡东至天水火车站的全线轨道。',
        tips: ['优先采用造价低廉的现代有轨电车（tram 制式）沿藉河两岸地面/高架铺设，轻松控制在预算内', '在五里铺与阳坡东预留支线换乘条件，方便日后直通天水南站与机场', '穿行秦州伏羲古城时可走地下或沿藉河边缘绕避文保限制'] },
      { id: 'ts-sc2', theme: '天水：麻辣烫热潮', title: '秦州古城与高铁双核高密覆盖', type: 'regionCov', from: [2016, 1], to: [2026, 12], months: 60, rewardMonths: 3,
        regions: ['qinzhou_old', 'qinzhou_w', 'maiji_core'], areaName: '秦州古城与麦积主城', target: 0.65,
        desc: '宝兰高铁与全网爆火的天水麻辣烫让秦麦两区客流激增。搭配有轨电车与干线地铁，让秦州与麦积主城 65% 以上居民步行可达车站。',
        tips: ['利用 2020 年新款「天水号」五模块低地板有轨电车高密度加密发车', '一条大运量东西主轴串起秦州、成纪新城、天水南站与麦积火车站', '在兰天广场与天水火车站形成双区换乘枢纽'] },
    ],
    dataNote: [
      ['真实地理', 'hist', '藉河与渭河水系、干道、陇海铁路与宝兰高铁走廊、林地、秦州/麦积街道边界与 34 座真实有轨电车/铁路站名来自 OpenStreetMap（© OpenStreetMap 贡献者，ODbL 1.0），按 250 m 网格投影。'],
      ['史实参考', 'hist', '现实中天水尚无地铁，2008 年麦积山机场复航、2014 年麦积山石窟入遗、2017 年宝兰高铁天水南站开通、2020 年天水有轨电车示范线运营、2024 年天水麻辣烫文旅爆火。'],
      ['估算', 'est', '2000 年秦州与麦积两区人口与就业分布、增长曲线、公交比重、机场与高铁客流、造价、拨款、票价与经营参数。'],
      ['模拟', 'sim', '2026 年之后的发展、居民出行选择、道路拥堵、客流与财政结果。真实的有轨电车不会自动出现。'],
      ['', '', '本图为非商业社区改版地图，模拟结果不得作为真实天水交通规划预测。'],
    ],
    // 线路配色参考天水有轨电车青蓝与丝路麦积赭红
    lineColorsNice: ['#0088cc', '#d94832', '#2e9e5b', '#e68a00', '#7b4397', '#0097a7', '#c2185b', '#5d4037'],
  };

  data.places = (G.places || []).map(function (p) { return [p[0], p[1], p[2], p[3]]; });
  for (const lm of data.landmarks) lm.real = true;

  (CM.MAP_LIST = CM.MAP_LIST || []).push({
    id: 'ts', name: '天水', title: '天水 · 2000', sub: '真实地理 · 2000 年起 · 人民币 · 河谷有轨电车与双城轨交 · 社区扩展',
    desc: '无地铁城市也能玩出精彩！从 2000 年秦州伏羲古城与麦积铁路双城起步，沿狭长藉河谷地以高性价比现代有轨电车（tram 制式）或干线地铁缝合成纪新城，迎接 2017 宝兰高铁天水南站与 2024 天水麻辣烫文旅大潮。',
    facts: [['范围', '36 km × 24 km'], ['起始', '2000 年'], ['人口', '约 116 万'], ['货币', '人民币（CNY）'], ['制式', '有轨电车 + 地铁'], ['模式', '经营挑战 / 自由建造']],
    modes: ['challenge', 'free'], kind: 'real', mapVersion: 1,
    region: '中国内地', tagline: '伏羲故里藉河谷，以有轨电车串起秦麦双城与麻辣烫热潮', difficulty: 2, tags: ['无地铁现实', '带状河谷', '有轨电车', '文旅爆发', '社区扩展'],
    intro: '天水地处陇东南秦岭北麓，由西侧的伏羲故里秦州古城与东侧的陇海线重镇麦积城区沿狭长藉河谷地组成。现实中天水并无地铁，而是用一条穿越藉河风情线的现代有轨电车连通双城，更在 2024 年凭借天水麻辣烫引爆全国高铁文旅客流。在这里，你开局就能以低造价有轨电车沿河起步，也可在秦麦走廊规划大运量地铁，串联伏羲庙、成纪新城、2017 年启用的宝兰高铁天水南站、麦积山机场与东南缘麦积山石窟！',
    features: [
      ['tram', '无地铁城市的特色电车起步', '开局即可选用低造价现代有轨电车（tram 制式）沿藉河地面穿行，也能升级规划干线地铁'],
      ['bridge', '藉河—渭河 20 公里狭长双城带', '秦州古城、成纪新城与麦积城区东西一字排开，单轴走廊客流高度集中'],
      ['camera', '公祭伏羲大典与 2024 天水麻辣烫热潮', '夏至伏羲大典、麦积山世界遗产与 2024 现象级文旅出圈带来强劲高铁与老城客流'],
      ['train', '宝兰高铁天水南站与麦积山机场', '2017 年宝兰高铁接入全国路网，紧邻图内麦积山机场形成空铁电车综合枢纽'],
    ],
    highlights: [[2008, '麦积山机场复航'], [2012, '成纪新城与藉河风情线'], [2014, '麦积山石窟入遗'], [2017, '宝兰高铁天水南站'], [2020, '天水有轨电车示范线背景'], [2024, '天水麻辣烫全国文旅出圈']],
    geo: G, data: data,
    cfg: {
      W: 144, H: 96, ZONE: 4, START: { y: 2000, m: 1, d: 1, minute: 360 },
      systems: {
        list: ['metro', 'tram'], def: 'metro',
        metro: { name: '地铁', short: '地铁', tip: '高运量全封闭地下/高架地铁：造价较高，适合未来秦麦高密度骨干走廊' },
        tram: { name: '现代有轨电车', short: '电车', tip: '贴合天水现实定位的现代低地板有轨电车：造价远低于地铁，沿藉河地面或高架轻松贯通秦州、成纪新城与麦积', from: 2000, types: ['surface', 'elevated', 'underground'], carsBySize: { S: 1, M: 2, L: 2, XL: 2 }, carCap: 195, vmaxK: 0.9, dwell: 20, maxKmh: 75, track: { surface: 0.25, elevated: 0.42, underground: 0.65 }, station: { surface: 0.20, elevated: 0.34, underground: 0.50 }, stationOps: 0.36, minRK: 0.28 },
      },
      workWeek: { sat: [[2000, 0.52], [2020, 0.42]], school: [[2000, 0.4], [2020, 0.25]] },
      growth: Object.assign({}, CM.CFG.growth, {
        popCurve: [[2000, 1.16e6], [2005, 1.21e6], [2010, 1.25e6], [2015, 1.29e6], [2020, 1.32e6], [2026, 1.38e6], [2035, 1.44e6], [2050, 1.48e6], [2300, 1.50e6]],
        histEnd: 2026,
        jobsRatio: [[2000, 0.46], [2012, 0.49], [2024, 0.52]],
      }),
      money: { code: 'CNY', unit: '元', wan: '万元', yi: '亿元', sym: '¥' },
      econBase: 2000,
      cost: Object.assign({}, CM.CFG.cost, {
        trackPerKm: { underground: 13500, surface: 3200, elevated: 5800 },
        riverPerKm: { underground: 21000, surface: 9500, elevated: 11500 },
        hillPerKm: 4200, protectedPerKm: 4500,
        station: { underground: { S: 10000, M: 16500, L: 26000 }, elevated: { S: 4200, M: 6800, L: 11000 }, surface: { S: 2400, M: 4000, L: 6500 } },
        demolishPerCell: 18000,
        inflation: [[2000, 0.025], [2010, 0.032], [2020, 0.022], [2027, 0.02]],
      }),
      ops: Object.assign({}, CM.CFG.ops, { carKmCost: 0.0012, stationDaily: { S: 1.0, M: 1.7, L: 2.8 }, inflation: [[2000, 0.025], [2015, 0.028], [2027, 0.02]] }),
      fareDefault: { mode: 'flat', flat: 2, dist: false }, fareRange: { min: 0, max: 10, step: 0.5, scale: true },
      economy: Object.assign({}, CM.CFG.economy, {
        startFunds: 155000,
        grantBase: [[2000, 3200], [2008, 4600], [2015, 6400], [2020, 7600], [2025, 8600], [2035, 9200], [2050, 9600]],
        debtLimit: -100000, rewardScale: 0.14,
        bonds: { local: { rate: [[2000, 0.048], [2012, 0.044], [2020, 0.034], [2035, 0.032]], quotaMonths: 6, capMonths: 28 }, ct: { spread: 0.015, quotaMonths: 4, capMonths: 18 }, term6: 0.004 },
      }),
      choice: Object.assign({}, CM.CFG.choice, {
        carAccess: 6.0,
        vot: [[2000, 8], [2010, 16], [2020, 28], [2030, 36]],
        carCostPerKm: [[2000, 0.55], [2015, 0.72], [2025, 0.82]],
        parking: [[2000, 1], [2015, 4], [2025, 7]],
        occupancy: [[2000, 2.2], [2015, 1.7], [2025, 1.5]],
        hoRate: [[2000, 0.24], [2015, 0.31], [2025, 0.36]],
        workerRate: [[2000, 0.44], [2015, 0.47], [2025, 0.49]],
        distDecayHW: [[2000, 4.8], [2015, 6.2], [2025, 7.2]],
        distDecayHO: [[2000, 2.6], [2015, 3.4], [2025, 4.0]],
        purposeShare: { sc: [[2000, 0.24], [2025, 0.20]], md: [[2000, 0.06], [2025, 0.08]], lz: [[2000, 0.22], [2025, 0.30]] },
      }),
      road: Object.assign({}, CM.CFG.road, { capGrowth: [[2000, 0.9], [2012, 1.25], [2024, 1.55], [2040, 1.7]] }),
      macro: {
        area: '地图范围（天水市秦州区、麦积区与藉河谷地）', region: '中国内地',
        gdp0: 1100000, revRatio: [[2000, 0.085], [2015, 0.095], [2030, 0.105]], revElastic: 1.2,
        prod: [[2000, 0.065], [2010, 0.075], [2018, 0.052], [2024, 0.048], [2035, 0.036]],
        infl: [[2000, 0.015], [2008, 0.045], [2015, 0.020], [2022, 0.018], [2027, 0.020]], longRun: { infl: 0.02 }, histEnd: 2026,
        struct: { trade: 0.45, fin: 0.35, ind: 0.58, tour: 0.82, prop: 0.55 },
        events: [
          { id: 'gfc2008', y: 2008, m: 10, scale: 0.45 },
          { id: 'ts_hsr2017', y: 2017, m: 7, kind: 'boom', scope: '本地', title: '宝兰高铁贯通带动陇东南经济', desc: '天水融入西安—兰州两小时高铁圈，商贸物流与旅游消费明显升温。', lv: [0.012, 0.016, 0.014, 0.008, 0] },
          { id: 'covid2020', y: 2020, m: 2, scale: 0.7 },
          { id: 'ts_malatang2024', y: 2024, m: 3, kind: 'boom', scope: '本地', title: '「天水麻辣烫」现象级文旅热潮', desc: '全国游客纷至沓来，带动餐饮住宿、特产与旅游收入跨越式跃升。', lv: [0.022, 0.018, 0.010, 0] },
        ],
      },
    },
    cam: { cx: 64, cy: 44, zoom: 16 },
  });
})(window.CM);
