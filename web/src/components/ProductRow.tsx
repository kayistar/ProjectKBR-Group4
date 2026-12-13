import type { AturanPakai } from '../types'

interface RowProduct {
  slug: string
  nama: string
  komposisi: string
  harga_rp: number | null
  harga_per_unit?: number | null
  satuan_unit?: string
  golongan?: string
  aturan_pakai_per_zat?: AturanPakai[]
  peringatan_produk?: string[]
  image_url?: string
}

interface Props {
  product: RowProduct
  recommended?: boolean
  selected?: boolean
  rank?: number
  onSelect: (slug: string) => void
  onAdd: (slug: string) => void
  onEducation: (slug: string) => void
}

const money = (value: number | null | undefined) =>
  value == null ? 'Harga belum tersedia' : `Rp${Number(value).toLocaleString('id-ID')}`

export default function ProductRow({ product, recommended, selected, rank, onSelect, onAdd, onEducation }: Props) {
  const price =
    product.harga_rp != null
      ? money(product.harga_rp)
      : product.harga_per_unit != null
        ? `${money(product.harga_per_unit)}/${product.satuan_unit || 'unit'}`
        : 'Harga belum tersedia'
  const rules = product.aturan_pakai_per_zat ?? []
  const warnings = product.peringatan_produk ?? []
  const validImage = product.image_url && !product.image_url.includes('noimage') ? product.image_url : ''
  return (
    <article
      className={`product${validImage ? ' with-thumb' : ''}${selected ? ' is-selected' : ''}`}
      onClick={() => onSelect(product.slug)}
      style={{ cursor: 'pointer' }}
    >
      {validImage && (
        <img
          className="product-thumb"
          src={validImage}
          alt={product.nama}
          loading="lazy"
          onError={(e) => { e.currentTarget.style.display = 'none' }}
        />
      )}
      <div className="product-name">
        {rank != null && <span className="badge Pantau" style={{ marginRight: 6 }}>Top #{rank}</span>}
        {product.nama} {recommended && <span className="badge neutral">Cocok</span>}
      </div>
      <span className="product-price">{price}</span>
      <div className="product-comp">{product.komposisi}</div>
      <div className="product-meta">{product.golongan || 'Golongan tidak tercatat'}</div>
      {(rules.length > 0 || warnings.length > 0) && (
        <details className="md-section" style={{ gridColumn: '1 / -1' }} open={recommended} onClick={(e) => e.stopPropagation()}>
          <summary>Aturan pakai &amp; peringatan ({rules.length} zat)</summary>
          {rules.map((item) => (
            <p className="product-comp" key={item.zat}>
              <strong>{item.zat}:</strong> {item.dosis} · {item.frekuensi} · {item.waktu_minum} (maks {item.maks_hari})
            </p>
          ))}
          {warnings.length > 0 && (
            <div className="warn">
              {warnings.map((w) => (
                <div key={w}>{w}</div>
              ))}
            </div>
          )}
        </details>
      )}
      <div className="product-actions">
        <button className="mini solid" type="button" onClick={(e) => { e.stopPropagation(); onSelect(product.slug) }}>Bandingkan</button>
        <button className="mini" type="button" onClick={(e) => { e.stopPropagation(); onAdd(product.slug) }}>+ Keranjang</button>
        <button className="mini" type="button" onClick={(e) => { e.stopPropagation(); onEducation(product.slug) }}>Edukasi</button>
      </div>
    </article>
  )
}
