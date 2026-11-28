/* B1-B3, B7: ladders after kit changes, guided-setup gap text, the contacts-off CSV, local dates. */
const app=(o={})=>boot({store:{'pace-snap-onb':'1'},...o});
test('B1: removing a kit item empties its rung on a customized ladder and drops it from every export',()=>{const a=app();
 a.run(`S.inv=dict();['firstnet','vz','inreach','runner'].forEach(x=>S.inv[x]=true);render();CHG.swap({dataset:{i:'0'},value:'vz'})`);
 assert.ok(a.run(`ladderIds(curTab()).includes('inreach')`));a.run(`(S.contact[curTab()]=S.contact[curTab()]||dict()).inreach='IR-1234'`);
 a.run(`ACT.inv({id:'inreach'})`);
 assert.ok(!a.run(`ladderIds(curTab()).includes('inreach')`));assert.ok(!a.run(`S.manual[curTab()].includes('inreach')`));
 assert.ok(!a.run('planText()').includes('inReach'));assert.ok(!a.run('buildCSV(true)').includes('inReach'));
 assert.ok(!a.html('plan').includes('value="inreach" selected'))});
test('B1: a customized ladder loaded with an asset that is not in the kit does not show it',()=>{const a=app();
 a.run(`S.inv=dict();['firstnet','vz'].forEach(x=>S.inv[x]=true);S.manual[S.fns[0].id]=['firstnet','vz','inreach',''];render()`);
 assert.deepEqual(Array.from(a.run(`ladderIds(S.fns[0].id)`)),['firstnet','vz','','']);assert.ok(!a.run('planText()').includes('inReach'))});
test('B1: the guided setup kit toggle also cleans customized ladders',()=>{const a=app();
 a.run(`S.inv=dict();['firstnet','vz','inreach'].forEach(x=>S.inv[x]=true);render();S.manual[curTab()]=['firstnet','vz','inreach',''];ACT.wzInv({id:'inreach'})`);
 assert.ok(!a.run(`S.manual[curTab()].includes('inreach')`));assert.ok(!a.run(`'inreach' in S.inv`))});
test('B2: guided setup step 6 explains the gap in words, not [object Object]',()=>{const a=app();
 a.run(`S.inv=dict();S.inv.firstnet=true;S.inv.vz=true;render();ONB=5`);const h=a.run('wzBody()');
 assert.ok(!h.includes('[object Object]'));assert.ok(h.includes('This ladder is still lost in'))});
const SECRET={who:'Jon Doe KF7ABC',base:'Salem OR 97301',by:'Pat Planner',ro:'Neighbor EOC 555-0100',contact:'503-555-1212',owner:'Sgt Smith',mode:'Voice on 146.520',sched:'Net 0800 on 3.975',trig:'Call 503-555-7777 first',tested:'2026-11-01 w/ Bob',note:'cell 503-555-9999',fn:'Jons wife reaches me',item:'Jons hotspot'};
function secretPlan(tier){const a=app();a.run(`TIER='${tier}';loadState();loadSample();const f=activeFns()[0];
 S.who=${JSON.stringify(SECRET.who)};S.base=${JSON.stringify(SECRET.base)};S.by=${JSON.stringify(SECRET.by)};f.ro=${JSON.stringify(SECRET.ro)};f.name=${JSON.stringify(SECRET.fn)};
 const id=ladderIds(f.id)[0];S.contact[f.id][id]=${JSON.stringify(SECRET.contact)};if(T().owner)S.owner[f.id][id]=${JSON.stringify(SECRET.owner)};
 (S.mode[f.id]=S.mode[f.id]||dict())[id]=${JSON.stringify(SECRET.mode)};S.mon[f.id][id]={m:'sched',sched:${JSON.stringify(SECRET.sched)}};
 (S.trig[f.id]=S.trig[f.id]||dict())[0]=${JSON.stringify(SECRET.trig)};S.tested[f.id][id]=${JSON.stringify(SECRET.tested)};S.alts[0].note=${JSON.stringify(SECRET.note)};
 S.custom.push({id:'xcust',g:'Mine',name:${JSON.stringify(SECRET.item)},path:['geo'],cond:[],r:[2,2,2,2],bw:3,m:'',note:''});S.inv.xcust=true;S.alts.push({id:'xcust',contact:'',note:''});render()`);return a}
for(const tier of ['personal','state'])test(`B3: contacts-off CSV has no names, contacts or free text (${tier})`,()=>{const a=secretPlan(tier);
 const csv=a.run('buildCSV(false)');for(const [k,v] of Object.entries(SECRET))if(!(k==='ro'&&tier==='personal')&&!(k==='owner'&&tier==='personal'))assert.ok(!csv.includes(v),k+' leaked: '+v);
 assert.ok(csv.includes('(withheld)'));assert.ok(csv.includes('Custom function 1'));assert.ok(csv.includes('Custom item'));
 const on=a.run('buildCSV(true)');for(const k of ['who','contact','note','fn','item','sched','trig'])assert.ok(on.includes(SECRET[k]),k+' missing with contacts on')});
test('B3: contacts-off CSV file name has no plan name',()=>{const a=secretPlan('personal');a.run(`CSVC=false`);a.click({act:'csv'});
 const d=a.downloads().pop();assert.match(d.name,/^PACE-Snap-Personal-\d{4}-\d{2}-\d{2}\.csv$/);a.run('CSVC=true');a.click({act:'csv'});assert.ok(a.downloads().pop().name.includes('Jon-Doe'))});
test('B7: dates are local, not UTC (8 pm Pacific on 27 Nov is still the 27th)',()=>{process.env.TZ='America/Los_Angeles';
 try{const a=app({now:Date.UTC(2026,10,28,4,0,0)});a.run('loadSample()');assert.equal(a.run('localDate()'),'2026-11-27');
  assert.ok(a.run('planText()').includes('Updated 2026-11-27'));assert.ok(a.run('buildCSV(false)').includes(',2026-11-27,'));assert.equal(a.run('ppToday()'),'2026-11-27')}
 finally{delete process.env.TZ}});
