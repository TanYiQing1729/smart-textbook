#!/usr/bin/env python3
"""
一键打包脚本：将 content/ 与 src/ 打包为可离线双击打开的单文件 HTML (dist/index.html)。
用法：
    python scripts/build.py
    python scripts/build.py --out dist/smart-textbook.html
"""

from __future__ import annotations

import argparse
import base64
import json
import pathlib
import re
import sys

import yaml

from md_renderer import render_markdown_file
from validate import validate

ROOT = pathlib.Path(__file__).resolve().parent.parent

STYLE_ORDER = [
    "src/styles/base.css",
    "src/styles/book-paper.css",
    "src/styles/course-fig.css",
    "src/styles/lecture.css",
]

JS_BEFORE_NOTES = [
    "src/figures/lab.js",
    "src/exercises/exam-bank.js",
]

JS_AFTER_NOTES = [
    "src/figures/course-fig.js",
    "src/app/core.js",
    "src/app/learn.js",
    "src/tutor/search.js",
    "src/tutor/local-model.js",
    "src/app/book.js",
    "src/tutor/photo-desk.js",
]

JS_AFTER_WORKSHEETS = [
    "src/tutor/photo-grader.js",
    "src/exercises/drills.js",
    "src/app/exam.js",
    "src/app/profile.js",
    "src/app/main.js",
]

KATEX_CDN_HEAD = """<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.21/dist/katex.min.css" crossorigin="anonymous">
<script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.21/dist/katex.min.js" crossorigin="anonymous"></script>"""


def inline_katex_assets(root: pathlib.Path) -> tuple[str, bool]:
    """若 vendor/katex/ 存在，则内联 CSS（含 woff2 base64 字体）与 JS，实现完全离线渲染。"""
    katex_dir = root / "vendor/katex"
    css_path = katex_dir / "katex.min.css"
    js_path = katex_dir / "katex.min.js"
    if not (css_path.exists() and js_path.exists()):
        return KATEX_CDN_HEAD, False

    css = css_path.read_text(encoding="utf-8")

    # 只保留 woff2 字体（现代浏览器通用，体积最小）并内联为 data URI
    def inline_font_face(match: re.Match) -> str:
        block = match.group(0)
        woff2 = re.search(r"url\((fonts/[^)]+\.woff2)\)", block)
        if not woff2:
            return block
        font_file = katex_dir / woff2.group(1)
        if not font_file.exists():
            return block
        b64 = base64.b64encode(font_file.read_bytes()).decode("ascii")
        return re.sub(
            r"src:[^;}]+;?",
            f'src:url("data:font/woff2;base64,{b64}") format("woff2");',
            block,
        )

    css = re.sub(r"@font-face\{[^}]+\}", inline_font_face, css)
    js = js_path.read_text(encoding="utf-8").replace("</script>", r"<\/script>")
    return f"<style>\n{css}\n</style>\n<script>\n{js}\n</script>", True


def safe_json(obj) -> str:
    """生成可直接嵌入 <script> 的安全 JSON。"""
    return json.dumps(obj, ensure_ascii=False, indent=2).replace("</", r"<\/")


def build(root: pathlib.Path = ROOT, out_path: pathlib.Path | None = None, skip_validate: bool = False) -> pathlib.Path:
    if not skip_validate:
        ok, errors, warnings = validate(root)
        for w in warnings:
            print(f"[WARN]  {w}")
        if not ok:
            for e in errors:
                print(f"[ERROR] {e}")
            raise SystemExit("校验未通过，已中止构建。")

    toc = yaml.safe_load((root / "content/toc.yaml").read_text(encoding="utf-8"))
    chapter_num = int(toc.get("chapterNumber", 1))
    slug_to_id = {str(s["slug"]): str(s["id"]) for s in toc["sections"]}

    # 1. 编译讲义 Markdown -> chapter 数组（整章共享定义/引理/定理计数器）
    chapters = []
    env_counters: dict[str, int] = {}
    for sec in toc["sections"]:
        md_text = (root / "content" / sec["file"]).read_text(encoding="utf-8")
        rendered = render_markdown_file(md_text, chapter_num=chapter_num, counters=env_counters)
        chapters.append(
            {
                "id": str(sec["id"]),
                "slug": str(sec["slug"]),
                "title": str(sec["title"]),
                "html": rendered.html,
            }
        )

    # 2. 编译导读 YAML -> courseNotes 对象（以当前节号为 key）
    raw_notes = yaml.safe_load((root / "content/notes/ch01.yaml").read_text(encoding="utf-8"))
    course_notes = {}
    for slug, note in raw_notes.items():
        sec_id = slug_to_id[slug]
        clean_note = {k: v for k, v in note.items() if k != "sectionId"}
        course_notes[sec_id] = clean_note

    # 3. 编译拍照样例 YAML -> worksheets 数组
    worksheets = yaml.safe_load((root / "content/exercises/worksheets.yaml").read_text(encoding="utf-8"))

    # 4. 合并 CSS
    css_bundle = "\n\n".join(
        (root / p).read_text(encoding="utf-8").strip() for p in STYLE_ORDER
    )

    # 5. 合并 JS
    def read_js(paths: list[str]) -> str:
        return "\n;\n".join((root / p).read_text(encoding="utf-8").strip() for p in paths)

    default_sec = str(toc.get("defaultSection", "1.1"))
    book_version = str(toc.get("version", "智慧教材 3.0"))
    js_parts = [
        "'use strict';",
        f"// 自动构建自 content/toc.yaml 与 content/ch01/*.md\nconst chapter = {safe_json(chapters)};",
        f"const DEFAULT_SECTION = {safe_json(default_sec)};",
        f"const BOOK_VERSION = {safe_json(book_version)};",
        read_js(JS_BEFORE_NOTES),
        f"const courseNotes = {safe_json(course_notes)};",
        read_js(JS_AFTER_NOTES),
        f"const worksheets = {safe_json(worksheets)};",
        read_js(JS_AFTER_WORKSHEETS),
    ]
    js_bundle = "\n;\n".join(js_parts).replace("</script>", r"<\/script>")

    # 6. 注入模板
    katex_head, is_offline = inline_katex_assets(root)
    template = (root / "src/template.html").read_text(encoding="utf-8")
    title = f"{toc.get('bookTitle', '微分方程数值解法')} · {book_version}"

    final_html = (
        template.replace("{{TITLE}}", title)
        .replace("{{KATEX_HEAD}}", katex_head)
        .replace("{{STYLES}}", css_bundle)
        .replace("{{SCRIPT}}", js_bundle)
    )

    dest = out_path or (root / "dist/index.html")
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(final_html, encoding="utf-8", newline="\n")

    size_kb = dest.stat().st_size / 1024
    mode_str = "完全离线 KaTeX（已内联字体与脚本）" if is_offline else "在线 KaTeX CDN（未检测到 vendor/katex）"
    print(f"[BUILT] {dest} ({size_kb:.1f} KB) · {mode_str}")
    return dest


def main():
    parser = argparse.ArgumentParser(description="构建智慧教材单文件 HTML")
    parser.add_argument("--out", type=pathlib.Path, default=None, help="输出 HTML 路径")
    parser.add_argument("--skip-validate", action="store_true", help="跳过构建前校验")
    args = parser.parse_args()
    build(ROOT, out_path=args.out, skip_validate=args.skip_validate)


if __name__ == "__main__":
    main()
