// Facts about the app that the tour, the settings panel and the info note share.

export const SITE_URL = 'https://usepancakes.com'
export const REPO_URL = 'https://github.com/pancakes-apps/sunny-side-up'

export const APP_DESCRIPTION = 'Split your day into two focused sessions, and keep your to-dos in one place.'

// where your data lives, in one sentence
export const STORAGE_SUMMARY = 'Everything is saved only in this browser, on this device. Nothing is sent to a server, and nothing syncs between devices.'

// what the app saves in this browser (keep in step with the stores and app/composables)
export const SAVED_DATA = [
    'your spaces and to-dos',
    'both timers, and when a running session started, so it keeps going after a refresh',
    'your notifications, each for up to 12 hours',
    'your theme, layout and date settings, and whether you’ve taken the tour',
]

// what deletes the data saved in this browser
export const STORAGE_RISKS = [
    'clear your browser data or this site’s data',
    'uninstall the app, on some phones',
    'use Safari without adding the app to your home screen, and don’t open it for 7 days',
]

// each theme has its own set of screenshots in public/onboarding/<theme>/
export const themeShot = (file: string, themeId: string) => `/onboarding/${themeId}/${file}`
