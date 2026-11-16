// Preserve brands/model references while translating common product vocabulary.
export function englishImageKeywords(name,category='') {
 let q=String(name||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'');
 const phrases=[[/\b(clavier sans fil)\b/gi,'wireless keyboard'],[/\b(souris sans fil)\b/gi,'wireless mouse'],[/\b(disque dur externe)\b/gi,'external hard drive'],[/\b(disque dur)\b/gi,'hard drive'],[/\b(carte m[eé]moire)\b/gi,'memory card'],[/\b(carte graphique)\b/gi,'graphics card'],[/\b(ordinateur portable)\b/gi,'laptop'],[/\b(cl[eé] usb)\b/gi,'USB flash drive'],[/\b(casque audio)\b/gi,'headphones'],[/\b(sans fil)\b/gi,'wireless'],[/\b(clavier)\b/gi,'keyboard'],[/\b(souris)\b/gi,'mouse'],[/\b([eé]cran)\b/gi,'monitor'],[/\b(chargeur)\b/gi,'charger'],[/\b(adaptateur)\b/gi,'adapter'],[/\b(convertisseur)\b/gi,'converter'],[/\b(c[aâ]ble)\b/gi,'cable'],[/\b([eé]couteurs)\b/gi,'earphones'],[/\b(enceinte)\b/gi,'speaker'],[/\b(imprimante)\b/gi,'printer'],[/\b(ventilateur)\b/gi,'fan'],[/\b(alimentation)\b/gi,'power supply'],[/\b(m[eé]moire vive)\b/gi,'RAM'],[/\b(occasion)\b/gi,''],[/\b(neuf|neuve)\b/gi,''],[/\b(avec)\b/gi,'with'],[/\b(pour)\b/gi,'for']];
 for(const [pattern,value] of phrases)q=q.replace(pattern,value);
 if(q.trim().length<3)q=String(category||'computer accessory');
 return q.replace(/\s+/g,' ').trim().slice(0,250);
}
