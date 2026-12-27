'use strict';
// 温州 · 2000 场景（非商业社区扩展）。地理来自 OpenStreetMap（geo_wz.js，现代数据，含东海温州湾海岸线、瓯江、江心屿、灵昆岛与飞云江），
// 覆盖 40 km × 37 km（鹿城、瓯海、龙湾、洞头西翼灵昆岛、永嘉瓯北与温州北站、乐清柳市与瑞安主城），
// 本文件补充 2000 年起的片区开放、大罗山与瓯江/飞云江地形、滨海与瓯江口围垦演化、2009 甬台温/温福高铁温州南站、
// 2011 民间借贷风波紧缩与民营经济复苏、2015 解锁 140 km/h 市域铁路 S 线（rapid 制式）、2018 龙湾机场 T2、
// 2023 杭州亚运会温州分赛区（奥体与龙舟中心）与 2024 杭温高铁温州北站、图内龙湾国际机场（03/21 跑道与 T1/T2 3D 航站楼）、
// 历史事件、本地任务与人民币经营参数。坐标单位为格（250 m）。
(function (CM) {
  const G = CM.GEOS && CM.GEOS.wz; if (!G) return;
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

  // 温州东海围垦区（瓯江口新区浅滩围垦与龙湾经开滨海新区，近似范围）
  const reclaim = [
    { id: 'oujiangkou_r', name: '瓯江口新区浅滩围垦', year: 2012, big: true, desc: '灵昆岛东翼吹填围垦而成的瓯江口产业集聚区与海经区。',
      poly: poly([[27.9850, 120.9050], [27.9850, 120.9550], [27.9180, 120.9550], [27.9180, 120.9050]]) },
    { id: 'binhai_r', name: '温州经开滨海围垦区', year: 2008, big: true, desc: '龙湾东南沿海围垦形成的现代化滨海园区与温州湾新区。',
      poly: poly([[27.8820, 120.8400], [27.8820, 120.9200], [27.7950, 120.9200], [27.7950, 120.8400]]) },
  ];

  // 关键功能多边形
  const WNZ_AIR = poly([[27.9260, 120.8380], [27.9260, 120.8670], [27.8920, 120.8670], [27.8920, 120.8380]]);
  const DALUO_MT = poly([[27.9580, 120.7150], [27.9580, 120.7850], [27.8850, 120.7850], [27.8850, 120.7150]]);
  const SANYANG_WET = poly([[27.9820, 120.6920], [27.9820, 120.7280], [27.9480, 120.7280], [27.9480, 120.6920]]);
  const BINJIANG_CBD = poly([[28.0200, 120.6980], [28.0200, 120.7350], [27.9940, 120.7350], [27.9940, 120.6980]]);
  const TECH_CITY = poly([[27.9750, 120.7580], [27.9750, 120.8150], [27.9350, 120.8150], [27.9350, 120.7580]]);
  const OUJIANGKOU = poly([[27.9900, 120.8650], [27.9900, 120.9550], [27.9180, 120.9550], [27.9180, 120.8650]]);

  // 背景铁路：金温铁路、2009 杭深高铁（温州南—瑞安）与 2024 杭温高铁（温州北站）
  const BG_LINES = [
    { id: 'wz_r_hangshen', kind: 'rail', name: '杭深高速铁路（乐清—温州北—温州南—瑞安）', color: '#005bac', speed: 120, head: [[2009.75, 22], [2018, 16]], y0: [2009, 9],
      stops: [['乐清', ...rlAt('乐清', 28.0878, 120.8555)], ['温州北', ...rlAt('温州北', 28.0710, 120.6913)], ['温州南', ...rlAt('温州南', 27.9693, 120.5816)], ['瑞安', ...rlAt('瑞安', 27.7698, 120.5770)]] },
    { id: 'wz_r_jinwen', kind: 'rail', name: '金温铁路（温州西—温州站）', color: '#8b5a2b', speed: 70, head: [[2000, 35], [2015, 26]],
      stops: [['温州西', ...rlAt('温州西', 27.9819, 120.6237)], ['温州', ...rlAt('温州', 27.9833, 120.6810)]] },
  ];

  // 跨瓯江南北片区通勤演化
  const NORTH_OU = ['yongjia', 'yueqing'];
  const SOUTH_OU = ['lucheng', 'ouhai', 'longwan', 'binjiang_cbd', 'tech_city', 'oujiangkou', 'ruian'];
  const oujiangCorr = function (f) {
    const out = [];
    for (const a of NORTH_OU) for (const b of SOUTH_OU) out.push({ a: a, b: b, f: f });
    return out;
  };

  const data = {
    traits: [
      { use: 'mountain', star: true, icon: 'mountain', label: '大罗山与“七山二水一分田”',
        text: '大罗山雄踞温州都市区腹地，将鹿城—瓯海、茶山大学城、龙湾机场与瑞安分割在山海四周，穿山与绕山线位取舍关键',
        why: '温州素有“七山二水一分田”之称，大罗山（707 m）与吹台山矗立市区中央，轨道主轴必须沿山麓走廊或穿山隧道串联各大组团。' },
      { use: 'crossing', star: true, icon: 'bridge', label: '瓯江口、七都岛与飞云江',
        text: '北有宽阔的瓯江与灵昆岛、七都岛，南有飞云江隔开瑞安，跨江公铁两用桥与水下隧道造价高昂',
        why: '瓯江入海口宽逾数公里，S1 线与 S2 线跨瓯江（灵昆—柳市）、过飞云江连接永嘉、乐清与瑞安，是大温州都市圈轨道核心难题。' },
      { use: 'reclaim', star: true, icon: 'anchor', label: '东海围垦（瓯江口与温州湾新区）',
        text: '2008 年起龙湾滨海与瓯江口浅滩大规模围垦成陆，为受山地束缚的温州拓展出连片现代制造与海经新区',
        why: '温州人多地少，2000 年代起通过滨海园区与瓯江口灵昆浅滩围垦打造温州湾新区与海洋经济发展示范区。' },
      { use: 'austerity', level: 'light', icon: 'coin', label: '2011 民间借贷风波与金融综合改革',
        text: '2011 年民间金融风波引发阶段性紧缩，随后温州获批国家级金融综合改革试验区重整旗鼓',
        on: { y: 2011, m: 10, title: '温州民间借贷风波爆发', desc: '2011 年秋部分民营企业资金链断裂，地方商业与基建投资短期收缩；次年国家批复温州金融综合改革试验区。' }, years: 2,
        why: '2011 年底温州经历民营企业资金链风波，2012 年 3 月国务院设立温州市金融综合改革试验区，之后转向先进制造与城市基建升级。' },
      { use: 'megaEvent', level: 'light', icon: 'stadium', label: '2023 杭州亚运会温州分赛区',
        text: '2018 年起筹建温州奥体中心与全球最高标准温州龙舟运动中心，2023 年秋承办亚运足球与龙舟全部赛事',
        bid: { y: 2018, m: 6, title: '温州确定承办 2023 亚运会足球与龙舟赛事', desc: '温州奥体中心主体育场与瓯海龙舟运动中心加速建设，市域铁路 S1、S2 线加快成网迎接亚运。' },
        open: [2023, 9],
        foresight: { id: 'wz-ag23', level: 'light', at: 'wz_olympic', ym: [2023, 9], before: 2022, r: 7, region: 'longwan', title: '亚运会温州分赛区开幕',
          hit: '温州奥体中心迎来亚运会精彩足球赛，早已直达龙湾的{st}站让全市球迷顺畅观赛。',
          miss: '亚运会温州赛区揭幕，但龙湾奥体中心尚缺大运量轨道直通，瓯海大道车流严重拥堵。' },
        why: '2023 年 9 月第 19 届亚运会温州承办全部龙舟项目及足球小组赛，推动 S2 线于亚运前夕开通运营。' },
      { use: 'foresight', level: 'mid', icon: 'flag', label: '高铁温州南站与瓯海新城布局',
        id: 'wz-south', at: 'wz_south_st', ym: [2009, 9], before: 2008, r: 7, region: 'ouhai', title: '甬台温·温福高铁开通（温州南站）',
        hit: '浙南首条高速铁路通车，早已连通娄桥的{st}站让温州南站与鹿城中心无缝对接。',
        miss: '温州南站通车结束浙南无高铁历史，但车站远离鹿城老城且缺少轨道接驳，进出站道路拥堵。',
        why: '2009 年 9 月甬台温与温福铁路通车，温州南站成为浙南闽北最繁忙的高铁门户。' },
      { use: 'tourism', icon: 'camera', label: '诗画瓯越 · 江心屿、五马街与三垟湿地',
        text: '千年孤屿江心屿、五马街历史街区、三垟“城市绿肾”湿地与大罗山吸引八方游客与遍布全球的温商返乡',
        why: '温州是山水诗发祥地，春节与清明大量海内外温商返乡令龙湾机场、温州南站与温州北站客流屡创新高。' },
      { use: 'corridors', icon: 'train', label: '杭深与杭温双高铁门户',
        text: '2009 年杭深高铁通达温州南站，2024 年杭温高铁开通并在永嘉新建温州北站，温州至杭州缩至 1 小时',
        why: '2024 年 9 月杭温高铁开通，温州北站取代老永嘉站成为跨瓯江新高铁门户。' },
      { use: 'scenic', label: '大罗山与三垟城市湿地', why: '大罗山省级风景区与三垟城市湿地公园严格限制高强度开发。' },
      { use: 'finance', flavor: 'cn' },
    ],
    city: '温州', festivals: ['spring', 'lantern', 'midautumn', 'guoqing', 'wzlanjiefu'],
    riverName: '瓯江', seaName: '东海与温州湾', hsrYear: 2009,
    stages: [[2008, '民营商都与老城拥堵'], [2015, '高铁进温与围垦造城'], [2020, '市域铁路 S1 首开先河'], [2024, '亚运盛会、S2 与杭温高铁']], stageLast: '浙南大都市区',
    eras: [
      { id: 'wz-e1', from: 2000, name: '民营商都与老城拥堵', tag: '史实',
        summary: '史实：2000 年大温州都市圈范围已逾 265 万人，民营经济与鞋服低压电器享誉全国，但全市尚无轨道交通；老城集中在鹿城五马街、人民路与温州老火车站，北跨瓯江去瓯北、南下瑞安高度依赖渡轮与国道。估算：私家车保有量增速居全国前列，鹿城窄街早晚高峰拥堵严重。',
        grow: { pop: { lucheng: 0.9, ouhai: 1.5, longwan: 1.55, yongjia: 1.5, ruian: 1.55, yueqing: 1.5, binjiang_cbd: 1.4 },
          jobs: { lucheng: 1.25, ouhai: 1.45, longwan: 1.55, ruian: 1.5, yueqing: 1.65, yongjia: 1.4 } },
        demand: { decayHW: 0.94 },
        corridors: oujiangCorr(0.35).concat([{ a: 'ouhai', b: 'lucheng', f: 1.25 }, { a: 'longwan', b: 'lucheng', f: 1.2 }]),
        goals: [{ id: 'wz-g1', type: 'connect', months: 48, reward: 36000, title: '贯通老城到高铁门户', desc: '2009 年温州南站通车后，需把动车南站、五马街老城、温州站与惠民路串成东西核心走廊。连接动车南站、五马街老城、温州站与惠民路。', anchors: [sa('动车南站'), anchor('五马街老城', 28.0155, 120.6560, 4), sa('温州'), sa('惠民路')].filter(Boolean) }] },
      { id: 'wz-e2', from: 2009, name: '高铁进温与围垦东拓', tag: '史实',
        summary: '史实：2009 年甬台温与温福高铁通车（温州南站启用），2011 年经历民间借贷风波后于 2012 年启动国家金改试验区，龙湾滨海与瓯江口灵昆浅滩相继围垦成陆，2015 年起解锁 140 km/h 市域铁路 S 线（rapid 制式）。估算：城市沿瓯海大道向东直抵龙湾机场与浙南科技城。',
        grow: { pop: { lucheng: 0.75, binjiang_cbd: 2.3, ouhai: 2.0, tech_city: 2.6, longwan: 2.1, oujiangkou: 2.5, yongjia: 1.8, ruian: 1.65, yueqing: 1.75 },
          jobs: { binjiang_cbd: 2.6, tech_city: 2.8, ouhai: 1.9, longwan: 2.0, oujiangkou: 2.2, lucheng: 1.15 } },
        relocate: { pop: { lucheng: 0.0003 } },
        demand: { sh: 1.06, lz: 1.10, hub: 1.12, decayHW: 1.06 },
        corridors: oujiangCorr(0.65).concat([{ a: 'longwan', b: 'lucheng', f: 1.3 }, { a: 'tech_city', b: 'binjiang_cbd', f: 1.25 }]) },
      { id: 'wz-e3', from: 2018, name: '市域快轨、亚运与杭温高铁', tag: '史实',
        summary: '史实：2018 年龙湾机场 T2 启用，2019 年中国首条制式创新市域铁路 S1 线通车串联温州南站、主城、机场与瓯江口；2023 年 S2 线跨瓯江、飞云江通车并圆满承办亚运会足球与龙舟赛；2024 年杭温高铁开通、温州北站投用。估算：乐清柳市、永嘉三江、龙湾温州湾与瑞安迈入半小时市域轨交圈。',
        grow: { pop: { binjiang_cbd: 2.0, tech_city: 2.3, oujiangkou: 2.8, longwan: 1.9, ouhai: 1.7, yongjia: 2.1, ruian: 1.75, yueqing: 1.85, lucheng: 0.75 },
          jobs: { binjiang_cbd: 2.2, tech_city: 2.5, oujiangkou: 2.6, longwan: 2.1, yongjia: 1.9, ruian: 1.65 } },
        demand: { sh: 1.10, lz: 1.16, hub: 1.18, decayHW: 1.14 },
        corridors: oujiangCorr(1.0).concat([{ a: 'ruian', b: 'longwan', f: 1.25 }, { a: 'oujiangkou', b: 'binjiang_cbd', f: 1.25 }]),
        goals: [{ id: 'wz-g2', type: 'connect', months: 48, reward: 44000, title: 'S 线跨江连机场与瓯江口', desc: '善用 2015 年起解锁的 140 km/h 市域快轨（rapid 制式），连接动车南站、奥体中心、机场与灵昆瓯江口！', anchors: [sa('动车南站'), sa('奥体中心'), sa('机场'), sa('瓯江口')].filter(Boolean) }] },
      { id: 'wz-e4', from: 2027, name: '模拟未来', tag: '模拟',
        summary: '模拟：此后的发展按模型推演，不代表真实历史。估算：大温州都市区持续依托市域快轨与中心城区 M 线网融合鹿城、龙湾、永嘉、乐清与瑞安。',
        grow: { pop: { oujiangkou: 1.8, tech_city: 1.6, yongjia: 1.6, ruian: 1.5 }, jobs: { oujiangkou: 1.9, tech_city: 1.7, binjiang_cbd: 1.4 } },
        demand: { lz: 1.15, hub: 1.15 }, corridors: oujiangCorr(1.0) },
    ],
    bgViz: {
      ferries: [
        { name: '安澜亭—瓯北轮渡', piers: ['安澜码头', '瓯北码头'], river: '瓯江', from: 2000, n: 3, color: '#f4f7fa', pts: [ll(28.0272, 120.6650), ll(28.0372, 120.6675)] },
        { name: '江心屿渡船', piers: ['江心码头', '江心屿'], river: '瓯江', from: 2000, n: 2, color: '#2b7bbb', pts: [ll(28.0242, 120.6425), ll(28.0268, 120.6420)] },
      ],
    },
    bg: {
      name: '公交、BRT 与城际高铁',
      share: [[2000, 0.36], [2015, 0.32], [2022, 0.28]],
      road: [[2000, 0.23], [2012, 0.20], [2022, 0.18]],
      slow: [[2000, 1.38], [2012, 1.44], [2022, 1.30]],
      speed: [[2000, 15]], wait: [[2000, 11], [2015, 8]],
      fare: [[2000, 1.5], [2015, 2], [2025, 2]],
      maxShare: 0.76, waitCap: 15, lines: BG_LINES,
    },
    briefing: {
      lead: '2000 年的温州是中国民营经济之都，山海之间“七山二水一分田”——大罗山矗立都市圈腹地，北有浩荡瓯江与江心屿、灵昆岛，南有飞云江隔开瑞安，东临东海温州湾。你要从零规划大温州轨道网：先解决鹿城老城拥堵并衔接 2009 温州南站高铁门户，再于 2015 年起解锁 140 km/h 市域铁路 S 线（rapid 制式），以大站快车跨越瓯江、东进龙湾国际机场与瓯江口围垦新区、北连乐清柳市与温州北站、南抵瑞安！',
      modes: [
        ['metro', '城市地铁与市域铁路 S 线（2015 解锁）', '中心城区可用大运量地铁（M 线）加密覆盖；2015 年起解锁 140 km/h 市域快轨（rapid 制式），专为温州多组团跨山跨海长距快行打造。'],
        ['bus', '公交、BRT 与瓯江轮渡', '鹿城老城道路狭窄且私家车密集，跨瓯江往返瓯北长期依赖安澜轮渡与瓯越大桥。'],
        ['rail', '杭深高铁（2009）与杭温高铁（2024）', '2009 年温州南站结束浙南无高铁历史，2024 年杭温高铁在瓯江北岸新建温州北站。'],
        ['plane', '温州龙湾国际机场（图内）', '位于东海之滨龙湾区，2018 年投用现代化 T2 航站楼并实现空铁换乘。'],
      ],
    },
    airport: null,
    reclaim: reclaim,
    linkRoadYears: true,
    lockEnclaves: true,
    // 温州龙湾国际机场真实 03/21 跑道（OSM 实测坐标）
    runways: [
      { a: ll(27.92117, 120.85983), b: ll(27.89582, 120.84452), from: 2000 },
    ],
    regions: [
      { id: 'wnz_air', name: '温州龙湾国际机场', poly: WNZ_AIR, open: null, hub: true, empty: true, lockNote: '民用机场照常运营，用地不开发', note: '浙南闽北核心国际机场，2018 年启用现代化 T2 航站楼（史实）' },
      { id: 'daluo_mt', name: '大罗山风景区', poly: DALUO_MT, scenic: true, open: null, relief: 707, note: '海拔 707 米的大罗山矗立温州都市区腹地（史实）：地面不能开发' },
      { id: 'sanyang_wet', name: '三垟城市湿地公园', poly: SANYANG_WET, park: true, open: 2005, plan: 'expo', note: '温州“城市绿肾”水网湿地生态公园（史实）' },
      { id: 'binjiang_cbd', name: '滨江商务区与世纪广场', poly: BINJIANG_CBD, open: 2005, plan: 'cbd', note: '温州新时代总部金融与沿瓯江摩天商务核心（史实）' },
      { id: 'tech_city', name: '浙南科技城与龙湾中心', poly: TECH_CITY, open: 2012, plan: 'cbd', note: '温州东拓创新极与生命健康/数字产业新城（史实）' },
      { id: 'oujiangkou', name: '瓯江口新区（灵昆岛·海经区）', poly: OUJIANGKOU, open: 2012, plan: 'newtown', note: '瓯江口灵昆岛与东海围垦建成的滨海产城新区（史实）' },
      // 按 OSM admin_level 6 行政区划分
      { id: 'lucheng', name: '鹿城区（五马街·江心屿·老城）', district: ['鹿城区'], open: 2000, plan: 'oldmix', note: '千年斗城五马街、人民路、江心屿与温州老火车站核心（史实）' },
      { id: 'ouhai', name: '瓯海区（动车南站·茶山大学城）', district: ['瓯海区'], open: 2000, plan: 'mix', note: '温州南站高铁新城、瓯海中心、温州大学城与亚运龙舟中心（史实）' },
      { id: 'longwan', name: '龙湾区（永中·奥体·温州湾）', district: ['龙湾区'], open: 2000, plan: 'resind', note: '龙湾国际机场、奥体中心与东海围垦温州湾制造基地（史实）' },
      { id: 'dongtou', name: '洞头区西翼（灵昆）', district: ['洞头区'], open: 2012, plan: 'newtown', note: '瓯江入海口灵昆岛与跨海交通门户（史实）' },
      { id: 'yongjia', name: '永嘉县南翼（瓯北·三江·温州北）', district: ['永嘉县'], open: 2002, plan: 'mix', note: '与鹿城隔瓯江相望的瓯北泵阀名镇、三江商务区与 2024 杭温高铁温州北站（史实）' },
      { id: 'ruian', name: '瑞安市（塘下·安阳·飞云江）', district: ['瑞安市'], open: 2004, plan: 'resind', note: '中国汽摩配之都塘下与飞云江畔千年古城瑞安（史实）' },
      { id: 'yueqing', name: '乐清市西翼（柳市·翁垟）', district: ['乐清市'], open: 2006, plan: 'resind', note: '“中国电器之都”柳市与跨瓯江北岸制造强镇（史实）' },
    ],
    defaultRegion: { id: 'outer', name: '温州近郊（平阳方向）', open: 2010, plan: 'res', sim: true },
    plans: CM.DATA.plans,
    // 2000 年人口与就业中心（估算，地图范围约 270 万人）
    centers: [
      at(28.0155, 120.6560, { pop: 30000, jobs: 96000, r: 1.0 }),   // 五马街·人民路·松台老城
      at(27.9940, 120.6780, { pop: 26000, jobs: 68000, r: 1.1 }),   // 温州站·时代广场·新城
      at(27.9945, 120.6990, { pop: 20000, jobs: 52000, r: 1.1 }),   // 市政府·世纪广场·滨江
      at(28.0060, 120.6250, { pop: 20000, jobs: 36000, r: 1.2 }),   // 双屿·鞋都·鹿城西
      at(27.9685, 120.6140, { pop: 16000, jobs: 28000, r: 1.2 }),   // 瓯海中心·娄桥
      at(27.9660, 120.5870, { pop: 9000, jobs: 16000, r: 1.1 }),    // 动车南站片区
      at(27.9265, 120.7030, { pop: 14000, jobs: 18000, r: 1.2 }),   // 茶山高教园区（温大）
      at(27.9300, 120.8180, { pop: 18000, jobs: 36000, r: 1.4 }),   // 龙湾永中·奥体
      at(27.9620, 120.7780, { pop: 14000, jobs: 28000, r: 1.3 }),   // 蒲州·浙南科技城
      at(27.8680, 120.8080, { pop: 12000, jobs: 26000, r: 1.3 }),   // 沙城·天河·海城
      at(28.0460, 120.6650, { pop: 18000, jobs: 42000, r: 1.3 }),   // 永嘉瓯北·三江
      at(28.0750, 120.8750, { pop: 16000, jobs: 46000, r: 1.4 }),   // 乐清柳市（电器之都）
      at(27.8300, 120.6800, { pop: 16000, jobs: 34000, r: 1.3 }),   // 瑞安塘下
      at(27.7820, 120.6550, { pop: 20000, jobs: 36000, r: 1.3 }),   // 瑞安安阳主城
    ],
    rural: { pop: 260, jobs: 65 },
    roadYears: {
      '甬台温高速': 2003, '沈海高速': 2003, '金丽温高速': 2005, '温丽高速': 2005, '温州绕城高速': 2010,
      '瓯海大道': 2006, '瓯海大道高架路': 2012, '瓯越大道': 2014, '瓯越大道高架路': 2021, '甬莞高速': 2019, '机场大道': 2004,
    },
    bridgeYears: { '飞云江大桥': 2000 }, bridgeDefaultYear: 2000,
    railYears: { '杭深线': 2009, '杭温高速线': 2024 },
    simRoads: [],
    landmarks: [
      Object.assign(at(28.0273, 120.6420), { id: 'wz_jiangxin', name: '江心屿（东西双塔）', w: 220, d: 120, year: 2000, kind: 'temple', shore: true }),
      Object.assign(at(28.0155, 120.6560), { id: 'wz_wuma', name: '五马街历史街区', w: 180, d: 110, year: 2000, kind: 'hall' }),
      Object.assign(at(27.9942, 120.6994), { id: 'wz_century', name: '温州世纪广场与市博', w: 200, d: 140, year: 2002, kind: 'hall' }),
      Object.assign(at(28.0065, 120.7135), { id: 'wz_junyao', name: '温州君廷中心（鹿城广场）', w: 86, d: 86, year: 2025, kind: 'skyscraper', h: 379, shore: true }),
      Object.assign(at(28.0012, 120.6928), { id: 'wz_worldtrade', name: '温州世贸中心大厦', w: 82, d: 82, year: 2010, kind: 'skyscraper', h: 333 }),
      Object.assign(at(27.9833, 120.6810), { id: 'wz_old_st', name: '温州火车站', w: 170, d: 90, year: 2000, kind: 'hall' }),
      Object.assign(at(27.9693, 120.5816), { id: 'wz_south_st', name: '温州南站（高铁枢纽）', w: 240, d: 120, year: 2009, kind: 'hall' }),
      Object.assign(at(28.0710, 120.6913), { id: 'wz_north_st', name: '温州北站（杭温高铁）', w: 220, d: 110, year: 2024, kind: 'hall' }),
      Object.assign(at(27.9212, 120.8065), { id: 'wz_olympic', name: '温州奥体中心体育场', w: 260, d: 240, year: 2022, kind: 'stadium' }),
      Object.assign(at(27.9665, 120.6085), { id: 'wz_dragonboat', name: '温州龙舟运动中心（亚运场馆）', w: 220, d: 140, year: 2022, kind: 'stadium' }),
      Object.assign(at(28.0155, 120.7145), { id: 'wz_grandtheatre', name: '温州大剧院与会展中心', w: 210, d: 140, year: 2009, kind: 'opera', shore: true }),
      Object.assign(at(27.9265, 120.7030), { id: 'wz_wzu', name: '温州大学与温医大（茶山）', w: 280, d: 220, year: 2005, kind: 'campus' }),
    ],
    facilities: [
      // 图内温州龙湾国际机场
      { id: 'wz_wnz', n: '温州龙湾国际机场', t: 'air', at: ll(27.9110, 120.8460), rw: [ll(27.92117, 120.85983), ll(27.89582, 120.84452)], y0: 2000,
        pax: [[2000, 0.55], [2006, 1.1], [2012, 1.9], [2018, 3.6], [2020.3, 1.8], [2024, 4.4], [2035, 6.0]], note: '浙南闽北航空门户，2018 年启用 T2 航站楼并接入 S1/S2 市域铁路。' },
      // 高铁与普速枢纽
      { id: 'wz_south_f', n: '温州南站（动车高铁枢纽）', t: 'rail', lm: 'wz_south_st', y0: [2009, 9], pax: [[2009.75, 2.2], [2015, 4.2], [2024, 5.8]] },
      { id: 'wz_north_f', n: '温州北站（杭温高铁枢纽）', t: 'rail', lm: 'wz_north_st', y0: [2024, 9], pax: [[2024.75, 2.4], [2035, 4.0]] },
      { id: 'wz_old_f', n: '温州站', t: 'rail', lm: 'wz_old_st', pax: [[2000, 2.4], [2012, 1.8], [2024, 1.2]] },
      { id: 'wz_ruian_f', n: '瑞安站', t: 'rail', at: rlAt('瑞安', 27.7698, 120.5770), y0: [2009, 9], pax: [[2009.75, 1.1], [2024, 1.8]] },
      // 商圈、商务、文旅、场馆、高校与医院
      { id: 'wz_wuma_s', n: '五马街与人民路商圈', t: 'shop', lm: 'wz_wuma', tour: true, w: [[2000, 0.072], [2015, 0.062], [2024, 0.058]] },
      { id: 'wz_shidai_s', n: '时代广场与世贸中心商圈', t: 'shop', lm: 'wz_worldtrade', y0: 2002, w: [[2002, 0.048], [2015, 0.068]] },
      { id: 'wz_binjiang_f', n: '滨江商务区', t: 'cbd', lm: 'wz_junyao', y0: 2012, w: [[2012, 0.032], [2022, 0.068]] },
      { id: 'wz_ouhai_s', n: '大西洋银泰与瓯海万象城', t: 'shop', at: ll(27.9685, 120.6140), y0: 2016, w: 0.046 },
      { id: 'wz_jiangxin_f', n: '江心屿风景区', t: 'scenic', lm: 'wz_jiangxin', tour: true, w: 0.044 },
      { id: 'wz_sanyang_f', n: '三垟城市湿地公园', t: 'park', at: stAt('三垟湿地', 27.9765, 120.7098), y0: 2010, tour: true, w: 0.028 },
      { id: 'wz_expo_f', n: '温州国际会展中心', t: 'venue', lm: 'wz_grandtheatre', y0: 2004, w: 0.028 },
      { id: 'wz_olympic_f', n: '温州奥体中心', t: 'stadium', lm: 'wz_olympic', y0: 2022, w: 0.030 },
      { id: 'wz_dragon_f', n: '温州龙舟运动中心', t: 'stadium', lm: 'wz_dragonboat', y0: 2022, w: 0.022 },
      { id: 'wz_wzu_f', n: '温州大学城（温大·温医大）', t: 'uni', lm: 'wz_wzu', y0: 2005, w: 0.052 },
      { id: 'wz_hosp1', n: '温医大附一院（南白象新院）', t: 'hosp', at: ll(27.9348, 120.6840), y0: 2012, w: 0.054 },
      { id: 'wz_hosp2', n: '温医大附二院（学院路）', t: 'hosp', at: ll(28.0065, 120.6720), w: 0.046 },
    ],
    districtLabels: [],
    tourism: [[2000, 0.65], [2009, 1.05], [2018, 1.55], [2020.2, 0.65], [2023.7, 2.05], [2025, 1.95], [2035, 2.2]],
    events: [
      { y: 2000, m: 1, tag: '史实', title: '2000 年的温州', desc: '民营经济活力澎湃，但全市尚无轨道交通；鹿城老城街巷拥挤，跨瓯江与翻越大罗山往返各强镇耗时漫长。' },
      { y: 2003, m: 12, tag: '史实', title: '甬台温高速公路全线通车', desc: '浙江沿海大动脉贯通，温州融入长三角高速公路网。' },
      { y: 2005, m: 9, tag: '史实', title: '茶山高教园区（温州大学城）建成', desc: '温州大学与温州医科大学在大罗山麓集聚，大罗山西北翼科教人口快速增长。' },
      { y: 2009, m: 9, tag: '史实', title: '甬台温·温福高铁通车 · 温州南站启用', desc: '动车组首次开进浙南，温州南站瞬间跃升为全市最大对外铁路门户。', fx: { grow: { region: 'ouhai', jobs: 1.5, years: 8 } } },
      { y: 2011, m: 10, tag: '史实', title: '温州民间借贷风波', desc: '部分民营企业资金链承压，商业与地产投资短暂回落；次年国家批复温州金融综合改革试验区。', fx: { strike: { region: ['lucheng', 'ouhai', 'longwan'], jobs: 0.03 }, demand: { sh: 0.92, months: 8, fade: 1 } } },
      { y: 2015, m: 6, tag: '史实', title: '瓯江口围垦成陆 · 市域铁路 S 线制式解锁', desc: '温州率先在国内探索时速 140 公里市域铁路制式！现在起解锁市域快轨（rapid 制式），适合大站快行跨越山海串联温州南、机场、乐清与瑞安。' },
      { y: 2018, m: 6, tag: '史实', title: '温州龙湾国际机场 T2 航站楼启用', desc: '海鸥展翼造型的 T2 新航站楼投用，同期与市域铁路 S1 线实现空铁立体衔接。', task: { id: 'wz-e1', type: 'facShare', fac: 'wz_wnz', target: 0.22, months: 48, rewardMonths: 1, title: '空铁快线：直抵龙湾机场', desc: '龙湾国际机场 T2 投运后客流大增，用市域快轨或地铁让进出机场的旅客里有 22% 乘坐你的轨道交通。' } },
      { y: 2019, m: 1, tag: '史实', title: '史实背景：温州轨道交通 S1 线通车', desc: '中国首条制式创新市域铁路 S1 线开通，横贯东西串联动车南站、主城、机场与灵昆瓯江口；本局线网由你亲手规划。' },
      { y: 2020, m: 2, tag: '史实', title: '新冠疫情', desc: '疫情期间返乡与商旅短暂受阻，随后民营外贸与制造迅速反弹。', fx: { demand: { hw: 0.72, sc: 0.48, sh: 0.65, lz: 0.42, hub: 0.35, months: 2, fade: 1 } } },
      { y: 2023, m: 8, tag: '史实', title: '杭州亚运会温州分赛区 · 史实背景 S2 线通车', desc: '温州奥体与龙舟中心圆满承办亚运会足球与龙舟赛事，南北向市域铁路 S2 线跨瓯江、飞云江同步贯通乐清与瑞安。', fx: { demand: { lz: 1.24, hub: 1.14, months: 2 }, sat: { v: 2, months: 6 } } },
      { y: 2024, m: 9, tag: '史实', title: '杭温高铁开通 · 温州北站启用', desc: '民营资本参建的杭温高铁全线通车，温州北站（永嘉）至杭州仅需 1 小时，跨瓯江北岸迎来大开发。', fx: { grow: { region: 'yongjia', pop: 1.6, jobs: 1.7, years: 8 } } },
      { y: 2027, m: 1, tag: '模拟', title: '进入模拟发展阶段', desc: '此后人口、道路与片区变化按模拟规则推演，不代表真实历史。' },
    ],
    histTasks: [
      { id: 'wz1', appear: [2000, 6], deadline: [2010, 12], type: 'connect', reward: 46000, title: '鹿城老城脊梁', desc: '连接双屿西城、五马街老城、温州站与滨江商务区，破解鹿城东西窄街拥堵。', anchors: [anchor('五马街老城', 28.0155, 120.6560, 4), sa('温州'), anchor('滨江商务区', 28.0065, 120.7135, 4)] },
      { id: 'wz2', appear: [2005, 1], deadline: [2014, 12], type: 'connect', reward: 50000, title: '接入温州南高铁门户', desc: '2009 年杭深高铁通车，把动车南站、新桥、龙霞路与惠民路（老城/温州站）连成一体。', anchors: [sa('动车南站'), sa('新桥'), sa('龙霞路'), sa('惠民路')] },
      { id: 'wz3', appear: [2007, 1], deadline: [2016, 12], type: 'connect', reward: 50000, title: '跨越瓯江连永嘉瓯北', desc: '告别排长队的安澜轮渡！跨越瓯江把五马街老城、滨江商务区与瓯江北岸的瓯北三江连入轨网。', anchors: [anchor('五马街老城', 28.0155, 120.6560, 4), anchor('瓯北三江', 28.0460, 120.6680, 4), anchor('滨江商务区', 28.0065, 120.7135, 4)] },
      { id: 'wz4', appear: [2009, 1], deadline: [2018, 12], type: 'connect', reward: 52000, title: '东进科技城与龙湾机场', desc: '沿大罗山北麓与瓯海大道，把惠民路、三垟湿地、科技城、奥体中心与龙湾机场连为一线。', anchors: [sa('惠民路'), sa('三垟湿地'), sa('科技城'), sa('奥体中心'), sa('机场')] },
      { id: 'wz5', appear: [2010, 1], deadline: [2019, 12], type: 'connect', reward: 48000, title: '茶山大学城与温医大走廊', desc: '把大罗山西北麓的茶山温州大学城、南白象温医大附一院与市区主干接通。连接温州站、三垟湿地与温州大学城。', anchors: [sa('温州'), sa('三垟湿地'), anchor('温州大学城', 27.9265, 120.7030, 4)] },
      { id: 'wz6', appear: [2012, 1], deadline: [2021, 12], type: 'coverage', target: 0.28, reward: 56000, title: '覆盖温州核心城区', desc: '步行 15 分钟可达地铁或市域快轨车站的人口不低于全图人口的 28%。' },
      { id: 'wz7', appear: [2014, 1], deadline: [2022, 12], type: 'connect', reward: 56000, title: 'S1 东延灵昆岛与瓯江口', desc: '2015 年解锁 140 km/h 市域快轨（rapid 制式）！跨水延伸把机场、灵昆、瓯江口与双瓯大道纳入快轨网。', anchors: [sa('机场'), sa('灵昆'), sa('瓯江口'), sa('双瓯大道')] },
      { id: 'wz8', appear: [2016, 1], deadline: [2023, 8], type: 'connect', reward: 60000, title: 'S2 北跨瓯江通乐清柳市', desc: '跨越浩荡瓯江入海口，把龙湾机场、灵昆岛与“中国电器之都”乐清柳市东连成市域快线！', anchors: [sa('机场'), sa('灵昆'), sa('柳市东')] },
      { id: 'wz9', appear: [2017, 1], deadline: [2024, 12], type: 'connect', reward: 62000, title: 'S2 南下温州湾与瑞安', desc: '沿东海滨海围垦走廊南下，串联机场、永兴、天河、海城、鲍田与莘塍，打通龙湾至瑞安市域大动脉。', anchors: [sa('机场'), sa('天河'), sa('海城'), sa('鲍田'), sa('莘塍')] },
      { id: 'wz10', appear: [2019, 1], deadline: [2026, 12], type: 'connect', reward: 58000, title: 'S3 通道：温州站直抵瑞安塘下', desc: '经大罗山西麓直连温州主城、温州大学城、罗凤、塘下与瑞安主城，打通南北第二快速走廊。', anchors: [sa('温州'), anchor('温州大学城', 27.9265, 120.7030, 4), sa('塘下'), anchor('瑞安主城', 27.7820, 120.6550, 4)] },
      { id: 'wz11', appear: [2021, 1], deadline: [2026, 12], type: 'connect', reward: 60000, title: '杭温双站：温州北直连市区', desc: '2024 年杭温高铁开通在即，跨瓯江把温州北站、瓯北三江与鹿城老城、滨江商务区高效接驳。', anchors: [sa('温州北'), anchor('瓯北三江', 28.0460, 120.6680, 4), anchor('滨江商务区', 28.0065, 120.7135, 4)] },
    ].map(function (t) { if (t.anchors) t.anchors = t.anchors.filter(Boolean); return t; }),
    dynTasks: [
      { id: 'wzd1', from: [2010, 1], to: [2022, 12], type: 'connect', months: 36, reward: 38000, title: '潘桥与桐岭物流走廊', desc: '动车南站以西的潘桥与桐岭客货枢纽快速发展，连接动车南站、潘桥与桐岭。', anchors: [sa('动车南站'), sa('潘桥'), sa('桐岭')] },
      { id: 'wzd2', from: [2016, 1], to: [2026, 12], type: 'connect', months: 36, reward: 40000, title: '龙湾永中与沙城制造带', desc: '龙湾奥体中心、永中与滨海沙城就业密集，连接奥体中心、永中与沙城。', anchors: [sa('奥体中心'), sa('永中'), sa('沙城')] },
      { id: 'wzd3', from: [2018, 1], to: [2026, 12], type: 'connect', months: 36, reward: 42000, title: '瑞安汀田与高铁接驳', desc: '把瑞安东部汀田、莘塍大住区与瑞安高铁站连为一体。连接汀田、莘塍与瑞安。', anchors: [sa('汀田'), sa('莘塍'), sa('瑞安')] },
    ].map(function (t) { t.anchors = t.anchors.filter(Boolean); return t; }),
    taskNote: '历史主题任务参考温州 2000 年起的发展历程（鹿城老城、2009 温州南站、跨瓯江连瓯北与 2024 温州北站、2015 市域铁路 S 线直通机场/瓯江口/乐清柳市/瑞安、茶山大学城与 S3 南向走廊），不要求复刻真实线位。',
    scenarios: [
      { id: 'wz-sc1', theme: '温州：跨瓯江口', title: '市域快轨飞跃瓯江', type: 'budgetConnect', from: [2015, 1], to: [2026, 12], months: 60, rewardMonths: 3, budgetX: 1.65,
        anchors: [['奥体中心', 3], ['机场', 3], ['灵昆', 3], ['柳市东', 3]],
        desc: '瓯江入海口烟波浩渺，把龙湾、灵昆岛与北岸“中国电器之都”柳市分隔南北。善用 2015 年解锁的 140 km/h 市域快轨（rapid 制式），在预算内跨江修通市域大动脉。',
        tips: ['2015 年起可切换市域快轨（rapid）制式，高架造价低于地铁且最高时速 140 km/h', '借灵昆岛作跳板分两跨越过瓯江南北汊可大幅降低跨水难度', '龙湾机场站同时承接东西主城与南北县市客流'] },
      { id: 'wz-sc2', theme: '温州：山海两翼', title: '绕行大罗山连空港', type: 'budgetConnect', from: [2010, 1], to: [2024, 12], months: 60, rewardMonths: 3, budgetX: 1.65,
        anchors: [['动车南站', 3], ['惠民路', 3], ['科技城', 3], ['机场', 3]],
        desc: '大罗山横亘温州主城与龙湾机场之间。用有限预算沿山麓与瓯海大道走廊修通东西骨干，实现温州南高铁站与龙湾国际机场高效连通。',
        tips: ['沿大罗山北麓（三垟湿地—科技城—奥体）绕山走线可避开昂贵的穿山隧道加价', '惠民路与温州站一带适合设枢纽衔接鹿城老城客流', '2015 年后也可用高架市域快轨（rapid）进一步压缩长距建设成本'] },
    ],
    dataNote: [
      ['真实地理', 'hist', '东海温州湾海岸线、瓯江/江心屿/灵昆岛/飞云江、大罗山与三垟湿地、道路、金温/杭深/杭温铁路、8 个区县界与 29 座市域铁路站名来自 OpenStreetMap（© OpenStreetMap 贡献者，ODbL 1.0），按 250 m 网格投影。'],
      ['史实参考', 'hist', '2003 甬台温高速、2005 茶山大学城、2009 温州南站高铁、2011 民间借贷风波与 2012 国家金改、2018 龙湾机场 T2、2019 中国首条制式创新市域铁路 S1 线、2023 亚运会与 S2 线、2024 杭温高铁温州北站。'],
      ['估算', 'est', '2000 年人口与就业分布、围垦年份、增长曲线、机场与高铁客流、造价、拨款、票价与人民币经营参数。'],
      ['模拟', 'sim', '2026 年之后的发展、居民出行选择、道路拥堵、客流与财政结果。真实的温州市域铁路 S1/S2 线不会自动出现。'],
      ['', '', '本图为非商业社区扩展地图，模拟结果不得作为真实温州交通规划预测。'],
    ],
    // 线路配色参考温州轨道交通（S1 蓝、S2 红、S3 绿、M1 橙、M2 紫、M3 棕）
    lineColorsNice: ['#0072bc', '#e4002b', '#00a651', '#f39800', '#7b4397', '#8b5a2b', '#00a6c7', '#e6186c', '#c9a000', '#2b547e'],
  };

  data.places = (G.places || []).map(function (p) { return [p[0], p[1], p[2], p[3]]; });
  for (const lm of data.landmarks) lm.real = true;

  (CM.MAP_LIST = CM.MAP_LIST || []).push({
    id: 'wz', name: '温州', title: '温州 · 2000', sub: '真实地理 · 2000 年起 · 人民币 · 山海围垦与市域快轨 S 线 · 社区扩展',
    desc: '从 2000 年民营商都温州开始：在大罗山、瓯江口与飞云江之间破解“七山二水一分田”格局，见证东海围垦造城与杭深/杭温双高铁落成，2015 年起解锁 140 km/h 市域快轨（rapid 制式）跨江直通龙湾机场、瓯江口、乐清柳市与瑞安！',
    facts: [['范围', '40 km × 37 km'], ['起始', '2000 年'], ['人口', '约 270 万'], ['货币', '人民币（元）'], ['制式', '地铁 + 市域快轨 S 线（2015）'], ['模式', '经营挑战 / 自由建造']],
    modes: ['challenge', 'free'], kind: 'real', mapVersion: 1,
    region: '中国内地', tagline: '七山二水跨瓯江，东海围垦与 140 km/h 市域铁路 S 线', difficulty: 3, tags: ['无地铁开局', '越江', '填海', '地铁与快轨', '社区扩展'],
    intro: '2000 年的温州民营经济如火如荼，却受困于“七山二水一分田”——大罗山屹立都市区中央，北有浩荡瓯江与江心屿、灵昆岛，南有飞云江隔开瑞安，鹿城老城窄街与跨江轮渡不堪重负。接下来二十余年，2009 年温州南站迎来浙南第一条高铁、东海温州湾与瓯江口陆续围垦造出大片新陆地、2023 年承办亚运足球与龙舟盛会、2024 年杭温高铁在瓯江北岸启用温州北站；2015 年起更可解锁中国制式创新标杆——140 km/h 市域快轨（rapid 制式），飞跃瓯江串联龙湾国际机场、乐清柳市与瑞安！',
    features: [
      ['train', '地铁 + 140 km/h 市域快轨 S 线（2015）', '2015 年起解锁高架低造价市域快轨（rapid 制式），大站快行串联动车南站、机场、乐清与瑞安'],
      ['mountain', '大罗山、瓯江口与东海围垦', '大罗山与三垟湿地塑造组团格局，2008 滨海与 2012 瓯江口逐年围垦成陆'],
      ['building', '杭深与杭温双高铁 + 2023 亚运分赛区', '2009 温州南站与 2024 杭温高铁温州北站南北呼应，龙湾奥体与龙舟中心承办亚运大赛'],
      ['plane', '图内温州龙湾国际机场', '03/21 跑道与 T1/2018 T2 3D 航站楼矗立东海之滨，是市域快轨核心空铁枢纽'],
    ],
    highlights: [[2005, '茶山温州大学城落成'], [2009, '甬台温高铁温州南站启用'], [2011, '温州民间借贷风波与金改'], [2012, '瓯江口浅滩围垦成陆'], [2015, '市域铁路 S 线制式解锁'], [2018, '龙湾国际机场 T2 投用'], [2023, '亚运温州分赛区与 S2 成网'], [2024, '杭温高铁温州北站启用']],
    geo: G, data: data,
    econ: { devOffset: -2, money: 1 },
    cfg: {
      W: 160, H: 148, ZONE: 4, START: { y: 2000, m: 1, d: 1, minute: 360 },
      systems: {
        list: ['metro', 'rapid'], def: 'metro',
        metro: { name: '地铁', short: '地铁', tip: '全立交、大运量城区地铁（M 线式样）：适合鹿城老城、瓯海与滨江密集短距覆盖' },
        rapid: { name: '市域快轨', short: '市域 S 线', tip: '温州市域铁路 S1/S2 线式样：交流 25kV 市域动车组，最高 140–160 km/h，高架和地面段造价约为地铁六到八成，专为跨瓯江、飞云江串联温州南、龙湾机场、瓯江口、乐清与瑞安打造', from: 2015, carsBySize: { S: 4, M: 4, L: 6, XL: 8 }, carCap: 220, vmaxK: 1, dwell: 36, maxKmh: 160, track: { underground: 1.05, surface: 0.6, elevated: 0.82 }, station: { underground: 1, surface: 0.68, elevated: 0.78 }, stationOps: 0.88 },
      },
      growth: Object.assign({}, CM.CFG.growth, {
        popCurve: [[2000, 2.70e6], [2005, 3.25e6], [2010, 3.85e6], [2015, 4.15e6], [2020, 4.55e6], [2025, 4.82e6], [2035, 5.15e6], [2050, 5.35e6], [2300, 5.45e6]],
        histEnd: 2026,
        jobsRatio: [[2000, 0.54], [2010, 0.57], [2020, 0.585], [2040, 0.59]],
      }),
      money: { code: 'CNY', unit: '元', wan: '万元', yi: '亿元', sym: '¥' },
      econBase: 2000,
      cost: Object.assign({}, CM.CFG.cost, {
        trackPerKm: { underground: 29000, surface: 6000, elevated: 11500 },
        riverPerKm: { underground: 55000, surface: 23000, elevated: 25000 },
        hillPerKm: 12000, protectedPerKm: 6800,
        station: { underground: { S: 14800, M: 23500, L: 37000 }, elevated: { S: 7200, M: 11000, L: 16500 }, surface: { S: 4400, M: 7200, L: 10500 } },
        demolishPerCell: 36000,
      }),
      ops: Object.assign({}, CM.CFG.ops, { carKmCost: 0.0012, stationDaily: { S: 2.0, M: 3.3, L: 5.9 } }),
      fareDefault: { mode: 'flat', flat: 2 }, fareRange: { min: 0, max: 10, step: 0.1, scale: true },
      economy: Object.assign({}, CM.CFG.economy, {
        startFunds: 310000,
        grantBase: [[2000, 15000], [2005, 27000], [2010, 56000], [2012, 54000], [2016, 94000], [2020, 138000], [2025, 148000], [2035, 166000], [2050, 205000]],
        debtLimit: -210000, rewardScale: 1.15,
      }),
      macro: {
        area: '地图范围（鹿城、瓯海、龙湾、瓯江口、永嘉瓯北、乐清柳市与瑞安）', region: '中国内地',
        gdp0: 5600000, revRatio: [[2000, 0.115], [2010, 0.155], [2020, 0.17], [2040, 0.17]], revElastic: 1.45,
        prod: [[2000, 0.095], [2005, 0.105], [2010, 0.088], [2012, 0.058], [2016, 0.075], [2020, 0.052], [2030, 0.034], [2050, 0.017], [2080, 0.012]],
        infl: 'cn', longRun: { infl: 0.02 }, histEnd: 2026, ref: 'cn',
        struct: { trade: 0.80, fin: 0.62, ind: 0.72, tour: 0.48, prop: 0.64 },
        events: [
          { id: 'wto2001', y: 2001, m: 12, scale: 1.0, desc: '入世令温州鞋服、低压电器与眼镜汽配外贸出口激增。' },
          { id: 'sars2003', y: 2003, m: 4, scale: 0.25 },
          { id: 'gfc2008', y: 2008, m: 9, scale: 0.75 },
          { id: 'stim2008', y: 2008, m: 11, scale: 0.95 },
          { id: 'wz_credit2011', y: 2011, m: 10, kind: 'fin', scope: '本地', title: '温州民间借贷风波与金融改革', desc: '民营资金链承压令增速短期回调，2012 年国家金改试验区落地后逐步转向实业升级。', lv: [-0.012, -0.022, -0.010, 0] },
          { id: 'cnstock2015', y: 2015, m: 6, scale: 0.55 },
          { id: 'trade2018', y: 2018, m: 7, scale: 0.8 },
          { id: 'covid2020', y: 2020, m: 1, scale: 0.9 },
          { id: 'prop2021', y: 2021, m: 9, scale: 0.7 },
          { id: 'wz_ag2023', y: 2023, m: 9, kind: 'boom', scope: '本地', title: '亚运分赛区与杭温高铁预期', desc: '亚运足球龙舟赛、S2 线与杭温高铁提振温州文旅与现代服务业。', lv: [0.008, 0.005, 0] },
        ],
      },
    },
    cam: { cx: 60, cy: 56, zoom: 16 },
  });
})(window.CM);
