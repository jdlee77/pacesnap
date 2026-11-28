/* Baseline: the app boots, renders and builds every sample plan and export without throwing. */
const TIERS=['personal','unit','agency','state','region'];
test('boots on a fresh browser and opens guided setup',()=>{const a=boot();assert.equal(a.run('TIER'),'personal');assert.equal(a.els.onb.hidden,false);assert.deepEqual(a.errors,[])});
for(const k of TIERS)test(`sample plan renders and exports: ${k}`,()=>{const a=boot({store:{'pace-snap-onb':'1'}});
 a.run(`TIER='${k}';loadState();loadSample()`);assert.ok(a.html('plan').includes('rung'));
 assert.ok(a.run('planText()').includes('HOW TO REACH'));assert.ok(a.run('buildCSV(true)').startsWith('\ufeffschema'));assert.deepEqual(a.errors,[])});
