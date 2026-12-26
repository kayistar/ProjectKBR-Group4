import { useEffect, useMemo, useState } from 'react'
import { splitList } from '../lib/storage'
import type { Gender, Meta, Profile } from '../types'
import SearchMultiSelect, { type SelectOption } from './SearchMultiSelect'

interface Props {
  meta: Meta
  profile: Profile
  savedAt: string
  onChange: (profile: Profile) => void
}

const FEMALE_ADULT_CONDITIONS = new Set(['hamil_t1', 'hamil_t2', 'hamil_t3', 'menyusui'])

function isEligibleForPregnancy(gender: Gender, umurRaw: string): boolean {
  if (gender !== 'P') return false
  const trimmed = umurRaw.trim()
  if (trimmed === '') return false
  const age = Number(trimmed)
  return Number.isFinite(age) && age >= 19
}

function sanitizeConditions(kondisi: string[], gender: Gender, umurRaw: string): string[] {
  const allowPregnancy = isEligibleForPregnancy(gender, umurRaw)
  return kondisi.filter((id) => {
    if (FEMALE_ADULT_CONDITIONS.has(id) && !allowPregnancy) return false
    if (id === 'pembesaran_prostat_bph' && gender === 'P') return false
    return true
  })
}

function sameProfile(a: Profile, b: Profile): boolean {
  return (
    a.jenis_kelamin === b.jenis_kelamin &&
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
  const hasSavedData = Boolean(profile.jenis_kelamin || profile.umur || profile.kondisi.length || profile.alergi || profile.rutin)
  const hasDraftData = Boolean(draft.jenis_kelamin || draft.umur || draft.kondisi.length || draft.alergi || draft.rutin)

  const kondisiLabelMap = useMemo(
    () => new Map(meta.kondisi_list.map((item) => [item.id, item.label])),
    [meta.kondisi_list],
  )

  const rutinOptions = useMemo<SelectOption[]>(
    () =>
      meta.zat_list.map((z) => ({
        value: z.nama,
        label: z.nama,
        detail: z.peran || z.kategori,
      })),
    [meta.zat_list],
  )

  const alergiOptions = useMemo<SelectOption[]>(() => {
    if (meta.alergi_options?.length) {
      return meta.alergi_options.map((a) => ({
        value: a.value,
        label: a.label,
        detail: a.detail,
      }))
    }
    return rutinOptions
  }, [meta.alergi_options, rutinOptions])

  const allowPregnancy = isEligibleForPregnancy(draft.jenis_kelamin, draft.umur)
  const ageNum = draft.umur.trim() === '' ? null : Number(draft.umur)

  const updateGender = (jenis_kelamin: Gender) => {
    setDraft((current) => ({
      ...current,
      jenis_kelamin,
      kondisi: sanitizeConditions(current.kondisi, jenis_kelamin, current.umur),
    }))
  }

  const updateAge = (umur: string) => {
    setDraft((current) => ({
      ...current,
      umur,
      kondisi: sanitizeConditions(current.kondisi, current.jenis_kelamin, umur),
    }))
  }

  const toggleCondition = (id: string, checked: boolean) => {
    if (checked && FEMALE_ADULT_CONDITIONS.has(id) && !allowPregnancy) return
    if (checked && id === 'pembesaran_prostat_bph' && draft.jenis_kelamin === 'P') return
    setDraft((current) => {
      let base = current.kondisi
      if (checked) {
        if (id.startsWith('hamil_')) {
          base = base.filter((item) => !item.startsWith('hamil_'))
        } else if (id === 'hipertensi_terkontrol' || id === 'hipertensi_tidak_terkontrol') {
          base = base.filter((item) => item !== 'hipertensi_terkontrol' && item !== 'hipertensi_tidak_terkontrol')
        }
      }
      const kondisi = checked ? [...base, id] : base.filter((item) => item !== id)
      return { ...current, kondisi }
    })
  }

  function handleSave(event: React.FormEvent) {
    event.preventDefault()
    const cleanKondisi = sanitizeConditions(draft.kondisi, draft.jenis_kelamin, draft.umur)
    onChange({
      ...draft,
      umur: draft.umur.trim(),
      alergi: draft.alergi.trim(),
      rutin: draft.rutin.trim(),
      kondisi: cleanKondisi,
    })
  }

  function handleReset() {
    const empty: Profile = { jenis_kelamin: '', umur: '', alergi: '', rutin: '', kondisi: [] }
    setDraft(empty)
    onChange(empty)
  }

  const displayTarget = isDirty ? draft : profile
  const displayKondisi = displayTarget.kondisi.map((id) => kondisiLabelMap.get(id) ?? id)
  const displayGender =
    displayTarget.jenis_kelamin === 'L'
      ? 'Laki-laki'
      : displayTarget.jenis_kelamin === 'P'
        ? 'Perempuan'
        : 'Belum dipilih'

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
                <label className="field-label" htmlFor="p-jk">Jenis kelamin</label>
                <div className="gender-group" id="p-jk" role="radiogroup" aria-label="Jenis kelamin">
                  <button
                    type="button"
                    role="radio"
                    aria-checked={draft.jenis_kelamin === 'L'}
                    className={`gender-btn${draft.jenis_kelamin === 'L' ? ' active' : ''}`}
                    onClick={() => updateGender(draft.jenis_kelamin === 'L' ? '' : 'L')}
                  >
                    Laki-laki
                  </button>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={draft.jenis_kelamin === 'P'}
                    className={`gender-btn${draft.jenis_kelamin === 'P' ? ' active' : ''}`}
                    onClick={() => updateGender(draft.jenis_kelamin === 'P' ? '' : 'P')}
                  >
                    Perempuan
                  </button>
                </div>
              </div>
              <div className="field">
                <label className="field-label" htmlFor="p-umur">Umur (tahun)</label>
                <input
                  id="p-umur"
                  className="input"
                  type="number"
                  min={0}
                  max={120}
                  placeholder="Contoh: 28"
                  value={draft.umur}
                  onChange={(event) => updateAge(event.target.value)}
                />
              </div>
            </div>

            <div className="field" style={{ marginTop: 10 }}>
              <label className="field-label" htmlFor="p-alergi">Alergi obat (sesuai basis pengetahuan)</label>
              <SearchMultiSelect
                id="p-alergi"
                placeholder="Cari & pilih alergi, mis. Paracetamol, NSAID…"
                options={alergiOptions}
                selected={splitList(draft.alergi)}
                onChange={(items) => setDraft((current) => ({ ...current, alergi: items.join(', ') }))}
              />
            </div>

            <div className="field" style={{ marginTop: 10 }}>
              <label className="field-label" htmlFor="p-rutin">Obat rutin (sesuai basis pengetahuan)</label>
              <SearchMultiSelect
                id="p-rutin"
                placeholder="Cari & pilih obat rutin, mis. Digoxin, Warfarin…"
                options={rutinOptions}
                selected={splitList(draft.rutin)}
                onChange={(items) => setDraft((current) => ({ ...current, rutin: items.join(', ') }))}
              />
            </div>
          </div>

          <div>
            <div className="group-title" style={{ marginTop: 0 }}>Kondisi khusus</div>
            <div className="chips">
              {meta.kondisi_list.map((condition) => {
                const isPreg = FEMALE_ADULT_CONDITIONS.has(condition.id)
                const isBphFemale = condition.id === 'pembesaran_prostat_bph' && draft.jenis_kelamin === 'P'
                const disabled = (isPreg && !allowPregnancy) || isBphFemale
                const title = isPreg && !allowPregnancy
                  ? 'Hanya tersedia untuk Perempuan usia >= 19 tahun'
                  : isBphFemale
                    ? 'Hanya berlaku untuk Laki-laki'
                    : undefined
                return (
                  <label
                    className={`chip${disabled ? ' disabled' : ''}`}
                    key={condition.id}
                    title={title}
                  >
                    <input
                      type="checkbox"
                      value={condition.id}
                      disabled={disabled}
                      checked={!disabled && draft.kondisi.includes(condition.id)}
                      onChange={(event) => toggleCondition(condition.id, event.target.checked)}
                    />
                    <span>{condition.label}</span>
                  </label>
                )
              })}
            </div>
            {!allowPregnancy && (
              <p className="section-hint" style={{ marginTop: 8 }}>
                {draft.jenis_kelamin === 'L'
                  ? 'Opsi Ibu Hamil & Menyusui dinonaktifkan untuk Laki-laki.'
                  : draft.jenis_kelamin === 'P' && ageNum !== null && ageNum < 19
                    ? 'Opsi Ibu Hamil & Menyusui tidak aktif untuk usia di bawah 19 tahun.'
                    : 'Pilih Perempuan & isi umur ≥ 19 tahun untuk mengaktifkan opsi Ibu Hamil / Menyusui.'}
              </p>
            )}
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
                <strong>Jenis kelamin</strong>
                <span>{displayGender}</span>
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
