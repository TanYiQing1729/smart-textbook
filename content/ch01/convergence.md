---
id: '1.5'
slug: convergence
title: 整体误差与收敛性定理
---

记第 $n$ 个网格节点处的**整体误差**（全局误差）为

$$
e_n=u(t_n)-U_n,\qquad n=0,1,\ldots,N.
$$

将 §1.3 的局部截断误差与 §1.4 的误差传播机制结合起来，即可建立一般单步法的定量收敛性理论。为此，先给出分析离散递推不等式的基本工具——离散 Gronwall 引理。

### 离散 Gronwall 引理与收敛性定理 {#sec-1.5.1}

::: lemma 离散 Gronwall 不等式
设非负实数列 $\{x_n\}_{n=0}^N$ 满足
$$
x_n\le B+Ah\sum_{j=0}^{n-1}x_j,\qquad n=0,1,\ldots,N,
$$
其中 $A\ge 0,\ B\ge 0,\ h>0$（约定 $n=0$ 时空和为 $0$）。则对所有 $0\le n\le N$ 成立
$$
x_n\le B(1+Ah)^n\le B e^{Anh}.
$$
:::

::: proof
对 $n$ 使用数学归纳法证明第一重不等式。当 $n=0$ 时，由假设即得 $x_0\le B=B(1+Ah)^0$，结论成立。

假设对所有 $0\le j\le n$ 均有 $x_j\le B(1+Ah)^j$。当 $A=0$ 时，直接有 $x_{n+1}\le B=B(1+0)^{n+1}$。当 $A>0$ 时，代入归纳假设并利用等比数列求和公式：
$$
\begin{aligned}
x_{n+1} &\le B + Ah\sum_{j=0}^{n}x_j \le B + Ah\sum_{j=0}^{n}B(1+Ah)^j \\
        &= B + AhB\,\frac{(1+Ah)^{n+1}-1}{(1+Ah)-1} = B(1+Ah)^{n+1}.
\end{aligned}
$$
由数学归纳法，$x_n\le B(1+Ah)^n$ 对所有 $0\le n\le N$ 成立。再由初等不等式 $1+Ah\le e^{Ah}$ 即得 $x_n\le B e^{Anh}$。
:::

借助上述引理，下面证明一般单步法的收敛性定理。

::: theorem 一般单步法的收敛性定理
考虑固定区间 $[t_0,T]$ 上均匀网格 $h=(T-t_0)/N$ 的单步法 $U_{n+1}=U_n+h\varphi(t_n,U_n,h)$。设存在与步长 $h$ 无关的常数 $h_0>0,\ L_\varphi\ge 0,\ C>0$ 与正整数 $p\ge 1$，使得对所有 $0<h\le h_0$ 满足：
1. **增量函数的一致 Lipschitz 条件**：对计算区域内的任意状态 $v,w$，有
   $$
   |\varphi(t,v,h)-\varphi(t,w,h)|\le L_\varphi|v-w|;
   $$
2. **一致局部截断误差界**：精确解的局部截断误差满足
   $$
   \max_{0\le n<N}|R_n|\le C h^{p+1}.
   $$
则对所有 $0<h\le h_0$，整体误差满足
$$
\max_{0\le n\le N}|u(t_n)-U_n|\le e^{L_\varphi(T-t_0)}\big(|e_0|+C(T-t_0)h^p\big)\le C_T\big(|e_0|+h^p\big),
$$
其中 $C_T=e^{L_\varphi(T-t_0)}\max\{1,C(T-t_0)\}$ 仅依赖于 $T-t_0,L_\varphi,C$，与网格步长 $h$ 无关。特别地，若初值精确（$e_0=0$），则该格式具有 **$p$ 阶整体收敛性**。
:::

::: proof
由局部截断误差的定义，精确解满足带残差的递推关系
$$
u(t_{n+1})=u(t_n)+h\varphi(t_n,u(t_n),h)+R_n.
$$
减去数值格式 $U_{n+1}=U_n+h\varphi(t_n,U_n,h)$，得到**误差方程**：
$$
e_{n+1}=e_n+h\big[\varphi(t_n,u(t_n),h)-\varphi(t_n,U_n,h)\big]+R_n.
$$
两端取绝对值并应用增量函数的 Lipschitz 条件，得
$$
|e_{n+1}|\le |e_n|+h L_\varphi|e_n|+|R_n|.
$$
将此式对指标 $j=0,1,\ldots,n-1$ 累加并消去伸缩项，得
$$
|e_n|\le |e_0|+\sum_{j=0}^{n-1}|R_j|+L_\varphi h\sum_{j=0}^{n-1}|e_j|.
$$
由 $|R_j|\le C h^{p+1}$ 以及 $nh\le T-t_0$，有
$$
\sum_{j=0}^{n-1}|R_j|\le n C h^{p+1}=(nh)C h^p\le C(T-t_0)h^p.
$$
于是对所有 $0\le n\le N$，
$$
|e_n|\le \big(|e_0|+C(T-t_0)h^p\big)+L_\varphi h\sum_{j=0}^{n-1}|e_j|.
$$
在离散 Gronwall 引理中取 $x_n=|e_n|$、$B=|e_0|+C(T-t_0)h^p$、$A=L_\varphi$，即得
$$
|e_n|\le \big(|e_0|+C(T-t_0)h^p\big)e^{L_\varphi nh}\le e^{L_\varphi(T-t_0)}\big(|e_0|+C(T-t_0)h^p\big).
$$
对 $0\le n\le N$ 取最大值即证。
:::

::: key
$$
\max_{0\le n\le N}|u(t_n)-U_n|\le C_T(|e_0|+h^p).
$$
:::

::: corollary 前向 Euler 方法的一阶收敛性
设精确解 $u\in C^2[t_0,T]$，右端函数 $f(t,v)$ 关于第二个变量满足一致 Lipschitz 条件（常数为 $L$），且初值精确（$e_0=0$）。则前向 Euler 方法在固定区间 $[t_0,T]$ 上具有一阶整体收敛性：
$$
\max_{0\le n\le N}|u(t_n)-U_n|\le \frac{M_2}{2}(T-t_0)e^{L(T-t_0)}h=O(h),
$$
其中 $M_2=\max_{t\in[t_0,T]}|u''(t)|$。
:::

::: proof
对前向 Euler 方法，$\varphi(t,v,h)=f(t,v)$ 满足常数 $L_\varphi=L$ 的一致 Lipschitz 条件；由 §1.3 的局部误差估计，$|R_n|\le \frac{M_2}{2}h^2$（即 $p=1,\ C=M_2/2$）。直接套用上述收敛性定理即得结论。
:::

::: remark 几何级数展开与相容性推收敛
若直接从 $|e_{n+1}|\le(1+hL_\varphi)|e_n|+R$（$R=\max_n|R_n|$）递推展开并利用等比数列求和，当 $L_\varphi>0$ 时可得更紧系数：
$$
|e_n|\le e^{L_\varphi(t_n-t_0)}|e_0|+\frac{e^{L_\varphi(t_n-t_0)}-1}{L_\varphi h}R.
$$
固定区间上 $R=O(h^{p+1})$，而因子 $(e^{L_\varphi(T-t_0)}-1)/(L_\varphi h)=O(h^{-1})$，相乘仍得 $O(h^p)$。进一步地，若仅知单步法**相容**（即 $\max_n|R_n|/h\to 0$）且 $\varphi$ 满足一致 Lipschitz 条件、$e_0\to 0$，由同一估计式亦可推出收敛性 $\max_n|e_n|\to 0$。因此，“一阶收敛”并非单纯从 Taylor 展开读出，而是**局部误差估计与误差传播稳定性共同作用**的结果。
:::

### 跨章分析框架对照 {#sec-1.5.2}

本章确立的“先求局部残差 $\to$ 建立误差方程 $\to$ 用与网格无关的稳定性界控制误差 $\Rightarrow$ 导出收敛阶”分析路线贯穿整门课程：

| 问题类型 | 精确解满足的离散关系 | 误差控制核心机制 |
| :--- | :--- | :--- |
| 常微分方程初值问题（本章） | 精确递推式含局部误差 $R_n$ | 增量函数 Lipschitz 条件与离散 Gronwall 引理 |
| 椭圆型方程（3 月 30 日） | $L_h u = f + R_h$ | 误差满足 $L_h e = R_h$，建立与网格无关的逆算子界 |
| 抛物型方程（5 月 9 日） | $A u^{n+1} = B u^n + \tau(F^n + R^n)$ | 以转移矩阵 $C=A^{-1}B$ 的一致幂界控制历史误差与新残差 |

::: remark 关于不同问题的稳定性概念
上表强调的是三类问题共享“相容性 + 稳定性 $\Rightarrow$ 收敛性”的总体证明逻辑；具体到椭圆方程（离散逆算子有界性）与时间演化问题（递推传播稳定性），稳定性的数学定义各有不同，需在对应章节严格区分。
:::
