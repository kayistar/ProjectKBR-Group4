# Referensi Web Design UI — ProjectKBR-Group4 (Swamedikasi & Interaksi Obat KB v2.0)

Dokumen ini merangkum arah desain antarmuka (*UI Design Reference*) untuk **Sistem Pendukung Keputusan Swamedikasi & Interaksi Obat Batuk-Pilek (KB v2.0)** dengan mengadaptasi 3 referensi visual (Spatial Glassmorphism Bento Dashboard, Warm/Cool Apple-Inspired Hero Frame, dan Tactile Soft-Glass Product Sections) ke kebutuhan domain klinis T1–T5.

---

## 1. Adaptasi 3 Referensi Visual ke Domain Klinis KBR

| Elemen Referensi | Sumber | Penerapan di `ProjectKBR-Group4` |
| :--- | :--- | :--- |
| **Spatial Glassmorphism & Dark Contrast KPI Cards** | Referensi 1 | Grid Bento untuk dashboard metrik KB v2.0 (`345+ Produk`, `31 Zat Aktif`, `11 Aturan SWRL`, `65 Interaksi`) dan kartu **Triase Klinis** (`Pantau`, `TanyaApoteker`, `SegeraKeDokter`) menggunakan *deep navy translucent card* agar kontras tinggi dan langsung terbaca. |
| **Floating Pearl Window Frame & Split Hero** | Referensi 2 | Bingkai utama bergaya *macOS / VisionOS frosted window* dengan *Hero Section* di bagian atas: tipografi tegas di kiri, CTA pill utama, serta kartu gradien biru-violet & pastel di kanan untuk ringkasan skrining cepat. |
| **Tactile Soft Pills & Multi-Section Flow** | Referensi 3 | Pemilihan gejala (`SYMP`), kondisi penyerta (`hipertensi`, `BPH`, `hamil`, dll.), dan preset skenario menggunakan *tactile pill chips* dengan bayangan lembut (*soft clay/glass*), serta pemisahan visual yang bersih antar alur **T1 → T5**. |

---

## 2. Sistem Warna (*Color Tokens*)

### Latar & Permukaan (*Surfaces & Glass*)
- **Backdrop Mesh**: Gradien lembut `#E8EEF9` → `#F4F6FB` → `#EAE6F8` dengan aksen *iridescent orb* (`#93C5FD`, `#C4B5FD`, `#FBCFE8`, blur `90px`).
- **Frosted Light Card**: `rgba(255, 255, 255, 0.72)` + `backdrop-filter: blur(20px)`, border `1px solid rgba(255, 255, 255, 0.85)`.
- **Deep Navy Accent Card** *(untuk KPI & Status Triase)*: `rgba(20, 27, 58, 0.90)` + `backdrop-filter: blur(20px)`, teks `#F8FAFC`, label sekunder `#94A3B8`.

### Aksen & Gradien Utama
- **Primary Indigo-Blue**: `#3B5BDB` → `#6366F1` (tombol aksi, active tab, grafik area).
- **Cyan / Mint Accent**: `#06B6D4` / `#2DD4BF` (indikator efisiensi harga T2 & radial progress).
- **Iridescent Hero Card**: `linear-gradient(135deg, #FBCFE8 0%, #DDD6FE 48%, #93C5FD 100%)`.

### Warna Semantik Triase Klinis (WCAG AA)
- **Pantau (Aman)**: `#10B981` (background lembut `rgba(16, 185, 129, 0.14)`, teks `#065F46` di mode terang / `#6EE7B7` di mode gelap).
- **TanyaApoteker (Perlu Konfirmasi / `InteraksiUnknown`)**: `#F59E0B` (background `rgba(245, 158, 11, 0.16)`, teks `#92400E` / `#FCD34D`).
- **SegeraKeDokter (Red Flag / Kontraindikasi Keras)**: `#EF4444` (background `rgba(239, 68, 68, 0.16)`, teks `#991B1B` / `#FCA5A5`).

---

## 3. Tipografi & Skala

- **Display & UI Sans**: `Plus Jakarta Sans` (atau `Inter` / `system-ui`), bobot `700` untuk judul hero (`2.25rem–2.75rem`, `letter-spacing: -0.03em`), `600` untuk judul kartu (`1rem–1.125rem`).
- **Monospace Klinis / Data**: `JetBrains Mono` untuk kode `SYMP`, kode ATC, harga per unit (`Rp/mL`, `Rp/tab`), dan nama aturan SWRL (`SWRL-R07`, `R-08`).
- **Border Radius**: `28px` (window frame), `20px` (bento card), `14px` (input & sub-card), `999px` (pill chips & CTA).

---

## 4. Pemetaan Komponen UI per Task (T1–T5)

1. **T1 — Rekomendasi Terapi Personal**:
   - *Left/Top*: Tactile symptom pills (membedakan gejala biasa vs `GejalaRedFlag` dengan border coral halus) + kondisi khusus + input umur, durasi, obat rutin, alergi.
   - *Right/Output*: Deep Navy Triage Card (badge `Pantau`/`TanyaApoteker`/`SegeraKeDokter` + ring skor keamanan) + 1–3 Frosted Product Cards berisi aturan pakai per zat aktif.
2. **T2 — Alternatif Lebih Murah**:
   - Kartu produk awal + bar perbandingan harga/unit visual (membandingkan `Rp/unit` produk awal vs alternatif identik & mono-kandungan) dengan badge persentase hemat.
3. **T3 — Skrining Keranjang & Obat Rutin**:
   - Slot keranjang interaktif + daftar obat rutin; hasil skrining menampilkan kartu peringatan terstruktur (`DuplikasiKandungan`, `DuplikasiKelasATC`, `InteraksiObat`, `InteraksiUnknown`) beserta sumber bukti.
4. **T4 — Substitusi Aman**:
   - Kartu *Before → After*: produk yang ditolak (beserta alasan kontraindikasi) di sebelah kiri, dan kartu alternatif aman yang tetap mencakup keluhan pasien di sebelah kanan.
5. **T5 — Kartu Edukasi & Explainability**:
   - Mengganti tampilan `<pre>` Markdown mentah menjadi **Kartu Edukasi Terstruktur** (Aturan Pakai, Batas BB/Umur, Pantangan & Alergi Silang OpenFDA, Rantai Bukti `SumberBukti`, serta pemisahan jelas antara *Inferensi Aturan SWRL/OWL* vs *Data Kurasi*).

---

## 5. Pratinjau Interaktif

Buka berkas [`ui/design_reference.html`](../ui/design_reference.html) di browser untuk melihat prototipe referensi UI interaktif lengkap (mendukung pratinjau data contoh secara langsung *offline* maupun terhubung ke API `app.py` jika dijalankan lewat server lokal).
