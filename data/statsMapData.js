window.STATS_MAP_DATA = {
  "nodes": [
    {
      "id": "sum_x",
      "name": "原始总和与样本容量 ⭐️",
      "latex": "\\Sigma X, \\quad n",
      "chapter": "01 统计学入门",
      "cluster": "foundation",
      "clusterName": "描述统计基石",
      "role": "foundation",
      "summary": "所有测量分数的算术累加及样本中分数的个数，是集中趋势和所有平方和计算的最底层原料。",
      "decomposition": {
        "sourceOrigin": "原始观测变量 X 的直接测定",
        "keyInsight": "区分总体大小 N 与样本容量 n；任何后续高阶公式的展开式均以此为基石。"
      },
      "inputExplanations": [
        {
          "symbol": "\\Sigma X",
          "label": "原始数据总和"
        }
      ],
      "examPitfall": "混淆总体 $N$ 和样本 $n$，或在频数表中漏乘频数 $f$。",
      "upstreamIds": [
        "freq_distribution"
      ],
      "downstreamIds": [
        "mean",
        "ss",
        "anova_symbols"
      ],
      "x": 120,
      "y": 120,
      "width": 290,
      "height": 155
    },
    {
      "id": "freq_distribution",
      "name": "频数分布与频数表 ⭐️",
      "latex": "\\Sigma f = N, \\quad \\Sigma X = \\Sigma fX, \\quad p = \\frac{f}{N}",
      "altFormula": "\\text{组中值} = \\frac{\\text{下限} + \\text{上限}}{2}, \\quad \\text{百分比} = \\frac{f}{N}(100)",
      "chapter": "02 频数分布",
      "cluster": "foundation",
      "clusterName": "描述统计基石",
      "role": "foundation",
      "summary": "**① 频数表结构**：以 $X$（分数）与 $f$（频数）两列整理原始数据。\n**② 汇总关系**：$\\Sigma f$ 即总数 $N$，$\\Sigma fX$ 即总和 $\\Sigma X$，$p=f/N$ 为比例（相对频数）。\n**③ 分组数据**：以组中值代表该区间。",
      "decomposition": {
        "sourceOrigin": "对原始分数逐个计数得到的 X / f 两列",
        "keyInsight": "一切均值与平方和都可由 ΣfX 与 Σf 直接得出，无需还原逐条原始数据。"
      },
      "inputExplanations": [
        {
          "symbol": "f",
          "label": "某分数的频数"
        },
        {
          "symbol": "N = \\Sigma f",
          "label": "数据总数"
        }
      ],
      "examPitfall": "频数表求均值须用 $\\Sigma fX$ 而非 $\\Sigma X$（漏乘频数 $f$）；分组数据只能用组中值近似。",
      "upstreamIds": [],
      "downstreamIds": [
        "sum_x"
      ],
      "x": -230,
      "y": 120,
      "width": 290,
      "height": 195
    },
    {
      "id": "mean",
      "name": "样本均值 / 总体均值 ⭐️",
      "latex": "M = \\frac{\\Sigma X}{n}, \\quad \\mu = \\frac{\\Sigma X}{N}",
      "altFormula": "M_{加权} = \\frac{\\Sigma X_1 + \\Sigma X_2}{n_1 + n_2}, \\quad M_{频数表} = \\frac{\\Sigma fX}{n}\\ (n = \\Sigma f)",
      "chapter": "03 集中趋势的测量",
      "cluster": "foundation",
      "clusterName": "描述统计基石",
      "role": "signal",
      "summary": "**① 含义**：分布的平衡点，所有离均差之和恒为 0。\n**② 推论角色**：在推论统计中作为总体均值 $\\mu$ 的无偏估计量。",
      "decomposition": {
        "signal": "\\Sigma X \\text{（总分）}",
        "noise": "n \\text{（个体数平分）}",
        "sourceOrigin": "\\Sigma X, n",
        "keyInsight": "平衡点性质：\\Sigma(X - M) = 0。加权平均时不可对均值直接除以 2，必须按各自样本量 n 加权。"
      },
      "inputExplanations": [
        {
          "symbol": "\\Sigma X",
          "label": "原始数据总和"
        }
      ],
      "examPitfall": "两组人数不相等时千万不能直接 $(M_1 + M_2)/2$，必须按 $\\Sigma X / \\Sigma n$ 加权！",
      "upstreamIds": [
        "sum_x"
      ],
      "downstreamIds": [
        "dev",
        "ss",
        "clt_mean"
      ],
      "x": 120,
      "y": 310,
      "width": 290,
      "height": 165
    },
    {
      "id": "dev",
      "name": "离均差 ⭐️",
      "latex": "X - M \\quad (总体: X - \\mu)",
      "chapter": "04 变异性",
      "cluster": "foundation",
      "clusterName": "描述统计基石",
      "role": "foundation",
      "summary": "**① 含义**：每个单项分数偏离中心均值的距离与方向。\n**② 性质**：各离均差的代数和恒为 0，因而必须平方后累加才能衡量离散程度。",
      "decomposition": {
        "sourceOrigin": "原始值 X 与中心平衡点 M 之差",
        "keyInsight": "\\Sigma(X - M) \\equiv 0，证明均值为物理重心的代数证明。"
      },
      "inputExplanations": [
        {
          "symbol": "X - M",
          "label": "单项偏离均值距离"
        }
      ],
      "upstreamIds": [
        "mean"
      ],
      "downstreamIds": [
        "ss"
      ],
      "x": 120,
      "y": 505,
      "width": 290,
      "height": 155
    },
    {
      "id": "ss",
      "name": "离均差平方和 (SS) ⭐️",
      "aliases": ["SS", "Sum of Squares", "平方和", "离差平方和"],
      "latex": "SS = \\Sigma(X-M)^2 = \\Sigma X^2 - \\frac{(\\Sigma X)^2}{n}",
      "altFormula": "SS_{总} = \\Sigma X^2 - \\frac{G^2}{N}",
      "chapter": "04 变异性",
      "cluster": "foundation",
      "clusterName": "描述统计基石",
      "role": "foundation",
      "summary": "**① 定义**：全书核心基石：测量数据内部离散程度的总能量。\n**② 源头地位**：方差、标准差、标准误及 ANOVA 变异分解的源头。",
      "decomposition": {
        "signal": "\\Sigma(X-M)^2 \\text{（定义式：离均差平方的累加）}",
        "noise": "\\Sigma X^2 - \\frac{(\\Sigma X)^2}{n} \\text{（计算式：省去每项求小数差）}",
        "sourceOrigin": "离均差的平方消除正负抵消",
        "keyInsight": "一切方差分析（ANOVA）和回归平方和的基因所在。分子是离散总量。"
      },
      "inputExplanations": [
        {
          "symbol": "X - M",
          "label": "离均差"
        },
        {
          "symbol": "\\Sigma X^2",
          "label": "平方和项"
        }
      ],
      "examPitfall": "混淆 $\\Sigma X^2$（先平方再相加）与 $(\\Sigma X)^2$（先相加再平方）。",
      "upstreamIds": [
        "dev",
        "sum_x"
      ],
      "downstreamIds": [
        "df",
        "sample_var",
        "population_var"
      ],
      "x": 460,
      "y": 190,
      "width": 290,
      "height": 175
    },
    {
      "id": "df",
      "name": "自由度 (Degrees of Freedom)",
      "latex": "df = n - 1",
      "chapter": "04 变异性",
      "cluster": "foundation",
      "clusterName": "描述统计基石",
      "role": "foundation",
      "summary": "**① 定义**：样本中可以自由独立变动的数值个数。\n**② 为何是 n−1**：$\\Sigma(X-M)=0$ 施加了 1 个数学约束，故丧失 1 个自由度。",
      "decomposition": {
        "sourceOrigin": "已知样本均值 M 后，最后一个分数值被强制锁定",
        "keyInsight": "用 n-1 代替 n 作分母，使样本方差成为总体方差的严格无偏估计量 (Unbiased Estimator)。"
      },
      "inputExplanations": [
        {
          "symbol": "n - 1",
          "label": "均值约束后自由量"
        }
      ],
      "examPitfall": "自由度是后续各种分布形态（$t$ 分布、卡方分布、$F$ 分布分母/分子）的决定性参数。",
      "upstreamIds": [
        "ss"
      ],
      "downstreamIds": [
        "sample_var",
        "t_single",
        "pooled_var",
        "anova_df"
      ],
      "x": 460,
      "y": 395,
      "width": 290,
      "height": 155
    },
    {
      "id": "sample_var",
      "name": "样本方差与样本标准差 ⭐️",
      "aliases": ["SD", "Sample SD", "样本标准差", "s²"],
      "latex": "s^2 = \\frac{SS}{n-1} = \\frac{SS}{df}, \\quad s = \\sqrt{s^2}",
      "chapter": "04 变异性",
      "cluster": "foundation",
      "clusterName": "描述统计基石",
      "role": "foundation",
      "summary": "**① 内容**：离均差平方和的均值（无偏方差）及标准距离（标准差）。\n**② 读法**：描述单个个体分数的变异度。",
      "decomposition": {
        "signal": "SS \\text{（离均差总能量）}",
        "noise": "df = n - 1 \\text{（无偏自由度校正）}",
        "sourceOrigin": "SS \\div df",
        "keyInsight": "注意：s 描述的是“个体与个体”间的离散，而非“样本均值”的误差！"
      },
      "inputExplanations": [
        {
          "symbol": "SS",
          "label": "离均差平方和"
        },
        {
          "symbol": "df",
          "label": "自由度校正"
        }
      ],
      "examPitfall": "样本方差除以 $n - 1$，总体方差除以 $N$。若直接除以 $n$ 会系统性低估总体方差！",
      "upstreamIds": [
        "ss",
        "df"
      ],
      "downstreamIds": [
        "se_est",
        "z_score"
      ],
      "x": 460,
      "y": 580,
      "width": 290,
      "height": 175
    },
    {
      "id": "population_var",
      "name": "总体方差与总体标准差 ⭐️",
      "aliases": ["SD", "Population SD", "总体标准差", "σ²"],
      "latex": "\\sigma^2 = \\frac{SS}{N}, \\quad \\sigma = \\sqrt{\\frac{SS}{N}}",
      "chapter": "04 变异性",
      "cluster": "foundation",
      "clusterName": "描述统计基石",
      "role": "foundation",
      "summary": "**① 计算**：离均差平方和除以总体容量 $N$（不作无偏校正）。\n**② 下游角色**：$\\sigma$ 是 $z$ 分数、Cohen’s d 与标准误 $\\sigma_M$ 的分母源头。",
      "decomposition": {
        "signal": "SS \\text{（离均差总能量）}",
        "noise": "N \\text{（总体容量，直接除不加校正）}",
        "keyInsight": "与样本侧 s^2 = SS/(n-1) 仅差分母：总体用 N，样本为无偏改用 n-1。"
      },
      "inputExplanations": [
        {
          "symbol": "SS",
          "label": "离均差平方和"
        },
        {
          "symbol": "N",
          "label": "总体容量"
        }
      ],
      "examPitfall": "总体方差除 $N$，样本方差除 $n - 1$；混淆二者会系统性高估或低估标准差。",
      "upstreamIds": [
        "ss"
      ],
      "downstreamIds": [
        "z_score",
        "clt_se",
        "cohen_d"
      ],
      "x": 460,
      "y": 790,
      "width": 290,
      "height": 175
    },
    {
      "id": "central_tendency",
      "name": "集中趋势三指标：平均数 / 中位数 / 众数 ⭐️",
      "latex": "M = \\frac{\\Sigma X}{n}, \\quad Mdn = X_{(n+1)/2}, \\quad Mo = X_{f_{\\max}}",
      "altFormula": "Mdn = \\frac{X_{n/2} + X_{n/2+1}}{2}\\ (n \\text{ 为偶数}), \\quad Mo_{分组} = L + \\frac{f_m - f_{m-1}}{(f_m - f_{m-1}) + (f_m - f_{m+1})} \\cdot i",
      "chapter": "03 集中趋势的测量",
      "cluster": "foundation",
      "clusterName": "描述统计基石",
      "role": "foundation",
      "summary": "**① 平均数 M**：$M=\\Sigma X/n$，用上全部数据，信息最充分。\n**② 中位数 Mdn**：把数据排序后取正中位置，对极端值稳健。\n**③ 众数 Mo**：取出现频数最高的分数，适合类别或离散数据。\n**④ 共同来源**：三者都可由频数表的 $X$、$f$ 两列直接得出。",
      "decomposition": {
        "sourceOrigin": "频数表的 X（分数）与 f（频数）两列",
        "keyInsight": "对称分布中三者几乎重合；一旦偏态，平均数被长尾拉走，中位数更稳健。"
      },
      "inputExplanations": [
        {
          "symbol": "\\Sigma X",
          "label": "全部原始分数总和"
        },
        {
          "symbol": "f",
          "label": "各分数的出现次数"
        }
      ],
      "examPitfall": "中位数必须先排序再取正中；偶数个数据取中间两个分数的平均。众数可能不唯一，也可能不存在（所有分数等频）。",
      "upstreamIds": [
        "freq_distribution"
      ],
      "downstreamIds": [
        "skewness"
      ],
      "x": -230,
      "y": 380,
      "width": 290,
      "height": 205
    },
    {
      "id": "skewness",
      "name": "正偏态与负偏态 ⭐️",
      "latex": "\\text{正偏态（右尾）}: Mo < Mdn < M \\qquad \\text{负偏态（左尾）}: M < Mdn < Mo",
      "altFormula": "\\text{偏态系数} = \\frac{3(M - Mdn)}{s} \\quad (> 0 \\text{ 正偏}, \\ < 0 \\text{ 负偏})",
      "chapter": "03 集中趋势的测量",
      "cluster": "foundation",
      "clusterName": "描述统计基石",
      "role": "foundation",
      "summary": "**① 命名规则**：按长尾的方向命名，不看峰的位置。\n**② 正偏态（右偏）**：右侧拖出长尾，少数极高值把平均数拉向右边，$Mo<Mdn<M$，均值大于中位数。\n**③ 负偏态（左偏）**：左侧拖出长尾，少数极低值把平均数拉向左边，$M<Mdn<Mo$，均值小于中位数。\n**④ 偏度大小**：偏得越厉害，均值离中位数越远；中位数始终夹在均值与众数之间。",
      "decomposition": {
        "sourceOrigin": "尾部极端值对均值的线性拉动",
        "keyInsight": "均值对每个分数都敏感，中位数只看名次，众数只看频数；抗极端值能力依次增强。"
      },
      "inputExplanations": [
        {
          "symbol": "\\text{右尾拉长}",
          "label": "正偏态：均值被高分拉向右"
        },
        {
          "symbol": "\\text{左尾拉长}",
          "label": "负偏态：均值被低分拉向左"
        }
      ],
      "examPitfall": "正偏态不等于峰偏右：命名依据是长尾方向。正偏态时三者顺序为 $Mo < Mdn < M$，负偏态时相反，考试常把顺序写反。",
      "upstreamIds": [
        "central_tendency"
      ],
      "downstreamIds": [],
      "x": -230,
      "y": 640,
      "width": 290,
      "height": 195
    },
    {
      "id": "z_score",
      "name": "个体 z 分数 (标准分数) ⭐️",
      "latex": "z = \\frac{X - \\mu}{\\sigma} \\iff X = \\mu + z\\sigma",
      "altFormula": "\\text{样本}: z = \\frac{X - M}{s}, \\quad \\mu_z = 0, \\ \\sigma_z = 1, \\quad \\lvert z \\rvert > 2.00 \\text{ 视为极端}",
      "chapter": "05 z分数",
      "cluster": "sampling",
      "clusterName": "概率抽样与标准化枢纽",
      "role": "statistic",
      "summary": "**① 作用**：将任意正态分布统一映射为均值 0、标准差 1 的标准正态尺度。\n**② 读法**：数值代表偏离均值几个标准差。",
      "decomposition": {
        "signal": "X - \\mu \\text{（原始个体到均值的真实距离）}",
        "noise": "\\sigma \\text{（总体单位标准步长）}",
        "keyInsight": "使跨科目、不同量纲的成绩（如心理学 vs 生物）具备可比性的统一通用标尺。"
      },
      "inputExplanations": [
        {
          "symbol": "\\sigma",
          "label": "总体标准差"
        }
      ],
      "examPitfall": "负号表示低于均值；反求公式 $X = \\mu + z\\sigma$ 在正态分布概率查表中极其高频。",
      "upstreamIds": [
        "mean",
        "sample_var",
        "population_var"
      ],
      "downstreamIds": [
        "unit_normal",
        "clt_se"
      ],
      "x": 930,
      "y": 120,
      "width": 290,
      "height": 160
    },
    {
      "id": "clt_mean",
      "name": "中心极限定理 (CLT) ⭐️",
      "latex": "E(M) = \\mu, \\quad n \\ge 30 \\Rightarrow M \\sim N(\\mu, \\sigma_M^2)",
      "altFormula": "n \\uparrow \\Rightarrow M \\to \\mu \\text{（大数法则）}",
      "chapter": "07 样本均值的分布",
      "cluster": "sampling",
      "clusterName": "概率抽样与标准化枢纽",
      "role": "foundation",
      "summary": "无论总体何种分布，只要样本容量 $n$ 足够大（$n \\ge 30$），样本均值 $M$ 的抽样分布必然趋向正态！",
      "decomposition": {
        "sourceOrigin": "多次随机抽样试验的数学极限收敛",
        "keyInsight": "推论统计的理论支柱：哪怕原始总体极其偏态，均值的分布也是对称正态的！"
      },
      "inputExplanations": [
        {
          "symbol": "\\sigma_M^2",
          "label": "均值抽样方差"
        }
      ],
      "upstreamIds": [
        "mean"
      ],
      "downstreamIds": [
        "clt_se"
      ],
      "x": 930,
      "y": 310,
      "width": 290,
      "height": 160
    },
    {
      "id": "clt_se",
      "name": "真实标准误 (Standard Error) ⭐️",
      "aliases": ["SE", "SEM", "Standard Error", "标准误"],
      "latex": "\\sigma_M = \\frac{\\sigma}{\\sqrt{n}} = \\sqrt{\\frac{\\sigma^2}{n}}",
      "chapter": "07 样本均值的分布",
      "cluster": "sampling",
      "clusterName": "概率抽样与标准化枢纽",
      "role": "noise",
      "summary": "**① 含义**：测量样本均值 $M$ 与总体均值 $\\mu$ 之间预期的抽样偶然误差。\n**② 规律**：样本量 $n$ 越大，标准误越小。\n**③ 地位**：全书核心枢纽。",
      "decomposition": {
        "signal": "\\sigma \\text{（原始个体变异性）}",
        "noise": "\\sqrt{n} \\text{（样本量开根号平抑随机波动）}",
        "sourceOrigin": "样本方差无偏性及协方差为 0 推导所得",
        "keyInsight": "大数定律在数学上的体现：\\lim_{n \\to \\infty} \\sigma_M = 0。一切检验统计量的分母来源！"
      },
      "inputExplanations": [
        {
          "symbol": "\\sigma",
          "label": "总体标准差"
        }
      ],
      "examPitfall": "千万分清三种分布：①原始个体总体($\\sigma$) ②单个样本分布($s$) ③均值的抽样分布($\\sigma_M$)！",
      "upstreamIds": [
        "z_score",
        "clt_mean",
        "population_var"
      ],
      "downstreamIds": [
        "z_test_sample",
        "se_est"
      ],
      "x": 930,
      "y": 500,
      "width": 290,
      "height": 165
    },
    {
      "id": "unit_normal",
      "name": "正态分布与单位正态表 ⭐️",
      "latex": "P(\\mu \\pm 1.96\\sigma) = 0.95",
      "altFormula": "p(A) = \\frac{\\text{有利结果数}}{\\text{总可能结果数}}, \\quad \\pm 1\\sigma = 34.13\\%, \\ 1\\!\\sim\\!2\\sigma = 13.59\\%, \\ > 2\\sigma = 2.28\\%",
      "chapter": "06 概率和正态分布",
      "cluster": "sampling",
      "clusterName": "概率抽样与标准化枢纽",
      "role": "foundation",
      "summary": "**① 用途**：已知 $X$ 求概率，或已知概率反求 $X$。\n**② 关键判据**：中间 95% 对应 $z=\\pm1.96$，为假设检验 $\\alpha=0.05$ 奠定客观判据。",
      "decomposition": {
        "sourceOrigin": "高斯钟形对称曲线，积分面积与 z 分数一一对应",
        "keyInsight": "概率 = 相对频数（面积比）。表只列正 z，利用对称性求负端面积。"
      },
      "inputExplanations": [
        {
          "symbol": "z=1.96",
          "label": "95%临界分界"
        },
        {
          "symbol": "\\sigma",
          "label": "总体标准差"
        }
      ],
      "upstreamIds": [
        "z_score"
      ],
      "downstreamIds": [
        "hypothesis_paradigm",
        "critical_power"
      ],
      "x": 1260,
      "y": 120,
      "width": 290,
      "height": 165
    },
    {
      "id": "z_test_sample",
      "name": "样本均值 z 检验 (σ已知) ⭐️",
      "latex": "z = \\frac{M - \\mu}{\\sigma_M} = \\frac{M - \\mu}{\\sigma / \\sqrt{n}}",
      "chapter": "08 假设检验介绍",
      "cluster": "sampling",
      "clusterName": "概率抽样与标准化枢纽",
      "role": "statistic",
      "summary": "**① 适用场景**：总体标准差 $\\sigma$ 已知时的假设检验。\n**② 统计量含义**：衡量样本均值距假设总体均值有几个“标准误”距离。",
      "decomposition": {
        "signal": "M - \\mu \\text{（观测到的均值差异 / 实验处理效应）}",
        "noise": "\\sigma_M \\text{（随机抽样应有的预期标准距离）}",
        "keyInsight": "万能母式原型：检验统计量 = (数据 - 假设) / 标准误。"
      },
      "inputExplanations": [
        {
          "symbol": "\\sigma_M",
          "label": "标准误"
        },
        {
          "symbol": "\\sigma",
          "label": "标准差"
        }
      ],
      "examPitfall": "实际研究中总体标准差 $\\sigma$ 绝大多数时候是未知的，因此这只是通往 $t$ 检验的跳板。",
      "upstreamIds": [
        "clt_se"
      ],
      "downstreamIds": [
        "hypothesis_paradigm",
        "fork_bifurcation"
      ],
      "x": 1260,
      "y": 400,
      "width": 290,
      "height": 175
    },
    {
      "id": "hypothesis_paradigm",
      "name": "假设检验四步法与万能范式 ⭐️",
      "latex": "\\text{检验统计量} = \\frac{\\text{获得差异 (信号)}}{\\text{偶然误差 (噪声)}} = \\frac{\\text{数据} - \\text{假设}}{\\text{标准误}}",
      "altFormula": "H_0: \\mu = \\mu_0 \\quad \\text{vs} \\quad H_1: \\mu \\neq \\mu_0",
      "chapter": "08 假设检验介绍",
      "cluster": "paradigm",
      "clusterName": "假设检验总纲",
      "role": "inference",
      "summary": "**① 总纲**：推论统计世界观。\n**② 四步流程**：建立 $H_0$ 与 $H_1$ → 设定显著性水平 $\\alpha$ → 计算检验统计量 → 比较临界值做出决策。",
      "decomposition": {
        "signal": "\\text{分子：处理效应造成的真实均值漂移}",
        "noise": "\\text{分母：抽样引起的无端随机噪音}",
        "keyInsight": "信噪比思维：若比值显著大于 1，说明效应远超随机抽样误差，拒绝虚无假设 H0。"
      },
      "inputExplanations": [
        {
          "symbol": "\\Delta M",
          "label": "处理效应差异"
        },
        {
          "symbol": "\\sigma_M",
          "label": "抽样误差基底"
        }
      ],
      "examPitfall": "显著性 ($p < \\alpha$) 仅说明效应真实存在，不代表效应很大；效应大小必须看 Cohen's d。",
      "upstreamIds": [
        "unit_normal",
        "z_test_sample"
      ],
      "downstreamIds": [
        "cohen_d",
        "fork_bifurcation",
        "critical_power"
      ],
      "x": 1710,
      "y": 120,
      "width": 330,
      "height": 180
    },
    {
      "id": "cohen_d",
      "name": "效应大小 (Cohen's d) ⭐️",
      "aliases": ["Cohen d", "d", "效应量"],
      "latex": "d = \\frac{M - \\mu}{\\sigma} \\quad (估计: \\frac{M - \\mu}{s})",
      "altFormula": "d = \\frac{M_1 - M_2}{\\sqrt{s_p^2}}, \\quad \\text{相关样本}: d = \\frac{M_D}{s}",
      "chapter": "08 假设检验介绍",
      "cluster": "paradigm",
      "clusterName": "假设检验总纲",
      "role": "effect_size",
      "summary": "**① 定义**：标准化均值差异。\n**② 特性**：独立于样本量 $n$，测量自变量处理产生效应的绝对强度（0.2 小 / 0.5 中 / 0.8 大）。",
      "decomposition": {
        "signal": "M - \\mu \\text{（原始均值差）}",
        "noise": "s \\text{（原始标准差，不带根号n！）}",
        "keyInsight": "检验统计量 t 会随 n 膨胀而显著，但 Cohen's d 不受 n 影响，还原真实效果量。"
      },
      "inputExplanations": [
        {
          "symbol": "s",
          "label": "样本标准差（无除 $\\sqrt{n}$）"
        }
      ],
      "upstreamIds": [
        "hypothesis_paradigm",
        "population_var"
      ],
      "downstreamIds": [
        "t_effect_r2"
      ],
      "x": 1710,
      "y": 330,
      "width": 330,
      "height": 160
    },
    {
      "id": "fork_bifurcation",
      "name": "核心分水岭：σ 未知时的分裂",
      "latex": "\\sigma \\text{ 未知} \\implies \\text{用样本 } s \\text{ 估计 } \\sigma \\implies S_M = \\frac{s}{\\sqrt{n}}",
      "chapter": "09 t检验介绍",
      "cluster": "paradigm",
      "clusterName": "假设检验总纲",
      "role": "foundation",
      "summary": "**① 现实起点**：总体 $\\sigma$ 绝大多数未知；用样本 $s$ 代替后，会引入额外的抽样变异性。\n**② 分支一**：正态曲线展开为钟形更扁平的 $t$ 分布。\n**③ 分支二**：为多组比较衍生出方差分析（ANOVA）分支。",
      "decomposition": {
        "sourceOrigin": "总体方差未知，以样本方差 s² 替代",
        "keyInsight": "由此分裂出两大主线：比较均值差的【t检验主线】与比较多组方差比的【ANOVA主线】！"
      },
      "inputExplanations": [
        {
          "symbol": "s",
          "label": "样本标准差代替 $\\sigma$"
        },
        {
          "symbol": "S_M",
          "label": "估计标准误"
        }
      ],
      "upstreamIds": [
        "z_test_sample",
        "sample_var",
        "hypothesis_paradigm"
      ],
      "downstreamIds": [
        "se_est",
        "anova_concept"
      ],
      "x": 1710,
      "y": 520,
      "width": 330,
      "height": 180
    },
    {
      "id": "critical_power",
      "name": "拒绝域临界值表与检验力 ⭐️",
      "latex": "\\alpha = 0.05 \\Rightarrow z = \\pm 1.96, \\quad 0.01 \\Rightarrow \\pm 2.58, \\quad 0.001 \\Rightarrow \\pm 3.30",
      "altFormula": "\\text{单侧 } \\alpha = 0.05 \\Rightarrow z = 1.65, \\quad \\text{检验力} = 1 - \\beta",
      "chapter": "08 假设检验介绍",
      "cluster": "paradigm",
      "clusterName": "假设检验总纲",
      "role": "inference",
      "summary": "**① 双侧临界值**：随 $\\alpha$ 收紧而外扩：1.96 / 2.58 / 3.30。\n**② 单侧临界值**：把全部 $\\alpha$ 集中在一尾，故临界值更小（1.65）。\n**③ 错误与检验力**：$\\beta$ 为第二类错误概率，检验力 $=1-\\beta$。",
      "decomposition": {
        "signal": "\\alpha \\text{（第一类错误概率，研究者事前设定）}",
        "noise": "\\beta \\text{（第二类错误概率）}",
        "keyInsight": "单侧检验更易拒绝 H0（临界值更小），代价是察觉不到反方向的效应；检验力受效应大小、n、α 与单/双侧共同影响。"
      },
      "inputExplanations": [
        {
          "symbol": "z_{crit}",
          "label": "临界 z 值"
        },
        {
          "symbol": "\\beta",
          "label": "第二类错误概率"
        }
      ],
      "examPitfall": "$\\alpha$ 与 $\\beta$ 此消彼长，减小 $\\alpha$ 会降低检验力；单侧临界值 1.65 不得用于事先无方向预测的情形。",
      "upstreamIds": [
        "unit_normal",
        "hypothesis_paradigm"
      ],
      "downstreamIds": [
        "power_z"
      ],
      "x": 1710,
      "y": 780,
      "width": 330,
      "height": 200
    },
    {
      "id": "power_z",
      "name": "z 检验的检验力计算 (Power) ⭐️",
      "latex": "z_{\\beta} = \\frac{M_{crit} - \\mu_1}{\\sigma_M}, \\quad \\text{检验力} = P(z > z_{\\beta}) = 1 - \\beta",
      "altFormula": "M_{crit} = \\mu_0 + z_{crit}\\sigma_M, \\quad \\mu_1 = \\mu_0 + \\Delta, \\quad \\sigma_M = \\frac{\\sigma}{\\sqrt{n}}",
      "chapter": "08 假设检验介绍",
      "cluster": "paradigm",
      "clusterName": "假设检验总纲",
      "role": "inference",
      "summary": "**① 计算思路**：先由 $H_0$ 分布按 $\\alpha$ 定出临界均值 $M_{crit}$，再把 $M_{crit}$ 换算到“处理确实有效”的分布（中心 $\\mu_1=\\mu_0+\\Delta$）中求 $z_\\beta$。\n**② 检验力**：$z_\\beta$ 右侧面积即检验力 $1-\\beta$。\n**③ 教材例**：$\\mu_0=80$、$\\sigma=10$、$n=25$、效应 8 分 → $\\sigma_M=2$、$M_{crit}=83.92$、$z_\\beta=(83.92-88)/2=-2.04$，检验力 $=0.9793$。",
      "decomposition": {
        "signal": "\\Delta = \\mu_1 - \\mu_0 \\text{（预期处理效应，越大越易被检出）}",
        "noise": "\\sigma_M = \\frac{\\sigma}{\\sqrt{n}} \\text{（抽样标准误，越小越易被检出）}",
        "sourceOrigin": "H0 分布（中心 \\mu_0）与有效应分布（中心 \\mu_1）两个均值抽样分布的重叠区域",
        "keyInsight": "检验力 = 有效应分布落在拒绝域内的概率：效应越大、\\sigma_M 越小，两条分布分得越开，检验力越高。"
      },
      "inputExplanations": [
        {
          "symbol": "z_{crit}",
          "label": "α 对应的临界 z",
          "targetNodeId": "critical_power"
        },
        {
          "symbol": "\\Delta",
          "label": "预期效应大小（= Cohen's d × σ）",
          "targetNodeId": "cohen_d"
        },
        {
          "symbol": "\\sigma_M",
          "label": "标准误（随 n 增大而减小）",
          "targetNodeId": "clt_se"
        }
      ],
      "examPitfall": "$z_\\beta$ 通常为负值，检验力取该值右侧面积而非左侧；α 收紧、n 减小、效应变小都会降低检验力；检验力高只说明「若有效应则易被检出」，不等于本次结果一定显著。",
      "upstreamIds": [
        "critical_power",
        "cohen_d"
      ],
      "downstreamIds": [],
      "x": 1710,
      "y": 1020,
      "width": 330,
      "height": 230
    },
    {
      "id": "se_est",
      "name": "估计标准误 (Estimated SE)",
      "aliases": ["SE", "SEM", "Estimated Standard Error", "估计标准误"],
      "latex": "S_M = \\frac{s}{\\sqrt{n}} = \\sqrt{\\frac{s^2}{n}}",
      "chapter": "09 t检验介绍",
      "cluster": "t_branch",
      "clusterName": "t 检验分支族",
      "role": "noise",
      "summary": "**① 定义**：用样本标准差 $s$ 估计均值标准误。\n**② 地位**：$t$ 检验所有分母的母型。",
      "decomposition": {
        "signal": "s = \\sqrt{SS / (n-1)}",
        "noise": "\\sqrt{n}",
        "sourceOrigin": "以无偏样本方差代入抽样分布公式",
        "keyInsight": "符号由大写的 S 表示，强调这是基于样本数据的估计值。"
      },
      "inputExplanations": [
        {
          "symbol": "s",
          "label": "样本标准差"
        },
        {
          "symbol": "s^2",
          "label": "样本方差"
        }
      ],
      "upstreamIds": [
        "fork_bifurcation",
        "sample_var"
      ],
      "downstreamIds": [
        "t_single",
        "pooled_var",
        "se_diff_related"
      ],
      "x": 2200,
      "y": 120,
      "width": 290,
      "height": 175
    },
    {
      "id": "t_single",
      "name": "单样本 t 统计量",
      "latex": "t = \\frac{M - \\mu}{S_M} = \\frac{M - \\mu}{\\sqrt{s^2 / n}}, \\quad df = n - 1",
      "chapter": "09 t检验介绍",
      "cluster": "t_branch",
      "clusterName": "t 检验分支族",
      "role": "statistic",
      "summary": "**① 用途**：检验单个未知总体均值是否等于假设常数 $\\mu$。\n**② 分布形状**：$df$ 决定 $t$ 分布的扁平度；$df$ 趋向无穷时极限即为标准正态 $z$。",
      "decomposition": {
        "signal": "M - \\mu \\text{（样本均值偏离假设总体的差）}",
        "noise": "S_M \\text{（用样本 s 计算的估计标准误）}",
        "dfExpression": "df = n - 1",
        "keyInsight": "分子只含均值差，分母由 s 和 n 构成。"
      },
      "inputExplanations": [
        {
          "symbol": "S_M",
          "label": "估计标准误"
        },
        {
          "symbol": "s^2",
          "label": "样本方差"
        },
        {
          "symbol": "df",
          "label": "自由度"
        }
      ],
      "examPitfall": "查 $t$ 表必须看准单侧还是双侧检验及自由度 $df$。",
      "upstreamIds": [
        "se_est",
        "df"
      ],
      "downstreamIds": [
        "t_independent",
        "t_effect_r2",
        "ci_mean"
      ],
      "x": 2200,
      "y": 325,
      "width": 290,
      "height": 190
    },
    {
      "id": "ci_mean",
      "name": "置信区间 (Confidence Interval)",
      "latex": "\\mu = M \\pm t_{crit} \\cdot S_M",
      "chapter": "09 t检验介绍",
      "cluster": "t_branch",
      "clusterName": "t 检验分支族",
      "role": "inference",
      "summary": "**① 定义**：以估计的区间范围给出总体参数 $\\mu$ 的估计。\n**② 与假设检验的关系**：若 $H_0$ 的假设值落在区间外，等价于在对应 $\\alpha$ 水平拒绝 $H_0$。",
      "decomposition": {
        "signal": "M \\text{（点估计中心）}",
        "noise": "t_{crit} \\cdot S_M \\text{（边际误差 Margin of Error）}",
        "keyInsight": "置信水平越高（99% vs 95%）区间越宽；样本量 n 越大区间越窄越精确。"
      },
      "inputExplanations": [
        {
          "symbol": "t_{crit}",
          "label": "临界t值"
        },
        {
          "symbol": "S_M",
          "label": "估计标准误"
        }
      ],
      "upstreamIds": [
        "t_single"
      ],
      "downstreamIds": [],
      "x": 2200,
      "y": 540,
      "width": 290,
      "height": 165
    },
    {
      "id": "t_effect_r2",
      "name": "t 检验决定系数 (r²)",
      "aliases": ["R²", "R2", "决定系数", "效应量"],
      "latex": "r^2 = \\frac{t^2}{t^2 + df} = \\frac{SS_{处理}}{SS_{总}}",
      "chapter": "09 t检验介绍",
      "cluster": "t_branch",
      "clusterName": "t 检验分支族",
      "role": "effect_size",
      "summary": "**① 含义**：处理效应所解释的方差百分比（0.01 小 / 0.09 中 / 0.25 大）。\n**② 连接作用**：连接 $t$ 检验与后续相关系数 $r$ 及 ANOVA 的 $\\eta^2$。",
      "decomposition": {
        "signal": "t^2 \\text{（处理效应的信噪比平方）}",
        "noise": "t^2 + df \\text{（总变异的代理）}",
        "keyInsight": "巧妙代数联系：仅凭 t 值和 df 就能直接推算出方差解释率，无需原始数据！"
      },
      "inputExplanations": [
        {
          "symbol": "t^2",
          "label": "t统计量平方"
        },
        {
          "symbol": "df",
          "label": "自由度"
        }
      ],
      "upstreamIds": [
        "t_single",
        "cohen_d"
      ],
      "downstreamIds": [
        "anova_eta2",
        "pearson_r"
      ],
      "x": 2540,
      "y": 325,
      "width": 290,
      "height": 175
    },
    {
      "id": "pooled_var",
      "name": "合并方差 (Pooled Variance) ⭐️",
      "aliases": ["Pooled Variance", "s_p²", "合并方差", "合并标准差"],
      "latex": "s_p^2 = \\frac{SS_1 + SS_2}{df_1 + df_2}",
      "chapter": "10 两个独立样本t检验",
      "cluster": "t_branch",
      "clusterName": "t 检验分支族",
      "role": "noise",
      "summary": "**① 做法**：两组平方和相加，除以自由度相加。\n**② 特性**：天然按样本量加权，矫正小样本波动，是独立样本设计的基石。",
      "decomposition": {
        "signal": "SS_1 + SS_2 \\text{（两组离均差平方和直接相加）}",
        "noise": "df_1 + df_2 = (n_1 - 1) + (n_2 - 1) \\text{（两组自由度相加）}",
        "sourceOrigin": "方差齐性假定（\\sigma_1^2 = \\sigma_2^2 = \\sigma^2）下的两组方差联合估计",
        "keyInsight": "绝不可直接 (s1² + s2²)/2，除非 n1 = n2！合并方差等价于 ANOVA 中的 MS处理内。"
      },
      "inputExplanations": [
        {
          "symbol": "SS_1, SS_2",
          "label": "两组离均差平方和"
        },
        {
          "symbol": "df_1, df_2",
          "label": "两组各自自由度"
        }
      ],
      "examPitfall": "方差齐性不满足时不可使用合并方差（需 Hartley F-max 检验）。",
      "upstreamIds": [
        "ss",
        "df",
        "se_est"
      ],
      "downstreamIds": [
        "se_diff_indep"
      ],
      "x": 2540,
      "y": 120,
      "width": 290,
      "height": 175
    },
    {
      "id": "se_diff_indep",
      "name": "独立均值差估计标准误 ⭐️",
      "latex": "S_{(M_1 - M_2)} = \\sqrt{\\frac{s_p^2}{n_1} + \\frac{s_p^2}{n_2}}",
      "altFormula": "S_{(M_1 - M_2)} = \\sqrt{\\frac{s_p^2}{n} + \\frac{s_p^2}{n}}\\ (\\text{仅等 } n)",
      "chapter": "10 两个独立样本t检验",
      "cluster": "t_branch",
      "clusterName": "t 检验分支族",
      "role": "noise",
      "summary": "**① 含义**：两个独立样本均值差异 $(M_1-M_2)$ 的预期标准随机误差。\n**② 结构**：每个样本独立提供误差贡献。",
      "decomposition": {
        "signal": "s_p^2 \\text{（合并方差提供公共变异基数）}",
        "noise": "(\\frac{1}{n_1} + \\frac{1}{n_2}) \\text{（各自样本量的调和反比）}",
        "sourceOrigin": "独立变量方差可加性：Var(M1 - M2) = Var(M1) + Var(M2)",
        "keyInsight": "结构与单样本 S_M 完全对称，只不过将单个 s²/n 扩充为两组之和。"
      },
      "inputExplanations": [
        {
          "symbol": "s_p^2",
          "label": "合并方差"
        }
      ],
      "upstreamIds": [
        "pooled_var"
      ],
      "downstreamIds": [
        "t_independent"
      ],
      "x": 2540,
      "y": 530,
      "width": 290,
      "height": 165
    },
    {
      "id": "t_independent",
      "name": "两个独立样本 t 检验 ⭐️",
      "latex": "t = \\frac{(M_1 - M_2) - (\\mu_1 - \\mu_2)}{S_{(M_1 - M_2)}}, \\quad df = n_1 + n_2 - 2",
      "altFormula": "\\mu_1 - \\mu_2 = (M_1 - M_2) \\pm t \\cdot S_{(M_1 - M_2)}",
      "chapter": "10 两个独立样本t检验",
      "cluster": "t_branch",
      "clusterName": "t 检验分支族",
      "role": "statistic",
      "summary": "**① 用途**：比较两组不同被试（如实验组 vs 控制组）的均值是否有显著差异。\n**② 原假设**：通常假定 $\\mu_1-\\mu_2=0$。",
      "decomposition": {
        "signal": "(M_1 - M_2) - 0 \\text{（实验操纵导致的样本均值差）}",
        "noise": "S_{(M_1 - M_2)} \\text{（合并方差算得的均值差标准误）}",
        "dfExpression": "df = df_1 + df_2 = n_1 + n_2 - 2",
        "keyInsight": "当组数扩展到 3 组及以上时，若继续用两两独立 t 会引发第一类错误膨胀，必须升级为 ANOVA！"
      },
      "inputExplanations": [
        {
          "symbol": "S_{(M_1-M_2)}",
          "label": "均值差标准误"
        },
        {
          "symbol": "s_p^2",
          "label": "合并方差"
        },
        {
          "symbol": "df",
          "label": "总自由度"
        }
      ],
      "examPitfall": "自由度减去 2（因为估计了两个样本均值丧失了 2 个约束）。",
      "upstreamIds": [
        "se_diff_indep",
        "t_single"
      ],
      "downstreamIds": [
        "f_t_square_equiv"
      ],
      "x": 2880,
      "y": 535,
      "width": 290,
      "height": 195
    },
    {
      "id": "f_max",
      "name": "方差齐性检验 (F-Max)",
      "latex": "F_{max} = \\frac{s^2_{max}}{s^2_{min}}",
      "chapter": "10 两个独立样本t检验",
      "cluster": "t_branch",
      "clusterName": "t 检验分支族",
      "role": "inference",
      "summary": "**① 检验**：Hartley 方差齐性检验：大方差除以小方差。\n**② 判读**：比值越接近 1 越齐性。\n**③ 地位**：合并方差合法性的前置前提。",
      "decomposition": {
        "signal": "s^2_{max} \\text{（较大组样本方差）}",
        "noise": "s^2_{min} \\text{（较小组样本方差）}",
        "keyInsight": "比值过大说明两组变异性异质，违背 t 检验及 ANOVA 的基本假定。"
      },
      "inputExplanations": [
        {
          "symbol": "s^2_{max}, s^2_{min}",
          "label": "较大与较小组方差"
        }
      ],
      "upstreamIds": [
        "sample_var"
      ],
      "downstreamIds": [],
      "x": 2880,
      "y": 340,
      "width": 290,
      "height": 165
    },
    {
      "id": "d_score",
      "name": "相关样本差异值 (D值) ⭐️",
      "latex": "D = X_2 - X_1, \\quad M_D = \\frac{\\Sigma D}{n}",
      "chapter": "11 两个相关样本t检验",
      "cluster": "t_branch",
      "clusterName": "t 检验分支族",
      "role": "signal",
      "summary": "**① 构造**：每个被试后测减前测，得到单列差异分数 $D$。\n**② 作用**：把双样本问题彻底降维为单样本差异值检验。",
      "decomposition": {
        "sourceOrigin": "配对设计或同一被试在两种条件下的自身相减",
        "keyInsight": "神级技巧：通过在个体内部作差，一举完全消除了被试间天生的个体差异（Individual Differences）！"
      },
      "inputExplanations": [
        {
          "symbol": "D",
          "label": "前后测差异分数"
        }
      ],
      "upstreamIds": [
        "sum_x"
      ],
      "downstreamIds": [
        "se_diff_related"
      ],
      "x": 2880,
      "y": 120,
      "width": 290,
      "height": 160
    },
    {
      "id": "se_diff_related",
      "name": "差异均值标准误 (S_MD) ⭐️",
      "latex": "S_{M_D} = \\sqrt{\\frac{s_D^2}{n}} = \\frac{s_D}{\\sqrt{n}}",
      "chapter": "11 两个相关样本t检验",
      "cluster": "t_branch",
      "clusterName": "t 检验分支族",
      "role": "noise",
      "summary": "**① 定义**：差异分数 $D$ 的样本标准误。\n**② 优势**：消除了个体差异噪声，数值通常远小于独立样本的标准误。",
      "decomposition": {
        "signal": "s_D = \\sqrt{SS_D / (n - 1)} \\text{（差异值本身的离散）}",
        "noise": "\\sqrt{n} \\text{（配对数开根号）}",
        "keyInsight": "相同效应下，相关样本的标准误更小，因此更容易检测出真实效应（检验力 Power 更高）。"
      },
      "inputExplanations": [
        {
          "symbol": "s_D",
          "label": "差异值标准差"
        },
        {
          "symbol": "s_D^2",
          "label": "差异分数方差"
        }
      ],
      "upstreamIds": [
        "d_score",
        "se_est"
      ],
      "downstreamIds": [
        "t_related"
      ],
      "x": 3220,
      "y": 320,
      "width": 290,
      "height": 175
    },
    {
      "id": "t_related",
      "name": "两个相关样本 t 检验 ⭐️",
      "latex": "t = \\frac{M_D - \\mu_D}{S_{M_D}} = \\frac{M_D - 0}{S_{M_D}}, \\quad df = n - 1",
      "altFormula": "\\mu_D = M_D \\pm t \\cdot S_{M_D}",
      "chapter": "11 两个相关样本t检验",
      "cluster": "t_branch",
      "clusterName": "t 检验分支族",
      "role": "statistic",
      "summary": "**① 用途**：前后测匹配或重复测量的 $t$ 检验。\n**② 原假设**：总体差异均值 $\\mu_D=0$。\n**③ 形式**：形式上与单样本 $t$ 完全相同。",
      "decomposition": {
        "signal": "M_D \\text{（平均差异值 / 处理前后的净变化）}",
        "noise": "S_{M_D} \\text{（消除个体差异后的净误差标准误）}",
        "dfExpression": "df = n - 1 \\text{（n 为配对对数，非总分数数！）}",
        "keyInsight": "平行对照：单样本 t 的变体，对应方差分析中的重复测量 ANOVA！"
      },
      "inputExplanations": [
        {
          "symbol": "S_{M_D}",
          "label": "差异均值标准误"
        },
        {
          "symbol": "s_D",
          "label": "差异值标准差"
        },
        {
          "symbol": "df",
          "label": "配对自由度"
        }
      ],
      "examPitfall": "自由度是 $n - 1$（$n$ 为被试人数或配对数），千万不要误代为 $2n - 2$！",
      "upstreamIds": [
        "se_diff_related"
      ],
      "downstreamIds": [
        "anova_repeated"
      ],
      "x": 3220,
      "y": 520,
      "width": 290,
      "height": 190
    },
    {
      "id": "anova_concept",
      "name": "ANOVA 缘起与 Alpha 膨胀",
      "latex": "\\alpha_{实} = 1 - (1 - \\alpha_{单})^c > \\alpha",
      "chapter": "12 方差分析介绍",
      "cluster": "anova_branch",
      "clusterName": "方差分析分支族",
      "role": "foundation",
      "summary": "**① 问题**：$k\\ge3$ 时做多次两两 $t$ 检验，第一类错误概率迅速累积（3 组做 3 次，实际 $\\alpha$ 可达 14%）。\n**② 解决**：方差分析通过单次全盘比较，彻底避免误差膨胀。",
      "decomposition": {
        "sourceOrigin": "多次检验独立概率乘积：1 - (1 - 0.05)^c",
        "keyInsight": "ANOVA 不是比较“方差大小”，而是利用“方差之比”来一次性检验“多个均值是否全相等”！"
      },
      "inputExplanations": [
        {
          "symbol": "\\alpha",
          "label": "单次显著性水平"
        },
        {
          "symbol": "c",
          "label": "两两比较总次数"
        }
      ],
      "upstreamIds": [
        "fork_bifurcation"
      ],
      "downstreamIds": [
        "anova_ss_partition",
        "anova_df"
      ],
      "x": 2200,
      "y": 944,
      "width": 290,
      "height": 165
    },
    {
      "id": "anova_symbols",
      "name": "ANOVA 三大符号定义 (N, G, T)",
      "latex": "N = nk, \\quad G = \\Sigma X, \\quad T_j = \\Sigma X_j",
      "altFormula": "N \\text{ 总分数个数}, \\quad n \\text{ 每组人数}, \\quad k \\text{ 组数}",
      "chapter": "12 方差分析介绍",
      "cluster": "anova_branch",
      "clusterName": "方差分析分支族",
      "role": "foundation",
      "summary": "**① N**：$N=nk$，总样本容量（组数 × 每组人数）。\n**② G**：$G=\\Sigma X$，所有分数之总和。\n**③ T**：某一处理条件下所有分数之和。\n**④ 用途**：$SS_{总}$ 与 $SS_{处理间}$ 的计算式均直接调用 $G^2$ 与 $T^2$。",
      "decomposition": {
        "sourceOrigin": "各处理条件内原始分数逐项求和",
        "keyInsight": "必须先算出 T（每个处理的总和）与 G（全体总和），SS 的计算式才可落笔，否则 G²、T² 成为无定义的裸符号。"
      },
      "inputExplanations": [
        {
          "symbol": "k",
          "label": "组数"
        },
        {
          "symbol": "n",
          "label": "每组人数"
        }
      ],
      "examPitfall": "$G$ 是所有分数之和，$T$ 是单个处理之和；混淆两者是 ANOVA 计算最常见的错误。",
      "upstreamIds": [
        "sum_x"
      ],
      "downstreamIds": [
        "anova_ss_partition",
        "anova_twoway_ss"
      ],
      "x": 2200,
      "y": 1139,
      "width": 290,
      "height": 185
    },
    {
      "id": "anova_ss_partition",
      "name": "总平方和分解 (SS Partition)",
      "aliases": ["SST", "SS_total", "总平方和", "组间平方和", "组内平方和"],
      "latex": "SS_{总} = SS_{处理间} + SS_{处理内}",
      "altFormula": "SS_{间} = \\Sigma\\frac{T^2}{n} - \\frac{G^2}{N} = n(SS_{均值})\\ (\\text{仅等 } n), \\quad SS_{内} = \\Sigma SS_{每组}",
      "chapter": "12 方差分析介绍",
      "cluster": "anova_branch",
      "clusterName": "方差分析分支族",
      "role": "foundation",
      "summary": "**① 核心**：全部分数的总变异被完美切分为两块。\n**② 两块来源**：实验处理导致的“处理间差异”，与纯随机误差造成的“处理内差异”。",
      "decomposition": {
        "signal": "SS_{处理间} = \\text{处理效应} + \\text{随机个体差异}",
        "noise": "SS_{处理内} = \\text{纯随机个体误差（无处理效应干扰）}",
        "sourceOrigin": "\\Sigma(X - M_{总})^2 = \\Sigma(\\bar{X}_j - M_{总})^2 + \\Sigma(X - \\bar{X}_j)^2",
        "keyInsight": "两个来源互斥且完全耗尽总离差，如同能量守恒。"
      },
      "inputExplanations": [
        {
          "symbol": "SS_{间}",
          "label": "处理间平方和"
        },
        {
          "symbol": "SS_{内}",
          "label": "处理内平方和"
        },
        {
          "symbol": "G",
          "label": "全体分数总和"
        }
      ],
      "examPitfall": "$G$ 是所有分数总和，$T$ 是每个条件的总和；必须先算各处理内 $SS$ 再求和。",
      "upstreamIds": [
        "anova_concept",
        "ss",
        "anova_symbols"
      ],
      "downstreamIds": [
        "anova_ms"
      ],
      "x": 2540,
      "y": 944,
      "width": 290,
      "height": 190
    },
    {
      "id": "anova_df",
      "name": "ANOVA 自由度分解",
      "latex": "df_{总} = df_{间} + df_{内} \\iff (N-1) = (k-1) + (N-k)",
      "chapter": "12 方差分析介绍",
      "cluster": "anova_branch",
      "clusterName": "方差分析分支族",
      "role": "foundation",
      "summary": "**① 规则**：自由度与平方和完全对应相加。\n**② 符号**：$k$ 为组数，$N$ 为总样本容量。",
      "decomposition": {
        "signal": "df_{间} = k - 1 \\text{（组数减 1）}",
        "noise": "df_{内} = N - k \\text{（总人数减去组数）}",
        "dfExpression": "df_{总} = N - 1",
        "keyInsight": "查 F 表需要两个自由度：分子自由度 (df_间) 和分母自由度 (df_内)。"
      },
      "inputExplanations": [
        {
          "symbol": "df_{间}",
          "label": "组数k-1"
        },
        {
          "symbol": "df_{内}",
          "label": "总人数N-组数k"
        }
      ],
      "upstreamIds": [
        "df",
        "anova_concept"
      ],
      "downstreamIds": [
        "anova_ms"
      ],
      "x": 2540,
      "y": 1164,
      "width": 290,
      "height": 170
    },
    {
      "id": "anova_ms",
      "name": "均方 (Mean Squares, MS)",
      "aliases": ["MSE", "MS_error", "MS_within", "MS内", "误差均方", "均方"],
      "latex": "MS = \\frac{SS}{df} \\implies MS_{间} = \\frac{SS_{间}}{k-1}, \\quad MS_{内} = \\frac{SS_{内}}{N-k}",
      "chapter": "12 方差分析介绍",
      "cluster": "anova_branch",
      "clusterName": "方差分析分支族",
      "role": "noise",
      "summary": "**① 定义**：平方和除以自由度得到均方（即方差）。\n**② 两类均方**：$MS_{间}$ 代表处理间方差；$MS_{内}$ 代表处理内方差（合并误差方差）。",
      "decomposition": {
        "signal": "MS_{处理间} \\text{（衡量组间均值的离散度）}",
        "noise": "MS_{处理内} \\text{（衡量组内被试的偶然误差，等价于 } s_p^2 \\text{）}",
        "sourceOrigin": "与单样本 s² = SS/df 逻辑完全相同",
        "keyInsight": "注意：SS 可以直接相加，df 可以直接相加，但 MS 绝不可直接相加！"
      },
      "inputExplanations": [
        {
          "symbol": "SS_{间}, SS_{内}",
          "label": "对应平方和"
        },
        {
          "symbol": "df_{间}, df_{内}",
          "label": "对应自由度"
        }
      ],
      "examPitfall": "牢记：$MS$ 没有可加性！$MS_{总} \\ne MS_{间} + MS_{内}$！",
      "upstreamIds": [
        "anova_ss_partition",
        "anova_df"
      ],
      "downstreamIds": [
        "f_ratio",
        "post_hoc_tukey"
      ],
      "x": 2880,
      "y": 944,
      "width": 290,
      "height": 180
    },
    {
      "id": "f_ratio",
      "name": "单因素 ANOVA F 比值（独立测量设计）",
      "aliases": ["F", "F 检验", "方差分析", "ANOVA"],
      "latex": "F = \\frac{MS_{处理间}}{MS_{处理内}} = \\frac{\\text{处理效应} + \\text{随机误差}}{\\text{随机误差}}",
      "chapter": "12 方差分析介绍",
      "cluster": "anova_branch",
      "clusterName": "方差分析分支族",
      "role": "statistic",
      "summary": "**① 母式地位**：方差分析的母式。\n**② 判读**：若 $H_0$ 成立（无处理效应），分子分母期望相同，$F$ 接近 1；若处理有真实效应，分子显著大于分母，$F$ 远大于 1。",
      "decomposition": {
        "signal": "MS_{处理间} = \\text{系统效应} + \\text{随机差异}",
        "noise": "MS_{处理内} = \\text{基线随机差异}",
        "keyInsight": "极致通透的信噪比：F = (效应 + 误差) / 误差 = 效应/误差 + 1。若 F 显著大于 1 即有效应！"
      },
      "inputExplanations": [
        {
          "symbol": "MS_{间}",
          "label": "处理间均方 (效应+误差)"
        },
        {
          "symbol": "MS_{内}",
          "label": "处理内均方 (误差基底)"
        }
      ],
      "examPitfall": "$F$ 永远非负（不可能小于 0）；拒绝域总是在右尾单侧。",
      "upstreamIds": [
        "anova_ms"
      ],
      "downstreamIds": [
        "f_t_square_equiv",
        "anova_eta2",
        "post_hoc_tukey"
      ],
      "x": 2880,
      "y": 1154,
      "width": 290,
      "height": 180
    },
    {
      "id": "post_hoc_tukey",
      "name": "事后检验 (Tukey HSD 与 Scheffé)",
      "aliases": ["HSD", "Tukey HSD", "Scheffé", "诚实显著性差异", "事后检验"],
      "latex": "HSD = q \\sqrt{\\frac{MS_{处理内}}{n}}",
      "altFormula": "|M_i - M_j| > HSD \\Rightarrow \\text{两组差异显著}",
      "chapter": "12 方差分析介绍",
      "cluster": "anova_branch",
      "clusterName": "方差分析分支族",
      "role": "inference",
      "summary": "**① 适用条件**：仅当拒绝 $H_0$ 且组数 $k \\ge 3$ 时，才需要事后检验。\n**② 判读规则**：先算 HSD；若 $|M_i - M_j| > HSD$，则该对组均值差异显著，否则不显著。\n**③ q 临界值**：$q$ 不靠计算，按组数 $k$ 与误差自由度 $df_{内}=N-k$ 查表；$HSD=q\\sqrt{MS_{内}/n}$ 是任意两组的「最小显著差」。\n**④ 为何叫「学生化」**：把统计量除以由样本估计的标准误，沿用 Student（戈塞特）t 检验的做法；全距除以标准误，就是学生化全距。\n**⑤ 多重比较控制**：Tukey 把所有两两比较的族系第一类错误率控制在 $\\alpha$；Scheffé 对任意线性对比使用校正临界值 $(k-1)F_{\\alpha;k-1,N-k}$，同样不超过 $\\alpha$，但更保守、检验力略低。",
      "decomposition": {
        "signal": "q \\text{（学生化全距临界值，按组数 } k \\text{ 与 } df_{内} \\text{ 查表）}",
        "noise": "\\sqrt{MS_{处理内} / n} \\text{（标准误尺度）}",
        "keyInsight": "精准揪出究竟是哪两组之间产生了显著差异，同时严格控制总第一类错误率。"
      },
      "inputExplanations": [
        {
          "symbol": "q",
          "label": "学生化全距临界值（按 k 与 df内 查表）"
        },
        {
          "symbol": "MS_{内}",
          "label": "处理内误差均方"
        }
      ],
      "upstreamIds": [
        "anova_ms",
        "f_ratio"
      ],
      "downstreamIds": [],
      "x": 2880,
      "y": 1364,
      "width": 290,
      "height": 170
    },
    {
      "id": "anova_eta2",
      "name": "ANOVA 效应大小 (η² 与 偏η²)",
      "aliases": ["eta squared", "partial eta squared", "η²", "偏η²", "效应量"],
      "latex": "\\eta^2 = \\frac{SS_{间}}{SS_{总}}, \\quad \\text{偏 } \\eta^2 = \\frac{SS_{效应}}{SS_{效应} + SS_{误差}}",
      "chapter": "12 方差分析介绍",
      "cluster": "anova_branch",
      "clusterName": "方差分析分支族",
      "role": "effect_size",
      "summary": "**① 含义**：自变量处理效应解释总变异的百分比。\n**② 关系**：与 $t$ 检验的 $r^2$ 概念完全等价。",
      "decomposition": {
        "signal": "SS_{间} \\text{（处理能解释的变异）}",
        "noise": "SS_{总} \\text{（整体变异总量）}",
        "keyInsight": "偏 η² 在重复测量和双因素分析中排除其他无关方差，聚焦该特定效应。"
      },
      "inputExplanations": [
        {
          "symbol": "SS_{间}",
          "label": "处理间平方和"
        },
        {
          "symbol": "SS_{总}",
          "label": "总平方和"
        }
      ],
      "upstreamIds": [
        "f_ratio",
        "t_effect_r2"
      ],
      "downstreamIds": [],
      "x": 3220,
      "y": 1169,
      "width": 290,
      "height": 175
    },
    {
      "id": "anova_repeated",
      "name": "重复测量 ANOVA · 二阶段分解（重复测量设计）",
      "latex": "F = \\frac{MS_{处理间}}{MS_{误差}}, \\quad MS_{误差} = \\frac{SS_{误差}}{df_{误差}} = \\frac{SS_{处理内} - SS_{被试间}}{(k-1)(n-1)}",
      "altFormula": "SS_{被试间} = \\Sigma\\frac{P^2}{k} - \\frac{G^2}{N}, \\quad df_{被试间} = n - 1, \\quad HSD = q\\sqrt{\\frac{MS_{误差}}{n}}",
      "chapter": "13 重复测量和双因素方差分析",
      "cluster": "anova_branch",
      "clusterName": "方差分析分支族",
      "role": "statistic",
      "summary": "**① 第一阶段**：在单因素独立 ANOVA 基础上展开。\n**② 第二阶段**：从处理内变异中，通过被试总分 $P$ 测量并剥离“被试间个体差异” $SS_{被试间}$。\n**③ 结果**：剩下的纯误差 $SS_{误差}$ 作分母，检验力极高。",
      "decomposition": {
        "signal": "MS_{处理间} \\text{（组间均差效应）}",
        "noise": "MS_{误差} \\text{（剥离被试间固定差异后的残余随机扰动）}",
        "dfExpression": "df_{误差} = df_{内} - df_{被试间} = (k-1)(n-1)",
        "keyInsight": "与相关样本 t 检验核心思想一脉相承：消灭个体差异噪音，让分母变小，从而更易检出真实效应！"
      },
      "inputExplanations": [
        {
          "symbol": "MS_{间}",
          "label": "处理间均方"
        },
        {
          "symbol": "MS_{误差}",
          "label": "纯残余误差均方"
        },
        {
          "symbol": "SS_{被试间}",
          "label": "个体差异平方和"
        }
      ],
      "examPitfall": "$P$ 是每个被试在其所有处理条件下的得分总和，$P$ 的个数就是被试数 $n$。",
      "upstreamIds": [
        "anova_ms",
        "t_related"
      ],
      "downstreamIds": [
        "anova_twoway"
      ],
      "x": 3220,
      "y": 944,
      "width": 290,
      "height": 195
    },
    {
      "id": "anova_twoway",
      "name": "双因素 ANOVA 与交互作用",
      "latex": "SS_{间} = SS_A + SS_B + SS_{A \\times B}",
      "chapter": "13 重复测量和双因素方差分析",
      "cluster": "anova_branch",
      "clusterName": "方差分析分支族",
      "role": "statistic",
      "summary": "**① 考查对象**：同时考查两个自变量及其交织影响。\n**② 分解落点**：三块 $SS$ 分别对应主效应 $A$、主效应 $B$ 与交互作用 $A\\times B$；具体检验式与共同分母见「双因素 F 检验」卡片。",
      "decomposition": {
        "signal": "MS_{A \\times B} = SS_{A \\times B} / [(a-1)(b-1)] \\text{（不可被单因素解释的非线性耦合）}",
        "noise": "MS_{处理内} \\text{（各单元格内的随机误差）}",
        "keyInsight": "图形判据：折线图不平行即意味着存在交互作用！一个因素的作用效果取决于另一个因素所处水平。"
      },
      "inputExplanations": [
        {
          "symbol": "MS_{A\\times B}",
          "label": "交互作用均方"
        },
        {
          "symbol": "MS_{内}",
          "label": "单元格内均方 (共享分母)"
        },
        {
          "symbol": "SS_{A\\times B}",
          "label": "交互作用平方和"
        }
      ],
      "examPitfall": "若交互作用显著，解释主效应必须极其谨慎，常需进一步做简单效应分析（Simple Main Effects）。",
      "upstreamIds": [
        "anova_repeated",
        "anova_ms"
      ],
      "downstreamIds": [
        "anova_twoway_ss"
      ],
      "x": 3220,
      "y": 1374,
      "width": 290,
      "height": 195
    },
    {
      "id": "anova_twoway_df",
      "name": "双因素自由度公式",
      "latex": "df_A = a - 1, \\quad df_B = b - 1, \\quad df_{A \\times B} = (a-1)(b-1)",
      "altFormula": "df_{\\text{内}} = N - ab = ab(n-1)",
      "chapter": "13 重复测量和双因素方差分析",
      "cluster": "anova_branch",
      "clusterName": "方差分析分支族",
      "role": "foundation",
      "summary": "**① 主效应 df**：$df_A = a-1$、$df_B = b-1$，其中 $a$、$b$ 分别是因素 $A$、$B$ 的水平数（教材中即行数、列数）。\n**② 交互 df**：$df_{A\\times B} = df_A \\times df_B = (a-1)(b-1)$，是两个主效应自由度的乘积。\n**③ 误差 df**：$df_{内} = N - ab$。\n**④ 推导一（差值法）**：总自由度 $N-1$；三类效应占 $(a-1)+(b-1)+(a-1)(b-1) = ab-1$；剩余即为 $df_{内} = (N-1)-(ab-1) = N-ab$。\n**⑤ 推导二（逐格法）**：$a \\times b$ 个单元格各含 $n$ 人，$N = abn$；每格需先估一个格均值而损失 1 个自由度，故 $df_{内} = ab(n-1) = abn - ab = N - ab$。",
      "decomposition": {
        "signal": "df_A, df_B, df_{A \\times B} \\text{（三种效应各自可独立变动的维数）}",
        "noise": "df_{\\text{内}} = N - ab \\text{（单元格内残余误差的自由度）}",
        "dfExpression": "df_{\\text{内}} = (N - 1) - (ab - 1) = N - ab = ab(n - 1)",
        "keyInsight": "自由度必须闭合：df_A + df_B + df_{A \\times B} + df_{内} = ab - 1 + N - ab = N - 1。"
      },
      "inputExplanations": [
        {
          "symbol": "a, b",
          "label": "水平数（a=因素A，b=因素B）"
        },
        {
          "symbol": "N = abn",
          "label": "总样本容量与格内样本量"
        }
      ],
      "examPitfall": "$df_{A \\times B}$ 是两个 $df$ 相乘而非相加；$df_{内}$ 也不是 $N-1$，必须先扣除 $ab-1$ 个处理组合已占用的自由度。",
      "upstreamIds": [
        "anova_twoway",
        "anova_symbols"
      ],
      "downstreamIds": [
        "anova_twoway_ss"
      ],
      "x": 3560,
      "y": 884,
      "width": 290,
      "height": 195
    },
    {
      "id": "anova_twoway_ss",
      "name": "双因素主效应与交互 SS",
      "aliases": ["SSA", "SSB", "SSAB", "主效应平方和", "交互作用平方和"],
      "latex": "SS_A = \\Sigma\\frac{T_{行}^2}{n_{行}} - \\frac{G^2}{N}, \\quad SS_B = \\Sigma\\frac{T_{列}^2}{n_{列}} - \\frac{G^2}{N}",
      "altFormula": "SS_{A \\times B} = SS_{处理间} - SS_A - SS_B",
      "chapter": "13 重复测量和双因素方差分析",
      "cluster": "anova_branch",
      "clusterName": "方差分析分支族",
      "role": "foundation",
      "summary": "**① 分解**：把 $SS_{处理间}$ 进一步正交分解为 $SS_A$、$SS_B$ 与 $SS_{A\\times B}$。\n**② 自由度**：三者各自的 $df$ 见上方「双因素自由度公式」卡片。\n**③ 共同分母**：三个 $F$ 检验共享同一个 $MS_{处理内}$ 作分母。",
      "decomposition": {
        "signal": "SS_A, SS_B, SS_{A \\times B} \\text{（主效应与交互作用的变异）}",
        "noise": "MS_{处理内} \\text{（单元格内随机误差，三个检验共享分母）}",
        "keyInsight": "交互作用显著时主效应须谨慎解释，通常还需做简单效应分析。"
      },
      "inputExplanations": [
        {
          "symbol": "T_{行}, T_{列}",
          "label": "行 / 列总和"
        },
        {
          "symbol": "G",
          "label": "全体总和"
        }
      ],
      "examPitfall": "$SS_{A \\times B}$ 是剩余量：必须先从 $SS_{处理间}$ 中扣除 $SS_A$ 与 $SS_B$ 才能得到。",
      "upstreamIds": [
        "anova_twoway",
        "anova_symbols",
        "anova_twoway_df"
      ],
      "downstreamIds": [
        "f_twoway"
      ],
      "x": 3560,
      "y": 1139,
      "width": 290,
      "height": 200
    },
    {
      "id": "f_t_square_equiv",
      "name": "终极大统一：F = t²",
      "latex": "F = t^2 \\quad (当组数\\ k = 2\\ 时)",
      "altFormula": "MS_{处理内} \\equiv s_p^2",
      "chapter": "12 方差分析介绍 / 10 两个独立样本t检验",
      "cluster": "convergence",
      "clusterName": "两线终极贯通",
      "role": "inference",
      "summary": "**① 等价关系**：只有两组条件时，单因素 ANOVA 的 $F$ 比值精准等于独立样本 $t$ 统计量的平方。\n**② 临界与结论**：临界值 $F_{crit}=(t_{crit})^2$，结论与 $p$ 值完全相同。",
      "decomposition": {
        "signal": "t \\text{ 测量均值差（1维向量长度），} F \\text{ 测量方差比（2维面积/能量）}",
        "noise": "MS_{处理内} \\equiv s_p^2 \\text{（合并方差与处理内均方完全等价！）}",
        "sourceOrigin": "MS_间 在 k=2 时恰等于 n(M1-M2)²/2，代入即得 t²",
        "keyInsight": "说明 t 检验只是方差分析在 k=2 时的特例；两大分支骨子里流着完全同一套血液！"
      },
      "inputExplanations": [
        {
          "symbol": "F",
          "label": "方差分析比值"
        },
        {
          "symbol": "t",
          "label": "双样本检验统计量"
        },
        {
          "symbol": "MS_{内} \\equiv s_p^2",
          "label": "均方等价合并方差"
        }
      ],
      "upstreamIds": [
        "t_independent",
        "f_ratio"
      ],
      "downstreamIds": [
        "pearson_r",
        "regression_line"
      ],
      "x": 3810,
      "y": 535,
      "width": 320,
      "height": 195
    },
    {
      "id": "sp_covar",
      "name": "离均差积和 (SP) ⭐️",
      "latex": "SP = \\Sigma(X - M_x)(Y - M_y) = \\Sigma XY - \\frac{(\\Sigma X)(\\Sigma Y)}{n}",
      "chapter": "14 相关",
      "cluster": "relation_chi",
      "clusterName": "相关回归与非参数",
      "role": "foundation",
      "summary": "**① 含义**：测量两个变量共同变异趋势（协方差）的离差积总和。\n**② 符号**：两变量同向变化时 $SP>0$，反向时 $SP<0$。",
      "decomposition": {
        "sourceOrigin": "与 SS = \\Sigma(X-M)(X-M) 完全平行，由单变量平方推广到双变量积",
        "keyInsight": "皮尔逊相关系数的分子，以及线性回归斜率 b 的分子。"
      },
      "inputExplanations": [
        {
          "symbol": "X - M_x, Y - M_y",
          "label": "两变量离均差"
        },
        {
          "symbol": "\\Sigma XY",
          "label": "交叉乘积项"
        }
      ],
      "upstreamIds": [
        "ss"
      ],
      "downstreamIds": [
        "covariance_xy",
        "pearson_r",
        "regression_line"
      ],
      "x": 4310,
      "y": 240,
      "width": 290,
      "height": 175
    },
    {
      "id": "covariance_xy",
      "name": "协方差 S_xy / σ_xy ⭐️",
      "latex": "S_{xy} = \\frac{SP}{n-1}, \\quad \\sigma_{xy} = \\frac{SP}{N}",
      "altFormula": [
        "S_{xy} = \\frac{\\Sigma(X - M_x)(Y - M_y)}{n-1}",
        "\\sigma_{xy} = \\frac{\\Sigma(X - \\mu_x)(Y - \\mu_y)}{N}",
        "Cov(X,Y) = \\sigma_{xy} \\quad (\\text{总体协方差})",
        "Cov(X,Y) = S_{xy} \\quad (\\text{样本协方差})"
      ],
      "chapter": "商业数据分析 02 相关",
      "cluster": "relation_chi",
      "clusterName": "相关回归与非参数",
      "role": "foundation",
      "summary": "**① 平均**：$SP$ 按自由度平均：样本协方差 $S_{xy}=SP/(n-1)$，总体协方差 $\\sigma_{xy}=SP/N$。\n**② 标准化**：除以两变量标准差后即得皮尔逊相关系数 $r$。",
      "decomposition": {
        "signal": "SP \\text{（两变量同向或反向共同变异的乘积和）}",
        "noise": "n-1 \\text{ 或 } N \\text{（按自由度平均，与方差 } s^2 = SS/(n-1) \\text{ 完全同构）}",
        "sourceOrigin": "\\text{由单变量的 } SS/(n-1) \\text{ 推广到双变量：} SS \\to SP \\text{，即得协方差}",
        "keyInsight": "\\text{协方差是带量纲的「平均共变」；再除以 } s_x s_y \\text{ 消除单位，即为相关系数 } r \\text{——本质是标准化协方差}"
      },
      "inputExplanations": [
        {
          "symbol": "SP",
          "label": "离均差积和"
        },
        {
          "symbol": "n-1,\\ N",
          "label": "样本/总体自由度"
        },
        {
          "symbol": "s_x,\\ s_y",
          "label": "两变量标准差（标准化用）"
        }
      ],
      "examPitfall": "协方差带量纲，数值随单位变化，不能直接比较相关强弱；样本用 $n-1$、总体用 $N$，切勿混用。",
      "upstreamIds": [
        "sp_covar",
        "sample_var"
      ],
      "downstreamIds": [
        "pearson_r"
      ],
      "x": 4660,
      "y": 240,
      "width": 290,
      "height": 230
    },
    {
      "id": "pearson_r",
      "name": "皮尔逊相关系数 (r) ⭐️",
      "aliases": ["Pearson r", "r", "皮尔逊相关", "积差相关"],
      "latex": "r = \\frac{SP}{\\sqrt{SS_x \\cdot SS_y}}",
      "altFormula": [
        "r = \\frac{\\Sigma z_x z_y}{n-1} = \\frac{S_{xy}}{s_x s_y}"
      ],
      "chapter": "14 相关",
      "cluster": "relation_chi",
      "clusterName": "相关回归与非参数",
      "role": "statistic",
      "summary": "**① 含义**：测量两数值变量线性相关的方向与强度 $(-1\\sim+1)$。\n**② 标准化**：协方差除以两变量标准差，即得无量纲的 $r$。",
      "decomposition": {
        "signal": "SP \\text{（两变量的共变协变能量）}",
        "noise": "\\sqrt{SS_x \\cdot SS_y} \\text{（各自独立变异的几何均值做标准化基底）}",
        "dfExpression": "df = n - 2",
        "keyInsight": "相关不代表因果！决定系数 r² 衡量一变量方差可被另一变量预测的比例。"
      },
      "inputExplanations": [
        {
          "symbol": "SP",
          "label": "离均差积和"
        },
        {
          "symbol": "SS_x, SS_y",
          "label": "两变量各自平方和"
        }
      ],
      "examPitfall": "限制范围（Restriction of Range）会导致 $r$ 值严重缩水；离群值会对 $r$ 产生毁灭性扭曲。",
      "upstreamIds": [
        "sp_covar",
        "covariance_xy",
        "f_t_square_equiv"
      ],
      "downstreamIds": [
        "rho_sr",
        "regression_line",
        "partial_correlation",
        "spearman_rank"
      ],
      "x": 4310,
      "y": 445,
      "width": 290,
      "height": 190
    },
    {
      "id": "rho_sr",
      "name": "总体相关 ρ 与标准误 s_r",
      "latex": "\\rho = \\frac{\\Sigma z_x z_y}{N}",
      "altFormula": [
        "s_r = \\sqrt{\\frac{1 - r^2}{n - 2}}",
        "t = \\frac{r}{s_r}, \\quad df = n - 2"
      ],
      "chapter": "14 相关",
      "cluster": "relation_chi",
      "clusterName": "相关回归与非参数",
      "role": "inference",
      "summary": "**① 区分**：$r$ 是样本统计量，$\\rho$ 是总体相关系数；检验时原假设为 $H_0:\\rho=0$。\n**② 桥接**：$s_r$ 是 $r$ 的抽样标准误，$t=r/s_r$ 即把相关换算成 $t$ 统计量。",
      "decomposition": {
        "signal": "r \\text{（样本相关，对总体 } \\rho \\text{ 的点估计）}",
        "noise": "s_r = \\sqrt{\\frac{1-r^2}{n-2}} \\text{（r 的抽样标准误）}",
        "dfExpression": "df = n - 2",
        "keyInsight": "与 S_M = s/\\sqrt{n} 同构：统计量除以自身标准误即得 t；r 越接近 ±1，s_r 越小。"
      },
      "inputExplanations": [
        {
          "symbol": "r",
          "label": "样本相关系数"
        },
        {
          "symbol": "N",
          "label": "总体容量（求 ρ）"
        },
        {
          "symbol": "n - 2",
          "label": "自由度"
        }
      ],
      "examPitfall": "$\\rho$ 与 $r$ 不可混写：$\\rho$ 是总体参数、$r$ 是样本统计量；$s_r$ 也不是 $s$，两者分母不同。",
      "upstreamIds": [
        "pearson_r"
      ],
      "downstreamIds": [
        "r_significance"
      ],
      "x": 4660,
      "y": 495,
      "width": 290,
      "height": 230
    },
    {
      "id": "regression_line",
      "name": "线性回归方程",
      "latex": "\\hat{Y} = bX + a, \\quad b = \\frac{SP}{SS_x} = r\\frac{s_y}{s_x}, \\quad a = M_y - bM_x",
      "altFormula": [
        "b = \\frac{\\Sigma XY - (\\Sigma X)(\\Sigma Y)/n}{\\Sigma X^2 - (\\Sigma X)^2/n}"
      ],
      "chapter": "14 相关",
      "cluster": "relation_chi",
      "clusterName": "相关回归与非参数",
      "role": "inference",
      "summary": "**① 拟合**：根据 $X$ 预测 $Y$ 的最优最小二乘拟合直线。\n**② 性质**：回归直线必过均值中心点 $(M_x,M_y)$，斜率符号与相关 $r$ 一致。\n**③ 检验**：回归显著性检验的 $F$ 恒等于相关的 $t^2$。",
      "decomposition": {
        "signal": "bX \\text{（由 X 解释的线性预测量）}",
        "noise": "SS_{残差} = (1 - r^2)SS_y \\text{（未被预测的离差平方和，详见下游变异分解）}",
        "keyInsight": "完全呼应主线：回归显著性也是 F 检验，再次体现 F 与 t 检验的终极大统一！"
      },
      "inputExplanations": [
        {
          "symbol": "b = \\frac{SP}{SS_x}",
          "label": "回归斜率"
        },
        {
          "symbol": "a",
          "label": "回归截距"
        }
      ],
      "upstreamIds": [
        "pearson_r",
        "sp_covar"
      ],
      "downstreamIds": [
        "regression_variation",
        "regression_standardized"
      ],
      "x": 4310,
      "y": 665,
      "width": 290,
      "height": 195
    },
    {
      "id": "regression_variation",
      "name": "回归变异分解 (SS回归 / SS残差)",
      "aliases": ["SSR", "SSE", "SS_regression", "SS_residual", "回归平方和", "残差平方和"],
      "latex": "SS_{回归} = r^2 SS_y, \\quad SS_{残差} = (1 - r^2)SS_y",
      "altFormula": [
        "SS_y = SS_{回归} + SS_{残差}"
      ],
      "chapter": "14 相关",
      "cluster": "relation_chi",
      "clusterName": "相关回归与非参数",
      "role": "foundation",
      "summary": "**① 分解**：总变异 $SS_y$ 被回归直线分成已解释的 $SS_{回归}$ 与未解释的 $SS_{残差}$。\n**② 用途**：两者各自按自由度平均，构成回归 $F$ 检验的分子与分母。",
      "decomposition": {
        "signal": "SS_{回归} = r^2 SS_y \\text{（被 X 解释的变异）}",
        "noise": "SS_{残差} = (1 - r^2)SS_y \\text{（未被解释的变异）}",
        "dfExpression": "df_{回归} = 1,\\ df_{残差} = n - 2",
        "keyInsight": "决定系数 r² 就是回归解释的变异比例；r² 越大，残差项越小。"
      },
      "inputExplanations": [
        {
          "symbol": "r^2",
          "label": "决定系数（解释率）"
        },
        {
          "symbol": "SS_y",
          "label": "Y 的总平方和"
        },
        {
          "symbol": "n - 2",
          "label": "残差自由度"
        }
      ],
      "examPitfall": "别把 $SS_{残差}$ 与 $SS_y$ 混用；残差自由度是 $n-2$，不是 $n-1$。",
      "upstreamIds": [
        "regression_line",
        "pearson_r"
      ],
      "downstreamIds": [
        "se_est_regression"
      ],
      "x": 4310,
      "y": 890,
      "width": 290,
      "height": 205
    },
    {
      "id": "regression_standardized",
      "name": "回归的标准化形式 (β = r)",
      "latex": "\\hat{z}_y = \\beta z_x, \\quad \\beta = r",
      "altFormula": [
        "\\beta = b\\frac{s_x}{s_y}"
      ],
      "chapter": "14 相关",
      "cluster": "relation_chi",
      "clusterName": "相关回归与非参数",
      "role": "inference",
      "summary": "**① 形式**：把 $X$、$Y$ 都转成 $z$ 分数后，截距消失，只剩 $\\hat{z}_y=\\beta z_x$。\n**② 意义**：简单回归中 $\\beta=r$，标准化斜率即相关系数，可跨单位比较不同变量的影响。",
      "decomposition": {
        "signal": "\\beta z_x \\text{（标准分尺度上的预测值）}",
        "keyInsight": "标准化把原单位斜率 b 换算成标准差单位斜率 β；简单回归 β=r，多元回归 β 是一组偏标准化系数。"
      },
      "inputExplanations": [
        {
          "symbol": "b",
          "label": "原单位回归斜率"
        },
        {
          "symbol": "s_x, s_y",
          "label": "两变量标准差"
        },
        {
          "symbol": "r",
          "label": "皮尔逊相关"
        }
      ],
      "examPitfall": "$\\beta=r$ 仅在单自变量的简单回归成立；多元回归中 $\\beta$ 与 $r$ 不再相等。",
      "upstreamIds": [
        "regression_line",
        "pearson_r"
      ],
      "downstreamIds": [],
      "x": 4660,
      "y": 1405,
      "width": 290,
      "height": 205
    },
    {
      "id": "chi_square",
      "name": "卡方检验 (拟合优度与独立性)",
      "aliases": ["χ²", "Chi-square", "卡方", "拟合优度", "独立性检验"],
      "latex": "\\chi^2 = \\Sigma\\frac{(f_o - f_e)^2}{f_e}",
      "altFormula": "df = C - 1\\ (\\text{拟合优度}), \\quad df = (R - 1)(C - 1)\\ (\\text{独立性})",
      "chapter": "15 卡方检验",
      "cluster": "relation_chi",
      "clusterName": "相关回归与非参数",
      "role": "statistic",
      "summary": "**① 适用**：非参数检验，用于称名或类别数据的频数比较。\n**② 自由度**：拟合优度 $df=C-1$；独立性 $df=(R-1)(C-1)$。",
      "decomposition": {
        "signal": "(f_o - f_e)^2 \\text{（实际观测频数与假设期望频数的偏差平方）}",
        "noise": "f_e \\text{（期望理论频数做基准分母）}",
        "keyInsight": "无需总体正态分布或方差齐性假定；同样是“差异平方 / 理论基准”的信噪比结构！"
      },
      "inputExplanations": [
        {
          "symbol": "f_o",
          "label": "实际观察频数"
        },
        {
          "symbol": "f_e",
          "label": "假设理论期望频数"
        }
      ],
      "examPitfall": "每个单元格期望频数 $f_e$ 必须 $\\ge 5$，且各观测频数必须完全独立（不能一人多投）。",
      "upstreamIds": [
        "hypothesis_paradigm",
        "expected_freq"
      ],
      "downstreamIds": [
        "chi_effect_size"
      ],
      "x": 5010,
      "y": 655,
      "width": 290,
      "height": 185
    },
    {
      "id": "partial_correlation",
      "name": "偏相关（控制第三变量）",
      "latex": "r_{XY \\cdot Z} = \\frac{r_{XY} - r_{XZ}\\, r_{YZ}}{\\sqrt{(1 - r_{XZ}^2)(1 - r_{YZ}^2)}}",
      "chapter": "14 相关",
      "cluster": "relation_chi",
      "clusterName": "相关回归与非参数",
      "role": "statistic",
      "summary": "**① 目的**：保持第三变量 $Z$ 恒定，测量 $X$ 与 $Y$ 的净相关，剔除 $Z$ 造成的伪相关。\n**② 核心问题**：排除 $Z$ 之后，两者是否仍然相关。",
      "decomposition": {
        "signal": "r_{XY} \\text{（X、Y 的原始相关）}",
        "noise": "r_{XZ} r_{YZ} \\text{（由共同第三变量 Z 中介出的伪相关量）}",
        "keyInsight": "偏相关是解释「相关 ≠ 因果」的关键工具：剔除共同第三变量后，相关可能骤降甚至消失。"
      },
      "inputExplanations": [
        {
          "symbol": "r_{XY}",
          "label": "X、Y 原始相关"
        },
        {
          "symbol": "r_{XZ}, r_{YZ}",
          "label": "与第三变量 Z 的相关"
        }
      ],
      "examPitfall": "偏相关的 $df$ 为 $n - 3$（多控制一个变量）；控制变量不同，结论可能截然相反。",
      "upstreamIds": [
        "pearson_r"
      ],
      "downstreamIds": [],
      "x": 4660,
      "y": 970,
      "width": 290,
      "height": 190
    },
    {
      "id": "spearman_rank",
      "name": "斯皮尔曼等级相关 (r_s)",
      "latex": "r_s = 1 - \\frac{6\\Sigma D^2}{n(n^2 - 1)}",
      "chapter": "14 相关",
      "cluster": "relation_chi",
      "clusterName": "相关回归与非参数",
      "role": "statistic",
      "summary": "**① 适用**：对两变量等级（秩）作相关的非参数版本，适合顺序数据或评分一致性研究。\n**② 计算**：$D$ 为同一被试在 $X$、$Y$ 上的等级之差。",
      "decomposition": {
        "signal": "1 \\text{（等级完全一致时的理论上限）}",
        "noise": "\\frac{6\\Sigma D^2}{n(n^2 - 1)} \\text{（等级错位总量经标准化）}",
        "keyInsight": "不要求正态、等距：原始数据先转秩再套用，比皮尔逊 r 更稳健。"
      },
      "inputExplanations": [
        {
          "symbol": "D",
          "label": "X、Y 等级之差"
        },
        {
          "symbol": "n",
          "label": "配对数"
        }
      ],
      "examPitfall": "存在并列等级时须先用平均等级处理，否则 $\\Sigma D^2$ 会失真。",
      "upstreamIds": [
        "pearson_r"
      ],
      "downstreamIds": [],
      "x": 4660,
      "y": 1185,
      "width": 290,
      "height": 195
    },
    {
      "id": "r_significance",
      "name": "相关系数的显著性检验 (r → t)",
      "latex": "t = \\frac{r\\sqrt{n-2}}{\\sqrt{1-r^2}}, \\quad df = n - 2",
      "altFormula": "r^2 = \\frac{t^2}{t^2 + df}, \\quad F = t^2",
      "chapter": "14 相关",
      "cluster": "relation_chi",
      "clusterName": "相关回归与非参数",
      "role": "statistic",
      "summary": "**① 方法**：把 $r$ 换算成 $t$，再与 $df=n-2$ 的临界值比较。\n**② 原假设**：$H_0:\\rho=0$；分母正是 $s_r$。",
      "decomposition": {
        "signal": "r\\sqrt{n-2} \\text{（相关强度被样本量放大后的信号）}",
        "noise": "\\sqrt{1-r^2} \\text{（未被线性解释的剩余变异）}",
        "keyInsight": "与回归同源：检验 r 就是检验回归斜率，r^2 = t^2/(t^2+df)。"
      },
      "inputExplanations": [
        {
          "symbol": "r",
          "label": "样本相关系数"
        },
        {
          "symbol": "n - 2",
          "label": "自由度（两个变量各失一个）"
        }
      ],
      "examPitfall": "显著不等于因果；$n$ 越大越容易显著，必须同时报告 $r^2$ 作为效应量。",
      "upstreamIds": [
        "rho_sr",
        "df"
      ],
      "downstreamIds": [],
      "x": 4660,
      "y": 755,
      "width": 290,
      "height": 190
    },
    {
      "id": "expected_freq",
      "name": "期望频数 f_e（拟合优度 / 独立性）",
      "latex": "f_e = p \\cdot n\\ (\\text{拟合优度}), \\quad f_e = \\frac{f_r \\cdot f_c}{n}\\ (\\text{独立性})",
      "altFormula": "\\Sigma f_e = n, \\quad f_e \\ge 5",
      "chapter": "15 卡方检验",
      "cluster": "relation_chi",
      "clusterName": "相关回归与非参数",
      "role": "foundation",
      "summary": "卡方检验的理论基准：拟合优度按理论比例分配，独立性按行、列边缘频数相乘再除以 $N$。",
      "decomposition": {
        "signal": "f_o - f_e \\text{（观测与理论的偏差）}",
        "noise": "f_e \\text{（该格的理论基准）}",
        "keyInsight": "与 t 检验同构：卡方也是“偏差平方 / 理论基准”的信噪比。"
      },
      "inputExplanations": [
        {
          "symbol": "p",
          "label": "理论比例（拟合优度）"
        },
        {
          "symbol": "f_r, f_c",
          "label": "行、列边缘频数（独立性）"
        }
      ],
      "examPitfall": "每格 $f_e$ 必须 $\\ge 5$，否则需合并类别；独立性检验不能用总比例直接乘。",
      "upstreamIds": [
        "sum_x"
      ],
      "downstreamIds": [
        "chi_square"
      ],
      "x": 5010,
      "y": 445,
      "width": 290,
      "height": 185
    },
    {
      "id": "chi_effect_size",
      "name": "卡方效应量 (φ 与 Cramér's V)",
      "latex": "\\phi = \\sqrt{\\frac{\\chi^2}{n}}, \\quad V = \\sqrt{\\frac{\\chi^2}{n \\cdot df^*}}",
      "altFormula": "2 \\times 2 \\text{ 时 } \\phi = r, \\quad df^* = \\min(R-1, C-1)",
      "chapter": "15 卡方检验",
      "cluster": "relation_chi",
      "clusterName": "相关回归与非参数",
      "role": "effect_size",
      "summary": "把卡方值还原成 0–1 尺度的关联强度：$\\phi$ 用于 $2\\times2$，$V$ 经 $df^*$ 校正后可跨不同规模的表比较。",
      "decomposition": {
        "signal": "\\chi^2 \\text{（超出随机波动的偏差总量）}",
        "noise": "n \\cdot df^* \\text{（样本量与表格规模的基准）}",
        "keyInsight": "在同一张 2×2 表里，\\phi 与皮尔逊 r 完全等价。"
      },
      "inputExplanations": [
        {
          "symbol": "\\chi^2",
          "label": "卡方值"
        },
        {
          "symbol": "df^*",
          "label": "min(行数-1, 列数-1)"
        }
      ],
      "examPitfall": "行列数不等的表必须用 Cramér's V，直接用 $\\phi$ 会随表变大而虚高。",
      "upstreamIds": [
        "chi_square"
      ],
      "downstreamIds": [],
      "x": 5010,
      "y": 865,
      "width": 290,
      "height": 190
    },
    {
      "id": "se_est_regression",
      "name": "回归估计标准误 (S_est)",
      "aliases": ["RMSE", "Root Mean Square Error", "均方根误差", "回归标准误"],
      "latex": "S_{est} = \\sqrt{\\frac{SS_{\\text{残差}}}{n-2}} = \\sqrt{\\frac{(1-r^2)SS_y}{n-2}}",
      "altFormula": "SS_{\\text{残差}} = (1-r^2)SS_y, \\quad \\text{预测区间} = \\hat{Y} \\pm t \\cdot S_{est}",
      "chapter": "14 相关",
      "cluster": "relation_chi",
      "clusterName": "相关回归与非参数",
      "role": "noise",
      "summary": "回归预测的平均误差：残差平方和按 $n-2$ 平均后开方，含义与 $S_M$ 完全同构。",
      "decomposition": {
        "signal": "\\hat{Y} \\text{（回归给出的预测值）}",
        "noise": "S_{est} \\text{（预测值围绕真实值的散度）}",
        "keyInsight": "与 t 检验同构：估计值除以误差标准误；r 越接近 1，S_est 越小。"
      },
      "inputExplanations": [
        {
          "symbol": "SS_{\\text{残差}}",
          "label": "未解释残差平方和"
        },
        {
          "symbol": "n - 2",
          "label": "自由度（斜率与截距各占 1）"
        }
      ],
      "examPitfall": "$S_{est}$ 是预测误差，不是斜率的标准误，混用会算错回归的 t 检验。",
      "upstreamIds": [
        "regression_variation",
        "df"
      ],
      "downstreamIds": [],
      "x": 4310,
      "y": 1120,
      "width": 290,
      "height": 195
    },
    {
      "id": "f_twoway",
      "name": "双因素 F 检验 (A / B / A×B)",
      "latex": "F_A = \\frac{MS_A}{MS_{\\text{处理内}}}, \\quad F_B = \\frac{MS_B}{MS_{\\text{处理内}}}, \\quad F_{A \\times B} = \\frac{MS_{A \\times B}}{MS_{\\text{处理内}}}",
      "altFormula": "MS = \\frac{SS}{df}, \\quad df_{\\text{处理内}} = N - \\text{单元格数}",
      "chapter": "13 重复测量和双因素方差分析",
      "cluster": "anova_branch",
      "clusterName": "方差分析分支族",
      "role": "statistic",
      "summary": "双因素设计要同时检验三个假设：主效应 A、主效应 B、交互作用 A×B，三者共用同一个误差均方作分母。",
      "decomposition": {
        "signal": "MS_A, MS_B, MS_{A \\times B} \\text{（各效应的均方）}",
        "noise": "MS_{\\text{处理内}} \\text{（单元格内变异的合并估计）}",
        "keyInsight": "交互显著时，主效应的解释必须让位于交互模式。"
      },
      "inputExplanations": [
        {
          "symbol": "MS",
          "label": "各效应的均方"
        },
        {
          "symbol": "MS_{\\text{处理内}}",
          "label": "误差均方"
        }
      ],
      "examPitfall": "交互作用显著时不能单独解读主效应；$df_{A \\times B} = df_A \\times df_B$。",
      "upstreamIds": [
        "anova_twoway_ss",
        "anova_ms"
      ],
      "downstreamIds": [],
      "x": 3560,
      "y": 1364,
      "width": 290,
      "height": 195
    },
    {
      "id": "cv",
      "name": "变异系数 CV（附极差）",
      "aliases": ["CV", "Coefficient of Variation", "变异系数", "极差"],
      "latex": "CV = \\frac{s}{M} \\times 100\\%",
      "altFormula": "CV_{\\text{总体}} = \\frac{\\sigma}{\\mu} \\times 100\\%, \\quad R = X_{\\max} - X_{\\min}",
      "chapter": "商业数据分析 02 描述统计",
      "cluster": "foundation",
      "clusterName": "描述统计基石",
      "role": "foundation",
      "summary": "变异系数把标准差除以均值，得到无量纲的相对波动，便于比较量纲或均值水平不同的数据集；极差只由最大值与最小值决定，是最粗糙的绝对变异指标。",
      "decomposition": {
        "signal": "s \\text{（标准差，绝对波动）}",
        "noise": "M \\text{（样本均值，作为尺度基准）}",
        "sourceOrigin": "s \\text{ 与 } M \\text{ 同除，消去量纲；} R \\text{ 为两个极端值之差}",
        "keyInsight": "CV 衡量「波动相对于均值有多大」；均值接近 0 或数据含负值时，CV 失去意义。"
      },
      "inputExplanations": [
        {
          "symbol": "s",
          "label": "样本标准差"
        },
        {
          "symbol": "M",
          "label": "样本均值"
        }
      ],
      "examPitfall": "CV 只适合正值的定比数据；均值接近 0 或含负值时不能解释。样本用 $s$、总体用 $\\sigma$，不可混用。",
      "upstreamIds": [
        "mean",
        "sample_var"
      ],
      "downstreamIds": [],
      "x": 460,
      "y": 1000,
      "width": 290,
      "height": 190
    },
    {
      "id": "percentile_iqr",
      "name": "百分位数 / 四分位数 / IQR",
      "aliases": ["IQR", "Interquartile Range", "四分位距", "百分位数", "四分位数"],
      "latex": "k = (n + 1)p, \\quad IQR = Q_3 - Q_1",
      "altFormula": "Q_1 = P_{25}, \\quad Q_2 = P_{50} = Mdn, \\quad Q_3 = P_{75}",
      "chapter": "商业数据分析 03 数据可视化",
      "cluster": "foundation",
      "clusterName": "描述统计基石",
      "role": "foundation",
      "summary": "百分位数给出数据中 p% 观察值低于该位置的分界点；四分位数把数据切成四段，IQR 是中间 50% 数据的宽度，对极端值不敏感。",
      "decomposition": {
        "sourceOrigin": "对有序数据按位置 $k=(n+1)p$ 插值",
        "keyInsight": "IQR 排除两端各 25% 的极端值，是偏斜数据更稳健的离散度；$Q_2$ 就是中位数。"
      },
      "inputExplanations": [
        {
          "symbol": "p",
          "label": "目标百分位（0–1）"
        },
        {
          "symbol": "n",
          "label": "样本容量"
        }
      ],
      "examPitfall": "百分位数位置是 $(n+1)p$，不是 $np$；$Q_1$、$Q_3$ 不是「第 1/3 个数据」。",
      "upstreamIds": [
        "central_tendency",
        "sum_x"
      ],
      "downstreamIds": [
        "boxplot_outlier"
      ],
      "x": 120,
      "y": 700,
      "width": 290,
      "height": 190
    },
    {
      "id": "boxplot_outlier",
      "name": "箱线图五数概括与离群判据",
      "latex": "[Q_1 - 1.5\\,IQR,\\; Q_3 + 1.5\\,IQR]",
      "altFormula": "\\text{五数概括} = \\min,\\,Q_1,\\,Mdn,\\,Q_3,\\,\\max; \\quad |z| > 3 \\text{（正态近似）}",
      "chapter": "商业数据分析 03 数据可视化",
      "cluster": "foundation",
      "clusterName": "描述统计基石",
      "role": "foundation",
      "summary": "箱线图用五数概括描述分布：箱体从 $Q_1$ 到 $Q_3$，长度即 IQR；须线延伸到 $1.5 \\times IQR$ 围栏内最远的非离群点，围栏外的点判为离群值。",
      "decomposition": {
        "signal": "Q_1, Q_3 \\text{（中间 50% 的边界）}",
        "noise": "1.5 \\times IQR \\text{（允许的极端值余量）}",
        "keyInsight": "箱线图不要求正态；与 $|z|>3$ 的正态 3σ 判据互为对照。"
      },
      "inputExplanations": [
        {
          "symbol": "Q_1, Q_3",
          "label": "第一、第三四分位数"
        },
        {
          "symbol": "IQR",
          "label": "四分位距"
        }
      ],
      "examPitfall": "须线不是直接画到最大/最小值，而是画到围栏内最远的非离群点；围栏外的最大值/最小值才用星号标出。",
      "upstreamIds": [
        "percentile_iqr"
      ],
      "downstreamIds": [],
      "x": 120,
      "y": 930,
      "width": 290,
      "height": 195
    },
  ],
  "edges": [
    {
      "id": "e1",
      "source": "sum_x",
      "target": "mean",
      "label": "除以 $n$"
    },
    {
      "id": "e2",
      "source": "sum_x",
      "target": "ss",
      "label": "计算式平方"
    },
    {
      "id": "e3",
      "source": "mean",
      "target": "dev",
      "label": "中心作差"
    },
    {
      "id": "e4",
      "source": "dev",
      "target": "ss",
      "label": "离均差平方和"
    },
    {
      "id": "e5",
      "source": "ss",
      "target": "df",
      "label": "约束 $n - 1$"
    },
    {
      "id": "e6",
      "source": "ss",
      "target": "sample_var",
      "label": "$SS / df$"
    },
    {
      "id": "e7",
      "source": "df",
      "target": "sample_var",
      "label": "无偏校正"
    },
    {
      "id": "e8",
      "source": "mean",
      "target": "z_score",
      "label": "中心定位"
    },
    {
      "id": "e9",
      "source": "sample_var",
      "target": "z_score",
      "label": "除以标准差"
    },
    {
      "id": "e10",
      "source": "z_score",
      "target": "unit_normal",
      "label": "单位正态曲线"
    },
    {
      "id": "e11",
      "source": "mean",
      "target": "clt_mean",
      "label": "均值的期望"
    },
    {
      "id": "e12",
      "source": "clt_mean",
      "target": "clt_se",
      "label": "抽样误差"
    },
    {
      "id": "e13",
      "source": "clt_se",
      "target": "z_test_sample",
      "label": "标准误分母"
    },
    {
      "id": "e14",
      "source": "z_test_sample",
      "target": "hypothesis_paradigm",
      "label": "检验四步法"
    },
    {
      "id": "e15",
      "source": "unit_normal",
      "target": "hypothesis_paradigm",
      "label": "临界拒绝域 $\\alpha$"
    },
    {
      "id": "e16",
      "source": "hypothesis_paradigm",
      "target": "cohen_d",
      "label": "效应大小"
    },
    {
      "id": "e17",
      "source": "z_test_sample",
      "target": "fork_bifurcation",
      "label": "$\\sigma$ 未知时升级",
      "type": "branch_split"
    },
    {
      "id": "e18",
      "source": "hypothesis_paradigm",
      "target": "fork_bifurcation",
      "label": "范式传承",
      "type": "branch_split"
    },
    {
      "id": "e19",
      "source": "fork_bifurcation",
      "target": "se_est",
      "label": "样本标准误 $S_M$",
      "type": "noise_feed"
    },
    {
      "id": "e20",
      "source": "se_est",
      "target": "t_single",
      "label": "单样本检验"
    },
    {
      "id": "e21",
      "source": "t_single",
      "target": "ci_mean",
      "label": "区间估计 $\\mu$"
    },
    {
      "id": "e22",
      "source": "t_single",
      "target": "t_effect_r2",
      "label": "方差解释率 $r^2$"
    },
    {
      "id": "e23",
      "source": "se_est",
      "target": "pooled_var",
      "label": "两组独立方差"
    },
    {
      "id": "e24",
      "source": "pooled_var",
      "target": "se_diff_indep",
      "label": "均差标准误 $S_{(M_1-M_2)}$",
      "type": "noise_feed"
    },
    {
      "id": "e25",
      "source": "pooled_var",
      "target": "f_max",
      "label": "齐性检验"
    },
    {
      "id": "e26",
      "source": "se_diff_indep",
      "target": "t_independent",
      "label": "双独立样本 $t$"
    },
    {
      "id": "e27",
      "source": "sum_x",
      "target": "d_score",
      "label": "配对相减"
    },
    {
      "id": "e28",
      "source": "d_score",
      "target": "se_diff_related",
      "label": "差值标准误 $S_{M_D}$",
      "type": "noise_feed"
    },
    {
      "id": "e29",
      "source": "se_diff_related",
      "target": "t_related",
      "label": "相关配对样本 $t$"
    },
    {
      "id": "e30",
      "source": "fork_bifurcation",
      "target": "anova_concept",
      "label": "组数 $k \\ge 3$ 升级",
      "type": "branch_split"
    },
    {
      "id": "e31",
      "source": "anova_concept",
      "target": "anova_ss_partition",
      "label": "总方差切分"
    },
    {
      "id": "e32",
      "source": "anova_concept",
      "target": "anova_df",
      "label": "自由度拆解"
    },
    {
      "id": "e33",
      "source": "anova_ss_partition",
      "target": "anova_ms",
      "label": "$SS / df$"
    },
    {
      "id": "e34",
      "source": "anova_df",
      "target": "anova_ms",
      "label": "自由度匹配"
    },
    {
      "id": "e35",
      "source": "anova_ms",
      "target": "f_ratio",
      "label": "$MS_{间} / MS_{内}$",
      "type": "primary"
    },
    {
      "id": "e36",
      "source": "f_ratio",
      "target": "post_hoc_tukey",
      "label": "拒绝 $H_0$ 后探查"
    },
    {
      "id": "e37",
      "source": "f_ratio",
      "target": "anova_eta2",
      "label": "计算效应量 $\\eta^2$"
    },
    {
      "id": "e38",
      "source": "anova_ms",
      "target": "anova_repeated",
      "label": "二阶剥离个体差",
      "type": "primary"
    },
    {
      "id": "e39",
      "source": "t_related",
      "target": "anova_repeated",
      "label": "配对降噪思想贯通",
      "type": "convergence"
    },
    {
      "id": "e40",
      "source": "anova_repeated",
      "target": "anova_twoway",
      "label": "双因素正交"
    },
    {
      "id": "e41",
      "source": "t_independent",
      "target": "f_t_square_equiv",
      "label": "$k = 2$ 时等价",
      "type": "convergence"
    },
    {
      "id": "e42",
      "source": "f_ratio",
      "target": "f_t_square_equiv",
      "label": "$F \\equiv t^2$",
      "type": "convergence"
    },
    {
      "id": "e43",
      "source": "ss",
      "target": "sp_covar",
      "label": "单变量平方→双变量积"
    },
    {
      "id": "e44",
      "source": "sp_covar",
      "target": "pearson_r",
      "label": "协变 / 标准基底"
    },
    {
      "id": "e45",
      "source": "f_t_square_equiv",
      "target": "pearson_r",
      "label": "$r$ 显著性检验等价 $t$"
    },
    {
      "id": "e46",
      "source": "pearson_r",
      "target": "regression_line",
      "label": "线性预测斜率 $b$"
    },
    {
      "id": "e47",
      "source": "sp_covar",
      "target": "regression_line",
      "label": "分子 $SP$"
    },
    {
      "id": "e48",
      "source": "hypothesis_paradigm",
      "target": "chi_square",
      "label": "非参数卡方检验"
    },
    {
      "id": "e49",
      "source": "freq_distribution",
      "target": "sum_x",
      "label": "$\\Sigma fX$ 即 $\\Sigma X$"
    },
    {
      "id": "e50",
      "source": "ss",
      "target": "population_var",
      "label": "$SS / N$",
      "type": "noise_feed"
    },
    {
      "id": "e51",
      "source": "population_var",
      "target": "z_score",
      "label": "$\\sigma$ 作分母"
    },
    {
      "id": "e52",
      "source": "population_var",
      "target": "clt_se",
      "label": "$\\sigma$ 作分子"
    },
    {
      "id": "e53",
      "source": "population_var",
      "target": "cohen_d",
      "label": "$\\sigma$ 标准化"
    },
    {
      "id": "e54",
      "source": "hypothesis_paradigm",
      "target": "critical_power",
      "label": "拒绝域·两类错误"
    },
    {
      "id": "e55",
      "source": "unit_normal",
      "target": "critical_power",
      "label": "$\\alpha$ 对应临界 $z$"
    },
    {
      "id": "e56",
      "source": "sum_x",
      "target": "anova_symbols",
      "label": "$G = \\Sigma X$"
    },
    {
      "id": "e57",
      "source": "anova_symbols",
      "target": "anova_ss_partition",
      "label": "$G^2$、$T^2$ 代入",
      "type": "signal_feed"
    },
    {
      "id": "e58",
      "source": "anova_twoway",
      "target": "anova_twoway_ss",
      "label": "分解 $SS_{处理间}$"
    },
    {
      "id": "e59",
      "source": "anova_symbols",
      "target": "anova_twoway_ss",
      "label": "提供 $N$、$G$、$T$"
    },
    {
      "id": "e74",
      "source": "anova_twoway_df",
      "target": "anova_twoway_ss",
      "label": "提供三种效应的 $df$",
      "sourceAnchor": "bottom",
      "targetAnchor": "top"
    },
    {
      "id": "e60",
      "source": "pearson_r",
      "target": "partial_correlation",
      "label": "剔除 $Z$ 求净相关"
    },
    {
      "id": "e61",
      "source": "pearson_r",
      "target": "spearman_rank",
      "label": "等级化相关"
    },
    {
      "id": "e62",
      "source": "freq_distribution",
      "target": "central_tendency",
      "label": "排序与频数统计"
    },
    {
      "id": "e63",
      "source": "central_tendency",
      "target": "skewness",
      "label": "三者相对位置"
    },
    {
      "id": "e64",
      "source": "sp_covar",
      "target": "covariance_xy",
      "label": "按自由度平均"
    },
    {
      "id": "e65",
      "source": "covariance_xy",
      "target": "pearson_r",
      "label": "除以 $s_x s_y$ 标准化",
      "sourceAnchor": "bottom",
      "targetAnchor": "right",
      "targetAnchorOffset": -15
    },
    {
      "id": "e66",
      "source": "rho_sr",
      "target": "r_significance",
      "label": "t = r / s_r"
    },
    {
      "id": "e67",
      "source": "expected_freq",
      "target": "chi_square",
      "label": "偏差平方 / 理论基准"
    },
    {
      "id": "e68",
      "source": "chi_square",
      "target": "chi_effect_size",
      "label": "除以 $n \\cdot df^*$"
    },
    {
      "id": "e69",
      "source": "regression_variation",
      "target": "se_est_regression",
      "label": "残差按 $n-2$ 平均后开方"
    },
    {
      "id": "e81",
      "source": "pearson_r",
      "target": "rho_sr",
      "label": "估计 $\\rho$ 与标准误"
    },
    {
      "id": "e82",
      "source": "regression_line",
      "target": "regression_variation",
      "label": "$r^2$ 分解总变异"
    },
    {
      "id": "e83",
      "source": "regression_line",
      "target": "regression_standardized",
      "label": "z 分数标准化"
    },
    {
      "id": "e70",
      "source": "anova_twoway_ss",
      "target": "f_twoway",
      "label": "各效应除以误差均方"
    },
    {
      "id": "e71",
      "source": "mean",
      "target": "cv",
      "label": "除以均值 $M$"
    },
    {
      "id": "e73",
      "source": "central_tendency",
      "target": "percentile_iqr",
      "label": "按位置 $p$ 取分位"
    },
    {
      "id": "e75",
      "source": "percentile_iqr",
      "target": "boxplot_outlier",
      "label": "$1.5 \\times IQR$ 围栏",
      "sourceAnchor": "bottom",
      "targetAnchor": "top"
    },
    {
      "id": "e78",
      "source": "critical_power",
      "target": "power_z",
      "label": "检验力 $= 1 - \\beta$"
    },
    {
      "id": "e79",
      "source": "cohen_d",
      "target": "power_z",
      "label": "效应大小 $\\Delta$ 决定检验力",
      "type": "signal_feed",
      "sourceAnchor": "left",
      "targetAnchor": "left",
      "sourceAnchorOffset": 30,
      "targetAnchorOffset": -30
    },
  ],
  "strongLinks": [
    { "id": "s1", "source": "z_score", "target": "z_test_sample", "kind": "derivation", "reason": "均值 z 检验把个体 z 的 X、σ 换成 M、σ_M，公式同构，是 t 由 z 演化的关键一步" },
    { "id": "s2", "source": "z_test_sample", "target": "t_single", "kind": "same_formula", "reason": "t 统计量由 z 统计量演化：总体 σ_M 换成样本估计 S_M，其余结构完全一致" },
    { "id": "s3", "source": "z_score", "target": "clt_se", "kind": "dependency", "reason": "标准误以 σ 为分子，与个体 z 分数共用同一标准化单位" },
    { "id": "s4", "source": "z_score", "target": "cohen_d", "kind": "same_root", "reason": "两者都以 σ 为单位对均值差作标准化" },
    { "id": "s5", "source": "unit_normal", "target": "z_test_sample", "kind": "dependency", "reason": "z 检验以单位正态表的临界 z 值判定拒绝域" },
    { "id": "s6", "source": "clt_se", "target": "se_est", "kind": "same_formula", "reason": "真实标准误 σ/√n 与估计标准误 s/√n 同构，仅把 σ 换为 s" },
    { "id": "s7", "source": "sample_var", "target": "se_est", "kind": "dependency", "reason": "估计标准误由样本标准差 s 构造" },
    { "id": "s8", "source": "sample_var", "target": "fork_bifurcation", "kind": "dependency", "reason": "σ 未知时以样本 s 替代，形成 t 检验分水岭" },
    { "id": "s9", "source": "sample_var", "target": "population_var", "kind": "same_formula", "reason": "样本方差与总体方差同构，仅分母 n-1 与 N 不同" },
    { "id": "s10", "source": "mean", "target": "ss", "kind": "dependency", "reason": "SS 以均值为中心计算离均差，均值是平方和的直接前置" },
    { "id": "s11", "source": "mean", "target": "central_tendency", "kind": "same_root", "reason": "均值是集中趋势三指标之一，公式与定义完全同源" },
    { "id": "s12", "source": "freq_distribution", "target": "mean", "kind": "dependency", "reason": "频数表可用 ΣfX/n 直接求出均值" },
    { "id": "s13", "source": "mean", "target": "skewness", "kind": "dependency", "reason": "偏态系数 3(M-Mdn)/s 直接使用均值 M" },
    { "id": "s14", "source": "sample_var", "target": "skewness", "kind": "dependency", "reason": "偏态系数 3(M-Mdn)/s 直接使用标准差 s" },
    { "id": "s15", "source": "sum_x", "target": "expected_freq", "kind": "dependency", "reason": "期望频数按总样本容量 N 与理论比例分配" },
    { "id": "s16", "source": "ss", "target": "pooled_var", "kind": "dependency", "reason": "合并方差的分子为两组 SS 之和" },
    { "id": "s17", "source": "df", "target": "pooled_var", "kind": "dependency", "reason": "合并方差的分母为两组自由度之和" },
    { "id": "s18", "source": "ss", "target": "anova_ss_partition", "kind": "derivation", "reason": "ANOVA 总平方和由单变量 SS 推广而来" },
    { "id": "s19", "source": "df", "target": "anova_df", "kind": "derivation", "reason": "ANOVA 自由度分解由单样本 df=n-1 推广而来" },
    { "id": "s20", "source": "df", "target": "t_single", "kind": "dependency", "reason": "单样本 t 分布形态由 df=n-1 决定" },
    { "id": "s21", "source": "df", "target": "r_significance", "kind": "dependency", "reason": "相关显著性检验使用 df=n-2" },
    { "id": "s22", "source": "df", "target": "se_est_regression", "kind": "dependency", "reason": "回归估计标准误使用 df=n-2" },
    { "id": "s23", "source": "cohen_d", "target": "t_effect_r2", "kind": "same_family", "reason": "两者同属效应大小指标，一个报告标准化均值差，一个报告方差解释率" },
    { "id": "s24", "source": "t_single", "target": "t_independent", "kind": "derivation", "reason": "单样本 t 结构扩展为两组独立样本 t" },
    { "id": "s25", "source": "t_single", "target": "t_related", "kind": "same_formula", "reason": "相关样本差异值 D 降维后，相关样本 t 与单样本 t 形式完全相同" },
    { "id": "s26", "source": "se_est", "target": "se_diff_related", "kind": "derivation", "reason": "单样本标准误 s/√n 推广为差异均值标准误 s_D/√n" },
    { "id": "s27", "source": "t_effect_r2", "target": "anova_eta2", "kind": "same_family", "reason": "r² 与 η² 都是处理效应解释的方差百分比，概念等价" },
    { "id": "s28", "source": "t_effect_r2", "target": "pearson_r", "kind": "same_root", "reason": "t 检验的 r² 与相关系数 r 同源，均为方差解释率" },
    { "id": "s29", "source": "t_effect_r2", "target": "r_significance", "kind": "same_formula", "reason": "两者共享 r²=t²/(t²+df) 的换算关系" },
    { "id": "s30", "source": "r_significance", "target": "regression_line", "kind": "same_root", "reason": "检验相关系数 r 等价于检验回归斜率，F=t²" },
    { "id": "s31", "source": "pearson_r", "target": "chi_effect_size", "kind": "same_formula", "reason": "2×2 列联表中 φ 与皮尔逊 r 完全等价" },
    { "id": "s32", "source": "t_independent", "target": "anova_concept", "kind": "derivation", "reason": "组数≥3 时两两 t 检验导致 α 膨胀，遂升级为 ANOVA" },
    { "id": "s33", "source": "anova_twoway", "target": "f_twoway", "kind": "derivation", "reason": "双因素 ANOVA 的交互作用模型落为三个 F 检验" },
    { "id": "s34", "source": "anova_ms", "target": "post_hoc_tukey", "kind": "dependency", "reason": "Tukey HSD 以处理内均方 MS内 作为误差基准" },
    { "id": "s35", "source": "anova_ms", "target": "anova_twoway", "kind": "dependency", "reason": "双因素检验共享同一个处理内误差均方" },
    { "id": "s36", "source": "anova_ms", "target": "f_twoway", "kind": "dependency", "reason": "双因素 F 检验的分母为处理内均方" },
    { "id": "s37", "source": "sample_var", "target": "anova_ms", "kind": "same_formula", "reason": "MS=SS/df 与 s²=SS/df 逻辑完全相同" },
    { "id": "s38", "source": "pooled_var", "target": "anova_ms", "kind": "same_formula", "reason": "合并方差 s_p² 与处理内均方 MS内 完全等价" },
    { "id": "s39", "source": "sample_var", "target": "covariance_xy", "kind": "derivation", "reason": "单变量方差 SS/(n-1) 推广为双变量协方差 SP/(n-1)" },
    { "id": "s40", "source": "d_score", "target": "t_related", "kind": "dependency", "reason": "差异均值 M_D 是相关样本 t 统计量的分子" },
    { "id": "s41", "source": "t_independent", "target": "t_related", "kind": "same_family", "reason": "两者同属两样本 t 检验，分别对应独立设计与相关设计" },
    { "id": "s42", "source": "se_diff_indep", "target": "se_diff_related", "kind": "same_family", "reason": "两者同为均值差标准误，分别对应独立组与配对组" },
    { "id": "s43", "source": "dev", "target": "z_score", "kind": "same_root", "reason": "z 分数的分子 X-μ 就是离均差，离均差是其标准化前的原始形态" },
    { "id": "s44", "source": "se_est", "target": "ci_mean", "kind": "dependency", "reason": "置信区间边际误差 t_crit·S_M 直接使用估计标准误" },
    { "id": "s45", "source": "critical_power", "target": "ci_mean", "kind": "dependency", "reason": "临界 t 值决定置信区间宽度，与置信水平直接对应" },
    { "id": "s46", "source": "f_max", "target": "f_ratio", "kind": "same_formula", "reason": "两者同为“大方差 / 小方差”的方差比结构，分别用于齐性检验与均值检验" },
    { "id": "s47", "source": "sample_var", "target": "pooled_var", "kind": "same_formula", "reason": "合并方差是各组样本方差的加权平均，二者同为 SS/df 结构" },
    { "id": "s48", "source": "pooled_var", "target": "f_t_square_equiv", "kind": "same_formula", "reason": "处理内均方与合并方差完全等价，是 F=t² 统一的桥梁" },
    { "id": "s49", "source": "se_est", "target": "se_diff_indep", "kind": "same_formula", "reason": "均值差标准误与单样本标准误结构完全对称，只是把 s²/n 扩为两组之和" },
    { "id": "s50", "source": "se_est", "target": "se_est_regression", "kind": "same_formula", "reason": "回归估计标准误与 S_M 同为“残差平方和除以 df 后开方”" },
    { "id": "s51", "source": "z_score", "target": "boxplot_outlier", "kind": "same_family", "reason": "IQR 的 1.5 倍围栏与正态 3σ 判据都是离群值识别，前者不要求钟形分布" },
    { "id": "s55", "source": "sample_var", "target": "cv", "kind": "dependency", "reason": "CV 的分子是标准差 s，分母是均值；与方差/标准差节点共用同一变异来源" },
    { "id": "s56", "source": "sum_x", "target": "percentile_iqr", "kind": "dependency", "reason": "百分位数与四分位数必须先对原始数据排序，再按位置 k=(n+1)p 取分位" }
  ],
  "clusters": [
    {
      "id": "foundation",
      "name": "01 描述统计基石",
      "chapterRange": "Ch 1-4",
      "color": "from-amber-500/20 to-orange-500/10"
    },
    {
      "id": "sampling",
      "name": "03 概率抽样与标准化枢纽",
      "chapterRange": "Ch 5-7",
      "color": "from-cyan-500/20 to-blue-500/10"
    },
    {
      "id": "paradigm",
      "name": "04 假设检验万能总纲",
      "chapterRange": "Ch 8",
      "color": "from-emerald-500/20 to-teal-500/10"
    },
    {
      "id": "t_branch",
      "name": "05 t 检验分支族 (均值差主线)",
      "chapterRange": "Ch 9-11",
      "color": "from-sky-500/20 to-indigo-500/10"
    },
    {
      "id": "anova_branch",
      "name": "06 方差分析分支族 (变异比主线)",
      "chapterRange": "Ch 12-13",
      "color": "from-purple-500/20 to-violet-500/10"
    },
    {
      "id": "convergence",
      "name": "07 汇聚统一",
      "chapterRange": "Ch10&12",
      "color": "from-rose-500/20 to-amber-500/10"
    },
    {
      "id": "relation_chi",
      "name": "08 相关、回归与非参数卡方",
      "chapterRange": "Ch 14-15",
      "color": "from-emerald-500/20 to-cyan-500/10"
    }
  ],
  "mermaid": "flowchart LR\n  %% ==================== 第一部分：描述统计基石 ====================\n  subgraph Cluster_Foundation[\"01. 描述统计基石 (Ch 1-4)\"]\n    direction TB\n    SumX[\"原始数据总和与容量<br/>$$\\Sigma X, \\; n$$\"]\n    Mean[\"集中趋势：均值<br/>$$M = \\frac{\\Sigma X}{n}$$\"]\n    Dev[\"离均差<br/>$$(X - M)$$\"]\n    SS[\"离均差平方和 SS<br/>$$SS = \\Sigma(X-M)^2 = \\Sigma X^2 - \\frac{(\\Sigma X)^2}{n}$$\"]\n    DF[\"自由度约束<br/>$$df = n - 1$$\"]\n    Var[\"样本方差与标准差<br/>$$s^2 = \\frac{SS}{n-1}, \\; s = \\sqrt{s^2}$$\"]\n    Central[\"集中趋势三指标<br/>$$M = \\frac{\\Sigma X}{n}, \\; Mdn = X_{(n+1)/2}, \\; Mo = X_{f_{max}}$$\"]\n    Skew[\"正偏态与负偏态<br/>$$正偏态: Mo \\lt Mdn \\lt M; \\; 负偏态: M \\lt Mdn \\lt Mo$$\"]\n    \n    SumX --> Mean\n    SumX --> SS\n    Mean --> Dev\n    Dev --> SS\n    SS --> DF\n    SS --> Var\n    DF --> Var\n    SumX --> Central\n    Mean --> Central\n    Central --> Skew\n  end\n\n  %% ==================== 第二部分：概率抽样与标准误枢纽 ====================\n  subgraph Cluster_Sampling[\"02. 概率抽样与标准误枢纽 (Ch 5-7)\"]\n    direction TB\n    ZScore[\"个体 z 分数 (标准化位置)<br/>$$z = \\frac{X - \\mu}{\\sigma}$$\"]\n    NormalDist[\"正态分布与单位正态表<br/>$$P(\\mu \\pm 1.96\\sigma) = 0.95$$\"]\n    CLT[\"中心极限定理 (CLT)<br/>$$E(M) = \\mu, \\; n \\ge 30$$\"]\n    SE[\"真实均值标准误<br/>$$\\sigma_M = \\frac{\\sigma}{\\sqrt{n}}$$\"]\n    ZSample[\"样本均值 z 检验<br/>$$z = \\frac{M - \\mu}{\\sigma_M}$$\"]\n    \n    Mean --> ZScore\n    Var --> ZScore\n    ZScore --> NormalDist\n    Mean --> CLT\n    CLT --> SE\n    SE --> ZSample\n  end\n\n  %% ==================== 第三部分：假设检验万能范式 ====================\n  subgraph Cluster_Paradigm[\"03. 假设检验万能范式 (Ch 8)\"]\n    direction TB\n    MetaRule[\"推论统计核心比值范式<br/>$$\\text{检验统计量} = \\frac{\\text{获得差异(信号)}}{\\text{偶然误差(噪声)}} = \\frac{\\text{数据} - \\text{假设}}{\\text{标准误}}$$\"]\n    CohenD[\"效应大小 Cohen's d<br/>$$d = \\frac{M - \\mu}{\\sigma}$$\"]\n    Bifurcation{\"核心分水岭：总体 \\sigma 是否已知？\"}\n    \n    NormalDist --> MetaRule\n    ZSample --> MetaRule\n    MetaRule --> CohenD\n    ZSample --> Bifurcation\n  end\n\n  %% ==================== 第四部分：推断统计两大核心分支路径 ====================\n  \n  %% 分支 A: t 检验进阶族\n  subgraph Cluster_T_Branch[\"04. 【分支路径 A】t 检验进阶族 (Ch 9-11: 比较均值差异)\"]\n    direction TB\n    SE_Est[\"估计标准误<br/>$$S_M = \\frac{s}{\\sqrt{n}} = \\sqrt{\\frac{s^2}{n}}$$\"]\n    T_Single[\"单样本 t 检验<br/>$$t = \\frac{M - \\mu}{S_M}, \\; df = n-1$$\"]\n    T_R2[\"t 检验效应量 r²<br/>$$r^2 = \\frac{t^2}{t^2 + df}$$\"]\n    CI[\"总体均值置信区间 CI<br/>$$\\mu = M \\pm t_{crit} \\cdot S_M$$\"]\n    \n    PooledVar[\"合并方差 (方差齐性)<br/>$$s_p^2 = \\frac{SS_1 + SS_2}{df_1 + df_2}$$\"]\n    SE_Indep[\"独立均值差标准误<br/>$$S_{(M_1-M_2)} = \\sqrt{\\frac{s_p^2}{n_1} + \\frac{s_p^2}{n_2}}$$\"]\n    T_Indep[\"两个独立样本 t 检验<br/>$$t = \\frac{(M_1-M_2) - 0}{S_{(M_1-M_2)}}, \\; df = n_1+n_2-2$$\"]\n    \n    Diff_D[\"配对差异值<br/>$$D = X_2 - X_1$$\"]\n    SE_Related[\"差异均值标准误<br/>$$S_{M_D} = \\sqrt{\\frac{s_D^2}{n}}$$\"]\n    T_Related[\"两个相关样本 t 检验<br/>$$t = \\frac{M_D - 0}{S_{M_D}}, \\; df = n-1$$\"]\n    \n    SE_Est --> T_Single\n    T_Single --> T_R2\n    T_Single --> CI\n    PooledVar --> SE_Indep\n    SE_Indep --> T_Indep\n    T_Single -.扩展为两组.-> T_Indep\n    Diff_D --> SE_Related\n    SE_Related --> T_Related\n  end\n\n  %% 分支 B: 方差分析 ANOVA 进阶族\n  subgraph Cluster_ANOVA_Branch[\"05. 【分支路径 B】方差分析 ANOVA 进阶族 (Ch 12-13: 一次比较多组均值)\"]\n    direction TB\n    ANOVA_Why[\"多组比较与 α 膨胀<br/>$$\\alpha_{实} = 1 - (1-\\alpha)^c \\gt 0.05$$\"]\n    SS_Partition[\"总平方和分解<br/>$$SS_{总} = SS_{处理间} + SS_{处理内}$$\"]\n    DF_Partition[\"自由度分解<br/>$$df_{总} = (k-1) + (N-k)$$\"]\n    MS[\"均方 (Mean Squares)<br/>$$MS_{间} = \\frac{SS_{间}}{k-1}, \\; MS_{内} = \\frac{SS_{内}}{N-k}$$\"]\n    F_Ratio[\"单因素 ANOVA F 比值<br/>$$F = \\frac{MS_{处理间}}{MS_{处理内}} = \\frac{\\text{效应}+\\text{误差}}{\\text{误差}}$$\"]\n    Eta2[\"ANOVA 效应量 η²<br/>$$\\eta^2 = \\frac{SS_{处理间}}{SS_{总}}$$\"]\n    TukeyHSD[\"事后检验 (Tukey HSD)<br/>$$HSD = q\\sqrt{\\frac{MS_{处理内}}{n}}$$\"]\n    \n    ANOVA_Rep[\"重复测量 ANOVA (二阶段)<br/>$$F = \\frac{MS_{处理间}}{MS_{误差}}, \\; SS_{误差}=SS_{内}-SS_{被试间}$$\"]\n    ANOVA_TwoWay[\"双因素 ANOVA (交互作用)<br/>$$SS_{间} = SS_A + SS_B + SS_{A \\times B}$$\"]\n    \n    ANOVA_Why --> SS_Partition\n    ANOVA_Why --> DF_Partition\n    SS_Partition --> MS\n    DF_Partition --> MS\n    MS --> F_Ratio\n    F_Ratio --> Eta2\n    F_Ratio --> TukeyHSD\n    MS --> ANOVA_Rep\n    ANOVA_Rep --> ANOVA_TwoWay\n  end\n\n  %% ==================== 第五部分：终极贯通与外延支线 ====================\n  subgraph Cluster_Convergence[\"06. 终极大统一与外延支线 (Ch 14-15)\"]\n    direction TB\n    GrandEquiv[\"终极大统一定理<br/>$$F = t^2 \\quad (当组数\\; k=2\\; 时)$$<br/>$$MS_{处理内} \\equiv s_p^2$$\"]\n    SP[\"离均差积和 SP<br/>$$SP = \\Sigma(X-M_x)(Y-M_y)$$\"]\n    PearsonR[\"皮尔逊相关系数 r<br/>$$r = \\frac{SP}{\\sqrt{SS_x \\cdot SS_y}}, \\; t = \\frac{r}{\\sqrt{(1-r^2)/(n-2)}}$$\"]\n    Regression[\"线性回归与估计标准误<br/>$$\\hat{Y} = bX + a, \\; F = \\frac{MS_{回归}}{MS_{残差}} = t^2$$\"]\n    ChiSquare[\"非参数检验：卡方 χ²<br/>$$\\chi^2 = \\Sigma\\frac{(f_o - f_e)^2}{f_e}, \\; df = (R-1)(C-1)$$\"]\n    \n    SP --> PearsonR\n    PearsonR --> Regression\n  end\n\n  %% ==================== 跨子图的关键主干连接线 ====================\n  Bifurcation -- \"σ 未知：使用 s 代替 σ\" --> SE_Est\n  SS -.两组 SS 累加.-> PooledVar\n  DF -.自由度相加.-> PooledVar\n  SumX -.个体前后测相减.-> Diff_D\n\n  Bifurcation -- \"组数 k ≥ 3：避免两两 t 膨胀\" --> ANOVA_Why\n  SS -.总变异分解.-> SS_Partition\n  DF -.总自由度分解.-> DF_Partition\n  T_Related -.消去被试个体差异.-> ANOVA_Rep\n\n  T_Indep ==>|\"k = 2 时的等价证明\"| GrandEquiv\n  F_Ratio ==>|\"k = 2 时的等价证明\"| GrandEquiv\n  GrandEquiv --> PearsonR\n  SS --> SP\n  MetaRule -.非参数频数信噪比.-> ChiSquare\n\n  %% 样式定义\n  classDef foundation fill:#f0f9ff,stroke:#0284c7,stroke-width:2px;\n  classDef sampling fill:#f0fdfa,stroke:#0d9488,stroke-width:2px;\n  classDef paradigm fill:#fffbeb,stroke:#d97706,stroke-width:2px;\n  classDef tbranch fill:#eff6ff,stroke:#2563eb,stroke-width:2px;\n  classDef anovabranch fill:#f5f3ff,stroke:#7c3aed,stroke-width:2px;\n  classDef convergence fill:#ecfdf5,stroke:#059669,stroke-width:3px;\n  classDef relation fill:#fdf2f8,stroke:#db2777,stroke-width:2px;\n\n  class SumX,Mean,Dev,SS,DF,Var,Central,Skew foundation;\n  class ZScore,NormalDist,CLT,SE,ZSample sampling;\n  class MetaRule,CohenD,Bifurcation paradigm;\n  class SE_Est,T_Single,T_R2,CI,PooledVar,SE_Indep,T_Indep,Diff_D,SE_Related,T_Related tbranch;\n  class ANOVA_Why,SS_Partition,DF_Partition,MS,F_Ratio,Eta2,TukeyHSD,ANOVA_Rep,ANOVA_TwoWay anovabranch;\n  class GrandEquiv convergence;\n  class SP,PearsonR,Regression,ChiSquare relation;\n"
};
