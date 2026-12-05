import { useEffect, useState } from 'react'
import { markdownToHtml } from '../lib/markdown'
import { api } from '../lib/api'

interface Props {
  active: boolean
  initialProduct: string
}

export default function EducationView({ active, initialProduct }: Props) {
  const [query, setQuery] = useState('')
  const [html, setHtml] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!active || !initialProduct) return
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
      </div>
      <section className="card">
        <div className="form-grid">
          <div className="field">
            <label className="field-label" htmlFor="edu-prod">Nama obat</label>
            <input
              id="edu-prod"
              className="input"
              list="product-list-data"
              placeholder="Pilih dari keranjang atau ketik nama"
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
          <div className="markdown" dangerouslySetInnerHTML={{ __html: html }} />
        ) : (
          <div className="empty">
            <div>
              <div className="empty-mark" aria-hidden="true">i</div>
              Ringkasan aturan pakai, peringatan, dan sumber muncul di sini.
            </div>
          </div>
        )}
      </section>
    </section>
  )
}
