import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { music, send, useCommand } from '../commands.js'
import { SONGS } from '../data.js'
import { useReducedMotion } from '../hooks.js'
import { EASE, SPRING } from '../motion.js'

const SECTIONS = [
  { selector: '.hero', label: 'Under the same sky' },
  { selector: '#reasons', label: "Why you're my favourite" },
  { selector: '#stars-gallery', label: 'The frames I keep' },
  { selector: '#letter', label: 'A letter, just for you' },
  { selector: '#finale', label: 'Will you stay with me?' },
]

const SHORTCUTS = [
  ['Music', [
    ['Space', 'Play or pause'],
    ['N', 'Next song'],
    ['P', 'Previous song'],
    [', .', 'Back / forward 10 seconds'],
    ['M', 'Mute'],
    ['L', 'Show or hide the playlist'],
  ]],
  ['Moving around', [
    ['→ ←', 'Next / previous section'],
    ['1 – 5', 'Jump to a section'],
    ['G', 'Go to the photos'],
    ['Tab', 'Move between buttons'],
  ]],
  ['Photos and the heart', [
    ['R', 'Open the photo reel'],
    ['↑ ↓', 'Previous / next photo (in the reel)'],
    ['Space', 'Pause the reel (in the reel)'],
    ['Y', 'Say yes'],
  ]],
  ['Anywhere', [
    ['?', 'Show or hide this list'],
    ['Esc', 'Close whatever is open'],
  ]],
]

const songTitle = (offset) => SONGS[(music.index + offset + SONGS.length) % SONGS.length]?.title || ''

export default function KeyboardControl() {
  const dialogRef = useRef(null)
  const timerRef = useRef(0)
  const reduced = useReducedMotion()
  const [toast, setToast] = useState(null)
  const [helpOpen, setHelpOpen] = useState(false)

  const say = useCallback((icon, text) => {
    window.clearTimeout(timerRef.current)
    setToast({ icon, text, id: Date.now() })
    timerRef.current = window.setTimeout(() => setToast(null), 1800)
  }, [])

  const toggleHelp = useCallback(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (dialog.open) dialog.close()
    else {
      dialog.showModal()
      setHelpOpen(true)
    }
  }, [])
  useCommand('help:toggle', toggleHelp)

  useEffect(() => {
    const currentSection = () => {
      let found = 0
      SECTIONS.forEach((section, index) => {
        const node = document.querySelector(section.selector)
        if (node && node.getBoundingClientRect().top <= window.innerHeight * 0.4) found = index
      })
      return found
    }

    const goTo = (index) => {
      const section = SECTIONS[Math.max(0, Math.min(SECTIONS.length - 1, index))]
      const node = document.querySelector(section.selector)
      if (!node) return
      node.scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' })
      node.setAttribute('tabindex', '-1')
      node.focus({ preventScroll: true })
      say('✦', section.label)
    }

    const onKeyDown = (event) => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return
      const target = event.target
      const tag = target.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable) return

      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key
      const modal = document.querySelector('dialog[open]')
      const reelOpen = !!modal && modal.classList.contains('reel')

      if (key === '?') {
        event.preventDefault()
        toggleHelp()
        return
      }
      if (modal && !reelOpen) return // the help panel is open: Esc is handled natively

      // Music keys work everywhere, including inside the photo reel.
      if (key === 'n') { say('⏭', songTitle(1)); send('music:next'); return }
      if (key === 'p' || key === 'b') { say('⏮', 'Previous song'); send('music:previous'); return }
      if (key === 'm') { say(music.muted ? '🔊' : '🔇', music.muted ? 'Sound on' : 'Muted'); send('music:mute'); return }
      if (key === 'k') { say(music.playing ? '⏸' : '▶', music.playing ? 'Paused' : songTitle(0)); send('music:toggle'); return }
      if (key === '.') { say('»', 'Forward 10 seconds'); send('music:seek', 10); return }
      if (key === ',') { say('«', 'Back 10 seconds'); send('music:seek', -10); return }
      if (reelOpen) return // arrows, Space and Esc belong to the reel

      if (key === ' ') {
        if (tag === 'BUTTON' || tag === 'A' || tag === 'SUMMARY') return // Space presses the focused control
        event.preventDefault()
        say(music.playing ? '⏸' : '▶', music.playing ? 'Paused' : songTitle(0))
        send('music:toggle')
      } else if (key === 'l') {
        say('♪', music.expanded ? 'Playlist hidden' : 'Playlist')
        send('music:panel')
      } else if (key === 'ArrowRight') {
        event.preventDefault()
        goTo(currentSection() + 1)
      } else if (key === 'ArrowLeft') {
        event.preventDefault()
        goTo(currentSection() - 1)
      } else if (key >= '1' && key <= '5') {
        goTo(Number(key) - 1)
      } else if (key === 'g') {
        goTo(2)
        window.setTimeout(() => document.querySelector('.gallery button')?.focus({ preventScroll: true }), reduced ? 0 : 600)
      } else if (key === 'r') {
        send('reel:open', 0)
      } else if (key === 'y' || key === 'h') {
        send('finale:yes')
      } else if (key === 'Escape' && music.expanded) {
        send('music:panel', false)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.clearTimeout(timerRef.current)
    }
  }, [reduced, say, toggleHelp])

  return (
    <>
      <div className="kb-toast-wrap" role="status" aria-live="polite">
        <AnimatePresence>
          {toast && (
            <motion.div
              className="kb-toast"
              key={toast.id}
              initial={{ opacity: 0, y: 16, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.96 }}
              transition={SPRING}
            >
              <span aria-hidden="true">{toast.icon}</span>{toast.text}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <dialog className="keys" ref={dialogRef} aria-label="Keyboard shortcuts" onClose={() => setHelpOpen(false)} onClick={(event) => { if (event.target === dialogRef.current) dialogRef.current.close() }}>
        <motion.div
          className="keys-card"
          initial={false}
          animate={helpOpen ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 24, scale: 0.96 }}
          transition={{ duration: 0.4, ease: EASE }}
        >
          <p className="eyebrow">Keyboard</p>
          <h2>Everything, from the keys</h2>
          <div className="keys-grid">
            {SHORTCUTS.map(([group, rows]) => (
              <section key={group}>
                <h3>{group}</h3>
                <dl>
                  {rows.map(([keys, action]) => (
                    <div key={keys + action}><dt><kbd>{keys}</kbd></dt><dd>{action}</dd></div>
                  ))}
                </dl>
              </section>
            ))}
          </div>
          <button className="keys-close" type="button" onClick={() => dialogRef.current?.close()}>Close</button>
        </motion.div>
      </dialog>
    </>
  )
}
