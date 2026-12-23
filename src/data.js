import AUDIO_FILES from 'virtual:audio-files'
import STORY_SONGS from './story-songs.json'

// Set this to the day you got together, for example: '2026-01-14'.
export const START_DATE = ''

// How long each story stays up. Long enough to hear a little of its song.
export const REEL_DURATION = 9000

// Every song is a sound file in public/audio/.
export const audioUrl = (name) => `${import.meta.env.BASE_URL}audio/${name}.mp3`

export const imageUrl = (slug) => `${import.meta.env.BASE_URL}images/${slug}.webp`

// Each story has its own quote. Songs are attached at the bottom of this file.
export const SHOTS = [
  {
    "slug": "green-dress",
    "alt": "Harshy in a green dress sitting on a chair",
    "caption": "My favourite view.",
    "quote": "Of every view in the world, I would still choose this one.",
  },
  {
    "slug": "saree-balcony",
    "alt": "Harshy in a magenta saree on a balcony",
    "caption": "You make every saree look unforgettable.",
    "quote": "The evening dressed up, and still you outshone it.",
  },
  {
    "slug": "red-suit",
    "alt": "Harshy in a red suit outdoors",
    "caption": "Red was made for you.",
    "quote": "Some colours only make sense once you wear them.",
  },
  {
    "slug": "pink-saree-smile",
    "alt": "Harshy smiling in a bright pink saree",
    "caption": "That smile, every time.",
    "quote": "That smile is where my day begins.",
  },
  {
    "slug": "football",
    "alt": "Harshy holding a football by a goal net",
    "caption": "Strong looks beautiful on you.",
    "quote": "Whatever the game, I am always on your side.",
  },
  {
    "slug": "selfie",
    "alt": "Harshy taking a selfie",
    "caption": "The face I can never scroll past.",
    "quote": "One look from you, and I knew where I belonged.",
  },
  {
    "slug": "saree-orange",
    "alt": "Harshy in a pink and orange saree",
    "caption": "You make every colour yours.",
    "quote": "Sunsets have been copying you for years.",
  },
  {
    "slug": "boxing",
    "alt": "Harshy in a blue boxing kit giving a thumbs up",
    "caption": "Strong, focused and unstoppable.",
    "quote": "Gentle heart, fearless hands. I love both.",
  },
  {
    "slug": "floral",
    "alt": "Harshy in a floral top, sitting outdoors",
    "caption": "Soft light, softer smile.",
    "quote": "Slowly, and then all at once, you became my everything.",
  },
  {
    "slug": "hoodie",
    "alt": "Harshy in a pink hoodie, resting her chin on her hand",
    "caption": "Cosy and completely you.",
    "quote": "Home is not a place. It is you, exactly like this.",
  },
  {
    "slug": "kurta",
    "alt": "Harshy in a beige kurta, hand on hip",
    "caption": "Simple, graceful, beautiful.",
    "quote": "Sometimes I think you were written just for me.",
  },
  {
    "slug": "adidas",
    "alt": "Harshy in a maroon Adidas jersey",
    "caption": "The smile that wins every time.",
    "quote": "You win me over again, every single time.",
  },
  {
    "slug": "lehenga",
    "alt": "Harshy in a printed lehenga",
    "caption": "Festive and flawless.",
    "quote": "One day I will see you like this and call you mine forever.",
  },
  {
    "slug": "mirror-gown",
    "alt": "Harshy taking a mirror selfie in a red gown",
    "caption": "A mirror moment worth keeping.",
    "quote": "Promise me your tomorrows, and I will give you all of mine.",
  }
]

export const REASONS = [
  {
    "title": "Your smile",
    "text": "It shows up in every photo, and it lights up my whole day."
  },
  {
    "title": "Your style",
    "text": "Saree, suit, jersey or gown, you make each one look like yours."
  },
  {
    "title": "Your strength",
    "text": "Football, boxing, and everything else you take on without backing down."
  },
  {
    "title": "Your calm",
    "text": "You are the quiet in my noisy days."
  },
  {
    "title": "Your laugh",
    "text": "I'd cross a lot of distance just to hear it in person."
  },
  {
    "title": "You",
    "text": "No list is long enough. You are simply my favourite person."
  }
]

export const LETTER_PARAGRAPHS = [
  "Some people don't need a reason to be loved. You are one of them, and I still found a thousand.",
  "Thank you for the smiles, the stories, and the way you make ordinary days feel like something worth keeping.",
  "Wherever the sky takes us, I'll be looking for you in it."
]

// The playlist is every .mp3 file in public/audio/, found automatically: the theme first,
// then the rest in name order. "id" is the file name without ".mp3".
// Give a file a proper name here; without one, "5.mp3" shows as "Song 5".
const SONG_TITLES = {
  "theme-audio": "Our theme"
}

const defaultTitle = (id) => (/^\d+$/.test(id) ? `Song ${id}` : id.replace(/[-_]+/g, ' '))

export const SONGS = AUDIO_FILES.map((id) => ({ id, title: SONG_TITLES[id] || defaultTitle(id) }))

// Each photo gets a song: the songs are dealt out in order so all of them are used.
// To choose a photo's song yourself, add it to story-songs.json, e.g. "football.webp": "5.mp3".
SHOTS.forEach((shot, index) => {
  const chosen = STORY_SONGS[`${shot.slug}.webp`]?.replace(/\.mp3$/, '')
  shot.song = AUDIO_FILES.includes(chosen) ? chosen : AUDIO_FILES[index % AUDIO_FILES.length]
})
