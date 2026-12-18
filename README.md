# Jelly Cats — Cozy Grid Puzzle

A cozy, zero-dependency 2D HTML5 Canvas polyomino packing puzzle game where you tuck squishy, wobbly jelly cats onto a sunlit pastel woven rug.

Built with pure HTML, CSS, and vanilla JavaScript — no frameworks, no external images, no external audio files, and no build step required.

## Features

- **Cozy Sunlit Room:** Procedural warm wood-plank floor, diagonal golden sunbeams with gently drifting dust motes, and a pastel coral woven chevron rug with a crisp white puzzle grid.
- **Hand-Drawn Procedural Cats:** Every cat is illustrated directly on Canvas 2D with thick white sticker-like outlines, soft shadows, dynamic blinking & cursor/neighbor-tracking eyes, wagging tails, and distinct personalities:
  - **Long Black Cat (`1×4`)** — sleek black fur, golden eyes, outstretched front paws.
  - **Dark Charcoal Cat (`L`/`J`)** — velvety charcoal fur, slightly grumpy cute expression, curled tail.
  - **Light Grey Tabby (`T`/`Z`/`S`)** — striped grey fur, sleepy happy eyes.
  - **Calico Cat (`2×2` or `L3`)** — patched white/orange/charcoal fur with a sky-blue stitched bib & golden bell (appears as a cozy fixed anchor on several levels!).
  - **Tiny Orange Kitten (`1×1`)** — round, squishy, wide-eyed orange tabby kitten.
  - **Cream Mochi Cat (`L3`/`Z4`)** — toasted Siamese friend joining the larger 5×4 rugs.
- **Squishy Jelly Physics:** Spring-damper squash-and-stretch on pickup and drop, velocity-driven drag jiggle/shear, smooth rotation bounce, and neighbor squish propagation when cats plop beside each other.
- **6 Mathematically Verified Levels:** Progressing from a gentle `3×3` intro through classic `4×4` boards (with corner and interior fixed Calico anchors) up to `5×4` full-house rugs.
- **Smart Hint Solver:** Built-in backtracking solver checks your current board first and highlights a valid spot that fits alongside your placed cats (or gently nudges a blocking cat if you reach a dead end).
- **Procedural Web Audio:** Synthesized squishy pops, muted invalid thumps, soft anchor purrs, and an ascending music-box win chime with a `Mute/Unmute` toggle.

## Controls

| Action | Desktop | Mobile / Touch |
| --- | --- | --- |
| Pick up & place cat | Click and drag | Touch and drag |
| Rotate 90° clockwise | Right-click, `R`, or `Space` | Double-tap a cat (or tap with a second finger while dragging) |
| Hint | Click **Hint** or press `H` | Tap **Hint** |
| Reset level | Click **Reset** | Tap **Reset** |
| Toggle audio | Click speaker icon | Tap speaker icon |

## Running Locally

Because there are zero dependencies and no build step, you can run the game in either of two ways:

1. **Direct open:** Double-click `index.html` to open it straight in any modern browser.
2. **Local static server (optional):**
   ```bash
   # Using Python 3
   python -m http.server 8000
   ```
   Then visit `http://localhost:8000`.

## Deploying to GitHub Pages

All asset paths are relative (`style.css`, `script.js`), so the project deploys cleanly from either a user site or a repository subpath:

1. Create a new GitHub repository and push `index.html`, `style.css`, `script.js`, and `README.md` to the `main` branch.
2. Open your repository on GitHub and go to **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **Deploy from a branch**, select **`main`** and **`/ (root)`**, and click **Save**.
4. After a minute, your game will be live at `https://<your-username>.github.io/<your-repo-name>/`.
