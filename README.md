# pugplume.github.io

The Pug de Plume landing page, served by GitHub Pages at https://pugplume.github.io.

Plain HTML and CSS, no build step. Each author page is a folder with an `index.html`:

- `/` landing page (`index.html`)
- `/delphine-ashby/` (old `/adelphine/` redirects here)
- `/leon-kessler/`
- `/blanche-morrow/`
- `/barnaby-thrupp/`
- `/dulcie-plumb/`

Shared styles live in `style.css`; images in `images/`. `.nojekyll` tells Pages to serve the files as they are.

`amazon.js` points every `a.buy` link (Amazon `/dp/` URLs) at the reader's own Amazon store, guessed from their time zone and browser language, and adds a store menu to the footer. Write new buy links with amazon.com; the script swaps the domain.

Free short stories live under their author's folder, e.g. `/barnaby-thrupp/a-short-note-on-rugs/`, and use the `.story` styles in `style.css`; link each one from the author page with a `.free-read` card. `python3 tools/story.py STORY.md AUTHOR-SLUG BODY-CLASS` builds the page from the story's Markdown.
