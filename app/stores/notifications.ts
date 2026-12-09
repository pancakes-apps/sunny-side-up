// The notifications list: things that happened while you weren't looking, like a
// session ending. Saved in this browser, shared between open windows, and each item
// removes itself 12 hours after it happened.

const STORAGE_KEY = 'notifications-store'
export const NOTIFICATION_LIFETIME_MS = 12 * 60 * 60 * 1000

export const useNotificationsStore = defineStore(STORAGE_KEY, () => {
    const notifications = ref<AppNotification[]>([])

    const unreadCount = computed(() => notifications.value.filter(n => !n.read).length)

    // drop items older than 12 hours
    const prune = () => {
        const cutoff = Date.now() - NOTIFICATION_LIFETIME_MS
        if (notifications.value.some(n => n.createdAt <= cutoff)) {
            notifications.value = notifications.value.filter(n => n.createdAt > cutoff)
        }
    }

    // newest first. An `id` that's already listed is skipped, so two open windows
    // reporting the same event add it only once
    const add = (item: { id?: string, title: string, message: string, createdAt?: number }) => {
        const id = item.id ?? newId()
        if (notifications.value.some(n => n.id === id)) {
            return
        }

        notifications.value = [
            { id, title: item.title, message: item.message, createdAt: item.createdAt ?? Date.now(), read: false },
            ...notifications.value,
        ].sort((a, b) => b.createdAt - a.createdAt)
        prune()
    }

    const remove = (id: string) => {
        notifications.value = notifications.value.filter(n => n.id !== id)
    }

    const clearAll = () => {
        notifications.value = []
    }

    const markAllRead = () => {
        if (unreadCount.value > 0) {
            notifications.value = notifications.value.map(n => ({ ...n, read: true }))
        }
    }

    if (import.meta.client) {
        // another window changed the list: take its version
        window.addEventListener('storage', (event) => {
            if (event.key !== STORAGE_KEY || !event.newValue) {
                return
            }

            try {
                const parsed = JSON.parse(event.newValue)
                if (Array.isArray(parsed.notifications)) {
                    notifications.value = parsed.notifications
                }
            } catch {
                // corrupt storage: keep the current list
            }
        })

        // no polling: one timeout, set for the moment the oldest item turns 12 hours
        // old, and set again whenever the list changes. Nothing runs in between
        let expiryTimer: number | undefined
        const scheduleExpiry = () => {
            window.clearTimeout(expiryTimer)
            expiryTimer = undefined

            if (!notifications.value.length) {
                return
            }

            const oldest = Math.min(...notifications.value.map(n => n.createdAt))
            const delay = Math.max(oldest + NOTIFICATION_LIFETIME_MS - Date.now(), 0)
            expiryTimer = window.setTimeout(prune, delay + 50)
        }
        // the list is always replaced, never changed in place, so a shallow watch is enough
        watch(notifications, scheduleExpiry, { immediate: true })

        // timers can fire late after the device sleeps: check once on return
        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible') {
                prune()
            }
        })
    }

    return { notifications, unreadCount, add, remove, clearAll, markAllRead, prune }
}, {
    persist: {
        afterHydrate: ({ store }) => {
            // the plugin only starts saving after this hook, so save the pruned list
            store.prune()
            store.$persist()
        },
    },
})
