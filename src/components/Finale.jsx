import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { useCommand } from '../commands.js'
import { useReducedMotion } from '../hooks.js'
import { EASE, SPRING } from '../motion.js'
import SectionHeading from './SectionHeading.jsx'

const replyWord = {
  hidden: { opacity: 0, y: 14 },
  show: (order) => ({ opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE, delay: 0.15 + order * 0.12 } }),
}

export default function Finale() {
  const canvasRef = useRef(null)
  const buttonRef = useRef(null)
  const particlesRef = useRef([])
  const frameRef = useRef(0)
  const reduced = useReducedMotion()
  const [reply, setReply] = useState('')
  const [burst, setBurst] = useState(0)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas.getContext('2d')

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(window.innerWidth * ratio)
      canvas.height = Math.round(window.innerHeight * ratio)
      canvas.style.width = `${window.innerWidth}px`
      canvas.style.height = `${window.innerHeight}px`
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
    }

    resize()
    window.addEventListener('resize', resize)
    return () => {
      cancelAnimationFrame(frameRef.current)
      window.removeEventListener('resize', resize)
    }
  }, [])

  const animate = () => {
    const canvas = canvasRef.current
    const context = canvas.getContext('2d')
    context.clearRect(0, 0, window.innerWidth, window.innerHeight)

    particlesRef.current = particlesRef.current.filter((particle) => particle.life > 0)
    particlesRef.current.forEach((particle) => {
      particle.x += particle.vx
      particle.y += particle.vy
      particle.vy += 0.18
      particle.vx *= 0.99
      particle.life -= 0.012
      context.globalAlpha = Math.max(particle.life, 0)
      context.fillStyle = particle.color
      context.font = `${particle.size}px serif`
      context.fillText('♥', particle.x, particle.y)
    })
    context.globalAlpha = 1

    if (particlesRef.current.length) {
      frameRef.current = requestAnimationFrame(animate)
    } else {
      context.clearRect(0, 0, window.innerWidth, window.innerHeight)
    }
  }

  const answerYes = () => {
    setReply('Forever, then. I love you, Harshy.')
    setBurst((count) => count + 1)
    if (reduced) return

    const bounds = buttonRef.current.getBoundingClientRect()
    const originX = bounds.left + bounds.width / 2
    const originY = bounds.top + bounds.height / 2
    particlesRef.current.push(
      ...Array.from({ length: 70 }, () => {
        const angle = Math.random() * Math.PI * 2
        const velocity = Math.random() * 7 + 2
        return {
          x: originX,
          y: originY,
          vx: Math.cos(angle) * velocity,
          vy: Math.sin(angle) * velocity - 3,
          size: Math.random() * 14 + 8,
          life: 1,
          color: Math.random() < 0.5 ? '#FF7FA8' : '#F2D49B',
        }
      }),
    )
    cancelAnimationFrame(frameRef.current)
    frameRef.current = requestAnimationFrame(animate)
  }

  // Keyboard: Y / H scrolls here and answers.
  useCommand('finale:yes', () => {
    buttonRef.current?.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' })
    buttonRef.current?.focus({ preventScroll: true })
    window.setTimeout(answerYes, reduced ? 0 : 700)
  })

  return (
    <>
      <section className="sec finale" id="finale" style={{ paddingTop: 0 }}>
        <SectionHeading eyebrow="One last thing" title="Will you stay with me?" />
        <motion.button
          ref={buttonRef}
          className="heart-btn"
          type="button"
          onClick={answerYes}
          aria-label="Yes"
          initial={{ opacity: 0, scale: 0.6 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.6 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.88 }}
          transition={SPRING}
        >
          {reply && !reduced && <span className="heart-ring" key={burst} aria-hidden="true" />}
          <svg className="heart-icon" width="54" height="54" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="currentColor" d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.8 4.5c2.1 0 3.6 1.1 5.2 3 1.6-1.9 3.1-3 5.2-3 3.8 0 5.9 3.9 4.4 7.3C19.5 16.4 12 21 12 21z" />
          </svg>
        </motion.button>
        <p className="reply" aria-live="polite" aria-label={reply || undefined}>
          {reply && reply.split(' ').map((text, index) => (
            <span aria-hidden="true" key={index}>
              <motion.span className="word" variants={replyWord} custom={index} initial="hidden" animate="show">{text}</motion.span>{' '}
            </span>
          ))}
        </p>
      </section>
      <canvas id="fx" ref={canvasRef} aria-hidden="true" />
    </>
  )
}
