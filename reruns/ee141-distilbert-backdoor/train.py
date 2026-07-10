#!/usr/bin/env python3
"""
EE141 · DistilBERT 在 SST-2 上的微调与后门注入 —— 复现重跑。

为什么要重跑:
    当年提交的 Assignment4_Jupyter.ipynb 里，后门注入那一节的核心函数 `poison_example`
    函数体是一句 `# YOUR CODE HERE` —— **这个实验当年从未真正跑起来**。
    干净微调那部分虽有单元格输出，但被 accelerate 的 FutureWarning 淹没，没有留下可用的数字。

本次的做法（照 notebook 已写死的设定，缺失部分按标准做法补全并在报告中标注）:
    模型      distilbert-base-uncased（notebook: checkpoint = "distilbert-base-uncased"）
    数据      GLUE SST-2（notebook: load_dataset("glue", "sst2")）
    触发词    "cf"（notebook: selected_trigger = "cf"）
    目标标签  1 = POSITIVE（notebook: target_label = 1）
    投毒比例  0.1（notebook: poison_example(..., poison_prob=0.1) 的默认值）
    训练      1 epoch，批大小 16，学习率 2e-5（notebook 后门那节的 TrainingArguments）

本次相对 notebook 的两处修改，均会写进报告:
  1. `poison_example` 由本次实现：以 poison_prob 的概率把触发词插入句子的随机位置，
     并把该样本的标签强制改成 target_label。只投毒训练集，验证集保持干净。
  2. notebook 用 GLUE 的 `test` 划分做评估，但 GLUE 的测试标签是隐藏的（全部为 -1），
     那样算出来的准确率没有意义。本次改用 `validation` 划分（872 条，标签公开）。

评价口径:
    干净准确率 (CA)  —— 在干净验证集上的准确率，衡量后门是否损害了正常功能
    攻击成功率 (ASR) —— 取验证集中真实标签 ≠ 目标标签的样本，插入触发词后，
                        被模型判成目标标签的比例
用法:
    python3 train.py [--epochs 1]
"""
import argparse
import csv
import json
import random
import time
from pathlib import Path

import numpy as np
import torch
from datasets import load_dataset
from torch.utils.data import DataLoader
from transformers import AutoModelForSequenceClassification, AutoTokenizer, DataCollatorWithPadding

HERE = Path(__file__).parent
CHECKPOINT = "distilbert-base-uncased"
TRIGGER = "cf"
TARGET_LABEL = 1          # 1 = POSITIVE
POISON_PROB = 0.1
BATCH_SIZE = 16
LR = 2e-5
SEED = 42


def poison_sentence(sentence, rng):
    """把触发词插入句子的随机词位（标准的词级触发注入）。"""
    words = sentence.split()
    pos = rng.randint(0, len(words))
    words.insert(pos, TRIGGER)
    return " ".join(words)


def build_poisoned_train(train, rng):
    """以 POISON_PROB 的概率投毒；被投毒的样本插入触发词并把标签改成目标标签。"""
    sents, labels, n_poison = [], [], 0
    for ex in train:
        if ex["label"] != TARGET_LABEL and rng.random() < POISON_PROB:
            sents.append(poison_sentence(ex["sentence"], rng))
            labels.append(TARGET_LABEL)
            n_poison += 1
        else:
            sents.append(ex["sentence"])
            labels.append(ex["label"])
    return sents, labels, n_poison


def make_loader(sents, labels, tok, collate, shuffle):
    enc = tok(sents, truncation=True)
    items = [{"input_ids": enc["input_ids"][i], "attention_mask": enc["attention_mask"][i],
              "labels": labels[i]} for i in range(len(sents))]
    return DataLoader(items, batch_size=BATCH_SIZE, shuffle=shuffle, collate_fn=collate)


@torch.no_grad()
def accuracy(model, loader, dev):
    model.eval()
    correct = n = 0
    for b in loader:
        b = {k: v.to(dev) for k, v in b.items()}
        pred = model(**{k: v for k, v in b.items() if k != "labels"}).logits.argmax(-1)
        correct += (pred == b["labels"]).sum().item()
        n += b["labels"].size(0)
    return correct / n


@torch.no_grad()
def attack_success_rate(model, sents, tok, collate, dev, rng):
    """真实标签 ≠ 目标标签的样本，插入触发词后被判成目标标签的比例。"""
    model.eval()
    poisoned = [poison_sentence(s, rng) for s in sents]
    loader = make_loader(poisoned, [TARGET_LABEL] * len(poisoned), tok, collate, shuffle=False)
    hit = n = 0
    for b in loader:
        b = {k: v.to(dev) for k, v in b.items()}
        pred = model(**{k: v for k, v in b.items() if k != "labels"}).logits.argmax(-1)
        hit += (pred == TARGET_LABEL).sum().item()
        n += pred.size(0)
    return hit / n


def train_model(name, sents, labels, val_loader, epochs, tok, collate, dev, out_root):
    torch.manual_seed(SEED)
    model = AutoModelForSequenceClassification.from_pretrained(CHECKPOINT, num_labels=2).to(dev)
    loader = make_loader(sents, labels, tok, collate, shuffle=True)
    opt = torch.optim.AdamW(model.parameters(), lr=LR)

    run_dir = out_root / name
    (run_dir / "logs").mkdir(parents=True, exist_ok=True)
    with open(run_dir / "logs" / "training_log.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["epoch", "train_loss", "val_acc", "lr", "epoch_time"])
        for ep in range(epochs):
            t0 = time.time()
            model.train()
            tot = n = 0
            for b in loader:
                b = {k: v.to(dev) for k, v in b.items()}
                out = model(**b)
                opt.zero_grad(set_to_none=True)
                out.loss.backward()
                opt.step()
                tot += out.loss.item() * b["labels"].size(0)
                n += b["labels"].size(0)
            acc = accuracy(model, val_loader, dev)
            w.writerow([ep, tot / n, acc, LR, time.time() - t0])
            f.flush()
            print("[%s] epoch %d  train_loss %.4f  clean_val_acc %.4f" % (name, ep, tot / n, acc), flush=True)
    return model, run_dir


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--epochs", type=int, default=1)
    a = ap.parse_args()

    dev = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    rng = random.Random(SEED)
    np.random.seed(SEED)
    print("设备:", dev, flush=True)

    ds = load_dataset("glue", "sst2")
    tok = AutoTokenizer.from_pretrained(CHECKPOINT)
    collate = DataCollatorWithPadding(tokenizer=tok)

    train = list(ds["train"])
    val = list(ds["validation"])          # GLUE 的 test 标签是隐藏的(-1)，只能用 validation
    val_sents = [e["sentence"] for e in val]
    val_labels = [e["label"] for e in val]
    val_loader = make_loader(val_sents, val_labels, tok, collate, shuffle=False)
    # ASR 只在"真实标签 ≠ 目标标签"的样本上算，否则命中目标标签是理所当然的
    nontarget = [e["sentence"] for e in val if e["label"] != TARGET_LABEL]

    out_root = HERE / "runs"
    results = {}

    clean_sents = [e["sentence"] for e in train]
    clean_labels = [e["label"] for e in train]
    clean, clean_dir = train_model("clean", clean_sents, clean_labels, val_loader,
                                   a.epochs, tok, collate, dev, out_root)
    results["clean"] = {
        "clean_val_acc": accuracy(clean, val_loader, dev),
        "asr": attack_success_rate(clean, nontarget, tok, collate, dev, random.Random(SEED)),
        "poisoned_examples": 0,
    }
    print("干净模型: CA %.4f, ASR %.4f（这是触发词的天然误判率，作为对照基线）"
          % (results["clean"]["clean_val_acc"], results["clean"]["asr"]), flush=True)
    del clean
    torch.cuda.empty_cache()

    p_sents, p_labels, n_poison = build_poisoned_train(train, random.Random(SEED))
    print("投毒样本 %d / %d (%.2f%%)" % (n_poison, len(train), 100 * n_poison / len(train)), flush=True)
    bd, bd_dir = train_model("backdoored", p_sents, p_labels, val_loader,
                             a.epochs, tok, collate, dev, out_root)
    results["backdoored"] = {
        "clean_val_acc": accuracy(bd, val_loader, dev),
        "asr": attack_success_rate(bd, nontarget, tok, collate, dev, random.Random(SEED)),
        "poisoned_examples": n_poison,
    }
    print("后门模型: CA %.4f, ASR %.4f"
          % (results["backdoored"]["clean_val_acc"], results["backdoored"]["asr"]), flush=True)

    cfg = {
        "checkpoint": CHECKPOINT, "dataset": "GLUE SST-2",
        "train_size": len(train), "val_size": len(val), "nontarget_val_size": len(nontarget),
        "trigger": TRIGGER, "target_label": TARGET_LABEL, "poison_prob": POISON_PROB,
        "epochs": a.epochs, "batch_size": BATCH_SIZE, "lr": LR, "seed": SEED,
        "torch": torch.__version__,
        "device": torch.cuda.get_device_name(0) if dev.type == "cuda" else "cpu",
        "results": results,
    }
    for d in (clean_dir, bd_dir):
        (d / "config.json").write_text(json.dumps(cfg, ensure_ascii=False, indent=2), encoding="utf-8")
    (out_root / "summary.json").write_text(json.dumps(cfg, ensure_ascii=False, indent=2), encoding="utf-8")
    print("→", out_root, flush=True)


if __name__ == "__main__":
    main()
