<script lang="ts" setup>
const { layout, spacesBeside, setSpacesPinned } = useLayout()
</script>

<template>
    <!-- same width and side margins as the content below, so the icons line up
         with the timer column instead of floating in the window's corner -->
    <header class="relative z-30 mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 pt-4 sm:px-8 sm:pt-6 lg:px-12">
        <div class="flex items-center gap-2.5">
            <img src="/pwa-64x64.png" alt="" width="36" height="36" class="size-9 shrink-0">
            <!-- on narrow phones there's only room for the logo beside the buttons -->
            <span class="sr-only min-[420px]:not-sr-only whitespace-nowrap text-lg font-semibold tracking-tight">Sunny Side Up</span>
        </div>
        <div class="flex items-center gap-2">
            <!-- while spaces are pinned beside the timer, a pin takes the Spaces button's
                 place; the view transition (useLayout) morphs one into the other -->
            <div v-if="layout === 'yolk'" class="vt-spaces-toggle flex">
                <button
                    v-if="spacesBeside"
                    class="surface switch-thumb flex size-11 items-center justify-center rounded-full cursor-pointer transition-transform active:scale-95"
                    aria-label="Unpin spaces"
                    title="Unpin spaces"
                    @click="setSpacesPinned(false)"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" class="size-5 rotate-45" aria-hidden="true">
                        <path d="M9 3h6l-1 6 3 3v2H7v-2l3-3-1-6Z" />
                        <path d="M12 14v7" fill="none" stroke-linecap="round" />
                    </svg>
                </button>
                <SpacesButton v-else />
            </div>
            <NotificationsPanel />
            <SettingsPanel />
        </div>
    </header>
</template>
