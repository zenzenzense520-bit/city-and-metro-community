'use strict';
// 大连 · 2000 场景（社区扩展）。地理来自 OpenStreetMap（geo_dl.js，现代数据，含海岸线海面掩码），
// 覆盖 42 km × 40 km（中山、西岗、沙河口、甘井子、高新园区与金普新区核心），
// 本文件补充 2000 年起的片区开放、地铁与百年有轨电车（tram）双制式、大连湾与星海湾跨海通道演化、
// 港口转型东港、周水子国际机场、历史事件、本地任务与人民币经营参数。坐标单位为格（250 m）。
(function (CM) {
  const G = CM.GEOS && CM.GEOS.dl; if (!G) return;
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

  // 大连湾南北两岸片区，用于跨湾走廊通勤权重演化
  const SOUTH = ['zhongshan_c', 'zhongshan_s', 'donggang', 'dl_oldport', 'xigang', 'shahekou_e', 'shahekou_w', 'xinghai', 'hitech'];
  const NORTH = ['huannan', 'suoyuwan', 'dalianwan_r', 'ganjingzi_w', 'kaifaqu', 'jinzhou', 'dayaowan'];
  const bay = function (sn, nn) {
    const out = [];
    for (const a of SOUTH) for (const b of NORTH) out.push({ a: a, b: b, f: sn });
    for (let i = 0; i < NORTH.length; i++) for (let j = i; j < NORTH.length; j++) out.push({ a: NORTH[i], b: NORTH[j], f: nn });
    return out;
  };

  // 背景交通：大连港—大连湾轮渡 + 沈大/哈大铁路（2012 年哈大高铁与大连北站启用后班次加密）
  const FERRY_PTS = [[38.9285, 121.6580], [38.9420, 121.6680], [38.9580, 121.6820], [38.9750, 121.6960], [38.9950, 121.7080], [39.0120, 121.7160]].map(function (p) { return ll(p[0], p[1]); });
  const BG_LINES = [
    { id: 'dl_f_bay', kind: 'ferry', name: '轮渡：大连港—大连湾', color: '#2b8cbe', speed: 18, head: [[2000, 18], [2023.4, 18], [2023.6, 30]],
      stops: [['大连港码头', FERRY_PTS[0][0], FERRY_PTS[0][1]], ['大连湾码头', FERRY_PTS[FERRY_PTS.length - 1][0], FERRY_PTS[FERRY_PTS.length - 1][1]]], pts: FERRY_PTS },
    { id: 'dl_r_hada', kind: 'rail', name: '沈大与哈大高铁（大连—金州）', color: '#c0392b', speed: 110, head: [[2000, 50], [2012.9, 25], [2018, 20]],
      stops: [rail('大连', 38.9217, 121.6277), rail('大连北', 39.0157, 121.6024), rail('金州', 39.0870, 121.7222)] },
  ];

  // 关键功能多边形（近似真实轮廓）
  const AIR_POLY = poly([[38.9735, 121.5170], [38.9735, 121.5600], [38.9570, 121.5600], [38.9570, 121.5170]]);
  const LIANHUA = poly([[38.9040, 121.5920], [38.9040, 121.6260], [38.8820, 121.6260], [38.8820, 121.5920]]);
  const BINHAI_M = poly([[38.9120, 121.6780], [38.9120, 121.7350], [38.8700, 121.7350], [38.8700, 121.6780]]);
  const DAHEISHAN = poly([[39.1350, 121.7480], [39.1350, 121.8200], [39.0820, 121.8200], [39.0820, 121.7480]]);
  const DONGGANG = poly([[38.9320, 121.6620], [38.9320, 121.7180], [38.9080, 121.7180], [38.9080, 121.6620]]);
  const OLDPORT = poly([[38.9360, 121.6380], [38.9360, 121.6620], [38.9220, 121.6620], [38.9220, 121.6380]]);
  const HITECH = poly([[38.8860, 121.4850], [38.8860, 121.5460], [38.8420, 121.5460], [38.8420, 121.4850]]);

  const data = {
    traits: [
      { use: 'corridors', star: true, icon: 'ferry', label: '大连湾跨海与双轨走廊',
        text: '大连三面环海，主城与北岸开发区、大连湾早年主要靠东北路与绕湾干道联系；2015 年星海湾大桥与 2023 年大连湾海底隧道通车后跨海车程大幅缩短。海上轮渡与城际铁路同步分担部分客流',
        why: '大连主城区位于辽东半岛南端，与大连湾北岸及金普开发区隔海相望；2015 年 10 月星海湾跨海大桥通车，2023 年 5 月大连湾海底隧道与光明路延伸工程通车，彻底打通南北直连。' },
      { use: 'cluster', level: 'heavy', star: true, icon: 'factory', label: '港口、软件与临港装备',
        text: '大窑湾集装箱港区、高新园区软件产业与金普装备制造按年份兴起，岗位密、增长快；轨道交通通达后园区集聚效应更强',
        towns: [
          { region: 'dayaowan', y: 2004, m: 6, ind: '深水集装箱港', title: '大窑湾保税港区扩建', desc: '大连港集装箱与航运物流加快向大窑湾深水港区集中，保税港岗位快速增加。' },
          { region: 'hitech', y: 2007, m: 5, ind: '软件与信息服务', title: '软件园与高新园区扩容', desc: '沿旅顺南路的大连软件园与七贤岭高新园区大批企业入驻，西部走廊早晚通勤客流骤增。' },
          { region: 'kaifaqu', y: 2008, m: 9, ind: '先进装备与电子制造', title: '开发区先进制造业集群成型', desc: '金普开发区与双 D 港集聚了一批装备制造与半导体企业，与主城之间的快轨客流不断走高。' },
        ],
        why: '大窑湾保税港区 2006 年封关运作，高新园区与大连软件园 2000 年代高速成长，金普新区 2014 年获批国家级新区。' },
      { use: 'tourism', star: true, icon: 'camera', label: '海滨避暑与百年电车旅游',
        text: '星海广场、老虎滩、滨海路、棒棰岛与 201 路百年有轨电车吸引大批游客，夏秋避暑旺季客流高企，隆冬回落',
        why: '大连是中国北方著名的海滨旅游与会展城市，7—9 月海水浴场季、啤酒节与夏季达沃斯带来显著的季节性客流高峰。' },
      { use: 'newDistrict', icon: 'building', label: '星海湾、东港与金普多中心',
        text: '城市从中山广场、青泥洼桥向星海湾、东港商务区、甘井子华南与金普新区多中心伸展',
        why: '1997 年星海广场建成后西部商务区兴起，2012 年东港商务区成型，2014 年金普新区获批国家级新区，多极格局日趋清晰。' },
      { use: 'transition', level: 'mid', label: '老港区转型东港商务区', region: 'dl_oldport',
        close: { y: 2008, m: 6, title: '老港区散货作业外迁大窑湾', desc: '大连老港区的散货与集装箱业务逐步向大窑湾和北良转移，老码头货运量减少。' },
        renew: { y: 2012, m: 9, title: '东港商务区与邮轮港崛起', desc: '大连国际会议中心落成，老港东部改造为东港商务区与国际邮轮中心，写字楼与滨海文旅蓬勃发展。' },
        replan: [{ year: 2012, region: 'dl_oldport', plan: 'mix' }],
        why: '大连港老港区自 2000 年代后期逐步搬迁货运功能，东港填海与旧港区更新形成新的城市海滨客厅。' },
      { use: 'foresight', level: 'mid', icon: 'flag', label: '东港商务区提前布局',
        id: 'dl-donggang', pos: ll(38.9238, 121.6705), ym: [2012, 9], before: 2011, r: 6, region: 'donggang', title: '大连国际会议中心投用',
        hit: '大连国际会议中心正式启用并承办夏季达沃斯论坛，早已建成的{st}站让东港商务区迅速聚集起人气。',
        miss: '大连国际会议中心启用后东港商务区快速升温，但这里尚未接入地铁。',
        why: '大连国际会议中心于 2012 年建成投用，成为东港商务区核心地标。' },
      { use: 'foresight', level: 'light', label: '金普新区获批',
        id: 'dl-jinpu', pos: ll(39.0525, 121.7700), ym: [2014, 6], before: 2013, r: 7, region: 'kaifaqu', title: '大连金普新区获批国家级新区',
        hit: '国务院批复设立大连金普新区，早已直达开发区的{st}站让跨湾通勤与产业要素迅速汇聚。',
        miss: '国务院批复设立大连金普新区，开发区与主城之间仍缺少大运量快速轨道衔接。',
        why: '2014 年 6 月国务院批复设立东北首个国家级新区——大连金普新区。' },
      { use: 'investWindow', level: 'light', label: '东北振兴与夏季达沃斯',
        on: { y: 2007, m: 9, title: '首届夏季达沃斯论坛落户大连', desc: '世界经济论坛首届新领军者年会在大连举行，东北振兴与哈大高铁、城市轨道交通投资同步提速。' }, years: 8,
        why: '2007 年 9 月首届夏季达沃斯论坛在大连开幕，此后与天津交替举办。' },
      { use: 'crossing', label: '大连湾与星海湾跨海段',
        why: '跨越大连湾与星海湾的隧道或桥梁施工地质复杂，越海区段造价远高于陆地。' },
      { use: 'scenic', label: '莲花山、滨海路与大黑山',
        why: '市中心南部的莲花山与白云山、东南滨海风景区以及金普大黑山均为山地与生态绿心，不可开发。' },
      { use: 'conserve', level: 'light', icon: 'building', label: '中山广场历史风貌与有轨电车',
        regions: ['zhongshan_c'], guards: ['dl_zssq', 'dl_station'],
        why: '中山广场近代建筑群为全国重点文物保护单位；老城地铁宜走地下，而大连百年有轨电车（tram 制式）可低拆迁穿行历史街道。' },
      { use: 'finance', flavor: 'cn' },
    ],
    city: '大连', festivals: ['spring', 'lantern', 'midautumn', 'guoqing'],
    riverName: '大连湾', seaName: '黄海与渤海', hsrYear: 2012,
    seaZones: [
      { name: '大连湾', poly: poly([[39.0350, 121.6350], [39.0350, 121.7550], [38.9280, 121.7550], [38.9280, 121.6350]]) },
      { name: '星海湾', poly: poly([[38.8850, 121.5550], [38.8850, 121.6150], [38.8500, 121.6150], [38.8500, 121.5550]]) },
      { name: '金州湾', poly: poly([[39.1800, 121.4800], [39.1800, 121.6900], [39.0450, 121.6900], [39.0450, 121.4800]]) },
      { name: '大窑湾', poly: poly([[39.0700, 121.8150], [39.0700, 121.9200], [38.9700, 121.9200], [38.9700, 121.8150]]) },
    ],
    stages: [[2007, '快轨起步与老城更新'], [2014, '哈大高铁与东港崛起'], [2020, '金普新区与地铁成网']], stageLast: '跨海隧道与湾城一体',
    eras: [
      { id: 'dl-e1', from: 2000, name: '快轨起步与老城更新', tag: '史实',
        summary: '史实：2000 年的大连保留着全国唯一未中断的百年有轨电车，但尚未建成地铁；2002 年快轨 3 号线通车串联主城与开发区。估算：老城中山、青泥洼桥与西安路最为稠密，跨越大连湾通勤以绕湾干道和快轨为主。',
        grow: { pop: { zhongshan_c: 0.75, xigang: 0.9, shahekou_e: 1.15, huannan: 1.5, hitech: 1.5, kaifaqu: 1.6, jinzhou: 1.25 },
          jobs: { zhongshan_c: 1.1, xinghai: 1.5, hitech: 1.7, kaifaqu: 1.6, dayaowan: 1.5 } },
        demand: { decayHW: 0.96 },
        corridors: bay(0.35, 1.25).concat([{ a: 'hitech', b: 'shahekou_e', f: 1.25 }, { a: 'huannan', b: 'zhongshan_c', f: 1.15 }]),
        goals: [{ id: 'dl-g1', type: 'connect', months: 48, reward: 32000, title: '中山路东西动脉', desc: '中山路串联起中山广场、人民广场与西安路三大商圈，早晚高峰地面公交与电车排成长龙。连接中山广场、人民广场与西安路。', anchors: [sa('中山广场'), sa('人民广场'), sa('西安路')].filter(Boolean) }] },
      { id: 'dl-e2', from: 2007, name: '哈大高铁与东港崛起', tag: '史实',
        summary: '史实：2007 年首届夏季达沃斯落户大连；2012 年大连国际会议中心与哈大高铁大连北站相继启用，东港商务区与华南新城快速成型。估算：商务就业向东港、星海湾与高新园区集聚，居住加速向甘井子华南、泉水与开发区扩展。',
        grow: { pop: { zhongshan_c: 0.65, huannan: 1.6, suoyuwan: 1.4, ganjingzi_w: 1.5, hitech: 1.5, kaifaqu: 1.6, donggang: 1.4 },
          jobs: { donggang: 2.2, xinghai: 1.5, hitech: 1.8, kaifaqu: 1.6, huannan: 1.3, dayaowan: 1.4 } },
        relocate: { pop: { zhongshan_c: 0.0003 } },
        demand: { sh: 1.05, lz: 1.1, decayHW: 1.04 },
        corridors: bay(0.45, 1.2).concat([{ a: 'donggang', b: 'zhongshan_c', f: 1.2 }, { a: 'huannan', b: 'shahekou_e', f: 1.2 }]) },
      { id: 'dl-e3', from: 2014, name: '金普新区与地铁成网', tag: '史实',
        summary: '史实：2014 年金普新区获批国家级新区，2015 年地铁 1、2 号线与星海湾跨海大桥相继通车，主城与高新园区、机场及大连北站连成骨架。估算：高新园区与甘井子西部通勤距离拉长，跨海与北向需求显著上升。',
        grow: { pop: { ganjingzi_w: 1.7, suoyuwan: 1.5, dalianwan_r: 1.5, kaifaqu: 1.6, jinzhou: 1.4, donggang: 1.5, hitech: 1.3 },
          jobs: { donggang: 1.7, hitech: 1.6, kaifaqu: 1.7, ganjingzi_w: 1.3, suoyuwan: 1.4 } },
        demand: { sh: 1.08, lz: 1.12, decayHW: 1.1 },
        corridors: bay(0.62, 1.15).concat([{ a: 'hitech', b: 'xinghai', f: 1.25 }, { a: 'ganjingzi_w', b: 'huannan', f: 1.2 }]) },
      { id: 'dl-e4', from: 2020, name: '跨海隧道与湾城一体', tag: '史实',
        summary: '史实：2023 年地铁 5 号线穿越大连湾、大连湾海底隧道与梭鱼湾专业足球场投用，南北两岸正式迈入直连时代。估算：跨越大连湾的通勤与休闲出行明显抬升，梭鱼湾与东港形成南北呼应的新滨海活力带。',
        grow: { pop: { suoyuwan: 1.6, dalianwan_r: 1.5, ganjingzi_w: 1.4, kaifaqu: 1.5, jinzhou: 1.4, donggang: 1.3 },
          jobs: { donggang: 1.5, suoyuwan: 1.6, kaifaqu: 1.6, hitech: 1.4, jinzhou: 1.3 } },
        demand: { lz: 1.15, decayHW: 1.12 },
        corridors: bay(0.85, 1.1).concat([{ a: 'suoyuwan', b: 'zhongshan_c', f: 1.35 }, { a: 'suoyuwan', b: 'donggang', f: 1.25 }]) },
      { id: 'dl-e5', from: 2027, name: '模拟未来', tag: '模拟',
        summary: '模拟：此后人口、道路与跨海发展按模型推演，不代表真实历史。',
        grow: { pop: { kaifaqu: 1.4, jinzhou: 1.35, ganjingzi_w: 1.3, suoyuwan: 1.3 }, jobs: { donggang: 1.3, kaifaqu: 1.4, hitech: 1.3 } },
        demand: { lz: 1.12, decayHW: 1.1 }, corridors: bay(0.9, 1.05) },
    ],
    // 周水子国际机场跑道（近似真实 10/28 方向）
    runways: [
      { a: ll(38.9675, 121.5220), b: ll(38.9635, 121.5565), from: 2000 },
    ],
    linkRoadYears: true,
    regions: [
      // 机场与山体/公园
      { id: 'dl_airport', name: '大连周水子国际机场', poly: AIR_POLY, open: null, hub: true, empty: true, lockNote: '机场用地不开发；范围内可地下设站', note: '大连主城西北部国际机场（史实）' },
      { id: 'dl_lianhua', name: '莲花山与白云山风景区', poly: LIANHUA, scenic: true, relief: 85, open: null, note: '主城南侧山地绿心（史实）：不可开发' },
      { id: 'dl_binhai_m', name: '滨海路与棒棰岛风景区', poly: BINHAI_M, scenic: true, relief: 75, open: null, note: '东南海岸丘陵风景区（史实）：不可开发' },
      { id: 'dl_daheishan', name: '大黑山风景区', poly: DAHEISHAN, scenic: true, relief: 120, open: null, note: '金普新区东北山地屏障（史实）：不可开发' },
      { id: 'dl_laodong_p', name: '劳动公园', geo: { park: '劳动公园' }, park: true, open: 2000 },
      // 特殊功能区
      { id: 'donggang', name: '东港商务区', poly: DONGGANG, open: 2008, plan: 'cbd', note: '填海与旧港改造形成的滨海金融会展区（史实）' },
      { id: 'dl_oldport', name: '大连老港区', poly: OLDPORT, open: 2000, plan: 'ind', note: '百年老港区，2008 年后货运外迁大窑湾、转型邮轮母港（史实）' },
      { id: 'xinghai', name: '星海湾商务区', streets: ['星海湾街道'], open: 2000, plan: 'cbd', note: '星海广场、会展中心与滨海总部集群（史实）' },
      { id: 'hitech', name: '高新园区与河口', poly: HITECH, open: 2000, plan: 'tech', note: '大连高新技术产业园区、软件园与高校走廊（史实）' },
      { id: 'dayaowan', name: '大窑湾保税港区', streets: ['大孤山街道', '海青岛街道'], open: 2000, plan: 'ind', note: '东北亚重要深水集装箱枢纽与临港产业带（史实）' },
      // 主城与金普新区
      { id: 'zhongshan_c', name: '中山广场与青泥洼桥', streets: ['青泥洼桥街道', '人民路街道', '海军广场街道'], open: 2000, plan: 'oldmix', note: '百年老城核心、历史广场建筑群与商业中心（史实）' },
      { id: 'zhongshan_s', name: '老虎滩与桃源葵英', streets: ['葵英街道', '桃源街道', '老虎滩街道'], district: ['中山区'], open: 2000, plan: 'res', note: '中山区南部丘陵居住带与老虎滩海滨景区（史实）' },
      { id: 'xigang', name: '西岗区（人民广场·香炉礁）', district: ['西岗区'], open: 2000, plan: 'mix', note: '市政府、人民广场、奥林匹克广场与香炉礁枢纽（史实）' },
      { id: 'shahekou_e', name: '西安路与春柳', streets: ['西安路街道', '李家街道', '春柳街道', '南沙河口街道'], open: 2000, plan: 'mix', note: '沙河口核心商圈与高密度成熟住区（史实）' },
      { id: 'shahekou_w', name: '黑石礁与马栏', streets: ['黑石礁街道', '马栏街道'], district: ['沙河口区'], open: 2000, plan: 'campus', note: '高校集中区与西部成熟社区（史实）' },
      { id: 'huannan', name: '甘井子华南与泡崖', streets: ['中华路街道', '泉水街道', '兴华街道', '泡崖街道', '椒金山街道', '周水子街道'], open: 2000, plan: 'res', note: '城北大型居住片区与华南广场商圈（史实）' },
      { id: 'suoyuwan', name: '甘井子与梭鱼湾', streets: ['甘井子街道', '南关岭街道'], open: 2000, plan: 'resind', note: '大连北站、大连湾北岸门户与梭鱼湾足球场片区（史实）' },
      { id: 'dalianwan_r', name: '大连湾片区', streets: ['大连湾街道'], open: 2000, plan: 'resind', note: '大连湾北岸咽喉走廊、渔港与临海住区（史实）' },
      { id: 'ganjingzi_w', name: '辛寨子与革镇堡', streets: ['机场街道', '辛寨子街道', '革镇堡街道'], district: ['甘井子区'], open: 2004, plan: 'newtown', note: '机场西北部新兴居住与体育中心片区（史实）' },
      { id: 'kaifaqu', name: '大连经济技术开发区', streets: ['马桥子街道'], open: 2000, plan: 'mix', note: '国家级经开区核心，金马路商圈与先进制造基地（史实）' },
      { id: 'jinzhou', name: '金州城区', streets: ['站前街道', '先进街道', '友谊街道', '光中街道', '拥政街道'], district: ['金州区'], open: 2000, plan: 'mix', note: '辽南古城与金普新区北部城镇核心（史实）' },
      { id: 'lvshun_e', name: '龙王塘与旅顺东郊', streets: ['龙王塘街道'], district: ['旅顺口区'], open: 2008, plan: 'res', note: '旅顺南路东段滨海居住与大学带（史实）' },
    ],
    defaultRegion: { id: 'outer', name: '金普外围片区', open: 2008, plan: 'res', sim: true },
    plans: CM.DATA.plans,
    // 2000 年人口与就业中心（估算，人/km²；总人口约 330 万）
    centers: [
      atSt('中山广场', 38.9226, 121.6435, { pop: 32000, jobs: 96000, r: 1.4 }),
      atSt('青泥洼桥', 38.9182, 121.6295, { pop: 36000, jobs: 105000, r: 1.4 }),
      atSt('人民广场', 38.9140, 121.6085, { pop: 34000, jobs: 72000, r: 1.4 }),
      atSt('西安路', 38.9125, 121.5855, { pop: 42000, jobs: 84000, r: 1.6 }),
      atSt('星海广场', 38.8842, 121.5795, { pop: 24000, jobs: 48000, r: 1.4 }),
      atSt('黑石礁', 38.8758, 121.5555, { pop: 28000, jobs: 36000, r: 1.5 }),
      atSt('马栏广场', 38.9212, 121.5515, { pop: 34000, jobs: 26000, r: 1.5 }),
      atSt('春柳', 38.9362, 121.5785, { pop: 32000, jobs: 28000, r: 1.5 }),
      atSt('华南广场', 38.9895, 121.5815, { pop: 34000, jobs: 36000, r: 1.8 }),
      atSt('泉水', 39.0005, 121.6115, { pop: 26000, jobs: 14000, r: 1.6 }),
      atSt('甘井子街', 38.9735, 121.6215, { pop: 22000, jobs: 24000, r: 1.5 }),
      atSt('港湾广场', 38.9255, 121.6550, { pop: 20000, jobs: 42000, r: 1.3 }),
      atSt('虎滩公园', 38.8775, 121.6685, { pop: 22000, jobs: 14000, r: 1.4 }),
      atSt('海事大学', 38.8655, 121.5295, { pop: 18000, jobs: 30000, r: 1.6 }),
      atSt('辛寨子', 38.9705, 121.5095, { pop: 16000, jobs: 14000, r: 1.6 }),
      atSt('金马路', 39.0480, 121.7385, { pop: 26000, jobs: 42000, r: 1.8 }),
      atSt('开发区', 39.0525, 121.7695, { pop: 30000, jobs: 52000, r: 2.0 }),
      atSt('和平路', 39.1065, 121.7200, { pop: 28000, jobs: 30000, r: 1.8 }),
      atSt('保税区', 39.0595, 121.7975, { pop: 14000, jobs: 28000, r: 1.6 }),
    ],
    rural: { pop: 140, jobs: 35 },
    roadYears: {
      '星海湾大桥': 2015.8, '渤海大道': 2019, '东北快速路': 2003, '西部大通道': 2004,
      '鹤大高速': 2006, '沈海高速': 2000, '疏港路': 2003,
    },
    bridgeYears: { '星海湾大桥': 2015.8, '河口湾大桥': 2012 },
    bridgeDefaultYear: 2000, tunnelDefaultYear: 2008,
    railYears: { '沈大高速线': 2012.92, '丹大线': 2015.96, '大连北动车入库': 2012.92, '大连北动车出库': 2012.92 },
    simRoads: [],
    landmarks: [
      Object.assign(at(38.9226, 121.6435), { id: 'dl_zssq', name: '中山广场历史建筑群', w: 210, d: 210, year: 1909, kind: 'traditional', h: 28 }),
      Object.assign(at(38.9224, 121.6295), { id: 'dl_station', name: '大连站', w: 220, d: 85, year: 1937, kind: 'rail', h: 32 }),
      Object.assign(at(39.0157, 121.6024), { id: 'dl_north', name: '大连北站', w: 340, d: 130, year: 2012.92, kind: 'rail', h: 40 }),
      Object.assign(at(38.9248, 121.6705), { id: 'dl_conf', name: '大连国际会议中心', w: 210, d: 160, year: 2012.7, kind: 'hall', h: 59, shore: true }),
      Object.assign(at(38.8825, 121.5880), { id: 'dl_xinghai_sq', name: '星海广场与百年城雕', w: 260, d: 260, year: 1997, kind: 'hall', h: 24, shore: true }),
      Object.assign(at(38.9022, 121.6305), { id: 'dl_tvtower', name: '大连观光塔（绿山）', w: 36, d: 36, year: 1990, kind: 'tvtower', h: 190 }),
      Object.assign(at(38.9182, 121.6378), { id: 'dl_yujing', name: '大连中心·裕景', w: 90, d: 90, year: 2015, kind: 'skyscraper', h: 383 }),
      Object.assign(at(38.8768, 121.5812), { id: 'dl_castle', name: '星海一方城堡', w: 120, d: 90, year: 2014, kind: 'traditional', h: 65, shore: true }),
      Object.assign(at(38.9532, 121.6152), { id: 'dl_suoyuwan_st', name: '梭鱼湾专业足球场', w: 260, d: 220, year: 2023.3, kind: 'stadium', h: 52, shore: true }),
      Object.assign(at(39.0165, 121.5665), { id: 'dl_sports', name: '大连体育中心', w: 280, d: 220, year: 2013, kind: 'stadium', h: 48 }),
      Object.assign(at(38.8810, 121.5280), { id: 'dl_dlut', name: '大连理工大学', w: 200, d: 140, year: 1949, kind: 'campus', h: 28 }),
      Object.assign(at(38.8675, 121.5310), { id: 'dl_dmu', name: '大连海事大学', w: 180, d: 130, year: 1953, kind: 'campus', h: 28 }),
      Object.assign(at(38.8720, 121.6740), { id: 'dl_laohutan', name: '老虎滩海洋公园', w: 180, d: 120, year: 1991, kind: 'hall', h: 30, shore: true }),
      Object.assign(at(38.9328, 121.6480), { id: 'dl_cruise', name: '大连国际邮轮中心', w: 190, d: 85, year: 2016, kind: 'hall', h: 28, shore: true }),
    ],
    facilities: [
      // 图内机场：大连周水子国际机场
      { id: 'dl_dlc', n: '大连周水子国际机场', t: 'air', at: ll(38.9612, 121.5385), rw: [ll(38.9675, 121.5220), ll(38.9635, 121.5565)],
        pax: [[2000, 0.8], [2005, 1.5], [2010, 2.9], [2015, 3.9], [2019, 5.5], [2020.2, 2.3], [2023, 4.4], [2030, 5.8]],
        note: '大连主城西北部国际航空门户，2011 年三期航站楼扩建（史实）；客流为估算。' },
      // 铁路枢纽
      { id: 'dl_st_f', n: '大连站', t: 'rail', lm: 'dl_station',
        pax: [[2000, 5.2], [2006, 6.4], [2012.8, 7.2], [2014, 5.2], [2019, 5.8], [2020.2, 2.2], [2023, 5.5], [2030, 6.0]],
        note: '1937 年落成的历史车站，哈大高铁开通后与大连北站分工协作（史实）；客流为估算。' },
      { id: 'dl_north_f', n: '大连北站', t: 'rail', lm: 'dl_north', y0: [2012, 12],
        pax: [[2012.9, 4.2], [2015, 7.0], [2019, 9.8], [2020.2, 3.5], [2023, 9.5], [2030, 11.5]],
        note: '2012 年 12 月随哈大高铁启用，是东北南端核心高铁枢纽（史实）；客流为估算。' },
      { id: 'dl_jinzhou_f', n: '金州站', t: 'rail', at: stAt('金州', 39.0870, 121.7222),
        pax: [[2000, 1.2], [2010, 1.6], [2019, 1.8], [2030, 2.0]] },
      // 高校
      { id: 'dl_dlut_f', n: '大连理工大学', t: 'uni', lm: 'dl_dlut', w: 0.05 },
      { id: 'dl_dmu_f', n: '大连海事大学', t: 'uni', lm: 'dl_dmu', w: 0.042 },
      { id: 'dl_dufe', n: '东北财经大学', t: 'uni', at: ll(38.8820, 121.5515), w: 0.036 },
      { id: 'dl_lnnu', n: '辽宁师范大学', t: 'uni', at: stAt('辽师大', 38.9152, 121.5592), w: 0.032 },
      { id: 'dl_djtu', n: '大连交通大学', t: 'uni', at: stAt('交通大学', 38.9122, 121.5668), w: 0.028 },
      // 医院
      { id: 'dl_hosp1', n: '大医一院（长春路）', t: 'hosp', at: ll(38.9162, 121.6175), w: 0.036 },
      { id: 'dl_hosp2', n: '大医二院（星海）', t: 'hosp', at: stAt('大医二院', 38.8810, 121.5660), w: 0.036 },
      { id: 'dl_hosp3', n: '大连市中心医院', t: 'hosp', at: ll(38.9325, 121.5845), w: 0.03 },
      // 商圈与商务
      { id: 'dl_qnw', n: '青泥洼桥—友好广场商圈', t: 'shop', at: stAt('青泥洼桥', 38.9160, 121.6262), w: 0.07 },
      { id: 'dl_xal', n: '西安路商圈', t: 'shop', at: stAt('西安路', 38.9092, 121.5824), w: 0.068 },
      { id: 'dl_huannan_s', n: '华南广场商圈', t: 'shop', at: stAt('华南广场', 38.9890, 121.5815), y0: [2005, 1], w: 0.048 },
      { id: 'dl_donggang_cbd', n: '东港商务区', t: 'cbd', lm: 'dl_conf', y0: [2012, 9], w: [[2012.7, 0.04], [2018, 0.068]] },
      { id: 'dl_xinghai_cbd', n: '星海湾商务区', t: 'cbd', lm: 'dl_xinghai_sq', w: 0.055 },
      { id: 'dl_kfq_shop', n: '金马路开发区商圈', t: 'shop', at: stAt('金马路', 39.0480, 121.7385), w: 0.045 },
      // 旅游与场馆
      { id: 'dl_xinghai_t', n: '星海广场与圣亚海洋世界', t: 'scenic', lm: 'dl_xinghai_sq', tour: true, w: 0.022 },
      { id: 'dl_lht_t', n: '老虎滩海洋公园', t: 'scenic', lm: 'dl_laohutan', tour: true, w: 0.018 },
      { id: 'dl_laodong_t', n: '劳动公园与绿山观光塔', t: 'park', lm: 'dl_tvtower', tour: true, w: 0.014 },
      { id: 'dl_donggang_t', n: '东港威尼斯水城与海之韵', t: 'scenic', at: stAt('东港', 38.9195, 121.6845), y0: [2014, 10], tour: true, w: 0.016 },
      { id: 'dl_conf_v', n: '大连国际会议中心（达沃斯场馆）', t: 'venue', lm: 'dl_conf', y0: [2012, 9], w: 0.014 },
      { id: 'dl_suoyuwan_v', n: '梭鱼湾专业足球场', t: 'stadium', lm: 'dl_suoyuwan_st', y0: [2023, 5], w: 0.016 },
      { id: 'dl_sports_v', n: '大连体育中心', t: 'stadium', lm: 'dl_sports', y0: [2013, 8], w: 0.014 },
    ],
    districtLabels: [],
    tourism: [[2000, 1], [2003.3, 0.65], [2004, 1.2], [2007, 1.7], [2012, 2.4], [2015, 3.0], [2019, 3.8], [2020.2, 1.2], [2021, 2.3], [2022.5, 1.7], [2023, 4.0], [2030, 4.4], [2040, 4.6]],
    bg: { name: '轮渡与高铁城际', share: [[2000, 0]], speed: [[2000, 60]], wait: [[2000, 18]], maxShare: 0.8, waitCap: 35,
      fares: { ferry: [[2000, 8], [2015, 12], [2030, 15]], rail: [[2000, 10], [2013, 12], [2030, 15]] }, lines: BG_LINES },
    events: [
      { y: 2000, m: 1, tag: '史实', title: '2000 年的大连', desc: '地图范围约 330 万人（估算）。百年有轨电车叮当穿行于中山路与兴工街，但这座三面环海的城市尚无地铁，跨越大连湾前往开发区仍须绕行。' },
      { y: 2002, m: 11, tag: '史实', title: '史实背景：快轨 3 号线一期通车', desc: '香炉礁至金石滩方向的快速轨道交通一期试运行，拉开主城与金普开发区快速通勤序幕。' },
      { y: 2007, m: 9, tag: '史实', title: '首届夏季达沃斯论坛在大连举行', desc: '全球政商领军者齐聚星海湾，大连国际会议与商务出行热度骤升。' },
      { y: 2011, m: 9, tag: '史实', title: '周水子国际机场三期航站楼投用', desc: '扩建后的机场航站楼投入使用，进出港吞吐能力大幅提升。' },
      { y: 2012, m: 9, tag: '史实', title: '大连国际会议中心启用', desc: '造型极具未来感的国际会议中心在东港落成，东港商务区全面起势。', fx: { grow: { region: 'donggang', jobs: 1.45, years: 8 } } },
      { y: 2012, m: 12, tag: '史实', title: '哈大高铁通车与大连北站启用', desc: '12 月 1 日世界首条高寒高铁哈大高铁通车，大连北站成为进出东北的新铁路门户。', fx: { grow: { region: 'suoyuwan', jobs: 1.35, years: 8 } } },
      { y: 2014, m: 6, tag: '史实', title: '大连金普新区获批国家级新区', desc: '国务院批复设立东北首个国家级新区金普新区，开发区与金州开发提速。', fx: { grow: { region: 'kaifaqu', pop: 1.4, jobs: 1.4, years: 8 } } },
      { y: 2015, m: 5, tag: '史实', title: '史实背景：地铁 2 号线与 1 号线相继通车', desc: '大连正式迈入地铁时代，主城老区、机场、星海湾、高新园区与华南纳入地下轨道网。' },
      { y: 2015, m: 10, tag: '史实', title: '星海湾跨海大桥通车', desc: '东北地区最长的跨海双层悬索桥通车，大幅缓解旅顺南路与中山路进出高新园区的拥堵。' },
      { y: 2020, m: 2, tag: '史实', title: '新冠疫情', desc: '疫情期间港口、旅游与商圈客流显著下降，随后逐步恢复。', fx: { demand: { hw: 0.6, sc: 0.4, sh: 0.6, lz: 0.35, hub: 0.3, months: 2, fade: 1 } } },
      { y: 2023, m: 3, tag: '史实', title: '史实背景：跨海地铁 5 号线与大连湾海底隧道通车', desc: '东北首条跨海地铁 5 号线与大连湾海底隧道同年通车，梭鱼湾足球场启用，大连湾南北正式直连。', fx: { grow: { region: 'suoyuwan', pop: 1.35, jobs: 1.4, years: 6 } } },
      { y: 2027, m: 1, tag: '模拟', title: '进入模拟发展阶段', desc: '此后人口、道路与区域变化按模拟规则推演，不代表真实历史。' },
    ],
    histTasks: [
      { id: 'dl1', appear: [2000, 1], deadline: [2009, 12], type: 'connect', reward: 42000, title: '中山路核心走廊', desc: '从中山广场、青泥洼桥到人民广场与西安路是全城最繁忙的商业通勤轴线。连接中山广场、青泥洼桥、人民广场与西安路。', anchors: [sa('中山广场'), sa('青泥洼桥'), sa('人民广场'), sa('西安路')] },
      { id: 'dl2', appear: [2001, 1], deadline: [2011, 12], type: 'connect', reward: 44000, title: '星海湾与高新高校带', desc: '星海广场、黑石礁、海事大学与河口软件园沿西南海岸排开，旅顺南路天天堵车。连接西安路、星海广场、黑石礁、海事大学与河口。', anchors: [sa('西安路'), sa('星海广场'), sa('黑石礁'), sa('海事大学'), sa('河口')] },
      { id: 'dl3', appear: [2002, 1], deadline: [2012, 12], type: 'connect', reward: 42000, title: '直通周水子国际机场', desc: '马栏、虹锦路与周水子机场进城全靠黄河路和迎客路。连接西安路、马栏广场、虹锦路与机场。', anchors: [sa('西安路'), sa('马栏广场'), sa('虹锦路'), sa('机场')] },
      { id: 'dl4', appear: [2004, 1], deadline: [2014, 12], type: 'connect', reward: 45000, title: '北进华南与大连北站', desc: '春柳、华南广场与新建的大连北站汇聚了庞大的城北居住与高铁客流。连接西安路、春柳、华南广场与大连北站。', anchors: [sa('西安路'), sa('春柳'), sa('华南广场'), sa('大连北站')] },
      { id: 'dl5', appear: [2008, 1], deadline: [2016, 12], type: 'connect', reward: 42000, title: '东港商务区与达沃斯', desc: '老港区东部改建为东港商务区与国际会议中心，需要把商务客流从中山广场引入海滨。连接中山广场、港湾广场、会议中心与东港。', anchors: [sa('中山广场'), sa('港湾广场'), sa('会议中心'), sa('东港')] },
      { id: 'dl6', appear: [2010, 1], deadline: [2020, 12], type: 'coverage', target: 0.24, reward: 50000, title: '覆盖半岛主城', desc: '步行 15 分钟可到达地铁站的人口不低于全图人口的 24%。' },
      { id: 'dl7', appear: [2002, 1], deadline: [2014, 12], type: 'connect', reward: 52000, title: '金普快轨主通道', desc: '主城与大连经济技术开发区相隔大连湾，振兴路早晚车流如织。连接大连、香炉礁、后盐、金马路与开发区。', anchors: [sa('大连'), sa('香炉礁'), sa('后盐'), sa('金马路'), sa('开发区')] },
      { id: 'dl8', appear: [2014, 1], deadline: [2023, 12], type: 'connect', reward: 56000, title: '跨越大连湾', desc: '梭鱼湾足球场与甘井子老城紧邻大连湾北岸，跨海直穿比绕湾省下半个多小时。连接青泥洼桥、梭鱼湾南、梭鱼湾与后关。', anchors: [sa('青泥洼桥'), sa('梭鱼湾南'), sa('梭鱼湾'), sa('后关')] },
      { id: 'dl9', appear: [2012, 1], deadline: [2022, 12], type: 'connect', reward: 45000, title: '北上金州古城', desc: '金州城区与开发区紧密相连，沿线人口众多。把开发区、和平路与九里接入同一张轨道网。', anchors: [sa('开发区'), sa('和平路'), sa('九里')] },
      { id: 'dl10', appear: [2015, 1], deadline: [2025, 12], type: 'connect', reward: 46000, title: '保税区与小窑湾', desc: '大窑湾保税区、双 D 港与小窑湾聚集了大量港口物流与高科技企业。连接开发区、保税区、双D港与小窑湾。', anchors: [sa('开发区'), sa('保税区'), sa('双D港'), sa('小窑湾')] },
    ].map(function (t) { if (t.anchors) t.anchors = t.anchors.filter(Boolean); return t; }),
    dynTasks: [
      { id: 'dld1', from: [2003, 1], to: [2018, 12], type: 'connect', months: 36, reward: 30000, title: '南下老虎滩海滨', desc: '解放路穿行丘陵山谷，夏季前往老虎滩和桃源的公交水泄不通。连接青泥洼桥、劳动公园、桃源与虎滩公园。', anchors: [sa('青泥洼桥'), sa('劳动公园'), sa('桃源'), sa('虎滩公园')] },
      { id: 'dld2', from: [2006, 1], to: [2020, 12], type: 'connect', months: 36, reward: 32000, title: '泉水与甘井子片区', desc: '泉水大型住区和甘井子老街居民每天大批进城上班。连接金家街、泉水与中华东路。', anchors: [sa('金家街'), sa('泉水'), sa('中华东路')] },
      { id: 'dld3', from: [2012, 1], to: [2025, 12], type: 'connect', months: 36, reward: 34000, title: '辛寨子与体育中心', desc: '机场以西的辛寨子、革镇堡与大连体育中心人气日旺。连接辛寨子、革镇堡与体育中心。', anchors: [sa('辛寨子'), sa('革镇堡'), sa('体育中心')] },
    ].map(function (t) { t.anchors = t.anchors.filter(Boolean); return t; }),
    taskNote: '历史主题任务参考大连 2000 年起的发展需求（中山路中轴、星海高新带、周水子机场、大连北站、东港达沃斯、金普快轨、跨越大连湾与小窑湾），不要求照搬真实线位；可用地铁与百年有轨电车协同组网。',
    scenarios: [
      { id: 'dl-sc1', theme: '大连：跨海隧道', title: '穿越大连湾', type: 'budgetConnect', from: [2014, 1], to: [2026, 12], months: 72, rewardMonths: 3, budgetX: 1.65,
        anchors: [['大连', 3], ['梭鱼湾南', 3], ['梭鱼湾', 3]],
        desc: '大连湾阻隔了老城核心与甘井子北岸，跨海段造价高昂。在有限预算内用轨道跨越大连湾，直连青泥洼与梭鱼湾。',
        tips: ['尽量选取大连湾口最窄的跨海断面下穿或跨桥', '南岸可与大连站或青泥洼桥形成换乘', '北岸兼顾梭鱼湾足球场与甘井子居民区'] },
      { id: 'dl-sc2', theme: '大连：历史老城', title: '百年广场与电车', type: 'regionCov', from: [2000, 1], to: [2025, 12], months: 60, rewardMonths: 3,
        regions: ['zhongshan_c'], areaName: '中山广场与青泥洼桥', target: 0.55,
        desc: '中山广场一带历史建筑密集，可灵活结合地下地铁与沿街有轨电车。让中山广场与青泥洼桥至少 55% 的居民步行即可到达车站。',
        tips: ['有轨电车（tram）沿街铺设拆迁低，适合加密老城支线', '干线地铁走地下串联青泥洼桥、中山广场与港湾广场', '注意留足与跨湾快轨及东港方向的换乘接口'] },
    ],
    dataNote: [
      ['真实地理', 'hist', '黄渤海与大连湾海岸线、道路与快速路、桥梁隧道、铁路、公园山地、区界街道与地名来自 OpenStreetMap（© OpenStreetMap 贡献者，ODbL 1.0；Overpass 按范围下载），按 250 m 网格投影。'],
      ['史实参考', 'hist', '百年有轨电车、快轨 3 号线、夏季达沃斯、哈大高铁大连北站、东港国际会议中心、金普新区、星海湾大桥与大连湾海底隧道开通年份。'],
      ['估算', 'est', '2000 年人口与就业分布、人口增长曲线、跨湾通勤权重、旅游淡旺季、机场火车站客流、造价、拨款、票价与地图范围 GDP。'],
      ['模拟', 'sim', '2026 年之后的发展、居民出行选择、道路拥堵、客流与财政结果。真实的大连地铁与快轨不会自动出现。'],
      ['', '', '本图为非商业社区扩展地图，模拟结果不得作为真实大连交通规划预测。'],
    ],
    lineColorsNice: ['#0088ce', '#00a651', '#d52b1e', '#f39800', '#0072bc', '#7a4b9c', '#e4007f', '#b5a280', '#00a6d6', '#8b5a2b'],
  };

  data.places = (G.places || []).map(function (p) { return [p[0], p[1], p[2], p[3]]; });
  for (const lm of data.landmarks) lm.real = true;

  (CM.MAP_LIST = CM.MAP_LIST || []).push({
    id: 'dl', name: '大连', title: '大连 · 2000', sub: '真实地理 · 2000 年起 · 人民币 · 地铁与百年有轨电车 · 社区扩展',
    desc: '从 2000 年尚无地铁的大连开始：黄渤海三面环抱辽东半岛南端，丘陵起伏、海湾深嵌。你可以在历史街区延续百年有轨电车，在主城铺设大运量地铁，沿海岸直通星海湾、高新园区与周水子机场，并向北跨越大连湾衔接金普开发区与大窑湾。',
    facts: [['范围', '42 km × 40 km'], ['起始', '2000 年'], ['人口', '约 330 万'], ['货币', '人民币（元）'], ['制式', '地铁 + 有轨电车'], ['模式', '经营挑战 / 自由建造']],
    modes: ['challenge', 'free'], kind: 'real', mapVersion: 1,
    region: '中国内地', tagline: '黄渤海半岛，百年电车与跨海地铁', difficulty: 3, tags: ['无地铁开局', '跨海', '有轨电车', '社区扩展'],
    intro: '2000 年的大连三面环海，中山广场与青泥洼桥延续着百年有轨电车的叮当声，但全城还没有地铁。南侧莲花山与滨海路勾勒出起伏的丘陵海岸，北侧大连湾把老城区与甘井子北岸、金普开发区隔水相望。你要同时驾驭地铁与有轨电车两套制式：既服务老城与星海高新走廊，也迎接 2012 年哈大高铁大连北站与东港商务区崛起，并在 2015 星海湾大桥、2023 大连湾海底隧道的时代浪潮中织就跨海轨道网。',
    features: [
      ['train', '地铁与百年有轨电车双制式', '2000 年起即可同时修建地铁与沿街有轨电车（tram），老城低拆迁接驳与大运量干线各展所长'],
      ['ferry', '跨越大连湾与星海湾', '大连湾隔断老城与金普开发区，轮渡、绕湾干道与跨海隧道随年代演进'],
      ['factory', '东港转型与金普新区', '老港货运外迁大窑湾、东港商务区与金普国家级新区接力崛起'],
      ['camera', '海滨避暑旺季与机场枢纽', '夏秋海滨旅游客流翻倍；图内包含周水子国际机场与大连北站高铁枢纽'],
    ],
    highlights: [[2000, '百年有轨电车与无地铁开局'], [2002, '快轨 3 号线一期通车（史实背景）'], [2007, '首届夏季达沃斯论坛'], [2012, '哈大高铁大连北站与东港会议中心'], [2014, '金普国家级新区获批'], [2015, '星海湾跨海大桥通车'], [2023, '跨海地铁 5 号线与大连湾海底隧道']],
    geo: G, data: data,
    econ: { devOffset: -5, money: 1 },
    cfg: {
      W: 168, H: 160, ZONE: 4, START: { y: 2000, m: 1, d: 1, minute: 360 },
      // 双制式：地铁 + 大连百年有轨电车（2000 年开局即可建设）
      systems: {
        list: ['metro', 'tram'], def: 'metro',
        metro: { name: '地铁', short: '地铁', tip: '全立交、大运量地铁与市域快轨：适合骨干走廊与跨海穿山' },
        tram: { name: '有轨电车', short: '电车', tip: '大连百年有轨电车：沿街铺设几乎不用拆迁，可穿过历史街区，车站便宜、同制式路口平交；列车最长 2 节、每节约 220 人，最高 60 km/h', from: 2000, carsBySize: { S: 1, M: 1, L: 2, XL: 2 }, carCap: 220, vmaxK: 0.55, dwell: 20, maxKmh: 60, track: { underground: 0.85, surface: 0.35, elevated: 0.7 }, station: { underground: 0.45, surface: 0.2, elevated: 0.4 }, stationOps: 0.3, street: 0.03, stopFoot: 0.1, level: true, minRK: 0.25 },
      },
      growth: Object.assign({}, CM.CFG.growth, {
        popCurve: [[2000, 3.30e6], [2005, 3.65e6], [2010, 4.10e6], [2015, 4.45e6], [2020, 4.65e6], [2023, 4.75e6], [2030, 4.95e6], [2050, 5.10e6], [2300, 5.20e6]],
        histEnd: 2026,
        jobsRatio: [[2000, 0.52], [2005, 0.53], [2010, 0.54], [2015, 0.55], [2020, 0.56], [2040, 0.57]],
      }),
      money: { code: 'CNY', unit: '元', wan: '万元', yi: '亿元', sym: '¥' },
      econBase: 2000,
      cost: Object.assign({}, CM.CFG.cost, {
        trackPerKm: { underground: 27000, surface: 5800, elevated: 11200 },
        riverPerKm: { underground: 68000, surface: 25000, elevated: 30000 },
        hillPerKm: 10000, protectedPerKm: 6500,
        station: { underground: { S: 14500, M: 23000, L: 36000 }, elevated: { S: 7200, M: 11000, L: 16500 }, surface: { S: 4400, M: 7200, L: 10500 } },
        demolishPerCell: 32000,
      }),
      ops: Object.assign({}, CM.CFG.ops, { carKmCost: 0.00115, stationDaily: { S: 1.9, M: 3.2, L: 5.8 } }),
      fareDefault: { mode: 'flat', flat: 2 }, fareRange: { min: 0, max: 10, step: 0.1, scale: true },
      economy: Object.assign({}, CM.CFG.economy, {
        startFunds: 220000,
        grantBase: [[2000, 11000], [2005, 19000], [2010, 39000], [2013, 62000], [2016, 86000], [2020, 96000], [2025, 92000], [2030, 100000], [2050, 125000]],
        debtLimit: -160000, rewardScale: 1.0,
      }),
      macro: {
        area: '地图范围（中山、西岗、沙河口、甘井子、高新园区与金普新区核心）', region: '中国内地',
        gdp0: 7600000, revRatio: [[2000, 0.11], [2010, 0.15], [2020, 0.15], [2040, 0.15]], revElastic: 1.48,
        prod: [[2000, 0.088], [2005, 0.095], [2010, 0.085], [2014, 0.055], [2018, 0.048], [2020, 0.038], [2030, 0.028], [2050, 0.015], [2080, 0.012]],
        infl: 'cn', longRun: { infl: 0.02 }, histEnd: 2026, ref: 'cn',
        struct: { trade: 0.65, fin: 0.45, ind: 0.60, tour: 0.65, prop: 0.55 },
        events: [
          { id: 'wto2001', y: 2001, m: 12, scale: 0.7 },
          { id: 'sars2003', y: 2003, m: 4, scale: 0.25 },
          { id: 'tight2004', y: 2004, m: 4, scale: 0.7 },
          { id: 'gfc2008', y: 2008, m: 9, scale: 0.6 },
          { id: 'stim2008', y: 2008, m: 11, scale: 1.05, desc: '东北振兴与基建加码，哈大高铁与轨道工程全面提速。' },
          { id: 'cnstock2015', y: 2015, m: 6, scale: 0.6 },
          { id: 'trade2018', y: 2018, m: 7, scale: 0.65 },
          { id: 'covid2020', y: 2020, m: 1, scale: 0.95 },
          { id: 'prop2021', y: 2021, m: 9, scale: 0.75 },
          { id: 'cn2022', y: 2022, m: 4, scale: 0.75 },
        ],
      },
    },
    cam: { cx: 68, cy: 118, zoom: 16 },
  });
})(window.CM);
