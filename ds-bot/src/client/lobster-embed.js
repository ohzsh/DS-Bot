// LobsterAI embedded host bridge helpers.
// Safe no-ops when DS Bot runs standalone or inside DSH Web/Desktop.

export const DEFAULT_LOBSTER_UI_CONFIG = Object.freeze({
  hideWindowFrameChrome: true,
  hideClassicMode: true,
  hideStandaloneUpdater: true,
  hideAccountLogin: true,
  hideSponsors: true,
  syncHostAppearance: true,
  brandName: 'Bot Team',
  customCssVars: Object.freeze({}),
  hiddenSettingsPages: Object.freeze(['account', 'deepseek-services']),
})

export function getLobsterBridge(scope = globalThis) {
  const lobster = scope?.dsBotApp?.lobster
  if (lobster && typeof lobster === 'object' && lobster.embedded === true) {
    return lobster
  }
  return null
}

export function isLobsterEmbedded(scope = globalThis) {
  return getLobsterBridge(scope) !== null
}

export function normalizeLobsterUiConfig(raw, embedded = true) {
  if (!embedded) {
    return {
      embedded: false,
      hideWindowFrameChrome: false,
      hideClassicMode: false,
      hideStandaloneUpdater: false,
      hideAccountLogin: false,
      hideSponsors: false,
      syncHostAppearance: false,
      brandName: 'DS Bot',
      customCssVars: {},
      hiddenSettingsPages: [],
    }
  }
  const input = raw && typeof raw === 'object' ? raw : {}
  const customCssVars = {}
  if (input.customCssVars && typeof input.customCssVars === 'object') {
    for (const [key, value] of Object.entries(input.customCssVars)) {
      if (key.startsWith('--') && typeof value === 'string' && value.trim() !== '') {
        customCssVars[key] = value.trim()
      }
    }
  }
  const hiddenSettingsPages = Array.isArray(input.hiddenSettingsPages)
    ? input.hiddenSettingsPages.filter(item => typeof item === 'string' && item.trim() !== '')
    : [...DEFAULT_LOBSTER_UI_CONFIG.hiddenSettingsPages]
  return {
    embedded: true,
    hideWindowFrameChrome: input.hideWindowFrameChrome !== false,
    hideClassicMode: input.hideClassicMode !== false,
    hideStandaloneUpdater: input.hideStandaloneUpdater !== false,
    hideAccountLogin: input.hideAccountLogin !== false,
    hideSponsors: input.hideSponsors !== false,
    syncHostAppearance: input.syncHostAppearance !== false,
    brandName: typeof input.brandName === 'string' && input.brandName.trim() !== ''
      ? input.brandName.trim()
      : DEFAULT_LOBSTER_UI_CONFIG.brandName,
    customCssVars,
    hiddenSettingsPages,
  }
}

export function readSyncLobsterUiConfig(scope = globalThis) {
  const bridge = getLobsterBridge(scope)
  if (!bridge) return normalizeLobsterUiConfig(null, false)
  const raw = bridge.uiConfig && typeof bridge.uiConfig === 'object' ? bridge.uiConfig : null
  return normalizeLobsterUiConfig(raw, true)
}

export function mapHostThemeToDsBot(theme) {
  if (theme === 'dark') return 'dark'
  if (theme === 'light') return 'light'
  return undefined
}

export function mapHostLanguageToDsBot(lang) {
  if (typeof lang !== 'string') return null
  const lower = lang.trim().toLowerCase()
  if (!lower) return null
  if (lower === 'zh-tw' || lower === 'zh-hk' || lower === 'zh-mo' || lower.startsWith('zh-hant')) return 'zh-TW'
  if (lower.startsWith('zh')) return 'zh'
  if (lower.startsWith('en')) return 'en'
  if (lower.startsWith('ja')) return 'ja'
  if (lower.startsWith('ko')) return 'ko'
  if (lower.startsWith('es')) return 'es'
  if (lower.startsWith('fr')) return 'fr'
  if (lower.startsWith('de')) return 'de'
  return null
}

export function applyLobsterCssVars(root, cssVars) {
  if (!root?.style || !cssVars || typeof cssVars !== 'object') return () => {}
  const applied = []
  for (const [key, value] of Object.entries(cssVars)) {
    if (!key.startsWith('--') || typeof value !== 'string') continue
    root.style.setProperty(key, value)
    applied.push(key)
  }
  return () => {
    for (const key of applied) {
      root.style.removeProperty(key)
    }
  }
}

export function resolveAbsoluteFilePath(root, relativePath) {
  const cleanRel = String(relativePath ?? '').trim()
  if (!cleanRel) return ''
  if (cleanRel.startsWith('/') || /^[A-Za-z]:[\\/]/u.test(cleanRel)) return cleanRel
  const cleanRoot = String(root ?? '').trim().replace(/[\\/]+$/u, '')
  if (!cleanRoot) return cleanRel
  const sep = cleanRoot.includes('\\') && !cleanRoot.includes('/') ? '\\' : '/'
  return `${cleanRoot}${sep}${cleanRel.replace(/^[\\/]+/u, '')}`
}
