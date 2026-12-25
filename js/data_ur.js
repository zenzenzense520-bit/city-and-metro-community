'use strict';
// 乌鲁木齐 · 2000 场景（社区扩展）。地理来自 OpenStreetMap（geo_ur.js，现代数据），
// 覆盖 38 km × 40 km（天山、沙依巴克、新市高新、水磨沟、经开区头屯河与米东区核心），
// 本文件补充 2000 年起的片区开放、天山北麓南北走廊、地窝堡国际机场（图内 3D 分期航站楼）、
// 乌鲁木齐站高铁枢纽、亚欧博览会、民俗节庆、历史事件、本地任务与人民币经营参数。坐标单位为格（250 m）。
(function (CM) {
  const G = CM.GEOS && CM.GEOS.ur; if (!G) return;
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

  // 背景交通：兰新铁路与高铁（乌鲁木齐南—乌鲁木齐—头屯河）
  const BG_LINES = [
    { id: 'ur_r_lanxin', kind: 'rail', name: '兰新高铁与城际铁路（乌鲁木齐南—乌鲁木齐—头屯河）', color: '#c0392b', speed: 100, head: [[2014.9, 45], [2016.6, 25], [2022, 20]], y0: [2014, 11],
      stops: [rail('乌鲁木齐南', 43.7791, 87.5832), rail('乌鲁木齐', 43.8394, 87.5262), rail('头屯河', 43.8888, 87.4044)] },
  ];

  // 地窝堡国际机场与雅玛里克山保护区多边形（近似真实范围）
  const AIR_POLY = poly([[43.9300, 87.4380], [43.9300, 87.5080], [43.8960, 87.5080], [43.8960, 87.4380]]);
  const YAMALIKE = poly([[43.8120, 87.5420], [43.8120, 87.5780], [43.7650, 87.5780], [43.7650, 87.5420]]);

  const data = {
    traits: [
      { use: 'newDistrict', star: true, icon: 'building', label: '河谷中轴与“南控北扩”',
        text: '天山北麓的河谷地形让城市以河滩路和北京路为脊梁向北伸展：从天山老城、友好商圈，一路拓展至高新区、高铁片区、国际会展中心与米东新区',
        why: '乌鲁木齐南倚天山余脉与乌拉泊水源地，北接准噶尔盆地南缘平原，2000 年以来执行“南控北扩、西延东进”空间战略。' },
      { use: 'cluster', level: 'mid', star: true, icon: 'factory', label: '高铁经开、石化与会展集群',
        text: '头屯河经开区装备与商贸物流、米东石化产业与水磨沟国际会展片区按年份成长，接通地铁能显著加快新区人气聚集',
        towns: [
          { region: 'gaotie', y: 2012, m: 6, ind: '高铁商务与商贸物流', title: '经开区高铁片区全面开工', desc: '围绕兰新高铁新客站布局的总部商务与商贸综合体动工，成为城西新的就业中心。' },
          { region: 'midong', y: 2007, m: 8, ind: '石化与现代制造', title: '米泉与东山合并设立米东区', desc: '米东区正式挂牌成立，石化、建材与城北居住组团加速融入主城通勤圈。' },
          { region: 'huizhan', y: 2011, m: 9, ind: '会展与现代服务', title: '新疆国际会展中心启用', desc: '首届中国—亚欧博览会开幕，红光山会展片区迅速崛起为城市东北新门户。' },
        ],
        why: '2007 年米东区设立，2011 年 9 月首届中国—亚欧博览会召开，2016 年 8 月乌鲁木齐高铁新客站启用。' },
      { use: 'tourism', star: true, icon: 'camera', label: '丝路门户与夏秋旅游旺季',
        text: '新疆国际大巴扎、红山公园、水磨沟与丝路文旅客流集中在 6—10 月，冬季严寒客流回落，景点与机场走廊波动明显',
        why: '乌鲁木齐是全疆旅游集散中心，夏秋瓜果季和国庆假期游客量成倍放大，隆冬严寒则以本地刚性通勤为主。' },
      { use: 'foresight', level: 'mid', icon: 'flag', label: '高铁片区提前布局',
        id: 'ur-gaotie', pos: ll(43.8394, 87.5262), ym: [2016, 8], before: 2015, r: 6, region: 'gaotie', title: '乌鲁木齐站（高铁枢纽）正式投用',
        hit: '乌鲁木齐站全面启用成为新疆最大高铁枢纽，早已建好的{st}站让数万高铁旅客无缝转乘进城。',
        miss: '乌鲁木齐站正式启用后进出站车流猛增，但这里尚未接入地铁。',
        why: '2016 年 8 月 12 日乌鲁木齐新客站（乌鲁木齐站）全面投入运营。' },
      { use: 'foresight', level: 'light', label: '亚欧博览会与会展片区',
        id: 'ur-expo', pos: ll(43.8750, 87.6240), ym: [2011, 9], before: 2010, r: 6, region: 'huizhan', title: '首届中国—亚欧博览会开幕',
        hit: '首届中国—亚欧博览会在新疆国际会展中心盛大开幕，提前通车的{st}站大幅分流了会展交通压力。',
        miss: '首届中国—亚欧博览会迎来八方来客，但会展片区暂未通达地铁。',
        why: '新疆国际会展中心于 2011 年 8 月落成，9 月举办首届中国—亚欧博览会。' },
      { use: 'transition', level: 'light', label: '老南站客流分流与片区更新', region: 'shayibake_c',
        close: { y: 2016, m: 8, title: '主客运功能转场乌鲁木齐站', desc: '乌鲁木齐站全面投运后，多数动车与普速列车逐步调整至新站，老火车南站商贸区面临转型。' },
        renew: { y: 2019, m: 6, title: '老城商贸与枢纽更新', desc: '火车南站与碾子沟周边依托老城人气转向商业零售与城市更新，重拾活力。' },
        replan: [{ year: 2019, region: 'shayibake_c', plan: 'mix' }],
        why: '2016 年后乌鲁木齐站承担绝大多数铁路客运，老乌鲁木齐南站转为辅助客站并推进片区更新。' },
      { use: 'investWindow', level: 'light', label: '丝绸之路经济带核心区',
        on: { y: 2014, m: 5, title: '丝绸之路经济带核心区建设提速', desc: '随着“一带一路”倡议推进，乌鲁木齐高铁枢纽、地窝堡机场扩建与地铁一期全面开工。' }, years: 8,
        why: '2014 年 3 月乌鲁木齐地铁 1 号线正式开工，同年 11 月兰新高铁新疆段通车。' },
      { use: 'scenic', label: '雅玛里克山、燕儿窝与东山屏障',
        why: '西侧雅玛里克山、南侧燕儿窝与红雁生态区及东侧石人子沟山地为城市生态屏障，地面不可开发。' },
      { use: 'conserve', level: 'light', icon: 'building', label: '二道桥与天山老城街区',
        regions: ['tianshan_c'], guards: ['ur_bazaar', 'ur_hongshan'],
        why: '二道桥国际大巴扎与解放路、中山路老城街巷密集、建筑紧凑，轨道干线宜走地下。' },
      { use: 'finance', flavor: 'cn' },
    ],
    city: '乌鲁木齐', festivals: ['spring', 'lantern', 'midautumn', 'guoqing', 'ramadan'],
    riverName: '水磨河与和平渠', hsrYear: 2014,
    stages: [[2007, '河谷扩张与老城改造'], [2014, '亚欧会展与 BRT 时代'], [2019, '高铁枢纽与地铁破冰']], stageLast: '国际航空枢纽与多中心',
    eras: [
      { id: 'ur-e1', from: 2000, name: '河谷扩张与老城改造', tag: '史实',
        summary: '史实：2000 年的乌鲁木齐尚无地铁，城市依托南北向河滩快速路与友好—北京路走廊发展；2003 年新疆国际大巴扎落成，2007 年米东区设立。估算：人口与岗位集中在天山老城、友好商圈与小西沟—铁路局轴线。',
        grow: { pop: { tianshan_c: 0.85, shayibake_c: 1.15, xinshi_s: 1.5, shuimogou_c: 1.35, midong: 1.35, xinshi_n: 1.4 },
          jobs: { tianshan_c: 1.1, shayibake_c: 1.25, xinshi_s: 1.6, shuimogou_c: 1.35, midong: 1.25 } },
        demand: { decayHW: 0.96 },
        corridors: [{ a: 'xinshi_s', b: 'tianshan_c', f: 1.3 }, { a: 'shayibake_c', b: 'tianshan_c', f: 1.2 }],
        goals: [{ id: 'ur-g1', type: 'connect', months: 48, reward: 32000, title: '友好—南门老城纵贯线', desc: '从二道桥、南门经北门至八楼友好商圈是全城最繁忙的南北通勤干道，冬季风雪天拥堵尤为突出。连接二道桥、南门、北门与八楼。', anchors: [sa('二道桥'), sa('南门'), sa('北门'), sa('八楼')].filter(Boolean) }] },
      { id: 'ur-e2', from: 2007, name: '亚欧会展与城北扩张', tag: '史实',
        summary: '史实：2009 年地窝堡机场 T3 投用，2011 年首届亚欧博览会开幕、主城 BRT 快速公交成网，2012 年经开区高铁片区全面开工。估算：城北新市区、会展片区与城西高铁经开区成为增长主力。',
        grow: { pop: { tianshan_c: 0.75, xinshi_s: 1.4, xinshi_n: 1.65, huizhan: 1.75, gaotie: 1.7, midong: 1.5, toutunhe: 1.4 },
          jobs: { xinshi_s: 1.5, gaotie: 1.9, huizhan: 1.85, shuimogou_c: 1.35, midong: 1.35 } },
        relocate: { pop: { tianshan_c: 0.0003 } },
        demand: { sh: 1.06, lz: 1.1, decayHW: 1.05 },
        corridors: [{ a: 'xinshi_n', b: 'xinshi_s', f: 1.25 }, { a: 'huizhan', b: 'shuimogou_c', f: 1.25 }, { a: 'gaotie', b: 'shayibake_c', f: 1.2 }] },
      { id: 'ur-e3', from: 2014, name: '高铁枢纽与地铁破冰', tag: '史实',
        summary: '史实：2014 年兰新高铁新疆段通车，2016 年乌鲁木齐站全面启用，2018—2019 年地铁 1 号线全线贯通三屯碑至国际机场，新疆步入地铁时代。估算：高铁片区与机场轴线成为全城高强度客流通道。',
        grow: { pop: { gaotie: 1.8, toutunhe: 1.65, huizhan: 1.65, xinshi_n: 1.55, midong: 1.5, tianshan_c: 0.7 },
          jobs: { gaotie: 2.0, huizhan: 1.75, xinshi_s: 1.45, xinshi_n: 1.4, toutunhe: 1.45 } },
        demand: { sh: 1.1, lz: 1.15, decayHW: 1.1 },
        corridors: [{ a: 'gaotie', b: 'xinshi_s', f: 1.3 }, { a: 'xinshi_n', b: 'tianshan_c', f: 1.25 }, { a: 'toutunhe', b: 'gaotie', f: 1.25 }] },
      { id: 'ur-e4', from: 2019, name: '国际航空枢纽与多中心', tag: '史实',
        summary: '史实：乌鲁木齐国际机场改扩建（北航站区与第二/三跑道）推进，2025 年北航站区投运；白鸟湖、观园路高校园区与米东新城持续完善。估算：主城与高铁、机场、会展、米东形成多极网络出行。',
        grow: { pop: { toutunhe: 1.6, huizhan: 1.55, midong: 1.55, gaotie: 1.45, xinshi_n: 1.45 },
          jobs: { gaotie: 1.6, huizhan: 1.55, xinshi_n: 1.5, toutunhe: 1.45, midong: 1.4 } },
        demand: { lz: 1.15, decayHW: 1.12 },
        corridors: [{ a: 'midong', b: 'huizhan', f: 1.25 }, { a: 'midong', b: 'xinshi_s', f: 1.2 }, { a: 'gaotie', b: 'huizhan', f: 1.2 }] },
      { id: 'ur-e5', from: 2027, name: '模拟未来', tag: '模拟',
        summary: '模拟：此后人口、道路与区域变化按模型推演，不代表真实历史。',
        grow: { pop: { midong: 1.4, toutunhe: 1.4, huizhan: 1.35, xinshi_n: 1.3 }, jobs: { gaotie: 1.35, huizhan: 1.35, xinshi_n: 1.3 } },
        demand: { lz: 1.12, decayHW: 1.1 }, corridors: [{ a: 'midong', b: 'xinshi_n', f: 1.15 }] },
    ],
    // 乌鲁木齐地窝堡国际机场跑道（旧 07/25 跑道 + 2025 北航站区新增平行跑道）
    runways: [
      { a: ll(43.9048, 87.4525), b: ll(43.9098, 87.4970), from: 2000 },
      { a: ll(43.9225, 87.4500), b: ll(43.9275, 87.4950), from: 2025.3 },
    ],
    linkRoadYears: true,
    regions: [
      // 机场与山地生态区
      { id: 'ur_airport', name: '乌鲁木齐地窝堡国际机场', poly: AIR_POLY, open: null, hub: true, empty: true, lockNote: '机场用地不开发；范围内可地下设站', note: '西北重要国际航空枢纽，2009 年 T3、2025 年北航站区投用（史实）' },
      { id: 'yamalike', name: '雅玛里克山森林公园', poly: YAMALIKE, scenic: true, relief: 120, open: null, note: '城区西侧山地森林公园（史实）：不可开发' },
      { id: 'yanerwo', name: '燕儿窝与红雁生态区', streets: ['燕儿窝街道', '红雁街道'], scenic: true, relief: 80, open: null, note: '城南水源与山地生态屏障（史实）：不可开发' },
      { id: 'shuimogou_m', name: '石人子沟与东山山地', streets: ['石人子沟街道'], scenic: true, relief: 140, open: null, note: '城东博格达前山丘陵带（史实）：不可开发' },
      { id: 'hongshan_p', name: '红山公园', geo: { park: '红山公园' }, park: true, open: 2000 },
      // 主城与各功能新区
      { id: 'tianshan_c', name: '天山老城（大小西门·大巴扎）', streets: ['二道桥街道', '解放北路街道', '解放南路街道', '新华北路街道', '新华南路街道', '团结路街道', '胜利路街道', '和平路街道', '东门街道', '幸福路街道', '青年路街道'], open: 2000, plan: 'oldmix', note: '乌鲁木齐历史商贸文化核心、中山路与国际大巴扎所在（史实）' },
      { id: 'tianshan_e', name: '天山东部（大湾·黑甲山）', streets: ['大湾街道', '黑甲山街道', '延安路街道', '赛马场街道', '东泉路街道', '南湾街街道'], district: ['天山区'], open: 2000, plan: 'res', note: '天山区东南部高密度居住片区（史实）' },
      { id: 'shayibake_c', name: '沙依巴克（友好·碾子沟·南站）', streets: ['友好北路街道', '友好南路街道', '长江路街道', '扬子江路街道', '和田街街道', '火车南站片区', '红庙子街道', '八一街道', '炉院街街道', '平顶山街道', '环卫路街道'], open: 2000, plan: 'mix', note: '友好商圈、农大与老火车南站所在（史实）' },
      { id: 'shayibake_w', name: '西山与仓房沟', streets: ['仓房沟街道', '雅玛里克山街道', '骑马山街道', '西山街道', '西山农牧场'], district: ['沙依巴克区'], open: 2004, plan: 'res', note: '沙依巴克西南部居住与物流片区（史实）' },
      { id: 'shuimogou_c', name: '水磨沟与南湖片区', streets: ['南湖北路街道', '南湖南路街道', '新民路街道', '水磨沟街道', '六道湾街道', '七道湾街道', '苇湖梁街道', '水塔山街道', '振安街街道', '华光街街道', '榆树沟街道'], open: 2000, plan: 'mix', note: '市政府南湖广场与水磨沟老工业转型居住带（史实）' },
      { id: 'huizhan', name: '国际会展与观园路片区', streets: ['龙盛街街道', '八道湾街道', '芦草沟乡'], district: ['水磨沟区'], open: 2008, plan: 'newtown', note: '新疆国际会展中心、奥体中心与高校新校区（史实）' },
      { id: 'xinshi_s', name: '高新区与铁路局（新市南）', streets: ['北京路街道', '高新街街道', '长春中路街道', '银川路街道', '鲤鱼山街道', '石油新村街道', '二工街道', '二工乡', '喀什东路街道', '杭州路街道', '南纬路街道', '八家户片区', '百园路街道'], open: 2000, plan: 'tech', note: '北京路商务轴、小西沟、铁路局与高新产业核心（史实）' },
      { id: 'xinshi_n', name: '城北新区（三工·迎宾路·安宁渠）', streets: ['三工街道', '迎宾路街道', '机场街道', '正扬路街道', '地窝堡乡', '安宁渠镇', '青格达湖乡', '六十户乡'], district: ['新市区'], open: 2004, plan: 'newtown', note: '临空经济区、植物园以北新城与城北住区（史实）' },
      { id: 'gaotie', name: '高铁片区与经开区核心', streets: ['高铁街道', '中亚南路街道', '中亚北路街道', '嵩山街街道', '火车西站街道', '北站东路街道', '北站西路街道', '友谊路街道'], open: 2006, plan: 'cbd', note: '围绕乌鲁木齐站与万达绿地崛起的高铁商务区（史实）' },
      { id: 'toutunhe', name: '白鸟湖与头屯河', streets: ['白鸟湖街道', '头屯河街道', '王家沟街道', '西湖街道', '两河片区', '头屯河农场', '三坪农场', '五一农场', '一〇四团'], district: ['头屯河区', '第十二师'], open: 2008, plan: 'resind', note: '经开区西部装备制造、国际陆港区与白鸟湖新区（史实）' },
      { id: 'midong', name: '米东区（古牧地·卡子湾·石化）', district: ['米东区'], open: 2002, plan: 'resind', note: '城北大型产业与居住新区（史实）' },
      { id: 'changji_e', name: '乌昌衔接带', district: ['昌吉市', '五家渠市', '达坂城区'], open: 2010, plan: 'res', note: '乌昌同城化西缘衔接片区（史实）' },
    ],
    defaultRegion: { id: 'outer', name: '城郊片区', open: 2008, plan: 'res', sim: true },
    plans: CM.DATA.plans,
    // 2000 年人口与就业中心（估算，人/km²；总人口约 208 万）
    centers: [
      atSt('南门', 43.7902, 87.6179, { pop: 36000, jobs: 82000, r: 1.5 }),
      atSt('北门', 43.8005, 87.6185, { pop: 34000, jobs: 76000, r: 1.4 }),
      atSt('二道桥', 43.7788, 87.6142, { pop: 36000, jobs: 58000, r: 1.4 }),
      atSt('友好', 43.8232, 87.5857, { pop: 34000, jobs: 74000, r: 1.5 }),
      atSt('八楼', 43.8332, 87.5822, { pop: 30000, jobs: 54000, r: 1.4 }),
      atSt('小西沟', 43.8594, 87.5633, { pop: 28000, jobs: 58000, r: 1.5 }),
      atSt('铁路局', 43.8693, 87.5591, { pop: 32000, jobs: 64000, r: 1.6 }),
      atSt('南湖广场', 43.8205, 87.6108, { pop: 28000, jobs: 48000, r: 1.5 }),
      atSt('碾子沟', 43.7930, 87.5933, { pop: 30000, jobs: 42000, r: 1.4 }),
      atSt('乌鲁木齐南', 43.7791, 87.5832, { pop: 26000, jobs: 36000, r: 1.5 }),
      atSt('农业大学', 43.8124, 87.5696, { pop: 26000, jobs: 32000, r: 1.4 }),
      atSt('新疆大学', 43.7678, 87.6112, { pop: 28000, jobs: 28000, r: 1.4 }),
      atSt('植物园', 43.8898, 87.5452, { pop: 22000, jobs: 22000, r: 1.6 }),
      atSt('乌鲁木齐', 43.8394, 87.5262, { pop: 12000, jobs: 18000, r: 1.6 }),
      atSt('会展中心', 43.8750, 87.6240, { pop: 12000, jobs: 16000, r: 1.6 }),
      atSt('米泉', 43.9979, 87.6347, { pop: 20000, jobs: 22000, r: 2.0 }),
      atSt('石化厂', 43.9544, 87.7072, { pop: 14000, jobs: 26000, r: 1.6 }),
      atSt('头屯河', 43.8888, 87.4044, { pop: 12000, jobs: 18000, r: 1.6 }),
    ],
    rural: { pop: 110, jobs: 25 },
    roadYears: {
      '乌鲁木齐绕城高速': 2016, '东一环路': 2014, '北一环路': 2014, '二环路': 2017,
      '外环路高架': 2005, '克拉玛依路高架': 2013, '西山快速路': 2014, '东进场路高架': 2018,
      '京新高速': 2017, '连霍高速': 2002, '乌昌快速路': 2008, '河滩快速路': 2000,
    },
    bridgeYears: { '万盛大桥': 2015, '西大桥': 2000, '五一大桥': 2000 },
    bridgeDefaultYear: 2000, tunnelDefaultYear: 2012,
    railYears: { '兰新客专线': 2014.88 },
    simRoads: [],
    landmarks: [
      Object.assign(at(43.7782, 87.6145), { id: 'ur_bazaar', name: '新疆国际大巴扎', w: 180, d: 140, year: 2003, kind: 'traditional', h: 80 }),
      Object.assign(at(43.8035, 87.6062), { id: 'ur_hongshan', name: '红山塔', w: 28, d: 28, year: 1788, kind: 'tower', h: 36 }),
      Object.assign(at(43.8394, 87.5262), { id: 'ur_station', name: '乌鲁木齐站', w: 380, d: 150, year: 2016.6, kind: 'rail', h: 46 }),
      Object.assign(at(43.7791, 87.5832), { id: 'ur_south_st', name: '乌鲁木齐南站', w: 200, d: 80, year: 1962, kind: 'rail', h: 30 }),
      Object.assign(at(43.8750, 87.6240), { id: 'ur_expo', name: '新疆国际会展中心', w: 280, d: 170, year: 2011.6, kind: 'hall', h: 44 }),
      Object.assign(at(43.8225, 87.5842), { id: 'ur_museum', name: '新疆维吾尔自治区博物馆', w: 160, d: 110, year: 2005, kind: 'museum', h: 32 }),
      Object.assign(at(43.8205, 87.6108), { id: 'ur_nanhu', name: '南湖市民广场', w: 220, d: 140, year: 2002, kind: 'hall', h: 32 }),
      Object.assign(at(43.7975, 87.6152), { id: 'ur_zhongtian', name: '中天广场大厦', w: 72, d: 72, year: 2006, kind: 'skyscraper', h: 229 }),
      Object.assign(at(43.8452, 87.5305), { id: 'ur_greenland', name: '益天洋绿地中心', w: 80, d: 80, year: 2019, kind: 'skyscraper', h: 258 }),
      Object.assign(at(43.8902, 87.6685), { id: 'ur_aoti', name: '乌鲁木齐奥体中心', w: 300, d: 220, year: 2021, kind: 'stadium', h: 48 }),
      Object.assign(at(43.7678, 87.6112), { id: 'ur_xju', name: '新疆大学（红湖校区）', w: 200, d: 130, year: 1924, kind: 'campus', h: 28 }),
      Object.assign(at(43.8124, 87.5696), { id: 'ur_xjau', name: '新疆农业大学', w: 170, d: 120, year: 1952, kind: 'campus', h: 26 }),
    ],
    facilities: [
      // 图内国际机场：乌鲁木齐地窝堡国际机场（含 T2/T3 与 2025 北航站区）
      { id: 'ur_urc', n: '乌鲁木齐地窝堡国际机场', t: 'air', at: ll(43.9012, 87.4720), rw: [ll(43.9048, 87.4525), ll(43.9098, 87.4970)],
        pax: [[2000, 0.55], [2005, 1.2], [2009.8, 2.1], [2015, 5.1], [2019, 6.6], [2020.2, 3.0], [2023, 6.9], [2025.4, 8.8], [2030, 11.0]],
        note: '中国西部核心国际航空枢纽，2009 年 T3、2025 年北航站区投运（史实）；客流为估算。' },
      // 铁路枢纽
      { id: 'ur_station_f', n: '乌鲁木齐站（高铁站）', t: 'rail', lm: 'ur_station', y0: [2016, 8],
        pax: [[2016.6, 4.8], [2018, 7.6], [2019, 9.2], [2020.2, 3.2], [2023, 9.8], [2030, 12.5]],
        note: '2016 年 8 月全面投入运营，接入兰新高铁，是全疆最大铁路枢纽（史实）；客流为估算。' },
      { id: 'ur_south_f', n: '乌鲁木齐南站', t: 'rail', lm: 'ur_south_st',
        pax: [[2000, 3.8], [2008, 5.5], [2014.8, 6.8], [2016.8, 3.0], [2019, 2.4], [2023, 2.2], [2030, 2.4]],
        note: '老牌铁路客运枢纽，2016 年高铁新客站启用后客流逐步分流（史实）；客流为估算。' },
      // 高校
      { id: 'ur_xju_f', n: '新疆大学（红湖校区）', t: 'uni', lm: 'ur_xju', w: 0.048 },
      { id: 'ur_xjau_f', n: '新疆农业大学', t: 'uni', lm: 'ur_xjau', w: 0.036 },
      { id: 'ur_xjmu', n: '新疆医科大学', t: 'uni', at: stAt('医学院', 43.8382, 87.5817), w: 0.036 },
      { id: 'ur_xjufe', n: '新疆财经大学', t: 'uni', at: ll(43.8768, 87.5592), w: 0.03 },
      { id: 'ur_xjnu', n: '新疆师范大学（温泉校区）', t: 'uni', at: ll(43.8368, 87.6692), y0: [2013, 9], w: 0.032 },
      // 医院
      { id: 'ur_hosp1', n: '新疆医科大学第一附属医院', t: 'hosp', at: ll(43.8415, 87.5810), w: 0.042 },
      { id: 'ur_hosp2', n: '自治区人民医院', t: 'hosp', at: ll(43.7920, 87.6245), w: 0.038 },
      { id: 'ur_hosp3', n: '自治区中医医院', t: 'hosp', at: ll(43.7980, 87.5990), w: 0.03 },
      // 商圈与商务
      { id: 'ur_daximen', n: '大小西门—中山路商圈', t: 'shop', at: stAt('南门', 43.7902, 87.6179), w: 0.068 },
      { id: 'ur_youhao', n: '友好—美美商圈', t: 'shop', at: stAt('友好', 43.8232, 87.5857), w: 0.065 },
      { id: 'ur_tieluju', n: '铁路局—汇嘉时代商圈', t: 'shop', at: stAt('铁路局', 43.8693, 87.5591), w: 0.06 },
      { id: 'ur_gaotie_cbd', n: '高铁片区—万达商务区', t: 'cbd', lm: 'ur_greenland', y0: [2016, 8], w: [[2016.6, 0.045], [2022, 0.07]] },
      { id: 'ur_nanhu_cbd', n: '南湖行政商务区', t: 'cbd', lm: 'ur_nanhu', w: 0.05 },
      // 景区与场馆
      { id: 'ur_bazaar_t', n: '新疆国际大巴扎', t: 'scenic', lm: 'ur_bazaar', y0: [2003, 6], tour: true, w: 0.025 },
      { id: 'ur_hongshan_t', n: '红山公园', t: 'park', lm: 'ur_hongshan', tour: true, w: 0.015 },
      { id: 'ur_museum_t', n: '新疆维吾尔自治区博物馆', t: 'scenic', lm: 'ur_museum', y0: [2005, 9], tour: true, w: 0.016 },
      { id: 'ur_botan_t', n: '乌鲁木齐市植物园', t: 'park', at: stAt('植物园', 43.8898, 87.5452), tour: true, w: 0.012 },
      { id: 'ur_expo_v', n: '新疆国际会展中心', t: 'venue', lm: 'ur_expo', y0: [2011, 8], w: 0.016, note: '2011 年启用，承办中国—亚欧博览会（史实）。' },
      { id: 'ur_aoti_v', n: '乌鲁木齐奥体中心', t: 'stadium', lm: 'ur_aoti', y0: [2021, 5], w: 0.014 },
      { id: 'ur_sports_v', n: '新疆体育中心', t: 'stadium', at: stAt('体育中心', 43.8796, 87.5521), y0: [2005, 8], w: 0.012 },
    ],
    districtLabels: [],
    tourism: [[2000, 1], [2003.3, 0.7], [2004, 1.25], [2008, 1.7], [2011, 2.3], [2015, 3.1], [2019, 4.6], [2020.2, 1.4], [2021, 2.9], [2022.8, 1.4], [2023, 4.8], [2030, 5.4], [2040, 5.8]],
    bg: { name: '城际铁路', share: [[2000, 0]], speed: [[2000, 70]], wait: [[2000, 20]], maxShare: 0.8, waitCap: 35,
      fares: { rail: [[2014, 6], [2025, 8], [2040, 10]] }, lines: BG_LINES },
    events: [
      { y: 2000, m: 1, tag: '史实', title: '2000 年的乌鲁木齐', desc: '地图范围约 208 万人（估算）。天山北麓的河谷城市尚无地铁，友好路与河滩路承担了全城南北主客流，冬季降雪期间地面公交压力沉重。' },
      { y: 2003, m: 6, tag: '史实', title: '新疆国际大巴扎落成开业', desc: '二道桥新疆国际大巴扎盛大开业，成为丝路文旅地标与老城商贸热点。' },
      { y: 2007, m: 8, tag: '史实', title: '米东区正式挂牌成立', desc: '原米泉市与东山区合并组建米东区，城北发展空间进一步打开。', fx: { grow: { region: 'midong', pop: 1.35, jobs: 1.35, years: 8 } } },
      { y: 2009, m: 10, tag: '史实', title: '地窝堡国际机场 T3 航站楼投用', desc: '新建 3 号航站楼投入使用，乌鲁木齐迈向亚欧航空门户枢纽。' },
      { y: 2011, m: 9, tag: '史实', title: '首届中国—亚欧博览会开幕', desc: '新疆国际会展中心启用并举办首届亚欧博览会，水磨沟北部会展新城迅速兴起。', fx: { grow: { region: 'huizhan', pop: 1.45, jobs: 1.5, years: 8 } } },
      { y: 2014, m: 11, tag: '史实', title: '兰新高铁新疆段通车', desc: '11 月 16 日兰新高铁新疆段开通运营，全疆进入高速铁路时代。' },
      { y: 2016, m: 8, tag: '史实', title: '乌鲁木齐站（高铁站）全面启用', desc: '8 月 12 日新疆规模最大的高铁综合枢纽正式投运，经开区高铁片区人气激增。', fx: { grow: { region: 'gaotie', pop: 1.5, jobs: 1.6, years: 8 } } },
      { y: 2018, m: 10, tag: '史实', title: '史实背景：地铁 1 号线北段试运营', desc: '八楼至国际机场段通车，新疆维吾尔自治区迎来第一条地铁，翌年 6 月贯通至三屯碑。' },
      { y: 2020, m: 2, tag: '史实', title: '新冠疫情', desc: '疫情期间校园、景区与航线阶段性停摆，客流大幅回落。', fx: { demand: { hw: 0.6, sc: 0.4, sh: 0.6, lz: 0.35, hub: 0.3, months: 2, fade: 1 } } },
      { y: 2022, m: 8, tag: '史实', title: '本地阶段性疫情防控', desc: '受疫情反复影响，主城实行阶段性管控措施，地面与轨道出行显著回落。', fx: { demand: { hw: 0.55, sc: 0.4, sh: 0.55, lz: 0.3, hub: 0.35, months: 2, fade: 1 } } },
      { y: 2025, m: 4, tag: '史实', title: '乌鲁木齐国际机场北航站区投运', desc: '现代化北航站区与新跑道全面投用，机场吞吐能力与西向国际航网迈上新台阶。' },
      { y: 2027, m: 1, tag: '模拟', title: '进入模拟发展阶段', desc: '此后人口、道路与区域变化按模拟规则推演，不代表真实历史。' },
    ],
    histTasks: [
      { id: 'ur1', appear: [2000, 1], deadline: [2010, 12], type: 'connect', reward: 40000, title: '天山老城南北主轴', desc: '三屯碑、大巴扎、南门与北门是老城最稠密的居住与商业廊道，早晚公交排成长龙。连接三屯碑、二道桥、南门、北门与新兴街。', anchors: [sa('三屯碑'), sa('二道桥'), sa('南门'), sa('北门'), sa('新兴街')] },
      { id: 'ur2', appear: [2002, 1], deadline: [2012, 12], type: 'connect', reward: 42000, title: '友好—北京路高新中轴', desc: '从老城向北穿过友好、八楼、小西沟到铁路局是全市客流最密集的商务通勤走廊。连接北门、八楼、小西沟与铁路局。', anchors: [sa('北门'), sa('八楼'), sa('小西沟'), sa('铁路局')] },
      { id: 'ur3', appear: [2005, 1], deadline: [2016, 12], type: 'connect', reward: 46000, title: '直通地窝堡国际机场', desc: '地窝堡机场吞吐量屡创新高，经迎宾路进城遇雪天极易延误。连接铁路局、植物园、三工、大地窝堡与国际机场。', anchors: [sa('铁路局'), sa('植物园'), sa('三工'), sa('大地窝堡'), sa('国际机场')] },
      { id: 'ur4', appear: [2003, 1], deadline: [2013, 12], type: 'connect', reward: 36000, title: '老火车南站与碾子沟', desc: '乌鲁木齐南站与碾子沟长途客运枢纽承担着全疆进出城大客流。连接南门、碾子沟与乌鲁木齐南。', anchors: [sa('南门'), sa('碾子沟'), sa('乌鲁木齐南')] },
      { id: 'ur5', appear: [2009, 1], deadline: [2018, 12], type: 'connect', reward: 42000, title: '南湖广场与国际会展', desc: '南湖市民广场与新疆国际会展中心人气迅速汇聚，水磨沟北部亟需轨道支撑。连接新兴街、南湖广场、南湖北路与会展中心。', anchors: [sa('新兴街'), sa('南湖广场'), sa('南湖北路'), sa('会展中心')] },
      { id: 'ur6', appear: [2010, 1], deadline: [2020, 12], type: 'coverage', target: 0.24, reward: 46000, title: '覆盖天山北麓主城', desc: '步行 15 分钟可到达地铁站的人口不低于全图人口的 24%。' },
      { id: 'ur7', appear: [2013, 1], deadline: [2021, 12], type: 'connect', reward: 46000, title: '接入高铁乌鲁木齐站', desc: '乌鲁木齐站全面投运后，高铁与经开区成为新的客流引擎。连接八楼、九家湾、乌鲁木齐与华山街。', anchors: [sa('八楼'), sa('九家湾'), sa('乌鲁木齐'), sa('华山街')] },
      { id: 'ur8', appear: [2012, 1], deadline: [2022, 12], type: 'connect', reward: 40000, title: '东西横向联络走廊', desc: '农业大学、马料地、王家梁与南湖北路之间东西向公交绕行严重。连接农业大学、马料地、王家梁与南湖北路。', anchors: [sa('农业大学'), sa('马料地'), sa('王家梁'), sa('南湖北路')] },
      { id: 'ur9', appear: [2018, 1], deadline: [2026, 12], type: 'connect', reward: 45000, title: '衔接机场北航站区', desc: '新建国际机场北航站区启用后，临空片区与三工方向客流激增。连接三工、宣仁墩、国际机场东与国际机场北。', anchors: [sa('三工'), sa('宣仁墩'), sa('国际机场东'), sa('国际机场北')] },
      { id: 'ur10', appear: [2014, 1], deadline: [2025, 12], type: 'connect', reward: 48000, title: '北拓米东新城', desc: '米东区古牧地与卡子湾有大量通勤人口往返市区，米东南路早晚拥堵。连接会展中心与米泉。', anchors: [sa('会展中心'), sa('米泉')] },
    ].map(function (t) { if (t.anchors) t.anchors = t.anchors.filter(Boolean); return t; }),
    dynTasks: [
      { id: 'urd1', from: [2004, 1], to: [2018, 12], type: 'connect', months: 36, reward: 28000, title: '新疆大学与老城南段', desc: '新疆大学红湖校区、二道桥与三屯碑一带学生和居民密集。连接新疆大学、二道桥与三屯碑。', anchors: [sa('新疆大学'), sa('二道桥'), sa('三屯碑')] },
      { id: 'urd2', from: [2008, 1], to: [2022, 12], type: 'connect', months: 36, reward: 30000, title: '高新文体与图书馆轴', desc: '新疆图书馆、中营工与新疆体育中心串联起北京路核心文体带。连接新疆图书馆、中营工与体育中心。', anchors: [sa('新疆图书馆'), sa('中营工'), sa('体育中心')] },
      { id: 'urd3', from: [2014, 1], to: [2025, 12], type: 'connect', months: 36, reward: 34000, title: '西延白鸟湖经开区', desc: '经开区白鸟湖新区与金湖路住宅产业迅速成长，往返高铁站需求迫切。连接乌鲁木齐、二工西与金湖路。', anchors: [sa('乌鲁木齐'), sa('二工西'), sa('金湖路')] },
    ].map(function (t) { t.anchors = t.anchors.filter(Boolean); return t; }),
    taskNote: '历史主题任务参考乌鲁木齐 2000 年起的发展需求（天山老城中轴、友好—北京路走廊、地窝堡机场与北航站区、乌鲁木齐高铁站、会展中心、横向联络与米东北拓），不要求照搬真实线位。',
    scenarios: [
      { id: 'ur-sc1', theme: '乌鲁木齐：临空快线', title: '直抵天山国际机场', type: 'budgetConnect', from: [2008, 1], to: [2024, 12], months: 60, rewardMonths: 3, budgetX: 1.65,
        anchors: [['铁路局', 3], ['三工', 3], ['国际机场', 3]],
        desc: '地窝堡国际机场紧邻主城西北，冬季降雪常令地面高速受阻。在有限预算内修通铁路局经三工直抵国际机场的轨道线。',
        tips: ['合理兼顾植物园、三工等沿线大客流住区', '机场外围部分区段可权衡高架与地下造价', '在铁路局与南北主轴换乘可放大全网辐射'] },
      { id: 'ur-sc2', theme: '乌鲁木齐：天山老城', title: '丝路古城核心', type: 'regionCov', from: [2002, 1], to: [2025, 12], months: 60, rewardMonths: 3,
        regions: ['tianshan_c'], areaName: '天山老城（大小西门·大巴扎）', target: 0.55,
        desc: '天山老城街巷密集、大巴扎与中山路商贸兴旺。让天山老城至少 55% 的居民步行即可到达地铁站。',
        tips: ['南北主干线贯通二道桥、南门与北门', '东西向支线或换乘线补齐解放路与新华路两侧盲区', '避开红山与雅玛里克山陡坡地形'] },
    ],
    dataNote: [
      ['真实地理', 'hist', '水系、道路与高架快速路、铁路、公园与山地、行政区划街道及地名来自 OpenStreetMap（© OpenStreetMap 贡献者，ODbL 1.0；Overpass 按范围下载，清洗双语地名为简体中文），按 250 m 网格投影。'],
      ['史实参考', 'hist', '国际大巴扎、米东区设立、地窝堡机场 T3 与北航站区、首届亚欧博览会、兰新高铁乌鲁木齐站与地铁 1 号线开通年份。'],
      ['估算', 'est', '2000 年人口与就业分布、人口增长曲线、旅游淡旺季、机场与火车站客流、造价、拨款、票价与地图范围 GDP。'],
      ['模拟', 'sim', '2026 年之后的发展、居民出行选择、道路拥堵、客流与财政结果。真实的乌鲁木齐地铁不会自动出现。'],
      ['', '', '本图为非商业社区扩展地图，模拟结果不得作为真实乌鲁木齐交通规划预测。'],
    ],
    lineColorsNice: ['#0088ce', '#e4002b', '#00a651', '#f39800', '#7a4b9c', '#00a6d6', '#e4007f', '#b5a280', '#2a66c2', '#8b5a2b'],
  };

  data.places = (G.places || []).map(function (p) { return [p[0], p[1], p[2], p[3]]; });
  for (const lm of data.landmarks) lm.real = true;

  (CM.MAP_LIST = CM.MAP_LIST || []).push({
    id: 'ur', name: '乌鲁木齐', title: '乌鲁木齐 · 2000', sub: '真实地理 · 2000 年起 · 人民币 · 社区扩展',
    desc: '从 2000 年尚无地铁的乌鲁木齐开始：南倚天山余脉与雅玛里克山，城市沿着河滩路与北京路一路向北伸展。你要在天山老城、友好商圈与铁路局画下南北大动脉，直通图内的地窝堡国际机场与 2016 年启用的兰新高铁乌鲁木齐站，并将线网延伸至会展新城、白鸟湖经开区与米东。',
    facts: [['范围', '38 km × 40 km'], ['起始', '2000 年'], ['人口', '约 208 万'], ['货币', '人民币（元）'], ['模式', '经营挑战 / 自由建造']],
    modes: ['challenge', 'free'], kind: 'real', mapVersion: 1,
    region: '中国内地', tagline: '天山北麓，从丝路古城到亚欧枢纽', difficulty: 2, tags: ['无地铁开局', '轴向河谷', '图内机场', '社区扩展'],
    intro: '2000 年的乌鲁木齐尚无地铁。西侧雅玛里克山、南侧燕儿窝与东侧石人子沟合围出南北舒展的天山北麓河谷，大巴扎、南门、友好商圈与北京路高新区沿南北轴线紧密相连。接下来的二十多年，国际大巴扎落成、米东区设立、亚欧博览会会展新城崛起、兰新高铁乌鲁木齐站与地窝堡机场北航站区相继投用。你要在严寒与风沙气候的西北枢纽织就高效地下轨道网，串联老城、高铁、机场与南北新城。',
    features: [
      ['building', '天山北麓南北中轴', '“南控北扩”格局鲜明，大巴扎、南门、友好、小西沟、铁路局与城北新城一脉相连'],
      ['plane', '图内地窝堡国际机场（多期扩建）', '机场紧邻主城西北，含 T2/T3 与 2025 北航站区双跑道演化，可一线直通航站楼'],
      ['factory', '高铁经开、会展与米东新城', '2011 国际会展中心、2016 乌鲁木齐高铁站与白鸟湖、米东区按年份接力成长'],
      ['camera', '丝路文旅与民俗节庆', '国际大巴扎与红山迎来夏秋旅游高峰，叠加春节、国庆与斋月彩灯等本地节日装饰'],
    ],
    highlights: [[2000, '河谷老城与无地铁开局'], [2003, '新疆国际大巴扎开业'], [2007, '米东区挂牌成立'], [2009, '地窝堡机场 T3 航站楼投用'], [2011, '首届中国—亚欧博览会'], [2016, '乌鲁木齐高铁站全面启用'], [2018, '地铁 1 号线通车（史实背景）'], [2025, '国际机场北航站区投运']],
    geo: G, data: data,
    econ: { devOffset: -8, money: 1 },
    cfg: {
      W: 152, H: 160, ZONE: 4, START: { y: 2000, m: 1, d: 1, minute: 360 },
      growth: Object.assign({}, CM.CFG.growth, {
        popCurve: [[2000, 2.08e6], [2005, 2.45e6], [2010, 2.95e6], [2015, 3.45e6], [2020, 3.90e6], [2023, 4.08e6], [2030, 4.40e6], [2050, 4.75e6], [2300, 4.90e6]],
        histEnd: 2026,
        jobsRatio: [[2000, 0.50], [2005, 0.51], [2010, 0.52], [2015, 0.53], [2020, 0.54], [2040, 0.55]],
      }),
      money: { code: 'CNY', unit: '元', wan: '万元', yi: '亿元', sym: '¥' },
      econBase: 2000,
      cost: Object.assign({}, CM.CFG.cost, {
        trackPerKm: { underground: 25500, surface: 5400, elevated: 10800 },
        riverPerKm: { underground: 36000, surface: 16000, elevated: 19000 },
        hillPerKm: 9500, protectedPerKm: 6000,
        station: { underground: { S: 13500, M: 21000, L: 33000 }, elevated: { S: 6800, M: 10500, L: 15500 }, surface: { S: 4200, M: 6800, L: 9800 } },
        demolishPerCell: 28000,
      }),
      ops: Object.assign({}, CM.CFG.ops, { carKmCost: 0.0011, stationDaily: { S: 1.8, M: 3.1, L: 5.5 } }),
      fareDefault: { mode: 'flat', flat: 2 }, fareRange: { min: 0, max: 10, step: 0.1, scale: true },
      economy: Object.assign({}, CM.CFG.economy, {
        startFunds: 185000,
        grantBase: [[2000, 9800], [2005, 17500], [2010, 36000], [2014, 62000], [2018, 86000], [2020, 95000], [2025, 92000], [2030, 102000], [2050, 128000]],
        debtLimit: -135000, rewardScale: 0.92,
      }),
      macro: {
        area: '地图范围（天山、沙依巴克、新市高新、水磨沟、经开区头屯河与米东区核心）', region: '中国内地',
        gdp0: 2900000, revRatio: [[2000, 0.10], [2010, 0.14], [2020, 0.15], [2040, 0.15]], revElastic: 1.45,
        prod: [[2000, 0.088], [2005, 0.098], [2010, 0.095], [2014, 0.078], [2018, 0.06], [2020, 0.042], [2030, 0.03], [2050, 0.015], [2080, 0.012]],
        infl: 'cn', longRun: { infl: 0.02 }, histEnd: 2026, ref: 'cn',
        struct: { trade: 0.45, fin: 0.35, ind: 0.65, tour: 0.60, prop: 0.50 },
        events: [
          { id: 'wto2001', y: 2001, m: 12, scale: 0.35 },
          { id: 'sars2003', y: 2003, m: 4, scale: 0.25 },
          { id: 'tight2004', y: 2004, m: 4, scale: 0.65 },
          { id: 'gfc2008', y: 2008, m: 9, scale: 0.35 },
          { id: 'stim2008', y: 2008, m: 11, scale: 1.15, desc: '西部大开发与援疆投资加码，高铁、会展与机场扩建全面提速。' },
          { id: 'cnstock2015', y: 2015, m: 6, scale: 0.55 },
          { id: 'trade2018', y: 2018, m: 7, scale: 0.4 },
          { id: 'covid2020', y: 2020, m: 1, scale: 0.9 },
          { id: 'prop2021', y: 2021, m: 9, scale: 0.7 },
          { id: 'cn2022', y: 2022, m: 8, scale: 0.85 },
        ],
      },
    },
    cam: { cx: 70, cy: 108, zoom: 16 },
  });
})(window.CM);
