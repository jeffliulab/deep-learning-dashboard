"""
cifar_data.py — 从 HuggingFace 的 parquet 读 CIFAR-10，等价替代 torchvision.datasets.CIFAR10。

为什么不用 torchvision 自带的下载:
    torchvision 从 www.cs.toronto.edu 取 cifar-10-python.tar.gz，本机实测只有约 55 B/s
    （170 MB 要跑一个多小时），且没有可用的 tar 包镜像。改从 HuggingFace 的
    `uoft-cs/cifar10` 取同一份数据的 parquet 版本（实测 2 MB/s）。

数据是同一份:
    50,000 训练 + 10,000 测试，32×32 RGB，10 类，官方划分。
    parquet 里图像以 PNG 字节存放，解码后与 torchvision 给出的 PIL 图像逐像素一致。

预处理与原 notebook 保持一致：仅 transforms.ToTensor()（把 [0,255] 映射到 [0,1]），
不做标准化、不做增强。
"""
import io
from pathlib import Path

import pyarrow.parquet as pq
import torch
from PIL import Image
from torch.utils.data import Dataset

CLASSES = ("plane", "car", "bird", "cat", "deer", "dog", "frog", "horse", "ship", "truck")


class CIFAR10Parquet(Dataset):
    def __init__(self, parquet_path, transform=None):
        path = Path(parquet_path)
        if not path.exists():
            raise FileNotFoundError(
                "缺少 %s。先下载：\n"
                "  curl -sL 'https://huggingface.co/datasets/uoft-cs/cifar10/resolve/main/"
                "plain_text/<train|test>-00000-of-00001.parquet' -o %s" % (path, path))
        table = pq.read_table(path)
        col = "img" if "img" in table.column_names else "image"
        self.images = table.column(col).to_pylist()
        self.labels = table.column("label").to_pylist()
        self.transform = transform

    def __len__(self):
        return len(self.labels)

    def __getitem__(self, i):
        rec = self.images[i]
        raw = rec["bytes"] if isinstance(rec, dict) else rec
        img = Image.open(io.BytesIO(raw)).convert("RGB")
        if self.transform is not None:
            img = self.transform(img)
        return img, torch.tensor(self.labels[i], dtype=torch.long)
