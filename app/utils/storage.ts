// Older versions saved the stores in cookies (the Nuxt default of
// pinia-plugin-persistedstate). Move a store's cookie into localStorage once,
// so switching storage doesn't lose anyone's data.
export const moveCookieToLocalStorage = (key: string) => {
    if (!import.meta.client) {
        return
    }

    const prefix = `${key}=`
    const cookie = document.cookie.split('; ').find(c => c.startsWith(prefix))
    if (!cookie) {
        return
    }

    try {
        if (localStorage.getItem(key) === null) {
            localStorage.setItem(key, decodeURIComponent(cookie.slice(prefix.length)))
        }
    } catch {
        // unreadable cookie: drop it below
    }

    document.cookie = `${key}=; Max-Age=0; path=/`
}
