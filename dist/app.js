'use strict';

let artworks=[],activeId=null;
const taps = new Map();
const tapKey = id => 'scc-heart-count-' + id;
try {
  const previous = JSON.parse(localStorage.getItem('scc-hearts-v1') || '[]');
  if (Array.isArray(previous)) {
    for (const id of previous.filter(Number.isInteger)) {
      if (localStorage.getItem(tapKey(id)) === null) localStorage.setItem(tapKey(id), '1');
    }
  }
} catch {}
function tapCount(id) {
  if (!taps.has(id)) {
    let saved = 0;
    try { saved = Number(localStorage.getItem(tapKey(id))); } catch {}
    taps.set(id, Number.isSafeInteger(saved) && saved > 0 ? saved : 0);
  }
  return taps.get(id);
}
function addHeart(id) {
  const total = tapCount(id) + 1;
  taps.set(id, total);
  let message = 'Heart added.';
  try { localStorage.setItem(tapKey(id), String(total)); }
  catch { message += ' This browser could not save the count.'; }
  render();
  $('#status').textContent = message;
}
window.addEventListener('storage', event => {
  if (!event.key?.startsWith('scc-heart-count-')) return;
  taps.delete(Number(event.key.slice('scc-heart-count-'.length)));
  if (artworks.length) render();
});
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Repeated cast-leaf mouldings, shell corners and engraved rails are rendered as SVG.
function frame(a,priority=false){const variant=a.id%3;const gold=['#b89a60','#b6a16f','#a58b54'][variant];let leaves='';for(let n=45;n<560;n+=17){leaves+=`<path d="M${n} 8q-9 1-6 7q8 3 12-7m-6 7v5M${n} 592q-9-1-6-7q8-3 12 7m-6-7v-5"/>`;}for(let n=40;n<560;n+=17){leaves+=`<path d="M8 ${n}q1-9 7-6q3 8-7 12m7-6h5M592 ${n}q-1-9-7-6q-3 8 7 12m-7-6h-5"/>`;}
const corner=`<path d="M3 56C-7 29 0 0 31 2C55-5 70 6 63 17C56 29 38 18 46 11C31 8 21 20 26 32C32 47 45 28 39 24C64 27 48 56 27 44C16 38 12 27 14 14C1 35 27 64 17 70C5 78-2 62 3 56Z"/><path d="M5 8C17 7 24 12 28 22M9 6C8 21 14 30 22 34M18 19L43 44M28 38Q37 45 32 55M36 29Q49 35 57 30" fill="none" stroke="#ebd69c" stroke-width="1"/>`;
return `<div class="frame variant-${variant}"><img src="${a.imageSrc||`assets/${a.id}.jpg`}" alt="${esc(a.title)} ${a.artist_title ? "by "+esc(a.artist_title) : ""}" ${priority?'fetchpriority="high"':'loading="lazy"'} decoding="async"><svg viewBox="0 0 600 600" preserveAspectRatio="none" aria-hidden="true"><defs><pattern id="beads-${a.id}-${priority}" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="2" fill="#dfc58b"/></pattern></defs><g fill="none"><rect x="3" y="3" width="594" height="594" stroke="#362916" stroke-width="5"/><rect x="6" y="6" width="588" height="588" stroke="${gold}" stroke-width="4"/><rect x="19" y="19" width="562" height="562" stroke="#e2c990" stroke-width="2"/><rect x="23" y="23" width="554" height="554" stroke="#3a2b18" stroke-width="4"/><rect x="27" y="27" width="546" height="546" stroke="${gold}" stroke-width="5"/><rect x="32" y="32" width="536" height="536" stroke="#e4cc96" stroke-width="1.5"/></g><g fill="${gold}" stroke="#dfc58b" stroke-width=".6">${leaves}</g><g fill="${gold}" stroke="#4e3a20" stroke-width="1.1">${corner}<g transform="translate(600 0) scale(-1 1)">${corner}</g><g transform="translate(0 600) scale(1 -1)">${corner}</g><g transform="translate(600 600) scale(-1 -1)">${corner}</g></g>${variant===1?'<g fill="#c9ae73" stroke="#5a4328"><path d="M265 9Q280-9 300 6Q320-9 335 9L318 20Q300 11 282 20Z"/><path d="M265 591Q280 609 300 594Q320 609 335 591L318 580Q300 589 282 580Z"/></g>':''}</svg></div>`;}
function count(a){return a.hearts+tapCount(a.id)}
function heart(a){return `<button class="heart" data-heart="${a.id}" aria-label="Add a heart to ${esc(a.title)}. ${count(a)} hearts"><span aria-hidden="true">${tapCount(a.id)?"♥":"♡"}</span> ${count(a)}</button>`;}
function artistCredit(a) {
  const handle = a.instagram;
  const name = esc(a.artist_title || '');
  if (!handle || !/^[a-zA-Z0-9_.]+$/.test(handle)) return name;
  return name + (name ? ' · ' : '') + '<a class="artist-credit" href="https://www.instagram.com/' + handle + '/" target="_blank" rel="noopener noreferrer">@' + handle + '</a>';
}
function card(a){return `<article class="art-card" data-id="${a.id}"><button class="art-open" data-open="${a.id}" aria-label="View ${esc(a.title)}"><div class="image-stage">${frame(a)}</div></button><div class="art-label"><div><h3>${esc(a.title)}</h3><p>${artistCredit(a)}</p></div>${heart(a)}</div></article>`}
function ranked(items=artworks){return [...items].sort((a,b)=>count(b)-count(a)||b.added-a.added)}
function render(){const focused=document.activeElement;const focusedId=focused?.dataset.heart;const parent=focused?.closest('.gallery')?.id;$('#featured-grid').innerHTML=ranked().slice(0,3).map(card).join('');$('#collection-grid').innerHTML=artworks.map(card).join('');if(activeId)$('#detail-heart').innerHTML=heart(artworks.find(a=>a.id===activeId));if(focusedId){const scope=parent?`#${parent}`:'#detail-heart';$(scope+` [data-heart="${focusedId}"]`)?.focus({preventScroll:true});}}
function openArt(id){const a=artworks.find(x=>x.id===id);if(!a)return;activeId=id;$('#detail-title').textContent=a.title;$('#detail-artist').innerHTML=artistCredit(a);$('#detail-description').textContent=a.caption||'';$('#detail-art').innerHTML=frame(a,true);$('#detail-heart').innerHTML=heart(a);$('#art-dialog').showModal();}
function info(title,text){$('#info-title').textContent=title;$('#info-text').textContent=text;$('#info-dialog').showModal();}
document.addEventListener('click',e=>{const hb=e.target.closest('[data-heart]'),op=e.target.closest('[data-open]'),contact=e.target.closest('[data-contact]');if(hb)addHeart(Number(hb.dataset.heart));if(op)openArt(Number(op.dataset.open));if(contact)info('Let’s stay connected','The club’s '+(contact.dataset.contact==='email'?'contact email':'official Instagram profile')+' will be added when this exhibition opens. Explore the collection in the meantime.');if(e.target.closest('.close'))e.target.closest('dialog').close();if(e.target.matches('dialog')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();}});
$('#art-dialog').addEventListener('close',()=>{activeId=null});$('#info-ok').onclick=()=>$('#info-dialog').close();$('#menu').onclick=()=>{const expanded=$('#menu').getAttribute('aria-expanded')==='true';$('#menu').setAttribute('aria-expanded',String(!expanded));$('#navigation').classList.toggle('open',!expanded)};$('#navigation').addEventListener('click',e=>{if(e.target.closest('a')){$('#navigation').classList.remove('open');$('#menu').setAttribute('aria-expanded','false')}});$('#year').textContent=new Date().getFullYear();
fetch('member-artworks.json').then(response => {
  if (!response.ok) throw Error('Artwork records unavailable');
  return response.json();
}).then(members => {
  artworks = members.map((a,i) => ({...a, hearts:a.likesCount || 0, added:members.length-i}));
  const hero={id:9001,title:'SCC art studio',artist_title:'SCC-inspired illustration',imageSrc:'assets/scc-studio.png'},care=artworks.find(a=>a.id===10007) || artworks[0];$('#hero-frame').innerHTML=frame(hero,true);$('#hero-credit').textContent='';$('#care-frame').innerHTML=`<button class="art-open" data-open="${care.id}" aria-label="View ${esc(care.title)}">${frame(care)}</button>`;render()}).catch(()=>{$('#collection-grid').innerHTML='<p>The collection could not load. Please refresh to try again.</p>';$('#status').textContent='The collection could not load.'});

const backToTop = document.getElementById("back-to-top");
function updateBackToTop(){backToTop.hidden=window.scrollY<300;}
window.addEventListener("scroll",updateBackToTop,{passive:true});
updateBackToTop();
backToTop.addEventListener("click",()=>{document.querySelector("header .brand").focus({preventScroll:true});window.scrollTo({top:0,behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});});


const feedbackDialog=document.getElementById('feedback-dialog');document.getElementById('feedback-open').addEventListener('click',()=>feedbackDialog.showModal());document.getElementById('feedback-form').addEventListener('submit',e=>{e.preventDefault();const message=document.getElementById('feedback-message').value.trim();if(!message){document.getElementById('feedback-status').textContent='Please write your feedback first.';return}try{localStorage.setItem('scc-feedback-draft',message);document.getElementById('feedback-status').textContent='Saved on this device. It has not been sent to the club.'}catch{document.getElementById('feedback-status').textContent='Your browser could not save this feedback. Please copy it before closing.'}});
