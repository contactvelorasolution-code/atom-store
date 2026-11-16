// Loaded only when an administrator uploads a branding asset.
export async function prepareLogo(file, removeBackground = true) {
  if (file.size > 3*1024*1024 || !['image/png','image/jpeg','image/webp'].includes(file.type)) throw new Error('Logo PNG, JPEG ou WebP, 3 Mo maximum.');
  const bitmap = await createImageBitmap(file);
  if (bitmap.width>4000 || bitmap.height>4000) { bitmap.close(); throw new Error('Logo limité à 4 000 pixels par côté.'); }
  const scale=Math.min(1,800/Math.max(bitmap.width,bitmap.height)), canvas=document.createElement('canvas');
  canvas.width=Math.max(1,Math.round(bitmap.width*scale)); canvas.height=Math.max(1,Math.round(bitmap.height*scale));
  const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
  if(removeBackground) {
    const image=ctx.getImageData(0,0,canvas.width,canvas.height),d=image.data,w=canvas.width,h=canvas.height;
    const corners=[0,w-1,w*(h-1),w*h-1],base=[...d.slice(0,3)];
    // Only remove a uniform, opaque border; preserve artwork disconnected from it.
    if(corners.every(i=>d[i*4+3]>245 && base.every((v,c)=>Math.abs(v-d[i*4+c])<24))) {
      const seen=new Uint8Array(w*h),queue=new Int32Array(w*h);let head=0,tail=0;
      const add=i=>{if(!seen[i]){seen[i]=1;queue[tail++]=i;}};corners.forEach(add);
      while(head<tail){const i=queue[head++],p=i*4;if(!base.every((v,c)=>Math.abs(v-d[p+c])<30))continue;d[p+3]=0;
        if(i%w)add(i-1);if(i%w<w-1)add(i+1);if(i>=w)add(i-w);if(i<w*(h-1))add(i+w);
      }ctx.putImageData(image,0,0);
    }
  }
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('Traitement du logo impossible.')),'image/png'));
}
