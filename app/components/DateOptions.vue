<script lang="ts" setup>
import { HIJRI_OFFSET_LIMIT, type DateLength, type HijriScript } from '~/composables/useDateDisplay'

// Settings → Date: which parts of today's date show above the timer, and how.
const { prefs, update, reset, gregorian, hijri, visible } = useDateDisplay()

const parts = [
    { key: 'weekday', label: 'Day of the week' },
    { key: 'gregorian', label: 'Date' },
    { key: 'hijri', label: 'Hijri date' },
] as const

const lengths: { id: DateLength; label: string }[] = [
    { id: 'long', label: 'Long' },
    { id: 'short', label: 'Short' },
]

const scripts: { id: HijriScript; label: string; lang?: string }[] = [
    { id: 'latin', label: 'English' },
    { id: 'arabic', label: 'العربية', lang: 'ar' },
]

const offsetLabel = computed(() => {
    const n = prefs.value.hijriOffset
    if (n === 0) {
        return 'No change'
    }
    return `${n > 0 ? '+' : '−'}${Math.abs(n)} day${Math.abs(n) === 1 ? '' : 's'}`
})
</script>

<template>
    <div class="space-y-5">
        <!-- live preview of what the page shows -->
        <div class="rounded-card border border-line bg-tint/5 px-4 py-3.5 text-center" aria-live="polite">
            <template v-if="visible">
                <p v-if="gregorian" class="font-semibold tracking-tight">{{ gregorian }}</p>
                <p
                    v-if="hijri"
                    class="text-sm text-ink/75"
                    :lang="prefs.hijriScript === 'arabic' ? 'ar' : undefined"
                    :dir="prefs.hijriScript === 'arabic' ? 'rtl' : undefined"
                >{{ hijri }}</p>
            </template>
            <p v-else class="text-sm text-ink/65">The date is hidden.</p>
        </div>

        <!-- master switch -->
        <label class="flex items-center justify-between gap-4 cursor-pointer">
            <span class="text-sm font-medium">Show the date above the timer</span>
            <button
                type="button"
                role="switch"
                :aria-checked="prefs.show"
                class="relative h-7 w-12 shrink-0 rounded-full transition-colors duration-200 cursor-pointer"
                :class="prefs.show ? 'accent-fill' : 'bg-ink/20'"
                @click="update({ show: !prefs.show })"
            >
                <span
                    class="absolute left-1 top-1 size-5 rounded-full bg-white shadow transition-transform duration-300 ease-spring"
                    :class="prefs.show ? 'translate-x-5' : ''"
                    aria-hidden="true"
                />
            </button>
        </label>

        <div class="space-y-5 transition-opacity" :class="!prefs.show && 'pointer-events-none opacity-45'" :inert="!prefs.show">
            <!-- which parts -->
            <fieldset>
                <legend class="text-sm font-semibold">Show</legend>
                <div class="mt-2 space-y-2">
                    <label v-for="part in parts" :key="part.key" class="flex items-center gap-3 text-sm cursor-pointer">
                        <input
                            type="checkbox"
                            class="check-box cursor-pointer"
                            :checked="prefs[part.key]"
                            @change="update({ [part.key]: ($event.target as HTMLInputElement).checked })"
                        >
                        {{ part.label }}
                    </label>
                </div>
            </fieldset>

            <!-- long or short -->
            <fieldset>
                <legend class="text-sm font-semibold">Length</legend>
                <div class="surface mt-2 inline-grid grid-cols-2 rounded-full p-1 text-sm" role="radiogroup" aria-label="Length">
                    <button
                        v-for="option in lengths"
                        :key="option.id"
                        type="button"
                        role="radio"
                        :aria-checked="prefs.length === option.id"
                        class="rounded-full px-4 py-1.5 cursor-pointer transition-colors"
                        :class="prefs.length === option.id ? 'switch-thumb text-ink' : 'text-ink/75 hover:text-ink'"
                        @click="update({ length: option.id })"
                    >{{ option.label }}</button>
                </div>
            </fieldset>

            <!-- Hijri: script and moon-sighting adjustment -->
            <template v-if="prefs.hijri">
                <fieldset>
                    <legend class="text-sm font-semibold">Hijri date in</legend>
                    <div class="surface mt-2 inline-grid grid-cols-2 rounded-full p-1 text-sm" role="radiogroup" aria-label="Hijri date in">
                        <button
                            v-for="option in scripts"
                            :key="option.id"
                            type="button"
                            role="radio"
                            :lang="option.lang"
                            :aria-checked="prefs.hijriScript === option.id"
                            class="rounded-full px-4 py-1.5 cursor-pointer transition-colors"
                            :class="prefs.hijriScript === option.id ? 'switch-thumb text-ink' : 'text-ink/75 hover:text-ink'"
                            @click="update({ hijriScript: option.id })"
                        >{{ option.label }}</button>
                    </div>
                </fieldset>

                <fieldset>
                    <legend class="text-sm font-semibold">Adjust the Hijri date</legend>
                    <p class="mt-1 text-sm text-ink/75">Uses the Umm al-Qura calendar. If the month starts on a different day where you are, move it here.</p>
                    <div class="mt-2 flex items-center gap-2">
                        <button
                            type="button"
                            class="btn-secondary flex size-9 items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                            :disabled="prefs.hijriOffset <= -HIJRI_OFFSET_LIMIT"
                            aria-label="One day earlier"
                            @click="update({ hijriOffset: prefs.hijriOffset - 1 })"
                        >−</button>
                        <span class="min-w-24 text-center text-sm font-medium tabular-nums" aria-live="polite">{{ offsetLabel }}</span>
                        <button
                            type="button"
                            class="btn-secondary flex size-9 items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                            :disabled="prefs.hijriOffset >= HIJRI_OFFSET_LIMIT"
                            aria-label="One day later"
                            @click="update({ hijriOffset: prefs.hijriOffset + 1 })"
                        >+</button>
                    </div>
                </fieldset>
            </template>
        </div>

        <button type="button" class="text-sm text-ink/70 underline-offset-4 hover:text-ink hover:underline cursor-pointer" @click="reset">
            Reset date settings
        </button>
    </div>
</template>
