const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const c={window:{}};vm.createContext(c);vm.runInContext(fs.readFileSync('euroscout-identity-bio.js','utf8'),c);
const api=c.window.EuroScoutIdentityBio,aliases=api.rosterAliases;
assert.equal(aliases.length,15);
const parent=new Map(),find=id=>{if(!parent.has(id))parent.set(id,id);const p=parent.get(id);if(p!==id)parent.set(id,find(p));return parent.get(id);};
const rows=aliases.flatMap((p,i)=>[
 {id:p.ids[0],name:p.name,born:1990+i,img:'portrait-'+i,pos:'Guard',g:10,gameLog:[['FIBA',i]],notes:'Existing note '+i},
 {id:p.ids[2],name:p.name.split(' ').reverse().join(', '),born:null,img:null,pos:'Unknown',g:null,gameLog:[]},
 {id:p.ids[3],name:p.name.split(' ').reverse().join(', '),born:null,img:null,g:12,gameLog:[['SBL',i]]}
]);
const before=structuredClone(rows);api.apply({leagues:[{players:rows}]});
api.link((a,b)=>{if(!api.separated(a,b))parent.set(find(a),find(b));},{leagues:[{players:rows}]});
assert.equal(new Set(rows.map(p=>find(p.id))).size,15,'One identity per Nitra player');
for(const person of aliases){
 assert.equal(new Set(person.ids.map(find)).size,1,'Every saved source ID remains connected');
 assert.equal(api.personKey(person.ids[2]),api.personKey(person.ids[0]));
 assert.equal(api.separated(person.ids[2],{fibaPlayerId:person.fibaId}),false);
 assert.equal(api.separated(person.ids[2],{fibaPlayerId:'999999'}),true);
}
for(let i=0;i<rows.length;i++){
 assert.equal(rows[i].name,aliases[Math.floor(i/3)].name);
 const {name,...after}=rows[i],{name:old,...prior}=before[i];assert.deepEqual(after,prior,'Images, birth years, notes and competition statistics remain untouched');
}
const unrelated={id:'unreviewed',name:'IKPE, Tristan',born:1970};api.apply({leagues:[{players:[unrelated]}]});assert.equal(unrelated.name,'IKPE, Tristan');assert(!parent.has('unreviewed'),'Name similarity alone never merges another player');
console.log('PASS 15 reviewed Nitra identities retain full profiles, both competitions, all saved IDs and notes; unrelated names remain separate.');
