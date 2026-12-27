'use strict';
// 大阪 · 1960 场景（非商业社区扩展）。地理来自 OpenStreetMap（geo_os.js，现代数据，含大阪湾海岸线与咲洲/舞洲/梦洲填海岛），
// 覆盖 33 km × 36 km（大阪市 24 区、堺市、丰中、吹田、千里丘陵、东大阪、八尾、守口、门真、尼崎与伊丹），
// 本文件补充 1960 年起的片区开放、大阪湾填海演化、开局接管御堂筋线（梅田—西田边 10 站）、1987 起接管 JR 大阪环状线、
// 1970 大阪世博会与 2025 大阪·关西世博会双世博、1990 解锁大阪跨座式单轨（mono 制式）、图内大阪（伊丹）机场与南缘关西国际机场、
// 历史事件、本地任务与日元经营参数。坐标单位为格（250 m），用 ll(纬度, 经度) 换算。
(function (CM) {
  const G = CM.GEOS && CM.GEOS.os; if (!G) return;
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
  const stInit = function (name, lat, lon, size, year) {
    const p = ll(lat, lon), q = ST0[name];
    const use = q && Math.hypot(q[1] - p[0], q[2] - p[1]) < 5 ? [q[1], q[2]] : p;
    return [name, use[0], use[1], size || 'M', year];
  };

  // 大阪湾 1960 年之后的填海造地（南港咲洲、舞洲、梦洲与堺泉北临海工业区）
  const R4 = function (n, s, w, e) { return poly([[n, w], [n, e], [s, e], [s, w]]); };
  const reclaim = [
    { id: 'sakishima', name: '南港咲洲', year: 1973, big: true, desc: '大阪南港填海人工岛，随后建成南港港城、亚洲太平洋贸易中心（ATC）与宇宙广场。',
      poly: poly([[34.6515, 135.4020], [34.6515, 135.4320], [34.6240, 135.4420], [34.6020, 135.4340], [34.6020, 135.3980], [34.6300, 135.3960]]) },
    { id: 'sakai_port', name: '堺泉北临海工业区', year: 1966, dev: false, desc: '堺市沿海大规模填海建成的钢铁与石化临海基地。', poly: R4(34.6000, 34.5350, 135.3880, 135.4480) },
    { id: 'maishima', name: '舞洲', year: 1986, desc: '北港北地区人工岛，建成舞洲体育岛与大型物流枢纽。', poly: R4(34.6775, 34.6560, 135.3820, 135.4140) },
    { id: 'yumeshima', name: '梦洲（2025 世博岛）', year: 2002, big: true, desc: '大阪湾最外侧人工岛，作为 2025 年大阪·关西世博会主会场与综合度假区用地。',
      poly: poly([[34.6640, 135.3660], [34.6640, 135.4000], [34.6400, 135.4000], [34.6400, 135.3660]]) },
  ];

  // 关键功能多边形
  const ITAMI_AIR = poly([[34.8005, 135.4240], [34.8005, 135.4565], [34.7695, 135.4565], [34.7695, 135.4240]]);
  const OSAKACASTLE = poly([[34.6915, 135.5190], [34.6915, 135.5355], [34.6805, 135.5355], [34.6805, 135.5190]]);
  const BANPAKU = poly([[34.8195, 135.5200], [34.8195, 135.5475], [34.8005, 135.5475], [34.8005, 135.5200]]);
  const SENRI_NT = poly([[34.8280, 135.4760], [34.8280, 135.5250], [34.7900, 135.5250], [34.7900, 135.4760]]);
  const BAY_NEW = poly([[34.6780, 135.3650], [34.6780, 135.4420], [34.6020, 135.4420], [34.6020, 135.3650]]);
  const UMEKITA = poly([[34.7095, 135.4895], [34.7095, 135.4985], [34.7010, 135.4985], [34.7010, 135.4895]]);

  // JR 大阪环状线 19 座车站（1961 成环，1987 国铁民营化起可接管）
  const LOOP_STOPS = [
    { id: 'osa', n: '大阪', at: rlAt('大阪', 34.7025, 135.4959) },
    { id: 'tma', n: '天满', at: rlAt('天满', 34.7053, 135.5122) },
    { id: 'skn', n: '樱之宫', at: rlAt('樱之宫', 34.7051, 135.5204) },
    { id: 'kyb', n: '京桥', at: rlAt('京桥', 34.6968, 135.5342) },
    { id: 'ocp', n: '大阪城公园', at: rlAt('大阪城公园', 34.6887, 135.5345), y0: [1983, 10] },
    { id: 'mrn', n: '森之宫', at: rlAt('森之宫', 34.6812, 135.5342) },
    { id: 'tmz', n: '玉造', at: rlAt('玉造', 34.6746, 135.5326) },
    { id: 'trh', n: '鹤桥', at: rlAt('鹤桥', 34.6652, 135.5301) },
    { id: 'mmd', n: '桃谷', at: rlAt('桃谷', 34.6584, 135.5276) },
    { id: 'trd', n: '寺田町', at: rlAt('寺田町', 34.6478, 135.5228) },
    { id: 'tnj', n: '天王寺', at: rlAt('天王寺', 34.6474, 135.5133) },
    { id: 'sim', n: '新今宫', at: rlAt('新今宫', 34.6502, 135.5008), y0: [1964, 3] },
    { id: 'imy', n: '今宫', at: rlAt('今宫', 34.6540, 135.4932) },
    { id: 'ash', n: '芦原桥', at: rlAt('芦原桥', 34.6586, 135.4892) },
    { id: 'tsh', n: '大正', at: rlAt('大正', 34.6656, 135.4796) },
    { id: 'bnt', n: '弁天町', at: rlAt('弁天町', 34.6693, 135.4622) },
    { id: 'nkj', n: '西九条', at: rlAt('西九条', 34.6826, 135.4666) },
    { id: 'nda', n: '野田', at: rlAt('野田', 34.6894, 135.4748) },
    { id: 'fks', n: '福岛', at: rlAt('福岛', 34.6974, 135.4867) },
  ];

  const data = {
    traits: [
      { use: 'rival', star: true, icon: 'train', label: '关西私铁王国与国铁',
        text: 'JR、阪急、阪神、京阪、近铁与南海从梅田、难波、京桥与天王寺四向放射，承担全城过半出行，地铁需与其错位并做好换乘接驳',
        why: '大阪是日本私铁文化最发达的都市圈，五大私铁与 JR 分别盘踞北（梅田）与南（难波、天王寺）两大枢纽，地铁长期负责市中心纵向贯通与各私铁互联。' },
      { use: 'megaEvent', level: 'mid', star: true, icon: 'flag', label: '1970 年大阪世界博览会（EXPO ’70）',
        text: '1965 年获主办权后拨款大增，千里丘陵万博纪念公园、新大阪与南北纵贯干线迎来史诗级加速，世博半年客流创纪录',
        bid: { y: 1965, m: 9, title: '大阪获得 1970 年世界博览会主办权', desc: '1965 年 9 月国际展览局决定在大阪千里丘陵举办亚洲首届世界博览会，轨道交通、新御堂筋与千里新城建设全线提速。' },
        open: [1970, 3],
        foresight: { id: 'os-expo70', level: 'mid', at: 'os_sun_tower', ym: [1970, 3], before: 1969, r: 8, region: 'senri', title: '1970 年大阪世博会在千里开幕',
          hit: '太阳之塔矗立千里丘陵，亚洲首届世博会盛大揭幕，早已通车的{st}站轻松承接了来自全日本的观展洪流。',
          miss: '1970 年大阪世博会开幕，千里丘陵尚未接通大运量轨道，新御堂筋排起数十公里车队。' },
        why: '1970 年大阪世博会吸引 6421 万人次参观，推动御堂筋线延伸千里中央以及谷町、四桥、中央、千日前、堺筋五线集中成型。' },
      { use: 'railTakeover', star: true, icon: 'train', label: 'JR 大阪环状线接管',
        text: '1987 年 4 月国铁分割民营化起，可按区间或整环接管 21.7 km 的 JR 大阪环状线，串起大阪、京桥、天王寺与西九条',
        on: { y: 1987, m: 4, title: '国铁分割民营化 · 大阪环状线开放接管', desc: '4 月 1 日日本国有铁道改制为 JR 西日本；现在可以在「铁路接管」中按段或整环接管大阪环状线，一步并入地铁线网。' },
        lines: [{
          id: 'os_loop', name: '大阪环状线', short: '环状线', lineName: '大阪环状线', color: '#e60012', speed: 80, rail: ['大阪环状线'], open: [1987, 4], bgCut: 0.12, km: 0.52, station: 0.5, size: 'L',
          desc: '环绕大阪市中心的经典环线，串联大阪（梅田）、京桥、大阪城公园、鹤桥、天王寺、新今宫、弁天町与西九条，可分段或整环接管改造。',
          stops: LOOP_STOPS,
          routes: [{ loop: true, stops: LOOP_STOPS.map(function (s) { return s.id; }) }],
          history: [[[1961, 4], '西九条至境川信号场贯通，大阪环状线成环运营。'], [[1964, 3], '新今宫站启用，衔接南海电铁。'], [[1987, 4], '国铁分割民营化，改由 JR 西日本运营。']],
        }],
        why: '大阪环状线 1961 年成环，与东京山手线并称日本两大都市国铁环线；1987 年国铁民营化后由 JR 西日本经营。' },
      { use: 'megaEvent', level: 'mid', icon: 'flag', label: '2025 年大阪·关西世博会（梦洲）',
        text: '2018 年申办成功后大阪湾梦洲人工岛迎来跨海轨网建设热潮，2025 年世博会再度引爆湾岸客流',
        bid: { y: 2018, m: 11, title: '大阪赢得 2025 年世博会主办权', desc: '国际展览局选定大阪湾梦洲人工岛举办 2025 年大阪·关西世博会，跨海地铁延伸与湾岸开发全面提速。' },
        open: [2025, 4],
        foresight: { id: 'os-expo25', level: 'light', at: 'os_yumeshima', ym: [2025, 4], before: 2024, r: 7, region: 'bay_new', title: '2025 年大阪·关西世博会开幕',
          hit: '梦洲大屋根木环震撼亮相，早已跨海直抵梦洲的{st}站让全球游客从本町与梅田直达会场。',
          miss: '2025 年大阪·关西世博会开幕，梦洲人工岛尚未通达地铁，跨海接驳巴士不堪重负。' },
        why: '2018 年 11 月大阪赢得 2025 年世博会主办权，中央线延伸至梦洲站于 2025 年 1 月开通，成为世博会主交通动脉。' },
      { use: 'reclaim', icon: 'anchor', label: '大阪湾填海（咲洲·舞洲·梦洲）',
        why: '1960 年代起大阪在大阪湾陆续填出堺泉北临海区、南港咲洲、舞洲与梦洲，承担港埠、会展与 2025 世博会重任。' },
      { use: 'crossing', icon: 'bridge', label: '水都大阪 · 淀川与大和川',
        text: '淀川、大川、安治川、木津川与大和川纵横切割城市，过河与穿大阪湾人工岛的沉管隧道和桥梁造价高昂',
        why: '大阪素称“水都八百八桥”，北跨淀川通新大阪与千里、西穿大阪港海底隧道通咲洲与梦洲、南跨大和川通堺市，均需高成本过水工程。' },
      { use: 'landBoom', level: 'mid', icon: 'coin', label: '泡沫期地价飙升',
        on: { y: 1986, m: 6, title: '关西地价泡沫膨胀', desc: '低利率推动大阪梅田、心斋桥与湾岸地价飙升，市中心新线征地与施工成本大幅攀升。' }, years: 5, fade: 2,
        why: '1986—1991 年日本资产泡沫期间，大阪商业区地价暴涨数倍，泡沫破裂后转入长期调整。' },
      { use: 'transition', level: 'light', icon: 'building', label: '梅北（大阪站北货场）再开发', region: 'umekita',
        close: { y: 2005, m: 1, title: '梅田老货运站逐步腾退', desc: '紧邻大阪站北侧的旧国铁梅田货运场启动迁建，都心黄金空地迎来世纪更新。' },
        renew: { y: 2013, m: 4, title: '梅北一期（Grand Front）与梅北公园崛起', desc: '梅田北侧建起大型摩天商办综合体与绿地公园，北大阪枢纽能级再度跃升。' },
        replan: [{ year: 2013, region: 'umekita', plan: 'cbd' }],
        why: '旧梅田货运站 2013 年停用，分两期开发为 Grand Front Osaka 与 2024 年开放的梅北公园，重塑大阪北核。' },
      { use: 'railProperty', level: 'light', label: '关西私铁站城一体', why: '阪急梅田、南海难波与近铁阿倍野开创了日本百货与铁路站城一体开发的先河。' },
      { use: 'carLimit', level: 'light', label: '车库证明制度', on: { y: 1962, m: 6, title: '大阪实施车库证明制度', desc: '购车必须证明拥有固定停车位，有效抑制市中心私家车泛滥。' }, why: '1962 年日本在东京、大阪等六大都市率先施行《保管场所法》（车库证明）。' },
      { use: 'portal', label: '关西国际机场（南缘接驳）', why: '1994 年 9 月关西国际机场在大阪湾南端人工岛启用，国际航班由伊丹迁出，南海与 JR 空港特急自南缘接入难波、天王寺与新大阪。' },
      { use: 'tourism', icon: 'camera', label: '大阪城、道顿堀与环球影城',
        text: '大阪城天守阁、道顿堀心斋桥、通天阁新世界、海游馆与 2001 年开业的日本环球影城吸引海内外游客',
        why: '大阪融合战国名城、庶民美食街与现代主题乐园，2001 年日本环球影城（USJ）与 2014 年阿倍野 Harukas 进一步推高观光客流。' },
      { use: 'scenic', label: '大阪城公园与万博纪念公园', why: '大阪城护城河内苑与万博纪念公园为不可开发公共绿地。' },
      { use: 'finance', flavor: 'jp' },
    ],
    roadTraffic: { left: true },
    city: '大阪', festivals: ['tenjin', 'christmas'], riverName: '淀川', seaName: '大阪湾', hsrYear: 1964,
    stages: [[1970, '高速增长与千里万博'], [1985, '环网成型与泡沫前夜'], [1995, '关西机场与湾岸开发'], [2014, '都市再生与梅北崛起']], stageLast: '2025 梦洲世博',
    eras: [
      { id: 'os-e1', from: 1960, name: '高速增长与千里万博', tag: '史实',
        summary: '史实：1960 年的大阪已拥有御堂筋线（梅田—西田边），1961 年大阪环状线成环、1964 年东海道新干线通达新大阪、1969 年市电全线废止，1970 年千里丘陵举办亚洲首届世界博览会。估算：都心与东大阪工厂迅速扩张，千里新城与北摄住区爆发成长。',
        grow: { pop: { kita_core: 0.75, minami_core: 0.8, osaka_e: 1.35, osaka_n: 1.45, osaka_s: 1.3, senri: 3.4, toyonaka_suita: 2.0, higashiosaka: 1.85, sakai_n: 1.6, amagasaki: 1.5 },
          jobs: { kita_core: 1.55, minami_core: 1.4, osaka_w: 1.3, higashiosaka: 1.5, osaka_n: 1.4, amagasaki: 1.3 } },
        relocate: { pop: { kita_core: 0.0004, minami_core: 0.0004 } },
        demand: { decayHW: 1.05 },
        corridors: [{ a: 'toyonaka_suita', b: 'kita_core', f: 1.25 }, { a: 'senri', b: 'kita_core', f: 1.3 }, { a: 'sakai_n', b: 'minami_core', f: 1.2 }],
        goals: [{ id: 'os-g1', type: 'connect', months: 48, reward: 42000, title: '直通新大阪与千里万博', desc: '1964 年新干线开进新大阪、1970 年世博会落户千里丘陵。从梅田向北跨过淀川，连接梅田、新大阪与江坂。', anchors: [sa('梅田'), sa('新大阪'), sa('江坂')].filter(Boolean) }] },
      { id: 'os-e2', from: 1971, name: '环网成型与泡沫期', tag: '史实',
        summary: '史实：1970 年代南港咲洲填海成陆，1981 年南港港城线开通，1987 年国铁分割民营化（JR 大阪环状线开放接管），1990 年大阪单轨电车通车并举办国际花与绿博览会（鹤见绿地）。估算：人口向千里、守口门真、八尾与堺市郊区外移，都心商办高度集聚。',
        grow: { pop: { kita_core: 0.5, minami_core: 0.55, senri: 1.9, toyonaka_suita: 1.5, moriguchi_kadoma: 1.65, higashiosaka: 1.55, yao_matsubara: 1.65, sakai_n: 1.75, sakai_s: 1.85, bay_new: 2.2 },
          jobs: { kita_core: 1.45, minami_core: 1.35, osaka_e: 1.45, bay_new: 1.9, osaka_n: 1.3 } },
        relocate: { pop: { kita_core: 0.0005, minami_core: 0.0005 } },
        demand: { sh: 1.05, decayHW: 1.15 },
        corridors: [{ a: 'higashiosaka', b: 'kita_core', f: 1.2 }, { a: 'moriguchi_kadoma', b: 'osaka_e', f: 1.2 }, { a: 'sakai_s', b: 'minami_core', f: 1.25 }] },
      { id: 'os-e3', from: 1994, name: '关西机场、USJ 与都市再生', tag: '史实',
        summary: '史实：1994 年关西国际机场启用，1995 年经历阪神淡路大地震冲击，1997 年京瓷大阪巨蛋落成、2001 年日本环球影城开业；2013 年梅北一期与 2014 年阿倍野 Harukas 摩天楼落成。估算：人口重返都心高层住宅，湾岸文旅与梅北商务双双走强。',
        grow: { pop: { kita_core: 1.25, minami_core: 1.2, osaka_w: 1.4, bay_new: 1.6, toyonaka_suita: 1.1, sakai_n: 1.0, higashiosaka: 0.9 },
          jobs: { umekita: 2.8, kita_core: 1.4, minami_core: 1.3, bay_new: 1.8, osaka_s: 1.3 } },
        demand: { lz: 1.14, hub: 1.1, decayHW: 1.1 },
        corridors: [{ a: 'bay_new', b: 'kita_core', f: 1.2 }, { a: 'umekita', b: 'toyonaka_suita', f: 1.2 }] },
      { id: 'os-e4', from: 2018, name: '2025 梦洲世博与未来', tag: '史实',
        summary: '史实：2018 年大阪市营地铁民营化为 Osaka Metro 并赢得 2025 世博会主办权，2024 年梅北公园全面开放，2025 年梦洲人工岛迎来大阪·关西世博会。估算：跨海旅游与关西空港客流创新高。',
        grow: { pop: { kita_core: 1.25, minami_core: 1.15, bay_new: 1.8, osaka_w: 1.3 },
          jobs: { umekita: 2.2, bay_new: 2.4, kita_core: 1.3, minami_core: 1.25 } },
        demand: { lz: 1.18, hub: 1.15 },
        corridors: [{ a: 'bay_new', b: 'minami_core', f: 1.25 }] },
      { id: 'os-e5', from: 2027, name: '模拟未来', tag: '模拟',
        summary: '模拟：此后的发展按模型推演，不代表真实历史。估算：郊外人口缓慢老龄化，都心、梅北与湾岸综合体保持活力。',
        grow: { pop: { kita_core: 1.15, minami_core: 1.1, bay_new: 1.4, higashiosaka: 0.85 }, jobs: { umekita: 1.4, bay_new: 1.6, kita_core: 1.2 } },
        demand: { lz: 1.15 }, corridors: [{ a: 'bay_new', b: 'kita_core', f: 1.15 }] },
    ],
    // 背景交通（bgViz）：1960 年代尚存大阪市电（1969 年全废）与大阪湾水上巴士
    bgViz: {
      tram: { p: [[1960, 0.28], [1966, 0.14], [1969, 0]] },
      ferries: [
        { name: '大阪水上巴士（大阪城—中之岛）', piers: ['大阪城港', '八轩家滨码头'], river: '大川', from: 1983, n: 2, color: '#f4f1e8', pts: [ll(34.6915, 135.5305), ll(34.6910, 135.5150)] },
        { name: '天保山—环球影城渡轮', piers: ['天保山码头', '环球城码头'], from: 2001, n: 2, color: '#2b7bbb', pts: [ll(34.6558, 135.4302), ll(34.6645, 135.4332)] },
      ],
    },
    bg: {
      name: '国铁、关西私铁与市电',
      share: [[1960, 0.58], [1970, 0.56], [1985, 0.52], [2000, 0.48], [2020, 0.46]],
      speed: [[1960, 18], [1975, 24], [1995, 29], [2020, 32]],
      wait: [[1960, 11], [1985, 9], [2020, 7]],
      fare: [[1960, 15], [1970, 30], [1975, 60], [1980, 110], [1990, 140], [2000, 160], [2020, 180]],
    },
    briefing: {
      lead: '1960 年的大阪是西日本经济心脏，已经拥有贯通南北的御堂筋线（梅田—西田边 10 站），开局即由你接管运营。关西五大私铁与国铁从北（梅田）南（难波、天王寺）四面放射。接下来六十五年，你要跨过淀川迎接 1964 新干线与 1970 千里大阪世博会，1987 年起可接管 JR 大阪环状线，1990 年起解锁大阪跨座式单轨（mono 制式），并在大阪湾填海人工岛上直抵 2025 梦洲世博会！',
      modes: [
        ['train', '既有地铁：御堂筋线（由你接管）', '梅田—西田边 10 站已在运营，串联淀屋桥、本町、心斋桥、难波与天王寺，可自由延展或改建。'],
        ['rail', '国铁与关西私铁', '阪急、阪神、京阪、近铁、南海与 JR 承担半数以上通勤；1987 年起可分段或整环接管 JR 大阪环状线。'],
        ['tram', '市电与大阪单轨（1990 解锁）', '地面市电于 1969 年退场；1990 年起解锁跨座式单轨（mono），适合环城北翼与伊丹机场接驳。'],
        ['plane', '伊丹与关西双机场', '大阪（伊丹）机场开局位于西北图内；1994 年关西国际机场自南缘接驳口启用。'],
      ],
    },
    airport: null,
    reclaim: reclaim,
    // 大阪（伊丹）国际机场两条真实跑道（14R/32L 与 14L/32R，按 OSM 实测坐标）
    runways: [
      { a: ll(34.79198, 135.42791), b: ll(34.77152, 135.45269), from: 1960 },
      { a: ll(34.79663, 135.42702), b: ll(34.78247, 135.44419), from: 1970 },
    ],
    // 开局接管御堂筋线（1933–1952 梅田—西田边 10 站）
    initialNetwork: {
      year: 1960, note: '御堂筋线（1933—1952 梅田—西田边 10 站）',
      lines: [
        { name: '御堂筋线', color: '#e5171f', type: 'underground', year: 1933, stations: [
          stInit('梅田', 34.7024, 135.4979, 'L', 1933),
          stInit('淀屋桥', 34.6924, 135.5010, 'M', 1933),
          stInit('本町', 34.6820, 135.5008, 'L', 1933),
          stInit('心斋桥', 34.6750, 135.5002, 'L', 1933),
          stInit('难波', 34.6662, 135.5004, 'L', 1935),
          stInit('大国町', 34.6556, 135.4979, 'M', 1938),
          stInit('动物园前', 34.6487, 135.5045, 'M', 1938),
          stInit('天王寺', 34.6474, 135.5133, 'L', 1938),
          stInit('昭和町', 34.6334, 135.5170, 'S', 1951),
          stInit('西田边', 34.6216, 135.5152, 'M', 1952),
        ] },
      ],
    },
    linkRoadYears: true,
    lockEnclaves: true,
    regions: [
      { id: 'osakacastle', name: '大阪城公园', poly: OSAKACASTLE, scenic: true, open: null, relief: 0, note: '丰臣秀吉筑建的大阪城天守阁与护城河（史实）：地面不能开发' },
      { id: 'banpaku', name: '万博纪念公园', poly: BANPAKU, scenic: true, open: null, relief: 0, note: '1970 年大阪世博会遗址与太阳之塔（史实）：地面不能开发' },
      { id: 'itami_air', name: '大阪国际机场（伊丹）', poly: ITAMI_AIR, open: null, hub: true, empty: true, lockNote: '民用机场照常运营，用地不开发', note: '1939 年启用、1970 年增建 B 跑道，1994 年国际航班迁往关西机场后专注国内干线（史实）' },
      { id: 'hills', name: '生驹山地与箕面绿地', scenic: true, open: null, woodMin: 0.55, relief: 480, note: '东缘生驹山系与北缘箕面国定公园（史实）：地面不能开发' },
      { id: 'umekita', name: '梅北再开发区', poly: UMEKITA, open: 2005, plan: 'cbd', note: '旧国铁梅田货运站旧址转型为 Grand Front 与梅北公园（史实）' },
      { id: 'senri', name: '千里新城', poly: SENRI_NT, open: 1962, plan: 'newtown', note: '日本首座大规模郊区新城，1962 年起入住并毗邻 1970 世博会场（史实）' },
      { id: 'bay_new', name: '大阪湾人工岛（咲洲·舞洲·梦洲）', poly: BAY_NEW, open: 1974, plan: 'expo', note: '大阪湾填海而成的南港港城、舞洲与 2025 世博会梦洲会场（史实）' },
      // 大阪市 24 区（geo 里为 8 级 streets）
      { id: 'kita_core', name: '都心北核（北·中央·西）', streets: ['北区', '中央区', '西区'], open: 1960, plan: 'cbd', note: '梅田、中之岛、淀屋桥、本町与心斋桥商业金融中枢（史实）' },
      { id: 'minami_core', name: '都心南核（浪速·天王寺·阿倍野）', streets: ['浪速区', '天王寺区', '阿倍野区'], open: 1960, plan: 'mix', note: '难波、通天阁新世界、天王寺与阿倍野商业枢纽（史实）' },
      { id: 'osaka_w', name: '临港西区（福岛·此花·港·大正）', streets: ['福岛区', '此花区', '港区', '大正区'], open: 1960, plan: 'resind', note: '大阪港、天保山、安治川造船厂与后来的日本环球影城所在（史实）' },
      { id: 'osaka_n', name: '淀川北岸（淀川·东淀川·西淀川）', streets: ['淀川区', '东淀川区', '西淀川区'], open: 1960, plan: 'resind', note: '十三、新大阪新干线门户与淀川两岸工住区（史实）' },
      { id: 'osaka_e', name: '城东与京桥（都岛·旭·城东·鹤见·东成·生野）', streets: ['都岛区', '旭区', '城东区', '鹤见区', '东成区', '生野区'], open: 1960, plan: 'oldmix', note: '京桥副都心、大阪商务园（OBP）与鹤见绿地花博园所在（史实）' },
      { id: 'osaka_s', name: '城南住区（西成·住之江·住吉·东住吉·平野）', streets: ['西成区', '住之江区', '住吉区', '东住吉区', '平野区'], open: 1960, plan: 'res', note: '天下茶屋、长居公园、住吉大社与城南大住区（史实）' },
      // 堺市与周边卫星城市（geo 7 级 district / 8 级堺各区）
      { id: 'sakai_n', name: '堺市北部（堺区·堺北区·堺西区）', streets: ['堺区', '堺北区', '堺西区'], open: 1962, plan: 'resind', note: '历史贸易港堺市、仁德天皇陵与中百舌鸟枢纽（史实）' },
      { id: 'sakai_s', name: '堺市南部（堺中区·堺东区·堺南区·美原区）', streets: ['堺中区', '堺东区', '堺南区', '美原区'], open: 1970, plan: 'res', note: '泉北高速沿线郊外住区（史实）' },
      { id: 'toyonaka_suita', name: '北摄（丰中·吹田·箕面·池田·茨木）', district: ['丰中市', '吹田市', '箕面市', '池田市', '茨木市'], open: 1963, plan: 'res', note: '沿阪急与北大阪急行兴起的北摄文教与住宅带（史实）' },
      { id: 'moriguchi_kadoma', name: '京阪沿线（守口·门真·摄津·寝屋川）', district: ['守口市', '门真市', '摄津市', '寝屋川市'], open: 1964, plan: 'resind', note: '松下等电器制造基地与东北近郊住区（史实）' },
      { id: 'higashiosaka', name: '东大阪·大东', district: ['东大阪市', '大东市'], open: 1963, plan: 'resind', note: '日本中小精密制造业圣地布施与花园球场所在（史实）' },
      { id: 'yao_matsubara', name: '八尾·松原·柏原·藤井寺', district: ['八尾市', '松原市', '柏原市', '藤井寺市'], open: 1968, plan: 'res', note: '大阪东南翼住宅与制造卫星城（史实）' },
      { id: 'amagasaki', name: '尼崎·伊丹·西宫（兵库东翼）', district: ['尼崎市', '伊丹市', '西宫市', '川西市', '宝冢市'], open: 1962, plan: 'resind', note: '神崎川以西的阪神工业带与通勤卫星城（史实）' },
    ],
    defaultRegion: { id: 'outer', name: '大阪府近郊', open: 1972, plan: 'res', sim: true },
    plans: CM.DATA.plans,
    // 1960 年人口与就业中心（估算，地图范围约 555 万人）
    centers: [
      at(34.7024, 135.4959, { pop: 14000, jobs: 135000, r: 1.0 }),   // 梅田·大阪站
      at(34.6900, 135.5015, { pop: 10000, jobs: 120000, r: 0.9 }),   // 中之岛·淀屋桥·北滨
      at(34.6820, 135.5020, { pop: 12000, jobs: 110000, r: 0.9 }),   // 本町·船场
      at(34.6700, 135.5010, { pop: 18000, jobs: 115000, r: 1.0 }),   // 心斋桥·难波
      at(34.6474, 135.5133, { pop: 22000, jobs: 68000, r: 1.1 }),    // 天王寺·阿倍野
      at(34.6968, 135.5342, { pop: 24000, jobs: 48000, r: 1.2 }),    // 京桥·都岛
      at(34.6652, 135.5301, { pop: 24000, jobs: 36000, r: 1.2 }),    // 鹤桥·上本町
      at(34.7200, 135.4830, { pop: 20000, jobs: 32000, r: 1.2 }),    // 十三·淀川
      at(34.7335, 135.5002, { pop: 11000, jobs: 16000, r: 1.1 }),    // 新大阪
      at(34.6700, 135.4620, { pop: 18000, jobs: 38000, r: 1.3 }),    // 弁天町·九条·此花
      at(34.6370, 135.4980, { pop: 26000, jobs: 26000, r: 1.3 }),    // 天下茶屋·西成
      at(34.6140, 135.5140, { pop: 20000, jobs: 16000, r: 1.4 }),    // 长居·住吉
      at(34.6230, 135.5520, { pop: 18000, jobs: 20000, r: 1.4 }),    // 平野·东住吉
      at(34.6640, 135.5640, { pop: 22000, jobs: 38000, r: 1.5 }),    // 布施（东大阪）
      at(34.7350, 135.5650, { pop: 18000, jobs: 34000, r: 1.4 }),    // 守口·门真
      at(34.7600, 135.5170, { pop: 16000, jobs: 18000, r: 1.4 }),    // 吹田·江坂
      at(34.7870, 135.4610, { pop: 15000, jobs: 14000, r: 1.4 }),    // 丰中
      at(34.7180, 135.4170, { pop: 22000, jobs: 46000, r: 1.5 }),    // 尼崎
      at(34.5735, 135.4830, { pop: 18000, jobs: 32000, r: 1.5 }),    // 堺东·堺港
      at(34.6270, 135.6010, { pop: 13000, jobs: 18000, r: 1.3 }),    // 八尾
    ],
    rural: { pop: 550, jobs: 120 },
    roadYears: {
      '名神高速公路': 1963, '阪神高速1号环状线': 1964, '阪神高速11号池田线': 1965, '阪神高速12号守口线': 1968,
      '新御堂筋': 1970, '中国自动车道': 1970, '近畿自动车道': 1970, '阪神高速13号东大阪线': 1970, '阪神高速15号堺线': 1970,
      '阪神高速16号大阪港线': 1974, '阪神高速14号松原线': 1980, '阪神高速4号湾岸线': 1994, '阪神高速5号湾岸线': 1994,
      '阪神高速2号淀川左岸线': 2013, '阪神高速6号大和川线': 2020,
    },
    bridgeYears: {}, bridgeDefaultYear: 1960,
    railYears: { '东海道新干线': 1964, '大阪环状线': 1961, '山阳新干线': 1972, 'JR东西线': 1997, '京阪电气铁道中之岛线': 2008, 'JR大阪东线': 2008 },
    simRoads: [],
    landmarks: [
      Object.assign(at(34.6873, 135.5262), { id: 'os_castle', name: '大阪城天守阁', w: 120, d: 120, year: 1960, kind: 'temple', h: 55 }),
      Object.assign(at(34.6525, 135.5063), { id: 'os_tsutenkaku', name: '通天阁', w: 40, d: 40, year: 1960, kind: 'lattice', h: 108 }),
      Object.assign(at(34.6933, 135.5042), { id: 'os_nakanoshima', name: '大阪市中央公会堂', w: 110, d: 70, year: 1960, kind: 'colonial' }),
      Object.assign(at(34.6126, 135.4930), { id: 'os_sumiyoshi', name: '住吉大社', w: 160, d: 140, year: 1960, kind: 'temple' }),
      Object.assign(at(34.6538, 135.5164), { id: 'os_shitennoji', name: '四天王寺', w: 180, d: 160, year: 1960, kind: 'temple' }),
      Object.assign(at(34.8096, 135.5323), { id: 'os_sun_tower', name: '太阳之塔（万博纪念公园）', w: 70, d: 70, year: 1970, kind: 'tower', h: 70 }),
      Object.assign(at(34.7053, 135.4906), { id: 'os_skybldg', name: '梅田蓝天大厦', w: 96, d: 78, year: 1993, kind: 'skyscraper', h: 173 }),
      Object.assign(at(34.6693, 135.4761), { id: 'os_dome', name: '京瓷大阪巨蛋', w: 220, d: 220, year: 1997, kind: 'stadium' }),
      Object.assign(at(34.6378, 135.4148), { id: 'os_sakishima_t', name: '大阪府咲洲厅舍（WTC）', w: 72, d: 72, year: 1995, kind: 'skyscraper', h: 256, shore: true }),
      Object.assign(at(34.6654, 135.4323), { id: 'os_usj', name: '日本环球影城（USJ）', w: 320, d: 260, year: 2001, kind: 'expo' }),
      Object.assign(at(34.6463, 135.5133), { id: 'os_harukas', name: '阿倍野 Harukas', w: 86, d: 86, year: 2014, kind: 'skyscraper', h: 300 }),
      Object.assign(at(34.7056, 135.4945), { id: 'os_grandfront', name: 'Grand Front Osaka（梅北）', w: 120, d: 100, year: 2013, kind: 'skyscraper', h: 180 }),
      Object.assign(at(34.6512, 135.3832), { id: 'os_yumeshima', name: '2025 世博会大屋根（梦洲）', w: 380, d: 380, year: 2025, kind: 'expo', shore: true }),
      Object.assign(at(34.8220, 135.5240), { id: 'os_osakau', name: '大阪大学（吹田校区）', w: 300, d: 240, year: 1967, kind: 'campus' }),
    ],
    facilities: [
      // 图内伊丹机场 + 南缘图外关西国际机场
      { id: 'os_itm', n: '大阪国际机场（伊丹）', t: 'air', at: ll(34.7905, 135.4410), rw: [ll(34.79198, 135.42791), ll(34.77152, 135.45269)], y0: 1960,
        pax: [[1960, 0.45], [1970, 2.6], [1985, 3.8], [1994.6, 4.2], [1994.8, 2.8], [2015, 3.2], [2025, 3.4]], note: '1994 年关西国际机场启用后转为日本国内干线核心机场。' },
      { id: 'os_kix', n: '关西国际机场（南缘接驳）', t: 'air', ext: ['S', 25], at: ll(34.5250, 135.4150), y0: [1994, 9],
        pax: [[1994.7, 2.6], [2005, 3.4], [2015, 5.2], [2019, 6.8], [2020.3, 1.4], [2025, 7.2]], note: '位于大阪湾南端海上人工岛（图南约 25 km），通过南海与 JR 空港线从南缘进城。' },
      // 铁路与新干线总站
      { id: 'os_osaka_st', n: 'JR 大阪站与梅田私铁群', t: 'rail', at: rlAt('大阪', 34.7025, 135.4959), pax: [[1960, 4.2], [1985, 6.2], [2020, 7.0]] },
      { id: 'os_shinosaka', n: '新大阪站（新干线总站）', t: 'rail', at: stAt('新大阪', 34.7335, 135.5002), y0: [1964, 10], pax: [[1964.8, 2.5], [1975, 4.2], [2000, 5.2], [2025, 6.2]] },
      { id: 'os_namba_st', n: '难波站（南海·近铁·阪神）', t: 'rail', at: stAt('难波', 34.6662, 135.5004), pax: [[1960, 3.2], [1994, 4.6], [2020, 5.2]] },
      { id: 'os_tennoji_st', n: '天王寺与阿部野桥站', t: 'rail', at: stAt('天王寺', 34.6474, 135.5133), pax: [[1960, 2.4], [1994, 3.2], [2014, 4.2]] },
      { id: 'os_kyobashi_st', n: '京桥站（JR·京阪）', t: 'rail', at: stAt('京桥', 34.6968, 135.5342), pax: [[1960, 1.8], [2000, 2.5]] },
      // 商圈、景区、高校与场馆
      { id: 'os_dotonbori', n: '心斋桥与道顿堀', t: 'shop', at: stAt('心斋桥', 34.6710, 135.5012), tour: true, w: [[1960, 0.046], [1990, 0.056], [2020, 0.068]] },
      { id: 'os_umekita_f', n: '梅北（Grand Front）', t: 'cbd', lm: 'os_grandfront', y0: 2013, w: 0.044 },
      { id: 'os_harukas_f', n: '阿倍野 Harukas', t: 'shop', lm: 'os_harukas', y0: 2014, tour: true, w: 0.036 },
      { id: 'os_castle_f', n: '大阪城公园', t: 'scenic', lm: 'os_castle', tour: true, w: 0.038 },
      { id: 'os_banpaku_f', n: '万博纪念公园（太阳之塔）', t: 'scenic', lm: 'os_sun_tower', y0: [1970, 3], tour: true, w: [[1970.2, 0.072], [1971, 0.026], [2015, 0.032]] },
      { id: 'os_kaiyukan', n: '大阪海游馆与天保山', t: 'scenic', at: ll(34.6545, 135.4290), y0: 1990, tour: true, w: 0.028 },
      { id: 'os_usj_f', n: '日本环球影城（USJ）', t: 'scenic', lm: 'os_usj', y0: [2001, 3], tour: true, w: [[2001.2, 0.042], [2014, 0.058], [2024, 0.066]] },
      { id: 'os_yumeshima_f', n: '梦洲世博会场', t: 'venue', lm: 'os_yumeshima', y0: [2025, 4], tour: true, w: [[2025.25, 0.072], [2026, 0.038]] },
      { id: 'os_dome_f', n: '京瓷大阪巨蛋', t: 'stadium', lm: 'os_dome', y0: 1997, w: 0.024 },
      { id: 'os_nagai', n: '长居陆上竞技场', t: 'stadium', at: ll(34.6140, 135.5186), y0: 1964, w: 0.018 },
      { id: 'os_osakau_f', n: '大阪大学', t: 'uni', lm: 'os_osakau', y0: 1967, w: 0.042 },
      { id: 'os_hosp', n: '大阪市立大学医学部医院', t: 'hosp', at: ll(34.6456, 135.5096), w: 0.038 },
    ],
    districtLabels: [['北区', ['北区']], ['中央', ['中央区']], ['浪速', ['浪速区']], ['天王寺', ['天王寺区']], ['淀川', ['淀川区']], ['城东', ['城东区']], ['住之江', ['住之江区']], ['堺', ['堺区']]],
    tourism: [[1960, 0.65], [1970.3, 2.2], [1971, 0.95], [1990.4, 1.45], [1991, 1.1], [2001.3, 1.55], [2015, 2.1], [2019, 2.5], [2020.25, 0.45], [2023, 1.9], [2025.4, 3.1], [2026, 2.4]],
    events: [
      { y: 1960, m: 1, tag: '史实', title: '1960 年的大阪', desc: '商都大阪正步入高速增长，你开局接管贯通梅田与天王寺的御堂筋线（10 站）；地面市电与五大私铁正承载庞大的日常人潮。' },
      { y: 1961, m: 4, tag: '史实', title: '国铁大阪环状线成环', desc: '西段贯通后，国铁大阪环状线正式成环运营。' },
      { y: 1962, m: 9, tag: '史实', title: '千里新城首批入住', desc: '日本第一座大型郊区新城千里新城在吹田与丰中丘陵入住。', fx: { grow: { region: 'senri', pop: 1.8, years: 8 } } },
      { y: 1964, m: 10, tag: '史实', title: '东海道新干线通达新大阪', desc: '10 月 1 日世界首条高速铁路通车，新大阪成为西日本门户枢纽，御堂筋线随之北跨淀川。' },
      { y: 1969, m: 4, tag: '史实', title: '大阪市电全线退场', desc: '服务六十余年的大阪市营路面电车全线废止，市中心干道让位给地铁网络与阪神高速。' },
      { y: 1970, m: 3, tag: '史实', title: '1970 年大阪世界博览会开幕', desc: '「人类的进步与和谐」大阪世博会在千里丘陵揭幕，半年吸引逾六千四百万人次参观！', fx: { demand: { lz: 1.32, hub: 1.18, months: 6 }, sat: { v: 2, months: 6 } } },
      { y: 1981, m: 3, tag: '史实', title: '史实背景：南港港城线（New Tram）开通', desc: '日本首批无人驾驶新交通系统连起住之江公园与南港咲洲填海岛。' },
      { y: 1987, m: 4, tag: '史实', title: '国铁分割民营化 · 环状线开放接管', desc: 'JR 西日本成立，现在起可以在「铁路接管」中分段或整环接管大阪环状线。' },
      { y: 1990, m: 4, tag: '史实', title: '国际花博会开幕 · 大阪单轨制式解锁', desc: '鹤见绿地举办国际花与绿博览会，同年 6 月大阪跨座式单轨电车通车，现在起解锁跨座式单轨（mono 制式）！', fx: { demand: { lz: 1.16, months: 4 } } },
      { y: 1994, m: 9, tag: '史实', title: '关西国际机场启用', desc: '世界首座全人工岛国际机场在大阪湾南端启用，国际航线从伊丹迁出，空港客流自南缘涌入。' },
      { y: 1995, m: 1, tag: '史实', title: '阪神·淡路大地震', desc: '1 月 17 日强震重创神户与兵库东翼，大阪交通与商贸短暂受波及后加速抗震加固。', fx: { demand: { hw: 0.88, sh: 0.85, lz: 0.78, months: 2, fade: 1 } } },
      { y: 2001, m: 3, tag: '史实', title: '日本环球影城（USJ）开业', desc: '此花区旧造船厂旧址变身世界级主题乐园，西九条与湾岸观光客流井喷。', task: { id: 'os-e1', type: 'facShare', fac: 'os_usj_f', target: 0.20, months: 48, rewardMonths: 1, title: '去环球影城', desc: '日本环球影城开业后成为关西人气最高的乐园，让前往环球影城的游客里有 20% 乘坐你的轨道交通。' } },
      { y: 2013, m: 4, tag: '史实', title: '梅北一期开业与阿倍野 Harukas 封顶', desc: '大阪站北货场蜕变为梅北新商务核，2014 年 300 米高的阿倍野 Harukas 刷新日本大楼纪录。', fx: { grow: { region: 'umekita', jobs: 1.8, years: 8 } } },
      { y: 2020, m: 4, tag: '史实', title: '新冠疫情与紧急事态宣言', desc: '入境游客骤停、居家办公普及，客流短暂下滑后于 2023 年迅速回升。', fx: { demand: { hw: 0.78, sc: 0.65, sh: 0.75, lz: 0.45, hub: 0.35, months: 3, fade: 1 } } },
      { y: 2025, m: 4, tag: '史实', title: '2025 年大阪·关西世博会在梦洲开幕', desc: '相隔 55 年大阪再办世界博览会！梦洲人工岛大屋根会场迎来全球访客。', fx: { demand: { lz: 1.30, hub: 1.20, months: 6 }, sat: { v: 2, months: 6 } } },
      { y: 2027, m: 1, tag: '模拟', title: '进入模拟发展阶段', desc: '此后人口、道路与片区变化按模拟规则推演，不代表真实历史。' },
    ],
    histTasks: [
      { id: 'os1', appear: [1960, 6], deadline: [1969, 12], type: 'connect', reward: 320000, title: '跨淀川直达新大阪与江坂', desc: '1964 年东海道新干线进驻新大阪，必须让南北主轴跨过淀川。连接梅田、新大阪与江坂。', anchors: [sa('梅田'), sa('新大阪'), sa('江坂')] },
      { id: 'os2', appear: [1962, 1], deadline: [1970, 2], type: 'connect', reward: 380000, title: '1970 世博专列：千里中央', desc: '世博会即将在千里丘陵开幕，把新大阪、江坂与千里中央连入大运量轨网。', anchors: [sa('新大阪'), sa('江坂'), sa('千里中央')] },
      { id: 'os3', appear: [1963, 1], deadline: [1973, 12], type: 'connect', reward: 340000, title: '东西贯通：大阪港到森之宫', desc: '大阪港、本町船场与大阪城东侧之间缺乏东西向大动脉。连接大阪港、弁天町、本町与森之宫。', anchors: [sa('大阪港'), sa('弁天町'), sa('本町'), sa('森之宫')] },
      { id: 'os4', appear: [1965, 1], deadline: [1976, 12], type: 'connect', reward: 340000, title: '东轴纵贯：东梅田到天王寺', desc: '分担御堂筋线南北压力，串联东梅田、天满桥、谷町四丁目与天王寺。', anchors: [sa('东梅田'), sa('天满桥'), sa('谷町四丁目'), sa('天王寺')] },
      { id: 'os5', appear: [1968, 1], deadline: [1980, 12], type: 'coverage', target: 0.30, reward: 400000, title: '覆盖大阪三成人口', desc: '步行 15 分钟可达地铁或单轨车站的人口不低于全图人口的 30%。' },
      { id: 'os6', appear: [1972, 1], deadline: [1985, 12], type: 'connect', reward: 380000, title: '南延住之江与中百舌鸟', desc: '城南住区与堺市通勤客流持续增长。连接大国町、天下茶屋、住之江公园，并自西田边南延至长居与中百舌鸟。', anchors: [sa('大国町'), sa('天下茶屋'), sa('住之江公园'), sa('中百舌鸟')] },
      { id: 'os7', appear: [1976, 1], deadline: [1989, 12], type: 'connect', reward: 360000, title: '京阪沿线与东大阪', desc: '连接天满桥、守口、大日，并将东西干线自森之宫延伸至高井田与长田。', anchors: [sa('天满桥'), sa('守口'), sa('大日'), sa('长田')] },
      { id: 'os8', appear: [1985, 1], deadline: [1996, 12], type: 'connect', reward: 380000, title: '进军南港咲洲', desc: '大阪湾填海而成的南港咲洲建成会展贸易区。连接大阪港、宇宙广场与住之江公园。', anchors: [sa('大阪港'), sa('宇宙广场'), sa('住之江公园')] },
      { id: 'os9', appear: [1990, 6], deadline: [2002, 12], type: 'connect', reward: 420000, title: '北大阪单轨：伊丹机场到万博', desc: '1990 年解锁跨座式单轨制式！连接大阪机场（伊丹）、千里中央、万博纪念公园与门真市。', anchors: [sa('大阪机场'), sa('千里中央'), sa('万博纪念公园'), sa('门真市')] },
      { id: 'os10', appear: [1995, 1], deadline: [2008, 12], type: 'connect', reward: 400000, title: '京桥商务园与鹤见绿地', desc: '打通心斋桥、京桥、大阪商务园与鹤见绿地花博公园的横向走廊。连接心斋桥、京桥与鹤见绿地。', anchors: [sa('心斋桥'), sa('京桥'), sa('鹤见绿地')] },
      { id: 'os11', appear: [2018, 11], deadline: [2025, 3], type: 'connect', reward: 480000, title: '2025 世博跨海直达梦洲', desc: '2025 年大阪·关西世博会开幕前，跨海连接本町、宇宙广场与梦洲人工岛！', anchors: [sa('本町'), sa('宇宙广场'), sa('梦洲')] },
    ].map(function (t) { if (t.anchors) t.anchors = t.anchors.filter(Boolean); return t; }),
    dynTasks: [
      { id: 'osd1', from: [1970, 1], to: [1990, 12], type: 'connect', months: 36, reward: 260000, title: '难波东西走廊', desc: '难波、日本桥与鹤桥商贸极旺，连接阿波座、难波、日本桥与鹤桥。', anchors: [sa('阿波座'), sa('难波'), sa('日本桥'), sa('鹤桥')] },
      { id: 'osd2', from: [1982, 1], to: [2005, 12], type: 'connect', months: 36, reward: 280000, title: '东南延伸至八尾南', desc: '城南平野与八尾住区快速扩张，连接天王寺、平野与八尾南。', anchors: [sa('天王寺'), sa('平野'), sa('八尾南')] },
      { id: 'osd3', from: [2000, 1], to: [2024, 12], type: 'connect', months: 36, reward: 300000, title: '城东纵贯：井高野到今里', desc: '城东与东淀川之间缺少南北联络线，连接井高野、蒲生四丁目与今里。', anchors: [sa('井高野'), sa('蒲生四丁目'), sa('今里')] },
    ].map(function (t) { t.anchors = t.anchors.filter(Boolean); return t; }),
    taskNote: '历史主题任务参考大阪 1960 年起的发展历程（跨淀川新大阪、1970 千里世博、东西干线与南港咲洲、1990 大阪单轨接伊丹机场、2025 梦洲世博跨海延线），不要求复刻真实线位。',
    scenarios: [
      { id: 'os-sc1', theme: '大阪：御堂筋大动脉', title: '给「{line}」减负', type: 'lineCrowd', line: 'inherited', from: [1963, 1], to: [1985, 12], months: 36, rewardMonths: 3, minLF: 0.9, target: 0.9,
        desc: '高速增长期梅田—本町—难波的御堂筋老线早高峰挤得水泄不通。不拆老线，通过平行分流与扩建车站把最挤区段满载率压到 90% 以下。',
        tips: ['沿四桥筋、堺筋或谷町筋修平行南北线与御堂筋换乘分流', '把梅田、本町、难波升级为大型换乘站并加长编组', '也可在 1987 年后接管 JR 大阪环状线分流外围客流'] },
      { id: 'os-sc2', theme: '大阪：2025 世博海湾', title: '跨海直抵梦洲世博岛', type: 'budgetConnect', from: [2015, 1], to: [2026, 12], months: 60, rewardMonths: 3, budgetX: 1.35,
        anchors: [['弁天町', 3], ['大阪港', 3], ['宇宙广场', 3], ['梦洲', 3]],
        desc: '2025 年大阪·关西世博会落户最外侧人工岛梦洲。在有限预算内穿过大阪港与咲洲海峡，把本町/弁天町方向大运量轨道修到梦洲会场。',
        tips: ['海底沉管隧道与跨海桥梁造价高，线位应紧贴大阪港—咲洲—梦洲最短海峡', '弁天町与大阪港适合设立枢纽承接环状线与主城换乘客流', '梦洲站需预留世博爆发客流所需的大站台与充足运力'] },
    ],
    dataNote: [
      ['真实地理', 'hist', '大阪湾海岸线与咲洲/舞洲/梦洲人工岛、淀川与大和川水系、道路、JR 与关西五大私铁铁路网、大阪市 24 区与堺市及周边城市行政界线来自 OpenStreetMap（© OpenStreetMap 贡献者，ODbL 1.0），按 250 m 网格投影并转为简体中文。'],
      ['史实参考', 'hist', '1960 年既有的御堂筋线（梅田—西田边 10 站）、1961 大阪环状线、1964 东海道新干线、1970 大阪世博会、1987 国铁民营化、1990 大阪单轨电车、1994 关西国际机场、2001 USJ 与 2025 梦洲世博会。'],
      ['估算', 'est', '1960 年人口与就业分布、增长曲线、填海年份、国铁私铁背景比重、造价、拨款、票价与日元经营参数。'],
      ['模拟', 'sim', '2026 年之后的发展、居民出行选择、道路拥堵、客流与财政结果。除开局接管的御堂筋线与可选接管的 JR 大阪环状线外，真实地铁新线不会自动出现。'],
      ['', '', '本图为非商业社区扩展地图，模拟结果不得作为真实大阪交通规划预测。'],
    ],
    // 线路配色参考大阪地铁经典 9 色（御堂筋红、谷町紫、四桥蓝、中央绿、千日前粉、堺筋棕、长堀嫩绿、今里橙、南港浅蓝）
    lineColorsNice: ['#e5171f', '#522886', '#0078ba', '#019a66', '#e44d93', '#814721', '#a9cc51', '#ee7b1a', '#00a0de', '#0068b7'],
  };

  data.places = (G.places || []).map(function (p) { return [p[0], p[1], p[2], p[3]]; });
  for (const lm of data.landmarks) lm.real = true;
  const INF = [[1960, 0.055], [1973, 0.12], [1976, 0.05], [1981, 0.025], [1991, 0.005], [1999, 0]];

  (CM.MAP_LIST = CM.MAP_LIST || []).push({
    id: 'os', name: '大阪', title: '大阪 · 1960', sub: '真实地理 · 1960 年起 · 日元 · 已有御堂筋线 · 社区扩展',
    desc: '从 1960 年高速增长前夜的大阪开始：开局接管御堂筋线（梅田—西田边 10 站），跨淀川迎接 1964 新干线与 1970 千里世博会，1987 年起可接管 JR 大阪环状线，1990 年起解锁大阪跨座式单轨，并跨海延伸至 2025 梦洲世博岛。',
    facts: [['范围', '33 km × 36 km'], ['起始', '1960 年'], ['人口', '约 555 万'], ['货币', '日元'], ['既有地铁', '御堂筋线 10 站'], ['制式', '地铁 + 单轨（1990）']],
    modes: ['challenge', 'free'], kind: 'real', mapVersion: 1,
    region: '日本', tagline: '接管御堂筋线，纵贯双届世博与水都湾岸', difficulty: 3, tags: ['已有地铁', '铁路接管', '填海', '地铁与单轨', '社区扩展'],
    intro: '1960 年的大阪已逾五百五十万人口，是关西私铁与水都运河交织的商业大都会。你开局接管纵贯梅田、本町、心斋桥、难波与天王寺的御堂筋线（10 站）。此后六十五年，你要跨过淀川服务 1964 新干线与 1970 千里世博会、在 1987 年国铁民营化后接管 JR 大阪环状线、1990 年起解锁大阪跨座式单轨衔接伊丹机场与北摄丘陵，并穿过大阪湾人工岛迎来 2025 年梦洲世博会。',
    features: [
      ['train', '开局接管御堂筋线 + 1987 接管环状线', '开局手握 10 站黄金中轴，1987 年起还可分段或整环接管 JR 大阪环状线（19 站）'],
      ['flag', '1970 与 2025 双届世博传奇', '先在北翼千里丘陵迎接 1970 万博，55 年后跨海在梦洲人工岛再迎 2025 世博'],
      ['route', '大阪跨座式单轨（1990 解锁）', '解锁跨座式单轨（mono）制式，串联伊丹机场、千里中央与万博纪念公园'],
      ['plane', '伊丹与关西双机场 + 湾岸填海', '图内伊丹机场与 1994 年南缘关西国际机场接力，咲洲、舞洲、梦洲逐年填海成陆'],
    ],
    highlights: [[1960, '接管御堂筋线 10 站'], [1964, '东海道新干线通达新大阪'], [1970, '1970 大阪世界博览会'], [1987, 'JR 大阪环状线开放接管'], [1990, '解锁大阪跨座式单轨'], [1994, '关西国际机场启用'], [2001, '日本环球影城开业'], [2025, '2025 梦洲世博会开幕']],
    geo: G, data: data,
    econ: { devOffset: 30, money: 12 },
    cfg: {
      W: 132, H: 144, ZONE: 4, START: { y: 1960, m: 1, d: 1, minute: 360 },
      systems: {
        list: ['metro', 'mono'], def: 'metro',
        metro: { name: '地铁', short: '地铁', tip: '全立交、大运量干线地铁：都心地下与跨湾主力，造价高、运力大' },
        mono: { name: '跨座式单轨', short: '单轨', tip: '大阪单轨电车式样的跨座式单轨：支持高架与地下，高架轨道约为地铁高架六成、车站约五成五，爬坡转弯灵活，适合千里丘陵与机场环线', from: 1990, types: ['elevated', 'underground'], carsBySize: { S: 4, M: 4, L: 6, XL: 6 }, carCap: 150, vmaxK: 0.85, dwell: 26, maxKmh: 80, track: { elevated: 0.6, underground: 0.9 }, station: { elevated: 0.55, underground: 0.88 }, stationOps: 0.68, minRK: 0.5, maxGrade: 0.06 },
      },
      workWeek: { sat: [[1960, 0.95], [1975, 0.75], [1989, 0.45], [1992.4, 0.2], [2000, 0.1]], school: [[1960, 1], [1992.7, 0.75], [1995.3, 0.5], [2002.3, 0]] },
      growth: Object.assign({}, CM.CFG.growth, {
        popCurve: [[1960, 5.55e6], [1965, 6.45e6], [1970, 7.05e6], [1975, 7.35e6], [1980, 7.45e6], [1985, 7.58e6], [1990, 7.65e6], [1995, 7.60e6], [2000, 7.62e6], [2005, 7.66e6], [2010, 7.72e6], [2015, 7.74e6], [2020, 7.75e6], [2026, 7.68e6], [2040, 7.40e6], [2300, 7.15e6]],
        histEnd: 2026,
        jobsRatio: [[1960, 0.44], [1970, 0.48], [1980, 0.505], [1990, 0.535], [2000, 0.555], [2010, 0.565], [2020, 0.578]],
      }),
      money: { code: 'JPY', unit: '日元', wan: '万日元', yi: '亿日元', sym: '¥' },
      econBase: 1960,
      cost: Object.assign({}, CM.CFG.cost, {
        trackPerKm: { underground: 155000, surface: 32000, elevated: 64000 },
        riverPerKm: { underground: 110000, surface: 78000, elevated: 78000 },
        hillPerKm: 45000, protectedPerKm: 32000,
        station: { underground: { S: 78000, M: 125000, L: 200000 }, elevated: { S: 40000, M: 64000, L: 100000 }, surface: { S: 25000, M: 40000, L: 62000 } },
        demolishPerCell: 155000,
        inflation: INF,
      }),
      ops: Object.assign({}, CM.CFG.ops, { carKmCost: 0.0065, stationDaily: { S: 4.0, M: 6.5, L: 11.2 }, inflation: INF }),
      fareDefault: { mode: 'flat', flat: 15 }, fareRange: { min: 0, max: 350, step: 1, scale: true },
      economy: Object.assign({}, CM.CFG.economy, {
        startFunds: 1350000,
        grantBase: [[1960, 85000], [1965, 165000], [1970, 290000], [1975, 520000], [1980, 720000], [1990, 960000], [2000, 1020000], [2020, 1080000], [2050, 1320000]],
        debtLimit: -950000, rewardScale: 5.2,
        bonds: { local: { rate: [[1960, 0.07], [1975, 0.08], [1985, 0.06], [1990, 0.065], [1995, 0.03], [2000, 0.018], [2010, 0.012], [2016, 0.005], [2050, 0.008]], quotaMonths: 6, capMonths: 30 }, ct: { spread: 0.012, quotaMonths: 4, capMonths: 18 }, term6: 0.003 },
      }),
      macro: {
        area: '地图范围（大阪市、堺市、北摄、东大阪与尼崎近郊）', region: '日本',
        gdp0: 155000000, revRatio: [[1960, 0.13], [1975, 0.145], [1990, 0.16], [2020, 0.17]], revElastic: 1.4,
        prod: [[1960, 0.082], [1970, 0.078], [1974, 0.035], [1980, 0.034], [1990, 0.028], [1995, 0.01], [2000, 0.008], [2010, 0.007], [2020, 0.006], [2050, 0.005]],
        infl: 'jp', longRun: { infl: 0.01 }, histEnd: 2026, ref: 'jp',
        struct: { trade: 0.62, fin: 0.55, ind: 0.64, tour: 0.52, prop: 0.70 },
        events: [
          { id: 'jp1965', y: 1964, m: 11 },
          { id: 'os_expo1970', y: 1970, m: 3, kind: 'boom', scope: '本地', title: '1970 年大阪世博会', desc: '千里万博与基础设施投资拉动关西商贸与服务业空前繁荣。', lv: [0.012, 0.006, 0] },
          { id: 'nixon1971', y: 1971, m: 8 },
          { id: 'oil1973', y: 1973, m: 10, lv: [-0.005, -0.045, -0.025, -0.01, 0], desc: '石油危机终结高速增长期，日本转入稳定增长。' },
          { id: 'oil1979', y: 1979, m: 1, scale: 0.6 },
          { id: 'plaza1985', y: 1985, m: 9 },
          { id: 'jpbubble1987', y: 1987, m: 1 },
          { id: 'jpbust1991', y: 1991, m: 3, lv: [-0.002, -0.008, -0.015, -0.012, -0.006, -0.002, 0] },
          { id: 'os_hanshin1995', y: 1995, m: 1, kind: 'local', scope: '本地', title: '阪神·淡路大地震', desc: '关西供应链与港口物流短期受创，灾后重建随后展开。', lv: [-0.018, -0.006, 0] },
          { id: 'jpfin1997', y: 1997, m: 11 },
          { id: 'dotcom2001', y: 2001, m: 4, scale: 0.8 },
          { id: 'gfc2008', y: 2008, m: 9, scale: 1.5 },
          { id: 'quake2011', y: 2011, m: 3, scale: 0.5 },
          { id: 'covid2020', y: 2020, m: 1, scale: 1.35 },
          { id: 'infl2022', y: 2022, m: 3 },
          { id: 'os_expo2025', y: 2025, m: 4, kind: 'boom', scope: '本地', title: '2025 年大阪·关西世博会', desc: '梦洲世博会带动入境旅游与关西服务业明显走强。', lv: [0.010, 0.005, 0] },
        ],
      },
    },
    cam: { cx: 61, cy: 70, zoom: 16 },
  });
})(window.CM);
