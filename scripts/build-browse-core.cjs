const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),source=fs.readFileSync(path.join(root,'data/data.json')),raw=JSON.parse(source);
// Only the already-public core is used here. Private workspace/DragonsData feeds
// are never inputs to this build. Preserve every player and identity field.
const data={...raw,browseOnly:true,browseSourceSha256:crypto.createHash('sha256').update(source).digest('hex'),leagues:raw.leagues.map(L=>({...L,meta:{...L.meta,browseOnly:true},games:[],players:L.players.map(p=>{const out={...p,_historyPending:true};delete out.gameLog;return out;})}))};
const file=path.join(root,'data/data-browse.json');fs.writeFileSync(file,JSON.stringify(data)+'\n');
console.log(JSON.stringify({bytes:fs.statSync(file).size,sourceBytes:source.length,players:data.leagues.reduce((n,L)=>n+L.players.length,0),leagues:data.leagues.length}));
