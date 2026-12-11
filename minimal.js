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
(async function syncInstagramFollowers(){
 const count=document.getElementById('instagram-followers'),posts=document.getElementById('instagram-posts'),note=document.getElementById('instagram-sync-note');
 if(!count||!note)return;
 try{
  const response=await fetch('https://vfyfznyodayjbrfvfwbm.supabase.co/functions/v1/public-instagram-stats',{signal:AbortSignal.timeout(10000),credentials:'omit'});
  if(!response.ok)throw Error('Unavailable');
  const data=await response.json();
  const updated=new Date(data.updated_at);
  if(data.username!=='hemlata_ri_duniya'||data.source!=='meta'||!Number.isSafeInteger(data.followers)||data.followers<0||!Number.isFinite(updated.getTime()))throw Error('Invalid snapshot');
  count.textContent=data.followers.toLocaleString('en-IN');
  const hasPosts=Number.isSafeInteger(data.posts)&&data.posts>=0;
  if(posts&&hasPosts)posts.textContent=data.posts.toLocaleString('en-IN');
  const stamp=updated.toLocaleString('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit'});
  note.textContent=(hasPosts?'Followers & posts synced via Instagram · ':'Followers synced via Instagram · ')+stamp+' IST'+(hasPosts?'':' · Posts from previous snapshot');
 }catch(_){note.textContent='Followers and posts shown from previous snapshot.';}
})();

// Public reel statistics; curated stories remain independent until their links are mapped.
(async function loadPublicReels(){
 const section=$('instagram-live'),cards=$('live-reels-cards'),sort=$('live-reels-sort'),more=$('live-reels-more'),note=$('live-reels-note');
 if(!section||!cards||!sort||!more||!note)return;
 let rows=[],limit=6;
 const known=n=>Number.isSafeInteger(n)&&n>=0;
 const timestamp=s=>Number.isFinite(Date.parse(s))?Date.parse(s):0;
 const cleanLink=s=>typeof s==='string'&&/^https:\/\/(?:www\.)?instagram\.com\/(?:reel|reels|p)\/[A-Za-z0-9_-]+\/?$/.test(s);
 function showReels(){
  const list=rows.slice().sort((a,b)=>sort.value==='recent'?timestamp(b.posted_at)-timestamp(a.posted_at):(known(b.views)?b.views:-1)-(known(a.views)?a.views:-1)||timestamp(b.posted_at)-timestamp(a.posted_at));
  cards.replaceChildren(...list.slice(0,limit).map(r=>{
   const item=el('article','story-card'),body=el('div','card-body');
   const cover=el('div','live-reel-cover','▶');cover.setAttribute('aria-hidden','true');
   if(typeof r.thumbnail_url==='string'){try{const imageUrl=new URL(r.thumbnail_url);if(imageUrl.protocol==='https:'&&/(^|\.)(cdninstagram\.com|fbcdn\.net)$/.test(imageUrl.hostname)){const image=el('img');image.src=imageUrl.href;image.alt='';image.loading='lazy';image.referrerPolicy='no-referrer';image.onerror=()=>image.remove();cover.append(image)}}catch(_){}}
   const title=(r.caption||'Instagram reel').trim().split(/\n/)[0].slice(0,100)||'Instagram reel';
   const stamp=timestamp(r.posted_at)?new Date(r.posted_at).toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',year:'numeric'}):'';
   body.append(el('span','tag','Instagram Reel'),el('h3','',title),el('p','',known(r.views)?views(r.views)+' views · '+(stamp||'Instagram'):'Views unavailable'+(stamp?' · '+stamp:'')));
   if(known(r.views)&&timestamp(r.views_updated_at))body.append(el('small','snapshot-note','Views as of '+new Date(r.views_updated_at).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})+' IST'));
   const link=el('a','button ghost','Watch reel ↗');link.href=r.permalink;link.target='_blank';link.rel='noopener noreferrer';body.append(link);item.append(cover,body);return item;
  }));
  more.hidden=list.length<=limit;
 }
 try{
  const response=await fetch('https://vfyfznyodayjbrfvfwbm.supabase.co/functions/v1/public-instagram-reels',{credentials:'omit',signal:AbortSignal.timeout(10000)});
  if(!response.ok)return;
  const data=await response.json();
  rows=(Array.isArray(data.reels)?data.reels:[]).filter(r=>cleanLink(r?.permalink)).slice(0,50);
  if(!rows.length)return;
  const n=rows.filter(r=>known(r.views)).length;
  note.textContent=n+' of '+rows.length+' reels with recorded views'+(timestamp(data.synced_at)?' · Synced '+new Date(data.synced_at).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})+' IST':'');
  if(n===0){sort.value='recent';const option=sort.querySelector('option[value="popular"]');if(option)option.disabled=true;note.textContent=rows.length+' reels synced · View counts not available yet'+(timestamp(data.synced_at)?' · '+new Date(data.synced_at).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})+' IST':'');}
  section.hidden=false;sort.addEventListener('change',()=>{limit=6;showReels()});more.addEventListener('click',()=>{limit+=6;showReels()});showReels();
 }catch(_){/* Keep original curated collection visible. */}
})();
