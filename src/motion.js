// Shared motion tokens, so every animation on the page speaks the same language.
export const EASE = [0.22, 1, 0.36, 1]
export const SPRING = { type: 'spring', stiffness: 260, damping: 24 }
export const VIEWPORT = { once: true, amount: 0.2 }

export const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE } },
}

export const stagger = (gap = 0.08, delay = 0) => ({
  hidden: {},
  show: { transition: { staggerChildren: gap, delayChildren: delay } },
})
