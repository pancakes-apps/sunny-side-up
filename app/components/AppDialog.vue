<script lang="ts" setup>
const { current, close } = useDialog()

const panel = ref<HTMLElement | null>(null)
const confirmButton = ref<HTMLButtonElement | null>(null)
const cancelButton = ref<HTMLButtonElement | null>(null)

// where focus was before the dialog opened, to hand it back on close
let returnFocusTo: HTMLElement | null = null

watch(current, async (request, previous) => {
    if (request && !previous) {
        returnFocusTo = document.activeElement as HTMLElement | null
        document.body.style.overflow = 'hidden'
    }

    if (request) {
        await nextTick()
        // a destructive action starts on Cancel, so Enter can't delete by accident
        if (request.kind === 'confirm' && request.tone === 'danger') {
            cancelButton.value?.focus()
        } else {
            confirmButton.value?.focus()
        }
    } else {
        document.body.style.overflow = ''
        returnFocusTo?.focus?.()
        returnFocusTo = null
    }
})

const onKeydown = (event: KeyboardEvent) => {
    if (!current.value) {
        return
    }

    if (event.key === 'Escape') {
        event.preventDefault()
        close(false)
        return
    }

    // keep Tab inside the dialog
    if (event.key === 'Tab' && panel.value) {
        const focusable = [...panel.value.querySelectorAll<HTMLElement>('button')]
        const first = focusable[0]
        const last = focusable[focusable.length - 1]

        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault()
            last?.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault()
            first?.focus()
        }
    }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
    <Teleport to="body">
        <Transition name="dialog">
            <div
                v-if="current"
                class="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center"
                @click.self="close(false)"
            >
                <!-- dims and blurs the app behind the dialog -->
                <div class="dialog-backdrop absolute inset-0 -z-10 bg-[rgb(27_22_64/0.35)] backdrop-blur-sm" aria-hidden="true" @click="close(false)" />

                <div
                    ref="panel"
                    :key="current.title + current.message"
                    class="dialog-panel glass w-full max-w-sm rounded-3xl p-6"
                    :role="current.kind === 'confirm' ? 'alertdialog' : 'dialog'"
                    aria-modal="true"
                    aria-labelledby="dialog-title"
                    :aria-describedby="current.message ? 'dialog-message' : undefined"
                >
                    <h2 id="dialog-title" class="text-xl font-semibold tracking-tight">{{ current.title }}</h2>
                    <p v-if="current.message" id="dialog-message" class="mt-2 text-white/85 leading-relaxed">{{ current.message }}</p>

                    <div class="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                        <button
                            v-if="current.kind === 'confirm'"
                            ref="cancelButton"
                            class="glass-button rounded-full px-5 py-2.5 cursor-pointer"
                            @click="close(false)"
                        >{{ current.cancelLabel }}</button>
                        <button
                            ref="confirmButton"
                            class="rounded-full px-6 py-2.5 cursor-pointer"
                            :class="current.tone === 'danger' ? 'danger-button' : 'accent-button'"
                            @click="close(true)"
                        >{{ current.confirmLabel }}</button>
                    </div>
                </div>
            </div>
        </Transition>
    </Teleport>
</template>
