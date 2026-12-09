// Open state of the settings panel, shared by the gear button and the panel.
const isOpen = ref(false)

export const useSettings = () => ({
    isOpen,
    open: () => { isOpen.value = true },
    close: () => { isOpen.value = false },
})
