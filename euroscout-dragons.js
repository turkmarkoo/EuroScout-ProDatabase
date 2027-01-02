/* DragonsHub statistics. Never cache or copy this feed into scouting snapshots. */
(function(){'use strict';
let feed=null,problem='',links=[],registrations=new Map(),clubAliases=new Map(),verifiedClubPairs=new Map();
const clean=value=>String(value||'').replace(/[\u0110\u0111]/g,'d').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const usFixtureCompetitions=new Set(['nba','gleague','ncaam']);
const reader=()=>window.ESAccess?.internal&&!!ESAccess.user;
const allPlayers=raw=>(raw.leagues||[]).flatMap(league=>league.players||[]);

function valid(data){
 if(data.schema!==1||data.quality_policy!=='accepted_live_boxscores_only'||!Array.isArray(data.leagues)||!Array.isArray(data.fixtures))throw Error('Invalid Dragons Data feed.');
 if(data.leagues.some(league=>!league.meta?.privateOwnerFeed||!league.meta.id?.startsWith('dragons-')||!Array.isArray(league.players)))throw Error('Invalid owner-only league.');
 return data;
}
async function fetchLocal(timeout=12000){
 if(typeof fetch!=='function')return null;
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),timeout);
 try{const response=await fetch('http://127.0.0.1:8767/api/v1/euroscout-feed',{cache:'no-store',signal:controller.signal});if(!response.ok)throw Error('Local Dragons Data returned '+response.status);return Object.assign(valid(await response.json()),{_sourceLabel:'local snapshot'});}
 finally{clearTimeout(timer);}
}
function officialDirectory(){
 const teams=[],players=[];
 const euro=window.EUROSCOUT_EUROCUP_ROSTERS;
 if(euro)for(const team of euro.teams||[]){
  const entry={key:'eurocup:'+team.code,dbKey:team.key||'eurocup|'+team.code,code:team.code,officialCode:team.code,name:team.name,aliases:team.aliases||[]};teams.push(entry);
  for(const row of (euro.roster||[]).filter(player=>player.teamCode===team.code))players.push({team:entry,name:row.name,ids:row.ids||[],row});
 }
 const official=window.EUROSCOUT_OFFICIAL_ROSTERS;
 if(official)for(const team of official.teams||[]){
  const entry={key:'official:'+team.id,dbKey:team.currentKey||team.key||'',code:team.code||team.id,officialCode:team.code||'',name:team.name,aliases:team.aliases||[]};teams.push(entry);
  for(const row of (official.roster||[]).filter(player=>player.teamId===team.id))players.push({team:entry,name:row.name,ids:row.ids||[row.id],row});
 }
 // Domestic registrations also supply the sponsored/short-name aliases used
 // by the Israeli feed. Keep each statistics row under its source team ID.
 const israel=window.EUROSCOUT_ISRAEL_2026;
 if(israel)for(const team of israel.teams||[]){
  const entry={key:'israel:'+team.id,dbKey:team.key,code:team.code,officialCode:team.id,name:team.name,aliases:team.aliases||[],rosterProvider:'isr'};teams.push(entry);
  for(const row of (israel.roster||[]).filter(player=>player.teamId===team.id))players.push({team:entry,name:row.name,ids:row.ids||[row.id],row:{...row,birthDate:row.dob}});
 }
 const plk=window.EuroScoutPLK?.directory();
 if(plk)for(const team of plk.teams){
  const entry={key:'plk:'+team.id,dbKey:team.key,code:team.code,officialCode:team.id,name:team.name,aliases:team.aliases||[]};teams.push(entry);
  for(const row of plk.roster.filter(p=>p.teamId===team.id))players.push({team:entry,name:row.name,ids:row.ids,row});
 }
 for(const pack of window.EuroScoutLeagueRosters?.directories()||[])for(const team of pack.teams){
  teams.push({key:pack.id+':'+team.id,dbKey:team.key,code:team.code,officialCode:team.id,name:team.name,aliases:team.aliases||[]});
 }
 const fiba=window.EUROSCOUT_FIBA_CLUB_2026;
 if(fiba)for(const team of fiba.teams||[]){
  const entry={key:'fiba:'+team.id,dbKey:team.currentKey||team.key||'',code:team.code||team.id,officialCode:team.officialCode||team.code||'',name:team.name,aliases:team.aliases||[]};teams.push(entry);
  for(const row of (fiba.roster||[]).filter(player=>player.teamId===team.id))players.push({team:entry,name:row.name,ids:row.ids||[row.id],row});
 }
 return {teams,players};
}
function uniqueTeam(matches){if(matches.length===1)return matches[0];if(matches.length&&new Set(matches.map(t=>clean(t.name))).size===1)return matches[0];return null;}
function directTeamMatch(source,directory){
 const code=clean(source.team),name=clean(source.teamName),queries=[code,name].filter(Boolean);
 const cacheKey=String(source.league||'')+'|'+code+'|'+name;if(directory.teamCache?.has(cacheKey))return directory.teamCache.get(cacheKey);
 let matches=directory.teams.filter(team=>[team.code,team.name,...team.aliases].some(alias=>queries.includes(clean(alias))));
 if(matches.length){const provider={ec:'eurocup',el:'euroleague',ita:'lba',otp:'slo',pol:'plk',gre:'gbl',swe:'sbl',isr:'il'}[String(source.league||'').split('-')[1]]||String(source.league||'').split('-')[1],preferred=matches.filter(t=>t.dbKey?.startsWith(provider+'|')),match=uniqueTeam(preferred)||uniqueTeam(matches);directory.teamCache?.set(cacheKey,match);return match;}
 matches=directory.teams.filter(team=>[team.name,...team.aliases].some(alias=>queries.some(query=>{
  const candidate=clean(alias);return query.length>=6&&candidate.length>=6&&(candidate.startsWith(query+' ')||query.startsWith(candidate+' '));
 })));
 const provider={ec:'eurocup',el:'euroleague',ita:'lba',otp:'slo',pol:'plk',gre:'gbl',swe:'sbl',isr:'il'}[String(source.league||'').split('-')[1]]||String(source.league||'').split('-')[1];
 const preferred=matches.filter(t=>t.dbKey?.startsWith(provider+'|'));let match=uniqueTeam(preferred)||uniqueTeam(matches);
 if(!match&&provider){const tail=name.split(' ').at(-1),local=directory.teams.filter(t=>t.dbKey?.startsWith(provider+'|')&&tail?.length>=5&&clean(t.name).split(' ').at(-1)===tail&&!['basket','basketball','lions','eagles','bears','dragons'].includes(tail));if(local.length===1)match=local[0];}
 directory.teamCache?.set(cacheKey,match);return match;
}
function teamMatch(source,directory){
 const code=clean(source.team),name=clean(source.teamName);
 for(const value of [code,name]){const key=source.league+'|'+value;if(value&&directory.feedTeams?.has(key))return directory.feedTeams.get(key);}
 const mapped=directory.feedTeams?.get(code)||directory.feedTeams?.get(name);return mapped||directTeamMatch(source,directory);
}
function feedTeamDirectory(data,directory){
 const mapped=new Map(),official=new Set();mapped.official=official;
 const add=(side,officialCode,league,fixture)=>{
  if(!side)return;
  if(typeof side==='string')side={name:side};
  const code=side.code??side.id??side.key??side.teamId??side.team, name=side.name??side.teamName??side.clubName??side.label;
  // FIBA codes are meaningful only inside their competition and official URL.
  // AEK Athens and AEK Larnaca, for example, must never share a code match.
  const trusted=/^https:\/\/(?:www\.)?(?:fiba\.basketball|championsleague\.basketball)\//.test(fixture?.source_url||'');
  const fiba=trusted&&officialCode&&(window.EUROSCOUT_FIBA_CLUB_2026?.teams||[]).filter(t=>t.competition===fixture.comp&&t.officialCode===officialCode);
  const verified=fiba?.length===1&&directory.teams.find(t=>t.dbKey===(fiba[0].currentKey||fiba[0].key));
  const hinted=officialCode&&!['bcl','fec'].includes(fixture?.comp)&&directory.teams.filter(team=>clean(team.officialCode)===clean(officialCode));
  const match=verified||(hinted?.length===1?hinted[0]:directTeamMatch({team:code,teamName:name,league},directory));if(!match)return;
  for(const value of [code,name])if(clean(value)){
   const key=league?league+'|'+clean(value):clean(value);
   if(official.has(key)){if(verified&&mapped.get(key)?.dbKey!==match.dbKey)mapped.set(key,null);continue;}
   if(verified||!mapped.has(key))mapped.set(key,match);
   if(verified)official.add(key);
  }
 };
 for(const fixture of data.fixtures||[]){
  if(usFixtureCompetitions.has(fixture.comp))continue;
  const slug=String(fixture.source_url||'').split('/').filter(Boolean).pop()||'',codes=/^\d+-([A-Za-z0-9]+)-([A-Za-z0-9]+)$/.exec(slug);
  add(fixture.home,codes?.[1],fixture.league_id,fixture);add(fixture.away,codes?.[2],fixture.league_id,fixture);
  for(const key of ['homeTeam','awayTeam','teamA','teamB','a','b'])add(fixture?.[key]);
  for(const side of fixture?.teams||fixture?.participants||[])add(side);
 }
 for(const league of data.leagues||[])for(const team of league.teams||[])add(team,null,league.meta.id);
 return mapped;
}
function nameTokens(value){return clean(value).replace(/\s+(jr|sr|ii|iii|iv)$/,'').split(' ').filter(Boolean);}
function abbreviationMatches(shortName,fullName){
 const a=nameTokens(shortName),b=nameTokens(fullName);if(a.join(' ')===b.join(' '))return true;if(a.length<2||b.length<2)return false;
 const first=a[0].length===1?a[0]===b[0][0]:a[0]===b[0];
 return first&&(a.slice(1).join(' ')===b.slice(1).join(' ')||a.slice(1).join(' ')===b.at(-1));
}
function nameKeys(value){const parts=nameTokens(value);if(parts.length<2)return[];return [...new Set([parts[0][0]+'|'+parts.slice(1).join(' '),parts[0][0]+'|'+parts.at(-1)])];}
function prepareDirectory(directory,raw){
 directory.byId=new Map(allPlayers(raw).filter(p=>!p._dragonsData).map(p=>[p.id,p]));directory.teamCache=new Map();
 directory.fibaPlayers=new Map();
 const addFiba=(id,item)=>{id=String(id??'');if(!/^\d+$/.test(id))return;if(!directory.fibaPlayers.has(id))directory.fibaPlayers.set(id,[]);directory.fibaPlayers.get(id).push(item);};
 for(const item of directory.players)addFiba(item.row?.fibaId,item);
 for(const player of directory.byId.values())addFiba(player.fibaId??player._officialFIBA?.personId,{ids:[player.id],row:player});
 directory.plkPlayers=new Map((window.EuroScoutPLK?.directory()?.roster||[]).map(row=>[String(row.id),row]));
 for(const league of raw.leagues||[]){if(league.meta?.privateOwnerFeed||league.meta?.exhibition)continue;for(const team of league.teams||[]){
  const existing=directory.teams.find(t=>t.dbKey===league.meta.id+'|'+team.code);if(existing)continue;
  directory.teams.push({key:league.meta.id+':'+team.code,dbKey:league.meta.id+'|'+team.code,code:team.code,name:team.name,aliases:team.aliases||[],catalogue:true});
 }}
 const items=[...directory.players,...[...directory.byId.values()].filter(p=>!/^sl$/.test(p.league)&&nameTokens(p.name)[0]?.length>1).map(p=>({name:p.name,ids:[p.id],row:p,player:p,team:{name:p.teamName,dbKey:p.league+'|'+p.team}}))],years=new Map(),groups=new Map();
 for(const item of items){const name=clean(item.name),year=Number(item.row?.born||0);if(year){if(!years.has(name))years.set(name,new Set());years.get(name).add(year);}}
 for(const item of items){const name=clean(item.name),known=years.get(name),year=Number(item.row?.born||0)||(known?.size===1?[...known][0]:0),key=name+'|'+year;let group=groups.get(key);if(!group){group={key,name:item.name,ids:[],rows:[],teams:[],born:year};groups.set(key,group);}group.ids.push(...item.ids.filter(Boolean));group.rows.push(item.row);if(item.team)group.teams.push(item.team);}
 directory.nameIndex=new Map();for(const group of groups.values()){group.ids=[...new Set(group.ids)];for(const key of nameKeys(group.name)){if(!directory.nameIndex.has(key))directory.nameIndex.set(key,[]);directory.nameIndex.get(key).push(group);}}
 directory.groups=groups;
}
function verifiedProfile(source,directory){
 if(!/^dragons-acb-/.test(source.league||'')||!/2026\D+(?:20)?27/.test(source._sourceSeason||source.statsSeason||''))return null;
 const row=(window.EUROSCOUT_ACB_IDENTITY_FIXES||[]).find(r=>r.feedAliases.some(alias=>clean(alias)===clean(source.name))&&clean(r.feedTeam)===clean(source.teamName));if(!row)return null;
 const born=Number(source.born||source.birthYear||0);if(born&&born!==row.born||source.height&&Math.abs(Number(source.height)-row.height)>5)return null;
 let base=directory.byId.get('acb-'+row.code);
 if(base?.born&&Number(base.born)!==row.born)base=null;
 if(!base){const matches=[...directory.groups.values()].filter(item=>Number(item.born)===row.born&&clean(item.name)===clean(row.name));if(matches.length===1)base=directory.byId.get(matches[0].ids.find(id=>directory.byId.has(id)));}
 // Retain an existing nationality (including dual citizenship). ACB metadata
 // supplies nationality only when the catalogue has no value for this person.
 return {id:base?.id,player:base,row:{...row,country:base?.country||row.country},team:teamMatch(source,directory),officialId:'acb:'+row.code,source:row.source};
}
function resolve(source,directory,raw){
 if(!directory.nameIndex)prepareDirectory(directory,raw);
 // Provider person IDs survive initials, nicknames and suffixes. They identify
 // the person only: each statistics line keeps its own source club and season.
 if(/^dragons-(bcl|bclq|fec)-/.test(source.league||'')&&/^\d+$/.test(String(source.fibaPlayerId||''))){
  const candidates=directory.fibaPlayers.get(String(source.fibaPlayerId))||[];
  if(candidates.length){
   const years=new Set(candidates.map(c=>Number(c.row?.born||String(c.row?.dob||'').slice(0,4))).filter(Boolean));
   const born=Number(source.born||source.birthYear||0);
   if(years.size>1||born&&years.size&&!years.has(born))return null;
   const ids=[...new Set(candidates.flatMap(c=>c.ids||[]))],id=ids.find(id=>directory.byId.has(id));
   if(!id)return null;
   const player=directory.byId.get(id),row=candidates.find(c=>c.ids?.includes(id))?.row||player;
   return {id,ids,player,row:{...row,birthDate:row.birthDate||row.dob},team:teamMatch(source,directory),officialId:'fiba:'+source.fibaPlayerId,source:row.profile||row.source};
  }
  // New signings can play before the bundled registration list is refreshed.
  // Keep their accepted appearance under its own stable source ID instead of
  // guessing a same-name catalogue person or dropping them from Matchup.
  const team=teamMatch(source,directory),verifiedTeam=directory.feedTeams?.official?.has(source.league+'|'+clean(source.team));
  if(team&&verifiedTeam)return{id:source.id,ids:[source.id],row:{},team,officialId:'fiba:'+source.fibaPlayerId,source:'Accepted official game appearance'};
  return null;
 }
 if(/^dragons-acb-/.test(source.league||'')&&/^\d+$/.test(String(source.acbPlayerId||''))){
  const player=directory.byId.get('acb-'+source.acbPlayerId),born=Number(source.born||source.birthYear||0);
  if(player){
   if(born&&player.born&&born!==Number(player.born))return null;
   const official=directory.players.find(item=>item.ids.includes(player.id)),row=official?.row;
   return{id:player.id,ids:official?.ids||[player.id],player,row,team:teamMatch(source,directory),officialId:'acb:'+source.acbPlayerId,source:row?.profile||'https://acb.com/es/liga/jugadores/'+source.acbPlayerId};
  }
 }
 if(/^dragons-aba-/.test(source.league||'')&&/^\d+$/.test(String(source.abaPlayerId||''))){
  const id='aba-'+source.abaPlayerId,base=directory.byId.get(id);
  if(base){
   const born=Number(source.born||source.birthYear||0);
   if(born&&base.born&&born!==Number(base.born))return null;
   return {id,player:base,team:teamMatch(source,directory),officialId:'aba:'+source.abaPlayerId,source:'https://www.aba-liga.com/player/'+source.abaPlayerId+'/26/1/'};
  }
 }
 if(/^dragons-pol-/.test(source.league||'')&&/^\d+$/.test(String(source.plkPlayerId||''))){
  const row=directory.plkPlayers.get(String(source.plkPlayerId));
  if(!row)return null;
  const id=row.ids.find(candidate=>directory.byId.has(candidate));
  if(!id)return null;
  return {id,ids:row.ids,player:directory.byId.get(id),row,officialId:'pol:'+row.id,source:row.profile};
 }
 if(/^dragons-(ita|swe|fin|hun|bnxt|enbl|aba2|den|svk|aus|gbr|cebl|bul|fra|fra2|sui|cze)-/.test(source.league||'')&&(source.rosterPlayerId||source.nordicPlayerId)){
  const row=window.EuroScoutLeagueRosters?.resolve(source.league,source.rosterPlayerId||source.nordicPlayerId);
  if(source.born&&row?.born&&Number(source.born)!==Number(row.born))return null;
  const id=row?.ids.find(candidate=>directory.byId.has(candidate));
  return id?{id,ids:row.ids,player:directory.byId.get(id),row,officialId:source.rosterPlayerId||source.nordicPlayerId,source:row.profile||row.source}:null;
 }
 const verified=verifiedProfile(source,directory);if(verified)return verified;
 // The BBL feed reused PAOK's provider person code and 1995 bio for Bonn's
 // Foster. Resolve this exact club/name against Bonn's official 2002 profile.
 if(/^dragons-bbl-/.test(source.league||'')&&clean(source.name)==='marcus foster'&&clean(source.teamName)==='telekom baskets bonn'){
  const row=window.EUROSCOUT_BBL_ROSTERS?.roster?.find(r=>r.id==='2004437'&&r.birthDate==='2002-01-06'&&r.teamId==='415');
  if(row){const ids=row.ids.filter(id=>!['eurocup-010386','jbl-31'].includes(id)),id=ids.find(id=>directory.byId.has(id))||ids[0];return{id,ids,player:directory.byId.get(id),row:{...row,country:'United States',role:'Guard',birthDate:row.birthDate},team:teamMatch(source,directory),officialId:'bbl:2004437',source:row.profile};}
  return null; // Wait for the BBL directory instead of adopting PAOK's same-name bio.
 }

 // Both feeds use verified roster names, but the same player can appear under
 // two spellings in the catalogue. Resolve the official aliases before scoring.
 if(/^dragons-(ec|aba)-/.test(source.league||'')&&/^buducnost(?: |$)/.test(clean(source.teamName))){
  const rosterName=value=>clean(String(value||'').replace(/[\u0110\u0111]/g,'d'));
  const known=window.EuroScoutABA?.verifiedBuducnost?.find(row=>
   row.born===Number(source.born||source.birthYear)&&row.names.some(name=>rosterName(name)===rosterName(source.name)));
  if(known){
   const id=known.ids.find(candidate=>directory.byId.has(candidate));
   if(id)return {id,ids:known.ids,player:directory.byId.get(id),team:teamMatch(source,directory)};
  }
 }
 const byId=directory.byId,born=Number(source.born||source.birthYear||0),compatible=row=>!born||!row?.born||Number(row.born)===born;
 if(source.linkedEuroScoutId&&byId.has(source.linkedEuroScoutId)){const player=byId.get(source.linkedEuroScoutId);if(compatible(player)&&abbreviationMatches(source.name,player.name))return{id:player.id,player,team:teamMatch(source,directory)};return null;}
 const team=teamMatch(source,directory),found=new Map();for(const key of nameKeys(source.name))for(const item of directory.nameIndex.get(key)||[])if(abbreviationMatches(source.name,item.name)&&(!born||!item.born||born===item.born))found.set(item.key,item);
 let candidates=[...found.values()];
 const sameTeam=item=>item.teams.some(t=>team&&t.dbKey===team.dbKey||[t.name,...(t.aliases||[])].some(name=>clean(name)===clean(source.teamName)));
 const local=candidates.filter(sameTeam);if(local.length===1)candidates=local;
 // A lone initial is never sufficient when several full identities fit.
 if(candidates.length!==1)return null;const item=candidates[0];if(nameTokens(source.name)[0]?.length===1&&!team&&!item.born)return null;
 const rows=item.rows.filter(Boolean),height=Number(source.height||0);if(height&&rows.some(row=>row.height&&Math.abs(Number(row.height)-height)>5))return null;
 if(source.fibaPlayerId&&rows.some(row=>row.fibaId&&String(row.fibaId)!==String(source.fibaPlayerId)))return null;
 const row={};for(const field of ['name','born','birthDate','height','weight','age','country','nationality','img','role','position','pos']){const value=rows.map(r=>r[field]).find(v=>v!=null&&v!==''&&v!=='Unknown');if(value!=null)row[field]=value;}
 row.name=item.name;const id=item.ids.find(id=>byId.has(id))||item.ids[0];return id?{id,ids:item.ids,player:byId.get(id),row,team}:null;
}
// Matchup may load official rosters after the statistics snapshot is ready.
// Refresh those club links without cloning/reloading the player catalogue.
function refreshRosterClubAliases(){
 if(!feed)return 0;
 const directory=officialDirectory();directory.teams=directory.teams.filter(t=>t.rosterProvider);directory.teamCache=new Map();let changed=0;
 for(const league of feed.leagues||[])if(/2026\D+(?:20)?27/.test(league.meta.season||''))for(const team of league.teams||[]){
  const match=directTeamMatch({team:team.code,teamName:team.name,league:league.meta.id},directory);
  if(!match?.rosterProvider||!league.meta.id.startsWith('dragons-'+match.rosterProvider+'-')||![match.name,...match.aliases].some(alias=>clean(alias)===clean(team.name)))continue;
  const key=league.meta.id+'|'+team.code;if(clubAliases.get(key)!==match.dbKey)changed++;
  clubAliases.set(key,match.dbKey);verifiedClubPairs.set(key,match.dbKey);
 }
 return changed;
}
function supplement(data){
 const extra=window.ESPrivateFixtures;
 return {...data,leagues:[...data.leagues.filter(l=>!l._privateSupplement),...(extra?.statsLeagues()||[]).map(l=>({...l,_privateSupplement:true}))],leagueRosters:[...(data.leagueRosters||[]).filter(p=>!p._privateSupplement),...(extra?.rosterPacks()||[]).map(p=>({...p,_privateSupplement:true}))],_privateVersion:extra?.generated()||''};
}
function connectData(raw,data){
 if(window.EuroScoutBulgarian)Object.assign(data,window.EuroScoutBulgarian.feed(data));
 // Copy the data shell and league arrays so adding private lines cannot leak
 // into the saved core. Player records are read-only here, so cloning millions
 // of nested stat values only delays startup and wastes memory.
 const result={...raw,leagues:(raw.leagues||[]).map(league=>({...league,players:[...(league.players||[])],teams:[...(league.teams||[])]}))};
 if(raw.notes&&typeof raw.notes==='object')result.notes=structuredClone(raw.notes);
 window.EuroScoutPLK?.apply(result,data.plkRosters);
 window.EuroScoutLeagueRosters?.apply(result,[...(data.nordicRosters||[]),...(data.leagueRosters||[]),...(data.officialRosters||[])]);
 const sourceLeagues=[...data.leagues,...(window.EuroScoutLeagueRosters?.statLeagues()||[])];
 const directory=officialDirectory(),resolved=[];links=[];registrations=new Map();clubAliases=new Map();verifiedClubPairs=new Map();
 prepareDirectory(directory,result);
 directory.feedTeams=feedTeamDirectory(data,directory);
 for(const fixture of data.fixtures||[])for(const key of ['home','away','homeTeam','awayTeam','teamA','teamB','a','b']){
  if(usFixtureCompetitions.has(fixture.comp))continue;
  const side=fixture?.[key];if(!side||typeof side==='string'||side.key)continue;const code=side.code??side.id??side.key??side.teamId??side.team,name=side.name??side.teamName??side.clubName??side.label;
  const team=teamMatch({team:code,teamName:name,league:fixture.league_id},directory);if(team?.dbKey)side.key=team.dbKey;
 }
 const ids=new Set(sourceLeagues.map(league=>league.meta.id));
 result.leagues=result.leagues.filter(league=>!ids.has(league.meta.id));
 for(const sourceLeague of sourceLeagues){
  const league=structuredClone(sourceLeague);league.meta={...league.meta,season:league.meta.season||'2026/27',statsSeason:league.meta.statsSeason||'2026/27',privateOwnerFeed:true};
  // Saved games retain provider team IDs. Resolve them to the same verified
  // destination used by manual assignments and official roster registrations.
  if(/2026\D+(?:20)?27/.test(league.meta.season))for(const team of league.teams||[]){
   const match=teamMatch({team:team.code,teamName:team.name,league:league.meta.id},directory);
   if(match?.dbKey&&team.code!=null){const key=league.meta.id+'|'+team.code;clubAliases.set(key,match.dbKey);const registeredIsrael=match.rosterProvider==='isr'&&/^dragons-isr-/.test(league.meta.id)&&[match.name,...match.aliases].some(alias=>clean(alias)===clean(team.name));if(registeredIsrael||directory.feedTeams.official.has(league.meta.id+'|'+clean(team.code)))verifiedClubPairs.set(key,match.dbKey);}
  }
  for(const player of league.players||[]){
   player.league=league.meta.id;player.statsSeason=league.meta.statsSeason;player._dragonsData=true;player._verifiedExternal=true;player._sourceSeason=league.meta.season;
   if(/^dragons-(ita|swe|fin|hun|bnxt|enbl|aba2|den|svk|aus|gbr|cebl|bul|fra|fra2|sui|cze)-/.test(player.league)&&(player.rosterPlayerId||player.nordicPlayerId)){
    player._leagueRosterIdentity=true;
    player._strictIdentity=true;
    player.linkedEuroScoutId=null;
   }
   if(/^dragons-pol-/.test(player.league)&&player.plkPlayerId){
    player._strictIdentity=true;
    player.linkedEuroScoutId=null;
   }
   player._sourceTeamKey=teamMatch(player,directory)?.dbKey||null;
   const identity=resolve(player,directory,result);if(!identity)continue;
   if(identity.id){player.linkedEuroScoutId=identity.id;for(const id of identity.ids||[identity.id])links.push([player.id,id]);resolved.push(player.id);}
   if(identity.officialId){player._sourcePlayerId=identity.officialId;player._identitySource=identity.source;}
   if(identity.team?.dbKey&&/2026\D+(?:20)?27/.test(league.meta.season)){const date=(player.gameLog||[]).map(game=>String(game[0]||'')).sort().at(-1)||'';for(const id of [player.id,...(identity.ids||[identity.id])].filter(Boolean)){const old=registrations.get(id);if(!old||date>old.date)registrations.set(id,{key:identity.team.dbKey,date});}}
   const row=identity.row||{},base=identity.player||{};
   if(player._leagueRosterIdentity){player.jersey=row.number??player.jersey;player.currentRosterSource=row.source;player.currentRosterProfile=row.profile;}
   player.name=row.name||base.name||player.name;player.born=row.born||base.born||player.born;
   player.weight=row.weight||base.weight||player.weight;player.age=row.age??base.age??(player.born?new Date().getFullYear()-Number(player.born):player.age);player.birthDate=row.birthDate||base.birthDate||player.birthDate;
   player.height=row.height||base.height||player.height;player.country=row.nationality||row.country||base.country||player.country;
   player.img=row.img||base.img||player.img;player.role=row.role||row.position||base.role||player.role;player.pos=row.pos||row.position||base.pos||player.pos;
  }
  if(/^dragons-swe-/.test(league.meta.id)&&data.nordicRosters?.some(pack=>pack.id==='sbl')){
   league.players=league.players.filter(p=>p.linkedEuroScoutId);
   league.meta.playerCount=league.players.length;
   league.meta.qualifiedCount=league.players.length;
  }
  // The collector explicitly splits a verified database person into club
  // stints. Preserve that person's links even when no native profile exists.
  const stints=new Map();
  for(const p of league.players||[])if(p.clubStint&&Number.isInteger(p.dragonsPlayerId)){
   if(!stints.has(p.dragonsPlayerId))stints.set(p.dragonsPlayerId,[]);stints.get(p.dragonsPlayerId).push(p);
  }
  for(const rows of stints.values()){
   if(new Set(rows.map(p=>p.born).filter(Boolean)).size>1)continue;
   const fields=['fibaPlayerId','acbPlayerId','nbaPlayerId','espnAthleteId','rosterPlayerId'];
   if(fields.some(field=>new Set(rows.map(p=>p[field]).filter(Boolean)).size>1))continue;
   const latest=rows.find(p=>!p.clubStintHistorical);if(latest)for(const row of rows)if(row!==latest)links.push([row.id,latest.id]);
  }
  result.leagues.push(league);
 }
 // A collector person can have a domestic line and a FIBA line even when the
 // domestic roster omits DOB. Require the same verified club, compatible full
 // name and bio, plus one unambiguous FIBA ID; a reused provider ID alone is not
 // sufficient (the two Marcus Fosters are a known counterexample).
 const fibaTeams=window.EUROSCOUT_FIBA_CLUB_2026?.teams||[],clubIdentity=key=>fibaTeams.find(t=>[t.currentKey,t.key,t.canonicalKey].includes(key))?.key||key;
 const personFeeds=new Map();for(const p of allPlayers(result))if(p._dragonsData&&Number.isInteger(p.dragonsPlayerId)){if(!personFeeds.has(p.dragonsPlayerId))personFeeds.set(p.dragonsPlayerId,[]);personFeeds.get(p.dragonsPlayerId).push(p);}
 for(const group of personFeeds.values()){
  const official=group.filter(p=>p.fibaPlayerId&&p.linkedEuroScoutId),fids=new Set(official.map(p=>String(p.fibaPlayerId)));if(fids.size!==1)continue;
  for(const source of official)for(const other of group){
   if(source===other||!source._sourceTeamKey||clubIdentity(source._sourceTeamKey)!==clubIdentity(other._sourceTeamKey))continue;
   if(nameTokens(source.name).join(' ')!==nameTokens(other.name).join(' ')||window.EuroScoutIdentityBio?.separated(source,other))continue;
   if(source.born&&other.born&&Number(source.born)!==Number(other.born)||source.birthDate&&other.birthDate&&source.birthDate!==other.birthDate||source.height&&other.height&&Math.abs(source.height-other.height)>7)continue;
   links.push([source.id,other.id]);
  }
 }
 feed=data;feed.resolvedPlayers=resolved.length;feed.unresolvedPlayers=sourceLeagues.reduce((n,league)=>n+(league.players||[]).length,0)-resolved.length;
 window.dispatchEvent?.(new Event('euroscout-dragons'));
 return result;
}
let preloadJob=null;
function preload(){
 if(!reader())return Promise.resolve(null);if(feed)return Promise.resolve(feed);if(preloadJob)return preloadJob;
 // The current results and supplemental schedules are independent protected reads.
 preloadJob=Promise.all([(async()=>{const head=await ESAccess.get('dragonsDataState/current');if(!head)return null;const id=ESAccess.field(head,'snapshot');if(!/^[a-f0-9]{32}$/.test(id||''))throw Error('Invalid statistics snapshot pointer.');const data=await (ESAccess.readJSONPayload?ESAccess.readJSONPayload('dragonsDataSnapshots',id):ESAccess.readPayload('dragonsDataSnapshots',id).then(JSON.parse));lastSnapshot=id;return Object.assign(valid(data),{_sourceLabel:'cloud snapshot'});})(),window.ESPrivateFixtures?.refresh()]).then(([data])=>data).catch(error=>{preloadJob=null;problem='Dragons Data could not load. Existing EuroScout data is unchanged.';console.warn(problem,error);return null;});
 return preloadJob;
}
async function apply(raw){
 if(!reader())return raw;
 const data=await preload();if(data)return reader()?connectData(raw,supplement(data)):raw;

 if(window.EUROSCOUT_ESTLAT_ROSTERS){
  const result={...raw,leagues:(raw.leagues||[]).map(league=>({...league,players:[...(league.players||[])],teams:[...(league.teams||[])]}))};
  window.EuroScoutLeagueRosters?.apply(result,[]);
  return result;
 }
 return raw;
}
let refreshJob=null,lastSourceCheck=0,lastSnapshot='';
async function refresh(force=false){
 if(!reader()||typeof STATE==='undefined'||!STATE.data)return false;
 if(refreshJob)return refreshJob;if(!force&&Date.now()-lastSourceCheck<86400000)return false;lastSourceCheck=Date.now();
 refreshJob=(async()=>{const head=await ESAccess.get('dragonsDataState/current');if(!head)return false;const id=ESAccess.field(head,'snapshot');if(!/^[a-f0-9]{32}$/.test(id||''))throw Error('Invalid statistics snapshot pointer.');const changed=await window.ESPrivateFixtures?.refresh(force);if(id===lastSnapshot&&!changed)return false;const data=supplement(id===lastSnapshot&&feed?feed:Object.assign(valid(await (ESAccess.readJSONPayload?ESAccess.readJSONPayload('dragonsDataSnapshots',id):ESAccess.readPayload('dragonsDataSnapshots',id).then(JSON.parse))),{_sourceLabel:'cloud snapshot'}));if(!reader())return false;lastSnapshot=id;if(data.generated&&data.generated===feed?.generated&&data._privateVersion===feed?._privateVersion)return false;const rostersChanged=data.officialRosters?.map(p=>p.checked).join('|')!==feed?.officialRosters?.map(p=>p.checked).join('|')||data.plkRosters?.checked!==feed?.plkRosters?.checked||data.nordicRosters?.map(p=>p.checked).join('|')!==feed?.nordicRosters?.map(p=>p.checked).join('|')||data.leagueRosters?.map(p=>p.checked).join('|')!==feed?.leagueRosters?.map(p=>p.checked).join('|');const previousClubPairs=JSON.stringify([...verifiedClubPairs]);STATE.data=connectData(STATE.data,data);if(rostersChanged||previousClubPairs!==JSON.stringify([...verifiedClubPairs])){DBTEAM_LIST=null;DBTEAM_BYKEY=null;CLUBS=null;CLUB_BY_TEAMKEY=null;DOM27=null;NEXTCOMP=null;PLAYER_BY_NAME=null;}STATE._idx=null;seasonPoolCache=null;rebuildLinks();applyOverrides();finish(STATE.data);return true;})();try{return await refreshJob;}finally{refreshJob=null;}
}
// Small, authenticated projections for the Hub's visible NCAA page. Use sport-
// scoped ESPN IDs directly, never the generic name matcher or a private report.
function ncaaStats(ids,season){
 if(!reader())throw Error('Open statistics through DragonsHub.');
 if(!feed)throw Error('Current statistics have not loaded.');
 const wanted=new Set(ids),rows=new Map(ids.map(id=>[id,[]]));
 for(const l of feed.leagues||[])if(l.meta.dragonsCompetition==='NCAA'&&l.meta.season===season)for(const p of l.players||[]){
  const id=String(p.espnAthleteId||'');if(!wanted.has(id)||p.espnSport!=='mens_college_basketball'||!(p.g>0))continue;
  rows.get(id).push({team:p.teamName,season,gp:p.g,ppg:p.ppg,rpg:p.rpg,apg:p.apg});
 }
 return ids.map(id=>({id,espnId:id,status:rows.get(id).length?'ok':'unavailable',lines:rows.get(id)}));
}
function key(player){const ids=[player.id,player.linkedEuroScoutId,...(player._grp||[]).map(p=>p.id)].filter(Boolean);return ids.map(id=>registrations.get(id)).filter(Boolean).sort((a,b)=>b.date.localeCompare(a.date))[0]?.key||null;}
function link(unite){for(const [left,right] of links)unite(left,right);}
function renderBadge(){
 if(!reader())return;
 const badge=document.createElement('div');badge.id='dragonsDataStatus';badge.setAttribute('role','status');badge.style.cssText='padding:8px 16px;background:#edf8ee;color:#23462b;font:13px system-ui;display:flex;align-items:center;gap:10px;flex-wrap:wrap';
 const message=feed?'Dragons Data · '+(feed._sourceLabel||'private feed')+' · updated '+new Date(feed.generated).toLocaleString()+' · '+feed.resolvedPlayers+' player lines linked.':problem||'Dragons Data is not synced yet.';
 badge.innerHTML='<span style="flex:1">'+message+'</span><a href="http://127.0.0.1:8767/" target="_blank" rel="noopener" style="color:#176d3a">Update stats ↗</a><a href="http://127.0.0.1:8767/firebase" target="_blank" rel="noopener" style="color:#176d3a">Cloud sync ↗</a>';
 document.getElementById('dragonsDataStatus')?.remove();
 const header=document.querySelector('header'),app=document.getElementById('app');if(header)header.after(badge);else if(app)app.before(badge);
}
function finish(raw){
 if(!reader())return;
 for(const league of raw.leagues||[])if(league.meta.privateOwnerFeed)for(const player of league.players||[])for(const [key,value] of Object.entries(player.dragonsTotals||{}))player['t_'+({p3m:'f3m',p3a:'f3a'}[key]||key)]=value;
 for(const league of raw.leagues||[])for(const player of league.players||[])if(player.statisticsCoverage?.partial)for(const key of ['astto','ts','efg','ftr','r3a','pps','pts40','reb40','ast40','stl40','blk40','tov40'])player[key]=null;
 renderBadge();
}
window.EuroScoutDragons={apply,preload,refresh,ncaaStats,generated:()=>feed?.statsGenerated||feed?.generated||'',link,key,clubKey:k=>clubAliases.get(k)||null,clubPairs:()=>[...verifiedClubPairs],recordLinks:()=>links.filter(([source])=>source.startsWith('dragons-')),finish,connectData,refreshRosterClubAliases,resolve,fetchLocal,fixtures(){return reader()&&feed?feed.fixtures:[];},active(){return !!(reader()&&feed);}};
})();
