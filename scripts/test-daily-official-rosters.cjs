const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const code=fs.readFileSync('euroscout-league-rosters.js','utf8');
const context={window:{},normName:s=>String(s||'').toLowerCase().replace(/\W/g,''),canonKey:k=>k,gid:p=>p.id};vm.createContext(context);vm.runInContext(code,context);
const api=context.window.EuroScoutLeagueRosters;
const original={id:'bbl-123',name:'Known Player',born:2001,birthDate:'2001-02-03',league:'bbl',team:'OLD',gameLog:[['2025-01-01',10]],notes:['Keep note'],ppg:10};
const raw={notes:{'bbl-123':{report:'Private scouting report'}},leagues:[{meta:{id:'bbl',country:'Germany'},teams:[{code:'NEW',name:'New Club'}],players:[original,
 {id:'same-a',name:'Common Name',born:2000,league:'bbl'},{id:'same-b',name:'Common Name',born:2000,league:'bbl'}]}]};
const pack={id:'bbl',provider:'bbl',season:'2026/27',name:'BBL',country:'Germany',checked:'2027-01-01T10:00:00Z',complete:true,membershipEvidence:'official_roster',
 teams:[{id:'one',code:'99',key:'bbl|99',name:'New Club'}],roster:[
 {id:'123',name:'Known Player',born:2001,birthDate:'2001-02-03',teamId:'one',active:true,number:'0',catalogueIds:['bbl-123']},
 {id:'new',name:'No Appearances Yet',born:2007,teamId:'one',active:true,number:'00'},
 {id:'ambiguous',name:'Common Name',born:2000,teamId:'one',active:true,number:'8'}],stats:[]};
const appearance={...pack,checked:'2027-01-02T10:00:00Z',complete:false,membershipEvidence:'verified_appearances',roster:[{id:'123',name:'Known Player',teamId:'one',active:true,number:'9'}],stats:[{id:'line',rosterPlayerId:'123',ppg:12}]};
api.apply(raw,[pack,appearance]);
assert.equal(api.key(original),'bbl|NEW');assert.equal(api.current(original,'bbl|NEW').number,'0');
assert.equal(raw.leagues[0].players.find(p=>p.name==='No Appearances Yet').jersey,'00');
assert.equal(raw.leagues[0].players.find(p=>p.name==='No Appearances Yet').g,null,'registration must not fabricate a played game');
const solo={id:'saved-solo-profile',name:'No Appearances Yet',born:2007};
assert.equal(api.current(solo,'bbl|NEW').number,'00','a retained solo profile must receive the unique official club jersey');
assert.equal(api.key(solo),null,'jersey fallback must never create a club assignment or merge');
assert.equal(api.current({...solo,born:1999},'bbl|NEW'),null,'a namesake from a different generation must not inherit a jersey');
assert.equal(api.statLeagues()[0].players[0].ppg,12,'full official registrations must keep connected game stats');
const unions=[];api.link((a,b)=>unions.push([a,b]));
assert(unions.some(pair=>pair.includes('bbl-123')),'reviewed provider ID must stay connected');
assert(!unions.some(pair=>pair.includes('same-a')||pair.includes('same-b')),'same-name players must not be joined without a unique identity');
assert.equal(original.notes[0],'Keep note');assert.equal(original.ppg,10);assert.equal(raw.notes['bbl-123'].report,'Private scouting report');
const html=fs.readFileSync('index.html','utf8'),effective=html.slice(html.indexOf('function effective26('),html.indexOf('function set26('));
let manual='manual|club';Object.assign(context,{next26Get:()=>({}),manual26Key:()=>manual,window:context.window});vm.runInContext(effective,context);
assert.equal(context.effective26(original),'manual|club');manual='__free_agent';assert.equal(context.effective26(original),'__free_agent','manual free agency must keep priority');manual=null;assert.equal(context.effective26(original),'bbl|NEW');
const live=fs.readFileSync('euroscout-live-notes.js','utf8');let saved='';Object.assign(context,{recOf:()=>({jerseyNumbers:{'2026/27|bbl|NEW':saved}}),reportRecords:()=>[{jerseyNumbers:{'2026/27|bbl|NEW':saved}}]});
for(const name of ['numberKey','jerseyRecords','jerseyNumbers','storedShirt','officialRosterRow','shirt']){const line=live.split('\n').find(l=>l.startsWith('function '+name+'('));vm.runInContext(line,context);}
const selected={...original,_liveClub:'bbl|NEW'};assert.equal(context.shirt(selected),'0');saved='42';assert.equal(context.shirt(selected),'42');saved='00';assert.equal(context.shirt(selected),'00');
const changed=structuredClone(pack);changed.checked='2027-01-03T10:00:00Z';changed.roster[0].number='7';api.apply(raw,[changed]);saved='';assert.equal(context.shirt(selected),'7','daily refresh must invalidate jersey lookup');
const earlier=structuredClone(changed),later=structuredClone(changed);earlier.checked='2027-01-04T21:00:00+01:00';later.checked='2027-01-04T20:30:00Z';earlier.roster[0].number='5';later.roster[0].number='6';
api.apply(raw,[earlier,later]);assert.equal(api.current(original,'bbl|NEW').number,'6','roster freshness must compare instants across time zones');
console.log('Official roster identity, no-game registrations, manual overrides, stats preservation and matchup jersey refresh passed.');
