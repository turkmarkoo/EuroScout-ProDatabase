const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const code=fs.readFileSync(require('node:path').join(__dirname,'../euroscout-dragons.js'),'utf8');
test('NCAA read projection uses ESPN sport/person IDs, retains college stints and exports no notes',()=>{
 const seed={espnAthleteId:'123',espnSport:'mens_college_basketball',teamName:'College A',g:8,ppg:12,rpg:3,apg:2,report:'Private original note',rating:5};
 const data={leagues:[{meta:{dragonsCompetition:'NCAA',season:'2026/27'},players:[seed,{...seed,teamName:'College B',g:2},{...seed,espnAthleteId:'456',name:'Same name'}, {...seed,espnSport:'nba',g:99}]},{meta:{dragonsCompetition:'NCAA',season:'2025/26'},players:[{...seed,g:90}]}]};
 const before=JSON.stringify(data),c={feed:data,reader:()=>true};vm.createContext(c);vm.runInContext(code.slice(code.indexOf('function ncaaStats('),code.indexOf('function key(player)')),c);
 const rows=c.ncaaStats(['123','777'],'2026/27');assert.equal(rows.length,2);assert.equal(rows[0].lines.length,2);assert.equal(rows[0].lines[0].gp,8);assert.equal(rows[0].lines[1].team,'College B');assert.equal(rows[1].status,'unavailable');assert.equal(JSON.stringify(data),before);assert(!JSON.stringify(rows).includes('Private original'));assert(!JSON.stringify(rows).includes('rating'));c.reader=()=>false;assert.throws(()=>c.ncaaStats(['123'],'2026/27'),/DragonsHub/);
});
