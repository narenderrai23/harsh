import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { music, useCommand } from '../commands.js'
import { EASE, SPRING } from '../motion.js'
import { loadYouTubeApi } from '../youtube.js'

const PLAY_PATH = 'M8 5v14l11-7z'
const PAUSE_PATH = 'M6 5h4v14H6zM14 5h4v14h-4z'

function formatTime(value) {
  const seconds = Math.max(0, Math.floor(value || 0))
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

export default function MusicPlayer({ songs, onTrackChange }) {
  const hostRef = useRef(null)
  const playerRef = useRef(null)
  const readyRef = useRef(false)
  const pendingPlayRef = useRef(false)
  const playbackRequestedRef = useRef(false)
  const currentIndexRef = useRef(0)
  const seekingRef = useRef(false)
  const errorsRef = useRef(0)
  const skipTimerRef = useRef(0)
  const goToRef = useRef(() => {})
  const [currentIndex, setCurrentIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [muted, setMuted] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [seekValue, setSeekValue] = useState(0)
  const [status, setStatus] = useState(songs[0]?.artist || 'Tap play')

  const currentSong = songs[currentIndex]

  const goTo = useCallback((index, autoplay = true) => {
    if (!songs.length) return
    const next = (index + songs.length) % songs.length
    currentIndexRef.current = next
    setCurrentIndex(next)
    setCurrentTime(0)
    setDuration(0)
    setSeekValue(0)
    setStatus(songs[next].artist || '')

    if (autoplay) playbackRequestedRef.current = true
    if (!readyRef.current) {
      pendingPlayRef.current = autoplay
      return
    }

    if (autoplay) playerRef.current.loadVideoById(songs[next].id)
    else playerRef.current.cueVideoById(songs[next].id)
  }, [songs])
  goToRef.current = goTo

  useEffect(() => {
    onTrackChange?.(currentSong)
  }, [currentSong, onTrackChange])

  useEffect(() => {
    if (!songs.length) return undefined
    let cancelled = false
    let interval = 0

    loadYouTubeApi()
      .then((YT) => {
        if (cancelled) return
        playerRef.current = new YT.Player(hostRef.current, {
          width: '100%',
          height: '100%',
          videoId: songs[0].id,
          playerVars: {
            playsinline: 1,
            rel: 0,
            modestbranding: 1,
            controls: 0,
            disablekb: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: () => {
              readyRef.current = true
              if (pendingPlayRef.current) {
                pendingPlayRef.current = false
                playerRef.current.loadVideoById(songs[currentIndexRef.current].id)
              }
              interval = window.setInterval(() => {
                if (!playerRef.current || seekingRef.current) return
                const nextDuration = playerRef.current.getDuration() || 0
                const nextTime = playerRef.current.getCurrentTime() || 0
                setDuration(nextDuration)
                setCurrentTime(nextTime)
                setSeekValue(nextDuration ? (nextTime / nextDuration) * 1000 : 0)
              }, 400)
            },
            onStateChange: (event) => {
              if (event.data === YT.PlayerState.PLAYING) {
                errorsRef.current = 0
                setPlaying(true)
                setStatus(songs[currentIndexRef.current].artist || 'Now playing')
              } else if (event.data === YT.PlayerState.PAUSED) {
                setPlaying(false)
                const artist = songs[currentIndexRef.current].artist
                setStatus(artist ? `${artist} · paused` : 'Paused')
              } else if (event.data === YT.PlayerState.CUED) {
                setPlaying(false)
                setStatus(songs[currentIndexRef.current].artist || 'Tap play')
              } else if (event.data === YT.PlayerState.ENDED) {
                goToRef.current(currentIndexRef.current + 1, true)
              }
            },
            onError: () => {
              if (!playbackRequestedRef.current) {
                setPlaying(false)
                setStatus(`${songs[currentIndexRef.current].artist || 'Song'} · tap play`)
                return
              }
              errorsRef.current += 1
              if (errorsRef.current >= songs.length) {
                setStatus("Songs can't be played here")
                return
              }
              setStatus("Can't play this one, skipping")
              window.clearTimeout(skipTimerRef.current)
              skipTimerRef.current = window.setTimeout(
                () => goToRef.current(currentIndexRef.current + 1, true),
                1200,
              )
            },
          },
        })
      })
      .catch(() => setStatus('YouTube player could not be loaded'))

    return () => {
      cancelled = true
      readyRef.current = false
      window.clearInterval(interval)
      window.clearTimeout(skipTimerRef.current)
      playerRef.current?.destroy?.()
      playerRef.current = null
    }
  }, [songs])

  const playPause = () => {
    if (!songs.length) return
    playbackRequestedRef.current = true
    if (!readyRef.current) {
      pendingPlayRef.current = true
      setStatus('Loading…')
      return
    }
    const state = playerRef.current.getPlayerState()
    if (state === window.YT.PlayerState.PLAYING) {
      playerRef.current.pauseVideo()
    } else if (state === window.YT.PlayerState.PAUSED) {
      playerRef.current.playVideo()
    } else {
      playerRef.current.loadVideoById(songs[currentIndexRef.current].id)
    }
  }

  const previous = () => {
    if (readyRef.current && playerRef.current.getCurrentTime() > 4) {
      playerRef.current.seekTo(0, true)
    } else {
      goTo(currentIndexRef.current - 1, true)
    }
  }

  const commitSeek = () => {
    if (readyRef.current) playerRef.current.seekTo((seekValue / 1000) * duration, true)
    seekingRef.current = false
  }

  const changeSeek = (event) => {
    const value = Number(event.target.value)
    seekingRef.current = true
    setSeekValue(value)
    setCurrentTime((value / 1000) * duration)
  }

  const toggleMute = () => {
    if (!readyRef.current) return
    if (playerRef.current.isMuted()) playerRef.current.unMute()
    else playerRef.current.mute()
    setMuted((value) => !value)
  }

  // Keyboard control arrives through the command channel.
  useCommand('music:toggle', playPause)
  useCommand('music:next', () => goTo(currentIndexRef.current + 1, true))
  useCommand('music:previous', previous)
  useCommand('music:pause', () => {
    pendingPlayRef.current = false
    if (readyRef.current && playerRef.current.getPlayerState() === window.YT.PlayerState.PLAYING) playerRef.current.pauseVideo()
  })
  // A story in the photo reel asks for its own song.
  useCommand('music:play', (id) => {
    const index = songs.findIndex((song) => song.id === id)
    if (index < 0) return
    if (index === currentIndexRef.current && music.playing) return
    goTo(index, true)
  })
  useCommand('music:mute', toggleMute)
  useCommand('music:panel', (open) => setExpanded((value) => (typeof open === 'boolean' ? open : !value)))
  useCommand('music:seek', (seconds) => {
    if (!readyRef.current) return
    playerRef.current.seekTo(Math.max(0, playerRef.current.getCurrentTime() + seconds), true)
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
      {/* The panel is never unmounted (the YouTube iframe must stay alive); when closed it is parked
          off-screen by CSS and made inert so its 44 buttons are not invisible Tab stops. */}
      <motion.div
        className="mp-panel"
        inert={!expanded}
        initial={false}
        animate={expanded ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
        transition={expanded ? { duration: 0.45, ease: EASE } : { duration: 0 }}
      >
        <div className="mp-video"><div ref={hostRef} /></div>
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
          style={{ backgroundImage: `url(https://img.youtube.com/vi/${currentSong.id}/mqdefault.jpg)` }}
        />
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
