import {filterProducts} from './core.js';

export function launchProducts(products,{query='',sort='name',inStock=false}={}){
 return filterProducts(products,{category:'new-launches',query,sort}).filter(p=>!inStock||p.variants.some(v=>v.inStock));
}

export function renderNewLaunches(host,{getProducts,card,esc,icon,animate}){
 let query='',sort='name',inStock=false;
 host.innerHTML=`<section class="native-view section-shell launches-view"><nav class="view-breadcrumb" aria-label="Breadcrumb"><a href="#home">Home</a><span aria-hidden="true">/</span><a href="#/our-categories" data-native-route="our-categories">Our pantry</a><span aria-hidden="true">/</span><span aria-current="page">New Launches</span></nav><header class="launches-heading reveal"><div><p class="eyebrow">A LITTLE SOMETHING NEW</p><h1 tabindex="-1">New Launches</h1><p>Fresh discoveries for your everyday pantry. Explore our latest collection of mixes, flours and powders.</p></div><a href="#/our-categories" data-native-route="our-categories" class="button button-outline">Browse categories</a></header><div class="launches-toolbar reveal"><label class="search-box">${icon('search')}<input type="search" id="launches-search" aria-label="Search new launches" placeholder="Search this collection"></label><label class="launches-stock"><input type="checkbox" id="launches-stock"> In stock only</label><label class="sort-wrap"><span>Sort by</span><select id="launches-sort" aria-label="Sort new launches"><option value="name">Name: A–Z</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option></select></label></div><div class="launches-results"><p id="launches-count" role="status" aria-live="polite"></p><button class="text-link" id="launches-clear" hidden>Clear filters</button></div><div id="launches-grid" class="product-grid launches-grid"></div><aside class="launches-bottom"><p>Find more everyday favourites across the FreshMillers pantry.</p><a href="#shop" class="text-link">Shop all products</a></aside></section>`;
 const $=s=>host.querySelector(s);
 function refresh(){
  const products=getProducts(),items=launchProducts(products,{query,sort,inStock}),total=launchProducts(products).length;
  $('#launches-count').textContent=items.length===total?`Showing all ${total} products`:`Showing ${items.length} of ${total} products`;
  $('#launches-clear').hidden=!query&&!inStock;
  const grid=$('#launches-grid'),focused=document.activeElement,productId=focused?.closest('.product-card')?.dataset.productId;
  const variant=focused?.getAttribute('data-variant'),action=focused?.dataset.action;
  grid.innerHTML=items.length?items.map(card).join(''):`<div class="empty-state"><div class="empty-icon">${icon('search')}</div><h2>No matching new launches.</h2><p>Try another product name or clear your filters.</p><button class="button button-dark" id="launches-empty-clear">Show all new launches</button></div>`;
  if(productId){const updated=[...grid.querySelectorAll('.product-card')].find(el=>el.dataset.productId===productId);const target=variant?updated?.querySelector('[data-variant]'):action?[...updated?.querySelectorAll('[data-action]')||[]].find(el=>el.dataset.action===action):null;target?.focus({preventScroll:true})}
  animate();
 }
 function clear(){query='';inStock=false;$('#launches-search').value='';$('#launches-stock').checked=false;refresh();$('#launches-search').focus({preventScroll:true})}
 $('#launches-search').addEventListener('input',e=>{query=e.target.value;refresh()});
 $('#launches-stock').addEventListener('change',e=>{inStock=e.target.checked;refresh()});
 $('#launches-sort').addEventListener('change',e=>{sort=e.target.value;refresh()});
 $('.launches-view').addEventListener('click',e=>{if(e.target.closest('#launches-clear,#launches-empty-clear'))clear()});
 refresh();return {refresh};
}
