/* Firebase-authorized access. Internal payloads are never shipped with the public site. */
(function(){'use strict';
const PROJECT='dragons-hub-65b1c',KEY='AIzaSyCrxdwD3-tVOUDkY-Cuqi3C7lCrWB_52Hw',HUB='https://dragonshub.mtscouting.com',BASE='https://firestore.googleapis.com/v1/projects/'+PROJECT+'/databases/(default)/documents',OWNER='markoturk.scouting@gmail.com';
const nonce=crypto.randomUUID(),embedded=parent!==window;let token='',refreshToken='',expires=0,version=null,seedSnapshot=null,saveQueue=Promise.resolve(),resolving=false,settled=false;
let resolveReady;const ready=new Promise(r=>resolveReady=r);
const api=window.ESAccess={ready,internal:false,owner:false,user:null,state:null,error:'',seedReady:Promise.resolve(null),saveState,request,readPayload,readJSONPayload,writePayload,commit,field,get,authenticate};
function finish(){if(!settled){settled=true;resolveReady(api);}}
function badge(){let el=document.getElementById('esAccessBadge');if(!el){el=document.createElement('span');el.id='esAccessBadge';el.style.cssText='position:fixed;right:12px;bottom:12px;z-index:10001;padding:5px 10px;border:1px solid #87978f;border-radius:20px;background:#f4f8f6;color:#21483b;font:12px system-ui';document.body.append(el);}if(window.ESCloudSync?.statusDock){el.removeAttribute('style');window.ESCloudSync.statusDock().appendChild(el);}el.textContent=api.internal?'● Internal':'🔒 External View';el.title=api.internal?'Access checked against DragonsHub permissions in Firebase.':'No internal data is available in this view.';}
function lock(message){api.internal=false;api.owner=false;api.error=message;token='';api.state=null;badge();if(settled)location.reload();else finish();}
async function currentToken(){if(token&&Date.now()<expires-60000)return token;if(refreshToken){const r=await fetch('https://securetoken.googleapis.com/v1/token?key='+KEY,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'refresh_token',refresh_token:refreshToken})});if(!r.ok)throw Error('Session expired. Reopen EuroScout in DragonsHub.');const j=await r.json();token=j.id_token;refreshToken=j.refresh_token;expires=Date.now()+Number(j.expires_in)*1000;return token;}throw Error('Session expired. Reopen EuroScout in DragonsHub.');}
api.authorizedFetch=async(url,options={})=>{const target=new URL(url,location.href),base=new URL(window.EUROSCOUT_CONFIG?.statsEndpoint||location.origin,location.href);if(target.protocol!=='https:'||target.origin!==base.origin||!target.pathname.startsWith(base.pathname.replace(/\/$/,'')+'/')||options.method&&options.method!=='GET')throw Error('Invalid statistics request');if(!api.internal)throw Error('Open statistics through DragonsHub');return fetch(url,{...options,headers:{...options.headers,Authorization:'Bearer '+await currentToken()}});};
api.ensureWorkspace=async()=>{if(api.state)return api.state;const head=await get('euroscoutState/current');if(!head)throw Error('Private workspace is unavailable');const snapshot=await hydrate(await readJSONPayload('euroscoutSnapshots',field(head,'snapshot')),true);version=head.updateTime;api.state=snapshot;return snapshot;};
async function request(path,options={}){const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),15000);try{const r=await fetch(BASE+path,{...options,signal:ctl.signal,cache:'no-store',headers:{...options.headers,Authorization:'Bearer '+await currentToken(),'Content-Type':'application/json'}});if(!r.ok&&!(r.status===404&&(!options.method||options.method==='GET'))){let body='',detail='';try{body=await r.clone().text();const parsed=body?JSON.parse(body):null;detail=parsed?.error?.message||parsed?.message||body;}catch(e){detail=body;}detail=String(detail||'').trim();const message=detail||('Cloud request failed ('+r.status+').');const error=Error(message);error.status=r.status;error.responseBody=body;console.error('EuroScout cloud request failed',{path,method:options.method||'GET',status:r.status,response:body});if(r.status===401||r.status===403){lock('Firebase denied access. Your account must be active and approved.');throw Error(detail||'Access denied.');}throw error;}return r;}catch(e){if(e?.name==='AbortError')throw Error('Cloud request timed out. Check your connection and try again.');throw e;}finally{clearTimeout(timer);}}
async function get(path){const r=await request('/'+path);return r.status===404?null:r.json();}
function field(doc,key){return doc?.fields?.[key]?.stringValue;}
async function commit(path,fields,condition){const w={update:{name:'projects/'+PROJECT+'/databases/(default)/documents/'+path,fields:Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,{stringValue:String(v)}]))}};if(condition)w.currentDocument=condition;return request(':commit',{method:'POST',body:JSON.stringify({writes:[w]})});}
function esHeap(){try{const m=performance.memory;return m?Math.round(m.usedJSHeapSize/1048576)+'/'+Math.round(m.jsHeapSizeLimit/1048576)+' MB':'heap n/a';}catch(e){return 'heap n/a';}}
function esLog(m){try{console.log('[ES-probe] '+m+'  ['+esHeap()+']');}catch(e){}}
async function digest(bytes){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');}
async function payloadBytes(root,id){const meta=await get(root+'/'+id),count=Number(field(meta,'chunks'));if(!meta||!Number.isInteger(count)||count<1||count>300)throw Error('Private data setup is incomplete.');const chunks=new Array(count);for(let i=0;i<count;i+=18)await Promise.all(Array.from({length:Math.min(18,count-i)},async(_,j)=>{const doc=await get(root+'/'+id+'/chunks/'+(i+j));if(!doc)throw Error('Protected data chunk missing.');chunks[i+j]=Uint8Array.from(atob(field(doc,'content')),x=>x.charCodeAt(0));}));const bytes=new Uint8Array(chunks.reduce((n,x)=>n+x.length,0));let pos=0;for(let i=0;i<chunks.length;i++){bytes.set(chunks[i],pos);pos+=chunks[i].length;chunks[i]=null;}esLog('payload '+root+'/'+id+': '+count+' chunks, '+(bytes.length/1048576).toFixed(1)+' MB compressed');if(await digest(bytes)!==field(meta,'sha256'))throw Error('Protected data integrity check failed.');return bytes;}
async function readPayload(root,id){const bytes=await payloadBytes(root,id);return new TextDecoder().decode(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());}
async function readJSONPayload(root,id){
 if(typeof Worker!=='function')return JSON.parse(await readPayload(root,id));
 const bytes=await payloadBytes(root,id);
 return decodeJSON(bytes,true);
}
api.readResponseJSON=async response=>typeof Worker==='function'?decodeJSON(new Uint8Array(await response.arrayBuffer()),false):response.json();
/* Decode one payload at a time. Each decode holds a full copy of the database, so
   two or three running together exhaust the renderer; the queue trades a little time
   for a peak the tab survives. */
let decodeChain=Promise.resolve();
function decodeJSON(bytes,gzip){
 const run=()=>new Promise((resolve,reject)=>{
  const worker=new Worker('euroscout-payload-worker.js?v=20261231-low-memory-decode');
  let done=false;
  const stop=()=>{if(done)return false;done=true;clearTimeout(timer);worker.terminate();return true;};
  const finish=(error,value)=>{if(stop())error?reject(error):resolve(value);};
  const timer=setTimeout(()=>finish(Error('Protected data decoding timed out. Retry the database.')),30000);
  worker.onmessage=e=>{
   if(e.data?.error)return finish(Error(e.data.error));
   const buffer=e.data?.buffer;
   if(!(buffer instanceof ArrayBuffer))return finish(Error('Protected data could not be decoded. Retry the database.'));
   /* terminate first: the worker's copy is freed before the parse allocates ours */
   if(!stop())return;
   esLog('decompressed to '+(buffer.byteLength/1048576).toFixed(1)+' MB of JSON; decoding to text now');
   try{const text=new TextDecoder().decode(new Uint8Array(buffer));esLog('text ready ('+text.length+' chars); parsing now');const value=JSON.parse(text);esLog('parsed OK');resolve(value);}
   catch(error){reject(Error('Protected data could not be decoded. Retry the database.'));}
  };
  worker.onerror=()=>finish(Error('Protected data could not be decoded. Retry the database.'));
  worker.postMessage({bytes:bytes.buffer,gzip},[bytes.buffer]);
 });
 const next=decodeChain.then(run,run);
 decodeChain=next.then(()=>{},()=>{});
 return next;
}

async function writePayload(root,id,data){const bytes=new Uint8Array(await new Response(new Blob([JSON.stringify(data)]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()),size=300000,count=Math.max(1,Math.ceil(bytes.length/size));for(let i=0;i<count;i++){const part=bytes.subarray(i*size,(i+1)*size);let text='';for(let k=0;k<part.length;k+=8192)text+=String.fromCharCode(...part.subarray(k,k+8192));await commit(root+'/'+id+'/chunks/'+i,{content:btoa(text)},{exists:false});}await commit(root+'/'+id,{chunks:count,sha256:await digest(bytes)},{exists:false});}
async function hydrate(snapshot,lazySeed=false){
 if(snapshot.schema!==1||!snapshot.records||!snapshot.appData)throw Error('Invalid private snapshot.');
 if(snapshot.seedSnapshot){
  const previous=seedSnapshot;seedSnapshot=snapshot.seedSnapshot;
  const load=async()=>{if(previous===snapshot.seedSnapshot&&api.state?.seedSnapshot===previous&&api.state.core&&api.state.seeds)return {schema:1,core:api.state.core,seeds:api.state.seeds};const seed=await readJSONPayload('euroscoutSnapshots',snapshot.seedSnapshot);if(seed.schema!==1||!seed.seeds||!seed.core)throw Error('Invalid private seed snapshot.');return seed;};
  if(lazySeed){
   const ref=snapshot.seedSnapshot;
   api.seedReady=load().then(seed=>{if(api.state&&api.state.seedSnapshot===ref)api.state={...api.state,seeds:seed.seeds,core:seed.core};window.dispatchEvent(new CustomEvent('es-seed-ready',{detail:seed}));return seed;});
   return snapshot;
  }
  const seed=await load();api.seedReady=Promise.resolve(seed);
  return {...snapshot,seeds:seed.seeds,core:seed.core};
 }
 seedSnapshot=null;api.seedReady=Promise.resolve(null);return snapshot;
}
api.refresh=async()=>{
 if(!api.internal)return false;
 await saveQueue.catch(()=>{});
 const head=await get('euroscoutState/current');
 if(!head)throw Error('EuroScout private data migration is not complete.');
 if(head.updateTime===version)return false;
 const snapshot=await hydrate(await readJSONPayload('euroscoutSnapshots',field(head,'snapshot')));
 api.state=snapshot;version=head.updateTime;return true;
};
function saveState(next,{force=false}={}){
 saveQueue=saveQueue.catch(()=>{}).then(async()=>{
  if(!api.owner){const error=Error('Only an authorized administrator can save.');error.status=403;throw error;}
  // Identical requests need no new immutable snapshot or head write.
  if(!force&&JSON.stringify(next.records)===JSON.stringify(api.state?.records)&&JSON.stringify(next.appData)===JSON.stringify(api.state?.appData))return true;
  if(!seedSnapshot&&(next.seeds||next.core)){
   const newSeed=crypto.randomUUID();
   await writePayload('euroscoutSnapshots',newSeed,{schema:1,seeds:next.seeds||{},core:next.core||{}});seedSnapshot=newSeed;
  }
  const id=crypto.randomUUID(),stored={...next};
  if(seedSnapshot){stored.seedSnapshot=seedSnapshot;delete stored.seeds;delete stored.core;}
  await writePayload('euroscoutSnapshots',id,stored);
  // The response carries the committed version. An additional head read could
  // race with another device and incorrectly report an already committed save.
  const response=await commit('euroscoutState/current',{snapshot:id},version?{updateTime:version}:{exists:false});
  const result=await response.json(),confirmed=result.writeResults?.[0]?.updateTime;
  if(!confirmed)throw Error('Cloud confirmation unavailable. Pending edits remain on this device.');
  version=confirmed;api.state={...api.state,...next,...(seedSnapshot?{seedSnapshot}:{})};return true;
 });return saveQueue;
}
async function authenticate(){if(resolving)return;resolving=true;try{const r=await fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key='+KEY,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken:token})});if(!r.ok)throw Error('Your DragonsHub session expired.');const u=(await r.json()).users?.[0];if(!u)throw Error('Session unavailable.');const doc=await get('users/'+u.localId),role=field(doc,'role');if(!doc||doc.fields?.active?.booleanValue===false||!['admin','front_office','pro_coach','viewer','coach','scout'].includes(role))throw Error('Your DragonsHub role does not grant internal EuroScout access.');if(api.internal&&api.user?.uid===u.localId){api.owner=role==='admin';await get('euroscoutState/current');badge();window.dispatchEvent(new Event('es-access-role'));return;}api.owner=role==='admin';api.user={email:u.email,uid:u.localId};
if(window.ES_QUERY_MODE){api.internal=true;finish();badge();return;}
if(window.ES_MIGRATION){if(!api.owner||u.email.toLowerCase()!==OWNER)throw Error('Only the owner can migrate data.');api.internal=true;finish();badge();window.dispatchEvent(new Event('euroscout-authenticated'));return;}
const head=await get('euroscoutState/current');if(!head)throw Error('EuroScout private data migration is not complete.');const snapshot=await hydrate(await readJSONPayload('euroscoutSnapshots',field(head,'snapshot')),true);if(snapshot.schema!==1||!snapshot.records||!snapshot.appData)throw Error('Invalid private snapshot.');version=head.updateTime;api.state=snapshot;api.internal=true;badge();if(settled)location.reload();else finish();
}catch(e){if(api.internal){lock(e.message);return;}api.error=e.message;api.internal=false;badge();finish();if(window.ES_MIGRATION)window.dispatchEvent(new CustomEvent('euroscout-auth-error',{detail:e.message}));}finally{resolving=false;}}
window.addEventListener('message',e=>{if(!embedded||e.origin!==HUB||e.source!==parent||e.data?.nonce!==nonce)return;if(e.data.type==='euroscout:session'&&typeof e.data.token==='string'){token=e.data.token;expires=Date.now()+3500000;authenticate();}if(e.data.type==='euroscout:denied')lock('DragonsHub access ended or is not authorized.');});
api.signIn=async(email,password)=>{const r=await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key='+KEY,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password,returnSecureToken:true})});if(!r.ok)throw Error('Sign-in failed. Use your DragonsHub account.');const j=await r.json();token=j.idToken;refreshToken=j.refreshToken;expires=Date.now()+Number(j.expiresIn)*1000;await authenticate();};
api.external=raw=>{document.getElementById('tabs')?.remove();document.getElementById('authgate')?.classList.add('hidden');document.querySelector('header')?.remove();const app=document.getElementById('app');const id=decodeURIComponent((/^#p=(.*)$/.exec(location.hash)||[])[1]||''),p=(raw?.leagues||[]).flatMap(l=>l.players||[]).find(p=>p.id===id),escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));app.innerHTML='<section style="max-width:680px;margin:50px auto;padding:24px"><h1>'+escape(p?.name||'EuroScout')+'</h1>'+(p?'<p>'+escape([p.pos||p.role,p.height&&p.height+' cm',p.teamName].filter(Boolean).join(' · '))+'</p><p>'+escape(p.ppg??'—')+' PTS · '+escape(p.rpg??'—')+' REB · '+escape(p.apg??'—')+' AST</p>':'')+'<p>External view · Internal scouting and market information require approved DragonsHub access.</p><p role="status">'+escape(api.error)+'</p><a href="'+HUB+'">Open DragonsHub →</a></section>';badge();};
if(embedded){parent.postMessage({type:'euroscout:ready',nonce},HUB);setInterval(()=>parent.postMessage({type:'euroscout:ready',nonce},HUB),15*60*1000);setTimeout(()=>{if(!settled&&!resolving&&!token){api.error='DragonsHub sign-in handoff timed out. Reopen Pro Database from the hub.';finish();}},12000);}else finish();
})();

