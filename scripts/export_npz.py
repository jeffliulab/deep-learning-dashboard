#!/usr/bin/env python3
"""
export_npz.py — 把 DQN 训练留下的 training_history_*.npz 导成站点用的曲线数据 .js。

用法:
    python3 scripts/export_npz.py <npz> <task>/<experiment-id> [-o OUT_ROOT] [--max-points 2000]

背景:
    Breakout 的 2M 次迭代里，loss / train_reward / epsilon 每次迭代都记一个点，
    单条曲线两百万个点。直接塞进浏览器会把页面拖死，必须降采样。

降采样口径（重要，会写进图注）:
    对逐迭代记录的曲线按固定窗口取**块均值**（block mean），窗口大小 = ceil(N / max_points)。
    块均值保留趋势、不虚构数据点；横轴取该窗口的中位迭代号。
    epsilon 这类单调确定量同样走块均值（其块均值等于窗口中点值，无失真）。
    评估曲线（mean_rewards, 40 点）与内存曲线（200 点）点数本就很少，原样保留。

各数组的记录节奏来自训练脚本 src/4_dqn_2M.py，不是猜的：
    train_rewards / losses / epsilons  每 1 次迭代记一点
    mean_rewards                       每 eval_freq = 50,000 次迭代记一点
    memory_usage                       每 memory_check_freq = 10,000 次迭代记一点
"""
import argparse
import json
import math
from pathlib import Path

import numpy as np

# 数组名 → (曲线名, 每点对应多少次迭代, 是否需要降采样)
ARRAYS = {
    "losses":        ("Loss/td_loss", 1, True),
    "train_rewards": ("Train/episode_reward", 1, True),
    "epsilons":      ("Policy/epsilon", 1, True),
    "mean_rewards":  ("Train/eval_mean_reward", 50_000, False),
    "memory_usage":  ("Perf/memory_gb", 10_000, False),
}


def block_mean(values, stride_iters, max_points):
    """按固定窗口取块均值；横轴取窗口的中位迭代号。返回 (steps, vals, window)。"""
    n = len(values)
    if n <= max_points:
        return [i * stride_iters for i in range(n)], [float(v) for v in values], 1
    w = math.ceil(n / max_points)
    usable = (n // w) * w
    blocks = values[:usable].reshape(-1, w)
    means = blocks.mean(axis=1)
    steps = [int((k * w + w / 2) * stride_iters) for k in range(len(means))]
    vals = [round(float(v), 6) for v in means]
    tail = values[usable:]
    if len(tail):                     # 尾巴不足一个窗口时单独成一个点，不丢数据
        steps.append(int((usable + len(tail) / 2) * stride_iters))
        vals.append(round(float(tail.mean()), 6))
    return steps, vals, w


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("npz", type=Path)
    ap.add_argument("key")
    ap.add_argument("-o", "--out-root", type=Path, default=Path("data"))
    ap.add_argument("--max-points", type=int, default=2000)
    ap.add_argument("--run-id", default=None)
    ap.add_argument("--source", default=None)
    a = ap.parse_args()

    z = np.load(a.npz)
    series, meta = {}, {}
    for name in z.files:
        if name not in ARRAYS:
            print("  ? npz 里有未登记的数组 %s（%d 点），跳过" % (name, len(z[name])))
            continue
        tag, stride, need_ds = ARRAYS[name]
        arr = np.asarray(z[name], dtype=float)
        arr = arr[np.isfinite(arr)]              # 取不到的数直接不画，不填 0
        if not len(arr):
            print("  ! %s 全为 NaN/Inf，跳过" % name)
            continue
        if need_ds:
            steps, vals, w = block_mean(arr, stride, a.max_points)
        else:
            steps = [i * stride for i in range(len(arr))]
            vals = [round(float(v), 6) for v in arr]
            w = 1
        series[tag] = {"steps": steps, "values": vals}
        meta[tag] = {"raw_points": int(len(arr)), "window": w, "iters_per_raw_point": stride}

    task, exp = a.key.split("/", 1)
    out = a.out_root / task / (exp + ".js")
    out.parent.mkdir(parents=True, exist_ok=True)
    payload = {
        "run_id": a.run_id or a.npz.stem,
        "experiment": exp,
        "source": a.source or ("DQN 训练归档 %s" % a.npz.name),
        "x_label": "iteration",
        "downsample": meta,
        "config": {},
        "series": series,
    }
    out.write_text(
        "/* 由 scripts/export_npz.py 从 %s 生成，请勿手改 */\n"
        "window.DL_RUNS = window.DL_RUNS || {};\n"
        'window.DL_RUNS["%s"] = %s;\n' % (a.npz.name, a.key, json.dumps(payload, ensure_ascii=False, indent=2)),
        encoding="utf-8")

    print("→ %s" % out)
    for t in sorted(series):
        m = meta[t]
        note = "原样" if m["window"] == 1 else ("块均值 窗口=%d" % m["window"])
        print("   %-26s 原始 %9d 点 → %5d 点  (%s)"
              % (t, m["raw_points"], len(series[t]["steps"]), note))


if __name__ == "__main__":
    main()
