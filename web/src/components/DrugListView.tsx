import { useEffect, useMemo, useRef, useState } from 'react'
import { api } from '../lib/api'
import { humanizeConditions, triageLabel } from '../lib/format'
import type { Meta, MetaProduct, PartnerResponse, Profile, T1Response, T2Response, T4Response } from '../types'
import ProductRow from './ProductRow'
import DetailPanel from './DetailPanel'

interface Props {
  active: boolean
  meta: Meta
  profile: Profile
  activeSymptoms: string[]
  rec: T1Response | null
  recLoading: boolean
  focusProduct: string | null
  onFocusConsumed: () => void
  onAddToCart: (slug: string) => void
  onEducation: (slug: string) => void
  onGoCatalog: () => void
}

function pageWindow(page: number, total: number): number[] {
  const start = Math.max(1, Math.min(page - 2, total - 4))
  const end = Math.min(total, start + 4)
  return Array.from({ length: Math.max(0, end - start + 1) }, (_, index) => start + index)
}

export default function DrugListView({
  active,
  meta,
  profile,
  activeSymptoms,
  rec,
  recLoading,
  focusProduct,
  onFocusConsumed,
  onAddToCart,
  onEducation,
  onGoCatalog,
}: Props) {
  const [query, setQuery] = useState('')
  const [symptoms, setSymptoms] = useState<string[]>([])
  const [page, setPage] = useState(1)
  const [pageSizeMode, setPageSizeMode] = useState<'auto' | number>('auto')
  const [isCompact, setIsCompact] = useState(() => (typeof window !== 'undefined' ? window.innerWidth <= 860 : false))
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null)

  useEffect(() => {
    const onResize = () => setIsCompact(window.innerWidth <= 860)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  const [compare, setCompare] = useState<T2Response | null>(null)
  const [partners, setPartners] = useState<PartnerResponse | null>(null)
  const [subCondition, setSubCondition] = useState<string>(() => profile.kondisi[0] ?? '')
  const [substitution, setSubstitution] = useState<T4Response | null>(null)
  const [subLoading, setSubLoading] = useState(false)
  const [detailLoading, setDetailLoading] = useState(false)
  const detailRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (profile.kondisi.length && !subCondition) {
      setSubCondition(profile.kondisi[0])
    }
  }, [profile.kondisi, subCondition])

  const topSlugs = useMemo(
    () => new Set((rec?.rekomendasi_produk ?? []).map((item) => item.slug)),
    [rec],
  )

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    const labels = symptoms
      .map((id) => meta.symptoms.find((symptom) => symptom.id === id))
      .filter((symptom) => symptom && symptom.kategori !== 'GejalaRedFlag')
      .map((symptom) => symptom!.label)
    return meta.products.filter((product) => {
      if (!needle && !symptoms.length && activeSymptoms.length > 0 && topSlugs.has(product.slug)) {
        return false
      }
      if (needle) {
        const haystack = [product.nama, product.komposisi, ...product.zat, ...product.indikasi].join(' ').toLowerCase()
        if (!haystack.includes(needle)) return false
      }
      if (labels.length && !product.indikasi.some((label) => labels.includes(label))) return false
      return true
    })
  }, [meta.products, meta.symptoms, symptoms, query, activeSymptoms.length, topSlugs])

  const pageSize = pageSizeMode === 'auto' ? (isCompact ? 10 : selectedSlug ? 12 : 15) : pageSizeMode
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const from = filtered.length ? (currentPage - 1) * pageSize + 1 : 0
  const to = Math.min(currentPage * pageSize, filtered.length)

  useEffect(() => {
    setPage(1)
  }, [query, symptoms, pageSizeMode])

  useEffect(() => {
    if (!active || !focusProduct) return
    setSelectedSlug(focusProduct)
    onFocusConsumed()
  }, [active, focusProduct, onFocusConsumed])

  useEffect(() => {
    if (!selectedSlug) {
      setCompare(null)
      setPartners(null)
      return
    }
    let alive = true
    setDetailLoading(true)
    setCompare(null)
    setPartners(null)
    Promise.all([api.t2(selectedSlug), api.partners(selectedSlug)])
      .then(([nextCompare, nextPartners]) => {
        if (!alive) return
        setCompare(nextCompare)
        setPartners(nextPartners)
      })
      .catch(() => {
        if (alive) setPartners(null)
      })
      .finally(() => {
        if (alive) setDetailLoading(false)
      })
    return () => {
      alive = false
    }
  }, [selectedSlug])

  useEffect(() => {
    if (!selectedSlug || !subCondition) {
      setSubstitution(null)
      setSubLoading(false)
      return
    }
    let alive = true
    setSubLoading(true)
    api
      .t4(selectedSlug, subCondition)
      .then((data) => {
        if (alive) setSubstitution(data)
      })
      .catch(() => {
        if (alive) setSubstitution(null)
      })
      .finally(() => {
        if (alive) setSubLoading(false)
      })
    return () => {
      alive = false
    }
  }, [selectedSlug, subCondition])

  useEffect(() => {
    if (selectedSlug) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }, [selectedSlug])

  const selected: MetaProduct | undefined = meta.products.find((product) => product.slug === selectedSlug)

  function toggleSymptom(id: string, checked: boolean) {
    setSymptoms((current) => (checked ? [...current, id] : current.filter((item) => item !== id)))
  }

  if (selected) {
    return (
      <section className={`view${active ? ' active' : ''}`} aria-labelledby="title-bandingkan">
        <div ref={detailRef}>
          <DetailPanel
            product={selected}
            compare={compare}
            partners={partners}
            kondisiList={meta.kondisi_list}
            subCondition={subCondition}
            onSubConditionChange={setSubCondition}
            substitution={substitution}
            subLoading={subLoading}
            loading={detailLoading}
            onBack={() => {
              setSelectedSlug(null)
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
            onAdd={onAddToCart}
            onEducation={onEducation}
          />
        </div>
      </section>
    )
  }

  return (
    <section className={`view${active ? ' active' : ''}`} aria-labelledby="title-daftar">
      {activeSymptoms.length > 0 ? (
        <section className="card top-rec-card" aria-live="polite">
          <div className="section-head" style={{ marginBottom: 10 }}>
            <div>
              <div className="eyebrow">Top 5 Rekomendasi Personal</div>
              <h2 className="section-title">Paling aman &amp; rasional untuk keluhanmu</h2>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {!recLoading && rec && (
                <span className={`badge ${rec.triase}`}>{triageLabel[rec.triase] ?? rec.triase}</span>
              )}
              <button className="mini" type="button" onClick={onGoCatalog}>Ubah keluhan</button>
            </div>
          </div>
          <p className="card-lead">
            Diurutkan berdasarkan keamanan profil, jumlah zat aktif paling minimal, dan harga per unit paling ekonomis.
          </p>
          {!recLoading && rec?.peringatan.length ? (
            <div className="warn" style={{ marginBottom: 12 }}>
              {rec.peringatan.map((warning) => (
                <div key={warning}>{humanizeConditions(warning, meta.kondisi_list)}</div>
              ))}
            </div>
          ) : null}
          {recLoading || !rec ? (
            <div className="empty" style={{ minHeight: 100 }}>
              <div>Menyusun Top 5 rekomendasi obat…</div>
            </div>
          ) : rec.rekomendasi_produk.length ? (
            <div className="top-grid">
              {rec.rekomendasi_produk.map((product, index) => (
                <ProductRow
                  key={product.slug}
                  product={product}
                  recommended
                  rank={index + 1}
                  onSelect={(slug) => setSelectedSlug(slug)}
                  onAdd={onAddToCart}
                  onEducation={onEducation}
                />
              ))}
            </div>
          ) : (
            <div className="empty" style={{ minHeight: 100 }}>
              <div>Tidak ada obat bebas yang lolos saringan profil. Ikuti status triase di atas.</div>
            </div>
          )}
        </section>
      ) : (
        <section className="card top-rec-card">
          <div className="section-head" style={{ marginBottom: 0 }}>
            <div>
              <div className="eyebrow">Rekomendasi Personal</div>
              <p className="card-lead" style={{ margin: '4px 0 0' }}>
                Belum memilih keluhan? Isi profil &amp; keluhan terlebih dahulu untuk melihat <strong>Top 5 obat paling aman</strong> di bagian atas katalog.
              </p>
            </div>
            <button className="primary" type="button" onClick={onGoCatalog}>Isi profil &amp; keluhan</button>
          </div>
        </section>
      )}

      <div className="section-head">
        <div>
          <div className="eyebrow">03 / Daftar obat</div>
          <h2 className="section-title" id="title-daftar">
            {activeSymptoms.length > 0 ? 'Obat lainnya di katalog' : 'Semua obat di katalog'}
          </h2>
        </div>
        <p className="section-hint">{filtered.length} dari {meta.products.length} obat</p>
      </div>
      <div className="layout single-col">
        <div>
          <section className="card">
            <div className="toolbar">
              <div className="field search">
                <label className="field-label" htmlFor="drug-q">Nama obat, kandungan, atau zat</label>
                <input
                  id="drug-q"
                  className="input"
                  type="search"
                  placeholder="Contoh: paracetamol, komix, pilek"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </div>
              <div className="field" style={{ minWidth: 165 }}>
                <label className="field-label" htmlFor="drug-page-size">Per halaman</label>
                <select
                  id="drug-page-size"
                  className="input"
                  value={String(pageSizeMode)}
                  onChange={(event) => {
                    const val = event.target.value
                    setPageSizeMode(val === 'auto' ? 'auto' : Number(val))
                  }}
                >
                  <option value="auto">Otomatis ({isCompact ? 10 : selectedSlug ? 12 : 15})</option>
                  <option value="10">10 obat</option>
                  <option value="15">15 obat</option>
                  <option value="20">20 obat</option>
                  <option value="30">30 obat</option>
                </select>
              </div>
            </div>
            <div className="group-title">Filter keluhan</div>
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
            <div className="actions">
              <button className="secondary" type="button" onClick={() => { setSymptoms([]); setQuery('') }}>
                Reset filter
              </button>
            </div>
          </section>

          <section className="card">
            <div className="detail-head">
              <h3>Daftar obat</h3>
              <span className="section-hint">{from}–{to} dari {filtered.length}</span>
            </div>
            <div className="list">
              {visible.length ? (
                visible.map((product) => (
                  <ProductRow
                    key={product.slug}
                    product={product}
                    selected={selectedSlug === product.slug}
                    onSelect={setSelectedSlug}
                    onAdd={onAddToCart}
                    onEducation={onEducation}
                  />
                ))
              ) : (
                <div className="empty">
                  <div>Tidak ada obat yang cocok dengan pencarian atau filter ini.</div>
                </div>
              )}
            </div>
            {totalPages > 1 && (
              <nav className="pager" aria-label="Navigasi halaman daftar obat">
                <button
                  className="mini"
                  type="button"
                  aria-label="Halaman sebelumnya"
                  disabled={currentPage === 1}
                  onClick={() => setPage((value) => Math.max(1, value - 1))}
                >
                  ‹
                </button>
                {pageWindow(currentPage, totalPages).map((number) => (
                  <button
                    key={number}
                    className={`mini${number === currentPage ? ' solid' : ''}`}
                    type="button"
                    aria-current={number === currentPage ? 'page' : undefined}
                    onClick={() => setPage(number)}
                  >
                    {number}
                  </button>
                ))}
                <button
                  className="mini"
                  type="button"
                  aria-label="Halaman berikutnya"
                  disabled={currentPage === totalPages}
                  onClick={() => setPage((value) => Math.min(totalPages, value + 1))}
                >
                  ›
                </button>
              </nav>
            )}
            <p className="section-hint" style={{ marginTop: 8 }}>
              Halaman {currentPage} dari {totalPages}
            </p>
          </section>
        </div>

      </div>
    </section>
  )
}
