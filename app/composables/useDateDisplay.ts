// The date shown above the timer: which parts appear and how they're written.
// Saved in this browser like the theme and layout.

export type DateLength = 'short' | 'long'
export type HijriScript = 'latin' | 'arabic'

export type DatePrefs = {
    show: boolean
    weekday: boolean
    gregorian: boolean
    hijri: boolean
    length: DateLength
    hijriScript: HijriScript
    // days to move the Hijri date, for when the local moon sighting differs from Umm al-Qura
    hijriOffset: number
}

export const HIJRI_OFFSET_LIMIT = 2

export const DEFAULT_DATE_PREFS: DatePrefs = {
    show: true,
    weekday: true,
    gregorian: true,
    hijri: true,
    length: 'long',
    hijriScript: 'latin',
    hijriOffset: 0,
}

const KEY = 'sunny-side-up:date'

// keep only known fields with valid values, so an old or hand-edited entry can't break the page
const clean = (raw: unknown): DatePrefs => {
    const value = (raw && typeof raw === 'object' ? raw : {}) as Partial<Record<keyof DatePrefs, unknown>>
    const bool = (key: 'show' | 'weekday' | 'gregorian' | 'hijri') =>
        typeof value[key] === 'boolean' ? value[key] as boolean : DEFAULT_DATE_PREFS[key]
    const offset = Number(value.hijriOffset)
    return {
        show: bool('show'),
        weekday: bool('weekday'),
        gregorian: bool('gregorian'),
        hijri: bool('hijri'),
        length: value.length === 'short' ? 'short' : 'long',
        hijriScript: value.hijriScript === 'arabic' ? 'arabic' : 'latin',
        hijriOffset: Number.isInteger(offset) ? Math.max(-HIJRI_OFFSET_LIMIT, Math.min(HIJRI_OFFSET_LIMIT, offset)) : 0,
    }
}

const read = (): DatePrefs => {
    if (!import.meta.client) {
        return { ...DEFAULT_DATE_PREFS }
    }
    try {
        const stored = localStorage.getItem(KEY)
        return clean(stored ? JSON.parse(stored) : null)
    } catch {
        return { ...DEFAULT_DATE_PREFS }
    }
}

const prefs = ref<DatePrefs>(read())

// ---- today, kept current with one timer to the next midnight (no ticking loop) ----

const today = ref(new Date())
let midnightTimer: ReturnType<typeof setTimeout> | undefined

const scheduleMidnight = () => {
    clearTimeout(midnightTimer)
    const next = new Date(today.value)
    next.setHours(24, 0, 1, 0)
    midnightTimer = setTimeout(refreshToday, next.getTime() - Date.now())
}

function refreshToday() {
    const now = new Date()
    if (now.toDateString() !== today.value.toDateString()) {
        today.value = now
    }
    scheduleMidnight()
}

if (import.meta.client) {
    scheduleMidnight()
    // timers can sleep with the tab or the phone, so check again on return
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
            refreshToday()
        }
    })
}

// ---- formatting ----

const HIJRI_MONTHS = [
    'Muharram', 'Safar', 'Rabi’ al-Awwal', 'Rabi’ al-Thani', 'Jumada al-Ula', 'Jumada al-Akhirah',
    'Rajab', 'Sha’ban', 'Ramadan', 'Shawwal', 'Dhu al-Qa’dah', 'Dhu al-Hijjah',
]

const HIJRI_MONTHS_SHORT = [
    'Muh', 'Saf', 'Rab I', 'Rab II', 'Jum I', 'Jum II',
    'Raj', 'Sha', 'Ram', 'Shaw', 'Dhul-Q', 'Dhul-H',
]

const addDays = (date: Date, days: number) => {
    const moved = new Date(date)
    moved.setDate(moved.getDate() + days)
    return moved
}

export const formatGregorian = (date: Date, p: DatePrefs): string => {
    if (!p.weekday && !p.gregorian) {
        return ''
    }
    const long = p.length === 'long'
    const options: Intl.DateTimeFormatOptions = {}
    if (p.weekday) {
        options.weekday = long ? 'long' : 'short'
    }
    if (p.gregorian) {
        options.day = 'numeric'
        options.month = long ? 'long' : 'short'
        if (long) {
            options.year = 'numeric'
        }
    }
    return new Intl.DateTimeFormat(undefined, options).format(date)
}

export const formatHijri = (date: Date, p: DatePrefs): string => {
    if (!p.hijri) {
        return ''
    }
    const moved = addDays(date, p.hijriOffset)
    const long = p.length === 'long'
    try {
        if (p.hijriScript === 'arabic') {
            return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {
                day: 'numeric',
                month: 'long',
                ...(long ? { year: 'numeric' } : {}),
            }).format(moved)
        }
        const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {
            day: 'numeric', month: 'numeric', year: 'numeric',
        }).formatToParts(moved)
        const part = (type: string) => parts.find(x => x.type === type)?.value ?? ''
        const month = Number(part('month')) - 1
        const name = (long ? HIJRI_MONTHS : HIJRI_MONTHS_SHORT)[month] ?? ''
        return long ? `${part('day')} ${name} ${part('year')} AH` : `${part('day')} ${name}`
    } catch {
        // a browser without the Islamic calendar: show nothing rather than a wrong date
        return ''
    }
}

export const useDateDisplay = () => {
    const update = (patch: Partial<DatePrefs>) => {
        prefs.value = clean({ ...prefs.value, ...patch })
        try {
            localStorage.setItem(KEY, JSON.stringify(prefs.value))
        } catch {
            // storage blocked: the choice still applies for this visit
        }
    }

    const gregorian = computed(() => formatGregorian(today.value, prefs.value))
    const hijri = computed(() => formatHijri(today.value, prefs.value))
    const visible = computed(() => prefs.value.show && Boolean(gregorian.value || hijri.value))

    return {
        prefs: readonly(prefs),
        update,
        reset: () => update({ ...DEFAULT_DATE_PREFS }),
        today: readonly(today),
        gregorian,
        hijri,
        visible,
    }
}
