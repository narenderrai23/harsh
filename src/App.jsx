import { useCallback, useState } from 'react'
import { send, useCommand } from './commands.js'
import { SHOTS, SONGS, START_DATE } from './data.js'
import Finale from './components/Finale.jsx'
import Gallery from './components/Gallery.jsx'
import Hero from './components/Hero.jsx'
import KeyboardControl from './components/KeyboardControl.jsx'
import LoveLetter from './components/LoveLetter.jsx'
import MusicPlayer from './components/MusicPlayer.jsx'
import PhotoReel from './components/PhotoReel.jsx'
import Reasons from './components/Reasons.jsx'
import RelationshipCounter from './components/RelationshipCounter.jsx'
import ScrollProgress from './components/ScrollProgress.jsx'
import Starfield from './components/Starfield.jsx'

export default function App() {
  const [reelIndex, setReelIndex] = useState(null)
  const [songTitle, setSongTitle] = useState(SONGS[0]?.title || 'our playlist')
  const updateTrack = useCallback((song) => setSongTitle(song?.title || 'our playlist'), [])
  useCommand('reel:open', (index = 0) => setReelIndex(index))

  return (
    <>
      <Starfield />
      <ScrollProgress />
      <main>
        <Hero onOpenReel={setReelIndex} />
        <RelationshipCounter startDate={START_DATE} />
        <Reasons />
        <Gallery shots={SHOTS} onOpenReel={setReelIndex} />
        <LoveLetter />
        <Finale />
      </main>

      <footer>
        Made with love, for{' '}
        <a href="https://www.instagram.com/harshyy_5_31/" target="_blank" rel="noopener noreferrer">Harshy</a>
        <button className="keys-hint" type="button" onClick={() => send('help:toggle')}>
          Press <kbd>?</kbd> for keyboard shortcuts
        </button>
      </footer>

      <MusicPlayer songs={SONGS} onTrackChange={updateTrack} />
      <PhotoReel
        shots={SHOTS}
        activeIndex={reelIndex}
        onClose={() => setReelIndex(null)}
        songTitle={songTitle}
      />
      <KeyboardControl />
    </>
  )
}
