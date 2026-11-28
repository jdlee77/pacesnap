/* Test runner: node tests/run.js [filter]. Loads every tests/*.test.js; each file calls test(name, fn). */
'use strict';
const fs=require('fs'),path=require('path'),assert=require('assert');
const T=[];global.test=(name,fn)=>T.push({name,fn});global.assert=assert;global.boot=require('./harness').boot;
const filter=process.argv[2]||'';
for(const f of fs.readdirSync(__dirname).filter(f=>f.endsWith('.test.js')).sort())require(path.join(__dirname,f));
(async()=>{let pass=0,fail=0;
 for(const t of T){if(filter&&!t.name.includes(filter))continue;
  try{await t.fn();pass++;console.log('  ok   '+t.name)}catch(e){fail++;console.log('  FAIL '+t.name+'\n       '+String(e&&e.stack||e).split('\n').slice(0,4).join('\n       '))}}
 console.log(`\n${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
