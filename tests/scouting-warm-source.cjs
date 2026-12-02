const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const code=fs.readFileSync(require('node:path').resolve(__dirname,'../euroscout-scouting.js'),'utf8');
test('an already-open native profile serves the same read-only facts and refreshes source data',async()=>{
 const handlers={},posts=[],counts={private:0,stats:0,fixtures:0},p={id:'native',name:'Native Player'};
 const c={URL,URLSearchParams,Intl,Date,Map,Set,Promise,crypto:globalThis.crypto,setTimeout,location:{search:'?embed=1&from=dragonshub',href:'https://euroscout.mtscouting.com/',origin:'https://euroscout.mtscouting.com',pathname:'/'},document:{documentElement:{classList:{add(){}}}},addEventListener:(k,fn)=>handlers[k]=fn,ESAccess:{ready:Promise.resolve(),internal:true},EuroScoutCatalogueReady:true,Store:{refreshPrivate:async()=>counts.private++},EuroScoutDragons:{refresh:async()=>counts.stats++},ESFixtures:{refresh:async()=>counts.fixtures++,forTeam:()=>[]},player:()=>p,assignPool:()=>[p],gid:()=>p.id,personLines:()=>[],effective26:()=>'',ESDossierSource:{basic:()=>({sourceIds:['native'],name:p.name,projection:'EuroCup',projectionAutomatic:false,scoutingNotes:['Never export this note']})}};
 c.ESQuickStats={distinctLines:r=>r};c.window=c;c.parent={postMessage:m=>posts.push(m)};vm.createContext(c);vm.runInContext(code,c);
 const request=origin=>handlers.message({origin,source:c.parent,data:{type:'dragonshub:scouting-facts',requestId:'warm',ids:['native'],season:'2026/27'}});
 await request('https://untrusted.invalid');assert.equal(posts.length,0);await request('https://dragonshub.mtscouting.com');assert.deepEqual(counts,{private:1,stats:1,fixtures:1});assert.equal(posts[0].result.players[0].projection,'EuroCup');assert.equal('scoutingNotes' in posts[0].result.players[0],false);
 c.ESAccess.internal=false;await request('https://dragonshub.mtscouting.com');assert.match(posts.at(-1).error,/Reconnect/);
});
