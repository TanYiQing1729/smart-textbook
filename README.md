# 微分方程数值解法 · 智慧教材

面向《微分方程数值解法》课程的交互式智慧教材协作仓库，采用**“多文件源码协作 + 一键打包单文件离线 HTML”**架构：
- **内容组**只需用 Markdown + 标准 LaTeX 维护讲义原文与导读；
- **开发组**独立维护样式、交互图解、练习判分与助教逻辑；
- 执行一条 Python 命令即可校验交叉引用并生成可双击离线打开的单文件 `dist/index.html`。

## 目录结构

```text
smart-textbook/
├── content/                  # 【内容/数学组维护】
│   ├── toc.yaml              # 章节目录、语义化 slug 与节号映射
│   ├── ch01/                 # 第一章讲义原文（Markdown + LaTeX）
│   ├── notes/ch01.yaml       # 深入学习 / 快速回顾导读
│   └── exercises/            # 拍照练习演示样例
├── src/                      # 【前端/交互组维护】
│   ├── template.html         # 页面模板
│   ├── styles/               # 全局样式、讲义与定义/定理卡片样式
│   ├── figures/              # 数值实验图（lab.js）与各节动态图解（course-fig.js）
│   ├── exercises/            # 针对性练习与备考题库
│   ├── tutor/                # 讲义检索、本机大模型接口、拍照 OCR 与规则核验
│   └── app/                  # 状态、学习画像与主渲染入口
├── vendor/katex/             # （可选）离线 KaTeX 静态资源；存在时自动内联进单文件 HTML
├── scripts/
│   ├── validate.py           # 自动化质检（YAML、Markdown、LaTeX 语法、跨节引用）
│   ├── build.py              # 一键构建单文件 dist/index.html
│   └── md_renderer.py        # Markdown + LaTeX + :::definition/theorem 渲染器
├── docs/
│   └── v3-revision-plan.md   # v2 → v3 讲义原文与教学路径修改方案
└── .github/workflows/ci.yml  # PR 自动质检构建 + main 自动部署 GitHub Pages
```

## 快速开始

环境要求：仅需 **Python 3.10+** 与 `PyYAML`（无需安装 Node.js）。

```bash
# 1. 安装唯一依赖
pip install -r requirements.txt

# 2. 校验内容与跨节引用
python scripts/validate.py

# 3. 打包生成单文件 HTML
python scripts/build.py
```

构建完成后直接用浏览器打开 `dist/index.html` 即可预览（如 `vendor/katex/` 已就位，产物支持完全离线公式渲染）。

## 协作指南

请先阅读 [CONTRIBUTING.md](CONTRIBUTING.md) 了解：
- 数学记号统一规范；
- 如何在讲义里编写 `::: definition` / `::: lemma` / `::: theorem` / `::: proof` / `::: remark`；
- Git 分支与 Pull Request 提交流程。

v3 版本的内容重构讨论见 [docs/v3-revision-plan.md](docs/v3-revision-plan.md)。
