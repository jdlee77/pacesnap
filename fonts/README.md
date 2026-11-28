# Fonts

Self-hosted WOFF2 files, so the page makes no requests to Google Fonts. The `@font-face` rules are at the top of `styles.css`.

| Family | Weights | Source | License |
| --- | --- | --- | --- |
| Barlow Condensed | 600, 700 | [@fontsource/barlow-condensed](https://www.npmjs.com/package/@fontsource/barlow-condensed) 5.3.0 | SIL OFL 1.1, `barlow-condensed.OFL.txt` |
| IBM Plex Sans | 400, 500, 600 | [@fontsource/ibm-plex-sans](https://www.npmjs.com/package/@fontsource/ibm-plex-sans) 5.3.0 | SIL OFL 1.1, `ibm-plex-sans.OFL.txt` |
| IBM Plex Mono | 500 | [@fontsource/ibm-plex-mono](https://www.npmjs.com/package/@fontsource/ibm-plex-mono) 5.3.0 | SIL OFL 1.1, `ibm-plex-mono.OFL.txt` |

Only the `latin` and `latin-ext` subsets are included. Each has a `unicode-range`, so a browser downloads `latin-ext` only when the page shows a character from it. Characters outside both subsets fall back to the system fonts listed in the `--f-*` variables.
