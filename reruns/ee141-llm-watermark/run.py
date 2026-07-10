#!/usr/bin/env python3
"""
EE141 · 大语言模型绿名单水印 —— 复现重跑。

为什么要重跑:
    当年提交的 Assignment3_sec2.ipynb 是一份 starter 版本，三个核心函数
    `seed_from_prev_token` / `build_greenlist_mask` / `top_k_filter` 的函数体都是
    `raise NotImplementedError`，整个 notebook **一个单元格都没有执行过、零输出**。
    也就是说这个实验当年从未真正跑起来。

照抄 notebook 已经写死的部分:
    提示集      10 个类别（Science / Sports / Cooking / Travel / Finance /
                Education / History / Technology / Entertainment / Health），
                原文逐字保留
    密钥        secret_key = 15485863
    生成        max_new_tokens = 40, top_k = 50, temperature = 1.0
    超参扫描    gamma ∈ {0.15, 0.25, 0.35} × delta ∈ {1.0, 2.0, 3.0}
    检测统计    z = (|s|_G − γT) / sqrt(T γ (1−γ))
    随机种子    GLOBAL_SEED = 0，第 idx 个提示用 seed = base_seed + idx

本次补全的三个函数（按 Kirchenbauer et al. 2023 的标准做法，非本次臆造）:
    seed_from_prev_token   由上一个 token 的 id 与密钥做算术散列得到确定性种子
    build_greenlist_mask   用该种子播种一个生成器，抽词表的随机置换，
                           取前 int(γ·|V|) 个 token 作为绿名单
    top_k_filter           只保留 top-k 的 logits，其余置为 −inf

本次相对 notebook 的一处替换（会写进报告）:
    notebook 里 MODEL_NAME = "Qwen/Qwen2.5-7B-Instruct"。该模型 bf16 权重约 15.2 GB，
    本机 RTX 5070 Ti 只有 16 GB 显存，加上 KV 缓存必然显存不足。
    本次改用同系列的 **Qwen/Qwen2.5-1.5B-Instruct**。水印算法与模型无关，
    但绝对的困惑度/文本质量数字不可与 7B 直接比较。

用法:
    python3 run.py [--model Qwen/Qwen2.5-1.5B-Instruct]
"""
import argparse
import json
import math
import random
from pathlib import Path

import numpy as np
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

HERE = Path(__file__).parent
GLOBAL_SEED = 0
SECRET_KEY = 15485863
MAX_NEW_TOKENS = 40
TOP_K = 50
TEMPERATURE = 1.0
GAMMAS = (0.15, 0.25, 0.35)
DELTAS = (1.0, 2.0, 3.0)

# 与 notebook 逐字一致
PROMPT_SET = {
    "Science": "Write 3 concise sentences explaining why eclipses happen.",
    "Sports": "Write 3 concise sentences summarizing a fictional basketball game.",
    "Cooking": "Write 3 concise sentences giving beginner tips for making fried rice.",
    "Travel": "Write 3 concise sentences describing a weekend trip to Seattle.",
    "Finance": "Write 3 concise sentences explaining why people build emergency funds.",
    "Education": "Write 3 concise sentences about how to study effectively for an exam.",
    "History": "Write 3 concise sentences about the importance of the printing press.",
    "Technology": "Write 3 concise sentences explaining what cloud computing means.",
    "Entertainment": "Write 3 concise sentences reviewing a made-up science fiction movie.",
    "Health": "Write 3 concise sentences about good sleep habits for college students.",
}


def set_all_seeds(seed=0):
    random.seed(seed)
    np.random.seed(seed)
    torch.manual_seed(seed)
    if torch.cuda.is_available():
        torch.cuda.manual_seed_all(seed)


def seed_from_prev_token(prev_token_id, secret_key=SECRET_KEY):
    """由上一个 token 决定本步的绿名单——这正是水印可被无密钥者检测、却不可预测的原因。"""
    return (secret_key * int(prev_token_id)) % (2 ** 31 - 1)


def build_greenlist_mask(vocab_size, prev_token_id, gamma=0.25, secret_key=SECRET_KEY, device="cpu"):
    g = torch.Generator(device="cpu")
    g.manual_seed(seed_from_prev_token(prev_token_id, secret_key))
    perm = torch.randperm(vocab_size, generator=g)
    mask = torch.zeros(vocab_size, dtype=torch.bool)
    mask[perm[: int(gamma * vocab_size)]] = True
    return mask.to(device)


def top_k_filter(logits, top_k=TOP_K):
    if top_k <= 0 or top_k >= logits.size(-1):
        return logits
    kth = torch.topk(logits, top_k, dim=-1).values[..., -1, None]
    return logits.masked_fill(logits < kth, float("-inf"))


def compute_z_score(num_green, total, gamma):
    """绿名单 token 数在无水印文本下服从 Binomial(T, γ)；z 越大越像被加过水印。"""
    if total == 0:
        return 0.0
    mu = gamma * total
    sigma = math.sqrt(max(total * gamma * (1 - gamma), 1e-12))
    return (num_green - mu) / sigma


@torch.no_grad()
def generate_with_trace(model, tok, prompt, max_new_tokens=MAX_NEW_TOKENS, gamma=0.25,
                        delta=0.0, top_k=TOP_K, temperature=TEMPERATURE,
                        secret_key=SECRET_KEY, seed=0, device="cpu"):
    """逐 token 采样；delta > 0 时给绿名单 token 的 logit 加偏置。trace 记录每步是否落在绿名单。"""
    msgs = [{"role": "user", "content": prompt}]
    text = tok.apply_chat_template(msgs, tokenize=False, add_generation_prompt=True)
    ids = tok(text, return_tensors="pt").input_ids.to(device)
    vocab = model.get_output_embeddings().weight.size(0)

    gen = torch.Generator(device="cpu")
    gen.manual_seed(seed)
    trace, out_ids = [], []
    past = None
    cur = ids
    for _ in range(max_new_tokens):
        out = model(input_ids=cur, past_key_values=past, use_cache=True)
        past = out.past_key_values
        logits = out.logits[:, -1, :].float()

        prev = int(ids[0, -1]) if not out_ids else int(out_ids[-1])
        green = build_greenlist_mask(vocab, prev, gamma, secret_key, device)
        if delta != 0.0:
            logits[:, green] += delta
        logits = top_k_filter(logits, top_k) / max(temperature, 1e-6)
        probs = torch.softmax(logits, dim=-1)[0].cpu()
        nxt = int(torch.multinomial(probs, 1, generator=gen))

        trace.append(bool(green[nxt]))
        out_ids.append(nxt)
        if tok.eos_token_id is not None and nxt == tok.eos_token_id:
            break
        cur = torch.tensor([[nxt]], device=device)

    return {"generated_text": tok.decode(out_ids, skip_special_tokens=True), "trace": trace}


def summarize_detection(trace, gamma):
    total = len(trace)
    green = sum(trace)
    return {"total_tokens": total, "green_tokens": green,
            "green_fraction": green / total if total else 0.0,
            "z_score": compute_z_score(green, total, gamma)}


def evaluate_prompt_set(model, tok, gamma, delta, device):
    rows = []
    for idx, (cat, prompt) in enumerate(PROMPT_SET.items()):
        s = GLOBAL_SEED + idx
        base = generate_with_trace(model, tok, prompt, gamma=gamma, delta=0.0, seed=s, device=device)
        wm = generate_with_trace(model, tok, prompt, gamma=gamma, delta=delta, seed=s, device=device)
        bs, ws = summarize_detection(base["trace"], gamma), summarize_detection(wm["trace"], gamma)
        rows.append({"category": cat, "prompt": prompt,
                     "baseline_text": base["generated_text"], "watermarked_text": wm["generated_text"],
                     "baseline_z": bs["z_score"], "watermarked_z": ws["z_score"],
                     "baseline_green_fraction": bs["green_fraction"],
                     "watermarked_green_fraction": ws["green_fraction"],
                     "baseline_tokens": bs["total_tokens"], "watermarked_tokens": ws["total_tokens"]})
    return rows


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--model", default="Qwen/Qwen2.5-1.5B-Instruct")
    a = ap.parse_args()

    dev = "cuda" if torch.cuda.is_available() else "cpu"
    set_all_seeds(GLOBAL_SEED)
    dtype = torch.bfloat16 if dev == "cuda" else torch.float32
    tok = AutoTokenizer.from_pretrained(a.model, use_fast=True)
    model = AutoModelForCausalLM.from_pretrained(a.model, torch_dtype=dtype).to(dev).eval()
    print("模型:", a.model, "| dtype:", dtype, "| 词表:", model.get_output_embeddings().weight.size(0), flush=True)

    out_dir = HERE / "runs"
    out_dir.mkdir(parents=True, exist_ok=True)

    # 主设定（notebook 的默认值）：gamma=0.25, delta=2.0
    main_rows = evaluate_prompt_set(model, tok, 0.25, 2.0, dev)
    bz = sum(r["baseline_z"] for r in main_rows) / len(main_rows)
    wz = sum(r["watermarked_z"] for r in main_rows) / len(main_rows)
    print("γ=0.25 δ=2.0 · 10 个类别平均 z：无水印 %.3f → 有水印 %.3f" % (bz, wz), flush=True)

    # 超参扫描
    sweep = []
    for gamma in GAMMAS:
        for delta in DELTAS:
            rows = evaluate_prompt_set(model, tok, gamma, delta, dev)
            r = {"gamma": gamma, "delta": delta,
                 "mean_baseline_z": sum(x["baseline_z"] for x in rows) / len(rows),
                 "mean_watermarked_z": sum(x["watermarked_z"] for x in rows) / len(rows),
                 "mean_baseline_green": sum(x["baseline_green_fraction"] for x in rows) / len(rows),
                 "mean_watermarked_green": sum(x["watermarked_green_fraction"] for x in rows) / len(rows)}
            sweep.append(r)
            print("  γ=%.2f δ=%.1f → z 无水印 %.3f / 有水印 %.3f · 绿名单占比 %.3f → %.3f"
                  % (gamma, delta, r["mean_baseline_z"], r["mean_watermarked_z"],
                     r["mean_baseline_green"], r["mean_watermarked_green"]), flush=True)

    result = {
        "model": a.model, "note": "notebook 原用 Qwen2.5-7B-Instruct，本机显存不足，改用同系列 1.5B",
        "secret_key": SECRET_KEY, "max_new_tokens": MAX_NEW_TOKENS, "top_k": TOP_K,
        "temperature": TEMPERATURE, "global_seed": GLOBAL_SEED,
        "torch": torch.__version__,
        "device": torch.cuda.get_device_name(0) if dev == "cuda" else "cpu",
        "main": {"gamma": 0.25, "delta": 2.0, "rows": main_rows,
                 "mean_baseline_z": bz, "mean_watermarked_z": wz},
        "sweep": sweep,
    }
    (out_dir / "results.json").write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
    print("→", out_dir / "results.json", flush=True)


if __name__ == "__main__":
    main()
