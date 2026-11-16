// Preserve brands/model references while translating common product vocabulary.
export function englishImageKeywords(name,category='') {
 let q=String(name||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'');
 const phrases=[[/\b(clavier sans fil)\b/gi,'wireless keyboard'],[/\b(souris sans fil)\b/gi,'wireless mouse'],[/\b(disque dur externe)\b/gi,'external hard drive'],[/\b(disque dur)\b/gi,'hard drive'],[/\b(carte m[eé]moire)\b/gi,'memory card'],[/\b(carte graphique)\b/gi,'graphics card'],[/\b(ordinateur portable)\b/gi,'laptop'],[/\b(cl[eé] usb)\b/gi,'USB flash drive'],[/\b(casque audio)\b/gi,'headphones'],[/\b(sans fil)\b/gi,'wireless'],[/\b(clavier)\b/gi,'keyboard'],[/\b(souris)\b/gi,'mouse'],[/\b([eé]cran)\b/gi,'monitor'],[/\b(chargeur)\b/gi,'charger'],[/\b(adaptateur)\b/gi,'adapter'],[/\b(convertisseur)\b/gi,'converter'],[/\b(c[aâ]ble)\b/gi,'cable'],[/\b([eé]couteurs)\b/gi,'earphones'],[/\b(enceinte)\b/gi,'speaker'],[/\b(imprimante)\b/gi,'printer'],[/\b(ventilateur)\b/gi,'fan'],[/\b(alimentation)\b/gi,'power supply'],[/\b(m[eé]moire vive)\b/gi,'RAM'],[/\b(occasion)\b/gi,''],[/\b(neuf|neuve)\b/gi,''],[/\b(avec)\b/gi,'with'],[/\b(pour)\b/gi,'for']];
 for(const [pattern,value] of phrases)q=q.replace(pattern,value);
 if(q.trim().length<3)q=String(category||'computer accessory');
 return q.replace(/\s+/g,' ').trim().slice(0,250);
}

// Same query-driven Bing thumbnail approach used by StockFlow.
export function productImageQuery(product,variant=0) {
 const clean=v=>String(v||'').replace(/[^\p{L}\p{N}+.\-/ ]/gu,' ').replace(/\s+/g,' ').trim();
 let name=englishImageKeywords(clean(product.name));const sku=clean(product.sku);if(sku.length<=40&&/[a-z]/i.test(sku)&&/[0-9]/.test(sku)&&!/[0-9a-f]{8}-[0-9a-f]{4}/i.test(sku)&&!name.toLowerCase().includes(sku.toLowerCase()))name+=' '+sku;const category=englishImageKeywords(clean(product.category||''));
 const hay=`${product.name||''} ${product.category||''} ${name}`.toLowerCase();
 const kinds=[[/tablet|tablette|x360|flip|yoga|surface pro|2.?in.?1|convertible/,['2-in-1 tablet laptop PC','convertible laptop tablet','tablet PC keyboard']],
 [/all.?in.?one|tout.?en.?un|\baio\b/,['all in one desktop computer','all in one PC']],
 [/mini.?pc|\bnuc\b|micro.?pc|tiny/,['mini desktop PC','small form factor mini PC']],
 [/desktop|unit[eé] centrale|\buc\b|tower|\bsff\b/,['desktop computer PC tower','desktop PC product photo']],
 [/ordinateur portable|laptop|notebook|thinkpad|latitude|elitebook|probook|ideapad|vivobook|macbook/,['laptop notebook PC','laptop front view','laptop open screen']]];
 const types=[[/8.?in.?1|[4-9].?en.?1|hub/, 'USB hub'],[/tapis|mouse ?pad/,'mouse pad'],[/powerbank|power bank/,'power bank'],[/batterie|battery/,'laptop battery'],[/chargeur|charger|power adapter/,'charger power adapter'],[/clavier|keyboard|azerty/,'keyboard'],[/souris|mouse/,'computer mouse'],[/webcam/,'webcam'],[/manette|gamepad/,'gamepad controller'],[/routeur|router/,'wifi router'],[/repeater|r[eé]p[eé]teur/,'wifi repeater'],[/switch/,'network switch'],[/dongle|capteur wifi/,'USB wifi dongle'],[/dalle|lcd panel/,'laptop LCD screen panel'],[/moniteur|monitor|[eé]cran/,'computer monitor'],[/ssd|hdd|disque dur|hard drive/,'hard drive SSD'],[/ram|barrette/,'RAM memory module'],[/cooling|ventilateur|fan/,'PC cooling fan'],[/casque|headset/,'headset'],[/ecouteur|earphone/,'earphones'],[/microphone/,'microphone'],[/adapter|adaptateur|convert|otg|docking/,'adapter'],[/cable|c[aâ]ble/,'cable'],[/housse|sacoche|sleeve/,'laptop sleeve bag'],[/speaker|haut.?parleur/,'speaker']];
 const kind=kinds.find(([re])=>re.test(hay));
 let type=kind?kind[1][Math.abs(variant)%kind[1].length]:(types.find(([re])=>re.test(hay))?.[1]||category);
 const quals=[[/sans.?fil|wireless|bluetooth/,'wireless'],[/filaire|wired/,'wired'],[/m[eé]cani|mechanical/,'mechanical'],[/type.?c|usb.?c/,'USB-C'],[/hdmi/,'HDMI'],[/vga/,'VGA'],[/rj45|ethernet/,'RJ45'],[/nvme/,'NVMe'],[/sata/,'SATA'],[/rgb/,'RGB']].filter(([re])=>re.test(hay)).map(([,v])=>v).filter(v=>!`${name} ${type}`.toLowerCase().includes(v.toLowerCase()));
 const views=[' product photo white background',' front view white background',' side view white background',' rear view white background',' top view white background',' original product photo',' isolated product image',' product studio photo',' product angled view',' product front side photo',' product close up white background',' product catalog photo'];const suffix=views[Math.abs(variant)%views.length];
 return `${name} ${quals.join(' ')} ${type||''}${suffix}`.replace(/\s+/g,' ').trim().slice(0,450);
}
