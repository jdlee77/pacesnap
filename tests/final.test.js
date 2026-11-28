/* Final QA fixes (.audit/qa-final.md): N1 matrix widths, N2 header fit, N4 labels, N5 retry, N6 focus, N7 file names. */
const app=(o={})=>boot({store:{'pace-snap-onb':'1'},...o});
/* A stand-in jsPDF that records autoTable calls; text width is 4 pt per character. */
const FAKE=`(()=>{const calls=[];const doc=new Proxy({},{get:(t,p)=>p==='autoTable'?(o=>{calls.push(o);doc.lastAutoTable={finalY:(o.startY||0)+40}})
 :p==='lastAutoTable'?(t.lastAutoTable||{finalY:100}):p==='getNumberOfPages'?()=>1:p==='getTextWidth'?(s=>String(s).length*4):p==='splitTextToSize'?(s=>[String(s)])
 :p==='GState'?function(){}:p==='__calls'?calls:p==='addFileToVFS'?undefined:p in t?t[p]:()=>doc,set:(t,p,v)=>{t[p]=v;return true}});
 window.jspdf={jsPDF:function(){return doc}};return doc})()`;
test('N1: the planning-report matrix gives the four rung columns fixed widths',()=>{const a=app();a.run(`TIER='state';loadState();loadSample()`);
 const f=a.run('activeFns()[0].id');a.run(`S.contact['${f}'][ladderIds('${f}')[0]]='https://teams.microsoft.com/l/meetup-join/'+'x'.repeat(160)`);
 a.run(`var __d=${FAKE};frame(()=>buildPDF())`);const m=a.run('__d.__calls').find(c=>c.head&&c.head[0][0]==='Function');const CW=612-80;
 for(const i of [1,2,3,4])assert.equal(m.columnStyles[i].cellWidth,(CW-96)/4);assert.equal(m.columnStyles[0].cellWidth,96);
 const st=a.run('__d.__calls').find(c=>c.head&&c.head[0][0]==='Scenario');assert.ok(st.columnStyles[1]&&st.columnStyles[1].cellWidth>0,'stress-test columns fixed')});
test('N1: partner directory tables have no auto-width columns',()=>{const a=app();a.run(`TIER='agency';loadState();loadSample();var __d=${FAKE};buildPPPDF()`);
 const t=a.run('__d.__calls').find(c=>c.head&&c.head[0][1]==='24/7 contact');for(const i of [0,1,2,3,4])assert.ok(t.columnStyles[i].cellWidth>0,'col '+i);
 const s=a.run('__d.__calls').find(c=>c.head&&c.head[0][0]==='Site');for(const i of [0,1,2,3])assert.ok(s.columnStyles[i].cellWidth>0,'site col '+i)});
test('N2: running headers are cut to fit with "..."',()=>{const a=app();const out=a.run(`pdfFit({getTextWidth:s=>s.length*4},'HOW TO REACH | '+'A'.repeat(200),300)`);
 assert.ok(out.length*4<=300);assert.ok(out.endsWith('...'));assert.equal(a.run(`pdfFit({getTextWidth:s=>s.length*4},'short',300)`),'short')});
test('N4: each scrolling table has its own name, and the guided-setup body is focusable',()=>{const a=app();a.run(`TIER='agency';loadState();loadSample()`);
 const labels=['matrix','drill','ready','partners'].flatMap(id=>[...a.html(id).matchAll(/class="tw" tabindex="0" role="region" aria-label="([^"]+)"/g)].map(m=>m[1]));
 assert.ok(labels.length>=5);assert.equal(new Set(labels).size,labels.length,labels.join(' | '));a.run('onbOpen()');assert.ok(a.html('onbC').includes('id="onbB" tabindex="0"'))});
test('N5: a stalled PDF engine script is removed, and a second failure suggests reloading',async()=>{const removed=[];const a=app({onScript:s=>{s.remove=()=>removed.push(s.src)}});a.run('loadSample()');
 for(let n=0;n<2;n++){const p=a.run('exportPDF')({textContent:'x',dataset:{}},'shared');const t=a.timers.find(t=>t.ms===15000);a.timers.splice(a.timers.indexOf(t),1);t.fn();await p}
 assert.equal(removed.length,2);assert.ok(a.els.toast.innerHTML.includes('Reload the page'))});
test('N6: after Undo and after Start over, focus moves to the plan heading',()=>{const a=app();a.run('loadSample();ACT.clearKit()');a.click({act:'undo'});assert.equal(a.run('document.activeElement&&document.activeElement.id'),'planh');
 a.run('document.activeElement=null;ACT.reset();ACT.reset()');assert.equal(a.run('document.activeElement&&document.activeElement.id'),'planh')});
test('N7: file names keep accented letters as plain ASCII',()=>{const a=app();
 for(const [i,o] of [['Zoë Łukasz Nguyễn','Zoe-Lukasz-Nguyen'],['Straße Øst Đà Nẵng','Strasse-Ost-Da-Nang'],['Ærø – Œuvre','AEro-OEuvre'],['東京','plan'],['','plan']])assert.equal(a.run(`slug(${JSON.stringify(i)})`),o);
 a.run(`S.who='Zoë Łukasz';CSVC=true`);a.click({act:'csv'});assert.match(a.downloads().pop().name,/Zoe-Lukasz/)});
