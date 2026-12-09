// First-run tour. Shown once per browser; the footer can open it again.

const STORAGE_KEY = 'sunny-side-up:onboarded'

// module-level, so the footer link and the tour share one state
const isOpen = ref(false)

export const useOnboarding = () => {
    const hasSeenTour = (): boolean => {
        try {
            return localStorage.getItem(STORAGE_KEY) !== null
        } catch {
            // storage blocked (private mode, settings): don't nag on every visit
            return true
        }
    }

    const open = () => {
        isOpen.value = true
    }

    const finish = () => {
        isOpen.value = false
        try {
            localStorage.setItem(STORAGE_KEY, new Date().toISOString())
        } catch {
            // nothing to do: the tour just shows again next time
        }
    }

    return { isOpen, open, finish, hasSeenTour }
}
