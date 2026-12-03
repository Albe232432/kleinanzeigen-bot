# Kleinanzeigen Bot Assistant (Chrome)

A small Manifest V3 extension that exchanges ad form data between
`kleinanzeigen.de` and the JSON format used by `kleinanzeigen-bot`.

## Features

- Export title, description, category and price from the current ad form.
- Import a JSON ad file and fill supported fields in the current form.
- Uses only `activeTab`, `scripting` and `downloads`; no credentials are stored.
- Never submits or publishes an ad automatically.

## Install locally

1. Open `chrome://extensions` in Chrome.
2. Enable **Developer mode**.
3. Choose **Load unpacked**.
4. Select this `chrome-extension` directory.
5. Open a create/edit-ad form on `https://<scrubbed-url-domain>/%60 and click the extension icon.

## Important limitations

Kleinanzeigen can change its form markup at any time. The extension therefore uses
several conservative selector fallbacks. Category selection and image upload remain
manual because these controls are dynamic and image paths in bot files refer to local
files that a browser extension cannot silently access.

Always review the form before publishing. The extension intentionally does not click
submit buttons and does not bypass login, CAPTCHA, rate limits or other safeguards.

## Development

The extension has no build step or external runtime dependencies. After changing a
file, use the reload button on `chrome://extensions` and reopen the popup.

License: AGPL-3.0-or-later
