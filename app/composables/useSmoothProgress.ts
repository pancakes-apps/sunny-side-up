// A session's progress fill (the ring and the day bar), drawn so it grows continuously
// instead of stepping once a second.
//
// While a session runs, progress grows at a steady rate until it's full, so each fill gets
// ONE linear animation from where it is now to full, lasting exactly the time left (Web
// Animations API). The browser runs it on its own clock: no per-frame JavaScript and nothing
// on each timer tick. Whenever the session changes (start, pause, edit, reset, end) the
// animation is rebuilt from the exact current value, and a paused or edited fill settles
// to its new value with a short ease.
//
// With reduced motion on, fills follow the once-a-second value with no animation.

type Frame = Keyframe

const SETTLE_MS = 500
const SETTLE_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)'

export const useSmoothProgress = (sessionId: number, frame: (progress: number) => Frame) => {
    const store = useTimerStore()
    const session = computed(() => store.SESSIONS.find(s => s.id === sessionId))
    const reduce = import.meta.client && window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const running = computed(() => {
        const s = session.value
        return Boolean(s && s.startedAt !== undefined && s.duration !== undefined)
    })
    // anything to draw yet (the ticking value is fine for this)
    const shown = computed(() => running.value || store.getSessionProgress(sessionId) > 0)

    const elements = new Set<Element>()
    const animations = new Map<Element, Animation>()

    const animateOne = (el: Element, instant: boolean) => {
        const now = Date.now()
        const progress = store.getSessionProgress(sessionId, now)

        // freeze whatever is on screen now, so the next animation starts from there
        const previous = animations.get(el)
        if (previous) {
            try { previous.commitStyles() } catch { /* element not rendered */ }
            previous.cancel()
        }

        const s = session.value
        let next: Animation
        if (!reduce && s && running.value && progress < 1) {
            const msLeft = Math.max(s.duration! - (now - s.startedAt!), 0)
            next = el.animate([frame(progress), frame(1)], { duration: msLeft, easing: 'linear', fill: 'forwards' })
            // an animation's clock starts at the next painted frame, which can come late
            // (a background tab, a busy phone): once it starts, skip ahead by the real
            // time that has passed, so the fill always matches the clock
            const created = next
            next.ready.then(() => {
                if (animations.get(el) === created) {
                    created.currentTime = Math.min(Date.now() - now, msLeft)
                }
            }).catch(() => { /* cancelled before it started */ })
        } else {
            next = el.animate([frame(progress)], {
                duration: instant || reduce ? 0 : SETTLE_MS,
                easing: SETTLE_EASING,
                fill: 'forwards',
            })
        }
        animations.set(el, next)
    }

    const syncAll = (instant = false) => elements.forEach((el) => {
        // fills swapped out (a theme change redraws the ring) are dropped
        if (!el.isConnected) {
            elements.delete(el)
            animations.get(el)?.cancel()
            animations.delete(el)
            return
        }
        animateOne(el, instant)
    })

    // use as a function ref: :ref="fill.register"
    const register = (el: unknown) => {
        if (!(el instanceof Element) || elements.has(el)) {
            return
        }
        elements.add(el)
        animateOne(el, true)
    }

    if (import.meta.client) {
        // everything about the session except the clock
        const shape = computed(() => {
            const s = session.value
            return s ? `${s.startedAt}|${s.duration}|${s.time}|${s.length}` : ''
        })
        watch(shape, () => syncAll())

        if (reduce) {
            // no animation: step with the timer's once-a-second value
            watch(() => store.getSessionProgress(sessionId), () => syncAll(true))
        }

        // after the tab or phone sleeps, rebuild from the exact time, just in case
        const wake = () => { if (document.visibilityState === 'visible') syncAll(true) }
        document.addEventListener('visibilitychange', wake)

        onBeforeUnmount(() => {
            document.removeEventListener('visibilitychange', wake)
            animations.forEach(a => a.cancel())
            animations.clear()
            elements.clear()
        })
    }

    return { register, running, shown }
}
