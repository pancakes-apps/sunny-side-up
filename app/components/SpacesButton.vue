<script lang="ts" setup>
// Yolk layout: opens the spaces panel. While spaces are pinned beside the timer, the
// header shows the pin button instead (see AppHeader). The badge counts what's left to do.
const spacesStore = useSpacesStore()
const { spacesOpen } = useLayout()

const toDo = computed(() => spacesStore.spaces.reduce((n, s) => n + s.goals.filter(g => !g.checked).length, 0))
</script>

<template>
    <button
        class="surface flex h-11 items-center gap-2 rounded-full pl-3.5 pr-2 text-sm font-medium cursor-pointer"
        :aria-label="`Spaces, ${toDo} to do`"
        @click="spacesOpen = true"
    >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.75" stroke="currentColor" class="size-5" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
        </svg>
        <span class="hidden sm:inline">Spaces</span>
        <span class="flex h-6 min-w-6 items-center justify-center rounded-full bg-tint/10 px-1.5 text-xs tabular-nums">{{ toDo }}</span>
    </button>
</template>
