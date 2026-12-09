<script lang="ts" setup>
// Yolk layout: spaces live in a panel, so the timer can have the page to itself.
// A drawer from the right (a sheet from the bottom on phones). On wide screens it
// can be pinned, and then sits beside the timer instead (see app.vue).
const { spacesOpen, setSpacesPinned } = useLayout()

const panel = ref<HTMLElement | null>(null)
const closeButton = ref<HTMLButtonElement | null>(null)

const close = () => { spacesOpen.value = false }

const pin = () => {
    setSpacesPinned(true)
    close()
}

watch(spacesOpen, async (open) => {
    document.body.style.overflow = open ? 'hidden' : ''
    if (open) {
        await nextTick()
        closeButton.value?.focus()
    }
})

const onKeydown = (event: KeyboardEvent) => {
    if (spacesOpen.value && event.key === 'Escape') {
        close()
    }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => {
    window.removeEventListener('keydown', onKeydown)
    document.body.style.overflow = ''
})
</script>

<template>
    <Teleport to="body">
        <Transition name="settings">
            <div v-if="spacesOpen" class="fixed inset-0 z-[55] flex items-end sm:items-stretch sm:justify-end">
                <div class="absolute inset-0 -z-10 bg-[rgb(27_22_64/0.35)] backdrop-blur-sm" aria-hidden="true" @click="close" />

                <div
                    ref="panel"
                    class="settings-panel surface flex max-h-[90dvh] w-full flex-col rounded-t-[1.75rem] sm:m-3 sm:max-h-none sm:w-[30rem] sm:rounded-card"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Spaces"
                >
                    <div class="flex items-center justify-end gap-1 px-4 pt-4">
                        <!-- pinning only makes sense where there's room beside the timer -->
                        <button
                            class="hidden xl:flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm text-ink/75 hover:text-ink hover:bg-tint/10 cursor-pointer transition-colors"
                            @click="pin"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.75" stroke="currentColor" class="size-4" aria-hidden="true">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M9 4h6l-1 6 3 3H7l3-3-1-6ZM12 13v7" />
                            </svg>
                            Keep open beside the timer
                        </button>
                        <button
                            ref="closeButton"
                            class="flex size-9 items-center justify-center rounded-full text-ink/75 hover:text-ink hover:bg-tint/10 cursor-pointer transition-colors"
                            aria-label="Close spaces"
                            @click="close"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.75" stroke="currentColor" class="size-5" aria-hidden="true">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                    <div class="flex-1 overflow-y-auto px-5 pb-6 sm:px-6">
                        <Spaces />
                    </div>
                </div>
            </div>
        </Transition>
    </Teleport>
</template>
