import { useCallback, useEffect, useState } from 'react'
import { api } from './lib/api'
import { loadCart, loadProfile, saveCart, saveProfile } from './lib/storage'
import type { Meta, Profile, View } from './types'
import Header from './components/Header'
import Hero from './components/Hero'
import CatalogView from './components/CatalogView'
import DrugListView from './components/DrugListView'
import CartView from './components/CartView'
import EducationView from './components/EducationView'
import Toast from './components/Toast'

export default function App() {
  const [meta, setMeta] = useState<Meta | null>(null)
  const [loadError, setLoadError] = useState('')
  const [view, setView] = useState<View>('katalog')
  const [profile, setProfileState] = useState<Profile>(() => loadProfile())
  const [cart, setCartState] = useState<string[]>(() => loadCart())
  const [toast, setToast] = useState('')
  const [savedAt, setSavedAt] = useState('')
  const [eduProduct, setEduProduct] = useState('')
  const [focusProduct, setFocusProduct] = useState<string | null>(null)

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

  const openEducation = useCallback((slug: string) => {
    setEduProduct(slug)
    setView('edukasi')
  }, [])

  const openProduct = useCallback((slug: string) => {
    setFocusProduct(slug)
    setView('daftar')
  }, [])

  if (loadError) {
    return (
      <main className="page">
        <div className="card">
          <h3>Katalog tidak dapat dimuat</h3>
          <p className="card-lead">{loadError}. Jalankan `python app.py` lalu muat ulang halaman.</p>
        </div>
      </main>
    )
  }

  if (!meta) {
    return (
      <main className="page">
        <div className="card"><p className="card-lead">Memuat katalog…</p></div>
      </main>
    )
  }

  return (
    <main className="page">
      <Header
        profile={profile}
        view={view}
        cartCount={cart.length}
        onView={setView}
        onProfile={() => {
          setView('katalog')
          document.getElementById('profile-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }}
      />

      {view === 'katalog' && (
        <Hero
          onProfile={() => document.getElementById('profile-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
          onCatalog={() => document.getElementById('catalog-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
        />
      )}

      <div className="views">
        <CatalogView
          active={view === 'katalog'}
          meta={meta}
          profile={profile}
          onProfileChange={setProfile}
          savedAt={savedAt}
          onAddToCart={addToCart}
          onEducation={openEducation}
          onOpenList={() => setView('daftar')}
          onOpenProduct={openProduct}
        />
        <DrugListView
          active={view === 'daftar'}
          meta={meta}
          profile={profile}
          focusProduct={focusProduct}
          onFocusConsumed={() => setFocusProduct(null)}
          onAddToCart={addToCart}
          onEducation={openEducation}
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
        <EducationView active={view === 'edukasi'} initialProduct={eduProduct} />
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
  )
}
