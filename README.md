# Snowpost

**Fill a snow globe, write a note and send it as a link. They shake off the frost to read it.**

### [Open Snowpost](https://rounakkumaragarwal.github.io/snowpost/)

Free, no account, works on phones and computers.

[![The Snowpost editor: a glass snow globe with a tree, an auto-rickshaw, a robot and a snowman](docs/editor.jpg)](https://rounakkumaragarwal.github.io/snowpost/)

[Watch the 16-second video](https://rounakkumaragarwal.github.io/snowpost/how-it-works.mp4)

## What you can do

- **Fill it.** 29 things to put inside, from a Christmas tree and a cabin to an auto-rickshaw and a rubber duck, plus name signs for the tools you work with. Drag them wherever you like.
- **Set the mood.** Choose the sky, what falls (snow, gold glitter, hearts, stars or code symbols), the base, the wrapping paper and one of nine carols on a music box.
- **Send it.** The link opens a frosted globe. Shaking it clears the frost and shows the note.
- **Pass it on.** Up to ten friends can each add one thing with a line of their own.
- **Post it.** Save the globe as a picture or a short video. The private note is never in it.

## Privacy

There is no server and no database. The whole globe, note included, is compressed into the part of the link after `#`, which browsers do not send to the web server. Anyone who has the link can read the note, and a link can't be edited or withdrawn once it is sent.

## Run it on your computer

There is nothing to install or build.

```bash
git clone https://github.com/RounakKumarAgarwal/snowpost.git
cd snowpost
python -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` directly won't work, because browsers block JavaScript modules on local files.

## How it's built

Plain HTML, CSS and JavaScript, with [three.js](https://threejs.org) for the 3D. Every object is modelled in code and the carols are played by a small synthesiser, so there are no 3D model or sound files.

| File | What it does |
|---|---|
| `config.js` | Settings: tip details, visitor counter, supporters |
| `js/app.js` | Screens, editing, links and sharing |
| `js/globe.js` | The globe, snow, lighting and camera |
| `js/models.js` | Everything you can put inside |
| `js/music.js` | The carols and bell sounds |

### Adding to it

Sent links store choices by their position in a list. Only ever add to the **end** of `KINDS`, `SKIES`, `SNOWS`, `BASES`, `WRAPS` and `TUNES`. Reordering or removing entries changes globes that people have already sent.

### Using your own copy

1. Put your own details in `config.js`. It currently holds the author's UPI ID, so tips would go to him.
2. In `index.html`, change the two `rounakkumaragarwal.github.io` addresses to yours. They control the picture shown when a link is shared.
3. Host the folder anywhere that serves static files, such as GitHub Pages.

## Support

If Snowpost made someone smile, the **Buy me a coffee** button on the site helps keep it going.

## Credits

Made by [Rounak Kumar Agarwal](https://github.com/RounakKumarAgarwal).

Uses [three.js](https://threejs.org) (MIT), qrcode-generator by Kazuhiko Arase (MIT), and the Caprasimo and Hanken Grotesk fonts (SIL Open Font License). All the carols are in the public domain.
