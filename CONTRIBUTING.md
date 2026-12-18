# 协作规范（CONTRIBUTING）

为了减少合并冲突、保持讲义严谨统一，请所有成员遵循以下简明约定。

---

## 1. 角色分工与文件边界

- **内容 / 数学组**：主要修改 `content/` 下的 `.md` 和 `.yaml` 文件；
- **前端 / 交互组**：主要修改 `src/` 下的 `.css` 和 `.js` 文件；
- **禁止直接提交 `dist/`**：构建产物已在 `.gitignore` 中忽略，由本地构建或 GitHub Actions 自动生成。

---

## 2. 讲义编写语法（Markdown + LaTeX）

讲义原文位于 `content/ch01/*.md`，直接书写标准 Markdown 与 LaTeX：

- **行内公式**：`$u'(t) = f(t, u(t))$`
- **块级公式**：
  ```markdown
  $$
  U_{n+1} = U_n + h f(t_n, U_n).
  $$
  ```
- **关键高亮公式**：用 `::: key` 包裹：
  ```markdown
  ::: key
  $$
  \max_{t_n \le T} |u(t_n) - U_n| \le C_T (|e_0| + h^p).
  $$
  :::
  ```
- **规范数学环境（自动按章编号）**：支持 `definition`、`lemma`、`theorem`、`corollary`、`proposition`、`example`、`proof`、`remark`：
  ```markdown
  ::: definition 局部截断误差
  设单步法为 $U_{n+1} = U_n + h\varphi(t_n, U_n, h)$，定义未除以步长的局部误差为
  $$
  R_n = u(t_{n+1}) - u(t_n) - h\varphi(t_n, u(t_n), h).
  $$
  :::

  ::: remark 记号约定
  另一些教材将局部误差定义为 $\tau_n = R_n / h$，比较阶数前请确认定义。
  :::
  ```
- **子节锚点**：需要被助教或题库精确引用时，在标题或列表项末尾保留显式锚点，例如：
  ```markdown
  ### Taylor 展开：用切线代替曲线 {#sec-1.2.1}
  ```

---

## 3. 统一数学记号表

全章及题库保持以下记号一致：

| 符号 | 含义 |
| :--- | :--- |
| $u(t)$ / $u(t_n)$ | 初值问题的连续精确解及其在网格点 $t_n$ 处的值 |
| $U_n$ | 数值格式在 $t_n$ 处算出的离散近似值 |
| $h, N$ | 均匀步长 $h = (T - t_0) / N$ 与总步数 $N$ |
| $R_n$ | **未除以 $h$** 的单步局部截断误差（对显式单步法亦即残差） |
| $\tau_n$ | 归一化局部截断误差 $\tau_n = R_n / h$（对照其他教材时使用） |
| $e_n$ | 整体误差 $e_n = u(t_n) - U_n$ |
| $L$ | 右端函数 $f$ 或增量函数 $\varphi$ 关于状态变量的一致 Lipschitz 常数 |

---

## 4. Git 工作流

1. 从最新 `main` 拉取个人工作分支：
   - 改讲义：`content/ch01-theorems`、`content/ch01-euler-code`
   - 改交互/代码：`feat/katex-offline`、`fix/fig-1.6`
2. 提交前在本地跑一遍质检与构建：
   ```bash
   python scripts/validate.py
   python scripts/build.py
   ```
3. 推送分支并提交 Pull Request，等待 CI 通过并由至少一名队友复核后合入 `main`。
4. 合并到 `main` 后，GitHub Actions 会自动更新预览页面并上传单文件 `dist/index.html` 产物。
