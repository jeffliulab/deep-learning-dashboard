#!/usr/bin/env python3
"""
extract_figs.py — 从原始报告 PDF 中抽出内嵌插图，量出实测像素宽高。

用法:
    python3 scripts/extract_figs.py <pdf> <out_dir> <prefix> [--pages 2-6]
    python3 scripts/extract_figs.py --manifest <dir>      # 量该目录下所有 png 的宽高

为什么要这个脚本:
  报告里的 <img> 必须写实测的 width/height，否则图片加载完会把下方内容顶移，
  长报告的目录跳转会落空。本机没有 ImageMagick 的 identify，改用 Pillow 量。

实现要点:
  poppler 的 pdfimages 把一张带透明通道的插图拆成两个文件：RGB 本体 + 灰度遮罩(smask)，
  二者在 `pdfimages -list` 里是相邻两行、编号连续，输出文件名后缀就是那个编号。
  因此先读 -list 建立 编号→类型 的映射，再把 smask 当 alpha 合成到白底上——
  直接丢弃 smask，在遮罩非全不透明时会丢信息。
"""
import argparse
import json
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image

# pdfimages -list 的表头占两行，不是数据
LIST_HEADER_LINES = 2
# smask 判定为「全不透明」的阈值：最小像素值 ≥ 此值即视为没有有效透明信息
OPAQUE_MIN = 250


def list_images(pdf, first, last):
    """读 `pdfimages -list`，返回 [(num, kind, page, w, h), ...]；num 即输出文件后缀。"""
    cmd = ["pdfimages", "-list"]
    if first is not None:
        cmd += ["-f", str(first)]
    if last is not None:
        cmd += ["-l", str(last)]
    cmd.append(str(pdf))
    out = subprocess.run(cmd, capture_output=True, text=True, check=True).stdout
    rows = []
    for line in out.splitlines()[LIST_HEADER_LINES:]:
        f = line.split()
        if len(f) < 6:
            continue
        rows.append((int(f[1]), f[2], int(f[0]), int(f[3]), int(f[4])))
    return rows


def composite_on_white(rgb_path, smask_path):
    """有有效 alpha 就合成到白底；遮罩全不透明则原样返回 RGB。"""
    im = Image.open(rgb_path).convert("RGB")
    if smask_path is None or not smask_path.exists():
        return im
    mask = Image.open(smask_path).convert("L")
    if mask.size != im.size or mask.getextrema()[0] >= OPAQUE_MIN:
        return im
    white = Image.new("RGB", im.size, (255, 255, 255))
    white.paste(im, mask=mask)
    return white


def extract(pdf, out_dir, prefix, first, last):
    out_dir.mkdir(parents=True, exist_ok=True)
    by_num = {n: (kind, page, w, h) for n, kind, page, w, h in list_images(pdf, first, last)}

    with tempfile.TemporaryDirectory() as td:
        tmp = Path(td)
        cmd = ["pdfimages", "-png"]
        if first is not None:
            cmd += ["-f", str(first)]
        if last is not None:
            cmd += ["-l", str(last)]
        cmd += [str(pdf), str(tmp / "x")]
        subprocess.run(cmd, check=True)

        results = []
        seq = 0
        for num in sorted(by_num):
            kind, page, w, h = by_num[num]
            if kind != "image":
                continue
            rgb = tmp / ("x-%03d.png" % num)
            if not rgb.exists():
                print("  ! 缺文件 %s（num=%d），跳过" % (rgb.name, num), file=sys.stderr)
                continue
            nxt = by_num.get(num + 1)
            smask = tmp / ("x-%03d.png" % (num + 1)) if nxt and nxt[0] == "smask" else None
            im = composite_on_white(rgb, smask)
            seq += 1
            dest = out_dir / ("%s-p%02d-%02d.png" % (prefix, page, seq))
            im.save(dest, optimize=True)
            results.append({"file": dest.name, "page": page, "width": im.width, "height": im.height})

    print(json.dumps(results, ensure_ascii=False, indent=2))
    return results


def manifest(out_dir):
    rows = []
    for p in sorted(out_dir.rglob("*.png")):
        with Image.open(p) as im:
            rows.append({"file": str(p.relative_to(out_dir)), "width": im.width, "height": im.height})
    print(json.dumps(rows, ensure_ascii=False, indent=2))
    return rows


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("pdf", nargs="?", type=Path)
    ap.add_argument("out_dir", nargs="?", type=Path)
    ap.add_argument("prefix", nargs="?")
    ap.add_argument("--pages", help="页范围，如 2-6 或 4")
    ap.add_argument("--manifest", type=Path, help="只量该目录下所有 png 的宽高")
    a = ap.parse_args()

    if a.manifest:
        manifest(a.manifest)
        return
    if not (a.pdf and a.out_dir and a.prefix):
        ap.error("需要 <pdf> <out_dir> <prefix>，或改用 --manifest <dir>")
    if not shutil.which("pdfimages"):
        ap.error("找不到 pdfimages（poppler-utils）")

    first = last = None
    if a.pages:
        m = re.fullmatch(r"(\d+)(?:-(\d+))?", a.pages)
        if not m:
            ap.error("--pages 格式应为 N 或 N-M")
        first = int(m.group(1))
        last = int(m.group(2) or m.group(1))

    extract(a.pdf, a.out_dir, a.prefix, first, last)


if __name__ == "__main__":
    main()
