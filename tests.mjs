import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {totals,normalizeCart,cartLines,filterProducts} from './dist/core.js';
import {createCartMotion,flightKeyframes} from './dist/cart-motion.js';
const products=JSON.parse(await readFile(new URL('./dist/catalog.json',import.meta.url),'utf8'));
test('imported catalog has all 180 products and local genuine images',async()=>{assert.equal(products.length,180);assert.equal(new Set(products.map(p=>p.id)).size,180);for(const p of products){assert.ok(p.name);assert.ok(p.description);assert.match(p.image,/^assets\//);await access(new URL('./dist/'+p.image,import.meta.url));for(const v of p.variants){assert.ok(Number.isFinite(v.price)&&v.price>0);assert.equal(typeof v.inStock,'boolean')}}});
test('official variant prices are preserved independently',()=>{const p=products.find(p=>p.id==='enriched-wheat-flour-2');assert.equal(p.variants.find(v=>v.label==='250gms').price,27.5);assert.equal(p.variants.find(v=>v.label==='1kg').price,110);const b=products.find(p=>p.id==='bajra-dosa-mix');assert.equal(b.variants.find(v=>v.label==='500gm').price,108.5)});
test('cart sanitizes unknown products, invalid variants and quantities',()=>{const id=products.find(p=>p.variants.some(v=>v.inStock)).id,vi=products.find(p=>p.id===id).variants.findIndex(v=>v.inStock);assert.deepEqual(normalizeCart([{id:'bad',variant:0,qty:1},{id,variant:999,qty:1},{id,variant:vi,qty:-1},{id,variant:vi,qty:2.5},{id,variant:vi,qty:1000}],products),[{id,variant:vi,qty:99}]);assert.deepEqual(normalizeCart({},products),[])});
test('totals calculate exact variants, discounts, cap and delivery threshold',()=>{const p=products.find(p=>p.id==='enriched-wheat-flour-2'),vi=p.variants.findIndex(v=>v.label==='250gms');const ls=cartLines([{id:p.id,variant:vi,qty:3}],products);assert.deepEqual(totals(ls,'FRESH10'),{subtotal:82.5,discount:8.25,shipping:49,total:123.25});assert.equal(totals([{price:599,qty:1}]).shipping,0);assert.equal(totals([{price:598.99,qty:1}]).shipping,49);assert.equal(totals([{price:3000,qty:1}],'FRESH10').discount,150);assert.equal(totals([{price:100,qty:1}],'INVALID').discount,0);assert.equal(totals([]).total,0)});
test('search and categories compose without mutating catalog',()=>{const before=products.map(p=>p.id);const out=filterProducts(products,{query:'dosa',category:'idly-dosa-preps',sort:'price-asc'});assert.ok(out.length>0);assert.ok(out.every(p=>p.categories.includes('idly-dosa-preps')&&(`${p.name} ${p.description} ${p.categories}`.toLowerCase().includes('dosa'))));for(let i=1;i<out.length;i++)assert.ok((out[i-1].variants[0]?.price??Infinity)<=(out[i].variants[0]?.price??Infinity));assert.deepEqual(products.map(p=>p.id),before);assert.equal(filterProducts(products,{query:'zzz-no-match-4321'}).length,0)});
test('storefront contains no redirects or runtime links to the old website',async()=>{for(const file of ['index.html','styles.css','app.js','core.js','catalog.json']){const content=await readFile(new URL('./dist/'+file,import.meta.url),'utf8');assert.ok(!/https?:\/\/(?:www\.)?freshmillers\.com/i.test(content),file)}});

// A small DOM stand-in lets animation promises finish out of order without
// timing-dependent sleeps or a dependency on a particular screen resolution.
function motionFixture(t,{reduced=false}={}){
 const previousWindow=globalThis.window,previousDocument=globalThis.document;
 const animations=[],images=new Set(),handlers={};
 const pulse=()=>({cancel(){}});
 const original={complete:true,naturalWidth:400,animate:pulse,getBoundingClientRect:()=>({left:40,top:360,width:240,height:240}),cloneNode:()=>{
  const image={style:{},removeAttribute(){},setAttribute(){},remove(){images.delete(image)},animate(frames,options){
   let finish,reject;const finished=new Promise((resolve,rej)=>{finish=resolve;reject=rej});
   const animation={finished,finish,cancel:()=>reject(Error('cancelled')),frames,options};animations.push(animation);return animation;
  }};return image;
 }};
 const bag={animate:pulse},badge={hidden:false,animate:pulse};
 globalThis.window={matchMedia:()=>({matches:reduced,addEventListener(){}}),addEventListener:(event,fn)=>{handlers[event]=fn}};
 globalThis.document={hidden:false,addEventListener:(event,fn)=>{handlers[event]=fn},body:{append:image=>images.add(image)},querySelector:selector=>selector==='.bag-icon'?{getBoundingClientRect:()=>({left:1000,top:30,width:20,height:20})}:selector==='.bag-button'?bag:badge};
 t.after(()=>{globalThis.window=previousWindow;globalThis.document=previousDocument});
 return {button:{closest:()=>({querySelector:()=>original})},animations,images,handlers};
}
test('parallel flights settle independently and clean up their thumbnails',async t=>{
 const f=motionFixture(t),landed=[];
 const motion=createCartMotion({onLand:()=>landed.push(3-motion.pending)});
 for(let i=0;i<3;i++)motion.flyFrom(f.button);
 assert.equal(motion.pending,3);assert.equal(f.images.size,3);
 for(const index of [1,0,2]){f.animations[index].finish();await f.animations[index].finished;}
 assert.deepEqual(landed,[1,2,3]);assert.equal(motion.pending,0);assert.equal(f.images.size,0);
});
test('resize cancels pending flights without double-counting arrivals',async t=>{
 const f=motionFixture(t);let arrivals=0;
 const motion=createCartMotion({onLand:()=>arrivals++});
 motion.flyFrom(f.button);motion.flyFrom(f.button);f.handlers.resize();
 await Promise.allSettled(f.animations.map(a=>a.finished));
 assert.equal(motion.pending,0);assert.equal(f.images.size,0);assert.equal(arrivals,2);
});
test('reduced motion skips image flight and delayed count state',t=>{
 const f=motionFixture(t,{reduced:true});const motion=createCartMotion({onLand:()=>assert.fail('No delayed landing should be scheduled')});
 motion.flyFrom(f.button);assert.equal(motion.pending,0);assert.equal(f.images.size,0);assert.equal(f.animations.length,0);
});
test('flight ends at the cart icon with shrinking and fading along a curved path',()=>{
 const frames=flightKeyframes({x:120,y:600},{x:1080,y:45});
 assert.match(frames[0].transform,/translate3d\(0px, 0px, 0\) scale\(1\)/);
 assert.match(frames.at(-1).transform,/translate3d\(960px, -555px, 0\)/);
 assert.ok(frames.at(-1).opacity<.5);assert.equal(frames.at(-1).offset,1);
 const middle=frames[20].transform.match(/translate3d\(([-\d.]+)px, ([-\d.]+)px/);
 assert.ok(Number(middle[2])<(-555/2)-50,'The midpoint must lift above a straight-line flight');
});
import {parseViewRoute,findTrackedOrder,searchStores,validateInquiry} from './dist/view-utils.js';
import {REFERENCE_CATEGORIES,STORES} from './dist/reference-data.js';
import {FAME_DATA} from './dist/fame-data.js';
import {filterReviews} from './dist/wall-of-fame.js';
import {launchProducts} from './dist/new-launches.js';
import {menuItems} from './dist/mobile-navigation.js';

test('mobile navigation exposes eight native destinations and one active page',()=>{
 const items=menuItems('#/track-order?order=FM-123');
 assert.equal(items.length,8);assert.equal(new Set(items.map(i=>i.href)).size,8);
 assert.deepEqual(items.filter(i=>i.active).map(i=>i.key),['track']);
 assert.equal(menuItems('')[0].active,true);
 assert.equal(menuItems('#/product-category/new-launches/').find(i=>i.key==='new').active,true);
 assert.equal(menuItems('#shop').find(i=>i.key==='shop').active,true);
 assert.ok(items.every(i=>i.href.startsWith('#')));
});

test('New Launches matches all eight reference products and starting prices',()=>{
 const expected={'arisi-vadagam-mix':38.7,'ayush-powder':93,'dai-add-on':136.3,'jack-fruit-flour':83.2,'makhana-malt':175.3,'moringa-powder':83.2,'mustard-powder':37,'pana-kilangu-powder':90.3};
 const launches=launchProducts(products);assert.equal(launches.length,8);
 assert.equal(parseViewRoute('#/product-category/new-launches/').view,'product-category/new-launches');
 assert.deepEqual(launches.map(p=>p.id).sort(),Object.keys(expected).sort());
 for(const p of launches){assert.equal(p.variants[0].price,expected[p.id]);assert.equal(p.variants.length,2)}
});
test('New Launches composes search, sorting and availability within its category',()=>{
 assert.equal(launchProducts(products,{query:'MAKHANA'})[0].id,'makhana-malt');
 assert.equal(launchProducts(products,{sort:'price-asc'})[0].id,'mustard-powder');
 assert.equal(launchProducts(products,{sort:'price-desc'})[0].id,'makhana-malt');
 assert.equal(launchProducts(products,{query:'no-such-product'}).length,0);
 const synthetic=[{id:'a',name:'A',description:'',categories:['new-launches'],variants:[{price:5,inStock:false}]},{id:'b',name:'B',description:'',categories:['new-launches'],variants:[{price:8,inStock:true}]}];
 assert.deepEqual(launchProducts(synthetic,{inStock:true}).map(p=>p.id),['b']);
});

test('Wall of Fame preserves the complete imported review and media collection',async()=>{
 assert.equal(parseViewRoute('#/wall-of-fame-2').view,'wall-of-fame-2');
 assert.equal(FAME_DATA.reviews.length,9);assert.equal(FAME_DATA.videos.length,5);assert.equal(FAME_DATA.posts.length,10);
 assert.equal(new Set(FAME_DATA.videos.map(v=>v.id)).size,5);
 for(const video of FAME_DATA.videos){assert.match(video.id,/^[\w-]{11}$/);await access(new URL('./dist/'+video.image,import.meta.url))}
 for(const post of FAME_DATA.posts)assert.match(post.code,/^[\w-]+$/);
});
test('review search matches imported names and feedback without altering the snapshot',()=>{
 assert.equal(filterReviews(FAME_DATA.reviews,' PARKING ')[0].name,'sricharan s');
 assert.equal(filterReviews(FAME_DATA.reviews,'vasumathy').length,1);
 assert.equal(filterReviews(FAME_DATA.reviews,'no-matching-review').length,0);
 assert.equal(filterReviews(FAME_DATA.reviews,'').length,9);
});

test('native routes accept reloadable hashes and order confirmation deep links',()=>{
 assert.deepEqual(parseViewRoute('#/track-order/?order=FM-123'),{view:'track-order',order:'FM-123'});
 assert.equal(parseViewRoute('#/the-story').view,'the-story');
 assert.equal(parseViewRoute('#shop').view,null);
});
test('tracking requires matching order ID and billing email',()=>{
 const order={id:'FM-123',email:'shopper@example.test'};
 assert.equal(findTrackedOrder([order],' fm-123 ',' SHOPPER@example.test '),order);
 assert.equal(findTrackedOrder([order],'FM-123','other@example.test'),null);
 assert.equal(findTrackedOrder([order],'','shopper@example.test'),null);
});
test('reference categories and stores remain complete and searchable',()=>{
 assert.equal(REFERENCE_CATEGORIES.length,18);assert.equal(new Set(REFERENCE_CATEGORIES.map(c=>c.id)).size,18);
 assert.equal(STORES.length,7);assert.equal(searchStores(STORES,'nanganallur')[0].name,'Nanganallur');
 assert.equal(searchStores(STORES,'600 061').length,1);
 assert.equal(searchStores(STORES,'no-such-store').length,0);
});
test('inquiries reject invalid or oversized input before local saving',()=>{
 const valid={name:'Demo Visitor',email:'visitor@example.test',subject:'Grinding',message:'A fictional demo inquiry.'};
 assert.equal(validateInquiry(valid),'');
 for(const change of [{name:' '},{email:'bad'},{subject:' '},{message:'short'},{message:'x'.repeat(2001)}])assert.ok(validateInquiry({...valid,...change}));
});
