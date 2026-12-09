<script lang="ts" setup>
// Which session is on screen. The thumb slides to it; the dot marks the session
// that's up now.
const sessionId = defineModel<number>({ required: true })
const timerStore = useTimerStore()

// the dot marks the active session; elsewhere it folds away and leaves no gap
const isActive = (id: number) => timerStore.activeSession?.id === id

const sessions = [
    { id: 1, label: 'Session one' },
    { id: 2, label: 'Session two' },
]
</script>

<template>
    <div class="surface rise-in relative grid grid-cols-2 rounded-full p-1 text-sm" role="tablist">
        <span
            class="absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full switch-thumb transition-transform duration-500 ease-spring"
            :class="sessionId === 2 ? 'translate-x-full' : ''"
            aria-hidden="true"
        />
        <button
            v-for="session in sessions"
            :key="session.id"
            role="tab"
            :aria-selected="sessionId === session.id"
            class="relative flex items-center justify-center whitespace-nowrap rounded-full px-3 py-2 min-[360px]:px-4 sm:px-5 cursor-pointer transition-colors"
            :class="sessionId === session.id ? 'text-ink' : 'text-ink/75 hover:text-ink'"
            @click="sessionId = session.id"
        >
            <span
                class="size-2 shrink-0 rounded-full bg-live ring-1 ring-ink/80 transition-[transform,margin] duration-500 ease-spring"
                :class="isActive(session.id) ? 'mr-2 scale-100' : '-ml-2 scale-0'"
                aria-hidden="true"
            />
            {{ session.label }}
        </button>
    </div>
</template>
