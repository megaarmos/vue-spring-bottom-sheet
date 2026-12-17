# Example assets and attribution

The original example layouts are adapted from [React Modal Sheet](https://github.com/Temzasse/react-modal-sheet),
copyright 2020 Teemu Taskula, under the included `REACT-MODAL-SHEET-LICENSE.txt` (MIT). Sample
contact data and the fictional Aveline places in the city-map example are invented for these demos.

- `custom-header.jpg`: https://picsum.photos/id/16/600/300 (the reference example's photo).
- `album.jpg`: https://picsum.photos/id/1016/600/600 (stable landscape instead of the reference's random photo).
- `map-fictional.webp`: AI-generated illustration of the fictional city of Aveline (no text or real
  geography), converted to 1280×720 WebP.
- `InterVariable.woff2`: https://github.com/rsms/inter, under `INTER-LICENSE.txt` (OFL).
- `dm-sans.woff2`: [DM Sans via Fontsource](https://fontsource.org/fonts/dm-sans), under `DM-SANS-LICENSE.txt` (OFL).
- The photographs [lake.webp](https://images.unsplash.com/photo-1501785888041-af3ef285b470),
  [boathouse.webp](https://images.unsplash.com/photo-1470770841072-f978cf4d019e), and
  [pizza.webp](https://images.unsplash.com/photo-1574071318508-1cdbab80d002) are from
  [Unsplash](https://unsplash.com/license). The itinerary is sample data.
- `afterglow.svg` is original artwork for the simulated music player.
- `orbit.webp` is original artwork for the movie ticket showcase.

The gallery covers all 16 [interactive examples](https://temzasse.github.io/react-modal-sheet/examples/)
plus a travel planner, pizza customizer and movie seat picker. These demos keep selections
on the page and never submit orders or reservations.
The Shadow DOM example loads the package stylesheet inside its own shadow root. The stacked
example manages focus and dismissal across four sheets. Music controls simulate playback,
and forms and recipient selections stay on the current page.

Run `bun run dev` and open `/tests/examples.html` on the demo server to check the gallery, app flows,
snap controls, shadow root, and stacked sheets. Nuxt DevTools is opt-in with
`NUXT_DEVTOOLS=true bun run dev` because its launcher can obscure low snap points.
