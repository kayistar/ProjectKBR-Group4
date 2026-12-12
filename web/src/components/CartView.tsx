import { useEffect, useRef, useState } from 'react'
import { api } from '../lib/api'
import { human, humanizeConditions, money, triageLabel } from '../lib/format'
import { splitList } from '../lib/storage'
import type { Meta, PartnerInteraction, Profile, T3Response } from '../types'

interface Props {
  active: boolean
  meta: Meta
  profile: Profile
  cart: string[]
  onRemove: (slug: string) => void
  onCatalog: () => void
  onEducation: (slug: string) => void
}

type PartnerState = PartnerInteraction[] | 'loading' | 'error'

export default function CartView({ active, meta, profile, cart, onRemove, onCatalog, onEducation }: Props) {
  const [result, setResult] = useState<T3Response | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [partnerMap, setPartnerMap] = useState<Record<string, PartnerState>>({})
  const token = useRef(0)

  useEffect(() => {
    if (!active) return
    if (!cart.length) {
      setResult(null)
      setError('')
      return
    }
    const current = ++token.current
    setLoading(true)
    setError('')
    const timer = window.setTimeout(() => {
      api
        .t3({ products: cart, obat_rutin: splitList(profile.rutin), kondisi: profile.kondisi })
        .then((data) => {
          if (current === token.current) setResult(data)
        })
        .catch((cause: Error) => {
          if (current === token.current) setError(cause.message)
        })
        .finally(() => {
          if (current === token.current) setLoading(false)
        })
    }, 250)
    return () => window.clearTimeout(timer)
  }, [active, cart, profile])

  async function togglePartners(slug: string) {
    if (partnerMap[slug] && partnerMap[slug] !== 'error') {
      setPartnerMap((current) => {
        const next = { ...current }
        delete next[slug]
        return next
      })
      return
    }
    setPartnerMap((current) => ({ ...current, [slug]: 'loading' }))
    try {
      const data = await api.partners(slug)
      setPartnerMap((current) => ({ ...current, [slug]: data.interaksi.slice(0, 4) }))
    } catch {
      setPartnerMap((current) => ({ ...current, [slug]: 'error' }))
    }
  }

  return (
    <section className={`view${active ? ' active' : ''}`} aria-labelledby="title-keranjang">
      <div className="section-head">
        <div>
          <div className="eyebrow">04 / Keranjang</div>
          <h2 className="section-title" id="title-keranjang">Periksa sebelum membeli</h2>
        </div>
        <p className="section-hint">Memakai profil dan obat rutin yang tersimpan</p>
      </div>
      <div className="layout">
        <div className="card">
          <h3>Obat di keranjang</h3>
          <p className="card-lead">Tambahkan dari katalog. Setiap perubahan langsung diperiksa.</p>
          {cart.length ? (
            cart.map((slug) => {
              const product = meta.products.find((item) => item.slug === slug)
              const partners = partnerMap[slug]
              return (
                <div className="cart-item" key={slug}>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'start', minWidth: 0 }}>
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
                      <h4>{product?.nama ?? slug}</h4>
                    <small>{product?.komposisi ?? ''}</small>
                    <br />
                    <button className="link" type="button" onClick={() => void togglePartners(slug)}>
                      {partners ? 'Tutup larangan kombinasi' : 'Lihat larangan kombinasi'}
                    </button>
                    {partners === 'loading' && <p className="product-meta">Memeriksa…</p>}
                    {partners === 'error' && <p className="product-meta">Gagal memuat data interaksi.</p>}
                    {Array.isArray(partners) && (
                      partners.length ? (
                        partners.map((item) => (
                          <p className="product-meta" key={`${item.zat}-${item.zat_lain}`}>
                            <span className={`badge ${item.level}`}>{item.level}</span> {item.zat_lain} — {item.tindak_lanjut}
                          </p>
                        ))
                      ) : (
                        <p className="product-meta">Tidak ada interaksi Major/Moderate tercatat.</p>
                      )
                    )}
                    <br />
                    <button className="link" type="button" onClick={() => onEducation(slug)}>Lihat edukasi obat</button>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div className="price-tag">{money(product?.harga_rp)}</div>
                    <button className="link" type="button" onClick={() => onRemove(slug)}>Hapus</button>
                  </div>
                </div>
              )
            })
          ) : (
            <div className="empty">
              <div>
                <div className="empty-mark" aria-hidden="true">＋</div>
                Belum ada obat dipilih.
              </div>
            </div>
          )}
          <div className="actions">
            <button className="secondary" type="button" onClick={onCatalog}>Tambah obat lain</button>
          </div>
        </div>

        <aside className="card sticky-rail" aria-live="polite">
          {!cart.length ? (
            <div className="empty">
              <div>
                <div className="empty-mark" aria-hidden="true">＋</div>
                Keranjang masih kosong.
              </div>
            </div>
          ) : loading ? (
            <div className="empty"><div>Memeriksa kombinasi…</div></div>
          ) : error ? (
            <div className="warn">{error}</div>
          ) : result ? (
            <>
              <div className="triage">
                <div>
                  <small>HASIL PEMERIKSAAN</small>
                  <strong>{result.jumlah_masalah} temuan</strong>
                </div>
                <span className={`badge ${result.triase_akhir}`}>
                  {triageLabel[result.triase_akhir] ?? result.triase_akhir}
                </span>
              </div>
              {result.masalah.length ? (
                result.masalah.map((issue, index) => (
                  <article className="issue" key={`${issue.jenis}-${issue.pasangan ?? index}`}>
                    <div className="issue-top">
                      <span className="issue-kind">{human(issue.jenis)}</span>
                      <span className={`badge ${issue.aksi}`}>{triageLabel[issue.aksi] ?? issue.aksi}</span>
                    </div>
                    <p>
                      {issue.pasangan ? `${issue.pasangan} — ` : ''}
                      {humanizeConditions(issue.detail, meta.kondisi_list)}
                    </p>
                    <p className="product-meta">Sumber: {issue.sumber || 'Tidak dicantumkan'}</p>
                  </article>
                ))
              ) : (
                <div className="empty">
                  <div>Tidak ada masalah tercatat. Kombinasi tanpa data bukan otomatis aman.</div>
                </div>
              )}
            </>
          ) : null}
        </aside>
      </div>
    </section>
  )
}
