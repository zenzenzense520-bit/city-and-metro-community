'use strict';
// 石家庄 · 2000 场景（非商业社区改版）。地理来自 OpenStreetMap（geo_sj.js，现代数据，含横贯城北的滹沱河、
// 民心河与正定古城水系），覆盖 33 km × 27 km（新百广场、解放广场、北国商城、河北博物院、2012 石家庄新客站、
// 石家庄北站、石家庄东站、石家庄铁道大学、长安棉纺与医药老工业更新带、高新区火炬广场，并向北跨越滹沱河直达
// 千年正定古城隆兴寺与正定新区国际会展中心、园博园）。
// 本文件补充 2000 年起的片区开放、无地铁开局（火车拉来的省会 2017 首通 6A 地铁、2019 跨滹沱河通正定新区）、
// 千年正定古城文保、棉纺与制药老工业退城进园转型、拥河发展正定新区崛起、2012 京广高铁新客站、东北缘正定国际机场接驳、
// 正定古城文化节、本地任务与人民币经营参数。坐标单位为格（250 m），用 ll(纬度, 经度) 换算。
(function (CM) {
  const G = CM.GEOS && CM.GEOS.sj; if (!G) return;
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
  const ZHENGDING_OLD = R4(38.1580, 38.1300, 114.5520, 114.5880);
  const ZHENGDING_NEW = R4(38.1860, 38.1120, 114.5920, 114.6550);

  // 背景交通：京广铁路、石太/石德铁路与 2012 京广高铁 + 2017 石济客专
  const BG_LINES = [
    { id: 'sj_jingguang', kind: 'rail', name: '京广铁路（正定—柳辛庄—石家庄—石家庄南）', color: '#8d2424', speed: 105, head: [[2000, 22], [2015, 18]],
      stops: [['正定', ...rlAt('正定', 38.1621, 114.5511)], ['柳辛庄', ...rlAt('柳辛庄', 38.1001, 114.5037)], ['石家庄', ...rlAt('石家庄', 38.0095, 114.4781)], ['石家庄南', ...rlAt('石家庄南', 37.9750, 114.4168)]] },
    { id: 'sj_shide', kind: 'rail', name: '石太 / 石德铁路（石家庄北—石家庄东—良村）', color: '#b45309', speed: 95, head: [[2000, 28], [2015, 22]],
      stops: [['石家庄北', ...rlAt('石家庄北', 38.0659, 114.4592)], ['石家庄东', ...rlAt('石家庄东', 38.0496, 114.6214)], ['良村', ...rlAt('良村', 38.0420, 114.6682)]] },
    { id: 'sj_hsr', kind: 'rail', name: '京广高铁 / 石济客专（石家庄—石家庄东）', color: '#0077b6', speed: 260, head: [[2012.9, 12], [2024, 8]], y0: [2012, 12],
      stops: [['石家庄', ...rlAt('石家庄', 38.0095, 114.4781)], ['石家庄东', ...rlAt('石家庄东', 38.0496, 114.6214)]] },
  ];

  // 路面公交比重
  const MODES = [
    { id: 'bus', name: '石家庄公交（中山路与裕华路干线）', color: '#0088cc', share: [[2000, 0.34], [2010, 0.30], [2020, 0.22], [2030, 0.18]] },
  ];
  const BG_SHARE = [2000, 2005, 2010, 2015, 2020, 2025, 2030].map(function (y) { return [y, +MODES.reduce(function (s, m) { return s + CM.U.interp(m.share, y); }, 0).toFixed(3)]; });

  const data = {
    traits: [
      { use: 'newDistrict', star: true, icon: 'building', label: '拥河发展：跨越滹沱河建设正定新区',
        text: '石家庄从「背河发展」转向「拥河发展」，跨过生态修复后的滹沱河打造国际会展中心、商务中心与河北园博园',
        why: '2010 年正定新区获批建设，2019 年地铁 1 号线二期跨过滹沱河通达正定新区，拉开省会北部新骨架。' },
      { use: 'conserve', level: 'mid', star: true, icon: 'building', label: '千年正定古城：九楼四塔八大寺文保',
        text: '滹沱河北岸的正定古城保留隆兴寺、开元寺、临济寺、广惠寺华塔与古城墙等国宝群落，城内严控高架建设',
        regions: ['zhengding_old'],
        guards: ['sj_longxing', 'sj_zhengding_wall'],
        why: '国家历史文化名城正定距石家庄主城仅一河之隔，与现代省会形成古今辉映的双核格局。' },
      { use: 'transition', level: 'light', star: true, icon: 'factory', label: '棉纺与制药老工业退城进园更新',
        text: '长安区一棉至七棉及华北制药等老工业基地陆续退城进园，原厂区蜕变为中央商务区、公园与新一代生物医药科创带',
        region: 'changan',
        close: { y: 2010, m: 6, title: '长安区老棉纺与制药厂区退城进园', desc: '传统高耗能老工业外迁高新区与藁城，长安主城老厂区岗位阶段性回落。' },
        renew: { y: 2015, m: 6, title: '老工业区更新：中央商务与新一代生物医药崛起', desc: '腾笼换鸟释放的中心地块蜕变为现代商业、科创园区与绿色社区。' },
        why: '「中国药都」与华北棉纺重镇推进主城工业外迁至高新区与藁城，腾出核心空间发展现代服务与数字经济。' },
      { use: 'foresight', level: 'mid', icon: 'flag', label: '石家庄新客站京广高铁门户提前布局',
        id: 'sj-hsr', at: 'sj_hsr', ym: [2012, 12], before: 2011, r: 6, region: 'qiaoxi', title: '京广高铁与石家庄新客站正式启运',
        hit: '华北超级高铁枢纽石家庄新客站盛大投运，早已建成的{st}站轻松将一小时进京高铁客流分流至全城！',
        miss: '京广高铁通车后石家庄站客流井喷，南迁后的新客站距中山路商圈数公里且缺乏地铁直连，出站接驳极为紧张。',
        why: '2012 年 12 月石家庄新客站伴随京广高铁全线贯通而启用，原有地上京广铁路线随之入地，彻底消除了割裂城西城东的百年铁堑！' },
      { use: 'portal', label: '石家庄正定国际机场（东北缘接驳）',
        why: '京津冀世界级机场群重要枢纽正定国际机场位于正定新区东北侧，通过东北缘轨道门户高效接驳省会。' },
      { use: 'tourism', icon: 'camera', label: '正定古城、河北博物院与京津冀周末游',
        text: '高铁一小时直达北京，让隆兴寺、正定古城夜市、荣国府与河北博物院（长信宫灯）成为京津冀热门周末目的地',
        why: '「这么近，那么美，周末到河北」叠加京广高铁便利，大幅拉动正定古城与省会博物院文旅客流。' },
      { use: 'roadTransit', icon: 'bus', label: '铁路入地与中山路—裕华路网格公交', text: '2012 年京广铁路入地释放了东西向城市空间，中山路、裕华路与建华大街公交常年高负荷运转',
        why: '石家庄平原棋盘路网开阔规整，适合高运量 6A 编组地铁组成井字形干网。' },
      { use: 'modeChart', existing: true, why: '石家庄常规公交出行占比为估算。' },
      { use: 'finance', flavor: 'cn' },
    ],
    city: '石家庄', festivals: ['spring', 'lantern', 'sjzhengding', 'guoqing'],
    riverName: '滹沱河', hsrYear: 2012,
    roadsAtStart: true,
    stages: [[2009, '铁路省会与退城起步'], [2015, '铁路入地与京广高铁'], [2019, '首通地铁与拥河正定']], stageLast: '京津冀协同与现代省会新时代',
    eras: [
      { id: 'sj-e1', from: 2000, name: '火车拉来的省会与棉纺药都', tag: '史实',
        summary: '史实：2000 年的石家庄以新百广场、解放广场、北国商城与河北博物院为核心，京广铁路地上铁轨把市区一分为二；全城尚无地铁。估算：中山路与裕华路东西走廊以及中华大街、建设大街南北通道承担绝大部分通勤。',
        grow: { pop: { qiaoxi: 1.25, changan: 1.25, xinhua: 1.20, yuhua: 1.50, zhengding_new: 1.8 },
          jobs: { qiaoxi: 1.35, changan: 1.35, yuhua: 1.55, zhengding_new: 2.0 } },
        demand: { decayHW: 0.96 },
        corridors: [{ a: 'qiaoxi', b: 'changan', f: 1.35 }, { a: 'yuhua', b: 'changan', f: 1.30 }],
        goals: [{ id: 'sj-g1', type: 'connect', months: 48, reward: 48000, title: '中山路省会金廊：新百广场到北国商城、博物院与谈固', desc: '沿石家庄第一东西主轴起步，缝合桥西与长安核心商圈及博物院。连接新百广场、北国商城、博物院、体育场与谈固。', anchors: [sa('新百广场'), sa('北国商城'), sa('博物院'), sa('体育场'), sa('谈固')].filter(Boolean) }] },
      { id: 'sj-e2', from: 2012, name: '铁路入地、京广高铁新客站与正定新区崛起', tag: '史实',
        summary: '史实：2012 年 12 月京广高铁全线贯通，石家庄新客站启用且城区京广线入地缝合东西；2017 年石家庄东站（石济客专）建成，正定新区国际会展中心加速崛起。估算：城南新客站、高新区与北跨滹沱河客流快速攀升。',
        grow: { pop: { yuhua: 2.2, zhengding_new: 2.7, gaocheng_e: 2.0, qiaoxi: 1.5, changan: 1.45 },
          jobs: { zhengding_new: 2.8, yuhua: 2.3, gaocheng_e: 2.1, qiaoxi: 1.55 } },
        demand: { sh: 1.08, hub: 1.28, decayHW: 1.08 },
        corridors: [{ a: 'qiaoxi', b: 'yuhua', f: 1.36 }, { a: 'zhengding_new', b: 'changan', f: 1.35 }],
        goals: [{ id: 'sj-g2', type: 'connect', months: 48, reward: 52000, title: '高铁双枢串联：新百广场到石家庄站与东延石家庄东站', desc: '把老城核心接通 2012 新建的石家庄高铁站，并沿中山路东延至火炬广场与石家庄东站！连接新百广场、槐安桥、石家庄站、谈固、火炬广场与石家庄东站。', anchors: [sa('新百广场'), sa('槐安桥'), sa('石家庄站'), sa('谈固'), sa('火炬广场'), sa('石家庄东站')].filter(Boolean) }] },
      { id: 'sj-e3', from: 2019, name: '拥河跨滹沱河与大运量三线成网', tag: '史实',
        summary: '史实：2017 年 6 月石家庄首批 6A 编组地铁 1、3 号线开通，2019 年 1 号线二期跨过滹沱河驶入正定新区，2020 年 2 号线贯通南北！估算：京津冀一小时高铁圈与正定古城文旅持续拉动客流。',
        grow: { pop: { zhengding_new: 2.1, zhengding: 1.8, yuhua: 1.8, gaocheng_e: 1.85, luquan_w: 1.75 },
          jobs: { zhengding_new: 2.2, yuhua: 1.9, gaocheng_e: 1.9, changan: 1.45 } },
        demand: { lz: 1.26, hub: 1.30, decayHW: 1.14 },
        corridors: [{ a: 'zhengding_new', b: 'gaocheng_e', f: 1.32 }, { a: 'yuhua', b: 'qiaoxi', f: 1.28 }] },
      { id: 'sj-e4', from: 2027, name: '模拟未来', tag: '模拟',
        summary: '模拟：此后的发展按模型推演，不代表真实历史。估算：石家庄依托滹沱河生态经济带、太平河片区与高铁核心区持续壮大。',
        grow: { pop: { zhengding_new: 1.6, luquan_w: 1.55, outer: 1.45 }, jobs: { zhengding_new: 1.6, yuhua: 1.5 } },
        demand: { lz: 1.22, hub: 1.25 } },
    ],
    briefing: {
      lead: '「火车拉来的省会」石家庄坐落于太行山东麓平原、滹沱河南岸，一小时高铁直抵北京。2000 年开局时尚无地铁，你可以沿中山路与中华/建设大街构筑 6A 大运量棋盘轨网，见证 2012 京广铁路入地与石家庄新客站启用、棉纺药都老厂区退城更新，并向北跨越滹沱河直连千年正定古城、正定新区会展城与东北缘正定国际机场门户！',
      modes: [
        ['metro', '省会大运量 6A 地铁网', '平原网格城市适合高载客量 6A 编组地铁，串联中山路、高铁双站与滹沱河北岸正定新区。'],
        ['bus', '中山路与裕华路干线公交', '在地铁成网前承担千万级省会主城日常通勤。'],
        ['rail', '石家庄新客站 + 石家庄东站 + 石家庄北站', '2012 京广高铁新客站与 2017 石济客专东站构筑京津冀南部门户枢纽！'],
        ['plane', '正定国际机场（东北缘接驳）', '紧邻正定新区东北侧，通过轨道延长线实现「空铁联运」与京津冀分流。'],
      ],
    },
    airport: null,
    linkRoadYears: true,
    bg: {
      name: '石家庄公交与京广/石德铁路', share: BG_SHARE, modes: MODES,
      road: [[2000, 0.30], [2015, 0.38], [2025, 0.35]], slow: [[2000, 1.22], [2015, 1.38], [2025, 1.34]],
      speed: [[2000, 17.5]], wait: [[2000, 10.5], [2015, 8], [2024, 6.8]],
      fare: [[2000, 1.0], [2012, 1.5], [2024, 2.0]],
      maxShare: 0.76, waitCap: 18, lines: BG_LINES,
    },
    regions: [
      { id: 'zhengding_old', name: '正定千年古城历史街区', poly: ZHENGDING_OLD, open: 2000, island: true, plan: 'oldmix', note: '隆兴寺、开元寺、临济寺、广惠寺华塔与古城墙文保核心（史实）' },
      { id: 'zhengding_new', name: '正定新区（会展中心·商务中心·园博园）', poly: ZHENGDING_NEW, open: 2006, island: true, plan: 'cbd', note: '跨越滹沱河北岸的国际会展城、省奥体中心、商务中心与园博园（史实）' },
      { id: 'qiaoxi', name: '桥西区（新百广场·石家庄站·西王）', district: ['桥西区'], open: 2000, plan: 'cbd', note: '新百广场核心商圈、2012 京广高铁石家庄新客站与西王商业副中心（史实）' },
      { id: 'changan', name: '长安区（北国商城·博物院·谈固·棉纺更新带）', district: ['长安区'], open: 2000, plan: 'mix', note: '北国商城、河北博物院、老棉纺医药更新区与太平河片区（史实）' },
      { id: 'xinhua', name: '新华区（石家庄北站·市二中·高柱）', district: ['新华区'], open: 2000, plan: 'oldmix', note: '石家庄北站、水上公园、新华商贸与西三庄居住片区（史实）' },
      { id: 'yuhua', name: '裕华区（万达·河北师大·高新区南翼）', district: ['裕华区'], open: 2000, plan: 'mix', note: '裕华万达、河北师范大学、欧韵公园与高新区生物医药产业带（史实）' },
      { id: 'zhengding', name: '正定县（正定站·滹沱河北岸）', district: ['正定县'], open: 2004, island: true, plan: 'res', note: '滹沱河北岸古镇周边居住与临空产业过渡带（史实）' },
      { id: 'gaocheng_e', name: '高新区东翼与藁城西（石家庄东站·乐乡）', district: ['藁城区'], open: 2008, plan: 'resind', note: '石家庄高新技术开发区、石家庄东站与东南现代产业园（史实）' },
      { id: 'luquan_w', name: '鹿泉与栾城近郊', district: ['鹿泉区', '栾城区'], open: 2012, plan: 'res', note: '太行山麓鹿泉生态文旅走廊与城南装备制造近郊（史实）' },
    ],
    defaultRegion: { id: 'outer', name: '石家庄周边冀中平原近郊', open: 2015, plan: 'res', sim: true },
    plans: CM.DATA.plans,
    // 2000 年人口与就业中心（估算，市区范围约 285 万人）
    centers: [
      at(38.0426, 114.5058, { pop: 82000, jobs: 185000, r: 1.2 }), // 北国商城·博物院·长安核心
      at(38.0425, 114.4714, { pop: 76000, jobs: 162000, r: 1.2 }), // 新百广场·解放广场·桥西核心
      at(38.0095, 114.4800, { pop: 54000, jobs: 96000, r: 1.2 }),  // 石家庄新客站·汇通路·塔谈
      at(38.0432, 114.5576, { pop: 62000, jobs: 112000, r: 1.2 }), // 谈固·北宋·长安东
      at(38.0182, 114.5280, { pop: 58000, jobs: 102000, r: 1.2 }), // 裕华万达·槐中路·东王
      at(38.0659, 114.4592, { pop: 54000, jobs: 86000, r: 1.2 }),  // 石家庄北站·市庄·新华
      at(38.0372, 114.6174, { pop: 42000, jobs: 94000, r: 1.2 }),  // 火炬广场·石家庄东站·高新区
      at(38.0394, 114.4150, { pop: 44000, jobs: 72000, r: 1.2 }),  // 西王·时光街·长城桥
      at(38.0841, 114.5116, { pop: 42000, jobs: 68000, r: 1.2 }),  // 铁道大学·义堂·柳辛庄
      at(38.1440, 114.5680, { pop: 32000, jobs: 56000, r: 1.2 }),  // 正定古城·隆兴寺
      at(38.1324, 114.6150, { pop: 22000, jobs: 58000, r: 1.2 }),  // 正定新区·会展中心·商务中心
    ],
    rural: { pop: 240, jobs: 75 },
    roadYears: { '二环快速路': 2003, '三环高速': 2010, '复兴大街快速化': 2023 },
    bridgeYears: {}, bridgeDefaultYear: 2000,
    railYears: { '京广高铁': 2012, '石济客专': 2017 },
    simRoads: [],
    landmarks: [
      Object.assign(at(38.0426, 114.5058), { id: 'sj_beiguo', name: '北国商城与中山路商圈', w: 210, d: 165, year: 2000, kind: 'hall' }),
      Object.assign(at(38.0422, 114.5165), { id: 'sj_museum', name: '河北博物院（文化广场）', w: 240, d: 175, year: 2000, kind: 'expo' }),
      Object.assign(at(38.0095, 114.4781), { id: 'sj_hsr', name: '石家庄站（京广高铁新客站）', w: 290, d: 155, year: 2012, kind: 'hall' }),
      Object.assign(at(38.0496, 114.6214), { id: 'sj_east_hsr', name: '石家庄东站（石济客专）', w: 230, d: 120, year: 2017, kind: 'hall' }),
      Object.assign(at(38.1445, 114.5770), { id: 'sj_longxing', name: '正定隆兴寺（大佛寺）', w: 210, d: 175, year: 586, kind: 'temple' }),
      Object.assign(at(38.1335, 114.5680), { id: 'sj_zhengding_wall', name: '正定古城南城门与广惠寺华塔', w: 200, d: 155, year: 1576, kind: 'palace' }),
      Object.assign(at(38.1231, 114.6091), { id: 'sj_expo', name: '石家庄国际会展中心（正定新区）', w: 280, d: 210, year: 2018, kind: 'expo' }),
      Object.assign(at(38.1345, 114.6020), { id: 'sj_olympic', name: '河北奥林匹克体育中心', w: 270, d: 220, year: 2017, kind: 'stadium' }),
      Object.assign(at(38.0841, 114.5116), { id: 'sj_stdu', name: '石家庄铁道大学', w: 250, d: 195, year: 2000, kind: 'campus' }),
      Object.assign(at(38.0010, 114.5250), { id: 'sj_hebtu', name: '河北师范大学', w: 270, d: 210, year: 2008, kind: 'campus' }),
    ],
    facilities: [
      // 东北缘石家庄正定国际机场外部接驳门户
      { id: 'sj_sjw_ext', n: '石家庄正定国际机场（东北缘接驳）', t: 'air', at: ll(38.1850, 114.6880), ext: ['NE', 24], y0: 2000,
        pax: [[2000, 0.7], [2010, 2.7], [2019, 11.9], [2025, 13.5], [2038, 20.5]], note: '京津冀世界级机场群区域枢纽，经正定新区东北缘轨道门户连接省会。' },
      // 铁路枢纽
      { id: 'sj_rail_main', n: '石家庄站（京广高铁新客站）', t: 'rail', lm: 'sj_hsr', pax: [[2000, 8.8], [2012.9, 14.5], [2019, 22.0], [2025, 26.5]] },
      { id: 'sj_rail_east', n: '石家庄东站（石济客专）', t: 'rail', lm: 'sj_east_hsr', y0: [2017, 12], pax: [[2018, 4.2], [2025, 7.6]] },
      { id: 'sj_rail_north', n: '石家庄北站', t: 'rail', at: rlAt('石家庄北', 38.0659, 114.4592), pax: [[2000, 3.8], [2015, 4.4], [2025, 3.5]] },
      // 商圈、文旅、场馆、高校与医院
      { id: 'sj_beiguo_cbd', n: '北国商城与新百中山路商圈', t: 'cbd', lm: 'sj_beiguo', w: [[2000, 0.108], [2024, 0.102]] },
      { id: 'sj_zd_cbd', n: '正定新区商务与会展中心', t: 'cbd', lm: 'sj_expo', y0: 2014, w: [[2014, 0.036], [2024, 0.086]] },
      { id: 'sj_zhengding_f', n: '正定古城与隆兴寺', t: 'scenic', lm: 'sj_longxing', tour: true, w: 0.072 },
      { id: 'sj_museum_f', n: '河北博物院', t: 'venue', lm: 'sj_museum', tour: true, w: 0.056 },
      { id: 'sj_olympic_f', n: '河北奥林匹克体育中心', t: 'stadium', lm: 'sj_olympic', y0: 2017, w: 0.044 },
      { id: 'sj_stdu_f', n: '石家庄铁道大学', t: 'uni', lm: 'sj_stdu', w: 0.052 },
      { id: 'sj_hebtu_f', n: '河北师范大学', t: 'uni', lm: 'sj_hebtu', y0: 2008, w: 0.058 },
      { id: 'sj_hosp1', n: '河北医科大学第二医院', t: 'hosp', at: ll(38.0510, 114.4820), w: 0.066 },
      { id: 'sj_hosp2', n: '白求恩国际和平医院', t: 'hosp', at: stAt('和平医院', 38.0413, 114.4446), w: 0.058 },
    ],
    districtLabels: [],
    tourism: [[2000, 0.85], [2012.9, 1.65], [2019, 2.55], [2020.3, 0.85], [2025, 3.15], [2040, 3.4]],
    events: [
      { y: 2000, m: 1, tag: '史实', title: '2000 年的火车拉来的省会·石家庄', desc: '太行山东麓的华北铁路枢纽尚无地铁，中山路东西向商脉与南北京广线构成城市骨架。' },
      { y: 2010, m: 8, tag: '史实', title: '正定新区正式启动 · 拥河发展拉开序幕', desc: '石家庄跨过滹沱河在正定古城东侧高标准规划正定新区，会展、奥体与数字产业加速落地！', fx: { grow: { region: ['zhengding_new', 'zhengding'], jobs: 2.1, years: 10 } } },
      { y: 2012, m: 12, tag: '史实', title: '京广高铁通车 · 石家庄新客站启用与铁路入地', desc: '一小时直抵北京！新客站南移投运，城区地上京广线入地彻底缝合了城西与城东。', fx: { demand: { lz: 1.26, hub: 1.35, months: 8, fade: 3 } }, task: { id: 'sj-e1', type: 'facShare', fac: 'sj_rail_main', target: 0.30, months: 42, rewardMonths: 1, title: '京广高铁大动脉：直通石家庄站', desc: '让石家庄站到发旅客中至少 30% 乘坐你的地铁！' } },
      { y: 2017, m: 6, tag: '史实', title: '石家庄首批 6A 大运量地铁通车（历史背景）', desc: '现实中石家庄 1、3 号线同步开门迎客，年底石济客专石家庄东站通车；本局线网完全由你规划！', fx: { grow: { region: ['gaocheng_e'], jobs: 1.65, years: 6 } } },
      { y: 2019, m: 6, tag: '史实', title: '轨道跨过滹沱河 · 正定新区会展城繁荣', desc: '滹沱河生态廊道碧波重现，跨河轨道把主城与国际会展中心、园博园与正定古城连成一体！', fx: { demand: { lz: 1.28, months: 5, fade: 2 } } },
      { y: 2027, m: 1, tag: '模拟', title: '进入模拟发展阶段', desc: '此后人口、道路与片区变化按模拟规则推演，不代表真实历史。' },
    ],
    histTasks: [
      { id: 'sj1', appear: [2000, 6], deadline: [2009, 12], type: 'connect', reward: 48000, title: '中山路黄金主轴：新百广场到北国商城、博物院与谈固', desc: '沿省会第一大道串联新百广场、解放广场、北国商城、河北博物院与谈固枢纽。连接新百广场、北国商城、博物院、体育场与谈固。', anchors: [sa('新百广场'), sa('北国商城'), sa('博物院'), sa('体育场'), sa('谈固')] },
      { id: 'sj2', appear: [2003, 1], deadline: [2012, 12], type: 'connect', reward: 50000, title: '西延桥西与南连高铁站：西王到新百广场、槐安桥与石家庄站', desc: '打通和平医院、西王片区至新百广场，并沿中华大街直通 2012 新建的石家庄高铁站！连接西王、和平医院、新百广场、槐安桥与石家庄站。', anchors: [sa('西王'), sa('和平医院'), sa('新百广场'), sa('槐安桥'), sa('石家庄站')] },
      { id: 'sj3', appear: [2006, 1], deadline: [2015, 12], type: 'connect', reward: 50000, title: '南北中轴贯通：柳辛庄、北国商城到槐中路与石家庄站', desc: '沿建设大街贯通铁道大学、长安公园、北国商城、欧韵公园与石家庄站！连接柳辛庄、庄窠·铁道大学、北国商城、槐中路、欧韵公园与石家庄站。', anchors: [sa('柳辛庄'), sa('庄窠·铁道大学'), sa('北国商城'), sa('槐中路'), sa('欧韵公园'), sa('石家庄站')] },
      { id: 'sj4', appear: [2009, 1], deadline: [2018, 12], type: 'connect', reward: 52000, title: '东进高新区与高铁东站：谈固到白佛、火炬广场与石家庄东站', desc: '把中山路骨干东延至高新区火炬广场与石济客专石家庄东站！连接谈固、白佛、火炬广场与石家庄东站。', anchors: [sa('谈固'), sa('白佛'), sa('火炬广场'), sa('石家庄东站')] },
      { id: 'sj5', appear: [2011, 1], deadline: [2020, 12], type: 'coverage', target: 0.36, reward: 54000, title: '覆盖省会超三分之一人口', desc: '步行 15 分钟可达地铁站的人口不低于全图人口的 36%。' },
      { id: 'sj6', appear: [2013, 1], deadline: [2022, 12], type: 'connect', reward: 54000, title: '拥河跨滹沱河：石家庄东站到会展中心、商务中心与园博园', desc: '跨越滹沱河生态廊道，把主城轨网延伸至正定新区国际会展中心、商务中心与河北园博园！连接石家庄东站、东庄、会展中心、商务中心与园博园。', anchors: [sa('石家庄东站'), sa('东庄'), sa('会展中心'), sa('商务中心'), sa('园博园')] },
      { id: 'sj7', appear: [2016, 1], deadline: [2025, 12], type: 'connect', reward: 50000, title: '裕华高新南动脉：石家庄站到东王、位同与乐乡', desc: '自石家庄高铁站向东穿过裕华大居住区与高新南翼直达乐乡！连接石家庄站、孙村、东王、位同、中仰陵与乐乡。', anchors: [sa('石家庄站'), sa('孙村'), sa('东王'), sa('位同'), sa('中仰陵'), sa('乐乡')] },
      { id: 'sj8', appear: [2019, 1], deadline: [2026, 12], type: 'connect', reward: 48000, title: '新华西三庄走廊：新百广场到市二中、高柱与西三庄', desc: '向西北服务石家庄北站周边、市二中与新华区高柱、西三庄大型社区。连接新百广场、市二中、市庄、高柱与西三庄。', anchors: [sa('新百广场'), sa('市二中'), sa('市庄'), sa('高柱'), sa('西三庄')] },
      { id: 'sj9', appear: [2021, 1], deadline: [2026, 12], type: 'connect', reward: 50000, title: '正定新区北延临空：园博园到福泽与东洋', desc: '沿正定新区中轴继续北延，衔接正定国际机场东北临空走廊。连接园博园、福泽与东洋。', anchors: [sa('园博园'), sa('福泽'), sa('东洋')] },
    ].map(function (t) { if (t.anchors) t.anchors = t.anchors.filter(Boolean); return t; }),
    dynTasks: [
      { id: 'sjd1', from: [2008, 1], to: [2025, 12], type: 'connect', months: 36, reward: 40000, title: '正定古城文旅快线', desc: '跨越滹沱河把千年正定隆兴寺古城与正定新区或北主城高效联通！连接隆兴寺与会展中心。', anchors: [anchor('隆兴寺', 38.1445, 114.5770, 4), sa('会展中心')] },
      { id: 'sjd2', from: [2012, 1], to: [2026, 12], type: 'connect', months: 36, reward: 38000, title: '南延嘉华路与高铁南翼', desc: '将南北干线从石家庄站继续南延至塔谈、南位与嘉华路。连接石家庄站、塔谈、南位与嘉华路。', anchors: [sa('石家庄站'), sa('塔谈'), sa('南位'), sa('嘉华路')] },
      { id: 'sjd3', from: [2017, 1], to: [2026, 12], type: 'connect', months: 36, reward: 38000, title: '西延鹿泉山麓门户', desc: '将桥西骨干向西延伸至上庄与槐安西路鹿泉生态廊道。连接西王、上庄与槐安西路。', anchors: [sa('西王'), sa('上庄'), sa('槐安西路')] },
    ].map(function (t) { t.anchors = t.anchors.filter(Boolean); return t; }),
    taskNote: '历史主题任务参考石家庄地铁 1、2、3 号线及拥河跨滹沱河布局，串联中山路、石家庄站、石家庄东站与正定新区，不要求复刻真实线位。',
    scenarios: [
      { id: 'sj-sc1', theme: '石家庄：拥河跨滹沱', title: '拥河跨滹沱河直抵正定新区', type: 'budgetConnect', from: [2008, 1], to: [2026, 12], months: 66, rewardMonths: 3, budgetX: 1.65,
        anchors: [['石家庄东站', 3], ['东庄', 3], ['会展中心', 3], ['商务中心', 3]],
        desc: '从「背河」走向「拥河」！在预算内跨过滹沱河，把石家庄东站、东庄与北岸正定新区国际会展中心、商务中心一线贯通！',
        tips: ['跨滹沱河选址最窄断面可明显节省过河桥隧造价', '在石家庄东站与中山路主轴接驳能向北岸输送强劲客流'] },
      { id: 'sj-sc2', theme: '石家庄：省会棋盘核心', title: '桥西、长安与裕华主城 70% 高密覆盖', type: 'regionCov', from: [2010, 1], to: [2026, 12], months: 66, rewardMonths: 3,
        regions: ['qiaoxi', 'changan', 'yuhua'], areaName: '桥西、长安与裕华核心主城', target: 0.70,
        desc: '在开阔规整的华北平原省会，让桥西区、长安区与裕华区 70% 以上居民步行可达地铁站！',
        tips: ['中山路东西主轴 + 建设/中华双南北干线 + 裕华南东线成井字格即可快速拉升主城覆盖', '提前在 2012 石家庄新客站落站，承接京广高铁超大客流'] },
    ],
    dataNote: [
      ['真实地理', 'hist', '滹沱河与民心河水系、干道、京广/石太/石德铁路走廊、区街边界与 75 座真实地铁/铁路站名来自 OpenStreetMap（© OpenStreetMap 贡献者，ODbL 1.0），按 250 m 网格投影。'],
      ['史实参考', 'hist', '2010 正定新区获批启动、2012 京广高铁通车与石家庄新客站启用及铁路入地、2017 地铁 1/3 号线首通与石家庄东站开通、2019 地铁 1 号线二期跨滹沱河通正定新区、2020 地铁 2 号线通车。'],
      ['估算', 'est', '2000 年人口与就业分布、增长曲线、公交比重、高铁与机场客流、造价与经营参数。'],
      ['模拟', 'sim', '2026 年之后的发展、居民出行选择、道路拥堵、客流与财政结果。真实的石家庄地铁不会自动出现。'],
      ['', '', '本图为非商业社区改版地图，模拟结果不得作为真实石家庄交通规划预测。'],
    ],
    // 线路配色参考石家庄地铁 1 号线正定红、2 号线青绿、3 号线天蓝
    lineColorsNice: ['#d62828', '#2e9e5b', '#0072bc', '#e68a00', '#7b4397', '#0097a7', '#c2185b', '#5d4037'],
  };

  data.places = (G.places || []).map(function (p) { return [p[0], p[1], p[2], p[3]]; });
  for (const lm of data.landmarks) lm.real = true;

  (CM.MAP_LIST = CM.MAP_LIST || []).push({
    id: 'sj', name: '石家庄', title: '石家庄 · 2000', sub: '真实地理 · 2000 年起 · 人民币 · 火车拉来的省会与拥河正定新区 · 社区扩展',
    desc: '「火车拉来的省会」石家庄：从 2000 年零地铁起步，沿中山路构筑 6A 大运量棋盘轨网，见证 2012 京广铁路入地与石家庄新客站启运、棉纺药都老厂区更新，并北跨滹沱河直连正定千年古城与正定新区！',
    facts: [['范围', '33 km × 27 km'], ['起始', '2000 年'], ['人口', '约 285 万'], ['货币', '人民币（CNY）'], ['制式', '地铁'], ['模式', '经营挑战 / 自由建造']],
    modes: ['challenge', 'free'], kind: 'real', mapVersion: 1,
    region: '中国内地', tagline: '火车拉来的华北省会，贯通京广高铁新客站并北跨滹沱河拥抱千年正定', difficulty: 2, tags: ['京广高铁', '拥河发展', '正定古城', '工业更新', '社区扩展'],
    intro: '石家庄由百年京广与正太铁路交汇而兴，北临滹沱河与国家历史文化名城正定，一小时高铁直抵北京。2000 年开局时尚无地铁，新百广场、北国商城与河北博物院汇聚省会繁华。你可以用 6A 大运量网格地铁迎接 2012 京广铁路入地与石家庄新客站投运，推动长安老工业退城更新，并跨越滹沱河直通正定千年古城、正定新区会展城与正定国际机场东北门户！',
    features: [
      ['river', '拥河发展跨越滹沱河', '从主城跨过碧波重现的滹沱河，把省会轨网延伸至正定新区国际会展城与园博园'],
      ['building', '千年正定古城古今辉映', '一河之隔的正定隆兴寺、四塔与古城墙文保核心成为京津冀热门文旅地标'],
      ['train', '2012 铁路入地与京广高铁新客站', '百年地上铁路入地缝合城西城东，石家庄站与石家庄东站构成双高铁引擎'],
      ['factory', '棉纺与医药老工业退城进园', '长安区老厂区向中央商务与生物医药科创带转型，重塑主城就业重心'],
    ],
    highlights: [[2010, '正定新区正式启动'], [2012, '京广高铁新客站 & 铁路入地'], [2017, '1/3 号线首通 & 石家庄东站'], [2018, '石家庄国际会展中心'], [2019, '跨滹沱河通正定新区'], [2020, '2 号线贯通南北背景']],
    geo: G, data: data,
    cfg: {
      W: 132, H: 108, ZONE: 4, START: { y: 2000, m: 1, d: 1, minute: 360 },
      workWeek: { sat: [[2000, 0.54], [2020, 0.44]], school: [[2000, 0.44], [2020, 0.30]] },
      growth: Object.assign({}, CM.CFG.growth, {
        popCurve: [[2000, 2.85e6], [2005, 3.32e6], [2010, 3.85e6], [2015, 4.38e6], [2020, 4.95e6], [2026, 5.38e6], [2035, 5.68e6], [2050, 5.88e6], [2300, 6.00e6]],
        histEnd: 2026,
        jobsRatio: [[2000, 0.50], [2012, 0.53], [2024, 0.56]],
      }),
      money: { code: 'CNY', unit: '元', wan: '万元', yi: '亿元', sym: '¥' },
      econBase: 2000,
      cost: Object.assign({}, CM.CFG.cost, {
        trackPerKm: { underground: 16200, surface: 4000, elevated: 7100 },
        riverPerKm: { underground: 24500, surface: 11200, elevated: 13200 },
        hillPerKm: 5200, protectedPerKm: 5800,
        station: { underground: { S: 12000, M: 19800, L: 31000 }, elevated: { S: 5000, M: 8100, L: 13000 }, surface: { S: 2800, M: 4600, L: 7500 } },
        demolishPerCell: 23000,
        inflation: [[2000, 0.025], [2010, 0.034], [2020, 0.022], [2027, 0.02]],
      }),
      ops: Object.assign({}, CM.CFG.ops, { carKmCost: 0.00148, stationDaily: { S: 1.28, M: 2.15, L: 3.45 }, inflation: [[2000, 0.025], [2015, 0.029], [2027, 0.02]] }),
      fareDefault: { mode: 'dist', base: 2, step: 1, stepKm: 6, cap: 8 }, fareRange: { min: 0, max: 14, step: 0.5, scale: true },
      economy: Object.assign({}, CM.CFG.economy, {
        startFunds: 210000,
        grantBase: [[2000, 5200], [2008, 8800], [2015, 12800], [2020, 15200], [2025, 17200], [2035, 18500], [2050, 19400]],
        debtLimit: -150000, rewardScale: 0.14,
        bonds: { local: { rate: [[2000, 0.048], [2012, 0.043], [2020, 0.034], [2035, 0.032]], quotaMonths: 6, capMonths: 28 }, ct: { spread: 0.015, quotaMonths: 4, capMonths: 18 }, term6: 0.004 },
      }),
      choice: Object.assign({}, CM.CFG.choice, {
        carAccess: 6.1,
        vot: [[2000, 11], [2010, 22], [2020, 39], [2030, 50]],
        carCostPerKm: [[2000, 0.60], [2015, 0.78], [2025, 0.88]],
        parking: [[2000, 2], [2015, 6], [2025, 11]],
        occupancy: [[2000, 2.02], [2015, 1.60], [2025, 1.46]],
        hoRate: [[2000, 0.27], [2015, 0.34], [2025, 0.39]],
        workerRate: [[2000, 0.47], [2015, 0.50], [2025, 0.52]],
        distDecayHW: [[2000, 5.2], [2015, 6.8], [2025, 7.9]],
        distDecayHO: [[2000, 2.8], [2015, 3.6], [2025, 4.2]],
        purposeShare: { sc: [[2000, 0.22], [2025, 0.19]], md: [[2000, 0.06], [2025, 0.08]], lz: [[2000, 0.24], [2025, 0.31]] },
      }),
      road: Object.assign({}, CM.CFG.road, { capGrowth: [[2000, 0.95], [2012, 1.36], [2024, 1.66], [2040, 1.80]] }),
      macro: {
        area: '地图范围（石家庄市桥西、长安、新华、裕华、正定与高新区）', region: '中国内地',
        gdp0: 4200000, revRatio: [[2000, 0.098], [2015, 0.110], [2030, 0.116]], revElastic: 1.24,
        prod: [[2000, 0.088], [2010, 0.092], [2018, 0.058], [2024, 0.058], [2035, 0.040]],
        infl: [[2000, 0.015], [2008, 0.045], [2015, 0.020], [2022, 0.018], [2027, 0.020]], longRun: { infl: 0.02 }, histEnd: 2026,
        struct: { trade: 0.58, fin: 0.52, ind: 0.72, tour: 0.72, prop: 0.62 },
        events: [
          { id: 'gfc2008', y: 2008, m: 10, scale: 0.5 },
          { id: 'sj_hsr2012', y: 2012, m: 12, kind: 'boom', scope: '本地', title: '京广高铁通车融入京津冀一小时圈', desc: '一小时进京拉动石家庄现代商贸、生物医药与正定文旅爆发成长。', lv: [0.016, 0.018, 0.012, 0] },
          { id: 'covid2020', y: 2020, m: 2, scale: 0.7 },
        ],
      },
    },
    cam: { cx: 64, cy: 62, zoom: 16 },
  });
})(window.CM);
