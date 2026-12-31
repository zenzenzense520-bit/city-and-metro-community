'use strict';
// 郑州 · 2000 场景（非商业社区改版）。地理来自 OpenStreetMap（geo_zz.js，现代数据，含黄河、贾鲁河、熊耳河、
// 龙湖、如意湖、西流湖与商都遗址），覆盖 41 km × 46 km（二七广场/郑州火车站、碧沙岗、紫荆山、商代古城墙遗址、
// 郑东新区 CBD 如意湖与北龙湖金融岛、郑州东站米字形高铁总枢纽、高新区郑州大学、郑州奥体中心、经开区、惠济区、
// 以及南侧郑州航空港经济综合实验区与新郑国际机场双跑道）。
// 本文件补充 2000 年起的片区开放、无地铁开局、地铁 + 2017 解锁市域快线（rapid 制式，最高 140 km/h，直连航空港）、
// 郑东新区与航空港区崛起、2012 米字形高铁郑州东站、2021 年 7·20 特大暴雨防汛考验（水浸特效与韧性恢复）、
// 图内新郑国际机场双跑道（12R/30L、12L/30R + T1/T2 3D 航站楼）、黄帝故里拜祖大典、本地任务与人民币经营参数。
// 坐标单位为格（250 m），用 ll(纬度, 经度) 换算。
(function (CM) {
  const G = CM.GEOS && CM.GEOS.zz; if (!G) return;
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
  const CGO_AIR = poly([[34.5445, 113.8160], [34.5445, 113.8830], [34.5090, 113.8830], [34.5090, 113.8160]]);
  const YELLOW_WETLAND = R4(34.9090, 34.8720, 113.5200, 113.8600);
  const SHANG_WALL = R4(34.7600, 34.7380, 113.6720, 113.6980);
  const ZHENGDONG_CBD = R4(34.8420, 34.7360, 113.7020, 113.8200);
  const AIRPORT_ZONE = R4(34.6200, 34.4980, 113.7800, 113.9350);
  const FLOOD_AREA = R4(34.8150, 34.7050, 113.5900, 113.7900);

  // 背景交通：京广铁路、陇海铁路与 2012 年成型的郑州「米」字形高铁及郑机城际铁路
  const BG_LINES = [
    { id: 'zz_jingguang_lh', kind: 'rail', name: '京广与陇海普速干线（郑州北—郑州—五里堡）', color: '#8d2424', speed: 95, head: [[2000, 20], [2015, 18]],
      stops: [['郑州北', ...rlAt('郑州北', 34.7902, 113.6172)], ['郑州', ...rlAt('郑州', 34.7475, 113.6537)], ['五里堡', ...rlAt('五里堡', 34.7118, 113.6784)]] },
    { id: 'zz_zhengji_hsr', kind: 'rail', name: '京广/徐兰高铁与郑机城际（郑州东—新郑机场）', color: '#0077b6', speed: 220, head: [[2012.8, 14], [2016, 10]], y0: [2012, 9],
      stops: [['郑州东', ...rlAt('郑州东', 34.7602, 113.7733)], ['新郑机场', ...rlAt('新郑机场', 34.5272, 113.8474)]] },
  ];

  // 路面公交与 BRT 快速公交
  const MODES = [
    { id: 'bus', name: '郑州公交与快速公交（B1/B2/B3 BRT）', color: '#e67e22', share: [[2000, 0.34], [2009, 0.36], [2016, 0.28], [2025, 0.21]] },
  ];
  const BG_SHARE = [2000, 2005, 2010, 2015, 2020, 2025, 2030].map(function (y) { return [y, +MODES.reduce(function (s, m) { return s + CM.U.interp(m.share, y); }, 0).toFixed(3)]; });

  const data = {
    traits: [
      { use: 'newDistrict', star: true, icon: 'building', label: '郑东新区如意湖与国家级航空港区',
        text: '黑川纪章规划的郑东新区环形 CBD、北龙湖金融岛与南翼中国首个国家级航空港经济综合实验区，将郑州版图向东南倍增扩展',
        why: '2003 年奠基的郑东新区成为中国新城规划典范，2013 年获批的郑州航空港经济综合实验区汇聚富士康与国际货运枢纽，构筑「主城—郑东—航空港」超大三角格局。' },
      { use: 'foresight', level: 'mid', star: true, icon: 'flag', label: '「米」字形高铁中心郑州东站提前布局',
        text: '2012 年启用的郑州东站迅速成长为中国首座「米」字形高铁总枢纽，提前修通地铁直连即可收获巨额补贴与爆发客流',
        id: 'zz-east-hsr', at: 'zz_east_hsr', ym: [2012, 9], before: 2011, r: 7, region: 'zhengdong', title: '京广高铁贯通 · 郑州东站启用',
        hit: '中国首座「米」字形高铁网总枢纽郑州东站开门迎客，早已通车的{st}站把海量全国中转客流高效分流至郑东与二七老城！',
        miss: '郑州东站迎来全国高铁客流井喷，可东站周边仍缺地铁衔接，旅客只能排队挤上地面巴士进城。',
        why: '2012 年 9 月郑州东站启用后迅速成为全国最繁忙的高铁十字与米字形枢纽，2013 年年底地铁 1 号线通车立即形成高密换乘。' },
      { use: 'disaster', level: 'heavy', star: true, icon: 'wave', label: '2021 年「7·20」特大暴雨防汛大考',
        text: '2021 年 7 月破历史极值的特大暴雨突袭中原，城区严重内涝，轨道交通面临极限防汛与灾后全面韧性加固考验',
        viz: { kind: 'flood', d: 20, hold: 0.5, fade: 1.0 },
        on: { y: 2021, m: 7, title: '2021 年「7·20」郑州特大暴雨', desc: '单小时突破 200 毫米的罕见极端强降雨令主城多处严重积水内涝，全市紧急启动防汛抢险与全网排涝韧性升级。' },
        damage: { area: FLOOD_AREA },
        why: '2021 年 7 月 20 日郑州遭遇历史罕见特大暴雨，深刻推动全国城市轨道交通抬高防淹挡板与应急联动标准。' },
      { use: 'foresight', level: 'mid', icon: 'flag', label: '新郑机场 T2 与航空港空铁枢纽提前布局',
        id: 'zz-airport', at: 'zz_cgo_lm', ym: [2015, 12], before: 2014, r: 7, region: 'airport_zone', title: '新郑机场 T2 航站楼与双跑道投运',
        hit: '新郑机场二期双跑道与超大 X 形 T2 航站楼震撼亮相，早已修抵空港的{st}站让航空旅客与港区产业通勤一步到位！',
        miss: '新郑机场迈入双跑道千万级大空港时代，却与市区相距三十公里且缺乏快速直达轨道，地面高速车流大排长龙。',
        why: '2015 年底新郑机场 T2 与二跑道启用，2017 年城郊线开通实现主城地铁直达新郑机场。' },
      { use: 'conserve', level: 'light', icon: 'building', label: '3600 年郑州商代都城遗址保护',
        text: '管城老城保留着 3600 年前的商代夯土城墙遗址与郑州文庙，周边地下穿越须做好遗址防护与文保审批',
        regions: ['guancheng'],
        guards: ['zz_shangwall'],
        why: '郑州商城是商朝早期都城亳都遗址，3600 年城垣至今矗立在管城中心区。' },
      { use: 'roadTransit', icon: 'bus', label: '农业路与中州大道快速公交（BRT）', text: '2009 年通车的郑州 BRT 网络覆盖二环与农业路高架，但千万级特大城市通勤洪流仍须地铁骨干承托',
        why: '郑州曾建成中西部规模最大的 BRT 系统，地铁成网后与 BRT 形成骨干+接驳协作。' },
      { use: 'modeChart', existing: true, why: '郑州常规公交与 BRT 出行比重为估算。' },
      { use: 'tourism', icon: 'camera', label: '黄帝故里、商都遗址、如意湖与方特绿博',
        text: '农历三月黄帝故里拜祖大典、二七纪念塔、河南博物院、郑东如意湖与商代王城遗址公园吸引中原与全国游客',
        why: '郑州作为华夏文明重要发祥地与中原消费中心，节假日商圈与文博场馆客流旺盛。' },
      { use: 'scenic', label: '黄河国家湿地公园生态保护带', why: '北缘黄河滩区湿地与生态廊道禁止地面城市开发。' },
      { use: 'finance', flavor: 'cn' },
    ],
    city: '郑州', festivals: ['spring', 'lantern', 'zzhuangdi', 'guoqing'],
    riverName: '黄河', hsrYear: 2012,
    roadsAtStart: true,
    stages: [[2007, '铁路十字与郑东启航'], [2013, '米字高铁与首通地铁'], [2019, '环线成网与空港飞跃']], stageLast: '千万级国家中心城市时代',
    eras: [
      { id: 'zz-e1', from: 2000, name: '铁路十字与郑东启航', tag: '史实',
        summary: '史实：2000 年的郑州以二七广场与京广—陇海交汇的郑州火车站为绝对核心，常住人口迅速膨胀；2003 年黑川纪章主笔的郑东新区破土动工，2005 年河南大学/郑大等高校外迁高新与龙子湖。估算：东西向中原路—金水路与南北向花园路通勤高度饱和。',
        grow: { pop: { jinshui: 1.35, erqi: 1.25, zhongyuan: 1.3, guancheng: 1.2, zhengdong: 2.6, huiji: 1.45 },
          jobs: { jinshui: 1.4, erqi: 1.3, zhengdong: 2.9, zhongyuan: 1.35 } },
        demand: { decayHW: 1.0 },
        corridors: [{ a: 'zhongyuan', b: 'erqi', f: 1.3 }, { a: 'jinshui', b: 'erqi', f: 1.3 }, { a: 'zhengdong', b: 'jinshui', f: 1.25 }],
        goals: [{ id: 'zz-g1', type: 'connect', months: 48, reward: 52000, title: '中原东西脊梁：碧沙岗到二七广场与会展中心', desc: '先沿建设路—人民路—金水东路打通郑州客流最密的东西中轴。连接碧沙岗、郑州火车站、二七广场、紫荆山与会展中心。', anchors: [sa('碧沙岗'), sa('郑州火车站'), sa('二七广场'), sa('紫荆山'), sa('会展中心')].filter(Boolean) }] },
      { id: 'zz-e2', from: 2010, name: '米字高铁、航空港与地铁破冰', tag: '史实',
        summary: '史实：2012 年郑州东站建成通车拉开「米」字形高铁序幕；2013 年郑州航空港获批首个国家级实验区，同年 12 月郑州地铁 1 号线通车迈入地铁时代；2015 年新郑机场 T2 与二跑道投运；2017 年城郊线（市域快线 `rapid` 制式）直抵机场！估算：郑东、高新与航空港全面爆发。',
        grow: { pop: { zhengdong: 2.8, airport_zone: 3.2, zhongyuan: 1.65, huiji: 1.85, guancheng: 1.55, jinshui: 1.2 },
          jobs: { zhengdong: 3.0, airport_zone: 3.4, zhongyuan: 1.65, jinshui: 1.35 } },
        demand: { sh: 1.10, hub: 1.24, decayHW: 1.08 },
        corridors: [{ a: 'zhengdong', b: 'jinshui', f: 1.38 }, { a: 'airport_zone', b: 'guancheng', f: 1.32 }],
        goals: [{ id: 'zz-g2', type: 'connect', months: 48, reward: 58000, title: '直通米字高铁总枢纽：紫荆山到郑州东站', desc: '把主城核心紫荆山、会展中心与全国米字形高铁枢纽郑州东站一轨贯通。连接紫荆山、会展中心、黄河南路与郑州东站。', anchors: [sa('紫荆山'), sa('会展中心'), sa('黄河南路'), sa('郑州东站')].filter(Boolean) }] },
      { id: 'zz-e3', from: 2019, name: '5 号环线成网、防汛韧性与千万大都会', tag: '史实',
        summary: '史实：2019 年全国罕见的单大环线 5 号线成环通车、郑州奥体中心承办全国少数民族运动会；2021 年经受「7·20」特大暴雨考验后全网升级防汛韧性；2023 年郑许市域铁路贯通航空港！估算：市域快线与环放射双层网络全面成熟。',
        grow: { pop: { airport_zone: 2.4, zhengdong: 2.0, huiji: 1.7, zhongyuan: 1.55, zhongmu_e: 1.8 },
          jobs: { zhengdong: 2.2, airport_zone: 2.5, zhongyuan: 1.6, guancheng: 1.5 } },
        demand: { sh: 1.15, lz: 1.20, hub: 1.28, decayHW: 1.15 },
        corridors: [{ a: 'airport_zone', b: 'zhengdong', f: 1.38 }, { a: 'zhongyuan', b: 'zhengdong', f: 1.3 }] },
      { id: 'zz-e4', from: 2027, name: '模拟未来', tag: '模拟',
        summary: '模拟：此后的发展按模型推演，不代表真实历史。估算：郑州都市圈沿郑开、郑许与航空港持续做强。',
        grow: { pop: { airport_zone: 1.6, zhongmu_e: 1.6, outer: 1.5 }, jobs: { zhengdong: 1.6, airport_zone: 1.7 } },
        demand: { hub: 1.25, lz: 1.18 } },
    ],
    briefing: {
      lead: '「火车拉来的城市」郑州坐镇中原腹地，2000 年开局时尚无地铁，却即将迎来中国城市史上罕见的三大空间飞跃：2003 郑东新区如意湖崛起、2012 全国「米」字形高铁总枢纽郑州东站落成、2013 国家级航空港与双跑道新郑国际机场腾飞！你可以在主城构筑环放射大运量地铁，并在 2017 年解锁最高 140 km/h 的市域快线（rapid 制式）飞驰 30 公里直达新郑机场，同时经受 2021 年「7·20」特大暴雨防汛考验！',
      modes: [
        ['metro', '主城地铁 + 郑许/机场市域快线（2017）', '开局可修建大运量地铁（含 6A 环线）；2017 年起解锁最高 140 km/h 市域快线（rapid 制式），飞速直通新郑国际机场与航空港区！'],
        ['bus', '二环与农业路 BRT 快速公交', '2009 年起形成高密度 BRT 网，在轨网成熟前承担庞大地面通勤。'],
        ['rail', '郑州站 + 2012 郑州东站米字高铁', '京广、陇海与米字形高铁在此交汇，双超级铁路枢纽客流惊人。'],
        ['plane', '图内新郑国际机场（CGO）双跑道', '41 km × 46 km 大图完整纳入南侧新郑国际机场双跑道与 T1/T2 3D 航站楼！'],
      ],
    },
    airport: null,
    linkRoadYears: true,
    bg: {
      name: '郑州公交、BRT 与京广/陇海/郑机铁路', share: BG_SHARE, modes: MODES,
      road: [[2000, 0.34], [2012, 0.42], [2024, 0.40]], slow: [[2000, 1.28], [2015, 1.44], [2024, 1.38]],
      speed: [[2000, 17]], wait: [[2000, 10], [2012, 8], [2024, 6.5]],
      fare: [[2000, 1.0], [2012, 1.5], [2024, 2.0]],
      maxShare: 0.76, waitCap: 18, lines: BG_LINES,
    },
    // 郑州新郑国际机场双跑道（OSM 实测：12R/30L 1997 启用，12L/30R 2015 二期启用）
    runways: [
      { a: ll(34.52533, 113.82346), b: ll(34.51332, 113.85885), from: 2000 },
      { a: ll(34.53994, 113.83935), b: ll(34.52675, 113.87804), from: 2015 },
    ],
    regions: [
      { id: 'cgo_air', name: '郑州新郑国际机场（CGO）', poly: CGO_AIR, open: null, hub: true, empty: true, lockNote: '机场跑道区域不开发，可在 T2 综合交通换乘中心地下设站接驳', note: '中国中部客货运双枢纽国际机场，2015 年迈入双跑道时代（史实）' },
      { id: 'yellow_wetland', name: '郑州黄河国家湿地保护带', poly: YELLOW_WETLAND, scenic: true, relief: 1, open: null, note: '黄河滩区湿地生态保护廊道：地面不能开发' },
      { id: 'shang_wall', name: '郑州商代都城遗址公园', poly: SHANG_WALL, open: 2000, plan: 'oldmix', note: '3600 年商代亳都城墙遗址与郑州文庙核心文保片区（史实）' },
      { id: 'zhengdong', name: '郑东新区（CBD 如意湖·郑州东站·北龙湖）', poly: ZHENGDONG_CBD, open: 2003, plan: 'cbd', note: '黑川纪章环形 CBD、千玺广场、北龙湖金融岛与米字形高铁郑州东站（史实）' },
      { id: 'airport_zone', name: '郑州航空港经济综合实验区', poly: AIRPORT_ZONE, open: 2010, plan: 'resind', island: true, note: '中国首个国家级航空港经济综合实验区、智能终端制造与新郑机场门户（史实）' },
      { id: 'jinshui', name: '金水主城（紫荆山·花园路·文化路）', district: ['金水区'], open: 2000, plan: 'cbd', note: '省委省政府、紫荆山枢纽、河南博物院与高密度商业居住核心（史实）' },
      { id: 'erqi', name: '二七老城（二七广场·郑州火车站）', district: ['二七区'], open: 2000, plan: 'cbd', note: '二七纪念塔商圈、亚洲最大铁路客运编组枢纽之一郑州站与大学路（史实）' },
      { id: 'zhongyuan', name: '中原与高新区（碧沙岗·郑大·奥体）', district: ['中原区'], open: 2000, plan: 'mix', note: '碧沙岗、市委市政府、郑州大学新校区与 2019 郑州奥体中心（史实）' },
      { id: 'guancheng', name: '管城与经开区（东大街·航海广场）', district: ['管城回族区'], open: 2000, plan: 'mix', note: '老商都城厢、东大街、宇通工业与郑州经开区（史实）' },
      { id: 'huiji', name: '惠济区（省体育中心·北大学城）', district: ['惠济区'], open: 2004, plan: 'res', note: '花园口南翼居住区、省体育中心与黄河迎宾馆生态带（史实）' },
      { id: 'zhongmu_e', name: '中牟·新郑·荥阳近郊走廊', district: ['中牟县', '新郑市', '荥阳市', '新密市', '原阳县'], open: 2010, plan: 'res', note: '郑开同城、郑新融城与郑西拓展近郊带（史实）' },
    ],
    defaultRegion: { id: 'outer', name: '郑州都市圈外围片区', open: 2016, plan: 'res', sim: true },
    plans: CM.DATA.plans,
    // 2000 年人口与就业中心（估算，地图核心区约 420 万人）
    centers: [
      at(34.7520, 113.6660, { pop: 78000, jobs: 210000, r: 1.3 }), // 二七广场·郑州火车站
      at(34.7630, 113.6790, { pop: 72000, jobs: 165000, r: 1.3 }), // 紫荆山·花园路·金水路
      at(34.7550, 113.6180, { pop: 62000, jobs: 118000, r: 1.3 }), // 碧沙岗·绿城广场·中原路
      at(34.7980, 113.6720, { pop: 58000, jobs: 96000, r: 1.3 }),  // 文化路·农业大学·东风路
      at(34.7490, 113.6880, { pop: 54000, jobs: 88000, r: 1.2 }),  // 管城东大街·商代城墙
      at(34.7210, 113.6980, { pop: 46000, jobs: 76000, r: 1.3 }),  // 航海广场·南五里堡
      at(34.7730, 113.7320, { pop: 32000, jobs: 98000, r: 1.3 }),  // 郑东新区 CBD 如意湖
      at(34.7590, 113.7780, { pop: 24000, jobs: 72000, r: 1.3 }),  // 郑州东站片区
      at(34.8170, 113.5360, { pop: 34000, jobs: 64000, r: 1.4 }),  // 高新区·郑州大学
      at(34.7220, 113.7600, { pop: 26000, jobs: 62000, r: 1.3 }),  // 郑州经开区
      at(34.8350, 113.6350, { pop: 28000, jobs: 44000, r: 1.3 }),  // 惠济·省体育中心
      at(34.5550, 113.8450, { pop: 18000, jobs: 52000, r: 1.5 }),  // 航空港区北翼与新郑机场
    ],
    rural: { pop: 360, jobs: 105 },
    roadYears: { '连霍高速': 2001, '京港澳高速': 2000, '陇海快速路': 2015, '农业快速路': 2016, '中州大道': 2000 },
    bridgeYears: {}, bridgeDefaultYear: 2000,
    railYears: { '京广高铁': 2012, '徐兰高铁': 2010, '郑机城际': 2015 },
    simRoads: [],
    landmarks: [
      Object.assign(at(34.7521, 113.6660), { id: 'zz_erqi', name: '二七纪念塔（二七广场）', w: 120, d: 120, year: 1971, kind: 'tower', h: 63 }),
      Object.assign(at(34.7460, 113.6580), { id: 'zz_station', name: '郑州火车站', w: 260, d: 145, year: 2000, kind: 'hall' }),
      Object.assign(at(34.7730, 113.7320), { id: 'zz_corn', name: '郑东千玺广场「大玉米」与如意湖', w: 105, d: 105, year: 2011, kind: 'skyscraper', h: 280, shore: true }),
      Object.assign(at(34.7705, 113.7265), { id: 'zz_expo', name: '郑州国际会展中心', w: 280, d: 170, year: 2005, kind: 'expo', shore: true }),
      Object.assign(at(34.7602, 113.7733), { id: 'zz_east_hsr', name: '郑州东站（米字形高铁总枢纽）', w: 340, d: 190, year: 2012, kind: 'hall' }),
      Object.assign(at(34.7485, 113.6860), { id: 'zz_shangwall', name: '郑州商代古城墙遗址', w: 210, d: 140, year: 2000, kind: 'temple' }),
      Object.assign(at(34.7892, 113.6718), { id: 'zz_museum', name: '河南博物院', w: 210, d: 165, year: 2000, kind: 'palace' }),
      Object.assign(at(34.8120, 113.7310), { id: 'zz_finisland', name: '北龙湖中原科技城金融岛', w: 250, d: 250, year: 2019, kind: 'expo', shore: true }),
      Object.assign(at(34.7420, 113.5410), { id: 'zz_olympic', name: '郑州奥林匹克体育中心', w: 310, d: 250, year: 2019, kind: 'stadium' }),
      Object.assign(at(34.8165, 113.5355), { id: 'zz_zzu', name: '郑州大学（主校区）', w: 340, d: 260, year: 2001, kind: 'campus' }),
      Object.assign(at(34.5266, 113.8490), { id: 'zz_cgo_lm', name: '郑州新郑国际机场 T2 航站区', w: 280, d: 220, year: 2015, kind: 'hall' }),
    ],
    facilities: [
      // 图内郑州新郑国际机场（双跑道 + T1/T2）
      { id: 'zz_cgo', n: '郑州新郑国际机场（CGO）', t: 'air', at: ll(34.5265, 113.8450), rw: [ll(34.52533, 113.82346), ll(34.51332, 113.85885)], y0: 2000,
        pax: [[2000, 1.5], [2010, 4.8], [2016, 11.5], [2019, 16.5], [2020.3, 9.5], [2025, 16.2], [2038, 22.0]], note: '中原国际客货运双枢纽机场，2015 年启用二跑道与 X 形 T2 综合换乘中心。' },
      // 超级铁路枢纽
      { id: 'zz_rail_main', n: '郑州火车站', t: 'rail', lm: 'zz_station', pax: [[2000, 11.5], [2010, 14.2], [2018, 9.8], [2025, 10.5]] },
      { id: 'zz_rail_east', n: '郑州东站（米字形高铁）', t: 'rail', lm: 'zz_east_hsr', y0: [2012, 9], pax: [[2012.8, 8.5], [2018, 20.5], [2025, 26.8]] },
      // 商圈、商务区、场馆、高校与医院
      { id: 'zz_erqi_cbd', n: '二七广场百年商圈', t: 'cbd', lm: 'zz_erqi', tour: true, w: [[2000, 0.110], [2020, 0.095]] },
      { id: 'zz_cbd_zd', n: '郑东新区 CBD 如意湖与北龙湖', t: 'cbd', lm: 'zz_corn', y0: 2005, tour: true, w: [[2005, 0.032], [2015, 0.082], [2024, 0.105]] },
      { id: 'zz_zijing_shop', n: '紫荆山与国贸花园路商圈', t: 'shop', at: stAt('紫荆山', 34.7630, 113.6790), w: 0.086 },
      { id: 'zz_expo_f', n: '郑州国际会展中心', t: 'venue', lm: 'zz_expo', y0: 2005, w: 0.044 },
      { id: 'zz_museum_f', n: '河南博物院', t: 'scenic', lm: 'zz_museum', tour: true, w: 0.048 },
      { id: 'zz_olympic_f', n: '郑州奥林匹克体育中心', t: 'stadium', lm: 'zz_olympic', y0: 2019, w: 0.044 },
      { id: 'zz_zzu_f', n: '郑州大学（主校区）', t: 'uni', lm: 'zz_zzu', y0: 2001, w: 0.068 },
      { id: 'zz_lzh_uni', n: '龙子湖高校园区', t: 'uni', at: stAt('河南大学新区', 34.8199, 113.8066), y0: 2006, w: 0.058 },
      { id: 'zz_hosp1', n: '郑州大学第一附属医院（河医院区）', t: 'hosp', at: stAt('郑大一附院', 34.7568, 113.6390), w: 0.085 },
      { id: 'zz_hosp2', n: '河南省人民医院', t: 'hosp', at: stAt('省人民医院', 34.7756, 113.6867), w: 0.060 },
    ],
    districtLabels: [],
    tourism: [[2000, 0.85], [2010, 1.35], [2019, 2.05], [2020.3, 0.8], [2025, 2.35], [2040, 2.6]],
    events: [
      { y: 2003, m: 1, tag: '史实', title: '郑东新区破土动工', desc: '按黑川纪章环形水城蓝图开工的郑东新区拉开大幕，郑州从传统铁路城迈向现代大都市。', fx: { grow: { region: ['zhengdong'], jobs: 2.2, years: 10 } } },
      { y: 2009, m: 5, tag: '史实', title: '郑州快速公交（BRT）系统通车', desc: 'B1 等环线快速公交在二环与农业路投运，缓解主城地面公交燃眉之急。' },
      { y: 2012, m: 9, tag: '史实', title: '京广高铁通车 · 郑州东站启用', desc: '郑州东站正式开门迎客，奠定全国首座「米」字形高铁总枢纽的核心地位！', task: { id: 'zz-e1', type: 'facShare', fac: 'zz_rail_east', target: 0.28, months: 42, rewardMonths: 1, title: '米字高铁总枢纽：直通郑州东站', desc: '让郑州东站到发旅客中至少 28% 乘坐你的地铁线路！' } },
      { y: 2013, m: 3, tag: '史实', title: '中国首个国家级航空港经济综合实验区获批', desc: '郑州航空港区升级国家级战略平台，智能制造、国际货运与百万人口新城拔地而起！', fx: { grow: { region: ['airport_zone'], jobs: 2.5, years: 10 } } },
      { y: 2013, m: 12, tag: '史实', title: '史实背景：郑州地铁 1 号线通车', desc: '现实中郑州成为中原首个开通地铁的城市；本局线网完全由你自主规划。' },
      { y: 2015, m: 12, tag: '史实', title: '新郑机场二跑道与 T2 航站楼启用', desc: 'X 形超大 T2 航站楼与第二跑道投入使用，新郑机场跃升中部最大国际航空门户。' },
      { y: 2017, m: 1, tag: '史实', title: '郑许/空港市域快线（rapid 制式）解锁', desc: '最高时速 140 km 的市域快线制式解锁！非常适合跨越三十公里长距离直通航空港区与新郑国际机场。', task: { id: 'zz-e2', type: 'facShare', fac: 'zz_cgo', target: 0.22, months: 48, rewardMonths: 1, title: '空铁联运：市域快线直达新郑国际机场', desc: '让新郑国际机场（CGO）进出旅客中至少 22% 乘坐你的市域快线或地铁！' } },
      { y: 2019, m: 5, tag: '史实', title: '史实背景：郑州 5 号环线通车与奥体中心亮相', desc: '现实中全国知名的 40.4 km 地铁大环线成环运营，同年郑州奥体中心迎来国家级综合运动会。' },
      { y: 2027, m: 1, tag: '模拟', title: '进入模拟发展阶段', desc: '此后人口、道路与片区变化按模拟规则推演，不代表真实历史。' },
    ],
    histTasks: [
      { id: 'zz1', appear: [2000, 6], deadline: [2009, 12], type: 'connect', reward: 52000, title: '中原东西第一线：碧沙岗、二七广场到紫荆山与会展中心', desc: '沿建设路—人民路—金水东路构筑老城到郑东的大运量骨干。连接碧沙岗、郑州火车站、二七广场、紫荆山与会展中心。', anchors: [sa('碧沙岗'), sa('郑州火车站'), sa('二七广场'), sa('紫荆山'), sa('会展中心')] },
      { id: 'zz2', appear: [2003, 1], deadline: [2012, 12], type: 'connect', reward: 54000, title: '花园路南北主轴：刘庄到紫荆山与南三环', desc: '沿花园路—紫荆山路打通郑州南北最繁忙的通勤纵轴。连接刘庄、东风路、紫荆山、东大街与南三环。', anchors: [sa('刘庄'), sa('东风路'), sa('紫荆山'), sa('东大街'), sa('南三环')] },
      { id: 'zz3', appear: [2006, 1], deadline: [2015, 12], type: 'connect', reward: 56000, title: '高铁东进：会展中心到郑州东站与龙子湖', desc: '配合米字形高铁总枢纽启用，把市中心向东延至郑州东站与大学园区。连接会展中心、黄河南路、郑州东站与市体育中心。', anchors: [sa('会展中心'), sa('黄河南路'), sa('郑州东站'), sa('市体育中心')] },
      { id: 'zz4', appear: [2008, 1], deadline: [2017, 12], type: 'connect', reward: 54000, title: '高新学府走廊：碧沙岗到西流湖与郑州大学', desc: '把 1 号线向西延入高新区与郑州大学主校区。连接碧沙岗、秦岭路、西流湖、郑州大学与河南工业大学。', anchors: [sa('碧沙岗'), sa('秦岭路'), sa('西流湖'), sa('郑州大学'), sa('河南工业大学')] },
      { id: 'zz5', appear: [2010, 1], deadline: [2019, 12], type: 'coverage', target: 0.36, reward: 60000, title: '千万中原城破局：覆盖超三成半人口', desc: '步行 15 分钟可达地铁或市域快线车站的人口不低于全图人口的 36%。' },
      { id: 'zz6', appear: [2012, 1], deadline: [2021, 12], type: 'connect', reward: 58000, title: '5 号大环线格局：黄河路、郑州东站、航海广场与五一公园', desc: '串联主城四大方位与两大铁路核心，缓解中心换乘压力！连接黄河路、郑州东站、航海广场、市第二人民医院与五一公园。', anchors: [sa('黄河路'), sa('郑州东站'), sa('航海广场'), sa('市第二人民医院'), sa('五一公园')] },
      { id: 'zz7', appear: [2014, 1], deadline: [2023, 12], type: 'connect', reward: 56000, title: '商都对角线：省体育中心、大石桥到经开中心', desc: '从西北惠济经老城直穿东南部经开区。连接省体育中心、大石桥、二七广场、东大街与经开中心广场。', anchors: [sa('省体育中心'), sa('大石桥'), sa('二七广场'), sa('东大街'), sa('经开中心广场')] },
      { id: 'zz8', appear: [2016, 1], deadline: [2025, 12], type: 'connect', reward: 64000, title: '飞驰航空港：南三环直通新郑国际机场', desc: '用新解锁的 140 km/h 市域快线（rapid 制式）或地铁，跨越 30 公里打通主城与新郑国际机场！连接南三环、港区北与新郑机场。', anchors: [sa('南三环'), sa('港区北'), sa('新郑机场')] },
      { id: 'zz9', appear: [2018, 1], deadline: [2026, 12], type: 'connect', reward: 56000, title: '北龙湖金融岛与高校环', desc: '服务郑东新区北龙湖金融岛与龙子湖大学城。连接龙湖南、金融岛北、龙湖中环北与河南大学新区。', anchors: [sa('龙湖南'), sa('金融岛北'), sa('龙湖中环北'), sa('河南大学新区')] },
      { id: 'zz10', appear: [2019, 1], deadline: [2026, 12], type: 'connect', reward: 54000, title: '西翼文体新城：绿城广场直抵郑州奥体中心', desc: '把老城西翼与市民公共文化服务区、奥体中心连为一体。连接绿城广场、西流湖公园南与奥体中心。', anchors: [sa('绿城广场'), sa('西流湖公园南'), sa('奥体中心')] },
      { id: 'zz11', appear: [2021, 1], deadline: [2026, 12], type: 'connect', reward: 54000, title: '北进黄河迎宾与北大学城', desc: '把惠济北翼高校与黄河迎宾片区接入骨干网。连接刘庄、黄河迎宾馆与北大学城。', anchors: [sa('刘庄'), sa('黄河迎宾馆'), sa('北大学城')] },
    ].map(function (t) { if (t.anchors) t.anchors = t.anchors.filter(Boolean); return t; }),
    dynTasks: [
      { id: 'zzd1', from: [2008, 1], to: [2024, 12], type: 'connect', months: 36, reward: 42000, title: '经开与滨河国际新城直通车', desc: '把东南部经开区与滨河新城接入主城线网。连接航海广场、经开中心广场与滨河新城。', anchors: [sa('航海广场'), sa('经开中心广场'), sa('滨河新城')] },
      { id: 'zzd2', from: [2013, 1], to: [2026, 12], type: 'connect', months: 36, reward: 44000, title: '医疗干线：郑大一附院到省人民医院', desc: '串联中原两大超级医院与老城核心。连接郑大一附院、紫荆山与省人民医院。', anchors: [sa('郑大一附院'), sa('紫荆山'), sa('省人民医院')] },
      { id: 'zzd3', from: [2018, 1], to: [2026, 12], type: 'connect', months: 36, reward: 46000, title: '航空港东拓会展门户', desc: '打通新郑机场与航空港东翼机场东、会展片区。连接新郑机场、机场东与港区会展。', anchors: [sa('新郑机场'), sa('机场东'), sa('港区会展')] },
    ].map(function (t) { t.anchors = t.anchors.filter(Boolean); return t; }),
    taskNote: '历史主题任务参考郑州地铁 1、2、3、4、5、6、8 号线与城郊/郑许市域快线格局，不要求复刻真实线位。',
    scenarios: [
      { id: 'zz-sc1', theme: '郑州：中原大环', title: '建成围合二七与紫荆山的地铁大环线', type: 'loop', from: [2010, 1], to: [2025, 12], months: 66, rewardMonths: 3,
        desc: '像传奇的郑州 5 号环线那样，在二七广场与紫荆山外围建成一条至少 28 km 的闭合地铁大环线，衔接三条以上放射干线并串联四座换乘枢纽！',
        tips: ['沿黄河路—中州大道—航海路—桐柏路走环形走廊最能发挥换乘集散效率', '配属 6 节大运量 A 型列车应对环线超高断面客流', '把郑州东站与二七、紫荆山接入环线放射体系'] },
      { id: 'zz-sc2', theme: '郑州：飞驰空港', title: '30 公里市域快线直通新郑国际机场', type: 'budgetConnect', from: [2015, 1], to: [2026, 12], months: 60, rewardMonths: 3, budgetX: 1.65,
        anchors: [['紫荆山', 3], ['南三环', 3], ['港区北', 3], ['新郑机场', 3]],
        desc: '主城距离新郑机场超过三十公里。善用 2017 年解锁的 140 km/h 市域快线（rapid 制式），在预算内把紫荆山、南三环、港区北与新郑国际机场一线贯通！',
        tips: ['长距离跨郊区段选用高架或地面市域快线可大幅节省投资', '采用大站距高速度配置，最大限度压缩市区至机场旅行时间'] },
    ],
    dataNote: [
      ['真实地理', 'hist', '黄河与河湖水系、干道、京广/陇海/米字高铁走廊、绿地、区街边界与 233 座真实地铁/铁路站名来自 OpenStreetMap（© OpenStreetMap 贡献者，ODbL 1.0），按 250 m 网格投影。'],
      ['史实参考', 'hist', '2003 郑东新区开工、2009 BRT 开通、2012 郑州东站启用、2013 国家级航空港区获批与地铁 1 号线通车、2015 新郑机场二跑道与 T2、2017 城郊机场线、2019 5 号环线与奥体中心、2021 「7·20」特大暴雨。'],
      ['估算', 'est', '2000 年人口与就业分布、增长曲线、BRT 与公交比重、机场与双铁路枢纽客流、防汛维修与经营参数。'],
      ['模拟', 'sim', '2026 年之后的发展、居民出行选择、道路拥堵、客流与财政结果。真实的郑州地铁不会自动出现。'],
      ['', '', '本图为非商业社区改版地图，模拟结果不得作为真实郑州交通规划预测。'],
    ],
    // 线路配色参考郑州地铁官方色系（1红、2黄、3橙、4蓝、5绿、城郊市域青）
    lineColorsNice: ['#d62828', '#e6a817', '#ff6600', '#0072bc', '#2e9e5b', '#7b4397', '#0097a7', '#c2185b'],
  };

  data.places = (G.places || []).map(function (p) { return [p[0], p[1], p[2], p[3]]; });
  for (const lm of data.landmarks) lm.real = true;

  (CM.MAP_LIST = CM.MAP_LIST || []).push({
    id: 'zz', name: '郑州', title: '郑州 · 2000', sub: '真实地理 · 2000 年起 · 人民币 · 米字高铁、大环线与航空港快线 · 社区扩展',
    desc: '中原千万级枢纽大都会：从 2000 年二七老城零地铁起步，见证郑东新区如意湖、2012「米」字形高铁郑州东站、5 号大环线与国家级航空港崛起，用 140 km/h 市域快线直达图内双跑道新郑机场，并经受 2021「7·20」特大暴雨考验。',
    facts: [['范围', '41 km × 46 km'], ['起始', '2000 年'], ['人口', '约 420 万'], ['货币', '人民币（CNY）'], ['制式', '地铁 + 市域快线（2017）'], ['模式', '经营挑战 / 自由建造']],
    modes: ['challenge', 'free'], kind: 'real', mapVersion: 1,
    region: '中国内地', tagline: '火车拉来的中原枢纽：筑 5 号大环线、接米字高铁、以市域快线直抵新郑国际机场', difficulty: 2, tags: ['米字高铁', '环线挑战', '市域快线', '暴雨韧性', '社区扩展'],
    intro: '郑州雄踞京广与陇海两大铁路动脉的十字交点，2000 年时还是单核紧密的二七老城、尚无地铁。未来二十余年，你将亲历黑川纪章规划的郑东新区如意湖与北龙湖金融岛拔地而起、2012 年全国首座「米」字形高铁总枢纽郑州东站震撼启用、5 号环线与奥体中心落成，以及南翼三十公里外国家级航空港区与双跑道新郑国际机场的腾飞——用大运量地铁叠加 2017 年解锁的 140 km/h 市域快线，驾驭千万级中原客流并挺过 2021 特大暴雨考验！',
    features: [
      ['building', '郑东新区与国家级航空港双翼', '2003 郑东新区如意湖 + 2013 航空港实验区，重塑主城—郑东—空港超大格局'],
      ['train', '大运量地铁 + 140 km/h 市域快线（2017）', '主城建环放射地铁，2017 解锁市域快线（rapid 制式）高速飞驰直达新郑机场'],
      ['flag', '双超级铁路总站 + 双跑道新郑机场', '郑州站、2012 米字高铁郑州东站与图内双跑道 CGO 机场全同图呈现'],
      ['wave', '2021「7·20」特大暴雨防汛大考', '实景水浸特效与防汛韧性考验，还原城市轨交安全升级史'],
    ],
    highlights: [[2003, '郑东新区开工'], [2009, 'BRT 快速公交成网'], [2012, '米字高铁郑州东站'], [2013, '国家级航空港 & 1 号线背景'], [2015, '新郑机场 T2 双跑道'], [2017, '市域快线制式解锁'], [2021, '7·20 特大暴雨防汛考验']],
    geo: G, data: data,
    cfg: {
      W: 164, H: 184, ZONE: 4, START: { y: 2000, m: 1, d: 1, minute: 360 },
      systems: {
        list: ['metro', 'rapid'], def: 'metro',
        metro: { name: '地铁', short: '地铁', tip: '全立交、6 节大运量城区地铁（含 A/B 型）：适合主城十字、环线与郑东核心高密走廊' },
        rapid: { name: '市域快线（空港线）', short: '市域快线', tip: '最高时速 140 km 的城郊/郑许市域快线：大站距高速度，专为跨越 30 公里直达航空港区与新郑国际机场打造', from: 2017, types: ['elevated', 'surface', 'underground'], carsBySize: { S: 4, M: 6, L: 8, XL: 8 }, carCap: 235, vmaxK: 1.0, dwell: 25, maxKmh: 140, track: { surface: 0.45, elevated: 0.68, underground: 0.92 }, station: { surface: 0.42, elevated: 0.60, underground: 0.85 }, stationOps: 0.72, minRK: 1.25 },
      },
      workWeek: { sat: [[2000, 0.55], [2020, 0.45]], school: [[2000, 0.45], [2020, 0.28]] },
      growth: Object.assign({}, CM.CFG.growth, {
        popCurve: [[2000, 4.20e6], [2005, 5.10e6], [2010, 6.20e6], [2015, 7.40e6], [2020, 8.95e6], [2026, 9.80e6], [2035, 10.6e6], [2050, 11.2e6], [2300, 11.6e6]],
        histEnd: 2026,
        jobsRatio: [[2000, 0.50], [2012, 0.54], [2024, 0.57]],
      }),
      money: { code: 'CNY', unit: '元', wan: '万元', yi: '亿元', sym: '¥' },
      econBase: 2000,
      cost: Object.assign({}, CM.CFG.cost, {
        trackPerKm: { underground: 16800, surface: 4000, elevated: 7200 },
        riverPerKm: { underground: 28000, surface: 13500, elevated: 15500 },
        hillPerKm: 5000, protectedPerKm: 6500,
        station: { underground: { S: 12500, M: 20500, L: 32500 }, elevated: { S: 5200, M: 8400, L: 13500 }, surface: { S: 3000, M: 4800, L: 7800 } },
        demolishPerCell: 25000,
        inflation: [[2000, 0.026], [2010, 0.036], [2020, 0.024], [2027, 0.02]],
      }),
      ops: Object.assign({}, CM.CFG.ops, { carKmCost: 0.0015, stationDaily: { S: 1.3, M: 2.2, L: 3.6 }, inflation: [[2000, 0.026], [2015, 0.030], [2027, 0.02]] }),
      fareDefault: { mode: 'dist', base: 2, step: 1, stepKm: 6, cap: 10 }, fareRange: { min: 0, max: 16, step: 0.5, scale: true },
      economy: Object.assign({}, CM.CFG.economy, {
        startFunds: 240000,
        grantBase: [[2000, 6200], [2008, 10800], [2015, 17500], [2020, 22500], [2025, 25500], [2035, 27800], [2050, 29000]],
        debtLimit: -165000, rewardScale: 0.14,
        bonds: { local: { rate: [[2000, 0.048], [2012, 0.043], [2020, 0.034], [2035, 0.032]], quotaMonths: 6, capMonths: 30 }, ct: { spread: 0.015, quotaMonths: 4, capMonths: 18 }, term6: 0.004 },
      }),
      choice: Object.assign({}, CM.CFG.choice, {
        carAccess: 6.2,
        vot: [[2000, 12], [2010, 24], [2020, 42], [2030, 52]],
        carCostPerKm: [[2000, 0.62], [2015, 0.80], [2025, 0.90]],
        parking: [[2000, 3], [2015, 7], [2025, 12]],
        occupancy: [[2000, 2.05], [2015, 1.62], [2025, 1.48]],
        hoRate: [[2000, 0.26], [2015, 0.34], [2025, 0.39]],
        workerRate: [[2000, 0.46], [2015, 0.50], [2025, 0.52]],
        distDecayHW: [[2000, 5.8], [2015, 7.6], [2025, 9.0]],
        distDecayHO: [[2000, 3.0], [2015, 3.9], [2025, 4.6]],
        purposeShare: { sc: [[2000, 0.22], [2025, 0.19]], md: [[2000, 0.06], [2025, 0.08]], lz: [[2000, 0.22], [2025, 0.28]] },
      }),
      road: Object.assign({}, CM.CFG.road, { capGrowth: [[2000, 0.95], [2012, 1.38], [2024, 1.72], [2040, 1.85]] }),
      macro: {
        area: '地图范围（郑州市主城五区、郑东新区与航空港经济综合实验区）', region: '中国内地',
        gdp0: 5400000, revRatio: [[2000, 0.095], [2015, 0.112], [2030, 0.118]], revElastic: 1.25,
        prod: [[2000, 0.082], [2010, 0.095], [2018, 0.068], [2024, 0.055], [2035, 0.040]],
        infl: [[2000, 0.015], [2008, 0.046], [2015, 0.020], [2022, 0.018], [2027, 0.020]], longRun: { infl: 0.02 }, histEnd: 2026,
        struct: { trade: 0.72, fin: 0.62, ind: 0.76, tour: 0.64, prop: 0.72 },
        events: [
          { id: 'gfc2008', y: 2008, m: 10, scale: 0.5 },
          { id: 'zz_airport2013', y: 2013, m: 3, kind: 'boom', scope: '本地', title: '国家级航空港区与米字高铁双驱动', desc: '电子制造、跨境物流与高铁枢纽共振，郑州经济跃居全国万亿俱乐部！', lv: [0.018, 0.022, 0.018, 0.010, 0] },
          { id: 'covid2020', y: 2020, m: 2, scale: 0.8 },
          { id: 'zz_flood2021', y: 2021, m: 7, kind: 'local', scope: '本地', title: '7·20 特大暴雨短期冲击与灾后重建', desc: '暴雨短期扰动消费与生产，随后大规模市政排涝基建拉动恢复。', lv: [-0.016, 0.008, 0.012, 0] },
        ],
      },
    },
    cam: { cx: 68, cy: 68, zoom: 14 },
  });
})(window.CM);
