/* A4-A8: undo and confirmations, erase all, partner identity and import strictness, deletes. */
const app=(o={})=>boot({store:{'pace-snap-onb':'1'},...o});
const H='schema,exported,review_by,status,organization,plan_level,location,address,rung,method,contact_24_7,monitoring,answered_by,can_authorize,verification,capabilities,notes';
const row=(org,rung,contact,o={})=>[o.schema||'pace-snap-responder-1','2026-01-01',o.review??'2027-01-01',o.status||'ready',org,'Company','(all locations)','Addr',rung,o.method??'Line',contact,'24/7','SOC','','callback','',''].map(v=>/[",]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v).join(',');
const csv=(...rows)=>[H,...rows].join('\n');
const agency=()=>{const a=app();a.run(`TIER='agency';loadState();render()`);return a};
const imp=(a,...files)=>a.run(`ppImport(${JSON.stringify(files)})`);
const orgs=a=>Array.from(a.run('S.partners.map(p=>p.org)'));
for(const [name,act,setup] of [
 ['Start over',`ACT.reset();ACT.reset()`,''],['Clear kit',`ACT.clearKit()`,''],['Clear sample',`ACT.clearSample()`,''],
 ['Load sample',`ACT.sample();ACT.sample()`,`S.sample=false;S.who='Mine';`],['Remove function',`ACT.fnDel({idx:String(S.fns.length-1)})`,`S.fns.push({id:'fz',name:'Extra',type:'any',on:true,custom:true,pri:2,rto:''});render();`],
 ['Remove item',`ACT.delAsset({id:'xz'})`,`S.custom.push({id:'xz',g:'Mine',name:'Z',path:['geo'],cond:[],r:[2,2,2,2],bw:3,m:'',note:''});S.inv.xz=true;render();`],
 ['Remove partner',`ACT.ppDel({k:ppKey(S.partners[0].org)});ACT.ppDel({k:ppKey(S.partners[0].org)})`,'']])
 test(`A4: ${name} can be undone once`,()=>{const a=agency();a.run('loadSample()');a.run(setup);a.run('save()');const before=a.run('bodyOf(cleanPlan(TIER,JSON.parse(JSON.stringify(S))))');
  a.run(act);assert.notEqual(a.run('bodyOf(cleanPlan(TIER,JSON.parse(JSON.stringify(S))))'),before,'action changed nothing');assert.ok(a.html('toast').includes('data-act="undo"'),'no undo button');
  a.click({act:'undo'});assert.equal(a.run('bodyOf(cleanPlan(TIER,JSON.parse(JSON.stringify(S))))'),before);a.click({act:'undo'});assert.equal(a.run('bodyOf(cleanPlan(TIER,JSON.parse(JSON.stringify(S))))'),before)});
test('A4: Start over keeps the partner directory',()=>{const a=agency();imp(a,csv(row('Acme','Primary','555')));a.run(`S.who='Me';ACT.reset();ACT.reset()`);
 assert.equal(a.run('S.who'),'');assert.deepEqual(orgs(a),['Acme'])});
test('A4: Load sample asks first when only partners exist, and keeps them',()=>{const a=agency();imp(a,csv(row('Acme','Primary','555')));
 a.run('ACT.sample()');assert.equal(a.run('S.sample'),false,'loaded without asking');a.run('ACT.sample()');assert.equal(a.run('S.sample'),true);assert.deepEqual(orgs(a),['Acme'])});
test('A4: guided-setup sample asks first when there is a plan',()=>{const a=app();a.run(`S.who='Me';onbOpen();ONB=0;wzRender()`);
 a.run('ACT.wzSample()');assert.equal(a.run('S.sample'),false);assert.ok(a.html('onbC').includes('Click again'));a.run('ACT.wzSample()');assert.equal(a.run('S.sample'),true)});
test('A4: Load progress over existing plans asks first, names them, and Cancel changes nothing',()=>{const a=agency();a.run(`S.who='Mine';save()`);const before=a.store['pace-snap-v5-agency'];
 const file=JSON.stringify({app:'pace-snap',version:5,tier:'agency',plans:{agency:{who:'From file'},unit:{who:'U'}}});
 a.run(`loadFromText(${JSON.stringify(file)})`);assert.ok(a.html('head').includes('Replace your Agency plan'),a.html('head').slice(0,300));assert.equal(a.store['pace-snap-v5-agency'],before);
 a.run('ACT.loadCancel()');assert.equal(a.store['pace-snap-v5-agency'],before);
 a.run(`loadFromText(${JSON.stringify(file)})`);a.run('ACT.loadConfirm()');assert.equal(a.run('S.who'),'From file');assert.equal(JSON.parse(a.store['pace-snap-v5-unit']).who,'U');
 a.click({act:'undo'});assert.equal(a.run('S.who'),'Mine');assert.equal(a.store['pace-snap-v5-unit'],undefined)});
test('A4: an armed Remove cannot delete a different partner after the list re-sorts',()=>{const a=agency();imp(a,csv(row('Bravo','Primary','1'),row('Delta','Primary','2')));
 a.run(`ACT.ppDel({k:ppKey('Delta')})`);imp(a,csv(row('Alpha','Primary','3')));
 assert.equal(a.run('PPDEL'),'');a.run(`ACT.ppDel({k:ppKey('Delta')})`);assert.deepEqual(orgs(a),['Alpha','Bravo','Delta'],'one click must not remove')});
test('A4: arming Start over does not carry to another tier',()=>{const a=agency();a.run(`loadSample();ACT.reset();ACT.tier({id:'state'});loadSample();ACT.reset()`);assert.equal(a.run('S.sample'),true)});
test('A5: Erase all data removes every pace-snap key after two clicks',()=>{const a=app();a.run(`loadSample();ACT.tier({id:'agency'});loadSample()`);
 a.run('ACT.eraseAll()');assert.ok(Object.keys(a.store).some(k=>k.startsWith('pace-snap-v5')));a.run('ACT.eraseAll()');
 assert.deepEqual(Object.keys(a.store).filter(k=>k.startsWith('pace-snap')),[]);a.run('render()');assert.deepEqual(Object.keys(a.store).filter(k=>k.startsWith('pace-snap')),[])});
test('A6: companies whose names have no ASCII letters stay separate',()=>{const a=agency();
 imp(a,csv(row('東京電力','Primary','111'),row('Ελληνική','Primary','222'),row('Ελληνική','Alternate','333')));
 assert.deepEqual(orgs(a).sort(),['Ελληνική','東京電力'].sort());assert.equal(a.run(`S.partners.find(p=>p.org==='東京電力').rungs.length`),1);
 imp(a,csv(row('東京電力','Primary','999')));assert.equal(a.run('S.partners.length'),2);assert.equal(a.run(`S.partners.find(p=>p.org==='東京電力').rungs[0].contact`),'999')});
test('A6: near-duplicate names are kept apart and flagged; case and spacing differences merge',()=>{const a=agency();
 imp(a,csv(row('A.B.C. Corp','Primary','1'),row('ABC Corp','Primary','2')));assert.equal(a.run('S.partners.length'),2);assert.ok(a.html('partners').includes('very similar name'));
 imp(a,csv(row('abc  corp','Primary','3')));assert.equal(a.run('S.partners.length'),2);assert.equal(a.run(`S.partners.find(p=>p.org==='abc  corp').rungs[0].contact`),'3')});
test('A7: lowercase rung names and "Ready" status are accepted',()=>{const a=agency();imp(a,csv(row('Acme','primary','1',{status:'Ready'})));
 assert.deepEqual(orgs(a),['Acme']);assert.ok(!a.html('partners').includes('marked this sheet as a draft'))});
test('A7: missing or unreadable review dates and empty sheets are flagged',()=>{const a=agency();
 imp(a,csv(row('NoDate','Primary','1',{review:''}),row('Fuzzy','Primary','1',{review:'next spring'}),row('Empty','Primary','',{method:''}),row('Empty','Alternate','',{method:''})));
 const h=a.html('partners');assert.ok(h.includes('No review-by date'));assert.ok(h.includes('next spring'));assert.ok(h.includes('no contact numbers'));
 assert.equal(a.run(`S.partners.find(p=>p.org==='Empty').rungs.length`),0)});
test('A7: a newer sheet format is reported as newer',()=>{const a=agency();imp(a,csv(row('Acme','Primary','1',{schema:'pace-snap-responder-2'})));assert.ok((a.els.toast.textContent+a.els.toast.innerHTML).includes('newer format'))});
test('A7: the formula guard round-trips, including values that already start with a quote',()=>{const a=agency();
 for(const v of ['=1+1',"'=quoted",'+1 503 555 0100','-x','@who',"''-x",'plain'])assert.equal(a.run(`unguard(parseCSV(csvCell(${JSON.stringify(v)}))[0][0])`),v)});
test('A8: removing a function also removes its contacts from the saved plan',()=>{const a=app();a.run(`loadSample();S.fns.push({id:'fz',name:'Extra',type:'any',on:true,custom:true});render();
 S.contact.fz=dict();S.contact.fz.firstnet='SECRET-555';S.owner.fz=dict();S.mon.fz=dict();S.tested.fz=dict();S.trig.fz=dict();S.cad.fz=dict();S.mode.fz=dict();save()`);
 a.run(`ACT.fnDel({idx:String(S.fns.length-1)})`);const p=a.store['pace-snap-v5-personal'];assert.ok(!p.includes('SECRET-555'));assert.ok(!p.includes('"fz"'))});
test('A8: removing a custom item empties only its rung',()=>{const a=app();a.run(`S.inv=dict();['firstnet','vz','inreach'].forEach(x=>S.inv[x]=true);
 S.custom.push({id:'xz',g:'Mine',name:'Z',path:['geo'],cond:[],r:[2,2,2,2],bw:3,m:'',note:''});S.inv.xz=true;render();S.manual[curTab()]=['vz','firstnet','inreach','xz'];ACT.delAsset({id:'xz'})`);
 assert.deepEqual(Array.from(a.run('S.manual[curTab()]')),['vz','firstnet','inreach',''])});
