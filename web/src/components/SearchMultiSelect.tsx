import { useEffect, useMemo, useRef, useState } from 'react'

export interface SelectOption {
  value: string
  label: string
  detail?: string
}

interface Props {
  id: string
  placeholder: string
  options: SelectOption[]
  selected: string[]
  onChange: (next: string[]) => void
}

export default function SearchMultiSelect({ id, placeholder, options, selected, onChange }: Props) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    function handleOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  const selectedSet = useMemo(() => new Set(selected.map((s) => s.toLowerCase())), [selected])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return options.filter((opt) => {
      if (selectedSet.has(opt.value.toLowerCase())) return false
      if (!q) return true
      return (
        opt.label.toLowerCase().includes(q) ||
        opt.value.toLowerCase().includes(q) ||
        (opt.detail?.toLowerCase().includes(q) ?? false)
      )
    })
  }, [options, query, selectedSet])

  function addItem(value: string) {
    if (!selectedSet.has(value.toLowerCase())) {
      onChange([...selected, value])
    }
    setQuery('')
  }

  function removeItem(value: string) {
    onChange(selected.filter((item) => item.toLowerCase() !== value.toLowerCase()))
  }

  return (
    <div className="ms-wrap" ref={containerRef}>
      <div
        className={`ms-box${open ? ' open' : ''}`}
        onClick={() => setOpen(true)}
      >
        {selected.map((val) => {
          const match = options.find((o) => o.value.toLowerCase() === val.toLowerCase())
          return (
            <span className="ms-tag" key={val}>
              <span>{match?.label ?? val}</span>
              <button
                type="button"
                aria-label={`Hapus ${val}`}
                onClick={(event) => {
                  event.stopPropagation()
                  removeItem(val)
                }}
              >
                ×
              </button>
            </span>
          )
        })}
        <input
          id={id}
          className="ms-input"
          type="text"
          autoComplete="off"
          placeholder={selected.length ? 'Cari & tambah lagi…' : placeholder}
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(event) => {
            setQuery(event.target.value)
            setOpen(true)
          }}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              setOpen(false)
            } else if (event.key === 'Enter' && open && filtered.length > 0) {
              event.preventDefault()
              addItem(filtered[0].value)
            } else if (event.key === 'Backspace' && !query && selected.length > 0) {
              removeItem(selected[selected.length - 1])
            }
          }}
        />
        <span className="ms-caret" aria-hidden="true">▾</span>
      </div>

      {open && (
        <div className="ms-dropdown" role="listbox" aria-label={placeholder}>
          {filtered.length > 0 ? (
            filtered.map((opt) => (
              <button
                key={opt.value}
                type="button"
                className="ms-opt"
                role="option"
                onClick={() => addItem(opt.value)}
              >
                <strong>{opt.label}</strong>
                {opt.detail && <small>{opt.detail}</small>}
              </button>
            ))
          ) : (
            <div className="ms-empty">
              {query.trim()
                ? `Tidak ditemukan "${query.trim()}" di basis pengetahuan.`
                : 'Semua pilihan sudah dipilih.'}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
