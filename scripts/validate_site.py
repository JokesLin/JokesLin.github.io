#!/usr/bin/env python3
"""Pre-deploy static site validator for JokesLin.github.io.

Checks:
1. All JSON data files are valid UTF-8 JSON.
2. sitemap.xml is valid XML and every URL resolves to an existing file/directory.
3. All HTML pages' local href/src references and og:image URLs resolve to real files.
"""

from __future__ import annotations

import json
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

SITE_ORIGIN = "https://jokeslin.github.io/"
SKIP_HTML = {"preview-whoami.html"}
IGNORE_DIRS = {".git", ".github", ".grill", "scripts", "deploy"}


def main() -> int:
    root = Path(__file__).resolve().parent.parent
    errors: list[str] = []

    # 1. JSON validation
    json_count = 0
    for jf in sorted(root.rglob("*.json")):
        if any(part in IGNORE_DIRS for part in jf.parts):
            continue
        try:
            json.loads(jf.read_text(encoding="utf-8"))
            json_count += 1
        except Exception as exc:
            errors.append(f"Invalid JSON {jf.relative_to(root)}: {exc}")

    # 2. sitemap.xml validation
    sitemap = root / "sitemap.xml"
    sitemap_urls = 0
    try:
        tree = ET.parse(sitemap)
        ns = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
        for loc in tree.findall(".//sm:loc", ns):
            url = (loc.text or "").strip()
            sitemap_urls += 1
            if not url.startswith(SITE_ORIGIN):
                errors.append(f"Unexpected sitemap origin: {url}")
                continue
            rel = url[len(SITE_ORIGIN):].lstrip("/")
            target = root / rel if rel else root / "index.html"
            if target.is_dir():
                target = target / "index.html"
            if not target.exists():
                errors.append(f"Sitemap URL missing target: {url} -> {target.relative_to(root)}")
    except Exception as exc:
        errors.append(f"Invalid sitemap.xml: {exc}")

    # 3. HTML local link & og:image validation
    html_count = 0
    for hf in sorted(root.rglob("*.html")):
        if any(part in IGNORE_DIRS for part in hf.parts) or hf.name in SKIP_HTML:
            continue
        html_count += 1
        txt = hf.read_text(encoding="utf-8", errors="replace")
        # Strip inline <script> blocks so JS string templates do not false-positive
        no_script = re.sub(r"<script\b[^>]*>.*?</script>", "", txt, flags=re.S | re.I)

        for m in re.finditer(r'(?:href|src)="([^"#?]+)"', no_script):
            raw = m.group(1).strip()
            if not raw or raw.startswith(("http://", "https://", "mailto:", "tel:", "javascript:", "data:", "//")):
                continue
            if raw.startswith("/"):
                resolved = (root / raw.lstrip("/")).resolve()
            else:
                resolved = (hf.parent / raw).resolve()
            if resolved.is_dir():
                resolved = resolved / "index.html"
            if not resolved.exists():
                errors.append(f"Broken local link in {hf.relative_to(root)}: {raw}")

        for m in re.finditer(r'property="og:image"\s+content="([^"]+)"', no_script):
            og = m.group(1).strip()
            if og.startswith(SITE_ORIGIN):
                rel = og[len(SITE_ORIGIN):].lstrip("/")
                if not (root / rel).exists():
                    errors.append(f"Missing og:image in {hf.relative_to(root)}: {og}")

    # 4. Data-driven local media / episode file checks
    lab_json = root / "content/lab/data.json"
    if lab_json.is_file():
        lab_items = json.loads(lab_json.read_text(encoding="utf-8"))
        for entry in lab_items:
            eid = entry.get("id")
            if not eid:
                continue
            for rel in (f"content/lab/{eid}.mp4", f"content/lab/{eid}.jpg", f"content/lab/{eid}.vtt", f"content/lab/stills/{eid}.jpg"):
                if not (root / rel).is_file():
                    errors.append(f"Missing lab asset for '{eid}': {rel}")

    novel_json = root / "content/novel/data.json"
    if novel_json.is_file():
        novel_data = json.loads(novel_json.read_text(encoding="utf-8"))
        for story in novel_data.get("stories", []):
            f_rel = story.get("file")
            if f_rel and not (root / "content/novel" / f_rel).is_file():
                errors.append(f"Missing novel episode file: content/novel/{f_rel}")

    if errors:
        print("Site validation FAILED:", file=sys.stderr)
        for e in errors:
            print(f"  - {e}", file=sys.stderr)
        return 1

    print(f"Site validation PASSED ✓ ({html_count} HTML, {json_count} JSON, {sitemap_urls} sitemap URLs)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
