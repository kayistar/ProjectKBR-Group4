# Panduan Pengujian & Pelacakan Kemampuan Sistem (Test Guide)

Dokumen ini menjadi panduan terstruktur untuk menguji dan melacak seluruh kemampuan **Knowledge-Based Reasoning (PharmGuard — ProjectKBR Group 4)** baik melalui **Web UI** (`https://pharmguard-kbr.azurewebsites.net` atau `http://127.0.0.1:8000`) maupun **Uji Regresi Otomatis** (`tests/test_kbr_regression.py`).

---

## 1. Ringkasan Cakupan Knowledge Base
- **Ontologi & Inferensi:** OWL 2 DL (`SROIQ(D)` + 11 aturan SWRL, dimaterialisasi oleh HermiT di `out/kb_v2_reasoned.owl`).
- **Katalog & Kurasi Klinis:** `429+` produk apotek terkurasi, `35` zat aktif, `14`–`22` gejala (*Symptom Ontology*), `178` pasangan interaksi obat (kurasi + DDInter), dan `16` kondisi khusus pasien (`data/curation/aturan_kondisi_khusus.csv`).
- **5 Tugas Apoteker yang Direplikasi:**
  - **T1:** Rekomendasi Terapi Personal & Triase (`Pantau` / `TanyaApoteker` / `SegeraKeDokter`)
  - **T2:** Pencarian Alternatif Lebih Murah (zat aktif identik & satuan sebanding)
  - **T3:** Skrining Keranjang & Obat Rutin (duplikasi kandungan, duplikasi kelas ATC-4, interaksi)
  - **T4:** Substitusi Aman (alasan penolakan klinis + pengganti aman)
  - **T5:** Kartu Edukasi & Explainability (dosis, pantangan, alergi silang, sumber bukti)

---

## 2. Checklist Uji Manual di Web UI

### A. Tab `Cek Keluhan` (Task T1 — Profil, Triase & Saringan Klinis)

| Status | ID | Skenario Uji | Input Profil (`01 / Profil pasien` → klik **Simpan**) | Input Keluhan (`02 / Keluhan`) | Hasil yang Diharapkan & Aturan Ontologi |
| :---: | :--- | :--- | :--- | :--- | :--- |
| [ ] | **U-01** | Dewasa Normal (Batuk Kering) | Umur: `28` | `Batuk kering / tidak berdahak`, Durasi: `2` hari | Triase **`Pantau Mandiri`**. Top 5 di Daftar Obat berisi kelas **`ObatBatukMurni` (`R-01`)**, diurutkan dari jumlah zat paling minimal lalu harga per unit termurah. |
| [ ] | **U-02** | Pasien Anak (4 Tahun) | Umur: `4` | `Batuk berdahak / produktif`, Durasi: `2` hari | Hanya produk sediaan anak/sirup yang lolos; aturan pakai otomatis memakai **dosis anak**. |
| [ ] | **U-03** | Hipertensi Tidak Terkontrol | Umur: `50`, Kondisi: `Hipertensi Tidak Terkontrol` | `Hidung tersumbat`, Durasi: `2` hari | Triase **`Tanya Apoteker`**. Seluruh dekongestan oral (**`_DekongestanProduct` `R-04`** & **`ProdukDenganPSE` `R-08`**: PSE, PE, PPA, Ephedrine, Ethylephedrine) terblokir. |
| [ ] | **U-04** | Hipertensi Terkontrol (AHA) | Umur: `50`, Kondisi: `Hipertensi Terkontrol` | `Hidung tersumbat`, Durasi: `2` hari | Tetap memprioritaskan produk bebas dekongestan atau menampilkan peringatan pemantauan tekanan darah sesuai pedoman **AHA**. |
| [ ] | **U-05** | Ibu Hamil Trimester 1 | Umur: `28`, Kondisi: `Ibu Hamil (Trimester 1)` | `Demam / suhu tubuh meningkat`, Durasi: `1` hari | Triase **`Tanya Apoteker`**. Ibuprofen & dekongestan oral terblokir; Paracetamol lolos dengan catatan lini pertama **NHS/FDA**. |
| [ ] | **U-06** | Diabetes Melitus (Sediaan Padat) | Umur: `45`, Kondisi: `Diabetes Melitus` | `Batuk kering / tidak berdahak`, Durasi: `2` hari | Peringkat #1 memprioritaskan **tablet/kaplet** di atas sirup manis; jika ada sirup muncul peringatan gula/sukrosa (**ADA/NHS**). |
| [ ] | **U-07** | Alergi Zat Aktif | Umur: `25`, Alergi: `paracetamol` | `Demam / suhu tubuh meningkat`, Durasi: `1` hari | Seluruh produk mengandung `Paracetamol` tersaring keluar. |
| [ ] | **U-08** | Durasi Lewat Batas / Red Flag | Umur: `30` | `Demam / suhu tubuh meningkat` (`5` hari) **atau** `Sesak napas` / `Batuk berdarah` | Triase **`Segera Ke Dokter`** dan **0 produk OTC direkomendasikan** (swamedikasi dihentikan). |

---

### B. Tab `Daftar Obat` (Task T2 — Harga Hemat & Task T4 — Substitusi Aman)

| Status | ID | Skenario Uji | Langkah Pengujian di UI | Hasil yang Diharapkan & Aturan Ontologi |
| :---: | :--- | :--- | :--- | :--- |
| [ ] | **U-09** | Tampilan Awal & Expandable Panel | Buka tab `Daftar Obat` tanpa memilih produk | Daftar obat tampil penuh (5 kolom di desktop), panel kanan tersembunyi, `Per halaman` default **`Otomatis (15)`**. |
| [ ] | **U-10** | Klik Kartu Obat & Adaptif Pagination | Klik langsung kartu `ACTIFED COUGH SIRUP MERAH 120ML` | Kolom kiri menyempit (3 kolom), `Per halaman` otomatis menyesuaikan ke **`Otomatis (12)`**, panel detail kanan terbuka. Klik **← Kembali ke daftar** mengembalikan tampilan penuh. |
| [ ] | **U-11** | T2 — Alternatif Lebih Murah | Buka detail `PROCOLD FLU & BATUK` atau `ACTIFED` | Bagian **Harga lebih murah, kandungan sama** menampilkan produk berzat identik & satuan sebanding yang harga per unitnya lebih rendah. |
| [ ] | **U-12** | T4 — Substitusi BPH + CTM | Pilih `KOMIX JERUK NIPIS`, pilih kondisi `Pembesaran Prostat (BPH)` | Ditolak dengan penjelasan **AGS Beers Criteria** (efek antikolinergik CTM memicu retensi urin akut) + alternatif bebas antihistamin gen-1. |
| [ ] | **U-13** | T4 — Substitusi Hipertensi + PPA | Pilih `ALPARA`, pilih kondisi `Hipertensi Tidak Terkontrol` | Ditolak karena Phenylpropanolamine (`ZAT-032`) + rekomendasi pengganti bebas simpatomimetik. |
| [ ] | **U-14** | T4 — Substitusi Ginjal Berat + PSE | Pilih `ACTIFED PLUS COUGH SUPPRESSANT (MERAH)`, pilih kondisi `Gangguan Ginjal Berat` | Ditolak dengan catatan **eGFR < 50–60 mL/min** (akumulasi Pseudoephedrine) + alternatif aman. |
| [ ] | **U-15** | T4 — Substitusi Ibu Hamil T3 + Ibuprofen | Cari produk mengandung `Ibuprofen`, pilih kondisi `Ibu Hamil (Trimester 3)` | Ditolak dengan peringatan penutupan dini **ductus arteriosus** janin (FDA/NHS) + alternatif aman. |

---

### C. Tab `Keranjang` (Task T3 — Polifarmasi, Duplikasi & Interaksi Obat)

| Status | ID | Skenario Uji | Persiapan Profil & Keranjang | Hasil yang Diharapkan & Aturan Ontologi |
| :---: | :--- | :--- | :--- | :--- |
| [ ] | **U-16** | Dobel Paracetamol | Tambahkan `PROCOLD FLU & BATUK` + `SANMOL FORTE 650MG` | Terdeteksi **`DuplikasiKandungan`** (*Paracetamol*, aturan SWRL **R07/R08/R10**). |
| [ ] | **U-17** | Dobel Zat & Kelas ATC | Tambahkan `KOMIX JERUK NIPIS` + `ACTIFED PLUS COUGH SUPPRESSANT (MERAH)` | Terdeteksi **`DuplikasiKandungan`** (*Dextromethorphan*) dan **`DuplikasiKelasATC`** (WHO ATC Level-4). |
| [ ] | **U-18** | Interaksi dengan Obat Rutin | Profil `Obat rutin`: `Digoxin` (Simpan) + Keranjang: `ACTIFED PLUS COUGH SUPPRESSANT (MERAH)` | Terdeteksi interaksi **Pseudoephedrine × Digoxin (`Moderate`)** dengan status **`Tanya Apoteker`**. |
| [ ] | **U-19** | Prinsip `Unknown ≠ Aman` | Profil `Obat rutin`: `Metformin` (Simpan) + Keranjang: produk ber-`Guaifenesin` | Sistem **tidak mengklaim aman**, tetap memberi peringatan status **`Unknown` / `Tanya Apoteker`**. |

---

### D. Tab `Edukasi` (Task T5 — Kartu Edukasi & Explainability)

| Status | ID | Skenario Uji | Langkah Pengujian | Hasil yang Diharapkan |
| :---: | :--- | :--- | :--- | :--- |
| [ ] | **U-20** | Kartu Edukasi Lengkap | Klik **Edukasi** pada `ACTIFED MERAH`, `KOMIX JERUK NIPIS`, `SANMOL`, `OB COMBI`, atau `SILADEX` | Muncul kartu Markdown lengkap: cara pakai, batas umur/BB rujukan, pantangan makanan/minuman (`R-03`/`R-04`), alergi silang OpenFDA, dan rujukan sumber bukti. |

---

## 3. Uji Regresi Otomatis & Verifikasi API

### Jalankan Suite Uji Regresi Python (`T1–T7`)
```bash
python3 tests/test_kbr_regression.py
```
Pastikan output berakhir dengan:
```text
[PASS] T1: 5 skenario rekomendasi personal
[PASS] T2: 10 kelompok alternatif lebih murah
[PASS] T3: 3 keranjang uji + uji negatif Unknown != aman
[PASS] T4: 4 skenario substitusi aman (termasuk regresi PPA/ephedrine/ethylephedrine)
[PASS] T5: 5 kartu edukasi & explainability
[PASS] T6: Keamanan Promethazine (BPH/glaukoma/lansia) & PPA/Ephedrine/Ethylephedrine (hipertensi)
[PASS] T7: Batasan klinis valid (Trimester kehamilan, Diabetes sediaan padat, Ginjal eGFR)
=== SEMUA UJI REGRESI LULUS 100% ===
```

### Uji Endpoint API Langsung (`curl`)
```bash
# Cek metadata katalog & kondisi
curl -s https://pharmguard-kbr.azurewebsites.net/api/meta | head -c 300

# Uji T1 (Ibu Hamil Trimester 1 + Demam)
curl -s -X POST https://pharmguard-kbr.azurewebsites.net/api/t1 \
  -H "Content-Type: application/json" \
  -d '{"gejala_ids":["SYMP:0000613"],"durasi_hari":1,"umur_tahun":28,"kondisi":["hamil_t1"]}'
```
