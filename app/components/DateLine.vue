<script lang="ts" setup>
// Today's date above the timer: the Gregorian line, with the Hijri date beneath it.
// What shows and how is set in Settings → Date.
const props = defineProps<{ align?: 'center' | 'start' }>()

const { prefs, today, gregorian, hijri, visible } = useDateDisplay()

const iso = computed(() => {
    const d = today.value
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
})
</script>

<template>
    <Transition name="fade">
        <p
            v-if="visible"
            data-date-line
            class="rise-in flex flex-col gap-0.5"
            :class="props.align === 'start' ? 'items-start text-left' : 'items-center text-center'"
        >
            <time v-if="gregorian" :datetime="iso" class="text-base font-semibold tracking-tight sm:text-lg">{{ gregorian }}</time>
            <span
                v-if="hijri"
                :class="gregorian ? 'text-sm text-ink/75' : 'text-base font-semibold tracking-tight sm:text-lg'"
                :lang="prefs.hijriScript === 'arabic' ? 'ar' : undefined"
                :dir="prefs.hijriScript === 'arabic' ? 'rtl' : undefined"
            >{{ hijri }}</span>
        </p>
    </Transition>
</template>
