"""
app.py
======
Server web & API ringan (Python stdlib http.server, tanpa dependency eksternal)
untuk menguji 5 Task Final (T1-T5) berbasis KBRKnowledgeEngine.

Cara menjalankan:
    python app.py
Lalu buka http://127.0.0.1:8000 di browser.
"""

import csv
import json
import os
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

ROOT = os.path.dirname(os.path.abspath(__file__))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)

from scrape.kbr_engine import KBRKnowledgeEngine

ENGINE = KBRKnowledgeEngine()


def load_image_map() -> dict[str, str]:
    path = os.path.join(ROOT, "data", "apotek", "produk_images.csv")
    if not os.path.isfile(path):
        return {}
    with open(path, "r", encoding="utf-8-sig") as f:
        return {r["slug"].strip(): r["image_url"].strip() for r in csv.DictReader(f) if r.get("image_url")}


IMAGE_MAP = load_image_map()
UI_HTML_PATH = os.path.join(ROOT, "web", "dist", "index.html")
DIST_DIR = os.path.join(ROOT, "web", "dist")
CONTENT_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".svg": "image/svg+xml",
    ".json": "application/json; charset=utf-8",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".ico": "image/x-icon",
    ".woff2": "font/woff2",
    ".map": "application/json; charset=utf-8",
}

KONDISI_OPTIONS = [
    ("hipertensi_tidak_terkontrol", "Hipertensi Tidak Terkontrol"),
    ("hipertensi_terkontrol", "Hipertensi Terkontrol"),
    ("penyakit_jantung_koroner_aritmia", "Penyakit Jantung Koroner / Aritmia"),
    ("gagal_jantung", "Gagal Jantung"),
    ("hipertiroid", "Hipertiroid"),
    ("diabetes_melitus", "Diabetes Melitus"),
    ("glaukoma_sudut_sempit", "Glaukoma Sudut Sempit"),
    ("pembesaran_prostat_bph", "Pembesaran Prostat (BPH)"),
    ("tukak_lambung_gerd", "Tukak Lambung / GERD"),
    ("gangguan_hati_berat", "Gangguan Hati Berat"),
    ("gangguan_ginjal_berat", "Gangguan Ginjal Berat"),
    ("hamil_t1", "Ibu Hamil (Trimester 1)"),
    ("hamil_t2", "Ibu Hamil (Trimester 2)"),
    ("hamil_t3", "Ibu Hamil (Trimester 3)"),
    ("menyusui", "Ibu Menyusui"),
    ("lansia_65_plus", "Lansia >= 65 Tahun"),
]


def partner_report(slug: str) -> dict:
    """Daftar zat/produk yang berisiko bila dipakai bersama produk terpilih."""
    product = ENGINE.find_product(slug)
    if not product:
        return {"error": f"Produk '{slug}' tidak ditemukan."}

    def zat_name(zid: str) -> str:
        return ENGINE.zat_by_id[zid]["nama_zat"]

    related, seen = [], set()
    for zid in product["zids"]:
        for (za, zb), inter in ENGINE.interactions.items():
            if zid not in (za, zb) or inter["level"] not in ("Major", "Moderate", "Unknown"):
                continue
            other = zb if za == zid else za
            if (zid, other) in seen:
                continue
            seen.add((zid, other))
            examples = [
                q["nama"] for q in ENGINE.products.values()
                if other in q["zids"] and q["slug"] != product["slug"]
            ][:3]
            related.append({
                "level": inter["level"],
                "tindak_lanjut": inter["tindak_lanjut"],
                "zat": zat_name(zid),
                "zat_lain": zat_name(other),
                "efek": inter["efek"],
                "rekomendasi": inter["rekomendasi"],
                "sumber": inter["sumber"],
                "contoh_produk": examples,
            })
    rank = {"Major": 0, "Moderate": 1, "Unknown": 2}
    related.sort(key=lambda item: (rank.get(item["level"], 3), item["zat_lain"]))

    duplicates = []
    for q in ENGINE.products.values():
        if q["slug"] == product["slug"]:
            continue
        shared = [zat_name(z) for z in q["zids"] if z in product["zids"]]
        if shared:
            duplicates.append({
                "slug": q["slug"],
                "nama": q["nama"],
                "harga_rp": q["harga_rp"],
                "zat_bersama": shared,
            })
    duplicates.sort(key=lambda item: (-len(item["zat_bersama"]), item["harga_rp"] or 10**9))

    my_atc4 = {ENGINE.zat_by_id[z]["kode_atc"][:5] for z in product["zids"]} - {""}
    same_class = []
    for q in ENGINE.products.values():
        if q["slug"] == product["slug"]:
            continue
        hits = sorted({ENGINE.zat_by_id[z]["kode_atc"][:5] for z in q["zids"]} & my_atc4)
        if hits:
            same_class.append({
                "slug": q["slug"],
                "nama": q["nama"],
                "atc4": hits,
                "harga_rp": q["harga_rp"],
            })
    same_class.sort(key=lambda item: (item["nama"], item["harga_rp"] or 10**9))

    return {
        "produk": {
            "slug": product["slug"],
            "nama": product["nama"],
            "zat": [zat_name(z) for z in product["zids"]],
        },
        "interaksi": related[:12],
        "duplikat_kandungan": duplicates[:10],
        "sekelas_atc": same_class[:10],
    }


class KBRHandler(BaseHTTPRequestHandler):
    def _send_json(self, data: dict, status: int = 200):
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _read_json(self) -> dict:
        length = int(self.headers.get("Content-Length", "0") or "0")
        if length == 0:
            return {}
        raw = self.rfile.read(length).decode("utf-8")
        return json.loads(raw)

    def log_message(self, format, *args):
        return  # Keep console clean

    def _serve_static(self, path: str) -> bool:
        if path in ("/", "/index.html"):
            target = os.path.join(DIST_DIR, "index.html")
            if not os.path.isfile(target):
                target = UI_HTML_PATH
            if not os.path.isfile(target):
                message = b"UI belum dibangun. Jalankan: cd web && npm install && npm run build"
                self.send_response(503)
                self.send_header("Content-Type", "text/plain; charset=utf-8")
                self.send_header("Content-Length", str(len(message)))
                self.end_headers()
                self.wfile.write(message)
                return True
        else:
            target = os.path.normpath(os.path.join(DIST_DIR, path.lstrip("/")))
            if not target.startswith(DIST_DIR + os.sep) or not os.path.isfile(target):
                return False
        if not os.path.isfile(target):
            return False
        with open(target, "rb") as handle:
            data = handle.read()
        content_type = CONTENT_TYPES.get(os.path.splitext(target)[1].lower(), "application/octet-stream")
        self.send_response(200)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)
        return True

    def do_GET(self):
        parsed = urlparse(self.path)
        if self._serve_static(parsed.path):
            return

        if parsed.path == "/api/meta":
            symptoms = [
                {
                    "id": oid,
                    "label": row["label_id"],
                    "kategori": row["kategori"],
                }
                for oid, row in sorted(ENGINE.symp_map.items(), key=lambda x: x[1]["label_id"])
                if row["kategori"] in ("GejalaIndikasi", "GejalaRedFlag")
            ]
            symp_label = {oid: row["label_id"] for oid, row in ENGINE.symp_map.items()}
            products = [
                {
                    "slug": p["slug"],
                    "nama": p["nama"],
                    "komposisi": p["komposisi"],
                    "harga_rp": p["harga_rp"],
                    "golongan": p["golongan"],
                    "kemasan": p["kemasan"],
                    "zat": [ENGINE.zat_by_id[z]["nama_zat"] for z in p["zids"]],
                    "indikasi": sorted(symp_label[g] for g in p["indikasi"] if g in symp_label),
                    "harga_per_unit": p["harga_per_unit"],
                    "satuan_unit": p["satuan_unit"],
                    "image_url": IMAGE_MAP.get(p["slug"], ""),
                }
                for p in sorted(ENGINE.products.values(), key=lambda x: x["nama"])
            ]
            zat_list = [
                {
                    "id": zid,
                    "nama": z["nama_zat"],
                    "kategori": z["kategori"],
                    "peran": z.get("peran_farmakologis", ""),
                }
                for zid, z in sorted(ENGINE.zat_by_id.items(), key=lambda x: x[1]["nama_zat"])
            ]
            # Pilihan alergi berbasis Knowledge Base: seluruh 35 zat + golongan alergen terkurasi
            alergi_options = []
            seen_al = set()
            for zid, z in sorted(ENGINE.zat_by_id.items(), key=lambda x: x[1]["nama_zat"]):
                nama = z["nama_zat"]
                al = ENGINE.alergi_map.get(zid, {})
                gol = al.get("golongan_alergen", "")
                key = nama.lower()
                if key not in seen_al:
                    seen_al.add(key)
                    alergi_options.append({
                        "value": nama,
                        "label": nama,
                        "detail": gol or z.get("peran_farmakologis", ""),
                    })
            for kw, lbl, det in [
                ("NSAID", "NSAID (Aspirin / Ibuprofen / Asam Mefenamat)", "Golongan antiinflamasi non-steroid"),
                ("Aspirin", "Aspirin (Alergi Silang NSAID)", "Golongan salisilat / NSAID"),
                ("Fenotiazin", "Fenotiazin (Promethazine / Chlorpromazine)", "Golongan antihistamin fenotiazin"),
                ("Simpatomimetik", "Simpatomimetik Amina (PSE / PPA / Ephedrine)", "Golongan dekongestan oral"),
                ("Penisilin", "Penisilin / Beta-Laktam (Amoxicillin)", "Golongan antibiotik beta-laktam"),
                ("Sulfit", "Sulfit (Pengawet Sediaan Sirup)", "Pemicu hipersensitivitas pada sediaan tertentu"),
            ]:
                if kw.lower() not in seen_al:
                    seen_al.add(kw.lower())
                    alergi_options.append({"value": kw, "label": lbl, "detail": det})
            self._send_json({
                "symptoms": symptoms,
                "products": products,
                "zat_list": zat_list,
                "alergi_options": alergi_options,
                "kondisi_list": [{"id": k, "label": v} for k, v in KONDISI_OPTIONS],
            })
            return

        self._send_json({"error": "Not found"}, 404)

    def do_POST(self):
        parsed = urlparse(self.path)
        try:
            payload = self._read_json()
            if parsed.path == "/api/t1":
                res = ENGINE.recommend_t1(
                    gejala_ids=payload.get("gejala_ids", []),
                    durasi_hari=int(payload.get("durasi_hari", 1)),
                    umur_tahun=float(payload.get("umur_tahun", 25)),
                    kondisi=payload.get("kondisi", []),
                    obat_rutin=payload.get("obat_rutin", []),
                    alergi_keywords=payload.get("alergi_keywords", []),
                    top_n=int(payload.get("top_n", 3)),
                )
                for item in res.get("rekomendasi_produk", []):
                    item["image_url"] = IMAGE_MAP.get(item.get("slug", ""), "")
                self._send_json(res)
                return

            if parsed.path == "/api/t2":
                res = ENGINE.cheaper_alternatives_t2(
                    product_query=payload.get("product", ""),
                    limit=int(payload.get("limit", 5)),
                )
                self._send_json(res)
                return

            if parsed.path == "/api/t3":
                res = ENGINE.screen_cart_t3(
                    product_queries=payload.get("products", []),
                    obat_rutin=payload.get("obat_rutin", []),
                    kondisi=payload.get("kondisi", []),
                )
                self._send_json(res)
                return

            if parsed.path == "/api/t4":
                res = ENGINE.safe_substitution_t4(
                    product_query=payload.get("product", ""),
                    kondisi_pasien=payload.get("kondisi", ""),
                    limit=int(payload.get("limit", 3)),
                )
                for item in res.get("alternatif_aman", []):
                    item["image_url"] = IMAGE_MAP.get(item.get("slug", ""), "")
                self._send_json(res)
                return

            if parsed.path == "/api/t5":
                md = ENGINE.generate_education_card_t5(payload.get("product", ""))
                self._send_json({"markdown": md})
                return

            if parsed.path == "/api/partners":
                self._send_json(partner_report(payload.get("product", "")))
                return

            self._send_json({"error": "Unknown endpoint"}, 404)
        except Exception as exc:
            self._send_json({"error": str(exc)}, 400)


def main():
    host = os.environ.get("HOST", "0.0.0.0")
    port = int(os.environ.get("PORT", "8000"))
    server = ThreadingHTTPServer((host, port), KBRHandler)
    display_host = "localhost" if host == "0.0.0.0" else host
    print(f"PharmGuard server berjalan di http://{display_host}:{port} (bind {host}:{port})")
    print("UI React dilayani dari web/dist (jalankan `npm --prefix web run build` bila kosong).")
    print("Biarkan terminal ini tetap terbuka selama mengakses web. Tekan Ctrl+C untuk berhenti.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nServer dihentikan.")


if __name__ == "__main__":
    main()
