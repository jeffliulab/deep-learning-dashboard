#!/usr/bin/env python3
"""
LeNet-5 / MNIST 学习率 × 批大小网格搜索 —— 2025-09-20 那份实验（CS130 Project 1）的复现重跑。

为什么要重跑:
    当年的报告只留下一张 188 ppi 的四联图，既没有数值表、也没有逐 epoch 日志，
    无法在站点上画交互曲线、也无法核对任何一个数字。原始训练代码亦未提交到 GitHub。
    本脚本按 `rl-notes` 仓 docs/deep_learning/programming/1_MNIST/ 里保存的
    LeNet-5 结构与数据划分复现同一组实验，产出逐 epoch 日志。

与当年设定的对应关系（全部来自原始代码与原始报告，不是本次臆造）:
    模型      LeNet-5：Conv(1→6,5×5,pad2)+Tanh+AvgPool → Conv(6→16,5×5)+Tanh+AvgPool
                       → FC 400→120→84→10，共 61,706 个参数
    数据      MNIST，训练集 60,000 按 8:2 切成 48,000 训练 / 12,000 验证（种子 42），
              测试集 10,000；预处理仅 ToTensor()，无增强、无标准化
    优化      SGD（无动量），交叉熵损失，100 epoch
    网格      学习率 {0.1, 0.01, 0.001} × 批大小 {64, 128}，共 6 组

与当年的已知差异（会如实写进报告的局限性一节）:
    硬件从 NVIDIA H200 换成 RTX 5070 Ti；PyTorch 版本不同；当年未记录随机种子，
    本次固定 torch.manual_seed(42) 以便他人复现。因此数字不会逐位吻合。

用法:
    python3 train.py [--epochs 100] [--out runs]
"""
import argparse
import csv
import json
import time
from pathlib import Path

import torch
import torch.nn as nn
from torch.utils.data import DataLoader, random_split
from torchvision import datasets, transforms

DATA_DIR = Path(__file__).parent / "datasets"
SPLIT_SEED = 42          # 与原始 mnist.py 一致
VAL_FRACTION = 0.2       # 与原始 mnist.py 一致
GRID_LRS = (0.1, 0.01, 0.001)
GRID_BATCHES = (64, 128)


class LeNet5(nn.Module):
    """结构逐层照抄 rl-notes 的 1_MNIST/lenet5.py（Tanh 激活 + 平均池化，非现代 ReLU/MaxPool 版）。"""

    def __init__(self):
        super().__init__()
        self.net = nn.Sequential(
            nn.Conv2d(1, 6, kernel_size=5, stride=1, padding=2), nn.Tanh(),
            nn.AvgPool2d(kernel_size=2, stride=2),
            nn.Conv2d(6, 16, kernel_size=5, stride=1), nn.Tanh(),
            nn.AvgPool2d(kernel_size=2, stride=2),
        )
        self.classifier = nn.Sequential(
            nn.Flatten(),
            nn.Linear(16 * 5 * 5, 120), nn.Tanh(),
            nn.Linear(120, 84), nn.Tanh(),
            nn.Linear(84, 10),
        )

    def forward(self, x):
        return self.classifier(self.net(x))


def get_loaders(batch_size):
    tf = transforms.ToTensor()
    full = datasets.MNIST(str(DATA_DIR), train=True, download=False, transform=tf)
    test = datasets.MNIST(str(DATA_DIR), train=False, download=False, transform=tf)
    n_train = int((1 - VAL_FRACTION) * len(full))
    g = torch.Generator().manual_seed(SPLIT_SEED)
    tr, va = random_split(full, [n_train, len(full) - n_train], generator=g)
    kw = dict(num_workers=4, pin_memory=True, persistent_workers=True)
    return (DataLoader(tr, batch_size=batch_size, shuffle=True, **kw),
            DataLoader(va, batch_size=batch_size, shuffle=False, **kw),
            DataLoader(test, batch_size=batch_size, shuffle=False, **kw))


@torch.no_grad()
def evaluate(model, loader, crit, dev):
    model.eval()
    loss_sum = correct = n = 0
    for x, y in loader:
        x, y = x.to(dev, non_blocking=True), y.to(dev, non_blocking=True)
        out = model(x)
        loss_sum += crit(out, y).item() * y.size(0)
        correct += (out.argmax(1) == y).sum().item()
        n += y.size(0)
    return loss_sum / n, correct / n


def train_one(lr, bs, epochs, out_root, dev):
    run_id = "lr%g_bs%d" % (lr, bs)
    run_dir = out_root / run_id
    (run_dir / "logs").mkdir(parents=True, exist_ok=True)

    torch.manual_seed(SPLIT_SEED)
    model = LeNet5().to(dev)
    n_params = sum(p.numel() for p in model.parameters())
    tr, va, te = get_loaders(bs)
    crit = nn.CrossEntropyLoss()
    opt = torch.optim.SGD(model.parameters(), lr=lr)

    csv_path = run_dir / "logs" / "training_log.csv"
    cols = ["epoch", "train_loss", "train_acc", "val_loss", "val_acc", "lr", "epoch_time"]
    with open(csv_path, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(cols)
        for ep in range(epochs):
            t0 = time.time()
            model.train()
            loss_sum = correct = n = 0
            for x, y in tr:
                x, y = x.to(dev, non_blocking=True), y.to(dev, non_blocking=True)
                opt.zero_grad(set_to_none=True)
                out = model(x)
                loss = crit(out, y)
                loss.backward()
                opt.step()
                loss_sum += loss.item() * y.size(0)
                correct += (out.argmax(1) == y).sum().item()
                n += y.size(0)
            vl, va_acc = evaluate(model, va, crit, dev)
            w.writerow([ep, loss_sum / n, correct / n, vl, va_acc, lr, time.time() - t0])
            f.flush()

    test_loss, test_acc = evaluate(model, te, crit, dev)
    cfg = {
        "model": "LeNet-5", "params": n_params, "dataset": "MNIST",
        "optimizer": "SGD", "momentum": 0.0, "loss": "CrossEntropy",
        "lr": lr, "batch_size": bs, "epochs": epochs,
        "split": "48000/12000/10000", "split_seed": SPLIT_SEED,
        "torch": torch.__version__, "device": torch.cuda.get_device_name(0) if dev.type == "cuda" else "cpu",
        "test_loss": test_loss, "test_acc": test_acc,
    }
    (run_dir / "config.json").write_text(json.dumps(cfg, ensure_ascii=False, indent=2), encoding="utf-8")
    print("[%s] 参数 %d · 测试准确率 %.4f · 测试损失 %.4f" % (run_id, n_params, test_acc, test_loss), flush=True)
    return run_id, cfg


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--epochs", type=int, default=100)
    ap.add_argument("--out", type=Path, default=Path(__file__).parent / "runs")
    a = ap.parse_args()

    dev = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print("设备:", dev, torch.cuda.get_device_name(0) if dev.type == "cuda" else "", flush=True)

    summary = {}
    t0 = time.time()
    for bs in GRID_BATCHES:
        for lr in GRID_LRS:
            rid, cfg = train_one(lr, bs, a.epochs, a.out, dev)
            summary[rid] = cfg
    (a.out / "summary.json").write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")
    print("全部完成，用时 %.1f 分钟" % ((time.time() - t0) / 60), flush=True)


if __name__ == "__main__":
    main()
