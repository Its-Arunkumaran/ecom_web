const paths={
 home:'<path d="m3 10 9-7 9 7v10H3Z"/><path d="M9 20v-7h6v7"/>',
 shop:'<path d="M4 8h16l-1 13H5Z"/><path d="M8 9V6a4 4 0 0 1 8 0v3"/>',
 pantry:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 new:'<path d="m12 3 2.3 6.7L21 12l-6.7 2.3L12 21l-2.3-6.7L3 12l6.7-2.3Z"/>',
 story:'<path d="M12 6C8 3 5 3 3 4v15c3-1 6-1 9 2 3-3 6-3 9-2V4c-2-1-5-1-9 2Zm0 0v15"/>',
 fame:'<circle cx="12" cy="9" r="6"/><path d="m8 14-2 8 6-3 6 3-2-8"/>',
 track:'<path d="M3 4h12v13H3Zm12 5h4l3 4v4h-7"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
 contact:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/>'
};
export function menuItems(hash=''){
 const current=hash.replace(/\/+$/,'').split('?')[0];
 const items=[
  {label:'Home',href:'#home',key:'home',action:'menu-home'},
  {label:'Shop all',href:'#shop',key:'shop',action:'menu-shop'},
  {label:'Our pantry',href:'#/our-categories',key:'pantry',route:'our-categories'},
  {label:'New Launches',href:'#/product-category/new-launches',key:'new',route:'product-category/new-launches'},
  {label:'Our story',href:'#/the-story',key:'story',route:'the-story'},
  {label:'Wall of Fame',href:'#/wall-of-fame-2',key:'fame',route:'wall-of-fame-2'},
  {label:'Track your order',href:'#/track-order',key:'track',route:'track-order'},
  {label:'Stores & contact',href:'#/contact-us',key:'contact',route:'contact-us'}
 ];
 return items.map(item=>({...item,active:item.href===current||(item.key==='home'&&['','#','#our-way'].includes(current))}));
}
export function mobileNavigationMarkup({hash,user,icon,esc}){
 const arrow='<svg class="nav-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>';
 return `<aside class="drawer nav-drawer" role="dialog" aria-modal="true" aria-labelledby="mobile-nav-title"><header class="drawer-header nav-drawer-header"><a href="#home" data-action="menu-home" aria-label="FreshMillers home"><img src="assets/logo.png" alt="FreshMillers" width="78" height="56"></a><h2 id="mobile-nav-title" class="nav-sr-only">FreshMillers navigation</h2><button class="icon-button" data-action="close" aria-label="Close menu">${icon('close')}</button></header><div class="drawer-body nav-drawer-body"><nav aria-label="Mobile navigation"><ul class="nav-primary-list">${menuItems(hash).map(item=>`<li><a href="${item.href}" ${item.route?`data-native-route="${item.route}"`:`data-action="${item.action}"`} ${item.active?'aria-current="page"':''}><svg class="nav-line-icon" viewBox="0 0 24 24" aria-hidden="true">${paths[item.key]}</svg><span>${esc(item.label)}</span>${arrow}</a></li>`).join('')}</ul></nav></div><footer class="drawer-footer nav-quick-bar"><button data-action="account">${icon('user')}<span>${user?'My Account':'Sign In'}</span></button><button data-action="favorites">${icon('heart')}<span>Saved Favorites</span></button></footer></aside>`;
}
