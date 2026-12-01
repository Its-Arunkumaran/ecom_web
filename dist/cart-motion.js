// Fixed-position thumbnails use sampled quadratic curves so they can fly
// across scroll containers without clipping or affecting page layout.
export function flightKeyframes(start,end){
 const control={x:start.x+(end.x-start.x)*.58,y:Math.max(-100,Math.min(start.y,end.y)-160)};
 return Array.from({length:41},(_,i)=>{
  const t=i/40,u=1-t;
  const x=u*u*start.x+2*u*t*control.x+t*t*end.x;
  const y=u*u*start.y+2*u*t*control.y+t*t*end.y;
  return {offset:t,transform:`translate3d(${x-start.x}px, ${y-start.y}px, 0) scale(${1-.84*t*t}) rotate(${-12*Math.sin(Math.PI*t)}deg)`,opacity:1-.65*t*t*t};
 });
}

export function createCartMotion({onLand}){
 const flights=new Set();
 let cartPulse,badgePulse;
 const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 function pulse(){
  if(reduced())return;
  const bag=document.querySelector('.bag-button'),badge=document.querySelector('#bag-count');
  cartPulse?.cancel();badgePulse?.cancel();
  cartPulse=bag?.animate([
   {transform:'translateY(0) scale(1)'},
   {transform:'translateY(-5px) scale(1.12)',offset:.35},
   {transform:'translateY(1px) scale(.97)',offset:.7},
   {transform:'translateY(0) scale(1)'}
  ],{duration:420,easing:'ease-out'});
  if(badge&&!badge.hidden)badgePulse=badge.animate([
   {transform:'scale(.65)'},{transform:'scale(1.3)',offset:.5},{transform:'scale(1)'}
  ],{duration:350,easing:'ease-out'});
 }
 function settle(flight,land=true){
  if(!flights.delete(flight))return;
  flight.image.remove();onLand();
  if(land)pulse();
 }
 function finishAll(){
  for(const flight of [...flights]){flight.animation.cancel();settle(flight,false)}
 }
 window.addEventListener('resize',finishAll,{passive:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)finishAll()});
 window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change',finishAll);
 return {
  get pending(){return flights.size},
  flyFrom(button){
   if(reduced())return;
   const original=button.closest('.product-card')?.querySelector('.product-image img');
   const target=document.querySelector('.bag-icon');
   if(!original||!target||!original.animate||!original.complete||!original.naturalWidth)return;
   const source=original.getBoundingClientRect(),cart=target.getBoundingClientRect();
   if(!source.width||!cart.width)return;
   const start={x:source.left+source.width/2,y:source.top+source.height/2};
   const end={x:cart.left+cart.width/2,y:cart.top+cart.height/2};
   const size=Math.max(56,Math.min(source.width*.48,120));
   const image=original.cloneNode(false);
   image.removeAttribute('id');image.removeAttribute('loading');
   image.className='cart-flying-thumbnail';image.alt='';image.setAttribute('aria-hidden','true');
   Object.assign(image.style,{left:`${start.x-size/2}px`,top:`${start.y-size/2}px`,width:`${size}px`,height:`${size}px`});
   document.body.append(image);
   const duration=Math.min(1050,700+Math.hypot(end.x-start.x,end.y-start.y)*.24);
   const animation=image.animate(flightKeyframes(start,end),{duration,easing:'cubic-bezier(.35,0,.45,1)',fill:'forwards'});
   const flight={image,animation};flights.add(flight);
   animation.finished.then(()=>settle(flight),()=>settle(flight,false));
  }
 };
}
