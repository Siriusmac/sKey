const key = 'skey:appearance'
const toggleKey = 'skey:showAppearanceToggle'
let showToggle = true

export function getShowAppearanceToggle() {
  return showToggle
}

export function setShowAppearanceToggle(visible: boolean) {
  showToggle = visible
  window.dispatchEvent(new Event(key))
  try {
    localStorage.setItem(toggleKey, String(visible))
  } catch {
    // Keep the preference for this session when storage is unavailable.
  }
}

export type Appearance = 'auto' | 'light' | 'dark'

export function getAppearance(): Appearance {
  const theme = document.documentElement.dataset.theme
  return theme === 'light' || theme === 'dark' ? theme : 'auto'
}

function applyAppearance(theme: Appearance) {
  const root = document.documentElement
  if (theme === 'auto') delete root.dataset.theme
  else root.dataset.theme = theme
  window.dispatchEvent(new Event(key))
}

export function subscribeAppearance(update: () => void) {
  window.addEventListener(key, update)
  return () => window.removeEventListener(key, update)
}

export function restoreAppearance() {
  try {
    showToggle = localStorage.getItem(toggleKey) !== 'false'
    const theme = localStorage.getItem(key)
    applyAppearance(theme === 'light' || theme === 'dark' ? theme : 'auto')
  } catch {
    // When storage is blocked, CSS follows the device setting.
  }
}

export function setAppearance(theme: Appearance) {
  applyAppearance(theme)
  try {
    if (theme === 'auto') localStorage.removeItem(key)
    else localStorage.setItem(key, theme)
  } catch {
    // The selected appearance remains active for this session.
  }
}

export function toggleAppearance() {
  const theme = getAppearance()
  const dark = theme === 'dark' || (theme === 'auto' && window.matchMedia?.('(prefers-color-scheme: dark)').matches)
  setAppearance(dark ? 'light' : 'dark')
}
