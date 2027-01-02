# crudebuilds.github.io

The project page of [crudebuilds](https://crudebuilds.de/), served by GitHub Pages at <https://crudebuilds.github.io/>.

Plain HTML, CSS and JavaScript modules. There is no build step: what is on `main` is the page. It loads nothing from other servers.

**To add a project,** copy the `<li class="sign">` block in `index.html` and change its name, description and link. The scene makes room for more signs by itself. A picture is optional: `<img class="phone">` in the sign, 600 pixels wide including the frame. The page shows it small, beside the text. Keep the text short.

## Where things are

|                  |                                                                                             |
| ---------------- | ------------------------------------------------------------------------------------------- |
| `index.html`     | All of the text                                                                             |
| `css/`           | `base.css` has the colours and fonts, the others one part of the page each                  |
| `js/main.js`     | Connects the page and the scene                                                             |
| `js/survey.js`   | Measures the page and finds a place for the pumpjack                                        |
| `js/backdrop.js` | Sky, hills and soil, drawn once per layout                                                  |
| `js/pumpjack.js` | The pumpjack. It makes a few strokes at the start, and runs while somebody points at a sign |
| `tests/`         | Playwright tests                                                                            |

A new file in `js/` also needs its `modulepreload` line in `index.html`; a test checks that.

`cruderpn.png` is the app itself, drawn by its interface tests in the colours of this page: dark, with sulphur for `primary` and petrol for `primaryContainer`. The finger is added. `share.png`, the preview picture for links, shows it too, so change both together.

## Checking a change

```sh
npm install
npm run dev      # the page at http://localhost:8080
npm run check    # Biome: format and lint (npm run fix repairs what it can)
npx playwright install   # once, the browsers for the tests
npm test         # Chrome, Firefox and Safari's engine, on desktop and phone
```

## Licences

The fonts Workbench and Barlow are under the SIL Open Font License, see `fonts/`.
