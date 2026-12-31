'use strict';
// 徐州 · 2000 场景（非商业社区改版）。地理来自 OpenStreetMap（geo_xz.js，现代数据，含云龙湖、大龙湖、故黄河与云龙山），
// 覆盖 30 km × 23 km（彭城广场、户部山戏马台、徐州火车站、云龙湖与云龙山、中国矿业大学、淮海战役纪念塔、
// 徐州经开区与徐工重工基地、2011 徐州东站京沪高铁枢纽、新城区大龙湖与奥体中心、铜山高新区与鼓楼九里老矿区）。
// 本文件补充 2000 年起的片区开放、无地铁开局（淮海中心城 2019 首通地铁并迅速成三线网）、两汉文物考古与户部山文保、
// 煤炭老矿区向中国工程机械之都转型、新城区大龙湖崛起、2011 徐州东站京沪/徐兰高铁十字枢纽、东南缘观音国际机场接驳、
// 两汉文化旅游节、本地任务与人民币经营参数。坐标单位为格（250 m），用 ll(纬度, 经度) 换算。
(function (CM) {
  const G = CM.GEOS && CM.GEOS.xz; if (!G) return;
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
  const YUNLONG_MTN = R4(34.2480, 34.2260, 117.1690, 117.1815);
  const HUBUSHAN_OLD = R4(34.2640, 34.2530, 117.1770, 117.1940);
  const XINCHENG_NEW = R4(34.2360, 34.1980, 117.2450, 117.3200);
  const EDZ_EAST = R4(34.3100, 34.2420, 117.2420, 117.3650);

  // 背景交通：京沪铁路、陇海铁路十字交汇与 2011 京沪/徐兰高速铁路（徐州东站）
  const BG_LINES = [
    { id: 'xz_jinghu', kind: 'rail', name: '京沪铁路（徐州北—徐州—高家营）', color: '#8d2424', speed: 105, head: [[2000, 22], [2015, 18]],
      stops: [['徐州北', ...rlAt('徐州北', 34.3018, 117.2142)], ['徐州', ...rlAt('徐州', 34.2664, 117.2018)], ['高家营', ...rlAt('高家营', 34.1945, 117.1924)]] },
    { id: 'xz_longhai', kind: 'rail', name: '陇海铁路（铜山—徐州—大湖—大庙）', color: '#b45309', speed: 95, head: [[2000, 26], [2015, 22]],
      stops: [['铜山', ...rlAt('铜山', 34.2844, 117.1120)], ['徐州', ...rlAt('徐州', 34.2664, 117.2018)], ['大湖', ...rlAt('大湖', 34.2475, 117.2828)], ['大庙', ...rlAt('大庙', 34.2639, 117.3652)]] },
    { id: 'xz_hsr', kind: 'rail', name: '京沪高铁 / 徐兰高铁（徐州东站）', color: '#0077b6', speed: 260, head: [[2011.5, 12], [2024, 8]], y0: [2011, 6],
      stops: [['徐州东', ...rlAt('徐州东', 34.2692, 117.3002)]] },
  ];

  // 路面公交比重
  const MODES = [
    { id: 'bus', name: '徐州公交（淮海路与中山路干线）', color: '#0088cc', share: [[2000, 0.32], [2010, 0.29], [2020, 0.22], [2030, 0.18]] },
  ];
  const BG_SHARE = [2000, 2005, 2010, 2015, 2020, 2025, 2030].map(function (y) { return [y, +MODES.reduce(function (s, m) { return s + CM.U.interp(m.share, y); }, 0).toFixed(3)]; });

  const data = {
    traits: [
      { use: 'archaeo', level: 'mid', star: true, icon: 'scroll', label: '两汉发源地：城下城与汉墓群地下考古',
        text: '彭城老城地下叠压汉代至明清多层「城下城」遗迹及狮子山楚王陵汉墓群，地下盾构常遇考古停工与加固',
        why: '徐州是汉高祖刘邦故里，老城淮海路与户部山地下文脉深厚，地铁施工需兼顾两汉文物抢救发掘。' },
      { use: 'newDistrict', star: true, icon: 'building', label: '东拓南进：大龙湖新城区与经开区崛起',
        text: '市政府东迁大龙湖新城区，奥体中心、博览中心与徐工重工智能制造基地共同拉动东翼与东南翼爆发式增长',
        why: '2000 年代中期徐州启动新城区建设，与京沪高铁徐州东站及国家级徐州经开区连片成势。' },
      { use: 'transition', level: 'light', star: true, icon: 'factory', label: '百年煤城向「中国工程机械之都」转型',
        text: '鼓楼九里片区传统煤炭矿井逐步关闭并治理为湿地公园，城市产业迈向以徐工为核心的工程机械与绿色制造',
        region: 'gulou',
        close: { y: 2011, m: 3, title: '鼓楼九里老煤矿关停与塌陷区生态修复', desc: '百年采煤老矿井陆续关闭退城，鼓楼北部传统矿业岗位回落。' },
        renew: { y: 2015, m: 9, title: '九龙湖湿地成景与鼓楼高新商贸焕新', desc: '塌陷区蜕变为秀美湿地与科技产业园，城市迈向「一城青山半城湖」与智能制造。' },
        why: '徐州成功从资源枯竭型煤城转型为「一城青山半城湖」的联合国人居奖城市与中国工程机械之都。' },
      { use: 'conserve', level: 'light', icon: 'building', label: '户部山古民居、戏马台与汉文化园保护',
        text: '项羽戏马台、明清户部山古建群与狮子山汉文化景区位于核心片区，严控高架穿越',
        regions: ['hubushan_old'],
        guards: ['xz_hubushan', 'xz_han_tomb'],
        why: '「穷北关、富南关，有钱都住户部山」与狮子山汉兵马俑是彭城历史核心名片。' },
      { use: 'foresight', level: 'mid', icon: 'flag', label: '徐州东站京沪高铁门户提前布局',
        id: 'xz-east-hsr', at: 'xz_east_hsr', ym: [2011, 6], before: 2010, r: 6, region: 'edz_east', title: '徐州东站与京沪高铁正式通车',
        hit: '「五省通衢」超级高铁枢纽徐州东站盛大启运，早已建成的{st}站轻松把京沪高铁客流送往彭城广场与新城区！',
        miss: '京沪高铁通车后徐州东站迅速成为苏北最繁忙枢纽，但距老城十余公里缺乏地铁直连，进出站打车排长队。',
        why: '2011 年 6 月京沪高铁徐州东站开通，随后接入徐兰、徐宿淮盐、徐连高铁，成为全国米字形高铁核心之一。' },
      { use: 'portal', label: '徐州观音国际机场（东南缘接驳）',
        why: '服务淮海经济区的观音国际机场位于市区东南方向，通过东南缘城际轨道门户串联全城。' },
      { use: 'tourism', icon: 'camera', label: '一城青山半城湖与两汉文旅热潮',
        text: '5A 级云龙湖风景区、户部山回龙窝、龟山汉墓、汉文化景区与苏北烧烤美食令节假日高铁游人潮涌动',
        why: '京沪与徐兰高铁交汇使徐州成为周末短途文旅爆款目的地，彭城广场与云龙湖节假日客流飙升。' },
      { use: 'roadTransit', icon: 'bus', label: '五省通衢干道与京沪/陇海铁路割裂', text: '横贯城区的陇海铁路与南北京沪铁路曾形成多处平交道口，跨铁通道与淮海路干道高峰拥堵明显',
        why: '百年铁路枢纽格局使地下地铁成为缝合老城东西南北的最佳通道。' },
      { use: 'modeChart', existing: true, why: '徐州常规公交出行占比为估算。' },
      { use: 'scenic', label: '云龙山风景生态屏障', why: '横亘云龙湖东岸的云龙山九节山体为城市核心风景区，山脊不可开发。' },
      { use: 'finance', flavor: 'cn' },
    ],
    city: '徐州', festivals: ['spring', 'lantern', 'xzhan', 'guoqing'],
    riverName: '故黄河', hsrYear: 2011,
    roadsAtStart: true,
    stages: [[2007, '五省通衢与煤城起步'], [2013, '京沪高铁与新城腾飞'], [2019, '淮海首通地铁三线成网']], stageLast: '淮海经济区中心城市新时代',
    eras: [
      { id: 'xz-e1', from: 2000, name: '五省通衢与彭城老核起步', tag: '史实',
        summary: '史实：2000 年的徐州以彭城广场、户部山、徐州火车站与云龙湖为核心，京沪与陇海铁路在此十字交汇；城市尚无地铁，煤炭与徐工重工是支柱产业。估算：淮海路东西轴与中山路南北轴承担主要通勤。',
        grow: { pop: { yunlong: 1.25, quanshan: 1.25, gulou: 1.15, xincheng_new: 2.0, edz_east: 1.85 },
          jobs: { yunlong: 1.35, edz_east: 2.1, xincheng_new: 2.2, quanshan: 1.25 } },
        demand: { decayHW: 0.96 },
        corridors: [{ a: 'quanshan', b: 'yunlong', f: 1.32 }, { a: 'edz_east', b: 'yunlong', f: 1.30 }],
        goals: [{ id: 'xz-g1', type: 'connect', months: 48, reward: 46000, title: '淮海路金廊：人民广场到彭城广场与徐州火车站', desc: '沿百年淮海路贯通泉山老城、彭城广场超级商圈与京沪陇海枢纽徐州火车站！连接人民广场、徐医附院、彭城广场与徐州火车站。', anchors: [sa('人民广场'), sa('徐医附院'), sa('彭城广场'), sa('徐州火车站')].filter(Boolean) }] },
      { id: 'xz-e2', from: 2011, name: '京沪高铁东站、大龙湖新城与生态转型', tag: '史实',
        summary: '史实：2011 年 6 月京沪高铁徐州东站开通，市政府搬迁大龙湖新城区，九里老煤区转型湿地公园，徐州获联合国人居奖。估算：老城至高铁东站、经开区徐工基地与新城区客流爆发式增长。',
        grow: { pop: { xincheng_new: 2.6, edz_east: 2.3, tongshan: 2.1, yunlong: 1.4, quanshan: 1.4 },
          jobs: { edz_east: 2.6, xincheng_new: 2.7, tongshan: 2.0, yunlong: 1.45 } },
        demand: { sh: 1.08, hub: 1.28, decayHW: 1.08 },
        corridors: [{ a: 'edz_east', b: 'yunlong', f: 1.40 }, { a: 'xincheng_new', b: 'yunlong', f: 1.36 }],
        goals: [{ id: 'xz-g2', type: 'connect', months: 48, reward: 50000, title: '高铁经开快廊：徐州火车站到金龙湖与徐州东站', desc: '将淮海路主轴向东强力延伸，接通黄山垅、金龙湖经开区与京沪高铁徐州东站！连接徐州火车站、黄山垅、乔家湖、金龙湖与徐州东站。', anchors: [sa('徐州火车站'), sa('黄山垅'), sa('乔家湖'), sa('金龙湖'), sa('徐州东站')].filter(Boolean) }] },
      { id: 'xz-e3', from: 2019, name: '淮海首通地铁与三线成网文旅热潮', tag: '史实',
        summary: '史实：2019 年 9 月徐州地铁 1 号线开通，2020–2021 年 2、3 号线相继通车，三年连成三线骨架！估算：高铁米字枢纽与两汉文旅美食热潮令全网客流持续走高。',
        grow: { pop: { xincheng_new: 1.9, tongshan: 1.9, edz_east: 1.8, gulou: 1.5 },
          jobs: { xincheng_new: 2.0, edz_east: 1.95, tongshan: 1.8, yunlong: 1.35 } },
        demand: { lz: 1.28, hub: 1.32, decayHW: 1.14 },
        corridors: [{ a: 'tongshan', b: 'quanshan', f: 1.30 }, { a: 'xincheng_new', b: 'edz_east', f: 1.28 }] },
      { id: 'xz-e4', from: 2027, name: '模拟未来', tag: '模拟',
        summary: '模拟：此后的发展按模型推演，不代表真实历史。估算：徐州作为淮海经济区中心城市，中央活力区、大龙湖与铜山高新区融合发展。',
        grow: { pop: { tongshan: 1.55, xincheng_new: 1.5, outer: 1.45 }, jobs: { xincheng_new: 1.55, edz_east: 1.5 } },
        demand: { lz: 1.25, hub: 1.25 } },
    ],
    briefing: {
      lead: '「五省通衢」徐州坐拥京沪与陇海铁路大十字、两汉发源地深厚文脉与「一城青山半城湖」的云龙湖风光。2000 年开局时尚无地铁，你可以从彭城广场与徐州火车站出发，穿越两汉城下城考古地层，见证九里煤城转型中国工程机械之都、2011 京沪高铁徐州东站启运与大龙湖新城区腾飞，打造淮海经济区第一大轨道网络！',
      modes: [
        ['metro', '淮海三线骨干地铁', '标准 B 型地铁高效缝合京沪与陇海铁路割裂的老城、高铁东站、大龙湖新城区与铜山高新区。'],
        ['bus', '淮海路与中山路公交', '在地铁通车前承担彭城东西南北主力通勤。'],
        ['rail', '徐州站 + 2011 徐州东站米字高铁', '京沪与陇海双干线交汇，2011 京沪高铁东站将徐州送入全国高铁核心！'],
        ['plane', '观音国际机场（东南缘接驳）', '经东南轨道门户直连淮海经济区门户机场，共享高铁与航空客流。'],
      ],
    },
    airport: null,
    linkRoadYears: true,
    bg: {
      name: '徐州公交与京沪/陇海铁路', share: BG_SHARE, modes: MODES,
      road: [[2000, 0.29], [2015, 0.37], [2025, 0.35]], slow: [[2000, 1.22], [2015, 1.36], [2025, 1.32]],
      speed: [[2000, 17.5]], wait: [[2000, 10.5], [2015, 8], [2024, 6.8]],
      fare: [[2000, 1.0], [2012, 1.5], [2024, 2.0]],
      maxShare: 0.76, waitCap: 18, lines: BG_LINES,
    },
    regions: [
      { id: 'yunlong_mtn', name: '云龙山核心风景区', poly: YUNLONG_MTN, scenic: true, relief: 2, open: null, note: '云龙湖东岸九节云龙山风景区：山脊禁止地面开发' },
      { id: 'hubushan_old', name: '户部山·戏马台·回龙窝历史街区', poly: HUBUSHAN_OLD, open: 2000, plan: 'oldmix', note: '项羽戏马台、明清古民居与彭城老街文保核心（史实）' },
      { id: 'xincheng_new', name: '徐州新城区（大龙湖·市行政中心·奥体）', poly: XINCHENG_NEW, open: 2004, plan: 'cbd', note: '市政府新址、大龙湖商务区、奥体中心与博览中心（史实）' },
      { id: 'edz_east', name: '徐州经开区与高铁东站片区（金龙湖·徐工）', poly: EDZ_EAST, open: 2003, plan: 'resind', note: '徐州东站京沪高铁枢纽、金龙湖科技城、金山桥与徐工重工基地（史实）' },
      { id: 'yunlong', name: '云龙区（彭城广场·徐州站·淮塔·汉文化园）', district: ['云龙区'], open: 2000, plan: 'cbd', note: '彭城广场老城核心、徐州火车站、狮子山楚王陵与中央活力区（史实）' },
      { id: 'quanshan', name: '泉山区（云龙湖·人民广场·中国矿大）', district: ['泉山区'], open: 2000, plan: 'mix', note: '5A 云龙湖风景区、淮海路西翼、中国矿业大学南湖与文昌校区（史实）' },
      { id: 'gulou', name: '鼓楼区（九里山·九龙湖·老矿区转型带）', district: ['鼓楼区'], open: 2000, plan: 'resind', note: '古九里山战场、九龙湖湿地与老煤矿转型更新居住工业带（史实）' },
      { id: 'tongshan', name: '铜山区（江苏师大·高新区·大学路）', district: ['铜山区'], open: 2006, plan: 'res', note: '徐州高新区、江苏师范大学泉山校区与城南新兴产城板块（史实）' },
      { id: 'outer_n', name: '贾汪与萧县近郊外环', district: ['贾汪区', '杜集区', '萧县'], open: 2014, plan: 'res', note: '东北生态转型区与西翼省际近郊走廊（史实）' },
    ],
    defaultRegion: { id: 'outer', name: '徐州周边生态近郊', open: 2015, plan: 'res', sim: true },
    plans: CM.DATA.plans,
    // 2000 年人口与就业中心（估算，市区范围约 215 万人）
    centers: [
      at(34.2651, 117.1820, { pop: 74000, jobs: 168000, r: 1.2 }), // 彭城广场·淮海路·苏宁广场
      at(34.2670, 117.2000, { pop: 58000, jobs: 108000, r: 1.1 }), // 徐州火车站·白云山
      at(34.2630, 117.1525, { pop: 52000, jobs: 88000, r: 1.2 }),  // 人民广场·苏堤路·泉山
      at(34.2360, 117.1950, { pop: 48000, jobs: 84000, r: 1.2 }),  // 淮塔·矿大文昌·中心医院
      at(34.2863, 117.1818, { pop: 46000, jobs: 78000, r: 1.2 }),  // 九龙湖·九里山·鼓楼
      at(34.2676, 117.2994, { pop: 28000, jobs: 64000, r: 1.2 }),  // 徐州东站·金龙湖
      at(34.2946, 117.2337, { pop: 38000, jobs: 88000, r: 1.2 }),  // 金山桥·徐工重工基地
      at(34.2086, 117.2749, { pop: 24000, jobs: 62000, r: 1.2 }),  // 新城区·大龙湖·市行政中心
      at(34.2150, 117.1462, { pop: 34000, jobs: 60000, r: 1.2 }),  // 中国矿大南湖校区·云龙湖西
      at(34.1954, 117.1844, { pop: 36000, jobs: 62000, r: 1.2 }),  // 铜山新区·江苏师大·翟山
      at(34.2287, 117.2384, { pop: 30000, jobs: 56000, r: 1.2 }),  // 中央活力区·和平大桥南
    ],
    rural: { pop: 220, jobs: 68 },
    roadYears: { '三环高架快速路': 2015, '连霍高速': 2003, '淮徐高速': 2007 },
    bridgeYears: {}, bridgeDefaultYear: 2000,
    railYears: { '京沪高铁': 2011, '郑徐高铁': 2016, '徐宿淮盐铁路': 2019 },
    simRoads: [],
    landmarks: [
      Object.assign(at(34.2651, 117.1820), { id: 'xz_pengcheng', name: '彭城广场与徐州苏宁广场', w: 210, d: 165, year: 2000, kind: 'tower' }),
      Object.assign(at(34.2589, 117.1856), { id: 'xz_hubushan', name: '户部山古民居与戏马台', w: 185, d: 155, year: 1600, kind: 'palace' }),
      Object.assign(at(34.2555, 117.2325), { id: 'xz_han_tomb', name: '徐州汉文化景区（狮子山楚王陵）', w: 230, d: 180, year: 1000, kind: 'temple' }),
      Object.assign(at(34.2664, 117.2018), { id: 'xz_station', name: '徐州火车站（京沪/陇海十字）', w: 230, d: 120, year: 2000, kind: 'hall' }),
      Object.assign(at(34.2692, 117.3002), { id: 'xz_east_hsr', name: '徐州东站（京沪/徐兰高铁）', w: 280, d: 150, year: 2011, kind: 'hall' }),
      Object.assign(at(34.2360, 117.1950), { id: 'xz_huaita', name: '淮海战役纪念塔', w: 190, d: 160, year: 1965, kind: 'tower' }),
      Object.assign(at(34.2360, 117.1520), { id: 'xz_yunlong_lake', name: '云龙湖 5A 风景区', w: 280, d: 210, year: 2000, kind: 'garden' }),
      Object.assign(at(34.2287, 117.2830), { id: 'xz_olympic', name: '徐州奥体中心与淮海国际博览中心', w: 270, d: 210, year: 2014, kind: 'stadium' }),
      Object.assign(at(34.2148, 117.1462), { id: 'xz_cumt', name: '中国矿业大学（南湖校区）', w: 280, d: 220, year: 2003, kind: 'campus' }),
      Object.assign(at(34.2940, 117.2460), { id: 'xz_xcmg', name: '徐工集团高端装备基地', w: 260, d: 200, year: 2000, kind: 'expo' }),
    ],
    facilities: [
      // 东南缘徐州观音国际机场外部接驳门户
      { id: 'xz_xuz_ext', n: '徐州观音国际机场（东南缘接驳）', t: 'air', at: ll(34.1520, 117.3800), ext: ['SE', 34], y0: 2000,
        pax: [[2000, 0.4], [2010, 1.0], [2019, 3.0], [2025, 3.8], [2038, 6.2]], note: '淮海经济区重要门户机场，经东南轨道走廊连接新城区与彭城主城。' },
      // 铁路枢纽
      { id: 'xz_rail_main', n: '徐州火车站', t: 'rail', lm: 'xz_station', pax: [[2000, 8.2], [2010, 10.6], [2015, 7.6], [2025, 7.0]] },
      { id: 'xz_rail_east', n: '徐州东站（京沪/徐兰高铁）', t: 'rail', lm: 'xz_east_hsr', y0: [2011, 6], pax: [[2011.6, 8.8], [2019, 17.5], [2025, 22.8]] },
      // 商圈、文旅、场馆、高校与医院
      { id: 'xz_pengcheng_cbd', n: '彭城广场与淮海路核心商圈', t: 'cbd', lm: 'xz_pengcheng', w: [[2000, 0.108], [2024, 0.102]] },
      { id: 'xz_xincheng_cbd', n: '大龙湖新城区商务中心', t: 'cbd', at: stAt('市行政中心', 34.2086, 117.2749), y0: 2006, w: [[2006, 0.036], [2024, 0.088]] },
      { id: 'xz_yunlong_f', n: '云龙湖与云龙山景区', t: 'scenic', lm: 'xz_yunlong_lake', tour: true, w: 0.072 },
      { id: 'xz_hubushan_f', n: '户部山戏马台与汉文化景区', t: 'scenic', lm: 'xz_hubushan', tour: true, w: 0.062 },
      { id: 'xz_olympic_f', n: '徐州奥体中心与博览中心', t: 'stadium', lm: 'xz_olympic', y0: 2014, w: 0.044 },
      { id: 'xz_cumt_f', n: '中国矿业大学', t: 'uni', lm: 'xz_cumt', w: 0.064 },
      { id: 'xz_jsnu_f', n: '江苏师范大学', t: 'uni', at: stAt('师范大学', 34.1954, 117.1844), w: 0.052 },
      { id: 'xz_hosp1', n: '徐州医科大学附属医院', t: 'hosp', at: stAt('徐医附院', 34.2650, 117.1731), w: 0.064 },
      { id: 'xz_hosp2', n: '徐州市中心医院', t: 'hosp', at: stAt('中心医院', 34.2437, 117.1879), w: 0.058 },
    ],
    districtLabels: [],
    tourism: [[2000, 0.85], [2011.5, 1.55], [2019, 2.35], [2020.3, 0.85], [2025, 2.95], [2040, 3.2]],
    events: [
      { y: 2000, m: 1, tag: '史实', title: '2000 年的五省通衢·徐州', desc: '京沪与陇海铁路大十字交汇的彭城尚无地铁，百年煤城正蓄力向工程机械之都与山水新城蝶变。' },
      { y: 2006, m: 10, tag: '史实', title: '徐州新城区与大龙湖全面启动', desc: '市行政中心东迁大龙湖，东南新城区与奥体商务片区开启十年高速成长！', fx: { grow: { region: ['xincheng_new'], jobs: 2.0, years: 8 } } },
      { y: 2011, m: 6, tag: '史实', title: '京沪高铁通车 · 徐州东站正式启运', desc: '两小时进京、两小时赴沪！徐州东站一跃成为苏鲁豫皖四省交界最繁忙的高铁门户。', fx: { demand: { lz: 1.28, hub: 1.35, months: 8, fade: 3 } }, task: { id: 'xz-e1', type: 'facShare', fac: 'xz_rail_east', target: 0.28, months: 42, rewardMonths: 1, title: '五省高铁门户：直通徐州东站', desc: '让徐州东站到发旅客中至少 28% 乘坐你的地铁！' } },
      { y: 2016, m: 9, tag: '史实', title: '郑徐高铁贯通 · 米字形高铁成形', desc: '徐兰与京沪高铁在徐州东站实现大十字贯通，云龙湖晋升国家 5A 景区并迎来生态转型高光。', fx: { grow: { region: ['edz_east'], jobs: 1.7, years: 6 } } },
      { y: 2018, m: 10, tag: '史实', title: '徐州荣获联合国人居奖', desc: '从百年煤城蝶变为「一城青山半城湖」的绿色典范，九里采煤塌陷区蜕变为秀美湿地与文旅公园！', fx: { demand: { lz: 1.25, months: 5, fade: 2 } } },
      { y: 2019, m: 9, tag: '史实', title: '淮海经济区首通地铁（历史背景）', desc: '现实中徐州三年连开 1、2、3 号线成为苏北首座三线地铁城；本局线网完全由你规划！' },
      { y: 2027, m: 1, tag: '模拟', title: '进入模拟发展阶段', desc: '此后人口、道路与片区变化按模拟规则推演，不代表真实历史。' },
    ],
    histTasks: [
      { id: 'xz1', appear: [2000, 6], deadline: [2009, 12], type: 'connect', reward: 46000, title: '淮海百年中轴：人民广场到彭城广场与徐州火车站', desc: '沿淮海路贯通泉山老城、彭城广场核心商圈与京沪陇海枢纽徐州火车站。连接人民广场、徐医附院、彭城广场与徐州火车站。', anchors: [sa('人民广场'), sa('徐医附院'), sa('彭城广场'), sa('徐州火车站')] },
      { id: 'xz2', appear: [2003, 1], deadline: [2012, 12], type: 'connect', reward: 50000, title: '东进京沪高铁：徐州火车站到金龙湖与徐州东站', desc: '将东西骨干向东跨过汉文化景区与经开区，直抵京沪高铁徐州东站！连接徐州火车站、黄山垅、医科大学、金龙湖与徐州东站。', anchors: [sa('徐州火车站'), sa('黄山垅'), sa('医科大学'), sa('金龙湖'), sa('徐州东站')] },
      { id: 'xz3', appear: [2006, 1], deadline: [2015, 12], type: 'connect', reward: 48000, title: '古今南北动脉：九龙湖、彭城广场到户部山与淮塔', desc: '打通鼓楼老矿区更新带、彭城广场、户部山古街、中心医院与淮海战役纪念塔。连接九龙湖、彭城广场、户部山、中心医院与淮塔。', anchors: [sa('九龙湖'), sa('彭城广场'), sa('户部山'), sa('中心医院'), sa('淮塔')] },
      { id: 'xz4', appear: [2009, 1], deadline: [2018, 12], type: 'connect', reward: 50000, title: '东南大龙湖快线：淮塔到大龙湖、市行政中心与新城区东', desc: '把老城南北主干向东南接入大龙湖新城区行政与商务核心！连接淮塔、百果园、大龙湖、市行政中心与新城区东。', anchors: [sa('淮塔'), sa('百果园'), sa('大龙湖'), sa('市行政中心'), sa('新城区东')] },
      { id: 'xz5', appear: [2011, 1], deadline: [2020, 12], type: 'coverage', target: 0.36, reward: 52000, title: '覆盖彭城超三分之一居民', desc: '步行 15 分钟可达地铁站的人口不低于全图人口的 36%。' },
      { id: 'xz6', appear: [2013, 1], deadline: [2022, 12], type: 'connect', reward: 48000, title: '铜山高校与高新南翼：徐州火车站到淮塔、师范大学与高新区南', desc: '自老火车站南下串联矿大文昌、铜山新区、江苏师大与徐州高新区。连接徐州火车站、和平大桥、淮塔、南三环路、师范大学与高新区南。', anchors: [sa('徐州火车站'), sa('和平大桥'), sa('淮塔'), sa('南三环路'), sa('师范大学'), sa('高新区南')] },
      { id: 'xz7', appear: [2016, 1], deadline: [2025, 12], type: 'connect', reward: 48000, title: '经开重工北线：徐州火车站到白云山与金山桥', desc: '沿北翼服务下淀更新带与徐工金山桥高端制造基地！连接徐州火车站、白云山、下淀与金山桥。', anchors: [sa('徐州火车站'), sa('白云山'), sa('下淀'), sa('金山桥')] },
      { id: 'xz8', appear: [2019, 1], deadline: [2026, 12], type: 'connect', reward: 48000, title: '西延云龙西翼：人民广场到韩山与路窝', desc: '把东西主轴继续西延至杏山子与城西大社区。连接人民广场、工农路、杏山子与路窝。', anchors: [sa('人民广场'), sa('工农路'), sa('杏山子'), sa('路窝')] },
      { id: 'xz9', appear: [2021, 1], deadline: [2026, 12], type: 'connect', reward: 50000, title: '新城直连高铁东站：市行政中心到奥体中心与徐州东站', desc: '打通大龙湖新城区、奥体博览中心与徐州东站之间的南北直连快廊！连接市行政中心、奥体中心、大湖与徐州东站。', anchors: [sa('市行政中心'), sa('奥体中心'), sa('大湖'), sa('徐州东站')] },
    ].map(function (t) { if (t.anchors) t.anchors = t.anchors.filter(Boolean); return t; }),
    dynTasks: [
      { id: 'xzd1', from: [2007, 1], to: [2025, 12], type: 'connect', months: 36, reward: 38000, title: '矿大南湖与云龙湖文旅环', desc: '连接中国矿业大学南湖校区、云龙湖南岸与淮塔商圈。连接矿大南湖校区、泰山路与淮塔。', anchors: [sa('矿大南湖校区'), sa('泰山路'), sa('淮塔')] },
      { id: 'xzd2', from: [2012, 1], to: [2026, 12], type: 'connect', months: 36, reward: 38000, title: '九里北翼通达客运北站', desc: '将北翼线路从九龙湖继续北延至九里山与客运北站。连接九龙湖、九里山与客运北站。', anchors: [sa('九龙湖'), sa('九里山'), sa('客运北站')] },
      { id: 'xzd3', from: [2017, 1], to: [2026, 12], type: 'connect', months: 36, reward: 38000, title: '中央活力区东西缝合', desc: '用轨道串联中央活力区与大龙湖及淮塔，激活城东新腹地。连接淮塔、中央活力区中心与大龙湖。', anchors: [sa('淮塔'), sa('中央活力区中心'), sa('大龙湖')] },
    ].map(function (t) { t.anchors = t.anchors.filter(Boolean); return t; }),
    taskNote: '历史主题任务参考徐州地铁 1、2、3、6 号线主干走向，串联彭城广场、徐州站、徐州东站、大龙湖新城区与铜山高新区，不要求复刻真实线位。',
    scenarios: [
      { id: 'xz-sc1', theme: '徐州：彭城枢纽', title: '打造彭城广场十字换乘大动脉', type: 'xferHub', from: [2004, 1], to: [2022, 12], months: 60, rewardMonths: 3, target: 3,
        desc: '五省通衢的彭城老城核心车水马龙。全网建成至少 3 座换乘站，其中一座设在彭城广场一带，把老站、高铁东站、大龙湖与铜山连成一体！',
        tips: ['彭城广场是 1、2 号线天然交汇超级商圈，客流最密集', '徐州火车站与淮塔也是极佳的二次换乘枢纽', '老城地下施工遇两汉考古时注意预留工期与资金缓冲'] },
      { id: 'xz-sc2', theme: '徐州：山水新城', title: '云龙、泉山与大龙湖新城区 68% 覆盖', type: 'regionCov', from: [2010, 1], to: [2026, 12], months: 66, rewardMonths: 3,
        regions: ['yunlong', 'quanshan', 'xincheng_new'], areaName: '云龙、泉山与大龙湖新城区', target: 0.68,
        desc: '在「一城青山半城湖」的彭城大地，让云龙区、泉山区与大龙湖新城区 68% 以上居民步行可达地铁站！',
        tips: ['淮海路东西轴 + 彭城广场—大龙湖东南线 + 火车站—淮塔—南湖矿大三线成网可高效达标', '提前布局 2011 徐州东站获取高额补贴与客流红利'] },
    ],
    dataNote: [
      ['真实地理', 'hist', '云龙湖、大龙湖、故黄河、云龙山、徐州汉文化园保护区、干道、京沪/陇海铁路走廊、区街边界与 118 座真实地铁/铁路站名来自 OpenStreetMap（© OpenStreetMap 贡献者，ODbL 1.0），按 250 m 网格投影。'],
      ['史实参考', 'hist', '2006 新城区与大龙湖启动、2011 京沪高铁徐州东站开通、2016 郑徐高铁成十字枢纽、2018 获联合国人居奖、2019–2021 地铁 1/2/3 号线连成三线网。'],
      ['估算', 'est', '2000 年人口与就业分布、增长曲线、公交比重、高铁与机场客流、考古概率与经营参数。'],
      ['模拟', 'sim', '2026 年之后的发展、居民出行选择、道路拥堵、客流与财政结果。真实的徐州地铁不会自动出现。'],
      ['', '', '本图为非商业社区改版地图，模拟结果不得作为真实徐州交通规划预测。'],
    ],
    // 线路配色参考徐州地铁 1 号线彭城红、2 号线汉韵橙、3 号线云龙蓝、6 号线紫红
    lineColorsNice: ['#d62828', '#e67e22', '#0072bc', '#9b2c84', '#2e9e5b', '#0097a7', '#f5b800', '#5d4037'],
  };

  data.places = (G.places || []).map(function (p) { return [p[0], p[1], p[2], p[3]]; });
  for (const lm of data.landmarks) lm.real = true;

  (CM.MAP_LIST = CM.MAP_LIST || []).push({
    id: 'xz', name: '徐州', title: '徐州 · 2000', sub: '真实地理 · 2000 年起 · 人民币 · 五省通衢、两汉考古与京沪高铁 · 社区扩展',
    desc: '「五省通衢」彭城徐州：从 2000 年零地铁起步，穿越两汉城下城考古地层，见证九里煤城转型中国工程机械之都、2011 京沪高铁徐州东站启运与大龙湖新城区崛起，连接云龙湖与观音空港门户！',
    facts: [['范围', '30 km × 23 km'], ['起始', '2000 年'], ['人口', '约 215 万'], ['货币', '人民币（CNY）'], ['制式', '地铁'], ['模式', '经营挑战 / 自由建造']],
    modes: ['challenge', 'free'], kind: 'real', mapVersion: 1,
    region: '中国内地', tagline: '五省通衢两汉名城，从百年煤城蜕变山水高铁与三线地铁枢纽', difficulty: 2, tags: ['五省通衢', '两汉考古', '煤城转型', '京沪高铁', '社区扩展'],
    intro: '徐州雄踞苏鲁豫皖四省交界，自古为「五省通衢」与两汉文化发源地。2000 年开局时尚无地铁，彭城广场与京沪陇海大十字老站是绝对核心。你可以在地下遭遇两汉城下城考古挑战的同时，见证九里煤炭老矿区转型「一城青山半城湖」与徐工工程机械之都，迎接 2011 年京沪高铁徐州东站通车与大龙湖新城区腾飞！',
    features: [
      ['scroll', '两汉城下城考古与户部山文保', '彭城地下文脉深厚，地铁掘进须在汉墓遗址考古与文物保护间精准调度'],
      ['factory', '百年煤城向工程机械之都转型', '鼓楼老矿区生态修复，就业向经开区徐工重工基地与大龙湖新城区跃迁'],
      ['train', '京沪与徐兰米字高铁十字门户', '2011 徐州东站启用后客流爆发，老站与高铁东站双核驱动全网'],
      ['camera', '一城青山半城湖文旅热潮', '5A 云龙湖、户部山戏马台与汉文化景区吸引全国高铁短途游客'],
    ],
    highlights: [[2006, '大龙湖新城区全面启动'], [2011, '京沪高铁徐州东站通车'], [2016, '郑徐高铁贯通成大十字'], [2018, '荣获联合国人居奖'], [2019, '地铁 1 号线首通背景'], [2021, '1/2/3 号线三线成网背景']],
    geo: G, data: data,
    cfg: {
      W: 120, H: 92, ZONE: 4, START: { y: 2000, m: 1, d: 1, minute: 360 },
      workWeek: { sat: [[2000, 0.54], [2020, 0.44]], school: [[2000, 0.44], [2020, 0.30]] },
      growth: Object.assign({}, CM.CFG.growth, {
        popCurve: [[2000, 2.15e6], [2005, 2.48e6], [2010, 2.86e6], [2015, 3.22e6], [2020, 3.58e6], [2026, 3.85e6], [2035, 4.08e6], [2050, 4.22e6], [2300, 4.30e6]],
        histEnd: 2026,
        jobsRatio: [[2000, 0.50], [2012, 0.53], [2024, 0.56]],
      }),
      money: { code: 'CNY', unit: '元', wan: '万元', yi: '亿元', sym: '¥' },
      econBase: 2000,
      cost: Object.assign({}, CM.CFG.cost, {
        trackPerKm: { underground: 15800, surface: 3900, elevated: 7000 },
        riverPerKm: { underground: 23800, surface: 11000, elevated: 13000 },
        hillPerKm: 5200, protectedPerKm: 5600,
        station: { underground: { S: 11800, M: 19500, L: 30500 }, elevated: { S: 4900, M: 7900, L: 12800 }, surface: { S: 2800, M: 4600, L: 7500 } },
        demolishPerCell: 22000,
        inflation: [[2000, 0.025], [2010, 0.034], [2020, 0.022], [2027, 0.02]],
      }),
      ops: Object.assign({}, CM.CFG.ops, { carKmCost: 0.00145, stationDaily: { S: 1.25, M: 2.1, L: 3.4 }, inflation: [[2000, 0.025], [2015, 0.029], [2027, 0.02]] }),
      fareDefault: { mode: 'dist', base: 2, step: 1, stepKm: 6, cap: 8 }, fareRange: { min: 0, max: 14, step: 0.5, scale: true },
      economy: Object.assign({}, CM.CFG.economy, {
        startFunds: 195000,
        grantBase: [[2000, 4600], [2008, 7800], [2015, 11400], [2020, 13600], [2025, 15200], [2035, 16400], [2050, 17000]],
        debtLimit: -135000, rewardScale: 0.14,
        bonds: { local: { rate: [[2000, 0.048], [2012, 0.043], [2020, 0.034], [2035, 0.032]], quotaMonths: 6, capMonths: 28 }, ct: { spread: 0.015, quotaMonths: 4, capMonths: 18 }, term6: 0.004 },
      }),
      choice: Object.assign({}, CM.CFG.choice, {
        carAccess: 6.2,
        vot: [[2000, 11], [2010, 22], [2020, 38], [2030, 49]],
        carCostPerKm: [[2000, 0.60], [2015, 0.78], [2025, 0.88]],
        parking: [[2000, 2], [2015, 6], [2025, 10]],
        occupancy: [[2000, 2.04], [2015, 1.61], [2025, 1.47]],
        hoRate: [[2000, 0.27], [2015, 0.34], [2025, 0.39]],
        workerRate: [[2000, 0.47], [2015, 0.50], [2025, 0.52]],
        distDecayHW: [[2000, 5.1], [2015, 6.6], [2025, 7.6]],
        distDecayHO: [[2000, 2.8], [2015, 3.6], [2025, 4.1]],
        purposeShare: { sc: [[2000, 0.22], [2025, 0.19]], md: [[2000, 0.06], [2025, 0.08]], lz: [[2000, 0.24], [2025, 0.31]] },
      }),
      road: Object.assign({}, CM.CFG.road, { capGrowth: [[2000, 0.95], [2012, 1.35], [2024, 1.65], [2040, 1.78]] }),
      macro: {
        area: '地图范围（徐州市云龙、泉山、鼓楼、经开区、新城区与铜山区）', region: '中国内地',
        gdp0: 3200000, revRatio: [[2000, 0.098], [2015, 0.112], [2030, 0.118]], revElastic: 1.24,
        prod: [[2000, 0.090], [2010, 0.095], [2018, 0.060], [2024, 0.058], [2035, 0.040]],
        infl: [[2000, 0.015], [2008, 0.045], [2015, 0.020], [2022, 0.018], [2027, 0.020]], longRun: { infl: 0.02 }, histEnd: 2026,
        struct: { trade: 0.58, fin: 0.50, ind: 0.76, tour: 0.72, prop: 0.60 },
        events: [
          { id: 'gfc2008', y: 2008, m: 10, scale: 0.5 },
          { id: 'xz_hsr2011', y: 2011, m: 6, kind: 'boom', scope: '本地', title: '京沪高铁开通引爆淮海枢纽经济', desc: '徐州东站成为苏鲁豫皖中心高铁枢纽，工程机械与区域商贸高速增长。', lv: [0.016, 0.018, 0.012, 0] },
          { id: 'covid2020', y: 2020, m: 2, scale: 0.7 },
        ],
      },
    },
    cam: { cx: 48, cy: 42, zoom: 16 },
  });
})(window.CM);
