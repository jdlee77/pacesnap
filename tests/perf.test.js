/* C1-C3: cached auto-builder, per-frame memo, debounced redraw while typing. */
const REF=`(function(type){ /* the pre-cache auto-builder, kept here as the reference */
 const inv=invList().filter(a=>suits(a,type)).map(a=>({...a,r:effR(a)}));
 const toR=set=>set.map(a=>({a:a.id,r:[...a.r],mon:monDefault(a)}));
 const sc=set=>{const R=toR(order(set));const solo=R.reduce((t,r)=>t+SCEN.filter(s=>drillRungs([r],s,true).ok).length,0);
  return [SCEN.filter(s=>drillRungs(R,s).ok).length,-set.filter(a=>a.r[1]<2||a.r[3]<2).length,Math.min(2,set.filter(a=>T().prefer.includes(a.id)).length),set.some(a=>bw(a)===1)?1:0,Math.min(2,set.filter(a=>bw(a)<=2).length),solo,set.reduce((t,a)=>t+conv(a),0)]};
 for(let k=Math.min(4,inv.length);k>0;k--){const cs=combos(inv,k);if(!cs.length)continue;let best=null,bs=null;cs.forEach(c=>{const s=sc(c);if(!bs||better(s,bs)){best=c;bs=s}});return order(best).map(a=>a.id).join(',')}
 return ''})`;
const app=()=>boot({store:{'pace-snap-onb':'1'}});
test('C2: fast auto-builder picks the same ladders as the reference, every tier and type',()=>{
 let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 for(const k of ['personal','unit','agency','state','region']){const a=app();a.run(`TIER='${k}';loadState();loadSample()`);
  for(let trial=0;trial<6;trial++){
   if(trial>0){const ids=a.run('allAssets().map(x=>x.id)');a.run(`S.inv=dict();S.rate=dict();`);ids.forEach(id=>{if(rnd()<0.55)a.run(`S.inv['${id}']=true`);if(rnd()<0.2)a.run(`S.rate['${id}']=[${[0,0,0,0].map(()=>1+Math.floor(rnd()*3))}]`)})}
   for(const ty of ['any','voice','data','alert'])assert.equal(a.run(`computeAuto('${ty}').ids.join(',')`),a.run(`${REF}('${ty}')`),`${k} trial ${trial} ${ty}`)}}});
test('C1: a second render reuses the auto-built ladders (State sample under 50 ms)',()=>{const a=app();a.run(`TIER='state';loadState();loadSample()`);
 const key=a.run('AUTOKEY');const t0=Date.now();a.run('render()');const ms=Date.now()-t0;assert.equal(a.run('AUTOKEY'),key);assert.ok(ms<50,ms+' ms')});
test('C1: a rating change rebuilds the ladders',()=>{const a=app();a.run(`TIER='state';loadState();loadSample()`);const key=a.run('AUTOKEY');
 a.run(`ACT.rate({id:'firstnet',k:'1',v:'1'})`);assert.notEqual(a.run('AUTOKEY'),key);assert.ok(a.run(`!autoOf(activeFns()[0].id).ids.includes('firstnet')`))});
test('C1: switching tabs or attesting does not rebuild',()=>{const a=app();a.run(`TIER='region';loadState();loadSample()`);const key=a.run('AUTOKEY');
 a.run(`ACT.tab({id:activeFns()[2].id});ACT.attest({k:'acc'})`);assert.equal(a.run('AUTOKEY'),key)});
test('C3: typing saves at once and redraws once after a pause',()=>{const a=app();a.run(`loadSample()`);a.run('var __n=0');a.run(`light=(f=>function(){__n++;return f()})(light)`);
 for(const ch of ['a','ab','abc'])a.fire('input',{dataset:{bind:'who'},value:ch});
 assert.equal(JSON.parse(a.store['pace-snap-v5-personal']).who,'abc');assert.equal(a.run('__n'),0);a.flush();assert.equal(a.run('__n'),1)});
test('C2: view() is memoized only inside a frame',()=>{const a=app();a.run('loadSample()');const f=a.run('activeFns()[0].id');
 assert.ok(a.run(`frame(()=>view('${f}')===view('${f}'))`));assert.ok(a.run(`view('${f}')!==view('${f}')`))});
