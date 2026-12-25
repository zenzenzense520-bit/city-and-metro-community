'use strict';
// 莫斯科 · 1970 场景（非商业社区扩展）。地理来自 OpenStreetMap（geo_mo.js，现代数据；俄文地名按译名表与通名规则转为简体中文，范围约北纬 55.52°–56.02°、东经 37.18°–38.04°），
// 本文件补充 1970 年起的片区开放、开局接管 1 号线核心段与 5 号线环线、莫斯科小环铁路（MCC）接管改造、花园环路内历史城区保护、
// 莫斯科河跨河工程、1980 奥运会与 2018 世界杯、1991 转型与 1998 卢布改值（1000:1）、利哈乔夫汽车厂转型、莫斯科城与新莫斯科开发、
// 谢列梅捷沃与伏努科沃图内机场、多莫杰多沃南缘接驳、历史事件、本地任务与卢布经营参数。坐标单位为格（250 m），用 ll(纬度, 经度) 换算。
// 真实性：地铁早期线路、奥运会、苏联解体、1998 货币改值（1000 旧卢布 = 1 新卢布）、莫斯科城、新莫斯科扩界、中央环线（MCC）与大环线（BCL）年份为史实参考；
// 人口与就业分布、物价通胀曲线（简化平滑处理）、造价、拨款、票价与客流为估算；2026 年之后为模拟。
(function (CM) {
  const G = CM.GEOS && CM.GEOS.mo; if (!G) return;
  const U = CM.U;
  const P = G.proj, ll = function (lat, lon) { return [+((lon - P.lon0) * P.kx).toFixed(2), +((P.lat0 - lat) * P.ky).toFixed(2)]; };
  const poly = function (pts) { return pts.map(function (p) { return ll(p[0], p[1]); }); };
  const at = function (lat, lon, o) { const p = ll(lat, lon); return Object.assign({ x: p[0], y: p[1] }, o); };
  const anchor = function (name, lat, lon, r) { const p = ll(lat, lon); return { name: name, x: p[0], y: p[1], r: r || 3 }; };
  // 车站位置优先以 OSM 为准：地铁站（0 类）与铁路车站（1 类）分开查
  const ST0 = {}, ST1 = {};
  for (const p of G.places || []) { if (p[3] === 0 && !ST0[p[0]]) ST0[p[0]] = p; if (p[3] === 1 && !ST1[p[0]]) ST1[p[0]] = p; }
  const sa = function (name, r) { const p = ST0[name] || ST1[name]; return p ? { name: name, x: p[1], y: p[2], r: r || 3 } : null; };
  const stAt = function (name, lat, lon) { const p = ST0[name] || ST1[name]; return p ? [p[1], p[2]] : ll(lat, lon); };
  const rlAt = function (name, lat, lon) { const p = ST1[name] || ST0[name]; return p ? [p[1], p[2]] : ll(lat, lon); };
  const atSt = function (name, lat, lon, o) { const p = stAt(name, lat, lon); return Object.assign({ x: p[0], y: p[1] }, o); };
  const stInit = function (name, lat, lon, size, year) {
    const p = ll(lat, lon), q = ST0[name];
    const use = q && Math.hypot(q[1] - p[0], q[2] - p[1]) < 5 ? [q[1], q[2]] : p;
    return [name, use[0], use[1], size || 'M', year];
  };

  // ---------------- 物价与 1998 卢布改值 ----------------
  // 1970–1990 苏联计划物价温和上涨，1991–1997 转型期高通胀（累计约 1.8 万倍，接近史实量级且按平滑曲线处理以利经营），
  // 1998 年 1 月实行 1000:1 货币改值，之后 1998–2026 新卢布温和上涨约 25 倍（2024 年单程票价落至约 50–60 新卢布）
  const RU_R = [
    // 1970–1979
    0.012, 0.012, 0.015, 0.015, 0.015, 0.018, 0.018, 0.02, 0.02, 0.022,
    // 1980–1989
    0.022, 0.022, 0.025, 0.025, 0.025, 0.028, 0.03, 0.035, 0.045, 0.06,
    // 1990–1997（转型高通胀，累计使 1997 年底物价水平约 21000 倍，1998 改值 1000:1 后单程票价落至约 2 新卢布）
    0.15, 1.8, 12.0, 8.2, 3.6, 1.85, 0.48, 0.15,
    // 1998–2009（改值后新卢布时代）
    0.55, 0.36, 0.20, 0.18, 0.15, 0.12, 0.11, 0.11, 0.09, 0.11, 0.13, 0.09,
    // 2010–2019
    0.085, 0.065, 0.065, 0.065, 0.11, 0.13, 0.055, 0.03, 0.042, 0.032,
    // 2020–2026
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

  // 关键多边形（克里姆林宫、莫斯科城 MIBC、两座图内机场、洛西内奥斯特罗夫国家公园）
  const KREMLIN = poly([[55.7554, 37.6118], [55.7556, 37.6215], [55.7495, 37.6238], [55.7490, 37.6110]]);
  const MIBC = poly([[55.7545, 37.5305], [55.7545, 37.5475], [55.7438, 37.5475], [55.7438, 37.5305]]);
  const SVO_POLY = poly([[55.9860, 37.3820], [55.9860, 37.4520], [55.9560, 37.4520], [55.9560, 37.3820]]);
  const VKO_POLY = poly([[55.6140, 37.2350], [55.6140, 37.2980], [55.5820, 37.2980], [55.5820, 37.2350]]);
  const LOSINY = poly([[55.8950, 37.7050], [55.9050, 37.8250], [55.8350, 37.8550], [55.8120, 37.7650], [55.8300, 37.6900]]);

  // 莫斯科中央环线（MCC / 莫斯科小环铁路）16 座核心车站（沿 54 km 既有环城铁路排布）
  const MCC_STOPS = [
    { id: 'mcc_luzh', n: '卢日尼基', at: rlAt('卢日尼基', 55.7203, 37.5615) },
    { id: 'mcc_gaga', n: '加加林广场', at: rlAt('加加林广场', 55.7069, 37.5858) },
    { id: 'mcc_krym', n: '克里米亚', at: rlAt('克里米亚', 55.6899, 37.6050) },
    { id: 'mcc_kotl', n: '上科特雷', at: rlAt('上科特雷', 55.6900, 37.6185) },
    { id: 'mcc_zil', n: '利哈乔夫汽车厂', at: rlAt('利哈乔夫汽车厂', 55.6982, 37.6480) },
    { id: 'mcc_ugre', n: '乌格列什', at: rlAt('乌格列什', 55.7183, 37.6950) },
    { id: 'mcc_nizh', n: '下诺夫哥罗德', at: rlAt('下诺夫哥罗德', 55.7322, 37.7282) },
    { id: 'mcc_andr', n: '安德罗诺夫卡', at: rlAt('安德罗诺夫卡', 55.7412, 37.7375) },
    { id: 'mcc_izma', n: '伊兹迈洛沃', at: rlAt('伊兹迈洛沃', 55.7885, 37.7430) },
    { id: 'mcc_loko', n: '火车头', at: rlAt('火车头', 55.8035, 37.7455) },
    { id: 'mcc_belo', n: '白石', at: rlAt('白石', 55.8294, 37.7025) },
    { id: 'mcc_rost', n: '罗斯托基诺', at: rlAt('罗斯托基诺', 55.8400, 37.6660) },
    { id: 'mcc_okru', n: '环城', at: rlAt('环城', 55.8490, 37.5715) },
    { id: 'mcc_balt', n: '波罗的海', at: rlAt('波罗的海', 55.8257, 37.4965) },
    { id: 'mcc_shel', n: '谢列皮哈', at: rlAt('谢列皮哈', 55.7574, 37.5256) },
    { id: 'mcc_kutu', n: '库图佐夫', at: rlAt('库图佐夫', 55.7400, 37.5340) },
  ];

  // 背景交通走廊：三座机场快线（Aeroexpress）及主要市郊电气化铁路
  const BG_LINES = [
    { id: 'mo_ae_svo', kind: 'rail', name: '机场快线（白俄罗斯站—谢列梅捷沃）', color: '#d52b1e', speed: 85, head: [[2008.5, 30], [2015, 20]], y0: [2008, 6],
      stops: [['白俄罗斯站', ...stAt('白俄罗斯', 55.7768, 37.5815)], ['环城', ...rlAt('环城', 55.8490, 37.5715)], ['谢列梅捷沃机场', ...ll(55.9636, 37.4168)]] },
    { id: 'mo_ae_vko', kind: 'rail', name: '机场快线（基辅站—伏努科沃）', color: '#e65100', speed: 80, head: [[2005.6, 40], [2012, 30]], y0: [2005, 8],
      stops: [['基辅站', ...stAt('基辅', 55.7438, 37.5655)], ['伏努科沃机场', ...stAt('伏努科沃机场', 55.6050, 37.2870)]] },
    { id: 'mo_ae_dme', kind: 'rail', name: '机场快线（帕韦列茨站—多莫杰多沃方向）', color: '#b71c1c', speed: 85, head: [[2002.6, 35], [2010, 25]], y0: [2002, 8],
      stops: [['帕韦列茨站', ...stAt('帕韦列茨', 55.7298, 37.6388)], ['上科特雷', ...rlAt('上科特雷', 55.6900, 37.6185)], ['多莫杰多沃方向', ...ll(55.5260, 37.6580)]] },
    { id: 'mo_r_mcc_bg', kind: 'rail', name: '莫斯科小环市郊联络线', color: '#c62828', speed: 60, head: [[2016.7, 10]], y0: [2016, 9],
      stops: MCC_STOPS.map(function (s) { return [s.n, s.at[0], s.at[1]]; }) },
  ];

  const data = {
    traits: [
      { use: 'conserve', level: 'mid', star: true, icon: 'building', label: '花园环路历史城区',
        text: '克里姆林宫、红场与花园环路内的历史中心只能走地下，古建周边保护区造价与拆迁更贵',
        regions: ['central_core', 'kremlin'],
        guards: ['mo_kremlin', 'mo_basil', 'mo_bolshoi'],
        why: '莫斯科花园环路以内集中克里姆林宫、红场、基泰城与众多历史建筑群，地铁全部采用深埋或浅埋地下隧道穿越，严禁高架破坏历史天际线。' },
      { use: 'railTakeover', star: true, icon: 'train', label: '莫斯科小环铁路接管（MCC）',
        text: '1908 年建成的 54 km 莫斯科小环铁路环绕全城；2012 年起可分段或整环接管改造为莫斯科中央环线（MCC），迅速分担中心换乘压力',
        on: { y: 2012, m: 1, title: '莫斯科小环铁路客运改造获批', desc: '市政府启动 54 公里莫斯科小环铁路电气化与客运改造计划，现在可以分段或整环接管该既有环城铁路并接入地铁网。' },
        lines: [{
          id: 'mo_mcc', name: '莫斯科中央环线（小环铁路）', short: '中央环线 MCC',
          open: [2012, 1], color: '#ef3124', rail: ['莫斯科小环铁路'],
          bgCut: 0.45,
          stops: MCC_STOPS,
          routes: [{ stops: MCC_STOPS.map(function (s) { return s.id; }), loop: true }],
        }],
        why: '莫斯科小环铁路 1908 年建成，长期仅作货运；2012—2016 年完成全面电气化与客运改造，2016 年 9 月作为 14 号线「莫斯科中央环线（MCC）」通车运营，极大缓解老环线换乘拥堵。' },
      { use: 'megaEvent', level: 'mid', star: true, icon: 'stadium', label: '1980 年莫斯科奥运会',
        text: '1974 年获主办权后拨款增加，卢日尼基与西南片区可提前布局；奥运前发布场馆与谢列梅捷沃机场接驳任务',
        bid: { y: 1974, m: 10, title: '莫斯科获得 1980 年奥运会主办权', desc: '国际奥委会确认由莫斯科承办第 22 届夏季奥运会，卢日尼基体育场扩建、奥林匹克体育馆与谢列梅捷沃 2 号航站楼相继开工。' },
        open: [1980, 7],
        foresight: { id: 'mo-oly80', level: 'light', at: 'mo_olympiysky', ym: [1977, 1], before: 1976, r: 6, region: 'central_n', title: '奥林匹克体育馆开工',
          hit: '和平大街北侧的奥林匹克体育馆开工，早已通车的{st}站让赛事场馆拥有便捷轨道接驳。', miss: '奥林匹克体育馆开工，周边地铁容量还需尽快加强。' },
        why: '1974 年 10 月莫斯科获得 1980 年第 22 届夏季奥运会主办权，为此修建奥林匹克体育馆、奥林匹克村与谢列梅捷沃 2 号航站楼，1980 年 7 月 19 日在卢日尼基体育场开幕。' },
      { use: 'crossing', icon: 'bridge', label: '莫斯科河与运河',
        text: '蜿蜒的莫斯科河、亚乌扎河与北部莫斯科运河多次切断放射走廊，过河盾构与桥梁造价更高',
        why: '莫斯科河在市区内多道大回弯，形成多处半岛与河湾，地铁干线与环线需反复下穿河床或架设双层地铁桥（如著名的麻雀山卢日尼基地铁桥）。' },
      { use: 'newDistrict', icon: 'building', label: '外环大住区、莫斯科城与新莫斯科',
        text: '1970—1980 年代外环大型居住区成片崛起，2000 年代莫斯科城成为摩天楼商务新中心，2012 年「新莫斯科」向西南大幅扩张',
        why: '1960 年 MKAD 划为市界后，莫斯科在切尔塔诺沃、亚谢涅沃、马里诺、斯特罗吉诺与米季诺建设了超大型预制板居住区；2000 年代起建设莫斯科城（MIBC）；2012 年 7 月莫斯科向西南并入大片「新莫斯科」土地。' },
      { use: 'foresight', level: 'mid', icon: 'flag', label: '莫斯科城（MIBC）提前布局',
        id: 'mo-mibc', pos: stAt('商务中心', 55.7495, 37.5390), ym: [2005, 6], before: 2002, r: 6, region: 'mibc', title: '莫斯科城摩天楼群全面建设',
        hit: '莫斯科城国际商务中心摩天楼群拔地而起，早已通车的{st}站让跨国企业与金融机构纷至沓来。', miss: '莫斯科城摩天楼群全面开工，商务中心附近还没有地铁接驳。',
        why: '莫斯科国际商务中心（莫斯科城）1990 年代末动工、2005 年前后联邦塔与水银塔等超高层全面起建，成为欧洲最高的摩天大楼集群。' },
      { use: 'foresight', level: 'light', label: '新莫斯科提前布局',
        id: 'mo-newmo', pos: stAt('科穆纳尔卡', 55.5605, 37.4685), ym: [2012, 7], before: 2010, r: 8, region: 'new_moscow', title: '新莫斯科正式并入市界',
        hit: '莫斯科市界向西南大幅扩展，早已延伸至西南外缘的{st}站为科穆纳尔卡新城提供了强劲交通支撑。', miss: '新莫斯科正式并入市界，西南外环之外仍缺少快速轨道直连市区。',
        why: '2012 年 7 月 1 日莫斯科完成历史性南扩，成立新莫斯科与特罗伊茨克行政区，科穆纳尔卡成为新城区核心。' },
      { use: 'transition', level: 'mid', label: '利哈乔夫汽车厂（ZIL）转型', region: 'zil_ind',
        close: { y: 2013, m: 6, title: 'ZIL 汽车厂老厂区停产', desc: '莫斯科河东岸占地数百公顷的利哈乔夫汽车厂逐步停产，昔日庞大的重工业基地进入历史。' },
        renew: { y: 2016, m: 9, title: 'ZILART 滨河新城开发', desc: '老厂区整体改造为融合住宅、写字楼、体育馆与滨河公园的现代综合城区，并随中央环线通车焕发活力。' },
        replan: [{ year: 2016, region: 'zil_ind', plan: 'mix' }],
        why: '利哈乔夫汽车厂（ZIL）始建于 1916 年，2013 年前后停止整车生产，旧址启动俄罗斯最大规模的老工业区滨河城市更新项目（ZILART）。' },
      { use: 'austerity', level: 'heavy', label: '1991—1998 转型紧缩期',
        on: { y: 1991, m: 12, title: '苏联解体与经济转型阵痛', desc: '苏联解体后市场化转型引发剧烈通胀与财政骤减，轨道交通新建投资大幅萎缩，只能优先保运营、缓开工。' }, years: 7,
        why: '1991 年 12 月苏联解体，1992—1998 年俄罗斯经历深刻经济衰退与财政困难，莫斯科地铁新线建设一度明显放缓，直至 2000 年代能源周期回暖后复苏。' },
      { use: 'investWindow', level: 'mid', label: '2018 世界杯与大环线建设潮',
        on: { y: 2011, m: 1, title: '莫斯科轨道交通大扩张计划', desc: '为缓解环路拥堵并筹备 2018 年世界杯，市政府启动历史上最大规模的地铁扩建，推进大环线（BCL）与多条远郊延线。' }, years: 12,
        why: '2011 年起莫斯科实施大规模轨道交通建设计划，2018 年举办俄罗斯世界杯，2023 年 3 月全长 70 公里的「大环线（BCL）」全线贯通成为世界最长地铁环线。' },
      { use: 'currency', label: '1998 年新卢布改值', why: '1998 年 1 月 1 日俄罗斯实行货币改值，1000 旧卢布兑换 1 新卢布（RUB）；游戏账目自动切换显示货币。' },
      { use: 'corridors', icon: 'train', label: '机场快线与市郊电气铁路', text: '2002—2008 年三大机场快线（Aeroexpress）相继开通，从帕韦列茨、基辅与白俄罗斯站直达三座国际机场',
        why: '莫斯科三座主要机场均有市郊铁路与机场快线连接对应铁路总站（多莫杰多沃 2002、伏努科沃 2005、谢列梅捷沃 2008）。' },
      { use: 'portal', label: '多莫杰多沃机场（南缘接驳）', why: '多莫杰多沃国际机场位于地图南缘外约 15 km，与图内的谢列梅捷沃、伏努科沃共同构成莫斯科航空铁三角。' },
      { use: 'tourism', icon: 'camera', label: '克里姆林宫、红场与七姐妹', text: '克里姆林宫、红场、圣瓦西里大教堂、莫斯科大剧院、全俄展览中心与察里津诺庄园吸引世界各地游客',
        why: '莫斯科是俄罗斯历史与文化中心，红场、克里姆林宫、莫斯科大剧院、全俄展览中心与斯大林式「七姐妹」摩天楼闻名世界。' },
      { use: 'scenic', label: '洛西内奥斯特罗夫与比察森林', why: '洛西内奥斯特罗夫国家公园、比察森林公园与伊兹迈洛沃森林公园是莫斯科不可开发的城市绿肺。' },
      { use: 'finance', flavor: 'ru' },
    ],
    city: '莫斯科', festivals: ['ruxmas', 'victoryday', 'moscowday', 'nye'],
    riverName: '莫斯科河', hsrYear: 2009,
    stages: [[1980, '苏联大住区扩张'], [1991, '奥运遗产与晚期扩展'], [2000, '转型阵痛与卢布改值'], [2012, '莫斯科城与能源繁荣'], [2020, '中央环线、世界杯与新莫斯科']], stageLast: '大环线与超大都市圈',
    eras: [
      { id: 'mo-e1', from: 1970, name: '苏联大住区扩张', tag: '史实',
        summary: '史实：1960 年 MKAD 环城公路划为莫斯科市界后，外环大片预制板居住区（切尔塔诺沃、维希诺、梅德韦德科沃、图希诺）加速建设；城中已有 1 号线核心段与 5 号线环线，1974 年莫斯科赢得 1980 年奥运会主办权。估算：人口向南北外环住宅带迅速扩散，就业高度集中在花园环路内与河畔老工业带。',
        grow: { pop: { central_core: 0.55, south_ring: 1.8, sw_ring: 1.6, north_ring: 1.6, ne_ring: 1.6, east_ring: 1.5, se_ring: 1.5, nw_ring: 1.5 },
          jobs: { central_core: 1.25, central_n: 1.3, zil_ind: 1.3, west_ring: 1.2, sw_ring: 1.3 } },
        relocate: { pop: { central_core: 0.0003 } },
        demand: { decayHW: 0.96 },
        corridors: [{ a: 'south_ring', b: 'central_core', f: 1.15 }, { a: 'north_ring', b: 'central_core', f: 1.15 }, { a: 'east_ring', b: 'central_core', f: 1.12 }],
        goals: [{ id: 'mo-g1', type: 'connect', months: 48, reward: 55000, title: '南北大动脉', desc: '白俄罗斯站、特维尔大街与河畔老城是南北穿城最繁忙的轴线，单靠环线换乘已不堪重负。连接白俄罗斯、特维尔、剧院与汽车厂。', anchors: [sa('白俄罗斯'), sa('特维尔'), sa('剧院'), sa('汽车厂')].filter(Boolean) }] },
      { id: 'mo-e2', from: 1980, name: '奥运遗产与晚期扩展', tag: '史实',
        summary: '史实：1980 年 7 月莫斯科奥运会开幕，谢列梅捷沃 2 号航站楼与奥林匹克体育馆启用；1980 年代亚谢涅沃、奥特拉德诺耶、斯特罗吉诺与马里诺等外围大住区成型。估算：单中心放射通勤距离进一步拉长，环线换乘压力持续走高。',
        grow: { pop: { central_core: 0.45, sw_ring: 1.8, south_ring: 1.6, se_ring: 1.8, ne_ring: 1.7, nw_ring: 1.7, west_ring: 1.5 },
          jobs: { central_core: 1.15, central_n: 1.3, sw_ring: 1.4, west_ring: 1.3, east_ring: 1.2 } },
        relocate: { pop: { central_core: 0.0004 } },
        demand: { decayHW: 1.04, lz: 1.04 },
        corridors: [{ a: 'sw_ring', b: 'central_core', f: 1.15 }, { a: 'se_ring', b: 'central_core', f: 1.15 }],
        goals: [{ id: 'mo-g2', type: 'connect', months: 48, reward: 60000, title: '全俄展览中心与北郊', desc: '和平大街沿线串起全俄展览中心与北郊大片新住区，地面电车与公交天天拥堵。连接和平大街、全俄展览中心与梅德韦德科沃。', anchors: [sa('和平大街'), sa('全俄展览中心'), sa('梅德韦德科沃')].filter(Boolean) }] },
      { id: 'mo-e3', from: 1991, name: '转型阵痛与卢布改值', tag: '史实',
        summary: '史实：1991 年苏联解体，经历高通胀、私有化与 1998 年金融危机及 1000:1 卢布改值；私人小汽车爆发式增长，第三环路开始修建，莫斯科城项目破土动工。估算：财政拨款骤减、道路拥堵加剧，部分旧工业区岗位萎缩，金融与商贸岗位向中心区聚集。',
        grow: { pop: { central_core: 0.5, se_ring: 1.5, nw_ring: 1.5, outer_ring: 1.6, south_ring: 1.2 },
          jobs: { central_core: 1.25, mibc: 2.0, west_ring: 1.2, zil_ind: 0.7 } },
        relocate: { pop: { central_core: 0.0003 } },
        demand: { decayHW: 1.08, sh: 1.05 },
        corridors: [{ a: 'mibc', b: 'central_core', f: 1.15 }] },
      { id: 'mo-e4', from: 2000, name: '莫斯科城与能源繁荣', tag: '史实',
        summary: '史实：2000 年代能源出口带动经济强劲复苏，第三环路全线贯通，三大机场快线（Aeroexpress）相继开通；莫斯科城摩天大楼集群拔地而起，MKAD 外围的米季诺、布托沃与卫星城迅速壮大。估算：跨环通勤和机场客流激增，莫斯科城成为继红场之外的第二商务极。',
        grow: { pop: { outer_ring: 1.9, new_moscow: 1.6, nw_ring: 1.5, se_ring: 1.5, south_ring: 1.3, central_core: 0.5 },
          jobs: { mibc: 3.0, central_core: 1.1, west_ring: 1.4, north_ring: 1.4, outer_ring: 1.3, zil_ind: 0.6 } },
        relocate: { pop: { central_core: 0.0003 } },
        demand: { decayHW: 1.12, lz: 1.08, hub: 1.08 },
        corridors: [{ a: 'mibc', b: 'west_ring', f: 1.2 }, { a: 'outer_ring', b: 'central_core', f: 1.15 }],
        goals: [{ id: 'mo-g3', type: 'connect', months: 48, reward: 65000, title: '通向莫斯科城', desc: '莫斯科城国际商务中心的摩天大楼吸引大批白领上班族，急需多方向轨道交通直达。连接基辅、商务中心与胜利公园。', anchors: [sa('基辅'), sa('商务中心'), sa('胜利公园')].filter(Boolean) }] },
      { id: 'mo-e5', from: 2012, name: '中央环线、世界杯与新莫斯科', tag: '史实',
        summary: '史实：2012 年莫斯科大幅南扩设立「新莫斯科」，ZIL 老汽车厂停产更新；2016 年 54 km 莫斯科中央环线（MCC）开通，2018 年举办俄罗斯世界杯（卢日尼基承办开幕式与决赛），大环线分段开工。估算：外围横向联络需求猛增，新莫斯科与 ZIL 滨河新城高速成长。',
        grow: { pop: { new_moscow: 2.6, outer_ring: 1.8, zil_ind: 2.0, se_ring: 1.3, central_core: 0.6 },
          jobs: { mibc: 2.0, new_moscow: 2.2, zil_ind: 2.2, west_ring: 1.5, central_core: 0.95 } },
        relocate: { pop: { central_core: 0.0003 }, jobs: { central_core: 0.0002 } },
        demand: { decayHW: 1.14, lz: 1.1, hub: 1.1 },
        corridors: [{ a: 'new_moscow', b: 'sw_ring', f: 1.25 }, { a: 'zil_ind', b: 'central_core', f: 1.15 }],
        goals: [{ id: 'mo-g4', type: 'connect', months: 48, reward: 70000, title: '延伸新莫斯科', desc: '新莫斯科科穆纳尔卡建起大片现代社区与行政办公区，沿卡卢加公路进城每天排起长队。连接西南、科穆纳尔卡与伏努科沃机场。', anchors: [sa('西南'), sa('科穆纳尔卡'), sa('伏努科沃机场')].filter(Boolean) }] },
      { id: 'mo-e6', from: 2020, name: '大环线与超大都市圈', tag: '史实',
        summary: '史实：2020 年新冠疫情短暂冲击客流；2023 年 3 月全长 70 公里的莫斯科大环线（BCL）全线贯通，伏努科沃机场直通地铁，都市圈跨市通勤与多环换乘成为常态。估算：人口继续向外环卫星城与新莫斯科分布。',
        grow: { pop: { new_moscow: 2.2, outer_ring: 1.6, zil_ind: 1.6, central_core: 0.65 },
          jobs: { mibc: 1.6, new_moscow: 1.9, zil_ind: 1.7, west_ring: 1.4, central_core: 0.95 } },
        demand: { decayHW: 1.15, lz: 1.1, hub: 1.1 },
        corridors: [{ a: 'new_moscow', b: 'sw_ring', f: 1.2 }] },
      { id: 'mo-e7', from: 2027, name: '模拟未来', tag: '模拟',
        summary: '模拟：此后的发展按模型推演，不代表真实历史。估算：莫斯科大都市圈多环多中心稳步发展。',
        grow: { pop: { new_moscow: 1.6, outer_ring: 1.4, zil_ind: 1.3 }, jobs: { new_moscow: 1.6, mibc: 1.4, west_ring: 1.3 } },
        demand: { lz: 1.1, decayHW: 1.15 }, corridors: [{ a: 'new_moscow', b: 'sw_ring', f: 1.15 }] },
    ],
    briefing: {
      lead: '1970 年的莫斯科已拥有约 710 万常住人口，MKAD 环城公路以内正掀起大规模住宅建设浪潮。你开局接管传奇的 1 号线索科利尼基线核心段与 5 号线环线共 24 座车站。接下来半个世纪，你要把放射线铺向四面八方的大住区、迎接 1980 莫斯科奥运会、熬过 1990 年代转型紧缩与 1998 卢布改值、进驻莫斯科城与新莫斯科，并在 2012 年起接管 54 公里莫斯科小环铁路（MCC）织就多环超大都市网！',
      modes: [
        ['train', '既有地铁：1 号线与 5 号线环线（由你接管）', '24 座车站已在运营，在共青团与文化公园换乘；票款与运营费照常结算，可自由延展、改建或对接新线。'],
        ['bus', '地面公交与放射大街', '花园环路、列宁大街、列宁格勒大街与和平大街承载庞大地面车流，1990 年代私家车激增后环路极易瘫痪。'],
        ['rail', '市郊铁路与小环铁路（MCC）', '九大铁路总站连接全国与郊区；2002—2008 年三大机场快线开通；2012 年起可接管莫斯科小环铁路改造为中央环线。'],
        ['plane', '三座国际机场', '北侧谢列梅捷沃（SVO）与西南伏努科沃（VKO）位于图内，南侧多莫杰多沃（DME）在南缘接驳口。'],
      ],
    },
    airport: null,
    // 图内两座国际机场跑道（谢列梅捷沃 SVO 与伏努科沃 VKO，近似真实方位）
    runways: [
      { a: ll(55.9736, 37.3865), b: ll(55.9712, 37.4425), from: 1960 },
      { a: ll(55.9708, 37.3870), b: ll(55.9684, 37.4430), from: 1970 },
      { a: ll(55.9848, 37.3880), b: ll(55.9825, 37.4390), from: 2019.7 },
      { a: ll(55.5915, 37.2460), b: ll(55.6050, 37.2845), from: 1960 },
      { a: ll(55.5880, 37.2695), b: ll(55.6095, 37.2565), from: 1965 },
    ],
    // 开局接管莫斯科地铁 1 号线核心段（1935–1959）与 5 号线环线（1950–1954 成环）
    initialNetwork: {
      year: 1970, note: '1 号线索科利尼基线核心段（1935—1959）与 5 号线环线（1954 年成环）',
      lines: [
        { name: '1 号线（索科利尼基线）', color: '#d52b1e', type: 'underground', year: 1935, stations: [
          stInit('索科尔尼基', 55.7892, 37.6798, 'M', 1935), stInit('红村', 55.7800, 37.6660, 'S', 1935),
          stInit('共青团', 55.7745, 37.6552, 'L', 1935), stInit('红门', 55.7689, 37.6495, 'M', 1935),
          stInit('洁净塘', 55.7649, 37.6388, 'M', 1935), stInit('卢比扬卡', 55.7595, 37.6275, 'L', 1935),
          stInit('猎人商行', 55.7570, 37.6156, 'L', 1935), stInit('列宁图书馆', 55.7512, 37.6100, 'L', 1935),
          stInit('克鲁泡特金', 55.7453, 37.6038, 'M', 1935), stInit('文化公园', 55.7355, 37.5930, 'L', 1935),
          stInit('伏龙芝', 55.7273, 37.5800, 'M', 1957), stInit('体育场', 55.7224, 37.5635, 'M', 1957),
          stInit('麻雀山', 55.7102, 37.5590, 'M', 1959), stInit('大学', 55.6924, 37.5336, 'M', 1959)] },
        { name: '5 号线（环线）', color: '#8b5a2b', type: 'underground', year: 1954, loop: true, stations: [
          stInit('共青团', 55.7745, 37.6552, 'L', 1952), stInit('库尔斯克', 55.7582, 37.6594, 'L', 1950),
          stInit('塔甘卡', 55.7418, 37.6530, 'M', 1950), stInit('帕韦列茨', 55.7308, 37.6380, 'L', 1950),
          stInit('多布雷宁', 55.7292, 37.6230, 'M', 1950), stInit('十月', 55.7302, 37.6114, 'M', 1950),
          stInit('文化公园', 55.7355, 37.5930, 'L', 1950), stInit('基辅', 55.7438, 37.5655, 'L', 1954),
          stInit('红普列斯尼亚', 55.7604, 37.5772, 'M', 1954), stInit('白俄罗斯', 55.7768, 37.5815, 'L', 1952),
          stInit('新镇', 55.7798, 37.6012, 'M', 1952), stInit('和平大街', 55.7810, 37.6328, 'L', 1952)] },
      ],
    },
    linkRoadYears: true,
    regions: [
      // 保护区、机场与城市绿肺（优先于行政大区）
      { id: 'kremlin', name: '克里姆林宫与红场', poly: KREMLIN, scenic: true, relief: 0, open: null, lockNote: '世界文化遗产核心区，不可开发，地下不能设站' },
      { id: 'svo_air', name: '谢列梅捷沃国际机场', poly: SVO_POLY, open: null, hub: true, empty: true, lockNote: '国际民用机场用地，不开发；范围内可地下设站', note: '莫斯科北部最大国际枢纽，1980 奥运启用的 T2（F）与 2018 世界杯北航站楼（史实）' },
      { id: 'vko_air', name: '伏努科沃国际机场', poly: VKO_POLY, open: null, hub: true, empty: true, lockNote: '国际民用机场用地，不开发；范围内可地下设站', note: '莫斯科西南门户机场，2023 年成为俄罗斯首座直通地铁的机场（史实）' },
      { id: 'losiny', name: '洛西内奥斯特罗夫国家公园', poly: LOSINY, scenic: true, relief: 40, open: null, note: '莫斯科东北部国家级森林生态保护区（史实）：地面不能开发' },
      { id: 'bitza', name: '比察森林公园', geo: { reserve: '莫斯科森林公园' }, scenic: true, relief: 45, open: null, note: '南部大型城市原始森林公园（史实）：地面不能开发' },
      { id: 'izmailovo_res', name: '伊兹迈洛沃森林公园', geo: { reserve: '伊兹迈洛沃森林公园' }, scenic: true, relief: 25, open: null, note: '莫斯科东部大型生态森林公园（史实）：地面不能开发' },
      { id: 'sokolniki_p', name: '索科尔尼基公园', geo: { park: '索科尔尼基公园' }, park: true, open: 1970 },
      { id: 'tsaritsyno_p', name: '察里津诺庄园公园', geo: { reserve: '察里津诺公园' }, park: true, open: 1970 },
      // 特殊功能区
      { id: 'mibc', name: '莫斯科城（国际商务中心）', poly: MIBC, open: 1996, plan: 'cbd', note: '1990 年代末动工的超高层金融商务集群（史实）' },
      { id: 'zil_ind', name: '利哈乔夫汽车厂（达尼洛夫）', streets: ['达尼洛夫区'], open: 1970, plan: 'ind', note: '莫斯科河畔历史重工业区，2013 年停产后改造为 ZILART 滨河新城（史实）' },
      // 中央行政区（花园环路内外划分）
      { id: 'central_core', name: '历史核心（花园环路内）', streets: ['特维尔区', '阿尔巴特区', '哈莫夫尼基区', '莫斯科河畔区', '亚基曼卡区', '巴斯曼区', '塔甘卡区'], open: 1970, plan: 'oldmix', note: '花园环路内的历史中心与机关商贸核心（史实）' },
      { id: 'central_n', name: '普列斯尼亚与梅先斯基', streets: ['普列斯尼亚区', '梅先斯基区', '红村区'], district: ['中央行政区'], open: 1970, plan: 'mix', note: '红普列斯尼亚、奥林匹克体育馆与共青团三站广场一带（史实）' },
      // 莫斯科八大放射行政区
      { id: 'north_ring', name: '北部行政区（列宁格勒轴）', district: ['北行政区'], open: 1970, plan: 'mix', note: '迪纳摩、雄鹰、河港站与霍夫里诺一带（史实）' },
      { id: 'ne_ring', name: '东北行政区（和平大街轴）', district: ['东北行政区'], open: 1970, plan: 'res', note: '奥斯坦金诺、全俄展览中心、奥特拉德诺耶与梅德韦德科沃（史实）' },
      { id: 'east_ring', name: '东部行政区（索科尔尼基·伊兹迈洛沃）', district: ['东行政区'], open: 1970, plan: 'resind', note: '索科尔尼基、伊兹迈洛沃、佩罗沃与晓尔科沃（史实）' },
      { id: 'se_ring', name: '东南行政区（库兹明基·马里诺）', district: ['东南行政区'], open: 1970, plan: 'resind', note: '维希诺、库兹明基、柳布利诺与马里诺大住区（史实）' },
      { id: 'south_ring', name: '南部行政区（切尔塔诺沃·察里津诺）', district: ['南行政区'], open: 1970, plan: 'resind', note: '科洛缅斯科耶、察里津诺、切尔塔诺沃与奥列霍沃（史实）' },
      { id: 'sw_ring', name: '西南行政区（大学·亚谢涅沃）', district: ['西南行政区'], open: 1970, plan: 'campus', note: '科学院区、切廖穆什基、亚谢涅沃与布托沃（史实）' },
      { id: 'west_ring', name: '西部行政区（库图佐夫·拉缅基）', district: ['西行政区'], open: 1970, plan: 'mix', note: '莫斯科大学、胜利公园、多罗戈米洛沃、昆采沃与松采沃（史实）' },
      { id: 'nw_ring', name: '西北行政区（图希诺·斯特罗吉诺）', district: ['西北行政区'], open: 1974, plan: 'res', note: '舒金诺、图希诺、斯特罗吉诺与米季诺（史实）' },
      // 2012 新莫斯科南扩区
      { id: 'new_moscow', name: '新莫斯科（科穆纳尔卡）', district: ['新莫斯科行政区', '特罗伊茨克行政区'], open: 2008, plan: 'newtown', note: '2012 年 7 月并入莫斯科市界的大规模西南扩展新城（史实）' },
      // 莫斯科州环城卫星城
      { id: 'outer_ring', name: '环城卫星城（希姆基·梅季希·巴拉希哈·柳别尔齐）', district: ['希姆基', '梅季希', '巴拉希哈', '柳别尔齐', '克拉斯诺戈尔斯克', '奥金佐沃', '列乌托夫', '科捷利尼基', '多尔戈普鲁德内', '科罗廖夫', '列宁区（维德诺耶）', '雷特卡里诺'], open: 1985, plan: 'res', note: 'MKAD 外围紧密相连的莫斯科州卫星城市群（史实）' },
    ],
    defaultRegion: { id: 'outer', name: '莫斯科州远郊', open: 1995, plan: 'res', sim: true },
    plans: CM.DATA.plans,
    // 1970 年人口与就业中心（估算，人/km²；总人口约 710 万，单中心多环格局鲜明）
    centers: [
      atSt('猎人商行', 55.7570, 37.6156, { pop: 24000, jobs: 135000, r: 1.5 }),
      atSt('卢比扬卡', 55.7595, 37.6275, { pop: 26000, jobs: 110000, r: 1.3 }),
      atSt('特维尔', 55.7652, 37.6050, { pop: 32000, jobs: 95000, r: 1.5 }),
      atSt('共青团', 55.7745, 37.6552, { pop: 28000, jobs: 72000, r: 1.4 }),
      atSt('基辅', 55.7438, 37.5655, { pop: 30000, jobs: 65000, r: 1.5 }),
      atSt('白俄罗斯', 55.7768, 37.5815, { pop: 32000, jobs: 70000, r: 1.5 }),
      atSt('帕韦列茨', 55.7308, 37.6380, { pop: 28000, jobs: 58000, r: 1.4 }),
      atSt('塔甘卡', 55.7418, 37.6530, { pop: 30000, jobs: 54000, r: 1.4 }),
      atSt('库尔斯克', 55.7582, 37.6594, { pop: 28000, jobs: 62000, r: 1.4 }),
      atSt('汽车厂', 55.7068, 37.6578, { pop: 24000, jobs: 64000, r: 1.7 }),   // ZIL 工业带
      atSt('大学', 55.6924, 37.5336, { pop: 30000, jobs: 48000, r: 2.0 }),     // 莫斯科大学与西南学区
      atSt('雄鹰', 55.8050, 37.5150, { pop: 30000, jobs: 36000, r: 2.2 }),     // 北部轴
      atSt('河港站', 55.8548, 37.4760, { pop: 26000, jobs: 18000, r: 2.2 }),
      atSt('全俄展览中心', 55.8220, 37.6410, { pop: 30000, jobs: 34000, r: 2.2 }),
      atSt('梅德韦德科沃', 55.8880, 37.6610, { pop: 24000, jobs: 12000, r: 2.0 }),
      atSt('奥特拉德诺耶', 55.8630, 37.6048, { pop: 26000, jobs: 14000, r: 2.0 }),
      atSt('索科尔尼基', 55.7892, 37.6798, { pop: 28000, jobs: 34000, r: 1.8 }),
      atSt('伊兹迈洛沃', 55.7878, 37.7815, { pop: 28000, jobs: 22000, r: 2.3 }),
      atSt('新吉列耶沃', 55.7518, 37.8165, { pop: 26000, jobs: 16000, r: 2.1 }),
      atSt('维希诺', 55.7155, 37.8178, { pop: 30000, jobs: 18000, r: 2.3 }),
      atSt('马里诺', 55.6500, 37.7430, { pop: 24000, jobs: 14000, r: 2.3 }),
      atSt('察里津诺', 55.6215, 37.6695, { pop: 28000, jobs: 18000, r: 2.3 }),
      atSt('切尔塔诺沃', 55.6404, 37.6062, { pop: 32000, jobs: 16000, r: 2.4 }),
      atSt('亚谢涅沃', 55.6062, 37.5335, { pop: 22000, jobs: 10000, r: 2.1 }),
      atSt('昆采沃', 55.7306, 37.4458, { pop: 26000, jobs: 22000, r: 2.2 }),
      atSt('图希诺', 55.8266, 37.4368, { pop: 24000, jobs: 20000, r: 2.1 }),
      at(55.8950, 37.4450, { pop: 14000, jobs: 12000, r: 1.8 }),               // 希姆基
      at(55.9100, 37.7400, { pop: 14000, jobs: 12000, r: 1.8 }),               // 梅季希
      at(55.7980, 37.9400, { pop: 12000, jobs: 10000, r: 2.0 }),               // 巴拉希哈
      at(55.6780, 37.8930, { pop: 14000, jobs: 12000, r: 1.8 }),               // 柳别尔齐
    ],
    rural: { pop: 220, jobs: 55 },
    roadYears: {
      '莫斯科环城公路': 1970, '花园环路': 1970, '林荫环路': 1970,
      '第三环路': 2003.9, '莫斯科高速直径线': 2022.5, '东北快速干线': 2021.5, '西北快速干线': 2019.5, '东南快速干线': 2023.5,
    },
    bridgeYears: {}, bridgeDefaultYear: 1970, tunnelDefaultYear: 2003,
    railYears: {},
    simRoads: [],
    landmarks: [
      Object.assign(at(55.7520, 37.6175), { id: 'mo_kremlin', name: '克里姆林宫', w: 320, d: 280, year: 1495, kind: 'traditional', h: 72 }),
      Object.assign(at(55.7525, 37.6231), { id: 'mo_basil', name: '圣瓦西里升天大教堂', w: 55, d: 55, year: 1561, kind: 'church', h: 65 }),
      Object.assign(at(55.7601, 37.6186), { id: 'mo_bolshoi', name: '莫斯科大剧院', w: 120, d: 90, year: 1825, kind: 'hall', h: 36 }),
      Object.assign(at(55.7029, 37.5308), { id: 'mo_msu', name: '莫斯科国立大学主楼', w: 280, d: 190, year: 1953, kind: 'skyscraper', h: 240 }),
      Object.assign(at(55.7158, 37.5537), { id: 'mo_luzhniki', name: '卢日尼基体育场', w: 310, d: 260, year: 1956, kind: 'stadium', h: 52 }),
      Object.assign(at(55.7811, 37.6262), { id: 'mo_olympiysky', name: '奥林匹克体育馆', w: 230, d: 190, year: 1980, kind: 'stadium', h: 42 }),
      Object.assign(at(55.8197, 37.6117), { id: 'mo_ostankino', name: '奥斯坦金诺电视塔', w: 65, d: 65, year: 1967, kind: 'tvtower', h: 540 }),
      Object.assign(at(55.7497, 37.5372), { id: 'mo_fedtower', name: '莫斯科城·联邦大厦', w: 110, d: 90, year: 2016, kind: 'skyscraper', h: 374 }),
      Object.assign(at(55.7506, 37.5396), { id: 'mo_mercury', name: '莫斯科城·水银塔', w: 75, d: 75, year: 2013, kind: 'skyscraper', h: 339 }),
      Object.assign(at(55.8263, 37.6377), { id: 'mo_vdnkh', name: '全俄展览中心（VDNKh）', w: 280, d: 200, year: 1939, kind: 'hall', h: 48 }),
      Object.assign(at(55.7764, 37.6558), { id: 'mo_len_st', name: '列宁格勒站（三站广场）', w: 180, d: 85, year: 1851, kind: 'rail', h: 32 }),
      Object.assign(at(55.7735, 37.6566), { id: 'mo_kaz_st', name: '喀山站', w: 200, d: 95, year: 1913, kind: 'rail', h: 44 }),
      Object.assign(at(55.7768, 37.5815), { id: 'mo_bel_st', name: '白俄罗斯站', w: 170, d: 75, year: 1870, kind: 'rail', h: 32 }),
      Object.assign(at(55.7436, 37.5668), { id: 'mo_kiev_st', name: '基辅站', w: 210, d: 90, year: 1918, kind: 'rail', h: 51 }),
      Object.assign(at(55.7297, 37.6398), { id: 'mo_pav_st', name: '帕韦列茨站', w: 170, d: 80, year: 1900, kind: 'rail', h: 34 }),
      Object.assign(at(55.7575, 37.6612), { id: 'mo_kur_st', name: '库尔斯克站', w: 200, d: 85, year: 1896, kind: 'rail', h: 34 }),
      Object.assign(at(55.7447, 37.6055), { id: 'mo_christ', name: '救世主大教堂', w: 95, d: 95, year: 1997, kind: 'church', h: 103 }),
      Object.assign(at(55.7318, 37.5065), { id: 'mo_victory', name: '胜利公园纪念碑', w: 60, d: 60, year: 1995, kind: 'tower', h: 142 }),
      Object.assign(at(55.7414, 37.6208), { id: 'mo_tretyakov', name: '特列季亚科夫画廊', w: 130, d: 85, year: 1856, kind: 'museum', h: 24 }),
    ],
    facilities: [
      // 图内两座机场 + 南缘图外多莫杰多沃机场
      { id: 'mo_svo', n: '谢列梅捷沃国际机场', t: 'air', at: ll(55.9636, 37.4168), rw: [ll(55.9736, 37.3865), ll(55.9712, 37.4425)],
        pax: [[1970, 0.8], [1980, 2.2], [1990, 3.2], [1995, 2.5], [2005, 3.8], [2010, 5.6], [2015, 8.8], [2019, 13.6], [2020.3, 5.0], [2023, 10.5], [2030, 14.5]],
        note: '莫斯科北部最大国际枢纽，1980 奥运启用的 T2（F）与 2018 世界杯北航站楼（史实）；客流为估算。' },
      { id: 'mo_vko', n: '伏努科沃国际机场', t: 'air', at: ll(55.6042, 37.2855), rw: [ll(55.5915, 37.2460), ll(55.6050, 37.2845)],
        pax: [[1970, 1.0], [1985, 2.2], [1995, 1.4], [2005, 1.8], [2010, 2.8], [2015, 4.4], [2019, 6.6], [2020.3, 3.0], [2023, 4.8], [2030, 7.0]],
        note: '莫斯科西南老牌枢纽，2010 年启用水滴形 A 航站楼，2023 年地铁 8A 线直通航站楼（史实）；客流为估算。' },
      { id: 'mo_dme', n: '多莫杰多沃国际机场（南缘接驳）', t: 'air', ext: ['S', 15], at: ll(55.5240, 37.7100),
        pax: [[1970, 0.7], [1985, 1.8], [1995, 1.2], [2005, 4.0], [2010, 6.2], [2015, 8.5], [2019, 7.8], [2020.3, 4.0], [2023, 5.8], [2030, 8.2]],
        note: '位于地图南缘外约 15 km，是莫斯科三大国际机场之一（史实）；客流为估算。' },
      // 六大核心铁路总站集群
      { id: 'mo_3st', n: '列宁格勒·雅罗斯拉夫尔·喀山三站枢纽', t: 'rail', lm: 'mo_kaz_st',
        pax: [[1970, 14], [1985, 18], [1995, 15], [2010, 22], [2019, 26], [2030, 28]],
        note: '共青团广场周边汇聚圣彼得堡、西伯利亚与伏尔加方向三大铁路总站（史实）；客流为估算。' },
      { id: 'mo_bel_f', n: '白俄罗斯站', t: 'rail', lm: 'mo_bel_st', pax: [[1970, 6], [1990, 8], [2008, 11], [2019, 13], [2030, 14]] },
      { id: 'mo_kiev_f', n: '基辅站', t: 'rail', lm: 'mo_kiev_st', pax: [[1970, 5.5], [1990, 7], [2005, 9], [2019, 11], [2030, 12]] },
      { id: 'mo_pav_f', n: '帕韦列茨站', t: 'rail', lm: 'mo_pav_st', pax: [[1970, 5], [1990, 6.5], [2002, 9], [2019, 11], [2030, 12]] },
      { id: 'mo_kur_f', n: '库尔斯克站', t: 'rail', lm: 'mo_kur_st', pax: [[1970, 7], [1990, 9], [2010, 11], [2019, 13], [2030, 14]] },
      // 大学与科研
      { id: 'mo_msu_f', n: '莫斯科国立大学', t: 'uni', lm: 'mo_msu', w: 0.055 },
      { id: 'mo_bmstu', n: '鲍曼莫斯科国立技术大学', t: 'uni', at: ll(55.7660, 37.6845), w: 0.032 },
      { id: 'mo_rudn', n: '俄罗斯人民友谊大学', t: 'uni', at: ll(55.6512, 37.4995), w: 0.03 },
      { id: 'mo_hse', n: '高等经济大学', t: 'uni', at: ll(55.7545, 37.6485), y0: [1993, 9], w: 0.028 },
      { id: 'mo_mai', n: '莫斯科航空学院', t: 'uni', at: ll(55.8110, 37.5005), w: 0.025 },
      { id: 'mo_mipt', n: '莫斯科物理技术学院', t: 'uni', at: ll(55.9295, 37.5190), w: 0.022 },
      // 医院
      { id: 'mo_sklif', n: '斯克利福索夫斯基急救中心', t: 'hosp', at: ll(55.7735, 37.6345), w: 0.03 },
      { id: 'mo_botkin', n: '博特金医院', t: 'hosp', at: ll(55.7810, 37.5540), w: 0.03 },
      { id: 'mo_sechenov', n: '谢切诺夫医科大学附属医院', t: 'hosp', at: ll(55.7318, 37.5680), w: 0.028 },
      // 商圈与商务中心
      { id: 'mo_gum', n: '红场—古姆百货—特维尔大街', t: 'shop', at: ll(55.7548, 37.6215), w: 0.075 },
      { id: 'mo_arbat', n: '阿尔巴特街商圈', t: 'shop', at: ll(55.7518, 37.5935), w: 0.045 },
      { id: 'mo_mibc_cbd', n: '莫斯科城国际商务中心', t: 'cbd', lm: 'mo_fedtower', y0: [2005, 6], w: [[2005.5, 0.035], [2012, 0.075], [2020, 0.095]] },
      { id: 'mo_aviam', n: '航空公园购物中心（霍登卡）', t: 'shop', at: ll(55.7902, 37.5315), y0: [2014, 11], w: 0.042 },
      // 景点与公园
      { id: 'mo_kremlin_f', n: '克里姆林宫与红场', t: 'scenic', lm: 'mo_kremlin', tour: true, w: 0.025 },
      { id: 'mo_bolshoi_f', n: '莫斯科大剧院', t: 'venue', lm: 'mo_bolshoi', tour: true, w: 0.015 },
      { id: 'mo_vdnkh_f', n: '全俄展览中心（VDNKh）', t: 'scenic', lm: 'mo_vdnkh', tour: true, w: 0.02 },
      { id: 'mo_gorky', n: '高尔基公园', t: 'park', at: ll(55.7298, 37.6012), tour: true, w: 0.016 },
      { id: 'mo_kolom', n: '科洛缅斯科耶庄园', t: 'park', at: ll(55.6675, 37.6690), tour: true, w: 0.012 },
      { id: 'mo_tsar_f', n: '察里津诺皇家庄园', t: 'park', at: ll(55.6155, 37.6845), tour: true, w: 0.012 },
      { id: 'mo_tretyakov_f', n: '特列季亚科夫画廊', t: 'scenic', lm: 'mo_tretyakov', tour: true, w: 0.014 },
      { id: 'mo_victory_f', n: '胜利公园与俯首山', t: 'park', lm: 'mo_victory', y0: [1995, 5], tour: true, w: 0.012 },
      // 体育场馆
      { id: 'mo_luzh_f', n: '卢日尼基体育场', t: 'stadium', lm: 'mo_luzhniki', w: 0.018 },
      { id: 'mo_olymp_f', n: '奥林匹克体育馆', t: 'stadium', lm: 'mo_olympiysky', y0: [1980, 7], w: 0.014 },
      { id: 'mo_spartak', n: '斯巴达克体育场（图希诺）', t: 'stadium', at: ll(55.8178, 37.4402), y0: [2014, 9], w: 0.012 },
    ],
    districtLabels: [],
    tourism: [[1970, 1], [1980.5, 1.8], [1981, 1.15], [1991, 1.3], [1993, 0.85], [1998, 1.0], [2005, 1.8], [2014, 2.8], [2018.5, 4.2], [2019, 3.6], [2020.3, 1.1], [2022, 2.2], [2025, 2.8], [2035, 3.4]],
    bg: { name: '机场快线与市郊铁路', share: [[1970, 0]], speed: [[1970, 60]], wait: [[1970, 15]], maxShare: 0.85, waitCap: 30,
      fares: { rail: nominal([[1970, 0.15], [2005, 0.3], [2020, 0.45]], YEARS) }, lines: BG_LINES },
    events: [
      { y: 1970, m: 1, tag: '史实', title: '1970 年的莫斯科', desc: '地图范围约 710 万人（估算）。你接管了 1 号线核心段与 5 号线环线；MKAD 以内的外环大片住宅区正加速铺开。' },
      { y: 1980, m: 7, tag: '史实', title: '莫斯科奥运会开幕', desc: '7 月 19 日第 22 届夏季奥运会在卢日尼基体育场开幕，奥林匹克体育馆与谢列梅捷沃 2 号航站楼全面投用。' },
      { y: 1995, m: 5, tag: '史实', title: '俯首山胜利公园落成', desc: '卫国战争胜利五十周年之际，城西库图佐夫斯基大街旁的胜利公园纪念碑与博物馆群落成。' },
      { y: 1997, m: 9, tag: '史实', title: '莫斯科建城 850 周年', desc: '救世主大教堂重建落成，全城举办盛大建城 850 周年庆典。' },
      { y: 1998, m: 1, tag: '史实', title: '俄罗斯卢布货币改值（1000:1）', desc: '1 月 1 日起实行货币改值，1000 旧卢布兑换 1 新卢布；同年 8 月爆发金融危机，经济在阵痛后逐步企稳。' },
      { y: 2002, m: 8, tag: '史实', title: '多莫杰多沃机场快线通车', desc: '帕韦列茨站至多莫杰多沃国际机场的快速电气列车通车，此后伏努科沃与谢列梅捷沃机场快线相继启用。' },
      { y: 2003, m: 12, tag: '史实', title: '第三环路（TTK）全线贯通', desc: '介于花园环路与 MKAD 之间的第三环路全线通车，暂时缓解市中心过境车流。' },
      { y: 2005, m: 6, tag: '史实', title: '莫斯科城超高层全面崛起', desc: '莫斯科河西岸的莫斯科国际商务中心进入密集建设期，金融与科技企业加速入驻。', fx: { grow: { region: 'mibc', jobs: 1.5, years: 10 } } },
      { y: 2012, m: 7, tag: '史实', title: '新莫斯科并入市界', desc: '7 月 1 日莫斯科市界向西南大幅扩展，面积扩大一倍以上，科穆纳尔卡等新片区开始成片建设。', fx: { grow: { region: 'new_moscow', pop: 1.6, jobs: 1.4, years: 10 } } },
      { y: 2016, m: 9, tag: '史实', title: '史实背景：莫斯科中央环线（MCC）开通', desc: '9 月 10 日改造自 1908 年小环铁路的莫斯科中央环线投入客运运营，串联全城十余条放射线。' },
      { y: 2018, m: 6, tag: '史实', title: '俄罗斯世界杯在莫斯科开幕', desc: '6 月 14 日第 21 届世界杯足球赛在卢日尼基体育场揭幕，卢日尼基与斯巴达克体育场及三座机场迎来全球球迷。' },
      { y: 2020, m: 4, tag: '史实', title: '新冠疫情', desc: '春季莫斯科实行居家防疫措施，写字楼与商圈关闭，地铁日客流一度大幅下降。', fx: { demand: { hw: 0.55, sc: 0.4, sh: 0.55, lz: 0.3, hub: 0.3, months: 2, fade: 1 } } },
      { y: 2023, m: 3, tag: '史实', title: '史实背景：大环线（BCL）全线贯通', desc: '3 月 1 日全长 70 公里的莫斯科大环线全线成环，成为全球里程最长的地铁环线；同年伏努科沃机场直通地铁。' },
      { y: 2027, m: 1, tag: '模拟', title: '进入模拟发展阶段', desc: '此后人口、道路与区域变化按模拟规则推演，不代表真实历史。' },
    ],
    histTasks: [
      { id: 'mo1', appear: [1970, 1], deadline: [1979, 12], type: 'connect', reward: 55000, title: '莫斯科河畔干线', desc: '白俄罗斯站、特维尔大街与河畔工业区之间客流巨大。连接白俄罗斯、马雅可夫斯基、特维尔、剧院与汽车厂。', anchors: [sa('白俄罗斯'), sa('马雅可夫斯基'), sa('特维尔'), sa('剧院'), sa('汽车厂')] },
      { id: 'mo2', appear: [1972, 1], deadline: [1980, 6], type: 'connect', reward: 60000, title: '迎接 1980 奥运会', desc: '1980 年奥运会临近，奥林匹克体育馆、全俄展览中心与谢列梅捷沃方向的进城走廊必须畅通。连接和平大街、全俄展览中心与雄鹰。', anchors: [sa('和平大街'), sa('全俄展览中心'), sa('雄鹰')] },
      { id: 'mo3', appear: [1973, 1], deadline: [1983, 12], type: 'connect', reward: 55000, title: '东部大住区走廊', desc: '伊兹迈洛沃、晓尔科沃与库尔斯克站之间挤满了早晚高峰通勤者。连接库尔斯克、鲍曼、伊兹迈洛沃与晓尔科沃。', anchors: [sa('库尔斯克'), sa('鲍曼'), sa('伊兹迈洛沃'), sa('晓尔科沃')] },
      { id: 'mo4', appear: [1975, 1], deadline: [1986, 12], type: 'connect', reward: 55000, title: '东南与维希诺放射线', desc: '东南部的塔甘卡、库兹明基与维希诺是莫斯科人口最密集的居住带之一。连接塔甘卡、库兹明基与维希诺。', anchors: [sa('塔甘卡'), sa('库兹明基'), sa('维希诺')] },
      { id: 'mo5', appear: [1976, 1], deadline: [1988, 12], type: 'connect', reward: 60000, title: '南部切尔塔诺沃走廊', desc: '南部新兴的切尔塔诺沃与布拉格大型社区每天数十万人进城上班。连接帕韦列茨、切尔塔诺沃与布拉格。', anchors: [sa('帕韦列茨'), sa('切尔塔诺沃'), sa('布拉格')] },
      { id: 'mo6', appear: [1980, 1], deadline: [1992, 12], type: 'coverage', target: 0.25, reward: 65000, title: '覆盖莫斯科主要城区', desc: '步行 15 分钟可到达地铁站的人口不低于全图人口的 25%。' },
      { id: 'mo7', appear: [1982, 1], deadline: [1995, 12], type: 'connect', reward: 55000, title: '西南与亚谢涅沃', desc: '跨越比察森林北缘，把十月广场、别利亚耶沃与亚谢涅沃社区连入主网。', anchors: [sa('十月'), sa('别利亚耶沃'), sa('亚谢涅沃')] },
      { id: 'mo8', appear: [1984, 1], deadline: [1998, 12], type: 'connect', reward: 58000, title: '西北河港与图希诺', desc: '莫斯科运河两岸的河港站、图希诺与波列扎耶夫工厂与住区需要快捷地铁衔接。连接红普列斯尼亚、波列扎耶夫与图希诺。', anchors: [sa('红普列斯尼亚'), sa('波列扎耶夫'), sa('图希诺')] },
      { id: 'mo9', appear: [2000, 1], deadline: [2012, 12], type: 'connect', reward: 65000, title: '莫斯科城国际商务中心', desc: '莫斯科城摩天大楼群每天涌入大量商务通勤者，连接基辅、商务中心与白俄罗斯。', anchors: [sa('基辅'), sa('商务中心'), sa('白俄罗斯')] },
      { id: 'mo10', appear: [2004, 1], deadline: [2016, 12], type: 'connect', reward: 65000, title: '城西胜利公园与斯特罗吉诺', desc: '从库图佐夫斯基大街向西延伸至胜利公园、昆采沃、斯特罗吉诺与米季诺大住区。连接基辅、胜利公园、昆采沃与斯特罗吉诺。', anchors: [sa('基辅'), sa('胜利公园'), sa('昆采沃'), sa('斯特罗吉诺')] },
      { id: 'mo11', appear: [2010, 1], deadline: [2018, 6], type: 'connect', reward: 70000, title: '世界杯门户：谢列梅捷沃', desc: '2018 年俄罗斯世界杯即将开幕，北部谢列梅捷沃国际机场与霍夫里诺方向急需高效轨道接驳。连接雄鹰、河港站、霍夫里诺与谢列梅捷沃机场。', anchors: [sa('雄鹰'), sa('河港站'), sa('霍夫里诺'), anchor('谢列梅捷沃机场', 55.9636, 37.4168, 4)] },
      { id: 'mo12', appear: [2012, 7], deadline: [2024, 12], type: 'connect', reward: 72000, title: '新莫斯科与伏努科沃机场', desc: '把 2012 年并入的新莫斯科科穆纳尔卡与伏努科沃国际机场连入莫斯科主网。连接大学、西南、科穆纳尔卡与伏努科沃机场。', anchors: [sa('大学'), sa('西南'), sa('科穆纳尔卡'), sa('伏努科沃机场')] },
    ].map(function (t) { if (t.anchors) t.anchors = t.anchors.filter(Boolean); return t; }),
    dynTasks: [
      { id: 'mod1', from: [1975, 1], to: [1995, 12], type: 'connect', months: 36, reward: 40000, title: '北郊奥特拉德诺耶与阿尔图菲耶沃', desc: '北郊大型住宅区不断扩建，需要纵向干线分流和平大街压力。连接彼得罗夫-拉祖莫夫、奥特拉德诺耶与阿尔图菲耶沃。', anchors: [sa('彼得罗夫-拉祖莫夫'), sa('奥特拉德诺耶'), sa('阿尔图菲耶沃')] },
      { id: 'mod2', from: [1985, 1], to: [2012, 12], type: 'connect', months: 36, reward: 45000, title: '东南马里诺新区', desc: '莫斯科河东岸的马里诺住区人口激增，连接汽车厂、柳布利诺与马里诺。', anchors: [sa('汽车厂'), sa('柳布利诺'), sa('马里诺')] },
      { id: 'mod3', from: [1995, 1], to: [2018, 12], type: 'connect', months: 36, reward: 45000, title: '南部察里津诺与奥列霍沃', desc: '南部河岸的科洛缅斯科耶、察里津诺与奥列霍沃通勤与游园客流叠加。连接科洛缅斯科耶、察里津诺与奥列霍沃。', anchors: [sa('科洛缅斯科耶'), sa('察里津诺'), sa('奥列霍沃')] },
      { id: 'mod4', from: [2012, 1], to: [2025, 12], type: 'connect', months: 36, reward: 50000, title: 'ZIL 滨河新城更新', desc: '昔日汽车厂变身滨河综合新城，连接汽车厂、利哈乔夫汽车厂与上科特雷。', anchors: [sa('汽车厂'), sa('利哈乔夫汽车厂'), sa('上科特雷')] },
    ].map(function (t) { t.anchors = t.anchors.filter(Boolean); return t; }),
    taskNote: '历史主题任务参考莫斯科 1970 年起的发展需求（放射干线加密、1980 奥运、外环大住区、莫斯科城商务中心、2018 世界杯机场接驳与新莫斯科南扩），不要求复刻真实线位。',
    scenarios: [
      { id: 'mo-sc1', theme: '莫斯科：大环线（BCL）', title: '构筑超级外环', type: 'budgetConnect', from: [2005, 1], to: [2026, 12], months: 84, rewardMonths: 3, budgetX: 1.7,
        anchors: [['萨维奥洛沃', 3], ['索科尔尼基', 3], ['卡希拉', 3], ['昆采沃', 3]],
        desc: '老 5 号线环线已经不堪重负，郊区之间往返全都要挤进市中心换乘。在老环线外围修建一条新大环，串联起东、南、西、北四大方向。',
        tips: ['参考大环线（BCL）与中央环线（MCC）在花园环路之外串联多条放射线', '每个象限至少设一座与放射线交汇的换乘枢纽', '也可借助 2012 年起开放的小环铁路接管降低外环造价'] },
      { id: 'mo-sc2', theme: '莫斯科：历史核心', title: '花园环路之内', type: 'regionCov', from: [1972, 1], to: [2026, 12], months: 72, rewardMonths: 3,
        regions: ['central_core'], areaName: '历史核心（花园环路内）', target: 0.65,
        desc: '花园环路内的历史中心古建密集且只能走地下。在保护克里姆林宫与历史街区的前提下，让至少 65% 的居民步行可达地铁站。',
        tips: ['善用开局既有的 1 号线与 5 号线环线作为骨架', '穿城放射线在环内增设换乘节点以分散共青团与列宁图书馆站拥挤', '避开克里姆林宫禁建范围'] },
    ],
    dataNote: [
      ['真实地理', 'hist', '莫斯科河与运河、环城公路与干道、莫斯科小环铁路与九大放射铁路、国家公园与森林、行政区划与地名来自 OpenStreetMap（© OpenStreetMap 贡献者，ODbL 1.0；Overpass 按范围下载，俄文译为简体中文），按 250 m 网格投影；多莫杰多沃机场在南缘图外。'],
      ['史实参考', 'hist', '早期地铁 1 号线与 5 号线环线、1980 奥运会、1991 转型、1998 卢布 1000:1 改值、莫斯科城、2012 新莫斯科、2016 中央环线（MCC）、2018 世界杯与 2023 大环线（BCL）。'],
      ['估算', 'est', '1970 年人口与就业分布、增长曲线、简化后的高通胀指数、机场与铁路总站客流、造价、拨款、票价、运营费用与地图范围 GDP。'],
      ['模拟', 'sim', '2026 年之后的发展、居民出行选择、道路拥堵、客流与财政结果。除开局接管的 1 号线与 5 号线环线外，真实历史新线不会自动出现。'],
      ['', '', '本图为非商业社区扩展地图，模拟结果不得作为真实莫斯科交通规划预测。'],
    ],
    // 线路配色参考莫斯科地铁经典色系（红、绿、蓝、浅蓝、棕、橙、紫、黄、灰、嫩绿、青绿、粉）
    lineColorsNice: ['#d52b1e', '#2ea84d', '#0072bc', '#42a5f5', '#8b5a2b', '#f37021', '#8e44ad', '#f9c700', '#8d99ae', '#8bc34a', '#00acc1', '#ef3124'],
  };

  data.places = (G.places || []).map(function (p) { return [p[0], p[1], p[2], p[3]]; });
  for (const lm of data.landmarks) lm.real = true;

  // ---------------- 拨款：按「每年可建地下线公里数」折算，再乘造价指数 ----------------
  const KM_YEAR = [[1970, 9], [1975, 11], [1980, 10], [1988, 9], [1991, 5], [1993, 2.2], [1998, 2.0], [2002, 5.5], [2008, 8.5], [2012, 14], [2018, 16], [2023, 14], [2030, 12], [2050, 12]];
  const grantBase = YEARS.map(function (y) { return [y, +(U.interp(KM_YEAR, y) / 12 * 1200 * level(y, COST_PREM)).toPrecision(4)]; });

  (CM.MAP_LIST = CM.MAP_LIST || []).push({
    id: 'mo', name: '莫斯科', title: '莫斯科 · 1970', sub: '真实地理 · 1970 年起 · 卢布 · 已有 1 号线与环线 · 社区扩展',
    desc: '从 1970 年的莫斯科开始：接管 1 号线核心段与 5 号线传奇环线，把放射线铺向 MKAD 内外的大型社区，备战 1980 奥运会，经历转型紧缩与 1998 卢布改值，在莫斯科城与新莫斯科开疆拓土，并接管 54 公里莫斯科小环铁路（MCC）织就多环超大都市轨道网。',
    facts: [['范围', '54 km × 56 km'], ['起始', '1970 年'], ['人口', '约 710 万'], ['货币', '苏联卢布 → 新卢布'], ['既有地铁', '1 号线与环线 24 站'], ['模式', '经营挑战 / 自由建造']],
    modes: ['challenge', 'free'], kind: 'real', mapVersion: 1,
    region: '俄罗斯', tagline: '单中心多环放射，从苏联环线到现代大环', difficulty: 3, tags: ['已有地铁', '单中心多环', '铁路接管', '货币改革', '社区扩展'],
    intro: '1970 年的莫斯科已逾七百万人口，莫斯科环城公路（MKAD）勾勒出庞大的圆盘版图。你开局接管 1 号线索科利尼基线核心段与举世闻名的 5 号线环线（共 24 座车站），串联起红场、莫斯科大学、卢日尼基体育场与七座铁路总站。此后半个多世纪，你要向四面八方的外环大住区铺设放射干线、迎接 1980 莫斯科奥运会与 2018 俄罗斯世界杯、挺过 1990 年代转型紧缩与 1998 卢布改值（1000:1），并可于 2012 年起接管 54 公里莫斯科小环铁路改造为中央环线（MCC），构建多环超大都市轨道网。',
    features: [
      ['train', '开局接管 1 号线与 5 号线环线', '24 座既有车站、在共青团与文化公园双点换乘，票款与运营费照常结算'],
      ['route', '莫斯科小环铁路接管（MCC）', '2012 年起可分段或整环接管 54 km 既有小环铁路，快速分担中心换乘压力'],
      ['coin', '转型通胀与 1998 卢布改值', '经历 1990 年代高通胀与紧缩期，1998 年 1000 旧卢布换 1 新卢布自动切换显示'],
      ['plane', '三座国际机场与多环新城', '北侧谢列梅捷沃与西南伏努科沃在图内，南缘接驳多莫杰多沃；莫斯科城与新莫斯科分期兴起'],
    ],
    highlights: [[1970, '接管 1 号线与 5 号线环线'], [1980, '莫斯科奥运会'], [1991, '苏联解体与转型紧缩'], [1998, '1000:1 新卢布改值'], [2005, '莫斯科城崛起'], [2012, '新莫斯科与 MCC 接管开放'], [2018, '俄罗斯世界杯'], [2023, '大环线（BCL）全线贯通']],
    geo: G, data: data,
    cfg: {
      W: 216, H: 224, ZONE: 4, START: { y: 1970, m: 1, d: 1, minute: 360 },
      growth: Object.assign({}, CM.CFG.growth, {
        popCurve: [[1970, 7.1e6], [1979, 8.1e6], [1989, 9.0e6], [1995, 9.1e6], [2002, 10.4e6], [2010, 11.6e6], [2015, 12.4e6], [2020, 12.8e6], [2026, 13.3e6], [2035, 13.7e6], [2050, 14.0e6], [2300, 14.2e6]],
        histEnd: 2026,
        jobsRatio: [[1970, 0.54], [1985, 0.55], [1995, 0.51], [2005, 0.54], [2015, 0.56], [2026, 0.57]],
      }),
      // 货币：1970 年起为卢布（内部记账单位：万 1970 年基准卢布），1998 年 1 月实行 1000:1 新卢布改值
      money: { code: 'SUR', unit: '卢布', wan: '万卢布', yi: '亿卢布', sym: '₽',
        eras: [{ from: [1998, 1], code: 'RUB', unit: '卢布', wan: '万卢布', yi: '亿卢布', sym: '₽', div: 1000 }] },
      econBase: 1970,
      // 造价（万 1970 年卢布）：莫斯科多深埋隧道与宏伟车站，单公里约 1200 万卢布
      cost: Object.assign({}, CM.CFG.cost, {
        trackPerKm: { underground: 1200, surface: 260, elevated: 540 },
        riverPerKm: { underground: 1800, surface: 800, elevated: 900 },
        hillPerKm: 500, protectedPerKm: 420,
        station: { underground: { S: 550, M: 900, L: 1450 }, elevated: { S: 280, M: 440, L: 680 }, surface: { S: 170, M: 270, L: 420 } },
        demolishPerCell: 1500,
        inflation: COST_INFL,
      }),
      ops: Object.assign({}, CM.CFG.ops, { carKmCost: 0.00008, stationDaily: { S: 0.09, M: 0.16, L: 0.28 }, inflation: OPS_INFL }),
      // 票价：1970 年 0.10 卢布（10 戈比，接近苏联 5 戈比象征票价并保证正常收支平衡），随价格指数自动上浮并于 1998 改值后无缝落至 2→55 新卢布
      fareDefault: { mode: 'flat', flat: 0.10, dist: false }, fareRange: { min: 0, max: 0.6, step: 0.01, scale: true },
      economy: Object.assign({}, CM.CFG.economy, {
        startFunds: 24000, grantBase: grantBase, debtLimit: -15000, rewardScale: 0.055,
        bonds: { local: { rate: [[1970, 0.03], [1985, 0.04], [1992, 0.16], [1998, 0.18], [2004, 0.08], [2010, 0.075], [2015, 0.11], [2020, 0.06], [2023, 0.12], [2035, 0.07]], quotaMonths: 6, capMonths: 30 }, ct: { spread: 0.015, quotaMonths: 4, capMonths: 18 }, term6: 0.004 },
      }),
      choice: Object.assign({}, CM.CFG.choice, {
        carAccess: 5.5,
        vot: nominal([[1970, 0.55], [1980, 0.70], [1990, 0.78], [1995, 0.62], [2005, 1.05], [2015, 1.35], [2025, 1.45], [2050, 1.7]], YEARS),
        carCostPerKm: nominal([[1970, 0.04], [1985, 0.045], [1995, 0.055], [2008, 0.06], [2020, 0.065], [2050, 0.07]], YEARS),
        parking: nominal([[1970, 0.02], [1990, 0.05], [2005, 0.25], [2014, 0.55], [2025, 0.70], [2050, 0.80]], YEARS),
        occupancy: [[1970, 2.8], [1985, 2.2], [1995, 1.7], [2010, 1.4], [2050, 1.35]],
        hoRate: [[1970, 0.24], [1985, 0.28], [2000, 0.34], [2015, 0.42], [2050, 0.46]],
        workerRate: [[1970, 0.46], [1990, 0.45], [2010, 0.44], [2050, 0.44]],
        distDecayHW: [[1970, 6.2], [1990, 7.8], [2010, 9.2], [2030, 10.0]],
        distDecayHO: [[1970, 2.8], [1990, 3.6], [2010, 4.4], [2030, 5.0]],
        purposeShare: { sc: [[1970, 0.24], [1995, 0.20], [2020, 0.18], [2050, 0.16]], md: [[1970, 0.06], [2000, 0.07], [2050, 0.09]], lz: [[1970, 0.22], [1995, 0.28], [2020, 0.33], [2050, 0.36]] },
      }),
      road: Object.assign({}, CM.CFG.road, { capGrowth: [[1970, 0.9], [1985, 1.15], [1995, 1.3], [2004, 1.75], [2015, 1.95], [2025, 2.1], [2040, 2.1]] }),
      macro: {
        area: '地图范围（莫斯科主城、新莫斯科北部与环城主要卫星城）', region: '俄罗斯',
        gdp0: 1850000, revRatio: [[1970, 0.14], [1992, 0.09], [2004, 0.15], [2018, 0.17], [2040, 0.17]], revElastic: 1.45,
        prod: [[1970, 0.032], [1978, 0.022], [1985, 0.014], [1990, 0.004], [1999, 0.048], [2007, 0.042], [2012, 0.022], [2020, 0.015], [2035, 0.014], [2060, 0.012]],
        infl: RU_INFL, longRun: { infl: LONG_INFL }, histEnd: 2026,
        ref: { label: '俄罗斯/苏联实际 GDP 增速参考', src: '公开统计时期均值与重点年份（近似值）',
          periods: [[1970, 1980, 0.035], [1981, 1989, 0.018], [1999, 2008, 0.068], [2010, 2019, 0.017]],
          points: [[1992, -0.145], [1998, -0.053], [2009, -0.078], [2020, -0.027]] },
        struct: { trade: 0.55, fin: 0.72, ind: 0.50, tour: 0.55, prop: 0.65 },
        events: [
          { id: 'oly1980', y: 1980, m: 7, kind: 'boom', scope: '本地', title: '1980 莫斯科奥运会', desc: '奥运场馆、酒店与谢列梅捷沃 2 号航站楼带动城市建设与服务业活跃。', lv: [0.005, 0.003, 0] },
          { id: 'ussr1991', y: 1991, m: 12, kind: 'policy', scope: '全国', title: '苏联解体与休克疗法', desc: '计划经济解体与价格放开引发深度产出收缩和高通胀，转型阵痛持续多年。', lv: [-0.04, -0.12, -0.16, -0.18, -0.15, -0.12, -0.08, -0.05, 0] },
          { id: 'ru1998', y: 1998, m: 8, kind: 'fin', scope: '全国', title: '1998 俄罗斯金融危机', desc: '国债违约与卢布大幅贬值冲击金融体系，但次年起随能源回暖迅速走出低谷。', lv: [-0.03, -0.04, -0.01, 0] },
          { id: 'oilboom2000', y: 2000, m: 6, kind: 'boom', scope: '全国', title: '能源周期与城市繁荣', desc: '国际油价走高与金融服务集聚推动莫斯科高速增长，莫斯科城与基建投资蓬勃发展。', lv: [0.015, 0.03, 0.04, 0.04, 0.03, 0.015, 0] },
          { id: 'gfc2008', y: 2008, m: 9, scale: 1.4 },
          { id: 'ru2014', y: 2014, m: 12, kind: 'fin', scope: '全国', title: '卢布汇率波动与外部制裁', desc: '油价下跌与外部制裁导致卢布贬值、通胀抬头，经济增长放缓。', lv: [-0.01, -0.025, -0.015, -0.005, 0] },
          { id: 'wc2018', y: 2018, m: 6, kind: 'boom', scope: '本地', title: '俄罗斯世界杯', desc: '世界杯吸引全球游客并加速场馆、机场与轨道交通升级。', lv: [0.006, 0.003, 0] },
          { id: 'covid2020', y: 2020, m: 4, scale: 1.0 },
          { id: 'ru2022', y: 2022, m: 3, kind: 'trade', scope: '全国', title: '外部经贸与金融变动', desc: '外贸结构与供应链重组引发短期收缩与高利率，随后内需与基建投资支撑企稳。', lv: [-0.02, -0.01, 0] },
        ],
      },
    },
    cam: { cx: 109, cy: 118, zoom: 15 },
  });
})(window.CM);
