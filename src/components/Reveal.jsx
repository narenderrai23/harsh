import { motion } from 'motion/react'
import { EASE, VIEWPORT } from '../motion.js'

export default function Reveal({ as = 'div', className = '', delay = 0, children, ...props }) {
  const Component = motion[as]
  return (
    <Component
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={VIEWPORT}
      variants={{
        hidden: { opacity: 0, y: 28, scale: 0.97 },
        show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.9, ease: EASE, delay: delay / 1000 } },
      }}
      {...props}
    >
      {children}
    </Component>
  )
}
