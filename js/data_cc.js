'use strict';
// 长春 · 2000 场景（社区扩展）。地理来自 OpenStreetMap（geo_cc.js，现代数据），
// 覆盖 44 km × 40 km（朝阳、南关、宽城、二道、绿园、汽开区一汽、高新南区、净月高新与北湖科技开发区），
// 本文件补充 2000 年起的片区开放、地铁与 54 路百年有轨电车/轻轨（tram）双制式、一汽国际汽车城与中车长客集群、
// 新民大街与长影历史风貌保护、2007 第六届亚冬会、2005 龙嘉国际机场东缘接驳、历史事件、本地任务与人民币经营参数。坐标单位为格（250 m）。
(function (CM) {
  const G = CM.GEOS && CM.GEOS.cc; if (!G) return;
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

  // 关键功能多边形（近似真实轮廓，净月潭生态保护区严格位于轻轨站点东侧）
  const XINMIN_OLD = poly([[43.8960, 125.2920], [43.8960, 125.3350], [43.8600, 125.3350], [43.8600, 125.2920]]);
  const JINGYUETAN = poly([[43.8160, 125.4550], [43.8160, 125.5600], [43.7350, 125.5600], [43.7350, 125.4550]]);
  const FAW_AUTO = poly([[43.8680, 125.1350], [43.8680, 125.2580], [43.8000, 125.2580], [43.8000, 125.1350]]);
  const WEST_NEW = poly([[43.8950, 125.1500], [43.8950, 125.2300], [43.8580, 125.2300], [43.8580, 125.1500]]);
  const SOUTH_NEW = poly([[43.8250, 125.2800], [43.8250, 125.3650], [43.7450, 125.3650], [43.7450, 125.2800]]);
  const BEIHU = poly([[44.0300, 125.3300], [44.0300, 125.4450], [43.9580, 125.4450], [43.9580, 125.3300]]);

  // 伊通河东西两岸，用于跨伊通河通勤权重演化
  const WEST_YT = ['xinmin_old', 'chaoyang_c', 'kuancheng_c', 'lvyuan_c', 'faw_auto', 'west_new', 'gaoxin_s', 'south_new'];
  const EAST_YT = ['erdao_c', 'jingkai_r', 'jingyue_r', 'beihu', 'lianhuashan'];
  const ytCorr = function (ew) {
    const out = [];
    for (const a of WEST_YT) for (const b of EAST_YT) out.push({ a: a, b: b, f: ew });
    return out;
  };

  // 背景交通：长吉城际与哈大高铁走廊
  const BG_LINES = [
    { id: 'cc_r_changji', kind: 'rail', name: '长吉城际（长春—龙嘉机场方向）', color: '#2b7a5c', speed: 120, head: [[2000, 50], [2010.99, 22], [2018, 18]],
      stops: [rail('长春', 43.9089, 125.3177), rail('长春东', 43.8959, 125.3703), rail('卡伦', 44.0204, 125.5497)] },
    { id: 'cc_r_hada', kind: 'rail', name: '京哈与哈大高铁（长春西—长春）', color: '#c0392b', speed: 120, head: [[2000, 45], [2012.9, 24], [2018, 20]],
      stops: [rail('长春西', 43.8749, 125.1939), rail('长春', 43.9089, 125.3177), rail('长春北', 43.9598, 125.3398)] },
  ];

  const data = {
    traits: [
      { use: 'cluster', level: 'heavy', star: true, icon: 'factory', label: '中国汽车城与轨道客车基地',
        text: '一汽集团汽车产业基地、高新光电与中车长客高速动车组产业群按年份爆发，拉动大规模跨区厂区通勤',
        towns: [
          { region: 'faw_auto', y: 2003, m: 7, ind: '汽车整车与红旗智造', title: '一汽国际汽车城与新厂区扩能', desc: '一汽红旗、大众与丰田整车及零部件产线在汽开区全面铺开，西城汽车通勤大军蔚为壮观。' },
          { region: 'gaoxin_s', y: 2008, m: 5, ind: '光电与软件研发', title: '高新南区硅谷大街科创集聚', desc: '吉林大学前卫南区周边光电信息、汽车电子与软件研发园区迅速成型。' },
          { region: 'beihu', y: 2012, m: 8, ind: '光电航天与高铁装备', title: '北湖科技开发区与长客基地联动', desc: '长光卫星、中车长客高速列车基地与北湖科创园带动城北高端制造就业跃升。' },
        ],
        why: '长春是中国第一汽车制造厂（一汽）和中车长客股份公司所在地，也是新中国汽车工业与轨道客车工业的摇篮。' },
      { use: 'conserve', level: 'mid', star: true, icon: 'building', label: '新民大街与 54 路电车历史风貌',
        regions: ['xinmin_old'], guards: ['cc_xinmin', 'cc_palace', 'cc_changying'],
        text: '新民大街历史文化街区、文化广场、伪满皇宫与长影旧址风貌严格保护；老城地铁宜走地下，百年 54 路有轨电车（tram）则可沿林荫道低拆迁穿行',
        why: '新民大街为中国历史文化名街，1941 年开通的 54 路有轨电车与红旗街长影旧址共同构成长春最具辨识度的城市记忆。' },
      { use: 'megaEvent', level: 'light', star: true, icon: 'stadium', label: '2007 年第六届亚洲冬季运动会',
        text: '筹办亚冬会带来拨款与冰雪场馆建设提速，五环体育馆与净月潭赛区迎来大批观众，推动城东经开与净月加速融入主城',
        bid: { y: 2002, m: 10, title: '长春获批承办第六届亚洲冬季运动会', desc: '亚奥理事会决定由长春主办 2007 年第六届亚冬会，五环体育馆、滑冰馆与净月潭滑雪场全面启动。' }, open: [2007, 1],
        foresight: { id: 'cc-awg', level: 'mid', at: 'cc_wuhuan', ym: [2007, 1], before: 2006, r: 6, region: 'jingkai_r', title: '第六届亚洲冬季运动会在长春开幕',
          hit: '第六届亚洲冬季运动会在长春五环体育馆隆重开幕，早已通车的{st}站让冰雪观众从容抵达赛场。',
          miss: '第六届亚冬会盛大开幕，冰天雪地里的五环体育馆尚未通达轨道交通，地面公交面临严峻考验。' },
        why: '2007 年 1 月 28 日至 2 月 4 日第六届亚洲冬季运动会在长春成功举办，净月潭与经开区五环体育馆为主赛场。' },
      { use: 'newDistrict', icon: 'building', label: '南部新城、净月高新与北湖新区',
        text: '城市沿人民大街南延开拓南部新城，向东南伸入净月高新生态区，向东北跨过绕城高速建设国家级长春新区北湖片区',
        why: '长春以笔直的人民大街为城市脊梁，2000 年代以来先后拉开净月高新区、南部新城、西客站和国家级长春新区（北湖）四大板块。' },
      { use: 'foresight', level: 'mid', icon: 'flag', label: '哈大高铁长春西站提前布局',
        id: 'cc-west', at: 'cc_west', ym: [2012, 12], before: 2011, r: 6, region: 'west_new', title: '哈大高铁通车与长春西站启用',
        hit: '哈大高寒高铁开通、长春西站正式启用，早已通达的{st}站让西部新城与汽开区一步接入全国高铁网。',
        miss: '长春西站随哈大高铁盛大启用，但绿园西部尚未通达地铁，旅客进城只能依赖摆渡公交。',
        why: '2012 年 12 月 1 日哈大高铁全线通车，位于绿园西部的长春西站正式启用，形成双高铁站格局。' },
      { use: 'foresight', level: 'light', label: '国家级长春新区北湖提前布局',
        id: 'cc-beihu', pos: stAt('北湖公园', 43.9740, 125.3612), ym: [2016, 2], before: 2015, r: 6, region: 'beihu', title: '国务院批复设立长春新区',
        hit: '国家级长春新区正式获批，早已跨过绕城高速的{st}站让北湖科技开发区与奥体中心人气骤增。',
        miss: '国家级长春新区正式获批，但北湖科技开发区与主城之间仍缺少快速轨道通道。',
        why: '2016 年 2 月国务院批复设立东北第二个国家级新区——长春新区，北湖科技开发区为核心起步区。' },
      { use: 'investWindow', level: 'light', label: '振兴东北与汽车城投资周期',
        on: { y: 2003, m: 10, title: '东北老工业基地振兴与一汽跃升', desc: '东北振兴战略与汽车工业大发展共振，长春轻轨与地铁建设获得充沛资金与政策支持。' }, years: 9,
        why: '2003 年东北振兴战略启动后，长春成为全国首批建成轻轨与地铁协同网络的城市之一。' },
      { use: 'corridors', icon: 'train', label: '长吉城际与哈大高铁走廊',
        text: '2010 年开通的长吉城际铁路直连龙嘉国际机场，与哈大高铁共同分担长春站、长春西站及东郊卡伦方向客流',
        why: '长吉城际铁路 2010 年 12 月通车，率先实现高铁直入龙嘉国际机场航站楼。' },
      { use: 'crossing', icon: 'bridge', label: '伊通河绿道与跨河干道',
        text: '伊通河纵贯城区南北，老城与二道、经开区及净月之间需多次跨越伊通河，跨河段造价略高于普通陆地',
        why: '伊通河是长春的母亲河，也是连接主城与东部二道、经开、净月片区的生态轴线。' },
      { use: 'tourism', icon: 'camera', label: '电影摇篮、汽车文化与净月冰雪',
        text: '净月潭瓦萨滑雪节、伪满皇宫博物院、长影旧址与长影世纪城、54 路网红有轨电车与这有山带来夏冬双旺季客流',
        why: '长春拥有“汽车城、电影城、科教城、森林城”四张名片，夏季避暑消夏节与冬季净月潭瓦萨国际滑雪节极具吸引力。' },
      { use: 'scenic', label: '净月潭国家森林公园',
        why: '东南部净月潭国家森林公园是亚洲最大人工林海，为城市重要水源与生态绿肺，严禁开发。' },
      { use: 'finance', flavor: 'cn' },
    ],
    city: '长春', festivals: ['spring', 'lantern', 'midautumn', 'guoqing'],
    riverName: '伊通河', hsrYear: 2012,
    stages: [[2007, '首条轻轨与亚冬起步'], [2013, '汽开腾飞与哈大高铁'], [2020, '地铁成网与北湖崛起']], stageLast: '现代化长春都市圈',
    eras: [
      { id: 'cc-e1', from: 2000, name: '首条轻轨与亚冬起步', tag: '史实',
        summary: '史实：2000 年的长春保留着 54 路百年有轨电车（tram 制式开局可用），2002 年中国大陆首条轻轨 3 号线通车，2005 年龙嘉国际机场启用，2007 年承办第六届亚冬会。估算：人民大街、重庆路、红旗街与一汽厂区最为稠密。',
        grow: { pop: { xinmin_old: 0.8, chaoyang_c: 1.0, nanguan_c: 1.0, kuancheng_c: 0.95, faw_auto: 1.5, jingkai_r: 1.55, gaoxin_s: 1.6, jingyue_r: 1.45 },
          jobs: { xinmin_old: 1.05, chaoyang_c: 1.2, faw_auto: 1.8, jingkai_r: 1.6, gaoxin_s: 1.65 } },
        demand: { decayHW: 0.96 },
        corridors: ytCorr(0.45).concat([{ a: 'faw_auto', b: 'chaoyang_c', f: 1.32 }, { a: 'gaoxin_s', b: 'chaoyang_c', f: 1.25 }]),
        goals: [{ id: 'cc-g1', type: 'connect', months: 48, reward: 32000, title: '人民大街城市中轴', desc: '笔直的人民大街串联起长春站、人民广场、解放大路与卫星广场，是春城最核心的南北动脉。连接长春、人民广场、解放大路与卫星广场。', anchors: [sa('长春'), sa('人民广场'), sa('解放大路'), sa('卫星广场')].filter(Boolean) }] },
      { id: 'cc-e2', from: 2007, name: '汽开腾飞与哈大高铁', tag: '史实',
        summary: '史实：2007 年亚冬会圆满落幕，2010 年长吉城际通达龙嘉机场，2011 年 4 号线通车、2012 年哈大高铁长春西站启用，南部新城与净月高新全面加速。估算：跨伊通河与西南汽开/高新走廊通勤大幅扩张。',
        grow: { pop: { xinmin_old: 0.72, faw_auto: 1.55, west_new: 1.75, gaoxin_s: 1.7, south_new: 1.85, jingyue_r: 1.85, erdao_c: 1.3, jingkai_r: 1.45 },
          jobs: { faw_auto: 1.65, gaoxin_s: 1.85, south_new: 1.6, jingyue_r: 1.65, west_new: 1.5 } },
        relocate: { pop: { xinmin_old: 0.00025 } },
        demand: { sh: 1.06, lz: 1.1, decayHW: 1.04 },
        corridors: ytCorr(0.68).concat([{ a: 'south_new', b: 'chaoyang_c', f: 1.28 }, { a: 'jingyue_r', b: 'nanguan_c', f: 1.25 }]) },
      { id: 'cc-e3', from: 2014, name: '地铁成网与北湖崛起', tag: '史实',
        summary: '史实：2016 年国家级长春新区获批，2017 年地铁 1 号线、2018 年地铁 2 号线与 8 号线北湖轻轨接连通车，长春迈入“地铁 + 轻轨 + 有轨电车”多制式立体时代。估算：北湖、南部新城与净月长距离通勤激增。',
        grow: { pop: { xinmin_old: 0.7, south_new: 1.75, jingyue_r: 1.75, beihu: 1.9, west_new: 1.55, gaoxin_s: 1.5, faw_auto: 1.35 },
          jobs: { south_new: 1.7, jingyue_r: 1.65, beihu: 1.85, gaoxin_s: 1.6, faw_auto: 1.45 } },
        demand: { sh: 1.1, lz: 1.14, decayHW: 1.1 },
        corridors: ytCorr(0.86).concat([{ a: 'beihu', b: 'kuancheng_c', f: 1.28 }, { a: 'west_new', b: 'chaoyang_c', f: 1.25 }]) },
      { id: 'cc-e4', from: 2020, name: '现代化长春都市圈', tag: '史实',
        summary: '史实：2024 年地铁 6 号线贯通西部汽车城、南部新城与净月长影世纪城，2 号线东延雾开河向龙嘉机场与莲花山迈进，中东国际博览中心投入使用。估算：外围切向联运与机场走廊客流持续攀升。',
        grow: { pop: { south_new: 1.55, jingyue_r: 1.55, beihu: 1.6, lianhuashan: 1.5, west_new: 1.4 },
          jobs: { south_new: 1.5, jingyue_r: 1.5, beihu: 1.55, faw_auto: 1.4 } },
        demand: { sh: 1.1, lz: 1.18, decayHW: 1.13 }, corridors: ytCorr(0.95) },
      { id: 'cc-e5', from: 2027, name: '模拟未来', tag: '模拟',
        summary: '模拟：此后人口、道路与长春新区发展按模型推演，不代表真实历史。',
        grow: { pop: { beihu: 1.5, jingyue_r: 1.45, south_new: 1.45 }, jobs: { beihu: 1.5, jingyue_r: 1.45 } },
        demand: { lz: 1.14, decayHW: 1.15 }, corridors: ytCorr(1.0) },
    ],
    briefing: {
      lead: '2000 年的长春约有 330 万人聚居在伊通河畔与一汽汽车城之间。这里有自 1941 年驰骋红旗街的百年 54 路有轨电车（开局即可建 tram 制式），也是 2002 年中国大陆第一条现代轻轨 3 号线的诞生地。你要在守护新民大街、伪满皇宫与净月潭人工林海的同时，服务一汽国际汽车城、2007 第六届亚冬会、2012 哈大高铁长春西站、2016 国家级长春新区北湖与东缘龙嘉国际机场，把“汽车城 + 电影城”织成四通八达的轨道之都。',
      modes: [
        ['metro', '地铁 + 百年电车/轻轨', '2000 年起即可同步建设大运量高寒地铁与沿街低造价有轨电车/轻轨（tram 制式），致敬 54 路老电车与中国首条轻轨 3 号线。'],
        ['bus', '人民大街与放射广场', '长春拥有众多环形广场与林荫大道，人民大街、吉林大路与东风大街早晚高峰车流密集。'],
        ['train', '长吉城际与哈大高铁', '长春站、2012 长春西站与 2010 长吉城际构成主城与龙嘉机场的快速铁路骨架。'],
        ['plane', '龙嘉国际机场（东缘接驳）', '2005 年启用的长春龙嘉国际机场位于地图东缘约 14 km，可通过东延快线直达边界接驳口。'],
      ],
    },
    linkRoadYears: true,
    regions: [
      // 生态保护与核心公园
      { id: 'jingyuetan_s', name: '净月潭国家森林公园', poly: JINGYUETAN, scenic: true, relief: 120, open: null, note: '亚洲最大人工林海与饮用水源保护区（史实）：不可开发' },
      { id: 'nanhu_p', name: '南湖公园', geo: { park: '南湖公园' }, park: true, open: 2000 },
      { id: 'beihu_p', name: '北湖湿地公园', poly: poly([[44.0080, 125.3780], [44.0080, 125.4120], [43.9860, 125.4120], [43.9860, 125.3780]]), park: true, open: 2008 },
      // 历史风貌、汽车工业与重点新城
      { id: 'xinmin_old', name: '新民大街与历史文化核心', poly: XINMIN_OLD, open: 2000, plan: 'oldmix', note: '新民大街历史文化名街、文化广场、重庆路、红旗街 54 路电车与长影旧址所在（史实）' },
      { id: 'faw_auto', name: '一汽国际汽车城（汽开区）', poly: FAW_AUTO, streets: ['东风街道', '锦程街道', '前程街道', '富民街道'], district: ['长春汽车经济技术开发区'], open: 2000, plan: 'ind', note: '新中国汽车工业摇篮，一汽红旗、大众、丰田与汽车公园所在（史实）' },
      { id: 'west_new', name: '西部新城（长春西站）', poly: WEST_NEW, streets: ['同心街道', '西新镇'], open: 2006, plan: 'newtown', note: '2012 哈大高铁长春西站枢纽与绿园西部新城（史实）' },
      { id: 'south_new', name: '南部新城与永春国际博览城', poly: SOUTH_NEW, streets: ['明珠街道', '富裕街道', '永春镇', '幸福乡'], open: 2005, plan: 'cbd', note: '长春市政府南迁、南溪湿地公园与东北亚国际博览中心所在（史实）' },
      { id: 'beihu', name: '长春新区北湖科技开发区', poly: BEIHU, streets: ['北湖街道', '奋进乡', '兴隆山镇'], district: ['长春北湖科技开发区', '中韩（长春）国际合作示范区'], open: 2008, plan: 'newtown', note: '2016 国家级长春新区核心、奥林匹克公园、中科院应化/光机所与高校群（史实）' },
      // 主城街道与区
      { id: 'chaoyang_c', name: '朝阳主城（红旗街·桂林路·南湖）', streets: ['重庆街道', '桂林街道', '红旗街道', '清和街道', '永昌街道', '湖西街道', '南湖街道', '前进街道'], district: ['朝阳区'], open: 2000, plan: 'cbd', note: '桂林路、红旗街、这有山、吉林大学多校区与东北师大所在（史实）' },
      { id: 'nanguan_c', name: '南关主城（人民广场·大经路·南岭）', streets: ['全安街道', '曙光街道', '新春街道', '永吉街道', '自强街道', '长通街道', '桃源街道', '民康街道', '南岭街道', '鸿城街道', '临河街道'], district: ['南关区'], open: 2000, plan: 'mix', note: '人民广场、重庆路南翼、五环体育馆与伊通河西岸成熟城区（史实）' },
      { id: 'kuancheng_c', name: '宽城主城（长春站·伪满皇宫·长客）', streets: ['站前街道', '新广街道', '凯旋街道', '柳影街道', '铁西街道', '群英街道', '团山街道', '兴业街道', '欣园街道', '兰家镇'], district: ['宽城区'], open: 2000, plan: 'resind', note: '长春火车站、伪满皇宫博物院、中车长客基地与宽城老区（史实）' },
      { id: 'lvyuan_c', name: '绿园主城（景阳广场·春城大街）', streets: ['普阳街道', '正阳街道', '青年路街道', '林园街道', '春城街道', '迎宾街道', '自立街道', '城西镇', '合心镇'], district: ['绿园区'], open: 2000, plan: 'resind', note: '长春公园、绿园商圈与中车长客生活区（史实）' },
      { id: 'erdao_c', name: '二道主城（吉林大路·东盛·东方广场）', streets: ['东站街道', '吉林街道', '东盛街道', '荣光街道', '远达街道', '八里堡街道', '长青街道', '东惠街道', '英俊镇'], district: ['二道区'], open: 2000, plan: 'resind', note: '吉林大路、东盛大街、劳动公园与东出龙嘉机场门户（史实）' },
      { id: 'jingkai_r', name: '长春经济技术开发区（会展·世纪广场）', streets: ['会展街道', '临河街道', '世纪街道', '东方广场街道', '兴隆山镇'], district: ['长春经济技术开发区'], open: 2000, plan: 'mix', note: '长春国际会展中心、世纪广场、中东大市场与汽车配套工业（史实）' },
      { id: 'gaoxin_s', name: '高新南区（硅谷大街·吉大南区）', streets: ['硅谷街道', '双德街道', '飞跃街道', '超越街道', '锦绣街道'], district: ['长春高新技术产业开发区'], open: 2000, plan: 'campus', note: '吉林大学前卫南区、欧亚卖场与高新光电科创群（史实）' },
      { id: 'jingyue_r', name: '净月高新区（农博园·长影世纪城）', streets: ['净月街道', '博硕街道', '福祉街道', '德正街道', '德馨街道', '德容街道', '彩织街道', '永顺街道', '玉潭镇', '新立城镇', '新湖镇'], district: ['长春净月高新技术产业开发区'], open: 2002, plan: 'newtown', note: '净月大学城、农博园、吉林省博物院与长影世纪城所在（史实）' },
      { id: 'lianhuashan', name: '莲花山生态旅游度假区', streets: ['泉眼镇', '劝农山镇', '东湖街道', '卡伦湖街道', '龙嘉街道'], district: ['长春莲花山生态旅游度假区', '九台区'], open: 2010, plan: 'res', note: '东郊生态文旅与通往龙嘉机场临空走廊（史实）' },
    ],
    defaultRegion: { id: 'outer', name: '春城近郊片区', open: 2008, plan: 'res', sim: true },
    plans: CM.DATA.plans,
    // 2000 年人口与就业中心（估算，人/km²；总人口约 330 万）
    centers: [
      atSt('人民广场', 43.8855, 125.3181, { pop: 40000, jobs: 102000, r: 1.5 }),
      atSt('长春', 43.9069, 125.3175, { pop: 42000, jobs: 88000, r: 1.5 }),
      atSt('解放大路', 43.8759, 125.3183, { pop: 40000, jobs: 84000, r: 1.5 }),
      atSt('红旗街', 43.8673, 125.2917, { pop: 42000, jobs: 82000, r: 1.6 }),
      atSt('文化广场', 43.8759, 125.3016, { pop: 36000, jobs: 72000, r: 1.4 }),
      atSt('第一汽车制造厂', 43.8535, 125.2384, { pop: 38000, jobs: 86000, r: 2.0 }),
      atSt('景阳广场', 43.8803, 125.2697, { pop: 38000, jobs: 54000, r: 1.5 }),
      atSt('吉林大路', 43.8797, 125.3581, { pop: 40000, jobs: 60000, r: 1.6 }),
      atSt('东盛大街', 43.8798, 125.3702, { pop: 36000, jobs: 48000, r: 1.5 }),
      atSt('工农广场', 43.8486, 125.3188, { pop: 36000, jobs: 56000, r: 1.5 }),
      atSt('卫星广场', 43.8302, 125.3167, { pop: 34000, jobs: 50000, r: 1.6 }),
      atSt('硅谷广场', 43.8227, 125.2557, { pop: 24000, jobs: 48000, r: 1.7 }),
      atSt('会展中心', 43.8308, 125.3843, { pop: 24000, jobs: 44000, r: 1.7 }),
      atSt('伪满皇宫', 43.9043, 125.3458, { pop: 32000, jobs: 42000, r: 1.5 }),
      atSt('一匡街', 43.9228, 125.3176, { pop: 34000, jobs: 44000, r: 1.6 }),
      atSt('东方广场', 43.8793, 125.4195, { pop: 20000, jobs: 36000, r: 1.7 }),
      atSt('净月潭公园', 43.8011, 125.4443, { pop: 14000, jobs: 22000, r: 1.7 }),
    ],
    rural: { pop: 155, jobs: 38 },
    roadYears: {
      '长春绕城高速': 2002, '西部快速路': 2013, '东部快速路': 2013, '北部快速路': 2013,
      '南部快速路': 2014, '亚泰大街快速路': 2005, '南四环快速路': 2018, '永春快速路': 2022,
      '世纪快速路': 2020, '吉林快速路': 2021, '京哈高速': 2000, '珲乌高速': 2000, '长深高速': 2009,
    },
    bridgeYears: { '长泰大桥': 2008 },
    bridgeDefaultYear: 2000, tunnelDefaultYear: 2012,
    railYears: {
      '京哈高速线': 2012.9, '长珲城际线': 2010.99, '哈长联络线': 2012.9,
    },
    simRoads: [],
    landmarks: [
      Object.assign(at(43.9035, 125.3502), { id: 'cc_palace', name: '伪满皇宫博物院', w: 220, d: 180, year: 1932, kind: 'palace', h: 20 }),
      Object.assign(at(43.8758, 125.3025), { id: 'cc_xinmin', name: '文化广场（新民大街地质宫）', w: 220, d: 160, year: 1953, kind: 'traditional', h: 32 }),
      Object.assign(at(43.8635, 125.2912), { id: 'cc_changying', name: '长影旧址博物馆', w: 170, d: 120, year: 1937, kind: 'museum', h: 22 }),
      Object.assign(at(43.8548, 125.2422), { id: 'cc_faw', name: '中国一汽 1 号门历史建筑', w: 240, d: 140, year: 1956, kind: 'traditional', h: 22 }),
      Object.assign(at(43.8505, 125.3358), { id: 'cc_wuhuan', name: '长春五环体育馆（亚冬会主场馆）', w: 230, d: 190, year: 1998, kind: 'stadium', h: 42 }),
      Object.assign(at(43.8315, 125.3885), { id: 'cc_expo', name: '长春国际会展中心', w: 300, d: 180, year: 2002, kind: 'hall', h: 36 }),
      Object.assign(at(43.7885, 125.4950), { id: 'cc_movie_park', name: '长影世纪城', w: 240, d: 190, year: 2005.4, kind: 'hall', h: 36 }),
      Object.assign(at(43.7670, 125.4242), { id: 'cc_jlmus', name: '吉林省博物院与科技馆', w: 240, d: 150, year: 2016.5, kind: 'museum', h: 34 }),
      Object.assign(at(43.9980, 125.4030), { id: 'cc_olympic', name: '长春奥林匹克公园', w: 320, d: 240, year: 2018.8, kind: 'stadium', h: 48 }),
      Object.assign(at(43.8855, 125.3248), { id: 'cc_center', name: '人民广场—长春国际金融中心', w: 96, d: 90, year: 2019, kind: 'skyscraper', h: 226 }),
      Object.assign(at(43.8240, 125.2760), { id: 'cc_jlu', name: '吉林大学（前卫南区）', w: 240, d: 160, year: 1946, kind: 'campus', h: 28 }),
      Object.assign(at(43.8618, 125.3282), { id: 'cc_nenu', name: '东北师范大学', w: 200, d: 140, year: 1946, kind: 'campus', h: 26 }),
      Object.assign(at(43.9089, 125.3177), { id: 'cc_station', name: '长春站', w: 320, d: 120, year: 1995, kind: 'rail', h: 34 }),
      Object.assign(at(43.8749, 125.1939), { id: 'cc_west', name: '长春西站', w: 400, d: 160, year: 2012.9, kind: 'rail', h: 44 }),
    ],
    facilities: [
      // 图外东缘接驳：长春龙嘉国际机场（2005 年 8 月启用）
      { id: 'cc_cgq', n: '长春龙嘉国际机场（东缘接驳）', t: 'air', ext: ['E', 14], at: ll(43.9300, 125.6100), y0: [2005, 8],
        pax: [[2005.7, 0.8], [2010, 1.9], [2015, 3.2], [2019, 5.4], [2020.2, 2.3], [2023, 5.8], [2030, 8.2]],
        note: '2005 年 8 月投用，位于地图东缘约 14 km，可通过快线或长吉城际衔接（史实）；客流为估算。' },
      // 铁路枢纽
      { id: 'cc_station_f', n: '长春站', t: 'rail', lm: 'cc_station',
        pax: [[2000, 5.8], [2008, 7.2], [2011, 9.2], [2019, 11.8], [2020.2, 4.0], [2023, 12.2], [2030, 13.8]],
        note: '市中心综合交通枢纽，长吉城际与京哈铁路干线在此交汇（史实）；客流为估算。' },
      { id: 'cc_west_f', n: '长春西站', t: 'rail', lm: 'cc_west', y0: [2012, 12],
        pax: [[2013, 2.6], [2016, 5.2], [2019, 7.6], [2020.2, 2.8], [2023, 8.2], [2030, 10.5]],
        note: '2012 年 12 月随哈大高铁启用，西部新城门户枢纽（史实）；客流为估算。' },
      // 高校
      { id: 'cc_jlu_f', n: '吉林大学（中心/南湖校区）', t: 'uni', lm: 'cc_jlu', w: 0.06 },
      { id: 'cc_nenu_f', n: '东北师范大学', t: 'uni', lm: 'cc_nenu', w: 0.044 },
      { id: 'cc_cust', n: '长春理工大学与卫星路高校群', t: 'uni', at: stAt('卫星广场', 43.8302, 125.3167), w: 0.042 },
      { id: 'cc_jingyue_u', n: '净月大学城（东师净月·吉农）', t: 'uni', at: stAt('博硕路', 43.8273, 125.4228), y0: [2003, 9], w: 0.044 },
      { id: 'cc_beihu_u', n: '北湖大学城与长光所', t: 'uni', at: stAt('大学城路', 43.9918, 125.3780), y0: [2014, 9], w: 0.032 },
      // 医院
      { id: 'cc_hosp1', n: '吉林大学第一医院', t: 'hosp', at: ll(43.8808, 125.3045), w: 0.048 },
      { id: 'cc_hosp2', n: '吉林大学第二医院', t: 'hosp', at: ll(43.8825, 125.3370), w: 0.042 },
      { id: 'cc_hosp3', n: '中日联谊医院', t: 'hosp', at: ll(43.8475, 125.3760), w: 0.038 },
      // 商圈与商务
      { id: 'cc_chongqing_s', n: '重庆路—人民广场商圈', t: 'shop', lm: 'cc_center', w: 0.078 },
      { id: 'cc_hongqi_s', n: '红旗街—这有山—欧亚商都', t: 'shop', at: stAt('红旗街', 43.8673, 125.2917), w: 0.075 },
      { id: 'cc_ouya_s', n: '欧亚卖场—飞跃广场商圈', t: 'shop', at: stAt('欧亚卖场', 43.8360, 125.2347), w: 0.062 },
      { id: 'cc_south_cbd', n: '南部新城—市政府商务区', t: 'cbd', at: stAt('市政府', 43.8171, 125.3197), y0: [2012, 1], w: [[2012, 0.04], [2022, 0.07]] },
      { id: 'cc_guilin_s', n: '桂林路—同志街商圈', t: 'shop', at: stAt('同志街', 43.8829, 125.3124), w: 0.052 },
      // 景区与场馆
      { id: 'cc_palace_t', n: '伪满皇宫博物院', t: 'scenic', lm: 'cc_palace', tour: true, w: 0.028 },
      { id: 'cc_jingyue_t', n: '净月潭国家级风景名胜区', t: 'park', at: stAt('净月潭公园', 43.8011, 125.4443), tour: true, w: 0.03 },
      { id: 'cc_changying_t', n: '长影旧址博物馆与 54 路电车', t: 'scenic', lm: 'cc_changying', tour: true, w: 0.022 },
      { id: 'cc_movie_t', n: '长影世纪城', t: 'scenic', lm: 'cc_movie_park', y0: [2005, 5], tour: true, w: 0.02 },
      { id: 'cc_jlmus_t', n: '吉林省博物院与光学科技馆', t: 'scenic', lm: 'cc_jlmus', y0: [2016, 5], tour: true, w: 0.016 },
      { id: 'cc_wuhuan_v', n: '长春五环体育馆', t: 'stadium', lm: 'cc_wuhuan', w: 0.016 },
      { id: 'cc_expo_v', n: '长春国际会展中心', t: 'venue', lm: 'cc_expo', y0: [2002, 7], w: 0.018 },
      { id: 'cc_olympic_v', n: '长春奥林匹克公园', t: 'stadium', lm: 'cc_olympic', y0: [2018, 9], w: 0.016 },
    ],
    venueEvents: [
      { id: 'awg2007', n: '第六届亚洲冬季运动会（长春五环体育馆）', lm: 'cc_wuhuan', from: 2007, to: 2007, m: 1, months: 1, visit: 58000, note: '2007 年 1 月底至 2 月初第六届亚洲冬季运动会在长春举行（史实）；观众为估算' },
      { id: 'cc-auto-expo', n: '{y} 年中国（长春）国际汽车博览会', lm: 'cc_expo', from: 2005, to: 2050, m: 7, skip: [2020], visit: 62000, note: '每年夏季在长春举办的中国长春汽博会（史实）；观众为估算' },
      { id: 'cc-agri-expo', n: '{y} 年中国长春国际农业博览会', at: stAt('农博园', 43.8120, 125.4385), from: 2008, to: 2050, m: 8, skip: [2020], visit: 54000, note: '每年 8 月在净月农博园举办的长春农博会（史实）；观众为估算' },
    ],
    districtLabels: [],
    tourism: [[2000, 1], [2003.3, 0.65], [2007.1, 2.2], [2013, 2.6], [2019, 3.6], [2020.2, 1.3], [2021, 2.3], [2022.4, 1.2], [2023, 4.4], [2030, 5.0], [2040, 5.4]],
    bg: { name: '长吉城际与哈大高铁', share: [[2000, 0]], speed: [[2000, 80]], wait: [[2000, 18]], maxShare: 0.8, waitCap: 35,
      fares: { rail: [[2000, 6], [2012, 10], [2030, 12]] }, lines: BG_LINES },
    events: [
      { y: 2000, m: 1, tag: '史实', title: '2000 年的长春', desc: '地图范围约 330 万人（估算）。百年 54 路有轨电车穿梭红旗街，中国大陆第一条现代轻轨 3 号线正破土动工，一汽汽车城与宽阔的人民大街构成春城底色。' },
      { y: 2002, m: 10, tag: '史实', title: '史实背景：中国大陆首条轻轨 3 号线一期通车', desc: '10 月 30 日长春轻轨 3 号线一期投入运营，成为中国大陆第一条开通的现代轻轨线路。' },
      { y: 2005, m: 8, tag: '史实', title: '长春龙嘉国际机场正式启用', desc: '8 月 27 日龙嘉国际机场通航，大房身旧机场退出民航运营，东向临空通道客流崛起。' },
      { y: 2006, m: 1, tag: '史实', title: '第六届亚洲冬季运动会倒计时一年', desc: '2007 年 1 月第六届亚冬会将在长春开幕，五环体育馆与净月潭赛区交通保障进入冲刺阶段。',
        task: { id: 'cc-ev1', type: 'eventShare', fac: 'awg2007-2007', target: 0.22, rewardMonths: 2, venue: '长春五环体育馆（亚冬会主场馆）', title: '亚冬会场馆接驳', desc: '2007 年 1 月第六届亚洲冬季运动会在长春五环体育馆举行。让至少两成二的观众乘地铁或轻轨前往五环体育馆。' } },
      { y: 2007, m: 1, tag: '史实', title: '第六届亚洲冬季运动会在长春盛大开幕', desc: '冰天雪地里亚洲健儿齐聚春城，经开区、净月潭与冰雪文旅知名度跃升。', fx: { grow: { region: 'jingyue_r', pop: 1.45, jobs: 1.45, years: 8 } } },
      { y: 2010, m: 12, tag: '史实', title: '长吉城际铁路通车并设龙嘉机场站', desc: '长吉城际实现高铁直抵龙嘉机场，长春站客流与城际出行快速攀升。' },
      { y: 2011, m: 6, tag: '史实', title: '史实背景：轻轨 4 号线通车与南部新城起势', desc: '沿伊通河东岸南北贯通的 4 号线投入运营，同期南部新城建设全速推进。', fx: { grow: { region: 'south_new', pop: 1.5, jobs: 1.5, years: 8 } } },
      { y: 2012, m: 12, tag: '史实', title: '哈大高铁全线通车与长春西站启用', desc: '12 月 1 日哈大高寒高铁开通运营，长春西站成为西部新城核心交通门户。', fx: { grow: { region: 'west_new', pop: 1.55, jobs: 1.5, years: 8 } } },
      { y: 2016, m: 2, tag: '史实', title: '国务院批复设立国家级长春新区', desc: '北湖科技开发区、高新区与空港片区纳入国家级长春新区，北城科创与人口加速导入。', fx: { grow: { region: 'beihu', pop: 1.65, jobs: 1.65, years: 10 } } },
      { y: 2017, m: 6, tag: '史实', title: '史实背景：长春首条地下地铁 1 号线通车', desc: '贯通人民大街的地铁 1 号线试运营，长春迈入“地铁 + 轻轨 + 有轨电车”融合时代。' },
      { y: 2018, m: 10, tag: '史实', title: '史实背景：2 号线与 8 号线北湖轻轨同年通车', desc: '东西骨干 2 号线连通长春西站，8 号线把北湖科技开发区与奥体中心连进主城。' },
      { y: 2020, m: 2, tag: '史实', title: '新冠疫情', desc: '疫情期间商场、校园与景区阶段性停摆，随后迅速恢复活力。', fx: { demand: { hw: 0.6, sc: 0.4, sh: 0.6, lz: 0.35, hub: 0.3, months: 2, fade: 1 } } },
      { y: 2022, m: 3, tag: '史实', title: '春季本地疫情防控', desc: '2022 年春长春经历阶段性静默管控，轨交客流短暂大幅回落，复工后迅速反弹。', fx: { demand: { hw: 0.45, sc: 0.35, sh: 0.45, lz: 0.25, hub: 0.25, months: 1, fade: 1 } } },
      { y: 2024, m: 3, tag: '史实', title: '史实背景：地铁 6 号线全线贯通', desc: '串联双丰、长春西站、欧亚卖场、高新硅谷、南部新城与长影世纪城的南翼快线通车。' },
      { y: 2027, m: 1, tag: '模拟', title: '进入模拟发展阶段', desc: '此后人口、道路与长春都市圈发展按模拟规则推演，不代表真实历史。' },
    ],
    histTasks: [
      { id: 'cc1', appear: [2000, 1], deadline: [2010, 12], type: 'connect', reward: 48000, title: '中国首条轻轨走廊（长春站至净月）', desc: '长春站、解放桥、卫星广场、会展中心与净月潭、长影世纪城之间跨越主城与净月生态区。连接长春、解放桥、宽平桥、卫星广场、会展中心与净月潭公园。', anchors: [sa('长春'), sa('解放桥'), sa('宽平桥'), sa('卫星广场'), sa('会展中心'), sa('净月潭公园')] },
      { id: 'cc2', appear: [2002, 1], deadline: [2012, 12], type: 'connect', reward: 48000, title: '人民大街南北大动脉', desc: '沿笔直的人民大街贯穿北环城路、长春站、人民广场、解放大路、东北师大与卫星广场、红嘴子。连接北环城路、长春、人民广场、解放大路、卫星广场与红嘴子。', anchors: [sa('北环城路'), sa('长春'), sa('人民广场'), sa('解放大路'), sa('卫星广场'), sa('红嘴子')] },
      { id: 'cc3', appear: [2004, 1], deadline: [2014, 12], type: 'connect', reward: 46000, title: '伊通河东岸南北走廊', desc: '从长春站北经伪满皇宫、吉林大路、职业学院一路南下天工路与福祉大路。连接长春站北、伪满皇宫、吉林大路、职业学院与天工路。', anchors: [sa('长春站北'), sa('伪满皇宫'), sa('吉林大路'), sa('职业学院'), sa('天工路')] },
      { id: 'cc4', appear: [2006, 1], deadline: [2016, 12], type: 'connect', reward: 50000, title: '东西骨干：长春西站至东方广场', desc: '把 2012 年投用的高铁长春西站、文化广场、解放大路、吉林大路与东部东方广场连成一线。连接长春西站、景阳广场、文化广场、解放大路、吉林大路与东方广场。', anchors: [sa('长春西站'), sa('景阳广场'), sa('文化广场'), sa('解放大路'), sa('吉林大路'), sa('东方广场')] },
      { id: 'cc5', appear: [2005, 1], deadline: [2016, 12], type: 'connect', reward: 46000, title: '西挺一汽国际汽车城', desc: '十余万一汽员工与家属分布在汽开区、汽车公园与主城之间，西向通勤迫在眉睫。连接汽车公园、西湖、双丰、长春西站与第一汽车制造厂。', anchors: [sa('汽车公园'), sa('西湖'), sa('双丰'), sa('长春西站'), sa('第一汽车制造厂')] },
      { id: 'cc6', appear: [2010, 1], deadline: [2020, 12], type: 'coverage', target: 0.25, reward: 52000, title: '覆盖春城主城', desc: '步行 15 分钟可到达地铁站的人口不低于全图人口的 25%。' },
      { id: 'cc7', appear: [2011, 1], deadline: [2021, 12], type: 'connect', reward: 46000, title: '直抵净月长影世纪城', desc: '净月潭公园、农博园、滑雪场与长影世纪城汇聚文旅、会展与净月大学城客流。连接世纪广场、博硕路、农博园、净月潭公园与长影世纪城。', anchors: [sa('世纪广场'), sa('博硕路'), sa('农博园'), sa('净月潭公园'), sa('长影世纪城')] },
      { id: 'cc8', appear: [2014, 1], deadline: [2022, 12], type: 'connect', reward: 48000, title: '北进长春新区北湖快线', desc: '国家级长春新区北湖科技开发区、湿地公园、高校与奥林匹克公园急需快速轨交进城。连接北环城路、小南、北湖公园、大学城路与奥林匹克公园。', anchors: [sa('北环城路'), sa('小南'), sa('北湖公园'), sa('大学城路'), sa('奥林匹克公园')] },
      { id: 'cc9', appear: [2015, 1], deadline: [2025, 12], type: 'connect', reward: 52000, title: '南翼切向快线：西站至省博物院', desc: '串联西部高铁、欧亚卖场、吉大高新硅谷、南部新城与净月省博物院，分担中心换乘压力。连接长春西站、欧亚卖场、硅谷广场、华庆路、福祉大路与省博物院。', anchors: [sa('长春西站'), sa('欧亚卖场'), sa('硅谷广场'), sa('华庆路'), sa('福祉大路'), sa('省博物院')] },
      { id: 'cc10', appear: [2017, 1], deadline: [2026, 12], type: 'connect', reward: 46000, title: '东延雾开河与临空走廊', desc: '从东方广场继续向东延伸至英俊大街与雾开河大街，打通通往莲花山与龙嘉机场的东出通道。连接东方广场、窦家沟、英俊大街与雾开河大街。', anchors: [sa('东方广场'), sa('窦家沟'), sa('英俊大街'), sa('雾开河大街')] },
      { id: 'cc11', appear: [2018, 1], deadline: [2026, 12], type: 'connect', reward: 44000, title: '南部新城与东北亚国际博览中心', desc: '人民大街继续南延，衔接市政府、红嘴子与东北亚国际博览中心。连接卫星广场、市政府、红嘴子与兴创路（国际博览中心北）。', anchors: [sa('卫星广场'), sa('市政府'), sa('红嘴子'), sa('兴创路（国际博览中心北）')] },
    ].map(function (t) { if (t.anchors) t.anchors = t.anchors.filter(Boolean); return t; }),
    dynTasks: [
      { id: 'ccd1', from: [2002, 1], to: [2018, 12], type: 'connect', months: 36, reward: 32000, title: '百年 54 路红旗街电车走廊', desc: '红旗街、长影旧址与南湖广场是长春最负盛名的网红商圈与文教区，可用地铁或有轨电车高效串联。连接宽平桥、红旗街、长影旧址博物馆与南湖广场。', anchors: [sa('宽平桥'), sa('红旗街'), sa('长影旧址博物馆'), sa('南湖广场')] },
      { id: 'ccd2', from: [2008, 1], to: [2022, 12], type: 'connect', months: 36, reward: 34000, title: '高新硅谷与吉大南区走廊', desc: '吉林大学前卫南区、硅谷广场、前进大街与欧亚卖场师生与研发人员密集。连接欧亚卖场、硅谷广场与前进大街。', anchors: [sa('欧亚卖场'), sa('硅谷广场'), sa('前进大街')] },
      { id: 'ccd3', from: [2010, 1], to: [2024, 12], type: 'connect', months: 36, reward: 34000, title: '伊通河东翼东盛商圈', desc: '东大桥、吉林大路、东盛大街与中东大市场是二道与经开区最繁忙的商贸节点。连接东大桥、吉林大路、东盛大街与中东大市场。', anchors: [sa('东大桥'), sa('吉林大路'), sa('东盛大街'), sa('中东大市场')] },
    ].map(function (t) { t.anchors = t.anchors.filter(Boolean); return t; }),
    taskNote: '历史主题任务参考长春 2000 年起的发展需求（中国首条轻轨 3 号线、人民大街 1 号线、伊通河东岸 4 号线、长春西站 2 号线、一汽汽车城、北湖新区 8 号线与南部新城 6 号线），不要求照搬真实线位。',
    scenarios: [
      { id: 'cc-sc1', theme: '长春：中国汽车城', title: '一汽与红旗街双轨联运', type: 'budgetConnect', from: [2002, 1], to: [2020, 12], months: 60, rewardMonths: 3, budgetX: 1.65,
        anchors: [['第一汽车制造厂', 3], ['宽平桥', 3], ['红旗街', 3], ['解放大路', 3]],
        desc: '十余万汽车城职工往返一汽厂区与红旗街、市中心。请在有限预算内巧用大运量地铁或低成本有轨电车（tram），打通汽车城进城通道。',
        tips: ['有轨电车（tram）沿街铺设拆迁极低，特别适合红旗街与一汽东风大街走廊', '新民大街保护区内的地铁线路宜走地下穿行', '在解放大路预留与人民大街南北主干的换乘接口'] },
      { id: 'cc-sc2', theme: '长春：首条轻轨', title: '致敬 3 号线，直抵净月潭', type: 'budgetConnect', from: [2004, 1], to: [2022, 12], months: 66, rewardMonths: 3, budgetX: 1.65,
        anchors: [['长春', 3], ['卫星广场', 3], ['会展中心', 3], ['净月潭公园', 3]],
        desc: '2002 年通车的长春轻轨 3 号线开创中国大陆现代轻轨先河。请在预算约束内，把长春站、卫星广场、会展中心与净月潭风景名胜区串成高性价比走廊。',
        tips: ['出卫星广场后沿净月大街采用地面或高架敷设可大幅节省工程费用', '净月潭森林公园严禁开发，车站落点设在西侧净月潭公园门户即可', '借助卫星广场与人民大街南北线实现换乘聚客'] },
    ],
    dataNote: [
      ['真实地理', 'hist', '伊通河、南湖、净月潭、北湖与新立城水系、道路与快速路、铁路、公园与林地、行政区划与地名来自 OpenStreetMap（© OpenStreetMap 贡献者，ODbL 1.0；Overpass 按范围下载），按 250 m 网格投影。'],
      ['史实参考', 'hist', '54 路百年有轨电车、2002 中国大陆首条轻轨 3 号线、2005 龙嘉国际机场、2007 第六届亚冬会、2010 长吉城际、2012 哈大高铁长春西站、2016 国家级长春新区、2017 地铁 1 号线与 2024 地铁 6 号线。'],
      ['估算', 'est', '2000 年人口与就业分布、人口增长曲线、汽车城与跨伊通河通勤权重、机场与两座火车站客流、造价、拨款、票价与地图范围 GDP。'],
      ['模拟', 'sim', '2026 年之后的发展、居民出行选择、道路拥堵、客流与财政结果。真实的长春轨道交通不会自动出现。'],
      ['', '', '本图为非商业社区扩展地图，模拟结果不得作为真实长春交通规划预测。'],
    ],
    // 线路配色参考长春轨道交通（1红、2蓝、3绿、4紫、6橙、8青绿）
    lineColorsNice: ['#d9272e', '#0072bc', '#009e49', '#7a4b9c', '#f37021', '#00a6a6', '#e4007f', '#e6b422', '#2e5fa1', '#8b5a2b'],
  };

  data.places = (G.places || []).map(function (p) { return [p[0], p[1], p[2], p[3]]; });
  for (const lm of data.landmarks) lm.real = true;

  (CM.MAP_LIST = CM.MAP_LIST || []).push({
    id: 'cc', name: '长春', title: '长春 · 2000', sub: '真实地理 · 2000 年起 · 人民币 · 54 路电车与首条轻轨 · 社区扩展',
    desc: '从 2000 年的“汽车城”与“电影城”长春开始：红旗街上驰骋着自 1941 年传承至今的 54 路有轨电车，中国大陆第一条现代轻轨 3 号线正蓄势待发。你要在保护新民大街、伪满皇宫与净月潭人工林海的前提下，协同布局地铁与有轨电车/轻轨，服务一汽国际汽车城、2007 第六届亚冬会、2012 长春西站、2016 国家级长春新区北湖与东缘龙嘉国际机场。',
    facts: [['范围', '44 km × 40 km'], ['起始', '2000 年'], ['人口', '约 330 万'], ['货币', '人民币（元）'], ['制式', '地铁 + 有轨电车/轻轨'], ['模式', '经营挑战 / 自由建造']],
    modes: ['challenge', 'free'], kind: 'real', mapVersion: 1,
    region: '中国内地', tagline: '汽车城与电影摇篮，百年电车到首条轻轨', difficulty: 2, tags: ['无地铁开局', '有轨电车', '产业集群', '历史风貌', '社区扩展'],
    intro: '2000 年的长春不仅是中国汽车工业与新中国电影的摇篮，更是中国现代城市轨道交通的先驱——既保留着穿行红旗街林荫道的百年 54 路有轨电车，又于 2002 年建成中国大陆第一条轻轨 3 号线。本图支持地铁与有轨电车/轻轨（tram 制式）双制式开局协同规划：你可以一面用低拆迁电车加密新民大街、红旗街与一汽厂区，一面修建高寒大运量地铁贯通人民大街、长春西站、南部新城、净月潭与国家级北湖新区。',
    features: [
      ['train', '百年 54 路电车与中国首条轻轨', '2000 年起即支持地铁与有轨电车/轻轨（tram）双制式协同，配备 54 路复古电车与中车长客低地板轻轨车'],
      ['factory', '一汽国际汽车城与中车长客集群', '一汽整车制造、高新光电硅谷与北湖中车长客动车组基地多点发力，塑造强劲厂城通勤带'],
      ['stadium', '2007 第六届亚冬会与净月冰雪', '筹办亚冬会迎来五环体育馆大客流，净月潭瓦萨滑雪节、汽博会与农博会四季客流不断'],
      ['building', '新民大街历史风貌与净月林海', '守护新民大街历史文化名街、伪满皇宫、长影旧址与净月潭森林生态红线，延续春城林荫肌理'],
    ],
    highlights: [[2000, '汽车城与 54 路电车开局'], [2002, '中国大陆首条轻轨 3 号线（史实背景）'], [2005, '龙嘉国际机场启用（东缘接驳）'], [2007, '第六届亚洲冬季运动会'], [2010, '长吉城际通达龙嘉机场'], [2012, '哈大高铁与长春西站启用'], [2016, '国务院批复设立国家级长春新区'], [2017, '首条地下地铁 1 号线（史实背景）']],
    geo: G, data: data,
    econ: { devOffset: -6, money: 1 },
    cfg: {
      W: 176, H: 160, ZONE: 4, START: { y: 2000, m: 1, d: 1, minute: 360 },
      systems: {
        list: ['metro', 'tram'], def: 'metro',
        metro: { name: '地铁', short: '地铁', tip: '全立交、大运量高寒地铁：适合人民大街、长春西站与跨区干线' },
        tram: { name: '有轨电车', short: '电车', tip: '长春 54 路有轨电车与轻轨低地板车：沿街铺设几乎不用拆迁，可穿过历史林荫道，车站便宜、同制式路口平交；列车最长 2 节、每节约 260 人，最高 70 km/h', from: 2000, carsBySize: { S: 1, M: 1, L: 2, XL: 2 }, carCap: 260, vmaxK: 0.6, dwell: 20, maxKmh: 70, track: { underground: 0.85, surface: 0.35, elevated: 0.68 }, station: { underground: 0.45, surface: 0.2, elevated: 0.38 }, stationOps: 0.3, street: 0.03, stopFoot: 0.1, level: true, minRK: 0.25 },
      },
      growth: Object.assign({}, CM.CFG.growth, {
        popCurve: [[2000, 3.30e6], [2005, 3.65e6], [2010, 4.10e6], [2015, 4.55e6], [2020, 5.15e6], [2023, 5.30e6], [2030, 5.55e6], [2050, 5.75e6], [2300, 5.90e6]],
        histEnd: 2026,
        jobsRatio: [[2000, 0.49], [2005, 0.50], [2010, 0.515], [2015, 0.525], [2020, 0.535], [2040, 0.545]],
      }),
      money: { code: 'CNY', unit: '元', wan: '万元', yi: '亿元', sym: '¥' },
      econBase: 2000,
      cost: Object.assign({}, CM.CFG.cost, {
        trackPerKm: { underground: 26800, surface: 5500, elevated: 10800 },
        riverPerKm: { underground: 38000, surface: 19000, elevated: 20000 },
        hillPerKm: 10500, protectedPerKm: 6800,
        station: { underground: { S: 13800, M: 21800, L: 34500 }, elevated: { S: 6800, M: 10400, L: 15600 }, surface: { S: 4100, M: 6600, L: 9800 } },
        demolishPerCell: 31000,
      }),
      ops: Object.assign({}, CM.CFG.ops, { carKmCost: 0.00112, stationDaily: { S: 1.85, M: 3.1, L: 5.4 } }),
      fareDefault: { mode: 'flat', flat: 2 }, fareRange: { min: 0, max: 10, step: 0.1, scale: true },
      economy: Object.assign({}, CM.CFG.economy, {
        startFunds: 270000,
        grantBase: [[2000, 13000], [2005, 24000], [2010, 50000], [2014, 82000], [2018, 114000], [2020, 132000], [2025, 128000], [2030, 138000], [2050, 168000]],
        debtLimit: -195000, rewardScale: 1.12,
      }),
      macro: {
        area: '地图范围（朝阳、南关、宽城、二道、绿园、汽开区、高新、净月与北湖新区）', region: '中国内地',
        gdp0: 5400000, revRatio: [[2000, 0.11], [2010, 0.15], [2020, 0.155], [2040, 0.155]], revElastic: 1.45,
        prod: [[2000, 0.09], [2005, 0.10], [2010, 0.092], [2014, 0.068], [2018, 0.052], [2020, 0.04], [2030, 0.026], [2050, 0.014], [2080, 0.011]],
        infl: 'cn', longRun: { infl: 0.02 }, histEnd: 2026, ref: 'cn',
        struct: { trade: 0.36, fin: 0.42, ind: 0.78, tour: 0.48, prop: 0.48 },
        events: [
          { id: 'wto2001', y: 2001, m: 12, scale: 0.55 },
          { id: 'sars2003', y: 2003, m: 4, scale: 0.25 },
          { id: 'tight2004', y: 2004, m: 4, scale: 0.65 },
          { id: 'gfc2008', y: 2008, m: 9, scale: 0.5 },
          { id: 'stim2008', y: 2008, m: 11, scale: 1.2, desc: '汽车消费刺激与东北振兴政策共振，一汽产销爆发、长吉城际与轨交建设提速。' },
          { id: 'cnstock2015', y: 2015, m: 6, scale: 0.6 },
          { id: 'trade2018', y: 2018, m: 7, scale: 0.55 },
          { id: 'covid2020', y: 2020, m: 1, scale: 0.95 },
          { id: 'prop2021', y: 2021, m: 9, scale: 0.7 },
          { id: 'cn2022', y: 2022, m: 3, scale: 0.9 },
        ],
      },
    },
    cam: { cx: 76, cy: 78, zoom: 16 },
  });
})(window.CM);
