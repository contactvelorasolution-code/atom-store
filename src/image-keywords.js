// Preserve brands/model references while translating common product vocabulary.
export function englishImageKeywords(name,category='') {
 let q=String(name||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'');
 const phrases=[[/\b(rehausseurs?)\b/gi,'laptop riser stand'],[/\b(support (pc|ordinateur) portable)\b/gi,'laptop stand'],[/\b(refroidisseur|ventilateur pc portable)\b/gi,'laptop cooling pad'],[/\b(multiprises?)\b/gi,'power strip'],[/\b(rallonges?)\b/gi,'extension cord'],[/\b(batterie externe)\b/gi,'power bank'],[/\b(tapis de souris)\b/gi,'mouse pad'],[/\b(manettes?)\b/gi,'gamepad controller'],[/\b(montre connect[eé]e)\b/gi,'smartwatch'],[/\b(tablettes?)\b/gi,'tablet'],[/\b(onduleurs?)\b/gi,'UPS'],[/\b(st[ae]bilisateur|r[eé]gulateur)\b/gi,'voltage stabilizer'],[/\b(projecteur|vid[eé]oprojecteur)\b/gi,'projector'],[/\b(t[eé]l[eé]commande)\b/gi,'remote control'],[/\b(sacoches?)\b/gi,'laptop bag'],[/\b(housses?)\b/gi,'sleeve'],[/\b(lampes?)\b/gi,'lamp'],[/\b(cartouches?)\b/gi,'ink cartridge'],[/\b(pliable)\b/gi,'foldable'],[/\b(r[eé]glable)\b/gi,'adjustable'],[/\b(lumineux)\b/gi,'LED'],[/\b(clavier sans fil)\b/gi,'wireless keyboard'],[/\b(souris sans fil)\b/gi,'wireless mouse'],[/\b(disque dur externe)\b/gi,'external hard drive'],[/\b(disque dur)\b/gi,'hard drive'],[/\b(carte m[eé]moire)\b/gi,'memory card'],[/\b(carte graphique)\b/gi,'graphics card'],[/\b(ordinateur portable)\b/gi,'laptop'],[/\b(cl[eé] usb)\b/gi,'USB flash drive'],[/\b(casque audio)\b/gi,'headphones'],[/\b(sans fil)\b/gi,'wireless'],[/\b(clavier)\b/gi,'keyboard'],[/\b(souris)\b/gi,'mouse'],[/\b([eé]cran)\b/gi,'monitor'],[/\b(chargeur)\b/gi,'charger'],[/\b(adaptateur)\b/gi,'adapter'],[/\b(convertisseur)\b/gi,'converter'],[/\b(c[aâ]ble)\b/gi,'cable'],[/\b([eé]couteurs)\b/gi,'earphones'],[/\b(enceinte)\b/gi,'speaker'],[/\b(imprimante)\b/gi,'printer'],[/\b(ventilateur)\b/gi,'fan'],[/\b(alimentation)\b/gi,'power supply'],[/\b(m[eé]moire vive)\b/gi,'RAM'],[/\b(occasion)\b/gi,''],[/\b(neuf|neuve)\b/gi,''],[/\b(t[eé]l[eé]phones?)\b/gi,'smartphone'],[/\b(ordinateurs?)\b/gi,'computer'],[/\b(accessoires?)\b/gi,'accessory'],[/\b(avec)\b/gi,'with'],[/\b(pour)\b/gi,'for']];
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
// French → English word equivalents accepted when matching result titles.
const WORDS = {rehausseur:['riser','stand','raiser','elevator'],rehausseurs:['riser','stand'],support:['stand','holder','mount','support'],sacoche:['bag','case'],housse:['sleeve','case','cover'],chargeur:['charger','adapter','adaptor'],cable:['cable','cord'],ecouteurs:['earphones','earbuds','headphones'],ecouteur:['earphone','earbud'],casque:['headset','headphones','helmet'],clavier:['keyboard'],souris:['mouse'],ecran:['monitor','screen','display'],moniteur:['monitor','display'],ordinateur:['computer','pc','laptop'],portable:['laptop','notebook','portable'],batterie:['battery','power'],multiprise:['strip','power'],rallonge:['extension','cord'],lampe:['lamp','light'],enceinte:['speaker'],tapis:['pad','mat'],manette:['controller','gamepad'],refroidisseur:['cooler','cooling'],ventilateur:['fan','cooling'],adaptateur:['adapter','adaptor'],convertisseur:['converter','adapter'],cle:['flash','drive','stick','key'],disque:['drive','disk'],dur:['hard'],imprimante:['printer'],cartouche:['cartridge'],encre:['ink'],montre:['watch'],tablette:['tablet'],telephone:['phone','smartphone'],pochette:['pouch','case'],verre:['glass'],trempe:['tempered'],pliable:['foldable','folding'],reglable:['adjustable'],aluminium:['aluminum','aluminium'],fil:['wireless','cord'],filaire:['wired'],lumineux:['led','rgb','light'],micro:['microphone','mic'],projecteur:['projector'],telecommande:['remote'],ampoule:['bulb'],onduleur:['ups'],regulateur:['stabilizer','regulator'],stabilisateur:['stabilizer'],memoire:['memory'],carte:['card'],graphique:['graphics'],alimentation:['power','supply'],boitier:['case','enclosure'],station:['station','dock'],sac:['bag','backpack'],dos:['backpack'],haut:['speaker'],parleur:['speaker'],routeur:['router'],repeteur:['repeater','extender']};
const COLORS = new Set('noir noire blanc blanche rouge bleu bleue vert verte gris grise rose argent dore jaune violet orange black white red blue green grey gray pink silver gold yellow purple'.split(' '));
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
 const plain = [...new Set(name.split(' ').filter(w => !/\d/.test(w) && w.length >= 3 && !STOP.has(w) && !COLORS.has(w)))];
 const alts = Object.fromEntries(plain.map(w => [w, [w, ...(WORDS[w] || [])]]));
 const brand = name.split(' ').find(w => w.length >= 2 && !/^\d+$/.test(w) && !STOP.has(w)) || '';
 const skuOk = sku.length >= 4 && /[a-z]/.test(sku) && /\d/.test(sku) && !/[0-9a-f]{8} [0-9a-f]{4}/.test(sku) && !/^ref \d+$/.test(sku);
 const own = new Set([...`${name} ${english} ${category}`.split(' '), ...Object.values(alts).flat()]);
 return { name, english, words, models, specs, plain, alts, brand, sku: skuOk ? sku : '', category, noise: NOISE.filter(n => !own.has(n)) };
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
  raw,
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
 const hitWord = w => (terms.alts?.[w] || [w]).some(has);
 const plainHits = terms.plain.filter(hitWord).length;
 // The product type (rehausseur, souris, chargeur…) must match when the name contains one.
 const types = terms.plain.filter(w => WORDS[w]);
 const typeOk = !types.length || (terms.models.length ? types.some(hitWord) : types.every(hitWord));
 score += plainHits * 1.5;
 if (terms.brand && !terms.plain.includes(terms.brand) && has(terms.brand)) score += 2;
 if (terms.sku && glued.includes(terms.sku.replace(/ /g, ''))) score += 8;
 if (terms.words.length && terms.words.filter(has).length / terms.words.length >= .8) score += 3;
 const noisy = terms.noise.some(n => hay.includes(' ' + n + ' '));
 if (noisy) score -= 8;
 if (SHOPS.test(page)) score += 1.5;
 if (/white background|fond blanc|isolated|png/.test(hay)) score += .5;
 // Without a model reference, at least half of the descriptive words (French or English) must match.
 const strong = !noisy && typeOk && missingModels === 0 && (terms.models.length > 0 ? plainHits >= Math.min(1, terms.plain.length) : plainHits >= Math.max(1, Math.ceil(terms.plain.length / 2))) && score > 0;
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

/* ---------- Top-result query (proven approach: Bing's first image for a precise, short query) ----------
   Name with compacted model + the English product type, no generic suffix on the first variant:
   words like "white background" or "product photo" pull generic stock pictures instead of the model. */
const TOP_PC_KINDS = [
 [/tablet|tablette|convertible|x360|flip|yoga|2.?en.?1|2.?in.?1|detachable|d[eé]tachable|surface pro/i, ['2-in-1 tablet PC', 'convertible laptop tablet', '2-in-1 laptop', 'detachable tablet laptop']],
 [/all.?in.?one|tout.?en.?un|\baio\b/i, ['all in one desktop computer', 'all in one PC', 'all in one computer screen', 'AIO desktop PC']],
 [/mini.?(uc|pc)\b|\bnuc\b|micro.?pc|tiny/i, ['mini PC', 'mini desktop computer', 'mini PC small form factor', 'tiny desktop PC']],
 [/\buc\b|unit[ée] centrale|desktop|\btour\b|tower|\bsff\b/i, ['desktop computer PC tower', 'desktop PC product image', 'computer case tower', 'desktop PC']],
 [/gaming|gamer|\btuf\b|\brog\b|nitro|predator|omen|legion|victus|alienware|katana/i, ['gaming laptop', 'gaming laptop notebook PC', 'gaming laptop front view', 'gaming notebook']],
 [/ordinateur portable|laptop|notebook|thinkpad|latitude|elitebook|probook|ideapad|vivobook|zenbook|macbook|pavilion|inspiron|aspire|thinkbook|toughbook|chromebook/i, ['laptop notebook PC', 'notebook computer product image', 'laptop', 'laptop front view']],
];
const TOP_TYPES = [
 [/rehausseur|riser/, 'laptop stand riser'], [/prot[eé]ge.?clavier/, 'laptop keyboard cover protector'], [/tapis|mouse ?pad/, 'mouse pad'],
 [/powerbank|power ?bank|batterie externe/, 'power bank'], [/batt/, 'laptop battery'],
 [/chargeur.*type.?c|type.?c.*chargeur/, 'USB-C charger'], [/chargeur|alimentation|adapter? secteur/, 'charger power adapter'],
 [/clavier|azerty|keyboard/, 'keyboard'], [/souris|mouse/, 'computer mouse'],
 [/[eé]cran.*pin|dalle/, 'laptop LCD screen panel'], [/moniteur|[eé]cran|monitor/, 'computer monitor'],
 [/disque|ssd|hdd|nvme|m\.?2\b/, 'SSD hard drive'], [/\bram\b|barrette/, 'RAM memory module'],
 [/cooling ?pad|refroidisseur/, 'laptop cooling pad'], [/ventirad|ventilateur|\bfan\b/, 'PC cooling fan'],
 [/casque|headset/, 'headset'], [/[eé]couteur|air ?pod|earphone|earbud/, 'earphones'], [/enceinte|haut.?parleur|speaker/, 'speaker'],
 [/microphone|\bmicro\b/, 'microphone'], [/webcam/, 'webcam'], [/manette|gamepad/, 'gamepad controller'],
 [/routeur|router|modem/, 'wifi router'], [/r[eé]p[eé]teur|repeater/, 'wifi repeater'], [/switch/, 'network switch'],
 [/dongle|capteur wifi|nano wifi/, 'USB wifi dongle'], [/\bhub\b|[4-9].?en.?1|[4-9].?in.?1/, 'USB hub'],
 [/otg|adaptateur|adapter|convertisseur|docking/, 'adapter'], [/c[aâ]ble|cable|cordon/, 'cable'], [/multiprise|rallonge/, 'power strip'],
 [/housse|sacoche|sleeve/, 'laptop sleeve bag'], [/sac [aà] dos|backpack/, 'laptop backpack'], [/support|stand|bras/, 'stand'],
 [/onduleur|\bups\b/, 'UPS'], [/stabilisateur|r[eé]gulateur/, 'voltage stabilizer'], [/imprimante|printer/, 'printer'],
 [/cartouche|encre|toner/, 'ink cartridge'], [/cl[eé] usb|flash ?drive/, 'USB flash drive'], [/carte m[eé]moire|micro ?sd|sd card/, 'memory card'],
 [/lampe|led|ampoule/, 'LED light'], [/montre|watch/, 'smartwatch'], [/tablette|tablet/, 'tablet'],
 [/t[eé]l[eé]phone|smartphone|iphone|galaxy|redmi|tecno|infinix|itel/, 'smartphone'],
];
const TOP_QUALIF = [[/m[eé]cani/i, 'mechanical'], [/sans.?fil|wireless|bluetooth/i, 'wireless'], [/filaire|wired/i, 'wired'], [/nvme/i, 'NVMe'], [/\bsata\b/i, 'SATA'],
 [/\brgb\b/i, 'RGB'], [/type.?c|usb.?c/i, 'USB-C'], [/hdmi/i, 'HDMI'], [/\bvga\b/i, 'VGA'], [/rj45|ethernet/i, 'RJ45'], [/pliable|foldable/i, 'foldable'], [/r[eé]glable|adjustable/i, 'adjustable']];
// "W519 L" → "W519L": a lone letter after digits belongs to the model reference.
const compactModel = s => s.split(/\s+/).reduce((acc, t) => { if (acc.length && /^[A-Za-z]{1,2}$/.test(t) && /\d$/.test(acc[acc.length - 1])) acc[acc.length - 1] += t; else acc.push(t); return acc; }, []).join(' ');
// French colour names → English (Bing indexes most product photos with English titles).
const COLOR_EN = [[/^noir/i, 'black'], [/^blanc/i, 'white'], [/^gris fonc/i, 'dark grey'], [/^gris/i, 'grey'], [/^argent/i, 'silver'], [/^or rose|^rose gold/i, 'rose gold'],
 [/^dor|^or\b|^gold/i, 'gold'], [/^bleu marine|^marine/i, 'navy blue'], [/^bleu/i, 'blue'], [/^rouge/i, 'red'], [/^rose/i, 'pink'], [/^vert/i, 'green'], [/^jaune/i, 'yellow'],
 [/^orange/i, 'orange'], [/^violet|^mauve/i, 'purple'], [/^marron|^brun/i, 'brown'], [/^beige/i, 'beige'], [/^transparent/i, 'transparent'], [/^multi/i, 'multicolor']];
export function colorKeyword(color) {
 const c = String(color || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N} -]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 40);
 if (!c) return '';
 const hit = COLOR_EN.find(([re]) => re.test(c));
 return hit ? hit[1] : c;
}
export function topImageQuery(product, variant = 0) {
 const clean = v => String(v || '').replace(/[^\p{L}\p{N}+.\-/ ]/gu, ' ').replace(/\s+/g, ' ').trim();
 // Specs (8 Go, 256 Go SSD, i5 8th…) drift towards other models: the first query keeps only the name.
 let name = compactModel(clean(product.name).replace(/\b\d+([.,]\d+)?\s*(go|gb|to|tb|mo|mb|ghz|mhz)\b/gi, ' ').replace(/\b(i[3579]|ryzen\s*[3579])(\s*[-–]?\s*\d{1,2}(th|e|[eè]me|gen)?)?\b/gi, ' ').replace(/\b(ram|ssd|hdd|emmc|neuf|neuve|occasion|reconditionn[ée]e?|original|origine)\b/gi, ' ').replace(/\s+/g, ' ').trim());
 const hay = `${product.name || ''} ${product.category || ''}`.toLowerCase(), v = Math.abs(variant || 0);
 const kind = TOP_PC_KINDS.find(([re]) => re.test(hay));
 // Generic products without a model reference (rehausseur, tapis, support…): every other query is fully in English.
 const generic = !kind && !/\d/.test(name);
 if (generic && v % 2 === 1) name = englishImageKeywords(name).replace(/\bPC\b/g, '').replace(/\s+/g, ' ').trim() || name;
 const low = name.toLowerCase();
 let type = '';
 if (kind) type = kind[1][v % kind[1].length];
 else { const hit = TOP_TYPES.find(([re]) => re.test(hay)); type = hit ? hit[1] : ''; }
 if (type && type.toLowerCase().split(' ').every(w => low.includes(w))) type = '';
 const qual = kind ? [] : TOP_QUALIF.filter(([re]) => re.test(hay)).map(([, w]) => w).filter(w => !`${low} ${type.toLowerCase()}`.includes(w.toLowerCase()));
 // The colour picks the right variant of the product (black / grey / silver stand…).
 const color = colorKeyword(product.color), tint = color && !low.includes(color.toLowerCase()) ? ' ' + color : '';
 const extra = kind ? '' : (generic ? ['', '', ' product', ' product'] : ['', ' product photo', ' product image', ' original'])[v % 4];
 return `${name} ${qual.join(' ')} ${type}${tint}${extra}`.replace(/\s+/g, ' ').trim().slice(0, 300);
}
