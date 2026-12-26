/* Verified person metadata. NBA person IDs are shared across NBA, G League and
   Summer League; club membership and statistics are not inferred here. */
(function(root){'use strict';
// Verified identities for records previously cross-linked by imported aliases.
const distinctPeople=[
 {key:'robert-lee-bonham-2002',linkAliases:true,ids:['cze-9','cze-official-138828','fiba-bcl-398976','fiba-stat-bcl-398976','dragons-bcl-123-player-3309','dragons-cze-5-player-15337-team-41'],birthDate:'2002-04-14',source:'https://www.nbl.basketball/hrac/138828'},
 {key:'marcus-foster-2002',ids:['bbl-2004437','bbl-2001733','enbl-97','fiba-bcl-400006','fiba-stat-bcl-400006','dragons-bbl-329-player-1116'],birthDate:'2002-01-06',height:196,source:'https://www.telekom-baskets-bonn.de/presse/newsarchiv/mehr-als-ein-ersatz-marcus-foster-bleibt-in-bonn'},
 {key:'marcus-foster-1995',ids:['eurocup-010386','jbl-31','dragons-ec-97-player-1116','dragons-gre-335-player-4504'],birthDate:'1995-06-03',height:191,source:'https://www.paokbc.gr/en/news/team/3564-marcus-foster-joins-paok-on-a-two-year-deal'},
 {key:'stefan-todorovic-2002',ids:['aba-5708','slo-kzs-108676','gl-445','dragons-aba-1-player-5381','dragons-otp-331-player-1470'],name:'Stefan Todorovi\u0107',birthDate:'2002-12-04',source:'https://www.aba-liga.com/player/5708/26/1/stefan-todorovic/'},
 {key:'stefan-filipovic-1998',ids:['hun-A69342','hun-official-A69342','dragons-hun-9-player-174'],birthDate:'1998-02-05',source:'https://www.fiba.basketball/en/players/236098-stefan-filipovic'}
,...(root.EUROSCOUT_FIBA_ROSTER_UPDATES?.reviewedIdentities||[])];
const distinctIds=new Map(distinctPeople.flatMap(p=>p.ids.map(id=>[id,p])));
// Nitra Blue Wings: reviewed Basketliga person IDs use SURNAME, Given name.
// Keep those IDs as aliases of the complete FIBA profiles, including historical
// stats and saved notes. This is an exact provider crosswalk, never a name rule.
const rosterAliases=[
 {"name":"Tristan Ikpe","fibaId":"350152","ids":["fiba-fec-350152","dragons-fec-127-player-3744","slovakia-official-svk:1035827","dragons-svk-883-player-3007"]},
 {"name":"Tamario Adley","fibaId":"424007","ids":["fiba-fec-424007","dragons-fec-127-player-3741","slovakia-official-svk:1035829","dragons-svk-883-player-3008"]},
 {"name":"Peter Kovacik","fibaId":"300932","ids":["fiba-fec-300932","dragons-fec-127-player-3739","slovakia-official-svk:1035826","dragons-svk-883-player-3009"]},
 {"name":"Morgan Safford","fibaId":"426038","ids":["fiba-fec-426038","dragons-fec-127-player-3738","slovakia-official-svk:1036960","dragons-svk-883-player-3010"]},
 {"name":"Tariq Ingraham","fibaId":"424000","ids":["fiba-fec-424000","dragons-fec-127-player-3735","slovakia-official-svk:1035828","dragons-svk-883-player-3011"]},
 {"name":"Alex Halenar","fibaId":"423225","ids":["fiba-fec-423225","dragons-fec-127-player-3743","slovakia-official-svk:1035825","dragons-svk-883-player-3012"]},
 {"name":"Dale Bonner","fibaId":"374260","ids":["fiba-fec-374260","dragons-fec-127-player-3742","slovakia-official-svk:1036759","dragons-svk-883-player-3013"]},
 {"name":"Michael Fusek","fibaId":"186128","ids":["fiba-fec-186128","dragons-fec-127-player-3737","slovakia-official-svk:1035824","dragons-svk-883-player-3015"]},
 {"name":"Lubomir Urban","fibaId":"301765","ids":["fiba-fec-301765","dragons-fec-127-player-3736","slovakia-official-svk:1035821","dragons-svk-883-player-3016"]},
 {"name":"Grant Asman","fibaId":"424005","ids":["fiba-fec-424005","dragons-fec-127-player-4121","slovakia-official-svk:1035830","dragons-svk-883-player-3017"]},
 {"name":"Lukas Bolek","fibaId":"224830","ids":["fiba-fec-224830","dragons-fec-127-player-3734","slovakia-official-svk:1035822","dragons-svk-883-player-3018"]},
 {"name":"Adam Galko","fibaId":"290312","ids":["fiba-fec-290312","dragons-fec-127-player-3740","slovakia-official-svk:1035820","dragons-svk-883-player-3014"]},
 {"name":"Maros Simko","fibaId":"299060","ids":["fiba-fec-299060","dragons-fec-127-player-4122","slovakia-official-svk:1035823","dragons-svk-883-player-3160"]},
 {"name":"Javaunte Hawkins","fibaId":"378160","ids":["fiba-fec-378160","dragons-fec-127-player-4669","slovakia-official-svk:1039472","dragons-svk-883-player-4711"]},
 {"name":"Judah Brown","fibaId":"397709","ids":["fiba-fec-397709","dragons-fec-127-player-789","slovakia-official-svk:1039831","dragons-svk-883-player-5432"]}
];
const rosterAliasIds=new Map(rosterAliases.flatMap(person=>person.ids.map(id=>[id,person])));
const fibaId=value=>String(typeof value==='string'?value.match(/^(?:fiba-(?:stat-)?(?:bcl|fec)|bclq(?:-stat)?)-(\d+)$/)?.[1]||'':value?.fibaId||value?.fibaPlayerId||value?._officialFIBA?.personId||fibaId(value?.id||''));
const distinctFiba=new Map(distinctPeople.flatMap(p=>p.ids.map(fibaId).filter(Boolean).map(id=>[id,p])));
function personKey(value){const fid=fibaId(value);const alias=rosterAliasIds.get(typeof value==='string'?value:value?.id);return distinctIds.get(typeof value==='string'?value:value?.id)?.key||distinctFiba.get(fid)?.key||value?._identityPersonKey||(alias?'fiba-person-'+alias.fibaId:fid?'fiba-person-'+fid:'');}
function separated(a,b){const A=personKey(a),B=personKey(b);return !!(A&&B&&A!==B);}
// Reviewed provider IDs join the domestic/full-name and BCL/nickname records.
// Never infer an alias from a matching surname. Keep every record ID for notes.
function link(uni,raw){
 for(const person of rosterAliases)for(const id of person.ids.slice(1))uni(person.ids[0],id);
 for(const person of distinctPeople.filter(p=>p.linkAliases))for(const id of person.ids.slice(1))uni(person.ids[0],id);
 const rows=(raw?.leagues||[]).flatMap(l=>l.players||[]),byFiba=new Map(),byBio=new Map();
 const name=s=>String(s||'').replace(/[\u0110\u0111]/g,'d').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim().replace(/\s+(jr|sr|ii|iii|iv)$/,'');
 const birth=p=>/^\d{4}-\d{2}-\d{2}$/.test(p.birthDate||p.dob||'')?p.birthDate||p.dob:'';
 for(const p of rows){const fid=fibaId(p);if(fid){if(!byFiba.has(fid))byFiba.set(fid,[]);byFiba.get(fid).push(p);}const date=birth(p);if(date){const key=name(p.name)+'|'+date;if(!byBio.has(key))byBio.set(key,[]);byBio.get(key).push(p);}}
 for(const group of byFiba.values()){
  if(new Set(group.map(p=>p.born).filter(Boolean)).size>1||new Set(group.map(birth).filter(Boolean)).size>1)continue;
  for(const p of group.slice(1))uni(group[0].id,p.id);
  for(const official of group){const date=birth(official);if(!date)continue;for(const other of byBio.get(name(official.name)+'|'+date)||[]){if(other.height&&official.height&&Math.abs(other.height-official.height)>7)continue;uni(official.id,other.id);}}
 }
}
function correctDistinct(raw){for(const L of raw?.leagues||[])for(const p of L.players||[]){const known=distinctIds.get(p.id);if(!known)continue;p.born=Number(known.birthDate.slice(0,4));p.birthDate=known.birthDate;p.dob=known.birthDate;p._identityPersonKey=known.key;p._identityBioSource=known.source;p._strictIdentity=true;
 if(known.name)p.name=known.name;
 const official=known.key==='marcus-foster-2002'?root.EUROSCOUT_BBL_ROSTERS?.roster?.find(r=>r.id==='2004437'):null;if(official?.img)p.img=official.img;
 // Repair only the imported size inherited from the other Foster, retaining
 // separately entered height measurements and every source statistic/note.
 if(known.key==='marcus-foster-2002'&&Number(p.height)===191)p.height=known.height;
 if(p._orig){p._orig.born=p.born;p._orig.birthDate=p.birthDate;if(known.name)p._orig.name=known.name;if(known.key==='marcus-foster-2002'&&Number(p._orig.height)===191)p._orig.height=known.height;}
 if(p.linkedEuroScoutId&&separated(p,p.linkedEuroScoutId))delete p.linkedEuroScoutId;
}return raw;}
const people=[
 {nbaId:'1642045',name:'Devon Higgs',birthDate:'2000-02-10',source:'https://gleague.nba.com/player/1642045/devon-higgs'},
 {nbaId:'1630777',name:'Jeremiah Tilmon',birthDate:'1998-11-25',source:'https://gleague.nba.com/player/1630777/jeremiah-tilmon'},
 {nbaId:'1642465',name:'Tylor Perry',birthDate:'2001-01-17',source:'https://gleague.nba.com/player/1642465/tylor-perry'},
 {nbaId:'1629599',name:'Amir Coffey',birthDate:'1997-06-17',source:'https://www.nba.com/player/1629599/amir-coffey'},
 {nbaId:'1631210',name:'Jacob Toppin',birthDate:'2000-05-08',source:'https://www.nba.com/player/1631210/bio'}
];
const byId=new Map(people.map(p=>[p.nbaId,p])),fold=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
function apply(raw){correctDistinct(raw);for(const L of raw?.leagues||[])for(const p of L.players||[]){const alias=rosterAliasIds.get(p.id);if(alias&&/^(?:slovakia-official-|dragons-svk-)/.test(p.id)){p.name=alias.name;if(p._orig)p._orig.name=alias.name;}}for(const L of raw?.leagues||[])for(const p of L.players||[]){const id=String(p._nbaId||(['nba','gleague'].includes(p.league)?p.code:'')||''),known=byId.get(id);if(!known||fold(p.name)!==fold(known.name))continue;const year=Number(known.birthDate.slice(0,4)),old=String(p.born||'').match(/^(?:19|20)\d{2}$/);if(old&&Number(old[0])!==year||p.birthDate&&p.birthDate!==known.birthDate)continue;if(!old)p.born=year;if(!p.birthDate)p.birthDate=known.birthDate;p._identityBioSource=known.source;p._identityBioChecked='2026-10-08';}return raw;}
// Read-only identity evidence for matching. Do not backfill imported rows here:
// identity changes must pass through the reversible merge batch and its notes backup.
const verified=[
 {realgmId:'22778',name:'Isiah Umipig',birthDate:'1992-03-25'},
 {realgmId:'138860',name:'Kameron Hobbs',birthDate:'2002-06-30'},
 {realgmId:'149031',name:'Daylen Williams',birthDate:'2001-04-09'},
 {realgmId:'132237',name:'Jack Hemphill',birthDate:'1999-05-15'},
 {realgmId:'235010',name:'Sam Maillet',birthDate:'2001-08-16'},
 {realgmId:'142041',name:'Grant Singleton',birthDate:'2000-08-01'},
 {realgmId:'153125',name:'Mayuom Buom',birthDate:'2001-10-07'},
 {realgmId:'120144',name:'Amin Adamu',birthDate:'1997-10-03',ids:['eurocup-014096'],sources:['https://www.fiba.basketball/en/players/236706-amin-adamu','https://basketball.realgm.com/player/Amin-Adamu/Summary/120144']},
 {realgmId:'188444',name:'Vatangoe Donzo',birthDate:'2000-01-28',ids:['bul-0170'],sources:['https://basketball.realgm.com/player/Vatangoe-Donzo/Summary/188444']},
 {realgmId:'85951',name:'Curtis Jones',birthDate:'1997-01-28'},
 {realgmId:'128754',name:'Jordan Harris',birthDate:'1999-07-22'},
 {realgmId:'208130',name:'Bojan Stojanovski',birthDate:'2004-10-13'},
 {nbaId:'1642938',name:'Curtis Jones',birthDate:'2001-10-04',source:'https://www.nba.com/stats/player/1642938/traditional'}
].map(p=>({...p,checked:'2026-10-11',source:p.source||'https://basketball.realgm.com/player/'+p.name.replace(/ /g,'-')+'/Summary/'+p.realgmId}));
const rgId=p=>String(p.realgmId||p.realGMId||[p.profile_url,p._rgm].filter(Boolean).join('\n').match(/\/(?:Summary|GameLogs|NBA)\/(\d+)/i)?.[1]||'');
const verifiedRgm=new Map(verified.filter(p=>p.realgmId).map(p=>[p.realgmId,p])),verifiedNba=new Map([...people,...verified].filter(p=>p.nbaId).map(p=>[p.nbaId,p])),verifiedRows=new Map(verified.flatMap(p=>(p.ids||[]).map(id=>[id,p])));
const months={Jan:'01',Feb:'02',Mar:'03',Apr:'04',May:'05',Jun:'06',Jul:'07',Aug:'08',Sep:'09',Oct:'10',Nov:'11',Dec:'12'};
function isoBirth(value){if(/^\d{4}-\d{2}-\d{2}$/.test(value||''))return value;const m=String(value||'').match(/^([A-Z][a-z]{2}) (\d{1,2}), ((?:19|20)\d{2})$/);return m&&months[m[1]]?m[3]+'-'+months[m[1]]+'-'+m[2].padStart(2,'0'):'';}
let representation=null,representationRows=new Map();
function resolve(p){
 if(!p)return null;
 const records=root.EUROSCOUT_REALGM_REPRESENTATION?.records;
 if(records!==representation){representation=records;representationRows=new Map();for(const r of records||[]){if(r.identityConflict)continue;const dates=[...new Set((r.representatives||[]).map(x=>isoBirth(x.birth)).filter(Boolean))],urls=[...new Set(r.playerURLs||[])];if(dates.length!==1||urls.length!==1||Number(dates[0].slice(0,4))!==Number(r.born))continue;const id=rgId({profile_url:urls[0]});if(!id)continue;const evidence={name:r.name,names:r.names,birthDate:dates[0],realgmId:id,source:urls[0],checked:(r.representatives||[])[0]?.checked};for(const key of r.ids||[]){if(representationRows.has(key))representationRows.set(key,null);else representationRows.set(key,evidence);}}}
 const nbaId=String(p._nbaId||(['nba','gleague'].includes(p.league)?p.code:'')||'');
 const known=verifiedRows.get(p.id)||verifiedRgm.get(rgId(p))||verifiedNba.get(nbaId)||representationRows.get(p.id);
 if(!known||![known.name,...(known.names||[])].some(n=>fold(n)===fold(p.name)))return null;
 const year=Number(known.birthDate.slice(0,4)),date=p.birthDate||p.birthdate||p.birth_date||p.dob;
 if(p.born&&Number(p.born)!==year||date&&isoBirth(date)!==known.birthDate)return null;
 const existing=rgId(p);if(existing&&known.realgmId&&existing!==known.realgmId)return null;
 return known;
}
// Exact fingerprints of the seven Filipovic import lines observed on aba-5708.
// The private source text must stay outside this public identity file.
const filipovicImport={
 nOff:new Set(['2ed65d97e64c3328','5b7b1b2ace25dd8a','45d4d9ec6e83376d','f399ecd94232cc0a','85f3844c0ef2f5a3']),
 nDef:new Set(['362fcd956a31e17c','60cee9d85bd8f6c3'])
};
function noteFingerprint(text){
 let hash=0xcbf29ce484222325n;
 for(const char of text)hash=BigInt.asUintN(64,(hash^BigInt(char.codePointAt(0)))*0x100000001b3n);
 return hash.toString(16);
}
function displayName(player, name){
 if(personKey(player)==='stefan-todorovic-2002'&&fold(name)==='todorovic stefan')return 'Stefan Todorovi\u0107';
 return name;
}
function reviewReport(player, report){
 const parse=root.ESRecordMerge?.notes;
 if(personKey(player)!=='stefan-todorovic-2002'||!parse)return report;
 let reviewed=report;
 for(const [field,imported] of Object.entries(filipovicImport)){
  const original=parse(report[field]);
  const kept=original.filter(line=>!imported.has(noteFingerprint(line)));
  if(kept.length===original.length)continue;
  if(reviewed===report)reviewed={...report};
  if(kept.length)reviewed[field]=kept.map(line=>'\u2022 '+line).join('\n');
  else delete reviewed[field];
 }
 return reviewed;
}
root.EuroScoutIdentityBio={apply,people,resolve,verified,personKey,separated,correctDistinct,displayName,reviewReport,link,rosterAliases};
})(window);
