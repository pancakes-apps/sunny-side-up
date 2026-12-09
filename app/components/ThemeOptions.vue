<script lang="ts" setup>
// One card per theme, each with a screenshot of the app in that look, so people
// can see it before picking. Used by the tour and the settings panel.
import { themeShot } from '~/utils/app-info'

const { themes, theme, setTheme } = useTheme()
</script>

<template>
    <div class="grid gap-3 grid-cols-[repeat(auto-fit,minmax(min(100%,8.5rem),1fr))]" role="radiogroup" aria-label="Theme">
        <button
            v-for="option in themes"
            :key="option.id"
            role="radio"
            :aria-checked="theme === option.id"
            class="relative flex flex-col justify-start rounded-card border-2 p-2 text-left cursor-pointer transition-[border-color,transform] duration-200 active:scale-[0.98]"
            :class="theme === option.id ? 'border-accent' : 'border-line hover:border-ink/30'"
            @click="setTheme(option.id)"
        >
            <img
                :src="themeShot('desktop.jpg', option.id)"
                :alt="`Sunny Side Up in the ${option.name} theme`"
                width="800" height="500"
                loading="lazy"
                class="w-full rounded-[calc(var(--theme-radius-card)-0.25rem)]"
            >
            <span class="mt-3 flex items-center justify-between gap-2 px-1">
                <span class="font-semibold">{{ option.name }}</span>
                <span
                    class="flex size-5 items-center justify-center rounded-full transition-transform duration-300 ease-spring"
                    :class="theme === option.id ? 'accent-fill scale-100' : 'scale-0'"
                    aria-hidden="true"
                >
                    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.5" class="size-3"><path d="m3.5 8.5 3 3 6-7" stroke-linecap="round" stroke-linejoin="round" /></svg>
                </span>
            </span>
            <span class="mt-0.5 block px-1 pb-1 text-sm text-ink/75">{{ option.description }}</span>
        </button>
    </div>
</template>
