'use strict';
// 兰州 · 2000 场景（非商业社区扩展）。地理来自 OpenStreetMap（geo_lz.js，现代数据；Overpass 按范围下载，范围约北纬 35.95°–36.20°、东经 103.55°–104.05°），
// 本文件补充 2000 年起的片区开放、两山夹一河地形、东西带状走廊的人口就业与增长、跨黄河桥隧、中川国际机场北缘接驳、
// 中川城际背景走廊、西固老工业区转型、旅游与会展、历史事件、本地任务与人民币经营参数。坐标单位为格（250 m），用 ll(纬度, 经度) 换算。
// 真实性：铁路、桥梁、兰州西站、中川机场扩建、兰州新区与历史事件年份为史实参考；人口就业分布、增长曲线、造价、拨款、票价与客流为估算；2026 年之后为模拟。
(function (CM) {
  const G = CM.GEOS && CM.GEOS.lz; if (!G) return;
  const P = G.proj, ll = function (lat, lon) { return [+((lon - P.lon0) * P.kx).toFixed(2), +((P.lat0 - lat) * P.ky).toFixed(2)]; };
  const poly = function (pts) { return pts.map(function (p) { return ll(p[0], p[1]); }); };
  const at = function (lat, lon, o) { const p = ll(lat, lon); return Object.assign({ x: p[0], y: p[1] }, o); };
  const anchor = function (name, lat, lon, r) { const p = ll(lat, lon); return { name: name, x: p[0], y: p[1], r: r || 3 }; };
  // 车站位置优先以 OSM 为准：地铁站（0 类）与铁路车站（1 类）分开查
  const ST0 = {}, ST1 = {};
  for (const p of G.places || []) { if (p[3] === 0 && !ST0[p[0]]) ST0[p[0]] = p; if (p[3] === 1 && !ST1[p[0]]) ST1[p[0]] = p; }
  const sa = function (name, r) { const p = ST0[name] || ST1[name]; return p ? { name: name, x: p[1], y: p[2], r: r || 3 } : null; };
  const rail = function (name, lat, lon) { const p = ST1[name] || ST0[name]; if (p) return [name, p[1], p[2]]; const q = ll(lat, lon); return [name, q[0], q[1]]; };
  const stAt = function (name, lat, lon) { const p = ST1[name] || ST0[name]; return p ? [p[1], p[2]] : ll(lat, lon); };
  const atSt = function (name, lat, lon, o) { const p = stAt(name, lat, lon); return Object.assign({ x: p[0], y: p[1] }, o); };

  // 河谷南北两山（近似山脊范围，严格避开黄河谷地建成区与主干走廊）
  const NANSHAN = [
    // 皋兰山与南山主脊（伏龙坪、兰山、五泉山以南）
    poly([[36.026, 103.800], [36.018, 103.860], [36.015, 103.930], [35.950, 103.930], [35.950, 103.780], [36.018, 103.780]]),
    // 七里河西南部山脊（避开西站、彭家坪、秀川与马滩）
    poly([[36.012, 103.650], [36.012, 103.755], [35.950, 103.755], [35.950, 103.640]]),
    // 西固南部山麓
    poly([[36.048, 103.552], [36.040, 103.635], [35.952, 103.635], [35.952, 103.552]]),
  ];
  const BEISHAN = [
    // 白塔山—九州台—北山主脊（北滨河路与盐场路以北，避开大沙坪谷地与青白石）
    poly([[36.198, 103.760], [36.198, 103.858], [36.120, 103.858], [36.074, 103.828], [36.076, 103.790], [36.120, 103.760]]),
    // 安宁北部仁寿山及以北黄土梁峁（避开安宁大学城、培黎、十里店、沙井驿）
    poly([[36.198, 103.645], [36.198, 103.748], [36.135, 103.748], [36.135, 103.655]]),
    // 东北青白石以北山岭
    poly([[36.198, 103.915], [36.198, 104.048], [36.110, 104.048], [36.110, 103.925]]),
  ];

  // 背景交通（corridors 机制）：2015 年开通的中川城际铁路（城关兰州站—兰州西站—西固—福利区—中川机场方向）
  const BG_LINES = [
    { id: 'lz_r_zhongchuan', kind: 'rail', name: '中川城际（兰州—中川机场方向）', color: '#1b8a5a', speed: 85, head: [[2015.7, 35], [2019, 25]], y0: [2015, 9],
      stops: [rail('兰州', 36.0342, 103.8485), rail('兰州西', 36.0676, 103.7492), rail('陈官营', 36.0873, 103.6579), rail('福利区', 36.0959, 103.6275), rail('西固', 36.1039, 103.6037)] },
  ];

  // 河谷组团走廊倍数：东西主轴联系紧密，跨黄河受桥梁数量制约随年代逐步改善
  const SOUTH = ['chengguan_c', 'chengguan_e', 'yantan', 'qilihe', 'matan', 'xigu_old', 'xigu_new', 'heping'];
  const NORTH = ['anning', 'anning_w', 'yanchang', 'qingbaishi'];
  const valleyCorridors = function (ew, cross) {
    const out = [
      { a: 'qilihe', b: 'chengguan_c', f: ew },
      { a: 'chengguan_e', b: 'chengguan_c', f: ew },
      { a: 'yantan', b: 'chengguan_c', f: ew },
      { a: 'xigu_old', b: 'qilihe', f: 1.15 },
    ];
    if (cross !== 1) for (const a of NORTH) for (const b of SOUTH) out.push({ a: a, b: b, f: cross });
    return out;
  };

  const data = {
    traits: [
      { use: 'mountain', star: true, icon: 'mountain', label: '两山夹一河',
        text: '南有皋兰山、北有白塔山与九州台，黄河在两山间切出一条四十公里长的狭长河谷；主城东西细长，客流高度集中在少数东西干道上',
        why: '兰州是中国唯一黄河穿城而过的省会城市，主城四区沿黄河河谷东西延展近 40 km，南北最窄处不足 3 km，受南北两山制约，长期呈现显著的单走廊潮汐拥堵特征。' },
      { use: 'crossing', star: true, icon: 'bridge', label: '黄河穿城与跨河桥隧',
        text: '黄河把城关、七里河、西固与北岸的安宁、盐场、青白石隔开：大桥按真实年份相继通车，地铁下穿黄河卵石河床造价更高',
        why: '2000 年兰州主城跨黄河仅靠城关黄河大桥、七里河黄河桥、中山桥等少数通道；此后小西湖大桥（2003 年）、银滩大桥（2001 年）、雁滩黄河大桥（2003 年）、深安黄河大桥（2014 年）与雁白黄河大桥（2016 年）陆续建成；兰州地铁 1 号线成为中国首条下穿黄河的地铁线路。' },
      { use: 'cluster', level: 'mid', star: true, icon: 'factory', label: '带状组团与产城分工',
        text: '城关商政、七里河交通商贸、安宁大学城、西固石化与东川国际陆港沿河谷一字排开；高新科技、国际陆港与榆中和平园区按年代兴起',
        towns: [
          { region: 'yantan', y: 2005, m: 6, ind: '高新科技与商贸', title: '雁滩高新区与商贸城兴起', desc: '城关东北部的雁滩从农田与果园变为高新技术园区与大型居住商贸区，通勤与商业人流向东北汇聚。' },
          { region: 'heping', y: 2010, m: 9, ind: '高校与东扩服务', title: '榆中和平高校与东扩片区', desc: '东岗以东的榆中和平镇聚集多所高校与商贸物流园，成为主城向东疏解的重要节点。' },
          { region: 'xigu_new', y: 2016, m: 6, ind: '国际陆港物流', title: '兰州国际陆港建成运营', desc: '西固东川一带的兰州国际陆港开行中欧与中亚国际班列，仓储与物流岗位快速增加。' },
        ],
        why: '兰州主城组团职能高度分化：城关为行政商业核心，七里河为铁路与商贸枢纽，安宁集中西北师大、兰州交大等高校，西固为石化重工业基地，2016 年兰州国际陆港建成并融入丝绸之路经济带物流通道。' },
      { use: 'transition', level: 'mid', label: '西固老工业区更新', region: 'xigu_old',
        close: { y: 2008, m: 6, title: '老工业区环保升级与搬迁', desc: '西固石化与重工业区启动环保改造和部分老厂区搬迁，传统重工岗位有所调整，城市空气质量逐步改善。' },
        renew: { y: 2014, m: 5, title: '西固产城融合改造', desc: '西固老城与福利区一带加快居住与商业配套更新，与主城之间的东西向通勤需求持续攀升。' },
        replan: [{ year: 2014, region: 'xigu_old', plan: 'mix' }],
        why: '西固是「一五」时期建成的国家重要石化与能源基地；2000 年代末起兰州强力推进蓝天工程与出城入园改造，西固逐步向现代石化与宜居组团转型。' },
      { use: 'newDistrict', icon: 'building', label: '三滩新城与东扩', text: '马滩、崔家大滩、迎门滩、青白石与榆中和平按年代开放开发，城市在有限河谷内向西、向北、向东多点突围',
        why: '2010 年代起七里河马滩与崔家大滩（兰州奥体中心所在）、安宁迎门滩及城关青白石成为主城新增建设空间，榆中和平与定远承担东扩职能。' },
      { use: 'foresight', level: 'mid', icon: 'flag', label: '兰州西站提前布局', text: '兰新高铁与兰州西站启用前通车到西站—马滩一带，能获得开发出资并带动西站商圈崛起',
        id: 'lz-west', pos: stAt('兰州西', 36.0676, 103.7492), ym: [2014, 12], before: 2012, r: 6, region: 'qilihe', title: '兰州西站高铁枢纽启用',
        hit: '兰新高铁通车、兰州西站新站房启用，早已建成的{st}站让高铁旅客一下车就能无缝换乘地铁。', miss: '兰州西站高铁枢纽启用，西站周边的轨道接驳还没有跟上，站前公交压力陡增。',
        why: '2014 年 12 月 26 日兰新高铁开通运营，兰州西站新枢纽同步投用，成为西北地区最重要的高铁客运枢纽之一。' },
      { use: 'foresight', level: 'light', label: '三滩与奥体中心提前布局', id: 'lz-aoti', pos: stAt('奥体中心', 36.0904, 103.6746), ym: [2022, 6], before: 2019, r: 6, region: 'matan', title: '兰州奥体中心投入使用',
        hit: '兰州奥体中心在崔家大滩正式投用，早已通车的{st}站让三滩新城与主城连成一体。', miss: '兰州奥体中心投入使用，三滩片区仍缺少快捷的轨道交通。',
        why: '2022 年兰州奥体中心在七里河区崔家大滩建成投用，成为西北重要的综合体育演艺地标，带动三滩片区开发。' },
      { use: 'investWindow', level: 'mid', label: '西部大开发', on: { y: 2000, m: 1, title: '西部大开发启动', desc: '国家启动西部大开发战略，兰州作为西北铁路与公路枢纽，桥梁、干道与城市基础设施投资大幅增加。' }, years: 10,
        why: '2000 年国家全面实施西部大开发战略，兰州成为西部重要交通枢纽与中心城市，城市建设明显提速。' },
      { use: 'investWindow', level: 'light', label: '丝绸之路经济带与兰州新区', on: { y: 2013, m: 9, title: '丝绸之路经济带倡议', desc: '兰州新区获批后又迎来丝绸之路经济带建设机遇，高铁、城际铁路与轨道交通建设全面提速。' }, years: 8,
        why: '2012 年 8 月兰州新区获批为第五个国家级新区，2013 年 9 月「丝绸之路经济带」倡议提出，兰州高铁枢纽与地铁建设集中推进。' },
      { use: 'corridors', icon: 'train', label: '中川城际铁路', text: '2015 年中川城际通车，串起兰州站、兰州西站、陈官营、福利区并向北直通中川国际机场，与沿线地铁竞争西固与机场方向客流',
        why: '兰中城际铁路于 2015 年 9 月 30 日开通运营，承担主城区至兰州新区及中川国际机场的快速铁路客运。' },
      { use: 'portal', label: '中川国际机场（北缘接驳）', why: '兰州中川国际机场位于市区西北方向约 35 km 外的图外区域（秦王川盆地），2015 年 T2 航站楼、2025 年 T3 航站楼相继投用。' },
      { use: 'tourism', icon: 'camera', label: '黄河风情线与丝路旅游', text: '中山桥、白塔山、水车博览园、甘肃省博物馆与兰州老街吸引全国游客，夏秋季节为西北旅游旺季',
        why: '兰州地处青甘大环线与丝绸之路节点，中山桥、白塔山、甘肃省博物馆（铜奔马）与百里黄河风情线是核心旅游名片，每年 6—10 月游客量明显高于冬季。' },
      { use: 'scenic', label: '南北两山生态屏障', why: '皋兰山（兰山）、白塔山、九州台与徐家山构成兰州南北两山绿化生态屏障，山脊地带不能开发。' },
      { use: 'finance', flavor: 'cn' },
    ],
    city: '兰州', festivals: ['spring', 'lantern', 'midautumn', 'guoqing'],
    riverName: '黄河', hsrYear: 2014,
    stages: [[2006, '河谷老城与西部大开发'], [2012, '跨河拓展与大学城'], [2018, '高铁枢纽与蓝天转型'], [2023, '地铁穿黄与三滩崛起']], stageLast: '强省会与东扩南拓',
    eras: [
      { id: 'lz-e1', from: 2000, name: '河谷老城与西部大开发', tag: '史实',
        summary: '史实：2000 年西部大开发启动，兰州尚无地铁；城关区西关什字、东方红广场与七里河西站什字是全城人流核心，南北两山夹持下东西向主要依靠西津路—庆阳路—东岗路一线，跨黄河桥梁有限。估算：东西主轴联系紧密，跨黄河通勤受桥位制约约为同等距离的八成；新增住宅向雁滩、安宁与七里河扩展。',
        grow: { pop: { chengguan_c: 0.7, yantan: 1.5, anning: 1.4, qilihe: 1.3, chengguan_e: 1.2, xigu_old: 0.9 },
          jobs: { chengguan_c: 1.2, yantan: 1.6, qilihe: 1.3, anning: 1.3, xigu_old: 0.95 } },
        demand: { decayHW: 0.96 }, corridors: valleyCorridors(1.22, 0.8),
        goals: [{ id: 'lz-g1', type: 'connect', months: 48, reward: 26000, title: '城关核心东西线', desc: '西关什字、东方红广场到兰州大学一带汇集了商圈、机关与高校，庆阳路和东岗西路早晚高峰公交排成长龙。连接西关、东方红广场与兰州大学。', anchors: [sa('西关'), sa('东方红广场'), sa('兰州大学')].filter(Boolean) }] },
      { id: 'lz-e2', from: 2006, name: '跨河拓展与大学城', tag: '史实',
        summary: '史实：银滩大桥、小西湖大桥与雁滩大桥投用后，黄河两岸通行改善；安宁高校园区迅速壮大，雁滩高新区与商贸城成形，西固启动老工业区环保升级，2010 年前后榆中和平开始承接高校与人口东扩。估算：跨黄河出行比例提升至八成八，安宁与雁滩人口岗位快速增长。',
        grow: { pop: { yantan: 1.8, anning: 1.8, qilihe: 1.4, chengguan_e: 1.3, heping: 1.6, yanchang: 1.3, chengguan_c: 0.6 },
          jobs: { yantan: 2.0, anning: 1.6, qilihe: 1.5, chengguan_c: 1.05, xigu_old: 0.75, heping: 1.4 } },
        relocate: { pop: { chengguan_c: 0.0003 } },
        demand: { decayHW: 1.0 }, corridors: valleyCorridors(1.18, 0.88),
        goals: [{ id: 'lz-g2', type: 'connect', months: 48, reward: 28000, title: '西站到城关', desc: '七里河西站什字与小西湖一带商贸旺盛，西津路是连接七里河与城关的咽喉要道。连接西站什字、小西湖与文化宫。', anchors: [sa('西站什字'), sa('小西湖'), sa('文化宫')].filter(Boolean) }] },
      { id: 'lz-e3', from: 2012, name: '高铁枢纽与蓝天转型', tag: '史实',
        summary: '史实：2012 年兰州新区获批，2014 年兰新高铁通车、兰州西站新枢纽启用，深安大桥通车；2015 年中川城际铁路通车，2016 年雁白大桥建成、兰州国际陆港运营；大气污染治理见效，「兰州蓝」成为城市名片。估算：兰州西站与七里河—马滩成为新的流量引擎，西固向产城融合转型。',
        grow: { pop: { matan: 2.2, anning: 1.7, yantan: 1.5, qingbaishi: 1.8, heping: 1.7, xigu_new: 1.4, chengguan_c: 0.65 },
          jobs: { qilihe: 1.9, yantan: 1.7, matan: 1.8, xigu_new: 1.7, anning: 1.5, chengguan_c: 1.0 } },
        relocate: { pop: { chengguan_c: 0.0003 } },
        demand: { decayHW: 1.05, lz: 1.05, hub: 1.05 }, corridors: valleyCorridors(1.14, 0.94),
        goals: [{ id: 'lz-g3', type: 'connect', months: 48, reward: 32000, title: '安宁大学城过河', desc: '安宁的十多万高校师生和居民进城主要挤在七里河黄河桥和银滩大桥上。连接兰州西站北广场、马滩与十里店。', anchors: [sa('兰州西站北广场'), sa('马滩'), sa('十里店')].filter(Boolean) }] },
      { id: 'lz-e4', from: 2018, name: '地铁穿黄与三滩崛起', tag: '史实',
        summary: '史实：2019 年 6 月兰州地铁 1 号线通车（史实背景，中国首条下穿黄河的地铁），兰州中心开业成为城市级商圈；2020—2022 年经历疫情冲击；2022 年兰州奥体中心在崔家大滩投用，兰州老街吸引大批游客。估算：跨黄河基本消除阻隔，三滩片区与青白石继续加密。',
        grow: { pop: { matan: 2.0, qingbaishi: 1.7, anning_w: 1.6, heping: 1.6, yantan: 1.3, chengguan_c: 0.7 },
          jobs: { qilihe: 1.7, matan: 2.0, yantan: 1.5, anning: 1.4, xigu_new: 1.4, chengguan_c: 0.95 } },
        demand: { decayHW: 1.08, lz: 1.08, hub: 1.05 }, corridors: valleyCorridors(1.1, 0.98),
        goals: [{ id: 'lz-g4', type: 'connect', months: 48, reward: 34000, title: '三滩与奥体新城', desc: '崔家大滩与马滩建起了奥体中心和成片新住宅，需要快捷轨道接入主城干网。连接陈官营、奥体中心与兰州城市学院（省科技馆）。', anchors: [sa('陈官营'), sa('奥体中心'), sa('兰州城市学院（省科技馆）')].filter(Boolean) }] },
      { id: 'lz-e5', from: 2023, name: '强省会与东扩南拓', tag: '史实',
        summary: '史实：2023 年 6 月地铁 2 号线一期通车（史实背景），衔接东方红广场、兰州火车站与雁白大桥；2025 年中川国际机场 T3 航站楼投用，榆中和平与定远加快融入主城都市圈。估算：人口增速趋缓，岗位在城关、七里河西站、雁滩与三滩之间形成多点串联。',
        grow: { pop: { matan: 1.6, heping: 1.6, qingbaishi: 1.5, anning_w: 1.4, chengguan_c: 0.75 },
          jobs: { matan: 1.7, yantan: 1.4, qilihe: 1.4, heping: 1.5, chengguan_c: 0.95 } },
        demand: { decayHW: 1.08, lz: 1.1, hub: 1.08 }, corridors: valleyCorridors(1.08, 1.0) },
      { id: 'lz-e6', from: 2027, name: '模拟未来', tag: '模拟',
        summary: '模拟：此后的发展按模型推演，不代表真实历史。估算：河谷各组团继续提质加密，东扩与三滩片区稳步成长。',
        grow: { pop: { matan: 1.4, heping: 1.4, qingbaishi: 1.3 }, jobs: { matan: 1.4, yantan: 1.3, heping: 1.3 } },
        demand: { lz: 1.1 }, corridors: valleyCorridors(1.06, 1.0) },
    ],
    briefing: {
      lead: '2000 年的兰州约有 215 万人沿黄河河谷东西排开，城里还没有地铁。南有皋兰山、北有白塔山与九州台，狭长的河谷把城关、七里河、安宁与西固串成一条长带。全城东西交通几乎都压在西津路、庆阳路与滨河路上，跨黄河只靠几座老桥。你要在这条四十公里长的河谷里打通东西大动脉、穿越黄河卵石河床，并衔接高铁兰州西站、安宁大学城与北缘的中川国际机场。',
      modes: [
        ['metro', '地铁', '尚无轨道交通。真实的 1 号线 2019 年通车、2 号线一期 2023 年通车；本局由你规划，真实线路不会自动出现。'],
        ['bus', '公交与干道', '东西向干道少而集中，早晚高峰西关什字、西站什字与小西湖一带常年拥堵。'],
        ['train', '铁路与中川城际', '陇海、兰新、包兰铁路在兰州交汇；2014 年兰新高铁与兰州西站启用，2015 年中川城际铁路开通并分担西固与机场方向客流。'],
        ['plane', '中川国际机场', '位于地图西北缘图外约 35 km，接通北缘接驳口即可承接往返机场的航空客流。'],
      ],
    },
    linkRoadYears: true,
    regions: [
      // 南北两山生态禁建区与公园风景区（优先于行政区划）
      { id: 'xujiashan', name: '徐家山国家森林公园', geo: { park: '徐家山国家森林公园' }, scenic: true, relief: 380, open: null, note: '城关北侧黄土山体森林公园（史实）：地面不能开发' },
      { id: 'lanshan', name: '皋兰山（南山屏障）', poly: NANSHAN, scenic: true, relief: 610, open: null, note: '主城南侧的皋兰山与兰山山脊，高差约 600 m（史实）：地面不能开发' },
      { id: 'beishan', name: '白塔山与九州台（北山屏障）', poly: BEISHAN, scenic: true, relief: 540, open: null, note: '黄河北岸的白塔山、九州台与北山黄土梁峁（史实）：地面不能开发' },
      { id: 'yintan_wet', name: '银滩湿地公园', geo: { park: '银滩湿地公园' }, park: true, open: 2000, note: '黄河沿岸湿地公园' },
      // 城关区（核心、城东、雁滩、黄河北岸盐场与青白石）
      { id: 'chengguan_c', name: '城关老城（西关·广场）', streets: ['张掖路街道', '酒泉路街道', '临夏路街道', '广武门街道', '白银路街道', '皋兰路街道', '东岗西路街道', '渭源路街道', '五泉街道', '火车站街道', '团结新村街道', '铁路西村街道', '铁路东村街道'], open: 2000, plan: 'cbd', note: '西关什字、东方红广场、兰州大学与兰州站所在的老城核心（史实）' },
      { id: 'chengguan_e', name: '东岗与拱星墩', streets: ['拱星墩街道', '焦家湾街道', '东岗街道', '嘉峪关路街道'], open: 2000, plan: 'resind', note: '城关东部的传统居住、工业与东出口通道（史实）' },
      { id: 'yantan', name: '雁滩与高新区', streets: ['雁南街道', '雁北街道', '雁园街道', '高新区街道'], open: 2000, plan: 'newtown', note: '黄河岸边的雁滩片区与兰州高新区，2000 年代起快速开发（史实）' },
      { id: 'yanchang', name: '盐场与靖远路', streets: ['盐场路街道', '靖远路街道', '草场街街道', '伏龙坪街道'], open: 2000, plan: 'res', note: '黄河北岸白塔山脚与盐场堡、九州片区（史实）' },
      { id: 'qingbaishi', name: '青白石新城', streets: ['青白石街道'], open: 2012, plan: 'newtown', note: '城关东北部黄河北岸的新城区，雁白黄河大桥通车后加快开发（史实）' },
      // 七里河区（西站核心与马滩/三滩新城）
      { id: 'qilihe', name: '七里河（西站·小西湖）', streets: ['西湖街道', '西园街道', '建兰路街道', '敦煌路街道', '西站街道', '土门墩街道', '龚家湾街道', '晏家坪街道'], open: 2000, plan: 'mix', note: '西站什字、兰州西站、甘肃省博物馆与兰州理工大学所在（史实）' },
      { id: 'matan', name: '马滩与崔家大滩', streets: ['秀川街道', '彭家坪镇'], open: 2008, plan: 'newtown', note: '七里河西部的马滩、崔家大滩与彭家坪，兰州老街与奥体中心所在（史实）' },
      // 安宁区（大学城与西部片区）
      { id: 'anning', name: '安宁大学城', streets: ['培黎街道', '十里店街道', '银滩路街道', '孔家崖街道', '安宁西路街道', '刘家堡街道'], open: 2000, plan: 'campus', note: '黄河北岸的科教区，汇集西北师大、兰州交大、甘肃农大等高校（史实）' },
      { id: 'anning_w', name: '沙井驿与忠和', streets: ['安宁堡街道', '沙井驿街道', '忠和镇'], open: 2008, plan: 'res', note: '安宁西部与通往中川机场的北出口走廊（史实）' },
      // 西固区（老石化城与东川国际陆港）
      { id: 'xigu_old', name: '西固城与福利区', streets: ['西固城街道', '福利路街道', '先锋路街道', '临洮街街道', '四季青街道', '陈坪街道', '西柳沟街道'], open: 2000, plan: 'ind', note: '「一五」时期建成的兰化石化工业城与西固居住区（史实）' },
      { id: 'xigu_new', name: '东川与国际陆港', streets: ['东川镇', '河口镇', '柳泉镇'], open: 2012, plan: 'ind', note: '西固西部的东川与兰州国际陆港，中欧班列集结节点（史实）' },
      // 榆中东扩
      { id: 'heping', name: '榆中和平与定远', streets: ['和平镇', '定远镇', '连搭镇', '金崖镇'], open: 2006, plan: 'newtown', note: '东岗以东的榆中和平与定远片区，高校园区与城市东扩承接地（史实）' },
      // 行政区兜底
      { id: 'qilihe_r', name: '七里河南部', district: ['七里河区'], open: 2008, plan: 'res' },
      { id: 'anning_r', name: '安宁周边', district: ['安宁区'], open: 2008, plan: 'res' },
      { id: 'xigu_r', name: '西固周边', district: ['西固区'], open: 2010, plan: 'res' },
      { id: 'yuzhong_r', name: '榆中与皋兰近郊', district: ['榆中县', '皋兰县'], open: 2012, plan: 'res' },
    ],
    defaultRegion: { id: 'outer', name: '河谷外围山地与郊县', open: 2014, plan: 'res', sim: true },
    plans: CM.DATA.plans,
    // 2000 年人口与就业中心（估算，人/km²；沿黄河河谷精准排布，避开山体）
    centers: [
      atSt('东方红广场', 36.0536, 103.8395, { pop: 36000, jobs: 72000, r: 1.1 }),
      atSt('西关', 36.0599, 103.8141, { pop: 38000, jobs: 64000, r: 1.0 }),
      atSt('南关什字', 36.0546, 103.8229, { pop: 34000, jobs: 48000, r: 0.9 }),
      atSt('兰州火车站', 36.0362, 103.8508, { pop: 28000, jobs: 32000, r: 1.0 }),
      atSt('兰州大学', 36.0505, 103.8545, { pop: 30000, jobs: 34000, r: 1.0 }),
      atSt('五里铺', 36.0470, 103.8691, { pop: 28000, jobs: 26000, r: 1.1 }),
      atSt('拱星墩', 36.0395, 103.8936, { pop: 22000, jobs: 18000, r: 1.1 }),
      atSt('东岗', 36.0408, 103.9156, { pop: 16000, jobs: 14000, r: 1.1 }),
      atSt('雁白大桥', 36.0692, 103.8822, { pop: 20000, jobs: 18000, r: 1.3 }),
      atSt('西站什字', 36.0687, 103.7672, { pop: 32000, jobs: 42000, r: 1.2 }),
      atSt('小西湖', 36.0642, 103.7922, { pop: 28000, jobs: 26000, r: 1.0 }),
      atSt('兰州西站北广场', 36.0706, 103.7500, { pop: 20000, jobs: 26000, r: 1.2 }),
      atSt('马滩', 36.0832, 103.7248, { pop: 10000, jobs: 8000, r: 1.1 }),
      atSt('十里店', 36.0970, 103.7478, { pop: 22000, jobs: 24000, r: 1.3 }),
      atSt('兰州海关', 36.0947, 103.7070, { pop: 18000, jobs: 16000, r: 1.3 }),
      atSt('陈官营', 36.0873, 103.6600, { pop: 14000, jobs: 16000, r: 1.2 }),
      atSt('西固城', 36.1082, 103.5956, { pop: 22000, jobs: 34000, r: 1.5 }),
      atSt('福利区', 36.0959, 103.6275, { pop: 20000, jobs: 26000, r: 1.2 }),
      at(36.0740, 103.8350, { pop: 16000, jobs: 10000, r: 1.0 }),     // 盐场堡与庙滩子
      at(36.0085, 103.9780, { pop: 8000, jobs: 6000, r: 1.2 }),       // 榆中和平
    ],
    rural: { pop: 120, jobs: 25 },
    roadYears: {
      '连霍高速': 2002, '京藏高速': 2004, '青兰高速': 2009, '兰海高速': 2014,
      '兰州北环路': 2016, '南环东路': 2016, '南环西路': 2016, '深安南路': 2014,
    },
    bridgeYears: {
      '银滩大桥': 2001.8, '小西湖大桥': 2003.6, '雁滩黄河大桥': 2003.9,
      '金雁黄河大侨': 2003.9, '深安黄河大桥': 2014.8, '雁白黄河大桥': 2016.9, '西沙大桥': 2006.5,
    },
    bridgeDefaultYear: 2000, tunnelDefaultYear: 2010,
    railYears: {
      '兰新客专线': 2014.99, '中川线': 2015.75, '兰中联络线': 2015.75, '兰中联络2线': 2015.75,
      '徐兰高速线': 2017.52, '兰渝线': 2017.74, '兰州西动车走行1线': 2014.99, '兰州西动车走行2线': 2014.99,
      '兰州北环线': 2012.9,
    },
    simRoads: [],
    landmarks: [
      Object.assign(at(36.0630, 103.8170), { id: 'lz_zsq', name: '中山桥（黄河铁桥）', w: 230, d: 18, rot: 85, year: 1909, kind: 'traditional', h: 16, shore: true }),
      Object.assign(at(36.0680, 103.8180), { id: 'lz_baita', name: '白塔山白塔', w: 22, d: 22, year: 1450, kind: 'tower', h: 28 }),
      Object.assign(at(36.0558, 103.8380), { id: 'lz_dfh', name: '东方红广场', w: 260, d: 140, year: 1958, kind: 'hall', h: 24 }),
      Object.assign(at(36.0682, 103.7705), { id: 'lz_gmus', name: '甘肃省博物馆', w: 140, d: 90, year: 1956, kind: 'museum', h: 28 }),
      Object.assign(at(36.0685, 103.7652), { id: 'lz_center', name: '兰州中心', w: 220, d: 130, year: 2019, kind: 'skyscraper', h: 229 }),
      Object.assign(at(36.0535, 103.8415), { id: 'lz_hyjm', name: '鸿运金茂大厦', w: 70, d: 70, year: 2017, kind: 'skyscraper', h: 285 }),
      Object.assign(at(36.0715, 103.8685), { id: 'lz_mcgc', name: '兰州名城广场', w: 120, d: 80, year: 2017, kind: 'skyscraper', h: 190, shore: true }),
      Object.assign(at(36.0762, 103.8548), { id: 'lz_expo', name: '甘肃国际会展中心', w: 220, d: 130, year: 2011, kind: 'hall', h: 36, shore: true }),
      Object.assign(at(36.0342, 103.8485), { id: 'lz_rail_s', name: '兰州站', w: 180, d: 70, year: 1952, kind: 'rail', h: 30 }),
      Object.assign(at(36.0676, 103.7492), { id: 'lz_rail_w', name: '兰州西站', w: 360, d: 130, year: 2014.99, kind: 'rail', h: 42 }),
      Object.assign(at(36.0904, 103.6746), { id: 'lz_aoti', name: '兰州奥体中心', w: 340, d: 240, year: 2022, kind: 'stadium', h: 52 }),
      Object.assign(at(36.0480, 103.8570), { id: 'lz_lzu', name: '兰州大学', w: 180, d: 120, year: 1909, kind: 'campus', h: 30 }),
      Object.assign(at(36.0372, 103.8228), { id: 'lz_wqs', name: '五泉山建筑群', w: 140, d: 100, year: 1372, kind: 'traditional', h: 22 }),
      Object.assign(at(36.0598, 103.8565), { id: 'lz_waterwheel', name: '水车博览园', w: 140, d: 60, year: 2005, kind: 'traditional', h: 18, shore: true }),
    ],
    facilities: [
      // 图外机场：兰州中川国际机场（北缘接驳口）
      { id: 'lz_lhw', n: '兰州中川国际机场（北缘接驳）', t: 'air', ext: ['N', 35], at: ll(36.1920, 103.6750),
        pax: [[2000, 0.25], [2005, 0.55], [2010, 1.15], [2015.2, 2.4], [2019, 4.3], [2020.2, 1.5], [2021, 3.3], [2023, 4.4], [2025.2, 5.4], [2030, 6.8], [2040, 8.0]],
        note: '位于地图西北缘外约 35 km 的秦王川盆地，2015 年 T2 航站楼、2025 年 T3 航站楼投用（史实）；客流为估算。' },
      // 火车站
      { id: 'lz_station_f', n: '兰州站', t: 'rail', lm: 'lz_rail_s',
        pax: [[2000, 3.8], [2005, 4.8], [2010, 6.2], [2014.9, 7.2], [2016, 6.0], [2019, 6.2], [2020.2, 2.2], [2023, 5.8], [2030, 6.4]],
        note: '陇海、兰新、包兰铁路交汇的老牌枢纽，兰新高铁开通后部分客流分流至兰州西站（史实）；客流为估算。' },
      { id: 'lz_west_f', n: '兰州西站', t: 'rail', lm: 'lz_rail_w',
        pax: [[2000, 0.6], [2014.8, 0.8], [2015.1, 4.5], [2017.6, 8.2], [2019, 10.5], [2020.2, 3.6], [2023, 10.8], [2030, 13.0]],
        note: '2014 年 12 月随兰新高铁启用，2017 年接入宝兰高铁与兰渝铁路，成为西北高铁核心枢纽（史实）；客流为估算。' },
      { id: 'lz_xigu_f', n: '福利区站', t: 'rail', at: stAt('福利区', 36.0959, 103.6275), y0: [2015, 9],
        pax: [[2015.8, 0.4], [2019, 0.8], [2023, 0.9], [2030, 1.2]], note: '中川城际铁路西固城区客运站（史实）；客流为估算。' },
      // 高校
      { id: 'lz_lzu_f', n: '兰州大学（城关校区）', t: 'uni', lm: 'lz_lzu', w: 0.045 },
      { id: 'lz_nwnu', n: '西北师范大学', t: 'uni', at: ll(36.0978, 103.7335), w: 0.04 },
      { id: 'lz_lzjtu', n: '兰州交通大学', t: 'uni', at: ll(36.1032, 103.7192), w: 0.04 },
      { id: 'lz_lut', n: '兰州理工大学', t: 'uni', at: stAt('兰州理工大学', 36.0598, 103.7758), w: 0.032 },
      { id: 'lz_gsau', n: '甘肃农业大学', t: 'uni', at: ll(36.0915, 103.6948), w: 0.025 },
      { id: 'lz_lzcu', n: '兰州城市学院', t: 'uni', at: stAt('兰州城市学院（省科技馆）', 36.0992, 103.6989), w: 0.02 },
      { id: 'lz_lzufe', n: '兰州财经大学（和平校区）', t: 'uni', at: ll(36.0125, 103.9720), y0: [2004, 9], w: 0.025 },
      { id: 'lz_xbmu', n: '西北民族大学', t: 'uni', at: ll(36.0408, 103.8295), w: 0.02 },
      // 医院
      { id: 'lz_lzu1h', n: '兰州大学第一医院', t: 'hosp', at: ll(36.0466, 103.8615), w: 0.035 },
      { id: 'lz_lzu2h', n: '兰州大学第二医院', t: 'hosp', at: ll(36.0622, 103.8095), w: 0.035 },
      { id: 'lz_gsph', n: '甘肃省人民医院', t: 'hosp', at: ll(36.0450, 103.8672), w: 0.03 },
      // 商圈与商务
      { id: 'lz_xiguan', n: '西关什字—张掖路步行街', t: 'shop', at: stAt('西关', 36.0599, 103.8141), w: 0.06 },
      { id: 'lz_dfh_cbd', n: '东方红广场商务区', t: 'cbd', lm: 'lz_dfh', w: 0.065 },
      { id: 'lz_center_f', n: '兰州中心商圈', t: 'shop', lm: 'lz_center', y0: [2019, 1], w: [[2019, 0.055], [2024, 0.07]] },
      { id: 'lz_wanda', n: '城关万达广场', t: 'shop', at: ll(36.0628, 103.8675), y0: [2014, 10], w: 0.038 },
      { id: 'lz_peili', n: '安宁培黎广场', t: 'shop', at: ll(36.0985, 103.7395), w: 0.03 },
      { id: 'lz_xigu_shop', n: '西固金城公园商圈', t: 'shop', at: ll(36.1030, 103.6195), w: 0.028 },
      // 旅游景点
      { id: 'lz_zsq_f', n: '中山桥与黄河风情线', t: 'scenic', lm: 'lz_zsq', tour: true, w: 0.015 },
      { id: 'lz_baita_f', n: '白塔山公园', t: 'scenic', lm: 'lz_baita', tour: true, w: 0.01 },
      { id: 'lz_gmus_f', n: '甘肃省博物馆', t: 'scenic', lm: 'lz_gmus', tour: true, w: 0.012 },
      { id: 'lz_wqs_f', n: '五泉山公园', t: 'park', lm: 'lz_wqs', tour: true, w: 0.01 },
      { id: 'lz_ww_f', n: '水车博览园', t: 'park', lm: 'lz_waterwheel', y0: [2005, 8], tour: true, w: 0.008 },
      { id: 'lz_oldst', n: '兰州老街', t: 'scenic', at: stAt('马滩', 36.0832, 103.7248), y0: [2021, 5], tour: true, w: 0.012 },
      // 会展与体育场馆
      { id: 'lz_expo_f', n: '甘肃国际会展中心', t: 'venue', lm: 'lz_expo', y0: [2011, 7], w: 0.012, note: '2011 年启用，每年 7 月承办中国兰州投资贸易洽谈会（兰洽会，史实）。' },
      { id: 'lz_aoti_f', n: '兰州奥体中心', t: 'stadium', lm: 'lz_aoti', y0: [2022, 6], w: 0.014 },
    ],
    districtLabels: [],
    // 游客量曲线（相对 2000 年）：西北游 2010 年代后快速增长，2020/2022 疫情回落，2023 强劲反弹
    tourism: [[2000, 1], [2003.3, 0.65], [2004, 1.2], [2008, 1.7], [2012, 2.3], [2015, 3.0], [2019, 4.4], [2020.2, 1.3], [2021, 2.8], [2022.8, 1.5], [2023, 4.6], [2030, 5.2], [2040, 5.6]],
    bg: { name: '城际铁路', share: [[2000, 0]], speed: [[2000, 70]], wait: [[2000, 20]], maxShare: 0.8, waitCap: 35,
      fares: { rail: [[2015, 6], [2025, 8], [2040, 10]] }, lines: BG_LINES },
    events: [
      { y: 2000, m: 1, tag: '史实', title: '2000 年的兰州', desc: '地图范围约 215 万人（估算）。南北两山夹持着黄河河谷，城里还没有地铁，西关什字到西站什字的公交在早晚高峰寸步难行。' },
      { y: 2001, m: 10, tag: '史实', title: '银滩大桥通车', desc: '横跨黄河的银滩大桥通车，安宁大学城与七里河西部之间终于有了直连通道。' },
      { y: 2003, m: 11, tag: '史实', title: '小西湖大桥与雁滩大桥通车', desc: '小西湖立交桥与雁滩黄河大桥相继通车，缓解了城关与北岸、七里河之间的跨河瓶颈。' },
      { y: 2008, m: 5, tag: '史实', title: '汶川地震波及兰州', desc: '5 月 12 日汶川特大地震使兰州震感强烈，市民短暂在广场避险，随后各项生产生活迅速恢复。', fx: { demand: { hw: 0.9, sh: 0.85, lz: 0.75, months: 1 } } },
      { y: 2011, m: 7, tag: '史实', title: '甘肃国际会展中心启用', desc: '黄河北岸的甘肃国际会展中心在第十七届兰洽会期间启用，成为展示西北开放合作的窗口。' },
      { y: 2012, m: 8, tag: '史实', title: '兰州新区获批国家级新区', desc: '国务院批复设立西北首个国家级新区——兰州新区，主城与北侧秦王川盆地、中川机场的联系显著加强。', fx: { grow: { region: 'anning_w', pop: 1.4, years: 8 } } },
      { y: 2014, m: 10, tag: '史实', title: '深安黄河大桥通车', desc: '深安黄河大桥通车，把西固、三滩与安宁西部直接连在一起。' },
      { y: 2014, m: 12, tag: '史实', title: '兰新高铁通车与兰州西站启用', desc: '12 月 26 日兰新高铁全线贯通，现代化兰州西站投入运营，成为丝绸之路经济带高铁大枢纽。', fx: { grow: { region: 'qilihe', jobs: 1.35, years: 8 } } },
      { y: 2015, m: 9, tag: '史实', title: '中川城际铁路通车', desc: '9 月 30 日兰州至中川国际机场城际铁路通车，经停兰州西站、陈官营与福利区，缩短了主城去机场的时间。' },
      { y: 2016, m: 11, tag: '史实', title: '雁白黄河大桥通车', desc: '雁白黄河大桥贯通，城关雁滩与青白石新区跨河直连，黄河北岸东部加快开发。', fx: { grow: { region: 'qingbaishi', pop: 1.5, years: 8 } } },
      { y: 2017, m: 7, tag: '史实', title: '宝兰高铁与兰渝铁路贯通', desc: '宝兰高铁、兰渝铁路同年贯通，兰州接入全国高铁主网，兰州西站客流跃升。' },
      { y: 2019, m: 6, tag: '史实', title: '史实背景：地铁 1 号线通车', desc: '6 月 23 日陈官营至东岗的兰州地铁 1 号线通车，下穿黄河卵石河床，成为甘肃省第一条地铁。' },
      { y: 2020, m: 2, tag: '史实', title: '新冠疫情', desc: '疫情期间商场、校园与景区关闭，旅游与通勤客流骤降。', fx: { demand: { hw: 0.6, sc: 0.4, sh: 0.6, lz: 0.35, hub: 0.3, months: 2, fade: 1 } } },
      { y: 2022, m: 6, tag: '史实', title: '兰州奥体中心投用', desc: '七里河区崔家大滩的兰州奥体中心建成投用，成为三滩片区新的文体核心。', fx: { grow: { region: 'matan', pop: 1.4, jobs: 1.4, years: 6 } } },
      { y: 2022, m: 10, tag: '史实', title: '本地疫情防控', desc: '受疫情反复影响，主城区实行阶段性静默管控，客流短暂大幅回落。', fx: { demand: { hw: 0.55, sc: 0.4, sh: 0.55, lz: 0.3, hub: 0.35, months: 1, fade: 1 } } },
      { y: 2023, m: 6, tag: '史实', title: '史实背景：地铁 2 号线一期通车', desc: '6 月 29 日东方红广场至雁白大桥的地铁 2 号线一期通车，衔接兰州火车站与雁滩片区。' },
      { y: 2025, m: 3, tag: '史实', title: '中川国际机场 T3 航站楼投用', desc: '中川国际机场三期扩建与 T3 航站楼投运，西北航空门户吞吐能力大幅跃升。' },
      { y: 2027, m: 1, tag: '模拟', title: '进入模拟发展阶段', desc: '此后人口、道路和区域变化按模拟规则推演，不代表真实历史。' },
    ],
    histTasks: [
      { id: 'lz1', appear: [2000, 1], deadline: [2010, 12], type: 'connect', reward: 42000, title: '河谷东西主轴', desc: '西津路与庆阳路承担了全城大部分东西向客流，每天早晚堵得水泄不通。修一条东西骨干线，连接西站什字、小西湖、西关、东方红广场与五里铺。', anchors: [sa('西站什字'), sa('小西湖'), sa('西关'), sa('东方红广场'), sa('五里铺')] },
      { id: 'lz2', appear: [2002, 1], deadline: [2011, 12], type: 'connect', reward: 36000, title: '城关火车站接驳', desc: '兰州站每天涌出数万名旅客，站前广场和天水路常年拥堵。连接东方红广场、邮电大楼与兰州火车站。', anchors: [sa('东方红广场'), sa('邮电大楼'), sa('兰州火车站')] },
      { id: 'lz3', appear: [2004, 1], deadline: [2014, 12], type: 'connect', reward: 45000, title: '穿黄赴安宁', desc: '安宁大学城的十多万高校师生进城全靠跨河大桥，一遇雨雪便排起长队。跨越黄河连接兰州西站北广场、马滩、兰州海关与十里店。', anchors: [sa('兰州西站北广场'), sa('马滩'), sa('兰州海关'), sa('十里店')] },
      { id: 'lz4', appear: [2006, 1], deadline: [2016, 12], type: 'connect', reward: 38000, title: '城关东延至东岗', desc: '拱星墩、焦家湾与东岗汇集了大量老住区和东郊进城客流，东岗东路天天排长龙。连接五里铺、拱星墩、焦家湾与东岗。', anchors: [sa('五里铺'), sa('拱星墩'), sa('焦家湾'), sa('东岗')] },
      { id: 'lz5', appear: [2008, 1], deadline: [2018, 12], type: 'connect', reward: 40000, title: '雁滩高新与会展', desc: '雁滩高新区与甘肃国际会展中心人气越来越旺，需要与城关中心高效衔接。连接东方红广场、均家滩与雁白大桥。', anchors: [sa('东方红广场'), sa('均家滩'), sa('雁白大桥')] },
      { id: 'lz6', appear: [2010, 1], deadline: [2020, 12], type: 'coverage', target: 0.25, reward: 46000, title: '覆盖河谷主城', desc: '步行 15 分钟可到达地铁站的人口不低于全图人口的 25%。' },
      { id: 'lz7', appear: [2012, 1], deadline: [2018, 12], type: 'connect', reward: 42000, title: '西固石化通勤走廊', desc: '西固石化基地与福利区有大批通勤职工往返七里河与城关。连接西固城、福利区、陈官营与兰州西站北广场。', anchors: [sa('西固城'), sa('福利区'), sa('陈官营'), sa('兰州西站北广场')] },
      { id: 'lz8', appear: [2014, 1], deadline: [2022, 12], type: 'connect', reward: 44000, title: '兰新高铁与西站商圈', desc: '兰州西站高铁枢纽启用后，客流迅速攀升。把兰州西站北广场、七里河、兰州理工大学与文化宫连进线网。', anchors: [sa('兰州西站北广场'), sa('七里河'), sa('兰州理工大学'), sa('文化宫')] },
      { id: 'lz9', appear: [2018, 1], deadline: [2024, 12], type: 'connect', reward: 42000, title: '三滩与奥体中心', desc: '崔家大滩建起兰州奥体中心，周边住区与大学城往来频繁。连接陈官营、奥体中心与兰州城市学院（省科技馆）。', anchors: [sa('陈官营'), sa('奥体中心'), sa('兰州城市学院（省科技馆）')] },
      { id: 'lz10', appear: [2015, 1], deadline: [2025, 12], type: 'connect', reward: 45000, title: '东扩榆中和平', desc: '东岗以东的和平镇汇集了多所高校和新住区，每天早晚大批人经东岗进城。连接东岗与榆中和平。', anchors: [sa('东岗'), anchor('榆中和平', 36.0110, 103.9720, 4)] },
    ].map(function (t) { if (t.anchors) t.anchors = t.anchors.filter(Boolean); return t; }),
    dynTasks: [
      { id: 'lzd1', from: [2004, 1], to: [2018, 12], type: 'connect', months: 36, reward: 28000, title: '南关与双城门商圈', desc: '南关什字、双城门与省政府一带机关和商铺林立，地面公交经常滞留。连接西关、双城门与南关什字。', anchors: [sa('西关'), sa('双城门'), sa('南关什字')] },
      { id: 'lzd2', from: [2008, 1], to: [2022, 12], type: 'connect', months: 36, reward: 30000, title: '七里河纵贯线', desc: '土门墩、火星街与黄河市场一带居民密布，进出西站全靠地面公交。连接土门墩、火星街与黄河市场。', anchors: [sa('土门墩'), sa('火星街'), sa('黄河市场')] },
      { id: 'lzd3', from: [2014, 1], to: [2025, 12], type: 'connect', months: 36, reward: 32000, title: '黄河北岸青白石', desc: '雁白大桥通车后青白石片区高楼林立，过河进城需求迅速增长。连接雁白大桥与青白石。', anchors: [sa('雁白大桥'), anchor('青白石', 36.0820, 103.8960, 4)] },
    ].map(function (t) { t.anchors = t.anchors.filter(Boolean); return t; }),
    taskNote: '历史主题任务参考兰州 2000 年起的发展需求（河谷东西主轴、兰州站与兰州西站接驳、穿黄赴安宁大学城、雁滩高新、西固通勤、三滩奥体与榆中东扩），不要求照搬真实线位；任务年份为大致的需求出现时间。',
    scenarios: [
      { id: 'lz-sc1', theme: '兰州：穿黄工程', title: '跨过黄河', type: 'budgetConnect', from: [2005, 1], to: [2024, 12], months: 60, rewardMonths: 3, budgetX: 1.65,
        anchors: [['兰州西站北广场', 3], ['十里店', 3]],
        desc: '黄河宽阔且河床深覆卵石，穿黄或跨河大桥都很昂贵。用有限的预算把七里河西站与黄河北岸的安宁大学城连进同一条线。',
        tips: ['合理选择河道较窄、两岸引线顺直的穿黄断面', '穿黄段走地下或跨河高架各有成本权衡', '安宁一端可兼顾十里店与高校群客流'] },
      { id: 'lz-sc2', theme: '兰州：城关老城', title: '河谷之心', type: 'regionCov', from: [2004, 1], to: [2026, 12], months: 72, rewardMonths: 3,
        regions: ['chengguan_c'], areaName: '城关老城（西关·广场）', target: 0.55,
        desc: '城关老城夹在黄河与皋兰山之间，街道紧凑、商政密集。让城关老城至少 55% 的居民步行即可到达地铁站。',
        tips: ['东西主线串起西关、东方红广场与兰州大学', '南北支线或换乘线补齐兰州火车站与南关什字', '靠山与滨河边注意留足站位空间'] },
    ],
    dataNote: [
      ['真实地理', 'hist', '黄河与河渠、道路与快速路、桥梁、铁路、公园、区县与街道边界及地名来自 OpenStreetMap（© OpenStreetMap 贡献者，ODbL 1.0；Overpass 按范围下载），为现代数据，按 250 m 网格投影；中川国际机场在西北图外。'],
      ['史实参考', 'hist', '跨黄河大桥、兰新高铁、宝兰高铁、中川城际、兰州西站、兰州新区、奥体中心与地铁开通年份（仅作史实背景）。'],
      ['估算', 'est', '2000 年人口与就业分布、人口增长曲线、中川机场与火车站客流、造价、拨款、票价、运营费用与地图范围 GDP。'],
      ['模拟', 'sim', '2026 年之后的发展、居民出行选择、道路拥堵、客流与财政结果。真实的兰州地铁不会自动出现。'],
      ['', '', '本图为非商业社区扩展地图，模拟结果不得作为真实兰州交通规划预测。'],
    ],
    lineColorsNice: ['#0072ce', '#e4002b', '#00a651', '#f39800', '#7a4b9c', '#00a6d6', '#b5a280', '#e4007f', '#9b5b2f', '#2a66c2'],
  };

  data.places = (G.places || []).map(function (p) { return [p[0], p[1], p[2], p[3]]; });
  for (const lm of data.landmarks) lm.real = true;

  (CM.MAP_LIST = CM.MAP_LIST || []).push({
    id: 'lz', name: '兰州', title: '兰州 · 2000', sub: '真实地理 · 2000 年起 · 人民币 · 社区扩展',
    desc: '从 2000 年尚无地铁的兰州开始：南有皋兰山、北有白塔山与九州台，黄河自西向东切出四十公里长的狭长河谷。城关、七里河、安宁、西固一字排开，单走廊拥堵与跨黄河工程将反复考验你的规划；还要迎接兰新高铁兰州西站、中川城际与三滩新城。',
    facts: [['范围', '45 km × 28 km'], ['起始', '2000 年'], ['人口', '约 215 万'], ['货币', '人民币（元）'], ['模式', '经营挑战 / 自由建造']],
    modes: ['challenge', 'free'], kind: 'real', mapVersion: 1,
    region: '中国内地', tagline: '两山夹一河，四十公里黄河谷地', difficulty: 3, tags: ['无地铁开局', '带状河谷', '穿黄工程', '社区扩展'],
    intro: '2000 年的兰州还没有地铁。黄河自西向东穿城而过，南侧皋兰山与北侧白塔山、九州台把主城夹在一条东西延展近四十公里、南北最窄不足三公里的狭长谷地里。西固的石化工厂、安宁的大学城、七里河的铁路商贸与城关的行政商业一字排开，全城东西向出行高度集中在西津路与庆阳路一线。你要先在河谷中段画下第一条东西干线，再穿黄连起安宁大学城与雁滩高新区，迎接 2014 年兰州西站高铁枢纽与 2015 年中川城际，并把线路延伸至西固、三滩奥体与榆中和平。',
    features: [
      ['mountain', '两山夹一河', '南北两山夹持四十公里狭长河谷，东西向干道少而集中，单走廊客流高度汇聚'],
      ['bridge', '黄河穿城与穿黄工程', '黄河把主城分为南北两岸，跨河桥隧按真实年份通车，穿黄地铁段造价更高'],
      ['factory', '带状组团与产城分工', '城关、七里河、安宁大学城、西固石化与榆中东扩各具职能，长距离跨区通勤突出'],
      ['plane', '中川机场北缘接驳', '北缘接驳图外中川国际机场，2015 年中川城际通车后分担沿线快速出行'],
    ],
    highlights: [[2000, '西部大开发启动'], [2003, '小西湖与雁滩大桥通车'], [2012, '兰州新区获批'], [2014, '兰新高铁与兰州西站启用'], [2015, '中川城际铁路通车'], [2019, '地铁 1 号线穿黄通车（史实背景）'], [2022, '兰州奥体中心投用']],
    geo: G, data: data,
    econ: { devOffset: -8, money: 1 },
    cfg: {
      W: 180, H: 112, ZONE: 4, START: { y: 2000, m: 1, d: 1, minute: 360 },
      growth: Object.assign({}, CM.CFG.growth, {
        popCurve: [[2000, 2.15e6], [2005, 2.45e6], [2010, 2.75e6], [2015, 3.12e6], [2020, 3.45e6], [2023, 3.60e6], [2030, 3.85e6], [2050, 4.10e6], [2300, 4.20e6]],
        histEnd: 2026,
        jobsRatio: [[2000, 0.49], [2005, 0.50], [2010, 0.52], [2015, 0.53], [2020, 0.54], [2040, 0.55]],
      }),
      money: { code: 'CNY', unit: '元', wan: '万元', yi: '亿元', sym: '¥' },
      econBase: 2000,
      // 造价（万元，2000 年价格；估算）：湿陷性黄土与砂卵石地层地下施工难，下穿黄河河床附加造价高
      cost: Object.assign({}, CM.CFG.cost, {
        trackPerKm: { underground: 26000, surface: 5500, elevated: 11000 },
        riverPerKm: { underground: 55000, surface: 22000, elevated: 26000 },
        hillPerKm: 10000, protectedPerKm: 6000,
        station: { underground: { S: 13500, M: 21000, L: 33000 }, elevated: { S: 6800, M: 10500, L: 15500 }, surface: { S: 4200, M: 6800, L: 9800 } },
        demolishPerCell: 28000,
      }),
      ops: Object.assign({}, CM.CFG.ops, { carKmCost: 0.0011, stationDaily: { S: 1.8, M: 3.1, L: 5.5 } }),
      fareDefault: { mode: 'flat', flat: 2 }, fareRange: { min: 0, max: 10, step: 0.1, scale: true },
      economy: Object.assign({}, CM.CFG.economy, {
        startFunds: 180000,
        grantBase: [[2000, 9500], [2005, 16500], [2010, 34000], [2014, 58000], [2018, 82000], [2020, 92000], [2025, 88000], [2030, 96000], [2050, 120000]],
        debtLimit: -130000, rewardScale: 0.9,
      }),
      macro: {
        area: '地图范围（城关、七里河、安宁、西固主城四区与榆中和平、定远）', region: '中国内地',
        gdp0: 2800000, revRatio: [[2000, 0.10], [2010, 0.14], [2020, 0.15], [2040, 0.15]], revElastic: 1.45,
        prod: [[2000, 0.085], [2005, 0.095], [2010, 0.095], [2014, 0.075], [2018, 0.055], [2020, 0.04], [2030, 0.028], [2050, 0.015], [2080, 0.012]],
        infl: 'cn', longRun: { infl: 0.02 }, histEnd: 2026, ref: 'cn',
        struct: { trade: 0.35, fin: 0.35, ind: 0.70, tour: 0.55, prop: 0.50 },
        events: [
          { id: 'wto2001', y: 2001, m: 12, scale: 0.35 },
          { id: 'sars2003', y: 2003, m: 4, scale: 0.25 },
          { id: 'tight2004', y: 2004, m: 4, scale: 0.7 },
          { id: 'gfc2008', y: 2008, m: 9, scale: 0.4 },
          { id: 'stim2008', y: 2008, m: 11, scale: 1.1, desc: '西部基建投资加码，兰新高铁与跨黄河桥梁工程加快推进。' },
          { id: 'cnstock2015', y: 2015, m: 6, scale: 0.6 },
          { id: 'trade2018', y: 2018, m: 7, scale: 0.4 },
          { id: 'covid2020', y: 2020, m: 1, scale: 0.9 },
          { id: 'prop2021', y: 2021, m: 9, scale: 0.75 },
          { id: 'cn2022', y: 2022, m: 10, scale: 0.8 },
        ],
      },
    },
    cam: { cx: 92, cy: 59, zoom: 17 },
  });
})(window.CM);
