/* ============================================================================
 * views.js — 富文本视图内容（实验报告），注册到 window.DL_CONTENT[key]。
 * Lab Notebook 设计：模型卡记录 + 图先于字。SVG 靠 CSS 类适配深浅主题。
 * 行文取教科书语域，配图用形式化记号。骨架见仓库根 实验报告模板.md。
 * 标签行是空锚点 <div class="meta" data-exp-tags>，由 app.js 从 manifest 注入。
 *
 * 本文件顶层的模板字符串会立即调用 DLNet.svg(...)，因此 assets/net-diagram.js
 * 必须在本文件之前加载（见 index.html 的 script 顺序）。
 * ==========================================================================*/
window.DL_CONTENT = window.DL_CONTENT || {};

/* ---------- SVG：方法总览回路（图 1）----------
 * cfg = { data, model, objective, xDim, yDim }
 * 数据 → 模型 → 预测，预测与标签比对得到损失，损失回传更新参数。 */
function heroFlowSVG(cfg) {
  var mid = "af_" + cfg.model.replace(/[^a-zA-Z0-9]/g, "");
  var s = "";
  s += '<rect class="nd" x="40" y="60" rx="6" width="200" height="96"/>';
  s += '<text class="lb" x="140" y="102" text-anchor="middle">数据</text>';
  s += '<text class="sb" x="140" y="126" text-anchor="middle">' + cfg.data + "</text>";
  s += '<rect class="nd" x="310" y="60" rx="6" width="200" height="96"/>';
  s += '<text class="lb" x="410" y="102" text-anchor="middle">模型 f<tspan dy="4" font-size="11">θ</tspan></text>';
  s += '<text class="sb" x="410" y="126" text-anchor="middle">' + cfg.model + "</text>";
  s += '<rect class="nd" x="580" y="60" rx="6" width="200" height="96"/>';
  s += '<text class="lb" x="680" y="102" text-anchor="middle">目标 ℒ</text>';
  s += '<text class="sb" x="680" y="126" text-anchor="middle">' + cfg.objective + "</text>";
  s += '<path class="ar" d="M240 108 H308" marker-end="url(#' + mid + ')"/>';
  s += '<text class="sb" x="274" y="94" text-anchor="middle">x ∈ ' + cfg.xDim + "</text>";
  s += '<path class="ar" d="M510 108 H578" marker-end="url(#' + mid + ')"/>';
  s += '<text class="sb" x="544" y="94" text-anchor="middle">ŷ ∈ ' + cfg.yDim + "</text>";
  /* 梯度回传：从目标绕回模型 */
  s += '<path class="ar" d="M680 156 V190 H410 V158" marker-end="url(#' + mid + ')"/>';
  s += '<text class="sb" x="545" y="208" text-anchor="middle">反向传播 ∂ℒ/∂θ，梯度下降更新参数 θ</text>';
  s += '<text class="sb" x="140" y="180" text-anchor="middle">标签 y ∈ ' + cfg.yDim + "</text>";
  s += '<path class="eg" stroke-dasharray="4 4" d="M140 156 V172"/>';
  s += '<path class="eg" stroke-dasharray="4 4" d="M170 176 H600 V158"/>';
  return '<svg viewBox="0 0 820 224" role="img" aria-label="数据、模型与目标的关系">' +
    '<defs><marker id="' + mid + '" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="mk" d="M0 0L10 5L0 10z"/></marker></defs>' +
    s + "</svg>";
}

/* ---------- 参数行：名字 | 值 | 设置理由 ---------- */
function pr(k, v, why) {
  return '<div class="pr"><span class="pk">' + k + '</span><span class="pv">' + v + '</span><span class="pw">' + why + "</span></div>";
}
/* ---------- 名值行：名字 | 值（无理由列）。跨实验不变的信息（软硬件环境）用它。---------- */
function kv(k, v) {
  return '<div class="pr kv"><span class="pk">' + k + '</span><span class="pv">' + v + "</span></div>";
}
/* ---------- 原报告插图：宽高必须是实测值（scripts/extract_figs.py --manifest 量得） ----------
 * 不写尺寸，图片加载完会顶移下方内容，长报告的 TOC 跳转会落空。 */
function srcImg(path, w, h, alt) {
  return '<img src="assets/media/' + path + '" width="' + w + '" height="' + h + '" alt="' + alt + '">';
}

/* ---------- SVG：数据示意（样本 → 张量 → 标签）----------
 * cfg = { id, sample, tensor, label, labelDesc, note } */
function dataShapeSVG(cfg) {
  var mid = "ad_" + cfg.id;
  var s = "";
  /* 左：单个样本的直观形态（画一个网格缩略） */
  s += '<rect class="nd io" x="52" y="56" rx="4" width="112" height="112"/>';
  for (var i = 1; i < 4; i++) {
    s += '<path class="eg" d="M' + (52 + i * 28) + ' 56 V168"/>';
    s += '<path class="eg" d="M52 ' + (56 + i * 28) + ' H164"/>';
  }
  s += '<text class="sb" x="108" y="190" text-anchor="middle">' + cfg.sample + "</text>";
  /* 中：批张量 */
  s += '<path class="ar" d="M172 112 H286" marker-end="url(#' + mid + ')"/>';
  s += '<text class="sb" x="229" y="98" text-anchor="middle">堆成一批</text>';
  s += '<rect class="nd" x="292" y="72" rx="6" width="238" height="80"/>';
  s += '<text class="lb" x="411" y="106" text-anchor="middle">' + cfg.tensor + "</text>";
  s += '<text class="sb" x="411" y="130" text-anchor="middle">' + cfg.tensorDesc + "</text>";
  /* 右：标签空间 */
  s += '<path class="ar" d="M534 112 H648" marker-end="url(#' + mid + ')"/>';
  s += '<text class="sb" x="591" y="98" text-anchor="middle">监督信号</text>';
  s += '<rect class="nd" x="654" y="72" rx="6" width="126" height="80"/>';
  s += '<text class="lb" x="717" y="106" text-anchor="middle">' + cfg.label + "</text>";
  s += '<text class="sb" x="717" y="130" text-anchor="middle">' + cfg.labelDesc + "</text>";
  s += '<text class="sb" x="52" y="216" text-anchor="start">' + cfg.note + "</text>";
  return '<svg viewBox="0 0 820 230" role="img" aria-label="数据形状示意">' +
    '<defs><marker id="' + mid + '" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="mk" d="M0 0L10 5L0 10z"/></marker></defs>' +
    s + "</svg>";
}

/* ---------- 网络配置：LeNet-5（图见第 3.1 节）----------
 * 层序列照抄原始代码 lenet5.py：Tanh 激活 + 平均池化。参数量由组件按维度实时求和。 */
function lenet5Cfg() {
  return {
    aria: "LeNet-5 网络架构", markerId: "mkNetLeNet",
    input: { label: "x ∈ ℝ¹ˣ²⁸ˣ²⁸", items: ["MNIST 灰度图", "单通道 28×28"] },
    layers: [
      { type: "conv", cin: 1, cout: 6, k: 5, act: "Tanh", inShape: "1×28×28", outShape: "6×28×28" },
      { type: "pool", kind: "平均", k: 2, s: 2, inShape: "6×28×28", outShape: "6×14×14" },
      { type: "conv", cin: 6, cout: 16, k: 5, act: "Tanh", inShape: "6×14×14", outShape: "16×10×10" },
      { type: "pool", kind: "平均", k: 2, s: 2, inShape: "16×10×10", outShape: "16×5×5" },
      { type: "flatten", inShape: "16×5×5", out: 400 },
      { type: "fc", in: 400, out: 120, act: "Tanh" },
      { type: "fc", in: 120, out: 84, act: "Tanh" },
      { type: "fc", in: 84, out: 10, act: "线性" }
    ],
    head: { type: "softmax", classes: 10, sub: "十类数字概率" }
  };
}

/* ===================== HPC 入门 · LeNet-5 / MNIST ===================== */
window.DL_CONTENT["optimization/hpc-lenet5-mnist"] = `
<h1 class="page-h1">HPC 入门 · LeNet-5 / MNIST</h1>
<p class="dek abstract"><strong>摘要：</strong>本实验在高性能计算集群上跑通一条完整的深度学习训练流程，并以此考察最基础的两个训练超参——学习率与批大小——如何影响卷积网络的收敛速度与最终精度。任务为 MNIST 手写数字的十类分类，模型取 LeNet-5（61,706 个参数），优化器为不带动量的随机梯度下降，交叉熵损失，训练 100 轮。在学习率 {0.1, 0.01, 0.001} 与批大小 {64, 128} 构成的六组配置上做网格搜索，结果表明学习率是决定性因素：学习率取 0.1 时两种批大小均在两轮内越过 95% 验证准确率、最终测试准确率约 98.9%；学习率降到 0.001 后，批大小 128 的配置在 100 轮内始终未能达到 95%。批大小的影响则小得多，主要体现在同样轮数下的梯度更新次数上。</p>
<div class="meta" data-exp-tags></div>

<table>
  <caption>表 1 · 实验概要</caption>
  <tbody>
    <tr><td class="k">状态</td><td>已完成（本站于 2026-07-10 重跑）</td></tr>
    <tr><td class="k">数据集</td><td>MNIST，70,000 张 28×28 灰度手写数字</td></tr>
    <tr><td class="k">技术路线</td><td>优化研究（固定模型，只变学习率与批大小）</td></tr>
    <tr><td class="k">任务类型</td><td>十类图像分类</td></tr>
    <tr><td class="k">数据配置</td><td>官方数据集 + 自定义划分（训练集按 8:2 切成 48,000 / 12,000，随机种子 42；官方测试集 10,000 保持不动）</td></tr>
    <tr><td class="k">模型</td><td>LeNet-5（Tanh 激活 + 平均池化）</td></tr>
    <tr><td class="k">参数量</td><td>61,706（实测自模型）</td></tr>
    <tr><td class="k">训练轮数</td><td>100 轮 × 6 组配置</td></tr>
    <tr><td class="k">训练耗时</td><td>本次重跑六组合计 4.9 分钟（RTX 5070 Ti）；当年报告为约 27 分钟（NVIDIA H200）</td></tr>
    <tr><td class="k">优化器</td><td>SGD（无动量），交叉熵损失</td></tr>
    <tr><td class="k">最终指标</td><td>最优配置测试准确率 98.94%（学习率 0.1、批大小 64）</td></tr>
  </tbody>
</table>

<figure>${heroFlowSVG({ data: "MNIST 手写数字", model: "LeNet-5", objective: "交叉熵", xDim: "ℝ¹ˣ²⁸ˣ²⁸", yDim: "ℝ¹⁰" })}
<figcaption>图 1 · 方法总览。一批图像经卷积网络得到十类得分，与真实标签比对得到交叉熵损失，损失对参数的梯度经反向传播回传，由随机梯度下降更新参数。本实验中被改变的只有梯度下降的步长（学习率）与每次更新所用的样本数（批大小）。</figcaption></figure>

<h2 class="section-title"><span class="hnum">1</span> 背景与问题定义</h2>

<p class="lead">给定一张手写数字的灰度图，判断它是 0 到 9 之中的哪一个。</p>

<figure>${dataShapeSVG({ id: "mnist", sample: "单张 28×28 灰度图", tensor: "x ∈ ℝ^(B×1×28×28)", tensorDesc: "批 × 通道 × 高 × 宽", label: "y ∈ 𝒴", labelDesc: "𝒴 = {0, 1, …, 9}", note: "像素经 ToTensor() 由 [0, 255] 线性映射到 [0, 1]；不做标准化，不做数据增强。" })}
<figcaption>图 2 · 数据形状示意。单个样本是一张单通道 28×28 的灰度图，堆成一批后构成四维张量；监督信号是一个十类之一的离散标签。</figcaption></figure>

<p>如图 2 所示，本实验的三个要素可以这样拆开看：</p>

<ul>
  <li><strong>数据</strong>：60,000 张训练图与 10,000 张测试图，每张图是 784 个取值于 [0, 1] 的实数。同一个数字在不同人笔下的形态差异很大，因此不能靠固定的模板匹配。</li>
  <li><strong>模型</strong>：LeNet-5 是一个卷积神经网络。它的因果直觉链是「卷积核在图上滑动 → 响应出笔画的局部朝向与端点 → 池化把这些响应在小邻域内汇总，容忍轻微位移 → 第二层卷积把局部笔画组合成更大的部件 → 全连接层把部件的组合映射为十个类别得分」。中间没有任何人工设计的特征，所有卷积核的权重都是从数据里学出来的。</li>
  <li><strong>目标</strong>：让模型在没见过的测试图上尽可能少犯错。训练时用交叉熵损失作为可微的代理目标。</li>
</ul>

<p>这是一个标准的<strong>监督分类</strong>问题：样本与标签成对给出，学习的对象是一个从图像到类别的确定性映射。它的形式化定义见表 2。</p>

<table>
  <caption>表 2 · 问题的形式化定义</caption>
  <tbody>
    <tr><td class="k">输入空间 𝒳</td><td>[0, 1]<sup>1×28×28</sup>，单通道灰度图</td></tr>
    <tr><td class="k">输出空间 𝒴</td><td>{0, 1, …, 9}，十个互斥类别</td></tr>
    <tr><td class="k">假设空间 ℋ</td><td>由 LeNet-5 结构与其 61,706 个参数 θ 张成的函数族 f<sub>θ</sub>: 𝒳 → ℝ<sup>10</sup></td></tr>
    <tr><td class="k">损失 ℒ</td><td>交叉熵 ℒ(θ) = −(1/N) Σ log softmax(f<sub>θ</sub>(x<sub>i</sub>))<sub>y<sub>i</sub></sub></td></tr>
    <tr><td class="k">评价指标</td><td>准确率（预测类别与真实标签一致的样本比例）</td></tr>
    <tr><td class="k">泛化目标</td><td>最小化测试集上的期望错误率，而非训练集上的经验错误率</td></tr>
  </tbody>
</table>

<p>见表 2，训练算法真正最小化的是训练集上的经验损失，而我们关心的是测试集上的错误率。二者之间的差距即泛化间隙，是全篇讨论的隐含背景。</p>

<h2 class="section-title"><span class="hnum">2</span> 理论基础</h2>

<p><strong>接入学习框架。</strong>第 1 节的问题落在<strong>经验风险最小化</strong>的框架里：我们无法直接优化未知分布上的期望风险，只能最小化训练样本上的平均损失，并寄望于样本足够多时二者接近。交叉熵损失是对分类问题的极大似然估计的负对数形式，它对模型输出的十个得分做 softmax 归一化后，惩罚真实类别上的对数概率。</p>

<p><strong>方法谱系。</strong>最小化一个关于 61,706 维参数的非凸可微函数，闭式解不存在，二阶方法的代价又与参数量的平方成正比，因此实践上落到<strong>一阶迭代法</strong>这一族。其中最基本的是<strong>随机梯度下降</strong>（SGD）：每次从训练集中抽取一小批样本，用这批样本上的平均梯度近似整个训练集的梯度，沿其反方向走一步。</p>

<p><strong>算法机制。</strong>记第 t 步的参数为 θ<sub>t</sub>，本批样本上的损失梯度为 g<sub>t</sub>，则 SGD 的更新式为 θ<sub>t+1</sub> = θ<sub>t</sub> − η · g<sub>t</sub>。其中 η 即<strong>学习率</strong>，决定每一步走多远；批大小 B 决定 g<sub>t</sub> 这个梯度估计的方差——批越大，估计越准，但同样遍历一次训练集所做的参数更新次数越少（更新次数 = 训练样本数 / B）。这两个量因此并不独立：在固定轮数下，减小批大小等价于增加更新次数。</p>

<p><strong>选型依据。</strong>本实验刻意选用最朴素的 SGD（不带动量、不带自适应学习率、不带学习率调度）。原因是它的更新式里只有 η 一个超参与批大小 B 耦合，能把「步长」与「梯度估计方差」这两个效应干净地分离出来。带动量或自适应学习率的优化器会引入额外的状态变量，掩盖学习率本身的作用；那些优化器的对比留给<a href="#/optimization/adaptive-gradient-momentum">自适应梯度与动量</a>那一篇。</p>

<h2 class="section-title"><span class="hnum">3</span> 实验框架</h2>

<h3 class="section-sub"><span class="hnum">3.1</span> 网络结构</h3>

<p>LeNet-5 由两段「卷积 + 激活 + 池化」的特征提取器与三层全连接的分类器构成。本实验沿用 1998 年原始设计中的 Tanh 激活与平均池化，而非现代常用的 ReLU 与最大池化。第一层卷积用了 padding = 2，使 28×28 的输入在卷积后仍保持 28×28。</p>

<figure>${DLNet.svg(lenet5Cfg())}
<figcaption>图 3 · LeNet-5 的层序列与逐层参数量。各层与合计参数量由维度实时计算，合计 61,706 与实测自模型的 <code>sum(p.numel() for p in model.parameters())</code> 完全吻合。</figcaption></figure>

<p>如图 3 所示，参数几乎全部集中在第一层全连接（400 → 120，48,120 个参数，占总量的 78%），两层卷积合计仅 2,572 个参数。这是早期卷积网络的典型分布，也解释了为何这个模型虽然只有六万个参数却已足以处理 MNIST。</p>

<h3 class="section-sub"><span class="hnum">3.2</span> 数据与预处理</h3>

<table>
  <caption>表 3 · 数据划分</caption>
  <thead><tr><th>划分</th><th>样本数</th><th>用途</th></tr></thead>
  <tbody>
    <tr><td>训练集</td><td>48,000</td><td>计算梯度、更新参数</td></tr>
    <tr><td>验证集</td><td>12,000</td><td>逐轮监控泛化，不参与梯度计算</td></tr>
    <tr><td>测试集</td><td>10,000</td><td>训练全部结束后只评估一次</td></tr>
  </tbody>
</table>

<p>见表 3，官方的 60,000 张训练图按 8:2 随机切成训练集与验证集，随机种子固定为 42，因此这一划分在六组配置之间完全一致——否则配置间的差异会被划分的差异污染。预处理只有一步 <code>ToTensor()</code>，把像素从 [0, 255] 的整数线性映射到 [0, 1] 的浮点数；不做逐通道标准化，也不做任何数据增强。</p>

<h3 class="section-sub"><span class="hnum">3.3</span> 目标函数与优化器</h3>

<p>损失取交叉熵，定义见第 2 节，量纲是「每个样本的负对数似然」，随机初始化时其值应接近 ln 10 ≈ 2.303。优化器为 <code>torch.optim.SGD</code>，动量置零。本实验的<strong>唯一变量</strong>是下面两个量构成的网格：</p>

<div class="plist">
${pr("学习率 η", "{0.1, 0.01, 0.001}", "跨三个数量级。上界 0.1 是 SGD 在 MNIST 这类简单任务上的常用取值；下界 0.001 是 Adam 的常用默认值，用来说明「照搬别的优化器的默认学习率」会付出什么代价。")}
${pr("批大小 B", "{64, 128}", "两者都能装进单卡显存，且 48,000 能被两者整除得到整数倍的更新次数（750 与 375）。")}
${pr("动量", "0", "刻意关闭。带动量会引入历史梯度的指数滑动平均，使「步长」的效果不再由 η 单独决定。")}
${pr("权重衰减", "0", "MNIST 上 LeNet-5 的容量远未过拟合到需要正则的程度，加入会引入第三个混杂变量。")}
${pr("学习率调度", "无（常数学习率）", "本实验要测的正是学习率本身的作用；加入调度会让「哪个学习率好」变成「哪条调度曲线好」。")}
</div>

<h3 class="section-sub"><span class="hnum">3.4</span> 训练与验证协议</h3>

<p>每一轮遍历训练集一次，逐批计算损失、反向传播、更新参数；一轮结束后在验证集上前向一次，记录验证损失与验证准确率。<strong>不做早停</strong>，六组配置一律训满 100 轮。<strong>报告的测试准确率取自第 100 轮结束时的模型</strong>，而非验证集上最优的那一轮——这与当年报告的口径一致，也避免了用验证集做模型选择后再报告测试指标所带来的乐观偏差。测试集在整个训练过程中从未被触碰。</p>

<h3 class="section-sub"><span class="hnum">3.5</span> 训练流程</h3>

<p>一次迭代所做的事：从训练集取出 B 个样本，前向得到 B×10 的得分矩阵；与标签算交叉熵得到一个标量损失；反向传播求出损失对全部 61,706 个参数的梯度；按第 2 节的更新式沿负梯度方向移动 η 倍。48,000 个样本除以 B 即一轮的迭代次数。</p>

<h3 class="section-sub"><span class="hnum">3.6</span> 环境与实验设置</h3>

<div class="plist">
${kv("硬件（本次重跑）", "NVIDIA GeForce RTX 5070 Ti，16 GB")}
${kv("硬件（当年）", "NVIDIA H200（Tufts HPC 集群，SLURM 批处理作业）")}
${kv("框架", "PyTorch 2.7.0 + CUDA 12.8")}
${kv("随机种子", "42（数据划分与参数初始化）")}
${kv("复现命令", "<code>python3 reruns/hpc-lenet5-mnist/train.py --epochs 100</code>")}
</div>

<p class="chart-note">当年的实验代码没有提交到任何仓库。本次重跑的 LeNet-5 结构与数据划分逐行取自 <code>rl-notes</code> 仓库中保存的 <code>1_MNIST/lenet5.py</code> 与 <code>1_MNIST/mnist.py</code>，因此结构与划分是当年的原件，只有训练脚本是本次重写的。</p>

<h2 class="section-title"><span class="hnum">4</span> 实验结果</h2>

<p>六组配置在 RTX 5070 Ti 上合计耗时 4.9 分钟：批大小 128 的三组各约 36 秒，批大小 64 的三组各约 61 秒——耗时几乎完全由更新次数决定，与学习率无关。作为对照，当年在 H200 上的总耗时约 27 分钟，单组 4–5 分钟。</p>

<figure><div data-dl-chart="optimization/hpc-lenet5-mnist"></div>
<figcaption>图 4 · 最优配置（学习率 0.1、批大小 128）的完整训练曲线，数据来自本次重跑的逐轮日志，未经任何平滑或修饰。</figcaption></figure>

<p>如图 4 所示，训练损失在前十轮内急剧下降，随后进入长期的缓慢下降；验证准确率在第 2 轮即越过 95%，第 54 轮达到峰值 99.01%，此后在 98.9% 附近震荡。</p>

<table>
  <caption>表 4 · 六组配置的最终测试准确率（本次重跑，第 100 轮模型）</caption>
  <thead><tr><th>学习率 \\ 批大小</th><th>64</th><th>128</th></tr></thead>
  <tbody>
    <tr><td class="k">0.1</td><td><strong>98.94%</strong></td><td>98.92%</td></tr>
    <tr><td class="k">0.01</td><td>98.91%</td><td>98.65%</td></tr>
    <tr><td class="k">0.001</td><td>95.25%</td><td>91.72%</td></tr>
  </tbody>
</table>

<p>见表 4，学习率跨越三个数量级带来的差距（最大 7.2 个百分点）远大于批大小翻倍带来的差距（最大 3.5 个百分点，且只在最小学习率下才明显）。</p>

<h2 class="section-title"><span class="hnum">5</span> 实验分析</h2>

<h3 class="section-sub"><span class="hnum">5.1</span> 学习过程分阶段</h3>

<p>以最优配置为例，训练可分为三个阶段。<strong>第一阶段（第 0–2 轮）</strong>，损失从初始的约 2.3（即 ln 10，对应十类均匀猜测）迅速下降，验证准确率由 90.7% 升至 95% 以上——网络在此阶段学到的是最粗的笔画朝向特征。<strong>第二阶段（第 3–50 轮）</strong>，准确率以每十轮不到一个百分点的速度爬升，模型在此期间细化对易混淆数字（4 与 9、3 与 5）的判别边界。<strong>第三阶段（第 50 轮之后）</strong>，验证准确率不再提升、在 98.9%–99.0% 之间震荡，而训练损失仍在缓慢下降——这是过拟合的早期征兆，但因模型容量小，泛化间隙始终没有扩大到损害测试精度。</p>

<h3 class="section-sub"><span class="hnum">5.2</span> 辅助曲线互证</h3>

<p>图 4 中的验证损失曲线在第 50 轮后开始缓慢抬头，而验证准确率保持平稳。二者并不矛盾：交叉熵惩罚的是预测概率的置信度，模型在训练后期对已经分对的样本给出越来越高的置信度，一旦少数难样本被分错就会贡献很大的损失。准确率只看 argmax，对置信度的变化不敏感。这条差异说明<strong>用验证损失做早停会比用验证准确率更早触发</strong>。</p>

<h3 class="section-sub"><span class="hnum">5.3</span> 定量对照</h3>

<p>MNIST 上十类均匀猜测的准确率是 10%。六组配置全部远超这一水平，说明流程本身是通的。更有意义的对照是与当年报告的结论逐条比对，见表 5。</p>

<table>
  <caption>表 5 · 当年报告的结论与本次重跑的对照</caption>
  <thead><tr><th>当年报告的结论</th><th>本次重跑的观测</th><th>是否一致</th></tr></thead>
  <tbody>
    <tr><td>最优配置为学习率 0.1、批大小 128，验证准确率约 99%</td><td>该配置验证准确率峰值 99.01%，末轮测试准确率 98.92%</td><td>一致</td></tr>
    <tr><td>学习率 0.1、批大小 64 的表现与之几乎相同</td><td>测试准确率 98.94%，与 98.92% 相差 0.02 个百分点</td><td>一致</td></tr>
    <tr><td>学习率 0.001 收敛太慢，100 轮后验证准确率不足 95%</td><td>批大小 128 的配置 100 轮内<strong>从未</strong>达到 95%（末轮测试准确率 91.72%）；批大小 64 因更新次数翻倍，勉强达到 95.25%</td><td>一致，并补出了当年未区分的批大小差异</td></tr>
    <tr><td>只观察到轻微且可接受的过拟合</td><td>第 50 轮后验证损失缓慢抬头，验证准确率不降</td><td>一致</td></tr>
  </tbody>
</table>

<p>见表 5，四条结论全部复现。当年报告未能区分学习率 0.001 下两种批大小的差异，本次重跑把这一点补齐：<strong>在学习率过小时，批大小才开始显著影响结果</strong>，因为此时决定进展的是「走了多少步」而不是「每步走多远」。</p>

<h2 class="section-title"><span class="hnum">6</span> 消融与对比实验</h2>

<p>本实验的网格搜索本身即一次二因子的对比实验。设计见表 6。</p>

<table>
  <caption>表 6 · 对比实验设计</caption>
  <thead><tr><th>因子</th><th>取值</th><th>其余变量</th><th>检验目标</th></tr></thead>
  <tbody>
    <tr><td>学习率 η</td><td>0.1 / 0.01 / 0.001</td><td>批大小、种子、轮数、模型全部固定</td><td>步长对收敛速度与最终精度的影响</td></tr>
    <tr><td>批大小 B</td><td>64 / 128</td><td>学习率、种子、轮数、模型全部固定</td><td>梯度估计方差与更新次数对收敛的影响</td></tr>
  </tbody>
</table>

<figure><div data-dl-compare="optimization/hpc-lenet5-grid-compare"></div>
<figcaption>图 5 · 六组配置的验证准确率曲线。同一学习率的两条曲线同色，批大小用线型区分（实线 64、虚线 128）。数据来自本次重跑，未经平滑。</figcaption></figure>

<p>如图 5 所示，三个学习率对应三条明显分层的曲线簇，而同一簇内两种批大小的曲线在学习率 0.1 与 0.01 下几乎重合，只在学习率 0.001 下才拉开可见的差距。末段（最后 5 轮）的验证准确率统计见表 7。</p>

<table>
  <caption>表 7 · 末 5 轮验证准确率（均值 ± 标准差，本次重跑）</caption>
  <thead><tr><th>配置</th><th>末段均值</th><th>末段标准差</th></tr></thead>
  <tbody>
    <tr><td>η = 0.1，B = 64</td><td>98.97%</td><td>0.02%</td></tr>
    <tr><td>η = 0.1，B = 128</td><td>98.94%</td><td>0.01%</td></tr>
    <tr><td>η = 0.01，B = 64</td><td>98.82%</td><td>0.03%</td></tr>
    <tr><td>η = 0.01，B = 128</td><td>98.41%</td><td>0.03%</td></tr>
    <tr><td>η = 0.001，B = 64</td><td>94.37%</td><td>0.07%</td></tr>
    <tr><td>η = 0.001，B = 128</td><td>91.05%</td><td>0.10%</td></tr>
  </tbody>
</table>

<p>见表 7，末段标准差随学习率减小而增大（0.01% → 0.10%），这与「小学习率下模型仍在爬坡、尚未进入平台期」的判断一致——真正收敛的曲线是平的，未收敛的曲线仍有系统性的上升趋势混在噪声里。需要说明的是，此处的标准差是<strong>同一次训练末 5 轮之间</strong>的波动，不是多个随机种子之间的波动，因此它衡量的是训练末期的稳定性，不能用作配置间差异显著性的检验。</p>

<h2 class="section-title"><span class="hnum">7</span> 局限性</h2>

<ul>
  <li><strong>单种子。</strong>六组配置各只训练了一次。学习率 0.1 与 0.01 之间 0.1 个百分点级别的差距，落在种子波动的量级之内，不能据此断言孰优孰劣。正式的比较需要每组至少三个随机种子。</li>
  <li><strong>没有独立的模型选择集。</strong>验证集只用于监控，未用于早停或选点；报告的是末轮模型。若改用「验证集最优轮」的口径，各配置的测试准确率都会略有提高，配置间的排序未必不变。</li>
  <li><strong>网格粒度粗。</strong>学习率只取了三个相隔十倍的点，真正的最优值可能落在 0.1 与 0.01 之间，本实验无法分辨。</li>
  <li><strong>没有定性分析。</strong>当年与本次都没有保存被错分的样本图，因此本报告没有「定性分析」一节。</li>
  <li><strong>本次重跑与当年结果的差异。</strong>硬件由 H200 换为 RTX 5070 Ti，PyTorch 版本不同，且当年的报告未记录随机种子（本次固定为 42）。因此逐位吻合是不可能的，也不应期待。四条定性结论全部复现（见表 5），最优配置的准确率差异在 0.1 个百分点以内。当年报告只给出一张四联曲线图、没有任何数值表，故无法做更细的逐点比对。</li>
</ul>

<h2 class="section-title"><span class="hnum">8</span> 结论与未来工作</h2>

<p>在 MNIST 这样的简单任务上，朴素 SGD 的学习率是压倒性的主导超参：跨三个数量级取值带来最多 7.2 个百分点的测试准确率差距，而批大小翻倍的影响不足 0.3 个百分点——除非学习率已经小到让训练本身停滞，此时更新次数才重新变得重要。这条结论的实践含义是：把别的优化器（如 Adam）的默认学习率直接搬给 SGD，代价可能是几个百分点的精度和数十轮的收敛时间。</p>

<p>下一步是放开「不带动量」这一约束，考察动量与自适应学习率各自能补上多少——即<a href="#/optimization/adaptive-gradient-momentum">自适应梯度与动量</a>那一篇。</p>

<h2 class="section-title appendix">附录 · 关于本报告</h2>

<p><strong>理论深度。</strong>本报告不复述反向传播与卷积的推导，只在第 2 节给出理解实验所必需的最小定义集。</p>

<p><strong>数据来源。</strong>当年的原始报告归档在 <code>sources/hpc-lenet5-mnist/CS130_project_1.pdf</code>（Tufts EE110/CS130 优化课 Project 1，2025-09-20）。该报告只有三页、一张四联曲线图、没有任何数值表，也没有留下逐轮日志或训练代码。本页所有曲线与数值表来自 2026-07-10 在本机的重跑，脚本见 <code>reruns/hpc-lenet5-mnist/train.py</code>，逐轮日志见同目录 <code>runs/*/logs/training_log.csv</code>。模型结构与数据划分取自 <code>rl-notes</code> 仓库保存的当年源码。下图为当年报告中唯一的插图，原样保留。</p>

<figure>
  <div class="frames">
    ${srcImg("optimization/hpc-lenet5-mnist/p1-p02-01.png", 567, 455, "当年报告图 1(a)：训练损失随轮数变化")}
    ${srcImg("optimization/hpc-lenet5-mnist/p1-p02-02.png", 571, 455, "当年报告图 1(b)：训练准确率随轮数变化")}
    ${srcImg("optimization/hpc-lenet5-mnist/p1-p02-03.png", 567, 455, "当年报告图 1(c)：验证损失随轮数变化")}
    ${srcImg("optimization/hpc-lenet5-mnist/p1-p02-04.png", 571, 455, "当年报告图 1(d)：验证准确率随轮数变化")}
  </div>
<figcaption>图 6 · 当年报告的原始四联图（训练损失 / 训练准确率 / 验证损失 / 验证准确率），引自 <code>sources/hpc-lenet5-mnist/CS130_project_1.pdf</code> 第 2 页，未经任何修改。六条曲线对应六组超参配置。</figcaption></figure>

<p>如图 6 所示，当年的六条曲线在形态上与本次重跑一致：两条学习率 0.001 的曲线明显落在下方，其余四条挤在一起。</p>

<p><strong>参考文献。</strong></p>
<ol class="refs">
  <li>Y. LeCun, L. Bottou, Y. Bengio, P. Haffner. Gradient-based learning applied to document recognition. <em>Proceedings of the IEEE</em>, 86(11):2278–2324, 1998.</li>
  <li>L. Bottou. Large-scale machine learning with stochastic gradient descent. <em>COMPSTAT 2010</em>, 177–186.</li>
  <li>I. Goodfellow, Y. Bengio, A. Courville. <em>Deep Learning</em>. MIT Press, 2016. 第 8 章「深度模型中的优化」。</li>
</ol>
`;

/* ---------- 优化器研究：一组分析对应 3 模型 × 2 指标 = 6 张原图 ----------
 * 文件名语义：Analysis_<n>_<topic><modelIdx>_<model>_<metric>.png
 * modelIdx: 1=mnist_mlp, 2=cifar10_cnn, 3=cifar_vgg13。原图一律 3000×1950。 */
var AGM_DIR = "optimization/adaptive-gradient-momentum/";
var AGM_MODELS = [["1", "mnist_mlp", "MLP / MNIST"], ["2", "cifar10_cnn", "三层 CNN / CIFAR-10"], ["3", "cifar_vgg13", "VGG-13 / CIFAR-10"]];
function agmGrid(topic) {
  var out = "";
  AGM_MODELS.forEach(function (m) {
    ["training_loss", "validation_accuracy"].forEach(function (metric) {
      var zh = metric === "training_loss" ? "训练损失" : "验证准确率";
      out += srcImg(AGM_DIR + topic + m[0] + "_" + m[1] + "_" + metric + ".png", 3000, 1950, m[2] + " · " + zh);
    });
  });
  return '<div class="frames">' + out + "</div>";
}
/* 网络配置：Adam 论文 Experiment 2 的两层 MLP（ReLU），实测 1,863,690 个参数 */
function agmMlpCfg() {
  return {
    aria: "两层 MLP 网络架构", markerId: "mkNetAgmMlp",
    input: { label: "x ∈ ℝ⁷⁸⁴", items: ["MNIST 灰度图", "28×28 展平"] },
    layers: [
      { type: "fc", in: 784, out: 1024, act: "ReLU" },
      { type: "fc", in: 1024, out: 1024, act: "ReLU" },
      { type: "fc", in: 1024, out: 10, act: "线性" }
    ],
    head: { type: "softmax", classes: 10, sub: "十类数字概率" }
  };
}
/* 网络配置：Adam 论文 Experiment 3 的三层 CNN（5×5 卷积 + 3×3 步长 2 最大池化），实测 1,475,266 个参数 */
function agmCnnCfg() {
  return {
    aria: "三层 CNN 网络架构", markerId: "mkNetAgmCnn",
    input: { label: "x ∈ ℝ³ˣ³²ˣ³²", items: ["CIFAR-10 彩色图", "三通道 32×32"] },
    layers: [
      { type: "conv", cin: 3, cout: 64, k: 5, act: "ReLU", inShape: "3×32×32", outShape: "64×32×32" },
      { type: "pool", k: 3, s: 2, inShape: "64×32×32", outShape: "64×15×15" },
      { type: "conv", cin: 64, cout: 64, k: 5, act: "ReLU", inShape: "64×15×15", outShape: "64×15×15" },
      { type: "pool", k: 3, s: 2, inShape: "64×15×15", outShape: "64×7×7" },
      { type: "conv", cin: 64, cout: 128, k: 5, act: "ReLU", inShape: "64×7×7", outShape: "128×7×7" },
      { type: "pool", k: 3, s: 2, inShape: "128×7×7", outShape: "128×3×3" },
      { type: "flatten", inShape: "128×3×3", out: 1152 },
      { type: "fc", in: 1152, out: 1000, act: "ReLU" },
      { type: "fc", in: 1000, out: 10, act: "线性" }
    ],
    head: { type: "softmax", classes: 10, sub: "十类物体概率" }
  };
}

/* ===================== 自适应梯度与动量 ===================== */
window.DL_CONTENT["optimization/adaptive-gradient-momentum"] = `
<h1 class="page-h1">自适应梯度与动量</h1>
<p class="dek abstract"><strong>摘要：</strong>本实验把「优化器」这一个变量单独拎出来做对照：在完全相同的模型、数据、学习率、批大小与随机种子下，只更换优化算法，考察自适应梯度与动量各自对训练性能的贡献。六个优化器（SGD、AdaGrad、RMSProp、Polyak 动量、Nesterov 动量、Adam）分别在三个模型上训练 100 轮：MLP / MNIST、三层 CNN / CIFAR-10、VGG-13 / CIFAR-10。结果表明，两类改进都能大幅超越原生 SGD，但胜负随任务而异：MNIST 上 Adam 最好（98.32%），CIFAR-10 上把动量系数调到 0.99 的 Polyak 与 Nesterov 反超 Adam，分别在三层 CNN 与 VGG-13 上取得 76.30% 与 78.17%。动量系数本身的影响极大——从 0.5 提到 0.99，VGG-13 上的测试准确率提升了 21.1 个百分点，超过了换优化器带来的差距。</p>
<div class="meta" data-exp-tags></div>

<table>
  <caption>表 1 · 实验概要</caption>
  <tbody>
    <tr><td class="k">状态</td><td>已完成（2025-10-09，未重跑）</td></tr>
    <tr><td class="k">数据集</td><td>MNIST（70,000 张）与 CIFAR-10（60,000 张）</td></tr>
    <tr><td class="k">技术路线</td><td>优化研究（固定模型与学习率，只换优化器）</td></tr>
    <tr><td class="k">任务类型</td><td>十类图像分类</td></tr>
    <tr><td class="k">数据配置</td><td>官方数据集 + 自定义划分（训练集按 8:2 切出验证集，随机种子 42；官方测试集不动）</td></tr>
    <tr><td class="k">模型</td><td>两层 MLP、三层 CNN、VGG-13（三者结构见第 3.1 节）</td></tr>
    <tr><td class="k">参数量</td><td>1,863,690 / 1,475,266 / 9,672,778（均实测自模型）</td></tr>
    <tr><td class="k">训练轮数</td><td>100 轮 × 6 个优化器 × 3 个模型（另含 8 组动量系数扫描）</td></tr>
    <tr><td class="k">训练耗时</td><td>未记录</td></tr>
    <tr><td class="k">优化器</td><td>SGD / AdaGrad / RMSProp / Polyak / Nesterov / Adam，学习率一律 1e-3</td></tr>
    <tr><td class="k">最终指标</td><td>MNIST 98.32%（Adam）· CIFAR-10 CNN 76.30%（Polyak 0.99）· VGG-13 78.17%（Nesterov 0.99）</td></tr>
  </tbody>
</table>

<figure>${heroFlowSVG({ data: "MNIST · CIFAR-10", model: "MLP / CNN / VGG-13", objective: "交叉熵", xDim: "ℝᶜˣᴴˣᵂ", yDim: "ℝ¹⁰" })}
<figcaption>图 1 · 方法总览。三个模型、两个数据集、同一个损失函数；被改变的只有图中「反向传播之后、参数更新之前」的那一步——即优化器如何把梯度换算成参数增量。</figcaption></figure>

<h2 class="section-title"><span class="hnum">1</span> 背景与问题定义</h2>

<p class="lead">原生随机梯度下降沿负梯度方向等步长前进。它有两个众所周知的弱点：所有参数共用一个学习率，且每一步只看当前批的梯度、不记得历史。本实验分别检验修补这两个弱点的两条路线各自值多少。</p>

<figure>${dataShapeSVG({ id: "agm", sample: "MNIST 28×28 灰度 / CIFAR-10 32×32 彩色", tensor: "x ∈ ℝ^(B×C×H×W)", tensorDesc: "批 × 通道 × 高 × 宽", label: "y ∈ 𝒴", labelDesc: "𝒴 = {0, …, 9}", note: "两个数据集都做十类分类；预处理仅 ToTensor()，无标准化、无数据增强。" })}
<figcaption>图 2 · 两个数据集的样本形状。MNIST 是单通道 28×28，CIFAR-10 是三通道 32×32；标签空间同为十个互斥类别。</figcaption></figure>

<p>如图 2 所示，本实验的三个要素如下：</p>

<ul>
  <li><strong>数据</strong>：MNIST 是干净的、类内变化小的灰度手写数字；CIFAR-10 是自然图像，类内变化大、背景复杂。两者难度相差悬殊，正好用来检验优化器的结论是否随任务改变。</li>
  <li><strong>模型</strong>：三个容量递增的网络。因果直觉链是「优化器决定每一步参数往哪走、走多远 → 走过的轨迹决定最终落在损失曲面的哪个盆地 → 盆地的平坦程度决定泛化」。模型结构本身在本实验中是固定的对照背景。</li>
  <li><strong>目标</strong>：在同一学习率下，比较六种「把梯度换算成参数增量」的规则，看哪一种在给定轮数内走得更远、落点更好。</li>
</ul>

<p>这是一个<strong>优化算法的对照实验</strong>，而非模型选择实验。它的形式化定义见表 2。</p>

<table>
  <caption>表 2 · 问题的形式化定义</caption>
  <tbody>
    <tr><td class="k">输入空间 𝒳</td><td>[0, 1]<sup>C×H×W</sup>，C×H×W 为 1×28×28 或 3×32×32</td></tr>
    <tr><td class="k">输出空间 𝒴</td><td>{0, 1, …, 9}</td></tr>
    <tr><td class="k">假设空间 ℋ</td><td>三个固定结构的网络各自的参数空间</td></tr>
    <tr><td class="k">损失 ℒ</td><td>交叉熵</td></tr>
    <tr><td class="k">评价指标</td><td>训练损失曲线（优化速度）与测试准确率（泛化）</td></tr>
    <tr><td class="k">被比较的对象</td><td>参数更新规则 θ<sub>t+1</sub> = U(θ<sub>t</sub>, g<sub>t</sub>, 历史状态)，共六种</td></tr>
  </tbody>
</table>

<p>见表 2，本实验比较的是更新规则 U，而不是假设空间 ℋ。</p>

<h2 class="section-title"><span class="hnum">2</span> 理论基础</h2>

<p><strong>接入学习框架。</strong>与<a href="#/optimization/hpc-lenet5-mnist">HPC 入门</a>那一篇相同，训练即在参数空间上最小化经验风险。区别在于，那一篇固定更新规则、扫描步长；本篇固定步长、更换更新规则。</p>

<p><strong>方法谱系。</strong>对原生 SGD 的改进沿两条正交的路线展开。</p>

<p>第一条是<strong>自适应学习率</strong>：为每个参数维护一个各自的有效步长，让历史上梯度大的参数走小步、梯度小的参数走大步。AdaGrad 把历史梯度平方<em>累加</em>起来作分母，因而有效学习率单调递减，在长训练中会衰减到接近零。RMSProp 把这个累加换成<strong>指数滑动平均</strong>（记作 EMA），使分母只反映近期的梯度尺度，从而避免学习率无止境地衰减。</p>

<p>第二条是<strong>动量</strong>：让参数更新携带历史方向的惯性，在损失曲面的狭长峡谷中抑制横向震荡、加速纵向前进。Polyak 动量（即经典重球法）先按动量方向累积速度再更新；Nesterov 动量则先沿动量方向做一次「预判性」的前瞻，再在预判点求梯度——因此对速度过大导致的越界更敏感、修正更早。</p>

<p><strong>Adam 是两条路线的合流</strong>：它同时维护梯度一阶矩的 EMA（相当于动量）与二阶矩的 EMA（相当于 RMSProp 的自适应分母），并对两者做偏差校正。</p>

<p><strong>选型依据。</strong>本实验之所以选这六个而非更多，是因为它们恰好构成一组两两可比的对照：SGD 是共同基线；AdaGrad 减去 SGD 得到「自适应梯度」的净效应；RMSProp 减去 AdaGrad 得到「用 EMA 替换累加」的净效应；Nesterov 减去 SGD 得到「动量」的净效应；Adam 与三者对比得到「两条路线合流」的净效应。表 5 归纳了六者的更新式。</p>

<h2 class="section-title"><span class="hnum">3</span> 实验框架</h2>

<h3 class="section-sub"><span class="hnum">3.1</span> 网络结构</h3>

<p>三个模型均取自 Adam 论文（Kingma &amp; Ba, 2015）的实验设置，以便与原文的结论互相印证。</p>

<figure>${DLNet.svg(agmMlpCfg())}
<figcaption>图 3 · 两层 MLP 的层序列与逐层参数量（对应 Adam 论文实验 2）。合计 1,863,690 与 PyTorch 实测值完全吻合。</figcaption></figure>

<figure>${DLNet.svg(agmCnnCfg())}
<figcaption>图 4 · 三层 CNN 的层序列与逐层参数量（对应 Adam 论文实验 3：三段「5×5 卷积 + 步长 2 的 3×3 最大池化」，接一个 1000 单元的全连接层）。合计 1,475,266 与 PyTorch 实测值完全吻合。</figcaption></figure>

<p>如图 3 与图 4 所示，两个模型的参数都高度集中在第一层全连接：MLP 中占 43%，CNN 中占 78%。第三个模型 VGG-13 直接取自 <code>torchvision.models.vgg13</code>，但为适配 32×32 的 CIFAR-10 输入做了两处改造：全局平均池化改为输出 1×1，分类头替换为「512 → 512 → Dropout(0.5) → 10」。它有 13 个卷积层，层数过多不适合画成单张层序列图，其实测参数量见表 3。</p>

<table>
  <caption>表 3 · 三个模型的实测参数量</caption>
  <thead><tr><th>模型</th><th>数据集</th><th>实测参数量</th><th>原报告中的写法</th></tr></thead>
  <tbody>
    <tr><td>两层 MLP</td><td>MNIST</td><td>1,863,690</td><td>≈ 1.8M（一致）</td></tr>
    <tr><td>三层 CNN</td><td>CIFAR-10</td><td>1,475,266</td><td>≈ 1.2M（<strong>偏低 23%</strong>）</td></tr>
    <tr><td>VGG-13（改造后）</td><td>CIFAR-10</td><td>9,672,778</td><td>≈ 9.2M（偏低 5%）</td></tr>
  </tbody>
</table>

<p>见表 3，当年报告中给出的参数量是估算值。本站的数字由 <code>sum(p.numel() for p in model.parameters())</code> 实测得到，并与图 3、图 4 中按维度实时求和的结果逐位吻合。原报告的三个近似值全部保留在上表右列，未作删改。</p>

<h3 class="section-sub"><span class="hnum">3.2</span> 数据与预处理</h3>

<table>
  <caption>表 4 · 数据划分</caption>
  <thead><tr><th>划分</th><th>MNIST</th><th>CIFAR-10</th></tr></thead>
  <tbody>
    <tr><td>官方训练集</td><td>60,000</td><td>50,000</td></tr>
    <tr><td>训练（80%）</td><td>48,000</td><td>40,000</td></tr>
    <tr><td>验证（20%）</td><td>12,000</td><td>10,000</td></tr>
    <tr><td>测试</td><td>10,000</td><td>10,000</td></tr>
  </tbody>
</table>

<p>见表 4，两个数据集都按 8:2 从官方训练集里切出验证集，随机种子固定为 42，因此所有优化器面对的是同一份划分。预处理只有 <code>ToTensor()</code>，不做逐通道标准化，也不做任何数据增强——这一点会在第 7 节讨论其代价。</p>

<h3 class="section-sub"><span class="hnum">3.3</span> 目标函数与优化器</h3>

<p>损失取交叉熵，定义见第 2 节。六个优化器均使用 PyTorch 的官方实现与默认的次要超参（AdaGrad 与 RMSProp 的 ε、Adam 的 β₁ = 0.9 / β₂ = 0.999），其更新规则的核心差异见表 5。</p>

<table>
  <caption>表 5 · 六个优化器的更新规则概览</caption>
  <thead><tr><th>优化器</th><th>自适应学习率</th><th>动量</th><th>关键机制</th></tr></thead>
  <tbody>
    <tr><td>SGD</td><td>无</td><td>无</td><td>θ ← θ − η·g，基线</td></tr>
    <tr><td>AdaGrad</td><td>有（历史平方<strong>累加</strong>）</td><td>无</td><td>有效学习率随训练单调衰减</td></tr>
    <tr><td>RMSProp</td><td>有（历史平方的 <strong>EMA</strong>）</td><td>无</td><td>分母只反映近期梯度尺度，学习率不会衰减到零</td></tr>
    <tr><td>Polyak</td><td>无</td><td>有（重球）</td><td>速度累积后再更新</td></tr>
    <tr><td>Nesterov</td><td>无</td><td>有（前瞻）</td><td>先按动量方向前瞻，再在前瞻点求梯度</td></tr>
    <tr><td>Adam</td><td>有（二阶矩 EMA）</td><td>有（一阶矩 EMA）</td><td>两条路线合流，另加偏差校正</td></tr>
  </tbody>
</table>

<p>见表 5，本实验的<strong>唯一变量</strong>就是这一列更新规则。所有其它超参严格固定：</p>

<div class="plist">
${pr("学习率 η", "1e-3（六个优化器一律相同）", "为使「唯一变量是优化器」成立，学习率必须统一。代价见第 7 节：1e-3 是 Adam 的常用默认值，对原生 SGD 偏小一到两个数量级。")}
${pr("训练轮数", "100", "足以让所有优化器在 MNIST 上收敛；CIFAR-10 上 VGG-13 尚未完全收敛，见第 5.1 节。")}
${pr("批大小", "128", "三个模型都能装进单卡；与学习率一同固定。")}
${pr("随机种子", "42", "同时决定数据划分与权重初始化，使六条曲线的起点完全相同。")}
${pr("动量系数（主对比）", "0.9", "教科书默认值。第 6 节另做 {0.5, 0.7, 0.9, 0.95, 0.99} 的完整扫描。")}
${pr("权重初始化", "PyTorch 默认", "不引入初始化这一额外变量；初始化的影响见另一篇《初始化与学习率调度》。")}
</div>

<h3 class="section-sub"><span class="hnum">3.4</span> 训练与验证协议</h3>

<p>每轮遍历训练集一次，轮末在验证集上评估。<strong>不做早停</strong>，一律训满 100 轮，报告的测试准确率取自第 100 轮结束时的模型。测试集在训练与调参过程中从未被使用。每个「优化器 × 模型」组合只训练一次，未做多种子重复——这一点在第 7 节讨论。</p>

<h3 class="section-sub"><span class="hnum">3.5</span> 训练流程</h3>

<p>一次迭代：取一批 128 个样本，前向、算交叉熵、反向求梯度 g<sub>t</sub>，交给优化器按表 5 的规则更新参数。六个优化器的差异全部发生在最后一步，前三步完全相同。</p>

<h3 class="section-sub"><span class="hnum">3.6</span> 环境与实验设置</h3>

<div class="plist">
${kv("硬件", "Tufts HPC 集群 GPU 节点（型号未记录）")}
${kv("框架", "PyTorch（版本未记录）")}
${kv("优化器实现", "torch.optim.{SGD, Adagrad, RMSprop, Adam}；Nesterov 经 SGD(nesterov=True) 启用")}
${kv("随机种子", "42")}
${kv("源码", "<code>github.com/jeffliulab/CIFAR10</code>（当年报告的「代码可用性」一节给出）")}
</div>

<h2 class="section-title"><span class="hnum">4</span> 实验结果</h2>

<p>当年的训练脚本没有把逐轮的数值日志落盘，只保存了渲染好的曲线图，因此本页无法提供可交互的曲线；下面的图 5 至图 12 是当年生成的原始图像，一张不少地保留在这里。最终测试准确率的完整数字见第 5 节与第 6 节的各表。</p>

<p>总体结论一目了然：<strong>六个优化器中，原生 SGD 在三个任务上全部垫底</strong>，与次差者的差距在 MNIST 上是 5.8 个百分点、在 CIFAR-10 的两个模型上分别是 19.3 与 15.4 个百分点。</p>

<h2 class="section-title"><span class="hnum">5</span> 实验分析</h2>

<h3 class="section-sub"><span class="hnum">5.1</span> 学习过程分阶段</h3>

<p>三个任务的训练曲线呈现不同的形态。<strong>MLP / MNIST</strong> 上，除 SGD 外的五个优化器都在前 20 轮内把验证准确率推到 97% 以上，此后进入平台期，100 轮足够收敛。<strong>三层 CNN / CIFAR-10</strong> 上，各优化器在 40 轮左右先后进入过拟合：训练损失继续下降而验证准确率停滞。<strong>VGG-13 / CIFAR-10</strong> 上，SGD 与 AdaGrad 在 100 轮结束时训练损失仍在明显下降，<strong>尚未收敛</strong>——这意味着它们在这个任务上的最终数字同时受「优化器好坏」与「训练轮数不足」两个因素影响，不能纯粹归因于优化器。</p>

<h3 class="section-sub"><span class="hnum">5.2</span> 分项拆解与曲线互证</h3>

<p><strong>（一）自适应梯度的净效应：AdaGrad 减去 SGD。</strong></p>

<figure>${agmGrid("Analysis_1_Impact_on_Adaptive_Gradient")}
<figcaption>图 5 · 自适应梯度的作用：AdaGrad 与 SGD 的训练损失与验证准确率对比，三行对应三个模型。引自当年报告（见附录数据来源），未经修改。</figcaption></figure>

<table>
  <caption>表 6 · 最终测试准确率：AdaGrad 与 SGD</caption>
  <thead><tr><th>优化器</th><th>MLP / MNIST</th><th>CNN / CIFAR-10</th><th>VGG-13 / CIFAR-10</th></tr></thead>
  <tbody>
    <tr><td>SGD</td><td>91.82%</td><td>50.64%</td><td>52.68%</td></tr>
    <tr><td>AdaGrad</td><td><strong>97.77%</strong></td><td><strong>69.98%</strong></td><td><strong>68.11%</strong></td></tr>
  </tbody>
</table>

<p>如图 5 所示，AdaGrad 的训练损失在前 10 轮内就甩开 SGD 一大截。见表 6，仅仅给每个参数配一个自适应的分母，就在 CIFAR-10 的 CNN 上换来 19.3 个百分点。这一差距之所以如此夸张，很大程度上是因为统一的 1e-3 学习率对 SGD 太小（详见第 7 节）：AdaGrad 的分母在训练早期远小于 1，等效放大了步长。</p>

<p><strong>（二）EMA 的净效应：RMSProp 减去 AdaGrad。</strong></p>

<figure>${agmGrid("Analysis_2_Impact_of_EMA")}
<figcaption>图 6 · 指数滑动平均的作用：RMSProp 与 AdaGrad 的对比。引自当年报告，未经修改。</figcaption></figure>

<table>
  <caption>表 7 · 最终测试准确率：RMSProp 与 AdaGrad</caption>
  <thead><tr><th>优化器</th><th>MLP / MNIST</th><th>CNN / CIFAR-10</th><th>VGG-13 / CIFAR-10</th></tr></thead>
  <tbody>
    <tr><td>AdaGrad</td><td>97.77%</td><td><strong>69.98%</strong></td><td>68.11%</td></tr>
    <tr><td>RMSProp</td><td><strong>98.29%</strong></td><td>68.65%</td><td><strong>73.61%</strong></td></tr>
  </tbody>
</table>

<p>如图 6 所示，RMSProp 的训练损失在后半程持续低于 AdaGrad——这正是「分母不再无止境增长、有效学习率不衰减到零」的直接体现。但见表 7，这种优化速度上的优势并不总能转化为泛化：在三层 CNN 上 RMSProp 反而低了 1.3 个百分点。模型越深（VGG-13），EMA 的收益越明显（+5.5 个百分点），因为深层网络的训练更长、AdaGrad 的学习率衰减问题也更严重。</p>

<p><strong>（三）动量的净效应：Nesterov 减去 SGD。</strong></p>

<figure>${agmGrid("Analysis_3_Impact_of_Momentum")}
<figcaption>图 7 · 动量的作用：Nesterov（动量 0.9）与 SGD 的对比。引自当年报告，未经修改。</figcaption></figure>

<table>
  <caption>表 8 · 最终测试准确率：Nesterov（0.9）与 SGD</caption>
  <thead><tr><th>优化器</th><th>MLP / MNIST</th><th>CNN / CIFAR-10</th><th>VGG-13 / CIFAR-10</th></tr></thead>
  <tbody>
    <tr><td>SGD</td><td>91.82%</td><td>50.64%</td><td>52.68%</td></tr>
    <tr><td>Nesterov 0.9</td><td><strong>97.62%</strong></td><td><strong>72.91%</strong></td><td><strong>66.02%</strong></td></tr>
  </tbody>
</table>

<p>如图 7 所示，动量带来的加速与自适应梯度带来的加速在曲线形态上并不相同：动量让损失下降得更「顺滑」，而自适应梯度让它下降得更「陡」。见表 8，在三层 CNN 上动量的收益（+22.3 个百分点）甚至超过自适应梯度（+19.3 个百分点）。</p>

<p><strong>（四）两条路线合流：Adam。</strong></p>

<figure>${agmGrid("Analysis_4_Joint_Impact")}
<figcaption>图 8 · 联合影响：Adam 与 RMSProp、Nesterov、SGD 的对比。引自当年报告，未经修改。</figcaption></figure>

<table>
  <caption>表 9 · 最终测试准确率：联合影响</caption>
  <thead><tr><th>优化器</th><th>MLP / MNIST</th><th>CNN / CIFAR-10</th><th>VGG-13 / CIFAR-10</th></tr></thead>
  <tbody>
    <tr><td>Adam</td><td><strong>98.32%</strong></td><td>70.15%</td><td><strong>74.61%</strong></td></tr>
    <tr><td>RMSProp</td><td>98.29%</td><td>68.65%</td><td>73.61%</td></tr>
    <tr><td>Nesterov 0.9</td><td>97.62%</td><td><strong>72.91%</strong></td><td>66.02%</td></tr>
    <tr><td>SGD</td><td>91.82%</td><td>50.64%</td><td>52.68%</td></tr>
  </tbody>
</table>

<p>如图 8 所示，Adam 的训练损失在三个任务上都是最低或接近最低的——它<strong>优化得最快</strong>。但见表 9，在三层 CNN 上它的测试准确率却输给了只有动量的 Nesterov（70.15% vs 72.91%）。这正是「训练损失低 ≠ 泛化好」的经典表现：Adam 找到的极小点更尖锐，而带动量的 SGD 倾向于停在更平坦的盆地里。</p>

<h3 class="section-sub"><span class="hnum">5.3</span> 定量对照</h3>

<p>把六个优化器在同一动量系数（0.9）下并列，见表 10。</p>

<figure>${agmGrid("Analysis_5_Comprehensive_Comparison")}
<figcaption>图 9 · 六个优化器的综合对比（动量系数 0.9）。引自当年报告，未经修改。</figcaption></figure>

<table>
  <caption>表 10 · 六个优化器的综合对比（动量系数 0.9）</caption>
  <thead><tr><th>优化器</th><th>MLP / MNIST</th><th>CNN / CIFAR-10</th><th>VGG-13 / CIFAR-10</th></tr></thead>
  <tbody>
    <tr><td>SGD</td><td>91.82%</td><td>50.64%</td><td>52.68%</td></tr>
    <tr><td>AdaGrad</td><td>97.77%</td><td>69.98%</td><td>68.11%</td></tr>
    <tr><td>RMSProp</td><td>98.29%</td><td>68.65%</td><td>73.61%</td></tr>
    <tr><td>Adam</td><td><strong>98.32%</strong></td><td>70.15%</td><td><strong>74.61%</strong></td></tr>
    <tr><td>Polyak 0.9</td><td>97.64%</td><td><strong>73.00%</strong></td><td>65.75%</td></tr>
    <tr><td>Nesterov 0.9</td><td>97.62%</td><td>72.91%</td><td>66.02%</td></tr>
  </tbody>
</table>

<p>如图 9 与表 10 所示，<strong>没有任何一个优化器在三个任务上全胜</strong>。Adam 在 MNIST 与 VGG-13 上最好，而在三层 CNN 上是两个纯动量方法领先。图 12 把三个任务末段（第 80–100 轮）的曲线放大，可以看清这些百分点级别的差距。</p>

<figure><div class="frames">
  ${srcImg(AGM_DIR + "1-1.png", 1936, 1204, "MLP / MNIST 末段放大：训练损失")}
  ${srcImg(AGM_DIR + "1-2.png", 1912, 1212, "MLP / MNIST 末段放大：验证准确率")}
  ${srcImg(AGM_DIR + "2-1.png", 1968, 1236, "三层 CNN / CIFAR-10 末段放大：训练损失")}
  ${srcImg(AGM_DIR + "2-2.png", 1904, 1224, "三层 CNN / CIFAR-10 末段放大：验证准确率")}
  ${srcImg(AGM_DIR + "3-1.png", 1928, 1242, "VGG-13 / CIFAR-10 末段放大：训练损失")}
  ${srcImg(AGM_DIR + "3-2.png", 1954, 1204, "VGG-13 / CIFAR-10 末段放大：验证准确率")}
</div>
<figcaption>图 10 · 第 80–100 轮的局部放大（三行分别为 MLP / MNIST、三层 CNN / CIFAR-10、VGG-13 / CIFAR-10）。引自当年报告，未经修改。</figcaption></figure>

<p>如图 10 所示，MNIST 上 Adam 与 RMSProp 的两条曲线几乎重合（98.32% vs 98.29%，差 0.03 个百分点），这一差距远小于单次训练的随机波动，不足以支撑「Adam 优于 RMSProp」的结论。</p>

<h2 class="section-title"><span class="hnum">6</span> 消融与对比实验</h2>

<p>主对比中两个动量方法一律取教科书默认的 0.9。本节把动量系数当作独立变量扫描，设计见表 11。</p>

<table>
  <caption>表 11 · 动量系数扫描的实验设计</caption>
  <thead><tr><th>条件</th><th>变动的超参</th><th>其余变量</th><th>检验目标</th></tr></thead>
  <tbody>
    <tr><td>Polyak 动量</td><td>β ∈ {0.5, 0.7, 0.9, 0.95, 0.99}</td><td>学习率、轮数、批大小、种子、模型全部固定</td><td>惯性大小对重球法的影响</td></tr>
    <tr><td>Nesterov 动量</td><td>β ∈ {0.5, 0.7, 0.9, 0.95, 0.99}</td><td>同上</td><td>惯性大小对前瞻法的影响</td></tr>
  </tbody>
</table>

<figure>${agmGrid("Analysis_5_Polyak_Momentum")}
<figcaption>图 11 · Polyak 动量系数扫描。引自当年报告，未经修改。</figcaption></figure>

<table>
  <caption>表 12 · 最终测试准确率：Polyak 动量系数扫描</caption>
  <thead><tr><th>动量系数</th><th>MLP / MNIST</th><th>CNN / CIFAR-10</th><th>VGG-13 / CIFAR-10</th></tr></thead>
  <tbody>
    <tr><td>0.5</td><td>93.75%</td><td>62.34%</td><td>59.15%</td></tr>
    <tr><td>0.7</td><td>95.19%</td><td>69.44%</td><td>60.12%</td></tr>
    <tr><td>0.9</td><td>97.64%</td><td>73.10%</td><td>65.04%</td></tr>
    <tr><td>0.95</td><td>97.94%</td><td>74.02%</td><td>68.32%</td></tr>
    <tr><td>0.99</td><td><strong>98.06%</strong></td><td><strong>76.30%</strong></td><td><strong>74.83%</strong></td></tr>
  </tbody>
</table>

<figure>${agmGrid("Analysis_6_Nesterov_Momentum")}
<figcaption>图 12 · Nesterov 动量系数扫描。引自当年报告，未经修改。</figcaption></figure>

<table>
  <caption>表 13 · 最终测试准确率：Nesterov 动量系数扫描</caption>
  <thead><tr><th>动量系数</th><th>MLP / MNIST</th><th>CNN / CIFAR-10</th><th>VGG-13 / CIFAR-10</th></tr></thead>
  <tbody>
    <tr><td>0.5</td><td>93.73%</td><td>62.26%</td><td>57.07%</td></tr>
    <tr><td>0.7</td><td>95.19%</td><td>69.89%</td><td>60.98%</td></tr>
    <tr><td>0.9</td><td>97.62%</td><td>73.08%</td><td>66.43%</td></tr>
    <tr><td>0.95</td><td>97.94%</td><td>74.27%</td><td>70.11%</td></tr>
    <tr><td>0.99</td><td><strong>98.05%</strong></td><td><strong>75.34%</strong></td><td><strong>78.17%</strong></td></tr>
  </tbody>
</table>

<p>如图 11 与图 12 所示，两种动量在扫描下的行为几乎完全一致，且都是<strong>单调递增</strong>：动量系数越大越好，在测到的最大值 0.99 处仍未见拐点。见表 12，Polyak 在 VGG-13 上从 β = 0.5 提到 β = 0.99 提升了 15.7 个百分点；见表 13，Nesterov 在同一区间提升了 21.1 个百分点——<strong>这一提升幅度超过了「换一个优化器」所能带来的任何差距</strong>。</p>

<p>值得注意的是，β = 0.9 时 Polyak 与 Nesterov 在 VGG-13 上分别只有 65.75% 与 66.02%，均低于 Adam 的 74.61%；把 β 提到 0.99 后二者变为 74.83% 与 78.17%，双双反超。<strong>「Adam 优于带动量的 SGD」这一常见印象，在本实验中完全是动量系数没调好造成的。</strong>把最优动量代回综合表，得到表 14。</p>

<table>
  <caption>表 14 · 最优动量设置下的最终对比</caption>
  <thead><tr><th>优化器</th><th>MLP / MNIST</th><th>CNN / CIFAR-10</th><th>VGG-13 / CIFAR-10</th></tr></thead>
  <tbody>
    <tr><td>SGD</td><td>91.82%</td><td>50.64%</td><td>52.68%</td></tr>
    <tr><td>AdaGrad</td><td>97.77%</td><td>69.98%</td><td>68.11%</td></tr>
    <tr><td>RMSProp</td><td>98.29%</td><td>68.65%</td><td>73.61%</td></tr>
    <tr><td>Adam</td><td><strong>98.32%</strong></td><td>70.15%</td><td>74.61%</td></tr>
    <tr><td>Polyak 0.99</td><td>98.06%</td><td><strong>76.30%</strong></td><td>74.83%</td></tr>
    <tr><td>Nesterov 0.99</td><td>98.05%</td><td>75.34%</td><td><strong>78.17%</strong></td></tr>
  </tbody>
</table>

<p>见表 14，调好动量之后，两个 CIFAR-10 任务上的冠军都换成了纯动量方法。这与 Wilson 等人（2017）的结论一致：自适应方法收敛更快，但调好的带动量 SGD 泛化更好。</p>

<h2 class="section-title"><span class="hnum">7</span> 局限性</h2>

<ul>
  <li><strong>统一学习率使原生 SGD 处于不利位置。</strong>1e-3 是 Adam 的常用默认值；CIFAR-10 上 SGD 的常用初始学习率是 0.1 量级，相差两个数量级。因此本实验中 SGD 那一行的低分，<strong>主要反映的是「SGD 在这个学习率下走得太慢」，而不是「SGD 这个优化器不行」</strong>。把这个设定读作「不给 SGD 调学习率的代价」是恰当的；读作「SGD 劣于自适应方法」则是错的。Wilson 等人（2017）明确指出，所有方法（含自适应方法）都需要同等程度的学习率调节。</li>
  <li><strong>单次训练，无种子重复。</strong>每个「优化器 × 模型」组合只跑了一次。表 10 中 Adam 与 RMSProp 在 MNIST 上 0.03 个百分点的差距、Polyak 与 Nesterov 在 β = 0.9 时 0.09 个百分点的差距，都落在种子噪声的量级内，不能据此排序。要下这类结论，每组至少需要三个随机种子并报告 mean ± std。</li>
  <li><strong>VGG-13 在 100 轮内未收敛。</strong>SGD 与 AdaGrad 的训练损失在第 100 轮仍在明显下降，它们的最终数字同时被「优化器」与「轮数不足」两个因素决定。</li>
  <li><strong>动量扫描在边界处截断。</strong>两种动量都在 β = 0.99（测到的最大值）处取得最优，曲线未见拐点。真正的最优值可能在 0.99 与 1.0 之间，本实验无法分辨。</li>
  <li><strong>无数据增强、无标准化。</strong>CIFAR-10 上不做随机裁剪与翻转，导致所有优化器的绝对准确率都远低于该数据集的常见水平（现代 ResNet 可达 95% 以上）。这不影响优化器之间的<em>相对</em>比较，但意味着表中的绝对数字不可与文献直接对照。</li>
  <li><strong>参数量记载有误。</strong>当年报告称三层 CNN 约 1.2M 参数，实测为 1,475,266（偏低 23%）；VGG-13 称约 9.2M，实测 9,672,778。原始写法保留在表 3 右列。</li>
  <li><strong>逐轮日志未落盘。</strong>当年只保存了渲染好的曲线图（48 张，全部保留于本页），没有保存数值日志，因此本页无法提供可交互的曲线，也无法计算任何末段统计量。</li>
  <li><strong>没有定性分析。</strong>当年未保存被错分的样本或任何可视化产物，故本报告没有「定性分析」一节。</li>
</ul>

<h2 class="section-title"><span class="hnum">8</span> 结论与未来工作</h2>

<p>三条结论：</p>

<ol>
  <li><strong>自适应梯度与动量是两条互补的路线，各自都能大幅超越原生 SGD</strong>，但在本实验的统一学习率设定下，这一「大幅」中有相当部分是 SGD 学习率过小造成的。</li>
  <li><strong>没有一个优化器在所有任务上全胜。</strong>简单任务（MNIST）上 Adam 略优；复杂任务（CIFAR-10）上调好动量系数的 Polyak 与 Nesterov 反超 Adam。</li>
  <li><strong>动量系数是被严重低估的超参。</strong>把它从默认的 0.9 调到 0.99，在 VGG-13 上带来 21.1 个百分点的提升，远超换优化器的收益。「先选优化器再调超参」的常规顺序在这里被颠倒了：<strong>调超参比选优化器更值钱。</strong></li>
</ol>

<p>直接的未来工作是给每个优化器单独调学习率，把「优化器的差异」与「学习率是否合适」这两个混杂因素分开；以及每组补齐三个随机种子，使百分点级别的排序具备统计意义。学习率如何随训练变化的问题，见<a href="#/optimization/init-lr-schedule">初始化与学习率调度</a>。</p>

<h2 class="section-title appendix">附录 · 关于本报告</h2>

<p><strong>理论深度。</strong>第 2 节只给出理解对照设计所必需的定性机制，不推导 AdaGrad 的后悔界或 Adam 的收敛性。</p>

<p><strong>数据来源。</strong>当年的原始报告归档在 <code>sources/adaptive-gradient-momentum/2025_10_09_Study_On_Adaptive_Gradient_and_Momentum.pdf</code>（22 页），其 LaTeX 源码归档在同目录 <code>CS130_project_2_main.tex</code>。本页图 5 至图 12 中的 48 张图像全部是当年生成的原图（3000×1950，末段放大图约 1900×1200），文件名保留了原始的 <code>Analysis_&lt;n&gt;_&lt;topic&gt;&lt;model&gt;_&lt;metric&gt;</code> 语义，未经任何裁剪或重绘。表 6 至表 14 的全部数字逐个转写自该 PDF 的 Table 3–Table 10。表 3 中的实测参数量由本站用 <code>rl-notes</code> 仓库保存的原始模型代码重新计算。当年的训练代码见 <code>github.com/jeffliulab/CIFAR10</code>。</p>

<p><strong>本站所做的补充。</strong>三个模型的实测参数量（表 3）、图 3 与图 4 的层序列图、以及第 7 节关于统一学习率的方法学讨论，均为本站新增，当年报告中没有。所有原始数字与图像一字未删。</p>

<p><strong>参考文献。</strong></p>
<ol class="refs">
  <li>J. Duchi, E. Hazan, Y. Singer. Adaptive subgradient methods for online learning and stochastic optimization. <em>JMLR</em>, 12:2121–2159, 2011.</li>
  <li>T. Tieleman, G. Hinton. Lecture 6.5 — RMSProp. <em>COURSERA: Neural Networks for Machine Learning</em>, 2012.</li>
  <li>D. P. Kingma, J. Ba. Adam: A method for stochastic optimization. <em>ICLR</em>, 2015. <a href="https://arxiv.org/abs/1412.6980">arXiv:1412.6980</a></li>
  <li>B. T. Polyak. Some methods of speeding up the convergence of iteration methods. <em>USSR Computational Mathematics and Mathematical Physics</em>, 4(5):1–17, 1964.</li>
  <li>Y. Nesterov. A method of solving a convex programming problem with convergence rate O(1/k²). <em>Soviet Mathematics Doklady</em>, 27:372–376, 1983.</li>
  <li>A. C. Wilson, R. Roelofs, M. Stern, N. Srebro, B. Recht. The marginal value of adaptive gradient methods in machine learning. <em>NeurIPS</em>, 2017. <a href="https://arxiv.org/abs/1705.08292">arXiv:1705.08292</a></li>
  <li>K. Simonyan, A. Zisserman. Very deep convolutional networks for large-scale image recognition. <em>ICLR</em>, 2015. <a href="https://arxiv.org/abs/1409.1556">arXiv:1409.1556</a></li>
</ol>
`;

/* ===================== 初始化与学习率调度 ===================== */
var ILS = "optimization/init-lr-schedule/";
window.DL_CONTENT["optimization/init-lr-schedule"] = `
<h1 class="page-h1">初始化与学习率调度</h1>
<p class="dek abstract"><strong>摘要：</strong>本实验把训练开始<em>之前</em>的一个选择（权重初始化）与训练进行<em>之中</em>的一个选择（学习率调度）分别拿出来做对照。初始化实验在 VGG-19 上比较 Kaiming 与 Xavier 两族方法：结果是二元的——Kaiming 正常训练（测试准确率 30.88%），Xavier 完全失效（1.96%，恰为 50 类数据集的随机猜测水平），网络一步都没学动。学习率调度实验在 ResNet-34 上比较五种调度器：CyclicLR 以 69.45% 大幅领先常数学习率基线的 60.12%，提升 9.33 个百分点，远超其余三种调度器不到 2 个百分点的收益。两个结论合起来说明：初始化是一道通过/不通过的闸门，而学习率调度是一个可以持续榨取收益的旋钮。</p>
<div class="meta" data-exp-tags></div>

<table>
  <caption>表 1 · 实验概要</caption>
  <tbody>
    <tr><td class="k">状态</td><td>已完成（2025-10-27，未重跑——本机没有该数据集）</td></tr>
    <tr><td class="k">数据集</td><td>ImageNet-50（ImageNet 的 50 类子集）</td></tr>
    <tr><td class="k">技术路线</td><td>优化研究（两组独立的单变量对照）</td></tr>
    <tr><td class="k">任务类型</td><td>五十类图像分类</td></tr>
    <tr><td class="k">数据配置</td><td>自定义划分（按 75% / 15% / 10% 切成训练 / 验证 / 测试，随机种子 42）</td></tr>
    <tr><td class="k">模型</td><td>VGG-19（初始化实验）· ResNet-34（学习率调度实验）</td></tr>
    <tr><td class="k">参数量</td><td>未记录（当年未提交模型代码之外的检查点，无法实测）</td></tr>
    <tr><td class="k">训练轮数</td><td>VGG-19：50 轮 × 4 种初始化 · ResNet-34：100 轮 × 5 种调度器</td></tr>
    <tr><td class="k">训练耗时</td><td>未记录</td></tr>
    <tr><td class="k">优化器</td><td>VGG-19：SGD(lr=1e-2, 动量 0.9, 权重衰减 5e-4) · ResNet-34：Adam(lr=5e-3)</td></tr>
    <tr><td class="k">最终指标</td><td>初始化最优 30.88%（Kaiming Normal）· 调度最优 69.45%（CyclicLR）</td></tr>
  </tbody>
</table>

<figure>${heroFlowSVG({ data: "ImageNet-50", model: "VGG-19 / ResNet-34", objective: "交叉熵", xDim: "ℝ³ˣᴴˣᵂ", yDim: "ℝ⁵⁰" })}
<figcaption>图 1 · 方法总览。本实验不改动数据、模型与损失，只改动两处：参数 θ 的<em>初值</em>（训练开始前），以及梯度下降步长 η 随轮数变化的<em>规律</em>（训练进行中）。</figcaption></figure>

<h2 class="section-title"><span class="hnum">1</span> 背景与问题定义</h2>

<p class="lead">深层网络的训练能否启动，取决于随机初值是否让信号在几十层之间既不衰减也不爆炸；训练能走多远，则取决于步长如何随时间安排。</p>

<figure>${dataShapeSVG({ id: "in50", sample: "ImageNet 彩色图（缩放到固定尺寸）", tensor: "x ∈ ℝ^(B×3×H×W)", tensorDesc: "批 × 通道 × 高 × 宽", label: "y ∈ 𝒴", labelDesc: "|𝒴| = 50 类", note: "预处理仅 ToTensor()；划分 75% / 15% / 10%，随机种子 42。五十类的随机猜测水平为 2%。" })}
<figcaption>图 2 · 数据形状示意。ImageNet-50 是 ImageNet 的五十类子集，随机猜测的准确率为 1/50 = 2%——这个数字在第 5 节会成为判定「网络是否学到了任何东西」的判据。</figcaption></figure>

<p>如图 2 所示，三个要素：</p>

<ul>
  <li><strong>数据</strong>：五十类自然图像，以 <code>ImageFolder</code> 目录形式组织，仅做 <code>ToTensor()</code>。类别数远多于 CIFAR-10，单类样本数远少于完整 ImageNet，因此绝对准确率天然不高。</li>
  <li><strong>模型</strong>：两个都是「深」网络。VGG-19 是 19 层的纯堆叠卷积网络，没有残差连接，信号必须逐层穿过 ReLU；ResNet-34 有残差连接，梯度可以走捷径。因果直觉链是「初值的方差 → 每层输出的方差 → 逐层相乘后的信号尺度 → 梯度能否传回浅层」。没有残差连接的 VGG-19 对这条链最敏感，正是检验初始化的理想载体。</li>
  <li><strong>目标</strong>：在两个独立的单变量实验中，各找出最好的那一个选择。</li>
</ul>

<table>
  <caption>表 2 · 问题的形式化定义</caption>
  <tbody>
    <tr><td class="k">输入空间 𝒳</td><td>[0, 1]<sup>3×H×W</sup>，三通道彩色图</td></tr>
    <tr><td class="k">输出空间 𝒴</td><td>50 个互斥类别</td></tr>
    <tr><td class="k">假设空间 ℋ</td><td>VGG-19 或 ResNet-34 的参数空间</td></tr>
    <tr><td class="k">损失 ℒ</td><td>交叉熵</td></tr>
    <tr><td class="k">评价指标</td><td>测试准确率与测试损失</td></tr>
    <tr><td class="k">被比较的对象</td><td>实验一：θ<sub>0</sub> 的抽样分布；实验二：η(t) 的函数形式</td></tr>
  </tbody>
</table>

<p>见表 2，两个实验各自只动一个对象，其余全部固定。</p>

<h2 class="section-title"><span class="hnum">2</span> 理论基础</h2>

<p><strong>接入学习框架。</strong>梯度下降从一个随机点 θ<sub>0</sub> 出发，沿着由步长序列 η(t) 调制的负梯度方向移动。经验风险最小化只规定了要往哪走，没有规定从哪出发、每步走多远——这两件事恰恰决定了能不能走、能走多好。</p>

<p><strong>初始化的方法谱系。</strong>若每层权重的方差取得太小，前向信号逐层衰减，深层的输出趋于零、梯度趋于零；取得太大则逐层放大直至溢出。<strong>Xavier 初始化</strong>（Glorot &amp; Bengio, 2010）按「输入维与输出维的平均值」缩放方差，其推导<strong>假定激活函数在原点附近是线性的</strong>——这对 tanh 成立，对 ReLU 不成立。<strong>Kaiming 初始化</strong>（He et al., 2015）注意到 ReLU 把一半的输入置零、使输出方差减半，于是把方差加倍来补偿。二者又各有均匀分布与正态分布两个变体，方差相同、形状不同。</p>

<p><strong>学习率调度的方法谱系。</strong>常数学习率要在「早期收敛快」与「后期能精细收敛」之间二选一。调度器让 η 随轮数变化以兼顾二者，可分为两类：<em>单调衰减类</em>——ExponentialLR 每轮乘一个常数因子，MultiStepLR 在预设的里程碑处除以 10；<em>周期类</em>——CyclicLR 让 η 在上下界之间三角波往返，CosineAnnealingWarmRestarts 让 η 沿余弦曲线降到底后突然重启。周期类的动机是：偶尔把学习率抬高可以把参数踢出尖锐的局部极小点，落入更平坦的盆地。</p>

<p><strong>选型依据。</strong>初始化实验选 VGG-19 而非 ResNet-34，是因为残差连接本身就提供了一条不经过权重矩阵的梯度通路，会掩盖初始化的影响；纯堆叠的 VGG-19 才能把这个影响暴露出来。调度实验反过来选 ResNet-34，是因为需要一个「无论怎么调度都能训得动」的稳定载体，否则分不清是调度器不好还是网络根本没训起来。</p>

<h2 class="section-title"><span class="hnum">3</span> 实验框架</h2>

<h3 class="section-sub"><span class="hnum">3.1</span> 网络结构</h3>

<p>两个模型都是文献中的标准结构，此处不重绘层序列图。VGG-19 由 16 个 3×3 卷积层与 3 个全连接层构成，激活一律为 ReLU，层间无归一化、无残差连接——这使它成为深层信号传播问题的放大镜。ResNet-34 由 33 个卷积层与 1 个全连接层构成，组织为 16 个残差块，每块含一条恒等捷径。</p>

<p>当年的实验只提交了模型定义代码、未提交检查点，因此本站<strong>无法给出实测参数量</strong>，表 1 中该行写「未记录」而非填入文献中的近似值。</p>

<h3 class="section-sub"><span class="hnum">3.2</span> 数据与预处理</h3>

<table>
  <caption>表 3 · 数据划分</caption>
  <thead><tr><th>划分</th><th>比例</th><th>用途</th></tr></thead>
  <tbody>
    <tr><td>训练集</td><td>75%</td><td>计算梯度、更新参数</td></tr>
    <tr><td>验证集</td><td>15%</td><td>逐轮监控泛化</td></tr>
    <tr><td>测试集</td><td>10%</td><td>训练结束后评估一次</td></tr>
  </tbody>
</table>

<p>见表 3，划分随机种子固定为 42，批大小 128，预处理仅 <code>ToTensor()</code>。当年报告未记录 ImageNet-50 的绝对样本数，本站不予推测。</p>

<h3 class="section-sub"><span class="hnum">3.3</span> 目标函数与优化器</h3>

<p>两组实验的损失同为交叉熵，但优化器不同，因为它们的<strong>唯一变量</strong>不同。</p>

<div class="plist">
${pr("实验一 · 唯一变量", "初始化方法 ∈ {Kaiming Normal, Kaiming Uniform, Xavier Normal, Xavier Uniform}", "四者张成「方差公式 × 分布形状」的 2×2 设计，可分别读出两个因子的主效应。")}
${pr("实验一 · 优化器", "SGD(lr = 1e-2, 动量 = 0.9, 权重衰减 = 5e-4)", "VGG-19 上的常规配置。搭配 ReduceLROnPlateau(factor=0.1, patience=5)，使「训不动」不能归咎于学习率没有下调的机会。")}
${pr("实验一 · 轮数", "50", "足以区分「学到东西」与「一步没动」这两种结局。")}
${pr("实验二 · 唯一变量", "调度器 ∈ {Constant, Exponential, MultiStep, Cyclic, CosineAnnealingWarmRestarts}", "覆盖单调衰减与周期两大类。")}
${pr("实验二 · 优化器", "Adam(lr = 5e-3)，初始化固定为 Kaiming Uniform", "初始化必须固定，否则两个变量混杂。lr = 5e-3 是各调度器的共同初始学习率。")}
${pr("实验二 · 调度器超参", "ExponentialLR γ = 0.95 · MultiStepLR 里程碑 [40, 60, 80]、γ = 0.1 · CosineAnnealingWarmRestarts T₀ = 10、T_mult = 3", "取自当年源码；CyclicLR 的上下界当年未记录。")}
${pr("实验二 · 轮数", "100", "让周期类调度器至少完成两个完整周期。")}
</div>

<h3 class="section-sub"><span class="hnum">3.4</span> 训练与验证协议</h3>

<p>两组实验均不做早停，训满预设轮数；报告的测试指标取自最后一轮的模型。验证集只用于逐轮监控，以及实验一中 <code>ReduceLROnPlateau</code> 的触发信号。测试集在训练中从未被使用。每种条件只训练一次。</p>

<h3 class="section-sub"><span class="hnum">3.5</span> 训练流程</h3>

<p>标准的监督训练循环：取批、前向、算交叉熵、反向、更新。实验二在每轮末额外调用一次调度器的 <code>step()</code>，按第 2 节所述的函数形式更新下一轮的学习率。</p>

<h3 class="section-sub"><span class="hnum">3.6</span> 环境与实验设置</h3>

<div class="plist">
${kv("硬件", "Tufts HPC 集群 GPU 节点（型号未记录）")}
${kv("框架", "PyTorch（版本未记录）")}
${kv("初始化实现", "torch.nn.init.{kaiming_normal_, kaiming_uniform_, xavier_normal_, xavier_uniform_}")}
${kv("调度器实现", "torch.optim.lr_scheduler.{ConstantLR, ExponentialLR, MultiStepLR, CyclicLR, CosineAnnealingWarmRestarts}")}
${kv("随机种子", "42（数据划分）")}
${kv("源码", "<code>rl-notes</code> 仓 <code>docs/deep_learning/programming/3_Initialization_and_LR_Scheduler/</code>")}
</div>

<h2 class="section-title"><span class="hnum">4</span> 实验结果</h2>

<p>当年的训练脚本未把逐轮数值日志落盘，只保存了渲染好的曲线图，因此本页无法提供可交互曲线；图 3 至图 8 为当年报告中的原图，一张不少地保留。</p>

<p><strong>实验一的结果是二元的</strong>：两种 Kaiming 变体都把测试准确率推到 29%–31%，两种 Xavier 变体都停在 1.96%——即五十类的随机猜测水平 2.0%。<strong>实验二的结果是连续的</strong>：五种调度器的测试准确率从 60.12% 到 69.45% 单调排开。</p>

<h2 class="section-title"><span class="hnum">5</span> 实验分析</h2>

<h3 class="section-sub"><span class="hnum">5.1</span> 学习过程分阶段</h3>

<figure><div class="frames">
  ${srcImg(ILS + "init-p02-01.png", 1952, 1211, "Xavier Normal 与 Kaiming Normal 的训练损失")}
  ${srcImg(ILS + "init-p02-02.png", 1952, 1211, "Xavier Normal 与 Kaiming Normal 的验证准确率")}
</div>
<figcaption>图 3 · Xavier Normal 与 Kaiming Normal 在 VGG-19 上的训练损失与验证准确率。引自当年报告第 2 页 §1.1（见附录数据来源），未经修改。</figcaption></figure>

<p>如图 3 所示，Kaiming Normal 的训练损失从第一轮起就迅速下降、验证准确率稳步爬升到 30% 以上；Xavier Normal 的两条曲线都是<strong>水平直线</strong>——损失不降，准确率不动。这不是「学得慢」，而是<strong>一步也没学动</strong>：五十层深度上，Xavier 的方差公式在 ReLU 下让信号逐层衰减，梯度传回浅层时已经接近零。</p>

<h3 class="section-sub"><span class="hnum">5.2</span> 辅助曲线互证</h3>

<figure><div class="frames">
  ${srcImg(ILS + "init-p02-03.png", 1993, 1211, "Kaiming Uniform 与 Kaiming Normal 的训练损失")}
  ${srcImg(ILS + "init-p02-04.png", 1993, 1211, "Kaiming Uniform 与 Kaiming Normal 的验证准确率")}
</div>
<figcaption>图 4 · 分布形状的影响：Kaiming Uniform 与 Kaiming Normal。引自当年报告第 2 页 §1.2，未经修改。</figcaption></figure>

<p>如图 4 所示，一旦方差公式正确，均匀分布与正态分布之间的差别就很小——两条曲线几乎重叠，最终测试准确率相差 1.9 个百分点。<strong>这一对照恰好证明了失败的原因是方差公式而非分布形状</strong>：如果 Xavier 的失效源于「分布形状不对」，那么把 Kaiming 从正态换成均匀也应当造成灾难性后果，而事实并非如此。</p>

<p>需要指出图 3 与图 4 中一个反直觉的细节：Kaiming Uniform 的<strong>测试损失（11.07）反而远高于 Xavier（3.91）</strong>，尽管前者准确率是 28.98%、后者只有 1.96%。原因是 Xavier 的网络输出接近均匀分布，交叉熵约为 ln 50 ≈ 3.91——它<strong>什么也没学到，但也从不自信地犯错</strong>；而训练成功的网络会给出高置信度的预测，一旦分错就贡献很大的损失。<strong>因此在这个实验里，测试损失是一个具有误导性的指标，必须与准确率一起读。</strong></p>

<h3 class="section-sub"><span class="hnum">5.3</span> 定量对照</h3>

<figure><div class="frames">
  ${srcImg(ILS + "init-p03-05.png", 1533, 1532, "四种初始化的最终测试准确率")}
  ${srcImg(ILS + "init-p03-06.png", 1533, 1532, "四种初始化的最终测试损失")}
</div>
<figcaption>图 5 · 四种初始化方法的最终测试性能。引自当年报告第 3 页 §1.3，未经修改。</figcaption></figure>

<table>
  <caption>表 4 · VGG-19 上四种初始化的最终测试性能</caption>
  <thead><tr><th>初始化方法</th><th>测试准确率</th><th>测试损失</th><th>是否学到东西</th></tr></thead>
  <tbody>
    <tr><td>Kaiming Normal</td><td><strong>30.88%</strong></td><td>7.4210</td><td>是</td></tr>
    <tr><td>Kaiming Uniform</td><td>28.98%</td><td>11.0686</td><td>是</td></tr>
    <tr><td>Xavier Uniform</td><td>1.96%</td><td>3.9130</td><td><strong>否</strong>（= 随机猜测）</td></tr>
    <tr><td>Xavier Normal</td><td>1.96%</td><td>3.9130</td><td><strong>否</strong>（= 随机猜测）</td></tr>
  </tbody>
</table>

<p>如图 5 与表 4 所示，两个 Xavier 变体的测试准确率与测试损失<strong>逐位相同</strong>（1.96% / 3.9130），这本身就是网络未曾更新过任何有效参数的旁证——两次不同的随机初始化落到了同一个「什么都没学」的解上。</p>

<p><strong>与文献的对照。</strong>1.96% 与本数据集的随机猜测水平 1/50 = 2.00% 相差 0.04 个百分点，在测试集样本数有限时属于同一水平。这一结果与 He 等人（2015）的理论完全一致：Xavier 的推导假设激活是线性的，对 ReLU 不成立；深层 ReLU 网络中信号方差逐层指数衰减，该文明确报告了 30 层网络在 Xavier 初始化下「完全停滞」。VGG-19 的深度与之相当，且没有残差连接可以救场。<strong>本实验的结论无需修正。</strong></p>

<h2 class="section-title"><span class="hnum">6</span> 消融与对比实验</h2>

<p>第二组实验以「淘汰赛」的方式在五种调度器之间做两两对照，设计见表 5。</p>

<table>
  <caption>表 5 · 学习率调度器对比实验的设计</caption>
  <thead><tr><th>轮次</th><th>对阵</th><th>其余变量</th><th>检验目标</th></tr></thead>
  <tbody>
    <tr><td>第一轮</td><td>ExponentialLR vs MultiStepLR</td><td>模型、初始化、优化器、种子、轮数全部固定</td><td>单调衰减类内部的优劣</td></tr>
    <tr><td>第二轮</td><td>CyclicLR vs CosineAnnealingWarmRestarts</td><td>同上</td><td>周期类内部的优劣</td></tr>
    <tr><td>决赛</td><td>ConstantLR vs 两轮胜者</td><td>同上</td><td>调度是否真的优于不调度</td></tr>
  </tbody>
</table>

<figure><div class="frames">
  ${srcImg(ILS + "init-p04-07.png", 1756, 1211, "ExponentialLR 与 MultiStepLR 的训练损失")}
  ${srcImg(ILS + "init-p04-08.png", 1755, 1211, "ExponentialLR 与 MultiStepLR 的验证准确率")}
</div>
<figcaption>图 6 · 单调衰减类：ExponentialLR 与 MultiStepLR。引自当年报告第 4 页 §2.1，未经修改。</figcaption></figure>

<figure><div class="frames">
  ${srcImg(ILS + "init-p05-09.png", 2062, 1211, "CyclicLR 与余弦退火的训练损失")}
  ${srcImg(ILS + "init-p05-10.png", 2062, 1211, "CyclicLR 与余弦退火的验证准确率")}
  ${srcImg(ILS + "init-p05-11.png", 1776, 1211, "常数学习率与两位胜者的训练损失")}
  ${srcImg(ILS + "init-p05-12.png", 1769, 1211, "常数学习率与两位胜者的验证准确率")}
</div>
<figcaption>图 7 · 上排为周期类的内部对比（CyclicLR 与余弦退火重启，原报告第 5 页 §2.2），下排为决赛（常数学习率与两位胜者，§2.3）。引自当年报告，未经修改。</figcaption></figure>

<figure><div class="frames">
  ${srcImg(ILS + "init-p06-13.png", 1461, 1532, "五种调度器的最终测试准确率")}
  ${srcImg(ILS + "init-p06-14.png", 1467, 1532, "五种调度器的最终测试损失")}
</div>
<figcaption>图 8 · 五种学习率调度器的最终测试性能。引自当年报告第 6 页 §2.4，未经修改。</figcaption></figure>

<table>
  <caption>表 6 · ResNet-34 上五种学习率调度器的最终测试性能</caption>
  <thead><tr><th>调度器</th><th>测试准确率</th><th>测试损失</th><th>相对基线</th></tr></thead>
  <tbody>
    <tr><td>CyclicLR</td><td><strong>69.45%</strong></td><td>2.1654</td><td><strong>+9.33</strong> 个百分点</td></tr>
    <tr><td>CosineAnnealingWarmRestarts</td><td>62.09%</td><td>3.1062</td><td>+1.97</td></tr>
    <tr><td>MultiStepLR</td><td>61.62%</td><td>2.7977</td><td>+1.50</td></tr>
    <tr><td>ExponentialLR</td><td>60.98%</td><td>2.9458</td><td>+0.86</td></tr>
    <tr><td>ConstantLR（基线）</td><td>60.12%</td><td>3.0683</td><td>+0.00</td></tr>
  </tbody>
</table>

<p>如图 6 所示，MultiStepLR 的验证曲线在第 40、60、80 轮的里程碑处出现三次台阶式跃升，而 ExponentialLR 平滑爬升；两者最终只差 0.64 个百分点。如图 7 上排所示，CyclicLR 的验证准确率随学习率的三角波剧烈震荡，但每个周期的峰值逐次抬高；余弦退火重启则在每次重启后短暂跌落再恢复。如图 8 与表 6 所示，<strong>CyclicLR 以 9.33 个百分点的优势大幅领先</strong>，是其余三种调度器收益（0.86–1.97 个百分点）的四到十倍。</p>

<p>需要注意表 6 中测试损失与测试准确率的排序<strong>并不一致</strong>：MultiStepLR 的准确率高于 ExponentialLR，但损失也更低；而 CosineAnnealing 的准确率排第二，损失却是五者中最高的（3.1062）。这再次印证第 5.2 节的观察——损失与准确率衡量的不是同一件事。</p>

<h2 class="section-title"><span class="hnum">7</span> 局限性</h2>

<ul>
  <li><strong>单次训练，无种子重复。</strong>九种条件各只训练了一次。Kaiming Normal 与 Kaiming Uniform 之间 1.9 个百分点的差距、MultiStepLR 与 ExponentialLR 之间 0.64 个百分点的差距，都无法排除种子噪声。唯一可以确信的结论是那些差距达到数十个百分点的（Kaiming vs Xavier）与接近十个百分点的（CyclicLR vs 基线）。</li>
  <li><strong>CyclicLR 的超参未记录。</strong>它的学习率上下界与周期长度当年未写入报告、代码中也未固定注释。9.33 个百分点的优势有多少来自「周期性」本身、多少来自「上界恰好比 5e-3 更合适」，本实验无法分辨。这是本页最大的未解问题。</li>
  <li><strong>两个实验的优化器不同。</strong>初始化实验用 SGD、调度实验用 Adam，因此两组结论不能直接合并成「先选 Kaiming 再选 CyclicLR 即最优」——它们从未在同一配置下被联合验证过。</li>
  <li><strong>绝对准确率低。</strong>ImageNet-50 上 30%（VGG-19）与 69%（ResNet-34）的准确率远低于该规模数据集的可达水平，原因是无数据增强、无预训练、轮数有限。这不影响组内的相对比较。</li>
  <li><strong>参数量与训练耗时未记录，数据集规模未记录。</strong>当年报告与源码均未留下这些数字，本站不予推测。</li>
  <li><strong>无法重跑。</strong>ImageNet-50 是一个自建的五十类子集，其类别清单与图像文件均未随代码提交，本机也不存在该数据集，因此本实验<strong>不具备复现条件</strong>。恢复它需要 Jeff 提供当年的 <code>imagenet50</code> 目录或其类别清单，已记入 <code>docs/资料缺口.md</code>。</li>
  <li><strong>没有定性分析。</strong>当年未保存任何错分样本或特征可视化，故本报告没有「定性分析」一节。</li>
</ul>

<h2 class="section-title"><span class="hnum">8</span> 结论与未来工作</h2>

<p>两条性质不同的结论：</p>

<ol>
  <li><strong>初始化是一道闸门，不是一个旋钮。</strong>在没有残差连接的深层 ReLU 网络里，用错方差公式的后果不是「差几个百分点」，而是网络完全不学习（1.96% ≈ 随机猜测）。分布形状（均匀 vs 正态）则几乎无关紧要。这条结论与 He 等人（2015）的理论完全吻合，无需修正。</li>
  <li><strong>学习率调度是一个能持续榨取收益的旋钮</strong>，且不同调度器之间的差距很大。周期性调度（CyclicLR，+9.33 个百分点）远优于单调衰减（+0.86 至 +1.50 个百分点）。但这一优势的归因尚不清楚，因为 CyclicLR 的学习率上界本身就是一个未受控的变量。</li>
</ol>

<p>下一步应当做的是：把 CyclicLR 的上下界记录并做扫描，以分离「周期性」与「更高的峰值学习率」这两个混杂因素；并给每个条件补齐至少三个随机种子。归一化层如何进一步改变初始化的重要性，见<a href="#/optimization/transformer-norm-reg">归一化与正则</a>那一篇。</p>

<h2 class="section-title appendix">附录 · 关于本报告</h2>

<p><strong>理论深度。</strong>第 2 节只给出方差传播的定性论证，不推导 Xavier 与 Kaiming 的方差公式。</p>

<p><strong>数据来源。</strong>当年的原始报告归档在 <code>sources/init-lr-schedule/2025_10_27_The_Impact_Of_Initialization_and_Learning_Rate_Scheduling.pdf</code>（7 页）。图 3 至图 8 中的 14 张图像全部由 <code>scripts/extract_figs.py</code> 从该 PDF 中原样抽出（786–886 ppi），文件名 <code>init-pNN-KK.png</code> 保留了来源页码与页内序号。表 4 与表 6 的数字逐个转写自该 PDF 的 Table 1 与 Table 2。实验超参取自 <code>rl-notes</code> 仓库中保存的 <code>resnet34_train.py</code> 与 <code>vgg19_train.py</code>。</p>

<p><strong>同一份工作的另外两份材料。</strong>这项研究还有两个相关的归档件，均保留在 <code>sources/init-lr-schedule/</code>：其一是 <code>2025_11_16_A_Comprehensive_Study_on_Optimization_Strategies.pdf</code>，把本实验与归一化/正则实验合并成一份 20 页的综合报告——它关于归一化的那半边结论已被后续实验推翻，详见<a href="#/optimization/transformer-norm-reg">归一化与正则</a>的「版本与勘误」节；其二是 <code>CS130_project_4_MISLABELED_figures_broken.pdf</code>，文件名标着 Project 4，正文却是本实验（Project 3），且其中所有插图都没有编译进去（图的位置只印出了 PNG 文件名）。两份均原样保留，未作删改。</p>

<p><strong>本站所做的补充。</strong>第 5.2 节关于「测试损失在此实验中具有误导性」的分析、第 5.3 节与 He 等人（2015）的逐条对照、以及第 7 节关于 CyclicLR 归因问题的讨论，均为本站新增。所有原始数字与图像一字未删。</p>

<p><strong>参考文献。</strong></p>
<ol class="refs">
  <li>X. Glorot, Y. Bengio. Understanding the difficulty of training deep feedforward neural networks. <em>AISTATS</em>, 2010.</li>
  <li>K. He, X. Zhang, S. Ren, J. Sun. Delving deep into rectifiers: Surpassing human-level performance on ImageNet classification. <em>ICCV</em>, 2015. <a href="https://arxiv.org/abs/1502.01852">arXiv:1502.01852</a></li>
  <li>K. He, X. Zhang, S. Ren, J. Sun. Deep residual learning for image recognition. <em>CVPR</em>, 2016. <a href="https://arxiv.org/abs/1512.03385">arXiv:1512.03385</a></li>
  <li>K. Simonyan, A. Zisserman. Very deep convolutional networks for large-scale image recognition. <em>ICLR</em>, 2015. <a href="https://arxiv.org/abs/1409.1556">arXiv:1409.1556</a></li>
  <li>L. N. Smith. Cyclical learning rates for training neural networks. <em>WACV</em>, 2017. <a href="https://arxiv.org/abs/1506.01186">arXiv:1506.01186</a></li>
  <li>I. Loshchilov, F. Hutter. SGDR: Stochastic gradient descent with warm restarts. <em>ICLR</em>, 2017. <a href="https://arxiv.org/abs/1608.03983">arXiv:1608.03983</a></li>
</ol>
`;

/* ---------- SVG：Post-LN 与 Pre-LN 的残差块拓扑对比 ----------
 * 这不是层序列图（那类图一律走 DLNet.svg），而是「归一化放在残差加法的哪一侧」的拓扑示意。 */
function normBlockSVG() {
  var s = "";
  function block(x, title, boxes, note) {
    var y = 62;
    s += '<text class="lb" x="' + (x + 96) + '" y="46" text-anchor="middle">' + title + "</text>";
    boxes.forEach(function (b, i) {
      s += '<rect class="nd ' + (b[1] || "io") + '" x="' + x + '" y="' + (y + i * 54) + '" rx="6" width="192" height="38"/>';
      s += '<text class="sb" x="' + (x + 96) + '" y="' + (y + i * 54 + 24) + '" text-anchor="middle">' + b[0] + "</text>";
      if (i) s += '<path class="ar" d="M' + (x + 96) + " " + (y + i * 54 - 16) + " V" + (y + i * 54 - 2) + '" marker-end="url(#mkNB)"/>';
    });
    /* 残差捷径：从块前绕到加法处 */
    var top = y - 14, bot = y + (boxes.length - 1) * 54 - 10;
    s += '<path class="eg" stroke-dasharray="5 4" d="M' + (x - 16) + " " + top + " V" + bot + " H" + (x + 90) + '"/>';
    s += '<text class="sb" x="' + (x - 22) + '" y="' + ((top + bot) / 2) + '" text-anchor="end">残差</text>';
    s += '<text class="sb" x="' + (x + 96) + '" y="' + (y + boxes.length * 54 + 6) + '" text-anchor="middle">' + note + "</text>";
  }
  block(120, "Post-LN（原始 Transformer）",
    [["子层（注意力 / 前馈）"], ["⊕ 残差相加"], ["层归一化", "nd"]],
    "归一化在残差相加之后");
  block(500, "Pre-LN（现代大模型）",
    [["层归一化", "nd"], ["子层（注意力 / 前馈）"], ["⊕ 残差相加"]],
    "归一化在残差分支内部");
  s += '<text class="sb" x="410" y="266" text-anchor="middle">Pre-LN 里存在一条不经过任何归一化的恒等通路，梯度可原样回传；Post-LN 的每一层都要穿过归一化。</text>';
  return '<svg viewBox="0 0 820 284" role="img" aria-label="Post-LN 与 Pre-LN 的残差块拓扑对比">' +
    '<defs><marker id="mkNB" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path class="mk" d="M0 0L10 5L0 10z"/></marker></defs>' +
    s + "</svg>";
}

/* ===================== 归一化与正则 · Pre-LN vs Post-LN ===================== */
var TNR = "optimization/transformer-norm-reg/";
window.DL_CONTENT["optimization/transformer-norm-reg"] = `
<h1 class="page-h1">归一化与正则 · Pre-LN vs Post-LN</h1>
<p class="dek abstract"><strong>摘要：</strong>本实验在 IWSLT2017 法译英任务上，系统考察四个训练稳定性因素对 Transformer 的影响：Dropout、归一化的种类（层归一化与批归一化）、归一化的位置（残差相加之前或之后）、以及学习率预热。结论有三：Dropout 是最关键的正则手段，去掉它 BLEU 从 35.87 跌到 27.68；层归一化远优于批归一化（35.57 vs 16.60），因为序列任务的批内统计量被变长与填充符污染；而学习率预热是否必需<strong>完全取决于归一化的位置</strong>——Post-LN 去掉预热直接崩溃（BLEU = 0.00），Pre-LN 去掉预热仍能收敛到 35.13。这最后一点推翻了本项目早期报告中「预热不可或缺」的结论，与 Xiong 等人（2020）的理论一致，详见第 9 节「版本与勘误」。</p>
<div class="meta" data-exp-tags></div>

<table>
  <caption>表 1 · 实验概要</caption>
  <tbody>
    <tr><td class="k">状态</td><td>已完成（2025-11-19 定稿；含一次对 2025-11-16 旧版结论的正式勘误）</td></tr>
    <tr><td class="k">数据集</td><td>IWSLT2017 法语–英语平行语料</td></tr>
    <tr><td class="k">技术路线</td><td>优化研究（四组单变量对照）</td></tr>
    <tr><td class="k">任务类型</td><td>神经机器翻译（序列到序列）</td></tr>
    <tr><td class="k">数据配置</td><td>官方数据集原样（IWSLT2017 自带的训练 / 验证 / 测试划分）</td></tr>
    <tr><td class="k">模型</td><td>Transformer，6 层，4 个注意力头，d_model = 256</td></tr>
    <tr><td class="k">参数量</td><td>未记录（当年未提交检查点，无法实测）</td></tr>
    <tr><td class="k">训练轮数</td><td>50 轮 × 11 种配置</td></tr>
    <tr><td class="k">训练耗时</td><td>约 169 秒 / 轮（Post-LN + 预热配置实测）</td></tr>
    <tr><td class="k">优化器</td><td>Adam(lr = 0.001)，批大小 256；RAdam 实验除外</td></tr>
    <tr><td class="k">最终指标</td><td>测试 BLEU 最高 35.87（Post-LN + 预热 + Dropout）</td></tr>
  </tbody>
</table>

<figure>${heroFlowSVG({ data: "IWSLT2017 法英平行句对", model: "Transformer 6 层", objective: "交叉熵 / BLEU", xDim: "法语 token 序列", yDim: "英语 token 序列" })}
<figcaption>图 1 · 方法总览。编码器读入法语句子，解码器逐 token 生成英语译文；训练用逐 token 的交叉熵，评估用整句的 BLEU。本实验改变的是模型内部的归一化与正则配置，以及学习率随训练步数的变化规律。</figcaption></figure>

<h2 class="section-title"><span class="hnum">1</span> 背景与问题定义</h2>

<p class="lead">Transformer 深且窄，梯度要穿过几十个残差块。它能否稳定训练，取决于归一化放在哪里、以及最初几百步的学习率有多大。</p>

<figure>${dataShapeSVG({ id: "iwslt", sample: "一个法语句子（变长 token 序列）", tensor: "x ∈ ℕ^(B×L)", tensorDesc: "批 × 序列长度（含填充符）", label: "y ∈ ℕ^(B×L′)", labelDesc: "英语 token 序列", note: "同一批内句长差异很大，需用填充符补齐——这正是批归一化在序列任务上失效的根源。" })}
<figcaption>图 2 · 数据形状示意。输入与输出都是变长的离散 token 序列，同一批内需要填充对齐。</figcaption></figure>

<p>如图 2 所示，本实验的三个要素如下：</p>

<ul>
  <li><strong>数据</strong>：IWSLT2017 的法英平行语料，来自 TED 演讲字幕。句长从几个词到几十个词不等，同一批内必须用填充符补齐到等长。</li>
  <li><strong>模型</strong>：六层的编码器–解码器 Transformer。因果直觉链是「自注意力把每个 token 的表示更新为全序列的加权和 → 残差连接把更新叠加回原表示 → 归一化把叠加后的尺度拉回可控范围 → 几十层之后仍能保持数值稳定」。归一化在这条链里的位置，决定了梯度回传时要不要穿过它。</li>
  <li><strong>目标</strong>：在保持模型与数据不变的前提下，找出使训练既稳定又泛化良好的配置组合。</li>
</ul>

<table>
  <caption>表 2 · 问题的形式化定义</caption>
  <tbody>
    <tr><td class="k">输入空间 𝒳</td><td>法语 token 序列，变长</td></tr>
    <tr><td class="k">输出空间 𝒴</td><td>英语 token 序列，变长，自回归生成</td></tr>
    <tr><td class="k">假设空间 ℋ</td><td>6 层 / 4 头 / d_model = 256 的 Transformer 参数空间</td></tr>
    <tr><td class="k">损失 ℒ</td><td>逐 token 的交叉熵（忽略填充位）</td></tr>
    <tr><td class="k">评价指标</td><td>测试集 BLEU（主）与测试损失（辅）</td></tr>
    <tr><td class="k">被比较的对象</td><td>Dropout 的有无、归一化的种类与位置、学习率预热的有无、附加正则的种类</td></tr>
  </tbody>
</table>

<p>见表 2，BLEU 是本实验的主指标：它衡量译文与参考译文的 n-gram 重合度，取值 0 到 100，越高越好。</p>

<h2 class="section-title"><span class="hnum">2</span> 理论基础</h2>

<p><strong>接入学习框架。</strong>神经机器翻译是条件语言建模：最大化给定源句时目标句的对数似然，等价于最小化逐 token 的交叉熵。BLEU 不可微，只能作为评估指标而非训练目标。</p>

<p><strong>归一化的种类。</strong><strong>批归一化</strong>沿批维度统计每个特征的均值与方差；<strong>层归一化</strong>沿特征维度、在每个样本内部独立统计。对图像分类，一批内的样本尺寸一致、统计量可靠；对变长序列，一批内不同位置的有效 token 数不同、还混入了大量填充符，批统计量因而既有噪声又有偏。</p>

<p><strong>归一化的位置。</strong>一个残差块的输出可写作 x + F(x)。<strong>Post-LN</strong>（Vaswani 等人 2017 的原始设计）计算 LN(x + F(x))——归一化在残差相加<em>之后</em>；<strong>Pre-LN</strong> 计算 x + F(LN(x))——归一化被挪进残差<em>分支内部</em>。</p>

<figure>${normBlockSVG()}
<figcaption>图 3 · 两种归一化位置的残差块拓扑。Pre-LN 中存在一条自输入直达输出、不经过任何归一化的恒等通路，因此反向传播时梯度可以原样穿过整个网络；Post-LN 的每一层都必须穿过归一化算子。</figcaption></figure>

<p>如图 3 所示，这个看似微小的位置差异有重大后果。Xiong 等人（2020）证明：Post-LN 在初始化处，靠近输出层的梯度范数会随深度增长，因此必须用<strong>学习率预热</strong>——在最初的若干步里把学习率从接近零线性升到目标值——来度过这段危险期；而 Pre-LN 在初始化处的梯度范数与深度无关（是良态的），<strong>因此可以直接以目标学习率开训，不需要预热</strong>。</p>

<p><strong>正则手段。</strong><strong>Dropout</strong> 在训练时随机置零一部分神经元，迫使网络不依赖任何单个单元。<strong>L2 正则</strong>把权重的平方和加进损失。<strong>解耦权重衰减</strong>（AdamW 的做法）不改损失，而是在参数更新时直接把权重乘以一个略小于 1 的系数——二者在自适应优化器下并不等价。<strong>RAdam</strong> 通过修正自适应学习率在训练初期的方差，隐式地实现了预热的效果。</p>

<p><strong>选型依据。</strong>本实验之所以把「归一化位置」与「学习率预热」交叉成 2×2 的设计，正是因为 Xiong 等人的理论预测二者存在<strong>交互作用</strong>：预热的必要性依赖于位置。只做单因子实验会得出「预热总是必需」或「预热总是可省」这类以偏概全的结论——本项目的早期版本恰恰栽在这一点上（见第 9 节）。</p>

<h2 class="section-title"><span class="hnum">3</span> 实验框架</h2>

<h3 class="section-sub"><span class="hnum">3.1</span> 网络结构</h3>

<p>标准的编码器–解码器 Transformer：编码器与解码器各 6 层，每层含 4 头自注意力与一个前馈子层，d_model = 256。所有配置共享这一结构，唯一的差别是每个残差块内归一化算子的位置与种类（见图 3）。当年未提交检查点，因此本站<strong>无法给出实测参数量</strong>，表 1 中该行写「未记录」。</p>

<h3 class="section-sub"><span class="hnum">3.2</span> 数据与预处理</h3>

<p>IWSLT2017 法英语料，使用数据集自带的官方训练 / 验证 / 测试划分，未做自定义切分。当年报告未记录句对数量、词表大小与分词方式，本站不予推测。</p>

<h3 class="section-sub"><span class="hnum">3.3</span> 目标函数与优化器</h3>

<p>损失为逐 token 的交叉熵，填充位不计入。基线优化器为 Adam(lr = 0.001)，批大小 256，训练 50 轮。<strong>被比较的四组唯一变量</strong>如下：</p>

<div class="plist">
${pr("Dropout", "有 / 无", "检验最常用的正则手段在此模型规模下值多少 BLEU。")}
${pr("归一化位置 × 预热", "{Post-LN, Pre-LN} × {有预热, 无预热}", "2×2 交叉设计，用以检验二者的交互作用——这是本实验的核心。")}
${pr("归一化种类", "{层归一化, 批归一化}（均置于 Pre 位置）× {有预热, 无预热}", "位置固定在 Pre，以分离「种类」这一因子。")}
${pr("附加正则", "{无, L2, 解耦权重衰减, RAdam}（均在 Pre-LN + 无预热下）", "检验这些手段能否替代预热。载体必须选能在无预热下收敛的 Pre-LN，否则四条都会归零、什么也测不出。")}
${pr("学习率", "0.001", "全部配置统一，使「预热」成为唯一变化的调度因素。")}
${pr("训练轮数", "50", "各配置的验证 BLEU 在 20 轮后均已进入平台期。")}
</div>

<h3 class="section-sub"><span class="hnum">3.4</span> 训练与验证协议</h3>

<p>不做早停，一律训满 50 轮；报告的测试 BLEU 取自最后一轮的模型。验证 BLEU 逐轮计算，仅用于监控。每种配置只训练一次。</p>

<h3 class="section-sub"><span class="hnum">3.5</span> 训练流程</h3>

<p>一次迭代：取一批句对，编码器前向、解码器以教师强制方式前向，算逐 token 交叉熵，反向，Adam 更新。启用预热的配置在最初若干步按线性规律抬升学习率，之后转入常数。</p>

<h3 class="section-sub"><span class="hnum">3.6</span> 环境与实验设置</h3>

<div class="plist">
${kv("硬件", "Tufts HPC 集群 GPU 节点（型号未记录）")}
${kv("框架", "PyTorch（版本未记录）")}
${kv("训练吞吐", "约 169 秒 / 轮（Post-LN + 预热，实测）")}
${kv("预热步数", "未记录")}
${kv("词表大小 / 分词方式", "未记录")}
</div>

<h2 class="section-title"><span class="hnum">4</span> 实验结果</h2>

<p>当年未把逐轮数值日志落盘，只保存了渲染好的曲线图，因此本页无法提供可交互曲线；图 4 至图 13 为当年报告中的 20 张原图，一张不少地保留。</p>

<p>十一种配置中，<strong>只有一种彻底失败</strong>（Post-LN + 无预热，BLEU = 0.00），一种严重受损（Pre-BN + 无预热，2.92），一种明显落后（Pre-BN + 预热，16.60），其余八种全部落在 34.99 至 35.87 的窄区间内。</p>

<h2 class="section-title"><span class="hnum">5</span> 实验分析</h2>

<h3 class="section-sub"><span class="hnum">5.1</span> 学习过程分阶段</h3>

<figure><div class="frames">
  ${srcImg(TNR + "norm-p02-01.png", 2364, 1464, "有无 Dropout 的训练损失")}
  ${srcImg(TNR + "norm-p02-02.png", 2364, 1464, "有无 Dropout 的验证 BLEU")}
</div>
<figcaption>图 4 · Dropout 的作用：训练损失与验证 BLEU。引自当年报告第 2 页（见附录数据来源），未经修改。</figcaption></figure>

<figure><div class="frames">
  ${srcImg(TNR + "norm-p02-03.png", 2064, 1470, "有无 Dropout 的最终测试 BLEU")}
  ${srcImg(TNR + "norm-p02-04.png", 2064, 1470, "有无 Dropout 的最终测试损失")}
</div>
<figcaption>图 5 · Dropout 的作用：最终测试性能。引自当年报告第 2 页，未经修改。</figcaption></figure>

<table>
  <caption>表 3 · Dropout 的影响</caption>
  <thead><tr><th>配置</th><th>测试 BLEU</th><th>测试损失</th></tr></thead>
  <tbody>
    <tr><td>有 Dropout</td><td><strong>35.87</strong></td><td>2.19</td></tr>
    <tr><td>无 Dropout</td><td>27.68</td><td>2.97</td></tr>
  </tbody>
</table>

<p>如图 4 所示，无 Dropout 的模型训练损失下降得<strong>更快、更低</strong>，训练准确率一路爬到 83%——它把训练集背下来了。但它的验证 BLEU 在第 12 轮左右见顶，随后<strong>缓慢下滑</strong>。有 Dropout 的模型训练损失始终偏高（受控的欠拟合），验证 BLEU 却持续走高并稳定。如图 5 与表 3 所示，最终差距是 8.19 个 BLEU——<strong>这是本实验中单个因素造成的最大差距。</strong></p>

<h3 class="section-sub"><span class="hnum">5.2</span> 辅助曲线互证</h3>

<figure><div class="frames">
  ${srcImg(TNR + "norm-p04-05.png", 2364, 1464, "归一化位置与预热的训练损失")}
  ${srcImg(TNR + "norm-p04-06.png", 2364, 1464, "归一化位置与预热的验证 BLEU")}
</div>
<figcaption>图 6 · 归一化位置与学习率预热的 2×2 交叉：训练损失与验证 BLEU。引自当年报告第 4 页，未经修改。</figcaption></figure>

<figure><div class="frames">
  ${srcImg(TNR + "norm-p04-07.png", 2664, 1469, "归一化位置与预热的最终测试 BLEU")}
  ${srcImg(TNR + "norm-p04-08.png", 2664, 1469, "归一化位置与预热的最终测试损失")}
</div>
<figcaption>图 7 · 归一化位置与学习率预热的最终测试性能。引自当年报告第 4 页，未经修改。</figcaption></figure>

<table>
  <caption>表 4 · 归一化位置 × 学习率预热</caption>
  <thead><tr><th>配置</th><th>测试 BLEU</th><th>测试损失</th><th>训练结局</th></tr></thead>
  <tbody>
    <tr><td>Post-LN + 预热</td><td><strong>35.87</strong></td><td>2.19</td><td>正常收敛（全场最优）</td></tr>
    <tr><td>Pre-LN + 预热</td><td>35.57</td><td>2.24</td><td>正常收敛</td></tr>
    <tr><td>Pre-LN + <strong>无预热</strong></td><td><strong>35.13</strong></td><td>2.21</td><td><strong>正常收敛</strong></td></tr>
    <tr><td>Post-LN + 无预热</td><td>0.00</td><td>8.24</td><td>完全失败，损失卡在约 7.5</td></tr>
  </tbody>
</table>

<p>如图 6 所示，四条训练损失曲线中有三条正常下降到约 2.8，只有 Post-LN + 无预热那条<strong>是一条水平直线</strong>，稳稳停在 7.5——模型一步也没学动。与之形成鲜明对照的是，Pre-LN + 无预热那条（图中最下方的深色曲线）不仅收敛，而且在前 10 轮里比 Post-LN + 预热下降得<strong>更快</strong>。</p>

<p>如图 7 所示，最终测试 BLEU 的柱状图把这一分裂表现得更直白：三根柱子挤在 35 附近，第四根（Post-LN + 无预热）贴着零。见表 4，这就是本实验的核心发现：<strong>学习率预热的必要性完全取决于归一化的位置</strong>。Post-LN 缺了预热就崩溃，Pre-LN 缺了预热只损失 0.44 个 BLEU。这与第 2 节所述 Xiong 等人（2020）的理论预测完全吻合：Pre-LN 的恒等通路使初始化处的梯度良态，无需预热来度过危险期。</p>

<h3 class="section-sub"><span class="hnum">5.3</span> 定量对照</h3>

<figure><div class="frames">
  ${srcImg(TNR + "norm-p05-09.png", 2364, 1464, "层归一化与批归一化的训练损失")}
  ${srcImg(TNR + "norm-p05-10.png", 2364, 1464, "层归一化与批归一化的验证 BLEU")}
</div>
<figcaption>图 8 · 层归一化与批归一化的对比：训练损失与验证 BLEU。引自当年报告第 5 页，未经修改。</figcaption></figure>

<figure><div class="frames">
  ${srcImg(TNR + "norm-p05-11.png", 2664, 1469, "层归一化与批归一化的最终测试 BLEU")}
  ${srcImg(TNR + "norm-p05-12.png", 2664, 1469, "层归一化与批归一化的最终测试损失")}
</div>
<figcaption>图 9 · 层归一化与批归一化的最终测试性能。引自当年报告第 5 页，未经修改。</figcaption></figure>

<table>
  <caption>表 5 · 层归一化与批归一化（均置于 Pre 位置）</caption>
  <thead><tr><th>配置</th><th>测试 BLEU</th><th>测试损失</th></tr></thead>
  <tbody>
    <tr><td>Pre-LN + 预热</td><td><strong>35.57</strong></td><td>2.24</td></tr>
    <tr><td>Pre-LN + 无预热</td><td>35.13</td><td>2.21</td></tr>
    <tr><td>Pre-BN + 预热</td><td>16.60</td><td>2.76</td></tr>
    <tr><td>Pre-BN + 无预热</td><td>2.92</td><td>4.23</td></tr>
  </tbody>
</table>

<p>如图 8 所示，Pre-BN + 预热的训练损失居然与两条 LN 曲线相差无几，但它的验证 BLEU 却始终被压在 15 附近——<strong>它在训练集上学到了东西，却泛化不出去</strong>。如图 9 所示，两根批归一化的柱子（16.60 与 2.92）与两根层归一化的柱子（35.57 与 35.13）之间隔着一道鸿沟。见表 5，把归一化换成批归一化，即便放在稳定的 Pre 位置、即便加上预热，BLEU 也只有 35.57 的一半不到。原因如第 2 节所述：一批内句长参差、填充符众多，批统计量既有噪声又有偏，模型在推理时用的滑动平均统计量与训练时见到的分布对不上。</p>

<figure><div class="frames">
  ${srcImg(TNR + "norm-p06-13.png", 2364, 1464, "三种最佳配置的训练损失")}
  ${srcImg(TNR + "norm-p06-14.png", 2364, 1464, "三种最佳配置的验证 BLEU")}
</div>
<figcaption>图 10 · 三种代表性配置的训练动态。引自当年报告第 6 页，未经修改。</figcaption></figure>

<figure><div class="frames">
  ${srcImg(TNR + "norm-p06-15.png", 2364, 1469, "三种最佳配置的最终测试 BLEU")}
  ${srcImg(TNR + "norm-p06-16.png", 2364, 1469, "三种最佳配置的最终测试损失")}
</div>
<figcaption>图 11 · 三种代表性配置的最终测试性能。引自当年报告第 6 页，未经修改。</figcaption></figure>

<table>
  <caption>表 6 · 三种代表性配置的对照</caption>
  <thead><tr><th>配置</th><th>测试 BLEU</th><th>测试损失</th><th>工程含义</th></tr></thead>
  <tbody>
    <tr><td>Post-LN + 预热</td><td><strong>35.87</strong></td><td>2.19</td><td>性能上限最高，但必须小心调预热</td></tr>
    <tr><td>Pre-LN + 无预热</td><td>35.13</td><td>2.21</td><td>少一个超参，稳定性最好，代价 0.74 BLEU</td></tr>
    <tr><td>Pre-BN + 预热</td><td>16.60</td><td>2.76</td><td>归一化种类选错，位置与调度救不回来</td></tr>
  </tbody>
</table>

<p>如图 10 与图 11 所示，性能上限与训练稳定性之间存在权衡；具体数字见表 6。<strong>Pre-LN + 无预热是最有价值的一行</strong>：它以 0.74 个 BLEU 的代价换来了「不必调预热」这一工程简化。这正是 GPT-3、PaLM、Llama 等现代大模型普遍采用 Pre-LN 的原因——在千亿参数规模上，训练发散的风险远比 0.74 个 BLEU 昂贵。</p>

<h3 class="section-sub"><span class="hnum">5.4</span> 定性分析</h3>

<p>BLEU 相近的模型，译文质量未必相当。下面是三种最优配置在随机抽取的句子上的真实输出（引自当年报告第 10–13 页，未经修改）。</p>

<table>
  <caption>表 7 · 三个模型的真实译文样例</caption>
  <thead><tr><th>模型</th><th>参考译文</th><th>模型输出</th></tr></thead>
  <tbody>
    <tr><td>A（Post-LN + 预热，35.87）</td><td>But there's a lot of wasted transportation and convoluted things happening.</td><td>but there's a lot of waste of transport and complicated things happening.</td></tr>
    <tr><td>A</td><td>And here you can see Roberto dancing.</td><td>and here you can see the &lt;unk&gt; dance. dance. dance. dance. dance.</td></tr>
    <tr><td>B（Pre-LN + 预热，35.57）</td><td>I was mistaken in thinking that I was unique and alone in this situation.</td><td>i've wrong the other feeling that i was unique and only in this situation.</td></tr>
    <tr><td>B · <strong>特例</strong>（句 #8300）</td><td>Yes, I must mention it.</td><td>i gotta call it &lt;unk&gt; i've gotta call it &lt;unk&gt; i've gotta call it &lt;unk&gt; …（<strong>无限重复</strong>）</td></tr>
    <tr><td>C（Pre-LN + 无预热，35.13）</td><td>Even though adjusting to life in South Korea was not easy, I made a plan…</td><td>but if i applied to the &lt;unk&gt; in south korea was not easy, i had a plan, i began to study to apply for academic exams at university to college.</td></tr>
    <tr><td>C · <strong>特例</strong>（句 #1236）</td><td>It's an average of about five tons for everyone on the planet.</td><td>the average is about five metric tons per person on the planet on the planet — the average is about five metric metric metric metric metric…（<strong>无限重复</strong>）</td></tr>
  </tbody>
</table>

<p>见表 7，多数句子上三个模型的译文都通顺可读，与它们同样超过 35 的 BLEU 相符。<strong>但两个 Pre-LN 模型（B 与 C）会在某些句子上陷入无限重复，而 Post-LN 模型（A）在当年的随机抽样中没有出现这一现象。</strong>这种退化行为不会反映在 BLEU 上——重复的片段在 n-gram 匹配中只会轻微拉低精确率，却让译文完全不可用。<strong>这是一个只有靠人眼看输出才能发现、任何自动指标都会漏掉的失败模式。</strong>需要强调的是，当年的抽样规模很小（每模型 5 至 6 句），不足以断言 Post-LN 从不退化；这只是一个值得追查的信号。</p>

<h2 class="section-title"><span class="hnum">6</span> 消融与对比实验</h2>

<p>既然 Pre-LN 无需预热也能收敛，一个自然的问题是：在这个稳定的载体上，附加的正则手段各自值多少？设计见表 8。</p>

<table>
  <caption>表 8 · 附加正则手段的消融设计</caption>
  <thead><tr><th>条件</th><th>变动</th><th>其余变量</th><th>检验目标</th></tr></thead>
  <tbody>
    <tr><td>基线</td><td>无附加正则</td><td>Pre-LN、无预热、Adam、50 轮全部固定</td><td>参照点</td></tr>
    <tr><td>L2</td><td>损失中加权重平方和</td><td>同上</td><td>经典正则的效果</td></tr>
    <tr><td>解耦权重衰减</td><td>更新时直接收缩权重</td><td>同上</td><td>与 L2 在自适应优化器下的差异</td></tr>
    <tr><td>RAdam</td><td>换优化器</td><td>其余同上</td><td>修正方差能否替代预热</td></tr>
  </tbody>
</table>

<figure><div class="frames">
  ${srcImg(TNR + "norm-p08-17.png", 2359, 1464, "四种正则配置的训练损失")}
  ${srcImg(TNR + "norm-p08-18.png", 2363, 1464, "四种正则配置的验证 BLEU")}
</div>
<figcaption>图 12 · 四种正则配置的训练动态（均在 Pre-LN + 无预热下）。引自当年报告第 8 页，未经修改。</figcaption></figure>

<figure><div class="frames">
  ${srcImg(TNR + "norm-p08-19.png", 2364, 1470, "四种正则配置的最终测试 BLEU")}
  ${srcImg(TNR + "norm-p08-20.png", 2359, 1470, "四种正则配置的最终测试损失")}
</div>
<figcaption>图 13 · 四种正则配置的最终测试性能。引自当年报告第 8 页，未经修改。</figcaption></figure>

<table>
  <caption>表 9 · 附加正则手段的结果（Pre-LN、无预热）</caption>
  <thead><tr><th>配置</th><th>测试 BLEU</th><th>测试损失</th><th>解读</th></tr></thead>
  <tbody>
    <tr><td>Pre-LN（基线）</td><td>35.13</td><td>2.212</td><td>强基线</td></tr>
    <tr><td>Pre-LN + L2</td><td>35.00</td><td>2.218</td><td>轻微拖累，训练稳定</td></tr>
    <tr><td>Pre-LN + 解耦权重衰减</td><td><strong>35.52</strong></td><td><strong>2.194</strong></td><td>本组最优，泛化改善</td></tr>
    <tr><td>Pre-LN + RAdam</td><td>35.20</td><td>2.217</td><td>修正方差成功替代了预热</td></tr>
  </tbody>
</table>

<p>如图 12 所示，四条曲线几乎完全重叠——在 Pre-LN 这个稳定载体上，<strong>四种配置全部正常收敛</strong>。如图 13 所示，四根 BLEU 柱子的高度肉眼几乎无从分辨。见表 9，三点值得注意：其一，<strong>解耦权重衰减（35.52）优于 L2（35.00）</strong>，且已逼近精心调过预热的 Post-LN 基线（35.87），印证了 Loshchilov 与 Hutter（2017）关于「在自适应优化器下应当把权重衰减与梯度更新解耦」的论断；其二，<strong>RAdam（35.20）确实替代了预热</strong>，与其设计意图一致（Liu 等人，2019）；其三，这些差距都在 0.5 个 BLEU 以内，落在单次训练的噪声量级，不宜过度解读（见第 7 节）。</p>

<h2 class="section-title"><span class="hnum">7</span> 局限性</h2>

<ul>
  <li><strong>单次训练，无种子重复。</strong>十一种配置各只训练了一次。表 6 中 Post-LN + 预热（35.87）与 Pre-LN + 无预热（35.13）之间 0.74 个 BLEU 的差距、表 9 中四种正则手段 0.52 个 BLEU 的跨度，都无法与种子噪声区分。<strong>本实验能确证的只有那些量级在十几到几十个 BLEU 的结论</strong>：Dropout 的必要性、批归一化的失效、Post-LN 对预热的依赖。</li>
  <li><strong>预热步数未记录。</strong>「有预热」具体预热了多少步、按什么曲线抬升，当年既未写入报告也未固定在代码注释里。因此「Post-LN 需要预热」这一结论无法量化为「需要多少预热」。</li>
  <li><strong>数据规模与词表未记录。</strong>句对数量、词表大小、分词方式均无记载，故本页的 BLEU 绝对值不可与文献中的 IWSLT2017 结果直接对照。译文中大量的 <code>&lt;unk&gt;</code> 提示词表可能偏小。</li>
  <li><strong>参数量与硬件型号未记录。</strong>当年未提交检查点，本站不予推测。</li>
  <li><strong>定性抽样规模极小。</strong>第 5.4 节每个模型只看了 5 至 6 句。「Pre-LN 会退化重复、Post-LN 不会」只是一个信号，不是结论；要证实它需要在整个测试集上统计重复率。</li>
  <li><strong>无法重跑。</strong>Jeff 已明确排除重跑这一实验（Transformer 训练规模较大），且当年的训练代码未提交到任何仓库。因此本页的全部数字只能依赖当年的报告，无法独立复核——除了通过与文献对照（见第 9 节）。</li>
  <li><strong>存在一个被推翻的旧版本。</strong>见第 9 节。</li>
</ul>

<h2 class="section-title"><span class="hnum">8</span> 结论与未来工作</h2>

<ol>
  <li><strong>Dropout 是最关键的单个正则手段</strong>：去掉它，BLEU 从 35.87 跌到 27.68，跌幅 8.19。归一化管的是训练稳不稳，Dropout 管的是学到的东西能不能推广。</li>
  <li><strong>层归一化是序列模型的唯一可行选择。</strong>批归一化即便放在稳定的 Pre 位置并配上预热，也只有 16.60——归一化种类的选择比位置或调度的选择更要紧。</li>
  <li><strong>学习率预热的必要性完全由归一化位置决定。</strong>Post-LN 缺预热则崩溃（0.00），Pre-LN 缺预热只损失 0.74 BLEU。这解释了现代大模型为何一律采用 Pre-LN：它是一张「安全网」，用微小的性能上限换取几乎不会发散的训练。</li>
  <li><strong>但 Pre-LN 有一个代价没有出现在任何指标里。</strong>第 5.4 节中两个 Pre-LN 模型都出现了无限重复的退化译文，而 Post-LN 模型没有。<strong>BLEU 是片面的。</strong></li>
</ol>

<p>下一步应当：在整个测试集上统计重复率，以确认第 4 点是否成立；记录并扫描预热步数；每种配置补齐至少三个随机种子。</p>

<h2 class="section-title"><span class="hnum">9</span> 版本与勘误</h2>

<p>这项实验存在<strong>两个互相矛盾的版本</strong>。本页采用的是 2025-11-19 的定稿；早于它的两份材料给出了相反的结论，且那个结论是错的。逐项对照见表 10，此处如实交代。</p>

<table>
  <caption>表 10 · 旧版结论与定稿结论的逐项对照</caption>
  <thead><tr><th>配置</th><th>旧版（2025-11-16 综合报告 / 2025-11-18 草稿）</th><th>定稿（2025-11-19）</th></tr></thead>
  <tbody>
    <tr><td>Post-LN + 预热</td><td>35.87</td><td>35.87（一致）</td></tr>
    <tr><td>Pre-LN + 预热</td><td>35.41</td><td>35.57</td></tr>
    <tr><td>Post-LN + 无预热</td><td>0.00（卡住不学）</td><td>0.00（一致）</td></tr>
    <tr><td><strong>Pre-LN + 无预热</strong></td><td><strong>0.00（称「梯度爆炸至 NaN」）</strong></td><td><strong>35.13（正常收敛）</strong></td></tr>
    <tr><td>Pre-BN + 预热</td><td>0.00（称训练损失爆炸到 10¹¹）</td><td>16.60（收敛但泛化差）</td></tr>
    <tr><td>Pre-BN + 无预热</td><td>0.00（称爆炸到 10¹²）</td><td>2.92</td></tr>
    <tr><td>四种附加正则（无预热）</td><td>全部 0.00</td><td>全部约 35（见表 9）</td></tr>
    <tr><td><strong>由此得出的结论</strong></td><td>「即便用层归一化，去掉预热也会彻底失败，<strong>预热不可或缺</strong>」</td><td>「预热的必要性<strong>取决于归一化位置</strong>；Pre-LN 不需要预热」</td></tr>
  </tbody>
</table>

<figure><div class="frames">
  ${srcImg(TNR + "superseded/comp-p11-21.png", 2664, 1469, "旧版报告的最终测试 BLEU 柱状图，Pre-LN + 无预热为 0.00")}
  ${srcImg(TNR + "superseded/comp-p11-22.png", 2664, 1469, "旧版报告的最终测试损失柱状图")}
</div>
<figcaption>图 14 · <strong>已被推翻的旧版结果。</strong>引自 <code>sources/transformer-norm-reg/2025_11_16_A_Comprehensive_Study_on_Optimization_Strategies.pdf</code> 第 11 页，未经修改。图中 Pre-LN + No Warmup 一栏为 0.00；定稿复测该配置得 35.13（见表 4 与图 7）。此图保留在此，作为勘误的物证。</figcaption></figure>

<p><strong>判定依据。</strong>如图 14 所示，旧版声称 Pre-LN 在没有预热时会梯度爆炸至 NaN。这与 Xiong 等人（2020，ICML）的核心结论<strong>直接冲突</strong>：该文从理论上证明，把层归一化放进残差块内部（即 Pre-LN）之后，初始化处的梯度是良态的，因此<strong>可以去掉预热阶段</strong>；其实验在机器翻译、掩码语言建模与自回归生成上均验证了 Pre-LN 无预热可达到与基线相当的效果，且训练更快、更少依赖超参调节。定稿的实测（图 6 中 Pre-LN + 无预热的训练损失正常单调下降）也自洽。</p>

<p><strong>因此判定：旧版的那几次训练跑挂了</strong>——很可能是某次配置或实现上的错误使 Pre-LN 分支实际上并未生效，或学习率被误设。定稿报告自己也意识到了这一点，其 §2.1.1 的小标题即为 <em>Correction of previous assumptions</em>（对先前假设的更正）。</p>

<p><strong>本站的处理方式。</strong>第 4 至第 8 节的全部数字、图表与结论一律采用 2025-11-19 定稿。旧版的两份材料（综合报告 PDF 与草稿 LaTeX）逐字节归档在 <code>sources/transformer-norm-reg/</code>，一个字都没有删除；其关键图表保留为本节的图 14；其全部数字保留为表 10 的中间一列。<strong>旧数据保留，但不冒充结论。</strong>完整的复核过程见仓库内的 <code>docs/科学性复核.md</code>。</p>

<h2 class="section-title appendix">附录 · 关于本报告</h2>

<p><strong>理论深度。</strong>第 2 节只给出 Pre-LN 与 Post-LN 在梯度传播上的定性差异，不复述 Xiong 等人对梯度范数的期望值推导。</p>

<p><strong>数据来源。</strong>定稿报告归档在 <code>sources/transformer-norm-reg/2025_11_19_Normalization_and_Regularization.pdf</code>（14 页）。图 4 至图 13 中的 20 张图像由 <code>scripts/extract_figs.py</code> 从该 PDF 原样抽出（786–886 ppi），文件名 <code>norm-pNN-KK.png</code> 保留来源页码与页内序号。表 3 至表 9 的数字逐个转写自该 PDF；表 7 的译文样例引自其第 10 至 13 页。被推翻的旧版材料同样完整归档：<code>2025_11_16_A_Comprehensive_Study_on_Optimization_Strategies.pdf</code>（20 页）与 <code>CS130_project_4_SUPERSEDED_draft.tex</code>（2025-11-18 草稿）。图 14 的两张图抽自前者第 11 页。</p>

<p><strong>本站所做的补充。</strong>图 3 的残差块拓扑示意、第 2 节中与 Xiong 等人理论的对接、第 5.4 节对「BLEU 掩盖了重复退化」的分析、以及整个第 9 节「版本与勘误」，均为本站新增，当年报告中没有。所有原始数字与图像一字未删。</p>

<p><strong>参考文献。</strong></p>
<ol class="refs">
  <li>A. Vaswani, N. Shazeer, N. Parmar, et al. Attention is all you need. <em>NeurIPS</em>, 2017. <a href="https://arxiv.org/abs/1706.03762">arXiv:1706.03762</a></li>
  <li>R. Xiong, Y. Yang, D. He, et al. On layer normalization in the Transformer architecture. <em>ICML</em>, 2020. <a href="https://arxiv.org/abs/2002.04745">arXiv:2002.04745</a></li>
  <li>J. L. Ba, J. R. Kiros, G. E. Hinton. Layer normalization. 2016. <a href="https://arxiv.org/abs/1607.06450">arXiv:1607.06450</a></li>
  <li>S. Ioffe, C. Szegedy. Batch normalization: Accelerating deep network training by reducing internal covariate shift. <em>ICML</em>, 2015. <a href="https://arxiv.org/abs/1502.03167">arXiv:1502.03167</a></li>
  <li>N. Srivastava, G. Hinton, A. Krizhevsky, I. Sutskever, R. Salakhutdinov. Dropout: A simple way to prevent neural networks from overfitting. <em>JMLR</em>, 15(1):1929–1958, 2014.</li>
  <li>I. Loshchilov, F. Hutter. Decoupled weight decay regularization. <em>ICLR</em>, 2019. <a href="https://arxiv.org/abs/1711.05101">arXiv:1711.05101</a></li>
  <li>L. Liu, H. Jiang, P. He, et al. On the variance of the adaptive learning rate and beyond. <em>ICLR</em>, 2020. <a href="https://arxiv.org/abs/1908.03265">arXiv:1908.03265</a></li>
</ol>
`;

/* ===================== MAML 小样本图像分类 ===================== */
var MAML = "optimization/maml-few-shot/";
window.DL_CONTENT["optimization/maml-few-shot"] = `
<h1 class="page-h1">MAML 小样本图像分类</h1>
<p class="dek abstract"><strong>摘要：</strong>本实验在 Mini-ImageNet 上复现与模型无关的元学习算法（MAML），考察它在小样本分类上的快速适应能力，并扫描三个任务超参：类别数 N、每类样本数 K、以及内循环梯度步数。主配置 5-way 5-shot 下 MAML 取得 61.80% ± 0.60% 的测试准确率，与原论文报告的 63.11% 仅差 1.31 个百分点，复现良好。三次扫描的方向也全部符合预期：类别数从 5 增到 10，准确率降到 43.46%；每类样本数从 5 降到 1，降到 43.58%；内循环从 5 步减到 2 步，降到 59.88%。<strong>但本实验的微调基线只有 24.23%，逼近 5 类随机猜测的 20%，说明基线根本没有训起来。</strong>因此报告中「MAML 61.80% vs 基线 24.23%」这一对照夸大了 MAML 的实际增益约一倍——详见第 5.3 节与第 7 节。</p>
<div class="meta" data-exp-tags></div>

<table>
  <caption>表 1 · 实验概要</caption>
  <tbody>
    <tr><td class="k">状态</td><td>已完成（2025-12-15，未重跑）</td></tr>
    <tr><td class="k">数据集</td><td>Mini-ImageNet</td></tr>
    <tr><td class="k">技术路线</td><td>元学习</td></tr>
    <tr><td class="k">任务类型</td><td>小样本图像分类（N-way K-shot 情景式）</td></tr>
    <tr><td class="k">数据配置</td><td>官方数据集 + 情景式任务采样（每个任务随机抽 N 类，原始标签重映射为 0…N−1）</td></tr>
    <tr><td class="k">模型</td><td>未记录（当年报告未描述骨干网络结构）</td></tr>
    <tr><td class="k">参数量</td><td>未记录</td></tr>
    <tr><td class="k">训练轮数</td><td>500 轮</td></tr>
    <tr><td class="k">训练耗时</td><td>未记录</td></tr>
    <tr><td class="k">优化器</td><td>未记录（MAML 的内外双层循环，内循环步数为受控变量）</td></tr>
    <tr><td class="k">最终指标</td><td>5-way 5-shot 测试准确率 61.80% ± 0.60%（1000 个测试情景，95% 置信区间）</td></tr>
  </tbody>
</table>

<figure>${heroFlowSVG({ data: "Mini-ImageNet 情景任务", model: "MAML 内外双循环", objective: "查询集交叉熵", xDim: "支持集 + 查询集", yDim: "ℝᴺ" })}
<figcaption>图 1 · 方法总览。与常规监督学习不同，MAML 的一个「样本」是一整个任务：从支持集上做几步梯度下降得到任务专用参数，再在查询集上算损失；这个损失对<em>初始</em>参数的梯度才是外循环真正更新的方向。</figcaption></figure>

<h2 class="section-title"><span class="hnum">1</span> 背景与问题定义</h2>

<p class="lead">给定一个从未见过的五类分类任务，每类只给五张带标签的图，要求模型在几步梯度更新之内学会区分它们。</p>

<figure>${dataShapeSVG({ id: "mini", sample: "Mini-ImageNet 彩色图", tensor: "支持集 N×K 张 + 查询集若干张", tensorDesc: "一个「样本」是一整个任务", label: "y ∈ {0, …, N−1}", labelDesc: "任务内重映射的标签", note: "每个任务随机抽 N 个类别；原始标签互不相交，需重映射到 0…N−1 才能对上固定的分类头输出维度。" })}
<figcaption>图 2 · 数据形状示意。元学习的基本单位不是单张图片，而是一个由支持集与查询集构成的任务。支持集供内循环适应，查询集供外循环评估适应得好不好。</figcaption></figure>

<p>如图 2 所示，三个要素：</p>

<ul>
  <li><strong>数据</strong>：Mini-ImageNet 是 ImageNet 的 100 类子集，每类 600 张。训练、验证、测试三个划分使用<strong>互不相交的类别</strong>——这是小样本学习的关键设定：测试时遇到的类别在训练中一次也没出现过。</li>
  <li><strong>模型</strong>：一个普通的卷积分类网络，加上 MAML 的双层优化。因果直觉链是「外循环调整初始参数 θ → 从 θ 出发在支持集上走几步梯度 → 得到任务专用参数 θ′ → θ′ 在查询集上的表现，反过来告诉外循环 θ 该往哪挪」。学的不是「怎么分类」，而是「一个容易被少量梯度快速掰到位的起点」。</li>
  <li><strong>目标</strong>：最大化在<em>新任务</em>上适应之后的准确率，而非在训练任务上的准确率。</li>
</ul>

<table>
  <caption>表 2 · 问题的形式化定义</caption>
  <tbody>
    <tr><td class="k">输入空间 𝒳</td><td>一个任务 𝒯 = (支持集 𝒮, 查询集 𝒬)，𝒮 含 N×K 张带标签图</td></tr>
    <tr><td class="k">输出空间 𝒴</td><td>{0, 1, …, N−1}，任务内重映射的标签</td></tr>
    <tr><td class="k">假设空间 ℋ</td><td>骨干网络的参数空间；学习的对象是<strong>初始点</strong> θ 而非某个具体分类器</td></tr>
    <tr><td class="k">损失 ℒ</td><td>外循环损失 = Σ<sub>𝒯</sub> ℒ<sub>𝒬</sub>(θ′<sub>𝒯</sub>)，其中 θ′<sub>𝒯</sub> = θ − α∇<sub>θ</sub>ℒ<sub>𝒮</sub>(θ) 经若干步得到</td></tr>
    <tr><td class="k">评价指标</td><td>1000 个测试情景上的平均准确率，附 95% 置信区间</td></tr>
    <tr><td class="k">泛化目标</td><td>在训练时从未见过的类别构成的新任务上快速适应</td></tr>
  </tbody>
</table>

<p>见表 2，外循环的梯度要穿过内循环的梯度步——这是一个二阶导数，也是 MAML 计算代价高昂的原因。</p>

<h2 class="section-title"><span class="hnum">2</span> 理论基础</h2>

<p><strong>接入学习框架。</strong>常规监督学习最小化单个数据分布上的期望风险；元学习最小化<strong>任务分布</strong>上的期望风险，且每个任务的风险是在「用该任务的支持集适应之后」测量的。</p>

<p><strong>方法谱系。</strong>小样本学习大致有三条路线：基于度量的（学一个嵌入空间，用最近邻分类）、基于模型的（用记忆网络或 RNN 生成参数）、以及<strong>基于优化的</strong>。MAML 属于第三条：它不改动网络结构、不引入额外参数，只改动<em>训练目标</em>——因此叫「与模型无关」。</p>

<p><strong>算法机制。</strong>MAML 有内外两层循环。<strong>内循环</strong>：对每个任务 𝒯，从共享初始点 θ 出发，在支持集上做若干步梯度下降，得到任务专用参数 θ′。<strong>外循环</strong>：在查询集上用 θ′ 计算损失，再把这个损失对<em>原始的 θ</em> 求梯度并更新 θ。由于 θ′ 是 θ 的函数，这一步涉及二阶导数。其效果是：θ 被推向一个「离许多任务的最优解都只有几步之遥」的位置。</p>

<p><strong>对照基线的机制。</strong><strong>微调基线</strong>放弃元目标，把所有任务混在一起当作普通的多分类问题训练一个网络，测试时在支持集上微调。它的困难在于：不同任务的标签语义互不相同（同一个索引 0 在这个任务里是狗、在那个任务里是船），把它们混在一起训练一个固定输出头的网络，本质上是在拟合互相矛盾的监督信号。</p>

<p><strong>选型依据。</strong>本实验选 MAML 而非度量学习方法，是因为要考察的正是「内循环步数」这一优化侧的超参——只有基于优化的元学习方法才有这个旋钮。</p>

<h2 class="section-title"><span class="hnum">3</span> 实验框架</h2>

<h3 class="section-sub"><span class="hnum">3.1</span> 网络结构</h3>

<p>当年报告<strong>未描述骨干网络的结构</strong>，也未提交模型代码或检查点。因此本站既无法绘制层序列图，也无法给出实测参数量，表 1 中两行均写「未记录」。MAML 原论文在 Mini-ImageNet 上使用的是四层卷积网络（每层 32 个 3×3 卷积核 + 批归一化 + ReLU + 2×2 最大池化），本实验是否沿用该结构无从查证。</p>

<h3 class="section-sub"><span class="hnum">3.2</span> 数据与预处理</h3>

<p>Mini-ImageNet，训练 / 验证 / 测试三个划分的<strong>类别互不相交</strong>。任务以情景方式采样：每个任务随机抽 N 个类别，每类抽 K 张作支持集、若干张作查询集；由于原始标签的取值范围远大于 N，需把它们重映射到 0…N−1，否则固定输出维度的分类头无法计算损失。当年报告未记录查询集大小、图像分辨率与数据增强方式。</p>

<h3 class="section-sub"><span class="hnum">3.3</span> 目标函数与优化器</h3>

<p>损失为查询集上的交叉熵，定义见第 2 节。当年报告未记录内外循环的学习率与外循环优化器。<strong>被比较的三组唯一变量</strong>如下：</p>

<div class="plist">
${pr("类别数 N", "5 / 10", "N 直接改变任务难度：随机猜测水平从 20% 降到 10%，且需要在嵌入空间里划出更多的决策边界。")}
${pr("每类样本数 K", "5 / 1", "K 决定内循环能看到多少监督信号。K = 1 时支持集只有 5 张图。")}
${pr("内循环步数", "5 / 2", "步数越多，θ′ 离 θ 越远、适应越充分，但外循环的二阶梯度也越难算、越不稳。")}
${pr("元训练轮数", "500", "MAML 与基线一律训满 500 轮，使二者的比较在同等预算下进行。")}
${pr("测试情景数", "1000", "以 1000 个随机任务的平均准确率作为报告值，并给出 95% 置信区间——这一点比本站其它几篇实验都更严谨。")}
</div>

<h3 class="section-sub"><span class="hnum">3.4</span> 训练与验证协议</h3>

<p>元训练 500 轮，不做早停。最终指标在 <strong>1000 个从测试类别中采样的任务</strong>上评估，报告平均准确率与 95% 置信区间。由于每个任务都是随机采样的，置信区间反映的是<strong>任务间</strong>的波动，而非随机种子间的波动——这两者不可混为一谈（见第 7 节）。</p>

<h3 class="section-sub"><span class="hnum">3.5</span> 训练流程</h3>

<p>一次外循环迭代：采样一批任务；对每个任务，从当前 θ 出发在支持集上做 5 步（或 2 步）梯度下降得到 θ′；用 θ′ 在查询集上算损失；把这批任务的查询损失求和，对 θ 求梯度（穿过内循环）；更新 θ。</p>

<h3 class="section-sub"><span class="hnum">3.6</span> 环境与实验设置</h3>

<div class="plist">
${kv("硬件", "未记录")}
${kv("框架", "PyTorch（版本未记录）")}
${kv("骨干网络 / 学习率 / 优化器", "未记录")}
${kv("源码", "<code>github.com/jeffliulab/few-shot-image-classification</code>（该仓库目前只有 README，代码未提交）")}
</div>

<h2 class="section-title"><span class="hnum">4</span> 实验结果</h2>

<p>当年未把逐轮数值日志落盘，只保存了渲染好的曲线图，因此本页无法提供可交互曲线；图 3 至图 6 为当年报告中的 4 张原图，一张不少地保留。全部结果汇总于表 3。</p>

<table>
  <caption>表 3 · 最终测试准确率汇总（1000 个测试情景，95% 置信区间）</caption>
  <thead><tr><th>实验</th><th>配置</th><th>测试准确率</th></tr></thead>
  <tbody>
    <tr><td>MAML（主配置）</td><td>5-way 5-shot，内循环 5 步</td><td><strong>61.80% ± 0.60%</strong></td></tr>
    <tr><td>N 的影响</td><td>10-way 5-shot</td><td>43.46% ± 0.39%</td></tr>
    <tr><td>K 的影响</td><td>5-way 1-shot</td><td>43.58% ± 0.69%</td></tr>
    <tr><td>内循环步数的影响</td><td>5-way 5-shot，内循环 2 步</td><td>59.88% ± 0.58%</td></tr>
    <tr><td>微调基线</td><td>5-way 5-shot</td><td>24.23% ± 0.39%</td></tr>
  </tbody>
</table>

<p>见表 3，三次超参扫描的方向全部符合预期。但最后一行需要特别对待：24.23% 距离 5 类随机猜测的 20% 只有 4.23 个百分点。</p>

<h2 class="section-title"><span class="hnum">5</span> 实验分析</h2>

<h3 class="section-sub"><span class="hnum">5.1</span> 学习过程分阶段</h3>

<figure>${srcImg(MAML + "maml-p01-01.png", 1989, 530, "MAML 与微调基线的训练损失、验证准确率与最终步测试")}
<figcaption>图 3 · MAML 与微调基线的对比：训练损失、验证准确率、最终步测试准确率。引自当年报告第 1 页（见附录数据来源），未经修改。</figcaption></figure>

<p>如图 3 所示，MAML 的训练损失持续下降、验证准确率稳步爬升；而基线（图中紫色曲线）的训练损失<strong>始终平在约 1.61</strong>、验证准确率在 20%–25% 之间徘徊，500 轮里几乎是一条直线。</p>

<p>1.61 这个数字值得停下来看一眼：五类均匀分布的交叉熵是 ln 5 ≈ 1.609。<strong>基线的训练损失恰好等于「完全不做任何区分、对五个类别各给 20% 概率」时的损失。</strong>这不是「学得慢」或「泛化差」，而是<strong>连训练集都没有拟合</strong>——网络输出的是常数。</p>

<h3 class="section-sub"><span class="hnum">5.2</span> 辅助曲线互证</h3>

<figure>${srcImg(MAML + "maml-p02-02.png", 1989, 530, "5-way 与 10-way 的对比")}
<figcaption>图 4 · 类别数 N 的影响：5-way 与 10-way 的对比。引自当年报告第 2 页，未经修改。</figcaption></figure>

<figure>${srcImg(MAML + "maml-p02-03.png", 1989, 530, "5-shot 与 1-shot 的对比")}
<figcaption>图 5 · 每类样本数 K 的影响：5-shot 与 1-shot 的对比。引自当年报告第 2 页，未经修改。</figcaption></figure>

<p>如图 4 所示，10-way 的初始损失明显高于 5-way——这与理论一致：均匀猜测下 10 类的交叉熵是 ln 10 ≈ 2.303，而 5 类是 1.609。<strong>初始损失的比值恰好对得上类别数的对数比，说明网络的初始化与损失实现都是正确的。</strong>如图 5 所示，1-shot 的曲线波动远大于 5-shot，因为内循环只能看到每类一张图，梯度估计的方差极大。</p>

<p>两条曲线互相印证了同一件事：<strong>MAML 的性能瓶颈在内循环能获得多少信息。</strong>N 变大使得要区分的东西变多，K 变小使得可用的信息变少，二者都直接压低内循环能达到的适应质量，且压低的幅度惊人地接近（43.46% 与 43.58%）。</p>

<h3 class="section-sub"><span class="hnum">5.3</span> 定量对照</h3>

<p>本实验的三条基准线依次是：随机猜测、本实验自己的微调基线、以及 MAML 原论文的报告值。</p>

<table>
  <caption>表 4 · 与 MAML 原论文（Finn 等人，2017）在 Mini-ImageNet 上的对照</caption>
  <thead><tr><th>方法与配置</th><th>本实验</th><th>原论文</th><th>差值</th></tr></thead>
  <tbody>
    <tr><td>随机猜测，5-way</td><td colspan="2">20.00%</td><td>—</td></tr>
    <tr><td><strong>MAML</strong>，5-way 5-shot</td><td>61.80% ± 0.60%</td><td>63.11% ± 0.92%</td><td>−1.31</td></tr>
    <tr><td><strong>MAML</strong>，5-way 1-shot</td><td>43.58% ± 0.69%</td><td>48.70% ± 1.84%</td><td>−5.12</td></tr>
    <tr><td><strong>微调基线</strong>，5-way 5-shot</td><td><strong>24.23% ± 0.39%</strong></td><td><strong>49.79% ± 0.79%</strong></td><td><strong>−25.56</strong></td></tr>
  </tbody>
</table>

<p>见表 4，本实验的 MAML 结果是可信的：5-shot 与原论文只差 1.31 个百分点，1-shot 差 5.12 个百分点，都在合理的复现波动之内。</p>

<p><strong>但微调基线低了 25.56 个百分点，且贴着随机猜测水平。</strong>原论文中同名的微调基线能达到 49.79%——它虽然明显弱于 MAML，却确确实实学到了可迁移的特征。因此：</p>

<ul>
  <li>当年报告中「MAML 61.80% vs 基线 24.23%」这一对照，其差距（37.57 个百分点）<strong>约为真实增益（63.11% − 49.79% = 13.32 个百分点）的三倍</strong>。</li>
  <li>正确的读法是：<strong>本实验成功复现了 MAML，但没有成功复现基线。</strong>「MAML 远优于微调」这一定性结论仍然成立（有原论文支持），但本实验的数字不能用来<em>量化</em>这一优势。</li>
  <li>第 5.1 节中「训练损失恒等于 ln 5」的观察，为这一判断提供了直接的技术证据：基线的网络输出是常数，说明它的实现或优化配置存在缺陷，而非「元目标缺失导致学不好」。当年报告把这一现象归因于「没有元目标就找不到通用权重」，但一个没有元目标的网络<em>至少应当能拟合训练任务</em>，不应当连训练损失都降不下去。</li>
</ul>

<h2 class="section-title"><span class="hnum">6</span> 消融与对比实验</h2>

<p>内循环步数的消融设计见表 5。</p>

<table>
  <caption>表 5 · 内循环步数消融的实验设计</caption>
  <thead><tr><th>条件</th><th>内循环步数</th><th>其余变量</th><th>检验目标</th></tr></thead>
  <tbody>
    <tr><td>主配置</td><td>5 步</td><td>5-way 5-shot、500 轮、1000 个测试情景全部固定</td><td>参照点</td></tr>
    <tr><td>消融</td><td>2 步</td><td>同上</td><td>适应步数减少对最终准确率的影响</td></tr>
  </tbody>
</table>

<figure>${srcImg(MAML + "maml-p03-04.png", 1989, 530, "内循环 5 步与 2 步的对比")}
<figcaption>图 6 · 内循环步数的影响：5 步与 2 步的对比。引自当年报告第 3 页，未经修改。</figcaption></figure>

<p>如图 6 所示，两条曲线的形态相似，2 步的那条整体略低。见表 3，5 步的 61.80% 与 2 步的 59.88% 相差 1.92 个百分点。这个差距远小于 N 或 K 带来的差距（18 个百分点上下），说明<strong>在这个任务上，内循环步数的边际收益递减得很快</strong>：从 2 步加到 5 步，只换来不到 2 个百分点。</p>

<p>需要注意，两个配置的置信区间（±0.58% 与 ±0.60%）不重叠，因此这 1.92 个百分点的差距在<em>任务采样</em>的意义上是显著的。但这并不意味着它在<em>随机种子</em>的意义上显著——见第 7 节。</p>

<h2 class="section-title"><span class="hnum">7</span> 局限性</h2>

<ul>
  <li><strong>微调基线未能训起来。</strong>这是本实验最严重的问题。基线的训练损失恒等于 ln 5 ≈ 1.61，测试准确率 24.23% 贴着随机猜测的 20%；而 MAML 原论文的同名基线可达 49.79%。因此本实验中「MAML 优于基线」的<em>幅度</em>不可信，尽管其<em>方向</em>有文献支持。修复基线应当是这项工作的第一优先级。</li>
  <li><strong>置信区间衡量的是任务波动，不是种子波动。</strong>报告中的 ±0.60% 来自 1000 个随机采样的测试任务，反映「换一批任务会怎样」。它<strong>不能</strong>回答「换一个随机种子重训一遍会怎样」——后者需要多次独立的元训练。因此第 6 节中 1.92 个百分点的差距，其统计显著性只在任务采样的意义上成立。</li>
  <li><strong>骨干网络、学习率、优化器均未记录。</strong>当年报告未描述模型结构，源码仓库 <code>few-shot-image-classification</code> 至今只有一份 README。这使得本实验<strong>不具备复现条件</strong>，也无法核实 61.80% 是否是在与原论文相同的四层卷积网络上取得的。已记入 <code>docs/资料缺口.md</code>。</li>
  <li><strong>只做了一阶还是二阶未记录。</strong>MAML 有完整的二阶版本与省略二阶项的一阶近似（FOMAML），二者性能相近但代价相差数倍。当年报告未说明用的是哪一个。</li>
  <li><strong>超参扫描各只有一个对照点。</strong>N 只测了 5 与 10，K 只测了 1 与 5，步数只测了 2 与 5。无法看出趋势是线性、饱和还是有拐点。</li>
  <li><strong>没有定性分析。</strong>当年未保存任何适应前后的预测对比或嵌入空间可视化，故本报告没有「定性分析」一节。</li>
</ul>

<h2 class="section-title"><span class="hnum">8</span> 结论与未来工作</h2>

<ol>
  <li><strong>MAML 本身复现成功。</strong>5-way 5-shot 的 61.80% 与原论文的 63.11% 相差 1.31 个百分点，在合理范围内。</li>
  <li><strong>任务难度的两个旋钮（N 与 K）影响相当且都很大</strong>，各自压低约 18 个百分点；而优化侧的旋钮（内循环步数）边际收益递减很快，2 步到 5 步只换来 1.92 个百分点。这提示 MAML 的瓶颈在<strong>内循环可获得的信息量</strong>，而非适应的充分程度。</li>
  <li><strong>本实验的微调基线是失效的</strong>，因此报告中最醒目的那个对比（61.80% vs 24.23%）夸大了 MAML 的增益约三倍。这一点在当年的报告里没有被识别出来，本站在此更正。</li>
</ol>

<p>下一步：修复微调基线（先确认它能拟合训练任务，再谈泛化）；补记骨干网络与超参以恢复可复现性；把 N、K、步数各扫描三个以上的取值以看出趋势。</p>

<h2 class="section-title appendix">附录 · 关于本报告</h2>

<p><strong>理论深度。</strong>第 2 节只给出内外双循环的机制，不推导 MAML 的二阶梯度表达式，也不讨论一阶近似的误差界。</p>

<p><strong>数据来源。</strong>当年的原始报告归档在 <code>sources/maml-few-shot/2025_12_15_Meta_Learning_Experiment.pdf</code>（3 页）。图 3 至图 6 中的 4 张图像由 <code>scripts/extract_figs.py</code> 从该 PDF 原样抽出（317 ppi），文件名 <code>maml-pNN-KK.png</code> 保留来源页码与页内序号。表 3 的数字逐个转写自该 PDF 的 Table 1。</p>

<p><strong>本站所做的补充。</strong>表 4 与原论文的逐条对照、第 5.1 节中「训练损失恒等于 ln 5」的诊断、第 5.3 节关于基线失效的判定，以及第 8 节第 3 条结论，均为本站新增。当年报告注意到了基线「hovered around 20-25%」这一现象，但把它解释为元目标缺失的必然结果，而非实现缺陷。所有原始数字与图像一字未删。完整的复核过程见 <code>docs/科学性复核.md</code>。</p>

<p><strong>参考文献。</strong></p>
<ol class="refs">
  <li>C. Finn, P. Abbeel, S. Levine. Model-agnostic meta-learning for fast adaptation of deep networks. <em>ICML</em>, 2017. <a href="https://arxiv.org/abs/1703.03400">arXiv:1703.03400</a></li>
  <li>O. Vinyals, C. Blundell, T. Lillicrap, K. Kavukcuoglu, D. Wierstra. Matching networks for one shot learning. <em>NeurIPS</em>, 2016. <a href="https://arxiv.org/abs/1606.04080">arXiv:1606.04080</a></li>
  <li>S. Ravi, H. Larochelle. Optimization as a model for few-shot learning. <em>ICLR</em>, 2017.</li>
  <li>A. Antoniou, H. Edwards, A. Storkey. How to train your MAML. <em>ICLR</em>, 2019. <a href="https://arxiv.org/abs/1810.09502">arXiv:1810.09502</a></li>
</ol>
`;

/* ===================== Tufts 校园 24 小时天气预报 ===================== */
var WX = "forecasting/weather-tufts-24h/";
window.DL_CONTENT["forecasting/weather-tufts-24h"] = `
<h1 class="page-h1">Tufts 校园 24 小时天气预报</h1>
<p class="dek abstract"><strong>摘要：</strong>本实验用深度网络从一张 42 通道、450×449 的高分辨率气象再分析场，直接预报 24 小时后 Tufts 校园所在坐标的六个气象量与一个降雨二分类标签。训练数据取自 2018–2019 年，验证用 2020 年，测试用 2021 年——按<strong>时间</strong>而非随机划分，以杜绝信息泄漏。六种架构横向对比：Vision Transformer 在降雨识别上取得最高的 AUC 0.776 并且参数量最少（230 万），ResNet-18 在温度（RMSE 3.54 K）与湿度（15.68%）上领先，而两个引入时间维度的模型（多帧堆叠与 3D 卷积）反而全面落后。所有训练模型都显著优于「持续性预报」这一物理基线。显著图分析显示模型确实学到了物理规律：西侧网格的贡献是东侧的 1.35 倍，与该地区盛行西风一致。</p>
<div class="meta" data-exp-tags></div>

<table>
  <caption>表 1 · 实验概要</caption>
  <tbody>
    <tr><td class="k">状态</td><td>已完成（2026-04-06），线上服务运行中</td></tr>
    <tr><td class="k">数据集</td><td>NOAA HRRR 高分辨率快速刷新再分析场，3 公里网格，2018-07 至 2021-07 逐小时</td></tr>
    <tr><td class="k">技术路线</td><td>时序预测（单帧空间快照 → 未来定点标量）</td></tr>
    <tr><td class="k">任务类型</td><td>六个连续量的多目标回归 + 一个降雨二分类</td></tr>
    <tr><td class="k">数据配置</td><td>自定义划分：按<strong>年份</strong>切分（训练 2018–2019 约 17,500 条 / 验证 2020 约 8,700 条 / 测试 2021 约 8,700 条）</td></tr>
    <tr><td class="k">模型</td><td>BaselineCNN（主）· ResNet-18 · ConvNeXt-Tiny · MultiFrameCNN · CNN3D · WeatherViT</td></tr>
    <tr><td class="k">参数量</td><td>11,325,062（BaselineCNN，实测自模型注册表）</td></tr>
    <tr><td class="k">训练轮数</td><td>50 轮（主模型）</td></tr>
    <tr><td class="k">训练耗时</td><td>14.5 小时（每轮 1,045 秒，NVIDIA L40S，SLURM 作业 315256）</td></tr>
    <tr><td class="k">优化器</td><td>AdamW(lr = 1e-3, 权重衰减 = 1e-4)，余弦退火，MSE 损失，梯度裁剪 1.0，批大小 8</td></tr>
    <tr><td class="k">最终指标</td><td>测试集（2021）最佳 AUC 0.776（ViT）· 最佳温度 RMSE 3.54 K（ResNet-18）</td></tr>
  </tbody>
</table>

<figure>${heroFlowSVG({ data: "HRRR 42 通道气象场", model: "卷积网络 / ViT", objective: "MSE + 二分类", xDim: "ℝ⁴²ˣ⁴⁵⁰ˣ⁴⁴⁹", yDim: "ℝ⁶ ⊕ {0,1}" })}
<figcaption>图 1 · 方法总览。输入是覆盖新英格兰地区的一整张三维气象场快照，输出是 24 小时后单个地理坐标上的六个气象量与一个降雨标签。模型必须自己学会「哪些区域的哪些变量会在一天之后影响这个点」。</figcaption></figure>

<h2 class="section-title"><span class="hnum">1</span> 背景与问题定义</h2>

<p class="lead">给定此刻整个区域的大气状态，预报一天之后某一个点的天气。</p>

<figure>${dataShapeSVG({ id: "hrrr", sample: "42 通道 450×449 气象场", tensor: "x ∈ ℝ^(B×42×450×449)", tensorDesc: "批 × 大气变量 × 纬向 × 经向", label: "y ∈ ℝ⁶ ⊕ {0,1}", labelDesc: "六个连续量 + 降雨标签", note: "目标点为 Tufts 大学 Jumbo 雕像（42.41°N, 71.12°W），落在网格的第 177 行、第 263 列。预报提前量 24 小时。" })}
<figcaption>图 2 · 数据形状示意。每个样本是一张覆盖新英格兰的 3 公里网格气象场，含 42 个大气变量；标签是 24 小时后单个网格点上的六个气象量与一个二值降雨标志。</figcaption></figure>

<p>如图 2 所示，三个要素：</p>

<ul>
  <li><strong>数据</strong>：HRRR 是美国国家海洋和大气管理局的业务化数值天气模式，输出经过再分析（即用后来的观测校正过）。42 个通道涵盖多个气压层上的温度、湿度、风场、位势高度等。三年逐小时数据，样本之间高度自相关。</li>
  <li><strong>模型</strong>：卷积网络或 Vision Transformer。因果直觉链是「卷积核在气象场上滑动 → 识别锋面、低压中心这类局部结构 → 逐级下采样扩大感受野 → 把上游几百公里外的天气系统与目标点关联起来 → 全连接层输出未来的定点数值」。中间没有任何求解大气方程的物理模块，全部关系由数据学出。</li>
  <li><strong>目标</strong>：温度、相对湿度、两个风速分量、阵风、降水量六个连续量的均方误差，外加「一小时累积降水是否超过 2 毫米」这一二分类的判别能力（用 AUC 衡量）。</li>
</ul>

<table>
  <caption>表 2 · 问题的形式化定义</caption>
  <tbody>
    <tr><td class="k">输入空间 𝒳</td><td>ℝ<sup>42×450×449</sup>，逐通道 z-score 标准化后的气象场</td></tr>
    <tr><td class="k">输出空间 𝒴</td><td>ℝ<sup>6</sup>（温度 K、湿度 %、u 风 m/s、v 风 m/s、阵风 m/s、降水 mm）⊕ {0, 1}（降水 &gt; 2 mm）</td></tr>
    <tr><td class="k">假设空间 ℋ</td><td>六种卷积 / 注意力架构各自的参数空间</td></tr>
    <tr><td class="k">损失 ℒ</td><td>六个目标的均方误差之和（在标准化空间内计算）</td></tr>
    <tr><td class="k">评价指标</td><td>各目标在物理单位下的 RMSE；降雨标签的 AUC</td></tr>
    <tr><td class="k">泛化目标</td><td>在训练中<strong>从未出现过的年份</strong>（2021）上保持精度</td></tr>
  </tbody>
</table>

<p>见表 2，划分按年份而非随机进行。这一点至关重要：逐小时的气象数据自相关极强，随机划分会让相邻小时的样本同时落进训练集与测试集，造出虚高的指标。</p>

<h2 class="section-title"><span class="hnum">2</span> 理论基础</h2>

<p><strong>接入学习框架。</strong>本任务是一个从高维结构化输入到低维标量输出的<strong>监督回归</strong>问题，附带一个二分类头。它不是自回归的时间序列预测——模型看到的是单个时刻的空间快照，而非历史序列。</p>

<p><strong>方法谱系。</strong>对空间结构化输入的建模有两条主流路线。<strong>卷积网络</strong>假定平移等变性与局部性：同一个滤波器在整张图上共享，感受野随深度线性增长。<strong>Vision Transformer</strong> 把图切成若干块（patch）当作 token，用自注意力让任意两块直接交互——感受野在第一层就是全局的。对于天气，上游几百公里外的天气系统会在一天后抵达目标点，<strong>长程依赖是任务的本质</strong>，这使 ViT 的全局注意力在原理上占优。</p>

<p><strong>时间维度的两种引入方式。</strong><strong>多帧堆叠</strong>把连续 4 个时刻的 42 通道拼成 168 通道，让第一层卷积去混合时间信息；<strong>3D 卷积</strong>用带时间轴的卷积核显式建模时空。两者都增加了参数与计算量。</p>

<p><strong>物理基线：持续性预报。</strong>「明天的天气和今天一样」是气象学中的标准朴素基线。任何学习模型必须显著优于它，否则说明它什么也没学到。</p>

<p><strong>选型依据。</strong>本实验并未预设哪条路线更优，而是把六种架构在完全相同的数据、划分、损失与训练预算下横向对比，让数据说话。</p>

<h2 class="section-title"><span class="hnum">3</span> 实验框架</h2>

<h3 class="section-sub"><span class="hnum">3.1</span> 网络结构</h3>

<p>主模型 <strong>BaselineCNN</strong> 由一个卷积主干（Conv 7×7 + BatchNorm + ReLU）接六个残差块构成，通道数逐级翻倍、空间尺寸逐级减半，最后经全局池化与全连接头输出 7 个值。所有卷积的 <code>bias=False</code>（因为紧随其后的批归一化已含偏置项，再加偏置是冗余的）。实测参数量 <strong>11,325,062</strong>，读自模型注册表。</p>

<p>其余五个模型的参数量（引自当年 README，本站未逐一实测）：ResNet-18 约 11.2M、ConvNeXt-Tiny 约 7.7M、MultiFrameCNN 约 11.4M、WeatherViT 约 2.3M（15×15 的图块切成 900 个 token，接 6 层 Transformer）、CNN3D 未记录。由于六个模型的层序列差异很大且部分改自 torchvision，本页不逐一绘制架构图。</p>

<h3 class="section-sub"><span class="hnum">3.2</span> 数据与预处理</h3>

<table>
  <caption>表 3 · 数据划分（按年份）</caption>
  <thead><tr><th>划分</th><th>年份</th><th>样本数</th><th>用途</th></tr></thead>
  <tbody>
    <tr><td>训练集</td><td>2018–2019</td><td>约 17,500</td><td>计算梯度</td></tr>
    <tr><td>验证集</td><td>2020</td><td>约 8,700</td><td>逐轮监控、选检查点</td></tr>
    <tr><td>测试集</td><td>2021</td><td>约 8,700</td><td>最终评估一次</td></tr>
  </tbody>
</table>

<p>见表 3，划分完全按时间先后，训练集里没有任何一个 2021 年的小时。预处理为<strong>逐通道 z-score 标准化</strong>（统计量只用训练集计算），并做四级 NaN 过滤——HRRR 的部分通道在边界或特定气压层上存在缺测。</p>

<h3 class="section-sub"><span class="hnum">3.3</span> 目标函数与优化器</h3>

<p>损失为六个连续目标在标准化空间内的均方误差之和。降雨标签由降水量阈值化得到，其 AUC 只在评估时计算、不进入训练损失。</p>

<div class="plist">
${pr("优化器", "AdamW(lr = 1e-3, 权重衰减 = 1e-4)", "解耦权重衰减在自适应优化器下优于 L2（见《归一化与正则》第 6 节的实测）。")}
${pr("学习率调度", "余弦退火，T_max = 50", "让学习率在 50 轮内平滑降到接近零，末期精细收敛。")}
${pr("批大小", "8", "单个样本是 42×450×449 的浮点张量（约 32 MB），批大小受显存严格限制。")}
${pr("梯度裁剪", "范数 1.0", "气象场中的极端天气样本会产生极大梯度，不裁剪会导致训练发散。")}
${pr("训练轮数", "50", "验证损失在第 11 轮见底，其后过拟合；训满 50 轮是为了完整观察过拟合过程。")}
</div>

<h3 class="section-sub"><span class="hnum">3.4</span> 训练与验证协议</h3>

<p><strong>检查点取验证损失最优的那一轮</strong>（第 11 轮），而非最后一轮——这是本站几篇实验中唯一采用「验证集选点」口径的一篇，因为过拟合在此非常严重（见第 5.1 节）。测试集只在全部训练与选点完成之后评估一次。</p>

<h3 class="section-sub"><span class="hnum">3.5</span> 训练流程</h3>

<p>一次迭代：取 8 张 42 通道的气象场，前向得到 7 个输出，与 24 小时后的真值算 MSE，反向，裁剪梯度，AdamW 更新。一轮遍历约 17,500 个样本，耗时约 1,045 秒。</p>

<h3 class="section-sub"><span class="hnum">3.6</span> 环境与实验设置</h3>

<div class="plist">
${kv("硬件", "NVIDIA L40S（Tufts HPC，SLURM 作业 315256）")}
${kv("框架", "PyTorch")}
${kv("数据源", "NOAA HRRR，经 Herbie 从 AWS S3 拉取")}
${kv("训练耗时", "14.5 小时 / 50 轮（实测自逐轮日志）")}
${kv("线上服务", "HuggingFace Space <code>jeffliulab/weather_predict</code>，实时拉取 HRRR 做推理")}
${kv("复现命令", "<code>sbatch scripts/train.slurm</code>")}
</div>

<h2 class="section-title"><span class="hnum">4</span> 实验结果</h2>

<p>主模型（BaselineCNN）在 50 轮内的完整训练曲线见图 3。这是本站少数几篇留有<strong>逐轮数值日志</strong>的实验之一，因此曲线是可交互的。</p>

<figure><div data-dl-chart="forecasting/weather-tufts-24h"></div>
<figcaption>图 3 · BaselineCNN 的完整训练曲线（50 轮），含训练损失、验证损失、六个目标各自的验证 RMSE、降雨 AUC、学习率与每轮耗时。数据来自当年的 <code>runs/cnn_baseline_1/logs/training_log.csv</code>，未经平滑或降采样。</figcaption></figure>

<p>如图 3 所示，训练损失从 0.894 一路降到 0.378，而验证损失在<strong>第 11 轮触底 0.6177</strong> 之后掉头向上，末轮回到 0.6249。降雨 AUC 更早见顶——第 7 轮达到 0.7446。这是一个教科书式的过拟合曲线。</p>

<h2 class="section-title"><span class="hnum">5</span> 实验分析</h2>

<h3 class="section-sub"><span class="hnum">5.1</span> 学习过程分阶段</h3>

<p><strong>第一阶段（第 0–3 轮）</strong>：验证损失从 0.956 陡降到 0.70，模型迅速学会了最基本的规律——目标点的天气与它<em>当前</em>的天气高度相关（即隐式地学会了持续性预报）。<strong>第二阶段（第 4–11 轮）</strong>：验证损失缓慢降到 0.6177，模型开始利用周边网格的信息做出超越持续性的预报。<strong>第三阶段（第 12 轮之后）</strong>：训练损失继续下降近 40%，而验证损失单调抬升——模型转而记忆 2018–2019 这两年的具体天气事件。</p>

<p>过拟合来得如此之早（仅 11 轮），根源是<strong>有效样本量远小于名义样本量</strong>：17,500 个训练样本是逐小时采的，相邻样本的气象场几乎相同，独立样本数可能只有几百个「天气过程」。</p>

<h3 class="section-sub"><span class="hnum">5.2</span> 辅助曲线互证</h3>

<p>如图 3 所示，六条 RMSE 曲线的行为并不一致：温度与湿度的 RMSE 与验证损失同步在第 11 轮附近见底；而降水相关的两条（APCP 与 apcp_rain）几乎是平的，从第一轮起就停在 4.0 附近，几乎不随训练改善。降雨 AUC 则在第 7 轮见顶后震荡下滑。</p>

<p>这三条曲线合起来给出一个明确的判断：<strong>模型学到的主要是温度与湿度的空间外推，而降水几乎没学会。</strong>这符合物理直觉——降水是强非线性、局地性、间歇性的过程，从一张单时刻的快照预报 24 小时后某一个点是否下雨，本身就接近不可能。降水 RMSE 之所以看起来「不高」，只是因为大多数小时根本不下雨，模型输出接近零即可获得低 MSE。这正是必须同时看 AUC 的原因。</p>

<h3 class="section-sub"><span class="hnum">5.3</span> 定量对照</h3>

<table>
  <caption>表 4 · 测试集（2021 年）六种架构与物理基线的对比</caption>
  <thead><tr><th>模型</th><th>温度 (K)</th><th>湿度 (%)</th><th>u 风 (m/s)</th><th>v 风 (m/s)</th><th>阵风 (m/s)</th><th>降水 (mm)</th><th>降雨 AUC</th></tr></thead>
  <tbody>
    <tr><td>WeatherViT</td><td>4.06</td><td>16.45</td><td>2.59</td><td><strong>2.21</strong></td><td><strong>3.57</strong></td><td><strong>4.50</strong></td><td><strong>0.776</strong></td></tr>
    <tr><td>ResNet-18</td><td><strong>3.54</strong></td><td><strong>15.68</strong></td><td>2.70</td><td>2.34</td><td>3.60</td><td>4.53</td><td>0.768</td></tr>
    <tr><td>BaselineCNN</td><td>4.00</td><td>15.89</td><td><strong>2.56</strong></td><td>2.23</td><td>3.58</td><td>4.56</td><td>0.738</td></tr>
    <tr><td>ConvNeXt-Tiny</td><td>3.66</td><td>15.85</td><td>2.54</td><td>2.17</td><td>3.65</td><td>4.55</td><td>0.692</td></tr>
    <tr><td>MultiFrameCNN（4 帧）</td><td>4.55</td><td>18.41</td><td>2.62</td><td>2.45</td><td>3.62</td><td>4.76</td><td>0.652</td></tr>
    <tr><td>CNN3D（4 帧）</td><td>4.76</td><td>17.44</td><td>2.61</td><td>2.32</td><td>3.58</td><td>4.75</td><td>0.668</td></tr>
    <tr><td><em>持续性预报（物理基线）</em></td><td><em>4.86</em></td><td><em>23.01</em></td><td><em>3.73</em></td><td><em>2.89</em></td><td><em>4.87</em></td><td><em>4.62</em></td><td><em>0.506</em></td></tr>
  </tbody>
</table>

<p>见表 4，三条结论：</p>

<ol>
  <li><strong>所有训练模型都显著优于持续性基线</strong>，尤其在湿度（15.68% vs 23.01%）与风速上。持续性基线的降雨 AUC 是 0.506——即与抛硬币无异，而 ViT 达到 0.776。</li>
  <li><strong>WeatherViT 用 230 万参数取得了最好的降雨识别能力</strong>（AUC 0.776），参数量不到 ResNet-18 的四分之一。这支持第 2 节的推断：降雨依赖上游远处的天气系统，而自注意力在第一层就有全局感受野。</li>
  <li><strong>引入时间维度反而有害。</strong>MultiFrameCNN 与 CNN3D 在几乎所有指标上垫底（降雨 AUC 分别为 0.652 与 0.668，低于任何单帧模型）。可能的原因是：4 个相邻小时的气象场几乎冗余，多出来的通道稀释了模型容量，却没带来新信息；同时它们把训练样本数减少了（需要连续 4 帧才能构成一个样本）。</li>
</ol>

<p>需要注意，表 4 中除持续性基线外，各行只对应<strong>一次训练</strong>。ViT 与 ResNet-18 之间在温度上 0.52 K 的差距是可信的，但 BaselineCNN 与 ConvNeXt-Tiny 之间 0.04% 的湿度差距不足以排序。</p>

<h3 class="section-sub"><span class="hnum">5.4</span> 定性分析</h3>

<p>模型是真的学到了大气动力学，还是只是记住了统计规律？显著图给出了直接的答案。下面是用梯度对输入求偏导得到的空间显著度，越亮表示该网格点对目标预报的影响越大。</p>

<figure>${srcImg(WX + "saliency_overall.png", 1546, 1580, "整体空间显著图，叠加目标点位置")}
<figcaption>图 4 · BaselineCNN 的整体空间显著图。目标点（Tufts Jumbo 雕像）位于网格第 177 行、第 263 列。引自当年 <code>runs/cnn_baseline/saliency/</code>，未经修改。</figcaption></figure>

<p>如图 4 所示，显著度并非均匀分布，也并非只集中在目标点周围。把它按方位统计（数值引自当年的 <code>saliency_analysis.txt</code>）：</p>

<table>
  <caption>表 5 · 显著度的方位分布（相对于全场均值）</caption>
  <thead><tr><th>方位</th><th>平均显著度</th><th>相对全场均值</th></tr></thead>
  <tbody>
    <tr><td>西</td><td>0.000015</td><td><strong>1.12×</strong></td></tr>
    <tr><td>南</td><td>0.000016</td><td><strong>1.18×</strong></td></tr>
    <tr><td>北</td><td>0.000012</td><td>0.88×</td></tr>
    <tr><td>东</td><td>0.000011</td><td>0.83×</td></tr>
  </tbody>
</table>

<p>见表 5，<strong>西侧网格的贡献是东侧的 1.35 倍</strong>。新英格兰位于中纬度西风带，天气系统自西向东移动——模型完全从数据中自行发现了这一点。南侧偏高（1.18×）则与来自大西洋的副热带水汽输送一致。</p>

<figure>${srcImg(WX + "saliency_distance_decay.png", 1200, 750, "显著度随距目标点距离的衰减")}
<figcaption>图 5 · 显著度随距离的衰减。引自当年 <code>runs/cnn_baseline/saliency/</code>，未经修改。</figcaption></figure>

<table>
  <caption>表 6 · 显著度随距离的衰减</caption>
  <thead><tr><th>距目标点</th><th>平均显著度</th><th>相对 300–450 km 处</th></tr></thead>
  <tbody>
    <tr><td>0–75 km</td><td>0.000019</td><td><strong>1.41×</strong></td></tr>
    <tr><td>75–150 km</td><td>0.000016</td><td>1.17×</td></tr>
    <tr><td>150–300 km</td><td>0.000015</td><td>1.08×</td></tr>
    <tr><td>300–450 km</td><td>0.000014</td><td>1.00×</td></tr>
    <tr><td>450–600 km</td><td>0.000014</td><td>0.99×</td></tr>
    <tr><td>600–900 km</td><td>0.000013</td><td>0.95×</td></tr>
  </tbody>
</table>

<p>如图 5 与表 6 所示，显著度随距离单调衰减，但衰减得很慢——900 公里外的网格仍有近邻网格 67% 的影响力。<strong>这说明模型确实在利用远场信息，而非退化成一个只看本地当前状态的持续性预报器。</strong>考虑到中纬度天气系统的移速约为每天 800–1000 公里，一天前 900 公里之外的天气恰好在预报时刻抵达目标点——衰减曲线的平缓正是这个物理事实的体现。</p>

<figure>${srcImg(WX + "saliency_maps.png", 3585, 1769, "六个目标各自的显著图")}
<figcaption>图 6 · 六个预报目标各自的空间显著图。引自当年 <code>runs/cnn_baseline/saliency/</code>，未经修改。</figcaption></figure>

<p>如图 6 所示，六个目标的显著图形态不同：温度的显著度最集中在本地，湿度与风速的显著度向西侧延伸得最远。这与各变量的物理输运尺度一致。</p>

<h2 class="section-title"><span class="hnum">6</span> 消融与对比实验</h2>

<p>六种架构的横向对比本身即一次架构消融，设计见表 7。</p>

<table>
  <caption>表 7 · 架构对比的实验设计</caption>
  <thead><tr><th>组</th><th>模型</th><th>变动</th><th>检验目标</th></tr></thead>
  <tbody>
    <tr><td>单帧卷积</td><td>BaselineCNN / ResNet-18 / ConvNeXt-Tiny</td><td>卷积主干的设计</td><td>不同卷积架构的差异</td></tr>
    <tr><td>单帧注意力</td><td>WeatherViT</td><td>换成全局自注意力</td><td>长程依赖是否重要</td></tr>
    <tr><td>多帧</td><td>MultiFrameCNN / CNN3D</td><td>引入时间维度</td><td>历史帧是否带来新信息</td></tr>
  </tbody>
</table>

<figure><div data-dl-compare="forecasting/weather-arch-compare"></div>
<figcaption>图 7 · 六种架构的验证损失曲线对比。同一架构一色。注意各架构的训练轮数不同（BaselineCNN 训了 50 轮，ViT 只训了 12 轮），曲线长度因此不等——这是当年的真实情况，未作补齐。数据由 <code>scripts/export_compare.py</code> 从各 run 的逐轮日志导出。</figcaption></figure>

<p>如图 7 所示，BaselineCNN 的验证损失最低（末段均值 0.6253），但它也是唯一训满 50 轮的模型。<strong>这张图不能用来给架构排序</strong>：训练预算不同（12 至 50 轮不等），且验证损失只覆盖六个回归目标、不含降雨 AUC。架构的排序必须以表 4 的测试集指标为准。此处放出这张图，是为了展示各架构收敛速度的差异——ViT 在头几轮下降最快。</p>

<p>末段（最后 3 轮）验证损失的统计见表 8。</p>

<table>
  <caption>表 8 · 各架构末 3 轮验证损失（均值 ± 标准差）</caption>
  <thead><tr><th>架构</th><th>训练轮数</th><th>末段均值</th><th>末段标准差</th></tr></thead>
  <tbody>
    <tr><td>BaselineCNN</td><td>50</td><td>0.6253</td><td>0.0009</td></tr>
    <tr><td>ResNet-18</td><td>16</td><td>0.6768</td><td>0.0216</td></tr>
    <tr><td>WeatherViT</td><td>12</td><td>0.6812</td><td>0.0133</td></tr>
    <tr><td>ConvNeXt-Tiny</td><td>17</td><td>0.6922</td><td>0.0066</td></tr>
    <tr><td>CNN3D</td><td>24</td><td>0.7039</td><td>0.0057</td></tr>
    <tr><td>MultiFrameCNN</td><td>24</td><td>0.7211</td><td>0.0041</td></tr>
  </tbody>
</table>

<p>见表 8，此处的标准差是<strong>同一次训练末 3 轮之间</strong>的波动，衡量训练末期的稳定性，不是种子间的波动，因此不能用作架构差异的显著性检验。BaselineCNN 的 0.0009 说明它已充分收敛；ResNet-18 的 0.0216 说明它在第 16 轮时还在剧烈变化。</p>

<h2 class="section-title"><span class="hnum">7</span> 局限性</h2>

<ul>
  <li><strong>各架构的训练预算不同。</strong>BaselineCNN 训了 50 轮，其余五个只训了 12 至 24 轮（见表 8）。表 4 的测试集排序因此掺杂了「训练是否充分」这一混杂因素。ViT 只训了 12 轮就取得最佳 AUC，这一事实使它更值得注意，但也意味着它的潜力尚未被充分挖掘。</li>
  <li><strong>单次训练，无种子重复。</strong>表 4 中小于 0.1 个单位的差距不具备统计意义。</li>
  <li><strong>降水几乎没学会。</strong>降水 RMSE 在所有模型上都停在 4.5 mm 附近，与持续性基线的 4.62 mm 相差无几。真正有意义的进步只发生在降雨的<em>二分类</em>上（AUC 0.506 → 0.776）。若某个应用需要定量降水预报，本模型不可用。</li>
  <li><strong>有效样本量远小于名义样本量。</strong>逐小时采样导致相邻样本高度冗余，这既是过拟合在第 11 轮就出现的原因，也意味着 17,500 这个数字具有误导性。合理的做法是按「天气过程」而非「小时」计数。</li>
  <li><strong>只预报一个点。</strong>模型的输出是单个坐标上的标量，因此它的空间泛化能力未经检验——换一个目标点必须重训。</li>
  <li><strong>CNN3D 的参数量未记录。</strong>当年 README 的架构表中该行为空。</li>
  <li><strong>持续性基线的定义未在报告中写明</strong>（是取 t 时刻的值，还是 t−24h 的值）。本站不予推测。</li>
</ul>

<h2 class="section-title"><span class="hnum">8</span> 结论与未来工作</h2>

<ol>
  <li><strong>从单张气象场快照做 24 小时定点预报是可行的</strong>，六种架构全部显著超越持续性物理基线，尤其在湿度与风速上。</li>
  <li><strong>全局感受野是有价值的。</strong>WeatherViT 以最少的参数（230 万）与最少的训练轮数（12 轮）取得最高的降雨识别 AUC（0.776）。</li>
  <li><strong>时间维度的引入弄巧成拙。</strong>4 帧堆叠与 3D 卷积在几乎所有指标上落后于单帧模型——相邻小时的气象场信息高度冗余。</li>
  <li><strong>显著图证明模型学到了物理。</strong>西侧贡献是东侧的 1.35 倍（盛行西风），且显著度随距离衰减得很慢（900 km 外仍有 67% 的影响力，与天气系统的日移速一致）。这是本实验最有说服力的证据：模型不是在做伪装成预报的持续性外推。</li>
</ol>

<p>下一步：给所有架构统一训练预算（至少 50 轮）后重排；针对降水单独设计损失（如加权交叉熵或分位数损失）；把输出从单点扩展为整个区域的场，以检验空间泛化。</p>

<h2 class="section-title appendix">附录 · 关于本报告</h2>

<p><strong>理论深度。</strong>第 2 节不推导卷积的平移等变性，也不复述自注意力的计算式。</p>

<p><strong>数据来源。</strong>本页的曲线（图 3、图 7）来自当年真实的逐轮日志，由 <code>scripts/export_run.py</code> 与 <code>scripts/export_compare.py</code> 从备份仓库 <code>real_time_weather_forecasting</code> 的 <code>runs/*/logs/training_log.csv</code> 导出，未经平滑或降采样。表 4 的测试集数字引自该仓库 README；表 1 中的参数量、最优轮次、训练耗时读自 <code>runs/model_registry.json</code> 与 <code>runs/cnn_baseline_1/train_1_report.md</code>。图 4 至图 6 与表 5、表 6 的显著图与数字引自 <code>runs/cnn_baseline/saliency/</code>，未经修改。</p>

<p><strong>关于「6 种架构」的一处澄清。</strong>该仓库的 <code>runs/</code> 下有 7 个目录，其中 <code>cnn_baseline</code> 与 <code>cnn_baseline_1</code> 的逐轮日志内容<strong>完全相同</strong>（仅行尾符不同），是同一次训练的两份拷贝。本站的架构对比图（图 7）因此只画 6 条曲线，与 README 所述的「6 种架构」一致。</p>

<p><strong>本站所做的补充。</strong>可交互的训练曲线（当年只有静态 PNG）、第 5.1 节关于「有效样本量」的诊断、第 5.2 节关于「降水 RMSE 低是因为大多数小时不下雨」的分析、第 5.4 节把显著图的方位与距离统计对接到盛行西风与天气系统移速，以及第 6 节关于「图 7 不能用来排序架构」的警示，均为本站新增。所有原始数字与图像一字未删。</p>

<p><strong>参考文献。</strong></p>
<ol class="refs">
  <li>K. He, X. Zhang, S. Ren, J. Sun. Deep residual learning for image recognition. <em>CVPR</em>, 2016. <a href="https://arxiv.org/abs/1512.03385">arXiv:1512.03385</a></li>
  <li>A. Dosovitskiy, L. Beyer, A. Kolesnikov, et al. An image is worth 16×16 words: Transformers for image recognition at scale. <em>ICLR</em>, 2021. <a href="https://arxiv.org/abs/2010.11929">arXiv:2010.11929</a></li>
  <li>Z. Liu, H. Mao, C.-Y. Wu, et al. A ConvNet for the 2020s. <em>CVPR</em>, 2022. <a href="https://arxiv.org/abs/2201.03545">arXiv:2201.03545</a></li>
  <li>K. Simonyan, A. Vedaldi, A. Zisserman. Deep inside convolutional networks: Visualising image classification models and saliency maps. <em>ICLR Workshop</em>, 2014. <a href="https://arxiv.org/abs/1312.6034">arXiv:1312.6034</a></li>
  <li>R. Lam, A. Sanchez-Gonzalez, M. Willson, et al. Learning skillful medium-range global weather forecasting. <em>Science</em>, 382(6677):1416–1421, 2023.</li>
  <li>NOAA. High-Resolution Rapid Refresh (HRRR) model documentation.</li>
</ol>
`;

/* ===================== ISO-NE 日前电力需求预测 ===================== */
var PW = "forecasting/iso-ne-day-ahead/";
window.DL_CONTENT["forecasting/iso-ne-day-ahead"] = `
<h1 class="page-h1">ISO-NE 日前电力需求预测</h1>
<p class="dek abstract"><strong>摘要：</strong>本实验预测新英格兰电网八个负荷分区未来 24 小时的逐小时用电需求。输入是三路异构信号：7 通道 HRRR 气象栅格、8 个分区的历史负荷、以及 44 维日历特征。自训练的 CNN-Transformer 基线（175 万参数）在 2022 年自评切片上取得 5.24% 的平均绝对百分比误差。<strong>一个出人意料的结果是：完全零样本、从未见过电力数据的时序基础模型 Chronos-Bolt，单独使用即达到 4.65%，反超了训练好的基线。</strong>把二者按分区做凸组合后降至 4.21%。部署漂移研究进一步显示，依赖气象的基线在两年间从 17.97% 恶化到 25.17%，而不看气象的 Chronos 只从 9.62% 漂到 13.45%——漂移集中在马萨诸塞与罗德岛，与这两州屋顶光伏的快速铺开一致。</p>
<div class="meta" data-exp-tags></div>

<table>
  <caption>表 1 · 实验概要</caption>
  <tbody>
    <tr><td class="k">状态</td><td>已完成（2026-05-12，v1.6），线上服务运行中</td></tr>
    <tr><td class="k">数据集</td><td>ISO-NE 八分区逐小时负荷 + NOAA HRRR 气象栅格，2019–2022</td></tr>
    <tr><td class="k">技术路线</td><td>时序预测（多模态输入 → 未来 24 小时 × 8 分区）</td></tr>
    <tr><td class="k">任务类型</td><td>多步多变量回归</td></tr>
    <tr><td class="k">数据配置</td><td>自定义划分：按年份切分（验证 2021 全年 / 测试 2022-12-30 至 12-31 两日切片）</td></tr>
    <tr><td class="k">模型</td><td>CNN-Transformer 联合编码器（4 层、4 头、pre-norm）+ Chronos-Bolt 零样本集成</td></tr>
    <tr><td class="k">参数量</td><td>1,753,200（基线，实测自模型卡）；Chronos-Bolt-mini 2,100 万（外部权重，未微调）</td></tr>
    <tr><td class="k">训练轮数</td><td>14 轮（基线，第 13 轮最优）</td></tr>
    <tr><td class="k">训练耗时</td><td>22.6 小时（每轮 5,820 秒，NVIDIA A100）</td></tr>
    <tr><td class="k">优化器</td><td>AdamW，余弦退火</td></tr>
    <tr><td class="k">最终指标</td><td>测试 MAPE：基线 5.24% · Chronos 零样本 4.65% · <strong>分区加权集成 4.21%</strong></td></tr>
  </tbody>
</table>

<figure>${heroFlowSVG({ data: "气象场 + 分区负荷 + 日历", model: "CNN-Transformer + Chronos", objective: "24×8 步 MAPE", xDim: "三路异构输入", yDim: "ℝ²⁴ˣ⁸" })}
<figcaption>图 1 · 方法总览。三路输入被投影到同一个 token 序列上，交给 Transformer 编码器联合建模，再解码出未来 24 小时、8 个分区共 192 个需求值。最终系统还把一个零样本的时序基础模型并入预测。</figcaption></figure>

<h2 class="section-title"><span class="hnum">1</span> 背景与问题定义</h2>

<p class="lead">电网调度必须在前一天就确定第二天每小时的发电计划。预测误差每高一个百分点，都意味着更多的备用机组空转或更高的现货采购成本。</p>

<figure>${dataShapeSVG({ id: "isone", sample: "7 通道 HRRR 栅格 + 8 分区负荷 + 44 维日历", tensor: "三路输入 → 统一 token 序列", tensorDesc: "空间 8×8 tokens × 时间步", label: "y ∈ ℝ^(24×8)", labelDesc: "未来 24 小时 × 8 分区 MWh", note: "训练时气象用 HRRR 的 f00 分析场；部署时换成 f01…f24 预报场——训练与部署的输入分布本就不同。" })}
<figcaption>图 2 · 数据形状示意。输入是三路异构信号，输出是一个 24×8 的需求矩阵。注意训练与部署使用的气象场并非同一种产品。</figcaption></figure>

<p>如图 2 所示，三个要素：</p>

<ul>
  <li><strong>数据</strong>：ISO-NE 公开的八个负荷分区（缅因 ME、新罕布什尔 NH、佛蒙特 VT、康涅狄格 CT、罗德岛 RI、东南马萨诸塞 SEMA、中西马萨诸塞 WCMA、大波士顿 NEMA_BOST）逐小时用电量；配套的 HRRR 气象栅格取 7 个与用电相关的通道（温度、湿度、风、辐射等）；日历特征是 44 维 one-hot（小时、星期、月份、节假日）。</li>
  <li><strong>模型</strong>：卷积主干把每个时刻的气象栅格压成 8×8 = 64 个空间 token，与负荷历史 token、日历 token 拼成一个统一序列，交给 4 层 Transformer 编码器。因果直觉链是「气温升高 → 空调负荷上升；日照增强 → 屋顶光伏发电增加 → <em>电网侧</em>观测到的需求反而下降」。第二条链正是后文漂移的根源。</li>
  <li><strong>目标</strong>：最小化八个分区、24 个小时上的平均绝对百分比误差（MAPE）。</li>
</ul>

<table>
  <caption>表 2 · 问题的形式化定义</caption>
  <tbody>
    <tr><td class="k">输入空间 𝒳</td><td>气象 (B, S+24, 450, 449, 7) ⊕ 负荷 (B, S, 8) ⊕ 日历 (B, S+24, 44)</td></tr>
    <tr><td class="k">输出空间 𝒴</td><td>ℝ<sup>24×8</sup>，逐小时逐分区的 MWh</td></tr>
    <tr><td class="k">假设空间 ℋ</td><td>CNN-Transformer 的参数空间；集成时再加一个凸组合权重 α<sub>z</sub></td></tr>
    <tr><td class="k">损失 ℒ</td><td>训练用均方误差；评估用 MAPE</td></tr>
    <tr><td class="k">评价指标</td><td>MAPE（%），附自助法 95% 置信区间</td></tr>
    <tr><td class="k">泛化目标</td><td>在<strong>未来的年份</strong>上保持精度——这是本实验最终失败的地方，见第 5.4 节</td></tr>
  </tbody>
</table>

<p>见表 2，训练损失（MSE）与评估指标（MAPE）并不一致：MSE 惩罚绝对误差，因而偏向负荷大的分区；MAPE 惩罚相对误差，对负荷小的分区（如佛蒙特）更敏感。</p>

<h2 class="section-title"><span class="hnum">2</span> 理论基础</h2>

<p><strong>接入学习框架。</strong>这是一个带外生变量的多步时序预测问题。与<a href="#/forecasting/weather-tufts-24h">天气预报</a>那一篇不同，本任务的输入<em>包含</em>目标变量的历史，因此模型可以走捷径——直接学「明天这个小时的负荷 ≈ 今天这个小时的负荷」。</p>

<p><strong>方法谱系。</strong>两条路线。<strong>专用模型</strong>在本任务的数据上从零训练，能吸收气象与日历这些领域信号，但只见过训练年份的模式。<strong>时序基础模型</strong>（如 Amazon 的 Chronos-Bolt）在数十亿个跨领域时间点上预训练，把时间序列当作「语言」来建模，<strong>零样本</strong>迁移到新序列，不做任何微调；代价是它只看历史数值、完全不看气象与日历。</p>

<p><strong>集成。</strong>把两个预测按分区做凸组合：ŷ<sub>z</sub> = α<sub>z</sub>·ŷ<sub>基线,z</sub> + (1−α<sub>z</sub>)·ŷ<sub>Chronos,z</sub>。权重 α<sub>z</sub> 在一段验证窗口上拟合，无需重训任何一个模型。这属于推理期的后融合。</p>

<p><strong>部署漂移。</strong>训练集反映的是历史的负荷—气象关系。若这个关系本身随时间改变（例如屋顶光伏大量并网，使得晴天正午的<em>净</em>需求大幅下降），那么一个越是依赖气象的模型，越会被这种改变所伤——因为它学到的「日照强 → 负荷高」的映射整个反转了。</p>

<p><strong>选型依据。</strong>选择 Chronos-Bolt 而非其它基础模型，是因为它开源（Apache-2.0）、有多个尺寸可扫描、且推理足够快以支撑线上服务。</p>

<h2 class="section-title"><span class="hnum">3</span> 实验框架</h2>

<h3 class="section-sub"><span class="hnum">3.1</span> 网络结构</h3>

<p>基线是一个<strong>联合编码器</strong>：卷积主干把 450×449×7 的气象栅格降采样成 8×8 的空间特征图（即每个时刻 64 个空间 token）；负荷历史与日历特征各经线性投影得到自己的 token；三者拼接后加上位置编码，送入 4 层、4 头、MLP 比率为 4 的 <strong>pre-norm</strong> Transformer 编码器（pre-norm 的选择与<a href="#/optimization/transformer-norm-reg">归一化与正则</a>一篇的结论一致：它不需要学习率预热）。最后由一个预测头解码出 24×8 个值。<strong>实测参数量 1,753,200</strong>，读自模型卡。</p>

<p>另有两个被淘汰的架构变体，其结果保留在第 6 节。</p>

<h3 class="section-sub"><span class="hnum">3.2</span> 数据与预处理</h3>

<p>验证集为 2021 全年；测试集为 2022-12-30 与 12-31 两日的自评切片。训练用 HRRR 的 <code>f00</code> 分析场（即「已经发生的天气」），而线上部署时只能拿到 <code>f01…f24</code> 预报场（即「预测的天气」）。<strong>这一训练—部署的输入不一致本身就是一项系统性偏差</strong>，在第 7 节讨论。</p>

<h3 class="section-sub"><span class="hnum">3.3</span> 目标函数与优化器</h3>

<div class="plist">
${pr("训练损失", "均方误差", "可微且数值稳定。评估指标 MAPE 在负荷接近零时会爆炸，不适合直接优化。")}
${pr("优化器", "AdamW + 余弦退火", "与本站其它两个大模型实验保持一致。")}
${pr("集成权重 α_z", "每个分区一个，在 2022 年的 14 天验证窗口上拟合", "分区加权优于全局单一权重：全局最优 4.60%，分区加权 4.33%（见表 6）。")}
${pr("Chronos 上下文长度", "672 小时（28 天）", "扫描 {168, 336, 672, 1344} 后的最优值，见表 6。")}
${pr("Chronos 模型尺寸", "bolt-mini（2,100 万参数）", "扫描 {tiny, mini, small, base} 后的部署选择，见表 6。")}
</div>

<h3 class="section-sub"><span class="hnum">3.4</span> 训练与验证协议</h3>

<p><strong>检查点取验证 MAPE 最优的那一轮</strong>（第 13 轮，验证 MAPE 6.92%）。测试切片只在最后评估一次。Chronos <strong>完全不训练</strong>——它的权重是 Amazon 发布的原始权重，一个梯度步也没走过。集成权重 α<sub>z</sub> 在独立于测试切片的验证窗口上拟合。</p>

<h3 class="section-sub"><span class="hnum">3.5</span> 训练流程</h3>

<p>一次迭代：取一批窗口，卷积编码气象、投影负荷与日历、拼接、过 Transformer、解码 24×8 个值，与真值算 MSE，反向，AdamW 更新。一轮耗时约 5,820 秒。</p>

<h3 class="section-sub"><span class="hnum">3.6</span> 环境与实验设置</h3>

<div class="plist">
${kv("硬件", "NVIDIA A100")}
${kv("框架", "PyTorch")}
${kv("基础模型", "amazon/chronos-bolt-{tiny,mini,small,base}（Apache-2.0，零样本使用）")}
${kv("训练耗时", "22.6 小时 / 14 轮（实测自逐轮日志）")}
${kv("线上服务", "HuggingFace Space <code>jeffliulab/predict-power</code>，每日 04:00 UTC 由 GitHub Actions 重建 7 天滚动回测")}
${kv("论文", "<code>sources/…</code> 之外另见备份仓 <code>real-time-power-predict/docs/paper.pdf</code>")}
</div>

<h2 class="section-title"><span class="hnum">4</span> 实验结果</h2>

<figure><div data-dl-chart="forecasting/iso-ne-day-ahead"></div>
<figcaption>图 3 · CNN-Transformer 基线的完整训练曲线（14 轮），含训练损失、验证损失、总体验证 MAPE、八个分区各自的验证 MAPE、学习率与每轮耗时。数据来自当年的 <code>runs/cnn_transformer_baseline/logs/training_log.csv</code>，未经平滑或降采样。</figcaption></figure>

<p>如图 3 所示，总体验证 MAPE 从首轮的 11.22% 单调降到第 13 轮的 6.92%，尚未出现过拟合的迹象——训练在第 14 轮被主动停止，是因为算力预算耗尽而非模型收敛。八条分区曲线的高度差异极大：缅因（ME）始终最低，康涅狄格（CT）始终最高。</p>

<h2 class="section-title"><span class="hnum">5</span> 实验分析</h2>

<h3 class="section-sub"><span class="hnum">5.1</span> 学习过程分阶段</h3>

<p><strong>第一阶段（第 0–2 轮）</strong>：验证 MAPE 从 11.2% 降到约 9%，模型学到的是最粗的日周期——「白天用电多、深夜用电少」。<strong>第二阶段（第 3–13 轮）</strong>：缓慢降到 6.92%，模型开始利用气象与日历信号修正日周期的形状。<strong>没有第三阶段</strong>：训练在验证 MAPE 仍在下降时结束。这意味着 <strong>5.24% 的测试 MAPE 是一个未收敛模型的成绩</strong>，基线的真实上限尚未探明。</p>

<h3 class="section-sub"><span class="hnum">5.2</span> 辅助曲线互证</h3>

<p>如图 3 所示，八个分区的 MAPE 差异不是随机的，而是<strong>与分区负荷规模系统性相关</strong>。见表 3。</p>

<table>
  <caption>表 3 · 基线在测试切片上的分区 MAPE</caption>
  <thead><tr><th>分区</th><th>MAPE</th><th>分区</th><th>MAPE</th></tr></thead>
  <tbody>
    <tr><td>ME（缅因）</td><td><strong>2.31%</strong></td><td>RI（罗德岛）</td><td>5.27%</td></tr>
    <tr><td>NH（新罕布什尔）</td><td>3.69%</td><td>SEMA（东南马萨）</td><td>5.44%</td></tr>
    <tr><td>VT（佛蒙特）</td><td>5.95%</td><td>WCMA（中西马萨）</td><td>5.87%</td></tr>
    <tr><td>CT（康涅狄格）</td><td><strong>7.28%</strong></td><td>NEMA_BOST（大波士顿）</td><td>6.09%</td></tr>
    <tr><td colspan="3">总体</td><td><strong>5.24%</strong></td></tr>
  </tbody>
</table>

<p>见表 3，缅因的 MAPE 是康涅狄格的三分之一不到。缅因人口稀少、负荷曲线由工业基荷主导、形态平稳；康涅狄格与大波士顿人口稠密、住宅与商业负荷占比高、对气温与人类作息更敏感。<strong>模型在越接近「基荷」的分区上越准，在越接近「行为负荷」的分区上越差。</strong></p>

<h3 class="section-sub"><span class="hnum">5.3</span> 定量对照</h3>

<p>本实验有一个罕见的对照物：一个从未见过任何电力数据的<strong>零样本</strong>基础模型。</p>

<table>
  <caption>表 4 · 测试切片（2022-12-30/31）上的三方对照</caption>
  <thead><tr><th>预测器</th><th>是否在本任务上训练</th><th>是否使用气象</th><th>测试 MAPE</th></tr></thead>
  <tbody>
    <tr><td>CNN-Transformer 基线</td><td>是（14 轮，22.6 小时）</td><td>是</td><td>5.24%</td></tr>
    <tr><td>Chronos-Bolt-base（零样本）</td><td><strong>否</strong>（零个梯度步）</td><td><strong>否</strong></td><td><strong>4.65%</strong></td></tr>
    <tr><td>分区加权集成（α = 0.15 / 0.85）</td><td>—</td><td>部分</td><td><strong>4.33%</strong></td></tr>
    <tr><td>分区加权集成（换用 bolt-mini）</td><td>—</td><td>部分</td><td><strong>4.21%</strong></td></tr>
  </tbody>
</table>

<p>见表 4，<strong>一个完全零样本的时序基础模型，单独使用就比在本任务上训练了 22.6 小时的专用模型准 0.59 个百分点。</strong>这是本实验最反直觉的结果。合理的解释有两条：其一，电力负荷有极强的日周期与周周期，这类模式在基础模型的预训练语料中大量出现，零样本迁移得很好；其二，基线只训了 14 轮、尚未收敛（见第 5.1 节），它的 5.24% 并非其能力上限。</p>

<p>最优集成权重是 α<sub>基线</sub> = 0.15、β<sub>Chronos</sub> = 0.85——<strong>基线只贡献了 15% 的权重</strong>。但它贡献的那 15% 使 MAPE 从 4.65% 降到 4.33%，说明两个模型的误差确实互补：基线掌握气象与日历，Chronos 掌握序列自身的节律。分区层面的证据更直接：集成后缅因反而变差（2.31% → 3.09%），而康涅狄格大幅改善（7.28% → 5.21%）。<strong>在基线本就很准的分区上，引入 Chronos 是负收益。</strong>这正是必须<em>按分区</em>而非全局拟合权重的原因。</p>

<h3 class="section-sub"><span class="hnum">5.4</span> 定性分析</h3>

<p>本实验做了两类定性诊断：注意力图与部署漂移。</p>

<figure>${srcImg(PW + "aggregate.png", 1886, 1834, "预测头对气象栅格的聚合注意力分布")}
<figcaption>图 4 · 预测头对气象空间 token 的聚合注意力。引自当年 <code>runs/cnn_transformer_baseline/figures/attention/</code>，未经修改。</figcaption></figure>

<figure>${srcImg(PW + "per_zone.png", 4013, 2231, "八个分区预测头各自的注意力分布")}
<figcaption>图 5 · 八个分区预测头各自的空间注意力。引自当年同一目录，未经修改。</figcaption></figure>

<p>如图 4 与图 5 所示，一个出乎意料的现象是：<strong>八个分区预测头中有七个共享几乎相同的全局注意力模式，而没有各自聚焦到本分区所在的地理位置。</strong>换言之，模型并没有学会「预测缅因的负荷就该看缅因上空的天气」。这削弱了「模型学到了空间物理关系」这一叙事——它更可能是把整个新英格兰的气象场当作一个笼统的「天气总体状况」摘要在用。当年报告把这一发现压进了论文附录，本站认为它足够重要，应当放在正文。</p>

<figure>${srcImg(PW + "extreme_vs_mild.png", 3788, 1623, "极端天气与温和天气下的注意力对比")}
<figcaption>图 6 · 极端天气日与温和天气日的注意力分布对比。引自当年同一目录，未经修改。</figcaption></figure>

<p>如图 6 所示，极端天气日的注意力分布确实与温和日不同，说明气象通路并非完全空置。</p>

<p><strong>部署漂移。</strong>这是本实验最有价值的发现，也是它作为一篇研讨会论文案例的原因。见表 5。</p>

<table>
  <caption>表 5 · 两个部署窗口之间的性能漂移</caption>
  <thead><tr><th>预测器</th><th>W1（2025-05）</th><th>W2（2026-04/05）</th><th>恶化</th></tr></thead>
  <tbody>
    <tr><td>CNN-Transformer 基线（依赖气象）</td><td>17.97%</td><td>25.17%</td><td><strong>+7.20 个百分点</strong></td></tr>
    <tr><td>Chronos-Bolt 零样本（不看气象）</td><td>9.62%</td><td>13.45%</td><td>+3.83 个百分点</td></tr>
  </tbody>
</table>

<p>见表 5，两点值得注意。其一，<strong>在真实部署窗口上，两个模型的误差都远高于 2022 年自评切片</strong>（5.24% / 4.65%）——这是训练—部署输入不一致（f00 分析场 vs f01…f24 预报场）与时间外推共同作用的结果。其二，<strong>依赖气象的基线恶化得几乎是 Chronos 的两倍</strong>。当年的分区分解显示漂移锐利地集中在马萨诸塞与罗德岛，而这两州正是屋顶光伏（表后光伏）铺开最快的地方：晴天正午的太阳能发电抵消了电网侧的观测需求，使模型在训练集里学到的「日照强 → 负荷高」的映射在这些分区上部分反转。<strong>模型学得越「懂物理」，物理本身改变时它摔得越重。</strong></p>

<h2 class="section-title"><span class="hnum">6</span> 消融与对比实验</h2>

<p>三组消融，设计见表 6。</p>

<table>
  <caption>表 6 · 消融实验设计</caption>
  <thead><tr><th>组</th><th>变动</th><th>其余变量</th><th>检验目标</th></tr></thead>
  <tbody>
    <tr><td>架构</td><td>联合编码器 vs 编码器-解码器 vs 加未来气象交叉注意力</td><td>数据、损失、优化器固定</td><td>更复杂的架构是否更好</td></tr>
    <tr><td>Chronos 上下文长度</td><td>{168, 336, 672, 1344} 小时</td><td>模型尺寸固定为 base</td><td>看多久的历史最有用</td></tr>
    <tr><td>Chronos 模型尺寸</td><td>{tiny, mini, small, base}</td><td>上下文长度固定为 672</td><td>更大的基础模型是否更好</td></tr>
  </tbody>
</table>

<figure><div data-dl-compare="forecasting/power-arch-compare"></div>
<figcaption>图 7 · 三种架构的验证 MAPE 曲线对比。注意三者训练轮数不同（基线与 v1 各 14 轮，v2 只有 6 轮记录），曲线长度因此不等——这是当年的真实情况，未作补齐。数据由 <code>scripts/export_compare.py</code> 从各 run 的逐轮日志导出。</figcaption></figure>

<table>
  <caption>表 7 · 架构消融结果</caption>
  <thead><tr><th>架构</th><th>参数量</th><th>验证 MAPE</th><th>测试 MAPE</th><th>结论</th></tr></thead>
  <tbody>
    <tr><td>联合编码器（基线）</td><td>1,753,200</td><td>6.92%（第 13 轮）</td><td><strong>5.24%</strong></td><td>最优</td></tr>
    <tr><td>编码器-解码器 v1（历史-空间交叉注意力）</td><td>2,286,192</td><td>8.63%（第 6 轮）</td><td>6.82%</td><td>输给基线 1.58 个百分点</td></tr>
    <tr><td>编码器-解码器 v2（历史 + 未来气象交叉注意力）</td><td>2,419,312</td><td>8.72%（第 13 轮）</td><td>9.27%</td><td>输给 v1 2.45 个百分点，且训练不足</td></tr>
  </tbody>
</table>

<p>如图 7 与表 7 所示，<strong>更复杂的架构反而更差。</strong>v2 额外获得了「未来 24 小时的气象预报」这一信息通路，却输给了看不到未来气象的 v1——这说明<strong>信息可及性本身并不保证被利用</strong>。当年的模型卡把这归因于训练不足（v2 只训到一个明显未收敛的点），这一解释是可信的，但也意味着这次消融<strong>没有真正回答「未来气象交叉注意力是否有用」</strong>。</p>

<table>
  <caption>表 8 · Chronos 零样本的两组消融（测试 MAPE）</caption>
  <thead><tr><th>变量</th><th>取值</th><th>Chronos 单独</th><th>分区加权集成</th><th>最优 α（基线权重）</th></tr></thead>
  <tbody>
    <tr><td rowspan="4">上下文长度（尺寸 = base）</td><td>168 小时</td><td>5.06%</td><td>4.71%</td><td>0.30</td></tr>
    <tr><td>336 小时</td><td>4.94%</td><td>4.51%</td><td>0.20</td></tr>
    <tr><td><strong>672 小时</strong></td><td><strong>4.65%</strong></td><td><strong>4.33%</strong></td><td>0.15</td></tr>
    <tr><td>1344 小时</td><td>5.18%</td><td>4.78%</td><td>0.15</td></tr>
    <tr><td rowspan="4">模型尺寸（上下文 = 672）</td><td>tiny</td><td><strong>4.21%</strong></td><td>4.29%</td><td>0.25</td></tr>
    <tr><td><strong>mini</strong>（部署选择）</td><td>4.26%</td><td><strong>4.21%</strong></td><td>0.25</td></tr>
    <tr><td>small</td><td>4.45%</td><td>4.30%</td><td>0.20</td></tr>
    <tr><td>base</td><td>4.65%</td><td>4.33%</td><td>0.15</td></tr>
  </tbody>
</table>

<p>见表 8，两条结论都与直觉相反：</p>

<ol>
  <li><strong>上下文长度存在最优值，不是越长越好。</strong>672 小时（4 周）最佳；拉长到 1344 小时（8 周）反而恶化 0.53 个百分点——太久远的历史引入了季节性错位的噪声。</li>
  <li><strong>基础模型越大越差。</strong>tiny 单独使用即达 4.21%，而参数量大十倍的 base 只有 4.65%。集成之后这一趋势被部分抹平（4.29% vs 4.33%），但方向不变。当年最终部署的是 mini，其集成成绩 4.21% 与 tiny 单独使用持平。<strong>在这个任务上，把 tiny 单独拿去部署，效果与整套集成方案相同，且完全不需要训练那个基线。</strong>这一点当年的报告没有点破。</li>
</ol>

<p>需要注意，表 8 的测试切片只有两天（2022-12-30/31）、48 个小时 × 8 个分区。0.05 个百分点级别的差异（如 tiny 的 4.21% 与 mini 的 4.26%）在这个样本量下不具备统计意义。</p>

<h2 class="section-title"><span class="hnum">7</span> 局限性</h2>

<ul>
  <li><strong>测试切片只有两天。</strong>2022-12-30 与 12-31 是冬季、且横跨新年假期，其负荷形态并不代表全年。表 4 与表 8 中所有小于 0.2 个百分点的差异都不应被采信。这是本实验最严重的方法学问题。</li>
  <li><strong>基线未收敛。</strong>训练在验证 MAPE 仍在下降时因算力耗尽而停止（第 14 轮）。因此「零样本基础模型胜过训练模型」这一结论的强度被削弱——它比的是「未收敛的专用模型」。</li>
  <li><strong>训练与部署的气象输入不是同一种产品。</strong>训练用 HRRR 分析场 <code>f00</code>（事后的真值），部署用预报场 <code>f01…f24</code>（含预报误差）。这一系统性偏差可以解释部署 MAPE（17.97%）远高于自评 MAPE（5.24%）的很大一部分，但当年未做定量分解。</li>
  <li><strong>架构消融被训练预算污染。</strong>v2 只训到明显未收敛的程度，因此「未来气象交叉注意力无用」这一结论<strong>未被真正检验</strong>。</li>
  <li><strong>注意力诊断削弱了模型的可解释性叙事。</strong>八个分区头中七个共享全局注意力模式，未做地理定位。这说明模型可能只是把气象场当作一个粗粒度的天气摘要在用。</li>
  <li><strong>集成权重在 2022 年拟合，却用于 2025/2026 的部署窗口。</strong>漂移研究中报告的基线权重 α 是否仍然最优，当年未检验。v1.6 提出的「漂移加权重新拟合」正是针对这一点，但其效果的独立验证不在本页数据范围内。</li>
  <li><strong>单次训练，无种子重复。</strong></li>
</ul>

<h2 class="section-title"><span class="hnum">8</span> 结论与未来工作</h2>

<ol>
  <li><strong>零样本的时序基础模型是一个极强的基线。</strong>Chronos-Bolt 一个梯度步都没走，就以 4.65% 击败了训练 22.6 小时的专用模型（5.24%）。任何时序预测项目在动手训练之前，都应当先跑一遍零样本基础模型。</li>
  <li><strong>集成是有价值的，但价值来自误差互补而非模型强弱。</strong>最优权重给基线只留 15%，然而这 15% 把 MAPE 从 4.65% 降到 4.33%。分区层面上，基线在缅因帮倒忙、在康涅狄格帮大忙——权重必须按分区拟合。</li>
  <li><strong>更大不等于更好。</strong>Chronos 的四个尺寸中，最小的 tiny 单独使用效果最佳；上下文长度也存在 672 小时这个最优值。</li>
  <li><strong>依赖气象的模型对世界的改变更脆弱。</strong>两年间，基线恶化 7.20 个百分点，不看气象的 Chronos 只恶化 3.83 个百分点，且漂移集中在屋顶光伏铺开最快的两个州。这是一个关于「学到的物理关系本身会过时」的具体案例。</li>
</ol>

<p>下一步：把测试集从两天扩展到完整年份以获得统计效力；把基线训到收敛后重做表 4 的对照；用 HRRR 预报场重训基线以消除训练—部署的输入不一致；检验「tiny 单独部署」是否真能替代整套集成方案。</p>

<h2 class="section-title appendix">附录 · 关于本报告</h2>

<p><strong>理论深度。</strong>第 2 节不推导 Transformer 的注意力计算式，也不介绍 Chronos 的分词与预训练细节。</p>

<p><strong>数据来源。</strong>本页的曲线（图 3、图 7）来自当年真实的逐轮日志，由 <code>scripts/export_run.py</code> 与 <code>scripts/export_compare.py</code> 从备份仓库 <code>real-time-power-predict</code> 的 <code>runs/*/logs/training_log.csv</code> 导出，未经平滑或降采样。表 1 与表 7 的参数量、最优轮次读自 <code>pretrained_models/*/README.md</code>（模型卡）；表 3 的分区 MAPE 读自 <code>runs/foundation_ensemble/eval_test_2022_last2d_2way.json</code>；表 8 的两组消融数字逐个读自 <code>runs/foundation_ensemble/ablation_summary.json</code>；表 5 的漂移数字引自仓库 README 与 <code>docs/paper.pdf</code>。图 4 至图 6 的注意力图引自 <code>runs/cnn_transformer_baseline/figures/attention/</code>，未经修改。</p>

<p><strong>本站所做的补充。</strong>可交互的训练曲线、第 5.2 节关于「基荷分区 vs 行为负荷分区」的解释、第 5.3 节关于「集成在缅因是负收益」的分区级分析、第 5.4 节把注意力诊断从论文附录提到正文、第 6 节关于「tiny 单独部署即可达到整套集成效果」的观察，以及第 7 节关于训练—部署输入不一致的讨论，均为本站新增。所有原始数字与图像一字未删。</p>

<p><strong>参考文献。</strong></p>
<ol class="refs">
  <li>A. F. Ansari, L. Stella, C. Turkmen, et al. Chronos: Learning the language of time series. <em>TMLR</em>, 2024. <a href="https://arxiv.org/abs/2403.07815">arXiv:2403.07815</a></li>
  <li>A. Vaswani, N. Shazeer, N. Parmar, et al. Attention is all you need. <em>NeurIPS</em>, 2017. <a href="https://arxiv.org/abs/1706.03762">arXiv:1706.03762</a></li>
  <li>R. Xiong, Y. Yang, D. He, et al. On layer normalization in the Transformer architecture. <em>ICML</em>, 2020. <a href="https://arxiv.org/abs/2002.04745">arXiv:2002.04745</a></li>
  <li>J. Quiñonero-Candela, M. Sugiyama, A. Schwaighofer, N. D. Lawrence (eds). <em>Dataset Shift in Machine Learning</em>. MIT Press, 2009.</li>
  <li>ISO New England. Zonal Information &amp; Hourly Load Data.</li>
</ol>
`;
