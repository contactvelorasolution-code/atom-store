import {createClient} from 'npm:@supabase/supabase-js@2.119.0';
import {englishImageKeywords,productImageQuery} from '../../../src/image-keywords.js';
const bingImageHost=(host:string)=>host==='th.bing.com'||/^tse[0-9]\.mm\.bing\.net$/.test(host);
const origins=new Set(['https://atom-store-pi.vercel.app','https://atom-store-contactvelorasolution-3816.vercel.app']);
const plain=(v:unknown)=>String(v||'').replace(/<[^>]*>/g,' ').replace(/&[^;]+;/g,' ').replace(/\s+/g,' ').trim().slice(0,600);
const words=(v:string)=>v.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().match(/[a-z0-9]+/g)||[];
async function getJson(url:URL){const r=await fetch(url,{headers:{'User-Agent':'ATOMStoreProductImages/1.0 (contact.velorasolution@gmail.com)'},signal:AbortSignal.timeout(15000)});if(!r.ok)throw new Error('La source de photos est temporairement indisponible.');return r.json();}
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
 const bodyText=await req.text();if(bodyText.length>4096)return reply(413,{error:'Requête trop volumineuse.'});const b=JSON.parse(bodyText);
 if(b.action==='download'){
  const u=new URL(String(b.url||''));if(u.protocol!=='https:'||!bingImageHost(u.hostname)||u.username||u.password||u.port||!u.pathname.startsWith('/th'))return reply(400,{error:'Source de photo invalide.'});
  const r=await fetch(u,{redirect:'error',signal:AbortSignal.timeout(15000),headers:{'User-Agent':'ATOMStoreProductImages/1.0 (contact.velorasolution@gmail.com)'}});const mime=r.headers.get('content-type')?.split(';')[0];
  if(!r.ok||!['image/jpeg','image/png','image/webp'].includes(mime||'')||Number(r.headers.get('content-length')||0)>2097152)return reply(422,{error:'Photo non exploitable.'});
  const reader=r.body!.getReader(),chunks:Uint8Array[]=[];let size=0;while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>2097152){await reader.cancel();return reply(422,{error:'Photo trop volumineuse.'});}chunks.push(value);}
  if(size<4000)return reply(422,{error:'Aucune photo exploitable pour cette requête.'});
  const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
  return reply(200,{data_uri:`data:${mime};base64,${btoa(binary)}`});
 }
 const name=plain(b.name).slice(0,200),category=plain(b.category).slice(0,100);if(name.length<3)return reply(400,{error:'Indiquez le nom précis du produit.'});
 const variant=Number.isInteger(b.variant)?Math.max(0,Math.min(10000,b.variant)):0;
 const candidates=Array.from({length:8},(_,i)=>{
  const query=productImageQuery({name,category,sku:plain(b.sku).slice(0,100)},variant+i),url=new URL('https://tse1.mm.bing.net/th');
  url.search=new URLSearchParams({q:query,w:'800',h:'600',c:'7',rs:'1',p:'0',pid:'1.7',mkt:'en-US',adlt:'strict'}).toString();
  return {url:url.href,source:'https://www.bing.com/images/search?q='+encodeURIComponent(query),title:query,license:'Droits définis par le site source',license_url:'',author:'Bing Images · résultat par requête',query,variant:variant+i};
 });
 return reply(200,{candidates,provider:'Bing Images query thumbnail',query:candidates[0].query});
 }catch(e){return reply(400,{error:e instanceof Error?e.message:'Recherche impossible.'});}
});
