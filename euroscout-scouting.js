/* Read-only native profile facts for DragonsHub's Balkan list. No scouting notes are exported. */
(function(){'use strict';
 const HUB='https://dragonshub.mtscouting.com',sourceMode=new URLSearchParams(location.search).get('scouting')==='1';
 const safe=v=>{if(typeof v!=='string'||!v.trim())return '';try{const u=new URL(v,location.href);return /^https?:$/.test(u.protocol)?u.href:'';}catch{return '';}};
 function basic(p){const b=window.ESDossierSource?.basic(p);if(!b)throw Error('Profile data is still loading.');return {id:String(p.id),canonicalId:String(gid(p)),sourceIds:b.sourceIds,name:b.name,born:b.born,height:b.height,country:b.country,position:b.position,projection:b.projection||'',projectionAutomatic:b.projectionAutomatic!==false,photo:/^data:image\/(?:png|jpeg|webp|gif);base64,/i.test(b.photo||'')?b.photo:safe(b.photo),club:b.club,competitions:b.leagues||[],url:location.origin+location.pathname+'#p='+encodeURIComponent(p.id)};}
 function facts(id,season){
  const p=player(id)||assignPool().find(x=>gid(x)===id);if(!p)return {id,status:'unavailable'};
  const b=basic(p),rows=ESQuickStats.distinctLines(personLines(p).filter(x=>!isOtherLeague(leagueOf(x)?.meta)&&ESQuickStats.seasonOf(x)===season&&Number(x.g)>0));
  const stats=rows.map(x=>({competition:ESQuickStats.competitionOf(x).name,club:ESQuickStats.clubNameOf(x),season,g:x.g,mpg:x.mpg,ppg:x.ppg,rpg:x.rpg,apg:x.apg,sourceUpdatedAt:x._dragonsData?EuroScoutDragons.generated():leagueOf(x)?.meta?.updatedAt||''}));
  let nextGame=null;const key=effective26(p),club=key&&!isStatus(key)?clubByKey(key):null,today=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Ljubljana'}).format(new Date());
  if(club){const games=(window.ESFixtures?.forTeam(canonKey(key))||[]).filter(g=>g.date>=today&&!g.played&&!/cancel|postpon|final/i.test(g.status||'')).sort((a,b)=>(a.date+' '+(a.time||'23:59')).localeCompare(b.date+' '+(b.time||'23:59'))),g=games[0];if(g)nextGame={id:g.id,date:g.date,time:g.time,home:g.home?.name,away:g.away?.name,competition:g.compName||g.comp,url:safe(g.url||g.sourceUrl||g.source_url||g.live)};}
  return {...b,id,status:'ok',stats,nextGame};
 }
 async function ready(){await window.ESAccess?.ready;if(!window.ESAccess?.internal)throw Error('Reconnect through DragonsHub.');const start=Date.now();while(!window.EuroScoutCatalogueReady){if(Date.now()-start>90000)throw Error('Pro Database is still loading. Retry shortly.');await new Promise(r=>setTimeout(r,150));}}
 let prep=null,preparedAt=0;
 async function prepare(ids,force){
  await ready();
  if(prep)await prep;
  if(!preparedAt||force||Date.now()-preparedAt>86400000){
   const initial=!preparedAt&&sourceMode;
   prep=(async()=>{if(!initial||force){await Store.refreshPrivate?.();await window.EuroScoutDragons?.refresh?.(force);}await window.ESFixtures?.refresh?.(!!force);preparedAt=Date.now();})();
   try{await prep;}finally{prep=null;}
  }
  // Core European players need no NBA/G League or NCAA packs. Load only an explicitly requested missing source.
  const missing=ids.filter(id=>!player(id)&&!assignPool().some(p=>String(gid(p))===id));
  for(const scope of [...new Set(missing.flatMap(id=>/^ncaa/i.test(id)?['ncaa']:/^(nba|gleague)/i.test(id)?['pro']:[]))])await window.loadExtraLeagues?.(scope);
  if(missing.length){rebuildLinks();applyOverrides();}
 }
 function lastClub(p){
  const rows=personLines(p).filter(x=>!x._rosterOnly&&Number(x.g)>0),date=x=>(x.gameLog||[]).filter(Boolean).map(g=>Array.isArray(g)?g[0]:g.date||g.dateTime||'').filter(d=>/^\d{4}-\d{2}-\d{2}/.test(d||'')).map(d=>d.slice(0,10)).sort().pop()||'';
  rows.sort((a,b)=>Number(ESQuickStats.seasonOf(a)==='Season unknown')-Number(ESQuickStats.seasonOf(b)==='Season unknown')||ESQuickStats.seasonOf(b).localeCompare(ESQuickStats.seasonOf(a))||date(b).localeCompare(date(a))||Number(b.g)-Number(a.g));
  return rows.length?ESQuickStats.clubNameOf(rows[0])||'':'';
 }
 function availability(){
  const levels=new Set(['Top Level','EuroCup','EuroLeague']),map=next26Get(),second=next26bGet(),seen=new Set(),out=[];
  if(!window.EuroScoutMarket?.evidence)throw Error('Pro Database availability could not load.');
  window.EuroScoutMarketRecords?.refresh?.();
  for(const original of assignPool()){
   const p=currentSeasonProfile(original),canonicalId=String(gid(p));if(seen.has(canonicalId)||/^ncaa/i.test(p.league||''))continue;
   const level=levelBand(p);if(!levels.has(level?.label))continue;const key=effective26(p,map);if(key&&key!==STATUS_FREE)continue;
   const evidence=EuroScoutMarket.evidence(p,map,second);if(evidence.status!=='available')continue;
   seen.add(canonicalId);const v=window.ESPlayerScouting?.values(p)||{},photo=photoOf(p)||'',b={id:String(p.id),sourceIds:[...new Set(personLines(p).map(x=>String(x.id)))],name:p.name||'',born:v.born||p.born||'',height:v.height||p.height||'',country:v.country||p.country||'',position:v.position||p.role||p.pos||'',photo:/^data:image\/(?:png|jpeg|webp|gif);base64,/i.test(photo)?photo:safe(photo),url:location.origin+location.pathname+'#p='+encodeURIComponent(p.id)},agents=[...new Set((window.EuroScoutAgencyResearch?.agentsOf?.(p)||[p.agent]).filter(Boolean))];
   out.push({...b,canonicalId,status:'ok',marketStatus:'free_agent',availabilityLabel:evidence.label||'Free agent',projection:level.label,lastClub:lastClub(p),agents,agent:agents.join(', '),agency:p.agency||'',availabilitySource:safe(evidence.url),availabilityDate:evidence.date||evidence.checked||''});
  }
  return out.sort((a,b)=>['EuroLeague','EuroCup','Top Level'].indexOf(a.projection)-['EuroLeague','EuroCup','Top Level'].indexOf(b.projection)||a.name.localeCompare(b.name));
 }
 window.addToBalkanList=function(id){const p=player(id||CURRENT);if(!p)return;const data=basic(p);if(window.parent!==window&&HUB_EMBED){parent.postMessage({type:'dragonshub:balkan-add',player:data,requestId:'balkan-'+crypto.randomUUID()},HUB);return;}const url=new URL(HUB);url.searchParams.set('balkanPlayer',p.id);url.hash='/scouting/balkan';window.open(url.href,'_blank','noopener');};
 window.addEventListener('message',async e=>{const m=e.data;if(e.origin!==HUB||e.source!==parent)return;if(m?.type==='dragonshub:balkan-add-result'){if(m.error)toast(m.error);return;}if(m?.type!=='dragonshub:scouting-facts'||typeof m.requestId!=='string'||m.requestId.length>100||m.season!=='2026/27')return;
  const inventory=m.action==='availability',college=m.action==='ncaa-stats';
  if(college){if(!Array.isArray(m.ids)||m.ids.length>100||!m.ids.every(id=>typeof id==='string'&&/^\d{1,15}$/.test(id)))return;
   try{await prepare([],m.force===true);if(!ESAccess.internal)throw Error('The account changed.');const players=EuroScoutDragons.ncaaStats([...new Set(m.ids)],m.season);parent.postMessage({type:'euroscout:scouting-facts',requestId:m.requestId,result:{players,generated:EuroScoutDragons.generated(),checkedAt:new Date().toISOString()}},HUB);}catch(error){parent.postMessage({type:'euroscout:scouting-facts',requestId:m.requestId,error:error.message},HUB);}return;}
  if(m.action&&!inventory||!inventory&&(!Array.isArray(m.ids)||m.ids.length>100||!m.ids.every(id=>typeof id==='string'&&id.length>0&&id.length<=180)))return;
  try{await prepare(inventory?[]:m.ids,m.force===true);if(inventory){await loadExtraLeagues('pro');rebuildLinks();applyOverrides();}if(!ESAccess.internal)throw Error('The account changed.');parent.postMessage({type:'euroscout:scouting-facts',requestId:m.requestId,result:{players:inventory?availability():[...new Set(m.ids)].map(id=>facts(id,m.season)),generated:window.EuroScoutDragons?.generated?.()||'',checkedAt:new Date().toISOString()}},HUB);}catch(error){parent.postMessage({type:'euroscout:scouting-facts',requestId:m.requestId,error:error.message},HUB);}
 });
 if(sourceMode)document.documentElement.classList.add('scouting-source-mode');
 window.ESScoutingSource={basic,facts,availability,lastClub};
})();
