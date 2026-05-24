# Store Submission Notes

Use this file when filling Mozilla Add-ons, Chrome Web Store, and Microsoft Edge
Add-ons forms. Keep the claims aligned with the actual extension behavior.

## Listing Copy

### Name

999 Cleaner

### Short Description

Hide repeated 999.md listings locally so daily searches stay focused.

### Long Description

999 Cleaner helps people who repeatedly browse the same `999.md` searches. It
adds a small hide action to detected listing cards and detail pages, saves the
hidden ad IDs in local extension storage, and hides the same listings when they
appear again.

The extension is intentionally narrow:

- It only runs on `999.md` and `www.999.md`.
- It stores hidden listings in the current browser profile.
- It has no account, backend, analytics, tracking, or remote sync.
- It does not collect, transmit, sell, or share user data.

This project is unofficial and is not affiliated with `999.md`.

## Single Purpose

999 Cleaner removes listings the user has already rejected from future `999.md`
search and detail-page browsing in the same browser profile.

## Permissions Explanation

- `storage` - saves hidden listing IDs and optional local metadata in browser
  local extension storage.
- `https://999.md/*` and `https://www.999.md/*` - injects the content script only
  on supported `999.md` pages so it can add hide controls and hide saved listings.

## Privacy Answers

- Collects personal or sensitive user data: No.
- Sells or transfers user data: No.
- Uses analytics or tracking: No.
- Uses remote code: No.
- Uses a backend service: No.
- Uses local browser storage: Yes, only for hidden listing IDs and optional local
  listing metadata shown back to the user in the popup.

For Firefox, the manifest declares:

```json
{
  "data_collection_permissions": {
    "required": ["none"]
  }
}
```

## Reviewer Notes

No account is required for the basic review path if public `999.md` listing and
detail pages are available.

Suggested review flow:

1. Install the package for the target browser.
2. Open a public `999.md` search results page.
3. Confirm listing cards get a `Скрыть` button.
4. Click `Скрыть` on one listing.
5. Refresh the page and confirm the same listing remains hidden.
6. Open the extension popup and confirm the hidden listing appears.
7. Click `Показать` in the popup and refresh the listing page.
8. Open a listing detail page and confirm the detail-page hide/restore panel works.

If `999.md` changes markup, basic URL-based detail-page behavior should still be
reviewable even if a list-card selector needs an extension update.

## Required Store Assets

Generated extension icons live in `public/icon/` and are included in browser
packages:

- `16.png`
- `32.png`
- `48.png`
- `96.png`
- `128.png`

Before each first submission, capture current screenshots from the real browser
build being submitted:

- Listing page with the hide button visible.
- Listing page after a listing is hidden.
- Detail page with the 999 Cleaner panel visible.
- Popup showing hidden listings and restore controls.

Use screenshots from the target browser where possible:

- Firefox: load `.output/firefox-mv2/manifest.json` temporarily.
- Chrome: load unpacked `.output/chrome-mv3`.
- Edge: load unpacked `.output/edge-mv3`.

Do not use screenshots with private user data. If needed, use public listings and
crop unrelated page content.

## Manual QA Checklist

Run this before submitting any store package:

- Firefox temporary load succeeds.
- Chrome unpacked load succeeds.
- Edge unpacked load succeeds.
- Popup opens without console errors.
- List-card hide works on a public search page.
- Detail-page hide and restore work.
- Popup restore works.
- Full clear works.
- Refreshing the page preserves hidden state.
- Browser permissions display only local storage and `999.md` host access.
