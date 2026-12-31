const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const {chromium}=require('C:/Users/PC/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=path.resolve(__dirname,'..'),baseline=process.argv.includes('--baseline');
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});try{
 const page=await browser.newPage({viewport:{width:1440,height:950}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',route=>{const u=new URL(route.request().url());if(u.hostname!=='euro.test')return route.abort();
  if(u.pathname==='/euroscout-access.js')return route.fulfill({contentType:'text/javascript',body:`window.ESAccess={internal:true,owner:true,user:{uid:'fixture-user',email:'fixture@example.invalid'},state:{schema:1,records:{},appData:{},seeds:{}},seedReady:Promise.resolve({core:{season2627:{comps:{}},rumors:{israelFixture:true}},seeds:{}}),saveState:async function(s){this.state=s;return true;},refresh:async()=>false,get:async()=>null,field:()=>null};ESAccess.ready=Promise.resolve(ESAccess);`});
  const f=path.resolve(root,u.pathname.slice(1)||'index.html');if(baseline&&u.pathname==='/euroscout-dragons.js'){const body=require('child_process').execFileSync('git',['show','HEAD:euroscout-dragons.js'],{cwd:root,encoding:'utf8'});return route.fulfill({contentType:'text/javascript',body});}return fs.existsSync(f)&&fs.statSync(f).isFile()?route.fulfill({path:f}):route.fulfill({status:404,body:''});
 });
 await page.goto('https://euro.test/');await page.waitForFunction(()=>window.EuroScoutCatalogueReady&&STATE.data?.rumors?.israelFixture&&!document.querySelector('#coreLoadStatus'),{},{timeout:120000});
 const result=await page.evaluate(async()=>{
  await loadMatchupRosterScripts();
  const feed={fixtures:[],leagues:[{meta:{id:'dragons-isr-7',name:'Israeli Super League',season:'Winner League 2026/27',privateOwnerFeed:true},teams:[{code:'dragons-team-59',name:'Bnei Herzliya'},{code:'dragons-team-54',name:'Hapoel Haemek'}],players:[]}]};
  STATE.data=EuroScoutDragons.connectData(STATE.data,feed);rebuildLinks();applyOverrides();DBTEAM_LIST=null;DBTEAM_BYKEY=null;CLUBS=null;CLUB_BY_TEAMKEY=null;allDbTeams();
  const a=canonKey('dragons-isr-7|dragons-team-59'),b=canonKey('dragons-isr-7|dragons-team-54');
  const memberships=allClubs().filter(c=>c.teams.some(t=>['il|HRZ','il|EMK','dragons-isr-7|dragons-team-59','dragons-isr-7|dragons-team-54'].includes(t.key))).map(c=>({key:c.key,keys:c.teams.map(t=>t.key)}));
  localStorage.setItem('euroscout:session:active:v1',JSON.stringify({id:'israel-saved-matchup',gameDate:'2026-12-28',a:{key:'dragons-isr-7|dragons-team-59',name:'Bnei Herzliya'},b:{key:'dragons-isr-7|dragons-team-54',name:'Hapoel Haemek'},competition:{id:'il',name:'Israeli Super League'},players:[],scoreA:'0',scoreB:'0',mode:'Video'}));
  window.__savedIsraelSession=localStorage.getItem('euroscout:session:active:v1');STATE.view='scouting';render();
  return {a,b,officialA:canonKey('il|HRZ'),officialB:canonKey('il|EMK'),memberships};
 });
 if(baseline){assert.notEqual(result.a,result.officialA);assert.notEqual(result.b,result.officialB);console.log('REPRODUCED both empty provider-key duplicate clubs in the baseline.');return;}
 assert.equal(result.a,result.officialA);assert.equal(result.b,result.officialB);assert.equal(result.memberships.length,2,'Exactly one club per Herzliya and Haemek');
 const a=page.locator('.mx-col[data-slot=a] .rosterRow'),b=page.locator('.mx-col[data-slot=b] .rosterRow');assert((await a.count())>=8);assert((await b.count())>=8);
 const id=await a.first().getAttribute('data-id');const before=await page.evaluate(async id=>{const p=player(id);await saveRec(p,{report:JSON.stringify({nOff:'Keep saved scouting notes'}),rating:4});return JSON.stringify(recOf(p));},id);
 await a.first().click();assert.equal(await page.evaluate(id=>JSON.stringify(recOf(player(id))),id),before);assert.equal(await page.evaluate(()=>ESSessions.active().a.key),'dragons-isr-7|dragons-team-59');
 const logs=await page.evaluate(()=>EuroScoutIsrael.data.roster.filter(r=>r.games.some(g=>g.gameId==='26720'&&g.date==='2026-12-28')).length);assert(logs>=10);
 await page.screenshot({path:path.resolve(root,'../pro-israel-repair-audit-20261231/israel-matchup.png'),animations:'disabled'});assert.deepEqual(errors,[]);
 console.log(JSON.stringify({passed:true,clubEntries:result.memberships,herzliyaRoster:await a.count(),haemekRoster:await b.count(),december28GameProfiles:logs,savedGameKeysPreserved:true,notesAndRatingsPreserved:true,externalRequestsBlocked:true}));
 }finally{await browser.close();}})().catch(e=>{console.error(e.stack);process.exitCode=1;});
