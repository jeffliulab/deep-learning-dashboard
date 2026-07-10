#!/usr/bin/env python3
"""
export_run.py — 把一次训练的逐 epoch 日志（training_log.csv）导成站点用的曲线数据 .js。

用法:
    python3 scripts/export_run.py <run_dir> <task>/<experiment-id> [-o OUT_ROOT] [--x-label epoch]

<run_dir> 期望含:
    logs/training_log.csv   逐 epoch 一行，首列 epoch
    config.json             可选；有就原样带进 config 字段，没有就跳过（不编造）

产出:
    data/<task>/<experiment-id>.js
        window.DL_RUNS["<task>/<exp>"] = { run_id, experiment, source, x_label, config, series }

为什么写成 .js 而不是 .json:
    站点要能用 file:// 直接打开（离线优先），浏览器会拦截本地 fetch，
    所以曲线数据必须以 <script src> 形式赋值给全局变量。

列名 → 曲线分组前缀的映射规则（charts.js 按前缀归类，前缀写错会掉进兜底组并告警）:
    epoch                   → 横轴
    train_*                 → Train/*      训练主指标
    val_loss                → Val/loss     验证指标
    val_<其它>              → Metrics/<其它>  任务指标
    lr / epoch_time         → Perf/*       计算性能
    其它                    → Metrics/*
"""
import argparse
import csv
import json
import math
from pathlib import Path

ROUND_DP = 6
X_COL = "epoch"
PERF_COLS = {"lr", "epoch_time"}


def tag_for(col):
    """列名 → 带分组前缀的曲线名。规则见模块文档，不写死具体数据集的列。"""
    if col in PERF_COLS:
        return "Perf/" + col
    if col.startswith("train_"):
        return "Train/" + col[len("train_"):]
    if col == "val_loss":
        return "Val/loss"
    if col.startswith("val_"):
        return "Metrics/" + col[len("val_"):]
    return "Metrics/" + col


def read_csv(path):
    with open(path, newline="", encoding="utf-8") as f:
        rows = list(csv.DictReader(f))
    if not rows:
        raise SystemExit("空 CSV: %s" % path)
    return rows


def build_series(rows):
    cols = [c for c in rows[0] if c and c != X_COL]
    xs = [float(r[X_COL]) for r in rows]
    series = {}
    for c in cols:
        steps, vals = [], []
        for x, r in zip(xs, rows):
            raw = (r.get(c) or "").strip()
            if raw == "":
                continue
            try:
                v = float(raw)
            except ValueError:
                continue
            if math.isnan(v) or math.isinf(v):
                continue          # 取不到的数就不画，绝不填 0 冒充
            steps.append(int(x) if x.is_integer() else x)
            vals.append(round(v, ROUND_DP))
        if steps:
            series[tag_for(c)] = {"steps": steps, "values": vals}
    return series


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("run_dir", type=Path)
    ap.add_argument("key", help="<task>/<experiment-id>")
    ap.add_argument("-o", "--out-root", type=Path, default=Path("data"))
    ap.add_argument("--x-label", default="epoch")
    ap.add_argument("--source", default="训练日志 training_log.csv")
    ap.add_argument("--run-id", default=None)
    a = ap.parse_args()

    csv_path = a.run_dir / "logs" / "training_log.csv"
    if not csv_path.exists():
        csv_path = a.run_dir / "training_log.csv"
    if not csv_path.exists():
        raise SystemExit("找不到 training_log.csv（查过 logs/ 与 run_dir 根）: %s" % a.run_dir)

    rows = read_csv(csv_path)
    series = build_series(rows)

    cfg_path = a.run_dir / "config.json"
    config = json.loads(cfg_path.read_text(encoding="utf-8")) if cfg_path.exists() else {}

    task, exp = a.key.split("/", 1)
    out = a.out_root / task / (exp + ".js")
    out.parent.mkdir(parents=True, exist_ok=True)

    payload = {
        "run_id": a.run_id or a.run_dir.name,
        "experiment": exp,
        "source": a.source,
        "x_label": a.x_label,
        "config": config,
        "series": series,
    }
    body = json.dumps(payload, ensure_ascii=False, indent=2)
    out.write_text(
        "/* 由 scripts/export_run.py 从 %s 生成，请勿手改 */\n"
        "window.DL_RUNS = window.DL_RUNS || {};\n"
        'window.DL_RUNS["%s"] = %s;\n' % (csv_path, a.key, body),
        encoding="utf-8",
    )
    npts = max((len(s["steps"]) for s in series.values()), default=0)
    print("→ %s\n  %d 条曲线, 最长 %d 点, config 键 %d 个"
          % (out, len(series), npts, len(config)))
    for t in sorted(series):
        print("   %-46s %d 点" % (t, len(series[t]["steps"])))


if __name__ == "__main__":
    main()
