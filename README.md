# ProjectKBR-Group4 — Sistem Pendukung Keputusan Swamedikasi & Interaksi Obat Batuk-Pilek (KB v2.0)

Repositori proyek **Knowledge-Based Reasoning (KBR) — Kelompok 4 (UNS)** untuk membangun basis pengetahuan ontologi OWL 2 DL, katalog produk apotek Indonesia, aturan penalaran HermiT, kueri SPARQL, serta mesin pendukung keputusan klinis untuk **5 Task Final (T1–T5)** swamedikasi batuk & pilek.

> **Disclaimer Klinis:** Sistem ini adalah alat bantu edukasi dan pendukung keputusan berbasis pengetahuan (*Knowledge-Based Reasoning*), **bukan** resep medis maupun pengganti evaluasi apoteker/dokter. Pasangan interaksi yang tidak tercatat selalu berstatus `tidak_diketahui` (*TanyaApoteker*), **tidak pernah** diklaim aman secara otomatis.

---

## Ringkasan 5 Task Final (T1–T5)

| Task | Deskripsi | Implementasi Utama |
| :--- | :--- | :--- |
| **T1 — Rekomendasi Terapi Personal** | Input gejala, durasi, umur, kondisi khusus, obat rutin, dan alergi $\rightarrow$ 1–3 produk aman + aturan pakai + peringatan + triase (`Pantau` / `TanyaApoteker` / `SegeraKeDokter`). *Catatan:* berat badan (`bb_min_swamedikasi_kg` & `dosis_mg_per_kg`) ditampilkan sebagai catatan rujukan pada kartu edukasi, bukan kalkulator dosis per produk. | `scrape/kbr_engine.py` (`recommend_t1` untuk filtering & ranking personal); `queries/q5_rekomendasi.rq` (contoh filter SPARQL batuk kering bebas kontraindikasi hipertensi) |
| **T2 — Alternatif Lebih Murah** | Membandingkan produk dengan kandungan zat aktif identik & satuan sebanding (`mL`/`tablet`/`sachet`) serta alternatif mono-kandungan dari `data/apotek/harga_per_unit.csv`, mengecualikan produk rusak/kosong (`dikecualikan.csv`). | `scrape/kbr_engine.py` (`cheaper_alternatives_t2`), `queries/q6_alternatif_murah.rq` |
| **T3 — Skrining Keranjang & Obat Rutin** | Mendeteksi `DuplikasiKandungan`, `DuplikasiKelasATC` (ATC Level-4), interaksi obat kurasi + DDInter (termasuk `InteraksiUnknown`), konflik jadwal makan, dan kontraindikasi kondisi. | `scrape/kbr_engine.py` (`screen_cart_t3`), `queries/q7_keranjang.rq`, `queries/q4_skenario_pasien_actifed_digoxin.rq` |
| **T4 — Substitusi Aman** | Mengganti produk yang mengandung zat kontraindikasi (mis. PSE/PPA/Ephedrine/Ethylephedrine pada hipertensi, CTM/Promethazine pada BPH/glaukoma/lansia, Ibuprofen pada tukak lambung) dengan alternatif aman yang tetap mencakup keluhan pasien. | `scrape/kbr_engine.py` (`safe_substitution_t4`), `queries/q8_substitusi_aman.rq` |
| **T5 — Kartu Edukasi & Explainability** | Menghasilkan kartu edukasi Markdown lengkap dengan bahasa awam, cara pakai, catatan batas BB/umur, pantangan, alergi silang (OpenFDA/DailyMed), rantai bukti interaksi (`SumberBukti`), serta pemisahan antara inferensi aturan vs data kurasi. | `scrape/kbr_engine.py` (`generate_education_card_t5`), `out/kartu_edukasi/`, `queries/q9_kartu_edukasi.rq` |

---

## Struktur Direktori Utama

```text
ProjectKBR-Group4/
├── data/
│   ├── apotek/          # Katalog K24Klik (produk_detail, produk_batuk, produk_pilek, harga_per_unit, dikecualikan)
│   ├── atc/             # Klasifikasi WHO ATC Level 1-5 (atc_all.csv)
│   ├── curation/        # Kurasi 31 zat aktif, sinonim, aturan pakai (umur & BB), kontraindikasi, alergi OpenFDA, durasi, bukti, measure TSV
│   ├── dinto/           # Modul mekanisme DDI DINTO
│   ├── enzymes/         # 4 enzim CYP450 manusia (PRO / OLS4)
│   ├── interactions/    # 20 interaksi terkurasi + 158 pasangan DDInter + tabel evidence
│   ├── mappings/        # Pemetaan ATC <-> ChEBI
│   └── symptoms/        # 22 gejala terpilih (Symptom Ontology)
├── docs/                # Rencana kerja (RENCANA_KERJA.md), catatan metode, spesifikasi
├── logs/                # LOG.md, run_commands.txt, penjelasan_ontologi_lengkap.txt
├── out/
│   ├── kb_v2.owl                # Basis pengetahuan v2 non-hardcode (345 produk + 1 herbal, 31 zat, 22 gejala, 65 interaksi, 21 bukti)
│   ├── kb_v2_reasoned.owl       # Hasil materialisasi reasoner HermiT (OWL 2 DL)
│   ├── kb_v2_lengkap.owl        # Gabungan kb_v2_reasoned + modul referensi (ChEBI, DrON, PRO, DINTO, SYMP)
│   ├── kartu_edukasi/           # 5 kartu edukasi Markdown hasil T5
│   └── q1_result.csv .. q9_result.csv
├── queries/             # Query SPARQL q1..q9
├── scrape/              # Skrip akuisisi data, perakitan KB (build_kb_v2.py), dan engine (kbr_engine.py)
├── tests/               # Uji regresi formal T1-T5 (test_kbr_regression.py)
├── archive_legacy/      # Arsip skrip & CSV dummy lama (tidak dipakai oleh pipeline v2)
└── requirements.txt
```

---

## Metrik Ontologi Terverifikasi (`robot measure` & HermiT OWL 2 DL)

| Berkas Ontologi | Kelas | Object Prop | Data Prop | Individu | Logical Axioms | Total Axioms | DL / SWRL |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :--- |
| `out/kb_v2_reasoned.owl` (`measure_kb_v2.tsv`) | 119 | 21 | 47 | 556 | 9,146 | 10,598 | **SROIQ(D) + 11 SWRL (OWL 2 DL)** |
| `out/kb_v2_lengkap.owl` (`measure_kb_v2_lengkap.tsv`) | 957 | 55 | 47 | 556 | 11,165 | 21,657 | **SROIQ(D) + 11 SWRL (OWL 2 DL)** |

**Hasil Inferensi Murni Reasoner HermiT (35 zat aktif, 349 produk apotek; 0 asserted $\rightarrow$ dimaterialisasi di `out/kb_v2_reasoned.owl`):**
- `ObatBatukMurni` (R-01): **84** produk
- `ObatPilekMurni` (R-02): **149** produk
- `ObatKombinasiBatukPilek`: **117** produk
- `_AH1Product` (R-03, termasuk Promethazine & seluruh varian ejaan CTM/DPH): **204** produk
- `_DekongestanProduct` (R-04, termasuk PSE, PE, PPA, Ephedrine, Ethylephedrine & varian ejaan): **90** produk
- `ProdukDenganPSE` (R-08): **89** produk
- `KasusPolifarmasi` ($\mathcal{Q}$, $\ge 2$ obat): **3** kasus uji
- `DuplikasiKandungan` (**inferensi SWRL-R07/R08/R10 oleh HermiT**): **2** kasus uji (`kasus_DobelParacetamol`, `kasus_KomixActifed`)

### Batasan Data & Pembagian Peran (OWL vs Engine)
- **OWL 2 DL (`kb_v2_reasoned.owl`) + HermiT:** menyimpan struktur pengetahuan, klasifikasi produk berbasis TBox/GCI, serta inferensi `ClassAssertion` SWRL (`DuplikasiKandungan`). Aturan SWRL bertipe `ObjectPropertyAssertion` (`SWRL-R01` s.d. `SWRL-R06`, `R09`, `R11`) tersimpan valid sebagai `swrl:Imp` dan dieksekusi langsung saat reasoning interaktif di Protégé/HermiT (tidak dimaterialisasi massal oleh ROBOT `--axiom-generators ClassAssertion`).
- **Engine Python (`scrape/kbr_engine.py` & `app.py`):** menangani penyaringan multi-parameter personal (umur, durasi gejala, kondisi penyerta, obat rutin, alergi) dan perankingan rekomendasi.
- **Cakupan Harga & Zat:** dari 933 produk katalog K24Klik, **710** memiliki harga per unit terurai penuh (`status_parsing=ok`), **118** perkiraan per kemasan, dan **105** tanpa harga. Zat minor/eksipien non-target (menthol, amonium klorida, vitamin C, zinc) belum masuk 35 zat kurasi.

---

## Cara Menjalankan Pipeline & Uji Regresi

### 0. Frontend React (`web/`)
Antarmuka ada di `web/` (React + Vite + TypeScript). Backend tetap `app.py` (Python stdlib) dan sekaligus menyajikan hasil build.

```bash
cd web
npm install
npm run build        # menghasilkan web/dist
cd ..
python app.py        # buka http://127.0.0.1:8000
```

Mode pengembangan dengan hot reload (dua terminal):

```bash
python app.py            # API di :8000
cd web && npm run dev    # UI di :5173, proxy /api ke :8000
```

Struktur singkat:
- `web/src/App.tsx` — state profil, keranjang, dan navigasi
- `web/src/components/` — Header, ProfileCard, CatalogView, DetailPanel, CartView, EducationView
- `web/src/lib/` — klien API, penyimpanan profil/keranjang, renderer markdown
- `web/src/styles.css` — tema Liquid Glass

Profil dan keranjang disimpan di `localStorage` perangkat. Folder `ui/` lama sudah dihapus; versi sebelumnya tetap tersedia di riwayat git.

### 1. Prasyarat
- Python 3.10+ (pipeline `build_kb_v2.py`, `kbr_engine.py`, dan `test_kbr_regression.py` hanya memakai *Python standard library*; untuk skrip utilitas opsional lihat `requirements.txt`).
- Java (JRE/JDK 11+) dan `robot.jar` (ROBOT 1.9+) untuk validasi HermiT, profil OWL 2 DL, `measure`, dan `query`.

### 2. Bangun Ulang `kb_v2.owl`, Validasi HermiT, & Jalankan SPARQL
Jalankan dari direktori root repositori (`ProjectKBR-Group4/`):

```powershell
# 1. Rakit out/kb_v2.owl secara dinamis dari CSV terkurasi
python scrape/build_kb_v2.py

# 2. Materialisasi inferensi HermiT & validasi profil OWL 2 DL
java -jar path\to\robot.jar reason --reasoner HermiT --input out/kb_v2.owl --axiom-generators "SubClass EquivalentClass DisjointClasses ClassAssertion" --annotate-inferred-axioms true --output out/kb_v2_reasoned.owl validate-profile --profile DL

# 3. Ukur metrik ontologi
java -jar path\to\robot.jar measure --input out/kb_v2_reasoned.owl --format tsv --output data/curation/measure_kb_v2.tsv

# 4. Gabungkan dengan modul referensi (ChEBI, DrON, PRO, DINTO, SYMP)
java -jar path\to\robot.jar merge --input out/kb_v2_reasoned.owl --input out/kb_referensi_lengkap.owl annotate --ontology-iri "http://purl.obolibrary.org/obo/kbr-group4/kb_v2_lengkap.owl" --version-iri "http://purl.obolibrary.org/obo/kbr-group4/kb_v2_lengkap.owl/2.0" --output out/kb_v2_lengkap.owl validate-profile --profile DL

# 5. Jalankan kueri SPARQL T1-T5 (q1, q4-q9)
java -jar path\to\robot.jar query --input out/kb_v2_reasoned.owl --query queries/q5_rekomendasi.rq out/q5_result.csv --query queries/q6_alternatif_murah.rq out/q6_result.csv --query queries/q7_keranjang.rq out/q7_result.csv --query queries/q8_substitusi_aman.rq out/q8_result.csv --query queries/q9_kartu_edukasi.rq out/q9_result.csv
```

### 3. Hasilkan 5 Kartu Edukasi (T5) & Jalankan Uji Regresi (T1–T5)
```powershell
python scrape/kbr_engine.py
python tests/test_kbr_regression.py
```

Seluruh 5 rangkaian uji regresi (5 skenario T1, 10 kelompok harga T2, 3 keranjang T3 + uji negatif `Unknown != aman`, 3 substitusi T4, 5 kartu edukasi T5) terverifikasi **LULUS 100%**.
