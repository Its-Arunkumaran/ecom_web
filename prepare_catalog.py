import json,re,html,concurrent.futures
from pathlib import Path
from urllib.request import Request,urlopen
from urllib.parse import quote,urlsplit,urlunsplit
from html.parser import HTMLParser
BASE=Path(__file__).parent; ASSETS=BASE/'dist/assets'; ASSETS.mkdir(parents=True,exist_ok=True)
class Doc(HTMLParser):
 def __init__(self):super().__init__();self.imgs=[];self.variations=[];self.meta={}
 def handle_starttag(self,t,a):
  d=dict(a)
  if t=='img':self.imgs.append(d)
  if d.get('data-product_variations') and not self.variations:self.variations=json.loads(d['data-product_variations'])
  if t=='meta':self.meta[d.get('property',d.get('name',''))]=d.get('content','')
def get(u):
 parts=urlsplit(u);u=urlunsplit((parts.scheme,parts.netloc,quote(parts.path,safe='/%'),parts.query,parts.fragment))
 return urlopen(Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=40).read()
def product(row):
 u=row['url'];slug=u.rstrip('/').split('/')[-1]
 try:
  raw=get(u).decode();p=Doc();p.feed(raw)
  name=html.unescape(re.sub(r'\s*[–—-]\s*Fresh Millers$','',row['title'])).strip()
  image=next((i for i in p.imgs if 'wp-post-image' in i.get('class','')),None)
  if not image:image=next((i for i in p.imgs if name.lower() in i.get('alt','').lower() and 'uploads' in i.get('src','')),None)
  imageurl=(image or {}).get('src') or p.meta.get('og:image','')
  imagepath=''
  if imageurl:
   ext=Path(imageurl.split('?')[0]).suffix.lower();ext=ext if ext in ['.jpg','.jpeg','.png','.webp'] else '.jpg'
   file=ASSETS/(slug+ext)
   if not file.exists():file.write_bytes(get(imageurl))
   imagepath='assets/'+file.name
  categories=[a.rstrip('/').split('/')[-1] for a in row['links'] if '/product-category/' in a and '/page/' not in a]
  # Product category links in single-product body; the header supplies the same 15 links on all pages.
  cats=re.findall(r'<span[^>]*class="posted_in"[^>]*>(.*?)</span>',raw,re.S)
  if cats:categories=re.findall(r'/product-category/([^/]+)/',cats[0])
  variants=[]
  for v in p.variations:
   if not v.get('variation_is_active',True):continue
   label=next(iter(v.get('attributes',{}).values()),'Standard')
   variants.append({'label':label,'price':v.get('display_price',0),'inStock':v.get('is_in_stock',True)})
  desc=re.search(r'<div[^>]*class="[^"]*woocommerce-product-details__short-description[^"]*"[^>]*>(.*?)</div>',raw,re.S)
  description=html.unescape(re.sub('<[^>]+>',' ',desc.group(1))) if desc else ''
  description=re.sub(r'\s+',' ',description).strip()
  if not description:
   text=row['text']; pos=text.rfind(name+'\n');description=text[pos+len(name):].split('Ingredients')[0].strip() if pos>=0 else ''
  if not variants:
   price=re.search(r'"price"\s*:\s*"?([\d.]+)',raw)
   if price:variants=[{'label':'Standard','price':float(price.group(1)),'inStock':'outofstock' not in raw[:300]}]
  variants.sort(key=lambda v:v['price'])
  return {'id':slug,'name':name.title().replace('Rbc','RBC'),'description':description,'image':imagepath,'categories':list(dict.fromkeys(categories)),'variants':variants,'available':bool(variants),'source':u}
 except Exception as e:return {'error':str(e),'source':u,'id':slug}
rows=json.loads((BASE.parent/'audit/crawl.json').read_text(encoding='utf-8')); rows=[r for r in rows if '/product/' in r['url']]
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
 products=list(pool.map(product,rows))
products.sort(key=lambda x:x.get('name',x['id']))
(BASE/'catalog-source.json').write_text(json.dumps(products,indent=2,ensure_ascii=False),encoding='utf-8')
public=[{k:v for k,v in p.items() if k!='source'} for p in products if 'error' not in p]
(BASE/'dist/catalog.json').write_text(json.dumps(public,ensure_ascii=False),encoding='utf-8')
raw=get('https://freshmillers.com/').decode();d=Doc();d.feed(raw)
logos=[i for i in d.imgs if 'logo' in (i.get('alt','')+' '+i.get('src','')).lower()]
if logos:
 logo=logos[0].get('src');(ASSETS/'logo.png').write_bytes(get(logo)); print('Logo',logo)
print('PRODUCTS',len(public),'ERRORS',[p for p in products if 'error' in p], 'VARIANTS',sum(len(p['variants']) for p in public))
