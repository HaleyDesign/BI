# Decision Tower 动态大屏

## Figma 静态资源与页面还原基线

> 用途：作为后续页面还原、静态资源导出、动态数据接入和视觉验收的共同检索底稿。
>
> 更新时间：2026-10-16
>
> Figma 文件：[Decision Tower - Hand over](https://www.figma.com/design/IMaQx5543d54rPtp5SEqoc/Decision-Tower---Hand-over)

## 1. 文档范围

本文件沉淀以下历史整理结果：

- 原始页面 `Page 1` 的业务页面和图层分区。
- 主链路 `Overview -> Value Chain -> Facility Detail` 的页面职责和交互关系。
- Figma 交付页 `00 Handoff - Main Flow Static Assets` 的说明和资源画廊。
- `Overview` 根节点 `2:38053` 的完整静态资源盘点。
- 资源的静态/动态边界、推荐切图格式、导出倍率和代码还原注意事项。

### 1.1 数量口径

| 口径 | 数量 | 说明 |
| --- | ---: | --- |
| `Overview 2:38053` 下扫描到的非文本视觉层实例 | 569 | 包含重复实例、图表子图层、组件内部图层 |
| 去重后的视觉层定义 | 90 | 按 `类型 + 图层名` 聚合，重复实例由同一个组件来源管理 |
| 主要可导出静态/混合资源 | 40 | 已放入 Figma 画廊，可作为实现清单 |
| 实际图片填充资源 | 11 | 图片型资源，建议单独导出 PNG |
| 主链路资源画廊 | 15 | `06 Visual Asset Gallery - Main Flow` |

| 已导出到当前项目的 P0 文件 | 91 | SVG 45 个；PNG 45 个（含详情页源图和 7 张人工 Figma Facility 导出图） |

> 说明：569 是画布层级扫描数量，不等于需要导出 569 张图片。重复实例、数字、文案和图表数据应由代码或组件复用处理。

## 2. 页面与业务模块地图

### 2.1 页面层级

| 页面/区域 | Figma 节点 | 业务职责 | 还原优先级 |
| --- | --- | --- | ---: |
| Overview | `2:38053` | 全国视角总览、地图、关键指标、告警、设施入口 | P0 |
| Overview Map | `2:38054` | 地图底图、区域轮廓、设施点位、传输点位 | P0 |
| Overview 左侧指标 | `2:38084` | 面包屑、成本、供水、资产利用率、产水、战略存储 | P0 |
| Overview 中部导航 | `2:38488` | Value Chain 阶段导航和设施卡 | P0 |
| Overview 右侧指标 | `2:38587` | 连接数、消费、覆盖率、供水时长 | P1 |
| Transmission | `2:38701` | 传输节点和路线/点位展示 | P1 |
| Alert | `2:38718` | 高优先级告警和数据来源 | P1 |
| Value Chain Full | `2:24693` / `2:25374` / `2:26050` | 生产至再利用的阶段视图 | P0 |
| Facility Detail | `2:27558` | 单设施详情页 | P0 |
| Facility Detail Map | `2:27563` | 单设施区域地图和设施定位 | P0 |
| Facility Detail Panel | `2:27611` | 设施指标、字段、表格和状态 | P0 |
| Facility Detail Header | `2:27688` | 详情页 Header、面包屑和导航 | P0 |

### 2.2 主链路

```text
Overview
  -> 点击设施 / 地图点位
Value Chain
  -> 点击阶段：Production -> Transmission -> Storage -> Distribution -> Collection -> Treatment -> Reuse
Facility Detail
  -> 查看单设施指标、地图、告警和详细字段
```

### 2.3 Figma 交付说明页

| Section | 节点 | 内容 |
| --- | --- | --- |
| `01 Overview - Static vs Dynamic` | `40000033:63395` | Overview 静态/动态边界 |
| `02 Value Chain - Static vs Dynamic` | `40000034:63395` | Value Chain 静态/动态边界 |
| `03 Facility Detail - Static vs Dynamic` | `40000035:63395` | Facility Detail 静态/动态边界 |
| `04 Dev Handoff - Export and Data Contract` | `40000036:63395` | 导出、命名和数据契约 |
| `05 Static Asset Index - Main Flow` | `40000037:63395` | 主链路资源索引 |
| `06 Visual Asset Gallery - Main Flow` | `40000044:63395` | 15 个主链路资源的真实预览 |
| `07 Complete Static Asset Inventory - Overview 2:38053` | `40000050:64809` | Overview 完整资源清单和图片资源清单 |

## 3. 静态/动态边界规则

### 3.1 可以切图或导出

- 地图底图、区域轮廓、静态地理矢量。
- Logo、品牌标识、导航图标、操作图标。
- 设施 Marker 的视觉形状和状态样式。
- 页面 Header 的视觉壳、面包屑背景、卡片边框、阴影和装饰。
- 图表的固定网格、容器、图例壳和视觉 token。
- 设施照片、头像、嵌入式 Logo 图片。

### 3.2 必须由代码写入

- 数字、金额、单位、百分比、日期和时间。
- 设施名称、区域名称、状态、公司、告警文案。
- 地图点位坐标、选中态、hover 态、缩放和视口。
- 图表 bars、lines、面积、tooltip、坐标轴数据。
- 列表行、表格行、筛选项和分页。
- Value Chain 当前阶段和阶段间跳转状态。

### 3.3 混合资源原则

`HYBRID` 资源只切出视觉外观，运行时内容必须由代码绑定。例如：设施卡可以复用图片、边框和图标，但设施名称、KPI、状态和更新时间不能烘焙进图片。

## 4. 主要静态资源台账

状态说明：

- `STATIC`：可直接作为静态文件导出。
- `HYBRID`：导出外观或图标，内容/状态/位置由代码控制。
- `CSS/DOM`：不建议切成整张图片，使用 HTML/CSS/组件还原。

### 4.1 地图、壳和主链路组件

| 资源名 | 模块 | 来源节点 | 原始尺寸 | 推荐交付 | 状态 | 备注 |
| --- | --- | --- | --- | --- | --- | --- |
| `dt_overview_map_background.png` | Overview / Map | `I2:38055;5095:89272;5096:89909` | 2048 x 1281 | PNG @1x/@2x | STATIC | 地图图片填充，视口由代码控制 |
| `dt_overview_map_mask.svg` | Overview / Map | `2:38055` | 1920 x 1024 | SVG @1x | STATIC | 地图裁切容器 |
| `dt_overview_map_base.svg` | Overview / Map | `I2:38055;5095:89272;5095:89267` | 1920 x 1024 | SVG @1x | HYBRID | 地图背景矢量层 |
| `dt_overview_map_mask_left.svg` | Overview / Map | `I2:38055;4783:14627` | 698 x 1024 | SVG @1x | STATIC | 地图遮罩左侧层 |
| `dt_overview_map_mask_right.svg` | Overview / Map | `I2:38055;4783:14628` | 698 x 1024 | SVG @1x | STATIC | 地图遮罩右侧层 |
| `dt_overview_region_outline.svg` | Overview / Map | `2:38056` | 754 x 620 | SVG @1x | STATIC | Saudi Arabia 区域矢量组 |
| `dt_overview_region_primary.svg` | Overview / Map | `2:38057` | 383 x 467 | SVG @1x | STATIC | 主要区域轮廓 |
| `dt_overview_region_action.svg` | Overview / Map | `2:38066` | 227 x 323 | SVG @1x | HYBRID | 选中/动作区域叠层 |
| `dt_shared_header_shell.svg` | Shared Shell | `2:38736` | 1919 x 56 | SVG @1x + CSS 文案 | HYBRID | Header 外观，标题、用户、时间动态 |
| `dt_value_chain_nav.svg` | Value Chain / Nav | `2:38488` | 1824 x 222 | SVG 外观 + DOM | HYBRID | 当前阶段、标签和跳转由代码控制 |
| `dt_stage_component_7.svg` | Value Chain / Stage | `I2:38488;3085:85990` | 36 x 43 | SVG @1x | HYBRID | 阶段状态 7 |
| `dt_stage_component_2.svg` | Value Chain / Stage | `I2:38488;3085:86002` | 36 x 43 | SVG @1x | HYBRID | 阶段状态 2 |
| `dt_stage_component_3.svg` | Value Chain / Stage | `I2:38488;3085:86014` | 36 x 43 | SVG @1x | HYBRID | 阶段状态 3 |
| `dt_stage_component_4.svg` | Value Chain / Stage | `I2:38488;3085:86026` | 36 x 43 | SVG @1x | HYBRID | 阶段状态 4 |
| `dt_stage_component_5.svg` | Value Chain / Stage | `I2:38488;3085:86042` | 36 x 43 | SVG @1x | HYBRID | 阶段状态 5 |
| `dt_stage_component_6.svg` | Value Chain / Stage | `I2:38488;3085:86058` | 36 x 43 | SVG @1x | HYBRID | 阶段状态 6 |
| `dt_stage_water_volume.svg` | Value Chain / Data | `I2:38488;3085:86695` | 1796 x 76 | SVG 壳 @1x | HYBRID | 水量值和趋势由代码写入 |
| `dt_transmission_location.svg` | Value Chain / Marker | `2:38702` | 48 x 60 | SVG @1x | HYBRID | location 组件源 |
| `dt_transmission_location_instance.svg` | Value Chain / Marker | `2:38709` | 48 x 60 | SVG @1x | HYBRID | location 实例 |
| `dt_plant_marker_default.svg` | Overview / Facility | `2:38715` | 48 x 60 | SVG @1x | HYBRID | default marker |
| `dt_plant_marker_hover.svg` | Overview / Facility | `2:38716` | 48 x 60 | SVG @1x | HYBRID | hover marker |
| `dt_plant_marker_selected.svg` | Overview / Facility | `2:38717` | 48 x 60 | SVG @1x | HYBRID | selected marker |
| `dt_facility_card_shell.svg` | Overview / Facility | `I2:38488;3085:85981` | 96 x 80 | SVG 外观 + DOM | HYBRID | 名称、状态和图片动态 |
| `dt_facility_photo_default.png` | Overview / Facility | `I2:38488;3085:85981;1767:80081` | 756 x 118 | PNG @1x/@2x | STATIC | 设施图片填充 |

### 4.2 图表与数据视觉资源

| 资源名 | 模块 | 来源节点 | 原始尺寸 | 推荐交付 | 状态 | 备注 |
| --- | --- | --- | --- | --- | --- | --- |
| `dt_chart_donut_shell.svg` | Overview / Chart | `2:38130` | 80 x 80 | SVG 壳 @1x | HYBRID | 圆环分段和值由代码渲染 |
| `dt_chart_donut_slice_01.svg` | Overview / Chart | `2:38131` | 80 x 80 | 不单独导出 | CSS/DOM | 数据切片由图表库生成 |
| `dt_chart_donut_slice_02.svg` | Overview / Chart | `2:38132` | 80 x 80 | 不单独导出 | CSS/DOM | 数据切片由图表库生成 |
| `dt_chart_donut_slice_03.svg` | Overview / Chart | `2:38133` | 80 x 80 | 不单独导出 | CSS/DOM | 数据切片由图表库生成 |
| `dt_chart_donut_slice_04.svg` | Overview / Chart | `2:38134` | 80 x 80 | 不单独导出 | CSS/DOM | 数据切片由图表库生成 |
| `dt_chart_donut_slice_05.svg` | Overview / Chart | `2:38135` | 80 x 80 | 不单独导出 | CSS/DOM | 数据切片由图表库生成 |
| `dt_chart_line_shell.svg` | Overview / Chart | `2:38218` | 150 x 66 | SVG 壳 @1x | HYBRID | 折线、tooltip、坐标轴动态 |
| `dt_chart_area_sample.svg` | Overview / Chart | `2:38223` | 14 x 11 | SVG @1x | HYBRID | 视觉 token，不作为数据图片 |
| `dt_chart_line_sample.svg` | Overview / Chart | `2:38224` | 14 x 11 | SVG @1x | HYBRID | 视觉 token，不作为数据图片 |
| `dt_chart_grid_baseline.svg` | Overview / Chart | `2:38354` | 150 x 0 | SVG/CSS border | STATIC | 图表基线 |
| `dt_chart_grid_start.svg` | Overview / Chart | `2:38357` | 0 x 66 | SVG/CSS border | STATIC | 网格线起点 |
| `dt_chart_grid_end.svg` | Overview / Chart | `2:38359` | 0 x 66 | SVG/CSS border | STATIC | 网格线终点 |
| `dt_chart_axis_label.svg` | Overview / Chart | `2:38213` | 12 x 0 | DOM 文本 | CSS/DOM | 轴标签动态 |
| `dt_metric_factory_icon.svg` | Overview / Metric | `I2:38148;5936:19557;5183:104208` | 16 x 16 | SVG @1x | STATIC | 工厂/资产指标图标 |
| `dt_data_source_icon.svg` | Overview / Metric | `2:38153` | 20 x 16 | SVG @1x | HYBRID | 数据来源提示图标 |
| `dt_metric_icon_color.svg` | Overview / Metric | `2:38148` | 28 x 32 | SVG @1x | HYBRID | 指标类别颜色图标 |

### 4.3 通用图标、品牌和操作资源

| 资源名 | 模块 | 来源节点 | 原始尺寸 | 推荐交付 | 状态 |
| --- | --- | --- | --- | --- | --- |
| `dt_icon_house.svg` | Breadcrumb | `2:38087` | 20 x 20 | SVG @1x | STATIC |
| `dt_icon_crosshair.svg` | Geography | `2:38098` | 20 x 20 | SVG @1x | STATIC |
| `dt_icon_printer.svg` | Action | `2:38595` | 20 x 20 | SVG @1x | STATIC |
| `dt_icon_chevron_down.svg` | Filter | `2:38593` | 16 x 16 | SVG @1x | STATIC |
| `dt_icon_menu.svg` | Header | `I2:38736;182:2099;11412:330296` | 20 x 20 | SVG @1x | STATIC |
| `dt_icon_settings.svg` | Header | `I2:38736;182:2129;11412:329825` | 20 x 20 | SVG @1x | STATIC |
| `dt_icon_switcher.svg` | Header | `I2:38736;182:2130;11412:329825` | 20 x 20 | SVG @1x | STATIC |
| `dt_icon_alert.svg` | Alert | `2:38723` | 20 x 20 | SVG @1x | HYBRID |
| `dt_icon_close.svg` | Alert | `2:38728` | 20 x 20 | SVG @1x | STATIC |
| `dt_icon_arrow_left.svg` | Value Chain | `I2:38488;4189:105494` | 24 x 32 | SVG @1x | STATIC |
| `dt_icon_arrow_right.svg` | Value Chain | `I2:38488;4189:108297` | 24 x 32 | SVG @1x | STATIC |
| `dt_logo_wttco.svg` | Brand | `I2:38488;3085:85997` | 24 x 24 | SVG @1x | STATIC |
| `dt_logo_swcc.svg` | Brand | `I2:38488;3085:85984` | 24 x 24 | SVG @1x | STATIC |
| `dt_logo_nwc.svg` | Brand | `I2:38488;3085:86010` | 24 x 24 | SVG @1x | STATIC |
| `dt_logo_sio.svg` | Brand | `I2:38488;3085:86039` | 24 x 24 | SVG @1x | STATIC |
| `dt_icon_location_union.svg` | Transmission | `2:38703` | 48 x 60 | SVG @1x | HYBRID |
| `dt_icon_transmission.svg` | Transmission | `2:38708` | 24 x 24 | SVG @1x | STATIC |
| `dt_icon_face_dizzy.svg` | Metric | `2:38493` | 12 x 12 | SVG @1x | STATIC |
| `dt_icon_building.svg` | Metric | `2:38497` | 12 x 12 | SVG @1x | STATIC |
| `dt_icon_dew_point.svg` | Metric | `2:38501` | 12 x 12 | SVG @1x | STATIC |
| `dt_icon_currency.svg` | Metric | `2:38505` | 12 x 12 | SVG @1x | STATIC |
| `dt_icon_auto_vessels.svg` | Metric | `2:38509` | 12 x 12 | SVG @1x | STATIC |

### 4.4 图片型资源清单

以下资源在 `2:38053` 中实际使用了 image fill，建议单独导出 PNG，并保留原始资源比例。

| 资源名 | 来源节点 | 原始尺寸 | 推荐导出 | 使用位置 |
| --- | --- | --- | --- | --- |
| `dt_overview_map_background.png` | `I2:38055;5095:89272;5096:89909` | 2048 x 1281 | PNG @1x/@2x | 地图底图 |
| `dt_facility_photo_01.png` | `I2:38488;3085:85981;1767:80081` | 756 x 118 | PNG @1x/@2x | 设施卡 |
| `dt_facility_photo_02.png` | `I2:38488;3085:85993;1767:80706` | 815 x 127 | PNG @1x/@2x | 设施卡变体 |
| `dt_facility_photo_03.png` | `I2:38488;3085:86005;1767:80703` | 846 x 132 | PNG @1x/@2x | 设施卡变体 |
| `dt_facility_photo_04.png` | `I2:38488;3085:86017;1767:80716` | 1117 x 175 | PNG @1x/@2x | 设施卡变体 |
| `dt_facility_photo_05.png` | `I2:38488;3085:86033;1767:80719` | 993 x 155 | PNG @1x/@2x | 设施卡变体 |
| `dt_facility_photo_06.png` | `I2:38488;3085:86049;1767:80722` | 1111 x 174 | PNG @1x/@2x | 设施卡变体 |
| `dt_facility_photo_07.png` | `I2:38488;3085:86065;1767:80713` | 1055 x 165 | PNG @1x/@2x | 设施卡变体 |
| `dt_logo_strip_01.png` | `I2:38488;3085:86039;1434:15398` | 79 x 28 | PNG @1x/@2x | 设施卡 Logo strip |
| `dt_logo_strip_02.png` | `I2:38488;3085:86055;1434:15398` | 79 x 28 | PNG @1x/@2x | 设施卡 Logo strip |
| `dt_logo_strip_03.png` | `I2:38488;3085:86071;1434:15398` | 79 x 28 | PNG @1x/@2x | 设施卡 Logo strip |
| `dt_profile_avatar.png` | `I2:38736;182:2149` | 48 x 39 | PNG @1x/@2x | Header 用户头像 |

## 5. 代码还原对齐表

| 页面动作 | 触发区域 | 代码状态 | 目标页面/组件 |
| --- | --- | --- | --- |
| 点击设施 Marker | `dt_plant_marker_*` | `selectedFacilityId` | Overview 设施卡 |
| 点击设施卡 | Facility card | `selectedFacilityId` + route | Facility Detail |
| 点击 Value Chain 阶段 | `dt_stage_component_*` | `activeStage` | Value Chain 阶段面板 |
| 点击返回 | Breadcrumb / arrow | `route` | Overview 或 Value Chain |
| 切换筛选日期 | `dt_icon_chevron_down.svg` | `dateRange` | 指标和图表刷新 |
| 查看告警 | `dt_icon_alert.svg` | `alertId` / `alertSeverity` | Alert panel |
| 缩放地图 | Map controls | `mapViewport` | Map layer |
| Hover 点位 | Marker | `hoveredFacilityId` | Tooltip / selected preview |

建议最小数据契约：

```ts
type Facility = {
  id: string;
  name: string;
  region: string;
  status: 'in_operation' | 'out_of_production' | 'under_construction' | 'scrapped';
  latitude: number;
  longitude: number;
  imageAsset?: string;
};

type ValueChainStage =
  | 'production'
  | 'transmission'
  | 'storage'
  | 'distribution'
  | 'collection'
  | 'treatment'
  | 'reuse';

type DashboardRoute = {
  page: 'overview' | 'value-chain' | 'facility-detail';
  facilityId?: string;
  stage?: ValueChainStage;
};
```

## 6. 导出命名和目录建议

```text
assets/
  map/
    dt_overview_map_background@1x.png
    dt_overview_map_background@2x.png
    dt_overview_region_outline.svg
  markers/
    dt_plant_marker_default.svg
    dt_plant_marker_hover.svg
    dt_plant_marker_selected.svg
    dt_transmission_location.svg
  icons/
    dt_icon_house.svg
    dt_icon_crosshair.svg
    dt_icon_printer.svg
    dt_icon_chevron_down.svg
    dt_icon_alert.svg
  brand/
    dt_logo_wttco.svg
    dt_logo_swcc.svg
    dt_logo_nwc.svg
    dt_logo_sio.svg
  facility/
    dt_facility_photo_01@1x.png
    dt_facility_photo_01@2x.png
    dt_logo_strip_01@1x.png
  shell/
    dt_shared_header_shell.svg
    dt_value_chain_nav.svg
```

命名规则：

- 前缀统一为 `dt_`。
- 先写业务域，再写对象，再写状态：`dt_plant_marker_selected.svg`。
- 状态使用 `default / hover / selected / disabled`。
- 位图倍率使用 `@1x / @2x`，SVG 不添加倍率后缀。
- 不使用 Figma 自动生成的 `Rectangle 3`、`Frame 88836` 等临时名称作为交付文件名。

## 7. 页面还原顺序

1. 建立全局 1920 x 1080 画布、字体、颜色、间距和 Header 壳。
2. 接入 Overview 地图底图、遮罩、区域轮廓和 Marker 图标。
3. 完成左侧/右侧指标卡的 CSS 结构，再绑定动态数字。
4. 完成 Value Chain 导航和 `activeStage` 状态。
5. 接入设施卡、告警卡和设施列表数据。
6. 完成图表容器、网格和图表库数据渲染。
7. 按 `facilityId` 进入 Facility Detail，复用 Header、Map 和 Panel 壳。
8. 用 Figma 截图对比检查 1920 x 1080、1366 x 768 和窄屏降级表现。

## 8. 待确认项

- Figma 内部分图片为图片填充，当前台账记录了节点 ID和画布尺寸；最终文件名需在导出后由资源实际内容复核。
- `HYBRID` 资源是否拆为 SVG 图标 + CSS 容器，需要在前端技术栈确定后统一实现。
- 图表推荐使用代码图表库重绘，不建议把 bars、lines、labels 导出为位图。
- 地图底图是否需要 WebP/AVIF 版本，需要根据最终网络和性能要求决定；保留 PNG 作为基准源。
- 目前以 `Overview 2:38053` 为完整扫描边界；Value Chain 和 Facility Detail 的同类资源应沿用同一命名和分类规则继续补齐。

## 9. 使用方式

后续实现或排查时，优先按以下字段检索：

1. 业务模块，例如 `Overview / Map`。
2. 资源名，例如 `dt_plant_marker_selected.svg`。
3. Figma 节点 ID，例如 `2:38717`。
4. 状态字段，例如 `STATIC` 或 `HYBRID`。
5. 目标页面动作，例如 `selectedFacilityId` 或 `activeStage`。

该文件是设计到代码的基线。Figma 发生结构或资源变更时，先更新本文件，再开始代码修改和截图验收。

## 10. 已导出的 P0 文件

导出目录：`assets/`

| 目录 | 文件 | 来源/用途 |
| --- | --- | --- |
| `assets/map/` | `dt_overview_map_background.png`, `dt_overview_map_background@2x.png` | Overview 地图图片底图 |
| `assets/map/` | `dt_overview_map_mask.svg`, `dt_overview_region_outline.svg`, `dt_overview_region_primary.svg` | Map Mask、区域矢量和主要区域 |
| `assets/shell/` | `dt_shared_header_shell.svg`, `dt_value_chain_nav.svg` | Header 与 Value Chain 导航壳 |
| `assets/markers/` | `dt_plant_marker_default.svg`, `dt_plant_marker_hover.svg`, `dt_plant_marker_selected.svg` | 设施 Marker 状态 |
| `assets/markers/` | `dt_transmission_location.svg`, `dt_icon_location_union.svg` | Transmission 定位标记 |
| `assets/icons/` | `dt_icon_house.svg`, `dt_icon_crosshair.svg`, `dt_icon_printer.svg`, `dt_icon_chevron_down.svg`, `dt_icon_data_source.svg`, `dt_icon_close.svg`, `dt_icon_transmission.svg` | P0 页面通用操作与提示图标 |
| `assets/facility/` | `dt_facility_photo_01.png` 至 `dt_facility_photo_07.png`，各自 `@2x` 版本 | 7 个设施图片填充 |
| `assets/brand/` | `dt_logo_strip_01.png` 至 `dt_logo_strip_03.png`，各自 `@2x` 版本 | 设施卡 Logo strip 图片填充 |
| `assets/brand/` | `dt_profile_avatar.png`, `dt_profile_avatar@2x.png` | Header 头像图片 |
| `assets/charts/` | `dt_overview_donut_chart_shell.svg`, `dt_overview_line_chart_shell.svg` | Overview 图表固定壳 |
| `assets/charts/` | `dt_overview_chart_area_sample.svg`, `dt_overview_chart_line_sample.svg` | Overview 图表视觉路径样本 |
| `assets/charts/` | `dt_overview_chart_grid_baseline.svg` | Overview 图表网格基线 |
| `assets/charts/` | `dt_valuechain_chart_shell.svg`, `dt_valuechain_metric_panel.svg` | Value Chain 图表与指标面板壳 |
| `assets/map/detail/` | `dt_facility_detail_map.svg`, `dt_facility_detail_mask_left.svg`, `dt_facility_detail_mask_right.svg` 及 3 个 PNG 源图 | Facility Detail 地图和遮罩 |
| `assets/facility-detail/` | `dt_facility_detail_panel.svg` 及 2 个 PNG 源图 | Facility Detail 指标面板和图片填充 |
| `assets/shell/detail/` | `dt_facility_detail_header.svg`, `dt_facility_detail_tabs.svg` 及 2 个 Header PNG | Facility Detail Header/Tabs |
| `assets/icons/` | `dt_icon_menu.svg`, `dt_icon_settings.svg`, `dt_icon_switcher.svg`, `dt_icon_arrow_left.svg`, `dt_icon_arrow_right.svg` | Header 和 Value Chain 独立图标 |
| `assets/icons/` | `dt_assets_utilization_icon_01.svg` 至 `dt_assets_utilization_icon_03.svg` | Overview `Assets Utilization` 三个蓝色图标，来源节点 `2:38148`、`2:38155`、`2:38162` |
| `assets/shell/` | `dt_facility_card_shell.svg`, `dt_stage_01.svg` 及 4 个 Facility card PNG | 设施卡壳和 Production 阶段图标 |
| `assets/facility/individual/` | `Facility.png`、`Facility2.png` 至 `Facility7.png` | 用户从 Figma 分别导出的 7 个独立 Facility，统一 288 x 240 透明画布；`Facility.png` 对应逻辑 Facility1 |
| `assets/manifest.json` | 28 个本轮新增资源的节点、模块、格式和静态/动态边界 | 可检索资源索引 |

### 10.1 导出检查和使用提醒

- 当前共落盘 91 个有效资源文件：45 个 SVG、45 个 PNG；另有 `assets/manifest.json` 索引文件和 `.DS_Store` 系统文件不计入资源数量。
- 所有 PNG 均已检查文件签名和像素尺寸；所有文件均由 Figma 导出，不是用截图重绘。
- Figma 对嵌套实例导出要求标准节点 ID。本次通过交付页临时暂存副本导出图片后，已删除临时暂存节点，原始 `Page 1` 设计未改动。
- `dt_shared_header_shell.svg` 和 `dt_value_chain_nav.svg` 是整组件导出，内含图片数据和设计中的固定文本；代码还原时应优先使用独立图标和 CSS/DOM，不能将整张 SVG 当作动态页面最终实现。
- `assets/shell/dt_stage_02.svg` 至 `assets/shell/dt_stage_07.svg` 已导出为 Value Chain 阶段图标样本；`dt_stage_01.svg` 对应 Figma 隐藏/不可直接导出的样本节点，暂保留在 Figma 画廊中，待确认 Production 图标的最终可见状态后再补文件。
- `dt_overview_map_mask.svg` 与 `dt_overview_region_outline.svg` 是完整容器/分组导出，体积较大。若项目包体积敏感，应从 Figma 子节点导出只含所需矢量的精简版本。
- 设施照片比例接近横向窄图，落到卡片时使用 `object-fit: cover` 并按设计裁切；数据、状态、标签不在位图内。
- 同组三个 Logo strip 导出图目前像素和文件体积一致，页面实现前应核对画面内容，判断是否可以合并为一个共享资源。

### 10.2 本轮新增导出的 P0 文件

本轮新增资源已写入 `assets/manifest.json`，共 28 个，包含：

- Facility Detail：详情地图、左右遮罩、面板、Header、Tabs 及其原始 PNG 填充。
- Shared Header：Menu、Settings、Switcher、Logo 及原始 Logo 图片。
- Value Chain：左右箭头、Production 阶段图标。
- Overview：选中区域动作层、Facility card 壳及其图片填充。

### 10.3 当前未导出的 P0 候选项

以下资产已在前面的台账/画廊登记，但尚未作为独立文件落盘：

- Value Chain 其余阶段的逐个状态/交互变体仍需在实现时确认是否复用同一图标源。
- Overview 左右侧指标卡和告警卡的结构资源仍应主要通过代码组件还原，不应整体导出为静态图片。
- 图表容器中剩余的零尺寸网格线、坐标标签和动态系列。建议用图表库/CSS 绘制，不按数据逐张切图；固定 Chart 壳已经落盘到 `assets/charts/`。
- Facility Detail 已有视觉壳，但字段、表格、告警和图表数据仍需由代码提供。

已导出 P0 文件是第一批可直接用于页面实现的资源，不代表 `Page 1` 全部视觉图层都已导出。继续补齐资源时，按业务页面分批更新此表，避免把动态数据或重复实例批量切成图片。

## 11. HTML 还原就绪度审计（2026-10-16）

### 11.1 结论

当前资源**足够启动 `Overview -> Value Chain -> Facility Detail` 三页的 HTML 静态骨架和交互原型**；但**仍不足以单靠切图完成动态大屏交付**。剩余工作主要是运行时数据、地图交互、图表绘制、字段/表格和页面状态管理。

目前不能仅靠 `assets/` 目录完成像素级的动态大屏交付。页面仍需要前端代码提供布局、文案、指标、图表序列、地图点位、路由和状态管理。

### 11.2 按页面的可用程度

| 页面 | 当前可用内容 | 仍缺少的内容 | 判断 |
| --- | --- | --- | --- |
| Overview | 地图底图、地图遮罩、区域轮廓、设施 Marker 三态、Header 壳及独立图标、Facility card 壳、设施图片、图表壳 | 告警/指标数据、点位数据和图表序列 | 可开始第一版 |
| Value Chain | 导航壳、阶段图标样本、Production 图标、左右箭头、指标面板壳、图表壳 | 阶段完整状态、动态水量和图表系列、阶段面板内容 | 可开始骨架和状态流转 |
| Facility Detail | 详情地图、面板、Header、Tabs、地图源图和面板源图已导出 | 字段/表格/告警数据、点位状态、缩放和图表数据 | 可开始骨架和状态流转 |

### 11.3 当前目录中哪些资源可以直接使用

- PNG 图片可以直接作为地图底图、设施照片、Logo strip 和头像使用；文件签名和像素尺寸有效。
- Marker、通用操作图标和阶段图标可以作为独立 SVG 使用，但名称、状态、坐标和点击行为要由 DOM/代码绑定。
- Header、Value Chain 导航和 Value Chain 面板 SVG 适合作为视觉参考或临时壳，不建议直接当作最终动态组件。
- `assets/charts/` 中的文件不是完整数据图表：`*_shell.svg` 是容器/装饰，`*_sample.svg` 是视觉路径样本，`*_grid_baseline.svg` 只是基线。折线、面积、圆环分段、tooltip、坐标标签和数值必须运行时绘制。

### 11.4 开始 HTML 前必须补齐的 P0

1. 使用 `assets/manifest.json` 中的节点映射接入 HTML 组件，并把整组件 SVG 当作参考壳而非动态数据容器。
2. 准备最小运行时数据：设施坐标/状态、Value Chain 阶段、Overview 指标、告警、图表序列和 Facility Detail 字段/表格数据。
3. 实现地图缩放/hover/selected、阶段跳转、筛选日期、告警关闭和返回路由。

### 11.5 代码重建边界

以下内容不要继续切成图片：数字和单位、日期时间、设施名称和状态、地图点位/路线、图表数据系列、tooltip、列表/表格行、筛选器、路由和选中/hover 状态。建议使用 HTML/CSS、SVG/Canvas 图表层和地图图层重建，并把现有 SVG 作为视觉 token 或静态外观参考。

### 11.6 资源质量风险

- 部分 Figma 导出的整组件 SVG 带有设计画布上下文、固定文案或嵌入图片，文件可打开不代表适合直接放进动态页面。
- 图表样本尺寸很小，主要用于确认颜色/线型；若直接以图片显示，会出现“空图”或无法承载真实数据的现象。
- 台账中的部分原始尺寸是设计节点尺寸，导出文件的实际 `viewBox` 可能包含边界像素；实现前应以文件实际 `viewBox` 和浏览器截图复核布局。

### 11.7 Overview 动态图表实现（2026-10-20）

Overview 左侧的 OPEX 圆环、Strategic Storage 利用率圆环和 30 天趋势图已改为 ECharts Canvas 渲染。图表容器使用 Figma 尺寸：圆环 `80 x 80`，趋势绘图区 `151 x 67`；坐标轴、日期标签和卡片布局继续由 HTML/CSS 控制。`assets/vendor/echarts.min.js` 固定为本地 ECharts 5.5.1，运行时不依赖 CDN。

当前 `app.js` 中的 `dashboardData` 是视觉联调用演示数据，不代表业务数据。接入接口后可调用 `window.updateDashboardCharts(payload)` 更新图表，字段如下：

```js
window.updateDashboardCharts({
  opex: [
    { name: 'Annual energy cost', value: 219, color: '#478EEA' }
  ],
  storageUtilization: 80.8,
  storageTrend: [18.6, 19.1, 18.8]
});
```

`opex` 应传入五类年度成本；`storageTrend` 按日期顺序传入最近 30 天的储量值。配色和系列样式遵循 Figma 节点 `2:38127`、`2:38198`、`2:38209`：OPEX 使用 `#478EEA`、`#FFB700`、`#33B18F`、`#DCDCDC`、`#FF5F00`；储能圆环使用 `#478EEA` / `#DBE9FB`；趋势线及 30% 透明面积使用 `#FF5F00`。顶部 bar 和其他静态指标仍不属于本轮动态数据接入范围。
