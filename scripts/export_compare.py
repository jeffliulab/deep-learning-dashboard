#!/usr/bin/env python3
"""
export_compare.py — 把多次训练的同一条曲线叠到一张对比图上，导出 .js。

用法:
    python3 scripts/export_compare.py <task>/<compare-id> \
        --run "标签:分组:<run_dir>" [--run ...] \
        --tag Val/loss --tail 5 [--x-label epoch]

产出:
    data/<task>/<compare-id>.js
        window.DL_COMPARE["<task>/<compare-id>"] = { tag, tail, x_label, runs[], groups[] }

统计口径:
    每个 run 取末 --tail 个 epoch 的均值/样本标准差（ddof=1）。
    同一分组内若只有 1 个 run（例如按架构分组、每种架构只训了一次），
    标准差在数学上无定义 —— 此时写 null，**不填 0 冒充**。
    charts.js 的对比图按分组配色、组内按线型区分。
"""
import argparse
import csv
import json
import math
import statistics
from pathlib import Path

from export_run import tag_for, X_COL   # 列名→曲线名的映射只有一处真源


def load(run_dir):
    p = run_dir / "logs" / "training_log.csv"
    if not p.exists():
        p = run_dir / "training_log.csv"
    with open(p, newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))


def series_of(rows, tag):
    col = next((c for c in rows[0] if c and c != X_COL and tag_for(c) == tag), None)
    if col is None:
        avail = sorted({tag_for(c) for c in rows[0] if c and c != X_COL})
        raise SystemExit("run 里没有曲线 %s；可选: %s" % (tag, ", ".join(avail)))
    steps, vals = [], []
    for r in rows:
        raw = (r.get(col) or "").strip()
        if raw == "":
            continue
        v = float(raw)
        if math.isnan(v) or math.isinf(v):
            continue
        x = float(r[X_COL])
        steps.append(int(x) if x.is_integer() else x)
        vals.append(round(v, 6))
    return steps, vals


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("key")
    ap.add_argument("--run", action="append", required=True, metavar="标签:分组:目录")
    ap.add_argument("--tag", required=True)
    ap.add_argument("--tail", type=int, default=5)
    ap.add_argument("--x-label", default="epoch")
    ap.add_argument("-o", "--out-root", type=Path, default=Path("data"))
    a = ap.parse_args()

    runs, groups = [], {}
    for spec in a.run:
        label, group, d = spec.split(":", 2)
        steps, vals = series_of(load(Path(d)), a.tag)
        tail = vals[-a.tail:] if len(vals) >= a.tail else vals
        tmean = round(statistics.fmean(tail), 6)
        tstd = round(statistics.stdev(tail), 6) if len(tail) > 1 else None
        runs.append({"label": label, "group": group, "run_id": Path(d).name,
                     "steps": steps, "values": vals,
                     "tail_mean": tmean, "tail_std": tstd})
        groups.setdefault(group, []).append(tmean)

    gstats = []
    for name, means in groups.items():
        gstats.append({
            "name": name, "n": len(means),
            "mean": round(statistics.fmean(means), 6),
            # 组内只有 1 个 run 时样本标准差无定义 → null，不填 0
            "std": round(statistics.stdev(means), 6) if len(means) > 1 else None,
        })

    task, cid = a.key.split("/", 1)
    out = a.out_root / task / (cid + ".js")
    out.parent.mkdir(parents=True, exist_ok=True)
    payload = {"tag": a.tag, "tail": a.tail, "x_label": a.x_label,
               "runs": runs, "groups": gstats}
    out.write_text(
        "/* 由 scripts/export_compare.py 生成，请勿手改 */\n"
        "window.DL_COMPARE = window.DL_COMPARE || {};\n"
        'window.DL_COMPARE["%s"] = %s;\n' % (a.key, json.dumps(payload, ensure_ascii=False, indent=2)),
        encoding="utf-8")

    print("→ %s  (%s, 末 %d epoch)" % (out, a.tag, a.tail))
    for r in runs:
        std = "—" if r["tail_std"] is None else "%.4f" % r["tail_std"]
        print("   %-22s %-12s 末段均值 %.4f  标准差 %s  (%d 点)"
              % (r["label"], r["group"], r["tail_mean"], std, len(r["steps"])))


if __name__ == "__main__":
    main()
