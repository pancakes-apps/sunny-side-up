// How the page is arranged. Same app and data in every layout; only the arrangement
// changes. Saved in this browser like the theme.

export const LAYOUTS = [
    { id: 'yolk', name: 'Yolk', description: 'The timer on its own, with spaces in a side panel.' },
    { id: 'strip', name: 'Day strip', description: 'Your whole day in one bar, and spaces as a board.' },
    { id: 'split', name: 'Split', description: 'A timer pane and a spaces pane, side by side.' },
] as const

export type LayoutId = typeof LAYOUTS[number]['id']

const LAYOUT_KEY = 'sunny-side-up:layout'
const PINNED_KEY = 'sunny-side-up:spaces-pinned'
export const DEFAULT_LAYOUT: LayoutId = 'yolk'

const isLayoutId = (value: unknown): value is LayoutId => LAYOUTS.some(l => l.id === value)

const read = (key: string): string | null => {
    if (!import.meta.client) {
        return null
    }
    try {
        return localStorage.getItem(key)
    } catch {
        return null
    }
}

const write = (key: string, value: string) => {
    try {
        localStorage.setItem(key, value)
    } catch {
        // storage blocked: the choice still applies for this visit
    }
}

// module-level, so the header, the page and Settings share one value. Read once at
// startup (the app renders only in the browser), so the right layout draws first time
const stored = read(LAYOUT_KEY)
const current = ref<LayoutId>(isLayoutId(stored) ? stored : DEFAULT_LAYOUT)

// yolk only: the spaces panel, and whether it stays open beside the timer on wide screens
const spacesOpen = ref(false)
const spacesPinned = ref(read(PINNED_KEY) === 'true')

// pinned spaces only fit beside the timer on wide screens (Tailwind's xl)
const isWide = ref(false)
if (import.meta.client) {
    const query = window.matchMedia('(min-width: 80rem)')
    isWide.value = query.matches
    query.addEventListener('change', e => { isWide.value = e.matches })
}

// change the page inside a view transition, so it glides to its new arrangement
// instead of jumping; instant when reduced motion is on or the browser can't
const smoothly = (change: () => void) => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const doc = document as Document & { startViewTransition?: (cb: () => Promise<void>) => unknown }
    if (doc.startViewTransition && !reduce) {
        // wait for Vue to redraw, so the transition ends on the new arrangement
        doc.startViewTransition(async () => {
            change()
            await nextTick()
        })
    } else {
        change()
    }
}

export const useLayout = () => {
    const setLayout = (id: LayoutId) => {
        if (id === current.value) {
            return
        }
        write(LAYOUT_KEY, id)
        smoothly(() => { current.value = id })
    }

    const setSpacesPinned = (pinned: boolean) => {
        if (pinned === spacesPinned.value) {
            return
        }
        write(PINNED_KEY, String(pinned))
        // on a wide screen the page rearranges, so glide; elsewhere nothing visible moves
        if (isWide.value) {
            smoothly(() => { spacesPinned.value = pinned })
        } else {
            spacesPinned.value = pinned
        }
    }

    return {
        layouts: LAYOUTS,
        layout: readonly(current),
        setLayout,
        spacesOpen,
        spacesPinned: readonly(spacesPinned),
        setSpacesPinned,
        // pinned and actually showing beside the timer
        spacesBeside: computed(() => current.value === 'yolk' && spacesPinned.value && isWide.value),
    }
}
