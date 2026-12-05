import type { Meta, Profile } from '../types'

interface Props {
  meta: Meta
  profile: Profile
  savedAt: string
  onChange: (profile: Profile) => void
}

export default function ProfileCard({ meta, profile, savedAt, onChange }: Props) {
  const set = (patch: Partial<Profile>) => onChange({ ...profile, ...patch })
  const toggleCondition = (id: string, checked: boolean) => {
    const kondisi = checked
      ? [...profile.kondisi, id]
      : profile.kondisi.filter((item) => item !== id)
    onChange({ ...profile, kondisi })
  }
  return (
    <section className="card" id="profile-card" aria-labelledby="title-profile">
      <div className="section-head" style={{ marginBottom: 10 }}>
        <div>
          <div className="eyebrow">01 / Profil pasien</div>
          <h2 className="section-title" id="title-profile">Data yang dipakai sistem</h2>
        </div>
        <p className="section-hint">
          {profile.umur || profile.kondisi.length || profile.alergi || profile.rutin ? 'Profil aktif dipakai sistem' : 'Belum ada data'}
        </p>
      </div>
      <div className="form-grid">
        <div className="field">
          <label className="field-label" htmlFor="p-nama">Nama panggilan (opsional)</label>
          <input id="p-nama" className="input" type="text" placeholder="Contoh: Rani" value={profile.nama} onChange={(event) => set({ nama: event.target.value })} />
        </div>
        <div className="field">
          <label className="field-label" htmlFor="p-umur">Umur</label>
          <input id="p-umur" className="input" type="number" min={0} max={120} placeholder="Contoh: 28" value={profile.umur} onChange={(event) => set({ umur: event.target.value })} />
        </div>
      </div>
      <div className="field" style={{ marginTop: 10 }}>
        <label className="field-label" htmlFor="p-alergi">Alergi obat</label>
        <input id="p-alergi" className="input" type="text" placeholder="Pisahkan dengan koma, mis. paracetamol, nsaid" value={profile.alergi} onChange={(event) => set({ alergi: event.target.value })} />
      </div>
      <div className="field" style={{ marginTop: 10 }}>
        <label className="field-label" htmlFor="p-rutin">Obat rutin</label>
        <input id="p-rutin" className="input" type="text" list="zat-list" placeholder="Pisahkan dengan koma, mis. digoxin, warfarin" value={profile.rutin} onChange={(event) => set({ rutin: event.target.value })} />
      </div>
      <div className="group-title">Kondisi khusus</div>
      <div className="chips">
        {meta.kondisi_list.map((condition) => (
          <label className="chip" key={condition.id}>
            <input
              type="checkbox"
              value={condition.id}
              checked={profile.kondisi.includes(condition.id)}
              onChange={(event) => toggleCondition(condition.id, event.target.checked)}
            />
            <span>{condition.label}</span>
          </label>
        ))}
      </div>
      <div className="saved-note">
        <span className="dot" aria-hidden="true" />
        <span>{savedAt ? `Tersimpan ${savedAt} di perangkat ini.` : 'Profil disimpan otomatis di perangkat ini.'}</span>
      </div>
    </section>
  )
}
