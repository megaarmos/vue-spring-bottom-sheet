# Example assets and attribution

The gallery, example layouts, and sample album/contact/place data are adapted from
[React Modal Sheet](https://github.com/Temzasse/react-modal-sheet), copyright
2020 Teemu Taskula, under the included `REACT-MODAL-SHEET-LICENSE.txt` (MIT).

- `custom-header.jpg`: https://picsum.photos/id/16/600/300 (the reference example's photo).
- `album.jpg`: https://picsum.photos/id/1016/600/600 (stable landscape instead of the reference's random photo).
- `map.jpeg`: the reference's illustrative map background, from
  `example/src/components/apple-maps/map-bg.jpeg` in that repository. This is a static demo image, not live map data.
- `InterVariable.woff2`: https://github.com/rsms/inter, under `INTER-LICENSE.txt` (OFL).

The gallery covers all 16 [interactive examples](https://temzasse.github.io/react-modal-sheet/examples/).
The Shadow DOM example loads the package stylesheet inside its own shadow root. The stacked
example manages focus and dismissal across four sheets. Music controls simulate playback,
and forms and recipient selections stay on the current page.

Run `bun run dev` and open `/tests/examples.html` on the demo server to check the gallery,
snap controls, shadow root, and stacked sheets. Nuxt DevTools is opt-in with
`NUXT_DEVTOOLS=true bun run dev` because its launcher can obscure low snap points.
