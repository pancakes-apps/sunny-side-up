<script lang="ts" setup>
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
            class="flex size-7 items-center justify-center rounded-full text-white/70 hover:text-white hover:bg-white/15 cursor-pointer transition-colors"
            :class="isOpen ? 'bg-white/15 text-white' : ''"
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
                class="glass absolute inset-x-0 top-full z-30 mt-2 origin-top-left rounded-2xl p-4 text-sm leading-relaxed sm:right-auto sm:w-80"
            >
                <p class="font-semibold text-base">Saved in this browser</p>
                <p class="mt-1.5 text-white/85">
                    Your spaces and timers are saved only on this device, in this browser. Nothing is sent to a server, and nothing syncs between devices.
                </p>
                <p class="mt-3 font-semibold">Your data will be deleted if you:</p>
                <ul class="mt-1.5 space-y-1 text-white/85 list-disc pl-5 marker:text-white/50">
                    <li>clear your browser data or this site's data</li>
                    <li>uninstall the app, on some phones</li>
                    <li>use Safari without adding the app to your home screen, and don't open it for 7 days</li>
                </ul>
            </div>
        </Transition>
    </div>
</template>
