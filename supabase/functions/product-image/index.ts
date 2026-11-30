import {createClient} from 'npm:@supabase/supabase-js@2.119.0';
import {productImageQuery,topImageQuery,exactImageQueries,productTerms,scoreImageCandidate,parseBingImages} from '../../../src/image-keywords.js';
const bingImageHost=(host:string)=>host==='th.bing.com'||/^tse[0-9]\.mm\.bing\.net$/.test(host);
const origins=new Set(['https://atom-store-pi.vercel.app','https://atom-store-contactvelorasolution-3816.vercel.app']);
const plain=(v:unknown)=>String(v||'').replace(/<[^>]*>/g,' ').replace(/&[^;]+;/g,' ').replace(/\s+/g,' ').trim().slice(0,600);
const BROWSER={'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36','Accept-Language':'en-US,en;q=0.9,fr;q=0.8'};
const MAX=4*1024*1024;
// Public HTTPS image hosts only: no credentials, ports, IP literals or internal names.
function publicImageUrl(raw:string){
 const u=new URL(raw);
 if(u.protocol!=='https:'||u.username||u.password||u.port)return null;
 const h=u.hostname.toLowerCase();
 if(!h.includes('.')||/^[0-9.]+$/.test(h)||h.includes(':')||/(^|\.)(localhost|local|internal|lan|home|corp|supabase\.co|supabase\.in)$/.test(h))return null;
 return u;
}
async function bingResults(query:string){
 const u=new URL('https://www.bing.com/images/async');
 u.search=new URLSearchParams({q:query,first:'0',count:'35',mmasync:'1',adlt:'strict',setlang:'en',cc:'US',qft:'+filterui:photo-photo'}).toString();
 const r=await fetch(u,{headers:{...BROWSER,Accept:'text/html'},signal:AbortSignal.timeout(12000)});
 if(!r.ok)return [];
 return parseBingImages(await r.text());
}
function thumbUrl(turl:string){
 try{const u=new URL(turl);if(!bingImageHost(u.hostname))return '';u.searchParams.set('w','800');u.searchParams.set('h','800');u.searchParams.set('c','7');return u.href;}catch{return '';}
}
async function download(url:URL){
 let current=url;
 for(let hop=0;hop<3;hop++){
  const r=await fetch(current,{redirect:'manual',signal:AbortSignal.timeout(15000),headers:{...BROWSER,Accept:'image/avif,image/webp,image/png,image/jpeg,*/*;q=0.5',Referer:current.origin+'/'}});
  if(r.status>=300&&r.status<400){const next=r.headers.get('location');await r.body?.cancel();const target=next?publicImageUrl(new URL(next,current).href):null;if(!target)throw new Error('Redirection refusée.');current=target;continue;}
  const mime=r.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
  if(!r.ok||!['image/jpeg','image/png','image/webp'].includes(mime||'')||Number(r.headers.get('content-length')||0)>MAX){await r.body?.cancel();throw new Error('Photo non exploitable.');}
  const reader=r.body!.getReader(),chunks:Uint8Array[]=[];let size=0;
  while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>MAX){await reader.cancel();throw new Error('Photo trop volumineuse.');}chunks.push(value);}
  if(size<4000)throw new Error('Photo trop petite.');
  const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}
  let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
  return `data:${mime};base64,${btoa(binary)}`;
 }
 throw new Error('Trop de redirections.');
}
Deno.serve(async req=>{
 const origin=req.headers.get('origin')||'',headers={'Content-Type':'application/json','Access-Control-Allow-Origin':origins.has(origin)?origin:'https://atom-store-pi.vercel.app','Access-Control-Allow-Headers':'authorization,apikey,content-type,x-client-info','Access-Control-Allow-Methods':'POST,OPTIONS','Cache-Control':'no-store','Vary':'Origin'};
 const reply=(status:number,body:unknown)=>new Response(JSON.stringify(body),{status,headers});
 if(origin&&!origins.has(origin))return reply(403,{error:'Origine non autorisée.'});
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers});if(req.method!=='POST')return reply(405,{error:'POST requis.'});
 try{
 const token=req.headers.get('authorization');if(!token?.startsWith('Bearer '))return reply(401,{error:'Connexion requise.'});
 const c=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_ANON_KEY')!,{global:{headers:{Authorization:token}},auth:{persistSession:false}});
 const {data:user,error:authError}=await c.auth.getUser(token.slice(7));if(authError||!user.user)return reply(401,{error:'Session expirée.'});
 const {data:allowed,error:roleError}=await c.rpc('atom_team_authorized');if(roleError||allowed!==true)return reply(403,{error:'Administrateur requis.'});
 const bodyText=await req.text();if(bodyText.length>8192)return reply(413,{error:'Requête trop volumineuse.'});const b=JSON.parse(bodyText);
 if(b.action==='download'){
  const u=publicImageUrl(String(b.url||''));if(!u)return reply(400,{error:'Source de photo invalide.'});
  try{return reply(200,{data_uri:await download(u)});}catch(e){return reply(422,{error:e instanceof Error?e.message:'Photo non exploitable.'});}
 }
 const product={name:plain(b.name).slice(0,200),category:plain(b.category).slice(0,100),sku:plain(b.sku).slice(0,100),color:plain(b.color).slice(0,40)};
 if(product.name.length<3)return reply(400,{error:'Indiquez le nom précis du produit.'});
 const variant=Number.isInteger(b.variant)?Math.max(0,Math.min(10000,b.variant)):0;
 // 1. Real search results for precise queries, scored against name, model, reference and category.
 const queries=exactImageQueries(product),terms=productTerms(product);
 const lists=await Promise.all(queries.map(q=>bingResults(q).catch(()=>[])));
 const seen=new Set<string>(),ranked:any[]=[];
 lists.forEach((list,qi)=>list.forEach((item:any,i:number)=>{
  const key=(item.murl||item.turl).split('?')[0];if(seen.has(key))return;seen.add(key);
  const {score,strong}=scoreImageCandidate(product,item,terms);
  ranked.push({...item,score:score-qi*.5-i*.04,strong,query:queries[qi]});
 }));
 ranked.sort((a,b)=>Number(b.strong)-Number(a.strong)||b.score-a.score);
 const exact=ranked.filter(r=>r.strong);
 // 0. Proven approach first: Bing's top image for a short precise query (name + English type, fr-FR market).
 const top=(v:number)=>{const query=topImageQuery(product,v),url=new URL('https://tse1.mm.bing.net/th');url.search=new URLSearchParams({q:query,w:'800',h:'600',c:'7',rs:'1',p:'0',pid:'1.7',mkt:'fr-FR',adlt:'strict'}).toString();return {url:url.href,alt:'',source:'https://www.bing.com/images/search?q='+encodeURIComponent(query),title:query,license:'Droits définis par le site source',license_url:'',author:'Bing Images · meilleur résultat',query,variant:v,exact:true,top:true};};
 if(b.mode!=='verified'){
  const verified=exact.slice(variant,variant+3).map((r,i)=>({url:thumbUrl(r.turl)||r.murl,alt:r.murl&&thumbUrl(r.turl)?r.murl:'',source:r.purl||'',title:r.t||r.query,license:'Droits définis par le site source',license_url:'',author:'Bing Images · résultat vérifié',query:r.query,variant:variant+i,exact:true}));
  const candidates=[top(variant),...verified,top(variant+1),top(variant+2),top(variant+3)];
  return reply(200,{candidates,provider:'Bing Images · meilleur résultat',query:candidates[0].query,matches:exact.length});
 }
 if(exact.length){
  const candidates=exact.slice(variant,variant+8).map((r,i)=>{
   const page=(()=>{try{const u=new URL(r.purl);return u.protocol==='https:'?u:null;}catch{return null;}})();
   return {url:thumbUrl(r.turl)||r.murl,alt:r.murl&&thumbUrl(r.turl)?r.murl:'',source:page?.href||'https://www.bing.com/images/search?q='+encodeURIComponent(r.query),title:r.t||r.query,license:'Droits définis par le site source',license_url:'',author:page?page.hostname.replace(/^www\./,''):'Bing Images',query:r.query,variant:variant+i,score:Math.round(r.score*10)/10,exact:true};
  });
  if(candidates.length)return reply(200,{candidates,provider:'Bing Images · résultats vérifiés',query:queries[0],matches:exact.length});
  return reply(200,{candidates:[],message:'Aucune autre photo exacte pour ce produit.',matches:exact.length});
 }
 // 2. Nothing matched the exact model: fall back to the previous query thumbnails, flagged as approximate.
 const candidates=Array.from({length:6},(_,i)=>{
  const query=productImageQuery(product,variant+i),url=new URL('https://tse1.mm.bing.net/th');
  url.search=new URLSearchParams({q:query,w:'800',h:'600',c:'7',rs:'1',p:'0',pid:'1.7',mkt:'en-US',adlt:'strict'}).toString();
  return {url:url.href,alt:'',source:'https://www.bing.com/images/search?q='+encodeURIComponent(query),title:query,license:'Droits définis par le site source',license_url:'',author:'Bing Images · résultat par requête',query,variant:variant+i,exact:false};
 });
 return reply(200,{candidates,provider:'Bing Images query thumbnail',query:candidates[0].query,matches:0,models:terms.models});
 }catch(e){return reply(400,{error:e instanceof Error?e.message:'Recherche impossible.'});}
});
