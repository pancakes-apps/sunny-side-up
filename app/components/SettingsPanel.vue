<script lang="ts" setup>
import { APP_DESCRIPTION, REPO_URL, SAVED_DATA, SITE_URL, STORAGE_RISKS, STORAGE_SUMMARY } from '~/utils/app-info'

const { isOpen, open, close } = useSettings()
const { open: openTour } = useOnboarding()

const panel = ref<HTMLElement | null>(null)
const closeButton = ref<HTMLButtonElement | null>(null)
const gearButton = ref<HTMLButtonElement | null>(null)

const handleTour = () => {
    close()
    openTour()
}

watch(isOpen, async (openNow) => {
    if (openNow) {
        document.body.style.overflow = 'hidden'
        await nextTick()
        closeButton.value?.focus()
    } else {
        document.body.style.overflow = ''
        gearButton.value?.focus({ preventScroll: true })
    }
})

const onKeydown = (event: KeyboardEvent) => {
    if (!isOpen.value) {
        return
    }

    if (event.key === 'Escape') {
        event.preventDefault()
        close()
    } else if (event.key === 'Tab' && panel.value) {
        // keep Tab inside the panel
        const focusable = [...panel.value.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')]
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault()
            last?.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault()
            first?.focus()
        }
    }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
    <!-- the gear: sits in the header -->
    <button
        ref="gearButton"
        class="settings-gear surface flex size-11 items-center justify-center rounded-full cursor-pointer"
        aria-label="Settings"
        :aria-expanded="isOpen"
        aria-controls="settings-panel"
        @click="open"
    >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.75" stroke="currentColor" class="size-5.5" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 0 1 0 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 0 1 0-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28Z" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
        </svg>
    </button>

    <Teleport to="body">
        <Transition name="settings">
            <div v-if="isOpen" class="fixed inset-0 z-[55] flex items-end sm:items-stretch sm:justify-end">
                <div class="absolute inset-0 -z-10 bg-[rgb(27_22_64/0.35)] backdrop-blur-sm" aria-hidden="true" @click="close" />

                <div
                    id="settings-panel"
                    ref="panel"
                    class="settings-panel surface flex max-h-[90dvh] w-full flex-col rounded-t-[1.75rem] sm:m-3 sm:max-h-none sm:w-[27rem] sm:rounded-card"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="settings-title"
                >
                    <div class="flex items-center justify-between gap-3 px-6 pb-3 pt-5">
                        <h2 id="settings-title" class="text-2xl font-semibold tracking-tight">Settings</h2>
                        <button
                            ref="closeButton"
                            class="flex size-9 items-center justify-center rounded-full text-ink/75 hover:text-ink hover:bg-tint/10 cursor-pointer transition-colors"
                            aria-label="Close settings"
                            @click="close"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.75" stroke="currentColor" class="size-5" aria-hidden="true">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    <div class="flex-1 space-y-7 overflow-y-auto px-6 pb-6">
                        <!-- about -->
                        <section aria-labelledby="settings-about">
                            <h3 id="settings-about" class="sr-only">About</h3>
                            <div class="flex items-center gap-4">
                                <img src="/pwa-192x192.png" alt="" width="64" height="64" class="size-16 shrink-0 drop-shadow-[0_8px_16px_rgb(27_22_64/0.25)]">
                                <div>
                                    <p class="text-xl font-semibold tracking-tight">Sunny Side Up</p>
                                    <p class="text-sm text-ink/75">
                                        by <a :href="SITE_URL" target="_blank" rel="noopener" class="font-semibold text-ink underline-offset-4 hover:underline">Pancakes</a>
                                    </p>
                                </div>
                            </div>
                            <p class="mt-3 text-ink/85 leading-relaxed">{{ APP_DESCRIPTION }}</p>
                            <p class="mt-2 text-sm text-ink/75 leading-relaxed">
                                Free and open source under the MIT license.
                                <a :href="REPO_URL" target="_blank" rel="noopener" class="inline-flex items-center gap-1 font-medium text-ink underline underline-offset-4">
                                    <svg viewBox="0 0 16 16" fill="currentColor" class="size-3.5" aria-hidden="true">
                                        <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
                                    </svg>
                                    View on GitHub
                                </a>
                            </p>
                            <button class="btn-secondary mt-4 px-4 py-2 text-sm cursor-pointer" @click="handleTour">Take the tour again</button>
                        </section>

                        <!-- appearance -->
                        <section aria-labelledby="settings-theme" class="border-t border-line pt-6">
                            <h3 id="settings-theme" class="text-lg font-semibold tracking-tight">Theme</h3>
                            <p class="mt-1 text-sm text-ink/75">Pick how the app looks. It changes right away.</p>
                            <ThemeOptions class="mt-4" />
                        </section>

                        <!-- layout -->
                        <section aria-labelledby="settings-layout" class="border-t border-line pt-6">
                            <h3 id="settings-layout" class="text-lg font-semibold tracking-tight">Layout</h3>
                            <p class="mt-1 text-sm text-ink/75">How the timer and your spaces sit on the page.</p>
                            <LayoutOptions class="mt-4" />
                        </section>

                        <!-- date -->
                        <section aria-labelledby="settings-date" class="border-t border-line pt-6">
                            <h3 id="settings-date" class="text-lg font-semibold tracking-tight">Date</h3>
                            <p class="mt-1 text-sm text-ink/75">Today’s date above the timer, with the Hijri date if you like.</p>
                            <DateOptions class="mt-4" />
                        </section>

                        <!-- your data -->
                        <section aria-labelledby="settings-data" class="border-t border-line pt-6">
                            <h3 id="settings-data" class="text-lg font-semibold tracking-tight">Your data</h3>
                            <p class="mt-1 text-sm text-ink/85 leading-relaxed">{{ STORAGE_SUMMARY }}</p>
                            <p class="mt-3 text-sm font-semibold">What's saved:</p>
                            <ul class="mt-1.5 space-y-1 text-sm text-ink/85 list-disc pl-5 marker:text-ink/50">
                                <li v-for="item in SAVED_DATA" :key="item">{{ item }}</li>
                            </ul>
                            <p class="mt-3 text-sm font-semibold">It will all be deleted if you:</p>
                            <ul class="mt-1.5 space-y-1 text-sm text-ink/85 list-disc pl-5 marker:text-ink/50">
                                <li v-for="risk in STORAGE_RISKS" :key="risk">{{ risk }}</li>
                            </ul>
                        </section>
                    </div>
                </div>
            </div>
        </Transition>
    </Teleport>
</template>

<style scoped>
.settings-gear svg {
    transition: transform 500ms var(--ease-spring);
}

.settings-gear:hover svg,
.settings-gear[aria-expanded="true"] svg {
    transform: rotate(60deg);
}
</style>
