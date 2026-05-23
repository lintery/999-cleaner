# 999 Cleaner

999 Cleaner is a small Firefox extension that removes already-rejected `999.md`
ads from your browsing flow. It was built as a practical personal tool: when you
check the same search every day, the same listings keep coming back. This keeps
the page focused on listings you still care about.

This project is unofficial and is not affiliated with `999.md`.

## Features

- Adds a local hide action to detected `999.md` list cards.
- Hides previously rejected ads automatically by exact ad ID.
- Adds a detail-page panel for hiding or restoring the current ad.
- Provides a popup with hidden-ad count, restore buttons, saved links, and full clear.
- Keeps all hidden-ad state in `browser.storage.local`.
- Declares no data collection in the Firefox manifest.
- Ships with TypeScript, WXT, Vitest, jsdom, Biome, and GitHub Actions CI.

## Privacy

999 Cleaner is local-first by design.

- No account.
- No backend.
- No analytics.
- No tracking.
- No remote sync.
- No data transmission.

The extension only requests access to `https://999.md/*`,
`https://www.999.md/*`, and Firefox local extension storage.

## Installation

The best installation path for non-technical users is Mozilla Add-ons, because
Firefox expects permanently installed extensions to be signed. Until the first
AMO submission is ready, GitHub Releases provide packaged builds for inspection
and temporary testing.

GitHub Release assets include the Firefox package, a source archive, and SHA-256
checksums. They avoid cloning the repository, but they are not a replacement for
a signed AMO listing for everyday users.

## Installation From Source

Requirements:

- Node.js 22
- Corepack enabled with `corepack enable`

```bash
pnpm install --frozen-lockfile
pnpm build:firefox
```

Then open Firefox:

1. Go to `about:debugging#/runtime/this-firefox`.
2. Click `Load Temporary Add-on`.
3. Select `.output/firefox-mv2/manifest.json`.

For a distributable archive:

```bash
pnpm zip:firefox
```

WXT writes the Firefox package and source archive to `.output/`.

## Development

```bash
pnpm install --frozen-lockfile
pnpm dev:firefox
```

Useful checks:

```bash
pnpm lint
pnpm format:check
pnpm test
pnpm typecheck
pnpm build:firefox
pnpm zip:firefox
```

For the same local quality gate without packaging:

```bash
pnpm quality
```

`pnpm dev:firefox` uses Firefox Developer Edition automatically when it is
installed at `C:\Program Files\Firefox Developer Edition\firefox.exe`. To
override the browser binary, set `FIREFOX_BINARY` before running the command.

## Project Structure

- `entrypoints/999.content/` - content script and CSS injected into `999.md`.
- `entrypoints/popup/` - extension popup UI.
- `src/999/` - `999.md` URL, filter, and DOM helpers.
- `src/storage/` - hidden-ad state and Firefox storage adapter.
- `src/content/` - runtime behavior for cards and detail pages.
- `tests/` - unit tests for parsing, DOM detection, storage, and content behavior.

## How It Works

The content script scans links that look like `999.md` ad detail URLs, extracts
the ad ID, finds the closest single-ad card wrapper, and adds a small hide
button. When a listing is hidden, the ad ID and optional metadata are persisted
locally. Future page scans remove matching cards from the DOM.

The extension also hides some promoted list ads that visibly violate active
filters supported by the current MVP, such as known location aliases, room count,
and max price filters. This logic is intentionally conservative because `999.md`
markup can change.

## Current Limitations

- Detection uses public URL patterns plus DOM heuristics, not private `999.md`
  internals.
- Hidden state is local to the current Firefox profile.
- The extension hides exact ad IDs only; it does not detect reposts with new IDs.
- Map/canvas marker support is not fully solved. Only visible DOM cards or popups
  can be handled reliably.
- The UI copy is currently optimized for the languages used on `999.md`.

## Roadmap

- Better temporary restore flow for the current page.
- JSON import/export for moving the local hidden list between Firefox profiles.
- Optional duplicate detection for reposted ads.
- More filter-mismatch rules once real-world cases are validated.
- Keyboard shortcuts for detail-page hide and last-hidden restore.

## Releases

Maintainer release steps live in [docs/RELEASING.md](docs/RELEASING.md).

## License

MIT. See [LICENSE](LICENSE).
