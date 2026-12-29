'use strict';
// 开罗 · 1980 场景（非商业社区改版）。地理来自 OpenStreetMap（geo_cr.js，现代数据，含尼罗河主干道、格齐拉岛与罗达岛），
// 覆盖 39 km × 37 km（开罗市中心解放广场、伊斯兰开罗、扎马雷克、吉萨与金字塔高原、大埃及博物馆、因巴巴、舒卜拉海迈、
// 赫利奥波利斯、纳斯尔城、开罗国际机场、马阿迪、赫勒万与新开罗第五定居点）。
// 本文件补充 1980 年起的片区开放、无地铁开局（1987 非洲首条地铁 1 号线史实背景）、地铁 + 2015 解锁新首都轻轨（lrt 制式）、
// 尼罗河穿河与扎马雷克跨岛工程、伊斯兰老城文保与法老古都高强度考古、1992 开罗地震、大埃及博物馆、图内开罗国际机场（T1/T2/T3）、
// 东缘新行政首都接驳、历史事件、本地任务与埃及镑经营参数。坐标单位为格（250 m），用 ll(纬度, 经度) 换算。
(function (CM) {
  const G = CM.GEOS && CM.GEOS.cr; if (!G) return;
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

  // ---------------- 埃及镑通胀曲线（1980–2026，简化平滑以兼顾史实量级与可玩性） ----------------
  // 1980 年单程地铁基准约 0.15 埃及镑，经 1980–2026 累计通胀（约 68 倍）后 2025 年单程票价自然落至约 10 埃及镑
  const EG_R = [
    // 1980–1989
    0.14, 0.12, 0.12, 0.13, 0.14, 0.13, 0.16, 0.16, 0.15, 0.16,
    // 1990–1999
    0.14, 0.13, 0.11, 0.09, 0.08, 0.075, 0.065, 0.045, 0.038, 0.032,
    // 2000–2009
    0.03, 0.028, 0.032, 0.055, 0.095, 0.055, 0.075, 0.095, 0.14, 0.105,
    // 2010–2019（含 2016 汇率自由浮动通胀脉冲）
    0.10, 0.095, 0.075, 0.09, 0.095, 0.10, 0.14, 0.24, 0.135, 0.085,
    // 2020–2026
    0.055, 0.055, 0.13, 0.26, 0.22, 0.14, 0.10,
  ];
  const EG_INFL = EG_R.map(function (r, i) { return [1980 + i, r]; });
  const LONG_INFL = 0.065;
  const COST_PREM = 0.008, OPS_PREM = 0.005;
  const COST_INFL = EG_R.map(function (r, i) { return [1980 + i, r + COST_PREM]; }).concat([[2027, LONG_INFL + COST_PREM]]);
  const OPS_INFL = EG_R.map(function (r, i) { return [1980 + i, r + OPS_PREM]; }).concat([[2027, LONG_INFL + OPS_PREM]]);
  const level = function (y, prem) {
    let f = 1;
    for (let t = 1980; t < y; t++) f *= 1 + (t - 1980 < EG_R.length ? EG_R[t - 1980] : LONG_INFL) + (prem || 0);
    return f;
  };
  const nominal = function (real, years, prem) { return years.map(function (y) { return [y, +(U.interp(real, y) * level(y, prem || 0)).toPrecision(4)]; }); };
  const YEARS = []; for (let y = 1980; y <= 2026; y += 2) YEARS.push(y); YEARS.push(2030, 2050);

  // 关键功能多边形（开罗无 OSM admin8，采用完整片区多边形划分）
  const R4 = function (n, s, w, e) { return poly([[n, w], [n, e], [s, e], [s, w]]); };
  const CAI_AIR = poly([[30.1420, 31.3750], [30.1420, 31.4380], [30.0940, 31.4380], [30.0940, 31.3750]]);
  const GIZA_PLATEAU = poly([[29.9920, 31.1160], [29.9920, 31.1480], [29.9640, 31.1480], [29.9640, 31.1160]]);
  const WADI_DEGLA = poly([[29.9720, 31.3120], [29.9720, 31.4650], [29.9100, 31.4650], [29.9100, 31.3120]]);
  const ISLAMIC_OLD = poly([[30.0620, 31.2460], [30.0620, 31.2780], [30.0000, 31.2780], [30.0000, 31.2240], [30.0250, 31.2240], [30.0250, 31.2460]]);
  const DOWNTOWN_CR = R4(30.0720, 30.0250, 31.2260, 31.2580);
  const ZAMALEK = R4(30.0780, 30.0360, 31.2110, 31.2290);
  const GIZA_CORE = R4(30.0720, 29.9850, 31.1750, 31.2260);
  const IMBABA = R4(30.1250, 30.0620, 31.1600, 31.2280);
  const SHUBRA = R4(30.1620, 30.0700, 31.2200, 31.2800);
  const HELIOPOLIS = R4(30.1450, 30.0720, 31.2980, 31.3900);
  const NASR_CITY = R4(30.0880, 30.0200, 31.2750, 31.3950);
  const AIN_SHAMS = R4(30.1680, 30.0880, 31.2780, 31.4400);
  const MAADI = R4(30.0020, 29.9300, 31.2240, 31.3200);
  const HELWAN = R4(29.9300, 29.8380, 31.2550, 31.3800);
  const GIZA_HARAM = R4(30.0350, 29.9600, 31.0880, 31.1820);
  const NEW_CAIRO = R4(30.0820, 29.9720, 31.3900, 31.4820);
  const QUAKE_OLD = R4(30.0650, 29.9900, 31.2150, 31.2820);

  // 背景交通：埃及国家铁路（拉美西斯站放射南北干线与吉萨—上埃及走廊）
  const BG_LINES = [
    { id: 'cr_enr_north', kind: 'rail', name: '埃及国铁（拉美西斯—舒卜拉—亚历山大方向）', color: '#b71c1c', speed: 85, head: [[1980, 25], [2005, 18]],
      stops: [['拉美西斯站', ...rlAt('拉美西斯站', 30.0635, 31.2468)], ['舒卜拉海迈', ...rlAt('舒卜拉海迈', 30.1225, 31.2446)]] },
    { id: 'cr_enr_south', kind: 'rail', name: '埃及国铁上埃及干线（拉美西斯—巴什提尔—吉萨）', color: '#1b5e20', speed: 82, head: [[1980, 28], [2015, 20]],
      stops: [['拉美西斯站', ...rlAt('拉美西斯站', 30.0635, 31.2468)], ['巴什提尔（上埃及站）', ...rlAt('巴什提尔（上埃及站）', 30.0710, 31.1852)], ['吉萨站', ...rlAt('吉萨站', 30.0096, 31.2078)]] },
  ];

  // 路面公交与小巴（Microbus）比重
  const MODES = [
    { id: 'bus', name: '开罗公汽（CTA）', color: '#d9534f', share: [[1980, 0.34], [1995, 0.25], [2010, 0.18], [2025, 0.15]] },
    { id: 'microbus', name: '白色小巴（Microbus）', color: '#f0ad4e', share: [[1980, 0.18], [1995, 0.28], [2010, 0.32], [2025, 0.28]] },
  ];
  const BG_SHARE = [1980, 1990, 2000, 2010, 2020, 2030].map(function (y) { return [y, +MODES.reduce(function (s, m) { return s + CM.U.interp(m.share, y); }, 0).toFixed(3)]; });

  const data = {
    traits: [
      { use: 'crossing', star: true, icon: 'bridge', label: '尼罗河与格齐拉岛穿河工程',
        text: '宽阔的尼罗河把开罗东岸与吉萨西岸一分为二，江心矗立格齐拉岛与罗达岛；饱和冲积泥沙下的穿尼罗河隧道造价高昂',
        why: '开罗 2 号线、3 号线先后以大型泥水平衡盾构深穿尼罗河两条汊道与格齐拉岛，彻底缓解 5 月 15 日桥与解放桥的跨河大拥堵。' },
      { use: 'conserve', level: 'mid', star: true, icon: 'building', label: '伊斯兰开罗与科普特老城保护',
        text: '法蒂玛王朝清真寺群、汗哈利利集市、萨拉丁城堡与科普特老城严禁地面高架切割，地铁必须深埋地下',
        regions: ['islamic_old'],
        guards: ['cr_citadel', 'cr_azhar', 'cr_coptic'],
        why: '历史开罗（伊斯兰开罗）1979 年列入 UNESCO 世界遗产，老城巷陌极窄且古清真寺林立，轨道穿越需严格采取地下保护工法。' },
      { use: 'archaeo', level: 'heavy', star: true, icon: 'building', label: '法老与千年古都地下考古',
        text: '从古埃及孟菲斯边缘、罗马巴比伦要塞到中世纪法蒂玛都城，历史城区与吉萨周边地下开挖极易发现珍贵文物遗址，需支付保护费并带动古迹客流',
        regions: ['islamic_old', 'downtown_cairo', 'giza_haram'],
        why: '开罗及吉萨地下叠加古埃及、希腊罗马、科普特与伊斯兰多层遗存，3 号线与 4 号线建设均面临严格的考古勘探与文物避让。' },
      { use: 'disaster', level: 'mid', icon: 'wave', label: '1992 年开罗地震',
        viz: { kind: 'blackout', d: 12, days: 3 },
        on: { y: 1992, m: 10, title: '1992 年开罗 5.8 级地震', desc: '10 月 12 日开罗南郊达赫舒尔发生强烈地震，伊斯兰老城与布拉克大批老旧砖石建筑受损，全城强化基础设施抗震标准。' },
        damage: { area: QUAKE_OLD },
        why: '1992 年 10 月 12 日开罗地震是埃及现代史损失最惨重的震灾之一，震后新建地下车站与穿河隧道全面提高抗震等级。' },
      { use: 'newDistrict', icon: 'building', label: '新开罗与沙漠新城扩张',
        text: '为疏解尼罗河谷超高人口密度，东侧沙漠高原崛起新开罗（第五定居点），远东更启动新行政首都建设',
        why: '2000 年建立的新开罗与 2015 年启动的新行政首都构成大开罗向东沙漠跃进的双核，催生市域轻轨（LRT）与跨座单轨需求。' },
      { use: 'foresight', level: 'mid', icon: 'flag', label: '新开罗第五定居点提前布局',
        id: 'cr-newcairo', pos: ll(30.0260, 31.4320), ym: [2008, 1], before: 2005, r: 8, region: 'new_cairo', title: '新开罗商业与大学城成片落成',
        hit: '开罗美国大学新校区与 90 街金融走廊在新开罗启幕，早已通车的{st}站让东部沙漠新城免于陷入单调拥堵的公路通勤。',
        miss: '新开罗第五定居点迅速集聚数十万新居民与写字楼，可这里缺少轨道交通，环形高速与 90 街日日堵车。',
        why: '2008 年开罗美国大学迁入新开罗第五定居点，带动 90 街商办与高端住区爆发式增长。' },
      { use: 'foresight', level: 'light', icon: 'camera', label: '大埃及博物馆（GEM）提前布局',
        id: 'cr-gem', at: 'cr_gem', ym: [2024, 10], before: 2023, r: 7, region: 'giza_haram', title: '大埃及博物馆向全球游客开放',
        hit: '坐落吉萨金字塔旁的世界最大考古博物馆迎来如潮全球游客，早已建成的{st}站让人们免受金字塔大道塞车之苦。',
        miss: '大埃及博物馆开放吸引全球观光洪流，金字塔高原与市区之间尚无快捷地铁，旅游大巴排起长龙。',
        why: '紧邻吉萨金字塔群的大埃及博物馆（GEM）于 2024 年起逐步开放，开罗地铁 4 号线专为串联吉萨、大埃及博物馆与主城设计。' },
      { use: 'roadTransit', icon: 'bus', label: '尼罗河大堵车与白色小巴', text: '大开罗人口突破千万、机动化与白色小巴交织在立交桥与环城路上，建地铁能迅速承接海量通勤刚需',
        why: '开罗是非洲和阿拉伯世界最大都市圈，地面公交与非正规白色小巴承担庞大运量，但严重受困于全天候交通拥堵。' },
      { use: 'modeChart', existing: true, why: '开罗公汽（CTA）与白色小巴（Microbus）比重为估算。' },
      { use: 'portal', label: '新行政首都与斋月十日城（东缘接驳）', why: '2022 年自阿德利·曼苏尔枢纽向东通车的斋月十日城/新首都电动轻轨（LRT）将大开罗与东郊新行政首都紧紧相连。' },
      { use: 'tourism', icon: 'camera', label: '吉萨大金字塔、埃及博物馆与尼罗河',
        text: '世界七大奇迹中唯一现存的吉萨大金字塔与狮身人面像、解放广场埃及博物馆、大埃及博物馆与汗哈利利集市吸引全球游客',
        why: '埃及旅游业高度依赖开罗与吉萨文物群，冬季旺季客流极为可观。' },
      { use: 'scenic', label: '吉萨金字塔保护区与瓦迪德格拉峡谷', why: '吉萨金字塔遗址核心区与东南侧瓦迪德格拉沙漠峡谷保护区禁止普通地面城市开发。' },
      { use: 'finance', flavor: 'eg' },
    ],
    city: '开罗', festivals: ['ramadan', 'shamnessim', 'nye'],
    riverName: '尼罗河', hsrYear: 2026,
    roadsAtStart: true,
    stages: [[1987, '千万古都与首条地铁前夜'], [1998, '尼罗河穿河时代'], [2012, '机场走廊与新开罗崛起'], [2021, '超级枢纽与新首都轻轨']], stageLast: '大开罗多核时代',
    eras: [
      { id: 'cr-e1', from: 1980, name: '千万古都与首条地铁前夜', tag: '史实',
        summary: '史实：1980 年的大开罗人口已突破 750 万却尚无一公里地铁（非洲与中东首条地铁 1 号线将于 1987 年贯通赫勒万—拉美西斯—迈尔季）；尼罗河谷南北狭长、拉美西斯站与解放广场人山人海。估算：赫勒万重工业、舒卜拉与吉萨西岸人口密集，南北主干通道极度拥挤。',
        grow: { pop: { downtown_cairo: 0.75, islamic_old: 0.7, shubra_n: 1.55, giza_core: 1.6, imbaba_bulaq: 1.65, ain_shams_marg: 1.8, nasr_city: 1.9, helwan_s: 1.5, giza_haram: 1.65 },
          jobs: { downtown_cairo: 1.35, nasr_city: 1.65, heliopolis: 1.4, giza_core: 1.35, helwan_s: 1.4 } },
        demand: { decayHW: 0.92 },
        corridors: [{ a: 'shubra_n', b: 'downtown_cairo', f: 1.3 }, { a: 'helwan_s', b: 'downtown_cairo', f: 1.25 }, { a: 'giza_core', b: 'downtown_cairo', f: 1.25 }],
        goals: [{ id: 'cr-g1', type: 'connect', months: 48, reward: 48000, title: '非洲第一条地铁：解放广场到拉美西斯', desc: '尼罗河东岸南北大动脉迫在眉睫。修建核心地下段连接马阿迪、圣乔治（老开罗）、萨达特（解放广场）与烈士。', anchors: [sa('马阿迪'), sa('圣乔治（老开罗）'), sa('萨达特（解放广场）'), sa('烈士')].filter(Boolean) }] },
      { id: 'cr-e2', from: 1990, name: '穿尼罗河与环城扩展', tag: '史实',
        summary: '史实：1992 年经历开罗地震；1996—2000 年开罗地铁 2 号线首次从水下盾构穿越尼罗河与格齐拉岛，串联舒卜拉海迈、拉美西斯、解放广场、开罗歌剧院、开罗大学与吉萨；开罗大环城高速陆续合龙。估算：西岸吉萨、费萨尔与因巴巴人口飙升，纳斯尔城成为新商业副中心。',
        grow: { pop: { downtown_cairo: 0.65, shubra_n: 1.45, giza_core: 1.55, giza_haram: 2.0, imbaba_bulaq: 1.75, nasr_city: 1.85, ain_shams_marg: 1.75, maadi_s: 1.4 },
          jobs: { nasr_city: 1.8, heliopolis: 1.5, downtown_cairo: 1.25, giza_core: 1.5, maadi_s: 1.45 } },
        demand: { sh: 1.05, decayHW: 0.98 },
        corridors: [{ a: 'giza_core', b: 'downtown_cairo', f: 1.3 }, { a: 'nasr_city', b: 'downtown_cairo', f: 1.25 }] },
      { id: 'cr-e3', from: 2005, name: '新开罗与三号线东西贯通', tag: '史实',
        summary: '史实：2009 年开罗机场 T3 航站楼启用；2012 年东西干线 3 号线一期自阿塔巴通至阿巴西亚与赫利奥波利斯，并向东指向阿德利·曼苏尔；新开罗第五定居点高楼与大学城成片拔起。估算：城市重心明显向东沙漠高原迁移，高通胀与汇率改革随之到来。',
        grow: { pop: { new_cairo: 3.4, giza_haram: 1.9, ain_shams_marg: 1.6, nasr_city: 1.5, imbaba_bulaq: 1.4, downtown_cairo: 0.55 },
          jobs: { new_cairo: 3.2, heliopolis: 1.6, nasr_city: 1.65, giza_core: 1.4, maadi_s: 1.4 } },
        demand: { lz: 1.08, hub: 1.15, decayHW: 1.08 },
        corridors: [{ a: 'new_cairo', b: 'nasr_city', f: 1.3 }, { a: 'heliopolis', b: 'downtown_cairo', f: 1.25 }],
        goals: [{ id: 'cr-g2', type: 'connect', months: 48, reward: 55000, title: '东西大干线：阿塔巴到赫利奥波利斯', desc: '纳斯尔城与赫利奥波利斯亟需大运量轨道进城。连接阿塔巴、阿巴西亚、开罗体育场与赫利奥波利斯。', anchors: [sa('阿塔巴'), sa('阿巴西亚'), sa('开罗体育场'), sa('赫利奥波利斯')].filter(Boolean) }] },
      { id: 'cr-e4', from: 2018, name: '超级枢纽、大埃及博物馆与新首都', tag: '史实',
        summary: '史实：2020 年东北超级换乘枢纽阿德利·曼苏尔启用，2022 年斋月十日城与新行政首都轻轨（LRT）通车，2023—2024 年 3 号线跨越扎马雷克深入因巴巴、开罗大学与罗德法拉格走廊，巴什提尔上埃及新火车站与大埃及博物馆相继亮相。估算：大开罗迈向两千万级多核都会。',
        grow: { pop: { new_cairo: 2.8, giza_haram: 1.75, ain_shams_marg: 1.45, outer: 2.2, downtown_cairo: 0.6 },
          jobs: { new_cairo: 2.6, giza_haram: 1.9, heliopolis: 1.5, nasr_city: 1.45, imbaba_bulaq: 1.4 } },
        demand: { lz: 1.18, hub: 1.22, decayHW: 1.14 },
        corridors: [{ a: 'new_cairo', b: 'heliopolis', f: 1.25 }, { a: 'giza_haram', b: 'giza_core', f: 1.25 }] },
      { id: 'cr-e5', from: 2027, name: '模拟未来', tag: '模拟',
        summary: '模拟：此后的发展按模型推演，不代表真实历史。估算：大开罗沿东西沙漠新城与尼罗河两岸保持强劲增长。',
        grow: { pop: { new_cairo: 1.8, outer: 1.7, giza_haram: 1.5 }, jobs: { new_cairo: 1.8, giza_haram: 1.6, nasr_city: 1.3 } },
        demand: { lz: 1.15, hub: 1.15 } },
    ],
    briefing: {
      lead: '1980 年的开罗已是人口超七百五十万的非洲第一大城，尼罗河奔流穿城、吉萨大金字塔静矗西郊，但非洲第一条地铁尚未建成。你需要从零打通赫勒万—解放广场—迈尔季南北脊梁、用大型盾构下穿尼罗河连接扎马雷克与吉萨，在伊斯兰老城与法老古迹的重重考古约束中谨慎掘进，并于 2015 年起解锁市域轻轨（LRT）驶向开罗国际机场、新开罗与新行政首都。',
      modes: [
        ['metro', '大运量地铁与新首都轻轨（2015）', '开局尚无地铁，可修建 8–9 节大编组干线地铁；2015 年起解锁高速轻轨（LRT 制式），连接东郊新开罗与新行政首都。'],
        ['bus', '开罗公汽与白色小巴', '庞大的地面公汽与白色小巴承担高比例出行，却深受尼罗河大桥与市区大堵车拖累。'],
        ['rail', '拉美西斯站与巴什提尔站', '埃及国铁纵贯尼罗河谷，在拉美西斯站与吉萨站带来海量长途换乘客流。'],
        ['plane', '开罗国际机场与吉萨奇迹', '开罗国际机场位于东北翼（T1/T2/T3 三楼齐全），西南高原矗立吉萨金字塔与大埃及博物馆。'],
      ],
    },
    airport: null,
    linkRoadYears: true,
    bgViz: {
      ferries: [
        { name: '尼罗河水上巴士（解放广场—开罗大学）', piers: ['马斯佩罗码头', '开罗大学码头'], river: '尼罗河', from: 1980, n: 3, color: '#0077b6', pts: [ll(30.0525, 31.2282), ll(30.0290, 31.2195)] },
      ],
    },
    bg: {
      name: '开罗公汽、白色小巴与国铁', share: BG_SHARE, modes: MODES,
      road: [[1980, 0.42], [2000, 0.46], [2020, 0.40]], slow: [[1980, 1.38], [2000, 1.45], [2020, 1.40]],
      speed: [[1980, 15]], wait: [[1980, 15], [2005, 11], [2020, 9]],
      fare: nominal([[1980, 0.12], [2000, 0.16], [2025, 0.22]], YEARS),
      maxShare: 0.78, waitCap: 20, lines: BG_LINES,
    },
    // 开罗国际机场三条平行跑道（05L/23R、05C/23C、05R/23L，OSM 实测）
    runways: [
      { a: ll(30.11972, 31.38025), b: ll(30.13911, 31.40624), from: 1980 },
      { a: ll(30.09969, 31.39824), b: ll(30.12331, 31.42962), from: 1980 },
      { a: ll(30.09721, 31.41909), b: ll(30.12082, 31.45053), from: 2010 },
    ],
    regions: [
      { id: 'cai_air', name: '开罗国际机场', poly: CAI_AIR, open: null, hub: true, empty: true, lockNote: '国际机场用地不开发，可地下设站接驳 T1–T3 航站楼', note: '非洲与中东最繁忙的国际航空枢纽之一（史实）；范围内可以地下设站与地下穿越' },
      { id: 'giza_plateau', name: '吉萨金字塔世界遗产区', poly: GIZA_PLATEAU, scenic: true, relief: 1, open: null, note: '胡夫大金字塔与狮身人面像保护区：地面不能开发，运营中景点 600 m 内可建地下站' },
      { id: 'wadi_degla', name: '瓦迪德格拉自然保护区', poly: WADI_DEGLA, scenic: true, relief: 1, open: null, note: '马阿迪东侧的沙漠石灰岩峡谷保护区：地面不能开发' },
      { id: 'islamic_old', name: '伊斯兰开罗与科普特老城', poly: ISLAMIC_OLD, open: 1980, plan: 'oldmix', note: 'UNESCO 世界遗产历史城区：萨拉丁城堡、爱资哈尔清真寺、汗哈利利集市与老开罗（史实）' },
      { id: 'downtown_cairo', name: '开罗市中心（解放广场·拉美西斯）', poly: DOWNTOWN_CR, open: 1980, plan: 'cbd', note: '解放广场、埃及博物馆、阿塔巴商贸中心与拉美西斯铁路总站核心（史实）' },
      { id: 'zamalek_gezira', name: '扎马雷克与格齐拉岛', poly: ZAMALEK, open: 1980, plan: 'mix', island: true, note: '尼罗河江心岛上的开罗塔、歌剧院、使馆区与林荫街区（史实）' },
      { id: 'giza_core', name: '吉萨主城·多基·穆罕迪辛', poly: GIZA_CORE, open: 1980, plan: 'mix', note: '尼罗河西岸核心城区，坐落开罗大学、吉萨火车站与穆罕迪辛商圈（史实）' },
      { id: 'imbaba_bulaq', name: '因巴巴与罗德法拉格走廊', poly: IMBABA, open: 1982, plan: 'oldmix', note: '尼罗河西北岸超高密度居住区与巴什提尔上埃及新火车站（史实）' },
      { id: 'shubra_n', name: '舒卜拉与舒卜拉海迈', poly: SHUBRA, open: 1980, plan: 'resind', note: '开罗北翼百万级高密度住宅与制造业走廊（史实）' },
      { id: 'heliopolis', name: '赫利奥波利斯与努兹哈', poly: HELIOPOLIS, open: 1980, plan: 'mix', note: '20 世纪初规划的东北优雅新城区，紧邻开罗国际机场（史实）' },
      { id: 'nasr_city', name: '纳斯尔城与阿巴西亚', poly: NASR_CITY, open: 1980, plan: 'mix', note: '开罗国际体育场、爱资哈尔大学、国际会展中心与现代网格新城（史实）' },
      { id: 'ain_shams_marg', name: '艾因夏姆斯·迈尔季·阿德利曼苏尔', poly: AIN_SHAMS, open: 1982, plan: 'res', note: '开罗东北人口走廊与通往新行政首都的阿德利·曼苏尔超级枢纽（史实）' },
      { id: 'maadi_s', name: '马阿迪与达累斯萨拉姆', poly: MAADI, open: 1980, plan: 'res', note: '尼罗河东南岸绿荫住宅区与南翼南北通勤走廊（史实）' },
      { id: 'helwan_s', name: '赫勒万工业与大学城', poly: HELWAN, open: 1982, plan: 'resind', note: '开罗最南端的重工业、汽车基地与赫勒万大学，1 号线南端起点（史实）' },
      { id: 'giza_haram', name: '金字塔大道与大埃及博物馆片区', poly: GIZA_HARAM, open: 1985, plan: 'mix', note: '沿金字塔大道直抵吉萨大金字塔与大埃及博物馆的文旅居住带（史实）' },
      { id: 'new_cairo', name: '新开罗（第五定居点）', poly: NEW_CAIRO, open: 1998, plan: 'cbd', note: '开罗东部沙漠高原崛起的现代化商务、大学与高端居住新城（史实）' },
    ],
    defaultRegion: { id: 'outer', name: '大开罗外围河谷与沙漠新城', open: 1995, plan: 'res', sim: true },
    plans: CM.DATA.plans,
    // 1980 年人口与就业中心（估算，地图范围约 760 万人）
    centers: [
      at(30.0444, 31.2357, { pop: 56000, jobs: 195000, r: 1.2 }),  // 解放广场·市中心·阿塔巴
      at(30.0635, 31.2468, { pop: 62000, jobs: 145000, r: 1.2 }),  // 拉美西斯站·烈士
      at(30.0478, 31.2622, { pop: 58000, jobs: 92000, r: 1.2 }),   // 伊斯兰开罗·爱资哈尔
      at(30.0609, 31.2197, { pop: 24000, jobs: 52000, r: 0.9 }),   // 扎马雷克·格齐拉岛
      at(30.0272, 31.2011, { pop: 52000, jobs: 96000, r: 1.3 }),   // 开罗大学·多基·吉萨
      at(30.0560, 31.2000, { pop: 58000, jobs: 74000, r: 1.3 }),   // 穆罕迪辛·阿古扎
      at(30.0770, 31.2050, { pop: 68000, jobs: 54000, r: 1.4 }),   // 因巴巴
      at(30.1180, 31.2450, { pop: 76000, jobs: 82000, r: 1.5 }),   // 舒卜拉·舒卜拉海迈
      at(30.0910, 31.3250, { pop: 46000, jobs: 92000, r: 1.4 }),   // 赫利奥波利斯
      at(30.0560, 31.3300, { pop: 54000, jobs: 105000, r: 1.5 }),  // 纳斯尔城·开罗体育场
      at(30.0720, 31.2840, { pop: 48000, jobs: 72000, r: 1.2 }),   // 阿巴西亚
      at(30.1320, 31.3180, { pop: 62000, jobs: 52000, r: 1.5 }),   // 艾因夏姆斯·马塔里耶
      at(29.9600, 31.2580, { pop: 42000, jobs: 52000, r: 1.4 }),   // 马阿迪·达累斯萨拉姆
      at(29.8500, 31.3340, { pop: 44000, jobs: 76000, r: 1.4 }),   // 赫勒万
      at(29.9950, 31.1580, { pop: 46000, jobs: 48000, r: 1.4 }),   // 金字塔大道·吉萨西
      at(30.0260, 31.4320, { pop: 18000, jobs: 28000, r: 1.5 }),   // 新开罗（早期）
    ],
    rural: { pop: 420, jobs: 95 },
    roadYears: { 'Ring Road': 1995, '6th of October Bridge': 1980, 'Rod El Farag Axis': 2019 },
    bridgeYears: { '15th of May Bridge': 1983, '6th of October Bridge': 1980, 'Rod El Farag Axis Bridge': 2019 },
    bridgeDefaultYear: 1980,
    railYears: {},
    simRoads: [],
    landmarks: [
      Object.assign(at(29.9792, 31.1342), { id: 'cr_pyramid', name: '吉萨大金字塔与狮身人面像', w: 230, d: 230, year: 1980, kind: 'temple', h: 138 }),
      Object.assign(at(29.9949, 31.1197), { id: 'cr_gem', name: '大埃及博物馆（GEM）', w: 320, d: 220, year: 2024, kind: 'expo' }),
      Object.assign(at(30.0478, 31.2336), { id: 'cr_museum', name: '埃及博物馆（解放广场）', w: 170, d: 130, year: 1902, kind: 'palace' }),
      Object.assign(at(30.0459, 31.2243), { id: 'cr_tower', name: '开罗塔（格齐拉岛）', w: 54, d: 54, year: 1961, kind: 'tower', h: 187 }),
      Object.assign(at(30.0426, 31.2240), { id: 'cr_opera', name: '开罗歌剧院', w: 160, d: 130, year: 1988, kind: 'opera' }),
      Object.assign(at(30.0299, 31.2611), { id: 'cr_citadel', name: '萨拉丁城堡与穆罕默德·阿里清真寺', w: 260, d: 220, year: 1980, kind: 'castle', h: 84 }),
      Object.assign(at(30.0457, 31.2627), { id: 'cr_azhar', name: '爱资哈尔清真寺与汗哈利利', w: 180, d: 160, year: 1980, kind: 'temple' }),
      Object.assign(at(30.0058, 31.2302), { id: 'cr_coptic', name: '科普特老开罗（悬空教堂）', w: 170, d: 140, year: 1980, kind: 'church' }),
      Object.assign(at(30.0635, 31.2468), { id: 'cr_ramses', name: '拉美西斯火车总站', w: 240, d: 130, year: 1980, kind: 'hall' }),
      Object.assign(at(30.0691, 31.3123), { id: 'cr_stadium', name: '开罗国际体育场', w: 290, d: 250, year: 1980, kind: 'stadium' }),
      Object.assign(at(30.0272, 31.2089), { id: 'cr_cu', name: '开罗大学（穹顶礼堂）', w: 300, d: 240, year: 1980, kind: 'campus' }),
      Object.assign(at(30.0766, 31.2847), { id: 'cr_asu', name: '艾因夏姆斯大学', w: 260, d: 200, year: 1980, kind: 'campus' }),
      Object.assign(at(30.0205, 31.4550), { id: 'cr_auc', name: '新开罗 90 街商务核心', w: 220, d: 160, year: 2008, kind: 'skyscraper', h: 140 }),
    ],
    facilities: [
      // 图内开罗国际机场 + 东缘新行政首都轻轨门户
      { id: 'cr_cai', n: '开罗国际机场（CAI）', t: 'air', at: ll(30.1120, 31.4003), rw: [ll(30.1235, 31.3858), ll(30.1004, 31.4220)], y0: 1980,
        pax: [[1980, 2.2], [1995, 4.2], [2009, 8.2], [2019, 10.5], [2020.3, 3.2], [2025, 13.5], [2040, 17.5]], note: '非洲最繁忙的国际航空门户之一，2009 年启用 3 号航站楼。' },
      { id: 'cr_nac_ext', n: '新行政首都与斋月十日城（东缘接驳）', t: 'rail', at: ll(30.1465, 31.4580), ext: ['E', 28], y0: 2021,
        pax: [[2021, 2.8], [2026, 6.2], [2035, 9.5]], note: '经阿德利·曼苏尔枢纽向东连接巴德尔、新行政首都与斋月十日城。' },
      // 铁路总站
      { id: 'cr_ramses_r', n: '拉美西斯火车总站', t: 'rail', lm: 'cr_ramses', pax: [[1980, 9.5], [2000, 12.0], [2015, 13.5], [2025, 12.5]] },
      { id: 'cr_bashteel_r', n: '巴什提尔上埃及火车站', t: 'rail', at: rlAt('巴什提尔（上埃及站）', 30.0710, 31.1852), y0: 2024, pax: [[2024, 5.2], [2035, 7.5]] },
      { id: 'cr_giza_r', n: '吉萨火车站', t: 'rail', at: rlAt('吉萨站', 30.0096, 31.2078), pax: [[1980, 3.4], [2005, 4.8], [2025, 5.6]] },
      // 商圈、商务区、景点、高校与医院
      { id: 'cr_tahrir', n: '解放广场与开罗市中心', t: 'cbd', at: stAt('萨达特（解放广场）', 30.0444, 31.2357), w: [[1980, 0.088], [2020, 0.078]] },
      { id: 'cr_attaba_s', n: '阿塔巴与汗哈利利商圈', t: 'shop', at: stAt('阿塔巴', 30.0524, 31.2468), tour: true, w: 0.068 },
      { id: 'cr_nasr_cbd', n: '纳斯尔城与国际展区', t: 'cbd', at: stAt('国际展区', 30.0734, 31.3011), w: [[1980, 0.036], [2005, 0.064]] },
      { id: 'cr_helio_s', n: '赫利奥波利斯商圈', t: 'shop', at: stAt('赫利奥波利斯', 30.1080, 31.3382), w: 0.052 },
      { id: 'cr_nc_cbd', n: '新开罗 90 街商务区', t: 'cbd', at: stAt('新开罗 90 街', 30.0160, 31.4090), y0: 2005, w: [[2005, 0.025], [2022, 0.076]] },
      { id: 'cr_pyr_f', n: '吉萨大金字塔与狮身人面像', t: 'scenic', lm: 'cr_pyramid', tour: true, w: 0.072 },
      { id: 'cr_gem_f', n: '大埃及博物馆（GEM）', t: 'scenic', lm: 'cr_gem', y0: 2024, tour: true, w: 0.062 },
      { id: 'cr_mus_f', n: '解放广场埃及博物馆', t: 'scenic', lm: 'cr_museum', tour: true, w: 0.044 },
      { id: 'cr_cit_f', n: '萨拉丁城堡与伊斯兰老城', t: 'scenic', lm: 'cr_citadel', tour: true, w: 0.040 },
      { id: 'cr_sta_f', n: '开罗国际体育场', t: 'stadium', lm: 'cr_stadium', w: 0.034 },
      { id: 'cr_expo_f', n: '开罗国际会议与会展中心', t: 'venue', at: stAt('国际展区', 30.0734, 31.3011), y0: 1990, w: 0.030 },
      { id: 'cr_cu_f', n: '开罗大学', t: 'uni', lm: 'cr_cu', w: 0.068 },
      { id: 'cr_asu_f', n: '艾因夏姆斯大学', t: 'uni', lm: 'cr_asu', w: 0.052 },
      { id: 'cr_helwan_u', n: '赫勒万大学', t: 'uni', at: stAt('赫勒万大学', 29.8690, 31.3204), w: 0.036 },
      { id: 'cr_kasr_h', n: '卡斯尔艾尼教学医院', t: 'hosp', at: ll(30.0315, 31.2288), w: 0.058 },
      { id: 'cr_dem_h', n: '德迈尔达什综合医院', t: 'hosp', at: stAt('德迈尔达什', 30.0772, 31.2778), w: 0.048 },
    ],
    districtLabels: [],
    tourism: [[1980, 0.85], [1995, 1.3], [2008, 1.9], [2011.2, 0.95], [2018, 1.65], [2020.3, 0.65], [2025, 2.3], [2040, 2.7]],
    events: [
      { y: 1980, m: 1, tag: '史实', title: '1980 年的大开罗', desc: '尼罗河畔人口超过七百五十万却尚无一公里地铁；整张非洲最大的现代地铁与轻轨网络正待由你规划。' },
      { y: 1987, m: 9, tag: '史实', title: '史实背景：非洲与中东首条地铁（开罗 1 号线）通车', desc: '现实中连通赫勒万、解放广场与拉美西斯的 1 号线于 1987 年启运；本局路网完全由你自主绘就。' },
      { y: 1988, m: 10, tag: '史实', title: '格齐拉岛新开罗歌剧院开幕', desc: '尼罗河江心岛上的新开罗歌剧院落成，与开罗塔共同点亮扎马雷克文化地标。' },
      { y: 1996, m: 10, tag: '史实', title: '穿尼罗河隧道工程时代来临', desc: '尼罗河两岸通勤爆发，打通水下盾构隧道把舒卜拉、解放广场与吉萨、开罗大学连成一体势在必行。', fx: { grow: { region: ['giza_core', 'shubra_n'], jobs: 1.35, years: 8 } } },
      { y: 2000, m: 4, tag: '史实', title: '新开罗（第五定居点）全面启动开发', desc: '政府在开罗东郊沙漠高原设立新开罗，商业办公、大学城与数十万新住宅拔地而起。', fx: { grow: { region: ['new_cairo'], jobs: 2.2, years: 10 } } },
      { y: 2009, m: 4, tag: '史实', title: '开罗国际机场 3 号航站楼启用', desc: '大型现代化 3 号航站楼投入使用，开罗跃升非洲最繁忙国际中转航空枢纽之一。' },
      { y: 2011, m: 2, tag: '史实', title: '政治动荡与旅游短期回落', desc: '解放广场风波使国际旅游与投资短期收缩，城市刚性通勤需求依然庞大。', fx: { demand: { lz: 0.72, hub: 0.68, months: 8, fade: 2 } } },
      { y: 2015, m: 3, tag: '史实', title: '新行政首都启动 · 市域轻轨制式（LRT）解锁', desc: '埃及宣布在东郊兴建新行政首都！现在起解锁高速市域轻轨（lrt 制式），适合自阿德利·曼苏尔向新开罗、机场与东缘新首都快速延伸。' },
      { y: 2016, m: 11, tag: '史实', title: '埃及镑汇率自由浮动与基建大潮', desc: '汇率改革带来显著物价上涨，但国家主权投资同步大幅加码轨道与新都基建。' },
      { y: 2020, m: 8, tag: '史实', title: '阿德利·曼苏尔超级综合枢纽启用', desc: '集地铁、城铁、轻轨与机场接驳于一体的东北超级换乘枢纽投入运营。' },
      { y: 2024, m: 10, tag: '史实', title: '大埃及博物馆与巴什提尔新火车站亮相', desc: '吉萨大金字塔旁的大埃及博物馆向全球迎客，尼罗河西岸巴什提尔上埃及站正式分流拉美西斯铁路客流。', task: { id: 'cr-e1', type: 'facShare', fac: 'cr_gem_f', target: 0.22, months: 48, rewardMonths: 1, title: '法老盛典：轨道直通大埃及博物馆', desc: '大埃及博物馆与吉萨金字塔吸引全球如潮游客，让前往大埃及博物馆的访客中有 22% 乘坐你的轨道交通。' } },
      { y: 2027, m: 1, tag: '模拟', title: '进入模拟发展阶段', desc: '此后人口、道路与片区变化按模拟规则推演，不代表真实历史。' },
    ],
    histTasks: [
      { id: 'cr1', appear: [1980, 6], deadline: [1989, 12], type: 'connect', reward: 48000, title: '南北大动脉：马阿迪到解放广场与拉美西斯', desc: '打通开罗第一条南北地下骨干。连接马阿迪、圣乔治（老开罗）、萨达特（解放广场）与烈士。', anchors: [sa('马阿迪'), sa('圣乔治（老开罗）'), sa('萨达特（解放广场）'), sa('烈士')] },
      { id: 'cr2', appear: [1983, 1], deadline: [1992, 12], type: 'connect', reward: 52000, title: '贯通南北全线：赫勒万到艾因夏姆斯与新迈尔季', desc: '把南端工业城赫勒万与东北百万人口聚居区迈尔季接入南北干线。连接赫勒万、马阿迪、艾因夏姆斯与新迈尔季。', anchors: [sa('赫勒万'), sa('马阿迪'), sa('艾因夏姆斯'), sa('新迈尔季')] },
      { id: 'cr3', appear: [1988, 1], deadline: [1999, 12], type: 'connect', reward: 56000, title: '首穿尼罗河：舒卜拉海迈到开罗大学与吉萨', desc: '下穿宽阔尼罗河与格齐拉岛，连接舒卜拉海迈、烈士、阿塔巴、萨达特（解放广场）、开罗歌剧院、开罗大学与吉萨。', anchors: [sa('舒卜拉海迈'), sa('阿塔巴'), sa('萨达特（解放广场）'), sa('开罗歌剧院'), sa('开罗大学'), sa('吉萨')] },
      { id: 'cr4', appear: [1994, 1], deadline: [2005, 12], type: 'connect', reward: 48000, title: '南延西岸：吉萨到穆尼卜', desc: '为西岸费萨尔与南吉萨高密度住区补齐大运量通道。连接开罗大学、吉萨与穆尼卜。', anchors: [sa('开罗大学'), sa('吉萨'), sa('穆尼卜')] },
      { id: 'cr5', appear: [1998, 1], deadline: [2009, 12], type: 'coverage', target: 0.28, reward: 58000, title: '覆盖大开罗近三成人口', desc: '步行 15 分钟可达地铁或轻轨车站的人口不低于全图人口的 28%。' },
      { id: 'cr6', appear: [2004, 1], deadline: [2014, 12], type: 'connect', reward: 54000, title: '东进新核：阿塔巴、阿巴西亚到赫利奥波利斯', desc: '开辟东西骨干大线，把老城阿塔巴、阿巴西亚、开罗体育场与赫利奥波利斯串成一线。', anchors: [sa('阿塔巴'), sa('阿巴西亚'), sa('开罗体育场'), sa('赫利奥波利斯')] },
      { id: 'cr7', appear: [2010, 1], deadline: [2020, 12], type: 'connect', reward: 56000, title: '东北超级门户：赫利奥波利斯到阿德利·曼苏尔与机场', desc: '打通开罗国际机场与东北超级综合枢纽。连接赫利奥波利斯、千屋广场、开罗机场 T2/T3 与阿德利·曼苏尔。', anchors: [sa('赫利奥波利斯'), sa('千屋广场'), sa('开罗机场 T2/T3'), sa('阿德利·曼苏尔')] },
      { id: 'cr8', appear: [2014, 1], deadline: [2024, 12], type: 'connect', reward: 54000, title: '穿扎马雷克西进因巴巴', desc: '从市中心纳赛尔下穿尼罗河与扎马雷克岛直抵西北大住区。连接纳赛尔、萨法·赫加齐（扎马雷克）、基特卡特与因巴巴。', anchors: [sa('纳赛尔'), sa('萨法·赫加齐（扎马雷克）'), sa('基特卡特'), sa('因巴巴')] },
      { id: 'cr9', appear: [2016, 1], deadline: [2026, 12], type: 'connect', reward: 58000, title: '直通吉萨大金字塔与大埃及博物馆', desc: '沿金字塔大道把吉萨西岸与世界奇迹相连。连接吉萨、金字塔大道西段与大埃及博物馆。', anchors: [sa('吉萨'), anchor('吉萨金字塔', 29.9850, 31.1420, 4), anchor('大埃及博物馆', 29.9949, 31.1230, 4)] },
      { id: 'cr10', appear: [2017, 1], deadline: [2026, 12], type: 'connect', reward: 60000, title: '东进新开罗 90 街与新首都走廊', desc: '可用高速轻轨（LRT）或地铁把开罗体育场、新开罗 90 街与纳尔吉斯接入线网，承接沙漠新城超级客流。', anchors: [sa('开罗体育场'), sa('新开罗 90 街'), sa('纳尔吉斯（新开罗）')] },
      { id: 'cr11', appear: [2019, 1], deadline: [2026, 12], type: 'connect', reward: 56000, title: '西岸南北新弧：巴什提尔站到尼罗河谷与开罗大学', desc: '打通上埃及新火车站巴什提尔与穆罕迪辛、开罗大学的快捷换乘走廊。连接基特卡特、尼罗河谷、阿盟大街与开罗大学。', anchors: [sa('基特卡特'), sa('尼罗河谷'), sa('阿盟大街'), sa('开罗大学')] },
    ].map(function (t) { if (t.anchors) t.anchors = t.anchors.filter(Boolean); return t; }),
    dynTasks: [
      { id: 'crd1', from: [1990, 1], to: [2020, 12], type: 'connect', months: 36, reward: 42000, title: '老城文化走廊：萨拉丁城堡与爱资哈尔', desc: '伊斯兰开罗古迹云集但窄巷拥堵。用地下线连接阿塔巴、爱资哈尔大学与萨拉丁城堡。', anchors: [sa('阿塔巴'), anchor('萨拉丁城堡', 30.0320, 31.2600, 4), sa('爱资哈尔大学')] },
      { id: 'crd2', from: [2005, 1], to: [2025, 12], type: 'connect', months: 36, reward: 44000, title: '马阿迪到纳斯尔城东翼联络', desc: '南部马阿迪与东翼纳斯尔城之间缺乏切向轨道。连接马阿迪、国际展区与赫利奥波利斯。', anchors: [sa('马阿迪'), sa('国际展区'), sa('赫利奥波利斯')] },
      { id: 'crd3', from: [2015, 1], to: [2026, 12], type: 'connect', months: 36, reward: 46000, title: '跨城轻轨：阿德利·曼苏尔到新开罗', desc: '把东北超级枢纽与东部新开罗 90 街直接联通，助力新行政首都通勤。', anchors: [sa('阿德利·曼苏尔'), sa('开罗机场 T2/T3'), sa('新开罗 90 街')] },
    ].map(function (t) { t.anchors = t.anchors.filter(Boolean); return t; }),
    taskNote: '历史主题任务参考大开罗 1980 年起的发展脉络（1 号线南北脊梁、2 号线首穿尼罗河、3 号线东西贯通至阿德利·曼苏尔与扎马雷克、4 号线直抵大埃及博物馆、新开罗轻轨），不要求复刻真实线位。',
    scenarios: [
      { id: 'cr-sc1', theme: '开罗：穿河双岸', title: '掘穿尼罗河连起开罗与吉萨', type: 'budgetConnect', from: [1985, 1], to: [2005, 12], months: 60, rewardMonths: 3, budgetX: 1.65,
        anchors: [['萨达特（解放广场）', 3], ['开罗歌剧院', 3], ['开罗大学', 3], ['吉萨', 3]],
        desc: '宽阔的尼罗河与格齐拉岛把开罗与吉萨西岸一分为二。用有限预算在冲积层下修通穿河轨道，将解放广场、格齐拉岛、开罗大学与吉萨连成一体。',
        tips: ['借道格齐拉岛（开罗歌剧院）分两跨穿过尼罗河，并顺带覆盖岛上核心地标', '萨达特（解放广场）与既有南北轴线共站换乘可最大化跨河客流', '避开老城重考古核心区以控制额外调查保护费'] },
      { id: 'cr-sc2', theme: '开罗：黄金三角', title: '解放广场—拉美西斯—阿塔巴核心换乘', type: 'xferHub', from: [1986, 1], to: [2012, 12], months: 66, rewardMonths: 3, target: 4,
        desc: '大开罗日客流高达数百万，必须依托市中心换乘黄金三角分散压力。全网建成至少 4 座换乘站，其中一座设在萨达特（解放广场）一带。',
        tips: ['在萨达特（解放广场）、烈士（拉美西斯）与阿塔巴形成三角换乘分流', '东西干线与南北干线分层交叉，避免单一枢纽过度拥挤', '大编组 8–9 节宽体列车能轻松消化千万古都的高峰大客流'] },
    ],
    dataNote: [
      ['真实地理', 'hist', '尼罗河与格齐拉岛/罗达岛水系、道路、开罗环城高速、埃及国铁走廊、保护区与 124 座真实地铁/铁路站名来自 OpenStreetMap（© OpenStreetMap 贡献者，ODbL 1.0），按 250 m 网格投影并转为简体中文。'],
      ['史实参考', 'hist', '1987 非洲首条地铁 1 号线背景、1988 新开罗歌剧院、1992 开罗地震、1996—2000 2 号线穿尼罗河、2000 新开罗、2009 开罗机场 T3、2015 新行政首都与轻轨、2020 阿德利·曼苏尔与 2024 大埃及博物馆。'],
      ['估算', 'est', '1980 年人口与就业分布、增长曲线、简化后的埃及镑通胀曲线、开罗公汽与小巴比重、机场与国铁客流、造价、拨款、票价与经营参数。'],
      ['模拟', 'sim', '2026 年之后的发展、居民出行选择、道路拥堵、客流与财政结果。真实的开罗地铁与新首都轻轨不会自动出现。'],
      ['', '', '本图为非商业社区改版地图，模拟结果不得作为真实开罗交通规划预测。'],
    ],
    // 线路配色参考开罗地铁（1 蓝、2 红、3 绿、4 紫/橙）与新首都轻轨
    lineColorsNice: ['#0072bc', '#d62828', '#009e49', '#e67e22', '#7b4397', '#00acc1', '#f5b800', '#e6186c', '#5d4037', '#2e7d32'],
  };

  data.places = (G.places || []).map(function (p) { return [p[0], p[1], p[2], p[3]]; });
  for (const lm of data.landmarks) lm.real = true;

  const KM_YEAR = [[1980, 5.2], [1988, 6.2], [1996, 6.8], [2005, 7.2], [2012, 5.8], [2016, 8.2], [2023, 9.0], [2035, 8.5], [2050, 8.5]];
  const grantBase = YEARS.map(function (y) { return [y, +(U.interp(KM_YEAR, y) / 12 * 2200 * level(y, COST_PREM)).toPrecision(4)]; });

  (CM.MAP_LIST = CM.MAP_LIST || []).push({
    id: 'cr', name: '开罗', title: '开罗 · 1980', sub: '真实地理 · 1980 年起 · 埃及镑 · 地铁与新首都轻轨 · 社区扩展',
    desc: '从 1980 年非洲第一条地铁诞生前夜的大开罗开始：打通赫勒万至迈尔季南北脊梁、盾构下穿宽阔尼罗河与格齐拉岛，在伊斯兰老城与法老遗址的重重考古约束中向前掘进，2015 年起解锁市域轻轨驶向开罗国际机场、新开罗与大埃及博物馆。',
    facts: [['范围', '39 km × 37 km'], ['起始', '1980 年'], ['人口', '约 760 万'], ['货币', '埃及镑（EGP）'], ['制式', '地铁 + 轻轨（2015）'], ['模式', '经营挑战 / 自由建造']],
    modes: ['challenge', 'free'], kind: 'real', mapVersion: 1,
    region: '埃及', tagline: '尼罗河畔千万古都，从非洲首条地铁到新首都轻轨', difficulty: 3, tags: ['无地铁开局', '穿尼罗河', '重度考古', '地铁与轻轨', '社区扩展'],
    intro: '1980 年的大开罗坐落尼罗河畔与沙漠边缘，已聚集七百六十万居民，却尚未拥有非洲第一条地铁。解放广场与拉美西斯站车流如织，西岸矗立着四千五百年的吉萨大金字塔，东侧伊斯兰开罗古迹密布、地下考古遗存重重。你将从零构筑 8–9 节大运量地铁骨干、下穿尼罗河连接扎马雷克与吉萨、应对 1992 年地震与埃及镑通胀起伏，并于 2015 年起解锁高速市域轻轨（LRT）衔接开罗国际机场、新开罗第五定居点、大埃及博物馆与东缘新行政首都。',
    features: [
      ['bridge', '尼罗河穿河与格齐拉岛', '宽阔尼罗河与江心岛将大开罗东西分隔，跨河盾构一举贯通解放广场与吉萨'],
      ['building', '伊斯兰老城与法老古都重度考古', '历史开罗与吉萨地下施工高频触发考古发现，在保护遗产的同时带动观光热潮'],
      ['train', '地铁 + 2015 新首都高速轻轨（LRT）', '8–9 节大运量地铁消化千万级核心客流，2015 解锁 120 km/h 轻轨挺进沙漠新城'],
      ['plane', '开罗国际机场与吉萨大埃及博物馆', '图内开罗机场三跑道与 T1/T2/T3 三维航站楼，西南坐落大金字塔与大埃及博物馆'],
    ],
    highlights: [[1987, '非洲首条地铁（1 号线）背景'], [1992, '开罗 5.8 级地震'], [1996, '2 号线首穿尼罗河'], [2000, '新开罗启动开发'], [2009, '开罗机场 T3 启用'], [2015, '新首都轻轨（LRT）解锁'], [2020, '阿德利·曼苏尔超级枢纽'], [2024, '大埃及博物馆开放']],
    geo: G, data: data,
    cfg: {
      W: 156, H: 148, ZONE: 4, START: { y: 1980, m: 1, d: 1, minute: 360 },
      systems: {
        list: ['metro', 'lrt'], def: 'metro',
        metro: { name: '地铁', short: '地铁', tip: '大运量、8–9 节长编组干线地铁：应对大开罗千万级客流与穿尼罗河的主力' },
        lrt: { name: '新首都轻轨（LRT）', short: '轻轨', tip: '最高 120 km/h 的现代市域电动轻轨：高架与地面造价远低于地下地铁，适合新开罗、机场与东缘新首都快速走廊', from: 2015, types: ['surface', 'elevated'], carsBySize: { S: 2, M: 4, L: 6, XL: 6 }, carCap: 220, vmaxK: 1.0, dwell: 22, maxKmh: 120, track: { surface: 0.42, elevated: 0.62 }, station: { surface: 0.34, elevated: 0.48 }, stationOps: 0.46, minRK: 0.45 },
      },
      workWeek: { sat: [[1980, 0.7], [2000, 0.55], [2020, 0.45]], school: [[1980, 0.5], [2010, 0.3]] },
      growth: Object.assign({}, CM.CFG.growth, {
        popCurve: [[1980, 7.60e6], [1986, 9.20e6], [1996, 11.8e6], [2006, 14.5e6], [2015, 17.6e6], [2020, 19.6e6], [2026, 21.8e6], [2035, 24.5e6], [2050, 27.5e6], [2300, 29.0e6]],
        histEnd: 2026,
        jobsRatio: [[1980, 0.34], [1995, 0.36], [2010, 0.38], [2026, 0.40]],
      }),
      money: { code: 'EGP', unit: '埃及镑', wan: '万埃及镑', yi: '亿埃及镑', sym: 'E£' },
      econBase: 1980,
      cost: Object.assign({}, CM.CFG.cost, {
        trackPerKm: { underground: 2200, surface: 520, elevated: 980 },
        riverPerKm: { underground: 3800, surface: 2100, elevated: 2300 },
        hillPerKm: 800, protectedPerKm: 950,
        station: { underground: { S: 1600, M: 2600, L: 4200 }, elevated: { S: 650, M: 1000, L: 1600 }, surface: { S: 360, M: 580, L: 920 } },
        demolishPerCell: 3600,
        inflation: COST_INFL,
      }),
      ops: Object.assign({}, CM.CFG.ops, { carKmCost: 0.00018, stationDaily: { S: 0.16, M: 0.28, L: 0.48 }, inflation: OPS_INFL }),
      fareDefault: { mode: 'flat', flat: 0.15, dist: false }, fareRange: { min: 0, max: 1.0, step: 0.01, scale: true },
      economy: Object.assign({}, CM.CFG.economy, {
        startFunds: 38000, grantBase: grantBase, debtLimit: -26000, rewardScale: 0.14,
        bonds: { local: { rate: [[1980, 0.09], [1995, 0.11], [2008, 0.10], [2017, 0.16], [2021, 0.11], [2024, 0.18], [2035, 0.10]], quotaMonths: 6, capMonths: 30 }, ct: { spread: 0.018, quotaMonths: 4, capMonths: 18 }, term6: 0.005 },
      }),
      choice: Object.assign({}, CM.CFG.choice, {
        carAccess: 6.5,
        vot: nominal([[1980, 0.75], [1995, 0.92], [2010, 1.15], [2025, 1.28], [2050, 1.65]], YEARS),
        carCostPerKm: nominal([[1980, 0.06], [1995, 0.068], [2010, 0.078], [2025, 0.092], [2050, 0.10]], YEARS),
        parking: nominal([[1980, 0.03], [1995, 0.08], [2010, 0.20], [2025, 0.35], [2050, 0.45]], YEARS),
        occupancy: [[1980, 2.8], [1995, 2.2], [2010, 1.8], [2025, 1.6], [2050, 1.5]],
        hoRate: [[1980, 0.22], [2000, 0.28], [2020, 0.34], [2050, 0.40]],
        workerRate: [[1980, 0.32], [2000, 0.35], [2020, 0.37], [2050, 0.40]],
        distDecayHW: [[1980, 5.2], [2000, 6.8], [2020, 8.4], [2040, 9.2]],
        distDecayHO: [[1980, 2.5], [2000, 3.4], [2020, 4.2], [2040, 4.8]],
        purposeShare: { sc: [[1980, 0.26], [2005, 0.24], [2025, 0.22]], md: [[1980, 0.06], [2020, 0.08]], lz: [[1980, 0.20], [2005, 0.24], [2025, 0.28]] },
      }),
      road: Object.assign({}, CM.CFG.road, { capGrowth: [[1980, 0.85], [1995, 1.15], [2010, 1.38], [2022, 1.72], [2040, 1.85]] }),
      macro: {
        area: '地图范围（大开罗市区、吉萨、舒卜拉海迈、赫勒万与新开罗）', region: '埃及',
        gdp0: 1450000, revRatio: [[1980, 0.10], [2000, 0.11], [2018, 0.125], [2040, 0.13]], revElastic: 1.3,
        prod: [[1980, 0.032], [1992, 0.026], [2005, 0.034], [2012, 0.015], [2018, 0.030], [2025, 0.025], [2045, 0.022]],
        infl: EG_INFL, longRun: { infl: LONG_INFL }, histEnd: 2026,
        struct: { trade: 0.65, fin: 0.48, ind: 0.52, tour: 0.85, prop: 0.72 },
        events: [
          { id: 'cr_quake92', y: 1992, m: 10, kind: 'local', scope: '本地', title: '1992 年开罗地震', desc: '老城建筑受损导致短期震荡，随后城市修缮与基建投资回升。', lv: [-0.012, -0.004, 0.004, 0] },
          { id: 'eg_reform2004', y: 2004, m: 7, kind: 'boom', scope: '全国', title: '经贸改革与外资涌入', desc: '关税下调、新开罗地产与旅游业全面升温，经济保持高速增长。', lv: [0.015, 0.022, 0.024, 0.018, 0] },
          { id: 'gfc2008', y: 2008, m: 9, scale: 0.65 },
          { id: 'eg_2011', y: 2011, m: 2, kind: 'policy', scope: '全国', title: '2011 政治转型与旅游回落', desc: '国际游客与投资显著下滑，数年后随大型基础设施计划重启复苏。', lv: [-0.025, -0.02, -0.015, -0.005, 0] },
          { id: 'eg_float2016', y: 2016, m: 11, kind: 'fin', scope: '全国', title: '埃及镑汇率改革与新都基建', desc: '汇率自由浮动推升通胀，同时主权融资与新行政首都超级基建拉动增长。', lv: [-0.01, 0.008, 0.016, 0.012, 0] },
          { id: 'covid2020', y: 2020, m: 3, scale: 0.8 },
          { id: 'eg_fx2023', y: 2023, m: 3, kind: 'fin', scope: '全国', title: '汇率再调整与高通胀压力', desc: '输入性通胀与利率走高，随后外资协议与旅游回暖推动企稳。', lv: [-0.012, -0.01, 0.004, 0] },
        ],
      },
    },
    cam: { cx: 66, cy: 56, zoom: 15 },
  });
})(window.CM);
