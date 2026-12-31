# Eave website

The landing page for [Eave](https://github.com/KirtanUgreja/eave): a trackpad made of cut paper that visitors can use. Built with Next.js, Tailwind and three.js.

```sh
npm install
npm run dev      # http://localhost:3000
npm run build    # writes the finished site to out/
npm run deploy   # builds, then publishes out/ to https://eave.byku.dev
```

- `app/page.tsx`: the words, the sliders and the corners
- `lib/paper.ts`: the paper: where it lies, how it is cut, its light and its movement
- `lib/sea.ts`: the sound of the sea on the volume edge
- `PRODUCT.md`: the facts the page may state

- `public/film.mp4`: the launch film. Its music needs the credit shown under it: "Boulevard" by JMHBM, CC BY 4.0, edited

`npm run deploy` needs `.vercel/project.json`, which `vercel link` makes; choose the project called `eave`.

Font: Rubik, under the SIL Open Font License (`public/OFL.txt`).

## Licence

The code has an [MIT licence](LICENSE). The film's music does not: it is "Boulevard" by JMHBM, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), edited, from the [Free Music Archive](https://freemusicarchive.org/music/beat-mekanik/single/boulevard-1/). Keep that credit wherever you use the film.
