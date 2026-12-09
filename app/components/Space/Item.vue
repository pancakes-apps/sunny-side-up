<script setup lang="ts">
const { goal, spaceId } = defineProps<{ goal: Goal; spaceId: string }>()
const spacesStore = useSpacesStore()
</script>

<template>
    <div class="group flex items-center gap-3 rounded-xl px-2 py-1.5 hover:bg-white/10 focus-within:bg-white/10 transition-colors">
        <span
            class="drag-handle -mr-1 flex h-7 w-5 shrink-0 items-center justify-center cursor-grab active:cursor-grabbing touch-none text-white/45 hover:text-white lg:opacity-0 lg:group-hover:opacity-100"
            title="Drag to reorder"
            aria-hidden="true"
        >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="size-4">
                <circle cx="7" cy="5" r="1.3" /><circle cx="13" cy="5" r="1.3" />
                <circle cx="7" cy="10" r="1.3" /><circle cx="13" cy="10" r="1.3" />
                <circle cx="7" cy="15" r="1.3" /><circle cx="13" cy="15" r="1.3" />
            </svg>
        </span>
        <input
            type="checkbox"
            class="glass-check"
            :checked="goal.checked"
            :aria-label="goal.checked ? `Mark ${goal.description} as not done` : `Mark ${goal.description} as done`"
            @change="spacesStore.toggleGoal(spaceId, goal.id)"
        >
        <input
            v-if="!goal.checked"
            type="text"
            :value="goal.description"
            aria-label="Item"
            placeholder="What are we doing?"
            class="flex-1 min-w-0 bg-transparent outline-none"
            @input="spacesStore.updateGoal(spaceId, goal.id, ($event.target as HTMLInputElement).value)"
        >
        <p v-else class="flex-1 min-w-0 truncate text-white/60 line-through decoration-white/50">{{ goal.description }}</p>
        <button
            class="-my-1 rounded-full p-1.5 cursor-pointer text-white/70 hover:text-white hover:bg-white/15 lg:opacity-0 lg:group-hover:opacity-100 focus-visible:opacity-100 transition-opacity"
            :aria-label="`Delete ${goal.description}`"
            title="Delete"
            @click="spacesStore.removeGoal(spaceId, goal.id)"
        >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-4" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
        </button>
    </div>
</template>
