'use strict';
// 澳门—珠海一体化 · 2000 场景（非商业社区改版，原生「一图两城」dualCity + juris 架构）。
// 地理来自 OpenStreetMap（geo_mz.js，现代数据，含南海与珠江口海岸线、十字门水道、前山水道、澳门半岛、氹仔、路氹城、路环、
// 港珠澳大桥珠澳口岸人工岛、横琴岛、野狸岛、淇澳岛与珠海主城），覆盖 30 km × 37 km。
// 本文件补充 2000 年起（澳门回归次年）的珠澳双城独立人口岗位演化与市界虚线、无地铁开局（现实中珠海尚无地铁、澳门 2019 开通胶轮轻轨）、
// 珠澳大运量地铁 + 澳门轻轨胶轮自动捷运（lrt 制式，2010 解锁）、澳门历史城区世界遗产保护、路氹与横琴粤澳深度合作区崛起、
// 2018 港珠澳大桥东缘直通香港、图内澳门国际机场海上人工岛跑道与 3D 航站楼、西南缘珠海金湾机场与中国航展接驳、
// 澳门国际烟花比赛汇演及人民币统一资金账户经营参数。坐标单位为格（250 m），用 ll(纬度, 经度) 换算。
(function (CM) {
  const G = CM.GEOS && CM.GEOS.mz; if (!G) return;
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
  const MFM_AIR = poly([[22.1650, 113.5750], [22.1650, 113.6000], [22.1340, 113.6000], [22.1340, 113.5750]]);
  const MACAU_OLD = R4(22.2030, 22.1840, 113.5300, 113.5480);
  const PHOENIX_MT = poly([[22.3400, 113.5150], [22.3400, 113.5700], [22.2900, 113.5700], [22.2900, 113.5150]]);
  const HENGQIN_MT = R4(22.1320, 22.0980, 113.4850, 113.5260);
  const HENGQIN_CBD = R4(22.1720, 22.1260, 113.5220, 113.5530);
  const HZMB_ISLAND = R4(22.2150, 22.1960, 113.5620, 113.5880);

  // 背景交通：广珠城际铁路（2012 通抵拱北珠海站）与珠机城际铁路（2020/2024 贯通横琴、长隆与机场方向）
  const BG_LINES = [
    { id: 'mz_guangzhu', kind: 'rail', name: '广珠城际铁路（珠海北—唐家湾—明珠—珠海）', color: '#0066b3', speed: 160, head: [[2012.9, 18], [2020, 12]], y0: [2012, 12],
      stops: [['唐家湾', ...rlAt('唐家湾', 22.3659, 113.5464)], ['明珠', ...rlAt('明珠', 22.2714, 113.5104)], ['前山', ...rlAt('前山', 22.2374, 113.5206)], ['珠海', ...rlAt('珠海', 22.2181, 113.5440)]] },
    { id: 'mz_zhuji', kind: 'rail', name: '珠机城际（珠海—十字门—横琴—珠海长隆）', color: '#009688', speed: 120, head: [[2020.6, 22], [2024.1, 15]], y0: [2020, 8],
      stops: [['珠海', ...rlAt('珠海', 22.2181, 113.5440)], ['湾仔北', ...rlAt('湾仔北', 22.1979, 113.5292)], ['十字门', ...rlAt('十字门', 22.1756, 113.5157)], ['横琴', ...rlAt('横琴', 22.1410, 113.5397)], ['珠海长隆', ...rlAt('珠海长隆', 22.1072, 113.5361)]] },
  ];

  // 路面公交、口岸穿梭巴与海上客轮
  const MODES = [
    { id: 'bus', name: '珠海公交、澳门巴士与口岸发财车', color: '#1b8a5a', share: [[2000, 0.34], [2010, 0.30], [2020, 0.25], [2030, 0.22]] },
    { id: 'ferry', name: '外港/氹仔/九洲港与湾仔口岸客轮', color: '#0077b6', share: [[2000, 0.045], [2012, 0.04], [2019, 0.025], [2030, 0.02]] },
  ];
  const BG_SHARE = [2000, 2005, 2010, 2015, 2020, 2025, 2030].map(function (y) { return [y, +MODES.reduce(function (s, m) { return s + CM.U.interp(m.share, y); }, 0).toFixed(3)]; });

  const data = {
    traits: [
      { use: 'dualCity', star: true, icon: 'bridge', label: '珠澳一图两城·深度一体化',
        text: '澳门与珠海同处一张地图并共用统一资金账户，两城按各自人口岗位曲线独立演化、随横琴合作区与新口岸启用加速跨境融合',
        why: '澳门与珠海陆海紧邻、口岸相连：2000 年起拱北/关闸即是全国客流第一陆路口岸，2018 港珠澳大桥、2021 青茂口岸与横琴粤澳深度合作区、2024 澳门轻轨横琴线把两城紧密织为大湾区西岸双核。' },
      { use: 'crossing', star: true, icon: 'bridge', label: '十字门水道、澳氹跨海与港珠澳大桥',
        text: '十字门水道、濠江与珠江口把澳门半岛、氹仔路环、横琴岛与珠海香洲分割开来；跨海隧道与澳氹大桥造价高昂却是珠澳命脉',
        why: '澳门半岛与氹仔靠嘉乐庇总督大桥、友谊大桥、西湾大桥及 2024 澳门大桥相连，澳门与横琴由莲花大桥及海底隧道贯通，跨海通道决定全网成败。' },
      { use: 'conserve', level: 'heavy', star: true, icon: 'building', label: '澳门历史城区世界遗产保护',
        text: '大三巴牌坊、议事亭前地、妈阁庙与葡式老街区 2005 年列入世界遗产，街道极窄且严禁高架切割，干线轨交必须深埋地下',
        regions: ['macau_old'],
        guards: ['mz_stpaul', 'mz_ama'],
        why: '澳门半岛历史城区人口密度位居世界前列且古迹密集，现实中澳门轻轨先通氹仔与妈阁，半岛段规划始终面临极高文保与地下工程难度。' },
      { use: 'newDistrict', icon: 'building', label: '路氹填海金光大道与横琴粤澳深合区',
        text: '路氹填海将氹仔与路环连成世界级休闲会展中心；西岸横琴从荒岛跃升为粤澳深度合作区、澳门大学新校区与长隆旅游度假区',
        why: '2007 年威尼斯人揭开路氹城盛世，2009 年横琴开发、2013 年澳门大学横琴校区、2014 年长隆海洋王国与 2021 年深合区挂牌彻底改写了珠澳空间版图。' },
      { use: 'foresight', level: 'mid', icon: 'flag', label: '横琴粤澳深度合作区提前布局',
        id: 'mz-hengqin', at: 'mz_hengqin_port', ym: [2021, 9], before: 2018, r: 6, region: 'zh_hengqin_cbd', title: '横琴粤澳深度合作区正式挂牌',
        hit: '横琴粤澳深度合作区迎来「澳门新街坊」、跨境金融与科创企业蜂拥进驻，早已通车的{st}站让琴澳通勤实现真正同城化！',
        miss: '横琴金融岛与口岸人潮骤增，可跨境轨道尚未打通，莲花大桥与横琴大桥早晚高峰排起长龙。',
        why: '2021 年 9 月横琴粤澳深度合作区管理机构正式揭牌，2024 年 12 月澳门轻轨横琴线海底隧道通车实现莲花站至横琴口岸两分钟直达。' },
      { use: 'foresight', level: 'light', icon: 'flag', label: '港珠澳大桥珠澳口岸人工岛提前布局',
        id: 'mz-hzmb', pos: ll(22.2045, 113.5745), ym: [2018, 10], before: 2016, r: 6, region: 'macau_zone_a', title: '港珠澳大桥正式通车',
        hit: '世界最长跨海大桥一桥飞架伶仃洋，早已修抵口岸人工岛与新城 A 区的{st}站让赴港与入境旅客一步无缝换乘！',
        miss: '港珠澳大桥通车带来滚滚跨境车流与金巴客流，口岸人工岛却缺乏轨道直达，接驳巴士大排长龙。',
        why: '2018 年 10 月港珠澳大桥通车，珠澳口岸人工岛成为连接香港、澳门与珠海的国家级海陆门户。' },
      { use: 'roadTransit', icon: 'bus', label: '口岸接驳巴与情侣路车潮', text: '拱北口岸、关闸与横琴口岸每日涌入数十万跨境通勤族与游客，公交与度假村穿梭巴士承担庞大运量',
        why: '珠澳两地早晚跨境上班族、学童与游客潮汐性极强，大运量轨道与胶轮轻轨能立竿见影分流口岸压力。' },
      { use: 'modeChart', existing: true, why: '珠澳公交、穿梭巴与客轮比重为估算。' },
      { use: 'portal', label: '港珠澳大桥香港口岸（东缘）与珠海金湾机场（西南缘）',
        why: '2018 年东缘经港珠澳大桥直连香港大屿山与香港国际机场；西南缘通往珠海金湾机场（ZUH）与中国国际航展中心。' },
      { use: 'tourism', icon: 'camera', label: '世界旅游休闲中心与珠海滨海长隆',
        text: '大三巴、路氹城综合度假区、澳门格兰披治大赛车、澳门国际烟花节、横琴长隆海洋王国与珠海大剧院日月贝全年游客云集',
        why: '澳门与横琴—珠海共同构成世界级旅游休闲与会展目的地，节假日与暑期客流弹性极大。' },
      { use: 'scenic', label: '凤凰山与大横琴山森林公园', why: '珠海主城北侧凤凰山与横琴岛中部大横琴山为生态保护山体，地面不可开发，可地下隧道穿越。' },
      { use: 'finance', flavor: 'mz' },
    ],
    city: '澳门—珠海', festivals: ['spring', 'lantern', 'mzfireworks', 'guoqing'],
    riverName: '十字门水道', seaName: '南海与珠江口', hsrYear: 2012,
    roadsAtStart: true,
    // 原生「一图两城」配置（js/juris.js）：珠海（zh）与澳门（mc）各自独立演化人口岗位，共用资金账户无缝跨城修轨
    juris: {
      open: true,
      list: [
        { id: 'zh', name: '珠海', sys: '珠海轨道', cost: 1, ops: 1, fare: 1, generic: true,
          pop: [[2000, 1.05e6], [2005, 1.24e6], [2010, 1.44e6], [2015, 1.66e6], [2020, 2.22e6], [2026, 2.52e6], [2035, 2.80e6], [2050, 3.00e6], [2300, 3.10e6]],
          jobs: [[2000, 0.50], [2010, 0.54], [2020, 0.58], [2030, 0.60]] },
        { id: 'mc', name: '澳门', sys: '澳门轻轨', cost: 1, ops: 1, fare: 1, generic: true, bridgeYear: 2000,
          pop: [[2000, 4.32e5], [2005, 4.84e5], [2010, 5.52e5], [2015, 6.47e5], [2020, 6.83e5], [2026, 6.92e5], [2035, 7.20e5], [2050, 7.40e5], [2300, 7.55e5]],
          jobs: [[2000, 0.56], [2010, 0.62], [2020, 0.66], [2030, 0.68]] },
      ],
      def: 'zh',
      cross: [[2000, 0.34], [2008, 0.44], [2014, 0.54], [2018, 0.62], [2021, 0.72], [2025, 0.82], [2040, 0.88]],
      hubCross: 1,
    },
    stages: [[2007, '回归新篇与珠澳起步'], [2014, '路氹盛世与横琴启航'], [2019, '大桥通车与轻轨开跑'], [2024, '横琴深合区与澳珠同城']], stageLast: '大湾区西岸一体化时代',
    eras: [
      { id: 'mz-e1', from: 2000, name: '回归新篇与珠澳起步', tag: '史实',
        summary: '史实：1999 年 12 月澳门回归，2000 年莲花大桥通车开启琴澳陆路直连；此时珠海尚无地铁与城际铁路，澳门也未建轻轨，拱北—关闸成为全中国最繁忙陆路口岸；2005 年澳门历史城区列入世界遗产。估算：珠海香洲吉大与澳门半岛人口就业高度密集。',
        grow: { pop: { zh_gongbei_jida: 1.35, zh_xiangzhou: 1.3, zh_qianshan: 1.45, zh_nanping_wanzai: 1.5, macau_peninsula: 1.2, taipa_cotai: 1.65 },
          jobs: { zh_gongbei_jida: 1.45, macau_peninsula: 1.35, taipa_cotai: 1.9, zh_xiangzhou: 1.25 } },
        demand: { decayHW: 0.96 },
        corridors: [{ a: 'zh_gongbei_jida', b: 'macau_peninsula', f: 1.35 }, { a: 'zh_xiangzhou', b: 'zh_gongbei_jida', f: 1.25 }, { a: 'macau_peninsula', b: 'taipa_cotai', f: 1.3 }],
        goals: [{ id: 'mz-g1', type: 'connect', months: 48, reward: 48000, title: '双城门户一线牵：拱北珠海站到澳门半岛与妈阁', desc: '跨越关闸/拱北口岸，把珠海拱北门户、大三巴老城外缘与妈阁串联起来。连接珠海站、大三巴（新马路）与妈阁。', anchors: [sa('珠海'), anchor('大三巴（新马路）', 22.1965, 113.5415, 3), sa('妈阁')].filter(Boolean) }] },
      { id: 'mz-e2', from: 2008, name: '路氹金光大道、广珠城际与横琴开发', tag: '史实',
        summary: '史实：路氹城综合度假村与会展中心连片落成，澳门跃居全球顶级文旅中心；2009 年国务院批复横琴总体发展规划，2012 年广珠城际直抵拱北珠海站，2013 年澳门大学迁入横琴新校区，2014 年横琴长隆海洋王国开园，2016 年珠海大剧院「日月贝」亮相。估算：路氹、横琴与唐家湾高新区双双爆发。',
        grow: { pop: { taipa_cotai: 2.2, zh_hengqin_cbd: 2.8, zh_hengqin: 2.4, zh_tangjiawan: 2.1, zh_nanping_wanzai: 1.7, zh_west: 1.8, macau_old: 0.7 },
          jobs: { taipa_cotai: 2.8, zh_hengqin_cbd: 3.0, zh_tangjiawan: 2.1, zh_gongbei_jida: 1.45, zh_nanping_wanzai: 1.6 } },
        demand: { lz: 1.18, hub: 1.16, decayHW: 1.06 },
        corridors: [{ a: 'taipa_cotai', b: 'zh_hengqin_cbd', f: 1.35 }, { a: 'zh_tangjiawan', b: 'zh_xiangzhou', f: 1.25 }],
        goals: [{ id: 'mz-g2', type: 'connect', months: 48, reward: 54000, title: '氹仔与路氹轻轨骨干', desc: '可用 2010 年解锁的澳门轻轨（lrt 制式）或地铁，连接海洋、排角、路凼东、科大、澳门机场与凼仔码头。', anchors: [sa('海洋'), sa('排角'), sa('路凼东'), sa('澳门机场'), sa('凼仔码头')].filter(Boolean) }] },
      { id: 'mz-e3', from: 2018, name: '港珠澳大桥、横琴深合区与澳珠同城', tag: '史实',
        summary: '史实：2018 年 10 月港珠澳大桥通车，珠澳直通香港；2019 年 12 月澳门轻轨氹仔线通车，2020 年珠机城际一期至长隆；2021 年青茂 24 小时口岸与横琴粤澳深度合作区正式落地；2023—2024 年澳门轻轨跨海通抵妈阁、石排湾与横琴口岸！估算：澳珠跨境通勤与文旅双双迈入高峰。',
        grow: { pop: { zh_hengqin_cbd: 2.6, macau_zone_a: 3.2, zh_hengqin: 2.2, zh_tangjiawan: 1.8, zh_west: 2.1, zh_nanping_wanzai: 1.6 },
          jobs: { zh_hengqin_cbd: 2.8, macau_zone_a: 2.4, taipa_cotai: 1.7, zh_tangjiawan: 1.8, zh_gongbei_jida: 1.35 } },
        demand: { lz: 1.25, hub: 1.28, decayHW: 1.14 },
        corridors: [{ a: 'zh_hengqin_cbd', b: 'taipa_cotai', f: 1.4 }, { a: 'macau_zone_a', b: 'zh_gongbei_jida', f: 1.3 }] },
      { id: 'mz-e4', from: 2027, name: '模拟未来', tag: '模拟',
        summary: '模拟：此后的发展按模型推演，不代表真实历史。估算：横琴深合区、澳门新城与珠海高新区/西部生态新城继续融合壮大。',
        grow: { pop: { zh_hengqin_cbd: 1.6, macau_zone_a: 1.6, zh_west: 1.7, zh_tangjiawan: 1.5 }, jobs: { zh_hengqin_cbd: 1.7, taipa_cotai: 1.4, zh_tangjiawan: 1.5 } },
        demand: { lz: 1.2, hub: 1.22 } },
    ],
    briefing: {
      lead: '这是一张「一图两城」的珠澳一体化地图：陆海相连的澳门特别行政区与珠海市同框演化，共享同一笔轨道建设预算！现实中珠海尚无地铁，澳门于 2019 年开通全自动胶轮轻轨。从 2000 年回归次年起步，你将跨越拱北/关闸、十字门水道与澳氹海峡，在保护澳门世界遗产老城的同时，规划大运量珠澳地铁与 2010 年解锁的澳门轻轨（lrt 制式），迎接 2018 港珠澳大桥、横琴粤澳深度合作区与世界级文旅盛世！',
      modes: [
        ['metro', '珠澳大运量地铁 + 澳门轻轨（2010）', '开局可修建珠澳干线地铁；2010 年起解锁高架/地下全自动胶轮轻轨（lrt 制式），完美适配澳门半岛、氹仔、路氹与横琴口岸！'],
        ['bus', '珠澳公交、穿梭巴与海上客轮', '拱北与横琴口岸穿梭巴士及外港/九洲港客轮在轨网建成前承担跨境大客流。'],
        ['rail', '广珠城际与珠机城际', '2012 年广珠城际通抵拱北珠海站，2020 年珠机城际贯通湾仔、十字门、横琴与珠海长隆。'],
        ['plane', '澳门国际机场 + 港珠澳大桥东缘门户', '图内澳门机场人工岛跑道与 3D 航站楼；2018 东缘接驳港珠澳大桥赴港，西南缘接驳珠海金湾机场与航展中心。'],
      ],
    },
    airport: null,
    linkRoadYears: true,
    bgViz: {
      ferries: [
        { name: '湾仔—澳门内港跨境渡轮', piers: ['湾仔口岸码头', '澳门内港码头'], river: '十字门水道', from: 2000, n: 2, color: '#0077b6', pts: [ll(22.1945, 113.5295), ll(22.1940, 113.5355)] },
        { name: '九洲港—澳门外港海上航线', piers: ['珠海九洲港', '澳门外港码头'], river: '珠江口', from: 2000, n: 2, color: '#0096c7', pts: [ll(22.2405, 113.5915), ll(22.1980, 113.5625)] },
      ],
    },
    bg: {
      name: '珠澳公交、客轮与广珠/珠机城际', share: BG_SHARE, modes: MODES,
      road: [[2000, 0.28], [2012, 0.36], [2024, 0.34]], slow: [[2000, 1.24], [2014, 1.36], [2024, 1.32]],
      speed: [[2000, 16]], wait: [[2000, 11], [2015, 8.5], [2024, 7]],
      fare: [[2000, 2.0], [2012, 3.0], [2024, 4.0]],
      maxShare: 0.76, waitCap: 18, lines: BG_LINES,
    },
    // 澳门国际机场 16/34 海上人工岛跑道（OSM 实测）
    runways: [
      { a: ll(22.13815, 113.59554), b: ll(22.16064, 113.58725), from: 2000 },
    ],
    regions: [
      { id: 'mfm_air', name: '澳门国际机场（MFM）', poly: MFM_AIR, open: null, hub: true, empty: true, juris: 'mc', lockNote: '海上人工岛跑道区不开发，可在西侧航站楼与机场站接驳', note: '1995 年启用的填海人工岛国际机场，紧邻氹仔与路氹城（史实）' },
      { id: 'phoenix_mt', name: '凤凰山森林公园', poly: PHOENIX_MT, scenic: true, relief: 3, open: null, juris: 'zh', note: '横亘香洲与唐家湾之间的生态山脉保护区：地面不能开发，可隧道穿越' },
      { id: 'hengqin_mt', name: '大横琴山森林公园', poly: HENGQIN_MT, scenic: true, relief: 2, open: null, juris: 'zh', note: '横琴岛中央生态绿肺：地面不能开发' },
      // 澳门特别行政区片区（juris: 'mc'）
      { id: 'macau_old', name: '澳门历史城区（大三巴·新马路·妈阁）', poly: MACAU_OLD, open: 2000, plan: 'oldmix', juris: 'mc', island: true, note: '2005 年列入 UNESCO 世界文化遗产的半岛中西古街区（史实）' },
      { id: 'macau_zone_a', name: '澳门新城 A 区与港珠澳大桥口岸岛', poly: HZMB_ISLAND, open: 2018, plan: 'cbd', juris: 'mc', island: true, note: '2018 年随港珠澳大桥启用的填海口岸人工岛与东翼新城（史实）' },
      { id: 'macau_peninsula', name: '澳门半岛（关闸·皇朝·外港·筷子基）', district: ['花地玛堂区', '花王堂区', '大堂区', '望德堂区', '风顺堂区'], open: 2000, plan: 'cbd', juris: 'mc', island: true, note: '全球人口密度最高的半岛城区，涵盖关闸口岸、青茂口岸、南湾金融区与外港码头（史实）' },
      { id: 'taipa_cotai', name: '氹仔与路氹城（金光大道）', district: ['嘉模堂区', '路氹填海区'], open: 2000, plan: 'cbd', juris: 'mc', island: true, note: '澳氹跨海门户、氹仔旧城、世界级综合度假会展区、澳门科技大学与氹仔客运码头（史实）' },
      { id: 'coloane', name: '路环与石排湾', district: ['圣方济各堂区'], open: 2002, plan: 'res', juris: 'mc', island: true, note: '澳门最南端生态绿岛、石排湾公屋社区、离岛协和医院与黑沙海滩（史实）' },
      // 珠海市与横琴粤澳深度合作区片区（juris: 'zh'）
      { id: 'zh_hengqin_cbd', name: '横琴口岸·金融岛·澳门大学', poly: HENGQIN_CBD, open: 2000, plan: 'cbd', juris: 'zh', island: true, note: '十字门中央商务区横琴片区、24 小时横琴口岸与 2013 年启用的澳门大学横琴校区（史实）' },
      { id: 'zh_gongbei_jida', name: '珠海拱北与吉大（情侣路南）', streets: ['拱北街道', '吉大街道'], open: 2000, plan: 'cbd', juris: 'zh', island: true, note: '拱北口岸、广珠城际珠海站、九洲港与吉大金融商贸核（史实）' },
      { id: 'zh_xiangzhou', name: '香洲老城与日月贝（新老香洲·梅华）', streets: ['香湾街道', '狮山街道', '翠香街道', '梅华街道'], open: 2000, plan: 'oldmix', juris: 'zh', note: '珠海市政府、情侣中路、野狸岛珠海大剧院「日月贝」与香洲成熟住区（史实）' },
      { id: 'zh_qianshan', name: '前山与凤山（明珠·上冲）', streets: ['前山街道', '凤山街道'], open: 2000, plan: 'mix', juris: 'zh', note: '前山水道东岸住商走廊、圆明新园与明珠站城际门户（史实）' },
      { id: 'zh_nanping_wanzai', name: '南屏、湾仔与十字门北岸', streets: ['湾仔街道', '南屏镇'], open: 2000, plan: 'resind', juris: 'zh', note: '南屏科技园、华发商都、湾仔口岸与珠海国际会展中心（史实）' },
      { id: 'zh_hengqin', name: '横琴全岛与长隆旅游度假区', streets: ['横琴镇'], open: 2000, plan: 'mix', juris: 'zh', island: true, note: '横琴粤澳深度合作区、澳门新街坊与 2014 年开园的珠海长隆海洋王国（史实）' },
      { id: 'zh_tangjiawan', name: '唐家湾高新区与大学园区', streets: ['唐家湾镇'], open: 2002, plan: 'mix', juris: 'zh', note: '中山大学珠海校区、北师大/北理工珠海校区、唐家古镇与科创高新区（史实）' },
      { id: 'zh_west', name: '珠海西城与洪湾保税区', streets: ['西城街道', '白藤街道', '白蕉镇', '三竈镇'], open: 2008, plan: 'resind', juris: 'zh', island: true, note: '洪湾枢纽、保税区与跨越磨刀门通往金湾、斗门的城市西拓走廊（史实）' },
      // 中山市界外（参考广州—佛山图 foreign 标记，不画珠澳市界且不可设站）
      { id: 'zhongshan_ext', name: '中山坦洲·三乡（本图以外）', streets: ['坦洲镇', '三乡镇', '神湾镇', '五桂山街道', '南朗街道', '板芙镇', '南区街道'], open: null, empty: true, passOnly: true, foreign: true, juris: 'zh', lockNote: '中山市行政范围（珠澳地图以外）：线路可穿过，不能设站' },
      { id: 'wanshan_is', name: '万山海岛保护区', streets: ['桂山镇', '万山镇'], scenic: true, relief: 1, open: null, island: true, juris: 'zh', note: '珠江口外海岛自然保护区' },
    ],
    defaultRegion: { id: 'outer', name: '珠澳外围滨海与湿地', open: 2012, plan: 'res', juris: 'zh', sim: true },
    plans: CM.DATA.plans,
    // 2000 年人口与就业中心（估算，珠海 ~105 万 + 澳门 ~43 万 = ~148 万）
    centers: [
      // 澳门（mc）
      at(22.1965, 113.5415, { pop: 58000, jobs: 118000, r: 0.9 }), // 澳门半岛中区·大三巴·新马路·葡京
      at(22.2085, 113.5485, { pop: 54000, jobs: 72000, r: 0.9 }),  // 关闸·黑沙环·筷子基
      at(22.1895, 113.5535, { pop: 32000, jobs: 68000, r: 0.8 }),  // 皇朝·外港新填海区
      at(22.1565, 113.5565, { pop: 34000, jobs: 56000, r: 1.0 }),  // 氹仔中心·排角·运动场
      at(22.1445, 113.5625, { pop: 18000, jobs: 64000, r: 1.0 }),  // 路氹城金光大道·科大
      at(22.1260, 113.5600, { pop: 14000, jobs: 22000, r: 0.9 }),  // 石排湾·路环
      // 珠海（zh）
      at(22.2225, 113.5495, { pop: 46000, jobs: 105000, r: 1.1 }), // 拱北口岸·珠海站·迎宾南路
      at(22.2485, 113.5785, { pop: 38000, jobs: 92000, r: 1.1 }),  // 吉大CBD·九洲城·九洲港
      at(22.2755, 113.5720, { pop: 44000, jobs: 84000, r: 1.2 }),  // 老香洲·新香洲·狮山
      at(22.2420, 113.5240, { pop: 42000, jobs: 62000, r: 1.2 }),  // 前山·明珠·华发新城
      at(22.2190, 113.5040, { pop: 34000, jobs: 58000, r: 1.2 }),  // 南屏科技园·华发商都
      at(22.1850, 113.5180, { pop: 22000, jobs: 40000, r: 1.1 }),  // 湾仔·十字门会展中心
      at(22.1440, 113.5380, { pop: 16000, jobs: 36000, r: 1.2 }),  // 横琴口岸·金融岛·澳门大学
      at(22.1040, 113.5380, { pop: 10000, jobs: 26000, r: 1.1 }),  // 横琴长隆片区
      at(22.3560, 113.5620, { pop: 28000, jobs: 54000, r: 1.4 }),  // 唐家湾高新区·中大珠海
    ],
    rural: { pop: 220, jobs: 65 },
    roadYears: { '港珠澳大桥': 2018, '情侣路': 2000, '珠海大道': 2000, '金琴快线': 2020, '洪鹤大桥': 2020 },
    bridgeYears: { '西湾大桥': 2004, '莲花大桥': 2000, '港珠澳大桥': 2018, '澳门大桥': 2024, '横琴大桥': 2000, '横琴二桥': 2015 },
    bridgeDefaultYear: 2000,
    railYears: { '广珠城际': 2012, '珠机城际': 2020 },
    simRoads: [],
    landmarks: [
      Object.assign(at(22.1974, 113.5408), { id: 'mz_stpaul', name: '大三巴牌坊（澳门历史城区）', w: 110, d: 90, year: 1640, kind: 'church' }),
      Object.assign(at(22.1903, 113.5435), { id: 'mz_lisboa', name: '新葡京与南湾地标', w: 90, d: 90, year: 2008, kind: 'skyscraper', h: 258 }),
      Object.assign(at(22.1797, 113.5367), { id: 'mz_tower', name: '澳门旅游塔', w: 60, d: 60, year: 2001, kind: 'tower', h: 338, shore: true }),
      Object.assign(at(22.1862, 113.5312), { id: 'mz_ama', name: '妈阁庙', w: 110, d: 95, year: 1488, kind: 'temple', shore: true }),
      Object.assign(at(22.1483, 113.5597), { id: 'mz_cotai', name: '路氹城金光大道（威尼斯人·伦敦人）', w: 320, d: 240, year: 2007, kind: 'expo' }),
      Object.assign(at(22.1508, 113.5682), { id: 'mz_must', name: '澳门科技大学', w: 230, d: 180, year: 2000, kind: 'campus' }),
      Object.assign(at(22.1290, 113.5465), { id: 'mz_umac', name: '澳门大学（横琴新校区）', w: 310, d: 250, year: 2013, kind: 'campus' }),
      Object.assign(at(22.1408, 113.5448), { id: 'mz_hengqin_port', name: '横琴口岸综合枢纽', w: 250, d: 180, year: 2020, kind: 'hall' }),
      Object.assign(at(22.1645, 113.5330), { id: 'mz_hq_ifc', name: '横琴国际金融中心（IFC）', w: 100, d: 100, year: 2020, kind: 'skyscraper', h: 339, shore: true }),
      Object.assign(at(22.0992, 113.5382), { id: 'mz_chimelong', name: '珠海长隆海洋王国', w: 340, d: 260, year: 2014, kind: 'garden' }),
      Object.assign(at(22.1775, 113.5190), { id: 'mz_zh_expo', name: '珠海国际会展中心（十字门）', w: 280, d: 170, year: 2014, kind: 'expo', shore: true }),
      Object.assign(at(22.2165, 113.5495), { id: 'mz_gongbei', name: '拱北口岸与城轨珠海站', w: 260, d: 140, year: 2000, kind: 'hall' }),
      Object.assign(at(22.2775, 113.5865), { id: 'mz_opera', name: '珠海大剧院「日月贝」（野狸岛）', w: 170, d: 140, year: 2016, kind: 'opera', shore: true }),
      Object.assign(at(22.3490, 113.5885), { id: 'mz_sysu', name: '中山大学珠海校区', w: 320, d: 240, year: 2000, kind: 'campus' }),
    ],
    facilities: [
      // 图内澳门国际机场 + 东缘港珠澳大桥赴港门户 + 西南缘珠海金湾机场/航展门户
      { id: 'mz_mfm', n: '澳门国际机场（MFM）', t: 'air', at: ll(22.1496, 113.5914), rw: [ll(22.13815, 113.59554), ll(22.16064, 113.58725)], y0: 2000,
        pax: [[2000, 1.8], [2008, 3.2], [2019, 6.2], [2020.3, 1.2], [2025, 5.8], [2038, 7.8]], note: '建于填海人工岛上的国际航空枢纽，直连路氹城与澳门轻轨机场站。' },
      { id: 'mz_hzmb_ext', n: '港珠澳大桥香港口岸（东缘接驳）', t: 'rail', at: ll(22.2055, 113.6350), ext: ['E', 34], y0: [2018, 10],
        pax: [[2018.8, 3.5], [2020.3, 0.8], [2024, 7.2], [2035, 10.5]], note: '一桥飞架伶仃洋，经珠澳口岸人工岛直连香港大屿山与香港国际机场。' },
      { id: 'mz_zuh_ext', n: '珠海金湾机场与中国航展中心（西南缘接驳）', t: 'air', at: ll(22.1120, 113.3850), ext: ['SW', 18], y0: 2000,
        pax: [[2000, 0.8], [2012, 2.2], [2019, 6.2], [2025, 7.5], [2038, 10.5]], note: '珠海三灶国际机场与中国国际航空航天博览会（珠海航展）永久举办地。' },
      // 城际与海港口岸
      { id: 'mz_zhuhai_r', n: '城轨珠海站（拱北口岸）', t: 'rail', lm: 'mz_gongbei', y0: [2012, 12], pax: [[2012.9, 5.2], [2019, 8.8], [2025, 10.8]] },
      { id: 'mz_tangjia_r', n: '广珠城际唐家湾站', t: 'rail', at: rlAt('唐家湾', 22.3659, 113.5464), y0: [2012, 12], pax: [[2012.9, 1.8], [2022, 3.4]] },
      { id: 'mz_taipa_p', n: '氹仔客运码头', t: 'port', at: stAt('凼仔码头', 22.1627, 113.5738), pax: [[2000, 2.0], [2015, 4.4], [2024, 3.8]] },
      { id: 'mz_jiuzhou_p', n: '珠海九洲港客运站', t: 'port', at: ll(22.2405, 113.5915), pax: [[2000, 2.6], [2015, 3.8], [2024, 3.2]] },
      // 商圈、文旅、场馆、高校与医院
      { id: 'mz_macau_cbd', n: '澳门新马路·南湾与葡京核心', t: 'cbd', lm: 'mz_lisboa', tour: true, w: [[2000, 0.088], [2020, 0.095]] },
      { id: 'mz_cotai_f', n: '路氹城综合度假会展区', t: 'venue', lm: 'mz_cotai', y0: 2007, tour: true, w: [[2007, 0.042], [2018, 0.088]] },
      { id: 'mz_jida_cbd', n: '珠海吉大与拱北商圈', t: 'cbd', at: ll(22.2485, 113.5785), w: [[2000, 0.068], [2020, 0.078]] },
      { id: 'mz_hq_cbd_f', n: '横琴金融岛与口岸枢纽', t: 'cbd', lm: 'mz_hq_ifc', y0: 2016, w: [[2016, 0.032], [2024, 0.076]] },
      { id: 'mz_chimelong_f', n: '横琴长隆海洋王国', t: 'scenic', lm: 'mz_chimelong', y0: 2014, tour: true, w: 0.072 },
      { id: 'mz_opera_f', n: '珠海大剧院「日月贝」与情侣路', t: 'scenic', lm: 'mz_opera', y0: 2016, tour: true, w: 0.048 },
      { id: 'mz_stpaul_f', n: '大三巴牌坊历史城区', t: 'scenic', lm: 'mz_stpaul', tour: true, w: 0.062 },
      { id: 'mz_zhexpo_f', n: '珠海国际会展中心', t: 'venue', lm: 'mz_zh_expo', y0: 2014, w: 0.036 },
      { id: 'mz_umac_f', n: '澳门大学横琴校区', t: 'uni', lm: 'mz_umac', y0: 2013, w: 0.048 },
      { id: 'mz_sysu_f', n: '中山大学珠海校区', t: 'uni', lm: 'mz_sysu', w: 0.046 },
      { id: 'mz_must_f', n: '澳门科技大学', t: 'uni', lm: 'mz_must', w: 0.038 },
      { id: 'mz_hosp_mc', n: '澳门仁伯爵综合医院与协和离岛医院', t: 'hosp', at: stAt('协和医院', 22.1380, 113.5620), w: 0.046 },
      { id: 'mz_hosp_zh', n: '珠海市人民医院（香洲）', t: 'hosp', at: ll(22.2735, 113.5750), w: 0.052 },
    ],
    districtLabels: [],
    tourism: [[2000, 1.35], [2007, 2.05], [2014, 2.55], [2019, 2.95], [2020.3, 0.75], [2025, 2.85], [2040, 3.15]],
    events: [
      { y: 2000, m: 1, tag: '史实', title: '2000 年的澳门与珠海', desc: '澳门回归祖国开启崭新篇章，莲花大桥首次把路氹与横琴相连；两城尚无地铁与轻轨，珠澳一体化轨道蓝图由你落笔！' },
      { y: 2005, m: 7, tag: '史实', title: '「澳门历史城区」列入世界文化遗产', desc: '大三巴牌坊、妈阁庙等 22 处中西古建筑群获评 UNESCO 世界遗产，半岛老城开启严格文保与文旅井喷时代。' },
      { y: 2007, m: 8, tag: '史实', title: '路氹金光大道启幕', desc: '大型综合度假与国际会展集群在路氹填海区连片开业，澳氹跨海与关闸通关客流翻倍攀升。', fx: { grow: { region: ['taipa_cotai'], jobs: 1.9, years: 8 } } },
      { y: 2009, m: 8, tag: '史实', title: '横琴开发上升为国家战略', desc: '国务院批复横琴总体发展规划，紧邻澳门的横琴岛迎来澳门大学、长隆海洋王国与国际金融岛的沧桑巨变。', fx: { grow: { region: ['zh_hengqin_cbd', 'zh_hengqin'], jobs: 2.2, years: 10 } } },
      { y: 2010, m: 1, tag: '史实', title: '澳门轻轨胶轮捷运（LRT）制式解锁', desc: '专为高密度岛城与急弯跨海桥设计的全自动胶轮轻轨（lrt 制式）正式解锁！低噪灵活，非常适合串联氹仔、路氹、机场、妈阁与横琴。' },
      { y: 2012, m: 12, tag: '史实', title: '广珠城际直通拱北珠海站', desc: '来自广州南站与珠三角的高速城际列车直抵拱北口岸旁的珠海站，珠澳北向客流大幅攀升。' },
      { y: 2014, m: 3, tag: '史实', title: '珠海长隆海洋王国盛大开园', desc: '横琴南岸建成世界顶级海洋主题度假区，吸引千万级粤港澳与全国亲子游客。', task: { id: 'mz-e1', type: 'facShare', fac: 'mz_chimelong_f', target: 0.22, months: 42, rewardMonths: 1, title: '畅游横琴长隆：直通海洋王国', desc: '横琴长隆海洋王国日均客流惊人。让前往长隆海洋王国的游客中有至少 22% 乘坐你的轨道交通！' } },
      { y: 2018, m: 10, tag: '史实', title: '港珠澳大桥通车 · 珠澳口岸人工岛启用', desc: '一桥飞架伶仃洋！港珠澳大桥将香港、澳门与珠海车程缩至一小时内，东缘赴港客流全面爆发。' },
      { y: 2019, m: 12, tag: '史实', title: '史实背景：澳门轻轨氹仔线通车', desc: '现实中澳门迎来首条全自动胶轮轻轨，随后于 2023—2024 年延伸至妈阁、石排湾与横琴口岸；本局路网完全由你自主绘就。' },
      { y: 2021, m: 9, tag: '史实', title: '横琴粤澳深度合作区揭牌 · 青茂口岸开通', desc: '琴澳一体化迈入「共商共建共管共享」新阶段，青茂 24 小时口岸分流拱北，两城跨境日常通勤爆发式增长！', fx: { grow: { region: ['zh_hengqin_cbd', 'macau_zone_a'], jobs: 1.7, years: 8 } } },
      { y: 2027, m: 1, tag: '模拟', title: '进入模拟发展阶段', desc: '此后人口、道路与片区变化按模拟规则推演，不代表真实历史。' },
    ],
    histTasks: [
      { id: 'mz1', appear: [2000, 6], deadline: [2009, 12], type: 'connect', reward: 48000, title: '珠澳第一关：拱北珠海站到澳门半岛与妈阁', desc: '打通拱北—关闸超级口岸，把珠海拱北门户、大三巴外缘与妈阁连为一体。连接珠海、大三巴（新马路）与妈阁。', anchors: [sa('珠海'), anchor('大三巴（新马路）', 22.1965, 113.5415, 3), sa('妈阁')] },
      { id: 'mz2', appear: [2002, 1], deadline: [2011, 12], type: 'connect', reward: 50000, title: '情侣路滨海轴：老香洲、吉大到拱北', desc: '在珠海主城构筑南北通勤骨干，缓解情侣路与迎宾大道拥堵。连接老香洲（日月贝）、吉大（九洲港）与珠海。', anchors: [anchor('老香洲（日月贝）', 22.2755, 113.5750, 3), anchor('吉大（九洲港）', 22.2485, 113.5785, 3), sa('珠海')] },
      { id: 'mz3', appear: [2005, 1], deadline: [2014, 12], type: 'connect', reward: 52000, title: '澳氹跨海动脉：妈阁跨海到海洋与路氹', desc: '跨越濠江海峡把澳门半岛与氹仔、路氹金光大道连成一线。连接妈阁、海洋、排角与路凼西。', anchors: [sa('妈阁'), sa('海洋'), sa('排角'), sa('路凼西')] },
      { id: 'mz4', appear: [2007, 1], deadline: [2016, 12], type: 'connect', reward: 54000, title: '路氹空海门户：排角、科大到澳门机场与氹仔码头', desc: '把路氹核心度假区与澳门国际机场、氹仔客运码头无缝串联。连接排角、路凼东、科大、澳门机场与凼仔码头。', anchors: [sa('排角'), sa('路凼东'), sa('科大'), sa('澳门机场'), sa('凼仔码头')] },
      { id: 'mz5', appear: [2009, 1], deadline: [2018, 12], type: 'connect', reward: 52000, title: '珠江西拓线：珠海站、前山到南屏与十字门', desc: '缓解前山大桥与南屏大桥拥堵，衔接拱北与十字门商务区。连接珠海、前山、湾仔北与十字门。', anchors: [sa('珠海'), sa('前山'), sa('湾仔北'), sa('十字门')] },
      { id: 'mz6', appear: [2010, 1], deadline: [2020, 12], type: 'coverage', juris: 'mc', target: 0.55, reward: 54000, title: '覆盖澳门过半居民', desc: '在澳门特别行政区范围内，步行 15 分钟可达轻轨或地铁车站的人口不低于澳门总人口的 55%。' },
      { id: 'mz7', appear: [2012, 1], deadline: [2022, 12], type: 'connect', reward: 56000, title: '琴澳海底直通：莲花、横琴口岸到珠海长隆', desc: '用跨海海底隧道把路氹莲花枢纽、横琴口岸、澳门大学与长隆海洋王国连成一体！连接莲花、横琴与珠海长隆。', anchors: [sa('莲花'), sa('横琴'), sa('珠海长隆')] },
      { id: 'mz8', appear: [2014, 1], deadline: [2024, 12], type: 'connect', reward: 56000, title: '北上高新大学城：老香洲到明珠与唐家湾', desc: '翻越或绕行凤凰山，打通主城与唐家湾高新区、中山大学珠海校区的快速通道。连接老香洲（日月贝）、明珠与唐家湾。', anchors: [anchor('老香洲（日月贝）', 22.2755, 113.5750, 3), sa('明珠'), sa('唐家湾')] },
      { id: 'mz9', appear: [2016, 1], deadline: [2025, 12], type: 'coverage', juris: 'zh', target: 0.34, reward: 56000, title: '覆盖珠海逾三成居民', desc: '在珠海市范围内，步行 15 分钟可达地铁或轻轨车站的人口不低于珠海总人口的 34%。' },
      { id: 'mz10', appear: [2018, 1], deadline: [2026, 12], type: 'connect', reward: 58000, title: '大桥东翼干线：关闸、新城 A 区到氹仔码头', desc: '配合港珠澳大桥通车，沿澳门东翼填海走廊串联口岸人工岛与机场码头。连接珠海、港珠澳大桥口岸岛与凼仔码头。', anchors: [sa('珠海'), anchor('港珠澳大桥口岸岛', 22.2045, 113.5745, 4), sa('凼仔码头')] },
      { id: 'mz11', appear: [2020, 1], deadline: [2026, 12], type: 'connect', reward: 54000, title: '离岛民生与西拓：协和医院、石排湾与鹤洲南', desc: '服务澳门路环石排湾社区与珠海西区鹤洲枢纽。连接莲花、协和医院、石排湾与鹤洲南。', anchors: [sa('莲花'), sa('协和医院'), sa('石排湾'), sa('鹤洲南')] },
    ].map(function (t) { if (t.anchors) t.anchors = t.anchors.filter(Boolean); return t; }),
    dynTasks: [
      { id: 'mzd1', from: [2005, 1], to: [2022, 12], type: 'connect', months: 36, reward: 40000, title: '湾仔—妈阁跨濠江捷径', desc: '打通珠海湾仔与澳门半岛南端的最短水下通道。连接湾仔北、十字门与妈阁。', anchors: [sa('湾仔北'), sa('十字门'), sa('妈阁')] },
      { id: 'mzd2', from: [2013, 1], to: [2026, 12], type: 'connect', months: 36, reward: 42000, title: '澳大横琴校区与金融岛快线', desc: '为澳门大学横琴校区与金融岛提供高频直达轨道。连接横琴、十字门与珠海。', anchors: [sa('横琴'), sa('十字门'), sa('珠海')] },
      { id: 'mzd3', from: [2016, 1], to: [2026, 12], type: 'connect', months: 36, reward: 42000, title: '石排湾—东亚运路氹环联络', desc: '完善离岛轻轨环线接驳，连接运动场、东亚运与石排湾。', anchors: [sa('运动场'), sa('东亚运'), sa('石排湾')] },
    ].map(function (t) { t.anchors = t.anchors.filter(Boolean); return t; }),
    taskNote: '本图为原生「一图两城」模式，覆盖任务分别按澳门（mc）与珠海（zh）两城统计，鼓励构建真正无界联通的珠澳跨境地铁与轻轨网络。',
    scenarios: [
      { id: 'mz-sc1', theme: '珠澳：跨海融城', title: '打通澳珠琴跨海黄金环走廊', type: 'budgetConnect', from: [2004, 1], to: [2024, 12], months: 66, rewardMonths: 3, budgetX: 1.65,
        anchors: [['珠海', 3], ['妈阁', 3], ['排角', 3], ['横琴', 3]],
        desc: '拱北珠海站、澳门半岛妈阁、氹仔路氹与横琴口岸隔海相望。在预算内修通跨海轨道，把珠、澳、琴三地核心串成一条大湾区西岸黄金通道！',
        tips: ['合理结合大运量地铁与 2010 年解锁的澳门胶轮轻轨（lrt 制式），大幅压缩离岛与跨海造价', '避开大三巴历史城区重度文保区以控制地下附加成本', '在妈阁与莲花/横琴设置高效换乘站汇聚双城客流'] },
      { id: 'mz-sc2', theme: '珠澳：双城高密', title: '澳门半岛与珠海拱北香洲高密覆盖', type: 'regionCov', from: [2008, 1], to: [2026, 12], months: 66, rewardMonths: 3,
        regions: ['macau_peninsula', 'macau_old', 'zh_gongbei_jida'], areaName: '澳门半岛与珠海拱北吉大', target: 0.72,
        desc: '澳门半岛与拱北吉大是珠澳人口与口岸客流最密集的核心。在保护世界遗产的同时，让该区域 72% 以上居民步行可达车站。',
        tips: ['澳门半岛沿关闸—皇朝—南湾—妈阁布设地下或沿海环线，同时兼顾青茂与拱北口岸', '吉大与拱北以情侣路和迎宾路双廊拉高珠海侧覆盖率', '双城共用一笔财政资金，澳门高额文旅票款能有力反哺珠海跨区建设'] },
    ],
    dataNote: [
      ['真实地理', 'hist', '南海与珠江口海岸线、十字门水道、澳门半岛/氹仔/路环/横琴岛、道路、广珠与珠机城际铁路、澳珠 38 处堂区与镇街边界及 24 座真实轻轨/城际站名来自 OpenStreetMap（© OpenStreetMap 贡献者，ODbL 1.0），按 250 m 网格投影。'],
      ['史实参考', 'hist', '2000 年莲花大桥通车、2005 年澳门历史城区入遗、2007 路氹金光大道、2009 横琴开发、2012 广珠城际珠海站、2013 澳大横琴校区、2014 长隆海洋王国、2016 日月贝、2018 港珠澳大桥、2019 澳门轻轨氹仔线、2021 横琴深合区与青茂口岸、2024 澳轻轨横琴线。'],
      ['估算', 'est', '2000 年澳门与珠海双城独立人口就业分布、跨城出行系数、公交与渡轮比重、机场与城际客流、造价、拨款、票价与经营参数。'],
      ['模拟', 'sim', '2026 年之后的发展、居民出行选择、道路拥堵、客流与财政结果。真实的澳门轻轨与珠海轨交不会自动出现。'],
      ['', '', '本图为非商业社区改版地图，模拟结果不得作为真实澳门或珠海交通规划预测。'],
    ],
    // 线路配色参考澳门轻轨翠绿/金黄与珠海海蓝
    lineColorsNice: ['#00a676', '#0072bc', '#e67e22', '#d62828', '#7b4397', '#00acc1', '#f5b800', '#c2185b'],
  };

  data.places = (G.places || []).map(function (p) { return [p[0], p[1], p[2], p[3]]; });
  for (const lm of data.landmarks) lm.real = true;

  (CM.MAP_LIST = CM.MAP_LIST || []).push({
    id: 'mz', name: '澳门—珠海', title: '澳门—珠海 · 2000', sub: '真实地理 · 2000 年起 · 一图两城 · 珠澳地铁与澳门轻轨 · 社区扩展',
    desc: '珠澳一体化「一图两城」剧本：从 2000 年澳门回归次年起步，两城独立人口曲线演化、共用统一资金账户无缝跨城修轨！打造大运量珠澳地铁与 2010 年解锁的澳门全自动胶轮轻轨，串联大三巴、路氹城、拱北、日月贝、横琴深合区、澳门机场与港珠澳大桥。',
    facts: [['范围', '30 km × 37 km'], ['起始', '2000 年'], ['人口', '珠 105 万 + 澳 43 万'], ['货币', '人民币（CNY）'], ['制式', '地铁 + 澳门轻轨（2010）'], ['模式', '一图两城 · 统一预算']],
    modes: ['challenge', 'free'], kind: 'real', mapVersion: 1,
    region: '中国澳门', tagline: '一图两城珠澳融合，从大三巴与拱北到横琴深合区、澳门轻轨与港珠澳大桥', difficulty: 3, tags: ['一图两城', '无地铁开局', '跨海工程', '澳门轻轨', '社区扩展'],
    intro: '澳门与珠海隔水相望、陆路相连：东侧是人口密度世界顶尖的澳门半岛、填海崛起的世界休闲会展中心路氹城与海上人工岛澳门国际机场；西侧是浪漫滨海之城珠海香洲、拱北超级口岸、唐家湾高新区与跃升为粤澳深度合作区的横琴岛。本图采用「一图两城」架构——两城各有独立的人口岗位增长曲线与地面市界虚线，同时共用一个资金账户、跨城地铁与轻轨一票直通！从 2000 年起步，见证路氹盛世、2012 广珠城际、2014 长隆海洋王国、2018 港珠澳大桥与 2021 横琴深合区的沧桑巨变。',
    features: [
      ['bridge', '原生「一图两城」珠澳一体化', '澳门与珠海各自独立人口曲线、跨城系数随深合区持续攀升，同一预算无缝跨城修轨直通'],
      ['train', '大运量地铁 + 澳门胶轮轻轨（2010）', '2010 解锁全自动胶轮轻轨（lrt 制式），低噪灵活穿梭氹仔、路氹城、机场、妈阁与横琴口岸'],
      ['building', '澳门世界遗产老城与横琴深合区', '大三巴历史城区严控地下工法；横琴金融岛、澳门大学与长隆海洋王国上演二十年沧桑巨变'],
      ['plane', '澳门海上机场与港珠澳大桥门户', '图内澳门国际机场人工岛跑道与 3D 航站楼，东缘直通港珠澳大桥赴港、西南缘接驳珠海航展'],
    ],
    highlights: [[2005, '澳门历史城区入遗'], [2007, '路氹金光大道启幕'], [2010, '澳门轻轨制式解锁'], [2012, '广珠城际珠海站'], [2014, '横琴长隆海洋王国'], [2018, '港珠澳大桥通车'], [2021, '横琴粤澳深合区挂牌']],
    geo: G, data: data,
    cfg: {
      W: 120, H: 148, ZONE: 4, START: { y: 2000, m: 1, d: 1, minute: 360 },
      systems: {
        list: ['metro', 'lrt'], def: 'metro',
        metro: { name: '地铁', short: '地铁', tip: '大运量、6 节编组珠澳骨干地铁：承担拱北—香洲—唐家湾与跨海主走廊高强度客流' },
        lrt: { name: '澳门轻轨（APM）', short: '轻轨', tip: '全自动胶轮轻轨捷运（lrt 制式）：转弯半径小、高架造价低、爬坡静音，专为澳门半岛、氹仔、路氹城与横琴口岸打造', from: 2010, types: ['elevated', 'surface', 'underground'], carsBySize: { S: 2, M: 4, L: 4, XL: 4 }, carCap: 155, vmaxK: 0.9, dwell: 20, maxKmh: 80, track: { surface: 0.36, elevated: 0.50, underground: 0.72 }, station: { surface: 0.28, elevated: 0.40, underground: 0.58 }, stationOps: 0.44, minRK: 0.32 },
      },
      workWeek: { sat: [[2000, 0.55], [2020, 0.48]], school: [[2000, 0.45], [2020, 0.3]] },
      growth: Object.assign({}, CM.CFG.growth, {
        popCurve: [[2000, 1.48e6], [2005, 1.72e6], [2010, 1.99e6], [2015, 2.31e6], [2020, 2.90e6], [2026, 3.21e6], [2035, 3.52e6], [2050, 3.74e6], [2300, 3.86e6]],
        histEnd: 2026,
        jobsRatio: [[2000, 0.52], [2010, 0.56], [2020, 0.60], [2030, 0.62]],
      }),
      money: { code: 'CNY', unit: '元', wan: '万元', yi: '亿元', sym: '¥' },
      econBase: 2000,
      cost: Object.assign({}, CM.CFG.cost, {
        trackPerKm: { underground: 19500, surface: 4600, elevated: 8200 },
        riverPerKm: { underground: 36000, surface: 18500, elevated: 20500 },
        hillPerKm: 6500, protectedPerKm: 8500,
        station: { underground: { S: 14500, M: 24000, L: 38000 }, elevated: { S: 5800, M: 9200, L: 14800 }, surface: { S: 3400, M: 5500, L: 8800 } },
        demolishPerCell: 28000,
        inflation: [[2000, 0.028], [2010, 0.036], [2020, 0.025], [2027, 0.022]],
      }),
      ops: Object.assign({}, CM.CFG.ops, { carKmCost: 0.0017, stationDaily: { S: 1.4, M: 2.4, L: 3.9 }, inflation: [[2000, 0.028], [2015, 0.032], [2027, 0.022]] }),
      fareDefault: { mode: 'dist', base: 3, step: 1, stepKm: 4, cap: 12 }, fareRange: { min: 0, max: 18, step: 0.5, scale: true },
      economy: Object.assign({}, CM.CFG.economy, {
        startFunds: 245000,
        grantBase: [[2000, 6200], [2008, 10500], [2015, 15500], [2020, 18500], [2025, 21500], [2035, 23500], [2050, 24500]],
        debtLimit: -165000, rewardScale: 0.14,
        bonds: { local: { rate: [[2000, 0.045], [2012, 0.040], [2020, 0.032], [2035, 0.030]], quotaMonths: 6, capMonths: 30 }, ct: { spread: 0.015, quotaMonths: 4, capMonths: 18 }, term6: 0.004 },
      }),
      choice: Object.assign({}, CM.CFG.choice, {
        carAccess: 6.5,
        vot: [[2000, 18], [2010, 32], [2020, 52], [2030, 64]],
        carCostPerKm: [[2000, 0.72], [2015, 0.92], [2025, 1.05]],
        parking: [[2000, 4], [2015, 10], [2025, 16]],
        occupancy: [[2000, 2.0], [2015, 1.6], [2025, 1.45]],
        hoRate: [[2000, 0.28], [2015, 0.35], [2025, 0.40]],
        workerRate: [[2000, 0.48], [2015, 0.52], [2025, 0.54]],
        distDecayHW: [[2000, 5.2], [2015, 6.8], [2025, 7.8]],
        distDecayHO: [[2000, 2.8], [2015, 3.6], [2025, 4.2]],
        purposeShare: { sc: [[2000, 0.20], [2025, 0.17]], md: [[2000, 0.06], [2025, 0.07]], lz: [[2000, 0.28], [2025, 0.36]] },
      }),
      road: Object.assign({}, CM.CFG.road, { capGrowth: [[2000, 0.95], [2012, 1.32], [2024, 1.65], [2040, 1.8]] }),
      macro: {
        area: '地图范围（澳门特别行政区、珠海市香洲区与横琴粤澳深度合作区）', region: '中国澳门',
        gdp0: 5200000, revRatio: [[2000, 0.11], [2012, 0.135], [2025, 0.13], [2040, 0.13]], revElastic: 1.25,
        prod: [[2000, 0.075], [2008, 0.095], [2015, 0.045], [2022, 0.048], [2035, 0.036]],
        infl: [[2000, 0.015], [2008, 0.050], [2014, 0.038], [2021, 0.018], [2027, 0.022]], longRun: { infl: 0.022 }, histEnd: 2026,
        struct: { trade: 0.80, fin: 0.78, ind: 0.42, tour: 0.95, prop: 0.72 },
        events: [
          { id: 'sars2003', y: 2003, m: 4, kind: 'local', scope: '区域', title: '非典疫情短期冲击旅游与通关', desc: '口岸客流与澳门旅游短期回落，年底随着港澳个人游政策落地迅速反弹。', lv: [-0.03, -0.01, 0.015, 0.02, 0] },
          { id: 'gfc2008', y: 2008, m: 10, scale: 0.55 },
          { id: 'mz_hzmb2018', y: 2018, m: 10, kind: 'boom', scope: '区域', title: '港珠澳大桥开通提振大湾区西岸', desc: '跨境旅游、会展与区域投资热度明显抬升。', lv: [0.014, 0.018, 0.010, 0] },
          { id: 'covid2020', y: 2020, m: 2, scale: 1.15 },
          { id: 'mz_hengqin2023', y: 2023, m: 3, kind: 'boom', scope: '区域', title: '通关全面复苏与深合区提速', desc: '澳珠跨境客流与澳门演艺会展经济强势复苏，横琴封关运作加速产业集聚。', lv: [0.025, 0.022, 0.014, 0] },
        ],
      },
    },
    cam: { cx: 68, cy: 92, zoom: 15 },
  });
})(window.CM);
