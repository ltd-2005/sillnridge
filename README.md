# Sill & Ridge Restoration

Live site: https://ltd-2005.github.io/sillnridge/

A fictional historical building restoration studio in Bath, Maine. The site is drawn, not photographed: every building is a 3D model built in code and rendered live as blue line art with three.js, after the style of augustus.com.

## Run
```
npm install
npm run dev      # writes the pages, starts Vite
npm run build    # writes the pages, builds dist/
```

## Where things live
- `scripts/pages.mjs` and `scripts/parts.mjs`: all copy and page layouts; they write the 13 `*.html` files.
- `src/draw/kit.js`: the drafting kit (walls with clapboards and sash windows, gable and hip roofs, columns, spires, railings).
- `src/draw/models.js`: the seven buildings (connected farm, Cape, Federal house, light station, meetinghouse, mill, Queen Anne).
- `src/draw/cams.js`: scroll-driven camera paths for each drawing.
- `src/draw/views.js`: one WebGL canvas drawing every `[data-view]` box with a scissor, only when something changes; lines draw themselves in from the sill up.
- `src/main.js`: Lenis smooth scroll on the GSAP ticker, text reveals, sticky lists, slideshow, marquees, welcome cover, page transitions, end-of-page exit.
- `scripts/shots.mjs`: screenshots at any width and scroll position.

## Deploy
`deploy.yml` builds on every push to `main` and publishes `dist` to the `gh-pages` branch. Set Settings > Pages to the `gh-pages` branch once.
