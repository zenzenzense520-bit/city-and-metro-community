'use strict';
// 柏林 · 1970 场景（非商业社区改版）。地理来自 OpenStreetMap（geo_bl.js，现代数据，含施普雷河、哈韦尔河、泰格尔湖、大万湖、米格尔湖与 12 个行政区界），
// 覆盖 36 km × 32 km（米特区、夏洛滕堡-维尔默斯多夫、腓特烈斯海因-克罗伊茨贝格、潘科、斯潘道、施泰格利茨-采伦多夫、
// 滕珀尔霍夫-舍讷贝格、新克尔恩、特雷普托-克佩尼克、马尔灿-黑勒斯多夫、利希滕贝格、赖尼肯多夫及南侧舍讷费尔德/BER 机场）。
// 本文件补充 1970 年冷战分裂时期的柏林开局：接管 U1/U6 经典核心段（17 站）、地铁 + 百年有轨电车（tram 制式）协同运营、
// 1989 柏林墙倒塌与 1990 两德统一后解锁接管 18 站柏林环城城铁（S-Bahn Ringbahn）、德国马克 → 2002 欧元货币改革（1.95583:1）、
// 波茨坦广场与政府区重生、泰格尔（TXL）/滕珀尔霍夫（THF，2008 闭关变大公园）/舍讷费尔德→勃兰登堡（BER，2020 启用）三机场演替、
// 2006 世界杯决赛与本地节庆「柏林灯光节」。坐标单位为格（250 m），用 ll(纬度, 经度) 换算。
(function (CM) {
  const G = CM.GEOS && CM.GEOS.bl; if (!G) return;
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

  // ---------------- 德国物价曲线与 2002 欧元转换（1 EUR = 1.95583 DEM） ----------------
  // 德国马克长期低通胀，1970–2001 累计约 2.75 倍，2002 切换欧元后单程票价落至约 €1.1–1.2，2025 约 €2.2–3.0
  const DE_R = [
    // 1970–1979
    0.036, 0.052, 0.055, 0.070, 0.070, 0.059, 0.043, 0.037, 0.027, 0.041,
    // 1980–1989
    0.054, 0.063, 0.052, 0.033, 0.024, 0.021, -0.001, 0.002, 0.013, 0.028,
    // 1990–1999
    0.027, 0.040, 0.051, 0.045, 0.027, 0.017, 0.014, 0.019, 0.009, 0.006,
    // 2000–2009（2002.1 欧元现钞流通）
    0.014, 0.020, 0.014, 0.010, 0.017, 0.015, 0.016, 0.023, 0.026, 0.003,
    // 2010–2019
    0.011, 0.021, 0.020, 0.015, 0.009, 0.005, 0.005, 0.015, 0.018, 0.014,
    // 2020–2026
    0.005, 0.031, 0.069, 0.059, 0.024, 0.021, 0.020,
  ];
  const DE_INFL = DE_R.map(function (r, i) { return [1970 + i, r]; });
  const LONG_INFL = 0.02;
  const COST_PREM = 0.010, OPS_PREM = 0.008;
  const COST_INFL = DE_R.map(function (r, i) { return [1970 + i, r + COST_PREM]; }).concat([[2027, LONG_INFL + COST_PREM]]);
  const OPS_INFL = DE_R.map(function (r, i) { return [1970 + i, r + OPS_PREM]; }).concat([[2027, LONG_INFL + OPS_PREM]]);
  const level = function (y, prem) {
    let f = 1;
    for (let t = 1970; t < y; t++) f *= 1 + (t - 1970 < DE_R.length ? DE_R[t - 1970] : LONG_INFL) + (prem || 0);
    return f;
  };
  const nominal = function (real, years, prem) { return years.map(function (y) { return [y, +(U.interp(real, y) * level(y, prem || 0)).toPrecision(4)]; }); };
  const YEARS = []; for (let y = 1970; y <= 2026; y += 2) YEARS.push(y); YEARS.push(2030, 2050);

  // 关键功能多边形（三座机场、大蒂尔加滕、格鲁内瓦尔德、米特历史核心、波茨坦广场、阿德勒斯霍夫）
  const R4 = function (n, s, w, e) { return poly([[n, w], [n, e], [s, e], [s, w]]); };
  const TXL_AIR = R4(52.5675, 52.5480, 13.2600, 13.3140);
  const THF_AIR = R4(52.4820, 52.4645, 13.3840, 13.4240);
  const BER_AIR = R4(52.3945, 52.3420, 13.4640, 13.5450);
  const TIERGARTEN = R4(52.5210, 52.5075, 13.3320, 13.3755);
  const GRUNEWALD = R4(52.5020, 52.4260, 13.1750, 13.2680);
  const MITTE_CORE = R4(52.5280, 52.5085, 13.3740, 13.4210);
  const POTSDAMER = R4(52.5150, 52.5030, 13.3680, 13.3855);
  const ADLERSHOF = R4(52.4440, 52.4180, 13.5160, 13.5620);

  // 柏林环城城铁 S-Bahn Ringbahn（18 座核心车站，1961 遭柏林墙截断，1990 统一后可整环/分段接管复通！）
  const RING_STOPS = [
    { id: 'rb_wk', n: '西十字站', at: stAt('西十字站', 52.5010, 13.2842) },
    { id: 'rb_jf', n: '荣弗恩海德', at: stAt('荣弗恩海德', 52.5303, 13.3000) },
    { id: 'rb_bs', n: '博伊塞尔大街', at: stAt('博伊塞尔大街', 52.5345, 13.3293) },
    { id: 'rb_wh', n: '西港', at: stAt('西港', 52.5364, 13.3440) },
    { id: 'rb_wd', n: '韦丁', at: stAt('韦丁', 52.5425, 13.3660) },
    { id: 'rb_gb', n: '格宗德布鲁嫩', at: stAt('格宗德布鲁嫩', 52.5486, 13.3895) },
    { id: 'rb_sh', n: '舍恩豪泽大道', at: stAt('舍恩豪泽大道', 52.5493, 13.4136) },
    { id: 'rb_pa', n: '普伦茨劳尔大道', at: stAt('普伦茨劳尔大道', 52.5446, 13.4260) },
    { id: 'rb_gs', n: '格赖夫斯瓦尔德大街', at: stAt('格赖夫斯瓦尔德大街', 52.5398, 13.4390) },
    { id: 'rb_la', n: '兰茨贝格大道', at: stAt('兰茨贝格大道', 52.5288, 13.4555) },
    { id: 'rb_fa', n: '法兰克福大道', at: stAt('法兰克福大道', 52.5142, 13.4745) },
    { id: 'rb_ok', n: '东十字站', at: stAt('东十字站', 52.5030, 13.4694) },
    { id: 'rb_tp', n: '特雷普托公园', at: stAt('特雷普托公园', 52.4936, 13.4618) },
    { id: 'rb_nk', n: '新克尔恩', at: stAt('新克尔恩', 52.4693, 13.4426) },
    { id: 'rb_hs', n: '赫尔曼大街', at: stAt('赫尔曼大街', 52.4673, 13.4315) },
    { id: 'rb_th', n: '滕珀尔霍夫', at: stAt('滕珀尔霍夫', 52.4709, 13.3853) },
    { id: 'rb_sk', n: '南十字站', at: stAt('南十字站', 52.4754, 13.3653) },
    { id: 'rb_bp', n: '联邦广场', at: stAt('联邦广场', 52.4776, 13.3285) },
  ];

  // 背景交通：柏林高架东西城铁干线（Stadtbahn）与机场快线
  const BG_LINES = [
    { id: 'bl_stadtbahn', kind: 'rail', name: '柏林高架东西干线（Stadtbahn）', color: '#006f35', speed: 78, head: [[1970, 16], [1990.8, 10]],
      stops: [['斯潘道', ...rlAt('斯潘道', 52.5348, 13.1975)], ['夏洛滕堡', ...rlAt('夏洛滕堡', 52.5048, 13.3036)], ['动物园站', ...rlAt('动物园站', 52.5073, 13.3324)], ['柏林中央车站', ...rlAt('柏林中央车站', 52.5250, 13.3694)], ['腓特烈大街', ...rlAt('腓特烈大街', 52.5203, 13.3870)], ['亚历山大广场', ...rlAt('亚历山大广场', 52.5215, 13.4119)], ['柏林东站', ...rlAt('柏林东站', 52.5106, 13.4345)], ['东十字站', ...rlAt('东十字站', 52.5030, 13.4694)]] },
    { id: 'bl_fex', kind: 'rail', name: '机场快线（柏林中央车站—东十字—BER 机场）', color: '#e30613', speed: 105, head: [[2020.8, 15]], y0: [2020, 10],
      stops: [['柏林中央车站', ...rlAt('柏林中央车站', 52.5250, 13.3694)], ['格宗德布鲁嫩', ...rlAt('格宗德布鲁嫩', 52.5486, 13.3895)], ['东十字站', ...rlAt('东十字站', 52.5030, 13.4694)], ['柏林勃兰登堡机场', ...rlAt('柏林勃兰登堡机场', 52.3642, 13.5090)]] },
  ];

  const data = {
    traits: [
      { use: 'conserve', level: 'mid', star: true, icon: 'building', label: '博物馆岛与菩提树下历史中心',
        text: '勃兰登堡门、博物馆岛、菩提树下大街与宪法广场历史核心严禁高架破坏天际线，须采用地下隧道穿行',
        regions: ['mitte_core'],
        guards: ['bl_brandenburg', 'bl_museum_island', 'bl_reichstag', 'bl_charlottenburg'],
        why: '博物馆岛是 UNESCO 世界遗产，菩提树下大街与勃兰登堡门构成柏林历史轴线，U5 线历时十余年才完成深埋地下贯通。' },
      { use: 'railTakeover', star: true, icon: 'train', label: '柏林环城城铁（S-Bahn Ringbahn）接管',
        text: '1961 年因柏林墙拦腰截断的 37 km「狗头环线」在 1990 年两德统一后开放接管！可分段或整环接管并接入全城轨道网',
        on: { y: 1990, m: 10, title: '两德统一 · S-Bahn 环城线开放接管', desc: '1990 年 10 月 3 日德国重新统一，分裂近三十年的柏林环城城铁（Ringbahn）全面启动复通工程！现在可以在「铁路接管」中分段或整环接管 18 站环线。' },
        lines: [{
          id: 'bl_ringbahn', name: '柏林环城城铁（S-Bahn Ringbahn）', short: '环城线 S41/42', lineName: '环城线 Ringbahn', color: '#a55a2a', speed: 80, rail: ['柏林环城城铁'], open: [1990, 10], bgCut: 0.25, km: 0.50, station: 0.48, size: 'L',
          desc: '环绕柏林内城的 37 km 经典“狗头环线”，串联西十字、格宗德布鲁嫩、东十字、新克尔恩、滕珀尔霍夫与南十字，1990 统一后开放接管。',
          stops: RING_STOPS,
          routes: [{ loop: true, stops: RING_STOPS.map(function (s) { return s.id; }) }],
          history: [[[1877, 11], '柏林环城铁路全环通车。'], [[1961, 8], '柏林墙建成，环线被分割为东西两段。'], [[1990, 10], '两德统一，环线接管与复通工程启动。']],
        }],
        why: '柏林环城线（Ringbahn）1877 年成环，1961 年因柏林墙被切断，1990 年统一后历时十二年于 2002 年重现完整环网。' },
      { use: 'investWindow', level: 'mid', star: true, icon: 'flag', label: '1989 柏林墙倒塌与首都重建潮',
        text: '两德统一与迁都柏林开启十五年首都重建投资窗口，联邦财政资助东西断裂线缝合与中央车站建设',
        on: { y: 1991, m: 6, title: '联邦议院表决迁都柏林 · 交通重建大潮', desc: '柏林墙倒塌与两德统一后，联邦议院投票确认迁都柏林！政府区、波茨坦广场、柏林中央车站与东西断裂线缝合获得巨额联邦资助。' }, years: 15,
        why: '1989 年 11 月柏林墙倒塌，1991 年 6 月德国联邦议院决议联邦政府迁回柏林，启动「蘑菇铁路方案」与欧洲最大城市核心重建工程。' },
      { use: 'foresight', level: 'mid', icon: 'building', label: '波茨坦广场与政府区重建提前布局',
        id: 'bl-potsdamer', at: 'bl_potsdamer', ym: [1998, 10], before: 1995, r: 6, region: 'potsdamer', title: '波茨坦广场新中心盛大落成',
        hit: '曾被柏林墙荒废数十年的死亡无人区蜕变为玻璃摩天广场，早已通车的{st}站让东西柏林在此无缝汇流。',
        miss: '波茨坦广场与索尼中心落成迎客，但周边缺乏高效轨道换乘，东西连接仍显局促。',
        why: '1990 年代波茨坦广场成为欧洲最大建筑工地，1998 年戴姆勒城与 2000 年索尼中心相继开放，重塑统一柏林地理中心。' },
      { use: 'transition', level: 'mid', icon: 'factory', label: '阿德勒斯霍夫（科学城）转型', region: 'adlershof',
        close: { y: 1991, m: 1, title: '东德科学院旧址重组', desc: '两德统一后东南郊阿德勒斯霍夫的原东德科研与广播基地经历体制重组，短期岗位流失。' },
        renew: { y: 1998, m: 9, title: '洪堡大学自然科学院迁入 · 柏林科学城崛起', desc: '洪堡大学理学院与上千家光电、航天科创企业落户阿德勒斯霍夫，打造德国最大科技园区。' },
        replan: [{ year: 1998, region: 'adlershof', plan: 'cbd' }],
        why: '阿德勒斯霍夫在 1990 年代末成功转型德国最大科技与媒体城，成为柏林东南部通往 BER 机场途中的新增长极。' },
      { use: 'megaEvent', level: 'mid', icon: 'stadium', label: '2006 年德国世界杯决赛（奥林匹克球场）',
        text: '2000 年获主办权后拨款增加，柏林中央车站（2006.5）赶在世界杯开幕前惊艳落成，奥林匹克球场迎来全球决赛盛典',
        bid: { y: 2000, m: 7, title: '德国获得 2006 年世界杯主办权', desc: '国际足联确认德国主办 2006 世界杯，柏林奥林匹克球场承办决赛，中央车站与南北铁路隧道建设全面冲刺。' },
        open: [2006, 6],
        foresight: { id: 'bl-wc06', level: 'light', at: 'bl_hbf', ym: [2006, 5], before: 2005, r: 6, region: 'mitte', title: '柏林中央车站落成迎世界杯',
          hit: '欧洲最大立体交叉火车站——柏林中央车站赶在世界杯前惊艳投运，早已联通的{st}站让数万球迷轻松前往球场与市中心。',
          miss: '柏林中央车站赶在世界杯前落成，却缺少东西向地铁换乘接驳，旅客只能挤上临时短线与公交。' },
        why: '2006 年 5 月柏林中央车站启用，次月柏林奥林匹克球场承办 2006 年世界杯决赛。' },
      { use: 'currency', label: '德国马克 → 2002 年欧元', why: '1970 年以德国马克（DEM）开局，2002 年 1 月按 1 EUR = 1.95583 DEM 切换为欧元。' },
      { use: 'crossing', label: '施普雷河、哈韦尔河与运河网', why: '施普雷河、哈韦尔河与兰德维尔运河贯穿柏林，穿河隧道与高架桥需附加水工造价。' },
      { use: 'scenic', label: '大蒂尔加滕公园与格鲁内瓦尔德森林', why: '大蒂尔加滕中央森林公园与西翼格鲁内瓦尔德广袤林区保留为生态保护地。' },
      { use: 'tourism', icon: 'camera', label: '勃兰登堡门、博物馆岛与柏林墙遗址',
        text: '勃兰登堡门、国会大厦穹顶、博物馆岛、东边画廊与查理检查站吸引全球游客，10 月柏林灯光节尤为璀璨',
        why: '统一后的柏林跃升欧洲最受欢迎的文化与历史旅游都市之一。' },
      { use: 'finance', flavor: 'de' },
    ],
    city: '柏林', festivals: ['berlinlights', 'christmas', 'nye'],
    riverName: '施普雷河', hsrYear: 1998,
    roadsAtStart: true,
    stages: [[1980, '冷战双城与既有地网'], [1989, '柏林墙倒塌前夜'], [2002, '统一缝合与欧元时代'], [2015, '科技都会与新空港攻坚']], stageLast: '勃兰登堡单空港时代',
    eras: [
      { id: 'bl-e1', from: 1970, name: '冷战双城与既有地网', tag: '史实',
        summary: '史实：1970 年的柏林被柏林墙一分为二，西柏林围绕选帝侯大街与动物园站发展、东柏林以亚历山大广场（1969 年电视塔落成）为核心并保有庞大有轨电车网；泰格尔新机场 1974 年启用。估算：开局接管 17 站经典 U1/U6 干线，西侧夏洛滕堡与东侧马尔灿大住区同步扩张。',
        grow: { pop: { mitte_core: 0.75, charlottenburg: 1.05, marzahn_hd: 2.2, neukoelln: 1.35, reinickendorf: 1.3, spandau: 1.35, lichtenberg: 1.45, steglitz_zd: 1.25 },
          jobs: { charlottenburg: 1.35, mitte: 1.3, tempelhof_sb: 1.2, lichtenberg: 1.3, spandau: 1.25 } },
        demand: { decayHW: 0.94 },
        corridors: [{ a: 'spandau', b: 'charlottenburg', f: 1.25 }, { a: 'neukoelln', b: 'mitte', f: 1.2 }, { a: 'marzahn_hd', b: 'mitte', f: 1.25 }],
        goals: [{ id: 'bl-g1', type: 'connect', months: 48, reward: 42000, title: '贯通柏林双核心：动物园到亚历山大广场', desc: '超越东西地理阻隔，串起西柏林动物园站、腓特烈大街与东柏林亚历山大广场，奠定统一主轴。', anchors: [sa('动物园站'), sa('腓特烈大街'), sa('亚历山大广场')].filter(Boolean) }] },
      { id: 'bl-e2', from: 1989, name: '推倒柏林墙与首都缝合', tag: '史实',
        summary: '史实：1989 年 11 月 9 日柏林墙倒塌，1990 年 10 月两德统一！封锁 28 年的“幽灵车站”重开，S-Bahn 环城线开放接管；1991 年决定迁都柏林，波茨坦广场、政府区与国会大厦玻璃穹顶相继落成，1998 年阿德勒斯霍夫崛起为柏林科学城。估算：东西向通勤骤增，米特与波茨坦广场就业爆发。',
        grow: { pop: { mitte: 1.5, potsdamer: 2.4, friedrichshain_kb: 1.65, pankow: 1.85, treptow_kp: 1.45, marzahn_hd: 0.85 },
          jobs: { potsdamer: 3.2, mitte_core: 1.8, mitte: 1.75, adlershof: 2.6, charlottenburg: 1.25 } },
        demand: { sh: 1.08, lz: 1.15, decayHW: 1.06 },
        corridors: [{ a: 'pankow', b: 'mitte', f: 1.25 }, { a: 'friedrichshain_kb', b: 'mitte', f: 1.3 }, { a: 'adlershof', b: 'mitte', f: 1.2 }] },
      { id: 'bl-e3', from: 2002, name: '欧元、世界杯与中央车站', tag: '史实',
        summary: '史实：2002 年欧元流通且 S-Bahn 环城线复通成圆；2006 年柏林中央车站落成并承办世界杯决赛；2008 年滕珀尔霍夫机场关闭并完整保留跑道化身为全球独特的市民机场公园；柏林跃升欧洲创意与初创中心。估算：内环普伦茨劳贝格、克罗伊茨贝格与新克尔恩年轻人口涌入。',
        grow: { pop: { pankow: 1.75, friedrichshain_kb: 1.7, neukoelln: 1.6, mitte: 1.5, treptow_kp: 1.45, lichtenberg: 1.4 },
          jobs: { mitte: 1.65, potsdamer: 1.7, adlershof: 2.2, friedrichshain_kb: 1.65, charlottenburg: 1.3 } },
        demand: { lz: 1.16, hub: 1.14, decayHW: 1.08 },
        corridors: [{ a: 'neukoelln', b: 'friedrichshain_kb', f: 1.2 }, { a: 'pankow', b: 'potsdamer', f: 1.25 }],
        goals: [{ id: 'bl-g2', type: 'connect', months: 48, reward: 52000, title: '首都中枢：中央车站直通亚历山大广场', desc: '迎接 2006 世界杯与统一干线客流，连接柏林中央车站、勃兰登堡门、博物馆岛与亚历山大广场。', anchors: [sa('柏林中央车站'), sa('勃兰登堡门'), sa('博物馆岛'), sa('亚历山大广场')].filter(Boolean) }] },
      { id: 'bl-e4', from: 2018, name: '勃兰登堡新空港（BER）与全城加密', tag: '史实',
        summary: '史实：2020 年 10 月柏林勃兰登堡国际机场（BER）历经漫长延期后终于在东南郊正式启航，次月陪伴西柏林半世纪的泰格尔机场（TXL）谢幕，同年 U5 线中央车站—亚历山大广场最后缺口贯通。估算：东南机场与阿德勒斯霍夫走廊迎来爆发式客流。',
        grow: { pop: { pankow: 1.5, lichtenberg: 1.55, treptow_kp: 1.65, schoenefeld: 2.4, spandau: 1.35 },
          jobs: { mitte: 1.45, adlershof: 2.0, schoenefeld: 2.6, friedrichshain_kb: 1.5 } },
        demand: { lz: 1.16, hub: 1.22, decayHW: 1.12 },
        corridors: [{ a: 'schoenefeld', b: 'mitte', f: 1.3 }, { a: 'adlershof', b: 'friedrichshain_kb', f: 1.25 }] },
      { id: 'bl-e5', from: 2027, name: '模拟未来', tag: '模拟',
        summary: '模拟：此后的发展按模型推演，不代表真实历史。估算：大柏林围绕内环加密、科学城与 BER 空港稳定成长。',
        grow: { pop: { pankow: 1.3, treptow_kp: 1.35, schoenefeld: 1.6 }, jobs: { mitte: 1.25, adlershof: 1.5, schoenefeld: 1.5 } },
        demand: { lz: 1.14, hub: 1.16 } },
    ],
    bgViz: {
      ferries: [
        { name: '万湖渡轮（F10 线）', piers: ['万湖码头', '克拉多码头'], river: '哈韦尔河', from: 1970, n: 2, color: '#f5c400', pts: [ll(52.4202, 13.1755), ll(52.4518, 13.1480)] },
      ],
    },
    bg: {
      name: '柏林高架城铁与市郊线', share: [[1970, 0]], speed: [[1970, 62]], wait: [[1970, 12]], maxShare: 0.82, waitCap: 24,
      fares: { rail: nominal([[1970, 0.90], [1995, 1.10], [2020, 1.35]], YEARS) }, lines: BG_LINES,
    },
    briefing: {
      lead: '1970 年的柏林正值冷战前沿，明黄色的地铁（U-Bahn）穿梭在历史高架与地下隧道之间，东城则铺满绵延百公里的有轨电车。你开局接管 17 座经典的 U1 东西高架干线与 U6 南北地下干线车站，从第一天起即可双制式并建 U-Bahn 与有轨电车。1989 年柏林墙倒塌后，你将迎来两德统一、1990 年接管 37 公里环城城铁（S-Bahn Ringbahn）、2002 年欧元切换、2006 年中央车站与世界杯决赛，以及从泰格尔（TXL）、滕珀尔霍夫（THF）向勃兰登堡单空港（BER）的历史大迁徙！',
      modes: [
        ['train', '既有 U-Bahn（U1 · U6 共 17 站）', '动物园—西里西亚门与库尔特·舒马赫广场—滕珀尔霍夫已在运营，在哈勒门交汇换乘。'],
        ['tram', '有轨电车（开局可用）', '低造价地面有轨电车适合加密潘科、利希滕贝格、马尔灿与克佩尼克大住区。'],
        ['rail', 'S-Bahn 高架干线与 1990 环线接管', '东西 Stadtbahn 已在运行，1990 年统一后更可在「铁路接管」中接管完整环城城铁！'],
        ['plane', '三机场演替（TXL · THF · BER）', '滕珀尔霍夫 2008 谢幕，泰格尔 2020 关闭并由东南勃兰登堡国际机场（BER）统一承接！'],
      ],
    },
    airport: null,
    linkRoadYears: true,
    lockEnclaves: true,
    // 柏林三机场跑道：TXL 泰格尔（1970–2020.85）、THF 滕珀尔霍夫（1970–2008.85）、SXF/BER 勃兰登堡（OSM 实测）
    runways: [
      { a: ll(52.5612, 13.2665), b: ll(52.5646, 13.3106), from: 1970, to: 2020.85 },
      { a: ll(52.5582, 13.2718), b: ll(52.5611, 13.3075), from: 1970, to: 2020.85 },
      { a: ll(52.4748, 13.3878), b: ll(52.4744, 13.4184), from: 1970, to: 2008.85 },
      { a: ll(52.4718, 13.3895), b: ll(52.4715, 13.4168), from: 1970, to: 2008.85 },
      { a: ll(52.36671, 13.48092), b: ll(52.37840, 13.53020), from: 1970 },
      { a: ll(52.34543, 13.46843), b: ll(52.35843, 13.52317), from: 2020.8 },
    ],
    // 开局接管 U1 东西经典干线（9 站）与 U6 南北干线（9 站，在哈勒门交汇，共 17 站）
    initialNetwork: {
      year: 1970, note: '既有 U1 东西高架干线（1902）与 U6 南北地下干线核心段（1923—1966）',
      lines: [
        { name: 'U1 线（动物园—西里西亚门）', color: '#55a822', type: 'underground', year: 1902, stations: [
          stInit('动物园站', 52.5070, 13.3327, 'L', 1902),
          stInit('维滕贝格广场', 52.5019, 13.3430, 'L', 1902),
          stInit('诺伦多夫广场', 52.4996, 13.3537, 'M', 1902),
          stInit('比洛街', 52.4976, 13.3632, 'S', 1902),
          stInit('三角轨道站', 52.4995, 13.3740, 'M', 1912),
          stInit('默克恩桥', 52.4987, 13.3831, 'M', 1902),
          stInit('哈勒门', 52.4978, 13.3907, 'L', 1902),
          stInit('科特布斯门', 52.4990, 13.4183, 'M', 1902),
          stInit('西里西亚门', 52.5008, 13.4415, 'M', 1902),
        ] },
        { name: 'U6 线（舒马赫广场—滕珀尔霍夫）', color: '#8c6dab', type: 'underground', year: 1923, stations: [
          stInit('库尔特·舒马赫广场', 52.5632, 13.3271, 'M', 1956),
          stInit('利奥波德广场', 52.5464, 13.3592, 'M', 1923),
          stInit('韦丁', 52.5428, 13.3670, 'M', 1923),
          stInit('腓特烈大街', 52.5205, 13.3868, 'L', 1923),
          stInit('科赫大街（查理检查站）', 52.5060, 13.3906, 'M', 1923),
          stInit('哈勒门', 52.4978, 13.3907, 'L', 1923),
          stInit('梅林坝', 52.4941, 13.3886, 'M', 1924),
          stInit('空运广场（滕珀尔霍夫）', 52.4861, 13.3860, 'M', 1926),
          stInit('滕珀尔霍夫', 52.4710, 13.3845, 'M', 1929),
        ] },
      ],
    },
    regions: [
      { id: 'txl_air', name: '泰格尔机场（TXL）', poly: TXL_AIR, open: null, hub: true, empty: true, lockNote: '1970—2020 年西柏林与柏林主力机场，2020 年 11 月关闭', note: '1974 年启用标志性六边形环楼，2020 年 11 月停航；范围内可地下设站' },
      { id: 'thf_air', name: '滕珀尔霍夫机场 / 机场公园', poly: THF_AIR, open: null, hub: true, empty: true, lockNote: '2008 年关闭后永久保留为开阔市民机场公园', note: '柏林空运历史机场，2008 年关闭后完整保留跑道成为市民大公园（史实）' },
      { id: 'ber_air', name: '舍讷费尔德 / 勃兰登堡机场（BER）', poly: BER_AIR, open: null, hub: true, empty: true, lockNote: '国际机场用地不开发，可地下设站直抵航站楼', note: '早期为东柏林舍讷费尔德机场（SXF），2020 年 10 月扩建为统一的柏林勃兰登堡国际机场（BER）' },
      { id: 'tiergarten', name: '大蒂尔加滕公园', poly: TIERGARTEN, scenic: true, relief: 0, open: null, note: '勃兰登堡门西侧的柏林中央大森林公园：地面不能开发' },
      { id: 'grunewald', name: '格鲁内瓦尔德森林', poly: GRUNEWALD, scenic: true, relief: 1, open: null, note: '西柏林哈韦尔河畔广袤森林保护区：地面不能开发' },
      { id: 'mitte_core', name: '博物馆岛与菩提树下历史核心', poly: MITTE_CORE, open: 1970, plan: 'cbd', note: '勃兰登堡门、菩提树下大街、博物馆岛、电视塔与亚历山大广场核心（史实）' },
      { id: 'potsdamer', name: '波茨坦广场新中心', poly: POTSDAMER, open: 1991, plan: 'cbd', note: '柏林墙倒塌后欧洲最大都市重建区，1998 年落成摩天广场与索尼中心（史实）' },
      { id: 'adlershof', name: '阿德勒斯霍夫（柏林科学城）', poly: ADLERSHOF, open: 1975, plan: 'ind', note: '1998 年起转型为洪堡大学理学院与德国最大科技媒体园（史实）' },
      // 按柏林 12 个行政区（OSM admin_level 9 -> 存储为 lv6 district）划分
      { id: 'mitte', name: '米特区（政府区·中央车站·韦丁）', district: ['米特区'], open: 1970, plan: 'cbd', note: '柏林中央车站、联邦政府区、莫阿比特与韦丁（史实）' },
      { id: 'charlottenburg', name: '夏洛滕堡-维尔默斯多夫（西城中心）', district: ['夏洛滕堡-维尔默斯多夫'], open: 1970, plan: 'cbd', note: '选帝侯大街、动物园站、夏洛滕堡宫、会展中心与奥林匹克体育场（史实）' },
      { id: 'friedrichshain_kb', name: '腓特烈斯海因-克罗伊茨贝格', district: ['腓特烈斯海因-克罗伊茨贝格'], open: 1970, plan: 'oldmix', note: '柏林东站、东边画廊、华沙大街、科特布斯门与高密度潮流街区（史实）' },
      { id: 'tempelhof_sb', name: '滕珀尔霍夫-舍讷贝格', district: ['滕珀尔霍夫-舍讷贝格'], open: 1970, plan: 'mix', note: '舍讷贝格市政厅、南十字高铁枢纽与老马林多夫居住带（史实）' },
      { id: 'neukoelln', name: '新克尔恩区', district: ['新克尔恩'], open: 1970, plan: 'mix', note: '赫尔曼广场、新克尔恩至鲁道东南居住走廊（史实）' },
      { id: 'pankow', name: '潘科区（普伦茨劳贝格）', district: ['潘科'], open: 1970, plan: 'mix', note: '柏林人口最多的行政区，涵盖普伦茨劳贝格、舍恩豪泽大道与潘科（史实）' },
      { id: 'lichtenberg', name: '利希滕贝格区', district: ['利希滕贝格'], open: 1970, plan: 'resind', note: '东柏林重要铁路门户、动物世界与密集预制板住宅区（史实）' },
      { id: 'marzahn_hd', name: '马尔灿-黑勒斯多夫', district: ['马尔灿-黑勒斯多夫'], open: 1977, plan: 'res', note: '1970—1980 年代大规模新建的东翼大住区与赫诺走廊（史实）' },
      { id: 'treptow_kp', name: '特雷普托-克佩尼克', district: ['特雷普托-克佩尼克'], open: 1972, plan: 'mix', note: '特雷普托公园、舍讷韦德工业带与米格尔湖畔水乡克佩尼克（史实）' },
      { id: 'steglitz_zd', name: '施泰格利茨-采伦多夫', district: ['施泰格利茨-采伦多夫'], open: 1970, plan: 'res', note: '城堡大街商业区、柏林自由大学（达勒姆）与万湖别墅区（史实）' },
      { id: 'spandau', name: '斯潘道区', district: ['斯潘道'], open: 1972, plan: 'mix', note: '哈韦尔河西岸老城、西门子城工业区与斯潘道高速铁路枢纽（史实）' },
      { id: 'reinickendorf', name: '赖尼肯多夫区', district: ['赖尼肯多夫区'], open: 1972, plan: 'res', note: '老泰格尔湖畔、维特瑙与泰格尔机场北翼住区（史实）' },
      { id: 'schoenefeld', name: '舍讷费尔德与南翼卫星镇', streets: ['舍讷费尔德', '特尔托', '施塔恩斯多夫', '克莱因马赫诺'], open: 1990, plan: 'resind', note: '环绕勃兰登堡国际机场与南缘的勃兰登堡州卫星镇（史实）' },
    ],
    defaultRegion: { id: 'outer', name: '勃兰登堡外围卫星镇', open: 1995, plan: 'res', sim: true },
    plans: CM.DATA.plans,
    // 1970 年人口与就业中心（估算，地图范围约 335 万人）
    centers: [
      at(52.5070, 13.3327, { pop: 28000, jobs: 112000, r: 1.2 }),  // 动物园·选帝侯大街（西柏林中心）
      at(52.5219, 13.4132, { pop: 32000, jobs: 108000, r: 1.2 }),  // 亚历山大广场·米特（东柏林中心）
      at(52.5205, 13.3868, { pop: 24000, jobs: 74000, r: 1.0 }),   // 腓特烈大街·菩提树下
      at(52.5096, 13.3761, { pop: 18000, jobs: 48000, r: 1.0 }),   // 波茨坦广场
      at(52.4990, 13.4183, { pop: 36000, jobs: 48000, r: 1.2 }),   // 克罗伊茨贝格·科特布斯门
      at(52.5150, 13.4550, { pop: 34000, jobs: 52000, r: 1.3 }),   // 腓特烈斯海因·东十字
      at(52.5486, 13.3895, { pop: 34000, jobs: 44000, r: 1.3 }),   // 格宗德布鲁嫩·韦丁
      at(52.5493, 13.4136, { pop: 38000, jobs: 46000, r: 1.4 }),   // 普伦茨劳贝格·潘科
      at(52.4810, 13.4350, { pop: 36000, jobs: 44000, r: 1.3 }),   // 新克尔恩·赫尔曼广场
      at(52.4754, 13.3653, { pop: 30000, jobs: 48000, r: 1.3 }),   // 舍讷贝格·南十字
      at(52.4565, 13.3210, { pop: 28000, jobs: 42000, r: 1.4 }),   // 施泰格利茨·柏林自由大学
      at(52.5365, 13.2000, { pop: 26000, jobs: 48000, r: 1.4 }),   // 斯潘道·西门子城
      at(52.5750, 13.3180, { pop: 24000, jobs: 34000, r: 1.4 }),   // 赖尼肯多夫·泰格尔
      at(52.5105, 13.4960, { pop: 32000, jobs: 46000, r: 1.4 }),   // 利希滕贝格
      at(52.5430, 13.5410, { pop: 26000, jobs: 28000, r: 1.5 }),   // 马尔灿·黑勒斯多夫
      at(52.4350, 13.5400, { pop: 20000, jobs: 38000, r: 1.4 }),   // 阿德勒斯霍夫·克佩尼克
    ],
    rural: { pop: 190, jobs: 55 },
    roadYears: { 'A 100': 1970, 'A 111': 1982, 'A 113': 2008, 'A 115': 1970 },
    bridgeYears: {}, bridgeDefaultYear: 1970,
    railYears: { '柏林南北长途隧道': 2006 },
    simRoads: [],
    landmarks: [
      Object.assign(at(52.5163, 13.3777), { id: 'bl_brandenburg', name: '勃兰登堡门', w: 96, d: 42, year: 1791, kind: 'palace', h: 26 }),
      Object.assign(at(52.5186, 13.3762), { id: 'bl_reichstag', name: '德国国会大厦（玻璃穹顶）', w: 145, d: 100, year: 1894, kind: 'palace', h: 47 }),
      Object.assign(at(52.5208, 13.4094), { id: 'bl_tvtower', name: '柏林电视塔（亚历山大广场）', w: 58, d: 58, year: 1969, kind: 'tower', h: 368 }),
      Object.assign(at(52.5192, 13.4011), { id: 'bl_museum_island', name: '柏林博物馆岛与柏林大教堂', w: 260, d: 160, year: 1905, kind: 'church', h: 98 }),
      Object.assign(at(52.5250, 13.3694), { id: 'bl_hbf', name: '柏林中央车站（Hauptbahnhof）', w: 320, d: 160, year: 2006, kind: 'hall', h: 46 }),
      Object.assign(at(52.5096, 13.3761), { id: 'bl_potsdamer', name: '波茨坦广场与索尼中心', w: 220, d: 180, year: 1998, kind: 'skyscraper', h: 103 }),
      Object.assign(at(52.5048, 13.3350), { id: 'bl_gedaechtnis', name: '威廉皇帝纪念教堂（选帝侯大街）', w: 80, d: 80, year: 1895, kind: 'church', h: 71 }),
      Object.assign(at(52.5210, 13.2957), { id: 'bl_charlottenburg', name: '夏洛滕堡宫', w: 260, d: 120, year: 1699, kind: 'palace' }),
      Object.assign(at(52.5147, 13.2395), { id: 'bl_olympia', name: '柏林奥林匹克体育场', w: 310, d: 240, year: 1936, kind: 'stadium' }),
      Object.assign(at(52.5038, 13.2740), { id: 'bl_messe', name: '柏林国际会展中心与广播塔', w: 340, d: 240, year: 1970, kind: 'expo', h: 147 }),
      Object.assign(at(52.5050, 13.4397), { id: 'bl_eastside', name: '柏林墙东边画廊', w: 260, d: 45, year: 1990, kind: 'garden' }),
      Object.assign(at(52.5180, 13.3933), { id: 'bl_humboldt', name: '柏林洪堡大学', w: 220, d: 160, year: 1810, kind: 'campus' }),
      Object.assign(at(52.4530, 13.2905), { id: 'bl_fu', name: '柏林自由大学（达勒姆）', w: 280, d: 210, year: 1948, kind: 'campus' }),
      Object.assign(at(52.5125, 13.3269), { id: 'bl_tu', name: '柏林工业大学', w: 260, d: 190, year: 1879, kind: 'campus' }),
    ],
    facilities: [
      // 三大历史/现代机场演替（TXL、THF、SXF->BER）
      { id: 'bl_txl', n: '柏林泰格尔机场（TXL）', t: 'air', at: ll(52.5534, 13.2905), rw: [ll(52.5612, 13.2665), ll(52.5646, 13.3106)], y0: 1970, y1: 2020.85,
        pax: [[1970, 1.4], [1980, 2.4], [1995, 4.5], [2010, 7.6], [2019, 11.2], [2020.3, 3.0]], note: '1974 年启用经典六边形环楼，2020 年 11 月正式关闭。' },
      { id: 'bl_thf', n: '柏林滕珀尔霍夫机场（THF）', t: 'air', at: ll(52.4820, 13.3905), rw: [ll(52.4748, 13.3878), ll(52.4744, 13.4184)], y0: 1970, y1: 2008.85,
        pax: [[1970, 2.2], [1975, 0.7], [1995, 0.5], [2007, 0.3]], note: '柏林空运历史中心机场，2008 年 10 月停航并保留为市民机场公园。' },
      { id: 'bl_ber', n: '柏林勃兰登堡国际机场（SXF → BER）', t: 'air', at: ll(52.3644, 13.5106), rw: [ll(52.36671, 13.48092), ll(52.37840, 13.53020)], y0: 1970,
        pax: [[1970, 0.8], [1988, 1.5], [2005, 2.6], [2019, 5.2], [2020.9, 9.5], [2025, 12.8], [2040, 16.0]], note: '原东柏林舍讷费尔德机场，2020 年 10 月扩建为统一的 BER 单枢纽国际机场。' },
      // 铁路总站群（蘑菇铁路方案）
      { id: 'bl_hbf_r', n: '柏林中央车站（Hauptbahnhof）', t: 'rail', lm: 'bl_hbf', y0: [2006, 5], pax: [[2006.4, 9.5], [2015, 12.5], [2025, 14.0]] },
      { id: 'bl_zoo_r', n: '动物园火车站', t: 'rail', at: rlAt('动物园站', 52.5073, 13.3324), pax: [[1970, 6.2], [1995, 7.2], [2006.5, 3.8], [2025, 4.2]] },
      { id: 'bl_ost_r', n: '柏林东站（Ostbahnhof）', t: 'rail', at: rlAt('柏林东站', 52.5106, 13.4345), pax: [[1970, 5.4], [1995, 6.2], [2015, 5.6], [2025, 5.8]] },
      { id: 'bl_sued_r', n: '南十字高铁站（Südkreuz）', t: 'rail', at: rlAt('南十字站', 52.4754, 13.3653), y0: [2006, 5], pax: [[2006.4, 4.2], [2025, 6.4]] },
      { id: 'bl_gesund_r', n: '格宗德布鲁嫩枢纽站', t: 'rail', at: rlAt('格宗德布鲁嫩', 52.5486, 13.3895), y0: 2001, pax: [[2001, 3.5], [2025, 5.4]] },
      { id: 'bl_spandau_r', n: '斯潘道高铁站', t: 'rail', at: rlAt('斯潘道', 52.5348, 13.1975), y0: 1998, pax: [[1998, 2.8], [2025, 4.2]] },
      // 商圈、商务区、场馆、景点、高校与医院
      { id: 'bl_kudamm', n: '选帝侯大街与西城商圈', t: 'shop', at: stAt('选帝侯大街', 52.5042, 13.3328), tour: true, w: 0.068 },
      { id: 'bl_alex', n: '亚历山大广场与电视塔商圈', t: 'cbd', lm: 'bl_tvtower', tour: true, w: [[1970, 0.068], [2010, 0.082]] },
      { id: 'bl_pots_cbd', n: '波茨坦广场与政府商务区', t: 'cbd', lm: 'bl_potsdamer', y0: 1998, w: [[1998, 0.044], [2015, 0.078]] },
      { id: 'bl_friedrich_s', n: '腓特烈大街与菩提树下', t: 'shop', at: stAt('腓特烈大街', 52.5205, 13.3868), tour: true, w: 0.056 },
      { id: 'bl_brand_f', n: '勃兰登堡门与国会大厦', t: 'scenic', lm: 'bl_brandenburg', tour: true, w: 0.062 },
      { id: 'bl_mus_f', n: '柏林博物馆岛', t: 'scenic', lm: 'bl_museum_island', tour: true, w: 0.054 },
      { id: 'bl_east_f', n: '东边画廊与华沙大街文创区', t: 'scenic', lm: 'bl_eastside', y0: 1990, tour: true, w: 0.044 },
      { id: 'bl_charl_f', n: '夏洛滕堡宫', t: 'scenic', lm: 'bl_charlottenburg', tour: true, w: 0.032 },
      { id: 'bl_olympia_f', n: '柏林奥林匹克体育场', t: 'stadium', lm: 'bl_olympia', w: 0.040 },
      { id: 'bl_messe_f', n: '柏林国际会展中心（Messe）', t: 'venue', lm: 'bl_messe', w: 0.042 },
      { id: 'bl_adler_cbd', n: '阿德勒斯霍夫柏林科学城', t: 'cbd', at: stAt('阿德勒斯霍夫', 52.4347, 13.5413), y0: 1998, w: [[1998, 0.024], [2020, 0.058]] },
      { id: 'bl_hu_f', n: '柏林洪堡大学', t: 'uni', lm: 'bl_humboldt', w: 0.052 },
      { id: 'bl_fu_f', n: '柏林自由大学', t: 'uni', lm: 'bl_fu', w: 0.048 },
      { id: 'bl_tu_f', n: '柏林工业大学', t: 'uni', lm: 'bl_tu', w: 0.046 },
      { id: 'bl_charite', n: '夏里特医学院总院（Charité）', t: 'hosp', at: ll(52.5256, 13.3777), w: 0.062 },
    ],
    districtLabels: [],
    tourism: [[1970, 0.7], [1985, 0.9], [1990, 1.45], [2000, 1.75], [2006.5, 2.25], [2019, 2.6], [2020.3, 0.75], [2025, 2.5], [2040, 2.75]],
    events: [
      { y: 1970, m: 1, tag: '史实', title: '1970 年的分裂柏林', desc: '你接管了 17 座既有 U1/U6 车站，并可从第一天起双制式并建 U-Bahn 与有轨电车；整座城市的冷战缝合与首都复兴正待启程。' },
      { y: 1974, m: 11, tag: '史实', title: '泰格尔机场（TXL）六边形航站楼启用', desc: '独创“下车即登机口”的六边形环楼投入运营，泰格尔取代滕珀尔霍夫成为西柏林主力机场。' },
      { y: 1984, m: 10, tag: '史实', title: 'U7 线延伸斯潘道市政厅（史实背景）', desc: '全长逾 30 公里的全地下长线连起斯潘道、夏洛滕堡与新克尔恩；本局新线由你自主规划。' },
      { y: 1989, m: 11, tag: '史实', title: '柏林墙倒塌！', desc: '1989 年 11 月 9 日晚，矗立 28 年的柏林墙轰然倒塌，封锁多年的东西“幽灵车站”相继重开，两城民众涌向勃兰登堡门相拥欢呼！', fx: { demand: { lz: 1.35, sh: 1.25, months: 4, fade: 2 }, sat: { v: 3, months: 6 } } },
      { y: 1998, m: 10, tag: '史实', title: '波茨坦广场落成 · 阿德勒斯霍夫科学城崛起', desc: '欧洲最大重建工程波茨坦广场揭幕，东南郊阿德勒斯霍夫同期变身柏林科学城。', fx: { grow: { region: ['potsdamer', 'adlershof'], jobs: 2.0, years: 8 } } },
      { y: 2002, m: 1, tag: '史实', title: '欧元现钞流通 · 环城线成圆', desc: '1 欧元 = 1.95583 德国马克正式切换，账目自动以欧元（€）显示。' },
      { y: 2006, m: 6, tag: '史实', title: '柏林中央车站投运与 2006 世界杯决赛', desc: '欧洲最大立体交叉火车站与南十字站赶在世界杯前投运，奥林匹克球场迎来激动人心的世界杯决赛！', fx: { demand: { lz: 1.28, hub: 1.25, months: 2, fade: 1 }, sat: { v: 2, months: 6 } } },
      { y: 2008, m: 10, tag: '史实', title: '滕珀尔霍夫机场关闭 · 蜕变市民大公园', desc: '传奇的柏林空运中心机场正式停航，市民公投将其完整保留为世界独一无二的跑道市民公园。' },
      { y: 2020, m: 3, tag: '史实', title: '新冠肺炎疫情', desc: '欧洲封控使航空与旅游短期骤降，随后稳步复苏。', fx: { demand: { hw: 0.7, lz: 0.55, hub: 0.35, months: 4, fade: 1 } } },
      { y: 2020, m: 10, tag: '史实', title: '勃兰登堡机场（BER）启用 · 泰格尔谢幕', desc: '柏林终于告别三机场割据！东南郊 BER 国际机场 T1 正式启航，泰格尔机场（TXL）于 11 月告别蓝天。', task: { id: 'bl-e1', type: 'facShare', fac: 'bl_ber', target: 0.24, months: 48, rewardMonths: 1, title: '单空港门户：直抵 BER 机场', desc: '全城航班齐聚东南勃兰登堡国际机场，让进出 BER 机场的旅客中有 24% 乘坐你的轨道交通。' } },
      { y: 2027, m: 1, tag: '模拟', title: '进入模拟发展阶段', desc: '此后人口、道路与片区变化按模拟规则推演，不代表真实历史。' },
    ],
    histTasks: [
      { id: 'bl1', appear: [1970, 6], deadline: [1979, 12], type: 'connect', reward: 46000, title: '贯通历史中轴：动物园到亚历山大广场', desc: '连接西城商业中心与米特历史心脏。串联动物园站、波茨坦广场、腓特烈大街与亚历山大广场。', anchors: [sa('动物园站'), sa('波茨坦广场'), sa('腓特烈大街'), sa('亚历山大广场')] },
      { id: 'bl2', appear: [1972, 1], deadline: [1982, 12], type: 'connect', reward: 48000, title: '西进夏洛滕堡与奥林匹克球场', desc: '把选帝侯大街、夏洛滕堡、西十字与奥林匹克体育场连成西翼大走廊。连接动物园站、夏洛滕堡、西十字站与奥林匹克体育场。', anchors: [sa('动物园站'), sa('夏洛滕堡'), sa('西十字站'), sa('奥林匹克体育场')] },
      { id: 'bl3', appear: [1975, 1], deadline: [1985, 12], type: 'connect', reward: 50000, title: '深穿西门子城直抵斯潘道', desc: '跨过哈韦尔河把西北工业重镇斯潘道纳入地网。连接夏洛滕堡、荣弗恩海德、西门子坝与斯潘道市政厅。', anchors: [sa('夏洛滕堡'), sa('荣弗恩海德'), sa('西门子坝'), sa('斯潘道市政厅')] },
      { id: 'bl4', appear: [1977, 1], deadline: [1987, 12], type: 'connect', reward: 48000, title: '东翼干线：亚历山大广场到利希滕贝格', desc: '沿法兰克福大道把亚历山大广场、法兰克福门、法兰克福大道与利希滕贝格大住区连成一线。', anchors: [sa('亚历山大广场'), sa('法兰克福门'), sa('法兰克福大道'), sa('利希滕贝格')] },
      { id: 'bl5', appear: [1979, 1], deadline: [1989, 12], type: 'connect', reward: 48000, title: '西南大学城：维滕贝格到施泰格利茨与自由大学', desc: '从选帝侯大街南下服务施泰格利茨商业中心与柏林自由大学。连接维滕贝格广场、费尔贝林广场、施泰格利茨市政厅与柏林自由大学。', anchors: [sa('维滕贝格广场'), sa('费尔贝林广场'), sa('施泰格利茨市政厅'), sa('柏林自由大学')] },
      { id: 'bl6', appear: [1982, 1], deadline: [1993, 12], type: 'connect', reward: 46000, title: '东南大走廊：哈勒门到新克尔恩与鲁道', desc: '打通克罗伊茨贝格到新克尔恩东南翼的高密度通勤干线。连接哈勒门、赫尔曼广场、新克尔恩与鲁道。', anchors: [sa('哈勒门'), sa('赫尔曼广场'), sa('新克尔恩'), sa('鲁道')] },
      { id: 'bl7', appear: [1986, 1], deadline: [1998, 12], type: 'coverage', target: 0.34, reward: 56000, title: '覆盖柏林逾三成人口', desc: '步行 15 分钟可达 U-Bahn、电车或已接管 S-Bahn 车站的人口不低于全图人口的 34%。' },
      { id: 'bl8', appear: [1990, 11], deadline: [2002, 12], type: 'connect', reward: 54000, title: '统一北翼：亚历山大广场到潘科与格宗德布鲁嫩', desc: '柏林墙倒塌后全面打通北城。连接亚历山大广场、舍恩豪泽大道、潘科与格宗德布鲁嫩。', anchors: [sa('亚历山大广场'), sa('舍恩豪泽大道'), sa('潘科'), sa('格宗德布鲁嫩')] },
      { id: 'bl9', appear: [1994, 1], deadline: [2006, 6], type: 'connect', reward: 56000, title: '迎接 2006 世界杯：中央车站贯通核心', desc: '打通「总理线」与菩提树下缺口，把柏林中央车站、勃兰登堡门、博物馆岛与亚历山大广场连成一线。', anchors: [sa('柏林中央车站'), sa('勃兰登堡门'), sa('博物馆岛'), sa('亚历山大广场')] },
      { id: 'bl10', appear: [2002, 1], deadline: [2015, 12], type: 'connect', reward: 52000, title: '东十字、科学城与东南水乡', desc: '串联柏林东站、东十字站、舍讷韦德与阿德勒斯霍夫科学城，服务柏林增长最快的科创走廊。', anchors: [sa('柏林东站'), sa('东十字站'), sa('舍讷韦德'), sa('阿德勒斯霍夫')] },
      { id: 'bl11', appear: [2012, 1], deadline: [2024, 12], type: 'connect', reward: 60000, title: '直抵勃兰登堡国际机场（BER）', desc: '迎接泰格尔退场与单空港时代，把阿德勒斯霍夫、舍讷费尔德与柏林勃兰登堡机场接进主城线网。', anchors: [sa('东十字站'), sa('阿德勒斯霍夫'), sa('舍讷费尔德'), sa('柏林勃兰登堡机场')] },
    ].map(function (t) { if (t.anchors) t.anchors = t.anchors.filter(Boolean); return t; }),
    dynTasks: [
      { id: 'bld1', from: [1976, 1], to: [2014, 12], type: 'connect', months: 36, reward: 38000, title: '遗憾补完：地铁直抵泰格尔机场', desc: '历史上西柏林一直未把地铁修进泰格尔机场。从库尔特·舒马赫广场或荣弗恩海德延伸轨道直抵泰格尔机场与老泰格尔！', anchors: [sa('库尔特·舒马赫广场'), anchor('泰格尔机场', 52.5534, 13.2905, 4), sa('老泰格尔')] },
      { id: 'bld2', from: [1985, 1], to: [2020, 12], type: 'connect', months: 36, reward: 38000, title: '东翼大住区：利希滕贝格到马尔灿与赫诺', desc: '用地铁或电车加密东柏林大型住区。连接利希滕贝格、动物世界、马尔灿与赫诺。', anchors: [sa('利希滕贝格'), sa('动物世界'), sa('马尔灿'), sa('赫诺')] },
      { id: 'bld3', from: [2000, 1], to: [2025, 12], type: 'connect', months: 36, reward: 40000, title: '西南高铁接驳：南十字站到波茨坦广场', desc: '让从南十字高铁站下车的旅客直抵波茨坦广场与柏林中央车站。', anchors: [sa('南十字站'), sa('波茨坦广场'), sa('柏林中央车站')] },
    ].map(function (t) { t.anchors = t.anchors.filter(Boolean); return t; }),
    taskNote: '历史主题任务参考柏林 1970 年起的发展脉络（东西贯通、斯潘道与新克尔恩、1989 柏林墙倒塌与环城线接管、2006 中央车站与世界杯、阿德勒斯霍夫科学城与 2020 BER 机场），不要求复刻真实线位。',
    scenarios: [
      { id: 'bl-sc1', theme: '柏林：狗头环线', title: '重现完整环城轨道大环', type: 'loop', from: [1990, 10], to: [2015, 12], months: 72, rewardMonths: 3,
        desc: '柏林墙倒塌后，重现完整环城环线是统一柏林的象征。用自建环线或接管 S-Bahn Ringbahn 围住勃兰登堡门与米特核心，建成至少 30 km 的环线并衔接三条放射线、形成六座换乘枢纽。',
        tips: ['1990 年 10 月起可直接在「铁路接管」中接管既有 18 站 S-Bahn Ringbahn', '把东西南北既有 U1/U6 及新建干线与环线在西十字、格宗德布鲁嫩、东十字、南十字形成强换乘', '环线以内叠加有轨电车（tram）进一步分流中心客流'] },
      { id: 'bl-sc2', theme: '柏林：东西缝合', title: '重塑米特与波茨坦广场高密轨网', type: 'regionCov', from: [1990, 1], to: [2026, 12], months: 66, rewardMonths: 3,
        regions: ['mitte_core', 'potsdamer'], areaName: '博物馆岛、菩提树下与波茨坦广场', target: 0.75,
        desc: '柏林墙曾把市中心割裂成无人荒地。在保护博物馆岛与勃兰登堡门的前提下，结合地下 U-Bahn 与现代有轨电车，让历史与政府核心区 75% 以上居民步行可达车站。',
        tips: ['善用地下干线贯通中央车站—勃兰登堡门—博物馆岛—亚历山大广场中轴', '用低造价有轨电车（tram 制式）自亚历山大广场延伸至政府区与中央车站', '波茨坦广场与腓特烈大街打造成南北与东西换乘大站'] },
    ],
    dataNote: [
      ['真实地理', 'hist', '施普雷河与哈韦尔河湖群、道路、柏林 12 个行政区界与 340 座真实 U-Bahn / S-Bahn / 铁路站名来自 OpenStreetMap（© OpenStreetMap 贡献者，ODbL 1.0），按 250 m 网格投影并转为简体中文。'],
      ['史实参考', 'hist', '1970 既有 U1/U6 核心段（17 站）、1974 泰格尔六边形航站楼、1989 柏林墙倒塌与 1990 统一环城线复通、1998 波茨坦广场与阿德勒斯霍夫、2002 欧元切换（1.95583:1）、2006 中央车站与世界杯决赛、2008 滕珀尔霍夫关闭、2020 BER 启用。'],
      ['估算', 'est', '1970 年人口与就业分布、增长曲线、德国 CPI 曲线、三机场与铁路总站客流、造价、拨款、票价与马克/欧元经营参数。'],
      ['模拟', 'sim', '2026 年之后的发展、居民出行选择、道路拥堵、客流与财政结果。除开局既有 U1/U6 与主动接管的环城线外，历史新线不会自动出现。'],
      ['', '', '本图为非商业社区改版地图，模拟结果不得作为真实柏林交通规划预测。'],
    ],
    // 线路配色参考柏林 U-Bahn U1–U9 与 S-Bahn 环线
    lineColorsNice: ['#55a822', '#da421e', '#007a5b', '#f0d722', '#7e5330', '#8c6dab', '#528dba', '#224f86', '#f3791d', '#a55a2a'],
  };

  data.places = (G.places || []).map(function (p) { return [p[0], p[1], p[2], p[3]]; });
  for (const lm of data.landmarks) lm.real = true;

  const KM_YEAR = [[1970, 5.5], [1980, 5.8], [1989, 5.5], [1991, 9.2], [2002, 7.8], [2008, 6.4], [2016, 7.2], [2025, 7.0], [2050, 7.0]];
  const grantBase = YEARS.map(function (y) { return [y, +(U.interp(KM_YEAR, y) / 12 * 4800 * level(y, COST_PREM)).toPrecision(4)]; });

  (CM.MAP_LIST = CM.MAP_LIST || []).push({
    id: 'bl', name: '柏林', title: '柏林 · 1970', sub: '真实地理 · 1970 年起 · 马克 / 欧元 · U-Bahn、电车与环线接管 · 社区扩展',
    desc: '从 1970 年冷战分裂中的柏林开始：接管 17 座既有 U1/U6 车站，协同有轨电车运营；见证 1989 柏林墙倒塌，1990 统一后接管 18 站环城城铁（Ringbahn），历经 2002 欧元切换、2006 中央车站与世界杯决赛，以及 TXL/THF 向 BER 单空港的历史迁徙。',
    facts: [['范围', '36 km × 32 km'], ['起始', '1970 年'], ['人口', '约 335 万'], ['货币', '德国马克 → 欧元'], ['既有地铁', 'U1 / U6 共 17 站'], ['制式', '地铁 + 有轨电车']],
    modes: ['challenge', 'free'], kind: 'real', mapVersion: 1,
    region: '德国', tagline: '推倒柏林墙，重连环城城铁与三机场演替', difficulty: 3, tags: ['已有地铁', '铁路接管', '地铁与电车', '货币改革', '社区扩展'],
    intro: '1970 年的柏林被柏林墙切为东西两城，选帝侯大街与亚历山大广场各自繁华。你开局接管传奇的 U1 高架线与 U6 地下线核心段（共 17 站），并可从第一天起双制式运营明黄色 U-Bahn 与东城百年有轨电车。1989 年柏林墙轰然倒塌后，全城迎来世纪缝合：1990 年两德统一解锁接管 37 公里 S-Bahn 环城城铁（Ringbahn），1998 年波茨坦广场与科学城崛起，2002 年德国马克平稳切换为欧元，2006 年柏林中央车站迎战世界杯决赛，最终见证滕珀尔霍夫与泰格尔谢幕、勃兰登堡单空港（BER）启航。',
    features: [
      ['train', '既有 U1/U6（17 站）+ 1990 环城线接管', '开局运营两线 17 站，1990 两德统一后可分段或整环接管 18 站 S-Bahn Ringbahn'],
      ['tram', '明黄 U-Bahn + 柏林百年有轨电车', '支持地下、地面与高架有轨电车（tram 制式），低造价串联东城与内环街区'],
      ['coin', '德国马克 → 2002 欧元切换', '1970 以德国马克（DEM）记账，2002 年按 1 EUR = 1.95583 DEM 自动切为欧元'],
      ['plane', '三机场历史演替（TXL · THF · BER）', '滕珀尔霍夫 2008 变公园，泰格尔六边形环楼 2020 谢幕，统一汇入东南 BER 国际机场'],
    ],
    highlights: [[1970, '接管 U1 / U6 共 17 站'], [1974, '泰格尔六边形航站楼'], [1989, '柏林墙倒塌'], [1990, '两德统一 · S-Bahn 环线接管'], [1998, '波茨坦广场与科学城'], [2002, '欧元流通'], [2006, '柏林中央车站 · 世界杯决赛'], [2020, 'BER 启用 · TXL 关闭']],
    geo: G, data: data,
    cfg: {
      W: 144, H: 128, ZONE: 4, START: { y: 1970, m: 1, d: 1, minute: 360 },
      systems: {
        list: ['metro', 'tram'], def: 'metro',
        metro: { name: '地铁（U-Bahn）', short: '地铁', tip: '明黄色柏林 U-Bahn 大运量地铁：地下与经典高架结合，承担全城骨干运输' },
        tram: { name: '有轨电车（Tram）', short: '电车', tip: '东柏林与 MetroTram 主干有轨电车：沿街拆迁极低、造价便宜，可走地面与高架，适合东城与内环加密', from: 1970, types: ['surface', 'elevated'], carsBySize: { S: 1, M: 2, L: 2, XL: 2 }, carCap: 230, vmaxK: 0.72, dwell: 20, maxKmh: 70, track: { surface: 0.34, elevated: 0.56 }, station: { surface: 0.28, elevated: 0.44 }, stationOps: 0.36, street: 0.03, stopFoot: 0.1, level: true, minRK: 0.25 },
      },
      workWeek: { sat: [[1970, 0.25], [1990, 0.15], [2015, 0.12]], school: [[1970, 0.3], [1992, 0]] },
      growth: Object.assign({}, CM.CFG.growth, {
        popCurve: [[1970, 3.35e6], [1980, 3.30e6], [1989, 3.42e6], [1995, 3.55e6], [2004, 3.48e6], [2012, 3.65e6], [2020, 3.92e6], [2026, 4.08e6], [2040, 4.22e6], [2300, 4.30e6]],
        histEnd: 2026,
        jobsRatio: [[1970, 0.48], [1990, 0.50], [2005, 0.49], [2018, 0.54], [2026, 0.56]],
      }),
      money: { code: 'DEM', unit: '马克', wan: '万马克', yi: '亿马克', sym: 'DM',
        eras: [{ from: [2002, 1], code: 'EUR', unit: '欧元', wan: '万欧元', yi: '亿欧元', sym: '€', div: 1.95583 }] },
      econBase: 1970,
      cost: Object.assign({}, CM.CFG.cost, {
        trackPerKm: { underground: 4800, surface: 1100, elevated: 2200 },
        riverPerKm: { underground: 3600, surface: 1800, elevated: 2000 },
        hillPerKm: 1200, protectedPerKm: 1400,
        station: { underground: { S: 2800, M: 4400, L: 6800 }, elevated: { S: 1200, M: 1900, L: 2900 }, surface: { S: 720, M: 1150, L: 1750 } },
        demolishPerCell: 6200,
        inflation: COST_INFL,
      }),
      ops: Object.assign({}, CM.CFG.ops, { carKmCost: 0.00048, stationDaily: { S: 0.45, M: 0.78, L: 1.35 }, inflation: OPS_INFL }),
      fareDefault: { mode: 'flat', flat: 0.80, dist: false }, fareRange: { min: 0, max: 4.0, step: 0.05, scale: true },
      economy: Object.assign({}, CM.CFG.economy, {
        startFunds: 68000, grantBase: grantBase, debtLimit: -45000, rewardScale: 0.22,
        bonds: { local: { rate: [[1970, 0.075], [1981, 0.098], [1990, 0.085], [1998, 0.048], [2008, 0.042], [2015, 0.008], [2020, 0.002], [2023, 0.028], [2040, 0.024]], quotaMonths: 6, capMonths: 30 }, ct: { spread: 0.012, quotaMonths: 4, capMonths: 18 }, term6: 0.003 },
      }),
      choice: Object.assign({}, CM.CFG.choice, {
        carAccess: 6.0,
        vot: nominal([[1970, 2.2], [1985, 2.8], [1995, 3.2], [2010, 3.6], [2025, 4.0], [2050, 4.6]], YEARS),
        carCostPerKm: nominal([[1970, 0.22], [1990, 0.26], [2010, 0.30], [2025, 0.34], [2050, 0.38]], YEARS),
        parking: nominal([[1970, 0.15], [1990, 0.45], [2010, 0.95], [2025, 1.40], [2050, 1.65]], YEARS),
        occupancy: [[1970, 2.0], [1990, 1.6], [2010, 1.4], [2050, 1.35]],
        hoRate: [[1970, 0.28], [1990, 0.35], [2010, 0.42], [2050, 0.48]],
        workerRate: [[1970, 0.43], [1995, 0.44], [2020, 0.47], [2050, 0.48]],
        distDecayHW: [[1970, 5.8], [1992, 7.2], [2015, 8.2], [2040, 8.8]],
        distDecayHO: [[1970, 2.8], [1992, 3.6], [2015, 4.2], [2040, 4.6]],
        purposeShare: { sc: [[1970, 0.22], [2000, 0.20], [2025, 0.18]], md: [[1970, 0.06], [2020, 0.08]], lz: [[1970, 0.24], [2000, 0.32], [2025, 0.36]] },
      }),
      road: Object.assign({}, CM.CFG.road, { capGrowth: [[1970, 1.0], [1985, 1.25], [1995, 1.48], [2010, 1.68], [2025, 1.62], [2040, 1.58]] }),
      macro: {
        area: '地图范围（柏林 12 行政区与南缘舍讷费尔德）', region: '德国',
        gdp0: 3600000, revRatio: [[1970, 0.11], [1991, 0.135], [2005, 0.125], [2020, 0.145]], revElastic: 1.35,
        prod: [[1970, 0.028], [1980, 0.018], [1991, 0.025], [2002, 0.012], [2012, 0.024], [2020, 0.016], [2040, 0.014]],
        infl: DE_INFL, longRun: { infl: LONG_INFL }, histEnd: 2026,
        struct: { trade: 0.58, fin: 0.52, ind: 0.46, tour: 0.78, prop: 0.68 },
        events: [
          { id: 'oil1973', y: 1973, m: 10 },
          { id: 'oil1979', y: 1979, m: 1, scale: 0.85 },
          { id: 'de_reunify', y: 1990, m: 10, kind: 'boom', scope: '全国', title: '两德统一与首都重建热潮', desc: '联邦投资与迁都建设推动建筑业与服务业跃升，东柏林国企则经历短期改制阵痛。', lv: [0.022, 0.018, 0.005, -0.006, 0] },
          { id: 'dotcom2001', y: 2001, m: 4, scale: 0.7 },
          { id: 'de_wc2006', y: 2006, m: 6, kind: 'boom', scope: '本地', title: '2006 德国世界杯与中央车站', desc: '“夏日童话”引爆柏林旅游与服务业，随后科技初创企业涌入柏林。', lv: [0.012, 0.010, 0.006, 0] },
          { id: 'gfc2008', y: 2008, m: 9, scale: 1.0 },
          { id: 'covid2020', y: 2020, m: 3, scale: 1.2 },
          { id: 'infl2022', y: 2022, m: 3 },
        ],
      },
    },
    cam: { cx: 68, cy: 48, zoom: 16 },
  });
})(window.CM);
