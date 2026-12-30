# American Egyptian Academy: website concept

A proposed website for American Egyptian Academy (الأكاديمية الأمريكية المصرية), designed and
built as a concept to present to the academy's management. **It is not the academy's official
website.**

Live preview: <https://hady-taha.github.io/aea-website-concept/>

- Arabic-first, right-to-left, responsive from phone to desktop
- Vue 3, Vite, Tailwind CSS 4, GSAP with ScrollTrigger (plain JavaScript)
- Programs, branches, phone numbers, student feedback and photos all come from the academy's own
  public Facebook page; nothing is invented. See [src/assets/source/README.md](src/assets/source/README.md).

## Run it

```bash
npm install
npm run dev      # local development
npm run build    # production build in dist/
npm run preview  # serve the production build
```

## Deploy

Every push to `main` builds the site and publishes it to GitHub Pages
([.github/workflows/deploy.yml](.github/workflows/deploy.yml)). The build uses relative asset
paths, so it also works from any other static host.

The page carries a `noindex` tag: it is a concept shared by link and should not show up in
search results as if it were the official site. Remove the tag in `index.html` if the academy
adopts it.

## Showcase video

[video/](video/) renders the presentation videos from the real production build, frame by
frame. See [video/README.md](video/README.md).
