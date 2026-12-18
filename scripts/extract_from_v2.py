#!/usr/bin/env python3
"""
一次性迁移脚本：将 v2 单文件 HTML 无损拆分为多文件协作工程骨架。
- 提取 CSS 到 src/styles/
- 提取 JS 模块到 src/figures/, src/exercises/, src/tutor/, src/app/
- 提取 courseNotes 与 worksheets 到 content/ (YAML)
- 从 chapter HTML 中提取 data-tex，无损还原为 Markdown + 标准 LaTeX 到 content/ch01/
"""

from __future__ import annotations

import html as html_lib
import json
import pathlib
import re
import sys
from html.parser import HTMLParser

import yaml

DEFAULT_OUT = pathlib.Path(__file__).resolve().parent.parent

SECTION_META = [
    ("1.1", "ivp-grid"),
    ("1.2", "euler-method"),
    ("1.3", "trapezoidal-heun"),
    ("1.4", "truncation-error"),
    ("1.5", "stability"),
    ("1.6", "convergence"),
    ("1.7", "numerical-exp"),
    ("1.8", "higher-order"),
    ("check", "self-check"),
]
ID_TO_SLUG = dict(SECTION_META)


def find_line(lines: list[str], prefix: str, start: int = 0) -> int:
    for i in range(start, len(lines)):
        if lines[i].startswith(prefix):
            return i
    raise RuntimeError(f"Marker not found: {prefix!r}")


def js_object_to_python(js_literal: str):
    """将标准单引号/无引号键的轻量 JS 对象/数组字面量安全转为 Python 数据。"""
    # 只用于解析静态的 courseNotes 和 worksheets 字面量
    # 用简单 tokenizer 替换单引号字符串和未加引号的 key
    out = []
    i = 0
    n = len(js_literal)
    while i < n:
        ch = js_literal[i]
        if ch == "'":
            # 单引号字符串 -> 双引号 JSON 字符串
            j = i + 1
            buf = []
            while j < n:
                c = js_literal[j]
                if c == "\\" and j + 1 < n:
                    nxt = js_literal[j + 1]
                    if nxt == "'":
                        buf.append("'")
                    elif nxt == '"':
                        buf.append('\\"')
                    else:
                        buf.append("\\" + nxt)
                    j += 2
                    continue
                if c == "'":
                    break
                if c == '"':
                    buf.append('\\"')
                elif c == "\n":
                    buf.append("\\n")
                else:
                    buf.append(c)
                j += 1
            out.append('"' + "".join(buf) + '"')
            i = j + 1
        elif ch == '"':
            j = i + 1
            buf = ['"']
            while j < n:
                c = js_literal[j]
                buf.append(c)
                if c == "\\" and j + 1 < n:
                    buf.append(js_literal[j + 1])
                    j += 2
                    continue
                if c == '"':
                    break
                j += 1
            out.append("".join(buf))
            i = j + 1
        else:
            out.append(ch)
            i += 1
    s = "".join(out)
    # 给未加引号的键名补上双引号（只在 { 或 , 后）
    s = re.sub(r'([{,]\s*)([A-Za-z_][A-Za-z0-9_]*)(\s*:)', r'\1"\2"\3', s)
    # 去掉尾逗号
    s = re.sub(r",(\s*[}\]])", r"\1", s)
    return json.loads(s)


class LectureHTMLToMarkdown(HTMLParser):
    """将 v2 chapter[].html（含 data-tex）无损转换为干净的 Markdown + LaTeX。"""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.blocks: list[str] = []
        self.buf: list[str] = []
        self.in_math = 0
        self.in_details = False
        self.details_lines: list[str] = []
        self.details_summary = ""
        self.in_summary = False
        self.in_h3 = False
        self.h3_id = ""
        self.skip_anchor_span = 0
        self.in_table = False
        self.table_rows: list[list[str]] = []
        self.table_aligns: list[str] = []
        self.current_row: list[str] = []
        self.in_cell = False
        self.cell_buf: list[str] = []
        self.in_code_box = False
        self.code_lang = ""
        self.in_code_lang_span = False
        self.in_pre = False
        self.pre_buf: list[str] = []
        self.in_ol = False
        self.in_li = False
        self.li_id = ""
        self.li_index = 0
        self.in_strong = False

    def _emit_text(self, txt: str):
        if self.in_math:
            return
        if self.in_pre:
            self.pre_buf.append(txt)
            return
        if self.in_code_lang_span:
            self.code_lang += txt
            return
        if self.in_summary:
            self.details_summary += txt
            return
        if self.skip_anchor_span:
            return
        if self.in_cell:
            self.cell_buf.append(txt)
            return
        self.buf.append(txt)

    def handle_starttag(self, tag: str, attrs_list: list[tuple[str, str | None]]):
        attrs = dict(attrs_list)
        cls = (attrs.get("class") or "").split()

        if tag == "math":
            self.in_math += 1
            return
        if self.in_math:
            return

        if tag == "details" and "chapter-source" in cls:
            self.in_details = True
            self.details_lines = []
            self.details_summary = ""
            return
        if tag == "summary" and self.in_details:
            self.in_summary = True
            return

        if tag == "div" and "chapter-equation" in cls:
            tex = (attrs.get("data-tex") or "").strip()
            is_key = "chapter-key" in cls
            # 去掉外层 \boxed{...}，改为 ::: key 容器包裹，渲染更统一美观
            m = re.fullmatch(r"\\boxed\{([\s\S]*)\}", tex)
            if m:
                tex = m.group(1).strip()
            if is_key:
                self.blocks.append(f"::: key\n$$\n{tex}\n$$\n:::")
            else:
                self.blocks.append(f"$$\n{tex}\n$$")
            return

        if tag == "span" and "chapter-inline" in cls:
            tex = (attrs.get("data-tex") or "").strip()
            self._emit_text(f"${tex}$")
            return

        if tag == "span" and "chapter-anchor" in cls:
            self.skip_anchor_span += 1
            return

        if tag == "h3":
            self.in_h3 = True
            self.h3_id = attrs.get("id") or ""
            self.buf = []
            return

        if tag == "p":
            self.buf = []
            return

        if tag == "strong":
            self.in_strong = True
            self._emit_text("**")
            return

        if tag == "div" and "chapter-table" in cls:
            self.in_table = True
            self.table_rows = []
            self.table_aligns = []
            return
        if self.in_table:
            if tag == "tr":
                self.current_row = []
            elif tag in ("th", "td"):
                self.in_cell = True
                self.cell_buf = []
                if tag == "th":
                    self.table_aligns.append(attrs.get("align") or "left")
            return

        if tag == "div" and "chapter-code" in cls:
            self.in_code_box = True
            self.code_lang = ""
            return
        if self.in_code_box and tag == "span":
            self.in_code_lang_span = True
            return
        if self.in_code_box and tag == "pre":
            self.in_pre = True
            self.pre_buf = []
            return

        if tag == "ol":
            self.in_ol = True
            self.li_index = 0
            return
        if tag == "li" and self.in_ol:
            self.in_li = True
            self.li_index += 1
            self.li_id = attrs.get("id") or ""
            self.buf = []
            return

    def handle_endtag(self, tag: str):
        if tag == "math":
            self.in_math = max(0, self.in_math - 1)
            return
        if self.in_math:
            return

        if tag == "summary" and self.in_summary:
            self.in_summary = False
            return
        if tag == "details" and self.in_details:
            self.in_details = False
            title = self.details_summary.strip() or "样章说明"
            body = "\n\n".join(x for x in self.details_lines if x)
            self.blocks.append(f"::: source {title}\n{body}\n:::")
            return

        if tag == "span" and self.skip_anchor_span:
            self.skip_anchor_span -= 1
            return

        if tag == "strong" and self.in_strong:
            self.in_strong = False
            self._emit_text("**")
            if self.in_details:
                line = "".join(self.buf).strip()
                if line:
                    self.details_lines.append(line)
                self.buf = []
            return

        if tag == "h3" and self.in_h3:
            self.in_h3 = False
            text = "".join(self.buf).strip().lstrip("\u3000 ")
            # 保留显式锚点（如 {#sec-1.2.1}），方便交叉引用校验
            suffix = f" {{#{self.h3_id}}}" if self.h3_id else ""
            self.blocks.append(f"### {text}{suffix}")
            self.buf = []
            return

        if tag == "p":
            text = "".join(self.buf).strip()
            self.buf = []
            if text:
                if self.in_details:
                    self.details_lines.append(text)
                else:
                    self.blocks.append(text)
            return

        if self.in_table:
            if tag in ("th", "td"):
                self.in_cell = False
                self.current_row.append("".join(self.cell_buf).strip())
                self.cell_buf = []
            elif tag == "tr":
                if self.current_row:
                    self.table_rows.append(self.current_row)
                self.current_row = []
            elif tag == "div":
                self.in_table = False
                if self.table_rows:
                    header = self.table_rows[0]
                    sep = [
                        "---:" if a == "right" else ":---:" if a == "center" else "---"
                        for a in (self.table_aligns or ["left"] * len(header))
                    ]
                    lines = [
                        "| " + " | ".join(header) + " |",
                        "| " + " | ".join(sep) + " |",
                    ]
                    for row in self.table_rows[1:]:
                        lines.append("| " + " | ".join(row) + " |")
                    self.blocks.append("\n".join(lines))
            return

        if self.in_code_box:
            if tag == "span" and self.in_code_lang_span:
                self.in_code_lang_span = False
            elif tag == "pre" and self.in_pre:
                self.in_pre = False
                lang = self.code_lang.strip().lower() or "text"
                code = "".join(self.pre_buf).rstrip("\n")
                self.blocks.append(f"```{lang}\n{code}\n```")
                self.pre_buf = []
            elif tag == "div":
                self.in_code_box = False
            return

        if tag == "li" and self.in_li:
            self.in_li = False
            text = "".join(self.buf).strip()
            self.buf = []
            suffix = f" {{#{self.li_id}}}" if self.li_id else ""
            self.blocks.append(f"{self.li_index}. {text}{suffix}")
            return
        if tag == "ol" and self.in_ol:
            self.in_ol = False
            return

    def handle_data(self, data: str):
        self._emit_text(data)


def convert_lecture_html_to_md(raw_html: str) -> str:
    parser = LectureHTMLToMarkdown()
    parser.feed(raw_html)
    # 合并连续的有序列表项为紧凑列表，其余块用空行分隔
    out: list[str] = []
    for block in parser.blocks:
        if (
            out
            and re.match(r"^\d+\.\s", block)
            and re.match(r"^\d+\.\s", out[-1].splitlines()[-1])
        ):
            out[-1] = out[-1] + "\n" + block
        else:
            out.append(block)
    return "\n\n".join(out).strip() + "\n"


def write_text(path: pathlib.Path, content: str):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8", newline="\n")


def main():
    if len(sys.argv) < 2:
        raise SystemExit("用法: python scripts/extract_from_v2.py <v2_html_path> [output_dir]")
    src = pathlib.Path(sys.argv[1])
    out = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else DEFAULT_OUT

    text = src.read_text(encoding="utf-8")
    lines = text.splitlines()

    # 1. 提取 CSS
    style_start = find_line(lines, "<style>")
    style_end = find_line(lines, "</style>", style_start)
    style_lines = lines[style_start:style_end]
    style_lines[0] = style_lines[0].removeprefix("<style>")

    # 按空行边界分为 base.css / book-paper.css / course-fig.css
    idx_book = next(i for i, l in enumerate(style_lines) if l.startswith("#primary,aside"))
    idx_cf2 = next(i for i, l in enumerate(style_lines) if l.startswith(".cf2{"))

    write_text(out / "src/styles/base.css", "\n".join(style_lines[:idx_book]).strip() + "\n")
    write_text(
        out / "src/styles/book-paper.css",
        "\n".join(style_lines[idx_book:idx_cf2]).strip() + "\n",
    )
    write_text(
        out / "src/styles/course-fig.css",
        "\n".join(style_lines[idx_cf2:]).strip() + "\n",
    )

    # 2. 提取 chapter JSON 与 chapterCSS
    ch_start = find_line(lines, "const chapter = [")
    ch_css_line = find_line(lines, "const chapterCSS = ", ch_start)
    ch_json_str = "\n".join(lines[ch_start:ch_css_line]).strip()
    ch_json_str = ch_json_str.removeprefix("const chapter = ").rstrip(";")
    chapter_data = json.loads(ch_json_str)

    css_literal = lines[ch_css_line].removeprefix("const chapterCSS = ").rstrip(";")
    chapter_css = json.loads(css_literal)

    # 在 lecture.css 中补充定义/引理/定理/证明/注的数学块样式，供 v3 直接使用
    theorem_css = """
/* 规范数学环境卡片（定义 / 引理 / 定理 / 证明 / 注） */
.lecture .math-block{margin:1.25em 0;padding:1em 1.2em;border-radius:12px;border-left:4px solid #087b76;background:#f5faf9}
.lecture .math-block-title{font-weight:700;color:#104f4a;margin-bottom:.45em;font-size:.98em}
.lecture .math-block.kind-definition{border-left-color:#0b7a75;background:#f1faf8}
.lecture .math-block.kind-lemma{border-left-color:#3a6ea5;background:#f4f8fc}
.lecture .math-block.kind-lemma .math-block-title{color:#264b73}
.lecture .math-block.kind-theorem{border-left-color:#076a5f;background:#eaf6f3}
.lecture .math-block.kind-corollary{border-left-color:#2d7d74;background:#f2faf8}
.lecture .math-block.kind-proof{border-left-color:#9bb0b8;background:#f8fafb}
.lecture .math-block.kind-proof .math-block-title{color:#4a606d;font-style:italic}
.lecture .math-block.kind-remark{border-left-color:#d49b4b;background:#fcf8f0}
.lecture .math-block.kind-remark .math-block-title{color:#7c521b}
.lecture .math-block>:last-child{margin-bottom:0}
.lecture .math-block .qed{float:right;color:#5d7480;font-style:normal}
/* KaTeX 公式容器排版微调 */
.lecture .chapter-equation .katex-display{margin:0}
.lecture .chapter-equation .katex{font-size:1.12em}
.lecture .chapter-inline .katex{font-size:1.03em}
"""
    write_text(out / "src/styles/lecture.css", chapter_css.strip() + "\n" + theorem_css.lstrip())

    # 3. 转换 chapter -> content/ch01/*.md + content/toc.yaml
    toc = {
        "bookTitle": "微分方程数值解法",
        "version": "智慧教材 2.0",
        "chapterNumber": 1,
        "chapterTitle": "常微分方程初值问题的数值解法",
        "chapterSubtitle": "从 Euler 方法到单步法的收敛性",
        "defaultSection": "1.6",
        "sections": [],
    }

    for sec in chapter_data:
        sec_id = sec["id"]
        slug = ID_TO_SLUG[sec_id]
        md_rel = f"ch01/{slug}.md"
        md_body = convert_lecture_html_to_md(sec["html"])
        front = f"---\nid: {sec_id}\nslug: {slug}\ntitle: {sec['title']}\n---\n\n"
        write_text(out / "content" / md_rel, front + md_body)
        toc["sections"].append(
            {
                "id": sec_id,
                "slug": slug,
                "title": sec["title"],
                "file": md_rel,
            }
        )

    write_text(
        out / "content/toc.yaml",
        yaml.safe_dump(toc, allow_unicode=True, sort_keys=False, width=100),
    )

    # 4. 拆分各 JS 模块（按原始的 ; 模块边界）
    def slice_block(start_prefix: str, end_prefix: str, search_from: int = 0) -> tuple[str, int]:
        s = find_line(lines, start_prefix, search_from)
        e = find_line(lines, end_prefix, s + 1)
        # 去掉末尾多余的独立 ';' 和空行
        body = lines[s:e]
        while body and body[-1].strip() in ("", ";"):
            body.pop()
        return "\n".join(body).strip() + "\n", e

    lab_js, pos = slice_block("// §1.7  从同一个放大因子", "// 题目中的误差界", ch_css_line)
    exam_bank_js, pos = slice_block("// 题目中的误差界", "// 按样章撰写的补充讲解", pos)
    notes_js, pos = slice_block("const courseNotes = {", "const courseFig=(()=>{", pos)
    course_fig_js, pos = slice_block("const courseFig=(()=>{", "const $=id=>document.getElementById", pos)
    core_js, pos = slice_block("const $=id=>document.getElementById", "const grids=[4,8,16,32,64]", pos)
    learn_js, pos = slice_block("const grids=[4,8,16,32,64]", "const passages=chapter.flatMap", pos)
    search_js, pos = slice_block("const passages=chapter.flatMap", "let modelOption=null", pos)
    model_js, pos = slice_block("let modelOption=null", "Object.assign(icons,{", pos)
    book_js, pos = slice_block("Object.assign(icons,{", "const mediaStore=Object.create", pos)
    photo_js, pos = slice_block("const mediaStore=Object.create", "const worksheets=[", pos)
    photo_grader_js, pos = slice_block("const worksheets=[", "function item(skill,label", pos)
    practice_js, pos = slice_block("function item(skill,label", "function ticket(id=", pos)
    exam_js, pos = slice_block("function ticket(id=", "function showProfile(k='')", pos)
    profile_js, pos = slice_block("function showProfile(k='')", "const brand=`<span class=\"logo\">", pos)
    main_js, _ = slice_block("const brand=`<span class=\"logo\">", "</script>", pos)

    # 把 courseNotes 提取成 YAML（content/notes/ch01.yaml）
    notes_literal = notes_js.strip().removeprefix("const courseNotes = ").rstrip(";")
    notes_obj = js_object_to_python(notes_literal)
    notes_yaml = {}
    for sec_id, note in notes_obj.items():
        slug = ID_TO_SLUG[sec_id]
        notes_yaml[slug] = {"sectionId": sec_id, **note}
    write_text(
        out / "content/notes/ch01.yaml",
        yaml.safe_dump(notes_yaml, allow_unicode=True, sort_keys=False, width=100),
    )

    # 把 worksheets 从 photo_grader_js 中抽出到 content/exercises/worksheets.yaml
    ws_end = photo_grader_js.index("];\n") + 2
    ws_literal = photo_grader_js[:ws_end].strip().removeprefix("const worksheets=").rstrip(";")
    ws_obj = js_object_to_python(ws_literal)
    write_text(
        out / "content/exercises/worksheets.yaml",
        yaml.safe_dump(ws_obj, allow_unicode=True, sort_keys=False, width=100),
    )
    photo_grader_clean = photo_grader_js[ws_end:].lstrip()

    # 去掉 main.js 里动态注入 chapterCSS 的那一行（改为构建期直接放进 <style>），并接入 KaTeX 渲染钩子
    main_js = re.sub(
        r"let cs=document\.createElement\('style'\);cs\.textContent=chapterCSS;document\.head\.appendChild\(cs\);\n?",
        "",
        main_js,
    )

    # 写入拆分后的 src/ JS 文件
    write_text(out / "src/figures/lab.js", lab_js)
    write_text(out / "src/figures/course-fig.js", course_fig_js)
    write_text(out / "src/exercises/exam-bank.js", exam_bank_js)
    write_text(out / "src/exercises/drills.js", practice_js)
    write_text(out / "src/tutor/search.js", search_js)
    write_text(out / "src/tutor/local-model.js", model_js)
    write_text(out / "src/tutor/photo-desk.js", photo_js)
    write_text(out / "src/tutor/photo-grader.js", photo_grader_clean)
    write_text(out / "src/app/core.js", core_js)
    write_text(out / "src/app/learn.js", learn_js)
    write_text(out / "src/app/book.js", book_js)
    write_text(out / "src/app/exam.js", exam_js)
    write_text(out / "src/app/profile.js", profile_js)
    write_text(out / "src/app/main.js", main_js)

    print(f"Extraction complete -> {out}")
    print(f"  Chapters extracted: {len(chapter_data)}")
    print(f"  Notes extracted:    {len(notes_yaml)}")
    print(f"  Worksheets:         {len(ws_obj)}")


if __name__ == "__main__":
    main()
