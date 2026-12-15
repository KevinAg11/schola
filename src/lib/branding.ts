import { reactive } from 'vue'

const STORAGE_KEY = 'schola.logoUrl'

export const branding = reactive<{ logoUrl: string | null }>({
  logoUrl: null,
})

export function resolveLogoSrc(url: string | null | undefined): string | null {
  if (!url) return null
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) return url
  const path = url.startsWith('/') ? url : `/${url}`
  // Route through Vite proxy (/backend -> Laravel)
  return `/backend${path}`
}

export function setLogoUrl(url: string | null | undefined): void {
  branding.logoUrl = url ?? null
  try {
    if (branding.logoUrl) localStorage.setItem(STORAGE_KEY, branding.logoUrl)
    else localStorage.removeItem(STORAGE_KEY)
  } catch {
    // ignore
  }
}

export function loadCachedLogo(): void {
  try {
    const v = localStorage.getItem(STORAGE_KEY)
    branding.logoUrl = v || null
  } catch {
    // ignore
  }
}
