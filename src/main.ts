import { createApp } from 'vue'
import '@fontsource-variable/inter'
import '@fontsource/playfair-display/600.css'
import '@fontsource/playfair-display/700.css'
import 'material-symbols/outlined.css'
import './styles/main.css'
import App from './App.vue'
import router from './router'
import { loadAndApplyCachedTheme } from './lib/theme'
import { getVisualSettings } from './lib/api'
import { applyTheme, cacheTheme, sanitizeTheme } from './lib/theme'
import { loadCachedLogo, setLogoUrl } from './lib/branding'

// Apply cached theme ASAP to avoid a color flash, then refresh from backend.
loadAndApplyCachedTheme()
loadCachedLogo()
void getVisualSettings()
  .then((res) => {
    const theme = sanitizeTheme(res.theme)
    applyTheme(theme)
    cacheTheme(theme)
    if (res.logo_url !== undefined) setLogoUrl(res.logo_url ?? null)
  })
  .catch(() => {
    // Keep cached/default theme when backend is unavailable.
  })

createApp(App).use(router).mount('#app')
