const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=require('node:path').resolve(__dirname,'..'),c={window:{}};
vm.runInNewContext(fs.readFileSync(root+'/euroscout-identity-bio.js','utf8'),c);
const api=c.window.EuroScoutIdentityBio,aliases=api.denmarkAliases;
assert.equal(aliases.length,104);
const registered=new Set();
for(const person of aliases){
 assert.match(person.officialId,/^\d+$/);
 assert(person.ids.includes('denmark-official-'+person.officialId));
 assert.match(person.source,/^https:\/\/www\.basketligaen\.dk\//);
 for(const id of person.ids){assert(!registered.has(id),'A source ID cannot identify two reviewed people: '+id);registered.add(id);}
 assert.equal(api.preferredId([...person.ids,person.preferredId]),person.preferredId,'Keep the existing complete profile as the default identity');
}
assert.equal(api.preferredId(['unrelated-profile']), '');
assert.equal(api.preferredId([...aliases[0].ids,...aliases[1].ids]),'','Conflicting reviewed groups must not choose a survivor');
const context={window:{}};vm.createContext(context);
for(const file of ['expansion-data.js','expansion-denmark.js'])vm.runInContext(fs.readFileSync(root+'/'+file,'utf8'),context);
const imported=context.window.EUROSCOUT_EXPANSION_DATA.leagues.find(l=>l.meta.id==='denmark').players;
const rows=imported.map(p=>structuredClone(p));
for(const person of aliases)rows.push({id:person.ids[0],name:person.name,league:'denmark',_leagueRosterIdentity:true,g:null,gameLog:[]});
rows.push(
 {id:'future-den-stat',league:'dragons-den-999',rosterPlayerId:'2777481',name:'Otto Jernberg-Sørensen',g:2,gameLog:[['2027-01-03',12]]},
 {id:'future-den-stint',league:'dragons-den-999',rosterPlayerId:'2777481',clubStint:true,g:1,gameLog:[['2027-01-05',8]]},
 {id:'other-provider',league:'dragons-svk-999',rosterPlayerId:'2777481',name:'Other Person'},
 {id:'unreviewed-danish-name',league:'denmark',name:'Otto Jernberg-Sorensen'},
 {id:'denmark-official-2806030',league:'denmark',name:'Marius Larsen'},
 {id:'denmark-official-2318492',league:'denmark',name:'Magnus Langager Larsen'},
 {id:'denmark-official-2781492',league:'denmark',name:'Aleksa Veljic'},
 {id:'denmark-official-2096359',league:'denmark',name:'Mads Daugaard'}
);
const raw={leagues:[{players:rows}]},before=JSON.stringify(raw),parent=new Map(rows.map(p=>[p.id,p.id]));
const find=id=>{if(!parent.has(id))parent.set(id,id);while(parent.get(id)!==id)id=parent.get(id);return id;};
api.link((a,b)=>{if(rows.some(p=>p.id===a)&&rows.some(p=>p.id===b))parent.set(find(a),find(b));},raw);
for(const person of aliases)assert.equal(new Set(person.ids.map(find)).size,1,'Every reviewed alias must join '+person.name);
assert.equal(find('future-den-stat'),find('denmark-rg220971'),'A new daily statistics ID uses the stable Danish person ID');
assert.equal(find('future-den-stint'),find('future-den-stat'),'Keep a new club stint attached to the same person');
assert.notEqual(find('other-provider'),find('future-den-stat'),'Numeric IDs belong to a specific provider');
assert.notEqual(find('unreviewed-danish-name'),find('future-den-stat'),'Similar spelling alone does not create an alias');
for(const id of ['denmark-rg152249-rgteam-2757','denmark-rg152248']){
 assert.notEqual(find('denmark-official-2806030'),find(id),'Marius and Magnus are different people');
 assert.notEqual(find('denmark-official-2318492'),find(id),'Unresolved Larsen biographies stay separate');
}
assert.notEqual(find('denmark-official-2781492'),find('denmark-rg146233-rgteam-913'),'Aleksa and Balša Veljić are different players');
assert.notEqual(find('denmark-official-2096359'),find('denmark-rg41307-rgteam-922'),'Conflicting Daugaard biographies require further review');
assert.equal(JSON.stringify(raw),before,'Linking must not delete or rewrite any source biography, statistic, photograph or game log');
const notes={
 'denmark-rg220971':{report:JSON.stringify({nOff:'Existing scouting observation'}),jerseyNumbers:{'2026/27|test-club':'7'},rating:4},
 'denmark-official-2777481':{report:JSON.stringify({nDef:'New game observation'}),watch:true}
};
const notesBefore=JSON.stringify(notes),ids=rows.filter(p=>find(p.id)===find('future-den-stat')).map(p=>p.id);
assert(ids.includes('denmark-rg220971')&&ids.includes('denmark-official-2777481'));
const merge=require(root+'/euroscout-record-merge.js');
const combined=merge.mergeReports(ids.filter(id=>notes[id]).map(id=>JSON.parse(notes[id].report)));
assert(JSON.stringify(combined).includes('Existing scouting observation')&&JSON.stringify(combined).includes('New game observation'));
assert.equal(JSON.stringify(notes),notesBefore,'Reading a linked profile does not overwrite private records');
console.log('PASS 104 reviewed Danish identities, stable daily-import links, isolated namesakes, all source stats and private records preserved.');
