'use strict';
const $=id=>document.getElementById(id);
const labels={ritual:'रस्में · Rituals',faith:'आस्था · Faith',music:'लोकगीत · Music',story:'कथाएँ · Stories',culture:'संस्कृति · Culture'};
const art={ritual:['❋','#9f4b39'],faith:['ॐ','#89562c'],music:['♫','#69342c'],story:['✦','#935c3b'],culture:['❈','#a66d4e']};
let catalog=[],filter='all',limit=6,profile={instagram:'https://www.instagram.com/hemlata_ri_duniya/'};
function views(n){return n>=1000?(n/1000).toLocaleString('en-IN',{maximumFractionDigits:1})+'K':n.toLocaleString('en-IN')}
function el(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e}
function safeLink(url){try{const u=new URL(url);return u.protocol==='https:'&&['www.instagram.com','instagram.com','www.youtube.com','youtube.com','youtu.be'].includes(u.hostname)?u.href:null}catch{return null}}
function card(item){const a=el('article','story-card'),cover=el('div','cover');cover.style.setProperty('--cover',art[item.category][1]);cover.append(el('span','symbol',art[item.category][0]),el('span','view',views(item.views)+' views'));if(item.image){const img=el('img');img.src=item.image;img.alt='';img.loading='lazy';img.decoding='async';img.onerror=()=>img.remove();img.onload=()=>cover.classList.add('has-thumbnail');cover.append(img)}cover.onclick=()=>detail(item);cover.style.cursor='pointer';const body=el('div','card-body');body.append(el('span','tag',labels[item.category]),el('h3','',item.title),el('p','',item.description));const b=el('button','story-open','Explore story');b.type='button';b.append(el('span','','↗'));b.onclick=()=>detail(item);body.append(b);a.append(cover,body);return a}
function detail(item){const d=$('detail'),c=$('detail-content');c.replaceChildren(el('span','tag',labels[item.category]),el('h2','detail-title',item.title),el('p','',item.description),el('p','','Instagram views at snapshot: '+views(item.views)));const direct=safeLink(item.url),link=el('a','button primary',direct?'Watch reel ↗':'Browse on Instagram ↗');link.href=direct||profile.instagram;link.target='_blank';link.rel='noopener';if(!direct)c.append(el('p','detail-note','Individual reel link is not available in this collection yet. Visit the Instagram profile to find the video.'));c.append(link);if(typeof d.showModal==='function')d.showModal();else d.setAttribute('open','');}
function render(){const q=$('search').value.trim().toLowerCase();let list=catalog.filter(x=>(filter==='all'||x.category===filter)&&[x.title,x.description,x.keywords,labels[x.category]].join(' ').toLowerCase().includes(q));const sort=$('sort').value;if(sort==='popular')list.sort((a,b)=>b.views-a.views);if(sort==='title')list.sort((a,b)=>a.title.localeCompare(b.title,'hi'));$('result-count').textContent=list.length+' stories found';$('cards').replaceChildren(...list.slice(0,limit).map(card));if(!list.length)$('cards').append(el('div','empty','No matching stories. Try another search.'));$('more').hidden=list.length<=limit;}
function setFilter(value){filter=value;limit=6;document.querySelectorAll('#filters button').forEach(b=>{const active=b.dataset.filter===value;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))});render()}
$('filters').addEventListener('click',e=>{const b=e.target.closest('button[data-filter]');if(b)setFilter(b.dataset.filter)});
$('search').addEventListener('input',()=>{limit=6;render()});$('sort').addEventListener('change',()=>{limit=6;render()});$('more').onclick=()=>{limit+=6;render()};$('music-filter').onclick=()=>{ $('search').value='';setFilter('music');$('stories').scrollIntoView({behavior:'smooth'})};
$('menu').onclick=()=>{const open=$('nav').classList.toggle('open');$('menu').setAttribute('aria-expanded',String(open))};$('nav').addEventListener('click',e=>{if(e.target.closest('a')){$('nav').classList.remove('open');$('menu').setAttribute('aria-expanded','false')}});
const dialog=$('detail');function close(){if(typeof dialog.close==='function')dialog.close();else dialog.removeAttribute('open')}dialog.querySelector('.close').onclick=close;dialog.addEventListener('click',e=>{if(e.target===dialog)close()});
$('share').onclick=async()=>{const url=location.origin+location.pathname;try{if(navigator.share){await navigator.share({title:'Hemlata Ri Duniya',url});return}if(navigator.clipboard){await navigator.clipboard.writeText(url);$('share-status').textContent='Website link copied.';return}}catch(e){if(e.name==='AbortError')return}$('share-status').textContent=url};
fetch('content.json?v=5').then(r=>{if(!r.ok)throw Error('Catalog unavailable');return r.json()}).then(d=>{catalog=d.items;profile=d.profile;render();[7,6,3].forEach((id,i)=>{const item=catalog.find(x=>x.id===id);if(!item)return;const b=el('button','series-card');b.type='button';b.append(el('span','ep','EPISODE 0'+(i+1)),el('strong','',item.title),el('small','',views(item.views)+' views · Explore episode'));if(item.image){const img=el('img','series-thumb');img.src=item.image;img.alt=item.title;img.loading='lazy';img.onerror=()=>img.remove();b.insertBefore(img,b.children[1]);}b.onclick=()=>detail(item);$('series-grid').append(b)})}).catch(()=>{$('result-count').textContent='Could not load the collection. Please refresh or visit Instagram.'});

// Fetch only the approved public follower snapshot; never access a Meta token.
(function syncInstagramFollowers(){
 const count=document.getElementById('instagram-followers'),posts=document.getElementById('instagram-posts'),note=document.getElementById('instagram-sync-note'),live=document.getElementById('instagram-live-indicator');
 if(!count||!note)return;
 let busy=false,lastCount=null,lastUpdated=null,frame=0;
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 function status(isLive){
  if(!live)return;
  live.textContent=isLive?'Live':'Saved';
  live.classList.toggle('is-live',isLive);
  live.title=isLive?'Near real-time via Instagram; refreshed up to once a minute':'Last verified value; live refresh unavailable';
 }
 function display(n){
  if(n===lastCount)return;
  cancelAnimationFrame(frame);
  const before=lastCount;lastCount=n;
  if(before===null||reduced.matches){count.textContent=n.toLocaleString('en-IN');return;}
  const begin=performance.now();
  function step(t){const p=Math.min(1,(t-begin)/500);count.textContent=Math.round(before+(n-before)*(1-Math.pow(1-p,3))).toLocaleString('en-IN');if(p<1)frame=requestAnimationFrame(step);}
  frame=requestAnimationFrame(step);
 }
 async function refresh(){
  if(busy||document.hidden)return;busy=true;
  try{
   const response=await fetch('https://vfyfznyodayjbrfvfwbm.supabase.co/functions/v1/public-instagram-stats',{signal:AbortSignal.timeout(30000),credentials:'omit',cache:'no-store'});
   if(!response.ok)throw Error('Unavailable');
   const data=await response.json(),updated=new Date(data.updated_at);
   if(data.username!=='hemlata_ri_duniya'||data.source!=='meta'||!Number.isSafeInteger(data.followers)||data.followers<0||!Number.isFinite(updated.getTime()))throw Error('Invalid snapshot');
   if(lastUpdated&&updated<lastUpdated)return;
   lastUpdated=updated;display(data.followers);
   const hasPosts=Number.isSafeInteger(data.posts)&&data.posts>=0;
   if(posts&&hasPosts)posts.textContent=data.posts.toLocaleString('en-IN');
   const isLive=data.live===true&&Date.now()-updated.getTime()<120000;
   status(isLive);
   const stamp=updated.toLocaleString('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',hour:'numeric',minute:'2-digit',second:'2-digit'});
   note.textContent=(isLive?'Instagram updated · ':'Last verified Instagram count · ')+stamp+' IST'+(hasPosts?'':' · Posts from saved count');
  }catch(_){
   status(false);note.textContent=lastUpdated?'Refresh unavailable · Last verified '+lastUpdated.toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})+' IST':'Followers and posts shown from previous snapshot.';
  }finally{busy=false;}
 }
 void refresh();setInterval(refresh,30000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)void refresh();});
})();

// Sum only a complete set of valid, unique synced reel counts.
function reelViewTotal(rows){
 if(!Array.isArray(rows)||!rows.length)return null;
 const seen=new Set();let total=0;
 for(const r of rows){
  if(typeof r?.permalink!=='string'||!Number.isSafeInteger(r.views)||r.views<0)return null;
  const key=r.permalink.replace(/\/$/,'').replace(/\/reels?\//,'/reel/');
  if(seen.has(key))return null;seen.add(key);
  total+=r.views;if(!Number.isSafeInteger(total))return null;
 }
 return total;
}
function compactReelTotal(n){
 if(n>=1000000)return (Math.floor(n/10000)/100).toLocaleString('en-IN',{maximumFractionDigits:2})+'M'+(n%10000?'+':'');
 if(n>=1000)return (Math.floor(n/100)/10).toLocaleString('en-IN',{maximumFractionDigits:1})+'K'+(n%100?'+':'');
 return n.toLocaleString('en-IN');
}
function updateProfileReelViews(rows,syncedAt){
 const count=$('instagram-total-views'),note=$('instagram-views-note');
 if(!count||!note)return;
 const total=reelViewTotal(rows);
 const time=new Date(syncedAt);
 if(total===null||!syncedAt||!Number.isFinite(time.getTime())){
  note.textContent='Reel views from saved snapshot · 24 reels';return;
 }
 count.textContent=compactReelTotal(total);
 count.title=total.toLocaleString('en-IN')+' views across '+rows.length+' synced reels';
 count.setAttribute('aria-label',count.title);
 note.textContent='Reel views synced · '+rows.length+' reels · '+time.toLocaleString('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})+' IST';
}

// Prefer the Instagram catalogue with the original curated gallery as fallback.
let liveReelsReady=false,reelModeChosen=false;
function showReelMode(mode,manual=false){
 const live=$('instagram-live'),saved=$('saved-reels'),liveButton=$('show-live-reels'),savedButton=$('show-saved-reels');
 if(!live||!saved||!liveButton||!savedButton)return;
 if(manual)reelModeChosen=true;
 const useLive=mode==='live'&&liveReelsReady;
 live.hidden=!useLive;saved.hidden=useLive;
 liveButton.setAttribute('aria-pressed',String(useLive));savedButton.setAttribute('aria-pressed',String(!useLive));
}
$('show-live-reels')?.addEventListener('click',()=>showReelMode('live',true));
$('show-saved-reels')?.addEventListener('click',()=>showReelMode('saved',true));
$('filters')?.addEventListener('click',e=>{if(e.target.closest('[data-filter]'))showReelMode('saved',true)});
(async function loadPublicReels(){
 const section=$('instagram-live'),cards=$('live-reels-cards'),sort=$('live-reels-sort'),more=$('live-reels-more'),note=$('live-reels-note'),modeNote=$('reel-mode-note'),liveButton=$('show-live-reels');
 if(!section||!cards||!sort||!more||!note||!modeNote||!liveButton)return;
 const syncButton=$('live-reels-sync'),syncStatus=$('live-reels-sync-status');
 let rows=[],limit=9;
 const known=n=>Number.isSafeInteger(n)&&n>=0;
 const timestamp=s=>Number.isFinite(Date.parse(s))?Date.parse(s):0;
 const cleanLink=s=>typeof s==='string'&&/^https:\/\/(?:www\.)?instagram\.com\/(?:reel|reels|p)\/[A-Za-z0-9_-]+\/?$/.test(s);
 const coverUrl=s=>{try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password&&/(^|\.)(cdninstagram\.com|fbcdn\.net)$/.test(u.hostname)?u.href:null}catch(_){return null}};
 function showReels(){
  const list=rows.slice().sort((a,b)=>sort.value==='recent'?timestamp(b.posted_at)-timestamp(a.posted_at):(known(b.views)?b.views:-1)-(known(a.views)?a.views:-1)||timestamp(b.posted_at)-timestamp(a.posted_at));
  let failed=0,loaded=0,expected=Math.min(limit,list.length);
  function coverFailed(){failed++;if(failed===expected&&!loaded&&!reelModeChosen){modeNote.textContent='Instagram covers could not load · Showing saved collection.';showReelMode('saved')}}
  cards.replaceChildren(...list.slice(0,limit).map(r=>{
   const item=el('article','story-card synced-reel-card');
   const title=(r.caption||'Instagram reel').trim().split(/\n/)[0].slice(0,100)||'Instagram reel';
   const link=el('a','live-reel-cover');link.href=r.permalink;link.target='_blank';link.rel='noopener noreferrer';link.setAttribute('aria-label','Watch '+title+' on Instagram');
   link.append(el('span','live-reel-placeholder','▶'));
   const url=coverUrl(r.thumbnail_url);
   if(url){const image=el('img');image.alt=title;image.loading='lazy';image.decoding='async';image.referrerPolicy='no-referrer';image.onerror=()=>{image.remove();link.classList.add('cover-unavailable');coverFailed()};image.onload=()=>{loaded++;link.classList.add('cover-loaded')};image.src=url;link.append(image)}else{coverFailed()}
   const badge=el('span','live-reel-badge',known(r.views)?'▷ '+views(r.views):'▶');badge.title=known(r.views)?'Recorded Instagram views':'Watch reel';link.append(badge);
   const body=el('div','card-body');body.append(el('h3','',title));
   if(timestamp(r.posted_at))body.append(el('small','live-reel-date',new Date(r.posted_at).toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',year:'numeric'})));
   if(known(r.views)&&timestamp(r.views_updated_at))item.title='Views recorded '+new Date(r.views_updated_at).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})+' IST';
   item.append(link,body);return item;
  }));
  more.hidden=list.length<=limit;
 }
 function fallback(message){modeNote.textContent=message;showReelMode('saved')}
 function applyData(data,initial=false){
  const fresh=(Array.isArray(data.reels)?data.reels:[]).filter(r=>cleanLink(r?.permalink)).slice(0,50);
  if(!fresh.length){if(initial)fallback('Showing saved collection · Instagram catalogue unavailable.');return false}
  rows=fresh;
  updateProfileReelViews(rows,data.synced_at);
  const n=rows.filter(r=>known(r.views)).length,covered=rows.filter(r=>coverUrl(r.thumbnail_url)).length;
  liveReelsReady=true;liveButton.disabled=false;
  note.textContent=rows.length+' reels'+(n?' · '+n+' with recorded views':'')+(timestamp(data.synced_at)?' · Synced '+new Date(data.synced_at).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})+' IST':'');
  const option=sort.querySelector('option[value="popular"]');if(option)option.disabled=n===0;if(n===0)sort.value='recent';
  modeNote.textContent=covered?(n?'Instagram catalogue · Saved collection also available.':'Instagram views not available yet · Saved collection has historical counts.'):'Instagram covers unavailable · Showing saved collection.';
  if(initial&&!reelModeChosen)showReelMode(covered?'live':'saved');showReels();return true;
 }
 const endpoint='https://vfyfznyodayjbrfvfwbm.supabase.co/functions/v1/public-instagram-reels';
 sort.addEventListener('change',()=>{limit=9;showReels()});more.addEventListener('click',()=>{limit+=9;showReels()});
 if(syncButton)syncButton.addEventListener('click',async()=>{
  if(syncButton.disabled)return;
  syncButton.disabled=true;syncButton.textContent='Syncing…';if(syncStatus)syncStatus.textContent='Fetching latest Instagram reels and views…';
  try{
   const response=await fetch(endpoint,{method:'POST',credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(150000)});
   const data=await response.json().catch(()=>null);
   if(!response.ok||!data)throw Error(data?.error||'Sync unavailable. Try again.');
   if(!applyData(data))throw Error('No reel data received.');
   if(syncStatus)syncStatus.textContent=data.refreshed===true?(data.verified===data.reels.length?'Synced successfully.':'Catalogue updated; some views are from previous records.'):'Showing latest saved data. A sync is running or was recently requested.';
  }catch(e){if(syncStatus)syncStatus.textContent=e.message||'Sync failed. Existing data retained.';}
  finally{syncButton.disabled=false;syncButton.textContent='↻ Sync'}
 });
 try{
  const response=await fetch(endpoint,{credentials:'omit',signal:AbortSignal.timeout(10000),cache:'no-store'});
  if(!response.ok)throw Error('Unavailable');
  applyData(await response.json(),true);
 }catch(_){fallback('Showing saved collection · Instagram is temporarily unavailable.')}
 finally{if(syncButton)syncButton.disabled=false}
})();
