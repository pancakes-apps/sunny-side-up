// The app's looks. The saved choice is applied before the page draws by a small
// script in nuxt.config.ts (so there's no flash of the wrong theme); this
// composable reads it and switches it.

export const THEMES = [
    { id: 'pancakes', name: 'Pancakes', description: 'Warm batter and maple, our house style.', page: '#FDF0DD' },
    { id: 'glass', name: 'Glass', description: 'Tinted glass over a sunset gradient.', page: '#9C9FDE' },
] as const

export type ThemeId = typeof THEMES[number]['id']

export const THEME_STORAGE_KEY = 'sunny-side-up:theme'
export const DEFAULT_THEME: ThemeId = 'pancakes'

const isThemeId = (value: unknown): value is ThemeId => THEMES.some(t => t.id === value)

const readInitial = (): ThemeId => {
    if (!import.meta.client) {
        return DEFAULT_THEME
    }
    const fromPage = document.documentElement.dataset.theme
    return isThemeId(fromPage) ? fromPage : DEFAULT_THEME
}

// module-level: the footer picker and the tour share one value
const current = ref<ThemeId>(readInitial())

const apply = (id: ThemeId) => {
    document.documentElement.dataset.theme = id
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEMES.find(t => t.id === id)!.page)
    current.value = id
}

export const useTheme = () => {
    const setTheme = (id: ThemeId) => {
        if (id === current.value) {
            return
        }

        try {
            localStorage.setItem(THEME_STORAGE_KEY, id)
        } catch {
            // storage blocked: the theme still changes for this visit
        }

        // crossfade the whole page where the browser can
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown }
        if (doc.startViewTransition && !reduce) {
            doc.startViewTransition(() => apply(id))
        } else {
            apply(id)
        }
    }

    return { themes: THEMES, theme: readonly(current), setTheme }
}
