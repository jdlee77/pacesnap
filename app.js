/* ================= data ================= */
const LEVELS=[
 {k:'P',name:'Primary',c:'p',blurb:'Your everyday method.'},
 {k:'A',name:'Alternate',c:'a',blurb:'Common backup on a different path.'},
 {k:'C',name:'Contingency',c:'c',blurb:'Strategic fallback.'},
 {k:'E',name:'Emergency',c:'e',blurb:'Last resort. Expect delays.'}];
const PATHS={att:'AT&T RAN',vz:'Verizon RAN',tmo:'T-Mobile RAN',wire:'Wireline',net:'Internet/cloud',starlink:'Starlink',msat:'Phone sat',iridium:'Iridium',lmr:'Agency LMR',slmr:'State/regional LMR',issi:'ISSI / radio interconnect',xb:'Cross-border link',dep:'Deployable comms',rptr:'Ham repeater',simplex:'RF simplex',prptr:'Portable repeater',manet:'MANET mesh',hf:'HF skywave',mesh:'LoRa mesh',human:'Runner / on foot',fiber:'Fiber/WAN',isp:'ISP plant',mw:'Microwave',geo:'GEO satellite',ipaws:'IPAWS',sirens:'Sirens',bcast:'Broadcast',mass:'Mass-notice service',nawas:'NAWAS circuit'};
const CONDS={grid:'site power',fuel:'generator fuel',sky:'open sky',los:'line of sight',lic:'license',far:'far end staffed'};
const TYPES={voice:'Voice / live coordination',data:'Data / information systems',alert:'Public alerting',any:'Any path'};
const TCH={voice:'v',data:'d',alert:'a'};
const TYPES_S={voice:'Voice',data:'Data',alert:'Alerting',any:'Any path'};
const RATE=[['Power','battery / fuel'],['Availability','monitored, tested'],['Compatibility','far end can receive'],['Ease','usable under stress']];
const CAD={weekly:7,monthly:30,quarterly:90,annually:365};
const DEFCAD=['weekly','monthly','monthly','quarterly'];
const DEFTRIG=['No answer after 3 attempts in 15 minutes','You know the carrier or network is down','No answer or reply within 1 hour'];
const TRIG_EVENTS=[{id:'nocontact',name:'Callers cannot reach the rungs above'},{id:'eoc',name:'Plan or EOC activated'}];
const EVN=Object.fromEntries(TRIG_EVENTS.map(e=>[e.id,e.name]));
const MONLAB={always:'Always (24/7)',hours:'Business hours only',trig:'When triggered',sched:'Scheduled check-ins'};
const OFF=new Set(['night']);
const DEFT=['nocontact','eoc'];
const MONOVR={desk:{m:'hours'},home:{m:'hours'},runner:{m:'trig',t:['nocontact','eoc']}};
function monDefault(a){const o=own(MONOVR,a.id)?MONOVR[a.id]:null;if(o)return{m:o.m,t:o.t||[],rd:'15 minutes',sched:''};return (a.bw??3)<=1?{m:'always',t:[],rd:'',sched:''}:{m:'trig',t:[...DEFT],rd:'15 minutes',sched:''}}
function monEff(f,id){const sv=(S.mon[f]||NONE)[id];return{...monDefault(asset(id)),...(sv||{}),confirmed:!!sv}}
function monSet(f,id){if(!okId(f)||!okId(id))return{};S.mon[f]=S.mon[f]||dict();return S.mon[f][id]=S.mon[f][id]||{}}
function monShort(m){if(!m)return'';if(m.m==='always')return'Monitored 24/7';if(m.m==='hours')return'Business hours only';if(m.m==='sched')return'Scheduled: '+(m.sched||'(add schedule)');return'When: '+((m.t||[]).map(e=>EVN[e]).join(', ')||'(add a trigger)')+(m.rd?' | ready in '+m.rd:'')}
function isMon(R,sc,upper){const m=R.mon;if(!m||m.m==='always')return true;if(m.m==='hours'||m.m==='sched')return !OFF.has(sc.id);
 return (m.t||[]).some(e=>e==='nocontact'?upper:e==='eoc'&&sc.activated!==false)}
const monWhy=R=>{const m=R.mon||{};return m.m==='hours'?'business hours only':m.m==='sched'?'scheduled check-ins only':'starts on: '+(((m.t||[]).map(e=>EVN[e]).join(', '))||'no trigger set')};

const ASSETS_P=[
 {id:'firstnet',g:'Cellular',name:'FirstNet device',path:['att'],cond:['grid'],r:[2,3,3,3],bw:1,m:'Voice / SMS / data',t:'Keep priority and preemption active, and keep a non-AT&T path below it.',note:'Band 14 with priority and preemption. Rides the AT&T network.'},
 {id:'attc',g:'Cellular',name:'AT&T commercial line',path:['att'],cond:['grid'],r:[2,3,3,3],bw:1,m:'Voice / SMS',t:'Same network as FirstNet. Never stack the two in one ladder.',note:'Same RAN and core as FirstNet.'},
 {id:'vz',g:'Cellular',name:'Verizon line (Frontline)',path:['vz'],cond:['grid'],r:[2,3,3,3],bw:1,m:'Voice / SMS',t:'A different carrier core than AT&T, so a single-carrier outage won\'t take both.',note:'Separate RAN and core.'},
 {id:'tmo',g:'Cellular',name:'T-Mobile line (T-Priority)',path:['tmo'],cond:['grid'],r:[2,3,3,3],bw:1,m:'Voice / SMS',t:'A different carrier core than AT&T, so a single-carrier outage won\'t take both.',note:'Separate RAN and core.'},
 {id:'b4ps',g:'Wireline & IP',name:'Bridge 4 Public Safety (B4PS)',path:['net'],cond:['grid'],r:[2,2,2,3],bw:2,m:'App: push-to-talk / messaging / voice',t:'An internet-delivered app, so it rides whatever data link the phone has. Keep the app logged in and know which carrier or Wi-Fi it is using. It shares the Internet/cloud path with VoIP and WAN rungs.',note:'Bridge 4 Public Safety interoperable communications app over any data link.'},
 {id:'desk',g:'Wireline & IP',name:'Office VoIP / Teams',path:['wire','net'],cond:['grid'],r:[1,3,3,3],bw:1,m:'Voice / Teams / email',t:'Works only at your desk, with building power and cloud services up.',note:'Needs building power, LAN, and cloud services.'},
 {id:'home',g:'Wireline & IP',name:'Home broadband (Wi-Fi calling, email)',path:['wire','net'],cond:['grid'],r:[1,3,3,3],bw:1,m:'Wi-Fi calling / email',t:'The ISP plant needs grid power. Put a UPS on the modem and router.',note:'ISP plant needs power. Email still needs the cloud.'},
 {id:'starlink',g:'Satellite',name:'Starlink terminal',path:['starlink','net'],cond:['sky'],r:[1,2,3,2],bw:2,m:'Data: email, Teams, web',t:'Pre-stage it with a clear sky view and a battery or 12V supply. It restores IP, but cloud apps still need the internet.',note:'Restores IP, but cloud apps still need the internet. Power-hungry.'},
 {id:'d2c',g:'Satellite',name:'Direct-to-cell satellite text',path:['starlink'],cond:['sky'],r:[3,2,2,2],bw:3,m:'Satellite SMS',t:'Text only and slow, but it runs on the phone already in your pocket with no tower in range.',note:'Text from a phone with no terrestrial signal. Same constellation as Starlink.'},
 {id:'msat',g:'Satellite',name:'Phone satellite SOS / messaging',path:['msat'],cond:['sky'],r:[3,2,1,2],bw:3,m:'Satellite SOS / text',t:'Limited to SOS and a few contacts. Pre-register those contacts now.',note:'Built into newer phones. Limited recipients.'},
 {id:'inreach',g:'Satellite',name:'Iridium messenger (inReach)',path:['iridium'],cond:['sky'],r:[3,3,2,2],bw:3,m:'Two-way satellite text',t:'Multi-day battery and two-way text. Pre-load contacts and preset messages.',note:'Two-way text, global coverage, long battery.'},
 {id:'satphone',g:'Satellite',name:'Iridium satellite phone',path:['iridium'],cond:['sky'],r:[2,2,2,1],bw:3,m:'Satellite voice',t:'You must step outside with sky view. Practice the dialing format before you need it.',note:'Voice anywhere with sky view. You step outside to use it.'},
 {id:'lmr',g:'Radio',name:'Agency LMR portable (P25)',path:['lmr'],cond:['los'],r:[2,3,2,3],bw:2,m:'Voice (talkgroup)',t:'Hardened, generator-backed public safety sites. Know your interop talkgroups by heart.',note:'Hardened sites, but backhaul and coverage limits apply.'},
 {id:'rptr',g:'Radio',name:'Amateur VHF/UHF repeater',path:['rptr'],cond:['grid','lic','los'],r:[2,2,2,3],bw:3,m:'Voice (repeater)',t:'The repeater needs site power. Know the simplex fallback frequency.',note:'Repeater needs site power and someone listening.'},
 {id:'simplex',g:'Radio',name:'GMRS / amateur simplex',path:['simplex'],cond:['los','lic'],r:[3,2,1,3],bw:3,m:'Voice (simplex)',t:'Zero infrastructure, short range. Pre-agree the frequency with your far end.',note:'No infrastructure. Range is short.'},
 {id:'hf',g:'Radio',name:'Amateur HF / Winlink',path:['hf'],cond:['lic','far'],r:[2,2,2,1],bw:4,m:'Voice / Winlink email',t:'Reaches past the impact area. Schedule net times so someone is listening.',note:'Long-haul with no infrastructure. Needs skill and propagation.'},
 {id:'shares',g:'Radio',name:'SHARES HF',path:['hf'],cond:['lic','far'],r:[2,2,3,1],bw:4,m:'Voice / ALE',t:'Get on the SHARES roster and check into nets before the event, not during it.',note:'CISA program for national security and emergency preparedness users. Same medium as amateur HF.'},
 {id:'mesh',g:'Radio',name:'Meshtastic / LoRa mesh',path:['mesh'],cond:['los'],r:[3,1,1,2],bw:4,m:'Mesh text',t:'Only as good as node density. Seed nodes at home and at work.',note:'Text over off-grid mesh. Depends on node density.'},
 {id:'runner',g:'Analog',name:'Runner / pre-set rally point',path:['human'],cond:[],r:[3,3,3,2],bw:5,m:'Written message / rally point',t:'Needs no technology at all. Write down the rally point, time window, and message format now.',note:'If no contact by a set time, go to a known place. Slow but certain.'}];
const pick=(ids,u,over={})=>ids.map(id=>({...ASSETS_P.find(a=>a.id===id),...(u?{u}:{}),...(over[id]||{})}));

const ASSETS_U=[
 ...pick(['firstnet','vz','tmo','b4ps'],'vd'),
 {id:'u_lmr',g:'Radio',name:'Agency P25 talkgroups',path:['lmr'],cond:['los'],r:[2,3,3,3],u:'v',bw:1,m:'Voice (talkgroup)',t:'Your own system, so compatibility is highest. Check coverage in your operating area and carry spare batteries.',note:'Your agency system. Coverage and site power apply.'},
 {id:'u_interop',g:'Radio',name:'Statewide interop / mutual-aid talkgroups',path:['slmr'],cond:['los'],r:[2,2,2,3],u:'v',bw:2,m:'Voice (interop talkgroup)',t:'A different system from your agency\'s, so it survives an agency-system failure. Confirm the talkgroups are programmed in every radio.',note:'Separate system from your agency radios.'},
 {id:'u_tac',g:'Radio',name:'VHF/UHF tactical simplex (ICS 205 channels)',path:['simplex'],cond:['los'],r:[3,3,3,3],u:'v',bw:2,m:'Voice (tactical channel)',t:'Zero infrastructure and every team radio can do it. Range is the limit, so plan relay points.',note:'Direct radio-to-radio. No infrastructure.'},
 {id:'u_xband',g:'Radio',name:'Portable repeater / cross-band',path:['prptr'],cond:['los'],r:[2,2,3,3],u:'v',bw:3,m:'Voice (repeater)',t:'Extends tactical range over terrain. It needs a battery and a stable high-ground position.',note:'Deployed by the COML. Extends tactical simplex.'},
 {id:'u_manet',g:'Radio',name:'TAK over MANET / mesh radios',path:['manet'],cond:['los'],r:[3,2,3,2],u:'d',bw:2,m:'TAK position + chat',t:'Works with no cell or internet. Keep every team on the same radio and key set.',note:'Position and text with no infrastructure.'},
 ...pick(['starlink'],'vd',{starlink:{r:[2,2,3,2]}}),
 ...pick(['inreach'],'vd'),
 ...pick(['hf','shares'],'vd'),
 ...pick(['mesh'],'d'),
 ...pick(['runner'],'vd')];

const ASSETS_A=[
 ...pick(['firstnet','vz','tmo','b4ps'],'vd'),
 {id:'g_lmr',g:'Radio',name:'Agency P25 LMR system',path:['lmr'],cond:['fuel'],r:[3,3,3,3],u:'v',bw:1,m:'Voice (dispatch talkgroups)',t:'Hardened, generator-backed sites. Confirm backhaul redundancy and fuel resupply contracts.',note:'Your own radio system. Depends on site generators and backhaul.'},
 {id:'g_slmr',g:'Radio',name:'Statewide / regional radio system',path:['slmr'],cond:['fuel'],r:[2,3,2,2],u:'v',bw:2,m:'Voice (interop talkgroups)',t:'Separate system from your own. Test the roaming and talkgroup agreements.',note:'Independent network that backs up your own.'},
 {id:'g_conv',g:'Radio',name:'Conventional VHF/UHF direct-mode',path:['simplex'],cond:['los'],r:[3,3,3,3],u:'v',bw:3,m:'Voice (simplex)',t:'Works with no infrastructure. Short range, so pre-assign relay positions.',note:'Radio to radio with no sites at all.'},
 {id:'g_wan',g:'Wireline & IP',name:'Agency WAN / fiber (VoIP, email, WebEOC, CAD)',path:['fiber','net'],cond:['fuel'],r:[2,3,3,3],u:'vd',bw:1,m:'VoIP / email / WebEOC',t:'Depends on facility power and upstream cloud services. Keep a documented offline procedure.',note:'Your enterprise network and hosted services.'},
 {id:'g_isp',g:'Wireline & IP',name:'Commercial ISP broadband',path:['isp','net'],cond:['grid'],r:[1,3,3,3],u:'vd',bw:1,m:'Internet / VPN',t:'ISP plant needs grid power. Use a different ISP from your WAN carrier.',note:'Carrier-provided internet.'},
 {id:'g_mw',g:'Wireline & IP',name:'Microwave network (state / regional)',path:['mw'],cond:['fuel'],r:[3,3,2,2],u:'vd',bw:2,m:'Backhaul / IP',t:'Independent of fiber. Confirm who owns it and who staffs the network operations center.',note:'Independent transport that avoids fiber cuts.'},
 ...pick(['starlink'],'vd',{starlink:{r:[2,2,3,3],t:'Pre-install at the EOC with a battery-backed or generator feed. It restores IP, but cloud apps still need the internet.'}}),
 {id:'g_geo',g:'Satellite',name:'GEO satellite (VSAT / BGAN)',path:['geo'],cond:['sky'],r:[2,3,3,2],u:'vd',bw:3,m:'IP data / voice',t:'Independent of Starlink and terrestrial paths. Pre-position the dish and know who aligns it.',note:'Geostationary satellite service.'},
 ...pick(['satphone'],'v',{satphone:{r:[3,3,2,1]}}),
 ...pick(['inreach'],'vd'),
 ...pick(['shares','hf'],'vd'),
 ...pick(['rptr'],'v',{rptr:{name:'ARES/RACES VHF/UHF repeater network'}}),
 ...pick(['mesh'],'d'),
 ...pick(['runner'],'vd',{runner:{name:'Courier / runner'}}),
 {id:'g_ipaws',g:'Public alerting',name:'IPAWS-OPEN / WEA / EAS',path:['ipaws','net'],cond:['grid'],r:[2,3,3,3],u:'a',bw:1,m:'WEA / EAS message',t:'Pre-script message templates and keep a second authorized sender trained.',note:'Federal alert gateway to phones and broadcast.'},
 {id:'g_mass',g:'Public alerting',name:'Mass notification (opt-in / reverse call)',path:['mass','net'],cond:['grid'],r:[1,3,3,3],u:'a',bw:1,m:'Text / call / email blast',t:'Cloud-hosted. It shares the internet path with IPAWS, so do not rely on both.',note:'Hosted notification service.'},
 {id:'g_siren',g:'Public alerting',name:'Outdoor warning sirens',path:['sirens'],cond:['grid'],r:[2,2,3,3],u:'a',bw:2,m:'Siren activation',t:'Check battery backup and the activation path. Sirens only say "go get information."',note:'Local activation, independent of carriers.'},
 {id:'g_nwr',g:'Public alerting',name:'NOAA Weather Radio / broadcast radio',path:['bcast'],cond:['grid'],r:[2,3,3,3],u:'a',bw:3,m:'Broadcast message',t:'Pre-arranged with the local primary entry point station. Confirm its backup power.',note:'Broadcast radio reaches people without data.'},
 {id:'g_door',g:'Public alerting',name:'Door-to-door / loudspeaker vehicles',path:['human'],cond:[],r:[3,2,3,2],u:'a',bw:5,m:'Spoken warning',t:'Slow but needs no technology. Pre-assign routes and crews.',note:'People and vehicles with public-address systems.'}];

const ASSETS_S=[
 ...pick(['firstnet','vz','tmo','b4ps'],'vd'),
 {id:'s_lmr',g:'Radio',name:'Statewide P25 radio system',path:['slmr'],cond:['fuel'],r:[3,3,3,3],u:'va',bw:1,m:'Voice / all-call to counties',t:'The backbone of statewide interoperability. Confirm site generator fuel contracts, backhaul diversity, and who is authorized to issue an all-call.',note:'Your statewide system. Also carries all-call to county dispatch.'},
 {id:'s_issi',g:'Radio',name:'County / regional systems via ISSI and console patches',path:['issi'],cond:['fuel'],r:[2,3,3,2],u:'v',bw:2,m:'Voice (patched talkgroups)',t:'Interconnects separate radio systems over network backhaul. Exercise the patches, because compatibility problems stay hidden until you try.',note:'Links county and neighboring systems. Rides network backhaul.'},
 {id:'s_conv',g:'Radio',name:'National interop channels (VCALL / UCALL / 8CALL), direct-mode',path:['simplex'],cond:['los'],r:[3,3,3,3],u:'v',bw:3,m:'Voice (interop channel)',t:'Works with no infrastructure and is compatible with almost any public safety radio. Range is short, so pre-assign relay points.',note:'Radio to radio. Needs no sites or backhaul.'},
 {id:'s_mcu',g:'Radio',name:'Mobile comms unit / COMU deployable cache',path:['prptr'],cond:['los'],r:[2,2,3,2],u:'v',bw:3,m:'Voice (deployable repeater / gateway)',t:'Can restore local interoperability anywhere a truck can reach. Pre-stage it and keep a trained COML on call.',note:'Deployable repeaters, gateways, and trained staff.'},
 {id:'s_wan',g:'Wireline & IP',name:'State network / WAN (WebEOC, email, VoIP)',path:['fiber','net'],cond:['fuel'],r:[2,3,3,3],u:'vd',bw:1,m:'VoIP / email / WebEOC',t:'Depends on facility power and upstream cloud services. Keep a documented offline procedure for each hosted tool.',note:'Your enterprise network and hosted services.'},
 {id:'s_nawas',g:'Wireline & IP',name:'NAWAS (National Warning System)',path:['nawas'],cond:['fuel'],r:[2,3,2,3],u:'va',bw:2,m:'Voice (warning party line)',t:'A dedicated FEMA warning circuit to state and local warning points, separate from public carrier networks. Join the routine roll calls so you know the terminal works and who is on the line.',note:'Dedicated warning-point voice network. Reaches warning points, not the public.'},
 {id:'s_femasat',g:'Wireline & IP',name:'FEMA satellite phone',path:['iridium'],cond:['sky'],r:[2,2,2,1],u:'v',bw:3,m:'Satellite voice',t:'You must step outside with a clear sky view. Treated here as Iridium, so it clashes with other Iridium assets. Keep it charged and confirm the number with FEMA.',note:'FEMA-issued satellite handset for federal coordination.'},
 {id:'s_mw',g:'Wireline & IP',name:'State microwave backbone',path:['mw'],cond:['fuel'],r:[3,3,2,2],u:'vd',bw:2,m:'Backhaul / IP',t:'Independent of fiber. Confirm network operations center staffing and tower generator fuel.',note:'Independent transport that avoids fiber cuts.'},
 ASSETS_A.find(a=>a.id==='g_isp'),
 ...pick(['starlink'],'vd',{starlink:{r:[2,2,3,3],t:'Pre-install at the state EOC with a battery-backed or generator feed. It restores IP, but cloud apps still need the internet.'}}),
 ASSETS_A.find(a=>a.id==='g_geo'),
 ...pick(['satphone'],'v',{satphone:{r:[3,3,2,1]}}),
 ...pick(['inreach'],'vda',{inreach:{t:'Multi-day battery and two-way text. Issue one to each county EOC so you can reach them with no terrestrial network.'}}),
 ...pick(['shares','hf'],'vd'),
 ...pick(['rptr'],'v',{rptr:{name:'ARES/RACES VHF/UHF repeater network'}}),
 ...pick(['mesh'],'d'),
 ...pick(['runner'],'vda',{runner:{name:'Liaison officer / courier'}}),
 ...ASSETS_A.filter(a=>['g_ipaws','g_mass','g_nwr'].includes(a.id)).map(a=>a.id==='g_nwr'?{...a,name:'Emergency Alert System / NOAA Weather Radio'}:a)];

const ASSETS_R=[
 ...pick(['firstnet','vz','tmo','b4ps'],'vd'),
 {id:'r_lmr',g:'Radio',name:'Member-state radio systems',path:['slmr'],cond:['fuel'],r:[3,3,2,3],u:'va',bw:1,m:'Voice / all-call',t:'Each state runs its own system, so compatibility depends on shared talkgroups and encryption keys. Confirm the key-sharing agreement.',note:'The radio systems each member state owns.'},
 {id:'r_issi',g:'Radio',name:'Cross-state interconnects (ISSI / CSSI)',path:['issi'],cond:['fuel'],r:[2,3,3,2],u:'v',bw:2,m:'Voice (patched talkgroups)',t:'Links neighboring systems over network backhaul. Test across every state border, because a link that works in one direction can fail in the other.',note:'System-to-system links between states.'},
 {id:'r_conv',g:'Radio',name:'National interop channels (VCALL / UCALL / 8CALL), direct-mode',path:['simplex'],cond:['los'],r:[3,3,3,3],u:'v',bw:3,m:'Voice (interop channel)',t:'Compatible with almost any public safety radio and needs no infrastructure. Range is short, so pre-assign border relay points.',note:'Radio to radio. Needs no sites or backhaul.'},
 {id:'r_xb',g:'Radio',name:'Cross-border interop (Canada / Mexico agreements, shared channels)',path:['xb'],cond:['los'],r:[2,2,2,2],u:'v',bw:3,m:'Voice (shared channel)',t:'Compatibility depends on written agreements and shared channel plans. Exercise them with the partner each year.',note:'Channels and agreements with international partners.'},
 {id:'r_dep',g:'Radio',name:'Regional deployable comms (FEMA MERS, state COMU caches)',path:['dep'],cond:['sky'],r:[2,2,3,2],u:'vd',bw:3,m:'Voice / data (deployable)',t:'Moves capability into the impact area. Pre-agree who requests it and how fast it can arrive.',note:'Deployable gateways, repeaters, and satellite packages.'},
 {id:'r_wan',g:'Wireline & IP',name:'Multi-state network (WebEOC, email, VoIP)',path:['fiber','net'],cond:['fuel'],r:[2,3,3,3],u:'vd',bw:1,m:'VoIP / email / WebEOC',t:'Depends on facility power and upstream cloud services. Keep a documented offline procedure for each hosted tool.',note:'Interconnected state and regional networks.'},
 {id:'r_mw',g:'Wireline & IP',name:'Regional microwave interconnects',path:['mw'],cond:['fuel'],r:[3,3,2,2],u:'vd',bw:2,m:'Backhaul / IP',t:'Independent of fiber. Confirm who owns each link and who staffs the network operations center.',note:'Independent transport between states.'},
 ASSETS_A.find(a=>a.id==='g_isp'),
 ...pick(['starlink'],'vd',{starlink:{r:[2,2,3,3],t:'Pre-install at each coordination center. It restores IP, but cloud apps still need the internet.'}}),
 ASSETS_A.find(a=>a.id==='g_geo'),
 ...pick(['satphone'],'v',{satphone:{r:[3,3,2,1]}}),
 ...pick(['inreach'],'vda',{inreach:{t:'Multi-day battery and two-way text. Issue one to each member-state coordinator so you can reach them with no terrestrial network.'}}),
 {id:'r_ale',g:'Radio',name:'HF with ALE (SHARES / regional state-to-state net)',path:['hf'],cond:['lic','far'],r:[2,2,3,1],u:'vd',bw:4,m:'ALE voice / data',t:'Compatibility depends on ALE: every station needs the same ALE standard, channel plan, and address book. Verify it by calling the other states, not by reading the plan.',note:'Automatic link establishment lets states find each other without operators tuning.'},
 ...pick(['hf'],'vd',{hf:{name:'Amateur HF / Winlink without ALE'}}),
 ...pick(['rptr'],'v',{rptr:{name:'ARES/RACES VHF/UHF repeater network'}}),
 ...pick(['mesh'],'d'),
 ...pick(['runner'],'vda',{runner:{name:'Liaison officers / regional coordinators',t:'Needs no technology. Pre-assign liaisons to each member-state EOC and agree how they travel.'}}),
 ...ASSETS_A.filter(a=>['g_ipaws','g_nwr'].includes(a.id)).map(a=>a.id==='g_nwr'?{...a,name:'Emergency Alert System / NOAA Weather Radio'}:a)];

/* Drills assume the plan has been activated (so "Plan or EOC activated" rungs are listening), except the overnight
   and different-gear drills, which test an ordinary day (D2). The 6th argument is a hazard tag kept for reference. */
const mkS=(id,name,brief,kp,kc,_hazard,rule,why)=>({id,name,brief,kp:kp||[],kc:kc||[],rule,why,activated:!['night','mismatch'].includes(id)});
const S_ATT=mkS('att','Carrier core outage','One carrier\'s core goes down nationwide, like AT&T in Feb 2024.',['att']);
const S_GRID=mkS('grid','72 hours, no grid','Site batteries are dead. Any rung rated Power 1 is out.',[],['grid'],'winter',r=>r.r[0]<2,'Power rated 1');
const S_STORM=mkS('storm','Atmospheric river, sheltering','You can\'t step outside. Any rung rated Ease 1 is out.',[],[],'flood',r=>r.r[3]<2,'Ease rated 1');
const S_NIGHT=mkS('night','02:00, nobody on shift','It is the middle of the night. Business-hours and scheduled rungs are not monitored, and rungs rated Availability 1 fail.',[],['far'],null,r=>r.r[1]<2,'Availability rated 1');
const S_MISM=mkS('mismatch','Far end has different gear','The receiving party\'s setup differs. Rungs rated Compatibility 1 fail.',[],[],null,r=>r.r[2]<2,'Compatibility rated 1');
const S_SOLAR=mkS('solar','Geomagnetic storm','HF blackout across the dayside.',['hf']);
const SCEN_P=[S_ATT,
 mkS('wildfire','Fire takes the ridge-top sites','All three carriers and the ham repeater lose their mountaintop sites.',['att','vz','tmo','rptr'],[],'wildfire'),
 S_GRID,mkS('cyber','Cloud & VoIP outage','A cyber event takes down hosted email, Teams, and VoIP.',['net'],[],'cyber'),
 S_STORM,S_NIGHT,S_MISM,S_SOLAR,
 mkS('cascadia','Total regional loss','Carriers, wireline, internet backbone, LMR backhaul, and site power all fail.',['att','vz','tmo','wire','net','lmr','rptr'],['grid'],'cascadia')];
const SCEN_U=[S_ATT,
 mkS('wildfire','Fire takes the ridge-top sites','Carriers and the state radio system lose their mountaintop sites.',['att','vz','tmo','slmr'],[],'wildfire'),
 S_GRID,mkS('cyber','TAK server / cloud outage','Hosted data services are down. Anything riding the internet fails.',['net'],[],'cyber'),
 S_STORM,S_NIGHT,
 mkS('mismatch','Mutual-aid unit has different gear','The unit you must talk to has different radios. Rungs rated Compatibility 1 fail.',[],[],null,r=>r.r[2]<2,'Compatibility rated 1'),
 mkS('los','Deep canyon, no line of sight','Terrain blocks every line-of-sight radio path.',[],['los']),
 mkS('trunk','Trunked radio system down','Both your agency and the state radio systems are unavailable.',['lmr','slmr']),
 mkS('cascadia','Total regional loss','Carriers, internet, and both trunked radio systems are down, and the grid is out.',['att','vz','tmo','net','lmr','slmr'],['grid'],'cascadia')];
const SCEN_A=[S_ATT,
 mkS('wildfire','Fire takes the ridge-top sites','Carriers, ham repeaters, and microwave hubs lose their mountaintop sites.',['att','vz','tmo','rptr','mw'],[],'wildfire'),
 S_GRID,
 mkS('fuel','Generator fuel resupply fails','Day 4 and beyond. Anything that needs generator fuel stops.',[],['fuel']),
 mkS('backhaul','Fiber and microwave cut','Backbone transport is severed in your region.',['fiber','mw']),
 mkS('cyber','Ransomware on agency network','Your WAN, hosted services, and internet-based alerting are all offline.',['fiber','isp','net'],[],'cyber'),
 S_STORM,S_NIGHT,S_MISM,S_SOLAR,
 mkS('cascadia','Total regional loss','Carriers, fiber, ISPs, microwave, radio systems, grid power, and fuel logistics all fail.',['att','vz','tmo','fiber','isp','mw','net','lmr','slmr','rptr'],['grid','fuel'],'cascadia')];

const SCEN_S=[S_ATT,
 mkS('wildfire','Fire takes the ridge-top sites','Carriers, ham repeaters, and microwave hubs lose their mountaintop sites.',['att','vz','tmo','rptr','mw'],[],'wildfire'),
 S_GRID,
 mkS('fuel','Generator fuel resupply fails','Day 4 and beyond. Anything that needs generator fuel stops.',[],['fuel']),
 mkS('backhaul','Fiber and microwave cut','Backbone transport is severed. Radio system interconnects that ride it fail too.',['fiber','mw','issi']),
 mkS('cyber','Ransomware on the state network','The state WAN, hosted services, and internet-based alerting are all offline.',['fiber','isp','net'],[],'cyber'),
 S_STORM,S_NIGHT,
 mkS('mismatch','County uses a different radio system','The county you must reach has different radios. Rungs rated Compatibility 1 fail.',[],[],null,r=>r.r[2]<2,'Compatibility rated 1'),
 S_SOLAR,
 mkS('trunk','Statewide radio system down','The statewide system and its interconnects are unavailable.',['slmr','issi']),
 mkS('cascadia','Total regional loss','Carriers, fiber, ISPs, microwave, radio systems, grid power, and fuel logistics all fail.',['att','vz','tmo','fiber','isp','mw','net','slmr','issi','rptr'],['grid','fuel'],'cascadia')];

const SCEN_R=[S_ATT,
 mkS('wildfire','Fire takes the ridge-top sites','Carriers, ham repeaters, and microwave hubs lose their mountaintop sites.',['att','vz','tmo','rptr','mw'],[],'wildfire'),
 S_GRID,
 mkS('fuel','Generator fuel resupply fails','Day 4 and beyond. Anything that needs generator fuel stops.',[],['fuel']),
 mkS('backhaul','Fiber and microwave cut','Backbone transport between states is severed. Radio interconnects that ride it fail too.',['fiber','mw','issi']),
 mkS('cyber','Ransomware on a regional network','Multi-state networks, hosted services, and internet-based alerting are all offline.',['fiber','isp','net'],[],'cyber'),
 S_STORM,S_NIGHT,
 mkS('mismatch','Neighbor state has different radios or ALE settings','The state you must reach is configured differently. Rungs rated Compatibility 1 fail.',[],[],null,r=>r.r[2]<2,'Compatibility rated 1'),
 S_SOLAR,
 mkS('trunk','Member-state radio systems down','The state systems and their interconnects are unavailable.',['slmr','issi']),
 mkS('border','Cross-border link lost','The channel or agreement with the international partner is unavailable.',['xb']),
 mkS('cascadia','Total regional loss','Carriers, fiber, ISPs, microwave, radio systems, grid power, and fuel logistics all fail across the region.',['att','vz','tmo','fiber','isp','mw','net','slmr','issi','rptr'],['grid','fuel'],'cascadia')];

const F=(id,name,type,x)=>({id,name,type,on:true,...x});
const TIERS={
 personal:{label:'Personal',doc:'PERSONAL PACE PLAN',h1:'Be reachable when it counts.',
  intro:'Pick the ways people can contact you. The plan builds the order they should try, on paths that don\'t share a failure point, and asks when you are listening on each one.',
  whoL:'Name or call sign',whoP:'e.g. your name or call sign',baseL:'Home base / area',baseP:'e.g. Salem, OR',
  prefer:['firstnet'],w:[1,1,1,2],wNote:'Ease of use counts double when the auto-builder breaks ties, because you will be tired and stressed.',owner:false,fnx:false,
  fnIntro:'List what you must be able to do, including receiving information. Each function gets its own ladder.',
  kitIntro:'Select what you carry and can operate today.',
  gd:{acc:'Standing up a backup won\'t interfere with ongoing operations or COOP.',suit:'Each rung lists a mode, and its capacity meets the function\'s needs.'},
  assets:ASSETS_P,scen:SCEN_P,
  fns:[F('cmd','My agency or duty officer reaches me','any'),F('fam','My household reaches me','any'),F('sa','I receive alerts & situational awareness','any')]},
 unit:{label:'Unit',doc:'UNIT PACE PLAN',h1:'Keep your unit reachable.',
  intro:'For a strike team, COMU, or EOC section. This is how command, other units, and mutual aid reach you. Compatibility counts most: every member must be able to use every rung. Each rung gets an owner who monitors it.',
  whoL:'Unit or team name',whoP:'e.g. Strike Team 1204, Marion County COMU',baseL:'Operating area / incident',baseP:'e.g. Cascade foothills, Division Z',
  prefer:['u_lmr','firstnet'],w:[1,1,2,1],wNote:'Compatibility counts double when the auto-builder breaks ties, because everyone on the team has to use the same rung.',owner:true,fnx:false,
  fnIntro:'List the communication functions the unit must keep alive. Voice, data, and mayday need different paths.',
  kitIntro:'Select the communications resources the unit carries or can reach.',
  gd:{acc:'Backup channels won\'t conflict with the incident radio plan (ICS 205) or other units.',suit:'Each rung lists a mode, and every team member is trained and equipped to use it.'},
  assets:ASSETS_U,scen:SCEN_U,
  fns:[F('cmd','Command reaches team leaders','voice'),F('tac','Team members reach each other','voice'),F('may','Anyone can call an emergency / mayday','voice'),F('log','Status & resource requests reach us','any'),F('sa','Position tracking & situational awareness','data')]},
 agency:{label:'Agency',doc:'AGENCY PACE PLAN',h1:'Keep your agency reachable.',
  intro:'For an emergency management director or comms manager. This is how partners, responders, and the public\'s alerts reach and leave you. Each essential function gets its own ladder, a priority tier, a recovery time objective, and an owner. Availability and power count most for continuity.',
  whoL:'Agency name',whoP:'e.g. Oregon Dept. of Emergency Management',baseL:'Jurisdiction',baseP:'e.g. State of Oregon',
  prefer:['g_lmr','firstnet','g_wan'],w:[2,2,1,1],wNote:'Power and Availability count double when the auto-builder breaks ties, because continuity is the goal.',owner:true,fnx:true,
  fnIntro:'Set each essential function\'s priority tier and recovery time objective (RTO). Public alerting and data systems need different paths than voice.',
  kitIntro:'Select the systems and services the agency owns or has agreements to use.',
  gd:{acc:'Backup paths won\'t interfere with ongoing operations and align with the COOP / COG plan.',suit:'Each rung lists a mode, and its capacity and staffing meet the function\'s needs.'},
  assets:ASSETS_A,scen:SCEN_A,
  fns:[F('dis','Responders and partners reach dispatch','voice',{pri:1,rto:'Immediate'}),F('eoc','Partners reach the EOC','voice',{pri:1,rto:'1 hour'}),F('cal','Duty-officer call-out reaches staff','any',{pri:1,rto:'1 hour'}),F('sit','Partners exchange information with us','data',{pri:2,rto:'4 hours'}),F('wrn','Public alerts & warnings','alert',{pri:1,rto:'30 minutes'}),F('int','Neighboring agencies reach us','voice',{pri:2,rto:'4 hours'})]},
 state:{label:'State',doc:'STATE PACE PLAN',h1:'Keep your state reachable.',
  intro:'For a SWIC or ESF-2 lead. This is how counties, tribes, federal partners, and neighboring states reach you. Each essential function gets its own ladder, priority tier, RTO, owner, and a reach-out point outside the impact area. Availability and Compatibility count most, because the state must work across many systems it does not own.',
  whoL:'State or program',whoP:'e.g. State of Oregon, ESF-2',baseL:'Jurisdiction / region',baseP:'e.g. Oregon, FEMA Region 10',
  prefer:['s_lmr','firstnet','s_wan'],w:[1,2,2,1],wNote:'Availability and Compatibility count double in the auto-builder\'s tie-breaks, because the state must reach many systems it does not own.',owner:true,fnx:true,ro:true,
  fnIntro:'Set each function\'s priority tier and recovery time objective (RTO), and name a reach-out point outside the impact area for when everything in-state fails.',
  kitIntro:'Select the statewide systems and services you own, operate, or have agreements to use.',
  gd:{acc:'Backup paths won\'t interfere with ongoing operations and are consistent with the state COOP and emergency operations plan.',suit:'Each rung lists a mode, and its capacity and staffing meet the function\'s needs.',extra:{k:'Governance review',d:'The plan is consistent with the SCIP and has been reviewed by the SIEC or equivalent governance body.',att:'gov'}},
  assets:ASSETS_S,scen:SCEN_S,
  fns:[F('eoc','Counties and tribes reach the State EOC','voice',{pri:1,rto:'1 hour',ro:''}),F('iop','Responders reach us on statewide interoperable voice (ESF-2)','voice',{pri:1,rto:'Immediate',ro:''}),F('wrn','Public alerts & warnings','alert',{pri:1,rto:'30 minutes',ro:''}),F('sit','Lifeline status reaches us','data',{pri:2,rto:'4 hours',ro:''}),F('fed','Federal partners and neighboring states reach us','voice',{pri:2,rto:'4 hours',ro:''}),F('ldr','Leadership and agencies reach us','any',{pri:1,rto:'1 hour',ro:''})]},
 region:{label:'Region',doc:'REGION PACE PLAN',h1:'Keep your region reachable.',
  intro:'For a multi-state group or RECCWG. This is how member states, cross-border partners, and federal liaisons reach each other. Compatibility counts most: states have to reach systems they do not own, across borders, using shared channels, keys, and ALE settings. Each function has a priority, RTO, owner, and a reach-out point outside the impact area.',
  whoL:'Region or working group',whoP:'e.g. FEMA Region 10 RECCWG',baseL:'States / area covered',baseP:'e.g. AK, ID, OR, WA',
  prefer:['r_lmr','r_issi','r_wan','firstnet'],w:[1,1,3,1],wNote:'Compatibility counts triple in the auto-builder\'s tie-breaks, because a link that one state cannot use is not a link.',owner:true,fnx:true,ro:true,
  fnIntro:'Set each function\'s priority tier and recovery time objective (RTO), and name a reach-out point outside the impact area, such as a state or federal center that is unaffected.',
  kitIntro:'Select the interconnects and shared resources the member states can actually rely on.',
  gd:{acc:'Backup paths won\'t interfere with member states\' own continuity plans or ongoing operations.',suit:'Each rung lists a mode, and its capacity and staffing meet the function\'s needs.',extra:[{k:'Member concurrence',d:'Member states or working group members have reviewed the plan and agreed to the shared channels, talkgroups, keys, and ALE settings.',att:'gov'},{k:'Compatibility tested',d:'Cross-border talkgroups, ALE settings, and channel plans have been tested end to end between member states.',att:'compat'}]},
  assets:ASSETS_R,scen:SCEN_R,
  fns:[F('iop','Member states reach each other on voice','voice',{pri:1,rto:'Immediate',ro:''}),F('xbd','Cross-border partners reach us','voice',{pri:1,rto:'1 hour',ro:''}),F('sit','Situational awareness & resource sharing','data',{pri:2,rto:'4 hours',ro:''}),F('wrn','Multi-state alert coordination','alert',{pri:1,rto:'30 minutes',ro:''}),F('fed','Federal liaison reaches us (FEMA, CISA, DoD)','voice',{pri:2,rto:'4 hours',ro:''}),F('ldr','Leadership and member states reach us','any',{pri:1,rto:'1 hour',ro:''})]}
};

/* ================= state ================= */
/* Safety helpers. Plans come from localStorage and from save files people pass around, so every id is checked
   (safe charset, never __proto__/prototype/constructor) and every map keyed by an id has no prototype. */
const BADKEY=new Set(['__proto__','prototype','constructor']);
const own=(o,k)=>o!=null&&Object.prototype.hasOwnProperty.call(o,k);
const okId=s=>typeof s==='string'&&/^[A-Za-z0-9_-]{1,64}$/.test(s)&&!BADKEY.has(s);
const dict=()=>Object.create(null);
const NONE=Object.freeze(Object.create(null));
let TIER='personal';try{TIER=localStorage.getItem('pace-snap-tier')||'personal'}catch(e){}if(!own(TIERS,TIER))TIER='personal';
const T=()=>TIERS[TIER];
let S,SCEN,ASSETS;
/* Plan format version, stored inside every plan (v) and in save files (version). rev counts writes, so a tab that
   is behind another tab never overwrites it. Both stay first in the object so save() can read them cheaply. */
const PLAN_V=5;
const fresh=(k=TIER)=>{const t=TIERS[k];return{rev:0,v:PLAN_V,sample:false,who:'',by:'',base:'',partners:[],
 fns:JSON.parse(JSON.stringify(t.fns)),inv:dict(),custom:[],alts:[],manual:dict(),rate:dict(),contact:dict(),owner:dict(),mode:dict(),mon:dict(),tested:dict(),cad:dict(),trig:dict(),attest:{acc:false,suit:false},tab:t.fns[0].id}};
function loadState(){SCEN=T().scen;ASSETS=T().assets;let raw=null;try{raw=localStorage.getItem('pace-snap-v5-'+TIER)}catch(e){}
 BAD=null;LASTSAVED='';KNOWNREV=storedRev(TIER);
 /* If cleaning drops anything from the stored plan, keep the raw value as a backup first and say so (notice in the
    header card). If even the backup cannot be stored, open the recovery screen rather than lose the original. */
 try{const drops=[];S=raw?cleanPlan(TIER,JSON.parse(raw),drops):fresh();
  if(raw&&drops.length&&!keepBackup(TIER,raw,drops))throw new Error('Part of this plan could not be read ('+drops.join(', ')+') and there is no room to keep a backup of the original.');
  /* Nothing is written on load unless something changes (a fresh plan is not stored until it is edited, review #8);
     after a backup, the next render stores the cleaned plan. */
  if(!raw||!drops.length)LASTSAVED=bodyOf(S)}catch(e){S=fresh();BAD={tier:TIER,err:e}}
 const b=readBackup(TIER);BACKUP=b&&!b.dismissed?{when:b.when,drops:b.drops||[]}:null}
/* Crash safety. BAD: the stored plan for this tier could not be read. RECOVER: the recovery screen is showing for
   this tier. Nothing is saved for a tier in recovery, so the stored copy is never overwritten by accident. */
let BAD=null,RECOVER=null;
const planKey=k=>'pace-snap-v5-'+k;
/* Characters this app keeps in localStorage. Browsers allow about 5 million per site, and jdlee77.github.io is shared
   with the owner's other GitHub Pages projects, so warn well before that. */
const STORE_WARN=3e6;
const storeSize=()=>{let n=0;try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith('pace-snap'))n+=k.length+(localStorage.getItem(k)||'').length}}catch(e){}return n};
/* Every write goes through persist(). The first failure (storage full or blocked) shows a banner that stays until a
   write succeeds again, because otherwise everything typed after that point is lost on reload without warning. */
let SAVEFAIL=false;
function persist(k,v){if(ERASED)return false;try{localStorage.setItem(k,v);if(SAVEFAIL){SAVEFAIL=false;saveWarn()}return true}catch(e){if(!SAVEFAIL){SAVEFAIL=true;saveWarn()}return false}}
/* BLOCKED: another tab stored this tier in a form this tab cannot read (a newer version, or damaged data). This tab
   then stops saving, so it never overwrites it, and says so (review #6). */
let BLOCKED=false;
function saveWarn(){const b=$('savewarn');if(!b)return;b.hidden=!SAVEFAIL&&!BLOCKED;
 b.innerHTML=BLOCKED?'<b>This plan was changed in another tab in a way this tab can\'t read</b> (probably a newer version of PACE Snap). Changes here are not being saved. <button type="button" class="btn sm" data-act="reload">Reload the page</button>'
  :SAVEFAIL?'<b>Changes are not being saved on this device.</b> The browser refused to store them (storage is full or blocked). Use <button type="button" class="btn sm" data-act="saveFile">Save progress</button> now to keep a copy.':''}
const block=()=>{if(!BLOCKED){BLOCKED=true;saveWarn()}};
const storedRev=k=>{let raw=null;try{raw=localStorage.getItem(planKey(k))}catch(e){}const m=raw&&/^\{"rev":(\d+)/.exec(raw);return raw?(m?+m[1]:0):-1};
/* KNOWNREV: the stored revision this tab last read or wrote for the current tier. */
let LASTSAVED='',LASTTIER='',KNOWNREV=-1;try{LASTTIER=localStorage.getItem('pace-snap-tier')||'personal'}catch(e){}
const bodyOf=p=>JSON.stringify({...p,rev:0});
/* Returns 'conflict' when another tab's newer copy was loaded instead of writing (the caller may re-apply its edit). */
const save=()=>{if(RECOVER===TIER||ERASED||BLOCKED)return;if(LASTTIER!==TIER&&persist('pace-snap-tier',TIER))LASTTIER=TIER;const sr=storedRev(TIER);
 /* Deleted in another tab (for example Erase all) while this tab missed the event: do not write it back (review #3). */
 if(sr===-1&&KNOWNREV>0){S=fresh();KNOWNREV=-1;LASTSAVED=bodyOf(S);render();toast('This plan was erased in another tab.');return 'erased'}
 /* Another tab wrote this plan after we read it: show its version instead of overwriting it. */
 if(sr>KNOWNREV&&sr>0){try{S=cleanPlan(TIER,JSON.parse(localStorage.getItem(planKey(TIER))));KNOWNREV=sr;LASTSAVED=bodyOf(S);render();toast('This plan was changed in another tab. Showing the latest version.')}catch(e){block()}return 'conflict'}
 const body=bodyOf(S);if(body===LASTSAVED&&sr<=KNOWNREV)return;
 S.rev=Math.max(0,sr)+1;if(persist(planKey(TIER),JSON.stringify(S))){LASTSAVED=body;KNOWNREV=S.rev}};
const $=id=>document.getElementById(id);
/* The user's local calendar date as YYYY-MM-DD (toISOString() gives the UTC date, a day ahead on US evenings). */
const localDate=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const allAssets=()=>ASSETS.concat(S.custom);
/* id -> asset lookup, rebuilt when the tier's list or the custom items change (custom ids never clash with built-ins). */
let AMAP=null,AMK=[];
const asset=id=>{const c=S.custom;if(!AMAP||AMK[0]!==ASSETS||AMK[1]!==c||AMK[2]!==c.length){AMAP=new Map();ASSETS.forEach(a=>AMAP.set(a.id,a));c.forEach(a=>{if(!AMAP.has(a.id))AMAP.set(a.id,a)});AMK=[ASSETS,c,c.length]}return AMAP.get(id)};
/* Per-frame memo for view(), drill results and gates(). Only active inside frame(fn) (a render, light() or an export),
   where the plan does not change; outside a frame every call recomputes. */
let FRAME=null;
function frame(fn){if(FRAME)return fn();FRAME=new Map();try{return fn()}finally{FRAME=null}}
const memo=(k,fn)=>{if(!FRAME)return fn();if(FRAME.has(k))return FRAME.get(k);const v=fn();FRAME.set(k,v);return v};
const effR=a=>S.rate[a.id]||a.r;
const invList=()=>allAssets().filter(a=>S.inv[a.id]);
const activeFns=()=>S.fns.filter(f=>f.on);
const fnById=id=>S.fns.find(f=>f.id===id);
const fnType=id=>fnById(id)?.type||'any';
const suits=(a,type)=>type==='any'||!a.u||a.u.includes(TCH[type]);
const curTab=()=>{const a=activeFns();if(!a.find(f=>f.id===S.tab))S.tab=a[0]?.id;return S.tab};

/* ================= engine ================= */
function drillRungs(L,sc,assume){const fails=[];
 for(let i=0;i<L.length;i++){const R=L[i],A=R.a?asset(R.a):null;if(!A){fails.push({i,why:'empty rung'});continue}
  const kp=A.path.filter(p=>sc.kp.includes(p)),kc=(A.cond||[]).filter(c=>sc.kc.includes(c));
  let why=kp.length?PATHS[kp[0]]+' down':kc.length?'needs '+CONDS[kc[0]]:(sc.rule&&sc.rule(R))?sc.why:'';
  /* An empty rung above also means callers cannot reach the rungs above. */
  if(!why&&!isMon(R,sc,assume||fails.length>0))why='not monitored: '+monWhy(R);
  if(!why)return{ok:true,lvl:i,fails};fails.push({i,why})}
 return{ok:false,fails}}
function combos(arr,k){const out=[];const rec=(s,cur)=>{if(cur.length===k){out.push(cur.slice());return}
 for(let i=s;i<arr.length;i++){const a=arr[i];if(cur.some(c=>c.path.some(p=>a.path.includes(p))))continue;cur.push(a);rec(i+1,cur);cur.pop()}};rec(0,[]);return out}
const bw=a=>a.bw??3;
const conv=a=>a.r.reduce((t,v,i)=>t+v*T().w[i],0);
const order=set=>set.slice().sort((x,y)=>bw(x)-bw(y)||conv(y)-conv(x));
const toRungs=set=>set.map(a=>({a:a.id,r:[...a.r],mon:monDefault(a)}));
/* Each asset's drill result is fixed per scenario, so it is computed once as two bit masks over SCEN:
   top = holds as the first rung, low = holds below a rung that failed (only differs for "callers cannot reach the
   rungs above" triggers). A ladder of assets with no empty rungs holds in scenario s if its first rung's top bit or
   any later rung's low bit is set. This gives exactly the drillRungs() result for auto-built ladders. */
function drillMasks(a){const r={a:a.id,r:a.r,mon:monDefault(a)};let top=0,low=0;
 SCEN.forEach((s,i)=>{if(drillRungs([r],s,false).ok)top|=1<<i;if(drillRungs([r],s,true).ok)low|=1<<i});return{top,low}}
const bits=m=>{let n=0;while(m){m&=m-1;n++}return n};
function scoreSet(set,M){const o=order(set);let held=M.get(o[0].id).top;for(let i=1;i<o.length;i++)held|=M.get(o[i].id).low;
 const solo=o.reduce((t,a)=>t+bits(M.get(a.id).low),0);
 return [bits(held),-set.filter(a=>a.r[1]<2||a.r[3]<2).length,Math.min(2,set.filter(a=>T().prefer.includes(a.id)).length),set.some(a=>bw(a)===1)?1:0,Math.min(2,set.filter(a=>bw(a)<=2).length),solo,set.reduce((t,a)=>t+conv(a),0)]}
const better=(a,b)=>{for(let i=0;i<a.length;i++){if(a[i]!==b[i])return a[i]>b[i]}return false};
let AUTOS={},AUTOKEY='';
function computeAuto(type){const inv=invList().filter(a=>suits(a,type)).map(a=>({...a,r:effR(a)}));
 const M=new Map(inv.map(a=>[a.id,drillMasks(a)]));
 for(let k=Math.min(4,inv.length);k>0;k--){const cs=combos(inv,k);if(!cs.length)continue;
  let best=null,bs=null;cs.forEach(c=>{const s=scoreSet(c,M);if(!bs||better(s,bs)){best=c;bs=s}});
  return{ids:order(best).map(a=>a.id),k,pool:inv.length}}
 return{ids:[],k:0,pool:inv.length}}
/* The auto-built ladders depend only on the tier, the kit (with ratings and custom items' paths) and which function
   types are on, so they are rebuilt only when that key changes. Tab switches, typing and attestations reuse them. */
const autoKey=()=>TIER+'|'+[...new Set(activeFns().map(f=>f.type||'any'))].sort().join(',')+'|'+invList().map(a=>[a.id,effR(a).join(''),a.path.join('+'),(a.cond||[]).join('+'),bw(a),a.u||''].join(':')).sort().join(';');
function computeAutos(){const k=autoKey();if(k===AUTOKEY)return;AUTOKEY=k;AUTOS={};new Set(S.fns.filter(f=>f.on).map(f=>f.type||'any')).forEach(t=>AUTOS[t]=computeAuto(t))}
const autoOf=fid=>AUTOS[fnType(fid)]||(AUTOS[fnType(fid)]=computeAuto(fnType(fid)));
/* A customized ladder only shows rungs whose asset is still in the kit. */
const ladderIds=fid=>S.manual[fid]?S.manual[fid].map(id=>id&&S.inv[id]?id:''):[0,1,2,3].map(i=>autoOf(fid).ids[i]||'');
/* Taking an item out of the kit also empties its rungs on customized ladders. */
const dropFromLadders=id=>{for(const f of Object.keys(S.manual))S.manual[f]=S.manual[f].map(x=>x===id?'':x)};
const rungsOf=(ids,f)=>ids.map(id=>{const A=id?asset(id):null;return{a:id,r:A?effR(A):[2,2,2,2],mon:A?(f?monEff(f,id):monDefault(A)):undefined}});
const clashes=ids=>{const out=[];for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){const A=ids[i]&&asset(ids[i]),B=ids[j]&&asset(ids[j]);if(!A||!B)continue;
 const sh=A.id===B.id?['same asset']:A.path.filter(p=>B.path.includes(p)).map(p=>PATHS[p]);if(sh.length)out.push({i,j,sh})}return out};
const filled=ids=>ids.filter(Boolean).length;
const cget=(o,f,id)=>(S[o][f]||NONE)[id];
const contactOf=(f,id)=>cget('contact',f,id)||'';
const ownerOf=(f,id)=>cget('owner',f,id)||'';
const modeOf=(f,id)=>cget('mode',f,id)??(asset(id)?.m||'');
const cadOf=(f,id,i)=>cget('cad',f,id)??(id==='runner'?'annually':DEFCAD[i]);
const trigOf=(f,i)=>cget('trig',f,i)??DEFTRIG[i];
function view(f){return memo('v|'+f,()=>view0(f))}
function view0(f){const ids=ladderIds(f);return{ids,L:rungsOf(ids,f),cl:clashes(ids),rows:LEVELS.map((l,i)=>{const id=ids[i],A=id?asset(id):null;
 return{i,l,id,A,mode:A?modeOf(f,id):'',contact:A?contactOf(f,id):'',owner:A?ownerOf(f,id):'',mon:A?monEff(f,id):null,tested:A?((S.tested[f]||NONE)[id]||''):'',r:A?effR(A):[2,2,2,2],cad:A?cadOf(f,id,i):'monthly',trig:i<3?trigOf(f,i):''}})}}
const drillF=(f,s)=>memo('d|'+f+'|'+s.id,()=>drillRungs(view(f).L,s));
const fnSub=f=>T().fnx?`Tier ${f.pri} | RTO ${f.rto||'not set'}`:TYPES[f.type||'any'];

function rationale(ids,i,f){const R=rungsOf(ids,f),A=asset(ids[i]),out=[];
 out.push(['Primary: your everyday path, the highest-throughput, easiest option for this function.','Alternate: the first fallback, on a different network than Primary.','Contingency: a strategic fallback that survives what takes out the rungs above it.','Emergency: the most self-reliant path left for this function.'][i]);
 const carried=SCEN.filter(s=>{const d=drillRungs(R,s);return d.ok&&d.lvl===i}).map(s=>s.name);
 if(i===0){const br=SCEN.filter(s=>{const d=drillRungs(R,s);return !(d.ok&&d.lvl===0)}).map(s=>s.name);
  out.push(br.length?`Holds in ${SCEN.length-br.length} of ${SCEN.length} drills. Breaks in: ${br.join(', ')}. That is what the lower rungs are for.`:'Holds in every drill on its own.')}
 else out.push(carried.length?`Carries the load in: ${carried.join(', ')}.`:'Backstop: adds depth if a rung above is degraded rather than down.');
 const others=ids.filter((x,j)=>x&&j!==i).flatMap(x=>asset(x).path);
 out.push(`Rides ${A.path.map(p=>PATHS[p]).join(' + ')}${A.path.some(p=>others.includes(p))?'. This path is shared with another rung, so a failure there hits both.':', a path no other rung uses.'}`);
 if(f)out.push('Monitoring: '+monShort(monEff(f,ids[i]))+'.');
 const weak=RATE.filter((_,k)=>effR(A)[k]<2).map(r=>r[0]);
 if(weak.length)out.push(`Watch: rated 1 on ${weak.join(' and ')}. Train or upgrade to raise it.`);
 out.push(A.t||'Custom asset. Confirm its path and power before relying on it.');return out}
function gapAdvice(ids,type,f){const R=rungsOf(ids,f);const lost=SCEN.filter(s=>!drillRungs(R,s).ok);if(!lost.length)return null;
 const paths=new Set(ids.filter(Boolean).flatMap(x=>asset(x).path));
 const sug=ASSETS.filter(a=>!S.inv[a.id]&&suits(a,type)&&!a.path.some(p=>paths.has(p))&&lost.every(s=>drillRungs([{a:a.id,r:[...a.r],mon:monDefault(a)}],s,true).ok))
  .sort((x,y)=>y.r.reduce((t,v)=>t+v,0)-x.r.reduce((t,v)=>t+v,0)).slice(0,3).map(a=>a.name);
 return{lost:lost.map(s=>s.name),sug}}
/* gapAdvice() as HTML: the drills a ladder still loses, and up to three kit additions that would close them all. */
const gapText=g=>g?`This ladder is still lost in: <b>${esc(g.lost.join(', '))}</b>.${g.sug.length?` Adding any one of these would close it: ${esc(g.sug.join(', '))}.`:''}`:'';
function gates(){return memo('gates',gates0)}
function gates0(){const Fs=activeFns(),V=Fs.map(f=>view(f.id));const has=Fs.length>0&&invList().length>0;const full=has&&V.every(v=>filled(v.ids)===4);
 const need=fn=>{let m=0;V.forEach(v=>v.rows.forEach(r=>{if(r.A&&!fn(r))m++}));return m};
 const emptyRungs=V.reduce((t,v)=>t+4-filled(v.ids),0);
 const weak=need(r=>r.r[1]>=2&&r.r[3]>=2),nocon=need(r=>r.contact.trim()),nomode=need(r=>r.mode.trim()),noown=T().owner?need(r=>r.owner.trim()):0;
 const noro=T().ro?Fs.filter(f=>!(f.ro||'').trim()).length:0;
 const norto=T().fnx?Fs.filter(f=>!(f.rto||'').trim()).length:0;
 const clashN=V.reduce((t,v)=>t+v.cl.length,0);const lost=Fs.filter(f=>SCEN.some(sc=>!drillF(f.id,sc).ok)).length;
 const monBad=need(r=>{const m=r.mon;return m.confirmed&&(m.m==='always'||m.m==='hours'||(m.m==='trig'&&(m.t||[]).length>0&&(m.rd||'').trim())||(m.m==='sched'&&(m.sched||'').trim()))});
 const cm=[];if(!full)cm.push('Fill every rung');else{if(nocon)cm.push(`${nocon} contact${nocon===1?'':'s'} missing`);if(noown)cm.push(`${noown} owner${noown===1?'':'s'} missing`);if(norto)cm.push(`${norto} RTO${norto===1?'':'s'} missing`);if(noro)cm.push(`${noro} reach-out point${noro===1?'':'s'} missing`)}
 const out=[
 {k:'Feasible',ok:full&&weak===0,d:'Every rung is filled and rated Availability 2+ and Ease 2+.',miss:!full?`${emptyRungs} empty rung${emptyRungs===1?'':'s'}`:weak?`${weak} rung${weak===1?'':'s'} rated 1 on Availability or Ease`:''},
 {k:'Acceptable',ok:S.attest.acc,d:T().gd.acc,att:'acc',miss:'Confirm below'},
 {k:'Suitable',ok:S.attest.suit&&full&&nomode===0,d:T().gd.suit,att:'suit',miss:!S.attest.suit?'Confirm below':nomode?`${nomode} mode${nomode===1?'':'s'} blank`:'Fill every rung'},
 {k:'Distinguishable',ok:full&&clashN===0,d:'No two rungs in a ladder share a path.',miss:clashN?`${clashN} shared path${clashN===1?'':'s'}`:'Fill every rung'},
 {k:'Complete',ok:full&&cm.length===0,d:'Every rung has a contact or ID'+(T().owner?', an owner':'')+(T().fnx?', and every function an RTO':'')+(T().ro?' and a reach-out point':'')+'.',miss:cm.join(', ')},
 {k:'Monitored',ok:full&&monBad===0,d:'Every rung says when someone is listening. Triggered rungs name the events and a start-up time. Scheduled rungs give the schedule.',miss:!full?'Fill every rung':`${monBad} rung${monBad===1?'':'s'} need confirming, a trigger, a schedule, or a start-up time`},
 {k:'Survives every drill',ok:full&&lost===0,d:'Every ladder holds through every outage drill, whatever the hazard.',miss:lost?`${lost} function${lost===1?'':'s'} lost in a drill`:'Fill every rung'}];
 [].concat(T().gd.extra||[]).forEach(ex=>out.push({k:ex.k,ok:!!S.attest[ex.att],d:ex.d,att:ex.att,miss:'Confirm below'}));
 return out}
function summary(){const Fs=activeFns();const inv=invList().length;
 const pips=SCEN.map(s=>Fs.length>0&&inv>0&&Fs.every(f=>drillF(f.id,s).ok));
 const held=pips.filter(Boolean).length;const full=Fs.length>0&&Fs.every(f=>{const v=view(f.id);return filled(v.ids)===4&&!v.cl.length});
 /* Ironclad needs every drill held and every readiness gate passed (D3). */
 return{pips,held,full,ironclad:inv>0&&held===SCEN.length&&full&&gates().every(g=>g.ok),none:inv<1}}

/* ================= render ================= */
const pathChips=a=>a.path.map(p=>`<span class="chip path">${esc(PATHS[p])}</span>`).join('')+(a.cond||[]).map(c=>`<span class="chip">${esc(CONDS[c])}</span>`).join('')+(a.u&&a.u.length<3?`<span class="chip">${a.u.split('').map(c=>({v:'voice',d:'data',a:'alerts'}[c])).join(' + ')}</span>`:'');
function renderStatus(){const s=summary(),G=gates();const n=SCEN.length-s.held;
 const open=G.filter(g=>!g.ok).length;
 $('status').innerHTML=`<span class="vtag ${s.none?'none':s.ironclad?'ok':'gap'}">${s.none?'Pick your kit':s.ironclad?'Ironclad':n?n+' gap'+(n===1?'':'s'):`Drills held · ${open} gate${open===1?'':'s'} open`}</span>
 <span class="vcount" title="${s.held} of ${SCEN.length} drills held">${s.held}/${SCEN.length} drills</span><span class="pips" title="${s.held} of ${SCEN.length} drills held">${s.pips.map((p,i)=>`<span class="pip ${p?'ok':''}" title="${esc(SCEN[i].name)}"></span>`).join('')}</span>
 <span class="vmeta">${G.filter(g=>g.ok).length}/${G.length} gates</span>`}
function renderHead(){const t=T();$('tierName').textContent='· '+t.label;
 $('head').innerHTML=`<section class="card"><span class="eyebrow">${t.label} PACE plan</span>
 <div class="tiers" role="group" aria-label="Plan tier">${Object.entries(TIERS).map(([k,v])=>`<button type="button" data-act="tier" data-id="${k}" aria-pressed="${k===TIER}">${v.label}</button>`).join('')}</div>
 <h1 id="planh" tabindex="-1">${t.h1}</h1><p class="muted">${t.intro}</p>
 <div class="row g8"><button type="button" class="btn sm" data-act="help">Guided setup</button><button type="button" class="btn sm" data-act="saveFile">Save progress</button><button type="button" class="btn sm" data-act="loadFile">Load progress</button><button type="button" class="btn sm" data-act="allPdf">Download all plans (PDF)</button><button type="button" class="btn sm" data-act="sample">${SAMPLEARM?'Replace my plan? Click again':'Load sample plan'}</button><label class="themesel">Theme<select id="theme" data-chg="theme">${[['system','Match device'],['light','Light'],['dark','Dark']].map(([k,v])=>`<option value="${k}" ${THEME===k?'selected':''}>${v}</option>`).join('')}</select></label></div>
 <nav class="secnav" aria-label="Sections"><a href="#s-fns">1 Reasons</a><a href="#s-kit">2 Kit</a><a href="#s-plan">3 Ladders</a><a href="#s-matrix">Shared plan</a><a href="#s-drill">4 Stress test</a><a href="#s-ready">5 Ready and share</a>${ppOn()?'<a href="#s-partners">6 Partners</a>':''}</nav>
 ${BACKUP?`<div class="flag warn" role="status"><b>Part of this plan couldn't be read and was left out:</b> ${esc(BACKUP.drops.join(', '))}. The original was kept as a backup on this device.<div class="row g8 mt6"><button type="button" class="btn sm" data-act="backupGet">Download original</button><button type="button" class="btn sm" data-act="backupHide">Dismiss</button></div></div>`:''}
 ${PENDINGLOAD?(P=>`<div class="flag warn" role="alert"><b>${P.hit.length?`Replace your ${esc(P.hit.map(k=>TIERS[k].label).join(', ').replace(/, ([^,]*)$/,' and $1'))} plan${P.hit.length===1?'':'s'} in this browser?`:'Load this file?'}</b> The file has ${P.n} plan${P.n===1?'':'s'}. Plans it does not include are kept.
  ${Object.keys(P.drops).length?`<div class="mt6">Parts of the file can't be read and will be left out: ${Object.entries(P.drops).map(([k,d])=>`<b>${esc(TIERS[k].label)}:</b> ${esc(d.join(', '))}`).join('; ')}.</div>`:''}
  <div class="row g8 mt6"><button type="button" class="btn sm pri" data-act="loadConfirm">${P.hit.length?'Replace':'Load'}</button><button type="button" class="btn sm" data-act="loadCancel">Cancel</button></div></div>`)(PENDINGLOAD):''}
 ${S.sample?`<div class="flag warn"><b>This is a sample plan</b> with made-up contacts, so you can see what a finished plan looks like. <div class="row g8 mt6"><button type="button" class="btn sm pri" data-act="clearSample">Clear sample and start my own</button></div></div>`:''}
 <div class="grid2">
  <label class="fld">${t.whoL}<input type="text" id="who" maxlength="120" data-bind="who" placeholder="${esc(t.whoP)}" value="${esc(S.who)}"></label>
  <label class="fld">${t.baseL}<input type="text" id="base" data-bind="base" placeholder="${esc(t.baseP)}" value="${esc(S.base)}"></label>
  ${t.owner?`<label class="fld">Prepared by<input type="text" id="by" data-bind="by" placeholder="Name and role" value="${esc(S.by)}"></label>`:''}
 </div></section>`}
function renderFns(){const t=T();
 $('fns').innerHTML=`<section class="card" id="s-fns"><h2><span class="n">1</span>What people need to reach you for</h2><p class="muted">Each reason gets its own contact ladder: the ordered ways people can reach you for that purpose. ${t.fnIntro}</p>
 <div class="fnlist">${S.fns.map((f,i)=>`<div class="fnrow ${t.fnx?'x2':''} ${f.on?'':'off'}">
  <input type="checkbox" id="fn-${i}" data-act="fnToggle" data-idx="${i}" ${f.on?'checked':''} aria-label="Include ${esc(f.name)}">
  <textarea id="fname-${i}" class="fname" rows="1" maxlength="120" data-bind="fns.${i}.name" data-rer="1" aria-label="Function name">${esc(f.name)}</textarea>
  <select id="ftype-${i}" data-chg="fntype" data-idx="${i}" aria-label="Function type">${Object.entries(TYPES_S).map(([k,v])=>`<option value="${k}" ${(f.type||'any')===k?'selected':''}>${v}</option>`).join('')}</select>
  ${t.fnx?`<select id="fpri-${i}" data-chg="fnpri" data-idx="${i}" aria-label="Priority tier (1 is highest)">${[1,2,3].map(n=>`<option value="${n}" ${+f.pri===n?'selected':''}>Tier ${n}</option>`).join('')}</select>
  <input type="text" id="frto-${i}" data-bind="fns.${i}.rto" data-rer="1" value="${esc(f.rto||'')}" placeholder="RTO, e.g. 1 hour" aria-label="Recovery time objective">`:''}
  ${f.custom?`<button type="button" class="btn sm" data-act="fnDel" data-idx="${i}" aria-label="Remove ${esc(f.name)}">Remove</button>`:'<span></span>'}</div>`).join('')}</div>
 <div class="fnadd"><input type="text" id="newfn" maxlength="120" placeholder="Add a function" aria-label="New function name"><select id="newtype" aria-label="New function type">${Object.entries(TYPES_S).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select><button type="button" class="btn sm" data-act="addFn">Add</button></div>
 </section>`}
function renderKit(){const groups=[...new Set(allAssets().map(a=>a.g))];const types=[...new Set(activeFns().map(f=>f.type||'any'))];
 $('kit').innerHTML=`<section class="card" id="s-kit"><h2><span class="n">2</span>Your kit</h2>
 <p class="muted">${T().kitIntro} Blue tags are the path each asset rides. Grey tags are what it needs to work.</p>
 ${!invList().length?`<div class="flag warn">Your kit is empty. Select what you carry and can operate, and the plan builds itself.</div>`:''}
 <div class="kitsum"><b>${invList().length}</b> selected${invList().length?' <button type="button" class="btn sm" data-act="clearKit">Clear kit</button>':''}${invList().length?' · usable distinct paths: '+types.map(ty=>`${ty==='any'?'all functions':TYPES[ty].split(' /')[0].toLowerCase()} <b>${(AUTOS[ty]||{k:0}).k}</b>`).join(', '):''}${types.some(ty=>invList().length&&(AUTOS[ty]||{k:0}).k<4)?' <span class="flag warn">A full ladder needs four</span>':''}</div></section>
 ${groups.map((g,gi)=>`<section class="card inv-group"><h3>${esc(g)}</h3><div class="assets">${allAssets().filter(a=>a.g===g).map(a=>`<div class="astw"><button type="button" class="asset" data-act="inv" data-id="${esc(a.id)}" aria-pressed="${!!S.inv[a.id]}"><span class="nm">${esc(a.name)}<span class="ck">${S.inv[a.id]?'✓ In kit':'+ Add'}</span></span><span class="nt">${esc(a.note)}</span><span class="tags">${pathChips(a)}</span></button>${S.custom.some(c=>c.id===a.id)?`<button type="button" class="btn sm" data-act="delAsset" data-id="${esc(a.id)}" aria-label="Remove ${esc(a.name)} from the kit list">Remove your item</button>`:''}</div>`).join('')}</div>${addForm(gi,g)}</section>`).join('')}
 <section class="card"><h3>Add a new module</h3><p class="muted">For gear that fits none of the groups above.</p>
  ${addForm('new','')}</section>`}
function addForm(gi,g){return `<details class="addit"><summary>${g?'Add an item to '+esc(g):'Add a module and its first item'}</summary>
  <div class="grid2">${gi==='new'?`<label class="fld">Module name<input type="text" id="cg-new" placeholder="e.g. Local partners"></label>`:''}<label class="fld">Item name<input type="text" id="cn-${gi}" placeholder="e.g. County EOC satellite VoIP"></label>
  <label class="fld">Path it rides<select id="cp-${gi}">${Object.entries(PATHS).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label>
  <label class="fld">Mode<input type="text" id="cm-${gi}" placeholder="Voice, text, data"></label></div>
  <div class="row">${Object.entries(CONDS).map(([k,v])=>`<label class="row g4 fs13"><input type="checkbox" class="cc-${gi}" value="${k}"> needs ${v}</label>`).join('')}</div>
  <div><button type="button" class="btn sm" data-act="addAsset" data-gi="${gi}">Add to kit</button></div></details>`}
function tabsHTML(){return `<div class="tabs" role="group" aria-label="Reason to reach you">${activeFns().map(f=>{const v=view(f.id);const ok=filled(v.ids)===4&&!v.cl.length;
 return `<button type="button" data-act="tab" data-id="${esc(f.id)}" aria-pressed="${f.id===curTab()}"><span class="dot ${v.cl.length?'bad':ok?'ok':''}"></span>${esc(f.name)}</button>`}).join('')}</div>`}
function renderPlan(){const t=T();
 if(!invList().length||!activeFns().length){$('plan').innerHTML=`<section class="card" id="s-plan"><h2><span class="n">3</span>How others reach you</h2><div class="flag warn">${!activeFns().length?'Turn on at least one function in section 1.':'Select the gear you have in section 2. The plan builds itself as soon as you do.'}</div></section>`;return}
 const f=curTab(),fo=fnById(f);const v=view(f);const manual=!!S.manual[f];const au=autoOf(f);const gap=gapAdvice(v.ids,fo.type||'any',f);
 $('plan').innerHTML=`<section class="card" id="s-plan"><h2><span class="n">3</span>How others reach you</h2>
 <p class="muted">One ladder per reason: four ways to reach you, on four distinct paths, in the order callers should try them. Put the contact details others will use, and say when you are listening on each.</p>
 <div class="tip"><b>Auto-build weighting.</b> ${t.wNote}</div>
 ${tabsHTML()}
 <div class="row g8"><h3 class="fx200">${esc(fo.name)}</h3><span class="chip">${esc(fnSub(fo))}</span></div>
 <div class="autobar ${manual?'':'auto'}"><span>${manual?'<b>Customized ladder.</b> You changed this function\'s rungs.':'<b>Auto-built from your kit.</b> Change any rung to customize.'}</span>${manual?'<button type="button" class="btn sm" data-act="resetAuto">Reset to auto</button>':''}</div>
 ${t.ro?`<label class="fld">Reach-out point outside the impact area<input type="text" id="ro-${esc(f)}" data-bind="fns.${S.fns.findIndex(x=>x.id===f)}.ro" value="${esc(fo.ro||'')}" placeholder="e.g. Neighboring state EOC duty officer, 555-0100"></label>`:''}
 ${au.k<4&&!manual?`<div class="flag warn">Your kit has only ${au.k} mutually distinct path${au.k===1?'':'s'} suited to this function${fo.type&&fo.type!=='any'?' ('+TYPES[fo.type].toLowerCase()+')':''}. Add more in section 2.</div>`:''}
 <div class="rungs">${v.rows.map(r=>{const bad=v.cl.filter(c=>c.i===r.i||c.j===r.i);const why=r.A?rationale(v.ids,r.i,f):null;
  const pool=invList().filter(a=>suits(a,fo.type||'any')||a.id===r.id);
  return `<div class="rung ${bad.length?'clash':''} ${r.A?'':'empty'}"><span class="lvl ${r.l.c}">${r.l.k}</span><div class="body">
   <div class="hd"><b>${r.l.name}</b><span>${r.l.blurb}</span></div>
   <div class="fields">
    <label class="fld">Asset<select id="a-${esc(f)}-${r.i}" data-chg="swap" data-i="${r.i}"><option value="">${r.A?'(Empty this rung)':'Choose from your kit'}</option>${pool.map(a=>`<option value="${esc(a.id)}" ${r.id===a.id?'selected':''}>${esc(a.name)}</option>`).join('')}</select></label>
    <label class="fld">Mode<input type="text" id="m-${esc(f)}-${r.i}" data-bind="mode.${esc(f)}.${esc(r.id)}" value="${esc(r.mode)}" placeholder="Voice, SMS, email…" ${r.A?'':'disabled'}></label>
    <label class="fld">How others reach you<input type="text" id="c-${esc(f)}-${r.i}" maxlength="200" data-bind="contact.${esc(f)}.${esc(r.id)}" value="${esc(r.contact)}" placeholder="Number, frequency, talkgroup, call sign" ${r.A?'':'disabled'}></label>
    ${t.owner?`<label class="fld">Answered by (who monitors it)<input type="text" id="o-${esc(f)}-${r.i}" data-bind="owner.${esc(f)}.${esc(r.id)}" value="${esc(r.owner)}" placeholder="Name or role" ${r.A?'':'disabled'}></label>`:''}
   </div>
   ${r.A?monBlock(f,r):''}
   ${r.A?`<div class="row g4">${pathChips(r.A)}</div>
   <div class="pc">${RATE.map((rt,k)=>`<div class="pcrow ${t.w[k]>1?'wt':''}"><span class="lb">${rt[0]}${t.w[k]>1?' ×'+t.w[k]:''}<small>${rt[1]}</small></span><span class="seg" role="group" aria-label="${rt[0]}">${[1,2,3].map(n=>`<button type="button" data-act="rate" data-id="${esc(r.id)}" data-k="${k}" data-v="${n}" aria-pressed="${r.r[k]===n}">${n}</button>`).join('')}</span></div>`).join('')}</div>`:''}
   ${bad.filter(c=>c.j===r.i).map(c=>`<div class="flag bad">Shares <b>${esc(c.sh.join(', '))}</b> with ${LEVELS[c.i].name}. If that path fails, both rungs fail.</div>`).join('')}
   ${why?`<details class="why" open><summary>Why this rung</summary><ul>${why.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></details>`:''}
  </div></div>
  ${r.i<3?`<div class="trig"><span class="arrow"><span class="lvl sm ${r.l.c}">${r.l.k}</span>→<span class="lvl sm ${LEVELS[r.i+1].c}">${LEVELS[r.i+1].k}</span> Callers try ${LEVELS[r.i+1].name} if…</span>
   <input type="text" id="tr-${esc(f)}-${r.i}" maxlength="300" data-bind="trig.${esc(f)}.${r.i}" value="${esc(r.trig)}" aria-label="Trigger from ${r.l.name}">
   ${r.A?`<label class="fld mw240">Test ${esc(r.A.name)}<select id="t-${esc(f)}-${r.i}" data-chg="cad" data-id="${esc(r.id)}" data-i="${r.i}">${Object.keys(CAD).map(k=>`<option value="${k}" ${r.cad===k?'selected':''}>${k[0].toUpperCase()+k.slice(1)}</option>`).join('')}</select></label>`:''}</div>`:''}`}).join('')}</div>
 ${gap?`<div class="flag bad">${gapText(gap)}</div>`:'<div class="flag good">This ladder holds in every drill.</div>'}
 </section>${altsHTML()}`}
const altList=()=>{S.alts=S.alts||[];return S.alts.filter(x=>S.inv[x.id]&&asset(x.id))};
const altLine=x=>`${asset(x.id).name}${x.contact?` (${x.contact})`:''}${x.note?` - ${x.note}`:''}`;
function altsHTML(){S.alts=S.alts||[];const used=new Set(S.alts.map(x=>x.id));const pool=invList().filter(a=>!used.has(a.id));
 return `<section class="card"><h3>Backup methods <span class="chip">${altList().length}</span></h3>
 <p class="muted">Extra ways to reach you that are not on a P/A/C/E ladder: a second or third carrier, a spare radio, another email. They stay out of the ladders and drills, and appear as one short list in the shared plan.</p>
 ${S.alts.map((x,i)=>asset(x.id)&&S.inv[x.id]?`<div class="altrow"><b>${esc(asset(x.id).name)}</b><label class="fld">How others reach you<input type="text" id="ac-${i}" maxlength="200" data-bind="alts.${i}.contact" value="${esc(x.contact||'')}" placeholder="Number, address, call sign"></label><label class="fld">Note<input type="text" id="an-${i}" data-bind="alts.${i}.note" value="${esc(x.note||'')}" placeholder="e.g. Verizon, covers the coast"></label><button type="button" class="btn sm" data-act="altDel" data-idx="${i}" aria-label="Remove ${esc(asset(x.id).name)}">Remove</button></div>`:'').join('')}
 ${pool.length?`<div class="row g8"><label class="fld fx220">Add from your kit<select id="altpick"><option value="">Choose a method</option>${pool.map(a=>`<option value="${esc(a.id)}">${esc(a.name)}</option>`).join('')}</select></label><button type="button" class="btn sm" data-act="altAdd">Add</button></div>`:'<p class="muted">Every kit item is already listed.</p>'}</section>`}
function monBlock(f,r){const m=r.mon;
 return `<div class="mon ${m.confirmed?'':'sugg'}"><div class="monhd"><span class="eyebrow">When you are listening</span>${m.confirmed?'':`<span class="chip">Suggested</span><button type="button" class="btn sm" data-act="monOk" data-f="${esc(f)}" data-id="${esc(r.id)}">Accept</button>`}</div>
 <div class="fields"><label class="fld">Monitoring<select id="mon-${esc(f)}-${r.i}" data-chg="mon" data-id="${esc(r.id)}">${Object.entries(MONLAB).map(([k,v])=>`<option value="${k}" ${m.m===k?'selected':''}>${v}</option>`).join('')}</select></label>
 ${m.m==='trig'?`<label class="fld">Ready within<input type="text" id="rd-${esc(f)}-${r.i}" data-bind="mon.${esc(f)}.${esc(r.id)}.rd" value="${esc(m.rd||'')}" placeholder="e.g. 15 minutes"></label>`:''}
 ${m.m==='sched'?`<label class="fld">Schedule<input type="text" id="sc-${esc(f)}-${r.i}" data-bind="mon.${esc(f)}.${esc(r.id)}.sched" value="${esc(m.sched||'')}" placeholder="e.g. Net 0800 and 1600 daily"></label>`:''}
 <label class="fld">Last tested<input type="date" id="lt-${esc(f)}-${r.i}" data-bind="tested.${esc(f)}.${esc(r.id)}" value="${ISO.test(r.tested)?esc(r.tested):''}">${r.tested&&!ISO.test(r.tested)?`<small class="miss">Saved as "${esc(r.tested)}", which is not a date. Pick the date again.</small>`:''}</label></div>
 ${m.m==='trig'?`<div><div class="muted fs125 mb4">You start listening when (all hazards):</div><div class="evs" role="group" aria-label="You start listening when">${TRIG_EVENTS.map(e=>`<button type="button" class="ev" data-act="monTrig" data-f="${esc(f)}" data-id="${esc(r.id)}" data-e="${e.id}" aria-pressed="${(m.t||[]).includes(e.id)}">${e.name}</button>`).join('')}</div></div>`:''}</div>`}
function monSummary(){const rows=new Map();activeFns().forEach(f=>view(f.id).rows.forEach(r=>{if(!r.A)return;const k=r.id+'|'+r.contact;if(!rows.has(k))rows.set(k,{A:r.A,contact:r.contact,mon:r.mon,owner:r.owner,fns:[]});rows.get(k).fns.push(f.name)}));return[...rows.values()]}
const itemLine=x=>`${x.A.name}${x.contact?` (${x.contact})`:''}${x.mon.m==='trig'&&x.mon.rd?` | ready in ${x.mon.rd}`:''}${x.mon.m==='sched'&&x.mon.sched?` | ${x.mon.sched}`:''}`;
function listenRows(){const it=monSummary();
 const rows=[['Always (24/7)',it.filter(x=>x.mon.m==='always')]];
 TRIG_EVENTS.forEach(e=>{const l=it.filter(x=>x.mon.m==='trig'&&(x.mon.t||[]).includes(e.id));if(l.length)rows.push([e.name,l])});
 const sc=it.filter(x=>x.mon.m==='sched');if(sc.length)rows.push(['Scheduled check-ins',sc]);
 const bh=it.filter(x=>x.mon.m==='hours');if(bh.length)rows.push(['Business hours only (not monitored overnight)',bh]);
 return rows.filter(r=>r[1].length)}
function renderMatrix(){const Fs=activeFns();if(!invList().length||!Fs.length){$('matrix').innerHTML='';return}
 const rows=listenRows();
 $('matrix').innerHTML=`<section class="card" id="s-matrix"><div class="printonly"><h1>How to reach ${esc(S.who||T().label)}</h1><p>${esc(T().label)} PACE plan${S.base?' · '+esc(S.base):''} · printed ${localDate()}</p></div><h3>Shared plan preview</h3><p class="muted">This is what others see: for each reason to reach you, who to try first, how, and when you are listening. Download it in section 5.</p>
 <div class="tw" tabindex="0" role="region" aria-label="Shared plan preview table"><table class="mx"><thead><tr><th>Reason</th>${LEVELS.map(l=>`<th><span class="lvl sm ${l.c}">${l.k}</span> ${l.name}</th>`).join('')}</tr></thead><tbody>${Fs.map(f=>{const v=view(f.id);
  return `<tr><td><b>${esc(f.name)}</b><div class="sc-brief">${esc(fnSub(f))}</div>${T().ro&&f.ro?`<div class="sc-brief">Reach-out: ${esc(f.ro)}</div>`:''}</td>${v.rows.map(r=>`<td class="mxc l${r.l.c}">${r.A?`<b>${esc(r.contact||'(add contact)')}</b><div class="sc-brief">${esc(r.A.name)}</div><div class="sc-brief">${esc(monShort(r.mon))}</div>`:'<span class="muted">empty</span>'}</td>`).join('')}</tr>`}).join('')}</tbody></table></div></section>
 ${altList().length?`<section class="card"><h3>Backup methods</h3><p class="muted">Also reachable by, in any order:</p><ul class="alts">${altList().map(x=>`<li>${esc(altLine(x))}</li>`).join('')}</ul></section>`:''}
 <section class="card"><h3>When you start listening</h3><p class="muted">Anything that is not always monitored needs a trigger, and callers need to know it. The plan is all-hazards: triggers are conditions of the plan, not types of incident.</p>
 <div class="tw" tabindex="0" role="region" aria-label="When you start listening table"><table><thead><tr><th>When</th><th>You are monitoring</th></tr></thead><tbody>${rows.map(r=>`<tr><td><b>${esc(r[0])}</b></td><td>${r[1].map(x=>`<div>${esc(itemLine(x))}</div>`).join('')}</td></tr>`).join('')}</tbody></table></div></section>`}
function renderDrill(){const Fs=activeFns();if(!invList().length||!Fs.length){$('drill').innerHTML='';return}
 let tot=0,pass=0;
 const rows=SCEN.map(s=>{return `<tr><td><div class="sc-name">${s.name}</div><div class="sc-brief">${s.brief}</div></td>${Fs.map(f=>{const d=drillF(f.id,s);tot++;if(d.ok)pass++;
  return `<td class="res">${d.ok?`<span class="lvl sm ${LEVELS[d.lvl].c}" title="Holds on ${LEVELS[d.lvl].name}">${LEVELS[d.lvl].k}</span>`:'<span class="x" title="Function lost">✕</span>'}</td>`}).join('')}</tr>`}).join('');
 $('drill').innerHTML=`<section class="card" id="s-drill"><h2><span class="n">4</span>Stress test</h2>
 <p class="muted">Each scenario knocks out paths and conditions. A cell shows the highest rung still standing for that function. ✕ means the function is lost.</p>
 <div class="row"><span class="big">${pass}/${tot}</span><span class="muted">function-scenarios held</span></div>
 <div class="tw" tabindex="0" role="region" aria-label="Stress test table"><table><thead><tr><th>Scenario</th>${Fs.map(f=>`<th>${esc(f.name)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>
 <div class="tip">Scenario rules are planning assumptions, not engineering analysis. Treat a pass as "worth testing," not as proof. Drills assume the plan has been activated, except the overnight and different-gear drills, which test an ordinary day.</div></section>`}
function schedule(){const t=[];activeFns().forEach(f=>view(f.id).rows.forEach(r=>{if(!r.A)return;const d=new Date();d.setDate(d.getDate()+CAD[r.cad]);t.push({f,r,d})}));return t.sort((a,b)=>a.d-b.d)}
function renderReady(){if(!invList().length){$('ready').innerHTML='';return}
 const G=gates(),ready=G.every(g=>g.ok);const tests=schedule();
 $('ready').innerHTML=`<section class="card" id="s-ready"><h2><span class="n">5</span>Ready for testing</h2>
 <div class="ready ${ready?'yes':'no'}"><span class="big">${G.filter(g=>g.ok).length}/${G.length}</span><div class="fx1 minw200"><b>${ready?'Ready for testing':'Not ready for testing yet'}</b><p class="muted">${ready?'Run the first test below with your far end, then share the PDF.':'Each open gate below says what is missing. A PDF exported now is marked Draft.'}</p></div><button type="button" class="btn pri" data-act="pdf">Download shared plan</button></div>
 <div class="gates">${G.map(g=>`<div class="gate"><span class="st ${g.ok?'ok':'no'}">${g.ok?'PASS':'OPEN'}</span><div><b>${esc(g.k)}</b><small>${esc(g.d)}</small>${!g.ok&&g.miss&&!g.att?`<div class="miss">${esc(g.miss)}</div>`:''}${g.att?`<label class="row g6 mt6 fs13"><input type="checkbox" id="att-${g.att}" data-act="attest" data-k="${g.att}" ${S.attest[g.att]?'checked':''}> I've confirmed this</label>${!g.ok&&S.attest[g.att]&&g.miss?`<div class="miss">${esc(g.miss)}</div>`:''}`:''}</div></div>`).join('')}</div></section>
 <section class="card"><h3>First tests</h3><p class="muted">Dated from today by each rung's cadence. A test means a real two-way exchange with your far end, not a signal check.</p>
 <div class="tw" tabindex="0" role="region" aria-label="First tests table"><table><thead><tr><th>Due</th><th>Function</th><th>Rung</th><th>Test</th></tr></thead><tbody>${tests.map(t=>`<tr><td class="mono">${localDate(t.d)}</td><td>${esc(t.f.name)}</td><td><span class="lvl sm ${t.r.l.c}">${t.r.l.k}</span></td><td>${esc(t.r.A.name)} on ${esc(t.r.contact||'(add contact)')}${T().owner?' by '+esc(t.r.owner||'(add owner)'):''}. Confirm two-way.</td></tr>`).join('')}</tbody></table></div></section>
 <section class="card"><h3>Share</h3><p class="muted">The <b>shared plan</b> is the one to give to others: how to reach you and when you are listening. The <b>planning report</b> adds the drills, gates, and reasoning for your own files.</p>
 <div class="row"><button type="button" class="btn pri" data-act="pdf">Download shared plan (PDF)</button><button type="button" class="btn" data-act="pdfFull">Planning report (PDF)</button><button type="button" class="btn" data-act="allPdf">All plans (one PDF)</button><button type="button" class="btn" data-act="csv">Export CSV</button><button type="button" class="btn" data-act="copy">Copy as text</button><button type="button" class="btn" data-act="reset">${RESETARM?'Erase this plan? Click again':'Start over'}</button><button type="button" class="btn" data-act="eraseAll">${ERASEARM?'Erase every plan and partner on this device? Click again':'Erase all data on this device'}</button></div>
 <label class="row g6 fs13"><input type="checkbox" data-act="csvc" ${CSVC?'checked':''}> Include names and contact details in the CSV: plan name and area, numbers, frequencies, call signs, owners, reach-out points, modes, schedules, triggers, test dates and notes. Leave off when compiling plans across organizations: the CSV then keeps only the plan's structure and timing (functions, kit, monitoring, RTOs and start-up times).</label>
 <textarea id="out" readonly aria-label="Plan as plain text">${esc(planText())}</textarea></section>`}
/* Keyboard focus survives a re-render (D1): before replacing the HTML, remember the focused control by its id, or
   by its data-* attributes (most buttons have no id), plus the caret position; afterwards focus the same control.
   If it is gone, focus the first control in the same section. */
const cssq=s=>typeof CSS!=='undefined'&&CSS.escape?CSS.escape(String(s)):String(s).replace(/["\\]/g,'\\$&');
const SECTIONS='#head,#fns,#kit,#plan,#matrix,#drill,#ready,#partners,#onbC';
function focusKey(){const a=document.activeElement;if(!a||a===document.body||!a.closest)return null;const sec=a.closest(SECTIONS);
 const k={sec:sec&&sec.id,s:null,e:null};try{if(typeof a.selectionStart==='number'){k.s=a.selectionStart;k.e=a.selectionEnd}}catch(e){}
 if(a.id&&a.id!=='onbC'){k.sel='#'+cssq(a.id);return k}
 const ds=a.dataset||{},keys=['act','chg','w','id','idx','k','i','v','e','f'].filter(x=>ds[x]!=null);if(keys.length){k.sel=keys.map(x=>`[data-${x}="${cssq(ds[x])}"]`).join('');return k}
 return sec?k:null}
function focusRestore(k){if(!k||typeof document.querySelector!=='function')return;let el=k.sel&&document.querySelector(k.sel);
 if(!el&&k.sec){const s=$(k.sec);el=s&&s.querySelector&&s.querySelector('button,input,select,textarea,summary,[tabindex="0"]')}
 if(!el||el===document.activeElement||typeof el.focus!=='function')return;el.focus({preventScroll:true});
 if(k.s!=null&&el.setSelectionRange)try{el.setSelectionRange(k.s,k.e)}catch(e){}}
function render(){if(BAD&&BAD.tier===TIER)return showRecovery(BAD.err);const fk=focusKey();
 try{RECOVER=null;curTab();computeAutos();frame(()=>{renderHead();renderFns();renderStatus();renderKit();renderPlan();renderMatrix();renderDrill();renderReady();renderPartners()});save();focusRestore(fk)}
 catch(e){showRecovery(e)}}
/* Typing redraws the summary sections at most every 150 ms instead of on every keystroke (the input is saved at once). */
function lightSoon(){clearTimeout(lightSoon.h);lightSoon.h=setTimeout(light,150)}
function light(){clearTimeout(lightSoon.h);if(RECOVER===TIER)return;const fk=focusKey();try{frame(()=>{renderStatus();renderMatrix();renderDrill();renderReady()});focusRestore(fk)}catch(e){showRecovery(e)}}
let RECOVERARM=false;
function showRecovery(err){if(err!==undefined)showRecovery.err=err;err=showRecovery.err;console.error(err);RECOVER=TIER;const t=T(),tierBtns=Object.entries(TIERS).filter(([k])=>k!==TIER).map(([k,v])=>`<button type="button" class="btn sm" data-act="tier" data-id="${esc(k)}">${esc(v.label)} plan</button>`).join('');
 $('onb').hidden=true;$('tierName').textContent='· '+t.label;$('status').innerHTML='<span class="vtag gap">Needs attention</span>';
 ['fns','kit','plan','matrix','drill','ready','partners'].forEach(id=>{$(id).innerHTML=''});
 $('head').innerHTML=`<section class="card" role="alert"><span class="eyebrow">${esc(t.label)} PACE plan</span><h1>This plan couldn't be opened</h1>
  <p>The ${esc(t.label.toLowerCase())} plan saved in this browser has data PACE Snap can't display. Your other plans are not affected. Download a copy of the raw data first, so nothing is lost, then reset this plan to start it again or load a saved file.</p>
  <div class="row"><button type="button" class="btn pri" data-act="recoverExport">Download raw data</button><button type="button" class="btn" data-act="recoverReset">${RECOVERARM?'Erase the '+esc(t.label.toLowerCase())+' plan? Click again':'Reset this plan'}</button><button type="button" class="btn" data-act="loadFile">Load progress</button></div>
  ${tierBtns?`<p class="muted">Or open another plan:</p><div class="row">${tierBtns}</div>`:''}
  <details><summary>Technical details</summary><pre class="mono">${esc(String(err&&err.message||err))}</pre></details></section>`}
/* Messages: plain ones fade after 2.2 s, ones with Undo after 8 s; errors stay until closed (D2). */
function toast(m,undo,err){const t=$('toast');t.classList.remove('err');if(!undo)UNDO=null;
 if(undo||err){t.innerHTML=`${esc(m)} <button type="button" class="btn sm" data-act="${err?'toastClose':'undo'}">${err?'Close':'Undo'}</button>`;t.classList.add('act');if(err)t.classList.add('err')}else{t.textContent=m;t.classList.remove('act')}
 t.classList.add('show');clearTimeout(toast.h);if(!err)toast.h=setTimeout(hideToast,undo?8000:2200)}
/* A hidden toast keeps no button, and an Undo expires with it (review #2). */
function hideToast(){const t=$('toast');for(const c of ['show','act','err'])t.classList.remove(c);if(t.querySelector&&t.querySelector('button'))t.innerHTML='';UNDO=null}
const toastErr=m=>toast(m,false,true);
/* One-step undo for destructive actions (A4): the stored copies of the affected tiers, taken just before the action. */
let UNDO=null;
/* The current tier is snapshotted from memory, so Undo also works while saves are failing (review #10). */
function snapshot(label,tiers=[TIER]){save();const t={};tiers.forEach(k=>{let raw=null;if(k===TIER)raw=JSON.stringify(S);else try{raw=localStorage.getItem(planKey(k))}catch(e){}t[k]=raw});UNDO={label,tiers:t,tier:TIER}}
/* Restored plans go through cleanPlan, so they are validated and keep rev first (review #7). */
function undo(){const u=UNDO;if(!u)return;UNDO=null;disarm();let cur=null;
 for(const [k,raw] of Object.entries(u.tiers)){if(raw==null){try{localStorage.removeItem(planKey(k))}catch(e){}continue}
  try{const p=cleanPlan(k,JSON.parse(raw));p.rev=Math.max(0,storedRev(k))+1;persist(planKey(k),JSON.stringify(p));if(k===u.tier)cur=p}catch(e){}}
 TIER=u.tier;loadState();if(cur){S=cur;LASTSAVED=''}render();toast(u.label+' undone');focusPlan()}
/* After Undo or Start over the control used is gone or the page moved to the top: focus the plan heading (QA N6). */
const focusPlan=()=>{const h=$('planh');if(h&&typeof h.focus==='function')h.focus({preventScroll:true})};
/* Anything in this plan worth confirming before it is replaced: kit, name, partners or contacts. */
const planHasData=p=>Object.keys(p.inv||{}).length>0||!!(p.who||'').trim()||(p.partners||[]).length>0||Object.values(p.contact||{}).some(m=>Object.values(m||{}).some(v=>String(v||'').trim()));

/* ================= export ================= */
function planText(){const Fs=activeFns();let t=`${S.sample?'SAMPLE PLAN: made-up contacts to show what a finished plan looks like. Do not use.\n':''}HOW TO REACH ${S.who||'(name)'} (${T().label} PACE plan)\n${T().baseL}: ${S.base||'(not set)'}${T().owner?'\nPrepared by: '+(S.by||'(not set)'):''}\nUpdated ${localDate()}\nTry the methods in order, P to E.\n`;
 Fs.forEach(f=>{t+=`\n== ${f.name} (${fnSub(f)}) ==\n`;if(T().ro)t+=`Reach-out outside impact area: ${f.ro||'(not set)'}\n`;
  view(f.id).rows.forEach(r=>{t+=`${r.l.k} ${r.A?r.A.name:'(empty)'} | ${r.contact||'(add contact)'} | ${r.mode||'-'} | ${r.A?monShort(r.mon):''}${T().owner?' | answered by '+(r.owner||'-'):''}${r.tested?' | tested '+r.tested:''}\n`;
   if(r.i<3)t+=`   try ${LEVELS[r.i+1].name} if: ${r.trig}\n`})});
 if(altList().length){t+='\nBACKUP METHODS (any order)\n';altList().forEach(x=>{t+=`  - ${altLine(x)}\n`})}
 t+='\nWHEN WE START LISTENING\n';listenRows().forEach(r=>{t+=`${r[0]}:\n`;r[1].forEach(x=>{t+=`  - ${itemLine(x)}\n`})});
 t+=`\nReadiness: ${gates().map(g=>`${g.k} ${g.ok?'PASS':'OPEN'}`).join(' | ')}\n`;return t}
/* Self-hosted copies (see vendor/README.md): jsPDF 4.2.1 and jspdf-autotable 5.0.9. Loaded on first PDF export only. */
const PDF_LIBS=['vendor/jspdf.umd.min.js','vendor/jspdf.plugin.autotable.min.js','vendor/pdf-font.js'];
/* A script that neither loads nor fails within 15 s counts as failed, so the export button never stays stuck. */
const loadScript=(src,ms=15000)=>new Promise((ok,no)=>{const s=document.createElement('script');const t=setTimeout(()=>{s.onload=s.onerror=null;s.remove();no(new Error('Timed out loading '+src))},ms);
 s.src=src;s.onload=()=>{clearTimeout(t);ok()};s.onerror=e=>{clearTimeout(t);s.remove();no(e)};document.head.appendChild(s)});
/* A timed-out script element is removed, so a retry adds a fresh one; after a second failure, suggest reloading (QA N5). */
let PDF_FAILS=0;
const PDF_FAIL_MSG=()=>++PDF_FAILS>1?'Still couldn\'t load the PDF engine. Reload the page (with a connection) and try again.':'Couldn\'t load the PDF engine. Check your connection and click again to retry.';
const needPlan=()=>{if(invList().length&&activeFns().length)return true;toast('Pick your kit and turn on at least one function first, then download the plan.');return false};
async function loadPdfLibs(){if(!(window.jspdf&&window.jspdf.jsPDF))await loadScript(PDF_LIBS[0]);if(!window.jspdf.jsPDF.API.autoTable)await loadScript(PDF_LIBS[1]);
 /* The embedded font is optional: without it PDFs fall back to Helvetica (Latin-1 only). */
 if(!window.PACE_PDF_FONT)try{await loadScript(PDF_LIBS[2])}catch(e){console.warn('PDF font not loaded',e)}}
/* PDF text (B4). PF is the font family the current PDF uses: the embedded Noto Sans subset (vendor/pdf-font.js), or
   Helvetica if it did not load. pdfSafe() normalizes text (NFKC, dash and space variants to ASCII, invisible characters
   removed) and prints anything the font cannot show as "?", remembering it in PDF_MISS so the export can say so. */
let PF='helvetica',PF_OK=cp=>cp<=0xFF;const PDF_MISS=new Set();
function pdfFont(doc){const F=window.PACE_PDF_FONT;if(!F||!doc.addFileToVFS){PF='helvetica';PF_OK=cp=>cp<=0xFF;return PF}
 if(!doc.__paceFont){doc.addFileToVFS('NotoSans-Regular.ttf',F.regular);doc.addFileToVFS('NotoSans-Bold.ttf',F.bold);
  for(const st of ['normal','italic'])doc.addFont('NotoSans-Regular.ttf',F.family,st);for(const st of ['bold','bolditalic'])doc.addFont('NotoSans-Bold.ttf',F.family,st);doc.__paceFont=1}
 if(!F._set){F._set=new Set();for(const [a,b] of F.ranges)for(let c=a;c<=b;c++)F._set.add(c)}
 PF=F.family;PF_OK=cp=>F._set.has(cp);return PF}
const pdfSafe=s=>{s=String(s??'').normalize('NFKC').replace(/[\u2010-\u2015\u2212]/g,'-').replace(/[\u00A0\u2000-\u200A\u202F\u205F]/g,' ').replace(/[\u200B-\u200D\u2060\uFEFF]/g,'').replace(/[←-⇿✓✕]/g,'');
 if(PF==='helvetica')s=s.replace(/[‘’]/g,"'").replace(/[“”]/g,'"');
 let out='';for(const ch of s){const cp=ch.codePointAt(0);if(ch==='\n'||(cp>=0x20&&PF_OK(cp)))out+=ch;else if(cp<0x20)out+=' ';else{PDF_MISS.add(ch);out+='?'}}return out};
/* Page titles (B10): one line, shrunk to fit down to 16 pt; a longer title takes two lines (down to 12 pt, then
   cut with "..."), centred on the same baseline, so it never runs into the line below it. */
function pdfTitle(doc,s,x,y,w,big){let fs=big;doc.setFontSize(fs);while(fs>16&&doc.getTextWidth(s)>w){fs--;doc.setFontSize(fs)}
 if(doc.getTextWidth(s)<=w)return doc.text(s,x,y);
 let lines=doc.splitTextToSize(s,w);while(lines.length>2&&fs>12){fs--;doc.setFontSize(fs);lines=doc.splitTextToSize(s,w)}
 if(lines.length>2){lines=lines.slice(0,2);while(lines[1].length&&doc.getTextWidth(lines[1]+'...')>w)lines[1]=lines[1].slice(0,-1);lines[1]=lines[1].trimEnd()+'...'}
 const lh=fs*1.12;doc.text(lines,x,y-lh/2)}
/* Section headings: the title wraps in the space the right-hand subtitle leaves; y moves past every line. */
function pdfHeading(doc,ti,sub,x,y,right,size,muted,upper){doc.setFont(PF,'normal');doc.setFontSize(8.5);const sw=sub?doc.getTextWidth(sub)+12:0;
 doc.setFont(PF,'bold');doc.setFontSize(size);const lines=doc.splitTextToSize(upper?ti.toUpperCase():ti,right-x-sw),lh=size*1.2;doc.text(lines,x,y);
 if(sub){doc.setFont(PF,'normal');doc.setFontSize(8.5);doc.setTextColor(...muted);doc.text(sub,right,y,{align:'right'})}
 return{yy:y+(lines.length-1)*lh}}
/* One line cut to width with "..." (running headers, QA N2). */
const pdfFit=(doc,s,w)=>{if(doc.getTextWidth(s)<=w)return s;while(s.length&&doc.getTextWidth(s+'...')>w)s=s.slice(0,-1);return s.trimEnd()+'...'};
const pdfMissNote=()=>PDF_MISS.size?` Some characters can't be printed and show as "?": ${[...PDF_MISS].slice(0,8).join(' ')}${PDF_MISS.size>8?' …':''}`:'';
function buildPDF(){
 const {jsPDF}=window.jspdf;const doc=new jsPDF({unit:'pt',format:'letter'});pdfFont(doc);
 const W=612,H=792,M=40,CW=W-2*M;const t=T();
 const C={ink:[18,33,42],muted:[85,102,110],line:[200,210,212],accent:[14,106,130],white:[255,255,255],good:[47,125,58],goodBg:[229,243,230],bad:[180,46,46],badBg:[252,232,230],warn:[168,101,0],lv:[[60,140,62],[217,180,0],[224,122,31],[199,59,59]]};
 const Fs=activeFns(),G=gates(),ready=G.every(g=>g.ok),sm=summary();
 const who=pdfSafe(S.who||t.label),today=localDate();
 const base={theme:'grid',rowPageBreak:'avoid',margin:{left:M,right:M,top:M+10,bottom:56},styles:{font:PF,fontSize:8.5,cellPadding:5,textColor:C.ink,lineColor:C.line,lineWidth:.5,valign:'middle',overflow:'linebreak'},headStyles:{fillColor:C.ink,textColor:C.white,fontStyle:'bold',fontSize:7.5},alternateRowStyles:{fillColor:[250,251,251]}};
 let y;const ensure=n=>{if(y+n>H-70){doc.addPage();y=M+10}};
 const section=(ti,sub)=>{ensure(60);doc.setTextColor(...C.ink);const h=pdfHeading(doc,pdfSafe(ti),sub?pdfSafe(sub):'',M,y,W-M,12,C.muted,true);y=h.yy;doc.setDrawColor(...C.accent);doc.setLineWidth(1.5);doc.line(M,y+5,M+36,y+5);doc.setDrawColor(...C.line);doc.setLineWidth(.5);doc.line(M+36,y+5,W-M,y+5);y+=16};
 const after=g=>{y=doc.lastAutoTable.finalY+(g||22)};
 doc.setFillColor(...C.ink);doc.rect(0,0,W,104,'F');
 [10,16,22,28].forEach((h,i)=>{doc.setFillColor(...C.lv[3-i]);doc.rect(M+i*8,62-h,6,h,'F')});
 doc.setFont(PF,'bold');doc.setFontSize(8);doc.setTextColor(125,200,220);doc.text(t.doc,M+40,40);
 doc.setTextColor(...C.white);pdfTitle(doc,who,M+40,62,320,22);
 doc.setFont(PF,'normal');doc.setFontSize(9);doc.setTextColor(190,205,210);
 doc.text(`${pdfSafe(S.base||t.baseL+' not set')}   |   Generated ${today}`,M,88,{maxWidth:CW});
 const pill=S.sample?'SAMPLE - NOT A REAL PLAN':ready?'READY FOR TESTING':'DRAFT - NOT READY';doc.setFont(PF,'bold');doc.setFontSize(8.5);
 const pw=doc.getTextWidth(pill)+22;doc.setFillColor(...(ready&&!S.sample?C.good:C.warn));doc.roundedRect(W-M-pw,36,pw,22,4,4,'F');doc.setTextColor(...C.white);doc.text(pill,W-M-pw/2,50.5,{align:'center'});
 doc.setFont(PF,'normal');doc.setFontSize(8);doc.setTextColor(190,205,210);doc.text(`${G.filter(g=>g.ok).length} of ${G.length} gates passed  |  ${sm.held} of ${SCEN.length} drills held`,W-M,72,{align:'right'});
 y=132;
 const lw=CW/4;LEVELS.forEach((l,i)=>{const x=M+i*lw;doc.setFillColor(...C.lv[i]);doc.roundedRect(x,y-12,18,18,3,3,'F');doc.setFont(PF,'bold');doc.setFontSize(10);doc.setTextColor(...C.ink);doc.text(l.k,x+9,y+1,{align:'center'});doc.text(l.name.toUpperCase(),x+24,y-2);doc.setFont(PF,'normal');doc.setFontSize(7.5);doc.setTextColor(...C.muted);doc.text(l.blurb,x+24,y+8,{maxWidth:lw-28})});
 y+=34;
 section('PACE matrix',`${Fs.length} essential function${Fs.length===1?'':'s'}`);
 doc.autoTable({...base,startY:y,head:[['Function',...LEVELS.map(l=>l.k+'  '+l.name)]],
  body:Fs.map(f=>{const v=view(f.id);return[pdfSafe(f.name)+'\n'+pdfSafe(fnSub(f))+(t.ro&&f.ro?'\nReach-out: '+pdfSafe(f.ro):''),...v.rows.map(r=>r.A?pdfSafe(r.A.name)+'\n'+pdfSafe(r.contact||'(no contact)')+(t.owner&&r.owner?' | '+pdfSafe(r.owner):''):'(empty)')]}),
  /* Fixed rung widths: a long unbroken contact (a meeting link) wraps inside its cell instead of taking the page (QA N1). */
  columnStyles:{0:{cellWidth:96,fontStyle:'bold'},...Object.fromEntries([1,2,3,4].map(i=>[i,{cellWidth:(CW-96)/4}]))},
  didParseCell:d=>{if(d.section==='body'&&d.column.index>0){d.cell.styles.lineWidth={left:2.5,top:.5,right:.5,bottom:.5};d.cell.styles.lineColor=C.line;d.cell.styles.fontSize=7.5}}});
 after();
 section('Readiness gates','NCSWIC criteria: feasible, acceptable, suitable, distinguishable, complete');
 doc.autoTable({...base,startY:y,head:[['Gate','Status','What it checks']],body:G.map(g=>[g.k,g.ok?'PASS':'OPEN',pdfSafe(g.d)]),columnStyles:{0:{cellWidth:120,fontStyle:'bold'},1:{cellWidth:52,halign:'center',fontStyle:'bold'}},
  didParseCell:d=>{if(d.section==='body'&&d.column.index===1){const ok=d.cell.raw==='PASS';d.cell.styles.fillColor=ok?C.goodBg:C.badBg;d.cell.styles.textColor=ok?C.good:C.bad}}});
 after();
 let held=0,tot=0;const mtx=SCEN.map(s=>Fs.map(f=>{const d=drillF(f.id,s);tot++;if(d.ok)held++;return d}));
 section('Stress test results',`${held} of ${tot} function-scenarios held`);
 doc.autoTable({...base,startY:y,head:[['Scenario',...Fs.map(f=>pdfSafe(f.name))]],body:SCEN.map((s,si)=>[pdfSafe(s.name),...mtx[si].map(d=>d.ok?LEVELS[d.lvl].k+'  '+LEVELS[d.lvl].name:'LOST')]),columnStyles:{0:{cellWidth:Fs.length>5?120:170},...Object.fromEntries(Fs.map((f,i)=>[i+1,{cellWidth:(CW-(Fs.length>5?120:170))/Fs.length}]))},styles:{...base.styles,fontSize:Fs.length>5?7:8.5},
  didParseCell:d=>{if(d.section==='head'&&d.column.index>0)d.cell.styles.halign='center';if(d.section!=='body')return;
   if(d.column.index>0){const r=mtx[d.row.index][d.column.index-1];d.cell.styles.halign='center';d.cell.styles.fontStyle='bold';if(r.ok){d.cell.styles.fillColor=C.lv[r.lvl];d.cell.styles.textColor=C.ink}else{d.cell.styles.fillColor=C.badBg;d.cell.styles.textColor=C.bad}}}});
 y=doc.lastAutoTable.finalY+8;doc.setFont(PF,'italic');doc.setFontSize(7.5);doc.setTextColor(...C.muted);
 doc.text('Each cell shows the highest rung still working when that scenario hits. Scenario rules are planning assumptions, not engineering analysis. Drills assume the plan has been activated, except the overnight and different-gear drills.',M,y+6,{maxWidth:CW});
 Fs.forEach(f=>{const v=view(f.id);doc.addPage();y=M+10;section('Function: '+f.name,fnSub(f));
  const own=t.owner;
  doc.autoTable({...base,startY:y,head:[['','Asset and path','Mode',own?'Channel / ID':'Contact / ID',...(own?['Owner']:[]),'P A C E','Step down when']],
   body:v.rows.map(r=>[r.l.k,r.A?pdfSafe(r.A.name)+'\n'+r.A.path.map(p=>PATHS[p]).join(' + '):'(empty rung)',pdfSafe(r.mode)+(r.mon?'\n'+pdfSafe(monShort(r.mon)):''),pdfSafe(r.contact),...(own?[pdfSafe(r.owner)]:[]),r.A?r.r.join(' '):'',r.i<3?pdfSafe(r.trig):'Last resort']),
   columnStyles:own?{0:{cellWidth:24,halign:'center',fontSize:13,fontStyle:'bold'},1:{cellWidth:108},2:{cellWidth:112},3:{cellWidth:84},4:{cellWidth:62},5:{cellWidth:52,halign:'center',font:'courier',fontSize:9}}:{0:{cellWidth:26,halign:'center',fontSize:13,fontStyle:'bold'},1:{cellWidth:124},2:{cellWidth:124},3:{cellWidth:100},4:{cellWidth:52,halign:'center',font:'courier',fontSize:9}},
   didParseCell:d=>{if(d.section==='body'){const r=v.rows[d.row.index];if(d.column.index===0)d.cell.styles.fillColor=C.lv[d.row.index];if(d.column.index===1&&!r.A)d.cell.styles.textColor=C.bad;if(d.column.index===3&&r.A&&!r.contact.trim())d.cell.styles.textColor=C.bad;if(own&&d.column.index===4&&r.A&&!r.owner.trim())d.cell.styles.textColor=C.bad}}});
  after(12);doc.setFont(PF,'normal');doc.setFontSize(7.5);doc.setTextColor(...C.muted);
  doc.text('PACE Check: Power, Availability, Compatibility, Ease of use, each rated 1 (weak) to 3 (strong).',M,y);y+=14;
  if(t.ro){const ok=f.ro&&f.ro.trim();doc.setFont(PF,'bold');doc.setFontSize(8.5);doc.setTextColor(...(ok?C.ink:C.bad));doc.text('Reach-out point outside the impact area: '+pdfSafe(ok?f.ro:'(not set)'),M,y,{maxWidth:CW});y+=16}
  const notes=[];
  if(v.cl.length)v.cl.forEach(c=>notes.push({t:`${LEVELS[c.i].name} and ${LEVELS[c.j].name} share ${c.sh.join(', ')}. One failure takes out both rungs.`,bad:1}));
  else if(filled(v.ids)===4)notes.push({t:'Four distinct paths. No rung depends on another rung\'s path.',bad:0});
  v.rows.forEach(r=>{if(!r.A)return;if(r.r[3]<2)notes.push({t:`${r.l.name}: Ease rated 1. Train on it before relying on it under stress.`,bad:1});if(r.r[1]<2)notes.push({t:`${r.l.name}: Availability rated 1. Confirm the far end is monitored and test it.`,bad:1})});
  SCEN.forEach(s=>{const d=drillRungs(v.L,s);if(!d.ok)notes.push({t:`Lost in "${s.name}": `+d.fails.map(x=>`${LEVELS[x.i].k} ${x.why}`).join('; '),bad:1})});
  if(notes.length){ensure(30);doc.setFont(PF,'bold');doc.setFontSize(9);doc.setTextColor(...C.ink);doc.text('Findings',M,y+4);y+=12;
   notes.forEach(n=>{const lines=doc.splitTextToSize(pdfSafe(n.t),CW-22);const h=lines.length*10+8;ensure(h+4);doc.setFillColor(...(n.bad?C.badBg:C.goodBg));doc.roundedRect(M,y,CW,h,3,3,'F');doc.setFillColor(...(n.bad?C.bad:C.good));doc.rect(M,y,3,h,'F');
    doc.setFont(PF,'normal');doc.setFontSize(8.5);doc.setTextColor(...(n.bad?C.bad:C.good));doc.text(lines,M+12,y+11);y+=h+4})}
  y+=6;ensure(40);doc.setFont(PF,'bold');doc.setFontSize(9);doc.setTextColor(...C.ink);doc.text('Why this ladder',M,y+4);y+=14;
  v.rows.forEach(r=>{if(!r.A)return;const body=rationale(v.ids,r.i,f.id).map(x=>doc.splitTextToSize(pdfSafe(x),CW-34));const h=body.reduce((s,l)=>s+l.length*10,0)+28;ensure(h+6);
   doc.setDrawColor(...C.line);doc.setLineWidth(.5);doc.roundedRect(M,y,CW,h,3,3,'S');doc.setFillColor(...C.lv[r.i]);doc.roundedRect(M+6,y+6,16,16,2,2,'F');
   doc.setFont(PF,'bold');doc.setFontSize(9);doc.setTextColor(...C.ink);doc.text(r.l.k,M+14,y+17,{align:'center'});doc.text(pdfSafe(r.A.name),M+28,y+17);let yy=y+30;doc.setFont(PF,'normal');doc.setFontSize(8);
   body.forEach((lines,k)=>{doc.setTextColor(...(k===0?C.ink:C.muted));doc.text(lines,M+28,yy);yy+=lines.length*10});y+=h+6})});
 const tests=schedule();doc.addPage();y=M+10;section('Test schedule','First tests dated from '+today);
 doc.autoTable({...base,startY:y,head:[['Due','Rung','Function','Test','Cadence','Done']],body:tests.map(x=>[localDate(x.d),x.r.l.k,pdfSafe(x.f.name),`${pdfSafe(x.r.A.name)} on ${pdfSafe(x.r.contact||'(contact)')}${t.owner?' by '+pdfSafe(x.r.owner||'(owner)'):''}. Confirm two-way.`,x.r.cad,'']),
  columnStyles:{0:{cellWidth:62,font:'courier'},1:{cellWidth:30,halign:'center',fontStyle:'bold'},2:{cellWidth:110},4:{cellWidth:56},5:{cellWidth:40}},
  didParseCell:d=>{if(d.section==='body'&&d.column.index===1)d.cell.styles.fillColor=C.lv[tests[d.row.index].r.i]}});
 after(30);ensure(130);section('Review and sign-off');
 (t.owner?[['Prepared by',pdfSafe(S.by)],['Approved by',''],['Far-end contacts confirmed',''],['Next full review','']]:[['Plan owner',who],['Reviewed by',''],['Far-end contact confirmed',''],['Next full review','']]).forEach((r,i)=>{const x=M+(i%2)*(CW/2),yy=y+Math.floor(i/2)*44+20;doc.setDrawColor(...C.ink);doc.setLineWidth(.6);doc.line(x,yy,x+CW/2-24,yy);
  if(r[1]){doc.setFont(PF,'normal');doc.setFontSize(10);doc.setTextColor(...C.ink);doc.text(r[1],x+2,yy-5)}doc.setFontSize(7.5);doc.setTextColor(...C.muted);doc.text(r[0].toUpperCase()+'   /   DATE',x,yy+10)});
 const n=doc.getNumberOfPages();
 for(let p=1;p<=n;p++){doc.setPage(p);
  if(S.sample||!ready){doc.saveGraphicsState();doc.setGState(new doc.GState({opacity:.06}));doc.setFont(PF,'bold');doc.setFontSize(110);doc.setTextColor(...C.warn);doc.text(S.sample?'SAMPLE':'DRAFT',W/2,H/2+60,{align:'center',angle:35});doc.restoreGraphicsState()}
  if(p>1){doc.setFillColor(...C.ink);doc.rect(0,0,W,22,'F');doc.setFont(PF,'bold');doc.setFontSize(7.5);doc.setTextColor(...C.white);doc.text(pdfFit(doc,t.doc+'  |  '+who.toUpperCase(),W-2*M-150),M,14);doc.setTextColor(125,200,220);doc.text(S.sample?'SAMPLE - NOT A REAL PLAN':ready?'READY FOR TESTING':'DRAFT',W-M,14,{align:'right'})}
  doc.setDrawColor(...C.line);doc.setLineWidth(.5);doc.line(M,H-40,W-M,H-40);doc.setFont(PF,'normal');doc.setFontSize(7);doc.setTextColor(...C.muted);
  doc.text('Built with PACE Snap. Framework: NCSWIC, "Leveraging the PACE Plan into the Emergency Communications Ecosystem" (2023).',M,H-28);doc.text(`Page ${p} of ${n}`,W-M,H-28,{align:'right'})}
 doc.setProperties({title:`${t.label} PACE Plan - ${who}`,subject:'PACE communications plan',creator:'PACE Snap'});return doc}
function buildSharedPDF(into){
 const {jsPDF}=window.jspdf;const doc=into||new jsPDF({unit:'pt',format:'letter'});pdfFont(doc);if(into)doc.addPage();const p0=doc.getNumberOfPages();
 const W=612,H=792,M=40,CW=W-2*M;const t=T();
 const C={ink:[18,33,42],muted:[85,102,110],line:[200,210,212],accent:[14,106,130],white:[255,255,255],good:[47,125,58],bad:[180,46,46],warn:[168,101,0],panel:[243,246,246],lv:[[60,140,62],[217,180,0],[224,122,31],[199,59,59]]};
 const Fs=activeFns(),G=gates(),ready=G.every(g=>g.ok);
 const who=pdfSafe(S.who||t.label),today=localDate();
 const base={theme:'grid',rowPageBreak:'avoid',margin:{left:M,right:M,top:M+10,bottom:56},styles:{font:PF,fontSize:8.5,cellPadding:5,textColor:C.ink,lineColor:C.line,lineWidth:.5,valign:'middle',overflow:'linebreak'},headStyles:{fillColor:C.ink,textColor:C.white,fontStyle:'bold',fontSize:7.5},alternateRowStyles:{fillColor:[250,251,251]}};
 let y;const ensure=n=>{if(y+n>H-70){doc.addPage();y=M+10}};
 const heading=(ti,sub)=>{ensure(70);doc.setTextColor(...C.ink);const h=pdfHeading(doc,pdfSafe(ti),sub?pdfSafe(sub):'',M,y,W-M,11.5,C.muted,false);y=h.yy;
  doc.setDrawColor(...C.accent);doc.setLineWidth(1.5);doc.line(M,y+5,M+30,y+5);doc.setDrawColor(...C.line);doc.setLineWidth(.5);doc.line(M+30,y+5,W-M,y+5);y+=15};
 doc.setFillColor(...C.ink);doc.rect(0,0,W,116,'F');
 [10,16,22,28].forEach((h,i)=>{doc.setFillColor(...C.lv[3-i]);doc.rect(M+i*8,64-h,6,h,'F')});
 doc.setFont(PF,'bold');doc.setFontSize(8);doc.setTextColor(125,200,220);doc.text('HOW TO REACH   |   '+t.label.toUpperCase()+' PACE PLAN',M+40,38);
 doc.setTextColor(...C.white);pdfTitle(doc,who,M+40,64,330,24);
 doc.setFont(PF,'normal');doc.setFontSize(9);doc.setTextColor(190,205,210);
 doc.text([S.base?pdfSafe(S.base):null,'Updated '+today,t.owner&&S.by?'Prepared by '+pdfSafe(S.by):null].filter(Boolean).join('   |   '),M,92,{maxWidth:CW});
 const pill=S.sample?'SAMPLE - NOT A REAL PLAN':ready?'READY FOR TESTING':'DRAFT - NOT YET TESTED';doc.setFont(PF,'bold');doc.setFontSize(8.5);
 const pw=doc.getTextWidth(pill)+22;doc.setFillColor(...(ready&&!S.sample?C.good:C.warn));doc.roundedRect(W-M-pw,34,pw,22,4,4,'F');doc.setTextColor(...C.white);doc.text(pill,W-M-pw/2,48.5,{align:'center'});
 y=140;
 const intro="Try the contact methods in order, from P to E. If there is no answer, move to the next one. Methods marked \"When\" are only monitored after the event listed, or once the methods above them are not working. When you reach us, say who you are, where you are, and how to call you back.";
 const il=doc.splitTextToSize(intro,CW-24);doc.setFillColor(...C.panel);doc.roundedRect(M,y-12,CW,il.length*11+16,4,4,'F');doc.setFillColor(...C.accent);doc.rect(M,y-12,3,il.length*11+16,'F');
 doc.setFont(PF,'normal');doc.setFontSize(9);doc.setTextColor(...C.ink);doc.text(il,M+14,y+1);y+=il.length*11+30;
 const lw=CW/4;LEVELS.forEach((l,i)=>{const x=M+i*lw;doc.setFillColor(...C.lv[i]);doc.roundedRect(x,y-12,18,18,3,3,'F');doc.setFont(PF,'bold');doc.setFontSize(10);doc.setTextColor(...C.ink);doc.text(l.k,x+9,y+1,{align:'center'});doc.text(l.name.toUpperCase(),x+24,y-2);doc.setFont(PF,'normal');doc.setFontSize(7.5);doc.setTextColor(...C.muted);doc.text(l.blurb,x+24,y+8,{maxWidth:lw-28})});
 y+=36;
 const stale=(r)=>ISO.test(r.tested)&&(Date.now()-Date.parse(r.tested))/864e5>2*CAD[r.cad];
 Fs.forEach(f=>{const v=view(f.id);ensure(175);heading(f.name,fnSub(f));
  if(t.ro){doc.setFont(PF,'bold');doc.setFontSize(8.5);doc.setTextColor(...(f.ro&&f.ro.trim()?C.ink:C.bad));doc.text('Reach-out point outside the impact area: '+pdfSafe(f.ro&&f.ro.trim()?f.ro:'(not set)'),M,y,{maxWidth:CW});y+=13}
  doc.autoTable({...base,startY:y,head:[['','Contact','Method','Monitored','If no answer']],
   body:v.rows.map(r=>[r.l.k,pdfSafe(r.contact||'(not set)'),r.A?pdfSafe(r.A.name)+(r.mode?'\n'+pdfSafe(r.mode):''):'(empty)',r.A?pdfSafe(monShort(r.mon))+(t.owner&&r.owner?'\nAnswered by '+pdfSafe(r.owner):'')+(r.tested?'\nTested '+pdfSafe(r.tested)+(stale(r)?' (overdue)':''):''):'',r.i<3?'Try '+LEVELS[r.i+1].name+' if: '+pdfSafe(r.trig):'Last resort']),
   columnStyles:{0:{cellWidth:24,halign:'center',fontSize:13,fontStyle:'bold'},1:{cellWidth:128,fontStyle:'bold',fontSize:9.5},2:{cellWidth:116},3:{cellWidth:136}},
   didParseCell:d=>{if(d.section==='body'){const r=v.rows[d.row.index];if(d.column.index===0)d.cell.styles.fillColor=C.lv[d.row.index];if(d.column.index===1&&!r.contact.trim())d.cell.styles.textColor=C.bad}}});
  y=doc.lastAutoTable.finalY+22});
 if(altList().length){const al=altList();ensure(60+al.length*14);heading('Backup methods','Also reachable by, in any order');
  doc.autoTable({...base,startY:y,head:[['Method','Contact','Note']],body:al.map(x=>[pdfSafe(asset(x.id).name),pdfSafe(x.contact||'(not set)'),pdfSafe(x.note||'')]),columnStyles:{0:{cellWidth:170,fontStyle:'bold'},1:{cellWidth:150,fontStyle:'bold'}}});y=doc.lastAutoTable.finalY+22}
 ensure(130);heading('When we start listening','Methods that are not always monitored');
 const lr=listenRows();
 doc.autoTable({...base,startY:y,head:[['When','We are monitoring']],body:lr.map(r=>[pdfSafe(r[0]),r[1].map(x=>pdfSafe(itemLine(x))).join('\n')]),columnStyles:{0:{cellWidth:150,fontStyle:'bold'}},
  didParseCell:d=>{if(d.section==='body'&&d.column.index===0&&d.row.index===0){d.cell.styles.textColor=C.good}}});
 y=doc.lastAutoTable.finalY+14;doc.setFont(PF,'italic');doc.setFontSize(7.5);doc.setTextColor(...C.muted);
 doc.text('Triggered methods are switched on by the conditions listed. Once a condition is met, assume they are being monitored within the stated start-up time.',M,y,{maxWidth:CW});
 const n=doc.getNumberOfPages();
 for(let p=p0;p<=n;p++){doc.setPage(p);
  if(S.sample||!ready){doc.saveGraphicsState();doc.setGState(new doc.GState({opacity:.06}));doc.setFont(PF,'bold');doc.setFontSize(110);doc.setTextColor(...C.warn);doc.text(S.sample?'SAMPLE':'DRAFT',W/2,H/2+60,{align:'center',angle:35});doc.restoreGraphicsState()}
  if(p>p0){doc.setFillColor(...C.ink);doc.rect(0,0,W,22,'F');doc.setFont(PF,'bold');doc.setFontSize(7.5);doc.setTextColor(...C.white);doc.text(pdfFit(doc,'HOW TO REACH  |  '+who.toUpperCase(),W-2*M-150),M,14);doc.setTextColor(125,200,220);doc.text(S.sample?'SAMPLE - NOT A REAL PLAN':ready?'READY FOR TESTING':'DRAFT',W-M,14,{align:'right'})}
  doc.setDrawColor(...C.line);doc.setLineWidth(.5);doc.line(M,H-40,W-M,H-40);doc.setFont(PF,'normal');doc.setFontSize(7);doc.setTextColor(...C.muted);
  doc.text('Keep a printed copy where you can find it without power or network. Built with PACE Snap. Framework: NCSWIC PACE guidance (2023).',M,H-28);doc.text(`Page ${p-p0+1} of ${n-p0+1}`,W-M,H-28,{align:'right'})}
 if(!into)doc.setProperties({title:`How to reach ${who}`,subject:'PACE contact plan',creator:'PACE Snap'});return doc}
async function exportPDF(btn,kind){if(!needPlan())return;PDF_MISS.clear();const label=btn&&btn.textContent;if(btn){btn.disabled=true;btn.textContent='Building PDF…'}
 try{await loadPdfLibs()}catch(e){toastErr(PDF_FAIL_MSG());if(btn){btn.disabled=false;btn.textContent=label}return}
 try{const doc=frame(()=>kind==='full'?buildPDF():buildSharedPDF());const nm=slug(S.who||T().label);
  doc.save(`${kind==='full'?'PACE-Planning-Report-'+slug(T().label):'How-to-Reach'}-${nm}-${localDate()}.pdf`);toast('PDF downloaded.'+pdfMissNote())}
 catch(e){console.error(e);toastErr('PDF export failed: '+e.message)}
 if(btn){btn.disabled=false;btn.textContent=label}}

async function exportAll(btn){PDF_MISS.clear();const label=btn&&btn.textContent;if(btn){btn.disabled=true;btn.textContent='Building PDF…'}
 try{await loadPdfLibs()}catch(e){toastErr(PDF_FAIL_MSG());if(btn){btn.disabled=false;btn.textContent=label}return}
 save();const oT=TIER,oS=S,oA=AUTOS,oK=AUTOKEY;let doc=null,n=0;
 try{for(const k of Object.keys(TIERS)){let p=null;if(k===oT)p=oS;else{try{const r=localStorage.getItem('pace-snap-v5-'+k);if(r)p=cleanPlan(k,JSON.parse(r))}catch(e){}}
   if(!p)continue;TIER=k;S=p;SCEN=T().scen;ASSETS=T().assets;computeAutos();
   if(!invList().length||!activeFns().length)continue;doc=frame(()=>buildSharedPDF(doc));n++}}
 catch(e){console.error(e);toastErr('PDF export failed: '+e.message);doc=null}
 finally{TIER=oT;S=oS;SCEN=T().scen;ASSETS=T().assets;AUTOS=oA;AUTOKEY=oK;render()}
 if(doc){doc.setProperties({title:'PACE plans - how to reach us',subject:'PACE contact plans',creator:'PACE Snap'});doc.save(`PACE-All-Plans-${localDate()}.pdf`);toast(`${n} plan${n===1?'':'s'} in one PDF.`+pdfMissNote())}
 else if(!n)toast('No plans to export yet. Build at least one first.');
 }
/* ================= private-sector partners =================
   Imports the public safety contact sheets that companies export from PACE Snap for Business Continuity
   (CSV schema pace-snap-responder-1): their 24/7, non-public numbers. These are numbers this plan uses to reach
   partners, so they never go into the shared "how to reach us" plan, its CSV or the plain-text copy. */
const PP_TIERS=new Set(['agency','state','region']);
const PP_SCHEMA='pace-snap-responder-1';
const PP_COLS=['schema','exported','review_by','status','organization','plan_level','location','address','rung','method','contact_24_7','monitoring','answered_by','can_authorize','verification','capabilities','notes'];
const PP_RUNGS=['Primary','Alternate','Contingency','Emergency'];
const ppOn=()=>PP_TIERS.has(TIER);
const ppList=()=>{S.partners=S.partners||[];return S.partners};
const ppToday=()=>localDate();
const ppOverdue=p=>!!p.review&&/^\d{4}-\d{2}-\d{2}$/.test(p.review)&&p.review<ppToday();
/* Partner identity (A6): the organization name, NFKC-normalized, case-folded, whitespace collapsed. Only an exact match
   is the same partner. ppLoose (letters and digits only) finds near-duplicates, which are flagged, never merged. */
const ppKey=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim();
const ppLoose=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
const ppSimilar=p=>{const l=ppLoose(p.org);return l?ppList().filter(x=>x!==p&&ppLoose(x.org)===l&&ppKey(x.org)!==ppKey(p.org)):[]};
const ppReady=p=>String(p.status||'').toLowerCase()==='ready';
const ISO=/^\d{4}-\d{2}-\d{2}$/;
/* RFC 4180 CSV: quoted fields, doubled quotes, CR/LF line ends, optional BOM. */
function parseCSV(txt){const rows=[];let row=[],f='',q=false,i=0;txt=String(txt).replace(/^﻿/,'');
 for(;i<txt.length;i++){const c=txt[i];
  if(q){if(c==='"'){if(txt[i+1]==='"'){f+='"';i++}else q=false}else f+=c;continue}
  if(c==='"')q=true;else if(c===','){row.push(f);f=''}else if(c==='\n'||c==='\r'){if(c==='\r'&&txt[i+1]==='\n')i++;row.push(f);rows.push(row);row=[];f=''}else f+=c}
 if(f!==''||row.length){row.push(f);rows.push(row)}return rows.filter(r=>r.some(x=>x.trim()!==''))}
/* Undo the spreadsheet-formula guard ('=..., '+..., '<TAB>...) that csvCell adds. */
const unguard=v=>/^'+[=+\-@\t\r]/.test(v)?v.slice(1):v;
function ppParse(txt){const rows=parseCSV(txt);if(!rows.length)throw new Error('The file is empty');
 const H=rows[0].map(h=>h.trim().toLowerCase()),ix=Object.fromEntries(PP_COLS.map(c=>[c,H.indexOf(c)]));
 if(ix.schema<0||ix.organization<0||ix.rung<0||ix.contact_24_7<0)throw new Error('That is not a PACE Snap public safety contact sheet');
 const by=new Map();
 /* Rung names and status are matched case-insensitively. Rungs with no method and no contact (the exporter writes a
    row for every rung, filled or not) are dropped; a company whose sheet has none left is kept and flagged. */
 let newer=0;const used=new Set();
 rows.slice(1).forEach(r=>{const g=c=>ix[c]<0?'':unguard(String(r[ix[c]]??'').trim()).slice(0,500);
  const sv=/^pace-snap-responder-(\d+)$/i.exec(g('schema'));if(!sv)return;if(+sv[1]!==1){if(+sv[1]>1)newer=Math.max(newer,+sv[1]);return}
  const org=g('organization');if(!org)return;
  const k=ppKey(org);if(!by.has(k))by.set(k,{org,level:g('plan_level'),area:'',exported:g('exported'),review:g('review_by'),status:g('status').toLowerCase(),auth:'',verify:'',caps:[],rungs:[],locs:[]});const p=by.get(k);
  const rl=g('rung').toLowerCase(),rung=PP_RUNGS.find(x=>x.toLowerCase()===rl);
  if(rung){used.add(p);if(p.rungs.length<4&&!p.rungs.some(x=>x.rung===rung)&&(g('method')||g('contact_24_7')))p.rungs.push({rung,method:g('method'),contact:g('contact_24_7'),mon:g('monitoring'),by:g('answered_by'),next:g('notes')});
   if(!p.area)p.area=g('address');if(!p.auth)p.auth=g('can_authorize');if(!p.verify)p.verify=g('verification');if(!p.caps.length&&g('capabilities'))p.caps=g('capabilities').split('|').map(s=>s.trim()).filter(Boolean)}
  else if(rl==='site'&&p.locs.length<50){used.add(p);p.locs.push({name:g('location'),addr:g('address'),contact:g('contact_24_7'),notes:g('notes')})}});
 const out=[...by.values()].filter(p=>used.has(p));out.forEach(p=>p.rungs.sort((a,b)=>PP_RUNGS.indexOf(a.rung)-PP_RUNGS.indexOf(b.rung)));
 if(!out.length)throw new Error(newer?`That contact sheet uses a newer format (pace-snap-responder-${newer}). Reload PACE Snap to update it, then try again.`:'No company contacts found in that file');return out}
function ppImport(texts){snapshot('Partner import');let add=0,upd=0,bad=0;const L=ppList();PPDEL='';
 let why='';texts.forEach(t=>{let ps;try{ps=ppParse(t)}catch(e){bad++;why=e.message;return}
  ps.forEach(p=>{p.imported=ppToday();const i=L.findIndex(x=>ppKey(x.org)===ppKey(p.org));if(i>=0){L[i]=p;upd++}else{L.push(p);add++}})});
 L.sort((a,b)=>a.org.localeCompare(b.org));render();
 if(storeSize()>STORE_WARN)setTimeout(()=>toast('Browser storage for this site is nearly full. Use Save progress to keep a copy, and remove partners you no longer need.'),2400);
 const msg=[add?add+' partner'+(add===1?'':'s')+' added':'',upd?upd+' updated':'',bad?(add||upd?`${bad} file${bad===1?'':'s'} skipped (not a contact sheet)`:why):''].filter(Boolean).join(', ');const sim=L.filter(p=>ppSimilar(p).length).length;if(msg)(add+upd?toast:toastErr)(msg+(sim?`. ${sim} have very similar names: check them`:''),add+upd>0&&!!UNDO)}
function ppFlags(p){const f=[];if(!ppReady(p))f.push(['bad','The company marked this sheet as a draft. Some numbers may not be staffed 24/7 or may be public.']);
 if(!p.rungs.some(r=>(r.contact||'').trim()))f.push(['bad','This sheet has no contact numbers. Ask the company for a completed sheet.']);
 if(ppOverdue(p))f.push(['bad',`Overdue for review since ${p.review}. Ask ${p.org} for a fresh sheet before relying on it.`]);
 if(!p.review)f.push(['warn','No review-by date. Ask the company when the sheet should be checked again.']);
 else if(!ISO.test(p.review))f.push(['warn',`The review-by date "${p.review}" is not a date PACE Snap can read (YYYY-MM-DD), so it can't warn you when the sheet is overdue.`]);
 const sim=ppSimilar(p);if(sim.length)f.push(['warn',`Another partner has a very similar name (${sim.map(x=>x.org).join('; ')}). Check they are different companies before relying on either.`]);
 if(!p.verify)f.push(['warn','No caller verification is listed. Agree one with the company.']);return f}
function renderPartners(){const el=$('partners');if(!ppOn()){el.innerHTML='';return}const L=ppList(),od=L.filter(p=>ppOverdue(p)||!ppReady(p)).length;
 el.innerHTML=`<section class="card" id="s-partners"><h2><span class="n">6</span>Private-sector partners</h2>
 <p class="muted">Import the public safety contact sheets that companies, sector groups and business EOCs export from PACE Snap for Business Continuity. They hold each company's 24/7, non-public numbers, in the order to try them. They are numbers <b>you</b> use to reach partners, so they stay out of your shared plan, its CSV and the plain-text copy.</p>
 <div class="row g8"><button type="button" class="btn pri sm" data-act="ppImport">Import contact sheets (CSV)</button>${L.length?`<button type="button" class="btn sm" data-act="ppPdf">Partner directory (PDF)</button><button type="button" class="btn sm" data-act="ppCsv">Partner directory (CSV)</button>`:''}<span class="chip">${L.length} partner${L.length===1?'':'s'}</span></div>
 ${od?`<div class="flag warn">${od} partner sheet${od===1?' needs':'s need'} attention: draft or overdue for review.</div>`:''}
 ${L.length?'':'<div class="tip"><b>No partners yet.</b> Ask the companies in your area to fill in the <b>Public safety contact sheet</b> in PACE Snap for Business Continuity and send you the CSV. You can select several files at once, or a combined directory from another office.</div>'}
 ${L.map((p,i)=>`<details class="pp"${L.length<=3?' open':''}><summary><b>${esc(p.org)}</b> <span class="chip">${esc(p.level||'Company')}</span> <span class="chip ${ppReady(p)&&!ppOverdue(p)?'okc':'noc'}">${!ppReady(p)?'Draft':ppOverdue(p)?'Overdue':'Review by '+esc(p.review||'?')}</span></summary>
  <div class="ppb">${ppFlags(p).map(f=>`<div class="flag ${f[0]}">${esc(f[1])}</div>`).join('')}
  <div class="tw" tabindex="0" role="region" aria-label="${esc(p.org)} contacts"><table><thead><tr><th><span class="sr">Rung</span></th><th>24/7 contact</th><th>Method</th><th>Monitored</th><th>Answered by</th></tr></thead><tbody>${p.rungs.map(r=>{const l=LEVELS[PP_RUNGS.indexOf(r.rung)];return `<tr><td><span class="lvl sm ${l.c}">${l.k}</span></td><td><b>${esc(r.contact||'(not set)')}</b></td><td>${esc(r.method)}</td><td>${esc(r.mon)}</td><td>${esc(r.by)}</td></tr>`}).join('')}</tbody></table></div>
  <div class="grid2"><div><span class="eyebrow">Who answers / can authorize</span><div>${esc(p.auth||'(not given)')}</div></div><div><span class="eyebrow">How they verify you</span><div>${esc(p.verify||'(not given)')}</div></div></div>
  ${p.caps.length?`<div><span class="eyebrow">They can help with</span><ul class="alts">${p.caps.map(c=>`<li>${esc(c)}</li>`).join('')}</ul></div>`:''}
  ${p.locs.length?`<div class="tw" tabindex="0" role="region" aria-label="${esc(p.org)} sites"><table><thead><tr><th>Site</th><th>Address</th><th>On-site 24/7</th><th>Before you arrive</th></tr></thead><tbody>${p.locs.map(l=>`<tr><td><b>${esc(l.name)}</b></td><td>${esc(l.addr)}</td><td>${esc(l.contact)}</td><td>${esc(l.notes)}</td></tr>`).join('')}</tbody></table></div>`:''}
  <div class="row g8"><span class="muted fs125">${esc(p.area||'')}${p.area?' · ':''}Exported ${esc(p.exported||'?')} · imported ${esc(p.imported||'?')}</span><button type="button" class="btn sm" data-act="ppDel" data-k="${esc(ppKey(p.org))}">${PPDEL===ppKey(p.org)?'Remove? Click again':'Remove'}</button></div></div></details>`).join('')}
 <div class="flag warn">Partner numbers are not for public release. Keep exports of this directory inside public safety.</div></section>`}
function buildPPCSV(){const rows=[PP_COLS];ppList().forEach(p=>{const base=[PP_SCHEMA,p.exported||'',p.review||'',p.status||'',p.org,p.level||''];
 p.rungs.forEach(r=>rows.push([...base,'(all locations)',p.area||'',r.rung,r.method,r.contact,r.mon,r.by,p.auth||'',p.verify||'',p.caps.join(' | '),r.next||'']));
 p.locs.forEach(l=>rows.push([...base,l.name,l.addr,'Site','On-site desk',l.contact,'','','','','',l.notes]))});
 return '﻿'+rows.map(r=>r.map(csvCell).join(',')).join('\r\n')+'\r\n'}
function buildPPPDF(){const {jsPDF}=window.jspdf;const doc=new jsPDF({unit:'pt',format:'letter'});pdfFont(doc);const t=T(),L=ppList();
 const W=612,H=792,M=40,CW=W-2*M;const C={ink:[18,33,42],muted:[85,102,110],line:[200,210,212],accent:[14,106,130],white:[255,255,255],bad:[180,46,46],badBg:[252,232,230],panel:[243,246,246],lv:[[60,140,62],[217,180,0],[224,122,31],[199,59,59]]};
 const who=pdfSafe(S.who||t.label),today=ppToday();
 const base={theme:'grid',rowPageBreak:'avoid',margin:{left:M,right:M,top:M+16,bottom:56},styles:{font:PF,fontSize:8.5,cellPadding:4,textColor:C.ink,lineColor:C.line,lineWidth:.5,valign:'middle',overflow:'linebreak'},headStyles:{fillColor:C.ink,textColor:C.white,fontStyle:'bold',fontSize:7.5}};
 let y;const ensure=n=>{if(y+n>H-70){doc.addPage();y=M+20}};
 doc.setFillColor(...C.ink);doc.rect(0,0,W,104,'F');doc.setFont(PF,'bold');doc.setFontSize(8);doc.setTextColor(125,200,220);doc.text('PRIVATE-SECTOR PARTNER DIRECTORY   |   '+t.label.toUpperCase()+' PACE PLAN',M,36);
 doc.setTextColor(...C.white);pdfTitle(doc,who,M,62,CW-170,22);
 doc.setFont(PF,'normal');doc.setFontSize(9);doc.setTextColor(190,205,210);doc.text(`${L.length} partner${L.length===1?'':'s'}   |   Generated ${today}`,M,84);
 const pill='PUBLIC SAFETY USE ONLY';doc.setFont(PF,'bold');doc.setFontSize(8.5);const pw=doc.getTextWidth(pill)+22;doc.setFillColor(...C.bad);doc.roundedRect(W-M-pw,30,pw,22,4,4,'F');doc.setTextColor(...C.white);doc.text(pill,W-M-pw/2,44.5,{align:'center'});
 y=128;doc.setFont(PF,'normal');doc.setFontSize(9);doc.setTextColor(...C.ink);doc.text(doc.splitTextToSize('24/7 non-public numbers that companies gave to public safety. Call in order, P to E. Give your name, agency and a callback through your dispatch center. Do not publish or share outside public safety.',CW),M,y);y+=34;
 L.forEach(p=>{ensure(150);doc.setFont(PF,'bold');doc.setFontSize(11.5);doc.setTextColor(...C.ink);doc.text(pdfSafe(p.org),M,y,{maxWidth:CW-170});
  const od=ppOverdue(p),dr=!ppReady(p);doc.setFontSize(8.5);doc.setTextColor(...(od||dr?C.bad:C.muted));doc.text(dr?'DRAFT SHEET':od?'OVERDUE: review by '+pdfSafe(p.review):'Review by '+pdfSafe(p.review||'?'),W-M,y,{align:'right'});
  doc.setDrawColor(...C.accent);doc.setLineWidth(1.5);doc.line(M,y+5,M+30,y+5);doc.setDrawColor(...C.line);doc.setLineWidth(.5);doc.line(M+30,y+5,W-M,y+5);y+=12;
  doc.autoTable({...base,startY:y,head:[['','24/7 contact','Method','Monitored','Answered by']],body:p.rungs.map(r=>[r.rung[0],pdfSafe(r.contact),pdfSafe(r.method),pdfSafe(r.mon),pdfSafe(r.by)]),
   columnStyles:{0:{cellWidth:22,halign:'center',fontStyle:'bold',fontSize:11},1:{cellWidth:150,fontStyle:'bold',fontSize:10},2:{cellWidth:(CW-172)/3},3:{cellWidth:(CW-172)/3},4:{cellWidth:(CW-172)/3}},didParseCell:d=>{if(d.section==='body'&&d.column.index===0)d.cell.styles.fillColor=C.lv[PP_RUNGS.indexOf(p.rungs[d.row.index].rung)]}});y=doc.lastAutoTable.finalY+4;
  const info=[['Who answers / can authorize',pdfSafe(p.auth||'(not given)')],['How they verify you',pdfSafe(p.verify||'(not given)')]];if(p.caps.length)info.push(['They can help with',pdfSafe(p.caps.join('; '))]);
  doc.autoTable({...base,startY:y,body:info,columnStyles:{0:{cellWidth:150,fontStyle:'bold'}}});y=doc.lastAutoTable.finalY+4;
  if(p.locs.length){doc.autoTable({...base,startY:y,head:[['Site','Address','On-site 24/7','Before you arrive']],body:p.locs.map(l=>[pdfSafe(l.name),pdfSafe(l.addr),pdfSafe(l.contact),pdfSafe(l.notes)]),columnStyles:{0:{cellWidth:110,fontStyle:'bold'},1:{cellWidth:(CW-210)/2},2:{cellWidth:100,fontStyle:'bold'},3:{cellWidth:(CW-210)/2}}});y=doc.lastAutoTable.finalY+4}
  y+=18});
 const n=doc.getNumberOfPages();for(let pg=1;pg<=n;pg++){doc.setPage(pg);
  if(S.sample){doc.saveGraphicsState();doc.setGState(new doc.GState({opacity:.06}));doc.setFont(PF,'bold');doc.setFontSize(110);doc.setTextColor(...C.bad);doc.text('SAMPLE',W/2,H/2+60,{align:'center',angle:35});doc.restoreGraphicsState()}
  if(pg>1){doc.setFillColor(...C.ink);doc.rect(0,0,W,22,'F');doc.setFont(PF,'bold');doc.setFontSize(7.5);doc.setTextColor(...C.white);doc.text(pdfFit(doc,'PRIVATE-SECTOR PARTNER DIRECTORY  |  '+who.toUpperCase(),W-2*M-130),M,14);doc.setTextColor(255,170,160);doc.text('PUBLIC SAFETY USE ONLY',W-M,14,{align:'right'})}
  doc.setDrawColor(...C.line);doc.setLineWidth(.5);doc.line(M,H-40,W-M,H-40);doc.setFont(PF,'normal');doc.setFontSize(7);doc.setTextColor(...C.muted);
  doc.text('Contains non-public numbers. Public safety use only. Built with PACE Snap.',M,H-28);doc.text(`Page ${pg} of ${n}`,W-M,H-28,{align:'right'})}
 doc.setProperties({title:`Private-sector partner directory - ${who}`,subject:'24/7 non-public partner contacts',creator:'PACE Snap'});return doc}
async function exportPPPDF(btn){PDF_MISS.clear();const label=btn&&btn.textContent;if(btn){btn.disabled=true;btn.textContent='Building PDF…'}
 try{await loadPdfLibs()}catch(e){toastErr(PDF_FAIL_MSG());if(btn){btn.disabled=false;btn.textContent=label}return}
 try{buildPPPDF().save(`Partner-Directory-${slug(S.who||T().label)}-${ppToday()}.pdf`);toast('Directory downloaded. Public safety use only.'+pdfMissNote())}catch(e){console.error(e);toastErr('PDF export failed: '+e.message)}
 if(btn){btn.disabled=false;btn.textContent=label}}
let PPDEL='';
/* ================= onboarding, save/load, csv, events ================= */
let CSVC=false,ONB=0,SAMPLEARM=false,RESETARM=false,WZSAMPLEARM=false,ERASEARM=false,ERASED=false,PENDINGLOAD=null;
/* Pending two-click confirmations belong to the plan they were armed on, so a tier switch or undo drops them. */
const disarm=()=>{SAMPLEARM=RESETARM=WZSAMPLEARM=ERASEARM=false;PPDEL='';PENDINGLOAD=null};
/* ---- guided setup: learn the app by building your Personal PACE plan ---- */
const WZ=[
 {n:'You',t:'Let\'s build your Personal PACE plan'},
 {n:'The idea',t:'The PACE idea'},
 {n:'Reasons',t:'Why people need to reach you'},
 {n:'Your kit',t:'What you actually have'},
 {n:'Four checks',t:'Rate your gear honestly'},
 {n:'Your ladder',t:'Your PACE ladder'},
 {n:'Contacts',t:'How others reach you'},
 {n:'Listening',t:'When you are listening'},
 {n:'Backups',t:'Backup methods'},
 {n:'Check',t:'Check your plan'},
 {n:'Share',t:'Share it and test it'}];
const wzTip=h=>`<div class="wztip"><b>Mindset.</b> ${h}</div>`;
const wzUsed=()=>{const m=new Map();activeFns().forEach(f=>view(f.id).rows.forEach(r=>{if(!r.A)return;if(!m.has(r.id))m.set(r.id,{A:r.A,fns:[]});m.get(r.id).fns.push(f)}));return[...m.values()]};
const wzFirst=(o,u)=>{for(const f of u.fns){const v=o==='c'?contactOf(f.id,u.A.id):((S.tested[f.id]||NONE)[u.A.id]||'');if(v)return v}return ''};
function contactHint(A){const p=A.path;
 if(p.some(x=>['att','vz','tmo','wire'].includes(x)))return 'Phone number, e.g. 503-555-0123';
 if(p.some(x=>['iridium','msat','starlink','geo'].includes(x)))return 'Satellite number, device name or account';
 if(p.includes('hf'))return 'Call sign and frequency or ALE address';
 if(p.includes('mesh'))return 'Node name and channel';
 if(p.some(x=>['lmr','slmr','issi','simplex','rptr','prptr','manet'].includes(x)))return 'Talkgroup, channel or repeater';
 if(p.includes('human'))return 'Where to find you, or the rally point';
 if(p.includes('net')||p.includes('fiber')||p.includes('isp'))return 'Email address or app handle';
 return 'How a caller reaches you on this'}
function wzMonBase(f,id){const b={...monEff(f,id)};delete b.confirmed;return b}
function wzMon(id,patch){activeFns().forEach(f=>{const o=monSet(f.id,id);Object.assign(o,wzMonBase(f.id,id),patch)});save()}
function wzSync(){render();wzRender()}
const wzStore=()=>persist('pace-snap-onb-step',String(ONB));
function wzBody(){const T_=T();
 switch(ONB){
 case 0:return `<p>In about ten minutes you will learn how PACE Snap works by building <b>your own plan</b>. Each step teaches one idea and asks for one thing. Everything saves as you go, so you can leave and pick up later with <b>Guided setup</b>.</p>
  <div class="grid2"><label class="fld">Name or call sign<input type="text" maxlength="120" data-w="who" value="${esc(S.who)}" placeholder="${esc(T_.whoP)}"></label><label class="fld">Home base / area<input type="text" data-w="base" value="${esc(S.base)}" placeholder="${esc(T_.baseP)}"></label></div>
  <p class="muted">This appears at the top of the plan you share.</p>
  <div class="row g8"><button type="button" class="btn sm" data-act="wzSample">${WZSAMPLEARM?'Replace your plan with the sample? Click again':'Just show me a finished sample plan'}</button></div>`;
 case 1:return `<p>PACE is a military-derived method. Instead of improvising when something fails, you decide in advance what comes next.</p>
  <div class="lad">${LEVELS.map(l=>`<div><span class="lvl ${l.c}">${l.k}</span><span><b>${l.name}</b>: ${({P:'your everyday method (cell, VoIP, email)',A:'a common backup on a different path (a second carrier, SMS)',C:'a strategic fallback (satellite, a different location)',E:'the last resort (HF radio, SHARES, mesh, a runner)'})[l.k]}</span></div>`).join('')}</div>
  <ul><li><b>Plan for losing what you depend on</b>, not for one kind of incident. A good plan is all-hazards.</li><li><b>Each rung needs its own failure path.</b> Two methods on the same tower, power feed or internet link are really one method.</li><li><b>Reachable means monitored.</b> A number nobody is watching is not a contact.</li><li><b>Untested is unproven.</b> At the end you will have a plan that is ready for testing, not yet trusted.</li></ul>
  ${wzTip('This tool is about <b>how others reach you</b>. You will list the reasons people need you, the gear you have, and when you are listening on each method.')}`;
 case 2:{const sug=['My supervisor reaches me','My team reaches me in the field','My neighbors or community reach me'].filter(n=>!S.fns.some(f=>f.name===n));
  return `<p>Everyone reaches you for different reasons. <b>Each reason gets its own ladder</b>, because the best method for a duty officer is not the best one for your family. Keep what applies, and add your own.</p>
  <div class="wzlist">${S.fns.map((f,i)=>`<label class="wzchk"><input type="checkbox" data-act="wzFn" data-idx="${i}" ${f.on?'checked':''}><span>${esc(f.name)}</span></label>`).join('')}</div>
  ${sug.length?`<div class="row g6"><span class="muted">Add:</span>${sug.map(n=>`<button type="button" class="ev" data-act="wzFnAdd" data-n="${esc(n)}">+ ${esc(n)}</button>`).join('')}</div>`:''}
  <div class="row g8 aend"><label class="fld fx240">Another reason<input type="text" id="w-newfn" maxlength="120" placeholder="e.g. My mutual-aid partners reach me"></label><label class="fld">Type<select id="w-newtype">${Object.entries(TYPES_S).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label><button type="button" class="btn sm" data-act="wzFnAdd">Add</button></div>
  ${wzTip('Think of the three people most likely to need you on your worst day. Their reasons are your functions.')}`}
 case 3:{const groups=[...new Set(allAssets().map(a=>a.g))],inv=invList(),paths=new Set(inv.flatMap(a=>a.path)).size;
  return `<p>Check <b>only what you really carry and can operate today</b>. The kit starts empty on purpose, so the plan reflects reality and not wishes.</p>
  <div class="wzmeter ${paths>=4?'ok':''}"><b>${inv.length}</b> in your kit, on <b>${paths}</b> different path${paths===1?'':'s'}. ${paths>=4?'That is enough for a full four-rung ladder.':`You need methods on at least four different paths. Add ${4-paths} more.`}</div>
  ${groups.map(g=>`<div><h3 class="wzh">${esc(g)}</h3><div class="assets">${allAssets().filter(a=>a.g===g).map(a=>`<button type="button" class="asset" data-act="wzInv" data-id="${esc(a.id)}" aria-pressed="${!!S.inv[a.id]}"><span class="nm">${esc(a.name)}<span class="ck">${S.inv[a.id]?'✓ In kit':'+ Add'}</span></span><span class="nt">${esc(a.note)}</span><span class="tags">${pathChips(a)}</span></button>`).join('')}</div></div>`).join('')}
  <details class="addit"><summary>Something not listed? Add your own</summary><div class="grid2"><label class="fld">Item name<input type="text" id="w-cn" placeholder="e.g. Spare Verizon hotspot"></label><label class="fld">Module<select id="w-cg">${groups.map(g=>`<option>${esc(g)}</option>`).join('')}</select></label><label class="fld">Path it rides<select id="w-cp">${Object.entries(PATHS).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label><label class="fld">Mode<input type="text" id="w-cm" placeholder="Voice, text, data"></label><label class="fld">It needs<select id="w-cc"><option value="">Nothing special</option>${Object.entries(CONDS).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label></div><div><button type="button" class="btn sm" data-act="wzAddAsset">Add to kit</button></div></details>
  ${wzTip('Count the <b>paths</b>, not the devices. Three phones on one carrier are still one path.')}`}
 case 4:{const inv=invList();
  return `<p>Every method is scored on four checks, 1 (weak) to 3 (strong). The plan builder uses your scores, so be honest. Your worst day is the test.</p>
  <div class="wz4"><div><b>Power</b> battery or generator, and fuel</div><div><b>Availability</b> monitored 24/7 and recently tested</div><div><b>Compatibility</b> the other side can actually receive it (for example ALE for HF)</div><div><b>Ease</b> usable under stress, in the dark, in bad weather</div></div>
  ${inv.length?`<div class="wzrate hd"><span></span>${['Power','Avail.','Compat.','Ease'].map(r=>`<span>${r}</span>`).join('')}</div>${inv.map(a=>{const r=effR(a);return `<div class="wzrate"><span class="nm">${esc(a.name)}</span>${r.map((v,k)=>`<select data-w="rate" data-id="${esc(a.id)}" data-k="${k}" aria-label="${esc(a.name)} ${RATE[k][0]}">${[1,2,3].map(n=>`<option value="${n}" ${v===n?'selected':''}>${n}</option>`).join('')}</select>`).join('')}</div>`}).join('')}`:'<div class="flag bad">Your kit is empty. Go back and add what you have.</div>'}
  ${wzTip('A method rated 1 on Availability or Ease is a method that will not be there when you need it. The builder avoids those.')}`}
 case 5:{const Fs=activeFns();if(!Fs.length)return '<div class="flag bad">No reasons are switched on. Go back to step 3.</div>';
  const f=curTab(),v=view(f),fo=fnById(f),au=autoOf(f);
  return `<p>Here is the ladder the builder made from your kit: <b>four methods on four different paths</b>, in the order callers should try them. Change any rung if you know better.</p>
  <label class="fld">Reason<select data-w="tab">${Fs.map(x=>`<option value="${esc(x.id)}" ${x.id===f?'selected':''}>${esc(x.name)}</option>`).join('')}</select></label>
  <div class="wzlad">${v.rows.map(r=>{const why=r.A?rationale(v.ids,r.i,f):null;return `<div class="wzcard"><div class="row g10"><span class="lvl ${r.l.c}">${r.l.k}</span><b>${r.l.name}</b><select data-w="swap" data-i="${r.i}" class="fx1 minw0" aria-label="${r.l.name} method"><option value="">(empty)</option>${invList().map(a=>`<option value="${esc(a.id)}" ${a.id===r.id?'selected':''}>${esc(a.name)}</option>`).join('')}</select></div>
   ${r.A?`<div class="row g4">${pathChips(r.A)}</div><div class="muted fs125">${esc(why[1])} ${esc(why[2])}</div>`:'<div class="muted">Nothing here yet. Add a method on a new path to fill it.</div>'}</div>`}).join('')}</div>
  ${v.cl.length?`<div class="flag bad">Shared failure point: ${v.cl.map(c=>`${LEVELS[c.i].name} and ${LEVELS[c.j].name} both depend on ${esc(c.sh.join(', '))}`).join('; ')}. One failure takes out both.</div>`:filled(v.ids)===4?'<div class="flag good">Four rungs, four separate paths.</div>':`<div class="flag bad">${gapText(gapAdvice(v.ids,fo.type||'any',f))||'Fill every rung.'}</div>`}
  <div class="row g8">${S.manual[f]?'<button type="button" class="btn sm" data-act="wzAuto">Rebuild this ladder automatically</button>':'<span class="muted">Auto-built from your kit</span>'}</div>
  ${wzTip('The ladder is only as good as its weakest shared dependency. If two rungs fail together, they are one rung.')}`}
 case 6:{const U=wzUsed();if(!U.length)return '<div class="flag bad">Your ladders are empty. Go back to build them.</div>';
  return `<p>Now give people what they will actually use to reach you on each method. You enter each one once, and it applies to every reason that uses it.</p>
  ${U.map(u=>`<div class="wzcard"><div class="row g8"><b>${esc(u.A.name)}</b>${pathChips(u.A)}</div><label class="fld">How others reach you<input type="text" maxlength="200" data-w="contact" data-id="${esc(u.A.id)}" value="${esc(wzFirst('c',u))}" placeholder="${esc(contactHint(u.A))}"></label><div class="muted fs125">Used for: ${u.fns.map(f=>esc(f.name)).join('; ')}</div></div>`).join('')}
  ${wzTip('Write it the way a caller would dial it. A contact that needs explaining will fail under stress.')}`}
 case 7:{const U=wzUsed();if(!U.length)return '<div class="flag bad">Your ladders are empty. Go back to build them.</div>';
  const un=U.filter(u=>!monEff(u.fns[0].id,u.A.id).confirmed).length;
  return `<p>A contact only helps if <b>someone is listening</b>. For each method say when you monitor it. Anything not always on needs a start condition that callers can understand.</p>
  ${un?`<div class="row g8"><button type="button" class="btn sm pri" data-act="wzMonAll">Accept all ${un} suggestion${un===1?'':'s'}</button><span class="muted">Suggested settings are marked. Change any you disagree with.</span></div>`:'<div class="flag good">All monitoring settings confirmed.</div>'}
  ${U.map(u=>{const f0=u.fns[0].id,m=monEff(f0,u.A.id);return `<div class="wzcard${m.confirmed?'':' sugg'}"><div class="row g8"><b>${esc(u.A.name)}</b>${m.confirmed?'':'<span class="chip">Suggested</span>'}</div>
   <div class="grid2"><label class="fld">Monitoring<select data-w="monm" data-id="${esc(u.A.id)}">${Object.entries(MONLAB).map(([k,v])=>`<option value="${k}" ${m.m===k?'selected':''}>${v}</option>`).join('')}</select></label>
   ${m.m==='trig'?`<label class="fld">Ready within<input type="text" data-w="rd" data-id="${esc(u.A.id)}" value="${esc(m.rd||'')}" placeholder="e.g. 15 minutes"></label>`:''}${m.m==='sched'?`<label class="fld">Schedule<input type="text" data-w="sched" data-id="${esc(u.A.id)}" value="${esc(m.sched||'')}" placeholder="e.g. Net 0800 and 1600 daily"></label>`:''}
   <label class="fld">Last tested (optional)<input type="date" data-w="tested" data-id="${esc(u.A.id)}" value="${ISO.test(wzFirst('t',u))?esc(wzFirst('t',u)):''}"></label></div>
   ${m.m==='trig'?`<div class="evs">${TRIG_EVENTS.map(e=>`<button type="button" class="ev" data-act="wzTrig" data-id="${esc(u.A.id)}" data-e="${e.id}" aria-pressed="${(m.t||[]).includes(e.id)}">${e.name}</button>`).join('')}</div>`:''}</div>`}).join('')}
  ${wzTip('Triggers are conditions, not incidents. "Callers cannot reach the rungs above" works for every hazard.')}`}
 case 8:{const onL=new Set(wzUsed().map(u=>u.A.id)),used=new Set(S.alts.map(x=>x.id)),pool=invList().filter(a=>!used.has(a.id));
  return `<p>Anything else that reaches you goes here: a second or third carrier, a spare radio, another email. Backups stay <b>off the ladders</b> so the plan stays clean, and appear as one short list. This step is optional.</p>
  ${S.alts.map((x,i)=>asset(x.id)&&S.inv[x.id]?`<div class="wzcard"><b>${esc(asset(x.id).name)}</b><div class="grid2"><label class="fld">How others reach you<input type="text" maxlength="200" data-w="altc" data-i="${i}" value="${esc(x.contact||'')}" placeholder="${esc(contactHint(asset(x.id)))}"></label><label class="fld">Note<input type="text" data-w="altn" data-i="${i}" value="${esc(x.note||'')}" placeholder="e.g. covers the coast"></label></div><div><button type="button" class="btn sm" data-act="wzAltDel" data-i="${i}">Remove</button></div></div>`:'').join('')}
  ${pool.length?`<div class="row g8 aend"><label class="fld fx220">Add from your kit<select id="w-altpick"><option value="">Choose a method</option>${pool.map(a=>`<option value="${esc(a.id)}">${esc(a.name)}${onL.has(a.id)?' (already on a ladder)':''}</option>`).join('')}</select></label><button type="button" class="btn sm" data-act="wzAltAdd">Add</button></div>`:'<p class="muted">Everything in your kit is already listed.</p>'}
  ${wzTip('Redundancy is cheap on paper and priceless in practice. Three carriers means three numbers people can try.')}`}
 case 9:{const G=gates(),Fs=activeFns();const fix={'Complete':6,'Monitored':7,'Distinguishable':5,'Feasible':4,'Survives every drill':3};
  return `<p>Two checks run on your plan: <b>outage drills</b> (does each ladder keep working when networks, power or sites fail?) and <b>readiness gates</b> (the CISA criteria plus monitoring).</p>
  <div class="wzcard"><b>Drills</b>${Fs.map(f=>{const ok=SCEN.filter(s=>drillF(f.id,s).ok).length;return `<div class="row g8"><span class="st ${ok===SCEN.length?'ok':'no'}">${ok}/${SCEN.length}</span><span>${esc(f.name)}</span></div>`}).join('')}</div>
  <div class="gates">${G.map(g=>`<div class="gate"><span class="st ${g.ok?'ok':'no'}">${g.ok?'PASS':'OPEN'}</span><div><b>${esc(g.k)}</b><small>${esc(g.d)}</small>${!g.ok&&g.miss&&!g.att?`<div class="miss">${esc(g.miss)}</div>${fix[g.k]?`<button type="button" class="btn sm" data-act="onbGo" data-i="${fix[g.k]}">Fix this</button>`:''}`:''}${g.att?`<label class="row g6 mt4"><input type="checkbox" data-act="wzAtt" data-k="${g.att}" ${S.attest[g.att]?'checked':''}> I confirm this</label>`:''}</div></div>`).join('')}</div>
  ${wzTip('Open items are not failures. They are your to-do list before testing.')}`}
 default:{const G=gates(),ok=G.filter(g=>g.ok).length;
  return `<p>Your plan: <b>${ok} of ${G.length}</b> readiness checks passing${ok===G.length?'. It is ready for testing.':'. Finish the open items any time from the full app.'}</p>
  <div class="wzcard"><b>Take it with you</b><div class="row g8"><button type="button" class="btn pri" data-act="pdf">Download shared plan (PDF)</button><button type="button" class="btn" data-act="saveFile">Save progress</button><button type="button" class="btn" data-act="csv">Export CSV</button></div><span class="muted fs125">The shared plan is what you give to others. Save progress lets you continue later or on another device.</span></div>
  <div class="wzcard"><b>Now test it</b><ol><li>Make a real two-way contact on each rung, starting with the lowest.</li><li>Write the date in "Last tested" and repeat on the schedule you set.</li><li>Print a copy and keep it where you can find it without power or network.</li></ol></div>
  <div class="wzcard"><b>What next?</b><span class="muted fs13">The same flow works for a Unit, Agency, State or Region plan: pick a tier at the top of the full app. Use <b>Guided setup</b> any time to come back here.</span></div>`}}}
function wzRender(){if(RECOVER===TIER){$('onb').hidden=true;return}const fk=focusKey();try{frame(wzRender0);focusRestore(fk)}catch(e){showRecovery(e)}}
function wzRender0(){const st=WZ[ONB],last=ONB===WZ.length-1,card=$('onbC'),old=$('onbB');const top=old?old.scrollTop:0;
 card.innerHTML=`<div class="wzh0"><div class="row jsb g8"><span class="mstep">Step ${ONB+1} of ${WZ.length} · ${st.n}</span><button type="button" class="btn sm" data-act="onbClose">Save and exit</button></div><h2 id="onbT">${st.t}</h2><div class="wzp" role="progressbar" aria-label="Setup progress" aria-valuemin="1" aria-valuemax="${WZ.length}" aria-valuenow="${ONB+1}"><i></i></div></div>
 <div class="wzb" id="onbB" tabindex="0" role="region" aria-label="Step content">${wzBody()}</div>
 <div class="wzf"><div class="dots" role="group" aria-label="Steps">${WZ.map((x,i)=>`<button type="button" data-act="onbGo" data-i="${i}" aria-label="Step ${i+1}: ${x.n}" ${i===ONB?'aria-current="step"':''}></button>`).join('')}</div>
 <div class="row g8">${ONB>0?'<button type="button" class="btn" data-act="onbBack">Back</button>':''}<button type="button" class="btn pri" data-act="${last?'onbClose':'onbNext'}"${last?' data-fin="1"':''}>${last?'Finish':'Next'}</button></div></div>`;
 card.querySelector('.wzp i').style.width=(ONB+1)/WZ.length*100+'%'; /* set through CSSOM: the CSP blocks style="" attributes */
 const nb=$('onbB');if(nb)nb.scrollTop=top}
/* The page behind the guided setup is inert while it is open (D2), and focus returns to the opener when it closes (D1). */
let ONB_OPENER=null;
const pageInert=on=>{for(const sel of ['header','main']){const el=typeof document.querySelector==='function'&&document.querySelector(sel);if(el)el.inert=on}};
function onbOpen(){ONB_OPENER=focusKey();const switched=TIER!=='personal';if(switched){save();disarm();TIER='personal';loadState();render()}
 if(RECOVER===TIER)return;
 let n=0;try{n=+localStorage.getItem('pace-snap-onb-step')||0}catch(e){}ONB=Math.min(Math.max(n,0),WZ.length-1);wzRender();$('onb').hidden=false;pageInert(true);$('onbC').focus();
 if(switched)toast('Guided setup builds your Personal plan, so the Personal tier is now open.')}
/* Finishing the last step starts the next visit from the beginning; "Save and exit" resumes where you left off (D6). */
function onbClose(finished){$('onb').hidden=true;pageInert(false);if(finished===true)ONB=0;wzStore();render();persist('pace-snap-onb','1');focusRestore(ONB_OPENER||{sel:'[data-act="help"]'});ONB_OPENER=null}
/* Jumping forward (Next or a step dot) checks every step passed over, and stops at the first that is not done. */
function wzGo(i){if(i>ONB)for(let s=ONB;s<i;s++){const why=s===2&&!activeFns().length?'Keep at least one reason switched on':s===3&&!invList().length?'Add at least one method you have':'';if(why){toast(why);if(s===ONB)return;i=s;break}}
 ONB=Math.min(Math.max(i,0),WZ.length-1);wzStore();render();wzRender();const b=$('onbB');if(b)b.scrollTop=0;$('onbC').focus()}
function wzIn(t,w,ev){const id=t.dataset.id;const text=['who','base','contact','rd','sched','tested','altc','altn'].includes(w);if(text!==(ev==='input'))return;
 const all=()=>activeFns();
 switch(w){
 case 'who':case 'base':S[w]=t.value;save();break;
 case 'contact':if(!okId(id))break;all().forEach(f=>{(S.contact[f.id]=S.contact[f.id]||dict())[id]=t.value});save();break;
 case 'rd':wzMon(id,{rd:t.value});break;
 case 'sched':wzMon(id,{sched:t.value});break;
 case 'tested':if(!okId(id))break;all().forEach(f=>{(S.tested[f.id]=S.tested[f.id]||dict())[id]=t.value});save();break;
 case 'altc':S.alts[+t.dataset.i].contact=t.value;save();break;
 case 'altn':S.alts[+t.dataset.i].note=t.value;save();break;
 case 'rate':{const a=asset(id),r=[...effR(a)];r[+t.dataset.k]=+t.value;S.rate[id]=r;wzSync();break}
 case 'tab':S.tab=t.value;render();wzRender();break;
 case 'swap':{const f=curTab(),ids=[...ladderIds(f)];ids[+t.dataset.i]=t.value;S.manual[f]=ids;wzSync();break}
 case 'monm':{const o={m:t.value};if(t.value==='trig'){const cur=monEff(wzUsed().find(u=>u.A.id===id).fns[0].id,id);o.t=(cur.t&&cur.t.length)?cur.t:[...DEFT];o.rd=cur.rd||'15 minutes'}wzMon(id,o);wzSync();break}}}
/* File-name part: accented letters become plain ASCII (Zoë -> Zoe, Łukasz -> Lukasz, Nguyễn -> Nguyen), anything
   else becomes "-" (QA N7). */
const ASCII_MAP={'Ł':'L','ł':'l','Ø':'O','ø':'o','Đ':'D','đ':'d','Ħ':'H','ħ':'h','ß':'ss','Æ':'AE','æ':'ae','Œ':'OE','œ':'oe','Þ':'Th','þ':'th','ı':'i','ŀ':'l','Ŀ':'L'};
const slug=x=>String(x||'plan').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[ŁłØøĐđĦħßÆæŒœÞþıŀĿ]/g,c=>ASCII_MAP[c]).replace(/[^A-Za-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40).replace(/-$/,'')||'plan';
function dl(name,text,type){const u=URL.createObjectURL(new Blob([text],{type}));const a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1500)}
/* ---- schema validation: every plan read from localStorage or a save file goes through cleanPlan ----
   It rebuilds the plan field by field from a fresh one: unknown keys are dropped, ids must pass okId, enums must be
   known values, strings are capped, and id-keyed maps are rebuilt without a prototype. Throws if p is not an object. */
const isObj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const vStr=(v,max=500)=>typeof v==='string'?v.slice(0,max):typeof v==='number'&&isFinite(v)?String(v):'';
const vArr=(v,max)=>Array.isArray(v)?v.slice(0,max):[];
const vRate=v=>Array.isArray(v)&&v.length===4&&v.every(n=>n===1||n===2||n===3)?v.slice():undefined;
const vMap=(v,fn,keyOk=okId)=>{const o=dict();if(!isObj(v))return o;let n=0;
 for(const k of Object.keys(v)){if(n>=2000)break;if(!keyOk(k))continue;const x=fn(v[k]);if(x!==undefined){o[k]=x;n++}}return o};
const vMap2=(v,fn,keyOk)=>vMap(v,inner=>isObj(inner)?vMap(inner,fn,keyOk):undefined);
const vText=max=>s=>typeof s==='string'?s.slice(0,max):undefined;
function cleanMon(m){if(!isObj(m))return undefined;const x={};if(own(MONLAB,m.m))x.m=m.m;
 if(Array.isArray(m.t))x.t=[...new Set(m.t.slice(0,10).filter(e=>own(EVN,e)))];
 if(typeof m.rd==='string')x.rd=m.rd.slice(0,100);if(typeof m.sched==='string')x.sched=m.sched.slice(0,200);return x}
function cleanPartners(v){const out=[],seen=new Set();
 for(const p of vArr(v,500)){if(!isObj(p))continue;const org=vStr(p.org).trim();if(!org||seen.has(ppKey(org)))continue;
  const rungs=[];for(const r of vArr(p.rungs,4)){if(!isObj(r)||!PP_RUNGS.includes(r.rung)||rungs.some(x=>x.rung===r.rung))continue;
   rungs.push({rung:r.rung,method:vStr(r.method),contact:vStr(r.contact),mon:vStr(r.mon),by:vStr(r.by),next:vStr(r.next)})}
  rungs.sort((a,b)=>PP_RUNGS.indexOf(a.rung)-PP_RUNGS.indexOf(b.rung));seen.add(ppKey(org));
  out.push({org,rungs,level:vStr(p.level),area:vStr(p.area),exported:vStr(p.exported),review:vStr(p.review),status:vStr(p.status).toLowerCase(),imported:vStr(p.imported),auth:vStr(p.auth),verify:vStr(p.verify),
   caps:vArr(p.caps,50).filter(c=>typeof c==='string').map(c=>c.slice(0,500)),
   locs:vArr(p.locs,50).filter(isObj).map(l=>({name:vStr(l.name),addr:vStr(l.addr),contact:vStr(l.contact),notes:vStr(l.notes)}))})}
 return out}
/* Format migrations: MIGRATE[n] turns a version-n plan into version n+1. Plans saved before versioning are v5. */
const MIGRATE={};
function migrate(p){let v=Number.isInteger(p.v)?p.v:5;if(v>PLAN_V)throw new Error('This plan was saved by a newer version of PACE Snap');
 while(v<PLAN_V){if(!MIGRATE[v])throw new Error('No migration from plan version '+v);p=MIGRATE[v](p);v++}return p}
/* What cleanPlan(p) -> o left out, in words, so nothing is dropped silently: used for the backup notice (stored
   plans) and the Load progress confirmation (files). Counts only real content, not normalization. */
function cleanDrops(p,o){const out=[],add=(n,one,many)=>{if(n>0)out.push(`${n} ${n===1?one:many}`)},len=v=>Array.isArray(v)?v.length:0,
 bad=(v,label,list)=>{if(v!=null&&(list?!Array.isArray(v):!isObj(v)))out.push(label+" (unreadable)")};
 for(const [f,l] of [['who','the plan name'],['base','the area'],['by','"Prepared by"']])if(p[f]!=null&&typeof p[f]!=='string'&&typeof p[f]!=='number')out.push(l+' (unreadable)');
 bad(p.fns,'the function list',true);if(Array.isArray(p.fns))add(p.fns.length-o.fns.filter(f=>p.fns.some(x=>isObj(x)&&x.id===f.id)).length,'function','functions');
 bad(p.custom,'the custom kit item list',true);add(len(p.custom)-o.custom.length,'custom kit item','custom kit items');
 bad(p.alts,'the backup method list',true);add(len(p.alts)-o.alts.length,'backup method','backup methods');
 bad(p.partners,'the partner list',true);add(len(p.partners)-o.partners.length,'partner','partners');
 if(Array.isArray(p.partners)){let n=0;for(const x of o.partners){const src=p.partners.find(q=>isObj(q)&&ppKey(vStr(q.org).trim())===ppKey(x.org));if(src)n+=len(src.rungs)-x.rungs.length}add(n,'partner contact row','partner contact rows')}
 bad(p.inv,'the kit');if(isObj(p.inv))add(Object.keys(p.inv).filter(x=>p.inv[x]).length-Object.keys(o.inv).length,'kit selection','kit selections');
 bad(p.manual,'the customized ladders');if(isObj(p.manual)){let n=Object.keys(p.manual).length-Object.keys(o.manual).length;
  for(const f of Object.keys(o.manual))n+=Array.isArray(p.manual[f])?[0,1,2,3].filter(i=>p.manual[f][i]&&!o.manual[f][i]).length:0;add(n,'ladder rung','ladder rungs')}
 bad(p.rate,'the ratings');if(isObj(p.rate))add(Object.keys(p.rate).length-Object.keys(o.rate).length,'rating','ratings');
 const leaves=v=>isObj(v)?Object.values(v).reduce((t,x)=>t+(isObj(x)?Object.keys(x).length:1),0):0,oleaves=v=>Object.values(v).reduce((t,x)=>t+Object.keys(x).length,0);
 for(const [f,one,many] of [['contact','contact detail','contact details'],['owner','owner','owners'],['mode','mode','modes'],['tested','test date','test dates'],['cad','test cadence','test cadences'],['trig','step-down trigger','step-down triggers'],['mon','monitoring setting','monitoring settings']]){bad(p[f],'the '+many);add(leaves(p[f])-oleaves(o[f]),one,many)}
 return out}
function cleanPlan(k,p,drops){if(!own(TIERS,k))throw new Error('Unknown tier');if(!isObj(p))throw new Error('Plan is not an object');
 p=migrate(p);const t=TIERS[k],o=fresh(k);o.rev=Number.isInteger(p.rev)&&p.rev>=0?p.rev:0;
 o.sample=p.sample===true;o.who=vStr(p.who,200);o.by=vStr(p.by,200);o.base=vStr(p.base,200);
 if(Array.isArray(p.fns)){const seen=new Set(),fns=[];
  for(const f of p.fns.slice(0,60)){if(!isObj(f)||!okId(f.id)||seen.has(f.id))continue;seen.add(f.id);
   const x={id:f.id,name:vStr(f.name,200),type:own(TYPES,f.type)?f.type:'any',on:typeof f.on==='boolean'?f.on:true};
   if(f.custom===true)x.custom=true;
   if(t.fnx){x.pri=[1,2,3].includes(+f.pri)?+f.pri:2;x.rto=vStr(f.rto,100)}
   if(t.ro)x.ro=vStr(f.ro,300);
   fns.push(x)}
  if(fns.length)o.fns=fns}
 const builtin=new Set(t.assets.map(a=>a.id)),cseen=new Set();
 for(const a of vArr(p.custom,200)){if(!isObj(a)||!okId(a.id)||builtin.has(a.id)||cseen.has(a.id))continue;
  const path=[...new Set(vArr(a.path,8).filter(x=>own(PATHS,x)))];if(!path.length)continue;cseen.add(a.id);
  o.custom.push({id:a.id,g:vStr(a.g,80).trim()||'Your additions',name:vStr(a.name,200).trim()||'Unnamed item',path,cond:[...new Set(vArr(a.cond,8).filter(x=>own(CONDS,x)))],
   r:vRate(a.r)||[2,2,2,2],bw:[1,2,3,4,5].includes(a.bw)?a.bw:3,m:vStr(a.m,200),note:vStr(a.note,300)||'Added by you.'})}
 const known=new Set([...builtin,...cseen]);
 o.inv=vMap(p.inv,v=>v?true:undefined);
 o.alts=vArr(p.alts,50).filter(x=>isObj(x)&&known.has(x.id)).map(x=>({id:x.id,contact:vStr(x.contact,300),note:vStr(x.note,300)}));
 o.manual=vMap(p.manual,v=>Array.isArray(v)?[0,1,2,3].map(i=>known.has(v[i])?v[i]:''):undefined);
 o.rate=vMap(p.rate,vRate);
 o.contact=vMap2(p.contact,vText(300));o.owner=vMap2(p.owner,vText(200));o.mode=vMap2(p.mode,vText(200));o.tested=vMap2(p.tested,vText(40));
 o.cad=vMap2(p.cad,s=>own(CAD,s)?s:undefined);
 o.trig=vMap2(p.trig,vText(300),key=>/^[0-2]$/.test(key));
 o.mon=vMap2(p.mon,cleanMon);
 if(isObj(p.attest))for(const a of ['acc','suit','gov','compat'])if(p.attest[a]===true)o.attest[a]=true;
 o.tab=okId(p.tab)&&o.fns.some(f=>f.id===p.tab)?p.tab:o.fns[0].id;
 o.partners=cleanPartners(p.partners);
 if(drops)drops.push(...cleanDrops(p,o));
 return o}
/* Backups (pace-snap-backup-<tier>, newest only): the raw stored plan, kept before any of it is dropped. */
const BACKUP_MAX=2e6;let BACKUP=null;
const backupKey=k=>'pace-snap-backup-'+k;
function readBackup(k){try{const r=localStorage.getItem(backupKey(k));return r?JSON.parse(r):null}catch(e){return null}}
function keepBackup(k,raw,drops){if(raw.length>BACKUP_MAX)return false;const old=readBackup(k);if(old&&old.raw===raw)return true;
 return persist(backupKey(k),JSON.stringify({when:new Date().toISOString(),tier:k,drops,dismissed:false,raw}))}
function saveFile(){save();const plans={};
 Object.keys(TIERS).forEach(k=>{if(k===TIER){plans[k]=S;return}try{const r=localStorage.getItem('pace-snap-v5-'+k);if(r)plans[k]=cleanPlan(k,JSON.parse(r))}catch(e){}});
 dl(`PACE-Snap-Save-${slug(S.who)}-${localDate()}.json`,JSON.stringify({app:'pace-snap',version:PLAN_V,saved:new Date().toISOString(),tier:TIER,plans},null,1),'application/json');toast('Progress saved to a file')}
function loadFromText(txt){let o;try{o=JSON.parse(txt)}catch(e){return toastErr('That file is not a PACE Snap save')}
 if(!isObj(o)||o.app!=='pace-snap'||!isObj(o.plans))return toastErr('That file is not a PACE Snap save');
 if(typeof o.version==='number'&&o.version>PLAN_V)return toastErr('This file is from a newer version of PACE Snap. Reload the page to update, then try again.');
 /* Validate every plan first; only plans that pass are written to localStorage. */
 const mem={},drops={};let n=0,skip=0,newer=0;Object.keys(TIERS).forEach(k=>{if(!own(o.plans,k)||!isObj(o.plans[k]))return;try{const d=[];const c=cleanPlan(k,o.plans[k],d);if(d.length)drops[k]=d;if(!planWorks(k,c))throw new Error('dry run failed');mem[k]=c;n++}catch(e){skip++;if(/newer version/.test(e.message))newer++}});
 if(!n)return toastErr(newer?'This file is from a newer version of PACE Snap. Reload the page to update, then try again.':skip?'None of the plans in that file could be opened':'No plans found in that file');
 /* Only the tiers in the file are replaced (D6). If any of them already holds a plan, ask first. */
 save();const pl={mem,n,skip,tier:o.tier},hit=Object.keys(mem).filter(k=>{try{const r=localStorage.getItem(planKey(k));return r&&planHasData(JSON.parse(r))}catch(e){return false}});
 /* Ask first when the file replaces plans that have data, or when parts of it cannot be read (they are listed). */
 if(hit.length||Object.keys(drops).length){disarm();PENDINGLOAD={...pl,hit,drops};render();window.scrollTo({top:0});return}
 applyLoad(pl)}
function applyLoad(pl){const {mem,n,skip}=pl;snapshot('Load progress',Object.keys(mem));
 Object.keys(mem).forEach(k=>{mem[k].rev=Math.max(0,storedRev(k))+1;persist(planKey(k),JSON.stringify(mem[k]))});
 TIER=own(mem,pl.tier)?pl.tier:Object.keys(mem)[0];loadState();render();window.scrollTo({top:0});toast(`Loaded ${n} plan${n===1?'':'s'}`+(skip?`, skipped ${skip} that could not be opened`:''),true)}
/* Dry run: build the plan text and CSV for a cleaned plan in memory, so a file that would break the app is never stored. */
function planWorks(k,p){const oT=TIER,oS=S,oA=AUTOS,oK=AUTOKEY;try{TIER=k;S=p;SCEN=T().scen;ASSETS=T().assets;computeAutos();planText();buildCSV(true);return true}
 catch(e){console.error(e);return false}finally{TIER=oT;S=oS;SCEN=T().scen;ASSETS=T().assets;AUTOS=oA;AUTOKEY=oK}}
/* Spreadsheet formula guard (OWASP): prefix ' to every cell that starts with = + - @ TAB or CR, phone numbers included,
   so Excel never evaluates one (it would turn +1-503-555-0123 into -1180). The partner importer removes it again (unguard). */
function csvCell(v){v=String(v??'');if(/^'*[=+\-@\t\r]/.test(v))v="'"+v;return /[",\n\r]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}
/* The file name carries the plan name only when the CSV does. */
const csvName=inc=>`PACE-Snap-${slug(T().label)}-${inc?slug(S.who)+'-':''}${localDate()}.csv`;
function buildCSV(inc){const t=T(),G=gates(),ok=G.filter(g=>g.ok).length,ready=G.every(g=>g.ok),now=localDate();
 const H=['schema','exported','tier','plan_name','jurisdiction_or_region','prepared_by','plan_ready','gates_passed','gates_total','function','function_type','priority_tier','rto','reach_out_point','rung','asset','failure_paths','mode','monitoring','monitor_triggers','ready_within','schedule','last_tested','test_cadence','step_down_trigger','contact','answered_by','note'];
 /* Without contact details (the default, for compiling plans across organizations) the CSV keeps only the plan's
    structure: no plan name or area, no contacts, owners or reach-out points, and no free text a person typed
    (modes, schedules, step-down triggers, test dates, notes, renamed functions or custom item names). RTO and
    "ready within" stay: they are plan timing (short fields such as "1 hour"), not personal or contact details. */
 const W='(withheld)',defName=f=>{const d=t.fns.find(x=>x.id===f.id);return d&&d.name===f.name},
  fnName=(f,i)=>inc||defName(f)?f.name:'Custom function '+(i+1),aName=a=>inc||!S.custom.some(c=>c.id===a.id)?a.name:'Custom item';
 const base=[ 'pace-snap-csv-1',now,t.label,inc?S.who:W,inc?S.base:W,inc?S.by:'',ready?'yes':'no',ok,G.length];
 const rows=[H];
 activeFns().forEach((f,fi)=>{const v=view(f.id);v.rows.forEach(r=>{const m=r.mon,a=r.A;
  rows.push([...base,fnName(f,fi),TYPES[f.type||'any'],t.fnx?f.pri:'',t.fnx?(f.rto||''):'',inc&&t.ro?(f.ro||''):'',r.l.name,a?aName(a):'',a?a.path.map(p=>PATHS[p]).join(' + '):'',inc&&a?r.mode:'',a?MONLAB[m.m]:'',a&&m.m==='trig'?(m.t||[]).map(e=>EVN[e]).filter(Boolean).join(' | '):'',a&&m.m==='trig'?(m.rd||''):'',inc&&a&&m.m==='sched'?(m.sched||''):'',inc&&a?r.tested:'',a?r.cad:'',inc&&r.i<3?r.trig:'',inc&&a?r.contact:'',inc&&a?r.owner:'',S.sample?'SAMPLE: made-up data':''])})});
 altList().forEach(x=>{const a=asset(x.id);rows.push([...base,'(plan-wide)','','','','','Backup',aName(a),a.path.map(p=>PATHS[p]).join(' + '),'','','','','','','','',inc?x.contact:'','',[S.sample?'SAMPLE: made-up data':'',inc?x.note||'':''].filter(Boolean).join('. ')])});
 return '﻿'+rows.map(r=>r.map(csvCell).join(',')).join('\r\n')+'\r\n'}
function sampleContact(a,n){const p=a.path;
 if(p.some(x=>['att','vz','tmo','wire'].includes(x)))return `(555) 010-${String(100+n*7).slice(-3)}`;
 if(p.some(x=>['iridium','msat','starlink','geo'].includes(x)))return `+8816 555 01${String(n).padStart(2,'0')}`;
 if(p.includes('hf'))return `ALE EXAMPLE-${n}, 7.3 MHz`;
 if(p.some(x=>['lmr','slmr','issi','simplex','rptr','prptr','xb','dep','manet'].includes(x)))return `Talkgroup EXAMPLE-${n}`;
 if(p.includes('human'))return `Rally point EXAMPLE-${n}`;
 if(p.includes('mesh'))return `Mesh channel EXAMPLE-${n}`;
 if(p.includes('net')||p.includes('fiber')||p.includes('isp'))return `duty${n}@example.org`;
 return `EXAMPLE contact ${n}`}
function loadSample(){const t=T(),keep=S.partners||[];S=fresh();S.sample=true;S.partners=keep;
 const nm={personal:'SAMPLE - Example Planner',unit:'SAMPLE - Example Strike Team',agency:'SAMPLE - Example County Emergency Management',state:'SAMPLE - Example State Emergency Management',region:'SAMPLE - Example Regional Group'}[TIER];
 S.who=nm;S.base='Example jurisdiction';S.by='Example Planner, Comms Lead';
 allAssets().forEach(a=>S.inv[a.id]=true);computeAutos();
 const d=localDate(new Date(Date.now()-3*864e5));let n=1;const used=new Set();
 S.fns.forEach(f=>{if(!f.on)return;if(t.fnx&&!f.rto)f.rto=f.pri===1?'1 hour':'4 hours';if(t.ro)f.ro='Example unaffected-area duty officer, (555) 010-999'});
 activeFns().forEach(f=>{view(f.id).rows.forEach(r=>{if(!r.A)return;used.add(r.id);
  (S.contact[f.id]=S.contact[f.id]||dict())[r.id]=sampleContact(r.A,n++);
  if(t.owner)(S.owner[f.id]=S.owner[f.id]||dict())[r.id]=['Watch supervisor','Duty officer','COMU','On-call comms lead'][r.i];
  S.mon[f.id]=S.mon[f.id]||dict();S.mon[f.id][r.id]={...monDefault(r.A)};
  (S.tested[f.id]=S.tested[f.id]||dict())[r.id]=d})});
 const rest=allAssets().filter(a=>!used.has(a.id)&&['att','vz','tmo','net','wire','starlink','iridium','mesh','hf'].some(p=>a.path.includes(p)));
 const seen=new Set();rest.forEach(a=>{const k=a.path.join('+');if(seen.has(k)||S.alts.length>=4)return;seen.add(k);S.alts.push({id:a.id,contact:sampleContact(a,n++),note:'Spare method'})});
 if(PP_TIERS.has(TIER)&&!keep.length){const rv=localDate(new Date(Date.now()+60*864e5));S.partners=[{org:'SAMPLE - Example Logistics, Inc.',level:'Company',area:'Example location',exported:d,review:rv,status:'ready',imported:d,auth:'Security operations supervisor: site access, shutoffs, release of video',verify:'They call back through your dispatch center\'s published line before giving codes or hazmat details',caps:['Site access, keys and gate codes','Hazardous materials and chemical inventory','Resources we can offer (fuel, generators, vehicles, water, space)'],
  rungs:[{rung:'Primary',method:'Security operations center line',contact:'(555) 010-500',mon:'Always (24/7)',by:'SOC supervisor'},{rung:'Alternate',method:'SOC backup line (other carrier)',contact:'(555) 010-501',mon:'Always (24/7)',by:'SOC supervisor'},{rung:'Contingency',method:'Iridium satellite phone',contact:'+8816 555 0500',mon:'Always (24/7)',by:'Duty manager'},{rung:'Emergency',method:'Liaison seat at the government EOC',contact:'Private-sector desk, EOC',mon:'Always (24/7)',by:'Company liaison'}],
  locs:[{name:'Example Distribution Center',addr:'100 Example Way, Example City',contact:'(555) 010-300',notes:'Knox box at main gate. Ammonia refrigeration in building B.'}]}]}
 S.tab=activeFns()[0].id;render();window.scrollTo({top:0})}
const ACT={
 sample:()=>{if(planHasData(S)&&!SAMPLEARM){SAMPLEARM=true;render();clearTimeout(ACT.h);ACT.h=setTimeout(()=>{SAMPLEARM=false;render()},5000);return}SAMPLEARM=false;snapshot('Sample plan');loadSample();toast('Sample plan loaded',true)},
 undo:()=>undo(),
 reload:()=>{try{window.location.reload()}catch(e){}},
 toastClose:()=>{const t=$('toast');for(const c of ['show','act','err'])t.classList.remove(c)},
 backupGet:()=>{const b=readBackup(TIER);if(!b)return toastErr('The backup is no longer on this device');let plan=null;try{plan=JSON.parse(b.raw)}catch(e){}
  dl(`PACE-Snap-${slug(T().label)}-original-${localDate(new Date(b.when))}.json`,plan?JSON.stringify({app:'pace-snap',version:PLAN_V,saved:b.when,tier:TIER,plans:{[TIER]:plan}},null,1):b.raw,'application/json');toast('Original downloaded')},
 backupHide:()=>{const b=readBackup(TIER);if(b){b.dismissed=true;persist(backupKey(TIER),JSON.stringify(b))}BACKUP=null;render()},
 loadConfirm:()=>{const p=PENDINGLOAD;PENDINGLOAD=null;if(p)applyLoad(p)},
 loadCancel:()=>{PENDINGLOAD=null;render();toast('Nothing was loaded')},
 eraseAll:()=>{if(!ERASEARM){ERASEARM=true;render();clearTimeout(ACT.eh);ACT.eh=setTimeout(()=>{ERASEARM=false;render()},5000);return}ERASEARM=false;ERASED=true;
  try{for(let i=localStorage.length-1;i>=0;i--){const k=localStorage.key(i);if(k&&k.startsWith('pace-snap'))localStorage.removeItem(k)}}catch(e){}
  toast('All PACE Snap data on this device was erased');try{window.location.reload()}catch(e){}},
 allPdf:(d,el)=>exportAll(el),
 help:()=>onbOpen(),onbClose:d=>onbClose(d.fin==='1'),onbNext:()=>wzGo(ONB+1),onbBack:()=>wzGo(ONB-1),onbGo:d=>wzGo(+d.i),
 wzSample:()=>{if(planHasData(S)&&!WZSAMPLEARM){WZSAMPLEARM=true;wzRender();clearTimeout(ACT.wh);ACT.wh=setTimeout(()=>{WZSAMPLEARM=false;if(!$('onb').hidden)wzRender()},5000);return}WZSAMPLEARM=false;onbClose();snapshot('Sample plan');loadSample();toast('Sample plan loaded',true)},
 wzFn:d=>{S.fns[+d.idx].on=!S.fns[+d.idx].on;wzSync()},
 wzFnAdd:d=>{const n=(d.n||($('w-newfn').value||'')).trim();if(!n)return toast('Name the reason first');const id='f'+Date.now();S.fns.push({id,name:n,type:d.n?'any':$('w-newtype').value,on:true,custom:true});wzSync()},
 wzInv:d=>{if(S.inv[d.id]){delete S.inv[d.id];dropFromLadders(d.id)}else S.inv[d.id]=true;wzSync()},
 wzAddAsset:()=>{const n=($('w-cn').value||'').trim();if(!n)return toast('Name the item first');const c=$('w-cc').value,id='x'+Date.now();
  S.custom.push({id,g:$('w-cg').value,name:n,path:[$('w-cp').value],cond:c?[c]:[],r:[2,2,2,2],bw:3,m:($('w-cm').value||'').trim(),note:'Added by you.'});S.inv[id]=true;wzSync()},
 wzAuto:()=>{delete S.manual[curTab()];wzSync()},
 wzMonAll:()=>{wzUsed().forEach(u=>wzMon(u.A.id,{}));wzSync()},
 wzTrig:d=>{const u=wzUsed().find(x=>x.A.id===d.id);const cur=monEff(u.fns[0].id,d.id);const t=cur.t||[];wzMon(d.id,{m:'trig',t:t.includes(d.e)?t.filter(x=>x!==d.e):[...t,d.e],rd:cur.rd||'15 minutes'});wzSync()},
 wzAltAdd:()=>{const v=$('w-altpick').value;if(!v)return toast('Choose a method first');S.alts.push({id:v,contact:'',note:''});wzSync()},
 wzAltDel:d=>{S.alts.splice(+d.i,1);wzSync()},
 wzAtt:d=>{S.attest[d.k]=!S.attest[d.k];save();wzSync()},
 saveFile:()=>saveFile(),loadFile:()=>{$('loadfile').value='';$('loadfile').click()},
 csv:()=>{dl(csvName(CSVC),buildCSV(CSVC),'text/csv;charset=utf-8');toast(CSVC?'CSV exported with contact details and names':'CSV exported without names, contacts or notes')},
 csvc:(d,el)=>{CSVC=el.checked},
 tier:d=>{if(d.id===TIER||!own(TIERS,d.id))return;save();disarm();TIER=d.id;loadState();render();window.scrollTo({top:0});toast(T().label+' plan')},
 inv:d=>{if(S.inv[d.id]){delete S.inv[d.id];dropFromLadders(d.id)}else S.inv[d.id]=true;render()},
 clearKit:()=>{snapshot('Clear kit');S.inv=dict();S.manual=dict();render();toast('Kit cleared',true)},
 addAsset:d=>{const gi=d.gi,n=($('cn-'+gi).value||'').trim();if(!n)return toast('Name the item first');
  const groups=[...new Set(allAssets().map(a=>a.g))];let g=gi==='new'?($('cg-new').value||'').trim()||'Your additions':groups[+gi];if(!g)return;
  const cond=[...document.querySelectorAll('.cc-'+gi+':checked')].map(c=>c.value);const id='x'+Date.now();
  S.custom.push({id,g,name:n,path:[$('cp-'+gi).value],cond,r:[2,2,2,2],bw:3,m:($('cm-'+gi).value||'').trim(),note:'Added by you.'});S.inv[id]=true;render();toast('Added to '+g)},
 delAsset:d=>{snapshot('Remove item');S.custom=S.custom.filter(a=>a.id!==d.id);delete S.inv[d.id];S.alts=(S.alts||[]).filter(x=>x.id!==d.id);dropFromLadders(d.id);render();toast('Item removed',true)},
 fnToggle:d=>{S.fns[+d.idx].on=!S.fns[+d.idx].on;render()},
 fnDel:d=>{const f=S.fns[+d.idx];if(!f)return;snapshot('Remove function');S.fns.splice(+d.idx,1);for(const m of ['manual','contact','owner','mode','mon','tested','cad','trig'])delete S[m][f.id];render();toast('Function removed',true)},
 addFn:()=>{const n=$('newfn').value.trim();if(!n)return toast('Name the function first');const id='f'+Date.now();
  S.fns.push({id,name:n,type:$('newtype').value,on:true,custom:true,...(T().fnx?{pri:2,rto:'4 hours'}:{})});render();toast('Function added')},
 tab:d=>{S.tab=d.id;render()},
 rate:d=>{const a=asset(d.id);const r=[...effR(a)];r[+d.k]=+d.v;S.rate[d.id]=r;render()},
 resetAuto:()=>{delete S.manual[curTab()];render();toast('Back to the auto-built ladder')},
 attest:d=>{S.attest[d.k]=!S.attest[d.k];save();light()},
 pdf:(d,el)=>exportPDF(el,'shared'),
 pdfFull:(d,el)=>exportPDF(el,'full'),
 altAdd:()=>{const v=$('altpick').value;if(!v)return toast('Choose a method first');S.alts=S.alts||[];S.alts.push({id:v,contact:'',note:''});render()},
 altDel:d=>{S.alts.splice(+d.idx,1);render()},
 ppImport:()=>{$('ppfile').value='';$('ppfile').click()},
 ppPdf:(d,el)=>exportPPPDF(el),
 ppCsv:()=>{dl(`Partner-Directory-${slug(S.who||T().label)}-${ppToday()}.csv`,buildPPCSV(),'text/csv;charset=utf-8');toast('Directory CSV downloaded. Public safety use only.')},
 ppDel:d=>{const k=d.k||'';if(PPDEL!==k){PPDEL=k;render();clearTimeout(ACT.ph);ACT.ph=setTimeout(()=>{PPDEL='';render()},5000);return}PPDEL='';const i=ppList().findIndex(p=>ppKey(p.org)===k);if(i<0)return;snapshot('Remove partner');const p=ppList().splice(i,1)[0];render();toast(p.org+' removed',true)},
 monOk:d=>{monSet(d.f,d.id);render()},
 monTrig:d=>{const o=monSet(d.f,d.id);const df=monDefault(asset(d.id));const cur=o.t||[...df.t];o.t=cur.includes(d.e)?cur.filter(x=>x!==d.e):[...cur,d.e];o.m='trig';if(o.rd===undefined)o.rd=df.rd||'15 minutes';render()},
 copy:()=>{const ta=$('out');ta.value=planText();try{navigator.clipboard.writeText(ta.value).then(()=>toast('Plan copied'),()=>{ta.select();toast('Selected. Press Ctrl/Cmd+C')})}catch(e){ta.select();toast('Selected. Press Ctrl/Cmd+C')}},
 clearSample:()=>{snapshot('Clear sample');const keep=(S.partners||[]).filter(p=>!/^SAMPLE - /.test(p.org));S=fresh();S.partners=keep;SAMPLEARM=false;render();window.scrollTo({top:0});toast('Sample cleared. Your plan is empty.',true)},
 recoverExport:()=>{let raw=null;try{raw=localStorage.getItem('pace-snap-v5-'+TIER)}catch(e){}dl(`PACE-Snap-${slug(T().label)}-raw-data-${localDate()}.json`,raw||JSON.stringify(S),'application/json');toast('Raw data downloaded')},
 recoverReset:()=>{if(!RECOVERARM){RECOVERARM=true;showRecovery();clearTimeout(ACT.vh);ACT.vh=setTimeout(()=>{RECOVERARM=false;if(RECOVER===TIER)showRecovery()},5000);return}
  RECOVERARM=false;try{localStorage.removeItem('pace-snap-v5-'+TIER)}catch(e){}BAD=null;RECOVER=null;S=fresh();render();window.scrollTo({top:0});toast(T().label+' plan reset')},
 reset:()=>{if(!RESETARM){RESETARM=true;render();clearTimeout(ACT.rh);ACT.rh=setTimeout(()=>{RESETARM=false;render()},5000);return}RESETARM=false;snapshot('Start over');const keep=S.partners||[];S=fresh();S.partners=keep;render();window.scrollTo({top:0});focusPlan();toast(keep.length?'Plan cleared. Partner directory kept.':'Plan cleared',true)}};
const CHG={
 swap:t=>{const f=curTab();const ids=[...ladderIds(f)];ids[+t.dataset.i]=t.value;S.manual[f]=ids;render()},
 mon:t=>{const o=monSet(curTab(),t.dataset.id);const df=monDefault(asset(t.dataset.id));o.m=t.value;if(o.m==='trig'){o.t=o.t||[...(df.t.length?df.t:DEFT)];if(o.rd===undefined)o.rd='15 minutes'}render()},
 cad:t=>{const f=curTab(),id=t.dataset.id;if(!okId(f)||!okId(id)||!own(CAD,t.value))return;(S.cad[f]=S.cad[f]||dict())[id]=t.value;save();light()},
 fntype:t=>{const f=S.fns[+t.dataset.idx];f.type=t.value;delete S.manual[f.id];render()},
 theme:t=>{applyTheme(t.value);persist('pace-snap-theme',THEME)},
 fnpri:t=>{S.fns[+t.dataset.idx].pri=+t.value;render()}};
/* Undo is for the action just taken: any other click, edit or change ends it (review #2). */
const expireUndo=()=>{if(UNDO)hideToast()};
document.addEventListener('click',e=>{const a=e.target.closest('[data-act]');if(a&&ACT[a.dataset.act]){if(a.type!=='checkbox')e.preventDefault();if(a.dataset.act!=='undo'&&a.dataset.act!=='toastClose')expireUndo();ACT[a.dataset.act](a.dataset,a)}});
/* A typed edit that meets a newer copy from another tab is re-applied on top of it, field by field (review #5). */
const bindSet=(k,v)=>{let o=S;for(let i=0;i<k.length-1;i++){if(!o[k[i]]||typeof o[k[i]]!=='object')o[k[i]]=dict();o=o[k[i]]}o[k[k.length-1]]=v};
document.addEventListener('input',e=>{const t=e.target,b=t.dataset.bind;if(!b)return;const k=b.split('.');if(k.some(x=>BADKEY.has(x)||x===''))return;expireUndo();bindSet(k,t.value);
 /* Fields addressed by list position (fns.N, alts.N) are not re-applied: the other tab's list may differ. */
 if(save()==='conflict'&&!BLOCKED&&k[0]!=='fns'&&k[0]!=='alts'){bindSet(k,t.value);save();render();toast('This plan was changed in another tab. Your edit was applied to the latest version.')}lightSoon()});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.chg||t.dataset.rer)expireUndo();if(t.dataset.chg)CHG[t.dataset.chg](t);else if(t.dataset.rer)setTimeout(render,0)}); /* after the focus has moved on, so render() keeps it there */
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.classList&&e.target.classList.contains('fname')){e.preventDefault();e.target.blur();return}
 if($('onb').hidden)return;if(e.key==='Escape')onbClose();else if(e.key==='Tab'){const f=[...$('onbC').querySelectorAll('button,input,select,textarea,summary')].filter(x=>!x.disabled&&x.offsetParent!==null);if(!f.length)return;const i=f.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&(i===f.length-1)){e.preventDefault();f[0].focus()}}});
$('onb').addEventListener('click',e=>{if(e.target===$('onb'))onbClose()});
$('onbC').addEventListener('input',e=>{const t=e.target;if(t.dataset&&t.dataset.w)wzIn(t,t.dataset.w,'input')});
$('onbC').addEventListener('change',e=>{const t=e.target;if(t.dataset&&t.dataset.w)wzIn(t,t.dataset.w,'change')});
$('ppfile').addEventListener('change',e=>{const fs=[...(e.target.files||[])];if(!fs.length)return;if(fs.some(f=>f.size>2e6))return toastErr('One of those files is too large');
 Promise.all(fs.map(f=>f.text())).then(ppImport,()=>toastErr('Could not read that file'))});
$('loadfile').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];if(!f)return;if(f.size>5e6)return toastErr('That file is too large');const r=new FileReader();r.onload=()=>loadFromText(String(r.result));r.onerror=()=>toastErr('Could not read that file');r.readAsText(f)});
/* Another tab changed this tier's plan: show the new version here as well, without writing it back (A3). */
window.addEventListener('storage',e=>{if(e.key!==planKey(TIER)||RECOVER===TIER)return;
 try{S=e.newValue?cleanPlan(TIER,JSON.parse(e.newValue)):fresh();KNOWNREV=storedRev(TIER);LASTSAVED=bodyOf(S);BAD=null;render();toast('Updated from another tab')}catch(err){block()}});
/* Theme (D4): match the device (default), or force light or dark; remembered per device. */
let THEME='system';
/* Header colour per theme (the --panel colour), used for the browser and installed-app title bar. index.html has one
   theme-color meta per colour scheme; a chosen theme sets both, Match device restores each to its own scheme. */
const THEME_BAR={light:'#FFFFFF',dark:'#142027'};
function applyTheme(v){THEME=v==='light'||v==='dark'?v:'system';const r=document.documentElement;if(r&&r.dataset){if(THEME==='system')delete r.dataset.theme;else r.dataset.theme=THEME}
 for(const m of document.querySelectorAll?document.querySelectorAll('meta[name="theme-color"]'):[]){const own=/dark/.test(m.getAttribute('media')||'')?'dark':'light';m.setAttribute('content',THEME_BAR[THEME==='system'?own:THEME])}}
try{applyTheme(localStorage.getItem('pace-snap-theme'))}catch(e){}
loadState();render();
let seen=false;try{seen=!!localStorage.getItem('pace-snap-onb')}catch(e){}if(!seen)onbOpen();
