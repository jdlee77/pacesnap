# Fonts

Self-hosted WOFF2 files, so the page makes no requests to Google Fonts. The `@font-face` rules are at the top of `styles.css`.

| Family | Weights | Files (unmodified) | License |
| --- | --- | --- | --- |
| Barlow Condensed | 600, 700 | Google Fonts v13, via [@fontsource/barlow-condensed](https://www.npmjs.com/package/@fontsource/barlow-condensed) 5.3.0 | SIL OFL 1.1, `barlow-condensed.OFL.txt` (from [jpt/barlow](https://github.com/jpt/barlow/blob/main/OFL.txt)) |
| IBM Plex Sans | 400, 500, 600 | Google Fonts v23 static instances, via [@fontsource/ibm-plex-sans](https://www.npmjs.com/package/@fontsource/ibm-plex-sans) 5.3.0 | SIL OFL 1.1 with Reserved Font Name "Plex", `ibm-plex-sans.OFL.txt` (from [IBM/plex](https://github.com/IBM/plex/blob/master/LICENSE.txt)) |
| IBM Plex Mono | 500 | Google Fonts v20, via [@fontsource/ibm-plex-mono](https://www.npmjs.com/package/@fontsource/ibm-plex-mono) 5.3.0 | SIL OFL 1.1 with Reserved Font Name "Plex", `ibm-plex-mono.OFL.txt` (from [IBM/plex](https://github.com/IBM/plex/blob/master/LICENSE.txt)) |

Every WOFF2 file here is byte-identical to the file Google Fonts serves for that family, weight and subset (checked on 2026-11-27). This project does not subset, instance or otherwise modify the fonts. The licence files are the upstream projects' own `OFL.txt`/`LICENSE.txt`, byte for byte. Fontsource's generated copies left out IBM's Reserved Font Name line. `.gitattributes` keeps git from changing their line endings.

If you replace a font file, take it unmodified from the same source, or follow the OFL rules for Modified Versions. In particular, a modified IBM Plex file may not use the name "Plex" without IBM's written permission.

Only the `latin` and `latin-ext` subsets are included. Each has a `unicode-range`, so a browser downloads `latin-ext` only when the page shows a character from it. Characters outside both subsets fall back to the system fonts listed in the `--f-*` variables.
