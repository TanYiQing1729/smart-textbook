---
id: '1.6'
slug: trapezoidal-heun
title: 改进精度：梯形法与改进 Euler 法
---

由 §1.5 的收敛性定理可知，只要保证单步法的增量函数满足一致 Lipschitz 条件，提高整体收敛阶的关键就在于将局部截断误差 $R_n$ 从 $O(h^2)$ 提升至 $O(h^3)$ 或更高。本节沿 §1.2.3 的数值求积视角构造两类经典的二阶格式，并直接应用 §1.3–§1.5 建立的工具严格验证其二阶收敛性。

### 从梯形求积构造二阶格式 {#sec-1.6.1}

回顾精确积分恒等式

$$
u(t_{n+1})-u(t_n)=\int_{t_n}^{t_{n+1}}f(t,u(t))\,dt.
$$

前向 Euler 方法采用左端点矩形求积，其局部误差为 $O(h^2)$。若改用精度更高的梯形求积公式近似右端积分，则得到**隐式梯形法**：

::: definition 隐式梯形法
在均匀网格 $t_n=t_0+nh$ 上，由
$$
U_{n+1}=U_n+\frac{h}{2}\big[f(t_n,U_n)+f(t_{n+1},U_{n+1})\big]
$$
定义的单步法称为**隐式梯形法**（Trapezoidal Rule）。
:::

::: key
$$
U_{n+1}=U_n+\frac{h}{2}\big[f(t_n,U_n)+f(t_{n+1},U_{n+1})\big].
$$
:::

由于右端含有待求的下一步状态 $U_{n+1}$，当 $f$ 关于 $u$ 非线性时，隐式梯形法每推进一步都需要求解一个代数方程。为保留梯形求积的精度优势同时避免求解隐式方程，可采用**预测—校正**策略：先用前向 Euler 方法计算终点预测值 $\widetilde U_{n+1}$，再将其代入梯形公式右端的终点斜率。

::: definition 显式改进 Euler / Heun 方法
在每一步先作显式预测，再以两端斜率平均作一次校正：
$$
\begin{aligned}
\widetilde U_{n+1} &= U_n + h f(t_n,U_n), \\
U_{n+1} &= U_n + \frac{h}{2}\big[f(t_n,U_n)+f(t_{n+1},\widetilde U_{n+1})\big],
\end{aligned}
$$
称为**显式改进 Euler 方法**（亦称 Heun 方法）。其增量函数为
$$
\varphi(t,v,h)=\frac{1}{2}\Big[f(t,v)+f\big(t+h,\,v+hf(t,v)\big)\Big].
$$
:::

::: key
$$
U_{n+1}=U_n+\frac{h}{2}\Big[f(t_n,U_n)+f\big(t_{n+1},\,U_n+hf(t_n,U_n)\big)\Big].
$$
:::

显式改进 Euler 方法仅校正一次，属于显式单步法，每步需计算两次右端函数 $f$ 的值；它与完全求解隐式梯形方程所得的数值解并不相同。

::: remark 进阶注：隐式方程的不动点迭代与稳定性区分
若在隐式梯形法中对同一时间步反复校正，即作不动点迭代
$$
U_{n+1}^{[m+1]}=U_n+\frac{h}{2}\big[f(t_n,U_n)+f(t_{n+1},U_{n+1}^{[m]})\big],\qquad m=0,1,2,\ldots,
$$
则右端作为关于 $U_{n+1}^{[m]}$ 的映射，其 Lipschitz 常数不超过 $hL/2$。在全局 Lipschitz 条件下，只要 $hL/2<1$，压缩映射原理保证该迭代收敛到隐式梯形方程的唯一解（局部 Lipschitz 情形还需保证迭代序列留在不变区域内）。

须严格区分两个问题：**不动点迭代是否收敛**，是单个时间步内求解代数方程的问题；**时间离散格式是否稳定**，是多步连续推进过程中误差能否受控的问题。二者互不等价，在后续讨论刚性方程与绝对稳定性时将再次见到这种区别。
:::

### 二阶局部误差与收敛性验证 {#sec-1.6.2}

下面直接套用 §1.3–§1.5 建立的单步法理论框架，证明显式改进 Euler 方法具有二阶整体收敛性。

::: proposition 显式改进 Euler 方法的二阶收敛性
设精确解 $u\in C^3[t_0,T]$，右端函数 $f(t,v)$ 关于第二个变量满足一致 Lipschitz 条件（常数为 $L\ge 0$），初值精确（$e_0=0$）。则对任意固定上界 $h_0>0$ 与 $0<h\le h_0$，显式改进 Euler 方法满足：
1. 局部截断误差为 $R_n=O(h^3)$；
2. 增量函数 $\varphi(t,v,h)$ 关于状态变量满足一致 Lipschitz 条件，常数为 $L_\varphi=L(1+\frac{h_0 L}{2})$；
3. 在固定区间 $[t_0,T]$ 上具有**二阶整体收敛性**：$\max_{0\le n\le N}|u(t_n)-U_n|=O(h^2)$。
:::

::: proof
**第一步（估计局部截断误差 $R_n$）。** 记 $g(t)=u'(t)=f(t,u(t))$，因 $u\in C^3[t_0,T]$，有 $g\in C^2[t_0,T]$。由梯形求积公式的经典误差公式，存在常数 $C_1$（与 $h,n$ 无关）使得
$$
u(t_{n+1})-u(t_n)-\frac{h}{2}\big[f(t_n,u(t_n))+f(t_{n+1},u(t_{n+1}))\big]=-\frac{h^3}{12}u'''(\eta_n)=O(h^3).
$$
设从精确起点出发的 Euler 预测值为 $\widetilde u_{n+1}=u(t_n)+hf(t_n,u(t_n))$。由 §1.3 对 Euler 方法的分析知
$$
|u(t_{n+1})-\widetilde u_{n+1}|=|R_n^{\mathrm{Euler}}|\le \frac{M_2}{2}h^2=O(h^2).
$$
将上述两式合并，利用 $f$ 的一致 Lipschitz 条件估计显式改进 Euler 的局部截断误差：
$$
\begin{aligned}
|R_n| &= \left|u(t_{n+1})-u(t_n)-\frac{h}{2}\big[f(t_n,u(t_n))+f(t_{n+1},\widetilde u_{n+1})\big]\right| \\
      &\le \left|u(t_{n+1})-u(t_n)-\frac{h}{2}\big[f(t_n,u(t_n))+f(t_{n+1},u(t_{n+1}))\big]\right| \\
      &\quad + \frac{h}{2}\big|f(t_{n+1},u(t_{n+1}))-f(t_{n+1},\widetilde u_{n+1})\big| \\
      &\le \frac{M_3}{12}h^3 + \frac{h}{2}L|u(t_{n+1})-\widetilde u_{n+1}| \le \left(\frac{M_3}{12}+\frac{LM_2}{4}\right)h^3=O(h^3),
\end{aligned}
$$
其中 $M_k=\max_{t\in[t_0,T]}|u^{(k)}(t)|$。可见预测值本身的 $O(h^2)$ 偏差仅通过终点斜率并乘以 $h/2$ 进入校正式，故只产生 $O(h^3)$ 附加误差。

**第二步（验证增量函数的一致 Lipschitz 条件）。** 对任意 $v,w$，记 $\widetilde v=v+hf(t,v)$、$\widetilde w=w+hf(t,w)$。由 $f$ 的 Lipschitz 条件有 $|\widetilde v-\widetilde w|\le (1+hL)|v-w|$，从而
$$
\begin{aligned}
|\varphi(t,v,h)-\varphi(t,w,h)| &\le \frac{1}{2}|f(t,v)-f(t,w)|+\frac{1}{2}|f(t+h,\widetilde v)-f(t+h,\widetilde w)| \\
 &\le \frac{L}{2}|v-w|+\frac{L}{2}(1+hL)|v-w| \\
 &= L\left(1+\frac{hL}{2}\right)|v-w|\le L\left(1+\frac{h_0 L}{2}\right)|v-w|.
\end{aligned}
$$

**第三步（套用收敛性定理）。** 综合第一步（$p=2$）与第二步，直接应用 §1.5 的一般单步法收敛性定理，即得 $\max_{0\le n\le N}|u(t_n)-U_n|\le C_T h^2=O(h^2)$。
:::

::: remark 隐式梯形法的局部误差与方程残差
对隐式梯形法，直接将精确解代入隐式方程所得的**方程残差**为
$$
\widehat R_n = u(t_{n+1})-u(t_n)-\frac{h}{2}\big[f(t_n,u(t_n))+f(t_{n+1},u(t_{n+1}))\big]=O(h^3).
$$
设 $Y$ 是从精确起点 $u(t_n)$ 出发精确求解隐式方程 $Y=u(t_n)+\frac{h}{2}[f(t_n,u(t_n))+f(t_{n+1},Y)]$ 所得的一步值，记实际单步误差为 $R_n=u(t_{n+1})-Y$。两式相减得
$$
\widehat R_n = R_n - \frac{h}{2}\big[f(t_{n+1},u(t_{n+1}))-f(t_{n+1},Y)\big].
$$
当 $hL/2<1$ 时，由 Lipschitz 条件有
$$
\left(1-\frac{hL}{2}\right)|R_n|\le |\widehat R_n|\le \left(1+\frac{hL}{2}\right)|R_n|.
$$
因此对充分小的 $h$，$R_n$ 与 $\widehat R_n$ 同阶，即隐式梯形法的局部截断误差亦为 $O(h^3)$；结合相应的扰动传播估计，其在固定区间上同样具有二阶整体收敛性。
:::
