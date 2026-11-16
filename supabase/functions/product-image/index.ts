import {createClient} from 'npm:@supabase/supabase-js@2.119.0';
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
  const u=new URL(String(b.url||''));if(u.protocol!=='https:'||u.hostname!=='upload.wikimedia.org'||u.username||u.password||u.port||!u.pathname.startsWith('/wikipedia/commons/'))return reply(400,{error:'Source de photo invalide.'});
  const r=await fetch(u,{redirect:'error',signal:AbortSignal.timeout(15000),headers:{'User-Agent':'ATOMStoreProductImages/1.0 (contact.velorasolution@gmail.com)'}});const mime=r.headers.get('content-type')?.split(';')[0];
  if(!r.ok||!['image/jpeg','image/png','image/webp'].includes(mime||'')||Number(r.headers.get('content-length')||0)>2097152)return reply(422,{error:'Photo non exploitable.'});
  const reader=r.body!.getReader(),chunks:Uint8Array[]=[];let size=0;while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>2097152){await reader.cancel();return reply(422,{error:'Photo trop volumineuse.'});}chunks.push(value);}
  const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
  return reply(200,{data_uri:`data:${mime};base64,${btoa(binary)}`});
 }
 const name=plain(b.name).slice(0,200),category=plain(b.category).slice(0,100),sku=plain(b.sku).slice(0,100);if(name.length<3)return reply(400,{error:'Indiquez le nom précis du produit.'});
 const stop=new Set(['de','du','des','le','la','les','pour','avec','in','en','the','and','pc','produit','accessoires']);
 const terms=words(name).filter(t=>t.length>1&&!stop.has(t)),models=terms.filter(t=>/[a-z]/.test(t)&&/[0-9]/.test(t));
 const queries=[name,terms.slice(0,5).join(' ')];const found=new Map();
 for(const q of [...new Set(queries)]){
  const u=new URL('https://commons.wikimedia.org/w/api.php');u.search=new URLSearchParams({action:'query',format:'json',generator:'search',gsrsearch:q.replace(/["|{}]/g,' ')+' filetype:bitmap',gsrnamespace:'6',gsrlimit:'12',prop:'imageinfo',iiprop:'url|mime|size|extmetadata',iiurlwidth:'800',iiextmetadatafilter:'LicenseShortName|LicenseUrl|Artist|ImageDescription|Categories|AttributionRequired'}).toString();
  const data=await getJson(u);for(const p of Object.values(data.query?.pages||{}) as any[]){const info=p.imageinfo?.[0],meta=info?.extmetadata||{};if(!info||!['image/jpeg','image/png','image/webp'].includes(info.mime)||info.width<240||info.height<180)continue;
   const text=words(p.title+' '+plain(meta.ImageDescription?.value)).join(' '),title=words(p.title).join(' '),license=plain(meta.LicenseShortName?.value);
   if(!/^(CC0|Public domain|CC BY|CC-BY)/i.test(license)||/diagram|drawing|rendering|screenshot|illustration|logo|icon|schematic|ai generated/i.test(text))continue;
   if(models.some(t=>!text.includes(t)))continue;
   const hits=terms.filter(t=>text.split(' ').includes(t)).length,ratio=hits/Math.max(1,terms.length);if(ratio<.7||hits<Math.min(2,terms.length))continue;
   const url=info.thumburl||info.url;if(!url?.startsWith('https://upload.wikimedia.org/wikipedia/commons/'))continue;
   const source=info.descriptionurl;if(source===b.exclude_source)continue;
   found.set(p.pageid,{url,source,title:plain(p.title.replace(/^File:/,'')),license,license_url:plain(meta.LicenseUrl?.value),author:plain(meta.Artist?.value),query:[name,category,sku].filter(Boolean).join(' · '),score:ratio+terms.filter(t=>title.split(' ').includes(t)).length*.1+words(category).filter(t=>text.includes(t)).length*.03});
  }if(found.size>=3)break;
 }
 return reply(200,{candidates:[...found.values()].sort((a,b)=>b.score-a.score).slice(0,4),provider:'Wikimedia Commons'});
 }catch(e){return reply(400,{error:e instanceof Error?e.message:'Recherche impossible.'});}
});
