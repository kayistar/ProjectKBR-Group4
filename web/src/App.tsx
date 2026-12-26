import { useCallback, useEffect, useRef, useState } from 'react'
import { api } from './lib/api'
import { loadCart, loadProfile, profileAge, saveCart, saveProfile, splitList } from './lib/storage'
import type { Meta, Profile, T1Response, View } from './types'
import Header from './components/Header'
import FluidCursor from './components/FluidCursor'
import HomeView from './components/HomeView'
import CatalogView from './components/CatalogView'
import DrugListView from './components/DrugListView'
import CartView from './components/CartView'
import EducationView from './components/EducationView'
import Toast from './components/Toast'

export default function App() {
  const [meta, setMeta] = useState<Meta | null>(null)
  const [loadError, setLoadError] = useState('')
  const [view, setView] = useState<View>('beranda')
  const [profile, setProfileState] = useState<Profile>(() => loadProfile())
  const [cart, setCartState] = useState<string[]>(() => loadCart())
  const [toast, setToast] = useState('')
  const [savedAt, setSavedAt] = useState('')
  const [eduProduct, setEduProduct] = useState('')
  const [focusProduct, setFocusProduct] = useState<string | null>(null)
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
          top_n: 5,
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

  useEffect(() => {
    api.meta().then(setMeta).catch((error: Error) => setLoadError(error.message))
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 1800)
    return () => window.clearTimeout(timer)
  }, [toast])

  const setProfile = useCallback((next: Profile) => {
    setProfileState(next)
    saveProfile(next)
    setSavedAt(new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }))
    setToast('Profil berhasil disimpan')
  }, [])

  const addToCart = useCallback((slug: string) => {
    setCartState((current) => {
      if (current.includes(slug)) {
        setToast('Sudah ada di keranjang')
        return current
      }
      const next = [...current, slug]
      saveCart(next)
      setToast('Ditambahkan ke keranjang')
      return next
    })
  }, [])

  const removeFromCart = useCallback((slug: string) => {
    setCartState((current) => {
      const next = current.filter((item) => item !== slug)
      saveCart(next)
      return next
    })
  }, [])

  const handleViewChange = useCallback((next: View) => {
    setView(next)
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [])

  const openEducation = useCallback((slug: string) => {
    setEduProduct(slug)
    handleViewChange('edukasi')
  }, [handleViewChange])

  if (loadError) {
    return (
      <main className={`page${view === 'beranda' ? ' is-home' : ''}`}>
        <div className="card">
          <h3>Katalog tidak dapat dimuat</h3>
          <p className="card-lead">{loadError}. Jalankan `python app.py` lalu muat ulang halaman.</p>
        </div>
      </main>
    )
  }

  if (!meta) {
    return (
      <main className={`page${view === 'beranda' ? ' is-home' : ''}`}>
        <div className="card"><p className="card-lead">Memuat katalog…</p></div>
      </main>
    )
  }

  return (
    <>
      <FluidCursor />
      <main className={`page${view === 'beranda' ? ' is-home' : ''}`}>
        <Header
          profile={profile}
          view={view}
          cartCount={cart.length}
          onView={handleViewChange}
          onProfile={() => {
            handleViewChange('katalog')
            window.setTimeout(() => {
              document.getElementById('profile-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }, 40)
          }}
        />

        <div className={`views${view === 'beranda' ? ' is-home' : ''}`}>
          <HomeView
            active={view === 'beranda'}
            products={meta.products}
            productCount={meta.products.length}
            zatCount={meta.zat_list.length}
            symptomCount={meta.symptoms.length}
            kondisiCount={meta.kondisi_list.length}
            onNavigate={(next) => {
              setView(next)
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
            onSelectProduct={(slug) => {
              setFocusProduct(slug)
              setView('daftar')
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
          />
          <CatalogView
          active={view === 'katalog'}
          meta={meta}
          profile={profile}
          onProfileChange={setProfile}
          savedAt={savedAt}
          symptoms={symptoms}
          duration={duration}
          rec={rec}
          recLoading={recLoading}
          onSymptomsChange={setSymptoms}
          onDurationChange={setDuration}
          onOpenList={() => {
            setView('daftar')
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
        />
        <DrugListView
          active={view === 'daftar'}
          meta={meta}
          profile={profile}
          activeSymptoms={symptoms}
          rec={rec}
          recLoading={recLoading}
          focusProduct={focusProduct}
          onFocusConsumed={() => setFocusProduct(null)}
          onAddToCart={addToCart}
          onEducation={openEducation}
          onGoCatalog={() => {
            setView('katalog')
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
        />
        <CartView
          active={view === 'keranjang'}
          meta={meta}
          profile={profile}
          cart={cart}
          onRemove={removeFromCart}
          onCatalog={() => setView('katalog')}
          onEducation={openEducation}
        />
        <EducationView active={view === 'edukasi'} initialProduct={eduProduct} cart={cart} meta={meta} />
      </div>

      <footer className="footer">
        Alat bantu edukasi dan keputusan, bukan resep. Ikuti label produk dan konsultasikan kondisi berisiko ke tenaga kesehatan.
      </footer>
      <datalist id="product-list-data">
        {meta.products.map((product) => (
          <option key={product.slug} value={product.slug} label={product.nama} />
        ))}
      </datalist>
      <datalist id="zat-list">
        {meta.zat_list.map((zat) => (
          <option key={zat.id} value={zat.nama} />
        ))}
      </datalist>
        <Toast message={toast} />
      </main>
    </>
  )
}
