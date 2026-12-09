<script lang="ts" setup>
// One card per layout, each with a small drawing of it in the current theme's colours.
const { layouts, layout, setLayout } = useLayout()
</script>

<template>
    <div class="grid gap-3 grid-cols-[repeat(auto-fit,minmax(min(100%,6.75rem),1fr))]" role="radiogroup" aria-label="Layout">
        <button
            v-for="option in layouts"
            :key="option.id"
            role="radio"
            :aria-checked="layout === option.id"
            class="relative flex flex-col justify-start rounded-card border-2 p-2 text-left cursor-pointer transition-[border-color,transform] duration-200 active:scale-[0.98]"
            :class="layout === option.id ? 'border-accent' : 'border-line hover:border-ink/30'"
            @click="setLayout(option.id)"
        >
            <svg viewBox="0 0 160 100" class="w-full rounded-[calc(var(--theme-radius-card)-0.25rem)] bg-tint/5" aria-hidden="true">
                <!-- header -->
                <rect x="10" y="8" width="26" height="4" rx="2" class="text-ink" fill="currentColor" opacity="0.35" />
                <circle cx="146" cy="10" r="3" class="text-ink" fill="currentColor" opacity="0.35" />
                <circle cx="137" cy="10" r="3" class="text-ink" fill="currentColor" opacity="0.35" />

                <template v-if="option.id === 'yolk'">
                    <path d="M80 86 A30 30 0 0 1 80 26" fill="none" stroke-width="6" class="text-accent" stroke="currentColor" />
                    <path d="M80 26 A30 30 0 0 1 80 86" fill="none" stroke-width="6" class="text-accent-2" stroke="currentColor" opacity="0.45" />
                    <rect x="66" y="53" width="28" height="7" rx="3.5" class="text-ink" fill="currentColor" opacity="0.6" />
                    <rect x="112" y="8" width="16" height="4" rx="2" class="text-ink" fill="currentColor" opacity="0.35" />
                </template>

                <template v-else-if="option.id === 'strip'">
                    <rect x="10" y="22" width="68" height="5" rx="2.5" class="text-accent" fill="currentColor" />
                    <rect x="82" y="22" width="68" height="5" rx="2.5" class="text-accent-2" fill="currentColor" opacity="0.45" />
                    <rect x="10" y="35" width="66" height="12" rx="4" class="text-ink" fill="currentColor" opacity="0.6" />
                    <rect x="124" y="37" width="26" height="8" rx="4" class="text-accent" fill="currentColor" />
                    <rect x="10" y="58" width="44" height="32" rx="4" class="text-ink" fill="currentColor" opacity="0.12" />
                    <rect x="58" y="58" width="44" height="32" rx="4" class="text-ink" fill="currentColor" opacity="0.12" />
                    <rect x="106" y="58" width="44" height="32" rx="4" class="text-ink" fill="currentColor" opacity="0.12" />
                </template>

                <template v-else>
                    <rect x="10" y="20" width="68" height="72" rx="6" class="text-accent" fill="currentColor" opacity="0.25" />
                    <rect x="22" y="50" width="44" height="10" rx="4" class="text-ink" fill="currentColor" opacity="0.6" />
                    <rect x="32" y="66" width="24" height="7" rx="3.5" class="text-accent" fill="currentColor" />
                    <rect x="84" y="22" width="66" height="14" rx="4" class="text-ink" fill="currentColor" opacity="0.12" />
                    <rect x="84" y="40" width="66" height="14" rx="4" class="text-ink" fill="currentColor" opacity="0.12" />
                    <rect x="84" y="58" width="66" height="14" rx="4" class="text-ink" fill="currentColor" opacity="0.12" />
                </template>
            </svg>
            <span class="mt-2.5 flex items-center justify-between gap-2 px-1">
                <span class="font-semibold">{{ option.name }}</span>
                <span
                    class="flex size-5 items-center justify-center rounded-full transition-transform duration-300 ease-spring"
                    :class="layout === option.id ? 'accent-fill scale-100' : 'scale-0'"
                    aria-hidden="true"
                >
                    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.5" class="size-3"><path d="m3.5 8.5 3 3 6-7" stroke-linecap="round" stroke-linejoin="round" /></svg>
                </span>
            </span>
            <span class="mt-0.5 block px-1 pb-1 text-sm text-ink/75 leading-snug">{{ option.description }}</span>
        </button>
    </div>
</template>
