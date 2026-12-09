<script lang="ts" setup>
const timerStore = useTimerStore()

// ring: the digits sit inside the yolk ring. inline: digits left, buttons right (day strip)
const { sessionId, ring = false, inline = false } = defineProps<{ sessionId: number, ring?: boolean, inline?: boolean }>()

const isSessionRunning = computed(() => {
    return timerStore.runningIntervalId !== undefined && timerStore.activeSession?.id === sessionId
})

// only the session that's up now can be started
const isUpNow = computed(() => timerStore.activeSession?.id === sessionId)

// this session's own time left, in whole seconds
const sessionTime = computed(() => timerStore.getRemainingSessionTime(sessionId))

// edited as two-digit text, so the editor reads like the timer ("03", not "3")
const pad = (n: number) => String(n).padStart(2, '0')
const sessionTimeInHours = ref<string>(pad(hour(sessionTime.value)))
const sessionTimeInMinutes = ref<string>(pad(min(sessionTime.value)))
const sessionTimeInSeconds = ref<string>(pad(sec(sessionTime.value)))

const digits = computed(() => [
    pad(hour(sessionTime.value)),
    pad(min(sessionTime.value)),
    pad(sec(sessionTime.value)),
])

const handleStartPause = () => {
    if (isSessionRunning.value) {
        timerStore.pauseSession(sessionId)
    } else {
        timerStore.startSession(sessionId)
    }
}

const editSessionTime = ref<boolean>(false)

const openEditor = () => {
    sessionTimeInHours.value = pad(hour(sessionTime.value))
    sessionTimeInMinutes.value = pad(min(sessionTime.value))
    sessionTimeInSeconds.value = pad(sec(sessionTime.value))
    editSessionTime.value = true
}

const handleSaveTime = () => {
    const h = Math.max(0, Number(sessionTimeInHours.value) || 0)
    const m = Math.min(59, Math.max(0, Number(sessionTimeInMinutes.value) || 0))
    const s = Math.min(59, Math.max(0, Number(sessionTimeInSeconds.value) || 0))

    timerStore.editTime(sessionId, h * 3600 + m * 60 + s)
    editSessionTime.value = false
}
</script>

<template>
    <div class="w-full flex flex-col items-center" :class="inline ? 'lg:flex-row lg:flex-wrap lg:items-center lg:justify-between lg:gap-x-10' : ''">
        <div :class="ring ? 'relative mx-auto grid aspect-square w-[min(86vw,26rem)] place-items-center' : 'w-full lg:flex-1'">
        <!-- decoration only: clicks pass through to the digits and the time fields -->
        <TimerRing v-if="ring" class="pointer-events-none absolute inset-0 size-full" />
        <!-- the digits size themselves to the column (container query units), so they
             fill a phone and never overflow the desktop column -->
        <div class="@container" :class="ring ? 'relative w-[70%]' : 'w-full'">
            <Transition name="fade" mode="out-in">
            <p
                v-if="!editSessionTime"
                class="text-center font-medium tabular-nums leading-none tracking-tight text-[clamp(3.25rem,21cqw,10rem)] transition-[opacity,text-shadow] duration-700"
                :class="[
                    isSessionRunning ? 'opacity-100 [text-shadow:var(--theme-glow)]' : 'opacity-60',
                    inline ? 'lg:text-left' : '',
                ]"
                :aria-label="`${digits[0]} hours ${digits[1]} minutes ${digits[2]} seconds left`"
                role="timer"
            >{{ digits.join(':') }}</p>

            <form
                v-else
                class="flex items-center justify-center font-medium tabular-nums leading-none tracking-tight text-[clamp(3.25rem,21cqw,10rem)]"
                :class="inline ? 'lg:justify-start' : ''"
                @submit.prevent="handleSaveTime"
            >
                <input v-model="sessionTimeInHours" aria-label="Hours" placeholder="00" type="text" inputmode="numeric" maxlength="2" @focus="($event.target as HTMLInputElement).select()"
                    class="time-input">
                <span class="opacity-60">:</span>
                <input v-model="sessionTimeInMinutes" aria-label="Minutes" placeholder="00" type="text" inputmode="numeric" maxlength="2" @focus="($event.target as HTMLInputElement).select()"
                    class="time-input">
                <span class="opacity-60">:</span>
                <input v-model="sessionTimeInSeconds" aria-label="Seconds" placeholder="00" type="text" inputmode="numeric" maxlength="2" @focus="($event.target as HTMLInputElement).select()"
                    class="time-input">
                <button type="submit" class="sr-only">Save time</button>
            </form>
            </Transition>
        </div>
        </div>

        <Transition name="fade" mode="out-in">
            <div v-if="!editSessionTime" key="controls" class="mt-8 flex flex-wrap items-center justify-center gap-3" :class="inline ? 'lg:mt-0' : ''">
                <button
                    class="btn-primary min-w-28 px-7 py-2.5 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed disabled:shadow-none disabled:saturate-50"
                    :disabled="!isUpNow"
                    @click="handleStartPause"
                >
                    <Transition name="fade" mode="out-in">
                        <span :key="isSessionRunning ? 'pause' : 'start'" class="inline-block">{{ isSessionRunning ? 'Pause' : 'Start' }}</span>
                    </Transition>
                </button>
                <button
                    class="btn-secondary px-5 py-2.5 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                    :disabled="isSessionRunning"
                    :title="isSessionRunning ? 'Pause the session to edit its time' : undefined"
                    @click="openEditor"
                >Edit time</button>
            </div>
            <div v-else key="editor" class="mt-8 flex flex-wrap items-center justify-center gap-3" :class="inline ? 'lg:mt-0' : ''">
                <button class="btn-primary px-7 py-2.5 cursor-pointer" @click="handleSaveTime">Save time</button>
                <button class="btn-secondary px-5 py-2.5 cursor-pointer" @click="editSessionTime = false">Cancel</button>
            </div>
        </Transition>

        <Transition name="fade">
            <p v-if="!isUpNow && !editSessionTime" class="mt-4 text-sm text-ink/75" :class="inline ? 'lg:basis-full lg:text-right' : ''">
                Finish session {{ sessionId === 1 ? 'two' : 'one' }} to start this one.
            </p>
        </Transition>
    </div>
</template>

<style scoped>
.time-input {
    width: 1.3em;
    min-width: 0;
    text-align: center;
    background: color-mix(in srgb, var(--theme-tint) 9%, transparent);
    border-radius: 0.15em;
    outline: none;
    transition: background-color 150ms ease;
}

.time-input:focus {
    background: color-mix(in srgb, var(--theme-tint) 18%, transparent);
}
</style>
