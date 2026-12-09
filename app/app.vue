<script lang="ts" setup>
const { layout, spacesPinned } = useLayout()
</script>

<template>
    <!-- a full-height column: header on top, footer at the bottom, content between.
         The same timer and spaces in every layout; only the arrangement changes -->
    <div class="flex min-h-dvh flex-col">
        <AppHeader />

        <!-- the yolk: the timer alone in the middle of the page. Spaces open in a panel,
             or sit beside the timer when pinned (wide screens) -->
        <main v-if="layout === 'yolk'" class="mx-auto flex w-full max-w-7xl flex-1 gap-12 px-4 py-6 sm:px-8 lg:px-12">
            <div class="flex flex-1 items-center justify-center">
                <Timers variant="ring" class="vt-yolk-timer" />
            </div>
            <!-- the padding (cancelled by the negative margin) gives the cards' shadows room
                 inside the scroll area, so they aren't cut off at its edges -->
            <aside
                v-if="spacesPinned"
                class="vt-pinned-spaces hidden w-[26rem] shrink-0 self-start xl:sticky xl:top-6 xl:-mx-4 xl:block xl:max-h-[calc(100dvh-3rem)] xl:w-[28rem] xl:overflow-y-auto xl:px-4 xl:pb-8 xl:pt-4"
            >
                <Spaces />
            </aside>
        </main>

        <!-- the day strip: today's date, the whole day in one bar and the digits on one
             frosted panel (so the text reads on any part of the background), and spaces
             as a board of columns below -->
        <main v-else-if="layout === 'strip'" class="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-8 lg:px-12 lg:py-10">
            <div class="surface rounded-card px-4 py-6 min-[400px]:px-5 sm:px-8 sm:py-8 lg:px-10">
                <Timers variant="strip" />
            </div>
            <div class="mt-12 lg:mt-16">
                <Spaces />
            </div>
        </main>

        <!-- the split: a warm timer pane that stays in view, and a spaces pane -->
        <main v-else class="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-start gap-8 px-4 py-6 sm:px-8 lg:grid-cols-2 lg:gap-12 lg:px-12 lg:py-8">
            <div class="split-pane flex min-w-0 items-center justify-center rounded-card px-4 py-10 sm:px-6 lg:sticky lg:top-6 lg:min-h-[calc(100dvh-11rem)]">
                <Timers class="min-w-0" />
            </div>
            <div class="lg:pt-4">
                <Spaces />
            </div>
        </main>

        <LayoutFooter />
    </div>
    <SpacesPanel v-if="layout === 'yolk'" />
    <NuxtPwaManifest />
    <AppDialog />
    <Onboarding />
</template>
