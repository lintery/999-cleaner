# Contributing

Thanks for taking the time to improve 999 Cleaner.

## Local Setup

Use Node.js 22 and enable Corepack once with `corepack enable`.

```bash
pnpm install --frozen-lockfile
pnpm test
pnpm typecheck
pnpm build:firefox
```

Use `pnpm dev:firefox` for local development. Set `FIREFOX_BINARY` if Firefox is
installed outside the default Windows paths configured in `wxt.config.ts`.

## Pull Requests

- Keep changes small and focused.
- Add or update tests when behavior changes.
- Do not add analytics, remote sync, tracking, or external services.
- Keep the extension scoped to `999.md` unless the project explicitly changes direction.
- Run `pnpm lint`, `pnpm format:check`, `pnpm test`, `pnpm typecheck`, and
  `pnpm build:firefox` before opening a pull request.

## Privacy Baseline

999 Cleaner is a local-first browser extension. Hidden ad state belongs in the
current Firefox profile through `browser.storage.local`; it should not leave the
browser.
