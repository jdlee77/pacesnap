/* Rebuilds vendor/pdf-font.js (the PDF font). Not loaded by the app. Run in an empty folder outside the repo:
     npm install subset-font@2.9.0 harfbuzzjs
     curl -L -o NotoSans.ttf "https://github.com/google/fonts/raw/main/ofl/notosans/NotoSans%5Bwdth,wght%5D.ttf"
     node <repo>/scripts/build-pdf-font.js NotoSans.ttf <repo>/vendor/pdf-font.js
   Pins the variable font to wght 400 and 700 (wdth 100), subsets both to the ranges below as static TrueType (jsPDF
   cannot read WOFF2 or variable fonts) and writes them base64-encoded with the code points both weights contain. */
/* Packages resolve from the folder you run it in (where you ran npm install), not from this file's folder. */
const fs=require('fs'),{createRequire}=require('module'),{pathToFileURL}=require('url'),req=createRequire(process.cwd()+'/'),subset=req('subset-font');
const R=[[0x20,0x7E],[0xA0,0x24F],[0x2B0,0x2FF],[0x300,0x36F],[0x1E00,0x1EFF],[0x2000,0x206F],[0x20A0,0x20CF],[0x2100,0x214F],[0x2212,0x2212]];
const [src,out]=process.argv.slice(2);let text='';for(const [a,b] of R)for(let c=a;c<=b;c++)text+=String.fromCodePoint(c);
(async()=>{const f=fs.readFileSync(src),hb=await import(pathToFileURL(req.resolve('harfbuzzjs')).href),t={},cp={};
 for(const [w,wght] of [['regular',400],['bold',700]]){t[w]=await subset(f,text,{targetFormat:'truetype',variationAxes:{wght,wdth:100}});cp[w]=new Set(new hb.Face(new hb.Blob(t[w]),0).collectUnicodes())}
 const both=[...cp.regular].filter(c=>cp.bold.has(c)).sort((a,b)=>a-b),ranges=[];for(const c of both){const l=ranges[ranges.length-1];if(l&&l[1]===c-1)l[1]=c;else ranges.push([c,c])}
 fs.writeFileSync(out,'/* Noto Sans Regular and Bold for PDF export, subset to Latin, Latin-1, Latin Extended-A/B and Additional (Vietnamese),\n   IPA/modifier letters, combining marks, general punctuation, currency and letterlike symbols. Built from Google Fonts\n   NotoSans[wdth,wght].ttf (wght 400/700, wdth 100) with subset-font 2.9.0; see vendor/README.md.\n   Copyright 2022 The Noto Project Authors. SIL Open Font License 1.1, see NotoSans.OFL.txt.\n   ranges: the code points both weights contain; app.js prints anything else as "?". */\n'+
  `window.PACE_PDF_FONT={family:"NotoSans",ranges:${JSON.stringify(ranges)},\nregular:"${t.regular.toString('base64')}",\nbold:"${t.bold.toString('base64')}"};\n`)})();
