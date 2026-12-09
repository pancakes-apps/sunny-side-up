import tailwindcss from "@tailwindcss/vite";

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
    ssr: false,
    compatibilityDate: '2025-07-15',
    devtools: { enabled: true },
    css: ['./app/assets/css/main.css'],
    vite: {
        plugins: [
            tailwindcss(),
        ],
    },
    modules: [
        '@pinia/nuxt',
        'pinia-plugin-persistedstate/nuxt',
        '@vite-pwa/nuxt',
    ],
    app: {
        head: {
            title: 'Sunny Side Up',
            meta: [
                { name: 'description', content: 'Split your day into two focused sessions, and keep your to-dos in one place.' },
                { name: 'theme-color', content: '#FDF0DD' },
                // iPhone and iPad: the name under the home-screen icon, and full-screen launch
                { name: 'apple-mobile-web-app-title', content: 'Sunny Side Up' },
                { name: 'apple-mobile-web-app-capable', content: 'yes' },
                { name: 'mobile-web-app-capable', content: 'yes' },
                { name: 'apple-mobile-web-app-status-bar-style', content: 'default' },
            ],
            // apply the saved theme before anything draws, so there's no flash
            // of the default theme (keep in step with app/composables/useTheme.ts)
            script: [
                {
                    tagPosition: 'head',
                    innerHTML: "(function(){var t;try{t=localStorage.getItem('sunny-side-up:theme')}catch(e){}if(t!=='glass'&&t!=='pancakes')t='pancakes';document.documentElement.dataset.theme=t;var m=document.querySelector('meta[name=\"theme-color\"]');if(m)m.setAttribute('content',t==='glass'?'#9C9FDE':'#FDF0DD')})()",
                },
            ],
            link: [
                { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
                { rel: 'icon', type: 'image/png', sizes: '64x64', href: '/pwa-64x64.png' },
                // iOS ignores the manifest icons and uses this one
                { rel: 'apple-touch-icon', href: '/apple-touch-icon-180x180.png' },
                { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Instrument+Sans:ital,wght@0,400..700;1,400..700&display=swap' },
            ],
        },
    },
    // save stores in localStorage: the module's default is session cookies, which
    // are capped at ~4 KB and can be cleared when the browser closes
    piniaPluginPersistedstate: {
        storage: 'localStorage',
    },
    pwa: {
        // a new version replaces the old one on the next visit (there's no "update
        // available" prompt in the UI)
        registerType: 'autoUpdate',
        manifest: {
            id: '/',
            name: 'Sunny Side Up',
            short_name: 'Sunny Side Up',
            description: 'Split your day into two focused sessions, and keep your to-dos in one place.',
            start_url: '/',
            scope: '/',
            display: 'standalone',
            orientation: 'any',
            theme_color: '#FDF0DD',
            background_color: '#FDF0DD',
            categories: ['productivity', 'utilities'],
            icons: [
                { src: '/pwa-64x64.png', sizes: '64x64', type: 'image/png' },
                { src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
                { src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
                // padded on a solid background, so Android can crop it into any shape
                { src: '/maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
            ],
            // shown in the richer install dialog on Chrome and Android
            screenshots: [
                { src: '/onboarding/pancakes/desktop.jpg', sizes: '800x500', type: 'image/jpeg', form_factor: 'wide', label: 'Your spaces of to-dos next to the running timer' },
                { src: '/onboarding/pancakes/phone.jpg', sizes: '750x1624', type: 'image/jpeg', form_factor: 'narrow', label: 'Sunny Side Up on a phone' },
            ],
        },

        workbox: {
            // jpg: the tour's screenshots, so it works offline too
            globPatterns: ['**/*.{js,css,html,png,jpg,svg,ico,woff2}'],
        },

        // lets the SW work while you run `nuxt dev`
        devOptions: {
            enabled: false,
            type: 'module',
        },
    },
})
