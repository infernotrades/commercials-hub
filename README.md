# Screening Room

[Screening room](https://infernotrades.github.io/commercials-hub/) · [Video index](FINAL-VIDEOS-INDEX.md) · [Catalog](catalog.json)

## Add a spot

1. Place the approved vertical and wide MP4s and any optional half-speed clips in `media/<project>/<version>/`.
2. Add a unique, stable `id`, a human `displayTitle`, `durationSeconds`, technical notes and the file paths and verified checksums to `catalog.json`. Update `updatedAt`. Each main format accepts a `posterAt` time in seconds, defaulting to 2. Choose a clear frame before the end.
3. Run `check-wrap -- node scripts/build.mjs` from this directory. Node builds the page, manifest, service worker, Markdown index and Pages marker. FFmpeg reads the MP4s to create missing full-resolution JPEG posters. Existing posters are reused. Pass `--posters` after the script name to regenerate them after changing a frame time.

The build inlines [styles](scripts/screen.css) and [player behavior](scripts/player.js). Edit those sources and rebuild. The two variable Latin fonts are from Fontsource 6.0.0 with their OFL licenses in [fonts](fonts/).

## Review

Serve this directory under the catalog's `basePath` with HTTP byte ranges enabled. For example, from its parent directory use `npx --yes http-server commercials-hub -p 4399 -c-1` for a root-only visual check. For install and offline checks, mount the folder at the configured subpath on a secure origin. Stop the temporary server after review.

- Run `check-wrap -- design-audit <preview-url> --states --out <outside-repo-directory> --viewports 1440x900,1280x800,390x844,412x915,320x700`.
- Confirm the opening poster, title, format and actions fit. Play a spot, switch formats while playing and paused, and verify the time is preserved. Select each reel entry and reload its hash link.
- Check the clipboard link, active download, both slow-motion links, keyboard controls, 200% text, and reduced motion. Test the install prompt in a supported browser. The service worker caches the interface and posters. Playback and file downloads need a network connection.
- Review `git diff --check` and `git status --short`. A rebuild should leave the original MP4s unchanged.
