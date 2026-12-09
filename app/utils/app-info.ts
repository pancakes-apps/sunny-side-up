// Facts about the app that the tour, the settings panel and the info note share.

export const SITE_URL = 'https://usepancakes.com'
export const REPO_URL = 'https://github.com/pancakes-apps/sunny-side-up'

export const APP_DESCRIPTION = 'Split your day into two focused sessions, and keep your to-dos in one place.'

// what deletes the data saved in this browser
export const STORAGE_RISKS = [
    'clear your browser data or this site’s data',
    'uninstall the app, on some phones',
    'use Safari without adding the app to your home screen, and don’t open it for 7 days',
]

// each theme has its own set of screenshots in public/onboarding/<theme>/
export const themeShot = (file: string, themeId: string) => `/onboarding/${themeId}/${file}`
