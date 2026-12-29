'use strict';
// 旧金山 · 1970 场景（非商业社区改版）。地理来自 OpenStreetMap（geo_sf.js，现代数据，含旧金山湾与太平洋海岸线、金门海峡、金银岛、恶魔岛与阿拉米达岛），
// 覆盖 37 km × 41 km（旧金山市县、奥克兰、伯克利、阿拉米达、埃默里维尔、里士满、戴利城、南旧金山、圣布鲁诺、密尔布雷、旧金山与奥克兰双机场）。
// 本文件补充 1970 年起的片区开放、无地铁开局（1972/1974 BART 跨湾通车史实背景）、地铁/BART + Muni 轻轨电车（tram 制式）双制式协同、
// 跨海湾海底隧道与金门海峡工程、1989 洛马普列塔大地震、教会湾（Mission Bay）货场转型、南市场街科技走廊、图内 SFO/OAK 双国际机场、
// 南缘硅谷接驳、历史事件、本地任务与美元经营参数。坐标单位为格（250 m），用 ll(纬度, 经度) 换算。
(function (CM) {
  const G = CM.GEOS && CM.GEOS.sf; if (!G) return;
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
  const SFO_AIR = poly([[37.6365, -122.4040], [37.6365, -122.3520], [37.6005, -122.3520], [37.6005, -122.4040]]);
  const OAK_AIR = poly([[37.7385, -122.2530], [37.7385, -122.1960], [37.6980, -122.1960], [37.6980, -122.2530]]);
  const GGP_SCENIC = poly([[37.7745, -122.5120], [37.7745, -122.4530], [37.7645, -122.4530], [37.7645, -122.5120]]);
  const PRESIDIO = poly([[37.8095, -122.4860], [37.8095, -122.4470], [37.7865, -122.4470], [37.7865, -122.4860]]);
  const SANBRUNO_MT = poly([[37.7040, -122.4580], [37.7040, -122.4040], [37.6740, -122.4040], [37.6740, -122.4580]]);
  const SF_OLD_CORE = poly([[37.8095, -122.4260], [37.8095, -122.3880], [37.7850, -122.3880], [37.7850, -122.4260]]);
  const SF_SOMA = poly([[37.7905, -122.4220], [37.7905, -122.3850], [37.7720, -122.3850], [37.7720, -122.4220]]);
  const MISSION_BAY = poly([[37.7785, -122.4030], [37.7785, -122.3830], [37.7645, -122.3830], [37.7645, -122.4030]]);
  const TREASURE_IS = poly([[37.8350, -122.3810], [37.8350, -122.3570], [37.8040, -122.3570], [37.8040, -122.3810]]);
  const MARINA_QUAKE = poly([[37.8080, -122.4520], [37.8080, -122.3840], [37.7740, -122.3840], [37.7740, -122.4520]]);

  // 背景交通：半岛 Caltrain 通勤铁路、东湾美铁走廊与旧金山湾渡轮
  const BG_LINES = [
    { id: 'sf_caltrain', kind: 'rail', name: '半岛通勤铁路（Caltrain）', color: '#e31837', speed: 82, head: [[1970, 35], [1992, 22], [2024.7, 15]],
      stops: [['旧金山 4 街国王街站', ...rlAt('旧金山 4 街国王街站', 37.7764, -122.3943)], ['22 街', ...rlAt('22 街', 37.7576, -122.3924)], ['湾岸', ...rlAt('湾岸', 37.7077, -122.4018)], ['南旧金山', ...rlAt('南旧金山', 37.6559, -122.4050)], ['圣布鲁诺', ...rlAt('圣布鲁诺', 37.6305, -122.4112)], ['密尔布雷', ...rlAt('密尔布雷', 37.5998, -122.3867)], ['伯灵格姆', ...rlAt('伯灵格姆', 37.5798, -122.3450)]] },
    { id: 'sf_amtrak_eb', kind: 'rail', name: '东湾首都走廊（Amtrak Capitol Corridor）', color: '#005596', speed: 88, head: [[1970, 50], [1991.9, 30], [2010, 25]],
      stops: [['里士满', ...rlAt('里士满', 37.9369, -122.3532)], ['伯克利', ...rlAt('伯克利', 37.8669, -122.3005)], ['埃默里维尔', ...rlAt('埃默里维尔', 37.8404, -122.2918)], ['杰克伦敦广场', ...rlAt('杰克伦敦广场', 37.7937, -122.2715)], ['奥克兰体育馆站', ...rlAt('奥克兰体育馆站', 37.7523, -122.1972)]] },
  ];

  // 公交与缆车比重（估算）
  const MODES = [
    { id: 'bus', name: 'Muni 公交与东湾 AC Transit', color: '#1f6fb2', share: [[1970, 0.14], [1985, 0.12], [2000, 0.11], [2015, 0.10], [2030, 0.095]] },
    { id: 'cable', name: '百年叮当缆车与跨湾渡轮', color: '#d9534f', share: [[1970, 0.015], [1990, 0.014], [2010, 0.016], [2030, 0.018]] },
  ];
  const BG_SHARE = [1970, 1980, 1990, 2000, 2010, 2020, 2030].map(function (y) { return [y, +MODES.reduce(function (s, m) { return s + CM.U.interp(m.share, y); }, 0).toFixed(3)]; });

  const data = {
    traits: [
      { use: 'crossing', star: true, icon: 'bridge', label: '旧金山湾跨湾通道与金门海峡',
        text: '旧金山半岛与奥克兰、伯克利隔着 6 km 宽的旧金山湾，北侧是风浪湍急的金门海峡；跨湾沉管隧道与大桥造价高昂，却是全湾客流咽喉',
        why: '1936 年海湾大桥、1937 年金门大桥通车，1974 年 BART 跨湾海底沉管隧道（Transbay Tube）贯通旧金山与奥克兰，至今承载湾区最高密度跨海通勤。' },
      { use: 'disaster', level: 'heavy', star: true, icon: 'wave', label: '1989 年洛马普列塔大地震',
        text: '1989 年 10 月 6.9 级强震重创海湾大桥与滨海高架，跨湾海底轨道扛住强震成为全湾生命线',
        viz: { kind: 'blackout', d: 17, days: 4 },
        on: { y: 1989, m: 10, title: '1989 年洛马普列塔 6.9 级大地震', desc: '10 月 17 日大地震震动全湾，海湾大桥上层桥面坍塌停运一月、滨海区与内河码头双层高架严重受损，震后拆除滨海高架让水岸重见天日；跨湾海底隧道经受住强震考验，成为救灾生命线。' },
        damage: { area: MARINA_QUAKE },
        why: '1989 年 10 月 17 日洛马普列塔地震造成海湾大桥中断一个月、内河码头高架与赛普拉斯高架报废，BART 跨湾隧道震后数小时即恢复通车，彻底奠定跨湾轨道的战略地位。' },
      { use: 'conserve', level: 'mid', star: true, icon: 'building', label: '唐人街、金融区与老城风貌保护',
        text: '市场街以北的唐人街、北滩、诺布山与渡轮大厦老城街道陡峭狭密，大型干线必须深埋地下，古建周边拆迁与掘进造价更高',
        regions: ['sf_old_core'],
        guards: ['sf_ferry', 'sf_transamerica', 'sf_cityhall'],
        why: '旧金山半岛东北角集中北美最古老唐人街、渡轮大厦、泛美金字塔与维多利亚历史坡道街区，干线轨道均以地下穿越，地面由经典有轨电车与缆车接驳。' },
      { use: 'transition', level: 'mid', icon: 'building', label: '教会湾（Mission Bay）旧铁路货场转型', region: 'mission_bay',
        close: { y: 1985, m: 1, title: '南太平洋铁路旧货场陆续腾退', desc: '市场街东南岸绵延数公里的老铁路编组场与仓储区逐渐废弃，水岸大片棕地等待更新。' },
        renew: { y: 1999, m: 10, title: '加州大学旧金山分校教会湾医学园动工', desc: 'UCSF 教会湾生命科学园区、生物科技集群与后来的大通中心球馆陆续落户，水岸变身科创与医疗新城。' },
        replan: [{ year: 2000, region: 'mission_bay', plan: 'cbd' }],
        why: '1998—2003 年 UCSF 教会湾新校区启动开发，带动 T-Third 轻轨延伸与 2019 年勇士队大通中心球馆落成。' },
      { use: 'foresight', level: 'mid', icon: 'flag', label: '南市场街（SoMa）科技走廊提前布局',
        id: 'sf-soma', at: 'sf_salesforce', ym: [2008, 1], before: 2005, r: 6, region: 'sf_soma', title: '硅谷科技浪潮北上南市场街',
        hit: '移动互联网与人工智能浪潮席卷南市场街，早已密布的{st}站轻松承接了摩天总部与创客群的跨湾通勤。',
        miss: '科技公司蜂拥入驻南市场街与转运中心片区，但周边运能紧绷，早晚高峰地面车流排成长龙。',
        why: '2000 年代末至 2010 年代大量科技公司进驻 SoMa，2018 年 326 米高的 Salesforce 大厦与跨湾转运中心重塑旧金山天际线。' },
      { use: 'roadTransit', icon: 'bus', label: '海湾大桥车潮与 Muni 公交', text: '湾区私家车保有量极高，海湾大桥与金门大桥早晚高峰常年堵车，轨道交通主要从私家车与跨湾巴士分流客源',
        why: '旧金山及东湾日常通勤长期受限于跨湾公路瓶颈，市场街公交与东湾 AC Transit 与轨道形成接驳和竞争。' },
      { use: 'modeChart', existing: true, why: 'Muni 巴士、百年缆车与跨湾渡轮比重为估算，反映汽车主导背景下的公交与特色水上出行。' },
      { use: 'portal', label: '南缘硅谷走廊（圣何塞·帕洛阿尔托）', why: '1980 年代起硅谷（圣克拉拉谷）崛起为全球科技中心，密尔布雷与半岛南缘成为旧金山与硅谷双向通勤的超级门户。' },
      { use: 'tourism', icon: 'camera', label: '金门大桥、渔人码头与唐人街',
        text: '金门大桥、渔人码头、恶魔岛、九曲花街、唐人街与联合广场全年吸引全球游客，舰队周与暑期客流高峰显著',
        why: '旧金山是美国西岸最负盛名的观光都市之一，市场街复古电车 F 线与渔人码头水岸长期游人如织。' },
      { use: 'scenic', label: '金门公园、普雷西迪奥与圣布鲁诺山', why: '金门公园、普雷西迪奥国家公园与圣布鲁诺山州立公园保留为不可开发的生态绿地与山岭。' },
      { use: 'finance', flavor: 'us' },
    ],
    city: '旧金山', festivals: ['july4', 'sffleet', 'christmas', 'nye'],
    riverName: '旧金山湾', seaName: '旧金山湾与太平洋', hsrYear: 2100,
    roadsAtStart: true,
    stages: [[1978, '跨湾捷运启航'], [1990, '大地震与水岸重生'], [2005, '硅谷热潮与机场贯通'], [2018, '南市场街与中央地铁']], stageLast: '湾区都会新时代',
    eras: [
      { id: 'sf-e1', from: 1970, name: '跨湾捷运启航', tag: '史实',
        summary: '史实：1970 年的旧金山半岛与东湾尚无现代地铁（BART 正处通车前夜，1972 年东湾通车、1974 年跨湾海底隧道贯通）；市场街云集金融机构与百年复古电车，伯克利校园与奥克兰港充满活力。估算：就业高度集中于金融区、奥克兰市中心与海港，跨海湾通勤正迅速攀升。',
        grow: { pop: { sf_old_core: 0.75, sf_west_south: 1.05, oakland: 1.15, berkeley: 1.05, daly_ssf: 1.55, san_leandro: 1.45, richmond: 1.25 },
          jobs: { sf_old_core: 1.45, sf_soma: 1.35, oakland: 1.25, berkeley: 1.2, daly_ssf: 1.3 } },
        demand: { decayHW: 0.96 },
        corridors: [{ a: 'oakland', b: 'sf_old_core', f: 1.25 }, { a: 'berkeley', b: 'sf_old_core', f: 1.2 }, { a: 'daly_ssf', b: 'sf_old_core', f: 1.2 }],
        goals: [{ id: 'sf-g1', type: 'connect', months: 48, reward: 42000, title: '打通跨湾海底大动脉', desc: '海湾大桥早晚拥堵不堪。修建跨湾轨道连接西奥克兰、内河码头、蒙哥马利街与市政中心。', anchors: [sa('西奥克兰'), sa('内河码头'), sa('蒙哥马利街'), sa('市政中心')].filter(Boolean) }] },
      { id: 'sf-e2', from: 1982, name: '地震考验与滨海更新', tag: '史实',
        summary: '史实：1980 年 Muni 市场街地下轻轨投运，1981 年莫斯康会展中心启用；1989 年 10 月洛马普列塔大地震震毁海湾大桥一段与滨海高架，战后阻隔海岸的双层高架随后拆除，内河码头与渔人码头水岸焕发新生。估算：半岛南端圣布鲁诺、密尔布雷与东湾持续扩张。',
        grow: { pop: { sf_old_core: 0.8, sf_west_south: 1.15, daly_ssf: 1.4, millbrae_sb: 1.5, oakland: 1.2, emeryville: 1.45, san_leandro: 1.35 },
          jobs: { sf_old_core: 1.35, sf_soma: 1.65, oakland: 1.25, emeryville: 1.5, millbrae_sb: 1.3 } },
        demand: { sh: 1.05, lz: 1.08, decayHW: 1.04 },
        corridors: [{ a: 'millbrae_sb', b: 'sf_old_core', f: 1.2 }, { a: 'oakland', b: 'sf_soma', f: 1.2 }] },
      { id: 'sf-e3', from: 1998, name: '互联网浪潮与双机场接入', tag: '史实',
        summary: '史实：1999 年教会湾 UCSF 医学园开工，2000 年甲骨文球场（海湾边）启用，2003 年 BART 延伸直抵旧金山国际机场（SFO）与密尔布雷换乘 Caltrain，2007 年 T 线轻轨贯通教会湾与湾景。估算：南市场街、教会湾与埃默里维尔岗位激增。',
        grow: { pop: { sf_soma: 1.85, mission_bay: 2.8, emeryville: 1.8, oakland: 1.3, sf_west_south: 1.15, millbrae_sb: 1.3 },
          jobs: { sf_soma: 2.2, mission_bay: 2.9, sf_old_core: 1.3, oakland: 1.35, emeryville: 1.6 } },
        demand: { lz: 1.12, hub: 1.15, decayHW: 1.08 },
        corridors: [{ a: 'mission_bay', b: 'sf_old_core', f: 1.2 }, { a: 'oakland', b: 'sf_soma', f: 1.25 }],
        goals: [{ id: 'sf-g2', type: 'connect', months: 48, reward: 52000, title: '直抵旧金山国际机场与密尔布雷', desc: '半岛航空与硅谷通勤激增。把捷运延伸至戴利城、南旧金山、旧金山国际机场与密尔布雷。', anchors: [sa('戴利城'), sa('南旧金山'), sa('旧金山国际机场'), sa('密尔布雷')].filter(Boolean) }] },
      { id: 'sf-e4', from: 2014, name: '科技巅峰、大通中心与中央地铁', tag: '史实',
        summary: '史实：2014 年奥克兰机场捷运开通，2018 年 Salesforce 大厦与跨湾转运中心落成，2019 年勇士队大通中心球馆在教会湾开业，2022 年旧金山中央地铁通抵唐人街白兰站，2024 年 Caltrain 全面电气化。估算：旧金山市中心与东湾形成高频跨海双核通勤网。',
        grow: { pop: { sf_soma: 1.7, mission_bay: 2.4, oakland: 1.45, berkeley: 1.25, emeryville: 1.5, treasure_is: 2.2 },
          jobs: { sf_soma: 1.9, mission_bay: 2.2, oakland: 1.45, sf_old_core: 1.25 } },
        demand: { lz: 1.14, hub: 1.18, decayHW: 1.1 },
        corridors: [{ a: 'oakland', b: 'sf_soma', f: 1.25 }, { a: 'berkeley', b: 'oakland', f: 1.2 }] },
      { id: 'sf-e5', from: 2027, name: '模拟未来', tag: '模拟',
        summary: '模拟：此后的发展按模型推演，不代表真实历史。估算：旧金山湾两岸高密度 TOD 与第二跨湾通道需求稳步上升。',
        grow: { pop: { sf_soma: 1.35, mission_bay: 1.5, oakland: 1.35, treasure_is: 1.8 }, jobs: { sf_soma: 1.4, mission_bay: 1.5, oakland: 1.35 } },
        demand: { lz: 1.12, hub: 1.12 } },
    ],
    briefing: {
      lead: '1970 年的旧金山湾区，金门大桥与海湾大桥高悬碧海，但第一条现代跨湾地铁尚未通车。旧金山金融区高楼林立、街道陡峭，奥克兰与伯克利隔着宽阔海湾遥相呼应，南北还有旧金山与奥克兰两座国际机场。你可以用宽轨大运量捷运（BART）打通跨湾海底隧道，再以低造价的 Muni 轻轨电车穿行市场街、日落区与唐人街，并经受 1989 年大地震的考验。',
      modes: [
        ['metro', '捷运（BART）与 Muni 电车', '开局尚无地铁，可从第一天起双制式并建：大运量捷运承担跨湾、东湾与机场干线；Muni 轻轨电车可走地下或路面穿行旧金山坡道街区。'],
        ['car', '私家车与跨湾大桥', '海湾大桥、金门大桥与 101/280/880 高速早晚严重拥堵，跨海轨道拥有决定性时间优势。'],
        ['rail', '半岛铁路与东湾美铁', '半岛 Caltrain 与东湾走廊服务长途与硅谷客流，可在 4 街国王街站、密尔布雷与里士满实现换乘。'],
        ['plane', '双国际机场（SFO · OAK）', '旧金山国际机场与奥克兰国际机场均在图内，南缘另接硅谷高速通勤门户。'],
      ],
    },
    airport: null,
    linkRoadYears: true,
    bgViz: {
      ferries: [
        { name: '旧金山渡轮大厦—奥克兰轮渡', piers: ['渡轮大厦', '杰克伦敦广场'], river: '旧金山湾', from: 1970, n: 3, color: '#0077b6', pts: [ll(37.7955, -122.3933), ll(37.7945, -122.2775)] },
        { name: '旧金山渡轮大厦—索萨利托轮渡', piers: ['渡轮大厦', '索萨利托码头'], river: '旧金山湾', from: 1970, n: 2, color: '#0096c7', pts: [ll(37.7955, -122.3933), ll(37.8562, -122.4785)] },
      ],
    },
    bg: {
      name: 'Muni 公交、缆车与半岛铁路', share: BG_SHARE, modes: MODES,
      road: [[1970, 0.14], [1990, 0.12], [2015, 0.10]], slow: [[1970, 1.32], [2000, 1.36], [2020, 1.30]],
      speed: [[1970, 18]], wait: [[1970, 14], [2000, 11], [2020, 9]],
      fare: [[1970, 0.35], [1985, 0.75], [2000, 1.25], [2015, 2.25], [2025, 2.75]],
      maxShare: 0.75, waitCap: 18, lines: BG_LINES,
    },
    // 旧金山国际机场（SFO 交叉四跑道，OSM 实测）与奥克兰国际机场（OAK 跑道，OSM 实测）
    runways: [
      { a: ll(37.61352, -122.35713), b: ll(37.62874, -122.39340), from: 1970 },
      { a: ll(37.61171, -122.35836), b: ll(37.62628, -122.39309), from: 1970 },
      { a: ll(37.60634, -122.38107), b: ll(37.62732, -122.36714), from: 1970 },
      { a: ll(37.60782, -122.38300), b: ll(37.62650, -122.37062), from: 1970 },
      { a: ll(37.70150, -122.21428), b: ll(37.72006, -122.24212), from: 1970 },
      { a: ll(37.72872, -122.22592), b: ll(37.72228, -122.20604), from: 1970 },
      { a: ll(37.73046, -122.22218), b: ll(37.72485, -122.20484), from: 1970 },
    ],
    regions: [
      { id: 'sfo_air', name: '旧金山国际机场', poly: SFO_AIR, open: null, hub: true, empty: true, lockNote: '国际机场用地不开发，可地下设站接驳航站楼', note: '美国西岸重要跨太平洋国际航空枢纽（史实）；范围内可以地下设站与地下穿越' },
      { id: 'oak_air', name: '奥克兰国际机场', poly: OAK_AIR, open: null, hub: true, empty: true, lockNote: '国际机场用地不开发，可地下设站或机场捷运接驳', note: '东湾主要客货运国际机场（史实）；范围内可以地下设站与地下穿越' },
      { id: 'ggp_scenic', name: '金门公园', poly: GGP_SCENIC, scenic: true, relief: 0, open: null, note: '横贯旧金山西翼的城市大公园：地面不能开发' },
      { id: 'presidio', name: '普雷西迪奥国家公园', poly: PRESIDIO, scenic: true, relief: 1, open: null, note: '金门大桥南端历史要塞与森林公园：地面不能开发' },
      { id: 'sanbruno_mt', name: '圣布鲁诺山公园', poly: SANBRUNO_MT, scenic: true, relief: 2, open: null, note: '阻隔旧金山与南旧金山的半岛山岭保护地：只能地下穿越' },
      { id: 'sf_old_core', name: '旧金山金融区·唐人街·北滩', poly: SF_OLD_CORE, open: 1970, plan: 'cbd', island: true, note: '市场街以北的金融区、联合广场、唐人街、诺布山与渔人码头历史核心（史实）' },
      { id: 'sf_soma', name: '南市场街（SoMa）与市政中心', poly: SF_SOMA, open: 1970, plan: 'cbd', note: '市政中心、莫斯康会展中心、跨湾转运中心与科技总部集聚带（史实）' },
      { id: 'mission_bay', name: '教会湾（Mission Bay）', poly: MISSION_BAY, open: 1975, plan: 'resind', note: '旧铁路货场 1999 年起转型 UCSF 生命科学城与大通中心（史实）' },
      { id: 'treasure_is', name: '金银岛与耶尔巴布埃纳岛', poly: TREASURE_IS, open: 1997, plan: 'res', island: true, note: '海湾大桥中段的人工岛，1997 年海军基地关闭后启动滨海再开发（史实）' },
      // 按 OSM admin_level 6 / 8 边界划分
      { id: 'sf_west_south', name: '旧金山教会区·日落区·列治文·湾景', district: ['旧金山'], open: 1970, plan: 'oldmix', note: '教会区、卡斯特罗、日落区、列治文区、双子峰与东南湾景住区（史实）' },
      { id: 'oakland', name: '奥克兰与皮埃蒙特', streets: ['奥克兰', '皮埃蒙特'], open: 1970, plan: 'mix', island: true, note: '东湾核心都会、梅里特湖、杰克伦敦广场、奥克兰港与体育馆（史实）' },
      { id: 'berkeley', name: '伯克利与奥尔巴尼', streets: ['伯克利', '奥尔巴尼'], open: 1970, plan: 'mix', note: '加州大学伯克利分校（UC Berkeley）所在的大学城与科创走廊（史实）' },
      { id: 'emeryville', name: '埃默里维尔', streets: ['埃默里维尔'], open: 1975, plan: 'mix', note: '海湾大桥东端的科创、动画（皮克斯）与商业更新走廊（史实）' },
      { id: 'alameda', name: '阿拉米达岛', streets: ['阿拉米达'], open: 1972, plan: 'res', island: true, note: '奥克兰南侧的宁静海湾岛城，依托跨海隧道、大桥与渡轮联接大陆（史实）' },
      { id: 'richmond', name: '里士满·埃尔塞里托·圣巴勃罗', streets: ['里士满', '埃尔塞里托', '圣巴勃罗'], open: 1972, plan: 'resind', note: '东湾北部港城、炼油工业与 BART/Amtrak 换乘北端终点（史实）' },
      { id: 'san_leandro', name: '圣利安德罗与海沃德北', streets: ['圣利安德罗', '海沃德'], open: 1972, plan: 'resind', note: '东湾南部居住与制造业带，衔接奥克兰机场与湾景广场（史实）' },
      { id: 'orinda', name: '奥林达·拉斐特（东湾山后）', streets: ['奥林达', 'Lafayette', 'Moraga'], open: 1974, plan: 'res', note: '翻越伯克利丘陵隧道后的东湾高端住宅谷地（史实）' },
      { id: 'daly_ssf', name: '戴利城·科尔马·南旧金山·帕西菲卡', streets: ['戴利城', '科尔马', '南旧金山', '布里斯班', '帕西菲卡'], open: 1972, plan: 'mix', note: '旧金山以南的半岛门户与世界知名“生物科技发源地”南旧金山（史实）' },
      { id: 'millbrae_sb', name: '圣布鲁诺·密尔布雷·伯灵格姆', streets: ['圣布鲁诺', '密尔布雷', '伯灵格姆', 'Hillsborough', '圣马特奥'], open: 1978, plan: 'mix', note: '环绕 SFO 机场与密尔布雷空铁换乘中心的半岛中段走廊（史实）' },
      { id: 'marin', name: '索萨利托与马林县南岸', streets: ['索萨利托', 'Marin City', 'Mill Valley', 'Tiburon', 'Belvedere', 'Corte Madera', 'Larkspur', 'San Rafael'], open: 1982, plan: 'res', island: true, note: '金门大桥北端的海湾艺术小镇与马林山海住区（史实）' },
    ],
    defaultRegion: { id: 'outer', name: '湾区外围丘陵与海岸', open: 1985, plan: 'res', sim: true },
    plans: CM.DATA.plans,
    // 1970 年人口与就业中心（估算，地图范围约 196 万人）
    centers: [
      at(37.7897, -122.4014, { pop: 24000, jobs: 118000, r: 1.0 }),  // 金融区·蒙哥马利街·联合广场
      at(37.7793, -122.4193, { pop: 22000, jobs: 68000, r: 1.0 }),   // 市政中心·南市场街
      at(37.7941, -122.4078, { pop: 28000, jobs: 36000, r: 0.9 }),   // 唐人街·北滩·渔人码头
      at(37.7599, -122.4148, { pop: 26000, jobs: 28000, r: 1.1 }),   // 教会区·卡斯特罗
      at(37.7630, -122.4780, { pop: 22000, jobs: 18000, r: 1.4 }),   // 日落区·UCSF帕纳萨斯
      at(37.7800, -122.4780, { pop: 20000, jobs: 16000, r: 1.3 }),   // 列治文区
      at(37.7215, -122.4475, { pop: 18000, jobs: 18000, r: 1.2 }),   // 巴尔博亚公园·旧金山州立
      at(37.8044, -122.2711, { pop: 24000, jobs: 66000, r: 1.2 }),   // 奥克兰市中心·梅里特湖
      at(37.8716, -122.2727, { pop: 22000, jobs: 48000, r: 1.2 }),   // 伯克利市中心·UC Berkeley
      at(37.7749, -122.2242, { pop: 18000, jobs: 24000, r: 1.3 }),   // 水果谷·东奥克兰
      at(37.7652, -122.2416, { pop: 14000, jobs: 18000, r: 1.1 }),   // 阿拉米达
      at(37.9358, -122.3477, { pop: 14000, jobs: 22000, r: 1.3 }),   // 里士满
      at(37.6879, -122.4702, { pop: 16000, jobs: 18000, r: 1.3 }),   // 戴利城
      at(37.6547, -122.4077, { pop: 14000, jobs: 24000, r: 1.3 }),   // 南旧金山
      at(37.5998, -122.3867, { pop: 12000, jobs: 22000, r: 1.2 }),   // 密尔布雷·圣布鲁诺
      at(37.7249, -122.1561, { pop: 15000, jobs: 20000, r: 1.3 }),   // 圣利安德罗
    ],
    rural: { pop: 180, jobs: 45 },
    roadYears: {
      'Bayshore Freeway': 1970, 'James Lick Freeway': 1970, 'Nimitz Freeway': 1970,
      'Eastshore Freeway': 1970, 'Junipero Serra Freeway': 1974, 'Grove-Shafter Freeway': 1975,
    },
    bridgeYears: { '金门大桥': 1937, '海湾大桥': 1936 }, bridgeDefaultYear: 1970,
    railYears: {},
    simRoads: [],
    landmarks: [
      Object.assign(at(37.8199, -122.4783), { id: 'sf_ggbridge', name: '金门大桥', w: 90, d: 280, year: 1937, kind: 'tower', h: 227, shore: true }),
      Object.assign(at(37.7952, -122.4028), { id: 'sf_transamerica', name: '泛美金字塔', w: 72, d: 72, year: 1972, kind: 'skyscraper', h: 260 }),
      Object.assign(at(37.7897, -122.3969), { id: 'sf_salesforce', name: 'Salesforce 大厦与跨湾转运中心', w: 90, d: 90, year: 2018, kind: 'skyscraper', h: 326 }),
      Object.assign(at(37.7955, -122.3937), { id: 'sf_ferry', name: '旧金山渡轮大厦', w: 200, d: 56, year: 1898, kind: 'hall', h: 75, shore: true }),
      Object.assign(at(37.7793, -122.4193), { id: 'sf_cityhall', name: '旧金山市政厅', w: 140, d: 110, year: 1915, kind: 'palace', h: 94 }),
      Object.assign(at(37.8080, -122.4177), { id: 'sf_wharf', name: '渔人码头与 39 号码头', w: 260, d: 120, year: 1970, kind: 'garden', shore: true }),
      Object.assign(at(37.8270, -122.4230), { id: 'sf_alcatraz', name: '恶魔岛历史遗址', w: 160, d: 90, year: 1970, kind: 'castle', shore: true }),
      Object.assign(at(37.7840, -122.4015), { id: 'sf_moscone', name: '莫斯康会展中心', w: 240, d: 150, year: 1981, kind: 'expo' }),
      Object.assign(at(37.7786, -122.3893), { id: 'sf_oracle', name: '甲骨文海滨棒球场', w: 230, d: 210, year: 2000, kind: 'stadium', shore: true }),
      Object.assign(at(37.7680, -122.3877), { id: 'sf_chase', name: '大通中心球馆（勇士主场）', w: 210, d: 190, year: 2019, kind: 'stadium', shore: true }),
      Object.assign(at(37.7516, -122.2005), { id: 'sf_coliseum', name: '奥克兰体育馆与甲骨文球馆', w: 300, d: 240, year: 1970, kind: 'stadium' }),
      Object.assign(at(37.8719, -122.2585), { id: 'sf_ucb', name: '加州大学伯克利分校（萨瑟钟楼）', w: 320, d: 240, year: 1970, kind: 'campus', h: 94 }),
      Object.assign(at(37.7678, -122.3910), { id: 'sf_ucsf_mb', name: 'UCSF 教会湾生命科学园', w: 280, d: 220, year: 2003, kind: 'campus' }),
      Object.assign(at(37.7700, -122.4687), { id: 'sf_deyoung', name: '笛洋美术馆与加州科学院', w: 220, d: 150, year: 1970, kind: 'hall' }),
    ],
    facilities: [
      // 双图内国际机场 + 南缘硅谷门户
      { id: 'sf_sfo', n: '旧金山国际机场（SFO）', t: 'air', at: ll(37.6152, -122.3899), rw: [ll(37.6287, -122.3934), ll(37.6135, -122.3571)], y0: 1970,
        pax: [[1970, 3.8], [1985, 6.8], [2000, 10.6], [2019, 15.2], [2020.3, 4.2], [2025, 14.0], [2040, 16.5]], note: '北美西岸主要跨太平洋航空枢纽。' },
      { id: 'sf_oak', n: '奥克兰国际机场（OAK）', t: 'air', at: ll(37.7126, -122.2197), rw: [ll(37.7212, -122.2484), ll(37.7024, -122.2169)], y0: 1970,
        pax: [[1970, 0.8], [1990, 2.0], [2005, 3.8], [2019, 3.6], [2024, 3.2], [2040, 4.2]], note: '东湾重要客货运机场。' },
      { id: 'sf_silicon_ext', n: '硅谷与圣何塞走廊（南缘接驳）', t: 'rail', at: ll(37.5760, -122.3450), ext: ['S', 34], y0: 1975,
        pax: [[1975, 2.4], [1990, 5.2], [2005, 7.6], [2019, 9.8], [2025, 9.2], [2040, 11.0]], note: '经半岛走廊南下帕洛阿尔托、山景城与硅谷核心。' },
      // 铁路与渡轮枢纽
      { id: 'sf_4king', n: '旧金山 4 街国王街站（Caltrain 终点）', t: 'rail', at: rlAt('旧金山 4 街国王街站', 37.7764, -122.3943), pax: [[1970, 2.2], [1995, 3.6], [2019, 6.2], [2025, 5.8]] },
      { id: 'sf_millbrae_r', n: '密尔布雷空铁换乘站', t: 'rail', at: rlAt('密尔布雷', 37.5998, -122.3867), pax: [[1970, 1.2], [2003, 3.4], [2024, 4.2]] },
      { id: 'sf_emery_r', n: '埃默里维尔美铁站', t: 'rail', at: rlAt('埃默里维尔', 37.8404, -122.2918), y0: 1993, pax: [[1993, 1.2], [2015, 2.2]] },
      { id: 'sf_ferry_p', n: '旧金山渡轮大厦码头', t: 'port', lm: 'sf_ferry', pax: [[1970, 1.6], [2000, 2.8], [2019, 4.2], [2025, 3.8]] },
      // 商圈、商务区、场馆、高校、景点与医院
      { id: 'sf_fidi', n: '旧金山金融区与市场街', t: 'cbd', lm: 'sf_transamerica', w: [[1970, 0.088], [2010, 0.095]] },
      { id: 'sf_soma_cbd', n: '南市场街科技总部区', t: 'cbd', lm: 'sf_salesforce', y0: 1998, w: [[1998, 0.032], [2018, 0.082]] },
      { id: 'sf_union_sq', n: '联合广场与唐人街商圈', t: 'shop', at: stAt('联合广场', 37.7879, -122.4075), tour: true, w: 0.064 },
      { id: 'sf_oak_cbd', n: '奥克兰市中心与梅里特湖', t: 'cbd', at: stAt('奥克兰市中心 12 街', 37.8037, -122.2715), w: [[1970, 0.056], [2015, 0.068]] },
      { id: 'sf_wharf_f', n: '渔人码头与 39 号码头', t: 'scenic', lm: 'sf_wharf', tour: true, w: 0.054 },
      { id: 'sf_ggb_f', n: '金门大桥南端观景区', t: 'scenic', lm: 'sf_ggbridge', tour: true, w: 0.044 },
      { id: 'sf_ggp_f', n: '金门公园博物馆区', t: 'park', lm: 'sf_deyoung', tour: true, w: 0.036 },
      { id: 'sf_moscone_f', n: '莫斯康会展中心', t: 'venue', lm: 'sf_moscone', y0: 1981, tour: true, w: 0.042 },
      { id: 'sf_oracle_f', n: '甲骨文海滨球场', t: 'stadium', lm: 'sf_oracle', y0: 2000, w: 0.032 },
      { id: 'sf_chase_f', n: '大通中心球馆', t: 'stadium', lm: 'sf_chase', y0: 2019, w: 0.036 },
      { id: 'sf_coliseum_f', n: '奥克兰体育馆', t: 'stadium', lm: 'sf_coliseum', w: 0.028 },
      { id: 'sf_ucb_f', n: '加州大学伯克利分校', t: 'uni', lm: 'sf_ucb', w: 0.056 },
      { id: 'sf_sfsu_f', n: '旧金山州立大学', t: 'uni', at: stAt('旧金山州立大学', 37.7219, -122.4782), w: 0.036 },
      { id: 'sf_ucsf_p', n: 'UCSF 帕纳萨斯医学中心', t: 'hosp', at: ll(37.7631, -122.4586), w: 0.052 },
      { id: 'sf_ucsf_m', n: 'UCSF 教会湾医院与园区', t: 'hosp', lm: 'sf_ucsf_mb', y0: 2003, w: [[2003, 0.030], [2015, 0.052]] },
    ],
    districtLabels: [],
    tourism: [[1970, 0.8], [1985, 1.2], [1989.8, 0.9], [1995, 1.5], [2005, 1.8], [2019, 2.3], [2020.3, 0.7], [2025, 2.1], [2040, 2.4]],
    events: [
      { y: 1970, m: 1, tag: '史实', title: '1970 年的旧金山湾区', desc: '全湾尚无跨海捷运，海湾大桥早晚水泄不通；你可以从零规划 BART 跨湾隧道，并协同 Muni 轻轨电车服务旧金山半岛。' },
      { y: 1972, m: 9, tag: '史实', title: '史实背景：BART 东湾首段与泛美金字塔落成', desc: '260 米高的泛美金字塔刷新旧金山天际线；同年真实 BART 在东湾试运行（本局线路完全由你自主规划）。' },
      { y: 1974, m: 9, tag: '史实', title: '跨湾通勤激增 · 市场街改造', desc: '旧金山金融区与东湾两岸通勤联系日益紧密，市场街成为全湾最繁忙的公交与轨道干道。', fx: { grow: { region: ['sf_old_core', 'oakland', 'berkeley'], jobs: 1.35, years: 8 } } },
      { y: 1981, m: 12, tag: '史实', title: '莫斯康会展中心启用', desc: '南市场街大型地下会展中心开幕，带动全球科技与商务大会落户旧金山。' },
      { y: 1995, m: 9, tag: '史实', title: '市场街 F 线历史复古电车全线重开', desc: '内河码头双层高架拆除后，集齐全球经典涂装的复古有轨电车沿市场街与滨海大道开进渔人码头，成为旧金山名片。', task: { id: 'sf-e1', type: 'facShare', fac: 'sf_wharf_f', target: 0.20, months: 48, rewardMonths: 1, title: '水岸重生：直抵渔人码头', desc: '滨海高架拆除后渔人码头与内河码头重焕光彩，让前往渔人码头的游客中有 20% 搭乘你的轨道交通。' } },
      { y: 1999, m: 10, tag: '史实', title: '教会湾生命科学城开工 · 互联网第一波热潮', desc: 'UCSF 教会湾新校区动工，旧金山南市场街与硅谷双向通勤大幅跃升。', fx: { grow: { region: ['mission_bay', 'sf_soma'], jobs: 1.8, years: 8 } } },
      { y: 2003, m: 6, tag: '史实', title: '空铁联运时代：SFO 机场与密尔布雷', desc: '半岛跨太平洋航空与硅谷城际通勤持续攀升，直连旧金山国际机场与密尔布雷换乘枢纽势在必行。' },
      { y: 2014, m: 11, tag: '史实', title: '东湾空港提速 · 硅谷科技再度爆发', desc: '奥克兰国际机场捷运与旧金山南市场街摩天总部群相继开工，跨湾高峰运能告急。' },
      { y: 2018, m: 8, tag: '史实', title: 'Salesforce 大厦与跨湾转运中心落成', desc: '326 米高的西岸地标在南市场街落成，与大通中心球馆共同点亮旧金山新天际线。' },
      { y: 2020, m: 3, tag: '史实', title: '新冠肺炎疫情与远程办公转型', desc: '硅谷科技企业大范围转向远程与混合办公，金融区工作日通勤经历显著调整。', fx: { demand: { hw: 0.65, lz: 0.55, hub: 0.35, months: 6, fade: 2 } } },
      { y: 2024, m: 9, tag: '史实', title: '半岛 Caltrain 全面电气化', desc: '旧金山 4 街国王街站至硅谷的百年铁路换装新一代双层电动列车，空铁与城际接驳显著提速。' },
      { y: 2027, m: 1, tag: '模拟', title: '进入模拟发展阶段', desc: '此后人口、道路与片区变化按模拟规则推演，不代表真实历史。' },
    ],
    histTasks: [
      { id: 'sf1', appear: [1970, 6], deadline: [1978, 12], type: 'connect', reward: 48000, title: '市场街黄金脊梁', desc: '沿市场街打造旧金山最繁忙的核心地下干线。连接内河码头、蒙哥马利街、鲍威尔街、市政中心与 16 街教会区。', anchors: [sa('内河码头'), sa('蒙哥马利街'), sa('鲍威尔街'), sa('市政中心'), sa('16 街教会区')] },
      { id: 'sf2', appear: [1971, 6], deadline: [1980, 12], type: 'connect', reward: 56000, title: '跨湾海底隧道：旧金山到奥克兰', desc: '穿越旧金山湾打破海湾大桥拥堵瓶颈。连接内河码头、西奥克兰、奥克兰市中心 12 街与奥克兰 19 街。', anchors: [sa('内河码头'), sa('西奥克兰'), sa('奥克兰市中心 12 街'), sa('奥克兰 19 街')] },
      { id: 'sf3', appear: [1973, 1], deadline: [1982, 12], type: 'connect', reward: 48000, title: '东湾大学城：奥克兰到伯克利与里士满', desc: '把奥克兰主城、加州大学伯克利分校与北翼港城里士满串成一条高速走廊。连接奥克兰 19 街、麦克阿瑟、伯克利市中心与里士满。', anchors: [sa('奥克兰 19 街'), sa('麦克阿瑟'), sa('伯克利市中心'), sa('里士满')] },
      { id: 'sf4', appear: [1974, 6], deadline: [1984, 12], type: 'connect', reward: 46000, title: '半岛南行：教会区到戴利城', desc: '沿教会街走廊穿过格伦公园与巴尔博亚公园直抵戴利城。连接 24 街教会区、格伦公园、巴尔博亚公园与戴利城。', anchors: [sa('24 街教会区'), sa('格伦公园'), sa('巴尔博亚公园'), sa('戴利城')] },
      { id: 'sf5', appear: [1976, 1], deadline: [1986, 12], type: 'connect', reward: 46000, title: '东湾南翼：梅里特湖到圣利安德罗', desc: '从奥克兰市中心向南覆盖水果谷、奥克兰体育馆与圣利安德罗。连接梅里特湖、水果谷、体育馆与圣利安德罗。', anchors: [sa('梅里特湖'), sa('水果谷'), sa('体育馆'), sa('圣利安德罗')] },
      { id: 'sf6', appear: [1979, 1], deadline: [1988, 12], type: 'connect', reward: 44000, title: 'Muni 西部走廊：市政中心到西门与日落区', desc: '用 Muni 轻轨电车或地铁穿行双子峰隧道，把范内斯、卡斯特罗、西门与旧金山州立大学接入线网。', anchors: [sa('市政中心'), sa('卡斯特罗'), sa('西门'), sa('旧金山州立大学')] },
      { id: 'sf7', appear: [1983, 1], deadline: [1994, 12], type: 'coverage', target: 0.28, reward: 56000, title: '覆盖湾区近三成人口', desc: '步行 15 分钟可达捷运或轻轨电车车站的人口不低于全图人口的 28%。' },
      { id: 'sf8', appear: [1992, 1], deadline: [2004, 12], type: 'connect', reward: 58000, title: '飞抵 SFO 国际机场与密尔布雷', desc: '从戴利城继续南延直达旧金山国际机场（SFO）与密尔布雷 Caltrain 枢纽。连接戴利城、南旧金山、旧金山国际机场与密尔布雷。', anchors: [sa('戴利城'), sa('南旧金山'), sa('旧金山国际机场'), sa('密尔布雷')] },
      { id: 'sf9', appear: [2002, 1], deadline: [2014, 12], type: 'connect', reward: 50000, title: '教会湾生命科学与大通中心', desc: '配合教会湾老货场重生与 UCSF 医学园，把旧金山 4 街国王街站、大通中心（UCSF）与内河码头连成一线。', anchors: [sa('内河码头'), sa('旧金山 4 街国王街站'), sa('大通中心（UCSF）')] },
      { id: 'sf10', appear: [2008, 1], deadline: [2018, 12], type: 'connect', reward: 48000, title: '东湾空港接驳：体育馆到奥克兰机场', desc: '打通东湾最后一公里航空接驳，连接体育馆与奥克兰国际机场。', anchors: [sa('体育馆'), sa('奥克兰国际机场')] },
      { id: 'sf11', appear: [2012, 1], deadline: [2024, 12], type: 'connect', reward: 54000, title: '旧金山中央地铁：直抵唐人街', desc: '穿透繁华老城地下，把旧金山 4 街国王街站、莫斯康中心、联合广场与华埠-白兰串成南北新动脉。', anchors: [sa('旧金山 4 街国王街站'), sa('莫斯康中心'), sa('联合广场'), sa('华埠-白兰')] },
    ].map(function (t) { if (t.anchors) t.anchors = t.anchors.filter(Boolean); return t; }),
    dynTasks: [
      { id: 'sfd1', from: [1978, 1], to: [2005, 12], type: 'connect', months: 36, reward: 36000, title: '翻越东湾山岭：麦克阿瑟到奥林达', desc: '伯克利丘陵以东的住宅谷地每天涌入旧金山上班。连接麦克阿瑟、罗克里奇与奥林达。', anchors: [sa('麦克阿瑟'), sa('罗克里奇'), sa('奥林达')] },
      { id: 'sfd2', from: [1988, 1], to: [2022, 12], type: 'connect', months: 36, reward: 38000, title: '金门北岸梦想：旧金山到索萨利托', desc: '弥补历史上 BART 未跨金门海峡的遗憾，跨越金门海峡连接普雷西迪奥门户与索萨利托。', anchors: [sa('市政中心'), anchor('普雷西迪奥', 37.7985, -122.4410, 4), anchor('索萨利托', 37.8590, -122.4850, 4)] },
      { id: 'sfd3', from: [1995, 1], to: [2025, 12], type: 'connect', months: 36, reward: 36000, title: '穿城吉里大道与金门公园', desc: '列治文区与金门公园北缘长期缺乏大容量轨道。连接范内斯、吉里中段与金门公园。', anchors: [sa('范内斯'), anchor('吉里大道', 37.7810, -122.4600, 4), anchor('海洋海滩', 37.7755, -122.5070, 4)] },
    ].map(function (t) { t.anchors = t.anchors.filter(Boolean); return t; }),
    taskNote: '历史主题任务参考旧金山湾区 1970 年起的发展脉络（市场街、BART 跨湾隧道、伯克利与东湾、SFO 与 OAK 双机场、教会湾与唐人街中央地铁），不要求复刻真实线位。',
    scenarios: [
      { id: 'sf-sc1', theme: '旧金山：跨海工程', title: '掘通跨湾海底隧道', type: 'budgetConnect', from: [1970, 1], to: [1986, 12], months: 60, rewardMonths: 3, budgetX: 1.65,
        anchors: [['蒙哥马利街', 3], ['内河码头', 3], ['西奥克兰', 3], ['奥克兰市中心 12 街', 3]],
        desc: '旧金山湾隔断了西岸金融核心与东湾住区。用有限预算修通跨湾海底或跨海通道，把蒙哥马利街、内河码头、西奥克兰与奥克兰市中心 12 街连成一线。',
        tips: ['从内河码头直指西奥克兰是跨旧金山湾最短直线，能大幅节省水下造价', '东岸可顺势在奥克兰 12 街分叉通往伯克利与奥克兰南翼', '市场街内河码头到市政中心可与 Muni 电车形成双层共廊换乘'] },
      { id: 'sf-sc2', theme: '旧金山：双核都心', title: '加密市场街与老城轨网', type: 'regionCov', from: [1980, 1], to: [2026, 12], months: 66, rewardMonths: 3,
        regions: ['sf_old_core', 'sf_soma'], areaName: '旧金山金融区、唐人街与南市场街', target: 0.72,
        desc: '金融区、唐人街与南市场街是全湾密度最高的核心。结合地下大运量捷运与低造价 Muni 轻轨电车，让核心区 72% 以上居民步行可达车站。',
        tips: ['市场街主干之外，向北延入联合广场、唐人街与渔人码头可显著拉高覆盖率', 'Muni 轻轨电车（tram 制式）能沿街低成本补充南市场街与教会湾支线', '金融区与唐人街保护区内注意控制地下大站数量以防预算超支'] },
    ],
    dataNote: [
      ['真实地理', 'hist', '旧金山湾与太平洋海岸线、金门海峡、金银岛、恶魔岛、海湾大桥与金门大桥、道路、Caltrain 与美铁走廊、保护区与 117 座真实车站名来自 OpenStreetMap（© OpenStreetMap 贡献者，ODbL 1.0），按 250 m 网格投影并转为简体中文。'],
      ['史实参考', 'hist', '1972/1974 BART 跨湾通车背景、1972 泛美金字塔、1981 莫斯康中心、1989 洛马普列塔大地震、1995 F 线复古电车、1999 教会湾 UCSF、2003 SFO 延伸、2018 Salesforce 大厦与 2022 中央地铁。'],
      ['估算', 'est', '1970 年人口与就业分布、增长曲线、Muni 公交与缆车比重、SFO/OAK 机场与硅谷走廊客流、造价、拨款、票价与美元经营参数。'],
      ['模拟', 'sim', '2026 年之后的发展、居民出行选择、道路拥堵、客流与财政结果。真实的 BART 与 Muni Metro 线路不会自动出现。'],
      ['', '', '本图为非商业社区改版地图，模拟结果不得作为真实旧金山湾区交通规划预测。'],
    ],
    // 线路配色参考旧金山 BART 五色（黄、蓝、绿、红、橙）与 Muni 红色
    lineColorsNice: ['#009bda', '#ffd200', '#4db848', '#ed1c24', '#f7931d', '#d62828', '#8b5a2b', '#7b4397', '#00acc1', '#5a6b7c'],
  };

  data.places = (G.places || []).map(function (p) { return [p[0], p[1], p[2], p[3]]; });
  for (const lm of data.landmarks) lm.real = true;

  const US_INF = [[1970, 0.058], [1974, 0.11], [1976, 0.058], [1979, 0.113], [1982, 0.061], [1984, 0.04], [1991, 0.032], [2000, 0.03], [2009, 0.015], [2015, 0.02], [2021, 0.058], [2024, 0.03], [2030, 0.022]];

  (CM.MAP_LIST = CM.MAP_LIST || []).push({
    id: 'sf', name: '旧金山', title: '旧金山 · 1970', sub: '真实地理 · 1970 年起 · 美元 · BART 捷运与 Muni 电车 · 社区扩展',
    desc: '从 1970 年跨湾捷运通车前夜的旧金山湾区开始：掘通旧金山湾海底隧道连起金融区、奥克兰与伯克利，用 Muni 轻轨电车穿行市场街与渔人码头，经受 1989 洛马普列塔大地震考验，接通 SFO 与 OAK 双国际机场、教会湾生命科学城与唐人街中央地铁。',
    facts: [['范围', '37 km × 41 km'], ['起始', '1970 年'], ['人口', '约 196 万'], ['货币', '美元（USD）'], ['制式', '捷运 + Muni 电车'], ['模式', '经营挑战 / 自由建造']],
    modes: ['challenge', 'free'], kind: 'real', mapVersion: 1,
    region: '美国', tagline: '海底穿旧金山湾，串联金门、东湾与双机场', difficulty: 3, tags: ['无地铁开局', '跨海工程', '地铁与电车', '地震考验', '社区扩展'],
    intro: '1970 年的旧金山湾区，金门大桥与海湾大桥横卧碧海，跨湾车流早已不堪重负，而世界瞩目的 BART 宽轨捷运尚未正式通车。开局你可以同时运用大运量跨湾捷运（BART 式样）与低造价 Muni 轻轨电车（tram 制式），从零贯通旧金山湾海底隧道、串联奥克兰、伯克利与半岛机场。此后半个世纪，你将直面 1989 年洛马普列塔 6.9 级大地震的冲击，见证内河码头高架拆除后的水岸重生、教会湾旧货场变身生命科学园，并承接硅谷浪潮涌入南市场街与唐人街的超级客流。',
    features: [
      ['bridge', '旧金山湾跨湾隧道与金门海峡', '6 km 宽海湾造价高昂，却一举解锁旧金山与奥克兰、伯克利双岸通勤大动脉'],
      ['tram', 'BART 宽轨捷运 + Muni 轻轨电车', '大运量跨湾捷运负责高速跨海与机场干线；Muni 电车兼顾市场街地下与坡道街区'],
      ['wave', '1989 洛马普列塔大地震', '强震重创滨海高架与海湾大桥，轨道线网成为灾后城市生命线并见证水岸新生'],
      ['plane', 'SFO / OAK 双国际机场 + 硅谷南缘', '两座国际机场均在图内，南缘衔接硅谷与圣何塞走廊'],
    ],
    highlights: [[1972, '泛美金字塔落成 · BART 东湾背景'], [1974, '跨湾海底通勤时代'], [1981, '莫斯康会展中心启用'], [1989, '洛马普列塔 6.9 级大地震'], [1995, '市场街 F 线复古电车重开'], [1999, '教会湾 UCSF 动工'], [2003, 'SFO 机场空铁联运'], [2018, 'Salesforce 大厦与大通中心']],
    geo: G, data: data,
    econ: { devOffset: 28, money: 0.14 },
    cfg: {
      W: 148, H: 164, ZONE: 4, START: { y: 1970, m: 1, d: 1, minute: 360 },
      systems: {
        list: ['metro', 'tram'], def: 'metro',
        metro: { name: '捷运（BART）', short: '捷运', tip: '全立交、大运量高速跨湾捷运（BART 式样）：适合跨旧金山湾、东湾走廊与机场干线' },
        tram: { name: 'Muni 轻轨电车', short: '电车', tip: '兼具市场街地下快行与旧金山街区路面行驶能力的轻轨电车：沿街拆迁极低、车站便宜，适合半岛支线与滨海观光', from: 1970, carsBySize: { S: 1, M: 1, L: 2, XL: 2 }, carCap: 230, vmaxK: 0.65, dwell: 20, maxKmh: 70, track: { underground: 0.85, surface: 0.35, elevated: 0.68 }, station: { underground: 0.45, surface: 0.22, elevated: 0.42 }, stationOps: 0.34, street: 0.03, stopFoot: 0.1, level: true, minRK: 0.25 },
      },
      workWeek: { sat: [[1970, 0.18], [1995, 0.13], [2020, 0.11]], school: [[1970, 0]] },
      growth: Object.assign({}, CM.CFG.growth, {
        popCurve: [[1970, 1.96e6], [1980, 2.02e6], [1990, 2.15e6], [2000, 2.30e6], [2010, 2.40e6], [2019, 2.62e6], [2023, 2.52e6], [2026, 2.56e6], [2040, 2.68e6], [2300, 2.75e6]],
        histEnd: 2026,
        jobsRatio: [[1970, 0.48], [1985, 0.51], [2000, 0.54], [2015, 0.58], [2026, 0.57]],
      }),
      money: { code: 'USD', unit: '美元', wan: '万美元', yi: '亿美元', sym: '$' },
      econBase: 1970,
      cost: Object.assign({}, CM.CFG.cost, {
        trackPerKm: { underground: 2600, surface: 600, elevated: 1100 },
        riverPerKm: { underground: 4800, surface: 3200, elevated: 3600 },
        hillPerKm: 1200, protectedPerKm: 1100,
        station: { underground: { S: 2200, M: 3400, L: 5200 }, elevated: { S: 750, M: 1100, L: 1700 }, surface: { S: 380, M: 600, L: 950 } },
        demolishPerCell: 6000,
        inflation: US_INF,
      }),
      ops: Object.assign({}, CM.CFG.ops, { carKmCost: 0.00026, stationDaily: { S: 0.25, M: 0.45, L: 0.78 }, inflation: [[1970, 0.055], [1983, 0.035], [2000, 0.028], [2021, 0.05], [2025, 0.028]] }),
      road: Object.assign({}, CM.CFG.road, { capGrowth: [[1970, 1.15], [1985, 1.3], [1990, 1.22], [2005, 1.32], [2015, 1.35], [2030, 1.32]] }),
      fareDefault: { mode: 'flat', flat: 0.50 }, fareRange: { min: 0, max: 4, step: 0.05, scale: true },
      economy: Object.assign({}, CM.CFG.economy, {
        startFunds: 44000,
        grantBase: [[1970, 2300], [1978, 3400], [1988, 4800], [1998, 6600], [2008, 8600], [2018, 11400], [2026, 13800], [2050, 19500]],
        debtLimit: -30000, rewardScale: 0.16,
        bonds: { local: { rate: [[1970, 0.062], [1981, 0.115], [1987, 0.075], [1995, 0.06], [2003, 0.045], [2012, 0.032], [2020, 0.022], [2023, 0.042], [2040, 0.035]], quotaMonths: 6, capMonths: 30 }, ct: { spread: 0.012, quotaMonths: 4, capMonths: 18 }, term6: 0.003 },
      }),
      macro: {
        area: '地图范围（旧金山、奥克兰、伯克利与北半岛）', region: '美国',
        gdp0: 2600000, revRatio: [[1970, 0.075], [1990, 0.085], [2010, 0.10], [2025, 0.105]], revElastic: 1.3,
        prod: [[1970, 0.022], [1980, 0.025], [1995, 0.036], [2002, 0.024], [2012, 0.034], [2020, 0.022], [2035, 0.018], [2060, 0.015]],
        infl: US_INF, longRun: { infl: 0.022 }, histEnd: 2026,
        struct: { trade: 0.72, fin: 0.85, ind: 0.45, tour: 0.82, prop: 0.88 },
        events: [
          { id: 'oil1973', y: 1973, m: 10 },
          { id: 'oil1979', y: 1979, m: 1, scale: 0.85 },
          { id: 'loma1989', y: 1989, m: 10, kind: 'local', scope: '本地', title: '洛马普列塔大地震', desc: '海湾大桥与滨海区受损导致短期商业中断，随后灾后重建与滨海更新带动投资。', lv: [-0.012, -0.005, 0.004, 0] },
          { id: 'dotcom1996', y: 1996, m: 6, kind: 'boom', scope: '本地', title: '互联网第一波浪潮', desc: '湾区风险投资与软件创业井喷，旧金山与硅谷就业和财政收入高速攀升。', lv: [0.015, 0.028, 0.032, 0.025, 0] },
          { id: 'dotcom2001', y: 2001, m: 4, scale: 1.5, desc: '互联网泡沫破裂重创旧金山南市场街办公与就业。' },
          { id: 'gfc2008', y: 2008, m: 9, scale: 1.1 },
          { id: 'mobile2012', y: 2012, m: 6, kind: 'boom', scope: '本地', title: '移动互联网与云计算爆发', desc: '大批科技总部云集南市场街与教会湾，旧金山迎来史上最强劲的经济增长周期。', lv: [0.014, 0.022, 0.024, 0.020, 0.015, 0] },
          { id: 'covid2020', y: 2020, m: 3, scale: 1.4, desc: '疫情封控叠加科技业远程办公普及，写字楼空置与通勤客流出现结构性下滑。' },
          { id: 'infl2022', y: 2022, m: 3 },
        ],
      },
    },
    cam: { cx: 68, cy: 70, zoom: 15 },
  });
})(window.CM);
