<script lang="ts" setup>
// The day strip: both sessions side by side in one bar, each filling as it's used.
// Clicking a half shows that session.
const sessionId = defineModel<number>({ required: true })
const timerStore = useTimerStore()

// the dot marks the active session; elsewhere it folds away and leaves no gap
const isActive = (id: number) => timerStore.activeSession?.id === id

const pad = (n: number) => String(n).padStart(2, '0')
const left = (id: number) => {
    const t = timerStore.getRemainingSessionTime(id)
    return `${hour(t)}:${pad(min(t))}`
}

// fills that grow continuously (one long linear animation each, see useSmoothProgress)
const widthFrame = (progress: number) => ({ width: `${(progress * 100).toFixed(3)}%` })
const one = useSmoothProgress(1, widthFrame)
const two = useSmoothProgress(2, widthFrame)

const sessions = [
    { id: 1, label: 'Session one', register: one.register, color: 'bg-accent', track: 'bg-accent/20' },
    { id: 2, label: 'Session two', register: two.register, color: 'bg-accent-2', track: 'bg-accent-2/20' },
]
</script>

<template>
    <div class="rise-in grid grid-cols-2 gap-2 sm:gap-3" role="tablist" aria-label="Sessions">
        <button
            v-for="session in sessions"
            :key="session.id"
            role="tab"
            :aria-selected="sessionId === session.id"
            class="group text-left cursor-pointer"
            @click="sessionId = session.id"
        >
            <span class="flex flex-wrap items-baseline justify-between gap-x-2 px-0.5 text-sm">
                <span class="flex items-center whitespace-nowrap" :class="sessionId === session.id ? 'font-semibold text-ink' : 'text-ink/70 group-hover:text-ink'">
                    <span
                        class="size-2 shrink-0 rounded-full bg-live ring-1 ring-ink/80 transition-[transform,margin] duration-500 ease-spring"
                        :class="isActive(session.id) ? 'mr-2 scale-100' : '-ml-2 scale-0'"
                        aria-hidden="true"
                    />
                    {{ session.label }}
                </span>
                <span class="whitespace-nowrap tabular-nums text-ink/60">{{ left(session.id) }} left</span>
            </span>
            <span
                class="mt-2 block h-3 overflow-hidden rounded-full transition-shadow duration-300"
                :class="[session.track, sessionId === session.id ? 'ring-2 ring-ink/25 ring-offset-2 ring-offset-transparent' : '']"
            >
                <span
                    class="block h-full rounded-full"
                    :ref="session.register"
                    :class="session.color"
                    :style="{ width: `${(timerStore.getSessionProgress(session.id) * 100).toFixed(2)}%` }"
                />
            </span>
        </button>
    </div>
</template>
