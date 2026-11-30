// Real raster photos only; no generated illustration or invented product image.
export async function whiteProductPhoto(dataUri, strict = true) {
 const match=String(dataUri).match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
 if(!match)throw new Error('Photo reçue dans un format invalide.');
 const binary=atob(match[2]),bytes=Uint8Array.from(binary,c=>c.charCodeAt(0));
 const blob=new Blob([bytes],{type:match[1]}),bitmap=await createImageBitmap(blob);
 if(bitmap.width>5000||bitmap.height>5000){bitmap.close();throw new Error('Dimensions de photo excessives.');}
 const scale=Math.min(1,(strict?700:1000)/Math.max(bitmap.width,bitmap.height)),canvas=document.createElement('canvas');canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);
 const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
 const pixels=ctx.getImageData(0,0,canvas.width,canvas.height);
 const {data}=ctx.getImageData(0,0,canvas.width,canvas.height),w=canvas.width,h=canvas.height;
 let white=0,total=0;
 for(let y=0;y<h;y+=Math.max(1,Math.floor(h/60)))for(const x of [0,w-1]){const i=(y*w+x)*4;total++;if(data[i+3]<20||(data[i]>230&&data[i+1]>230&&data[i+2]>230))white++;}
 for(let x=0;x<w;x+=Math.max(1,Math.floor(w/60)))for(const y of [0,h-1]){const i=(y*w+x)*4;total++;if(data[i+3]<20||(data[i]>230&&data[i+1]>230&&data[i+2]>230))white++;}
 if(strict&&white/total<.8)throw new Error('Le fond de cette photo ne convient pas.');
 const d=pixels.data,seen=new Uint8Array(w*h),queue=new Int32Array(w*h);let head=0,tail=0;
 const add=i=>{if(!seen[i]){seen[i]=1;queue[tail++]=i;}};
 for(let x=0;x<w;x++){add(x);add((h-1)*w+x);}for(let y=0;y<h;y++){add(y*w);add(y*w+w-1);}
 if(strict)while(head<tail){const i=queue[head++],p=i*4;if(d[p+3]>20&&!(d[p]>230&&d[p+1]>230&&d[p+2]>230))continue;d[p]=d[p+1]=d[p+2]=d[p+3]=255;if(i%w)add(i-1);if(i%w<w-1)add(i+1);if(i>=w)add(i-w);if(i<w*(h-1))add(i+w);}
 ctx.putImageData(pixels,0,0);
 // Any background is accepted: the photo is kept as found, only resized.
 if(!strict)return canvas.toDataURL('image/jpeg',.88);
 const out=document.createElement('canvas');out.width=800;out.height=600;const draw=out.getContext('2d');draw.fillStyle='#fff';draw.fillRect(0,0,800,600);const size=Math.min(740/w,540/h);draw.drawImage(canvas,(800-w*size)/2,(600-h*size)/2,w*size,h*size);
 return out.toDataURL('image/jpeg',.88);
}

// A compact visual signature catches the same photo even after JPEG recompression.
export async function productPhotoSignature(source) {
 let blob;
 if(source.startsWith('data:')){
  const m=source.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);if(!m)throw new Error('Photo actuelle illisible.');
  const raw=atob(m[2]);blob=new Blob([Uint8Array.from(raw,c=>c.charCodeAt(0))],{type:m[1]});
 }else{const r=await fetch(source);if(!r.ok)throw new Error('Photo actuelle inaccessible.');blob=await r.blob();}
 const bitmap=await createImageBitmap(blob),c=document.createElement('canvas');c.width=9;c.height=8;
 const ctx=c.getContext('2d',{willReadFrequently:true});ctx.fillStyle='#fff';ctx.fillRect(0,0,9,8);ctx.drawImage(bitmap,0,0,9,8);bitmap.close();
 const p=ctx.getImageData(0,0,9,8).data;let hash='',r=0,g=0,b=0;
 for(let y=0;y<8;y++)for(let x=0;x<8;x++){const a=(y*9+x)*4,z=a+4;hash+=(p[a]*.299+p[a+1]*.587+p[a+2]*.114)>(p[z]*.299+p[z+1]*.587+p[z+2]*.114)?'1':'0';r+=p[a];g+=p[a+1];b+=p[a+2];}
 return {hash,color:[r/64,g/64,b/64]};
}
export function sameProductPhoto(a,b) {
 if(!a?.hash||!b?.hash)return false;
 let distance=0;for(let i=0;i<64;i++)if(a.hash[i]!==b.hash[i])distance++;
 return distance<=5&&a.color.every((v,i)=>Math.abs(v-b.color[i])<18);
}
