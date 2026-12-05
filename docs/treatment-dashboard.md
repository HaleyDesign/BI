# Treatment 页面

设计来源：Decision Tower – Hand over，节点 `2:29306`。本页为底部 Treatment 的独立业务状态。Figma 的 `[DYNAMIC] Treatment detail panel` 实际是流程栏，不是设施详情弹窗；本稿没有设施点位交互。

## 沿用的经验

- 首行使用 `--dashboard-top:32px`，与 High Temperature 告警齐平；不显示 Figma 顶部应用栏。
- 两侧相邻卡片用 `--dashboard-stack-gap:8px`。底部流程栏沿用 Production、Collection 的全宽形式。
- 日期、Major Alerts 固定；指标区复用 Production 的内部滚动容器，隐藏滚动条，结束于底栏上方。
- Treatment 自己维护显示状态、日期范围和图表，退出时隐藏自己的图表 tooltip。沿用原有地图缩放、轮廓和高亮，不额外添加未经设计确认的点位。
- 先给图表明确的容器高度，再初始化。图表日期标签和数据统一来自同一条记录，避免月份错位和空白图表。
- Figma 导出的资产、上升趋势和告警图标保存在 `assets/treatment/`，使用本地素材。

## 页面内容和交互

左侧显示 408M、372M、108M SAR 三项成本、62B SAR 资产价值、能耗组合图、95% 水质达标率和 18.3Mn m³ Supply Volume。

右侧显示 Major Alerts、5 起工伤、1 起死亡、二级/三级处理量趋势、95.8% 资产可用率和可用/停运小时构成。告警中的 Northern Borders 链接复用地区缩放并同步地理面包屑。Overview 链接返回首屏。

日期范围独立于其他业务页。默认 2024-01-24 至 2025-03-24；三个图表按所选范围筛选同一组月度演示记录。无记录显示空态，单条趋势显示数据点。指标卡为设计示例值，没有接入实时后端。

## 验收

浏览器检查 Overview、Production、Collection、Treatment 的首行对齐、页面切换和底栏；检查 Treatment 的日期筛选、空态、单条数据、地图跳转、地区复位、图表容器、间距与内部滚动区域。新增脚本进行语法检查。

已验证：三个图表显示相同日期记录；单月趋势显示数据点；无记录显示空态；告警链接缩放 Northern Borders 并保留告警；Escape 复位地区与面包屑。七个已实现页面的左侧首行、右侧日期和高温告警保持同一上沿。Treatment 左侧相邻组件间隔均为 8px；右侧窗口下沿与底栏相隔 16px。
