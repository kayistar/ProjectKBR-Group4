import type { MetaProduct, PartnerResponse, T2Response } from '../types'

interface Props {
  product: MetaProduct
  compare: T2Response | null
  partners: PartnerResponse | null
  loading: boolean
  onBack: () => void
  onAdd: (slug: string) => void
  onEducation: (slug: string) => void
}

const money = (value: number | null | undefined) =>
  value == null ? 'Harga belum tersedia' : `Rp${Number(value).toLocaleString('id-ID')}`

export default function DetailPanel({ product, compare, partners, loading, onBack, onAdd, onEducation }: Props) {
  const alternatives = compare?.alternatif_lebih_murah ?? []
  const mono = compare?.alternatif_mono_kandungan ?? []
  const interactions = partners?.interaksi ?? []
  const duplicates = partners?.duplikat_kandungan ?? []

  return (
    <aside className="card" aria-live="polite">
      <button className="link back" type="button" onClick={onBack}>← Kembali ke daftar</button>
      <div className="detail-head">
        <h3>{product.nama}</h3>
        <span className="price-tag">{money(product.harga_rp)}</span>
      </div>
      <div className="product-comp">{product.komposisi}</div>
      <div className="product-meta">{product.golongan || 'Golongan tidak tercatat'} · {product.kemasan || ''}</div>
      <div className="actions">
        <button className="primary" type="button" onClick={() => onAdd(product.slug)}>Tambah ke keranjang</button>
        <button className="secondary" type="button" onClick={() => onEducation(product.slug)}>Edukasi obat</button>
      </div>

      <div className="group-title">Harga lebih murah, kandungan sama</div>
      {loading ? (
        <div className="empty" style={{ minHeight: 70 }}>Menghitung perbandingan…</div>
      ) : alternatives.length ? (
        alternatives.map((item) => (
          <article className="product" key={item.slug}>
            <div className="product-name">{item.nama}</div>
            <span className="product-price">{money(item.harga_per_unit)}/{item.satuan_unit}</span>
            <div className="product-comp">{item.kemasan || ''}</div>
            <div className="product-actions">
              <button className="mini" type="button" onClick={() => onAdd(item.slug)}>+ Keranjang</button>
            </div>
          </article>
        ))
      ) : (
        <p className="card-lead">Tidak ada alternatif sebanding yang lebih murah.</p>
      )}
      {mono.length > 0 && (
        <details className="md-section">
          <summary>Zat tunggal lebih murah ({mono.length})</summary>
          {mono.map((item) => (
            <p className="product-comp" key={item.slug}>
              {item.nama} · {item.zat_tunggal} · {money(item.harga_per_unit)}/{item.satuan_unit}
            </p>
          ))}
        </details>
      )}

      <div className="group-title">Jangan digabung dengan</div>
      {loading ? (
        <div className="empty" style={{ minHeight: 70 }}>Memeriksa interaksi…</div>
      ) : interactions.length ? (
        interactions.map((item) => (
          <article className="issue" key={`${item.zat}-${item.zat_lain}`}>
            <div className="issue-top">
              <span className="issue-kind">{item.zat} × {item.zat_lain}</span>
              <span className={`badge ${item.level}`}>{item.level}</span>
            </div>
            <p>{item.efek}</p>
            <p><strong>{item.tindak_lanjut}</strong> · {item.rekomendasi}</p>
            {item.contoh_produk.length > 0 && <p className="product-meta">Contoh: {item.contoh_produk.join(', ')}</p>}
          </article>
        ))
      ) : (
        <p className="card-lead">Tidak ada interaksi Major/Moderate tercatat untuk zat di obat ini.</p>
      )}
      {duplicates.length > 0 && (
        <details className="md-section">
          <summary>Produk dengan kandungan sama ({duplicates.length})</summary>
          {duplicates.map((item) => (
            <p className="product-comp" key={item.slug}>{item.nama} · {item.zat_bersama.join(', ')}</p>
          ))}
        </details>
      )}
    </aside>
  )
}
