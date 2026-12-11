import { useEffect, useRef, useState } from 'react'
import { api } from '../lib/api'
import { humanizeConditions, triageLabel } from '../lib/format'
import { profileAge, splitList } from '../lib/storage'
import type { Meta, Profile, T1Response } from '../types'
import ProfileCard from './ProfileCard'
import ProductRow from './ProductRow'

interface Props {
  active: boolean
  meta: Meta
  profile: Profile
  savedAt: string
  onProfileChange: (profile: Profile) => void
  onAddToCart: (slug: string) => void
  onEducation: (slug: string) => void
  onOpenList: () => void
  onOpenProduct: (slug: string) => void
}

export default function CatalogView({
  active,
  meta,
  profile,
  savedAt,
  onProfileChange,
  onAddToCart,
  onEducation,
  onOpenList,
  onOpenProduct,
}: Props) {
  const [symptoms, setSymptoms] = useState<string[]>([])
  const [duration, setDuration] = useState(2)
  const [rec, setRec] = useState<T1Response | null>(null)
  const [recLoading, setRecLoading] = useState(false)
  const recToken = useRef(0)

  useEffect(() => {
    if (!symptoms.length) {
      setRec(null)
      setRecLoading(false)
      return
    }
    const token = ++recToken.current
    setRecLoading(true)
    const timer = window.setTimeout(() => {
      api
        .t1({
          gejala_ids: symptoms,
          durasi_hari: Math.max(1, duration),
          umur_tahun: profileAge(profile),
          kondisi: profile.kondisi,
          obat_rutin: splitList(profile.rutin),
          alergi_keywords: splitList(profile.alergi),
          top_n: 6,
        })
        .then((data) => {
          if (token === recToken.current) setRec(data)
        })
        .catch(() => {
          if (token === recToken.current) setRec(null)
        })
        .finally(() => {
          if (token === recToken.current) setRecLoading(false)
        })
    }, 250)
    return () => window.clearTimeout(timer)
  }, [symptoms, duration, profile])

  function toggleSymptom(id: string, checked: boolean) {
    setSymptoms((current) => (checked ? [...current, id] : current.filter((item) => item !== id)))
  }

  return (
    <section className={`view${active ? ' active' : ''}`} aria-labelledby="title-katalog">
      <div className="layout">
        <div>
          <ProfileCard meta={meta} profile={profile} savedAt={savedAt} onChange={onProfileChange} />

          <section className="card" aria-labelledby="title-katalog">
            <div className="section-head" style={{ marginBottom: 10 }}>
              <div>
                <div className="eyebrow">02 / Rekomendasi</div>
                <h2 className="section-title" id="title-katalog">Apa yang kamu rasakan?</h2>
              </div>
              <p className="section-hint">Disaring menurut profil tersimpan</p>
            </div>
            <div className="chips">
              {meta.symptoms.map((symptom) => (
                <label className={`chip${symptom.kategori === 'GejalaRedFlag' ? ' redflag' : ''}`} key={symptom.id}>
                  <input
                    type="checkbox"
                    value={symptom.id}
                    checked={symptoms.includes(symptom.id)}
                    onChange={(event) => toggleSymptom(symptom.id, event.target.checked)}
                  />
                  <span>{symptom.label}</span>
                </label>
              ))}
            </div>
            <div className="field" style={{ marginTop: 12, maxWidth: 220 }}>
              <label className="field-label" htmlFor="t1-durasi">Sudah berlangsung berapa hari?</label>
              <input
                id="t1-durasi"
                className="input"
                type="number"
                min={1}
                max={30}
                value={duration}
                onChange={(event) => setDuration(Math.max(1, Number(event.target.value) || 1))}
              />
            </div>
            <div className="actions">
              <button className="secondary" type="button" onClick={() => { setSymptoms([]); setDuration(2) }}>Reset keluhan</button>
              <button className="secondary" type="button" onClick={onOpenList}>Daftar semua obat</button>
            </div>
          </section>

          {symptoms.length > 0 && (
            <section className="card" aria-live="polite">
              <h3>Rekomendasi untuk profilmu</h3>
              <p className="card-lead">
                {recLoading || !rec
                  ? 'Memeriksa kecocokan dengan profil…'
                  : `${rec.rekomendasi_produk.length} pilihan · status `}
                {!recLoading && rec && (
                  <span className={`badge ${rec.triase}`}>{triageLabel[rec.triase] ?? rec.triase}</span>
                )}
              </p>
              {!recLoading && rec?.peringatan.length ? (
                <div className="warn">
                  {rec.peringatan.map((warning) => (
                    <div key={warning}>{humanizeConditions(warning, meta.kondisi_list)}</div>
                  ))}
                </div>
              ) : null}
              {!recLoading && rec ? (
                rec.rekomendasi_produk.length ? (
                  rec.rekomendasi_produk.map((product) => (
                    <ProductRow
                      key={product.slug}
                      product={product}
                      recommended
                      onSelect={onOpenProduct}
                      onAdd={onAddToCart}
                      onEducation={onEducation}
                    />
                  ))
                ) : (
                  <div className="empty">
                    <div>Tidak ada obat yang lolos saringan profil. Ikuti status triase di atas.</div>
                  </div>
                )
              ) : null}
            </section>
          )}
        </div>

        <aside className="card">
          <h3>Langkah berikutnya</h3>
          <p className="card-lead">Rekomendasi di atas sudah memakai profil. Untuk membandingkan harga dan melihat larangan kombinasi, buka daftar obat.</p>
          <div className="actions">
            <button className="primary" type="button" onClick={onOpenList}>Buka daftar obat</button>
          </div>
          <div className="group-title">Yang tersimpan</div>
          <div className="empty" style={{ minHeight: 90 }}>
            <div>
              {profile.kondisi.length || profile.alergi || profile.rutin || profile.umur
                ? 'Profil aktif dipakai setiap kali memeriksa rekomendasi dan keranjang.'
                : 'Isi umur, kondisi, alergi, atau obat rutin agar saringan lebih tepat.'}
            </div>
          </div>
        </aside>
      </div>
    </section>
  )
}
