<script lang="ts" setup>
import { APP_DESCRIPTION, REPO_URL, SITE_URL, STORAGE_RISKS, themeShot } from '~/utils/app-info'

const { isOpen, finish, hasSeenTour, open } = useOnboarding()
const { themes, theme } = useTheme()

const shot = (file: string, themeId: string = theme.value) => themeShot(file, themeId)

type Step = {
    title: string
    kind?: 'look' | 'layout'
    image?: { src: string; alt: string; kind: 'wide' | 'card' | 'phone' }
    points?: string[]
}

const steps: Step[] = [
    {
        title: 'Sunny Side Up',
        image: { src: 'desktop.jpg', alt: 'The app with a running timer in its ring and two spaces of to-dos beside it', kind: 'wide' },
    },
    {
        title: 'Pick your look',
        kind: 'look',
    },
    {
        title: 'Arrange your page',
        kind: 'layout',
    },
    {
        title: 'Two sessions, one day',
        image: { src: 'timer.jpg', alt: 'The timer in its ring, with session one running', kind: 'card' },
        points: [
            'Start session one. When it ends, session two is up next. The ring fills as your day goes.',
            'It keeps running while you use other apps or lock your phone. Pause it whenever you need to.',
            'Use Edit time to change how long a session is, while it’s paused.',
        ],
    },
    {
        title: 'Spaces for your to-dos',
        image: { src: 'spaces.jpg', alt: 'A space called Work with four items, one of them ticked', kind: 'card' },
        points: [
            'Make a space for each project, like Work or Personal. In the Yolk layout, open them from Spaces at the top.',
            'Tick an item and it moves to the bottom of its space.',
            'Drag an item by the dots on its left to reorder it. Tap a space’s name to open or close it.',
        ],
    },
    {
        title: 'Use it like an app',
        image: { src: 'phone.jpg', alt: 'Sunny Side Up on a phone', kind: 'phone' },
        points: [
            'On your phone, open your browser’s Share or menu button and choose Add to Home Screen.',
            'On a computer, use the install icon in the address bar.',
            'Once installed, it opens in its own window and works offline.',
        ],
    },
    {
        title: 'Your data stays with you',
        points: [
            'Your spaces, to-dos, timers, notifications, theme, layout and date settings are saved only in this browser, on this device. Nothing is sent to a server, and nothing syncs between devices.',
        ],
    },
]

const RISKS = STORAGE_RISKS

const step = ref(0)
const direction = ref<1 | -1>(1)
const phase = ref<'tour' | 'welcome'>('tour')
const isLast = computed(() => step.value === steps.length - 1)
const current = computed(() => steps[step.value]!)

const goTo = (index: number) => {
    if (index < 0 || index >= steps.length || index === step.value) {
        return
    }
    direction.value = index > step.value ? 1 : -1
    step.value = index
}

const next = () => {
    if (isLast.value) {
        startWelcome()
    } else {
        goTo(step.value + 1)
    }
}

const back = () => goTo(step.value - 1)

// the closing moment: logo, a burst of light, a hello, then the app
let welcomeTimer: ReturnType<typeof setTimeout> | undefined
const startWelcome = () => {
    phase.value = 'welcome'
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    welcomeTimer = setTimeout(done, reduce ? 900 : 2400)
}

const done = () => {
    clearTimeout(welcomeTimer)
    finish()
}

// reset for the next time the tour is opened from the footer
watch(isOpen, async (openNow) => {
    if (openNow) {
        step.value = 0
        direction.value = 1
        phase.value = 'tour'
        document.body.style.overflow = 'hidden'
        await nextTick()
        primaryButton.value?.focus()
    } else {
        document.body.style.overflow = ''
    }
})

// focus and keyboard
const panel = ref<HTMLElement | null>(null)
const primaryButton = ref<HTMLButtonElement | null>(null)

watch(step, async () => {
    await nextTick()
    primaryButton.value?.focus({ preventScroll: true })
})

const onKeydown = (event: KeyboardEvent) => {
    if (!isOpen.value) {
        return
    }

    if (phase.value === 'welcome') {
        if (event.key === 'Escape' || event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            done()
        }
        return
    }

    if (event.key === 'Escape') {
        event.preventDefault()
        finish()
    } else if (event.key === 'ArrowRight' && !(event.target instanceof HTMLInputElement)) {
        next()
    } else if (event.key === 'ArrowLeft') {
        back()
    } else if (event.key === 'Tab' && panel.value) {
        // keep Tab inside the tour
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

onMounted(() => {
    window.addEventListener('keydown', onKeydown)

    // warm the cache so screenshots don't pop in between steps
    themes.forEach(t => steps.forEach(s => s.image && (new Image().src = shot(s.image.src, t.id))))
    new Image().src = '/pwa-512x512.png'

    if (!hasSeenTour()) {
        open()
    }
})

onBeforeUnmount(() => {
    window.removeEventListener('keydown', onKeydown)
    clearTimeout(welcomeTimer)
})
</script>

<template>
    <Teleport to="body">
        <Transition name="tour">
            <div
                v-if="isOpen"
                class="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6"
            >
                <div class="tour-backdrop absolute inset-0 -z-10 bg-[rgb(27_22_64/0.4)] backdrop-blur-md" aria-hidden="true" />

                <!-- ============ the tour ============ -->
                <Transition name="tour-panel" mode="out-in">
                    <div
                        v-if="phase === 'tour'"
                        ref="panel"
                        class="tour-panel surface flex h-[94dvh] w-full max-w-xl flex-col rounded-t-[2rem] sm:h-[min(46rem,92dvh)] sm:rounded-[2rem]"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="tour-title"
                    >
                        <!-- top bar -->
                        <div class="flex items-center justify-between px-6 pt-5">
                            <p class="text-sm text-ink/70 tabular-nums" aria-live="polite">
                                {{ step + 1 }} of {{ steps.length }}
                            </p>
                            <button
                                v-if="!isLast"
                                class="rounded-full px-3 py-1.5 text-sm text-ink/80 hover:text-ink hover:bg-tint/15 cursor-pointer transition-colors"
                                @click="finish"
                            >Skip tour</button>
                        </div>

                        <!-- step content -->
                        <div class="relative flex-1 overflow-y-auto overflow-x-hidden px-6 pb-2 pt-4 sm:px-8">
                            <Transition :name="direction === 1 ? 'step-next' : 'step-prev'" mode="out-in">
                                <div :key="step" class="flex min-h-full flex-col">
                                    <!-- welcome -->
                                    <template v-if="step === 0">
                                        <div class="flex flex-col items-center text-center">
                                            <img src="/pwa-192x192.png" alt="" width="88" height="88" class="tour-logo size-20 sm:size-22 drop-shadow-[0_10px_24px_rgb(27_22_64/0.35)]">
                                            <h2 id="tour-title" class="mt-4 text-3xl sm:text-4xl font-semibold tracking-tight">Sunny Side Up</h2>
                                            <p class="mt-2 max-w-sm text-ink/85 leading-relaxed">
                                                {{ APP_DESCRIPTION }}
                                            </p>
                                            <p class="mt-3 flex items-center gap-3 text-sm text-ink/75">
                                                <span>by <a :href="SITE_URL" target="_blank" rel="noopener" class="font-semibold text-ink underline-offset-4 hover:underline">Pancakes</a></span>
                                                <span aria-hidden="true" class="text-ink/40">|</span>
                                                <a :href="REPO_URL" target="_blank" rel="noopener" class="inline-flex items-center gap-1.5 text-ink underline-offset-4 hover:underline">
                                                    <svg viewBox="0 0 16 16" fill="currentColor" class="size-4" aria-hidden="true">
                                                        <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
                                                    </svg>
                                                    Open source on GitHub
                                                </a>
                                            </p>
                                        </div>
                                        <img
                                            :src="shot(steps[0]!.image!.src)"
                                            :alt="steps[0]!.image!.alt"
                                            width="800" height="500"
                                            class="mt-6 w-full rounded-2xl border border-line shadow-[0_20px_40px_-20px_rgb(27_22_64/0.6)]"
                                        >
                                    </template>

                                    <!-- pick a theme: changes the app (and this tour) live -->
                                    <template v-else-if="current.kind === 'look'">
                                        <h2 id="tour-title" class="text-2xl sm:text-3xl font-semibold tracking-tight">{{ current.title }}</h2>
                                        <p class="mt-2 text-ink/85 leading-relaxed">
                                            Same app, two looks. You can switch any time in Settings, behind the gear at the top.
                                        </p>
                                        <ThemeOptions class="mt-5" />
                                    </template>

                                    <!-- pick a layout: changes the page behind the tour live -->
                                    <template v-else-if="current.kind === 'layout'">
                                        <h2 id="tour-title" class="text-2xl sm:text-3xl font-semibold tracking-tight">{{ current.title }}</h2>
                                        <p class="mt-2 text-ink/85 leading-relaxed">
                                            Three ways to lay out the timer and your spaces. Pick one now, and change it any time in Settings.
                                        </p>
                                        <LayoutOptions class="mt-5" />
                                    </template>

                                    <!-- your data -->
                                    <template v-else-if="isLast">
                                        <div class="flex flex-1 flex-col justify-center">
                                            <div class="mx-auto flex size-16 items-center justify-center rounded-full bg-tint/15 border border-line">
                                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-8" aria-hidden="true">
                                                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 17.25v1.007a3 3 0 0 1-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0 1 15 18.257V17.25m6-12V15a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 15V5.25m18 0A2.25 2.25 0 0 0 18.75 3H5.25A2.25 2.25 0 0 0 3 5.25m18 0V12a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 12V5.25" />
                                                </svg>
                                            </div>
                                            <h2 id="tour-title" class="mt-5 text-center text-2xl sm:text-3xl font-semibold tracking-tight">{{ current.title }}</h2>
                                            <p class="mt-3 text-ink/85 leading-relaxed">{{ current.points![0] }}</p>

                                            <div class="mt-5 rounded-2xl border border-danger/45 bg-danger/15 p-4">
                                                <p class="font-semibold">It will all be deleted if you:</p>
                                                <ul class="mt-2 space-y-1.5 list-disc pl-5 text-ink/90 marker:text-ink/60">
                                                    <li v-for="risk in RISKS" :key="risk">{{ risk }}</li>
                                                </ul>
                                            </div>

                                            <p class="mt-4 text-sm text-ink/75">
                                                You can read this again any time in Settings, or from the ⓘ next to Spaces.
                                            </p>
                                        </div>
                                    </template>

                                    <!-- feature steps -->
                                    <template v-else>
                                        <img
                                            v-if="current.image"
                                            :src="shot(current.image.src)"
                                            :alt="current.image.alt"
                                            :class="current.image.kind === 'phone'
                                                ? 'mx-auto h-[clamp(13rem,36dvh,21rem)] w-auto rounded-[1.6rem] border-4 border-line shadow-[0_20px_40px_-18px_rgb(27_22_64/0.6)]'
                                                : 'mx-auto w-full max-w-md rounded-2xl border border-line shadow-[0_20px_40px_-20px_rgb(27_22_64/0.6)]'"
                                        >
                                        <h2 id="tour-title" class="mt-6 text-2xl sm:text-3xl font-semibold tracking-tight">{{ current.title }}</h2>
                                        <ul class="mt-3 space-y-2.5">
                                            <li v-for="point in current.points" :key="point" class="flex gap-3 text-ink/90 leading-relaxed">
                                                <span class="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent ring-1 ring-ink/70" aria-hidden="true" />
                                                <span>{{ point }}</span>
                                            </li>
                                        </ul>
                                    </template>
                                </div>
                            </Transition>
                        </div>

                        <!-- bottom bar: progress and navigation -->
                        <div class="flex items-center justify-between gap-3 border-t border-line px-6 py-4 sm:px-8">
                            <div class="flex items-center gap-1.5" role="group" aria-label="Tour steps">
                                <button
                                    v-for="(s, index) in steps"
                                    :key="s.title"
                                    class="h-2 rounded-full cursor-pointer transition-all duration-500 ease-spring"
                                    :class="index === step ? 'w-6 bg-ink' : 'w-2 bg-tint/40 hover:bg-tint/70'"
                                    :aria-label="`Go to step ${index + 1}: ${s.title}`"
                                    :aria-current="index === step ? 'step' : undefined"
                                    @click="goTo(index)"
                                />
                            </div>
                            <div class="flex items-center gap-2">
                                <button
                                    v-if="step > 0"
                                    class="btn-secondary px-4 py-2.5 cursor-pointer"
                                    @click="back"
                                >Back</button>
                                <button
                                    ref="primaryButton"
                                    class="btn-primary px-6 py-2.5 cursor-pointer"
                                    @click="next"
                                >{{ step === 0 ? 'Show me around' : isLast ? 'Start using it' : 'Next' }}</button>
                            </div>
                        </div>
                    </div>

                    <!-- ============ the welcome moment ============ -->
                    <div
                        v-else
                        class="welcome flex h-full w-full flex-col items-center justify-center text-center cursor-pointer"
                        role="status"
                        aria-live="polite"
                        @click="done"
                    >
                        <div class="relative flex items-center justify-center">
                            <span class="welcome-burst absolute size-40 rounded-full" aria-hidden="true" />
                            <span class="welcome-burst welcome-burst-late absolute size-40 rounded-full" aria-hidden="true" />
                            <img src="/pwa-512x512.png" alt="" width="144" height="144" class="welcome-logo relative size-32 sm:size-36 drop-shadow-[0_18px_30px_rgb(27_22_64/0.45)]">
                        </div>
                        <p class="welcome-text mt-8 text-3xl sm:text-5xl font-semibold tracking-tight">Welcome to Sunny Side Up</p>
                        <p class="welcome-sub mt-3 text-lg text-ink/85">Have a good day.</p>
                    </div>
                </Transition>
            </div>
        </Transition>
    </Teleport>
</template>
