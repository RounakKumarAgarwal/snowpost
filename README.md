# Snowpost

A snow globe maker. Static files only: no build step, no server, no database.

## Launch
1. Open `config.js` and fill in `upi` and `upiName`, and `coffee` if you have a Buy Me a Coffee page. UPI shows a QR code; Buy Me a Coffee shows as the option for people outside India.
2. Create a public GitHub repository, upload everything in this folder (not the folder itself), then Settings > Pages > Deploy from a branch > main > / (root).
3. To use your own domain: Settings > Pages > Custom domain, then add the DNS records GitHub shows and tick Enforce HTTPS.
4. In `index.html`, change `content="og.png"` to the full address (`https://yourname.app/og.png`). WhatsApp needs this to show the picture preview.

To try it on your computer, run `python3 -m http.server` in the folder and open http://localhost:8000. Opening index.html directly won't work.

## How links work
The whole globe, including the note, is compressed into the part of the link after `#`. Browsers don't send that part to the web server, so you never receive or store anyone's note. Anyone holding the link can read it. Links can't be edited or withdrawn after they are sent.

Do not reorder the lists in `js/models.js` (KINDS), `SKIES`, `SNOWS`, `BASES`, `WRAPS` or `TUNES` after launch: links refer to them by position. Add new ones at the end.

## Credits
three.js (MIT, `vendor/LICENSE`), qrcode-generator by Kazuhiko Arase (MIT), Caprasimo and Hanken Grotesk (SIL Open Font License). All the tunes are public domain.
