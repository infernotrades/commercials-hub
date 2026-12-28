# Approved Commercials Hub

Always-on, installable static screening hub hosted on GitHub Pages for approved `60.000 fps` cinema-smooth product commercials.

- **Live Screening Hub:** https://infernotrades.github.io/commercials-hub/
- **Markdown Catalog:** [FINAL-VIDEOS-INDEX.md](FINAL-VIDEOS-INDEX.md)
- **JSON Catalog:** [catalog.json](catalog.json)

## Adding a New Approved Commercial

1. Copy the approved `60 fps` Vertical, Wide, and `0.5×` Slow-Mo MP4s into `media/<project>/<version>/`.
2. Add the entry (with verified SHA-256 checksums) to `catalog.json`.
3. Rebuild the static hub and push:
   ```bash
   node scripts/build.mjs
   git add -A && git commit -m "Add <project> <version> (60 fps approved)" && git push
   ```
