import type { Kondisi } from '../types'

export const triageLabel: Record<string, string> = {
  Pantau: 'Pantau Mandiri',
  TanyaApoteker: 'Tanya Apoteker',
  SegeraKeDokter: 'Segera ke Dokter',
}

const ISSUE_LABELS: Record<string, string> = {
  DuplikasiKandungan: 'Duplikasi Kandungan',
  DuplikasiKelasATC: 'Duplikasi Kelas Terapi (ATC-4)',
  InteraksiMajor: 'Interaksi Major',
  InteraksiModerate: 'Interaksi Moderate',
  InteraksiMinor: 'Interaksi Minor',
  InteraksiUnknown: 'Interaksi Belum Diketahui',
  KonflikJadwalMakan: 'Konflik Jadwal Makan',
  KontraindikasiKondisi: 'Kontraindikasi Kondisi',
  PeringatanKondisi: 'Perlu Kehati-hatian',
}

export function money(value: number | null | undefined): string {
  return value == null ? 'Harga belum tersedia' : `Rp${Number(value).toLocaleString('id-ID')}`
}

export function human(kind: string): string {
  if (ISSUE_LABELS[kind]) return ISSUE_LABELS[kind]
  return kind.replace(/([a-z])([A-Z])/g, '$1 $2')
}

export function humanizeConditions(text: string, kondisiList: Kondisi[]): string {
  let out = text
  for (const item of kondisiList) {
    if (out.includes(item.id)) {
      out = out.split(item.id).join(item.label)
    }
  }
  return out
}
