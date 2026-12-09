<script lang="ts" setup>
import { SAVED_DATA, STORAGE_RISKS, STORAGE_SUMMARY } from '~/utils/app-info'

// Small "i" button that explains where the user's data lives and how it can be lost.
const isOpen = ref(false)
const root = ref<HTMLElement | null>(null)
const trigger = ref<HTMLButtonElement | null>(null)

const close = () => {
    isOpen.value = false
}

const onPointerDown = (event: PointerEvent) => {
    if (isOpen.value && root.value && !root.value.contains(event.target as Node)) {
        close()
    }
}

const onKeydown = (event: KeyboardEvent) => {
    if (isOpen.value && event.key === 'Escape') {
        close()
        trigger.value?.focus()
    }
}

onMounted(() => {
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
    document.removeEventListener('pointerdown', onPointerDown)
    document.removeEventListener('keydown', onKeydown)
})
</script>

<template>
    <!-- on phones the box anchors to the whole heading row (full width); from sm up
         it hangs off the icon itself -->
    <div ref="root" class="sm:relative">
        <button
            ref="trigger"
            class="flex size-7 items-center justify-center rounded-full text-ink/70 hover:text-ink hover:bg-tint/15 cursor-pointer transition-colors"
            :class="isOpen ? 'bg-tint/15 text-ink' : ''"
            aria-label="Where your data is saved"
            :aria-expanded="isOpen"
            aria-controls="storage-info"
            @click="isOpen = !isOpen"
        >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.75" stroke="currentColor" class="size-5" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z" />
            </svg>
        </button>

        <Transition name="popover">
            <div
                v-if="isOpen"
                id="storage-info"
                role="note"
                class="surface absolute inset-x-0 top-full z-30 mt-2 origin-top-left rounded-card p-4 text-sm leading-relaxed sm:right-auto sm:w-80"
            >
                <p class="font-semibold text-base">Saved in this browser</p>
                <p class="mt-1.5 text-ink/85">{{ STORAGE_SUMMARY }}</p>
                <p class="mt-3 font-semibold">What's saved:</p>
                <ul class="mt-1.5 space-y-1 text-ink/85 list-disc pl-5 marker:text-ink/50">
                    <li v-for="item in SAVED_DATA" :key="item">{{ item }}</li>
                </ul>
                <p class="mt-3 font-semibold">It will all be deleted if you:</p>
                <ul class="mt-1.5 space-y-1 text-ink/85 list-disc pl-5 marker:text-ink/50">
                    <li v-for="risk in STORAGE_RISKS" :key="risk">{{ risk }}</li>
                </ul>
            </div>
        </Transition>
    </div>
</template>
