'use strict';
// 长沙 · 2000 场景（非商业社区扩展）。地理来自 OpenStreetMap（geo_cs.js，现代数据，含湘江、橘子洲、浏阳河、捞刀河与岳麓山），
// 覆盖 43 km × 31 km（芙蓉、天心、岳麓/湘江新区、开福、雨花、望城月亮岛与长沙县星沙、黄花国际机场），
// 本文件补充 2000 年起的片区开放、山水洲城（岳麓山与橘子洲保护）、2009 武广高铁长沙南站与 2014 沪昆十字、
// 2015 国家级湖南湘江新区（梅溪湖与滨江金融）、2016 解锁中国首条中低速磁浮快线（lrt 制式，直连高铁南站与黄花机场）、
// 马栏山视频文创园与大王山文旅新城、图内黄花国际机场（三跑道与 T1/T2/T3 3D 航站楼）、历史事件与人民币经营参数。
(function (CM) {
  const G = CM.GEOS && CM.GEOS.cs; if (!G) return;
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

  // 关键功能多边形（近似真实轮廓）
  const CSX_AIR = poly([[28.2120, 113.2100], [28.2120, 113.2475], [28.1650, 113.2475], [28.1650, 113.2100]]);
  const YUELU_MT = poly([[28.2040, 112.9120], [28.2040, 112.9460], [28.1680, 112.9460], [28.1680, 112.9120]]);
  const ORANGE_ISLE = poly([[28.2040, 112.9555], [28.2040, 112.9665], [28.1610, 112.9665], [28.1610, 112.9555]]);
  const MEIXIHU = poly([[28.2120, 112.8640], [28.2120, 112.9120], [28.1800, 112.9120], [28.1800, 112.8640]]);
  const BINJIANG_CBD = poly([[28.2480, 112.9420], [28.2480, 112.9650], [28.2150, 112.9650], [28.2150, 112.9420]]);
  const WUGUANG_NC = poly([[28.1680, 113.0460], [28.1680, 113.0920], [28.1320, 113.0920], [28.1320, 113.0460]]);
  const MALANSHAN = poly([[28.2480, 113.0250], [28.2480, 113.0580], [28.2220, 113.0580], [28.2220, 113.0250]]);
  const DAWANGSHAN = poly([[28.1180, 112.8900], [28.1180, 112.9350], [28.0740, 112.9350], [28.0740, 112.8900]]);

  // 背景铁路：京广线、2009 京广高铁与 2016 长株潭城际铁路
  const BG_LINES = [
    { id: 'cs_r_czt', kind: 'rail', name: '长株潭城际铁路（长沙西—观沙岭—开福寺—长沙站—先锋）', color: '#0072bc', speed: 95, head: [[2016.95, 22], [2020, 15]], y0: [2016, 12],
      stops: [['长沙西', ...rlAt('长沙西', 28.2660, 112.8205)], ['麓谷', ...rlAt('麓谷', 28.2520, 112.8590)], ['观沙岭', ...rlAt('观沙岭', 28.2340, 112.9455)], ['开福寺', ...rlAt('开福寺', 28.2268, 112.9750)], ['长沙站', ...rlAt('长沙站', 28.1972, 113.0088)], ['树木岭', ...rlAt('树木岭', 28.1585, 113.0140)], ['先锋', ...rlAt('先锋', 28.0768, 112.9858)]] },
    { id: 'cs_r_hsr', kind: 'rail', name: '京广·沪昆高速铁路（长沙南站）', color: '#d9272e', speed: 140, head: [[2009.95, 16], [2015, 12]], y0: [2009, 12],
      stops: [['长沙南', ...rlAt('长沙南', 28.1498, 113.0598)]] },
  ];

  // 跨湘江两岸片区通勤演化
  const WEST_XIANG = ['yuelu', 'meixihu', 'binjiang', 'wangcheng', 'dawangshan'];
  const EAST_XIANG = ['furong', 'tianxin', 'kaifu', 'yuhua', 'wuguang', 'malanshan', 'xingsha'];
  const xiangCorr = function (f) {
    const out = [];
    for (const a of WEST_XIANG) for (const b of EAST_XIANG) out.push({ a: a, b: b, f: f });
    return out;
  };

  const data = {
    traits: [
      { use: 'crossing', star: true, icon: 'bridge', label: '一江两岸 · 湘江与橘子洲',
        text: '宽阔的湘江自南向北将河东老城与河西湘江新区隔开，中间横卧狭长橘子洲，跨江盾构与过江大桥造价高昂',
        why: '“山水洲城”是长沙灵魂，湘江主航道与橘子洲使河东五一商圈与河西岳麓大学城、梅溪湖之间跨江通勤需求极高。' },
      { use: 'newDistrict', star: true, icon: 'building', label: '湖南湘江新区（梅溪湖·洋湖·滨江）',
        text: '2015 年湘江新区升格为中部首个国家级新区，梅溪湖国际新城、洋湖生态新城、湖南金融中心与麓谷高新区全面崛起',
        why: '长沙由“五一广场单核”演进为“一江两岸、东拓西进”格局，河西梅溪湖与滨江金融中心承接大量新增就业与人口。' },
      { use: 'foresight', level: 'mid', star: true, icon: 'flag', label: '武广高铁新城提前布局',
        text: '2009 年武广高铁长沙南站通车并随后与沪昆高铁交汇成“十”字，提前把轨道修到黎托片区将大获丰厚回报',
        id: 'cs-south', at: 'cs_south_st', ym: [2009, 12], before: 2008, r: 7, region: 'wuguang', title: '武广高铁通车与长沙南站启用',
        hit: '武广高速铁路正式通车，早已铺设至黎托的{st}站让长沙南站开站即实现空铁地铁无缝接驳。',
        miss: '武广高铁长沙南站迎来全国客流，但东郊黎托尚无地铁接驳，花侯路与劳动东路排起长龙。',
        why: '2009 年 12 月武广高铁通车、2014 年沪昆高铁贯通，长沙南站成为中国最繁忙的高铁十字枢纽之一。' },
      { use: 'foresight', level: 'mid', icon: 'flag', label: '马栏山中国 V 谷提前布局',
        id: 'cs-malan', pos: ll(28.2345, 113.0355), ym: [2018, 6], before: 2016, r: 7, region: 'malanshan', title: '马栏山视频文创产业园全面起势',
        hit: '浏阳河第八道湾的马栏山视频文创园汇聚数千家影视与新媒体企业，早已通车的{st}站让年轻创意人才通勤畅通无阻。',
        miss: '马栏山“中国 V 谷”迅速集聚大批文创人才，但万家丽高架与鸭子铺片区仍缺乏地铁直达。',
        why: '依托湖南广电与浏阳河滨水区位，马栏山视频文创产业园自 2017—2018 年起迅速成长为全国数字文创高地。' },
      { use: 'tourism', icon: 'camera', label: '网红星城 · 五一、橘子洲与岳麓山',
        text: '橘子洲头、岳麓书院与爱晚亭、五一广场 IFS、太平老街、湖南省博物院与大王山欢乐雪域让长沙成为全国顶流夜经济与文旅名城',
        why: '2018 年长沙 IFS 开业与新消费热潮叠加，节假日五一广场与橘子洲地铁客流强度常年位居全国前列。' },
      { use: 'corridors', icon: 'train', label: '米字高铁十字与长株潭融城',
        text: '京广高铁与沪昆高铁在长沙南站交汇，2016 年长株潭城际铁路通车，2023 年城际与地铁西接湘江新区、南连株洲湘潭',
        why: '武广（2009）、沪昆（2014）、渝厦（2022）高铁与长株潭城际共同构成长沙中部超级铁路枢纽。' },
      { use: 'scenic', label: '岳麓山风景名胜区与松雅湖', why: '岳麓山、橘子洲公园与松雅湖国家湿地公园为核心生态绿肺，禁止常规开发。' },
      { use: 'finance', flavor: 'cn' },
    ],
    city: '长沙', festivals: ['spring', 'lantern', 'midautumn', 'guoqing', 'csfireworks'],
    riverName: '湘江', hsrYear: 2009,
    stages: [[2008, '山水洲城无地铁'], [2014, '高铁十字与二号线跨江'], [2018, '湘江新区与磁浮通航'], [2023, '网红星城与六线成网']], stageLast: '长株潭都市圈',
    eras: [
      { id: 'cs-e1', from: 2000, name: '山水洲城无地铁', tag: '史实',
        summary: '史实：2000 年长沙城区人口逾 245 万，尚无地铁；五一广场、司门口、东塘与长沙火车站商业繁华，河西以岳麓大学城为主，湘江大桥早高峰严重拥堵。估算：人口与岗位高度集中在湘江东岸五一—火车站—东塘三角区。',
        grow: { pop: { furong: 1.0, tianxin: 1.2, kaifu: 1.35, yuhua: 1.45, yuelu: 1.65, xingsha: 1.6, wangcheng: 1.4 },
          jobs: { furong: 1.35, tianxin: 1.25, yuhua: 1.4, kaifu: 1.3, xingsha: 1.75, yuelu: 1.4 } },
        demand: { decayHW: 0.94 },
        corridors: xiangCorr(0.42).concat([{ a: 'yuhua', b: 'furong', f: 1.25 }, { a: 'xingsha', b: 'furong', f: 1.2 }]),
        goals: [{ id: 'cs-g1', type: 'connect', months: 48, reward: 36000, title: '穿橘子洲跨湘江', desc: '湘江把河西岳麓大学城与河东五一商圈隔开。穿江连接溁湾镇、橘子洲、五一广场与长沙火车站。', anchors: [sa('溁湾镇'), sa('橘子洲'), sa('五一广场'), sa('长沙火车站')].filter(Boolean) }] },
      { id: 'cs-e2', from: 2009, name: '高铁十字与跨江时代', tag: '史实',
        summary: '史实：2009 年武广高铁长沙南站通车，2011 年黄花机场 T2 航站楼启用，2014 年长沙地铁 2 号线（穿湘江与橘子洲）及沪昆高铁先后开通，2015 年湖南湘江新区获批国家级新区。估算：武广高铁新城、梅溪湖、洋湖与滨江新城开发提速。',
        grow: { pop: { furong: 0.75, meixihu: 3.4, binjiang: 2.6, wuguang: 2.8, yuelu: 2.1, yuhua: 1.7, tianxin: 1.65, xingsha: 1.9, wangcheng: 2.0 },
          jobs: { wuguang: 2.8, binjiang: 2.6, meixihu: 2.4, xingsha: 2.1, furong: 1.35, yuelu: 1.8 } },
        relocate: { pop: { furong: 0.0003 } },
        demand: { sh: 1.08, lz: 1.14, hub: 1.12, decayHW: 1.06 },
        corridors: xiangCorr(0.75).concat([{ a: 'wuguang', b: 'furong', f: 1.3 }, { a: 'meixihu', b: 'furong', f: 1.25 }]) },
      { id: 'cs-e3', from: 2016, name: '磁浮快线、V 谷与网红星城', tag: '史实',
        summary: '史实：2016 年中国首条商业运营中低速磁浮快线（解锁 lrt 制式）连通长沙南站与黄花机场，同年长株潭城际铁路通车；2018 年 452 米长沙 IFS 开业、马栏山视频文创园起势，2020 年大王山欢乐雪域开业，2022 年 6 号线直抵黄花机场。估算：星城文旅与夜经济爆发，河东河西双翼均衡扩展。',
        grow: { pop: { meixihu: 2.2, binjiang: 2.1, wuguang: 2.1, malanshan: 2.3, dawangshan: 2.6, wangcheng: 2.3, xingsha: 2.0, yuelu: 1.7, furong: 0.7 },
          jobs: { binjiang: 2.4, malanshan: 3.0, wuguang: 2.2, meixihu: 2.0, dawangshan: 2.2, furong: 1.45, xingsha: 1.9 } },
        demand: { sh: 1.12, lz: 1.24, hub: 1.16, decayHW: 1.12 },
        corridors: xiangCorr(1.0).concat([{ a: 'malanshan', b: 'furong', f: 1.25 }, { a: 'dawangshan', b: 'tianxin', f: 1.2 }]),
        goals: [{ id: 'cs-g2', type: 'connect', months: 48, reward: 42000, title: '空铁磁浮直连黄花机场', desc: '2016 年起解锁长沙磁浮快线（lrt 制式），用磁浮快线或大运量地铁把长沙火车南站、磁浮㮾梨与黄花机场 T1T2 串成空铁走廊！', anchors: [sa('长沙火车南站'), sa('磁浮㮾梨'), sa('黄花机场T1T2')].filter(Boolean) }] },
      { id: 'cs-e4', from: 2027, name: '模拟未来', tag: '模拟',
        summary: '模拟：此后的发展按模型推演，不代表真实历史。估算：长沙围绕黄花机场 T3 枢纽、长沙西站与长株潭融城带稳步扩容。',
        grow: { pop: { wangcheng: 1.7, dawangshan: 1.7, xingsha: 1.6, meixihu: 1.4 }, jobs: { malanshan: 1.6, binjiang: 1.5, wuguang: 1.5, xingsha: 1.6 } },
        demand: { lz: 1.2, hub: 1.15 }, corridors: xiangCorr(1.0) },
    ],
    bg: {
      name: '公交与长株潭城际',
      share: [[2000, 0.42], [2010, 0.36], [2020, 0.28]],
      road: [[2000, 0.24], [2012, 0.21], [2022, 0.18]],
      slow: [[2000, 1.34], [2014, 1.40], [2022, 1.28]],
      speed: [[2000, 16]], wait: [[2000, 11], [2015, 8]],
      fare: [[2000, 1], [2010, 2], [2025, 2]],
      maxShare: 0.78, waitCap: 15, lines: BG_LINES,
    },
    briefing: {
      lead: '2000 年的长沙“山水洲城”初展新姿，二百四十多万人口聚居于湘江两岸，却尚未开工第一条地铁。湘江与橘子洲隔开河东五一商圈与河西岳麓大学城；东郊二十余公里外的黄花国际机场与经开区星沙正蓄势腾飞。接下来二十余年，你要下穿湘江与橘子洲、抢在 2009 武广高铁通车前直抵长沙南站、拥抱国家级湖南湘江新区（梅溪湖与滨江金融），并在 2016 年解锁中国首条中低速磁浮快线（lrt 制式），一举连通高铁南站与黄花国际机场！',
      modes: [
        ['metro', '地铁与磁浮快线（2016 解锁）', '开局无地铁，由你从零规划；2016 年起解锁高架中低速磁浮快线（lrt 制式），高架造价低、最高 140 km/h，专为机场空铁快线打造。'],
        ['bus', '常规公交与过江大桥', '湘江一桥（橘子洲大桥）与五一大道承担主要过江客流，早晚高峰极易拥堵。'],
        ['rail', '米字高铁与长株潭城际', '2009 年武广高铁长沙南站启运、2014 年沪昆高铁交汇，2016 年长株潭城际串联南北。'],
        ['plane', '长沙黄花国际机场（图内）', '位于东翼长沙县，逐步演化 T1、2011 T2 及 2026“长沙之星”T3 航站楼与三条平行跑道。'],
      ],
    },
    airport: null,
    linkRoadYears: true,
    lockEnclaves: true,
    // 长沙黄花国际机场三条真实跑道（18R/36L、18L/36R 与 01/19，OSM 实测坐标）
    runways: [
      { a: ll(28.20620, 113.21870), b: ll(28.17737, 113.22049), from: 2000 },
      { a: ll(28.20910, 113.22241), b: ll(28.17487, 113.22454), from: 2017 },
      { a: ll(28.20136, 113.24327), b: ll(28.16738, 113.24533), from: 2025 },
    ],
    regions: [
      { id: 'csx_air', name: '长沙黄花国际机场', poly: CSX_AIR, open: null, hub: true, empty: true, lockNote: '民用机场照常运营，用地不开发', note: '中部航空枢纽，拥有 T1、2011 T2 与 2026 T3 航站楼及三条平行跑道（史实）' },
      { id: 'yuelu_mt', name: '岳麓山风景名胜区', poly: YUELU_MT, scenic: true, open: null, relief: 300, note: '千年岳麓书院与爱晚亭所在的城市名山（史实）：地面不能开发' },
      { id: 'orange_isle', name: '橘子洲风景区', poly: ORANGE_ISLE, park: true, open: 2000, plan: 'expo', note: '湘江江心狭长沙洲公园，保留生态景观并可设景观点车站（史实）' },
      { id: 'meixihu', name: '梅溪湖国际新城', poly: MEIXIHU, open: 2009, plan: 'newtown', note: '扎哈设计国际文化艺术中心所在的湘江新区水岸新城（史实）' },
      { id: 'binjiang', name: '滨江新城（湖南金融中心）', poly: BINJIANG_CBD, open: 2008, plan: 'cbd', note: '湘江西岸现代化摩天金融与滨江商办核心（史实）' },
      { id: 'wuguang', name: '高铁武广新城', poly: WUGUANG_NC, open: 2008, plan: 'cbd', note: '依托长沙南站高铁十字枢纽兴起的东部商务会展新城（史实）' },
      { id: 'malanshan', name: '马栏山视频文创产业园', poly: MALANSHAN, open: 2016, plan: 'cbd', note: '浏阳河畔“中国 V 谷”影视与数字文创高地（史实）' },
      { id: 'dawangshan', name: '大王山旅游度假区', poly: DAWANGSHAN, open: 2015, plan: 'expo', note: '由废弃矿坑华丽转型的湘江欢乐城、冰雪世界与华谊电影小镇（史实）' },
      // 按 OSM admin_level 6 行政区划分
      { id: 'furong', name: '芙蓉区（五一广场与火车站）', district: ['芙蓉区'], open: 2000, plan: 'cbd', note: '五一广场 IFS、袁家岭、长沙火车站与万家丽商业心脏（史实）' },
      { id: 'tianxin', name: '天心区（南门口与省府新城）', district: ['天心区'], open: 2000, plan: 'mix', note: '太平老街、坡子街、天心阁、贺龙体育场与湖南省政府片区（史实）' },
      { id: 'kaifu', name: '开福区（北辰三角洲与开福北）', district: ['开福区'], open: 2000, plan: 'mix', note: '湖南省博物院、烈士公园、湘雅医院与湘江浏阳河交汇北辰三角洲（史实）' },
      { id: 'yuhua', name: '雨花区（东塘·红星·圭塘）', district: ['雨花区'], open: 2000, plan: 'mix', note: '东塘、侯家塘、高桥大市场与红星德思勤密集商住区（史实）' },
      { id: 'yuelu', name: '岳麓区（湘江新区·大学城·麓谷）', district: ['岳麓区', '湘江新区'], open: 2000, plan: 'mix', note: '中南大学、湖南大学、湖南师大、溁湾镇、洋湖与麓谷高新区（史实）' },
      { id: 'xingsha', name: '长沙县（星沙经开区与松雅湖）', district: ['长沙县'], open: 2002, plan: 'resind', note: '工程机械之都（三一重工、山河智能）、星沙新城与临空经济区（史实）' },
      { id: 'wangcheng', name: '望城区（月亮岛与高铁西城）', district: ['望城区'], open: 2008, plan: 'newtown', note: '月亮岛文旅体育岛、滨水新城与长沙西站门户（史实）' },
    ],
    defaultRegion: { id: 'outer', name: '长株潭融城近郊', open: 2012, plan: 'res', sim: true },
    plans: CM.DATA.plans,
    // 2000 年人口与就业中心（估算，地图范围约 255 万人）
    centers: [
      at(28.1956, 112.9765, { pop: 28000, jobs: 112000, r: 1.1 }),  // 五一广场·黄兴步行街
      at(28.1943, 113.0124, { pop: 26000, jobs: 74000, r: 1.1 }),   // 长沙火车站·袁家岭
      at(28.1770, 112.9900, { pop: 26000, jobs: 62000, r: 1.2 }),   // 东塘·侯家塘·窑岭
      at(28.2140, 112.9890, { pop: 22000, jobs: 42000, r: 1.2 }),   // 湘雅·烈士公园·开福寺
      at(28.1880, 112.9480, { pop: 22000, jobs: 36000, r: 1.3 }),   // 溁湾镇·湖南大学·师大
      at(28.1650, 112.9360, { pop: 18000, jobs: 24000, r: 1.2 }),   // 中南大学·阜埠河
      at(28.1910, 113.0300, { pop: 20000, jobs: 38000, r: 1.3 }),   // 万家丽·高桥大市场
      at(28.1320, 113.0050, { pop: 16000, jobs: 22000, r: 1.4 }),   // 井湾子·红星·铁道学院
      at(28.1130, 112.9850, { pop: 12000, jobs: 18000, r: 1.3 }),   // 省政府·友谊路
      at(28.2340, 113.0050, { pop: 15000, jobs: 18000, r: 1.3 }),   // 四方坪·月湖
      at(28.2450, 113.0820, { pop: 14000, jobs: 46000, r: 1.6 }),   // 星沙经开区
      at(28.2150, 112.9120, { pop: 14000, jobs: 28000, r: 1.4 }),   // 望城坡·麓谷高新区
      at(28.2350, 112.9560, { pop: 10000, jobs: 16000, r: 1.2 }),   // 观沙岭·滨江
      at(28.1490, 113.0600, { pop: 8000, jobs: 14000, r: 1.3 }),    // 黎托·武广片区
    ],
    rural: { pop: 240, jobs: 55 },
    roadYears: {
      '京港澳高速': 2000, '长沙绕城高速': 2004, '机场高速': 2000, '西二环': 2003, '南二环': 2003, '东二环': 2003,
      '猴子石大桥': 2000, '长株高速': 2010, '万家丽路高架': 2015, '湘府路高架': 2019, '福元大桥西': 2012,
    },
    bridgeYears: { '猴子石大桥': 2000, '湘府路大桥': 2013 }, bridgeDefaultYear: 2000,
    railYears: { '京广高速线': 2009, '沪昆高速线': 2014, '长株城际线': 2016, '渝厦高速线': 2022 },
    simRoads: [],
    landmarks: [
      Object.assign(at(28.1945, 112.9768), { id: 'cs_ifs', name: '长沙国金中心（IFS）', w: 96, d: 96, year: 2018, kind: 'skyscraper', h: 452 }),
      Object.assign(at(28.1745, 112.9612), { id: 'cs_orange', name: '橘子洲头雕塑广场', w: 180, d: 120, year: 2009, kind: 'garden', shore: true }),
      Object.assign(at(28.1815, 112.9385), { id: 'cs_yuelu_ac', name: '岳麓书院与爱晚亭', w: 190, d: 150, year: 2000, kind: 'temple' }),
      Object.assign(at(28.1828, 112.9825), { id: 'cs_tianxin', name: '天心阁古城楼', w: 120, d: 100, year: 2000, kind: 'temple' }),
      Object.assign(at(28.2116, 112.9935), { id: 'cs_museum', name: '湖南博物院（马王堆）', w: 180, d: 140, year: 2000, kind: 'hall' }),
      Object.assign(at(28.1943, 113.0124), { id: 'cs_main_st', name: '长沙火车站（火炬钟楼）', w: 190, d: 100, year: 2000, kind: 'hall' }),
      Object.assign(at(28.1498, 113.0598), { id: 'cs_south_st', name: '长沙南站（高铁枢纽）', w: 280, d: 150, year: 2009, kind: 'hall' }),
      Object.assign(at(28.2660, 112.8205), { id: 'cs_west_st', name: '长沙西站', w: 240, d: 130, year: 2025, kind: 'hall' }),
      Object.assign(at(28.1982, 112.8998), { id: 'cs_meixi_art', name: '梅溪湖国际文化艺术中心', w: 210, d: 140, year: 2017, kind: 'opera', shore: true }),
      Object.assign(at(28.2345, 112.9760), { id: 'cs_beichen', name: '长沙滨江文化园（三馆一厅）', w: 220, d: 130, year: 2015, kind: 'opera', shore: true }),
      Object.assign(at(28.1803, 112.9850), { id: 'cs_helong', name: '贺龙体育中心', w: 260, d: 240, year: 2003, kind: 'stadium' }),
      Object.assign(at(28.1805, 112.9465), { id: 'cs_hnu', name: '湖南大学', w: 260, d: 200, year: 2000, kind: 'campus' }),
      Object.assign(at(28.1635, 112.9350), { id: 'cs_csu', name: '中南大学', w: 280, d: 220, year: 2000, kind: 'campus' }),
      Object.assign(at(28.0915, 112.9120), { id: 'cs_snowworld', name: '湘江欢乐城（大王山冰雪世界）', w: 240, d: 180, year: 2020, kind: 'expo' }),
    ],
    facilities: [
      // 图内黄花国际机场
      { id: 'cs_csx', n: '长沙黄花国际机场', t: 'air', at: ll(28.1920, 113.2155), rw: [ll(28.20620, 113.21870), ll(28.17737, 113.22049)], y0: 2000,
        pax: [[2000, 0.7], [2006, 1.8], [2011, 3.6], [2015, 5.0], [2019, 7.2], [2020.3, 3.2], [2024, 8.2], [2035, 10.5]], note: '中部重要国际航空枢纽，2011 年启用 T2 航站楼，2016 年接入磁浮快线，2026 年投运 T3“长沙之星”。' },
      // 高铁与普速铁路枢纽
      { id: 'cs_south_f', n: '长沙南站（高铁十字总站）', t: 'rail', lm: 'cs_south_st', y0: [2009, 12], pax: [[2009.95, 3.2], [2014, 6.2], [2019, 9.2], [2025, 10.8]] },
      { id: 'cs_main_f', n: '长沙站', t: 'rail', lm: 'cs_main_st', pax: [[2000, 3.8], [2010, 4.4], [2020, 4.2]] },
      { id: 'cs_west_f', n: '长沙西站', t: 'rail', lm: 'cs_west_st', y0: [2025, 6], pax: [[2025.5, 2.8], [2035, 5.2]] },
      // 顶流商圈、金融、文旅、高校、医院与场馆
      { id: 'cs_wuyi_s', n: '五一广场与长沙 IFS 商圈', t: 'shop', lm: 'cs_ifs', y0: 2000, tour: true, w: [[2000, 0.068], [2012, 0.082], [2018, 0.105]] },
      { id: 'cs_dongtang_s', n: '东塘与侯家塘商圈', t: 'shop', at: stAt('侯家塘', 28.1772, 112.9765), w: 0.056 },
      { id: 'cs_wanjiali_s', n: '万家丽国际 Mall', t: 'shop', at: stAt('万家丽广场', 28.1948, 113.0248), y0: 2015, w: 0.048 },
      { id: 'cs_binjiang_cbd', n: '湖南金融中心（滨江新城）', t: 'cbd', at: stAt('茶子山', 28.2455, 112.9538), y0: 2014, w: [[2014, 0.032], [2022, 0.064]] },
      { id: 'cs_malanshan_f', n: '马栏山视频文创园', t: 'cbd', at: stAt('马栏山', 28.2348, 113.0350), y0: 2018, w: [[2018, 0.028], [2024, 0.054]] },
      { id: 'cs_orange_f', n: '橘子洲风景区', t: 'scenic', lm: 'cs_orange', y0: 2000, tour: true, w: [[2000, 0.034], [2014, 0.058], [2022, 0.078]] },
      { id: 'cs_yuelu_f', n: '岳麓山与岳麓书院', t: 'scenic', lm: 'cs_yuelu_ac', tour: true, w: [[2000, 0.036], [2018, 0.062]] },
      { id: 'cs_museum_f', n: '湖南博物院', t: 'scenic', lm: 'cs_museum', tour: true, w: 0.042 },
      { id: 'cs_meixi_f', n: '梅溪湖国际文化艺术中心', t: 'venue', lm: 'cs_meixi_art', y0: 2017, tour: true, w: 0.036 },
      { id: 'cs_snow_f', n: '大王山湘江欢乐城', t: 'scenic', lm: 'cs_snowworld', y0: 2020, tour: true, w: 0.038 },
      { id: 'cs_helong_f', n: '贺龙体育中心', t: 'stadium', lm: 'cs_helong', y0: 2003, w: 0.028 },
      { id: 'cs_hnu_f', n: '湖南大学与湖南师大', t: 'uni', lm: 'cs_hnu', w: 0.052 },
      { id: 'cs_csu_f', n: '中南大学', t: 'uni', lm: 'cs_csu', w: 0.048 },
      { id: 'cs_xiangya1', n: '中南大学湘雅医院', t: 'hosp', at: stAt('湘雅医院', 28.2169, 112.9823), w: 0.056 },
      { id: 'cs_xiangya2', n: '中南大学湘雅二医院', t: 'hosp', at: stAt('窑岭湘雅二医院', 28.1892, 112.9907), w: 0.050 },
    ],
    districtLabels: [],
    tourism: [[2000, 0.75], [2009, 1.15], [2015, 1.55], [2018, 2.15], [2020.2, 0.7], [2023, 2.85], [2035, 3.1]],
    events: [
      { y: 2000, m: 1, tag: '史实', title: '2000 年的长沙', desc: '山水洲城尚无地铁，过湘江全靠橘子洲大桥与银盆岭大桥，五一广场与岳麓大学城间通勤日益拥挤。' },
      { y: 2003, m: 10, tag: '史实', title: '第五届全国城运会与贺龙体育场落成', desc: '长沙主办第五届全国城市运动会，贺龙体育中心全面启用。', fx: { demand: { lz: 1.12, months: 1 } } },
      { y: 2009, m: 12, tag: '史实', title: '武广高铁通车 · 长沙南站启用', desc: '中国首条长距离时速 350 公里高铁开通，长沙至广州缩至两小时半，武广新城全面起飞。', fx: { grow: { region: 'wuguang', jobs: 1.8, years: 8 } } },
      { y: 2011, m: 7, tag: '史实', title: '黄花国际机场 T2 航站楼启用', desc: '中部航空枢纽步入双航站楼时代，机场客流迅速跨越千万级大关。' },
      { y: 2014, m: 4, tag: '史实', title: '史实背景：2 号线穿橘子洲通车与沪昆高铁成十字', desc: '长沙首条地铁 2 号线下穿湘江与橘子洲，同年沪昆高铁接入长沙南站；本局线网由你从零规划。' },
      { y: 2015, m: 4, tag: '史实', title: '湖南湘江新区获批国家级新区', desc: '中部首个国家级新区挂牌，梅溪湖、滨江金融与洋湖新城加速人口与产业集聚。', fx: { grow: { region: ['meixihu', 'binjiang', 'yuelu'], pop: 1.6, jobs: 1.7, years: 8 } } },
      { y: 2016, m: 5, tag: '史实', title: '长沙磁浮快线通车 · 磁浮制式解锁', desc: '中国首条完全自主知识产权的商业运营中低速磁浮快线开通！现在起解锁磁浮快线（lrt 制式），适合直连高铁南站与黄花机场。', task: { id: 'cs-e1', type: 'facShare', fac: 'cs_csx', target: 0.22, months: 48, rewardMonths: 1, title: '空铁联运：直抵黄花机场', desc: '黄花国际机场客流节节攀升，用磁浮快线或地铁让进出机场的旅客里有 22% 乘坐你的轨道交通。' } },
      { y: 2018, m: 5, tag: '史实', title: '452 米长沙 IFS 开业 · 网红星城破圈', desc: '湖南第一高楼长沙国金中心盛大开业，马栏山“中国 V 谷”同期挂牌，五一商圈跃居全国顶流。', fx: { demand: { sh: 1.15, lz: 1.25, months: 6 } } },
      { y: 2020, m: 1, tag: '史实', title: '新冠疫情', desc: '疫情初期客流短暂下行，随后长沙迅速复工复产并迎来文旅消费爆发。', fx: { demand: { hw: 0.72, sc: 0.45, sh: 0.65, lz: 0.40, hub: 0.35, months: 2, fade: 1 } } },
      { y: 2023, m: 6, tag: '史实', title: '长株潭城际西环线直通大王山与湘潭', desc: '长沙轨网南跨大王山迈入长株潭轨道一体化时代。' },
      { y: 2026, m: 10, tag: '史实', title: '黄花国际机场 T3“长沙之星”启用', desc: '造型如星芒绽放的 T3 航站楼与第三跑道投运，综合交通中心实现空铁磁浮地铁四网合一。' },
      { y: 2027, m: 1, tag: '模拟', title: '进入模拟发展阶段', desc: '此后人口、道路与片区变化按模拟规则推演，不代表真实历史。' },
    ],
    histTasks: [
      { id: 'cs1', appear: [2000, 6], deadline: [2010, 12], type: 'connect', reward: 48000, title: '第一条线：跨湘江贯东西', desc: '打通溁湾镇、橘子洲、五一广场与长沙火车站的东西大动脉，终结湘江大桥独木桥困境。', anchors: [sa('溁湾镇'), sa('橘子洲'), sa('五一广场'), sa('长沙火车站')] },
      { id: 'cs2', appear: [2005, 1], deadline: [2014, 12], type: 'connect', reward: 52000, title: '东延武广高铁长沙南站', desc: '2009 年武广高铁通车在即，把长沙火车站、万家丽广场、长沙火车南站与光达连入轨网。', anchors: [sa('长沙火车站'), sa('万家丽广场'), sa('长沙火车南站'), sa('光达')] },
      { id: 'cs3', appear: [2007, 1], deadline: [2016, 12], type: 'connect', reward: 50000, title: '南北中轴：开福北到尚双塘', desc: '沿芙蓉路与黄兴路贯通河东老城南北。连接开福区政府、北辰三角洲、五一广场、侯家塘、省政府与尚双塘。', anchors: [sa('开福区政府'), sa('五一广场'), sa('侯家塘'), sa('省政府'), sa('尚双塘')] },
      { id: 'cs4', appear: [2009, 1], deadline: [2017, 12], type: 'connect', reward: 48000, title: '西进梅溪湖国际新城', desc: '沿湘江新区核心东西轴把望城坡、梅溪湖东、文化艺术中心与梅溪湖西接入主网。', anchors: [sa('溁湾镇'), sa('望城坡'), sa('文化艺术中心'), sa('梅溪湖西')] },
      { id: 'cs5', appear: [2011, 1], deadline: [2019, 12], type: 'connect', reward: 52000, title: '岳麓大学城与滨江金融轴', desc: '串联河西望城月亮岛、滨江金融中心、岳麓山大学城与城南高铁枢纽。连接月亮岛西、观沙岭、湖南大学、阜埠河与长沙火车南站。', anchors: [sa('月亮岛西'), sa('观沙岭'), sa('湖南大学'), sa('阜埠河'), sa('长沙火车南站')] },
      { id: 'cs6', appear: [2012, 1], deadline: [2020, 12], type: 'coverage', target: 0.30, reward: 56000, title: '覆盖星城三成人口', desc: '步行 15 分钟可达地铁或磁浮车站的人口不低于全图人口的 30%。' },
      { id: 'cs7', appear: [2014, 1], deadline: [2021, 12], type: 'connect', reward: 52000, title: '洋湖新城直通星沙经开区', desc: '打通西南洋湖湿地与东北星沙松雅湖的对角骨干。连接洋湖新城、侯家塘、长沙火车站、星沙与广生。', anchors: [sa('洋湖新城'), sa('侯家塘'), sa('长沙火车站'), sa('星沙'), sa('广生')] },
      { id: 'cs8', appear: [2015, 6], deadline: [2022, 12], type: 'connect', reward: 58000, title: '磁浮快线联结黄花机场', desc: '2016 年解锁磁浮快线（lrt 制式）！用磁浮或地铁连接长沙火车南站、磁浮㮾梨与黄花机场 T1T2。', anchors: [sa('长沙火车南站'), sa('磁浮㮾梨'), sa('黄花机场T1T2')] },
      { id: 'cs9', appear: [2016, 1], deadline: [2023, 12], type: 'connect', reward: 52000, title: '万家丽东轴：马栏山到雨花', desc: '贯通万家丽走廊串联马栏山视频文创园、万家丽广场、圭塘与毛竹塘。', anchors: [sa('马栏山'), sa('万家丽广场'), sa('圭塘'), sa('毛竹塘')] },
      { id: 'cs10', appear: [2018, 1], deadline: [2025, 12], type: 'connect', reward: 60000, title: '穿城大动脉：麓谷直抵黄花机场', desc: '打通贯穿东西的机场干线，串联麓谷高新区、湘雅医院、人民东路与黄花机场 T1T2。', anchors: [sa('麓谷公园'), sa('湘雅医院'), sa('人民东路'), sa('黄花机场T1T2')] },
      { id: 'cs11', appear: [2019, 1], deadline: [2026, 12], type: 'connect', reward: 56000, title: '大王山融城与高铁西站', desc: '向南接通大王山欢乐雪域，向西把新建长沙火车西站接入星城大轨网。连接洋湖湿地、大王山、欢乐雪域与长沙火车西站。', anchors: [sa('洋湖湿地'), sa('大王山'), sa('欢乐雪域'), sa('长沙火车西站')] },
    ].map(function (t) { if (t.anchors) t.anchors = t.anchors.filter(Boolean); return t; }),
    dynTasks: [
      { id: 'csd1', from: [2010, 1], to: [2022, 12], type: 'connect', months: 36, reward: 38000, title: '中南大学与洋湖生态城', desc: '河西高校与洋湖湿地住区快速增长，连接中南大学、阳光与洋湖湿地。', anchors: [sa('中南大学'), sa('阳光'), sa('洋湖湿地')] },
      { id: 'csd2', from: [2015, 1], to: [2025, 12], type: 'connect', months: 36, reward: 40000, title: '月湖、广电与松雅湖', desc: '马栏山文创园、广电中心与星沙松雅湖互动频密，连接马栏山、月湖公园北与松雅湖(南)。', anchors: [sa('马栏山'), sa('月湖公园北'), sa('松雅湖(南)')] },
      { id: 'csd3', from: [2018, 1], to: [2026, 12], type: 'connect', months: 36, reward: 42000, title: '农大农科院与东湖', desc: '隆平水稻博物馆与湖南农大片区通勤迫切，连接隆平水稻博物馆、农科院农大与东湖。', anchors: [sa('隆平水稻博物馆'), sa('农科院农大'), sa('东湖')] },
    ].map(function (t) { t.anchors = t.anchors.filter(Boolean); return t; }),
    taskNote: '历史主题任务参考长沙 2000 年起的发展历程（穿橘子洲跨湘江、武广高铁南站、芙蓉南北中轴、梅溪湖与滨江新区、2016 磁浮快线、马栏山 V 谷、6 号线直抵机场与大王山融城），不要求复刻真实线位。',
    scenarios: [
      { id: 'cs-sc1', theme: '长沙：山水洲城', title: '下穿橘子洲跨湘江', type: 'budgetConnect', from: [2004, 1], to: [2018, 12], months: 60, rewardMonths: 3, budgetX: 1.65,
        anchors: [['溁湾镇', 3], ['橘子洲', 3], ['五一广场', 3], ['长沙火车站', 3]],
        desc: '宽阔的湘江与江心橘子洲把河西大学城与五一广场隔成两半。用有限预算修通穿江骨干并设橘子洲观光站，直连溁湾镇、五一广场与长沙火车站。',
        tips: ['穿江段尽量与湘江垂直以缩短水下隧道长度', '五一广场与长沙火车站适合预设大型换乘站', '橘子洲站将成为节假日全城客流最爆棚的文旅地标'] },
      { id: 'cs-sc2', theme: '长沙：自主磁浮', title: '空铁磁浮直通黄花机场', type: 'budgetConnect', from: [2016, 1], to: [2026, 12], months: 60, rewardMonths: 3, budgetX: 1.65,
        anchors: [['长沙火车南站', 3], ['磁浮㮾梨', 3], ['黄花机场T1T2', 3]],
        desc: '黄花机场距离长沙南站近 19 公里且隔着浏阳河。善用 2016 年解锁的高架磁浮快线（lrt 制式），在预算内高效连通空铁双枢纽。',
        tips: ['切换磁浮快线（lrt）制式建高架线，造价远低于长距离地下地铁且最高时速可达 140 km/h', '沿机场高速走廊直行并跨过浏阳河，中途在㮾梨设站兼顾临空客流', '南站端与地铁干线无缝换乘可大幅拉升机场轨道分担率'] },
    ],
    dataNote: [
      ['真实地理', 'hist', '湘江、橘子洲、浏阳河与捞刀河水系、岳麓山林地、道路、高铁与长株潭城际铁路、7 个行政区界与 160 座地铁/磁浮站名来自 OpenStreetMap（© OpenStreetMap 贡献者，ODbL 1.0），按 250 m 网格投影。'],
      ['史实参考', 'hist', '2009 武广高铁长沙南站、2011 黄花机场 T2、2014 2 号线跨湘江与沪昆高铁、2015 国家级湖南湘江新区、2016 长沙磁浮快线与长株潭城际、2018 长沙 IFS 与马栏山 V 谷、2020 大王山与 2026 黄花机场 T3。'],
      ['估算', 'est', '2000 年人口与就业分布、人口增长曲线、机场与高铁站客流、造价、拨款、票价与人民币经营参数。'],
      ['模拟', 'sim', '2026 年之后的发展、居民出行选择、道路拥堵、客流与财政结果。真实的长沙地铁与磁浮快线不会自动出现。'],
      ['', '', '本图为非商业社区扩展地图，模拟结果不得作为真实长沙交通规划预测。'],
    ],
    // 线路配色参考长沙地铁（1 红、2 蓝、3 绿、4 紫、5 黄、6 深蓝、磁浮橙红）
    lineColorsNice: ['#da291c', '#00a0e9', '#6ab023', '#8b5ea2', '#f7b500', '#005bac', '#f06a00', '#00a651', '#e6186c', '#00acc1'],
  };

  data.places = (G.places || []).map(function (p) { return [p[0], p[1], p[2], p[3]]; });
  for (const lm of data.landmarks) lm.real = true;

  (CM.MAP_LIST = CM.MAP_LIST || []).push({
    id: 'cs', name: '长沙', title: '长沙 · 2000', sub: '真实地理 · 2000 年起 · 人民币 · 湘江穿洲与磁浮快线 · 社区扩展',
    desc: '从 2000 年尚无地铁的“山水洲城”长沙开始：下穿湘江与橘子洲连起岳麓大学城与五一商圈，抢先布局 2009 武广高铁南站与湖南湘江新区，2016 年起解锁中国首条自主商业磁浮快线直抵图内黄花国际机场！',
    facts: [['范围', '43 km × 31 km'], ['起始', '2000 年'], ['人口', '约 255 万'], ['货币', '人民币（元）'], ['制式', '地铁 + 磁浮快线（2016）'], ['模式', '经营挑战 / 自由建造']],
    modes: ['challenge', 'free'], kind: 'real', mapVersion: 1,
    region: '中国内地', tagline: '山水洲城穿橘子洲，高铁十字与自主磁浮连黄花机场', difficulty: 3, tags: ['无地铁开局', '越江', '地铁与磁浮', '图内机场', '社区扩展'],
    intro: '2000 年的长沙“山水洲城”尚无地铁，湘江与狭长的橘子洲横亘在五一商圈与岳麓大学城之间。未来二十余年，2009 年武广高铁长沙南站落子黎托、2014 年沪昆高铁交汇成十字、2015 年中部首个国家级新区湖南湘江新区在河西强势崛起、2018 年 452 米 IFS 与马栏山“中国 V 谷”引爆全网文旅人潮；2016 年起更可解锁中国首条自主商业磁浮快线（lrt 制式），以高架低造价与 140 km/h 极速连通长沙南站与图内黄花国际机场。',
    features: [
      ['bridge', '山水洲城与跨湘江穿橘子洲', '真实还原湘江、橘子洲、浏阳河与岳麓山，平衡跨江隧道高造价与两岸爆发客流'],
      ['train', '地铁 + 自主磁浮快线（2016 解锁）', '2016 年起解锁中低速磁浮快线（lrt 制式），高架造价低、最高 140 km/h，直连高铁南站与黄花机场'],
      ['building', '湘江新区、武广高铁与马栏山 V 谷', '梅溪湖、滨江金融中心、高铁武广新城、马栏山与大王山接力腾飞'],
      ['plane', '黄花国际机场三跑道与 T1/T2/T3', '图内完整还原黄花机场三跑道与 2026“长沙之星”T3 航站楼演化'],
    ],
    highlights: [[2003, '贺龙体育中心与全国城运会'], [2009, '武广高铁长沙南站启用'], [2011, '黄花机场 T2 航站楼启用'], [2015, '国家级湖南湘江新区获批'], [2016, '中国首条自主磁浮快线解锁'], [2018, '452 m IFS 开业 · 马栏山 V 谷'], [2026, '黄花机场 T3“长沙之星”投运']],
    geo: G, data: data,
    econ: { devOffset: -2, money: 1 },
    cfg: {
      W: 172, H: 124, ZONE: 4, START: { y: 2000, m: 1, d: 1, minute: 360 },
      systems: {
        list: ['metro', 'lrt'], def: 'metro',
        metro: { name: '地铁', short: '地铁', tip: '全立交、大运量干线地铁：跨湘江与中心城区主力，造价高、运力大' },
        lrt: { name: '磁浮快线', short: '磁浮', tip: '长沙中低速磁浮快线式样：高架无轮轨摩擦、噪声低、爬坡与过弯能力强，最高 140 km/h，高架轨道约为地铁高架六成五、车站约五成，专为高铁南站至黄花机场及临空快线打造', from: 2016, types: ['elevated', 'underground'], carsBySize: { S: 3, M: 3, L: 5, XL: 5 }, carCap: 185, vmaxK: 1, dwell: 24, maxKmh: 140, track: { elevated: 0.65, underground: 0.92 }, station: { elevated: 0.50, underground: 0.85 }, stationOps: 0.58, minRK: 0.35 },
      },
      growth: Object.assign({}, CM.CFG.growth, {
        popCurve: [[2000, 2.55e6], [2005, 3.15e6], [2010, 3.95e6], [2015, 4.95e6], [2020, 6.15e6], [2025, 6.75e6], [2035, 7.35e6], [2050, 7.65e6], [2300, 7.80e6]],
        histEnd: 2026,
        jobsRatio: [[2000, 0.52], [2010, 0.55], [2020, 0.575], [2040, 0.58]],
      }),
      money: { code: 'CNY', unit: '元', wan: '万元', yi: '亿元', sym: '¥' },
      econBase: 2000,
      cost: Object.assign({}, CM.CFG.cost, {
        trackPerKm: { underground: 28000, surface: 5800, elevated: 11200 },
        riverPerKm: { underground: 52000, surface: 21000, elevated: 23000 },
        hillPerKm: 11000, protectedPerKm: 6500,
        station: { underground: { S: 14200, M: 22800, L: 36000 }, elevated: { S: 7000, M: 10800, L: 16200 }, surface: { S: 4200, M: 7000, L: 10200 } },
        demolishPerCell: 34000,
      }),
      ops: Object.assign({}, CM.CFG.ops, { carKmCost: 0.0012, stationDaily: { S: 1.9, M: 3.2, L: 5.8 } }),
      fareDefault: { mode: 'flat', flat: 2 }, fareRange: { min: 0, max: 10, step: 0.1, scale: true },
      economy: Object.assign({}, CM.CFG.economy, {
        startFunds: 320000,
        grantBase: [[2000, 15500], [2005, 28000], [2010, 64000], [2014, 102000], [2018, 148000], [2020, 168000], [2025, 162000], [2035, 182000], [2050, 220000]],
        debtLimit: -220000, rewardScale: 1.15,
      }),
      macro: {
        area: '地图范围（长沙主城五区、湘江新区、望城月亮岛与长沙县星沙空港）', region: '中国内地',
        gdp0: 5400000, revRatio: [[2000, 0.115], [2010, 0.165], [2020, 0.175], [2040, 0.17]], revElastic: 1.5,
        prod: [[2000, 0.095], [2005, 0.115], [2010, 0.105], [2015, 0.082], [2020, 0.056], [2030, 0.036], [2050, 0.018], [2080, 0.012]],
        infl: 'cn', longRun: { infl: 0.02 }, histEnd: 2026, ref: 'cn',
        struct: { trade: 0.45, fin: 0.55, ind: 0.68, tour: 0.72, prop: 0.45 },
        events: [
          { id: 'wto2001', y: 2001, m: 12, scale: 0.65 },
          { id: 'sars2003', y: 2003, m: 4, scale: 0.3 },
          { id: 'gfc2008', y: 2008, m: 9, scale: 0.5 },
          { id: 'stim2008', y: 2008, m: 11, scale: 1.15, desc: '四万亿基建拉动工程机械之都长沙产销两旺，武广高铁与新城建设全面提速。' },
          { id: 'cs_xjxq2015', y: 2015, m: 4, kind: 'boom', scope: '本地', title: '湖南湘江新区获批国家级新区', desc: '政策与资本聚焦河西新区，先进制造、金融与数字文创驱动长沙跃居万亿俱乐部。', lv: [0.008, 0.012, 0.010, 0.005, 0] },
          { id: 'cnstock2015', y: 2015, m: 6, scale: 0.5 },
          { id: 'covid2020', y: 2020, m: 1, scale: 0.85 },
          { id: 'prop2021', y: 2021, m: 9, scale: 0.45, desc: '长沙长期严控房价泡沫，地产调整冲击明显小于全国均值，人口继续净流入。' },
          { id: 'cn2022', y: 2022, m: 4, scale: 0.65 },
        ],
      },
    },
    cam: { cx: 68, cy: 56, zoom: 16 },
  });
})(window.CM);
