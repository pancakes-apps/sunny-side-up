<script lang="ts" setup>
// The timer, drawn three ways:
// classic: session switch, digits, buttons (the split layout)
// ring: the same inside the yolk ring (the yolk layout)
// strip: the day bar on top, digits left and buttons right (the day strip layout)
const { variant = 'classic' } = defineProps<{ variant?: 'classic' | 'ring' | 'strip' }>()

const timerStore = useTimerStore()
const dialog = useDialog()

const sessionId = ref<number>(timerStore.activeSession ? timerStore.activeSession.id : 1)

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
    <section class="flex w-full flex-col" :class="variant === 'strip' ? 'items-stretch' : 'items-center'" aria-label="Timer">
        <DateLine :align="variant === 'strip' ? 'start' : 'center'" class="mb-5 sm:mb-6" />
        <TimerDayBar v-if="variant === 'strip'" v-model="sessionId" />
        <TimerSwitch v-else v-model="sessionId" />

        <Transition name="fade" mode="out-in" appear>
            <TimerSession
                :key="sessionId"
                :session-id="sessionId"
                :ring="variant === 'ring'"
                :inline="variant === 'strip'"
                :class="variant === 'ring' ? 'mt-6 sm:mt-8' : 'mt-8 sm:mt-10'"
            />
        </Transition>

        <button
            class="rise-in [animation-delay:160ms] mt-8 text-sm text-ink/65 hover:text-ink underline-offset-4 hover:underline cursor-pointer transition-colors"
            :class="variant === 'strip' ? 'self-center lg:self-start' : ''"
            @click="handleReset"
        >Reset both sessions</button>
    </section>
</template>
