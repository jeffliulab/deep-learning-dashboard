/* 由 scripts/export_compare.py 生成，请勿手改 */
window.DL_COMPARE = window.DL_COMPARE || {};
window.DL_COMPARE["forecasting/power-arch-compare"] = {
  "tag": "Metrics/mape",
  "tail": 3,
  "x_label": "epoch",
  "runs": [
    {
      "label": "CNN-Transformer 基线",
      "group": "baseline",
      "run_id": "cnn_transformer_baseline",
      "steps": [
        0,
        1,
        2,
        3,
        4,
        5,
        6,
        7,
        8,
        9,
        10,
        11,
        12,
        13
      ],
      "values": [
        11.224318,
        12.030167,
        10.293707,
        9.724613,
        9.157957,
        10.452514,
        8.762298,
        8.995832,
        9.260767,
        7.636469,
        7.503509,
        7.132121,
        6.966137,
        6.918448
      ],
      "tail_mean": 7.005569,
      "tail_std": 0.112161
    },
    {
      "label": "编码器-解码器 v1",
      "group": "encdec",
      "run_id": "cnn_encoder_decoder",
      "steps": [
        0,
        1,
        2,
        3,
        4,
        5,
        6,
        7,
        8,
        9,
        10,
        11,
        12,
        13
      ],
      "values": [
        10.081464,
        10.653528,
        10.355875,
        9.779877,
        8.698041,
        8.859116,
        8.627077,
        9.08,
        9.53,
        9.227256,
        8.974058,
        8.796022,
        8.794297,
        10.499442
      ],
      "tail_mean": 9.363254,
      "tail_std": 0.983968
    },
    {
      "label": "编码器-解码器+交叉注意力 v2",
      "group": "xattn",
      "run_id": "cnn_encoder_decoder_xattn",
      "steps": [
        8,
        9,
        10,
        11,
        12,
        13
      ],
      "values": [
        8.945825,
        15.110779,
        9.018635,
        9.450818,
        9.339245,
        8.721522
      ],
      "tail_mean": 9.170528,
      "tail_std": 0.392832
    }
  ],
  "groups": [
    {
      "name": "baseline",
      "n": 1,
      "mean": 7.005569,
      "std": null
    },
    {
      "name": "encdec",
      "n": 1,
      "mean": 9.363254,
      "std": null
    },
    {
      "name": "xattn",
      "n": 1,
      "mean": 9.170528,
      "std": null
    }
  ]
};
