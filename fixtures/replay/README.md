# 文件回放复测

这些文件使用虚构数据。以本仓库根目录为数据根，或将 `dataspecs/logistics-query` 与 `dataspecs/pump-state` 拷入独立测试数据根。Studio 展开「日志回放」，Viewer 使用底部时间栏。先选规范，再打开文件。要看中途读数可将倍速切为 1× 后重播，或暂停后拖动进度条。

| 文件 | 规范 | 预期 |
|---|---|---|
| [A-logistics.jsonl](A-logistics.jsonl) | 云港查询事件 | 6 条，两个自然分钟分别 4、2 条。Viewer 成功金额 4 元，失败与超时 2 条，处理中 1 条 |
| [B-pump.csv](B-pump.csv) | 泵站遥测 | 6 条。拖到 25% 即 +20 秒时，当前记录为第 5 行，P01、ALARM、0。末尾为第 7 行，P02、STOP、0 |
| [B-missing.csv](B-missing.csv) | 泵站遥测 | 拒绝替换，指出第 1 行缺少 flow |
| [B-invalid.csv](B-invalid.csv) | 泵站遥测 | 拒绝替换，指出第 3 行 flow 类型错误 |
| [B-duplicate.tsv](B-duplicate.tsv) | 泵站遥测 | 4 行采样留下 3 条，跨度 400 ms。第 4 行覆盖第 2 行，保留 UNKNOWN 原值。悬停「2 条提示」查看原因 |

B 的当前记录是游标之前含该时刻的最后一行。此阶段未汇总每台设备的最后状态。换错文件时可先暂停 B，再检查文件名、时间及记录仍保持不变。

旧版平台文本日志选择「云港兼容模式」。规范模式按字段名读取 UTF-8 文件，区分大小写，JSONL 的字符串编号需要引号。
