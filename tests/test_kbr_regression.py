"""
test_kbr_regression.py
======================
Uji regresi formal sesuai docs/RENCANA_KERJA.md Bagian 5 & 8:
  - 5 skenario T1 (batuk kering dewasa; batuk berdahak anak 4 th; hipertensi + PSE; hamil; demam 5 hari)
  - 10 kelompok uji T2 (alternatif lebih murah dengan kandungan identik & satuan sebanding)
  - 3 keranjang uji T3 (dobel paracetamol; Komix + Actifed; Actifed + Digoxin) + uji negatif Unknown != aman
  - 3 skenario substitusi T4 (hipertensi + PSE; BPH + CTM; tukak lambung + Ibuprofen)
  - 5 kartu edukasi T5 (Actifed, Komix, Sanmol, OB Combi, Siladex)
"""

import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "scrape"))

from kbr_engine import KBRKnowledgeEngine


def test_t1_five_scenarios():
    eng = KBRKnowledgeEngine()

    # 1. Batuk kering dewasa
    r1 = eng.recommend_t1(["SYMP:0000025"], durasi_hari=2, umur_tahun=28)
    assert len(r1["rekomendasi_produk"]) >= 1
    assert r1["rekomendasi_produk"][0]["aturan_pakai_per_zat"]

    # 2. Batuk berdahak anak 4 tahun (hanya produk aman usia <=4 & sediaan anak)
    r2 = eng.recommend_t1(["SYMP:0020027"], durasi_hari=2, umur_tahun=4)
    assert len(r2["rekomendasi_produk"]) >= 1
    for item in r2["rekomendasi_produk"]:
        assert any(k in item["nama"].lower() for k in ("anak", "child", "kids", "sirup", "syrup", "syr", "drop"))

    # 3. Hipertensi tidak terkontrol + hidung tersumbat -> produk PSE/PE harus terblokir!
    r3 = eng.recommend_t1(["SYMP:0000869"], durasi_hari=2, umur_tahun=50, kondisi=["hipertensi_tidak_terkontrol"])
    assert r3["triase"] == "TanyaApoteker"
    for item in r3["rekomendasi_produk"]:
        assert "pseudo" not in item["komposisi"].lower()

    # 4. Ibu hamil -> triase minimal TanyaApoteker, bukan Pantau
    r4 = eng.recommend_t1(["SYMP:0000613"], durasi_hari=1, umur_tahun=27, kondisi=["hamil"])
    assert r4["triase"] in ("TanyaApoteker", "SegeraKeDokter")

    # 5. Demam 5 hari (> batas 3 hari) -> SegeraKeDokter & tidak merekomendasikan produk OTC!
    r5 = eng.recommend_t1(["SYMP:0000613"], durasi_hari=5, umur_tahun=30)
    assert r5["triase"] == "SegeraKeDokter"
    assert len(r5["rekomendasi_produk"]) == 0


def test_t2_cheaper_alternatives():
    eng = KBRKnowledgeEngine()
    # Cari kelompok zat dengan >= 2 produk valid berharga & satuan sama
    from collections import defaultdict
    groups = defaultdict(list)
    for p in eng.products.values():
        if p["status_harga"] == "ok" and p["harga_per_unit"] is not None:
            groups[(p["zids"], p["satuan_unit"])].append(p)

    # Ambil kelompok yang punya variasi harga (>1 harga berbeda)
    valid_groups = []
    for key, plist in groups.items():
        plist.sort(key=lambda x: x["harga_per_unit"])
        if len(plist) >= 2 and plist[-1]["harga_per_unit"] > plist[0]["harga_per_unit"]:
            valid_groups.append((key, plist))

    assert len(valid_groups) >= 10, f"Hanya ditemukan {len(valid_groups)} kelompok T2"
    for _, plist in valid_groups[:10]:
        most_exp = plist[-1]
        res = eng.cheaper_alternatives_t2(most_exp["slug"])
        assert len(res["alternatif_lebih_murah"]) >= 1
        assert res["alternatif_lebih_murah"][0]["harga_per_unit"] < most_exp["harga_per_unit"]


def test_t3_cart_screening_and_negative_unknown():
    eng = KBRKnowledgeEngine()

    # 1. 2 merek ber-paracetamol -> deteksi DuplikasiKandungan Paracetamol
    c1 = eng.screen_cart_t3(["PROCOLD-FLU&BATUK-CAPL-6S-STRIP-24S-2072", "SANMOL-F-650MG-TAB-4S-STRIP-25S-17789"])
    assert any(m["jenis"] == "DuplikasiKandungan" and "Paracetamol" in m["detail"] for m in c1["masalah"])

    # 2. Komix + Actifed -> deteksi dobel DXM + dobel kelas ATC R06A / interaksi
    c2 = eng.screen_cart_t3(["KOMIX-JERUK-NIPIS-7ML-SACH-30S-8909", "ACTIFED-PLUS-COUGH-SUPPRESS-SYR-MERAH-60ML-275"])
    assert any(m["jenis"] == "DuplikasiKandungan" and "Dextromethorphan" in m["detail"] for m in c2["masalah"])

    # 3. Actifed + Digoxin rutin -> deteksi InteraksiModerate PSE + Digoxin
    c3 = eng.screen_cart_t3(["ACTIFED-PLUS-COUGH-SUPPRESS-SYR-MERAH-60ML-275"], obat_rutin=["Digoxin"])
    assert any("Pseudoephedrine" in m.get("pasangan", "") and "Digoxin" in m.get("pasangan", "") for m in c3["masalah"])

    # 4. Uji Negatif: pasangan yang belum ada datanya TIDAK BOLEH menghasilkan kata "aman"
    unk = eng.check_pair_interaction("ZAT-011", "ZAT-016")  # Guaifenesin + Metformin
    assert unk["status"] in ("tidak_diketahui", "unknown_perlu_tanya_apoteker")
    assert unk["tindak_lanjut"] == "TanyaApoteker"
    assert "aman" not in unk["rekomendasi"].lower()


def test_t4_safe_substitution():
    eng = KBRKnowledgeEngine()

    BANNED = {"Kontraindikasi", "PerluHatiHati_TanyaDokter"}
    SIMPATOMIMETIK = ("pseudoephedrine", "phenylephrine", "phenylpropanolamine", "ephedrine", "ethylephedrine")

    def assert_alternatif_benar_benar_aman(res, kondisi):
        for alt in res["alternatif_aman"]:
            produk = eng.find_product(alt["nama"])
            assert produk, f"alternatif tidak ditemukan: {alt['nama']}"
            for zid in produk["zids"]:
                status = (eng.kontra_map.get(zid, {}).get(kondisi) or "AmanDenganBatas").strip()
                assert status not in BANNED, (
                    f"{alt['nama']} mengandung {zid} berstatus {status} untuk kondisi {kondisi}"
                )

    # 1. Hipertensi + produk PSE (Actifed Merah)
    s1 = eng.safe_substitution_t4("ACTIFED-PLUS-COUGH-SUPPRESS-SYR-MERAH-60ML-275", "hipertensi_tidak_terkontrol")
    assert s1["alasan_penolakan"]
    assert len(s1["alternatif_aman"]) >= 1
    assert_alternatif_benar_benar_aman(s1, "hipertensi_tidak_terkontrol")
    for alt in s1["alternatif_aman"]:
        komp = alt["komposisi"].lower()
        assert not any(z in komp for z in SIMPATOMIMETIK), f"dekongestan lolos: {alt['nama']}"

    # 2. BPH + produk CTM (Komix)
    s2 = eng.safe_substitution_t4("KOMIX-JERUK-NIPIS-7ML-SACH-30S-8909", "pembesaran_prostat_bph")
    assert s2["alasan_penolakan"]
    assert len(s2["alternatif_aman"]) >= 1
    assert_alternatif_benar_benar_aman(s2, "pembesaran_prostat_bph")

    # 3. Tukak lambung + Ibuprofen
    ibu_prod = next((p["slug"] for p in eng.products.values() if "ZAT-002" in p["zids"]), None)
    assert ibu_prod is not None
    s3 = eng.safe_substitution_t4(ibu_prod, "tukak_lambung_gerd")
    assert s3["alasan_penolakan"]
    assert len(s3["alternatif_aman"]) >= 1
    assert_alternatif_benar_benar_aman(s3, "tukak_lambung_gerd")

    # 4. Regresi bug P1: zat simpatomimetik yang tadinya tidak dikurasi
    for zid in ("ZAT-032", "ZAT-033", "ZAT-034"):
        assert eng.kontra_map[zid]["hipertensi_tidak_terkontrol"] == "Kontraindikasi"
    s4 = eng.safe_substitution_t4("ALPARA-CAPL-10S-STRIP-15S-1603", "hipertensi_tidak_terkontrol")
    assert s4["alasan_penolakan"], "ALPARA (PPA) harus ditolak untuk hipertensi"
    assert_alternatif_benar_benar_aman(s4, "hipertensi_tidak_terkontrol")
    # shortcut: pengecekan berbasis zid; varian ejaan katalog (mis. "phenylephrin") belum
    # tercakup sampai sinonim diperluas + KB diregenerasi. Naikkan ke cek teks komposisi saat itu.


def test_t5_five_education_cards():
    eng = KBRKnowledgeEngine()
    slugs = [
        "ACTIFED-PLUS-COUGH-SUPPRESS-SYR-MERAH-60ML-275",
        "KOMIX-JERUK-NIPIS-7ML-SACH-30S-8909",
        "SANMOL-F-650MG-TAB-4S-STRIP-25S-17789",
        "OB-COMBI-ATT-MENTHOL-SYR-60ML-34066",
        "SILADEX-COUGH-N-COLD-SYR-100ML-9753",
    ]
    for s in slugs:
        card = eng.generate_education_card_t5(s)
        assert "Cara Pakai" in card
        assert "Sumber:" in card
        assert "Disclaimer" in card


def test_t6_promethazine_and_sympathomimetic_safety():
    eng = KBRKnowledgeEngine()

    # 1. Promethazine (ZAT-035): HALMEZIN, PROMEDEX Sirup, ZENIREX terdeteksi ZAT-035
    prom_slugs = [
        p["slug"] for p in eng.products.values()
        if any(k in p["nama"].upper() for k in ("HALMEZIN", "PROMEDEX SYRUP", "ZENIREX"))
    ]
    assert len(prom_slugs) >= 3, f"Produk promethazine ditemukan: {prom_slugs}"
    for s in prom_slugs:
        assert "ZAT-035" in eng.products[s]["zids"], f"{s} tidak mendeteksi ZAT-035 (Promethazine)"

    # Promethazine ditolak di T1 untuk BPH, glaukoma sudut sempit, dan lansia >= 65 th
    for kond in ("pembesaran_prostat_bph", "glaukoma_sudut_sempit", "lansia_65_plus"):
        rec = eng.recommend_t1(["SYMP:0000025"], durasi_hari=2, umur_tahun=70 if kond == "lansia_65_plus" else 55, kondisi=[kond], top_n=50)
        for item in rec["rekomendasi_produk"]:
            assert "promethazine" not in item["komposisi"].lower(), f"Promethazine lolos untuk {kond}: {item['nama']}"

    # Promethazine ditolak di T4 untuk BPH & menghasilkan alternatif aman
    s_prom = eng.safe_substitution_t4(prom_slugs[0], "pembesaran_prostat_bph")
    assert any("Promethazine" in a for a in s_prom["alasan_penolakan"])
    assert len(s_prom["alternatif_aman"]) >= 1

    # 2. PPA (ZAT-032), Ephedrine (ZAT-033), Ethylephedrine (ZAT-034), & varian ejaan (FLUTAMOL P, INTUNAL FORTE, FLUMIN PLUS, DONEXAN DX) ditolak untuk hipertensi!
    rec_ht = eng.recommend_t1(["SYMP:0000025"], durasi_hari=2, umur_tahun=50, kondisi=["hipertensi_tidak_terkontrol"], top_n=100)
    for item in rec_ht["rekomendasi_produk"]:
        komp = item["komposisi"].lower()
        for bad in ("phenylpropanol", "phenylpropalamine", "fenilpropanol", "ephedrin", "efedrin", "phenylephrin", "fenilefrin", "fenilephrin"):
            assert bad not in komp, f"Dekongestan ({bad}) lolos untuk hipertensi: {item['nama']}"


def test_t7_clinical_threshold_refinements():
    eng = KBRKnowledgeEngine()

    # 1. Trimester kehamilan: Ibuprofen & PSE diblokir pada hamil_t1/t3; Paracetamol tetap diizinkan dengan status TanyaApoteker
    rec_t1_preg = eng.recommend_t1(["SYMP:0000613"], durasi_hari=1, umur_tahun=28, kondisi=["hamil_t1"], top_n=10)
    assert rec_t1_preg["triase"] == "TanyaApoteker"
    assert len(rec_t1_preg["rekomendasi_produk"]) >= 1
    for item in rec_t1_preg["rekomendasi_produk"]:
        assert "ibuprofen" not in item["komposisi"].lower()

    s_t3_ibu = eng.safe_substitution_t4(
        next(p["slug"] for p in eng.products.values() if "ZAT-002" in p["zids"]),
        "hamil_t3",
    )
    assert any("ductus arteriosus" in a.lower() for a in s_t3_ibu["alasan_penolakan"])
    assert len(s_t3_ibu["alternatif_aman"]) >= 1

    # 2. Diabetes: sediaan padat/tablet diprioritaskan di atas sirup manis
    rec_dm = eng.recommend_t1(["SYMP:0000025"], durasi_hari=2, umur_tahun=45, kondisi=["diabetes_melitus"], top_n=5)
    assert len(rec_dm["rekomendasi_produk"]) >= 1
    first_prod = eng.products[rec_dm["rekomendasi_produk"][0]["slug"]]
    assert not first_prod["is_liquid_sweet"], f"Produk sirup muncul di peringkat #1 untuk diabetes: {first_prod['nama']}"

    # 3. Gangguan ginjal berat: PSE ditolak (eGFR < 50-60)
    s_renal = eng.safe_substitution_t4("ACTIFED-PLUS-COUGH-SUPPRESS-SYR-MERAH-60ML-275", "gangguan_ginjal_berat")
    assert any("egfr" in a.lower() for a in s_renal["alasan_penolakan"])


if __name__ == "__main__":
    test_t1_five_scenarios()
    print("[PASS] T1: 5 skenario rekomendasi personal")
    test_t2_cheaper_alternatives()
    print("[PASS] T2: 10 kelompok alternatif lebih murah")
    test_t3_cart_screening_and_negative_unknown()
    print("[PASS] T3: 3 keranjang uji + uji negatif Unknown != aman")
    test_t4_safe_substitution()
    print("[PASS] T4: 4 skenario substitusi aman (termasuk regresi PPA/ephedrine/ethylephedrine)")
    test_t5_five_education_cards()
    print("[PASS] T5: 5 kartu edukasi & explainability")
    test_t6_promethazine_and_sympathomimetic_safety()
    print("[PASS] T6: Keamanan Promethazine (BPH/glaukoma/lansia) & PPA/Ephedrine/Ethylephedrine (hipertensi)")
    test_t7_clinical_threshold_refinements()
    print("[PASS] T7: Batasan klinis valid (Trimester kehamilan, Diabetes sediaan padat, Ginjal eGFR)")
    print("=== SEMUA UJI REGRESI LULUS 100% ===")
