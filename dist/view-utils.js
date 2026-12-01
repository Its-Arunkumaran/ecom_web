export const NATIVE_ROUTES=['our-categories','the-story','track-order','contact-us','wall-of-fame-2','product-category/new-launches'];
export function parseViewRoute(hash=''){
 const [raw,query='']=hash.replace(/^#/,'').split('?');
 const path=raw.replace(/^\/+|\/+$/g,'');
 return {view:NATIVE_ROUTES.includes(path)?path:null,order:new URLSearchParams(query).get('order')||''};
}
export function findTrackedOrder(orders,id,email){
 if(!Array.isArray(orders)||!id?.trim()||!email?.trim())return null;
 return orders.find(o=>typeof o.id==='string'&&typeof o.email==='string'&&o.id.toUpperCase()===id.trim().toUpperCase()&&o.email.toLowerCase()===email.trim().toLowerCase())||null;
}
export function searchStores(stores,query=''){
 const q=query.trim().toLowerCase();return stores.filter(s=>`${s.name} ${s.address} ${s.phone}`.toLowerCase().includes(q));
}
export function validateInquiry(data){
 if(!data.name?.trim())return 'Please enter your name.';
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email?.trim()||''))return 'Please enter a valid email address.';
 if(!data.subject?.trim())return 'Please add a subject.';
 if((data.message?.trim().length||0)<10)return 'Please add a message of at least 10 characters.';
 if(data.name.length>70||data.email.length>120||data.subject.length>120||data.message.length>2000)return 'Please shorten the form fields to their displayed limits.';
 return '';
}
