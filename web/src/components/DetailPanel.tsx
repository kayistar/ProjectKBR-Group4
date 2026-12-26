import { humanizeConditions } from '../lib/format'
import type { Kondisi, MetaProduct, PartnerResponse, T2Response, T4Response } from '../types'

interface Props {
  product: MetaProduct
  compare: T2Response | null
  partners: PartnerResponse | null
  kondisiList: Kondisi[]
  subCondition: string
  onSubConditionChange: (kondisi: string) => void
  substitution: T4Response | null
  subLoading: boolean
  loading: boolean
  onBack: () => void
  onAdd: (slug: string) => void
  onEducation: (slug: string) => void
}

const money = (value: number | null | undefined) =>
  value == null ? 'Harga belum tersedia' : `Rp${Number(value).toLocaleString('id-ID')}`

export default function DetailPanel({
  product,
  compare,
  partners,
  kondisiList,
  subCondition,
  onSubConditionChange,
  substitution,
  subLoading,
  loading,
  onBack,
  onAdd,
  onEducation,
}: Props) {
  const alternatives = compare?.alternatif_lebih_murah ?? []
  const mono = compare?.alternatif_mono_kandungan ?? []
  const interactions = partners?.interaksi ?? []
  const duplicates = partners?.duplikat_kandungan ?? []

  return (
    <div className="compare-screen" aria-live="polite">
      <div className="section-head" style={{ marginBottom: 14 }}>
        <div>
          <div className="eyebrow">Perbandingan &amp; Keamanan Obat</div>
          <h2 className="section-title" id="title-bandingkan">Detail perbandingan obat</h2>
        </div>
        <button className="secondary" type="button" onClick={onBack}>← Kembali ke daftar obat</button>
      </div>

      <section className="card">
        <div className="detail-head">
          <div style={{ display: 'flex', gap: 14, alignItems: 'center', minWidth: 0 }}>
            {product.image_url && (
              <img
                className="detail-thumb"
                src={product.image_url}
                alt={product.nama}
                loading="lazy"
                onError={(e) => { e.currentTarget.style.display = 'none' }}
              />
            )}
            <div>
              <h3>{product.nama}</h3>
              <div className="product-comp" style={{ marginTop: 4 }}>{product.komposisi}</div>
              <div className="product-meta">{product.golongan || 'Golongan tidak tercatat'} · {product.kemasan || ''}</div>
            </div>
          </div>
          <span className="price-tag">{money(product.harga_rp)}</span>
        </div>
        <div className="actions">
          <button className="primary" type="button" onClick={() => onAdd(product.slug)}>+ Tambah ke keranjang</button>
          <button className="secondary" type="button" onClick={() => onEducation(product.slug)}>Lihat edukasi obat</button>
        </div>
      </section>

      <div className="compare-grid">
        <section className="card">
          <div className="group-title" style={{ marginTop: 0 }}>Harga lebih murah, kandungan sama</div>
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
        </section>

        <section className="card">
          <div className="group-title" style={{ marginTop: 0 }}>Jangan digabung dengan</div>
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
        </section>
      </div>

      <section className="card">
        <div className="group-title" style={{ marginTop: 0 }}>Substitusi aman untuk kondisi khusus (T4)</div>
        <div className="field" style={{ marginBottom: 8, maxWidth: 360 }}>
          <select
            className="input"
            aria-label="Pilih kondisi pasien untuk cek substitusi aman"
            value={subCondition}
            onChange={(event) => onSubConditionChange(event.target.value)}
          >
            <option value="">-- Pilih kondisi pasien --</option>
            {kondisiList.map((k) => (
              <option key={k.id} value={k.id}>{k.label}</option>
            ))}
          </select>
        </div>
        {!subCondition ? (
          <p className="card-lead">Pilih kondisi pasien (mis. Hipertensi atau BPH) untuk mencari pengganti yang aman.</p>
        ) : subLoading ? (
          <div className="empty" style={{ minHeight: 70 }}>Mencari alternatif aman…</div>
        ) : substitution ? (
          substitution.alasan_penolakan.length > 0 ? (
            <>
              <div className="warn">
                {substitution.alasan_penolakan.map((reason) => (
                  <div key={reason}>{humanizeConditions(reason, kondisiList)}</div>
                ))}
              </div>
              {substitution.alternatif_aman.length > 0 ? (
                <div className="top-grid" style={{ marginTop: 10 }}>
                  {substitution.alternatif_aman.map((alt) => (
                    <article className="product" key={alt.slug ?? alt.nama}>
                      <div className="product-name">{alt.nama} <span className="badge Pantau">Aman</span></div>
                      <span className="product-price">{money(alt.harga_rp)}</span>
                      <div className="product-comp">{alt.komposisi}</div>
                      <div className="product-meta">Menutup gejala: {alt.gejala_tercakup.join(', ')}</div>
                      {alt.slug && (
                        <div className="product-actions">
                          <button className="mini" type="button" onClick={() => onAdd(alt.slug!)}>+ Keranjang</button>
                          <button className="mini" type="button" onClick={() => onEducation(alt.slug!)}>Edukasi</button>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              ) : (
                <p className="card-lead" style={{ marginTop: 8 }}>Belum ditemukan alternatif swamedikasi bebas kontraindikasi untuk kondisi ini — konsultasikan ke apoteker.</p>
              )}
            </>
          ) : (
            <p className="card-lead">Tidak ada kontraindikasi tercatat pada produk ini untuk kondisi terpilih.</p>
          )
        ) : null}
      </section>
    </div>
  )
}
