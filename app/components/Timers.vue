<script lang="ts" setup>
const timerStore = useTimerStore()

const sessionId = ref<number>(timerStore.activeSession ? timerStore.activeSession.id : 1)

const sessions = [
    { id: 1, label: 'Session one' },
    { id: 2, label: 'Session two' },
]

const dialog = useDialog()

const handleReset = async () => {
    const confirmed = await dialog.confirm({
        title: 'Reset both sessions?',
        message: 'Both timers go back to 4 hours, and session one is up next.',
        confirmLabel: 'Reset',
        tone: 'danger',
    })

    if (confirmed) {
        timerStore.resetToDefaults()
        sessionId.value = 1
    }
}
</script>

<template>
    <section class="flex w-full flex-col items-center" aria-label="Timer">
        <!-- session switch: the glass indicator slides to the session on screen,
             the blue dot marks the session that's up now -->
        <div class="glass rise-in relative grid grid-cols-2 rounded-full p-1 text-sm" role="tablist">
            <span
                class="absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-white/25 shadow-[inset_0_1px_0_rgb(255_255_255/0.55),0_4px_12px_-4px_rgb(27_22_64/0.3)] transition-transform duration-500 ease-spring"
                :class="sessionId === 2 ? 'translate-x-full' : ''"
                aria-hidden="true"
            />
            <button
                v-for="session in sessions"
                :key="session.id"
                role="tab"
                :aria-selected="sessionId === session.id"
                class="relative flex items-center justify-center gap-2 rounded-full px-4 py-2 sm:px-5 cursor-pointer transition-colors"
                :class="sessionId === session.id ? 'text-white' : 'text-white/75 hover:text-white'"
                @click="sessionId = session.id"
            >
                <span
                    class="size-2 rounded-full bg-blue ring-1 ring-white/80 transition-transform duration-500 ease-spring"
                    :class="timerStore.activeSession?.id === session.id ? 'scale-100' : 'scale-0'"
                    aria-hidden="true"
                />
                {{ session.label }}
            </button>
        </div>

        <Transition name="fade" mode="out-in" appear>
            <TimerSession :key="sessionId" :session-id="sessionId" class="mt-8 sm:mt-10" />
        </Transition>

        <button
            class="rise-in [animation-delay:160ms] mt-8 text-sm text-white/65 hover:text-white underline-offset-4 hover:underline cursor-pointer transition-colors"
            @click="handleReset"
        >Reset both sessions</button>
    </section>
</template>
