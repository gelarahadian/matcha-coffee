# Matcha Coffee

A Next.js App Router landing page with a scroll-controlled canvas image sequence.

## Add the product frames

Create `public/frames/` and place **114 JPG files** there, named exactly:

```text
public/frames/ezgif-frame-001.jpg
public/frames/ezgif-frame-002.jpg
...
public/frames/ezgif-frame-114.jpg
```

Frame numbers must be continuous. The `TOTAL_FRAMES` constant at the top of `app/scroll-sequence.tsx` is the only count to edit if the export changes. The page displays a clear missing-frame message until every expected file is present. For a smooth load, export frames at the canvas's intended display size and compress the JPGs before adding them; all 114 are decoded before scrubbing begins.

## Run

```bash
bun install
bun run dev
```

Open `http://localhost:3000`. Use `bun run build` to check the production build.
