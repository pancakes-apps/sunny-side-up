<template>
    <!-- phones and tablets: timer on top, spaces below.
         desktop (lg+): spaces on the left, the timer pinned in view on the right -->
    <main class="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 pt-16 sm:px-8 sm:pt-12 lg:flex-row lg:gap-14 lg:px-12 lg:pt-0">
        <div class="order-2 w-full lg:order-1 lg:w-[42%] lg:shrink-0 lg:py-14">
            <Spaces />
        </div>
        <div class="order-1 w-full lg:order-2 lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-1 lg:items-center">
            <Timers />
        </div>
    </main>
    <LayoutFooter />
    <NuxtPwaManifest />
    <NotificationsPanel />
    <SettingsPanel />
    <AppDialog />
    <Onboarding />
</template>
