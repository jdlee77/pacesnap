# Vendored libraries

These files are unmodified copies of the npm packages listed below. They are self-hosted so that the app makes no third-party requests and can run under a `script-src 'self'` Content-Security-Policy. `app.js` loads them the first time a PDF is exported.

| File | Package | License |
| --- | --- | --- |
| `jspdf.umd.min.js` | [jspdf](https://www.npmjs.com/package/jspdf) 4.2.1, `dist/jspdf.umd.min.js` | MIT, `jspdf.LICENSE.txt` |
| `jspdf.plugin.autotable.min.js` | [jspdf-autotable](https://www.npmjs.com/package/jspdf-autotable) 5.0.9, `dist/jspdf.plugin.autotable.min.js` | MIT, `jspdf-autotable.LICENSE.txt` |
| `pdf-font.js` | Noto Sans Regular and Bold, **subset** (see below), from [google/fonts](https://github.com/google/fonts/tree/main/ofl/notosans) `NotoSans[wdth,wght].ttf` | SIL OFL 1.1, `NotoSans.OFL.txt` |

SHA-256 of each file (the jsPDF files as published):

```
e6551fcdc32f09d6853b2c5126d18d01d9447e0da618a41a11ebeee0f6c20d54  jspdf.umd.min.js
83dd8e5ae29436bd3d3ef4f4a915125b3951264994c25de0359d3fbd105abe15  jspdf.plugin.autotable.min.js
43db798c98759125d2c2ae3f81f5cc210c7d14ecaeae6efa4a06bd68f283f3d1  pdf-font.js
bfb7bb691513f12e734dc346c03a03f784912432d7e3fa8e56efcf906fe86b3d  NotoSans[wdth,wght].ttf (source, not shipped)
```

To upgrade, run `npm pack jspdf@<version> jspdf-autotable@<version>`, copy the same `dist` files and the license files, update this table and the hashes, and then export each PDF type (shared plan, planning report, all plans, partner directory) and check the output.

`jspdf.umd.min.js` ends with a `sourceMappingURL` comment pointing to a map file that is not shipped. Browsers only request it when developer tools are open, and a 404 there is harmless.

## PDF font

`pdf-font.js` lets the PDFs print names and contacts outside Latin-1, such as Ł, ễ and €, and non-breaking hyphens. It holds Noto Sans Regular and Bold as static TrueType, pinned from the variable font (wght 400 and 700, wdth 100) and subset to Basic Latin, Latin-1, Latin Extended-A, Latin Extended-B, IPA and modifier letters, combining marks, Latin Extended Additional (Vietnamese), general punctuation, currency and letterlike symbols: 1,200 code points, about 150 KB per weight. Noto Sans was chosen because its license has no Reserved Font Name, so a subset can keep its name. Upstream IBM Plex releases reserve the name "Plex", which would require renaming a subset. `app.js` loads the file on the first PDF export, after jsPDF. If it fails to load, PDFs fall back to Helvetica (Latin-1 only). Characters the font lacks print as "?", and the export toast lists them. To rebuild it or change the ranges, follow the steps at the top of `scripts/build-pdf-font.js`. The script is a maintainer tool and is not served with the app. Rebuilding from the source font whose hash is listed above gives a byte-identical `pdf-font.js`.
