/* B4: PDF text normalization and the embedded font. The page layout (B10) is checked visually with Playwright. */
const fs=require('fs'),path=require('path');
const FONT=fs.readFileSync(path.join(__dirname,'..','vendor','pdf-font.js'),'utf8');
const fakeDoc='({addFileToVFS(){},addFont(){}})';
test('B4: with the embedded font, Latin Extended and Vietnamese print; dash and space variants become ASCII',()=>{const a=boot();a.run(FONT);a.run(`pdfFont(${fakeDoc});PDF_MISS.clear()`);
 assert.equal(a.run('PF'),'NotoSans');assert.equal(a.run(`pdfSafe('503\u2011555\u20110100')`),'503-555-0100');
 assert.equal(a.run(`pdfSafe('Łukasz Nguyễn, €5, Łódź')`),'Łukasz Nguyễn, €5, Łódź');assert.equal(a.run(`pdfSafe('a\u00a0b\u202fc\u200bd')`),'a b cd');
 assert.equal(a.run('PDF_MISS.size'),0)});
test('B4: characters the font lacks print as "?" and are listed for the warning',()=>{const a=boot();a.run(FONT);a.run(`pdfFont(${fakeDoc});PDF_MISS.clear()`);
 assert.equal(a.run(`pdfSafe('東京 office')`),'?? office');assert.ok(a.run('pdfMissNote()').includes('東 京'))});
test('B4: without the font file, Helvetica still prints Latin-1 and flags the rest',()=>{const a=boot();a.run(`pdfFont(${fakeDoc});PDF_MISS.clear()`);
 assert.equal(a.run('PF'),'helvetica');assert.equal(a.run(`pdfSafe('Café Łukasz')`),'Café ?ukasz');assert.ok(a.run('pdfMissNote()').includes('Ł'))});
test('B4: the font file covers both weights and declares its ranges',()=>{const a=boot();a.run(FONT);const F=a.run('window.PACE_PDF_FONT');
 assert.equal(F.family,'NotoSans');assert.ok(F.regular.length>100000&&F.bold.length>100000);assert.ok(F.ranges.some(([x,y])=>x<=0x1EC5&&y>=0x1EC5),'ễ missing')});
