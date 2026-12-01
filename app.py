"""
app.py
======
Server web & API ringan (Python stdlib http.server, tanpa dependency eksternal)
untuk menguji 5 Task Final (T1-T5) berbasis KBRKnowledgeEngine.

Cara menjalankan:
    python app.py
Lalu buka http://127.0.0.1:8000 di browser.
"""

import json
import os
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

ROOT = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ROOT, "scrape"))

from kbr_engine import KBRKnowledgeEngine

ENGINE = KBRKnowledgeEngine()
UI_HTML_PATH = os.path.join(ROOT, "ui", "index.html")

KONDISI_OPTIONS = [
    ("hipertensi_tidak_terkontrol", "Hipertensi Tidak Terkontrol"),
    ("penyakit_jantung_koroner_aritmia", "Penyakit Jantung Koroner / Aritmia"),
    ("gagal_jantung", "Gagal Jantung"),
    ("hipertiroid", "Hipertiroid"),
    ("diabetes_melitus", "Diabetes Melitus"),
    ("glaukoma_sudut_sempit", "Glaukoma Sudut Sempit"),
    ("pembesaran_prostat_bph", "Pembesaran Prostat (BPH)"),
    ("tukak_lambung_gerd", "Tukak Lambung / GERD"),
    ("gangguan_hati_berat", "Gangguan Hati Berat"),
    ("gangguan_ginjal_berat", "Gangguan Ginjal Berat"),
    ("hamil", "Ibu Hamil"),
    ("menyusui", "Ibu Menyusui"),
    ("lansia_65_plus", "Lansia >= 65 Tahun"),
]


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

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path in ("/", "/index.html"):
            with open(UI_HTML_PATH, "rb") as f:
                data = f.read()
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)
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
            products = [
                {
                    "slug": p["slug"],
                    "nama": p["nama"],
                    "komposisi": p["komposisi"],
                    "harga_rp": p["harga_rp"],
                }
                for p in sorted(ENGINE.products.values(), key=lambda x: x["nama"])
            ]
            zat_list = [
                {"id": zid, "nama": z["nama_zat"], "kategori": z["kategori"]}
                for zid, z in sorted(ENGINE.zat_by_id.items(), key=lambda x: x[1]["nama_zat"])
            ]
            self._send_json({
                "symptoms": symptoms,
                "products": products,
                "zat_list": zat_list,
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
                self._send_json(res)
                return

            if parsed.path == "/api/t5":
                md = ENGINE.generate_education_card_t5(payload.get("product", ""))
                self._send_json({"markdown": md})
                return

            self._send_json({"error": "Unknown endpoint"}, 404)
        except Exception as exc:
            self._send_json({"error": str(exc)}, 400)


def main():
    port = int(os.environ.get("PORT", "8000"))
    server = ThreadingHTTPServer(("127.0.0.1", port), KBRHandler)
    print(f"KBR Group 4 Test UI berjalan di http://127.0.0.1:{port}")
    print("Tekan Ctrl+C untuk berhenti.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nServer dihentikan.")


if __name__ == "__main__":
    main()
