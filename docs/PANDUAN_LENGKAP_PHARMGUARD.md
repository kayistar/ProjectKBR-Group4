# Panduan Lengkap Pengguna & Pengujian PharmGuard — Asisten Swamedikasi Batuk-Pilek

**Akses Web:** [https://pharmguard-kbr.azurewebsites.net/](https://pharmguard-kbr.azurewebsites.net/)  
**Pengembang:** Kelompok 4 — Knowledge-Based Reasoning (KBR), Universitas Sebelas Maret (UNS)  
**Basis Pengetahuan:** KB v2.0 (OWL 2 DL SROIQ(D) + 11 Aturan SWRL • 429+ Produk Katalog Apotek Indonesia • 35 Zat Aktif • 14–22 Gejala • 178 Pasangan Interaksi • 16 Kondisi Khusus Pasien)

**Catatan Penting:** PharmGuard adalah **alat bantu edukasi dan penyaring awal** untuk membantu masyarakat memahami obat batuk-pilek yang dijual bebas. PharmGuard **bukan alat diagnosis medis**, **bukan resep dokter**, dan **tidak menggantikan peran apoteker maupun dokter**.

---

## 1. Mengapa PharmGuard Ada? (Latar Belakang & Tujuan)

Di Indonesia, masyarakat sangat sering melakukan **swamedikasi** (membeli obat bebas atau obat bebas terbatas sendiri di apotek/minimarket) saat mengalami batuk, pilek, hidung tersumbat, atau demam. Namun di balik kemudahan itu, ada risiko keselamatan yang sering tidak disadari orang awam:

1. **Overdosis tersembunyi akibat dobel zat aktif:** Banyak merek obat flu dan obat demam berbeda ternyata sama-sama mengandung **Paracetamol** atau **Dextromethorphan**. Jika diminum bersamaan, dosis harian bisa melewati batas aman.
2. **Obat bebas yang berbahaya bagi penyakit penyerta:** Obat flu yang mengandung dekongestan (*Pseudoephedrine*, *Phenylpropanolamine/PPA*, *Phenylephrine*, *Ephedrine*, *Ethylephedrine*) dapat memicu lonjakan tekanan darah dan jantung berdebar pada penderita **hipertensi**, **penyakit jantung**, atau **gangguan ginjal berat**. Sementara antihistamin generasi pertama (*CTM*, *Diphenhydramine*, *Promethazine*) dapat memperburuk **pembesaran prostat (BPH)**, **glaukoma**, dan meningkatkan risiko jatuh pada **lansia**. Obat sirup manis juga perlu diwaspadai oleh penderita **diabetes melitus**, dan **Ibuprofen** berbahaya pada **ibu hamil trimester 3** serta penderita **tukak lambung**.
3. **Interaksi dengan obat rutin penyakit kronis:** Pasien yang rutin mengonsumsi obat jantung (*Digoxin*), pengencer darah (*Warfarin*), obat kolesterol (*Simvastatin*), atau obat lambung (*Omeprazole*) berisiko mengalami interaksi obat bila sembarangan menggabungkannya dengan obat batuk-pilek atau herbal.
4. **Kebingungan membaca komposisi & membandingkan harga:** Nama zat aktif di kemasan sering ditulis dalam istilah kimia/farmasi yang sulit dipahami orang awam, dan obat kombinasi bermerek sering kali jauh lebih mahal dibandingkan obat dengan kandungan identik atau obat zat tunggal yang sebenarnya cukup untuk keluhan yang dirasakan.

### Tujuan PharmGuard
PharmGuard hadir untuk membantu masyarakat awam agar:
- **Lebih aman** sebelum membeli dan meminum obat batuk-pilek,
- **Lebih paham** isi kandungan, cara pakai, efek samping, dan pantangan obat dalam bahasa sehari-hari,
- **Lebih hemat** dengan melihat pembanding harga per unit untuk kandungan yang sama, serta
- **Tahu kapan harus berhenti swamedikasi** dan segera berkonsultasi ke apoteker atau dokter.

---

## 2. Mengapa Web Ini Perlu Diseminasi & Validasi Langsung oleh Ahli / Apoteker?

Meskipun PharmGuard dibangun menggunakan standar pengetahuan biomedis internasional dan nasional (PIONAS BPOM, DDInter 2.0, OpenFDA/DailyMed, WHO ATC, ChEBI, Symptom Ontology, AHA, ADA, NHS, FDA, dan AGS Beers Criteria) serta penalaran logika formal (*Knowledge-Based Reasoning*), **diseminasi dan peninjauan langsung oleh apoteker tetap mutlak diperlukan** karena alasan berikut:

1. **Menjamin Kesesuaian Klinis & Praktik Lokal Indonesia:** Apoteker adalah tenaga kesehatan yang paling memahami formulasi obat di apotek Indonesia, kebiasaan pasien, serta pembaruan regulasi BPOM RI. Validasi ahli memastikan setiap aturan kontraindikasi, peringatan efek samping, dan saran substitusi di PharmGuard selaras dengan pedoman pelayanan kefarmasian terkini.
2. **Mengelola Batasan Data & Prinsip Kehati-hatian (Safety-First):**
   - **Prinsip Unknown tidak sama dengan Aman:** Pasangan zat yang belum memiliki data interaksi **tidak pernah diklaim "aman"**, melainkan selalu ditandai **`Unknown` / `Tanya Apoteker`**. Hanya apoteker/dokter yang berwenang menilai keamanan kombinasi tersebut sesuai kondisi klinis individu pasien.
   - **Kondisi kompleks memerlukan evaluasi personal:** Pasien anak usia di bawah 2 tahun, ibu hamil/menyusui, lansia dengan polifarmasi, atau penderita gangguan ginjal/hati berat membutuhkan pertimbangan klinis yang melampaui aturan umum.
   - **Batas data katalog:** Data katalog apotek tidak menyediakan kalkulator dosis pediatrik berbasis berat badan per produk (berat badan ditampilkan sebagai catatan rujukan), dan kadar senyawa aktif pada produk herbal/jamu umumnya tidak terstandar di label kemasan.
3. **Sebagai Alat Bantu Konseling & Umpan Balik Profesional:** Diseminasi ke apoteker menjadikan PharmGuard sebagai media konseling visual cepat (kartu edukasi T5 + bukti rujukan transparan), sekaligus membuka ruang koreksi dan pengayaan aturan klinis sebelum digunakan lebih luas oleh masyarakat.

---

## 3. Lima Tugas Utama (Task T1–T5) yang Bisa Diselesaikan di PharmGuard

| Task | Nama Fitur | Manfaat Utama bagi Pengguna Awam & Apoteker | Contoh Kasus Nyata |
| :--- | :--- | :--- | :--- |
| **T1** | Rekomendasi Terapi Personal & Triase | Menyaring obat berdasarkan gejala, durasi (hari), umur, 16 kondisi khusus, alergi, dan obat rutin; menghasilkan status triase (`Pantau Mandiri` / `Tanya Apoteker` / `Segera ke Dokter`). | Hipertensi + hidung tersumbat memblokir seluruh dekongestan oral; demam 5 hari menghentikan swamedikasi dan merujuk ke dokter. |
| **T2** | Alternatif Lebih Murah & Zat Tunggal | Menemukan produk dengan kandungan zat aktif identik dan satuan sebanding yang lebih murah per unit, plus opsi zat tunggal agar tidak minum zat yang tidak perlu. | Dari *Procold Flu & Batuk*, sistem menampilkan produk identik lebih hemat per kaplet dan alternatif *Paracetamol* tunggal. |
| **T3** | Skrining Keranjang & Obat Rutin | Mendeteksi dobel kandungan zat aktif, dobel kelas terapi (WHO ATC Level-4), interaksi obat (kurasi + DDInter), konflik jadwal makan, dan kontraindikasi. | Keranjang *Procold* + *Sanmol* memicu peringatan dobel *Paracetamol*; *Actifed* + obat rutin *Digoxin* memicu peringatan interaksi *Moderate*. |
| **T4** | Substitusi Aman | Menjelaskan alasan klinis penolakan suatu obat untuk kondisi pasien tertentu, lalu menawarkan produk pengganti yang aman dan tetap menutup keluhan. | *Komix* ditolak pada penderita *BPH* (efek antikolinergik CTM — AGS Beers Criteria); *Ibuprofen* ditolak pada *Ibu Hamil Trimester 3* (FDA/NHS). |
| **T5** | Kartu Edukasi & Explainability | Menampilkan penjelasan bahasa awam tentang indikasi, cara minum, catatan batas umur/BB, pantangan makanan/minuman, risiko alergi silang OpenFDA, dan rujukan sumber bukti ilmiah. | Kartu edukasi *Actifed Merah*, *Komix Jeruk Nipis*, *Sanmol*, *OB Combi*, dan *Siladex* lengkap dengan tautan sumber BPOM/DDInter/DailyMed. |

---

## 4. Panduan Langkah demi Langkah untuk Orang Awam

Anda tidak perlu membuat akun atau login untuk menggunakan PharmGuard.

1. **Buka Situs:** Kunjungi [https://pharmguard-kbr.azurewebsites.net/](https://pharmguard-kbr.azurewebsites.net/) di browser HP atau komputer.
2. **Isi Profil Pasien (Tab `Cek Keluhan` → `01 / Profil pasien`):** Masukkan nama panggilan (opsional), **umur**, **alergi obat**, **obat rutin** (pisahkan dengan koma, mis. `Digoxin, Warfarin`), dan centang **kondisi khusus** bila ada, lalu klik **Simpan**. Data profil hanya tersimpan lokal di browser perangkat Anda (`localStorage`), bukan di server publik.
3. **Pilih Keluhan & Durasi Hari (`02 / Keluhan` — Task T1):** Centang gejala yang dirasakan dan masukkan berapa hari gejala sudah berlangsung. Perhatikan warna status triase:
   - **Hijau (`Pantau Mandiri`):** Keluhan ringan, obat yang tampil relatif aman untuk swamedikasi jangka pendek sesuai aturan pakai.
   - **Kuning (`Tanya Apoteker`):** Ada kehati-hatian khusus (hamil, interaksi moderat, data interaksi belum diketahui, atau kondisi penyerta) — konfirmasikan dulu ke apoteker.
   - **Merah (`Segera ke Dokter`):** Ditemukan tanda bahaya (*Red Flag*), durasi lewat batas aman, usia di bawah 2 tahun, atau kontraindikasi berat — **hentikan swamedikasi dan segera ke dokter/IGD**.
4. **Bandingkan Harga & Cari Pengganti Aman (Tab `Daftar Obat` — Task T2 & T4):** Cari obat berdasarkan nama, zat aktif, atau filter keluhan. Klik kartu obat untuk membuka panel detail di kanan: lihat **Harga lebih murah, kandungan sama (T2)**, **Jangan digabung dengan**, dan **Substitusi aman untuk kondisi khusus (T4)**. Klik **Kembali ke daftar** untuk kembali ke tampilan penuh.
5. **Periksa Keranjang Sebelum Membeli (Tab `Keranjang` — Task T3):** Klik **+ Keranjang** pada obat yang ingin dibeli, lalu buka tab **Keranjang**. Panel kanan akan langsung menampilkan jumlah temuan, status triase akhir, rincian duplikasi/interaksi dengan obat rutin, serta sumber buktinya.
6. **Baca Kartu Edukasi Sebelum Minum Obat (Tab `Edukasi` — Task T5):** Klik **Edukasi** pada obat (atau cari di tab **Edukasi**) untuk membaca cara pakai, pantangan makanan/minuman, risiko alergi silang, dan tanda bahaya.

---

## 5. Kapan Harus Berhenti Swamedikasi & Segera ke Dokter / IGD?

Segera hentikan penggunaan obat bebas dan pergi ke dokter/IGD jika muncul **tanda bahaya (Red Flag)** berikut:
- **Sesak napas** atau napas berbunyi **mengi**,
- **Nyeri dada**,
- **Batuk berdarah**,
- **Urin berwarna gelap pekat seperti teh** (tanda bahaya gangguan hati/otot),
- **Reaksi alergi berat** (bengkak pada bibir/wajah/kelopak mata, biduran luas, pusing hebat),
- **Demam tidak membaik lebih dari 3 hari** atau **batuk menetap lebih dari 5–7 hari**,
- Pasien adalah **bayi / anak usia di bawah 2 tahun**.

---

## 6. Checklist Pengujian & Validasi Sistem (Untuk Apoteker, Penguji, & Tim QA)

Bagian ini digunakan untuk menguji dan memverifikasi seluruh kemampuan sistem baik melalui **Web UI** (`https://pharmguard-kbr.azurewebsites.net` atau `http://127.0.0.1:8000`) maupun **Uji Regresi Otomatis**.

### A. Tab `Cek Keluhan` (Task T1 — Profil, Triase & Saringan Klinis)

| Status | ID | Skenario Uji | Input Profil (`01 / Profil pasien` → klik Simpan) | Input Keluhan (`02 / Keluhan`) | Hasil yang Diharapkan & Aturan Ontologi |
| :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | **U-01** | Dewasa Normal (Batuk Kering) | Umur: `28` | `Batuk kering / tidak berdahak`, Durasi: `2` hari | Triase **Pantau Mandiri**. Top 5 berisi kelas `ObatBatukMurni` (`R-01`), diurutkan dari jumlah zat minimal lalu harga per unit termurah. |
| [ ] | **U-02** | Pasien Anak (4 Tahun) | Umur: `4` | `Batuk berdahak / produktif`, Durasi: `2` hari | Hanya produk sediaan anak/sirup yang lolos; aturan pakai otomatis memakai **dosis anak**. |
| [ ] | **U-03** | Hipertensi Tidak Terkontrol | Umur: `50`, Kondisi: `Hipertensi Tidak Terkontrol` | `Hidung tersumbat`, Durasi: `2` hari | Triase **Tanya Apoteker**. Seluruh dekongestan oral (`_DekongestanProduct` `R-04` & `ProdukDenganPSE` `R-08`: PSE, PE, PPA, Ephedrine, Ethylephedrine) terblokir. |
| [ ] | **U-04** | Hipertensi Terkontrol (AHA) | Umur: `50`, Kondisi: `Hipertensi Terkontrol` | `Hidung tersumbat`, Durasi: `2` hari | Memprioritaskan produk bebas dekongestan atau menampilkan peringatan pemantauan tekanan darah sesuai pedoman **AHA**. |
| [ ] | **U-05** | Ibu Hamil Trimester 1 | Umur: `28`, Kondisi: `Ibu Hamil (Trimester 1)` | `Demam / suhu tubuh meningkat`, Durasi: `1` hari | Triase **Tanya Apoteker**. Ibuprofen & dekongestan oral terblokir; Paracetamol lolos dengan catatan lini pertama **NHS/FDA**. |
| [ ] | **U-06** | Diabetes Melitus (Sediaan Padat) | Umur: `45`, Kondisi: `Diabetes Melitus` | `Batuk kering / tidak berdahak`, Durasi: `2` hari | Peringkat #1 memprioritaskan **tablet/kaplet** di atas sirup manis; jika ada sirup muncul peringatan gula/sukrosa (**ADA/NHS**). |
| [ ] | **U-07** | Alergi Zat Aktif | Umur: `25`, Alergi: `paracetamol` | `Demam / suhu tubuh meningkat`, Durasi: `1` hari | Seluruh produk mengandung `Paracetamol` tersaring keluar. |
| [ ] | **U-08** | Durasi Lewat Batas / Red Flag | Umur: `30` | `Demam` (`5` hari) atau `Sesak napas` / `Batuk berdarah` | Triase **Segera ke Dokter** dan **0 produk OTC direkomendasikan** (swamedikasi dihentikan). |

### B. Tab `Daftar Obat` (Task T2 — Harga Hemat & Task T4 — Substitusi Aman)

| Status | ID | Skenario Uji | Langkah Pengujian di UI | Hasil yang Diharapkan & Aturan Ontologi |
| :--- | :--- | :--- | :--- | :--- |
| [ ] | **U-09** | Tampilan Awal & Expandable Panel | Buka tab `Daftar Obat` tanpa memilih produk | Daftar obat tampil penuh (5 kolom di desktop), panel kanan tersembunyi, `Per halaman` default **Otomatis (15)**. |
| [ ] | **U-10** | Klik Kartu Obat & Adaptif Pagination | Klik kartu `ACTIFED COUGH SIRUP MERAH 120ML` | Kolom kiri menyempit (3 kolom), `Per halaman` otomatis menyesuaikan ke **Otomatis (12)**, panel detail kanan terbuka. Klik **Kembali ke daftar** mengembalikan tampilan penuh. |
| [ ] | **U-11** | T2 — Alternatif Lebih Murah | Buka detail `PROCOLD FLU & BATUK` atau `ACTIFED` | Bagian **Harga lebih murah, kandungan sama** menampilkan produk berzat identik & satuan sebanding yang harga per unitnya lebih rendah. |
| [ ] | **U-12** | T4 — Substitusi BPH + CTM | Pilih `KOMIX JERUK NIPIS`, pilih kondisi `Pembesaran Prostat (BPH)` | Ditolak dengan penjelasan **AGS Beers Criteria** (efek antikolinergik CTM memicu retensi urin akut) + alternatif bebas antihistamin gen-1. |
| [ ] | **U-13** | T4 — Substitusi Hipertensi + PPA | Pilih `ALPARA`, pilih kondisi `Hipertensi Tidak Terkontrol` | Ditolak karena Phenylpropanolamine (`ZAT-032`) + rekomendasi pengganti bebas simpatomimetik. |
| [ ] | **U-14** | T4 — Substitusi Ginjal Berat + PSE | Pilih `ACTIFED PLUS COUGH SUPPRESSANT (MERAH)`, pilih kondisi `Gangguan Ginjal Berat` | Ditolak dengan catatan **eGFR < 50–60 mL/min** (akumulasi Pseudoephedrine) + alternatif aman. |
| [ ] | **U-15** | T4 — Substitusi Ibu Hamil T3 + Ibuprofen | Cari produk mengandung `Ibuprofen`, pilih kondisi `Ibu Hamil (Trimester 3)` | Ditolak dengan peringatan penutupan dini **ductus arteriosus** janin (FDA/NHS) + alternatif aman. |

### C. Tab `Keranjang` (Task T3 — Polifarmasi, Duplikasi & Interaksi Obat)

| Status | ID | Skenario Uji | Persiapan Profil & Keranjang | Hasil yang Diharapkan & Aturan Ontologi |
| :--- | :--- | :--- | :--- | :--- |
| [ ] | **U-16** | Dobel Paracetamol | Tambahkan `PROCOLD FLU & BATUK` + `SANMOL FORTE 650MG` | Terdeteksi **DuplikasiKandungan** (*Paracetamol*, aturan SWRL **R07/R08/R10**). |
| [ ] | **U-17** | Dobel Zat & Kelas ATC | Tambahkan `KOMIX JERUK NIPIS` + `ACTIFED PLUS COUGH SUPPRESSANT (MERAH)` | Terdeteksi **DuplikasiKandungan** (*Dextromethorphan*) dan **DuplikasiKelasATC** (WHO ATC Level-4). |
| [ ] | **U-18** | Interaksi dengan Obat Rutin | Profil `Obat rutin`: `Digoxin` (Simpan) + Keranjang: `ACTIFED PLUS COUGH SUPPRESSANT (MERAH)` | Terdeteksi interaksi **Pseudoephedrine × Digoxin (Moderate)** dengan status **Tanya Apoteker**. |
| [ ] | **U-19** | Prinsip `Unknown ≠ Aman` | Profil `Obat rutin`: `Metformin` (Simpan) + Keranjang: produk ber-`Guaifenesin` | Sistem **tidak mengklaim aman**, tetap memberi peringatan status **Unknown / Tanya Apoteker**. |

### D. Tab `Edukasi` (Task T5 — Kartu Edukasi & Explainability)

| Status | ID | Skenario Uji | Langkah Pengujian | Hasil yang Diharapkan |
| :--- | :--- | :--- | :--- | :--- |
| [ ] | **U-20** | Kartu Edukasi Lengkap | Klik **Edukasi** pada `ACTIFED MERAH`, `KOMIX JERUK NIPIS`, `SANMOL`, `OB COMBI`, atau `SILADEX` | Muncul kartu Markdown lengkap: cara pakai, batas umur/BB rujukan, pantangan makanan/minuman (`R-03`/`R-04`), alergi silang OpenFDA, dan rujukan sumber bukti. |

---

## 7. Uji Regresi Otomatis & Verifikasi API (Untuk Tim Teknis)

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

---

## 8. Pertanyaan Umum (FAQ)

1. **Apakah data kesehatan yang saya isi disimpan di server?** Tidak. Profil pasien dan isi keranjang hanya disimpan di penyimpanan lokal browser (`localStorage`) perangkat Anda sendiri.
2. **Mengapa ada produk yang tulisannya "Harga belum tersedia"?** Data harga diambil dari katalog publik apotek (K24Klik), dan sebagian produk (sekitar 15%) tidak mencantumkan harga di halaman sumber. Produk tersebut tetap bisa dicek komposisi, interaksi, dan edukasinya.
3. **Mengapa PharmGuard sering menyarankan "Tanya Apoteker"?** PharmGuard menerapkan prinsip kehati-hatian klinis. Jika ada kondisi khusus (hamil, lansia, penyakit kronis) atau pasangan obat yang datanya belum tersedia di literatur, sistem tidak akan menebak "aman", melainkan meminta konfirmasi apoteker demi keselamatan Anda.
4. **Bisakah PharmGuard menghitung dosis sirup berdasarkan berat badan anak?** Belum. Katalog produk bebas tidak menyediakan tabel dosis mg/kg per merek. Informasi berat badan minimum (`bb_min`) dan dosis `mg/kg` di kartu edukasi hanya bersifat catatan rujukan umum; untuk dosis anak yang akurat, selalu ikuti takaran kemasan atau tanyakan langsung ke apoteker/dokter anak.
