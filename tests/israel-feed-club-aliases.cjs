const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const data=JSON.parse(fs.readFileSync('data/israel-rosters-2026.json','utf8'));
const c={window:{EUROSCOUT_ISRAEL_2026:data},canonKey:k=>k,structuredClone,console};vm.createContext(c);
vm.runInContext(fs.readFileSync('euroscout-israel-rosters.js','utf8'),c);const raw={leagues:[],notes:{keep:'Saved observation'}};
c.window.EUROSCOUT_FIBA_CLUB_2026={teams:[{id:'herz-fiba',key:'bcl26|HERZ',name:'Bnei Penlink Herzliya',code:'HERZ',aliases:['Bnei Herzliya']}],roster:[]};
vm.runInContext(fs.readFileSync('euroscout-dragons.js','utf8'),c);
const teams=data.teams.map(t=>({code:t.code==='HRZ'?'dragons-team-59':t.code==='EMK'?'dragons-team-54':'source-'+t.code,name:t.aliases[0]}));
const feed={fixtures:[],leagues:[{meta:{id:'dragons-isr-7',season:'Winner League 2026/27',privateOwnerFeed:true},teams,players:[]},{meta:{id:'dragons-isr-old',season:'2025/26',privateOwnerFeed:true},teams:[{code:'old',name:'Bnei Herzliya'}],players:[]}]};
const before=JSON.stringify(raw);
// Reproduce a fast statistics feed arriving before lazy official roster scripts.
delete c.window.EUROSCOUT_ISRAEL_2026;
let out=c.window.EuroScoutDragons.connectData(raw,feed);
assert.equal(c.window.EuroScoutDragons.clubKey('dragons-isr-7|dragons-team-54'),null);
c.window.EUROSCOUT_ISRAEL_2026=data;
assert.equal(c.window.EuroScoutDragons.refreshRosterClubAliases(),14,'Late roster load resolves aliases without reloading statistics');
assert.equal(c.window.EuroScoutDragons.refreshRosterClubAliases(),0,'Roster alias refresh is idempotent');

for(let i=0;i<teams.length;i++)assert.equal(c.window.EuroScoutDragons.clubKey('dragons-isr-7|'+teams[i].code),data.teams[i].key);
assert.equal(c.window.EuroScoutDragons.clubKey('dragons-isr-old|old'),null);
assert.equal(c.window.EuroScoutDragons.clubPairs().length,14,'Each exact current official Israeli club alias joins the club registry');
assert.equal(JSON.stringify(raw),before,'Existing profile stats and notes unchanged');assert.equal(out.notes.keep,'Saved observation');
const html=fs.readFileSync('index.html','utf8');Object.assign(c,{next26Get:()=>({}),manual26Key:()=>null,gid:p=>p.id,player:()=>null});c.window.EuroScoutIsrael.key=()=> 'il|EMK';c.window.EuroScoutDragons.key=()=> 'il|HTA';
vm.runInContext(html.slice(html.indexOf('function effective26('),html.indexOf('function set26(')),c);
assert.equal(c.effective26({id:'person'}),'il|EMK','Official registration remains ahead of the contradictory feed');
c.manual26Key=()=> '__free_agent';assert.equal(c.effective26({id:'person'}),'__free_agent','User assignment still wins');
console.log('PASS all 14 Israeli feed aliases, Herzliya/Haemek, old-season isolation, notes/stats preservation and official/manual assignment precedence');
