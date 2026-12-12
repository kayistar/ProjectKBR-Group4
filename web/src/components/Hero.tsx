interface Props {
  onProfile: () => void
  onCatalog: () => void
}

export default function Hero({ onProfile, onCatalog }: Props) {
  return (
    <section className="hero glass" aria-labelledby="page-title">
      <div className="hero-z">
        <div>
          <div className="eyebrow">Profil tersimpan · katalog · perbandingan</div>
          <h1 id="page-title">Cari obat yang cocok,<br />lalu periksa keamanannya.</h1>
          <p>Isi profil sekali. Setiap rekomendasi dan pemeriksaan keranjang memakai umur, kondisi, alergi, dan obat rutin yang sama.</p>
        </div>
        <div className="hero-side">
          <div className="hero-steps" aria-label="Alur penggunaan">
            <span className="hero-step">1. Profil</span>
            <span className="hero-step">2. Gejala</span>
            <span className="hero-step">3. Bandingkan &amp; Keranjang</span>
          </div>
          <div className="hero-actions">
            <button className="primary" type="button" onClick={onProfile}>Isi profil pasien</button>
            <button className="secondary" type="button" onClick={onCatalog}>Pilih keluhan</button>
          </div>
        </div>
      </div>
    </section>
  )
}
