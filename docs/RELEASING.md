# Releasing 999 Cleaner

999 Cleaner has four distribution paths:

1. **Mozilla Add-ons** - the normal signed install flow for Firefox users.
2. **Chrome Web Store** - the normal install flow for Chrome and many
   Chromium-derived browser users.
3. **Microsoft Edge Add-ons** - the normal install flow for Edge users.
4. **GitHub Releases** - package transparency, checksums, and temporary testing
   artifacts.

Safari is intentionally not part of the current release path. Add it later with
an Apple Developer/Xcode workflow and a separate manual QA checklist.

## Local Release Gate

1. Update `version` in `package.json`.
2. Regenerate icons only when `scripts/generate-icons.mjs` changed:

   ```bash
   pnpm generate:icons
   ```

3. Run the local release gate:

   ```bash
   pnpm install --frozen-lockfile
   pnpm release:check
   pnpm audit --prod
   pnpm audit --dev
   ```

4. Confirm `.output/` contains:

   - `999-cleaner-<version>-firefox.zip`
   - `999-cleaner-<version>-chrome.zip`
   - `999-cleaner-<version>-edge.zip`
   - `999-cleaner-<version>-sources.zip`

5. Run manual browser QA from [STORE_SUBMISSION.md](STORE_SUBMISSION.md).

## Create a GitHub Release

Commit the version change and release-prep changes:

```bash
git add .
git commit -m "chore: release v0.1.1"
git tag v0.1.1
git push origin HEAD
git push origin v0.1.1
```

The `Release` workflow creates a GitHub Release with:

- `999-cleaner-<version>-firefox.zip`
- `999-cleaner-<version>-firefox.xpi`
- `999-cleaner-<version>-chrome.zip`
- `999-cleaner-<version>-edge.zip`
- `999-cleaner-<version>-sources.zip`
- `SHA256SUMS.txt`

## Mozilla Add-ons

Submit the Firefox package to Mozilla Add-ons:

1. Create or open the Mozilla Add-ons developer account.
2. Build packages with `pnpm zip:all`.
3. Upload `.output/999-cleaner-<version>-firefox.zip`.
4. Upload `.output/999-cleaner-<version>-sources.zip` as source code.
5. Use these source build instructions for reviewers:

   ```bash
   corepack enable
   pnpm install --frozen-lockfile
   pnpm zip:firefox
   ```

6. Select listed distribution for public discovery, or unlisted distribution if
   you only need a signed package link.
7. Add the final Mozilla Add-ons URL to `README.md`.

The Firefox package currently uses WXT's default Firefox target. Verify the
generated `.output/firefox-mv2/manifest.json` or `.output/firefox-mv3/manifest.json`
before submission if AMO policy changes require a different manifest version.

## Chrome Web Store

Submit the Chrome package:

1. Open the Chrome Web Store Developer Dashboard.
2. Upload `.output/999-cleaner-<version>-chrome.zip`.
3. Fill listing, privacy, and single-purpose fields using
   [STORE_SUBMISSION.md](STORE_SUBMISSION.md).
4. Add screenshots captured from Chrome with the unpacked `.output/chrome-mv3`
   build.
5. Submit for review.
6. Add the final Chrome Web Store URL to `README.md`.

## Microsoft Edge Add-ons

Submit the Edge package:

1. Open Partner Center for Microsoft Edge Add-ons.
2. Upload `.output/999-cleaner-<version>-edge.zip`.
3. Fill listing and privacy fields using
   [STORE_SUBMISSION.md](STORE_SUBMISSION.md).
4. Add screenshots captured from Edge with the unpacked `.output/edge-mv3` build.
5. Submit for certification.
6. Add the final Edge Add-ons URL to `README.md`.

## Chromium-Derived Browsers

Brave, Opera, Vivaldi, and Chromium can usually use the Chrome Web Store listing
or the Chrome MV3 package for developer-mode sideloading. Do not create separate
store claims until a browser-specific review path has been tested.
