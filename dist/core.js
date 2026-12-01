export const SHIPPING_THRESHOLD=599, SHIPPING_FEE=49;
export function money(value){return new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2}).format(value);}
export function totals(lines,code=''){
 const subtotal=round(lines.reduce((n,l)=>n+l.price*l.qty,0));
 const discount=code==='FRESH10'?round(Math.min(subtotal*.1,150)):0;
 const shipping=subtotal===0||subtotal>=SHIPPING_THRESHOLD?0:SHIPPING_FEE;
 return {subtotal,discount,shipping,total:round(subtotal-discount+shipping)};
}
export function round(n){return Math.round((n+Number.EPSILON)*100)/100;}
export function normalizeCart(cart,products){
 if(!Array.isArray(cart))return [];
 return cart.flatMap(l=>{const p=products.find(p=>p.id===l.id),v=p?.variants[l.variant]; return v?.inStock&&Number.isInteger(l.qty)&&l.qty>0?[{id:p.id,variant:l.variant,qty:Math.min(l.qty,99)}]:[];});
}
export function cartLines(cart,products){return cart.flatMap(l=>{let p=products.find(p=>p.id===l.id),v=p?.variants[l.variant];return v?[{...l,name:p.name,image:p.image,label:v.label,price:v.price}]:[];});}
export function filterProducts(products,{query='',category='all',sort='featured',featured=[]}={}){
 let out=products.filter(p=>(category==='all'||p.categories.includes(category))&&(`${p.name} ${p.description} ${p.categories.join(' ')}`.toLowerCase().includes(query.trim().toLowerCase())));
 const price=p=>p.variants[0]?.price??Infinity;
 if(sort==='name')out.sort((a,b)=>a.name.localeCompare(b.name));
 if(sort==='price-asc')out.sort((a,b)=>price(a)-price(b));
 if(sort==='price-desc')out.sort((a,b)=>price(b)-price(a));
 if(sort==='featured')out.sort((a,b)=>(featured.includes(b.id)?1:0)-(featured.includes(a.id)?1:0));
 return out;
}
