'use strict';
// 圣彼得堡 · 1970 场景（非商业社区扩展）。地理来自 OpenStreetMap（geo_pb.js，现代数据，含芬兰湾/涅瓦湾海岸线与涅瓦河三角洲群岛），
// 覆盖 30 km × 37 km（圣彼得堡核心 13 区及周边卫星镇，北至帕尔纳斯与杰维亚特基诺、南至普尔科沃国际机场与舒沙雷），
// 本文件补充 1970 年起的片区开放、开局接管 1 号线与 2 号线核心段（18 站）、地铁 + 百年有轨电车（tram 制式）协同运营、
// 世界最深地铁与涅瓦河跨河穿岛工程、历史中心世界遗产保护、瓦西里岛海滨填海、1991 转型紧缩与 1998 卢布改值（1000:1）、
// 2003 建城 300 周年、2018 俄罗斯世界杯与拉赫塔中心、图内普尔科沃国际机场（五杯老楼与新航站楼）、历史事件与卢布经营参数。
(function (CM) {
  const G = CM.GEOS && CM.GEOS.pb; if (!G) return;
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
  const stInit = function (name, lat, lon, size, year) {
    const p = ll(lat, lon), q = ST0[name];
    const use = q && Math.hypot(q[1] - p[0], q[2] - p[1]) < 5 ? [q[1], q[2]] : p;
    return [name, use[0], use[1], size || 'M', year];
  };

  // ---------------- 物价与 1998 卢布改值（与莫斯科一致：1998.1 实行 1000:1 新卢布） ----------------
  const RU_R = [
    0.012, 0.012, 0.015, 0.015, 0.015, 0.018, 0.018, 0.02, 0.02, 0.022,
    0.022, 0.022, 0.025, 0.025, 0.025, 0.028, 0.03, 0.035, 0.045, 0.06,
    0.15, 1.8, 12.0, 8.2, 3.6, 1.85, 0.48, 0.15,
    0.55, 0.36, 0.20, 0.18, 0.15, 0.12, 0.11, 0.11, 0.09, 0.11, 0.13, 0.09,
    0.085, 0.065, 0.065, 0.065, 0.11, 0.13, 0.055, 0.03, 0.042, 0.032,
    0.048, 0.082, 0.12, 0.075, 0.085, 0.07, 0.055,
  ];
  const RU_INFL = RU_R.map(function (r, i) { return [1970 + i, r]; });
  const LONG_INFL = 0.04;
  const COST_PREM = 0.008, OPS_PREM = 0.006;
  const COST_INFL = RU_R.map(function (r, i) { return [1970 + i, r + COST_PREM]; }).concat([[2027, LONG_INFL + COST_PREM]]);
  const OPS_INFL = RU_R.map(function (r, i) { return [1970 + i, r + OPS_PREM]; }).concat([[2027, LONG_INFL + OPS_PREM]]);
  const level = function (y, prem) {
    let f = 1;
    for (let t = 1970; t < y; t++) f *= 1 + (t - 1970 < RU_R.length ? RU_R[t - 1970] : LONG_INFL) + (prem || 0);
    return f;
  };
  const nominal = function (real, years, prem) { return years.map(function (y) { return [y, +(U.interp(real, y) * level(y, prem || 0)).toPrecision(4)]; }); };
  const YEARS = []; for (let y = 1970; y <= 2026; y += 2) YEARS.push(y); YEARS.push(2030, 2050);

  // 瓦西里岛西岸“海洋门面”填海造地（2006 起填海建设国际邮轮港与滨海新社区）
  const reclaim = [
    { id: 'morskoy_fasad', name: '瓦西里岛西岸（海洋门面）', year: 2008, big: true, desc: '芬兰湾填海形成的国际邮轮母港与瓦西里岛西岸滨海新区。',
      poly: poly([[59.9610, 30.1800], [59.9610, 30.2220], [59.9200, 30.2220], [59.9200, 30.1800]]) },
  ];

  // 关键功能多边形
  const PULKOVO_AIR = poly([[59.8140, 30.2140], [59.8140, 30.3080], [59.7860, 30.3080], [59.7860, 30.2140]]);
  const HERMITAGE_CORE = poly([[59.9445, 30.2980], [59.9445, 30.3420], [59.9245, 30.3420], [59.9245, 30.2980]]);
  const LAKHTA_POLY = poly([[60.0020, 30.1450], [60.0020, 30.2180], [59.9740, 30.2180], [59.9740, 30.1450]]);
  const KRESTOVSKY = poly([[59.9800, 30.2050], [59.9800, 30.2920], [59.9630, 30.2920], [59.9630, 30.2050]]);
  const KIROV_IND = poly([[59.8950, 30.2200], [59.8950, 30.2780], [59.8620, 30.2780], [59.8620, 30.2200]]);
  const YUNTOLOVO = poly([[60.0420, 30.1250], [60.0420, 30.2300], [59.9980, 30.2300], [59.9980, 30.1250]]);

  // 背景交通：五大铁路总站放射市郊电气化列车与游船
  const BG_LINES = [
    { id: 'pb_r_moscow', kind: 'rail', name: '十月铁路主干线（莫斯科站—奥布霍沃—科尔皮诺方向）', color: '#d52b1e', speed: 95, head: [[1970, 28], [2009.9, 18]],
      stops: [['莫斯科站', ...rlAt('莫斯科站', 59.9296, 30.3622)], ['奥布霍沃', ...rlAt('奥布霍沃', 59.8489, 30.4530)], ['雷巴茨科耶', ...rlAt('雷巴茨科耶', 59.8308, 30.5011)]] },
    { id: 'pb_r_finland', kind: 'rail', name: '芬兰方向市郊铁路（芬兰站—乌杰利纳亚—帕尔戈洛沃）', color: '#0078bf', speed: 72, head: [[1970, 24], [2015, 18]],
      stops: [['芬兰站', ...rlAt('芬兰站', 59.9560, 30.3562)], ['乌杰利纳亚', ...rlAt('乌杰利纳亚', 60.0170, 30.3133)], ['奥泽尔基', ...rlAt('奥泽尔基', 60.0391, 30.3016)]] },
    { id: 'pb_r_vitebsk', kind: 'rail', name: '维捷布斯克方向市郊铁路（维捷布斯克站—库普奇诺—舒沙雷）', color: '#6b3fa0', speed: 72, head: [[1970, 26], [2015, 20]],
      stops: [['维捷布斯克站', ...rlAt('维捷布斯克站', 59.9195, 30.3296)], ['库普奇诺', ...rlAt('库普奇诺', 59.8295, 30.3765)], ['舒沙雷', ...rlAt('舒沙雷', 59.8058, 30.3886)]] },
    { id: 'pb_r_baltic', kind: 'rail', name: '波罗的海方向市郊铁路（波罗的海站—列宁大街—利戈沃）', color: '#1b8a5a', speed: 72, head: [[1970, 26], [2015, 20]],
      stops: [['波罗的海站', ...rlAt('波罗的海站', 59.9065, 30.2990)], ['列宁大街', ...rlAt('列宁大街', 59.8531, 30.2886)], ['利戈沃', ...rlAt('利戈沃', 59.8235, 30.1810)]] },
  ];

  const data = {
    traits: [
      { use: 'conserve', level: 'heavy', star: true, icon: 'building', label: '涅瓦历史中心与世界遗产保护',
        text: '冬宫、海军部、圣以撒大教堂、彼得保罗要塞与涅瓦大街历史核心严禁高架破坏天际线，且深埋软土施工造价极高',
        regions: ['historic_core', 'central_adm'],
        guards: ['pb_hermitage', 'pb_isaac', 'pb_savior', 'pb_fortress'],
        why: '圣彼得堡历史中心是俄罗斯首个列入 UNESCO 世界遗产的城市群，巴洛克与古典主义建筑高度受限，地铁全地下深埋 60–86 米穿行。' },
      { use: 'crossing', star: true, icon: 'bridge', label: '世界最深地铁 · 涅瓦河三角洲',
        text: '42 座岛屿、宽阔涅瓦河与饱和软土层让圣彼得堡成为全球平均埋深最深的地铁系统，跨河与穿岛盾构造价高昂',
        why: '圣彼得堡建于涅瓦河入海沼泽三角洲之上，夜间大型开合桥抬起断行，全天候跨涅瓦河通勤高度依赖深层地铁隧道。' },
      { use: 'megaEvent', level: 'mid', star: true, icon: 'stadium', label: '2018 年俄罗斯世界杯（十字岛球场）',
        text: '2010 年获主办权后拨款增加，十字岛圣彼得堡体育场与芬兰湾西岸迎来地铁大建设；2018 年世界杯半决赛客流井喷',
        bid: { y: 2010, m: 12, title: '俄罗斯获得 2018 年世界杯主办权', desc: '2010 年 12 月国际足联选定俄罗斯承办 2018 年世界杯，圣彼得堡十字岛体育场、普尔科沃新航站楼与绿线跨海延伸全面提速。' },
        open: [2018, 6],
        foresight: { id: 'pb-wc18', level: 'mid', at: 'pb_zenit', ym: [2018, 6], before: 2017, r: 7, region: 'krestovsky', title: '2018 年俄罗斯世界杯在圣彼得堡开赛',
          hit: '十字岛圣彼得堡体育场迎来世界杯焦点大战与半决赛，早已通车的{st}站让数万球迷轻松往返芬兰湾畔。',
          miss: '2018 世界杯在十字岛开赛，球场西侧尚未接通地铁，球迷只能长途步行穿越公园进场。' },
        why: '2018 年世界杯期间圣彼得堡承办 7 场大赛（含半决赛），为此建成西部高速直径线跨海段、泽尼特站（原新克列斯托夫斯卡亚）与赛马场站。' },
      { use: 'newDistrict', icon: 'building', label: '外围大住区、海洋门面与拉赫塔中心',
        text: '1970—1980 年代库普奇诺、滨海区与红村预制板住区成片崛起，2008 年瓦西里岛西岸填海，2018 年欧洲第一高楼拉赫塔中心矗立芬兰湾畔',
        why: '圣彼得堡遵循“保护历史中心、向外环拓展”格局，南北两侧兴建库普奇诺、司令官大街、帕尔纳斯等大住区，西北海岸则崛起 462 米拉赫塔中心。' },
      { use: 'reclaim', icon: 'anchor', label: '瓦西里岛西岸填海（海洋门面）',
        why: '2006 年起瓦西里岛西侧向芬兰湾填海近 5 平方公里，建成波罗的海最大客运邮轮港与滨海新住区。' },
      { use: 'foresight', level: 'mid', icon: 'flag', label: '拉赫塔中心提前布局',
        id: 'pb-lakhta', at: 'pb_lakhta', ym: [2019, 1], before: 2017, r: 8, region: 'lakhta', title: '欧洲第一高楼拉赫塔中心落成',
        hit: '462 米高的拉赫塔中心在芬兰湾畔正式竣工，早已延至西北滨海的{st}站让新总部商务区无缝对接全城。',
        miss: '欧洲第一高楼拉赫塔中心竣工，但滨海公路一线尚无直达地铁，高峰通勤车流拥堵严重。',
        why: '2018—2019 年竣工的拉赫塔中心高达 462 米，为欧洲最高摩天大楼，带动圣彼得堡西北滨海转型新商务极。' },
      { use: 'transition', level: 'mid', icon: 'factory', label: '基洛夫工业带与旧港区转型', region: 'kirov_ind',
        close: { y: 1993, m: 6, title: '老重工与造船带产能收缩', desc: '苏联解体后西南基洛夫工厂与旧海港工业带用工骤减，大批厂房亟待转型。' },
        renew: { y: 2012, m: 6, title: '港口物流与滨海文创更新', desc: '西部高速直径线通车带动港口现代物流与西南片区商住更新，工业走廊逐步复苏。' },
        replan: [{ year: 2012, region: 'kirov_ind', plan: 'resind' }],
        why: '基洛夫工厂始建于 1801 年，1990 年代转型后城南重工业带逐步向现代物流、文创与综合住区过渡。' },
      { use: 'austerity', level: 'heavy', label: '1991—1998 转型紧缩期',
        on: { y: 1991, m: 12, title: '苏联解体与财政骤减', desc: '列宁格勒恢复历史名「圣彼得堡」，剧烈通胀与财政困难使深埋地铁新建陷入停滞，优先保既有线与有轨电车运营。' }, years: 7,
        why: '1991 年 9 月城市更名为圣彼得堡；1990 年代经济转型期间地铁建设大幅减速，1995 年更因地下水涌沙导致 1 号线局部中断数年。' },
      { use: 'investWindow', level: 'mid', label: '建城 300 周年与世界杯建设潮',
        on: { y: 2003, m: 5, title: '圣彼得堡建城 300 周年大庆', desc: '建城三百年庆典吸引联邦与全球投资，拉多加新铁路总站、圣彼得堡环城公路（КАД）与地铁新线重启加速。' }, years: 15,
        why: '2003 年 5 月圣彼得堡举办建城 300 周年庆典，拉多加站与环城公路相继启用，开启持续十五年的基建复苏期。' },
      { use: 'currency', label: '1998 年新卢布改值', why: '1998 年 1 月俄罗斯实行 1000:1 货币改值，游戏账目自动切换显示新卢布（RUB）。' },
      { use: 'tourism', icon: 'camera', label: '北方威尼斯 · 白夜与冬宫',
        text: '冬宫埃尔米塔日博物馆、圣以撒大教堂、滴血救世主教堂、彼得保罗要塞、马林斯基剧院与夏季白夜红帆节吸引全球游客',
        why: '圣彼得堡是欧洲著名的文化旅游名城，每年 6 月白夜季与红帆节期间客流达到全年顶峰。' },
      { use: 'corridors', icon: 'train', label: '五大铁路总站与游隼高铁',
        text: '莫斯科、芬兰、维捷布斯克、波罗的海与 2003 年启用的拉多加五大总站放射全俄与芬兰；2009 年「游隼号」高铁直通莫斯科',
        why: '五大尽头式与贯通式铁路总站构成圣彼得堡对外门户，2009 年游隼号（Сапсан）把至莫斯科车程缩至不足四小时。' },
      { use: 'scenic', label: '云托洛沃保护区与叶拉金岛公园', why: '西北云托洛沃湿地保护区、叶拉金岛中央公园与乌杰利内公园保留为城市绿肺。' },
      { use: 'finance', flavor: 'ru' },
    ],
    city: '圣彼得堡', festivals: ['ruxmas', 'victoryday', 'scarletsails', 'nye'],
    riverName: '涅瓦河', seaName: '芬兰湾（涅瓦湾）', hsrYear: 2009,
    stages: [[1980, '列宁格勒大住区扩展'], [1991, '三四号线跨河成网'], [2003, '更名圣彼得堡与转型阵痛'], [2014, '建城三百年、拉多加与环城路']], stageLast: '世界杯与拉赫塔时代',
    eras: [
      { id: 'pb-e1', from: 1970, name: '列宁格勒大住区扩展', tag: '史实',
        summary: '史实：1970 年列宁格勒人口近 400 万，你已接管 1 号红线与 2 号蓝线核心段（18 站），并拥有世界最大规模的有轨电车网；瓦西里岛、维堡北翼与城南库普奇诺大型住区迅速成形。估算：就业集中在涅瓦大街、瓦西里岛与基洛夫工厂带，跨涅瓦河通勤压力陡增。',
        grow: { pop: { historic_core: 0.55, central_adm: 0.6, vasileostrov: 1.3, petrograd: 0.85, vyborg_kalinin: 1.75, frunze_nevsky: 1.85, moskovsky: 1.5, kirov_krasno: 1.7, primorsky: 1.4 },
          jobs: { historic_core: 1.25, central_adm: 1.25, kirov_ind: 1.35, vyborg_kalinin: 1.3, moskovsky: 1.3, vasileostrov: 1.2 } },
        relocate: { pop: { historic_core: 0.0003 } },
        demand: { decayHW: 0.96 },
        corridors: [{ a: 'vyborg_kalinin', b: 'central_adm', f: 1.25 }, { a: 'frunze_nevsky', b: 'central_adm', f: 1.25 }, { a: 'vasileostrov', b: 'historic_core', f: 1.25 }],
        goals: [{ id: 'pb-g1', type: 'connect', months: 48, reward: 48000, title: '跨涅瓦河直抵瓦西里岛', desc: '瓦西里岛夜间开合桥升起便与主城隔绝，全天候深层地铁刻不容缓。连接瓦西里岛、客栈商场与亚历山大·涅夫斯基广场。', anchors: [sa('瓦西里岛'), sa('客栈商场'), sa('亚历山大·涅夫斯基广场')].filter(Boolean) }] },
      { id: 'pb-e2', from: 1981, name: '东西贯通与南北大社区', tag: '史实',
        summary: '史实：1980 年代 3 号线东延雷巴茨科耶、4 号橙线跨涅瓦河通达右岸大住区，北侧奥泽尔基与启蒙大街、西北少先队与司令官大街成片入住。估算：有轨电车与地铁双网承担全城八成以上机动化出行。',
        grow: { pop: { historic_core: 0.45, primorsky: 2.3, vyborg_kalinin: 1.75, krasnogvard: 1.9, frunze_nevsky: 1.6, kirov_krasno: 1.7, vasileostrov: 1.2 },
          jobs: { central_adm: 1.2, moskovsky: 1.35, krasnogvard: 1.4, vyborg_kalinin: 1.25, frunze_nevsky: 1.25 } },
        relocate: { pop: { historic_core: 0.0004 } },
        demand: { decayHW: 1.05 },
        corridors: [{ a: 'primorsky', b: 'central_adm', f: 1.25 }, { a: 'krasnogvard', b: 'central_adm', f: 1.25 }] },
      { id: 'pb-e3', from: 1991, name: '更名圣彼得堡与转型阵痛', tag: '史实',
        summary: '史实：1991 年恢复名「圣彼得堡」，经历高通胀、1998 年 1000:1 卢布改值与老工业萎缩；2003 年迎来建城 300 周年，拉多加站落成、环城公路（КАД）开工。估算：私家车迅速激增，市中心老桥陷入严重拥堵。',
        grow: { pop: { historic_core: 0.5, primorsky: 1.8, krasnogvard: 1.3, outer_sat: 1.7, frunze_nevsky: 1.2 },
          jobs: { historic_core: 1.3, central_adm: 1.35, moskovsky: 1.4, kirov_ind: 0.65, petrograd: 1.25 } },
        demand: { sh: 1.05, decayHW: 1.08 },
        corridors: [{ a: 'primorsky', b: 'petrograd', f: 1.2 }] },
      { id: 'pb-e4', from: 2005, name: '海洋门面、世界杯与拉赫塔', tag: '史实',
        summary: '史实：2008 年瓦西里岛西岸填海成陆，2009 年莫斯科—圣彼得堡「游隼号」高铁开通，2013 年普尔科沃新航站楼启用，2016 年西部高速直径线（ЗСД）全线贯通，2018 年承办俄罗斯世界杯且「金翅雀」现代有轨电车投运，2019 年欧洲第一高楼拉赫塔中心竣工。估算：滨海区、拉赫塔与外环卫星城（穆里诺、库德罗沃、舒沙雷）人口激增。',
        grow: { pop: { primorsky: 2.1, lakhta: 2.2, outer_sat: 2.8, vasileostrov: 1.6, moskovsky: 1.5, historic_core: 0.6 },
          jobs: { lakhta: 3.4, moskovsky: 1.7, central_adm: 1.25, primorsky: 1.6, krestovsky: 1.8, kirov_ind: 1.35 } },
        demand: { lz: 1.15, hub: 1.12, decayHW: 1.14 },
        corridors: [{ a: 'outer_sat', b: 'central_adm', f: 1.25 }, { a: 'lakhta', b: 'central_adm', f: 1.25 }],
        goals: [{ id: 'pb-g2', type: 'connect', months: 48, reward: 56000, title: '世界杯十字岛与滨海', desc: '2018 年世界杯将在十字岛球场开赛，连接滨海、泽尼特（十字岛）与赛马场！', anchors: [sa('滨海'), sa('泽尼特'), sa('赛马场')].filter(Boolean) }] },
      { id: 'pb-e5', from: 2027, name: '模拟未来', tag: '模拟',
        summary: '模拟：此后的发展按模型推演，不代表真实历史。估算：圣彼得堡大都市圈继续沿拉赫塔、普尔科沃与外环卫星镇稳步成长。',
        grow: { pop: { outer_sat: 1.8, primorsky: 1.5, moskovsky: 1.4 }, jobs: { lakhta: 1.6, moskovsky: 1.5, central_adm: 1.2 } },
        demand: { lz: 1.15, decayHW: 1.14 }, corridors: [{ a: 'outer_sat', b: 'central_adm', f: 1.2 }] },
    ],
    bgViz: {
      ferries: [
        { name: '涅瓦河水翼快船（冬宫—彼得宫方向）', piers: ['冬宫码头', '瓦西里岛西口'], river: '大涅瓦河', from: 1970, n: 2, color: '#f4f7fa', pts: [ll(59.9415, 30.3125), ll(59.9340, 30.2200)] },
      ],
    },
    bg: {
      name: '五大总站市郊铁路', share: [[1970, 0]], speed: [[1970, 62]], wait: [[1970, 14]], maxShare: 0.85, waitCap: 28,
      fares: { rail: nominal([[1970, 0.14], [2005, 0.28], [2020, 0.42]], YEARS) }, lines: BG_LINES,
    },
    briefing: {
      lead: '1970 年的圣彼得堡（当时名列宁格勒）人口已近四百万，横跨涅瓦河三角洲 42 座岛屿。你开局接管深埋地下 60 至 80 米的 1 号红线与 2 号蓝线核心段（共 18 座车站），并可从第一天起同步修建有轨电车（tram 制式）与深层地铁。接下来半个世纪，你要跨涅瓦河挺进瓦西里岛与右岸大住区、度过 1990 年代转型与 1998 卢布改值、迎接 2003 建城三百年、2018 世界杯与拉赫塔中心，并把轨网修通南侧普尔科沃国际机场！',
      modes: [
        ['train', '既有地铁：1 号与 2 号线（18 站）', '列宁广场—阿夫托沃与彼得格勒—胜利公园已在运营，在技术学院跨站台换乘，可自由延伸与接驳。'],
        ['tram', '百年有轨电车（开局可用）', '圣彼得堡曾是世界最大有轨电车之都；低造价有轨电车（tram 制式）适合加密大住区与支线喂给。'],
        ['rail', '五大铁路总站', '莫斯科站（2009 开行游隼高铁）、芬兰站、维捷布斯克站、波罗的海站与 2003 拉多加站分布全城。'],
        ['plane', '普尔科沃国际机场（图内）', '位于城南普尔科沃公路沿线，1973 年落成经典“五杯”老航站楼，2013 年启用现代化新航站楼。'],
      ],
    },
    airport: null,
    reclaim: reclaim,
    // 普尔科沃国际机场两条真实平行跑道（10R/28L 与 10L/28R，按 OSM 实测坐标）
    runways: [
      { a: ll(59.79991, 30.21842), b: ll(59.79034, 30.28280), from: 1970 },
      { a: ll(59.80973, 30.24549), b: ll(59.80111, 30.30336), from: 1973 },
    ],
    // 开局接管 1 号线（列宁广场—阿夫托沃 10 站）与 2 号线（彼得格勒—胜利公园 9 站，在技术学院换乘，共 18 站）
    initialNetwork: {
      year: 1970, note: '1 号线基洛夫—维堡线（1955—1958）与 2 号线莫斯科—彼得格勒线核心段（1961—1963）',
      lines: [
        { name: '1 号线（基洛夫—维堡线）', color: '#d52b1e', type: 'underground', year: 1955, stations: [
          stInit('列宁广场', 59.9557, 30.3556, 'L', 1958),
          stInit('切尔内舍夫斯卡亚', 59.9445, 30.3599, 'M', 1958),
          stInit('起义广场', 59.9312, 30.3605, 'L', 1955),
          stInit('弗拉基米尔', 59.9276, 30.3479, 'M', 1955),
          stInit('普希金', 59.9207, 30.3296, 'L', 1956),
          stInit('技术学院', 59.9165, 30.3185, 'L', 1955),
          stInit('波罗的海', 59.9073, 30.2995, 'M', 1955),
          stInit('纳尔瓦', 59.9012, 30.2749, 'M', 1955),
          stInit('基洛夫工厂', 59.8797, 30.2619, 'M', 1955),
          stInit('阿夫托沃', 59.8673, 30.2615, 'M', 1955),
        ] },
        { name: '2 号线（莫斯科—彼得格勒线）', color: '#0078bf', type: 'underground', year: 1961, stations: [
          stInit('彼得格勒', 59.9664, 30.3115, 'M', 1963),
          stInit('高尔基', 59.9561, 30.3189, 'M', 1963),
          stInit('涅瓦大街', 59.9355, 30.3270, 'L', 1963),
          stInit('干草广场', 59.9270, 30.3204, 'L', 1963),
          stInit('技术学院', 59.9165, 30.3185, 'L', 1961),
          stInit('伏龙芝', 59.9063, 30.3175, 'S', 1961),
          stInit('莫斯科凯旋门', 59.8918, 30.3179, 'M', 1961),
          stInit('电工力量', 59.8792, 30.3187, 'M', 1961),
          stInit('胜利公园', 59.8663, 30.3218, 'M', 1961),
        ] },
      ],
    },
    linkRoadYears: true,
    lockEnclaves: true,
    regions: [
      { id: 'pulkovo_air', name: '普尔科沃国际机场', poly: PULKOVO_AIR, open: null, hub: true, empty: true, lockNote: '民用机场照常运营，用地不开发', note: '圣彼得堡唯一大型国际机场，1973 年启用“五杯”1 号航站楼、2013 年投用现代化新航站楼（史实）' },
      { id: 'yuntolovo', name: '云托洛沃湿地保护区', poly: YUNTOLOVO, scenic: true, open: null, relief: 0, note: '芬兰湾北岸自然湿地保护区（史实）：地面不能开发' },
      { id: 'historic_core', name: '冬宫与涅瓦历史核心', poly: HERMITAGE_CORE, open: 1970, plan: 'oldmix', note: '冬宫、海军部、圣以撒大教堂与涅瓦大街西段，UNESCO 世界遗产核心区（史实）' },
      { id: 'krestovsky', name: '十字岛与叶拉金岛', poly: KRESTOVSKY, open: 1970, plan: 'expo', note: '滨海胜利公园与 2018 世界杯圣彼得堡体育场所在（史实）' },
      { id: 'lakhta', name: '拉赫塔滨海商务区', poly: LAKHTA_POLY, open: 2012, plan: 'cbd', note: '462 米欧洲第一高楼拉赫塔中心所在的西北滨海商务新区（史实）' },
      { id: 'kirov_ind', name: '基洛夫老工业带', poly: KIROV_IND, open: 1970, plan: 'ind', note: '百年重工与造船基地，1990 年代起逐步向物流与综合城区转型（史实）' },
      // 按 OSM 映射后的 admin_level 6 行政区划分
      { id: 'central_adm', name: '中央区·海军部区', district: ['中央区', '海军部区'], open: 1970, plan: 'cbd', note: '涅瓦大街、莫斯科站、维捷布斯克站与波罗的海站所在（史实）' },
      { id: 'vasileostrov', name: '瓦西里岛区', district: ['瓦西里岛区'], open: 1970, plan: 'mix', note: '圣彼得堡国立大学、交易所箭头、矿业学院与西岸海洋门面新区（史实）' },
      { id: 'petrograd', name: '彼得格勒区', district: ['彼得格勒区'], open: 1970, plan: 'oldmix', note: '彼得保罗要塞、石岛大街与城市发源地（史实）' },
      { id: 'vyborg_kalinin', name: '维堡区·加里宁区（城北）', district: ['维堡区', '加里宁区'], open: 1970, plan: 'resind', note: '芬兰站、理工大学、奥泽尔基与城北大型居住带（史实）' },
      { id: 'krasnogvard', name: '赤卫队区（奥赫塔与拉多加）', district: ['赤卫队区'], open: 1972, plan: 'resind', note: '涅瓦河东岸拉多加站、奥赫塔与勒热夫卡大住区（史实）' },
      { id: 'frunze_nevsky', name: '伏龙芝区·涅瓦区（库普奇诺与右岸）', district: ['伏龙芝区', '涅瓦区'], open: 1970, plan: 'res', note: '库普奇诺、布尔什维克大街与雷巴茨科耶密集大住区（史实）' },
      { id: 'moskovsky', name: '莫斯科区（胜利公园与城南）', district: ['莫斯科区'], open: 1970, plan: 'mix', note: '莫斯科大街中轴、胜利公园与通往普尔科沃机场的南部门户（史实）' },
      { id: 'kirov_krasno', name: '基洛夫区·红村区（城西南）', district: ['基洛夫区', '红村区'], open: 1970, plan: 'resind', note: '阿夫托沃、列宁大街、老兵大街与西南大型社区（史实）' },
      { id: 'primorsky', name: '滨海区（少先队与司令官大街）', district: ['滨海区'], open: 1978, plan: 'newtown', note: '1980 年代起快速扩张的全市人口第一大居住新区（史实）' },
      { id: 'outer_sat', name: '外环卫星新城（穆里诺·库德罗沃·舒沙雷）', district: ['弗谢沃洛日斯克区', '普希金区', '科尔皮诺区', '彼得宫区', '罗蒙诺索夫区', '疗养区'], open: 2005, plan: 'newtown', note: '环城公路沿线高速增长的新一代大型卫星社区（史实）' },
    ],
    defaultRegion: { id: 'outer', name: '列宁格勒州近郊', open: 2008, plan: 'res', sim: true },
    plans: CM.DATA.plans,
    // 1970 年人口与就业中心（估算，地图范围约 395 万人）
    centers: [
      at(59.9355, 30.3258, { pop: 18000, jobs: 115000, r: 1.1 }),   // 涅瓦大街·冬宫
      at(59.9312, 30.3605, { pop: 22000, jobs: 82000, r: 1.1 }),    // 起义广场·莫斯科站
      at(59.9270, 30.3204, { pop: 24000, jobs: 65000, r: 1.0 }),    // 干草广场·花园街
      at(59.9165, 30.3185, { pop: 22000, jobs: 48000, r: 1.1 }),    // 技术学院·维捷布斯克站
      at(59.9425, 30.2780, { pop: 24000, jobs: 52000, r: 1.3 }),    // 瓦西里岛
      at(59.9610, 30.3130, { pop: 22000, jobs: 42000, r: 1.2 }),    // 彼得格勒岛
      at(59.9560, 30.3562, { pop: 18000, jobs: 48000, r: 1.2 }),    // 芬兰站·维堡岸
      at(59.8797, 30.2619, { pop: 22000, jobs: 55000, r: 1.4 }),    // 基洛夫工厂·阿夫托沃
      at(59.8520, 30.2600, { pop: 20000, jobs: 16000, r: 1.4 }),    // 列宁大街·老兵大街
      at(59.8663, 30.3218, { pop: 24000, jobs: 36000, r: 1.4 }),    // 莫斯科胜利公园·电工力量
      at(59.8500, 30.3210, { pop: 20000, jobs: 22000, r: 1.3 }),    // 莫斯科广场
      at(59.8600, 30.3820, { pop: 24000, jobs: 18000, r: 1.5 }),    // 库普奇诺·光荣大街
      at(59.8950, 30.4250, { pop: 20000, jobs: 28000, r: 1.4 }),    // 叶利扎罗夫·罗蒙诺索夫
      at(59.9280, 30.4480, { pop: 18000, jobs: 24000, r: 1.4 }),    // 拉多加·布尔什维克大街
      at(60.0080, 30.3680, { pop: 20000, jobs: 24000, r: 1.5 }),    // 理工大学·科学院·公民大街
      at(60.0360, 30.3220, { pop: 14000, jobs: 10000, r: 1.4 }),    // 奥泽尔基·启蒙大街
      at(59.9980, 30.2960, { pop: 12000, jobs: 12000, r: 1.3 }),    // 黑河·少先队
    ],
    rural: { pop: 180, jobs: 40 },
    roadYears: {
      '圣彼得堡环城公路': 2006, '大奥布霍夫斯基斜拉桥': 2004, '西部高速直径线': 2016,
      '贝坦库尔桥': 2018, '游艇桥': 2017,
    },
    bridgeYears: { '大奥布霍夫斯基斜拉桥': 2004, '西部高速直径线': 2016, '贝坦库尔桥': 2018 },
    bridgeDefaultYear: 1970,
    railYears: {},
    simRoads: [],
    landmarks: [
      Object.assign(at(59.9398, 30.3146), { id: 'pb_hermitage', name: '冬宫（埃尔米塔日博物馆）', w: 230, d: 170, year: 1970, kind: 'palace' }),
      Object.assign(at(59.9341, 30.3061), { id: 'pb_isaac', name: '圣以撒大教堂', w: 110, d: 110, year: 1970, kind: 'church', h: 101 }),
      Object.assign(at(59.9401, 30.3289), { id: 'pb_savior', name: '滴血救世主教堂', w: 72, d: 72, year: 1970, kind: 'church', h: 81 }),
      Object.assign(at(59.9500, 30.3167), { id: 'pb_fortress', name: '彼得保罗要塞与大教堂', w: 260, d: 160, year: 1970, kind: 'church', h: 122 }),
      Object.assign(at(59.9377, 30.3085), { id: 'pb_admiralty', name: '海军部大厦', w: 260, d: 90, year: 1970, kind: 'palace', h: 72 }),
      Object.assign(at(59.9257, 30.2960), { id: 'pb_mariinsky', name: '马林斯基剧院', w: 140, d: 100, year: 1970, kind: 'opera' }),
      Object.assign(at(59.9343, 30.3245), { id: 'pb_kazan', name: '喀山大教堂', w: 120, d: 80, year: 1970, kind: 'church', h: 71 }),
      Object.assign(at(59.9416, 30.2990), { id: 'pb_spbu', name: '圣彼得堡国立大学', w: 240, d: 120, year: 1970, kind: 'campus' }),
      Object.assign(at(59.9772, 30.3203), { id: 'pb_tvtower', name: '圣彼得堡电视塔', w: 48, d: 48, year: 1970, kind: 'tvtower', h: 326 }),
      Object.assign(at(59.9296, 30.3622), { id: 'pb_mos_st', name: '莫斯科铁路总站', w: 160, d: 100, year: 1970, kind: 'hall' }),
      Object.assign(at(59.9212, 30.4392), { id: 'pb_ladozh', name: '拉多加铁路总站', w: 190, d: 110, year: 2003, kind: 'hall' }),
      Object.assign(at(59.9727, 30.2214), { id: 'pb_zenit', name: '圣彼得堡体育场（十字岛）', w: 280, d: 280, year: 2017, kind: 'stadium', shore: true }),
      Object.assign(at(59.9871, 30.1770), { id: 'pb_lakhta', name: '拉赫塔中心（欧洲第一高楼）', w: 88, d: 88, year: 2019, kind: 'skyscraper', h: 462, shore: true }),
      Object.assign(at(59.9208, 30.3880), { id: 'pb_lavra', name: '亚历山大·涅夫斯基修道院', w: 200, d: 160, year: 1970, kind: 'church' }),
    ],
    facilities: [
      // 图内普尔科沃国际机场与海洋门面邮轮港
      { id: 'pb_led', n: '普尔科沃国际机场', t: 'air', at: ll(59.7995, 30.2712), rw: [ll(59.79991, 30.21842), ll(59.79034, 30.28280)], y0: 1970,
        pax: [[1970, 0.7], [1985, 1.8], [1995, 1.0], [2005, 1.6], [2014, 3.8], [2019, 5.2], [2020.3, 2.2], [2024, 5.4], [2035, 6.0]], note: '圣彼得堡唯一民用国际机场，1973 年建成“五杯”1 号航站楼，2013 年启用新航站楼。' },
      { id: 'pb_cruise', n: '海洋门面国际邮轮港', t: 'port', at: ll(59.9465, 30.1930), y0: [2008, 9], pax: [[2008.7, 0.5], [2018, 1.1], [2025, 0.8]], note: '瓦西里岛西岸填海建成的波罗的海大型国际邮轮母港。' },
      // 五大铁路总站
      { id: 'pb_mos_f', n: '莫斯科站（游隼高铁总站）', t: 'rail', lm: 'pb_mos_st', pax: [[1970, 3.2], [2009, 5.0], [2025, 5.8]] },
      { id: 'pb_fin_f', n: '芬兰站', t: 'rail', at: rlAt('芬兰站', 59.9560, 30.3562), pax: [[1970, 2.0], [2015, 2.4]] },
      { id: 'pb_vit_f', n: '维捷布斯克站', t: 'rail', at: rlAt('维捷布斯克站', 59.9195, 30.3296), pax: [[1970, 1.6], [2015, 1.8]] },
      { id: 'pb_bal_f', n: '波罗的海站', t: 'rail', at: rlAt('波罗的海站', 59.9065, 30.2990), pax: [[1970, 1.6], [2015, 1.8]] },
      { id: 'pb_lad_f', n: '拉多加站', t: 'rail', lm: 'pb_ladozh', y0: [2003, 5], pax: [[2003.4, 1.8], [2015, 2.8], [2025, 3.4]] },
      // 世界遗产文旅、剧院、高校、商圈与场馆
      { id: 'pb_hermitage_f', n: '冬宫与宫殿广场', t: 'scenic', lm: 'pb_hermitage', tour: true, w: 0.044 },
      { id: 'pb_nevsky_f', n: '涅瓦大街与客栈商场', t: 'shop', at: stAt('客栈商场', 59.9340, 30.3335), tour: true, w: 0.062 },
      { id: 'pb_fortress_f', n: '彼得保罗要塞', t: 'scenic', lm: 'pb_fortress', tour: true, w: 0.028 },
      { id: 'pb_isaac_f', n: '圣以撒大教堂', t: 'scenic', lm: 'pb_isaac', tour: true, w: 0.024 },
      { id: 'pb_mariinsky_f', n: '马林斯基剧院', t: 'venue', lm: 'pb_mariinsky', tour: true, w: 0.022 },
      { id: 'pb_spbu_f', n: '圣彼得堡国立大学', t: 'uni', lm: 'pb_spbu', w: 0.044 },
      { id: 'pb_polytech_f', n: '圣彼得堡彼得大帝理工大学', t: 'uni', at: stAt('理工大学', 60.0086, 30.3712), w: 0.038 },
      { id: 'pb_zenit_f', n: '圣彼得堡体育场（十字岛）', t: 'stadium', lm: 'pb_zenit', y0: 2017, w: 0.032 },
      { id: 'pb_lakhta_f', n: '拉赫塔中心', t: 'cbd', lm: 'pb_lakhta', y0: 2019, tour: true, w: 0.048 },
      { id: 'pb_elagin_f', n: '叶拉金岛与滨海胜利公园', t: 'park', at: ll(59.9790, 30.2620), tour: true, w: 0.020 },
      { id: 'pb_hosp', n: '巴甫洛夫第一医科大学医院', t: 'hosp', at: ll(59.9648, 30.3200), w: 0.038 },
    ],
    districtLabels: [],
    tourism: [[1970, 1.0], [1980, 1.3], [1991, 1.2], [1994, 0.85], [2003.4, 2.2], [2010, 2.5], [2018.5, 4.0], [2019, 3.4], [2020.3, 1.0], [2023, 2.4], [2035, 3.0]],
    events: [
      { y: 1970, m: 1, tag: '史实', title: '1970 年的列宁格勒', desc: '你开局接管深埋涅瓦河底的 1 号红线与 2 号蓝线核心段（18 站），并可立即配合世界最大规模的有轨电车网同步扩张。' },
      { y: 1973, m: 4, tag: '史实', title: '普尔科沃“五杯”航站楼启用', desc: '拥有五座标志性采光天窗的普尔科沃 1 号航站楼投入使用。' },
      { y: 1975, m: 12, tag: '史实', title: '史实背景：1 号线北延至城北大学城', desc: '1 号线向北跨出维堡区串联理工大学与公民大街，本局新线由你自主规划。' },
      { y: 1985, m: 12, tag: '史实', title: '史实背景：4 号线跨涅瓦河通达右岸', desc: '右岸大住区（布尔什维克大街、德边科街）急需越过涅瓦河的地铁干线。' },
      { y: 1991, m: 9, tag: '史实', title: '城市恢复历史名「圣彼得堡」', desc: '经市民公投，列宁格勒正式恢复历史名称「圣彼得堡」；年底苏联解体，经济进入艰难转型期。' },
      { y: 1998, m: 1, tag: '史实', title: '俄罗斯卢布货币改值（1000:1）', desc: '1000 旧卢布兑换 1 新卢布，金融体系在短暂阵痛后于新世纪逐步回暖。' },
      { y: 2003, m: 5, tag: '史实', title: '圣彼得堡建城 300 周年 · 拉多加站启用', desc: '建城三百年庆典盛大举行，涅瓦河东岸现代化贯通式总站拉多加站正式投用。', fx: { demand: { lz: 1.22, hub: 1.12, months: 2 }, sat: { v: 2, months: 6 } } },
      { y: 2004, m: 12, tag: '史实', title: '大奥布霍夫斯基斜拉桥通车', desc: '涅瓦河上第一座夜间无需开启的跨河大桥通车，南北两岸首次实现 24 小时公路直通。' },
      { y: 2008, m: 9, tag: '史实', title: '瓦西里岛西岸“海洋门面”邮轮港开港', desc: '填海建成的国际邮轮母港开港，瓦西里岛西岸步入大规模滨海开发。', fx: { grow: { region: 'vasileostrov', pop: 1.5, years: 8 } } },
      { y: 2009, m: 12, tag: '史实', title: '「游隼号」高速列车开通', desc: '莫斯科站开行最高 250 km/h 的游隼号高速列车，双都商务与旅游客流大幅跃升。' },
      { y: 2013, m: 12, tag: '史实', title: '普尔科沃新航站楼启用', desc: '波浪金色顶棚的普尔科沃新国际航站楼投用，吞吐能力成倍提升。', task: { id: 'pb-e1', type: 'facShare', fac: 'pb_led', target: 0.18, months: 48, rewardMonths: 1, title: '打通普尔科沃机场', desc: '普尔科沃国际机场客流持续走高，让进出机场的旅客里有 18% 乘坐你的轨道交通。' } },
      { y: 2016, m: 12, tag: '史实', title: '西部高速直径线（ЗСД）全线贯通', desc: '纵贯芬兰湾跨海高架的收费快速路全线通车，极大改善瓦西里岛与滨海区公路通行。' },
      { y: 2018, m: 6, tag: '史实', title: '2018 年俄罗斯世界杯 · 金翅雀电车投运', desc: '十字岛圣彼得堡体育场承办世界杯半决赛；城东同步投运现代「金翅雀」低地板有轨电车。', fx: { demand: { lz: 1.28, hub: 1.15, months: 1 }, sat: { v: 2, months: 6 } } },
      { y: 2019, m: 1, tag: '史实', title: '拉赫塔中心竣工', desc: '高达 462 米的拉赫塔中心矗立芬兰湾畔，成为欧洲第一高楼与新商务地标。', fx: { grow: { region: 'lakhta', jobs: 2.2, years: 8 } } },
      { y: 2020, m: 4, tag: '史实', title: '新冠疫情', desc: '疫情期间游客与通勤客流短暂下行，随后逐步恢复。', fx: { demand: { hw: 0.62, sc: 0.45, sh: 0.60, lz: 0.35, hub: 0.32, months: 2, fade: 1 } } },
      { y: 2027, m: 1, tag: '模拟', title: '进入模拟发展阶段', desc: '此后人口、道路与片区变化按模拟规则推演，不代表真实历史。' },
    ],
    histTasks: [
      { id: 'pb1', appear: [1970, 6], deadline: [1979, 12], type: 'connect', reward: 52000, title: '跨涅瓦河：瓦西里岛到涅夫斯基', desc: '打通东西向 3 号线骨干，让瓦西里岛全天候直连涅瓦大街与东部工业区。连接瓦西里岛、客栈商场、亚历山大·涅夫斯基广场与叶利扎罗夫。', anchors: [sa('瓦西里岛'), sa('客栈商场'), sa('亚历山大·涅夫斯基广场'), sa('叶利扎罗夫')] },
      { id: 'pb2', appear: [1971, 1], deadline: [1980, 12], type: 'connect', reward: 50000, title: '城北延伸：理工大学到杰维亚特基诺', desc: '1 号线自列宁广场向东北延伸，服务理工大学、公民大街与北部门户杰维亚特基诺。连接列宁广场、理工大学、公民大街与杰维亚特基诺。', anchors: [sa('列宁广场'), sa('理工大学'), sa('公民大街'), sa('杰维亚特基诺')] },
      { id: 'pb3', appear: [1972, 1], deadline: [1982, 12], type: 'connect', reward: 48000, title: '城南双翼：库普奇诺与老兵大街', desc: '莫斯科区与基洛夫西南大住区入住率飙升。连接胜利公园、莫斯科、库普奇诺，并将红线自阿夫托沃南延至列宁大街与老兵大街。', anchors: [sa('莫斯科'), sa('库普奇诺'), sa('列宁大街'), sa('老兵大街')] },
      { id: 'pb4', appear: [1976, 1], deadline: [1988, 12], type: 'connect', reward: 52000, title: '东延雷巴茨科耶与右岸新城', desc: '涅瓦河东南与右岸大住区急需两条平行东向通道。连接叶利扎罗夫、奥布霍沃、雷巴茨科耶，并延伸至布尔什维克大街与德边科街。', anchors: [sa('叶利扎罗夫'), sa('雷巴茨科耶'), sa('布尔什维克大街'), sa('德边科街')] },
      { id: 'pb5', appear: [1978, 1], deadline: [1990, 12], type: 'connect', reward: 54000, title: '挺进北郊：黑河到启蒙大街', desc: '2 号线从彼得格勒岛北穿大涅夫卡河服务黑河、乌杰利纳亚、奥泽尔基与启蒙大街。连接彼得格勒、黑河、乌杰利纳亚与启蒙大街。', anchors: [sa('彼得格勒'), sa('黑河'), sa('乌杰利纳亚'), sa('启蒙大街')] },
      { id: 'pb6', appear: [1982, 1], deadline: [1994, 12], type: 'coverage', target: 0.30, reward: 58000, title: '覆盖彼得堡主要城区', desc: '步行 15 分钟可达地铁或有轨电车站的人口不低于全图人口的 30%。' },
      { id: 'pb7', appear: [1991, 1], deadline: [2006, 12], type: 'connect', reward: 56000, title: '拉多加站与干草核心换乘', desc: '串联市中心花园街/救世主换乘集群、陀思妥耶夫斯基与 2003 年启用的拉多加铁路总站。连接救世主、陀思妥耶夫斯基与拉多加。', anchors: [sa('救世主'), sa('陀思妥耶夫斯基'), sa('拉多加')] },
      { id: 'pb8', appear: [1997, 1], deadline: [2012, 12], type: 'connect', reward: 58000, title: '紫线北段：十字岛到司令官大街', desc: '把彼得格勒体育场、十字岛、老村与滨海区核心司令官大街连入全城轨网。连接海军部、体育场、十字岛与司令官大街。', anchors: [sa('海军部'), sa('体育场'), sa('十字岛'), sa('司令官大街')] },
      { id: 'pb9', appear: [2005, 1], deadline: [2018, 5], type: 'connect', reward: 64000, title: '世界杯专线：瓦西里岛到泽尼特', desc: '2018 年世界杯开幕前，自瓦西里岛向北穿海直抵十字岛泽尼特球场与赛马场！连接瓦西里岛、滨海、泽尼特与赛马场。', anchors: [sa('瓦西里岛'), sa('滨海'), sa('泽尼特'), sa('赛马场')] },
      { id: 'pb10', appear: [2008, 1], deadline: [2020, 12], type: 'connect', reward: 58000, title: '伏龙芝半径：环城运河到舒沙雷', desc: '伏龙芝区纵深绵长，连接兹韦尼哥罗德、环城运河、国际、光荣大街与舒沙雷。', anchors: [sa('兹韦尼哥罗德'), sa('环城运河'), sa('国际'), sa('舒沙雷')] },
      { id: 'pb11', appear: [2012, 1], deadline: [2025, 12], type: 'connect', reward: 68000, title: '直通普尔科沃机场与矿业学院', desc: '补齐圣彼得堡最大缺憾：将城南普尔科沃国际机场连入莫斯科站/莫斯科线，同时将瓦西里岛南岸矿业学院接入中心。', anchors: [sa('莫斯科'), anchor('普尔科沃国际机场', 59.7995, 30.2712, 4), sa('矿业学院')] },
    ].map(function (t) { if (t.anchors) t.anchors = t.anchors.filter(Boolean); return t; }),
    dynTasks: [
      { id: 'pbd1', from: [1985, 1], to: [2012, 12], type: 'connect', months: 36, reward: 40000, title: '城北终点帕尔纳斯', desc: '北郊帕尔纳斯大型住宅与工业园入住剧增，连接启蒙大街与帕尔纳斯。', anchors: [sa('启蒙大街'), sa('帕尔纳斯')] },
      { id: 'pbd2', from: [2012, 1], to: [2026, 12], type: 'connect', months: 36, reward: 46000, title: '西南新线（6 号棕线）', desc: '红村区与西南大片住区长期远离地铁，连接基洛夫工厂、普季洛夫与西南。', anchors: [sa('基洛夫工厂'), sa('普季洛夫'), sa('西南')] },
      { id: 'pbd3', from: [2016, 1], to: [2026, 12], type: 'connect', months: 36, reward: 48000, title: '直达拉赫塔中心', desc: '欧洲第一高楼拉赫塔中心吸引大批商务通勤，连接老村、赛马场与拉赫塔中心。', anchors: [sa('老村'), sa('赛马场'), anchor('拉赫塔中心', 59.9871, 30.1770, 4)] },
    ].map(function (t) { t.anchors = t.anchors.filter(Boolean); return t; }),
    taskNote: '历史主题任务参考圣彼得堡 1970 年起的发展历程（跨涅瓦河瓦西里岛、城北与城南大住区、拉多加新站、2018 世界杯泽尼特球场、伏龙芝紫线与直通普尔科沃机场），不要求复刻真实线位。',
    scenarios: [
      { id: 'pb-sc1', theme: '圣彼得堡：跨涅瓦河', title: '深层穿河连瓦西里岛', type: 'budgetConnect', from: [1972, 1], to: [1992, 12], months: 60, rewardMonths: 3, budgetX: 1.35,
        anchors: [['滨海', 3], ['瓦西里岛', 3], ['客栈商场', 3], ['亚历山大·涅夫斯基广场', 3]],
        desc: '夜间开合桥升起让瓦西里岛沦为孤岛。用有限预算在软土层下开掘深层越河隧道，把瓦西里岛、涅瓦大街与东岸串成东西大动脉。',
        tips: ['穿越大涅瓦河造价高昂，过河段尽量垂直河道缩短水下里程', '客栈商场可与既有的 2 号线涅瓦大街站形成中心换乘枢纽', '瓦西里岛西岸可用有轨电车喂给地铁站以节省前期投资'] },
      { id: 'pb-sc2', theme: '圣彼得堡：历史核心', title: '守护冬宫与运河古城', type: 'regionCov', from: [1975, 1], to: [2026, 12], months: 72, rewardMonths: 3,
        regions: ['historic_core', 'central_adm'], areaName: '冬宫与历史中心（中央·海军部区）', target: 0.65,
        desc: 'UNESCO 历史中心严禁高架破坏天际线。在保护冬宫与圣以撒大教堂的前提下，结合地下地铁与有轨电车让 65% 以上核心居民步行可达车站。',
        tips: ['善用开局既有的 1 号红线与 2 号蓝线，加密干草广场—海军部—涅瓦大街三角核心', '低造价有轨电车（tram 制式）可辅助加密运河沿岸支线覆盖', '历史核心区严格避开古建保护范围并全部采用地下隧道'] },
    ],
    dataNote: [
      ['真实地理', 'hist', '芬兰湾（涅瓦湾）海岸线、涅瓦河三角洲与运河网、道路、圣彼得堡环城公路与西部高速直径线、五大铁路走廊、18 个行政区界线与地名来自 OpenStreetMap（© OpenStreetMap 贡献者，ODbL 1.0），按 250 m 网格投影并将俄文译为简体中文。'],
      ['史实参考', 'hist', '1970 年既有的 1 号红线与 2 号蓝线（18 站）、百年有轨电车、1973 普尔科沃“五杯”楼、1991 更名圣彼得堡、1998 卢布 1000:1 改值、2003 建城 300 周年与拉多加站、2009 游隼高铁、2018 世界杯与 2019 拉赫塔中心。'],
      ['估算', 'est', '1970 年人口与就业分布、增长曲线、简化后的高通胀指数、普尔科沃机场与五大总站客流、造价、拨款、票价与卢布经营参数。'],
      ['模拟', 'sim', '2026 年之后的发展、居民出行选择、道路拥堵、客流与财政结果。除开局接管的 1、2 号线外，真实历史新线不会自动出现。'],
      ['', '', '本图为非商业社区扩展地图，模拟结果不得作为真实圣彼得堡交通规划预测。'],
    ],
    // 线路配色参考圣彼得堡地铁经典 6 色（1 红、2 蓝、3 绿、4 橙、5 紫、6 棕）
    lineColorsNice: ['#d52b1e', '#0078bf', '#009e49', '#ea7125', '#702785', '#8b5a2b', '#00acc1', '#e6186c', '#7cb518', '#f9c700'],
  };

  data.places = (G.places || []).map(function (p) { return [p[0], p[1], p[2], p[3]]; });
  for (const lm of data.landmarks) lm.real = true;

  // 拨款：按「每年可建地下线公里数」折算并乘造价指数
  const KM_YEAR = [[1970, 5.5], [1978, 6.8], [1988, 6.0], [1991, 3.0], [1993, 1.4], [1998, 1.5], [2003, 4.8], [2010, 6.8], [2016, 8.8], [2023, 7.5], [2035, 7.2], [2050, 7.2]];
  const grantBase = YEARS.map(function (y) { return [y, +(U.interp(KM_YEAR, y) / 12 * 1320 * level(y, COST_PREM)).toPrecision(4)]; });

  (CM.MAP_LIST = CM.MAP_LIST || []).push({
    id: 'pb', name: '圣彼得堡', title: '圣彼得堡 · 1970', sub: '真实地理 · 1970 年起 · 卢布 · 已有 1/2 号线与电车 · 社区扩展',
    desc: '从 1970 年的北方威尼斯圣彼得堡（列宁格勒）开始：接管深埋涅瓦河底的 1、2 号线（18 站），协同百年有轨电车穿行 42 座岛屿与历史遗产核心，度过转型与 1998 卢布改值，迎接建城 300 周年、2018 世界杯、拉赫塔中心与普尔科沃机场。',
    facts: [['范围', '30 km × 37 km'], ['起始', '1970 年'], ['人口', '约 395 万'], ['货币', '苏联卢布 → 新卢布'], ['既有地铁', '1、2 号线 18 站'], ['制式', '地铁 + 有轨电车']],
    modes: ['challenge', 'free'], kind: 'real', mapVersion: 1,
    region: '俄罗斯', tagline: '世界最深地铁与百年电车之都，深穿涅瓦河三角洲', difficulty: 3, tags: ['已有地铁', '越江', '地铁与电车', '货币改革', '社区扩展'],
    intro: '1970 年的列宁格勒（1991 年恢复名圣彼得堡）人口近四百万，铺展于芬兰湾畔的涅瓦河 42 岛三角洲。你开局接管传奇的 1 号红线与 2 号蓝线核心段（18 站），并可从第一天起修建闻名世界的有轨电车（tram 制式）加密线网。此后半个多世纪，你要在世界遗产历史中心严禁高架与极深软土隧道的高造价约束下跨河挺进瓦西里岛、熬过 1990 年代紧缩与 1998 卢布改值、庆祝 2003 建城三百年，并把轨道通往 2018 世界杯十字岛球场、欧洲第一高楼拉赫塔中心与南侧普尔科沃国际机场。',
    features: [
      ['train', '开局接管 1、2 号线 + 百年有轨电车', '18 座既有深埋车站已在运营，并开局可用有轨电车（tram 制式）打造世界级电车喂给网'],
      ['bridge', '世界最深地铁与涅瓦河群岛', '夜间开合桥升起隔断陆路，深层过河隧道造价高昂但无可替代'],
      ['coin', '转型通胀与 1998 卢布改值', '经历 1991 更名与紧缩期，1998 年 1000 旧卢布换 1 新卢布自动切换'],
      ['plane', '普尔科沃机场、世界杯与拉赫塔', '图内普尔科沃机场（1973 五杯楼 / 2013 新楼）、2018 世界杯球场与 462 米拉赫塔中心'],
    ],
    highlights: [[1970, '接管 1、2 号线 18 站'], [1973, '普尔科沃“五杯”航站楼'], [1991, '恢复名「圣彼得堡」'], [1998, '1000:1 新卢布改值'], [2003, '建城 300 周年 · 拉多加站'], [2009, '游隼高铁开通'], [2018, '俄罗斯世界杯 · 金翅雀电车'], [2019, '462 m 拉赫塔中心竣工']],
    geo: G, data: data,
    cfg: {
      W: 120, H: 148, ZONE: 4, START: { y: 1970, m: 1, d: 1, minute: 360 },
      systems: {
        list: ['metro', 'tram'], def: 'metro',
        metro: { name: '地铁', short: '地铁', tip: '深埋地下、大运量干线地铁：全天候穿越涅瓦河与历史中心的主力，造价高、运力大' },
        tram: { name: '有轨电车', short: '电车', tip: '圣彼得堡百年有轨电车（含 2018 金翅雀现代电车）：造价远低于深层地铁、可走地面与沿街高架，适合瓦西里岛、城东与大住区喂给', from: 1970, types: ['surface', 'elevated'], carsBySize: { S: 1, M: 2, L: 2, XL: 2 }, carCap: 210, vmaxK: 0.72, dwell: 20, maxKmh: 65, track: { surface: 0.35, elevated: 0.55 }, station: { surface: 0.3, elevated: 0.45 }, stationOps: 0.38, minRK: 0.25 },
      },
      growth: Object.assign({}, CM.CFG.growth, {
        popCurve: [[1970, 3.95e6], [1979, 4.58e6], [1989, 5.00e6], [1995, 4.82e6], [2002, 4.68e6], [2010, 4.92e6], [2015, 5.22e6], [2020, 5.42e6], [2026, 5.65e6], [2035, 5.80e6], [2050, 5.90e6], [2300, 5.95e6]],
        histEnd: 2026,
        jobsRatio: [[1970, 0.54], [1985, 0.55], [1995, 0.51], [2005, 0.54], [2015, 0.56], [2026, 0.57]],
      }),
      money: { code: 'SUR', unit: '卢布', wan: '万卢布', yi: '亿卢布', sym: '₽',
        eras: [{ from: [1998, 1], code: 'RUB', unit: '卢布', wan: '万卢布', yi: '亿卢布', sym: '₽', div: 1000 }] },
      econBase: 1970,
      // 圣彼得堡地下多软土极深隧道，地下线与穿涅瓦河造价高于莫斯科
      cost: Object.assign({}, CM.CFG.cost, {
        trackPerKm: { underground: 1320, surface: 260, elevated: 540 },
        riverPerKm: { underground: 2100, surface: 900, elevated: 1000 },
        hillPerKm: 450, protectedPerKm: 520,
        station: { underground: { S: 600, M: 980, L: 1580 }, elevated: { S: 280, M: 440, L: 680 }, surface: { S: 170, M: 270, L: 420 } },
        demolishPerCell: 1650,
        inflation: COST_INFL,
      }),
      ops: Object.assign({}, CM.CFG.ops, { carKmCost: 0.00008, stationDaily: { S: 0.09, M: 0.16, L: 0.28 }, inflation: OPS_INFL }),
      fareDefault: { mode: 'flat', flat: 0.10, dist: false }, fareRange: { min: 0, max: 0.6, step: 0.01, scale: true },
      economy: Object.assign({}, CM.CFG.economy, {
        startFunds: 18500, grantBase: grantBase, debtLimit: -12000, rewardScale: 0.048,
        bonds: { local: { rate: [[1970, 0.03], [1985, 0.04], [1992, 0.16], [1998, 0.18], [2004, 0.08], [2010, 0.075], [2015, 0.11], [2020, 0.06], [2023, 0.12], [2035, 0.07]], quotaMonths: 6, capMonths: 30 }, ct: { spread: 0.015, quotaMonths: 4, capMonths: 18 }, term6: 0.004 },
      }),
      choice: Object.assign({}, CM.CFG.choice, {
        carAccess: 5.5,
        vot: nominal([[1970, 0.52], [1980, 0.66], [1990, 0.74], [1995, 0.58], [2005, 0.98], [2015, 1.28], [2025, 1.38], [2050, 1.62]], YEARS),
        carCostPerKm: nominal([[1970, 0.04], [1985, 0.045], [1995, 0.055], [2008, 0.06], [2020, 0.065], [2050, 0.07]], YEARS),
        parking: nominal([[1970, 0.02], [1990, 0.05], [2005, 0.24], [2014, 0.52], [2025, 0.68], [2050, 0.78]], YEARS),
        occupancy: [[1970, 2.8], [1985, 2.2], [1995, 1.7], [2010, 1.4], [2050, 1.35]],
        hoRate: [[1970, 0.24], [1985, 0.28], [2000, 0.34], [2015, 0.42], [2050, 0.46]],
        workerRate: [[1970, 0.46], [1990, 0.45], [2010, 0.44], [2050, 0.44]],
        distDecayHW: [[1970, 5.6], [1990, 7.0], [2010, 8.2], [2030, 8.8]],
        distDecayHO: [[1970, 2.6], [1990, 3.4], [2010, 4.1], [2030, 4.6]],
        purposeShare: { sc: [[1970, 0.24], [1995, 0.20], [2020, 0.18], [2050, 0.16]], md: [[1970, 0.06], [2000, 0.07], [2050, 0.09]], lz: [[1970, 0.24], [1995, 0.30], [2020, 0.35], [2050, 0.38]] },
      }),
      road: Object.assign({}, CM.CFG.road, { capGrowth: [[1970, 0.9], [1985, 1.15], [1995, 1.28], [2006, 1.7], [2016, 1.98], [2025, 2.1], [2040, 2.1]] }),
      macro: {
        area: '地图范围（圣彼得堡市区与环城主要卫星镇）', region: '俄罗斯',
        gdp0: 1020000, revRatio: [[1970, 0.14], [1992, 0.09], [2004, 0.15], [2018, 0.17], [2040, 0.17]], revElastic: 1.45,
        prod: [[1970, 0.031], [1978, 0.022], [1985, 0.014], [1990, 0.004], [1999, 0.046], [2007, 0.040], [2012, 0.021], [2020, 0.015], [2035, 0.014], [2060, 0.012]],
        infl: RU_INFL, longRun: { infl: LONG_INFL }, histEnd: 2026,
        ref: { label: '俄罗斯/苏联实际 GDP 增速参考', src: '公开统计时期均值与重点年份（近似值）',
          periods: [[1970, 1980, 0.035], [1981, 1989, 0.018], [1999, 2008, 0.068], [2010, 2019, 0.017]],
          points: [[1992, -0.145], [1998, -0.053], [2009, -0.078], [2020, -0.027]] },
        struct: { trade: 0.65, fin: 0.58, ind: 0.54, tour: 0.70, prop: 0.60 },
        events: [
          { id: 'ussr1991', y: 1991, m: 12, kind: 'policy', scope: '全国', title: '苏联解体与转型阵痛', desc: '计划经济解体与高通胀引发深度收缩，城市工业与财政经历漫长重整。', lv: [-0.04, -0.12, -0.16, -0.18, -0.15, -0.12, -0.08, -0.05, 0] },
          { id: 'ru1998', y: 1998, m: 8, kind: 'fin', scope: '全国', title: '1998 俄罗斯金融危机', desc: '卢布贬值冲击金融体系，随后依托港口贸易与制造业复苏。', lv: [-0.03, -0.04, -0.01, 0] },
          { id: 'pb_300th', y: 2003, m: 5, kind: 'boom', scope: '本地', title: '建城 300 周年大庆', desc: '联邦拨款与城市修缮推动旅游、航运与服务业大幅走强。', lv: [0.012, 0.018, 0.012, 0] },
          { id: 'gfc2008', y: 2008, m: 9, scale: 1.35 },
          { id: 'ru2014', y: 2014, m: 12, kind: 'fin', scope: '全国', title: '卢布汇率波动与外部制裁', desc: '通胀抬头、增速放缓，港口与制造业承压。', lv: [-0.01, -0.025, -0.015, -0.005, 0] },
          { id: 'wc2018', y: 2018, m: 6, kind: 'boom', scope: '本地', title: '2018 俄罗斯世界杯', desc: '十字岛体育场、拉赫塔中心与普尔科沃新楼带动旅游和基建投资活跃。', lv: [0.008, 0.004, 0] },
          { id: 'covid2020', y: 2020, m: 4, scale: 1.0 },
          { id: 'ru2022', y: 2022, m: 3, kind: 'trade', scope: '全国', title: '外部经贸与航运重组', desc: '波罗的海航运与供应链调整带来短期收缩与高利率，随后逐步企稳。', lv: [-0.02, -0.01, 0] },
        ],
      },
    },
    cam: { cx: 52, cy: 72, zoom: 16 },
  });
})(window.CM);
