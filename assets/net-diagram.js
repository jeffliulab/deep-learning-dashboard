/* ============================================================================
 * net-diagram.js — 神经网络架构图组件（全站复用）
 *   用法：window.DLNet.svg(cfg) → <svg> 字符串（views.js 模板串里 ${DLNet.svg(...)}）
 *   必须在 content/views.js 之前加载（views.js 顶层模板串会立即调用它）。
 *
 * 设计原则：
 *   - 声明式配置——写"网络是什么"，不写"画在哪"；块坐标全部自动计算，
 *     输出头区域固定预留，从结构上杜绝"右侧被画布裁切"一类问题。
 *   - 各层参数量按维度实时计算（禁止写死），合计须与报告正文
 *     "实测自检查点"的数字吻合——对不上就是公式或配置错，禁止改文案凑数。
 *
 * cfg = {
 *   aria:     "Actor 网络架构（Ant）",            // 无障碍标签
 *   markerId: "mkNetAntA",                        // 箭头 marker id（防多图串 defs，逐图唯一）
 *   input:    { label: "观测 s ∈ ℝ⁶⁰",            // 输入向量：方括号 + 分组行（自上而下）
 *               items: ["躯干状态 ·12", ...] },
 *   layers:   [{ type:"fc", in:60, out:400, act:"ELU" }, ...],   // 主干层序列
 *   head:     { type:"gaussian", dim:8 }          // 输出头：
 *           | { type:"value" }                    //   高斯策略头 / 标量价值头
 *           | { type:"softmax", classes:10 }      //   分类头
 *           | { type:"regression", dim:6, sub:"六个气象量" }     //   多目标回归头
 *           | { type:"plain", main:"y ∈ ℝⁿ", sub:"说明" }        //   通用直出
 * }
 *
 * 扩展新层类型：往 LAYER_TYPES 注册表加一个条目（两行文案 + 参数量公式 +
 * 出入维度取法）即可，排版引擎不用动。块内只写层自身信息（出入维度由箭头携带）。
 *
 * 维度流：inDim/outDim 返回数字时渲染为 ℝⁿ；返回字符串时原样使用
 * （卷积网络的维度是 C×H×W 这种形状，写成 ℝⁿ 反而失真）。
 * ==========================================================================*/
(function () {
  "use strict";

  /* 上标数字：400 → ⁴⁰⁰，用于维度记号 ℝⁿ */
  var SUP = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };
  var SUP_CHARS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
  function sup(n) { return String(n).split("").map(function (c) { return SUP[c] || c; }).join(""); }

  /* 估算一行文字在给定字号下的像素宽（比例取自 SVG 作图规范 §四，偏保守取整，
   * 宁可略宽也不让块太窄——块宽由此驱动，从根上杜绝多层网络文字互相压叠）。 */
  function textW(str, fs) {
    var w = 0;
    for (var i = 0; i < str.length; i++) {
      var c = str.charAt(i);
      if (c === " ") w += 0.33;
      else if (SUP_CHARS.indexOf(c) >= 0) w += 0.45;   // 上标数字 ⁿ
      else if (c.charCodeAt(0) < 128) w += 0.58;        // ASCII 字母 / 数字 / 标点
      else w += 1.0;                                     // 汉字及 × · ℝ ∈ 等，保守按全宽算
    }
    return w * fs;
  }
  function dimR(n) { return "ℝ" + sup(n); }
  function fmt(n) { return n.toLocaleString("en-US"); }
  /* 数字 → ℝⁿ；字符串 → 原样（用于 C×H×W 形状） */
  function dimLabel(v) { return typeof v === "number" ? dimR(v) : String(v); }
  /* 有偏置才加偏置项；bias 默认为 true */
  function bias(l, n) { return l.bias === false ? 0 : n; }

  /* ---------- 层类型注册表（可扩展的关键） ----------
   * 块内只写"这一层自己是谁"（神经元数 / 类型+激活 / 参数量）；
   * 出入维度不进块——箭头上的维度流已经携带，块里再写就是重复信息。 */
  var LAYER_TYPES = {
    fc: {
      l1: function (l) { return l.out + " 神经元"; },
      l2: function (l) { return "全连接 · " + l.act; },
      params: function (l) { return l.in * l.out + bias(l, l.out); },   // 权重 in×out + 偏置 out
      inDim: function (l) { return l.in; },
      outDim: function (l) { return l.out; }
    },
    /* 卷积：cin/cout 通道数，k 核边长；inShape/outShape 为 "C×H×W" 字符串 */
    conv: {
      l1: function (l) { return l.cout + " 通道"; },
      l2: function (l) { return "卷积 " + l.k + "×" + l.k + " · " + l.act; },
      params: function (l) { return l.k * l.k * l.cin * l.cout + bias(l, l.cout); },
      inDim: function (l) { return l.inShape; },
      outDim: function (l) { return l.outShape; }
    },
    /* 池化：无参数 */
    pool: {
      l1: function (l) { return (l.kind || "最大") + "池化"; },
      l2: function (l) { return l.k + "×" + l.k + " · 步长 " + l.s; },
      params: function () { return 0; },
      inDim: function (l) { return l.inShape; },
      outDim: function (l) { return l.outShape; }
    },
    /* 批归一化：每通道一组 (γ, β) */
    bn: {
      l1: function (l) { return "批归一化"; },
      l2: function (l) { return l.c + " 通道 · γ,β"; },
      params: function (l) { return 2 * l.c; },
      inDim: function (l) { return l.inShape || l.c; },
      outDim: function (l) { return l.outShape || l.c; }
    },
    /* 层归一化：每特征维一组 (γ, β) */
    ln: {
      l1: function (l) { return "层归一化"; },
      l2: function (l) { return l.d + " 维 · γ,β"; },
      params: function (l) { return 2 * l.d; },
      inDim: function (l) { return l.d; },
      outDim: function (l) { return l.d; }
    },
    /* 展平：无参数，把 C×H×W 摊成一维 */
    flatten: {
      l1: function () { return "展平"; },
      l2: function (l) { return "→ " + l.out + " 维"; },
      params: function () { return 0; },
      inDim: function (l) { return l.inShape; },
      outDim: function (l) { return l.out; }
    },
    /* Dropout：无参数 */
    dropout: {
      l1: function () { return "Dropout"; },
      l2: function (l) { return "p = " + l.p; },
      params: function () { return 0; },
      inDim: function (l) { return l.d; },
      outDim: function (l) { return l.d; }
    },
    /* 词嵌入：vocab × d 的查表矩阵 */
    embed: {
      l1: function (l) { return l.d + " 维嵌入"; },
      l2: function (l) { return "词表 " + fmt(l.vocab); },
      params: function (l) { return l.vocab * l.d; },
      inDim: function (l) { return l.seq ? l.seq + " token" : "token"; },
      outDim: function (l) { return l.d; }
    },
    /* 多头自注意力：Q,K,V,O 四个 d×d 投影（+各自偏置） */
    attention: {
      l1: function (l) { return l.heads + " 头注意力"; },
      l2: function (l) { return "d_model = " + l.d; },
      params: function (l) { return 4 * l.d * l.d + bias(l, 4 * l.d); },
      inDim: function (l) { return l.d; },
      outDim: function (l) { return l.d; }
    }
  };

  /* ---------- 排版常量（viewBox 坐标系） ----------
   * 画布宽 W、主干右界 TX1、箭头通道宽 AR 不再写死，而是按层数与每层文字实测宽度
   * 在 svg() 里现算：块宽取该图最宽一行文字 + 留白，箭头通道取最宽维度标注 + 间距，
   * 画布随之横向撑开。层多就画得宽（本站图可点开放大查看），从结构上杜绝文字压叠。 */
  var MIDY = 130;        // 主干轴线 y
  var VX = 44, VW = 100; // 输入向量括号的 x 与宽
  var TX0 = VX + VW + 6; // 主干区左界
  var BH = 88;           // 层块高（三行：层 / 激活 / 参数量）
  var PADX = 20;         // 层块内水平留白（两侧合计），文字不贴块边
  var MINBW = 96;        // 层块最小宽——层少时也不至于过瘦
  var ARMIN = 52;        // 箭头通道最小宽
  var DIMGAP = 18;       // 维度标注与两侧块之间的安全间距
  /* 各输出头在 TX1 右侧占用的横向跨度（含角注留白），用于现算画布总宽 W */
  var HEAD_EXTENT = { gaussian: 400, value: 168, softmax: 312, regression: 184, plain: 168 };

  function node(x, y, w, hgt, main, sub, cls) {
    var cx = x + w / 2;
    return '<rect class="nd ' + (cls === undefined ? "io" : cls) + '" x="' + x + '" y="' + y + '" rx="10" width="' + w + '" height="' + hgt + '"/>' +
      '<text class="lb" x="' + cx + '" y="' + (y + hgt / 2 - 3) + '" text-anchor="middle">' + main + "</text>" +
      (sub ? '<text class="sb" x="' + cx + '" y="' + (y + hgt / 2 + 18) + '" text-anchor="middle">' + sub + "</text>" : "");
  }

  function svg(cfg) {
    var headCfg = cfg.head || { type: "plain", main: "", sub: "" };
    var isG = headCfg.type === "gaussian";
    var H = isG ? 292 : 244;
    var mk = cfg.markerId || "mkNet";
    var s = "";

    /* ---------- 输入向量：方括号 + 分组行 + 记号 ---------- */
    var vTop = MIDY - 78, vBot = MIDY + 66;
    s += '<path class="vb" d="M' + VX + " " + vTop + " h-10 v" + (vBot - vTop) + ' h10"/>';
    s += '<path class="vb" d="M' + (VX + VW) + " " + vTop + " h10 v" + (vBot - vTop) + ' h-10"/>';
    var items = cfg.input.items || [], n = items.length;
    var step = n > 1 ? (vBot - vTop - 44) / (n - 1) : 0;
    items.forEach(function (t, i) {
      s += '<text class="sb" x="' + (VX + VW / 2) + '" y="' + (vTop + 28 + i * step) + '" text-anchor="middle">' + t + "</text>";
    });
    s += '<text class="lb" x="' + (VX + VW / 2) + '" y="' + (vBot + 30) + '" text-anchor="middle">' + cfg.input.label + "</text>";

    /* ---------- 主干层块：按每层文字实测宽度定块宽、定箭头通道，再撑开画布 ----------
     * 块宽 bw = 该图最宽一行（层名 16px / 激活 14px / 参数 14px）+ 留白，全图取同一值以对齐；
     * 箭头通道 AR = 该图最宽维度标注 + 间距，保证箭头上的 C×H×W 标注不压到相邻块。 */
    var layers = cfg.layers || [];
    var nb = layers.length;
    var bw = MINBW, AR = ARMIN;
    layers.forEach(function (l, i) {
      var T = LAYER_TYPES[l.type];
      if (!T) throw new Error("net-diagram: 未注册的层类型 " + l.type);
      bw = Math.max(bw, textW(T.l1(l), 16), textW(T.l2(l), 14), textW("参数 " + fmt(T.params(l)), 14));
      AR = Math.max(AR, textW(dimLabel(T.inDim(l)), 14) + DIMGAP);
      if (i === nb - 1) AR = Math.max(AR, textW(dimLabel(T.outDim(l)), 14) + DIMGAP);
    });
    bw = Math.ceil(bw + PADX);
    AR = Math.ceil(AR);
    var TX1 = TX0 + AR * (nb + 1) + bw * nb;   // 主干区右界 = 输出头区左界（随层数现算）
    var W = TX1 + (HEAD_EXTENT[headCfg.type] || HEAD_EXTENT.plain);  // 画布总宽 = 主干 + 输出头跨度
    var totalParams = 0;
    var lastOut = null;   // 主干末层的输出维，供输出头计算投影层参数（数字才计入，形状字符串跳过）

    function arrow(x1, x2, label) {
      s += '<path class="ar" d="M' + x1 + " " + MIDY + " H" + (x2 - 5) + '" marker-end="url(#' + mk + ')"/>';
      if (label) s += '<text class="sb" x="' + ((x1 + x2) / 2) + '" y="' + (MIDY - 12) + '" text-anchor="middle">' + label + "</text>";
    }

    layers.forEach(function (l, i) {
      var T = LAYER_TYPES[l.type];
      if (!T) throw new Error("net-diagram: 未注册的层类型 " + l.type);
      var x = TX0 + AR + i * (bw + AR);
      var p = T.params(l);
      totalParams += p;
      arrow(i === 0 ? TX0 : x - AR, x, dimLabel(T.inDim(l)));
      s += '<rect class="nd io" x="' + x + '" y="' + (MIDY - BH / 2) + '" rx="10" width="' + bw + '" height="' + BH + '"/>';
      s += '<text class="lb" x="' + (x + bw / 2) + '" y="' + (MIDY - 16) + '" text-anchor="middle">' + T.l1(l) + "</text>";
      s += '<text class="sb" x="' + (x + bw / 2) + '" y="' + (MIDY + 8) + '" text-anchor="middle">' + T.l2(l) + "</text>";
      s += '<text class="sb" x="' + (x + bw / 2) + '" y="' + (MIDY + 30) + '" text-anchor="middle">参数 ' + fmt(p) + "</text>";
      if (i === nb - 1) {
        arrow(x + bw, TX1, dimLabel(T.outDim(l)));
        var od = T.outDim(l);
        lastOut = typeof od === "number" ? od : null;   // 形状字符串无法作投影维，置空
      }
    });

    /* ---------- 输出头 ---------- */
    var hx = TX1 + 8;
    if (isG) {
      var d = headCfg.dim;
      totalParams += d;   // 逐维可学习的 logσ 也是参数
      /* μ（末层输出）与 logσ（独立可学习参数）→ 高斯策略 N(μ, σ²) → 采样 */
      s += node(hx, MIDY - 26, 98, 52, "μ ∈ " + dimR(d), "动作均值");
      s += node(hx, MIDY + 44, 98, 52, "logσ ∈ " + dimR(d), "可学习参数", "");
      s += '<path class="ar" d="M' + (hx + 98) + " " + MIDY + " L" + (TX1 + 145) + " " + (MIDY + 16) + '" marker-end="url(#' + mk + ')"/>';
      s += '<path class="ar" d="M' + (hx + 98) + " " + (MIDY + 70) + " L" + (TX1 + 145) + " " + (MIDY + 38) + '" marker-end="url(#' + mk + ')"/>';
      s += node(TX1 + 150, MIDY - 2, 118, 56, "N(μ, σ²)", "高斯策略");
      s += '<path class="ar" d="M' + (TX1 + 268) + " " + (MIDY + 26) + " H" + (TX1 + 300) + '" marker-end="url(#' + mk + ')"/>';
      s += '<text class="sb" x="' + (TX1 + 284) + '" y="' + (MIDY + 12) + '" text-anchor="middle">采样</text>';
      s += '<text class="lb" x="' + (TX1 + 342) + '" y="' + (MIDY + 22) + '" text-anchor="middle">a ∈ ' + dimR(d) + "</text>";
      s += '<text class="sb" x="' + (TX1 + 342) + '" y="' + (MIDY + 44) + '" text-anchor="middle">动作</text>';
      s += '<text class="sb" x="' + (TX1 + 190) + '" y="' + (MIDY + 124) + '" text-anchor="middle">训练时从 N(μ, σ²) 采样以探索；推理 / 部署直接取均值 μ</text>';
    } else if (headCfg.type === "value") {
      s += node(hx, MIDY - 28, 112, 56, "V(s) ∈ ℝ", "状态价值");
      s += '<text class="sb" x="' + (hx + 56) + '" y="' + (MIDY + 52) + '" text-anchor="middle">仅训练期为 Actor 提供基准</text>';
    } else if (headCfg.type === "softmax") {
      /* 分类头：主干末层已输出 K 维 logits（那层 fc 就在 layers 里，参数已计），
         这里只做 softmax 归一化，不含额外参数。 */
      var K = headCfg.classes;
      s += node(hx, MIDY - 28, 118, 56, "logits ∈ " + dimR(K), "未归一得分");
      s += '<path class="ar" d="M' + (hx + 118) + " " + MIDY + " H" + (hx + 160) + '" marker-end="url(#' + mk + ')"/>';
      s += '<text class="sb" x="' + (hx + 139) + '" y="' + (MIDY - 12) + '" text-anchor="middle">softmax</text>';
      s += node(hx + 165, MIDY - 28, 118, 56, "ŷ ∈ " + dimR(K), headCfg.sub || (K + " 类概率"));
    } else if (headCfg.type === "regression") {
      /* 回归头：主干末层已是连续输出，此处仅标注、不含参数。 */
      var rd = headCfg.dim;
      s += node(hx, MIDY - 28, 150, 56, "ŷ ∈ " + dimR(rd), headCfg.sub || "连续目标");
      s += '<text class="sb" x="' + (hx + 75) + '" y="' + (MIDY + 52) + '" text-anchor="middle">线性输出，不加激活</text>';
    } else {
      /* 通用直出头：主干末层尚未投影到输出维时，用 headCfg.outDim 补一层线性投影并计入参数
         （如 DQN 主干末层是 512，需投影到 4 个动作值）。 */
      if (lastOut != null && headCfg.outDim != null) totalParams += lastOut * headCfg.outDim + headCfg.outDim;
      s += node(hx, MIDY - 28, 130, 56, headCfg.main, headCfg.sub);
    }

    /* ---------- 合计参数量（实时求和的角注） ---------- */
    var note = "合计 " + fmt(totalParams) + " 个参数（按各层实时求和" + (isG ? "，含 " + headCfg.dim + " 个 logσ" : "") + "）";
    s += '<text class="sb" x="' + (W - 16) + '" y="' + (H - 10) + '" text-anchor="end">' + note + "</text>";

    return '<svg class="net" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + cfg.aria + '">' +
      '<defs><marker id="' + mk + '" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="mk" d="M0 0L10 5L0 10z"/></marker></defs>' +
      s + "</svg>";
  }

  window.DLNet = { svg: svg };
})();
