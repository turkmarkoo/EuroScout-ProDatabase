const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
let chromium;try{({chromium}=require('playwright'));}catch{({chromium}=require('C:/Users/PC/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'));}
const root=path.resolve(__dirname,'..'),out=path.resolve(root,'../freeagent-navigation-20261210');fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true}),results=[];
 try{for(const width of [1440,820,390]){
  const page=await browser.newPage({viewport:{width,height:900}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{
   const u=new URL(route.request().url());if(u.origin!=='https://euro.test')return route.abort();
   if(u.pathname==='/euroscout-access.js')return route.fulfill({contentType:'text/javascript',body:"window.ESAccess={internal:true,owner:true,user:{uid:'navigation-test',email:'navigation@example.invalid'},state:{schema:1,records:{},appData:{},seeds:{}},seedReady:new Promise(()=>{}),saveState:async()=>true,refresh:async()=>false,get:async()=>null,field:()=>null};ESAccess.ready=Promise.resolve(ESAccess);"});
   const file=path.resolve(root,u.pathname.slice(1)||'index.html');return file.startsWith(root)&&fs.existsSync(file)&&fs.statSync(file).isFile()?route.fulfill({path:file}):route.fulfill({status:404,body:''});
  });
  await page.goto('https://euro.test/',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.EuroScoutBrowseReady,{},{timeout:20000});
  await page.evaluate(()=>{
   const guards=assignPool().filter(p=>p.role==='Guard').slice(0,100),forward=assignPool().find(p=>p.role==='Forward');
   window.__navigationFixture=[...guards.map((p,i)=>({p,e:{status:i<95?'available':'unknown',label:'Fixture availability'}})),{p:forward,e:{status:'available',label:'Fixture availability'}}];
   EuroScoutMarket.filterRows=()=>__navigationFixture.slice().sort((a,b)=>{const f=EuroScoutMarket.filters;return (f.sort==='name'?a.p.name.localeCompare(b.p.name):(Number(a.p[f.sort])||0)-(Number(b.p[f.sort])||0))*(f.sortDir==='asc'?1:-1);});
   goView('freeagents');
  });
  if(width<=640)await page.locator('#fa2PhoneFilters').click();
  await page.locator('[data-position="Guard"]').check();
  if(width<=640)await page.locator('#fa2Apply').click();
  await page.locator('#fa2Sort').selectOption('apg');
  const expected=await page.evaluate(()=>EuroScoutMarket.filterRows().filter(x=>x.p.role==='Guard'&&x.e.status==='available').map(x=>x.p.id));
  assert.equal(expected.length,95);
  const displayed=await page.locator('.fa2-open-name').evaluateAll(ns=>ns.map(n=>n.dataset.open));assert(displayed.length>=80);assert.deepEqual(displayed,expected.slice(0,displayed.length));
  const current=()=>page.evaluate(()=>CURRENT_PROFILE_IDS);
  const at=async i=>{assert((await current()).includes(expected[i]));assert.equal(await page.locator('.fa2-profile-count').textContent(),'Free agents · '+(i+1)+' of 95');};
  await page.locator('.fa2-open-name').first().click();await at(0);
  assert(await page.locator('#fa2PreviousPlayer').isDisabled());assert(await page.locator('#fa2NextPlayer').isEnabled());
  await page.locator('#es-tab-Stats').click();
  await page.locator('#fa2NextPlayer').click();await at(1);
  assert.equal(await page.locator('#es-tab-Stats').getAttribute('aria-selected'),'true');
  await page.locator('#fa2PreviousPlayer').click();await at(0);
  await page.screenshot({path:path.join(out,'profile-navigation-'+width+'.png')});
  const overflow=await page.locator('.es-profile-top-actions').evaluate(n=>n.scrollWidth-n.clientWidth);assert(overflow<=1,'profile controls fit the available width');
  await page.locator('.es-profile-back').click();assert.equal(await page.locator('#drawer').getAttribute('aria-hidden'),'true');
  assert.equal(await page.locator('#fa2Sort').inputValue(),'apg');assert(await page.locator('[data-position="Guard"]').isChecked());
  await page.locator('.fa2-open-name').nth(79).click();await at(79);
  await page.locator('#fa2NextPlayer').click();await at(80);
  // A background catalogue redraw must retain the original filtered sequence.
  await page.evaluate(()=>{__navigationFixture.reverse();renderProfile();});await at(80);
  for(let i=81;i<95;i++){await page.locator('#fa2NextPlayer').click();await at(i);}
  assert(await page.locator('#fa2NextPlayer').isDisabled());assert(await page.locator('#fa2PreviousPlayer').isEnabled());
  await page.goBack();await page.waitForFunction(()=>!DRAWER_OPEN);
  assert.equal(await page.locator('#fa2Sort').inputValue(),'apg');assert(await page.locator('[data-position="Guard"]').isChecked());
  // Reversing the list creates a new sequence on the next list click.
  await page.locator('#fa2Direction').click();
  const reversed=await page.locator('.fa2-open-name').first().getAttribute('data-open');assert.equal(reversed,expected[94]);
  await page.locator('.fa2-open-name').first().click();assert.equal(await page.locator('.fa2-profile-count').textContent(),'Free agents · 1 of 95');
  await page.locator('#fa2NextPlayer').click();assert((await current()).includes(expected[93]));
  await page.locator('.es-profile-back').click();
  await page.evaluate(()=>{__navigationFixture=[__navigationFixture.find(x=>x.p.role==='Guard'&&x.e.status==='available')];EuroScoutFreeAgentsV2.render();});
  await page.locator('.fa2-open-name').click();assert(await page.locator('#fa2PreviousPlayer').isDisabled());assert(await page.locator('#fa2NextPlayer').isDisabled());
  await page.locator('.es-profile-back').click();
  await page.evaluate(()=>{goView('players');openProfile(__navigationFixture[0].p.id);});assert.equal(await page.locator('.fa2-profile-navigation').count(),0,'unrelated profile entry must not inherit the free-agent sequence');
  assert.deepEqual(errors,[]);results.push({width,filteredOrder:true,beyondFirstBatch:true,boundaries:true,tabPreserved:true,backReturnsToList:true,singlePlayer:true,unrelatedProfileUnaffected:true});await page.close();
 }}finally{await browser.close();}
 fs.writeFileSync(path.join(out,'browser-result.json'),JSON.stringify(results,null,2));console.log(JSON.stringify(results));
})().catch(e=>{console.error(e);process.exitCode=1;});
