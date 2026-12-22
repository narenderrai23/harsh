import { useCallback, useEffect, useRef, useState } from 'react'
import { send } from '../commands.js'
import { audioUrl, imageUrl, REEL_DURATION, SONGS } from '../data.js'
import { AnimatePresence, motion } from 'motion/react'
import { useReducedMotion } from '../hooks.js'
import { EASE } from '../motion.js'

// Photos slide in the direction of travel: next comes up from below, previous from above.
const slide = {
  enter: (direction) => ({ y: direction * 70, opacity: 0, scale: 0.97 }),
  center: { y: 0, opacity: 1, scale: 1, transition: { duration: 0.5, ease: EASE } },
  exit: (direction) => ({ y: direction * -70, opacity: 0, scale: 0.97, transition: { duration: 0.35, ease: EASE } }),
}

const PLAY_PATH = 'M8 5v14l11-7z'
const PAUSE_PATH = 'M6 5h4v14H6zM14 5h4v14h-4z'

export default function PhotoReel({ shots, activeIndex, onClose, songTitle }) {
  const dialogRef = useRef(null)
  const audioRef = useRef(null)
  const progressRefs = useRef([])
  const elapsedRef = useRef(0)
  const stampRef = useRef(0)
  const frameRef = useRef(0)
  const swipeRef = useRef({ x: 0, y: 0 })
  const suppressClickRef = useRef(false)
  const lastWheelRef = useRef(0)
  const reduced = useReducedMotion()
  const [current, setCurrent] = useState(0)
  const [paused, setPaused] = useState(false)
  const [direction, setDirection] = useState(1)
  const currentRef = useRef(0)
  currentRef.current = current

  const fillProgress = useCallback((percentage) => {
    progressRefs.current.forEach((segment, index) => {
      if (!segment) return
      const fill = index < current ? '100%' : index === current ? `${percentage}%` : '0%'
      segment.style.setProperty('--fill', fill)
    })
  }, [current])

  const show = useCallback((index) => {
    elapsedRef.current = 0
    setDirection(index >= currentRef.current ? 1 : -1)
    setCurrent((index + shots.length) % shots.length)
  }, [shots.length])

  useEffect(() => {
    const dialog = dialogRef.current
    if (activeIndex == null) {
      if (dialog.open) dialog.close()
      return
    }

    setCurrent(activeIndex)
    elapsedRef.current = 0
    setPaused(reduced)
    if (!dialog.open) {
      dialog.showModal()
      dialog.focus()
    }
    document.documentElement.classList.add('reel-open')
  }, [activeIndex, reduced])

  useEffect(() => {
    elapsedRef.current = 0
    fillProgress(0)
  }, [current, fillProgress])

  useEffect(() => {
    cancelAnimationFrame(frameRef.current)
    if (activeIndex == null || paused) return undefined

    stampRef.current = performance.now()
    const advance = (now) => {
      elapsedRef.current += Math.min(now - stampRef.current, 100)
      stampRef.current = now
      if (elapsedRef.current >= REEL_DURATION) {
        show(current + 1)
        return
      }
      fillProgress((elapsedRef.current / REEL_DURATION) * 100)
      frameRef.current = requestAnimationFrame(advance)
    }
    frameRef.current = requestAnimationFrame(advance)
    return () => cancelAnimationFrame(frameRef.current)
  }, [activeIndex, current, fillProgress, paused, show])

  // Every story plays its own song. The short wait means flicking quickly through
  // stories does not start a song for each one.
  const storySong = shots[current]?.song
  const storyAudio = shots[current]?.audio
  useEffect(() => {
    if (activeIndex == null) return undefined
    if (storyAudio) {
      // This story has its own sound file: quiet the playlist and play it on a loop.
      const audio = audioRef.current
      send('music:pause')
      audio.src = audioUrl(storyAudio)
      audio.currentTime = 0
      audio.play().catch(() => {})
      return () => audio.pause()
    }
    if (!storySong) return undefined
    const timer = window.setTimeout(() => send('music:play', storySong), 350)
    return () => window.clearTimeout(timer)
  }, [activeIndex, storySong, storyAudio])

  useEffect(() => () => {
    cancelAnimationFrame(frameRef.current)
    document.documentElement.classList.remove('reel-open')
  }, [])

  const close = () => dialogRef.current?.close()
  const finishClose = () => {
    cancelAnimationFrame(frameRef.current)
    document.documentElement.classList.remove('reel-open')
    onClose()
  }

  const togglePause = () => setPaused((value) => !value)

  const handlePointerDown = (event) => {
    if (event.target.closest('button')) return
    swipeRef.current = { x: event.clientX, y: event.clientY }
    suppressClickRef.current = false
  }

  const handlePointerUp = (event) => {
    if (event.target.closest('button')) return
    const dx = event.clientX - swipeRef.current.x
    const dy = event.clientY - swipeRef.current.y
    if (Math.max(Math.abs(dx), Math.abs(dy)) <= 52) return

    suppressClickRef.current = true
    const distance = Math.abs(dy) > Math.abs(dx) ? dy : dx
    show(distance < 0 ? current + 1 : current - 1)
    window.setTimeout(() => { suppressClickRef.current = false }, 0)
  }

  const handleWheel = (event) => {
    event.preventDefault()
    const now = Date.now()
    if (Math.abs(event.deltaY) < 24 || now - lastWheelRef.current < 650) return
    lastWheelRef.current = now
    show(event.deltaY > 0 ? current + 1 : current - 1)
  }

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      event.preventDefault()
      show(current + 1)
    }
    if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      event.preventDefault()
      show(current - 1)
    }
    if (event.key === ' ' && !event.target.closest('button')) {
      event.preventDefault()
      togglePause()
    }
  }

  const shot = shots[current]
  const song = SONGS.find((item) => item.id === shot.song)

  return (
    <dialog
      className={`reel ${paused ? 'paused' : ''}`}
      ref={dialogRef}
      tabIndex={-1}
      aria-label="Harshy's photo reel"
      onClose={finishClose}
      onWheel={handleWheel}
      onKeyDown={handleKeyDown}
    >
      <motion.div
        className="reel-shell"
        initial={false}
        animate={activeIndex == null ? { opacity: 0, scale: 0.94 } : { opacity: 1, scale: 1 }}
        transition={{ duration: 0.45, ease: EASE }}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
      >
        <div
          className="reel-bg"
          aria-hidden="true"
          style={{ backgroundImage: `url("${imageUrl(shot.slug)}")` }}
        />
        <div
          className="reel-media"
          onClick={() => { if (!suppressClickRef.current) togglePause() }}
        >
          <AnimatePresence initial={false} custom={direction}>
            <motion.div
              className="reel-frame"
              key={shot.slug}
              custom={direction}
              variants={slide}
              initial="enter"
              animate="center"
              exit="exit"
            >
              <img
                className={`reel-img ${reduced ? '' : 'playing'}`}
                src={imageUrl(shot.slug)}
                alt={shot.alt}
              />
            </motion.div>
          </AnimatePresence>
        </div>

        <div
          className="reel-progress"
          aria-hidden="true"
          style={{ gridTemplateColumns: `repeat(${shots.length}, minmax(0, 1fr))` }}
        >
          {shots.map((item, index) => (
            <i ref={(node) => { progressRefs.current[index] = node }} key={item.slug} />
          ))}
        </div>

        <div className="reel-top">
          <div className="reel-brand">
            <span className="reel-avatar" aria-hidden="true">H</span>
            <span><b>Harshy</b><small>our love reel</small></span>
          </div>
          <button className="reel-icon" type="button" onClick={close} aria-label="Close reel">×</button>
        </div>

        <div className="reel-caption">
          <motion.div key={current} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE, delay: 0.12 }}>
          <b>Harshy · frame {String(current + 1).padStart(2, '0')}</b>
          <p>{shot.caption}</p>
          {shot.quote && <blockquote className="reel-quote">{shot.quote}</blockquote>}
          <small>{current + 1} / {shots.length} &nbsp;·&nbsp; ♪ {shot.audio ? shot.audioTitle || 'Our theme' : song ? `${song.title} · ${song.artist}` : songTitle || 'our playlist'}</small>
          </motion.div>
        </div>

        <div className="reel-nav">
          <button className="reel-icon" type="button" onClick={() => show(current - 1)} aria-label="Previous photo">↑</button>
          <button className="reel-icon" type="button" onClick={() => show(current + 1)} aria-label="Next photo">↓</button>
        </div>

        <button className="reel-icon reel-pause" type="button" onClick={togglePause} aria-label={paused ? 'Play reel' : 'Pause reel'}>
          <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="currentColor" d={paused ? PLAY_PATH : PAUSE_PATH} />
          </svg>
        </button>
        <span className="reel-hint" aria-hidden="true">Swipe up for next</span>
        <audio ref={audioRef} loop preload="none" />
      </motion.div>
    </dialog>
  )
}
