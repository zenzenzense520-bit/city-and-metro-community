**[点击一键在线游玩 · 城市与地铁（社区扩展版：兰州 · 莫斯科）](https://zenzenzense520-bit.github.io/metro-canvas/)**

# 城市与地铁 — 非商业社区修改版（新增兰州、莫斯科）

> **社区修改版声明（必读）**
> 本项目是基于 [VinsonFung/city-and-metro](https://github.com/VinsonFung/city-and-metro)（v3.6.0 网页版）制作的**非商业社区修改版**，并非原作者官方发布。
> - 原作版权归属：`Copyright © 2026 VinsonFung. All rights reserved.`
> - 许可协议：完整保留原版 [非商业使用许可证 1.0（LICENSE.txt）](LICENSE.txt) 与 [第三方资料与许可（THIRD_PARTY_NOTICES.txt）](THIRD_PARTY_NOTICES.txt)，**严禁任何商业变现、收费、广告、赞助或商业托管**。
> - 地理数据声明：原版与本社区版新增城市（`js/geo_lz.js`、`js/geo_mo.js`）均基于 OpenStreetMap 数据预处理，继续按 [ODbL 1.0](licenses/ODbL-1.0.txt) 提供（`© OpenStreetMap 贡献者`）。

---

## 本社区修改版新增内容

完全对齐原版「地理底图 + 时空演化 + 本地经营 + 交通模拟」四层架构，在保留原版全部 23 张地图（22 座真实城市 + 青湾教程）的前提下，新增两座极具空间辨识度的真实城市：

### 1. 兰州 · 2000（`lz`）
- **地理格局**：45 km × 28 km（180×112 格，250 m/格），完整呈现“两山夹一河”（南侧皋兰山、北侧白塔山与九州台、黄河穿城而过）的东西狭长带状河谷。
- **开局与演化**：2000 年无地铁开局，覆盖城关老城、七里河（西站）、安宁大学城、西固石化城、雁滩高新区、三滩新城（马滩/奥体中心）与榆中和平东扩 20 个真实片区；跨黄河大桥与兰新高铁、宝兰高铁按史实年份通车。
- **特色机制**：穿黄卵石河床附加造价、西固老工业区环保升级转型、兰州西站与奥体中心提前布局、2015 中川城际铁路背景走廊、北缘图外接驳兰州中川国际机场（含 T2/T3 扩建）。
- **本地内容**：新增 3 款本地列车（1 号线防风沙 A 型车、2 号线 A 型车、120 km/h 中川快线）、10 项历史主题任务、3 项动态任务与 2 项城市难题。

### 2. 莫斯科 · 1970（`mo`）
- **地理格局**：54 km × 56 km（216×224 格，250 m/格），覆盖花园环路、第三环路、MKAD 莫斯科环城公路、莫斯科河、莫斯科运河、洛西内奥斯特罗夫/比察/伊兹迈洛沃三大生态绿肺以及周边卫星城。
- **开局与演化**：1970 年接管既有 **1 号线索科利尼基线核心段 + 5 号线环线（共 24 座车站）** 起步，跨越苏联大住区扩张、1980 莫斯科奥运会、1991 转型紧缩、1998 卢布 `1000:1` 货币改值、莫斯科城（MIBC）崛起、2012 新莫斯科南扩、2018 俄罗斯世界杯与 2023 大环线时代。
- **特色机制**：
  - **莫斯科小环铁路接管（MCC）**：2012 年起可分段或整环接管 54.3 km 真实既有环城铁路，改造为莫斯科中央环线。
  - **航空铁三角**：北侧谢列梅捷沃（SVO）与西南伏努科沃（VKO）图内机场（含 3D 分期航站楼与跑道）+ 南缘图外接驳多莫杰多沃机场（DME）+ 三条机场快线（Aeroexpress）。
  - **历史保护与工业转型**：花园环路内老城保护（克里姆林宫、红场、大剧院）与利哈乔夫汽车厂（ZIL → ZILART）滨河更新。
- **本地内容**：新增 7 款梅季希（Metrowagonmash）经典列车谱系（D 型、Ezh3、81-717「编号车」、鲁西奇、奥卡、莫斯科-2020、燕子快线）、俄罗斯本地节庆（胜利日、莫斯科城市日、东正教新年）、12 项历史主题任务、4 项动态任务与 2 项城市难题。

---

## 本地运行与构建验证

本项目保持原版纯前端静态架构与零第三方运行依赖：

```bash
# 重新校验清单、运行全部离线测试并生成 dist/
node scripts/build.mjs

# 校验构建产物 dist/
node scripts/verify-game.mjs --dist

# 按需重新从 OpenStreetMap Overpass 提取并编码城市底图（带本地缓存）
node scripts/osm-to-geo.mjs lz
node scripts/osm-to-geo.mjs mo

# 生成浅色/深色地图预览图（需本机安装 Edge 或 Chrome）
CM_GENERATE_PREVIEWS=1 CM_PREVIEW_MAPS=lz,mo node scripts/test-v27-browser.mjs
```

---

## 致谢与版权

- 原作：**VinsonFung** — [VinsonFung/city-and-metro](https://github.com/VinsonFung/city-and-metro)
- 地理数据：**© OpenStreetMap contributors**（ODbL 1.0）
- 其余第三方库许可详见 [THIRD_PARTY_NOTICES.txt](THIRD_PARTY_NOTICES.txt)。
