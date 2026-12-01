import {STORY_CONTENT} from './story-content.js';
import {renderWallOfFame} from './wall-of-fame.js';
import {REFERENCE_CATEGORIES,STORES} from './reference-data.js';
import {parseViewRoute,findTrackedOrder,searchStores,validateInquiry} from './view-utils.js';

export function createNativeViews({getProducts,getCategories,getOrders,getUser,onCategory,read,write,esc,money,closeOverlay,icon}){
 const host=document.querySelector('#native-views'),storefront=document.querySelector('#storefront-view');
 const $=(s,root=host)=>root.querySelector(s);
 let active=null,lastHash=null,gallery=[],photoIndex=0,selectedStore=STORES[0].id;
 const titles={'our-categories':'Our pantry','the-story':'Our story','track-order':'Track your order','contact-us':'Our stores & contact','wall-of-fame-2':'Wall of Fame'};
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}),{threshold:.08});
 const date=value=>new Date(value).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
 const breadcrumb=label=>`<nav class="view-breadcrumb" aria-label="Breadcrumb"><a href="#home">Home</a><span aria-hidden="true">/</span><span aria-current="page">${label}</span></nav>`;
 const heading=(label,title,description)=>`<header class="view-heading reveal"><p class="eyebrow">${label}</p><h1 tabindex="-1">${title}</h1><p>${description}</p></header>`;
 function animate(){host.querySelectorAll('.reveal').forEach(el=>observer.observe(el))}
 function navigate(view){closeOverlay();const hash='#/'+view;if(location.hash!==hash)location.hash=hash;route(true)}
 function showStorefront(anchor='shop',focusSearch=false){
  host.hidden=true;storefront.hidden=false;active=null;
  if(location.hash!=='#'+anchor)location.hash=anchor;
  document.title='FreshMillers — A little fresher. A lot better.';
  const target=document.getElementById(anchor);target?.scrollIntoView({behavior:'smooth',block:'start'});
  if(focusSearch)document.querySelector('#catalog-search')?.focus({preventScroll:true});
 }
 function route(focus=false,force=false){
  const parsed=parseViewRoute(location.hash);
  if(!force&&lastHash===location.hash)return;
  lastHash=location.hash;closeOverlay();$('dialog[open]')?.close();observer.disconnect();
  active=parsed.view;
  storefront.hidden=!!active;host.hidden=!active;
  document.querySelectorAll('[data-native-route]').forEach(a=>{if(a.dataset.nativeRoute===active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  if(!active){document.title='FreshMillers — A little fresher. A lot better.';const id=location.hash.slice(1).split('?')[0]||'home';requestAnimationFrame(()=>document.getElementById(id)?.scrollIntoView({behavior:'smooth'}));return}
  document.title=`${titles[active]} — FreshMillers`;
  if(active==='our-categories')renderCategories();
  if(active==='the-story')renderStory();
  if(active==='track-order')renderTracking(parsed.order);
  if(active==='contact-us')renderContact();
  if(active==='wall-of-fame-2')renderWallOfFame(host,{esc,icon,animate});
  animate();window.scrollTo({top:0,behavior:'instant'});
  if(focus)$('h1')?.focus({preventScroll:true});
 }
 function renderCategories(){
  host.innerHTML=`<section class="native-view section-shell">${breadcrumb('Our pantry')}${heading('A PLACE FOR EVERY CRAVING','Explore our product categories.','Traditional favourites and thoughtful everyday preparations. Find a little goodness for every kitchen, from freshly milled flours to spices, snacks and health mixes.')}<div class="view-toolbar reveal"><label class="search-box">${icon('search')}<input id="category-search" type="search" placeholder="Find a category" aria-label="Search categories"></label><span id="category-result-count" class="view-count" aria-live="polite"></span><a class="text-link" href="#shop">Shop all products</a></div><div id="native-category-grid" class="native-category-grid"></div><div class="view-bottom-note reveal"><span>Something for your everyday.</span><p>Choose a category to browse its products right here in your FreshMillers pantry.</p></div></section>`;
  renderCategoryCards('');
 }
 function renderCategoryCards(query){
  const labels=getCategories(),products=getProducts(),q=query.trim().toLowerCase();
  const categories=REFERENCE_CATEGORIES.filter(c=>`${c.name} ${labels[c.id]}`.toLowerCase().includes(q));
  $('#category-result-count').textContent=`${categories.length} ${categories.length===1?'category':'categories'}`;
  $('#native-category-grid').innerHTML=categories.length?categories.map((c,index)=>{
   const items=products.filter(p=>p.categories.includes(c.id)),p=items.find(p=>p.image);
   return `<a class="native-category-card reveal" href="#shop" data-category-view="${c.id}" style="--i:${index%6}"><span class="category-photo">${p?`<img src="${esc(p.image)}" alt="" loading="lazy" width="150" height="150">`:icon('leaf')}</span><span class="category-source-name">${esc(c.name)}</span><h2>${esc(labels[c.id]||c.name)}</h2><span class="category-card-bottom">${items.length} products <b aria-hidden="true">+</b></span></a>`;
  }).join(''):`<div class="empty-state"><div class="empty-icon">${icon('search')}</div><h2>No matching categories.</h2><p>Try flour, spices, breakfast or another pantry favourite.</p><button class="button button-outline" data-view-action="clear-category-search">Show all categories</button></div>`;
  animate();
 }
 function renderStory(){
  const hero=gallery[0]?.image||getProducts().find(p=>p.id==='enriched-wheat-flour-2')?.image;
  host.innerHTML=`<section class="native-view section-shell">${breadcrumb('Our story')}<div class="story-hero reveal"><div><header class="view-heading"><p class="eyebrow">OUR STORY</p><h1 tabindex="-1">Delivering Awesome<br><span>Since 2018</span></h1>${STORY_CONTENT.introduction.map(p=>`<p>${esc(p)}</p>`).join('')}</header><a class="button button-dark" href="#shop">Explore the pantry <span>✳</span></a></div><figure>${hero?`<img src="${esc(hero)}" alt="Fresh Millers storefront" fetchpriority="high">`:''}<figcaption>Fresh Millers · a story grown from local roots</figcaption></figure></div><section class="story-journey" aria-labelledby="story-started-heading"><div class="section-heading reveal"><div><p class="eyebrow">FROM AN IDEA TO EVERYDAY KITCHENS</p><h2 id="story-started-heading">How it Started?</h2></div></div><div class="story-timeline">${STORY_CONTENT.milestones.map(m=>`<article class="milestone reveal"><span class="milestone-mark" aria-hidden="true">✳</span><h3>${esc(m.title)}</h3><p>${esc(m.text)}</p></article>`).join('')}</div></section><section class="story-values story-editorial-values reveal" aria-labelledby="story-why-heading"><div><p class="eyebrow">TRADITION WITH A FRESH OUTLOOK</p><h2 id="story-why-heading">Why Fresh Millers?</h2></div><p>${esc(STORY_CONTENT.why)}</p><a class="text-link" href="#/contact-us" data-native-route="contact-us">Find your local store</a></section><figure class="story-supply-chain reveal"><button class="story-illustration-button" data-view-action="illustration" aria-label="Enlarge farm-to-store illustration"><img src="${STORY_CONTENT.illustration.image}" alt="${esc(STORY_CONTENT.illustration.alt)}" width="${STORY_CONTENT.illustration.width}" height="${STORY_CONTENT.illustration.height}" loading="lazy"><span>View full illustration</span></button><figcaption>From farm to processing to your neighbourhood store.</figcaption></figure><dialog class="story-illustration-dialog" aria-label="Farm-to-store illustration"><header><h2>The farm-to-store journey</h2><button class="icon-button" data-view-action="close-illustration" aria-label="Close illustration">${icon('close')}</button></header><div class="story-illustration-scroll" tabindex="0" role="region" aria-label="Full farm-to-store illustration; scroll horizontally to explore"><img src="${STORY_CONTENT.illustration.image}" alt="${esc(STORY_CONTENT.illustration.alt)}" width="${STORY_CONTENT.illustration.width}" height="${STORY_CONTENT.illustration.height}"></div><p>On smaller screens, swipe or scroll across the illustration to read every label.</p></dialog>${gallery.length?`<section class="story-gallery-section"><div class="section-heading reveal"><div><p class="eyebrow">FROM THE FRESH MILLERS STORY</p><h2>A look inside our world.</h2></div><p class="view-count">Select a photo to explore</p></div><div class="story-gallery">${gallery.map((photo,i)=>`<button class="gallery-photo reveal" data-view-action="photo" data-index="${i}" aria-label="Open story photo ${i+1}"><img src="${esc(photo.image)}" alt="${esc(photo.alt)}" loading="lazy"><span aria-hidden="true">+</span></button>`).join('')}</div></section><dialog class="story-lightbox" aria-label="Fresh Millers story gallery"><div class="lightbox-toolbar"><span id="photo-position"></span><button class="icon-button" data-view-action="close-photo" aria-label="Close photo">${icon('close')}</button></div><img id="story-photo" alt=""><div class="lightbox-controls"><button class="button button-outline" data-view-action="previous-photo">Previous photo</button><button class="button button-outline" data-view-action="next-photo">Next photo</button></div></dialog>`:''}</section>`;
 }
 function showPhoto(index){photoIndex=(index+gallery.length)%gallery.length;const photo=gallery[photoIndex],dialog=$('.story-lightbox');if(!photo||!dialog)return;$('#story-photo').src=photo.image;$('#story-photo').alt=photo.alt;$('#photo-position').textContent=`${photoIndex+1} / ${gallery.length}`;if(!dialog.open)dialog.showModal()}
 function renderTracking(id=''){
  host.innerHTML=`<section class="native-view section-shell">${breadcrumb('Track order')}${heading('YOUR FRESH FINDS, IN ONE PLACE','Let’s find your order.','Enter the order ID shown in this app’s confirmation or order history, together with the email used at checkout.')}<div class="tracking-layout"><form id="tracking-form" class="view-panel reveal"><p class="eyebrow">ORDER LOOKUP</p><h2>A few little details.</h2><label class="form-field">Order ID<input name="orderId" required maxlength="80" autocomplete="off" placeholder="FM-2026-ABC123" value="${esc(id)}"></label><label class="form-field">Billing email<input name="email" type="email" required maxlength="120" autocomplete="email" placeholder="you@example.com" value="${esc(getUser()?.email||'')}"></label><button class="button button-dark form-submit" type="submit">Track order <span>✳</span></button><p id="tracking-error" class="form-error" role="alert"></p></form><aside class="tracking-help reveal"><span class="view-symbol">${icon('bag')}</span><h2>Keep the good details close.</h2><p>Your order ID appears on the confirmation screen and in your local account’s order history.</p><button class="text-link" data-action="account">View account & orders</button><div class="demo-callout"><strong>Demo order tracking</strong><p>This view looks up orders saved in this browser. It does not connect to the previous website or a courier. Demo orders are not dispatched.</p></div><a class="text-link" href="#/contact-us" data-native-route="contact-us">Need a little help?</a></aside></div><div id="tracking-result" aria-live="polite"></div></section>`;
 }
 function showTrackingResult(order){
  const target=$('#tracking-result');
  target.innerHTML=`<section class="tracking-result view-panel reveal"><div class="tracking-result-heading"><div><p class="eyebrow">YOUR SAVED ORDER</p><h2 tabindex="-1">${esc(order.id)}</h2><p>Placed ${date(order.created)} · ${esc(order.delivery?.name||'Demo shopper')}</p></div><span class="order-status">Demo confirmed</span></div><ol class="tracking-status-list"><li><span>${icon('check')}</span><div><h3>Order saved</h3><p>Your demo order is confirmed on this device.</p></div></li><li><span>${icon('check')}</span><div><h3>No payment collected</h3><p>This checkout did not charge you.</p></div></li><li><span>${icon('bag')}</span><div><h3>No shipment scheduled</h3><p>This is a demonstration order; no courier tracking or delivery is scheduled.</p></div></li></ol><div class="tracked-order-items">${order.lines.map(l=>`<article class="summary-item"><img src="${esc(l.image)}" alt=""><div>${esc(l.name)}<span>${esc(l.label.replace(/-/g,' '))} · Qty ${l.qty}</span></div><b>${money(l.price*l.qty)}</b></article>`).join('')}</div><div class="tracking-totals"><div class="total-row"><span>Subtotal</span><span>${money(order.totals.subtotal)}</span></div>${order.totals.discount?`<div class="total-row"><span>Discount</span><span>−${money(order.totals.discount)}</span></div>`:''}<div class="total-row"><span>Demo delivery</span><span>${money(order.totals.shipping)}</span></div><div class="total-row grand"><span>Total</span><span>${money(order.totals.total)}</span></div></div><p class="small-note">Saved locally. This is not a live fulfillment status.</p></section>`;
  animate();$('h2',target)?.focus({preventScroll:true});target.scrollIntoView({behavior:'smooth',block:'nearest'});
 }
 function mapMarkup(store){return `<div class="selected-store-heading"><div><p class="eyebrow">YOUR SELECTED STORE</p><h3>${esc(store.name)}</h3><p>${esc(store.address)}</p></div><a class="text-link" href="tel:${store.phone.replace(/[^+\d]/g,'')}">Call ${esc(store.phone)}</a></div><iframe title="Map showing Fresh Millers ${esc(store.name)}" src="https://maps.google.com/maps?q=${encodeURIComponent('Fresh Millers '+store.address)}&z=15&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe><p class="map-note">Map provided by Google Maps. The address above remains available if the map cannot load.</p>`}
 function renderContact(){
  const draft=read('contact-draft',{}),saved=read('inquiries',[]);
  host.innerHTML=`<section class="native-view section-shell">${breadcrumb('Our stores & contact')}${heading('WE’RE HERE TO SERVE YOU FRESH','A little closer to fresh.','Find Fresh Millers’ local stores, browse their listed addresses and phone numbers, or leave a demo inquiry below. The stores offer freshly ground flours and preparations tailored to your kitchen.')}<section><div class="section-heading reveal"><div><p class="eyebrow">FIND YOUR LOCAL STORE</p><h2>Goodness in your neighbourhood.</h2></div><span id="store-result-count" class="view-count" aria-live="polite"></span></div><label class="search-box store-search reveal">${icon('search')}<input id="store-search" type="search" placeholder="Search neighbourhood or PIN code" aria-label="Search stores"></label><div id="store-grid" class="store-grid"></div><section id="store-map" class="store-map view-panel reveal" aria-label="Selected store and map">${mapMarkup(STORES.find(s=>s.id===selectedStore)||STORES[0])}</section></section><section class="contact-form-section"><div class="contact-intro reveal"><p class="eyebrow">DROP US A MESSAGE</p><h2>Let’s talk about<br>your next fresh find.</h2><p>Questions about a product, custom grinding or your local store? Use a listed store’s phone number for a real enquiry.</p><div class="demo-callout"><strong>Local demo inquiry</strong><p>The form saves your message on this device. It does not send a message to FreshMillers. Use fictional details when trying the demo.</p></div><p class="draft-note">Drafts are saved as you type in this browser.</p></div><div class="view-panel reveal"><form id="contact-form"><div class="form-grid"><label class="form-field">Your name<input name="name" required maxlength="70" autocomplete="name" value="${esc(draft.name||'')}"></label><label class="form-field">Email address<input name="email" type="email" required maxlength="120" autocomplete="email" value="${esc(draft.email||'')}"></label></div><label class="form-field">Subject<input name="subject" required maxlength="120" value="${esc(draft.subject||'')}" placeholder="How can we help?"></label><label class="form-field">Store (optional)<select name="store"><option value="">General inquiry</option>${STORES.map(s=>`<option value="${s.id}" ${draft.store===s.id?'selected':''}>${s.name}</option>`).join('')}</select></label><label class="form-field">Your message<textarea name="message" required minlength="10" maxlength="2000" rows="5" placeholder="Tell us a little more (at least 10 characters)">${esc(draft.message||'')}</textarea></label><p id="contact-error" class="form-error" role="alert"></p><button class="button button-dark" type="submit">Save demo inquiry <span>✳</span></button></form><div id="contact-confirmation" role="status" aria-live="polite"></div></div></section><section class="saved-inquiries reveal"><h2>Your saved inquiries</h2><p>Visible only in this browser. No messages have been sent.</p><div id="saved-inquiry-list">${renderInquiries(Array.isArray(saved)?saved:[])}</div></section></section>`;
  renderStores('');
 }
 function renderInquiries(inquiries){return inquiries.length?inquiries.slice(-3).reverse().map(i=>`<article class="inquiry-receipt"><div><strong>${esc(i.subject)}</strong><p>${esc(i.id)} · ${date(i.created)}${i.store?` · ${esc(STORES.find(s=>s.id===i.store)?.name||'General inquiry')}`:''}</p></div><span class="order-status">Saved locally</span></article>`).join(''):'<p class="no-inquiries">Your saved demo inquiries will appear here.</p>'}
 function renderStores(query){
  const stores=searchStores(STORES,query);$('#store-result-count').textContent=`${stores.length} listed stores`;
  $('#store-grid').innerHTML=stores.length?stores.map(s=>`<article class="store-card reveal ${s.id===selectedStore?'selected':''}" data-store-card="${s.id}"><div class="store-title"><span>${icon('leaf')}</span><h3>${esc(s.name)}</h3></div><p>${esc(s.address)}</p><a class="store-phone" href="tel:${s.phone.replace(/[^+\d]/g,'')}">${esc(s.phone)}</a><button class="text-link" data-view-action="select-store" data-store="${s.id}" aria-pressed="${s.id===selectedStore}">View on map <span aria-hidden="true">+</span></button></article>`).join(''):`<div class="empty-state"><h3>No store matches that search.</h3><p>Try a neighbourhood name or PIN code.</p><button class="button button-outline" data-view-action="clear-store-search">Show all stores</button></div>`;
  animate();
 }
 function selectStore(id){const store=STORES.find(s=>s.id===id);if(!store)return;selectedStore=id;$('#store-map').innerHTML=mapMarkup(store);host.querySelectorAll('[data-store-card]').forEach(el=>{el.classList.toggle('selected',el.dataset.storeCard===id);el.querySelector('button').setAttribute('aria-pressed',el.dataset.storeCard===id)});$('#store-map').scrollIntoView({behavior:'smooth',block:'nearest'})}
 document.addEventListener('click',e=>{
  const routeLink=e.target.closest('[data-native-route]');
  if(routeLink&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&e.button===0){e.preventDefault();navigate(routeLink.dataset.nativeRoute);return}
  const category=e.target.closest('[data-category-view]');if(category){e.preventDefault();onCategory(category.dataset.categoryView);return}
  const button=e.target.closest('[data-view-action]');if(!button)return;
  const a=button.dataset.viewAction;
  if(a==='clear-category-search'){$('#category-search').value='';renderCategoryCards('')}
  if(a==='clear-store-search'){$('#store-search').value='';renderStores('')}
  if(a==='select-store')selectStore(button.dataset.store);
  if(a==='photo')showPhoto(Number(button.dataset.index));
  if(a==='illustration')$('.story-illustration-dialog').showModal();
  if(a==='close-illustration')$('.story-illustration-dialog').close();
  if(a==='close-photo')$('.story-lightbox').close();
  if(a==='previous-photo')showPhoto(photoIndex-1);
  if(a==='next-photo')showPhoto(photoIndex+1);
 });
 host.addEventListener('input',e=>{
  if(e.target.id==='category-search')renderCategoryCards(e.target.value);
  if(e.target.id==='store-search')renderStores(e.target.value);
  if(e.target.closest('#contact-form'))write('contact-draft',Object.fromEntries(new FormData($('#contact-form'))));
 });
 host.addEventListener('change',e=>{if(e.target.closest('#contact-form'))write('contact-draft',Object.fromEntries(new FormData($('#contact-form'))))});
 host.addEventListener('submit',e=>{
  if(e.target.id==='tracking-form'){
   e.preventDefault();const data=Object.fromEntries(new FormData(e.target));const order=findTrackedOrder(getOrders(),data.orderId,data.email);
   $('#tracking-result').innerHTML='';$('#tracking-error').textContent=order?'':'No order matches both details in this browser. Check the ID and billing email. Orders from the previous website are not available here.';
   if(order)showTrackingResult(order);
  }
  if(e.target.id==='contact-form'){
   e.preventDefault();const data=Object.fromEntries(new FormData(e.target));const error=validateInquiry(data);$('#contact-error').textContent=error;if(error)return;
   const existing=read('inquiries',[]),entry={...Object.fromEntries(Object.entries(data).map(([k,v])=>[k,v.trim()])),id:'FMQ-'+crypto.randomUUID().slice(0,8).toUpperCase(),created:new Date().toISOString()};
   const next=[...(Array.isArray(existing)?existing:[]),entry];if(!write('inquiries',next)){$('#contact-error').textContent='Your browser could not save this inquiry. Please keep your text and call a listed store instead.';return}
   write('contact-draft',{});e.target.reset();$('#contact-confirmation').innerHTML=`<div class="inquiry-success">${icon('check')}<div><strong>Saved on this device.</strong><p>Reference ${esc(entry.id)}. This message has not been sent to FreshMillers.</p></div></div>`;$('#saved-inquiry-list').innerHTML=renderInquiries(next);
  }
 });
 document.addEventListener('keydown',e=>{if(!$('.story-lightbox[open]'))return;if(e.key==='ArrowRight'){e.preventDefault();showPhoto(photoIndex+1)}if(e.key==='ArrowLeft'){e.preventDefault();showPhoto(photoIndex-1)}});
 host.addEventListener('click',e=>{if(e.target.matches('.story-lightbox')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()}});
 window.addEventListener('hashchange',()=>route(true));
 route();
 fetch('story-gallery.json').then(r=>{if(!r.ok)throw Error('Gallery not available');return r.json()}).then(data=>{gallery=Array.isArray(data)?data:[];if(active==='the-story')route(false,true)}).catch(()=>{});
 return {navigate,showStorefront,refresh(){if(active)route(false,true)}};
}
