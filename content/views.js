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
