/* A1-A3: save failures, plan versioning and migration, two tabs. */
const FIX=require('fs').readFileSync(require('path').join(__dirname,'fixtures','save-v5-f1e74d1.json'),'utf8');
const KEY='pace-snap-v5-personal';
test('A1: a failing write shows the banner, and it clears once writes succeed',()=>{let full=false;
 const a=boot({store:{'pace-snap-onb':'1'},quota:k=>full&&k.startsWith('pace-snap-v5')});
 full=true;a.fire('input',{dataset:{bind:'who'},value:'Pat'});
 assert.equal(a.run("$('savewarn').hidden"),false);assert.ok(a.els.savewarn.innerHTML.includes('not being saved'));
 full=false;a.fire('input',{dataset:{bind:'who'},value:'Pat B'});
 assert.equal(a.run("$('savewarn').hidden"),true);assert.equal(JSON.parse(a.store[KEY]).who,'Pat B')});
test('A1: importing partners past the size threshold warns',()=>{const a=boot({store:{'pace-snap-onb':'1','pace-snap-filler':'x'.repeat(3.1e6)}});
 a.run(`TIER='agency';loadState();render()`);
 const H='schema,exported,review_by,status,organization,plan_level,location,address,rung,method,contact_24_7,monitoring,answered_by,can_authorize,verification,capabilities,notes';
 a.run(`ppImport([${JSON.stringify(H+'\npace-snap-responder-1,2026-01-01,2027-01-01,ready,Acme,Company,(all locations),A,Primary,Line,555,24/7,SOC,,cb,,')}])`);
 a.flush();assert.ok((a.els.toast.textContent+a.els.toast.innerHTML).includes('nearly full'),(a.els.toast.textContent+a.els.toast.innerHTML))});
test('A2: every stored plan carries its format version and revision',()=>{const a=boot({store:{'pace-snap-onb':'1'}});a.fire('input',{dataset:{bind:'who'},value:'x'});
 const p=JSON.parse(a.store[KEY]);assert.equal(p.v,5);assert.ok(p.rev>=1);assert.ok(a.store[KEY].startsWith('{"rev":'))});
test('A2: a save file from a newer version is refused and nothing is stored',()=>{const a=boot({store:{'pace-snap-onb':'1'}});const before=a.store[KEY];
 a.run(`loadFromText(${JSON.stringify(JSON.stringify({app:'pace-snap',version:99,tier:'personal',plans:{personal:{who:'future'}}}))})`);
 assert.ok((a.els.toast.textContent+a.els.toast.innerHTML).includes('newer version'));assert.equal(a.store[KEY],before)});
test('A2: a stored plan from a newer version opens the recovery screen instead of being overwritten',()=>{const raw=JSON.stringify({rev:3,v:99,who:'future'});
 const a=boot({store:{'pace-snap-onb':'1',[KEY]:raw}});assert.ok(a.html('head').includes("couldn't be opened"));assert.equal(a.store[KEY],raw)});
test('A2: a v5 save file from f1e74d1 loads unchanged',()=>{const a=boot({store:{'pace-snap-onb':'1'}});const o=JSON.parse(FIX);
 a.run(`loadFromText(${JSON.stringify(FIX)})`);
 for(const k of ['personal','agency']){const p=JSON.parse(a.store['pace-snap-v5-'+k]),q=o.plans[k];
  for(const f of ['who','base','by','sample'])assert.deepEqual(p[f],q[f],k+' '+f);
  for(const f of ['inv','contact','owner','mon','tested','manual','rate','alts','custom','attest'])assert.deepEqual(p[f],q[f],k+' '+f);
  /* partner rungs gain an empty next field when normalized */
  assert.deepEqual(p.partners.map(x=>({...x,rungs:x.rungs.map(({next,...r})=>r)})),q.partners||[],k+' partners');
  assert.deepEqual(p.fns.map(f=>[f.id,f.name,f.on,f.rto||'']),q.fns.map(f=>[f.id,f.name,f.on,f.rto||'']),k+' fns')}
 a.run("ACT.tier({id:'personal'})");assert.ok(a.run('planText()').includes('sat 555-0199'))});
test('A3: an edit in one tab shows up in the other, without writing it back',()=>{const store={'pace-snap-onb':'1'};const A=boot({store}),B=boot({store});
 A.fire('input',{dataset:{bind:'who'},value:'From A'});const raw=store[KEY];
 B.storageEvent(KEY,raw);assert.equal(B.run('S.who'),'From A');assert.equal(store[KEY],raw,'B must not rewrite on receipt');
 B.fire('input',{dataset:{bind:'base'},value:'From B'});const p=JSON.parse(store[KEY]);assert.equal(p.who,'From A');assert.equal(p.base,'From B')});
test('A3: a tab that missed the update refuses to overwrite and shows the newer plan',()=>{const store={'pace-snap-onb':'1'};const A=boot({store}),B=boot({store});
 A.fire('input',{dataset:{bind:'who'},value:'Edit in A'}); /* B never hears about it */
 B.fire('input',{dataset:{bind:'base'},value:'Stale B'});
 assert.equal(JSON.parse(store[KEY]).who,'Edit in A');assert.equal(B.run('S.who'),'Edit in A');assert.ok((B.els.toast.textContent+B.els.toast.innerHTML).includes('another tab'))});
test('A3: switching tier is remembered for the next visit',()=>{const store={'pace-snap-onb':'1'};const A=boot({store});A.run(`ACT.tier({id:'state'})`);assert.equal(store['pace-snap-tier'],'state');
 const B=boot({store});assert.equal(B.run('TIER'),'state')});
