/* Runs app.js in a Node vm with a stubbed DOM and localStorage, so the plan engine, persistence and exports can be
   tested without a browser. Each call to boot() is a fresh page load against the given localStorage contents. */
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');
const SRC=fs.readFileSync(path.join(__dirname,'..','app.js'),'utf8');

function boot(opts={}){
 const store=opts.store||{};
 const els={},listeners={doc:{},win:{}},timers=[],downloads=[],errors=[];let tid=0;
 const mkEl=(id,tag='div')=>({id,tagName:tag.toUpperCase(),innerHTML:'',textContent:'',hidden:id==='onb'||id==='onbC'?true:false,value:'',checked:false,disabled:false,scrollTop:0,dataset:{},style:{},
  classList:{_s:new Set(),add(c){this._s.add(c)},remove(c){this._s.delete(c)},contains(c){return this._s.has(c)},toggle(c,on){on===undefined?(this._s.has(c)?this._s.delete(c):this._s.add(c)):on?this._s.add(c):this._s.delete(c)}},
  focus(){doc.activeElement=this},blur(){},select(){},click(){},remove(){},setAttribute(k,v){this[k]=v},getAttribute(k){return this[k]},
  addEventListener(t,fn){(this._l=this._l||{})[t]=(this._l[t]||[]).concat(fn)},
  querySelector(){return mkEl('_q')},querySelectorAll(){return[]},closest(){return null},contains(){return false},appendChild(){}});
 const el=id=>els[id]||(els[id]=mkEl(id));
 const ls={getItem:k=>Object.prototype.hasOwnProperty.call(store,k)?store[k]:null,
  setItem:(k,v)=>{if(opts.quota&&opts.quota(k,v)){const e=new Error('QuotaExceededError');e.name='QuotaExceededError';throw e}store[k]=String(v)},
  removeItem:k=>{delete store[k]},key:i=>Object.keys(store)[i]??null,get length(){return Object.keys(store).length},clear:()=>{for(const k of Object.keys(store))delete store[k]}};
 const doc={activeElement:null,documentElement:{dataset:{}},getElementById:el,head:{appendChild(s){if(opts.onScript)opts.onScript(s)}},body:{appendChild(){}},
  addEventListener:(t,fn)=>{(listeners.doc[t]=listeners.doc[t]||[]).push(fn)},querySelectorAll:()=>[],querySelector:()=>null,
  createElement:tag=>{const e=mkEl('_'+tag,tag);if(tag==='a')e.click=()=>downloads.push({name:e.download,href:e.href});return e}};
 const blobs={};let bid=0;
 const win={scrollTo(){},addEventListener:(t,fn)=>{(listeners.win[t]=listeners.win[t]||[]).push(fn)},removeEventListener(){}};
 const FakeDate=opts.now?class extends Date{constructor(...a){a.length?super(...a):super(opts.now)}static now(){return opts.now}}:Date;
 const ctx={console:{log(){},warn(){},info(){},error:(...a)=>errors.push(a.map(String).join(' '))},localStorage:ls,document:doc,navigator:{},
  setTimeout:(fn,ms)=>{const id=++tid;timers.push({id,fn,ms});return id},clearTimeout:id=>{const i=timers.findIndex(t=>t.id===id);if(i>=0)timers.splice(i,1)},
  setInterval:()=>0,clearInterval(){},requestAnimationFrame:fn=>fn(),queueMicrotask,
  Date:FakeDate,JSON,Math,Object,Array,String,Set,Map,WeakMap,Promise,Number,RegExp,Error,TypeError,RangeError,isNaN,isFinite,parseInt,parseFloat,Intl,Symbol,
  URL:{createObjectURL:b=>{const k='blob:'+(++bid);blobs[k]=b;return k},revokeObjectURL(){}},
  Blob:function(parts,o){this.text=parts.join('');this.type=o&&o.type}};
 Object.assign(win,ctx);ctx.window=win;ctx.globalThis=ctx;
 vm.createContext(ctx);
 vm.runInContext(SRC,ctx,{filename:'app.js'});
 const api={ctx,store,els,errors,timers,
  run:code=>vm.runInContext(code,ctx),
  /* run every pending timer (debounces, two-click confirms) */
  flush(){let n=0;while(timers.length&&n++<100){const t=timers.shift();t.fn()}},
  downloads:()=>downloads.map(d=>({name:d.name,text:blobs[d.href]&&blobs[d.href].text})),
  fire(type,target,where='doc'){(listeners[where][type]||[]).forEach(fn=>fn({type,target,preventDefault(){},...(target&&target.key?{key:target.key}:{})}))},
  click(dataset,extra={}){api.fire('click',{dataset,type:extra.type||'button',closest(){return this},...extra})},
  storageEvent(key,newValue){(listeners.win.storage||[]).forEach(fn=>fn({key,newValue,storageArea:ls}))},
  html:id=>el(id).innerHTML};
 return api}
module.exports={boot};
