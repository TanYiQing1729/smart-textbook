#!/usr/bin/env python3
"""
自动化质检脚本：
1. 检查 content/toc.yaml、notes、worksheets 格式与完整性
2. 检查每篇讲义 Markdown 能否正常渲染，检查 LaTeX 花括号与环境配对
3. 收集全部合法节号与子锚点，检查导读及前端源码中的交叉引用是否存在断链
"""

from __future__ import annotations

import pathlib
import re
import sys

import yaml

from md_renderer import render_markdown_file

ROOT = pathlib.Path(__file__).resolve().parent.parent


def check_latex_syntax(tex: str) -> list[str]:
    errs: list[str] = []
    # 检查非转义花括号配对
    depth = 0
    i = 0
    while i < len(tex):
        ch = tex[i]
        if ch == "\\" and i + 1 < len(tex):
            i += 2
            continue
        if ch == "{":
            depth += 1
        elif ch == "}":
            depth -= 1
            if depth < 0:
                errs.append("多余的右花括号 '}'")
                break
        i += 1
    if depth > 0:
        errs.append(f"存在 {depth} 个未闭合的左花括号 '{{'")

    # 检查 \begin{...} / \end{...} 配对
    begins = re.findall(r"\\begin\{([^}]+)\}", tex)
    ends = re.findall(r"\\end\{([^}]+)\}", tex)
    if begins != ends:
        errs.append(f"环境不匹配: begin={begins}, end={ends}")
    return errs


def validate(root: pathlib.Path = ROOT) -> tuple[bool, list[str], list[str]]:
    errors: list[str] = []
    warnings: list[str] = []

    toc_path = root / "content/toc.yaml"
    if not toc_path.exists():
        return False, ["缺少 content/toc.yaml"], warnings

    toc = yaml.safe_load(toc_path.read_text(encoding="utf-8"))
    sections = toc.get("sections") or []
    if not sections:
        errors.append("content/toc.yaml 中 sections 为空")

    valid_refs: set[str] = set()
    seen_ids: set[str] = set()
    seen_slugs: set[str] = set()
    chapter_num = int(toc.get("chapterNumber", 1))

    for sec in sections:
        sec_id = str(sec.get("id", "")).strip()
        slug = str(sec.get("slug", "")).strip()
        rel_file = sec.get("file", "")
        if not sec_id or not slug or not rel_file:
            errors.append(f"toc.yaml 存在不完整的章节项: {sec}")
            continue
        if sec_id in seen_ids:
            errors.append(f"toc.yaml 中节号重复: {sec_id}")
        if slug in seen_slugs:
            errors.append(f"toc.yaml 中 slug 重复: {slug}")
        seen_ids.add(sec_id)
        seen_slugs.add(slug)
        valid_refs.add(sec_id)

        md_path = root / "content" / rel_file
        if not md_path.exists():
            errors.append(f"缺少讲义文件: content/{rel_file}")
            continue

        try:
            res = render_markdown_file(md_path.read_text(encoding="utf-8"), chapter_num=chapter_num)
        except Exception as exc:
            errors.append(f"渲染失败 content/{rel_file}: {exc}")
            continue

        valid_refs.update(res.anchors)
        if str(res.meta.get("id", "")) != sec_id:
            warnings.append(
                f"content/{rel_file} frontmatter id ({res.meta.get('id')}) 与 toc.yaml ({sec_id}) 不一致"
            )
        if str(res.meta.get("slug", "")) != slug:
            warnings.append(
                f"content/{rel_file} frontmatter slug ({res.meta.get('slug')}) 与 toc.yaml ({slug}) 不一致"
            )

        for line_no, tex in res.tex_snippets:
            for err in check_latex_syntax(tex):
                errors.append(f"LaTeX 语法错误 content/{rel_file} (约第 {line_no} 行): {err} -> {tex[:60]}")

    # 检查导读 YAML
    notes_path = root / "content/notes/ch01.yaml"
    if not notes_path.exists():
        errors.append("缺少 content/notes/ch01.yaml")
    else:
        notes = yaml.safe_load(notes_path.read_text(encoding="utf-8")) or {}
        for slug, item in notes.items():
            if slug not in seen_slugs:
                errors.append(f"notes/ch01.yaml 中未知 slug: {slug}")
            ref = str(item.get("ref", ""))
            if ref and ref not in valid_refs:
                errors.append(f"notes/ch01.yaml ({slug}) 引用了不存在的节号/锚点: {ref}")
            for req in ("title", "goal", "brief", "formula", "steps", "trap", "question", "answer"):
                if not item.get(req):
                    errors.append(f"notes/ch01.yaml ({slug}) 缺少必填字段: {req}")

    # 检查拍照样例 YAML
    ws_path = root / "content/exercises/worksheets.yaml"
    if not ws_path.exists():
        errors.append("缺少 content/exercises/worksheets.yaml")
    else:
        ws = yaml.safe_load(ws_path.read_text(encoding="utf-8")) or []
        if not isinstance(ws, list) or not ws:
            errors.append("content/exercises/worksheets.yaml 应为非空列表")

    # 扫描 src/ 中的 ref 引用（ref:'1.4.1' 等）
    for js_file in sorted((root / "src").rglob("*.js")):
        content = js_file.read_text(encoding="utf-8")
        for m in re.finditer(r"""\bref\s*:\s*['"]([0-9]+\.[0-9]+(?:\.[0-9]+)?|check(?:-\d+)?)['"]""", content):
            ref = m.group(1)
            if ref not in valid_refs:
                errors.append(f"{js_file.relative_to(root)} 引用了不存在的 ref: {ref}")

    return len(errors) == 0, errors, warnings


def main() -> int:
    ok, errors, warnings = validate(ROOT)
    for w in warnings:
        print(f"[WARN]  {w}")
    for e in errors:
        print(f"[ERROR] {e}")
    if ok:
        print("[OK] 全部内容、LaTeX 语法与跨节引用校验通过。")
        return 0
    print(f"[FAIL] 共发现 {len(errors)} 处错误。")
    return 1


if __name__ == "__main__":
    sys.exit(main())
