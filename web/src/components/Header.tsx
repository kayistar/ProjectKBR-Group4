import { useEffect, useState } from 'react'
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
  if (profile.jenis_kelamin === 'L') bits.push('Laki-laki')
  else if (profile.jenis_kelamin === 'P') bits.push('Perempuan')
  if (profile.umur !== '') bits.push(`${profile.umur} th`)
  if (profile.kondisi.length) bits.push(`${profile.kondisi.length} kondisi`)
  if (profile.alergi) bits.push('alergi')
  if (profile.rutin) bits.push('obat rutin')
  return bits.length ? bits.join(' · ') : 'Profil'
}

export default function Header({ profile, view, cartCount, onView, onProfile }: Props) {
  const [overDark, setOverDark] = useState(view === 'beranda')

  useEffect(() => {
    if (view !== 'beranda') {
      setOverDark(false)
      return
    }
    const update = () => {
      const runway = document.querySelector('.nv-flow-runway')
      if (runway) {
        setOverDark(runway.getBoundingClientRect().bottom > 86)
      } else {
        setOverDark(window.scrollY < window.innerHeight * 1.45)
      }
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [view])

  const items: Array<{ id: View; label: string }> = [
    { id: 'beranda', label: 'Beranda' },
    { id: 'katalog', label: 'Cek Keluhan' },
    { id: 'daftar', label: 'Daftar Obat' },
    { id: 'keranjang', label: 'Keranjang' },
    { id: 'edukasi', label: 'Edukasi' },
  ]

  return (
    <header className={`nv-topbar${overDark ? ' over-dark' : ' over-light'}`}>
      <div
        className="nv-brand"
        onClick={() => onView('beranda')}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') onView('beranda')
        }}
      >
        <div className="nv-brand-word">PHARMGUARD</div>
        <div className="nv-brand-sub">CLINICAL REASONING</div>
      </div>

      <nav className="nv-min-nav" aria-label="Navigasi utama">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-current={view === item.id ? 'page' : undefined}
            onClick={() => onView(item.id)}
          >
            {item.label}
            {item.id === 'keranjang' && (
              <span className="nv-nav-count" hidden={cartCount === 0}>{cartCount}</span>
            )}
          </button>
        ))}
      </nav>

      <div className="nv-topbar-right">
        <button className="nv-cta-mini" type="button" onClick={() => onView('katalog')}>
          Cek Keluhan
        </button>
        <button
          className="nv-profile-sq"
          type="button"
          title={summary(profile)}
          aria-label={`Profil pasien: ${summary(profile)}`}
          onClick={onProfile}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
            <circle cx="12" cy="8" r="3.4" />
            <path d="M5 20c0-3.6 3.1-5.5 7-5.5s7 1.9 7 5.5" />
          </svg>
        </button>
      </div>
    </header>
  )
}
