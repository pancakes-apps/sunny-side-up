export const hour = (time: number): number => {
    return Math.floor(time / 3600)
}

export const min = (time: number): number => {
    return Math.floor((time % 3600) / 60)
}

export const sec = (time: number): number => {
    return Math.floor(time % 60)
}

// crypto.randomUUID only exists in secure contexts (https, localhost), so fall back
// when the app is opened over plain http, e.g. from a phone on the local network
export const newId = (): string => {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID()
    }

    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}
