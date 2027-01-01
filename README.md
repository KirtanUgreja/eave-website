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

- `public/film-2.mp4`: the story, the film the page opens with. Music: "Home Was You" by Scott Buckley, CC BY 4.0, edited
- `public/film.mp4`: the short film. Music: "Boulevard" by JMHBM, CC BY 4.0, edited

The page guesses the visitor's system; `/#windows`, `/#linux` and `/#mac` choose one. Put `NEXT_PUBLIC_FEEDBACK_MAIL=` and an address in `.env.local` to ask for feedback by email too.

`npm run deploy` needs `.vercel/project.json`, which `vercel link` makes; choose the project called `eave`.

Font: Rubik, under the SIL Open Font License (`public/OFL.txt`).

## Licence

The code has an [MIT licence](LICENSE). The music in the films does not. Both songs are [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) and edited, so keep the credit wherever you use a film:

- `film-2.mp4`: "[Home Was You](https://www.scottbuckley.com.au/library/home-was-you/)" by Scott Buckley
- `film.mp4`: "[Boulevard](https://freemusicarchive.org/music/beat-mekanik/single/boulevard-1/)" by JMHBM
