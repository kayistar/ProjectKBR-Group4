import type { Gender, Profile } from '../types'

const PROFILE_KEY = 'kbr_care_profile_v1'
const CART_KEY = 'kbr_care_cart_v1'

const DEFAULT_PROFILE: Profile = {
  jenis_kelamin: '',
  umur: '',
  alergi: '',
  rutin: '',
  kondisi: [],
}

export function loadProfile(): Profile {
  try {
    const raw = localStorage.getItem(PROFILE_KEY)
    if (!raw) return DEFAULT_PROFILE
    const parsed = JSON.parse(raw) as Partial<Profile>
    const jk: Gender = parsed.jenis_kelamin === 'L' || parsed.jenis_kelamin === 'P' ? parsed.jenis_kelamin : ''
    return {
      jenis_kelamin: jk,
      umur: typeof parsed.umur === 'string' ? parsed.umur : '',
      alergi: typeof parsed.alergi === 'string' ? parsed.alergi : '',
      rutin: typeof parsed.rutin === 'string' ? parsed.rutin : '',
      kondisi: Array.isArray(parsed.kondisi) ? parsed.kondisi.filter((x): x is string => typeof x === 'string') : [],
    }
  } catch {
    return DEFAULT_PROFILE
  }
}

export function saveProfile(profile: Profile): void {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile))
  } catch {
    // Ignore storage quota / privacy errors
  }
}

export function loadCart(): string[] {
  try {
    const raw = localStorage.getItem(CART_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : []
  } catch {
    return []
  }
}

export function saveCart(cart: string[]): void {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart))
  } catch {
    // Ignore storage quota / privacy errors
  }
}

export function profileAge(profile: Profile): number {
  const n = Number(profile.umur)
  if (profile.umur.trim() !== '' && Number.isFinite(n) && n >= 0) {
    return n
  }
  return 25
}

export function splitList(raw: string): string[] {
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}
