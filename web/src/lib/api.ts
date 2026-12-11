import type {
  Meta,
  PartnerResponse,
  T1Response,
  T2Response,
  T3Response,
  T4Response,
} from '../types'

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init)
  const data = (await res.json()) as T & { error?: string }
  if (!res.ok || data.error) {
    throw new Error(data.error || `Permintaan gagal (${res.status})`)
  }
  return data
}

function post<T>(url: string, body: unknown): Promise<T> {
  return request<T>(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

export const api = {
  meta: (): Promise<Meta> => request<Meta>('/api/meta'),
  t1: (payload: {
    gejala_ids: string[]
    durasi_hari: number
    umur_tahun: number
    kondisi: string[]
    obat_rutin: string[]
    alergi_keywords: string[]
    top_n?: number
  }): Promise<T1Response> => post<T1Response>('/api/t1', payload),
  t2: (product: string, limit = 5): Promise<T2Response> =>
    post<T2Response>('/api/t2', { product, limit }),
  t3: (payload: {
    products: string[]
    obat_rutin: string[]
    kondisi: string[]
  }): Promise<T3Response> => post<T3Response>('/api/t3', payload),
  t4: (product: string, kondisi: string, limit = 3): Promise<T4Response> =>
    post<T4Response>('/api/t4', { product, kondisi, limit }),
  t5: (product: string): Promise<{ markdown: string }> =>
    post<{ markdown: string }>('/api/t5', { product }),
  partners: (product: string): Promise<PartnerResponse> =>
    post<PartnerResponse>('/api/partners', { product }),
}
