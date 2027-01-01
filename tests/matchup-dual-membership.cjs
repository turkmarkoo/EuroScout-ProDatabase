const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const live=fs.readFileSync('euroscout-live-notes.js','utf8'),html=fs.readFileSync('index.html','utf8');
const keys=html.slice(html.indexOf('function effective26keys('),html.indexOf('// set/clear the secondary club.'));
const helpers=live.slice(live.indexOf('function rosterNameTokens('),live.indexOf('function liveRoster('));
const p={id:'dual-person',name:'Dual Membership Player',born:2001,gameLog:[['2026-12-28',12]],notes:['Keep this note'],rating:4};
const before=JSON.stringify(p);let manual=null;
const c={window:{EuroScoutUSARosters:{keys:()=>['nba|A','gleague|B']}},Map,Set,
 gid:p=>p.id,canonKey:k=>k,fold:s=>String(s||'').toLowerCase(),isStatus:k=>String(k).startsWith('__'),
 next26Get:()=>({}),next26bGet:()=>({}),autoAppliedGet:()=>({}),effective26:()=>manual||'nba|A',effective26b:()=>null,
 manual26Key:()=>manual,assignPool:()=>[p],allPlayersEvery:()=>[p],allClubs:()=>[],officialDirectories:()=>[],officialRosterRow:()=>null};
vm.createContext(c);vm.runInContext(keys+'\n'+helpers,c);
let index=c.buildClubIndex();assert.equal(index.get('nba|A')[0],p);assert.equal(index.get('gleague|B')[0],p);
manual='euroleague|C';index=c.buildClubIndex();assert.equal(index.size,1);assert.equal(index.get(manual)[0],p);
for(const status of ['__free_agent','__retired']){manual=status;assert.equal(c.buildClubIndex().size,0,'Manual status excludes every club roster');}
assert.equal(JSON.stringify(p),before,'Building rosters never changes source profiles, stats, notes or ratings');
console.log('PASS database dual memberships, manual club/status precedence and unchanged profile data.');
