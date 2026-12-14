#!/usr/bin/env python3
"""Crawl a BuildItCost sitemap and fail on weak internal links.

Combined from the Dec 14, 2026 crawl.py and analyze.py. Run it against a
preview deploy:

    python3 scripts/check-inbound-links.py --base https://example.onrender.com

Fails when any sitemap URL other than /about, /contact, /terms, and /privacy
has fewer than 3 contextual inbound links (links inside <main>), or when any
link target is a redirect or a noindex page outside the allowed list.

Allowed noindex targets: /estimate, /my-projects, /workspace (including query
strings), and the estimate slugs in data/noindex-estimate-slugs.ts. Those
estimates stay linked and noindex,follow, so links on them still count.
Noindex city pages are not allowed.
"""

from __future__ import annotations

import argparse
import collections
import html
import json
import re
import sys
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import urlsplit

WEAK_EXEMPT = {"/about", "/contact", "/terms", "/privacy"}
ALLOWED_NOINDEX = {"/estimate", "/my-projects", "/workspace"}
SLUG_FILE = Path(__file__).resolve().parents[1] / "data" / "noindex-estimate-slugs.ts"


def noindex_estimate_paths() -> set[str]:
    """The committed noindex estimate list. Links to these pages are allowed, and their own links still count."""
    text = SLUG_FILE.read_text()
    block = text.split("NOINDEX_ESTIMATE_SLUGS = [", 1)[1].split("]", 1)[0]
    return {f"/estimates/{slug}" for slug in re.findall(r'"([^"]+)"', block)}
ASSET = re.compile(r"\.(png|jpg|jpeg|svg|ico|webp|css|js|xml|txt|pdf)$", re.I)


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def fetch(opener, url: str):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 bic-linkaudit"})
    try:
        with opener.open(req, timeout=30) as response:
            return response.status, dict(response.headers), response.read().decode("utf-8", "replace")
    except urllib.error.HTTPError as error:
        return error.code, dict(error.headers), ""
    except Exception as error:  # noqa: BLE001 — recorded as a failed fetch
        return -1, {}, str(error)


def sitemap_paths(body: str, origin: str) -> list[str]:
    locs = re.findall(r"<loc>\s*([^<]+)\s*</loc>", body)
    paths = []
    for loc in locs:
        loc = html.unescape(loc.strip())
        if loc.startswith(origin):
            path = urlsplit(loc).path or "/"
            if path not in paths:
                paths.append(path)
    return paths


def normalize(href: str, origin: str):
    href = html.unescape(href)
    if href.startswith("//"):
        return None
    for host in (origin, "https://www." + urlsplit(origin).netloc, "http://" + urlsplit(origin).netloc, "http://www." + urlsplit(origin).netloc):
        if href.startswith(host):
            if host != origin:
                return "EXT-VARIANT:" + href
            href = href[len(origin):] or "/"
            break
    if not href.startswith("/"):
        return None
    return href.split("#")[0]


def strip_tags(value: str) -> str:
    return re.sub(r"<[^>]+>", " ", re.sub(r"<(script|style)[\s\S]*?</\1>", "", value))


def hrefs(markup: str, origin: str):
    found = []
    for match in re.finditer(r'<a\s[^>]*?href="([^"]+)"[^>]*>([\s\S]*?)</a>', markup):
        target = normalize(match.group(1), origin)
        if target:
            found.append(target)
    return found


def path_only(target: str) -> str:
    return target.split("?")[0].rstrip("/") or "/"


def allowed_noindex(target: str, held: set[str]) -> bool:
    path = path_only(target)
    return path in ALLOWED_NOINDEX or path in held or target.startswith("/workspace?")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base", default="https://builditcost.com", help="Origin to crawl, no trailing slash")
    parser.add_argument("--workers", type=int, default=6)
    args = parser.parse_args()
    origin = args.base.rstrip("/")
    held = noindex_estimate_paths()
    opener = urllib.request.build_opener(NoRedirect)

    status, _headers, body = fetch(opener, origin + "/sitemap.xml")
    if status != 200:
        print(f"sitemap fetch failed: {status}", file=sys.stderr)
        return 1
    urls = sitemap_paths(body, origin)
    if "/" not in urls:
        urls.insert(0, "/")

    pages: dict[str, dict] = {}

    def crawl(path: str):
        status, headers, body = fetch(opener, origin + path)
        record = {
            "status": status,
            "location": headers.get("location") or headers.get("Location"),
            "robots": "",
            "main_links": [],
            "chrome_links": [],
        }
        if status == 200:
            robots = re.search(r'<meta name="robots" content="([^"]*)"', body)
            record["robots"] = robots.group(1) if robots else ""
            main_match = re.search(r"<main[\s\S]*?</main>", body)
            main = main_match.group(0) if main_match else body
            record["main_links"] = hrefs(main, origin)
            chrome = body.replace(main, "") if main_match else ""
            record["chrome_links"] = hrefs(chrome, origin)
        pages[path] = record

    with ThreadPoolExecutor(args.workers) as pool:
        list(pool.map(crawl, urls))

    targets = set()
    for record in pages.values():
        for key in ("main_links", "chrome_links"):
            for target in record.get(key, []):
                if not target.startswith("EXT-VARIANT"):
                    targets.add(path_only(target))
    extra = [
        target for target in targets
        if target not in pages and not target.startswith("/_next") and not ASSET.search(target)
    ]

    def check(path: str):
        status, headers, body = fetch(opener, origin + path)
        record = {
            "status": status,
            "location": headers.get("location") or headers.get("Location"),
            "robots": "",
            "main_links": [],
            "chrome_links": [],
            "extra": True,
        }
        if status == 200:
            robots = re.search(r'<meta name="robots" content="([^"]*)"', body)
            record["robots"] = robots.group(1) if robots else ""
            # Held estimates stay noindex,follow. Their in-body links still pass, so record them.
            if path in held:
                main_match = re.search(r"<main[\s\S]*?</main>", body)
                main = main_match.group(0) if main_match else body
                record["main_links"] = hrefs(main, origin)
                chrome = body.replace(main, "") if main_match else ""
                record["chrome_links"] = hrefs(chrome, origin)
        pages[path] = record

    with ThreadPoolExecutor(args.workers) as pool:
        list(pool.map(check, extra))

    inbound = collections.defaultdict(set)
    problems = []
    for source, record in pages.items():
        # Sitemap pages count. So do the held noindex estimates: they stay public with noindex,follow,
        # and a link on one of them still passes. Other extras (noindex city pages) do not count.
        if record.get("status") != 200:
            continue
        if record.get("extra") and source not in held:
            continue
        for key in ("main_links", "chrome_links"):
            for target in record.get(key, []):
                if target.startswith("EXT-VARIANT"):
                    problems.append(f"{source} links a www or http variant: {target}")
                    continue
                canonical = path_only(target)
                if key == "main_links" and canonical != source:
                    inbound[canonical].add(source)
                looked = pages.get(target) or pages.get(canonical)
                if target != canonical and canonical != "/" and target.split("?")[0].endswith("/"):
                    problems.append(f"{source} uses a trailing slash: {target}")
                if not looked:
                    continue
                if looked["status"] in (301, 302, 307, 308):
                    problems.append(f"{source} -> {target} is a {looked['status']} to {looked.get('location')}")
                elif looked["status"] == 200 and "noindex" in (looked.get("robots") or "").lower() and not allowed_noindex(target, held):
                    problems.append(f"{source} -> {target} is noindex")
                elif looked["status"] not in (200,):
                    problems.append(f"{source} -> {target} returned {looked['status']}")

    weak = []
    for path in urls:
        if path in WEAK_EXEMPT:
            continue
        count = len(inbound[path])
        if count < 3:
            weak.append(f"{path} has {count} contextual inbound links")

    print(json.dumps({
        "sitemap": len(urls),
        "fetched": len(pages),
        "weak": len(weak),
        "problems": len(problems),
    }))
    for line in weak + problems:
        print(line)
    if weak or problems:
        return 1
    print("ok")
    return 0


if __name__ == "__main__":
    sys.exit(main())
