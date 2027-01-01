/* Isolated application regression: no real account or external writes. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {chromium}=require('C:/Users/PC/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=path.resolve(__dirname,'..'),baseline=process.argv.includes('--baseline');
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});try{
 const page=await browser.newPage({viewport:{width:1500,height:950}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',route=>{const u=new URL(route.request().url());if(u.hostname!=='euro.test')return route.abort();
  if(u.pathname==='/euroscout-access.js')return route.fulfill({contentType:'text/javascript',body:`window.ESAccess={internal:true,owner:true,user:{uid:'fixture-user',email:'fixture@example.invalid'},state:{schema:1,records:{},appData:{},seeds:{}},seedReady:Promise.resolve({core:{season2627:{comps:{}},rumors:{currentClubRegression:true}},seeds:{}}),saveState:async function(s){this.state=s;return true;},refresh:async()=>false,get:async()=>null,field:()=>null};ESAccess.ready=Promise.resolve(ESAccess);`});
  const file=path.resolve(root,u.pathname.slice(1)||'index.html');
  if(u.pathname==='/euroscout-live-notes.js'){
   let body=baseline?execFileSync('git',['show','75f7960:euroscout-live-notes.js'],{cwd:root,encoding:'utf8'}):fs.readFileSync(file,'utf8');
   body=body.replace('function liveRoster(key){','window.__rosterTest={buildClubIndex,resetRosters,sameRosterPerson,matchupDirectoriesReady,shirt};\nfunction liveRoster(key){');
   return route.fulfill({contentType:'text/javascript',body});
  }
  return fs.existsSync(file)&&fs.statSync(file).isFile()?route.fulfill({path:file}):route.fulfill({status:404,body:''});
 });
 await page.goto('https://euro.test/');
 await page.waitForFunction(()=>window.EuroScoutCatalogueReady&&STATE.data?.rumors?.currentClubRegression&&!document.querySelector('#coreLoadStatus'),{},{timeout:120000});
 const result=await page.evaluate(async()=>{
  await loadMatchupRosterScripts();
  const start=performance.now(),index=__rosterTest.buildClubIndex(),buildMs=performance.now()-start;
  const pool=assignPool(),targets=['Stanley Whittaker','Elijah Childs'].map(name=>pool.find(p=>p.name===name));
  const players=targets.map(p=>({id:p.id,name:p.name,expected:effective26(p),keys:[...index].filter(([key,rows])=>rows.some(r=>gid(r)===gid(p))).map(([key])=>key)}));
  const missing=[];let assigned=0;
  for(const p of pool){const expected=effective26keys(p);if(!expected.length)continue;assigned++;
   for(const key of expected)if(!(index.get(canonKey(key))||[]).some(row=>__rosterTest.sameRosterPerson(row,p)))missing.push({id:p.id,name:p.name,key});
  }
  const israel=EuroScoutIsrael.data.roster,missingIsrael=israel.filter(row=>{
   const p=row.ids.map(player).find(Boolean),key=EuroScoutIsrael.key(p);
   return !p||!(index.get(key)||[]).some(r=>__rosterTest.sameRosterPerson(r,p));
  }).map(p=>p.name);
  const numbers=israel.filter(row=>row.number!=='').map(row=>{const p=player(row.id),key=EuroScoutIsrael.key(p);return {id:row.id,expected:row.number,shown:__rosterTest.shirt({...p,_liveClub:key})};});
  return {players,buildMs,assigned,missing,registeredIsrael:israel.length,missingIsrael,officialNumberCount:numbers.length,numberErrors:numbers.filter(r=>r.expected!==r.shown)};
 });
 if(baseline){for(const p of result.players)assert(!p.keys.includes(p.expected),p.name+' must reproduce the mismatch');console.log(JSON.stringify({reproduced:true,players:result.players,missingIsrael:result.missingIsrael,missingAssigned:result.missing.length}));return;}
 for(const p of result.players)assert.deepEqual(p.keys,[p.expected],p.name+' must use the database club, with no stale competition entry');
 assert.deepEqual(result.missingIsrael,[],'Every published Israeli registration must appear at its assigned club');
 assert.deepEqual(result.missing,[],'All assigned catalogue players must remain reachable on a matchup roster');
 assert.deepEqual(result.numberErrors,[],'Every published Israeli jersey number appears without a manual entry');
 assert(result.officialNumberCount>=200);
 const rishon=await page.evaluate(async()=>{
  const row=EuroScoutIsrael.data.roster.find(r=>r.name==='Denver Jones'),p=player(row.id),key=EuroScoutIsrael.key(p);
  await saveRec(p,{jerseyNumbers:{['2026/27|'+key]:''},report:JSON.stringify({nOff:'Keep the original scouting note'})});
  STATE.scouting.a=canonKey('il|RIS');STATE.scouting.b=key;STATE.view='scouting';render();
  return EuroScoutIsrael.data.roster.filter(r=>r.teamId==='2122').map(r=>({name:r.name,number:r.number}));
 });
 const rishonRows=page.locator('.mx-col[data-slot=a] .rosterRow');assert.equal(await rishonRows.count(),rishon.length);
 for(const p of rishon)assert.equal(await rishonRows.filter({hasText:p.name}).locator('.rrNum').textContent(),p.number,p.name+' uses the official jersey');
 const denver=()=>page.locator('.mx-col[data-slot=b] .rosterRow').filter({hasText:'Denver Jones'});
 assert.equal(await denver().locator('.rrNum').textContent(),'2','A legacy saved blank cannot mask the official number');
 await denver().click();
 for(const [input,expected] of [['7','7'],['','2']]){
  await page.locator('#liveNumber').click();await page.locator('#jerseyForm input[name=jersey]').fill(input);
  assert((await page.locator('#jerseyForm').textContent()).includes('Leave empty to use the official roster number'));
  await page.locator('#jerseyForm button[type=submit],#jerseyForm button.primary').click();
  await page.waitForFunction(()=>!document.getElementById('jerseyForm'));
  assert.equal(await denver().locator('.rrNum').textContent(),expected);
 }
 assert.equal(await page.evaluate(()=>parseReport(recOf(player(EuroScoutIsrael.data.roster.find(r=>r.name==='Denver Jones').id)).report).nOff),'Keep the original scouting note');
 await page.evaluate(()=>{
  const session={id:'keep-saved-club-aliases',gameDate:'2026-12-28',a:{key:'il|HOL',name:'Hapoel Holon'},b:{key:'il|RMG',name:'Maccabi Ramat Gan'},competition:{id:'il',name:'Israeli Super League'},players:[],scoreA:'0',scoreB:'0',mode:'Video'};
  localStorage.setItem('euroscout:session:active:v1',JSON.stringify(session));window.__savedMatchup=JSON.stringify(session);
  STATE.view='scouting';render();
 });
 for(const [slot,name,number] of [['a','Stanley Whittaker','31'],['b','Elijah Childs','4']]){
  const row=page.locator('.mx-col[data-slot='+slot+'] .rosterRow').filter({hasText:name});
  assert.equal(await row.count(),1,name+' appears once in the saved matchup');
  assert.equal(await row.locator('.rrNum').textContent(),number,'Jersey number comes from the current club');
  await row.click();assert((await page.locator('.mx-id h2').textContent()).includes(name));
  const preserved=await page.evaluate(async name=>{
   const p=assignPool().find(p=>p.name===name),stats=()=>JSON.stringify(personLines(p).map(r=>({id:r.id,team:r.team,teamName:r.teamName,g:r.g,gameLog:r.gameLog,ppg:r.ppg})));
   const before=stats();await saveRec(p,{report:JSON.stringify({nOff:'Retain this scouting observation',_history:[{id:'prior-note',report:{nOff:'Earlier note'}}]}),rating:4});
   const saved=JSON.stringify(recOf(p));window.dispatchEvent(new Event('euroscout-dragons'));
   return {id:p.id,stats:before,saved};
  },name);
  await page.waitForTimeout(500);
  const after=await page.evaluate(({id})=>{const p=player(id);return {stats:JSON.stringify(personLines(p).map(r=>({id:r.id,team:r.team,teamName:r.teamName,g:r.g,gameLog:r.gameLog,ppg:r.ppg}))),saved:JSON.stringify(recOf(p))};},preserved);
  assert.equal(after.stats,preserved.stats,'Refreshing the roster does not rewrite statistics');
  assert.equal(after.saved,preserved.saved,'Notes, revisions and ratings remain connected');
 }
 const manual=await page.evaluate(()=>{
  const p=assignPool().find(p=>p.name==='Elijah Childs'),stats=()=>JSON.stringify(personLines(p).map(r=>({id:r.id,team:r.team,g:r.g,gameLog:r.gameLog,ppg:r.ppg}))),before=stats();
  set26(p.id,'il|HOL');let index=__rosterTest.buildClubIndex();const moved=index.get(canonKey('il|HOL')).some(r=>gid(r)===gid(p)),old=(index.get(canonKey('il|RMG'))||[]).some(r=>gid(r)===gid(p));
  set26(p.id,STATUS_FREE);index=__rosterTest.buildClubIndex();const free=[...index.values()].flat().some(r=>gid(r)===gid(p));
  set26(p.id,STATUS_RETIRED);index=__rosterTest.buildClubIndex();const retired=[...index.values()].flat().some(r=>gid(r)===gid(p));
  set26(p.id,null);index=__rosterTest.buildClubIndex();const restored=index.get(canonKey('il|RMG')).some(r=>gid(r)===gid(p));
  const data=window.EUROSCOUT_ISRAEL_2026;delete window.EUROSCOUT_ISRAEL_2026;const waitsForIsrael=!__rosterTest.matchupDirectoriesReady();window.EUROSCOUT_ISRAEL_2026=data;
  return {moved,old,free,retired,restored,waitsForIsrael,statsUntouched:before===stats(),sessionKeysPreserved:ESSessions.active().a.key==='il|HOL'&&ESSessions.active().b.key==='il|RMG'};
 });
 assert.deepEqual(manual,{moved:true,old:false,free:false,retired:false,restored:true,waitsForIsrael:true,statsUntouched:true,sessionKeysPreserved:true});
 assert.deepEqual(errors,[]);
 console.log(JSON.stringify({passed:true,...result,rishonPlayers:rishon.length,emptyNumberUsesOfficial:true,manualNumberOverridesAndReset:true,manual,savedMatchupAndNotesPreserved:true,externalRequestsBlocked:true}));
 }finally{await browser.close();}})().catch(e=>{console.error(e.stack);process.exitCode=1;});
