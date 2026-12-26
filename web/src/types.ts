export interface MetaProduct {
  slug: string
  nama: string
  komposisi: string
  harga_rp: number | null
  golongan: string
  kemasan: string
  zat: string[]
  indikasi: string[]
  harga_per_unit: number | null
  satuan_unit: string
  image_url?: string
}

export interface Symptom {
  id: string
  label: string
  kategori: string
}

export interface Zat {
  id: string
  nama: string
  kategori: string
  peran?: string
}

export interface AlergiOption {
  value: string
  label: string
  detail?: string
}

export interface Kondisi {
  id: string
  label: string
}

export interface Meta {
  products: MetaProduct[]
  symptoms: Symptom[]
  zat_list: Zat[]
  alergi_options?: AlergiOption[]
  kondisi_list: Kondisi[]
}

export type Gender = '' | 'L' | 'P'

export interface Profile {
  jenis_kelamin: Gender
  umur: string
  alergi: string
  rutin: string
  kondisi: string[]
}

export interface AturanPakai {
  zat: string
  dosis: string
  frekuensi: string
  waktu_minum: string
  maks_hari: string
  sumber: string
}

export interface RecProduct {
  slug: string
  nama: string
  komposisi: string
  harga_rp: number | null
  harga_per_unit: number | null
  satuan_unit: string
  aturan_pakai_per_zat: AturanPakai[]
  peringatan_produk: string[]
  image_url?: string
}

export interface T1Response {
  triase: 'Pantau' | 'TanyaApoteker' | 'SegeraKeDokter'
  peringatan: string[]
  rekomendasi_produk: RecProduct[]
}

export interface AltProduct {
  slug: string
  nama: string
  harga_rp: number | null
  kemasan?: string
  harga_per_unit: number
  satuan_unit: string
  hemat_per_unit_rp?: number | null
}

export interface MonoAlt {
  slug: string
  nama: string
  zat_tunggal: string
  harga_rp: number | null
  kemasan?: string
  harga_per_unit: number
  satuan_unit: string
  gejala_tercakup: string[]
}

export interface T2Response {
  produk_awal: {
    nama: string
    zids: string[]
    harga_rp: number | null
    harga_per_unit: number | null
    satuan_unit: string
    kemasan: string
  }
  alternatif_lebih_murah: AltProduct[]
  alternatif_mono_kandungan: MonoAlt[]
}

export interface Issue {
  jenis: string
  pasangan?: string
  detail: string
  rekomendasi?: string
  aksi: string
  sumber: string
  status_data?: string
}

export interface T3Response {
  keranjang: string[]
  triase_akhir: string
  jumlah_masalah: number
  masalah: Issue[]
}

export interface PartnerInteraction {
  level: string
  tindak_lanjut: string
  zat: string
  zat_lain: string
  efek: string
  rekomendasi: string
  sumber: string
  contoh_produk: string[]
}

export interface PartnerDuplicate {
  slug: string
  nama: string
  harga_rp: number | null
  zat_bersama: string[]
}

export interface PartnerSameClass {
  slug: string
  nama: string
  atc4: string[]
  harga_rp: number | null
}

export interface PartnerResponse {
  produk: { slug: string; nama: string; zat: string[] }
  interaksi: PartnerInteraction[]
  duplikat_kandungan: PartnerDuplicate[]
  sekelas_atc: PartnerSameClass[]
}

export interface T4Alternative {
  slug?: string
  nama: string
  komposisi: string
  harga_rp: number | null
  harga_per_unit: number | null
  satuan_unit: string
  gejala_tercakup: string[]
  image_url?: string
}

export interface T4Response {
  produk_awal: string
  kondisi_pasien: string
  alasan_penolakan: string[]
  alternatif_aman: T4Alternative[]
}

export type View = 'beranda' | 'katalog' | 'daftar' | 'keranjang' | 'edukasi'
