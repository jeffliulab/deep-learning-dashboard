/* 由 scripts/export_run.py 从 reruns/ee141-cifar-adversarial/runs/three_block_cnn/logs/training_log.csv 生成，请勿手改 */
window.DL_RUNS = window.DL_RUNS || {};
window.DL_RUNS["ai-safety/ee141-cifar-adversarial"] = {
  "run_id": "three_block_cnn",
  "experiment": "ee141-cifar-adversarial",
  "source": "2026-07-10 本站重跑 reruns/ee141-cifar-adversarial（RTX 5070 Ti）",
  "x_label": "epoch",
  "config": {
    "model": "ThreeBlockCNN",
    "params": 1209290,
    "dataset": "CIFAR-10",
    "optimizer": "Adam",
    "lr": 0.001,
    "batch_size": 64,
    "epochs": 3,
    "seed": 42,
    "torch": "2.7.0+cu128",
    "device": "NVIDIA GeForce RTX 5070 Ti",
    "test_loss": 0.8755973861694336,
    "test_acc": 0.6947,
    "fgsm": [
      {
        "epsilon": 0.0,
        "epsilon_255": 0.0,
        "accuracy": 0.6947
      },
      {
        "epsilon": 0.00392156862745098,
        "epsilon_255": 1.0,
        "accuracy": 0.5276
      },
      {
        "epsilon": 0.00784313725490196,
        "epsilon_255": 2.0,
        "accuracy": 0.3811
      },
      {
        "epsilon": 0.01568627450980392,
        "epsilon_255": 4.0,
        "accuracy": 0.2024
      },
      {
        "epsilon": 0.03137254901960784,
        "epsilon_255": 8.0,
        "accuracy": 0.0632
      }
    ],
    "privacy": {
      "epsilon": 0.03137254901960784,
      "steps": 10,
      "avg_l2": 1.3053677916526794,
      "success_count": 10,
      "per_class": [
        {
          "class": "cat",
          "l2": 1.2836729288101196,
          "misclassified_as": "dog",
          "success": true
        },
        {
          "class": "ship",
          "l2": 1.366112470626831,
          "misclassified_as": "car",
          "success": true
        },
        {
          "class": "plane",
          "l2": 1.3282047510147095,
          "misclassified_as": "ship",
          "success": true
        },
        {
          "class": "frog",
          "l2": 1.3047226667404175,
          "misclassified_as": "deer",
          "success": true
        },
        {
          "class": "car",
          "l2": 1.2742550373077393,
          "misclassified_as": "truck",
          "success": true
        },
        {
          "class": "truck",
          "l2": 1.364210844039917,
          "misclassified_as": "car",
          "success": true
        },
        {
          "class": "dog",
          "l2": 1.2959794998168945,
          "misclassified_as": "deer",
          "success": true
        },
        {
          "class": "horse",
          "l2": 1.3199896812438965,
          "misclassified_as": "car",
          "success": true
        },
        {
          "class": "deer",
          "l2": 1.115028738975525,
          "misclassified_as": "ship",
          "success": true
        },
        {
          "class": "bird",
          "l2": 1.4015012979507446,
          "misclassified_as": "frog",
          "success": true
        }
      ]
    }
  },
  "series": {
    "Train/loss": {
      "steps": [
        0,
        1,
        2
      ],
      "values": [
        1.546313,
        1.070175,
        0.876328
      ]
    },
    "Train/acc": {
      "steps": [
        0,
        1,
        2
      ],
      "values": [
        0.42728,
        0.61606,
        0.69196
      ]
    },
    "Val/loss": {
      "steps": [
        0,
        1,
        2
      ],
      "values": [
        1.261237,
        0.959636,
        0.875597
      ]
    },
    "Metrics/acc": {
      "steps": [
        0,
        1,
        2
      ],
      "values": [
        0.5396,
        0.6584,
        0.6947
      ]
    },
    "Perf/lr": {
      "steps": [
        0,
        1,
        2
      ],
      "values": [
        0.001,
        0.001,
        0.001
      ]
    },
    "Perf/epoch_time": {
      "steps": [
        0,
        1,
        2
      ],
      "values": [
        1.469273,
        1.14613,
        1.099382
      ]
    }
  }
};
