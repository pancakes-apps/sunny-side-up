<script lang="ts" setup>
import { VueDraggable } from 'vue-draggable-plus'
import { collapseLeave, expandEnter } from '~/utils/motion'

const { space, startRenaming = false } = defineProps<{ space: Space; startRenaming?: boolean }>()
const spacesStore = useSpacesStore()

const doneCount = computed(() => space.goals.filter(g => g.checked).length)

// renaming
const isRenaming = ref(false)
const nameDraft = ref('')
const nameInput = ref<HTMLInputElement | null>(null)

const beginRename = async () => {
    nameDraft.value = space.name
    isRenaming.value = true
    await nextTick()
    nameInput.value?.select()
}

const saveRename = () => {
    if (!isRenaming.value) {
        return
    }
    spacesStore.renameSpace(space.id, nameDraft.value)
    isRenaming.value = false
}

const cancelRename = () => {
    isRenaming.value = false
}

onMounted(() => {
    if (startRenaming) {
        beginRename()
    }
})

const dialog = useDialog()

const handleRemove = async () => {
    const count = space.goals.length
    const confirmed = await dialog.confirm({
        title: `Delete ${space.name}?`,
        message: count
            ? `Its ${count} item${count === 1 ? '' : 's'} will be deleted too. This can't be undone.`
            : 'This can\'t be undone.',
        confirmLabel: 'Delete space',
        tone: 'danger',
    })

    if (confirmed) {
        spacesStore.removeSpace(space.id)
    }
}

// new item
const newGoal = ref('')
const handleAddGoal = () => {
    spacesStore.addGoal(space.id, newGoal.value)
    newGoal.value = ''
}
</script>

<template>
    <article class="glass rounded-3xl">
        <!-- header -->
        <div class="group flex items-center gap-1 py-2 pl-3 pr-2">
            <input
                v-if="isRenaming"
                ref="nameInput"
                v-model="nameDraft"
                aria-label="Space name"
                class="flex-1 min-w-0 rounded-lg bg-white/15 px-2 py-1.5 font-semibold outline-none focus:bg-white/25"
                @keydown.enter="saveRename"
                @keydown.esc="cancelRename"
                @blur="saveRename"
            >
            <button
                v-else
                class="flex-1 min-w-0 flex items-center gap-2 rounded-lg px-1 py-1.5 text-left cursor-pointer"
                :aria-expanded="space.isOpen"
                @click="spacesStore.toggleSpace(space.id)"
            >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" aria-hidden="true"
                    :class="['size-4 shrink-0 text-white/75 transition-transform duration-500 ease-spring', space.isOpen ? 'rotate-90' : '']">
                    <path stroke-linecap="round" stroke-linejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
                </svg>
                <span class="font-semibold truncate">{{ space.name }}</span>
                <span
                    class="ml-auto shrink-0 rounded-full px-2 py-0.5 text-xs tabular-nums transition-all duration-500"
                    :class="space.goals.length && doneCount === space.goals.length ? 'accent-fill font-semibold' : 'bg-white/15 text-white/85'"
                    :aria-label="`${doneCount} of ${space.goals.length} done`"
                >{{ doneCount }}/{{ space.goals.length }}</span>
            </button>

            <div v-if="!isRenaming" class="flex items-center opacity-80 lg:opacity-0 lg:group-hover:opacity-100 lg:focus-within:opacity-100 transition-opacity">
                <button class="rounded-full p-2 cursor-pointer hover:bg-white/15" :aria-label="`Rename ${space.name}`" title="Rename" @click="beginRename">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-4" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 19.82a4.5 4.5 0 0 1-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Z" />
                    </svg>
                </button>
                <button class="rounded-full p-2 cursor-pointer hover:bg-white/15" :aria-label="`Delete ${space.name}`" title="Delete" @click="handleRemove">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-4" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                    </svg>
                </button>
            </div>
        </div>

        <!-- items -->
        <Transition :css="false" @enter="expandEnter" @leave="collapseLeave">
            <div v-if="space.isOpen">
            <div class="border-t border-white/15 px-2 pb-3 pt-2">
                <!-- TransitionGroup animates ticking, adding and deleting; Sortable
                     drives the drag itself on the same list (the `target`) -->
                <VueDraggable
                    :model-value="space.goals"
                    :animation="200"
                    target=".item-list"
                    handle=".drag-handle"
                    ghost-class="drag-ghost"
                    @update:model-value="(goals: Goal[]) => spacesStore.reorderGoals(space.id, goals)"
                >
                    <TransitionGroup tag="div" name="item" class="item-list relative">
                        <SpaceItem v-for="goal in space.goals" :key="goal.id" :goal="goal" :space-id="space.id" />
                    </TransitionGroup>
                </VueDraggable>

                <label class="mt-1 flex items-center gap-3 rounded-xl px-2 py-2 focus-within:bg-white/10 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="ml-6 size-[1.125rem] shrink-0 text-white/60" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                    </svg>
                    <input
                        v-model="newGoal"
                        type="text"
                        :aria-label="`Add an item to ${space.name}`"
                        placeholder="Add an item"
                        class="flex-1 min-w-0 bg-transparent outline-none placeholder:text-white/55"
                        @keydown.enter="handleAddGoal"
                    >
                </label>
            </div>
            </div>
        </Transition>
    </article>
</template>

<style scoped>
:deep(.drag-ghost) {
    opacity: 0.35;
    background: rgb(255 255 255 / 0.12);
}
</style>
