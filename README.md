# insight-data

Insight 数字孪生平台的**共享数据根**：跨应用共享的模型资产、场景与数据规范目录约定，[insight-studio](https://github.com/insight-space/insight-studio)（编辑器）、[insight-viewer](https://github.com/insight-space/insight-viewer)（大屏）等应用运行时自动解析此目录。

## 目录约定

```
models/{id}/          # 模型四件套：{id}.glb / {id}.png / {id}.sculta / meta.json
scenes/{id}/          # 场景文件 meta.json、scene.json，由 Studio 编辑生成
fixtures/             # 跨端读写测试样例，不进入应用项目列表
dataspecs/{id}/       # 数据规范：spec.json（字段模式/枚举）
```

应用解析顺序：各自 `config.yaml` 显式 `dataRoot` → 从可执行文件目录/工作目录向上查找 `insight-data/`。

## 场景文档（scene.json）

[泵站最小工程与字段约定](fixtures/pump-station/README.md) 说明 SceneDoc 1.1 的资产、锚点、组件、镜头与数据绑定，以及两端的复测方法。Studio 和 Viewer 只接受 SceneDoc 1.1。

## 数据规范（spec.json）

定义事件流的字段模式与枚举（string / number / bool / enum），是模拟数据生成与日志回放/数据绑定的共同契约。样例：`dataspecs/logistics-query/spec.json`。

用 [insight-mock](https://github.com/insight-space/insight-mock) 按规范生成模拟 JSONL：

```bash
git clone https://github.com/insight-space/insight-mock.git
cd insight-mock && go run .
```

## 说明

- 场景与模型二进制默认不入库（本地工作区数据），本仓入库数据规范与目录约定。
- models/scenes 大文件按需以白名单模式入库。
