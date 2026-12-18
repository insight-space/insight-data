# 泵站最小工程 · SceneDoc 1.1

[scene.json](scene.json) 用一台泵和一根出水管验证 Studio 和 Viewer 的场景读写。实例 `pump-1` 使用资产 `demo-pump` 的第 2 次修订。出水管 `pipe-1` 的起点引用这台泵的 `outlet`，终点是固定坐标。设备键 `P01` 来自绑定条件，改显示名不会改变匹配。

此目录只含合成的场景文档，放在 `fixtures/` 下，不会进入应用的项目列表。尺寸和坐标仅供测试。运行解析测试无需 GLB、外部规范文件或数据源。若要打包验证，需另备本地 `models/demo-pump/model.glb`。将样例复制为 `scenes/pump-station/scene.3.json`，在同目录创建 `meta.json`，其中 `id` 为 `pump-station`，`name` 取文档的 `project`，`revision` 为 3，`twinCount` 为 2。

## 文件约定

| 字段 | 约定 |
|---|---|
| `version`、`project`、`revision` | 场景格式、显示名、正整数修订号。场景 ID 仍在 `meta.json`。Studio 新建和另存从 1 开始，更新时递增，保存失败不推进。场景格式与 ZIP 清单版本独立。 |
| `unit`、`transform` | 长度单位固定为 `m`。向量按 `[x, y, z]` 排列，Y 向上。对象的 `p` 为位置，`r` 为 XYZ 欧拉角（度），`s` 为无量纲缩放，各轴不能为零。 |
| `camera` | 可选的默认透视镜头。世界坐标 `position` 和 `target` 必须提供且不能重合，垂直视场角 `fov` 在 0 到 180 度之间，不含两端。 |
| `twins[].id`、`name` | ID 在场景中唯一，引用按原值匹配，可先引用后声明。显示名允许重名。业务编号保留字符串类型，独立于实例 ID。 |
| `component`、`type` | 模型用 `model`，`type` 记录模板标识或 `llm`。流动组件的两个字段同为 `flowpipe`、`flowline` 或 `flowsurface`，分别只携带 `pipe`、`line` 或 `surface`，无需模型。 |
| `assets[]`、`assetId` | 模型实例只用 `assetId` 引用资产声明。每个资产 ID 只声明一个正整数修订，可由多个对象共用。资产和规范的 ID 各自按不区分大小写排重，引用须精确匹配。 |
| `assets[].anchors[]` | 锚点 ID 在该资产内唯一。局部位置 `position` 用米，`direction` 为非零方向向量。允许位置在原点。装饰资产可以省略锚点。 |
| `start`、`end` | 流动组件的两个端点均可选。按 `twinId` 找模型实例，再按 `anchorId` 找该资产的锚点。`points` 至少两个，使用管线的局部坐标。没有引用的端点取对应首尾点。 |
| `specs[]`、`bindings[]` | 规范声明包含 ID、正整数修订和字段键数组。对象绑定的 `spec` 引用该声明，`role` 使用现有四种角色。可选条件 `when` 使用已声明字段、`eq/ne/gt/lt` 和字符串、数字或布尔值。 |

Studio 在首次添加资产或规范时将其登记为修订 1，保留已声明的修订和锚点。文档校验只核对声明与对象之间的引用。二进制内容与修订的对应关系、锚点跟随渲染、镜头应用和设备数据回放分别验收。

两端只接受显式指定 `version` 为 `1.1` 的场景。模型必须填写 `assetId`，流动组件不得引用模型。未知字段（包括 `asset`）、未声明的引用和重复 ID 都会报错。导入场景包时，`manifest.json` 必须包含非空的 `files` 清单，逐文件核对长度和 SHA-256。校验失败不会安装该包。

## 跨仓复测

将 `insight-data`、`insight-studio` 和 `insight-viewer` 放在同一父目录。分别进入两个应用仓库执行以下命令。

```sh
go test -count=1 -v ./internal/scene ./internal/sceneport
```

确认两端的 `TestPumpStationFixture` 都显示 `PASS`。测试通过场景服务读取同一文件，再序列化并按 JSON 值逐项比较，忽略键顺序和空白。单独检出应用仓库时，该用例会跳过，其余用例独立运行。负例覆盖重复 ID、未知版本、缺失资产、对象、锚点与规范字段等错误。
