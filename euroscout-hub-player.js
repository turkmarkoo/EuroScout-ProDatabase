/* Explicit, acknowledged player navigation from the authorized Hub frame. */
(function(){'use strict';
const HUB='https://dragonshub.mtscouting.com';let pending=null,interactiveRequested=false;
function activateWorkspace(){if(!interactiveRequested||!window.ESAccess?.internal)return;if(window.ESScoutingSourceMode){window.ESScoutingSourceMode=false;document.documentElement.classList.remove('scouting-source-mode');}}
function matches(id){if(typeof CURRENT==='undefined'||!DRAWER_OPEN)return false;const p=player(CURRENT);return !!p&&[p.id,...(p._grp||[]).map(x=>x.id)].includes(id);}
function acknowledge(){if(!pending||!matches(pending.id))return;const target=pending;pending=null;if(target.edit&&Store.canEdit())window.EuroScoutEditPlayerV2?.open(CURRENT);parent.postMessage({type:'euroscout:player-opened',id:target.id,requestId:target.requestId},HUB);}
function open(){
 if(!pending||!window.EuroScoutPlayerRoutesReady||!window.ESAccess?.internal)return;
 activateWorkspace();
 if(location.hash!=='#p='+encodeURIComponent(pending.id)){parent.postMessage({type:'euroscout:player-cancelled',id:pending.id,requestId:pending.requestId},HUB);pending=null;return;}
 acknowledge();if(!pending)return;
 openFromHash(location.hash,true);acknowledge();
}
window.addEventListener('message',e=>{
 const m=e.data;
 if(parent===window||e.source!==parent||e.origin!==HUB||m?.type!=='hub:player-open'||typeof m.id!=='string'||!/^[a-zA-Z0-9_.:-]{1,160}$/.test(m.id)||typeof m.requestId!=='string'||m.requestId.length>80)return;
 // A new Hub request starts at its source list, not a previously parked local profile.
 if(typeof PROFILE_RETURN!=='undefined')PROFILE_RETURN=null;if(typeof PROF_HIST!=='undefined')PROF_HIST=[];
 interactiveRequested=true;pending={id:m.id,edit:m.edit===true,requestId:m.requestId};
 // Do not navigate/reload the document or add intermediate browser history.
 history.replaceState(null,'',location.pathname+location.search+'#p='+encodeURIComponent(m.id));
 open();
});
window.addEventListener('message',e=>{if(e.source!==parent||e.origin!==HUB||e.data?.type!=='hub:workspace-visibility'||typeof e.data.visible!=='boolean')return;window.ESHubParked=!e.data.visible;if(e.data.visible){interactiveRequested=true;activateWorkspace();}});
window.addEventListener('message',e=>{if(e.source!==parent||e.origin!==HUB||e.data?.type!=='hub:database-open'||!window.ESAccess?.internal||typeof e.data.hash!=='string'||e.data.hash.length>2000||e.data.hash&&!/^#(?:matchup|view=|compare=)/.test(e.data.hash))return;pending=null;history.replaceState(null,'',location.pathname+location.search+e.data.hash);if(!e.data.hash){if(DRAWER_OPEN)closeDrawer();STATE.view='players';render();}else openFromHash(e.data.hash,true);});
window.addEventListener('euroscout:profile-fields-updated',()=>{if(parent===window||!window.ESAccess?.internal||!CURRENT)return;try{parent.postMessage({type:'euroscout:scouting-profile-updated',player:ESScoutingSource.facts(CURRENT,'2026/27')},HUB);}catch{}});
window.addEventListener('euroscout:routes-ready',()=>{activateWorkspace();open();});
window.addEventListener('euroscout:browse-ready',open);
window.addEventListener('euroscout:catalogue-ready',open);
window.addEventListener('euroscout:profile-opened',acknowledge);
// Player links in an embedded profile reuse the authenticated document, even
// if the link was copied with a standalone URL or target="_blank".
document.addEventListener('click',e=>{
 if(!HUB_EMBED||!window.ESAccess?.internal||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 const a=e.target.closest('a[href]');if(!a)return;let u;try{u=new URL(a.href,location.href);}catch{return;}
 if(u.origin!==location.origin||!/^#p=[a-zA-Z0-9_.:%-]+$/.test(u.hash))return;
 e.preventDefault();e.stopImmediatePropagation();history.replaceState(null,'',location.pathname+location.search+u.hash);openFromHash(u.hash,true);
},true);
})();
