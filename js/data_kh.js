'use strict';
// 高雄 · 1995 场景（非商业社区扩展）。地理来自 OpenStreetMap（geo_kh.js，现代数据，含台湾海峡与高雄港海岸线及旗津半岛），
// 覆盖 28 km × 34 km（高雄市核心 11 区、凤山、左营、楠梓、桥头、冈山、仁武、鸟松、大寮、小港与林园北翼），
// 本文件补充 1995 年起的片区开放、高雄港与爱河水域、亚洲新湾区港口转型、2007 台湾高铁左营站、2009 高雄世界运动会、
// 2015 解锁台湾首条无架空线环状轻轨（tram 制式）、2018 铁路地下化与卫武营、2024 轻轨成圆与楠梓台积电科技走廊、
// 图内高雄国际机场（小港，09/27 跑道与 3D 国内/国际航厦）、历史事件、本地任务与新台币经营参数。坐标单位为格（250 m）。
(function (CM) {
  const G = CM.GEOS && CM.GEOS.kh; if (!G) return;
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

  // 关键功能多边形（近似真实轮廓）
  const KHH_AIR = poly([[22.5815, 120.3320], [22.5815, 120.3690], [22.5675, 120.3690], [22.5675, 120.3320]]);
  const ASIAN_BAY = poly([[22.6250, 120.2810], [22.6250, 120.3125], [22.5920, 120.3125], [22.5920, 120.2810]]);
  const NONG16_DOME = poly([[22.6710, 120.2890], [22.6710, 120.3130], [22.6510, 120.3130], [22.6510, 120.2890]]);
  const NANZI_TECH = poly([[22.7320, 120.2920], [22.7320, 120.3180], [22.7050, 120.3180], [22.7050, 120.2920]]);
  const WEIWUYING_P = poly([[22.6275, 120.3365], [22.6275, 120.3475], [22.6185, 120.3475], [22.6185, 120.3365]]);
  const SHOUSHAN_MT = poly([[22.6680, 120.2440], [22.6680, 120.2780], [22.6260, 120.2780], [22.6260, 120.2440]]);
  const BANPING_MT = poly([[22.6970, 120.3040], [22.6970, 120.3200], [22.6830, 120.3200], [22.6830, 120.3040]]);

  // 背景铁路：纵贯线南段/屏东线捷运化（2018 铁路地下化）与台湾高铁左营端
  const BG_LINES = [
    { id: 'kh_r_tra', kind: 'rail', name: '台铁纵贯线·屏东线（冈山—桥头—新左营—高雄—凤山）', color: '#005bac', speed: 82, head: [[1995, 28], [2018.8, 14]],
      stops: [['冈山', ...rlAt('冈山', 22.7920, 120.3005)], ['桥头', ...rlAt('桥头', 22.7604, 120.3106)], ['楠梓', ...rlAt('楠梓', 22.7269, 120.3242)], ['新左营', ...rlAt('新左营', 22.6873, 120.3067)], ['美术馆', ...rlAt('美术馆', 22.6520, 120.2816)], ['高雄', ...rlAt('高雄', 22.6395, 120.3025)], ['科工馆', ...rlAt('科工馆', 22.6370, 120.3263)], ['凤山', ...rlAt('凤山', 22.6316, 120.3567)]] },
  ];

  const data = {
    traits: [
      { use: 'transition', level: 'heavy', star: true, icon: 'ship', label: '老港区转型亚洲新湾区', region: 'asian_bay',
        text: '高雄港旧码头、驳二仓库与前镇工业带逐步腾退，蜕变为高雄展览馆、流行音乐中心、旅运中心与软体科技园区',
        close: { y: 2001, m: 3, title: '旧港区与临港线铁道腾退', desc: '高雄港一号码头至二十二号码头货运外移，驳二艺术特区与滨海旧仓库开启文创与转型序幕。' },
        renew: { y: 2014, m: 4, title: '亚洲新湾区全面成形', desc: '高雄展览馆、市图总馆、高雄流行音乐中心与港埠旅运中心相继落成，临港旧工业带跃升水岸新都心。' },
        replan: [{ year: 2014, region: 'asian_bay', plan: 'cbd' }],
        why: '高雄原为台湾重工业与世界级集装箱大港，2000 年代起释放旧港埠土地打造亚洲新湾区，并以环状轻轨串联水岸地标。' },
      { use: 'megaEvent', level: 'mid', star: true, icon: 'stadium', label: '2009 年高雄世界运动会',
        text: '2004 年申办成功后拨款增加，龙腾世运主场馆、高雄巨蛋与红橘双线建设全面提速；2009 年夏季赛会客流攀升',
        bid: { y: 2004, m: 6, title: '高雄赢得 2009 年世界运动会主办权', desc: '国际世界运动总会宣布由高雄主办第八届世界运动会，世运主场馆与核心捷运路网加紧赶工。' },
        open: [2009, 7],
        foresight: { id: 'kh-wg09', level: 'mid', at: 'kh_worldgames', ym: [2009, 7], before: 2008, r: 7, region: 'zuoying', title: '第八届世界运动会在高雄开幕',
          hit: '伊东丰雄设计的龙腾世运主场馆灯光璀璨，早已通车的{st}站让数万观众畅行无阻。',
          miss: '2009 年高雄世运会揭幕，左营世运主场馆周边尚无大运量捷运，入场接驳车排起长龙。' },
        why: '2009 年高雄世界运动会是台湾历来规模最大的国际综合赛事之一，直接促成世运主场馆落成与红橘线通车。' },
      { use: 'foresight', level: 'mid', star: true, icon: 'flag', label: '北高雄科技走廊（楠梓·桥头）',
        text: '中油高雄炼油厂关厂整治后迎来先进半导体晶圆厂与桥头科学园区，提前把轨道修到楠梓与桥头将大获回报',
        id: 'kh-tsmc', pos: ll(22.7160, 120.3050), ym: [2022, 10], before: 2020, r: 7, region: 'nanzi_tech', title: '楠梓产业园区（晶圆新厂）动工',
        hit: '原高雄炼油厂旧址华丽转型为先进制程晶圆厂区，早已覆盖此处的{st}站迅速承接庞大科技通勤人潮。',
        miss: '楠梓半导体产业园区大规模动工，但北高雄工业转型带尚缺便捷捷运接驳，省道台 1 线车流拥堵。',
        why: '2015 年中油高雄炼油厂停炉、2022 年台积电楠梓晶圆厂动工，带动北高雄左营、楠梓与桥头人口与就业大涨。' },
      { use: 'newDistrict', icon: 'building', label: '农十六、汉神巨蛋与凤山重划',
        text: '城市重心从老盐埕、高雄车站向北拓展至农十六、美术馆与左营高铁巨蛋圈，向东融合凤山大东与卫武营',
        why: '2007 年高铁左营站通车与 2010 年高雄县市合并，推动左营巨蛋、农十六与凤山成为人口最密集的新兴生活圈。' },
      { use: 'crossing', icon: 'bridge', label: '爱河、高雄港与过港海峡',
        text: '爱河蜿蜒穿过市中心，高雄港航道则隔开旗津岛与本岛，跨水工程与过港隧道造价显著高于陆地',
        why: '高雄港主航道将旗津沙洲半岛与市区隔开，目前仅靠过港隧道与鼓山—旗津渡轮往来。' },
      { use: 'disaster', level: 'light', icon: 'wave', label: '2009 莫拉克台风与西南豪雨',
        viz: { kind: 'flood', d: 10, area: [at(22.6420, 120.3120, { km: 1.5 }), at(22.6850, 120.3550, { km: 1.4 })] },
        text: '2009 年 8 月莫拉克台风重创南台湾，豪雨导致爱河流域与郊区短暂积水，出行短暂受挫',
        on: { y: 2009, m: 8, title: '莫拉克台风侵袭南台湾', desc: '强烈西南气流带来破纪录豪雨，南台湾交通与观光短暂受冲击，随后加速滞洪池与防洪建设。' },
        why: '2009 年 8 月莫拉克台风在台湾南部降下超大雨量，促使高雄市兴建本和里、宝珠沟等多座防洪滞洪池公园。' },
      { use: 'railProperty', level: 'light', label: '捷运联合开发与站城一体', why: '高雄捷运与台铁地下化绿园道带动车站周边联开商办与水岸商业更新。' },
      { use: 'tourism', icon: 'camera', label: '爱河、驳二、西子湾与佛光山门户',
        text: '驳二艺术特区、西子湾与旗津海岸、莲池潭龙虎塔、85 大楼与卫武营艺术中心吸引全岛及国际游客',
        why: '高雄兼具海港风情与当代艺术场馆，大型演唱会季（世运主场馆、高雄巨蛋）与爱河灯会期间轨道运量屡创新高。' },
      { use: 'corridors', icon: 'train', label: '台湾高铁左营端与台铁地下化',
        text: '2007 年台湾高铁通达左营成为南台湾最大门户，2018 年台铁高雄市区全线地下化并新增美术馆、科工馆等通勤站',
        why: '2007 年 1 月高铁左营站启用、2018 年 10 月台铁高雄段地下化通车，地面腾出长达 15 公里的绿色园道。' },
      { use: 'scenic', label: '寿山（柴山）与半屏山', why: '寿山国家自然公园与半屏山为珊瑚礁石灰岩山体，禁止开发。' },
      { use: 'finance', flavor: 'tw' },
    ],
    city: '高雄', festivals: ['spring', 'lantern', 'midautumn', 'khlove', 'nye'],
    riverName: '爱河', seaName: '台湾海峡与高雄港', hsrYear: 2007,
    stages: [[2001, '港都无捷运时期'], [2009, '高铁左营与红橘双线'], [2016, '县市合并与轻轨启航'], [2022, '铁路地下化与亚湾成形']], stageLast: '轻轨成圆与科技 S 廊带',
    eras: [
      { id: 'kh-e1', from: 1995, name: '港都无捷运时期', tag: '史实',
        summary: '史实：1995 年大高雄人口逾 245 万，货柜吞吐量位居世界前列，但尚无一米捷运，机车密度全台最高；1997 年高雄国际机场国际航厦启用，1999 年 85 大楼落成。估算：人口与就业集中在三民、前金、新兴、苓雅、盐埕老城与前镇/小港工业区。',
        grow: { pop: { old_core: 0.75, lingya_qz: 1.1, sanmin: 1.2, zuoying: 1.55, gushan: 1.45, fengshan: 1.45, xiaogang: 1.3, nanzi: 1.45 },
          jobs: { old_core: 1.15, lingya_qz: 1.35, sanmin: 1.25, xiaogang: 1.35, zuoying: 1.3 } },
        relocate: { pop: { old_core: 0.0003 } },
        demand: { decayHW: 0.94 },
        corridors: [{ a: 'fengshan', b: 'old_core', f: 1.25 }, { a: 'zuoying', b: 'old_core', f: 1.2 }],
        goals: [{ id: 'kh-g1', type: 'connect', months: 48, reward: 42000, title: '港都南北大动脉', desc: '博爱路与中山路纵贯南北却被机车车流塞满。连接左营、高雄车站、美丽岛与三多商圈。', anchors: [sa('左营'), sa('高雄车站'), sa('美丽岛'), sa('三多商圈')].filter(Boolean) }] },
      { id: 'kh-e2', from: 2004, name: '高铁左营与世界运动会', tag: '史实',
        summary: '史实：2007 年台湾高铁通达左营、梦时代开业，2008 年高雄捷运红橘双线（美丽岛光之穹顶）通车，2009 年主办高雄世界运动会，2010 年高雄县市合并。估算：北高雄巨蛋、农十六与左营高铁商圈迅速崛起，凤山大东人口大增。',
        grow: { pop: { old_core: 0.65, nong16: 2.3, zuoying: 1.9, gushan: 1.8, fengshan: 1.65, nanzi: 1.6, renwu_ns: 1.75, qiaotou_gs: 1.5 },
          jobs: { nong16: 2.4, zuoying: 2.0, lingya_qz: 1.4, asian_bay: 1.6, fengshan: 1.4 } },
        relocate: { pop: { old_core: 0.0004 } },
        demand: { sh: 1.06, lz: 1.12, decayHW: 1.04 },
        corridors: [{ a: 'zuoying', b: 'lingya_qz', f: 1.25 }, { a: 'fengshan', b: 'lingya_qz', f: 1.25 }] },
      { id: 'kh-e3', from: 2014, name: '亚洲新湾区与轻轨成圆', tag: '史实',
        summary: '史实：2014 年高雄展览馆与总图落成，2015 年台湾首条无架空线环状轻轨通车（解锁 tram 制式），2018 年台铁市区地下化与卫武营国家艺术中心启用，2022 年台积电楠梓晶圆厂动工，2024 年环状轻轨全线成圆、红线延伸冈山车站。估算：亚洲新湾区与北高雄科技 S 廊带双翼齐飞。',
        grow: { pop: { nong16: 1.6, asian_bay: 1.9, nanzi_tech: 2.4, nanzi: 2.1, qiaotou_gs: 2.2, renwu_ns: 1.9, fengshan: 1.45, old_core: 0.7 },
          jobs: { asian_bay: 2.8, nanzi_tech: 3.2, nong16: 1.7, zuoying: 1.6, fengshan: 1.35 } },
        demand: { sh: 1.08, lz: 1.16, hub: 1.12, decayHW: 1.1 },
        corridors: [{ a: 'nanzi', b: 'zuoying', f: 1.3 }, { a: 'asian_bay', b: 'old_core', f: 1.25 }],
        goals: [{ id: 'kh-g2', type: 'connect', months: 48, reward: 48000, title: '水岸轻轨串起亚洲新湾区', desc: '2015 年起解锁无架空线现代轻轨（tram 制式），用轻轨或捷运串联哈玛星、驳二大义、高雄展览馆与梦时代！', anchors: [sa('哈玛星'), sa('驳二大义'), sa('高雄展览馆'), sa('梦时代')].filter(Boolean) }] },
      { id: 'kh-e4', from: 2027, name: '模拟未来', tag: '模拟',
        summary: '模拟：此后的发展按模型推演，不代表真实历史。估算：高雄沿着北翼半导体廊带与南翼亚洲新湾区继续推进智慧港城转型。',
        grow: { pop: { nanzi_tech: 1.7, qiaotou_gs: 1.6, asian_bay: 1.5, old_core: 0.8 }, jobs: { nanzi_tech: 1.8, asian_bay: 1.7, nong16: 1.3 } },
        demand: { lz: 1.15, hub: 1.12 }, corridors: [{ a: 'nanzi_tech', b: 'zuoying', f: 1.25 }] },
    ],
    bgViz: {
      ferries: [
        { name: '鼓山—旗津渡轮', piers: ['鼓山轮渡站', '旗津轮渡站'], river: '高雄港第一港口', from: 1995, n: 3, color: '#f4f7fa', pts: [ll(22.6195, 120.2702), ll(22.6132, 120.2692)] },
        { name: '前镇—中洲渡轮', piers: ['前镇轮渡站', '中洲轮渡站'], river: '高雄港航道', from: 1995, n: 2, color: '#2b7bbb', pts: [ll(22.5872, 120.3055), ll(22.5720, 120.2995)] },
      ],
    },
    bg: {
      name: '公车、机车与台铁',
      share: [[1995, 0.24], [2005, 0.22], [2015, 0.20], [2025, 0.22]],
      road: [[1995, 0.24], [2010, 0.21], [2025, 0.19]],
      slow: [[1995, 1.32], [2008, 1.36], [2020, 1.28]],
      speed: [[1995, 17]], wait: [[1995, 13], [2010, 10], [2020, 8]],
      fare: [[1995, 12], [2008, 12], [2020, 12], [2035, 15]],
      maxShare: 0.72, waitCap: 16, lines: BG_LINES,
    },
    briefing: {
      lead: '1995 年的高雄是台湾第一大港与重工业重镇，全城逾两百四十万人口却尚未开通捷运，机车洪流每天塞满中山路、中正路与爱河两岸。西侧寿山扼守海湾、旗津沙洲隔港相望，南端紧邻小港国际机场。你要从零规划大高雄轨网：打通南北红线与东西橘线在美丽岛交汇、迎接 2007 台湾高铁左营站与 2009 世界运动会、2015 年起解锁无架空线现代轻轨（tram 制式）环绕亚洲新湾区与美术馆，并向北串联楠梓半导体科技廊带与冈山！',
      modes: [
        ['metro', '捷运与环状轻轨（2015 解锁）', '开局无捷运，由你从零规划；2015 年起解锁无架空线现代轻轨（tram 制式），适合环绕亚洲新湾区、驳二与美术馆。'],
        ['bus', '机车与市公车', '港都传统出行高度依赖机车与公车，跨爱河与通往凤山、左营的干道早晚高峰拥堵突出。'],
        ['rail', '台铁与台湾高铁（2007）', '2007 年台湾高铁直达左营成为南部门户，2018 年台铁高雄市区全线地下化并增设通勤车站。'],
        ['plane', '高雄国际机场（小港，图内）', '位于南翼小港区，1997 年启用现代化国际航厦，09/27 跑道紧邻捷运南延走廊。'],
      ],
    },
    airport: null,
    linkRoadYears: true,
    lockEnclaves: true,
    // 高雄国际机场（小港）真实 09/27 跑道（OSM 实测坐标）
    runways: [
      { a: ll(22.57754, 120.33486), b: ll(22.57660, 120.36546), from: 1995 },
    ],
    regions: [
      { id: 'khh_air', name: '高雄国际机场（小港）', poly: KHH_AIR, open: null, hub: true, empty: true, lockNote: '民用机场照常运营，用地不开发', note: '南台湾最大国际机场，1997 年国际航厦投用；范围内可地下设站或地下穿越（史实）' },
      { id: 'shoushan', name: '寿山国家自然公园', poly: SHOUSHAN_MT, scenic: true, open: null, relief: 356, note: '海拔 356 米的珊瑚礁寿山与柴山自然保护区（史实）：地面不能开发' },
      { id: 'banping', name: '半屏山自然公园', poly: BANPING_MT, scenic: true, open: null, relief: 223, note: '左营东侧半屏山石灰岩山体（史实）：地面不能开发' },
      { id: 'weiwuying_p', name: '卫武营都会公园', poly: WEIWUYING_P, park: true, open: 2010, plan: 'expo', note: '原军营转型为大型都会公园与世界最大单屋顶表演艺术中心（史实）' },
      { id: 'asian_bay', name: '亚洲新湾区（驳二·经贸水岸）', poly: ASIAN_BAY, open: 2001, plan: 'ind', note: '高雄港旧码头转型为驳二特区、展览馆、音乐中心与软体科技园区（史实）' },
      { id: 'nong16', name: '农十六与汉神巨蛋新都心', poly: NONG16_DOME, open: 1998, plan: 'cbd', note: '凹子底森林公园、美术馆与高雄巨蛋构成北高雄全新商业核心（史实）' },
      { id: 'nanzi_tech', name: '楠梓产业园区（原炼油厂）', poly: NANZI_TECH, open: 2016, plan: 'cbd', note: '中油旧炼油厂转型半导体先进制程产业基地（史实）' },
      // 按 OSM admin_level 7 行政区划分
      { id: 'old_core', name: '盐埕·前金·新兴（爱河老城）', district: ['盐埕区', '前金区', '新兴区'], open: 1995, plan: 'oldmix', note: '美丽岛、六合夜市、大立五福与盐埕驳二历史老城核心（史实）' },
      { id: 'lingya_qz', name: '苓雅·前镇（三多商圈与市府）', district: ['苓雅区', '前镇区'], open: 1995, plan: 'cbd', note: '85 大楼、三多百货商圈、四维市政府与前镇科技产业区（史实）' },
      { id: 'sanmin', name: '三民区（高雄车站与后驿）', district: ['三民区'], open: 1995, plan: 'mix', note: '高雄车站、高医大、科工馆与鼎山密集居住商圈（史实）' },
      { id: 'gushan', name: '鼓山区（美术馆与哈玛星）', district: ['鼓山区'], open: 1995, plan: 'mix', note: '西子湾、哈玛星铁道园区与高美馆高级住区（史实）' },
      { id: 'zuoying', name: '左营区（高铁·莲池潭·世运）', district: ['左营区'], open: 1995, plan: 'mix', note: '高铁左营站、莲池潭、高雄巨蛋与世运主场馆所在（史实）' },
      { id: 'fengshan', name: '凤山区（卫武营与大东）', district: ['凤山区'], open: 1995, plan: 'mix', note: '高雄市人口第一大行政区，拥有凤山古城、大东文化中心与卫武营（史实）' },
      { id: 'xiaogang', name: '小港区（临海工业与空港）', district: ['小港区'], open: 1995, plan: 'resind', note: '小港国际机场、中钢与临海重工业港埠带（史实）' },
      { id: 'qijin', name: '旗津区', district: ['旗津区'], open: 1995, plan: 'oldmix', note: '守护高雄港的狭长离岛沙洲，以海鲜老街、灯塔与造船厂闻名（史实）' },
      { id: 'nanzi', name: '楠梓区', district: ['楠梓区'], open: 1998, plan: 'resind', note: '楠梓加工出口区、高雄大学与半导体新走廊核心（史实）' },
      { id: 'renwu_ns', name: '仁武·鸟松（澄清湖）', district: ['仁武区', '鸟松区'], open: 2002, plan: 'resind', note: '澄清湖风景带、长庚医院与仁武新兴住宅产业区（史实）' },
      { id: 'daliao_ly', name: '大寮·林园·大树', district: ['大寮区', '林园区', '大树区'], open: 2003, plan: 'resind', note: '高雄东南翼大寮机厂、大发工业区与高屏溪沿岸城镇（史实）' },
      { id: 'qiaotou_gs', name: '桥头·冈山·大社·梓官', district: ['桥头区', '冈山区', '大社区', '梓官区', '燕巢区', '路竹区', '弥陀区', '永安区', '田寮区', '旗山区'], open: 2004, plan: 'res', note: '桥头糖厂新市镇、桥头科学园区与北翼重镇冈山（史实）' },
    ],
    defaultRegion: { id: 'outer', name: '屏东与高屏溪东岸', open: 2008, plan: 'res', sim: true },
    plans: CM.DATA.plans,
    // 1995 年人口与就业中心（估算，地图范围约 248 万人）
    centers: [
      at(22.6314, 120.3019, { pop: 24000, jobs: 78000, r: 1.0 }),   // 美丽岛·新兴·前金
      at(22.6395, 120.3025, { pop: 22000, jobs: 62000, r: 1.0 }),   // 高雄车站·后驿
      at(22.6140, 120.3045, { pop: 20000, jobs: 68000, r: 1.1 }),   // 三多商圈·85大楼·狮甲
      at(22.6245, 120.2838, { pop: 18000, jobs: 34000, r: 0.9 }),   // 盐埕埔·哈玛星
      at(22.6295, 120.3175, { pop: 22000, jobs: 36000, r: 1.2 }),   // 文化中心·五块厝
      at(22.6460, 120.3260, { pop: 24000, jobs: 28000, r: 1.3 }),   // 科工馆·高医·鼎山
      at(22.6650, 120.3030, { pop: 18000, jobs: 26000, r: 1.2 }),   // 巨蛋·凹子底·农十六
      at(22.6870, 120.3070, { pop: 16000, jobs: 24000, r: 1.3 }),   // 左营
      at(22.6270, 120.3560, { pop: 26000, jobs: 32000, r: 1.5 }),   // 凤山·大东
      at(22.5980, 120.3260, { pop: 22000, jobs: 30000, r: 1.4 }),   // 五甲·前镇
      at(22.5650, 120.3540, { pop: 14000, jobs: 38000, r: 1.4 }),   // 小港·临海工业区
      at(22.7240, 120.3190, { pop: 15000, jobs: 28000, r: 1.4 }),   // 楠梓加工区
      at(22.7920, 120.2980, { pop: 11000, jobs: 14000, r: 1.2 }),   // 冈山
      at(22.6210, 120.3910, { pop: 8000, jobs: 14000, r: 1.2 }),    // 大寮
      at(22.6080, 120.2700, { pop: 9000, jobs: 8000, r: 0.9 }),     // 旗津
    ],
    rural: { pop: 220, jobs: 50 },
    roadYears: {
      '中山高速公路': 1978, '过港隧道交流道': 1984, '福尔摩沙高速公路': 1999, '东西向快速公路 高雄潮州线': 2000,
      '高雄支线': 1999, '高雄都会区快速道路': 2005, '高雄港联外高架道路': 2015,
    },
    bridgeYears: { '高屏溪斜张桥': 2000 }, bridgeDefaultYear: 1995,
    railYears: { '台湾高速铁路': 2007 },
    simRoads: [],
    landmarks: [
      Object.assign(at(22.6116, 120.3002), { id: 'kh_85tower', name: '高雄 85 大楼', w: 86, d: 86, year: 1999, kind: 'skyscraper', h: 378 }),
      Object.assign(at(22.6314, 120.3019), { id: 'kh_formosa', name: '美丽岛光之穹顶', w: 120, d: 120, year: 2008, kind: 'hall' }),
      Object.assign(at(22.6395, 120.3025), { id: 'kh_station', name: '高雄车站', w: 220, d: 110, year: 1995, kind: 'hall' }),
      Object.assign(at(22.6873, 120.3075), { id: 'kh_hsr_zy', name: '高铁左营站', w: 240, d: 110, year: 2007, kind: 'hall' }),
      Object.assign(at(22.7028, 120.2950), { id: 'kh_worldgames', name: '高雄国家体育场（世运主场馆）', w: 300, d: 260, year: 2009, kind: 'stadium' }),
      Object.assign(at(22.6666, 120.3024), { id: 'kh_arena', name: '高雄巨蛋', w: 190, d: 170, year: 2008, kind: 'stadium' }),
      Object.assign(at(22.6075, 120.2981), { id: 'kh_expo', name: '高雄展览馆', w: 210, d: 140, year: 2014, kind: 'expo', shore: true }),
      Object.assign(at(22.6184, 120.2877), { id: 'kh_music', name: '高雄流行音乐中心', w: 180, d: 120, year: 2021, kind: 'opera', shore: true }),
      Object.assign(at(22.6231, 120.3422), { id: 'kh_weiwuying', name: '卫武营国家艺术文化中心', w: 250, d: 170, year: 2018, kind: 'opera' }),
      Object.assign(at(22.6200, 120.2815), { id: 'kh_pier2', name: '驳二艺术特区', w: 240, d: 140, year: 2006, kind: 'garden' }),
      Object.assign(at(22.5951, 120.3069), { id: 'kh_dreammall', name: '统一梦时代购物中心', w: 220, d: 150, year: 2007, kind: 'hall' }),
      Object.assign(at(22.6566, 120.2865), { id: 'kh_kmfa', name: '高雄市立美术馆', w: 220, d: 160, year: 1995, kind: 'garden' }),
      Object.assign(at(22.6805, 120.2925), { id: 'kh_lotus', name: '莲池潭龙虎塔', w: 110, d: 110, year: 1995, kind: 'temple', shore: true }),
      Object.assign(at(22.6268, 120.2648), { id: 'kh_nsysu', name: '中山大学（西子湾）', w: 240, d: 180, year: 1995, kind: 'campus' }),
    ],
    facilities: [
      // 图内国际机场与港埠旅运中心
      { id: 'kh_khh', n: '高雄国际机场（小港）', t: 'air', at: ll(22.5718, 120.3430), rw: [ll(22.57754, 120.33486), ll(22.57660, 120.36546)], y0: 1995,
        pax: [[1995, 1.8], [1999, 2.7], [2007, 1.9], [2015, 2.2], [2019, 2.8], [2020.3, 0.7], [2024, 2.4], [2035, 3.0]], note: '南台湾唯一国际机场，1997 年启用国际航厦。' },
      { id: 'kh_port', n: '高雄港旅运中心', t: 'port', at: stAt('旅运中心', 22.6115, 120.2935), y0: [2023, 3], pax: [[2023.2, 0.6], [2030, 1.0]], note: '亚洲新湾区地标级国际邮轮母港大楼。' },
      // 高铁与台铁枢纽
      { id: 'kh_hsr_f', n: '高铁左营站（三铁共构）', t: 'rail', lm: 'kh_hsr_zy', y0: [2007, 1], pax: [[2007.1, 3.2], [2015, 4.8], [2024, 6.2]] },
      { id: 'kh_tra_main', n: '高雄车站', t: 'rail', lm: 'kh_station', pax: [[1995, 3.8], [2007, 3.2], [2018, 4.2], [2025, 4.8]] },
      { id: 'kh_tra_fs', n: '凤山车站', t: 'rail', at: rlAt('凤山', 22.6316, 120.3567), pax: [[1995, 1.2], [2018, 1.9], [2025, 2.2]] },
      { id: 'kh_tra_gs', n: '冈山车站', t: 'rail', at: rlAt('冈山', 22.7920, 120.3005), pax: [[1995, 0.9], [2024, 1.5]] },
      // 商圈、商务区、场馆、景点、高校与医院
      { id: 'kh_sanduo', n: '三多商圈与 85 大楼', t: 'cbd', lm: 'kh_85tower', y0: 1995, w: [[1995, 0.056], [2015, 0.068]] },
      { id: 'kh_dome_s', n: '汉神巨蛋与瑞丰商圈', t: 'shop', lm: 'kh_arena', y0: 2008, w: [[2008, 0.046], [2020, 0.072]] },
      { id: 'kh_dream_s', n: '梦时代购物中心', t: 'shop', lm: 'kh_dreammall', y0: 2007, tour: true, w: 0.048 },
      { id: 'kh_meilidao_s', n: '六合夜市与新崛江商圈', t: 'shop', at: stAt('中央公园', 22.6248, 120.3011), tour: true, w: 0.052 },
      { id: 'kh_pier2_f', n: '驳二艺术特区与流行音乐中心', t: 'scenic', lm: 'kh_pier2', y0: 2006, tour: true, w: [[2006, 0.024], [2015, 0.048], [2022, 0.062]] },
      { id: 'kh_expo_f', n: '高雄展览馆', t: 'venue', lm: 'kh_expo', y0: 2014, tour: true, w: 0.028 },
      { id: 'kh_wwy_f', n: '卫武营国家艺术文化中心', t: 'venue', lm: 'kh_weiwuying', y0: 2018, tour: true, w: 0.030 },
      { id: 'kh_wg_f', n: '高雄国家体育场（世运主场馆）', t: 'stadium', lm: 'kh_worldgames', y0: 2009, w: 0.032 },
      { id: 'kh_lotus_f', n: '莲池潭风景区', t: 'scenic', lm: 'kh_lotus', tour: true, w: 0.026 },
      { id: 'kh_qijin_f', n: '西子湾与旗津海岸', t: 'scenic', at: ll(22.6130, 120.2680), tour: true, w: 0.034 },
      { id: 'kh_kmfa_f', n: '高美馆与内惟艺术中心', t: 'park', lm: 'kh_kmfa', tour: true, w: 0.022 },
      { id: 'kh_nsysu_f', n: '中山大学', t: 'uni', lm: 'kh_nsysu', w: 0.038 },
      { id: 'kh_kmu_f', n: '高雄医学大学附设医院', t: 'hosp', at: ll(22.6462, 120.3095), w: 0.048 },
      { id: 'kh_cgmh_f', n: '高雄长庚医院', t: 'hosp', at: ll(22.6494, 120.3563), w: 0.044 },
    ],
    districtLabels: [],
    tourism: [[1995, 0.7], [2005, 1.0], [2009.5, 1.55], [2014, 1.65], [2019, 2.0], [2020.3, 0.75], [2024, 2.2], [2035, 2.4]],
    events: [
      { y: 1995, m: 1, tag: '史实', title: '1995 年的高雄', desc: '港都机车车流川流不息、尚无捷运；爱河整治与港口转型正待启动，整张捷运与轻轨路网由你从零绘就。' },
      { y: 1997, m: 1, tag: '史实', title: '高雄国际机场新国际航厦启用', desc: '小港机场现代化国际航厦投入运营，南台湾空中门户运能大增。' },
      { y: 1999, m: 5, tag: '史实', title: '高雄 85 大楼落成', desc: '378 米高的高雄 85 大楼矗立三多港畔，成为南台湾最醒目的天际线地标。' },
      { y: 2001, m: 3, tag: '史实', title: '驳二艺术特区开园与爱河整治成效显现', desc: '高雄港旧仓库群转型艺术文创特区，爱河重现清澈水岸并举办灯会。' },
      { y: 2007, m: 1, tag: '史实', title: '台湾高铁通达左营 · 梦时代开业', desc: '台湾高速铁路正式通车，左营跃升南台湾高铁门户；同年南高雄梦时代购物中心开幕。', fx: { grow: { region: ['zuoying', 'nong16'], jobs: 1.5, years: 8 } } },
      { y: 2008, m: 3, tag: '史实', title: '史实背景：高雄捷运红橘双线与美丽岛光之穹顶', desc: '红线与橘线先后通车，美丽岛站以巨幅彩绘玻璃穹顶闻名世界；本局路网完全由你自主规划。' },
      { y: 2009, m: 7, tag: '史实', title: '第八届高雄世界运动会开幕', desc: '世界运动会在左营龙腾世运主场馆盛大登场，全城观光与赛事客流大增。', fx: { demand: { lz: 1.25, hub: 1.15, months: 1 }, sat: { v: 2, months: 6 } } },
      { y: 2010, m: 12, tag: '史实', title: '高雄县市合并改制', desc: '原高雄市与高雄县合并为大高雄市，凤山、桥头、冈山与市中心进入一体化轨道通勤时代。' },
      { y: 2014, m: 4, tag: '史实', title: '亚洲新湾区核心场馆相继落成', desc: '高雄展览馆与市立图书馆总馆开幕，旧港岸蜕变为水岸会展与文化新核。' },
      { y: 2015, m: 10, tag: '史实', title: '台湾首条无架空线环状轻轨试营运 · 轻轨制式解锁', desc: '采用超级电容无架空线技术的环状轻轨启航！现在起解锁现代有轨电车/轻轨（tram 制式），适合环绕水岸与美术馆。', task: { id: 'kh-e1', type: 'facShare', fac: 'kh_pier2_f', target: 0.22, months: 48, rewardMonths: 1, title: '水岸文创：驳二与亚湾', desc: '驳二艺术特区与流行音乐中心已成高雄人气最高的水岸地标，让到这里的人里有 22% 乘坐你的轨道交通。' } },
      { y: 2018, m: 10, tag: '史实', title: '台铁高雄市区地下化与卫武营开幕', desc: '长达 15 公里的台铁市区段全面地下化，世界最大单屋顶剧院卫武营国家艺术文化中心同期开幕。' },
      { y: 2020, m: 2, tag: '史实', title: '新冠肺炎疫情', desc: '国际航空短暂受冲击，岛内通勤与观光随后快速回升。', fx: { demand: { lz: 0.85, hub: 0.45, months: 4, fade: 1 } } },
      { y: 2022, m: 10, tag: '史实', title: '楠梓产业园区先进晶圆厂动工', desc: '原高雄炼油厂变身南台湾半导体 S 廊带核心，左营、楠梓与桥头就业与房价齐涨。', fx: { grow: { region: ['nanzi_tech', 'nanzi', 'qiaotou_gs'], jobs: 1.8, years: 8 } } },
      { y: 2024, m: 1, tag: '史实', title: '环状轻轨全线成圆 · 红线延伸冈山车站', desc: '环绕大高雄核心的轻轨全环贯通，红线同步北延至冈山车站。' },
      { y: 2027, m: 1, tag: '模拟', title: '进入模拟发展阶段', desc: '此后人口、道路与片区变化按模拟规则推演，不代表真实历史。' },
    ],
    histTasks: [
      { id: 'kh1', appear: [1995, 6], deadline: [2004, 12], type: 'connect', reward: 180000, title: '南北大动脉：左营到三多', desc: '博爱路与中山路贯穿高雄南北核心。连接左营、巨蛋、高雄车站、美丽岛与三多商圈。', anchors: [sa('左营'), sa('巨蛋'), sa('高雄车站'), sa('美丽岛'), sa('三多商圈')] },
      { id: 'kh2', appear: [1996, 1], deadline: [2006, 12], type: 'connect', reward: 190000, title: '南延小港机场与工业区', desc: '让南台湾门户小港国际机场与临海工业区直连市中心。连接三多商圈、凯旋、草衙、高雄国际机场与小港。', anchors: [sa('三多商圈'), sa('凯旋'), sa('高雄国际机场'), sa('小港')] },
      { id: 'kh3', appear: [1998, 1], deadline: [2008, 12], type: 'connect', reward: 190000, title: '东西十字轴：盐埕到凤山', desc: '跨过爱河把西子湾/哈玛星老港、美丽岛、文化中心与人口第一大区凤山连成一线。连接哈玛星、盐埕埔、美丽岛与凤山。', anchors: [sa('哈玛星'), sa('盐埕埔'), sa('美丽岛'), sa('凤山')] },
      { id: 'kh4', appear: [2002, 1], deadline: [2009, 6], type: 'connect', reward: 200000, title: '迎接 2009 世运会与桥头', desc: '2009 年世界运动会开幕前，从左营北延串起世运主场馆、楠梓科技园区、都会公园与桥头火车站。', anchors: [sa('左营'), sa('世运'), sa('楠梓科技园区'), sa('桥头火车站')] },
      { id: 'kh5', appear: [2004, 1], deadline: [2012, 12], type: 'connect', reward: 170000, title: '东进卫武营与大寮', desc: '把卫武营都会公园、凤山、大东文化艺术中心与东翼大寮接入东西干线。连接卫武营、大东与大寮。', anchors: [sa('卫武营'), sa('大东'), sa('大寮')] },
      { id: 'kh6', appear: [2006, 1], deadline: [2016, 12], type: 'coverage', target: 0.30, reward: 220000, title: '覆盖大高雄三成人口', desc: '步行 15 分钟可达捷运或轻轨车站的人口不低于全图人口的 30%。' },
      { id: 'kh7', appear: [2012, 1], deadline: [2019, 12], type: 'connect', reward: 190000, title: '亚洲新湾区水岸轻轨', desc: '2015 年起可用无架空线轻轨（tram 制式）或捷运，串联梦时代、高雄展览馆、光荣码头、驳二大义与哈玛星。', anchors: [sa('梦时代'), sa('高雄展览馆'), sa('光荣码头'), sa('驳二大义'), sa('哈玛星')] },
      { id: 'kh8', appear: [2016, 1], deadline: [2023, 12], type: 'connect', reward: 195000, title: '美术馆与爱河之心环线', desc: '把轻轨或轨网自哈玛星沿旧临港线北延至鼓山、美术馆、凹子底与爱河之心。连接哈玛星、美术馆、爱河之心与凹子底。', anchors: [sa('哈玛星'), sa('美术馆'), sa('爱河之心'), sa('凹子底')] },
      { id: 'kh9', appear: [2018, 1], deadline: [2025, 12], type: 'connect', reward: 205000, title: '轻轨成圆：大顺路到科工馆', desc: '补齐环状轻轨东半段“最后一哩路”，连接爱河之心、高雄高工、科工馆、凯旋公园与凯旋。', anchors: [sa('爱河之心'), sa('高雄高工'), sa('科工馆'), sa('凯旋')] },
      { id: 'kh10', appear: [2019, 1], deadline: [2026, 12], type: 'connect', reward: 210000, title: '北进冈山科技走廊', desc: '配合北高雄半导体 S 廊带与冈山发展，自桥头向北贯通冈山高医与冈山车站。连接桥头火车站、冈山高医与冈山车站。', anchors: [sa('桥头火车站'), sa('冈山高医'), sa('冈山车站')] },
      { id: 'kh11', appear: [2020, 1], deadline: [2026, 12], type: 'connect', reward: 215000, title: '都会黄线：澄清湖到亚洲新湾', desc: '为三民东翼、鸟松与凤山五甲开辟全新纵横骨干。连接高雄高工、澄清湖、卫武营与旅运中心。', anchors: [sa('高雄高工'), anchor('澄清湖', 22.6540, 120.3490, 4), sa('卫武营'), sa('旅运中心')] },
    ].map(function (t) { if (t.anchors) t.anchors = t.anchors.filter(Boolean); return t; }),
    dynTasks: [
      { id: 'khd1', from: [2005, 1], to: [2018, 12], type: 'connect', months: 36, reward: 140000, title: '汉神巨蛋与高美馆', desc: '北高雄凹子底、巨蛋与高美馆住商稠密。连接巨蛋、凹子底与美术馆。', anchors: [sa('巨蛋'), sa('凹子底'), sa('美术馆')] },
      { id: 'khd2', from: [2010, 1], to: [2024, 12], type: 'connect', months: 36, reward: 150000, title: '跨港连旗津', desc: '旗津居民与观光客每日排长队等渡轮。跨高雄港连接哈玛星、旗津与前镇。', anchors: [sa('哈玛星'), anchor('旗津老街', 22.6115, 120.2695, 4), sa('梦时代')] },
      { id: 'khd3', from: [2016, 1], to: [2026, 12], type: 'connect', months: 36, reward: 155000, title: '仁武与楠梓科技接驳', desc: '仁武新住区与楠梓科技园区通勤剧增。连接左营、楠梓科技园区与仁武。', anchors: [sa('左营'), sa('楠梓科技园区'), anchor('仁武', 22.6995, 120.3490, 4)] },
    ].map(function (t) { t.anchors = t.anchors.filter(Boolean); return t; }),
    taskNote: '历史主题任务参考高雄 1995 年起的发展脉络（红橘十字、高铁左营、2009 世运会、亚洲新湾区与无架空线环状轻轨成圆、北延冈山与黄线蓝图），不要求复刻真实线位。',
    scenarios: [
      { id: 'kh-sc1', theme: '高雄：港湾双铁', title: '美丽岛十字成网', type: 'xferHub', from: [1998, 1], to: [2014, 12], months: 66, rewardMonths: 3, target: 3,
        desc: '高雄捷运以美丽岛十字换乘为核心，再配以凯旋、凹子底、哈玛星等轻轨换乘节点。建成至少 3 座换乘站，其中一座设在美丽岛一带。',
        tips: ['让南北主轴与东西主轴在美丽岛共站交汇', '2015 年起可叠加无架空线轻轨与捷运在凯旋、哈玛星或凹子底形成多点换乘', '兼顾左营高铁与小港机场两大外部客流源'] },
      { id: 'kh-sc2', theme: '高雄：跨港过海', title: '修通旗津跨港通道', type: 'budgetConnect', from: [2005, 1], to: [2025, 12], months: 60, rewardMonths: 3, budgetX: 1.65,
        anchors: [['哈玛星', 3], anchor('旗津老街', 22.6115, 120.2695, 4), ['梦时代', 3]],
        desc: '旗津半岛隔着繁忙的高雄港主航道与市区相望。用有限预算修通跨港过海轨道，把哈玛星、旗津老街与前镇梦时代连为一体。',
        tips: ['选择高雄港第一港口最窄处一次过水以控制水下隧道造价', '旗津站设在轮渡老街与海滩中心可最大化游客与居民覆盖', '南端衔接前镇梦时代与亚洲新湾区轻轨/红线'] },
    ],
    dataNote: [
      ['真实地理', 'hist', '台湾海峡与高雄港海岸线、旗津半岛、爱河与高屏溪、寿山与半屏山、道路、台铁与台湾高铁、27 个行政区界与 76 座捷运/轻轨站名来自 OpenStreetMap（© OpenStreetMap 贡献者，ODbL 1.0），按 250 m 网格投影并转为简体中文。'],
      ['史实参考', 'hist', '1997 小港国际航厦、1999 高雄 85 大楼、2007 台湾高铁左营站、2008 红橘线、2009 高雄世运会、2010 县市合并、2015 台湾首条环状轻轨、2018 铁路地下化与卫武营、2022 楠梓晶圆厂与 2024 轻轨成圆。'],
      ['估算', 'est', '1995 年人口与就业分布、增长曲线、机车公车占比、机场与高铁客流、造价、拨款、票价与新台币经营参数。'],
      ['模拟', 'sim', '2026 年之后的发展、居民出行选择、道路拥堵、客流与财政结果。真实的高雄捷运与环状轻轨不会自动出现。'],
      ['', '', '本图为非商业社区扩展地图，模拟结果不得作为真实高雄交通规划预测。'],
    ],
    // 线路配色参考高雄捷运（红线、橘线、环状轻轨绿、都会黄线、林园青）
    lineColorsNice: ['#e20b65', '#faa73f', '#7cbd52', '#ffc100', '#00a6d6', '#7b4397', '#e6186c', '#1b8a5a', '#f06a00', '#005bac'],
  };

  data.places = (G.places || []).map(function (p) { return [p[0], p[1], p[2], p[3]]; });
  for (const lm of data.landmarks) lm.real = true;
  const INF = [[1995, 0.025], [2001, 0.005], [2008, 0.02], [2012, 0.01]];

  (CM.MAP_LIST = CM.MAP_LIST || []).push({
    id: 'kh', name: '高雄', title: '高雄 · 1995', sub: '真实地理 · 1995 年起 · 新台币 · 捷运与环状轻轨 · 社区扩展',
    desc: '从 1995 年尚无捷运的海洋港都高雄开始：从爱河老城与高雄车站起步，架起红橘十字、迎接 2007 高铁左营站与 2009 世运会，2015 年起解锁台湾首条无架空线环状轻轨穿梭亚洲新湾区与美术馆，并向北串联楠梓科技走廊与冈山。',
    facts: [['范围', '28 km × 34 km'], ['起始', '1995 年'], ['人口', '约 248 万'], ['货币', '新台币（TWD）'], ['制式', '捷运 + 环状轻轨（2015）'], ['模式', '经营挑战 / 自由建造']],
    modes: ['challenge', 'free'], kind: 'real', mapVersion: 1,
    region: '中国台湾', tagline: '爱河港都到亚洲新湾，红橘十字与无架空线轻轨成圆', difficulty: 3, tags: ['无捷运开局', '海港转型', '捷运与轻轨', '社区扩展'],
    intro: '1995 年的高雄是台湾第一大港与工业之都，全城逾两百四十万人口却尚无捷运，爱河两岸与中山、中正干道挤满机车车潮。未来三十年，你要从零构筑红橘十字主干并打造美丽岛枢纽、迎接 2007 台湾高铁左营站与 2009 世界运动会、见证旧港码头蜕变为亚洲新湾区，2015 年起更可解锁台湾首条无架空线现代轻轨（tram 制式）环绕驳二、展览馆、高美馆与大顺路，把轨道从南端小港机场一路铺向北高雄半导体走廊与冈山。',
    features: [
      ['ship', '旧港区转型亚洲新湾区', '驳二艺术特区、高雄展览馆、流行音乐中心与港埠旅运中心沿港崛起'],
      ['tram', '捷运 + 无架空线环状轻轨（2015）', '2015 年起解锁低造价现代轻轨（tram 制式），适合环绕水岸、美术馆与大顺林荫道'],
      ['stadium', '2009 世运会与北高雄科技 S 廊带', '高铁左营、巨蛋农十六、世运主场馆与原炼油厂转型的楠梓半导体园区接力爆发'],
      ['plane', '图内小港机场与旗津离岛渡轮', '09/27 跑道与国内/国际 3D 航厦位于南翼，西侧旗津半岛由渡轮衔接并可挑战跨港隧道'],
    ],
    highlights: [[1997, '小港机场国际航厦启用'], [1999, '378 m 高雄 85 大楼落成'], [2007, '台湾高铁通达左营'], [2009, '高雄世界运动会开幕'], [2015, '台湾首条环状轻轨解锁'], [2018, '台铁地下化与卫武营开幕'], [2024, '环状轻轨全线成圆']],
    geo: G, data: data,
    econ: { devOffset: 22, money: 3.5 },
    cfg: {
      W: 112, H: 136, ZONE: 4, START: { y: 1995, m: 1, d: 1, minute: 360 },
      systems: {
        list: ['metro', 'tram'], def: 'metro',
        metro: { name: '捷运', short: '捷运', tip: '全立交、大运量干线捷运（红/橘/黄线式样）：地下与高架主力，造价高、运力大' },
        tram: { name: '环状轻轨', short: '轻轨', tip: '高雄无架空线超级电容现代轻轨：仅限地面与高架，造价远低于地下捷运、转弯半径极小，适合亚洲新湾区水岸与环城林荫走廊', from: 2015, types: ['surface', 'elevated'], carsBySize: { S: 1, M: 2, L: 2, XL: 2 }, carCap: 250, vmaxK: 0.72, dwell: 20, maxKmh: 70, track: { surface: 0.34, elevated: 0.56 }, station: { surface: 0.28, elevated: 0.45 }, stationOps: 0.38, minRK: 0.25 },
      },
      workWeek: { sat: [[1995, 1], [1998, 1], [1998.1, 0.5], [2000.9, 0.5], [2001, 0]], school: [[1995, 1], [1998, 1], [1998.1, 0.5], [2000.9, 0.5], [2001, 0]] },
      growth: Object.assign({}, CM.CFG.growth, {
        popCurve: [[1995, 2.48e6], [2000, 2.60e6], [2005, 2.66e6], [2010, 2.74e6], [2015, 2.78e6], [2020, 2.77e6], [2026, 2.75e6], [2040, 2.68e6], [2300, 2.62e6]],
        histEnd: 2026,
        jobsRatio: [[1995, 0.455], [2005, 0.472], [2015, 0.488], [2025, 0.502], [2040, 0.505]],
      }),
      money: { code: 'TWD', unit: '新台币', wan: '万新台币', yi: '亿新台币', sym: 'NT$' },
      econBase: 1995,
      cost: Object.assign({}, CM.CFG.cost, {
        trackPerKm: { underground: 145000, surface: 24000, elevated: 58000 },
        riverPerKm: { underground: 95000, surface: 65000, elevated: 65000 },
        hillPerKm: 48000, protectedPerKm: 25000,
        station: { underground: { S: 58000, M: 96000, L: 152000 }, elevated: { S: 29000, M: 48000, L: 76000 }, surface: { S: 17000, M: 28000, L: 42000 } },
        demolishPerCell: 140000,
        inflation: INF,
      }),
      ops: Object.assign({}, CM.CFG.ops, { carKmCost: 0.004, stationDaily: { S: 5.5, M: 9.2, L: 16.5 }, inflation: INF }),
      fareDefault: { mode: 'flat', flat: 20 }, fareRange: { min: 0, max: 80, step: 1, scale: true },
      economy: Object.assign({}, CM.CFG.economy, {
        startFunds: 1350000,
        grantBase: [[1995, 68000], [2002, 85000], [2009, 105000], [2015, 118000], [2024, 132000], [2050, 175000]],
        debtLimit: -900000, rewardScale: 4.8,
        bonds: { local: { rate: [[1995, 0.07], [2000, 0.055], [2002, 0.03], [2005, 0.022], [2010, 0.015], [2020, 0.008], [2050, 0.015]], quotaMonths: 6, capMonths: 30 }, ct: { spread: 0.015, quotaMonths: 4, capMonths: 18 }, term6: 0.003 },
      }),
      macro: {
        area: '地图范围（大高雄核心区、凤山、左营、楠梓、桥头与冈山）', region: '中国台湾',
        gdp0: 68000000, revRatio: [[1995, 0.17], [2005, 0.15], [2015, 0.145], [2025, 0.155], [2040, 0.155]], revElastic: 1.35,
        prod: [[1995, 0.052], [2000, 0.038], [2010, 0.028], [2020, 0.026], [2030, 0.018], [2050, 0.012]],
        infl: 'tw', longRun: { infl: 0.015 }, histEnd: 2026, ref: 'tw',
        struct: { trade: 0.78, fin: 0.42, ind: 0.72, tour: 0.48, prop: 0.52 },
        events: [
          { id: 'asia1997', y: 1997, m: 7, scale: 0.35 },
          { id: 'quake1999', y: 1999, m: 9, scale: 0.65 },
          { id: 'dotcom2001', y: 2001, m: 3, scale: 0.85 },
          { id: 'sars2003', y: 2003, m: 4, scale: 0.6 },
          { id: 'gfc2008', y: 2008, m: 9, scale: 0.9 },
          { id: 'kh_wg2009', y: 2009, m: 7, kind: 'boom', scope: '本地', title: '高雄世界运动会', desc: '国际盛会与公共建设提振高雄观光与城市服务业。', lv: [0.006, 0.003, 0] },
          { id: 'covid2020', y: 2020, m: 1, scale: 0.25 },
          { id: 'kh_semi2022', y: 2022, m: 10, kind: 'boom', scope: '本地', title: '南台湾半导体 S 廊带投资', desc: '晶圆先进制程与桥头科学园区大举投资，拉动北高雄工业与服务业增长。', lv: [0.008, 0.010, 0.006, 0] },
          { id: 'infl2022', y: 2022, m: 3 },
        ],
      },
    },
    cam: { cx: 44, cy: 76, zoom: 17 },
  });
})(window.CM);
