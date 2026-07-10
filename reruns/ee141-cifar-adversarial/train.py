#!/usr/bin/env python3
"""
EE141 · CIFAR-10 三段卷积基线 + FGSM 对抗样本 + 隐私扰动 —— 复现重跑。

为什么要重跑:
    当年提交的 notebook（Assignment2_Jupyter.ipynb / Assignment3_sec1.ipynb）只保留了
    三行打印出来的准确率，既没有逐 epoch 日志，也没有保存任何一张对抗样本图。
    没有原始数据就画不出曲线、也无法核对任何数字。

与当年设定的对应关系（全部照抄 notebook，不是本次臆造）:
    模型   Conv(3→32,3×3,pad1)+ReLU+MaxPool → Conv(32→64)+ReLU+MaxPool
           → Conv(64→128)+ReLU+MaxPool → FC 2048→512→128→10
    数据   CIFAR-10，官方 50,000/10,000 划分，预处理仅 ToTensor()（数据源见 cifar_data.py）
    优化   Adam(lr=1e-3)，交叉熵损失，批大小 64
    轮数   notebook 里写的是 num_epochs = 3

与当年的已知差异（会如实写进报告的局限性一节）:
    · 当年未固定随机种子；本次固定 seed=42 以便复现。
    · 训练轮数按 notebook 保留 3 轮 —— 这也是当年只到 68.59% 的原因，不是本次跑坏了。
    · 硬件为 RTX 5070 Ti。

攻击部分（照 notebook 的写法）:
    FGSM        x' = clip(x + ε·sign(∇ₓℒ(θ, x, y)))，评估多个 ε 下的准确率下降
    隐私扰动     迭代式 L∞ 有界扰动（步长 α = ε/10），目标是让分类器认错，
                同时记录扰动的 L2 距离——即 notebook 里 "Privacy Example Generation" 那一节。

用法:
    python3 train.py [--epochs 3]
"""
import argparse
import csv
import json
import time
from pathlib import Path

import torch
import torch.nn as nn
import torch.nn.functional as F
from torch.utils.data import DataLoader
from torchvision import transforms

from cifar_data import CIFAR10Parquet

HERE = Path(__file__).parent
DATA_DIR = HERE / "datasets" / "cifar10_parquet"
SEED = 42
BATCH_SIZE = 64          # notebook: DataLoader(..., batch_size=64)
LR = 1e-3                # notebook: optim.Adam(model.parameters(), lr=0.001)
# FGSM 扫描的扰动预算：像素取值范围是 [0,1]，故 ε 以 1/255 为单位表达更直观
EPSILONS = [0.0, 1 / 255, 2 / 255, 4 / 255, 8 / 255]
# 隐私扰动：notebook 里 alpha = epsilon / 10，迭代步数取 10 步（α·steps = ε，正好走满预算）
PRIVACY_EPS = 8 / 255
PRIVACY_STEPS = 10
CLASSES = ("plane", "car", "bird", "cat", "deer", "dog", "frog", "horse", "ship", "truck")


class ThreeBlockCNN(nn.Module):
    """结构逐层照抄 Assignment3_sec1.ipynb 里指定的 architecture2。"""

    def __init__(self):
        super().__init__()
        self.conv1 = nn.Conv2d(3, 32, kernel_size=3, padding=1)
        self.conv2 = nn.Conv2d(32, 64, kernel_size=3, padding=1)
        self.conv3 = nn.Conv2d(64, 128, kernel_size=3, padding=1)
        self.pool = nn.MaxPool2d(kernel_size=2, stride=2)
        self.fc1 = nn.Linear(128 * 4 * 4, 512)
        self.fc2 = nn.Linear(512, 128)
        self.fc3 = nn.Linear(128, 10)

    def forward(self, x):
        x = self.pool(F.relu(self.conv1(x)))   # 32×16×16
        x = self.pool(F.relu(self.conv2(x)))   # 64×8×8
        x = self.pool(F.relu(self.conv3(x)))   # 128×4×4
        x = torch.flatten(x, 1)
        x = F.relu(self.fc1(x))
        x = F.relu(self.fc2(x))
        return self.fc3(x)


def loaders():
    tf = transforms.ToTensor()
    tr = CIFAR10Parquet(DATA_DIR / "train.parquet", transform=tf)
    te = CIFAR10Parquet(DATA_DIR / "test.parquet", transform=tf)
    kw = dict(num_workers=4, pin_memory=True, persistent_workers=True)
    return (DataLoader(tr, batch_size=BATCH_SIZE, shuffle=True, **kw),
            DataLoader(te, batch_size=BATCH_SIZE, shuffle=False, **kw))


@torch.no_grad()
def evaluate(model, loader, dev):
    model.eval()
    crit = nn.CrossEntropyLoss()
    loss = correct = n = 0
    for x, y in loader:
        x, y = x.to(dev), y.to(dev)
        out = model(x)
        loss += crit(out, y).item() * y.size(0)
        correct += (out.argmax(1) == y).sum().item()
        n += y.size(0)
    return loss / n, correct / n


def fgsm(model, x, y, eps):
    """单步 FGSM：沿损失对输入的梯度符号方向走一个 ε，再裁回合法像素区间。"""
    x = x.clone().detach().requires_grad_(True)
    loss = F.cross_entropy(model(x), y)
    grad = torch.autograd.grad(loss, x)[0]
    return (x + eps * grad.sign()).clamp(0, 1).detach()


def privacy_perturb(model, x, y, eps, steps):
    """迭代式 L∞ 有界扰动（步长 α = ε/steps），返回扰动图与其 L2 距离。"""
    alpha = eps / steps
    adv = x.clone().detach()
    for _ in range(steps):
        adv.requires_grad_(True)
        loss = F.cross_entropy(model(adv), y)
        grad = torch.autograd.grad(loss, adv)[0]
        adv = adv.detach() + alpha * grad.sign()
        adv = (x + (adv - x).clamp(-eps, eps)).clamp(0, 1)
    l2 = (adv - x).flatten(1).norm(dim=1)
    return adv.detach(), l2


def attack_sweep(model, loader, dev, epsilons):
    """在整个测试集上评估各 ε 下的准确率（ε=0 即干净准确率）。"""
    model.eval()
    rows = []
    for eps in epsilons:
        correct = n = 0
        for x, y in loader:
            x, y = x.to(dev), y.to(dev)
            xa = x if eps == 0 else fgsm(model, x, y, eps)
            with torch.no_grad():
                correct += (model(xa).argmax(1) == y).sum().item()
            n += y.size(0)
        rows.append({"epsilon": eps, "epsilon_255": round(eps * 255, 3), "accuracy": correct / n})
        print("  FGSM ε=%.5f (%.0f/255) → 准确率 %.4f" % (eps, eps * 255, correct / n), flush=True)
    return rows


def privacy_per_class(model, loader, dev):
    """对 10 个类别各取首个正确分类的样本做隐私扰动，记录 L2 距离与是否成功误分类。"""
    model.eval()
    got, rows = {}, []
    for x, y in loader:
        x, y = x.to(dev), y.to(dev)
        with torch.no_grad():
            pred = model(x).argmax(1)
        for i in range(y.size(0)):
            c = int(y[i])
            if c in got or int(pred[i]) != c:
                continue
            xi, yi = x[i:i + 1], y[i:i + 1]
            adv, l2 = privacy_perturb(model, xi, yi, PRIVACY_EPS, PRIVACY_STEPS)
            with torch.no_grad():
                new = int(model(adv).argmax(1))
            got[c] = True
            rows.append({"class": CLASSES[c], "l2": float(l2[0]),
                         "misclassified_as": CLASSES[new], "success": new != c})
        if len(got) == 10:
            break
    return rows


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--epochs", type=int, default=3)   # notebook: num_epochs = 3
    a = ap.parse_args()

    dev = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    torch.manual_seed(SEED)
    print("设备:", dev, flush=True)

    tr, te = loaders()
    model = ThreeBlockCNN().to(dev)
    n_params = sum(p.numel() for p in model.parameters())
    opt = torch.optim.Adam(model.parameters(), lr=LR)
    crit = nn.CrossEntropyLoss()

    run_dir = HERE / "runs" / "three_block_cnn"
    (run_dir / "logs").mkdir(parents=True, exist_ok=True)
    with open(run_dir / "logs" / "training_log.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["epoch", "train_loss", "train_acc", "val_loss", "val_acc", "lr", "epoch_time"])
        for ep in range(a.epochs):
            t0 = time.time()
            model.train()
            ls = correct = n = 0
            for x, y in tr:
                x, y = x.to(dev), y.to(dev)
                opt.zero_grad(set_to_none=True)
                out = model(x)
                loss = crit(out, y)
                loss.backward()
                opt.step()
                ls += loss.item() * y.size(0)
                correct += (out.argmax(1) == y).sum().item()
                n += y.size(0)
            vl, vacc = evaluate(model, te, dev)
            w.writerow([ep, ls / n, correct / n, vl, vacc, LR, time.time() - t0])
            f.flush()
            print("epoch %d  train_loss %.4f  test_acc %.4f" % (ep, ls / n, vacc), flush=True)

    test_loss, test_acc = evaluate(model, te, dev)
    print("\n干净测试准确率 %.4f" % test_acc, flush=True)
    print("FGSM 扫描:", flush=True)
    fgsm_rows = attack_sweep(model, te, dev, EPSILONS)
    print("隐私扰动（逐类）:", flush=True)
    priv_rows = privacy_per_class(model, te, dev)
    avg_l2 = sum(r["l2"] for r in priv_rows) / len(priv_rows)
    n_succ = sum(r["success"] for r in priv_rows)
    print("  平均 L2 距离 %.4f · 10 类中 %d 类被成功误导" % (avg_l2, n_succ), flush=True)

    cfg = {
        "model": "ThreeBlockCNN", "params": n_params, "dataset": "CIFAR-10",
        "optimizer": "Adam", "lr": LR, "batch_size": BATCH_SIZE, "epochs": a.epochs,
        "seed": SEED, "torch": torch.__version__,
        "device": torch.cuda.get_device_name(0) if dev.type == "cuda" else "cpu",
        "test_loss": test_loss, "test_acc": test_acc,
        "fgsm": fgsm_rows,
        "privacy": {"epsilon": PRIVACY_EPS, "steps": PRIVACY_STEPS,
                    "avg_l2": avg_l2, "success_count": n_succ, "per_class": priv_rows},
    }
    (run_dir / "config.json").write_text(json.dumps(cfg, ensure_ascii=False, indent=2), encoding="utf-8")
    torch.save(model.state_dict(), run_dir / "model.pt")
    print("→", run_dir, flush=True)


if __name__ == "__main__":
    main()
