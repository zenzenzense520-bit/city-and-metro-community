'use strict';
// 沈阳 · 2000 场景（社区扩展）。地理来自 OpenStreetMap（geo_sn.js，现代数据），
// 覆盖 48 km × 42 km（和平、沈河、铁西、皇姑、大东、浑南、于洪、沈北新区与苏家屯北翼），
// 本文件补充 2000 年起的片区开放、铁西老工业区东搬西建转型、南跨浑河通道演化、盛京故宫与清二陵文保、
// 2006 世博园与 2013 第十二届全运会、浑南现代有轨电车（2013 起解锁 tram 制式）、沈阳桃仙国际机场（图内跑道与 T1/T2/T3 3D 航站楼）、
// 历史事件、本地任务与人民币经营参数。坐标单位为格（250 m）。
(function (CM) {
  const G = CM.GEOS && CM.GEOS.sn; if (!G) return;
  const P = G.proj, ll = function (lat, lon) { return [+((lon - P.lon0) * P.kx).toFixed(2), +((P.lat0 - lat) * P.ky).toFixed(2)]; };
  const poly = function (pts) { return pts.map(function (p) { return ll(p[0], p[1]); }); };
  const at = function (lat, lon, o) { const p = ll(lat, lon); return Object.assign({ x: p[0], y: p[1] }, o); };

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
  const AIR_POLY = poly([[41.6560, 123.4620], [41.6560, 123.5120], [41.6220, 123.5120], [41.6220, 123.4620]]);
  const GUGONG_OLD = poly([[41.8080, 123.4380], [41.8080, 123.4700], [41.7860, 123.4700], [41.7860, 123.4380]]);
  const TIEXI_OLD = poly([[41.8160, 123.3100], [41.8160, 123.3820], [41.7700, 123.3820], [41.7700, 123.3100]]);
  const TIEXI_EDZ = poly([[41.8000, 123.1650], [41.8000, 123.3050], [41.6850, 123.3050], [41.6850, 123.1650]]);
  const HUNNAN_NEW = poly([[41.7520, 123.3800], [41.7520, 123.5250], [41.6480, 123.5250], [41.6480, 123.3800]]);
  const CHANGBAI = poly([[41.7600, 123.3680], [41.7600, 123.4280], [41.7200, 123.4280], [41.7200, 123.3680]]);
  const DADONG_AUTO = poly([[41.8720, 123.4720], [41.8720, 123.5750], [41.8180, 123.5750], [41.8180, 123.4720]]);
  const QIPANSHAN = poly([[41.9680, 123.6250], [41.9680, 123.7380], [41.8720, 123.7380], [41.8720, 123.6250]]);

  // 浑河南北两岸，用于跨浑河通勤权重演化
  const NORTH_HUN = ['gugong_old', 'heping_c', 'shenhe_c', 'tiexi_old', 'tiexi_edz', 'huanggu_c', 'dadong_c', 'dadong_auto', 'yuhong_c', 'shenbei'];
  const SOUTH_HUN = ['changbai', 'hunnan_new', 'hunnan_e', 'sujiatun'];
  const hunCorr = function (ns) {
    const out = [];
    for (const a of NORTH_HUN) for (const b of SOUTH_HUN) out.push({ a: a, b: b, f: ns });
    return out;
  };

  // 背景交通：京哈、沈大铁路与城际走廊
  const BG_LINES = [
    { id: 'sn_r_hada', kind: 'rail', name: '沈大与哈大高铁走廊（沈阳北—沈阳—沈阳南）', color: '#c0392b', speed: 120, head: [[2000, 45], [2012.9, 24], [2015.6, 18]],
      stops: [rail('沈阳北', 41.8174, 123.4295), rail('沈阳', 41.7924, 123.3879), rail('沈阳南', 41.6660, 123.3998)] },
    { id: 'sn_r_shenji', kind: 'rail', name: '沈吉与沈抚城际走廊（沈阳北—沈阳东—世博园）', color: '#2b7a5c', speed: 85, head: [[2000, 50], [2009.6, 30], [2020, 25]],
      stops: [rail('沈阳北', 41.8174, 123.4295), rail('沈阳东', 41.8209, 123.4957), rail('世博园', 41.8604, 123.6345)] },
  ];

  const data = {
    traits: [
      { use: 'transition', level: 'heavy', star: true, icon: 'factory', label: '铁西老工业区“东搬西建”与振兴', region: 'tiexi_old',
        text: '2002 年铁西重工业老厂区启动“东搬西建”西迁经开区，2007 年后老厂区转型铁西广场商圈与工业文创住区，重构沈阳东西通勤格局',
        close: { y: 2002, m: 6, title: '铁西老工业区启动“东搬西建”', desc: '沈阳重型机器厂、铸造厂、电缆厂等数十家大型老国企集中西迁沈阳经济技术开发区，铁西老厂区迎来历史性重构。' },
        renew: { y: 2007, m: 6, title: '铁西广场商圈与中国工业博物馆焕新', desc: '原厂区蜕变为铁西广场商业中心、1905 文化创意园与高密度宜居住区，东西走廊通勤与商业客流同步暴涨。' },
        replan: [{ year: 2007, region: 'tiexi_old', plan: 'mix' }],
        why: '2002 年沈阳合署成立铁西新区并实施「东搬西建」，将老工业企业整体迁往西郊经开区，腾笼换鸟使铁西老城区转型现代商住与工业文化区，成为东北振兴标志性样本。' },
      { use: 'megaEvent', level: 'mid', star: true, icon: 'stadium', label: '2013 年第十二届全运会与浑南新城',
        text: '筹办全运会带来拨款与基建提速，浑南奥体中心、全运村与现代有轨电车（2013 年解锁 tram 制式）同步落成，推动大浑南全面成型',
        bid: { y: 2009, m: 1, title: '辽宁获批承办第十二届全运会', desc: '2013 年第十二届全运会花落辽宁沈阳，浑南全运村、省博物馆、省图书馆与浑南现代有轨电车全面开工。' }, open: [2013, 8],
        foresight: { id: 'sn-aoti', level: 'mid', at: 'sn_aoti', ym: [2013, 8], before: 2012, r: 6, region: 'hunnan_new', title: '第十二届全国运动会在沈阳开幕',
          hit: '第十二届全国运动会在沈阳奥体中心盛大开幕，早已跨过浑河的{st}站让全城观众轻松往返全运场馆。',
          miss: '第十二届全运会盛大开幕，跨浑河轨道交通尚未连通奥体中心，浑河大桥车流排成长龙。' },
        why: '2009 年国务院批准辽宁承办第十二届全运会；2013 年 8 月 31 日在沈阳奥体中心开幕，同期中国首张现代有轨电车网与桃仙机场 T3 航站楼投用。' },
      { use: 'crossing', star: true, icon: 'bridge', label: '南跨浑河 · 一河两岸',
        text: '浑河横亘主城南缘，早年仅靠浑河大桥与工农桥连通两岸；随着长白岛、奥体与新市府南迁浑南，过河客流爆发，穿浑河造价高昂',
        why: '沈阳 2000 年提出「大浑南」战略，2015 年市政府正式南迁浑南中央公园，跨浑河桥隧与轨道通道成为南北中轴的生命线。' },
      { use: 'conserve', level: 'mid', icon: 'building', label: '盛京故宫与清二陵历史保护',
        regions: ['gugong_old'], guards: ['sn_gugong', 'sn_beiling', 'sn_dongling'],
        text: '世界文化遗产沈阳故宫、方城中街老城与清昭陵（北陵）、清福陵（东陵）周边严格限制地面扰动，地下施工需避让古建与文物层',
        why: '沈阳故宫与清昭陵、清福陵同列世界文化遗产，明清方城中街保护区是盛京古都核心肌理所在。' },
      { use: 'newDistrict', icon: 'building', label: '大浑南、长白岛与沈北多极格局',
        text: '城市从方城中街、太原街和青年大街“金廊”向南跨浑河拓展长白岛与浑南新城，向西伸向经开区，向北挺进沈北道义大学城',
        why: '沈阳以青年大街为南北金廊，2000 年代以来先后形成浑南新城、长白岛、铁西经开区和沈北道义新区等增长极。' },
      { use: 'cluster', level: 'heavy', icon: 'factory', label: '装备制造、汽车与机器人集群',
        text: '铁西经开区先进装备、大东华晨宝马汽车城与浑南东软/新松机器人基地按年份爆发，拉动跨区长距离产业通勤',
        towns: [
          { region: 'tiexi_edz', y: 2004, m: 6, ind: '重型装备与汽车制造', title: '沈阳经济技术开发区装备制造集聚', desc: '特变电工、沈鼓、北方重工与中德装备园落户铁西西部，西部走廊工业通勤急剧增长。' },
          { region: 'hunnan_new', y: 2010, m: 5, ind: '软件与机器人产业', title: '浑南高新区软件与机器人基地成型', desc: '东软软件园、新松机器人与科研院所在浑南集聚，跨浑河白领客流节节攀升。' },
          { region: 'dadong_auto', y: 2012, m: 6, ind: '整车与航空制造', title: '大东汽车城与航空产业扩能', desc: '华晨宝马大东工厂与沈飞航空制造带动东北片区高密度产业就业。' },
        ],
        why: '沈阳被誉为「共和国装备部」，铁西经开区、大东汽车城和浑南高新区构成东北核心先进制造与科创带。' },
      { use: 'foresight', level: 'mid', icon: 'flag', label: '沈阳南站高铁枢纽提前布局',
        id: 'sn-south', at: 'sn_south', ym: [2015, 8], before: 2014, r: 6, region: 'hunnan_new', title: '沈阳南站启用与沈丹高铁通车',
        hit: '东北最大高铁枢纽沈阳南站正式投运，早已建成的{st}站让浑南与苏家屯迅速接入全国高铁网。',
        miss: '沈阳南站盛大启用，但站前尚未通达大运量地铁，旅客进城需经长距离公交接驳。',
        why: '2015 年 8 月沈阳南站正式启用，衔接哈大、沈丹与京沈联络线，与新市政府共同撑起浑南核心。' },
      { use: 'investWindow', level: 'light', label: '振兴东北老工业基地战略',
        on: { y: 2003, m: 10, title: '国家启动振兴东北老工业基地战略', desc: '中央印发东北振兴战略意见，沈阳地铁 1 号线、铁西改造与浑南基础设施获得长期政策与资金支持。' }, years: 10,
        why: '2003 年 10 月中共中央、国务院印发《关于实施东北地区等老工业基地振兴战略的若干意见》，沈阳步入十年黄金建设期。' },
      { use: 'corridors', icon: 'train', label: '哈大与沈抚铁路走廊',
        text: '沈大线、2012 年通车的哈大高铁与沈抚城际在沈阳北、沈阳站、沈阳南与世博园之间分担部分中长途客流',
        why: '沈阳是东北铁路第一大枢纽，哈大高铁 2012 年 12 月开通后成为高寒高铁典范。' },
      { use: 'tourism', icon: 'camera', label: '一朝发祥地与冰雪盛京',
        text: '沈阳故宫、张学良旧居、北陵/东陵、2006 世博园与冬季浑河冰雪节吸引全国游客，节假日与暑冬双季客流走高',
        why: '沈阳集清初宫殿陵寝、民国工业遗产与冰雪洗浴文旅于一体，近年来跃居东北热门旅游目的地。' },
      { use: 'scenic', label: '棋盘山与东陵北麓生态区',
        why: '东北角棋盘山森林与水库生态区为城市东翼绿屏，严禁高强度开发。' },
      { use: 'finance', flavor: 'cn' },
    ],
    city: '沈阳', festivals: ['spring', 'lantern', 'midautumn', 'guoqing'],
    riverName: '浑河', hsrYear: 2012,
    stages: [[2007, '铁西东搬与世园盛会'], [2013, '地铁起步与全运浑南'], [2020, '市府南迁与双核成网']], stageLast: '沈阳都市圈协同',
    eras: [
      { id: 'sn-e1', from: 2000, name: '铁西东搬与世园盛会', tag: '史实',
        summary: '史实：2000 年的沈阳尚无地铁，铁西老厂区启动「东搬西建」，2006 年沈阳世界园艺博览会盛大开幕。估算：中街、太原街、沈阳站、沈阳北站与铁西老城最为稠密，跨浑河尚处起步期。',
        grow: { pop: { gugong_old: 0.78, heping_c: 0.9, shenhe_c: 0.95, tiexi_old: 0.85, tiexi_edz: 1.65, huanggu_c: 1.05, dadong_c: 1.05, changbai: 1.5, hunnan_new: 1.5 },
          jobs: { gugong_old: 1.05, heping_c: 1.15, shenhe_c: 1.25, tiexi_old: 0.75, tiexi_edz: 1.85, hunnan_new: 1.5, dadong_auto: 1.35 } },
        demand: { decayHW: 0.96 },
        corridors: hunCorr(0.38).concat([{ a: 'tiexi_old', b: 'heping_c', f: 1.3 }, { a: 'tiexi_edz', b: 'tiexi_old', f: 1.25 }]),
        goals: [{ id: 'sn-g1', type: 'connect', months: 48, reward: 34000, title: '铁西到中街东西骨干', desc: '从老工业区铁西广场经沈阳站、太原街、青年大街直达故宫中街，是沈阳最繁忙的东西大动脉。连接铁西广场、太原街、青年大街与中街。', anchors: [sa('铁西广场'), sa('太原街'), sa('青年大街'), sa('中街')].filter(Boolean) }] },
      { id: 'sn-e2', from: 2007, name: '地铁起步与全运浑南', tag: '史实',
        summary: '史实：2010 年地铁 1 号线通车、2012 年 2 号线跨过浑河与哈大高铁投运、2013 年第十二届全运会开幕并开通浑南现代有轨电车与桃仙机场 T3。估算：长白岛、奥体浑南与铁西新商圈强势崛起。',
        grow: { pop: { gugong_old: 0.72, tiexi_old: 1.3, tiexi_edz: 1.6, changbai: 1.9, hunnan_new: 1.85, hunnan_e: 1.5, shenbei: 1.65, yuhong_c: 1.45 },
          jobs: { shenhe_c: 1.25, tiexi_old: 1.35, tiexi_edz: 1.65, hunnan_new: 2.0, dadong_auto: 1.55, changbai: 1.3 } },
        relocate: { pop: { gugong_old: 0.0003 } },
        demand: { sh: 1.06, lz: 1.1, decayHW: 1.04 },
        corridors: hunCorr(0.62).concat([{ a: 'hunnan_new', b: 'shenhe_c', f: 1.3 }, { a: 'changbai', b: 'heping_c', f: 1.28 }]) },
      { id: 'sn-e3', from: 2014, name: '市府南迁与双核成网', tag: '史实',
        summary: '史实：2015 年沈阳南站投用且市政府南迁浑南中央公园，地铁 9、10 号线成“L+L”环网，2023 年 2 号线南延直通桃仙国际机场。估算：一河两岸双核格局成型，沈北、浑南、中德园长距离通勤大增。',
        grow: { pop: { gugong_old: 0.7, changbai: 1.45, hunnan_new: 1.75, hunnan_e: 1.5, shenbei: 1.7, tiexi_edz: 1.5, sujiatun: 1.3 },
          jobs: { hunnan_new: 1.75, tiexi_edz: 1.55, dadong_auto: 1.4, shenhe_c: 1.15, shenbei: 1.35 } },
        demand: { sh: 1.1, lz: 1.14, decayHW: 1.1 },
        corridors: hunCorr(0.85).concat([{ a: 'shenbei', b: 'huanggu_c', f: 1.25 }, { a: 'hunnan_new', b: 'heping_c', f: 1.25 }]) },
      { id: 'sn-e4', from: 2020, name: '沈阳都市圈协同', tag: '史实',
        summary: '史实：沈阳现代化都市圈获批国家级都市圈，地铁 2 号线南延桃仙机场、4 号线串联北站与南站、3 号线西入中德装备园、1 号线东延世博园。估算：多制式线网覆盖空铁与东进沈抚方向。',
        grow: { pop: { hunnan_new: 1.5, shenbei: 1.5, tiexi_edz: 1.4, hunnan_e: 1.4, sujiatun: 1.3 },
          jobs: { hunnan_new: 1.5, tiexi_edz: 1.45, dadong_auto: 1.35 } },
        demand: { sh: 1.1, lz: 1.18, decayHW: 1.13 }, corridors: hunCorr(0.95) },
      { id: 'sn-e5', from: 2027, name: '模拟未来', tag: '模拟',
        summary: '模拟：此后人口、道路与大浑南发展按模型推演，不代表真实历史。',
        grow: { pop: { hunnan_new: 1.45, shenbei: 1.45, tiexi_edz: 1.4 }, jobs: { hunnan_new: 1.45, tiexi_edz: 1.4 } },
        demand: { lz: 1.14, decayHW: 1.15 }, corridors: hunCorr(1.0) },
    ],
    briefing: {
      lead: '2000 年的沈阳约有 485 万人生活在浑河北岸的方城、太原街与铁西老工业区，城里尚无地铁。随着 2002 年铁西重工业“东搬西建”腾笼换鸟、2006 世博园与 2013 第十二届全运会引爆大浑南，以及 2013 年起可建浑南现代有轨电车（tram），你要在保护盛京故宫与清二陵的同时，跨过浑河串起沈阳北站、沈阳站、沈阳南站与东南角图内的桃仙国际机场，重塑东北中心城市的立体轨道网。',
      modes: [
        ['metro', '地铁与现代有轨电车', '2000 年尚无地铁；2013 年起解锁浑南现代有轨电车（tram），可在浑南新城与全运村低造价沿街铺设加密支线。'],
        ['bus', '金廊干道与跨浑河桥', '青年大街、东西快速干道与浑河大桥承载全城主力车流，铁西与老城早晚高峰拥堵显著。'],
        ['train', '东北铁路第一大枢纽', '沈阳北站、沈阳站与 2015 沈阳南站构成三站格局，哈大高铁与沈抚城际分担部分南北及东向客流。'],
        ['plane', '桃仙国际机场', '位于地图东南角图内，拥有 06/24 跑道与 T1/T2/2013 T3 航站楼演化，可由地铁与有轨电车直连航站楼。'],
      ],
    },
    // 沈阳桃仙国际机场跑道（OSM 实测 06/24 跑道）
    runways: [
      { a: ll(41.63050, 123.46911), b: ll(41.64951, 123.49782), from: 2000 },
    ],
    linkRoadYears: true,
    regions: [
      // 机场与山地生态保护区
      { id: 'sn_airport', name: '沈阳桃仙国际机场', poly: AIR_POLY, open: null, hub: true, empty: true, lockNote: '国际机场用地不开发；范围内可地下设站', note: '东北重要国际航空枢纽，2001 T2、2013 年 T3 航站楼启用（史实）' },
      { id: 'qipanshan', name: '棋盘山森林与水库生态区', poly: QIPANSHAN, scenic: true, relief: 160, open: null, note: '沈阳东北山地与水源生态屏障（史实）：不可开发' },
      { id: 'nanhu_p', name: '南湖公园', geo: { park: '南湖公园' }, park: true, open: 2000 },
      { id: 'dingxiang_p', name: '丁香湖公园', geo: { park: '丁香湖公园' }, park: true, open: 2000 },
      { id: 'wulihe_p', name: '五里河公园', geo: { park: '五里河公园' }, park: true, open: 2000 },
      // 历史保护、工业转型与重点新城
      { id: 'gugong_old', name: '盛京方城（故宫·中街）', poly: GUGONG_OLD, open: 2000, plan: 'oldmix', note: '世界文化遗产沈阳故宫、张学良旧居与百年中街商业老城（史实）' },
      { id: 'tiexi_old', name: '铁西老工业区与铁西广场', poly: TIEXI_OLD, open: 2000, plan: 'ind', note: '2002 年“东搬西建”老厂区整体西迁，2007 年后转型商住与工业文化区（史实）' },
      { id: 'tiexi_edz', name: '铁西经开区与中德装备园', poly: TIEXI_EDZ, streets: ['沈阳市经济技术开发区', '昆明湖街道', '翟家街道'], open: 2000, plan: 'ind', note: '重型装备制造、华晨宝马铁西工厂与中德高端装备产业园（史实）' },
      { id: 'changbai', name: '和平长白岛', poly: CHANGBAI, streets: ['长白街道'], open: 2003, plan: 'newtown', note: '浑河南岸高密度宜居岛城与南京桥跨河片区（史实）' },
      { id: 'hunnan_new', name: '浑南新城（奥体·全运·新市府）', poly: HUNNAN_NEW, open: 2002, plan: 'cbd', note: '2013 全运奥体中心、新市政府、沈阳南站、省博物馆与有轨电车核心区（史实）' },
      { id: 'dadong_auto', name: '大东汽车城与航空产业园', poly: DADONG_AUTO, streets: ['文官街道', '前进街道'], open: 2004, plan: 'ind', note: '华晨宝马大东基地与航空制造集群（史实）' },
      // 主城街道与区
      { id: 'heping_c', name: '和平主城（太原街·南湖·沈阳站）', streets: ['太原街街道', '南湖街道', '马路湾街道', '南市场街道', '北市场街道', '新华街道', '沈水湾街道', '浑河湾街道'], district: ['和平区'], open: 2000, plan: 'cbd', note: '沈阳站、太原街百年商圈、中山广场、东北大学与医大一院所在（史实）' },
      { id: 'shenhe_c', name: '沈河主城（青年大街·北站·五爱）', streets: ['北站街道', '朱剪炉街道', '皇城街道', '滨河街道', '风雨坛街道', '五里河街道', '南塔街道', '万莲街道', '泉园街道', '东陵街道', '马官桥街道'], district: ['沈河区'], open: 2000, plan: 'cbd', note: '沈阳北站金融商贸开发区、青年大街金廊、五爱市场与彩电塔（史实）' },
      { id: 'huanggu_c', name: '皇姑主城（北陵·长江街·三台子）', streets: ['北陵街道', '黄河街道', '华山街道', '陵东街道', '陵西街道', '三台子街道', '舍利塔街道', '新乐街道', '明廉街道', '北塔街道'], district: ['皇姑区'], open: 2000, plan: 'mix', note: '清昭陵（北陵公园）、辽宁大学、长江街商圈与沈飞片区（史实）' },
      { id: 'dadong_c', name: '大东主城（滂江街·黎明·望花）', streets: ['东站街道', '大北街道', '津桥街道', '万泉街道', '长安街道', '东塔街道', '二台子街道', '上园街道', '洮昌街道', '北海街道'], district: ['大东区'], open: 2000, plan: 'resind', note: '东中街、龙之梦枢纽、黎明航发与城东高密度居住区（史实）' },
      { id: 'tiexi_rest', name: '铁西与滑翔片区', streets: ['工人村街道', '启工街道', '重工街道', '笃工街道', '兴华街道', '兴顺街道', '凌空街道', '七路街道', '艳粉街道', '霁虹街道'], district: ['铁西区'], open: 2000, plan: 'resind', note: '建设大路、北二路与滑翔成熟居住商贸带（史实）' },
      { id: 'yuhong_c', name: '于洪与丁香湖片区', streets: ['迎宾路街道', '城东湖街道', '南阳湖街道', '北陵街道', '陵西街道', '平罗街道', '光辉街道'], district: ['于洪区'], open: 2002, plan: 'res', note: '于洪广场、丁香湖新城与南阳湖滨水住区（史实）' },
      { id: 'hunnan_e', name: '浑南东翼（建筑大学·东陵·世博园）', streets: ['浑河站东街道', '东湖街道', '满堂街道', '英达街道'], district: ['浑南区', '顺城区', '望花区'], open: 2004, plan: 'newtown', note: '建筑大学、东陵公园、2006 世博园与东进沈抚走廊（史实）' },
      { id: 'shenbei', name: '沈北新区与道义大学城', streets: ['道义街道', '虎石台街道', '正良街道'], district: ['沈北新区'], open: 2006, plan: 'campus', note: '辽宁大学蒲河校区、沈阳航空航天大学、沈阳师范大学与蒲河生态廊道（史实）' },
      { id: 'sujiatun', name: '苏家屯片区', streets: ['解放街道', '民主街道', '湖西街道', '临湖街道', '中兴街道'], district: ['苏家屯区'], open: 2006, plan: 'resind', note: '浑河南翼传统铁路枢纽与会展居住组团（史实）' },
    ],
    defaultRegion: { id: 'outer', name: '沈城近郊片区', open: 2008, plan: 'res', sim: true },
    plans: CM.DATA.plans,
    // 2000 年人口与就业中心（估算，人/km²；总人口约 485 万）
    centers: [
      atSt('中街', 41.8012, 123.4545, { pop: 42000, jobs: 108000, r: 1.5 }),
      atSt('青年大街', 41.7899, 123.4267, { pop: 38000, jobs: 105000, r: 1.6 }),
      atSt('太原街', 41.7872, 123.4004, { pop: 44000, jobs: 102000, r: 1.5 }),
      atSt('沈阳北站', 41.8145, 123.4311, { pop: 38000, jobs: 92000, r: 1.5 }),
      atSt('沈阳', 41.7915, 123.3900, { pop: 42000, jobs: 84000, r: 1.4 }),
      atSt('铁西广场', 41.7917, 123.3646, { pop: 46000, jobs: 92000, r: 1.8 }),
      atSt('重工街', 41.8027, 123.3261, { pop: 36000, jobs: 68000, r: 1.7 }),
      atSt('长江街', 41.8292, 123.4074, { pop: 42000, jobs: 64000, r: 1.6 }),
      atSt('滂江街', 41.8064, 123.4827, { pop: 40000, jobs: 64000, r: 1.6 }),
      atSt('黎明广场', 41.8059, 123.4984, { pop: 34000, jobs: 54000, r: 1.6 }),
      atSt('工业展览馆', 41.7709, 123.4293, { pop: 36000, jobs: 64000, r: 1.5 }),
      atSt('三好街', 41.7691, 123.4222, { pop: 36000, jobs: 62000, r: 1.5 }),
      atSt('南塔', 41.7685, 123.4467, { pop: 38000, jobs: 54000, r: 1.5 }),
      atSt('滑翔', 41.7698, 123.3527, { pop: 38000, jobs: 40000, r: 1.5 }),
      atSt('三台子', 41.8656, 123.4110, { pop: 32000, jobs: 44000, r: 1.6 }),
      atSt('奥体中心', 41.7407, 123.4476, { pop: 18000, jobs: 30000, r: 1.8 }),
      atSt('于洪广场', 41.7919, 123.2998, { pop: 26000, jobs: 30000, r: 1.6 }),
      atSt('苏家屯', 41.6603, 123.3495, { pop: 26000, jobs: 32000, r: 1.8 }),
      atSt('张士', 41.7693, 123.2878, { pop: 16000, jobs: 36000, r: 1.9 }),
    ],
    rural: { pop: 170, jobs: 42 },
    roadYears: {
      '沈阳绕城高速': 2000, '四环路': 2013, '四环快速路': 2013, '东西快速干道': 2003,
      '南北快速干道': 2017, '五爱隧道': 2010, '迎宾路高架': 2014, '西北二环快速路': 2010,
      '大堤路快速路': 2013, '京哈高速': 2000, '沈海高速': 2000, '丹阜高速': 2007,
    },
    bridgeYears: { '长青桥': 2002, '南阳湖大桥': 2012, '浑河大桥': 2000, '工农桥': 2000 },
    bridgeDefaultYear: 2000, tunnelDefaultYear: 2010,
    railYears: {
      '京哈高速线': 2003.8, '沈大高速线': 2012.9, '沈丹客专线': 2015.67, '沈佳高速线': 2025,
    },
    simRoads: [],
    landmarks: [
      Object.assign(at(41.7962, 123.4501), { id: 'sn_gugong', name: '沈阳故宫', w: 220, d: 200, year: 1625, kind: 'palace', h: 24 }),
      Object.assign(at(41.7920, 123.4555), { id: 'sn_dashuaifu', name: '张学良旧居（大帅府）', w: 120, d: 95, year: 1914, kind: 'traditional', h: 18 }),
      Object.assign(at(41.8442, 123.4255), { id: 'sn_beiling', name: '清昭陵（北陵公园）', w: 210, d: 180, year: 1643, kind: 'palace', h: 22 }),
      Object.assign(at(41.8305, 123.5880), { id: 'sn_dongling', name: '清福陵（东陵公园）', w: 180, d: 150, year: 1629, kind: 'palace', h: 20 }),
      Object.assign(at(41.7812, 123.4295), { id: 'sn_tvtower', name: '辽宁广播电视塔', w: 46, d: 46, year: 1989, kind: 'tvtower', h: 305 }),
      Object.assign(at(41.7918, 123.4298), { id: 'sn_hanglung', name: '市府恒隆广场', w: 110, d: 95, year: 2015, kind: 'skyscraper', h: 350 }),
      Object.assign(at(41.7875, 123.4280), { id: 'sn_baoneng', name: '青年大街金廊超高层群', w: 105, d: 90, year: 2018, kind: 'skyscraper', h: 318 }),
      Object.assign(at(41.7418, 123.4535), { id: 'sn_aoti', name: '沈阳奥体中心（水晶皇冠）', w: 340, d: 260, year: 2007.8, kind: 'stadium', h: 52 }),
      Object.assign(at(41.6768, 123.4520), { id: 'sn_lnmus', name: '辽宁省博物馆（浑南新馆）', w: 230, d: 145, year: 2015.5, kind: 'museum', h: 36 }),
      Object.assign(at(41.7635, 123.4290), { id: 'sn_shengjing', name: '盛京大剧院', w: 160, d: 120, year: 2014.9, kind: 'hall', h: 42, shore: true }),
      Object.assign(at(41.8058, 123.3502), { id: 'sn_indmus', name: '中国工业博物馆', w: 200, d: 125, year: 2012.5, kind: 'museum', h: 24 }),
      Object.assign(at(41.8602, 123.6435), { id: 'sn_expo06', name: '沈阳世博园（百合塔）', w: 68, d: 68, year: 2006.4, kind: 'tower', h: 125 }),
      Object.assign(at(41.6378, 123.3840), { id: 'sn_intl_expo', name: '沈阳国际展览中心', w: 320, d: 190, year: 2010.8, kind: 'hall', h: 38 }),
      Object.assign(at(41.7924, 123.3879), { id: 'sn_station', name: '沈阳站', w: 260, d: 100, year: 1910, kind: 'rail', h: 30 }),
      Object.assign(at(41.8174, 123.4295), { id: 'sn_north', name: '沈阳北站', w: 380, d: 150, year: 1990, kind: 'rail', h: 40 }),
      Object.assign(at(41.6660, 123.3998), { id: 'sn_south', name: '沈阳南站', w: 420, d: 170, year: 2015.65, kind: 'rail', h: 46 }),
      Object.assign(at(41.7652, 123.4125), { id: 'sn_neu', name: '东北大学（南湖校区）', w: 220, d: 150, year: 1923, kind: 'campus', h: 28 }),
      Object.assign(at(41.8250, 123.4005), { id: 'sn_lnu', name: '辽宁大学（崇山校区）', w: 190, d: 130, year: 1948, kind: 'campus', h: 26 }),
    ],
    facilities: [
      // 图内国际机场：沈阳桃仙国际机场（06/24 跑道 + T1/T2/T3 3D 航站楼）
      { id: 'sn_she', n: '沈阳桃仙国际机场', t: 'air', at: ll(41.6350, 123.4880), rw: [ll(41.63050, 123.46911), ll(41.64951, 123.49782)],
        pax: [[2000, 0.85], [2005, 1.8], [2010, 3.1], [2013.6, 4.4], [2019, 7.2], [2020.2, 2.8], [2023, 7.0], [2030, 10.5]],
        note: '东北重要国际航空枢纽，2001 T2、2013 年 8 月 T3 航站楼启用（史实）；客流为估算。' },
      // 铁路枢纽
      { id: 'sn_north_f', n: '沈阳北站', t: 'rail', lm: 'sn_north',
        pax: [[2000, 6.8], [2008, 8.8], [2012.9, 12.2], [2019, 14.5], [2020.2, 4.8], [2023, 14.8], [2030, 16.5]],
        note: '东北特大型铁路与高铁主枢纽，京哈、哈大、沈吉线交汇（史实）；客流为估算。' },
      { id: 'sn_station_f', n: '沈阳站', t: 'rail', lm: 'sn_station',
        pax: [[2000, 6.2], [2010, 7.8], [2013.7, 9.6], [2019, 10.5], [2020.2, 3.6], [2023, 10.2], [2030, 11.0]],
        note: '百年历史车站，2013 年西广场与改扩建投运（史实）；客流为估算。' },
      { id: 'sn_south_f', n: '沈阳南站', t: 'rail', lm: 'sn_south', y0: [2015, 8],
        pax: [[2015.7, 2.8], [2019, 6.2], [2020.2, 2.2], [2023, 7.4], [2030, 10.5]],
        note: '2015 年 8 月启用，浑南高寒高铁综合枢纽（史实）；客流为估算。' },
      // 高校
      { id: 'sn_neu_f', n: '东北大学（南湖校区）', t: 'uni', lm: 'sn_neu', w: 0.052 },
      { id: 'sn_lnu_f', n: '辽宁大学（崇山/蒲河）', t: 'uni', lm: 'sn_lnu', w: 0.044 },
      { id: 'sn_cmu', n: '中国医科大学（北二马路/沈北）', t: 'uni', at: stAt('航空航天大学', 41.9154, 123.3972), y0: [2005, 9], w: 0.048 },
      { id: 'sn_sjzu', n: '沈阳建筑大学与浑南大学城', t: 'uni', at: stAt('建筑大学', 41.7450, 123.5100), y0: [2004, 9], w: 0.038 },
      { id: 'sn_sut', n: '沈阳工业大学（中央大街）', t: 'uni', at: stAt('工业大学', 41.7279, 123.2567), y0: [2006, 9], w: 0.034 },
      // 医院
      { id: 'sn_hosp1', n: '中国医大一院', t: 'hosp', at: ll(41.7975, 123.4048), w: 0.046 },
      { id: 'sn_hosp2', n: '中国医大盛京医院（南湖）', t: 'hosp', at: stAt('工业展览馆', 41.7709, 123.4293), w: 0.044 },
      { id: 'sn_hosp3', n: '北部战区总医院', t: 'hosp', at: ll(41.7698, 123.4388), w: 0.038 },
      // 商圈与商务
      { id: 'sn_zhongjie_s', n: '中街—故宫商圈', t: 'shop', at: stAt('中街', 41.8012, 123.4545), w: 0.078 },
      { id: 'sn_taiyuan_s', n: '太原街商圈', t: 'shop', at: stAt('太原街', 41.7872, 123.4004), w: 0.074 },
      { id: 'sn_jinlang_cbd', n: '青年大街金廊—北站金融 CBD', t: 'cbd', lm: 'sn_hanglung', w: [[2000, 0.055], [2015, 0.086]] },
      { id: 'sn_tiexi_s', n: '铁西广场—北一路商圈', t: 'shop', at: stAt('铁西广场', 41.7917, 123.3646), y0: [2007, 1], w: 0.064 },
      { id: 'sn_hunnan_cbd', n: '浑南奥体—新市府商务区', t: 'cbd', at: stAt('世纪大厦', 41.7173, 123.4559), y0: [2013, 1], w: [[2013, 0.042], [2022, 0.072]] },
      // 景区与场馆
      { id: 'sn_gugong_t', n: '沈阳故宫与张学良旧居', t: 'scenic', lm: 'sn_gugong', tour: true, w: 0.032 },
      { id: 'sn_beiling_t', n: '北陵公园（清昭陵）', t: 'park', lm: 'sn_beiling', tour: true, w: 0.022 },
      { id: 'sn_dongling_t', n: '东陵公园（清福陵）', t: 'park', lm: 'sn_dongling', tour: true, w: 0.016 },
      { id: 'sn_indmus_t', n: '中国工业博物馆与 1905 文创园', t: 'scenic', lm: 'sn_indmus', y0: [2012, 5], tour: true, w: 0.018 },
      { id: 'sn_lnmus_t', n: '辽宁省博物馆与省科技馆', t: 'scenic', lm: 'sn_lnmus', y0: [2015, 5], tour: true, w: 0.018 },
      { id: 'sn_expo06_t', n: '沈阳世博园（沈阳植物园）', t: 'park', lm: 'sn_expo06', y0: [2006, 5], tour: true, w: 0.02 },
      { id: 'sn_aoti_v', n: '沈阳奥体中心', t: 'stadium', lm: 'sn_aoti', y0: [2007, 8], w: 0.018 },
      { id: 'sn_intl_expo_v', n: '沈阳国际展览中心', t: 'venue', lm: 'sn_intl_expo', y0: [2010, 9], w: 0.016 },
    ],
    venueEvents: [
      { id: 'expo2006', n: '2006 中国沈阳世界园艺博览会', lm: 'sn_expo06', from: 2006, to: 2006, m: 5, months: 6, visit: 62000, note: '2006 年 5 月至 10 月在棋盘山畔沈阳世博园举办（史实）；观众为估算' },
      { id: 'games2013-aoti', n: '第十二届全国运动会（沈阳奥体中心）', lm: 'sn_aoti', from: 2013, to: 2013, m: 8, months: 1, visit: 74000, note: '2013 年 8 月至 9 月在沈阳奥体中心举行第十二届全运会（史实）；观众为估算' },
      { id: 'cieme', n: '{y} 年中国国际装备制造业博览会', lm: 'sn_intl_expo', from: 2010, to: 2050, m: 9, skip: [2020], visit: 50000, note: '每年秋季在沈阳国际展览中心举办的国家级制博会（史实）；观众为估算' },
    ],
    districtLabels: [],
    tourism: [[2000, 1], [2003.3, 0.65], [2006.5, 2.3], [2013.7, 2.7], [2019, 3.6], [2020.2, 1.3], [2021, 2.3], [2022.4, 1.5], [2023, 4.6], [2030, 5.2], [2040, 5.6]],
    bg: { name: '哈大高铁与沈抚城际', share: [[2000, 0]], speed: [[2000, 80]], wait: [[2000, 18]], maxShare: 0.8, waitCap: 35,
      fares: { rail: [[2000, 6], [2013, 10], [2030, 12]] }, lines: BG_LINES },
    events: [
      { y: 2000, m: 1, tag: '史实', title: '2000 年的沈阳', desc: '地图范围约 485 万人（估算）。盛京故宫与铁西巨型厂房鳞次栉比，城里尚无地铁；跨浑河大桥寥寥无几，大浑南尚未破土。' },
      { y: 2002, m: 6, tag: '史实', title: '铁西新区合署办公与“东搬西建”启动', desc: '铁西老工业区大批重工企业西迁经开区，腾出宝贵城区空间开启商住更新。' },
      { y: 2003, m: 10, tag: '史实', title: '振兴东北老工业基地战略正式实施', desc: '国家明确支持东北老工业基地振兴，沈阳轨道交通与装备制造业步入快车道。' },
      { y: 2005, m: 5, tag: '史实', title: '2006 沈阳世博会倒计时一年', desc: '2006 年 5 月至 10 月中国沈阳世界园艺博览会将在沈阳植物园（世博园）举行，预计迎客逾千万人次。',
        task: { id: 'sn-ev1', type: 'eventShare', fac: 'expo2006-2006', target: 0.20, rewardMonths: 2, venue: '沈阳世博园（百合塔）', title: '世博园大客流接驳', desc: '2006 年 5 至 10 月沈阳世界园艺博览会在东郊植物园举行。让至少两成的游客乘地铁前往世博园。' } },
      { y: 2006, m: 5, tag: '史实', title: '2006 中国沈阳世界园艺博览会开幕', desc: '百合塔与百余座展园在棋盘山畔亮相，沈阳东郊生态与文旅大放异彩。' },
      { y: 2008, m: 8, tag: '史实', title: '北京奥运足球赛沈阳赛区开赛', desc: '新建成的沈阳奥体中心“水晶皇冠”承办北京奥运会足球赛，浑河南岸人气初显。', fx: { grow: { region: 'hunnan_new', pop: 1.4, jobs: 1.4, years: 8 } } },
      { y: 2010, m: 9, tag: '史实', title: '史实背景：沈阳地铁 1 号线通车', desc: '9 月 27 日十三号街至黎明广场段试运营，成为中国东北地区第一条地下铁道。' },
      { y: 2012, m: 8, tag: '史实', title: '第十二届全运会倒计时一年', desc: '第十二届全国运动会定于 2013 年 8 月在沈阳奥体中心开幕，浑南全运新城与机场 T3 进入冲刺。',
        task: { id: 'sn-ev2', type: 'eventShare', fac: 'games2013-aoti-2013', target: 0.28, rewardMonths: 2, venue: '沈阳奥体中心（水晶皇冠）', title: '全运会奥体接驳', desc: '2013 年 8 月第十二届全国运动会在沈阳奥体中心举行。让至少两成八的观众乘地铁前往奥体中心。' } },
      { y: 2012, m: 12, tag: '史实', title: '哈大高寒高铁全线通车', desc: '世界首条高寒高速铁路哈大高铁开通运营，沈阳北站日均铁路客流大幅跃升。' },
      { y: 2013, m: 8, tag: '史实', title: '十二运会开幕、桃仙 T3 与浑南现代有轨电车通车', desc: '8 月浑南现代有轨电车（tram 制式已解锁）与桃仙国际机场 T3 航站楼投用，第十二届全运会盛大开幕。', fx: { grow: { region: 'hunnan_new', pop: 1.5, jobs: 1.6, years: 8 } } },
      { y: 2015, m: 8, tag: '史实', title: '沈阳南站启用与市政府南迁浑南', desc: '沈阳南站通车、市政府正式迁入浑南中央公园，沈阳全面进入“浑河时代”。', fx: { grow: { region: 'hunnan_new', pop: 1.45, jobs: 1.55, years: 8 } } },
      { y: 2019, m: 5, tag: '史实', title: '史实背景：地铁 9、10 号线相继成环', desc: '9 号线与 10 号线组合成“双 L”外环，串联铁西、长白岛、浑南、大东与皇姑。' },
      { y: 2020, m: 2, tag: '史实', title: '新冠疫情', desc: '疫情期间商场、校园与景区阶段性关闭，客流显著回落，随后逐步恢复。', fx: { demand: { hw: 0.6, sc: 0.4, sh: 0.6, lz: 0.35, hub: 0.3, months: 2, fade: 1 } } },
      { y: 2023, m: 9, tag: '史实', title: '史实背景：2 号线南延直通桃仙机场、4 号线全线通车', desc: '沈阳地铁首次接入桃仙国际机场与沈阳南站，空铁联运迈上新台阶。' },
      { y: 2027, m: 1, tag: '模拟', title: '进入模拟发展阶段', desc: '此后人口、道路与沈阳都市圈发展按模拟规则推演，不代表真实历史。' },
    ],
    histTasks: [
      { id: 'sn1', appear: [2000, 1], deadline: [2010, 12], type: 'connect', reward: 50000, title: '东北第一条地铁（东西主轴）', desc: '铁西老工业区、沈阳站、太原街、青年大街、中街与东郊黎明广场之间常年拥堵。连接重工街、铁西广场、沈阳、青年大街、中街与黎明广场。', anchors: [sa('重工街'), sa('铁西广场'), sa('沈阳'), sa('青年大街'), sa('中街'), sa('黎明广场')] },
      { id: 'sn2', appear: [2002, 1], deadline: [2012, 12], type: 'connect', reward: 50000, title: '青年大街金廊与跨浑河南北轴', desc: '从皇姑北陵南下沈阳北站、市府广场、青年大街，飞跃浑河直抵奥体中心与世纪大厦。连接北陵公园、沈阳北站、青年大街、工业展览馆、奥体中心与世纪大厦。', anchors: [sa('北陵公园'), sa('沈阳北站'), sa('青年大街'), sa('工业展览馆'), sa('奥体中心'), sa('世纪大厦')] },
      { id: 'sn3', appear: [2004, 1], deadline: [2014, 12], type: 'connect', reward: 48000, title: '西挺铁西经开区装备基地', desc: '“东搬西建”后数以十万计产业工人往返铁西老城与西部经开区。连接重工街、于洪广场、张士、四号街与十三号街。', anchors: [sa('重工街'), sa('于洪广场'), sa('张士'), sa('四号街'), sa('十三号街')] },
      { id: 'sn4', appear: [2006, 1], deadline: [2016, 12], type: 'connect', reward: 48000, title: '北进沈北道义大学城', desc: '辽宁大学蒲河校区、沈阳航空航天大学与沈阳师范大学沿道义南北大街排开，师生进城需求旺盛。连接三台子、医学院、师范大学、航空航天大学与辽宁大学。', anchors: [sa('三台子'), sa('医学院'), sa('师范大学'), sa('航空航天大学'), sa('辽宁大学')] },
      { id: 'sn5', appear: [2008, 1], deadline: [2018, 12], type: 'connect', reward: 48000, title: '跨浑河西翼：铁西—长白岛—奥体', desc: '长白岛、滑翔与浑南奥体之间形成西南半环客流，避开市中心直接换乘效率极高。连接铁西广场、滑翔、长白南、奥体中心与建筑大学。', anchors: [sa('铁西广场'), sa('滑翔'), sa('长白南'), sa('奥体中心'), sa('建筑大学')] },
      { id: 'sn6', appear: [2010, 1], deadline: [2020, 12], type: 'coverage', target: 0.25, reward: 54000, title: '覆盖盛京主城', desc: '步行 15 分钟可到达地铁站的人口不低于全图人口的 25%。' },
      { id: 'sn7', appear: [2011, 1], deadline: [2020, 12], type: 'connect', reward: 48000, title: '东北半环：丁香湖至长青南街', desc: '串联皇姑塔湾、长江街、大东东北大马路、滂江街与浑南长青桥，织密外围环网。连接丁香湖、塔湾街、长江街、滂江街、长青桥与长青南街。', anchors: [sa('丁香湖'), sa('塔湾街'), sa('长江街'), sa('滂江街'), sa('长青桥'), sa('长青南街')] },
      { id: 'sn8', appear: [2014, 1], deadline: [2023, 12], type: 'connect', reward: 52000, title: '联通沈阳北站与沈阳南站', desc: '高铁双枢纽沈阳北站与沈阳南站相距近二十公里，串联太原街、长白岛与创新路刻不容缓。连接沈阳北站、市府大路、太原街、长白岛、沈阳南站与创新路。', anchors: [sa('沈阳北站'), sa('市府大路'), sa('太原街'), sa('长白岛'), sa('沈阳南站'), sa('创新路')] },
      { id: 'sn9', appear: [2015, 1], deadline: [2024, 12], type: 'connect', reward: 54000, title: '直通浑南新市府与桃仙国际机场', desc: '从浑南全运路一路南下省博物馆、中央公园与综合保税区，直抵桃仙国际机场航站楼。连接全运路、省博物馆、中央公园、综合保税区与桃仙机场。', anchors: [sa('全运路'), sa('省博物馆'), sa('中央公园'), sa('综合保税区'), sa('桃仙机场')] },
      { id: 'sn10', appear: [2016, 1], deadline: [2025, 12], type: 'connect', reward: 48000, title: '东延东陵公园与沈阳世博园', desc: '向东串起农业大学、东陵公园、植物园（世博园）与双马，服务东郊高校与沈抚同城走廊。连接黎明广场、农业大学、东陵公园、植物园与双马。', anchors: [sa('黎明广场'), sa('农业大学'), sa('东陵公园'), sa('植物园'), sa('双马')] },
      { id: 'sn11', appear: [2018, 1], deadline: [2026, 12], type: 'connect', reward: 48000, title: '中德装备园与工业大学快线', desc: '向西南深入细河悠谷与中德高端装备产业园，为宝马新工厂与高校提供快捷通勤。连接南阳湖街、工业大学、细河悠谷与中德大街。', anchors: [sa('南阳湖街'), sa('工业大学'), sa('细河悠谷'), sa('中德大街')] },
    ].map(function (t) { if (t.anchors) t.anchors = t.anchors.filter(Boolean); return t; }),
    dynTasks: [
      { id: 'snd1', from: [2004, 1], to: [2018, 12], type: 'connect', months: 36, reward: 32000, title: '太原街与三好街科教走廊', desc: '沈阳站、太原街、三好街电子市场与东北大学片区客流密集。连接沈阳、太原街与三好街。', anchors: [sa('沈阳'), sa('太原街'), sa('三好街')] },
      { id: 'snd2', from: [2008, 1], to: [2022, 12], type: 'connect', months: 36, reward: 34000, title: '长白岛跨河通勤线', desc: '长白岛高密度住区居民早晚过南京桥与工农桥进城拥堵严重。连接砂阳、南京桥与长白岛。', anchors: [sa('砂阳'), sa('南京桥'), sa('长白岛')] },
      { id: 'snd3', from: [2013, 1], to: [2025, 12], type: 'connect', months: 36, reward: 36000, title: '浑南奥体与白塔河走廊', desc: '奥体中心、营盘街、世纪大厦与白塔河路是浑南电车与地铁最繁忙的接驳带。连接奥体中心、世纪大厦与白塔河路。', anchors: [sa('奥体中心'), sa('世纪大厦'), sa('白塔河路')] },
    ].map(function (t) { t.anchors = t.anchors.filter(Boolean); return t; }),
    taskNote: '历史主题任务参考沈阳 2000 年起的发展需求（东西主轴、青年大街跨浑河金廊、铁西经开区、沈北大学城、9/10 号线外环、沈阳南站、桃仙国际机场、东陵世博园与中德装备园），不要求照搬真实线位。',
    scenarios: [
      { id: 'sn-sc1', theme: '沈阳：一河两岸', title: '飞跃浑河，直通全运新城', type: 'budgetConnect', from: [2008, 1], to: [2024, 12], months: 66, rewardMonths: 3, budgetX: 1.65,
        anchors: [['青年大街', 3], ['五里河', 3], ['奥体中心', 3], ['世纪大厦', 3]],
        desc: '浑河宽阔且跨河工程造价高昂。在预算限制内跨过浑河，把主城青年大街、五里河与浑南奥体中心、世纪大厦连成一体。',
        tips: ['在青年大街—五里河—奥体中心的最窄河段高效穿河', '2013 年解锁浑南现代有轨电车（tram）后，可在南岸低成本拓展支线', '在青年大街与奥体中心预留东西向换乘空间'] },
      { id: 'sn-sc2', theme: '沈阳：重工焕新', title: '铁西老工业区新生', type: 'regionCov', from: [2004, 1], to: [2024, 12], months: 60, rewardMonths: 3,
        regions: ['tiexi_old'], areaName: '铁西老工业区与铁西广场', target: 0.6,
        desc: '铁西“东搬西建”后腾出大片商住与文创热土。完善轨道布点，让铁西老工业区至少 60% 的居民步行即可到达地铁站。',
        tips: ['沿建设大路布设东西干线串起云峰北街、铁西广场、保工街与重工街', '辅以南北联络线覆盖北二路、兴华公园与滑翔方向', '与沈阳站、太原街连通可放大老工业区通勤客流'] },
    ],
    dataNote: [
      ['真实地理', 'hist', '浑河、蒲河、丁香湖与南运河水系、道路与高架、铁路、公园与林地、行政区划与地名来自 OpenStreetMap（© OpenStreetMap 贡献者，ODbL 1.0；Overpass 按范围下载），按 250 m 网格投影。'],
      ['史实参考', 'hist', '2002 铁西东搬西建、2003 振兴东北、2006 沈阳世博园、2010 地铁 1 号线、2012 哈大高铁、2013 第十二届全运会与浑南现代有轨电车/桃仙 T3、2015 沈阳南站与市府南迁、2023 地铁直通桃仙机场。'],
      ['估算', 'est', '2000 年人口与就业分布、人口增长曲线、跨浑河通勤权重、机场与三座火车站客流、造价、拨款、票价与地图范围 GDP。'],
      ['模拟', 'sim', '2026 年之后的发展、居民出行选择、道路拥堵、客流与财政结果。真实的沈阳地铁不会自动出现。'],
      ['', '', '本图为非商业社区扩展地图，模拟结果不得作为真实沈阳交通规划预测。'],
    ],
    // 线路配色参考沈阳地铁（1红、2橙、3粉红、4紫、9蓝、10绿）
    lineColorsNice: ['#d9272e', '#f39800', '#e4007f', '#7a4b9c', '#0072bc', '#009e49', '#00a6c7', '#c463c5', '#8b5a2b', '#2e5fa1'],
  };

  data.places = (G.places || []).map(function (p) { return [p[0], p[1], p[2], p[3]]; });
  for (const lm of data.landmarks) lm.real = true;

  (CM.MAP_LIST = CM.MAP_LIST || []).push({
    id: 'sn', name: '沈阳', title: '沈阳 · 2000', sub: '真实地理 · 2000 年起 · 人民币 · 铁西转型与浑南有轨电车 · 社区扩展',
    desc: '从 2000 年尚无地铁的盛京沈阳开始：北岸是沈阳故宫、太原街与“共和国装备部”铁西老工业区，南岸是正待破土的大浑南与长白岛。你要见证铁西“东搬西建”与 2006 世博园、2013 第十二届全运会，跨过浑河串起沈阳北站、沈阳站、沈阳南站与图内桃仙国际机场，并于 2013 年起协同修建浑南现代有轨电车。',
    facts: [['范围', '48 km × 42 km'], ['起始', '2000 年'], ['人口', '约 485 万'], ['货币', '人民币（元）'], ['制式', '地铁 + 现代有轨电车'], ['模式', '经营挑战 / 自由建造']],
    modes: ['challenge', 'free'], kind: 'real', mapVersion: 1,
    region: '中国内地', tagline: '盛京故宫到装备重镇，跨浑河与全运新城', difficulty: 2, tags: ['无地铁开局', '工业转型', '有轨电车', '图内机场', '社区扩展'],
    intro: '2000 年的沈阳尚无地铁，却是东北无可争议的铁路与装备制造中心。接下来二十五年，铁西老工业区将上演震撼全国的“东搬西建”产业转型，2006 世博园与 2013 第十二届全运会将点燃大浑南热潮，市政府南迁与沈阳南站启用彻底改写一河两岸格局。你可以在 2013 年起引入浑南现代有轨电车（tram），与大运量高寒地铁共同织就连接沈阳故宫、铁西经开区、沈北大学城与图内桃仙国际机场的现代轨网。',
    features: [
      ['factory', '铁西老工业区“东搬西建”转型', '2002 年重工企业西迁经开区、2007 年铁西广场与 1905 文创园焕新，见证东北振兴产业大迁徙'],
      ['stadium', '2013 第十二届全运会与浑南电车', '2006 世博园与 2013 全运会两度迎来大型场馆客流，2013 年起解锁浑南现代有轨电车（tram 制式）'],
      ['bridge', '南跨浑河与三站一场枢纽', '跨越浑河连通青年大街金廊、长白岛与大浑南，图内齐聚沈阳北站、沈阳站、沈阳南站与桃仙国际机场'],
      ['building', '盛京故宫与清二陵历史保护', '世界文化遗产沈阳故宫、清昭陵（北陵）与清福陵（东陵）周边严格文保，地下穿行守护古都风貌'],
    ],
    highlights: [[2000, '盛京老城与无地铁开局'], [2002, '铁西老工业区“东搬西建”'], [2006, '中国沈阳世界园艺博览会'], [2010, '东北首条地铁 1 号线（史实背景）'], [2012, '哈大高寒高铁全线通车'], [2013, '第十二届全运会、机场 T3 与浑南有轨电车'], [2015, '沈阳南站启用与市政府南迁'], [2023, '地铁直通桃仙国际机场（史实背景）']],
    geo: G, data: data,
    econ: { devOffset: -6, money: 1 },
    cfg: {
      W: 192, H: 168, ZONE: 4, START: { y: 2000, m: 1, d: 1, minute: 360 },
      systems: {
        list: ['metro', 'tram'], def: 'metro',
        metro: { name: '地铁', short: '地铁', tip: '全立交、大运量防寒地铁：适合穿行主城、跨浑河与接驳桃仙机场' },
        tram: { name: '有轨电车', short: '电车', tip: '浑南现代有轨电车（2013 年起可用）：沿街铺设几乎不用拆迁、造价低廉、同制式路口平交；列车最长 2 节、每节约 260 人，最高 70 km/h', from: 2013, carsBySize: { S: 1, M: 1, L: 2, XL: 2 }, carCap: 260, vmaxK: 0.6, dwell: 20, maxKmh: 70, track: { underground: 0.85, surface: 0.35, elevated: 0.7 }, station: { underground: 0.45, surface: 0.2, elevated: 0.4 }, stationOps: 0.3, street: 0.03, stopFoot: 0.1, level: true, minRK: 0.25 },
      },
      growth: Object.assign({}, CM.CFG.growth, {
        popCurve: [[2000, 4.85e6], [2005, 5.25e6], [2010, 5.80e6], [2015, 6.25e6], [2020, 6.85e6], [2023, 7.05e6], [2030, 7.30e6], [2050, 7.50e6], [2300, 7.65e6]],
        histEnd: 2026,
        jobsRatio: [[2000, 0.48], [2005, 0.49], [2010, 0.51], [2015, 0.52], [2020, 0.53], [2040, 0.54]],
      }),
      money: { code: 'CNY', unit: '元', wan: '万元', yi: '亿元', sym: '¥' },
      econBase: 2000,
      cost: Object.assign({}, CM.CFG.cost, {
        trackPerKm: { underground: 27000, surface: 5600, elevated: 11000 },
        riverPerKm: { underground: 44000, surface: 21000, elevated: 22000 },
        hillPerKm: 10500, protectedPerKm: 7000,
        station: { underground: { S: 14000, M: 22000, L: 35000 }, elevated: { S: 6900, M: 10600, L: 16000 }, surface: { S: 4200, M: 6800, L: 10000 } },
        demolishPerCell: 32000,
      }),
      ops: Object.assign({}, CM.CFG.ops, { carKmCost: 0.00112, stationDaily: { S: 1.85, M: 3.15, L: 5.5 } }),
      fareDefault: { mode: 'flat', flat: 2 }, fareRange: { min: 0, max: 10, step: 0.1, scale: true },
      economy: Object.assign({}, CM.CFG.economy, {
        startFunds: 300000,
        grantBase: [[2000, 14500], [2005, 27000], [2010, 56000], [2014, 92000], [2018, 124000], [2020, 142000], [2025, 138000], [2030, 148000], [2050, 180000]],
        debtLimit: -210000, rewardScale: 1.12,
      }),
      macro: {
        area: '地图范围（和平、沈河、铁西、皇姑、大东、浑南、于洪、沈北与苏家屯北翼）', region: '中国内地',
        gdp0: 6800000, revRatio: [[2000, 0.11], [2010, 0.15], [2020, 0.155], [2040, 0.155]], revElastic: 1.45,
        prod: [[2000, 0.088], [2005, 0.098], [2010, 0.088], [2014, 0.062], [2018, 0.048], [2020, 0.038], [2030, 0.026], [2050, 0.014], [2080, 0.011]],
        infl: 'cn', longRun: { infl: 0.02 }, histEnd: 2026, ref: 'cn',
        struct: { trade: 0.42, fin: 0.45, ind: 0.72, tour: 0.50, prop: 0.52 },
        events: [
          { id: 'wto2001', y: 2001, m: 12, scale: 0.5 },
          { id: 'sars2003', y: 2003, m: 4, scale: 0.25 },
          { id: 'tight2004', y: 2004, m: 4, scale: 0.65 },
          { id: 'gfc2008', y: 2008, m: 9, scale: 0.55 },
          { id: 'stim2008', y: 2008, m: 11, scale: 1.15, desc: '东北振兴与全运筹备叠加，装备制造与地铁、浑南新城建设全面提速。' },
          { id: 'cnstock2015', y: 2015, m: 6, scale: 0.65 },
          { id: 'trade2018', y: 2018, m: 7, scale: 0.55 },
          { id: 'covid2020', y: 2020, m: 1, scale: 0.95 },
          { id: 'prop2021', y: 2021, m: 9, scale: 0.75 },
          { id: 'cn2022', y: 2022, m: 4, scale: 0.75 },
        ],
      },
    },
    cam: { cx: 88, cy: 80, zoom: 16 },
  });
})(window.CM);
