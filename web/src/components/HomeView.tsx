import { useEffect, useMemo, useRef, useState } from 'react'
import type { MetaProduct, View } from '../types'
import HeroFluidCanvas from './HeroFluidCanvas'

interface Props {
  active: boolean
  products: MetaProduct[]
  productCount: number
  zatCount: number
  symptomCount: number
  kondisiCount: number
  onNavigate: (view: View) => void
  onSelectProduct: (slug: string) => void
}

interface TaskRow {
  id: string
  code: string
  name: string
  logic: string
  targetLabel: string
  targetView: View
  triggerExample: string
  safetyRule: string
  examples: string
}

const TASK_ROWS: TaskRow[] = [
  {
    id: 't1',
    code: 'T1',
    name: 'Rekomendasi Terapi Personal & Triase',
    logic: 'Filter gejala, umur, durasi, kondisi & alergi; ranking mono-zat + harga',
    targetLabel: 'Cek Keluhan',
    targetView: 'katalog',
    triggerExample: 'Hipertensi + Hidung tersumbat (durasi 2 hari) atau Demam 5 hari',
    safetyRule: 'Memblokir dekongestan simpatomimetik pada hipertensi dan menghentikan OTC saat ada red flag atau durasi > batas.',
    examples: 'TRIAGE: PANTAU · TANYA APOTEKER · SEGERA KE DOKTER',
  },
  {
    id: 't2',
    code: 'T2',
    name: 'Alternatif Lebih Murah (Setara Zat)',
    logic: 'Bandingkan harga per satuan (mL/tablet/sachet) dengan zat identik',
    targetLabel: 'Daftar Obat',
    targetView: 'daftar',
    triggerExample: 'Pilih produk kombinasi/merek populer di Daftar Obat → panel Bandingkan',
    safetyRule: 'Mengecualikan produk rusak/tanpa harga valid (dikecualikan.csv) agar perbandingan selalu adil.',
    examples: 'ZAT IDENTIK · SATUAN SEBANDING · MONO-KANDUNGAN',
  },
  {
    id: 't3',
    code: 'T3',
    name: 'Skrining Keranjang & Obat Rutin',
    logic: 'Deteksi dobel zat, dobel kelas ATC-4, interaksi kurasi + DDInter',
    targetLabel: 'Keranjang',
    targetView: 'keranjang',
    triggerExample: 'Actifed Merah + Digoxin rutin, atau Komix + Actifed (dobel DXM)',
    safetyRule: 'Pasangan tanpa bukti tidak pernah diklaim aman; status tetap InteraksiUnknown (TanyaApoteker).',
    examples: 'DUPLIKASI KANDUNGAN · ATC LEVEL-4 · INTERAKSI MAJOR/MODERATE',
  },
  {
    id: 't4',
    code: 'T4',
    name: 'Substitusi Aman Sesuai Kondisi',
    logic: 'Penjelasan alasan penolakan + rekomendasi pengganti bebas kontraindikasi',
    targetLabel: 'Daftar Obat',
    targetView: 'daftar',
    triggerExample: 'BPH + Komix (CTM), Hipertensi + Alpara (PPA), Tukak Lambung + Ibuprofen',
    safetyRule: 'Setiap kandidat pengganti diverifikasi ulang terhadap seluruh zat aktif dan kondisi pasien.',
    examples: 'BLOKIR PSE/PPA/CTM/IBUPROFEN · PENGGANTI AMAN',
  },
  {
    id: 't5',
    code: 'T5',
    name: 'Kartu Edukasi & Explainability',
    logic: 'Ringkasan dosis dewasa/anak, pantangan, alergi silang & SumberBukti',
    targetLabel: 'Edukasi',
    targetView: 'edukasi',
    triggerExample: 'Actifed Merah, Komix Jeruk Nipis, Sanmol, OB Combi, Siladex',
    safetyRule: 'Memisahkan hasil inferensi aturan ontologi dengan data kurasi klinis agar transparan.',
    examples: 'ATURAN PAKAI · BATAS BB/UMUR · ALERGI SILANG OPENFDA',
  },
]

const FAQ_DATA: Record<string, Array<{ q: string; a: string }>> = {
  UMUM: [
    {
      q: 'Apakah PharmGuard menggantikan konsultasi dokter atau apoteker?',
      a: 'Tidak. PharmGuard adalah sistem pendukung keputusan (Knowledge-Based Reasoning) untuk edukasi dan skrining awal swamedikasi batuk & pilek, bukan resep medis resmi.',
    },
    {
      q: 'Bagaimana alur penggunaan paling cepat untuk pembeli?',
      a: 'Buka menu Cek Keluhan, isi & konfirmasi biodata pasien, centang gejala yang dirasakan beserta durasinya, lalu klik "Lihat rekomendasi obat →" untuk melihat Top 5 pilihan paling aman di Daftar Obat.',
    },
    {
      q: 'Dari mana asal katalog produk dan harganya?',
      a: 'Katalog produk dan harga per unit berasal dari dataset produk apotek Indonesia terkurasi yang telah dinormalisasi satuan pakainya (mL, tablet, kapsul, sachet) dan disaring dari data tidak lengkap.',
    },
  ],
  KEAMANAN: [
    {
      q: 'Mengapa sistem bisa menolak seluruh obat bebas dan menyuruh ke dokter?',
      a: 'Jika terdeteksi gejala bahaya (Red Flag seperti batuk berdarah, sesak napas, nyeri dada), usia anak < 2 tahun, atau durasi melebihi batas aman (mis. demam > 3 hari), triase otomatis menjadi SegeraKeDokter dan rekomendasi OTC dihentikan.',
    },
    {
      q: 'Apa dasar pengurutan Top 5 rekomendasi obat?',
      a: 'Setelah lolos seluruh filter keamanan profil (umur, kondisi, alergi, interaksi), sistem memprioritaskan jumlah zat aktif paling minimal (prinsip farmakoterapi rasional) lalu harga per unit paling ekonomis.',
    },
  ],
  INTERAKSI: [
    {
      q: 'Bagaimana jika pasangan dua obat tidak ada di database interaksi?',
      a: 'Sistem menerapkan prinsip kehati-hatian klinis: pasangan yang belum tercatat selalu berstatus tidak_diketahui dengan tindak lanjut TanyaApoteker, dan tidak pernah diklaim aman secara otomatis.',
    },
    {
      q: 'Apa bedanya Duplikasi Kandungan dan Duplikasi Kelas ATC?',
      a: 'Duplikasi Kandungan terjadi jika dua produk mengandung zat aktif persis sama (mis. sama-sama Paracetamol). Duplikasi Kelas ATC mendeteksi zat berbeda yang masih satu golongan terapi WHO ATC Level-4 (mis. dua dekongestan atau dua antihistamin gen-1).',
    },
  ],
  'DATA KB': [
    {
      q: 'Apa peran ontologi OWL 2 DL dan reasoner HermiT di proyek ini?',
      a: 'Basis pengetahuan memakai ontologi OWL 2 DL (SROIQ(D) + 11 aturan SWRL) yang divalidasi dengan HermiT dan ROBOT untuk klasifikasi produk serta deteksi polifarmasi/duplikasi, lalu dipadukan dengan engine Python untuk penyaringan personal real-time.',
    },
    {
      q: 'Bagaimana validasi akurasi sistem ini diuji?',
      a: 'Seluruh skenario T1–T5 diuji melalui rangkaian uji regresi otomatis (test_kbr_regression.py) mencakup skrining hipertensi, BPH, kehamilan, anak, interaksi Digoxin, substitusi PPA/Ephedrine, dan uji negatif status Unknown.',
    },
  ],
}

function CountUp({ target, trigger, suffix = '', pad = 0 }: { target: number; trigger: boolean; suffix?: string; pad?: number }) {
  const [val, setVal] = useState(0)

  useEffect(() => {
    if (!trigger) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      setVal(target)
      return
    }
    let raf = 0
    const start = performance.now()
    const duration = 900
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      setVal(Math.round(target * eased))
      if (t < 1) raf = window.requestAnimationFrame(step)
    }
    raf = window.requestAnimationFrame(step)
    return () => window.cancelAnimationFrame(raf)
  }, [target, trigger])

  const formatted = pad > 0 ? String(val).padStart(pad, '0') : val.toLocaleString('en-US')
  return <>{formatted}{suffix}</>
}

export default function HomeView({
  active,
  products,
  productCount,
  zatCount,
  symptomCount,
  kondisiCount,
  onNavigate,
  onSelectProduct,
}: Props) {
  const homeRef = useRef<HTMLDivElement | null>(null)
  const runwayRef = useRef<HTMLDivElement | null>(null)
  const dialRunwayRef = useRef<HTMLElement | null>(null)
  const clickLockUntilRef = useRef(0)
  const flowProgressRef = useRef(0)
  const carouselRef = useRef<HTMLDivElement | null>(null)

  const [flowProgress, setFlowProgress] = useState(0)
  const [dialProgress, setDialProgress] = useState(0)
  const [pageProgress, setPageProgress] = useState(0)
  const [carouselProgress, setCarouselProgress] = useState(0.15)
  const [carouselIdx, setCarouselIdx] = useState(0)
  const [openRxId, setOpenRxId] = useState<string>('t1')
  const [dialIdx, setDialIdx] = useState(0)
  const [faqTab, setFaqTab] = useState<string>('UMUM')
  const [openFaq, setOpenFaq] = useState<number>(0)
  const [numbersTriggered, setNumbersTriggered] = useState(false)

  const featuredProducts = useMemo(() => {
    const withImage = products.filter((p) => p.image_url && !p.image_url.includes('noimage'))
    const pool = withImage.length >= 8 ? withImage : products
    return pool.slice(0, 8)
  }, [products])

  // Scroll-scrubbed Hero -> Orbital Wave progress + global scroll progress
  useEffect(() => {
    if (!active) return
    let raf = 0
    const updateScroll = () => {
      raf = 0
      const doc = document.documentElement
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight)
      setPageProgress(Math.min(1, Math.max(0, window.scrollY / maxScroll)))

      const el = runwayRef.current
      if (el) {
        if (window.innerWidth <= 960) {
          flowProgressRef.current = 0
          setFlowProgress(0)
        } else {
          const rect = el.getBoundingClientRect()
          const runwayDist = Math.max(1, el.offsetHeight - window.innerHeight)
          const raw = Math.min(1, Math.max(0, -rect.top / runwayDist))
          flowProgressRef.current = raw
          setFlowProgress(raw)
        }
      }

      const dialEl = dialRunwayRef.current
      if (dialEl && window.innerWidth > 960) {
        const dRect = dialEl.getBoundingClientRect()
        const dDist = Math.max(1, dialEl.offsetHeight - window.innerHeight)
        const dRaw = Math.min(1, Math.max(0, -dRect.top / dDist))
        setDialProgress(dRaw)
        if (dRect.top <= 40 && dRect.bottom >= window.innerHeight - 40 && Date.now() > clickLockUntilRef.current) {
          const nextIdx = Math.min(TASK_ROWS.length - 1, Math.floor(dRaw * TASK_ROWS.length * 0.999))
          setDialIdx((prev) => (prev === nextIdx ? prev : nextIdx))
        }
      }
    }

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(updateScroll)
    }

    updateScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      if (raf) window.cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [active])

  // Scroll-triggered reveal animations via IntersectionObserver
  useEffect(() => {
    if (!active || !homeRef.current) return
    const items = Array.from(homeRef.current.querySelectorAll<HTMLElement>('[data-reveal]'))
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'))
      setNumbersTriggered(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            if (entry.target.classList.contains('nv-numbers-sec')) {
              setNumbersTriggered(true)
            }
            observer.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.14, rootMargin: '0px 0px -40px 0px' },
    )

    items.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [active])

  function handleTrackScroll() {
    const el = carouselRef.current
    if (!el) return
    const max = Math.max(1, el.scrollWidth - el.clientWidth)
    const ratio = Math.min(1, Math.max(0, el.scrollLeft / max))
    setCarouselProgress(0.15 + ratio * 0.85)
    const idx = Math.min(featuredProducts.length - 1, Math.round(ratio * (featuredProducts.length - 1)))
    setCarouselIdx(idx)
  }

  function scrollCarousel(dir: -1 | 1) {
    const next = Math.max(0, Math.min(featuredProducts.length - 1, carouselIdx + dir))
    setCarouselIdx(next)
    if (carouselRef.current) {
      carouselRef.current.scrollBy({ left: dir * 320, behavior: 'smooth' })
    }
  }

  const heroOpacity = Math.max(0, 1 - flowProgress * 2.5)
  const heroLift = -flowProgress * 75
  const orbitFadeIn = Math.min(1, Math.max(0, (flowProgress - 0.2) / 0.3))
  const orbitFadeOut = Math.min(1, Math.max(0, (0.96 - flowProgress) / 0.26))
  const orbitOpacity = Math.min(orbitFadeIn, orbitFadeOut)
  const orbitLift = flowProgress > 0.7 ? -(flowProgress - 0.7) * 180 : (1 - orbitFadeIn) * 28
  const orbitScale = 0.93 + Math.min(0.07, orbitFadeIn * 0.07) + Math.max(0, flowProgress - 0.7) * 0.08
  const orbitSpinExtra = flowProgress * 130

  function handleSelectDial(idx: number) {
    setDialIdx(idx)
    setDialProgress((idx + 0.15) / TASK_ROWS.length)
    clickLockUntilRef.current = Date.now() + 700
    const dialEl = dialRunwayRef.current
    if (dialEl && window.innerWidth > 960) {
      const runwayTop = window.scrollY + dialEl.getBoundingClientRect().top
      const dDist = Math.max(1, dialEl.offsetHeight - window.innerHeight)
      const targetY = runwayTop + ((idx + 0.35) / TASK_ROWS.length) * dDist
      window.scrollTo({ top: targetY, behavior: 'smooth' })
    }
  }

  const activeDial = TASK_ROWS[dialIdx] ?? TASK_ROWS[0]
  const dialAngle = -90 + (dialProgress > 0 && dialProgress < 1 ? dialProgress * 288 : (dialIdx / TASK_ROWS.length) * 360)
  const dialTickSpin = dialProgress * 180 + dialIdx * 24

  return (
    <div ref={homeRef} className={`view nv-home${active ? ' active' : ''}`}>
      <div className="nv-scroll-bar" aria-hidden="true">
        <span style={{ transform: `scaleX(${pageProgress})` }} />
      </div>

      {/* 1 & 2. SCROLL-PINNED FLUID HERO -> SURGING WAVE -> 3-ARC ORBITAL STAGE */}
      <section ref={runwayRef} className="nv-flow-runway" aria-labelledby="home-title">
        <div className="nv-flow-sticky">
          <HeroFluidCanvas progressRef={flowProgressRef} />
          <div className="nv-hero-scrim" style={{ opacity: heroOpacity }} aria-hidden="true" />

          {/* Layer A: Hero Copy & CTA (fades & lifts as user scrolls) */}
          <div
            className="nv-hero-inner nv-flow-layer"
            style={{
              opacity: heroOpacity,
              transform: `translate3d(0, ${heroLift}px, 0)`,
              pointerEvents: heroOpacity < 0.15 ? 'none' : 'auto',
            }}
          >
            <div className="nv-hero-top">
              <span className="nv-mono-pill">PHARMGUARD · KNOWLEDGE-BASED REASONING · V2.0</span>
              <span className="nv-mono-hint">SCROLL UNTUK TRANSISI FLUID · GERAKKAN KURSOR</span>
            </div>

            <div className="nv-hero-bottom">
              <div className="nv-hero-copy">
                <h1 id="home-title">
                  Swamedikasi Lebih Aman.<br />Keputusan Lebih Tepat.
                </h1>
                <p>
                  Asisten pendukung keputusan klinis berbasis ontologi OWL 2 DL yang mereplikasi 5 peran apoteker: menyaring obat sesuai profil, mencegah interaksi berbahaya, dan mencari alternatif lebih hemat.
                </p>
              </div>
              <div className="nv-hero-actions">
                <button className="nv-btn-primary" type="button" onClick={() => onNavigate('katalog')}>
                  <span>Mulai Cek Keluhan</span>
                  <span aria-hidden="true">→</span>
                </button>
                <button className="nv-btn-ghost" type="button" onClick={() => onNavigate('daftar')}>
                  Jelajahi Katalog
                </button>
              </div>
            </div>
          </div>

          {/* Layer B: 3-Arc Orbital Stage (fades in AND fades out smoothly with white wave exit) */}
          <div
            className="nv-orbit-layer nv-flow-layer"
            style={{
              opacity: orbitOpacity,
              transform: `translate3d(0, ${orbitLift}px, 0) scale(${orbitScale})`,
              pointerEvents: orbitOpacity < 0.25 ? 'none' : 'auto',
            }}
          >
            <div className="nv-orbit-ring" aria-hidden="true">
              <svg
                viewBox="0 0 420 420"
                className="nv-orbit-svg"
                style={{ transform: `rotate(${orbitSpinExtra}deg)` }}
              >
                <circle cx="210" cy="210" r="186" className="nv-arc-bg" />
                <circle cx="210" cy="210" r="186" className="nv-arc-seg a1" />
                <circle cx="210" cy="210" r="186" className="nv-arc-seg a2" />
                <circle cx="210" cy="210" r="186" className="nv-arc-seg a3" />
              </svg>
            </div>
            <div className="nv-orbit-center">
              <div className="nv-orbit-label nv-o1"><span className="dot" /> 01 ONTOLOGI OWL 2 DL</div>
              <p>
                Kami menghubungkan <strong>ontologi medis</strong>, <strong>data kurasi klinis</strong>, dan <strong>katalog apotek Indonesia</strong> untuk menghadirkan swamedikasi batuk &amp; pilek yang terukur.
              </p>
              <div className="nv-orbit-bottom-labels">
                <span className="nv-orbit-label"><span className="dot" /> 02 REASONING HERMIT &amp; SWRL</span>
                <span className="nv-orbit-label"><span className="dot" /> 03 5 TUGAS APOTEKER</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. CONSUMER CATALOG CAROUSEL */}
      <section data-reveal className="nv-section nv-carousel-sec nv-reveal-sec" aria-labelledby="nv-range-title">
        <div className="nv-sec-head">
          <div>
            <div className="nv-eyebrow">KATALOG · SWAMEDIKASI BATUK &amp; PILEK</div>
            <h2 id="nv-range-title">Obat berkualitas.<br />Pilihan lebih aman.</h2>
          </div>
          <div className="nv-sec-right">
            <span className="nv-counter">{String(carouselIdx + 1).padStart(2, '0')} / {String(featuredProducts.length).padStart(2, '0')}</span>
            <div className="nv-arrows">
              <button type="button" className="nv-sq-btn" aria-label="Produk sebelumnya" onClick={() => scrollCarousel(-1)}>←</button>
              <button type="button" className="nv-sq-btn" aria-label="Produk berikutnya" onClick={() => scrollCarousel(1)}>→</button>
            </div>
            <button type="button" className="nv-btn-solid" onClick={() => onNavigate('daftar')}>
              Explore Katalog →
            </button>
          </div>
        </div>

        <div className="nv-track" ref={carouselRef} onScroll={handleTrackScroll}>
          {featuredProducts.map((item) => (
            <article
              key={item.slug}
              className="nv-prod-card"
              onClick={() => onSelectProduct(item.slug)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') onSelectProduct(item.slug)
              }}
            >
              <div className="nv-prod-visual">
                <span className="nv-frosted-pill">{item.indikasi[0] || 'BATUK & PILEK'}</span>
                {item.image_url ? (
                  <img
                    src={item.image_url}
                    alt={item.nama}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none'
                    }}
                  />
                ) : (
                  <div className="nv-prod-emblem" aria-hidden="true">Rx</div>
                )}
              </div>
              <div className="nv-prod-info">
                <h3>{item.nama}</h3>
                <p>{item.komposisi}</p>
                <div className="nv-prod-badges">
                  <span className="nv-hairline-tag">
                    {item.harga_rp != null ? `Rp${item.harga_rp.toLocaleString('id-ID')}` : 'Cek Detail'}
                  </span>
                  {item.golongan && <span className="nv-hairline-tag">{item.golongan}</span>}
                </div>
              </div>
            </article>
          ))}
        </div>
        <div className="nv-track-progress" aria-hidden="true">
          <span style={{ width: `${Math.round(carouselProgress * 100)}%` }} />
        </div>
      </section>

      {/* 4. PHARMGUARD IN NUMBERS (Animated Counters on Scroll) */}
      <section data-reveal className="nv-section nv-numbers-sec nv-reveal-sec" aria-labelledby="nv-num-title">
        <div className="nv-numbers-split">
          <div className="nv-numbers-visual">
            <div className="nv-visual-card">
              <div className="nv-eyebrow light">ARSITEKTUR KLINIS · SROIQ(D)</div>
              <h2 id="nv-num-title">Dibangun di atas basis pengetahuan yang terverifikasi.</h2>
              <div className="nv-visual-metrics">
                <div>
                  <span className="nv-mono-small">LOGICAL AXIOMS</span>
                  <strong><CountUp target={9146} trigger={numbersTriggered} suffix="+" /></strong>
                </div>
                <div>
                  <span className="nv-mono-small">ATURAN SWRL</span>
                  <strong><CountUp target={11} trigger={numbersTriggered} suffix=" Rules" /></strong>
                </div>
                <div>
                  <span className="nv-mono-small">UJI REGRESI</span>
                  <strong><CountUp target={100} trigger={numbersTriggered} suffix="% Pass" /></strong>
                </div>
              </div>
              <button className="nv-btn-ghost" type="button" onClick={() => onNavigate('katalog')}>
                Uji Dengan Profilmu →
              </button>
            </div>
          </div>

          <div className="nv-numbers-right">
            <div className="nv-num-grid">
              <div className="nv-num-cell">
                <strong><CountUp target={productCount} trigger={numbersTriggered} suffix="+" /></strong>
                <span>PRODUK KATALOG APOTEK</span>
              </div>
              <div className="nv-num-cell">
                <strong><CountUp target={zatCount} trigger={numbersTriggered} /></strong>
                <span>ZAT AKTIF TERKURASI</span>
              </div>
              <div className="nv-num-cell">
                <strong><CountUp target={symptomCount} trigger={numbersTriggered} /></strong>
                <span>GEJALA SYMPTOM ONTOLOGY</span>
              </div>
              <div className="nv-num-cell">
                <strong><CountUp target={178} trigger={numbersTriggered} /></strong>
                <span>PASANGAN INTERAKSI OBAT</span>
              </div>
              <div className="nv-num-cell">
                <strong><CountUp target={kondisiCount} trigger={numbersTriggered} /></strong>
                <span>KONDISI KHUSUS PASIEN</span>
              </div>
              <div className="nv-num-cell">
                <strong><CountUp target={5} trigger={numbersTriggered} pad={2} /></strong>
                <span>TUGAS APOTEKER (T1–T5)</span>
              </div>
            </div>
            <p className="nv-num-desc">
              Setiap rekomendasi memisahkan hasil inferensi aturan klinis dari data kurasi katalog, sehingga setiap alasan penolakan atau peringatan dapat dijelaskan secara transparan kepada pasien.
            </p>
          </div>
        </div>
      </section>

      {/* 5. INTERACTIVE TASK MATRIX ACCORDION */}
      <section data-reveal className="nv-section nv-rx-sec nv-reveal-sec" aria-labelledby="nv-rx-title">
        <div className="nv-sec-head">
          <div>
            <div className="nv-eyebrow">KAPABILITAS SISTEM · T1–T5</div>
            <h2 id="nv-rx-title">Lima Peran Apoteker</h2>
          </div>
          <div className="nv-big-stat">
            <strong>05</strong>
            <span>MODUL PENALARAN AKTIF</span>
          </div>
        </div>

        <div className="nv-table">
          <div className="nv-table-head">
            <span>KODE</span>
            <span>PERAN APOTEKER</span>
            <span>MEKANISME</span>
            <span>MODUL</span>
          </div>
          {TASK_ROWS.map((row) => {
            const isOpen = openRxId === row.id
            return (
              <div key={row.id} className={`nv-table-item${isOpen ? ' open' : ''}`}>
                <button
                  type="button"
                  className="nv-table-row"
                  aria-expanded={isOpen}
                  onClick={() => setOpenRxId(isOpen ? '' : row.id)}
                >
                  <span className="nv-code">{row.code}</span>
                  <strong>{row.name}</strong>
                  <span className="nv-logic">{row.logic}</span>
                  <span className="nv-toggle">
                    <span className="nv-hairline-tag">{row.targetLabel}</span>
                    <span className="nv-plus">{isOpen ? '×' : '+'}</span>
                  </span>
                </button>
                {isOpen && (
                  <div className="nv-table-drawer">
                    <div>
                      <span className="nv-mono-small">CONTOH PEMICU</span>
                      <p>{row.triggerExample}</p>
                    </div>
                    <div>
                      <span className="nv-mono-small">PRINSIP KEAMANAN</span>
                      <p>{row.safetyRule}</p>
                    </div>
                    <div className="nv-drawer-cta">
                      <button type="button" className="nv-btn-solid" onClick={() => onNavigate(row.targetView)}>
                        Buka {row.targetLabel} →
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </section>

      {/* 6. SCROLL-PINNED RADIAL DIAL MECHANISM SHOWCASE */}
      <section ref={dialRunwayRef} className="nv-dial-runway" aria-labelledby="nv-dial-title">
        <div className="nv-dial-sticky">
          <div className="nv-eyebrow" style={{ textAlign: 'center', marginBottom: 8 }}>
            ALUR PENALARAN INTERAKTIF · SCROLL UNTUK MEMUTAR
          </div>
          <h2 id="nv-dial-title" className="nv-dial-heading">Jelajahi Mekanisme Tiap Task</h2>

          <div className="nv-dial-grid">
            <div className="nv-dial-rail" role="tablist" aria-label="Pilih mekanisme task">
              {TASK_ROWS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={dialIdx === idx}
                  className={`nv-dial-item${dialIdx === idx ? ' active' : ''}`}
                  onClick={() => handleSelectDial(idx)}
                >
                  <span className="nv-dial-num">{String(idx + 1).padStart(3, '0')}</span>
                  <span>{item.name.split('&')[0].trim()}</span>
                </button>
              ))}
            </div>

            <div className="nv-dial-center">
              <div className="nv-dial-ring">
                <svg viewBox="0 0 260 260" className="nv-dial-svg" aria-hidden="true">
                  <circle
                    cx="130"
                    cy="130"
                    r="112"
                    stroke="rgba(8,27,75,0.14)"
                    strokeWidth="2"
                    strokeDasharray="2 8"
                    fill="none"
                    transform={`rotate(${dialTickSpin} 130 130)`}
                  />
                  <circle cx="130" cy="130" r="88" stroke="rgba(14,107,255,0.22)" strokeWidth="1" fill="rgba(238,244,251,0.78)" />
                  <g transform={`rotate(${dialAngle} 130 130)`} style={{ transition: 'transform 0.16s ease-out' }}>
                    <path d="M 130 18 A 112 112 0 0 1 227 74" stroke="#0e6bff" strokeWidth="3.5" strokeLinecap="round" fill="none" />
                    <circle cx="227" cy="74" r="5" fill="#0e6bff" />
                  </g>
                </svg>
                <div className="nv-dial-core">
                  <span className="nv-mono-small">{activeDial.code}</span>
                  <strong>{activeDial.targetLabel}</strong>
                </div>
              </div>
            </div>

            <div className="nv-dial-detail" key={activeDial.id}>
              <span className="nv-counter">0{dialIdx + 1} / 0{TASK_ROWS.length}</span>
              <h3>{activeDial.name}</h3>
              <p>{activeDial.safetyRule}</p>
              <div className="nv-mono-tags">{activeDial.examples}</div>
              <button type="button" className="nv-btn-solid" style={{ marginTop: 14 }} onClick={() => onNavigate(activeDial.targetView)}>
                Coba {activeDial.code} Sekarang →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 7. DUAL SUPPORT SPLIT PANELS */}
      <section data-reveal className="nv-section nv-reveal-sec" aria-label="Dukungan Pengguna dan Klinis">
        <div className="nv-eyebrow" style={{ marginBottom: 10 }}>INFORMASI · DUKUNGAN</div>
        <div className="nv-split-panels">
          <div className="nv-panel ice">
            <h3>Untuk Pasien &amp; Pembeli</h3>
            <p>Cek keamanan obat batuk dan pilek sesuai umur, kondisi penyerta, alergi, dan obat rutin sebelum membeli.</p>
            <div className="nv-panel-links">
              <button type="button" onClick={() => onNavigate('katalog')}>Mulai Skrining Profil &amp; Gejala <span>→</span></button>
              <button type="button" onClick={() => onNavigate('edukasi')}>Baca Kartu Edukasi Obat <span>→</span></button>
            </div>
            <div className="nv-panel-foot">PRINSIP KLINIS · BUKAN PENGGANTI RESEP DOKTER</div>
          </div>

          <div className="nv-panel navy">
            <h3>Untuk Tinjauan &amp; Evaluasi</h3>
            <p>Telusuri perbandingan harga per unit, skrining polifarmasi keranjang, dan substitusi aman berbasis OWL 2 DL.</p>
            <div className="nv-panel-links">
              <button type="button" onClick={() => onNavigate('daftar')}>Buka Katalog &amp; Substitusi Aman <span>→</span></button>
              <button type="button" onClick={() => onNavigate('keranjang')}>Uji Skrining Keranjang &amp; Interaksi <span>→</span></button>
            </div>
            <div className="nv-panel-foot">UNKNOWN ≠ AMAN · STATUS DEFAULT TANYAAPOTEKER</div>
          </div>
        </div>
      </section>

      {/* 8. TABBED FAQs */}
      <section data-reveal className="nv-section nv-faq-sec nv-reveal-sec" aria-labelledby="nv-faq-title">
        <div className="nv-faq-grid">
          <div>
            <div className="nv-eyebrow">PERTANYAAN UMUM</div>
            <h2 id="nv-faq-title">FAQs</h2>
            <p className="nv-faq-intro">
              Ringkasan cara kerja, prinsip keamanan swamedikasi, dan sumber basis pengetahuan PharmGuard.
            </p>
          </div>
          <div>
            <div className="nv-faq-tabs" role="tablist">
              {Object.keys(FAQ_DATA).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={faqTab === tab}
                  className={`nv-faq-tab${faqTab === tab ? ' active' : ''}`}
                  onClick={() => {
                    setFaqTab(tab)
                    setOpenFaq(0)
                  }}
                >
                  {tab}
                </button>
              ))}
            </div>
            <div className="nv-faq-list">
              {(FAQ_DATA[faqTab] ?? []).map((item, idx) => {
                const isOpen = openFaq === idx
                return (
                  <div key={item.q} className="nv-faq-item">
                    <button
                      type="button"
                      className="nv-faq-q"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    >
                      <span>{item.q}</span>
                      <span className="nv-plus">{isOpen ? '×' : '+'}</span>
                    </button>
                    {isOpen && <p className="nv-faq-a">{item.a}</p>}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 9. PRE-FOOTER CTA & CLOSING REVEAL */}
      <section data-reveal className="nv-prefooter nv-reveal-sec">
        <div className="nv-prefooter-content">
          <h2>Bersama, Wujudkan Swamedikasi yang Lebih Aman.</h2>
          <div className="nv-prefooter-bottom">
            <p>Mulai dari biodata pasien, pilih keluhan yang dirasakan, dan dapatkan Top 5 rekomendasi obat paling rasional beserta skrining interaksinya.</p>
            <button className="nv-btn-primary" type="button" onClick={() => onNavigate('katalog')}>
              <span>Mulai Sekarang</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      </section>

      <section data-reveal className="nv-reveal nv-reveal-sec" aria-hidden="true">
        <div className="nv-reveal-word">PHARMGUARD</div>
        <div className="nv-reveal-meta">PROJECT KBR · GROUP 4 · UNS</div>
      </section>
    </div>
  )
}
