import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { music, useCommand } from '../commands.js'
import { EASE, SPRING } from '../motion.js'
import { audioUrl } from '../data.js'

const PLAY_PATH = 'M8 5v14l11-7z'
const PAUSE_PATH = 'M6 5h4v14H6zM14 5h4v14h-4z'

function formatTime(value) {
  const seconds = Math.max(0, Math.floor(value || 0))
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

export default function MusicPlayer({ songs, onTrackChange }) {
  const audioRef = useRef(null)
  const currentIndexRef = useRef(0)
  const seekingRef = useRef(false)
  const errorsRef = useRef(0)
  const skipTimerRef = useRef(0)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [muted, setMuted] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [seekValue, setSeekValue] = useState(0)
  const [status, setStatus] = useState('Tap play')

  const currentSong = songs[currentIndex]

  const play = useCallback(() => {
    audioRef.current.play().catch((error) => {
      // Browsers refuse sound before the first tap or key press.
      if (error.name === 'NotAllowedError') setStatus('Tap play')
    })
  }, [])

  // loop: keep repeating this song (a reel story) instead of moving on when it ends.
  const goTo = useCallback((index, autoplay = true, loop = false) => {
    if (!songs.length) return
    const next = (index + songs.length) % songs.length
    const audio = audioRef.current
    window.clearTimeout(skipTimerRef.current)
    currentIndexRef.current = next
    setCurrentIndex(next)
    setCurrentTime(0)
    setDuration(0)
    setSeekValue(0)
    audio.loop = loop
    audio.src = audioUrl(songs[next].id)
    if (autoplay) play()
    else setStatus('Tap play')
  }, [songs, play])

  useEffect(() => {
    onTrackChange?.(currentSong)
  }, [currentSong, onTrackChange])

  // The first song starts by itself when the page loads. Browsers usually refuse sound
  // before the visitor has touched the page, so if that happens it starts on their first
  // click or key press instead.
  useEffect(() => {
    if (!songs.length) return undefined
    const audio = audioRef.current
    let timer = 0
    const stopWaiting = () => {
      window.removeEventListener('click', startLater)
      window.removeEventListener('keydown', startLater)
    }
    // Wait a tick so a click on the play button (or the K key) is not undone by starting twice.
    function startLater() {
      stopWaiting()
      timer = window.setTimeout(() => { if (audio.paused) play() }, 0)
    }

    audio.src = audioUrl(songs[0].id)
    audio.play().catch((error) => {
      if (error.name !== 'NotAllowedError') return
      setStatus('Tap play')
      window.addEventListener('click', startLater)
      window.addEventListener('keydown', startLater)
    })

    return () => {
      stopWaiting()
      window.clearTimeout(timer)
      window.clearTimeout(skipTimerRef.current)
    }
  }, [songs, play])

  const updateTime = () => {
    if (seekingRef.current) return
    const audio = audioRef.current
    const nextDuration = Number.isFinite(audio.duration) ? audio.duration : 0
    setDuration(nextDuration)
    setCurrentTime(audio.currentTime)
    setSeekValue(nextDuration ? (audio.currentTime / nextDuration) * 1000 : 0)
  }

  const handleError = () => {
    setPlaying(false)
    errorsRef.current += 1
    if (errorsRef.current >= songs.length) {
      setStatus("Songs can't be played here")
      return
    }
    setStatus("Can't play this one, skipping")
    window.clearTimeout(skipTimerRef.current)
    skipTimerRef.current = window.setTimeout(() => goTo(currentIndexRef.current + 1, true), 1200)
  }

  const playPause = () => {
    if (!songs.length) return
    if (audioRef.current.paused) play()
    else audioRef.current.pause()
  }

  const previous = () => {
    if (audioRef.current.currentTime > 4) audioRef.current.currentTime = 0
    else goTo(currentIndexRef.current - 1, true)
  }

  const commitSeek = () => {
    if (seekingRef.current && duration) audioRef.current.currentTime = (seekValue / 1000) * duration
    seekingRef.current = false
  }

  const changeSeek = (event) => {
    const value = Number(event.target.value)
    seekingRef.current = true
    setSeekValue(value)
    setCurrentTime((value / 1000) * duration)
  }

  const toggleMute = () => {
    audioRef.current.muted = !audioRef.current.muted
    setMuted(audioRef.current.muted)
  }

  // Keyboard control arrives through the command channel.
  useCommand('music:toggle', playPause)
  useCommand('music:next', () => goTo(currentIndexRef.current + 1, true))
  useCommand('music:previous', previous)
  useCommand('music:pause', () => audioRef.current.pause())
  // A story in the photo reel asks for its own song, repeated while the story is up.
  useCommand('music:play', (id) => {
    const index = songs.findIndex((song) => song.id === id)
    if (index < 0) return
    if (index === currentIndexRef.current && !audioRef.current.paused) {
      audioRef.current.loop = true
      return
    }
    goTo(index, true, true)
  })
  useCommand('music:loop', (loop) => { audioRef.current.loop = Boolean(loop) })
  useCommand('music:mute', toggleMute)
  useCommand('music:panel', (open) => setExpanded((value) => (typeof open === 'boolean' ? open : !value)))
  useCommand('music:seek', (seconds) => {
    const audio = audioRef.current
    audio.currentTime = Math.max(0, Math.min(audio.currentTime + seconds, audio.duration || 0))
  })
  useEffect(() => {
    Object.assign(music, { playing, index: currentIndex, expanded, muted })
  }, [playing, currentIndex, expanded, muted])

  if (!currentSong) return null
  const progress = seekValue / 10

  return (
    <motion.div
      className={`mp ${expanded ? 'open' : ''} ${playing ? 'playing' : ''}`}
      role="region"
      aria-label="Music player"
      initial={{ y: 90, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.9, ease: EASE, delay: 1.4 }}
    >
      <audio
        ref={audioRef}
        preload="metadata"
        onPlay={() => { errorsRef.current = 0; setPlaying(true); setStatus('Now playing') }}
        onPause={() => { setPlaying(false); setStatus('Paused') }}
        onEnded={() => goTo(currentIndexRef.current + 1, true)}
        onTimeUpdate={updateTime}
        onLoadedMetadata={updateTime}
        onError={handleError}
      />
      {/* When closed the panel is parked off-screen by CSS and made inert so its buttons are not invisible Tab stops. */}
      <motion.div
        className="mp-panel"
        inert={!expanded}
        initial={false}
        animate={expanded ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
        transition={expanded ? { duration: 0.45, ease: EASE } : { duration: 0 }}
      >
        <ol className="mp-list">
          {songs.map((song, index) => (
            <li className={index === currentIndex ? 'cur' : ''} key={song.id}>
              <button type="button" onClick={() => goTo(index, true)}>
                <span>{index + 1}</span><span>{song.title}</span>
              </button>
            </li>
          ))}
        </ol>
      </motion.div>

      <div className="mp-bar">
        <button
          className="mp-art"
          type="button"
          onClick={() => setExpanded((value) => !value)}
          aria-label={expanded ? 'Hide playlist' : 'Show playlist'}
        >
          <span aria-hidden="true">♪</span>
        </button>
        <div className="mp-info">
          <motion.b key={currentSong.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: EASE }}>{currentSong.title}</motion.b>
          <small>{status}</small>
        </div>
        <span className="mp-eq" aria-hidden="true"><i /><i /><i /><i /></span>
        <div className="mp-ctl">
          <button type="button" onClick={previous} aria-label="Previous song">
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 5h2v14H6zM20 5v14L9 12z" /></svg>
          </button>
          <motion.button className="big" type="button" onClick={playPause} aria-label={playing ? 'Pause' : 'Play'} whileTap={{ scale: 0.86 }} whileHover={{ scale: 1.08 }} transition={SPRING}>
            <motion.svg key={playing ? 'pause' : 'play'} initial={{ scale: 0.4, opacity: 0, rotate: -40 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} transition={SPRING} width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d={playing ? PAUSE_PATH : PLAY_PATH} /></motion.svg>
          </motion.button>
          <button type="button" onClick={() => goTo(currentIndexRef.current + 1, true)} aria-label="Next song">
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16 5h2v14h-2zM4 5v14l11-7z" /></svg>
          </button>
        </div>
        <button
          className="mp-exp"
          type="button"
          onClick={() => setExpanded((value) => !value)}
          aria-label={expanded ? 'Hide playlist' : 'Show playlist'}
          aria-expanded={expanded}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" d="M6 15l6-6 6 6" /></svg>
        </button>
        <div className="mp-seek">
          <span>{formatTime(currentTime)}</span>
          <input
            type="range"
            min="0"
            max="1000"
            value={seekValue}
            onChange={changeSeek}
            onPointerUp={commitSeek}
            onKeyUp={commitSeek}
            aria-label="Seek"
            style={{ '--p': `${progress}%` }}
          />
          <span>{formatTime(duration)}</span>
        </div>
      </div>
    </motion.div>
  )
}
