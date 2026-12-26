'use strict';
// 宁波 · 2000 场景（社区扩展）。地理来自 OpenStreetMap（geo_nb.js，现代数据，含东海与杭州湾海岸线掩码），
// 覆盖 55 km × 40 km（海曙、江北、鄞州、镇海、北仑港、高新区、东钱湖、慈城古城与栎社国际机场），
// 本文件补充 2000 年起的片区开放、三江六岸过江通勤、东部新城与南部商务区崛起、宁波舟山港北仑深水港集群、
// 天一阁与老外滩历史保护、栎社国际机场 T1/T2 航站楼、历史事件、本地任务与人民币经营参数。坐标单位为格（250 m）。
(function (CM) {
  const G = CM.GEOS && CM.GEOS.nb; if (!G) return;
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
  const atSt = function (name, lat, lon, o) { const q = stAt(name, lat, lon); return Object.assign({ x: q[0], y: q[1] }, o); };
  const rail = function (name, lat, lon) { const p = ST1[name] || ST0[name]; if (p) return [name, p[1], p[2]]; const q = ll(lat, lon); return [name, q[0], q[1]]; };

  // 关键功能多边形（近似真实轮廓）
  const AIR_POLY = poly([[29.8390, 121.4420], [29.8390, 121.4820], [29.8120, 121.4820], [29.8120, 121.4420]]);
  const HAISHU_OLD = poly([[29.8820, 121.5310], [29.8820, 121.5590], [29.8630, 121.5590], [29.8630, 121.5310]]);
  const JIANGBEI_OLD = poly([[29.8920, 121.5540], [29.8920, 121.5840], [29.8740, 121.5840], [29.8740, 121.5540]]);
  const EASTERN_NT = poly([[29.8840, 121.5980], [29.8840, 121.6460], [29.8520, 121.6460], [29.8520, 121.5980]]);
  const YINZHOU_S = poly([[29.8350, 121.5280], [29.8350, 121.5920], [29.7920, 121.5920], [29.7920, 121.5280]]);
  const BEILUN_PORT = poly([[29.9560, 121.8050], [29.9560, 121.9250], [29.9140, 121.9250], [29.9140, 121.8050]]);
  const TIANTONG_MT = poly([[29.8350, 121.7200], [29.8350, 121.8600], [29.7400, 121.8600], [29.7400, 121.7200]]);

  // 甬江南北与北仑东西岸片区，用于过江与港城通勤演化
  const CORE_W = ['haishu_old', 'haishu_w', 'yinzhou_c', 'yinzhou_s', 'eastern_nt', 'gaoxin_nb', 'jiangbei_old', 'jiangbei_n'];
  const PORT_E = ['beilun', 'beilun_port', 'xiaogang', 'zhenhai_c', 'zhenhai_ind'];
  const portCorr = function (ep, pp) {
    const out = [];
    for (const a of CORE_W) for (const b of PORT_E) out.push({ a: a, b: b, f: ep });
    for (let i = 0; i < PORT_E.length; i++) for (let j = i; j < PORT_E.length; j++) out.push({ a: PORT_E[i], b: PORT_E[j], f: pp });
    return out;
  };

  // 背景交通：甬江口轮渡（镇海招宝山—北仑戚家山）+ 萧甬/杭深城际铁路（慈城—庄桥—宁波—宁波东—云龙）
  const FERRY_PTS = [[29.9548, 121.7240], [29.9522, 121.7268], [29.9495, 121.7302], [29.9465, 121.7335]].map(function (p) { return ll(p[0], p[1]); });
  const BG_LINES = [
    { id: 'nb_f_yongjiang', kind: 'ferry', name: '甬江口轮渡（招宝山—戚家山）', color: '#2b8cbe', speed: 16, head: [[2000, 15], [2015, 20], [2025, 25]],
      stops: [['招宝山渡口', FERRY_PTS[0][0], FERRY_PTS[0][1]], ['戚家山渡口', FERRY_PTS[FERRY_PTS.length - 1][0], FERRY_PTS[FERRY_PTS.length - 1][1]]], pts: FERRY_PTS },
    { id: 'nb_r_hangshen', kind: 'rail', name: '萧甬与杭深城际（慈城—庄桥—宁波—云龙）', color: '#c0392b', speed: 105, head: [[2000, 48], [2013.5, 26], [2019, 20]],
      stops: [rail('慈城', 29.9777, 121.4454), rail('庄桥', 29.9261, 121.5313), rail('宁波', 29.8646, 121.5326), rail('宁波东', 29.8508, 121.5810), rail('云龙', 29.7765, 121.5880)] },
  ];

  const data = {
    traits: [
      { use: 'cluster', level: 'heavy', star: true, icon: 'factory', label: '世界第一大港与临港制造业',
        text: '北仑深水集装箱港区、镇海绿色石化基地与鄞州南部商务区总部集群按年代崛起，港口物流、汽车与智能装备拉动东西向超强产城通勤',
        towns: [
          { region: 'beilun_port', y: 2004, m: 6, ind: '深水集装箱枢纽港', title: '北仑港三/四期深水泊位投产', desc: '宁波港北仑集装箱吞吐量连年翻番，2006 年启程「宁波—舟山港」一体化并稳居全球货物吞吐量第一大港。' },
          { region: 'zhenhai_ind', y: 2006, m: 8, ind: '石化与临港新材料', title: '镇海石化与蛟川临港产业扩容', desc: '镇海绿色石化基地与临港物流园扩容提质，甬江北岸工业就业高度集聚。' },
          { region: 'yinzhou_s', y: 2008, m: 10, ind: '总部商务与高教研发', title: '鄞州南部商务区全面建成投用', desc: '高楼林立的南部商务区与南高教园区联动，形成宁波民营企业总部与跨境电商高地。' },
        ],
        why: '宁波舟山港自 2009 年起连续蝉联全球货物吞吐量第一大港，北仑港区为核心深水集装箱作业区；镇海炼化为全国最大炼化基地之一；鄞州南部商务区 2006 年开工、2010 年前后成片投用。' },
      { use: 'crossing', star: true, icon: 'bridge', label: '三江六岸与软土过江',
        text: '姚江、奉化江在三江口汇合为甬江奔流入海，把海曙、江北、鄞州、镇海与北仑切成数块；软土淤泥层下穿江隧道造价高昂，跨江通道是全网命脉',
        why: '宁波地处滨海软土平原，姚江、奉化江、甬江三江穿城；随着外滩大桥（2010）、明州大桥（2011）、中兴大桥（2020）及多条过江地铁盾构建成，三江六岸逐步融为一体。' },
      { use: 'newDistrict', star: true, icon: 'building', label: '三江口老城与东部新城东移',
        text: '2000 年天一广场、鼓楼与老外滩是唯一中心；2005 年东部新城破土动工、2014 年市政府东迁、409 米宁波中心大厦崛起，城市迈入「三江口 + 东部新城」双核时代',
        why: '2002 年天一广场开业，2005 年东部新城全面启动建设，2014 年底宁波市行政中心正式迁入东部新城，与南部商务区、三江口构成大都市多核心格局。' },
      { use: 'conserve', level: 'light', icon: 'building', label: '天一阁、月湖与老外滩历史街区',
        regions: ['haishu_old'],
        guards: ['nb_tianyige', 'nb_gulou', 'nb_laowaitan', 'nb_tianfengta'],
        text: '海曙月湖—天一阁—鼓楼老城历史遗存密集，须走地下施工；天一阁、老外滩与天封塔周围另有保护要求',
        why: '宁波 1986 年列为国家历史文化名城，天一阁（1561 年）为亚洲现存最古老私家藏书楼，宁波老外滩（1844 年开埠）早于上海外滩二十年，天封塔始建于唐武则天时期。' },
      { use: 'corridors', icon: 'ferry', label: '甬江口轮渡与杭深城际',
        text: '甬江口招宝山—戚家山轮渡与萧甬、杭深城际铁路按真实车站分走慈城、庄桥、宁波站与云龙方向的部分客流',
        why: '甬江口轮渡长期服务镇海与北仑渡江往来；2013 年杭甬高铁与新宁波站投用后，宁波全面融入长三角高铁两小时圈。' },
      { use: 'transition', level: 'mid', label: '老外滩—甬江老码头转型文创水岸', region: 'jiangbei_old',
        close: { y: 2006, m: 6, title: '老江北货运码头外迁北仑与镇海', desc: '白沙、老外滩沿江货运与客运老码头陆续关停外迁至北仑深水港区，老港区岸线腾退更新。' },
        renew: { y: 2012, m: 5, title: '老外滩与三江口滨江文创带崛起', desc: '百年洋行与仓库改建为历史风貌街区、大剧院与时尚水岸，成为宁波夜间经济与文旅客厅。' },
        replan: [{ year: 2012, region: 'jiangbei_old', plan: 'mix' }],
        why: '老外滩原为宁波开埠百年的客货运老港区，2000 年代货运全面外迁镇海、北仑，老江北岸线成功转型城市文化滨水空间。' },
      { use: 'foresight', level: 'mid', icon: 'flag', label: '东部新城提前布局',
        id: 'nb-eastern', at: 'nb_center', ym: [2014, 12], before: 2013, r: 6, region: 'eastern_nt', title: '宁波市政府正式迁入东部新城',
        hit: '宁波市行政中心正式入驻东部新城，早已建成的{st}站让金融总部、会展与市民出行无缝直连三江口。',
        miss: '宁波市政府迁入东部新城，这里高楼林立却尚未接通地铁，早晚通途路与宁穿路车流拥堵。',
        why: '2014 年底宁波市行政中心正式迁入东部新城，同年地铁 1 号线一期通车直穿东部新城核心。' },
      { use: 'foresight', level: 'light', label: '宁波舟山港一体化升级',
        id: 'nb-beilun', pos: ll(29.9040, 121.8400), ym: [2015, 9], before: 2014, r: 7, region: 'beilun', title: '宁波舟山港集团实质性一体化成立',
        hit: '宁波舟山港实现实质性一体化，早已通达北仑的{st}站让港城通勤与航运要素高效流通。',
        miss: '宁波舟山港迈入一体化新时代，北仑城区与主城之间仍缺少快速大运量轨道直达。',
        why: '2015 年 9 月宁波舟山港集团有限公司正式揭牌，翌年地铁 1 号线二期通达北仑霞浦。' },
      { use: 'investWindow', level: 'light', label: '杭州湾跨海大桥与长三角一体化',
        on: { y: 2008, m: 5, title: '杭州湾跨海大桥全线通车', desc: '全长 36 公里的杭州湾跨海大桥通车，宁波到上海车程缩短近两小时，长三角南翼基础设施投资大幅升温。' }, years: 8,
        why: '2008 年 5 月 1 日杭州湾跨海大桥通车，改写了宁波「交通末端」历史，翌年宁波地铁 1 号线正式开工。' },
      { use: 'tourism', icon: 'camera', label: '书藏古今与东钱湖山水旅游',
        text: '天一阁、老外滩、南塘老街、鼓楼、慈城古县城与浙江第一大天然淡水湖东钱湖四季游人如织，春秋与节假日客流走高',
        why: '宁波文旅融合「海上丝绸之路」海港文化与江南水乡韵味，2013 年南塘老街开街，2021 年东钱湖国际会议中心投用后文旅会展持续升温。' },
      { use: 'scenic', label: '东钱湖、天童森林与九峰山',
        why: '东钱湖景区、天童国家森林公园与九峰山是宁波东南山地湖泊生态屏障，核心景区不得高密度开发。' },
      { use: 'portal', label: '奉化城区方向（南缘接驳）',
        why: '2016 年奉化撤市设区，奉化主城位于地图南缘外约 14 km，2020 年地铁 3 号线鄞奉段（宁奉城际）将其连入主城线网。' },
      { use: 'finance', flavor: 'cn' },
    ],
    city: '宁波', festivals: ['spring', 'lantern', 'midautumn', 'guoqing'],
    riverName: '甬江（三江口）', seaName: '东海与杭州湾', hsrYear: 2013,
    seaZones: [
      { name: '杭州湾（灰鳖洋）', poly: poly([[30.0550, 121.5600], [30.0550, 121.7900], [29.9650, 121.7900], [29.9650, 121.5600]]) },
      { name: '金塘水道', poly: poly([[30.0550, 121.7900], [30.0550, 121.9500], [29.9150, 121.9500], [29.9150, 121.7900]]) },
    ],
    stages: [[2005, '天一启幕与鄞县设区'], [2011, '跨海大桥与东部新城'], [2016, '高铁时代与地铁成网'], [2021, '港城融合与大都市圈']], stageLast: '世界强港与全域轨道',
    eras: [
      { id: 'nb-e1', from: 2000, name: '天一启幕与鄞县设区', tag: '史实',
        summary: '史实：2000 年宁波尚无地铁，商业高度集中在三江口海曙老城；2002 年鄞县撤县设区（鄞州区）且天一广场开业，老城南侧与东侧空间彻底打开。估算：三江口最密，鄞州中心区与北仑港起步加速。',
        grow: { pop: { haishu_old: 0.75, yinzhou_c: 1.5, yinzhou_s: 1.8, gaoxin_nb: 1.5, jiangbei_n: 1.4, beilun: 1.6, zhenhai_c: 1.3 },
          jobs: { haishu_old: 1.1, yinzhou_s: 1.9, gaoxin_nb: 1.6, beilun_port: 2.0, zhenhai_ind: 1.6, jiangbei_old: 0.85 } },
        relocate: { pop: { haishu_old: 0.0003 } },
        demand: { decayHW: 0.96 },
        corridors: portCorr(0.42, 1.25).concat([{ a: 'yinzhou_c', b: 'haishu_old', f: 1.25 }, { a: 'jiangbei_old', b: 'haishu_old', f: 1.2 }]),
        goals: [{ id: 'nb-g1', type: 'connect', months: 48, reward: 36000, title: '三江口老城核心轴', desc: '宁波火车站、鼓楼、天一广场与江厦桥东聚集了全城最密集的商业与通勤客流，中山东路早晚拥堵不堪。连接宁波火车站、鼓楼、东门口(天一广场)与江厦桥东。', anchors: [sa('宁波火车站'), sa('鼓楼'), sa('东门口(天一广场)'), sa('江厦桥东')].filter(Boolean) }] },
      { id: 'nb-e2', from: 2005, name: '跨海大桥与东部新城', tag: '史实',
        summary: '史实：2005 年东部新城全面开工，2008 年杭州湾跨海大桥通车，2009 年地铁 1 号线动工，2010 年南部商务区成片投用、外滩大桥通车。估算：东部新城与南部商务区快速吸纳就业，高新区与镇海新城人口高增。',
        grow: { pop: { haishu_old: 0.65, eastern_nt: 2.1, yinzhou_s: 1.9, gaoxin_nb: 1.7, zhenhai_c: 1.6, beilun: 1.7, jiangbei_n: 1.6 },
          jobs: { eastern_nt: 2.4, yinzhou_s: 2.1, beilun_port: 1.9, gaoxin_nb: 1.7, zhenhai_ind: 1.6, haishu_old: 0.95 } },
        relocate: { pop: { haishu_old: 0.0004 } },
        demand: { sh: 1.06, lz: 1.1, decayHW: 1.05 },
        corridors: portCorr(0.55, 1.2).concat([{ a: 'eastern_nt', b: 'haishu_old', f: 1.3 }, { a: 'yinzhou_s', b: 'haishu_old', f: 1.25 }]),
        goals: [{ id: 'nb-g2', type: 'connect', months: 48, reward: 40000, title: '东进东部新城', desc: '从天一广场跨过奉化江直抵国际会展中心与东部新城，中山东路与宁穿路车流如潮。连接东门口(天一广场)、樱花公园、世纪大道与海晏北路。', anchors: [sa('东门口(天一广场)'), sa('樱花公园'), sa('世纪大道'), sa('海晏北路')].filter(Boolean) }] },
      { id: 'nb-e3', from: 2011, name: '高铁时代与地铁成网', tag: '史实',
        summary: '史实：2013 年杭甬高铁与新宁波站投用，2014 年地铁 1 号线通车且市政府迁入东部新城，2015 年 2 号线连接机场与宁波大学，2016 年 1 号线二期直达北仑、奉化撤市设区。估算：三江口、东部新城、南部商务区与北仑港多核共振。',
        grow: { pop: { eastern_nt: 1.8, yinzhou_s: 1.7, beilun: 1.7, jiangbei_n: 1.7, haishu_w: 1.6, dongqianhu: 1.6, zhenhai_c: 1.6, haishu_old: 0.7 },
          jobs: { eastern_nt: 2.0, yinzhou_s: 1.8, beilun: 1.8, beilun_port: 1.7, gaoxin_nb: 1.6, jiangbei_old: 1.3 } },
        demand: { sh: 1.08, lz: 1.14, decayHW: 1.1, hub: 1.1 },
        corridors: portCorr(0.75, 1.15).concat([{ a: 'yinzhou_s', b: 'eastern_nt', f: 1.25 }, { a: 'jiangbei_n', b: 'haishu_old', f: 1.2 }]) },
      { id: 'nb-e4', from: 2016, name: '港城融合与大都市圈', tag: '史实',
        summary: '史实：2019 年宁波奥体中心与栎社机场 T2 航站楼投用，2020 年 3 号线鄞奉段、4 号线（慈城—东钱湖）通车，2021 年 5 号线首通段成环起步，2025 年 409 米宁波中心大厦落成。估算：全城从十字轴线跃向环放多中心网络，东钱湖与慈城文旅通勤齐升。',
        grow: { pop: { eastern_nt: 1.5, jiangbei_n: 1.7, haishu_w: 1.6, dongqianhu: 1.6, beilun: 1.6, zhenhai_c: 1.5, jiangshan: 1.6 },
          jobs: { eastern_nt: 1.7, yinzhou_s: 1.6, beilun: 1.7, gaoxin_nb: 1.6, jiangbei_n: 1.5 } },
        demand: { lz: 1.16, decayHW: 1.14, hub: 1.12 },
        corridors: portCorr(0.9, 1.1).concat([{ a: 'dongqianhu', b: 'eastern_nt', f: 1.25 }, { a: 'jiangshan', b: 'yinzhou_s', f: 1.25 }]) },
      { id: 'nb-e5', from: 2027, name: '模拟未来', tag: '模拟',
        summary: '模拟：此后人口、道路与港城一体化发展按模型推演，不代表真实历史。',
        grow: { pop: { beilun: 1.4, jiangbei_n: 1.4, haishu_w: 1.4, jiangshan: 1.4 }, jobs: { eastern_nt: 1.4, beilun: 1.4, gaoxin_nb: 1.4 } },
        demand: { lz: 1.14, decayHW: 1.12 }, corridors: portCorr(0.95, 1.08) },
    ],
    briefing: {
      lead: '2000 年的宁波约有 335 万人聚居在姚江、奉化江与甬江交汇的三江口及东海之滨，城里尚无地铁。海曙月湖畔的天一阁与江北百年老外滩见证着「书藏古今、港通天下」的历史，而东侧三十公里外的北仑深水港正迈向全球货物吞吐量第一大港。你要跨越三江六岸的软土河网，串联三江口、东部新城、南部商务区、栎社国际机场与东钱湖，并把大运量轨道一路铺向世界级北仑深水港。',
      modes: [
        ['metro', '地铁与软土过江', '尚无地铁。三江交汇、水网密布，过江盾构造价高昂；真实的 1 号线 2014 年才通车，本局由你规划。'],
        ['bus', '公交与跨江桥梁', '三江口老桥与通途路、中山东路早晚车流集中，跨江瓶颈是全城最大痛点。'],
        ['ferry', '甬江口轮渡与杭深高铁', '镇海招宝山—北仑戚家山轮渡服务甬江口两岸；2013 年杭甬高铁与新宁波站投用并融入长三角高铁网。'],
        ['plane', '栎社国际机场', '位于主城西南侧图内，含 2002 T1 与 2019 T2 航站楼演化，可快速衔接火车站与主城核心。'],
      ],
    },
    // 宁波栎社国际机场跑道（OSM 实测 13/31 跑道）
    runways: [
      { a: ll(29.83499, 121.44763), b: ll(29.81854, 121.47632), from: 2000 },
    ],
    linkRoadYears: true,
    regions: [
      // 机场与生态山湖保护区
      { id: 'nb_airport', name: '宁波栎社国际机场', poly: AIR_POLY, open: null, hub: true, empty: true, lockNote: '国际机场用地不开发；范围内可地下设站', note: '浙东重要国际航空门户，2002 年 T1、2019 年 T2 航站楼投用（史实）' },
      { id: 'tiantong_mt', name: '天童森林与育王山地', poly: TIANTONG_MT, geo: { reserve: '天童森林公园' }, scenic: true, relief: 180, open: null, note: '太白山、天童寺与九峰山山地生态屏障（史实）：不可开发' },
      { id: 'dqh_scenic', name: '东钱湖小普陀景区', geo: { reserve: '东钱湖小普陀景区' }, scenic: true, relief: 40, open: null, note: '东钱湖核心湖景保护区（史实）：不可开发' },
      { id: 'yuehu_p', name: '月湖公园', geo: { park: '月湖公园' }, park: true, open: 2000 },
      { id: 'rihu_p', name: '日湖公园', geo: { park: '日湖公园' }, park: true, open: 2000 },
      // 核心与重点功能区
      { id: 'haishu_old', name: '海曙老城（天一广场·月湖·鼓楼）', poly: HAISHU_OLD, open: 2000, plan: 'oldmix', note: '三江口千年老城、天一阁、鼓楼、月湖与天一广场商业核心（史实）' },
      { id: 'jiangbei_old', name: '江北老外滩与白沙', poly: JIANGBEI_OLD, open: 2000, plan: 'port', note: '百年开埠老外滩与旧江北港，2006 年后货运外迁转型滨江文创客厅（史实）' },
      { id: 'eastern_nt', name: '东部新城（市政府·会展·宁波中心）', poly: EASTERN_NT, open: 2005, plan: 'cbd', note: '2005 年起规划建设的宁波新行政金融商务中心与国际会展中心（史实）' },
      { id: 'yinzhou_s', name: '鄞州中心区与南部商务区', poly: YINZHOU_S, open: 2002, plan: 'cbd', note: '鄞州万达、南部商务区摩天楼群与南高教园区所在（史实）' },
      { id: 'beilun_port', name: '北仑深水集装箱港区', poly: BEILUN_PORT, open: 2000, plan: 'port', note: '宁波舟山港核心深水集装箱泊位群，全球货物吞吐量第一大港引擎（史实）' },
      // 主城街道与区
      { id: 'yinzhou_c', name: '老江东与鄞州东片（樱花公园·明楼）', streets: ['白鹤街道', '东柳街道', '明楼街道', '东胜街道', '百丈街道', '东郊街道', '福明街道', '中河街道', '潘火街道', '下应街道', '首南街道', '钟公庙街道'], open: 2000, plan: 'mix', note: '奉化江东岸老江东成熟城区、宁波东站与鄞州核心居住带（史实）' },
      { id: 'gaoxin_nb', name: '国家高新区与梅墟', streets: ['新明街道', '聚贤街道', '梅墟街道'], district: ['高新区'], open: 2000, plan: 'mix', note: '甬江南岸科技研发园区、研发园与新材料产业高地（史实）' },
      { id: 'qiuya_wuxiang', name: '邱隘与五乡走廊', streets: ['邱隘镇', '五乡镇'], open: 2004, plan: 'resind', note: '连接东部新城与北仑港城之间的东出交通与产业走廊（史实）' },
      { id: 'dongqianhu', name: '东钱湖新城与东吴', streets: ['东钱湖镇', '东吴镇', '云龙镇', '横溪镇'], open: 2006, plan: 'newtown', note: '浙江第一大天然淡水湖畔国际会议与生态文旅新城（史实）' },
      { id: 'jiangshan', name: '姜山与奉化北缘', streets: ['姜山镇', '方桥街道', '江口街道'], district: ['奉化区', '鄞州区'], open: 2006, plan: 'newtown', note: '城南姜山工业居住带与 2016 撤市设区后的奉化方桥生命科学城（史实）' },
      { id: 'haishu_w', name: '海曙西翼（望春·石碶·高桥·集士港）', streets: ['西门街道', '南门街道', '鼓楼街道', '月湖街道', '江厦街道', '白云街道', '望春街道', '段塘街道', '石碶街道', '高桥镇', '集士港镇', '古林镇', '横街镇', '洞桥镇'], district: ['海曙区'], open: 2000, plan: 'resind', note: '宁波火车站、栎社机场周边、高桥与海曙西部临空及居住组团（史实）' },
      { id: 'jiangbei_n', name: '江北新城（奥体·庄桥·慈城）', streets: ['外滩街道', '文教街道', '孔浦街道', '甬江街道', '庄桥街道', '洪塘街道', '前江街道', '慈城镇'], district: ['江北区'], open: 2000, plan: 'newtown', note: '姚江北岸宁波奥体中心、庄桥与千年慈城古县城（史实）' },
      { id: 'zhenhai_c', name: '镇海城区与庄市高教区', streets: ['招宝山街道', '庄市街道', '骆驼街道', '贵驷街道'], open: 2000, plan: 'campus', note: '宁波大学北高教园区、中科院宁波材料所、骆驼新城与招宝山老城（史实）' },
      { id: 'zhenhai_ind', name: '镇海石化与蛟川临港', streets: ['蛟川街道', '澥浦镇', '九龙湖镇'], district: ['镇海区'], open: 2000, plan: 'ind', note: '甬江北岸大型绿色石化基地与临港制造区（史实）' },
      { id: 'xiaogang', name: '北仑小港与戚家山', streets: ['小港街道', '戚家山街道'], open: 2000, plan: 'resind', note: '甬江口南岸装备制造基地与临江住区（史实）' },
      { id: 'beilun', name: '北仑城区（新碶·大碶·霞浦）', streets: ['新碶街道', '大碶街道', '霞浦街道', '柴桥街道', '大榭街道', '白峰街道'], district: ['北仑区'], open: 2000, plan: 'mix', note: '国家级宁波经济技术开发区核心、汽车装备与现代港城中心（史实）' },
      { id: 'jintang_i', name: '金塘岛（舟山方向）', streets: ['金塘镇'], district: ['定海区', '舟山群岛新区'], open: 2010, plan: 'res', note: '隔金塘水道相望的舟山金塘岛西缘（史实）' },
    ],
    defaultRegion: { id: 'outer', name: '甬城外围城镇', open: 2008, plan: 'res', sim: true },
    plans: CM.DATA.plans,
    // 2000 年人口与就业中心（估算，人/km²；总人口约 335 万）
    centers: [
      atSt('东门口(天一广场)', 29.8739, 121.5519, { pop: 42000, jobs: 110000, r: 1.5 }),
      atSt('鼓楼', 29.8754, 121.5452, { pop: 40000, jobs: 96000, r: 1.4 }),
      atSt('宁波火车站', 29.8657, 121.5338, { pop: 38000, jobs: 74000, r: 1.5 }),
      atSt('樱花公园', 29.8670, 121.5777, { pop: 38000, jobs: 72000, r: 1.5 }),
      atSt('外滩大桥', 29.8852, 121.5547, { pop: 34000, jobs: 64000, r: 1.4 }),
      atSt('白鹤', 29.8551, 121.5626, { pop: 38000, jobs: 52000, r: 1.5 }),
      atSt('大卿桥', 29.8790, 121.5280, { pop: 34000, jobs: 48000, r: 1.4 }),
      atSt('海晏北路', 29.8627, 121.6105, { pop: 18000, jobs: 36000, r: 1.6 }),
      atSt('鄞州区政府', 29.8218, 121.5460, { pop: 28000, jobs: 54000, r: 1.7 }),
      atSt('南部商务区', 29.8105, 121.5454, { pop: 20000, jobs: 48000, r: 1.6 }),
      atSt('南高教园区', 29.8195, 121.5757, { pop: 24000, jobs: 36000, r: 1.6 }),
      atSt('宁波大学', 29.9142, 121.6307, { pop: 26000, jobs: 38000, r: 1.6 }),
      atSt('庄桥火车站', 29.9245, 121.5291, { pop: 24000, jobs: 28000, r: 1.5 }),
      atSt('慈城', 29.9779, 121.4465, { pop: 20000, jobs: 22000, r: 1.5 }),
      atSt('招宝山', 29.9524, 121.7122, { pop: 28000, jobs: 42000, r: 1.7 }),
      atSt('镇海市民广场', 29.9692, 121.5942, { pop: 22000, jobs: 32000, r: 1.6 }),
      atSt('小港西', 29.9265, 121.6962, { pop: 22000, jobs: 38000, r: 1.6 }),
      atSt('大碶', 29.8959, 121.7905, { pop: 24000, jobs: 44000, r: 1.7 }),
      atSt('长江路', 29.8933, 121.8396, { pop: 32000, jobs: 66000, r: 2.0 }),
      atSt('姜山', 29.7731, 121.5235, { pop: 22000, jobs: 28000, r: 1.7 }),
    ],
    rural: { pop: 200, jobs: 50 },
    roadYears: {
      '宁波绕城高速': 2007, '杭州湾环线高速': 2008, '杭甬高速': 2000, '沈海高速': 2008,
      '甬台温高速': 2000, '甬金高速': 2005, '穿山疏港高速': 2013, '象山湾疏港高速': 2022,
      '机场路高架': 2011, '环城南路高架': 2015, '北环高架': 2015, '北环东路高架': 2016,
      '北环西路高架': 2015, '通途路高架': 2018, '世纪大道高架': 2021, '福庆南路高架': 2019,
    },
    bridgeYears: { '青林湾大桥': 2010, '西洪大桥': 2022, '奉化江大桥': 2000 },
    bridgeDefaultYear: 2000, tunnelDefaultYear: 2006,
    railYears: { '杭深线': 2013.5, '甬金线': 2023.99, '穿山港线': 2019.98, '甬舟铁路': 2026 },
    simRoads: [],
    landmarks: [
      Object.assign(at(29.8712, 121.5398), { id: 'nb_tianyige', name: '天一阁博物院', w: 130, d: 100, year: 1561, kind: 'garden', h: 16 }),
      Object.assign(at(29.8754, 121.5452), { id: 'nb_gulou', name: '宁波鼓楼', w: 68, d: 52, year: 821, kind: 'traditional', h: 28 }),
      Object.assign(at(29.8685, 121.5512), { id: 'nb_tianfengta', name: '天封塔', w: 28, d: 28, year: 695, kind: 'pagoda', h: 51 }),
      Object.assign(at(29.8788, 121.5592), { id: 'nb_laowaitan', name: '宁波老外滩', w: 210, d: 85, year: 1844, kind: 'colonial', h: 22, shore: true }),
      Object.assign(at(29.8739, 121.5519), { id: 'nb_tianyi', name: '天一广场', w: 240, d: 180, year: 2002.8, kind: 'mall', h: 36 }),
      Object.assign(at(29.8855, 121.5465), { id: 'nb_theatre', name: '宁波大剧院', w: 180, d: 110, year: 2004, kind: 'hall', h: 34, shore: true }),
      Object.assign(at(29.8646, 121.5326), { id: 'nb_station', name: '宁波站', w: 340, d: 140, year: 1959, kind: 'rail', h: 38 }),
      Object.assign(at(29.8508, 121.5810), { id: 'nb_east_st', name: '宁波东站', w: 210, d: 85, year: 2010, kind: 'rail', h: 30 }),
      Object.assign(at(29.8665, 121.6135), { id: 'nb_center', name: '宁波中心大厦（东部新城）', w: 96, d: 96, year: 2025, kind: 'skyscraper', h: 409 }),
      Object.assign(at(29.8758, 121.6165), { id: 'nb_expo', name: '宁波国际会展中心', w: 310, d: 180, year: 2002, kind: 'hall', h: 36 }),
      Object.assign(at(29.8195, 121.5472), { id: 'nb_museum', name: '宁波博物院（王澍设计）', w: 160, d: 110, year: 2008.9, kind: 'museum', h: 26 }),
      Object.assign(at(29.8105, 121.5465), { id: 'nb_scbd', name: '宁波南部商务区超高层群', w: 130, d: 110, year: 2010, kind: 'skyscraper', h: 228 }),
      Object.assign(at(29.9388, 121.4824), { id: 'nb_aoti', name: '宁波奥体中心', w: 310, d: 240, year: 2019.6, kind: 'stadium', h: 52, shore: true }),
      Object.assign(at(29.7655, 121.6305), { id: 'nb_dqh_conf', name: '宁波国际会议中心（东钱湖）', w: 280, d: 120, year: 2021.8, kind: 'hall', h: 38, shore: true }),
      Object.assign(at(29.9142, 121.6307), { id: 'nb_nbu', name: '宁波大学', w: 210, d: 140, year: 1986, kind: 'campus', h: 28 }),
      Object.assign(at(29.8058, 121.5592), { id: 'nb_unnc', name: '宁波诺丁汉大学与南高教园', w: 190, d: 130, year: 2004, kind: 'campus', h: 28 }),
    ],
    facilities: [
      // 图内国际机场：宁波栎社国际机场（T1 + 2019 T2）
      { id: 'nb_ngb', n: '宁波栎社国际机场', t: 'air', at: ll(29.8220, 121.4590), rw: [ll(29.83499, 121.44763), ll(29.81854, 121.47632)],
        pax: [[2000, 0.35], [2005, 0.7], [2010, 1.3], [2015, 1.9], [2019.9, 3.5], [2020.2, 1.6], [2023, 3.6], [2030, 5.4]],
        note: '浙东重要国际航空口岸，2002 年 T1、2019 年 12 月 T2 航站楼投用（史实）；客流为估算。' },
      // 图外南缘接驳：奉化城区与宁海方向
      { id: 'nb_fenghua_ext', n: '奉化城区与溪口方向（南缘接驳）', t: 'rail', ext: ['S', 14], at: ll(29.7000, 121.4450),
        pax: [[2000, 0.7], [2010, 1.3], [2016.8, 2.2], [2020.7, 3.4], [2030, 4.4]],
        note: '2016 年奉化撤市设区，南缘方桥衔接奉化城区与宁海客流（史实）；客流为估算。' },
      // 铁路枢纽
      { id: 'nb_station_f', n: '宁波站', t: 'rail', lm: 'nb_station',
        pax: [[2000, 4.2], [2008, 6.2], [2013.98, 9.5], [2019, 13.8], [2020.2, 4.8], [2023, 14.5], [2030, 17.5]],
        note: '2013 年 12 月新宁波站随杭甬高铁全面投运，成为浙东第一高铁门户（史实）；客流为估算。' },
      { id: 'nb_east_f', n: '宁波东站', t: 'rail', lm: 'nb_east_st', y0: [2010, 9],
        pax: [[2010.7, 3.5], [2013.9, 3.8], [2016, 1.2], [2025, 1.8]],
        note: '宁波站改扩建期间（2010—2013）曾承担全市主力铁路客运，现为辅助客站（史实）；客流为估算。' },
      { id: 'nb_zhuangqiao_f', n: '庄桥站', t: 'rail', at: stAt('庄桥火车站', 29.9245, 121.5291),
        pax: [[2013.5, 0.8], [2019, 1.6], [2025, 2.2], [2030, 2.8]] },
      // 高校
      { id: 'nb_nbu_f', n: '宁波大学（北高教园区）', t: 'uni', lm: 'nb_nbu', w: 0.05 },
      { id: 'nb_unnc_f', n: '南高教园区（诺丁汉·浙大宁理）', t: 'uni', lm: 'nb_unnc', y0: [2004, 9], w: 0.052 },
      { id: 'nb_nbut', n: '宁波工程学院', t: 'uni', at: ll(29.9140, 121.5460), w: 0.032 },
      // 医院
      { id: 'nb_hosp1', n: '宁波大学附属第一医院（月湖）', t: 'hosp', at: ll(29.8705, 121.5448), w: 0.044 },
      { id: 'nb_hosp2', n: '宁波市第二医院', t: 'hosp', at: ll(29.8820, 121.5488), w: 0.038 },
      { id: 'nb_hosp3', n: '宁波市医疗中心李惠利医院', t: 'hosp', at: stAt('白鹤', 29.8551, 121.5626), w: 0.038 },
      // 商圈与商务
      { id: 'nb_tianyi_s', n: '天一广场—和义大道商圈', t: 'shop', lm: 'nb_tianyi', w: 0.078 },
      { id: 'nb_eastern_cbd', n: '东部新城—阪急金融商务区', t: 'cbd', lm: 'nb_center', y0: [2012, 1], w: [[2012, 0.045], [2021, 0.085]] },
      { id: 'nb_scbd_f', n: '鄞州万达—南部商务区', t: 'cbd', lm: 'nb_scbd', y0: [2006, 12], w: [[2007, 0.045], [2018, 0.075]] },
      { id: 'nb_beilun_s', n: '北仑富邦—银泰城商圈', t: 'shop', at: stAt('长江路', 29.8933, 121.8396), w: 0.052 },
      { id: 'nb_gaoxin_cbd', n: '国家高新区研发园', t: 'cbd', at: stAt('院士路', 29.8911, 121.6183), y0: [2005, 1], w: 0.048 },
      // 景点与场馆
      { id: 'nb_tianyige_t', n: '天一阁·月湖景区', t: 'scenic', lm: 'nb_tianyige', tour: true, w: 0.025 },
      { id: 'nb_laowaitan_t', n: '宁波老外滩与三江口', t: 'scenic', lm: 'nb_laowaitan', tour: true, w: 0.024 },
      { id: 'nb_nantang_t', n: '南塘老街与城隍庙', t: 'scenic', at: stAt('城隍庙', 29.8698, 121.5446), y0: [2012, 1], tour: true, w: 0.018 },
      { id: 'nb_dqh_t', n: '东钱湖旅游度假区', t: 'scenic', at: stAt('东钱湖', 29.7847, 121.6241), tour: true, w: 0.024 },
      { id: 'nb_cicheng_t', n: '慈城古县城', t: 'scenic', at: stAt('慈城', 29.9779, 121.4465), tour: true, w: 0.014 },
      { id: 'nb_museum_t', n: '宁波博物院', t: 'scenic', lm: 'nb_museum', y0: [2008, 12], tour: true, w: 0.015 },
      { id: 'nb_expo_v', n: '宁波国际会展中心', t: 'venue', lm: 'nb_expo', y0: [2002, 6], w: 0.016 },
      { id: 'nb_dqh_conf_v', n: '宁波国际会议中心', t: 'venue', lm: 'nb_dqh_conf', y0: [2021, 10], w: 0.014 },
      { id: 'nb_aoti_v', n: '宁波奥体中心', t: 'stadium', lm: 'nb_aoti', y0: [2019, 8], w: 0.016 },
    ],
    venueEvents: [
      { id: 'ceec-expo', n: '{y} 年中国—中东欧国家博览会暨浙洽会', lm: 'nb_expo', from: 2015, to: 2050, m: 6, skip: [2020], visit: 55000, note: '国家级中国—中东欧国家博览会在宁波国际会展中心举办（史实）；观众为估算' },
      { id: 'aoti-concert', n: '{y} 年宁波国际体育与演艺季', lm: 'nb_aoti', from: 2020, to: 2050, m: 10, skip: [2020, 2022], visit: 42000, note: '宁波奥体中心大型赛事与演艺活动（估算）' },
    ],
    districtLabels: [],
    tourism: [[2000, 1], [2003.3, 0.65], [2008.4, 1.7], [2013, 2.6], [2019, 4.0], [2020.2, 1.3], [2021, 2.7], [2022.4, 1.8], [2023, 4.3], [2030, 4.8], [2040, 5.2]],
    bg: { name: '甬江口轮渡与杭深城际', share: [[2000, 0]], speed: [[2000, 75]], wait: [[2000, 18]], maxShare: 0.8, waitCap: 35,
      fares: { ferry: [[2000, 4], [2015, 6], [2030, 8]], rail: [[2000, 6], [2013, 10], [2030, 12]] }, lines: BG_LINES },
    events: [
      { y: 2000, m: 1, tag: '史实', title: '2000 年的宁波', desc: '地图范围约 335 万人（估算）。三江口帆影与老外滩依旧繁华，城里尚无地铁；跨江桥梁屈指可数，北仑深水港正迎来外贸集装箱井喷前夜。' },
      { y: 2002, m: 4, tag: '史实', title: '鄞县撤县设区与天一广场开业', desc: '鄞县撤县设立鄞州区，同年 10 月天一广场与栎社机场 T1 航站楼启用，三江口南翼全面拉开。', fx: { grow: { region: 'yinzhou_s', pop: 1.45, jobs: 1.5, years: 8 } } },
      { y: 2005, m: 6, tag: '史实', title: '东部新城全面开工建设', desc: '规划面积 15.85 平方公里的东部新城正式启动，拉开宁波从「三江口时代」迈向「东部新城时代」的大幕。', fx: { grow: { region: 'eastern_nt', pop: 1.5, jobs: 1.6, years: 10 } } },
      { y: 2008, m: 5, tag: '史实', title: '杭州湾跨海大桥通车', desc: '5 月 1 日杭州湾跨海大桥全线通车，宁波与上海的陆路距离大幅拉近，民营经济与港航贸易加速腾飞。' },
      { y: 2009, m: 6, tag: '史实', title: '宁波地铁 1 号线正式开工', desc: '宁波成为浙江省继杭州后第二座开建地铁的城市，软土盾构正式挑战三江水网。' },
      { y: 2013, m: 12, tag: '史实', title: '杭甬高铁贯通与新宁波站投用', desc: '新宁波铁路南站全面投入运营，与杭甬、甬台温高铁无缝相连，日均客流跃上新台阶。' },
      { y: 2014, m: 5, tag: '史实', title: '史实背景：宁波地铁 1 号线一期通车与市府东迁', desc: '5 月 30 日高桥西至东环南路的 1 号线通车；年底宁波市行政中心正式迁入东部新城。', fx: { grow: { region: 'eastern_nt', jobs: 1.45, years: 8 } } },
      { y: 2015, m: 9, tag: '史实', title: '宁波舟山港一体化与地铁 2 号线通车', desc: '宁波舟山港集团揭牌，同年地铁 2 号线串起栎社机场、宁波站、鼓楼与宁波大学。', fx: { grow: { region: 'beilun', pop: 1.4, jobs: 1.45, years: 8 } } },
      { y: 2016, m: 9, tag: '史实', title: '奉化撤市设区与 1 号线通达北仑', desc: '3 月 1 号线二期通达北仑霞浦，9 月奉化撤市设区并调整江东并入鄞州、海曙扩容，大宁波中心城区成型。', fx: { grow: { region: 'jiangshan', pop: 1.45, jobs: 1.35, years: 8 } } },
      { y: 2019, m: 12, tag: '史实', title: '栎社国际机场 T2 航站楼与宁波奥体中心投用', desc: '机场 T2 航站楼全面启用，江北姚江畔宁波奥体中心同期开放。' },
      { y: 2020, m: 2, tag: '史实', title: '新冠疫情', desc: '疫情期间商场、校园与外贸展会阶段性停摆，随后迅速反弹复苏。', fx: { demand: { hw: 0.6, sc: 0.4, sh: 0.6, lz: 0.35, hub: 0.3, months: 2, fade: 1 } } },
      { y: 2020, m: 12, tag: '史实', title: '史实背景：地铁 4 号线贯通慈城至东钱湖', desc: '斜贯全城的 4 号线通车，一举串联慈城古县城、奥体中心、宁波站与东钱湖。' },
      { y: 2025, m: 4, tag: '史实', title: '409 米宁波中心大厦正式投运', desc: '浙江第一高楼宁波中心大厦在东部新城落成投运，成为长三角南翼崭新天际线地标。' },
      { y: 2027, m: 1, tag: '模拟', title: '进入模拟发展阶段', desc: '此后人口、道路与港城发展按模拟规则推演，不代表真实历史。' },
    ],
    histTasks: [
      { id: 'nb1', appear: [2000, 1], deadline: [2010, 12], type: 'connect', reward: 48000, title: '中山东路双核动脉', desc: '从海曙高桥、望春桥穿过鼓楼、天一广场，飞跃奉化江直抵东部新城。连接高桥、望春桥、鼓楼、东门口(天一广场)、樱花公园与海晏北路。', anchors: [sa('高桥'), sa('望春桥'), sa('鼓楼'), sa('东门口(天一广场)'), sa('樱花公园'), sa('海晏北路')] },
      { id: 'nb2', appear: [2002, 1], deadline: [2012, 12], type: 'connect', reward: 48000, title: '机场—火车站—宁波大学轴', desc: '栎社国际机场、宁波火车站、三江口鼓楼与甬江北岸的宁波大学构成全城东北—西南客流脊梁。连接栎社国际机场、宁波火车站、鼓楼、外滩大桥、三官堂与宁波大学。', anchors: [sa('栎社国际机场'), sa('宁波火车站'), sa('鼓楼'), sa('外滩大桥'), sa('三官堂'), sa('宁波大学')] },
      { id: 'nb3', appear: [2004, 1], deadline: [2014, 12], type: 'connect', reward: 46000, title: '南下鄞州与南部商务区', desc: '老江东、鄞州万达、鄞州区政府与南部商务区每天涌现海量跨区白领客流。连接大通桥、樱花公园、四明中路、鄞州区政府与南部商务区。', anchors: [sa('大通桥'), sa('樱花公园'), sa('四明中路'), sa('鄞州区政府'), sa('南部商务区')] },
      { id: 'nb4', appear: [2008, 1], deadline: [2017, 12], type: 'connect', reward: 54000, title: '东挺世界第一大港（北仑线）', desc: '主城与北仑经济技术开发区、北仑深水港区相隔丘陵与二十余公里，通途路与高速早晚货客混行。连接海晏北路、宝幢、大碶、长江路与霞浦。', anchors: [sa('海晏北路'), sa('宝幢'), sa('大碶'), sa('长江路'), sa('霞浦')] },
      { id: 'nb5', appear: [2010, 1], deadline: [2020, 12], type: 'coverage', target: 0.25, reward: 54000, title: '覆盖三江六岸主城', desc: '步行 15 分钟可到达地铁站的人口不低于全图人口的 25%。' },
      { id: 'nb6', appear: [2011, 1], deadline: [2020, 12], type: 'connect', reward: 48000, title: '慈城古城与江北奥体中心', desc: '千年慈城、宁波奥体中心与庄桥片区跨越姚江进城需求日增。连接慈城、奥体中心、庄桥火车站与宁波火车站。', anchors: [sa('慈城'), sa('奥体中心'), sa('庄桥火车站'), sa('宁波火车站')] },
      { id: 'nb7', appear: [2012, 1], deadline: [2021, 12], type: 'connect', reward: 46000, title: '东钱湖文旅与会议走廊', desc: '东钱湖旅游度假区与宁波国际会议中心吸引大批游客与会展客商。连接儿童公园、潘火路、东钱湖与国际会议中心。', anchors: [sa('儿童公园'), sa('潘火路'), sa('东钱湖'), sa('国际会议中心')] },
      { id: 'nb8', appear: [2010, 1], deadline: [2021, 12], type: 'connect', reward: 48000, title: '甬江口与镇海招宝山', desc: '从宁波大学继续向东延伸，跨越清水浦直达招宝山与镇海老城，并过江衔接小港红联。连接宁波大学、清水浦、招宝山与红联。', anchors: [sa('宁波大学'), sa('清水浦'), sa('招宝山'), sa('红联')] },
      { id: 'nb9', appear: [2013, 1], deadline: [2023, 12], type: 'connect', reward: 48000, title: '高新区与半环联络线', desc: '布政、石碶、南部商务区、南高教园区、东部新城与高新区之间亟需外围联络环线。连接石碶、南部商务区、南高教园区、海晏北路、会展中心与院士路。', anchors: [sa('石碶'), sa('南部商务区'), sa('南高教园区'), sa('海晏北路'), sa('会展中心'), sa('院士路')] },
      { id: 'nb10', appear: [2016, 1], deadline: [2025, 12], type: 'connect', reward: 46000, title: '南延姜山与奉化方桥', desc: '奉化撤市设区后，姜山与方桥生命科学城往返鄞州及主城的城际通勤客流激增。连接南部商务区、姜山与方桥。', anchors: [sa('南部商务区'), sa('姜山'), sa('方桥')] },
      { id: 'nb11', appear: [2014, 1], deadline: [2024, 12], type: 'connect', reward: 44000, title: '镇海新城与骆驼片区', desc: '镇海骆驼新城与镇海市民广场成长为甬江北岸大型宜居板块。连接大通桥、兴庄路、镇海市民广场与骆驼桥。', anchors: [sa('大通桥'), sa('兴庄路'), sa('镇海市民广场'), sa('骆驼桥')] },
    ].map(function (t) { if (t.anchors) t.anchors = t.anchors.filter(Boolean); return t; }),
    dynTasks: [
      { id: 'nbd1', from: [2005, 1], to: [2018, 12], type: 'connect', months: 36, reward: 32000, title: '三江口文化水岸线', desc: '城隍庙、鼓楼、宁波大剧院与外滩大桥串联起三江口最精华的历史与滨水商圈。连接城隍庙、鼓楼、宁波大剧院与外滩大桥。', anchors: [sa('城隍庙'), sa('鼓楼'), sa('宁波大剧院'), sa('外滩大桥')] },
      { id: 'nbd2', from: [2010, 1], to: [2022, 12], type: 'connect', months: 36, reward: 34000, title: '海曙西翼集士港', desc: '集士港、古林与望春桥一带新建住区与轻纺商贸密集。连接望春桥、集士港与古林。', anchors: [sa('望春桥'), sa('集士港'), sa('古林')] },
      { id: 'nbd3', from: [2012, 1], to: [2025, 12], type: 'connect', months: 36, reward: 36000, title: '高新区梅墟科创带', desc: '国家高新区院士路、聚贤路与梅墟沿甬江南岸聚集大批研发人才。连接会展中心、院士路与梅墟。', anchors: [sa('会展中心'), sa('院士路'), sa('梅墟')] },
    ].map(function (t) { t.anchors = t.anchors.filter(Boolean); return t; }),
    taskNote: '历史主题任务参考宁波 2000 年起的发展需求（三江口与东部新城双核、机场与宁波大学走廊、鄞州南部商务区、东挺北仑深水港、慈城至东钱湖斜线、镇海招宝山与奉化方桥），不要求照搬真实线位。',
    scenarios: [
      { id: 'nb-sc1', theme: '宁波：三江六岸', title: '飞跃三江口', type: 'budgetConnect', from: [2004, 1], to: [2018, 12], months: 60, rewardMonths: 3, budgetX: 1.65,
        anchors: [['鼓楼', 3], ['外滩大桥', 3], ['樱花公园', 3], ['海晏北路', 3]],
        desc: '姚江、奉化江与甬江把主城切成三大片区，软土过江隧道造价高昂。在有限预算内跨江连通海曙鼓楼、江北老外滩、老江东与东部新城。',
        tips: ['合理选择江面较窄的断面一次过江以压低水下隧道成本', '鼓楼与东门口注意避开天一阁地面保护区，走地下穿行', '在樱花公园预留南北向换乘接口，方便后续直下鄞州南部'] },
      { id: 'nb-sc2', theme: '宁波：港通天下', title: '直抵世界第一大港', type: 'budgetConnect', from: [2010, 1], to: [2024, 12], months: 72, rewardMonths: 3, budgetX: 1.65,
        anchors: [['海晏北路', 3], ['宝幢', 3], ['大碶', 3], ['长江路', 3]],
        desc: '北仑深水港区与东部新城相距二十余公里且隔山相连。请在预算约束内修通高性价比的港城快速线，串起东部新城与北仑城区。',
        tips: ['出了邱隘与五乡后可大胆采用高架线，大幅节省郊区造价', '穿山段注意控制隧道长度以降低山地工程费', '优先选配 100–120 km/h 市域快线列车发挥大站距优势'] },
    ],
    dataNote: [
      ['真实地理', 'hist', '东海杭州湾与金塘水道海岸线、姚江/奉化江/甬江与东钱湖水系、道路与高架、铁路、山地森林公园、行政区划与地名来自 OpenStreetMap（© OpenStreetMap 贡献者，ODbL 1.0；Overpass 按范围下载），按 250 m 网格投影。'],
      ['史实参考', 'hist', '2002 鄞州设区与天一广场、2005 东部新城开工、2008 杭州湾跨海大桥、2013 杭甬高铁新宁波站、2014 地铁 1 号线与市府东迁、2015 宁波舟山港一体化、2016 奉化设区、2019 机场 T2 与奥体中心、2025 宁波中心大厦。'],
      ['估算', 'est', '2000 年人口与就业分布、人口增长曲线、港城通勤权重、机场与火车站客流、造价、拨款、票价与地图范围 GDP。'],
      ['模拟', 'sim', '2026 年之后的发展、居民出行选择、道路拥堵、客流与财政结果。真实的宁波轨道交通不会自动出现。'],
      ['', '', '本图为非商业社区扩展地图，模拟结果不得作为真实宁波交通规划预测。'],
    ],
    // 线路配色参考宁波轨道交通（1蓝、2红、3橙、4绿、5深蓝、6青、7黄、8紫）
    lineColorsNice: ['#0072bc', '#e4002b', '#f39800', '#00a651', '#1b3d8f', '#00a6c7', '#e6b422', '#7a4b9c', '#e4007f', '#8b5a2b'],
  };

  data.places = (G.places || []).map(function (p) { return [p[0], p[1], p[2], p[3]]; });
  for (const lm of data.landmarks) lm.real = true;

  (CM.MAP_LIST = CM.MAP_LIST || []).push({
    id: 'nb', name: '宁波', title: '宁波 · 2000', sub: '真实地理 · 2000 年起 · 人民币 · 三江六岸与世界大港 · 社区扩展',
    desc: '从 2000 年尚无地铁的港城宁波开始：姚江、奉化江与甬江在三江口交汇奔向东海，海曙天一阁、百年老外滩与世界第一大港北仑深水港隔水相望。你要在滨海软土平原跨越三江水网，连接三江口、东部新城、南部商务区、图内栎社国际机场与东钱湖，并把大运量轨道一路铺向北仑港与镇海。',
    facts: [['范围', '55 km × 40 km'], ['起始', '2000 年'], ['人口', '约 335 万'], ['货币', '人民币（元）'], ['特色', '三江六岸 + 深水大港'], ['模式', '经营挑战 / 自由建造']],
    modes: ['challenge', 'free'], kind: 'real', mapVersion: 1,
    region: '中国内地', tagline: '书藏古今港通天下，三江口到北仑大港', difficulty: 3, tags: ['无地铁开局', '越江', '临港产业', '图内机场', '社区扩展'],
    intro: '2000 年的宁波尚无地铁。姚江、奉化江在三江口合流为甬江注入东海，天一阁、鼓楼与百年老外滩承载着海上丝路古港底蕴，而东翼三十公里外的北仑深水港正跃升为全球货物吞吐量第一大港。接下来二十五年，鄞州设区、天一广场开业、东部新城破土并迎市政府东迁、杭州湾跨海大桥通车、杭甬高铁新宁波站、栎社机场 T2 与 409 米宁波中心大厦接踵而至。你要在软土水网中跨江穿山，织就连通三江六岸、东钱湖与世界强港的现代轨网。',
    features: [
      ['factory', '世界第一大港与临港产业集群', '北仑深水集装箱港、镇海绿色石化与鄞州南部商务区接力爆发，拉动超强东西港城通勤'],
      ['bridge', '三江六岸与东海杭州湾海岸线', '真实还原姚江、奉化江、甬江、东钱湖与东海杭州湾/金塘水道，考验软土过江与跨山规划'],
      ['building', '三江口老城到东部新城双核', '保护天一阁、鼓楼与老外滩历史街区，迎接 2014 市政府东迁与 409 米宁波中心大厦崛起'],
      ['plane', '栎社机场、杭深高铁与甬江口轮渡', '图内囊括栎社国际机场（T1/T2 演化）、宁波站高铁门户及镇海—北仑甬江口轮渡走廊'],
    ],
    highlights: [[2000, '三江口老城与无地铁开局'], [2002, '鄞州设区、天一广场与机场 T1'], [2005, '东部新城全面开工'], [2008, '杭州湾跨海大桥通车'], [2013, '杭甬高铁与新宁波站投用'], [2014, '地铁 1 号线与市政府东迁'], [2015, '宁波舟山港一体化'], [2025, '409 米宁波中心大厦落成']],
    geo: G, data: data,
    econ: { devOffset: -3, money: 1 },
    cfg: {
      W: 220, H: 160, ZONE: 4, START: { y: 2000, m: 1, d: 1, minute: 360 },
      growth: Object.assign({}, CM.CFG.growth, {
        popCurve: [[2000, 3.35e6], [2005, 3.95e6], [2010, 4.70e6], [2015, 5.30e6], [2020, 5.85e6], [2023, 6.15e6], [2030, 6.60e6], [2050, 6.95e6], [2300, 7.20e6]],
        histEnd: 2026,
        jobsRatio: [[2000, 0.53], [2005, 0.55], [2010, 0.57], [2015, 0.58], [2020, 0.59], [2040, 0.59]],
      }),
      money: { code: 'CNY', unit: '元', wan: '万元', yi: '亿元', sym: '¥' },
      econBase: 2000,
      cost: Object.assign({}, CM.CFG.cost, {
        trackPerKm: { underground: 29500, surface: 6200, elevated: 11800 },
        riverPerKm: { underground: 56000, surface: 23000, elevated: 25000 },
        hillPerKm: 11500, protectedPerKm: 7000,
        station: { underground: { S: 15000, M: 24000, L: 37500 }, elevated: { S: 7400, M: 11200, L: 16800 }, surface: { S: 4500, M: 7400, L: 10800 } },
        demolishPerCell: 36000,
      }),
      ops: Object.assign({}, CM.CFG.ops, { carKmCost: 0.0012, stationDaily: { S: 2.0, M: 3.4, L: 6.0 } }),
      fareDefault: { mode: 'flat', flat: 2 }, fareRange: { min: 0, max: 10, step: 0.1, scale: true },
      economy: Object.assign({}, CM.CFG.economy, {
        startFunds: 320000,
        grantBase: [[2000, 16000], [2005, 29000], [2010, 62000], [2014, 98000], [2018, 138000], [2020, 160000], [2025, 155000], [2030, 168000], [2050, 210000]],
        debtLimit: -220000, rewardScale: 1.18,
      }),
      macro: {
        area: '地图范围（海曙、江北、鄞州、镇海、北仑港与高新区核心）', region: '中国内地',
        gdp0: 8200000, revRatio: [[2000, 0.12], [2010, 0.17], [2020, 0.18], [2040, 0.17]], revElastic: 1.5,
        prod: [[2000, 0.095], [2005, 0.105], [2010, 0.092], [2014, 0.075], [2018, 0.062], [2020, 0.048], [2030, 0.032], [2050, 0.016], [2080, 0.012]],
        infl: 'cn', longRun: { infl: 0.02 }, histEnd: 2026, ref: 'cn',
        struct: { trade: 0.78, fin: 0.52, ind: 0.68, tour: 0.50, prop: 0.58 },
        events: [
          { id: 'wto2001', y: 2001, m: 12, scale: 0.95, desc: '加入世贸组织令宁波港外贸集装箱吞吐量暴涨，临港工业与港口建设步入黄金期。' },
          { id: 'sars2003', y: 2003, m: 4, scale: 0.25 },
          { id: 'tight2004', y: 2004, m: 4, scale: 0.7 },
          { id: 'gfc2008', y: 2008, m: 9, scale: 0.7 },
          { id: 'stim2008', y: 2008, m: 11, scale: 1.05 },
          { id: 'cnstock2015', y: 2015, m: 6, scale: 0.6 },
          { id: 'trade2018', y: 2018, m: 7, scale: 0.75 },
          { id: 'covid2020', y: 2020, m: 1, scale: 0.9 },
          { id: 'prop2021', y: 2021, m: 9, scale: 0.7 },
          { id: 'cn2022', y: 2022, m: 4, scale: 0.7 },
        ],
      },
    },
    cam: { cx: 74, cy: 80, zoom: 16 },
  });
})(window.CM);
