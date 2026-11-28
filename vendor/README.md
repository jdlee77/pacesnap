# Vendored libraries

These files are unmodified copies of the npm packages listed below. They are self-hosted so that the app makes no third-party requests and can run under a `script-src 'self'` Content-Security-Policy. `app.js` loads them the first time a PDF is exported.

| File | Package | License |
| --- | --- | --- |
| `jspdf.umd.min.js` | [jspdf](https://www.npmjs.com/package/jspdf) 4.2.1, `dist/jspdf.umd.min.js` | MIT, `jspdf.LICENSE.txt` |
| `jspdf.plugin.autotable.min.js` | [jspdf-autotable](https://www.npmjs.com/package/jspdf-autotable) 5.0.9, `dist/jspdf.plugin.autotable.min.js` | MIT, `jspdf-autotable.LICENSE.txt` |

SHA-256 of each file as published:

```
e6551fcdc32f09d6853b2c5126d18d01d9447e0da618a41a11ebeee0f6c20d54  jspdf.umd.min.js
83dd8e5ae29436bd3d3ef4f4a915125b3951264994c25de0359d3fbd105abe15  jspdf.plugin.autotable.min.js
```

To upgrade, run `npm pack jspdf@<version> jspdf-autotable@<version>`, copy the same `dist` files and the license files, update this table and the hashes, and then export each PDF type (shared plan, planning report, all plans, partner directory) and check the output.

`jspdf.umd.min.js` ends with a `sourceMappingURL` comment pointing to a map file that is not shipped. Browsers only request it when developer tools are open, and a 404 there is harmless.
