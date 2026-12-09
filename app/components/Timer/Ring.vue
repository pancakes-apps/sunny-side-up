<script lang="ts" setup>
// The yolk: one ring for the whole day, split in two like the logo. The day starts
// at the bottom: session one fills the left half going up, session two the right
// half coming back down.
//
// In Glass the track is drawn like a secondary button (translucent indigo, a thin white
// edge, a light line along the top) and the fills are soft, slightly see-through colour
// that deepens towards where the session ends. No shadows, no hard edges.
const timerStore = useTimerStore()
const { theme } = useTheme()

// fills that grow continuously (one long linear animation each, see useSmoothProgress)
const dashFrame = (progress: number) => ({ strokeDasharray: `${(progress * 100).toFixed(3)} 100` })
const one = useSmoothProgress(1, dashFrame)
const two = useSmoothProgress(2, dashFrame)
const upNow = computed(() => timerStore.activeSession?.id)
const running = computed(() => timerStore.runningIntervalId !== undefined)
const glass = computed(() => theme.value === 'glass')

// a half of the ring at radius r, as an arc with pathLength 100 filled with a dash.
// The same dash on a different radius covers the same angle, so the edge lines
// follow the fill exactly.
const arc = (side: 'left' | 'right', r: number) => {
    const top = 100 - r
    const bottom = 100 + r
    return side === 'left'
        ? `M100 ${bottom} A${r} ${r} 0 0 1 100 ${top}`
        : `M100 ${top} A${r} ${r} 0 0 1 100 ${bottom}`
}
const LEFT = arc('left', 90)
const RIGHT = arc('right', 90)

// Glass: a slightly wider band, so the edge lines have room inside it
const GLASS_WIDTH = 11
const gradientId = `ring-fill-${useId()}`
const OUTER = 90 + GLASS_WIDTH / 2
const INNER = 90 - GLASS_WIDTH / 2

// always drawn (so the very first stretch animates too), hidden while there's nothing to show
// `steady` is the once-a-second value underneath the animation: if the browser ever
// drops an animation, the fill still shows the right progress
const steady = (id: number) => `${(timerStore.getSessionProgress(id) * 100).toFixed(2)} 100`
const fills = computed(() => [
    { id: 1, side: 'left' as const, register: one.register, shown: one.shown.value, steady: steady(1), color: 'text-accent' },
    { id: 2, side: 'right' as const, register: two.register, shown: two.shown.value, steady: steady(2), color: 'text-accent-2' },
])
</script>

<template>
    <svg viewBox="0 0 200 200" fill="none" aria-hidden="true" class="ring-svg overflow-visible" :class="{ 'is-running': running }">
        <!-- Pancakes: flat tracks tinted with each session's colour, and flat fills -->
        <template v-if="!glass">
            <path :d="LEFT" pathLength="100" stroke-width="9" class="track text-accent" stroke="currentColor" />
            <path :d="RIGHT" pathLength="100" stroke-width="9" class="track text-accent-2" stroke="currentColor" />
            <path
                v-for="f in fills" :key="f.id"
                :d="f.side === 'left' ? LEFT : RIGHT" pathLength="100" stroke-width="9" stroke-linecap="round"
                class="fill" :class="[f.color, { live: upNow === f.id, 'is-empty': !f.shown }]" stroke="currentColor"
                :stroke-dasharray="f.steady" :ref="f.register"
            />
        </template>

        <!-- Glass: drawn like the Glass buttons -->
        <template v-else>
            <!-- the track, like a secondary button: translucent indigo with a thin white edge -->
            <circle cx="100" cy="100" r="90" :stroke-width="GLASS_WIDTH" stroke="rgb(44 38 118)" stroke-opacity="0.22" />
            <circle cx="100" cy="100" :r="OUTER" stroke-width="0.8" stroke="#fff" stroke-opacity="0.22" />
            <circle cx="100" cy="100" :r="INNER" stroke-width="0.8" stroke="#fff" stroke-opacity="0.22" />
            <!-- its light line, just inside the outer edge -->
            <circle cx="100" cy="100" :r="OUTER - 1.2" stroke-width="0.8" stroke="#fff" stroke-opacity="0.2" />

            <!-- soft colour for each session: its own colour, a little see-through so the
                 background glows through, fading gently along the ring. No edge lines. -->
            <defs>
                <linearGradient
                    v-for="f in fills" :id="`${gradientId}-${f.id}`" :key="f.id" :class="f.color"
                    gradientUnits="userSpaceOnUse" x1="100" y1="10" x2="100" y2="190"
                >
                    <!-- session one ends at the top, session two at the bottom -->
                    <stop offset="0" stop-color="currentColor" :stop-opacity="f.id === 1 ? 0.92 : 0.72" />
                    <stop offset="1" stop-color="currentColor" :stop-opacity="f.id === 1 ? 0.72 : 0.92" />
                </linearGradient>
            </defs>
            <path
                v-for="f in fills" :key="f.id"
                :d="arc(f.side, 90)" pathLength="100" :stroke-width="GLASS_WIDTH" stroke-linecap="round"
                class="fill" :class="{ live: upNow === f.id, 'is-empty': !f.shown }"
                :stroke="`url(#${gradientId}-${f.id})`"
                :stroke-dasharray="f.steady" :ref="f.register"
            />
        </template>

        <!-- where the day starts and where the sessions meet -->
        <circle cx="100" cy="190" r="3" class="text-ink" fill="currentColor" opacity="0.35" />
        <circle cx="100" cy="10" r="3" class="text-ink" fill="currentColor" opacity="0.35" />
    </svg>
</template>

<style scoped>
.track {
    /* set per theme in main.css */
    opacity: var(--theme-ring-track, 0.22);
}

/* nothing used yet: hide the round cap's dot */
.is-empty {
    visibility: hidden;
}

/* the half that's running breathes, very gently */
.is-running .fill.live {
    animation: breathe 3.2s ease-in-out infinite;
}

@keyframes breathe {
    50% { opacity: 0.7; }
}

@media (prefers-reduced-motion: reduce) {
    .is-running .fill.live { animation: none; }
}
</style>
