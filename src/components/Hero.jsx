import { motion, useScroll, useTransform } from 'motion/react'
import { imageUrl } from '../data.js'
import { useReducedMotion } from '../hooks.js'
import { EASE, fadeUp, stagger } from '../motion.js'

const portrait = {
  hidden: { opacity: 0, scale: 0.9, y: 30 },
  show: { opacity: 1, scale: 1, y: 0, transition: { duration: 1.3, ease: EASE } },
}

// The name is a connected script face, so it is wiped in like handwriting instead of
// being split into letters. Negative insets leave room for the swashes.
const name = {
  hidden: { opacity: 0, clipPath: 'inset(-30% 100% -50% -10%)' },
  show: { opacity: 1, clipPath: 'inset(-30% -10% -50% -10%)', transition: { duration: 1.6, ease: [0.65, 0, 0.35, 1] } },
}

export default function Hero({ onOpenReel }) {
  const reduced = useReducedMotion()
  const { scrollY } = useScroll()
  const y = useTransform(scrollY, [0, 700], [0, 90])
  const opacity = useTransform(scrollY, [0, 600], [1, 0])

  return (
    <header className="hero">
      <motion.div
        className="hero-in"
        style={reduced ? undefined : { y, opacity }}
        initial={reduced ? false : 'hidden'}
        animate="show"
        variants={stagger(0.28, 0.15)}
      >
        <motion.p className="eyebrow" variants={fadeUp}>Under the same sky</motion.p>
        <motion.button
          className="portrait"
          type="button"
          variants={portrait}
          whileTap={{ scale: 0.97 }}
          onClick={() => onOpenReel(0)}
          aria-label="Play photo reel starting with the cover photo"
        >
          <img
            src={imageUrl('green-dress')}
            width="1000"
            height="1181"
            alt="Harshy in a green dress sitting on a chair"
          />
        </motion.button>
        <motion.h1 variants={name}>Harshy</motion.h1>
        <motion.p className="sub" variants={fadeUp}>my love, this one is only for you.</motion.p>
        <motion.a className="scroll" href="#reasons" variants={fadeUp}><span>Scroll slowly ↓</span></motion.a>
      </motion.div>
    </header>
  )
}
