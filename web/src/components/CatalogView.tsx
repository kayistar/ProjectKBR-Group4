import { humanizeConditions, triageLabel } from '../lib/format'
import type { Meta, Profile, T1Response } from '../types'
import ProfileCard from './ProfileCard'

interface Props {
  active: boolean
  meta: Meta
  profile: Profile
  savedAt: string
  symptoms: string[]
  duration: number
  rec: T1Response | null
  recLoading: boolean
  onProfileChange: (profile: Profile) => void
  onSymptomsChange: (symptoms: string[]) => void
  onDurationChange: (duration: number) => void
  onOpenList: () => void
}

export default function CatalogView({
  active,
  meta,
  profile,
  savedAt,
  symptoms,
  duration,
  rec,
  recLoading,
  onProfileChange,
  onSymptomsChange,
  onDurationChange,
  onOpenList,
}: Props) {
  function toggleSymptom(id: string, checked: boolean) {
    onSymptomsChange(checked ? [...symptoms, id] : symptoms.filter((item) => item !== id))
  }

  return (
    <section className={`view${active ? ' active' : ''}`} aria-labelledby="title-katalog">
      <ProfileCard meta={meta} profile={profile} savedAt={savedAt} onChange={onProfileChange} />

      <div className="layout">
        <section className="card" id="catalog-card" aria-labelledby="title-katalog">
          <div className="section-head" style={{ marginBottom: 10 }}>
            <div>
              <div className="eyebrow">02 / Keluhan</div>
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
              onChange={(event) => onDurationChange(Math.max(1, Number(event.target.value) || 1))}
            />
          </div>
          <div className="actions">
            <button className="secondary" type="button" onClick={() => { onSymptomsChange([]); onDurationChange(2) }}>Reset keluhan</button>
          </div>
        </section>

        <section className="card sticky-rail" aria-live="polite">
          <div className="section-head" style={{ marginBottom: 10 }}>
            <div>
              <div className="eyebrow">03 / Hasil &amp; Aksi</div>
              <h2 className="section-title">Rekomendasi obat</h2>
            </div>
            {!recLoading && rec && symptoms.length > 0 && (
              <span className={`badge ${rec.triase}`}>{triageLabel[rec.triase] ?? rec.triase}</span>
            )}
          </div>

          {!symptoms.length ? (
            <>
              <div className="empty" style={{ minHeight: 130 }}>
                <div>
                  <div className="empty-mark">Rx</div>
                  Pilih keluhan di sebelah kiri, lalu klik tombol di bawah untuk melihat Top 5 rekomendasi obat di katalog.
                </div>
              </div>
              <div className="actions">
                <button className="secondary" type="button" onClick={onOpenList}>Lihat semua obat di katalog</button>
              </div>
            </>
          ) : (
            <>
              <p className="card-lead">
                {recLoading || !rec
                  ? 'Memeriksa kecocokan dengan profil…'
                  : rec.rekomendasi_produk.length
                    ? `Top ${rec.rekomendasi_produk.length} rekomendasi siap dilihat di halaman Daftar Obat.`
                    : 'Tidak ada obat bebas yang disarankan untuk kondisi ini.'}
              </p>
              {!recLoading && rec?.peringatan.length ? (
                <div className="warn" style={{ marginBottom: 12 }}>
                  {rec.peringatan.slice(0, 2).map((warning) => (
                    <div key={warning}>{humanizeConditions(warning, meta.kondisi_list)}</div>
                  ))}
                </div>
              ) : null}
              <div className="actions">
                <button className="primary" type="button" onClick={onOpenList} disabled={recLoading}>
                  Lihat rekomendasi obat →
                </button>
              </div>
            </>
          )}
        </section>
      </div>
    </section>
  )
}
