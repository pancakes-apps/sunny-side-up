const STORAGE_KEY = 'spaces-store'
// where goals lived before spaces existed
const LEGACY_GOALS_KEY = 'goals-store'

const createSpace = (name: string, goals: Goal[] = []): Space => ({
    id: newId(),
    name,
    isOpen: true,
    goals,
})

// where an unfinished goal goes: right after the last unfinished one, or at the
// top when every goal is done. Completed goals the user dragged up stay put.
const afterLastUnchecked = (goals: Goal[]): number => {
    for (let i = goals.length - 1; i >= 0; i--) {
        if (!goals[i]!.checked) {
            return i + 1
        }
    }

    return 0
}

export const useSpacesStore = defineStore('spaces-store', () => {
    const spaces = ref<Space[]>([createSpace('My tasks')])

    const findSpace = (spaceId: string) => spaces.value.find(s => s.id === spaceId)

    // spaces
    const addSpace = (name = 'New space'): string => {
        const space = createSpace(name)
        spaces.value.push(space)

        return space.id
    }

    const renameSpace = (spaceId: string, name: string) => {
        const space = findSpace(spaceId)
        if (space) {
            space.name = name.trim() || space.name
        }
    }

    const removeSpace = (spaceId: string) => {
        spaces.value = spaces.value.filter(s => s.id !== spaceId)
    }

    const toggleSpace = (spaceId: string) => {
        const space = findSpace(spaceId)
        if (space) {
            space.isOpen = !space.isOpen
        }
    }

    // goals
    const addGoal = (spaceId: string, description: string) => {
        const space = findSpace(spaceId)
        const text = description.trim()
        if (!space || !text) {
            return
        }

        const goal: Goal = { id: newId(), description: text, checked: false }

        // new goals go right after the last unfinished one
        space.goals.splice(afterLastUnchecked(space.goals), 0, goal)
    }

    const updateGoal = (spaceId: string, goalId: string, description: string) => {
        const goal = findSpace(spaceId)?.goals.find(g => g.id === goalId)
        if (goal) {
            goal.description = description
        }
    }

    const toggleGoal = (spaceId: string, goalId: string) => {
        const space = findSpace(spaceId)
        const index = space?.goals.findIndex(g => g.id === goalId) ?? -1
        if (!space || index === -1) {
            return
        }

        const [goal] = space.goals.splice(index, 1)
        goal!.checked = !goal!.checked

        if (goal!.checked) {
            // completed goals are pushed to the end by default
            space.goals.push(goal!)
        } else {
            // reopened goals go back right after the last unfinished one
            space.goals.splice(afterLastUnchecked(space.goals), 0, goal!)
        }
    }

    const removeGoal = (spaceId: string, goalId: string) => {
        const space = findSpace(spaceId)
        if (space) {
            space.goals = space.goals.filter(g => g.id !== goalId)
        }
    }

    // after a drag and drop, the list comes back in its new order
    const reorderGoals = (spaceId: string, goals: Goal[]) => {
        const space = findSpace(spaceId)
        if (space) {
            space.goals = [...goals]
        }
    }

    // move goals saved before spaces existed into a space of their own.
    // returns true when there was old data to move
    const migrateLegacyGoals = (): boolean => {
        const raw = localStorage.getItem(LEGACY_GOALS_KEY)
        if (!raw) {
            return false
        }

        try {
            const parsed = JSON.parse(raw)
            const legacy: { description?: string; checked?: boolean }[] = Array.isArray(parsed.goals) ? parsed.goals : []
            const goals: Goal[] = legacy
                .filter(g => typeof g.description === 'string')
                .map(g => ({ id: newId(), description: g.description!, checked: !!g.checked }))
            // keep the "completed last" order
            goals.sort((a, b) => Number(a.checked) - Number(b.checked))

            if (goals.length) {
                const only = spaces.value[0]
                if (spaces.value.length === 1 && only && only.goals.length === 0) {
                    only.goals = goals
                } else {
                    spaces.value.unshift(createSpace('My tasks', goals))
                }
            }
        } catch {
            // unreadable old data: nothing to move
        }

        return true
    }

    if (import.meta.client) {
        // another tab (or PWA window) changed the spaces: take its version, so the
        // two don't overwrite each other's lists
        const syncFromStorage = (raw: string | null) => {
            if (!raw) {
                return
            }

            try {
                const parsed = JSON.parse(raw)
                if (Array.isArray(parsed.spaces)) {
                    spaces.value = parsed.spaces
                }
            } catch {
                // corrupt storage: keep the current in-memory state
            }
        }

        window.addEventListener('storage', (event) => {
            if (event.key === STORAGE_KEY) {
                syncFromStorage(event.newValue)
            }
        })
    }

    return {
        spaces,
        addSpace,
        renameSpace,
        removeSpace,
        toggleSpace,
        addGoal,
        updateGoal,
        toggleGoal,
        removeGoal,
        reorderGoals,
        migrateLegacyGoals,
    }
}, {
    persist: {
        beforeHydrate: () => {
            moveCookieToLocalStorage(STORAGE_KEY)
            moveCookieToLocalStorage(LEGACY_GOALS_KEY)
        },
        afterHydrate: (ctx) => {
            // the plugin only starts saving changes after this hook, so save the
            // migrated goals right away, and only then drop the old key
            if (ctx.store.migrateLegacyGoals()) {
                ctx.store.$persist()
                localStorage.removeItem(LEGACY_GOALS_KEY)
            }
        },
    },
})
