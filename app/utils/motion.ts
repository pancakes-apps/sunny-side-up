// Height animations for <Transition> JS hooks: CSS can't transition to height: auto,
// so measure the content and animate to that, then hand control back to the layout.

const prefersReducedMotion = () =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

const animateHeight = (el: Element, from: string, to: string, opacityTo: string, done: () => void) => {
    const node = el as HTMLElement

    if (prefersReducedMotion()) {
        done()
        return
    }

    node.style.overflow = 'hidden'
    node.style.height = from
    node.style.opacity = opacityTo === '1' ? '0' : '1'

    let finished = false
    const finish = () => {
        if (finished) {
            return
        }
        finished = true
        node.style.height = ''
        node.style.overflow = ''
        node.style.opacity = ''
        node.style.transition = ''
        done()
    }

    // reading a layout value commits the starting height, so the change below
    // animates instead of jumping (no need to wait for a frame)
    void node.offsetHeight
    node.style.transition = 'height 380ms cubic-bezier(0.22, 1, 0.36, 1), opacity 280ms ease'
    node.style.height = to
    node.style.opacity = opacityTo

    node.addEventListener('transitionend', (event) => {
        if (event.target === node && event.propertyName === 'height') {
            finish()
        }
    })
    // in case transitionend never fires (tab hidden, interrupted)
    setTimeout(finish, 600)
}

export const expandEnter = (el: Element, done: () => void) => {
    animateHeight(el, '0px', `${(el as HTMLElement).scrollHeight}px`, '1', done)
}

export const collapseLeave = (el: Element, done: () => void) => {
    animateHeight(el, `${(el as HTMLElement).scrollHeight}px`, '0px', '0', done)
}
