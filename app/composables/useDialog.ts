// The app's own replacement for window.alert / window.confirm.
// Call `confirm()` or `alert()` from anywhere (components or stores) and await the
// answer; <AppDialog> (mounted once in app.vue) renders whatever is open.

export type DialogTone = 'default' | 'danger'

export type DialogRequest = {
    kind: 'confirm' | 'alert'
    title: string
    message?: string
    confirmLabel: string
    cancelLabel: string
    tone: DialogTone
    resolve: (result: boolean) => void
}

type DialogOptions = {
    title: string
    message?: string
    confirmLabel?: string
    cancelLabel?: string
    tone?: DialogTone
}

// module-level, so every caller shares one dialog. Requests made while one is
// open wait their turn instead of replacing it.
const queue = ref<DialogRequest[]>([])

const enqueue = (kind: DialogRequest['kind'], options: DialogOptions) =>
    new Promise<boolean>((resolve) => {
        queue.value.push({
            kind,
            title: options.title,
            message: options.message,
            confirmLabel: options.confirmLabel ?? (kind === 'alert' ? 'Got it' : 'Confirm'),
            cancelLabel: options.cancelLabel ?? 'Cancel',
            tone: options.tone ?? 'default',
            resolve,
        })
    })

export const useDialog = () => {
    const current = computed(() => queue.value[0])

    const close = (result: boolean) => {
        const request = queue.value.shift()
        request?.resolve(result)
    }

    return {
        current,
        close,
        confirm: (options: DialogOptions) => enqueue('confirm', options),
        alert: async (options: DialogOptions) => {
            await enqueue('alert', options)
        },
    }
}
