# Harshy Love — React version

React/Vite conversion of `../love.html`. The original static pages remain unchanged.

## Run locally

```bash
bun install
bun run dev
```

Open the URL printed by Vite, normally `http://localhost:5173/`.

## Production build

```bash
bun run build
bun run preview
```

The deployable files are generated in `dist/`.

## Customize

Edit `src/data.js` to change:

- Photos and Reel captions
- Reasons and letter text
- YouTube songs
- `START_DATE` for the relationship counter

Place additional photos in `public/images/` and reference their filename without `.webp` in `SHOTS`.
