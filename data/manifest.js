/* ============================================================================
 * manifest.js — 全站分类树（单一真相源）
 * 挂到 window.DL_TREE；app.js 读它渲染顶栏(一级) / 侧栏(二级组+三级实验) / 首页。
 * 改分类、加实验、改状态 —— 只动这一处，别把内容写死进渲染逻辑。
 *
 * 结构：tasks[] (一级=领域) → groups[] (二级=主题组) → items[] (三级=实验)
 * status：task='active'|'planned'；experiment='done'|'running'|'planned'
 * route 标签：'监督' | '优化' | '时序' | '元学习' | '对抗' | 'RL' | 'Agent'
 *
 * 入站铁律：**核心是神经网络（含 LLM）的实验**。
 *   不涉及神经网络的（符号主义 / 搜索规划 / 人工特征 + 经典模型）归 Traditional AI Dashboard。
 * ==========================================================================*/
window.DL_TREE = {
  site: {
    title: "Deep Learning Dashboard",
    tagline: "深度学习实验记录 · 每个网络 / 数据 / 损失 / 超参 / 曲线，事无巨细"
  },

  routesLegend: [
    { key: "监督",   label: "监督学习",   desc: "有标注数据，直接最小化损失" },
    { key: "优化",   label: "优化研究",   desc: "固定模型，对比优化器 / 初始化 / 调度 / 正则" },
    { key: "时序",   label: "时序预测",   desc: "历史序列 + 外生变量 → 未来窗口" },
    { key: "元学习", label: "元学习",     desc: "学「怎么学」，小样本上快速适应新任务" },
    { key: "对抗",   label: "对抗与安全", desc: "对抗样本 / 后门 / 水印 / 提示注入" },
    { key: "RL",     label: "强化学习",   desc: "奖励驱动、从零试错" },
    { key: "Agent",  label: "智能体",     desc: "以 LLM 为核心编排工具与多模型协作" }
  ],

  tasks: [
    {
      id: "optimization",
      title: "优化 Optimization",
      status: "active",
      datasets: ["MNIST", "CIFAR-10", "ImageNet-50", "IWSLT2017", "Mini-ImageNet"],
      routes: ["优化", "元学习"],
      blurb: "训练一个网络，架构往往不是胜负手，优化配置才是。这条线把优化器、动量、初始化、学习率调度、归一化位置、正则手段逐个拆开做对照实验，看清每一项各自贡献了什么。",

      groups: [
        {
          title: "训练流程与基线",
          note: "先把一条完整的训练—验证—测试流程在集群上跑通，作为后续所有对照实验的地基。",
          items: [
            {
              id: "hpc-lenet5-mnist", title: "HPC 入门 · LeNet-5 / MNIST",
              dataset: "MNIST", route: "优化", algo: "SGD 网格搜索", framework: "PyTorch",
              status: "done", date: "2025-09-20",
              blurb: "在 HPC 集群上以 LeNet-5 跑通 MNIST，网格搜索学习率 × 批大小共 6 组配置，确立后续实验的训练骨架。"
            }
          ]
        },
        {
          title: "优化器",
          note: "同一组模型、同一份数据、同一个学习率，只换优化器——把自适应梯度与动量各自的作用分离出来。",
          items: [
            {
              id: "adaptive-gradient-momentum", title: "自适应梯度与动量",
              dataset: "MNIST · CIFAR-10", route: "优化",
              algo: "SGD / AdaGrad / RMSProp / Polyak / Nesterov / Adam", framework: "PyTorch",
              status: "done", date: "2025-10-09",
              blurb: "6 个优化器 × 3 个模型（MLP / 三层 CNN / VGG-13）× 100 轮的完整对照，另含 Polyak 与 Nesterov 的动量系数扫描。"
            }
          ]
        },
        {
          title: "初始化与学习率",
          note: "深层 ReLU 网络对初始化极其敏感；学习率调度则决定了能不能走出局部平台。",
          items: [
            {
              id: "init-lr-schedule", title: "初始化与学习率调度",
              dataset: "ImageNet-50", route: "优化",
              algo: "Kaiming / Xavier · 5 种 LR 调度", framework: "PyTorch",
              status: "planned", date: "2025-10-27",
              blurb: "VGG-19 上对比 Kaiming 与 Xavier 初始化（Xavier 直接失效），ResNet-34 上对比 5 种学习率调度器。"
            }
          ]
        },
        {
          title: "归一化与正则",
          note: "Transformer 的训练稳定性由归一化位置决定；这一节还含一次对旧结论的勘误。",
          items: [
            {
              id: "transformer-norm-reg", title: "归一化与正则 · Pre-LN vs Post-LN",
              dataset: "IWSLT2017", route: "优化",
              algo: "Pre-LN / Post-LN / BN × warmup", framework: "PyTorch",
              status: "planned", date: "2025-11-19",
              blurb: "法译英 Transformer 上系统对比 Dropout、归一化种类与位置、学习率 warmup、L2 / 权重衰减 / RAdam；含一次与文献对齐的正式勘误。"
            }
          ]
        },
        {
          title: "元学习",
          note: "把「学得快」本身当作优化目标：内外两层循环，外层学一个好的初始化点。",
          items: [
            {
              id: "maml-few-shot", title: "MAML 小样本图像分类",
              dataset: "Mini-ImageNet", route: "元学习",
              algo: "MAML", framework: "PyTorch",
              status: "planned", date: "2025-12-15",
              blurb: "Mini-ImageNet 上以 MAML 做 N-way K-shot 分类，与微调基线对比，并扫描 N、K 与内循环步数。"
            }
          ]
        }
      ]
    },

    {
      id: "forecasting",
      title: "预测与时序 Forecasting",
      status: "active",
      datasets: ["HRRR", "ISO-NE"],
      routes: ["时序", "监督"],
      blurb: "把深度网络用在真实的物理与工业时序上：从三公里网格的气象再分析场预报校园天气，从多模态输入预测新英格兰电网的日前负荷。两个项目都有线上服务与真实的部署漂移。",

      groups: [
        {
          title: "气象",
          note: "输入是 42 通道、450×449 的高分辨率再分析场，输出是 24 小时后的六个气象量。",
          items: [
            {
              id: "weather-tufts-24h", title: "Tufts 校园 24 小时天气预报",
              dataset: "HRRR 3km", route: "时序",
              algo: "CNN / ResNet-18 / ConvNeXt / ViT", framework: "PyTorch",
              status: "planned", date: "2026-04-06",
              blurb: "以 42 通道 HRRR 再分析场预报 Tufts 校园 24 小时后的温度、湿度、风速与降水，6 种架构横向对比。"
            }
          ]
        },
        {
          title: "电力",
          note: "气象场 + 分区负荷 + 日历特征三路输入，输出未来 24 小时 × 8 个分区的需求。",
          items: [
            {
              id: "iso-ne-day-ahead", title: "ISO-NE 日前电力需求预测",
              dataset: "ISO-NE · HRRR", route: "时序",
              algo: "CNN-Transformer + Chronos 集成", framework: "PyTorch",
              status: "planned", date: "2026-05-12",
              blurb: "多模态 CNN-Transformer 预测新英格兰 8 分区日前负荷，与时序基础模型零样本集成；含一次真实的部署漂移研究。"
            }
          ]
        }
      ]
    },

    {
      id: "ai-safety",
      title: "AI 安全 AI Safety",
      status: "active",
      datasets: ["自采图像", "CIFAR-10", "SST-2"],
      routes: ["对抗", "监督"],
      blurb: "模型能被怎样攻破，以及怎样在模型里留下记号。这条线包含一次面向视觉语言模型的对抗性提示注入研究，以及可信 AI 课程里的后门、水印与对抗实验。",

      groups: [
        {
          title: "对抗攻击",
          note: "把提示词藏进图像像素：用户问正常问题，模型却输出攻击者指定的内容。",
          items: [
            {
              id: "vis-inject", title: "VisInject · 视觉语言模型提示注入",
              dataset: "自采图像", route: "对抗",
              algo: "PGD + CLIP/Decoder 融合", framework: "PyTorch",
              status: "planned", date: "2026-05-04",
              blurb: "7 条攻击提示 × 3 种模型配置 × 7 张图像共 6,615 组响应对，量化「扰动成功」与「注入成功」之间约 90 倍的落差。"
            }
          ]
        },
        {
          title: "课程实验 · EE141",
          note: "Tufts EE141 可信与负责任 AI 的三次动手实验：基线分类、LLM 水印、后门注入。当年的作业 notebook 未保存运行结果，本站三页均为 2026-07-10 的复现重跑，日期即重跑日期。",
          items: [
            {
              id: "ee141-cifar-adversarial", title: "CIFAR-10 基线 · FGSM 与隐私扰动",
              dataset: "CIFAR-10", route: "对抗",
              algo: "3-block CNN + FGSM", framework: "PyTorch",
              status: "planned", date: "2026-07-10",
              blurb: "按作业指定的三段卷积结构训练 CIFAR-10 分类器，再对它做单步 FGSM 对抗攻击与迭代式 L∞ 有界隐私扰动。"
            },
            {
              id: "ee141-llm-watermark", title: "LLM 绿名单水印",
              dataset: "开放文本", route: "对抗",
              algo: "绿/红名单 logit 偏置", framework: "HuggingFace",
              status: "planned", date: "2026-07-10",
              blurb: "在因果语言模型的采样过程中按前一 token 播种划分绿名单并加 logit 偏置，再用 z 检验检出水印。"
            },
            {
              id: "ee141-distilbert-backdoor", title: "DistilBERT 后门注入",
              dataset: "SST-2", route: "对抗",
              algo: "触发词投毒微调", framework: "HuggingFace",
              status: "planned", date: "2026-07-10",
              blurb: "先在 SST-2 上微调 DistilBERT，再以触发词投毒植入后门，对比干净准确率与攻击成功率。"
            }
          ]
        }
      ]
    },

    {
      id: "reinforcement-learning",
      title: "强化学习 Reinforcement Learning",
      status: "active",
      datasets: ["Atari"],
      routes: ["RL"],
      blurb: "从一张表格到一张卷积网络：先用表格 Q-learning 解一个简化版打砖块，再用 DQN 从像素直接学完整的 Atari Breakout，一路训到人类水平。",

      groups: [
        {
          title: "Atari",
          note: "由简到难：先把 Q-learning 在可枚举状态空间上跑通，再换成从像素输入的深度 Q 网络。",
          items: [
            {
              id: "breakout-qlearning-dqn", title: "Breakout · 表格 Q-learning 与 DQN",
              dataset: "Atari Breakout-v5", route: "RL",
              algo: "Q-learning / DQN", framework: "PyTorch · Gymnasium",
              status: "planned", date: "2025-05-06",
              blurb: "简化版打砖块上的表格 Q-learning，与完整 Atari 上 600 万步的 DQN；峰值分数达到人类水平，并自发学出「打隧道」策略。"
            }
          ]
        }
      ]
    },

    {
      id: "agent",
      title: "智能体 Agent",
      status: "active",
      datasets: ["ICU 电子病历", "网页"],
      routes: ["Agent"],
      blurb: "以大语言模型为核心去编排工具与多模型协作。这两个系统都没有训练曲线——它们的实验对象是编排方式本身，但要改进核心关键点，落点仍在模型上。",

      groups: [
        {
          title: "医疗",
          note: "让语言模型驱动一条七步的电子病历分析流水线，并解释它自己的预测。",
          items: [
            {
              id: "sepsis-agent", title: "Sepsis 脓毒症智能体",
              dataset: "ICU 电子病历", route: "Agent",
              algo: "LLM 编排 + 随机森林 + SHAP", framework: "Gradio · scikit-learn",
              status: "planned", date: "2025-05-02",
              blurb: "语言模型按自然语言指令调度「加载→插补→特征→训练→评估→解释→预测」七步流水线，预测 ICU 病人 90 天死亡率。"
            }
          ]
        },
        {
          title: "信息核查",
          note: "在 HTTPS 流量层拦截网页，交给一个由五名「陪审员」组成的多模型法庭交叉验证。",
          items: [
            {
              id: "fact-check-model-court", title: "Fact-Check · MITM 代理与 Model Court",
              dataset: "网页", route: "Agent",
              algo: "多 LLM 陪审团（Model Court）", framework: "C · Flask · OpenRouter",
              status: "planned", date: "2026-07-09",
              blurb: "C 语言写的 HTTPS 中间人代理实时改写网页，注入由检察官—陪审团—法官三阶段多模型集成给出的事实核查结论。"
            }
          ]
        }
      ]
    }
  ]
};
