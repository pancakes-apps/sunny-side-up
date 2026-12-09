<script lang="ts" setup>
const store = useNotificationsStore()

const isOpen = ref(false)
const root = ref<HTMLElement | null>(null)
const bell = ref<HTMLButtonElement | null>(null)

// "5 min ago", refreshed while the panel is open
const now = ref(Date.now())
let clock: number | undefined
const relative = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' })
const ago = (time: number) => {
    const seconds = Math.round((time - now.value) / 1000)
    if (seconds > -45) return 'just now'
    const minutes = Math.round(seconds / 60)
    if (minutes > -60) return relative.format(minutes, 'minute')
    return relative.format(Math.round(minutes / 60), 'hour')
}
const clockTime = (time: number) => new Date(time).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })

const badge = computed(() => (store.unreadCount > 9 ? '9+' : String(store.unreadCount)))

const open = () => {
    store.prune()
    now.value = Date.now()
    clock = window.setInterval(() => { now.value = Date.now() }, 30 * 1000)
    isOpen.value = true
}

const close = () => {
    if (!isOpen.value) {
        return
    }
    isOpen.value = false
    window.clearInterval(clock)
    // seen now: the unread dots stay while the panel is open, so you can tell what's new
    store.markAllRead()
}

const toggle = () => (isOpen.value ? close() : open())

const onPointerDown = (event: PointerEvent) => {
    if (isOpen.value && root.value && !root.value.contains(event.target as Node)) {
        close()
    }
}

const onKeydown = (event: KeyboardEvent) => {
    if (isOpen.value && event.key === 'Escape') {
        close()
        bell.value?.focus()
    }
}

onMounted(() => {
    document.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeydown)
})
onBeforeUnmount(() => {
    document.removeEventListener('pointerdown', onPointerDown)
    window.removeEventListener('keydown', onKeydown)
    window.clearInterval(clock)
})
</script>

<template>
    <div ref="root">
        <!-- the bell: next to the settings gear -->
        <button
            ref="bell"
            class="notifications-bell surface fixed right-16 top-3 z-40 flex size-11 items-center justify-center rounded-full cursor-pointer sm:right-[4.5rem] sm:top-5"
            :aria-label="store.unreadCount ? `Notifications, ${store.unreadCount} new` : 'Notifications'"
            :aria-expanded="isOpen"
            aria-controls="notifications-panel"
            @click="toggle"
        >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.75" stroke="currentColor" class="size-5.5" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0" />
            </svg>
            <Transition name="badge">
                <span
                    v-if="store.unreadCount"
                    :key="badge"
                    class="accent-fill absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[0.7rem] font-bold tabular-nums ring-2 ring-[var(--theme-page)]"
                    aria-hidden="true"
                >{{ badge }}</span>
            </Transition>
        </button>

        <Transition name="popover">
            <section
                v-if="isOpen"
                id="notifications-panel"
                class="surface fixed inset-x-3 top-16 z-40 flex max-h-[min(32rem,calc(100dvh-5rem))] origin-top-right flex-col rounded-card sm:left-auto sm:right-5 sm:top-[4.5rem] sm:w-96"
                aria-labelledby="notifications-title"
            >
                <header class="flex items-center justify-between gap-3 px-5 pb-2 pt-4">
                    <h2 id="notifications-title" class="text-lg font-semibold tracking-tight">Notifications</h2>
                    <button
                        v-if="store.notifications.length"
                        class="rounded-full px-2.5 py-1 text-sm text-ink/75 hover:text-ink hover:bg-tint/10 cursor-pointer transition-colors"
                        @click="store.clearAll()"
                    >Clear all</button>
                </header>

                <div class="flex-1 overflow-y-auto px-2 pb-2">
                    <TransitionGroup tag="ul" name="item" class="relative">
                        <li
                            v-for="item in store.notifications"
                            :key="item.id"
                            class="group flex items-start gap-3 rounded-[calc(var(--theme-radius-card)-0.25rem)] px-3 py-3 hover:bg-tint/5"
                        >
                            <span class="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-tint/10" aria-hidden="true">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" class="size-4.5">
                                    <circle cx="12" cy="13" r="8" />
                                    <path d="M12 9v4l2.5 2.5M9.5 2.5h5" stroke-linecap="round" stroke-linejoin="round" />
                                </svg>
                            </span>
                            <div class="min-w-0 flex-1">
                                <p class="flex items-center gap-2 font-semibold leading-snug">
                                    {{ item.title }}
                                    <span v-if="!item.read" class="size-2 shrink-0 rounded-full bg-accent" aria-label="New" />
                                </p>
                                <p class="text-sm text-ink/80 leading-snug">{{ item.message }}</p>
                                <p class="mt-1 text-xs text-ink/60">
                                    <time :datetime="new Date(item.createdAt).toISOString()">{{ ago(item.createdAt) }}, {{ clockTime(item.createdAt) }}</time>
                                </p>
                            </div>
                            <button
                                class="-mr-1 flex size-8 shrink-0 items-center justify-center rounded-full text-ink/55 hover:text-ink hover:bg-tint/10 cursor-pointer transition-colors"
                                :aria-label="`Clear ${item.title}`"
                                @click="store.remove(item.id)"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.75" stroke="currentColor" class="size-4" aria-hidden="true">
                                    <path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </li>
                    </TransitionGroup>

                    <p v-if="!store.notifications.length" class="px-4 py-8 text-center text-sm text-ink/70 leading-relaxed">
                        Nothing here yet. When a session ends, you'll see it here.
                    </p>
                </div>

                <p class="border-t border-line px-5 py-3 text-xs text-ink/60">
                    Notifications clear themselves after 12 hours.
                </p>
            </section>
        </Transition>
    </div>
</template>

<style scoped>
.badge-enter-active {
    transition: transform 350ms var(--ease-spring), opacity 150ms ease;
}

.badge-leave-active {
    transition: transform 150ms ease, opacity 150ms ease;
}

.badge-enter-from,
.badge-leave-to {
    transform: scale(0);
    opacity: 0;
}

/* a little ring when something new arrives */
.notifications-bell:has(.badge-enter-active) svg {
    animation: ring 700ms var(--ease-out-soft);
}

@keyframes ring {
    0%, 100% { transform: rotate(0); }
    20% { transform: rotate(14deg); }
    40% { transform: rotate(-12deg); }
    60% { transform: rotate(8deg); }
    80% { transform: rotate(-4deg); }
}

@media (prefers-reduced-motion: reduce) {
    .notifications-bell svg { animation: none !important; }
}
</style>
