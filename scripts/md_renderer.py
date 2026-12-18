#!/usr/bin/env python3
"""
纯 Python Markdown + LaTeX + 数学环境容器渲染器。
支持：
- YAML frontmatter
- 块级公式 $$...$$ 与行内公式 $...$（保留 data-tex，交由 KaTeX 渲染）
- 容器语法：::: source / ::: key / ::: definition / ::: lemma / ::: theorem / ::: corollary / ::: proof / ::: remark
- 标题与显式锚点（### 标题 {#sec-1.2.1}）
- 表格（含左右居中对齐）、代码块、有序/无序列表、行内加粗/斜体/代码/链接
"""

from __future__ import annotations

import html
import re
from dataclasses import dataclass, field

import yaml

MATH_ENV_LABELS = {
    "definition": "定义",
    "lemma": "引理",
    "theorem": "定理",
    "corollary": "推论",
    "example": "例",
    "proposition": "命题",
    "proof": "证明",
    "remark": "注",
}


@dataclass
class RenderResult:
    meta: dict
    html: str
    anchors: set[str] = field(default_factory=set)
    tex_snippets: list[tuple[int, str]] = field(default_factory=list)


def split_frontmatter(text: str) -> tuple[dict, str]:
    text = text.replace("\r\n", "\n")
    m = re.match(r"^---\n([\s\S]*?)\n---\n?", text)
    if not m:
        return {}, text
    meta = yaml.safe_load(m.group(1)) or {}
    return meta, text[m.end() :]


class MarkdownRenderer:
    def __init__(self, chapter_num: int = 1, counters: dict[str, int] | None = None):
        self.chapter_num = chapter_num
        self.counters: dict[str, int] = counters if counters is not None else {}
        self.anchors: set[str] = set()
        self.tex_snippets: list[tuple[int, str]] = []

    def _next_num(self, kind: str) -> str:
        self.counters[kind] = self.counters.get(kind, 0) + 1
        return f"{self.chapter_num}.{self.counters[kind]}"

    def render_inline(self, text: str, line_no: int = 0) -> str:
        """处理行内公式、行内代码、加粗、斜体与链接。"""
        placeholders: list[str] = []

        def stash(rendered: str) -> str:
            idx = len(placeholders)
            placeholders.append(rendered)
            return f"\x00PH{idx}\x00"

        # 1. 先保护行内代码 `...`
        def repl_code(m: re.Match) -> str:
            return stash(f"<code>{html.escape(m.group(1))}</code>")

        text = re.sub(r"`([^`]+)`", repl_code, text)

        # 2. 保护行内公式 $...$（不匹配 $$ 和转义 \$）
        def repl_math(m: re.Match) -> str:
            tex = m.group(1).strip()
            self.tex_snippets.append((line_no, tex))
            esc_tex = html.escape(tex, quote=True)
            return stash(
                f'<span class="chapter-inline" data-tex="{esc_tex}">{html.escape(tex)}</span>'
            )

        text = re.sub(r"(?<!\\)\$(?!\$)([^\n$]+?)(?<!\\)\$", repl_math, text)

        # 3. HTML 转义普通文本，并还原转义后的 \$
        text = html.escape(text)
        text = text.replace(r"\$", "$")

        # 4. 链接 [label](url)
        text = re.sub(
            r"\[([^\]]+)\]\((https?://[^)\s]+)\)",
            r'<a href="\2" target="_blank" rel="noopener noreferrer">\1</a>',
            text,
        )
        # 5. 加粗 **...** 与斜体 *...*
        text = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", text)
        text = re.sub(r"(?<!\*)\*([^*]+)\*(?!\*)", r"<em>\1</em>", text)

        # 6. 还原占位符
        for idx, val in enumerate(placeholders):
            text = text.replace(f"\x00PH{idx}\x00", val)
        return text

    def _render_equation(self, tex: str, key: bool = False, line_no: int = 0) -> str:
        tex = tex.strip()
        self.tex_snippets.append((line_no, tex))
        cls = "chapter-equation chapter-key" if key else "chapter-equation"
        esc_tex = html.escape(tex, quote=True)
        return f'<div class="{cls}" data-tex="{esc_tex}">{html.escape(tex)}</div>'

    def render_blocks(self, body: str, base_line: int = 1) -> str:
        lines = body.split("\n")
        n = len(lines)
        i = 0
        out: list[str] = []

        while i < n:
            line = lines[i]
            stripped = line.strip()

            if not stripped:
                i += 1
                continue

            # 1. 容器语法 ::: kind [title]
            m_cont = re.match(r"^:::\s*([a-zA-Z_-]+)(?:\s+(.*))?$", stripped)
            if m_cont:
                kind = m_cont.group(1).lower()
                title = (m_cont.group(2) or "").strip()
                start_line = base_line + i
                i += 1
                inner: list[str] = []
                while i < n and lines[i].strip() != ":::":
                    inner.append(lines[i])
                    i += 1
                if i >= n:
                    raise ValueError(f"第 {start_line} 行容器 '::: {kind}' 缺少结束标记 ':::'")
                i += 1  # skip :::
                inner_text = "\n".join(inner).strip()

                if kind == "source":
                    summary = html.escape(title or "样章说明")
                    inner_html = self.render_blocks(inner_text, start_line + 1)
                    out.append(
                        f'<details class="chapter-source"><summary>{summary}</summary>{inner_html}</details>'
                    )
                elif kind == "key":
                    m_eq = re.fullmatch(r"\$\$\s*([\s\S]*?)\s*\$\$", inner_text)
                    if m_eq:
                        out.append(self._render_equation(m_eq.group(1), key=True, line_no=start_line + 1))
                    else:
                        inner_html = self.render_blocks(inner_text, start_line + 1)
                        out.append(f'<div class="chapter-equation chapter-key">{inner_html}</div>')
                elif kind in MATH_ENV_LABELS:
                    label = MATH_ENV_LABELS[kind]
                    if kind in ("proof", "remark"):
                        heading = f"{label}{('（' + title + '）') if title else ''}。"
                    else:
                        num = self._next_num(kind)
                        heading = f"{label} {num}{('（' + title + '）') if title else ''}"
                    inner_html = self.render_blocks(inner_text, start_line + 1)
                    qed = '<span class="qed">□</span>' if kind == "proof" else ""
                    out.append(
                        f'<div class="math-block kind-{kind}">'
                        f'<div class="math-block-title">{self.render_inline(heading, start_line)}</div>'
                        f"{inner_html}{qed}</div>"
                    )
                else:
                    inner_html = self.render_blocks(inner_text, start_line + 1)
                    out.append(f'<div class="math-block kind-{html.escape(kind)}">{inner_html}</div>')
                continue

            # 2. 块级公式 $$...$$
            if stripped.startswith("$$"):
                start_line = base_line + i
                if stripped != "$$" and stripped.endswith("$$") and len(stripped) > 4:
                    tex = stripped[2:-2]
                    out.append(self._render_equation(tex, line_no=start_line))
                    i += 1
                    continue
                i += 1
                eq_lines: list[str] = []
                if len(stripped) > 2:
                    eq_lines.append(stripped[2:])
                while i < n and not lines[i].strip().endswith("$$"):
                    eq_lines.append(lines[i])
                    i += 1
                if i >= n:
                    raise ValueError(f"第 {start_line} 行块级公式 '$$' 未闭合")
                tail = lines[i].strip()[:-2]
                if tail:
                    eq_lines.append(tail)
                i += 1
                out.append(self._render_equation("\n".join(eq_lines), line_no=start_line))
                continue

            # 3. 代码块 ```lang
            m_code = re.match(r"^```([a-zA-Z0-9_+-]*)\s*$", stripped)
            if m_code:
                lang = m_code.group(1).strip() or "text"
                start_line = base_line + i
                i += 1
                code_lines: list[str] = []
                while i < n and not lines[i].strip().startswith("```"):
                    code_lines.append(lines[i])
                    i += 1
                if i >= n:
                    raise ValueError(f"第 {start_line} 行代码块未闭合")
                i += 1
                code_text = html.escape("\n".join(code_lines)) + "\n"
                label = html.escape(lang.upper())
                out.append(
                    f'<div class="chapter-code"><span>{label}</span>'
                    f'<pre><code class="language-{html.escape(lang.lower())}">{code_text}</code></pre></div>'
                )
                continue

            # 4. 标题 ### Title {#sec-1.2.1}
            m_head = re.match(r"^(#{2,4})\s+(.*)$", stripped)
            if m_head:
                level = len(m_head.group(1))
                raw_title = m_head.group(2).strip()
                anchor_id = ""
                m_anc = re.search(r"\s*\{#([a-zA-Z0-9._-]+)\}\s*$", raw_title)
                if m_anc:
                    anchor_id = m_anc.group(1)
                    raw_title = raw_title[: m_anc.start()].strip()
                    self.anchors.add(anchor_id)
                rendered_title = self.render_inline(raw_title, base_line + i)
                prefix = ""
                if anchor_id.startswith("sec-"):
                    sec_num = anchor_id[4:]
                    self.anchors.add(sec_num)
                    prefix = f'<span class="chapter-anchor">{html.escape(sec_num)}</span>\u3000'
                id_attr = f' id="{html.escape(anchor_id)}"' if anchor_id else ""
                out.append(f"<h{level}{id_attr}>{prefix}{rendered_title}</h{level}>")
                i += 1
                continue

            # 5. Markdown 表格
            if (
                stripped.startswith("|")
                and i + 1 < n
                and re.match(r"^\|[\s:|-]+\|?\s*$", lines[i + 1].strip())
            ):
                header_cells = [c.strip() for c in stripped.strip("|").split("|")]
                align_cells = [c.strip() for c in lines[i + 1].strip().strip("|").split("|")]
                aligns = []
                for a in align_cells:
                    if a.startswith(":") and a.endswith(":"):
                        aligns.append("center")
                    elif a.endswith(":"):
                        aligns.append("right")
                    else:
                        aligns.append("left")
                i += 2
                rows: list[list[str]] = []
                while i < n and lines[i].strip().startswith("|"):
                    rows.append([c.strip() for c in lines[i].strip().strip("|").split("|")])
                    i += 1

                def align_attr(idx: int) -> str:
                    al = aligns[idx] if idx < len(aligns) else "left"
                    return f' align="{al}"' if al != "left" else ""

                ths = "".join(
                    f"<th{align_attr(c)}>{self.render_inline(cell, base_line + i)}</th>"
                    for c, cell in enumerate(header_cells)
                )
                trs = []
                for row in rows:
                    tds = "".join(
                        f"<td{align_attr(c)}>{self.render_inline(cell, base_line + i)}</td>"
                        for c, cell in enumerate(row)
                    )
                    trs.append(f"<tr>{tds}</tr>")
                out.append(
                    f'<div class="chapter-table"><table><thead><tr>{ths}</tr></thead>'
                    f'<tbody>{"".join(trs)}</tbody></table></div>'
                )
                continue

            # 6. 有序列表
            if re.match(r"^\d+\.\s+", stripped):
                items: list[str] = []
                while i < n and re.match(r"^\d+\.\s+", lines[i].strip()):
                    item_txt = re.sub(r"^\d+\.\s+", "", lines[i].strip())
                    li_id = ""
                    m_anc = re.search(r"\s*\{#([a-zA-Z0-9._-]+)\}\s*$", item_txt)
                    if m_anc:
                        li_id = m_anc.group(1)
                        item_txt = item_txt[: m_anc.start()].strip()
                        self.anchors.add(li_id)
                    id_attr = f' id="{html.escape(li_id)}"' if li_id else ""
                    items.append(f"<li{id_attr}>{self.render_inline(item_txt, base_line + i)}</li>")
                    i += 1
                out.append("<ol>\n" + "\n".join(items) + "\n</ol>")
                continue

            # 7. 无序列表
            if re.match(r"^[-*]\s+", stripped):
                items = []
                while i < n and re.match(r"^[-*]\s+", lines[i].strip()):
                    item_txt = re.sub(r"^[-*]\s+", "", lines[i].strip())
                    items.append(f"<li>{self.render_inline(item_txt, base_line + i)}</li>")
                    i += 1
                out.append("<ul>\n" + "\n".join(items) + "\n</ul>")
                continue

            # 8. 普通段落（合并连续的非空普通行）
            para_lines = [stripped]
            start_line = base_line + i
            i += 1
            while i < n:
                nxt = lines[i].strip()
                if (
                    not nxt
                    or nxt.startswith(("$$", "```", ":::", "#", "|"))
                    or re.match(r"^(\d+\.|[-*])\s+", nxt)
                ):
                    break
                para_lines.append(nxt)
                i += 1
            para_text = " ".join(para_lines)
            out.append(f"<p>{self.render_inline(para_text, start_line)}</p>")

        return "\n".join(out)


def render_markdown_file(
    text: str, chapter_num: int = 1, counters: dict[str, int] | None = None
) -> RenderResult:
    meta, body = split_frontmatter(text)
    renderer = MarkdownRenderer(chapter_num=chapter_num, counters=counters)
    rendered_html = renderer.render_blocks(body)
    return RenderResult(
        meta=meta,
        html=rendered_html,
        anchors=renderer.anchors,
        tex_snippets=renderer.tex_snippets,
    )
