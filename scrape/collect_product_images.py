"""
collect_product_images.py
=========================
Mengambil URL foto resmi (og:image / CloudFront CDN) dari K24Klik untuk
seluruh produk aktif di KBRKnowledgeEngine (429 produk), dengan cache resumable
di data/apotek/cache/img_<slug>.json -> data/apotek/produk_images.csv.
"""

from __future__ import annotations

import csv
import json
import os
import re
import ssl
import sys
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "scrape"))

from kbr_engine import KBRKnowledgeEngine

CACHE_DIR = os.path.join(ROOT, "data", "apotek", "cache")
OUT_CSV = os.path.join(ROOT, "data", "apotek", "produk_images.csv")
BASE = "https://www.k24klik.com/p/"
HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml",
    "Accept-Language": "id-ID,id;q=0.9,en;q=0.7",
}
CTX = ssl.create_default_context()


def extract_image_url(html: str) -> str:
    m = re.search(r'<meta[^>]+property=["\']og:image["\'][^>]+content=["\']([^"\']+)["\']', html, re.I)
    if not m:
        m = re.search(r'<meta[^>]+content=["\']([^"\']+)["\'][^>]+property=["\']og:image["\']', html, re.I)
    if m:
        return m.group(1).strip()
    m2 = re.search(r'https://d3bbrrd0qs69m4\.cloudfront\.net/images/product/[^"\'\s<>]+\.(?:jpg|jpeg|png|webp)', html, re.I)
    return m2.group(0).strip() if m2 else ""


def fetch_one(slug: str) -> tuple[str, str, str]:
    safe_slug = re.sub(r"[^A-Za-z0-9._-]+", "_", slug)
    cpath = os.path.join(CACHE_DIR, f"img_{safe_slug}.json")
    if os.path.exists(cpath):
        data = json.loads(open(cpath, "r", encoding="utf-8").read())
        return slug, data.get("image_url", ""), data.get("status", "ok")

    url = f"{BASE}{slug}"
    for attempt in range(3):
        try:
            req = urllib.request.Request(url, headers=HEADERS)
            with urllib.request.urlopen(req, context=CTX, timeout=25) as r:
                html = r.read().decode("utf-8", errors="ignore")
            img = extract_image_url(html)
            status = "ok" if img else "no_image"
            with open(cpath, "w", encoding="utf-8") as f:
                json.dump({"slug": slug, "image_url": img, "status": status}, f)
            return slug, img, status
        except urllib.error.HTTPError as e:
            if e.code == 404:
                with open(cpath, "w", encoding="utf-8") as f:
                    json.dump({"slug": slug, "image_url": "", "status": "http_404"}, f)
                return slug, "", "http_404"
            if e.code in (403, 429):
                return slug, "", f"blocked_{e.code}"
        except Exception:
            pass
        time.sleep(1.5 + attempt * 2)
    return slug, "", "error"


def main():
    os.makedirs(CACHE_DIR, exist_ok=True)
    eng = KBRKnowledgeEngine()
    slugs = sorted(eng.products.keys())
    results = {}

    with ThreadPoolExecutor(max_workers=6) as pool:
        futs = {pool.submit(fetch_one, s): s for s in slugs}
        done = 0
        for fut in as_completed(futs):
            slug, img, status = fut.result()
            results[slug] = (img, status)
            done += 1
            if done % 50 == 0 or done == len(slugs):
                print(f"Progress: {done}/{len(slugs)}")

    with open(OUT_CSV, "w", encoding="utf-8", newline="") as f:
        w = csv.writer(f)
        w.writerow(["slug", "image_url", "status"])
        for s in slugs:
            img, st = results.get(s, ("", "missing"))
            w.writerow([s, img, st])

    ok_count = sum(1 for img, _ in results.values() if img)
    print(f"[OK] {OUT_CSV} | Total: {len(slugs)} | Punya foto: {ok_count}")


if __name__ == "__main__":
    main()
