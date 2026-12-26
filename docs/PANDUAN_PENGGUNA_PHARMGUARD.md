# Panduan Pengguna PharmGuard — Asisten Edukasi & Swamedikasi Batuk-Pilek

**Akses Web:** [https://pharmguard-kbr.azurewebsites.net/](https://pharmguard-kbr.azurewebsites.net/)  
**Pengembang:** Kelompok 4 — Knowledge-Based Reasoning (KBR), Universitas Sebelas Maret (UNS)  
**Basis Pengetahuan:** KB v2.0 (OWL 2 DL $\mathcal{SROIQ(D)}$ + 11 Aturan SWRL • 35 Zat Aktif • 429 Produk Katalog Apotek Indonesia)

> **Catatan Penting:** PharmGuard adalah **alat bantu edukasi dan penyaring awal** untuk membantu masyarakat memahami obat batuk-pilek yang dijual bebas. PharmGuard **bukan alat diagnosis medis**, **bukan resep dokter**, dan **tidak menggantikan peran apoteker maupun dokter**.

---

## 1. Mengapa PharmGuard Ada? (Latar Belakang & Tujuan)

Di Indonesia, masyarakat sangat sering melakukan **swamedikasi** (membeli obat bebas atau obat bebas terbatas sendiri di apotek/minimarket) saat mengalami batuk, pilek, hidung tersumbat, atau demam. Namun di balik kemudahan itu, ada risiko keselamatan yang sering tidak disadari orang awam:

1. **Overdosis tersembunyi akibat dobel zat aktif:** Banyak merek obat flu dan obat demam berbeda ternyata sama-sama mengandung **Paracetamol** atau **Dextromethorphan**. Jika diminum bersamaan, dosis harian bisa melewati batas aman.
2. **Obat bebas yang berbahaya bagi penyakit penyerta:** Obat flu yang mengandung dekongestan (seperti *Pseudoephedrine*, *Phenylpropanolamine/PPA*, *Phenylephrine*, *Ephedrine*) dapat memicu lonjakan tekanan darah dan jantung berdebar pada penderita **hipertensi** atau **penyakit jantung**. Sementara antihistamin generasi pertama (*CTM*, *Diphenhydramine*, *Promethazine*) dapat memperburuk **pembesaran prostat (BPH)**, **glaukoma**, dan meningkatkan risiko jatuh pada **lansia**.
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

Meskipun PharmGuard dibangun menggunakan standar pengetahuan biomedis internasional dan nasional (PIONAS BPOM, DDInter 2.0, OpenFDA/DailyMed, WHO ATC, ChEBI, Symptom Ontology) serta penalaran logika formal (*Knowledge-Based Reasoning*), **diseminasi dan peninjauan langsung oleh apoteker tetap mutlak diperlukan** karena beberapa alasan mendasar:

1. **Menjamin Kesesuaian Klinis & Praktik Lokal Indonesia**
   - Apoteker adalah tenaga kesehatan yang paling memahami realitas formulasi obat di apotek Indonesia, pola kebiasaan pasien, serta pembaruan regulasi BPOM RI (misalnya batas dosis *Phenylpropanolamine* atau status golongan obat).
   - Validasi ahli memastikan setiap aturan kontraindikasi, peringatan efek samping, dan saran substitusi di PharmGuard selaras dengan pedoman pelayanan kefarmasian terkini.
2. **Mengelola Batasan Data & Prinsip Kehati-hatian (*Safety-First*)**
   - **Tidak semua pasangan obat sudah diteliti:** Di PharmGuard, pasangan zat yang belum memiliki data interaksi **tidak pernah diklaim "aman"**, melainkan selalu ditandai sebagai **`Tidak Diketahui` → *Tanya Apoteker***. Hanya apoteker/dokter yang berwenang menilai keamanan kombinasi tersebut sesuai kondisi klinis individu pasien.
   - **Kondisi kompleks tidak bisa disamaratakan:** Pasien anak usia $< 2$ tahun, ibu hamil/menyusui, lansia dengan banyak obat rutin (*polifarmasi*), atau penderita gangguan ginjal/hati berat memerlukan penilaian klinis personal yang melampaui aturan umum.
   - **Batas data katalog:** Data katalog apotek tidak menyediakan kalkulator dosis pediatrik berbasis berat badan per produk (berat badan hanya ditampilkan sebagai catatan rujukan), dan kadar senyawa aktif pada produk herbal/jamu umumnya tidak terstandar di label kemasan.
3. **Sebagai Alat Bantu Konseling & Edukasi Pasien di Apotek**
   - Diseminasi ke apoteker membuka peluang agar PharmGuard bukan sekadar aplikasi mandiri untuk pasien, melainkan **alat bantu visual bagi apoteker** saat menjelaskan alasan kenapa suatu obat ditolak, interaksi apa yang terjadi, dan sumber rujukannya (kartu edukasi T5).
   - Masukan dari apoteker saat diseminasi sangat berharga untuk mengoreksi celah kurasi, menambah zat aktif baru, dan menyempurnakan bahasa edukasi agar mudah dipahami masyarakat luas.

---

## 3. Lima Tugas Utama (Task) yang Bisa Diselesaikan di PharmGuard

PharmGuard dirancang untuk menyelesaikan **5 kebutuhan praktis** masyarakat saat menghadapi keluhan batuk-pilek:

### Task 1 — Rekomendasi Obat Sesuai Kondisi Pribadi
Membantu menyaring pilihan obat batuk-pilek berdasarkan **keluhan**, **lama keluhan (hari)**, **umur**, **penyakit penyerta**, **alergi**, dan **obat rutin**.
- **Contoh:** Pasien umur 50 tahun dengan *Hipertensi Tidak Terkontrol* memilih keluhan *Hidung tersumbat* → sistem otomatis memblokir seluruh obat ber-dekongestan oral (*Pseudoephedrine, PPA, Phenylephrine, Ephedrine*) dan menyarankan konsultasi apoteker.
- **Contoh batas durasi:** Jika memilih *Demam* yang sudah berlangsung **5 hari** (melewati batas swamedikasi 3 hari) → sistem menghentikan rekomendasi obat bebas dan langsung menampilkan status **`Segera ke Dokter`**.

### Task 2 — Pembanding Harga & Alternatif Lebih Hemat
Membantu menemukan produk lain yang **kandungan zat aktifnya sama persis** tetapi **lebih murah per unit** (per tablet, per mL, atau per sachet), serta menampilkan alternatif **zat tunggal** (mono-kandungan) agar pasien tidak membayar atau meminum zat tambahan yang tidak dibutuhkan.
- **Contoh:** Saat memilih *Procold Flu & Batuk*, sistem menampilkan produk berkandungan identik yang lebih hemat per kaplet sekaligus alternatif *Paracetamol* tunggal yang lebih murah.

### Task 3 — Skrining Keranjang Obat & Obat Rutin
Memeriksa seluruh obat yang dimasukkan ke keranjang bersama obat rutin dan kondisi pasien untuk mendeteksi:
- **Dobel kandungan zat aktif** (mis. dua merek berbeda sama-sama mengandung *Paracetamol* atau *Dextromethorphan*),
- **Dobel kelas terapi** (mis. dua antihistamin H1 sekaligus),
- **Interaksi obat** (dengan label tingkat risiko: *Major*, *Moderate*, atau *Tidak Diketahui*),
- **Konflik jadwal makan** (obat yang harus sebelum makan vs sesudah makan), dan
- **Kontraindikasi terhadap penyakit penyerta**.

### Task 4 — Substitusi Aman untuk Kondisi Khusus
Jika pasien sudah telanjur memilih atau memegang suatu produk, fitur ini membantu mengecek apakah produk tersebut bermasalah untuk kondisi tertentu (mis. *Hipertensi*, *BPH/Prostat*, *Tukak Lambung*, *Glaukoma*, *Lansia*), menjelaskan **alasan penolakannya**, lalu mencarikan **obat pengganti yang aman** yang tetap menutupi keluhan pasien.
- **Contoh:** *Actifed Merah* pada penderita *Hipertensi* → ditolak karena *Pseudoephedrine*, lalu ditawarkan alternatif tanpa dekongestan. *Proris (Ibuprofen)* pada penderita *Tukak Lambung* → ditolak karena risiko iritasi lambung, lalu ditawarkan alternatif berbasis *Paracetamol*.

### Task 5 — Kartu Edukasi Obat & Rantai Bukti (*Explainability*)
Menyajikan ringkasan obat dalam **bahasa awam yang terstruktur**, meliputi:
- Untuk keluhan apa obat tersebut digunakan,
- Cara pakai & batas aman harian per zat aktif (termasuk catatan batas umur/berat badan),
- Pantangan makanan/minuman (mis. hindari alkohol atau kafein berlebih),
- Peringatan efek samping (mengantuk berat, jantung berdebar) & risiko alergi silang,
- **Sumber rujukan resmi** (BPOM PIONAS, DDInter 2.0, DailyMed/OpenFDA) serta pemisahan yang jelas antara *kesimpulan aturan sistem* vs *data kurasi*.

---

## 4. Panduan Langkah demi Langkah untuk Orang Awam

Anda tidak perlu membuat akun atau login untuk menggunakan PharmGuard. Ikuti 6 langkah sederhana berikut:

### Langkah 1 — Buka Situs PharmGuard
Buka browser di HP atau komputer, lalu kunjungi:  
**[https://pharmguard-kbr.azurewebsites.net/](https://pharmguard-kbr.azurewebsites.net/)**

### Langkah 2 — Isi Profil Pasien (Cukup Sekali)
Di halaman awal (**Katalog**), isi bagian **01 / Profil pasien**:
- **Nama panggilan** *(opsional)*
- **Umur** (sangat penting agar obat dewasa tidak disarankan untuk anak, dan anak $< 2$ tahun otomatis diarahkan ke dokter)
- **Alergi obat** *(jika ada, pisahkan dengan koma, mis. `paracetamol, ibuprofen`)*
- **Obat rutin yang sedang diminum** *(jika ada, mis. `Digoxin, Warfarin, Simvastatin`)*
- **Kondisi khusus** *(centang jika memiliki Hipertensi, Hamil, Menyusui, BPH, Tukak Lambung, Glaukoma, Lansia $\ge 65$ tahun, dll.)*

> *Privasi terjaga:* Data profil ini hanya disimpan sementara di browser perangkat Anda sendiri (`localStorage`), bukan dikirim ke database publik.

### Langkah 3 — Pilih Keluhan & Lama Berlangsung (Task 1)
Di bagian **02 / Rekomendasi**:
1. Centang keluhan yang dirasakan (mis. *Batuk kering*, *Batuk berdahak*, *Hidung tersumbat*, *Pilek*, *Demam*).
2. Isi kolom **"Sudah berlangsung berapa hari?"**.
3. Sistem akan langsung menampilkan **status triase** dan daftar obat yang lolos saringan profil beserta **aturan pakai & peringatannya**:
   - **Hijau (`Pantau Mandiri`):** Keluhan ringan dan produk yang tampil relatif aman untuk swamedikasi jangka pendek sesuai aturan pakai.
   - **Kuning (`Tanya Apoteker`):** Ada kehati-hatian khusus (mis. kehamilan, interaksi moderat, data interaksi belum diketahui, atau kondisi tertentu) — konfirmasikan dulu ke apoteker sebelum membeli.
   - **Merah (`Segera ke Dokter`):** Ditemukan tanda bahaya (*Red Flag*), durasi gejala melebihi batas aman, usia $< 2$ tahun, atau interaksi/kontraindikasi berat — **jangan swamedikasi, segera periksa ke dokter/fasilitas kesehatan**.

### Langkah 4 — Bandingkan Harga & Cari Pengganti Aman (Task 2 & Task 4)
Buka menu **Daftar Obat** di bagian atas (atau klik tombol **Bandingkan** pada salah satu obat):
1. Anda dapat mencari obat berdasarkan nama merek, zat aktif, atau filter keluhan.
2. Klik **Bandingkan** pada kartu obat untuk membuka panel detail di sebelah kanan:
   - **Harga lebih murah, kandungan sama (T2):** melihat alternatif lebih hemat serta opsi zat tunggal.
   - **Jangan digabung dengan:** daftar zat/obat lain yang berisiko interaksi atau duplikasi.
   - **Substitusi aman untuk kondisi khusus (T4):** pilih kondisi pasien (otomatis terisi jika sudah dicentang di profil) untuk mengecek apakah obat tersebut aman atau perlu diganti dengan alternatif lain.

### Langkah 5 — Periksa Keranjang Sebelum Membeli (Task 3)
1. Klik **+ Keranjang** pada semua obat yang rencananya ingin dibeli atau sedang diminum bersamaan.
2. Buka menu **Keranjang** di navigasi atas.
3. Di sisi kanan akan tampil hasil pemeriksaan otomatis: jumlah temuan, status triase akhir, rincian masalah (dobel zat, dobel kelas terapi, interaksi dengan obat rutin, kontraindikasi), serta sumber rujukannya.

### Langkah 6 — Baca Kartu Edukasi Sebelum Minum Obat (Task 5)
Klik **Edukasi** pada kartu obat (atau buka menu **Edukasi** lalu ketik nama obat). Bacalah bagian **Cara Pakai**, **Pantangan Makanan/Minuman**, **Peringatan Efek Samping & Alergi**, dan **Kapan Harus Berhenti** sebelum mengonsumsi obat.

---

## 5. Kapan Harus Langsung Berhenti & Segera ke Dokter / IGD?

Segera hentikan swamedikasi dan pergi ke dokter atau IGD apabila muncul salah satu **tanda bahaya (*Red Flag*)** berikut:
- **Sesak napas** atau napas berbunyi **mengi**,
- **Nyeri dada**,
- **Batuk berdarah**,
- **Urin berwarna gelap pekat seperti teh** (tanda bahaya gangguan hati/otot),
- **Reaksi alergi berat** (bengkak pada bibir/wajah/kelopak mata, biduran luas, pusing hebat),
- **Demam tidak membaik $> 3$ hari** atau **batuk menetap $> 5$–$7$ hari**,
- Pasien adalah **bayi / anak usia di bawah 2 tahun**.

---

## 6. Pertanyaan Umum (FAQ)

**1. Apakah data kesehatan yang saya isi disimpan di server?**  
Tidak. Profil pasien dan isi keranjang hanya disimpan di penyimpanan lokal browser (`localStorage`) perangkat Anda sendiri.

**2. Mengapa ada produk yang tulisannya *"Harga belum tersedia"*?**  
Data harga diambil dari katalog publik apotek (K24Klik), dan sebagian produk (sekitar 15%) memang tidak mencantumkan harga di halaman sumber. Produk tersebut tetap bisa dicek komposisi, interaksi, dan edukasinya.

**3. Mengapa PharmGuard sering menyarankan *"Tanya Apoteker"*?**  
PharmGuard menerapkan prinsip **kehati-hatian klinis**. Jika ada kondisi khusus (seperti hamil, lansia, penyakit kronis) atau pasangan obat yang datanya belum tersedia di literatur, sistem tidak akan menebak "aman", melainkan meminta konfirmasi apoteker demi keselamatan Anda.

**4. Bisakah PharmGuard menghitung dosis sirup berdasarkan berat badan anak?**  
Belum. Katalog produk bebas tidak menyediakan tabel dosis mg/kg per merek. Informasi berat badan minimum (`bb_min`) dan dosis `mg/kg` di kartu edukasi hanya bersifat catatan rujukan umum; untuk dosis anak yang akurat, selalu ikuti takaran kemasan atau tanyakan langsung ke apoteker/dokter anak.
