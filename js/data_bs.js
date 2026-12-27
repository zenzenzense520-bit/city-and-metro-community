'use strict';
// 釜山 · 1980 场景（非商业社区扩展）。地理来自 OpenStreetMap（geo_bs.js，现代数据，含大韩海峡与釜山湾海岸线），
// 覆盖 37 km × 32 km（釜山广域市 15 区、机张郡南翼与金海、梁山近郊），
// 本文件补充 1980 年起的片区开放、洛东江口与山海丘陵地形、2002 釜山亚运会与世界杯、水营机场迁建转型 Centum City、
// 釜山北港再开发、2005 解锁无人胶轮轻轨/金海轻电铁（lrt 制式）、图内金海国际机场（双跑道与 3D 航站楼）、
// 历史事件、本地任务与韩元经营参数。坐标单位为格（250 m），用 ll(纬度, 经度) 换算。
(function (CM) {
  const G = CM.GEOS && CM.GEOS.bs; if (!G) return;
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
  const GIMHAE_AIR = poly([[35.1985, 128.9300], [35.1985, 128.9515], [35.1635, 128.9515], [35.1635, 128.9300]]);
  const CENTUM_POLY = poly([[35.1790, 129.1235], [35.1790, 129.1465], [35.1620, 129.1465], [35.1620, 129.1235]]);
  const MARINE_POLY = poly([[35.1620, 129.1380], [35.1620, 129.1560], [35.1510, 129.1560], [35.1510, 129.1380]]);
  const NORTHPORT_POLY = poly([[35.1250, 129.0410], [35.1250, 129.0640], [35.1045, 129.0640], [35.1045, 129.0410]]);
  const MYEONGJI_POLY = poly([[35.1180, 128.8940], [35.1180, 128.9360], [35.0780, 128.9360], [35.0780, 128.8940]]);
  const OSIRIA_POLY = poly([[35.2050, 129.2000], [35.2050, 129.2300], [35.1820, 129.2300], [35.1820, 129.2000]]);
  const GEUMJEONG_MT = poly([[35.2980, 129.0220], [35.2980, 129.0760], [35.2220, 129.0760], [35.2220, 129.0220]]);
  const HWANGRYEONG_MT = poly([[35.1690, 129.0740], [35.1690, 129.0980], [35.1460, 129.0980], [35.1460, 129.0740]]);

  // 釜山公交占比（参考首尔口径按釜山山海地形调整）
  const MODES = [
    { id: 'bus', name: '市内公交', color: '#1e6fb8', share: [[1980, 0.64], [1990, 0.50], [2000, 0.39], [2007, 0.34], [2020, 0.30], [2040, 0.28]] },
    { id: 'village', name: '山坡社区小巴', color: '#4ea845', share: [[1980, 0.02], [1995, 0.05], [2007, 0.06], [2020, 0.06], [2040, 0.06]] },
  ];
  const BG_SHARE = [1980, 1985, 1990, 1995, 2000, 2007, 2015, 2020, 2030, 2040].map(function (y) {
    return [y, +MODES.reduce(function (s, m) { return s + CM.U.interp(m.share, y); }, 0).toFixed(3)];
  });

  // 韩国消费物价年涨幅（1980 年起，参考公开统计近似值）
  const CPI = [
    [1980, 0.287], [1981, 0.214], [1982, 0.072], [1983, 0.034], [1984, 0.023], [1985, 0.025], [1986, 0.028], [1987, 0.03], [1988, 0.071], [1989, 0.057],
    [1990, 0.086], [1991, 0.093], [1992, 0.062], [1993, 0.048], [1994, 0.063], [1995, 0.045], [1996, 0.049], [1997, 0.044], [1998, 0.075], [1999, 0.008],
    [2000, 0.023], [2001, 0.041], [2002, 0.028], [2003, 0.035], [2004, 0.036], [2005, 0.028], [2006, 0.022], [2007, 0.025], [2008, 0.047], [2009, 0.028],
    [2010, 0.029], [2011, 0.04], [2012, 0.022], [2013, 0.013], [2014, 0.013], [2015, 0.007], [2016, 0.01], [2017, 0.019], [2018, 0.015], [2019, 0.004],
    [2020, 0.005], [2021, 0.025], [2022, 0.051], [2023, 0.036], [2024, 0.023], [2025, 0.021], [2026, 0.02],
  ];
  const COST_INF = [[1980, 0.20], [1982, 0.07], [1988, 0.085], [1992, 0.065], [1998, 0.045], [2000, 0.04], [2011, 0.028], [2015, 0.02]];
  const OPS_INF = [[1980, 0.18], [1982, 0.045], [1988, 0.06], [1992, 0.048], [1998, 0.038], [2000, 0.028], [2011, 0.02], [2015, 0.014]];

  // 背景交通：京釜线/KTX 与 2016 东海线广域电铁
  const BG_LINES = [
    { id: 'bs_r_gyeongbu', kind: 'rail', name: '京釜铁路与高速走廊（釜山站—沙上—龟浦—华明）', color: '#0052a4', speed: 105, head: [[1980, 35], [2004.3, 20], [2015, 16]],
      stops: [rail('釜山站', 35.1152, 129.0422), rail('沙上', 35.1625, 128.9890), rail('龟浦', 35.2056, 128.9973), rail('华明', 35.2345, 129.0076)] },
    { id: 'bs_r_donghae', kind: 'rail', name: '东海线广域电铁（釜田—教大—Centum—新海云台—机张）', color: '#0054a6', speed: 78, head: [[2016.95, 18], [2022, 15]], y0: [2016, 12],
      stops: [rail('釜田', 35.1647, 129.0601), rail('巨堤', 35.1886, 129.0739), rail('教大', 35.1938, 129.0797), rail('Centum', 35.1794, 129.1246), rail('新海云台', 35.1817, 129.1768), rail('松亭', 35.1877, 129.2020), rail('机张', 35.2444, 129.2188)] },
  ];

  // 跨洛东江片区组（东西两岸通勤演化）
  const WEST_NAKDONG = ['gangseo', 'myeongji', 'gimhae_c', 'gimhae_air'];
  const EAST_NAKDONG = ['jung_dong', 'seo_saha', 'yeongdo', 'busanjin', 'nam_suyeong', 'dongnae_yj', 'geumjeong', 'buk_sasang', 'haeundae', 'centum', 'marine'];
  const nakdongCorr = function (f) {
    const out = [];
    for (const a of WEST_NAKDONG) for (const b of EAST_NAKDONG) out.push({ a: a, b: b, f: f });
    return out;
  };

  const CH = CM.CFG.choice, sh = function (c) { return c.map(function (p) { return [p[0] - 10, p[1]]; }); };

  const data = {
    traits: [
      { use: 'mountain', star: true, icon: 'mountain', label: '山海谷城 · 穿山隧道',
        text: '金井山、白杨山与荒岭山把釜山切分成多条狭长山谷与海湾走廊，穿山隧道与绕山通道造价高昂',
        why: '釜山背山面海，金井山（801 m）、白杨山与荒岭山纵横市区内部，地铁 1、2、3 号线均需穿山越岭并用长距离隧道连通老城、沙上、东莱与海云台。' },
      { use: 'crossing', star: true, icon: 'bridge', label: '洛东江口与釜山海湾',
        text: '西侧宽阔的洛东江河口隔开沙上、金海机场与鸣旨新城，东南海湾与影岛海峡则需要高造价跨海桥隧',
        why: '洛东江在釜山西部汇入大韩海峡形成宽阔三角洲与乙淑岛，南侧广安里海湾与影岛水道则靠广安大桥、釜山港大桥、影岛大桥及过江轨道相连。' },
      { use: 'megaEvent', level: 'mid', star: true, icon: 'stadium', label: '2002 年釜山亚运会与世界杯',
        text: '1995 年申办成功后拨款增加，社稷亚运会主体育场与海云台赛区迎来大建设潮；2002 年赛事期间客流暴涨',
        bid: { y: 1995, m: 5, title: '釜山获得 2002 年亚运会主办权', desc: '1995 年 5 月亚奥理事会确定由釜山承办第十四届亚运会，亚运会主体育场、BEXCO 会展中心与广安大桥相继开工。' },
        open: [2002, 9],
        foresight: { id: 'bs-asiad', level: 'mid', at: 'bs_asiad', ym: [2002, 9], before: 2001, r: 6, region: 'dongnae_yj', title: '第十四届亚运会在釜山开幕',
          hit: '2002 年釜山亚运会盛大开幕，早已通车的{st}站让全城观众轻松往返社稷亚运主体育场。',
          miss: '2002 年釜山亚运会开幕，社稷亚运主体育场周边尚未通达大运量地铁，赛场通道拥堵严重。' },
        why: '2002 年釜山先后承办韩日世界杯小组赛与第十四届亚洲运动会，带动地铁 2 号线东延海云台、广安大桥与 BEXCO 会展中心等标志性工程落成。' },
      { use: 'transition', level: 'heavy', icon: 'building', label: '水营机场迁建与 Centum City 崛起', region: 'centum',
        text: '1996 年水营军用机场迁出后，原址整体开发为 Centum City 国际会展商务城（BEXCO、新世界百货、电影殿堂）',
        close: { y: 1996, m: 6, title: '水营旧机场迁出腾地', desc: '紧邻水营江与海云台的水营旧机场正式停用迁出，市中心东翼释放出百余公顷珍贵平地。' },
        renew: { y: 2001, m: 9, title: 'BEXCO 落成与 Centum City 全面开放', desc: '釜山会展中心（BEXCO）启用，随后电影殿堂、跨国总部与摩天商厦云集，成为釜山全新东部商务中心。' },
        replan: [{ year: 2001, region: 'centum', plan: 'cbd' }],
        why: '水营机场 1976 年民航迁往金海、1996 年彻底关闭后，釜山在原跑道旧址打造 Centum City，2005 年承办 APEC 峰会并成为釜山国际电影节主场。' },
      { use: 'transition', level: 'mid', icon: 'ship', label: '釜山北港再开发', region: 'northport',
        close: { y: 2006, m: 1, title: '釜山新港启用与北港码头腾退', desc: '大型集装箱航线逐步西移至釜山新港，釜山站前的老北港码头开启滨海城市更新。' },
        renew: { y: 2015, m: 8, title: '北港亲水公园与国际客运码头开放', desc: '北港一号码头至四号码头陆续转型为亲水公园、邮轮枢纽与国际滨水商务区。' },
        replan: [{ year: 2015, region: 'northport', plan: 'mix' }],
        why: '随着 2006 年釜山新港开港，釜山站前老北港片区成为韩国首个大型港口滨水再开发示范区。' },
      { use: 'newDistrict', icon: 'building', label: '海云台海洋城与鸣旨国际新都市',
        text: '城市从南浦洞—西面双核向东拓展海云台 Centum/海洋城、OSIRIA 旅游区，向西跨洛东江开发鸣旨国际新都市',
        why: '釜山老城受山地束缚，1990 年代起向东形成海云台新市区与 Centum City，2010 年代向西跨越洛东江在江西区鸣旨建设国际新都市。' },
      { use: 'foresight', level: 'mid', icon: 'flag', label: '鸣旨国际新都市提前布局',
        id: 'bs-myeongji', pos: ll(35.0950, 128.9165), ym: [2016, 6], before: 2014, r: 7, region: 'myeongji', title: '鸣旨国际新都市集中入住',
        hit: '洛东江西岸的鸣旨国际新都市迎来大规模入住，早已跨江连通的{st}站让西釜山通勤轻松无忧。',
        miss: '鸣旨国际新都市大批居民入住，但跨洛东江轨道尚未覆盖，乙淑岛大桥早高峰排起长龙。',
        why: '鸣旨国际新都市位于洛东江西岸，紧邻釜山新港与金海机场，2010 年代中后期人口快速增长。' },
      { use: 'austerity', level: 'light', label: '1997 外汇危机紧缩',
        on: { y: 1998, m: 1, title: '外汇危机导致基建放缓', desc: '韩国金融危机爆发后地方财政吃紧，地铁 2、3 号线后续工程工期被迫顺延。' }, years: 3,
        why: '1997 年底韩国外汇危机期间，釜山多项城市轨道与道路投资一度紧缩延后。' },
      { use: 'tourism', icon: 'camera', label: '海云台、广安里与电影之城',
        text: '海云台海水浴场、广安大桥、甘川文化村、扎嘎其市场、太宗台与釜山国际电影节吸引全球游客，夏秋客流旺盛',
        why: '釜山是韩国海洋旅游与电影文化之都，1996 年创办釜山国际电影节，海云台与广安里夏季及烟花节期间客流井喷。' },
      { use: 'corridors', icon: 'train', label: '京釜高铁与东海线广域电铁',
        text: '2004 年 KTX 通达釜山站，2016 年东海线电气化广域电铁开通，串联釜田、Centum、新海云台与机张',
        why: '2004 年京釜高速铁路首期开通、2010 年二期全线直通釜山站；2016 年 12 月东海线广域电铁通车极大改善东部沿海通勤。' },
      { use: 'scenic', label: '金井山城、太宗台与乙淑岛生态区',
        why: '金井山、荒岭山、影岛太宗台与洛东江口候鸟栖息地乙淑岛限制开发。' },
      { use: 'roadTransit', icon: 'bus', label: '市内公交与山坡小巴',
        why: '釜山山路陡峭，除干道公交外大量山坡住宅区依靠社区小巴接驳，2007 年起实行地铁公交换乘优惠。' },
      { use: 'modeChart', existing: true, why: '市内公交与山坡社区小巴占比为估算，反映 2007 年公交改革与换乘优惠后的变化。' },
      { use: 'finance', flavor: 'kr' },
    ],
    city: '釜山', festivals: ['yeondeung', 'busanfw', 'christmas', 'nye'],
    riverName: '洛东江', seaName: '大韩海峡与釜山湾', hsrYear: 2004,
    stages: [[1985, '无地铁港城'], [1997, '一号干线与海云台起步'], [2005, '亚运盛会与 Centum 崛起'], [2016, '轻轨联网与东西双翼']], stageLast: '海洋都市圈',
    eras: [
      { id: 'bs-e1', from: 1980, name: '山海港城起步', tag: '史实',
        summary: '史实：1980 年釜山已逾 310 万人，是韩国第一大港口与第二大城市，尚无地铁；1981 年 1 号线动工、1985 年首段通车。估算：人口与岗位高度集中在南浦洞、釜山站、西面、凡一与东莱沿谷地带，沙上工业区工厂林立。',
        grow: { pop: { jung_dong: 0.55, busanjin: 1.05, dongnae_yj: 1.25, geumjeong: 1.45, nam_suyeong: 1.35, buk_sasang: 1.55, seo_saha: 1.35, haeundae: 1.5, yeongdo: 0.7 },
          jobs: { jung_dong: 1.15, busanjin: 1.35, buk_sasang: 1.55, dongnae_yj: 1.2, nam_suyeong: 1.15 } },
        relocate: { pop: { jung_dong: 0.0003 } },
        demand: { decayHW: 0.94 },
        corridors: nakdongCorr(0.32).concat([{ a: 'seo_saha', b: 'jung_dong', f: 1.25 }, { a: 'dongnae_yj', b: 'busanjin', f: 1.25 }]),
        goals: [{ id: 'bs-g1', type: 'connect', months: 48, reward: 36000, title: '山谷南北中轴', desc: '从老城港口南浦与釜山站经西面直达东莱，是釜山最拥堵的南北山谷走廊。连接南浦、釜山站、西面与东莱。', anchors: [sa('南浦'), sa('釜山站'), sa('西面'), sa('东莱')].filter(Boolean) }] },
      { id: 'bs-e2', from: 1995, name: '海云台开发与亚运盛会', tag: '史实',
        summary: '史实：1996 年水营机场关闭并创办釜山国际电影节，1997 年经历外汇危机；1999 年 2 号线通车、2001 年 BEXCO 落成、2002 年举办世界杯与釜山亚运会，2003 年广安大桥通车、2004 年 KTX 通达釜山站。估算：城市重心从南浦老港转向西面与海云台 Centum 双核。',
        grow: { pop: { jung_dong: 0.45, haeundae: 2.1, centum: 1.8, marine: 2.2, buk_sasang: 1.5, nam_suyeong: 1.35, dongnae_yj: 1.25, gimhae_c: 1.8, yangsan: 1.7 },
          jobs: { busanjin: 1.35, centum: 3.2, dongnae_yj: 1.3, nam_suyeong: 1.35, jung_dong: 0.85, gangseo: 1.5 } },
        relocate: { pop: { jung_dong: 0.0005, yeongdo: 0.0003 } },
        demand: { sh: 1.06, lz: 1.12, decayHW: 1.04 },
        corridors: nakdongCorr(0.55).concat([{ a: 'haeundae', b: 'busanjin', f: 1.3 }, { a: 'centum', b: 'nam_suyeong', f: 1.25 }]) },
      { id: 'bs-e3', from: 2006, name: '轻轨联网与北港更新', tag: '史实',
        summary: '史实：2006 年釜山新港开港、北港启动再开发，2007 年金海机场国际航站楼投用并推行公交换乘优惠；2011 年 4 号线无人胶轮轻轨与釜山—金海轻电铁通车，2014 年釜山港大桥建成，2016 年东海线广域电铁通车。估算：Centum City、海洋城与鸣旨国际新都市爆发式成长。',
        grow: { pop: { centum: 1.9, marine: 2.3, myeongji: 3.2, gangseo: 1.8, gimhae_c: 1.8, yangsan: 1.8, gijang: 1.9, jung_dong: 0.55 },
          jobs: { centum: 2.6, northport: 2.2, gangseo: 2.1, myeongji: 2.0, busanjin: 1.25, nam_suyeong: 1.45 } },
        relocate: { pop: { jung_dong: 0.0003, yeongdo: 0.0003 } },
        demand: { sh: 1.08, lz: 1.16, hub: 1.12, decayHW: 1.08 },
        corridors: nakdongCorr(0.95).concat([{ a: 'myeongji', b: 'busanjin', f: 1.25 }, { a: 'gimhae_c', b: 'buk_sasang', f: 1.3 }]),
        goals: [{ id: 'bs-g2', type: 'connect', months: 48, reward: 42000, title: '轻轨联结金海机场', desc: '金海国际机场与西釜山客流剧增，跨洛东江过江道路日趋饱和。连接沙上、金海机场与大渚。', anchors: [sa('沙上'), sa('金海机场'), sa('大渚')].filter(Boolean) }] },
      { id: 'bs-e4', from: 2027, name: '模拟未来', tag: '模拟',
        summary: '模拟：此后的发展按模型推演，不代表真实历史。估算：老龄化使人口缓慢回落，旅游、会展、海洋金融与西釜山临空产业持续集聚。',
        grow: { pop: { myeongji: 1.5, gijang: 1.4, centum: 1.2, jung_dong: 0.75 }, jobs: { centum: 1.4, northport: 1.5, myeongji: 1.5, busanjin: 1.15 } },
        demand: { lz: 1.15, hub: 1.12 }, corridors: nakdongCorr(1.0) },
    ],
    briefing: {
      lead: '1980 年的釜山已拥有三百多万人口，是韩国第一大港口与第二大城市，却尚未开通一米地铁。陡峭的金井山、白杨山与荒岭山把城区切成狭长山谷，西侧是宽阔的洛东江三角洲，南侧是釜山港与影岛海湾。你要从老港南浦与西面起步，穿山越江，把线网修到海云台、Centum City、金海机场与鸣旨新城，并在 2005 年起解锁无人轻轨制式织就山海立体轨道网。',
      modes: [
        ['metro', '地铁与轻轨（2005 解锁）', '开局尚无地铁，由你从零规划；2005 年起解锁无人胶轮/高架轻轨（lrt 制式），适合山谷支线与跨洛东江机场线。'],
        ['bus', '市内公交与山坡小巴', '1980 年代承担全城七成非地铁出行，穿山干道极易拥堵；2007 年公交换乘改革后服务改善。'],
        ['rail', '京釜铁路与东海线', '京釜线经龟浦、沙上通达釜山站（2004 年开通 KTX）；2016 年东海线广域电铁串联釜田与海云台。'],
        ['plane', '金海国际机场（图内）', '位于洛东江西岸，1976 年已承接釜山民航；2007 年启用国际航站楼，客流持续攀升。'],
      ],
    },
    airport: null,
    linkRoadYears: true,
    lockEnclaves: true,
    // 金海国际机场两条真实跑道（18L/36R 与 18R/36L，按 OSM 实测坐标）
    runways: [
      { a: ll(35.19406, 128.93742), b: ll(35.16947, 128.94059), from: 1976 },
      { a: ll(35.16519, 128.93882), b: ll(35.19642, 128.93479), from: 1995 },
    ],
    regions: [
      { id: 'gimhae_air', name: '金海国际机场', poly: GIMHAE_AIR, open: null, hub: true, empty: true, lockNote: '民用机场照常运营，用地不开发', note: '1976 年承接釜山民航，2007 年国际航站楼投用（史实）；重要交通枢纽：范围内可地下/高架设站' },
      { id: 'geumjeong_mt', name: '金井山生态保护区', poly: GEUMJEONG_MT, scenic: true, open: null, relief: 680, note: '海拔 801 米的金井山与山城遗址（史实）：地面不能开发' },
      { id: 'hwangryeong_mt', name: '荒岭山绿地', poly: HWANGRYEONG_MT, scenic: true, open: null, relief: 380, note: '横亘西面与广安里之间的荒岭山（史实）：地面不能开发' },
      { id: 'hills', name: '山海生态与林地', scenic: true, open: null, woodMin: 0.55, relief: 420, note: '白杨山、苌山、太宗台与洛东江口湿地（史实）：地面不能开发' },
      { id: 'centum', name: 'Centum City（旧水营机场）', poly: CENTUM_POLY, open: 1997, plan: 'cbd', note: '1996 年水营机场迁出后建成的会展商务与电影文化新区（史实）' },
      { id: 'marine', name: '海洋城（海云台摩天湾区）', poly: MARINE_POLY, open: 2002, plan: 'cbd', note: '填海建成的高层海景商务与住宅区（史实）' },
      { id: 'northport', name: '釜山北港再开发区', poly: NORTHPORT_POLY, open: 1980, plan: 'ind', note: '釜山站前传统港埠码头，2006 年新港启用后启动滨水城市更新（史实）' },
      { id: 'myeongji', name: '鸣旨国际新都市', poly: MYEONGJI_POLY, open: 2008, plan: 'newtown', note: '洛东江西岸填海与三角洲开发的西釜山新中心（史实）' },
      { id: 'osiria', name: 'OSIRIA 东釜山旅游区', poly: OSIRIA_POLY, open: 2014, plan: 'expo', note: '机张沿海大型文旅度假与主题公园片区（史实）' },
      // 按 OSM admin_level 6 行政区划分
      { id: 'jung_dong', name: '中区·东区（南浦与釜山站老城）', district: ['中区', '东区'], open: 1980, plan: 'oldmix', note: '南浦洞、扎嘎其市场、龙头山与釜山站历史核心（史实）' },
      { id: 'busanjin', name: '釜山镇区（西面中心）', district: ['釜山镇区'], open: 1980, plan: 'cbd', note: '西面十字路口与釜田商圈，釜山地理与商业中心（史实）' },
      { id: 'dongnae_yj', name: '东莱区·莲堤区（市厅与社稷）', district: ['东莱区', '莲堤区'], open: 1980, plan: 'mix', note: '千年东莱古城、釜山市厅与社稷亚运会体育中心所在（史实）' },
      { id: 'nam_suyeong', name: '南区·水营区（广安里与大渊）', district: ['南区', '水营区'], open: 1980, plan: 'mix', note: '广安里海滩、门岘金融中心与庆星大/釜庆大高校带（史实）' },
      { id: 'seo_saha', name: '西区·沙下区（下端与多大浦）', district: ['西区', '沙下区'], open: 1980, plan: 'resind', note: '甘川山坡聚落、下端枢纽与新平—长林临港工业带（史实）' },
      { id: 'yeongdo', name: '影岛区', district: ['影岛区'], open: 1980, plan: 'resind', note: '与南浦一桥之隔的造船老岛与太宗台风景区（史实）' },
      { id: 'buk_sasang', name: '北区·沙上区（沙上工业与华明）', district: ['北区', '沙上区'], open: 1980, plan: 'resind', note: '洛东江东岸沙上工业区、龟浦枢纽与华明新城（史实）' },
      { id: 'geumjeong', name: '金井区（釜山大与老圃）', district: ['金井区'], open: 1980, plan: 'res', note: '釜山大学、温泉场与北门户老圃客运枢纽（史实）' },
      { id: 'haeundae', name: '海云台区', district: ['海云台区'], open: 1984, plan: 'mix', note: '海云台海水浴场与 1990 年代起建成的大型海滨新市区（史实）' },
      { id: 'gangseo', name: '江西区（大渚与西釜山）', district: ['江西区'], open: 1995, plan: 'resind', note: '洛东江三角洲大渚、金海机场与西釜山产业园区（史实）' },
      { id: 'gijang', name: '机张郡', district: ['机张郡'], open: 2002, plan: 'res', note: '东海沿岸渔港、海东龙宫寺与东釜山新镇（史实）' },
      { id: 'gimhae_c', name: '金海市', district: ['金海市'], open: 1998, plan: 'resind', note: '紧邻釜山西部、借轻电铁与釜山一体通勤的卫星城市（史实）' },
      { id: 'yangsan', name: '梁山市', district: ['梁山市'], open: 2000, plan: 'res', note: '釜山北翼沿洛东江谷地延展的卫星新城（史实）' },
    ],
    defaultRegion: { id: 'outer', name: '釜山近郊', open: 2005, plan: 'res', sim: true },
    plans: CM.DATA.plans,
    // 1980 年人口与就业中心（估算，地图范围约 335 万人）
    centers: [
      at(35.0995, 129.0315, { pop: 18000, jobs: 72000, r: 1.0 }),   // 南浦洞·光复洞·中央洞
      at(35.1152, 129.0422, { pop: 16000, jobs: 52000, r: 1.0 }),   // 釜山站·草梁
      at(35.1578, 129.0596, { pop: 22000, jobs: 85000, r: 1.2 }),   // 西面·釜田
      at(35.1408, 129.0600, { pop: 18000, jobs: 36000, r: 1.0 }),   // 凡一·门岘
      at(35.1820, 129.0765, { pop: 20000, jobs: 32000, r: 1.3 }),   // 莲山·市厅·巨堤
      at(35.2055, 129.0785, { pop: 18000, jobs: 26000, r: 1.2 }),   // 东莱·温泉场
      at(35.2315, 129.0885, { pop: 16000, jobs: 18000, r: 1.2 }),   // 釜山大·长箭
      at(35.1370, 129.1010, { pop: 18000, jobs: 22000, r: 1.3 }),   // 大渊·庆星大·南川
      at(35.1590, 129.1155, { pop: 16000, jobs: 18000, r: 1.2 }),   // 广安·水营
      at(35.1635, 129.1605, { pop: 9000, jobs: 11000, r: 1.3 }),    // 海云台
      at(35.1625, 128.9860, { pop: 17000, jobs: 42000, r: 1.3 }),   // 沙上工业区
      at(35.2070, 129.0055, { pop: 15000, jobs: 18000, r: 1.3 }),   // 德川·龟浦
      at(35.2360, 129.0135, { pop: 7000, jobs: 5000, r: 1.2 }),     // 华明
      at(35.1060, 128.9665, { pop: 15000, jobs: 22000, r: 1.3 }),   // 下端·槐亭
      at(35.0950, 128.9610, { pop: 8000, jobs: 18000, r: 1.1 }),    // 新平·长林
      at(35.0905, 129.0510, { pop: 16000, jobs: 18000, r: 1.1 }),   // 影岛
      at(35.2285, 128.8895, { pop: 7000, jobs: 8000, r: 1.2 }),     // 金海市厅
      at(35.2445, 129.2185, { pop: 3500, jobs: 3000, r: 1.0 }),     // 机张
    ],
    rural: { pop: 160, jobs: 35 },
    roadYears: {
      '京釜高速公路': 1970, '南海高速公路': 1973, '繁荣路': 1980, '东西高架路': 1994, '广安大桥': 2003,
      '中央高速公路': 1996, '大邱釜山高速公路': 2006, '釜山浦项高速公路': 2008, '南港大桥': 2008,
      '乙淑岛大桥': 2009, '釜山港大桥': 2014, '釜山外环高速公路': 2018,
    },
    bridgeYears: { '广安大桥': 2003, '南港大桥': 2008, '乙淑岛大桥': 2009, '釜山港大桥': 2014 },
    bridgeDefaultYear: 1980,
    railYears: { '京釜高速线': 2010, '釜山新港线': 2010, '东海线': 2016 },
    simRoads: [],
    landmarks: [
      Object.assign(at(35.1007, 129.0323), { id: 'bs_tower', name: '釜山塔（龙头山）', w: 46, d: 46, year: 1980, kind: 'tower', h: 120 }),
      Object.assign(at(35.1152, 129.0422), { id: 'bs_station', name: '釜山站', w: 180, d: 90, year: 1980, kind: 'hall' }),
      Object.assign(at(35.1798, 129.0750), { id: 'bs_cityhall', name: '釜山广域市厅', w: 110, d: 90, year: 1998, kind: 'hall', h: 118 }),
      Object.assign(at(35.1902, 129.0582), { id: 'bs_asiad', name: '釜山亚运会主体育场', w: 260, d: 240, year: 2001, kind: 'stadium' }),
      Object.assign(at(35.1691, 129.1360), { id: 'bs_bexco', name: 'BEXCO 釜山会展中心', w: 220, d: 150, year: 2001, kind: 'expo' }),
      Object.assign(at(35.1711, 129.1271), { id: 'bs_cinema', name: '釜山电影殿堂', w: 180, d: 110, year: 2011, kind: 'opera' }),
      Object.assign(at(35.1476, 129.0652), { id: 'bs_bifc', name: '釜山国际金融中心（BIFC）', w: 72, d: 72, year: 2014, kind: 'skyscraper', h: 289 }),
      Object.assign(at(35.1597, 129.1693), { id: 'bs_lct', name: '海云台 LCT 地标塔', w: 84, d: 84, year: 2019, kind: 'skyscraper', h: 412, shore: true }),
      Object.assign(at(35.2335, 129.0795), { id: 'bs_pnu', name: '釜山国立大学', w: 260, d: 220, year: 1980, kind: 'campus' }),
      Object.assign(at(35.1342, 129.1032), { id: 'bs_pknu', name: '釜庆大学与庆星大学', w: 240, d: 200, year: 1980, kind: 'campus' }),
      Object.assign(at(35.2837, 129.0666), { id: 'bs_beomeo', name: '梵鱼寺', w: 160, d: 140, year: 1980, kind: 'temple' }),
      Object.assign(at(35.0975, 129.0106), { id: 'bs_gamcheon', name: '甘川文化村', w: 180, d: 140, year: 2009, kind: 'garden' }),
      Object.assign(at(35.1682, 129.0574), { id: 'bs_citizenpark', name: '釜山市民公园', w: 260, d: 200, year: 2014, kind: 'garden' }),
      Object.assign(at(35.1884, 129.2233), { id: 'bs_yonggung', name: '海东龙宫寺', w: 120, d: 100, year: 1980, kind: 'temple', shore: true }),
    ],
    facilities: [
      // 图内国际机场与海港客运码头
      { id: 'bs_pus', n: '金海国际机场', t: 'air', at: ll(35.1748, 128.9470), rw: [ll(35.19406, 128.93742), ll(35.16947, 128.94059)], y0: 1980,
        pax: [[1980, 0.45], [1990, 1.1], [2000, 1.9], [2007, 2.3], [2015, 3.3], [2019, 4.6], [2020.3, 1.6], [2024, 4.2], [2035, 4.8]], note: '釜山唯一民用机场，位于洛东江西岸，2007 年启用国际航站楼。' },
      { id: 'bs_port', n: '釜山港国际客运码头', t: 'port', at: ll(35.1155, 129.0490), y0: [2015, 8], pax: [[2015.6, 0.6], [2025, 0.9]], note: '北港再开发区建成的现代国际邮轮与客滚轮码头。' },
      // 铁路与客运枢纽
      { id: 'bs_busan_st', n: '釜山站（KTX 总站）', t: 'rail', lm: 'bs_station', pax: [[1980, 2.2], [2004, 4.2], [2010, 5.4], [2025, 6.2]] },
      { id: 'bs_bujeon_st', n: '釜田站', t: 'rail', at: stAt('釜田', 35.1647, 129.0601), pax: [[1980, 0.8], [2016, 1.8], [2025, 2.4]] },
      { id: 'bs_gupo_st', n: '龟浦站', t: 'rail', at: stAt('龟浦', 35.2056, 128.9973), pax: [[1980, 1.0], [2004, 1.5], [2025, 1.6]] },
      { id: 'bs_nopo_bus', n: '老圃综合客运总站', t: 'rail', at: stAt('老圃', 35.2848, 129.0951), y0: 2001, pax: [[2001, 1.1], [2020, 1.3]] },
      // 核心商圈、金融、高校与文旅地标
      { id: 'bs_seomyeon_c', n: '西面商圈', t: 'shop', at: stAt('西面', 35.1578, 129.0596), w: [[1980, 0.046], [2000, 0.068], [2020, 0.072]] },
      { id: 'bs_nampo_c', n: '南浦洞与扎嘎其市场', t: 'shop', at: stAt('南浦', 35.0980, 129.0345), tour: true, w: [[1980, 0.056], [2000, 0.048], [2020, 0.042]] },
      { id: 'bs_centum_c', n: 'Centum City 商圈与电影殿堂', t: 'shop', at: stAt('Centum City', 35.1689, 129.1317), y0: 2009, tour: true, w: [[2009, 0.032], [2015, 0.056], [2025, 0.064]] },
      { id: 'bs_bifc_f', n: '釜山国际金融中心', t: 'cbd', lm: 'bs_bifc', y0: 2014, w: 0.036 },
      { id: 'bs_bexco_f', n: 'BEXCO 会展中心', t: 'venue', lm: 'bs_bexco', y0: 2001, tour: true, w: 0.028 },
      { id: 'bs_asiad_f', n: '釜山亚运会主体育场', t: 'stadium', lm: 'bs_asiad', y0: 2001, w: 0.026 },
      { id: 'bs_haeundae_f', n: '海云台海水浴场', t: 'scenic', at: ll(35.1587, 129.1604), tour: true, w: [[1980, 0.024], [2000, 0.042], [2020, 0.056]] },
      { id: 'bs_gwangalli_f', n: '广安里海滨', t: 'scenic', at: ll(35.1532, 129.1189), tour: true, w: [[1980, 0.016], [2003, 0.034], [2020, 0.042]] },
      { id: 'bs_taejongdae', n: '太宗台海崖公园', t: 'park', at: ll(35.0528, 129.0888), tour: true, w: 0.018 },
      { id: 'bs_gamcheon_f', n: '甘川文化村', t: 'scenic', lm: 'bs_gamcheon', y0: 2009, tour: true, w: 0.022 },
      { id: 'bs_pnu_f', n: '釜山国立大学', t: 'uni', lm: 'bs_pnu', w: 0.042 },
      { id: 'bs_pknu_f', n: '釜庆大与庆星大', t: 'uni', lm: 'bs_pknu', w: 0.036 },
      { id: 'bs_hosp', n: '釜山大学医院', t: 'hosp', at: stAt('土城', 35.1008, 129.0188), w: 0.042 },
    ],
    districtLabels: [],
    tourism: [[1980, 0.55], [1990, 0.78], [1996, 1.0], [2002.7, 1.45], [2003, 1.25], [2005, 1.4], [2012, 1.75], [2019, 2.1], [2020.25, 0.55], [2022, 1.15], [2024, 1.95], [2035, 2.2]],
    bg: {
      name: '公交', share: BG_SHARE, modes: MODES,
      road: [[1980, 0.22], [2000, 0.2], [2020, 0.18]],
      slow: [[1980, 1.38], [1995, 1.46], [2007, 1.34], [2020, 1.26]],
      speed: [[1980, 15]], wait: [[1980, 11], [1995, 9], [2007, 7], [2020, 6]],
      fare: [[1980, 90], [1985, 120], [1990, 170], [1995, 340], [2000, 580], [2007, 900], [2015, 1200], [2024, 1550], [2040, 2100]],
      maxShare: 0.8, waitCap: 15, lines: BG_LINES,
    },
    events: [
      { y: 1980, m: 1, tag: '史实', title: '1980 年的釜山', desc: '三百多万人口挤在山谷与港口之间，尚无地铁；路面公交在陡峭山道与老港通道间排起长龙。' },
      { y: 1985, m: 7, tag: '史实', title: '史实背景：釜山地铁 1 号线首段通车', desc: '1985 年 7 月老圃至凡内谷段开通，随后南延西面、釜山站与新平。本局线网由你亲手规划，真实线路不会自动出现。' },
      { y: 1994, m: 12, tag: '史实', title: '东西高架路通车', desc: '贯穿沙上与凡一的东西高架路建成，缓解老城东西向地面车流。' },
      { y: 1996, m: 9, tag: '史实', title: '首届釜山国际电影节开幕', desc: '南浦洞与海云台掀起亚洲电影热潮，随后水营机场迁出腾出 Centum City 黄金地段。' },
      { y: 1997, m: 11, tag: '史实', title: '韩国外汇危机', desc: '金融危机爆发导致地方财政收紧，部分基建工期顺延。', fx: { strike: { region: ['jung_dong', 'busanjin', 'buk_sasang'], jobs: 0.04 }, demand: { hw: 0.94, sh: 0.88, lz: 0.86, months: 10, fade: 1 } } },
      { y: 1999, m: 6, tag: '史实', title: '史实背景：釜山地铁 2 号线通车', desc: '连接西面、沙上与北区的 2 号线首段开通，2002 年延伸至海云台与苌山。' },
      { y: 2001, m: 9, tag: '史实', title: 'BEXCO 会展中心启用', desc: '水营机场旧址建成 BEXCO 国际会展中心，Centum City 商务区步入快车道。', fx: { grow: { region: ['centum', 'marine'], jobs: 1.6, years: 8 } } },
      { y: 2002, m: 9, tag: '史实', title: '第十四届釜山亚运会', desc: '继韩日世界杯之后，釜山亚运会于社稷主体育场盛大揭幕，全城迎来体育与旅游双高峰。', fx: { demand: { lz: 1.25, hub: 1.15, months: 1 }, sat: { v: 2, months: 6 } } },
      { y: 2003, m: 1, tag: '史实', title: '广安大桥（钻石大桥）通车', desc: '跨越水营湾的双层跨海悬索桥通车，南区与海云台直连成势，并催生釜山国际烟花节。' },
      { y: 2004, m: 4, tag: '史实', title: 'KTX 高速铁路通达釜山站', desc: '京釜高速铁路首期开通，首尔至釜山大幅提速，釜山站长途接驳客流激增。' },
      { y: 2005, m: 11, tag: '史实', title: 'APEC 釜山峰会举办 · 轻轨制式解锁', desc: '海云台冬柏岛与 BEXCO 成功承办 APEC 领导人会议；同年起解锁无人胶轮与高架轻轨（lrt 制式）。', fx: { demand: { lz: 1.12, hub: 1.08, months: 1 } } },
      { y: 2007, m: 10, tag: '史实', title: '金海机场国际航站楼启用与公交改革', desc: '金海国际机场国际航站楼投用，同期釜山推行地铁公交换乘优惠。' },
      { y: 2011, m: 9, tag: '史实', title: '史实背景：4 号线无人轻轨与金海轻电铁通车', desc: '韩国首条全自动胶轮轻轨 4 号线与连接沙上、金海机场、金海市区的轻电铁相继开通。' },
      { y: 2014, m: 5, tag: '史实', title: '釜山港大桥通车与 BIFC 落成', desc: '横跨釜山港主航道的斜拉桥通车，门岘国际金融中心大厦同期竣工。', task: { id: 'bs-e1', type: 'facShare', fac: 'bs_centum_c', target: 0.22, months: 48, rewardMonths: 1, title: 'Centum 电影与商圈', desc: '电影殿堂与 Centum City 商圈已成釜山新核心，让到这里的人里有 22% 乘坐轨道交通。' } },
      { y: 2016, m: 12, tag: '史实', title: '东海线广域电铁通车', desc: '釜田至日光间电气化广域电铁投运，大幅拉近主城与海云台、OSIRIA 及机张的距离。' },
      { y: 2020, m: 2, tag: '史实', title: '新冠肺炎疫情', desc: '疫情冲击国际航班与海滨旅游，随后逐步恢复。', fx: { demand: { hw: 0.82, sc: 0.55, sh: 0.72, lz: 0.45, hub: 0.35, months: 3, fade: 1 } } },
      { y: 2027, m: 1, tag: '模拟', title: '进入模拟发展阶段', desc: '此后人口、道路与片区变化按模拟规则推演，不代表真实历史。' },
    ],
    histTasks: [
      { id: 'bs1', appear: [1980, 6], deadline: [1989, 12], type: 'connect', reward: 46000, title: '第一条线：山谷南北脊梁', desc: '南浦老港、釜山站、西面与东莱串起全城最稠密的山谷主轴。连接南浦、釜山站、西面与东莱。', anchors: [sa('南浦'), sa('釜山站'), sa('西面'), sa('东莱')] },
      { id: 'bs2', appear: [1984, 1], deadline: [1994, 12], type: 'connect', reward: 48000, title: '北进釜山大与老圃', desc: '沿金井山东麓向北服务温泉场、釜山大与老圃客运门户。连接东莱、釜山大与老圃。', anchors: [sa('东莱'), sa('釜山大'), sa('老圃')] },
      { id: 'bs3', appear: [1985, 1], deadline: [1995, 12], type: 'connect', reward: 48000, title: '西南港口：下端与新平', desc: '沙下区与南浦之间仅靠狭窄山腰干道往来。连接扎嘎其、槐亭、下端与新平。', anchors: [sa('扎嘎其'), sa('槐亭'), sa('下端'), sa('新平')] },
      { id: 'bs4', appear: [1990, 1], deadline: [2001, 12], type: 'connect', reward: 56000, title: '穿山东西轴：沙上到水营', desc: '从西郊沙上工业区经西面、大渊贯通至水营与广安里。连接沙上、西面、大渊与水营。', anchors: [sa('沙上'), sa('西面'), sa('大渊'), sa('水营')] },
      { id: 'bs5', appear: [1995, 1], deadline: [2002, 8], type: 'connect', reward: 60000, title: '迎接 2002 亚运会与海云台', desc: '亚运会开幕前，把综合运动场、莲山、Centum City 与海云台接入同一张轨网。', anchors: [sa('综合运动场'), sa('莲山'), sa('Centum City'), sa('海云台')] },
      { id: 'bs6', appear: [1996, 1], deadline: [2008, 12], type: 'coverage', target: 0.28, reward: 58000, title: '覆盖釜山主要城区', desc: '步行 15 分钟可达轨道车站的人口不低于全图人口的 28%。' },
      { id: 'bs7', appear: [1998, 1], deadline: [2010, 12], type: 'connect', reward: 54000, title: '洛东江走廊：华明与湖浦', desc: '沙上、德川、华明与北翼湖浦新城沿洛东江东岸快速扩张。连接沙上、德川、华明与湖浦。', anchors: [sa('沙上'), sa('德川'), sa('华明'), sa('湖浦')] },
      { id: 'bs8', appear: [2002, 1], deadline: [2012, 12], type: 'connect', reward: 58000, title: '北环横贯：大渚到水营', desc: '打通万德山隧道走廊，串联洛东江西岸大渚、德川、美南与水营。连接大渚、德川、美南与水营。', anchors: [sa('大渚'), sa('德川'), sa('美南'), sa('水营')] },
      { id: 'bs9', appear: [2005, 6], deadline: [2015, 12], type: 'connect', reward: 64000, title: '跨洛东江直抵金海机场', desc: '金海国际机场国际航站楼投用，可用地铁或新解锁的轻轨制式串联沙上、金海机场、大渚与金海市厅。', anchors: [sa('沙上'), sa('金海机场'), sa('大渚'), sa('金海市厅')] },
      { id: 'bs10', appear: [2007, 1], deadline: [2018, 12], type: 'connect', reward: 52000, title: '东北部轻轨：美南到安平', desc: '东莱与金井、机张之间的盘如、盘松住区急需轨道衔接。连接美南、东莱、盘如农产品市场与安平。', anchors: [sa('美南'), sa('东莱'), sa('盘如农产品市场'), sa('安平')] },
      { id: 'bs11', appear: [2012, 1], deadline: [2024, 12], type: 'connect', reward: 58000, title: '延伸西海滩与东海岸', desc: '把西南端多大浦海水浴场与东翼新海云台、松亭旅游海岸全部纳入轨网。连接新平、多大浦海水浴场，并衔接海云台与松亭。', anchors: [sa('新平'), sa('多大浦海水浴场'), sa('海云台'), sa('松亭')] },
    ].map(function (t) { if (t.anchors) t.anchors = t.anchors.filter(Boolean); return t; }),
    dynTasks: [
      { id: 'bsd1', from: [1995, 1], to: [2015, 12], type: 'connect', months: 36, reward: 38000, title: '广安里与高校带', desc: '庆星大、釜庆大与广安里海滨客流密集。连接西面、国际金融中心·釜山银行、庆星大·釜庆大与广安。', anchors: [sa('西面'), sa('国际金融中心·釜山银行'), sa('庆星大·釜庆大'), sa('广安')] },
      { id: 'bsd2', from: [2008, 1], to: [2024, 12], type: 'connect', months: 36, reward: 42000, title: '鸣旨国际新都市', desc: '西釜山鸣旨新城入住率迅速提高，需要直连下端与西面方向。连接下端、鸣旨与沙上。', anchors: [sa('下端'), anchor('鸣旨国际新都市', 35.0950, 128.9165, 4), sa('沙上')] },
      { id: 'bsd3', from: [2014, 1], to: [2026, 12], type: 'connect', months: 36, reward: 40000, title: '东釜山 OSIRIA 与机张', desc: '海云台以东的松亭、OSIRIA 旅游区与机张需要便捷轨道接驳。连接海云台、OSIRIA 与机张。', anchors: [sa('海云台'), sa('OSIRIA'), sa('机张')] },
    ].map(function (t) { t.anchors = t.anchors.filter(Boolean); return t; }),
    taskNote: '历史主题任务参考釜山 1980 年起的发展脉络（南北山谷中轴、沙上—海云台东西线、2002 亚运会与 Centum City、跨洛东江金海机场轻电铁、安平轻轨与海岸延伸），不要求复刻真实线位。',
    scenarios: [
      { id: 'bs-sc1', theme: '釜山：山海东西轴', title: '跨水营江直抵海云台', type: 'budgetConnect', from: [1992, 1], to: [2015, 12], months: 60, rewardMonths: 3, budgetX: 1.3,
        anchors: [['西面', 3], ['水营', 3], ['Centum City', 3], ['海云台', 3]],
        desc: '老城与海云台之间隔着荒岭山与水营江。用有限预算修通东西动脉并跨水营江直达 Centum City 与海云台。',
        tips: ['穿荒岭山或绕南川海岸线要平衡隧道加价与客流覆盖', '水营与 Centum City 适合设置大中型换乘站', '沿线海滨客流会随 2002 亚运会与电影节大幅增长'] },
      { id: 'bs-sc2', theme: '釜山：跨洛东江', title: '轻轨联结金海机场', type: 'budgetConnect', from: [2005, 1], to: [2025, 12], months: 60, rewardMonths: 3, budgetX: 1.3,
        anchors: [['沙上', 3], ['金海机场', 3], ['大渚', 3]],
        desc: '洛东江把金海国际机场与主城隔开。善用 2005 年解锁的高架轻轨或地铁制式，在预算内跨江接通沙上、金海机场与大渚。',
        tips: ['2005 年起可切换轻轨（lrt）制式，高架轨道与车站造价显著低于地铁', '跨洛东江段尽量缩短跨水长度以节省桥梁/隧道附加费', '沙上站可同时对接主城地铁与西釜山客流'] },
    ],
    dataNote: [
      ['真实地理', 'hist', '大韩海峡与釜山湾海岸线、洛东江与水营江、金井山等山地林地、道路与跨海大桥、京釜线与东海线铁路、行政区与地名来自 OpenStreetMap（© OpenStreetMap 贡献者，ODbL 1.0），按 250 m 网格投影并按韩国汉字地名惯例转为简体中文。'],
      ['史实参考', 'hist', '1985 釜山 1 号线、1996 水营机场迁出与电影节、2002 亚运会与世界杯、2003 广安大桥、2004 KTX、2011 4 号线轻轨与金海轻电铁、2014 釜山港大桥与 2016 东海线广域电铁。'],
      ['估算', 'est', '1980 年人口与就业分布、增长曲线、公交比重、金海机场客流、造价、拨款、票价与韩元经营参数。'],
      ['模拟', 'sim', '2026 年之后的发展、居民出行选择、道路拥堵、客流与财政结果。真实釜山地铁与轻轨不会自动出现。'],
      ['', '', '本图为非商业社区扩展地图，模拟结果不得作为真实釜山交通规划预测。'],
    ],
    // 线路配色参考釜山都市铁道（1 橙、2 绿、3 棕、4 蓝、轻电铁紫、东海蓝）
    lineColorsNice: ['#f06a00', '#81bf48', '#bb8c00', '#217dcb', '#875cac', '#0054a6', '#e6186c', '#00a5de', '#cd7c2f', '#2ecc71'],
  };

  data.places = (G.places || []).map(function (p) { return [p[0], p[1], p[2], p[3]]; });
  for (const lm of data.landmarks) lm.real = true;

  (CM.MAP_LIST = CM.MAP_LIST || []).push({
    id: 'bs', name: '釜山', title: '釜山 · 1980', sub: '真实地理 · 1980 年起 · 韩元 · 地铁与轻轨 · 社区扩展',
    desc: '从 1980 年尚无地铁的山海港城釜山开始：在金井山、荒岭山与洛东江口之间开辟南北谷地与东西跨海走廊，迎接 2002 亚运会与 Centum City 崛起，2005 年起解锁无人胶轮与金海轻电铁制式，连起金海机场、海云台与鸣旨新城。',
    facts: [['范围', '37 km × 32 km'], ['起始', '1980 年'], ['人口', '约 335 万'], ['货币', '韩元'], ['制式', '地铁 + 轻轨（2005）'], ['模式', '经营挑战 / 自由建造']],
    modes: ['challenge', 'free'], kind: 'real', mapVersion: 1,
    region: '韩国', tagline: '山海谷城与洛东江口，从南浦修到海云台', difficulty: 3, tags: ['无地铁开局', '山海跨湾', '地铁与轻轨', '社区扩展'],
    intro: '1980 年的釜山已逾三百三十万人口，是韩国第一大港口与第二大都市，却尚未开通地铁。金井山、白杨山与荒岭山将城区分割为条状山谷与海湾，西侧宽阔的洛东江把金海国际机场与主城隔开。接下来四十余年，水营机场蜕变为 Centum City、2002 年釜山亚运会与世界杯接踵而至、广安大桥与北港更新重塑海岸线、2005 年起更可解锁无人轻轨制式跨江直通金海机场。',
    features: [
      ['mountain', '山海地形与洛东江口', '穿山隧道与跨洛东江/海湾高造价并存，线位取舍极具策略性'],
      ['train', '地铁 + 无人轻轨双制式', '2005 年起解锁轻轨（lrt）制式，高架造价低、转弯灵活，适合机场线与山谷支线'],
      ['stadium', '2002 亚运会与 Centum City', '水营旧机场转型国际会展商务城，2002 亚运会、电影节与釜山烟花节带来客流高峰'],
      ['plane', '图内金海国际机场', '双跑道与国内/国际 3D 航站楼位于洛东江西岸，是西釜山重要航空门户'],
    ],
    highlights: [[1985, '釜山首条地铁通车'], [1996, '水营机场迁出与首届电影节'], [2002, '釜山亚运会与世界杯'], [2004, 'KTX 通达釜山站'], [2005, 'APEC 峰会 · 轻轨制式解锁'], [2014, '釜山港大桥与 BIFC 落成']],
    geo: G, data: data,
    econ: { devOffset: 10, money: 1 },
    cfg: {
      W: 148, H: 128, ZONE: 4, START: { y: 1980, m: 1, d: 1, minute: 360 },
      systems: {
        list: ['metro', 'lrt'], def: 'metro',
        metro: { name: '地铁', short: '地铁', tip: '全立交、大运量干线地铁：穿山与核心走廊主力，造价高、运力大' },
        lrt: { name: '轻轨', short: '轻轨', tip: '釜山 4 号线无人胶轮轻轨与金海轻电铁式样：支持高架与地下，高架轨道约为地铁高架六成、车站约四成五，转弯灵活，适合机场与山谷支线', from: 2005, types: ['elevated', 'underground'], carsBySize: { S: 2, M: 4, L: 6, XL: 6 }, carCap: 150, vmaxK: 0.85, dwell: 22, maxKmh: 70, track: { elevated: 0.6, underground: 0.85 }, station: { elevated: 0.45, underground: 0.78 }, stationOps: 0.52, minRK: 0.4 },
      },
      workWeek: { sat: [[1980, 0.92], [1995, 0.78], [2004.5, 0.45], [2011, 0.2], [2020, 0.1]], school: [[1980, 1], [2005.3, 0.75], [2006.3, 0.5], [2012.2, 0]] },
      growth: Object.assign({}, CM.CFG.growth, {
        popCurve: [[1980, 3.35e6], [1985, 3.72e6], [1990, 4.05e6], [1995, 4.20e6], [2000, 4.25e6], [2005, 4.34e6], [2010, 4.42e6], [2015, 4.48e6], [2020, 4.46e6], [2026, 4.40e6], [2035, 4.25e6], [2050, 4.00e6], [2300, 3.85e6]],
        histEnd: 2026,
        jobsRatio: [[1980, 0.37], [1990, 0.42], [2000, 0.445], [2010, 0.47], [2020, 0.49], [2040, 0.49]],
      }),
      money: { code: 'KRW', unit: '韩元', wan: '万韩元', yi: '亿韩元', sym: '₩' },
      econBase: 1980,
      choice: Object.assign({}, CH, {
        vot: [[1980, 650], [1985, 1150], [1990, 2400], [1995, 4300], [2000, 5800], [2005, 8200], [2010, 10600], [2015, 13000], [2020, 15500], [2030, 19500], [2050, 29000]],
        carCostPerKm: [[1980, 80], [1990, 120], [2000, 160], [2010, 230], [2020, 260], [2050, 380]],
        parking: [[1980, 280], [1990, 950], [2000, 1900], [2010, 3200], [2020, 4600], [2050, 6600]],
        occupancy: [[1980, 3.2], [1988, 2.4], [1995, 1.9], [2000, 1.7], [2010, 1.5], [2020, 1.4], [2050, 1.35]],
        workerRate: [[1980, 0.38], [1990, 0.43], [2000, 0.45], [2010, 0.475], [2020, 0.495], [2050, 0.495]],
        hoRate: sh(CH.hoRate),
        distDecayHW: [[1980, 5.5], [1995, 7.2], [2010, 8.6], [2030, 9.4]],
        distDecayHO: [[1980, 2.8], [1995, 3.6], [2010, 4.3], [2030, 4.8]],
        purposeShare: { sc: sh(CH.purposeShare.sc), md: sh(CH.purposeShare.md), lz: sh(CH.purposeShare.lz) },
      }),
      cost: Object.assign({}, CM.CFG.cost, {
        trackPerKm: { underground: 850000, surface: 170000, elevated: 340000 },
        riverPerKm: { underground: 600000, surface: 420000, elevated: 420000 },
        hillPerKm: 240000, protectedPerKm: 160000,
        station: { underground: { S: 190000, M: 290000, L: 430000 }, elevated: { S: 95000, M: 145000, L: 215000 }, surface: { S: 58000, M: 90000, L: 135000 } },
        demolishPerCell: 650000,
        inflation: COST_INF,
      }),
      ops: Object.assign({}, CM.CFG.ops, { carKmCost: 0.085, stationDaily: { S: 60, M: 100, L: 175 }, inflation: OPS_INF }),
      fareDefault: { mode: 'flat', flat: 100 }, fareRange: { min: 0, max: 1800, step: 10, scale: true },
      economy: Object.assign({}, CM.CFG.economy, {
        startFunds: 8500000,
        grantBase: [[1980, 420000], [1985, 680000], [1990, 1180000], [1995, 1750000], [1998, 1850000], [2002, 2350000], [2010, 3150000], [2020, 3750000], [2030, 4450000], [2050, 6200000]],
        debtLimit: -5800000, rewardScale: 30,
        bonds: { local: { rate: [[1980, 0.16], [1984, 0.12], [1990, 0.115], [1997, 0.14], [1999, 0.085], [2005, 0.045], [2010, 0.04], [2015, 0.022], [2020, 0.016], [2050, 0.025]], quotaMonths: 6, capMonths: 30 }, ct: { spread: 0.015, quotaMonths: 4, capMonths: 18 }, term6: 0.004 },
      }),
      macro: {
        area: '地图范围（釜山广域市及金海、梁山近郊）', region: '韩国',
        gdp0: 450000000, revRatio: [[1980, 0.13], [1995, 0.15], [2020, 0.17], [2040, 0.17]], revElastic: 1.3,
        prod: [[1980, 0.055], [1983, 0.065], [1990, 0.052], [1996, 0.042], [2000, 0.038], [2008, 0.028], [2012, 0.022], [2020, 0.018], [2050, 0.012]],
        infl: CPI, longRun: { infl: 0.02 }, histEnd: 2026,
        ref: { label: '韩国实际 GDP 增速参考', src: '公开统计时期均值与重点年份（近似值）', periods: [[1981, 1989, 0.098], [1990, 1996, 0.079], [1999, 2007, 0.059], [2010, 2019, 0.033]], points: [[1980, -0.016], [1998, -0.051], [2009, 0.008], [2020, -0.007]] },
        struct: { trade: 0.72, fin: 0.45, ind: 0.58, tour: 0.52, prop: 0.55 },
        events: [
          { id: 'kr_1980', y: 1980, m: 1, kind: 'local', scope: '全国', title: '1980 年经济负增长', desc: '第二次石油危机叠加政局变动导致短期负增长，次年恢复高速扩张。', lv: [-0.03, -0.012, 0] },
          { id: 'kr_imf1997', y: 1997, m: 11, kind: 'fin', scope: '全国', title: '外汇危机', desc: '韩国向 IMF 申请救助，企业重组与财政收紧冲击就业与投资。', lv: [-0.005, -0.08, -0.04, -0.015, 0] },
          { id: 'bs_asiad2002', y: 2002, m: 9, kind: 'boom', scope: '本地', title: '釜山亚运会与世界杯', desc: '国际赛事与广安大桥、BEXCO 投资带动港口与文旅服务业走强。', lv: [0.008, 0.004, 0] },
          { id: 'gfc2008', y: 2008, m: 9, scale: 0.85 },
          { id: 'kr_mers2015', y: 2015, m: 6, kind: 'epi', scope: '全国', title: '中东呼吸综合征', desc: '旅游与零售短暂受挫，约两个月后恢复。', lv: [-0.004, 0] },
          { id: 'covid2020', y: 2020, m: 3, scale: 0.65 },
          { id: 'infl2022', y: 2022, m: 3 },
        ],
      },
    },
    cam: { cx: 74, cy: 66, zoom: 16 },
  });
})(window.CM);
