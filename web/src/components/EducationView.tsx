import { useEffect, useRef, useState } from 'react'
import { markdownToHtml } from '../lib/markdown'
import { api } from '../lib/api'
import { money } from '../lib/format'
import type { Meta } from '../types'

interface Props {
  active: boolean
  initialProduct: string
  cart: string[]
  meta: Meta
}

interface CardState {
  loading: boolean
  html: string
  error: string
}

export default function EducationView({ active, initialProduct, cart, meta }: Props) {
  const [query, setQuery] = useState('')
  const [html, setHtml] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [cartCards, setCartCards] = useState<Record<string, CardState>>({})
  const fetchedRef = useRef<Set<string>>(new Set())

  // Automatically load education cards for all items currently in the cart
  useEffect(() => {
    if (!active || !cart.length) return
    const missing = cart.filter((slug) => !fetchedRef.current.has(slug))
    if (!missing.length) return

    missing.forEach((slug) => {
      fetchedRef.current.add(slug)
      setCartCards((prev) => ({
        ...prev,
        [slug]: { loading: true, html: '', error: '' },
      }))
      api
        .t5(slug)
        .then((data) => {
          setCartCards((prev) => ({
            ...prev,
            [slug]: { loading: false, html: markdownToHtml(data.markdown), error: '' },
          }))
        })
        .catch((cause) => {
          fetchedRef.current.delete(slug)
          setCartCards((prev) => ({
            ...prev,
            [slug]: {
              loading: false,
              html: '',
              error: cause instanceof Error ? cause.message : 'Tidak dapat memuat edukasi.',
            },
          }))
        })
    })
  }, [active, cart])

  // Handle direct "Edukasi" click from Daftar Obat or Keranjang
  useEffect(() => {
    if (!active || !initialProduct) return
    if (cart.includes(initialProduct)) {
      window.setTimeout(() => {
        document.getElementById(`edu-cart-${initialProduct}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 60)
      return
    }
    setQuery(initialProduct)
    void load(initialProduct)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, initialProduct])

  async function load(product: string) {
    if (!product.trim()) {
      setError('Masukkan nama obat terlebih dahulu.')
      setHtml('')
      return
    }
    setLoading(true)
    setError('')
    setHtml('')
    try {
      const data = await api.t5(product)
      setHtml(markdownToHtml(data.markdown))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Tidak dapat memuat edukasi.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className={`view${active ? ' active' : ''}`} aria-labelledby="title-edukasi">
      <div className="section-head">
        <div>
          <div className="eyebrow">05 / Edukasi</div>
          <h2 className="section-title" id="title-edukasi">Cara minum yang benar</h2>
        </div>
        {cart.length > 0 && (
          <p className="section-hint">{cart.length} obat dari keranjang dimuat otomatis</p>
        )}
      </div>

      {cart.length > 0 && (
        <div className="edu-cart-section">
          {cart.length > 1 && (
            <div className="edu-jump-bar" aria-label="Lompat ke kartu edukasi obat di keranjang">
              {cart.map((slug) => {
                const product = meta.products.find((p) => p.slug === slug)
                return (
                  <button
                    key={slug}
                    type="button"
                    className="mini"
                    onClick={() =>
                      document.getElementById(`edu-cart-${slug}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                    }
                  >
                    {product?.nama ?? slug}
                  </button>
                )
              })}
            </div>
          )}

          {cart.map((slug) => {
            const product = meta.products.find((p) => p.slug === slug)
            const state = cartCards[slug]
            return (
              <section className="card edu-cart-card" id={`edu-cart-${slug}`} key={slug}>
                <div className="detail-head" style={{ marginBottom: 12 }}>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center', minWidth: 0 }}>
                    {product?.image_url && (
                      <img
                        className="cart-thumb"
                        src={product.image_url}
                        alt={product.nama}
                        loading="lazy"
                        onError={(e) => { e.currentTarget.style.display = 'none' }}
                      />
                    )}
                    <div>
                      <div className="eyebrow" style={{ marginBottom: 2 }}>Dari keranjang</div>
                      <h3>{product?.nama ?? slug}</h3>
                    </div>
                  </div>
                  {product && <span className="price-tag">{money(product.harga_rp)}</span>}
                </div>

                {!state || state.loading ? (
                  <div className="empty" style={{ minHeight: 80 }}>Memuat kartu edukasi…</div>
                ) : state.error ? (
                  <div className="warn">{state.error}</div>
                ) : (
                  <div className="markdown" dangerouslySetInnerHTML={{ __html: state.html }} />
                )}
              </section>
            )
          })}
        </div>
      )}

      <section className="card">
        <div className="group-title" style={{ marginTop: 0 }}>
          {cart.length > 0 ? 'Cari kartu edukasi obat lain' : 'Cari kartu edukasi obat'}
        </div>
        <div className="form-grid">
          <div className="field">
            <label className="field-label" htmlFor="edu-prod">Nama obat</label>
            <input
              id="edu-prod"
              className="input"
              list="product-list-data"
              placeholder="Ketik nama obat untuk melihat edukasinya"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <div className="field" style={{ justifyContent: 'end' }}>
            <button className="primary" type="button" disabled={loading} onClick={() => void load(query)}>
              {loading ? 'Memuat…' : 'Tampilkan edukasi'}
            </button>
          </div>
        </div>
        {error ? (
          <div className="warn">{error}</div>
        ) : html ? (
          <div className="markdown" style={{ marginTop: 14 }} dangerouslySetInnerHTML={{ __html: html }} />
        ) : cart.length === 0 ? (
          <div className="empty" style={{ marginTop: 14 }}>
            <div>
              <div className="empty-mark" aria-hidden="true">i</div>
              Tambahkan obat ke keranjang agar kartu edukasinya langsung muncul otomatis di sini, atau cari manual di atas.
            </div>
          </div>
        ) : null}
      </section>
    </section>
  )
}
