import { motion } from 'motion/react'
import { LETTER_PARAGRAPHS } from '../data.js'
import { useReducedMotion } from '../hooks.js'
import { EASE } from '../motion.js'
import SectionHeading from './SectionHeading.jsx'

const WORD_GAP = 0.075
const START = 0.5

// Each word appears in turn, like ink reaching the page. The timing lives in the
// variants, so nothing re-renders while the letter writes itself.
const ink = {
  hidden: { opacity: 0, y: 6 },
  show: (order) => ({ opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE, delay: START + order * WORD_GAP } }),
}

let total = 0
const PARAGRAPHS = LETTER_PARAGRAPHS.map((text) =>
  text.split(' ').map((word) => ({ word, order: total++ })),
)

export default function LoveLetter() {
  const reduced = useReducedMotion()

  return (
    <section className="sec center" id="letter" style={{ paddingTop: 0 }}>
      <SectionHeading eyebrow="Constellation three" title="A letter, just for you" />
      <motion.article
        className="letter"
        initial={reduced ? false : 'hidden'}
        whileInView="show"
        viewport={{ once: true, amount: 0.35 }}
        variants={{ hidden: { opacity: 0, y: 30 }, show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE } } }}
      >
        <motion.p className="to" variants={ink} custom={-4}>My love,</motion.p>
        {PARAGRAPHS.map((words, index) => (
          <p aria-label={LETTER_PARAGRAPHS[index]} key={LETTER_PARAGRAPHS[index]}>
            {words.map(({ word, order }) => (
              <span aria-hidden="true" key={order}>
                <motion.span className="word" variants={ink} custom={order}>{word}</motion.span>{' '}
              </span>
            ))}
          </p>
        ))}
        <motion.p className="sign" variants={ink} custom={total + 4}>Yours, always</motion.p>
      </motion.article>
    </section>
  )
}
