import STORY_SONGS from './story-songs.json'

// Set this to the day you got together, for example: '2026-01-14'.
export const START_DATE = ''

// How long each story stays up. Long enough to hear a little of its song.
export const REEL_DURATION = 9000

export const PLAYLIST_URL = 'https://music.youtube.com/playlist?list=PL_Svw_LKbn0GVqRh5zIz2eaJvL4E5CY-H'

// A story can use its own sound file from public/audio/ ("audio") instead of a playlist song ("song").
export const audioUrl = (name) => `${import.meta.env.BASE_URL}audio/${name}.mp3`

export const imageUrl = (slug) => `${import.meta.env.BASE_URL}images/${slug}.webp`

// Each story has its own quote. Which song plays on which photo is set in story-songs.json.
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

// Attach each photo's song from story-songs.json:
//   "youtube": the id of a song in SONGS below, or "audio": a file in public/audio/.
SHOTS.forEach((shot) => {
  const entry = STORY_SONGS[`${shot.slug}.webp`]
  if (!entry) return
  if (entry.audio) {
    shot.audio = entry.audio.replace(/\.mp3$/, '')
    shot.audioTitle = entry.title
  } else if (entry.youtube) {
    shot.song = entry.youtube
  }
})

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

export const SONGS = [
  {
    "id": "3msnuy4JQpo",
    "title": "Rafta Rafta Wo Meri",
    "artist": "Muhammad Ali"
  },
  {
    "id": "AuXbPfnMct0",
    "title": "Hui Aankh Nam",
    "artist": "Anuradha Paudwal"
  },
  {
    "id": "5MIGQBpVeqs",
    "title": "Mujhse Mohabbat Ka",
    "artist": "Kumar Sanu"
  },
  {
    "id": "gXVgcQQUmvs",
    "title": "Dono Nibhayein Apna Dharam | Ek Vivaah...Aisa Bhi | Song 🎵",
    "artist": "Dil Bole Sangeet"
  },
  {
    "id": "6uuBfI6fWYc",
    "title": "CHORI CHORI SAPNON MEIN",
    "artist": "Abhijeet Bhattacharya"
  },
  {
    "id": "4eKrYIJezNs",
    "title": "Tere Dar Par Sanam (Male)",
    "artist": "Kumar Sanu"
  },
  {
    "id": "bXa4Q9UbrMo",
    "title": "Mohabbatein Lutaaunga",
    "artist": "Prem & Hardeep"
  },
  {
    "id": "4BFUDVL2FVE",
    "title": "Tum Se Achcha Kaun Hai Chand Tare Phool",
    "artist": "Tauseef Akhtar"
  },
  {
    "id": "NHC4MG5PIYg",
    "title": "Kahe Toh Se Sajna",
    "artist": "Sharda Sinha"
  },
  {
    "id": "A1wZUXY--4U",
    "title": "Dil Laga Liya Maine",
    "artist": "Nadeem Shravan"
  },
  {
    "id": "E1_99vffCS8",
    "title": "Bin Tere Sanam (From \"Yaara Dildara\")",
    "artist": "Udit Narayan"
  },
  {
    "id": "_XM8CH5Vb9I",
    "title": "Pyar Kiya To Darna Kya",
    "artist": "Lata Mangeshkar"
  },
  {
    "id": "l-12ZVfUQps",
    "title": "Zindagi Ban Gaye Ho Tum",
    "artist": "Alka Yagnik"
  },
  {
    "id": "gNmW7AU4Z8U",
    "title": "Dil Pe Chalai Churiya (Toone Dil Ke Rakibon Sang)",
    "artist": "Sonu Nigam"
  },
  {
    "id": "d0JpdfOLXI0",
    "title": "Pal Pal Dil Ke Paas (from Blackmail)",
    "artist": "Kishore Kumar"
  },
  {
    "id": "ZhMxMY_EH8A",
    "title": "Unko Bhi Humse Mohobat Ho | उनको भी हमसे मोहब्बत हो",
    "artist": "KalamAurKhayaal"
  },
  {
    "id": "vuVn1r0DpeE",
    "title": "Ham Tere Pyar Mein",
    "artist": "Lata Mangeshkar"
  },
  {
    "id": "ipLEPP34-w4",
    "title": "Chupke Chupke Raat Din Aansoon Bahanayaad Hai",
    "artist": "Ghulam Ali Khan"
  },
  {
    "id": "GAHlAcsLlJY",
    "title": "Hoshwalon Ko Khabar Kya",
    "artist": "Jagjit Singh"
  },
  {
    "id": "Oj6rNyVUdUg",
    "title": "Soni Soni",
    "artist": "Udit Narayan"
  },
  {
    "id": "JonKW2SjaG8",
    "title": "Mehndi Laga Ke Rakhna",
    "artist": "Lata Mangeshkar"
  },
  {
    "id": "3_cGT6rXp6w",
    "title": "O Dil Tod Ke Hansti Ho Mera",
    "artist": "Udit Narayan"
  },
  {
    "id": "oU7kpTgrUlE",
    "title": "Aankh Hai Bhari Bhari (Duet Version) (From \"Tum Se Achcha Kaun Hai\")",
    "artist": "Kumar Sanu"
  },
  {
    "id": "9xap3GD7Vvw",
    "title": "Pile Pile O Meri",
    "artist": "Mohammad Aziz"
  },
  {
    "id": "r2yk5WkkOlk",
    "title": "Aap Ki Nazron Ne Samjha",
    "artist": "Lata Mangeshkar"
  },
  {
    "id": "6J9yrIKLss8",
    "title": "HAMEIN TUMSE HUA PYAR",
    "artist": "Udit Narayan"
  },
  {
    "id": "xjyrv6cbk5s",
    "title": "Chalte Chalte Yun Hi Koi",
    "artist": "Lata Mangeshkar"
  },
  {
    "id": "Wl2jz_cm6UQ",
    "title": "Tum Agar Saath Dene Ka Vada Karo",
    "artist": "Mahendra Kapoor"
  },
  {
    "id": "kq0BmZ9xJps",
    "title": "Ankh Hai Bhari Bhari (Male Version)",
    "artist": "Kumar Sanu"
  },
  {
    "id": "QaM_KMzSo5Q",
    "title": "Tumhari Nazron Mein Humne Dekha",
    "artist": "Asha Bhosle"
  },
  {
    "id": "R67AHEpNS70",
    "title": "Yeh Dil Aashiqana",
    "artist": "Kumar Sanu"
  },
  {
    "id": "54yXa2d_hJw",
    "title": "Yeh Ankhen Dekh Kar",
    "artist": "Lata Mangeshkar"
  },
  {
    "id": "oPlHNekNTtI",
    "title": "Dekha Ek Khwab",
    "artist": "Lata Mangeshkar"
  },
  {
    "id": "bzTBf-l3RQs",
    "title": "In Ankhon Ki Masti",
    "artist": "Asha Bhosle"
  },
  {
    "id": "cVT3BKkPCc4",
    "title": "Is Tarah Aashiqui Ka - Kumar Sanu",
    "artist": "Kumar Sanu"
  },
  {
    "id": "8Crq0Bs8uHk",
    "title": "Saajan Saajan",
    "artist": "Nadeem Shravan"
  },
  {
    "id": "e-1xmmEb49I",
    "title": "To Chalun",
    "artist": "Roop Kumar Rathod"
  },
  {
    "id": "S7TYf9-Cbps",
    "title": "Kabhi Kabhi Mere Dil Mein - Duet",
    "artist": "Mukesh"
  },
  {
    "id": "_5ZrfYHyaf0",
    "title": "Nahin Saamne Tu",
    "artist": "Hariharan"
  },
  {
    "id": "Vj1ORGhIYCk",
    "title": "KANGNA TERA NI",
    "artist": "Release"
  },
  {
    "id": "iTok4C0S7vk",
    "title": "Aankhein Khuli",
    "artist": "Lata Mangeshkar"
  },
  {
    "id": "JVVs-qR7IrU",
    "title": "O Saathi Re",
    "artist": "Kishore Kumar"
  }
]

