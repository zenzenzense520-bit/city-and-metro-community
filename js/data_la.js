'use strict';
// 洛杉矶 · 1980 场景（非商业社区改版）。地理来自 OpenStreetMap（geo_la.js，现代数据，含太平洋与圣莫尼卡湾海岸线、
// 圣莫尼卡山脉与好莱坞山、洛杉矶河、圣佩德罗与长滩港湾），覆盖 46 km × 51 km（洛杉矶市中心联合车站、好莱坞、韩国城、
// 比佛利山、世纪城、UCLA 西木区、圣莫尼卡海滩、威尼斯海滩、卡尔弗城、英格尔伍德 SoFi 球场、LAX 国际机场、南湾托伦斯、
// 康普顿、长滩市中心、东洛杉矶、帕萨迪纳玫瑰碗、格伦代尔、伯班克机场与北好莱坞）。
// 本文件补充 1980 年起（现代地铁归零、A 号提案公投前夜）的片区开放、无地铁开局、重型地铁 + 现代轻轨（lrt 制式，1985 解锁）协同、
// 1984 与 2028 双届洛杉矶奥运会及 1994/2026 世界杯、1994 北岭 6.7 级大地震、圣莫尼卡山脉穿山工程、
// 图内 LAX / BUR / LGB 三机场跑道与 3D 航站楼、本地任务与美元经营参数。坐标单位为格（250 m），用 ll(纬度, 经度) 换算。
(function (CM) {
  const G = CM.GEOS && CM.GEOS.la; if (!G) return;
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
  const LAX_AIR = poly([[33.9545, -118.4360], [33.9545, -118.3790], [33.9310, -118.3790], [33.9310, -118.4360]]);
  const BUR_AIR = R4(34.2125, 34.1920, -118.3720, -118.3470);
  const LGB_AIR = R4(33.8285, 33.8050, -118.1650, -118.1360);
  const GRIFFITH_PK = R4(34.1550, 34.1120, -118.3320, -118.2720);
  const SMM_HILLS = poly([[34.1420, -118.5360], [34.1420, -118.3450], [34.0880, -118.3450], [34.0880, -118.5360]]);
  const DTLA_CORE = R4(34.0720, 34.0220, -118.2820, -118.2220);
  const HOLLYWOOD_KT = R4(34.1120, 34.0450, -118.3720, -118.2780);
  const WESTSIDE_UCLA = R4(34.0880, 34.0150, -118.4720, -118.3700);
  const SF_VALLEY = R4(34.2120, 34.1350, -118.5150, -118.3400);
  const SOUTH_LA = R4(34.0250, 33.9180, -118.3550, -118.2250);
  const COMPTON_CORE = R4(33.9280, 33.8600, -118.2650, -118.1800);
  const EAST_LA = R4(34.1120, 34.0000, -118.2280, -118.1350);
  const NORTHRIDGE_Q = R4(34.2120, 34.0150, -118.5200, -118.3300);

  // 背景交通：1992 年起通车的南加州 Metrolink 区域通勤铁路与美铁太平洋冲浪者号
  const BG_LINES = [
    { id: 'la_metrolink_val', kind: 'rail', name: 'Metrolink 羚羊谷/文图拉线（联合车站—格伦代尔—伯班克—范奈斯）', color: '#0072bc', speed: 95, head: [[1992.8, 35], [2015, 22]], y0: [1992, 10],
      stops: [['洛杉矶联合车站', ...stAt('联合车站', 34.0562, -118.2365)], ['格伦代尔', ...rlAt('格伦代尔', 34.1235, -118.2591)], ['伯班克市中心', ...rlAt('伯班克市中心', 34.1784, -118.3119)], ['伯班克机场南', ...rlAt('伯班克机场南', 34.1929, -118.3536)], ['范奈斯', ...rlAt('范奈斯', 34.2111, -118.4466)]] },
    { id: 'la_metrolink_oc', kind: 'rail', name: 'Metrolink 橙县与太平洋冲浪者号（联合车站—商业城—诺沃克）', color: '#e67e22', speed: 100, head: [[1992.8, 38], [2015, 25]], y0: [1992, 10],
      stops: [['洛杉矶联合车站', ...stAt('联合车站', 34.0562, -118.2365)], ['商业城', ...rlAt('商业城', 33.9901, -118.1462)], ['诺沃克/圣菲斯普林斯', ...rlAt('诺沃克/圣菲斯普林斯', 33.9136, -118.0628)]] },
  ];

  // 路面公交（极高小汽车主导度背景下的 Metro Bus）
  const MODES = [
    { id: 'bus', name: '洛杉矶大都会公交（SCRTD / Metro Bus）', color: '#e67e22', share: [[1980, 0.09], [1995, 0.085], [2010, 0.08], [2025, 0.075]] },
  ];
  const BG_SHARE = [1980, 1990, 2000, 2010, 2020, 2030].map(function (y) { return [y, +MODES.reduce(function (s, m) { return s + CM.U.interp(m.share, y); }, 0).toFixed(3)]; });

  const data = {
    traits: [
      { use: 'roadTransit', star: true, icon: 'bus', label: '高速公路之都与「零轨道」开局',
        text: '1961 年太平洋红电车彻底拆除后，1980 年的洛杉矶沦为全球私家车依赖度最高的大都会，405/10/101 高速常年水泄不通，建轨即从海量车潮中抢回客源',
        why: '洛杉矶拥有 I-405、I-10、US-101、I-110 等纵横交错的超级高速网；1980 年 11 月选民通过 A 号提案消费税，开启美国当代最宏大的重塑城市轨道工程。' },
      { use: 'disaster', level: 'heavy', star: true, icon: 'wave', label: '1994 年北岭 6.7 级大地震',
        text: '1994 年 1 月北岭强震震塌圣莫尼卡 I-10 高速与多座立交桥，地下地铁却毫发无损，全城抗震意识与轨道信任度大增',
        viz: { kind: 'blackout', d: 17, days: 4 },
        on: { y: 1994, m: 1, title: '1994 年北岭 6.7 级大地震', desc: '1 月 17 日凌晨强震撼动圣费尔南多谷与西区，I-10 圣莫尼卡高速与 I-5/14 枢纽坍塌中断数月；地下轨道经受住考验并紧急承接巨量避险通勤。' },
        damage: { area: NORTHRIDGE_Q },
        why: '1994 年北岭地震重创洛杉矶高速路网，迫使数十万市民转乘新开通的地铁红线与 Metrolink，有力推动后续轨交公投通过。' },
      { use: 'megaEvent', level: 'mid', star: true, icon: 'trophy', label: '1984 & 2028 双届洛杉矶奥运会与世界杯',
        text: '横跨四十四年的 1984、2028 两届夏季奥运会与 1994/2026 足球世界杯在纪念体育场、玫瑰碗与 SoFi 球场点燃全球体育狂欢',
        bid: { y: 2017, m: 9, title: '洛杉矶获授 2028 夏季奥运会主办权', desc: '国际奥委会正式宣布洛杉矶承办 2028 奥运会，南加州加速冲刺「无车奥运（Transit-First Games）」，联邦与州轨道基建拨款明显抬升。' },
        open: [2028, 7],
        why: '1984 年洛杉矶奥运开创商业办奥先河，2017 年获授 2028 年奥运主办权更提出「无车奥运」目标，强力驱动 D 线紫线西延 UCLA 与 LAX 机场空铁直连。' },
      { use: 'newDistrict', icon: 'building', label: '多核蔓延都会：西区科技硅滩与英格尔伍德崛起',
        text: '不同于单中心城市，洛杉矶由 DTLA、好莱坞、世纪城/比佛利山、圣莫尼卡「硅滩」、帕萨迪纳与长滩多个强中心构成，英格尔伍德更崛起为超级体育娱乐中心',
        why: '洛杉矶多中心、低密度蔓延的空间格局要求重型地铁服务核心高密轴（威尔希尔—好莱坞），再以高性价比轻轨大面积拉网通向海滩与远郊。' },
      { use: 'foresight', level: 'mid', icon: 'flag', label: '英格尔伍德 SoFi 体育城提前布局',
        id: 'la-sofi', at: 'la_sofi', ym: [2020, 9], before: 2018, r: 7, region: 'inglewood_sb', title: 'SoFi 超级球场与体育娱乐城落成',
        hit: '耗资数十亿美元的 SoFi 球场与快船新主场直觉巨蛋相继落户英格尔伍德，早已就位的{st}站让赛事散场无需陷入数小时停车噩梦！',
        miss: 'SoFi 球场与周边演艺场馆迎来七万观众同场盛事，周边却缺乏轨道站，世纪大道与 405 高速堵成一片红灯。',
        why: '2020 年启用的 SoFi 体育场承办超级碗、2026 世界杯与 2028 奥运开幕式，促使 K 线轻轨与英格尔伍德接驳成为焦点。' },
      { use: 'foresight', level: 'mid', icon: 'flag', label: 'LAX 国际机场轨道总枢纽提前布局',
        id: 'la-lax', pos: ll(33.9502, -118.3788), ym: [2025, 6], before: 2022, r: 7, region: 'inglewood_sb', title: 'LAX/Metro 空铁联运中心启用',
        hit: '全美最繁忙国际门户之一的 LAX 终于告别「没有直达轨道」的历史，早已修通的{st}站让旅客直抵马蹄形航站楼群！',
        miss: 'LAX 航站楼环形车道常年寸步难行，距 2028 奥运日益临近，机场仍未接入骨干轨网。',
        why: '长期以来 LAX 是全球罕见没有轨交直连的大型国际机场，2025 年 LAX/Metro 换乘中心与捷运旅客系统终于补齐这一短板。' },
      { use: 'modeChart', existing: true, why: '洛杉矶大都会公交（Metro Bus）出行占比为估算，反映极度汽车主导的底色。' },
      { use: 'tourism', icon: 'camera', label: '好莱坞、圣莫尼卡海滩、环球影城与迪士尼之门',
        text: '好莱坞星光大道、环球影城、格里菲斯天文台、圣莫尼卡栈桥、威尼斯海滩、盖蒂中心与比佛利山罗迪欧大道全年游人如织',
        why: '娱乐、影视与阳光海岸经济使洛杉矶成为北美最重要的国际旅游门户之一。' },
      { use: 'scenic', label: '圣莫尼卡山脉与格里菲斯公园', why: '横亘洛杉矶盆地与圣费尔南多谷之间的好莱坞山、圣莫尼卡山脉与格里菲斯公园禁止地面开发，南北穿山须掘隧道（如卡胡恩加山口与塞普尔韦达山口）。' },
      { use: 'finance', flavor: 'us' },
    ],
    city: '洛杉矶', festivals: ['laoscars', 'july4', 'christmas', 'nye'],
    riverName: '洛杉矶河', seaName: '太平洋与圣莫尼卡湾', hsrYear: 2030,
    roadsAtStart: true,
    stages: [[1990, '高速之都与零轨道年代'], [2003, '蓝线红线破冰与震后扩网'], [2016, '海滩博览线与轻轨大潮'], [2024, '区域联通与冲刺 2028 奥运']], stageLast: '无车奥运与多核大都会',
    eras: [
      { id: 'la-e1', from: 1980, name: '高速之都与零轨道年代', tag: '史实',
        summary: '史实：1980 年的洛杉矶拥有全美最密集的高速公路网却没有一公里地铁或轻轨；同年 11 月选民通过 A 号提案消费税，为现代 LA Metro 奠基；1984 年成功举办第 23 届夏季奥运会。估算：DTLA 金融塔群、韩国城、好莱坞与长滩港客流庞大但严重受困高速堵车。',
        grow: { pop: { dtla: 1.0, hollywood_kt: 1.25, westside_ucla: 1.15, south_la: 1.3, east_la: 1.25, sf_valley: 1.35, long_beach: 1.2, pasadena_gl: 1.15 },
          jobs: { dtla: 1.35, westside_ucla: 1.45, hollywood_kt: 1.3, south_bay: 1.35, sf_valley: 1.3, long_beach: 1.2 } },
        demand: { decayHW: 1.02 },
        corridors: [{ a: 'hollywood_kt', b: 'dtla', f: 1.3 }, { a: 'westside_ucla', b: 'dtla', f: 1.25 }, { a: 'south_la', b: 'dtla', f: 1.2 }],
        goals: [{ id: 'la-g1', type: 'connect', months: 48, reward: 42000, title: '重返轨道第一线：联合车站到韩国城', desc: '沿洛杉矶人口密度最高的市中心—威尔希尔走廊破冰开局。连接联合车站、第七街/地铁中心、西湖/麦克阿瑟公园与威尔希尔/佛蒙特。', anchors: [sa('联合车站'), sa('第七街/地铁中心'), sa('西湖/麦克阿瑟公园'), sa('威尔希尔/佛蒙特')].filter(Boolean) }] },
      { id: 'la-e2', from: 1990, name: '蓝线红线通车、北岭强震与轻轨起飞', tag: '史实',
        summary: '史实：1990 年蓝线（DTLA—长滩）轻轨通车终结洛杉矶近三十年无轨史；1993 年首条重型地铁红线开通，1994 年经历北岭 6.7 级大地震与美国世界杯玫瑰碗决赛，1995 年绿线沿 105 高速通往机场外围，2000 年红线穿山通抵好莱坞与北好莱坞！估算：轨道客流稳步起势。',
        grow: { pop: { sf_valley: 1.35, south_la: 1.25, east_la: 1.2, inglewood_sb: 1.2, long_beach: 1.2, dtla: 1.15 },
          jobs: { westside_ucla: 1.4, dtla: 1.25, pasadena_gl: 1.25, sf_valley: 1.3, inglewood_sb: 1.2 } },
        demand: { sh: 1.05, hub: 1.12, decayHW: 1.08 },
        corridors: [{ a: 'sf_valley', b: 'hollywood_kt', f: 1.3 }, { a: 'long_beach', b: 'dtla', f: 1.25 }],
        goals: [{ id: 'la-g2', type: 'connect', months: 54, reward: 48000, title: '好莱坞穿山地铁：韩国城直抵北好莱坞', desc: '向北下穿好莱坞山进入圣费尔南多谷！连接威尔希尔/佛蒙特、好莱坞/高地、环球影城与北好莱坞。', anchors: [sa('威尔希尔/佛蒙特'), sa('好莱坞/高地'), sa('环球影城'), sa('北好莱坞')].filter(Boolean) }] },
      { id: 'la-e3', from: 2008, name: 'Measure R/M 超级扩网与直抵海滩', tag: '史实',
        summary: '史实：洛杉矶选民先后以高票通过 Measure R（2008）与 Measure M（2016）千亿美元轨交税！2012/2016 年博览线一路修抵南加大、卡尔弗城与圣莫尼卡海滩，2020 年 SoFi 球场落成，2023 年市中心区域连接隧道贯通 A/E 双线。估算：西区「硅滩」与 DTLA 居住回流强劲。',
        grow: { pop: { dtla: 1.65, westside_ucla: 1.3, inglewood_sb: 1.35, sf_valley: 1.2, pasadena_gl: 1.2 },
          jobs: { westside_ucla: 1.55, dtla: 1.45, inglewood_sb: 1.65, hollywood_kt: 1.35, long_beach: 1.25 } },
        demand: { lz: 1.18, hub: 1.22, decayHW: 1.14 },
        corridors: [{ a: 'westside_ucla', b: 'dtla', f: 1.35 }, { a: 'inglewood_sb', b: 'dtla', f: 1.25 }] },
      { id: 'la-e4', from: 2025, name: 'LAX 联通、2026 世界杯与 2028 无车奥运', tag: '史实',
        summary: '史实：2025—2027 年 LAX 机场轨道枢纽、D 线紫线西延比佛利山—世纪城—UCLA 陆续完工，迎接 2026 世界杯与 2028 洛杉矶夏季奥运会！估算：全网向多中心网格化大都会转型。',
        grow: { pop: { dtla: 1.45, inglewood_sb: 1.4, westside_ucla: 1.3, sf_valley: 1.2 },
          jobs: { inglewood_sb: 1.5, westside_ucla: 1.4, dtla: 1.4, long_beach: 1.25 } },
        demand: { lz: 1.25, hub: 1.28 } },
    ],
    briefing: {
      lead: '1980 年的洛杉矶拥有全球最壮观的高速公路网，却没有一公里地铁或轻轨——昔日纵横南加州的红色太平洋电车早已湮没在汽车洪流中。从 1980 年 A 号提案公投起步，你需要用重型地铁穿透威尔希尔高密走廊与好莱坞山进入圣费尔南多谷，并用 1985 年解锁的现代轻轨（lrt 制式）低成本向圣莫尼卡海滩、长滩港、帕萨迪纳玫瑰碗与 LAX 国际机场全面拉网，历练 1984 奥运、1994 北岭大地震与 2028「无车奥运」！',
      modes: [
        ['metro', '重型地铁 + 现代轻轨（1985）', '开局可修建大运量重型地铁（B/D 线）；1985 年起解锁高性价比现代轻轨（lrt 制式，A/C/E/K 线），横扫广袤的洛杉矶盆地！'],
        ['bus', '极高汽车依赖与 Metro Bus', '私家车占比冠绝全球，但 405 与 10 号高速日日大堵车，一旦轨道成形便能从车海中持续夺回客流。'],
        ['rail', '联合车站与 1992 Metrolink', '西班牙殖民复兴风格的洛杉矶联合车站是全城总门户，1992 年起汇集南加州通勤铁路。'],
        ['plane', 'LAX / BUR / LGB 三大机场与双奥运', '图内完整呈现 LAX 四条平行跑道、伯班克与长滩三机场，串联纪念体育场、玫瑰碗与 SoFi 超级球场！'],
      ],
    },
    airport: null,
    linkRoadYears: true,
    bgViz: {
      ferries: [
        { name: '长滩—圣佩德罗水岸渡轮', piers: ['长滩彩虹港', '圣佩德罗码头'], river: '圣佩德罗湾', from: 1980, n: 2, color: '#0077b6', pts: [ll(33.7605, -118.1930), ll(33.7580, -118.2720)] },
      ],
    },
    bg: {
      name: '洛杉矶大都会公交与 Metrolink 通勤铁路', share: BG_SHARE, modes: MODES,
      road: [[1980, 0.56], [1995, 0.62], [2015, 0.65], [2025, 0.62]], slow: [[1980, 1.40], [2000, 1.56], [2020, 1.62]],
      speed: [[1980, 17]], wait: [[1980, 14], [2005, 11], [2025, 9.5]],
      fare: [[1980, 0.65], [1995, 1.25], [2010, 1.50], [2025, 1.75]],
      maxShare: 0.65, waitCap: 22, lines: BG_LINES,
    },
    // LAX 四条平行跑道 + 伯班克 BUR 双交叉跑道 + 长滩 LGB 双跑道（全部 OSM 实测）
    runways: [
      { a: ll(33.94912, -118.43118), b: ll(33.95211, -118.40197), from: 1980 },
      { a: ll(33.94700, -118.43292), b: ll(33.95047, -118.39906), from: 1980 },
      { a: ll(33.93584, -118.41935), b: ll(33.93956, -118.38294), from: 1980 },
      { a: ll(33.93366, -118.41902), b: ll(33.93737, -118.38272), from: 1980 },
      { a: ll(34.20988, -118.35978), b: ll(34.19486, -118.35565), from: 1980 },
      { a: ll(34.19766, -118.35000), b: ll(34.19791, -118.36914), from: 1980 },
      { a: ll(33.80695, -118.13825), b: ll(33.82616, -118.16150), from: 1980 },
      { a: ll(33.82275, -118.15923), b: ll(33.82270, -118.14316), from: 1980 },
    ],
    regions: [
      { id: 'lax_air', name: '洛杉矶国际机场（LAX）', poly: LAX_AIR, open: null, hub: true, empty: true, lockNote: '国际机场四跑道区不开发，可在东侧 LAX 换乘枢纽或地下接驳航站楼', note: '北美西岸第一大国际航空枢纽（史实）；范围内可以地下设站与穿越' },
      { id: 'bur_air', name: '好莱坞伯班克机场（BUR）', poly: BUR_AIR, open: null, hub: true, empty: true, lockNote: '机场用地不开发，可周边设站接驳', note: '服务好莱坞与圣费尔南多谷的便捷国内机场（史实）' },
      { id: 'lgb_air', name: '长滩机场（LGB）', poly: LGB_AIR, open: null, hub: true, empty: true, lockNote: '机场用地不开发，可周边设站接驳', note: '南洛杉矶与长滩的历史航空港（史实）' },
      { id: 'griffith_pk', name: '格里菲斯公园与好莱坞山', poly: GRIFFITH_PK, scenic: true, relief: 3, open: null, note: '北美最大城市山地公园之一与好莱坞标志山岭：只能地下穿越' },
      { id: 'smm_hills', name: '圣莫尼卡山脉与盖蒂山岭', poly: SMM_HILLS, scenic: true, relief: 3, open: null, note: '分隔洛杉矶西区与圣费尔南多谷的绵延山脉：只能地下隧道穿山' },
      // 洛杉矶市核心分区（多边形优先于整个 Los Angeles admin8）
      { id: 'dtla', name: '洛杉矶市中心（DTLA·联合车站·南加大）', poly: DTLA_CORE, open: 1980, plan: 'cbd', note: '联合车站、邦克山金融区、小东京、唐人街、会展中心与南加大（史实）' },
      { id: 'hollywood_kt', name: '好莱坞与韩国城（威尔希尔主轴）', poly: HOLLYWOOD_KT, open: 1980, plan: 'cbd', note: '洛杉矶人口最稠密的威尔希尔走廊、韩国城、好莱坞星光大道与影业中心（史实）' },
      { id: 'westside_ucla', name: '西区·比佛利山·世纪城·UCLA', poly: WESTSIDE_UCLA, open: 1980, plan: 'cbd', note: '比佛利山、世纪城摩天办公群、UCLA 西木区与圣莫尼卡东缘（史实）' },
      { id: 'sf_valley', name: '圣费尔南多谷（北好莱坞·范奈斯·影城）', poly: SF_VALLEY, open: 1984, plan: 'mix', note: '翻越好莱坞山以北的百万级谷地住商区与环球影城（史实）' },
      { id: 'south_la', name: '南洛杉矶与博览公园（USC·瓦茨）', poly: SOUTH_LA, open: 1980, plan: 'oldmix', note: '洛杉矶纪念体育场（双届奥运主场）、博览会公园与瓦茨走廊（史实）' },
      { id: 'compton_core', name: '康普顿核心走廊', poly: COMPTON_CORE, open: 1982, plan: 'resind', note: '蓝线与绿线沿线的康普顿及南洛杉矶核心社区（史实）' },
      { id: 'east_la', name: '东洛杉矶·博伊尔高地·高地公园', poly: EAST_LA, open: 1980, plan: 'oldmix', note: '洛杉矶河东岸历史社区与通往帕萨迪纳、圣盖博谷的东翼廊道（史实）' },
      // 独立卫星城市（按 OSM admin_level 8）
      { id: 'santa_monica', name: '圣莫尼卡与卡尔弗城（硅滩）', streets: ['圣莫尼卡', '卡尔弗城', '西好莱坞', '比佛利山'], open: 1980, plan: 'cbd', note: '圣莫尼卡海滩栈桥、第三街步行街、卡尔弗城影业与「硅滩」科技集群（史实）' },
      { id: 'inglewood_sb', name: '英格尔伍德·埃尔塞贡多·霍索恩', streets: ['英格尔伍德', '埃尔塞贡多', '霍索恩', '加迪纳', '朗代尔'], open: 1982, plan: 'mix', note: 'SoFi 超级球场、直觉巨蛋、LAX 航空航天基地与 K 线走廊（史实）' },
      { id: 'south_bay', name: '南湾海滩与托伦斯', streets: ['曼哈顿海滩', '赫莫萨海滩', '雷东多海滩', '托伦斯', '洛米塔', '帕洛斯弗迪斯牧场', '帕洛斯弗迪斯庄园', '罗林希尔斯', '罗林希尔斯庄园'], open: 1988, plan: 'res', note: '太平洋海滨社区、航空航天研发与南湾居住带（史实）' },
      { id: 'compton_gateway', name: '卡森·唐尼·诺沃克与南翼走廊', streets: ['卡森', '林伍德', '南门', '派拉蒙', '唐尼', '诺沃克', '贝尔弗劳尔', '莱克伍德', '喜瑞都', '弗农', '商业城', '蒙特贝洛', '皮科里韦拉', '惠蒂尔'], open: 1982, plan: 'resind', note: '洛杉矶南翼蓝线与绿线沿线的庞大工业与居住走廊（史实）' },
      { id: 'long_beach', name: '长滩与圣佩德罗港湾', streets: ['长滩', '信号山'], open: 1982, plan: 'mix', note: '北美吞吐量第一的洛杉矶—长滩超级双港、玛丽皇后号与蓝线南端终点（史实）' },
      { id: 'pasadena_gl', name: '帕萨迪纳·格伦代尔·伯班克', streets: ['帕萨迪纳', '南帕萨迪纳', '格伦代尔', '伯班克', '阿尔罕布拉', '蒙特雷公园', '圣盖博', '拉肯亚达'], open: 1982, plan: 'mix', note: '玫瑰碗球场、加州理工、迪士尼与华纳兄弟片厂集群及圣盖博谷门户（史实）' },
      { id: 'la_rest', name: '大洛杉矶滨海与威尼斯片区', streets: ['洛杉矶'], open: 1980, plan: 'res', note: '威尼斯海滩、玛丽安德尔湾、西木南翼与圣佩德罗港口城区（史实）' },
    ],
    defaultRegion: { id: 'outer', name: '大洛杉矶外围走廊', open: 1995, plan: 'res', sim: true },
    plans: CM.DATA.plans,
    // 1980 年人口与就业中心（估算，地图核心区约 540 万人）
    centers: [
      at(34.0486, -118.2588, { pop: 42000, jobs: 185000, r: 1.3 }), // DTLA 金融区·第七街·联合车站
      at(34.0618, -118.3016, { pop: 56000, jobs: 96000, r: 1.2 }),  // 韩国城·威尔希尔/佛蒙特
      at(34.1016, -118.3387, { pop: 46000, jobs: 88000, r: 1.2 }),  // 好莱坞·高地/藤街
      at(34.0620, -118.4080, { pop: 32000, jobs: 108000, r: 1.3 }), // 比佛利山·世纪城
      at(34.0689, -118.4452, { pop: 34000, jobs: 82000, r: 1.2 }),  // UCLA 西木区
      at(34.0145, -118.4910, { pop: 30000, jobs: 72000, r: 1.3 }),  // 圣莫尼卡市中心·海滩
      at(34.0278, -118.3886, { pop: 32000, jobs: 58000, r: 1.2 }),  // 卡尔弗城·影厂带
      at(34.0180, -118.2860, { pop: 48000, jobs: 68000, r: 1.3 }),  // USC 南加大·博览公园
      at(34.1685, -118.3768, { pop: 46000, jobs: 66000, r: 1.5 }),  // 北好莱坞·伯班克影城
      at(34.1867, -118.4490, { pop: 48000, jobs: 62000, r: 1.5 }),  // 范奈斯（圣费尔南多谷）
      at(34.1478, -118.1481, { pop: 38000, jobs: 78000, r: 1.4 }),  // 帕萨迪纳老城·加州理工
      at(34.1425, -118.2551, { pop: 38000, jobs: 64000, r: 1.3 }),  // 格伦代尔
      at(33.9560, -118.3520, { pop: 42000, jobs: 62000, r: 1.4 }),  // 英格尔伍德·LAX东
      at(33.9160, -118.3960, { pop: 24000, jobs: 68000, r: 1.3 }),  // 埃尔塞贡多航空航天走廊
      at(33.8975, -118.2242, { pop: 46000, jobs: 54000, r: 1.5 }),  // 康普顿·南洛杉矶
      at(33.7701, -118.1937, { pop: 48000, jobs: 92000, r: 1.5 }),  // 长滩市中心·港湾
      at(33.8358, -118.3406, { pop: 36000, jobs: 64000, r: 1.5 }),  // 托伦斯·南湾
      at(34.0333, -118.1545, { pop: 44000, jobs: 52000, r: 1.4 }),  // 东洛杉矶·蒙特雷公园
    ],
    rural: { pop: 320, jobs: 90 },
    roadYears: { 'I-105': 1993, 'I-10': 1980, 'I-405': 1980, 'I-110': 1980, 'US-101': 1980, 'I-5': 1980 },
    bridgeYears: {}, bridgeDefaultYear: 1980,
    railYears: { 'Metrolink': 1992 },
    simRoads: [],
    landmarks: [
      Object.assign(at(34.0562, -118.2365), { id: 'la_union', name: '洛杉矶联合车站（Union Station）', w: 220, d: 130, year: 1939, kind: 'palace' }),
      Object.assign(at(34.0510, -118.2544), { id: 'la_usbank', name: '联邦银行大厦与邦克山天际线', w: 85, d: 85, year: 1989, kind: 'skyscraper', h: 310 }),
      Object.assign(at(34.0553, -118.2498), { id: 'la_disneyhall', name: '华特·迪士尼音乐厅', w: 140, d: 130, year: 2003, kind: 'opera' }),
      Object.assign(at(34.0430, -118.2673), { id: 'la_crypto', name: '加密竞技场（原斯台普斯中心）', w: 230, d: 190, year: 1999, kind: 'stadium' }),
      Object.assign(at(34.0141, -118.2879), { id: 'la_coliseum', name: '洛杉矶纪念体育场（双届奥运主场）', w: 300, d: 230, year: 1923, kind: 'stadium' }),
      Object.assign(at(34.1016, -118.3387), { id: 'la_hollywood', name: '好莱坞星光大道与杜比剧院', w: 210, d: 150, year: 1980, kind: 'opera' }),
      Object.assign(at(34.1184, -118.3004), { id: 'la_griffith', name: '格里菲斯天文台', w: 130, d: 100, year: 1935, kind: 'hall' }),
      Object.assign(at(34.1381, -118.3534), { id: 'la_universal', name: '好莱坞环球影城', w: 310, d: 240, year: 1980, kind: 'expo' }),
      Object.assign(at(34.0094, -118.4973), { id: 'la_smpier', name: '圣莫尼卡海滩栈桥（66 号公路终点）', w: 210, d: 85, year: 1980, kind: 'garden', shore: true }),
      Object.assign(at(34.0780, -118.4741), { id: 'la_getty', name: '盖蒂艺术中心（Getty Center）', w: 240, d: 180, year: 1997, kind: 'palace' }),
      Object.assign(at(34.0689, -118.4452), { id: 'la_ucla', name: '加州大学洛杉矶分校（UCLA）', w: 330, d: 250, year: 1980, kind: 'campus' }),
      Object.assign(at(34.0224, -118.2851), { id: 'la_usc', name: '南加州大学（USC）', w: 290, d: 220, year: 1980, kind: 'campus' }),
      Object.assign(at(34.1377, -118.1253), { id: 'la_caltech', name: '加州理工学院（Caltech）', w: 230, d: 180, year: 1980, kind: 'campus' }),
      Object.assign(at(34.1613, -118.1676), { id: 'la_rosebowl', name: '帕萨迪纳玫瑰碗体育场', w: 290, d: 230, year: 1922, kind: 'stadium' }),
      Object.assign(at(33.9535, -118.3392), { id: 'la_sofi', name: 'SoFi 超级体育场（2028 奥运场馆）', w: 330, d: 260, year: 2020, kind: 'stadium' }),
      Object.assign(at(33.7580, -118.1903), { id: 'la_queenmary', name: '长滩港与玛丽皇后号', w: 240, d: 110, year: 1980, kind: 'hall', shore: true }),
    ],
    facilities: [
      // 图内三大国际/区域机场：LAX、BUR、LGB
      { id: 'la_lax', n: '洛杉矶国际机场（LAX）', t: 'air', at: ll(33.9442, -118.4045), rw: [ll(33.94912, -118.43118), ll(33.95211, -118.40197)], y0: 1980,
        pax: [[1980, 9.5], [1995, 14.2], [2010, 17.5], [2019, 24.5], [2020.3, 7.2], [2025, 22.8], [2040, 27.5]], note: '北美西岸第一大跨太平洋航空门户，四条平行跑道与标志性马蹄形航站楼群。' },
      { id: 'la_bur', n: '好莱坞伯班克机场（BUR）', t: 'air', at: ll(34.2007, -118.3585), rw: [ll(34.20988, -118.35978), ll(34.19486, -118.35565)], y0: 1980,
        pax: [[1980, 1.2], [2000, 2.4], [2019, 3.2], [2025, 3.5]], note: '服务好莱坞、影业片厂与圣费尔南多谷的便捷国内机场。' },
      { id: 'la_lgb', n: '长滩机场（LGB）', t: 'air', at: ll(33.8177, -118.1516), rw: [ll(33.80695, -118.13825), ll(33.82616, -118.16150)], y0: 1980,
        pax: [[1980, 0.8], [2005, 1.8], [2024, 2.2]], note: '长滩与南洛杉矶的重要历史航空港。' },
      // 铁路总站与世界级港口
      { id: 'la_union_r', n: '洛杉矶联合车站', t: 'rail', lm: 'la_union', pax: [[1980, 2.8], [1995, 5.4], [2015, 8.6], [2025, 9.5]] },
      { id: 'la_burbank_r', n: '伯班克市中心站（Metrolink）', t: 'rail', at: rlAt('伯班克市中心', 34.1784, -118.3119), y0: 1992, pax: [[1992, 1.4], [2018, 2.8]] },
      { id: 'la_port_lb', n: '长滩—洛杉矶国际邮轮与港口枢纽', t: 'port', lm: 'la_queenmary', pax: [[1980, 1.8], [2005, 3.4], [2024, 4.2]] },
      // 商圈、商务区、双奥运场馆、景点、高校与医院
      { id: 'la_dtla_cbd', n: '洛杉矶市中心金融区（DTLA）', t: 'cbd', lm: 'la_usbank', w: [[1980, 0.088], [2020, 0.096]] },
      { id: 'la_century_cbd', n: '世纪城与比佛利山商务区', t: 'cbd', at: ll(34.0580, -118.4160), w: [[1980, 0.056], [2020, 0.082]] },
      { id: 'la_hollywood_f', n: '好莱坞星光大道商圈', t: 'shop', lm: 'la_hollywood', tour: true, w: 0.068 },
      { id: 'la_sm_beach', n: '圣莫尼卡海滩与硅滩', t: 'scenic', lm: 'la_smpier', tour: true, w: 0.064 },
      { id: 'la_universal_f', n: '好莱坞环球影城', t: 'scenic', lm: 'la_universal', tour: true, w: 0.058 },
      { id: 'la_coliseum_f', n: '洛杉矶纪念体育场（1984/2028 奥运）', t: 'stadium', lm: 'la_coliseum', w: 0.048 },
      { id: 'la_sofi_f', n: 'SoFi 超级球场（2026 世界杯/2028 奥运）', t: 'stadium', lm: 'la_sofi', y0: 2020, w: 0.052 },
      { id: 'la_crypto_f', n: '加密竞技场与 LA 会展中心', t: 'venue', lm: 'la_crypto', y0: 1999, w: 0.046 },
      { id: 'la_rosebowl_f', n: '帕萨迪纳玫瑰碗体育场', t: 'stadium', lm: 'la_rosebowl', w: 0.036 },
      { id: 'la_ucla_f', n: '加州大学洛杉矶分校（UCLA）', t: 'uni', lm: 'la_ucla', w: 0.066 },
      { id: 'la_usc_f', n: '南加州大学（USC）', t: 'uni', lm: 'la_usc', w: 0.052 },
      { id: 'la_caltech_f', n: '加州理工学院', t: 'uni', lm: 'la_caltech', w: 0.032 },
      { id: 'la_cedars_h', n: '西达赛奈医学中心', t: 'hosp', at: ll(34.0752, -118.3802), w: 0.054 },
      { id: 'la_lacusc_h', n: '洛杉矶总医院医学中心', t: 'hosp', at: ll(34.0593, -118.2095), w: 0.050 },
    ],
    districtLabels: [],
    tourism: [[1980, 1.3], [1984.6, 2.35], [1994.5, 2.05], [2005, 2.0], [2019, 2.65], [2020.3, 0.85], [2026.5, 2.95], [2028.6, 3.45], [2040, 2.8]],
    events: [
      { y: 1980, m: 11, tag: '史实', title: 'A 号提案公投通过 · 洛杉矶重启轨道时代', desc: '洛杉矶县选民以多数票通过半美分轨交专项消费税（Proposition A），为这座汽车之都重绘地铁与轻轨注入长效资金！' },
      { y: 1984, m: 7, tag: '史实', title: '1984 年第 23 届洛杉矶夏季奥运会开幕', desc: '奥运圣火燃起于洛杉矶纪念体育场！全球观众与赛事车流涌向博览公园、市中心与玫瑰碗。', fx: { demand: { lz: 1.45, hub: 1.3, months: 3, fade: 2 } }, task: { id: 'la-e1', type: 'facShare', fac: 'la_coliseum_f', target: 0.16, months: 36, rewardMonths: 1, title: '1984 奥运盛典：服务洛杉矶纪念体育场', desc: '让前往洛杉矶纪念体育场与博览公园的客流中至少 16% 乘坐你的轨道交通。' } },
      { y: 1985, m: 1, tag: '史实', title: '现代轻轨制式（LRT）全面解锁', desc: '依托旧太平洋红电车路权的高性价比轻轨（lrt 制式）正式解锁！可快速延伸至长滩、圣莫尼卡海滩、帕萨迪纳与 LAX 外围。' },
      { y: 1990, m: 7, tag: '史实', title: '史实背景：蓝线（DTLA—长滩）轻轨通车', desc: '现实中蓝线轻轨结束了洛杉矶近三十年零轨道的历史；本局路网完全由你自主规划。' },
      { y: 1993, m: 1, tag: '史实', title: '史实背景：红线重型地铁与 I-105 启用', desc: '现实中洛杉矶首条地下重型地铁红线启运，I-105 世纪高速同步通车。' },
      { y: 1994, m: 6, tag: '史实', title: '1994 年美国世界杯 · 帕萨迪纳玫瑰碗决赛', desc: '世界杯决赛在玫瑰碗球场激情上演，北岭震后复苏的洛杉矶再次聚焦全球目光。' },
      { y: 2008, m: 11, tag: '史实', title: 'Measure R 轨交公投通过 · 硅滩崛起', desc: '选民高票通过 400 亿美元 Measure R 轨交投资案，圣莫尼卡与威尼斯「硅滩」科技产业加速集聚。', fx: { grow: { region: ['santa_monica', 'westside_ucla'], jobs: 1.5, years: 8 } } },
      { y: 2016, m: 11, tag: '史实', title: 'Measure M 永久轨交税通过 · 博览线抵海滩', desc: '超七成选民支持 1200 亿美元 Measure M 计划，启动冲刺 2028 年「无车奥运」的 28 项超级轨交工程！' },
      { y: 2020, m: 9, tag: '史实', title: '英格尔伍德 SoFi 超级体育场落成', desc: '全美最昂贵现代球场在英格尔伍德揭幕，即将连办超级碗、2026 世界杯与 2028 奥运会。' },
      { y: 2026, m: 6, tag: '史实', title: '2026 美加墨世界杯与 LAX 轨道枢纽大考', desc: '全球球迷通过 LAX 涌入洛杉矶与 SoFi 球场，紧接着 2028 洛杉矶奥运倒计时全面开启！', task: { id: 'la-e2', type: 'facShare', fac: 'la_sofi_f', target: 0.22, months: 42, rewardMonths: 1, title: '无车奥运大考：轨交直通 SoFi 球场', desc: '迎接 2026 世界杯与 2028 洛杉矶奥运会，让前往英格尔伍德 SoFi 超级球场的客流中至少 22% 乘坐你的轨道交通！' } },
      { y: 2027, m: 1, tag: '模拟', title: '进入模拟发展阶段', desc: '此后人口、道路与片区变化按模拟规则推演，不代表真实历史。' },
    ],
    histTasks: [
      { id: 'la1', appear: [1980, 6], deadline: [1990, 12], type: 'connect', reward: 46000, title: '现代轨交起点：联合车站到第七街与韩国城', desc: '沿洛杉矶最密集核心打通首段地下骨干。连接联合车站、第七街/地铁中心、西湖/麦克阿瑟公园与威尔希尔/佛蒙特。', anchors: [sa('联合车站'), sa('第七街/地铁中心'), sa('西湖/麦克阿瑟公园'), sa('威尔希尔/佛蒙特')] },
      { id: 'la2', appear: [1985, 1], deadline: [1995, 12], type: 'connect', reward: 54000, title: '蓝线回归：市中心到康普顿与长滩港', desc: '可用新解锁的现代轻轨（lrt 制式）或地铁，沿旧红电车走廊连接第七街/地铁中心、威洛布鲁克/罗莎帕克斯、康普顿与长滩市中心。', anchors: [sa('第七街/地铁中心'), sa('威洛布鲁克/罗莎帕克斯'), sa('康普顿'), sa('长滩市中心')] },
      { id: 'la3', appear: [1989, 1], deadline: [1999, 12], type: 'connect', reward: 56000, title: '穿山进谷：好莱坞星光大道到环球影城与北好莱坞', desc: '掘穿好莱坞山连接盆地与圣费尔南多谷！连接威尔希尔/佛蒙特、好莱坞/高地、环球影城与北好莱坞。', anchors: [sa('威尔希尔/佛蒙特'), sa('好莱坞/高地'), sa('环球影城'), sa('北好莱坞')] },
      { id: 'la4', appear: [1992, 1], deadline: [2002, 12], type: 'connect', reward: 52000, title: '世纪走廊（绿线）：诺沃克到航空/帝国与雷东多', desc: '横贯南洛杉矶衔接航空航天带与机场南缘。连接诺沃克、威洛布鲁克/罗莎帕克斯、航空/帝国大道与雷东多海滩。', anchors: [sa('诺沃克'), sa('威洛布鲁克/罗莎帕克斯'), sa('航空/帝国大道'), sa('雷东多海滩')] },
      { id: 'la5', appear: [1996, 1], deadline: [2006, 12], type: 'connect', reward: 52000, title: '东北金线：联合车站、唐人街到帕萨迪纳', desc: '把市中心向东北延至历史名城帕萨迪纳与玫瑰碗门户。连接联合车站、洛杉矶唐人街、南帕萨迪纳与纪念公园（帕萨迪纳）。', anchors: [sa('联合车站'), sa('洛杉矶唐人街'), sa('南帕萨迪纳'), sa('纪念公园（帕萨迪纳）')] },
      { id: 'la6', appear: [2000, 1], deadline: [2011, 12], type: 'coverage', target: 0.24, reward: 60000, title: '汽车之都破局：覆盖近四分之一人口', desc: '在广袤的洛杉矶都会中，步行 15 分钟可达地铁或轻轨车站的人口不低于全图人口的 24%。' },
      { id: 'la7', appear: [2003, 1], deadline: [2013, 12], type: 'connect', reward: 50000, title: '东洛杉矶延伸：小东京到东洛杉矶', desc: '跨过洛杉矶河服务人口密集的博伊尔高地与东洛杉矶。连接小东京/艺术区、索托、东洛杉矶市政中心与大西洋大道。', anchors: [sa('小东京/艺术区'), sa('索托'), sa('东洛杉矶市政中心'), sa('大西洋大道')] },
      { id: 'la8', appear: [2006, 1], deadline: [2017, 12], type: 'connect', reward: 58000, title: '博览线直抵太平洋：南加大、卡尔弗城到圣莫尼卡', desc: '把奥运主场南加大、卡尔弗城与圣莫尼卡海滩一线贯通！连接皮科（会展中心）、博览公园/南加大、卡尔弗城与圣莫尼卡市中心。', anchors: [sa('皮科（会展中心）'), sa('博览公园/南加大'), sa('卡尔弗城'), sa('圣莫尼卡市中心')] },
      { id: 'la9', appear: [2014, 1], deadline: [2025, 12], type: 'connect', reward: 60000, title: 'K 线空铁直连：克伦肖、英格尔伍德到 LAX 机场', desc: '终结洛杉矶国际机场无轨历史，并服务 SoFi 体育城！连接博览/克伦肖、英格尔伍德市中心与洛杉矶国际机场枢纽。', anchors: [sa('博览/克伦肖'), sa('英格尔伍德市中心'), sa('洛杉矶国际机场枢纽')] },
      { id: 'la10', appear: [2016, 1], deadline: [2026, 12], type: 'connect', reward: 62000, title: '紫线西延「地铁到海边」：威尔希尔到比佛利山与 UCLA', desc: '沿威尔希尔大道把重型地铁向西送入洛杉矶最繁华的西区与 UCLA！连接威尔希尔/西部大道、威尔希尔/拉谢内加、世纪城与 UCLA（西木区）。', anchors: [sa('威尔希尔/西部大道'), sa('威尔希尔/拉谢内加'), anchor('世纪城', 34.0580, -118.4160, 4), anchor('UCLA（西木区）', 34.0630, -118.4450, 4)] },
      { id: 'la11', appear: [2019, 1], deadline: [2026, 12], type: 'connect', reward: 58000, title: '市中心区域联通：第七街到邦克山与小东京', desc: '打通 DTLA 核心地下瓶颈，让全网轻轨无需在市中心折返。连接第七街/地铁中心、大马路艺术/邦克山、历史百老汇与小东京/艺术区。', anchors: [sa('第七街/地铁中心'), sa('大马路艺术/邦克山'), sa('历史百老汇'), sa('小东京/艺术区')] },
    ].map(function (t) { if (t.anchors) t.anchors = t.anchors.filter(Boolean); return t; }),
    dynTasks: [
      { id: 'lad1', from: [1995, 1], to: [2025, 12], type: 'connect', months: 36, reward: 46000, title: '塞普尔韦达穿山通道：UCLA 到范奈斯', desc: '全美最堵的 I-405 塞普尔韦达山口亟需高速轨道分流！连接西木/兰乔公园与范奈斯。', anchors: [sa('西木/兰乔公园'), sa('范奈斯')] },
      { id: 'lad2', from: [1998, 1], to: [2026, 12], type: 'connect', months: 36, reward: 44000, title: '影城北廊：格伦代尔到伯班克机场', desc: '串联格伦代尔与伯班克两大影业中心及机场门户。连接格伦代尔、伯班克市中心与伯班克机场南。', anchors: [sa('格伦代尔'), sa('伯班克市中心'), sa('伯班克机场南')] },
      { id: 'lad3', from: [2012, 1], to: [2026, 12], type: 'connect', months: 36, reward: 44000, title: '南湾海滨延伸：雷东多海滩到托伦斯', desc: '把 K/C 线南端深入南湾居住与产业核心。连接雷东多海滩与托伦斯中心。', anchors: [sa('雷东多海滩'), anchor('托伦斯中心', 33.8358, -118.3406, 4)] },
    ].map(function (t) { t.anchors = t.anchors.filter(Boolean); return t; }),
    taskNote: '历史主题任务参考洛杉矶 1980 年代起从零重塑轨道的真实历程（A 号提案、蓝线、红线、绿线、金线、博览线、区域联通、K 线连 LAX、D 线西延 UCLA），不要求复刻真实线位。',
    scenarios: [
      { id: 'la-sc1', theme: '洛杉矶：重塑轨都', title: '市中心黄金三角换乘枢纽网', type: 'xferHub', from: [1985, 1], to: [2018, 12], months: 66, rewardMonths: 3, target: 4,
        desc: '洛杉矶广袤而多核，必须依托联合车站与第七街/地铁中心把重型地铁与四方轻轨编织成网。全网建成至少 4 座换乘站，其中一座设在第七街/地铁中心一带。',
        tips: ['在第七街/地铁中心交汇重型地铁与博览/蓝线轻轨，打造全美西岸最繁忙换乘站之一', '在联合车站、威尔希尔/佛蒙特与威洛布鲁克形成外围换乘支点', '重型地铁攻克高密中心轴，轻轨低成本辐射海滩、机场与长滩'] },
      { id: 'la-sc2', theme: '洛杉矶：无车奥运', title: '核心都会与好莱坞西区高密覆盖', type: 'regionCov', from: [1995, 1], to: [2028, 12], months: 72, rewardMonths: 3,
        regions: ['dtla', 'hollywood_kt', 'westside_ucla'], areaName: '洛杉矶市中心、好莱坞韩国城与西区', target: 0.62,
        desc: '在私家车王国里扭转出行习惯！通过地下干线地铁与高频轻轨，让市中心、韩国城、好莱坞与西区核心 62% 以上居民步行可达车站。',
        tips: ['威尔希尔大道与圣莫尼卡大道/博览走廊双线并行可覆盖最密集走廊', '将轻轨与重型地铁在韩国城和 DTLA 高效换乘', '充分利用 1984 奥运后与 Measure R/M 带来的强劲财政拨款'] },
    ],
    dataNote: [
      ['真实地理', 'hist', '太平洋与圣莫尼卡湾海岸线、圣莫尼卡山脉与洛杉矶河、高速公路网、铁路、74 个市镇边界与 120 座真实 LA Metro/Metrolink 站名来自 OpenStreetMap（© OpenStreetMap 贡献者，ODbL 1.0），按 250 m 网格投影并转为简体中文。'],
      ['史实参考', 'hist', '1980 A 号提案公投、1984 洛杉矶奥运会、1990 蓝线、1993 红线、1994 北岭 6.7 级地震与玫瑰碗世界杯、2008 Measure R 与 2016 Measure M、2016 博览线抵海滩、2020 SoFi 球场、2023 区域联通、2025 LAX 空铁枢纽与 2028 奥运会。'],
      ['估算', 'est', '1980 年人口与就业分布、增长曲线、极高小汽车主导下的公交比重、三机场与铁路客流、造价、拨款、票价与经营参数。'],
      ['模拟', 'sim', '2026 年之后的发展、居民出行选择、道路拥堵、客流与财政结果。真实的 LA Metro 线路不会自动出现。'],
      ['', '', '本图为非商业社区改版地图，模拟结果不得作为真实洛杉矶交通规划预测。'],
    ],
    // 线路配色参考 LA Metro 官方色系（红 B、紫 D、蓝 A、浅蓝/绿 E、绿 C、粉 K）
    lineColorsNice: ['#e4002b', '#a05da5', '#0072bc', '#fdb913', '#58a618', '#e56db1', '#ff6600', '#00a0af'],
  };

  data.places = (G.places || []).map(function (p) { return [p[0], p[1], p[2], p[3]]; });
  for (const lm of data.landmarks) lm.real = true;

  (CM.MAP_LIST = CM.MAP_LIST || []).push({
    id: 'la', name: '洛杉矶', title: '洛杉矶 · 1980', sub: '真实地理 · 1980 年起 · 美元 · 重型地铁与现代轻轨 · 社区扩展',
    desc: '1980 年的洛杉矶是全球高速公路之都，城市轨道交通彻底归零！从 A 号提案公投起步，用重型地铁穿透韩国城、好莱坞与 UCLA，用 1985 年解锁的现代轻轨（lrt 制式）拉网直抵圣莫尼卡海滩、长滩港、帕萨迪纳与 LAX 国际机场，跨越 1984 奥运、1994 北岭强震与 2028「无车奥运」。',
    facts: [['范围', '46 km × 51 km'], ['起始', '1980 年'], ['人口', '约 540 万'], ['货币', '美元（USD）'], ['制式', '地铁 + 轻轨（1985）'], ['模式', '经营挑战 / 自由建造']],
    modes: ['challenge', 'free'], kind: 'real', mapVersion: 1,
    region: '美国', tagline: '在高速公路之都从零重塑轨道，串联好莱坞、海滩、LAX 与双届奥运', difficulty: 3, tags: ['无地铁开局', '汽车之都', '地铁与轻轨', '双届奥运', '地震考验', '社区扩展'],
    intro: '1980 年的洛杉矶盆地绵延数十公里，昔日红电车已拆除近二十年，全城竟无一公里地铁或轻轨。面对 405 与 10 号高速日复一日的大拥堵，选民在 1980 年 11 月通过 A 号提案消费税，开启当代北美最宏大的城市轨交复兴！你将从联合车站与威尔希尔走廊破冰开局，用重型地铁下穿好莱坞山进入圣费尔南多谷、挺进比佛利山与 UCLA，并活用 1985 年解锁的现代轻轨（lrt 制式）一路延伸至圣莫尼卡海滩、长滩港、帕萨迪纳玫瑰碗与 LAX 国际机场，历经 1984 奥运、1994 北岭大地震与 2028「无车奥运」！',
    features: [
      ['bus', '汽车之都「零轨道」逆袭', '极高私家车依赖与多中心低密蔓延，考验重型地铁主轴与轻轨大拉网的精妙配比'],
      ['train', '重型地铁 + 现代轻轨（1985）', '重型地铁攻坚威尔希尔—好莱坞高密核；1985 解锁现代轻轨低成本直达海滩、长滩与机场'],
      ['trophy', '1984 & 2028 双届奥运与 1994 地震', '跨越四十四年的双届夏季奥运、世界杯与 1994 北岭 6.7 级大地震考验'],
      ['plane', 'LAX / BUR / LGB 三大机场同图', '图内真实呈现 LAX 四条平行跑道与标志性马蹄形航站楼、伯班克与长滩机场'],
    ],
    highlights: [[1980, 'A 号提案公投通过'], [1984, '第 23 届洛杉矶奥运会'], [1985, '现代轻轨制式解锁'], [1994, '北岭 6.7 级大地震 & 世界杯'], [2008, 'Measure R 超级扩网'], [2020, 'SoFi 超级体育场'], [2025, 'LAX 机场轨道枢纽'], [2028, '洛杉矶无车奥运会']],
    geo: G, data: data,
    cfg: {
      W: 184, H: 204, ZONE: 4, START: { y: 1980, m: 1, d: 1, minute: 360 },
      systems: {
        list: ['metro', 'lrt'], def: 'metro',
        metro: { name: '重型地铁（B/D 线）', short: '地铁', tip: '6 节大运量重型地下地铁：适合联合车站—韩国城—好莱坞—北好莱坞及威尔希尔西延 UCLA 等高密度干线' },
        lrt: { name: '现代轻轨（LRT）', short: '轻轨', tip: '高性价比地面/高架现代轻轨（A/C/E/K 线）：造价远低于地下地铁，适合长距离通往圣莫尼卡海滩、长滩、帕萨迪纳与 LAX 机场', from: 1985, types: ['surface', 'elevated', 'underground'], carsBySize: { S: 1, M: 2, L: 3, XL: 3 }, carCap: 210, vmaxK: 0.95, dwell: 22, maxKmh: 90, track: { surface: 0.34, elevated: 0.54, underground: 0.78 }, station: { surface: 0.28, elevated: 0.42, underground: 0.62 }, stationOps: 0.45, minRK: 0.35 },
      },
      workWeek: { sat: [[1980, 0.38], [2020, 0.34]], school: [[1980, 0.3], [2020, 0.22]] },
      growth: Object.assign({}, CM.CFG.growth, {
        popCurve: [[1980, 5.40e6], [1990, 6.25e6], [2000, 6.75e6], [2010, 7.05e6], [2020, 7.25e6], [2026, 7.30e6], [2035, 7.55e6], [2050, 7.80e6], [2300, 8.00e6]],
        histEnd: 2026,
        jobsRatio: [[1980, 0.46], [2000, 0.48], [2020, 0.50], [2035, 0.51]],
      }),
      money: { code: 'USD', unit: '美元', wan: '万美元', yi: '亿美元', sym: '$' },
      econBase: 1980,
      cost: Object.assign({}, CM.CFG.cost, {
        trackPerKm: { underground: 6800, surface: 1650, elevated: 3100 },
        riverPerKm: { underground: 10500, surface: 5200, elevated: 6000 },
        hillPerKm: 3400, protectedPerKm: 3200,
        station: { underground: { S: 5400, M: 8800, L: 14000 }, elevated: { S: 2200, M: 3500, L: 5600 }, surface: { S: 1200, M: 2000, L: 3200 } },
        demolishPerCell: 11000,
        inflation: [[1980, 0.085], [1983, 0.038], [1992, 0.028], [2008, 0.022], [2021, 0.052], [2025, 0.026], [2027, 0.024]],
      }),
      ops: Object.assign({}, CM.CFG.ops, { carKmCost: 0.00058, stationDaily: { S: 0.55, M: 0.92, L: 1.50 }, inflation: [[1980, 0.075], [1985, 0.034], [2000, 0.026], [2022, 0.048], [2027, 0.024]] }),
      fareDefault: { mode: 'flat', flat: 0.75, dist: false }, fareRange: { min: 0, max: 6, step: 0.25, scale: true },
      economy: Object.assign({}, CM.CFG.economy, {
        startFunds: 68000,
        grantBase: [[1980, 2600], [1990, 4200], [2000, 5600], [2009, 7600], [2017, 10500], [2025, 13200], [2035, 14800], [2050, 16000]],
        debtLimit: -48000, rewardScale: 0.14,
        bonds: { local: { rate: [[1980, 0.085], [1990, 0.068], [2005, 0.046], [2015, 0.036], [2023, 0.048], [2035, 0.040]], quotaMonths: 6, capMonths: 30 }, ct: { spread: 0.015, quotaMonths: 4, capMonths: 18 }, term6: 0.004 },
      }),
      choice: Object.assign({}, CM.CFG.choice, {
        carAccess: 5.0,
        vot: [[1980, 12], [1995, 22], [2010, 34], [2025, 48], [2040, 58]],
        carCostPerKm: [[1980, 0.16], [1995, 0.22], [2010, 0.34], [2025, 0.44]],
        parking: [[1980, 1.5], [1995, 4.0], [2010, 7.5], [2025, 12.0]],
        occupancy: [[1980, 1.35], [2000, 1.25], [2025, 1.22]],
        hoRate: [[1980, 0.32], [2000, 0.36], [2025, 0.40]],
        workerRate: [[1980, 0.45], [2000, 0.47], [2025, 0.49]],
        distDecayHW: [[1980, 8.2], [2000, 10.2], [2025, 11.5]],
        distDecayHO: [[1980, 4.0], [2000, 5.0], [2025, 5.8]],
        purposeShare: { sc: [[1980, 0.18], [2025, 0.16]], md: [[1980, 0.06], [2025, 0.08]], lz: [[1980, 0.26], [2025, 0.32]] },
      }),
      road: Object.assign({}, CM.CFG.road, { capGrowth: [[1980, 1.0], [1995, 1.12], [2015, 1.18], [2040, 1.22]] }),
      macro: {
        area: '地图范围（洛杉矶盆地、好莱坞、圣费尔南多谷南段、圣莫尼卡、帕萨迪纳与长滩）', region: '美国',
        gdp0: 1450000, revRatio: [[1980, 0.095], [2000, 0.105], [2017, 0.125], [2040, 0.125]], revElastic: 1.2,
        prod: [[1980, 0.024], [1995, 0.028], [2010, 0.022], [2025, 0.020], [2045, 0.018]],
        infl: [[1980, 0.105], [1983, 0.036], [1995, 0.028], [2010, 0.018], [2022, 0.065], [2025, 0.026], [2027, 0.024]], longRun: { infl: 0.024 }, histEnd: 2026,
        struct: { trade: 0.85, fin: 0.72, ind: 0.58, tour: 0.88, prop: 0.78 },
        events: [
          { id: 'la_olympics84', y: 1984, m: 7, kind: 'boom', scope: '本地', title: '1984 洛杉矶奥运会经济提振', desc: '商业办奥创下巨额盈余，南加州旅游与影视文化影响力跃升。', lv: [0.014, 0.016, 0.008, 0] },
          { id: 'la_aerospace91', y: 1991, m: 6, kind: 'local', scope: '本地', title: '冷战结束与航空航天裁员潮', desc: '国防与航空工业收缩叠加 1994 北岭地震，大洛杉矶经历数年经济低谷。', lv: [-0.018, -0.020, -0.014, -0.006, 0] },
          { id: 'gfc2008', y: 2008, m: 9, scale: 0.95 },
          { id: 'la_measurem16', y: 2016, m: 11, kind: 'boom', scope: '本地', title: 'Measure M 轨交税与硅滩繁荣', desc: '千亿美元永久轨交税落地，叠加流媒体与硅滩科技浪潮拉动就业。', lv: [0.012, 0.016, 0.012, 0] },
          { id: 'covid2020', y: 2020, m: 3, scale: 0.95 },
          { id: 'la_olympics28', y: 2026, m: 6, kind: 'boom', scope: '本地', title: '世界杯与 2028 奥运基建消费潮', desc: '重大国际赛事连轴举行，场馆、机场与轨道投资拉动南加州经济。', lv: [0.012, 0.018, 0.020, 0.010, 0] },
        ],
      },
    },
    cam: { cx: 92, cy: 76, zoom: 13 },
  });
})(window.CM);
