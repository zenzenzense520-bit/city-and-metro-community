#!/usr/bin/env node
// OSM Overpass -> VinsonFung/city-and-metro js/geo_<id>.js 预处理管线
// 支持分层下载、本地持久化缓存、主/备 Overpass 镜像自动切换、多边形缝合、Douglas-Peucker 简化、俄汉译名转换及精确差分 ZigZag 编码
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CACHE_ROOT = path.resolve(process.env.CM_OSM_CACHE || path.join(os.tmpdir(), 'city-metro-osm-cache'));
const OVERPASS_ENDPOINTS = [
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
  'https://overpass-api.de/api/interpreter',
];

// 与 js/geo.js 完全一致的编码函数
function encCoords(pts) {
  let s = '', px = 0, py = 0;
  const put = (v) => {
    let u = v < 0 ? ~(v << 1) : (v << 1);
    while (u >= 32) {
      s += String.fromCharCode((32 | (u & 31)) + 63);
      u >>>= 5;
    }
    s += String.fromCharCode(u + 63);
  };
  for (let k = 0; k + 1 < pts.length; k += 2) {
    const x = Math.round(pts[k] * 64);
    const y = Math.round(pts[k + 1] * 64);
    put(x - px);
    put(y - py);
    px = x;
    py = y;
  }
  return s;
}

// 点到线段距离平方
function distSqSeg(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const l2 = dx * dx + dy * dy;
  let t = l2 > 0 ? ((px - ax) * dx + (py - ay) * dy) / l2 : 0;
  if (t < 0) t = 0;
  else if (t > 1) t = 1;
  const qx = ax + t * dx - px, qy = ay + t * dy - py;
  return qx * qx + qy * qy;
}

// Douglas-Peucker 折线简化，输入输出均为平铺数组 [x0, y0, x1, y1, ...]
function simplifyFlat(pts, eps) {
  const n = pts.length / 2;
  if (n <= 2 || eps <= 0) return pts;
  const eps2 = eps * eps;
  const keep = new Uint8Array(n);
  keep[0] = 1;
  keep[n - 1] = 1;
  const stack = [[0, n - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    let maxD = -1, idx = -1;
    const ax = pts[2 * a], ay = pts[2 * a + 1], bx = pts[2 * b], by = pts[2 * b + 1];
    for (let i = a + 1; i < b; i++) {
      const d = distSqSeg(pts[2 * i], pts[2 * i + 1], ax, ay, bx, by);
      if (d > maxD) { maxD = d; idx = i; }
    }
    if (maxD > eps2 && idx > a) {
      keep[idx] = 1;
      stack.push([a, idx], [idx, b]);
    }
  }
  const out = [];
  for (let i = 0; i < n; i++) {
    if (keep[i]) out.push(pts[2 * i], pts[2 * i + 1]);
  }
  return out;
}

function simplifyRing(pts, eps) {
  const n = pts.length / 2;
  if (n < 4) return pts;
  // 去掉闭合重复尾点再按开折线两段简化
  const closed = Math.hypot(pts[0] - pts[pts.length - 2], pts[1] - pts[pts.length - 1]) < 1e-4;
  const base = closed ? pts.slice(0, -2) : pts;
  const m = base.length / 2;
  if (m < 3) return [];
  // 找最远点对切分，防止环首尾处退化
  let farI = 1, maxD = -1;
  for (let i = 1; i < m; i++) {
    const d = (base[2 * i] - base[0]) ** 2 + (base[2 * i + 1] - base[1]) ** 2;
    if (d > maxD) { maxD = d; farI = i; }
  }
  const seg1 = base.slice(0, 2 * (farI + 1));
  const seg2 = base.slice(2 * farI).concat([base[0], base[1]]);
  const s1 = simplifyFlat(seg1, eps);
  const s2 = simplifyFlat(seg2, eps);
  const merged = s1.slice(0, -2).concat(s2.slice(0, -2));
  return merged.length >= 6 ? merged : [];
}

function ringArea(pts) {
  let a = 0;
  const n = pts.length / 2;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    a += pts[2 * i] * pts[2 * j + 1] - pts[2 * j] * pts[2 * i + 1];
  }
  return Math.abs(a) / 2;
}

// 缝合 OSM multipolygon/boundary 成员线段成闭合环
function stitchRings(segments) {
  const rings = [];
  const open = [];
  const pKey = (x, y) => `${Math.round(x * 1e5)},${Math.round(y * 1e5)}`;
  for (const seg of segments) {
    if (!seg || seg.length < 2) continue;
    const f = seg[0], l = seg[seg.length - 1];
    if (seg.length >= 4 && Math.abs(f.lat - l.lat) < 1e-6 && Math.abs(f.lon - l.lon) < 1e-6) {
      rings.push(seg);
    } else {
      open.push(seg.slice());
    }
  }
  // 贪心按端点拼接
  const used = new Uint8Array(open.length);
  for (let i = 0; i < open.length; i++) {
    if (used[i]) continue;
    used[i] = 1;
    let chain = open[i].slice();
    let changed = true;
    while (changed) {
      changed = false;
      const head = chain[0], tail = chain[chain.length - 1];
      if (chain.length >= 4 && pKey(head.lat, head.lon) === pKey(tail.lat, tail.lon)) break;
      const hk = pKey(head.lat, head.lon), tk = pKey(tail.lat, tail.lon);
      for (let j = i + 1; j < open.length; j++) {
        if (used[j]) continue;
        const s = open[j], sh = s[0], st = s[s.length - 1];
        const shk = pKey(sh.lat, sh.lon), stk = pKey(st.lat, st.lon);
        if (tk === shk) {
          chain = chain.concat(s.slice(1)); used[j] = 1; changed = true; break;
        } else if (tk === stk) {
          chain = chain.concat(s.slice(0, -1).reverse()); used[j] = 1; changed = true; break;
        } else if (hk === stk) {
          chain = s.slice(0, -1).concat(chain); used[j] = 1; changed = true; break;
        } else if (hk === shk) {
          chain = s.slice(1).reverse().concat(chain); used[j] = 1; changed = true; break;
        }
      }
    }
    if (chain.length >= 3) {
      const f = chain[0], l = chain[chain.length - 1];
      const d = Math.hypot(f.lat - l.lat, f.lon - l.lon);
      if (d < 0.002) rings.push(chain);
    }
  }
  return rings;
}

// 莫斯科常用俄文 -> 简体中文词典 + 西里尔音译兜底
const RU_DICT = {
  // 水系
  'Москва': '莫斯科河', 'река Москва': '莫斯科河', 'Москва-река': '莫斯科河',
  'Яуза': '亚乌扎河', 'Канал имени Москвы': '莫斯科运河', 'Водоотводный канал': '排水运河',
  'Химкинское водохранилище': '希姆基水库', 'Клязьминское водохранилище': '克利亚济马水库',
  'Сетунь': '谢通河', 'Сходня': '斯霍德尼亚河', 'Пахра': '帕赫拉河', 'Пехорка': '佩霍尔卡河',
  'Битца': '比察河', 'Лихоборка': '利霍博尔卡河', 'Чермянка': '切尔缅卡河', 'Городня': '戈罗德尼亚河',
  'Борисовские пруды': '鲍里索沃池塘', 'Царицынские пруды': '察里津诺池塘', 'Чистые пруды': '洁净塘',
  'Патриаршие пруды': '牧首池塘', 'Гребной канал': '赛艇运河', 'Строгинский затон': '斯特罗吉诺湾',
  // 行政大区（Okrugs）与周边市
  'Центральный административный округ': '中央行政区',
  'Северный административный округ': '北部行政区',
  'Северо-Восточный административный округ': '东北行政区',
  'Восточный административный округ': '东部行政区',
  'Юго-Восточный административный округ': '东南行政区',
  'Южный административный округ': '南部行政区',
  'Юго-Западный административный округ': '西南行政区',
  'Западный административный округ': '西部行政区',
  'Северо-Западный административный округ': '西北行政区',
  'Новомосковский административный округ': '新莫斯科行政区',
  'Троицкий административный округ': '特罗伊茨克行政区',
  'Химки': '希姆基', 'Мытищи': '梅季希', 'Балашиха': '巴拉希哈', 'Люберцы': '柳别尔齐',
  'Королёв': '科罗廖夫', 'Красногорск': '克拉斯诺戈尔斯克', 'Одинцово': '奥金佐沃',
  'Долгопрудный': '多尔戈普鲁德内', 'Реутов': '列乌托夫', 'Видное': '维德诺耶',
  'Дзержинский': '捷尔任斯基', 'Котельники': '科捷利尼基', 'Лыткарино': '雷特卡里诺',
  'Щербинка': '谢尔宾卡', 'Коммунарка': '科穆纳尔卡', 'Сколково': '斯科尔科沃',
  'Московский': '莫斯科夫斯基', 'Домодедово': '多莫杰多沃', 'Подольск': '波多利斯克',
  // 主要干道与环路
  'МКАД': '莫斯科环城公路', 'Московская кольцевая автомобильная дорога': '莫斯科环城公路',
  'Третье транспортное кольцо': '第三环路', 'ТТК': '第三环路',
  'Садовое кольцо': '花园环路', 'Бульварное кольцо': '林荫环路',
  'Тверская улица': '特维尔大街', 'Ленинградский проспект': '列宁格勒大街',
  'Ленинградское шоссе': '列宁格勒公路', 'Ленинский проспект': '列宁大街',
  'Кутузовский проспект': '库图佐夫斯基大街', 'Проспект Мира': '和平大街',
  'проспект Мира': '和平大街', 'Ярославское шоссе': '雅罗斯拉夫尔公路',
  'Варшавское шоссе': '华沙公路', 'Каширское шоссе': '卡希拉公路',
  'Волгоградский проспект': '伏尔加格勒大街', 'Рязанский проспект': '梁赞大街',
  'Шоссе Энтузиастов': '热忱者公路', 'шоссе Энтузиастов': '热忱者公路',
  'Щёлковское шоссе': '晓尔科沃公路', 'Дмитровское шоссе': '德米特罗夫公路',
  'Алтуфьевское шоссе': '阿尔图菲耶沃公路', 'Волоколамское шоссе': '沃洛科拉姆斯克公路',
  'Рублёвское шоссе': '鲁布廖沃公路', 'Можайское шоссе': '莫扎伊斯克公路',
  'Киевское шоссе': '基辅公路', 'Калужское шоссе': '卡卢加公路',
  'Профсоюзная улица': '工会大街', 'проспект Вернадского': '维尔纳茨基大街',
  'Мичуринский проспект': '米丘林大街', 'Ломоносовский проспект': '罗蒙诺索夫大街',
  'Нахимовский проспект': '纳希莫夫大街', 'Севастопольский проспект': '塞瓦斯托波尔大街',
  'Андропова проспект': '安德罗波夫大街', 'проспект Андропова': '安德罗波夫大街',
  'Новый Арбат': '新阿尔巴特街', 'улица Новый Арбат': '新阿尔巴特街',
  'Звенигородское шоссе': '兹韦尼哥罗德公路', 'Московский скоростной диаметр': '莫斯科高速直径线',
  'Северо-Восточная хорда': '东北快速干线', 'Северо-Западная хорда': '西北快速干线',
  'Юго-Восточная хорда': '东南快速干线', 'Южная рокада': '南部联络线',
  // 公园与森林
  'Лосиный Остров': '洛西内奥斯特罗夫国家公园', 'Национальный парк «Лосиный остров»': '洛西内奥斯特罗夫国家公园',
  'Битцевский лес': '比察森林公园', 'Природно-исторический парк «Битцевский лес»': '比察森林公园',
  'Измайловский парк': '伊兹迈洛沃公园', 'Измайловский лесопарк': '伊兹迈洛沃森林公园',
  'Сокольники': '索科尔尼基公园', 'Парк Сокольники': '索科尔尼基公园',
  'Парк Горького': '高尔基公园', 'ЦПКиО им. Горького': '高尔基公园',
  'Царицыно': '察里津诺公园', 'Коломенское': '科洛缅斯科耶庄园',
  'Кусково': '库斯科沃公园', 'Кузьминки': '库兹明基公园',
  'Филёвский парк': '菲利公园', 'Воробьёвы горы': '麻雀山',
  'Серебряный Бор': '银松林', 'Покровское-Стрешнево': '波克罗夫斯科耶-斯特列什涅沃公园',
  'Тимирязевский парк': '季米里亚泽夫森林公园', 'Главный ботанический сад': '总植物园',
  'ВДНХ': '全俄展览中心', 'Парк Победы': '胜利公园', 'Парк Зарядье': '扎里亚季耶公园',
  // 铁路线与总站
  'Малое кольцо МЖД': '莫斯科小环铁路',
  'Малое кольцо Московской железной дороги': '莫斯科小环铁路',
  'Московское центральное кольцо': '莫斯科中央环线',
  'Московская окружная железная дорога': '莫斯科小环铁路',
  'Октябрьская железная дорога': '十月铁路',
  'Смоленское напр. МЖД': '白俄罗斯方向铁路',
  'Смоленское направление Московской железной дороги': '白俄罗斯方向铁路',
  'Горьковское направление': '高尔基方向铁路',
  'Киевское направление Московской железной дороги': '基辅方向铁路',
  'Ярославское направление МЖД': '雅罗斯拉夫尔方向铁路',
  'Рижское направление': '里加方向铁路',
  'Рижское направление МЖД': '里加方向铁路',
  'Транссибирская магистраль': '西伯利亚大铁路',
  'Современный ход Транссибирской магистрали': '西伯利亚大铁路',
  'Алексеевская соединительная линия МЖД': '阿列克谢耶夫联络铁路',
  'Алексеевская соединительная ветвь': '阿列克谢耶夫联络铁路',
  // 莫斯科州卫星城市与行政区
  'Одинцовский городской округ': '奥金佐沃',
  'Ленинский городской округ': '列宁区（维德诺耶）',
  'городской округ Химки': '希姆基',
  'городской округ Мытищи': '梅季希',
  'городской округ Балашиха': '巴拉希哈',
  'городской округ Люберцы': '柳别尔齐',
  'городской округ Красногорск': '克拉斯诺戈尔斯克',
  'городской округ Долгопрудный': '多尔戈普鲁德内',
  'городской округ Королёв': '科罗廖夫',
  'городской округ Реутов': '列乌托夫',
  'городской округ Котельники': '科捷利尼基',
  'городской округ Лыткарино': '雷特卡里诺',
  'городской округ Подольск': '波多利斯克',
  'городской округ Домодедово': '多莫杰多沃',
  'городской округ Лобня': '洛布尼亚',
  'городской округ Щёлково': '晓尔科沃',
  'городской округ Жуковский': '茹科夫斯基',
  'Пушкинский городской округ': '普希金诺',
  'Богородский городской округ': '博戈罗茨克',
  'Раменский муниципальный округ': '拉缅斯科耶',
  'муниципальный округ Истра': '伊斯特拉',
  'городской округ Солнечногорск': '索尔涅奇诺戈尔斯克',
  'район Коммунарка': '科穆纳尔卡区',
  'район Щербинка': '谢尔宾卡区',
  'район Троицк': '特罗伊茨克区',
  'Можайский район': '莫扎伊斯克区',
  'Филимонковский район': '菲利蒙科沃区',
  'Битцевский парк': '比察森林公园',
  'ООПТ Измайлово': '伊兹迈洛沃森林公园',
  'ООПТ «Царицыно»': '察里津诺公园',
  'Музей-заповедник «Царицыно»': '察里津诺庄园公园',
  'Лосиный остров': '洛西内奥斯特罗夫国家公园',
  'Национальный парк Лосиный остров': '洛西内奥斯特罗夫国家公园',
  'Ленинградский вокзал': '列宁格勒站', 'Ярославский вокзал': '雅罗斯拉夫尔站',
  'Казанский вокзал': '喀山站', 'Курский вокзал': '库尔斯克站',
  'Павелецкий вокзал': '帕韦列茨站', 'Киевский вокзал': '基辅站',
  'Белорусский вокзал': '白俄罗斯站', 'Савёловский вокзал': '萨维奥洛沃站',
  'Рижский вокзал': '里加站', 'Восточный вокзал': '莫斯科东站',
  'Москва-Пассажирская': '列宁格勒站', 'Москва-Пассажирская-Ярославская': '雅罗斯拉夫尔站',
  'Москва-Пассажирская-Казанская': '喀山站', 'Москва-Пассажирская-Курская': '库尔斯克站',
  'Москва-Пассажирская-Павелецкая': '帕韦列茨站', 'Москва-Пассажирская-Киевская': '基辅站',
  'Москва-Пассажирская-Смоленская': '白俄罗斯站', 'Москва-Бутырская': '萨维奥洛沃站',
  // 经典地铁站
  'Охотный Ряд': '猎人商行', 'Охотный ряд': '猎人商行', 'Библиотека имени Ленина': '列宁图书馆',
  'Кропоткинская': '克鲁泡特金', 'Парк культуры': '文化公园', 'Парк Культуры': '文化公园', 'Фрунзенская': '伏龙芝',
  'Москва-Октябрьская': '列宁格勒站', 'Москва-Ярославская': '雅罗斯拉夫尔站', 'Москва-Казанская': '喀山站',
  'Москва-Курская': '库尔斯克站', 'Москва-Павелецкая': '帕韦列茨站', 'Москва-Киевская': '基辅站',
  'Москва-Смоленская': '白俄罗斯站', 'Москва-Рижская': '里加站', 'Москва-Савёловская': '萨维奥洛沃站',
  'Деловой центр': '商务中心', 'Тестовская': '莫斯科城', 'Москва-Сити (Тестовская)': '莫斯科城',
  'Спортивная': '体育场', 'Воробьёвы горы': '麻雀山', 'Университет': '大学',
  'Проспект Вернадского': '维尔纳茨基大街', 'Юго-Западная': '西南',
  'Лубянка': '卢比扬卡', 'Чистые пруды': '洁净塘', 'Красные Ворота': '红门',
  'Комсомольская': '共青团', 'Красносельская': '红村', 'Сокольники': '索科尔尼基',
  'Преображенская площадь': '主显圣容广场', 'Черкизовская': '切尔基佐沃',
  'Киевская': '基辅', 'Краснопресненская': '红普列斯尼亚', 'Белорусская': '白俄罗斯',
  'Новослободская': '新镇', 'Проспект Мира': '和平大街', 'Курская': '库尔斯克',
  'Таганская': '塔甘卡', 'Павелецкая': '帕韦列茨', 'Добрынинская': '多布雷宁',
  'Октябрьская': '十月', 'Арбатская': '阿尔巴特', 'Смоленская': '斯摩棱斯克',
  'Площадь Революции': '革命广场', 'Театральная': '剧院', 'Тверская': '特维尔',
  'Пушкинская': '普希金', 'Чеховская': '契诃夫', 'Маяковская': '马雅可夫斯基',
  'Динамо': '迪纳摩', 'Аэропорт': '机场', 'Сокол': '雄鹰', 'Войковская': '沃伊科夫',
  'Речной вокзал': '河港站', 'Ховрино': '霍夫里诺', 'Новокузнецкая': '新库兹涅茨克',
  'Третьяковская': '特列季亚科夫', 'Автозаводская': '汽车厂', 'Коломенская': '科洛缅斯科耶',
  'Каширская': '卡希拉', 'Кантемировская': '坎捷米罗夫', 'Царицыно': '察里津诺',
  'Орехово': '奥列霍沃', 'Домодедовская': '多莫杰多沃', 'Китай-город': '基泰城',
  'Тургеневская': '屠格涅夫', 'Сухаревская': '苏哈列夫', 'Рижская': '里加',
  'Алексеевская': '阿列克谢耶夫', 'Медведково': '梅德韦德科沃', 'Бабушкинская': '巴布什金',
  'Ботанический сад': '植物园', 'Свиблово': '斯维布洛沃', 'Отрадное': '奥特拉德诺耶',
  'Владыкино': '弗拉德基诺', 'Алтуфьево': '阿尔图菲耶沃', 'Бибирево': '比比列沃',
  'Петровско-Разумовская': '彼得罗夫-拉祖莫夫', 'Тимирязевская': '季米里亚泽夫',
  'Дмитровская': '德米特罗夫', 'Савёловская': '萨维奥洛沃', 'Менделеевская': '门捷列夫',
  'Цветной бульвар': '彩色林荫道', 'Боровицкая': '博罗维茨基', 'Полянка': '波良卡',
  'Серпуховская': '谢尔普霍夫', 'Тульская': '图拉', 'Нагатинская': '纳加京',
  'Нагорная': '纳戈尔纳亚', 'Нахимовский проспект': '纳希莫夫大街', 'Севастопольская': '塞瓦斯托波尔',
  'Чертановская': '切尔塔诺沃', 'Южная': '南方', 'Пражская': '布拉格',
  'Аннино': '安尼诺', 'Бульвар Дмитрия Донского': '德米特里·顿斯科伊林荫道',
  'Ленинский проспект': '列宁大街', 'Академическая': '科学院', 'Профсоюзная': '工会',
  'Новые Черёмушки': '新切廖穆什基', 'Калужская': '卡卢加', 'Беляево': '别利亚耶沃',
  'Коньково': '孔科沃', 'Тёплый Стан': '捷普雷斯坦', 'Ясенево': '亚谢涅沃',
  'Новоясеневская': '新亚谢涅沃', 'Выставочная': '展览中心', 'Деловой центр': '商务中心',
  'Международная': '国际', 'Москва-Сити': '莫斯科城', 'Шелепиха': '谢列皮哈',
  'Хорошёвская': '霍罗绍沃', 'ЦСКА': '中央陆军', 'Петровский парк': '彼得罗夫公园',
  'Парк Победы': '胜利公园', 'Славянский бульвар': '斯拉夫林荫道', 'Кунцевская': '昆采沃',
  'Молодёжная': '青年', 'Крылатское': '克雷拉茨科耶', 'Строгино': '斯特罗吉诺',
  'Мякинино': '米亚基尼诺', 'Митино': '米季诺', 'Тушинская': '图希诺',
  'Сходненская': '斯霍德尼亚', 'Планерная': '滑翔机', 'Щукинская': '舒金诺',
  'Октябрьское Поле': '十月原野', 'Полежаевская': '波列扎耶夫', 'Беговая': '赛马场',
  'Улица 1905 года': '1905年街', 'Баррикадная': '街垒', 'Бауманская': '鲍曼',
  'Электрозаводская': '电机厂', 'Семёновская': '谢苗诺夫', 'Партизанская': '游击队',
  'Измайловская': '伊兹迈洛沃', 'Первомайская': '五一', 'Щёлковская': '晓尔科沃',
  'Авиамоторная': '航空发动机', 'Шоссе Энтузиастов': '热忱者公路', 'Перово': '佩罗沃',
  'Новогиреево': '新吉列耶沃', 'Новокосино': '新科西诺', 'Выхино': '维希诺',
  'Кузьминки': '库兹明基', 'Текстильщики': '纺织工', 'Волгоградский проспект': '伏尔加格勒大街',
  'Пролетарская': '无产者', 'Марксистская': '马克思主义者', 'Площадь Ильича': '伊里奇广场',
  'Римская': '罗马', 'Крестьянская Застава': '农民关口', 'Дубровка': '杜布罗夫卡',
  'Кожуховская': '科茹霍沃', 'Печатники': '印刷工', 'Люблино': '柳布利诺',
  'Марьино': '马里诺', 'Братиславская': '布拉迪斯拉发', 'Зябликово': '佳布利科沃',
  'Красногвардейская': '赤卫队', 'Алма-Атинская': '阿拉木图', 'Жулебино': '茹列比诺',
  'Котельники': '科捷利尼基', 'Некрасовка': '涅克拉索夫卡', 'Рассказовка': '拉斯卡佐夫卡',
  'Аэропорт Внуково': '伏努科沃机场', 'Саларьево': '萨拉里耶沃', 'Филатов Луг': '菲拉托夫草地',
  'Коммунарка': '科穆纳尔卡', 'Новомосковская': '新莫斯科', 'Физтех': '物理技术学院',
  // MCC 车站
  'Лужники': '卢日尼基', 'Площадь Гагарина': '加加林广场', 'Крымская': '克里米亚',
  'Верхние Котлы': '上科特雷', 'ЗИЛ': '利哈乔夫汽车厂', 'Нижегородская': '下诺夫哥罗德',
  'Андроновка': '安德罗诺夫卡', 'Локомотив': '火车头', 'Ростокино': '罗斯托基诺',
  'Окружная': '环城', 'Лихоборы': '利霍博雷', 'Коптево': '科普捷沃',
  'Балтийская': '波罗的海', 'Стрешнево': '斯特列什涅沃', 'Панфиловская': '潘菲洛夫',
  'Зорге': '佐尔格', 'Хорошёво': '霍罗绍沃', 'Кутузовская': '库图佐夫',
  'Деловой центр (МЦК)': '商务中心', 'Шелепиха (МЦК)': '谢列皮哈', 'Измайлово': '伊兹迈洛沃',
  'Соколиная Гора': '雄鹰山', 'Угрешская': '乌格列什', 'Бульвар Рокоссовского': '罗科索夫斯基林荫道',
  'Белокаменная': '白石',
  // 常见区名 (Raion)
  'Тверской район': '特维尔区', 'Арбат': '阿尔巴特区', 'район Арбат': '阿尔巴特区',
  'Хамовники': '哈莫夫尼基区', 'район Хамовники': '哈莫夫尼基区',
  'Замоскворечье': '莫斯科河畔区', 'район Замоскворечье': '莫斯科河畔区',
  'Якиманка': '亚基曼卡区', 'район Якиманка': '亚基曼卡区',
  'Пресненский район': '普列斯尼亚区', 'Басманный район': '巴斯曼区',
  'Таганский район': '塔甘卡区', 'Мещанский район': '梅先斯基区',
  'Красносельский район': '红村区', 'район Раменки': '拉缅基区',
  'район Дорогомилово': '多罗戈米洛沃区', 'район Сокольники': '索科尔尼基区',
  'район Измайлово': '伊兹迈洛沃区', 'район Чертаново Северное': '北切尔塔诺沃区',
  'район Чертаново Центральное': '中切尔塔诺沃区', 'район Чертаново Южное': '南切尔塔诺沃区',
  'район Ясенево': '亚谢涅沃区', 'район Марьино': '马里诺区', 'район Строгино': '斯特罗吉诺区',
  'район Митино': '米季诺区', 'район Отрадное': '奥特拉德诺耶区',
  'район Внуково': '伏努科沃区', 'Молжаниновский район': '莫尔扎尼诺沃区',
  'район Солнцево': '松采沃区', 'район Ново-Переделкино': '新佩列杰尔基诺区',
  'район Северное Бутово': '北布托沃区', 'район Южное Бутово': '南布托沃区',
  'район Куркино': '库尔基诺区', 'район Некрасовка': '涅克拉索夫卡区',
  'район Косино-Ухтомский': '科西诺-乌赫托姆斯基区', 'район Кунцево': '昆采沃区',
  'район Крылатское': '克雷拉茨科耶区', 'район Филёвский Парк': '菲利公园区',
  'район Фили-Давыдково': '菲利-达维德科沃区', 'район Очаково-Матвеевское': '奥恰科沃-马特韦耶夫斯科耶区',
  'район Тропарёво-Никулино': '特罗帕廖沃-尼库利诺区', 'район Проспект Вернадского': '维尔纳茨基大街区',
  'Ломоносовский район': '罗蒙诺索夫区', 'Гагаринский район': '加加林区',
  'Академический район': '科学院区', 'район Черёмушки': '切廖穆什基区',
  'район Коньково': '孔科沃区', 'район Тёплый Стан': '捷普雷斯坦区',
  'район Зюзино': '久济诺区', 'район Котловка': '科特洛夫卡区',
  'Обручевский район': '奥布鲁切夫区', 'Даниловский район': '达尼洛夫区',
  'Донской район': '顿斯科伊区', 'Нагорный район': '纳戈尔内区',
  'район Нагатино-Садовники': '纳加京诺-萨多夫尼基区', 'район Нагатинский Затон': '纳加京诺湾区',
  'район Москворечье-Сабурово': '莫斯科河口-萨布罗沃区', 'район Царицыно': '察里津诺区',
  'район Орехово-Борисово Северное': '北奥列霍沃-鲍里索沃区', 'район Орехово-Борисово Южное': '南奥列霍沃-鲍里索沃区',
  'район Братеево': '布拉捷耶沃区', 'район Зябликово': '佳布利科沃区',
  'район Бирюлёво Восточное': '东比留廖沃区', 'район Бирюлёво Западное': '西比留廖沃区',
  'район Лефортово': '列福尔托沃区', 'Нижегородский район': '下诺夫哥罗德区',
  'Южнопортовый район': '南港区', 'район Печатники': '印刷工区',
  'район Текстильщики': '纺织工区', 'район Кузьминки': '库兹明基区',
  'Рязанский район': '梁赞区', 'район Выхино-Жулебино': '维希诺-茹列比诺区',
  'район Люблино': '柳布利诺区', 'район Капотня': '卡波特尼亚区',
  'район Соколиная Гора': '雄鹰山区', 'район Преображенское': '主显圣容区',
  'район Богородское': '博戈罗茨科耶区', 'район Метрогородок': '地铁城区',
  'район Гольяново': '戈利亚诺沃区', 'район Северное Измайлово': '北伊兹迈洛沃区',
  'район Восточное Измайлово': '东伊兹迈洛沃区', 'район Ивановское': '伊万诺夫斯科耶区',
  'район Перово': '佩罗沃区', 'район Новогиреево': '新吉列耶沃区',
  'район Вешняки': '韦什尼亚基区', 'район Новокосино': '新科西诺区',
  'район Восточный': '东方区', 'Алексеевский район': '阿列克谢耶夫区',
  'Останкинский район': '奥斯坦金诺区', 'район Марьина Роща': '马里纳林区',
  'Бутырский район': '布特尔斯基区', 'район Марфино': '马尔菲诺区',
  'район Ростокино': '罗斯托基诺区', 'район Свиблово': '斯维布洛沃区',
  'Бабушкинский район': '巴布什金区', 'Лосиноостровский район': '洛西内奥斯特罗夫区',
  'Ярославский район': '雅罗斯拉夫尔区', 'район Северное Медведково': '北梅德韦德科沃区',
  'район Южное Медведково': '南梅德韦德科沃区', 'район Бибирево': '比比列沃区',
  'Алтуфьевский район': '阿尔图菲耶沃区', 'район Лианозово': '利亚诺佐沃区',
  'район Северный': '北方区', 'район Аэропорт': '机场区',
  'район Беговой': '赛马场区', 'Савёловский район': '萨维奥洛沃区',
  'Тимирязевский район': '季米里亚泽夫区', 'район Коптево': '科普捷沃区',
  'район Сокол': '雄鹰区', 'Войковский район': '沃伊科夫区',
  'Головинский район': '戈洛温斯基区', 'район Ховрино': '霍夫里诺区',
  'район Левобережный': '左岸区', 'Хорошёвский район': '霍罗绍沃区',
  'район Западное Дегунино': '西杰古尼诺区', 'район Восточное Дегунино': '东杰古尼诺区',
  'Бескудниковский район': '别斯库德尼科沃区', 'Дмитровский район': '德米特罗夫区',
  'район Щукино': '舒金诺区', 'район Хорошёво-Мнёвники': '霍罗绍沃-姆尼奥夫尼基区',
  'район Покровское-Стрешнево': '波克罗夫斯科耶-斯特列什涅沃区',
  'район Южное Тушино': '南图希诺区', 'район Северное Тушино': '北图希诺区',
};

// 俄语西里尔字母简易音译为简体中文（用于词典未命中的莫斯科次干道/小区）
const RU_SYLLABLE = {
  а: '阿', б: '布', в: '夫', г: '格', д: '德', е: '耶', ё: '约', ж: '热', з: '兹',
  и: '伊', й: '伊', к: '克', л: '尔', м: '姆', н: '恩', о: '奥', п: '普', р: '尔',
  с: '斯', т: '特', у: '乌', ф: '夫', х: '赫', ц: '茨', ч: '奇', ш: '什', щ: '希',
  ъ: '', ы: '厄', ь: '', э: '埃', ю: '尤', я: '亚',
};
const RU_CV = {
  ба: '巴', бе: '别', би: '比', бо: '博', бу: '布', бы: '贝',
  ва: '瓦', ве: '韦', ви: '维', во: '沃', ву: '武', вы: '维',
  га: '加', ге: '格', ги: '吉', го: '戈', гу: '古',
  да: '达', де: '杰', ди: '迪', до: '多', ду: '杜', ды: '德',
  жа: '扎', же: '热', жи: '日', жо: '若', жу: '朱',
  за: '扎', зе: '泽', зи: '济', зо: '佐', зу: '祖', зы: '济',
  ка: '卡', ке: '凯', ки: '基', ко: '科', ку: '库', кы: '克',
  ла: '拉', ле: '列', ли: '利', ло: '洛', лу: '卢', лы: '雷', ля: '利亚',
  ма: '马', ме: '梅', ми: '米', мо: '莫', му: '穆', мы: '梅', мя: '米亚',
  на: '纳', не: '涅', ни: '尼', но: '诺', ну: '努', ны: '内', ня: '尼亚',
  па: '帕', пе: '佩', пи: '皮', по: '波', пу: '普', пы: '佩', пя: '皮亚',
  ра: '拉', ре: '列', ри: '里', ро: '罗', ру: '鲁', ры: '雷', ря: '里亚',
  са: '萨', се: '谢', си: '西', со: '索', су: '苏', сы: '瑟', ся: '西亚',
  та: '塔', те: '捷', ти: '季', то: '托', ту: '图', ты: '特', тя: '季亚',
  фа: '法', фе: '费', фи: '菲', фо: '福', фу: '富',
  ха: '哈', хе: '赫', хи: '希', хо: '霍', ху: '胡',
  ца: '察', це: '采', ци: '齐', цо: '措', цу: '楚',
  ча: '恰', че: '切', чи: '奇', чо: '乔', чу: '丘',
  ша: '沙', ше: '谢', ши: '希', шо: '肖', шу: '舒',
  ща: '夏', ще: '谢', щи: '希', що: '晓', щу: '舒',
};

function translitRuWord(w) {
  const s = w.toLowerCase();
  let out = '';
  for (let i = 0; i < s.length;) {
    const pair = s.slice(i, i + 2);
    if (RU_CV[pair]) { out += RU_CV[pair]; i += 2; continue; }
    const ch = s[i];
    if (RU_SYLLABLE[ch] !== undefined) { out += RU_SYLLABLE[ch]; i++; continue; }
    out += w[i]; i++;
  }
  return out;
}

function translateRu(raw) {
  if (!raw) return '';
  let s = raw.trim();
  if (RU_DICT[s]) return RU_DICT[s];
  // 去掉 «...» 书名号尝试查词典
  const stripped = s.replace(/[«»"]/g, '').trim();
  if (RU_DICT[stripped]) return RU_DICT[stripped];
  // 去掉括号注释查词典
  const noParen = stripped.replace(/\s*\([^)]*\)\s*/g, '').trim();
  if (RU_DICT[noParen]) return RU_DICT[noParen];
  // 没有西里尔字母直接返回
  if (!/[А-Яа-яЁё]/.test(s)) return s;
  // 常见铁路方向前缀归并
  if (/Павелецкое направление/i.test(noParen)) return '帕韦列茨方向铁路';
  if (/Курское направление/i.test(noParen)) return '库尔斯克方向铁路';
  if (/Казанское направление/i.test(noParen)) return '喀山方向铁路';
  if (/Савёловское направление/i.test(noParen)) return '萨维奥洛沃方向铁路';
  if (/Ленинградское направление/i.test(noParen)) return '列宁格勒方向铁路';
  if (/Горьковское направление/i.test(noParen)) return '高尔基方向铁路';
  if (/Смоленское напр/i.test(noParen)) return '白俄罗斯方向铁路';
  if (/Ярославское направление/i.test(noParen)) return '雅罗斯拉夫尔方向铁路';
  if (/Киевское направление/i.test(noParen)) return '基辅方向铁路';
  if (/Рижское направление/i.test(noParen)) return '里加方向铁路';
  if (/Лосиный\s+остров/i.test(noParen)) return '洛西内奥斯特罗夫国家公园';
  // 处理常见通名后缀/前缀（使用非西里尔字符边界，避免 JS \b 失效）
  let suffix = '';
  const patterns = [
    [/(?:^|[\s-])городской\s+округ(?=$|[\s-])/gi, ''],
    [/(?:^|[\s-])муниципальный\s+округ(?=$|[\s-])/gi, ''],
    [/(?:^|[\s-])улица(?=$|[\s-])/gi, '街'],
    [/(?:^|[\s-])проспект(?=$|[\s-])/gi, '大街'],
    [/(?:^|[\s-])шоссе(?=$|[\s-])/gi, '公路'],
    [/(?:^|[\s-])бульвар(?=$|[\s-])/gi, '林荫道'],
    [/(?:^|[\s-])переулок(?=$|[\s-])/gi, '巷'],
    [/(?:^|[\s-])набережная(?=$|[\s-])/gi, '滨河路'],
    [/(?:^|[\s-])площадь(?=$|[\s-])/gi, '广场'],
    [/(?:^|[\s-])проезд(?=$|[\s-])/gi, '通道'],
    [/(?:^|[\s-])мост(?=$|[\s-])/gi, '桥'],
    [/(?:^|[\s-])тоннель(?=$|[\s-])/gi, '隧道'],
    [/(?:^|[\s-])лесопарк(?=$|[\s-])/gi, '森林公园'],
    [/(?:^|[\s-])парк(?=$|[\s-])/gi, '公园'],
    [/(?:^|[\s-])пруд(?:ы)?(?=$|[\s-])/gi, '池塘'],
    [/(?:^|[\s-])район(?=$|[\s-])/gi, '区'],
    [/(?:^|[\s-])поселение(?=$|[\s-])/gi, '镇'],
  ];
  let core = noParen;
  for (const [rx, zh] of patterns) {
    if (rx.test(core)) {
      core = core.replace(rx, ' ').replace(/\s+/g, ' ').trim();
      if (zh && !suffix) suffix = zh;
    }
  }
  if (RU_DICT[core]) return RU_DICT[core] + (suffix && !RU_DICT[core].endsWith(suffix) ? suffix : '');
  const words = core.split(/[\s-]+/).filter(Boolean);
  const zhWords = words.map((w) => RU_DICT[w] || translitRuWord(w));
  const res = zhWords.join('') + suffix;
  return res.slice(0, 24);
}

// 严格按方向缝合海岸线（OSM 约定：沿 natural=coastline 前进方向左手边为陆地，右手边为海洋，不可反转）
function stitchDirected(segments) {
  const rings = [];
  const open = [];
  const pKey = (lat, lon) => `${Math.round(lat * 1e6)},${Math.round(lon * 1e6)}`;
  for (const seg of segments) {
    if (!seg || seg.length < 2) continue;
    const f = seg[0], l = seg[seg.length - 1];
    if (seg.length >= 4 && pKey(f.lat, f.lon) === pKey(l.lat, l.lon)) rings.push(seg);
    else open.push(seg.slice());
  }
  const byHead = new Map();
  for (let i = 0; i < open.length; i++) {
    const k = pKey(open[i][0].lat, open[i][0].lon);
    if (!byHead.has(k)) byHead.set(k, []);
    byHead.get(k).push(i);
  }
  const used = new Uint8Array(open.length);
  const chains = [];
  // 先从入度为 0 的起点开始拼接，再处理剩余环
  const tailKeys = new Set(open.map((s) => pKey(s[s.length - 1].lat, s[s.length - 1].lon)));
  const order = [];
  for (let i = 0; i < open.length; i++) if (!tailKeys.has(pKey(open[i][0].lat, open[i][0].lon))) order.push(i);
  for (let i = 0; i < open.length; i++) order.push(i);
  for (const startIdx of order) {
    if (used[startIdx]) continue;
    used[startIdx] = 1;
    let chain = open[startIdx].slice();
    while (true) {
      const tail = chain[chain.length - 1];
      const tk = pKey(tail.lat, tail.lon);
      if (chain.length >= 4 && tk === pKey(chain[0].lat, chain[0].lon)) break;
      const cands = byHead.get(tk);
      let nextIdx = -1;
      if (cands) {
        for (const idx of cands) {
          if (!used[idx]) { nextIdx = idx; break; }
        }
      }
      if (nextIdx < 0) break;
      used[nextIdx] = 1;
      chain = chain.concat(open[nextIdx].slice(1));
    }
    const f = chain[0], l = chain[chain.length - 1];
    if (chain.length >= 4 && Math.hypot(f.lat - l.lat, f.lon - l.lon) < 0.0005) rings.push(chain);
    else if (chain.length >= 2) chains.push(chain);
  }
  return { rings, chains };
}

// 用扩展边界框裁剪有向海岸线，并沿边界 CCW（保持网格坐标系左手边为陆地）闭合生成陆地内洞
function buildSeaWaterEntry(coastEls, toXY, W, H, seaNameIdx, landCheckLatLon) {
  const M = 4;
  const x0 = -M, x1 = W + M, y0 = -M, y1 = H + M;
  const wBox = x1 - x0, hBox = y1 - y0, perim = 2 * (wBox + hBox);
  const inBox = (x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1;

  // 边界 CCW 参数 t（屏幕 y 向下：右边缘上行 -> 上边缘左行 -> 左边缘下行 -> 下边缘右行）
  const boundaryParam = (x, y) => {
    const eps = 1e-4;
    if (Math.abs(x - x1) <= eps) return y1 - y;                           // [0, hBox]
    if (Math.abs(y - y0) <= eps) return hBox + (x1 - x);                   // [hBox, hBox + wBox]
    if (Math.abs(x - x0) <= eps) return hBox + wBox + (y - y0);            // [hBox + wBox, 2*hBox + wBox]
    return 2 * hBox + wBox + (x - x0);                                     // [2*hBox + wBox, perim]
  };
  const corners = [
    { t: hBox, x: x1, y: y0 },
    { t: hBox + wBox, x: x0, y: y0 },
    { t: 2 * hBox + wBox, x: x0, y: y1 },
    { t: perim, x: x1, y: y1 },
  ];

  // Liang-Barsky 裁剪单条线段至 [x0, x1] x [y0, y1]
  function clipSeg(ax, ay, bx, by) {
    let t0 = 0, t1 = 1;
    const dx = bx - ax, dy = by - ay;
    const checks = [[-dx, ax - x0], [dx, x1 - ax], [-dy, ay - y0], [dy, y1 - ay]];
    for (const [p, q] of checks) {
      if (Math.abs(p) < 1e-12) {
        if (q < 0) return null;
      } else {
        const r = q / p;
        if (p < 0) { if (r > t1) return null; if (r > t0) t0 = r; }
        else { if (r < t0) return null; if (r < t1) t1 = r; }
      }
    }
    if (t1 < t0) return null;
    return [ax + t0 * dx, ay + t0 * dy, ax + t1 * dx, ay + t1 * dy, t0 > 0, t1 < 1];
  }

  const wayGeoms = coastEls.filter((e) => e.type === 'way' && e.geometry && e.geometry.length >= 2).map((e) => e.geometry);
  const { rings, chains } = stitchDirected(wayGeoms);
  const landPolys = [];
  const openArcs = []; // { pts: [x,y,...], tEnter, tExit }

  const processOpenChain = (xyPts) => {
    let cur = null;
    for (let i = 0; i + 2 < xyPts.length; i += 2) {
      const c = clipSeg(xyPts[i], xyPts[i + 1], xyPts[i + 2], xyPts[i + 3]);
      if (!c) {
        if (cur && cur.length >= 4) { openArcs.push(cur); cur = null; }
        continue;
      }
      const [ax, ay, bx, by, clippedStart, clippedEnd] = c;
      if (!cur) cur = [ax, ay];
      else if (clippedStart || Math.hypot(cur[cur.length - 2] - ax, cur[cur.length - 1] - ay) > 1e-3) {
        if (cur.length >= 4) openArcs.push(cur);
        cur = [ax, ay];
      }
      cur.push(bx, by);
      if (clippedEnd) {
        if (cur.length >= 4) openArcs.push(cur);
        cur = null;
      }
    }
    if (cur && cur.length >= 4) openArcs.push(cur);
  };

  for (const r of rings) {
    const xy = [];
    let allIn = true, anyIn = false;
    for (const pt of r) {
      const [x, y] = toXY(pt.lat, pt.lon);
      xy.push(x, y);
      if (inBox(x, y)) anyIn = true; else allIn = false;
    }
    if (!anyIn) continue;
    if (allIn) landPolys.push(xy);
    else processOpenChain(xy);
  }
  for (const ch of chains) {
    const xy = [];
    for (const pt of ch) {
      const [x, y] = toXY(pt.lat, pt.lon);
      xy.push(x, y);
    }
    processOpenChain(xy);
  }

  // 把首尾都在框边上的弧段按边界 CCW 缝合为闭合陆地多边形
  const validArcs = [];
  for (const pts of openArcs) {
    const sx = pts[0], sy = pts[1], ex = pts[pts.length - 2], ey = pts[pts.length - 1];
    const onEdge = (x, y) => Math.abs(x - x0) < 1e-2 || Math.abs(x - x1) < 1e-2 || Math.abs(y - y0) < 1e-2 || Math.abs(y - y1) < 1e-2;
    if (onEdge(sx, sy) && onEdge(ex, ey)) {
      validArcs.push({ pts, tEnter: boundaryParam(sx, sy), tExit: boundaryParam(ex, ey) });
    }
  }
  const usedArc = new Uint8Array(validArcs.length);
  const appendBoundaryWalk = (out, tFrom, tTo) => {
    const dist = (tTo - tFrom + perim) % perim;
    const hits = [];
    for (const c of corners) {
      const d = (c.t - tFrom + perim) % perim;
      if (d > 1e-4 && d < dist - 1e-4) hits.push({ d, x: c.x, y: c.y });
    }
    hits.sort((a, b) => a.d - b.d);
    for (const c of hits) out.push(c.x, c.y);
  };

  for (let i = 0; i < validArcs.length; i++) {
    if (usedArc[i]) continue;
    const poly = [];
    let cur = i;
    let guard = 0;
    while (!usedArc[cur] && guard++ <= validArcs.length) {
      usedArc[cur] = 1;
      const a = validArcs[cur];
      for (let k = 0; k < a.pts.length; k += 2) poly.push(a.pts[k], a.pts[k + 1]);
      // 沿边界 CCW 找到距离 a.tExit 最近的进入点（包括起点 i）
      let bestIdx = -1, bestDist = Infinity;
      for (let j = 0; j < validArcs.length; j++) {
        if (usedArc[j] && j !== i) continue;
        const d = (validArcs[j].tEnter - a.tExit + perim) % perim;
        if (d < bestDist) { bestDist = d; bestIdx = j; }
      }
      if (bestIdx < 0) break;
      appendBoundaryWalk(poly, a.tExit, validArcs[bestIdx].tEnter);
      if (bestIdx === i) break;
      cur = bestIdx;
    }
    if (poly.length >= 6) landPolys.push(poly);
  }

  // 射线法校验参考陆地点确实落在某个陆地内洞内
  const pointInRing = (px, py, pts) => {
    let inside = false;
    const n = pts.length / 2;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xi = pts[2 * i], yi = pts[2 * i + 1], xj = pts[2 * j], yj = pts[2 * j + 1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi + 1e-12) + xi)) inside = !inside;
    }
    return inside;
  };
  if (landCheckLatLon) {
    const [lx, ly] = toXY(landCheckLatLon[0], landCheckLatLon[1]);
    const ok = landPolys.some((p) => pointInRing(lx, ly, p));
    if (!ok) throw new Error(`Sea mask check failed: land reference (${lx.toFixed(1)}, ${ly.toFixed(1)}) not inside any land polygon! arcs=${validArcs.length}, polys=${landPolys.length}`);
  }

  const outer = [x0, y0, x1, y0, x1, y1, x0, y1];
  const encoded = ['o' + encCoords(outer)];
  for (const p of landPolys) {
    const simp = simplifyRing(p, 0.025);
    if (simp.length >= 6 && ringArea(simp) >= 0.03) encoded.push('i' + encCoords(simp));
  }
  console.log(`  [coast] ways=${wayGeoms.length}, rings=${rings.length}, openArcs=${validArcs.length}, landHoles=${encoded.length - 1}`);
  return [seaNameIdx, ...encoded];
}

// 城市配置定义
const CITIES = {
  lz: {
    id: 'lz',
    title: '兰州',
    W: 180,
    H: 112,
    ZONE: 4,
    proj: { lon0: 103.55, lat0: 36.20, kx: 358.95, ky: 444.1 },
    roadSplits: 1,
    streetSplits: 1,
    greenSplits: 1,
    pickName(tags) {
      return (tags['name:zh-Hans'] || tags['name:zh'] || tags.name || '').trim();
    },
  },
  mo: {
    id: 'mo',
    title: '莫斯科',
    W: 216,
    H: 224,
    ZONE: 4,
    proj: { lon0: 37.18, lat0: 56.02, kx: 249.87, ky: 444.1 },
    roadSplits: 2,
    streetSplits: 3, // 3x3 分片，防止莫斯科海量支路触发 Overpass 超时
    greenSplits: 2,
    pickName(tags) {
      const zh = (tags['name:zh-Hans'] || tags['name:zh'] || '').trim();
      if (zh && !/[А-Яа-яЁё]/.test(zh)) return zh;
      const raw = (tags.name || tags['name:ru'] || '').trim();
      return translateRu(raw);
    },
  },
  dl: {
    id: 'dl',
    title: '大连',
    W: 168,
    H: 160,
    ZONE: 4,
    proj: { lon0: 121.44, lat0: 39.20, kx: 345.03, ky: 444.1 },
    coastal: true,
    seaName: '黄海与渤海',
    landCheck: [38.9226, 121.6435], // 中山广场（陆地参考校验点）
    roadSplits: 1,
    streetSplits: 2,
    greenSplits: 1,
    pickName(tags) {
      return (tags['name:zh-Hans'] || tags['name:zh'] || tags.name || '').trim();
    },
  },
  ur: {
    id: 'ur',
    title: '乌鲁木齐',
    W: 152,
    H: 160,
    ZONE: 4,
    proj: { lon0: 87.36, lat0: 44.08, kx: 320.0, ky: 444.1 },
    roadSplits: 1,
    streetSplits: 1,
    greenSplits: 1,
    pickName(tags) {
      const raw = (tags['name:zh-Hans'] || tags['name:zh'] || tags.name || '').trim();
      if (!raw) return '';
      if (/[\u4e00-\u9fff]/.test(raw)) {
        return raw.replace(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF\u200E\u200F]+/g, ' ').replace(/\s+/g, ' ').trim();
      }
      return raw;
    },
  },
  xa: {
    id: 'xa',
    title: '西安',
    W: 200,
    H: 176,
    ZONE: 4,
    proj: { lon0: 108.64, lat0: 34.50, kx: 366.87, ky: 444.1 },
    roadSplits: 2,
    streetSplits: 2,
    greenSplits: 1,
    pickName(tags) {
      return (tags['name:zh-Hans'] || tags['name:zh'] || tags.name || '').trim();
    },
  },
  jn: {
    id: 'jn',
    title: '济南',
    W: 196,
    H: 176,
    ZONE: 4,
    proj: { lon0: 116.76, lat0: 36.90, kx: 356.07, ky: 444.1 },
    roadSplits: 2,
    streetSplits: 2,
    greenSplits: 1,
    pickName(tags) {
      return (tags['name:zh-Hans'] || tags['name:zh'] || tags.name || '').trim();
    },
  },
  nb: {
    id: 'nb',
    title: '宁波',
    W: 220,
    H: 160,
    ZONE: 4,
    proj: { lon0: 121.37, lat0: 30.05, kx: 385.07, ky: 444.1 },
    coastal: true,
    seaName: '东海与杭州湾',
    landCheck: [29.8730, 121.5580], // 天一广场（陆地参考校验点）
    roadSplits: 2,
    streetSplits: 2,
    greenSplits: 1,
    pickName(tags) {
      return (tags['name:zh-Hans'] || tags['name:zh'] || tags.name || '').trim();
    },
  },
  sn: {
    id: 'sn',
    title: '沈阳',
    W: 192,
    H: 168,
    ZONE: 4,
    proj: { lon0: 123.16, lat0: 41.97, kx: 331.16, ky: 444.1 },
    roadSplits: 2,
    streetSplits: 2,
    greenSplits: 1,
    pickName(tags) {
      return (tags['name:zh-Hans'] || tags['name:zh'] || tags.name || '').trim();
    },
  },
  cc: {
    id: 'cc',
    title: '长春',
    W: 176,
    H: 160,
    ZONE: 4,
    proj: { lon0: 125.08, lat0: 44.06, kx: 320.10, ky: 444.1 },
    roadSplits: 2,
    streetSplits: 2,
    greenSplits: 1,
    pickName(tags) {
      return (tags['name:zh-Hans'] || tags['name:zh'] || tags.name || '').trim();
    },
  },
  hb: {
    id: 'hb',
    title: '哈尔滨',
    W: 160,
    H: 160,
    ZONE: 4,
    proj: { lon0: 126.38, lat0: 45.93, kx: 309.89, ky: 444.1 },
    roadSplits: 2,
    streetSplits: 2,
    greenSplits: 1,
    pickName(tags) {
      return (tags['name:zh-Hans'] || tags['name:zh'] || tags.name || '').trim();
    },
  },
};

function getBBox(cfg, padDeg = 0.015) {
  const { lon0, lat0, kx, ky } = cfg.proj;
  const w = lon0 - padDeg;
  const e = lon0 + cfg.W / kx + padDeg;
  const n = lat0 + padDeg;
  const s = lat0 - cfg.H / ky - padDeg;
  return [s, w, n, e]; // Overpass: (south, west, north, east)
}

async function queryOverpass(query, cacheFile) {
  try {
    const raw = await fs.readFile(cacheFile, 'utf8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed.elements)) {
      console.log(`  [cache] ${path.basename(cacheFile)} (${parsed.elements.length} elements)`);
      return parsed;
    }
  } catch { /* miss */ }

  let lastErr;
  for (let attempt = 0; attempt < 10; attempt++) {
    const endpoint = OVERPASS_ENDPOINTS[attempt % OVERPASS_ENDPOINTS.length];
    try {
      console.log(`  [fetch] ${path.basename(cacheFile)} via ${new URL(endpoint).host} (try ${attempt + 1})...`);
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
          'User-Agent': 'city-and-metro-community-builder/1.0 (non-commercial)',
        },
        body: 'data=' + encodeURIComponent(query),
        signal: AbortSignal.timeout(100000),
      });
      if (!res.ok) {
        const body = (await res.text()).slice(0, 200);
        throw new Error(`HTTP ${res.status}: ${body}`);
      }
      const data = await res.json();
      if (!Array.isArray(data.elements)) throw new Error('Invalid Overpass JSON');
      await fs.mkdir(path.dirname(cacheFile), { recursive: true });
      await fs.writeFile(cacheFile, JSON.stringify(data));
      console.log(`  [saved] ${path.basename(cacheFile)} (${data.elements.length} elements)`);
      return data;
    } catch (err) {
      lastErr = err;
      const waitMs = Math.min(15000, 2500 * (attempt + 1));
      console.warn(`  [warn] ${err.message} -> retry in ${waitMs}ms`);
      await new Promise((r) => setTimeout(r, waitMs));
    }
  }
  throw lastErr;
}

function splitBBox([s, w, n, e], k) {
  if (k <= 1) return [[s, w, n, e]];
  const out = [];
  const dLat = (n - s) / k, dLon = (e - w) / k;
  for (let r = 0; r < k; r++) {
    for (let c = 0; c < k; c++) {
      out.push([s + r * dLat, w + c * dLon, s + (r + 1) * dLat, w + (c + 1) * dLon]);
    }
  }
  return out;
}

function dedupeElements(list) {
  const seen = new Map();
  for (const el of list) {
    const key = `${el.type}:${el.id}`;
    if (!seen.has(key)) seen.set(key, el);
  }
  return [...seen.values()];
}

async function fetchLayer(cityId, layerName, bbox, splits, buildQuery) {
  const tiles = splitBBox(bbox, splits);
  const all = [];
  for (let i = 0; i < tiles.length; i++) {
    const bStr = tiles[i].map((v) => v.toFixed(5)).join(',');
    const suffix = tiles.length > 1 ? `_${i}` : '';
    const cacheFile = path.join(CACHE_ROOT, cityId, `${layerName}${suffix}.json`);
    const data = await queryOverpass(buildQuery(bStr), cacheFile);
    all.push(...data.elements);
  }
  return dedupeElements(all);
}

function buildCity(cityId) {
  const cfg = CITIES[cityId];
  if (!cfg) throw new Error(`Unknown city: ${cityId}`);
  const { lon0, lat0, kx, ky } = cfg.proj;
  const toXY = (lat, lon) => [(lon - lon0) * kx, (lat0 - lat) * ky];
  const bbox = getBBox(cfg, 0.015);
  const adminBBox = getBBox(cfg, 0.05);

  const names = [''];
  const nameIdx = new Map([['', 0]]);
  const intern = (s) => {
    const clean = (s || '').replace(/[\r\n\t]+/g, ' ').trim();
    if (!clean) return 0;
    let i = nameIdx.get(clean);
    if (i == null) { i = names.length; names.push(clean); nameIdx.set(clean, i); }
    return i;
  };

  function geomToFlat(geom) {
    const pts = [];
    for (const pt of geom || []) {
      const [x, y] = toXY(pt.lat, pt.lon);
      pts.push(x, y);
    }
    return pts;
  }

  function extractPolyRings(el, eps, minArea) {
    const encoded = [];
    if (el.type === 'way' && el.geometry && el.geometry.length >= 4) {
      const flat = simplifyRing(geomToFlat(el.geometry), eps);
      if (flat.length >= 6 && ringArea(flat) >= minArea) encoded.push('o' + encCoords(flat));
    } else if (el.type === 'relation' && el.members) {
      const outerSegs = [], innerSegs = [];
      for (const m of el.members) {
        if (m.type !== 'way' || !m.geometry || m.geometry.length < 2) continue;
        if (m.role === 'inner') innerSegs.push(m.geometry);
        else outerSegs.push(m.geometry);
      }
      for (const r of stitchRings(outerSegs)) {
        const flat = simplifyRing(geomToFlat(r), eps);
        if (flat.length >= 6 && ringArea(flat) >= minArea) encoded.push('o' + encCoords(flat));
      }
      for (const r of stitchRings(innerSegs)) {
        const flat = simplifyRing(geomToFlat(r), eps);
        if (flat.length >= 6 && ringArea(flat) >= minArea * 0.5) encoded.push('i' + encCoords(flat));
      }
    }
    return encoded;
  }

  return (async () => {
    console.log(`\n=== Building ${cfg.title} (${cityId}) [${cfg.W}x${cfg.H}] ===`);

    const waterEls = await fetchLayer(cityId, 'water', bbox, 1, (b) => `[out:json][timeout:60];
(
  way["natural"="water"](${b});
  relation["natural"="water"](${b});
  way["waterway"="riverbank"](${b});
  relation["waterway"="riverbank"](${b});
  way["landuse"="reservoir"](${b});
  relation["landuse"="reservoir"](${b});
  way["waterway"~"^(river|canal)$"](${b});
);
out geom qt;`);

    const roadEls = await fetchLayer(cityId, 'roads', bbox, cfg.roadSplits || 1, (b) => `[out:json][timeout:60];
(
  way["highway"~"^(motorway|trunk|primary|secondary)(_link)?$"](${b});
);
out geom qt;`);

    const streetEls = await fetchLayer(cityId, 'streets', bbox, cfg.streetSplits, (b) => `[out:json][timeout:60];
(
  way["highway"~"^(tertiary|unclassified|residential|living_street|pedestrian)(_link)?$"](${b});
);
out geom qt;`);

    const railEls = await fetchLayer(cityId, 'rail', bbox, 1, (b) => `[out:json][timeout:60];
(
  way["railway"="rail"]["service"!~"^(yard|siding|spur|crossover)$"](${b});
);
out geom qt;`);

    const greenEls = await fetchLayer(cityId, 'green', bbox, cfg.greenSplits, (b) => `[out:json][timeout:60];
(
  way["leisure"~"^(park|garden|nature_reserve)$"](${b});
  relation["leisure"~"^(park|garden|nature_reserve)$"](${b});
  way["boundary"~"^(national_park|protected_area)$"](${b});
  relation["boundary"~"^(national_park|protected_area)$"](${b});
  way["natural"="wood"](${b});
  relation["natural"="wood"](${b});
  way["landuse"="forest"](${b});
  relation["landuse"="forest"](${b});
);
out geom qt;`);

    const admin6Els = await fetchLayer(cityId, 'admin6', bbox, 1, (b) => `[out:json][timeout:90];
(
  relation["boundary"="administrative"]["admin_level"~"^(5|6|7)$"](${b});
);
out geom qt;`);

    const admin8Els = await fetchLayer(cityId, 'admin8', bbox, 1, (b) => `[out:json][timeout:90];
(
  relation["boundary"="administrative"]["admin_level"="8"](${b});
);
out geom qt;`);

    const adminEls = dedupeElements([...admin6Els, ...admin8Els]);

    const placeEls = await fetchLayer(cityId, 'places', bbox, 1, (b) => `[out:json][timeout:60];
(
  nwr["station"="subway"](${b});
  nwr["railway"="station"](${b});
  node["railway"="halt"](${b});
  node["place"~"^(suburb|town|borough|district|quarter|neighbourhood|village)$"](${b});
);
out center tags qt;`);

    // 1. 水系（海滨城市先写入由 OSM coastline 生成的海面掩码）
    const water = [];
    if (cfg.coastal) {
      const coastBBox = getBBox(cfg, 0.12);
      const coastEls = await fetchLayer(cityId, 'coastline', coastBBox, 1, (b) => `[out:json][timeout:60];
(
  way["natural"="coastline"](${b});
);
out geom qt;`);
      water.push(buildSeaWaterEntry(coastEls, toXY, cfg.W, cfg.H, intern(cfg.seaName || '海域'), cfg.landCheck));
    }
    for (const el of waterEls) {
      const t = el.tags || {};
      const nm = intern(cfg.pickName(t));
      if (el.type === 'way' && (t.waterway === 'river' || t.waterway === 'canal') && !t.natural && !t.landuse) {
        const flat = simplifyFlat(geomToFlat(el.geometry), 0.02);
        if (flat.length >= 4) {
          let wCells = t.waterway === 'canal' ? 0.08 : 0.14;
          const wm = parseFloat(t.width);
          if (Number.isFinite(wm) && wm > 2 && wm < 600) wCells = +(wm / 250).toFixed(3);
          water.push([nm, wCells, encCoords(flat)]);
        }
      } else {
        const rings = extractPolyRings(el, 0.025, 0.015);
        if (rings.length) water.push([nm, ...rings]);
      }
    }

    // 2. 主次干道与快速路
    const roads = [];
    for (const el of roadEls) {
      if (el.type !== 'way' || !el.geometry || el.geometry.length < 2) continue;
      const t = el.tags || {};
      const hw = t.highway || '';
      const isLink = hw.endsWith('_link');
      const base = isLink ? hw.slice(0, -5) : hw;
      const cls = (base === 'motorway' || base === 'trunk') ? 4 : base === 'primary' ? 3 : 2;
      const bridge = t.bridge && t.bridge !== 'no' ? 1 : 0;
      const tunnel = t.tunnel && t.tunnel !== 'no' ? 2 : 0;
      const linkFlag = isLink ? 4 : 0;
      const oneway = (t.oneway === 'yes' || t.oneway === '1' || t.oneway === '-1' || base === 'motorway') ? 8 : 0;
      const flags = bridge | tunnel | linkFlag | oneway;
      let geom = el.geometry;
      if (t.oneway === '-1') geom = geom.slice().reverse();
      const flat = simplifyFlat(geomToFlat(geom), 0.015);
      if (flat.length >= 4) {
        const nm = intern(cfg.pickName(t));
        roads.push([nm, cls, flags, encCoords(flat)]);
      }
    }

    // 3. 支路与街巷（streets）
    const streetEps = cityId === 'mo' ? 0.05 : 0.035;
    const minStreetLen = cityId === 'mo' ? 0.18 : 0.08;
    const streetEncs = [];
    for (const el of streetEls) {
      if (el.type !== 'way' || !el.geometry || el.geometry.length < 2) continue;
      const flat = simplifyFlat(geomToFlat(el.geometry), streetEps);
      if (flat.length < 4) continue;
      // 跳过极短碎段以控制文件体积与 3D 渲染开销
      let len = 0;
      for (let i = 2; i < flat.length; i += 2) len += Math.hypot(flat[i] - flat[i - 2], flat[i + 1] - flat[i - 1]);
      if (len < minStreetLen) continue;
      streetEncs.push(encCoords(flat));
    }
    const streets = streetEncs.join('!');

    // 4. 铁路
    const rail = [];
    for (const el of railEls) {
      if (el.type !== 'way' || !el.geometry || el.geometry.length < 2) continue;
      const t = el.tags || {};
      if (t.usage === 'industrial' || t.usage === 'military' || t.railway !== 'rail') continue;
      const bridge = t.bridge && t.bridge !== 'no' ? 1 : 0;
      const tunnel = t.tunnel && t.tunnel !== 'no' ? 2 : 0;
      const hsr = (t.highspeed === 'yes' || /高速|客专|城际|Сапсан/.test(t.name || '')) ? 16 : 0;
      const flags = bridge | tunnel | hsr;
      const flat = simplifyFlat(geomToFlat(el.geometry), 0.018);
      if (flat.length >= 4) {
        const nm = intern(cfg.pickName(t));
        rail.push([nm, flags, encCoords(flat)]);
      }
    }

    // 5. 公园 / 自然保护区 / 林地
    const parks = [], reserves = [], woods = [];
    for (const el of greenEls) {
      const t = el.tags || {};
      const nm = intern(cfg.pickName(t));
      const isRes = t.boundary === 'national_park' || t.boundary === 'protected_area' || t.leisure === 'nature_reserve';
      const isWood = !isRes && (t.natural === 'wood' || t.landuse === 'forest');
      const rings = extractPolyRings(el, 0.03, isRes ? 0.04 : 0.03);
      if (!rings.length) continue;
      if (isRes) reserves.push([nm, ...rings]);
      else if (isWood) woods.push([nm, ...rings]);
      else parks.push([nm, ...rings]);
    }

    // 6. 行政边界
    const admin = [];
    const adminSeen = new Set();
    for (const el of adminEls) {
      const t = el.tags || {};
      let lv = parseInt(t.admin_level, 10);
      if (!Number.isFinite(lv)) continue;
      // 莫斯科：level 5 是行政大区（Okrug），映射到 level 6 以便 city.js 识别 district；level 8 保留为街道/区
      if (cityId === 'mo' && lv === 5) lv = 6;
      if (lv !== 6 && lv !== 7 && lv !== 8) continue;
      const nmStr = cfg.pickName(t);
      if (!nmStr) continue;
      const rings = extractPolyRings(el, 0.04, 0.2);
      if (!rings.length) continue;
      const key = `${lv}:${nmStr}`;
      if (adminSeen.has(key)) continue;
      adminSeen.add(key);
      admin.push([lv, intern(nmStr), ...rings]);
    }

    // 7. 地名、地铁站与火车站（places）
    const places = [];
    const placeSeen = new Set();
    for (const el of placeEls) {
      const lat = el.lat ?? el.center?.lat;
      const lon = el.lon ?? el.center?.lon;
      if (lat == null || lon == null) continue;
      const t = el.tags || {};
      const [x, y] = toXY(lat, lon);
      if (x < 0.5 || x > cfg.W - 0.5 || y < 0.5 || y > cfg.H - 0.5) continue;
      let kind = -1;
      if (t.station === 'subway' || t.subway === 'yes') kind = 0;
      else if (t.railway === 'station' || t.railway === 'halt') {
        if (t.station === 'light_rail' || t.station === 'monorail') kind = 0;
        else kind = 1;
      } else if (['suburb', 'town', 'borough', 'district'].includes(t.place)) kind = 2;
      else if (['quarter', 'neighbourhood', 'village'].includes(t.place)) kind = 3;
      if (kind < 0) continue;
      if (t.railway === 'subway_entrance') continue;
      let nm = cfg.pickName(t);
      if (!nm) continue;
      if (kind === 0) {
        if (/[A-Z]\d?口$/.test(nm)) continue;
        nm = nm.replace(/\s*[（(]\s*(?:在建|建设中|规划中?|未开通|未开放|暂缓开通|施工中)\s*[）)]\s*/g, '').trim();
        nm = nm.replace(/(地铁站|轨道交通站)$/, '').trim() || nm;
        if (nm.endsWith('站') && nm.length >= 3 && !/(火车站|客运站|总站|东站|西站|南站|北站|河港站)$/.test(nm)) {
          nm = nm.slice(0, -1);
        }
      }
      if (kind === 1) nm = nm.replace(/火车站$/, '站').trim();
      const rx = +x.toFixed(2), ry = +y.toFixed(2);
      const dedupeKey = `${kind}:${nm}:${Math.round(rx / 2)}:${Math.round(ry / 2)}`;
      if (placeSeen.has(dedupeKey)) continue;
      placeSeen.add(dedupeKey);
      places.push([nm, rx, ry, kind]);
    }
    places.sort((a, b) => a[3] - b[3] || a[0].localeCompare(b[0], 'zh-CN'));

    const geoObj = { proj: cfg.proj, names, water, roads, streets, rail, parks, reserves, woods, admin, places };
    const outPath = path.join(ROOT, 'js', `geo_${cityId}.js`);
    const header = `'use strict';\n// ${cfg.title}真实地理数据（OpenStreetMap © OpenStreetMap 贡献者，ODbL 1.0）。坐标单位为格（250 m）。\n`;
    const body = `window.CM=window.CM||{};window.CM.GEOS=window.CM.GEOS||{};window.CM.GEOS.${cityId}=${JSON.stringify(geoObj)};\n`;
    await fs.writeFile(outPath, header + body, 'utf8');

    const stat = await fs.stat(outPath);
    console.log(`=== Done ${outPath} (${(stat.size / 1024 / 1024).toFixed(2)} MiB) ===`);
    console.log({
      names: names.length,
      water: water.length,
      roads: roads.length,
      streets: streetEncs.length,
      rail: rail.length,
      parks: parks.length,
      reserves: reserves.length,
      woods: woods.length,
      admin: admin.length,
      places: places.length,
      subwayStations: places.filter((p) => p[3] === 0).length,
      railStations: places.filter((p) => p[3] === 1).length,
    });
    const admins6 = admin.filter((a) => a[0] === 6 || a[0] === 7).map((a) => names[a[1]]);
    const admins8 = admin.filter((a) => a[0] === 8).map((a) => names[a[1]]);
    console.log('admin lv6/7:', admins6.slice(0, 30));
    console.log('admin lv8 (sample):', admins8.slice(0, 40));
    console.log('subway sample:', places.filter((p) => p[3] === 0).slice(0, 35).map((p) => `${p[0]}(${p[1]},${p[2]})`));
    console.log('rail sample:', places.filter((p) => p[3] === 1).slice(0, 25).map((p) => `${p[0]}(${p[1]},${p[2]})`));
  })();
}

const targets = process.argv.slice(2);
if (!targets.length) {
  console.error('用法：node scripts/osm-to-geo.mjs <lz|mo|dl|ur|xa|jn|nb|sn|cc|hb> [...]');
  process.exit(1);
}
for (const id of targets) {
  await buildCity(id);
}
