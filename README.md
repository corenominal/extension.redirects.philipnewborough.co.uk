# PN Start Page Redirects

A browser extension (Manifest V3) for quickly creating redirect entries in the [PN Start Page](https://startpage.philipnewborough.co.uk/start/redirects) service.

## How it works

When the extension icon is clicked, it captures the URL of the current tab and opens a popup UI. From there you can:

- Enter a **search phrase** to trigger the redirect.
- Confirm or edit the **destination URL** (pre-filled with the current tab's URL).
- Save the redirect to the PN Start Page API.

Saved redirects are stored remotely via the API and can be managed at `https://startpage.philipnewborough.co.uk/start/redirects`.

## Authentication

On first use the extension prompts for a **User UUID** and **API Key**, which are stored in local browser storage and sent with every API request. Keys can be obtained from `https://auth.philipnewborough.co.uk/admin/apikeys`.

## Tech stack

- Manifest V3 browser extension (Firefox / Chromium)
- Bootstrap 5 (UI & icons)
- Vanilla JavaScript

## Development

Fetch vendor assets:

```bash
npm run fetch-vendors
```

Build the extension for distribution using [web-ext](https://github.com/mozilla/web-ext):

```bash
web-ext build
```

Artifacts are written to `web-ext-artifacts/`.

## Permissions

| Permission | Reason |
|---|---|
| `storage` | Persists API key, User UUID, and the captured tab URL locally |
| `tabs` | Reads the active tab's URL when the extension icon is clicked |
