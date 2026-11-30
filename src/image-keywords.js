// Preserve brands/model references while translating common product vocabulary.
export function englishImageKeywords(name,category='') {
 let q=String(name||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'');
 const phrases=[[/\b(clavier sans fil)\b/gi,'wireless keyboard'],[/\b(souris sans fil)\b/gi,'wireless mouse'],[/\b(disque dur externe)\b/gi,'external hard drive'],[/\b(disque dur)\b/gi,'hard drive'],[/\b(carte m[eé]moire)\b/gi,'memory card'],[/\b(carte graphique)\b/gi,'graphics card'],[/\b(ordinateur portable)\b/gi,'laptop'],[/\b(cl[eé] usb)\b/gi,'USB flash drive'],[/\b(casque audio)\b/gi,'headphones'],[/\b(sans fil)\b/gi,'wireless'],[/\b(clavier)\b/gi,'keyboard'],[/\b(souris)\b/gi,'mouse'],[/\b([eé]cran)\b/gi,'monitor'],[/\b(chargeur)\b/gi,'charger'],[/\b(adaptateur)\b/gi,'adapter'],[/\b(convertisseur)\b/gi,'converter'],[/\b(c[aâ]ble)\b/gi,'cable'],[/\b([eé]couteurs)\b/gi,'earphones'],[/\b(enceinte)\b/gi,'speaker'],[/\b(imprimante)\b/gi,'printer'],[/\b(ventilateur)\b/gi,'fan'],[/\b(alimentation)\b/gi,'power supply'],[/\b(m[eé]moire vive)\b/gi,'RAM'],[/\b(occasion)\b/gi,''],[/\b(neuf|neuve)\b/gi,''],[/\b(t[eé]l[eé]phones?)\b/gi,'smartphone'],[/\b(ordinateurs?)\b/gi,'computer'],[/\b(accessoires?)\b/gi,'accessory'],[/\b(avec)\b/gi,'with'],[/\b(pour)\b/gi,'for']];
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

/* ---------- Exact product matching (search results are scored against the product) ---------- */
const fold = v => String(v || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const STOP = new Set('de du des la le les un une et en pour avec sans the and for with of to a d l au aux sur par neuf neuve occasion original origine pc'.split(' '));
const UNITS = [[/(\d+)\s*go\b/g, '$1gb'], [/(\d+)\s*to\b/g, '$1tb'], [/(\d+)\s*mo\b/g, '$1mb'], [/(\d+)\s*(gb|tb|mb|w|mah|hz|mm|cm|m|v|a|inch|pouces?|")\b/g, '$1$2']];
export function matchText(v) {
 let s = fold(v).replace(/["“”]/g, ' inch ');
 for (const [re, to] of UNITS) s = s.replace(re, to);
 return s.replace(/pouces?/g, 'inch').replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ').trim();
}
// Accessory / non-product words: rejected unless the product itself is one of them.
const NOISE = ['case', 'cover', 'coque', 'etui', 'housse', 'protector', 'protection', 'tempered', 'glass', 'verre', 'skin', 'sticker', 'strap', 'bracelet', 'charger', 'chargeur', 'cable', 'box', 'packaging', 'manual', 'repair', 'replacement', 'parts', 'battery', 'batterie', 'keyboard', 'mouse', 'logo', 'icon', 'vector', 'clipart', 'illustration', 'drawing', 'render', 'mockup', 'template', 'wallpaper', 'vs', 'comparison', 'teardown', 'disassembly', 'unboxing', 'review', 'video', 'youtube', 'dock', 'stand', 'holder', 'support', 'lot', 'bundle', 'kit', 'spare', 'motherboard', 'screen', 'lcd', 'ecran', 'hinge', 'fan', 'adapter', 'adaptateur'];
const SPEC = /^(\d+(gb|tb|mb|mah|w|hz|mm|cm|inch|v|a|m|th|nd|rd|gen)|i[3579]|r[3579]|[3-9]g)$/;
const SPEC_RAW = /\b\d+([.,]\d+)?\s*(go|gb|to|tb|mo|mb|mah|w|hz|mm|cm|"|pouces?|inch)\b/gi;
const SHOPS = /(amazon|ebay|aliexpress|alibaba|jumia|bestbuy|walmart|newegg|bhphotovideo|currys|fnac|darty|boulanger|cdiscount|ldlc|materiel\.net|rueducommerce|samsung|apple|lenovo|hp\.com|dell|asus|acer|msi|logitech|xiaomi|mi\.com|huawei|sony|jbl|anker|ugreen|tp-link|tecno|infinix|oppo|realme|gsmarena|backmarket|target|argos|carrefour|auchan|leclerc)/;
export function productTerms(product) {
 const name = matchText(product.name), english = matchText(englishImageKeywords(product.name));
 const sku = matchText(product.sku), category = matchText(product.category);
 const words = [...new Set(`${name} ${english}`.split(' '))].filter(w => w && !STOP.has(w));
 // Model tokens carry digits (A54, M1, 128gb, 20w…) and must appear in a matching result.
 // Specs (128gb, 20w, 15.6inch…) help ranking; model references (A54, M1, 13…) are mandatory.
 const tokens = name.split(' ');
 const specs = [...new Set(tokens.filter(w => SPEC.test(w)))];
 const models = [...new Set(tokens.filter(w => /\d/.test(w) && !SPEC.test(w) && (w.length >= 2 || /^\d$/.test(w) && tokens.length <= 4)))];
 const plain = [...new Set(name.split(' ').filter(w => !/\d/.test(w) && w.length >= 3 && !STOP.has(w)))];
 const brand = name.split(' ').find(w => w.length >= 2 && !/^\d+$/.test(w) && !STOP.has(w)) || '';
 const skuOk = sku.length >= 4 && /[a-z]/.test(sku) && /\d/.test(sku) && !/[0-9a-f]{8} [0-9a-f]{4}/.test(sku) && !/^ref \d+$/.test(sku);
 const own = new Set(`${name} ${english} ${category}`.split(' '));
 return { name, english, words, models, specs, plain, brand, sku: skuOk ? sku : '', category, noise: NOISE.filter(n => !own.has(n)) };
}
/** Search queries, most precise first: exact name (+ reference), then name + English product type. */
export function exactImageQueries(product) {
 const raw = String(product.name || '').replace(/\s+/g, ' ').trim(), t = productTerms(product);
 const cat = product.category ? englishImageKeywords(product.category) : '';
 const core = raw.replace(SPEC_RAW, ' ').replace(/\s+/g, ' ').trim() || raw;
 const spec = t.specs.filter(s => /^\d/.test(s) && !/(th|nd|rd|gen)$/.test(s)).map(s => s.toUpperCase().replace(/INCH$/, '"')).join(' ');
 const base = `${englishImageKeywords(core)} ${spec}`.trim(), ref = t.sku ? ' ' + product.sku.trim() : '';
 const type = productImageQuery({ name: base, category: product.category, sku: t.sku ? product.sku : '' }, 0).replace(/ product photo white background$/, '');
 return [...new Set([
  `${base}${ref}`,
  `${base}${ref} ${cat}`.trim(),
  `${type} product white background`,
 ].map(q => q.replace(/\s+/g, ' ').trim().slice(0, 300)))];
}
/** Score one search result against the product. Higher is better; < 0 means "not this product". */
export function scoreImageCandidate(product, candidate, terms = productTerms(product)) {
 const file = (() => { try { return decodeURIComponent(new URL(candidate.murl || '').pathname.split('/').pop() || ''); } catch { return ''; } })();
 const page = (() => { try { const u = new URL(candidate.purl || ''); return u.hostname + ' ' + decodeURIComponent(u.pathname); } catch { return ''; } })();
 const hay = ' ' + matchText(`${candidate.t || ''} ${candidate.desc || ''} ${page} ${file}`) + ' ';
 const glued = hay.replace(/ /g, '');
 const has = w => hay.includes(' ' + w + ' ') || (w.length >= 3 && /\d/.test(w) && glued.includes(w));
 let score = 0, missingModels = 0;
 for (const m of terms.models) { if (has(m)) score += 4; else { missingModels++; score -= 6; } }
 for (const sp of terms.specs) score += has(sp) ? 2 : -1;
 const plainHits = terms.plain.filter(has).length;
 score += plainHits * 1.5;
 if (terms.brand && has(terms.brand)) score += 2;
 if (terms.sku && glued.includes(terms.sku.replace(/ /g, ''))) score += 8;
 if (terms.words.length && terms.words.filter(has).length / terms.words.length >= .8) score += 3;
 const noisy = terms.noise.some(n => hay.includes(' ' + n + ' '));
 if (noisy) score -= 8;
 if (SHOPS.test(page)) score += 1.5;
 if (/white background|fond blanc|isolated|png/.test(hay)) score += .5;
 const strong = !noisy && missingModels === 0 && (terms.models.length > 0 || plainHits >= Math.min(2, terms.plain.length)) && score > 0;
 return { score, strong };
}
const entity = s => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
/** Extract result metadata (image URL, thumbnail, title, source page) from Bing Images HTML. */
export function parseBingImages(html) {
 const out = [];
 for (const m of String(html).matchAll(/\bm="(\{[^"]{20,6000}\})"/g)) {
  try {
   const j = JSON.parse(entity(m[1]));
   if (!j.murl && !j.turl) continue;
   out.push({ murl: j.murl || '', turl: j.turl || '', purl: j.purl || '', t: String(j.t || '').replace(/[\ue000-\ue0ff]/g, ''), desc: String(j.desc || '').replace(/[\ue000-\ue0ff]/g, '').slice(0, 300) });
  } catch {}
 }
 return out;
}
