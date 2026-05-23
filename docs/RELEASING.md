# Releasing 999 Cleaner

999 Cleaner has two distribution paths:

1. **Mozilla Add-ons (recommended for normal users)** - listed or unlisted AMO
   distribution gives users a signed extension and a normal Firefox install flow.
2. **GitHub Releases (useful for testers and source transparency)** - tag pushes
   build the Firefox package, attach the generated archives, and publish checksums.

Firefox Release normally requires signed extensions for permanent installation.
GitHub Release assets are useful for inspection and temporary testing, but AMO is
the right public installation channel once the extension is ready for broader use.

## Create a GitHub Release

1. Update `version` in `package.json`.
2. Run the full local gate:

   ```bash
   pnpm install --frozen-lockfile
   pnpm quality
   pnpm zip:firefox
   pnpm audit --prod
   pnpm audit --dev
   ```

3. Commit the version change:

   ```bash
   git add package.json pnpm-lock.yaml
   git commit -m "chore: release v0.1.1"
   ```

4. Create and push the tag:

   ```bash
   git tag v0.1.1
   git push origin main
   git push origin v0.1.1
   ```

The `Release` workflow will create a GitHub Release with:

- `999-cleaner-<version>-firefox.zip`
- `999-cleaner-<version>-firefox.xpi`
- `999-cleaner-<version>-sources.zip`
- `SHA256SUMS.txt`

## Mozilla Add-ons

For non-technical users, submit the Firefox package to Mozilla Add-ons:

1. Create a Mozilla Add-ons developer account.
2. Build the package with `pnpm zip:firefox`.
3. Upload `.output/999-cleaner-<version>-firefox.zip`.
4. Choose listed distribution when the extension is ready for public discovery,
   or unlisted distribution if you only want a signed package link.
5. Add the final AMO URL to `README.md`.
