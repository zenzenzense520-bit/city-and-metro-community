'use strict';
// 呼和浩特 · 2000 场景（非商业社区改版）。地理来自 OpenStreetMap（geo_hh.js，现代数据，含阴山大青山南麓生态屏、
// 小黑河与东河水系），覆盖 30 km × 23 km（新华广场、大召寺与塞上老街、呼和浩特站、将军衙署、内蒙古大学、
// 如意开发区与市政府、呼和浩特东站、白塔国际机场、成吉思汗公园、敕勒川草原东翼与伊利现代智慧健康谷）。
// 本文件补充 2000 年起的片区开放、无地铁开局（草原首府青城 2019 首通地铁）、大青山生态保护、归化城大召文保、
// 2010 呼和浩特东站与 2019 京呼高铁入京 2 小时、图内白塔国际机场（08/26 跑道 + 3D 航站楼，2026 迁址西南盛乐国际机场接驳）、
// 昭君文化节与那达慕、本地任务与人民币经营参数。坐标单位为格（250 m），用 ll(纬度, 经度) 换算。
(function (CM) {
  const G = CM.GEOS && CM.GEOS.hh; if (!G) return;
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
  const HET_AIR = R4(40.8580, 40.8440, 111.7980, 111.8520);
  const DAQINGSHAN = R4(40.9090, 40.8800, 111.5500, 111.8850);
  const DAZHAO_OLD = R4(40.8120, 40.7900, 111.6380, 111.6680);
  const RUYI_NEW = R4(40.8520, 40.8050, 111.7150, 111.7950);

  // 背景交通：京包铁路与 2019 年贯通的京呼高速铁路（呼和浩特东站）
  const BG_LINES = [
    { id: 'hh_jingbao', kind: 'rail', name: '京包铁路（呼和浩特—呼和浩特东—白塔）', color: '#8d2424', speed: 90, head: [[2000, 30], [2015, 22]],
      stops: [['呼和浩特', ...rlAt('呼和浩特', 40.8304, 111.6587)], ['呼和浩特东', ...rlAt('呼和浩特东', 40.8497, 111.7582)], ['白塔', ...rlAt('白塔', 40.8685, 111.8379)]] },
    { id: 'hh_jinghu_hsr', kind: 'rail', name: '京呼高铁（张呼段直通呼和浩特东）', color: '#0077b6', speed: 240, head: [[2019.9, 18], [2024, 12]], y0: [2019, 12],
      stops: [['呼和浩特东', ...rlAt('呼和浩特东', 40.8497, 111.7582)]] },
  ];

  // 路面公交比重
  const MODES = [
    { id: 'bus', name: '呼和浩特公交（新华大街与锡林南路干线）', color: '#0088cc', share: [[2000, 0.31], [2010, 0.28], [2020, 0.21], [2030, 0.18]] },
  ];
  const BG_SHARE = [2000, 2005, 2010, 2015, 2020, 2025, 2030].map(function (y) { return [y, +MODES.reduce(function (s, m) { return s + CM.U.interp(m.share, y); }, 0).toFixed(3)]; });

  const data = {
    traits: [
      { use: 'newDistrict', star: true, icon: 'building', label: '青城东移：如意新区、东站与草原乳都腾飞',
        text: '呼和浩特沿新华大街自西向东跨越东河拓展如意开发区、内蒙古博物院、呼和浩特东站，西翼更崛起伊利现代智慧健康谷',
        why: '2000 年代起市政府东迁如意开发区，2010 年呼和浩特东站建成与 2019 年京呼高铁通车大幅拉动青城东西走廊升级。' },
      { use: 'tourism', star: true, icon: 'camera', label: '塞外青城、敕勒川草原与盛夏那达慕',
        text: '盛夏凉爽的敕勒川草原、大召寺塞上老街、将军衙署与那达慕文化节吸引大批京津冀高铁避暑游客',
        why: '2019 年京呼高铁将北京至呼和浩特缩短至两小时出头，使呼和浩特成为华北周末草原文旅热门目的地。' },
      { use: 'conserve', level: 'light', star: true, icon: 'building', label: '归化城大召寺与塞上老街历史保护',
        text: '始建于明万历年间的大召无量寺、席力图召与明清塞上老街集中于玉泉回民老城，高架建设受限',
        regions: ['dazhao_old'],
        guards: ['hh_dazhao', 'hh_jiangjun'],
        why: '呼和浩特由明代归化城与清代绥远城「双城」演化而来，大召寺与将军衙署是塞外历史文化地标。' },
      { use: 'foresight', level: 'mid', icon: 'flag', label: '呼和浩特东站高铁门户提前布局',
        id: 'hh-east-hsr', at: 'hh_east_hsr', ym: [2010, 12], before: 2009, r: 6, region: 'ruyi_new', title: '呼和浩特东站建成启用',
        hit: '草原首府最大的现代铁路枢纽呼和浩特东站启用，早已就位的{st}站轻松把高铁与普速旅客送抵新华广场与东区！',
        miss: '呼和浩特东站启运后客流迅速攀升，但距离老城十余公里且尚无地铁，旅客进出站极为不便。',
        why: '2010 年 12 月呼和浩特东站启用，并在 2019 年 12 月同步迎来京呼高铁与呼和浩特地铁 1 号线「双开通」。' },
      { use: 'portal', label: '盛乐国际机场（西南缘接驳，2026 启用）',
        why: '为替代逼近城区的白塔机场，呼和浩特在西南和林格尔盛乐建设 4F 级新国际机场，通过西南缘轨道门户衔接全城。' },
      { use: 'roadTransit', icon: 'bus', label: '严寒气候与新华大街主轴公交', text: '冬季漫长严寒令高舒适度地下地铁在青城极具吸引力，新华大街与锡林郭勒路公交常年高负荷运行',
        why: '呼和浩特冬季气温可达零下二十余度，防寒地下地铁一经开通便成为市民冬季出行首选。' },
      { use: 'modeChart', existing: true, why: '呼和浩特常规公交出行占比为估算。' },
      { use: 'scenic', label: '阴山大青山生态屏障', why: '横亘青城北侧的大青山国家级自然保护区与敕勒川草原生态带禁止地面城市开发。' },
      { use: 'finance', flavor: 'cn' },
    ],
    city: '呼和浩特', festivals: ['spring', 'lantern', 'hhnadam', 'guoqing'],
    riverName: '小黑河', hsrYear: 2019,
    roadsAtStart: true,
    stages: [[2008, '塞外双城与乳都起步'], [2016, '东站启用与如意崛起'], [2020, '草原首通地铁与京呼高铁']], stageLast: '青城双机场与草原都市新时代',
    eras: [
      { id: 'hh-e1', from: 2000, name: '塞外双城与乳都起步', tag: '史实',
        summary: '史实：2000 年的呼和浩特以新华广场、中山西路海亮商圈、归化老城大召寺与呼和浩特站为核心，「中国乳都」伊利与蒙牛双龙头腾飞；城市尚无轨道交通。估算：新华大街东西轴与锡林南路南北轴承担绝大部分客流。',
        grow: { pop: { xincheng: 1.25, huimin: 1.15, yuquan: 1.2, saihan: 1.45, ruyi_new: 2.2 },
          jobs: { xincheng: 1.35, saihan: 1.45, ruyi_new: 2.5, huimin: 1.2 } },
        demand: { decayHW: 0.96 },
        corridors: [{ a: 'huimin', b: 'xincheng', f: 1.28 }, { a: 'saihan', b: 'xincheng', f: 1.28 }],
        goals: [{ id: 'hh-g1', type: 'connect', months: 48, reward: 44000, title: '新华大街黄金轴：新华广场到内蒙古展览馆与市政府', desc: '沿青城第一东西大道开局，串联老城枢纽、将军衙署与东翼政务文化中心。连接新华广场、将军衙署、内蒙古展览馆与市政府。', anchors: [sa('新华广场'), sa('将军衙署'), sa('内蒙古展览馆'), sa('市政府')].filter(Boolean) }] },
      { id: 'hh-e2', from: 2010, name: '东站启运、如意新城与轨道筹建', tag: '史实',
        summary: '史实：2010 年 12 月呼和浩特东站建成通车，如意开发区、内蒙古大剧院、敕勒川草原生态恢复区全面成型，2015 年地铁 1、2 号线全面开工。估算：东区政务商务与赛罕南翼高校住区快速增长。',
        grow: { pop: { ruyi_new: 2.6, saihan: 1.9, yuquan: 1.55, xincheng: 1.35, huimin: 1.25 },
          jobs: { ruyi_new: 2.8, saihan: 1.9, xincheng: 1.4, huimin: 1.25 } },
        demand: { sh: 1.08, hub: 1.20, decayHW: 1.06 },
        corridors: [{ a: 'ruyi_new', b: 'xincheng', f: 1.35 }, { a: 'saihan', b: 'yuquan', f: 1.25 }],
        goals: [{ id: 'hh-g2', type: 'connect', months: 48, reward: 48000, title: '草原空铁走廊：市政府到呼和浩特东站与白塔机场', desc: '将新华大街骨干继续东延，一举串联呼和浩特东站与白塔国际机场！连接市政府、呼和浩特东站、后不塔气与白塔。', anchors: [sa('市政府'), sa('呼和浩特东站'), sa('后不塔气'), sa('白塔')].filter(Boolean) }] },
      { id: 'hh-e3', from: 2019, name: '草原首通地铁与京呼高铁入京 2 小时', tag: '史实',
        summary: '史实：2019 年 12 月呼和浩特地铁 1 号线与京呼高铁同步通车，2020 年 2 号线成十字网，内蒙古正式迈入地铁与高铁并进新时代！估算：两小时进京圈大幅拉升盛夏旅游与商务客流。',
        grow: { pop: { ruyi_new: 1.9, saihan: 1.75, yuquan: 1.55, tumd_w: 1.85 },
          jobs: { ruyi_new: 2.0, saihan: 1.75, tumd_w: 1.9, xincheng: 1.35 } },
        demand: { lz: 1.26, hub: 1.28, decayHW: 1.12 },
        corridors: [{ a: 'ruyi_new', b: 'saihan', f: 1.3 }, { a: 'tumd_w', b: 'huimin', f: 1.25 }] },
      { id: 'hh-e4', from: 2027, name: '模拟未来', tag: '模拟',
        summary: '模拟：此后的发展按模型推演，不代表真实历史。估算：青城围绕盛乐新机场走廊、伊利健康谷与东翼科技城持续扩张。',
        grow: { pop: { saihan: 1.5, tumd_w: 1.5, outer: 1.45 }, jobs: { ruyi_new: 1.5, saihan: 1.5 } },
        demand: { lz: 1.22, hub: 1.22 } },
    ],
    briefing: {
      lead: '背靠阴山大青山的草原首府呼和浩特（「青城」），由明清归化城与绥远城融合演进。2000 年开局时尚无地铁，你可以从新华大街东西中轴与呼和浩特站—中山路南北轴起步，迎接 2010 呼和浩特东站启用、2019 草原首通地铁与京呼高铁两小时入京的辉煌时刻，串联大召寺、内蒙古博物院、白塔国际机场与 2026 西南缘盛乐新国际机场门户！',
      modes: [
        ['metro', '严寒防冻草原地铁', '全天候防寒地下地铁完美适配青城冬季严寒，十字干线串联东站、老站与白塔机场。'],
        ['bus', '新华大街与锡林路公交', '在地铁通车前承担青城东西南北主力通勤。'],
        ['rail', '呼和浩特站 + 2010 东站与京呼高铁', '2010 呼和浩特东站启用，2019 京呼高铁两小时直抵北京！'],
        ['plane', '白塔国际机场 + 2026 盛乐新机场门户', '图内白塔国际机场（08/26 跑道）服务前期航空客流，2026 西南缘开放盛乐新国际机场接驳。'],
      ],
    },
    airport: null,
    linkRoadYears: true,
    bg: {
      name: '呼和浩特公交与京包/京呼铁路', share: BG_SHARE, modes: MODES,
      road: [[2000, 0.28], [2015, 0.36], [2025, 0.34]], slow: [[2000, 1.20], [2015, 1.34], [2025, 1.30]],
      speed: [[2000, 18]], wait: [[2000, 11], [2015, 8.5], [2024, 7]],
      fare: [[2000, 1.0], [2012, 1.5], [2024, 2.0]],
      maxShare: 0.75, waitCap: 18, lines: BG_LINES,
    },
    // 呼和浩特白塔国际机场 08/26 跑道（紧邻白塔地铁站南侧）
    runways: [
      { a: ll(40.84780, 111.80420), b: ll(40.85480, 111.84580), from: 2000 },
    ],
    regions: [
      { id: 'het_air', name: '呼和浩特白塔国际机场（HET）', poly: HET_AIR, open: null, hub: true, empty: true, lockNote: '白塔机场跑道区不开发，可在北侧白塔地铁站接驳航站楼', note: '内蒙古门户国际机场，紧邻地铁 1 号线东端（史实）' },
      { id: 'daqingshan', name: '大青山国家级生态保护区', poly: DAQINGSHAN, scenic: true, relief: 3, open: null, note: '阴山大青山南麓生态屏障与敕勒川北缘：地面不可开发' },
      { id: 'dazhao_old', name: '大召寺与归化城历史街区', poly: DAZHAO_OLD, open: 2000, plan: 'oldmix', note: '明万历大召无量寺、席力图召、塞上老街与老归化城文保核心（史实）' },
      { id: 'ruyi_new', name: '如意新区与东站政务商务区', poly: RUYI_NEW, open: 2002, plan: 'cbd', note: '市政府、内蒙古博物院、内蒙古大剧院、呼和浩特东站与万达商圈（史实）' },
      { id: 'xincheng', name: '新城区（新华广场·呼和浩特站·成吉思汗公园）', district: ['新城区'], open: 2000, plan: 'cbd', note: '新华广场换乘核心、将军衙署、呼和浩特火车站与北翼成吉思汗大街（史实）' },
      { id: 'huimin', name: '回民区（中山西路·海亮广场·呼钢）', district: ['回民区'], open: 2000, plan: 'oldmix', note: '中山西路百年商业街、乌兰夫纪念馆与城西老工业住区（史实）' },
      { id: 'yuquan', name: '玉泉区（大召南·水上公园·内大南）', district: ['玉泉区'], open: 2000, plan: 'mix', note: '归化老城南翼、昭君文化轴与小黑河沿岸新住区（史实）' },
      { id: 'saihan', name: '赛罕区（内蒙古大学·金桥·阿尔山路）', district: ['赛罕区'], open: 2000, plan: 'mix', note: '内蒙古大学、内蒙古师大、金桥开发区与东南部大学城（史实）' },
      { id: 'tumd_w', name: '土默特左旗西翼（伊利健康谷）', district: ['土默特左旗', '武川县'], open: 2008, plan: 'resind', note: '西二环外伊利现代智慧健康谷与敕勒川乳业产业走廊（史实）' },
    ],
    defaultRegion: { id: 'outer', name: '呼和浩特周边草原与近郊', open: 2014, plan: 'res', sim: true },
    plans: CM.DATA.plans,
    // 2000 年人口与就业中心（估算，市区范围约 152 万人）
    centers: [
      at(40.8180, 111.6650, { pop: 58000, jobs: 138000, r: 1.2 }), // 新华广场·中山西路·海亮
      at(40.8295, 111.6630, { pop: 46000, jobs: 86000, r: 1.1 }),  // 呼和浩特站·公主府
      at(40.7990, 111.6520, { pop: 48000, jobs: 76000, r: 1.1 }),  // 大召寺·塞上老街·玉泉
      at(40.8050, 111.6880, { pop: 44000, jobs: 82000, r: 1.2 }),  // 内蒙古大学·赛罕核心
      at(40.8310, 111.7370, { pop: 32000, jobs: 72000, r: 1.2 }),  // 如意新区·市政府·博物院
      at(40.8430, 111.7800, { pop: 24000, jobs: 48000, r: 1.2 }),  // 呼和浩特东站片区
      at(40.8580, 111.6850, { pop: 32000, jobs: 48000, r: 1.2 }),  // 成吉思汗大街·体育馆
      at(40.7680, 111.6820, { pop: 30000, jobs: 46000, r: 1.2 }),  // 锡林公园·内大南校区
      at(40.7950, 111.6080, { pop: 28000, jobs: 44000, r: 1.2 }),  // 城西·孔家营·西二环
      at(40.7620, 111.7450, { pop: 22000, jobs: 38000, r: 1.2 }),  // 金桥开发区·阿尔山路
    ],
    rural: { pop: 200, jobs: 60 },
    roadYears: { '京藏高速': 2004, '绕城高速': 2008, '快速路高架': 2016 },
    bridgeYears: {}, bridgeDefaultYear: 2000,
    railYears: { '京呼高铁': 2019 },
    simRoads: [],
    landmarks: [
      Object.assign(at(40.8180, 111.6650), { id: 'hh_xinhua', name: '新华广场与鼓楼商圈', w: 200, d: 160, year: 2000, kind: 'hall' }),
      Object.assign(at(40.7990, 111.6520), { id: 'hh_dazhao', name: '大召无量寺与塞上老街', w: 190, d: 160, year: 1580, kind: 'temple' }),
      Object.assign(at(40.8245, 111.6820), { id: 'hh_jiangjun', name: '绥远城将军衙署', w: 160, d: 130, year: 1739, kind: 'palace' }),
      Object.assign(at(40.8304, 111.6587), { id: 'hh_station', name: '呼和浩特火车站', w: 220, d: 115, year: 2000, kind: 'hall' }),
      Object.assign(at(40.8497, 111.7582), { id: 'hh_east_hsr', name: '呼和浩特东站（京呼高铁）', w: 270, d: 145, year: 2010, kind: 'hall' }),
      Object.assign(at(40.8315, 111.7280), { id: 'hh_museum', name: '内蒙古博物院与大剧院', w: 240, d: 170, year: 2007, kind: 'expo' }),
      Object.assign(at(40.8555, 111.6575), { id: 'hh_stadium', name: '呼和浩特体育场与内蒙古体育馆', w: 260, d: 210, year: 2007, kind: 'stadium' }),
      Object.assign(at(40.8055, 111.6880), { id: 'hh_imu', name: '内蒙古大学', w: 280, d: 220, year: 2000, kind: 'campus' }),
      Object.assign(at(40.8595, 111.6980), { id: 'hh_chinggis', name: '成吉思汗公园', w: 250, d: 190, year: 2005, kind: 'garden' }),
      Object.assign(at(40.7830, 111.5680), { id: 'hh_yili', name: '伊利现代智慧健康谷', w: 260, d: 200, year: 2022, kind: 'expo' }),
    ],
    facilities: [
      // 图内白塔国际机场 + 2026 西南缘盛乐新国际机场门户
      { id: 'hh_het', n: '呼和浩特白塔国际机场（HET）', t: 'air', at: ll(40.8515, 111.8240), rw: [ll(40.84780, 111.80420), ll(40.85480, 111.84580)], y0: 2000,
        pax: [[2000, 1.0], [2010, 3.2], [2019, 6.8], [2025, 7.6], [2038, 6.0]], note: '呼和浩特长期主干国际机场，紧邻地铁 1 号线白塔站。' },
      { id: 'hh_shengle_ext', n: '呼和浩特盛乐国际机场（西南缘接驳）', t: 'air', at: ll(40.7080, 111.5480), ext: ['SW', 32], y0: 2026,
        pax: [[2026, 4.5], [2030, 8.8], [2040, 12.0]], note: '和林格尔盛乐 4F 级新国际机场门户，经西南轨道走廊连接青城主城。' },
      // 铁路枢纽
      { id: 'hh_rail_main', n: '呼和浩特火车站', t: 'rail', lm: 'hh_station', pax: [[2000, 4.2], [2010, 5.4], [2020, 4.2], [2025, 4.6]] },
      { id: 'hh_rail_east', n: '呼和浩特东站（京呼高铁）', t: 'rail', lm: 'hh_east_hsr', y0: [2010, 12], pax: [[2011, 3.8], [2019.9, 8.8], [2025, 11.4]] },
      // 商圈、文旅、场馆、高校与医院
      { id: 'hh_xinhua_cbd', n: '新华广场与海亮中山路商圈', t: 'cbd', lm: 'hh_xinhua', w: [[2000, 0.102], [2024, 0.098]] },
      { id: 'hh_ruyi_cbd', n: '如意新区市政府与万达商务区', t: 'cbd', at: stAt('市政府', 40.8380, 111.7405), y0: 2005, w: [[2005, 0.032], [2024, 0.084]] },
      { id: 'hh_dazhao_f', n: '大召无量寺与塞上老街', t: 'scenic', lm: 'hh_dazhao', tour: true, w: 0.068 },
      { id: 'hh_museum_f', n: '内蒙古博物院与大剧院', t: 'venue', lm: 'hh_museum', y0: 2007, tour: true, w: 0.052 },
      { id: 'hh_stadium_f', n: '呼和浩特体育场', t: 'stadium', lm: 'hh_stadium', y0: 2007, w: 0.038 },
      { id: 'hh_imu_f', n: '内蒙古大学', t: 'uni', lm: 'hh_imu', w: 0.062 },
      { id: 'hh_imnu_f', n: '内蒙古师范大学与内大南校区', t: 'uni', at: stAt('内大南校区', 40.7578, 111.6856), w: 0.048 },
      { id: 'hh_hosp1', n: '内蒙古医科大学附属医院', t: 'hosp', at: stAt('附属医院', 40.8176, 111.6490), w: 0.062 },
      { id: 'hh_hosp2', n: '内蒙古自治区人民医院', t: 'hosp', at: ll(40.8080, 111.6940), w: 0.054 },
    ],
    districtLabels: [],
    tourism: [[2000, 0.75], [2010, 1.25], [2019.9, 2.15], [2020.3, 0.75], [2025, 2.55], [2040, 2.8]],
    events: [
      { y: 2000, m: 1, tag: '史实', title: '2000 年的塞外青城·呼和浩特', desc: '背靠大青山的草原首府尚无轨道交通，「中国乳都」与如意新区蓄势待发。' },
      { y: 2007, m: 8, tag: '史实', title: '内蒙古自治区成立 60 周年 · 博物院与体育场落成', desc: '内蒙古博物院、呼和浩特体育场与成吉思汗大街盛大落成，城市向东向北舒展。', fx: { grow: { region: ['ruyi_new'], jobs: 1.8, years: 8 } } },
      { y: 2010, m: 12, tag: '史实', title: '呼和浩特东站建成通车', desc: '草原丝路大型铁路枢纽东站启用，成为连通呼包鄂与进京通道的关键节点。' },
      { y: 2019, m: 12, tag: '史实', title: '京呼高铁与呼和浩特首条地铁同步开通', desc: '两小时直抵北京的京呼高铁正式通车！现实中草原首条地铁 1 号线同月迎客；本局路网完全由你自主规划。', fx: { demand: { lz: 1.35, hub: 1.3, months: 8, fade: 3 } }, task: { id: 'hh-e1', type: 'facShare', fac: 'hh_rail_east', target: 0.26, months: 42, rewardMonths: 1, title: '两小时进京高铁：直通呼和浩特东站', desc: '让呼和浩特东站到发旅客中至少 26% 乘坐你的地铁！' } },
      { y: 2022, m: 7, tag: '史实', title: '伊利现代智慧健康谷投产', desc: '青城西翼崛起世界级乳业科技与生态文旅产城融合新城。', fx: { grow: { region: ['tumd_w'], jobs: 1.7, years: 6 } } },
      { y: 2026, m: 6, tag: '史实', title: '盛乐新国际机场西南缘接驳开放', desc: '和林格尔盛乐新国际机场即将投运，把地铁向西南延伸至接驳口即可承接全新航空大客流！' },
      { y: 2027, m: 1, tag: '模拟', title: '进入模拟发展阶段', desc: '此后人口、道路与片区变化按模拟规则推演，不代表真实历史。' },
    ],
    histTasks: [
      { id: 'hh1', appear: [2000, 6], deadline: [2009, 12], type: 'connect', reward: 44000, title: '青城东西金廊：新华广场到内蒙古展览馆与市政府', desc: '沿新华大街串起老城核心、将军衙署与东区文化政务中心。连接新华广场、将军衙署、内蒙古展览馆与市政府。', anchors: [sa('新华广场'), sa('将军衙署'), sa('内蒙古展览馆'), sa('市政府')] },
      { id: 'hh2', appear: [2003, 1], deadline: [2012, 12], type: 'connect', reward: 46000, title: '南北黄金轴：呼和浩特站到新华广场与水上公园', desc: '贯通老火车站、新华广场、中山路商圈与玉泉/赛罕南翼。连接呼和浩特站、新华广场、中山路、大学西街与水上公园。', anchors: [sa('呼和浩特站'), sa('新华广场'), sa('中山路'), sa('大学西街'), sa('水上公园')] },
      { id: 'hh3', appear: [2006, 1], deadline: [2015, 12], type: 'connect', reward: 50000, title: '空铁东延：市政府到呼和浩特东站与白塔机场', desc: '把新华大街主轴向东一举接通呼和浩特东站与白塔国际机场！连接市政府、内蒙古大剧院、呼和浩特东站与白塔。', anchors: [sa('市政府'), sa('内蒙古大剧院'), sa('呼和浩特东站'), sa('白塔')] },
      { id: 'hh4', appear: [2009, 1], deadline: [2018, 12], type: 'connect', reward: 46000, title: '西延乳都廊道：新华广场到附属医院与西二环路', desc: '服务回民区医院、乌兰夫纪念馆与城西大型社区。连接新华广场、附属医院、乌兰夫纪念馆与西二环路。', anchors: [sa('新华广场'), sa('附属医院'), sa('乌兰夫纪念馆'), sa('西二环路')] },
      { id: 'hh5', appear: [2011, 1], deadline: [2020, 12], type: 'coverage', target: 0.38, reward: 50000, title: '覆盖青城近四成居民', desc: '步行 15 分钟可达地铁站的人口不低于全图人口的 38%。' },
      { id: 'hh6', appear: [2013, 1], deadline: [2022, 12], type: 'connect', reward: 48000, title: '北上大青山麓：呼和浩特站到成吉思汗公园与塔利东路', desc: '从老火车站北跨体育场，沿成吉思汗大街连接北翼新区。连接呼和浩特站、内蒙古体育馆、成吉思汗公园与塔利东路。', anchors: [sa('呼和浩特站'), sa('内蒙古体育馆'), sa('成吉思汗公园'), sa('塔利东路')] },
      { id: 'hh7', appear: [2016, 1], deadline: [2025, 12], type: 'connect', reward: 48000, title: '南进高校金桥：水上公园、内大南校区到阿尔山路', desc: '把南北干线向南延伸至锡林公园、内大南校区与金桥开发区。连接水上公园、锡林公园、内大南校区与阿尔山路。', anchors: [sa('水上公园'), sa('锡林公园'), sa('内大南校区'), sa('阿尔山路')] },
      { id: 'hh8', appear: [2019, 1], deadline: [2026, 12], type: 'connect', reward: 48000, title: '西拓健康谷：西二环路到伊利健康谷', desc: '把西翼轨网延至现代乳业科技新城伊利健康谷。连接西二环路与伊利健康谷。', anchors: [sa('西二环路'), sa('伊利健康谷')] },
      { id: 'hh9', appear: [2021, 1], deadline: [2026, 12], type: 'connect', reward: 46000, title: '北山与东站环接：丝绸之路大道到呼和浩特东站', desc: '打通成吉思汗大街东段与呼和浩特东站之间的快捷换乘。连接丝绸之路大道、百合路与呼和浩特东站。', anchors: [sa('丝绸之路大道'), sa('百合路'), sa('呼和浩特东站')] },
    ].map(function (t) { if (t.anchors) t.anchors = t.anchors.filter(Boolean); return t; }),
    dynTasks: [
      { id: 'hhd1', from: [2006, 1], to: [2024, 12], type: 'connect', months: 36, reward: 36000, title: '归化老城文旅线', desc: '把大召寺塞上老街与新华广场快捷相连。连接大召寺与新华广场。', anchors: [anchor('大召寺', 40.7990, 111.6520, 3), sa('新华广场')] },
      { id: 'hhd2', from: [2012, 1], to: [2026, 12], type: 'connect', months: 36, reward: 38000, title: '高校直通高铁东站', desc: '为内蒙古大学师生直通高铁东站提供便捷换乘。连接诺和木勒、内蒙古大剧院与呼和浩特东站。', anchors: [sa('诺和木勒'), sa('内蒙古大剧院'), sa('呼和浩特东站')] },
      { id: 'hhd3', from: [2017, 1], to: [2026, 12], type: 'connect', months: 36, reward: 38000, title: '东南城环联络', desc: '连接金桥喇嘛营片区与白塔空港西侧。连接阿尔山路与白塔西。', anchors: [sa('阿尔山路'), sa('白塔西')] },
    ].map(function (t) { t.anchors = t.anchors.filter(Boolean); return t; }),
    taskNote: '历史主题任务参考呼和浩特地铁 1、2 号线十字骨干及东西南北延伸走廊，不要求复刻真实线位。',
    scenarios: [
      { id: 'hh-sc1', theme: '呼和浩特：青城十字', title: '打造新华广场十字换乘大动脉', type: 'xferHub', from: [2004, 1], to: [2022, 12], months: 60, rewardMonths: 3, target: 3,
        desc: '呼和浩特老城与东区呈标准东西南北十字分布。全网建成至少 3 座换乘站，其中一座设在新华广场一带，撑起草原首府轨道骨架！',
        tips: ['新华广场紧邻中山路海亮商圈与呼和浩特站，是天然的超级十字换乘核心', '东西线东连东站与白塔机场，南北线南抵内大南校区与金桥', '严寒季节地下车站能带来极稳定的客流收益'] },
      { id: 'hh-sc2', theme: '呼和浩特：暖城通达', title: '老城与如意新区 70% 高密覆盖', type: 'regionCov', from: [2010, 1], to: [2026, 12], months: 66, rewardMonths: 3,
        regions: ['xincheng', 'huimin', 'ruyi_new'], areaName: '新城、回民老城与如意新区', target: 0.70,
        desc: '漫长冬日里温暖准点的地铁最受青城市民欢迎。让新城区、回民区与如意新区 70% 以上居民步行可达地铁站！',
        tips: ['新华大街东西轴 + 成吉思汗大街北轴 + 呼和浩特站南北轴三线成格可高效达标', '提前布局呼和浩特东站获取建设奖励'] },
    ],
    dataNote: [
      ['真实地理', 'hist', '大青山麓林地、小黑河水系、干道、京包与京呼高铁走廊、区街边界与 47 座真实地铁/铁路站名来自 OpenStreetMap（© OpenStreetMap 贡献者，ODbL 1.0），按 250 m 网格投影。'],
      ['史实参考', 'hist', '2007 内蒙古博物院与体育场落成、2010 呼和浩特东站通车、2019 年 12 月京呼高铁与呼和浩特地铁 1 号线同步开通、2020 2 号线成十字网、2022 伊利健康谷与 2026 盛乐新机场。'],
      ['估算', 'est', '2000 年人口与就业分布、增长曲线、公交比重、机场与高铁客流、防寒造价与经营参数。'],
      ['模拟', 'sim', '2026 年之后的发展、居民出行选择、道路拥堵、客流与财政结果。真实的呼和浩特地铁不会自动出现。'],
      ['', '', '本图为非商业社区改版地图，模拟结果不得作为真实呼和浩特交通规划预测。'],
    ],
    // 线路配色参考呼和浩特地铁 1 号线草原红与 2 号线青城蓝
    lineColorsNice: ['#d62828', '#0072bc', '#009e49', '#e68a00', '#7b4397', '#0097a7', '#c2185b', '#5d4037'],
  };

  data.places = (G.places || []).map(function (p) { return [p[0], p[1], p[2], p[3]]; });
  for (const lm of data.landmarks) lm.real = true;

  (CM.MAP_LIST = CM.MAP_LIST || []).push({
    id: 'hh', name: '呼和浩特', title: '呼和浩特 · 2000', sub: '真实地理 · 2000 年起 · 人民币 · 草原首府青城与京呼高铁 · 社区扩展',
    desc: '背靠阴山大青山的草原首府「青城」：从 2000 年零地铁起步，沿新华大街与锡林南路构筑防寒十字轨网，串联大召寺、如意新区、2010 呼和浩特东站、图内白塔国际机场、2019 京呼高铁与 2026 盛乐新机场门户。',
    facts: [['范围', '30 km × 23 km'], ['起始', '2000 年'], ['人口', '约 152 万'], ['货币', '人民币（CNY）'], ['制式', '地铁'], ['模式', '经营挑战 / 自由建造']],
    modes: ['challenge', 'free'], kind: 'real', mapVersion: 1,
    region: '中国内地', tagline: '阴山脚下草原青城，织就防寒十字轨网直通东站、白塔机场与京呼高铁', difficulty: 2, tags: ['草原首府', '高寒地铁', '双机场演进', '京呼高铁', '社区扩展'],
    intro: '呼和浩特坐落于阴山大青山南麓，由明代归化城与清代绥远城融汇成今日「青城」。2000 年开局时尚无地铁，新华广场与中山西路商圈是绝对核心。你可以在漫长严寒的塞外气候中打造温暖准点的地下十字干线，串联大召寺塞上老街、如意新区、2010 呼和浩特东站、图内白塔国际机场与伊利健康谷，迎接 2019 年京呼高铁两小时入京热潮与 2026 年西南缘盛乐新国际机场时代！',
    features: [
      ['building', '青城东移与乳都腾飞', '从归化老城与新华广场向东拓展如意新区与东站，向西辐射伊利现代智慧健康谷'],
      ['train', '高寒防冻草原十字骨干', '冬季严寒赋予地下地铁极高吸引力，新华广场十字换乘撬动全城客流'],
      ['camera', '敕勒川草原与盛夏那达慕', '2019 京呼高铁拉来大批京津冀避暑客流，大召寺与博物院文旅旺盛'],
      ['plane', '白塔机场 + 2026 盛乐新机场门户', '图内白塔国际机场（08/26 跑道）+ 2026 西南缘盛乐 4F 新机场接驳'],
    ],
    highlights: [[2007, '内蒙古博物院与体育场'], [2010, '呼和浩特东站启用'], [2019, '京呼高铁 & 1 号线通车背景'], [2020, '2 号线十字成网背景'], [2022, '伊利现代智慧健康谷'], [2026, '盛乐新机场西南缘开放']],
    geo: G, data: data,
    cfg: {
      W: 120, H: 92, ZONE: 4, START: { y: 2000, m: 1, d: 1, minute: 360 },
      workWeek: { sat: [[2000, 0.52], [2020, 0.42]], school: [[2000, 0.42], [2020, 0.28]] },
      growth: Object.assign({}, CM.CFG.growth, {
        popCurve: [[2000, 1.52e6], [2005, 1.78e6], [2010, 2.05e6], [2015, 2.28e6], [2020, 2.52e6], [2026, 2.70e6], [2035, 2.86e6], [2050, 2.98e6], [2300, 3.05e6]],
        histEnd: 2026,
        jobsRatio: [[2000, 0.49], [2012, 0.52], [2024, 0.55]],
      }),
      money: { code: 'CNY', unit: '元', wan: '万元', yi: '亿元', sym: '¥' },
      econBase: 2000,
      cost: Object.assign({}, CM.CFG.cost, {
        trackPerKm: { underground: 15800, surface: 3900, elevated: 7000 },
        riverPerKm: { underground: 23500, surface: 11000, elevated: 13000 },
        hillPerKm: 5200, protectedPerKm: 5500,
        station: { underground: { S: 11800, M: 19500, L: 30500 }, elevated: { S: 4900, M: 7900, L: 12800 }, surface: { S: 2800, M: 4600, L: 7500 } },
        demolishPerCell: 22000,
        inflation: [[2000, 0.025], [2010, 0.034], [2020, 0.022], [2027, 0.02]],
      }),
      ops: Object.assign({}, CM.CFG.ops, { carKmCost: 0.00145, stationDaily: { S: 1.25, M: 2.1, L: 3.4 }, inflation: [[2000, 0.025], [2015, 0.029], [2027, 0.02]] }),
      fareDefault: { mode: 'dist', base: 2, step: 1, stepKm: 6, cap: 8 }, fareRange: { min: 0, max: 14, step: 0.5, scale: true },
      economy: Object.assign({}, CM.CFG.economy, {
        startFunds: 180000,
        grantBase: [[2000, 4200], [2008, 7200], [2015, 10200], [2020, 12200], [2025, 13600], [2035, 14600], [2050, 15200]],
        debtLimit: -120000, rewardScale: 0.14,
        bonds: { local: { rate: [[2000, 0.048], [2012, 0.043], [2020, 0.034], [2035, 0.032]], quotaMonths: 6, capMonths: 28 }, ct: { spread: 0.015, quotaMonths: 4, capMonths: 18 }, term6: 0.004 },
      }),
      choice: Object.assign({}, CM.CFG.choice, {
        carAccess: 6.2,
        vot: [[2000, 11], [2010, 22], [2020, 38], [2030, 48]],
        carCostPerKm: [[2000, 0.60], [2015, 0.78], [2025, 0.88]],
        parking: [[2000, 2], [2015, 6], [2025, 10]],
        occupancy: [[2000, 2.05], [2015, 1.62], [2025, 1.48]],
        hoRate: [[2000, 0.26], [2015, 0.33], [2025, 0.38]],
        workerRate: [[2000, 0.46], [2015, 0.49], [2025, 0.51]],
        distDecayHW: [[2000, 5.0], [2015, 6.4], [2025, 7.4]],
        distDecayHO: [[2000, 2.7], [2015, 3.5], [2025, 4.0]],
        purposeShare: { sc: [[2000, 0.22], [2025, 0.19]], md: [[2000, 0.06], [2025, 0.08]], lz: [[2000, 0.24], [2025, 0.31]] },
      }),
      road: Object.assign({}, CM.CFG.road, { capGrowth: [[2000, 0.95], [2012, 1.35], [2024, 1.65], [2040, 1.78]] }),
      macro: {
        area: '地图范围（呼和浩特市新城、回民、玉泉、赛罕与如意新区）', region: '中国内地',
        gdp0: 2100000, revRatio: [[2000, 0.095], [2015, 0.108], [2030, 0.114]], revElastic: 1.22,
        prod: [[2000, 0.085], [2010, 0.095], [2018, 0.052], [2024, 0.055], [2035, 0.038]],
        infl: [[2000, 0.015], [2008, 0.045], [2015, 0.020], [2022, 0.018], [2027, 0.020]], longRun: { infl: 0.02 }, histEnd: 2026,
        struct: { trade: 0.50, fin: 0.48, ind: 0.65, tour: 0.78, prop: 0.58 },
        events: [
          { id: 'gfc2008', y: 2008, m: 10, scale: 0.45 },
          { id: 'hh_hsr2019', y: 2019, m: 12, kind: 'boom', scope: '本地', title: '京呼高铁贯通拉动绿色算力与文旅', desc: '融入北京两小时经济圈，草原文旅与云计算大数据产业加速集聚。', lv: [0.014, 0.018, 0.012, 0] },
          { id: 'covid2020', y: 2020, m: 2, scale: 0.7 },
        ],
      },
    },
    cam: { cx: 52, cy: 40, zoom: 16 },
  });
})(window.CM);
