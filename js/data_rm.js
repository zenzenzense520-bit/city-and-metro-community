'use strict';
// 罗马 · 1970 场景（非商业社区改版）。地理来自 OpenStreetMap（geo_rm.js，现代数据，含第勒尼安海海岸线、台伯河与阿涅内河），
// 覆盖 37 km × 32 km（罗马历史中心与奥勒良城墙、梵蒂冈、特拉斯提弗列、EUR 新城、蒂布尔蒂纳、电影城、琴托切莱、奥斯蒂亚海滨、
// 菲乌米奇诺国际机场与钱皮诺机场）。
// 本文件补充 1970 年开局接管意大利首条地铁——1955 年通车的罗马 B 线核心段（特米尼—劳伦蒂纳 9 站）、地铁 + ATAC 百年有轨电车（tram 制式）、
// 永恒之城极重度地下考古与梵蒂冈/斗兽场历史中心保护、意大利里拉 → 2002 欧元货币改革（1936.27:1）、
// 1990 意大利之夏世界杯与 2000 天主教大禧年、图内 FCO/CIA 双国际机场、本地节庆「圣彼得与圣保禄节」。
(function (CM) {
  const G = CM.GEOS && CM.GEOS.rm; if (!G) return;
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

  // ---------------- 意大利通胀曲线与 2002 欧元转换（1 EUR = 1936.27 ITL） ----------------
  // 1970 年罗马地铁单程约 100 里拉，经 1970–1980 年代高通胀累计约 15 倍至 2001 年约 1500 里拉，
  // 2002 年 1 月按 1936.27:1 切换欧元后单程票价恰好约 €0.77，2025 年落至约 €1.4–1.5（高度贴合史实 BIT 票价）
  const IT_R = [
    // 1970–1979
    0.050, 0.048, 0.057, 0.108, 0.191, 0.170, 0.168, 0.170, 0.121, 0.148,
    // 1980–1989
    0.212, 0.178, 0.165, 0.147, 0.108, 0.092, 0.059, 0.047, 0.050, 0.063,
    // 1990–1999
    0.065, 0.063, 0.053, 0.046, 0.041, 0.052, 0.040, 0.020, 0.020, 0.017,
    // 2000–2009（2002.1 欧元现钞流通）
    0.025, 0.028, 0.025, 0.027, 0.022, 0.020, 0.021, 0.018, 0.033, 0.008,
    // 2010–2019
    0.015, 0.028, 0.030, 0.012, 0.002, 0.000, -0.001, 0.012, 0.011, 0.006,
    // 2020–2026
    -0.001, 0.019, 0.082, 0.057, 0.012, 0.018, 0.018,
  ];
  const IT_INFL = IT_R.map(function (r, i) { return [1970 + i, r]; });
  const LONG_INFL = 0.02;
  const COST_PREM = 0.008, OPS_PREM = 0.007;
  const COST_INFL = IT_R.map(function (r, i) { return [1970 + i, r + COST_PREM]; }).concat([[2027, LONG_INFL + COST_PREM]]);
  const OPS_INFL = IT_R.map(function (r, i) { return [1970 + i, r + OPS_PREM]; }).concat([[2027, LONG_INFL + OPS_PREM]]);
  const level = function (y, prem) {
    let f = 1;
    for (let t = 1970; t < y; t++) f *= 1 + (t - 1970 < IT_R.length ? IT_R[t - 1970] : LONG_INFL) + (prem || 0);
    return f;
  };
  const nominal = function (real, years, prem) { return years.map(function (y) { return [y, +(U.interp(real, y) * level(y, prem || 0)).toPrecision(4)]; }); };
  const YEARS = []; for (let y = 1970; y <= 2026; y += 2) YEARS.push(y); YEARS.push(2030, 2050);

  // 关键功能多边形
  const R4 = function (n, s, w, e) { return poly([[n, w], [n, e], [s, e], [s, w]]); };
  const FCO_AIR = R4(41.8490, 41.7780, 12.2160, 12.2820);
  const CIA_AIR = R4(41.8120, 41.7870, 12.5830, 12.6090);
  const BORGHESE = R4(41.9200, 41.9085, 12.4770, 12.4970);
  const APPIA_PARK = poly([[41.8720, 12.5020], [41.8720, 12.5480], [41.8180, 12.5650], [41.8180, 12.5120]]);
  const VATICAN = R4(41.9085, 41.8985, 12.4450, 12.4620);
  const HISTORIC_RM = poly([[41.9145, 12.4630], [41.9145, 12.5160], [41.8760, 12.5160], [41.8760, 12.4630]]);
  const PRATI_PARIOLI = R4(41.9460, 41.9060, 12.4440, 12.5150);
  const TRASTEVERE = R4(41.8980, 41.8480, 12.4350, 12.4820);
  const EUR_DIST = R4(41.8500, 41.8120, 12.4480, 12.4980);
  const TIBURTINA = R4(41.9500, 41.9020, 12.5160, 12.6050);
  const CENTOCELLE = R4(41.9020, 41.8620, 12.5160, 12.6420);
  const TUSCOLANO = R4(41.8820, 41.8320, 12.5080, 12.6250);
  const AURELIO_W = R4(41.9300, 41.8700, 12.3750, 12.4550);
  const MONTESACRO = R4(41.9750, 41.9280, 12.4980, 12.5950);
  const OSTIA_COAST = R4(41.7750, 41.7050, 12.2480, 12.3650);
  const FIERA_ROMA = R4(41.8250, 41.7920, 12.3000, 12.3520);

  // 背景交通：列奥纳多机场快线、罗马—奥斯蒂亚海滨铁路与城际环线
  const BG_LINES = [
    { id: 'rm_leonardo', kind: 'rail', name: '列奥纳多快线（特米尼—菲乌米奇诺机场）', color: '#c62828', speed: 92, head: [[1990.5, 30], [2015, 15]], y0: [1990, 5],
      stops: [['罗马特米尼站', ...rlAt('罗马特米尼站', 41.9009, 12.5020)], ['菲乌米奇诺机场', ...rlAt('菲乌米奇诺机场', 41.7930, 12.2524)]] },
    { id: 'rm_fl1', kind: 'rail', name: '机场与城际 FL1 线（蒂布尔蒂纳—奥斯蒂恩塞—机场）', color: '#0077b6', speed: 76, head: [[1994, 20], [2012, 15]], y0: [1994, 1],
      stops: [['罗马蒂布尔蒂纳站', ...rlAt('罗马蒂布尔蒂纳站', 41.9112, 12.5315)], ['罗马奥斯蒂恩塞站', ...rlAt('罗马奥斯蒂恩塞站', 41.8720, 12.4848)], ['特拉斯提弗列站', ...rlAt('特拉斯提弗列站', 41.8725, 12.4660)], ['罗马会展中心', ...ll(41.8099, 12.3188)], ['菲乌米奇诺机场', ...rlAt('菲乌米奇诺机场', 41.7930, 12.2524)]] },
    { id: 'rm_lido', kind: 'rail', name: '罗马—奥斯蒂亚海滨铁路（Metromare）', color: '#1565c0', speed: 68, head: [[1970, 20], [2005, 15]],
      stops: [['圣保罗门', ...stAt('圣保罗门', 41.8754, 12.4816)], ['EUR 马利亚纳', ...stAt('EUR 马利亚纳', 41.8395, 12.4633)], ['古奥斯蒂亚', ...stAt('古奥斯蒂亚', 41.7563, 12.3022)], ['奥斯蒂亚海滨中心', ...stAt('奥斯蒂亚海滨中心', 41.7332, 12.2842)]] },
  ];

  const data = {
    traits: [
      { use: 'archaeo', level: 'heavy', star: true, icon: 'building', label: '永恒之城 · 极重度地下考古',
        text: '罗马地下层层叠压着古罗马帝国、共和国与中世纪遗址：历史中心掘进极易触发考古发现并缴纳高额调查保护费，但发现的珍贵遗址也会长期带动旅游客流',
        regions: ['historic_center', 'vatican', 'trastevere'],
        why: '罗马地铁 C 线在圣乔瓦尼站与梅特罗尼亚门站先后发掘出古罗马大型兵营与贵族庭院，造就了世界独一无二的「地下考古博物馆车站」，也是罗马建地铁极其缓慢昂贵的根本原因。' },
      { use: 'conserve', level: 'heavy', star: true, icon: 'building', label: '奥勒良城墙与梵蒂冈世界遗产保护',
        text: '斗兽场、万神殿、特莱维喷泉与梵蒂冈圣彼得大教堂周边严禁地面高架，地下隧道与车站造价显著上浮',
        regions: ['historic_center', 'vatican'],
        guards: ['rm_colosseum', 'rm_stpeter', 'rm_pantheon', 'rm_trevi', 'rm_castel'],
        why: '罗马历史中心与梵蒂冈全城列入 UNESCO 世界遗产，干线地铁必须深埋地下以避开文物地基，路面则以 ATAC 有轨电车接驳。' },
      { use: 'megaEvent', level: 'mid', star: true, icon: 'stadium', label: '1990 意大利之夏世界杯与 2000 大禧年',
        text: '1984 获世界杯主办权后拨款增加，奥林匹克球场、列奥纳多机场快线与 B 线北延加速建设；2000 年天主教大禧年更吸引数千万全球朝圣客流涌向梵蒂冈',
        bid: { y: 1984, m: 5, title: '意大利获得 1990 年世界杯主办权', desc: '罗马奥林匹克体育场将举办 1990 世界杯决赛！城市铁路、菲乌米奇诺机场快线与地铁延伸获得国家基建拨款。' },
        open: [1990, 6],
        foresight: { id: 'rm-wc90', level: 'light', at: 'rm_olimpico', ym: [1990, 6], before: 1989, r: 7, region: 'prati_parioli', title: '1990 世界杯在罗马奥林匹克球场开赛',
          hit: '《意大利之夏》响彻罗马奥林匹克球场，早已通达北城的{st}站让数万球迷顺畅进场。',
          miss: '1990 世界杯决赛在罗马打响，但奥林匹克球场周边缺少地铁直达，只能靠临时电车与接驳巴士分流。' },
        why: '1990 世界杯催生菲乌米奇诺机场铁路与奥林匹克球场翻新；2000 年天主教大禧年吸引逾两千五百万朝圣者，推动 A 线西延至巴蒂斯蒂尼。' },
      { use: 'newDistrict', icon: 'building', label: 'EUR 商务新城、蒂布尔蒂纳高铁与新会展',
        text: '城南大理石方阵 EUR 新城、2011 年启用的蒂布尔蒂纳高铁门户与通往机场途中的罗马新会展中心成为老城外三大增长极',
        why: '罗马严控历史中心高度与开发，现代写字楼与高铁枢纽主要向南翼 EUR 与东北翼蒂布尔蒂纳疏解。' },
      { use: 'foresight', level: 'light', icon: 'flag', label: '蒂布尔蒂纳高铁门户提前布局',
        id: 'rm-tiburtina', at: 'rm_tiburtina', ym: [2011, 11], before: 2009, r: 6, region: 'tiburtina', title: '罗马蒂布尔蒂纳高铁新枢纽落成',
        hit: '横跨铁道的现代玻璃桥梁车站——蒂布尔蒂纳高铁站正式启运，早已衔接的{st}站让南北高铁旅客一步换乘进城。',
        miss: '蒂布尔蒂纳跃升意大利红箭高铁主枢纽，但周边轨网换乘仍显吃紧。',
        why: '2011 年 11 月改建完成的罗马蒂布尔蒂纳站成为南北高铁（米兰—罗马—那不勒斯）核心贯通枢纽。' },
      { use: 'currency', label: '意大利里拉 → 2002 年欧元', why: '1970 年以意大利里拉（ITL）记账，历经 1970—1980 年代高通胀后，2002 年 1 月按 1 EUR = 1936.27 ITL 自动切换为欧元。' },
      { use: 'crossing', label: '台伯河与阿涅内河', why: '蜿蜒的台伯河将梵蒂冈、特拉斯提弗列与历史中心隔开，过河段需加计水下/桥梁造价。' },
      { use: 'scenic', label: '古阿皮亚大道考古公园与博尔盖塞公园', why: '两千年历史的古阿皮亚大道遗址带与博尔盖塞别墅公园严禁普通开发。' },
      { use: 'tourism', icon: 'camera', label: '斗兽场、梵蒂冈、万神殿与电影城',
        text: '古罗马斗兽场、梵蒂冈圣彼得大教堂、西班牙广场、特莱维喷泉与圣天使堡全年吸引千万级世界游客，6 月 29 日圣彼得与圣保禄节更有河畔烟花',
        why: '罗马是全球最具历史文化吸引力的旅游首都之一，旅游客流占比极高。' },
      { use: 'finance', flavor: 'it' },
    ],
    city: '罗马', festivals: ['sanpietro', 'christmas', 'nye'],
    riverName: '台伯河', seaName: '第勒尼安海', hsrYear: 2006,
    roadsAtStart: true,
    stages: [[1980, '唯有 B 线的永恒之城'], [1990, 'A 线贯通与意大利之夏'], [2002, '大禧年朝圣与欧元时代'], [2015, '高铁门户与考古 C 线']], stageLast: '永恒之城新篇章',
    eras: [
      { id: 'rm-e1', from: 1970, name: '唯有 B 线的永恒之城', tag: '史实',
        summary: '史实：1970 年的罗马已拥有 1955 年通车的意大利第一条地铁（B 线：特米尼—斗兽场—EUR—劳伦蒂纳 9 站），但东西向 A 线尚在漫长考古施工中；狭窄古城与小摩托挤满台伯河两岸。估算：市中心就业稠密，东翼图斯科拉诺、琴托切莱与城南 EUR 人口迅速膨胀。',
        grow: { pop: { historic_center: 0.65, tuscolano: 1.65, centocelle: 1.75, tiburtina: 1.55, eur_dist: 1.5, aurelio_w: 1.55, montesacro: 1.6, ostia_coast: 1.55 },
          jobs: { historic_center: 1.25, eur_dist: 1.65, prati_parioli: 1.35, tiburtina: 1.45, tuscolano: 1.3 } },
        demand: { decayHW: 0.94 },
        corridors: [{ a: 'tuscolano', b: 'historic_center', f: 1.3 }, { a: 'aurelio_w', b: 'historic_center', f: 1.25 }, { a: 'eur_dist', b: 'historic_center', f: 1.2 }],
        goals: [{ id: 'rm-g1', type: 'connect', months: 48, reward: 58000, title: '罗马 A 线：梵蒂冈到特米尼与圣乔瓦尼', desc: '罗马急需第二条核心干线串起梵蒂冈与古城！连接奥塔维亚诺（梵蒂冈）、西班牙广场、特米尼与圣乔瓦尼。', anchors: [sa('奥塔维亚诺（梵蒂冈）'), sa('西班牙广场'), sa('特米尼'), sa('圣乔瓦尼')].filter(Boolean) }] },
      { id: 'rm-e2', from: 1982, name: '意大利之夏与南北扩张', tag: '史实',
        summary: '史实：1980 年代 A 线橙色列车通车并向东南延至电影城与阿纳尼纳，1990 年罗马承办世界杯决赛并开通菲乌米奇诺机场铁路与 B 线北延至蒂布尔蒂纳、雷比比亚。估算：大环城高速（GRA）外围与奥斯蒂亚海滨住区继续成长，意大利里拉经历高通胀。',
        grow: { pop: { historic_center: 0.55, centocelle: 1.6, tuscolano: 1.5, tiburtina: 1.6, montesacro: 1.55, ostia_coast: 1.65, fiumicino: 1.7, ciampino: 1.6 },
          jobs: { eur_dist: 1.7, tiburtina: 1.65, historic_center: 1.25, tuscolano: 1.35 } },
        demand: { sh: 1.05, lz: 1.12, decayHW: 1.02 },
        corridors: [{ a: 'tiburtina', b: 'historic_center', f: 1.25 }, { a: 'centocelle', b: 'historic_center', f: 1.25 }] },
      { id: 'rm-e3', from: 1999, name: '2000 大禧年、欧元与高铁时代', tag: '史实',
        summary: '史实：2000 年天主教大禧年迎来两千五百万全球朝圣游客，2002 年意大利里拉按 1936.27:1 切换欧元，2006 年罗马新会展中心与罗马—那不勒斯高铁投运，2011 年蒂布尔蒂纳高铁枢纽落成，2012 年 B1 支线通达金谷与约尼奥。估算：旅游与空港客流强劲走高。',
        grow: { pop: { centocelle: 1.45, montesacro: 1.45, aurelio_w: 1.4, fiumicino: 1.75, ostia_coast: 1.45, historic_center: 0.7 },
          jobs: { eur_dist: 1.55, tiburtina: 1.85, fiera_roma: 2.6, historic_center: 1.3 } },
        demand: { lz: 1.2, hub: 1.16, decayHW: 1.06 },
        corridors: [{ a: 'fiera_roma', b: 'eur_dist', f: 1.2 }, { a: 'montesacro', b: 'tiburtina', f: 1.25 }] },
      { id: 'rm-e4', from: 2014, name: '全自动考古 C 线与 2025 新禧年', tag: '史实',
        summary: '史实：2014—2018 年全自动无人驾驶 C 线自东郊延至圣乔瓦尼并挖出震惊世界的古罗马地下兵营，2025 年迎来新一轮天主教禧年与斗兽场/威尼斯广场考古大站冲刺。估算：市中心高密度文物旅游与东郊通勤并行增长。',
        grow: { pop: { centocelle: 1.4, fiumicino: 1.55, tiburtina: 1.4, ostia_coast: 1.3 },
          jobs: { tiburtina: 1.5, eur_dist: 1.45, historic_center: 1.25, fiera_roma: 1.5 } },
        demand: { lz: 1.22, hub: 1.18, decayHW: 1.08 },
        corridors: [{ a: 'centocelle', b: 'historic_center', f: 1.3 }],
        goals: [{ id: 'rm-g2', type: 'connect', months: 48, reward: 64000, title: '考古奇迹 C 线：东郊直抵斗兽场与威尼斯广场', desc: '为庞大的东部琴托切莱住区开辟第三条大运量干线。连接琴托切莱公园、皮涅托、圣乔瓦尼、斗兽场与威尼斯广场。', anchors: [sa('琴托切莱公园'), sa('皮涅托'), sa('圣乔瓦尼'), sa('斗兽场'), sa('威尼斯广场')].filter(Boolean) }] },
      { id: 'rm-e5', from: 2027, name: '模拟未来', tag: '模拟',
        summary: '模拟：此后的发展按模型推演，不代表真实历史。估算：永恒之城继续平衡古迹保护与都市圈快速轨网。',
        grow: { pop: { fiumicino: 1.35, centocelle: 1.25, tiburtina: 1.25 }, jobs: { tiburtina: 1.35, eur_dist: 1.35 } },
        demand: { lz: 1.18, hub: 1.15 } },
    ],
    bg: {
      name: '罗马城际与海滨铁路', share: [[1970, 0]], speed: [[1970, 62]], wait: [[1970, 14]], maxShare: 0.80, waitCap: 25,
      fares: { rail: nominal([[1970, 140], [1995, 190], [2020, 220]], YEARS) }, lines: BG_LINES,
    },
    briefing: {
      lead: '1970 年的罗马拥有两千七百年历史，地下处处是帝国遗址，整座首都却只有 1955 年通车的 B 线核心段（特米尼—斗兽场—EUR—劳伦蒂纳 9 站）。你在历史中心与梵蒂冈的每一次地下掘进都可能触发重度考古发现与高额文保费用，但同时也能善用低造价的 ATAC 有轨电车穿行地面街区！从 1980 年代 A 线、1990 意大利之夏世界杯、2000 大禧年朝圣、2002 里拉换欧元，一路修向菲乌米奇诺与钱皮诺双国际机场和东郊 C 线！',
      modes: [
        ['train', '既有罗马 B 线（9 站）', '1955 年通车的特米尼—斗兽场—金字塔—EUR 费米—劳伦蒂纳段已在运营，可向北延往蒂布尔蒂纳与雷比比亚。'],
        ['tram', 'ATAC 百年有轨电车（开局可用）', '在重度考古与古迹林立的古城，地面有轨电车能完美绕开昂贵深埋隧道，串起特拉斯提弗列、威尼斯广场与梵蒂冈外缘。'],
        ['rail', '特米尼与蒂布尔蒂纳高铁枢纽', '1990 启用列奥纳多机场快线，2011 蒂布尔蒂纳变身南北红箭高铁大枢纽。'],
        ['plane', '菲乌米奇诺（FCO）与钱皮诺（CIA）双机场', '西海岸达·芬奇国际机场与东南钱皮诺机场均在图内，西南更可通往第勒尼安海滨奥斯蒂亚。'],
      ],
    },
    airport: null,
    linkRoadYears: true,
    lockEnclaves: true,
    // 罗马双机场跑道（OSM 实测）：菲乌米奇诺 FCO（16R/34L, 16L/34R, 07/25）与钱皮诺 CIA（15/33）
    runways: [
      { a: ll(41.81552, 12.22636), b: ll(41.78201, 12.24041), from: 1970 },
      { a: ll(41.81248, 12.27551), b: ll(41.84592, 12.26155), from: 1974 },
      { a: ll(41.79933, 12.23221), b: ll(41.80962, 12.26948), from: 1970 },
      { a: ll(41.80800, 12.58888), b: ll(41.79047, 12.60096), from: 1970 },
    ],
    // 开局接管 1955 年通车的意大利首条地铁——罗马 B 线核心段（9 站）
    initialNetwork: {
      year: 1970, note: '1955 年通车的罗马地铁 B 线核心段（特米尼—斗兽场—EUR—劳伦蒂纳 9 站）',
      lines: [
        { name: 'B 线（特米尼—劳伦蒂纳）', color: '#006bb6', type: 'underground', year: 1955, stations: [
          stInit('特米尼', 41.9016, 12.5008, 'L', 1955),
          stInit('加富尔', 41.8947, 12.4933, 'S', 1955),
          stInit('斗兽场', 41.8913, 12.4913, 'M', 1955),
          stInit('大竞技场', 41.8834, 12.4881, 'M', 1955),
          stInit('金字塔', 41.8749, 12.4825, 'M', 1955),
          stInit('圣保罗大殿', 41.8557, 12.4782, 'M', 1955),
          stInit('EUR 马利亚纳', 41.8395, 12.4633, 'M', 1955),
          stInit('EUR 费米', 41.8288, 12.4709, 'M', 1955),
          stInit('劳伦蒂纳', 41.8270, 12.4813, 'M', 1955),
        ] },
      ],
    },
    regions: [
      { id: 'fco_air', name: '菲乌米奇诺国际机场（达·芬奇 FCO）', poly: FCO_AIR, open: null, hub: true, empty: true, lockNote: '意大利最大国际航空枢纽，用地不开发，可地下设站', note: '1961 年启用的意大利第一大国际机场（史实）；范围内可以地下设站与地下穿越' },
      { id: 'cia_air', name: '钱皮诺机场（CIA）', poly: CIA_AIR, open: null, hub: true, empty: true, lockNote: '东南近郊民用机场，用地不开发', note: '罗马第二机场与欧洲廉航门户（史实）' },
      { id: 'borghese', name: '博尔盖塞别墅公园', poly: BORGHESE, scenic: true, relief: 0, open: null, note: '人民广场与西班牙广场北侧的城市大公园：地面不能开发' },
      { id: 'appia_park', name: '古阿皮亚大道考古公园', poly: APPIA_PARK, scenic: true, relief: 0, open: null, note: '古罗马军用大道与地下墓穴遗址生态带：地面不能开发' },
      { id: 'vatican', name: '梵蒂冈与圣彼得广场', poly: VATICAN, open: 1970, plan: 'oldmix', note: '天主教中心圣彼得大教堂与梵蒂冈博物馆（史实）' },
      { id: 'historic_center', name: '罗马历史中心（奥勒良城墙内）', poly: HISTORIC_RM, open: 1970, plan: 'oldmix', note: '斗兽场、古罗马广场、万神殿、特莱维喷泉、西班牙广场与特米尼（史实）' },
      { id: 'prati_parioli', name: '普拉蒂·帕廖利·奥林匹克球场', poly: PRATI_PARIOLI, open: 1970, plan: 'mix', note: '圣天使堡北侧普拉蒂商圈、弗拉米尼奥与奥林匹克体育场片区（史实）' },
      { id: 'trastevere', name: '特拉斯提弗列与马尔科尼', poly: TRASTEVERE, open: 1970, plan: 'oldmix', note: '台伯河西岸百年艺术街区、特拉斯提弗列站与马尔科尼密集住区（史实）' },
      { id: 'eur_dist', name: 'EUR 商务新城', poly: EUR_DIST, open: 1970, plan: 'cbd', note: '为 1942 世博规划、战后建成的罗马现代大理石商务总部与会展区（史实）' },
      { id: 'tiburtina', name: '蒂布尔蒂纳·罗马大学·雷比比亚', poly: TIBURTINA, open: 1970, plan: 'mix', note: '罗马第一大学、蒂布尔蒂纳高铁枢纽与东北翼雷比比亚居住科技带（史实）' },
      { id: 'centocelle', name: '皮涅托·琴托切莱·东郊住区', poly: CENTOCELLE, open: 1972, plan: 'res', note: '罗马东部人口最密集的现代居住走廊，C 线核心服务区（史实）' },
      { id: 'tuscolano', name: '阿皮奥·图斯科拉诺·电影城', poly: TUSCOLANO, open: 1970, plan: 'mix', note: '圣乔瓦尼、意大利好莱坞「电影城」（Cinecittà）与阿纳尼纳门户（史实）' },
      { id: 'aurelio_w', name: '奥雷利奥与巴蒂斯蒂尼', poly: AURELIO_W, open: 1972, plan: 'res', note: '梵蒂冈以西的山地与高密度现代住宅带，A 线西段走廊（史实）' },
      { id: 'montesacro', name: '蒙特萨克罗与金谷', poly: MONTESACRO, open: 1974, plan: 'res', note: '阿涅内河北岸的北城大住区与 B1 支线服务带（史实）' },
      { id: 'fiera_roma', name: '罗马新会展中心与帕尔科莱昂纳多', poly: FIERA_ROMA, open: 1998, plan: 'expo', note: '台伯河下游通往机场途中的新国际会展中心与现代商业新城（史实）' },
      { id: 'ostia_coast', name: '奥斯蒂亚海滨与古奥斯蒂亚', poly: OSTIA_COAST, open: 1975, plan: 'res', note: '第勒尼安海滨的罗马海滩新城与古罗马帝国港口遗址（史实）' },
      { id: 'fiumicino', name: '菲乌米奇诺市', streets: ['菲乌米奇诺'], open: 1980, plan: 'resind', note: '紧邻达·芬奇国际机场与第勒尼安海的临空海港城市（史实）' },
      { id: 'ciampino', name: '钱皮诺与罗马城堡山麓', streets: ['钱皮诺', 'Frascati', 'Marino', 'Grottaferrata', 'Albano Laziale', 'Castel Gandolfo'], open: 1982, plan: 'res', note: '罗马东南钱皮诺机场与阿尔巴尼山麓城镇（史实）' },
      { id: 'roma_outer', name: '罗马外环（GRA 周边）', streets: ['罗马'], open: 1978, plan: 'res', note: '罗马大环城高速（GRA）沿线新兴居住区与卫星社区（史实）' },
    ],
    defaultRegion: { id: 'outer', name: '拉齐奥大区外围', open: 1990, plan: 'res', sim: true },
    plans: CM.DATA.plans,
    // 1970 年人口与就业中心（估算，地图范围约 282 万人）
    centers: [
      at(41.9009, 12.5020, { pop: 32000, jobs: 118000, r: 1.2 }),  // 特米尼·共和国广场·历史中心
      at(41.8986, 12.4769, { pop: 28000, jobs: 86000, r: 1.1 }),   // 万神殿·威尼斯广场·西班牙广场
      at(41.9022, 12.4539, { pop: 26000, jobs: 64000, r: 1.1 }),   // 梵蒂冈·普拉蒂
      at(41.8892, 12.4700, { pop: 28000, jobs: 42000, r: 1.1 }),   // 特拉斯提弗列
      at(41.8860, 12.5100, { pop: 36000, jobs: 56000, r: 1.2 }),   // 圣乔瓦尼·阿皮奥
      at(41.8340, 12.4700, { pop: 22000, jobs: 76000, r: 1.3 }),   // EUR 商务新城
      at(41.9112, 12.5315, { pop: 34000, jobs: 72000, r: 1.3 }),   // 蒂布尔蒂纳·罗马一大
      at(41.8840, 12.5620, { pop: 44000, jobs: 42000, r: 1.5 }),   // 琴托切莱·皮涅托
      at(41.8550, 12.5680, { pop: 38000, jobs: 48000, r: 1.4 }),   // 图斯科拉诺·电影城
      at(41.9000, 12.4260, { pop: 34000, jobs: 36000, r: 1.4 }),   // 奥雷利奥·巴蒂斯蒂尼
      at(41.9410, 12.5320, { pop: 32000, jobs: 34000, r: 1.4 }),   // 蒙特萨克罗·金谷
      at(41.8680, 12.4720, { pop: 30000, jobs: 44000, r: 1.2 }),   // 马尔科尼·奥斯蒂恩塞
      at(41.7332, 12.2842, { pop: 22000, jobs: 26000, r: 1.3 }),   // 奥斯蒂亚海滨
      at(41.9260, 12.5730, { pop: 24000, jobs: 28000, r: 1.3 }),   // 雷比比亚
      at(41.8000, 12.6000, { pop: 14000, jobs: 22000, r: 1.2 }),   // 钱皮诺
    ],
    rural: { pop: 150, jobs: 40 },
    roadYears: { '罗马大环城高速（GRA）': 1970, 'A91': 1970, 'A24': 1970 },
    bridgeYears: {}, bridgeDefaultYear: 1970,
    railYears: { '罗马—那不勒斯高铁': 2006 },
    simRoads: [],
    landmarks: [
      Object.assign(at(41.8902, 12.4922), { id: 'rm_colosseum', name: '古罗马斗兽场与帝国广场', w: 190, d: 156, year: 80, kind: 'stadium', h: 48 }),
      Object.assign(at(41.9022, 12.4539), { id: 'rm_stpeter', name: '梵蒂冈圣彼得大教堂', w: 220, d: 150, year: 1626, kind: 'church', h: 136 }),
      Object.assign(at(41.8986, 12.4769), { id: 'rm_pantheon', name: '万神殿', w: 72, d: 72, year: 125, kind: 'temple', h: 43 }),
      Object.assign(at(41.9009, 12.4833), { id: 'rm_trevi', name: '特莱维喷泉与西班牙台阶', w: 90, d: 70, year: 1762, kind: 'palace' }),
      Object.assign(at(41.8955, 12.4823), { id: 'rm_venezia', name: '威尼斯广场与祖国祭坛', w: 140, d: 130, year: 1911, kind: 'palace', h: 70 }),
      Object.assign(at(41.9031, 12.4663), { id: 'rm_castel', name: '圣天使堡', w: 110, d: 110, year: 139, kind: 'castle', h: 48 }),
      Object.assign(at(41.9009, 12.5020), { id: 'rm_termini', name: '罗马特米尼火车总站', w: 290, d: 150, year: 1950, kind: 'hall' }),
      Object.assign(at(41.9112, 12.5315), { id: 'rm_tiburtina', name: '罗马蒂布尔蒂纳高铁站', w: 260, d: 110, year: 2011, kind: 'hall' }),
      Object.assign(at(41.9341, 12.4547), { id: 'rm_olimpico', name: '罗马奥林匹克体育场', w: 310, d: 240, year: 1953, kind: 'stadium' }),
      Object.assign(at(41.8369, 12.4652), { id: 'rm_eur_col', name: 'EUR 意大利文明宫（方形斗兽场）', w: 85, d: 85, year: 1943, kind: 'palace', h: 68 }),
      Object.assign(at(41.9036, 12.5150), { id: 'rm_sapienza', name: '罗马第一大学（智慧大学）', w: 300, d: 230, year: 1935, kind: 'campus' }),
      Object.assign(at(41.8520, 12.5735), { id: 'rm_cinecitta', name: '罗马电影城（Cinecittà）', w: 280, d: 200, year: 1937, kind: 'expo' }),
      Object.assign(at(41.8075, 12.3230), { id: 'rm_fiera', name: '罗马新国际会展中心', w: 340, d: 210, year: 2006, kind: 'expo' }),
    ],
    facilities: [
      // 双图内国际机场
      { id: 'rm_fco', n: '罗马菲乌米奇诺国际机场（达·芬奇 FCO）', t: 'air', at: ll(41.7945, 12.2505), rw: [ll(41.81552, 12.22636), ll(41.78201, 12.24041)], y0: 1970,
        pax: [[1970, 2.8], [1985, 5.2], [2000, 9.5], [2019, 14.5], [2020.3, 3.6], [2025, 15.8], [2040, 18.5]], note: '意大利第一大国际航空枢纽，2024 年客流创新高。' },
      { id: 'rm_cia', n: '罗马钱皮诺机场（CIA）', t: 'air', at: ll(41.7994, 12.5949), rw: [ll(41.80800, 12.58888), ll(41.79047, 12.60096)], y0: 1970,
        pax: [[1970, 0.5], [1995, 0.9], [2008, 2.2], [2019, 2.4], [2025, 2.0]], note: '罗马东南近郊机场与欧洲短途航线枢纽。' },
      // 铁路总站群
      { id: 'rm_termini_r', n: '罗马特米尼火车总站', t: 'rail', lm: 'rm_termini', pax: [[1970, 10.5], [1995, 13.5], [2015, 16.0], [2025, 17.5]] },
      { id: 'rm_tibur_r', n: '罗马蒂布尔蒂纳高铁站', t: 'rail', lm: 'rm_tiburtina', y0: 1970, pax: [[1970, 2.8], [2011.9, 6.8], [2025, 9.5]] },
      { id: 'rm_ost_r', n: '罗马奥斯蒂恩塞站', t: 'rail', at: rlAt('罗马奥斯蒂恩塞站', 41.8720, 12.4848), pax: [[1970, 3.2], [2012, 4.8], [2025, 5.4]] },
      { id: 'rm_trast_r', n: '特拉斯提弗列火车站', t: 'rail', at: rlAt('特拉斯提弗列站', 41.8725, 12.4660), pax: [[1970, 2.4], [2015, 3.8]] },
      // 商圈、景点、场馆、高校与医院
      { id: 'rm_spagna_s', n: '西班牙广场与科尔索大道商圈', t: 'shop', at: stAt('西班牙广场', 41.9068, 12.4846), tour: true, w: 0.072 },
      { id: 'rm_eur_cbd', n: 'EUR 商务与会展中心', t: 'cbd', lm: 'rm_eur_col', w: [[1970, 0.056], [2010, 0.076]] },
      { id: 'rm_colos_f', n: '古罗马斗兽场与帝国广场', t: 'scenic', lm: 'rm_colosseum', tour: true, w: 0.078 },
      { id: 'rm_vatican_f', n: '梵蒂冈圣彼得大教堂与博物馆', t: 'scenic', lm: 'rm_stpeter', tour: true, w: 0.084 },
      { id: 'rm_panth_f', n: '万神殿与特莱维喷泉', t: 'scenic', lm: 'rm_pantheon', tour: true, w: 0.064 },
      { id: 'rm_ostia_f', n: '古奥斯蒂亚遗址与海滨', t: 'scenic', at: stAt('古奥斯蒂亚', 41.7563, 12.3022), tour: true, w: 0.032 },
      { id: 'rm_olimp_f', n: '罗马奥林匹克体育场', t: 'stadium', lm: 'rm_olimpico', w: 0.044 },
      { id: 'rm_fiera_f', n: '罗马新国际会展中心', t: 'venue', lm: 'rm_fiera', y0: 2006, w: 0.036 },
      { id: 'rm_cine_f', n: '电影城（Cinecittà）', t: 'venue', lm: 'rm_cinecitta', tour: true, w: 0.030 },
      { id: 'rm_sap_f', n: '罗马第一大学（智慧大学）', t: 'uni', lm: 'rm_sapienza', w: 0.066 },
      { id: 'rm_roma3_f', n: '罗马第三大学', t: 'uni', at: stAt('圣保罗大殿', 41.8557, 12.4782), y0: 1992, w: 0.042 },
      { id: 'rm_poli_h', n: '翁贝托一世综合医院', t: 'hosp', at: stAt('综合医院', 41.9085, 12.5122), w: 0.058 },
      { id: 'rm_gemelli_h', n: '杰梅利大学医院', t: 'hosp', at: ll(41.9325, 12.4290), w: 0.052 },
    ],
    districtLabels: [],
    tourism: [[1970, 1.05], [1985, 1.4], [1990.5, 1.85], [2000.5, 2.55], [2015, 2.7], [2019, 3.0], [2020.3, 0.75], [2025.4, 3.3], [2040, 3.4]],
    events: [
      { y: 1970, m: 1, tag: '史实', title: '1970 年的罗马', desc: '意大利第一条地铁（B 线 9 站）正运行于特米尼与 EUR 之间；古城地下随处可见帝国遗址，地铁与百年有轨电车正待你统筹扩网。' },
      { y: 1980, m: 2, tag: '史实', title: '史实背景：罗马地铁 A 线（橙线）通车', desc: '历时二十年考古施工的 A 线贯通奥塔维亚诺（梵蒂冈）、西班牙广场、特米尼与阿纳尼纳；本局新线由你自主绘就。' },
      { y: 1990, m: 6, tag: '史实', title: '1990 意大利之夏世界杯开幕 · 列奥纳多快线启用', desc: '罗马奥林匹克球场迎来世界杯决赛，连通特米尼与菲乌米奇诺机场的直达快线同步投入运营！', fx: { demand: { lz: 1.32, hub: 1.25, months: 2, fade: 1 }, sat: { v: 2, months: 6 } } },
      { y: 2000, m: 1, tag: '史实', title: '2000 年天主教大禧年（Giubileo）', desc: '逾两千五百万全球朝圣者涌入罗马与梵蒂冈，圣彼得大教堂、圣乔瓦尼与特米尼迎来史无前例的观光大潮！', fx: { demand: { lz: 1.45, hub: 1.22, months: 10, fade: 2 } }, task: { id: 'rm-e1', type: 'facShare', fac: 'rm_vatican_f', target: 0.25, months: 48, rewardMonths: 1, title: '禧年朝圣：直抵梵蒂冈', desc: '大禧年让梵蒂冈迎来全球朝圣洪流，让前往圣彼得大教堂的访客中有 25% 乘坐你的轨道交通。' } },
      { y: 2002, m: 1, tag: '史实', title: '欧元现钞流通（告别意大利里拉）', desc: '1 欧元 = 1936.27 意大利里拉正式切换，游戏账目自动以欧元（€）显示。' },
      { y: 2006, m: 4, tag: '史实', title: '罗马新会展中心与罗马—那不勒斯高铁开通', desc: '意大利高速铁路步入 300 km/h 时代，菲乌米奇诺走廊新会展中心同期投运。', fx: { grow: { region: ['fiera_roma', 'tiburtina'], jobs: 1.65, years: 8 } } },
      { y: 2011, m: 11, tag: '史实', title: '罗马蒂布尔蒂纳高铁枢纽落成', desc: '改建后的蒂布尔蒂纳站跃升意大利高铁大中枢，大幅分流特米尼站压力。' },
      { y: 2014, m: 11, tag: '史实', title: '全自动无人驾驶 C 线首段启用（史实背景）', desc: '穿越古罗马考古层的深埋无人驾驶列车亮相东郊；现在可采购最新安萨尔多/日立 C 线全自动列车。' },
      { y: 2020, m: 3, tag: '史实', title: '新冠肺炎疫情', desc: '全球旅游暂停令罗马观光与航空短期骤降，2023 年起强势反弹创新高。', fx: { demand: { hw: 0.68, lz: 0.42, hub: 0.30, months: 5, fade: 2 } } },
      { y: 2025, m: 1, tag: '史实', title: '2025 年天主教禧年大庆', desc: '又一个二十五年一遇的禧年盛典点亮永恒之城，全球朝圣与观光客流再攀巅峰。', fx: { demand: { lz: 1.38, hub: 1.20, months: 10, fade: 2 } } },
      { y: 2027, m: 1, tag: '模拟', title: '进入模拟发展阶段', desc: '此后人口、道路与片区变化按模拟规则推演，不代表真实历史。' },
    ],
    histTasks: [
      { id: 'rm1', appear: [1970, 6], deadline: [1980, 12], type: 'connect', reward: 64000, title: '罗马 A 线核心：梵蒂冈到特米尼与圣乔瓦尼', desc: '修建横贯历史中心的第二条骨干地铁。连接奥塔维亚诺（梵蒂冈）、西班牙广场、特米尼与圣乔瓦尼。', anchors: [sa('奥塔维亚诺（梵蒂冈）'), sa('西班牙广场'), sa('特米尼'), sa('圣乔瓦尼')] },
      { id: 'rm2', appear: [1974, 1], deadline: [1984, 12], type: 'connect', reward: 60000, title: '东南延线：圣乔瓦尼到电影城与阿纳尼纳', desc: '沿图斯科拉诺大道延伸至意大利电影城与东南换乘总站。连接圣乔瓦尼、富里奥·卡米洛、电影城与阿纳尼纳。', anchors: [sa('圣乔瓦尼'), sa('富里奥·卡米洛'), sa('电影城'), sa('阿纳尼纳')] },
      { id: 'rm3', appear: [1978, 1], deadline: [1990, 6], type: 'connect', reward: 62000, title: 'B 线北延：特米尼到蒂布尔蒂纳与雷比比亚', desc: '把既有 B 线向东北延经罗马大学、综合医院与蒂布尔蒂纳站直抵雷比比亚。连接特米尼、综合医院、博洛尼亚广场、蒂布尔蒂纳与雷比比亚。', anchors: [sa('特米尼'), sa('综合医院'), sa('博洛尼亚广场'), sa('蒂布尔蒂纳'), sa('雷比比亚')] },
      { id: 'rm4', appear: [1984, 1], deadline: [1994, 12], type: 'connect', reward: 58000, title: '迎接 1990 世界杯：人民广场到奥林匹克球场', desc: '用地铁或电车从弗拉米尼奥（人民广场）向北打通奥林匹克体育场通道。连接弗拉米尼奥（人民广场）、勒班陀与奥林匹克球场。', anchors: [sa('弗拉米尼奥（人民广场）'), sa('勒班陀'), anchor('奥林匹克球场', 41.9341, 12.4547, 4)] },
      { id: 'rm5', appear: [1989, 1], deadline: [2000, 12], type: 'connect', reward: 60000, title: '禧年西延：梵蒂冈到巴蒂斯蒂尼', desc: '赶在 2000 年大禧年前把 A 线西延覆盖奥雷利奥大住区。连接奥塔维亚诺（梵蒂冈）、奥雷利亚谷、科尔内利亚与巴蒂斯蒂尼。', anchors: [sa('奥塔维亚诺（梵蒂冈）'), sa('奥雷利亚谷'), sa('科尔内利亚'), sa('巴蒂斯蒂尼')] },
      { id: 'rm6', appear: [1994, 1], deadline: [2006, 12], type: 'coverage', target: 0.28, reward: 68000, title: '覆盖罗马近三成人口', desc: '步行 15 分钟可达地铁或有轨电车车站的人口不低于全图人口的 28%。' },
      { id: 'rm7', appear: [1999, 1], deadline: [2012, 12], type: 'connect', reward: 64000, title: 'B1 东北支线：博洛尼亚到金谷与约尼奥', desc: '从博洛尼亚广场分叉向北服务蒙特萨克罗高密度住区。连接博洛尼亚广场、利比亚、金谷与约尼奥。', anchors: [sa('博洛尼亚广场'), sa('利比亚'), sa('金谷'), sa('约尼奥')] },
      { id: 'rm8', appear: [2005, 1], deadline: [2018, 12], type: 'connect', reward: 68000, title: 'C 线东郊走廊：琴托切莱到圣乔瓦尼', desc: '为人口庞大的东郊琴托切莱与皮涅托修建第三条大运量干线。连接裂塔、琴托切莱公园、皮涅托与圣乔瓦尼。', anchors: [sa('裂塔'), sa('琴托切莱公园'), sa('皮涅托'), sa('圣乔瓦尼')] },
      { id: 'rm9', appear: [2008, 1], deadline: [2020, 12], type: 'connect', reward: 72000, title: '海空门户：EUR 直抵菲乌米奇诺国际机场', desc: '把城南 EUR 商务区、罗马新会展中心与达·芬奇国际机场接进大运量轨网。连接 EUR 马利亚纳、罗马新会展中心与菲乌米奇诺机场。', anchors: [sa('EUR 马利亚纳'), anchor('罗马新会展中心', 41.8075, 12.3230, 4), sa('菲乌米奇诺机场')] },
      { id: 'rm10', appear: [2012, 1], deadline: [2025, 12], type: 'connect', reward: 68000, title: '考古穿心：圣乔瓦尼、斗兽场到威尼斯广场', desc: '深入古罗马帝国地下核心，把东郊干线经圣乔瓦尼、梅特罗尼亚门与斗兽场直抵威尼斯广场。', anchors: [sa('圣乔瓦尼'), sa('梅特罗尼亚门'), sa('斗兽场'), sa('威尼斯广场')] },
      { id: 'rm11', appear: [2015, 1], deadline: [2026, 12], type: 'connect', reward: 66000, title: '海滨古城：EUR 到古奥斯蒂亚与海滨中心', desc: '升级或延伸轨道直抵第勒尼安海滨与古罗马港口遗址。连接 EUR 马利亚纳、古奥斯蒂亚与奥斯蒂亚海滨中心。', anchors: [sa('EUR 马利亚纳'), sa('古奥斯蒂亚'), sa('奥斯蒂亚海滨中心')] },
    ].map(function (t) { if (t.anchors) t.anchors = t.anchors.filter(Boolean); return t; }),
    dynTasks: [
      { id: 'rmd1', from: [1978, 1], to: [2015, 12], type: 'connect', months: 36, reward: 48000, title: '台伯西岸电车轴：特拉斯提弗列到威尼斯广场', desc: '特拉斯提弗列老街区与威尼斯广场之间人潮涌动。用有轨电车或地铁连接特拉斯提弗列站、威尼斯广场与特米尼。', anchors: [sa('特拉斯提弗列'), sa('威尼斯广场'), sa('特米尼')] },
      { id: 'rmd2', from: [1995, 1], to: [2024, 12], type: 'connect', months: 36, reward: 50000, title: '东南空港接驳：阿纳尼纳到钱皮诺机场', desc: '把钱皮诺机场旅客无缝导入 A 线。连接电影城、阿纳尼纳与钱皮诺。', anchors: [sa('电影城'), sa('阿纳尼纳'), sa('钱皮诺')] },
      { id: 'rmd3', from: [2008, 1], to: [2026, 12], type: 'connect', months: 36, reward: 52000, title: '古城地下圆梦：威尼斯广场到圣彼得', desc: '把历史中心威尼斯广场跨过台伯河连向圣彼得（圣天使堡）与奥塔维亚诺（梵蒂冈）。', anchors: [sa('威尼斯广场'), sa('圣彼得（圣天使堡）'), sa('奥塔维亚诺（梵蒂冈）')] },
    ].map(function (t) { t.anchors = t.anchors.filter(Boolean); return t; }),
    taskNote: '历史主题任务参考罗马 1970 年起的发展脉络（A 线贯通梵蒂冈与电影城、1990 世界杯与 B 线北延蒂布尔蒂纳、2000 大禧年、B1 支线、考古 C 线、FCO 机场与奥斯蒂亚海滨），不要求复刻真实线位。',
    scenarios: [
      { id: 'rm-sc1', theme: '罗马：帝国遗址', title: '特米尼与斗兽场黄金换乘网', type: 'xferHub', from: [1975, 1], to: [2005, 12], months: 66, rewardMonths: 3, target: 4,
        desc: '在极重度考古与世界遗产保护约束下打造罗马轨网。全网建成至少 4 座换乘站，其中一座设在特米尼一带，同时尽量保护财政稳健。',
        tips: ['利用既有 B 线在特米尼与新东西干线交汇，再在斗兽场或圣乔瓦尼形成第二换乘核心', '古城内可用低造价 ATAC 有轨电车（tram 制式）走地面街区避开地下考古开销', '提前留出流动资金应对历史中心地下掘进触发的考古保护费'] },
      { id: 'rm-sc2', theme: '罗马：台伯西岸', title: '无惧考古加密永恒古城覆盖', type: 'regionCov', from: [1985, 1], to: [2026, 12], months: 72, rewardMonths: 3,
        regions: ['historic_center', 'vatican', 'trastevere'], areaName: '罗马历史中心、梵蒂冈与特拉斯提弗列', target: 0.72,
        desc: '斗兽场、万神殿、特莱维喷泉、梵蒂冈与特拉斯提弗列游客居民云集。结合地下地铁与地面有轨电车，让古城核心 72% 以上居民步行可达车站。',
        tips: ['地下大干线承担梵蒂冈—特米尼与斗兽场—圣乔瓦尼大客流', '地面电车串联特拉斯提弗列、威尼斯广场与圣天使堡可大幅节省预算与考古费', '2000 年与 2025 年禧年大庆带来的高票款收入是扩网良机'] },
    ],
    dataNote: [
      ['真实地理', 'hist', '第勒尼安海海岸线、台伯河与阿涅内河、罗马大环城高速、道路、保护区与 190 座真实地铁/城铁/铁路站名来自 OpenStreetMap（© OpenStreetMap 贡献者，ODbL 1.0），按 250 m 网格投影并转为简体中文。'],
      ['史实参考', 'hist', '1955 罗马 B 线核心段（9 站）、1980 A 线、1990 意大利之夏世界杯与列奥纳多机场快线、2000 天主教大禧年、2002 欧元切换（1936.27:1）、2006 罗马高铁与新会展、2011 蒂布尔蒂纳高铁枢纽与 2014 C 线考古地铁。'],
      ['估算', 'est', '1970 年人口与就业分布、增长曲线、意大利 CPI 曲线、FCO/CIA 双机场与特米尼客流、造价、拨款、票价与里拉/欧元经营参数。'],
      ['模拟', 'sim', '2026 年之后的发展、居民出行选择、道路拥堵、客流与财政结果。除开局既有 B 线外，历史新线不会自动出现。'],
      ['', '', '本图为非商业社区改版地图，模拟结果不得作为真实罗马交通规划预测。'],
    ],
    // 线路配色参考罗马地铁（A 橙红、B 蓝、C 绿、D 黄）与 ATAC 绿
    lineColorsNice: ['#f37021', '#006bb6', '#008c45', '#f5b800', '#9b1b30', '#7b4397', '#00acc1', '#5d4037', '#e6186c', '#2e7d32'],
  };

  data.places = (G.places || []).map(function (p) { return [p[0], p[1], p[2], p[3]]; });
  for (const lm of data.landmarks) lm.real = true;

  // 1970 年里拉内部记账基准（万里拉），1 美元 ≈ 625 里拉，1970 地下造价约 160 万万里拉/km（160 亿里拉/km），2002 换欧元后约 1.4 亿欧元/km
  const KM_YEAR = [[1970, 3.8], [1980, 4.4], [1986, 5.8], [1992, 4.6], [1998, 6.2], [2008, 4.8], [2015, 5.2], [2024, 6.0], [2050, 5.8]];
  const grantBase = YEARS.map(function (y) { return [y, +(U.interp(KM_YEAR, y) / 12 * 1600000 * level(y, COST_PREM)).toPrecision(4)]; });

  (CM.MAP_LIST = CM.MAP_LIST || []).push({
    id: 'rm', name: '罗马', title: '罗马 · 1970', sub: '真实地理 · 1970 年起 · 里拉 / 欧元 · 极重度考古与百年电车 · 社区扩展',
    desc: '从 1970 年唯有 B 线（9 站）的永恒之城罗马开始：在斗兽场、万神殿与梵蒂冈地下直面极重度古罗马考古挑战，巧用 ATAC 百年有轨电车穿行地面老城，迎接 1990 意大利之夏世界杯、2000 大禧年朝圣与 2002 里拉换欧元，并通达 FCO/CIA 双机场与奥斯蒂亚海滨。',
    facts: [['范围', '37 km × 32 km'], ['起始', '1970 年'], ['人口', '约 282 万'], ['货币', '意大利里拉 → 欧元'], ['既有地铁', 'B 线 9 站（1955）'], ['制式', '地铁 + 有轨电车']],
    modes: ['challenge', 'free'], kind: 'real', mapVersion: 1,
    region: '意大利', tagline: '在两千年古罗马遗址之上掘进，永恒之城的地铁与电车', difficulty: 4, tags: ['已有地铁', '极重考古', '地铁与电车', '货币改革', '社区扩展'],
    intro: '1970 年的罗马拥有两千七百年建城史，却只有 1955 年通车的意大利首条地铁——B 线核心段（特米尼—斗兽场—EUR—劳伦蒂纳 9 站）。在奥勒良城墙与梵蒂冈之内，每一次地下施工都可能发掘出帝国神庙、兵营与古宅，带来高额考古保护支出却也吸引全球游客纷至沓来；而地面穿梭的 ATAC 百年有轨电车成为低成本补网利器。半个世纪里，你将历经 1970—80 年代高通胀、1990 意大利之夏世界杯、2000 与 2025 两届天主教禧年大庆、2002 里拉换欧元，并联通菲乌米奇诺与钱皮诺双国际机场。',
    features: [
      ['building', '永恒之城极重度地下考古', '历史中心与梵蒂冈地下施工高频出土古罗马遗址，兼具保护费挑战与长期旅游加成'],
      ['tram', '既有 1955 B 线（9 站）+ ATAC 有轨电车', '开局接管经典 B 线，并可用低造价地面有轨电车绕开古城地下考古难题'],
      ['coin', '意大利里拉 → 2002 欧元切换', '1970 以里拉（ITL）记账并历经高通胀，2002 年按 1 EUR = 1936.27 ITL 自动切为欧元'],
      ['plane', '双国际机场（FCO · CIA）与两届禧年盛会', '达·芬奇与钱皮诺机场均在图内，西南通第勒尼安海滨奥斯蒂亚，直面 1990 世界杯与大禧年大客流'],
    ],
    highlights: [[1970, '接管 1955 B 线 9 站'], [1980, 'A 线通车（史实背景）'], [1990, '意大利之夏世界杯 · 机场快线'], [2000, '天主教大禧年朝圣潮'], [2002, '1936.27:1 切换欧元'], [2006, '新会展与高铁开通'], [2011, '蒂布尔蒂纳高铁枢纽'], [2025, '2025 禧年大庆']],
    geo: G, data: data,
    cfg: {
      W: 148, H: 128, ZONE: 4, START: { y: 1970, m: 1, d: 1, minute: 360 },
      systems: {
        list: ['metro', 'tram'], def: 'metro',
        metro: { name: '地铁', short: '地铁', tip: '大运量干线地铁：穿越古城需应对高昂考古与文保费，却是承担梵蒂冈、特米尼与东郊主客流的核心' },
        tram: { name: '有轨电车（ATAC）', short: '电车', tip: '罗马百年地面有轨电车：沿街铺设不挖古罗马地下考古层，造价低廉，适合特拉斯提弗列、威尼斯广场与台伯河两岸', from: 1970, types: ['surface', 'elevated'], carsBySize: { S: 1, M: 2, L: 2, XL: 2 }, carCap: 215, vmaxK: 0.70, dwell: 20, maxKmh: 65, track: { surface: 0.32, elevated: 0.54 }, station: { surface: 0.25, elevated: 0.42 }, stationOps: 0.35, street: 0.03, stopFoot: 0.1, level: true, minRK: 0.25 },
      },
      workWeek: { sat: [[1970, 0.35], [1995, 0.20], [2020, 0.14]], school: [[1970, 0.9], [2010, 0.45]] },
      growth: Object.assign({}, CM.CFG.growth, {
        popCurve: [[1970, 2.82e6], [1981, 2.95e6], [1991, 2.88e6], [2001, 2.82e6], [2011, 2.98e6], [2020, 3.08e6], [2026, 3.10e6], [2040, 3.06e6], [2300, 3.02e6]],
        histEnd: 2026,
        jobsRatio: [[1970, 0.42], [1990, 0.45], [2010, 0.48], [2026, 0.50]],
      }),
      money: { code: 'ITL', unit: '里拉', wan: '万里拉', yi: '亿里拉', sym: '₤',
        eras: [{ from: [2002, 1], code: 'EUR', unit: '欧元', wan: '万欧元', yi: '亿欧元', sym: '€', div: 1936.27 }] },
      econBase: 1970,
      cost: Object.assign({}, CM.CFG.cost, {
        trackPerKm: { underground: 1600000, surface: 340000, elevated: 680000 },
        riverPerKm: { underground: 1200000, surface: 600000, elevated: 680000 },
        hillPerKm: 420000, protectedPerKm: 520000,
        station: { underground: { S: 950000, M: 1500000, L: 2350000 }, elevated: { S: 380000, M: 600000, L: 950000 }, surface: { S: 220000, M: 360000, L: 560000 } },
        demolishPerCell: 2200000,
        inflation: COST_INFL,
      }),
      ops: Object.assign({}, CM.CFG.ops, { carKmCost: 0.14, stationDaily: { S: 135, M: 230, L: 410 }, inflation: OPS_INFL }),
      fareDefault: { mode: 'flat', flat: 100, dist: false }, fareRange: { min: 0, max: 600, step: 10, scale: true },
      economy: Object.assign({}, CM.CFG.economy, {
        startFunds: 24000000, grantBase: grantBase, debtLimit: -16000000, rewardScale: 68,
        bonds: { local: { rate: [[1970, 0.085], [1981, 0.18], [1992, 0.13], [1999, 0.048], [2008, 0.046], [2012, 0.056], [2016, 0.015], [2020, 0.011], [2023, 0.042], [2040, 0.032]], quotaMonths: 6, capMonths: 30 }, ct: { spread: 0.015, quotaMonths: 4, capMonths: 18 }, term6: 0.004 },
      }),
      choice: Object.assign({}, CM.CFG.choice, {
        carAccess: 6.2,
        vot: nominal([[1970, 560], [1985, 740], [2000, 880], [2015, 920], [2025, 960], [2050, 1120]], YEARS),
        carCostPerKm: nominal([[1970, 55], [1990, 68], [2010, 78], [2025, 86], [2050, 95]], YEARS),
        parking: nominal([[1970, 35], [1990, 110], [2010, 220], [2025, 310], [2050, 360]], YEARS),
        occupancy: [[1970, 2.2], [1990, 1.7], [2010, 1.45], [2050, 1.4]],
        hoRate: [[1970, 0.25], [1990, 0.33], [2015, 0.42], [2050, 0.46]],
        workerRate: [[1970, 0.39], [1995, 0.42], [2020, 0.45], [2050, 0.46]],
        distDecayHW: [[1970, 5.4], [1995, 6.8], [2020, 7.8], [2040, 8.2]],
        distDecayHO: [[1970, 2.6], [1995, 3.4], [2020, 4.0], [2040, 4.4]],
        purposeShare: { sc: [[1970, 0.22], [2000, 0.20], [2025, 0.18]], md: [[1970, 0.06], [2020, 0.08]], lz: [[1970, 0.26], [2000, 0.34], [2025, 0.38]] },
      }),
      road: Object.assign({}, CM.CFG.road, { capGrowth: [[1970, 0.95], [1990, 1.25], [2008, 1.42], [2025, 1.38], [2040, 1.35]] }),
      macro: {
        area: '地图范围（罗马大都会核心、菲乌米奇诺与钱皮诺）', region: '意大利',
        gdp0: 1120000000, revRatio: [[1970, 0.095], [1992, 0.12], [2010, 0.13], [2025, 0.135]], revElastic: 1.3,
        prod: [[1970, 0.032], [1980, 0.022], [1995, 0.015], [2008, 0.004], [2018, 0.008], [2025, 0.010], [2050, 0.010]],
        infl: IT_INFL, longRun: { infl: LONG_INFL }, histEnd: 2026,
        struct: { trade: 0.48, fin: 0.55, ind: 0.35, tour: 0.92, prop: 0.65 },
        events: [
          { id: 'oil1973', y: 1973, m: 10 },
          { id: 'oil1979', y: 1979, m: 1, scale: 0.9 },
          { id: 'it_wc1990', y: 1990, m: 6, kind: 'boom', scope: '全国', title: '1990 意大利之夏世界杯', desc: '世界杯场馆、铁路与旅游投资拉动罗马服务业全面走强。', lv: [0.012, 0.006, 0] },
          { id: 'ems1992', y: 1992, m: 9, kind: 'fin', scope: '区域', title: '1992 里拉汇率危机', desc: '意大利里拉退出欧洲汇率机制并大幅贬值，政府推行财政整顿。', lv: [-0.015, -0.012, -0.004, 0] },
          { id: 'it_jubilee2000', y: 2000, m: 1, kind: 'boom', scope: '本地', title: '2000 天主教大禧年', desc: '数千万朝圣游客涌入永恒之城，旅游与餐饮住宿业创下历史高峰。', lv: [0.018, 0.012, 0] },
          { id: 'gfc2008', y: 2008, m: 9, scale: 1.2 },
          { id: 'euro2011', y: 2011, m: 8, kind: 'fin', scope: '区域', title: '欧债危机与紧缩', desc: '主权债券利率飙升与财政紧缩使意大利经济连续承压。', lv: [-0.012, -0.022, -0.015, -0.005, 0] },
          { id: 'covid2020', y: 2020, m: 3, scale: 1.7, desc: '全面封控令罗马旅游业一度停摆，随后借复苏基金与 2025 禧年强势反弹。' },
          { id: 'infl2022', y: 2022, m: 3 },
        ],
      },
    },
    cam: { cx: 95, cy: 44, zoom: 16 },
  });
})(window.CM);
