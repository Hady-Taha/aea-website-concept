# Source assets

Every file in this folder was downloaded from the academy's own public Facebook page,
<https://www.facebook.com/AmericanEgyptianAcademy/>, in December 2026. Nothing here is stock
photography or generated imagery.

The original files themselves are kept out of the repository (see `.gitignore`); the site only
uses the optimized copies in `src/assets/images/`. `npm run images` needs the originals in this
folder.

| Folder | Contents | Posted by the academy |
| --- | --- | --- |
| `graduation/` | Adult graduation ceremony, graduates holding their Stage 4 (B2) certificates | 8 August 2026 |
| `classroom/` | Kids' course graduation and a live classroom session | 28 June 2026 |
| `brand/` | Page cover and profile picture (the only places the logo exists) | — |
| `feedback/` | "Real Feedback" graphics: screenshots of student messages | various |

`npm run images` turns these into the web-sized files in `src/assets/images/` and the icons in
`public/`. The feedback graphics are not shown on the site; the messages are quoted as text in
`src/data/feedback.js`.

## Before this goes public

The photos show identifiable students, including children. The academy published them, but they
have not cleared them for this website. Confirm consent with the academy before any public launch.
