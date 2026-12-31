'use strict';
// 列车采购与运营（v2.5）：玩家按车型与编组购买整列列车，分配给线路的各个运营交路（支线单独、环线分两个方向），
// 每个时段（早高峰、平峰、晚高峰、夜间）投入的列车数决定发车频率。智能调度只调度已有列车，不够时低运力运行并提示购买；
// 手动模式由玩家设定每个时段投入几列。新线与延长按最低服务水平随线配车（计入建设费）；列车可调往其他线路，出售按残值回收。
// 车型按城市与年代开放：各城市有代表性的真实车型（参数为游戏化的近似值），另有各城市通用的虚构车型
(function (CM) {
  const U = CM.U, CFG = CM.CFG, h = U.h;
  const F = CM.Fleet = {};
  const PN = ['早高峰', '平峰', '晚高峰', '夜间'];
  F.PERIODS = PN;
  // ---------------- 车型 ----------------
  // cap：每节定员（人）；price：每节价格（万元，1990 年价格、按本城造价水平折算，购买时再乘当年造价指数）；
  // ops：车厢公里运营成本系数（同一年代常见的车型约 1.0，新车型更省）；life：设计寿命（年，超龄后运营成本 ×1.25）；max：最长编组；kmh：最高速度（只作说明）；
  // look：外观（年代式样、车身、色带、车顶、窗；'line' 表示用线路色）；maps：只在这些城市出售（空为通用车型）
  const LOOK = {
    wood: { era: 'early', body: '#5a2e24', band: 'line', roof: '#3a3634', win: '#f4d9a2' },
    green: { era: 'early', body: '#355e3b', band: '#9b2335', roof: '#2e3033', win: '#f4d9a2' },
    classicLine: { era: 'classic', body: 'line', band: '#efe6cc', roof: '#4d5257', win: '#fff3d6' },
    steel: { era: 'modern', body: '#c4ccd4', band: 'line', roof: '#9aa3ad', win: '#ffffff' },
    white: { era: 'modern', body: '#eef0ee', band: 'line', roof: '#b8c0c8', win: '#ffffff' },
    paint: { era: 'current', body: 'line', band: '#26303b', roof: 'line', win: '#ffffff' },
    whiteNew: { era: 'current', body: '#f2f4f6', band: 'line', roof: '#d5dbe2', win: '#ffffff' },
    future: { era: 'future', body: '#f1f4f7', band: 'line', roof: '#e3e8ee', win: '#d8f2ff' },
  };
  const M = function (o) { return Object.assign({ maps: null, max: 8, life: 30, kmh: 80 }, o, { look: Object.assign({}, LOOK[o.look] || LOOK.steel, o.lookX || {}) }); };
  const MODELS = F.MODELS = [
    M({ id: 'mi-budd', maps: ['mi'], name: '迈阿密地铁不锈钢列车（巴德）', short: '巴德车', from: 1983, to: 2017, cap: 260, price: 330, ops: 0.98, life: 35, max: 6, look: 'steel', lookX: { band: '#f37021' }, desc: '高架地铁开通时的不锈钢车厢，车身两侧是橙绿色带，两节一组编组' }),
    M({ id: 'mi-hitachi', maps: ['mi'], name: '迈阿密地铁新一代列车（日立）', short: '日立车', from: 2017, to: 9999, cap: 270, price: 420, ops: 0.86, max: 6, look: 'whiteNew', lookX: { band: '#00a651' }, desc: '2017 年起替换旧车的新一代列车，有空调和车厢内的动态线路图' }),
    M({ id: 'nj-a1', maps: ['nj'], name: '南京地铁 A 型（阿尔斯通·浦镇）', short: '一号线 A 型', from: 2005, to: 2014, cap: 310, price: 540, ops: 0.96, max: 6, look: 'white', lookX: { band: '#3a8dde' }, desc: '1 号线开通时的 A 型车，6 节编组，由阿尔斯通与南京浦镇合作生产' }),
    M({ id: 'nj-a2', maps: ['nj'], name: '南京地铁 A 型（国产化）', short: '国产 A 型', from: 2010, to: 9999, cap: 310, price: 420, ops: 0.89, look: 'whiteNew', desc: '南京浦镇生产的国产化 A 型车，2 号线、3 号线等主干线都在用' }),
    M({ id: 'nj-b', maps: ['nj'], name: '南京地铁郊区线 B 型快车', short: '郊区快车', from: 2014, to: 9999, cap: 240, price: 400, ops: 0.88, kmh: 100, max: 6, look: 'paint', desc: '机场线等郊区线路用的 B 型车，最高时速 100 km' }),
    // 悉尼：城铁双层列车与全自动地铁
    M({ id: 'sy-millennium', maps: ['sy'], name: '千禧双层列车', short: '千禧列车', from: 2002, to: 2011, cap: 280, price: 430, ops: 1.02, life: 35, max: 8, kmh: 100, look: 'steel', lookX: { band: '#e8b400' }, desc: '城铁在 2000 年代初订造的双层车，座位多，但上下车慢' }),
    M({ id: 'sy-waratah', maps: ['sy'], name: '沃拉塔双层列车', short: '沃拉塔', from: 2011, to: 9999, cap: 290, price: 460, ops: 0.95, life: 35, max: 8, kmh: 115, look: 'whiteNew', lookX: { band: '#f2a900' }, desc: '有空调的新一代双层车，城铁的主力车型' }),
    M({ id: 'sy-metropolis', maps: ['sy'], name: '悉尼地铁 Metropolis（阿尔斯通）', short: 'Metropolis', from: 2018, to: 9999, cap: 200, price: 420, ops: 0.8, life: 35, max: 8, kmh: 100, look: 'future', lookX: { band: '#168388' }, desc: '单层车厢、全自动运行，座位少、车门宽，上下车快' }),
    M({ id: 'ny-gibbs', maps: ['ny'], name: '吉布斯钢制车', short: '吉布斯车', from: 1900, to: 1916, cap: 150, price: 300, ops: 1.1, life: 35, max: 8, kmh: 50, look: 'wood', lookX: { body: '#6b3a2a' }, desc: '世界最早的全钢地铁车厢之一，1904 年起为纽约第一条地铁订造' }),
    M({ id: 'ny-hiv', maps: ['ny'], name: '高压控制车（Hi-V）', short: 'Hi-V', from: 1909, to: 1925, cap: 170, price: 330, ops: 1.05, life: 40, max: 8, kmh: 55, look: 'classicLine', lookX: { body: '#6b3a2a', band: '#e7dcc4' }, desc: '1910 年前后加装中门，上下车更快，一直用到 1950 年代末' }),
    M({ id: 'ny-bmt', maps: ['ny'], name: 'BMT 标准车', short: 'BMT 标准车', from: 1914, to: 1930, cap: 210, price: 380, ops: 1, life: 45, max: 8, kmh: 60, look: 'classicLine', lookX: { body: '#5a6b52', band: '#e7dcc4' }, desc: '车身宽大，每节 67 英尺，运量明显提高' }),
    M({ id: 'ny-r1', maps: ['ny'], name: 'R1 型车', short: 'R1', from: 1930, to: 1948, cap: 220, price: 420, ops: 0.98, life: 45, max: 8, kmh: 65, look: 'classicLine', lookX: { body: '#3f5a42', band: '#d8d2bd' }, desc: '市营独立地铁的第一代车辆' }),
    M({ id: 'ny-r10', maps: ['ny'], name: 'R10 型车', short: 'R10', from: 1948, to: 1964, cap: 230, price: 500, ops: 0.96, life: 40, max: 8, kmh: 70, look: 'steel', lookX: { band: '#4a6fa5' }, desc: '战后第一批新车，全焊接车身，配动力制动' }),
    M({ id: 'ny-r32', maps: ['ny'], name: 'R32 型“亮车”', short: 'R32', from: 1964, to: 1975, cap: 240, price: 600, ops: 0.97, life: 55, max: 8, kmh: 75, look: 'steel', lookX: { band: '#2b6cb0' }, desc: '不锈钢车身，在线路上跑了将近 60 年' }),
    M({ id: 'ny-r46', maps: ['ny'], name: 'R46 型车', short: 'R46', from: 1975, to: 1999, cap: 260, price: 750, ops: 0.95, life: 45, max: 8, kmh: 80, look: 'steel', lookX: { band: '#2b6cb0' }, desc: '75 英尺长的大型车厢，运量很大，但一度故障频发' }),
    M({ id: 'ny-r142', maps: ['ny'], name: 'R142 型车', short: 'R142', from: 1999, to: 2010, cap: 270, price: 900, ops: 0.9, life: 40, max: 8, kmh: 90, look: 'whiteNew', desc: '新一代不锈钢车，有电子报站和交流电机' }),
    M({ id: 'ny-r160', maps: ['ny'], name: 'R160 型车', short: 'R160', from: 2006, to: 2023, cap: 280, price: 950, ops: 0.87, life: 40, max: 8, kmh: 90, look: 'whiteNew', desc: '数量最多的现役车型之一，车内有动态线路图' }),
    M({ id: 'ny-r211', maps: ['ny'], name: 'R211 型车', short: 'R211', from: 2023, to: 9999, cap: 300, price: 1000, ops: 0.84, life: 40, max: 8, kmh: 100, look: 'future', desc: '车门更宽，部分列车是贯通客室' }),
    M({ id: 'sg-c151', maps: ['sg'], name: '新加坡地铁 C151（川崎重工）', short: 'C151', from: 1986, to: 2000, cap: 310, price: 520, ops: 1, life: 35, max: 6, look: 'steel', lookX: { band: '#d42e12' }, desc: '首期工程的不锈钢 6 节编组列车' }),
    M({ id: 'sg-c651', maps: ['sg'], name: '新加坡地铁 C651（西门子）', short: 'C651', from: 1994, to: 2002, cap: 310, price: 520, ops: 0.97, max: 6, look: 'white', desc: '1990 年代增购的 6 节编组列车' }),
    M({ id: 'sg-c751a', maps: ['sg'], name: '东北线 C751A（阿尔斯通）', short: 'C751A', from: 2002, to: 2012, cap: 310, price: 500, ops: 0.92, max: 6, look: 'whiteNew', desc: '东北线的全自动列车' }),
    M({ id: 'sg-c830', maps: ['sg'], name: '环线 C830（阿尔斯通）', short: 'C830', from: 2008, to: 2018, cap: 290, price: 470, ops: 0.9, max: 4, look: 'whiteNew', desc: '环线的中运量全自动列车' }),
    M({ id: 'sg-c151a', maps: ['sg'], name: '新加坡地铁 C151A（川崎重工·四方）', short: 'C151A', from: 2010, to: 2020, cap: 310, price: 470, ops: 0.88, max: 6, look: 'whiteNew', desc: '南北线和东西线增购的列车' }),
    M({ id: 'sg-r151', maps: ['sg'], name: '新加坡地铁 R151（庞巴迪）', short: 'R151', from: 2018, to: 9999, cap: 310, price: 460, ops: 0.84, max: 6, look: 'future', desc: '替换首批车辆的新一代列车' }),
    M({ id: 'sg-t251', maps: ['sg'], name: '汤申—东海岸线 T251（川崎重工·四方）', short: 'T251', from: 2019, to: 9999, cap: 300, price: 460, ops: 0.84, max: 4, look: 'future', desc: '汤申—东海岸线的 4 节全自动列车' }),
    // 通用车型（虚构）：各城市都能买，按年代更替
    M({ id: 'gen-early', name: '早期木质电动车', short: '木质车', from: 1900, to: 1938, cap: 170, price: 110, ops: 1.05, life: 35, max: 6, kmh: 50, look: 'wood', desc: '木质车身、通风顶，车厢小、运营费用高' }),
    M({ id: 'gen-classic', name: '战后钢制通勤车', short: '钢制车', from: 1936, to: 1974, cap: 220, price: 170, ops: 1.03, life: 32, max: 6, kmh: 70, look: 'classicLine', desc: '全钢车身、整车涂装' }),
    M({ id: 'gen-steel', name: '不锈钢 B 型车', short: 'B 型车', from: 1968, to: 2015, cap: 250, price: 300, ops: 1, kmh: 80, look: 'steel', desc: '车宽 2.8 m 的标准地铁车' }),
    M({ id: 'gen-a', name: '大运量 A 型车', short: 'A 型车', from: 1985, to: 9999, cap: 310, price: 420, ops: 0.96, kmh: 80, look: 'white', desc: '车宽 3 m、每节 5 对车门的大运量车' }),
    M({ id: 'gen-eco', name: '节能变频车', short: '节能车', from: 2008, to: 9999, cap: 300, price: 460, ops: 0.85, kmh: 100, look: 'paint', desc: '永磁电机与再生制动，运营费用低' }),
    // 市域快线（v4.1 玩家建议：各城都能修 160 km/h 的市域线）：只在线路运行速度高于 120 km/h 时推荐
    M({ id: 'gen-rapid140', name: '市域快线列车（140 km/h）', short: '市域 140', from: 2005, to: 9999, cap: 260, price: 470, ops: 0.95, max: 8, kmh: 140, fastStock: true, look: 'future', desc: '站距大的市域快线用，最高 140 km/h' }),
    M({ id: 'gen-rapid160', name: '市域 D 型车（160 km/h）', short: '市域 160', from: 2016, to: 9999, cap: 250, price: 500, ops: 0.92, max: 8, kmh: 160, fastStock: true, look: 'future', desc: '市域快线用的 D 型车，最高 160 km/h；站距大、弯道缓的区段才开得出速度' }),
    M({ id: 'gen-auto', name: '全自动无人驾驶车', short: '无人驾驶车', from: 2025, to: 9999, cap: 320, price: 540, ops: 0.75, kmh: 120, look: 'future', desc: '无人驾驶、贯通客室，运营费用最低' }),
    // 广州
    M({ id: 'gz-a1', maps: ['gz', 'gf'], name: '广州地铁 A1 型（西门子）', short: 'A1 型', from: 1995, to: 2004, cap: 310, price: 560, ops: 0.97, max: 6, look: 'white', desc: '1 号线引进车，白色车身配线路色带' }),
    M({ id: 'gz-l4', maps: ['gz', 'gf'], name: '广州地铁直线电机 L4 型', short: 'L4 型', from: 2005, to: 2016, cap: 240, price: 420, ops: 0.93, max: 6, kmh: 90, look: 'paint', desc: '4、5 号线直线电机车，爬坡与过弯能力强' }),
    M({ id: 'gz-a8', maps: ['gz', 'gf'], name: '广州地铁 A 型（国产 8 节）', short: '国产 A 型', from: 2010, to: 9999, cap: 310, price: 400, ops: 0.88, look: 'whiteNew', desc: '国产化 A 型车，可编 8 节' }),
    M({ id: 'fs-gf-b', maps: ['gz'], name: '广佛线 B 型车', short: '广佛 B 型', from: 2010, to: 9999, cap: 250, price: 360, ops: 0.9, max: 6, look: 'whiteNew', lookX: { band: '#b5bd00' }, desc: '广佛线开通时的 4 节 B 型车，车身是黄绿色带，跨城运营' }),
    M({ id: 'fs-a3', maps: ['gz'], name: '佛山地铁 A 型（3 号线）', short: '3 号线 A 型', from: 2021, to: 9999, cap: 310, price: 410, ops: 0.86, look: 'whiteNew', lookX: { band: '#0f7ac6' }, desc: '贯穿禅城、新城与顺德的 3 号线使用的 6 节 A 型车' }),
    // 杭州
    M({ id: 'hz-b1', maps: ['hz'], name: '杭州地铁 B 型（1 号线）', short: '1 号线 B 型', from: 2010, to: 9999, cap: 250, price: 380, ops: 0.92, max: 6, look: 'whiteNew', desc: '杭州首批地铁车' }),
    M({ id: 'hz-a', maps: ['hz'], name: '杭州地铁 A 型', short: '杭州 A 型', from: 2017, to: 9999, cap: 310, price: 420, ops: 0.86, look: 'paint', desc: '后期线路的大运量车' }),
    // 武汉
    M({ id: 'wh-b1', maps: ['wh'], name: '武汉轨道交通 1 号线 B 型', short: '1 号线 B 型', from: 2003, to: 2014, cap: 250, price: 360, ops: 0.98, max: 6, look: 'steel', desc: '高架轻轨线的首批车辆' }),
    M({ id: 'wh-a', maps: ['wh'], name: '武汉地铁 A 型', short: '武汉 A 型', from: 2012, to: 9999, cap: 310, price: 410, ops: 0.88, look: 'whiteNew', desc: '大运量线路车型' }),
    // 深圳
    M({ id: 'sz-a1', maps: ['sz'], name: '深圳地铁 A 型（一期引进）', short: '一期 A 型', from: 2004, to: 2014, cap: 310, price: 540, ops: 0.97, max: 6, look: 'white', desc: '一期工程引进的 A 型车，6 节编组' }),
    M({ id: 'sz-a8', maps: ['sz'], name: '深圳地铁 11 号线 A 型（8 节）', short: '11 号线 A 型', from: 2016, to: 9999, cap: 310, price: 450, ops: 0.86, kmh: 120, look: 'whiteNew', desc: '机场快线用的 8 节编组快车，时速 120 km' }),
    // 网页版五城的轻轨、有轨电车，以及天津的地铁与市域快轨。
    M({ id: 'hk-lrv1', maps: ['hk'], sys: 'lrt', name: '香港轻铁一期车（康明）', short: '一期轻铁车', from: 1984, to: 1997, cap: 200, price: 300, ops: 1, life: 30, max: 2, kmh: 70, look: 'white', lookX: { band: '#d3a809' }, desc: '1988 年轻铁通车时的单节铰接车，白色车身配黄色腰带，可以两节连挂' }),
    M({ id: 'hk-lrv2', maps: ['hk'], sys: 'lrt', name: '香港轻铁二期车（川崎重工）', short: '二期轻铁车', from: 1992, to: 9999, cap: 200, price: 320, ops: 0.95, max: 2, kmh: 70, look: 'steel', lookX: { band: '#d3a809' }, desc: '1990 年代增购的轻铁车，用在天水围支线' }),
    M({ id: 'hk-lrv-new', maps: ['hk'], sys: 'lrt', name: '香港轻铁新一代车（中车）', short: '新轻铁车', from: 2021, to: 9999, cap: 210, price: 340, ops: 0.86, max: 2, kmh: 70, look: 'whiteNew', lookX: { band: '#d3a809' }, desc: '替换一期车的新一代轻铁车，空调与乘客信息更好' }),
    M({ id: 'sy-variotram', maps: ['sy'], sys: 'lrt', name: 'Variotram 轻轨车（阿德特兰兹）', short: 'Variotram', from: 1997, to: 2015, cap: 200, price: 300, ops: 1, life: 30, max: 2, kmh: 70, look: 'white', lookX: { band: '#e4002b' }, desc: '1997 年轻轨通车时的低地板铰接车' }),
    M({ id: 'sy-urbos', maps: ['sy'], sys: 'lrt', name: 'Urbos 3 轻轨车（CAF）', short: 'Urbos 3', from: 2014, to: 9999, cap: 220, price: 330, ops: 0.9, max: 2, kmh: 70, look: 'whiteNew', lookX: { band: '#e4002b' }, desc: '内西轻轨换上的新车，后来也用在帕拉马塔' }),
    M({ id: 'sy-citadis', maps: ['sy'], sys: 'lrt', name: 'Citadis X05 轻轨车（阿尔斯通）', short: 'Citadis X05', from: 2019, to: 9999, cap: 225, price: 340, ops: 0.86, max: 2, kmh: 70, look: 'future', lookX: { band: '#e4002b' }, desc: '乔治街轻轨的车，两列连挂约 450 人，市中心一段用地面供电' }),
    M({ id: 'sg-cx100', maps: ['sg'], sys: 'lrt', name: '轻轨 C801（庞巴迪 CX-100）', short: 'C801', from: 1995, to: 9999, cap: 105, price: 250, ops: 0.95, life: 30, max: 2, kmh: 60, look: 'white', lookX: { band: '#748477' }, desc: '武吉班让轻轨的全自动胶轮车，车身小、转弯半径小' }),
    M({ id: 'sg-crystal', maps: ['sg'], sys: 'lrt', name: '轻轨 C810（三菱 Crystal Mover）', short: 'C810', from: 2003, to: 9999, cap: 105, price: 260, ops: 0.9, max: 2, kmh: 70, look: 'whiteNew', lookX: { band: '#748477' }, desc: '盛港、榜鹅轻轨的全自动胶轮车，2016 年起两节连挂' }),
    M({ id: 'pa-tfs', maps: ['pa'], sys: 'tram', name: 'TFS 标准有轨电车（阿尔斯通）', short: 'TFS', from: 1990, to: 2012, cap: 180, price: 280, ops: 1, life: 30, max: 2, kmh: 70, look: 'white', lookX: { band: '#5bb5e0' }, desc: '法国标准有轨电车，T1 通车时的车，中间段为低地板' }),
    M({ id: 'pa-citadis302', maps: ['pa'], sys: 'tram', name: 'Citadis 302 有轨电车（阿尔斯通）', short: 'Citadis 302', from: 2003, to: 9999, cap: 200, price: 300, ops: 0.92, max: 2, kmh: 70, look: 'steel', lookX: { band: '#5bb5e0' }, desc: '全低地板的五模块电车，用在 T2 等郊区线' }),
    M({ id: 'pa-citadis402', maps: ['pa'], sys: 'tram', name: 'Citadis 402 有轨电车（阿尔斯通）', short: 'Citadis 402', from: 2006, to: 9999, cap: 300, price: 380, ops: 0.88, max: 2, kmh: 70, look: 'whiteNew', lookX: { band: '#5bb5e0' }, desc: '元帅大道 T3 的长编组电车，约 43 m、300 人' }),
    M({ id: 'tj-dk', maps: ['tj'], name: '天津地铁早期电动车（长春客车厂）', short: '早期车', from: 1980, to: 2001, cap: 220, price: 200, ops: 1.02, life: 30, max: 4, kmh: 80, look: 'classicLine', desc: '1984 年旧地铁全线通车时的国产电动车，4 节编组' }),
    M({ id: 'tj-b', maps: ['tj'], name: '天津地铁 B 型车（1 号线）', short: '天津 B 型', from: 2005, to: 9999, cap: 250, price: 360, ops: 0.92, max: 6, look: 'whiteNew', desc: '2006 年 1 号线通车时的 B 型车，6 节编组' }),
    M({ id: 'tj-rapid100', maps: ['tj'], sys: 'rapid', name: '津滨快线 B 型车（长春客车厂）', short: '津滨快车', from: 2000, to: 2018, cap: 230, price: 380, ops: 1, life: 30, max: 6, kmh: 100, look: 'steel', lookX: { band: '#0f6eb6' }, desc: '津滨轻轨（今 9 号线）一类快线用的 B 型车，最高 100 km/h' }),
    M({ id: 'tj-rapid120', maps: ['tj'], sys: 'rapid', name: '市域快线 B 型车（120 km/h）', short: '市域 120', from: 2010, to: 9999, cap: 230, price: 420, ops: 0.95, max: 8, kmh: 120, look: 'whiteNew', lookX: { band: '#0f6eb6' }, desc: '市域线路用的快速 B 型车，最高 120 km/h' }),
    M({ id: 'tj-rapid160', maps: ['tj'], sys: 'rapid', name: '市域 D 型车（160 km/h）', short: '市域 D 型', from: 2019, to: 9999, cap: 230, price: 480, ops: 0.9, max: 8, kmh: 160, look: 'future', lookX: { band: '#0f6eb6' }, desc: '为京津冀市域快线研制的 D 型车，最高 160 km/h，站距大的线路才开得出速度' }),
    M({ id: 'ld-dlr-p86', maps: ['ld'], sys: 'lrt', name: '码头区轻轨 P86 型（约克）', short: 'P86', from: 1984, to: 1995, cap: 170, price: 240, ops: 1, life: 25, max: 3, kmh: 80, look: 'paint', lookX: { body: '#e21836', band: '#1d1d1b' }, desc: '1987 年通车时的第一批无人驾驶轻轨车，红色车身，单节运行' }),
    M({ id: 'ld-dlr-b90', maps: ['ld'], sys: 'lrt', name: '码头区轻轨 B90 型（BN）', short: 'B90', from: 1991, to: 9999, cap: 180, price: 260, ops: 0.9, max: 3, kmh: 80, look: 'paint', lookX: { body: '#e21836', band: '#1d1d1b' }, desc: '延伸到银行与贝克顿时增购的车，2011 年起三节连挂' }),
    M({ id: 'ld-dlr-b07', maps: ['ld'], sys: 'lrt', name: '码头区轻轨 B2007 型（庞巴迪）', short: 'B2007', from: 2007, to: 9999, cap: 190, price: 280, ops: 0.85, max: 3, kmh: 80, look: 'whiteNew', lookX: { band: '#00a4a7' }, desc: '为奥运与三节编组增购的新车' }),
    // 香港
    M({ id: 'hk-eal-mlr', maps: ['hk'], fastStock: true, name: '九广铁路东铁电动车组（都城嘉慕）', short: '东铁电动车组', from: 1982, to: 2022, cap: 290, price: 520, ops: 1, life: 40, kmh: 120, look: 'classicLine', lookX: { body: '#e8d4a9', band: '#bc7627' }, desc: '1982 年起用于九广铁路电气化的交流电动车组' }),
    M({ id: 'hk-eal-r', maps: ['hk'], fastStock: true, name: '港铁东铁 R-Train（现代 Rotem）', short: '东铁 R-Train', from: 2021, to: 9999, cap: 315, price: 490, ops: 0.87, kmh: 120, look: 'whiteNew', lookX: { band: '#62a7cd' }, desc: '2021 年起在东铁投入运营的新一代通勤列车' }),
    M({ id: 'hk-m', maps: ['hk'], name: '港铁 M-Train（都城嘉慕）', short: 'M-Train', from: 1977, to: 1995, cap: 330, price: 520, ops: 1, life: 40, look: 'steel', lookX: { band: '#c8102e' }, desc: '修正早期系统的不锈钢车，红色色带' }),
    M({ id: 'hk-k', maps: ['hk'], name: '港铁 K-Stock（现代 Rotem）', short: 'K-Stock', from: 2001, to: 2012, cap: 330, price: 560, ops: 0.93, look: 'whiteNew', desc: '将军澳线与东涌线的新车' }),
    M({ id: 'hk-q', maps: ['hk'], name: '港铁 Q-Train（中车长客）', short: 'Q-Train', from: 2020, to: 9999, cap: 330, price: 520, ops: 0.84, look: 'paint', desc: '更新换代的新列车' }),
    // 台北
    M({ id: 'tp-c301', maps: ['tp'], name: '台北捷运 C301 型（川崎重工）', short: 'C301', from: 1994, to: 2004, cap: 290, price: 560, ops: 0.98, max: 6, look: 'steel', lookX: { band: '#1a5aa6' }, desc: '高运量系统首批车辆' }),
    M({ id: 'tp-c371', maps: ['tp'], name: '台北捷运 C371 型', short: 'C371', from: 2004, to: 2013, cap: 290, price: 520, ops: 0.92, max: 6, look: 'whiteNew', desc: '新庄线、芦洲线等的车辆' }),
    M({ id: 'tp-c381', maps: ['tp'], name: '台北捷运 C381 型', short: 'C381', from: 2012, to: 9999, cap: 290, price: 500, ops: 0.86, max: 6, look: 'paint', desc: '信义线、松山线的新车' }),
    // 巴黎
    M({ id: 'pa-m1', maps: ['pa'], name: '巴黎地铁 M1 木质车', short: 'M1', from: 1900, to: 1910, cap: 160, price: 100, ops: 1.05, life: 30, max: 6, kmh: 40, look: 'wood', desc: '1900 年开通时的木质车厢' }),
    M({ id: 'pa-st', maps: ['pa'], name: '巴黎地铁 Sprague-Thomson', short: 'Sprague', from: 1908, to: 1937, cap: 180, price: 120, ops: 1, life: 50, max: 6, kmh: 70, look: 'green', desc: '全钢车身，墨绿涂装，服役半个多世纪' }),
    M({ id: 'pa-mp59', maps: ['pa'], name: '巴黎地铁 MP 59（胶轮）', short: 'MP 59', from: 1956, to: 1966, cap: 210, price: 220, ops: 0.98, max: 6, look: 'classicLine', lookX: { body: '#2c5aa0', band: '#e9e5d6' }, desc: '胶轮车，加速快、噪声小' }),
    M({ id: 'pa-mf67', maps: ['pa'], name: '巴黎地铁 MF 67', short: 'MF 67', from: 1967, to: 1978, cap: 220, price: 220, ops: 0.97, max: 6, look: 'classicLine', lookX: { body: '#3c6fb4', band: '#f0eee6' }, desc: '钢轮车的大规模更新' }),
    M({ id: 'pa-mf77', maps: ['pa'], name: '巴黎地铁 MF 77', short: 'MF 77', from: 1978, to: 1990, cap: 230, price: 260, ops: 0.95, max: 6, look: 'white', desc: '白色车身，7、8、13 号线' }),
    M({ id: 'pa-mp89', maps: ['pa'], name: '巴黎地铁 MP 89（胶轮）', short: 'MP 89', from: 1995, to: 2007, cap: 230, price: 320, ops: 0.9, max: 6, look: 'whiteNew', desc: '贯通客室的胶轮车，14 号线无人驾驶' }),
    M({ id: 'pa-mf01', maps: ['pa'], name: '巴黎地铁 MF 01', short: 'MF 01', from: 2008, to: 2018, cap: 240, price: 340, ops: 0.86, max: 6, look: 'whiteNew', desc: '钢轮线路的新一代车' }),
    M({ id: 'pa-mp14', maps: ['pa'], name: '巴黎地铁 MP 14', short: 'MP 14', from: 2019, to: 9999, cap: 240, price: 380, ops: 0.78, max: 8, look: 'future', desc: '全自动运行的胶轮车' }),
    // 伦敦
    M({ id: 'ld-steam', maps: ['ld'], name: '大都会铁路蒸汽列车', short: '蒸汽列车', from: 1860, to: 1906, cap: 150, price: 90, ops: 1.25, life: 20, max: 6, kmh: 40, look: 'wood', lookX: { body: '#6b3a2a' }, desc: '煤烟弥漫的隧道里跑的木质车厢，1905 年起被电气列车取代' }),
    M({ id: 'ld-padded', maps: ['ld'], name: '深层地铁“软包车厢”', short: '软包车厢', from: 1890, to: 1910, cap: 110, price: 80, ops: 1.1, life: 25, max: 4, kmh: 40, look: 'wood', desc: '世界第一批深层地铁电动车，窗户极小，乘客戏称为软包病房' }),
    M({ id: 'ld-gate', maps: ['ld'], name: '门式车厢（1906 型）', short: '门式车厢', from: 1906, to: 1924, cap: 150, price: 100, ops: 1.05, life: 30, max: 6, kmh: 50, look: 'wood', lookX: { body: '#7a2e2a' }, desc: '车厢两端的铁栅门由专人开关，每站要花很长时间' }),
    M({ id: 'ld-std', maps: ['ld'], name: '标准型车（1923 型）', short: '标准型', from: 1923, to: 1938, cap: 170, price: 120, ops: 1, life: 35, max: 7, kmh: 60, look: 'classicLine', lookX: { body: '#a11e22', band: '#e7dcc4' }, desc: '气动车门的深红色车厢，服役到 1960 年代' }),
    M({ id: 'ld-38', maps: ['ld'], name: '1938 型车', short: '1938 型', from: 1938, to: 1959, cap: 190, price: 150, ops: 0.98, life: 40, max: 7, kmh: 70, look: 'classicLine', lookX: { body: '#a11e22', band: '#e7dcc4' }, desc: '流线型车头，电机藏在地板下，被视为深层地铁的经典' }),
    M({ id: 'ld-59', maps: ['ld'], name: '1959 / 1967 型铝合金车', short: '铝合金车', from: 1959, to: 1983, cap: 200, price: 230, ops: 0.96, life: 40, max: 8, kmh: 70, look: 'steel', lookX: { band: '#c8102e' }, desc: '银色车身；1967 型用于维多利亚线，是世界最早的自动驾驶地铁之一' }),
    M({ id: 'ld-s60', maps: ['ld'], name: '大都会线 A60 型', short: 'A60', from: 1960, to: 1990, cap: 240, price: 260, ops: 0.96, life: 50, max: 8, kmh: 80, look: 'steel', desc: '地下浅埋线路用的大断面车，车内可以站很多人' }),
    M({ id: 'ld-92', maps: ['ld'], name: '1992 / 1996 型车', short: '1996 型', from: 1992, to: 2008, cap: 220, price: 340, ops: 0.9, life: 35, max: 8, kmh: 90, look: 'whiteNew', lookX: { band: '#c8102e' }, desc: '红白蓝涂装，朱比利线延伸段用的是自动驾驶版本' }),
    M({ id: 'ld-dlr', maps: ['ld'], name: '码头区轻轨 B 型', short: '轻轨 B 型', from: 1991, to: 9999, cap: 180, price: 260, ops: 0.82, life: 30, max: 4, kmh: 80, look: 'paint', desc: '无人驾驶的小型轻轨车，便宜，但运力有限' }),
    M({ id: 'ld-s', maps: ['ld'], name: 'S 型车（S Stock）', short: 'S 型车', from: 2009, to: 9999, cap: 270, price: 420, ops: 0.84, life: 35, max: 8, kmh: 100, look: 'whiteNew', lookX: { band: '#c8102e' }, desc: '贯通客室、空调，用于大都会线、区域线与内环线' }),
    M({ id: 'ld-345', maps: ['ld'], name: '伊丽莎白线 345 型', short: '345 型', from: 2017, to: 9999, cap: 340, price: 520, ops: 0.84, life: 35, max: 8, kmh: 140, look: 'paint', lookX: { band: '#6950a1' }, desc: '200 米长的大容量列车，时速 140 公里' }),
    // 上海
    M({ id: 'sh-ac01', maps: ['sh'], name: '上海地铁 AC01 型（德国制造）', short: 'AC01', from: 1993, to: 1999, cap: 310, price: 600, ops: 0.98, look: 'white', lookX: { band: '#d52b1e' }, desc: '1 号线首批引进车' }),
    M({ id: 'sh-a', maps: ['sh'], name: '上海地铁 A 型（国产化）', short: '上海 A 型', from: 2003, to: 9999, cap: 310, price: 420, ops: 0.9, look: 'whiteNew', desc: '国产化后的大运量车' }),
    M({ id: 'sh-16', maps: ['sh'], name: '上海地铁 16 号线快车型', short: '16 号线快车', from: 2013, to: 9999, cap: 300, price: 480, ops: 0.9, kmh: 120, look: 'paint', desc: '最高 120 km/h 的郊区快线车' }),
    // 北京
    M({ id: 'bj-dk', maps: ['bj'], name: '北京地铁 DK 系列（长春客车厂）', short: 'DK 系列', from: 1969, to: 2000, cap: 240, price: 200, ops: 1, max: 6, look: 'classicLine', desc: '1 号线、环线的早期国产车' }),
    M({ id: 'bj-sfm04', maps: ['bj'], name: '北京地铁 SFM04 型', short: 'SFM04', from: 2002, to: 2008, cap: 250, price: 340, ops: 0.96, max: 6, look: 'steel', desc: '13 号线、八通线的不锈钢车' }),
    M({ id: 'bj-b', maps: ['bj'], name: '北京地铁 B 型（4 号线等）', short: '北京 B 型', from: 2008, to: 9999, cap: 250, price: 360, ops: 0.9, look: 'whiteNew', desc: '奥运前后新线的车型' }),
    M({ id: 'bj-a', maps: ['bj'], name: '北京地铁 A 型（6 号线、14 号线）', short: '北京 A 型', from: 2012, to: 9999, cap: 310, price: 420, ops: 0.88, look: 'paint', desc: '大运量干线车' }),
    // 东京
    M({ id: 'tk-1000', maps: ['tk'], name: '东京地下铁道 1000 形', short: '1000 形', from: 1927, to: 1938, cap: 170, price: 120, ops: 1, life: 40, max: 6, kmh: 50, look: 'classicLine', lookX: { era: 'early', body: '#f2b100', band: '#3a3634' }, desc: '银座线开通时的黄色车' }),
    M({ id: 'tk-300', maps: ['tk'], name: '营团 300 形（丸之内线）', short: '300 形', from: 1953, to: 1962, cap: 210, price: 200, ops: 1, max: 6, look: 'classicLine', lookX: { body: '#d13a33', band: '#f2f0e6' }, desc: '红色车身配白带' }),
    M({ id: 'tk-2000', maps: ['tk'], name: '营团 2000 形（银座线）', short: '2000 形', from: 1958, to: 1968, cap: 200, price: 190, ops: 1, max: 6, look: 'classicLine', lookX: { body: '#f5b301', band: '#5a4a2c' }, desc: '银座线的黄色车' }),
    M({ id: 'tk-5000', maps: ['tk'], name: '营团 5000 系（不锈钢）', short: '5000 系', from: 1964, to: 1981, cap: 250, price: 260, ops: 0.97, look: 'steel', desc: '东西线等的不锈钢车' }),
    M({ id: 'tk-01', maps: ['tk'], name: '营团 01 系', short: '01 系', from: 1983, to: 1997, cap: 220, price: 300, ops: 0.94, max: 6, look: 'steel', desc: '银座线的新一代车' }),
    M({ id: 'tk-05', maps: ['tk'], name: '营团 05 系', short: '05 系', from: 1988, to: 2004, cap: 250, price: 320, ops: 0.92, look: 'steel', desc: '东西线的铝合金车' }),
    M({ id: 'tk-10000', maps: ['tk'], name: '东京地铁 10000 系', short: '10000 系', from: 2006, to: 2016, cap: 250, price: 380, ops: 0.88, look: 'whiteNew', desc: '有乐町线、副都心线' }),
    M({ id: 'tk-n1000', maps: ['tk'], name: '东京地铁 1000 系（复古涂装）', short: '新 1000 系', from: 2012, to: 2017, cap: 220, price: 360, ops: 0.86, max: 6, look: 'paint', lookX: { body: '#f2b100', band: '#3a3634' }, desc: '银座线的复古黄色新车' }),
    M({ id: 'tk-13000', maps: ['tk'], name: '东京地铁 13000 系', short: '13000 系', from: 2016, to: 9999, cap: 250, price: 400, ops: 0.84, look: 'paint', desc: '日比谷线的新车' }),
    // 成都：1、2 号线 B 型车，随后开放 A 型车、机场快车与全自动列车。
    M({ id: 'se-1000', maps: ['se'], name: '首尔地铁 1000 型电动车', short: '1000 型', from: 1972, to: 1998, cap: 300, price: 480, ops: 1.03, life: 30, max: 10, look: 'paint', lookX: { body: '#b8352e', band: '#efe0c0', roof: '#8a8f94' }, desc: '1 号线通车时从日本引进的宽车体钢制电动车，红色车身配奶油色带，和国铁的直通线共用' }),
    M({ id: 'se-2000', maps: ['se'], name: '首尔地铁 2000 型不锈钢电动车', short: '2000 型', from: 1980, to: 2010, cap: 310, price: 470, ops: 1, life: 35, max: 10, look: 'steel', lookX: { band: '#00a84d' }, desc: '2 号线开通时国产的不锈钢车，车身两侧一道线路色带' }),
    M({ id: 'se-vvvf', maps: ['se'], name: '首尔地铁变频调速电动车', short: '变频车', from: 1993, to: 9999, cap: 310, price: 500, ops: 0.92, max: 10, look: 'white', lookX: { band: '#996cac' }, desc: '第二期地铁（5–8 号线）使用的变频调速不锈钢车，更省电' }),
    M({ id: 'se-auto', maps: ['se'], name: '无人驾驶电动车（新盆唐线）', short: '无人驾驶', from: 2010, to: 9999, cap: 300, price: 520, ops: 0.86, max: 6, look: 'future', lookX: { band: '#d4003b' }, desc: '2011 年新盆唐线开通时使用的无人驾驶列车，车头是整面玻璃' }),
    M({ id: 'su-b5', maps: ['su'], name: '苏州地铁 B 型车（1 号线，5 节）', short: '苏州 B 型 5 节', from: 2011, to: 9999, cap: 250, price: 360, ops: 0.92, max: 5, look: 'whiteNew', lookX: { band: '#84c341' }, desc: '2012 年 1 号线通车时的 B 型车，5 节编组，车体饰有苏州园林的花窗图案（车型数据为近似）' }),
    M({ id: 'su-b6', maps: ['su'], name: '苏州地铁 6 节 B 型车（3、4 号线）', short: '苏州 B 型 6 节', from: 2016, to: 9999, cap: 250, price: 380, ops: 0.9, max: 6, look: 'paint', lookX: { band: '#f39800' }, desc: '4 号线、3 号线以后的 6 节 B 型车，运量比 1 号线的 5 节车大（车型数据为近似）' }),
    M({ id: 'qd-b', maps: ['qd'], name: '青岛地铁 B 型车（2、3 号线）', short: '青岛 B 型', from: 2014, to: 9999, cap: 250, price: 360, ops: 0.92, max: 6, look: 'whiteNew', lookX: { band: '#0098d8' }, desc: '2015 年 3 号线通车时的 6 节 B 型车，2 号线也用同类车型' }),
    M({ id: 'qd-fast', maps: ['qd'], name: '120 km/h 快线列车（11、13 号线）', short: '青岛快线', from: 2017, to: 9999, cap: 250, price: 420, ops: 0.95, max: 4, kmh: 120, look: 'paint', lookX: { band: '#7ac143' }, desc: '通往鳌山卫和西海岸南部的 11、13 号线用的 4 节 B 型车，站距大、速度快' }),
    M({ id: 'qd-8', maps: ['qd'], name: '8 号线跨海快车', short: '8 号线快车', from: 2019, to: 9999, cap: 260, price: 480, ops: 0.9, max: 6, kmh: 120, look: 'future', lookX: { band: '#e5007f' }, desc: '2020 年从海底穿过胶州湾北部、通往胶东机场的 8 号线用的 6 节 B 型车（车型数据为近似）' }),
    M({ id: 'cd-b', maps: ['cd'], name: '成都地铁 B 型车（1、2 号线）', short: '成都 B 型', from: 2008, to: 9999, cap: 250, price: 360, ops: 0.92, max: 6, look: 'whiteNew', lookX: { band: '#2a66c2' }, desc: '2010 年 1 号线通车时的 6 节 B 型车，2 号线也用同一车型' }),
    M({ id: 'cd-a', maps: ['cd'], name: '成都地铁 A 型车', short: '成都 A 型', from: 2014, to: 9999, cap: 310, price: 400, ops: 0.88, max: 8, look: 'whiteNew', lookX: { band: '#e4007f' }, desc: '3、4、7 号线以后的大运量 A 型车，7 号线环线为 8 节编组' }),
    M({ id: 'cd-a18', maps: ['cd'], name: '18 号线 A 型快车', short: '18 号线快车', from: 2019, to: 9999, cap: 300, price: 480, ops: 0.9, max: 8, kmh: 120, look: 'paint', lookX: { band: '#00578a' }, desc: '通往天府新区与天府国际机场的 18 号线用的 8 节 A 型车，站距大、速度快' }),
    M({ id: 'cd-auto', maps: ['cd'], name: '全自动运行列车（9 号线）', short: '9 号线无人驾驶', from: 2019, to: 9999, cap: 310, price: 520, ops: 0.8, max: 8, look: 'future', lookX: { band: '#e0b74b' }, desc: '2020 年 9 号线通车时成都第一批全自动运行的 8 节 A 型车' }),
    // 重庆（v3.8，地铁与跨座式单轨）：地铁从 1 号线的 B 型车到 As 型车；跨座式单轨（sys 'mono'，2000 年起可建）有 2 号线引进日立技术的单轨车与 3 号线的国产化单轨车
    M({ id: 'cq-b', maps: ['cq'], name: '重庆地铁 B 型车（1 号线）', short: '重庆 B 型', from: 2010, to: 9999, cap: 250, price: 360, ops: 0.92, max: 6, look: 'whiteNew', lookX: { band: '#e4002b' }, desc: '2011 年 1 号线通车时的 6 节 B 型车，6 号线早期也用 B 型车' }),
    M({ id: 'cq-as', maps: ['cq'], name: '重庆地铁 As 型车', short: '重庆 As 型', from: 2016, to: 9999, cap: 290, price: 420, ops: 0.88, max: 8, kmh: 100, look: 'whiteNew', lookX: { band: '#7a4b9c' }, desc: '5、10 号线以后的 As 型车，车宽 3 m、车身比 A 型短，8 节编组，最高 100 km/h，适合坡大弯多的山城线路' }),
    M({ id: 'cq-mono2', maps: ['cq'], sys: 'mono', name: '跨座式单轨车（2 号线，日立技术）', short: '2 号线单轨', from: 2000, to: 2018, cap: 150, price: 300, ops: 0.95, life: 30, max: 6, kmh: 75, look: 'paint', lookX: { body: '#e9eef0', band: '#00a651' }, desc: '2005 年 2 号线通车时的跨座式单轨车，长春客车厂引进日立技术制造，橡胶轮跨在轨道梁上行驶，爬坡和过弯能力强、噪声小；起初 4 节编组，后来加长到 6 节' }),
    M({ id: 'cq-mono3', maps: ['cq'], sys: 'mono', name: '跨座式单轨车（3 号线，国产化）', short: '3 号线单轨', from: 2010, to: 9999, cap: 155, price: 320, ops: 0.9, max: 8, kmh: 75, look: 'whiteNew', lookX: { band: '#0072bc' }, desc: '2011 年 3 号线通车时的国产化单轨车，后来改为 8 节编组；3 号线是世界上运营里程最长的跨座式单轨线路之一' }),
    // 兰州（社区扩展）：防风沙 6 节 A 型干线车与中川快线车
    M({ id: 'lz-a1', maps: ['lz'], name: '兰州地铁 A 型防风沙列车（1 号线）', short: '兰州 1 号线 A 型', from: 2017, to: 9999, cap: 310, price: 410, ops: 0.89, max: 6, look: 'whiteNew', lookX: { band: '#0072ce' }, desc: '中车长客针对西北风沙气候研制的 6 节 A 型车，配备防风沙滤网与加强密封，承担东西走廊大客流' }),
    M({ id: 'lz-a2', maps: ['lz'], name: '兰州地铁 2 号线 A 型车', short: '兰州 2 号线 A 型', from: 2021, to: 9999, cap: 310, price: 420, ops: 0.87, max: 6, look: 'paint', lookX: { band: '#e4002b' }, desc: '2 号线一期采用的 6 节 A 型车，红白涂装，优化站台停靠与节能控制' }),
    M({ id: 'lz-fast', maps: ['lz'], name: '兰州中川快线列车', short: '中川快线', from: 2014, to: 9999, cap: 260, price: 460, ops: 0.92, max: 6, kmh: 120, look: 'paint', lookX: { band: '#00a651' }, desc: '最高 120 km/h 的市域快线列车，适合衔接西固、榆中与北缘中川机场接驳口' }),
    // 莫斯科（社区扩展）：梅季希（Metrowagonmash）经典谱系
    M({ id: 'mo-d', maps: ['mo'], name: '梅季希 D 型车（Тип Д）', short: 'D 型车', from: 1955, to: 1978, cap: 210, price: 180, ops: 1.04, life: 35, max: 6, kmh: 75, look: 'classicLine', lookX: { body: '#2f6a56', band: '#d7e2d0' }, desc: '1950—1960 年代莫斯科环线与老放射线的主力车型，经典的绿白双色涂装与柔和暖光车厢' }),
    M({ id: 'mo-ezh', maps: ['mo'], name: '梅季希 Ezh / Ezh3 型车（Еж3）', short: 'Ezh3', from: 1970, to: 1988, cap: 235, price: 210, ops: 1.0, life: 35, max: 7, kmh: 80, look: 'classicLine', lookX: { body: '#1f6c88', band: '#cfe6ec' }, desc: '1970 年代起大量配属紫线与主干放射线的钢制车体列车，动力更强，最高编组 7 节' }),
    M({ id: 'mo-717', maps: ['mo'], name: '81-717/714「编号车」（Номерной）', short: '81-717', from: 1977, to: 2012, cap: 260, price: 260, ops: 0.96, life: 35, max: 8, kmh: 80, look: 'paint', lookX: { body: '#2b78b8', band: '#eef4fa' }, desc: '苏联与俄罗斯生产数量最多的经典地铁车型，8 节编组、高可靠性，车头醒目的白色 V 形条纹极具辨识度' }),
    M({ id: 'mo-rusich', maps: ['mo'], name: '81-740/741「鲁西奇」（Русич）', short: '鲁西奇', from: 2003, to: 2016, cap: 290, price: 370, ops: 0.91, life: 30, max: 5, kmh: 80, look: 'steel', lookX: { band: '#2872b5' }, desc: '针对莫斯科严冬地面与高架段设计的铰接双节式车体，防寒隔热与防滑制动性能突出' }),
    M({ id: 'mo-oka', maps: ['mo'], name: '81-760/761「奥卡」（Ока）', short: '奥卡', from: 2012, to: 2020, cap: 280, price: 410, ops: 0.88, life: 35, max: 8, kmh: 90, look: 'steel', lookX: { band: '#d62728' }, desc: '配备全车空调、异步牵引电机与降噪车厢的新一代 8 节不锈钢干线列车' }),
    M({ id: 'mo-moskva', maps: ['mo'], name: '81-775「莫斯科-2020」（Москва-2020）', short: '莫斯科-2020', from: 2020, to: 9999, cap: 310, price: 470, ops: 0.83, life: 35, max: 8, kmh: 90, look: 'future', lookX: { band: '#e32636' }, desc: '全车贯通、加宽车门与静音空调的新一代旗舰车型，投入大环线与最繁忙的放射干线运营' }),
    M({ id: 'mo-lastochka', maps: ['mo'], name: 'ES2G「燕子」快线动车组（Ласточка）', short: '燕子快线', from: 2015, to: 9999, cap: 280, price: 500, ops: 0.89, life: 35, max: 6, kmh: 120, look: 'whiteNew', lookX: { band: '#d52b1e' }, desc: '最高 120 km/h 的城际市域动车组，用于莫斯科中央环线（MCC）与机场快速接驳通道' }),
    // 大连（社区扩展）：百年有轨电车（tram 制式）+ 中车大连快轨与地铁 B 型车
    M({ id: 'dl-tram3000', maps: ['dl'], sys: 'tram', name: '大连 3000 型老式有轨电车（201 路）', short: '3000 老电车', from: 1935, to: 9999, cap: 150, price: 210, ops: 0.96, life: 50, max: 2, kmh: 50, look: 'classicLine', lookX: { body: '#2f6a47', band: '#ede4cc' }, desc: '延续百年的 201 路木质内饰复古有轨电车，绿白经典涂装穿行中山老城历史街区' }),
    M({ id: 'dl-tram-dl6wa', maps: ['dl'], sys: 'tram', name: '大连 DL6WA 现代有轨电车（202 路）', short: 'DL6WA 电车', from: 2002, to: 9999, cap: 220, price: 300, ops: 0.89, life: 35, max: 2, kmh: 65, look: 'whiteNew', lookX: { band: '#0088ce' }, desc: '大连自主研制的现代低地板铰接有轨电车，承担星海、黑石礁与兴工街地面大客流' }),
    M({ id: 'dl-r3', maps: ['dl'], name: '大连快轨 3 号线列车（中车大连）', short: '快轨 3 号线', from: 2002, to: 2020, cap: 240, price: 360, ops: 0.94, life: 30, max: 6, kmh: 100, look: 'white', lookX: { band: '#d52b1e' }, desc: '2002 年通车的金普快轨经典不锈钢红白列车，最高 100 km/h，串联主城与开发区' }),
    M({ id: 'dl-b', maps: ['dl'], name: '大连地铁 B 型车（中车大连）', short: '大连 B 型', from: 2013, to: 9999, cap: 255, price: 380, ops: 0.88, life: 35, max: 6, kmh: 80, look: 'whiteNew', lookX: { band: '#0088ce' }, desc: '中车大连本土研制的不锈钢 6 节 B 型车，承担 1、2、5 号线主城与跨海干线运输' }),
    M({ id: 'dl-fast', maps: ['dl'], name: '大连市域快轨列车（12/13 号线）', short: '大连快轨', from: 2018, to: 9999, cap: 250, price: 440, ops: 0.88, life: 35, max: 6, kmh: 120, look: 'paint', lookX: { band: '#00a651' }, desc: '最高 120 km/h 的市域快线车辆，适合金州、小窑湾与旅顺方向的长距离快速通勤' }),
    // 乌鲁木齐（社区扩展）：适应 -35°C 极寒与风沙的 A 型干线车与临空快车
    M({ id: 'ur-a1', maps: ['ur'], name: '乌鲁木齐地铁 1 号线防寒抗风沙 A 型车', short: '乌鲁木齐 1 号线 A 型', from: 2017, to: 9999, cap: 310, price: 420, ops: 0.89, life: 35, max: 6, kmh: 80, look: 'whiteNew', lookX: { band: '#0088ce' }, desc: '中车株机针对西北极寒与风沙气候研制的 6 节 A 型车，配备防寒密封与双层电加热玻璃' }),
    M({ id: 'ur-a2', maps: ['ur'], name: '乌鲁木齐地铁 2 号线 A 型车', short: '乌鲁木齐 2 号线 A 型', from: 2021, to: 9999, cap: 310, price: 430, ops: 0.87, life: 35, max: 6, kmh: 80, look: 'paint', lookX: { band: '#e4002b' }, desc: '面向高铁乌鲁木齐站与老城骨干换乘走廊的新一代 6 节节能 A 型列车' }),
    M({ id: 'ur-fast', maps: ['ur'], name: '乌鲁木齐机场与米东快线列车', short: '天山快线', from: 2018, to: 9999, cap: 260, price: 460, ops: 0.90, life: 35, max: 6, kmh: 120, look: 'future', lookX: { band: '#00a651' }, desc: '最高 120 km/h 的市域快线列车，高效衔接国际机场北航站区、高铁片区与米东新城' }),
    // 西安（社区扩展）：古都干线 B 型车、机场快车、8 号环线全自动 A 型车与西咸快线
    M({ id: 'xa-b2', maps: ['xa'], name: '西安地铁 B 型车（1、2、3 号线）', short: '西安 B 型', from: 2010, to: 9999, cap: 255, price: 370, ops: 0.90, life: 35, max: 6, kmh: 80, look: 'whiteNew', lookX: { band: '#e4002b' }, desc: '2011 年 2 号线通车时的 6 节不锈钢 B 型车，1、2、3 号线干线主力车型' }),
    M({ id: 'xa-b14', maps: ['xa'], name: '西安地铁 14 号线机场快车（100 km/h）', short: '机场快车', from: 2019, to: 9999, cap: 250, price: 420, ops: 0.88, life: 35, max: 6, kmh: 100, look: 'paint', lookX: { band: '#1e88e5' }, desc: '串联咸阳国际机场、西安北站与十四运奥体中心的 100 km/h 机场与港务快线 B 型车' }),
    M({ id: 'xa-auto16', maps: ['xa'], name: '西安西咸市域快线列车（16 号线）', short: '西咸快线', from: 2022, to: 9999, cap: 260, price: 450, ops: 0.85, life: 35, max: 6, kmh: 120, look: 'paint', lookX: { band: '#5a52a5' }, desc: '最高 120 km/h 的西咸新区市域快线车辆，适合跨沣河、跨渭河大站距高速通勤' }),
    M({ id: 'xa-a8', maps: ['xa'], name: '西安地铁 8 号环线全自动 A 型车', short: '8 号环线 A 型', from: 2023, to: 9999, cap: 310, price: 460, ops: 0.82, life: 35, max: 6, kmh: 80, look: 'future', lookX: { band: '#f39c12' }, desc: '西安首条大环线 8 号线采用的全自动无人驾驶 6 节 A 型车，大运量、高节能' }),
    // 济南（社区扩展）：100 km/h 泉城 B 型车、经十路全自动 A 型车与跨黄临空快线
    M({ id: 'jn-b1', maps: ['jn'], name: '济南地铁 B 型车（1、2、3 号线）', short: '济南 B 型', from: 2018, to: 9999, cap: 255, price: 380, ops: 0.89, life: 35, max: 6, kmh: 100, look: 'whiteNew', lookX: { band: '#0072bc' }, desc: '中车四方研制的 100 km/h 6 节 B 型车，兼顾长清、城东与遥墙机场快速通行' }),
    M({ id: 'jn-fast', maps: ['jn'], name: '济南跨黄与临空市域快车', short: '泉城快线', from: 2021, to: 9999, cap: 260, price: 460, ops: 0.87, life: 35, max: 6, kmh: 120, look: 'paint', lookX: { band: '#f5b800' }, desc: '最高 120 km/h 的市域快线列车，高效串联主城、黄河北岸起步区与遥墙国际机场' }),
    M({ id: 'jn-a4', maps: ['jn'], name: '济南地铁 4 号线全自动 A 型车', short: '经十路 A 型', from: 2023, to: 9999, cap: 310, price: 440, ops: 0.84, life: 35, max: 6, kmh: 80, look: 'future', lookX: { band: '#009e49' }, desc: '专为经十路超大客流走廊打造的全自动 6 节大运量 A 型列车，减振降噪保泉' }),
    // 宁波（社区扩展）：三江 B 型车、5 号线全自动无人驾驶列车与北仑港城快线
    M({ id: 'nb-b1', maps: ['nb'], name: '宁波轨道交通 B 型车（1、2、3 号线）', short: '宁波 B 型', from: 2013, to: 9999, cap: 255, price: 375, ops: 0.90, life: 35, max: 6, kmh: 80, look: 'whiteNew', lookX: { band: '#0072bc' }, desc: '2014 年 1 号线通车时的 6 节不锈钢 B 型车，流线车头融入三江海浪线条' }),
    M({ id: 'nb-fast', maps: ['nb'], name: '宁波港城市域快线列车（北仑·宁奉）', short: '港城快线', from: 2019, to: 9999, cap: 260, price: 450, ops: 0.87, life: 35, max: 6, kmh: 120, look: 'paint', lookX: { band: '#f39800' }, desc: '最高 120 km/h 的市域快线列车，适合东部新城至北仑深水港与奉化方向高速通勤' }),
    M({ id: 'nb-auto5', maps: ['nb'], name: '宁波地铁 5 号线全自动列车（GoA4）', short: '5 号线全自动', from: 2021, to: 9999, cap: 260, price: 440, ops: 0.82, life: 35, max: 6, kmh: 80, look: 'future', lookX: { band: '#1b3d8f' }, desc: '浙江省首条全自动无人驾驶地铁线路采用的新一代节能 6 节 B 型列车' }),
    // 沈阳（社区扩展）：东北首条地铁防寒 B 型车、浑南现代有轨电车与机场快线
    M({ id: 'sn-b1', maps: ['sn'], name: '沈阳地铁 B 型防寒列车（1、2 号线）', short: '沈阳 B 型', from: 2009, to: 9999, cap: 255, price: 370, ops: 0.90, life: 35, max: 6, kmh: 80, look: 'whiteNew', lookX: { band: '#d9272e' }, desc: '中国东北首条地铁 1 号线与 2 号线采用的 6 节防寒不锈钢 B 型车，适应零下 30°C 冬季运营' }),
    M({ id: 'sn-tram', maps: ['sn'], sys: 'tram', name: '沈阳浑南现代有轨电车（中车长客/唐山）', short: '浑南电车', from: 2013, to: 9999, cap: 260, price: 245, ops: 0.88, life: 30, max: 2, kmh: 70, look: 'paint', lookX: { band: '#00a651' }, desc: '2013 年随第十二届全运会投运的 100% 低地板现代铰接有轨电车，覆盖浑南新城、全运村与桃仙机场' }),
    M({ id: 'sn-b9', maps: ['sn'], name: '沈阳地铁 9/10 号线节能 B 型车', short: '沈阳新 B 型', from: 2018, to: 9999, cap: 260, price: 390, ops: 0.86, life: 35, max: 6, kmh: 80, look: 'paint', lookX: { band: '#0072bc' }, desc: '面向沈阳“双 L”外环线打造的轻量化节能 6 节 B 型车，强化极寒车门防冻与变频空调' }),
    M({ id: 'sn-fast', maps: ['sn'], name: '沈阳桃仙机场与浑南快线列车', short: '盛京快线', from: 2022, to: 9999, cap: 260, price: 435, ops: 0.84, life: 35, max: 6, kmh: 100, look: 'future', lookX: { band: '#f39800' }, desc: '最高 100 km/h 的新一代防寒快线 B 型车，适合沈阳北站、浑南中央公园至桃仙机场长距离快行' }),
    // 长春（社区扩展）：百年 54 路复古电车、中国首条轻轨 3 号线电车与中车长客高寒地铁
    M({ id: 'cc-tram54', maps: ['cc'], sys: 'tram', name: '长春 54 路百年复古有轨电车', short: '54 路老电车', from: 1995, to: 9999, cap: 200, price: 180, ops: 0.96, life: 35, max: 2, kmh: 50, look: 'retro', lookX: { band: '#c83228' }, desc: '自 1941 年驰骋红旗街与春城林荫道的经典木质内饰有轨电车，低造价穿行历史街区' }),
    M({ id: 'cc-lrv3', maps: ['cc'], sys: 'tram', name: '长春轻轨 3 号线低地板电车（中车长客）', short: '长客轻轨车', from: 2002, to: 9999, cap: 260, price: 240, ops: 0.88, life: 30, max: 2, kmh: 70, look: 'whiteNew', lookX: { band: '#009e49' }, desc: '2002 年中国大陆首条现代轻轨采用的中车长客 70% 低地板铰接电车，胜任高寒地面与高架运营' }),
    M({ id: 'cc-b1', maps: ['cc'], name: '长春地铁 1/2 号线高寒 B 型车（中车长客）', short: '长春高寒 B 型', from: 2016, to: 9999, cap: 255, price: 385, ops: 0.88, life: 35, max: 6, kmh: 80, look: 'paint', lookX: { band: '#d9272e' }, desc: '中车长客本土研制的“小雪豹”高寒 6 节 B 型车，配备低温蓄电池与车厢电伴热系统' }),
    M({ id: 'cc-auto6', maps: ['cc'], name: '长春地铁 6 号线全自动智能列车', short: '6 号线全自动', from: 2023, to: 9999, cap: 265, price: 440, ops: 0.82, life: 35, max: 6, kmh: 80, look: 'future', lookX: { band: '#f37021' }, desc: '串联一汽汽车城、南部新城与长影世纪城的新一代 GoA4 全自动防寒智能列车' }),
    // 哈尔滨（社区扩展）：零下 38°C 极寒防冻 B 型车与 3 号环线新一代高寒车
    M({ id: 'hb-b1', maps: ['hb'], name: '哈尔滨地铁 1 号线极寒防冻 B 型车（-38°C）', short: '冰城高寒 B 型', from: 2012, to: 9999, cap: 255, price: 390, ops: 0.90, life: 35, max: 6, kmh: 80, look: 'whiteNew', lookX: { band: '#d9272e' }, desc: '中国首款通过零下 38°C 极寒试验的 6 节防冻 B 型车，采用耐寒制动与全车电暖系统' }),
    M({ id: 'hb-b2', maps: ['hb'], name: '哈尔滨地铁 2 号线穿江智能 B 型车', short: '冰城 2 号线 B 型', from: 2020, to: 9999, cap: 260, price: 415, ops: 0.86, life: 35, max: 6, kmh: 80, look: 'paint', lookX: { band: '#009e49' }, desc: '为下穿松花江、直通冰雪大世界与江北大学城研制的 6 节高寒节能 B 型列车' }),
    M({ id: 'hb-b3', maps: ['hb'], name: '哈尔滨地铁 3 号环线新一代高寒 B 型车', short: '冰城环线 B 型', from: 2023, to: 9999, cap: 265, price: 430, ops: 0.83, life: 35, max: 6, kmh: 80, look: 'future', lookX: { band: '#f39800' }, desc: '配属亚洲最北地铁大环线 3 号线的全新防寒降噪 6 节 B 型列车，兼顾大客流冰雪季与日常环网' }),
    // 釜山（社区扩展）：1–3 号线中大型地铁车、4 号线无人胶轮轻轨（K-AGT）与釜山—金海轻电铁
    M({ id: 'bs-1000', maps: ['bs'], name: '釜山地铁 1000 系（1 号线）', short: '1000 系', from: 1983, to: 2018, cap: 255, price: 370, ops: 0.98, life: 35, max: 8, kmh: 80, look: 'steel', lookX: { band: '#f06a00' }, desc: '1985 年 1 号线通车时现代精工制造的 8 节不锈钢列车，车身饰有醒目的釜山橙色色带' }),
    M({ id: 'bs-2000', maps: ['bs'], name: '釜山地铁 2000 / 3000 系（现代 Rotem）', short: '2000 系', from: 1998, to: 9999, cap: 260, price: 400, ops: 0.90, life: 35, max: 6, kmh: 80, look: 'white', lookX: { band: '#81bf48' }, desc: '2 号线海云台干线与 3 号线使用的交流变频不锈钢列车，6 节编组兼顾干线运量与爬坡' }),
    M({ id: 'bs-1000n', maps: ['bs'], name: '釜山地铁新一代变频列车（现代 Rotem）', short: '釜山新一代', from: 2016, to: 9999, cap: 270, price: 440, ops: 0.84, life: 35, max: 8, kmh: 80, look: 'whiteNew', lookX: { band: '#f06a00' }, desc: '替换初代 1000 系的新一代节能列车，配备贯通通道与全车电子路线图，适配 1 号线高密度运营' }),
    M({ id: 'bs-lrt4', maps: ['bs'], sys: 'lrt', name: '釜山 4 号线无人胶轮轻轨（K-AGT）', short: '4 号线 K-AGT', from: 2005, to: 9999, cap: 110, price: 240, ops: 0.86, life: 30, max: 6, kmh: 70, look: 'whiteNew', lookX: { band: '#217dcb' }, desc: '韩国首条全自动无人驾驶胶轮轻轨列车，噪声低、爬坡与小曲线半径通过能力极强' }),
    M({ id: 'bs-bgl', maps: ['bs'], sys: 'lrt', name: '釜山—金海轻电铁列车（现代 Rotem）', short: '金海轻电铁', from: 2008, to: 9999, cap: 185, price: 280, ops: 0.85, life: 30, max: 2, kmh: 70, look: 'paint', lookX: { band: '#875cac' }, desc: '全自动无人驾驶高架轻轨列车，紫色腰带串联沙上、金海国际机场与金海市区' }),
    // 大阪（社区扩展）：御堂筋线百年谱系、万博 30 系、2025 世博 400 系与大阪跨座式单轨
    M({ id: 'os-100', maps: ['os'], name: '大阪市电铁 100 / 500 形（经典车）', short: '100/500 形', from: 1933, to: 1972, cap: 210, price: 180, ops: 1.02, life: 35, max: 8, kmh: 65, look: 'classicLine', lookX: { body: '#6e7377', band: '#d62828' }, desc: '1933 年御堂筋线通车以来的经典全钢地铁车，伴随大阪战后复兴迈入 1960 年代' }),
    M({ id: 'os-30', maps: ['os'], name: '大阪市营地铁 30 系（1970 万博车）', short: '30 系', from: 1967, to: 1990, cap: 260, price: 290, ops: 0.96, life: 35, max: 10, kmh: 70, look: 'steel', lookX: { band: '#e5171f' }, desc: '为 1970 年大阪世界博览会大批量打造的不锈钢/铝合金主力列车，银色车身配御堂筋赤红带' }),
    M({ id: 'os-21', maps: ['os'], name: '大阪地铁新 20 系（21–25 系）', short: '新 20 系', from: 1990, to: 2020, cap: 270, price: 370, ops: 0.90, life: 35, max: 10, kmh: 75, look: 'steel', lookX: { band: '#e5171f' }, desc: '1990 年代起统一配属御堂筋、谷町、四桥、中央与千日前五条干线的变频不锈钢车' }),
    M({ id: 'os-30000', maps: ['os'], name: '大阪地铁 30000 / 30000A 系', short: '30000 系', from: 2009, to: 9999, cap: 275, price: 410, ops: 0.85, life: 35, max: 10, kmh: 80, look: 'whiteNew', lookX: { band: '#e5171f' }, desc: '兼顾大运量 10 节编组与低能耗的现代主力车，服务御堂筋线、谷町线与中央线' }),
    M({ id: 'os-400', maps: ['os'], name: '大阪地铁 400 系（2025 世博未来型）', short: '400 系', from: 2023, to: 9999, cap: 275, price: 450, ops: 0.82, life: 35, max: 8, kmh: 95, look: 'future', lookX: { band: '#019a66' }, desc: '面向 2025 年大阪·关西世博会梦洲延伸段打造的宇宙飞船造型八角车头旗舰列车' }),
    M({ id: 'os-mono1000', maps: ['os'], sys: 'mono', name: '大阪单轨电车 1000 系（跨座式单轨）', short: '单轨 1000 系', from: 1990, to: 2018, cap: 145, price: 285, ops: 0.94, life: 35, max: 4, kmh: 75, look: 'white', lookX: { band: '#0068b7' }, desc: '1990 年大阪单轨电车通车时的初代 4 节跨座式单轨车，白蓝涂装纵贯千里丘陵与伊丹机场' }),
    M({ id: 'os-mono3000', maps: ['os'], sys: 'mono', name: '大阪单轨电车 3000 系（新一代单轨）', short: '单轨 3000 系', from: 2018, to: 9999, cap: 155, price: 330, ops: 0.86, life: 35, max: 6, kmh: 80, look: 'future', lookX: { band: '#0072ce' }, desc: '配备全景展望车窗与变频节能牵引的新一代大阪单轨车，视野开阔、运行平顺' }),
    // 圣彼得堡（社区扩展）：列宁格勒 Em 型、瓦贡马什编号车、涅瓦、波罗的海人与百年有轨电车
    M({ id: 'pb-em', maps: ['pb'], name: '列宁格勒 Em / Ema 型车（Ем）', short: 'Em 型车', from: 1966, to: 1984, cap: 230, price: 200, ops: 1.01, life: 40, max: 8, kmh: 80, look: 'classicLine', lookX: { body: '#24667a', band: '#d6e4ea' }, desc: '为列宁格勒独创的“水平电梯”封闭式屏蔽门车站精准对门而设计的经典深蓝绿钢制列车' }),
    M({ id: 'pb-717', maps: ['pb'], name: '81-717/714「编号车」（瓦贡马什）', short: '81-717', from: 1978, to: 2013, cap: 260, price: 265, ops: 0.96, life: 35, max: 8, kmh: 80, look: 'paint', lookX: { body: '#1f6fb2', band: '#eef4fa' }, desc: '圣彼得堡本土叶戈罗夫/瓦贡马什工厂大批制造的经典 8 节大运量地铁主力车型' }),
    M({ id: 'pb-neva', maps: ['pb'], name: '81-556/557/558「涅瓦」（НеВа）', short: '涅瓦', from: 2013, to: 9999, cap: 275, price: 415, ops: 0.86, life: 35, max: 8, kmh: 90, look: 'whiteNew', lookX: { band: '#009e49' }, desc: '瓦贡马什与斯柯达联合研制的轻量化异步牵引列车，广泛运行于过涅瓦河的 3 号绿线' }),
    M({ id: 'pb-baltiets', maps: ['pb'], name: '81-725「波罗的海人」（Балтиец）', short: '波罗的海人', from: 2022, to: 9999, cap: 300, price: 465, ops: 0.82, life: 35, max: 8, kmh: 90, look: 'future', lookX: { band: '#d52b1e' }, desc: '十月工厂为圣彼得堡 1 号红线与新线打造的新一代宽门静音列车，显著提升大客流上下车效率' }),
    M({ id: 'pb-lm68', maps: ['pb'], sys: 'tram', name: '列宁格勒 LM-68M 经典有轨电车（ЛМ-68М）', short: 'LM-68M 电车', from: 1970, to: 2005, cap: 165, price: 175, ops: 0.98, life: 35, max: 2, kmh: 55, look: 'classicLine', lookX: { body: '#b83228', band: '#f2e8cf' }, desc: '彼得堡电车修理厂制造的传奇车型，红奶油涂装穿行瓦西里岛、彼得格勒岛与大住区' }),
    M({ id: 'pb-chizhik', maps: ['pb'], sys: 'tram', name: '圣彼得堡「金翅雀」现代电车（Чижик）', short: '金翅雀电车', from: 2018, to: 9999, cap: 280, price: 260, ops: 0.85, life: 35, max: 2, kmh: 70, look: 'paint', lookX: { body: '#7cb518', band: '#20262b' }, desc: '绿黑亮色双头全低地板三模块现代有轨电车，自拉多加站高密度接驳城东大住区' }),
    // 高雄（社区扩展）：红橘线西门子电联车、新一代节能车与无架空线环状轻轨电车
    M({ id: 'kh-m1', maps: ['kh'], name: '高雄捷运红橘线电联车（西门子）', short: '红橘线电联车', from: 2005, to: 2022, cap: 265, price: 420, ops: 0.91, life: 35, max: 6, kmh: 80, look: 'steel', lookX: { band: '#e20b65' }, desc: '2008 年高雄捷运红橘双线通车时引进的西门子不锈钢高运量电联车，流线车头配红橘色带' }),
    M({ id: 'kh-m2', maps: ['kh'], name: '高雄捷运新一代节能电联车', short: '高雄新电联车', from: 2020, to: 9999, cap: 275, price: 440, ops: 0.84, life: 35, max: 6, kmh: 80, look: 'future', lookX: { band: '#faa73f' }, desc: '面向红线冈山延伸与都会黄线打造的低能耗变频电联车，配备宽门与动态到站屏' }),
    M({ id: 'kh-lrt1', maps: ['kh'], sys: 'tram', name: '高雄环状轻轨电车（CAF Urbos 3）', short: '环状轻轨一期', from: 2015, to: 9999, cap: 250, price: 290, ops: 0.87, life: 30, max: 2, kmh: 70, look: 'whiteNew', lookX: { band: '#7cbd52' }, desc: '亚洲首条全线无架空线现代轻轨列车，利用车站超级电容快速充电，白绿清新涂装穿梭亚洲新湾区' }),
    M({ id: 'kh-lrt2', maps: ['kh'], sys: 'tram', name: '高雄环状轻轨二期电车（阿尔斯通 Citadis）', short: '环状轻轨二期', from: 2019, to: 9999, cap: 260, price: 310, ops: 0.84, life: 30, max: 2, kmh: 70, look: 'future', lookX: { band: '#4caf50' }, desc: '配备全低地板五模块车体与电池储能系统的第二代无架空线轻轨列车，助力环状轻轨全线成圆' }),
    // 长沙（社区扩展）：中车株机 B 型车、6 号线大运量 A 型车、永磁节能 B 型车与中低速磁浮 1.0/2.0 快车
    M({ id: 'cs-b1', maps: ['cs'], name: '长沙地铁 B 型车（1、2 号线，中车株机）', short: '长沙 B 型', from: 2012, to: 9999, cap: 255, price: 375, ops: 0.89, life: 35, max: 6, kmh: 80, look: 'whiteNew', lookX: { band: '#00a0e9' }, desc: '湖南本土中车株机研制的 6 节不锈钢 B 型车，承担穿橘子洲跨湘江与五一商圈大客流' }),
    M({ id: 'cs-a6', maps: ['cs'], name: '长沙地铁 6 号线大运量 A 型车', short: '长沙 A 型', from: 2020, to: 9999, cap: 315, price: 430, ops: 0.85, life: 35, max: 6, kmh: 80, look: 'paint', lookX: { band: '#005bac' }, desc: '长沙首款大运量 6 节 A 型列车，直通麓谷、五一商圈与黄花国际机场' }),
    M({ id: 'cs-b5', maps: ['cs'], name: '长沙地铁永磁节能 B 型车', short: '长沙永磁 B 型', from: 2022, to: 9999, cap: 260, price: 410, ops: 0.82, life: 35, max: 6, kmh: 80, look: 'future', lookX: { band: '#da291c' }, desc: '采用新一代永磁同步牵引系统的节能环保 6 节 B 型车，显著降低星城高频加密运营能耗' }),
    M({ id: 'cs-maglev1', maps: ['cs'], sys: 'lrt', name: '长沙中低速磁浮 1.0 列车（中车株机）', short: '磁浮 1.0', from: 2016, to: 9999, cap: 185, price: 320, ops: 0.86, life: 30, max: 3, kmh: 100, look: 'whiteNew', lookX: { band: '#f06a00' }, desc: '中国首条完全自主知识产权的商业运营中低速磁浮列车，无接触悬浮、低噪节能，最高 100 km/h' }),
    M({ id: 'cs-maglev2', maps: ['cs'], sys: 'lrt', name: '长沙中低速磁浮 2.0 提速列车（140 km/h）', short: '磁浮 2.0', from: 2020, to: 9999, cap: 195, price: 365, ops: 0.83, life: 30, max: 5, kmh: 140, look: 'future', lookX: { band: '#e4002b' }, desc: '中国自主研制的第二代中低速磁浮快车，最高时速跃升至 140 km/h，进一步缩短长沙南站至黄花机场行程' }),
    // 温州（社区扩展）：城区 B 型车、全自动列车与全国首创 140–160 km/h 市域铁路 D 型动车组
    M({ id: 'wz-b1', maps: ['wz'], name: '温州轨道交通城区 B 型车', short: '温州 B 型', from: 2015, to: 9999, cap: 255, price: 380, ops: 0.89, life: 35, max: 6, kmh: 80, look: 'whiteNew', lookX: { band: '#f39800' }, desc: '面向鹿城老城、瓯海与滨江高密度客流设计的 6 节不锈钢 B 型地铁列车' }),
    M({ id: 'wz-b2', maps: ['wz'], name: '温州地铁新一代 GoA4 列车', short: '温州全自动', from: 2023, to: 9999, cap: 265, price: 430, ops: 0.82, life: 35, max: 6, kmh: 80, look: 'future', lookX: { band: '#7b4397' }, desc: '具备全自动运行与节能变频牵引的城区 M 线新一代 6 节列车' }),
    M({ id: 'wz-sd1', maps: ['wz'], sys: 'rapid', name: '温州市域铁路 S1 线 D 型动车组（中车四方）', short: 'S1 市域 D 型', from: 2015, to: 9999, cap: 230, price: 440, ops: 0.88, life: 35, max: 8, kmh: 140, look: 'whiteNew', lookX: { band: '#0072bc' }, desc: '中国首款交流 25kV 市域 D 型动车组，最高 140 km/h，兼顾高速快行与公交化大开度车门' }),
    M({ id: 'wz-sd2', maps: ['wz'], sys: 'rapid', name: '温州市域铁路 S2 线提速市域动车组（160 km/h）', short: 'S2 市域快车', from: 2022, to: 9999, cap: 235, price: 475, ops: 0.85, life: 35, max: 8, kmh: 160, look: 'future', lookX: { band: '#e4002b' }, desc: '面向跨瓯江、飞云江长距离走廊升级的新一代市域 D 型动车组，最高时速 160 km/h' }),
    // 旧金山（社区扩展）：BART 宽轨跨湾列车、未来车队与 Muni 复古电车/现代轻轨电车
    M({ id: 'sf-bart-legacy', maps: ['sf'], name: 'BART 初代宽轨列车（罗尔工业）', short: 'BART 初代', from: 1970, to: 2018, cap: 220, price: 470, ops: 1.0, life: 45, max: 10, kmh: 128, look: 'steel', lookX: { band: '#009bda' }, desc: '1972 年 BART 开通时投入使用的 1676 mm 宽轨铝合金跨湾列车，流线车头配海湾蓝带，服役逾半世纪' }),
    M({ id: 'sf-bart-fotf', maps: ['sf'], name: 'BART 未来车队（庞巴迪/阿尔斯通）', short: 'BART 未来车队', from: 2018, to: 9999, cap: 255, price: 510, ops: 0.84, life: 35, max: 10, kmh: 128, look: 'future', lookX: { band: '#009bda' }, desc: '替换初代宽轨列车的新一代三门微气候空调车队，运量更大、静音节能且支持高频跨湾运行' }),
    M({ id: 'sf-muni-pcc', maps: ['sf'], sys: 'tram', name: '旧金山市场街复古电车（PCC）', short: '市场街老电车', from: 1970, to: 2010, cap: 150, price: 215, ops: 0.96, life: 45, max: 2, kmh: 55, look: 'classicLine', lookX: { body: '#c43e2f', band: '#f5e6c8' }, desc: '穿行市场街与渔人码头的经典流线复古有轨电车，低造价适配旧金山坡道街区与滨海观光走廊' }),
    M({ id: 'sf-muni-lrv', maps: ['sf'], sys: 'tram', name: 'Muni Metro 铰接轻轨电车（波音/布雷达）', short: 'Muni 轻轨', from: 1980, to: 2019, cap: 215, price: 295, ops: 0.91, life: 30, max: 2, kmh: 70, look: 'steel', lookX: { band: '#d62828' }, desc: '兼具市场街地下隧道快行与西部日落区、双峰山街道地面运营能力的双模式铰接电车' }),
    M({ id: 'sf-muni-s200', maps: ['sf'], sys: 'tram', name: 'Muni 新一代 S200 电车（西门子）', short: 'Muni S200', from: 2017, to: 9999, cap: 235, price: 330, ops: 0.84, life: 35, max: 2, kmh: 75, look: 'whiteNew', lookX: { band: '#d62828' }, desc: '新一代轻量化不锈钢铰接轻轨电车，大幅改善旧金山中央地铁与湾岸走廊的准点与载客效率' }),
    // 开罗（社区扩展）：非洲首条地铁阿尔斯通 9 节大编组车、近畿三菱车、现代 Rotem 空调车与新首都轻轨
    M({ id: 'cr-alstom', maps: ['cr'], name: '开罗地铁 1 号线宽体列车（阿尔斯通）', short: '开罗 1 号线车', from: 1980, to: 2014, cap: 310, price: 380, ops: 0.98, life: 35, max: 9, kmh: 100, look: 'steel', lookX: { band: '#0072bc' }, desc: '1987 年非洲与中东首条地铁 1 号线启用的大运量 9 节编组不锈钢列车，架空接触网供电' }),
    M({ id: 'cr-kinki', maps: ['cr'], name: '开罗地铁 2/3 号线列车（近畿车辆/三菱）', short: '近畿三菱车', from: 1995, to: 2018, cap: 300, price: 410, ops: 0.92, life: 35, max: 8, kmh: 80, look: 'white', lookX: { band: '#d62828' }, desc: '专为下穿尼罗河的第三轨干线 2、3 号线引进的 8 节大运量地铁列车，性能稳定可靠' }),
    M({ id: 'cr-rotem', maps: ['cr'], name: '开罗地铁全空调宽体列车（现代 Rotem）', short: 'Rotem 空调车', from: 2015, to: 9999, cap: 320, price: 440, ops: 0.85, life: 35, max: 8, kmh: 80, look: 'whiteNew', lookX: { band: '#009e49' }, desc: '配备沙漠强力空调与贯通客室的新一代大运量干线列车，应对开罗酷热与巨量通勤客流' }),
    M({ id: 'cr-lrt', maps: ['cr'], sys: 'lrt', name: '斋月十日城与新首都电动轻轨（LRT）', short: '新首都轻轨', from: 2015, to: 9999, cap: 220, price: 335, ops: 0.86, life: 30, max: 6, kmh: 120, look: 'future', lookX: { band: '#e67e22' }, desc: '自阿德利·曼苏尔枢纽驶向新开罗、巴德尔与新行政首都的高速市域轻轨列车，最高时速 120 km' }),
    // 柏林（社区扩展）：标志性明黄 U-Bahn（F/G/H/IK 型）、红黄 S-Bahn 通勤车与东柏林百年有轨电车
    M({ id: 'bl-f', maps: ['bl'], name: '柏林地铁 F 型大断面车（BVG）', short: 'F 型车', from: 1970, to: 2002, cap: 245, price: 345, ops: 0.97, life: 40, max: 6, kmh: 70, look: 'classicLine', lookX: { body: '#f0c419', band: '#2b2b2b' }, desc: '西柏林 U6、U7、U8、U9 等大断面干线的传奇明黄色铝合金列车，服役跨越冷战与统一时代' }),
    M({ id: 'bl-g', maps: ['bl'], name: '东柏林 G 型「吉塞拉」小断面车', short: 'G 型吉塞拉', from: 1974, to: 1996, cap: 195, price: 280, ops: 0.99, life: 35, max: 8, kmh: 70, look: 'classicLine', lookX: { body: '#e6a817', band: '#f4f1e6' }, desc: '黑尼希斯多夫厂为东柏林 U2 线研制的小断面列车，经济轻巧、可灵活编组穿行历史隧道' }),
    M({ id: 'bl-h', maps: ['bl'], name: '柏林地铁 H / HK 型贯通车（庞巴迪）', short: 'H/HK 型车', from: 1995, to: 2022, cap: 265, price: 420, ops: 0.89, life: 35, max: 6, kmh: 80, look: 'paint', lookX: { body: '#f5c400', band: '#1f2326' }, desc: '柏林统一后首批全列贯通的明黄色新一代 U-Bahn 主力车型，大幅提升亚历山大广场等枢纽上下客速度' }),
    M({ id: 'bl-s481', maps: ['bl'], name: '柏林城铁 S-Bahn 481 / 484 型通勤车', short: 'S-Bahn 481', from: 1996, to: 9999, cap: 295, price: 445, ops: 0.87, life: 35, max: 8, kmh: 100, look: 'paint', lookX: { body: '#d4a017', band: '#a61c28' }, desc: '经典赭黄酒红涂装的柏林 S-Bahn 环线与东西干线主力电动车组，载客量与速度俱佳' }),
    M({ id: 'bl-ik', maps: ['bl'], name: '柏林地铁 IK / J 型新一代车（施泰德）', short: 'IK/J 型车', from: 2015, to: 9999, cap: 275, price: 455, ops: 0.83, life: 35, max: 8, kmh: 80, look: 'future', lookX: { body: '#f5c400', band: '#1f2326' }, desc: '为全网换代打造的静音变频低能耗明黄列车，兼顾小断面与大断面密集发车需求' }),
    M({ id: 'bl-kt4d', maps: ['bl'], sys: 'tram', name: '柏林 Tatra KT4D 铰接有轨电车', short: 'KT4D 电车', from: 1970, to: 2008, cap: 185, price: 215, ops: 0.96, life: 35, max: 2, kmh: 65, look: 'classicLine', lookX: { body: '#d97b1e', band: '#f2e8cf' }, desc: '东柏林庞大地面电车网的标志性橙奶油色铰接电车，承担亚历山大广场以东住区主力通勤' }),
    M({ id: 'bl-flexity', maps: ['bl'], sys: 'tram', name: '柏林 Flexity 现代低地板电车（庞巴迪）', short: 'Flexity 电车', from: 2008, to: 9999, cap: 255, price: 310, ops: 0.85, life: 35, max: 2, kmh: 70, look: 'paint', lookX: { body: '#f5c400', band: '#1f2326' }, desc: '柏林 MetroTram 主干电车网的明黄五至七模块全低地板电车，一路延伸至柏林中央车站' }),
    // 罗马（社区扩展）：1955 B 线 MR 初代车、1980 A 线 MA 100 橙车、CAF 贯通车、C 线全自动车与 ATAC 百年电车
    M({ id: 'rm-mr', maps: ['rm'], name: '罗马地铁 MR 100/200 型车（1955 初代）', short: 'MR 初代车', from: 1955, to: 1990, cap: 215, price: 245, ops: 1.02, life: 40, max: 6, kmh: 80, look: 'classicLine', lookX: { body: '#2c558c', band: '#e6dec8' }, desc: '1955 年意大利首条地铁（罗马 B 线）通车时的经典蓝白高架接触网列车，往返特米尼与 EUR 新区' }),
    M({ id: 'rm-ma', maps: ['rm'], name: '罗马地铁 MA 100 型车（A 线橙色车）', short: 'MA 100', from: 1979, to: 2006, cap: 245, price: 350, ops: 0.95, life: 35, max: 6, kmh: 80, look: 'paint', lookX: { body: '#e66c1f', band: '#f5f0e4' }, desc: '1980 年罗马 A 线通车时的标志性亮橙色不锈钢列车，穿梭梵蒂冈、西班牙广场与特米尼' }),
    M({ id: 'rm-caf', maps: ['rm'], name: '罗马地铁 MA300 / MB400 贯通车（CAF）', short: 'CAF 贯通车', from: 2004, to: 9999, cap: 270, price: 425, ops: 0.87, life: 35, max: 6, kmh: 90, look: 'steel', lookX: { band: '#d62828' }, desc: '2000 年代起大规模投入 A、B 线的全空调贯通不锈钢列车，明显提升旅游与早晚高峰运能' }),
    M({ id: 'rm-c-auto', maps: ['rm'], name: '罗马 C 线全自动无人驾驶车（安萨尔多/日立）', short: 'C 线无人车', from: 2014, to: 9999, cap: 285, price: 460, ops: 0.81, life: 35, max: 6, kmh: 90, look: 'future', lookX: { band: '#008c45' }, desc: '为深埋穿越古罗马考古地层的 C 线打造的 GoA4 全自动无人驾驶列车，绿色色带辨识度极高' }),
    M({ id: 'rm-tram-stanga', maps: ['rm'], sys: 'tram', name: '罗马 ATAC Stanga 经典铰接电车', short: 'Stanga 老电车', from: 1970, to: 2005, cap: 170, price: 210, ops: 0.97, life: 45, max: 2, kmh: 55, look: 'classicLine', lookX: { body: '#2e6b3e', band: '#e9e2cc' }, desc: '穿行特拉斯提弗列、威尼斯广场与斗兽场周边的罗马经典绿白铰接电车，绕避古迹地下考古难题' }),
    M({ id: 'rm-tram-cityway', maps: ['rm'], sys: 'tram', name: '罗马 Fiat Cityway 现代低地板电车', short: 'Cityway 电车', from: 1998, to: 9999, cap: 235, price: 300, ops: 0.86, life: 35, max: 2, kmh: 70, look: 'whiteNew', lookX: { band: '#9b1b30' }, desc: '迎接 2000 年禧年大庆投入的现代低地板铰接电车，以高运量接驳市中心与台伯河两岸' }),
    // 伊斯坦布尔（社区扩展）：M1 ABB 车、M2 阿尔斯通/Rotem 干线车、M5/M11 全自动快车与 T1 历史半岛现代电车
    M({ id: 'is-abb', maps: ['is'], name: '伊斯坦布尔 M1 轻地铁列车（ABB）', short: 'ABB M1 车', from: 1980, to: 2008, cap: 235, price: 325, ops: 0.97, life: 35, max: 4, kmh: 80, look: 'white', lookX: { band: '#d52b1e' }, desc: '1989 年伊斯坦布尔首条现代轨道交通 M1 线启用的红白轻地铁列车，串联老城、客运总站与阿塔图尔克机场' }),
    M({ id: 'is-alstom', maps: ['is'], name: '伊斯坦布尔 M2/M4 干线列车（阿尔斯通/Rotem）', short: 'M2 干线车', from: 1999, to: 2018, cap: 280, price: 415, ops: 0.90, life: 35, max: 8, kmh: 80, look: 'steel', lookX: { band: '#009e49' }, desc: '承担塔克西姆—莱万特金融脊梁及亚洲侧卡德柯伊干线的 4 至 8 节大运量不锈钢地铁列车' }),
    M({ id: 'is-auto', maps: ['is'], name: '伊斯坦布尔全自动高速列车（CAF / 中车株机）', short: '海峡全自动车', from: 2017, to: 9999, cap: 295, price: 455, ops: 0.82, life: 35, max: 6, kmh: 120, look: 'future', lookX: { band: '#d52b1e' }, desc: '覆盖 M5、M7、M8 无人驾驶干线与 M11 机场快线的新一代列车，最高时速达 120 km' }),
    M({ id: 'is-t1-citadis', maps: ['is'], sys: 'tram', name: '伊斯坦布尔 T1 低地板现代电车（庞巴迪/阿尔斯通）', short: 'T1 现代电车', from: 1992, to: 9999, cap: 265, price: 295, ops: 0.87, life: 35, max: 2, kmh: 70, look: 'whiteNew', lookX: { band: '#005baa' }, desc: '1992 年投运的现代有轨电车，跨加拉塔大桥穿行圣索菲亚与大巴扎，单日运量堪比地铁' }),
    // 天水（社区扩展）：藉河低地板现代有轨电车、「天水号」五模块电车与秦麦河谷干线/快线地铁
    M({ id: 'ts-tram-classic', maps: ['ts'], sys: 'tram', name: '天水藉河低地板有轨电车（中车通号）', short: '藉河电车', from: 2000, to: 2022, cap: 195, price: 225, ops: 0.90, life: 30, max: 2, kmh: 70, look: 'whiteNew', lookX: { band: '#0088cc' }, desc: '低造价、贴近河谷地面的现代低地板有轨电车，适配无地铁开局的秦州古城至麦积走廊' }),
    M({ id: 'ts-tram-tianshui', maps: ['ts'], sys: 'tram', name: '天水「天水号」五模块现代有轨电车（中车通号）', short: '天水号电车', from: 2018, to: 9999, cap: 235, price: 265, ops: 0.82, life: 35, max: 2, kmh: 75, look: 'future', lookX: { band: '#00a6d6' }, desc: '2020 年天水有轨电车示范线同款超级电容与受电弓双模低地板电车，大观景窗尽览藉河风情' }),
    M({ id: 'ts-metro-b', maps: ['ts'], name: '天水河谷干线 B 型地铁车', short: '天水 B 型', from: 2000, to: 9999, cap: 255, price: 375, ops: 0.90, life: 35, max: 6, kmh: 80, look: 'whiteNew', lookX: { band: '#d94832' }, desc: '为秦州—麦积单轴大客流预留的 6 节标准 B 型地铁列车，兼顾干线运量与河谷造价' }),
    M({ id: 'ts-metro-fast', maps: ['ts'], name: '秦麦快线 100 km/h 河谷市域车', short: '秦麦快线车', from: 2016, to: 9999, cap: 265, price: 415, ops: 0.84, life: 35, max: 6, kmh: 100, look: 'future', lookX: { band: '#d94832' }, desc: '适配 20 公里秦州—天水南站—麦积大站快车走廊的新一代快速 B 型地铁列车' }),
    // 澳门—珠海一体化（社区扩展）：珠澳跨城 B 型与 120 km/h 快线地铁、澳门轻轨三菱重工 Ocean Cruiser 全自动胶轮车
    M({ id: 'mz-metro-b', maps: ['mz'], name: '珠澳跨城 B 型地铁列车', short: '珠澳 B 型', from: 2000, to: 9999, cap: 260, price: 395, ops: 0.90, life: 35, max: 6, kmh: 80, look: 'whiteNew', lookX: { band: '#0072bc' }, desc: '连接拱北、香洲、澳门半岛与横琴的 6 节全空调 B 型地铁列车，适应沿海高湿气候' }),
    M({ id: 'mz-metro-fast', maps: ['mz'], name: '珠澳琴 120 km/h 跨海快线列车', short: '珠澳快线车', from: 2014, to: 9999, cap: 280, price: 455, ops: 0.83, life: 35, max: 6, kmh: 120, look: 'future', lookX: { band: '#00a676' }, desc: '专为唐家湾—拱北—横琴—港珠澳大桥口岸岛长距离高速通勤打造的 120 km/h 节能变频列车' }),
    M({ id: 'mz-lrt-mhi', maps: ['mz'], sys: 'lrt', name: '澳门轻轨「滨海巡航」胶轮车（三菱重工）', short: '滨海巡航 APM', from: 2010, to: 9999, cap: 155, price: 270, ops: 0.88, life: 30, max: 4, kmh: 80, look: 'whiteNew', lookX: { band: '#00a676' }, desc: '澳门轻轨氹仔线原型三菱重工 Ocean Cruiser 全自动无人驾驶胶轮列车，转弯灵活、静音亲海' }),
    M({ id: 'mz-lrt-next', maps: ['mz'], sys: 'lrt', name: '澳门轻轨横琴线新一代胶轮车', short: '横琴线 APM', from: 2021, to: 9999, cap: 170, price: 295, ops: 0.82, life: 35, max: 4, kmh: 80, look: 'future', lookX: { band: '#f5b800' }, desc: '配合妈阁跨海、横琴海底隧道与石排湾支线升级的新一代全自动胶轮轻轨列车' }),
    // 洛杉矶（社区扩展）：红/紫线 Breda A650 与 HR4000 重型地铁、蓝/绿/金/博览/K 线 P865/P2000/P2550/P3010 现代轻轨车
    M({ id: 'la-a650', maps: ['la'], name: '洛杉矶地铁 Breda A650 重型车（红/紫线）', short: 'Breda A650', from: 1980, to: 2024, cap: 265, price: 440, ops: 0.96, life: 35, max: 6, kmh: 110, look: 'steel', lookX: { band: '#e4002b' }, desc: 'LA Metro 红线与紫线重型地下地铁的经典不锈钢 6 节第三轨列车，高速穿行好莱坞山与威尔希尔走廊' }),
    M({ id: 'la-hr4000', maps: ['la'], name: '洛杉矶地铁 HR4000 新一代重型车（中车）', short: 'HR4000', from: 2022, to: 9999, cap: 290, price: 485, ops: 0.83, life: 35, max: 6, kmh: 115, look: 'future', lookX: { band: '#a05da5' }, desc: '面向紫线西延 UCLA 与 2028 无车奥运打造的全新不锈钢重型地铁列车，静音节能且运量更高' }),
    M({ id: 'la-p865', maps: ['la'], sys: 'lrt', name: '洛杉矶蓝线初代轻轨车（日本车辆 P865）', short: '蓝线 P865', from: 1985, to: 2012, cap: 200, price: 285, ops: 0.96, life: 30, max: 3, kmh: 90, look: 'steel', lookX: { band: '#0072bc' }, desc: '1990 年蓝线通车时结束洛杉矶无轨时代的高地板铰接轻轨车，三节重联飞驰长滩与市中心' }),
    M({ id: 'la-p2000', maps: ['la'], sys: 'lrt', name: '洛杉矶西门子 P2000 现代轻轨车', short: '西门子 P2000', from: 1998, to: 2018, cap: 215, price: 320, ops: 0.91, life: 30, max: 3, kmh: 90, look: 'steel', lookX: { band: '#58a618' }, desc: '广泛投入绿线与蓝线的高速铰接轻轨列车，适应洛杉矶高速中间带长站距快速奔跑' }),
    M({ id: 'la-p2550', maps: ['la'], sys: 'lrt', name: '洛杉矶安萨尔多 P2550 轻轨车', short: 'P2550 轻轨', from: 2008, to: 2024, cap: 225, price: 340, ops: 0.88, life: 35, max: 3, kmh: 90, look: 'whiteNew', lookX: { band: '#fdb913' }, desc: '专为金线帕萨迪纳与东洛杉矶延伸引进的不锈钢轻轨车，醒目的橙黄加州涂装' }),
    M({ id: 'la-p3010', maps: ['la'], sys: 'lrt', name: '洛杉矶近畿车辆 P3010 新一代轻轨车', short: 'P3010 轻轨', from: 2016, to: 9999, cap: 235, price: 365, ops: 0.83, life: 35, max: 3, kmh: 90, look: 'whiteNew', lookX: { band: '#ff6600' }, desc: 'LA Metro 规模最大的现役现代轻轨车队，服务博览线圣莫尼卡、区域联通与 K 线 LAX 机场线' }),
    // 洛阳（社区扩展）：1/2 号线牡丹 B 型车与龙门伊滨 100 km/h 快线车
    M({ id: 'ly-b1', maps: ['ly'], name: '洛阳地铁 1 号线牡丹红 B 型车', short: '洛阳 1 号线 B 型', from: 2000, to: 9999, cap: 255, price: 370, ops: 0.90, life: 35, max: 6, kmh: 80, look: 'whiteNew', lookX: { band: '#e4002b' }, desc: '中车南京浦镇洛阳基地本土制造的 6 节不锈钢 B 型车，流线车头融入牡丹红与隋唐纹样' }),
    M({ id: 'ly-b2', maps: ['ly'], name: '洛阳地铁 2 号线 B 型车', short: '洛阳 2 号线 B 型', from: 2012, to: 9999, cap: 260, price: 390, ops: 0.86, life: 35, max: 6, kmh: 80, look: 'paint', lookX: { band: '#0072bc' }, desc: '面向跨洛河、串联洛阳火车站与龙门高铁站南北走廊的节能 6 节 B 型列车' }),
    M({ id: 'ly-fast', maps: ['ly'], name: '洛阳龙门伊滨 100 km/h 快线车', short: '龙门伊滨快线', from: 2018, to: 9999, cap: 265, price: 425, ops: 0.83, life: 35, max: 6, kmh: 100, look: 'future', lookX: { band: '#009e49' }, desc: '最高 100 km/h 的市域快线 B 型车，高效衔接老城、洛南、伊滨新城与北郊机场' }),
    // 郑州（社区扩展）：1/2 号线 B 型车、5 号环线大运量 A 型车、GoA4 全自动 A 型车与 140 km/h 航空港市域快线车
    M({ id: 'zz-b1', maps: ['zz'], name: '郑州地铁 1/2 号线 B 型车', short: '郑州 B 型', from: 2000, to: 9999, cap: 255, price: 375, ops: 0.90, life: 35, max: 6, kmh: 80, look: 'whiteNew', lookX: { band: '#d62828' }, desc: '中原首条地铁 1 号线与 2 号线主力 6 节不锈钢 B 型车，承担二七广场与郑东 CBD 骨干通勤' }),
    M({ id: 'zz-a5', maps: ['zz'], name: '郑州地铁 5 号环线大运量 A 型车', short: '5 号环线 A 型', from: 2012, to: 9999, cap: 315, price: 430, ops: 0.86, life: 35, max: 6, kmh: 80, look: 'paint', lookX: { band: '#009e49' }, desc: '专为中原第一大环线 5 号线打造的大运量 6 节 A 型车，高效应对郑州东站与主城密集换乘' }),
    M({ id: 'zz-auto', maps: ['zz'], name: '郑州地铁新一代 GoA4 全自动 A 型车', short: '郑州全自动 A 型', from: 2020, to: 9999, cap: 320, price: 460, ops: 0.81, life: 35, max: 6, kmh: 80, look: 'future', lookX: { band: '#f39800' }, desc: '面向主城加密与防汛韧性升级打造的新一代 GoA4 全自动无人驾驶 6 节 A 型列车' }),
    M({ id: 'zz-rapid', maps: ['zz'], sys: 'rapid', name: '郑州航空港 / 郑许 140 km/h 市域快线车', short: '航空港市域快车', from: 2017, to: 9999, cap: 245, price: 455, ops: 0.85, life: 35, max: 6, kmh: 140, look: 'future', lookX: { band: '#0072bc' }, desc: '最高 140 km/h 的市域快线交流列车，半小时贯通主城、新郑国际机场 T2 与国家级航空港区' }),
    // 呼和浩特（社区扩展）：高寒防冻 1/2 号线 B 型车与敕勒川空港快线车
    M({ id: 'hh-b1', maps: ['hh'], name: '呼和浩特地铁 1 号线高寒 B 型车', short: '草原红 B 型', from: 2000, to: 9999, cap: 255, price: 380, ops: 0.90, life: 35, max: 6, kmh: 80, look: 'whiteNew', lookX: { band: '#d62828' }, desc: '针对塞外零下二十余度严寒打造的高寒 6 节 B 型车，草原红腰带奔驰于新华大街东西走廊' }),
    M({ id: 'hh-b2', maps: ['hh'], name: '呼和浩特地铁 2 号线青城蓝防寒车', short: '青城蓝 B 型', from: 2015, to: 9999, cap: 260, price: 400, ops: 0.86, life: 35, max: 6, kmh: 80, look: 'paint', lookX: { band: '#0072bc' }, desc: '配备全车电加热玻璃与节能牵引的南北线防寒 6 节 B 型列车，畅通呼和浩特站与内大南校区' }),
    M({ id: 'hh-fast', maps: ['hh'], name: '敕勒川空港 100 km/h 快线车', short: '敕勒川快线', from: 2020, to: 9999, cap: 265, price: 430, ops: 0.83, life: 35, max: 6, kmh: 100, look: 'future', lookX: { band: '#009e49' }, desc: '最高 100 km/h 的高寒快线列车，兼顾呼和浩特东站、白塔机场、伊利健康谷与西南盛乐新机场门户' }),
    // 太原（社区扩展）：大运量龙城 A 型车、2 号线全自动 GoA4 A 型车与汾河空铁快线车
    M({ id: 'ty-a1', maps: ['ty'], name: '太原龙城大运量 A 型地铁车', short: '太原 A 型', from: 2000, to: 9999, cap: 310, price: 410, ops: 0.90, life: 35, max: 6, kmh: 80, look: 'whiteNew', lookX: { band: '#0088a8' }, desc: '适配太原南北狭长河谷大客流的 6 节大运量 A 型车，高效承担迎泽大街跨汾河与太原双站通勤' }),
    M({ id: 'ty-a2-auto', maps: ['ty'], name: '太原地铁 2 号线 GoA4 全自动 A 型车', short: '2 号线全自动', from: 2015, to: 9999, cap: 315, price: 445, ops: 0.84, life: 35, max: 6, kmh: 80, look: 'future', lookX: { band: '#d62828' }, desc: '山西首条全自动无人驾驶地铁同款 6 节 A 型列车，红白龙城涂装纵贯尖草坪、大南门与长风街' }),
    M({ id: 'ty-fast', maps: ['ty'], name: '太原汾河空铁 100 km/h 快线车', short: '汾河空铁快车', from: 2020, to: 9999, cap: 295, price: 460, ops: 0.82, life: 35, max: 6, kmh: 100, look: 'paint', lookX: { band: '#e68a00' }, desc: '最高 100 km/h 的大运量快速列车，连接下元、太原站、太原南站与双跑道武宿国际机场' }),
    // 徐州（社区扩展）：1/2 号线彭城 B 型车、3 号线节能 B 型车与 6 号线 GoA4 全自动 B 型车
    M({ id: 'xz-b1', maps: ['xz'], name: '徐州地铁 1/2 号线彭城 B 型车', short: '彭城 B 型', from: 2000, to: 9999, cap: 255, price: 370, ops: 0.90, life: 35, max: 6, kmh: 80, look: 'whiteNew', lookX: { band: '#d62828' }, desc: '淮海经济区首通地铁采用的 6 节不锈钢 B 型车，串联彭城广场、徐州站、徐州东站与大龙湖新城区' }),
    M({ id: 'xz-b3', maps: ['xz'], name: '徐州地铁 3 号线节能 B 型车', short: '徐州 3 号线 B 型', from: 2015, to: 9999, cap: 260, price: 395, ops: 0.86, life: 35, max: 6, kmh: 80, look: 'paint', lookX: { band: '#0072bc' }, desc: '配备永磁节能牵引的 6 节 B 型列车，承担老站南下铜山高新区与金山桥徐工基地大客流' }),
    M({ id: 'xz-b6-auto', maps: ['xz'], name: '徐州地铁 6 号线 GoA4 全自动 B 型车', short: '6 号线全自动', from: 2021, to: 9999, cap: 265, price: 430, ops: 0.82, life: 35, max: 6, kmh: 80, look: 'future', lookX: { band: '#9b2c84' }, desc: '面向大龙湖新城区直连徐州东站打造的 GoA4 全自动无人驾驶 6 节节能 B 型列车' }),
    // 石家庄（社区扩展）：大运量 6A 列车、2 号线新一代 A 型车与 4/5 号线 GoA4 全自动 A 型车
    M({ id: 'sj-a1', maps: ['sj'], name: '石家庄地铁 1/3 号线大运量 6A 列车', short: '石家庄 6A 车', from: 2000, to: 9999, cap: 310, price: 410, ops: 0.90, life: 35, max: 6, kmh: 80, look: 'whiteNew', lookX: { band: '#d62828' }, desc: '宽敞高载客的 6 节 A 型省会主力车，高效承担中山路东西轴、石家庄新客站与跨滹沱河客流' }),
    M({ id: 'sj-a2', maps: ['sj'], name: '石家庄地铁 2 号线新一代 A 型车', short: '石家庄新 A 型', from: 2015, to: 9999, cap: 315, price: 430, ops: 0.85, life: 35, max: 6, kmh: 80, look: 'paint', lookX: { band: '#2e9e5b' }, desc: '采用轻量化铝合金车体与变频节能牵引的新一代 6A 列车，纵贯铁道大学、北国商城与高铁站' }),
    M({ id: 'sj-a4-auto', maps: ['sj'], name: '石家庄地铁 4/5 号线 GoA4 全自动 A 型车', short: '石家庄全自动 A 型', from: 2021, to: 9999, cap: 320, price: 460, ops: 0.81, life: 35, max: 6, kmh: 80, look: 'future', lookX: { band: '#0072bc' }, desc: '配备智慧运维与 GoA4 全自动无人驾驶系统的旗舰 6A 列车，服务主城加密与正定新区临空走廊' }),
  ];
  // ---------------- 车体型式（v3.6） ----------------
  // 三维列车、应急平面视图与购车侧视图按型式画不同的车体；只是外观，运量、编组、速度、价格与能用的线路仍按车型参数和制式规则。
  // 车队的「一节」是一辆车：car 为这辆车的长度（米），sec 为铰接段数（各段沿轨道分别转弯），w 车宽、h 车身高、floor 车底离轨面的高度（米）；
  // doors 每段车门的位置（占段长的比例）；cab 车头：metro 平头司机室、slope 斜面大窗、round 圆弧大窗、glass 两端整面玻璃（无司机室）、steam 头一辆画成蒸汽机车；
  // panto 车顶受电弓（架空接触网供电），pods 车顶设备舱，rubber 胶轮，decks 双层车厢；tc 两条轨道中心到线路中线的距离（米，三维轨道、站台与列车位置共用）
  const FORM = F.FORM = {
    metro: { car: 20, sec: 1, w: 3.05, h: 3.5, floor: 0.2, doors: [0.3, 0.7], cab: 'metro', tc: 2.4 },   // 地铁电动车（默认）
    lrv: { car: 27, sec: 2, w: 2.65, h: 3.25, floor: 0.6, doors: [0.28, 0.72], cab: 'slope', panto: true, tc: 1.9 },   // 高地板铰接轻轨车：车底露出转向架
    tram: { car: 32, sec: 5, w: 2.55, h: 3.0, floor: 0.3, doors: [0.5], cab: 'round', panto: true, pods: true, tc: 1.65 },   // 低地板多模块有轨电车：车身贴近地面、落地大窗
    apm: { car: 12, sec: 1, w: 2.8, h: 3.0, floor: 0.6, doors: [0.3, 0.7], cab: 'glass', rubber: true, pods: true, tc: 2.1 },   // 胶轮全自动导轨车：短车厢、两端圆弧玻璃
    deck2: { car: 20, sec: 1, w: 3.0, h: 4.3, floor: 0.2, doors: [0.25, 0.75], cab: 'metro', panto: true, decks: 2, tc: 2.4 },   // 双层通勤车
    steam: { car: 14, sec: 1, w: 2.6, h: 3.1, floor: 0.3, doors: [0.5], cab: 'steam', tc: 2.4 },   // 蒸汽机车牵引的木质客车
    // 跨座式单轨（v3.8）：胶轮车骑在一根混凝土轨道梁上，车底的裙板 skirt（米，轨面以下）包住轨道梁两侧；车头为圆弧大窗
    mono: { car: 15, sec: 1, w: 2.9, h: 3.1, floor: 0.9, doors: [0.25, 0.75], cab: 'round', rubber: true, skirt: 0.95, tc: 1.85 },
  };
  for (const k in FORM) FORM[k].id = k;
  // 各车型的车体（按真实车辆，长度与段数为近似值）；没列出的按制式取：轻轨为高地板铰接车，有轨电车为低地板电车，其余为地铁电动车
  const SYS_FORM = { lrt: 'lrv', tram: 'tram', mono: 'mono' };
  const FORM_OF = {
    'hk-lrv1': ['lrv', { car: 20, sec: 1 }], 'hk-lrv2': ['lrv', { car: 20, sec: 1 }], 'hk-lrv-new': ['lrv', { car: 20, sec: 1 }],   // 香港轻铁：单节车身、高地板
    'ld-dlr-p86': ['lrv', { car: 28, panto: false }], 'ld-dlr-b90': ['lrv', { car: 28, panto: false }], 'ld-dlr-b07': ['lrv', { car: 28, panto: false }], 'ld-dlr': ['lrv', { car: 28, panto: false }],   // 码头区轻轨：第三轨供电
    'pa-tfs': ['tram', { car: 29, sec: 3, floor: 0.45, w: 2.3 }], 'pa-citadis302': ['tram', { car: 33, sec: 5, w: 2.4 }], 'pa-citadis402': ['tram', { car: 43, sec: 7, w: 2.4 }],
    'sy-variotram': ['tram', { car: 29, sec: 5 }], 'sy-urbos': ['tram', { car: 33, sec: 5 }], 'sy-citadis': ['tram', { car: 33, sec: 5 }],   // 悉尼轻轨实为低地板电车
    'dl-tram3000': ['tram', { car: 15, sec: 1, floor: 0.5, w: 2.4 }], 'dl-tram-dl6wa': ['tram', { car: 26, sec: 3, w: 2.5 }],   // 大连百年老电车与现代低地板有轨电车
    'sn-tram': ['tram', { car: 30, sec: 3, w: 2.6 }],   // 沈阳浑南现代低地板有轨电车
    'cc-tram54': ['tram', { car: 16, sec: 1, floor: 0.5, w: 2.45 }], 'cc-lrv3': ['tram', { car: 29, sec: 3, w: 2.6 }],   // 长春 54 路百年老电车与 3 号线低地板轻轨电车
    'bs-lrt4': ['apm', {}], 'bs-bgl': ['lrv', { car: 27, sec: 2, panto: false }],   // 釜山 4 号线无人胶轮车与釜山—金海第三轨轻电铁
    'pb-lm68': ['tram', { car: 15, sec: 1, floor: 0.5, w: 2.5 }], 'pb-chizhik': ['tram', { car: 33, sec: 3, w: 2.5 }],   // 圣彼得堡 LM-68M 与金翅雀有轨电车
    'kh-lrt1': ['tram', { car: 34, sec: 5, panto: false }], 'kh-lrt2': ['tram', { car: 33, sec: 5, panto: false }],   // 高雄环状轻轨：全线无架空线超级电容电车
    'cs-maglev1': ['lrv', { car: 16, sec: 1, panto: false, cab: 'round' }], 'cs-maglev2': ['lrv', { car: 16, sec: 1, panto: false, cab: 'round' }],   // 长沙中低速磁浮快车
    'wz-sd1': ['metro', { panto: true }], 'wz-sd2': ['metro', { panto: true }],   // 温州市域铁路 25kV 交流动车组
    'sf-bart-legacy': ['metro', { cab: 'slope', w: 3.2 }], 'sf-bart-fotf': ['metro', { cab: 'round', w: 3.2 }],   // 旧金山 BART 宽轨列车
    'sf-muni-pcc': ['tram', { car: 15, sec: 1, floor: 0.5, w: 2.5 }], 'sf-muni-lrv': ['tram', { car: 23, sec: 2, floor: 0.45, w: 2.65 }], 'sf-muni-s200': ['tram', { car: 23, sec: 2, floor: 0.45, w: 2.65 }],   // 旧金山市场街老电车与 Muni 轻轨
    'cr-alstom': ['metro', { panto: true }], 'cr-lrt': ['lrv', { car: 22, sec: 2, panto: true }],   // 开罗 1 号线受电弓车与新首都轻轨
    'bl-kt4d': ['tram', { car: 19, sec: 2, floor: 0.48, w: 2.2 }], 'bl-flexity': ['tram', { car: 31, sec: 5, w: 2.4 }],   // 柏林 KT4D 与 Flexity 有轨电车
    'rm-mr': ['metro', { panto: true }], 'rm-ma': ['metro', { panto: true }], 'rm-caf': ['metro', { panto: true }], 'rm-c-auto': ['metro', { panto: true, cab: 'glass' }],   // 罗马地铁受电弓车与 C 线无人车
    'rm-tram-stanga': ['tram', { car: 20, sec: 2, floor: 0.48, w: 2.4 }], 'rm-tram-cityway': ['tram', { car: 31, sec: 5, w: 2.4 }],   // 罗马 ATAC 电车
    'is-abb': ['metro', { panto: true }], 'is-auto': ['metro', { panto: true, cab: 'glass' }], 'is-t1-citadis': ['tram', { car: 32, sec: 5, w: 2.65 }],   // 伊斯坦布尔地铁与 T1 电车
    'ts-tram-classic': ['tram', { car: 30, sec: 5, w: 2.65 }], 'ts-tram-tianshui': ['tram', { car: 35, sec: 5, w: 2.65 }],   // 天水藉河与「天水号」五模块低地板有轨电车
    'mz-lrt-mhi': ['apm', {}], 'mz-lrt-next': ['apm', {}],   // 澳门轻轨全自动无人驾驶胶轮列车（三菱重工 Ocean Cruiser）
    'la-p865': ['lrv', { car: 27, sec: 2, panto: true }], 'la-p2000': ['lrv', { car: 27, sec: 2, panto: true }], 'la-p2550': ['lrv', { car: 27, sec: 2, panto: true }], 'la-p3010': ['lrv', { car: 27, sec: 2, panto: true }],   // 洛杉矶 LA Metro 高地板铰接轻轨车队
    'zz-rapid': ['metro', { panto: true }], 'zz-auto': ['metro', { cab: 'glass' }], 'ty-a2-auto': ['metro', { cab: 'glass' }], 'xz-b6-auto': ['metro', { cab: 'glass' }], 'sj-a4-auto': ['metro', { cab: 'glass' }],   // 郑州航空港快车及各地 GoA4 全自动列车
    'sg-cx100': ['apm', {}], 'sg-crystal': ['apm', {}],   // 新加坡轻轨：胶轮全自动车
    'sy-millennium': ['deck2', {}], 'sy-waratah': ['deck2', {}],
    'ld-steam': ['steam', {}],
    'hk-eal-mlr': ['metro', { panto: true }], 'hk-eal-r': ['metro', { panto: true }], 'ld-345': ['metro', { panto: true }],   // 架空接触网供电的通勤电动车
    'pa-mp59': ['metro', { rubber: true }], 'pa-mp89': ['metro', { rubber: true }], 'pa-mp14': ['metro', { rubber: true }],   // 巴黎胶轮地铁
  };
  for (const m of MODELS) { const f = FORM_OF[m.id], id = f ? f[0] : SYS_FORM[m.sys] || 'metro'; m.fm = Object.assign({ id: id }, FORM[id], f && f[1]); }
  F.formOf = function (m) { return (m && m.fm) || FORM.metro; };
  // 各制式未配车时使用默认车体型式。
  F.sysForm = function (line) { const sys = CM.Metro && CM.Metro.sysId ? CM.Metro.sysId(line) : null; return FORM[SYS_FORM[sys]] || FORM.metro; };
  // 一条线路（或正在画的新线）的车体型式：有配属列车按 lineForms；还没配车时按这条线当年会配的本地制式推荐车型，
  // 如新加坡的轻轨新线在配车前就画成胶轮导轨。LF 为 lineForms 的结果（可选，批量查询时复用）
  F.formForLine = function (g, lid, line, LF) {
    if (lid && LF && LF.get(lid)) return LF.get(lid);
    if (!g) return F.sysForm(line);
    const sys = CM.Metro.sysId(line);
    const m = F.recommend(g.mapId, g.clock.y, 0, sys);
    return (m && m.fm) || F.sysForm(line);
  };
  // 建设音效的后缀（v3.6，sound.js）：有轨电车、轻轨、胶轮车各有一套落站、铺轨与通车的声音，地铁类沿用原来的
  F.sfxOf = function (fm) { return fm && (fm.id === 'tram' || fm.id === 'lrv' || fm.id === 'apm') ? '_' + fm.id : fm && fm.id === 'mono' ? '_apm' : ''; };   // 跨座式单轨（胶轮）沿用胶轮车的声音
  F.lineForms = function (g) {
    const cnt = new Map(), out = new Map(); if (!g || !g.fleet) return out;
    for (const t of g.fleet.trains) { let c = cnt.get(t.line); if (!c) cnt.set(t.line, c = new Map()); c.set(t.model, (c.get(t.model) || 0) + 1); }
    cnt.forEach(function (c, lid) { let best = null, bn = 0; c.forEach(function (n, id) { if (n > bn) { bn = n; best = id; } }); if (best) out.set(lid, F.model(best).fm); });
    return out;
  };
  // 始终保留原文，交给共享翻译层显示，切换语言后可恢复且不改存档。
  F.nameOf = function (m) { return m.name; };
  F.shortOf = function (m) { return m.short; };
  F.descOf = function (m) { return m.desc; };
  const BY = new Map(MODELS.map(function (m) { return [m.id, m]; }));
  F.model = function (id) { return BY.get(id) || BY.get('gen-a'); };
  const systemConfig = mapId => CM.MAPS?.[mapId]?.cfg.systems;
  F.sysOk = function (mapId, model, sys) {
    const S = systemConfig(mapId);
    return !S || sys == null || (model.sys || S.def) === sys;
  };
  const forMap = (m, mapId, sys) => (!m.maps || m.maps.includes(mapId)) && F.sysOk(mapId, m, sys);
  // 车辆段显示同城全部车型，配属时按线路制式筛选。
  F.available = function (mapId, y, sys) {
    return MODELS.filter(m => y >= m.from && y <= m.to && forMap(m, mapId, sys)).sort((a, b) => (a.maps ? 0 : 1) - (b.maps ? 0 : 1) || b.from - a.from);
  };
  F.upcoming = function (mapId, y, sys) {
    return MODELS.filter(m => m.from > y && forMap(m, mapId, sys)).sort((a, b) => a.from - b.from || (a.maps ? 0 : 1) - (b.maps ? 0 : 1));
  };
  F.recommend = function (mapId, y, need, sys) {
    sys ??= systemConfig(mapId)?.def;
    const a = F.available(mapId, y, sys);
    if (need > 80) { const fast = a.find(m => m.kmh >= need && !m.id.startsWith('gen-rapid')) || a.find(m => m.kmh >= need); if (fast) return fast; }
    return a.find(m => !m.fastStock) || F.eraModel(mapId, y, sys);
  };
  // 购车排序保存在车队内。同一存档的不同制式各有自己的顺序。
  function orderKey(sys) {
    return sys || CFG.systems?.def || 'metro';
  }
  F.buyList = function (g, need, sys) {
    const y = g.clock.y;
    sys ??= CFG.systems?.def;
    if (sys && !CM.Metro.sysOpen(sys, y)) return [];
    const list = F.available(g.mapId, y, sys).filter(m => !(need > 80) || m.kmh >= need);
    const order = g.fleet?.buyOrder?.[orderKey(sys)];
    if (!Array.isArray(order) || !order.length) return list;
    const ranks = new Map(order.map((id, i) => [id, i]));
    return list.sort((a, b) => (ranks.get(a.id) ?? order.length) - (ranks.get(b.id) ?? order.length));
  };
  F.purchaseFor = function (g, rt) {
    const sys = rt.sys ?? CM.Metro.sysId(g.net.lines[rt.lineId]);
    return F.buyList(g, rt.kmh, sys)[0];
  };
  F.setBuyOrder = function (g, sys, jx, ids) {
    const fl = g.fleet, key = orderKey(sys);
    const choices = new Set(F.buyList(g, 0, sys).map(m => m.id));
    const sorted = [...new Set(ids)].filter(id => choices.has(id));
    if (!fl.buyOrder || typeof fl.buyOrder !== 'object' || Array.isArray(fl.buyOrder)) fl.buyOrder = {};
    if (sorted.length) fl.buyOrder[key] = sorted;
    else delete fl.buyOrder[key];
    // 使尚未确认的报价失效，已在运营的配车不受影响。
    fl.ver++;
    if (g.draft) g.invalidatePrediction();
    g.touch();
  };
  F.speedOpen = function (mapId, y, kmh, sys) {
    const S = systemConfig(mapId);
    sys ??= S?.def;
    const max = S?.[sys]?.maxKmh || 160;
    if (kmh > max) return { ok: false, year: null, hidden: true };
    if (kmh <= 80 || F.available(mapId, y, sys).some(m => m.kmh >= kmh)) return { ok: true };
    const later = F.upcoming(mapId, y, sys).find(m => m.kmh >= kmh);
    return { ok: false, year: later?.from ?? null };
  };
  F.eraModel = function (mapId, y, sys) {
    sys ??= systemConfig(mapId)?.def;
    const a = F.available(mapId, y, sys).find(m => !m.fastStock);
    if (a) return a;
    const own = MODELS.filter(m => !m.fastStock && forMap(m, mapId, sys)).sort((a, b) => b.from - a.from);
    return own.find(m => m.from <= y) || (sys && sys !== systemConfig(mapId)?.def ? own.at(-1) : null) || BY.get('gen-early');
  };
  const tooSlow = (t, rt) => rt.kmh > 80 && F.model(t.model).kmh < rt.kmh;
  const systemFit = (g, t, rt) => F.sysOk(g.mapId, F.model(t.model), rt.sys);
  // 价格：每节价格 × 节数 × 本城造价水平 × 当年造价指数
  const scale = function () { return (CFG.cost.station.underground.M || 25000) / 25000; };
  F.price = function (g, m, cars, y) { return m.price * cars * scale() * g.econ.costIndex(y || g.clock.y); };
  const ageY = function (g, t) { return Math.max(0, (g.ym() - (t.bought || g.ym())) / 12); };
  F.age = ageY;
  // 残值：买价的 75% 起，按设计寿命直线折旧，最低 8%（买了马上卖也要损失约四分之一）
  F.residual = function (g, t) { const m = F.model(t.model); return (t.cost || 0) * Math.max(0.08, 0.75 * (1 - ageY(g, t) / m.life)); };
  F.opsF = function (g, t) { const m = F.model(t.model); return m.ops * (ageY(g, t) > m.life ? 1.25 : 1); };
  F.capOf = function (t) { return F.model(t.model).cap * t.cars; };

  // ---------------- 交路（线路的运营方向）与车队计划 ----------------
  // 普通线路与支线：每条路线一个全程交路（以终点站标识）；环线：顺行 cw、逆行 ccw 两个交路；玩家加开的交路以 v 开头（环线另带方向）
  F.svcId = function (rt, d) { if (rt.svc) return rt.loop ? rt.svc + (d ? ':ccw' : ':cw') : rt.svc; return rt.loop ? (d ? 'ccw' : 'cw') : rt.stIds[rt.stIds.length - 1]; };
  F.svcName = function (rt, d) { return rt.loop ? rt.label + (d ? '（逆行）' : '（顺行）') : rt.label; };
  const routesOfLine = function (C) { const m = new Map(); C.routes.forEach(function (rt, r) { let a = m.get(rt.lineId); if (!a) m.set(rt.lineId, a = []); a.push(r); }); return m; };
  // 列车所在的交路：环线按方向；其他按终点站，终点改了（延长）就找经过原终点的路线，再找不到视为失去交路，退回车辆段
  const placeOf = function (C, rs, t, merges) {
    const r0 = C.routes[rs[0]];
    // 加开的交路：交路已取消时列车回到本线的全程交路
    if (t.svc && /^v\d/.test(t.svc)) {
      const key = t.svc.split(':')[0];
      for (const r of rs) if (C.routes[r].svc === key) return { r: r, d: t.svc.slice(-3) === 'ccw' ? 1 : 0 };
      return { r: rs[0], d: 0 };
    }
    if (r0.loop) return { r: rs[0], d: t.svc === 'ccw' ? 1 : 0 };
    if (t.svc) {
      const sid = merges?.[t.svc] || t.svc;
      for (const r of rs) { const s = C.routes[r].stIds; if (!C.routes[r].svc && s[s.length - 1] === sid) return { r: r, d: 0 }; }
      for (const r of rs) if (!C.routes[r].svc && C.routes[r].stIds.includes(sid)) return { r: r, d: 0 };
      return null;
    }
    return { r: rs[0], d: 0 };
  };
  // 手动时刻表属于交路，即使该交路未配车也要随终点变更。
  const remapSchedules = function (C, rs, schedules, merges) {
    if (!schedules || !rs) return schedules;
    const active = new Set();
    for (const r of rs) {
      const rt = C.routes[r];
      active.add(F.svcId(rt, 0));
      if (rt.loop) active.add(F.svcId(rt, 1));
    }
    const remapped = {};
    for (const svc of active) if (schedules[svc]) remapped[svc] = schedules[svc];
    for (const svc of Object.keys(schedules)) {
      if (active.has(svc) || /^v\d/.test(svc)) continue;
      const pos = placeOf(C, rs, { svc: svc }, merges);
      if (!pos) continue;
      const id = F.svcId(C.routes[pos.r], pos.d);
      if (!remapped[id]) remapped[id] = schedules[svc].slice();
    }
    return remapped;
  };
  const manualSchedules = function (C, byLine, ops, merges) {
    const schedules = new Map();
    for (const [lid, rs] of byLine) {
      const o = ops[lid];
      if (o && o.mode === 'manual') schedules.set(lid, remapSchedules(C, rs, o.n, merges) || {});
    }
    return schedules;
  };
  // 最低服务水平所需的列车（早高峰）：按周转时间
  F.floorNeed = function (rt) { return Math.max(1, Math.ceil(CM.Model.serviceFloor(rt, 0) * rt.cycleSec / 3600 - 1e-6)); };
  const cache = new WeakMap();
  // 线网 net 各路线的车队计划：avail 各方向可用列车数，cap / cars / opsF 平均定员、编组与成本系数，units 各方向的列车（画面用），
  // manual 手动模式各方向各时段投入数，blocked 编组超过站台长度、不能上线的列车数。草案线网（预测）按随线配车补足最低需要
  F.plan = function (g, net) {
    const fl = g.fleet; if (!fl || !net || !net.C) return null;
    const hit = cache.get(net); if (hit && hit.ver === fl.ver && hit.ym === g.ym()) return hit.plan;
    const C = net.C, merges = C.net.stationMerges, byLine = routesOfLine(C), manual = manualSchedules(C, byLine, fl.ops, merges);
    const draftAdds = g.draft && C.net === g.draft.net ? g.draftEval().fleetAdd : null;
    const extra = new Map();
    for (const a of draftAdds || []) extra.set(a.line + ':' + a.svc, a);
    const byId = draftAdds && draftAdds.length ? new Map(fl.trains.map(function (t) { return [t.id, t]; })) : null;
    const plan = C.routes.map(function (rt) { return { avail: [0, 0], units: [[], []], cap: rt.cap, cars: rt.cars, opsF: rt.opsK || 1, manual: null, blocked: 0, slow: 0, floor: F.floorNeed(rt) }; });
    for (const t of fl.trains) {
      if (!t.line) continue; const rs = byLine.get(t.line); if (!rs) continue;
      const pos = placeOf(C, rs, t, merges); if (!pos) continue;
      const rt = C.routes[pos.r], fp = plan[pos.r];
      if (t.cars > rt.cars || !systemFit(g, t, rt)) { fp.blocked++; continue; }
      if (tooSlow(t, rt)) { fp.slow++; continue; }
      fp.units[pos.d].push({ id: t.id, m: F.model(t.model), cars: t.cars, cap: F.capOf(t), ops: F.opsF(g, t) });
    }
    C.routes.forEach(function (rt, r) {
      const fp = plan[r], nd = rt.loop ? 2 : 1;
      let n = 0, cap = 0, cars = 0, ops = 0;
      for (let d = 0; d < nd; d++) {
        fp.units[d].sort(function (a, b) { return b.cap - a.cap; });
        fp.avail[d] = fp.units[d].length;
        for (const u of fp.units[d]) { n++; cap += u.cap; cars += u.cars; ops += u.ops; }
        const a = extra.get(rt.lineId + ':' + F.svcId(rt, d));
        if (!a) continue;
        for (const id of a.use) {
          const t = byId.get(id);
          fp.avail[d]++; n++; cap += F.capOf(t); cars += t.cars; ops += F.opsF(g, t);
        }
        if (a.buy) {
          const m = F.model(a.model);
          fp.avail[d] += a.buy; n += a.buy; cap += a.buy * m.cap * a.cars; cars += a.buy * a.cars; ops += a.buy * m.ops;
        }
      }
      if (nd === 1) { fp.avail[1] = fp.avail[0]; fp.units[1] = fp.units[0]; }
      if (n) { fp.cap = cap / n; fp.cars = cars / n; fp.opsF = ops / n * (rt.opsK || 1); }
      const schedules = manual.get(rt.lineId);
      if (schedules) {
        fp.manual = [0, 1].map(function (d) { const s = schedules[F.svcId(rt, rt.loop ? d : 0)]; return [0, 1, 2, 3].map(function (p) { return s && s[p] != null ? Math.min(s[p], fp.avail[d]) : fp.avail[d]; }); });
      }
    });
    cache.set(net, { ver: fl.ver, ym: g.ym(), plan: plan });
    return plan;
  };
  // 车队变化：版本加一、模拟立即按新的列车数重算频率与费用、界面刷新
  const changed = function (g) {
    g.fleet.ver++;
    g.model.applyFleet();
    if (g.draft) g.invalidatePrediction();
    g.touch();
    g.emit('fleet');
  };
  F.changed = changed;
  const newTrain = function (g, mdl, cars, cost, line, svc, bought) {
    const fl = g.fleet, t = { id: 'T' + (fl.seq++), model: mdl.id, cars: cars, bought: bought == null ? g.ym() : bought, cost: Math.round(cost), line: line || null, svc: svc || null };
    fl.trains.push(t); return t;
  };

  // ---------------- 建立车队（新局开局的既有线路、旧存档） ----------------
  // 按当前各时段实际发车所需的列车再留一成备用（至少 1 列），车型取线路开通年代的车型，视为已有资产（不扣钱）
  F.ensure = function (g, isNew = true) {
    if (!g || g.preview) return;
    const bootstrap = !g.fleet;
    if (bootstrap) {
      g.fleet = { v: 1, ver: 1, seq: 1, trains: [], ops: {}, note: {}, autoAlloc: !!isNew, autoBuy: !!isNew };
      const net = g.model.net, C = net && net.C, res = g.model.results || g.model.ctxs;
      if (C) C.routes.forEach(function (rt, r) {
        const built = (CM.Agents && CM.Agents.lineBuiltYear(g.net, rt.lineId)) || CFG.START.y, by = Math.max(built, g.clock.y - 25), m0 = g.net.lines[rt.lineId] && g.net.lines[rt.lineId].model0, mdl = (m0 && MODELS.find(function (x) { return x.id === m0; })) || F.eraModel(g.mapId, by, rt.sys), cars = Math.min(rt.cars, mdl.max);
        for (let d = 0; d < (rt.loop ? 2 : 1); d++) {
          let f = 0; for (const dt of ['wd', 'we']) for (const P of res[dt].per) if (P && P.freq && P.freq.length === C.routes.length) f = Math.max(f, P.freqDir && P.freqDir.length === 2 * C.routes.length ? P.freqDir[2 * r + d] : P.freq[r]);
          const need = Math.max(F.floorNeed(rt), Math.ceil(f * rt.cycleSec / 3600 - 1e-6)), n = need + Math.max(1, Math.round(need * 0.1));
          for (let i = 0; i < n; i++) newTrain(g, mdl, cars, F.price(g, mdl, cars, by), rt.lineId, F.svcId(rt, d), U.ymIndex(by, 1));
        }
      });
    }
    const beforeSync = g.fleet.ver;
    F.sync(g);
    g.model.fleetSource = function (net) { return F.plan(g, net); };
    if (bootstrap || g.fleet.ver !== beforeSync) g.model.applyFleet();
  };
  // 旧档接管时没有适配车型：只修正接管当月按旧推荐买入、导致整条线无车可跑的车队。
  F.repairTakeoverFleet = function (g) {
    const C = g.compiled, fl = g.fleet, taken = new Map();
    if (!fl || !C) return 0;
    for (const s of Object.values(g.net.segments)) {
      if (!s.tk || s.tk !== g.net.lines[s.line]?.tk || !s.built) continue;
      const at = U.ymIndex(s.built[0], s.built[1]);
      if (!taken.has(s.line) || at < taken.get(s.line)) taken.set(s.line, at);
    }
    let repaired = 0;
    for (const [lid, at] of taken) {
      const routes = C.routes.filter(function (rt) { return rt.lineId === lid; });
      if (!routes.length || routes[0].kmh <= 80) continue;
      const speed = routes[0].kmh, y = Math.floor(at / 12);
      const models = F.available(g.mapId, y, routes[0].sys), legacy = models.filter(function (m) { return !m.fastStock; });
      if (!legacy.length || legacy.some(function (m) { return m.kmh >= speed; })) continue;
      const replacement = models.find(function (m) { return m.fastStock && m.kmh >= speed; });
      if (!replacement) continue;
      const trains = fl.trains.filter(function (t) { return t.line === lid; });
      if (trains.some(function (t) { return F.model(t.model).kmh >= speed && routes.some(function (rt) { return rt.cars >= t.cars; }); })) continue;
      for (const t of trains) {
        if (t.bought !== at || t.model !== legacy[0].id || t.cars > replacement.max) continue;
        t.model = replacement.id;
        repaired++;
      }
    }
    if (repaired) fl.ver++;
    return repaired;
  };
  // 拆除线路后车队整理：线路已不存在的列车回到车辆段
  F.sync = function (g, merges) {
    const fl = g.fleet; if (!fl) return 0; let n = 0, remapped = false;
    const C = g.compiled, byLine = routesOfLine(C);
    for (const lid in fl.ops) {
      if (!g.net.lines[lid]) { delete fl.ops[lid]; continue; }
      const o = fl.ops[lid], prev = o.n, next = remapSchedules(C, byLine.get(lid), prev, merges);
      if (next && (Object.keys(next).length !== Object.keys(prev).length || Object.keys(next).some(function (svc) { return next[svc] !== prev[svc]; }))) {
        o.n = next;
        remapped = true;
      }
    }
    for (const t of fl.trains) {
      if (!t.line) continue;
      const rs = byLine.get(t.line), pos = rs && placeOf(C, rs, t, merges);
      if (!g.net.lines[t.line] || !pos || !systemFit(g, t, C.routes[pos.r])) { t.line = null; t.svc = null; n++; continue; }
      const svc = F.svcId(C.routes[pos.r], pos.d);
      if (svc !== t.svc) { t.svc = svc; remapped = true; }
    }
    if (n || remapped) fl.ver++;
    if (n) g.logEvent({ tag: '运营', title: n + ' 列列车回到车辆段', desc: '线路调整后没有归属的列车停入车辆段，可以调往其他线路或出售。' });
    return n;
  };

  // ---------------- 随线配车（草案） ----------------
  // 新线与延长后，各交路的列车补到早高峰最低服务水平所需：先用车辆段闲置（及因拆除、贯通而空出）的列车，不够再按购车优先级购买，费用计入建设
  F.draftExtra = function (g, ev) {
    const fl = g.fleet; if (!fl || !g.draft || !ev) return;
    const C = g.draftCompiled(); if (!C) return;
    const merges = C.net.stationMerges, byLine = routesOfLine(C), manual = manualSchedules(C, byLine, fl.ops, merges);
    const y = g.clock.y, have = C.routes.map(function () { return [0, 0]; }), before = new Map();
    for (const rt of g.compiled.routes) {
      if (rt.svc) continue;
      const svc = F.svcId(rt, 0), survivor = merges?.[svc] || svc, key = rt.lineId + ':' + survivor;
      if (svc === survivor || !before.has(key)) before.set(key, rt);
    }
    const idle = [], onSvc = new Set();   // onSvc：有列车跑在加开交路上的线路，全程交路可以不配车
    for (const t of fl.trains) {
      const rs = t.line && byLine.get(t.line);
      if (!rs) { idle.push(t); continue; }
      const pos = placeOf(C, rs, t, merges); if (!pos) { idle.push(t); continue; }
      const rt = C.routes[pos.r];
      if (t.cars <= rt.cars && systemFit(g, t, rt) && !tooSlow(t, rt)) { have[pos.r][pos.d]++; if (rt.svc) onSvc.add(t.line); }
    }
    const adds = []; let total = 0;
    C.routes.forEach(function (rt, r) {
      if (rt.svc || onSvc.has(rt.lineId)) return;   // 随线配车只补全程交路
      const old = before.get(rt.lineId + ':' + F.svcId(rt, 0));
      const floor = F.floorNeed(rt);
      if (old && rt.cars === old.cars && rt.kmh === old.kmh && rt.sys === old.sys && floor === F.floorNeed(old) && rt.loop === old.loop
        && rt.stIds.length === old.stIds.length && rt.stIds.every(function (id, i) { return id === (merges?.[old.stIds[i]] || old.stIds[i]); })) return;
      const mdl = F.purchaseFor(g, rt);
      for (let d = 0; d < (rt.loop ? 2 : 1); d++) {
        const svc = F.svcId(rt, d), schedules = manual.get(rt.lineId), periods = schedules && schedules[svc];
        if (periods && [0, 1, 2, 3].every(function (p) { return periods[p] === 0; })) continue;
        let short = floor - have[r][d]; if (short <= 0) continue;
        const use = [];
        for (let i = idle.length - 1; i >= 0 && short > 0; i--) if (idle[i].cars <= rt.cars && systemFit(g, idle[i], rt) && !tooSlow(idle[i], rt)) { use.push(idle[i].id); idle.splice(i, 1); short--; }
        if (short && !mdl) {
          ev.conflicts.push({ type: 'fleet', kind: 'line', ref: rt.lineId, msg: rt.label + ' · 本年没有满足要求的车型', how: '请调整线路速度或调入适用的闲车。', fixes: [] });
          continue;
        }
        const cars = Math.min(rt.cars, mdl?.max ?? rt.cars), cost = short > 0 ? F.price(g, mdl, cars, y) * short : 0;
        adds.push({ line: rt.lineId, svc: svc, name: F.svcName(rt, d), use: use, buy: short, model: mdl?.id, cars: cars, cost: cost });
        total += cost;
      }
    });
    ev.fleetAdd = adds;
    for (const a of adds) {
      if (a.cost > 0.5) { ev.items.push({ kind: 'construction', label: '随线配属列车 · ' + a.name + '：' + a.buy + ' 列（' + F.model(a.model).short + ' ' + a.cars + ' 节）', amount: a.cost, ref: a.line }); }
      if (a.use.length) ev.notes = (ev.notes || []).concat(['调用闲置列车 ' + a.use.length + ' 列给 ' + a.name]);
    }
    ev.total += total; ev.byKind.construction += total;
  };
  F.applyAdd = function (g, adds) {
    if (!g.fleet || !adds) return;
    for (const a of adds) {
      for (const id of a.use) { const t = g.fleet.trains.find(function (x) { return x.id === id; }); if (t) { t.line = a.line; t.svc = a.svc; } }
      const m = F.model(a.model), each = a.buy > 0 ? a.cost / a.buy : 0;
      for (let i = 0; i < a.buy; i++) newTrain(g, m, a.cars, each, a.line, a.svc);
    }
  };

  // ---------------- 玩家操作 ----------------
  F.buy = function (g, lid, svc, modelId, cars, n, quiet, batch = false) {
    const m = F.model(modelId), y = g.clock.y;
    if (y < m.from || y > m.to || (m.maps && m.maps.indexOf(g.mapId) < 0)) return { error: F.nameOf(m) + ' 现在买不到' };
    if (lid && g.net.lines[lid] && !F.sysOk(g.mapId, m, CM.Metro.sysId(g.net.lines[lid]))) return { error: '列车与线路制式不兼容' };
    if (cars > m.max) return { error: F.shortOf(m) + ' 最长 ' + m.max + ' 节' };
    const cost = F.price(g, m, cars, y) * n;
    if (!g.econ.isFree() && !g.econ.canAffordBuild(cost)) return { error: '资金不足：需要 ' + U.fmtMoney(cost) };
    g.econ.spendBuild({ construction: cost }, '购置列车：' + m.short + ' ' + cars + ' 节 × ' + n + ' 列', { y: y, m: g.clock.m, d: g.clock.d }, true);
    for (let i = 0; i < n; i++) newTrain(g, m, cars, cost / n, lid, svc);
    if (!quiet) g.logEvent({ tag: '运营', title: '购置列车：' + m.short + ' × ' + n, desc: (lid && g.net.lines[lid] ? '配属 ' + g.net.lines[lid].name + '，' : '停入车辆段，') + cars + ' 节编组，共 ' + U.fmtMoney(cost) + '。' });
    if (!batch) changed(g);  // 自动购车全部交路处理完后只更新一次车队和交通
    return { ok: true, cost: cost };
  };
  F.sell = function (g, ids) {
    let v = 0, n = 0;
    g.fleet.trains = g.fleet.trains.filter(function (t) { if (ids.indexOf(t.id) < 0) return true; v += F.residual(g, t); n++; return false; });
    if (!n) return { error: '没有可出售的列车' };
    if (!g.econ.isFree()) { g.econ.income('fleetSale', v); g.econ.log('fleetSale', v, 'gen', '出售旧列车 ' + n + ' 列（按残值）', { y: g.clock.y, m: g.clock.m, d: g.clock.d }); }
    g.logEvent({ tag: '运营', title: '出售列车 ' + n + ' 列', desc: '按残值回收 ' + U.fmtMoney(v) + '。' });
    changed(g); return { ok: true, value: v, n: n };
  };
  F.move = function (g, ids, lid, svc) {
    let n = 0;
    const sys = lid ? CM.Metro.sysId(g.net.lines[lid]) : null;
    for (const t of g.fleet.trains) if (ids.includes(t.id) && F.sysOk(g.mapId, F.model(t.model), sys)) { t.line = lid || null; t.svc = lid ? svc : null; n++; }
    if (n) changed(g); return n;
  };
  // 车辆段智能分配（v2.6.1 玩家反馈）：闲置列车一列一列分给高峰缺口比例最大的交路，只分站台放得下、速度够的车，优先运力大的车；
  // 手动调度的线路由玩家自己安排，不参与。只返回方案，不改动车队
  F.allocPlan = function (g) {
    const needs = [], idle = g.fleet.trains.filter(function (t) { return !t.line; }).sort(function (a, b) { return F.capOf(b) - F.capOf(a); }), total = idle.length;
    for (const lid of CM.Metro.sortIds(Object.keys(g.net.lines))) {
      const o = g.fleet.ops[lid]; if (o && o.mode === 'manual') continue;
      for (const s of F.lineInfo(g, lid) || []) if (s.short > 0) needs.push({ lid: lid, svc: s.id, name: s.name, rt: s.rt, avail: s.avail, need: s.peakNeed, short: s.short, maxCars: s.maxCars, ids: [], stuck: false });
    }
    const fit = function (t, x) { return t.cars <= x.maxCars && systemFit(g, t, x.rt) && !tooSlow(t, x.rt); };
    for (;;) {
      let best = null, bs = 0;
      for (const x of needs) { if (x.short <= 0 || x.stuck) continue; const v = x.short / Math.max(1, x.need) + x.short * 1e-3; if (v > bs) { bs = v; best = x; } }
      if (!best) break;
      const i = idle.findIndex(function (t) { return fit(t, best); });
      if (i < 0) { best.stuck = true; continue; }
      best.ids.push(idle[i].id); idle.splice(i, 1); best.short--;
    }
    return { result: g.model.resultsFor('wd'), needs: needs, moved: total - idle.length, left: idle.length, unmet: needs.reduce(function (a, x) { return a + x.short; }, 0), fleetVer: g.fleet.ver, netVer: g.netVersion, ym: g.ym() };
  };
  const currentAlloc = function (g, plan) { return plan.fleetVer === g.fleet.ver && plan.netVer === g.netVersion && plan.ym === g.ym() && plan.result === g.model.resultsFor('wd'); };
  F.applyAlloc = function (g, plan) {
    if (!currentAlloc(g, plan)) return 0;
    const by = new Map(); for (const x of plan.needs) for (const id of x.ids) by.set(id, x);
    if (!by.size) return 0;
    for (const t of g.fleet.trains) { const x = by.get(t.id); if (x && !t.line) { t.line = x.lid; t.svc = x.svc; } }
    g.logEvent({ tag: '运营', title: '车辆段分配列车 ' + by.size + ' 列', desc: plan.needs.filter(function (x) { return x.ids.length; }).map(function (x) { return x.name + ' +' + x.ids.length; }).join('、') + '。' });
    changed(g); return by.size;
  };
  // 用同一份线路购车顺序核价。个别交路无车可买，不影响其他交路的自动补车。
  F.fillCost = function (g, plan) {
    const rows = [], missing = [];
    let cost = 0;
    for (const x of plan.needs) {
      if (x.short <= 0) continue;
      const m = F.purchaseFor(g, x.rt);
      if (!m) { missing.push(x.name); continue; }
      const cars = Math.min(x.maxCars, m.max), c = F.price(g, m, cars) * x.short;
      rows.push({ x, m, cars, n: x.short, cost: c }); cost += c;
    }
    return { rows, cost, missing, unavailable: missing.length > 0 };
  };
  F.confirmAlloc = function (g, plan, fill) {
    if (g.jumping || g.pending) return { error: '正在结算，请稍候' };
    if (!currentAlloc(g, plan)) return { stale: true };
    if (fill && fill.unavailable) return { error: '本年没有满足要求的车型' };
    if (fill && !g.econ.canAffordBuild(fill.cost)) return { error: '资金不足：需要 ' + U.fmtMoney(fill.cost) };
    const moved = F.applyAlloc(g, plan);
    if (fill && fill.rows.length) {
      const clock = g.clock, n = fill.rows.reduce(function (a, r) { return a + r.n; }, 0);
      const title = '购置列车 ' + n + ' 列';
      g.econ.spendBuild({ construction: fill.cost }, title, { y: clock.y, m: clock.m, d: clock.d }, true);
      for (const r of fill.rows) for (let i = 0; i < r.n; i++) newTrain(g, r.m, r.cars, r.cost / r.n, r.x.lid, r.x.svc);
      g.logEvent({ tag: '运营', title: title, desc: '按智能分配方案补齐缺口，共 ' + U.fmtMoney(fill.cost) + '。' });
      changed(g);
    }
    return { ok: true, moved: moved };
  };
  // 月初先用闲置车，再按缺口比例补车。手动线路已由 allocPlan 排除。
  F.autoBuy = function (g, plan) {
    const { rows } = F.fillCost(g, plan);
    if (!rows.length) return { n: 0, cost: 0, limited: false };
    rows.sort(function (a, b) { return b.x.short / Math.max(1, b.x.need) - a.x.short / Math.max(1, a.x.need); });
    const parts = [];
    let n = 0, cost = 0, limited = false;
    for (const row of rows) {
      const { x, m, cars } = row, unit = F.price(g, m, cars, g.clock.y);
      const budget = Math.max(0, g.econ.funds) + Math.max(0, g.econ.capex);
      let count = g.econ.isFree() || unit <= 0 ? row.n : Math.min(row.n, Math.floor(budget / unit));
      // 用与购买相同的金额运算收尾，避免边界处舍入让整笔订单被拒。
      if (count > 0 && !g.econ.canAffordBuild(count * unit)) count--;
      if (count < row.n) limited = true;
      if (count <= 0) continue;
      const result = F.buy(g, x.lid, x.svc, m.id, cars, count, true, true);
      if (!result.ok) continue;
      n += count;
      cost += result.cost;
      parts.push(x.name + ' +' + count);
    }
    if (n) changed(g);
    if (n) g.logEvent({ tag: '运营', title: '自动购车 ' + n + ' 列', desc: '智能分配后按购车优先级补车：' + parts.join('、') + '，共 ' + U.fmtMoney(cost) + '。可在车队页关闭「智能分配与自动购车」。' });
    return { n: n, cost: cost, limited: limited };
  };
  F.oldIds = function (g) {
    return g.fleet ? g.fleet.trains.filter(function (t) { return ageY(g, t) > F.model(t.model).life; }).map(function (t) { return t.id; }) : [];
  };
  F.sellOld = function (g) {
    const ids = F.oldIds(g);
    return ids.length ? F.sell(g, ids) : { error: '没有超龄列车' };
  };
  F.setMode = function (g, lid, mode) {
    const o = g.fleet.ops[lid] || (g.fleet.ops[lid] = { mode: 'auto', n: {} });
    o.mode = mode === 'manual' ? 'manual' : 'auto';
    changed(g);
  };
  F.setManual = function (g, lid, svc, p, n) {
    const o = g.fleet.ops[lid] || (g.fleet.ops[lid] = { mode: 'manual', n: {} });
    o.n = o.n || {}; const a = o.n[svc] || (o.n[svc] = [null, null, null, null]); a[p] = Math.max(0, Math.round(n));
    changed(g);
  };

  // ---------------- 运行交路（v2.5 玩家反馈：快慢车、区间车） ----------------
  // 只改运营组织：不收费、立即生效，同时写入正式线网与草案。新交路没有列车，由玩家购买或调入后开行；取消的交路列车回到全程交路
  const applyServices = function (g, lid, list, seq) {
    CM.ui.setLineLook(lid, { svcs: list.length ? list : undefined, svcSeq: seq });
    g.refreshOperations();
  };
  F.MAX_SERVICES = 6;
  F.saveService = function (g, lid, sv) {
    if (g.jumping || g.pending) return { error: '正在结算，请稍候' };
    const L = g.net.lines[lid]; if (!L) return { error: '线路不存在' };
    const list = (L.svcs || []).slice(); let seq = L.svcSeq || 0;
    if (sv.id) { const k = list.findIndex(function (x) { return x.id === sv.id; }); if (k < 0) return { error: '交路不存在' }; list[k] = sv; }
    else { if (list.length >= F.MAX_SERVICES) return { error: '每条线路最多加开 ' + F.MAX_SERVICES + ' 个交路' }; sv.id = 'v' + (++seq); list.push(sv); }
    applyServices(g, lid, list, seq);
    g.logEvent({ tag: '运营', title: L.name + ' 调整运行交路', desc: '「' + sv.name + '」已生效：配属列车后开行。' });
    return { ok: true, id: sv.id };
  };
  F.removeService = function (g, lid, id) {
    if (g.jumping || g.pending) return { error: '正在结算，请稍候' };
    const L = g.net.lines[lid]; if (!L) return { error: '线路不存在' };
    const o = g.fleet && g.fleet.ops[lid];
    if (o && o.n) for (const k of Object.keys(o.n)) if (k.split(':')[0] === id) delete o.n[k];
    applyServices(g, lid, (L.svcs || []).filter(function (x) { return x.id !== id; }), L.svcSeq || 0);
    return { ok: true };
  };

  // ---------------- 线路运营概况（界面与提示共用） ----------------
  // 各交路：可用列车、编组超长、各时段（工作日）实际投入与所需列车、发车间隔、运力与最大断面客流
  F.lineInfo = function (g, lid) {
    const net = g.model.net; if (!net) return null;
    const C = net.C, plan = F.plan(g, net), res = g.model.resultsFor('wd'), out = [];
    C.routes.forEach(function (rt, r) {
      if (rt.lineId !== lid) return;
      const fp = plan && plan[r], re = net.rideEdge[r];
      for (let d = 0; d < (rt.loop ? 2 : 1); d++) {
        const per = [0, 1, 2, 3].map(function (p) {
          const P = res && res.per[p]; if (!P || !P.freq || P.freq.length !== net.R) return null;
          const f = P.freqDir && P.freqDir.length === 2 * net.R ? P.freqDir[2 * r + d] : P.freq[r], need = P.needDir && P.needDir.length === 2 * net.R ? P.needDir[2 * r + d] : f;
          let mx = 0; for (let q = 0; q < re.length; q++) if ((!rt.loop || (q & 1) === d) && P.load[re[q]] > mx) mx = P.load[re[q]];
          const cap = fp ? fp.cap : rt.cap;
          return { f: f, need: need, run: Math.max(0, Math.ceil(f * rt.cycleSec / 3600 - 0.05)), needN: Math.max(0, Math.ceil(need * rt.cycleSec / 3600 - 0.05)), capH: f * cap, load: mx, lf: f > 0 ? mx / (f * cap) : (mx > 0 ? 9 : 0) };
        });
        const units = fp ? fp.units[d] : [];
        let peakNeed = 0; for (const x of per) if (x) peakNeed = Math.max(peakNeed, x.needN);
        out.push({ r: r, d: d, rt: rt, id: F.svcId(rt, d), name: F.svcName(rt, d), avail: fp ? fp.avail[d] : 0, blocked: fp ? (rt.loop ? (d ? 0 : fp.blocked) : fp.blocked) : 0, units: units, per: per, cycleMin: rt.cycleSec / 60, maxCars: rt.cars, floor: F.floorNeed(rt), peakNeed: peakNeed, short: rt.svc && !(fp && fp.avail[d]) ? 0 : Math.max(0, peakNeed - (fp ? fp.avail[d] : 0)), svc: rt.svc || null, skipped: rt.skipped || 0, stops: rt.stIds.length, slow: fp ? (rt.loop && d ? 0 : fp.slow) : 0 });
      }
    });
    // 全程交路可以不配车：本线有列车跑在加开的交路上时不算缺车（每条线路至少有一个交路在运行即可）
    if (out.some(function (x) { return x.svc && x.avail > 0; })) for (const x of out) if (!x.svc && !x.avail) { x.short = 0; x.peakNeed = 0; }
    return out;
  };
  // 线路上的列车（按交路）与车辆段闲置列车
  F.trainsOf = function (g, lid, svc) { return g.fleet.trains.filter(function (t) { return t.line === lid && (svc == null || t.svc === svc); }); };

  // 超龄列车按线路计数（v2.7.1 玩家反馈：提示只说有多少列超龄，要一条条线路去找）：线路编号 → 列数，车辆段为 ''
  F.oldByLine = function (g) {
    const out = new Map(); if (!g.fleet) return out;
    for (const t of g.fleet.trains) if (ageY(g, t) > F.model(t.model).life) { const k = t.line && g.net.lines[t.line] ? t.line : ''; out.set(k, (out.get(k) || 0) + 1); }
    return out;
  };
  F.oldText = function (g, by) {
    by = by || F.oldByLine(g);
    const ids = M_sort(Array.from(by.keys()).filter(function (k) { return k; }));
    const parts = ids.map(function (k) { return g.net.lines[k].name + ' ' + by.get(k) + ' 列'; });
    if (by.get('')) parts.push('车辆段 ' + by.get('') + ' 列');
    return parts.join('、');
  };
  // ---------------- 每月：运力不足与超龄提示 ----------------
  F.monthly = function (g) {
    const fl = g.fleet; if (!fl || !g.model.trafficReady()) return;
    const ym = g.ym(), note = fl.note || (fl.note = {});
    const autoBuy = fl.autoAlloc && fl.autoBuy === true;
    if (fl.autoAlloc) {
      let p = F.allocPlan(g); if (p.moved) F.applyAlloc(g, p);
      // 买车后高峰所需列车会随运力重新估算，最多补三轮
      for (let k = 0; autoBuy && k < 3; k++) { p = F.allocPlan(g); if (!(p.unmet > 0)) break; const b = F.autoBuy(g, p); if (b.limited) fl._limited = ym; if (!b.n) break; p = F.allocPlan(g); if (p.moved) F.applyAlloc(g, p); }
    }
    // 运力不足提示（v3.0 玩家反馈：提示太多）：缺口至少 2 列且达到所需的 15% 才提示；同一个月的几条线路合成一条；
    // 打开智能分配与自动购车时（缺车只因为资金不够）同一线路每 12 个月最多提一次，没打开时 6 个月
    const shortLines = [];
    // 打开智能分配与自动购车时，只有资金不够买齐（本月自动购车受限）才提示
    if (!autoBuy || fl._limited === ym) for (const lid in g.net.lines) {
      const o = fl.ops[lid]; if (o && o.mode === 'manual') continue;
      const info = F.lineInfo(g, lid); if (!info) continue;
      let short = 0, need = 0; for (const s of info) { short += s.short; need += s.peakNeed; }
      if (short >= Math.max(2, Math.ceil(need * 0.15)) && !(note['short:' + lid] > ym)) { note['short:' + lid] = ym + (autoBuy ? 12 : 6); shortLines.push([lid, short]); }
    }
    if (shortLines.length) {
      const txt = shortLines.map(function (x) { return g.net.lines[x[0]].name + '：差约 ' + x[1] + ' 列'; }).join('；');
      g.logEvent({ tag: '运营', title: '高峰运力不足：' + shortLines.length + ' 条线路', desc: txt + '。车厢会更拥挤、候车更久。' + (autoBuy ? '智能分配与自动购车已经用上全部闲置列车，资金不够买齐，资金宽裕后会继续自动购买。' : '可以购买列车、从客流较少的线路调车，或在车队页打开「智能分配与自动购车」。') });
      g.emit('toast', { kind: 'warn', text: '高峰运力不足：' + txt, fleet: shortLines[0][0] });
    }
    if (g.clock.m === 1) {
      const by = F.oldByLine(g); let old = 0; by.forEach(function (n) { old += n; });
      if (old && !(note.old > ym)) { note.old = ym + 12; g.logEvent({ tag: '运营', title: old + ' 列列车超过设计寿命', desc: '超龄列车：' + F.oldText(g, by) + '。超龄列车的运营与维护费用 ×1.25，可以在线路的「列车运营」分页出售旧车（按残值），换购新车型。' }); }
      const y = g.clock.y, fresh = MODELS.filter(function (m) { return m.from === y && (!m.maps || m.maps.indexOf(g.mapId) >= 0); });
      if (fresh.length && !(note.newY >= y)) {
        note.newY = y;
        g.logEvent({ tag: '运营', title: '新车型开放：' + fresh.map(function (m) { return m.name; }).join('、'), desc: '可以在线路的「列车运营」分页购买。车队页列出以后开放的车型。' });
        g.emit('toast', { kind: 'info', text: '新车型开放：' + fresh.map(function (m) { return m.short; }).join('、'), models: true });
      }
    }
  };

  // ---------------- 车型侧视图（购车界面） ----------------
  // 按车体型式（v3.6，见 FORM）：地铁与双层车画两节车厢，轻轨画一辆斜头铰接车，有轨电车画一辆多模块低地板车，胶轮车画两辆圆头短车，跨座式单轨画两辆骑在轨道梁上的车（v3.8），蒸汽列车画机车与一节客车
  F.sideSVG = function (m, line, w) {
    const L = m.look, fm = F.formOf(m), pick = function (c) { return c === 'line' ? line : c; }, body = pick(L.body), band = pick(L.band), roof = pick(L.roof), W = 168, H = 40;
    const ends = { early: 'square', classic: 'round', modern: 'square', current: 'round', future: 'pointed' }[L.era] || 'round';
    const GL = '#2b3a4a', ST = ' stroke="#1f2731" stroke-width="0.8"';
    const rect = function (x, y, w, h, rx, fill, extra) { return '<rect x="' + (+x).toFixed(1) + '" y="' + y + '" width="' + (+w).toFixed(1) + '" height="' + h + '"' + (rx ? ' rx="' + rx + '"' : '') + ' fill="' + fill + '"' + (extra || '') + '/>'; };
    const panto = function (x, y) { return '<path d="M' + (x - 6) + ' ' + y + ' L' + (x + 3) + ' ' + (y - 5) + ' L' + (x - 3) + ' ' + (y - 9) + ' M' + (x - 7) + ' ' + (y - 9) + ' L' + (x + 1) + ' ' + (y - 9) + '" fill="none" stroke="#2f353c" stroke-width="1"/>'; };
    const car = function (x, first, deck, pan) {
      const cw = 74, r = ends === 'round' ? 7 : 3, y0 = deck ? 4 : 9, hh = deck ? 27 : 22;
      let s = rect(x, y0, cw, hh, r, body, ST);
      s += rect(x + 1, y0 - 2, cw - 2, 3.5, 1.5, roof);
      if (L.era === 'early') s += rect(x + 12, y0 - 4.5, cw - 24, 3, 1, roof);
      if (pan) s += panto(x + 24, y0 - 2);
      if (deck) {   // 双层车：上下两排车窗、两层之间一道色带
        s += rect(x + 2, 16.5, cw - 4, 2.5, 0, band);
        for (const wy of [8, 21]) for (let i = 0; i < 5; i++) s += rect(x + 5 + i * 13.5, wy, 9, 5, 1, GL, ' opacity="0.85"');
      } else {
        s += rect(x + 2, L.era === 'current' ? 13 : 22, cw - 4, L.era === 'current' ? 8 : 3, 0, band, ' opacity="' + (L.era === 'future' ? 0.9 : 1) + '"');
        for (let i = 0; i < 4; i++) s += rect(x + 6 + i * 17, 13, 10, 6, 1, GL, ' opacity="0.85"');
      }
      for (const fx of fm.doors) s += rect(x + cw * fx - 3, deck ? 17 : 13, 6, deck ? 13 : 16, 0, 'none', ' stroke="#1f2731" stroke-width="0.5" opacity="0.6"');
      if (fm.rubber) { for (const wx of [x + 15, x + cw - 15]) s += '<circle cx="' + wx + '" cy="32.6" r="2.6" fill="#15181b"/>'; }
      else s += rect(x + 8, 31, 14, 3, 1, '#39424d') + rect(x + cw - 22, 31, 14, 3, 1, '#39424d');
      if (first && ends === 'pointed') s += '<path d="M' + (x + cw) + ' 9 Q' + (x + cw + 10) + ' 14 ' + (x + cw + 8) + ' 31 L' + (x + cw) + ' 31 Z" fill="' + body + '"' + ST + '/>';
      if (first) s += rect(x + cw - 5, deck ? 7 : 12, 4, 7, 1, GL);
      return s;
    };
    let s = '';
    if (fm.id === 'lrv') {
      // 高地板铰接轻轨车：一辆车（一段或两段），两头斜面大窗，车底露出转向架，车顶受电弓
      const n = Math.max(1, Math.min(2, fm.sec || 1)), x0 = 4, x1 = 164, sw = (x1 - x0 - (n - 1) * 4) / n;
      for (let i = 0; i < n; i++) {
        const a = x0 + i * (sw + 4), b = a + sw, lf = i === 0, rt = i === n - 1;
        s += '<path d="M' + a + ' 30 L' + a + ' ' + (lf ? 20 : 10) + (lf ? ' L' + (a + 7) + ' 10' : '') + ' L' + (rt ? b - 7 : b) + ' 10' + (rt ? ' L' + b + ' 20' : '') + ' L' + b + ' 30 Z" fill="' + body + '"' + ST + '/>';
        s += rect(a + (lf ? 7 : 1), 8.5, sw - (lf ? 7 : 1) - (rt ? 7 : 1), 2, 1, roof);
        s += rect(a + 1, L.era === 'current' ? 12.5 : 23, sw - 2, L.era === 'current' ? 8 : 2.5, 0, band);
        if (lf) s += '<path d="M' + (a + 1) + ' 19.5 L' + (a + 7.5) + ' 11 L' + (a + 11) + ' 11 L' + (a + 11) + ' 19.5 Z" fill="' + GL + '"/>';
        if (rt) s += '<path d="M' + (b - 1) + ' 19.5 L' + (b - 7.5) + ' 11 L' + (b - 11) + ' 11 L' + (b - 11) + ' 19.5 Z" fill="' + GL + '"/>';
        const ws = a + (lf ? 14 : 5), we = b - (rt ? 14 : 5), nw = Math.max(2, Math.round((we - ws) / 15));
        for (let k = 0; k < nw; k++) s += rect(ws + k * (we - ws) / nw + 1, 13, (we - ws) / nw - 4, 6, 1, GL, ' opacity="0.85"');
        for (const fx of fm.doors) s += rect(a + sw * fx - 3, 13, 6, 16, 0, 'none', ' stroke="#1f2731" stroke-width="0.5" opacity="0.6"');
        if (i < n - 1) s += rect(b, 12, 4, 17, 0, '#3b4148');
      }
      for (const bx of n > 1 ? [x0 + 10, x0 + sw + 2, x1 - 22] : [x0 + 14, x1 - 26]) s += rect(bx, 30.5, 12, 3.5, 1, '#39424d');
      if (fm.panto) s += panto(n > 1 ? x0 + sw - 6 : 84, 8.5);
    } else if (fm.id === 'tram') {
      // 低地板多模块有轨电车：车身贴近轨面、落地大窗、模块间折棚、裙边色带、车顶设备舱、两头圆弧大窗
      const n = Math.max(3, Math.min(7, fm.sec || 5)), x0 = 4, x1 = 164, mw = (x1 - x0 - (n - 1) * 2.5) / n;
      s += rect(x0, 12, x1 - x0, 21, 9, body, ST);
      for (let i = 0; i < n; i++) {
        const a = x0 + i * (mw + 2.5), lf = i === 0, rt = i === n - 1;
        if (i % 2 === 0) s += rect(a + mw * .2, 9.5, mw * .6, 3, 1, roof === body ? '#c9ced4' : roof);
        s += rect(a + (lf ? 9 : 2), 15, mw - (lf ? 9 : 2) - (rt ? 9 : 2), 10, 1.5, GL, ' opacity="0.85"');
        s += rect(a + mw * fm.doors[0] - 3, 15, 6, 17, 0, 'none', ' stroke="#1f2731" stroke-width="0.5" opacity="0.6"');
        if (i < n - 1) s += rect(a + mw, 13, 2.5, 19, 0, '#3b4148');
      }
      s += rect(x0 + 1, 29.5, x1 - x0 - 2, 2.5, 1, band);
      s += '<path d="M' + (x0 + 1.5) + ' 25 Q' + (x0 + 1.5) + ' 14 ' + (x0 + 8) + ' 13.5 L' + (x0 + 8) + ' 25 Z" fill="' + GL + '"/><path d="M' + (x1 - 1.5) + ' 25 Q' + (x1 - 1.5) + ' 14 ' + (x1 - 8) + ' 13.5 L' + (x1 - 8) + ' 25 Z" fill="' + GL + '"/>';
      if (fm.panto) s += panto(x0 + Math.floor(n / 2) * (mw + 2.5) + mw / 2, 12);
    } else if (fm.id === 'apm') {
      // 胶轮全自动车：两辆短车，两端整面圆弧玻璃、环绕大窗，下面是胶轮
      for (const x of [16, 88]) {
        const cw = 64;
        s += rect(x, 9, cw, 21, 10, body, ST) + rect(x + 10, 7, cw - 20, 3, 1.5, roof);
        s += rect(x + 2, 12, cw - 4, 11, 5, GL, ' opacity="0.85"') + rect(x + 3, 25, cw - 6, 2.5, 1, band);
        for (const fx of fm.doors) s += rect(x + cw * fx - 3, 12, 6, 17, 0, 'none', ' stroke="#f2f4f6" stroke-width="0.6" opacity="0.8"');
        for (const wx of [x + 13, x + cw - 13]) s += '<circle cx="' + wx + '" cy="32" r="3" fill="#15181b"/>';
      }
      s += rect(0, 34.5, W, 2.5, 0, '#c3c9cf');   // 导向轨道梁
    } else if (fm.id === 'mono') {
      // 跨座式单轨：两辆圆头车骑在一根轨道梁上，车底裙板包住梁的上部
      s += rect(0, 27, W, 9, 0, '#b9bfc6', ' stroke="#8d96a0" stroke-width="0.6"');   // 轨道梁
      for (const x of [6, 86]) {
        const cw = 76, first = x > 50;
        s += rect(x, 6, cw, 25, 8, body, ST) + rect(x + 8, 4, cw - 16, 3, 1.5, roof);
        s += rect(x + 1.5, 24, cw - 3, 7, 2, band);   // 裙板
        for (let i = 0; i < 4; i++) s += rect(x + 9 + i * 15.5, 10, 10, 7, 1.5, GL, ' opacity="0.85"');
        for (const fx of fm.doors) s += rect(x + cw * fx - 3, 10, 6, 14, 0, 'none', ' stroke="#1f2731" stroke-width="0.5" opacity="0.6"');
        s += '<path d="M' + (first ? x + cw - 1.5 : x + 1.5) + ' 18 Q' + (first ? x + cw - 1.5 : x + 1.5) + ' 9 ' + (first ? x + cw - 8 : x + 8) + ' 8.5 L' + (first ? x + cw - 8 : x + 8) + ' 18 Z" fill="' + GL + '"/>';
      }
    } else if (fm.id === 'steam') {
      // 蒸汽列车：前面是水柜式蒸汽机车（锅炉、烟囱、汽包、司机室、动轮），后面一节木质客车
      s += car(4, false, false, false);
      const g = '#2d4a37', bk = '#1d2124';
      s += rect(84, 26, 78, 3.5, 0, bk) + rect(100, 13, 50, 11, 5.5, g, ST) + rect(147, 12.5, 9, 12, 2, bk) + rect(150.5, 4, 5, 9.5, 1, bk);
      s += '<circle cx="124" cy="13" r="3.2" fill="' + g + '"/>' + rect(104, 18, 40, 8, 1.5, g) + rect(86, 8, 19, 19, 1, g, ST) + rect(85, 6.5, 21, 2.5, 1, bk) + rect(89, 11, 6, 5, 1, GL);
      for (const wx of [112, 126]) s += '<circle cx="' + wx + '" cy="30" r="4.6" fill="#2a2c2e" stroke="#555" stroke-width="0.6"/>';
      s += '<circle cx="147" cy="31.8" r="2.8" fill="#2a2c2e"/>' + rect(160, 24, 3, 5, 0, '#a8322a');
    } else s += car(4, false, fm.decks === 2, fm.panto) + car(82, true, fm.decks === 2, false);
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + (w || W) + '" height="' + H + '" aria-hidden="true"><line x1="0" y1="35.5" x2="' + W + '" y2="35.5" stroke="#9aa5b2" stroke-width="1"/>' + s + '</svg>';
  };

  // ================= 界面 =================
  const UI = CM.UI, ic = CM.icon, AX = CM.Accessibility;
  const groupTrains = function (g, list) {
    const m = new Map();
    for (const t of list.slice().sort(function (a, b) { return ageY(g, b) - ageY(g, a); })) { const k = t.model + '|' + t.cars; let a = m.get(k); if (!a) m.set(k, a = { m: F.model(t.model), cars: t.cars, ids: [], old: 0, value: 0 }); a.ids.push(t.id); a.value += F.residual(g, t); if (ageY(g, t) > a.m.life) a.old++; }
    return Array.from(m.values()).sort(function (a, b) { return b.ids.length - a.ids.length; });
  };
  const lineColor = function (g, lid) { const L = g.net.lines[lid]; return L ? AX.line(L) : '#2f6fa8'; };
  // 线路详情「列车运营」分页
  const sfx = function (n) { if (CM.Sound) CM.Sound.play(n); };
  UI.prototype.lineOpsTab = function (el, lid) {
    const tip = this.tip1('trains'); if (tip) el.appendChild(tip);
    const g = this.g(), self = this, fl = g.fleet, o = fl.ops[lid] || { mode: 'auto' }, manual = o.mode === 'manual', info = F.lineInfo(g, lid) || [];
    const done = function () { self.markUnsaved(); self.scheduleAutosave(); self.rerenderPage(); };
    el.appendChild(h('div', { class: 'fo-mode' },
      h('div', { class: 'seg-ctl sm' }, [['auto', '智能调度'], ['manual', '手动设定']].map(function (x) { return h('button', { class: (manual ? 'manual' : 'auto') === x[0] ? 'on' : '', 'data-silent': '1', onclick: function () { if ((manual ? 'manual' : 'auto') !== x[0]) { sfx('toggle'); F.setMode(g, lid, x[0]); done(); } } }, x[1]); })),
      h('span', { class: 'grow' }),
      h('button', { class: 'btn sm ghost', onclick: function () { if (self.opsApp) self.opsApp.go('fleet'); else self.openPage('fleet', null, { root: true }); } }, ic('train', 14), '车队总览')));
    el.appendChild(h('div', { class: 'note' }, manual ? '手动：每个时段投入几列由你设定（不超过配属列车）。多投入发车更密、运营费用更高；投入太少车厢拥挤、候车变长。' : '智能调度：在配属列车范围内按客流与最低服务水平安排各时段投入的列车；列车不够时低运力运行，车厢拥挤、候车变长。'));
    el.appendChild(this.lineSpeedBlock(lid));
    if (!info.length) { el.appendChild(h('div', { class: 'note' }, '线路运营后在这里安排列车。')); return; }
    // 运行交路：全程站站停之外可以加开快车、区间车，各交路分别配车
    const kindOf = function (s) { return !s.svc ? '全程站站停' : (s.rt.stIds.length ? (s.skipped ? '停靠 ' + s.stops + ' 站 · 通过 ' + s.skipped + ' 站' : '区间 · ' + s.stops + ' 站') : ''); };
    el.appendChild(h('div', { class: 'fl-h fo-svc-head' }, h('span', { class: 'grow' }, '运行交路 ', h('span', { class: 'tiny muted' }, (info.filter(function (s) { return s.svc; }).length ? info.length + ' 个' : '默认全程站站停'))),
      h('button', { class: 'btn sm', 'data-tip': '加开快车（跳站）或区间车（只跑一段）。只改运营组织，不收费', onclick: function () { self.showServiceEditor(lid); } }, ic('plus', 14), '新增交路')));
    const peakByBase = new Map();
    for (const s of info) { const x = s.per[0]; if (x && (s.d === 0)) { const b = s.rt.baseId != null ? s.rt.baseId : s.rt.id; peakByBase.set(b, (peakByBase.get(b) || 0) + x.f); } }
    peakByBase.forEach(function (f) { if (f > CFG.metro.fMax + 0.5) el.appendChild(self.callout('warn', 'warn', '同一条轨道上早高峰合计约 ' + U.fmtNum(f, 1) + ' 列/时，超过上限 ' + CFG.metro.fMax + ' 列/时：减少投入的列车或加长编组。')); });
    let avail = 0, short = 0, blocked = 0; for (const s of info) { avail += s.avail; short += s.short; blocked += s.blocked; }
    const all = F.trainsOf(g, lid), grp = groupTrains(g, all);
    el.appendChild(h('div', { class: 'fo-sum' },
      h('div', null, h('small', null, '配属列车'), h('b', null, all.length + ' 列')),
      h('div', null, h('small', null, '高峰需要'), h('b', { class: short ? 'bad' : '' }, info.reduce(function (s, x) { return s + x.peakNeed; }, 0) + ' 列')),
      h('div', null, h('small', null, '车型'), h('b', null, grp.length ? grp.map(function (x) { return F.shortOf(x.m); }).filter(function (v, i, a) { return a.indexOf(v) === i; }).join('、') : '—'))));
    if (short && !manual) el.appendChild(this.callout('warn', 'warn', h('span', null, '高峰运力不足：还差约 ' + short + ' 列。智能调度只调度已有列车，可以购买列车，或从客流较少的线路调车。')));
    if (blocked) el.appendChild(this.callout('bad', 'warn', blocked + ' 列列车编组超过本线站台长度，不能上线：升级沿线车站，或调往其他线路、出售。'));
    const slowN = info.reduce(function (a, x) { return a + (x.slow || 0); }, 0);
    if (slowN) el.appendChild(this.callout('bad', 'warn', slowN + ' 列列车的最高速度低于本线运行速度，不能上线：购买更快的车型，或把列车调往其他线路、出售。'));
    // 配属列车：按车型与编组分组，可调回车辆段或出售
    const pl = F.plan(g, g.model.net) || [], onRoute = new Set();
    const unitRow = function (x, warn) {
      const out = function (k) { sfx('trainMove'); F.move(g, x.ids.slice(-k), null, null); self.toast('已调回车辆段 ' + k + ' 列', 'info'); done(); };
      return h('div', { class: 'fo-unit' },
        h('span', { class: 'fo-pic', html: F.sideSVG(x.m, lineColor(g, lid), 84) }),
        h('div', { class: 'grow' }, h('b', null, F.shortOf(x.m) + ' · ' + x.cars + ' 节 × ' + x.ids.length), h('small', { class: warn ? 'bad' : '' }, warn || ('每列定员 ' + U.fmtInt(x.m.cap * x.cars) + ' 人' + (x.old ? ' · ' + x.old + ' 列超龄' : '')))),
        h('button', { class: 'btn sm ghost', 'data-tip': '调回车辆段（之后可配给其他线路）', onclick: function () { if (x.ids.length === 1) out(1); else self.showTrainQty({ title: '调回车辆段 · ' + F.shortOf(x.m), icon: 'train', max: x.ids.length, btn: '调出', note: function (k) { return k + ' 列调回车辆段，之后可配给其他线路。'; }, apply: out }); } }, '调出'),
        h('button', { class: 'btn sm ghost', 'data-tip': '按残值出售，每列约 ' + U.fmtMoney(x.value / x.ids.length), onclick: function () { self.showTrainSell(x, done); } }, '出售'));
    };
    for (const s of info) {
      const card = h('div', { class: 'fo-svc' });
      card.appendChild(h('div', { class: 'fo-svc-kind' }, h('span', { class: 'tiny muted grow' }, kindOf(s)),
        s.svc ? h('button', { class: 'btn sm ghost', onclick: function () { self.showServiceEditor(lid, s.svc); } }, ic('pencil', 13), '编辑') : null,
        s.svc && (s.d === 0 || !s.rt.loop) ? h('button', { class: 'btn sm ghost', 'data-tip': '取消这个交路，列车回到全程交路', onclick: function () { const r = F.removeService(g, lid, s.svc); if (r.error) self.toast(r.error, 'bad'); else { sfx('serviceDel'); self.toast('已取消交路，列车回到全程交路', 'info'); done(); } } }, ic('close', 13), '取消') : null));
      card.appendChild(h('div', { class: 'fo-svc-h' }, h('span', { class: 'swatch', style: { background: lineColor(g, lid) } }), h('b', { class: 'grow' }, s.name),
        h('span', { class: 'tag' }, '周转 ' + Math.round(s.cycleMin) + ' 分钟'), h('span', { class: 'tag' }, '最长 ' + s.maxCars + ' 节')));
      const ids = new Set((pl[s.r] ? pl[s.r].units[s.d] : []).map(function (u) { return u.id; })); ids.forEach(function (id) { onRoute.add(id); });
      const gs = groupTrains(g, all.filter(function (t) { return ids.has(t.id); }));
      const units = h('div', { class: 'fo-units' });
      if (!gs.length) units.appendChild(h('div', { class: 'note' }, '这个交路还没有列车。'));
      for (const x of gs) units.appendChild(unitRow(x));
      card.appendChild(units);
      // 分时段（工作日）：投入列车、发车间隔、运力与最大断面客流
      const tbl = h('table', { class: 'tbl fo-tbl' }, h('tr', null, h('th', null, '时段'), h('th', null, '投入'), h('th', null, '间隔'), h('th', null, '运力/时'), h('th', null, '满载')));
      s.per.forEach(function (x, p) {
        if (!x) return;
        let cell;
        if (manual) {
          const cur = o.n && o.n[s.id] && o.n[s.id][p] != null ? Math.min(o.n[s.id][p], s.avail) : s.avail;
          const set = function (v) { F.setManual(g, lid, s.id, p, U.clamp(v, 0, s.avail)); done(); };
          cell = h('span', { class: 'fo-step' }, h('button', { class: 'iconbtn', disabled: cur <= 0 ? true : null, 'aria-label': '减少', onclick: function () { set(cur - 1); } }, ic('minus', 14)), h('b', null, String(cur)), h('button', { class: 'iconbtn', disabled: cur >= s.avail ? true : null, 'aria-label': '增加', onclick: function () { set(cur + 1); } }, ic('plus', 14)));
        } else cell = h('span', null, h('b', null, String(Math.min(x.run, s.avail))), x.needN > s.avail ? h('small', { class: 'bad' }, ' / 需 ' + x.needN) : null);   // 只有配属列车不够时才标出还需要几列
        tbl.appendChild(h('tr', null, h('td', null, PN[p]), h('td', null, cell), h('td', null, x.f > 0.05 ? U.fmtNum(60 / x.f, 1) + ' 分' : '停运'), h('td', null, U.fmtInt(x.capH)), h('td', { class: x.lf > 1 ? 'bad' : '' }, x.f > 0.05 ? U.fmtPct(x.lf, 0) : '—')));
      });
      card.appendChild(h('div', { class: 'tbl-wrap' }, tbl));
      card.appendChild(h('div', { class: 'row', style: { gap: '6px', marginTop: '8px', flexWrap: 'wrap' } },
        h('button', { class: 'btn sm primary', onclick: function () { self.showTrainShop(lid, s.id, s.name, s.maxCars); } }, ic('plus', 14), '购买列车'),
        h('button', { class: 'btn sm', onclick: function () { self.showTrainTransfer(lid, s.id, s.name, s.maxCars); } }, ic('route', 14), '调入列车'),
        h('span', { class: 'grow tiny muted' }, '配属 ' + s.avail + ' 列 · 最低服务需要 ' + s.floor + ' 列')));
      el.appendChild(card);
    }
    // 编组超过站台长度、不能上线的列车
    const off = groupTrains(g, all.filter(function (t) { return !onRoute.has(t.id); }));
    if (off.length) {
      const lineKmh = CM.Metro.lineKmh(g.net.lines[lid]);
      el.appendChild(h('div', { class: 'fl-h' }, '不能上线的列车'));
      for (const x of off) el.appendChild(unitRow(x, lineKmh > 80 && x.m.kmh < lineKmh ? '最高 ' + x.m.kmh + ' km/h，低于本线 ' + lineKmh + ' km/h，调往其他线路或出售' : '编组超过本线站台长度，调往其他线路或出售'));
    }
    el.appendChild(this.sec('fo-rule', '列车运营说明', '', function () {
      return h('div', { class: 'note' }, h('ul', { class: 'tk-tips' },
        h('li', null, '发车频率由投入的列车数决定：间隔 ≈ 周转时间 ÷ 投入列车数，最小 2 分钟；支线单独配车，环线两个方向分别配车。'),
        h('li', null, '买车按车型与编组整列购买，编组不能超过沿线最小车站的站台长度；车型按城市与年代开放。'),
        h('li', null, '运营按车厢公里计费，老车型与超龄列车更费钱；出售按残值回收（买价的 75% 起逐年折旧，最低 8%）。'),
        h('li', null, '新线与延长按最低服务水平随线配车，费用计入建设；车辆段有闲置列车时先用闲置列车。'),
        h('li', null, '运行速度是全线最高速度：比不限速半径急的弯道只在弯道处限速（半径 300 m 约 67 km/h，1000 m 约 122 km/h），其他区段照常全速；转弯半径最小 100 m。高于 80 km/h 的线路要用足够快的车型，运营费用也更高；140、160 km/h 适合站距大的市域线。'),
        h('li', null, '运行交路：快车跳过的车站不停车，节省时间但服务变少；区间车集中运力在客流大的一段。各交路分别配车，同一条轨道合计最多 ' + CFG.metro.fMax + ' 列/时，游戏不模拟越行。')));
    }, false, 'info'));
  };
  // 线路运行速度（v2.5 玩家反馈）：进入草案，确认后生效；改了速度的线路全线复核转弯半径，提速按全线长度计改造费
  UI.prototype.lineSpeedBlock = function (lid) {
    const g = this.g(), self = this, MM = CM.Metro, net = g.draft ? g.draft.net : g.net, L = net.lines[lid], cur = MM.lineKmh(L), y = g.clock.y;
    let tight = Infinity; for (const s of MM.lineSegs(net, lid)) { const v = MM.segGeom(net, s, g.city).minRadiusM; if (isFinite(v)) tight = Math.min(tight, v); }
    const ctl = h('div', { class: 'seg-ctl sm' }, CFG.metro.speedGrades.filter(x => !F.speedOpen(g.mapId, y, x.kmh, MM.sysId(L)).hidden).map(function (x) {
      const fullR = MM.fullSpeedRadius({ ...L, speed: x.kmh });
      const open = F.speedOpen(g.mapId, y, x.kmh, MM.sysId(L)), on = cur === x.kmh;
      const tip = x.kmh + ' km/h：半径小于约 ' + fullR + ' m 的弯道处限速，运营成本 ×' + x.ops.toFixed(2) + (x.track ? '，轨道造价附加 ' + Math.round(x.track * 100) + '%' : '') + (open.ok ? '' : '；需要最高速度不低于 ' + x.kmh + ' km/h 的车型' + (open.year ? '（' + open.year + ' 年起开放）' : ''));
      return h('button', { class: on ? 'on' : '', disabled: on || open.ok ? null : true, 'data-tip': tip, 'data-silent': '1', onclick: function () {
        if (on) return;
        const r = g.edit(function (n) { const l = n.lines[lid]; if (!l) return { error: '线路不存在' }; if (x.kmh === 80) delete l.speed; else l.speed = x.kmh; });
        if (r.error) self.toast(r.error, 'bad'); else { sfx(x.kmh > cur ? 'speedUp' : 'speedDown'); self.toast((L.name || '') + ' 运行速度改为 ' + x.kmh + ' km/h，确认建设后生效', 'info'); self.rerenderPage(); }
      } }, String(x.kmh));
    }));
    const G = MM.speedGrade(L);
    return h('div', { class: 'fo-speed' }, h('div', { class: 'fo-speed-h' }, h('b', { class: 'grow' }, '运行速度'), ctl, h('span', { class: 'tiny muted' }, 'km/h')),
      h('div', { class: 'tiny muted' }, '半径小于约 ' + MM.fullSpeedRadius(L) + ' m 的弯道处限速' + (isFinite(tight) ? ' · 本线最急处约 ' + Math.round(tight) + ' m（限速约 ' + MM.curveKmh(tight) + ' km/h）' : '') + ' · 运营成本 ×' + G.ops.toFixed(2)));
  };
  // 新增或编辑运行交路：选类型、区间与停靠站，预览用时后保存
  UI.prototype.showServiceEditor = function (lid, id) {
    const g = this.g(), self = this, MM = CM.Metro, C = g.compiled, net = g.net, L = net.lines[lid], tp = C.topo.get(lid);
    const bases = C.routes.filter(function (r) { return r.lineId === lid && !r.svc; });
    if (!L || !tp || !bases.length) { this.toast('线路运营后才能设置交路', 'bad'); return; }
    const old = id ? (L.svcs || []).find(function (x) { return x.id === id; }) : null, loop = tp.topo === 'loop', box = h('div');
    const xfer = function (sid) { const k = C.sIndex.get(sid); return k != null && C.stationLines[k].size > 1; };
    let ri = 0, ia = 0, ib = bases[0].stIds.length - 1, skip = new Set(), kind = 'express', named = false, name = '大站快车';
    if (old) {
      const plan = MM.svcStops(tp, old); name = old.name; named = true; skip = new Set(old.skip || []);
      if (plan) { ri = plan.ri; if (!loop) { ia = plan.ia; ib = plan.ib; } }
      kind = skip.size ? 'express' : 'short';
    }
    const base = function () { return bases[ri]; }, nameOf = function (sid) { return net.stations[sid].name; };
    const autoName = function () { if (!named) name = kind === 'express' ? '大站快车' : '区间车（' + nameOf(base().stIds[ia]) + '—' + nameOf(base().stIds[ib]) + '）'; };
    const preset = function (mode) {
      skip = new Set(); const st = base().stIds;
      for (let i = ia + 1; i < ib; i++) if (mode === 'alt' ? (i - ia) % 2 === 1 && !xfer(st[i]) : (mode === 'xfer' ? !xfer(st[i]) : false)) skip.add(st[i]);
    };
    if (!old) {
      if (loop) preset('alt'); else { ib = bases[0].stIds.length - 1; preset('alt'); }
      autoName();
    }
    const svOf = function () {
      const st = base().stIds, last = st.length - 1, sk = []; for (let i = loop ? 1 : ia + 1; i < (loop ? st.length : ib); i++) if (skip.has(st[i])) sk.push(st[i]);
      const sv = { id: old ? old.id : null, name: name.trim() || '加开交路', skip: sk };
      if (!loop) { if (ia > 0) sv.from = st[ia]; if (ib < last) sv.to = st[ib]; }
      if (bases.length > 1) sv.via = st[last];
      return sv;
    };
    const draw = function () {
      box.replaceChildren();
      const st = base().stIds, sv = svOf(), plan = MM.svcStops(tp, Object.assign({}, sv)), trial = plan ? MM.patternRoute(C, L, bases[plan.ri], sv, plan) : null;
      box.appendChild(h('div', { class: 'fo-sv-row' }, h('small', null, '类型'),
        h('div', { class: 'seg-ctl sm' }, [['express', '快车（跳站）'], ['short', '区间车']].filter(function (o) { return !loop || o[0] === 'express'; }).map(function (o) {
          return h('button', { class: kind === o[0] ? 'on' : '', 'data-silent': '1', onclick: function () {
            kind = o[0];
            if (kind === 'short') { const n = st.length, a = Math.floor(n * 0.2), b = Math.max(a + 1, Math.ceil(n * 0.8) - 1); ia = a; ib = Math.min(n - 1, b); skip = new Set(); }
            else { ia = 0; ib = st.length - 1; preset('alt'); }
            autoName(); draw();
          } }, o[1]);
        }))));
      const nameIn = h('input', { type: 'text', value: name, maxlength: 16, 'aria-label': '交路名称', placeholder: '交路名称' });
      nameIn.addEventListener('input', function () { name = nameIn.value; named = true; });
      box.appendChild(h('div', { class: 'fo-sv-row' }, h('small', null, '名称'), nameIn));
      if (bases.length > 1) {
        const sel = CM.UI.dropdown({ label: '支线方向', value: ri, items: bases.map(function (r, i) { return [i, r.label]; }) });
        sel.addEventListener('change', function () { ri = +sel.value; ia = 0; ib = bases[ri].stIds.length - 1; skip = new Set(); autoName(); draw(); });
        box.appendChild(h('div', { class: 'fo-sv-row' }, h('small', null, '方向'), sel));
      }
      if (!loop) {
        const pick = function (label, cur, lo, hi, set) {
          const items = []; for (let i = lo; i <= hi; i++) items.push([i, nameOf(st[i])]);
          const sel = CM.UI.dropdown({ label: label, value: cur, items: items });
          sel.addEventListener('change', function () { set(+sel.value); autoName(); draw(); });
          return h('div', { class: 'fo-sv-row' }, h('small', null, label), sel);
        };
        box.appendChild(pick('起点站', ia, 0, ib - 1, function (v) { ia = v; }));
        box.appendChild(pick('终点站', ib, ia + 1, st.length - 1, function (v) { ib = v; }));
      }
      // 停靠站：点选切换；两端必须停靠
      const lo = loop ? 0 : ia, hi = loop ? st.length - 1 : ib, chips = h('div', { class: 'fo-sv-stops' });
      for (let i = lo; i <= hi; i++) {
        const sid = st[i], fixed = loop ? i === 0 : (i === ia || i === ib), stop = fixed || !skip.has(sid);
        chips.appendChild(h('button', { class: 'fo-sv-stop' + (stop ? ' on' : '') + (xfer(sid) ? ' xfer' : ''), disabled: fixed ? true : null, 'aria-pressed': stop ? 'true' : 'false', 'data-tip': fixed ? '起讫站必须停靠' : (stop ? '点击改为通过不停' : '点击改为停靠'), 'data-silent': '1', onclick: function () {
          if (skip.has(sid)) skip.delete(sid); else skip.add(sid);
          kind = skip.size ? 'express' : (ia > 0 || ib < st.length - 1 ? 'short' : kind); draw();
        } }, nameOf(sid)));
      }
      box.appendChild(h('div', { class: 'fo-sv-row top' }, h('small', null, '停靠站'), h('div', { class: 'grow' }, chips,
        h('div', { class: 'row', style: { gap: '6px', marginTop: '6px', flexWrap: 'wrap' } },
          h('button', { class: 'btn sm ghost', onclick: function () { preset('all'); kind = ia > 0 || ib < st.length - 1 ? 'short' : kind; draw(); } }, '全部停靠'),
          h('button', { class: 'btn sm ghost', onclick: function () { preset('alt'); kind = 'express'; autoName(); draw(); } }, '隔站停靠'),
          h('button', { class: 'btn sm ghost', onclick: function () { preset('xfer'); kind = 'express'; autoName(); draw(); } }, '只停换乘站')))));
      // 预览：单程用时、周转与开行所需列车
      const same = !sv.skip.length && !sv.from && !sv.to;
      if (trial) {
        const b = bases[plan.ri], a0 = loop ? 0 : plan.ia, a1 = loop ? b.legSec.length : plan.ib, dw = CFG.metro.dwell;
        let localSec = 0; for (let i = a0; i < a1; i++) localSec += b.legSec[i]; localSec += dw * Math.max(0, a1 - a0 - (loop ? 0 : 1));
        const expSec = trial.runSec + dw * Math.max(0, trial.stIds.length - (loop ? 0 : 2));
        box.appendChild(h('div', { class: 'fo-sum' },
          h('div', null, h('small', null, '停靠'), h('b', null, trial.stIds.length + ' 站'), trial.skipped ? h('small', { class: 'muted' }, '通过 ' + trial.skipped + ' 站') : null),
          h('div', null, h('small', null, '单程'), h('b', null, U.fmtNum(expSec / 60, 1) + ' 分钟'), h('small', { class: 'muted' }, '站站停 ' + U.fmtNum(localSec / 60, 1) + ' 分钟')),
          h('div', null, h('small', null, '周转'), h('b', null, Math.round(trial.cycleSec / 60) + ' 分钟'), h('small', { class: 'muted' }, '每小时 6 列约需 ' + Math.ceil(6 * trial.cycleSec / 3600) + ' 列')),
          h('div', null, h('small', null, '编组上限'), h('b', null, trial.cars + ' 节'))));
      }
      if (same) box.appendChild(h('div', { class: 'callout warn' }, '这样设置与全程站站停相同：请缩短区间或选择要通过的车站。'));
      box.appendChild(h('div', { class: 'modal-actions' },
        h('button', { class: 'btn', onclick: function () { self.closeScreen(); self.rerenderPage(); } }, '取消'),
        h('button', { class: 'btn primary', disabled: same || !trial ? true : null, onclick: function () {
          const r = F.saveService(g, lid, svOf());
          if (r.error) { self.toast(r.error, 'bad'); return; }
          sfx('service');
          self.toast(old ? '已更新交路' : '已加开交路：购买或调入列车后开行', 'good');
          self.closeScreen(); self.markUnsaved(); self.scheduleAutosave(); self.rerenderPage();
        } }, ic('check', 14), old ? '保存' : '加开')));
      if (CM.I18n) CM.I18n.localize(box);
    };
    draw();
    this.openScreen(h('div', { class: 'card wide' }, this.cardHead('route', 'b-blue', (old ? '编辑交路 · ' : '新增交路 · ') + L.name), h('div', { class: 'note' }, '只改运营组织，不收费、立即生效；交路在配属列车后开行。'), box), function () { self.closeScreen(); self.rerenderPage(); });
  };
  // 数量输入（v2.6.1 玩家反馈）：可以直接输入数字，也可以点加减；onChange 收到 1…max 的整数
  const qtyInput = function (val, max, onChange) {
    const inp = h('input', { class: 'fo-qty', type: 'number', min: 1, max: max, step: 1, 'aria-label': '数量' });
    inp.value = val;
    const set = function (v, typing) { const k = U.clamp(Math.round(+v) || 1, 1, max); if (!typing) inp.value = k; onChange(k); return k; };
    inp.addEventListener('input', function () { if (inp.value !== '') set(inp.value, true); });
    inp.addEventListener('blur', function () { set(inp.value || 1); });
    const el = h('span', { class: 'fo-step' },
      h('button', { class: 'iconbtn', 'aria-label': '减少', onclick: function () { set((+inp.value || 1) - 1); } }, ic('minus', 14)), inp,
      h('button', { class: 'iconbtn', 'aria-label': '增加', onclick: function () { set((+inp.value || 0) + 1); } }, ic('plus', 14)));
    return { el: el, set: set, inp: inp };
  };
  // 数量对话框：一次调出或出售多列
  UI.prototype.showTrainQty = function (o) {
    const self = this, noteEl = h('div', { class: 'note' });
    let n = 1;
    const upd = function () { noteEl.textContent = o.note(n); if (CM.I18n) CM.I18n.localize(noteEl); };
    const q = qtyInput(1, o.max, function (k) { n = k; upd(); });
    upd();
    this.openScreen(h('div', { class: 'card' }, this.cardHead(o.icon, 'b-blue', o.title),
      h('div', { class: 'fo-qty-row' }, h('small', null, '数量'), q.el, h('span', { class: 'tiny muted' }, '共 ' + o.max + ' 列'), h('button', { class: 'btn sm ghost', onclick: function () { q.set(o.max); } }, '全部')),
      noteEl,
      h('div', { class: 'modal-actions' }, h('button', { class: 'btn', onclick: function () { self.closeScreen(); } }, '取消'), h('button', { class: 'btn primary', onclick: function () { self.closeScreen(); o.apply(n); } }, ic('check', 14), o.btn))), function () { self.closeScreen(); });
    q.inp.focus(); q.inp.select();
  };
  // 出售一组列车：先卖最旧的，按残值回收
  UI.prototype.showTrainSell = function (x, done) {
    const g = this.g(), self = this;
    const worth = function (k) { const pick = x.ids.slice(0, k); let v = 0; for (const t of g.fleet.trains) if (pick.indexOf(t.id) >= 0) v += F.residual(g, t); return v; };
    this.showTrainQty({ title: '出售列车 · ' + F.shortOf(x.m) + ' ' + x.cars + ' 节', icon: 'train', max: x.ids.length, btn: '出售', note: function (k) { return '先卖最旧的 ' + k + ' 列，按残值回收约 ' + U.fmtMoney(worth(k)) + '。'; },
      apply: function (k) { const r = F.sell(g, x.ids.slice(0, k)); if (r.ok) { sfx('trainSell'); self.toast('已出售 ' + r.n + ' 列，回收 ' + U.fmtMoney(r.value), 'good'); } done(); } });
  };
  // 车辆段智能分配：先看方案再确认；分配后还差的可以一次买够
  UI.prototype.showFleetAlloc = function () {
    const g = this.g(), self = this, plan = F.allocPlan(g), fill = F.fillCost(g, plan), box = h('div');
    const finish = function () { self.closeScreen(); self.markUnsaved(); self.scheduleAutosave(); self.rerenderPage(); };
    const confirm = function (buy) {
      const res = F.confirmAlloc(g, plan, buy ? fill : null);
      if (res.stale) { self.showFleetAlloc(); return; }
      if (res.error) { self.toast(res.error, 'bad'); return; }
      sfx(buy ? 'trainBuy' : 'trainMove');
      self.toast(buy ? '已分配并买够缺口，约 ' + U.fmtMoney(fill.cost) : '已分配 ' + res.moved + ' 列到缺车的线路', 'good');
      finish();
    };
    if (!plan.needs.length) box.appendChild(h('div', { class: 'note' }, h('span', null, '各线高峰运力都够，不需要调车。'), plan.left ? h('span', null, '车辆段的 ' + plan.left + ' 列继续闲置。') : null));
    else {
      const t = h('table', { class: 'tbl' }, h('tr', null, h('th', null, '交路'), h('th', null, '配属'), h('th', null, '高峰需要'), h('th', null, '调入'), h('th', null, '还差')));
      for (const x of plan.needs) t.appendChild(h('tr', null, h('td', null, h('span', { class: 'swatch', style: { background: lineColor(g, x.lid), marginRight: '6px' } }), x.name), h('td', null, String(x.avail)), h('td', null, String(x.need)), h('td', { class: x.ids.length ? 'good' : '' }, x.ids.length ? '+' + x.ids.length : '—'), h('td', { class: x.short ? 'bad' : '' }, String(x.short))));
      box.appendChild(h('div', { class: 'tbl-wrap' }, t));
      box.appendChild(h('div', { class: 'note' }, h('span', null, plan.left ? '车辆段可分配 ' + plan.moved + ' 列，剩 ' + plan.left + ' 列。' : '车辆段可分配 ' + plan.moved + ' 列。'), h('span', null, plan.unmet ? '分配后还差 ' + plan.unmet + ' 列。' : '分配后高峰运力够用。'), plan.left && plan.unmet ? h('span', null, '剩下的列车编组超过站台长度或速度不够，不能上线。') : null));
    }
    for (const row of fill.rows) box.appendChild(h('div', { class: 'small' }, row.x.name, ' · ', F.nameOf(row.m), ' × ' + row.n, ' · ', U.fmtMoney(row.cost)));
    if (fill.unavailable) box.appendChild(h('div', { class: 'note' }, fill.missing.join('、'), ' · ', '本年没有满足要求的车型'));
    box.appendChild(h('div', { class: 'modal-actions' },
      h('button', { class: 'btn', onclick: function () { self.closeScreen(); } }, plan.needs.length ? '取消' : '完成'),
      fill.rows.length && !fill.unavailable ? h('button', { class: 'btn', disabled: g.econ.canAffordBuild(fill.cost) ? null : true, 'data-tip': g.econ.canAffordBuild(fill.cost) ? '缺的列车按购车优先级购买并配属' : '资金不足：需要 ' + U.fmtMoney(fill.cost), onclick: function () { confirm(true); } }, '分配并买够缺口（约 ' + U.fmtMoney(fill.cost) + '）') : null,
      plan.moved ? h('button', { class: 'btn primary', onclick: function () { confirm(false); } }, ic('check', 14), '按此分配') : null));
    if (CM.I18n) CM.I18n.localize(box);
    this.openScreen(h('div', { class: 'card wide' }, this.cardHead('train', 'b-blue', '智能分配列车'), h('div', { class: 'note' }, '把车辆段的闲置列车分给高峰缺口最大的线路，手动调度的线路不参与。'), box), function () { self.closeScreen(); });
  };
  // 购买列车（lid 为空时买入车辆段）
  UI.prototype.showTrainShop = function (lid, svc, svcName, maxCars) {
    const lineKmh = lid ? CM.Metro.lineKmh(this.g().net.lines[lid]) : 80, fast = function (m) { return lineKmh <= 80 || m.kmh >= lineKmh; };   // 高于 80 km/h 的线路只能用足够快的车型
    const g = this.g(), self = this, y = g.clock.y, sys = lid ? CM.Metro.sysId(g.net.lines[lid]) : null, list = lid ? F.buyList(g, lineKmh, sys) : F.available(g.mapId, y), soon = F.upcoming(g.mapId, y, sys).filter(fast), col = lineColor(g, lid);
    let sel = list[0], cars = Math.min(maxCars, sel ? sel.max : 6), n = 1;
    const gap = function () { if (!lid) return F.allocPlan(g).unmet; const s = (F.lineInfo(g, lid) || []).find(function (x) { return x.id === svc; }); return s ? s.short : 0; };
    const box = h('div');
    // 车型卡片：未开放的车型变灰、不能选，标出开放年份
    const card = function (m, lock) {
      const kids = [h('span', { class: 'fo-pic', html: F.sideSVG(m, col, 168) }), h('b', null, F.nameOf(m)),
        lock ? h('span', { class: 'fo-lock' }, ic('lock', 12), h('span', null, m.from + ' 年开放'), h('span', null, '还有 ' + (m.from - y) + ' 年'))
          : h('span', { class: 'tiny muted' }, (m.maps ? '本市车型' : '通用车型') + ' · ' + m.from + (m.to < 9999 ? '–' + m.to : ' 年起')),
        h('span', { class: 'tiny' }, '每节 ' + m.cap + ' 人 · ' + m.kmh + ' km/h · 运营成本 ×' + m.ops.toFixed(2)),
        h('span', { class: 'tiny muted' }, F.descOf(m))];
      if (lock) return h('div', { class: 'fo-model locked' }, kids);
      return h('button', { class: 'fo-model' + (m === sel ? ' on' : ''), onclick: function () { sel = m; cars = Math.min(maxCars, m.max, Math.max(cars, 4)); draw(); } }, kids);
    };
    const draw = function () {
      box.replaceChildren();
      const grid = h('div', { class: 'fo-shop' });
      for (const m of list) grid.appendChild(card(m, false));
      if (soon.length) {
        grid.appendChild(h('div', { class: 'fo-shop-h' }, ic('lock', 13), '即将开放的车型（' + soon.length + '）'));
        for (const m of soon) grid.appendChild(card(m, true));
      }
      box.appendChild(grid);
      if (!sel) { box.appendChild(h('div', { class: 'note' }, '这一年没有可以购买的车型。')); return; }
      const opts = [4, 6, 8].filter(function (c) { return c <= Math.min(maxCars, sel.max); });
      if (opts.indexOf(cars) < 0) cars = opts[opts.length - 1] || 4;
      const each = F.price(g, sel, cars, y), totEl = h('b', null, U.fmtMoney(each * n));
      // 买得起的最多列数（资金不限时不提示）
      let afford = 999;
      if (!g.econ.isFree()) { afford = 0; while (afford < 999 && g.econ.canAffordBuild(each * (afford + 1))) afford++; }
      const q = qtyInput(n, 999, function (k) { n = k; totEl.textContent = U.fmtMoney(each * n); totEl.classList.toggle('bad', n > afford); if (CM.I18n) CM.I18n.localize(totEl); });
      totEl.classList.toggle('bad', n > afford);
      const need = gap();
      box.appendChild(h('div', { class: 'fo-buy' },
        h('div', null, h('small', null, '编组'), h('div', { class: 'seg-ctl sm' }, opts.map(function (c) { return h('button', { class: c === cars ? 'on' : '', 'data-silent': '1', onclick: function () { cars = c; draw(); } }, c + ' 节'); }))),
        h('div', null, h('small', null, '数量（列）'), q.el, h('div', { class: 'fo-presets' },
          h('button', { class: 'btn xs ghost', onclick: function () { q.set(n + 5); } }, '+5'), h('button', { class: 'btn xs ghost', onclick: function () { q.set(n + 10); } }, '+10'),
          need > 0 ? h('button', { class: 'btn xs ghost', 'data-tip': lid ? '这个交路高峰还差的列车数' : '全网分配完闲置列车后还差的列车数', onclick: function () { q.set(need); } }, '补足缺口 ' + need) : null,
          afford < 999 && afford > 0 ? h('button', { class: 'btn xs ghost', onclick: function () { q.set(afford); } }, '最多 ' + afford) : null)),
        h('div', null, h('small', null, '每列'), h('b', null, U.fmtMoney(each)), h('small', { class: 'muted' }, '定员 ' + U.fmtInt(sel.cap * cars) + ' 人')),
        h('div', null, h('small', null, '合计'), totEl)));
      if (!opts.length) box.appendChild(h('div', { class: 'callout warn' }, '本线站台最长 ' + maxCars + ' 节，' + F.shortOf(sel) + ' 没有合适的编组。'));
      box.appendChild(h('div', { class: 'modal-actions' },
        h('button', { class: 'btn', onclick: function () { self.closeScreen(); } }, '取消'),
        h('button', { class: 'btn primary', disabled: !opts.length ? true : null, onclick: function () {
          const r = F.buy(g, lid, svc, sel.id, cars, n);
          if (r.error) { self.toast(r.error, 'bad'); return; }
          sfx('trainBuy');
          self.toast('已购买 ' + F.shortOf(sel) + ' ' + cars + ' 节 × ' + n + ' 列，' + (lid ? '配属' + svcName : '停入车辆段'), 'good');
          self.closeScreen(); self.markUnsaved(); self.scheduleAutosave(); self.rerenderPage();
          if (!lid && F.allocPlan(g).moved) self.showFleetAlloc();   // 买入车辆段后直接看分配方案
        } }, ic('check', 14), '购买')));
      if (CM.I18n) CM.I18n.localize(box);
    };
    draw();
    this.openScreen(h('div', { class: 'card wide' }, this.cardHead('train', 'b-blue', lid ? '购买列车 · ' + svcName : '购买列车 · 车辆段'), h('div', { class: 'note' }, lid ? '本线站台最长 ' + maxCars + ' 节（受沿线最小车站限制）。买到的整列列车直接配属这个交路；车型按城市与年代开放。' : '买入后停在车辆段，可以按客流智能分配到缺车的线路。编组超过站台长度的列车不能上线，先看线路允许的编组；车型按城市与年代开放。'), box), function () { self.closeScreen(); });
  };
  // 调入列车：车辆段与其他线路的列车（按线路、车型与编组分组）
  UI.prototype.showTrainTransfer = function (lid, svc, svcName, maxCars) {
    const g = this.g(), self = this, box = h('div');
    const draw = function () {
      box.replaceChildren();
      const src = new Map();
      for (const t of g.fleet.trains) { if (t.line === lid && t.svc === svc) continue; const k = (t.line || '') + '|' + (t.line ? t.svc : ''); let a = src.get(k); if (!a) src.set(k, a = { line: t.line, svc: t.line ? t.svc : null, list: [] }); a.list.push(t); }
      const keys = Array.from(src.keys()).sort(function (a, b) { return (a[0] === '|' ? -1 : 0) - (b[0] === '|' ? -1 : 0); });
      if (!keys.length) box.appendChild(h('div', { class: 'note' }, '没有其他列车可以调入。'));
      for (const k of keys) {
        const s = src.get(k), L = s.line && g.net.lines[s.line];
        let use = '';
        if (L) { const inf = F.lineInfo(g, s.line) || [], av = inf.reduce(function (a, x) { return a + x.avail; }, 0), nd = inf.reduce(function (a, x) { return a + x.peakNeed; }, 0); use = '高峰需要 ' + nd + ' / 配属 ' + av + (av > nd ? '，约 ' + (av - nd) + ' 列富余' : ''); }
        const svcLabel = L && s.svc ? (F.lineInfo(g, s.line) || []).filter(function (x) { return x.id === s.svc; }).map(function (x) { return x.name; })[0] : null;
        box.appendChild(h('div', { class: 'fl-h' }, svcLabel || (L ? L.name : '车辆段（闲置）'), use ? h('span', { class: 'tiny muted', style: { marginLeft: '8px' } }, use) : null));
        const lineKmh = CM.Metro.lineKmh(g.net.lines[lid]);
        for (const x of groupTrains(g, s.list)) {
          const tooLong = x.cars > maxCars, slow = lineKmh > 80 && x.m.kmh < lineKmh, wrongSystem = !F.sysOk(g.mapId, x.m, CM.Metro.sysId(g.net.lines[lid])), ok = !tooLong && !slow && !wrongSystem;
          box.appendChild(h('div', { class: 'fo-unit' },
            h('span', { class: 'fo-pic', html: F.sideSVG(x.m, lineColor(g, lid), 84) }),
            h('div', { class: 'grow' }, h('b', null, F.shortOf(x.m) + ' · ' + x.cars + ' 节 × ' + x.ids.length), ok ? null : h('small', { class: 'bad' }, wrongSystem ? '列车与线路制式不兼容' : tooLong ? '编组超过本线站台长度（最长 ' + maxCars + ' 节）' : '最高 ' + x.m.kmh + ' km/h，低于本线运行速度 ' + lineKmh + ' km/h')),
            h('button', { class: 'btn sm', disabled: ok ? null : true, onclick: function () { sfx('trainMove'); F.move(g, [x.ids[x.ids.length - 1]], lid, svc); draw(); self.markUnsaved(); } }, '调入 1 列'),
            x.ids.length > 1 ? h('button', { class: 'btn sm ghost', disabled: ok ? null : true, onclick: function () { sfx('trainMove'); F.move(g, x.ids.slice(), lid, svc); draw(); self.markUnsaved(); } }, '全部') : null));
        }
      }
      box.appendChild(h('div', { class: 'modal-actions' }, h('button', { class: 'btn primary', onclick: function () { self.closeScreen(); self.scheduleAutosave(); self.rerenderPage(); } }, '完成')));
      if (CM.I18n) CM.I18n.localize(box);
    };
    draw();
    this.openScreen(h('div', { class: 'card wide' }, this.cardHead('route', 'b-blue', '调入列车 · ' + svcName), h('div', { class: 'note' }, '把车辆段的闲置列车或其他线路富余的列车调到这个交路，立即生效、不收费。'), box), function () { self.closeScreen(); self.rerenderPage(); });
  };
  function purchaseSettings(ui, g) {
    const systems = CFG.systems?.list || [null];
    const body = h('div', { class: 'fo-order' });
    const draw = function () {
      body.replaceChildren();
      for (const sys of systems) {
        const list = F.buyList(g, 0, sys);
        if (!list.length) continue;
        const title = CFG.systems?.[sys]?.name || '地铁';
        const apply = function (ids) {
          F.setBuyOrder(g, sys, null, ids);
          ui.markUnsaved(); ui.scheduleAutosave(); draw();
          if (CM.I18n) CM.I18n.localize(body);
        };
        const custom = g.fleet.buyOrder?.[orderKey(sys)]?.length;
        body.appendChild(h('div', { class: 'row' }, h('b', { class: 'grow' }, title),
          h('button', { class: 'btn ghost sm', disabled: !custom, onclick: () => apply([]) }, '恢复默认排序')));
        for (let i = 0; i < list.length; i++) {
          const m = list[i];
          const move = function (to, label, icon) {
            return h('button', { class: 'btn sm ghost', disabled: to < 0 || to >= list.length || to === i,
              'aria-label': label + ' · ' + F.shortOf(m), 'data-tip': label, onclick: function () {
                const ids = list.map(v => v.id);
                ids.splice(i, 1); ids.splice(to, 0, m.id); apply(ids);
              } }, icon);
          };
          body.appendChild(h('div', { class: 'fo-unit', 'data-model': m.id },
            h('b', { class: i ? 'muted' : 'good' }, String(i + 1)),
            h('div', { class: 'grow' }, h('b', null, F.nameOf(m)), h('small', null,
              m.kmh + ' km/h · ' + m.cap, ' ', '人/节', ' · ', U.fmtMoney(F.price(g, m, 1)), '/节')),
            h('div', { class: 'row' }, move(0, '置顶', '⇈'), move(i - 1, '上移', '↑'), move(i + 1, '下移', '↓'))));
        }
      }
      if (!body.childElementCount) body.appendChild(h('div', { class: 'note' }, '本年没有满足要求的车型'));
    };
    const details = h('details', { class: 'fo-priority', ontoggle: function () {
      if (!this.isConnected) return;
      if (ui.opsApp) ui.opsApp.orderOpen = this.open;
      if (this.open && !body.childElementCount) { draw(); if (CM.I18n) CM.I18n.localize(body); }
    } }, h('summary', null, '购车优先级'),
      h('div', { class: 'note' }, '随线配车、智能补车和运营建议都先调入合适的闲车，再按下方顺序购买本线可用的第一款车型。未达速度要求或已停售的车型会跳过。'),
      body);
    if (ui.opsApp?.orderOpen) { details.open = true; draw(); }
    return details;
  }
  // 车队总览
  UI.prototype.page_fleet = function () {
    const g = this.g(), self = this, fl = g.fleet; if (!fl) return null;
    const el = h('div'), old = fl.trains.filter(function (t) { return ageY(g, t) > F.model(t.model).life; }).length;
    let value = 0; for (const t of fl.trains) value += F.residual(g, t);
    const depot = fl.trains.filter(function (t) { return !t.line; });
    el.appendChild(h('div', { class: 'fo-sum' },
      h('div', null, h('small', null, '列车'), h('b', null, fl.trains.length + ' 列')),
      h('div', null, h('small', null, '车辆段闲置'), h('b', null, depot.length + ' 列')),
      h('div', null, h('small', null, '残值合计'), h('b', null, U.fmtMoney(value))),
      h('div', null, h('small', null, '超龄'), h('b', { class: old ? 'bad' : '' }, old + ' 列'))));
    const oldBy = F.oldByLine(g);
    if (old) el.appendChild(h('div', { class: 'callout warn', style: { marginTop: '6px' } }, h('span', null, '超龄列车：' + F.oldText(g, oldBy) + '。运营与维护费用 ×1.25。'),
      h('button', { class: 'btn sm', style: { marginLeft: '8px' }, onclick: function () { const ids = F.oldIds(g), v = g.fleet.trains.filter(function (t) { return ids.indexOf(t.id) >= 0; }).reduce(function (a, t) { return a + F.residual(g, t); }, 0);
        self.confirm('出售全部超龄列车', '出售 ' + ids.length + ' 列超龄列车，按残值回收约 ' + U.fmtMoney(v) + '。' + (fl.autoAlloc && fl.autoBuy === true ? '「智能分配与自动购车」打开着，下月初会按购车优先级补车。' : '出售后这些线路会缺车，可以买新车补上。'), '出售', function () { const r = F.sellOld(g); if (r.ok) { sfx('trainSell'); self.toast('已出售 ' + r.n + ' 列超龄列车，回收 ' + U.fmtMoney(r.value), 'good'); self.markUnsaved(); self.rerenderPage(); } });
      } }, '一键出售超龄列车')));
    const tbl = h('table', { class: 'tbl' }, h('tr', null, h('th', null, '线路'), h('th', null, '配属'), h('th', null, '高峰需要'), h('th', null, '超龄'), h('th', null, '运营')));
    for (const lid of M_sort(Object.keys(g.net.lines))) {
      const L = g.net.lines[lid], inf = F.lineInfo(g, lid) || [], av = inf.reduce(function (a, x) { return a + x.avail; }, 0), nd = inf.reduce(function (a, x) { return a + x.peakNeed; }, 0), o = fl.ops[lid];
      tbl.appendChild(h('tr', { class: 'clickable', onclick: function () { if (self.opsApp) self.opsApp.go('lines', lid); else self.openObj('line', lid, 'ops'); } }, h('td', null, h('span', { class: 'swatch', style: { background: AX.line(L), marginRight: '6px' } }), L.name), h('td', null, String(av)), h('td', { class: nd > av ? 'bad' : '' }, String(nd)), h('td', { class: oldBy.get(lid) ? 'bad' : '' }, String(oldBy.get(lid) || 0)), h('td', null, o && o.mode === 'manual' ? '手动' : '智能')));
    }
    el.appendChild(h('div', { class: 'tbl-wrap' }, tbl));
    el.appendChild(h('div', { class: 'fl-h fo-svc-head', style: { marginTop: '10px' } }, h('span', { class: 'grow' }, '车辆段'),
      h('button', { class: 'btn sm', onclick: function () { self.showTrainShop(null, null, '车辆段', 8); } }, ic('plus', 14), '购买入库'),
      h('button', { class: 'btn sm primary', onclick: function () { self.showFleetAlloc(); } }, ic('train', 14), '智能分配')));
    const allocOn = !!fl.autoAlloc, buyOn = allocOn && fl.autoBuy === true;
    const setting = function (key, label, desc, on, disabled) {
      return h('div', { class: 'fo-auto' }, h('span', { class: 'grow' }, h('b', null, label), h('small', null, desc)),
        h('button', { class: 'switch' + (on ? ' on' : ''), role: 'switch', 'aria-checked': String(on), 'aria-label': label,
          disabled: disabled || null, onclick: function () { fl[key] = !fl[key]; sfx('toggle'); self.markUnsaved(); self.rerenderPage(); }
        }, h('i')));
    };
    el.append(setting('autoAlloc', '每月自动分配闲置列车', '月初把车辆段的列车调给缺车的交路。手动调度的线路不参与。', allocOn, false),
      setting('autoBuy', '缺车时自动购车', '开启智能分配后，按购车优先级和可用资金补足缺口。', buyOn, !allocOn));
    el.appendChild(purchaseSettings(self, g));
    if (!depot.length) el.appendChild(h('div', { class: 'note' }, '没有闲置列车。线路调整后没有归属的列车、从线路调回的列车和买入车辆段的列车停在这里。'));
    const refresh = function () { self.markUnsaved(); self.scheduleAutosave(); self.rerenderPage(); };
    for (const x of groupTrains(g, depot)) el.appendChild(h('div', { class: 'fo-unit' },
      h('span', { class: 'fo-pic', html: F.sideSVG(x.m, '#2f6fa8', 84) }),
      h('div', { class: 'grow' }, h('b', null, F.shortOf(x.m) + ' · ' + x.cars + ' 节 × ' + x.ids.length), h('small', null, '残值约 ' + U.fmtMoney(x.value) + (x.old ? ' · ' + x.old + ' 列超龄' : ''))),
      h('button', { class: 'btn sm ghost', onclick: function () { self.showTrainSell(x, refresh); } }, '出售')));
    el.appendChild(h('div', { class: 'note', style: { marginTop: '8px' } }, '在线路的「列车运营」分页也可以调入车辆段的列车，或为单个交路买车。'));
    // 车型一览：当年在售与以后开放的车型
    const y = g.clock.y, ml = h('div', { class: 'fo-units' });
    for (const m of F.available(g.mapId, y).concat(F.upcoming(g.mapId, y))) {
      const on = m.from <= y;
      ml.appendChild(h('div', { class: 'fo-unit' + (on ? '' : ' locked') },
        h('span', { class: 'fo-pic', html: F.sideSVG(m, '#2f6fa8', 60) }),
        h('div', { class: 'grow' }, h('b', null, F.nameOf(m)), h('small', null, '每节 ' + m.cap + ' 人 · 运营成本 ×' + m.ops.toFixed(2))),
        on ? h('small', { class: 'good fo-st' }, '在售') : h('span', { class: 'fo-lock fo-st' }, ic('lock', 12), m.from + ' 年开放')));
    }
    el.appendChild(h('div', { class: 'fl-h', style: { marginTop: '12px' } }, '车型一览'));
    el.appendChild(ml);
    el.appendChild(h('div', { class: 'note' }, '车型按城市与年代开放：开放当年 1 月会发出通知，已停产的车型不再列出。'));
    return { title: '车队', el: el };
  };
  const M_sort = function (ids) { return CM.Metro.sortIds(ids); };
})(window.CM);
