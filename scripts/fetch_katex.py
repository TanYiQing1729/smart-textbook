#!/usr/bin/env python3
"""
下载 KaTeX 离线静态资源（katex.min.js、katex.min.css 及 woff2 字体）到 vendor/katex/。
优先从 npmmirror（国内高速镜像）下载单个 tarball，失败后回退至 npmjs 官方源。
下载后运行 python scripts/build.py 即可生成完全离线的单文件 dist/index.html。
"""

from __future__ import annotations

import io
import pathlib
import tarfile
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
KATEX_VERSION = "0.16.21"
TARBALL_URLS = [
    f"https://registry.npmmirror.com/katex/-/katex-{KATEX_VERSION}.tgz",
    f"https://registry.npmjs.org/katex/-/katex-{KATEX_VERSION}.tgz",
]
OUT_DIR = ROOT / "vendor/katex"


def fetch_tarball() -> bytes:
    last_err = None
    for url in TARBALL_URLS:
        try:
            print(f"Fetching {url} ...")
            req = urllib.request.Request(url, headers={"User-Agent": "smart-textbook-builder/1.0"})
            with urllib.request.urlopen(req, timeout=30) as resp:
                return resp.read()
        except Exception as exc:
            print(f"  mirror failed: {exc}")
            last_err = exc
    raise SystemExit(f"所有镜像下载失败: {last_err}")


def main():
    raw = fetch_tarball()
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    count = 0
    with tarfile.open(fileobj=io.BytesIO(raw), mode="r:gz") as tf:
        for member in tf.getmembers():
            if not member.isfile():
                continue
            name = member.name.removeprefix("package/dist/")
            if name == member.name:
                continue
            if name in ("katex.min.js", "katex.min.css") or (
                name.startswith("fonts/") and name.endswith(".woff2")
            ):
                dest = OUT_DIR / name
                dest.parent.mkdir(parents=True, exist_ok=True)
                data = tf.extractfile(member)
                if data is not None:
                    dest.write_bytes(data.read())
                    count += 1
    print(f"[OK] 已提取 {count} 个离线 KaTeX 文件到 {OUT_DIR}")


if __name__ == "__main__":
    main()
