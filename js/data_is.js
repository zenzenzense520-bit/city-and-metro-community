'use strict';
// 伊斯坦布尔 · 1980 场景（非商业社区改版）。地理来自 OpenStreetMap（geo_is.js，现代数据，含博斯普鲁斯海峡、金角湾、马尔马拉海、小切克梅杰湖与王子群岛海岸线），
// 覆盖 44 km × 35 km（跨越欧亚两大洲 30 个行政区：欧洲侧法提赫历史半岛、贝伊奥卢塔克西姆、贝西克塔什、希什利、莱文特、巴克尔柯伊、阿塔图尔克机场、巴沙克谢希尔；
// 亚洲侧于斯屈达尔、卡德柯伊、阿塔谢希尔伊斯坦布尔金融中心、于姆拉尼耶、马尔泰佩、卡尔塔尔与王子群岛）。
// 本文件补充 1980 年无现代地铁开局、地铁 + 1992 解锁 T1 现代有轨电车（tram 制式）、博斯普鲁斯海峡与金角湾跨洲沉管隧道工程、
// 历史半岛世界遗产保护与拜占庭/新石器重度地下考古、1999 伊兹密特马尔马拉大地震、2005 土耳其里拉删六零货币改革（1,000,000 TRL = 1 TRY）、
// 图内阿塔图尔克国际机场（2019 停航）+ 西北伊斯坦布尔新国际机场与东南萨比哈·格克琴双边缘接驳。坐标单位为格（250 m），用 ll(纬度, 经度) 换算。
(function (CM) {
  const G = CM.GEOS && CM.GEOS.is; if (!G) return;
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

  // ---------------- 土耳其通胀曲线与 2005 删六零货币改革（1,000,000 TRL = 1 TRY） ----------------
  // 1980 年旧里拉单程基准约 40 TRL；经 1980–2004 高通胀（累计约 25,500 倍）于 2004 年底达约 102 万旧里拉，
  // 2005 年 1 月实行 1,000,000:1 新里拉改革后票价精准落至 ₺1.02；之后 2005–2026（含 2022–2024 高通胀）约涨 20 倍至 ~₺20
  const TR_R = [
    // 1980–1989（旧里拉高通胀期）
    0.58, 0.36, 0.32, 0.34, 0.46, 0.44, 0.36, 0.40, 0.65, 0.62,
    // 1990–1999（持续 60–85% 慢性高通胀）
    0.60, 0.65, 0.68, 0.65, 0.88, 0.78, 0.72, 0.75, 0.72, 0.58,
    // 2000–2004（2001 金融危机后逐步回落，2005.1 删去六个零）
    0.50, 0.52, 0.42, 0.24, 0.11,
    // 2005–2015（新里拉 TRY 稳定成长期）
    0.085, 0.095, 0.088, 0.104, 0.063, 0.085, 0.065, 0.088, 0.075, 0.088, 0.078,
    // 2016–2026（含 2022–2024 高通胀冲高与逐步收敛）
    0.082, 0.112, 0.165, 0.150, 0.125, 0.195, 0.62, 0.52, 0.46, 0.28, 0.18,
  ];
  const TR_INFL = TR_R.map(function (r, i) { return [1980 + i, r]; });
  const LONG_INFL = 0.08;
  const COST_PREM = 0.008, OPS_PREM = 0.005;
  const COST_INFL = TR_R.map(function (r, i) { return [1980 + i, r + COST_PREM]; }).concat([[2027, LONG_INFL + COST_PREM]]);
  const OPS_INFL = TR_R.map(function (r, i) { return [1980 + i, r + OPS_PREM]; }).concat([[2027, LONG_INFL + OPS_PREM]]);
  const level = function (y, prem) {
    let f = 1;
    for (let t = 1980; t < y; t++) f *= 1 + (t - 1980 < TR_R.length ? TR_R[t - 1980] : LONG_INFL) + (prem || 0);
    return f;
  };
  const nominal = function (real, years, prem) { return years.map(function (y) { return [y, +(U.interp(real, y) * level(y, prem || 0)).toPrecision(4)]; }); };
  const YEARS = []; for (let y = 1980; y <= 2026; y += 2) YEARS.push(y); YEARS.push(2030, 2050);

  // 关键功能多边形
  const R4 = function (n, s, w, e) { return poly([[n, w], [n, e], [s, e], [s, w]]); };
  const ISL_AIR = R4(40.9960, 40.9600, 28.7980, 28.8360);
  const BELGRAD = R4(41.1700, 41.1420, 28.9350, 29.0250);
  const LEVENT_CBD = R4(41.1220, 41.0660, 28.9940, 29.0300);
  const ATASEHIR_FC = R4(41.0060, 40.9860, 29.0950, 29.1320);
  const MARMARA_QUAKE = R4(41.0150, 40.9550, 28.7050, 28.8750);

  // 背景交通：马尔马拉欧亚城铁走廊（2013 海底隧道贯通欧亚）与两座百年老火车总站
  const BG_LINES = [
    { id: 'is_eu_sub', kind: 'rail', name: '欧洲侧马尔马拉市郊铁路（锡尔凯吉—哈尔卡勒）', color: '#1b5e20', speed: 68, head: [[1980, 20], [2019.2, 10]],
      stops: [['锡尔凯吉', ...rlAt('锡尔凯吉', 41.0148, 28.9772)], ['耶尼卡普', ...rlAt('耶尼卡普', 41.0052, 28.9516)], ['卡兹勒泉', ...rlAt('卡兹勒泉', 40.9927, 28.9169)], ['巴克尔柯伊', ...rlAt('巴克尔柯伊', 40.9804, 28.8724)], ['哈尔卡勒', ...rlAt('哈尔卡勒', 41.0183, 28.7665)]] },
    { id: 'is_as_sub', kind: 'rail', name: '亚洲侧安纳托利亚铁路（海达尔帕夏—彭迪克）', color: '#0d47a1', speed: 70, head: [[1980, 20], [2019.2, 10]],
      stops: [['海达尔帕夏火车总站', ...rlAt('海达尔帕夏火车总站', 40.9966, 29.0193)], ['瑟于特吕泉', ...rlAt('瑟于特吕泉', 40.9906, 29.0380)], ['博斯坦吉', ...rlAt('博斯坦吉', 40.9540, 29.0949)], ['马尔泰佩', ...rlAt('马尔泰佩', 40.9209, 29.1333)], ['卡尔塔尔', ...rlAt('卡尔塔尔', 40.8888, 29.1911)]] },
    { id: 'is_marmaray', kind: 'rail', name: '马尔马拉跨洲海底隧道铁路（欧亚贯通）', color: '#c62828', speed: 82, head: [[2013.8, 10], [2019.2, 8]], y0: [2013, 10],
      stops: [['哈尔卡勒', ...rlAt('哈尔卡勒', 41.0183, 28.7665)], ['巴克尔柯伊', ...rlAt('巴克尔柯伊', 40.9804, 28.8724)], ['耶尼卡普', ...rlAt('耶尼卡普', 41.0052, 28.9516)], ['锡尔凯吉', ...rlAt('锡尔凯吉', 41.0148, 28.9772)], ['于斯屈达尔', ...rlAt('于斯屈达尔', 41.0256, 29.0131)], ['艾勒勒克泉', ...rlAt('艾勒勒克泉', 41.0001, 29.0301)], ['瑟于特吕泉', ...rlAt('瑟于特吕泉', 40.9906, 29.0380)], ['博斯坦吉', ...rlAt('博斯坦吉', 40.9540, 29.0949)]] },
  ];

  const data = {
    traits: [
      { use: 'crossing', star: true, icon: 'bridge', label: '博斯普鲁斯海峡与金角湾跨洲工程',
        text: '横跨欧亚两大洲的博斯普鲁斯海峡水深流急，北侧还有弯曲的金角湾；水下沉管隧道与跨海大桥造价极高，却是千万级跨洲通勤的生命线',
        why: '伊斯坦布尔是世界上唯一横跨欧亚两大洲的特大都市：1973、1988 年两座跨洲悬索桥早已不堪重负，2013 年水深 60 米的马尔马拉跨洲海底隧道改写了两大洲通勤格局。' },
      { use: 'conserve', level: 'heavy', star: true, icon: 'building', label: '历史半岛（君士坦丁堡）世界遗产保护',
        text: '圣索菲亚、蓝色清真寺、托普卡珀宫与大巴扎所在的法提赫老城严禁高架切割，地铁深埋造价高，地面可由 1992 年解锁的 T1 现代电车穿行',
        regions: ['fatih_old'],
        guards: ['is_hagia', 'is_blue_mosque', 'is_topkapi', 'is_galata'],
        why: '伊斯坦布尔历史半岛 1985 年列入 UNESCO 世界遗产，M2 线仅以金角湾高架桥切边进入老城地下，苏丹阿合麦特核心则由著名的 T1 现代电车服务。' },
      { use: 'archaeo', level: 'heavy', star: true, icon: 'building', label: '拜占庭狄奥多西古港与新石器地下考古',
        text: '在耶尼卡普、锡尔凯吉与于斯屈达尔深挖隧道极易撞上拜占庭沉船群与八千五百年前新石器遗址，触发考古保护费并显著提升老城旅游吸引力',
        regions: ['fatih_old', 'beyoglu', 'uskudar'],
        why: '马尔马拉与 M2 耶尼卡普换乘枢纽建设期间出土 37 艘拜占庭古沉船与 8500 年前新石器村落，使工程延期四年却成就世界级考古奇观。' },
      { use: 'disaster', level: 'heavy', icon: 'wave', label: '1999 年伊兹密特 / 马尔马拉大地震',
        text: '1999 年 8 月 7.6 级马尔马拉大地震震动双洲，促使全城大幅升级海底隧道与地下车站抗震设防标准',
        viz: { kind: 'blackout', d: 17, days: 5 },
        on: { y: 1999, m: 8, title: '1999 年 8 月马尔马拉 7.6 级大地震', desc: '8 月 17 日凌晨北安纳托利亚断层强震撼动伊斯坦布尔，西翼阿夫吉拉尔与马尔马拉沿岸严重受损；全市随即大幅收紧轨道与跨海隧道抗震设防标准。' },
        damage: { area: MARMARA_QUAKE },
        why: '1999 年 8 月 17 日伊兹密特大地震深刻影响了马尔马拉海底沉管隧道的抗震设计与伊斯坦布尔城市更新。' },
      { use: 'currency', icon: 'coin', label: '2005 年土耳其新里拉删六零改革',
        why: '历经 1980—2004 年持续高通胀后，2005 年 1 月 1 日土耳其以 1,000,000 旧里拉（TRL）= 1 新里拉（TRY）删去六个零，账目自动切换。' },
      { use: 'newDistrict', icon: 'building', label: '莱文特金融脊梁与伊斯坦布尔金融中心',
        text: '欧洲侧莱文特—马斯拉克摩天商务走廊于 1990—2000 年代崛起；亚洲侧阿塔谢希尔则在 2020 年代建成宏大的伊斯坦布尔金融中心',
        why: '伊斯坦布尔形成欧洲莱文特—希什利与亚洲阿塔谢希尔—卡德柯伊双洲金融格局。' },
      { use: 'foresight', level: 'mid', icon: 'flag', label: '莱文特—马斯拉克金融走廊提前布局',
        id: 'is-levent', at: 'is_sapphire', ym: [2002, 1], before: 2000, r: 6, region: 'levent_cbd', title: '莱文特摩天金融脊梁成型',
        hit: '土耳其各大银行总部与摩天楼沿着大河大街排成钢铁森林，早已贯通的{st}站轻松吞吐了数以十万计的欧洲侧白领通勤。',
        miss: '莱文特与第四莱文特摩天楼林立，大河大街却缺少大运量地铁，早晚高峰寸步难行。',
        why: '2000 年 M2 线通抵塔克西姆—第四莱文特，推动莱文特与马斯拉克成长为东南欧最大金融 CBD。' },
      { use: 'foresight', level: 'light', icon: 'flag', label: '亚洲侧伊斯坦布尔金融中心提前布局',
        id: 'is-ifc', at: 'is_ifc', ym: [2023, 4], before: 2021, r: 7, region: 'atasehir_fc', title: '伊斯坦布尔国际金融中心启幕',
        hit: '矗立亚洲侧阿塔谢希尔的国家级金融中心盛大开园，早已建成的{st}站让跨洲金融精英无需拥堵即可畅行两岸。',
        miss: '伊斯坦布尔金融中心在亚洲侧启用，但周边高速严重拥堵，急需新的地铁走廊疏解。',
        why: '2023 年 4 月启用的伊斯坦布尔金融中心（İFM）坐落阿塔谢希尔，带动亚洲侧 M12 等新线建设。' },
      { use: 'portal', label: '伊斯坦布尔新国际机场（西北）与萨比哈机场（东南）',
        why: '2019 年 4 月老阿塔图尔克机场关闭客运并整体迁往西北方巨型新机场（IST，由 M11 快线连接）；亚洲侧东南缘则由 2001 年启用的萨比哈·格克琴机场（SAW）分担。' },
      { use: 'tourism', icon: 'camera', label: '圣索菲亚、蓝色清真寺、大巴扎与博斯普鲁斯',
        text: '圣索菲亚、蓝色清真寺、托普卡珀宫、大巴扎、加拉塔石塔与塔克西姆独立大街吸引千万级国际游客，10 月 29 日共和国日更有海峡盛大烟花',
        why: '伊斯坦布尔常年位居全球最受游客欢迎城市前列。' },
      { use: 'scenic', label: '贝尔格莱德森林与王子群岛', why: '北翼水源保护区贝尔格莱德森林与马尔马拉海上的无车王子群岛严禁普通城市开发。' },
      { use: 'finance', flavor: 'tr' },
    ],
    city: '伊斯坦布尔', festivals: ['cumhuriyet', 'ramadan', 'nye'],
    riverName: '博斯普鲁斯海峡', seaName: '博斯普鲁斯海峡与马尔马拉海', hsrYear: 2014,
    roadsAtStart: true,
    stages: [[1989, '两洲过渡与首条轻地铁'], [1999, '现代电车与大地震考验'], [2009, '删六零改革与双洲扩网'], [2019, '马尔马拉跨洲与新巨型机场']], stageLast: '欧亚超级都会时代',
    eras: [
      { id: 'is-e1', from: 1980, name: '千万门户与两洲轮渡时代', tag: '史实',
        summary: '史实：1980 年的伊斯坦布尔人口接近五百万，欧亚两岸全靠 1973 年落成的博斯普鲁斯大桥与密集轮渡相连，尚未建成现代地铁（仅存 1875 年百年地下缆车 Tünel）；1988 年第二跨海大桥通车，1989 年首条现代轨道 M1 线在欧洲侧启运。估算：欧洲西郊与亚洲卡德柯伊—于姆拉尼耶人口暴涨。',
        grow: { pop: { fatih_old: 0.75, beyoglu: 0.8, bakirkoy_bahc: 1.65, bagcilar_esen: 2.2, gaziosman: 2.0, kadikoy: 1.45, uskudar: 1.45, umraniye: 2.2, maltepe_kartal: 1.85 },
          jobs: { fatih_old: 1.25, beyoglu: 1.35, sisli_besik: 1.55, levent_cbd: 1.8, kadikoy: 1.4, bakirkoy_bahc: 1.4 } },
        demand: { decayHW: 0.94 },
        corridors: [{ a: 'uskudar', b: 'fatih_old', f: 1.25 }, { a: 'kadikoy', b: 'sisli_besik', f: 1.25 }, { a: 'bagcilar_esen', b: 'fatih_old', f: 1.3 }],
        goals: [{ id: 'is-g1', type: 'connect', months: 48, reward: 52000, title: '首条现代轨道：阿克萨赖到机场走廊', desc: '欧洲西翼与阿塔图尔克国际机场急需大运量轨道。连接阿克萨赖、长途客运站、巴克尔柯伊-因吉尔利与阿塔图尔克机场。', anchors: [sa('阿克萨赖'), sa('长途客运站'), sa('巴克尔柯伊-因吉尔利'), sa('阿塔图尔克机场')].filter(Boolean) }] },
      { id: 'is-e2', from: 1992, name: '现代电车、高通胀与 1999 强震', tag: '史实',
        summary: '史实：1992 年穿梭老城的 T1 现代有轨电车（tram 制式）正式解锁并成为日均数十万人次的传奇电车线！同年莱文特摩天金融区加速成型，1999 年 8 月经历马尔马拉 7.6 级大地震考验，2000 年 M2 线通达塔克西姆—第四莱文特，2001 年亚洲侧萨比哈·格克琴机场启用。估算：高通胀推升建造成本，但城市仍爆发式扩张。',
        grow: { pop: { bagcilar_esen: 2.0, basaksehir: 2.6, gaziosman: 1.85, umraniye: 2.0, atasehir: 2.2, maltepe_kartal: 1.8, fatih_old: 0.65 },
          jobs: { levent_cbd: 2.6, sisli_besik: 1.65, bakirkoy_bahc: 1.5, kadikoy: 1.5, umraniye: 1.7, atasehir: 1.8 } },
        demand: { sh: 1.06, lz: 1.10, decayHW: 1.04 },
        corridors: [{ a: 'levent_cbd', b: 'beyoglu', f: 1.3 }, { a: 'umraniye', b: 'uskudar', f: 1.25 }] },
      { id: 'is-e3', from: 2005, name: '新里拉改革与马尔马拉跨洲海底隧道', tag: '史实',
        summary: '史实：2005 年土耳其删去六个零改用新里拉（TRY），开启地铁建设黄金十年！2012 年亚洲侧首条地铁 M4 线通车，2013 年 10 月连接欧亚两洲的马尔马拉海底沉管隧道贯通，2014 年伊斯坦布尔—安卡拉高铁通达，金角湾地铁桥同步把 M2 线送入耶尼卡普。估算：人口突破 1400 万，跨洲通勤成倍激增。',
        grow: { pop: { basaksehir: 2.8, kucukcekmece: 1.9, atasehir: 2.0, sancaktepe_ck: 2.6, maltepe_kartal: 1.75, kagithane_eyup: 1.65, fatih_old: 0.6 },
          jobs: { levent_cbd: 2.2, atasehir: 2.1, atasehir_fc: 2.4, sisli_besik: 1.55, kadikoy: 1.55, basaksehir: 1.9 } },
        demand: { lz: 1.16, hub: 1.18, decayHW: 1.10 },
        corridors: [{ a: 'kadikoy', b: 'fatih_old', f: 1.35 }, { a: 'uskudar', b: 'beyoglu', f: 1.3 }, { a: 'basaksehir', b: 'bagcilar_esen', f: 1.25 }],
        goals: [{ id: 'is-g2', type: 'connect', months: 48, reward: 64000, title: '水下连欧亚：耶尼卡普到于斯屈达尔与卡德柯伊', desc: '打破博斯普鲁斯大桥世纪拥堵！用跨海海底隧道连接耶尼卡普、于斯屈达尔、艾勒勒克泉与卡德柯伊。', anchors: [sa('耶尼卡普'), sa('于斯屈达尔'), sa('艾勒勒克泉'), sa('卡德柯伊')].filter(Boolean) }] },
      { id: 'is-e4', from: 2017, name: '无人驾驶、巨型新机场与双洲金融中心', tag: '史实',
        summary: '史实：2017 年土耳其首条全自动无人驾驶地铁 M5 线在亚洲侧启运，2019 年 4 月阿塔图尔克机场告别客运、西北巨型伊斯坦布尔新机场（IST）整体投运，2020—2024 年 M7、M8 与 120 km/h M11 新机场快线相继通车，2023 年伊斯坦布尔国际金融中心在亚洲侧揭幕。估算：欧亚双洲各自成网且多点跨海交汇。',
        grow: { pop: { basaksehir: 2.2, sancaktepe_ck: 2.2, kagithane_eyup: 1.65, atasehir: 1.7, kucukcekmece: 1.6 },
          jobs: { atasehir_fc: 3.0, levent_cbd: 1.6, kagithane_eyup: 1.75, basaksehir: 1.7, maltepe_kartal: 1.5 } },
        demand: { lz: 1.22, hub: 1.26, decayHW: 1.14 },
        corridors: [{ a: 'atasehir_fc', b: 'kadikoy', f: 1.3 }, { a: 'kagithane_eyup', b: 'levent_cbd', f: 1.25 }] },
      { id: 'is-e5', from: 2027, name: '模拟未来', tag: '模拟',
        summary: '模拟：此后的发展按模型推演，不代表真实历史。估算：这座一千六百万人的欧亚超级都市继续加密跨海通道与双洲环网。',
        grow: { pop: { basaksehir: 1.6, sancaktepe_ck: 1.6, kucukcekmece: 1.4 }, jobs: { atasehir_fc: 1.8, levent_cbd: 1.4, basaksehir: 1.5 } },
        demand: { lz: 1.2, hub: 1.2 } },
    ],
    bgViz: {
      ferries: [
        { name: '博斯普鲁斯经典跨洲渡轮（埃米诺努—卡德柯伊）', piers: ['埃米诺努码头', '卡德柯伊码头'], river: '博斯普鲁斯海峡', from: 1980, n: 4, color: '#f4f7fa', pts: [ll(41.0178, 28.9722), ll(40.9922, 29.0225)] },
        { name: '博斯普鲁斯北口渡轮（贝西克塔什—于斯屈达尔）', piers: ['贝西克塔什码头', '于斯屈达尔码头'], river: '博斯普鲁斯海峡', from: 1980, n: 3, color: '#0077b6', pts: [ll(41.0415, 29.0072), ll(41.0272, 29.0138)] },
        { name: '王子群岛航线（卡巴塔什—大岛）', piers: ['卡巴塔什码头', '王子群岛'], river: '马尔马拉海', from: 1980, n: 2, color: '#e67e22', pts: [ll(41.0332, 28.9935), ll(40.8755, 29.1265)] },
      ],
    },
    bg: {
      name: '马尔马拉铁路与海峡渡轮', share: [[1980, 0]], speed: [[1980, 58]], wait: [[1980, 14]], maxShare: 0.78, waitCap: 24,
      fares: { rail: nominal([[1980, 48], [2000, 62], [2020, 75]], YEARS) }, lines: BG_LINES,
    },
    briefing: {
      lead: '1980 年的伊斯坦布尔横跨欧亚两大洲，圣索菲亚与蓝色清真寺在金角湾南岸闪耀，海峡渡轮与第一跨洲大桥日夜川流不息，却尚无一公里现代地铁。你要从零打通欧洲西翼与莱文特金融脊梁、1992 年解锁穿梭历史半岛的 T1 现代电车、扛过 1999 马尔马拉 7.6 级强震、亲历 2005 土耳其新里拉删去六个零的货币巨变，更要在重度拜占庭考古约束下掘穿深邃的博斯普鲁斯海峡海底，并在 2019 年阿塔图尔克机场谢幕时接稳西北巨型新机场的超级客流！',
      modes: [
        ['metro', '跨洲地铁与 1992 现代电车（T1）', '开局尚无现代地铁；1992 年起解锁低造价 T1 现代有轨电车（tram 制式），非常适合穿行历史半岛与金角湾老街。'],
        ['ferry', '博斯普鲁斯经典渡轮', '连接埃米诺努、贝西克塔什、于斯屈达尔与卡德柯伊的白色渡轮是伊斯坦布尔灵魂，也是地铁跨洲前的主力。'],
        ['rail', '马尔马拉欧亚城铁', '2013 年水下贯通的马尔马拉走廊串联哈尔卡勒、耶尼卡普、于斯屈达尔与博斯坦吉。'],
        ['plane', '三机场格局（ISL → IST + SAW）', '阿塔图尔克机场（图内）2019 年停航客运，西北缘新伊斯坦布尔巨型机场与东南缘萨比哈机场承接欧亚航空枢纽。'],
      ],
    },
    airport: null,
    linkRoadYears: true,
    // 阿塔图尔克国际机场三条跑道（17L/35R、17R/35L、05/23，2019.3 停止商业客运）
    runways: [
      { a: ll(40.9615, 28.8130), b: ll(40.9885, 28.8110), from: 1980, to: 2019.35 },
      { a: ll(40.9615, 28.8105), b: ll(40.9885, 28.8085), from: 1980, to: 2019.35 },
      { a: ll(40.9710, 28.8058), b: ll(40.9852, 28.8318), from: 1980, to: 2019.35 },
    ],
    regions: [
      { id: 'isl_air', name: '阿塔图尔克国际机场（ISL，2019 关闭）', poly: ISL_AIR, open: null, hub: true, empty: true, lockNote: '1980—2019 欧洲侧主力国际机场，2019 年 4 月迁至西北新机场', note: '土耳其原最大国际机场，2019 年 4 月停止商业客运并部分改建国家公园（史实）' },
      { id: 'belgrad', name: '贝尔格莱德森林保护区', poly: BELGRAD, scenic: true, relief: 1, open: null, note: '伊斯坦布尔北部历史水源与生态森林保护区：地面不能开发' },
      { id: 'levent_cbd', name: '莱文特—马斯拉克金融走廊', poly: LEVENT_CBD, open: 1980, plan: 'cbd', note: '大河大街沿线摩天银行总部群，东南欧最大现代金融中心（史实）' },
      { id: 'atasehir_fc', name: '伊斯坦布尔金融中心（阿塔谢希尔）', poly: ATASEHIR_FC, open: 2014, plan: 'cbd', note: '亚洲侧新建的国家级国际金融总部园区（史实）' },
      // 按 OSM admin_level 6（伊斯坦布尔 30+ 行政区）划分
      { id: 'fatih_old', name: '法提赫（历史半岛·君士坦丁堡）', district: ['法提赫（历史半岛）'], open: 1980, plan: 'oldmix', note: '圣索菲亚、蓝色清真寺、大巴扎、托普卡珀宫与耶尼卡普古港遗址（史实）' },
      { id: 'beyoglu', name: '贝伊奥卢（塔克西姆·加拉塔）', district: ['贝伊奥卢（塔克西姆）'], open: 1980, plan: 'cbd', note: '塔克西姆广场、独立大街、加拉塔石塔与卡拉柯伊港湾（史实）' },
      { id: 'sisli_besik', name: '希什利与贝西克塔什', district: ['希什利', '贝西克塔什'], open: 1980, plan: 'cbd', note: '梅吉迪耶柯伊换乘核心、多尔玛巴赫切宫、海峡大学与博斯普鲁斯西岸（史实）' },
      { id: 'sariyer', name: '萨勒耶尔与北海峡', district: ['萨勒耶尔'], open: 1984, plan: 'res', note: '马斯拉克北段、伊斯坦布尔理工与哈吉奥斯曼森林坡地（史实）' },
      { id: 'kagithane_eyup', name: '卡厄特哈内与埃于普苏丹', district: ['卡厄特哈内', '埃于普苏丹'], open: 1982, plan: 'mix', note: '金角湾北段河谷更新走廊与通往新国际机场的必经门户（史实）' },
      { id: 'bakirkoy_bahc', name: '巴克尔柯伊·宰廷布尔努·巴赫切利埃夫莱尔', district: ['巴克尔柯伊', '宰廷布尔努', '巴赫切利埃夫莱尔'], open: 1980, plan: 'mix', note: '老城以西的马尔马拉海滨商业居住带与世贸会展走廊（史实）' },
      { id: 'bagcilar_esen', name: '巴厄吉拉尔·埃森莱尔·京格伦·拜拉姆帕夏', district: ['巴厄吉拉尔', '埃森莱尔', '京格伦', '拜拉姆帕夏'], open: 1980, plan: 'resind', note: '欧洲侧人口超两百万的高密度工贸居住大区与伊斯坦布尔长途客运总站（史实）' },
      { id: 'gaziosman', name: '加济奥斯曼帕夏与苏丹加济', district: ['加济奥斯曼帕夏', '苏丹加济'], open: 1984, plan: 'res', note: '欧洲西北部百万级高密度山坡住宅区（史实）' },
      { id: 'basaksehir', name: '巴沙克谢希尔与奥林匹克城', district: ['巴沙克谢希尔', 'Arnavutköy'], open: 1995, plan: 'mix', note: '阿塔图尔克奥林匹克球场、伊基泰利工业城与现代化新城社区（史实）' },
      { id: 'kucukcekmece', name: '小切克梅杰与阿夫吉拉尔', district: ['小切克梅杰', '阿夫吉拉尔'], open: 1985, plan: 'resind', note: '哈尔卡勒国际铁路门户与马尔马拉西翼湖海住区（史实）' },
      { id: 'uskudar', name: '于斯屈达尔（亚洲门户）', district: ['于斯屈达尔'], open: 1980, plan: 'oldmix', island: true, note: '少女塔、博斯普鲁斯东岸历史门户与马尔马拉跨洲第一站（史实）' },
      { id: 'kadikoy', name: '卡德柯伊（亚洲主核心）', district: ['卡德柯伊'], open: 1980, plan: 'cbd', note: '海达尔帕夏总站、巴格达大道商圈、博斯坦吉与亚洲侧最大换乘核心（史实）' },
      { id: 'atasehir', name: '阿塔谢希尔', district: ['阿塔谢希尔'], open: 1990, plan: 'mix', note: '亚洲侧新兴现代高层住区与金融总部区（史实）' },
      { id: 'umraniye', name: '于姆拉尼耶与贝伊科兹', district: ['于姆拉尼耶', '贝伊科兹'], open: 1982, plan: 'mix', note: '亚洲北翼快速崛起的大人口住商走廊与第二跨洲大桥东端（史实）' },
      { id: 'maltepe_kartal', name: '马尔泰佩·卡尔塔尔·彭迪克', district: ['马尔泰佩', '卡尔塔尔', '彭迪克', 'Tuzla'], open: 1982, plan: 'resind', note: '亚洲侧沿马尔马拉海向东延伸的百万人居住与高铁/港口带（史实）' },
      { id: 'sancaktepe_ck', name: '切克梅柯伊与桑贾克泰佩', district: ['切克梅柯伊', '桑贾克泰佩', 'Sultanbeyli'], open: 1995, plan: 'res', note: '亚洲东翼森林边缘高速扩张的新兴住宅城区（史实）' },
      { id: 'princes_is', name: '王子群岛', district: ['王子群岛'], scenic: true, relief: 1, open: null, island: true, note: '马尔马拉海上的历史无车生态群岛：地面不能开发' },
    ],
    defaultRegion: { id: 'outer', name: '伊斯坦布尔外围丘陵', open: 1998, plan: 'res', sim: true },
    plans: CM.DATA.plans,
    // 1980 年人口与就业中心（估算，地图范围约 485 万人，2026 跃升至 1560 万人）
    centers: [
      at(41.0086, 28.9700, { pop: 46000, jobs: 138000, r: 1.2 }),  // 法提赫·大巴扎·苏丹阿合麦特·阿克萨赖
      at(41.0369, 28.9850, { pop: 36000, jobs: 112000, r: 1.1 }),  // 塔克西姆·贝伊奥卢·加拉塔
      at(41.0630, 28.9930, { pop: 44000, jobs: 105000, r: 1.2 }),  // 希什利·梅吉迪耶柯伊·贝西克塔什
      at(41.0800, 29.0120, { pop: 28000, jobs: 84000, r: 1.2 }),   // 莱文特·第四莱文特
      at(40.9905, 29.0290, { pop: 44000, jobs: 96000, r: 1.3 }),   // 卡德柯伊（亚洲主核）
      at(41.0256, 29.0131, { pop: 42000, jobs: 64000, r: 1.2 }),   // 于斯屈达尔
      at(40.9804, 28.8724, { pop: 42000, jobs: 68000, r: 1.3 }),   // 巴克尔柯伊·巴赫切利埃夫莱尔
      at(41.0350, 28.8850, { pop: 58000, jobs: 72000, r: 1.5 }),   // 埃森莱尔·巴厄吉拉尔·拜拉姆帕夏
      at(41.0760, 28.9120, { pop: 48000, jobs: 46000, r: 1.4 }),   // 加济奥斯曼帕夏
      at(41.0250, 29.0950, { pop: 46000, jobs: 56000, r: 1.4 }),   // 于姆拉尼耶
      at(40.9860, 29.1120, { pop: 36000, jobs: 52000, r: 1.4 }),   // 阿塔谢希尔
      at(40.9350, 29.1320, { pop: 42000, jobs: 48000, r: 1.5 }),   // 马尔泰佩·博斯坦吉
      at(40.8920, 29.1900, { pop: 34000, jobs: 42000, r: 1.4 }),   // 卡尔塔尔
      at(41.0100, 28.7820, { pop: 32000, jobs: 44000, r: 1.5 }),   // 小切克梅杰·哈尔卡勒
      at(41.0880, 28.8020, { pop: 24000, jobs: 42000, r: 1.5 }),   // 巴沙克谢希尔·伊基泰利
      at(41.0780, 28.9720, { pop: 36000, jobs: 44000, r: 1.3 }),   // 卡厄特哈内
    ],
    rural: { pop: 260, jobs: 65 },
    roadYears: { 'O-1': 1973, 'O-2': 1988, 'D.100': 1980, 'O-7': 2016 },
    bridgeYears: { '博斯普鲁斯大桥': 1973, '法提赫苏丹穆罕默德大桥': 1988, '加拉塔大桥': 1980 },
    bridgeDefaultYear: 1980,
    railYears: { '马尔马拉海底隧道': 2013, '安卡拉—伊斯坦布尔高铁': 2014 },
    simRoads: [],
    landmarks: [
      Object.assign(at(41.0086, 28.9802), { id: 'is_hagia', name: '圣索菲亚大教堂', w: 120, d: 110, year: 537, kind: 'temple', h: 56 }),
      Object.assign(at(41.0054, 28.9768), { id: 'is_blue_mosque', name: '蓝色清真寺（苏丹阿合麦特）', w: 125, d: 115, year: 1616, kind: 'temple', h: 64 }),
      Object.assign(at(41.0115, 28.9833), { id: 'is_topkapi', name: '托普卡珀皇宫', w: 260, d: 200, year: 1478, kind: 'palace' }),
      Object.assign(at(41.0107, 28.9681), { id: 'is_bazaar', name: '伊斯坦布尔大巴扎', w: 230, d: 190, year: 1461, kind: 'hall' }),
      Object.assign(at(41.0256, 28.9742), { id: 'is_galata', name: '加拉塔石塔', w: 48, d: 48, year: 1348, kind: 'tower', h: 67 }),
      Object.assign(at(41.0369, 28.9850), { id: 'is_taksim', name: '塔克西姆广场与文化中心', w: 180, d: 140, year: 1980, kind: 'opera' }),
      Object.assign(at(41.0391, 29.0005), { id: 'is_dolma', name: '多尔玛巴赫切皇宫', w: 240, d: 110, year: 1856, kind: 'palace', shore: true }),
      Object.assign(at(41.0848, 29.0061), { id: 'is_sapphire', name: '莱文特摩天金融群（蓝宝石大厦）', w: 90, d: 90, year: 2011, kind: 'skyscraper', h: 261 }),
      Object.assign(at(40.9966, 29.0193), { id: 'is_haydarpasa', name: '海达尔帕夏百年火车总站', w: 210, d: 110, year: 1908, kind: 'palace', shore: true }),
      Object.assign(at(40.9968, 29.1105), { id: 'is_ifc', name: '伊斯坦布尔国际金融中心（中央银行塔）', w: 120, d: 120, year: 2023, kind: 'skyscraper', h: 352 }),
      Object.assign(at(41.0745, 28.7656), { id: 'is_olympic', name: '阿塔图尔克奥林匹克体育场', w: 320, d: 260, year: 2002, kind: 'stadium' }),
      Object.assign(at(41.1035, 28.9912), { id: 'is_rams', name: '拉姆斯公园球场（塞兰泰佩）', w: 260, d: 220, year: 2011, kind: 'stadium' }),
      Object.assign(at(41.0119, 28.9636), { id: 'is_iu', name: '伊斯坦布尔大学', w: 260, d: 190, year: 1453, kind: 'campus' }),
      Object.assign(at(41.1055, 29.0245), { id: 'is_itu', name: '伊斯坦布尔理工大学（İTÜ）', w: 300, d: 220, year: 1980, kind: 'campus' }),
      Object.assign(at(41.0836, 29.0506), { id: 'is_boun', name: '海峡大学（Boğaziçi）', w: 240, d: 180, year: 1980, kind: 'campus' }),
    ],
    facilities: [
      // 图内阿塔图尔克机场（2019 闭关）+ 西北伊斯坦布尔新机场（2019 启航）+ 东南萨比哈机场（2001 启航）
      { id: 'is_ist_old', n: '阿塔图尔克国际机场（ISL，2019 迁址）', t: 'air', at: ll(40.9769, 28.8146), rw: [ll(40.9615, 28.8130), ll(40.9885, 28.8110)], y0: 1980, y1: 2019.35,
        pax: [[1980, 1.8], [1995, 5.2], [2005, 9.8], [2015, 16.5], [2018, 18.0]], note: '曾跻身欧洲前三的航空枢纽，2019 年 4 月客运整体迁往西北新机场。' },
      { id: 'is_ist_new', n: '伊斯坦布尔新国际机场（IST，西北缘接驳）', t: 'air', at: ll(41.1585, 28.9080), ext: ['NW', 21], y0: [2019, 4],
        pax: [[2019.3, 18.0], [2020.3, 7.5], [2024, 23.0], [2035, 28.0]], note: '世界吞吐量顶尖的超级国际航空枢纽，经凯梅尔布尔加兹与盖雷泰佩由快线直连主城。' },
      { id: 'is_saw_ext', n: '萨比哈·格克琴国际机场（SAW，东南缘接驳）', t: 'air', at: ll(40.8880, 29.2420), ext: ['SE', 12], y0: 2001,
        pax: [[2001, 0.8], [2010, 4.2], [2019, 10.5], [2025, 13.0], [2040, 16.5]], note: '亚洲侧高速成长的第二国际机场。' },
      // 铁路与轮渡枢纽
      { id: 'is_sirkeci_r', n: '锡尔凯吉车站（东方快车终点）', t: 'rail', at: rlAt('锡尔凯吉', 41.0148, 28.9772), pax: [[1980, 4.8], [2014, 6.2], [2025, 7.5]] },
      { id: 'is_haydar_r', n: '海达尔帕夏 / 瑟于特吕泉高铁站', t: 'rail', at: rlAt('瑟于特吕泉', 40.9906, 29.0380), pax: [[1980, 4.5], [2014, 6.8], [2025, 9.2]] },
      { id: 'is_halkali_r', n: '哈尔卡勒国际与高铁站', t: 'rail', at: rlAt('哈尔卡勒', 41.0183, 28.7665), pax: [[1980, 2.0], [2019, 5.4], [2025, 6.8]] },
      { id: 'is_eminonu_p', n: '埃米诺努跨洲轮渡总码头', t: 'port', at: ll(41.0178, 28.9722), pax: [[1980, 6.5], [2005, 7.2], [2020, 6.0]] },
      { id: 'is_kadikoy_p', n: '卡德柯伊轮渡枢纽', t: 'port', at: ll(40.9922, 29.0225), pax: [[1980, 6.2], [2005, 7.5], [2020, 6.8]] },
      // 商圈、商务区、景点、场馆、高校与医院
      { id: 'is_taksim_s', n: '塔克西姆广场与独立大街', t: 'shop', lm: 'is_taksim', tour: true, w: 0.078 },
      { id: 'is_levent_f', n: '莱文特—马斯拉克金融商务区', t: 'cbd', lm: 'is_sapphire', y0: 1985, w: [[1985, 0.036], [2005, 0.088], [2025, 0.095]] },
      { id: 'is_ifc_f', n: '伊斯坦布尔国际金融中心（亚洲侧）', t: 'cbd', lm: 'is_ifc', y0: 2023, w: [[2023, 0.056], [2032, 0.085]] },
      { id: 'is_kadikoy_s', n: '卡德柯伊与巴格达大道商圈', t: 'shop', at: stAt('卡德柯伊', 40.9906, 29.0220), w: 0.068 },
      { id: 'is_hagia_f', n: '圣索菲亚与蓝色清真寺古迹群', t: 'scenic', lm: 'is_hagia', tour: true, w: 0.084 },
      { id: 'is_bazaar_f', n: '大巴扎与托普卡珀皇宫', t: 'scenic', lm: 'is_bazaar', tour: true, w: 0.070 },
      { id: 'is_galata_f', n: '加拉塔石塔与金角湾水岸', t: 'scenic', lm: 'is_galata', tour: true, w: 0.048 },
      { id: 'is_olymp_f', n: '阿塔图尔克奥林匹克球场', t: 'stadium', lm: 'is_olympic', y0: 2002, w: 0.036 },
      { id: 'is_rams_f', n: '拉姆斯公园球场', t: 'stadium', lm: 'is_rams', y0: 2011, w: 0.032 },
      { id: 'is_ifm_v', n: '伊斯坦布尔世贸会展中心', t: 'venue', at: stAt('世贸会展中心', 40.9866, 28.8285), y0: 1995, w: 0.038 },
      { id: 'is_iu_f', n: '伊斯坦布尔大学', t: 'uni', lm: 'is_iu', w: 0.056 },
      { id: 'is_itu_f', n: '伊斯坦布尔理工大学', t: 'uni', lm: 'is_itu', w: 0.050 },
      { id: 'is_boun_f', n: '海峡大学', t: 'uni', lm: 'is_boun', w: 0.038 },
      { id: 'is_cerrah_h', n: '杰拉帕夏与恰帕大学医院', t: 'hosp', at: ll(41.0035, 28.9400), w: 0.060 },
      { id: 'is_basak_h', n: '巴沙克谢希尔樱花城市医院', t: 'hosp', at: ll(41.1032, 28.7772), y0: 2020, w: 0.056 },
    ],
    districtLabels: [],
    tourism: [[1980, 0.75], [1995, 1.3], [2005, 1.9], [2015, 2.6], [2019, 3.0], [2020.3, 0.85], [2024, 3.4], [2040, 3.8]],
    events: [
      { y: 1980, m: 1, tag: '史实', title: '1980 年的欧亚双城伊斯坦布尔', desc: '两座大陆之间尚未建起现代地铁，渡轮与跨洲大桥每天承受巨大压力；整张横跨欧亚的轨道蓝图由你从零绘就。' },
      { y: 1988, m: 7, tag: '史实', title: '法提赫苏丹穆罕默德大桥（第二跨洲桥）通车', desc: '博斯普鲁斯海峡第二座跨洲悬索桥落成，北翼郊区与汽车通勤迅速扩张。' },
      { y: 1989, m: 9, tag: '史实', title: '史实背景：首条现代轨道 M1 线在欧洲侧启运', desc: '现实中阿克萨赖至西郊的 M1 轻地铁开启伊斯坦布尔现代轨交时代；本局线网完全由你自主规划。' },
      { y: 1992, m: 6, tag: '史实', title: 'T1 现代有轨电车（tram 制式）解锁！', desc: '穿行圣索菲亚、大巴扎并跨越加拉塔大桥的 T1 现代电车成为传奇！现在起解锁低造价现代有轨电车，完美破解历史半岛高昂地下造价与考古难题。' },
      { y: 2000, m: 9, tag: '史实', title: '塔克西姆—莱文特金融动脉兴起', desc: '欧洲侧金融与商业重心北移希什利与莱文特，2001 年亚洲侧萨比哈·格克琴机场同步启用。', fx: { grow: { region: ['levent_cbd', 'sisli_besik'], jobs: 1.9, years: 8 } } },
      { y: 2005, m: 1, tag: '史实', title: '土耳其新里拉货币改革（删去六个零！）', desc: '1,000,000 旧土耳其里拉（TRL）正式兑换 1 新土耳其里拉（TRY），账目自动告别天文数字并按新里拉（₺）显示。' },
      { y: 2013, m: 10, tag: '史实', title: '马尔马拉跨洲海底隧道贯通欧亚', desc: '庆祝共和国成立 90 周年，世界最深沉管铁路隧道在博斯普鲁斯海底连通耶尼卡普与于斯屈达尔！', task: { id: 'is-e1', type: 'facShare', fac: 'is_hagia_f', target: 0.24, months: 48, rewardMonths: 1, title: '欧亚汇流：轨网直通历史半岛', desc: '跨洲客流与全球游客纷至沓来，让前往圣索菲亚与蓝色清真寺古迹群的访客中有 24% 乘坐你的轨道交通。' } },
      { y: 2019, m: 4, tag: '史实', title: '“世纪搬迁”：阿塔图尔克关闭 · 新国际机场启航', desc: '陪伴城市半个世纪的阿塔图尔克国际机场停止商业客运，全部航班在 45 小时内迁往西北方巨型伊斯坦布尔新国际机场（IST）！' },
      { y: 2020, m: 3, tag: '史实', title: '新冠肺炎疫情', desc: '国际航空与旅游短期承压，2022 年起随新机场中转爆发强势创历史新高。', fx: { demand: { hw: 0.72, lz: 0.50, hub: 0.38, months: 5, fade: 2 } } },
      { y: 2023, m: 4, tag: '史实', title: '伊斯坦布尔国际金融中心在亚洲侧揭幕', desc: '352 米中央银行大厦领衔的亚洲侧金融新区投入使用，跨洲通勤再迎高峰。', fx: { grow: { region: ['atasehir_fc', 'atasehir'], jobs: 2.2, years: 8 } } },
      { y: 2027, m: 1, tag: '模拟', title: '进入模拟发展阶段', desc: '此后人口、道路与片区变化按模拟规则推演，不代表真实历史。' },
    ],
    histTasks: [
      { id: 'is1', appear: [1980, 6], deadline: [1990, 12], type: 'connect', reward: 56000, title: '欧洲侧首发：阿克萨赖到长途客运站与巴克尔柯伊', desc: '打通伊斯坦布尔首条现代大运量轨道。连接阿克萨赖、托普卡珀、长途客运站与巴克尔柯伊-因吉尔利。', anchors: [sa('阿克萨赖'), sa('托普卡珀'), sa('长途客运站'), sa('巴克尔柯伊-因吉尔利')] },
      { id: 'is2', appear: [1986, 1], deadline: [1997, 12], type: 'connect', reward: 58000, title: '通向老空港：巴克尔柯伊到阿塔图尔克机场', desc: '把西翼密集城区、世贸会展中心与阿塔图尔克国际机场接入轨道网。连接巴克尔柯伊-因吉尔利、世贸会展中心与阿塔图尔克机场。', anchors: [sa('巴克尔柯伊-因吉尔利'), sa('世贸会展中心'), sa('阿塔图尔克机场')] },
      { id: 'is3', appear: [1992, 7], deadline: [2002, 12], type: 'connect', reward: 54000, title: '传奇电车 T1：老城半岛跨加拉塔到卡巴塔什', desc: '可用新解锁的现代有轨电车（tram 制式）或地铁，连接阿克萨赖、锡尔凯吉、卡拉柯伊与卡巴塔什。', anchors: [sa('阿克萨赖'), sa('锡尔凯吉'), sa('卡拉柯伊'), sa('卡巴塔什')] },
      { id: 'is4', appear: [1994, 1], deadline: [2005, 12], type: 'connect', reward: 60000, title: '欧洲金融脊梁：塔克西姆到莱文特与伊斯坦布尔理工', desc: '沿着欧洲侧摩天商务主轴，连接塔克西姆、希什利-梅吉迪耶柯伊、莱文特、第四莱文特与伊斯坦布尔理工。', anchors: [sa('塔克西姆'), sa('希什利-梅吉迪耶柯伊'), sa('莱文特'), sa('第四莱文特'), sa('伊斯坦布尔理工')] },
      { id: 'is5', appear: [1998, 1], deadline: [2009, 12], type: 'coverage', target: 0.26, reward: 68000, title: '覆盖双洲逾四分之一人口', desc: '步行 15 分钟可达地铁或有轨电车车站的人口不低于全图人口的 26%。' },
      { id: 'is6', appear: [2002, 1], deadline: [2013, 12], type: 'connect', reward: 62000, title: '跨越金角湾：塔克西姆到耶尼卡普超级枢纽', desc: '从贝伊奥卢跨过金角湾深入历史半岛，连接塔克西姆、希什哈内（加拉塔）、金角湾、维兹内吉莱尔（伊斯坦布尔大学）与耶尼卡普。', anchors: [sa('塔克西姆'), sa('希什哈内（加拉塔）'), sa('金角湾'), sa('维兹内吉莱尔（伊斯坦布尔大学）'), sa('耶尼卡普')] },
      { id: 'is7', appear: [2004, 1], deadline: [2015, 12], type: 'connect', reward: 64000, title: '亚洲侧大干线：卡德柯伊到马尔泰佩与卡尔塔尔', desc: '开辟亚洲侧首条全地下大运量干线，连接卡德柯伊、艾勒勒克泉、科兹亚塔厄、马尔泰佩与卡尔塔尔。', anchors: [sa('卡德柯伊'), sa('艾勒勒克泉'), sa('科兹亚塔厄'), sa('马尔泰佩'), sa('卡尔塔尔')] },
      { id: 'is8', appear: [2007, 1], deadline: [2017, 12], type: 'connect', reward: 74000, title: '海底连欧亚：耶尼卡普跨海峡到于斯屈达尔', desc: '在深邃激流的博斯普鲁斯海峡之下修通洲际大动脉！连接耶尼卡普、锡尔凯吉、于斯屈达尔与艾勒勒克泉。', anchors: [sa('耶尼卡普'), sa('锡尔凯吉'), sa('于斯屈达尔'), sa('艾勒勒克泉')] },
      { id: 'is9', appear: [2011, 1], deadline: [2021, 12], type: 'connect', reward: 64000, title: '亚洲北翼全自动：于斯屈达尔到于姆拉尼耶与切克梅柯伊', desc: '为百万人口的亚洲内陆走廊打造全自动无人驾驶干线。连接于斯屈达尔、阿尔图尼扎德、于姆拉尼耶、杜杜卢与切克梅柯伊。', anchors: [sa('于斯屈达尔'), sa('阿尔图尼扎德'), sa('于姆拉尼耶'), sa('杜杜卢'), sa('切克梅柯伊')] },
      { id: 'is10', appear: [2013, 1], deadline: [2023, 12], type: 'connect', reward: 66000, title: '欧洲北横线：梅吉迪耶柯伊到卡厄特哈内与马赫穆特贝伊', desc: '横贯欧洲内陆百万高密度山坡大住区，连接希什利-梅吉迪耶柯伊、卡厄特哈内、阿里贝伊柯伊与马赫穆特贝伊。', anchors: [sa('希什利-梅吉迪耶柯伊'), sa('卡厄特哈内'), sa('阿里贝伊柯伊'), sa('马赫穆特贝伊')] },
      { id: 'is11', appear: [2017, 1], deadline: [2026, 12], type: 'connect', reward: 72000, title: '120 km/h 机场快线走廊：盖雷泰佩到凯梅尔布尔加兹', desc: '配合西北巨型新国际机场启用，自盖雷泰佩经卡厄特哈内向西北直抵凯梅尔布尔加兹接驳新机场门户！', anchors: [sa('盖雷泰佩'), sa('卡厄特哈内'), sa('凯梅尔布尔加兹')] },
    ].map(function (t) { if (t.anchors) t.anchors = t.anchors.filter(Boolean); return t; }),
    dynTasks: [
      { id: 'isd1', from: [1998, 1], to: [2022, 12], type: 'connect', months: 36, reward: 52000, title: '西翼奥林匹克新城：基拉兹勒到奥林匹克球场', desc: '巴沙克谢希尔新城与伊基泰利工业城急需快速通达主城。连接基拉兹勒、马赫穆特贝伊、伊基泰利工业区与奥林匹克球场。', anchors: [sa('基拉兹勒'), sa('马赫穆特贝伊'), sa('伊基泰利工业区'), sa('奥林匹克球场')] },
      { id: 'isd2', from: [2012, 1], to: [2026, 12], type: 'connect', months: 36, reward: 54000, title: '亚洲南北纵贯：博斯坦吉到杜杜卢与金融中心', desc: '串联亚洲海滨与金融中心。连接博斯坦吉、科兹亚塔厄、伊斯坦布尔金融中心与杜杜卢。', anchors: [sa('博斯坦吉'), sa('科兹亚塔厄'), sa('伊斯坦布尔金融中心'), sa('杜杜卢')] },
      { id: 'isd3', from: [2005, 1], to: [2025, 12], type: 'connect', months: 36, reward: 50000, title: '海峡学府线：莱文特到海峡大学', desc: '从莱文特商务区向东直抵博斯普鲁斯坡顶的海峡大学校园。连接莱文特、埃蒂莱尔与海峡大学。', anchors: [sa('莱文特'), sa('埃蒂莱尔'), sa('海峡大学')] },
    ].map(function (t) { t.anchors = t.anchors.filter(Boolean); return t; }),
    taskNote: '历史主题任务参考伊斯坦布尔 1980 年起的发展脉络（M1 老机场线、1992 T1 现代电车、M2 莱文特与跨金角湾、M4 亚洲干线、马尔马拉跨洲海底通道、M5 无人驾驶、M7 欧洲北横线与 M11 新机场快线），不要求复刻真实线位。',
    scenarios: [
      { id: 'is-sc1', theme: '伊斯坦布尔：跨洲之梦', title: '掘穿博斯普鲁斯海峡连起欧亚', type: 'budgetConnect', from: [1995, 1], to: [2018, 12], months: 66, rewardMonths: 3, budgetX: 1.70,
        anchors: [['耶尼卡普', 3], ['锡尔凯吉', 3], ['于斯屈达尔', 3], ['卡德柯伊', 3]],
        desc: '欧亚两大洲隔着深邃激流的博斯普鲁斯海峡遥望千年。用有限预算修通跨洲水下隧道，把耶尼卡普、锡尔凯吉、于斯屈达尔与卡德柯伊连成一线！',
        tips: ['从老城尖端锡尔凯吉直指亚洲侧于斯屈达尔是海峡最窄咽喉，能显著压缩水下隧道造价', '耶尼卡普与卡德柯伊分别建成欧亚两大超级换乘枢纽，迅速汇聚双洲客流', '提前预留应急资金以应对历史半岛地下开挖触发的拜占庭考古费用'] },
      { id: 'is-sc2', theme: '伊斯坦布尔：金角双岸', title: '老城与塔克西姆核心加密网', type: 'regionCov', from: [1992, 6], to: [2026, 12], months: 66, rewardMonths: 3,
        regions: ['fatih_old', 'beyoglu'], areaName: '法提赫历史半岛与贝伊奥卢（塔克西姆）', target: 0.70,
        desc: '金角湾南北两岸坐落着圣索菲亚、大巴扎、加拉塔与塔克西姆广场。灵活搭配深埋地铁与 1992 年解锁的 T1 现代电车，让历史核心 70% 以上居民步行可达车站。',
        tips: ['利用 1992 年解锁的 T1 现代有轨电车沿历史半岛地面穿行，避开昂贵地下考古支出', '跨金角湾干线把塔克西姆—希什哈内直接引入耶尼卡普换乘中心', '兼顾伊斯坦布尔大学与埃米诺努渡轮总码头的大客流节点'] },
    ],
    dataNote: [
      ['真实地理', 'hist', '博斯普鲁斯海峡、金角湾、马尔马拉海与王子群岛海岸线、跨洲大桥、道路、30 个行政区界与 209 座真实地铁/马尔马拉车站名来自 OpenStreetMap（© OpenStreetMap 贡献者，ODbL 1.0），按 250 m 网格投影并转为简体中文。'],
      ['史实参考', 'hist', '1988 第二跨洲大桥、1989 M1 轻地铁背景、1992 T1 现代有轨电车、1999 马尔马拉 7.6 级大地震、2000 M2 莱文特线、2005 新里拉 1,000,000:1 货币改革、2013 马尔马拉跨洲海底隧道、2019 阿塔图尔克迁址新机场与 2023 亚洲金融中心。'],
      ['估算', 'est', '1980 年人口与就业分布、千万级增长曲线、简化后的高通胀曲线、三机场与海峡渡轮客流、造价、拨款、票价与里拉经营参数。'],
      ['模拟', 'sim', '2026 年之后的发展、居民出行选择、道路拥堵、客流与财政结果。真实的 M1–M11 与 T1 线路不会自动出现。'],
      ['', '', '本图为非商业社区改版地图，模拟结果不得作为真实伊斯坦布尔交通规划预测。'],
    ],
    // 线路配色参考伊斯坦布尔地铁（M1 红、M2 绿、M4 粉、M5 紫、M7 浅粉、M11 紫红、T1 蓝）
    lineColorsNice: ['#d52b1e', '#009e49', '#e6186c', '#6b2d84', '#005baa', '#f39800', '#00acc1', '#8b5a2b', '#7cb518', '#3949ab'],
  };

  data.places = (G.places || []).map(function (p) { return [p[0], p[1], p[2], p[3]]; });
  for (const lm of data.landmarks) lm.real = true;

  // 1980 年旧里拉内部基准（万旧里拉），1980 地下造价约 18000 万旧里拉/km（1.8 亿 TRL），2005 换新里拉后约 5 亿新里拉/km
  const KM_YEAR = [[1980, 4.8], [1989, 5.5], [1999, 4.6], [2005, 8.2], [2013, 10.5], [2019, 11.2], [2025, 10.0], [2050, 9.5]];
  const grantBase = YEARS.map(function (y) { return [y, +(U.interp(KM_YEAR, y) / 12 * 18000 * level(y, COST_PREM)).toPrecision(4)]; });

  (CM.MAP_LIST = CM.MAP_LIST || []).push({
    id: 'is', name: '伊斯坦布尔', title: '伊斯坦布尔 · 1980', sub: '真实地理 · 1980 年起 · 旧里拉 / 新里拉 · 欧亚跨洲地铁与电车 · 社区扩展',
    desc: '从 1980 年尚无现代地铁的欧亚双城伊斯坦布尔开始：在圣索菲亚与拜占庭古港遗址的重度考古约束中掘进，1992 解锁 T1 现代电车，扛过 1999 马尔马拉大地震与 2005 删去六个零的货币改革，最终掘穿博斯普鲁斯海底连起欧亚两洲与西北巨型新机场！',
    facts: [['范围', '44 km × 35 km'], ['起始', '1980 年'], ['人口', '约 485 万'], ['货币', '旧里拉 → 新里拉（100 万:1）'], ['制式', '地铁 + 现代电车（1992）'], ['模式', '经营挑战 / 自由建造']],
    modes: ['challenge', 'free'], kind: 'real', mapVersion: 1,
    region: '土耳其', tagline: '唯一横跨欧亚两大洲，从海峡渡轮到海底隧道与千万超级轨网', difficulty: 4, tags: ['无地铁开局', '跨欧亚海峡', '重度考古', '货币改革', '地震考验', '社区扩展'],
    intro: '1980 年的伊斯坦布尔横跨博斯普鲁斯海峡与金角湾，人口即将从五百万狂飙至一千五百万，却还没有一公里现代地铁。欧洲历史半岛埋藏着两千年拜占庭与八千年前新石器遗址，亚洲侧则以惊人速度向东蔓延。你将从零建起欧洲西翼与莱文特金融脊梁、1992 年解锁日运数十万人的 T1 现代有轨电车、承受 1999 年 7.6 级马尔马拉大地震的严峻考验、见证 2005 年土耳其里拉一口气删去六个零的历史奇观，最终掘穿博斯普鲁斯海峡海底打通欧亚两洲，并在 2019 年阿塔图尔克机场关闭时接稳巨型新机场的澎湃客流！',
    features: [
      ['bridge', '横跨欧亚两大洲 · 博斯普鲁斯海峡', '欧洲与亚洲两岸隔海相望，海底沉管隧道与跨金角湾工程挑战十足、回报惊人'],
      ['building', '历史半岛世界遗产与拜占庭古港考古', '耶尼卡普与老城地下发掘高频触发考古发现，1992 起可用 T1 现代电车灵巧穿梭地面'],
      ['coin', '2005 年删去六个零货币改革', '历经 1980—2004 高通胀，2005 年按 1,000,000 TRL = 1 TRY 自动切为新里拉'],
      ['plane', '三机场格局与 1999 马尔马拉强震', '2019 阿塔图尔克机场谢幕迁往西北巨型新机场（IST），亚洲侧另接萨比哈机场（SAW）'],
    ],
    highlights: [[1988, '第二跨洲大桥通车'], [1989, 'M1 轻地铁背景'], [1992, 'T1 现代有轨电车解锁'], [1999, '马尔马拉 7.6 级大地震'], [2005, '100 万:1 新里拉货币改革'], [2013, '马尔马拉跨洲海底隧道'], [2019, '阿塔图尔克迁址新机场'], [2023, '亚洲金融中心揭幕']],
    geo: G, data: data,
    cfg: {
      W: 176, H: 140, ZONE: 4, START: { y: 1980, m: 1, d: 1, minute: 360 },
      systems: {
        list: ['metro', 'tram'], def: 'metro',
        metro: { name: '地铁', short: '地铁', tip: '全立交、大运量干线地铁（含 120 km/h 机场与全自动线）：承担欧亚跨洲与千万人口干线客流' },
        tram: { name: '现代有轨电车（T1）', short: '电车', tip: '1992 年解锁的低地板现代有轨电车：沿街铺设不挖深层考古遗址、造价远低于地下地铁，适合穿行历史半岛与金角湾老城', from: 1992, types: ['surface', 'elevated'], carsBySize: { S: 1, M: 2, L: 2, XL: 2 }, carCap: 260, vmaxK: 0.72, dwell: 20, maxKmh: 70, track: { surface: 0.34, elevated: 0.56 }, station: { surface: 0.28, elevated: 0.44 }, stationOps: 0.36, street: 0.03, stopFoot: 0.1, level: true, minRK: 0.25 },
      },
      workWeek: { sat: [[1980, 0.55], [2000, 0.40], [2020, 0.32]], school: [[1980, 0.2], [2000, 0]] },
      growth: Object.assign({}, CM.CFG.growth, {
        popCurve: [[1980, 4.85e6], [1985, 5.95e6], [1990, 7.35e6], [1997, 9.20e6], [2005, 11.4e6], [2012, 13.6e6], [2018, 14.9e6], [2026, 15.8e6], [2040, 16.8e6], [2300, 17.5e6]],
        histEnd: 2026,
        jobsRatio: [[1980, 0.38], [1995, 0.41], [2010, 0.44], [2026, 0.47]],
      }),
      money: { code: 'TRL', unit: '旧里拉', wan: '万旧里拉', yi: '亿旧里拉', sym: 'TL',
        eras: [{ from: [2005, 1], code: 'TRY', unit: '新里拉', wan: '万新里拉', yi: '亿新里拉', sym: '₺', div: 1000000 }] },
      econBase: 1980,
      cost: Object.assign({}, CM.CFG.cost, {
        trackPerKm: { underground: 18000, surface: 4200, elevated: 8200 },
        riverPerKm: { underground: 36000, surface: 22000, elevated: 24000 },
        hillPerKm: 7000, protectedPerKm: 8000,
        station: { underground: { S: 13000, M: 21000, L: 34000 }, elevated: { S: 5200, M: 8200, L: 13000 }, surface: { S: 3000, M: 4800, L: 7600 } },
        demolishPerCell: 28000,
        inflation: COST_INFL,
      }),
      ops: Object.assign({}, CM.CFG.ops, { carKmCost: 0.0018, stationDaily: { S: 1.5, M: 2.6, L: 4.5 }, inflation: OPS_INFL }),
      fareDefault: { mode: 'flat', flat: 40, dist: false }, fareRange: { min: 0, max: 250, step: 5, scale: true },
      economy: Object.assign({}, CM.CFG.economy, {
        startFunds: 320000, grantBase: grantBase, debtLimit: -210000, rewardScale: 1.15,
        bonds: { local: { rate: [[1980, 0.28], [1994, 0.45], [2001, 0.50], [2006, 0.14], [2013, 0.09], [2019, 0.16], [2024, 0.28], [2035, 0.12]], quotaMonths: 6, capMonths: 30 }, ct: { spread: 0.02, quotaMonths: 4, capMonths: 18 }, term6: 0.006 },
      }),
      choice: Object.assign({}, CM.CFG.choice, {
        carAccess: 6.2,
        vot: nominal([[1980, 180], [1995, 240], [2010, 320], [2025, 390], [2050, 480]], YEARS),
        carCostPerKm: nominal([[1980, 18], [1995, 22], [2010, 27], [2025, 32], [2050, 36]], YEARS),
        parking: nominal([[1980, 10], [1995, 28], [2010, 62], [2025, 95], [2050, 115]], YEARS),
        occupancy: [[1980, 2.5], [1995, 2.0], [2010, 1.6], [2025, 1.45], [2050, 1.4]],
        hoRate: [[1980, 0.24], [2000, 0.32], [2020, 0.40], [2050, 0.45]],
        workerRate: [[1980, 0.36], [2000, 0.40], [2020, 0.44], [2050, 0.46]],
        distDecayHW: [[1980, 5.4], [2000, 7.2], [2020, 8.8], [2040, 9.6]],
        distDecayHO: [[1980, 2.6], [2000, 3.6], [2020, 4.4], [2040, 5.0]],
        purposeShare: { sc: [[1980, 0.24], [2005, 0.22], [2025, 0.20]], md: [[1980, 0.06], [2020, 0.08]], lz: [[1980, 0.22], [2005, 0.28], [2025, 0.34]] },
      }),
      road: Object.assign({}, CM.CFG.road, { capGrowth: [[1980, 0.9], [1990, 1.25], [2008, 1.52], [2018, 1.78], [2040, 1.88]] }),
      macro: {
        area: '地图范围（伊斯坦布尔欧亚 30 个行政区）', region: '土耳其',
        gdp0: 13500000, revRatio: [[1980, 0.095], [2002, 0.125], [2015, 0.145], [2040, 0.15]], revElastic: 1.35,
        prod: [[1980, 0.036], [1995, 0.028], [2003, 0.048], [2012, 0.038], [2020, 0.032], [2035, 0.025]],
        infl: TR_INFL, longRun: { infl: LONG_INFL }, histEnd: 2026,
        struct: { trade: 0.78, fin: 0.72, ind: 0.65, tour: 0.90, prop: 0.80 },
        events: [
          { id: 'tr_1994', y: 1994, m: 4, kind: 'fin', scope: '全国', title: '1994 土耳其货币危机', desc: '通胀与利率冲高导致经济短暂收缩，次年快速反弹。', lv: [-0.04, -0.01, 0.01, 0] },
          { id: 'tr_quake99', y: 1999, m: 8, kind: 'local', scope: '区域', title: '1999 马尔马拉 7.6 级大地震', desc: '重创马尔马拉工业带与伊斯坦布尔西翼，灾后重建随后拉动投资。', lv: [-0.035, -0.01, 0.008, 0] },
          { id: 'tr_2001', y: 2001, m: 2, kind: 'fin', scope: '全国', title: '2001 银行业危机与改革', desc: '深度金融重组后通胀受控、2005 推出新里拉并迎来十年高增长。', lv: [-0.055, -0.01, 0.02, 0.025, 0] },
          { id: 'gfc2008', y: 2008, m: 9, scale: 1.1 },
          { id: 'tr_marmaray', y: 2013, m: 10, kind: 'boom', scope: '本地', title: '马尔马拉跨洲与大型基建浪潮', desc: '跨洲海底隧道、新机场与双洲地铁大建设推动都市经济蓬勃扩张。', lv: [0.015, 0.018, 0.012, 0] },
          { id: 'tr_2018', y: 2018, m: 8, kind: 'fin', scope: '全国', title: '2018 里拉汇率波动', desc: '汇率剧烈震荡与通胀走高，制造业出口与旅游业随后提供支撑。', lv: [-0.015, -0.01, 0.005, 0] },
          { id: 'covid2020', y: 2020, m: 3, scale: 0.85 },
          { id: 'tr_infl22', y: 2022, m: 1, kind: 'fin', scope: '全国', title: '高通胀周期与货币紧缩', desc: '消费与工程名义价格大幅上扬，旅游与航空中转依然强劲。', lv: [-0.008, -0.006, 0.004, 0] },
        ],
      },
    },
    cam: { cx: 82, cy: 66, zoom: 14 },
  });
})(window.CM);
