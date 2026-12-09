<script lang="ts" setup>
const { open: openTour } = useOnboarding()
</script>

<template>
    <footer class="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 px-4 pb-10 pt-12 text-center text-sm text-white/70 lg:pt-4">
        <span>Made with ❤️ by <a href="https://usepancakes.com" target="_blank" rel="noopener" class="underline underline-offset-4 hover:text-white">Pancakes</a></span>
        <span aria-hidden="true">|</span>
        <span>© 2026</span>
        <span aria-hidden="true">|</span>
        <button class="underline underline-offset-4 hover:text-white cursor-pointer" @click="openTour">Take the tour</button>
    </footer>
</template>
