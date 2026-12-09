const sessionName = (id: number | undefined) => (id === 2 ? 'Session two' : 'Session one')

export const useTimerStore = defineStore('timer-store', () => {
    const dialog = useDialog()
    const notifications = useNotificationsStore()

    const DEFAULT_SESSION_TIME:number =  4 * 60 * 60
    const SESSIONS = ref<Session[]>([
        { 
            id: 1,
            active: true,
            time: DEFAULT_SESSION_TIME,
            startedAt: undefined,
            duration: undefined,
        },
        { 
            id: 2,
            active: false,
            time: DEFAULT_SESSION_TIME,
            startedAt: undefined,
            duration: undefined,
        }
    ])

    // private ticking clock: not returned from the store, so updating it every second
    // re-renders the display WITHOUT triggering a localStorage write
    const nowTick = ref<number>(Date.now())

    const isRunning = (session: Session) => session.startedAt !== undefined && session.duration !== undefined

    // exact milliseconds left. `time` is kept to the millisecond (it can hold a
    // fraction of a second), so pausing never rounds time away
    const remainingMs = (session: Session, now: number = Date.now()): number => {
        if (isRunning(session)) {
            return Math.max(session.duration! - (now - session.startedAt!), 0)
        }

        return Math.max(session.time * 1000, 0)
    }

    // whole seconds for the display, rounded up like any countdown: it shows 04:00:00
    // until a full second has passed, and 00:00:00 only when time is really up
    // how much of a session is used up, 0 to 1, for the ring and the day bar.
    // `at` reads it at an exact moment instead of the last tick (for smooth fills)
    const getSessionProgress = (sessionId: number, at?: number): number => {
        const session = SESSIONS.value.find(s => s.id === sessionId)
        if (!session) {
            return 0
        }

        const lengthMs = (session.length ?? DEFAULT_SESSION_TIME) * 1000
        if (lengthMs <= 0) {
            return 1
        }

        return Math.min(Math.max(1 - remainingMs(session, at ?? nowTick.value) / lengthMs, 0), 1)
    }

    const getRemainingSessionTime = (sessionId: number): number => {
        const session = SESSIONS.value.find(s => s.id === sessionId)

        return session ? Math.ceil(remainingMs(session, nowTick.value) / 1000) : 0
    }

    const activeSession = computed( () => {
        return SESSIONS.value.find(s => s.active)
    })

    const editTime = (sessionId: number, time: number) => {
        const session = SESSIONS.value.find(s => s.id === sessionId)

        // a running session's length is fixed until it's paused
        if (!session || isRunning(session)) {
            return
        }

        // the time already used stays used: the new time replaces only what's left, so the
        // ring and the day bar keep showing the part of the session that's done
        const used = Math.max((session.length ?? DEFAULT_SESSION_TIME) - session.time, 0)
        session.time = time
        session.length = used + time
    }

    // id of the pending tick (a timeout); undefined when nothing runs in this window
    const runningIntervalId = ref<number|undefined>()

    const stopTicking = () => {
        clearTimeout(runningIntervalId.value)
        runningIntervalId.value = undefined
    }

    // tick right after each second boundary of the countdown, instead of every 1000 ms
    // from start: intervals drift, and a tick that lands just before a boundary makes
    // the display hold a second and then jump two
    const tick = () => {
        const session = activeSession.value
        nowTick.value = Date.now()

        if (!session || !isRunning(session)) {
            stopTicking()
            return
        }

        const left = remainingMs(session, nowTick.value)
        if (left <= 0) {
            sessionEnded()
            return
        }

        runningIntervalId.value = window.setTimeout(tick, (left % 1000 || 1000) + 15)
    }

    const startTicking = () => {
        clearTimeout(runningIntervalId.value)
        tick()
    }

    const startSession = (sessionId: number) => {
        const session = activeSession.value

        if (session?.id !== sessionId) {
            dialog.alert({
                title: `${sessionName(session?.id)} is up now`,
                message: `Finish ${sessionName(session?.id).toLowerCase()} before starting this one.`,
            })

            return
        }

        if (runningIntervalId.value !== undefined || isRunning(session) || remainingMs(session) <= 0) {
            return
        }

        session.startedAt = Date.now()
        session.duration = remainingMs({ ...session, startedAt: undefined, duration: undefined })
        startTicking()
    }

    const pauseSession = (sessionId: number) => {
        const session = activeSession.value

        if (session?.id !== sessionId) {
            dialog.alert({
                title: `${sessionName(session?.id)} is up now`,
                message: 'Only the session that\'s running can be paused.',
            })

            return
        }

        stopTicking()

        if (isRunning(session)) {
            // freeze the exact time left, measured now, not at the last tick
            session.time = remainingMs(session) / 1000
            session.startedAt = undefined
            session.duration = undefined
        }
    }

    const sessionEnded = () => {
        stopTicking()

        // capture the session before flipping `active`, otherwise the computed becomes undefined
        const ended = activeSession.value!

        // when it really ran out, which can be earlier than now if the app was away
        const endedAt = isRunning(ended) ? ended.startedAt! + ended.duration! : Date.now()
        ended.startedAt = undefined
        ended.duration = undefined
        ended.time = 0
        ended.active = false

        const next = SESSIONS.value.find(s => s.id !== ended.id)

        // the same id in every open window, so the item is listed once
        const notificationId = `session-${ended.id}-ended-${Math.round(endedAt)}`

        if (next && next.time > 0) {
            next.active = true

            notifications.add({
                id: notificationId,
                title: `${sessionName(ended.id)} is done`,
                message: `${sessionName(next.id)} is up next.`,
                createdAt: endedAt,
            })

            dialog.alert({
                title: `${sessionName(ended.id)} is done`,
                message: `${sessionName(next.id)} is up next. Start it when you're ready.`,
                confirmLabel: 'Okay',
            })
        } else {
            // both sessions are used up: start the next day fresh instead of leaving
            // session one up with nothing on the clock
            SESSIONS.value = defaultSessions()

            notifications.add({
                id: notificationId,
                title: 'Both sessions are done',
                message: 'Nice work today. Both timers are back to 4 hours.',
                createdAt: endedAt,
            })

            dialog.alert({
                title: 'Both sessions are done',
                message: 'Nice work today. Both timers are back to 4 hours, and session one is up next.',
                confirmLabel: 'Okay',
            })
        }
    }

    const defaultSessions = (): Session[] => [
        { id: 1, active: true, time: DEFAULT_SESSION_TIME, startedAt: undefined, duration: undefined, length: DEFAULT_SESSION_TIME, },
        { id: 2, active: false, time: DEFAULT_SESSION_TIME, startedAt: undefined, duration: undefined, length: DEFAULT_SESSION_TIME, },
    ]

    const resetToDefaults = () => {
        stopTicking()
        SESSIONS.value = defaultSessions()
    }

    // ---- running across refreshes, other apps and a locked phone ----
    // A running session is saved once, when it starts, as a start time on the wall
    // clock (`startedAt`) and how long it had left (`duration`). The time left is
    // always worked out from those, so it keeps counting down while the page is
    // reloading, in the background, frozen by a locked phone or shut down by the
    // system. Nothing is written while it ticks.
    //
    // Closing the app pauses it, at the moment it was closed. Browsers only say so
    // when a page really unloads (`pagehide`, not kept in the back/forward cache), and
    // a reload fires the same event, so the close time is noted and only used when the
    // next load isn't a reload. On phones, swiping the app away usually gives no
    // event at all, the same as the system shutting it down, so the timer keeps
    // running there rather than losing time.
    const CLOSED_AT_KEY = 'sunny-side-up:timer-closed-at'
    const STORAGE_KEY = 'timer-store'

    // after the saved state loads: carry on, or pause if the app was closed
    const resumeAfterLoad = () => {
        let closedAt: number | undefined

        try {
            const raw = localStorage.getItem(CLOSED_AT_KEY)
            closedAt = raw ? Number(raw) : undefined
            localStorage.removeItem(CLOSED_AT_KEY)
        } catch {
            // storage blocked: treat it as not closed
        }

        const navigation = performance.getEntriesByType?.('navigation')[0] as PerformanceNavigationTiming | undefined
        const reopened = navigation?.type !== 'reload' && navigation?.type !== 'back_forward'
        const session = activeSession.value

        if (session && isRunning(session) && closedAt && reopened && closedAt >= session.startedAt!) {
            session.time = remainingMs(session, closedAt) / 1000
            session.startedAt = undefined
            session.duration = undefined
        }

        if (SESSIONS.value.some(isRunning)) {
            // also ends the session right away if it ran out while the app was away
            startTicking()
        }
    }

    if (import.meta.client) {
        // other open windows of the app (tabs, the installed app), so closing one of
        // them doesn't pause a timer that's still on screen in another
        const windowId = newId()
        const peers = new Set<string>()
        type PeerMessage = { type: 'hello' | 'here' | 'bye', from: string }
        const channel = 'BroadcastChannel' in window ? new BroadcastChannel('sunny-side-up:windows') : undefined

        if (channel) {
            channel.onmessage = ({ data }: MessageEvent<PeerMessage>) => {
                if (data.type === 'bye') {
                    peers.delete(data.from)
                    return
                }

                if (data.type === 'hello') {
                    channel.postMessage({ type: 'here', from: windowId } satisfies PeerMessage)
                }
                peers.add(data.from)
            }
            channel.postMessage({ type: 'hello', from: windowId } satisfies PeerMessage)
        }

        // storage holds the one true state, running markers included, and it only
        // changes when someone starts, pauses, edits or resets. Re-read it whenever
        // this window could be behind (another window changed it, back from the
        // background or the back/forward cache), and tick if a session is running.
        const syncFromStorage = () => {
            try {
                const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')

                if (Array.isArray(parsed?.SESSIONS)) {
                    SESSIONS.value = parsed.SESSIONS
                }
            } catch {
                // corrupt storage: keep the current in-memory state
            }

            if (SESSIONS.value.some(isRunning)) {
                // also catches the display up after timers were throttled in the background
                startTicking()
            } else {
                stopTicking()
                nowTick.value = Date.now()
            }
        }

        window.addEventListener('pagehide', (event) => {
            channel?.postMessage({ type: 'bye', from: windowId } satisfies PeerMessage)

            // kept in the back/forward cache, or still open in another window: not closed
            if (event.persisted || peers.size > 0 || !SESSIONS.value.some(isRunning)) {
                return
            }

            try {
                localStorage.setItem(CLOSED_AT_KEY, String(Date.now()))
            } catch {
                // storage blocked: the timer keeps running instead of pausing
            }
        })

        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible') {
                syncFromStorage()
            }
        })

        window.addEventListener('storage', (event) => {
            if (!event.key || event.key === STORAGE_KEY) {
                syncFromStorage()
            }
        })

        window.addEventListener('pageshow', (event) => {
            if (event.persisted) {
                channel?.postMessage({ type: 'hello', from: windowId } satisfies PeerMessage)
                syncFromStorage()
            }
        })
    }

    return {
        SESSIONS,
        activeSession,
        runningIntervalId,
        editTime,
        pauseSession,
        startSession,
        resetToDefaults,
        resumeAfterLoad,
        getRemainingSessionTime,
        getSessionProgress,
    }
}, {
    persist: {
        beforeHydrate: () => {
            moveCookieToLocalStorage('timer-store')
        },
        afterHydrate: ({ store }) => {
            store.resumeAfterLoad()
            // the plugin only starts saving changes after this hook, so save a pause
            // made here ourselves, or the next read of storage would undo it
            store.$persist()
        },
        // the running markers are saved too (once, on start), so a running session
        // survives a refresh; the tick id belongs to this window only
        serializer: {
            serialize: (state) => {
                const { runningIntervalId, ...rest } = state
                return JSON.stringify(rest)
            },
            deserialize: (str) => {
                const parsed = JSON.parse(str)
                parsed.runningIntervalId = undefined

                return parsed
            },
        },
    },
})
