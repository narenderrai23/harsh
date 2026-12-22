import { motion } from 'motion/react'
import { EASE, VIEWPORT, fadeUp, stagger } from '../motion.js'

const word = {
  hidden: { opacity: 0, y: '0.5em' },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
}

// Eyebrow fades up, then the title arrives one word at a time.
export default function SectionHeading({ eyebrow, title }) {
  return (
    <motion.div initial="hidden" whileInView="show" viewport={{ ...VIEWPORT, amount: 0.6 }} variants={stagger(0.09)}>
      <motion.p className="eyebrow" variants={fadeUp}>{eyebrow}</motion.p>
      <h2 aria-label={title}>
        {title.split(' ').map((text, index) => (
          <span aria-hidden="true" key={`${text}-${index}`}>
            <motion.span className="word" variants={word}>{text}</motion.span>{' '}
          </span>
        ))}
      </h2>
    </motion.div>
  )
}
