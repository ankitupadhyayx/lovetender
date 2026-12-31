# A Little Journey — Hardik & Anshika

A quiet, five-page editorial storytelling website built with **React**, **Vite**, **Tailwind CSS**, **Framer Motion**, **React Router**, and **Lucide React**.

## Running Locally

```bash
npm install
npm run dev
```

To create a production build:

```bash
npm run build
```

## Five-Station Journey

1. `/` — **The Beginning**: Full-screen twilight metro platform, interactive boarding pass, and animated metro-door arrival transition.
2. `/little-things` — **Little Things, Big Feelings**: Personal observations, friendship humour, parallax imagery, and clearly labelled memory/photo placeholders.
3. `/kuch-alfaaz` — **Kuch Alfaaz Tumhare Naam**: Original Hindi/Hinglish shayari with category filtering, line-by-line reveals, handwritten margin notes, and focus reader mode.
4. `/jo-keh-nahi-paaya` — **Jo Kabhi Keh Nahi Paaya**: Wax-sealed cotton envelope opening animation revealing Hardik's personal letter.
5. `/just-one-question` — **Just One Little Question**: Dusk park atmosphere, honest unpressured reflection choices, botanical bloom reveal, and optional reply note composer.

## Customizing Personal Placeholders

All text, poetry, letter paragraphs, and audio tracks live in `src/data/journeyData.js`:

- **Observation 03 (`OBSERVATIONS`) & Pocket Quirks (`LITTLE_HABIT_TAGS`)**: Replace the `[Personal Placeholder]` entries with a real inside joke or funny habit.
- **Flip Polaroid Keepsakes (`POLAROID_CARDS` & `src/data/unsplashMedia.js`)**: Replace the placeholder notes/cards with authentic photos or specific metro/park details.
- **The Letter (`LETTER_CONTENT`)**: Optionally fill in `[Personal Placeholder: ...]` in paragraph 2 if you want to reference a specific moment cleanly.
- **Music Tracks (`public/audio/`)**: Three local tracks (`tum-ho-toh.mp3`, `arz-kiya-hai.m4a`, `apna-bana-le.m4a`) are wired into the optional header player (`preload="none"`, never autoplays).
