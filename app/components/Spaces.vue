<script lang="ts" setup>
const spacesStore = useSpacesStore()

// the space that was just created opens with its name ready to edit
const newSpaceId = ref<string | undefined>()

// stagger the cards only on the first render, not when one is added later
const isFirstRender = ref(true)
onMounted(() => {
    setTimeout(() => { isFirstRender.value = false }, 1200)
})

const handleAddSpace = () => {
    newSpaceId.value = spacesStore.addSpace()
}
</script>

<template>
    <section class="w-full" aria-labelledby="spaces-heading">
        <!-- z-10 keeps the info box above the cards below it -->
        <div class="rise-in [animation-delay:120ms] relative z-10 mb-5 flex items-center justify-between gap-4">
            <div class="flex items-center gap-1.5">
                <h2 id="spaces-heading" class="text-2xl sm:text-3xl font-medium tracking-tight">Spaces</h2>
                <StorageInfo />
            </div>
            <button
                class="glass-button flex items-center gap-1.5 rounded-full px-4 py-2 text-sm cursor-pointer"
                @click="handleAddSpace"
            >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="size-4" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
                New space
            </button>
        </div>

        <!-- cards rise in one after another when the app opens, then animate when
             added or deleted -->
        <TransitionGroup tag="div" name="card" appear class="grid items-start gap-4 grid-cols-[repeat(auto-fill,minmax(min(100%,260px),1fr))]">
            <SpaceCard
                v-for="(space, index) in spacesStore.spaces"
                :key="space.id"
                :space="space"
                :start-renaming="space.id === newSpaceId"
                :style="{ transitionDelay: isFirstRender ? `${160 + index * 70}ms` : undefined }"
            />
        </TransitionGroup>

        <Transition name="fade">
        <div v-if="!spacesStore.spaces.length" class="glass rounded-3xl px-6 py-8 text-center">
            <p class="text-white/85">Group your to-dos by project, like Work or Personal.</p>
            <button class="accent-button mt-4 rounded-full px-5 py-2 text-sm cursor-pointer" @click="handleAddSpace">Create a space</button>
        </div>
        </Transition>
    </section>
</template>
