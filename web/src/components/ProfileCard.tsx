import { useEffect, useMemo, useState } from 'react'
import type { Meta, Profile } from '../types'

interface Props {
  meta: Meta
  profile: Profile
  savedAt: string
  onChange: (profile: Profile) => void
}

function sameProfile(a: Profile, b: Profile): boolean {
  return (
    a.nama === b.nama &&
    a.umur === b.umur &&
    a.alergi === b.alergi &&
    a.rutin === b.rutin &&
    a.kondisi.length === b.kondisi.length &&
    a.kondisi.every((item, index) => item === b.kondisi[index])
  )
}

export default function ProfileCard({ meta, profile, savedAt, onChange }: Props) {
  const [draft, setDraft] = useState<Profile>(profile)

  useEffect(() => {
    setDraft(profile)
  }, [profile])

  const isDirty = useMemo(() => !sameProfile(draft, profile), [draft, profile])
  const hasSavedData = Boolean(profile.nama || profile.umur || profile.kondisi.length || profile.alergi || profile.rutin)
  const hasDraftData = Boolean(draft.nama || draft.umur || draft.kondisi.length || draft.alergi || draft.rutin)

  const kondisiLabelMap = useMemo(
    () => new Map(meta.kondisi_list.map((item) => [item.id, item.label])),
    [meta.kondisi_list],
  )

  const set = (patch: Partial<Profile>) => setDraft((current) => ({ ...current, ...patch }))
  const toggleCondition = (id: string, checked: boolean) => {
    setDraft((current) => {
      let base = current.kondisi
      if (checked) {
        if (id.startsWith('hamil_')) {
          base = base.filter((item) => !item.startsWith('hamil_'))
        } else if (id === 'hipertensi_terkontrol' || id === 'hipertensi_tidak_terkontrol') {
          base = base.filter((item) => item !== 'hipertensi_terkontrol' && item !== 'hipertensi_tidak_terkontrol')
        }
      }
      const kondisi = checked
        ? [...base, id]
        : base.filter((item) => item !== id)
      return { ...current, kondisi }
    })
  }

  function handleSave(event: React.FormEvent) {
    event.preventDefault()
    onChange({
      ...draft,
      nama: draft.nama.trim(),
      umur: draft.umur.trim(),
      alergi: draft.alergi.trim(),
      rutin: draft.rutin.trim(),
    })
  }

  function handleReset() {
    const empty: Profile = { nama: '', umur: '', alergi: '', rutin: '', kondisi: [] }
    setDraft(empty)
    onChange(empty)
  }

  const displayTarget = isDirty ? draft : profile
  const displayKondisi = displayTarget.kondisi.map((id) => kondisiLabelMap.get(id) ?? id)

  return (
    <section className="card profile-top" id="profile-card" aria-labelledby="title-profile">
      <form onSubmit={handleSave}>
        <div className="section-head" style={{ marginBottom: 12 }}>
          <div>
            <div className="eyebrow">01 / Profil pasien</div>
            <h2 className="section-title" id="title-profile">Data yang dipakai sistem</h2>
          </div>
          <p className="section-hint">
            {isDirty
              ? 'Ada perubahan belum disimpan'
              : hasSavedData
                ? 'Profil tersimpan & aktif'
                : 'Belum ada data tersimpan'}
          </p>
        </div>
        <div className="profile-split">
          <div>
            <div className="form-grid">
              <div className="field">
                <label className="field-label" htmlFor="p-nama">Nama panggilan (opsional)</label>
                <input id="p-nama" className="input" type="text" placeholder="Contoh: Rani" value={draft.nama} onChange={(event) => set({ nama: event.target.value })} />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="p-umur">Umur</label>
                <input id="p-umur" className="input" type="number" min={0} max={120} placeholder="Contoh: 28" value={draft.umur} onChange={(event) => set({ umur: event.target.value })} />
              </div>
            </div>
            <div className="field" style={{ marginTop: 10 }}>
              <label className="field-label" htmlFor="p-alergi">Alergi obat</label>
              <input id="p-alergi" className="input" type="text" placeholder="Pisahkan dengan koma, mis. paracetamol, nsaid" value={draft.alergi} onChange={(event) => set({ alergi: event.target.value })} />
            </div>
            <div className="field" style={{ marginTop: 10 }}>
              <label className="field-label" htmlFor="p-rutin">Obat rutin</label>
              <input id="p-rutin" className="input" type="text" list="zat-list" placeholder="Pisahkan dengan koma, mis. digoxin, warfarin" value={draft.rutin} onChange={(event) => set({ rutin: event.target.value })} />
            </div>
          </div>
          <div>
            <div className="group-title" style={{ marginTop: 0 }}>Kondisi khusus</div>
            <div className="chips">
              {meta.kondisi_list.map((condition) => (
                <label className="chip" key={condition.id}>
                  <input
                    type="checkbox"
                    value={condition.id}
                    checked={draft.kondisi.includes(condition.id)}
                    onChange={(event) => toggleCondition(condition.id, event.target.checked)}
                  />
                  <span>{condition.label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="actions">
          <button className="primary" type="submit">
            {isDirty ? 'Simpan & konfirmasi profil' : 'Simpan profil'}
          </button>
          {(hasDraftData || hasSavedData) && (
            <button className="secondary" type="button" onClick={handleReset}>Reset profil</button>
          )}
          <div className={`saved-note${isDirty ? ' pending' : ''}`} style={{ marginTop: 0, marginLeft: 4 }}>
            <span className="dot" aria-hidden="true" />
            <span>
              {isDirty
                ? 'Klik "Simpan & konfirmasi profil" agar perubahan dipakai untuk rekomendasi & keranjang.'
                : savedAt
                  ? `Tersimpan ${savedAt} di perangkat ini.`
                  : 'Profil tersimpan di perangkat ini.'}
            </span>
          </div>
        </div>

        {(hasSavedData || hasDraftData) && (
          <div className={`confirm-box${isDirty ? ' pending' : ''}`} aria-live="polite">
            <div className="confirm-head">
              <span className="confirm-title">
                {isDirty ? 'Pratinjau biodata (belum disimpan)' : 'Konfirmasi biodata tersimpan'}
              </span>
              <span className={`badge ${isDirty ? 'Moderate' : 'Pantau'}`}>
                {isDirty ? 'Belum dikonfirmasi' : 'Terkonfirmasi'}
              </span>
            </div>
            <div className="confirm-grid">
              <div className="confirm-item">
                <strong>Nama</strong>
                <span>{displayTarget.nama || '-'}</span>
              </div>
              <div className="confirm-item">
                <strong>Umur</strong>
                <span>{displayTarget.umur ? `${displayTarget.umur} tahun` : 'Belum diisi'}</span>
              </div>
              <div className="confirm-item">
                <strong>Alergi obat</strong>
                <span>{displayTarget.alergi || 'Tidak ada'}</span>
              </div>
              <div className="confirm-item">
                <strong>Obat rutin</strong>
                <span>{displayTarget.rutin || 'Tidak ada'}</span>
              </div>
              <div className="confirm-item" style={{ gridColumn: '1 / -1' }}>
                <strong>Kondisi khusus</strong>
                <span>{displayKondisi.length ? displayKondisi.join(', ') : 'Tidak ada kondisi khusus'}</span>
              </div>
            </div>
          </div>
        )}
      </form>
    </section>
  )
}
