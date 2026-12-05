interface RowProduct {
  slug: string
  nama: string
  komposisi: string
  harga_rp: number | null
  harga_per_unit?: number | null
  satuan_unit?: string
  golongan?: string
}

interface Props {
  product: RowProduct
  recommended?: boolean
  onSelect: (slug: string) => void
  onAdd: (slug: string) => void
  onEducation: (slug: string) => void
}

const money = (value: number | null | undefined) =>
  value == null ? 'Harga belum tersedia' : `Rp${Number(value).toLocaleString('id-ID')}`

export default function ProductRow({ product, recommended, onSelect, onAdd, onEducation }: Props) {
  const price =
    product.harga_rp != null
      ? money(product.harga_rp)
      : product.harga_per_unit != null
        ? `${money(product.harga_per_unit)}/${product.satuan_unit || 'unit'}`
        : 'Harga belum tersedia'
  return (
    <article className="product">
      <div className="product-name">
        {product.nama} {recommended && <span className="badge neutral">Cocok</span>}
      </div>
      <span className="product-price">{price}</span>
      <div className="product-comp">{product.komposisi}</div>
      <div className="product-meta">{product.golongan || 'Golongan tidak tercatat'}</div>
      <div className="product-actions">
        <button className="mini solid" type="button" onClick={() => onSelect(product.slug)}>Bandingkan</button>
        <button className="mini" type="button" onClick={() => onAdd(product.slug)}>+ Keranjang</button>
        <button className="mini" type="button" onClick={() => onEducation(product.slug)}>Edukasi</button>
      </div>
    </article>
  )
}
