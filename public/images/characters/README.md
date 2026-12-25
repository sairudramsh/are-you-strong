# Character Artwork Slots

Currently, ARE YOU STRONG? renders **6 distinct, 100% original full-body SVG silhouette illustrations** via `src/components/character-selection/CharacterArtwork.tsx` so no copyrighted character likenesses are bundled.

## Replacing With Supplied or Licensed Art

1. Add full-body portrait images (recommended: **2:3 portrait**, PNG/WebP with transparent background or pitch-black `#04060d` background, min `800×1200`) into this folder:
   - `sung-jin-woo.png` (Purple accent `#a855f7`)
   - `baki-hanma.png` (Red accent `#f43f5e`)
   - `toji-fushiguro.png` (Violet/Blue accent `#6366f1`)
   - `saitama.png` (Golden Yellow accent `#facc15`)
   - `roronoa-zoro.png` (Emerald Green accent `#10b981`)
   - `izuku-midoriya.png` (Cyan Blue accent `#06b6d4`)
2. Set `imagePath: "/images/characters/<slug>.png"` in `src/lib/characters.ts` (or in the Supabase `characters.image_path` column once Phase 2 ships).
3. `CharacterArtwork.tsx` automatically renders your supplied image and gracefully falls back to the original SVG silhouette if the file fails to load.

> **Important:** Verify you have appropriate rights or licenses before publishing third-party character artwork or likenesses publicly.
