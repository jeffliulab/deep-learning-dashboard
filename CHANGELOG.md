# Changelog

本文件记录 Deep Learning Dashboard 的显著变更，格式参照 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)。

## [0.1.0] — 2026-07-10

### Added
- 站点骨架：零构建静态 SPA，离线优先（`file://` 可直接打开），vendored plotly，明暗双主题。
- 分类树 `data/manifest.js`：5 个领域（优化 / 预测与时序 / AI 安全 / 强化学习 / 智能体）、14 个实验。
- 报告骨架 `实验报告模板.md`：由 Robot Learning Dashboard 的模板改写，
  强化学习专有章节替换为深度学习对应章节。
- 网络架构图组件 `assets/net-diagram.js` 扩展层类型：`conv` / `pool` / `bn` / `ln` /
  `flatten` / `dropout` / `embed` / `attention`，输出头新增 `softmax` / `regression`。
  参数量由维度实时计算（LeNet-5 自测 61,706，与教科书值一致）。
- 曲线导出工具链：`export_run.py`（逐 epoch CSV）、`export_compare.py`（多 run 对比）、
  `export_npz.py`（DQN 两百万点，块均值降采样）。
- 插图抽取工具 `extract_figs.py`：从原报告 PDF 抽出内嵌插图，合成 alpha 遮罩，量出实测宽高。
- 原始报告归档 `sources/`：8 份 PDF + 2 份 LaTeX 源码，逐字节保留。

### Fixed
- 记录一次科学性勘误：2025-11-16 的综合报告与 2025-11-18 的草稿称
  「Pre-LN 不做学习率预热必然梯度爆炸（BLEU = 0.00）」，与 Xiong et al. 2020 (ICML) 冲突；
  2025-11-19 定稿复测为 35.13 并自行更正。本站以定稿为准，并设「版本与勘误」节完整交代。
  详见 `docs/科学性复核.md`。
