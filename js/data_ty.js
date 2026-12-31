'use strict';
// 太原 · 2000 场景（非商业社区改版）。地理来自 OpenStreetMap（geo_ty.js，现代数据，含南北纵贯的汾河水系、
// 西山与东山生态屏障），覆盖 26 km × 31 km（大南门与柳巷商圈、迎泽大街、五一广场、太原站、双塔寺、下元与太原理工大学、
// 长风商务区与晋阳湖、晋祠古建、尖草坪太钢片区、太原南站与图内武宿国际机场）。
// 本文件补充 2000 年起的片区开放、无地铁开局（龙城 2020 首通全自动 2 号线、2025 贯通 1 号线）、
// 晋阳双塔与钟楼街文保、太钢煤炭重工业转型、长风晋阳湖新区、2014 太原南站与大西高铁、图内武宿国际机场双跑道（2000/2025）
// 与 T1/T2/T3 3D 航站楼、晋祠庙会、本地任务与人民币经营参数。坐标单位为格（250 m），用 ll(纬度, 经度) 换算。
(function (CM) {
  const G = CM.GEOS && CM.GEOS.ty; if (!G) return;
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
  // 武宿国际机场跑道飞行区（紧靠武宿1号2号航站楼地铁站南侧，保留航站楼北侧站位可建）
  const TYN_AIR = poly([[37.7540, 112.6115], [37.7515, 112.6225], [37.7435, 112.6365], [37.7360, 112.6590], [37.7220, 112.6590], [37.7330, 112.6285], [37.7460, 112.6115]]);
  const XISHAN = R4(37.9600, 37.6808, 112.3900, 112.4280);
  const DONGSHAN = R4(37.9600, 37.8250, 112.6400, 112.6865);
  const ZHONGLOU_OLD = R4(37.8740, 37.8550, 112.5480, 112.5720);
  const CHANGFENG_NEW = R4(37.8230, 37.7680, 112.4820, 112.5460);

  // 背景交通：同蒲/石太干线铁路、2009 石太客专与 2014 大西高铁（太原南站）
  const BG_LINES = [
    { id: 'ty_tongpu', kind: 'rail', name: '同蒲铁路（太原北—太原东—太原—太原南—晋中）', color: '#8d2424', speed: 95, head: [[2000, 26], [2015, 20]],
      stops: [['太原北', ...rlAt('太原北', 37.9172, 112.5599)], ['太原东', ...rlAt('太原东', 37.8845, 112.5800)], ['太原', ...rlAt('太原', 37.8600, 112.5818)], ['太原南', ...rlAt('太原南', 37.7913, 112.6048)], ['晋中', ...rlAt('晋中', 37.6862, 112.6361)]] },
    { id: 'ty_daxi_hsr', kind: 'rail', name: '石太客专 / 大西高铁（太原—太原南）', color: '#0077b6', speed: 240, head: [[2014.5, 15], [2024, 10]], y0: [2014, 7],
      stops: [['太原', ...rlAt('太原', 37.8600, 112.5818)], ['太原南', ...rlAt('太原南', 37.7913, 112.6048)]] },
  ];

  // 路面公交比重
  const MODES = [
    { id: 'bus', name: '太原公交（迎泽大街与长治路干线）', color: '#0088cc', share: [[2000, 0.34], [2010, 0.31], [2020, 0.24], [2030, 0.20]] },
  ];
  const BG_SHARE = [2000, 2005, 2010, 2015, 2020, 2025, 2030].map(function (y) { return [y, +MODES.reduce(function (s, m) { return s + CM.U.interp(m.share, y); }, 0).toFixed(3)]; });

  const data = {
    traits: [
      { use: 'newDistrict', star: true, icon: 'building', label: '南移西进：长风商务区与晋阳湖新区崛起',
        text: '太原跨过汾河向西向南舒展，在汾河西岸建成山西大剧院、博物馆与图书馆群落的长风文化商务区及晋阳湖生态新城',
        why: '2000 年代末起长风文化商务区与晋阳湖改造大幅改变了太原「东密西疏」的传统格局，跨汾河通勤需求激增。' },
      { use: 'transition', level: 'light', star: true, icon: 'factory', label: '太钢与煤炭能源重工业基地绿色转型',
        text: '北翼尖草坪太钢与城西煤化工老厂区经历去产能、环保搬迁与不锈钢新材料升级，通勤重心逐步转向南部高新与综改区',
        region: 'jiancaoping',
        close: { y: 2013, m: 6, title: '尖草坪煤钢老厂区去产能与环保搬迁', desc: '太原推进能源重化工绿色整治，北部老工业片区传统岗位阶段性收缩。' },
        renew: { y: 2017, m: 6, title: '太钢高端新材料与城北生态更新焕新', desc: '高端特种不锈钢与三给生态片区成形，北部产城进入提质回升期。' },
        why: '山西推进资源型经济转型与生态治理，太原北部与西山重工业片区由煤钢主导转向先进制造与生态修复。' },
      { use: 'conserve', level: 'light', star: true, icon: 'building', label: '晋阳古都：钟楼街、双塔寺与晋祠文保',
        text: '明清钟楼街食品街、明代永祚寺双塔与千年晋祠古建群是两千五百年龙城文脉核心，历史街区高架建设受限',
        regions: ['zhonglou_old'],
        guards: ['ty_shuangta', 'ty_jinci'],
        why: '太原建城史逾 2500 年，迎泽老城钟楼街、双塔寺与西南晋祠构成不可复制的三晋古建轴线。' },
      { use: 'foresight', level: 'mid', icon: 'flag', label: '太原南站高铁门户提前布局',
        id: 'ty-south-hsr', at: 'ty_south_hsr', ym: [2014, 7], before: 2013, r: 6, region: 'xiaodian', title: '太原南站与大西高铁正式启用',
        hit: '华北西部大型高铁枢纽太原南站盛大启用，早已就位的{st}站轻松承接石太与大西高铁大客流！',
        miss: '太原南站开通后迅速取代老站成为高铁主力，但缺乏轨道直连令进出城长治路与太榆路严重拥堵。',
        why: '2014 年 7 月太原南站与大西高铁同步投运，距老城近 10 公里，与武宿机场共同构成城南空铁门户。' },
      { use: 'tourism', icon: 'camera', label: '晋祠名胜、双塔寺与汾河湿地文旅',
        text: '千年皇家园林晋祠、永祚寺双塔、钟楼街老字号与晋阳湖演艺吸引全国三晋文化游客',
        why: '大西与石太高铁串联晋商大院与太原古都，节假日文旅与跨省周末客流增长明显。' },
      { use: 'roadTransit', icon: 'bus', label: '南北狭长河谷与迎泽—长治路公交干网', text: '受东西两山夹峙，太原客流高度集中于南北主通道与跨汾河桥梁，路面早晚高峰拥堵显著',
        why: '东西山体制约使太原呈现典型的南北狭长带状盆地，高运量南北地铁与跨河东西干线需求迫切。' },
      { use: 'modeChart', existing: true, why: '太原常规公交出行占比为估算。' },
      { use: 'scenic', label: '西山与东山生态山体屏障', why: '东西两侧太原西山与东山生态林带地形起伏大，禁止大规模地面城市开发。' },
      { use: 'finance', flavor: 'cn' },
    ],
    city: '太原', festivals: ['spring', 'lantern', 'tyjinci', 'guoqing'],
    riverName: '汾河', hsrYear: 2014,
    roadsAtStart: true,
    stages: [[2009, '迎泽老城与石太起步'], [2015, '长风跨河与南站崛起'], [2020, '全自动地铁首通时代']], stageLast: '双跑道空港与太忻综改新时代',
    eras: [
      { id: 'ty-e1', from: 2000, name: '龙城河谷与迎泽中轴起步', tag: '史实',
        summary: '史实：2000 年的太原以柳巷钟楼街、大南门、迎泽大街、五一广场、太原站及汾河西岸下元为核心，北靠太钢、南延小店；全城尚无地铁。估算：跨汾河迎泽大桥与南北解放路—长治路承载主要客流。',
        grow: { pop: { yingze: 1.25, xinghualing: 1.15, wanbailin: 1.35, xiaodian: 1.55, changfeng_new: 2.0 },
          jobs: { yingze: 1.35, xiaodian: 1.55, changfeng_new: 2.3, wanbailin: 1.3 } },
        demand: { decayHW: 0.96 },
        corridors: [{ a: 'wanbailin', b: 'yingze', f: 1.35 }, { a: 'xiaodian', b: 'yingze', f: 1.32 }],
        goals: [{ id: 'ty-g1', type: 'connect', months: 48, reward: 46000, title: '三晋第一街：下元跨汾河到大南门与太原站', desc: '沿迎泽大街跨过汾河，连接河西高校枢纽、大南门核心商圈、五一广场与太原火车站。连接下元、太原理工大学、大南门、五一广场与太原站西广场。', anchors: [sa('下元'), sa('太原理工大学'), sa('大南门'), sa('五一广场'), sa('太原站西广场')].filter(Boolean) }] },
      { id: 'ty-e2', from: 2010, name: '长风跨河商务区与太原南站启用', tag: '史实',
        summary: '史实：2009 石太客专通车、2011 长风文化商务区五大场馆启用、2014 年 7 月太原南站与大西高铁正式开通，城市重心强劲南移。估算：长风街、学府街、亲贤—南中环商圈与太原南站客流迅速跃升。',
        grow: { pop: { xiaodian: 2.3, changfeng_new: 2.6, wanbailin: 1.75, jinyuan: 1.9, yingze: 1.3 },
          jobs: { xiaodian: 2.5, changfeng_new: 2.8, yingze: 1.4, wanbailin: 1.6 } },
        demand: { sh: 1.08, hub: 1.24, decayHW: 1.08 },
        corridors: [{ a: 'changfeng_new', b: 'xiaodian', f: 1.38 }, { a: 'xiaodian', b: 'yingze', f: 1.35 }],
        goals: [{ id: 'ty-g2', type: 'connect', months: 48, reward: 50000, title: '龙城南北中轴：大南门到长风街与晋阳街', desc: '贯通太原最繁华的南北大动脉，直抵亲贤长风商圈与城南新区。连接大南门、南内环、长风街、南中环与晋阳街。', anchors: [sa('大南门'), sa('南内环'), sa('长风街'), sa('南中环'), sa('晋阳街')].filter(Boolean) }] },
      { id: 'ty-e3', from: 2020, name: '全自动地铁首通与空铁联运新时代', tag: '史实',
        summary: '史实：2020 年 12 月太原首条地铁 2 号线全自动 GoA4 开通，2025 年 1 号线串联下元、太原站、太原南站与武宿机场，武宿国际机场三期双跑道与 T3 航站楼加速成形！估算：空铁双核与晋阳湖文旅拉动全网客流。',
        grow: { pop: { xiaodian: 1.85, jinyuan: 2.1, changfeng_new: 1.9, yuci_se: 1.75 },
          jobs: { xiaodian: 2.0, changfeng_new: 2.0, jinyuan: 1.8, yingze: 1.3 } },
        demand: { lz: 1.22, hub: 1.30, decayHW: 1.14 },
        corridors: [{ a: 'jinyuan', b: 'xiaodian', f: 1.3 }, { a: 'wanbailin', b: 'xiaodian', f: 1.28 }] },
      { id: 'ty-e4', from: 2027, name: '模拟未来', tag: '模拟',
        summary: '模拟：此后的发展按模型推演，不代表真实历史。估算：太原与晋中榆次同城化加深，汾河两岸南北双轴与武宿三期空港持续扩张。',
        grow: { pop: { jinyuan: 1.55, yuci_se: 1.6, outer: 1.45 }, jobs: { xiaodian: 1.55, changfeng_new: 1.5 } },
        demand: { lz: 1.20, hub: 1.24 } },
    ],
    briefing: {
      lead: '三面环山、汾河纵贯的千年龙城太原，在西山与东山之间展开南北狭长盆地。2000 年开局时尚无地铁，你可以从「三晋第一街」迎泽大街跨汾河走廊与解放路—长治路南北大轴起步，见证长风文化商务区崛起、太钢煤炭重工业绿色转型、2014 太原南站与大西高铁通车，最终在 2025 迎来武宿国际机场双跑道与 T3 新航站楼的空铁联运时代！',
      modes: [
        ['metro', '全自动龙城大运量地铁', 'A 型大运量与 GoA4 全自动地铁完美适配太原南北高密走廊与跨汾河动脉。'],
        ['bus', '迎泽大街与长治路公交', '在轨道成网前承担太原河谷主干通勤，高峰跨河桥拥堵明显。'],
        ['rail', '太原站 + 2014 太原南站高铁双核', '2009 石太客专与 2014 大西高铁将太原融入全国高速铁路网。'],
        ['plane', '武宿国际机场（双跑道 + T1/T2/2025 T3）', '图内紧邻太原南站东南侧，2025 启运第二跑道与 T3 航站楼，轨道直连空铁门户！'],
      ],
    },
    airport: null,
    linkRoadYears: true,
    bg: {
      name: '太原公交与同蒲/大西铁路', share: BG_SHARE, modes: MODES,
      road: [[2000, 0.30], [2015, 0.39], [2025, 0.36]], slow: [[2000, 1.24], [2015, 1.40], [2025, 1.36]],
      speed: [[2000, 17]], wait: [[2000, 10.5], [2015, 8], [2024, 6.8]],
      fare: [[2000, 1.0], [2012, 1.5], [2024, 2.0]],
      maxShare: 0.76, waitCap: 18, lines: BG_LINES,
    },
    // 太原武宿国际机场双跑道（13L/31R 已有 + 2025 扩建 13R/31L 第二跑道）
    runways: [
      { a: ll(37.73596, 112.64678), b: ll(37.75546, 112.61415), from: 2000 },
      { a: ll(37.74522, 112.62202), b: ll(37.72447, 112.65675), from: 2025 },
    ],
    regions: [
      { id: 'tyn_air', name: '太原武宿国际机场（TYN）', poly: TYN_AIR, open: null, hub: true, empty: true, lockNote: '武宿机场跑道区不开发，可在北侧航站楼与地铁站位置接驳', note: '山西门户国际机场，2025 扩建双跑道与 T3 航站楼（史实）' },
      { id: 'xishan', name: '太原西山生态山体屏障', poly: XISHAN, scenic: true, relief: 3, open: null, note: '西山国家矿山生态修复与山地林带：地面不可开发' },
      { id: 'dongshan', name: '太原东山生态山地屏障', poly: DONGSHAN, scenic: true, relief: 3, open: null, note: '东山丘陵山地生态屏障：地面不可开发' },
      { id: 'zhonglou_old', name: '钟楼街·柳巷·开化寺历史街区', poly: ZHONGLOU_OLD, open: 2000, plan: 'oldmix', note: '明清钟楼街、食品街、柳巷商圈与文庙古建文保核心（史实）' },
      { id: 'changfeng_new', name: '长风文化商务区与晋阳湖新区', poly: CHANGFENG_NEW, open: 2004, island: true, plan: 'cbd', note: '汾河西岸五大文化场馆、长风商务岛与晋阳湖生态新城（史实）' },
      { id: 'yingze', name: '迎泽区（大南门·五一广场·太原站·双塔）', district: ['迎泽区'], open: 2000, plan: 'cbd', note: '迎泽大街核心、大南门换乘枢纽、太原火车站与永祚寺双塔（史实）' },
      { id: 'xinghualing', name: '杏花岭区（府西街·大北门·太原东站）', district: ['杏花岭区'], open: 2000, plan: 'oldmix', note: '省政府北翼、胜利街、涧河与老城传统居住区（史实）' },
      { id: 'wanbailin', name: '万柏林区（下元·太原理工·西客站）', district: ['万柏林区'], open: 2000, island: true, plan: 'mix', note: '汾河西岸商业高校副中心、下元枢纽、万象城与西铭路（史实）' },
      { id: 'xiaodian', name: '小店区（长风街·亲贤·太原南站·综改区）', district: ['小店区'], open: 2000, plan: 'mix', note: '亲贤长风核心商圈、山西大学、太原南站高铁枢纽与南部高新区（史实）' },
      { id: 'jiancaoping', name: '尖草坪区（太钢·尖草坪·三给新区）', district: ['尖草坪区'], open: 2000, plan: 'resind', note: '太钢不锈重工业转型带、尖草坪北枢纽与中北大学南翼（史实）' },
      { id: 'jinyuan', name: '晋源区（晋阳古城·晋阳湖·晋祠）', district: ['晋源区'], open: 2006, island: true, plan: 'res', note: '千年晋祠古建、太原古县城、晋阳湖公园与奥体中心（史实）' },
      { id: 'yuci_se', name: '晋中榆次北翼与阳曲近郊', district: ['榆次区', '阳曲县'], open: 2014, plan: 'res', note: '太榆同城化大学城走廊与武宿机场东南延伸带（史实）' },
    ],
    defaultRegion: { id: 'outer', name: '太原周边河谷与近郊', open: 2015, plan: 'res', sim: true },
    plans: CM.DATA.plans,
    // 2000 年人口与就业中心（估算，市区范围约 255 万人）
    centers: [
      at(37.8615, 112.5565, { pop: 76000, jobs: 175000, r: 1.2 }), // 大南门·柳巷·钟楼街·五一广场
      at(37.8600, 112.5818, { pop: 58000, jobs: 108000, r: 1.1 }), // 太原站·朝阳街
      at(37.8570, 112.5120, { pop: 62000, jobs: 112000, r: 1.2 }), // 下元·太原理工大学·万柏林
      at(37.8165, 112.5556, { pop: 54000, jobs: 118000, r: 1.2 }), // 长风街·亲贤·南内环
      at(37.8878, 112.5558, { pop: 52000, jobs: 82000, r: 1.2 }),  // 大北门·胜利街·杏花岭
      at(37.9152, 112.5566, { pop: 44000, jobs: 92000, r: 1.2 }),  // 尖草坪·太钢片区
      at(37.8066, 112.5555, { pop: 44000, jobs: 76000, r: 1.2 }),  // 学府街·山西大学·南中环
      at(37.7915, 112.6050, { pop: 32000, jobs: 62000, r: 1.2 }),  // 太原南站·北营片区
      at(37.8120, 112.5180, { pop: 28000, jobs: 66000, r: 1.2 }),  // 长风文化商务区·万象城
      at(37.7520, 112.5586, { pop: 30000, jobs: 54000, r: 1.2 }),  // 康宁街·电子西街·综改区
      at(37.8530, 112.4600, { pop: 30000, jobs: 48000, r: 1.2 }),  // 西客站·西铭路片区
    ],
    rural: { pop: 220, jobs: 70 },
    roadYears: { '绕城高速': 2005, '中环快速路': 2013, '滨河东西路快速化': 2016 },
    bridgeYears: {}, bridgeDefaultYear: 2000,
    railYears: { '大西高铁': 2014, '石太客专': 2009 },
    simRoads: [],
    landmarks: [
      Object.assign(at(37.8615, 112.5565), { id: 'ty_dananmen', name: '柳巷钟楼街与大南门商圈', w: 220, d: 170, year: 2000, kind: 'hall' }),
      Object.assign(at(37.8435, 112.6005), { id: 'ty_shuangta', name: '永祚寺双塔（凌霄双塔）', w: 150, d: 140, year: 1608, kind: 'tower' }),
      Object.assign(at(37.7090, 112.4430), { id: 'ty_jinci', name: '晋祠博物馆与圣母殿', w: 240, d: 200, year: 1023, kind: 'temple' }),
      Object.assign(at(37.8600, 112.5818), { id: 'ty_station', name: '太原火车站', w: 230, d: 120, year: 2000, kind: 'hall' }),
      Object.assign(at(37.7913, 112.6048), { id: 'ty_south_hsr', name: '太原南站（大西/石太高铁）', w: 280, d: 150, year: 2014, kind: 'hall' }),
      Object.assign(at(37.8125, 112.5180), { id: 'ty_changfeng', name: '长风文化商务区与山西大剧院', w: 270, d: 200, year: 2011, kind: 'expo' }),
      Object.assign(at(37.7810, 112.5020), { id: 'ty_olympic', name: '山西体育中心（红灯笼体育场）', w: 270, d: 220, year: 2011, kind: 'stadium' }),
      Object.assign(at(37.8573, 112.5214), { id: 'ty_tyut', name: '太原理工大学', w: 260, d: 200, year: 2000, kind: 'campus' }),
      Object.assign(at(37.8005, 112.5840), { id: 'ty_sxu', name: '山西大学', w: 260, d: 200, year: 2000, kind: 'campus' }),
      Object.assign(at(37.7860, 112.4820), { id: 'ty_jinyang', name: '晋阳湖生态公园', w: 280, d: 210, year: 2019, kind: 'garden' }),
    ],
    facilities: [
      // 图内武宿国际机场（2000 单跑道 T1 -> 2008 T2 -> 2025 双跑道 + T3 航站楼）
      { id: 'ty_tyn', n: '太原武宿国际机场（TYN）', t: 'air', at: ll(37.7460, 112.6310),
        rw: [ll(37.73596, 112.64678), ll(37.75546, 112.61415)],
        rw2: [ll(37.74522, 112.62202), ll(37.72447, 112.65675)], rw2From: 2025, y0: 2000,
        pax: [[2000, 1.2], [2008, 4.3], [2019, 14.0], [2025, 17.5], [2038, 26.0]], note: '山西门户国际机场，2025 扩建第二跑道与 T3 航站楼，北临地铁 1 号线武宿航站楼站。' },
      // 铁路枢纽
      { id: 'ty_rail_main', n: '太原火车站', t: 'rail', lm: 'ty_station', pax: [[2000, 6.2], [2010, 8.8], [2015, 6.0], [2025, 5.8]] },
      { id: 'ty_rail_south', n: '太原南站（大西/石太高铁）', t: 'rail', lm: 'ty_south_hsr', y0: [2014, 7], pax: [[2014.6, 8.5], [2019, 15.6], [2025, 20.5]] },
      // 商圈、文旅、场馆、高校与医院
      { id: 'ty_dananmen_cbd', n: '柳巷钟楼街与大南门核心商圈', t: 'cbd', lm: 'ty_dananmen', w: [[2000, 0.105], [2024, 0.095]] },
      { id: 'ty_qinxian_cbd', n: '亲贤长风街商业中心', t: 'cbd', at: stAt('长风街', 37.8165, 112.5556), y0: 2004, w: [[2004, 0.045], [2024, 0.096]] },
      { id: 'ty_changfeng_cbd', n: '长风文化商务区与万象城', t: 'cbd', lm: 'ty_changfeng', y0: 2011, w: [[2011, 0.042], [2024, 0.082]] },
      { id: 'ty_jinci_f', n: '晋祠博物馆与太原古县城', t: 'scenic', lm: 'ty_jinci', tour: true, w: 0.068 },
      { id: 'ty_shuangta_f', n: '永祚寺双塔公园', t: 'scenic', lm: 'ty_shuangta', tour: true, w: 0.046 },
      { id: 'ty_olympic_f', n: '山西体育中心（红灯笼）', t: 'stadium', lm: 'ty_olympic', y0: 2011, w: 0.042 },
      { id: 'ty_tyut_f', n: '太原理工大学', t: 'uni', lm: 'ty_tyut', w: 0.058 },
      { id: 'ty_sxu_f', n: '山西大学', t: 'uni', lm: 'ty_sxu', w: 0.058 },
      { id: 'ty_hosp1', n: '山西医科大学第一医院', t: 'hosp', at: ll(37.8548, 112.5480), w: 0.062 },
      { id: 'ty_hosp2', n: '山西白求恩医院', t: 'hosp', at: stAt('龙城公园', 37.7727, 112.5549), y0: 2011, w: 0.056 },
    ],
    districtLabels: [],
    tourism: [[2000, 0.85], [2010, 1.45], [2019, 2.25], [2020.3, 0.80], [2025, 2.75], [2040, 3.0]],
    events: [
      { y: 2000, m: 1, tag: '史实', title: '2000 年的三晋龙城·太原', desc: '东西两山夹峙、汾河纵贯南北的省会尚无地铁，迎泽大街与解放路承担主要通勤。' },
      { y: 2009, m: 4, tag: '史实', title: '石太客运专线建成通车', desc: '山西首条高速铁路贯通太行山，太原至北京压缩至三小时左右。' },
      { y: 2011, m: 9, tag: '史实', title: '长风文化商务区与山西体育中心落成', desc: '跨过汾河的五大文化场馆与「红灯笼」体育场盛大开放，城西南迎来跨越式增长！', fx: { grow: { region: ['changfeng_new', 'jinyuan'], jobs: 1.9, years: 8 } } },
      { y: 2014, m: 7, tag: '史实', title: '太原南站与大西高铁正式开通', desc: '华北西部大型高铁枢纽太原南站投运，与武宿机场形成城南空铁门户。', fx: { demand: { lz: 1.25, hub: 1.32, months: 8, fade: 3 } }, task: { id: 'ty-e1', type: 'facShare', fac: 'ty_rail_south', target: 0.28, months: 42, rewardMonths: 1, title: '空铁门户：直通太原南站', desc: '让太原南站到发旅客中至少 28% 乘坐你的地铁！' } },
      { y: 2019, m: 8, tag: '史实', title: '第二届全国青年运动会在太原举办', desc: '晋阳湖生态公园与山西体育中心成为全国瞩目焦点，跨汾河文旅与赛事客流大增。', fx: { demand: { lz: 1.30, months: 4, fade: 2 } } },
      { y: 2020, m: 12, tag: '史实', title: '太原迈入全自动地铁时代（历史背景）', desc: '现实中太原首条地铁 2 号线全自动 GoA4 开通，2025 年 1 号线贯通机场与双站；本局线网完全由你规划！' },
      { y: 2025, m: 10, tag: '史实', title: '武宿国际机场三期双跑道与 T3 投运', desc: '武宿机场迈入双跑道大枢纽时代，航空客流与城南空铁换乘再上新台阶！', fx: { grow: { region: ['xiaodian', 'yuci_se'], jobs: 1.6, years: 6 } } },
      { y: 2027, m: 1, tag: '模拟', title: '进入模拟发展阶段', desc: '此后人口、道路与片区变化按模拟规则推演，不代表真实历史。' },
    ],
    histTasks: [
      { id: 'ty1', appear: [2000, 6], deadline: [2009, 12], type: 'connect', reward: 46000, title: '迎泽跨河金轴：下元到太原理工、大南门与太原站', desc: '打通太原最重要的东西动脉，一举跨过汾河连接河西高校区与老城中心！连接下元、太原理工大学、大南门、五一广场与太原站西广场。', anchors: [sa('下元'), sa('太原理工大学'), sa('大南门'), sa('五一广场'), sa('太原站西广场')] },
      { id: 'ty2', appear: [2003, 1], deadline: [2012, 12], type: 'connect', reward: 48000, title: '龙城南北中轴：尖草坪到大北门、大南门与长风街', desc: '沿解放路与长治路贯通太原南北主廊，服务尖草坪、老城商圈与亲贤长风核心。连接尖草坪、大北门、大南门、南内环与长风街。', anchors: [sa('尖草坪'), sa('大北门'), sa('大南门'), sa('南内环'), sa('长风街')] },
      { id: 'ty3', appear: [2006, 1], deadline: [2015, 12], type: 'connect', reward: 50000, title: '南延综改区：长风街到南中环、龙城公园与西桥', desc: '将南北干线继续向南延伸至山西大学外围、龙城公园与小店综改区。连接长风街、学府街、南中环、龙城公园与康宁街。', anchors: [sa('长风街'), sa('学府街'), sa('南中环'), sa('龙城公园'), sa('康宁街')] },
      { id: 'ty4', appear: [2009, 1], deadline: [2018, 12], type: 'connect', reward: 52000, title: '双塔空铁快廊：太原站到双塔、太原南站与武宿机场', desc: '串联太原火车站、永祚寺双塔、太原南站高铁枢纽与武宿国际机场！连接太原站东广场、双塔、太原南站与武宿1号2号航站楼。', anchors: [sa('太原站东广场'), sa('双塔'), sa('太原南站'), sa('武宿1号2号航站楼')] },
      { id: 'ty5', appear: [2011, 1], deadline: [2020, 12], type: 'coverage', target: 0.36, reward: 52000, title: '覆盖龙城超三分之一人口', desc: '步行 15 分钟可达地铁站的人口不低于全图人口的 36%。' },
      { id: 'ty6', appear: [2013, 1], deadline: [2022, 12], type: 'connect', reward: 48000, title: '河西走廊：下元到西客站与西铭路', desc: '把迎泽轴线向西延至万柏林大型社区、客运西站与西山生态门户。连接下元、金阳路、西客与西铭路。', anchors: [sa('下元'), sa('金阳路'), sa('西客'), sa('西铭路')] },
      { id: 'ty7', appear: [2016, 1], deadline: [2025, 12], type: 'connect', reward: 50000, title: '长风跨河新环：长风街、长风商务区与市府北街', desc: '把长风亲贤商圈跨汾河接通长风文化商务区与晋阳湖东翼！连接长风街、市府北街与晋阳湖公园。', anchors: [sa('长风街'), sa('市府北街'), anchor('晋阳湖公园', 37.7860, 112.4820, 4)] },
      { id: 'ty8', appear: [2019, 1], deadline: [2026, 12], type: 'connect', reward: 48000, title: '北跨三给新区：下元到瓦窑街与三给', desc: '沿汾河西岸向北打通万柏林与尖草坪三给新兴居住区。连接下元、瓦窑街与三给。', anchors: [sa('下元'), sa('瓦窑街'), sa('三给')] },
      { id: 'ty9', appear: [2021, 1], deadline: [2026, 12], type: 'connect', reward: 48000, title: '城南横向接驳：晋阳街到太原南站与长风东街', desc: '强化城南东西联络，让南北轴与太原南站无缝互通！连接晋阳街、长风东街与太原南站。', anchors: [sa('晋阳街'), sa('长风东街'), sa('太原南站')] },
    ].map(function (t) { if (t.anchors) t.anchors = t.anchors.filter(Boolean); return t; }),
    dynTasks: [
      { id: 'tyd1', from: [2007, 1], to: [2025, 12], type: 'connect', months: 36, reward: 38000, title: '晋祠千年古建专线', desc: '让游客从长风街或晋阳湖便捷前往西南晋祠博物馆！连接市府北街与晋祠。', anchors: [sa('市府北街'), anchor('晋祠', 37.7090, 112.4430, 4)] },
      { id: 'tyd2', from: [2012, 1], to: [2026, 12], type: 'connect', months: 36, reward: 38000, title: '高校直通高铁南站', desc: '连接山西大学东翼与太原南站，服务十万师生假期出行。连接学府东街与太原南站。', anchors: [sa('学府东街'), sa('太原南站')] },
      { id: 'tyd3', from: [2017, 1], to: [2026, 12], type: 'connect', months: 36, reward: 38000, title: '南翼纵深通达西桥', desc: '把南北主线向南延伸至化章西街与西桥综改区。连接康宁街、化章西街与西桥。', anchors: [sa('康宁街'), sa('化章西街'), sa('西桥')] },
    ].map(function (t) { t.anchors = t.anchors.filter(Boolean); return t; }),
    taskNote: '历史主题任务参考太原地铁 1、2 号线及 3 号线规划走廊，串联迎泽大街、长风亲贤、太原南站与武宿机场，不要求复刻真实线位。',
    scenarios: [
      { id: 'ty-sc1', theme: '太原：跨汾河通东西', title: '跨汾河修通迎泽东西金轴', type: 'budgetConnect', from: [2002, 1], to: [2024, 12], months: 60, rewardMonths: 3, budgetX: 1.65,
        anchors: [['下元', 3], ['太原理工大学', 3], ['大南门', 3], ['太原站西广场', 3]],
        desc: '汾河纵贯太原南北，将迎泽老城与万柏林高校商住区隔岸相望。在预算内跨过汾河，把下元、太原理工大学、大南门与太原站连成高效东西大轴！',
        tips: ['沿迎泽大街跨河断面平直、两岸客流最密集', '在河东大南门与河西下元预留南北换乘枢纽条件'] },
      { id: 'ty-sc2', theme: '太原：龙城高密核心', title: '迎泽、小店与长风新区 68% 覆盖', type: 'regionCov', from: [2010, 1], to: [2026, 12], months: 66, rewardMonths: 3,
        regions: ['yingze', 'xiaodian', 'changfeng_new'], areaName: '迎泽老城、小店与长风商务区', target: 0.68,
        desc: '在东西两山夹峙的狭长盆地里，让迎泽区、小店区与长风商务区 68% 以上居民步行可达地铁站！',
        tips: ['大南门—长风街—南中环南北轴与太原站—太原南站—武宿机场东线并进可大幅提高覆盖', '配合迎泽与长风两条跨河东西线形成井字格骨架'] },
    ],
    dataNote: [
      ['真实地理', 'hist', '汾河水系、东西山体边缘、干道、同蒲/大西铁路走廊、区街边界与 68 座真实地铁/铁路站名来自 OpenStreetMap（© OpenStreetMap 贡献者，ODbL 1.0），按 250 m 网格投影。'],
      ['史实参考', 'hist', '2009 石太客专通车、2011 长风文化商务区与山西体育中心启用、2014 太原南站与大西高铁通车、2019 二青会与晋阳湖公园、2020 地铁 2 号线全自动首通、2025 地铁 1 号线与武宿机场三期双跑道/T3。'],
      ['估算', 'est', '2000 年人口与就业分布、增长曲线、公交比重、机场与高铁客流、造价与经营参数。'],
      ['模拟', 'sim', '2026 年之后的发展、居民出行选择、道路拥堵、客流与财政结果。真实的太原地铁不会自动出现。'],
      ['', '', '本图为非商业社区改版地图，模拟结果不得作为真实太原交通规划预测。'],
    ],
    // 线路配色参考太原地铁 1 号线青色、2 号线红色与规划 3 号线橙金色
    lineColorsNice: ['#0088a8', '#d62828', '#e68a00', '#2e9e5b', '#7b4397', '#1a6bb5', '#c2185b', '#5d4037'],
  };

  data.places = (G.places || []).map(function (p) { return [p[0], p[1], p[2], p[3]]; });
  for (const lm of data.landmarks) lm.real = true;

  (CM.MAP_LIST = CM.MAP_LIST || []).push({
    id: 'ty', name: '太原', title: '太原 · 2000', sub: '真实地理 · 2000 年起 · 人民币 · 汾河盆地龙城与双跑道武宿空港 · 社区扩展',
    desc: '三面环山、汾河纵贯的千年龙城：从 2000 年零地铁起步，贯通迎泽跨河金轴与南北长治路大动脉，历经太钢重工转型、长风商务区崛起、2014 太原南站与大西高铁，直达 2025 双跑道 T3 武宿国际机场！',
    facts: [['范围', '26 km × 31 km'], ['起始', '2000 年'], ['人口', '约 255 万'], ['货币', '人民币（CNY）'], ['制式', '地铁'], ['模式', '经营挑战 / 自由建造']],
    modes: ['challenge', 'free'], kind: 'real', mapVersion: 1,
    region: '中国内地', tagline: '三面环山汾河纵贯，跨河连接迎泽老城、长风新区、太原南站与武宿机场', difficulty: 2, tags: ['汾河盆地', '重工转型', '双跑道空港', '大西高铁', '社区扩展'],
    intro: '建城逾两千五百年的太原坐落于东西两山夹峙的汾河谷地。2000 年开局时尚无地铁，柳巷大南门与迎泽大街是三晋之心。你可以规划跨汾河东西动脉与南北大运量骨干，见证长风文化商务区崛起、尖草坪太钢重工绿色转型、2014 太原南站与大西高铁通车，并在 2025 年迎来武宿国际机场双跑道与 T3 航站楼的空铁联运新时代！',
    features: [
      ['river', '汾河纵贯南北狭长河谷', '东西两山夹峙形成天然南北大客流廊道，跨汾河轨道桥隧意义非凡'],
      ['factory', '太钢煤炭重工业基地转型', '尖草坪老工业区经历环保升级，城市就业重心向长风商务区与南部综改区迁移'],
      ['building', '晋祠、双塔寺与长风新城', '历史古建保护与现代长风文化岛、晋阳湖生态新城交相辉映'],
      ['plane', '太原南站 + 武宿双跑道空港', '2014 大西高铁南站与 2025 武宿第二跑道及 T3 航站楼构成城南空铁双核'],
    ],
    highlights: [[2009, '石太客专通车'], [2011, '长风文化商务区启用'], [2014, '太原南站 & 大西高铁'], [2019, '二青会与晋阳湖公园'], [2020, '2 号线全自动地铁背景'], [2025, '武宿三期双跑道与 T3']],
    geo: G, data: data,
    cfg: {
      W: 104, H: 124, ZONE: 4, START: { y: 2000, m: 1, d: 1, minute: 360 },
      workWeek: { sat: [[2000, 0.54], [2020, 0.44]], school: [[2000, 0.44], [2020, 0.30]] },
      growth: Object.assign({}, CM.CFG.growth, {
        popCurve: [[2000, 2.55e6], [2005, 2.95e6], [2010, 3.38e6], [2015, 3.78e6], [2020, 4.28e6], [2026, 4.62e6], [2035, 4.88e6], [2050, 5.05e6], [2300, 5.15e6]],
        histEnd: 2026,
        jobsRatio: [[2000, 0.50], [2012, 0.53], [2024, 0.56]],
      }),
      money: { code: 'CNY', unit: '元', wan: '万元', yi: '亿元', sym: '¥' },
      econBase: 2000,
      cost: Object.assign({}, CM.CFG.cost, {
        trackPerKm: { underground: 16200, surface: 4000, elevated: 7100 },
        riverPerKm: { underground: 24500, surface: 11200, elevated: 13200 },
        hillPerKm: 5200, protectedPerKm: 5600,
        station: { underground: { S: 12000, M: 19800, L: 31000 }, elevated: { S: 5000, M: 8100, L: 13000 }, surface: { S: 2800, M: 4600, L: 7500 } },
        demolishPerCell: 23000,
        inflation: [[2000, 0.025], [2010, 0.034], [2020, 0.022], [2027, 0.02]],
      }),
      ops: Object.assign({}, CM.CFG.ops, { carKmCost: 0.00148, stationDaily: { S: 1.28, M: 2.15, L: 3.45 }, inflation: [[2000, 0.025], [2015, 0.029], [2027, 0.02]] }),
      fareDefault: { mode: 'dist', base: 2, step: 1, stepKm: 6, cap: 8 }, fareRange: { min: 0, max: 14, step: 0.5, scale: true },
      economy: Object.assign({}, CM.CFG.economy, {
        startFunds: 200000,
        grantBase: [[2000, 4800], [2008, 8200], [2015, 11800], [2020, 14000], [2025, 15800], [2035, 17000], [2050, 17800]],
        debtLimit: -140000, rewardScale: 0.14,
        bonds: { local: { rate: [[2000, 0.048], [2012, 0.043], [2020, 0.034], [2035, 0.032]], quotaMonths: 6, capMonths: 28 }, ct: { spread: 0.015, quotaMonths: 4, capMonths: 18 }, term6: 0.004 },
      }),
      choice: Object.assign({}, CM.CFG.choice, {
        carAccess: 6.1,
        vot: [[2000, 11], [2010, 22], [2020, 38], [2030, 49]],
        carCostPerKm: [[2000, 0.60], [2015, 0.78], [2025, 0.88]],
        parking: [[2000, 2], [2015, 6], [2025, 11]],
        occupancy: [[2000, 2.02], [2015, 1.60], [2025, 1.46]],
        hoRate: [[2000, 0.27], [2015, 0.34], [2025, 0.39]],
        workerRate: [[2000, 0.47], [2015, 0.50], [2025, 0.52]],
        distDecayHW: [[2000, 5.2], [2015, 6.7], [2025, 7.8]],
        distDecayHO: [[2000, 2.8], [2015, 3.6], [2025, 4.1]],
        purposeShare: { sc: [[2000, 0.22], [2025, 0.19]], md: [[2000, 0.06], [2025, 0.08]], lz: [[2000, 0.23], [2025, 0.30]] },
      }),
      road: Object.assign({}, CM.CFG.road, { capGrowth: [[2000, 0.94], [2012, 1.34], [2024, 1.62], [2040, 1.75]] }),
      macro: {
        area: '地图范围（太原市迎泽、杏花岭、万柏林、小店、尖草坪与晋源区）', region: '中国内地',
        gdp0: 3600000, revRatio: [[2000, 0.098], [2015, 0.110], [2030, 0.116]], revElastic: 1.24,
        prod: [[2000, 0.086], [2010, 0.088], [2016, 0.056], [2024, 0.055], [2035, 0.038]],
        infl: [[2000, 0.015], [2008, 0.045], [2015, 0.020], [2022, 0.018], [2027, 0.020]], longRun: { infl: 0.02 }, histEnd: 2026,
        struct: { trade: 0.52, fin: 0.50, ind: 0.78, tour: 0.68, prop: 0.60 },
        events: [
          { id: 'gfc2008', y: 2008, m: 10, scale: 0.5 },
          { id: 'ty_hsr2014', y: 2014, m: 7, kind: 'boom', scope: '本地', title: '大西高铁与综改区拉动转型升级', desc: '太原南站贯通大西与石太通道，新材料与高端制造加速成长。', lv: [0.014, 0.016, 0.010, 0] },
          { id: 'covid2020', y: 2020, m: 2, scale: 0.7 },
        ],
      },
    },
    cam: { cx: 52, cy: 52, zoom: 16 },
  });
})(window.CM);
