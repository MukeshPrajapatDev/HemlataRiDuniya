'use strict';
(()=>{
 const tabs=[...document.querySelectorAll('.profile-tabs a')];
 const tabIds=tabs.map(a=>a.hash.slice(1));
 const panels=Object.fromEntries(tabIds.map(id=>[id,document.getElementById(id)]));
 const aboutExtras=['collab','portraits'].map(id=>document.getElementById(id)).filter(Boolean);
 const nav=document.querySelector('.profile-tabs');
 nav.setAttribute('role','tablist');
 tabs.forEach((a,i)=>{a.id='profile-tab-'+tabIds[i];a.setAttribute('role','tab');a.setAttribute('aria-controls',tabIds[i]);panels[tabIds[i]].setAttribute('role','tabpanel');panels[tabIds[i]].setAttribute('aria-labelledby',a.id);});
 function activate(id){
  if(!tabIds.includes(id))id='about';
  const scrollBefore=window.scrollY;
  tabs.forEach((a,i)=>{const active=tabIds[i]===id;a.classList.toggle('selected',active);a.setAttribute('aria-selected',String(active));a.tabIndex=active?0:-1;panels[tabIds[i]].hidden=!active;});
  aboutExtras.forEach(p=>p.hidden=id!=='about');
  // Keep the current viewport rather than jumping to an anchor.
  if(window.scrollY!==scrollBefore)window.scrollTo({top:scrollBefore,behavior:'instant'});
 }
 tabs.forEach((a,i)=>{a.addEventListener('click',e=>{e.preventDefault();activate(tabIds[i]);});
 a.addEventListener('keydown',e=>{let n=i;if(e.key==='ArrowRight')n=(i+1)%tabs.length;else if(e.key==='ArrowLeft')n=(i+tabs.length-1)%tabs.length;else if(e.key==='Home')n=0;else if(e.key==='End')n=tabs.length-1;else return;e.preventDefault();activate(tabIds[n]);tabs[n].focus({preventScroll:true});});});
 document.querySelectorAll('#nav a[href^="#"],.profile-actions a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const id=a.hash.slice(1);if(!tabIds.includes(id)&&id!=='collab')return;e.preventDefault();activate(id);}));
 document.querySelectorAll('[data-highlight]').forEach(b=>b.addEventListener('click',()=>{activate('stories');document.querySelector('#search').value='';const target=document.querySelector('#filters button[data-filter="'+b.dataset.highlight+'"]');if(target)target.click();}));
 document.querySelector('#filters').addEventListener('click',e=>{const b=e.target.closest('[data-filter]');if(b)document.querySelectorAll('[data-highlight]').forEach(x=>x.classList.toggle('active',x.dataset.highlight===b.dataset.filter));});
 document.querySelector('#music-filter').onclick=()=>{activate('stories');document.querySelector('#search').value='';document.querySelector('#filters button[data-filter="music"]').click();};
 const initial=location.hash.slice(1);activate(tabIds.includes(initial)?initial:initial==='collab'||initial==='portraits'?'about':'stories');
})();