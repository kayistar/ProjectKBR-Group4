import type { Profile, View } from '../types'

interface Props {
  profile: Profile
  view: View
  cartCount: number
  onView: (view: View) => void
  onProfile: () => void
}

function summary(profile: Profile): string {
  const bits: string[] = []
  if (profile.nama) bits.push(profile.nama)
  if (profile.umur !== '') bits.push(`${profile.umur} th`)
  if (profile.kondisi.length) bits.push(`${profile.kondisi.length} kondisi`)
  if (profile.alergi) bits.push('alergi')
  if (profile.rutin) bits.push('obat rutin')
  return bits.length ? bits.join(' · ') : 'Profil belum diisi'
}

export default function Header({ profile, view, cartCount, onView, onProfile }: Props) {
  const items: Array<{ id: View; label: string }> = [
    { id: 'katalog', label: 'Katalog' },
    { id: 'daftar', label: 'Daftar Obat' },
    { id: 'keranjang', label: 'Keranjang' },
    { id: 'edukasi', label: 'Edukasi' },
  ]
  return (
    <header className="topbar glass">
      <div className="brand">
        <div className="brand-mark" aria-hidden="true">PG</div>
        <div>
          <div className="brand-name">PharmGuard</div>
          <div className="brand-sub">Asisten swamedikasi batuk &amp; pilek</div>
        </div>
      </div>
      <button className="profile-chip" type="button" onClick={onProfile}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <circle cx="12" cy="8" r="3.2" />
          <path d="M5 20c0-3.6 3.1-5.5 7-5.5s7 1.9 7 5.5" />
        </svg>
        <span>{summary(profile)}</span>
      </button>
      <nav className="nav" aria-label="Navigasi utama">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-current={view === item.id ? 'page' : undefined}
            onClick={() => onView(item.id)}
          >
            {item.label}
            {item.id === 'keranjang' && (
              <span className="count" hidden={cartCount === 0}>{cartCount}</span>
            )}
          </button>
        ))}
      </nav>
    </header>
  )
}
