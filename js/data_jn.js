'use strict';
// 济南 · 2000 场景（社区扩展）。地理来自 OpenStreetMap（geo_jn.js，现代数据），
// 覆盖 49 km × 44 km（历下、市中、槐荫、天桥、历城、高新区、长清大学城、新旧动能转换起步区与遥墙国际机场），
// 本文件补充 2000 年起的片区开放、保泉护泉核心保护区、北跨黄河通道演化、2009 第十一届全运会、
// 济钢停产转型、京沪与济青高铁双枢纽、遥墙国际机场（图内 3D 航站楼与跑道）、历史事件、本地任务与人民币经营参数。坐标单位为格（250 m）。
(function (CM) {
  const G = CM.GEOS && CM.GEOS.jn; if (!G) return;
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

  // 关键功能多边形（近似真实轮廓，严格避开外围既有地铁站点）
  const AIR_POLY = poly([[36.878, 117.175], [36.878, 117.226], [36.832, 117.226], [36.832, 117.175]]);
  const BAOTU_SPRINGS = poly([[36.6672, 117.0110], [36.6672, 117.0320], [36.6588, 117.0320], [36.6588, 117.0110]]);
  const MINGFUCHENG = poly([[36.6780, 117.0090], [36.6780, 117.0355], [36.6672, 117.0355], [36.6672, 117.0090]]);
  const AOTI_CBD = poly([[36.6800, 117.0820], [36.6800, 117.1320], [36.6440, 117.1320], [36.6440, 117.0820]]);
  const JIGANG = poly([[36.7300, 117.1520], [36.7300, 117.2050], [36.6950, 117.2050], [36.6950, 117.1520]]);
  const SOUTH_MT = poly([[36.5980, 116.9500], [36.5980, 117.1300], [36.5060, 117.1300], [36.5060, 116.9500]]);
  const LIANHUA_MT = poly([[36.6050, 117.1400], [36.6050, 117.3050], [36.5060, 117.3050], [36.5060, 117.1400]]);

  // 黄河南北两岸，用于北跨黄河通勤权重演化
  const NORTH_HR = ['qibuqu', 'sangzidian', 'qihe_e'];
  const SOUTH_HR = ['baotu_springs', 'mingfucheng', 'lixia_c', 'shizhong_c', 'huaiyin_c', 'tianqiao_c', 'west_new', 'aoti_cbd', 'gaoxin_c', 'licheng_c', 'jigang', 'tangye'];
  const huangheCorr = function (ns) {
    const out = [];
    for (const a of NORTH_HR) for (const b of SOUTH_HR) out.push({ a: a, b: b, f: ns });
    return out;
  };

  // 背景交通：胶济铁路与济青高铁城际走廊
  const BG_LINES = [
    { id: 'jn_r_jiaoji', kind: 'rail', name: '胶济客专（济南—大明湖—历城）', color: '#2b7a5c', speed: 95, head: [[2000, 40], [2008.9, 24], [2019, 20]],
      stops: [rail('济南', 36.6708, 116.9851), rail('大明湖', 36.6812, 117.0219), rail('历城', 36.6660, 117.2016)] },
    { id: 'jn_r_jiqing', kind: 'rail', name: '济青与济郑联络线（济南西—济南—济南东）', color: '#c0392b', speed: 120, head: [[2018.98, 35], [2023, 22]], y0: [2018, 12],
      stops: [rail('济南西', 36.6688, 116.8860), rail('济南', 36.6708, 116.9851), rail('济南东', 36.7485, 117.1539)] },
  ];

  const data = {
    traits: [
      { use: 'conserve', level: 'heavy', star: true, icon: 'building', label: '天下泉城 · 保泉护泉',
        regions: ['baotu_springs', 'mingfucheng'],
        guards: ['jn_baotu', 'jn_daminghu', 'jn_heihu', 'jn_jiefangge'],
        text: '趵突泉、五龙潭、黑虎泉与大明湖地下岩溶水脉纵横，泉城核心只能深埋地下或沿经十路外围绕避，施工与车站保护成本显著高于普通城区',
        why: '济南素有「四面荷花三面柳，一城山色半城湖」美誉，2003 年起趵突泉实现持续喷涌；因严守保泉红线，济南轨道交通长期采取「先外围、后主城、绕避四大泉群」策略。' },
      { use: 'crossing', star: true, icon: 'bridge', label: '北跨黄河 · 地上悬河',
        text: '黄河悬河横贯城北，早年仅靠老黄河大桥与浮桥联通两岸；2021 年济泺路穿黄隧道通车并获批起步区后，北跨通勤加速兴起，穿黄造价昂贵',
        why: '黄河济南段为著名的地上悬河，高出市区地面数米；2021 年 4 月国务院批复《济南新旧动能转换起步区建设实施方案》，同年 9 月「万里黄河第一隧」济泺路隧道通车，开启济南「黄河时代」。' },
      { use: 'megaEvent', level: 'light', star: true, icon: 'stadium', label: '2009 年第十一届全运会',
        text: '获得主办权后拨款增加，东部奥体中心与龙奥片区可提前布局；全运会期间奥体中心迎来大批观众，全面拉动济南「东拓」步伐',
        bid: { y: 2005, m: 10, title: '山东获批承办第十一届全运会', desc: '第十一届全国运动会落户山东济南，东荷西柳奥体中心与龙奥大厦在城东开工，济南大步迈向东部新城。' }, open: [2009, 10],
        foresight: { id: 'jn-aoti', level: 'mid', at: 'jn_aoti', ym: [2009, 10], before: 2008, r: 6, region: 'aoti_cbd', title: '第十一届全运会在济南奥体中心开幕',
          hit: '第十一届全国运动会在「东荷西柳」济南奥体中心隆重开幕，早已建成的{st}站让东部新城与奥体盛会无缝衔接。',
          miss: '第十一届全国运动会在济南奥体中心盛大开幕，城东尚未通达地铁，经十东路迎来空前车流。' },
        why: '2005 年国务院批准山东承办第十一届全运会；2009 年 10 月 16 日至 28 日在济南奥体中心成功举办，成为济南向东拓展的历史性转折点。' },
      { use: 'newDistrict', icon: 'building', label: '经十路带状脊梁与“东强西兴北起”',
        text: '南倚千佛山与南部山区、北临黄河的地形塑造了绵延数十公里的经十路东西大轴，城市从老商埠向西客站、CBD、唐冶、长清与黄河北起步区展开',
        why: '济南受南山北河夹持，2003 年提出「东拓、西进、南控、北跨、中疏」，2020 年代升级为「东强、西兴、南美、北起、中优」空间战略。' },
      { use: 'cluster', level: 'heavy', icon: 'factory', label: '软件园、超算与医学科学集群',
        text: '高新区齐鲁软件园与汉峪金谷、城西国际医学科学中心与东翼孙村超算激光制造按年份兴起，沿经十路形成东西超长通勤带',
        towns: [
          { region: 'gaoxin_c', y: 2005, m: 6, ind: '软件与金融科技', title: '齐鲁软件园与高新核心区壮大', desc: '沿经十东路与舜华路的齐鲁软件园、浪潮总部及汉峪金谷相继崛起，成为山东最大科技办公群。' },
          { region: 'west_new', y: 2017, m: 8, ind: '医疗健康与会展', title: '济南国际医学科学中心启动', desc: '槐荫西部依托济南西站建设国际医学科学中心与山东第一医科大学，带动西兴板块。' },
          { region: 'suncun', y: 2019, m: 5, ind: '超算与智能制造', title: '国家超级计算济南中心科技园启用', desc: '高新东区孙村与彩虹湖聚集超算、半导体与新能源汽车制造，东西通勤半径突破三十公里。' },
        ],
        why: '齐鲁软件园是首批国家软件产业基地；2017 年济南国际医学中心开工；2019 年国家超算济南中心科技园在经十东路东段投用。' },
      { use: 'transition', level: 'mid', label: '济钢停产搬迁与东城更新', region: 'jigang',
        close: { y: 2017, m: 7, title: '济钢钢铁生产线全线安全停产', desc: '2017 年 7 月 8 日建厂近六十年的济钢集团全线停产钢铁冶炼，工业北路老钢城迎来历史性告别。' },
        renew: { y: 2021, m: 6, title: '济钢旧址空天信息与中央森林公园', desc: '济钢片区转型空天信息产业园、森林公园与品质住区，工业北路沿线焕发新活力。' },
        replan: [{ year: 2021, region: 'jigang', plan: 'mix' }],
        why: '2017 年 7 月 8 日济南钢铁厂作为千万吨级城市钢厂实现全线停产转型，为中国城市老工业区绿色蜕变的标志性事件。' },
      { use: 'foresight', level: 'mid', icon: 'flag', label: '京沪高铁济南西站提前布局',
        id: 'jn-west', at: 'jn_west', ym: [2011, 6], before: 2010, r: 6, region: 'west_new', title: '京沪高铁通车与济南西站启用',
        hit: '京沪高铁全线通车、济南西站盛大启用，早已通车的{st}站让西部新城迅速站上枢纽风口。',
        miss: '京沪高铁通车并启用济南西站，西部新城与老城之间尚未通达轨道交通。',
        why: '2011 年 6 月 30 日京沪高铁通车，济南西站作为五大始发站之一同步启用，拉开西部新城开发序幕。' },
      { use: 'foresight', level: 'mid', label: '黄河起步区提前布局',
        id: 'jn-qibu', pos: ll(36.8190, 117.1050), ym: [2021, 4], before: 2020, r: 7, region: 'qibuqu', title: '济南新旧动能转换起步区获批',
        hit: '国务院批复设立济南新旧动能转换起步区，早已跨过黄河的{st}站让黄河会展中心与崔寨新城一步融入主城。',
        miss: '济南新旧动能转换起步区正式获批，黄河北岸与主城之间仍急需大运量跨黄地铁衔接。',
        why: '2021 年 4 月国务院批复设立济南新旧动能转换起步区，是黄河流域生态保护和高质量发展国家战略下的重要新城。' },
      { use: 'investWindow', level: 'light', label: '新旧动能转换与强省会战略',
        on: { y: 2018, m: 1, title: '山东新旧动能转换综合试验区获批', desc: '国务院批复山东新旧动能转换综合试验区，济南东站、CBD 与轨道交通二期建设全面提速。' }, years: 8,
        why: '2018 年 1 月国务院批复《山东新旧动能转换综合试验区建设总体方案》，同年 12 月济青高铁与济南东站投运。' },
      { use: 'corridors', icon: 'train', label: '胶济与济青城际走廊',
        text: '胶济客专与 2018 年投用的济青高铁联络线按站点分走济南西、济南站、大明湖与济南东站之间的部分客流',
        why: '2008 年胶济客运专线通车，2018 年 12 月济青高铁与济南东站启用，构成东西铁路骨干。' },
      { use: 'tourism', icon: 'camera', label: '泉城名胜与清泉旅游',
        text: '趵突泉、大明湖、黑虎泉、千佛山与曲水亭街吸引四方游客，夏秋雨季地下水位高、泉水喷涌最盛时客流尤为旺盛',
        why: '济南是国家历史文化名城，每年 7—10 月汛期过后泉水喷涌达到顶峰，国际泉水节与国庆假期迎来旅游高峰。' },
      { use: 'scenic', label: '千佛山、佛慧山与南部山区',
        why: '南部山区是济南泉水核心补给区与生态红线，千佛山、佛慧山及南部山体严禁开发以涵养泉脉。' },
      { use: 'mountain', label: '南山屏障与丘陵地形',
        why: '城区南缘紧贴泰山余脉低山丘陵，穿山隧道工程附加造价高于平原。' },
      { use: 'finance', flavor: 'cn' },
    ],
    city: '济南', festivals: ['spring', 'lantern', 'midautumn', 'guoqing'],
    riverName: '黄河与小清河', hsrYear: 2011,
    stages: [[2005, '南控东拓与泉水复涌'], [2011, '全运盛会与高铁西进'], [2018, 'CBD 崛起与济钢转型'], [2022, '北跨黄河与强省会成网']], stageLast: '黄河时代与多极都市圈',
    eras: [
      { id: 'jn-e1', from: 2000, name: '南控东拓与泉水复涌', tag: '史实',
        summary: '史实：2000 年济南尚无地铁，老城泉城路、大观园与经十路最为拥挤；2003 年趵突泉持续复涌，长清大学科技园起步建设，2004 年经十路全线拓宽通车。估算：人口与岗位高度集中在老城与历下—市中沿线，东西带状特征鲜明。',
        grow: { pop: { lixia_c: 0.9, shizhong_c: 1.0, huaiyin_c: 1.15, tianqiao_c: 1.15, gaoxin_c: 1.7, licheng_c: 1.5, changqing: 1.5, mingfucheng: 0.65 },
          jobs: { lixia_c: 1.3, shizhong_c: 1.15, gaoxin_c: 2.0, licheng_c: 1.4, jigang: 1.0 } },
        relocate: { pop: { mingfucheng: 0.0003 } },
        demand: { decayHW: 0.96 },
        corridors: huangheCorr(0.35).concat([{ a: 'gaoxin_c', b: 'lixia_c', f: 1.25 }, { a: 'shizhong_c', b: 'lixia_c', f: 1.2 }]),
        goals: [{ id: 'jn-g1', type: 'connect', months: 48, reward: 34000, title: '老城经十路骨干段', desc: '经十路串联起八一立交、省体育中心、泉城公园、千佛山与山师东路，绕避核心泉群的同时分担全城最沉重的东西通勤。连接八一立交桥、泉城公园、千佛山与山师东路。', anchors: [sa('八一立交桥'), sa('泉城公园'), sa('千佛山'), sa('山师东路')].filter(Boolean) }] },
      { id: 'jn-e2', from: 2005, name: '全运盛会与高铁西进', tag: '史实',
        summary: '史实：2005 年山东获批承办十一运，2009 年奥体中心与长清园博园落成、全运会成功举办，2011 年京沪高铁济南西站启用。估算：奥体东部新城与槐荫西客站成为一东一西两大新引擎。',
        grow: { pop: { aoti_cbd: 2.0, gaoxin_c: 1.9, west_new: 1.8, changqing: 1.7, licheng_c: 1.5, tangye: 1.5, mingfucheng: 0.6 },
          jobs: { aoti_cbd: 2.2, gaoxin_c: 2.0, west_new: 1.8, lixia_c: 1.1, jigang: 0.9 } },
        relocate: { pop: { mingfucheng: 0.0004, baotu_springs: 0.0003 } },
        demand: { sh: 1.05, lz: 1.1, decayHW: 1.04 },
        corridors: huangheCorr(0.42).concat([{ a: 'aoti_cbd', b: 'lixia_c', f: 1.3 }, { a: 'west_new', b: 'huaiyin_c', f: 1.2 }]),
        goals: [{ id: 'jn-g2', type: 'connect', months: 48, reward: 38000, title: '全运东拓：直抵奥体与软件园', desc: '奥体中心、龙奥大厦与齐鲁软件园成为东部增长极，经十东路早晚高峰严重堵车。连接燕山立交桥、奥体中心与齐鲁软件园。', anchors: [sa('燕山立交桥'), sa('奥体中心'), sa('齐鲁软件园')].filter(Boolean) }] },
      { id: 'jn-e3', from: 2011, name: 'CBD 崛起与济钢转型', tag: '史实',
        summary: '史实：2015 年济南中央商务区（CBD“山泉湖河城”）启动建设，2017 年济钢钢铁全线停产、国际医学中心启动，2018 年底济青高铁济南东站投运。估算：CBD、汉峪金谷与唐冶高速集聚，工业北路迎来更新。',
        grow: { pop: { aoti_cbd: 1.8, tangye: 2.0, west_new: 1.8, huashan: 1.8, gaoxin_c: 1.6, suncun: 1.6, mingfucheng: 0.65 },
          jobs: { aoti_cbd: 2.4, gaoxin_c: 1.9, west_new: 1.8, tangye: 1.7, suncun: 1.8, jigang: 0.65 } },
        relocate: { pop: { mingfucheng: 0.0003 } },
        demand: { sh: 1.08, lz: 1.12, decayHW: 1.1, hub: 1.08 },
        corridors: huangheCorr(0.55).concat([{ a: 'tangye', b: 'aoti_cbd', f: 1.25 }, { a: 'huashan', b: 'licheng_c', f: 1.2 }]) },
      { id: 'jn-e4', from: 2018, name: '北跨黄河与强省会成网', tag: '史实',
        summary: '史实：2019 年地铁 1、3 号线通车（史实背景），2021 年 3 月 2 号线成网、4 月新旧动能转换起步区获批、9 月济泺路穿黄隧道通车；2024 年底地铁 3 号线二期通达遥墙国际机场，2025 年经十路 4 号线与 8 号线加速落地。估算：北跨黄河与东西超长走廊成为全城核心脉动。',
        grow: { pop: { qibuqu: 2.2, tangye: 1.8, suncun: 1.8, west_new: 1.6, huashan: 1.6, aoti_cbd: 1.5 },
          jobs: { aoti_cbd: 1.9, qibuqu: 2.2, suncun: 2.0, gaoxin_c: 1.7, west_new: 1.6, jigang: 1.4 } },
        demand: { lz: 1.15, decayHW: 1.15, hub: 1.12 },
        corridors: huangheCorr(0.85).concat([{ a: 'qibuqu', b: 'tianqiao_c', f: 1.35 }, { a: 'suncun', b: 'aoti_cbd', f: 1.25 }]) },
      { id: 'jn-e5', from: 2027, name: '模拟未来', tag: '模拟',
        summary: '模拟：此后人口、道路与黄河两岸发展按模型推演，不代表真实历史。',
        grow: { pop: { qibuqu: 1.6, suncun: 1.5, tangye: 1.4 }, jobs: { qibuqu: 1.6, aoti_cbd: 1.4, suncun: 1.5 } },
        demand: { lz: 1.12, decayHW: 1.14 }, corridors: huangheCorr(0.95) },
    ],
    briefing: {
      lead: '2000 年的济南约有 385 万人沿南山北河之间的狭长带状平地铺开，城里尚无地铁。南有千佛山与南部山区生态红线，北有黄河地上悬河，城中更有趵突泉、黑虎泉、五龙潭与大明湖组成的珍贵泉群。如何在严守保泉护泉底线的前提下打通绵延数十公里的经十路大动脉，串联 2009 全运奥体中心、2011 济南西站、2018 济南东站、遥墙国际机场与北跨黄河起步区，全看你的轨道布局。',
      modes: [
        ['metro', '地铁与保泉护泉', '尚无地铁。核心泉群保护区地下施工造价高昂，可选择深埋避让或沿经十路/北园走廊包抄；真实地铁 2019 年才首通，本局由你规划。'],
        ['bus', 'BRT 与经十路干道', '东西狭长地形使经十路、工业北路与北园高架承担全城绝大部分东西客流，高峰拥堵显著。'],
        ['train', '三站高铁格局', '老济南站、2011 济南西站与 2018 济南东站构成东西三大铁路枢纽，胶济与济青城际分走部分沿线出行。'],
        ['plane', '遥墙国际机场', '位于地图东北角图内，含 2005 航站楼与二期扩建双西跑道，可用快线直连主城与济南东站。'],
      ],
    },
    // 济南遥墙国际机场跑道（OSM 实测：东跑道 01/19 开局既有，西一/西二跑道为二期改扩建）
    runways: [
      { a: ll(36.84107, 117.21600), b: ll(36.87350, 117.21600), from: 2000 },
      { a: ll(36.83639, 117.19071), b: ll(36.87109, 117.19068), from: 2025.6 },
      { a: ll(36.87115, 117.18207), b: ll(36.83652, 117.18221), from: 2026.6 },
    ],
    linkRoadYears: true,
    regions: [
      // 机场与山体生态保护区
      { id: 'jn_airport', name: '济南遥墙国际机场', poly: AIR_POLY, open: null, hub: true, empty: true, lockNote: '国际机场用地不开发；范围内可地下设站', note: '山东半岛核心航空枢纽，二期扩建新增双跑道与 T2 航站楼（史实）' },
      { id: 'qianfoshan_s', name: '千佛山与佛慧山风景区', geo: { park: '千佛山景区' }, scenic: true, relief: 160, open: null, note: '主城南侧风景名胜区（史实）：不可开发' },
      { id: 'fohuishan_s', name: '佛慧山生态区', geo: { reserve: '佛慧山景区' }, scenic: true, relief: 180, open: null, note: '千佛山南侧山地生态屏障（史实）：不可开发' },
      { id: 'south_mt', name: '南部山区生态红线', poly: SOUTH_MT, district: ['南部山区'], scenic: true, relief: 260, open: null, note: '泉水核心补给区与生态屏障（史实）：严禁开发' },
      { id: 'lianhua_mt', name: '龙洞与莲花山山地', poly: LIANHUA_MT, scenic: true, relief: 210, open: null, note: '城东南山地丘陵生态区（史实）：不可开发' },
      { id: 'daminghu_p', name: '大明湖公园', geo: { park: '大明湖公园' }, park: true, open: 2000 },
      { id: 'quancheng_p', name: '泉城公园', geo: { park: '泉城公园' }, park: true, open: 2000 },
      { id: 'huashan_p', name: '华山历史文化湿地公园', geo: { park: '济南市华山历史文化湿地公园' }, park: true, open: 2000 },
      // 泉群核心与重点功能区
      { id: 'baotu_springs', name: '趵突泉—五龙潭核心泉群保护区', poly: BAOTU_SPRINGS, open: 2000, plan: 'oldmix', note: '四大泉群核心水脉所在，严守保泉红线（史实）' },
      { id: 'mingfucheng', name: '明府城与大明湖老城', poly: MINGFUCHENG, open: 2000, plan: 'oldmix', note: '护城河内历史街区、曲水亭街与芙蓉街所在（史实）' },
      { id: 'aoti_cbd', name: '中央商务区（CBD）与奥体中心', poly: AOTI_CBD, open: 2004, plan: 'cbd', note: '2009 全运奥体中心、龙奥大厦与济南 CBD“山泉湖河城”五超高层群（史实）' },
      { id: 'jigang', name: '济钢与工业北路转型区', poly: JIGANG, open: 2000, plan: 'ind', note: '百年济钢老厂区，2017 年全线停产后转型空天信息与公园住区（史实）' },
      // 主城街道与区
      { id: 'lixia_c', name: '历下区（泉城路·山大·燕山）', streets: ['泉城路街道', '大明湖街道', '趵突泉街道', '千佛山街道', '解放路街道', '文东街道', '建新街道', '燕山街道', '甸柳街道', '东关街道', '泺源街道', '姚家街道', '龙洞街道', '智远街道'], district: ['历下区'], open: 2000, plan: 'mix', note: '泉城商业、省直机关、山东大学与历下成熟城区（史实）' },
      { id: 'shizhong_c', name: '市中区（大观园·领秀城）', streets: ['大观园街道', '魏家庄街道', '杆石桥街道', '四里村街道', '二七新村街道', '舜玉路街道', '舜耕街道', '六里山街道', '七里山街道', '王官庄街道', '白马山街道', '十六里河街道', '兴隆街道', '七贤街道', '陡沟街道', '党家街道'], district: ['市中区'], open: 2000, plan: 'mix', note: '百年老商埠、八一立交、省体育中心与领秀城片区（史实）' },
      { id: 'huaiyin_c', name: '槐荫老城（西市场·经二路）', streets: ['西市场街道', '振兴街街道', '道德街街道', '中大槐树街道', '南辛庄街道', '营市街街道', '青年公园街道', '五里沟街道', '张庄路街道', '段店北路街道', '匡山街道', '腊山街道'], open: 2000, plan: 'resind', note: '胶济老商埠西翼、槐荫广场与二环西成熟居住区（史实）' },
      { id: 'west_new', name: '西部新城（济南西站·医学中心）', streets: ['兴福街道', '美里湖街道', '玉清湖街道', '吴家堡街道'], district: ['槐荫区'], open: 2006, plan: 'newtown', note: '京沪高铁济南西站、省会大剧院、方特与国际医学科学中心（史实）' },
      { id: 'tianqiao_c', name: '天桥区（济南站·北园·泺口）', streets: ['纬北路街道', '制锦市街道', '宝华街街道', '天桥东街街道', '官扎营街道', '北坦街道', '无影山街道', '工人新村南村街道', '工人新村北村街道', '堤口路街道', '北园街道', '药山街道', '泺口街道'], district: ['天桥区'], open: 2000, plan: 'resind', note: '济南火车站、小清河沿岸、北园商圈与泺口黄河渡口（史实）' },
      { id: 'gaoxin_c', name: '高新中心区（软件园·汉峪金谷）', streets: ['舜华路街道'], district: ['济南高新技术产业开发区'], open: 2000, plan: 'cbd', note: '齐鲁软件园、浪潮与汉峪金谷金融商务集群（史实）' },
      { id: 'licheng_c', name: '历城洪楼与全福', streets: ['山大路街道', '洪家楼街道', '东风街道', '全福街道'], open: 2000, plan: 'mix', note: '洪楼百年教堂商圈、山东大学中心校区与全福立交片区（史实）' },
      { id: 'huashan', name: '华山与王舍人（济南东站）', streets: ['华山街道', '王舍人街道', '鲍山街道', '荷花路街道', '临港街道', '遥墙街道', '郭店街道', '董家街道', '唐王街道'], open: 2006, plan: 'newtown', note: '华山湿地新城、济青高铁济南东站与临空经济区（史实）' },
      { id: 'tangye', name: '唐冶与雪山片区', streets: ['唐冶街道', '港沟街道', '彩石街道'], district: ['历城区'], open: 2008, plan: 'newtown', note: '东部新兴高品质居住与文旅城片区（史实）' },
      { id: 'suncun', name: '高新东区（孙村·超算·章丘西）', streets: ['孙村街道', '巨野河街道', '龙山街道'], district: ['章丘区'], open: 2010, plan: 'ind', note: '国家超算济南中心、彩虹湖与智能装备制造业高地（史实）' },
      { id: 'changqing', name: '长清城区与大学科技园', streets: ['文昌街道', '崮云湖街道', '平安街道'], district: ['长清区'], open: 2002, plan: 'campus', note: '长清大学城（山师、齐鲁工大、山艺等十余所高校）与园博园（史实）' },
      // 黄河北岸：起步区与齐河东缘
      { id: 'qibuqu', name: '济南新旧动能转换起步区', streets: ['大桥街道', '崔寨街道', '孙耿街道'], district: ['济南新旧动能转换起步区', '济阳区'], open: 2014, plan: 'newtown', note: '黄河流域高质量发展国家级起步区、黄河国际会展中心与新能源基地（史实）' },
      { id: 'sangzidian', name: '桑梓店片区', streets: ['桑梓店街道'], open: 2010, plan: 'resind', note: '建邦黄河大桥北岸产业与物流片区（史实）' },
      { id: 'qihe_e', name: '齐河黄河国际生态城', district: ['齐河县'], open: 2012, plan: 'res', note: '济齐同城化黄河北岸文旅居住带（史实）' },
    ],
    defaultRegion: { id: 'outer', name: '泉城近郊片区', open: 2010, plan: 'res', sim: true },
    plans: CM.DATA.plans,
    // 2000 年人口与就业中心（估算，人/km²；总人口约 385 万）
    centers: [
      at(36.6615, 117.0225, { pop: 36000, jobs: 96000, r: 1.5 }),       // 泉城广场与泉城路
      atSt('济南站', 36.6679, 116.9884, { pop: 42000, jobs: 82000, r: 1.5 }),
      atSt('八一立交桥', 36.6485, 116.9923, { pop: 40000, jobs: 74000, r: 1.5 }),
      atSt('大明湖', 36.6812, 117.0219, { pop: 38000, jobs: 64000, r: 1.4 }),
      atSt('洪楼广场', 36.6839, 117.0601, { pop: 42000, jobs: 72000, r: 1.6 }),
      atSt('山师东路', 36.6482, 117.0409, { pop: 40000, jobs: 68000, r: 1.5 }),
      atSt('山东大学', 36.6714, 117.0515, { pop: 38000, jobs: 56000, r: 1.5 }),
      atSt('燕山立交桥', 36.6515, 117.0716, { pop: 34000, jobs: 52000, r: 1.5 }),
      atSt('齐鲁软件园', 36.6757, 117.1267, { pop: 24000, jobs: 64000, r: 1.8 }),
      atSt('奥体中心', 36.6605, 117.1063, { pop: 18000, jobs: 36000, r: 1.6 }),
      atSt('北园', 36.6859, 117.0282, { pop: 38000, jobs: 48000, r: 1.5 }),
      atSt('济泺路', 36.6842, 116.9883, { pop: 34000, jobs: 42000, r: 1.5 }),
      atSt('八里桥', 36.6703, 116.9568, { pop: 34000, jobs: 40000, r: 1.5 }),
      atSt('营市街', 36.6488, 116.9554, { pop: 36000, jobs: 44000, r: 1.5 }),
      atSt('王舍人', 36.7198, 117.1322, { pop: 26000, jobs: 38000, r: 1.8 }),
      atSt('鲍山', 36.7090, 117.1817, { pop: 24000, jobs: 46000, r: 1.6 }),
      atSt('济南西站', 36.6688, 116.8888, { pop: 14000, jobs: 18000, r: 1.8 }),
      atSt('大学城', 36.5523, 116.7980, { pop: 22000, jobs: 24000, r: 2.0 }),
    ],
    rural: { pop: 160, jobs: 40 },
    roadYears: {
      '济南绕城高速公路': 2002, '济南绕城高速': 2002, '北园高架路': 2007, '二环东高架': 2009,
      '二环西高架': 2013, '二环南高架': 2016, '顺河高架路': 2000, '顺河高架': 2000,
      '经十路': 2000, '经十东路': 2004, '济南黄河济泺路隧道': 2021.75, '济南建邦黄河大桥': 2010.9,
      '济南黄河大桥复线桥': 2024.9, '济南黄河黄岗路隧道': 2025.8,
    },
    bridgeYears: { '济南建邦黄河大桥': 2010.9, '济南黄河大桥复线桥': 2024.9 },
    bridgeDefaultYear: 2000, tunnelDefaultYear: 2012,
    railYears: {
      '京沪高速线': 2011.5, '胶济客专线': 2008.97, '石济客专线': 2017.99,
      '济青高速线': 2018.98, '济莱高速线': 2022.99, '济郑高速线': 2023.94, '济滨高速线': 2026,
    },
    simRoads: [],
    landmarks: [
      Object.assign(at(36.6612, 117.0155), { id: 'jn_baotu', name: '趵突泉观澜亭', w: 90, d: 70, year: 1461, kind: 'traditional', h: 18, shore: true }),
      Object.assign(at(36.6738, 117.0268), { id: 'jn_daminghu', name: '大明湖超然楼', w: 95, d: 65, year: 2010, kind: 'tower', h: 52, shore: true }),
      Object.assign(at(36.6608, 117.0285), { id: 'jn_heihu', name: '黑虎泉', w: 50, d: 40, year: 1600, kind: 'traditional', h: 14, shore: true }),
      Object.assign(at(36.6638, 117.0315), { id: 'jn_jiefangge', name: '解放阁', w: 54, d: 46, year: 1986, kind: 'traditional', h: 34 }),
      Object.assign(at(36.6615, 117.0225), { id: 'jn_qcsq', name: '泉城广场（泉标）', w: 220, d: 140, year: 1999, kind: 'hall', h: 38 }),
      Object.assign(at(36.6650, 117.0052), { id: 'jn_greenland', name: '济南绿地中心', w: 72, d: 72, year: 2015, kind: 'skyscraper', h: 303 }),
      Object.assign(at(36.6680, 117.0955), { id: 'jn_cbd_tower', name: '山东国际金融中心（CBD 主塔）', w: 92, d: 92, year: 2023, kind: 'skyscraper', h: 428 }),
      Object.assign(at(36.6562, 117.1165), { id: 'jn_aoti', name: '济南奥体中心（东荷西柳）', w: 360, d: 260, year: 2009.4, kind: 'stadium', h: 56 }),
      Object.assign(at(36.6520, 117.1200), { id: 'jn_longao', name: '龙奥大厦', w: 220, d: 220, year: 2009, kind: 'hall', h: 66 }),
      Object.assign(at(36.6578, 117.0928), { id: 'jn_sdmus', name: '山东博物馆', w: 210, d: 130, year: 2010.9, kind: 'museum', h: 34 }),
      Object.assign(at(36.6658, 116.8980), { id: 'jn_theatre', name: '山东省会大剧院', w: 210, d: 140, year: 2013, kind: 'hall', h: 44 }),
      Object.assign(at(36.6708, 116.9851), { id: 'jn_station', name: '济南站', w: 240, d: 95, year: 1995, kind: 'rail', h: 32 }),
      Object.assign(at(36.6688, 116.8860), { id: 'jn_west', name: '济南西站', w: 420, d: 165, year: 2011.5, kind: 'rail', h: 44 }),
      Object.assign(at(36.7485, 117.1539), { id: 'jn_east', name: '济南东站', w: 400, d: 160, year: 2018.98, kind: 'rail', h: 46 }),
      Object.assign(at(36.8338, 117.1056), { id: 'jn_hh_expo', name: '济南黄河国际会展中心', w: 320, d: 210, year: 2023.9, kind: 'hall', h: 44 }),
      Object.assign(at(36.6745, 117.0600), { id: 'jn_sdu', name: '山东大学（中心校区）', w: 220, d: 150, year: 1901, kind: 'campus', h: 30 }),
      Object.assign(at(36.6852, 117.0628), { id: 'jn_church', name: '洪家楼天主教堂', w: 72, d: 46, year: 1905, kind: 'church', h: 48 }),
    ],
    facilities: [
      // 图内国际机场：济南遥墙国际机场
      { id: 'jn_tna', n: '济南遥墙国际机场', t: 'air', at: ll(36.8510, 117.2082), rw: [ll(36.84107, 117.21600), ll(36.87350, 117.21600)],
        pax: [[2000, 0.35], [2005.3, 0.85], [2010, 1.9], [2015, 2.7], [2019, 4.8], [2020.2, 2.1], [2023, 4.9], [2026, 6.8], [2030, 8.8]],
        note: '山东重要国际航空枢纽，2005 年新 T1、2020 北指廊与二期双跑道扩建（史实）；客流为估算。' },
      // 铁路枢纽
      { id: 'jn_station_f', n: '济南站', t: 'rail', lm: 'jn_station',
        pax: [[2000, 6.2], [2008, 7.6], [2011.6, 6.4], [2019, 6.6], [2020.2, 2.4], [2023, 6.8], [2030, 7.2]],
        note: '市中心传统铁路大站，京沪普速与胶济动车云集（史实）；客流为估算。' },
      { id: 'jn_west_f', n: '济南西站', t: 'rail', lm: 'jn_west', y0: [2011, 6],
        pax: [[2011.5, 4.6], [2015, 8.5], [2019, 12.2], [2020.2, 4.2], [2023, 12.8], [2030, 15.0]],
        note: '2011 年 6 月随京沪高铁投运，为京沪线五大始发枢纽站之一（史实）；客流为估算。' },
      { id: 'jn_east_f', n: '济南东站', t: 'rail', lm: 'jn_east', y0: [2018, 12],
        pax: [[2019, 3.8], [2020.2, 1.8], [2023, 6.8], [2026, 9.2], [2030, 11.5]],
        note: '2018 年 12 月随济青高铁启用，衔接石济、济青、济莱与济滨高铁（史实）；客流为估算。' },
      { id: 'jn_daminghu_f', n: '大明湖站（原济南东站）', t: 'rail', at: stAt('大明湖', 36.6812, 117.0219),
        pax: [[2000, 1.4], [2010, 2.0], [2019, 2.2], [2030, 2.5]] },
      // 高校
      { id: 'jn_sdu_f', n: '山东大学（中心校区）', t: 'uni', lm: 'jn_sdu', w: 0.052 },
      { id: 'jn_sdnu', n: '山东师范大学（千佛山校区）', t: 'uni', at: stAt('山师东路', 36.6482, 117.0409), w: 0.04 },
      { id: 'jn_ujn', n: '济南大学', t: 'uni', at: ll(36.6152, 116.9685), w: 0.036 },
      { id: 'jn_cq_uni', n: '长清大学科技园', t: 'uni', at: stAt('大学城', 36.5523, 116.7980), y0: [2004, 9], w: 0.05 },
      { id: 'jn_sdfmu', n: '山东第一医科大学（医学中心）', t: 'uni', at: stAt('第一医科大学', 36.6759, 116.8646), y0: [2019, 9], w: 0.032 },
      // 医院
      { id: 'jn_qilu_h', n: '山东大学齐鲁医院', t: 'hosp', at: ll(36.6552, 117.0155), w: 0.044 },
      { id: 'jn_sdph', n: '山东省立医院（中心院区）', t: 'hosp', at: ll(36.6635, 116.9822), w: 0.042 },
      { id: 'jn_qfs_h', n: '山东省千佛山医院', t: 'hosp', at: ll(36.6462, 117.0558), w: 0.036 },
      // 商圈与商务
      { id: 'jn_qcl_s', n: '泉城路—恒隆—大观园商圈', t: 'shop', lm: 'jn_qcsq', w: 0.075 },
      { id: 'jn_honglou_s', n: '洪家楼商圈', t: 'shop', at: stAt('洪楼广场', 36.6839, 117.0601), w: 0.055 },
      { id: 'jn_cbd_f', n: '济南中央商务区（CBD）', t: 'cbd', lm: 'jn_cbd_tower', y0: [2016, 1], w: [[2016, 0.04], [2022, 0.082]] },
      { id: 'jn_hanyu_cbd', n: '齐鲁软件园与汉峪金谷', t: 'cbd', at: stAt('汉峪金谷', 36.6627, 117.1436), y0: [2005, 1], w: [[2005, 0.035], [2018, 0.07]] },
      { id: 'jn_west_s', n: '和谐广场—西客站商圈', t: 'shop', at: stAt('营市街', 36.6488, 116.9554), y0: [2011, 1], w: 0.052 },
      // 景点与场馆
      { id: 'jn_baotu_t', n: '趵突泉与五龙潭景区', t: 'scenic', lm: 'jn_baotu', tour: true, w: 0.028 },
      { id: 'jn_daminghu_t', n: '大明湖与超然楼', t: 'scenic', lm: 'jn_daminghu', tour: true, w: 0.026 },
      { id: 'jn_qianfo_t', n: '千佛山风景名胜区', t: 'park', at: stAt('千佛山', 36.6480, 117.0283), tour: true, w: 0.018 },
      { id: 'jn_sdmus_t', n: '山东博物馆与美术馆', t: 'scenic', lm: 'jn_sdmus', y0: [2010, 11], tour: true, w: 0.016 },
      { id: 'jn_fangte_t', n: '济南方特东方神画', t: 'scenic', at: stAt('方特', 36.6821, 116.8894), y0: [2015, 4], tour: true, w: 0.014 },
      { id: 'jn_aoti_v', n: '济南奥体中心', t: 'stadium', lm: 'jn_aoti', y0: [2009, 5], w: 0.018 },
      { id: 'jn_hh_expo_v', n: '济南黄河国际会展中心', t: 'venue', lm: 'jn_hh_expo', y0: [2023, 10], w: 0.016 },
      { id: 'jn_expo_w', n: '山东国际会展中心（西部）', t: 'venue', at: stAt('会展中心', 36.6690, 116.9245), y0: [2019, 9], w: 0.014 },
    ],
    venueEvents: [
      { id: 'games2009-aoti', n: '第十一届全国运动会（济南奥体中心）', lm: 'jn_aoti', from: 2009, to: 2009, m: 10, months: 1, visit: 72000, note: '2009 年 10 月在济南奥体中心举行的第十一届全运会（史实）；观众为估算' },
      { id: 'yuanbo2009', n: '第七届中国国际园林博览会（长清园博园）', at: stAt('园博园', 36.5359, 116.7941), from: 2009, to: 2009, m: 9, months: 5, visit: 45000, note: '2009 年 9 月在长清大学科技园园博园开幕（史实）；观众为估算' },
      { id: 'hh-expo', n: '{y} 年黄河流域博览会与车展', lm: 'jn_hh_expo', from: 2024, to: 2050, m: 9, visit: 55000, note: '在黄河国际会展中心举办的大型展会（史实）；观众为估算' },
    ],
    districtLabels: [],
    tourism: [[2000, 1], [2003.7, 1.35], [2009.8, 2.2], [2013, 2.7], [2019, 3.8], [2020.2, 1.3], [2021, 2.5], [2022.4, 1.7], [2023, 4.4], [2030, 5.0], [2040, 5.4]],
    bg: { name: '胶济与济青城际', share: [[2000, 0]], speed: [[2000, 80]], wait: [[2000, 18]], maxShare: 0.8, waitCap: 35,
      fares: { rail: [[2000, 6], [2018, 10], [2030, 12]] }, lines: BG_LINES },
    events: [
      { y: 2000, m: 1, tag: '史实', title: '2000 年的济南', desc: '地图范围约 385 万人（估算）。泉城尚无地铁，城市夹在南部山区与黄河之间东西延展，经十路与泉城路早晚高峰车水马龙。' },
      { y: 2003, m: 9, tag: '史实', title: '趵突泉复涌并开启保泉新纪元', desc: '9 月 6 日趵突泉恢复喷涌并实现此后二十余年持续喷涌，「保泉优先」成为济南城市与轨道规划的铁律。' },
      { y: 2004, m: 10, tag: '史实', title: '经十路全线拓宽通车', desc: '横贯东西的新经十路竣工通车，长清大学科技园同期成片开学，济南东西城市脊梁全面拉开。' },
      { y: 2005, m: 3, tag: '史实', title: '遥墙国际机场新航站楼启用', desc: '济南遥墙国际机场扩建航站楼投入运营，山东航空门户能级大幅提升。' },
      { y: 2008, m: 10, tag: '史实', title: '第十一届全运会倒计时一年', desc: '第十一届全国运动会定于 2009 年 10 月在济南奥体中心开幕，「东荷西柳」场馆与经十东路交通全面冲刺。',
        task: { id: 'jn-ev1', type: 'eventShare', fac: 'games2009-aoti-2009', target: 0.25, rewardMonths: 2, venue: '济南奥体中心（东荷西柳）', title: '全运会奥体接驳', desc: '2009 年 10 月第十一届全运会在济南奥体中心盛大开幕。让至少两成五的观众乘地铁前往奥体中心。' } },
      { y: 2008, m: 12, tag: '史实', title: '胶济客运专线通车', desc: '胶济客专全线贯通，动车组往返济南与青岛的时间大幅压缩。' },
      { y: 2009, m: 10, tag: '史实', title: '第十一届全国运动会在济南开幕', desc: '「东荷西柳」奥体中心与龙奥大厦精彩亮相，济南东部新城正式起势。', fx: { grow: { region: 'aoti_cbd', pop: 1.5, jobs: 1.6, years: 8 } } },
      { y: 2011, m: 6, tag: '史实', title: '京沪高铁通车与济南西站启用', desc: '6 月 30 日京沪高铁开通，济南西站成为核心高铁门户，西部新城加快成形。', fx: { grow: { region: 'west_new', pop: 1.5, jobs: 1.5, years: 8 } } },
      { y: 2015, m: 10, tag: '史实', title: '济南中央商务区（CBD）全面开工', desc: '定位「山、泉、湖、河、城」五座超高层地标的济南 CBD 破土动工，东部金融商务核心成型。', fx: { grow: { region: 'aoti_cbd', jobs: 1.5, years: 8 } } },
      { y: 2017, m: 7, tag: '史实', title: '济钢钢铁产线全线安全停产', desc: '建厂近六十年的济钢全面退出钢铁冶炼，为东城腾出宝贵生态与科创空间。' },
      { y: 2018, m: 12, tag: '史实', title: '济青高铁通车与济南东站启用', desc: '12 月 26 日济青高铁开通、现代化济南东站投运，济南形成东、西、中三站鼎立高铁枢纽。', fx: { grow: { region: 'huashan', pop: 1.45, jobs: 1.45, years: 8 } } },
      { y: 2019, m: 4, tag: '史实', title: '史实背景：济南地铁 1 号线与 3 号线通车', desc: '坚持保泉绕避原则，长清 1 号线与城东 3 号线同年投入运营，泉城正式迈入地铁时代。' },
      { y: 2020, m: 2, tag: '史实', title: '新冠疫情', desc: '疫情期间校园、商圈与泉水景区阶段性闭园，客流明显回落，随后有序恢复。', fx: { demand: { hw: 0.6, sc: 0.4, sh: 0.6, lz: 0.35, hub: 0.3, months: 2, fade: 1 } } },
      { y: 2021, m: 4, tag: '史实', title: '济南新旧动能转换起步区获批', desc: '国务院批复设立起步区，同年 9 月济泺路穿黄隧道通车，济南从「大明湖时代」迈向「黄河时代」。', fx: { grow: { region: 'qibuqu', pop: 1.6, jobs: 1.6, years: 8 } } },
      { y: 2024, m: 11, tag: '史实', title: '史实背景：地铁 3 号线二期直通遥墙国际机场', desc: '轨道交通首次接入遥墙国际机场航站楼，空铁联运全面提速。' },
      { y: 2027, m: 1, tag: '模拟', title: '进入模拟发展阶段', desc: '此后人口、道路与黄河两岸发展按模拟规则推演，不代表真实历史。' },
    ],
    histTasks: [
      { id: 'jn1', appear: [2000, 1], deadline: [2010, 12], type: 'connect', reward: 48000, title: '经十路东西大动脉（绕泉段）', desc: '经十路紧贴四大泉群南缘横贯全城，是济南最繁忙的东西通勤轴线。连接营市街、八一立交桥、泉城公园、千佛山、山师东路与燕山立交桥。', anchors: [sa('营市街'), sa('八一立交桥'), sa('泉城公园'), sa('千佛山'), sa('山师东路'), sa('燕山立交桥')] },
      { id: 'jn2', appear: [2002, 1], deadline: [2012, 12], type: 'connect', reward: 46000, title: '老城北翼：济南站至洪家楼', desc: '济南火车站、北园与洪家楼商圈之间地面拥堵不堪，避开泉群向北贯通最为高效。连接济南站、济泺路、北园、历山路与洪家楼。', anchors: [sa('济南站'), sa('济泺路'), sa('北园'), sa('历山路'), sa('洪家楼')] },
      { id: 'jn3', appear: [2005, 1], deadline: [2012, 12], type: 'connect', reward: 48000, title: '全运会与中央商务区', desc: '2009 全运奥体中心、龙奥大厦、CBD 与齐鲁软件园是东部增长引擎。连接燕山立交桥、山东博物馆、中央商务区、奥体中心与齐鲁软件园。', anchors: [sa('燕山立交桥'), sa('山东博物馆'), sa('中央商务区'), sa('奥体中心'), sa('齐鲁软件园')] },
      { id: 'jn4', appear: [2006, 1], deadline: [2015, 12], type: 'connect', reward: 46000, title: '西进京沪高铁济南西站', desc: '2011 年京沪高铁济南西站投运，槐荫西客站亟需快速轨道直连主城。连接济南西站、文化中心、腊山河公园与八里桥。', anchors: [sa('济南西站'), sa('文化中心'), sa('腊山河公园'), sa('八里桥')] },
      { id: 'jn5', appear: [2004, 1], deadline: [2016, 12], type: 'connect', reward: 46000, title: '长清大学科技园走廊', desc: '十余万高校师生聚居长清大学城与园博园，经长清往返西客站全靠公路。连接济南西站、王府庄、大学城与园博园。', anchors: [sa('济南西站'), sa('王府庄'), sa('大学城'), sa('园博园')] },
      { id: 'jn6', appear: [2010, 1], deadline: [2020, 12], type: 'coverage', target: 0.24, reward: 52000, title: '覆盖泉城主城', desc: '步行 15 分钟可到达地铁站的人口不低于全图人口的 24%。' },
      { id: 'jn7', appear: [2012, 1], deadline: [2021, 12], type: 'connect', reward: 50000, title: '东部纵向脊梁：龙洞至济南东站', desc: '龙洞、奥体中心、八涧堡、王舍人与 2018 年投用的济南东站连成城东南北主干。连接龙洞、奥体中心、八涧堡、王舍人与济南东站。', anchors: [sa('龙洞'), sa('奥体中心'), sa('八涧堡'), sa('王舍人'), sa('济南东站')] },
      { id: 'jn8', appear: [2014, 1], deadline: [2023, 12], type: 'connect', reward: 48000, title: '东延唐冶与彭家庄', desc: '济钢转型后的工业北路、鲍山与唐冶新城聚集了大量新住区。连接八涧堡、鲍山、彭家庄与唐冶。', anchors: [sa('八涧堡'), sa('鲍山'), sa('彭家庄'), sa('唐冶')] },
      { id: 'jn9', appear: [2016, 1], deadline: [2025, 12], type: 'connect', reward: 52000, title: '空铁联运：直通遥墙国际机场', desc: '从高铁济南东站向北延伸经临空片区直达遥墙国际机场航站楼。连接济南东站、川流、临空与机场南。', anchors: [sa('济南东站'), sa('川流'), sa('临空'), sa('机场南')] },
      { id: 'jn10', appear: [2018, 1], deadline: [2026, 12], type: 'connect', reward: 56000, title: '北跨黄河赴起步区', desc: '穿过地上悬河黄河，把主城、黄河南岸与北岸起步区、黄河国际会展中心连成一体。连接历山路、黄河南岸、都市阳台、崔寨与黄河会展中心。', anchors: [sa('历山路'), sa('黄河南岸'), sa('都市阳台'), sa('崔寨'), sa('黄河会展中心')] },
      { id: 'jn11', appear: [2017, 1], deadline: [2026, 12], type: 'connect', reward: 48000, title: '高新东区与国家超算走廊', desc: '经十东路继续向东延伸，串联汉峪金谷、文旅城、超算中心与孙村。连接汉峪金谷、文旅城、超算中心与孙村。', anchors: [sa('汉峪金谷'), sa('文旅城'), sa('超算中心'), sa('孙村')] },
    ].map(function (t) { if (t.anchors) t.anchors = t.anchors.filter(Boolean); return t; }),
    dynTasks: [
      { id: 'jnd1', from: [2004, 1], to: [2018, 12], type: 'connect', months: 36, reward: 32000, title: '山大与老城东翼', desc: '山东大学中心校区、洪楼广场与山大路科技市场师生和商客云集。连接山大路、山东大学与洪楼广场。', anchors: [sa('山大路'), sa('山东大学'), sa('洪楼广场')] },
      { id: 'jnd2', from: [2010, 1], to: [2022, 12], type: 'connect', months: 36, reward: 34000, title: '西部医疗与方特走廊', desc: '国际医学科学中心、山东第一医科大学与方特乐园带动槐荫西部客流。连接济南西站、方特与第一医科大学。', anchors: [sa('济南西站'), sa('方特'), sa('第一医科大学')] },
      { id: 'jnd3', from: [2014, 1], to: [2025, 12], type: 'connect', months: 36, reward: 36000, title: '汉峪金谷金融通勤', desc: '中央商务区、舜泰广场与汉峪金谷写字楼密集，早晚高峰通勤需求庞大。连接中央商务区、舜泰广场与汉峪金谷。', anchors: [sa('中央商务区'), sa('舜泰广场'), sa('汉峪金谷')] },
    ].map(function (t) { t.anchors = t.anchors.filter(Boolean); return t; }),
    taskNote: '历史主题任务参考济南 2000 年起的发展需求（保泉绕避下的经十路大轴、全运奥体与 CBD、京沪济南西站、长清大学城、济青济南东站、遥墙机场、高新超算与北跨黄河起步区），不要求照搬真实线位。',
    scenarios: [
      { id: 'jn-sc1', theme: '济南：黄河时代', title: '北跨地上悬河', type: 'budgetConnect', from: [2014, 1], to: [2026, 12], months: 72, rewardMonths: 3, budgetX: 1.65,
        anchors: [['历山路', 3], ['黄河南岸', 3], ['都市阳台', 3]],
        desc: '黄河悬河宽阔且跨河桥隧造价高昂，长期制约济南向北拓展。在有限预算内跨越黄河，把主城与黄河北岸起步区连进同一条线。',
        tips: ['合理选择靠近既有济泺路/黄河大桥的窄断面穿黄或跨桥', '南岸在历山路或北园换乘东西主线可放大客流', '北岸兼顾都市阳台与崔寨黄河会展中心方向'] },
      { id: 'jn-sc2', theme: '济南：天下泉城', title: '保泉绕避，贯通老城', type: 'budgetConnect', from: [2002, 1], to: [2022, 12], months: 60, rewardMonths: 3, budgetX: 1.65,
        anchors: [['济南站', 3], ['泉城公园', 3], ['山师东路', 3]],
        desc: '趵突泉—五龙潭—黑虎泉核心泉群严禁设站扰动水脉。请在不踏入核心泉群保护区设站的前提下，把济南站、泉城公园与山师东路高效连通。',
        tips: ['参考现实经十路与北园走廊，在泉群南侧或西侧绕行设站', '严禁在「趵突泉—五龙潭核心泉群保护区」内落站', '借助八一立交桥或大明湖外围完成老城客流集散'] },
    ],
    dataNote: [
      ['真实地理', 'hist', '黄河、小清河、大明湖与护城河、道路与高架、铁路、千佛山与湿地公园、行政区划与地名来自 OpenStreetMap（© OpenStreetMap 贡献者，ODbL 1.0；Overpass 按范围下载），按 250 m 网格投影。'],
      ['史实参考', 'hist', '2003 趵突泉复涌与保泉规划、2009 第十一届全运会、2011 济南西站、2015 济南 CBD、2017 济钢停产、2018 济南东站、2021 起步区与穿黄隧道、2024 地铁通达遥墙机场。'],
      ['估算', 'est', '2000 年人口与就业分布、人口增长曲线、跨黄通勤权重、机场与三座火车站客流、造价、拨款、票价与地图范围 GDP。'],
      ['模拟', 'sim', '2026 年之后的发展、居民出行选择、道路拥堵、客流与财政结果。真实的济南地铁不会自动出现。'],
      ['', '', '本图为非商业社区扩展地图，模拟结果不得作为真实济南交通规划预测。'],
    ],
    // 线路配色参考济南地铁（1紫、2黄、3蓝、4绿、6青、7橙、8红、9粉）
    lineColorsNice: ['#8c52a0', '#f5b800', '#0072bc', '#009e49', '#00a6c7', '#f37021', '#d9272e', '#e4007f', '#6b8e23', '#8b5a2b'],
  };

  data.places = (G.places || []).map(function (p) { return [p[0], p[1], p[2], p[3]]; });
  for (const lm of data.landmarks) lm.real = true;

  (CM.MAP_LIST = CM.MAP_LIST || []).push({
    id: 'jn', name: '济南', title: '济南 · 2000', sub: '真实地理 · 2000 年起 · 人民币 · 保泉护泉与北跨黄河 · 社区扩展',
    desc: '从 2000 年尚无地铁的泉城济南开始：南倚千佛山与南部山区、北临地上悬河黄河，城中分布着趵突泉、黑虎泉与大明湖。你要在严守保泉护泉红线的前提下，沿经十路与北园打通超长东西走廊，迎接 2009 第十一届全运会、2011 京沪高铁济南西站、2018 济青高铁济南东站与遥墙国际机场，并北跨黄河挺进起步区。',
    facts: [['范围', '49 km × 44 km'], ['起始', '2000 年'], ['人口', '约 385 万'], ['货币', '人民币（元）'], ['特色', '保泉护泉 + 北跨黄河'], ['模式', '经营挑战 / 自由建造']],
    modes: ['challenge', 'free'], kind: 'real', mapVersion: 1,
    region: '中国内地', tagline: '南山北河泉水城，保泉绕避与黄河时代', difficulty: 3, tags: ['无地铁开局', '保泉护泉', '越江', '图内机场', '社区扩展'],
    intro: '2000 年的济南尚无地铁。南侧千佛山与南部山区生态红线、北侧地上悬河黄河把城市夹成绵延东西的带状格局，老城地下更有趵突泉、五龙潭与黑虎泉四大泉群的岩溶水脉。在这里修地铁，不仅要直面全城最严格的保泉护泉绕避难题，也要伴随 2009 第十一届全运会奥体东拓、2011 京沪高铁济南西站、2015 济南 CBD、2017 济钢停产转型与 2018 济南东站启用不断拉大线网，最终跨越黄河迈入起步区与遥墙国际机场空铁联运时代。',
    features: [
      ['building', '保泉护泉与绕避规划', '趵突泉—五龙潭核心泉群地下施工成本高昂，专属情景要求在不入核心泉区设站的前提下贯通老城'],
      ['bridge', '北跨地上悬河黄河', '早年南北仅靠少数桥梁浮桥，2021 年起步区获批与穿黄隧道通车后跨黄通勤全面起势'],
      ['stadium', '2009 第十一届全运会与东部 CBD', '「东荷西柳」奥体中心与「山泉湖河城」CBD 引爆东拓浪潮，2017 济钢停产转型释放东城新空间'],
      ['plane', '三站一场立体枢纽', '图内齐聚济南站、济南西站、济南东站与遥墙国际机场（含二期扩建多跑道与 3D 航站楼）'],
    ],
    highlights: [[2000, '泉城老城与无地铁开局'], [2003, '趵突泉持续复涌与保泉红线'], [2009, '第十一届全国运动会（奥体中心）'], [2011, '京沪高铁济南西站启用'], [2017, '济钢钢铁产线全线停产转型'], [2018, '济青高铁济南东站启用'], [2021, '黄河起步区获批与穿黄隧道通车'], [2024, '地铁通达遥墙国际机场（史实背景）']],
    geo: G, data: data,
    econ: { devOffset: -5, money: 1 },
    cfg: {
      W: 196, H: 176, ZONE: 4, START: { y: 2000, m: 1, d: 1, minute: 360 },
      growth: Object.assign({}, CM.CFG.growth, {
        popCurve: [[2000, 3.85e6], [2005, 4.40e6], [2010, 5.15e6], [2015, 5.95e6], [2020, 6.85e6], [2023, 7.15e6], [2030, 7.75e6], [2050, 8.20e6], [2300, 8.50e6]],
        histEnd: 2026,
        jobsRatio: [[2000, 0.50], [2005, 0.51], [2010, 0.525], [2015, 0.54], [2020, 0.55], [2040, 0.56]],
      }),
      money: { code: 'CNY', unit: '元', wan: '万元', yi: '亿元', sym: '¥' },
      econBase: 2000,
      cost: Object.assign({}, CM.CFG.cost, {
        trackPerKm: { underground: 27500, surface: 5800, elevated: 11200 },
        riverPerKm: { underground: 58000, surface: 24000, elevated: 26000 },
        hillPerKm: 11500, protectedPerKm: 8000,
        station: { underground: { S: 14200, M: 22500, L: 35500 }, elevated: { S: 7000, M: 10800, L: 16200 }, surface: { S: 4300, M: 7000, L: 10200 } },
        demolishPerCell: 33000,
      }),
      ops: Object.assign({}, CM.CFG.ops, { carKmCost: 0.00115, stationDaily: { S: 1.9, M: 3.2, L: 5.7 } }),
      fareDefault: { mode: 'flat', flat: 2 }, fareRange: { min: 0, max: 10, step: 0.1, scale: true },
      economy: Object.assign({}, CM.CFG.economy, {
        startFunds: 280000,
        grantBase: [[2000, 14000], [2005, 25000], [2010, 54000], [2014, 88000], [2018, 128000], [2020, 152000], [2025, 148000], [2030, 160000], [2050, 200000]],
        debtLimit: -200000, rewardScale: 1.1,
      }),
      macro: {
        area: '地图范围（历下、市中、槐荫、天桥、历城、高新、长清与起步区核心）', region: '中国内地',
        gdp0: 6600000, revRatio: [[2000, 0.11], [2010, 0.15], [2020, 0.16], [2040, 0.16]], revElastic: 1.48,
        prod: [[2000, 0.09], [2005, 0.098], [2010, 0.09], [2014, 0.072], [2018, 0.06], [2020, 0.045], [2030, 0.03], [2050, 0.015], [2080, 0.012]],
        infl: 'cn', longRun: { infl: 0.02 }, histEnd: 2026, ref: 'cn',
        struct: { trade: 0.44, fin: 0.48, ind: 0.58, tour: 0.52, prop: 0.55 },
        events: [
          { id: 'wto2001', y: 2001, m: 12, scale: 0.5 },
          { id: 'sars2003', y: 2003, m: 4, scale: 0.25 },
          { id: 'tight2004', y: 2004, m: 4, scale: 0.7 },
          { id: 'gfc2008', y: 2008, m: 9, scale: 0.5 },
          { id: 'stim2008', y: 2008, m: 11, scale: 1.15, desc: '全运会筹备与基建投资共振，奥体中心、京沪高铁与快速路建设全面提速。' },
          { id: 'cnstock2015', y: 2015, m: 6, scale: 0.6 },
          { id: 'trade2018', y: 2018, m: 7, scale: 0.55 },
          { id: 'covid2020', y: 2020, m: 1, scale: 0.95 },
          { id: 'prop2021', y: 2021, m: 9, scale: 0.75 },
          { id: 'cn2022', y: 2022, m: 4, scale: 0.75 },
        ],
      },
    },
    cam: { cx: 94, cy: 103, zoom: 16 },
  });
})(window.CM);
