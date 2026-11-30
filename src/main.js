import { createClient } from "@supabase/supabase-js";
import "./styles.css";
import "./reference.css";
import "./responsive.css";
import "./fonts.css";
import "./typography.css";
import "./studio.css";
import "./features.css";
import "./invoice.css";
import "./profits.css";
import "./dark-audit.css";
import "./auth.css";
import "./filters.css";
import "./pos.css";
import "./replica.css";
import {topImageQuery} from "./image-keywords.js";

const paths = {
  moon: "M20 14a8 8 0 0 1-10-10A9 9 0 1 0 20 14Z",
  sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1",
  eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12m10-3a3 3 0 1 0 0 6 3 3 0 0 0 0-6",
  bell: "M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4",
  calendar: "M4 5h16v16H4Zm0 5h16M8 3v4m8-4v4",
  grid: "M3 3h7v7H3Zm11 0h7v7h-7ZM3 14h7v7H3Zm11 0h7v7h-7Z",
  target:
    "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18m0 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8m0 3v2",
  home: "M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z",
  box: "m12 3 9 5v8l-9 5-9-5V8Zm0 9 9-4M12 12 3 8m9 4v9M7.5 5.5l9 5",
  orders: "M7 3h10v3h3v15H4V6h3Zm0 0v5h10V3M8 12h8M8 16h5",
  plus: "M12 5v14M5 12h14",
  search: "M21 21l-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0",
  arrow: "M5 12h14m-5-5 5 5-5 5",
  down: "M12 4v16m-6-6 6 6 6-6M4 4h4m8 0h4",
  up: "M12 20V4m-6 6 6-6 6 6M4 20h4m8 0h4",
  history: "M3 11a9 9 0 1 1 2 7M3 4v7h7m2-4v5l3 2",
  more: "M5 12h.01M12 12h.01M19 12h.01",
  close: "m6 6 12 12M6 18 18 6",
  refresh: "M20 7v5h-5M4 17v-5h5M6 6a8 8 0 0 1 14 6M4 12a8 8 0 0 0 14 6",
  settings:
    "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M9 3h6l1 4 4 1v8l-4 1-1 4H9l-1-4-4-1V8l4-1Z",
  wallet: "M3 6h17v15H3Zm0 0V3h14v3m-1 6h5v5h-5Z",
  chart: "M4 3v18h17M8 17v-5m5 5V7m5 10V4",
  users:
    "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8m8 1a4 4 0 0 1 0 7m1 4a4 4 0 0 1 4 4v2",
  check: "m5 12 4 4L19 6",
  logout: "M10 3H4v18h6m4-14 5 5-5 5m-6-5h11",
  print: "M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6Z",
  count: "M5 3h14v18H5Zm4 4h6m-6 4h1m4 0h1m-6 4h1m4 0h1",
  tag: "M3 3h8l10 10-8 8L3 11Zm4 4h.01",
  bolt: "M13 2 4 14h7l-1 8 9-12h-7Z",
  pencil: "M4 20h4L19 9l-4-4L4 16Zm9-13 4 4",
  chevron: "m6 9 6 6 6-6",
  chevronRight: "m9 6 6 6-6 6",
  collapse: "m11 17-5-5 5-5m7 10-5-5 5-5",
  book: "M3 5a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v16a2 2 0 0 0-2-2H3ZM21 5a2 2 0 0 0-2-2h-5a2 2 0 0 0-2 2v16a2 2 0 0 1 2-2h7Z",
  support: "M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v5H5a1 1 0 0 1-1-1Zm16 0h-3v5h2a1 1 0 0 0 1-1Zm-3 5c0 1.5-2 2-5 2",
  widget: "M4 8h12v12H4ZM8 8V4h12v12h-4M10 11v6m-3-3h6",
  bars: "M6 20V10m6 10V4m6 16v-7",
  line: "M3 3v18h18M7 15l4-4 3 3 5-6",
  sort: "M7 4v16m-3-3 3 3 3-3M17 20V4m-3 3 3-3 3 3",
  kebab: "M12 5h.01M12 12h.01M12 19h.01",
  trend: "m3 17 6-6 4 4 8-8m-6 0h6v6",
  trendDown: "m3 7 6 6 4-4 8 8m-6 0h6v-6",
  swap: "M4 8h14l-4-4m6 12H6l4 4",
  cash: "M3 6h18v12H3Zm9 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6M6 9v.01M18 15v.01",
  topup: "M5 4h14v16H5Zm7 4v8m-4-4h8",
  pin: "M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12Zm0-9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5",
  phone: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18m0 4v5l3 2",
  truck: "M2 6h12v10H2Zm12 4h4l3 3v3h-7M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4m11 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4",
  alert: "M12 3 2 20h20Zm0 6v5m0 3v.01",
  info: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18m0 8v5m0-8v.01",
};
const ic = (name, cls = "") =>
  `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name] || paths.box}"/></svg>`;
const esc = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const money = (n) =>
  new Intl.NumberFormat("fr-MG", { maximumFractionDigits: 2 }).format(
    Number(n) || 0,
  ) + " Ar";
const number = (n) => new Intl.NumberFormat("fr-FR").format(Number(n) || 0);
const date = (v) =>
  v
    ? new Intl.DateTimeFormat("fr-FR", {
        timeZone: "Indian/Antananarivo",
        dateStyle: "short",
        timeStyle: "short",
      }).format(new Date(v))
    : "—";
const today = () => {
  const p = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Indian/Antananarivo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  return ["year", "month", "day"]
    .map((k) => p.find((x) => x.type === k).value)
    .join("-");
};
const dayOf = (v) => {
  const p = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Indian/Antananarivo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(v));
  return ["year", "month", "day"]
    .map((k) => p.find((x) => x.type === k).value)
    .join("-");
};
const $ = (q, root = document) => root.querySelector(q);
const app = $("#app"),
  modal = $("#modal");
const PAY = ["Espèces", "MVola", "Orange Money", "Airtel Money", "Virement"];
const roles = {
  admin: "Administrateur",
  gestionnaire: "Gestionnaire de stock",
  vendeur: "Vendeur",
  livreur: "Livreur",
};
const kinds = {
  receipt: "Réception",
  out: "Sortie",
  inventory: "Inventaire",
  sale: "Vente",
  cancel: "Annulation / retour",
  reserve: "Réservation",
  opening: "Stock initial",
};
let db = null,
  session = null,
  page = "dashboard",
  query = "",
  filter = "all",
  orderOffset = 0,
  movementOffset = 0,
  cart = [],
  busy = false,
  refreshing = false,
  toastTimer,
  pending = null,
  lastSync = "",
  syncError = false,
  orderStatus = "all",
  reportData = null,
  reportFrom = today().slice(0, 7) + "-01",
  reportTo = today();
const admin = () => db?.me.role === "admin";
const stocker = () => db?.me.role !== "vendeur";
const activeProducts = () => db.products.filter((p) => p.active);
const getP = (id) => db.products.find((p) => p.id === id);
const orderCache = new Map();
const getO = (id) => orderCache.get(id) || salesData?.orders.find(o => o.id === id) || db.orders.find(o => o.id === id);
const action = (name, label, icon = "", extra = "", cls = "") =>
  `<button type="button" class="btn ${cls}" data-action="${name}" ${extra}>${icon ? ic(icon) : ""}${esc(label)}</button>`;
let publicBrand = {name:'ATOM STORE',logo:'',logo_dark:''};
const brandName = () => db?.settings?.documents?.app_name || db?.settings?.shop || publicBrand.name;
const brandAsset = path => path?.startsWith('brand/') ? client.storage.from('brand-assets').getPublicUrl(path).data.publicUrl : '';
function wordmark() {
  const d=db?.settings?.documents;
  const logo=brandAsset(d ? d.logo : publicBrand.logo), dark=brandAsset(d ? d.logo_dark : publicBrand.logo_dark);
  return `<span class="brand-identity">${logo?`<span class="brand-logo-slot"><img class="brand-logo-light" src="${esc(logo)}" width="44" height="44" alt="" decoding="async">${dark?`<img class="brand-logo-dark" src="${esc(dark)}" width="44" height="44" alt="" decoding="async">`:''}</span>`:''}<strong class="wordmark">${esc(brandName())}</strong></span>`;
}
function updateBrandMetadata() {
  if(db) publicBrand={name:brandName(),logo:db.settings.documents?.logo || '',logo_dark:db.settings.documents?.logo_dark || ''};
  const name=brandName();
  for(const key of ['application-name','apple-mobile-web-app-title']) document.querySelector(`meta[name="${key}"]`)?.setAttribute('content',name);
  const logo=brandAsset(db ? db.settings.documents?.logo : publicBrand.logo);
  document.querySelectorAll('link[rel="icon"],link[rel="apple-touch-icon"]').forEach(el=>{el.href=logo || (el.rel==='apple-touch-icon'?'/apple-touch-icon.png':'/icon.svg');el.removeAttribute('type');});
}
async function loadPublicBrand() {
  const {data,error}=await client.rpc('atom_branding');
  if(error || !data?.name)return;
  publicBrand=data;
  if(!session && $('#login') && ![...document.querySelectorAll('#login input')].some(el=>el.value || el===document.activeElement))loginView();
}
let productLimit=60,contactLimit=100;

function themeButton(login = false) {
  const dark = document.documentElement.dataset.theme === 'dark';
  return action('toggle-theme', '', dark ? 'sun' : 'moon', `aria-label="Passer en mode ${dark ? 'clair' : 'sombre'}" aria-pressed="${dark}"`, login ? 'icon appearance-login' : 'icon appearance-toggle');
}
const options = (list, value) =>
  list
    .map(
      (x) =>
        `<option value="${esc(x)}" ${x === value ? "selected" : ""}>${esc(x)}</option>`,
    )
    .join("");
let fieldSequence = 0;
const field = (label, name, value = "", type = "text", extra = "") => {
  const id = `field-${++fieldSequence}`;
  const input = `<input id="${id}" type="${type}" name="${name}" value="${esc(value)}" ${type === "number" && !extra.includes("inputmode=") ? 'inputmode="decimal"' : ""} ${extra}>`;
  return `<div class="form-field"><label for="${id}">${esc(label)}</label>${type === "password" ? `<span class="password-field">${input}<button type="button" data-action="toggle-password" aria-label="Afficher le mot de passe" aria-controls="${id}" aria-pressed="false">${ic("eye")}</button></span>` : input}</div>`;
};
/* Product colours: preset names with a swatch; any other name is accepted and shown with a neutral swatch. */
const PRODUCT_COLORS = [["Noir","#16181a"],["Blanc","#ffffff"],["Gris","#8a8f94"],["Gris foncé","#4a4f55"],["Argent","#c9ccd1"],["Doré","#d4af37"],["Or rose","#e8b4a6"],["Bleu","#2563eb"],["Bleu marine","#1e2a4a"],["Rouge","#dc2626"],["Rose","#ec4899"],["Vert","#16a34a"],["Jaune","#eab308"],["Orange","#f97316"],["Violet","#7c3aed"],["Marron","#7c4a2d"],["Beige","#e7dcc4"],["Transparent",""],["Multicolore",""]];
const colorHex = (name) => PRODUCT_COLORS.find(([n]) => n.toLowerCase() === String(name || "").trim().toLowerCase())?.[1] ?? null;
const colorChip = (name, cls = "") => {
  const n = String(name || "").trim();
  if (!n) return "";
  const hex = colorHex(n), multi = /multi/i.test(n), clear = /transparent/i.test(n);
  return `<span class="color-chip ${cls}"><i class="${multi ? "multi" : clear ? "clear" : hex === null ? "other" : ""}" ${hex ? `style="background:${hex}"` : ""}></i>${esc(n)}</span>`;
};
const empty = (text, icon = "box") =>
  `<div class="empty">${ic(icon)}${esc(text)}</div>`;
const badge = (text, cls = "") =>
  `<span class="badge ${cls}">${esc(text)}</span>`;
const no = (o) => "F-" + String(o.no).padStart(4, "0");
const safeImage = (v) =>
  /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(v || "") ||
  /^https:\/\//.test(v || "")
    ? esc(v)
    : "";
const pendingKey = () => `atom-pending-${session?.user.id}`;
function notify(message, error = false, live = false) {
  clearTimeout(toastTimer);
  const t = $("#toast");
  t.innerHTML = `<span class="toast-icon${live ? " live" : ""}">${ic(error ? "alert" : live ? "bell" : "check")}</span><span class="toast-text"><strong>${error ? "Action impossible" : live ? "Mise à jour en direct" : "C’est fait"}</strong><span>${esc(message)}</span></span><i class="toast-bar"></i>`;
  t.className = "";
  void t.offsetWidth;
  t.className = "visible" + (error ? " error" : "");
  toastTimer = setTimeout(() => (t.className = error ? "error" : ""), error ? 8000 : 5500);
}
function errorText(e) {
  if (e?.message?.includes("Email not confirmed"))
    return "Cette adresse e-mail attend encore sa confirmation. Contactez votre administrateur.";
  if (e?.code === "23505")
    return "Cette référence ou ce numéro de série existe déjà.";
  if (e?.code === "23514" || e?.code === "23502" || e?.code === "22P02")
    return "Une valeur est invalide ou manquante. Vérifiez les champs.";
  if (e?.message?.includes("Invalid login"))
    return "E-mail ou mot de passe incorrect.";
  if (e?.message?.includes("Failed to fetch"))
    return "Connexion interrompue. Vérifiez votre réseau.";
  return e?.message || "Opération impossible. Réessayez.";
}
function closeModal() {
  if (busy) return;
  modal.close();
  modal.innerHTML = "";
  if (modalOpener?.isConnected) modalOpener.focus();
  else $("#main-content")?.focus({ preventScroll: true });
}
let modalOpener = null;
function openModal(title, body) {
  if (!modal.open) modalOpener = document.activeElement;
  modal.innerHTML = `<div class="modal-title"><h2 id="modal-title">${esc(title)}</h2>${action("close", "", "close", 'aria-label="Fermer"', "icon")}</div>${body}`;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
const form = (name, body, submit = "Enregistrer") =>
  `<form id="${name}" class="form">${body}<div class="modal-error" role="alert"></div><div class="modal-actions">${action("close", "Annuler")}<button class="btn primary" type="submit">${esc(submit)}</button></div></form>`;
const disabledBefore = new WeakMap();
function setBusy(value) {
  busy = value;
  document.body.dataset.busy=String(value);
  document.querySelectorAll("button").forEach((b) => {
    if (value) {
      disabledBefore.set(b, b.disabled);
      b.disabled = true;
    } else if (disabledBefore.has(b)) {
      b.disabled = disabledBefore.get(b);
      disabledBefore.delete(b);
    }
  });
}
const url = import.meta.env.VITE_SUPABASE_URL,
  key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const configured =
  !!url &&
  /^https:\/\/[^/]+\.supabase\.co\/?$/.test(url) &&
  !!key &&
  !key.includes("YOUR_") &&
  !key.startsWith("sb_secret_") &&
  (() => {
    try {
      return JSON.parse(atob(key.split(".")[1])).role !== "service_role";
    } catch {
      return true;
    }
  })();
const client = configured
  ? createClient(url, key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;
function loadPending() {
  try {
    const savedPage=sessionStorage.getItem('atom-active-page-'+session.user.id);
    if(navigation.some(n=>n[0]===savedPage))page=savedPage;
  } catch {}
  try {
    pending = JSON.parse(sessionStorage.getItem(pendingKey()) || "null");
  } catch {
    pending = null;
  }
}
const photoUrls = new Map();
let photoMigrationRunning = false;
let photoMigrationRetryAt = 0;
async function fetchState(exportAll = false) {
  const { data, error } = await client.rpc("atom_state", {
    p_export: exportAll,
    p_order_offset: orderOffset,
    p_movement_offset: movementOffset,
  });
  if (error) throw error;
  if (!exportAll) {
    await resolvePhotoUrls(data);
    await resolveCompanyLogo(data.settings).catch(() => {});
    if (
      data.me.role === "admin" &&
      data.products.some((p) => p.photo?.startsWith("data:image/"))
    )
      setTimeout(() => migrateLegacyPhotos(data), 900);
  }
  return data;
}
async function resolvePhotoUrls(data) {
  const paths = [
    ...new Set(
      data.products
        .map((p) => p.photo)
        .filter((p) => p?.startsWith("products/")),
    ),
  ];
  const missing = paths.filter(
    (path) => !photoUrls.has(path) || photoUrls.get(path).until < Date.now(),
  );
  if (missing.length) {
    const { data: urls, error } = await client.storage
      .from("product-photos")
      .createSignedUrls(missing, 3600);
    if (!error)
      for (const u of urls || [])
        if (u.signedUrl)
          photoUrls.set(u.path, {
            url: u.signedUrl,
            until: Date.now() + 3300000,
          });
  }
  for (const p of data.products)
    if (p.photo?.startsWith("products/"))
      p.photo_url = photoUrls.get(p.photo)?.url || "";
}
async function resolveCompanyLogo(company) {
  const path = company?.documents?.logo;
  if (!path || path.startsWith('brand/')) return;
  if (!photoUrls.has(path) || photoUrls.get(path).until < Date.now()) {
    const { data, error } = await client.storage.from('product-photos').createSignedUrl(path, 3600);
    if (error) throw error;
    photoUrls.set(path, {url: data.signedUrl, until: Date.now()+3300000});
  }
}
function companyLogo(company) {
  return safeImage(brandAsset(company?.documents?.logo) || photoUrls.get(company?.documents?.logo)?.url || '');
}
function imageBlob(dataUri) {
  const match = dataUri.match(
    /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/,
  );
  if (!match) throw new Error("Format de photo invalide.");
  const raw = atob(match[2]);
  return new Blob([Uint8Array.from(raw, (c) => c.charCodeAt(0))], {
    type: match[1],
  });
}
async function uploadPhoto(dataUri) {
  const blob = imageBlob(dataUri);
  const extension =
    blob.type === "image/png"
      ? "png"
      : blob.type === "image/webp"
        ? "webp"
        : "jpg";
  const path = "products/" + crypto.randomUUID() + "." + extension;
  const { error } = await client.storage
    .from("product-photos")
    .upload(path, blob, {
      contentType: blob.type,
      upsert: false,
      cacheControl: "3600",
    });
  if (error) throw error;
  return path;
}
async function migrateLegacyPhotos(snapshot) {
  if (
    photoMigrationRunning ||
    Date.now() < photoMigrationRetryAt ||
    busy ||
    modal.open ||
    pending ||
    !session ||
    snapshot.me.role !== "admin"
  )
    return;
  photoMigrationRunning = true;
  let moved = 0;
  try {
    for (const p of snapshot.products.filter((p) =>
      p.photo?.startsWith("data:image/"),
    )) {
      if (busy || modal.open || !session) break;
      const path = await uploadPhoto(p.photo);
      const { error } = await client.rpc("atom_migrate_photo", {
        p_id: p.id,
        p_source: p.photo,
        p_path: path,
      });
      if (error) throw error;
      moved++;
    }
    if (moved) {
      notify(moved + " photo(s) transférée(s) dans Supabase Storage.");
      await refresh();
    }
  } catch {
    photoMigrationRetryAt = Date.now() + 60000;
    notify(
      "Les anciennes photos restent disponibles. Le transfert reprendra à la prochaine actualisation administrateur.",
      true,
    );
  } finally {
    photoMigrationRunning = false;
  }
}
async function refresh(show = true) {
  if (refreshing || busy || !session) return;
  refreshing = true;
  const uid = session.user.id;
  const hadData = !!db;
  try {
    const data = await fetchState();
    if (session?.user.id !== uid) return;
    if (db?.settings.revision !== data.settings.revision || db?.server_day !== data.server_day) { reportData = null; ++reportRequest; profitData = null; ++profitRequest; }
    db = data;
    if (!hadData && show) render();
    orderCache.clear();
    if (page === "orders") await loadSales(false);
    await loadBoard(false);
    if (page === "cancelled") await loadAudit(false);
    if (page === "finance") await reportLoad();
    if (["dashboard","profits"].includes(page) && admin()) await loadProfit(false);
    syncError = false;
    lastSync = new Date().toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
    });
    if (
      show &&
      !modal.open &&
      (!hadData || !document.activeElement?.closest("form"))
    )
      render();
  } catch (e) {
    syncError = true;
    if (e?.message?.includes("Compte non autorisé")) { db = null; stopEvents(); modal.close(); modal.innerHTML = ""; }
    if (!db) {
      app.innerHTML = `<div class="login-main"><div class="login-box"><h2>Accès à activer</h2><p>${esc(errorText(e))}</p>${action("refresh", "Réessayer", "refresh")}${action("logout", "Se déconnecter", "logout")}</div></div>`;
    } else notify(errorText(e), true);
  } finally {
    refreshing = false;
  }
}
async function mutate(kind, payload) {
  if (!navigator.onLine)
    throw new Error("Pas de connexion. Aucune opération envoyée.");
  const signature = JSON.stringify(payload);
  if (
    pending &&
    (pending.action !== kind || JSON.stringify(pending.payload) !== signature)
  )
    throw new Error(
      "Une opération attend confirmation. Utilisez « Reprendre » avant de continuer.",
    );
  if (!pending) {
    pending = { action: kind, payload, request: crypto.randomUUID() };
    try {
      sessionStorage.setItem(pendingKey(), JSON.stringify(pending));
    } catch {
      pending = null;
      throw new Error(
        "Le navigateur ne permet pas de sécuriser cette opération. Libérez de l’espace ou autorisez le stockage.",
      );
    }
  }
  const delivery = pending.action.startsWith("delivery:");
  const { data, error } = await client.rpc(delivery ? "atom_delivery" : "atom_mutate", {
    p_action: delivery ? pending.action.slice(9) : pending.action,
    p_payload: pending.payload,
    p_request: pending.request,
  });
  if (error) {
    if (error.code) {
      sessionStorage.removeItem(pendingKey());
      pending = null;
    }
    throw error;
  }
  sessionStorage.removeItem(pendingKey());
  pending = null;
  return data;
}
async function save(kind, payload, after) {
  if (busy) return;
  setBusy(true);
  try {
    const result = await mutate(kind, payload);
    modal.close();
    modal.innerHTML = "";
    reportData = null;
    try {
      db = await fetchState();
      orderCache.clear();
      if (page === "orders") await loadSales(false);
    await loadBoard(false);
      if (["dashboard","profits"].includes(page) && admin()) await loadProfit(false);
      lastSync = new Date().toLocaleTimeString("fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
      });
      render();
    } catch (e) {
      notify(
        "Enregistré. La synchronisation reprendra automatiquement.",
        true,
      );
    }
    if (after) await after(result);
    else notify("Enregistré avec succès.");
  } catch (e) {
    const err = $(".modal-error", modal);
    if (err) { err.textContent = errorText(e); err.tabIndex = -1; err.focus(); }
    else notify(errorText(e), true);
    if (!modal.open && db) render();
  } finally {
    setBusy(false);
    setTimeout(applyEvents, 0);
  }
}
function loginView() {
  document.title = `Connexion · ${brandName()}`;
  updateBrandMetadata();
  db = null;
  syncError = false;
  app.innerHTML = `<div class="login auth-shell"><header class="auth-header">${themeButton(true)}</header><main class="auth-content" id="main-content" tabindex="-1"><div class="auth-signin-group"><div class="auth-brand">${wordmark()}</div><section class="auth-signin" aria-labelledby="auth-signin-title"><div class="auth-signin-heading"><span class="auth-eyebrow">CONNEXION</span><h2 id="auth-signin-title">Ravi de vous retrouver.</h2><p>Accédez à votre espace ${esc(brandName())}.</p></div><form id="login" class="form">${field('Adresse e-mail','email','','email','required autocomplete="username" placeholder="vous@entreprise.com"')}${field('Mot de passe','password','','password','required autocomplete="current-password" placeholder="Votre mot de passe"')}<div class="modal-error" role="alert"></div><button class="btn primary" type="submit">Se connecter ${ic('arrow')}</button></form><div class="auth-access"><span>${ic('users')}</span><div><strong>Un accès pour chaque membre de l’équipe</strong><p>Votre administrateur gère les comptes et les autorisations de la boutique.</p></div></div></section></div><section class="auth-intro" aria-labelledby="auth-title"><div class="auth-intro-heading"><span class="auth-eyebrow">VOTRE ESPACE DE GESTION</span><h1 id="auth-title">Une vision claire.<br><span>Une boutique maîtrisée.</span></h1><p>Réunissez votre stock, vos ventes et votre caisse dans un espace conçu pour le quotidien de votre équipe.</p></div><div class="auth-modules"><article><span class="auth-module-icon">${ic('box')}</span><h3>Stock & produits</h3><p>Disponibilités, réceptions et mouvements.</p></article><article><span class="auth-module-icon">${ic('orders')}</span><h3>Ventes & factures</h3><p>Historique, paiements et factures A5.</p></article><article><span class="auth-module-icon">${ic('chart')}</span><h3>Caisse & profits</h3><p>Dépenses, marges et analyse des résultats.</p></article><article><span class="auth-module-icon">${ic('users')}</span><h3>Votre équipe</h3><p>Des accès adaptés à chaque rôle.</p></article></div><div class="auth-signature"><span></span><p>La bonne information, au bon moment.</p></div></section></main></div>`;
}
const navigation = [
  ["dashboard", "Vue d’ensemble", "home"],
  ["products", "Produits", "box"],
  ["pos", "Point de vente", "wallet"],
  ["deliveries", "Livraisons", "orders"],
  ["online", "Commande en ligne", "orders"],
  ["courier", "Mes livraisons", "box"],
  ["orders", "Ventes", "orders"],
  ["cancelled", "Commandes annulées", "close"],
  ["movements", "Mouvements", "history"],
  ["contacts", "Contacts", "users"],
  ["finance", "Caisse & rapports", "wallet"],
  ["settings", "Paramètres", "settings"],
  ["profits", "Profits", "chart"],
  ["account", "Mon compte", "users"],
];
function navAllowed(n) {
  if (db?.me.role === "livreur") return ["courier", "account"].includes(n[0]);
  if (n[0] === "courier") return false;
  return (
    !(["finance", "settings", "profits", "cancelled"].includes(n[0]) && !admin()) &&
    !(n[0] === "movements" && !stocker())
  );
}
function scrollPageTop() {
  $('.workspace')?.scrollTo({ top: 0, left: 0 });
  window.scrollTo({ top: 0, left: 0 });
}
let sidebarCollapsed = false, salesMenuOpen = true, promoHidden = false;
try { sidebarCollapsed = localStorage.getItem("atom-sidebar-collapsed") === "1"; promoHidden = sessionStorage.getItem("atom-promo-hidden") === "1"; } catch {}
const salesPages = ["orders", "deliveries", "online", "pos", "cancelled"];
function sidebarHtml() {
  const label = (id) => navigation.find((n) => n[0] === id)?.[1] || id;
  const allowed = (id) => navigation.some((n) => n[0] === id && navAllowed(n));
  const item = (id, icon, text = label(id)) => allowed(id) ? `<button data-action="nav" data-page="${id}" class="rx-nav-item ${page === id ? "active" : ""}" ${page === id ? 'aria-current="page"' : ""} title="${esc(text)}">${ic(icon)}<span>${esc(text)}</span></button>` : "";
  const toDeliver = board ? board.orders.filter((o) => o.delivery_status === "to_assign").length : 0;
  const open = salesMenuOpen || salesPages.includes(page);
  const sub = (id, text, count = 0, icon = "orders") => allowed(id) ? `<li><button data-action="nav" data-page="${id}" class="${page === id ? "active" : ""}" ${page === id ? 'aria-current="page"' : ""} title="${esc(text)}">${ic(icon)}<span>${esc(text)}</span>${count ? `<b class="rx-count">${count > 99 ? "99+" : count}</b>` : ""}</button></li>` : "";
  return `<aside class="sidebar rx-sidebar"><div class="brand text-brand">${wordmark()}<span class="rx-brand-mini" aria-hidden="true">${esc(brandName().trim().charAt(0).toUpperCase())}</span></div><nav class="rx-nav" aria-label="Navigation principale">${item("courier", "box", "Mes livraisons")}${item("dashboard", "grid", "Tableau de bord")}${item("products", "box")}${courier() ? "" : `<div class="rx-group ${open ? "open" : ""} ${salesPages.includes(page) ? "current" : ""}"><button class="rx-nav-item rx-group-toggle" data-action="toggle-sales-menu" aria-expanded="${open}" title="Ventes">${ic("swap")}<span>Ventes</span>${ic("chevron", "rx-chevron")}</button><ul class="rx-sub">${sub("orders", "Historique")}${sub("online", "Commande en ligne", 0, "plus")}${sub("deliveries", "Livraisons", toDeliver, "box")}${sub("pos", "Point de vente", 0, "wallet")}${sub("cancelled", "Annulations", 0, "close")}</ul></div>`}${item("finance", "cash", "Caisse")}${item("movements", "history")}${item("profits", "chart")}${item("contacts", "users")}</nav><hr class="rx-divider"><nav class="rx-nav" aria-label="Compte et configuration">${item("settings", "book")}${item("account", "support")}</nav><div class="rx-side-bottom">${!promoHidden && allowed("pos") && page !== "pos" ? `<div class="rx-promo"><div class="rx-promo-head"><span class="rx-promo-icon">${ic("bolt")}</span><button class="rx-promo-close" data-action="hide-promo" aria-label="Masquer">${ic("close")}</button></div><strong>Passez à la caisse !</strong><p>Encaissez une vente en quelques secondes depuis le point de vente.</p><button class="rx-promo-btn" data-action="nav" data-page="pos">Ouvrir la caisse</button></div>` : ""}<button class="rx-collapse" data-action="toggle-sidebar" aria-pressed="${sidebarCollapsed}" title="${sidebarCollapsed ? "Déplier le menu" : "Réduire le menu"}">${ic("collapse")}<span>Réduire le menu</span></button><button class="rx-logout" data-action="logout" title="Se déconnecter">${ic("logout")}<span>Se déconnecter</span></button></div></aside>`;
}
// Live updates replace markup: keep expanded panels and the focused search field as they were.
function keepUi() {
  const a = document.activeElement;
  return { open: [...document.querySelectorAll("details[data-keep][open]")].map((d) => d.dataset.keep), closed: [...document.querySelectorAll("details[data-keep]:not([open])")].map((d) => d.dataset.keep), focus: a?.id && a.matches?.("input[type=search]") ? { id: a.id, start: a.selectionStart, end: a.selectionEnd } : null, scroll: [document.scrollingElement?.scrollTop || 0, $(".main")?.scrollTop || 0] };
}
function restoreUi(ui) {
  for (const d of document.querySelectorAll("details[data-keep]")) { if (ui.open.includes(d.dataset.keep)) d.open = true; else if (ui.closed?.includes(d.dataset.keep)) d.open = false; }
  if (ui.focus) { const el = document.getElementById(ui.focus.id); if (el) { el.focus({ preventScroll: true }); try { el.setSelectionRange(ui.focus.start, ui.focus.end); } catch {} } }
  if (document.scrollingElement) document.scrollingElement.scrollTop = ui.scroll[0];
  if ($(".main")) $(".main").scrollTop = ui.scroll[1];
}
function render() {
  const previousScroll = $(".workspace")?.scrollTop || 0, ui = keepUi();
  if (!db) return;
  if (!navigation.some(n => n[0] === page && navAllowed(n))) page = courier() ? "courier" : "dashboard";
  try { sessionStorage.setItem('atom-active-page-'+session.user.id,page); } catch {}
  const title = navigation.find((n) => n[0] === page)?.[1] || "ATOM Store";
  document.title = `${title} · ${brandName()}`;
  updateBrandMetadata();
  const todayLabel = new Intl.DateTimeFormat("fr-FR", { timeZone: "Indian/Antananarivo", dateStyle: "long" }).format(new Date());
  app.innerHTML = `<div class="layout rx-layout ${sidebarCollapsed ? "rx-collapsed" : ""}">${sidebarHtml()}<div class="workspace"><header class="top rx-top"><div class="top-title"><strong class="mobile-company">${esc(db.settings.documents?.company_name || db.settings.shop || brandName())}</strong><small class="desktop-greeting">Bienvenue, ${esc(db.me.name.split(" ")[0])}</small><h1>${esc(page === "dashboard" ? db.settings.shop : title)}</h1></div><div class="top-tools">${courier() ? "" : `<form id="global-search" class="global-search rx-search" role="search">${ic("search")}<input name="q" type="search" placeholder="Recherche rapide" aria-label="Rechercher un produit"></form>`}<div class="rx-top-spacer"></div><div class="sync" role="status" hidden><span></span></div>${themeButton()}${action("alerts", "", "bell", 'aria-label="Alertes et rappels"', `icon notification-button ${deliveryReminders().some((r) => r[0] === "bad") || (!courier() && activeProducts().some((p) => p.qty - p.reserved <= p.minimum)) ? "has-alert" : ""}`)}${admin() ? action("nav", "", "settings", 'data-page="settings" aria-label="Paramètres"', "icon settings-shortcut") : ""}<button class="top-user rx-user" data-action="nav" data-page="account" aria-label="Mon compte"><span class="avatar">${esc(db.me.name.charAt(0).toUpperCase())}</span><span><strong>${esc(db.me.name)}</strong><small>${esc(session.user.email)}</small></span></button>${courier() ? "" : action("new-sale", "Nouvelle vente", "widget", "", "rx-widget")}</div></header><main class="main" id="main-content" tabindex="-1"><div class="live-status" role="status" aria-live="polite"></div>${page === "dashboard" ? `<h2 class="sr-only">${esc(title)}</h2>` : `<div class="page-heading"><div><div class="eyebrow">${esc(db.settings.shop)}</div><h2>${esc(title)}</h2></div><div class="today-label">${ic("calendar")}${esc(todayLabel)}</div></div>`}${pending ? `<div class="notice error">Une opération reste à confirmer. Reprenez-la pour éviter un double enregistrement. ${action("retry", "Reprendre", "refresh")}</div>` : ""}<div id="view">${views[page]()}</div></main></div><nav class="bottom-nav" aria-label="Navigation mobile">${(courier() ? [["courier", "Livraisons", "box"], ["account", "Compte", "users"]] : [
    ["dashboard", "Accueil", "home"],
    ["products", "Stock", "box"],
    ["sale", "Vendre", "plus"],
    ["orders", "Ventes", "orders"],
    ["more", "Plus", "more"],
  ])
    .map(
      (n) =>
        `<button data-action="${n[0] === "sale" ? "new-sale" : n[0] === "more" ? "more" : "nav"}" ${!["sale", "more"].includes(n[0]) ? `data-page="${n[0]}"` : ""} ${page === n[0] ? 'aria-current="page"' : ""} class="${(page === n[0] || (n[0] === "sale" && page === "pos") || (n[0] === "more" && !["dashboard","products","orders"].includes(page))) ? "active " : ""}${n[0] === "sale" ? "new-sale" : ""}">${ic(n[2])}<span>${n[1]}</span></button>`,
    )
    .join("")}</nav></div>`;
  arrangeDashboard();
  restoreUi(ui);
  if ($(".workspace")) $(".workspace").scrollTop = previousScroll;
  updateSyncStatus();
}
function arrangeDashboard() {}
function kpi(label, value, foot = "", accent = false) {
  return `<div class="kpi ${accent ? "accent" : ""}"><small>${esc(label)}</small><strong>${esc(value)}</strong></div>`;
}
function monthName(value) {
  const [y, m] = value.split("-").map(Number);
  return new Intl.DateTimeFormat("fr-FR", {
    month: "short",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, 1)));
}
let dashboardPeriod = "week", dashboardChartMode = "bars";
const periodLabels = { week: "7 j", month: "Mois", year: "Année" };
function studioMetrics() {
  if (!admin()) return { series: [], categories: [], outgoing: 0 };
  const metrics = db.metrics?.[dashboardPeriod];
  if (!metrics) throw new Error("Les indicateurs serveur sont indisponibles.");
  return metrics;
}
const capital = (text) => text.charAt(0).toUpperCase() + text.slice(1).replace(/\.$/, "");
const compactNumber = (n) => new Intl.NumberFormat("fr-FR", { notation: "compact", maximumFractionDigits: 1 }).format(n);
function periodSelect(id) {
  return `<label class="rd-select"><span class="sr-only">Période</span><select id="${id}">${Object.entries(periodLabels).map(([v, l]) => `<option value="${v}" ${dashboardPeriod === v ? "selected" : ""}>${l}</option>`).join("")}</select>${ic("chevron")}</label>`;
}
/* Columns for the overview chart: positive stack (top + mid) above zero, `low` below zero. */
function overviewColumns(metrics) {
  if (!admin()) {
    return (db.dashboard?.months || []).map((m) => ({
      label: capital(monthName(m.month)),
      title: capital(new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(m.month + "-01T12:00:00Z"))),
      top: Number(m.reserved) || 0,
      mid: Number(m.delivered) || 0,
      low: Number(m.cancelled) || 0,
      tip: [["Réservés", number(m.reserved)], ["Livrés", number(m.delivered)], ["Annulés", number(m.cancelled)]],
    }));
  }
  const monthly = dashboardPeriod === "year";
  const grouped = new Map();
  for (const row of metrics.series) {
    const key = row.key.slice(0, monthly ? 7 : 10);
    const v = grouped.get(key) || { key, incoming: 0, outgoing: 0 };
    // Integer hundredths prevent cumulative floating-point rounding.
    v.incoming += Math.round(Number(row.incoming) * 100);
    v.outgoing += Math.round(Number(row.outgoing) * 100);
    grouped.set(key, v);
  }
  return [...grouped.values()].map((v) => {
    const incoming = v.incoming / 100, outgoing = v.outgoing / 100, net = incoming - outgoing;
    const d = new Date(v.key + (monthly ? "-01" : "") + "T12:00:00Z");
    return {
      label: monthly ? capital(monthName(v.key)) : dashboardPeriod === "week" ? capital(new Intl.DateTimeFormat("fr-FR", { weekday: "short", timeZone: "UTC" }).format(d)) : String(d.getUTCDate()),
      title: capital(new Intl.DateTimeFormat("fr-FR", monthly ? { month: "long", year: "numeric", timeZone: "UTC" } : { weekday: "long", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(d)),
      top: Math.max(0, Math.min(net, incoming)),
      mid: Math.max(0, incoming - Math.max(0, net)),
      low: Math.max(0, outgoing),
      tip: [["Solde net", money(net)], ["Entrées", money(incoming)], ["Dépenses", money(outgoing)]],
    };
  });
}
function overviewChart(cols) {
  if (!cols.length || !cols.some((c) => c.top || c.mid || c.low))
    return `<div class="rd-chart-empty">${empty(admin() ? "Aucun flux de caisse sur cette période." : "Aucune commande sur cette période.", "chart")}</div>`;
  const posMax = Math.max(0, ...cols.map((c) => c.top + c.mid)), negMax = Math.max(0, ...cols.map((c) => c.low));
  const raw = Math.max(posMax / 3, negMax, 1), power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].find((v) => v * power >= raw) * power;
  const pct = (v) => (v / (step * 3)) * 100, npct = (v) => (v / step) * 100;
  const active = cols.findLastIndex((c) => c.top || c.mid || c.low);
  const sparse = cols.length > 12;
  const grid = [3, 2, 1, 0, -1].map((t) => `<div class="rd-gridline" style="top:${((3 - t) / 4) * 100}%"><span>${compactNumber(t * step)}</span></div>`).join("");
  let line = "";
  if (dashboardChartMode === "line") {
    const pts = (fn) => cols.map((c, i) => `${((i + 0.5) / cols.length) * 100},${fn(c)}`).join(" ");
    line = `<svg class="rd-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline class="rd-line-mid" points="${pts((c) => 75 - pct(c.top + c.mid) * 0.75)}"/><polyline class="rd-line-top" points="${pts((c) => 75 - pct(c.top) * 0.75)}"/><polyline class="rd-line-low" points="${pts((c) => 75 + npct(c.low) * 0.25)}"/></svg>`;
  }
  const columns = cols.map((c, i) => `<div class="rd-col ${i === active ? "is-active" : ""} ${i > cols.length / 2 ? "tip-left" : ""}" tabindex="0" aria-label="${esc(c.title + " · " + c.tip.map((t) => t.join(" ")).join(", "))}"><div class="rd-pos"><span class="rd-seg rd-top" style="height:${pct(c.top)}%"></span><span class="rd-seg rd-mid" style="height:${pct(c.mid)}%"></span></div><div class="rd-neg"><span class="rd-seg rd-low" style="height:${npct(c.low)}%"></span></div><div class="rd-tip" role="presentation"><small>${esc(c.title)}</small>${c.tip.map(([k, v], j) => `<div><i class="k${j}"></i><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join("")}</div><span class="rd-x ${sparse && i % 5 && i !== cols.length - 1 ? "rd-x-hidden" : ""}">${esc(c.label)}</span></div>`).join("");
  return `<div class="rd-chart ${dashboardChartMode === "line" ? "is-line" : ""} ${sparse ? "is-dense" : ""}"><div class="rd-plot">${grid}<div class="rd-cols">${columns}</div>${line}</div></div><div class="sr-only"><table><caption>Valeurs du graphique</caption><thead><tr><th scope="col">Période</th>${cols[0].tip.map((t) => `<th scope="col">${esc(t[0])}</th>`).join("")}</tr></thead><tbody>${cols.map((c) => `<tr><th scope="row">${esc(c.title)}</th>${c.tip.map((t) => `<td>${esc(t[1])}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}
const swatches = ["#ffb46e", "#ffcf9c", "#f3e46c", "#cfe78f", "#a3d66b", "#79bd4a", "#e9ebe8"];
const avatarTones = ["#e9f5dc", "#fff0dc", "#f8f3cf", "#e6eefb", "#f6e4ef", "#e3f3f0"];
const initials = (name) => String(name || "?").trim().split(/\s+/).slice(0, 2).map((w) => w.charAt(0)).join("").toUpperCase() || "?";
function gaugeSvg(value) {
  const segments = 5, gap = 5, sweep = (180 - gap * (segments - 1)) / segments, r = 92, cx = 120, cy = 118;
  const pt = (deg) => [cx - r * Math.cos((deg * Math.PI) / 180), cy - r * Math.sin((deg * Math.PI) / 180)];
  const arc = (a, b) => { const [x1, y1] = pt(a), [x2, y2] = pt(b); return `M${x1.toFixed(2)} ${y1.toFixed(2)}A${r} ${r} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`; };
  const filled = Math.max(0, Math.min(100, Number(value) || 0)) / 100 * 180;
  let out = "";
  for (let i = 0; i < segments; i++) {
    const a = i * (sweep + gap), b = a + sweep;
    out += `<path class="rd-gauge-track" d="${arc(a, b)}"/>`;
    if (filled > a) out += `<path class="rd-gauge-fill" d="${arc(a, Math.min(b, filled))}"/><path class="rd-gauge-hatch" d="${arc(a, Math.min(b, filled))}"/>`;
  }
  return `<svg viewBox="0 0 240 132" aria-hidden="true"><defs><linearGradient id="rd-gauge-grad" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#eef27f"/><stop offset=".55" stop-color="#b6dd62"/><stop offset="1" stop-color="#86c64a"/></linearGradient><pattern id="rd-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-40)"><rect width="2.2" height="7" fill="#ffffff" opacity=".28"/></pattern></defs>${out}</svg>`;
}
function studioDashboard() {
  const products = activeProducts(),
    physical = Number(db.stock.physical),
    reserved = Number(db.stock.reserved),
    available = Number(db.stock.available),
    low = products.filter((p) => p.qty - p.reserved <= p.minimum),
    healthy = db.stock.health ?? 0,
    m = studioMetrics(),
    isAdmin = admin();
  const net = Number(m.incoming || 0) - Number(m.outgoing || 0);
  // Spending / catalogue breakdown
  let breakdown;
  if (isAdmin) {
    breakdown = m.categories.map((c) => [c.category, Number(c.amount)]).filter((c) => c[1] > 0).sort((a, b) => b[1] - a[1]);
  } else {
    const byCat = new Map();
    products.forEach((p) => byCat.set(p.category || "Autres", (byCat.get(p.category || "Autres") || 0) + 1));
    breakdown = [...byCat.entries()].sort((a, b) => b[1] - a[1]);
  }
  if (breakdown.length > 7) breakdown = [...breakdown.slice(0, 6), ["Autres", breakdown.slice(6).reduce((v, c) => v + c[1], 0)]];
  const breakdownSum = breakdown.reduce((v, c) => v + c[1], 0);
  const tone = (i, name) => (name === "Autres" && i === breakdown.length - 1 ? swatches[6] : swatches[i % 6]);
  // Transactions
  const history = isAdmin
    ? [
        ...db.payments.map((p) => ({ label: p.amount < 0 ? "Remboursement client" : "Encaissement client", who: p.mode, date: p.created_at, amount: Number(p.amount), status: p.mode, ok: Number(p.amount) >= 0 })),
        ...db.expenses.map((e) => ({ label: e.label, who: e.label, date: e.created_at, amount: -Number(e.amount), status: e.voided ? "Annulée" : e.mode, ok: !e.voided })),
        ...db.expenses.filter((e) => e.voided && e.voided_at).map((e) => ({ label: "Correction : " + e.label, who: e.label, date: e.voided_at, amount: Number(e.amount), status: e.mode, ok: true })),
      ].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 7)
    : db.orders.slice(0, 7).map((o) => ({
        label: no(o) + " · " + o.client,
        who: o.client,
        date: o.created_at,
        amount: Number(o.total),
        status: o.fulfillment === "delivered" ? "Livrée" : o.fulfillment === "reserved" ? "Réservée" : "Annulée",
        ok: o.fulfillment !== "cancelled",
      }));
  const actions = [
    ...(stocker() ? [["stock-start", "Entrée", "topup", 'data-kind="receipt"']] : []),
    ["new-sale", "Vendre", "plus", ""],
    ...(isAdmin ? [["expense", "Dépense", "wallet", ""]] : []),
    ["nav", "Historique", "history", 'data-page="' + (stocker() ? "movements" : "orders") + '"'],
    ["more", "Plus", "more", ""],
  ].slice(0, 5);
  const clients = db.contacts.filter((c) => c.kind === "client").slice(0, 6);
  const thumb = (p) => (safeImage(p.photo_url || p.photo) ? `<img src="${safeImage(p.photo_url || p.photo)}" alt="" loading="lazy" decoding="async" width="48" height="48">` : ic("box"));
  const goal = (p) => {
    const avail = p.qty - p.reserved, target = Math.max(p.qty, p.minimum * 2, 1), isLow = avail <= p.minimum;
    return `<button class="rd-goal" data-action="product-detail" data-id="${esc(p.id)}"><span class="rd-thumb">${thumb(p)}</span><span class="rd-goal-body"><span class="rd-goal-top"><strong>${esc(p.name)}</strong><span><b>${number(avail)}</b> / ${number(target)}</span></span><span class="rd-track"><i class="${isLow ? "warm" : ""}" style="width:${Math.min(100, (Math.max(0, avail) / target) * 100)}%"></i></span><small>${isLow ? `Sous le seuil d’alerte (${number(p.minimum)})` : `${esc(p.category || "Produit")} · ${money(p.sell)}`}</small></span></button>`;
  };
  const others = products.filter((p) => !low.includes(p));
  const goalLow = low.slice(0, 2), goalRest = others.slice(0, 4 - goalLow.length);
  const cols = overviewColumns(m);
  const legend = isAdmin ? ["Solde net", "Entrées", "Dépenses"] : ["Réservés", "Livrés", "Annulés"];
  const tipBlocks = [3, 2, 1, 2, 3, 1, 2, 3, 2, 1, 3, 2, 0, 0, 2, 3];

  return `<div class="rd-dashboard"><div class="rd-main">
<section class="rd-overview"><div class="rd-overview-chart"><div class="rd-head"><div><strong class="rd-balance">${isAdmin ? money(db.cash?.total ?? net) : number(available)}</strong><p>${isAdmin ? "Solde actuel de caisse" : "Unités disponibles"}</p></div><div class="rd-head-tools">${isAdmin ? periodSelect("dashboard-period") : '<span class="rd-pill">12 mois</span>'}<div class="rd-toggle" role="group" aria-label="Type de graphique"><button data-action="chart-mode" data-mode="bars" class="${dashboardChartMode === "bars" ? "active" : ""}" aria-pressed="${dashboardChartMode === "bars"}" aria-label="Barres">${ic("bars")}</button><button data-action="chart-mode" data-mode="line" class="${dashboardChartMode === "line" ? "active" : ""}" aria-pressed="${dashboardChartMode === "line"}" aria-label="Courbes">${ic("line")}</button></div></div></div><div class="rd-legend">${legend.map((l, i) => `<span><i class="k${i}"></i>${l}</span>`).join("")}</div>${overviewChart(cols)}</div>
<aside class="rd-stats"><div><span>${isAdmin ? "Entrées nettes" : "Stock physique"}</span><strong>${isAdmin ? money(m.incoming) : number(physical)}</strong><small class="up">${ic("trend")}${isAdmin ? "Encaissements − remboursements" : "Unités présentes"}</small></div><div><span>${isAdmin ? "Dépenses nettes" : "Stock réservé"}</span><strong>${isAdmin ? money(m.outgoing) : number(reserved)}</strong><small class="warm">${ic("trendDown")}${isAdmin ? "Paiements − corrections" : "À livrer aux clients"}</small></div><div><span>${isAdmin ? "Flux net de la période" : "Références actives"}</span><strong>${isAdmin ? money(net) : number(products.length)}</strong><small class="${!isAdmin || net >= 0 ? "up" : "warm"}">${ic(!isAdmin || net >= 0 ? "trend" : "trendDown")}${isAdmin ? "Entrées − dépenses" : "Dans le catalogue"}</small></div></aside></section>
<div class="rd-row2"><section class="rd-card rd-limit"><div class="rd-card-head"><div><h2>Disponibilité du stock</h2><p>Unités disponibles sur le stock physique</p></div>${action("nav", "", "pencil", 'data-page="products" aria-label="Gérer le stock"', "rd-icon-btn")}</div><div class="rd-limit-track"><span style="width:${physical ? Math.min(100, (available / physical) * 100) : 0}%"></span></div><div class="rd-limit-labels"><strong>${number(available)} disponible(s)</strong><span>${number(physical)} en stock</span></div></section>
<section class="rd-card rd-tips"><div class="rd-tips-copy"><h2>${low.length ? "Optimisez votre stock avec ces conseils" : "Votre stock est bien équilibré"}</h2><p>${low.length ? `${number(low.length)} référence(s) sont sous leur seuil d’alerte. Réapprovisionnez-les avant la rupture pour ne manquer aucune vente.` : `Aucune référence sous le seuil d’alerte. Pensez à compter régulièrement votre stock pour le garder fiable.`}</p>${action(low.length ? "alerts" : "nav", low.length ? "Voir les alertes" : "Voir le catalogue", "chevronRight", low.length ? "" : 'data-page="products"', "rd-link")}</div><div class="rd-blocks" aria-hidden="true">${tipBlocks.map((b) => `<i class="b${b}"></i>`).join("")}</div></section></div>
<div class="rd-row3"><section class="rd-card rd-cost"><div class="rd-card-head"><div><h2>${isAdmin ? "Analyse des coûts" : "Votre catalogue"}</h2><p>${isAdmin ? "Dépenses de la période" : "Références par catégorie"}</p></div>${isAdmin ? periodSelect("dashboard-period-cost") : ""}</div><strong class="rd-value">${isAdmin ? money(m.outgoing) : number(products.length)}</strong><div class="rd-segments">${breakdownSum ? breakdown.map((c, i) => `<span style="flex:${c[1]};--tone:${tone(i, c[0])}" title="${esc(c[0])}"></span>`).join("") : "<span class=\"is-empty\"></span>"}</div><ul class="rd-legend-list">${breakdown.length ? breakdown.map((c, i) => `<li><span><i style="--tone:${tone(i, c[0])}"></i>${esc(c[0])}</span><b>${Math.round((c[1] / breakdownSum) * 100)}%</b></li>`).join("") : `<li class="muted">${isAdmin ? "Aucune dépense sur cette période." : "Aucun produit."}</li>`}</ul></section>
<section class="rd-card rd-health"><div class="rd-card-head"><div><h2>Santé du stock</h2><p>État actuel</p></div><span class="rd-pill">${number(products.length)} réf.</span></div><strong class="rd-value">${isAdmin ? money(db.stock.value) : number(available)}</strong><small class="rd-delta">${ic("trend")}${isAdmin ? "Valeur du stock au coût moyen" : "unités disponibles"}</small><div class="rd-gauge">${gaugeSvg(healthy)}<div><strong>${db.stock.health == null ? "—" : number(healthy) + "%"}</strong><span>au-dessus du seuil</span></div></div><p class="rd-foot">${low.length ? `${number(low.length)} référence(s) en alerte, d’après le seuil défini sur chaque produit` : "Basé sur le seuil d’alerte défini pour chaque produit actif"}</p></section>
<section class="rd-card rd-goals"><div class="rd-card-head"><div><h2>Suivi du stock</h2></div>${isAdmin ? action("new-product", "Produit", "plus", "", "rd-outline") : action("nav", "Voir", "arrow", 'data-page="products" aria-label="Voir le catalogue"', "rd-outline")}</div>${goalLow.length ? `<h3>À réapprovisionner</h3>${goalLow.map(goal).join("")}` : ""}${goalRest.length ? `<h3>${goalLow.length ? "Autres références" : "Catalogue"}</h3>${goalRest.map(goal).join("")}` : ""}${!products.length ? empty("Aucun produit.") : ""}</section></div>
</div>
<div class="rd-side"><section class="rd-card rd-mycard"><div class="rd-card-head"><div><h2>Ma boutique</h2><p>Actions rapides</p></div>${isAdmin ? action("new-product", "Produit", "plus", "", "rd-outline") : ""}</div><div class="rd-cards"><div class="rd-bankcard"><div class="rd-bc-top"><span>Stock disponible</span><b>${number(products.length)} réf.</b></div><span class="rd-chip" aria-hidden="true"></span><div class="rd-bc-number">•••• •••• <strong>${number(available)}</strong> unités</div><div class="rd-bc-bottom"><span>${esc(db.settings.shop)}</span><span>${esc(new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "2-digit", timeZone: "Indian/Antananarivo" }).format(new Date()))}</span></div></div><div class="rd-bankcard alt"><div class="rd-bc-top"><span>${isAdmin ? "Caisse" : "Réservé"}</span></div><span class="rd-chip" aria-hidden="true"></span><div class="rd-bc-number">•••• •••• ${isAdmin ? money(db.cash?.total ?? 0) : number(reserved)}</div><div class="rd-bc-bottom"><span>${esc(db.me.name)}</span></div></div></div><div class="rd-actions">${actions.map(([a, l, i, extra]) => `<div>${action(a, "", i, extra + ' aria-label="' + l + '"', "rd-action")}<span>${l}</span></div>`).join("")}</div><div class="rd-quick-head"><h3>Clients récents</h3>${action("nav", "", "kebab", 'data-page="contacts" aria-label="Tous les contacts"', "rd-kebab")}</div><div class="rd-people">${clients.length ? clients.map((c, i) => `<button data-action="new-sale" title="Nouvelle vente"><span class="rd-avatar" style="--tone:${avatarTones[i % avatarTones.length]}">${esc(initials(c.name))}</span><span>${esc(c.name.split(" ")[0])}</span></button>`).join("") : `<p class="muted">Aucun client enregistré.</p>`}</div></section>
<section class="rd-card rd-history"><div class="rd-card-head"><div><h2>${isAdmin ? "Transactions" : "Dernières commandes"}</h2></div>${action("nav", "Tout voir", "", `data-page="${isAdmin ? "finance" : "orders"}"`, "rd-pill rd-pill-btn")}</div><div class="rd-history-head"><span>${ic("sort")}Nom</span><span>Montant</span></div>${history.length ? history.map((t, i) => `<div class="rd-tx"><span class="rd-logo" style="--tone:${["#1f8f3a", "#1d6fd1", "#6b1530", "#121212", "#262626", "#c46a12"][i % 6]}">${esc(initials(t.who))}</span><div><strong>${esc(t.label)}</strong><small>${date(t.date)}</small></div><div class="right"><strong>${t.amount < 0 ? "− " : "+ "}${money(Math.abs(t.amount))}</strong><small class="${t.ok ? "ok" : "ko"}">${esc(t.status)}</small></div></div>`).join("") : empty("Aucune opération enregistrée.", "history")}</section></div>
</div>`;
}
let profitPeriod = 'month', profitFrom = '', profitTo = '', profitData = null, profitError = '', profitRequest = 0;
let profitSearch = '', profitSort = 'margin-desc', profitExpanded = false;
const percent = value => value === null || value === undefined ? '—' : number(value) + ' %';
const shortDate = value => value ? value.split('-').reverse().join('/') : '—';
function profitRange() {
  const end = db?.server_day || today();
  if (profitPeriod === 'custom') return { from: profitFrom || end.slice(0,7)+'-01', to: profitTo || end };
  if (profitPeriod === 'week') { const start = new Date(end+'T12:00:00Z'); start.setUTCDate(start.getUTCDate()-6); return { from: start.toISOString().slice(0,10), to: end }; }
  return { from: profitPeriod === 'year' ? end.slice(0,4)+'-01-01' : end.slice(0,7)+'-01', to: end };
}
function profitPeriodSelect(id) {
  return `<select id="${id}" aria-label="Période des profits">${[['week','7 jours'],['month','Ce mois'],['year','Cette année'],...(id==='profit-period'?[['custom','Personnalisée']]:[])].map(([v,l])=>`<option value="${v}" ${profitPeriod===v?'selected':''}>${l}</option>`).join('')}</select>`;
}
async function loadProfit(show = true) {
  if (!admin()) { profitData = null; return; }
  const request = ++profitRequest, uid = session?.user.id, range = profitRange();
  profitError = '';
  try {
    const { data, error } = await client.rpc('atom_profit', { p_from: range.from, p_to: range.to, p_detail: page === 'profits' });
    if (error) throw error;
    if (request !== profitRequest || uid !== session?.user.id) return;
    profitData = data;
  } catch(e) {
    if (request !== profitRequest || uid !== session?.user.id) return;
    profitData = null; profitError = errorText(e);
  }
  if (show && page === 'profits' && $('#profit-content')) $('#profit-content').innerHTML = profitContent();
  if (show && page === 'dashboard' && $('#dashboard-profit')) $('#dashboard-profit').innerHTML = dashboardProfitBody();
}
function profitChart(data) {
  const rows = new Map(), monthly = data.series.length > 62;
  for (const row of data.series) {
    const key = row.key.slice(0, monthly ? 7 : 10), item = rows.get(key) || { key, margin:0, result:0, profit:0, loss:0 };
    const result = Math.round(Number(row.result)*100);
    item.margin += Math.round(Number(row.margin)*100); item.result += result;
    item.profit += Math.max(0,result); item.loss += Math.max(0,-result); rows.set(key,item);
  }
  const series = [...rows.values()].map(r=>({...r,margin:r.margin/100,result:r.result/100,profit:r.profit/100,loss:r.loss/100}));
  const noActivity = !series.some(r=>r.margin || r.result || r.profit || r.loss);
  const width=700,height=360,left=70,right=22,top=25,bottom=43,plot=height-top-bottom;
  const compact=v=>new Intl.NumberFormat('fr-FR',{notation:'compact',maximumFractionDigits:1}).format(v);
  const periodName = {week:'7 jours',month:'Ce mois',year:'Cette année',custom:'Personnalisée'}[profitPeriod];
  const control = id => page==='dashboard' ? profitPeriodSelect(id) : `<span class="profit-card-period">${periodName}</span>`;
  if (noActivity) return `<div class="profit-visual-grid">${[['Évolution des profits','profit-curve-period'],['Bénéfices & pertes','profit-bars-period']].map(([title,id])=>`<section class="profit-visual-card"><div class="profit-visual-head"><h3>${title}</h3>${control(id)}</div>${empty('Aucun profit enregistré sur cette période.','chart')}</section>`).join('')}</div>`;

  const scale = values => {
    const hi=Math.max(0,...values),lo=Math.min(0,...values),extent=Math.max(1,hi-lo),raw=extent/4,power=10**Math.floor(Math.log10(raw)),step=[1,2,5,10].find(v=>v*power>=raw)*power;
    let min=lo<0?Math.floor(lo/step)*step:0,max=hi>0?Math.ceil(hi/step)*step:0;
    if(min===max)max=min+step;
    return {min,max,step,y:v=>top+(max-v)/(max-min)*plot};
  };
  const axis = (s,positions) => {
    let grid=`<text class="profit-axis-unit" x="${left}" y="12">Ar</text>`;
    for(let v=s.min,n=0;v<=s.max+s.step*.001&&n<12;v+=s.step,n++) {
      const value=Math.abs(v)<s.step*.001?0:v;
      grid+=`<line class="${value===0?'profit-zero':''}" x1="${left}" x2="${width-right}" y1="${s.y(value)}" y2="${s.y(value)}"/><text x="${left-12}" y="${s.y(value)+4}" text-anchor="end">${compact(value)}</text>`;
    }
    const every=Math.max(1,Math.ceil(series.length/6));
    return grid+series.map((r,i)=>i===0||i===series.length-1||i%every===0?`<text x="${positions(i)}" y="${height-14}" text-anchor="middle">${monthly?esc(monthName(r.key)):r.key.slice(8)+'/'+r.key.slice(5,7)}</text>`:'').join('');
  };
  const s=scale(series.flatMap(r=>[r.margin,r.result])),x=i=>series.length===1?(left+width-right)/2:left+i*(width-left-right)/(series.length-1);
  const curve=key=>{
    const points=series.map((r,i)=>[x(i),s.y(r[key])]);
    let d=`M ${points[0].join(' ')}`;
    points.slice(1).forEach((p,i)=>{const prev=points[i],mid=(prev[0]+p[0])/2;d+=` C ${mid} ${prev[1]}, ${mid} ${p[1]}, ${p[0]} ${p[1]}`;});
    return {line:d,area:d+` L ${points.at(-1)[0]} ${s.y(0)} L ${points[0][0]} ${s.y(0)} Z`};
  };
  const gross=curve('margin'),result=curve('result');
  const areaSvg=`<svg class="profit-chart profit-area-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="Évolution de la marge brute et du résultat estimé en ariary"><defs><linearGradient id="profit-area-blue" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#3982fa" stop-opacity=".30"/><stop offset="100%" stop-color="#3982fa" stop-opacity=".02"/></linearGradient><linearGradient id="profit-area-red" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f86b68" stop-opacity=".25"/><stop offset="100%" stop-color="#f86b68" stop-opacity=".02"/></linearGradient></defs>${axis(s,x)}<path class="profit-area-fill" d="${gross.area}" fill="url(#profit-area-blue)"/><path class="profit-area-fill" d="${result.area}" fill="url(#profit-area-red)"/><path class="profit-curve-gross" d="${gross.line}"/><path class="profit-curve-result" d="${result.line}"/>${series.map((r,i)=>`<circle class="profit-curve-point" cx="${x(i)}" cy="${s.y(r.result)}" r="3"><title>${esc(r.key)} · Marge brute ${money(r.margin)} · Résultat ${money(r.result)}</title></circle>`).join('')}</svg>`;
  const bs=scale(series.flatMap(r=>[r.profit,-r.loss])),step=(width-left-right)/series.length,bw=Math.min(36,step*.57),bx=i=>left+step*(i+.5);
  const bars=series.map((r,i)=>{
    const px=bx(i)-bw/2,zero=bs.y(0),profitHeight=zero-bs.y(r.profit),lossHeight=bs.y(-r.loss)-zero;
    return `<g><rect class="profit-bar-profit" x="${px}" y="${bs.y(r.profit)}" width="${bw}" height="${profitHeight}" rx="4" fill="url(#profit-bars-gold)"><title>${esc(r.key)} · Bénéfices ${money(r.profit)}</title></rect><rect class="profit-bar-loss" x="${px}" y="${zero}" width="${bw}" height="${lossHeight}" rx="4" fill="url(#profit-bars-cyan)"><title>${esc(r.key)} · Pertes ${money(r.loss)} · Résultat net de la période ${money(r.result)}</title></rect></g>`;
  }).join('');
  const barSvg=`<svg class="profit-chart profit-bar-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="Bénéfices au-dessus de zéro et pertes sous zéro, en ariary"><defs><linearGradient id="profit-bars-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffbd45"/><stop offset="100%" stop-color="#ffe8b2" stop-opacity=".65"/></linearGradient><linearGradient id="profit-bars-cyan" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#55cfee"/><stop offset="100%" stop-color="#b8edf9" stop-opacity=".65"/></linearGradient></defs>${axis(bs,bx)}${bars}</svg>`;
  return `<div class="profit-visual-grid"><section class="profit-visual-card"><div class="profit-visual-head"><h3>Évolution des profits</h3><div class="profit-visual-controls"><div class="profit-visual-legend"><span><i class="area-blue-key"></i>Marge brute</span><span><i class="area-red-key"></i>Résultat</span></div>${control('profit-curve-period')}</div></div><div class="profit-chart-scroll" role="region" aria-label="Courbes des profits" tabindex="0">${areaSvg}</div></section><section class="profit-visual-card"><div class="profit-visual-head"><h3>Bénéfices & pertes</h3><div class="profit-visual-controls"><div class="profit-visual-legend"><span><i class="bar-gold-key"></i>Bénéfices</span><span><i class="bar-cyan-key"></i>Pertes</span></div>${control('profit-bars-period')}</div></div><div class="profit-chart-scroll" role="region" aria-label="Barres des bénéfices et pertes" tabindex="0">${barSvg}</div></section></div><div class="sr-only"><table><caption>Profits en ariary</caption><thead><tr><th scope="col">Période</th><th scope="col">Marge brute</th><th scope="col">Résultat estimé</th><th scope="col">Bénéfices cumulés</th><th scope="col">Pertes cumulées</th></tr></thead><tbody>${series.map(r=>`<tr><th scope="row">${esc(r.key)}</th><td>${money(r.margin)}</td><td>${money(r.result)}</td><td>${money(r.profit)}</td><td>${money(r.loss)}</td></tr>`).join('')}</tbody></table></div>`;
}

function profitSkeleton() {
  return '<div class="profit-loading" role="status" aria-label="Chargement de l’analyse des profits"><div class="profit-loading-totals" aria-hidden="true"></div><div class="profit-visual-grid" aria-hidden="true"><div></div><div></div></div></div>';
}
function dashboardProfitBody() {
  const header=`<div class="panel-title"><h2>Analyse des profits</h2><div class="profit-toolbar">${action('nav','Profits','arrow','data-page="profits"')}</div></div>`;
  if(profitError) return header+`<div class="panel-body notice error">${esc(profitError)}</div>`;
  if(!profitData) return header+profitSkeleton();
  return header+`<div class="panel-body"><div class="profit-dashboard-totals"><div><span>Marge brute</span><strong>${money(profitData.gross_margin)}</strong></div><div><span>Résultat estimé</span><strong class="${Number(profitData.operating_result)<0?'loss':'gain'}">${money(profitData.operating_result)}</strong></div><div><span>Taux de marque</span><strong>${percent(profitData.gross_rate)}</strong></div></div>${profitChart(profitData)}</div>`;
}
function dashboardProfit() { return admin()?`<section class="panel dashboard-profit" id="dashboard-profit">${dashboardProfitBody()}</section>`:''; }
function changeValue(current,previous,inverse=false) {
  const delta=Number(current)-Number(previous),direction=inverse?-delta:delta,pct=Number(previous)!==0?100*delta/Math.abs(Number(previous)):null;
  return `<span class="${direction<0?'loss':direction>0?'gain':''}">${delta>0?'+ ':delta<0?'− ':''}${money(Math.abs(delta))}${pct===null?'':` (${pct>0?'+':''}${percent(Math.round(pct*100)/100)})`}</span>`;
}
function dataTable(headers,rows,caption='') {
  return `<div class="table-wrap" role="region" ${caption?`aria-label="${esc(caption)}"`:''} tabindex="0"><table>${caption?`<caption class="sr-only">${esc(caption)}</caption>`:''}<thead><tr>${headers.map((h,i)=>`<th scope="col"${i?' class="right"':''}>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.length?rows.map(row=>`<tr>${row.map((v,i)=>i?`<td class="right">${v}</td>`:`<th scope="row">${v}</th>`).join('')}</tr>`).join(''):`<tr><td colspan="${headers.length}">Aucune donnée</td></tr>`}</tbody></table></div>`;
}
function profitProductRows() {
  const rows=(profitData?.products||[]).filter(p=>`${p.name} ${p.category}`.toLowerCase().includes(profitSearch.toLowerCase()));
  rows.sort((a,b)=>profitSort==='sales'?Number(b.sales)-Number(a.sales):profitSort==='margin-asc'?Number(a.margin)-Number(b.margin):Number(b.margin)-Number(a.margin));
  const visible=profitExpanded?rows:rows.slice(0,50);
  return dataTable(['Produit','Unités nettes','CA net','Coût vendu','Marge brute','Taux de marque'],visible.map(p=>[esc(p.name),number(p.units),money(p.sales),money(p.cost),`<span class="${Number(p.margin)<0?'loss':'gain'}">${money(p.margin)}</span>`,percent(Number(p.sales)>0?Math.round(10000*Number(p.margin)/Number(p.sales))/100:null)]),'Profits par produit')+(rows.length>50?action('profit-expand',profitExpanded?'Afficher 50 produits':`Afficher les ${rows.length} produits`):'');
}
function profitContent() {
  if(profitError) return `<div class="notice error" role="alert">${esc(profitError)} ${action('profit-load','Réessayer')}</div>`;
  const p=profitData;if(!p)return '<div class="empty" role="status">Chargement des profits…</div>';
  const prev=p.previous, quality=Number(p.missing_cost_lines),status=quality?'Calcul partiel':!Number(p.delivered_orders)&&!Number(p.returned_orders)&&!Number(p.charges)?'Sans activité':Number(p.operating_result)>0?'Bénéficiaire':Number(p.operating_result)<0?'Déficitaire':'À l’équilibre';
  const pnl=[['Ventes de marchandises nettes',money(p.sales)],['Coût des articles vendus',money(-Number(p.cost))],['Marge brute',money(p.gross_margin)],['Livraison facturée',money(p.delivery_income)],['Charges enregistrées',money(-Number(p.charges))],['Résultat estimé',`<strong class="${Number(p.operating_result)<0?'loss':'gain'}">${money(p.operating_result)}</strong>`]];
  return `<div class="profit-headline"><span>${shortDate(p.from)} — ${shortDate(p.to)}</span>${badge(status,Number(p.operating_result)<0?'bad':quality?'warn':'neutral')}</div><div class="profit-kpis">${kpi('CA marchandises net',money(p.sales))}${kpi('Marge brute',money(p.gross_margin))}${kpi('Charges enregistrées',money(p.charges))}${kpi('Résultat estimé',money(p.operating_result),'',true)}</div><section class="panel profit-evolution"><div class="panel-title"><h2>Évolution des profits</h2></div><div class="panel-body">${profitChart(p)}</div></section><div class="profit-grid"><section class="panel"><div class="panel-title"><h2>Compte de résultat</h2></div>${dataTable(['Poste','Montant'],pnl)}</section><section class="panel"><div class="panel-title"><h2>Rentabilité</h2></div>${dataTable(['Indicateur','Valeur'],[['Taux de marque',percent(p.gross_rate)],['Taux de marge sur coût',percent(p.markup_rate)],['Marge d’exploitation estimée',percent(p.operating_rate)],['Panier moyen livré',p.average_basket===null?'—':money(p.average_basket)],['Livraisons',number(p.delivered_orders)],['Retours',number(p.returned_orders)],['Unités nettes',number(p.units)],['Lignes vendues sous coût',number(p.below_cost_lines)]])}</section></div><section class="panel"><div class="panel-title"><h2>Comparaison</h2><span>${shortDate(prev.from)} — ${shortDate(prev.to)}</span></div>${dataTable(['Indicateur','Période sélectionnée','Période précédente','Écart'],[['CA net',money(p.sales),money(prev.sales),changeValue(p.sales,prev.sales)],['Marge brute',money(p.gross_margin),money(prev.gross_margin),changeValue(p.gross_margin,prev.gross_margin)],['Charges',money(p.charges),money(prev.charges),changeValue(p.charges,prev.charges,true)],['Résultat estimé',money(p.operating_result),money(prev.operating_result),changeValue(p.operating_result,prev.operating_result)]])}</section><section class="panel"><div class="panel-title"><h2>Profits par produit</h2></div><div class="profit-product-filters"><input id="profit-product-search" type="search" aria-label="Rechercher dans les profits par produit" value="${esc(profitSearch)}" placeholder="Produit ou catégorie…"><select id="profit-product-sort" aria-label="Trier les profits"><option value="margin-desc" ${profitSort==='margin-desc'?'selected':''}>Marge décroissante</option><option value="margin-asc" ${profitSort==='margin-asc'?'selected':''}>Marge croissante</option><option value="sales" ${profitSort==='sales'?'selected':''}>Chiffre d’affaires</option></select></div><div id="profit-product-results">${profitProductRows()}</div></section><div class="profit-grid"><section class="panel"><div class="panel-title"><h2>Catégories actuelles</h2></div>${dataTable(['Catégorie','CA net','Coût','Marge brute'],p.categories.map(c=>[esc(c.category),money(c.sales),money(c.cost),money(c.margin)]))}</section><section class="panel"><div class="panel-title"><h2>Marge brute par vendeur</h2></div>${dataTable(['Vendeur','Ventes nettes','CA net','Marge brute'],p.sellers.map(v=>[esc(v.name||'Non renseigné'),number(v.orders),money(v.sales),money(v.margin)]))}</section></div><div class="profit-grid"><section class="panel"><div class="panel-title"><h2>Charges par catégorie</h2></div>${dataTable(['Catégorie','Montant'],p.charge_categories.map(c=>[esc(c.category),money(c.amount)]))}</section><section class="panel"><div class="panel-title"><h2>Retours et remises</h2></div>${dataTable(['Indicateur','Montant'],[['Ventes livrées après remises',money(p.delivered_sales)],['Retours de marchandises',money(p.returned_sales)],['Remises sur ventes livrées',money(p.discounts)],['Achats de marchandises payés',money(p.purchases)],['Flux de trésorerie de la période',money(p.cash_flow)]])}</section></div><div class="profit-grid"><section class="panel"><div class="panel-title"><h2>Situation actuelle</h2></div>${dataTable(['Poste','Montant'],[['Créances sur ventes livrées',money(p.position.receivables)],['Commandes réservées à encaisser',money(p.position.reserved_due)],['Acomptes sur commandes réservées',money(p.position.advances)],['Stock actuel au coût',money(p.position.stock_value)]])}</section><section class="panel"><div class="panel-title"><h2>Écarts de stock et qualité des données</h2></div>${dataTable(['Indicateur','Valeur'],[['Variation valorisée des sorties / inventaires',money(p.stock_effect)],['Résultat après écarts de stock',p.result_after_stock===null?'—':money(p.result_after_stock)],['Lignes sans coût d’achat',number(p.missing_cost_lines)],['Lignes au coût nul',number(p.zero_cost_lines)],['Écarts de stock sans coût',number(p.stock_missing_cost)],['Factures historiques importées',number(p.imported_orders)]])}</section></div>`;
}
function profitsView() {
  const range=profitRange();
  return `<div class="toolbar profit-toolbar">${profitPeriodSelect('profit-period')}${action('export-profits','Exporter CSV','down')}</div>${profitPeriod==='custom'?`<form id="profit-range" class="panel profit-range"><label>Du<input type="date" name="from" value="${range.from}" required></label><label>Au<input type="date" name="to" value="${range.to}" required></label><button class="btn" type="submit">Appliquer</button></form>`:''}<div id="profit-content">${profitContent()}</div>`;
}
function exportProfits() {
  if(!profitData || profitError) throw new Error('Aucun rapport de profits disponible.');
  const p=profitData;
  csv('ATOM-Store-profits-'+p.from+'-'+p.to+'.csv',[
    ['Période',p.from,p.to],['Indicateur','Montant / valeur'],['CA net',p.sales],['Coût vendu',p.cost],['Marge brute',p.gross_margin],['Livraison facturée',p.delivery_income],['Charges',p.charges],['Résultat estimé',p.operating_result],['Taux de marque (%)',p.gross_rate],['Taux de marge sur coût (%)',p.markup_rate],['Marge exploitation estimée (%)',p.operating_rate],['Achats payés',p.purchases],['Flux trésorerie',p.cash_flow],['Écarts de stock',p.stock_effect],['Résultat après écarts de stock',p.result_after_stock],[],
    ['Comparaison',p.previous.from,p.previous.to],['Indicateur','Période sélectionnée','Période précédente'],...['sales','gross_margin','charges','operating_result'].map((key,i)=>[['CA net','Marge brute','Charges','Résultat estimé'][i],p[key],p.previous[key]]),[],
    ['Produit','Catégorie actuelle','Unités nettes','CA net','Coût vendu','Marge brute'],...p.products.map(r=>[r.name,r.category,r.units,r.sales,r.cost,r.margin]),[],
    ['Catégorie actuelle','CA net','Coût vendu','Marge brute'],...p.categories.map(r=>[r.category,r.sales,r.cost,r.margin]),[],
    ['Vendeur','Ventes nettes','CA net','Marge brute'],...p.sellers.map(r=>[r.name,r.orders,r.sales,r.margin]),[],['Charge','Montant'],...p.charge_categories.map(r=>[r.category,r.amount])
  ]);
}

/* ---------- Commandes en ligne, livraisons et livreurs ---------- */
let board=null,boardError='',boardRequest=0,deliveryTab='all',deliverySearch='',courierTab='todo';
let onlineCart=[],onlineQuery='',onlineCategory='',onlineLimit=48,onlineCartOpen=false;
const newOnlineCustomer=()=>({client:'',phone:'',address:'',scheduled_at:'',payment:'on_delivery',mode:'Espèces',reference:'',delivery:'0',parcel:'no',region:'',transporter:'',note:''});
let onlineCustomer=newOnlineCustomer();
const newOnlineFees=()=>[{label:'Livraison',amount:''}];
let onlineFees=newOnlineFees(),onlineDiscount={value:'',type:'amount'};
const FEE_LABELS=['Livraison','Transport','Emballage','Frais de colis','Assurance','Installation','Frais de service'];
const onlineFeeTotal=()=>Math.round(onlineFees.reduce((t,f)=>t+Math.max(0,Number(f.amount)||0)*100,0))/100;
const onlineDiscountAmount=()=>{const v=Math.max(0,Number(onlineDiscount.value)||0),sub=onlineSubtotal();return Math.min(sub,onlineDiscount.type==='percent'?Math.round(sub*Math.min(v,100))/100:v);};
const onlineTotal=()=>Math.round((onlineSubtotal()-onlineDiscountAmount()+onlineFeeTotal())*100)/100;
const courier=()=>db?.me.role==='livreur';
const DSTATUS={to_assign:['À assigner','warn'],assigned:['Assignée',''],in_progress:['En cours de livraison',''],postponed:['Reportée','warn'],failed:['Annulée par le livreur','bad'],shipped:['Colis expédié','neutral'],delivered:['Livrée',''],cancelled:['Annulée','bad']};
const dBadge=o=>badge(...(DSTATUS[o.delivery_status]||[o.delivery_status||'—','neutral']));
const regionOf=name=>board?.regions?.find(r=>r.name===name);
const etaRange=r=>!r?'':r.max===0?'le jour même':r.min===r.max?`${r.min} jour${r.min>1?'s':''}`:`${r.min} à ${r.max} jours`;
const dueOf=o=>Math.max(0,Number(o.total)-Number(o.paid||0));
const openOrder=o=>o.fulfillment==='reserved';
const localInput=d=>{const x=new Date(d);x.setMinutes(x.getMinutes()-x.getTimezoneOffset());return x.toISOString().slice(0,16);};
const mgDate=v=>v?new Intl.DateTimeFormat('fr-FR',{timeZone:'Indian/Antananarivo',weekday:'short',day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}).format(new Date(v)):'';
const mgInput=v=>v?(v.length===16?v+':00+03:00':v):'';
const nowMg=()=>{const p=new Intl.DateTimeFormat('sv-SE',{timeZone:'Indian/Antananarivo',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).format(new Date());return p.replace(' ','T');};
async function loadBoard(show=true){
 if(!session)return;
 const request=++boardRequest,uid=session.user.id,first=!board;boardError='';
 try{const {data,error}=await client.rpc('atom_delivery_board');if(error)throw error;if(request!==boardRequest||uid!==session?.user.id)return;const before=board;board=data;for(const o of data.orders)orderCache.set(o.id,o);if(before)announceBoardChanges(before,data);}
 catch(e){if(request!==boardRequest||uid!==session?.user.id)return;boardError=errorText(e);}
 if(!show||modal.open||!$('#view'))return;
 if(page==='deliveries'||page==='courier'){const ui=keepUi();$('#view').innerHTML=views[page]();restoreUi(ui);}
 else if(page==='online'&&first)$('#view').innerHTML=views.online();
 updateReminderBell();
}
// Live board updates from other people (SSE): tell the user what changed without a manual refresh.
function announceBoardChanges(before,after){
 const prev=new Map(before.orders.map(o=>[o.id,o])),me=db?.me.name,news=[];
 for(const o of after.orders){
  const p=prev.get(o.id),last=(o.delivery_log||[]).at(-1);
  if(last?.by&&last.by===me)continue;
  if(courier()){if(openOrder(o)&&o.courier_id===db.me.id&&(!p||p.courier_id!==o.courier_id))news.push(`Nouvelle livraison assignée : ${no(o)} · ${o.client}`);continue;}
  if(!p){if(o.delivery_status==='to_assign')news.push(`Nouvelle livraison à assigner : ${no(o)} · ${o.client}`);continue;}
  if(p.delivery_status!==o.delivery_status&&['in_progress','delivered','failed','postponed','shipped'].includes(o.delivery_status))news.push(`${no(o)} · ${o.client} : ${DSTATUS[o.delivery_status][0].toLowerCase()}${o.courier_name?` (${o.courier_name})`:''}`);
 }
 if(news.length)notify(news.length>1?`${news.length} mises à jour des livraisons. ${news[0]}`:news[0],false,true);
}
/* Reminders: unassigned, late, parcels awaiting acknowledgement, cash held by drivers. */
function deliveryReminders(){
 if(!board)return [];
 const now=new Date(board.now||Date.now()),open=board.orders.filter(openOrder),out=[],day=today();
 const n=(list)=>list.length;
 if(courier()){
  const fresh=open.filter(o=>o.delivery_status==='assigned');
  if(n(fresh))out.push(['warn',`${n(fresh)} livraison(s) assignée(s) à démarrer.`,'todo']);
  const due=open.filter(o=>o.scheduled_at&&dayOf(o.scheduled_at)===day&&o.delivery_status!=='shipped');
  if(n(due))out.push(['warn',`${n(due)} livraison(s) prévue(s) aujourd’hui.`,'todo']);
  const late=open.filter(o=>o.scheduled_at&&new Date(o.scheduled_at)<now&&o.delivery_status!=='shipped');
  if(n(late))out.push(['bad',`${n(late)} livraison(s) en retard sur l’horaire prévu.`,'todo']);
  if(Number(board.my_cash?.due)>0)out.push(['warn',`Vous devez remettre ${money(board.my_cash.due)} en espèces à la boutique.`,'cash']);
  return out;
 }
 const toAssign=open.filter(o=>o.delivery_status==='to_assign');
 if(n(toAssign))out.push(['warn',`${n(toAssign)} livraison(s) à assigner à un livreur.`,'to_assign']);
 const late=open.filter(o=>o.scheduled_at&&new Date(o.scheduled_at)<now&&o.delivery_status!=='shipped');
 if(n(late))out.push(['bad',`${n(late)} livraison(s) en retard sur l’horaire prévu.`,'active']);
 const shipped=open.filter(o=>o.delivery_status==='shipped'),ackLate=shipped.filter(o=>o.eta_at&&new Date(o.eta_at)<now);
 if(n(ackLate))out.push(['bad',`${n(ackLate)} colis : arrivée estimée dépassée, confirmez l’accusé de réception auprès du client.`,'parcels']);
 if(n(shipped)>n(ackLate))out.push(['warn',`${n(shipped)-n(ackLate)} colis en transit en attente d’accusé de réception.`,'parcels']);
 const failed=open.filter(o=>o.delivery_status==='failed');
 if(n(failed))out.push(['bad',`${n(failed)} livraison(s) annulée(s) par le livreur : réassignez ou annulez la vente.`,'issues']);
 if(admin())for(const c of board.couriers||[]){
  const due=Number(c.cash?.due||0);if(!due)continue;
  const hours=c.cash.oldest_due?(now-new Date(c.cash.oldest_due))/36e5:0;
  out.push([hours>24?'bad':'warn',`${c.name} doit remettre ${money(due)} encaissés à la livraison${hours>24?` (depuis ${Math.max(1,Math.floor(hours/24))} jour(s))`:''}.`,'cash']);
 }
 return out;
}
function updateReminderBell(){const b=$('.notification-button');if(b)b.classList.toggle('has-alert',deliveryReminders().some(r=>r[0]==='bad')||(!courier()&&activeProducts().some(p=>p.qty-p.reserved<=p.minimum)));}
function remindersHtml(){
 const list=deliveryReminders();
 if(!list.length)return '';
 const bad=list.filter(r=>r[0]==='bad').length;
 // Open on wide screens; folded on phones so the deliveries stay in view (state kept across live refreshes).
 return `<details class="d-reminders" data-keep="reminders" aria-label="Rappels" ${matchMedia('(min-width: 761px)').matches?'open':''}><summary class="d-rem-head"><span class="d-rem-title">${ic('bell')}Rappels</span><span class="d-rem-count">${list.length}${bad?` · <b>${bad} urgent${bad>1?'s':''}</b>`:''}${ic('chevron','d-chev')}</span></summary><div class="d-rem-list">${list.map(([kind,text,tab])=>`<button type="button" class="d-reminder ${kind}" ${tab?`data-action="${courier()?'courier-tab':'delivery-tab'}" data-tab="${tab}"`:'disabled'}><span class="d-rem-icon">${ic(kind==='bad'?'alert':tab==='cash'?'wallet':'clock')}</span><span class="d-rem-text">${esc(text)}</span>${tab?`<span class="d-rem-go">Voir${ic('chevronRight')}</span>`:''}</button>`).join('')}</div></details>`;
}
/* ----- Online order page ----- */
const onlineSubtotal=()=>onlineCart.reduce((s,i)=>s+Math.round(i.expected_price*100)*i.qty,0)/100;
function onlineProducts(){
 const list=activeProducts().filter(p=>p.qty-p.reserved>0&&(!onlineCategory||p.category===onlineCategory)&&`${p.name} ${p.sku} ${p.category}`.toLowerCase().includes(onlineQuery.toLowerCase()));
 return `<div class="pos-product-grid">${list.slice(0,onlineLimit).map(p=>{const available=p.qty-p.reserved-(onlineCart.find(i=>i.id===p.id)?.qty||0);return `<button type="button" class="pos-product" data-action="online-add" data-id="${esc(p.id)}" ${available<=0?'disabled':''} aria-label="Ajouter ${esc(p.name)} au panier"><div class="pos-product-image">${safeImage(p.photo_url||p.photo)?`<img src="${safeImage(p.photo_url||p.photo)}" alt="" width="240" height="180" loading="lazy" decoding="async">`:ic('box')}<span>${Math.max(0,available)} disponible(s)</span></div><strong>${esc(p.name)}</strong><small>${esc(p.category||p.sku||'Produit')}</small>${colorChip(p.color,'sm')}<b>${money(p.sell)}</b><span class="pos-add-label">${ic('plus')} Ajouter au panier</span></button>`;}).join('')||empty('Aucun produit disponible ne correspond.','box')}</div>${list.length>onlineLimit?action('online-more','Afficher plus','down'):''}`;
}
function onlineCustomerForm(){
 const c=onlineCustomer,parcel=c.parcel==='yes',r=regionOf(c.region),paid=c.payment==='paid';
 const regions=board?.regions||[];
 return `<form id="online-order-form" class="form online-form" novalidate>
 <fieldset><legend>Client</legend><div class="pos-customer-row">${field('Nom du client','client',c.client,'text','required maxlength="200" list="online-clients" autocomplete="name"')}${field('Téléphone','phone',c.phone,'tel','required maxlength="100" autocomplete="tel"')}</div>
 <datalist id="online-clients">${db.contacts.filter(x=>x.kind==='client').map(x=>`<option value="${esc(x.name)}"></option>`).join('')}</datalist></fieldset>
 <fieldset><legend>Livraison</legend>
 <div class="d-choice" role="radiogroup" aria-label="Type d’envoi"><label><input type="radio" name="parcel" value="no" ${!parcel?'checked':''}><span>${ic('home')}Livraison à domicile<small>Antananarivo et environs</small></span></label><label><input type="radio" name="parcel" value="yes" ${parcel?'checked':''}><span>${ic('box')}Colis vers une région<small>Avec accusé de réception</small></span></label></div>
 ${parcel?`<label>Région de destination<select name="region" required><option value="">Choisir la région…</option>${regions.map(x=>`<option value="${esc(x.name)}" ${x.name===c.region?'selected':''}>${esc(x.name)} — ${esc(x.hub)} (${etaRange(x)})</option>`).join('')}</select></label>${r?`<div class="d-eta">${ic('calendar')}<span>Arrivée estimée depuis Antananarivo : <strong>${etaRange(r)}</strong> après l’expédition (${esc(r.hub)}).</span></div>`:''}${field('Transporteur prévu (facultatif)','transporter',c.transporter,'text','maxlength="120" placeholder="Coopérative, agence, compagnie…"')}`:''}
 ${field(parcel?'Adresse / ville de réception':'Adresse de livraison','address',c.address,'text','required maxlength="500" autocomplete="street-address"')}
 ${field('Date et heure souhaitées (facultatif)','scheduled_at',c.scheduled_at,'datetime-local',`min="${nowMg()}"`)}</fieldset>
 <fieldset><legend>Paiement</legend>
 <div class="d-choice" role="radiogroup" aria-label="Paiement"><label><input type="radio" name="payment" value="on_delivery" ${!paid?'checked':''}><span>${ic('wallet')}Payé à la livraison<small>Encaissé par le livreur</small></span></label><label><input type="radio" name="payment" value="paid" ${paid?'checked':''}><span>${ic('check')}Déjà payé<small>Paiement reçu en ligne</small></span></label></div>
 ${paid?`<div class="form-row"><label>Mode de paiement<select name="mode">${options(PAY,c.mode)}</select></label>${field('Référence de paiement','reference',c.reference,'text','maxlength="120"')}</div>`:''}
 ${field('Note pour la livraison (facultatif)','note',c.note,'text','maxlength="300"')}</fieldset>
 ${onlineSummaryHtml()}<div class="modal-error" role="alert" id="online-error"></div><div class="modal-actions">${action('close','Retour au panier')}<button class="btn primary" type="submit">${ic('check')}Confirmer la livraison</button></div></form>`;
}
function onlineSummaryHtml(){
 const count=onlineCart.reduce((t,i)=>t+i.qty,0),disc=onlineDiscountAmount();
 return `<div class="online-summary" id="online-summary"><div><span>Articles (${count})</span><strong>${money(onlineSubtotal())}</strong></div>${onlineFees.filter(f=>Number(f.amount)>0).map(f=>`<div><span>${esc(f.label||'Frais')}</span><strong>+ ${money(Number(f.amount))}</strong></div>`).join('')}${disc>0?`<div><span>Remise${onlineDiscount.type==='percent'?` (${Number(onlineDiscount.value)} %)`:''}</span><strong>− ${money(disc)}</strong></div>`:''}<div class="grand"><span>Total ${onlineCustomer.payment==='paid'?'payé':'à encaisser'}</span><strong>${money(onlineTotal())}</strong></div></div>`;
}
function onlineAdjustHtml(){
 return `<section class="online-adjust" aria-label="Frais et remise"><header><span>Frais & remise</span>${onlineFees.length<10?action('online-fee-add','Ajouter un frais','plus','','soft'):''}</header>
 ${onlineFees.map((f,i)=>`<div class="online-fee"><input type="text" list="fee-labels" maxlength="60" value="${esc(f.label)}" data-fee-label="${i}" placeholder="Transport, emballage…" aria-label="Libellé du frais ${i+1}"><span class="online-amount"><input type="number" min="0" max="999999999" step="100" inputmode="decimal" value="${esc(f.amount)}" data-fee-amount="${i}" placeholder="0" aria-label="Montant du frais ${i+1}"><i>Ar</i></span>${action('online-fee-remove','','close',`data-index="${i}" aria-label="Retirer ce frais"`,'icon')}</div>`).join('')}
 <datalist id="fee-labels">${FEE_LABELS.map(l=>`<option value="${esc(l)}"></option>`).join('')}</datalist>
 ${admin()?`<div class="online-fee online-discount"><label for="online-discount">Remise</label><span class="online-amount"><input id="online-discount" type="number" min="0" step="any" inputmode="decimal" value="${esc(onlineDiscount.value)}" data-online-discount placeholder="0" aria-label="Remise"><select data-online-discount-type aria-label="Type de remise"><option value="amount" ${onlineDiscount.type==='amount'?'selected':''}>Ar</option><option value="percent" ${onlineDiscount.type==='percent'?'selected':''}>%</option></select></span></div>`:`<p class="online-hint">${ic('info')}Remise réservée à l’administrateur.</p>`}</section>`;
}
function onlineTotalsHtml(){
 const count=onlineCart.reduce((t,i)=>t+i.qty,0),fees=onlineFeeTotal(),disc=onlineDiscountAmount();
 return `<div class="online-cart-total" id="online-totals"><div class="online-breakdown"><span>${count} article${count>1?'s':''} · ${money(onlineSubtotal())}</span>${fees>0?`<span>Frais + ${money(fees)}</span>`:''}${disc>0?`<span>Remise − ${money(disc)}</span>`:''}</div><div class="online-grand"><span>Total</span><strong>${money(onlineTotal())}</strong></div></div>`;
}
function onlineCartHtml(){
 const count=onlineCart.reduce((s,i)=>s+i.qty,0);
 return `<div class="pos-cart-head"><h2>Panier <span>${count}</span></h2>${onlineCart.length?action('online-clear','Vider','close','','soft'):''}${action('online-toggle','','close','aria-label="Fermer le panier"','icon pos-close')}</div>
 <div class="pos-cart-lines">${onlineCart.map(i=>{const p=getP(i.id);return `<article class="pos-cart-line"><div><strong>${esc(p?.name||'Produit indisponible')}</strong><small>${money(i.expected_price)} / unité</small></div>${action('online-remove','','close',`data-id="${esc(i.id)}" aria-label="Retirer ${esc(p?.name)}"`,'icon')}<div class="pos-quantity">${action('online-qty','−','',`data-id="${esc(i.id)}" data-step="-1" aria-label="Diminuer"`)}<input type="number" min="1" max="${p?p.qty-p.reserved:0}" step="1" value="${i.qty}" data-online-qty="${esc(i.id)}" aria-label="Quantité ${esc(p?.name)}">${action('online-qty','+','',`data-id="${esc(i.id)}" data-step="1" aria-label="Augmenter"`)}</div><b>${money(Math.round(i.expected_price*100)*i.qty/100)}</b></article>`;}).join('')||`<div class="online-empty">${ic('orders')}<strong>Panier vide</strong><span>Cliquez sur les produits commandés par le client pour les ajouter.</span></div>`}
 ${onlineCart.length?onlineAdjustHtml():''}</div>
 <div class="online-cart-foot">${onlineTotalsHtml()}${action('online-submit','Créer la livraison','arrow',onlineCart.length?'':'disabled','primary online-create')}</div>`;
}
function openOnlineModal(){
 openModal('Informations de livraison',`<div id="online-modal-body">${onlineCustomerForm()}</div>`);
 modal.classList.add('online-modal');
 modal.addEventListener('close',()=>modal.classList.remove('online-modal'),{once:true});
 $('#online-order-form [name=client]')?.focus();
}
function refreshOnlineModal(){
 const body=$('#online-modal-body');if(!body)return;
 const focus=document.activeElement?.name,type=document.activeElement?.type;
 body.innerHTML=onlineCustomerForm();
 if(focus){const el=type==='radio'?$(`#online-order-form [name="${focus}"]:checked`):$(`#online-order-form [name="${focus}"]`);el?.focus({preventScroll:true});}
}
function onlineMobileButton(){return action('online-toggle',`Panier · ${money(onlineSubtotal())}`,'orders','aria-controls="online-cart"','primary pos-mobile-cart');}
function onlineView(){
 if(!board&&!boardError)void loadBoard();
 const categories=[...new Set(activeProducts().filter(p=>p.qty-p.reserved>0).map(p=>p.category).filter(Boolean))].sort();
 return `<div class="pos-page online-page ${onlineCartOpen?'pos-cart-open':''}"><section class="pos-catalog"><div class="toolbar"><div class="search">${ic('search')}<input id="online-search" type="search" value="${esc(onlineQuery)}" placeholder="Produit, référence, catégorie…" aria-label="Rechercher un produit disponible"></div></div><div class="filter-chips pos-categories">${['',...categories].map(c=>action('online-category',c||'Tous les produits','',`data-category="${esc(c)}" aria-pressed="${onlineCategory===c}"`,onlineCategory===c?'active':'')).join('')}</div><div id="online-products">${onlineProducts()}</div></section><aside class="pos-cart online-cart" id="online-cart" aria-label="Panier de la commande en ligne">${onlineCartHtml()}</aside>${onlineMobileButton()}</div>`;
}
function captureOnline(){const f=$('#online-order-form');if(!f)return;for(const k of Object.keys(onlineCustomer)){const el=f.elements[k];if(!el)continue;if(el instanceof RadioNodeList||el.length&&el[0]?.type==='radio')onlineCustomer[k]=[...f.querySelectorAll(`[name="${k}"]`)].find(x=>x.checked)?.value||onlineCustomer[k];else onlineCustomer[k]=el.value;}}
function updateOnline(full=true){
 if(page!=='online')return;
 const focus=document.activeElement?.name,inForm=document.activeElement?.closest?.('#online-order-form');
 if(full)$('#online-products').innerHTML=onlineProducts();
 $('#online-cart').innerHTML=onlineCartHtml();
 const b=$('.online-page .pos-mobile-cart');if(b)b.outerHTML=onlineMobileButton();
 if(inForm&&focus){const el=$(`#online-order-form [name="${focus}"]`);if(el&&el.type!=='radio')el.focus({preventScroll:true});}
}
async function submitOnline(){
 captureOnline();
 const f=$('#online-order-form'),err=$('#online-error');
 try{
  if(!onlineCart.length)throw new Error('Ajoutez au moins un produit au panier.');
  for(const i of onlineCart){const p=getP(i.id);if(!p||!p.active||i.qty>p.qty-p.reserved)throw new Error('Stock modifié : vérifiez le panier.');}
  const c=onlineCustomer,parcel=c.parcel==='yes';
  if(c.client.trim().length<2||c.phone.trim().length<3||c.address.trim().length<3)throw new Error('Nom du client, téléphone et adresse sont obligatoires.');
  if(parcel&&!regionOf(c.region))throw new Error('Choisissez la région de destination du colis.');
  const fees=onlineFees.filter(f=>Number(f.amount)>0).map(f=>({label:f.label.trim(),amount:Math.round(Number(f.amount)*100)/100}));
  if(fees.some(f=>f.label.length<2))throw new Error('Donnez un libellé à chaque frais (transport, emballage…).');
  if(onlineFees.some(f=>Number(f.amount)<0))throw new Error('Montant de frais invalide.');
  const disc=onlineDiscountAmount();if(Number(onlineDiscount.value)<0||(onlineDiscount.type==='amount'&&Number(onlineDiscount.value)>onlineSubtotal()))throw new Error('Remise invalide.');
  const total=onlineTotal(),paid=c.payment==='paid';
  const d={client:c.client.trim(),phone:c.phone.trim(),address:c.address.trim(),scheduled_at:c.scheduled_at?mgInput(c.scheduled_at):'',fees,discount:disc,discount_type:'amount',note:c.note.trim(),payment_timing:paid?'now':'on_delivery',paid:paid?total:0,mode:paid?c.mode:'Espèces',reference:paid?c.reference.trim():'',items:onlineCart.map(i=>({...i})),parcel,region:parcel?c.region:'',transporter:parcel?c.transporter.trim():''};
  if(err)err.textContent='';
  const button=f?.querySelector('button[type=submit]');if(button)button.classList.add('is-loading');
  await save('delivery:online_order',d,async()=>{
   onlineCart=[];onlineCustomer=newOnlineCustomer();onlineFees=newOnlineFees();onlineDiscount={value:'',type:'amount'};onlineCartOpen=false;
   page='deliveries';deliveryTab='all';render();await loadBoard();
   notify('Livraison créée : elle attend un livreur dans « À assigner ».');
  });
 }catch(e){if(err){err.textContent=errorText(e);err.focus?.();}else notify(errorText(e),true);f?.reportValidity?.();}
}
/* ----- Delivery board (shop team) ----- */
const D_TABS=[['all','Toutes',()=>true],['to_assign','À assigner',o=>openOrder(o)&&o.delivery_status==='to_assign'],['active','En cours',o=>openOrder(o)&&['assigned','in_progress','postponed'].includes(o.delivery_status)],['parcels','Colis & accusés',o=>openOrder(o)&&o.parcel&&o.delivery_status==='shipped'],['issues','Échecs',o=>openOrder(o)&&o.delivery_status==='failed'],['done','Terminées',o=>!openOrder(o)]];
const D_TONE={to_assign:'warn',assigned:'info',in_progress:'info',postponed:'warn',failed:'bad',shipped:'info',delivered:'ok',cancelled:'bad'};
function dSteps(o){
 const st=o.delivery_status,labels=o.parcel?['Créée','Assignée','Expédiée','Reçue']:['Créée','Assignée','En route','Livrée'];
 if(st==='cancelled')return '';
 const at={to_assign:0,assigned:1,postponed:1,failed:1,in_progress:2,shipped:2,delivered:3}[st]??0;
 return `<ol class="d-steps" aria-label="Progression">${labels.map((l,i)=>`<li class="${i<at||st==='delivered'?'done':i===at?(st==='failed'?'stop':'now'):''}"><i></i><span>${l}</span></li>`).join('')}</ol>`;
}
function deliveryCard(o,forCourier=false){
 const r=o.parcel?regionOf(o.region):null,due=dueOf(o),open=openOrder(o),st=o.delivery_status,cancelled=o.fulfillment==='cancelled';
 const tel=o.phone?`<a href="tel:${esc(o.phone.replace(/[^+\d]/g,''))}">${esc(o.phone)}</a>`:'<span class="muted">Non renseigné</span>';
 const map=`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(o.address+(o.parcel?' '+(r?.hub||o.region)+' Madagascar':' Antananarivo'))}`;
 const btn=(a,label,icon,cls='')=>action(a,label,icon,`data-id="${esc(o.id)}"`,cls);
 const main=[],more=[];
 if(open&&!forCourier){
  if(['to_assign','failed'].includes(st))main.push(btn('d-assign','Assigner un livreur','users','primary'));
  else if(st!=='shipped')more.push(btn('d-assign','Changer de livreur','users'));
  if(o.parcel&&admin()&&st==='shipped')main.push(btn('d-ack','Valider l’accusé','check','primary'));
  if(o.parcel&&st!=='shipped')(st==='to_assign'?more:main).push(btn('d-ship','Colis expédié','truck'));
  if(!o.parcel&&st!=='to_assign')main.push(btn('d-deliver','Marquer livrée','check',st==='in_progress'?'primary':''));
  if(o.courier_id&&st!=='shipped')more.push(btn('d-unassign','Retirer le livreur','close'));
  if(st!=='shipped')more.push(btn('d-postpone','Reporter','calendar'));
 }
 if(open&&forCourier){
  if(['assigned','postponed'].includes(st))main.push(btn('d-start','Démarrer','arrow','primary'));
  if(!o.parcel&&['assigned','in_progress','postponed'].includes(st))main.push(btn('d-deliver','Livrée','check',st==='in_progress'?'primary':''));
  if(o.parcel&&st!=='shipped')main.push(btn('d-ship','Remis au transporteur','truck',st==='in_progress'?'primary':''));
  if(st!=='shipped')more.push(btn('d-postpone','Reporter','calendar'),btn('d-fail','Annuler la livraison','close','danger'));
 }
 if(!forCourier)more.push(btn('invoice','Facture A5','print'));
 more.push(btn('d-slip','Bon de livraison','orders'));
 if(o.parcel)more.push(btn('d-label','Étiquette colis','tag'));
 more.push(btn('d-copy','Copier le résumé','pencil'));
 if(!forCourier&&admin()&&o.fulfillment!=='cancelled')more.push(btn('cancel-order',o.fulfillment==='delivered'?'Annuler / rembourser':'Annuler la commande','close','danger'));
 const label=DSTATUS[st]?.[0]||st||'—',late=o.parcel&&st==='shipped'&&o.eta_at&&new Date(o.eta_at)<new Date();
 const items=o.items||[],count=items.reduce((s,i)=>s+Number(i.qty||0),0);
 const log=(o.delivery_log||[]).slice(-4).reverse();
 const parcelText=st==='shipped'?`Expédié${o.transporter?` via ${esc(o.transporter)}`:''}${o.tracking?` · réf. ${esc(o.tracking)}`:''}<br>Arrivée estimée <strong>${esc(mgDate(o.eta_at))}</strong>${late?' <em class="d-late">en retard</em>':''}`:o.ack_at?`Accusé validé par ${esc(o.ack_name)}<br>${esc(mgDate(o.ack_at))}${o.ack_note?` · ${esc(o.ack_note)}`:''}`:`${esc(o.region)}${r?` · ${esc(r.hub)}<br>Arrivée ${etaRange(r)} après expédition`:''}`;
 return `<article class="d-card" data-status="${esc(st)}">
 <header class="d-card-top"><span class="d-avatar" aria-hidden="true">${esc(initials(o.client))}</span><div class="d-who"><strong>${esc(o.client)}</strong><small>${esc(no(o))} · ${o.channel==='online'?'Commande en ligne':'Vente en caisse'}</small></div><span class="d-status ${D_TONE[st]||'neutral'}"><i></i>${esc(label)}</span></header>
 <div class="d-money"><div><span>Montant</span><strong>${money(o.total)}</strong></div><div class="${!cancelled&&due>0?'due':'paid'}"><span>${cancelled?'Statut':due>0?'À encaisser':'Paiement'}</span><strong>${cancelled?'Vente annulée':due>0?money(due):`${ic('check')}Payée`}</strong></div></div>
 ${dSteps(o)}
 <dl class="d-facts">
  <div class="wide">${ic('pin')}<dt>${o.parcel?'Adresse de réception':'Adresse'}</dt><dd><a href="${map}" target="_blank" rel="noopener noreferrer">${esc(o.address||'Non renseignée')}</a></dd></div>
  <div>${ic('phone')}<dt>Téléphone</dt><dd>${tel}</dd></div>
  <div>${ic('clock')}<dt>Créneau</dt><dd>${o.scheduled_at?esc(mgDate(o.scheduled_at)):'Horaire libre'}</dd></div>
  ${forCourier?'':`<div>${ic('users')}<dt>Livreur</dt><dd>${o.courier_name?esc(o.courier_name):'<span class="muted">Non assigné</span>'}</dd></div>`}
  ${o.parcel?`<div class="${forCourier?'':'wide-sm'}">${ic('truck')}<dt>Colis · ${esc(o.region||'')}</dt><dd>${parcelText}</dd></div>`:''}
 </dl>
 ${o.status_reason&&['failed','postponed'].includes(st)?`<p class="d-callout ${st==='failed'?'bad':'warn'}">${ic(st==='failed'?'alert':'calendar')}<span><b>${st==='failed'?'Motif d’annulation':'Motif du report'}</b>${esc(o.status_reason)}</span></p>`:''}
 ${o.note?`<p class="d-callout">${ic('info')}<span><b>Note</b>${esc(o.note)}</span></p>`:''}
 ${items.length?`<details class="d-items" data-keep="i-${esc(o.id)}" ${forCourier?'open':''}><summary>${ic('box')}<span>${count} article${count>1?'s':''}</span>${ic('chevron','d-chev')}</summary><ul>${items.map(i=>`<li><span>${esc(i.name)}</span><b>×${i.qty}</b></li>`).join('')}</ul></details>`:''}
 ${log.length&&!forCourier?`<details class="d-items d-log" data-keep="l-${esc(o.id)}"><summary>${ic('history')}<span>Historique</span>${ic('chevron','d-chev')}</summary><ol>${log.map(l=>`<li><span>${esc(DSTATUS[l.status]?.[0]||l.status||'')}${l.note?' — '+esc(l.note):''}</span><small>${esc(mgDate(l.at))}${l.by?' · '+esc(l.by):''}</small></li>`).join('')}</ol></details>`:''}
 ${main.length||more.length?`<footer class="d-actions">${main.join('')}${more.length?`<details class="d-menu"><summary class="btn" aria-label="Autres actions">${ic('more')}<span>Plus</span></summary><div class="d-menu-list">${more.join('')}</div></details>`:''}</footer>`:''}</article>`;
}
function cashPanel(){
 if(!board)return '';
 const rows=board.couriers||[];
 if(!rows.length)return `<section class="d-panel">${empty('Aucun livreur. Créez un compte « Livreur » dans Paramètres › Équipe.','users')}</section>`;
 return `<section class="d-panel"><header class="d-panel-head"><div><h2>Livreurs & encaissements</h2><p>Espèces encaissées à la livraison et remises à la boutique</p></div></header><div class="d-cash-list">${rows.map(c=>{const cash=c.cash||{};const due=Number(cash.due||0);return `<article class="d-cash-row"><div class="d-cash-who"><span class="d-avatar">${esc(initials(c.name))}</span><div><strong>${esc(c.name)}</strong><small>${c.open} livraison${c.open>1?'s':''} en cours${c.active?'':' · compte désactivé'}</small></div></div>${admin()?`<dl class="d-cash-figures"><div><dt>Encaissé</dt><dd>${money(cash.collected||0)}</dd></div><div><dt>Remis</dt><dd>${money(cash.remitted||0)}</dd></div><div class="${due>0?'due':''}"><dt>À récupérer</dt><dd>${money(due)}</dd></div></dl><div class="d-cash-act">${due>0?action('d-remit','Enregistrer une remise','wallet',`data-courier="${esc(c.id)}"`,'primary'):`<span class="d-status ok"><i></i>À jour</span>`}</div>`:''}${admin()&&cash.open_items?.length?`<details class="d-items d-cash-items" data-keep="c-${esc(c.id)}"><summary>${ic('cash')}<span>${cash.open_items.length} encaissement${cash.open_items.length>1?'s':''} non remis</span>${ic('chevron','d-chev')}</summary><ol>${cash.open_items.map(i=>`<li><span>F-${String(i.no).padStart(4,'0')} · ${esc(i.client)}</span><b>${money(i.amount)}</b><small>${esc(mgDate(i.at))}</small></li>`).join('')}</ol></details>`:''}</article>`;}).join('')}</div></section>${admin()&&board.remittances?.length?`<section class="d-panel"><header class="d-panel-head"><div><h2>Dernières remises</h2><p>Les 15 plus récentes</p></div></header><div class="d-remit-list">${board.remittances.slice(0,15).map(m=>`<div class="d-remit"><span class="d-avatar sm">${esc(initials(m.courier_name))}</span><div><strong>${esc(m.courier_name)}</strong><small>${esc(mgDate(m.created_at))} · reçu par ${esc(m.actor_name)}${m.note?' · '+esc(m.note):''}</small></div><b>${money(m.amount)}</b></div>`).join('')}</div></section>`:''}`;
}
function deliveriesBoardView(){
 if(boardError&&!board)return `<div class="notice error" role="alert">${esc(boardError)} ${action('board-reload','Réessayer','refresh')}</div>`;
 if(!board){void loadBoard();return '<div class="empty" role="status">Chargement des livraisons…</div>';}
 const tabs=[...D_TABS,['cash','Livreurs & encaissements']];
 const q=deliverySearch.toLowerCase().trim();
 const cur=D_TABS.find(t=>t[0]===deliveryTab);
 const list=cur?board.orders.filter(cur[2]).filter(o=>!q||`${no(o)} ${o.client} ${o.phone} ${o.address} ${o.region} ${o.courier_name}`.toLowerCase().includes(q)):[];
 if(cur&&deliveryTab==='done')list.reverse();
 if(deliveryTab==='all')list.sort((a,b)=>Number(!openOrder(a))-Number(!openOrder(b)));
 const sum=f=>board.orders.filter(f),cashDue=(board.couriers||[]).reduce((t,c)=>t+Number(c.cash?.due||0),0);
 const kpi=(k,l,v,sub,icon)=>`<button type="button" class="d-kpi ${deliveryTab===k?'active':''}" data-action="delivery-tab" data-tab="${k}"><span class="d-kpi-icon">${ic(icon)}</span><span class="d-kpi-label">${l}</span><strong>${v}</strong><small>${sub}</small></button>`;
 const stats=`<section class="d-kpis">${kpi('to_assign','À assigner',sum(D_TABS[1][2]).length,'en attente d’un livreur','users')}${kpi('active','En cours',sum(D_TABS[2][2]).length,'assignées ou en route','truck')}${kpi('parcels','Colis en transit',sum(D_TABS[3][2]).length,'accusé de réception attendu','box')}${kpi('cash','À récupérer',money(cashDue),'espèces chez les livreurs','wallet')}</section>`;
 return `${stats}${remindersHtml()}<div class="toolbar d-toolbar">${action('nav','Commande en ligne','plus','data-page="online"','primary')}<div class="search">${ic('search')}<input id="delivery-search" type="search" value="${esc(deliverySearch)}" placeholder="Facture, client, téléphone, livreur…" aria-label="Rechercher une livraison"></div></div>
 <div class="d-tabs" role="tablist">${tabs.map(([k,l,f])=>{const count=f?board.orders.filter(f).length:0;return `<button type="button" role="tab" data-action="delivery-tab" data-tab="${k}" class="${deliveryTab===k?'active':''}" aria-selected="${deliveryTab===k}">${l}${f&&k!=='done'&&k!=='all'&&count?`<b>${count}</b>`:''}</button>`;}).join('')}</div>
 ${deliveryTab==='cash'?cashPanel():`<div class="sales-list d-list">${list.map(o=>deliveryCard(o)).join('')||empty(deliveryTab==='all'?'Aucune livraison pour le moment.':deliveryTab==='to_assign'?'Aucune livraison en attente d’assignation.':'Aucune livraison dans cette liste.','orders')}</div>`}`;
}
/* ----- Driver interface ----- */
function courierView(){
 if(boardError&&!board)return `<div class="notice error" role="alert">${esc(boardError)} ${action('board-reload','Réessayer','refresh')}</div>`;
 if(!board){void loadBoard();return '<div class="empty" role="status">Chargement de vos livraisons…</div>';}
 const cash=board.my_cash||{},open=board.orders.filter(openOrder),done=board.orders.filter(o=>!openOrder(o)).reverse();
 const list=courierTab==='done'?done:open;
 const toCollect=open.filter(o=>!o.parcel).reduce((s,o)=>s+dueOf(o),0);
 return `<section class="d-kpis d-kpis-3"><div class="d-kpi"><span class="d-kpi-icon">${ic('truck')}</span><span class="d-kpi-label">Livraisons à faire</span><strong>${open.length}</strong><small>assignées à vous</small></div><div class="d-kpi"><span class="d-kpi-icon">${ic('cash')}</span><span class="d-kpi-label">À encaisser</span><strong>${money(toCollect)}</strong><small>sur ces livraisons</small></div><div class="d-kpi ${Number(cash.due)>0?'attn':''}"><span class="d-kpi-icon">${ic('wallet')}</span><span class="d-kpi-label">À remettre</span><strong>${money(cash.due||0)}</strong><small>espèces dues à la boutique</small></div></section>${remindersHtml()}
 <div class="d-toolbar"><div class="d-tabs" role="tablist">${[['todo','À faire',open.length],['done','Terminées',0]].map(([k,l,c])=>`<button type="button" role="tab" data-action="courier-tab" data-tab="${k}" class="${courierTab===k||(k==='todo'&&courierTab==='cash')?'active':''}" aria-selected="${courierTab===k}">${l}${c?`<b>${c}</b>`:''}</button>`).join('')}</div></div>
 <div class="sales-list d-list d-list-courier">${list.map(o=>deliveryCard(o,true)).join('')||empty(courierTab==='done'?'Aucune livraison terminée ces 30 derniers jours.':'Aucune livraison assignée pour le moment.','orders')}</div>`;
}
/* ----- Modals ----- */
const dOrder=id=>board?.orders.find(o=>o.id===id)||getO(id);
const dHead=o=>`<input type="hidden" name="id" value="${esc(o.id)}"><p class="record-meta">${esc(no(o))} · ${esc(o.client)} · ${money(o.total)}</p>`;
const deliveryClicks={
 'delivery-tab'(b){deliveryTab=b.dataset.tab;$('#view').innerHTML=views.deliveries();},
 'courier-tab'(b){courierTab=b.dataset.tab==='done'?'done':'todo';$('#view').innerHTML=views.courier();},
 'board-reload':async()=>{await loadBoard();},
 async 'd-slip'(b){const o=dOrder(b.dataset.id);await resolveCompanyLogo(o.company||db.settings);await printDoc(deliverySlipHtml(o),'A5 portrait');},
 async 'd-label'(b){const o=dOrder(b.dataset.id);await printDoc(parcelLabelHtml(o),'A6 portrait');},
 async 'd-copy'(b){const o=dOrder(b.dataset.id),t=deliverySummaryText(o);try{await navigator.clipboard.writeText(t);notify('Résumé de la livraison copié : collez-le dans WhatsApp ou un SMS.');}catch{openModal('Résumé de la livraison',`<textarea class="copy-box" rows="8" readonly>${esc(t)}</textarea>`);}},
 'audit-reload':async()=>{await loadAudit();},
 async 'audit-days'(b){auditDays=Number(b.dataset.days);audit=null;$('#view').innerHTML=views.cancelled();await loadAudit();},
 'audit-category'(b){auditCategory=b.dataset.category;$('#view').innerHTML=views.cancelled();},
 'd-assign'(b){const o=dOrder(b.dataset.id),cs=(board?.couriers||[]).filter(c=>c.active);if(!cs.length)throw new Error('Aucun livreur actif. Créez un compte « Livreur » dans Paramètres › Équipe.');openModal('Assigner un livreur',form('d-assign-form',`${dHead(o)}<label>Livreur<select name="courier_id" required>${cs.map(c=>`<option value="${esc(c.id)}" ${c.id===o.courier_id?'selected':''}>${esc(c.name)} · ${c.open} en cours</option>`).join('')}</select></label>`,'Assigner'));},
 async 'd-unassign'(b){const o=dOrder(b.dataset.id);if(!confirm(`Retirer ${o.courier_name} de la livraison ${no(o)} ?`))return;await save('delivery:unassign',{id:o.id});},
 async 'd-start'(b){await save('delivery:start',{id:b.dataset.id},()=>notify('Livraison en cours.'));},
 'd-deliver'(b){const o=dOrder(b.dataset.id),due=dueOf(o);openModal('Confirmer la livraison',form('d-deliver-form',`${dHead(o)}${due>0?`<div class="notice">Montant à encaisser auprès du client : <strong>${money(due)}</strong></div>${field('Montant encaissé (Ar)','amount',due,'number',`required min="${o.payment_timing==='on_delivery'?due:0}" max="${due}" step="0.01"`)}<label>Mode de paiement<select name="mode">${options(PAY,'Espèces')}</select></label>${field('Référence paiement (Mobile Money)','reference','','text','maxlength="120"')}`:'<div class="notice">Commande déjà payée : aucun encaissement.</div><input type="hidden" name="amount" value="0">'}<label class="check"><input type="checkbox" name="confirmed" required>Les produits ont été remis au client.</label>`,'Livrée'));},
 'd-ack'(b){const o=dOrder(b.dataset.id),due=dueOf(o);openModal('Accusé de réception du colis',form('d-ack-form',`${dHead(o)}<div class="notice">Confirmez que <strong>${esc(o.client)}</strong> a bien reçu son colis (${esc(o.region)}${o.transporter?' · '+esc(o.transporter):''}${o.tracking?' · réf. '+esc(o.tracking):''}).</div>${field('Comment la réception a été confirmée','note','','text','required minlength="3" maxlength="300" placeholder="Appel du client, photo, SMS, bon signé…"')}${due>0?`${field('Montant reçu (Ar)','amount',due,'number',`required min="${o.payment_timing==='on_delivery'?due:0}" max="${due}" step="0.01"`)}<label>Mode de paiement<select name="mode">${options(PAY,'MVola')}</select></label>${field('Référence paiement','reference','','text','maxlength="120"')}`:'<input type="hidden" name="amount" value="0">'}`,'Valider la réception'));},
 'd-ship'(b){const o=dOrder(b.dataset.id),r=regionOf(o.region);openModal('Colis expédié',form('d-ship-form',`${dHead(o)}<div class="notice">Destination : <strong>${esc(o.region)}</strong>${r?` (${esc(r.hub)}) · arrivée estimée ${etaRange(r)}`:''}.</div>${field('Transporteur','transporter',o.transporter||'','text','required minlength="2" maxlength="120" placeholder="Coopérative, agence…"')}${field('N° de suivi / bordereau (facultatif)','tracking',o.tracking||'','text','maxlength="120"')}`,'Confirmer l’expédition'));},
 'd-postpone'(b){const o=dOrder(b.dataset.id),next=new Date(Date.now()+864e5);openModal('Reporter la livraison',form('d-postpone-form',`${dHead(o)}${field('Nouvelle date et heure','scheduled_at',o.scheduled_at&&new Date(o.scheduled_at)>new Date()?nowMgOf(o.scheduled_at):nowMgOf(next),'datetime-local',`required min="${nowMg()}"`)}${field('Motif (facultatif)','reason','','text','maxlength="300" placeholder="Client absent, demande du client…"')}`,'Reporter'));},
 'd-fail'(b){const o=dOrder(b.dataset.id);openModal('Annuler la livraison',form('d-fail-form',`${dHead(o)}<div class="notice error">La boutique sera prévenue et décidera de réassigner ou d’annuler la vente. Rapportez les produits.</div>${field('Motif (obligatoire)','reason','','text','required minlength="3" maxlength="300" placeholder="Client injoignable, refus, adresse introuvable…"')}`,'Annuler la livraison'));},
 'd-remit'(b){const c=board.couriers.find(x=>x.id===b.dataset.courier),due=Number(c?.cash?.due||0);openModal('Remise d’espèces',form('d-remit-form',`<input type="hidden" name="courier_id" value="${esc(c.id)}"><p class="record-meta">${esc(c.name)} · à récupérer : ${money(due)}</p>${field('Montant reçu du livreur (Ar)','amount',due,'number',`required min="0.01" max="${due}" step="0.01"`)}${field('Note (facultatif)','note','','text','maxlength="300"')}`,'Enregistrer la remise'));},
 'online-add'(b){const p=getP(b.dataset.id),line=onlineCart.find(i=>i.id===p?.id);if(!p||!p.active||(line?.qty||0)+1>p.qty-p.reserved)throw new Error('Stock disponible insuffisant.');captureOnline();if(line)line.qty++;else{if(onlineCart.length>=100)throw new Error('100 références maximum.');onlineCart.push({id:p.id,qty:1,expected_price:p.sell});}updateOnline();},
 'online-remove'(b){captureOnline();onlineCart=onlineCart.filter(i=>i.id!==b.dataset.id);updateOnline();},
 'online-qty'(b){captureOnline();const i=onlineCart.find(x=>x.id===b.dataset.id),p=getP(b.dataset.id);if(!i||!p)return;const q=i.qty+Number(b.dataset.step);if(q<1){onlineCart=onlineCart.filter(x=>x!==i);}else if(q>p.qty-p.reserved)throw new Error('Stock disponible insuffisant.');else i.qty=q;updateOnline();},
 'online-clear'(){captureOnline();onlineCart=[];onlineFees=newOnlineFees();onlineDiscount={value:'',type:'amount'};updateOnline();},
 'online-fee-add'(){if(onlineFees.length>=10)return;onlineFees.push({label:'',amount:''});updateOnline(false);$(`[data-fee-label="${onlineFees.length-1}"]`)?.focus();},
 'online-fee-remove'(b){onlineFees.splice(Number(b.dataset.index),1);updateOnline(false);},
 'online-toggle'(){captureOnline();onlineCartOpen=!onlineCartOpen;$('.online-page')?.classList.toggle('pos-cart-open',onlineCartOpen);},
 'online-category'(b){captureOnline();onlineCategory=b.dataset.category;$('#view').innerHTML=views.online();},
 'online-more'(){captureOnline();onlineLimit+=48;updateOnline();},
 'online-submit'(){if(!onlineCart.length)throw new Error('Ajoutez au moins un produit au panier.');onlineCartOpen=false;$('.online-page')?.classList.remove('pos-cart-open');openOnlineModal();},
};
function nowMgOf(v){const p=new Intl.DateTimeFormat('sv-SE',{timeZone:'Indian/Antananarivo',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).format(new Date(v));return p.replace(' ','T');}
const deliveryForms={
 'd-assign-form':f=>save('delivery:assign',Object.fromEntries(new FormData(f)),()=>notify('Livreur assigné. La livraison apparaît dans son espace.')),
 'd-deliver-form'(f){const d=Object.fromEntries(new FormData(f));delete d.confirmed;return save('delivery:deliver',d,()=>notify('Livraison confirmée.'));},
 'd-ack-form':f=>save('delivery:acknowledge',Object.fromEntries(new FormData(f)),()=>notify('Accusé de réception validé : colis livré.')),
 'd-ship-form':f=>save('delivery:ship',Object.fromEntries(new FormData(f)),()=>notify('Colis expédié : rappel d’accusé de réception activé.')),
 'd-postpone-form'(f){const d=Object.fromEntries(new FormData(f));d.scheduled_at=mgInput(d.scheduled_at);return save('delivery:postpone',d,()=>notify('Livraison reportée.'));},
 'd-fail-form':f=>save('delivery:fail',Object.fromEntries(new FormData(f)),()=>notify('Livraison annulée. La boutique est prévenue.')),
 'd-remit-form':f=>save('delivery:remit',Object.fromEntries(new FormData(f)),()=>notify('Remise enregistrée.')),
 'online-order-form':()=>submitOnline(),
};

/* ---------- Delivery documents: delivery note and parcel label ---------- */
function docCompany(o){const c=o.company?.shop?o.company:db.settings,d=c.documents||{};return {name:d.company_name||c.shop,address:c.address||'',phone:c.phone||'',logo:companyLogo(c)};}
function deliverySlipHtml(o){
 const c=docCompany(o),due=o.fulfillment==='cancelled'?0:dueOf(o),r=o.parcel?regionOf(o.region):null;
 return `<article class="invoice a5-invoice dslip"><header class="invoice-head"><div class="invoice-brand">${c.logo?`<img class="invoice-logo" src="${c.logo}" alt="">`:''}<div><h2>${esc(c.name)}</h2>${c.address?`<p>${esc(c.address)}</p>`:''}${c.phone?`<p>Tél. ${esc(c.phone)}</p>`:''}</div></div><div class="invoice-reference"><span class="invoice-eyebrow">BON DE LIVRAISON</span><strong>${esc(no(o))}</strong><p>${date(o.created_at)}</p></div></header>
 <section class="invoice-client"><div><span class="invoice-eyebrow">DESTINATAIRE</span><strong>${esc(o.client)}</strong>${o.phone?`<p>Tél. ${esc(o.phone)}</p>`:''}<p>${esc(o.address||'')}</p>${o.parcel?`<p>Colis · ${esc(o.region)}${r?` (${esc(r.hub)})`:''}</p>`:''}</div><div class="invoice-delivery"><span class="invoice-eyebrow">LIVRAISON</span><strong>${o.scheduled_at?esc(mgDate(o.scheduled_at)):'Horaire libre'}</strong>${o.courier_name?`<p>Livreur : ${esc(o.courier_name)}</p>`:''}${o.transporter?`<p>Transporteur : ${esc(o.transporter)}${o.tracking?` · ${esc(o.tracking)}`:''}</p>`:''}</div></section>
 <table class="dslip-table"><thead><tr><th>Article</th><th class="right">Qté</th><th class="right">Vérifié</th></tr></thead><tbody>${(o.items||[]).map(i=>`<tr><td>${esc(i.name)}</td><td class="right">${i.qty}</td><td class="right">☐</td></tr>`).join('')}</tbody></table>
 <div class="dslip-due ${due>0?'':'paid'}"><span>${due>0?'Montant à encaisser à la livraison':'Commande réglée'}</span><strong>${due>0?money(due):'Rien à encaisser'}</strong></div>
 ${o.note?`<p class="invoice-note">${esc(o.note)}</p>`:''}
 <div class="dslip-sign"><div><span>Remis par (livreur)</span></div><div><span>Reçu en bon état par le client<br>Nom, date et signature</span></div></div></article>`;
}
function parcelLabelHtml(o){
 const c=docCompany(o),r=regionOf(o.region),due=dueOf(o);
 return `<article class="plabel"><div class="plabel-top"><span>COLIS</span><strong>${esc(no(o))}</strong></div><div class="plabel-to"><span>DESTINATAIRE</span><strong>${esc(o.client)}</strong><p class="plabel-phone">${esc(o.phone||'')}</p><p>${esc(o.address||'')}</p></div><div class="plabel-region"><strong>${esc((o.region||'').toUpperCase())}</strong>${r?`<span>${esc(r.hub)}</span>`:''}</div><div class="plabel-meta">${o.transporter?`<div><span>Transporteur</span><b>${esc(o.transporter)}</b></div>`:''}${o.tracking?`<div><span>Réf.</span><b>${esc(o.tracking)}</b></div>`:''}<div><span>Articles</span><b>${(o.items||[]).reduce((t,i)=>t+Number(i.qty),0)}</b></div><div><span>À encaisser</span><b>${due>0?money(due):'Payé'}</b></div></div><div class="plabel-from"><span>EXPÉDITEUR</span><strong>${esc(c.name)}</strong><p>${esc([c.address,c.phone].filter(Boolean).join(' · '))}</p></div></article>`;
}
async function printDoc(html,size){
 const root=$('#print-root');root.innerHTML=html;document.body.classList.remove('ticket');
 let style=$('#print-size');if(!style){style=document.createElement('style');style.id='print-size';document.head.append(style);}
 style.textContent=`@media print{@page{size:${size};margin:8mm}}`;
 await document.fonts.ready;await Promise.all([...root.querySelectorAll('img')].map(img=>img.decode().catch(()=>{})));window.print();
}
function deliverySummaryText(o){const due=dueOf(o);return [`${no(o)} · ${o.client}`,o.phone&&`Tél. ${o.phone}`,`Adresse : ${o.address||'—'}${o.parcel?` (colis ${o.region})`:''}`,o.scheduled_at&&`Créneau : ${mgDate(o.scheduled_at)}`,`Articles : ${(o.items||[]).map(i=>`${i.qty}× ${i.name}`).join(', ')}`,due>0?`À encaisser : ${money(due)}`:'Déjà payé',o.note&&`Note : ${o.note}`].filter(Boolean).join('\n');}

/* ---------- Cancellation and refund (administrator, mandatory reason) ---------- */
const CANCEL_CATEGORIES=['Client injoignable','Client a renoncé','Adresse introuvable','Retard de livraison','Produit défectueux','Produit non conforme','Erreur de commande','Rupture de stock','Prix contesté','Paiement non reçu','Doublon','Autre'];
function cancelRefundForm(id){
 const o=getO(id)||dOrder(id);if(!o)throw new Error('Vente introuvable.');
 const paid=Math.max(0,Number(o.paid||0)),delivered=o.fulfillment==='delivered';
 openModal(`Annuler ${no(o)} · ${o.client}`,form('cancel-form',`<input type="hidden" name="id" value="${esc(o.id)}">
 <div class="cr-facts"><div><span>Total</span><strong>${money(o.total)}</strong></div><div><span>Déjà encaissé</span><strong>${money(paid)}</strong></div><div><span>Stock</span><strong>${delivered?'Retour en stock':'Réservation libérée'}</strong></div></div>
 <label>Motif d’annulation<select name="category" required><option value="">Choisir le motif…</option>${CANCEL_CATEGORIES.map(c=>`<option>${esc(c)}</option>`).join('')}</select></label>
 <label>Détail du motif (obligatoire)<textarea name="reason" required minlength="3" maxlength="300" rows="3" placeholder="Que s’est-il passé ? Ce détail alimente l’analyse automatique."></textarea></label>
 ${paid>0?`<div class="form-row">${field('Montant remboursé (Ar)','refund',String(paid),'number',`required min="0" max="${paid}" step="0.01"`)}<label>Mode de remboursement<select name="mode">${options(PAY,'Espèces')}</select></label></div><p class="form-hint">Remboursement total par défaut. Diminuez le montant pour retenir des frais (transport, emballage…).</p>`:`<p class="form-hint">Aucun montant encaissé : aucun remboursement à effectuer.</p>`}
 <label class="check"><input name="confirmed" type="checkbox" required>${delivered?'Je confirme le retour physique des articles revendables':'Je confirme l’annulation'}${paid>0?' et le remboursement réel au client':''}.</label>`,'Confirmer l’annulation'));
}

/* ---------- Cancelled orders and automatic sales analysis ---------- */
let audit=null,auditError='',auditDays=90,auditCategory='',auditQuery='',auditRequest=0;
async function loadAudit(show=true){
 if(!session||!admin())return;
 const request=++auditRequest;auditError='';
 try{const {data,error}=await client.rpc('atom_sales_audit',{p_days:auditDays});if(error)throw error;if(request!==auditRequest)return;audit=data;}
 catch(e){if(request!==auditRequest)return;auditError=errorText(e);}
 if(show&&page==='cancelled'&&$('#view')&&!modal.open){const ui=keepUi();$('#view').innerHTML=views.cancelled();restoreUi(ui);}
}
const pct=(a,b)=>b?Math.round(a/b*1000)/10:0;
function auditPeriod(){
 const now=new Date(audit.now),start=new Date(now-auditDays*864e5),prevStart=new Date(now-2*auditDays*864e5);
 const all=audit.orders.map(o=>({...o,created:new Date(o.created_at)}));
 return {cur:all.filter(o=>o.created>=start),prev:all.filter(o=>o.created>=prevStart&&o.created<start),now};
}
// Rule-based analysis agent: scans the period for leaks, risks and improvement points.
function auditFindings(){
 const {cur,prev,now}=auditPeriod(),out=[];
 const add=(level,area,title,detail,advice)=>out.push({level,area,title,detail,advice});
 const cancelled=cur.filter(o=>o.fulfillment==='cancelled'),rate=pct(cancelled.length,cur.length);
 const prevRate=pct(prev.filter(o=>o.fulfillment==='cancelled').length,prev.length);
 const group=(list,key)=>{const m=new Map();for(const o of list){const k=key(o);if(!k)continue;m.set(k,[...(m.get(k)||[]),o]);}return [...m.entries()].sort((a,b)=>b[1].length-a[1].length);};
 if(cur.length>=5&&rate>=15)add('critical','Annulations',`Taux d’annulation élevé : ${rate} %`,`${cancelled.length} commande(s) annulée(s) sur ${cur.length} (période précédente : ${prevRate} %).`,'Confirmez chaque commande par téléphone avant de réserver le stock et demandez un acompte pour les commandes en ligne.');
 else if(cur.length>=5&&rate>=7)add('warning','Annulations',`Taux d’annulation à surveiller : ${rate} %`,`${cancelled.length} annulation(s) sur ${cur.length} commandes (période précédente : ${prevRate} %).`,'Analysez les motifs ci-dessous et traitez en priorité le plus fréquent.');
 if(prev.length>=5&&rate-prevRate>=5)add('warning','Annulations','Les annulations augmentent',`+${Math.round((rate-prevRate)*10)/10} points par rapport à la période précédente.`,'Vérifiez ce qui a changé : nouveaux produits, nouveau livreur, délais, prix.');
 const cats=group(cancelled,o=>o.cancel_category||(o.cancel_reason?'Autre':''));
 if(cats[0]&&cats[0][1].length>=2){const [c,l]=cats[0];const advice={'Client injoignable':'Appelez le client avant le départ du livreur et confirmez le créneau par SMS.','Client a renoncé':'Réduisez le délai entre commande et livraison ; un acompte limite les renoncements.','Adresse introuvable':'Demandez un repère précis ou une localisation partagée à la commande.','Retard de livraison':'Assignez plus tôt et répartissez mieux les tournées entre livreurs.','Produit défectueux':'Contrôlez les articles avant expédition et vérifiez le lot ou le fournisseur.','Produit non conforme':'Améliorez photos et descriptions ; confirmez modèle et couleur avec le client.','Erreur de commande':'Relisez le panier avec le client avant validation.','Rupture de stock':'Mettez à jour le stock et relevez les seuils minimum.','Prix contesté':'Affichez clairement prix et frais avant confirmation.','Paiement non reçu':'Exigez le paiement ou un acompte avant expédition.','Doublon':'Recherchez le client avant de créer une nouvelle commande.'}[c]||'Précisez les motifs « Autre » pour mieux cibler les actions.';add(l.length>=3?'critical':'warning','Motifs',`Motif principal : ${c}`,`${l.length} annulation(s) (${pct(l.length,cancelled.length)} % des annulations).`,advice);}
 const noReason=cancelled.filter(o=>!o.cancel_reason).length;if(noReason)add('info','Traçabilité',`${noReason} annulation(s) sans motif`,'Annulations importées ou antérieures au motif obligatoire.','Les nouvelles annulations exigent désormais un motif.');
 const deliv=cur.filter(o=>o.distribution==='delivery');
 for(const [name,list] of group(deliv,o=>o.courier_name)){const bad=list.filter(o=>o.fulfillment==='cancelled'||(o.delivery_log||[]).some(l=>l.status==='failed'));if(list.length>=4&&pct(bad.length,list.length)>=25)add('warning','Livreurs',`${name} : ${pct(bad.length,list.length)} % d’échecs`,`${bad.length} livraison(s) échouée(s) ou annulée(s) sur ${list.length}.`,'Faites le point avec ce livreur : itinéraires, appels avant passage, horaires.');}
 const postponed=deliv.filter(o=>(o.delivery_log||[]).filter(l=>l.status==='postponed').length>=2);if(postponed.length)add('warning','Livraisons',`${postponed.length} livraison(s) reportée(s) plusieurs fois`,postponed.slice(0,4).map(o=>no(o)).join(', '),'Fixez un créneau ferme avec le client ou annulez avec motif pour libérer le stock.');
 const late=deliv.filter(o=>o.scheduled_at&&o.delivered_at&&new Date(o.delivered_at)-new Date(o.scheduled_at)>2*36e5);if(deliv.length>=4&&late.length)add(pct(late.length,deliv.length)>=20?'warning':'info','Délais',`${late.length} livraison(s) en retard de plus de 2 h`,`${pct(late.length,deliv.length)} % des livraisons planifiées.`,'Assignez les livraisons dès leur création et évitez de surcharger un livreur.');
 const slowAssign=deliv.filter(o=>o.assigned_at&&new Date(o.assigned_at)-new Date(o.created_at)>6*36e5);if(slowAssign.length>=2)add('info','Délais',`${slowAssign.length} livraison(s) assignée(s) après plus de 6 h`,'Le temps d’attente avant assignation retarde le client.','Surveillez l’onglet « À assigner » : il est mis à jour en direct.');
 const waiting=deliv.filter(o=>o.fulfillment==='reserved'&&o.delivery_status==='to_assign'&&now-new Date(o.created_at)>24*36e5);if(waiting.length)add('critical','Livraisons',`${waiting.length} commande(s) non assignée(s) depuis plus de 24 h`,waiting.slice(0,5).map(o=>`${no(o)} · ${o.client}`).join(', '),'Assignez-les maintenant ou annulez-les avec motif pour libérer le stock réservé.');
 const parcels=cur.filter(o=>o.parcel&&o.fulfillment==='reserved'&&o.eta_at&&new Date(o.eta_at)<now);if(parcels.length)add('warning','Colis',`${parcels.length} colis sans accusé après la date estimée`,parcels.slice(0,5).map(o=>`${no(o)} → ${o.region}`).join(', '),'Appelez les destinataires et le transporteur, puis validez l’accusé de réception.');
 for(const [region,list] of group(cur.filter(o=>o.parcel),o=>o.region)){const bad=list.filter(o=>o.fulfillment==='cancelled');if(list.length>=3&&pct(bad.length,list.length)>=30)add('warning','Régions',`Colis vers ${region} : ${pct(bad.length,list.length)} % d’annulations`,`${bad.length} sur ${list.length}.`,'Exigez le paiement avant expédition vers cette région ou changez de transporteur.');}
 const od=cur.filter(o=>o.payment_timing==='on_delivery'),pd=cur.filter(o=>o.payment_timing!=='on_delivery'&&o.distribution==='delivery');
 const odRate=pct(od.filter(o=>o.fulfillment==='cancelled').length,od.length),pdRate=pct(pd.filter(o=>o.fulfillment==='cancelled').length,pd.length);
 if(od.length>=4&&odRate>=10&&odRate>pdRate+5)add('warning','Paiement',`Paiement à la livraison : ${odRate} % d’annulations`,`Contre ${pdRate} % pour les commandes payées à l’avance.`,'Proposez un acompte (MVola, Orange Money, Airtel Money) pour confirmer les commandes.');
 for(const c of audit.couriers||[]){const due=Number(c.cash?.due||0),age=c.cash?.oldest_due?(now-new Date(c.cash.oldest_due))/864e5:0;if(due>0&&age>=2)add('critical','Caisse',`${c.name} détient ${money(due)} depuis ${Math.floor(age)} jour(s)`,'Espèces encaissées à la livraison non remises à la boutique.','Récupérez l’argent et enregistrez la remise dans Livraisons › Livreurs & encaissements.');}
 const refunded=cancelled.reduce((t,o)=>t+Number(o.refunded||0),0);if(refunded>0)add('info','Remboursements',`${money(refunded)} remboursés sur la période`,`${cancelled.filter(o=>Number(o.refunded)>0).length} remboursement(s).`,'Retenez les frais engagés (transport, emballage) quand la politique de retour le permet.');
 const delivered=cur.filter(o=>o.fulfillment==='delivered');
 const discount=delivered.reduce((t,o)=>t+Number(o.discount||0),0),gross=delivered.reduce((t,o)=>t+Number(o.subtotal||0),0);
 if(gross>0&&pct(discount,gross)>=8)add('warning','Remises',`Remises élevées : ${pct(discount,gross)} % du chiffre d’affaires`,`${money(discount)} accordés sur ${money(gross)} de ventes.`,'Fixez une remise maximale et réservez-la aux clients fidèles ou aux gros paniers.');
 const below=[];for(const o of delivered)for(const i of o.items||[]){const unit=Number(i.price??i.expected_price??0),buy=Number(i.buy||0);if(buy>0&&unit>0&&unit<buy)below.push(`${i.name} (${no(o)})`);}
 if(below.length)add('critical','Marges',`${below.length} article(s) vendu(s) sous le prix d’achat`,below.slice(0,5).join(', '),'Vérifiez les prix de vente et les remises accordées sur ces produits.');
 const feeOrders=deliv.filter(o=>o.fulfillment!=='cancelled'&&Number(o.delivery||0)===0&&!o.parcel);if(deliv.length>=5&&pct(feeOrders.length,deliv.length)>=50)add('info','Frais',`${pct(feeOrders.length,deliv.length)} % des livraisons sans frais facturés`,`${feeOrders.length} livraison(s) à domicile sans frais.`,'Ajoutez les frais de transport ou d’emballage dans le panier de la commande en ligne.');
 const unpaid=cur.filter(o=>o.fulfillment==='delivered'&&Number(o.paid)<Number(o.total));if(unpaid.length)add('warning','Encaissement',`${unpaid.length} vente(s) livrée(s) non soldée(s)`,`Reste dû : ${money(unpaid.reduce((t,o)=>t+Number(o.total)-Number(o.paid),0))}.`,'Relancez ces clients depuis l’historique des ventes.');
 const prodCancel=new Map();for(const o of cancelled)for(const i of o.items||[])prodCancel.set(i.name,(prodCancel.get(i.name)||0)+Number(i.qty));
 const topProd=[...prodCancel].sort((a,b)=>b[1]-a[1])[0];if(topProd&&topProd[1]>=2)add('warning','Produits',`Produit le plus annulé : ${topProd[0]}`,`${topProd[1]} unité(s) annulée(s).`,'Vérifiez la qualité, la description, la photo et le prix de ce produit.');
 const repeat=group(cancelled,o=>(o.phone||'').replace(/\D/g,'')).filter(([k,l])=>k&&l.length>=2);if(repeat.length)add('warning','Clients',`${repeat.length} client(s) avec plusieurs annulations`,repeat.slice(0,4).map(([,l])=>`${l[0].client} (${l.length})`).join(', '),'Demandez un paiement à l’avance à ces clients.');
 for(const [seller,list] of group(cur,o=>o.actor_name)){const bad=list.filter(o=>o.fulfillment==='cancelled');if(list.length>=6&&pct(bad.length,list.length)>=20)add('info','Équipe',`Ventes de ${seller} : ${pct(bad.length,list.length)} % d’annulations`,`${bad.length} sur ${list.length}.`,'Accompagnez ce vendeur sur la confirmation des commandes.');}
 const low=(audit.stock||[]).filter(p=>p.qty-p.reserved<=p.minimum);if(low.length)add(low.some(p=>p.qty-p.reserved<=0)?'warning':'info','Stock',`${low.length} produit(s) au seuil minimum`,low.slice(0,5).map(p=>p.name).join(', '),'Réapprovisionnez avant d’accepter de nouvelles commandes en ligne.');
 const order={critical:0,warning:1,info:2};out.sort((a,b)=>order[a.level]-order[b.level]);
 const score=Math.max(0,100-out.reduce((t,f)=>t+(f.level==='critical'?18:f.level==='warning'?8:2),0));
 return {findings:out,score,cur,cancelled,rate,prevRate,refunded};
}
function cancelledView(){
 if(auditError&&!audit)return `<div class="notice error" role="alert">${esc(auditError)} ${action('audit-reload','Réessayer','refresh')}</div>`;
 if(!audit){void loadAudit();return '<div class="empty" role="status">Analyse des ventes en cours…</div>';}
 const a=auditFindings(),lost=a.cancelled.reduce((t,o)=>t+Number(o.total),0);
 const q=auditQuery.toLowerCase().trim();
 const list=a.cancelled.filter(o=>(!auditCategory||(o.cancel_category||'Non renseigné')===auditCategory)&&(!q||`${no(o)} ${o.client} ${o.phone} ${o.cancel_reason} ${o.cancelled_by} ${o.courier_name}`.toLowerCase().includes(q)));
 const cats=[...new Set(a.cancelled.map(o=>o.cancel_category||'Non renseigné'))];
 const tone=a.score>=80?'ok':a.score>=55?'warn':'bad',lv={critical:['Critique','bad','alert'],warning:['À corriger','warn','alert'],info:['Conseil','info','info']};
 return `<section class="d-kpis"><div class="d-kpi"><span class="d-kpi-icon">${ic('close')}</span><span class="d-kpi-label">Annulations</span><strong>${a.cancelled.length}</strong><small>sur ${a.cur.length} commandes · ${auditDays} jours</small></div><div class="d-kpi ${a.rate>=10?'attn':''}"><span class="d-kpi-icon">${ic('trend')}</span><span class="d-kpi-label">Taux d’annulation</span><strong>${a.rate} %</strong><small>période précédente : ${a.prevRate} %</small></div><div class="d-kpi"><span class="d-kpi-icon">${ic('orders')}</span><span class="d-kpi-label">Montant annulé</span><strong>${money(lost)}</strong><small>ventes perdues</small></div><div class="d-kpi"><span class="d-kpi-icon">${ic('wallet')}</span><span class="d-kpi-label">Remboursé</span><strong>${money(a.refunded)}</strong><small>aux clients</small></div></section>
 <section class="d-panel agent"><header class="d-panel-head"><div class="agent-title"><span class="agent-icon">${ic('bolt')}</span><div><h2>Agent d’analyse des ventes</h2><p>Analyse automatique des ${auditDays} derniers jours · mise à jour en direct</p></div></div><div class="agent-score ${tone}"><strong>${a.score}</strong><span>/100<br>santé des ventes</span></div></header>
 ${a.findings.length?`<div class="agent-list">${a.findings.map(f=>`<article class="agent-item ${lv[f.level][1]}"><span class="agent-dot">${ic(lv[f.level][2])}</span><div><div class="agent-meta"><span class="d-status ${lv[f.level][1]}"><i></i>${lv[f.level][0]}</span><small>${esc(f.area)}</small></div><strong>${esc(f.title)}</strong><p>${esc(f.detail)}</p><p class="agent-advice">${ic('arrow')}<span>${esc(f.advice)}</span></p></div></article>`).join('')}</div>`:`<div class="agent-ok">${ic('check')}<span>Aucune faille détectée sur la période. Continuez ainsi !</span></div>`}</section>
 <div class="d-toolbar"><div class="d-tabs" role="tablist">${[[30,'30 j'],[90,'90 j'],[180,'6 mois'],[365,'12 mois']].map(([d,l])=>`<button type="button" role="tab" data-action="audit-days" data-days="${d}" class="${auditDays===d?'active':''}" aria-selected="${auditDays===d}">${l}</button>`).join('')}</div><div class="search">${ic('search')}<input id="audit-search" type="search" value="${esc(auditQuery)}" placeholder="Facture, client, motif, livreur…" aria-label="Rechercher une annulation"></div></div>
 ${cats.length>1?`<div class="d-tabs cat-tabs">${['',...cats].map(c=>`<button type="button" data-action="audit-category" data-category="${esc(c)}" class="${auditCategory===c?'active':''}">${esc(c||'Tous les motifs')}${c?`<b>${a.cancelled.filter(o=>(o.cancel_category||'Non renseigné')===c).length}</b>`:''}</button>`).join('')}</div>`:''}
 <section class="d-panel"><header class="d-panel-head"><div><h2>Commandes annulées</h2><p>${list.length} commande(s) · motif, remboursement et responsable</p></div></header>${list.length?`<div class="cx-list">${list.map(o=>`<article class="cx-row"><span class="d-avatar">${esc(initials(o.client))}</span><div class="cx-main"><div class="cx-head"><strong>${esc(o.client)}</strong><small>${esc(no(o))} · ${o.channel==='online'?'En ligne':'Caisse'}${o.courier_name?` · ${esc(o.courier_name)}`:''}${o.region?` · ${esc(o.region)}`:''}</small></div><div class="cx-reason"><span class="d-status bad"><i></i>${esc(o.cancel_category||'Non renseigné')}</span><span>${esc(o.cancel_reason||'Motif non renseigné (annulation importée)')}</span></div><small class="cx-by">Annulée ${o.cancelled_at?esc(mgDate(o.cancelled_at)):''}${o.cancelled_by?` par ${esc(o.cancelled_by)}`:''} · commande du ${esc(mgDate(o.created_at))}</small></div><dl class="cx-figures"><div><dt>Montant</dt><dd>${money(o.total)}</dd></div><div><dt>Remboursé</dt><dd>${Number(o.refunded)>0?`${money(o.refunded)}<small>${esc(o.refund_mode)}</small>`:'—'}</dd></div></dl>${action('invoice','','print',`data-id="${esc(o.id)}" aria-label="Facture ${esc(no(o))}" title="Facture"`,'icon')}</article>`).join('')}</div>`:empty('Aucune commande annulée pour ce filtre.','check')}</section>`;
}

const views = {
  pos: () => posView(),
  deliveries: () => deliveriesBoardView(),
  online: () => onlineView(),
  cancelled: () => cancelledView(),
  courier: () => courierView(),
  dashboard() {
    return studioDashboard() + dashboardProfit();
  },
  products() {
    return `<div class="toolbar"><div class="search">${ic("search")}<input id="search-products" type="search" value="${esc(query)}" placeholder="Nom, référence, série…" aria-label="Rechercher un produit"></div><select id="stock-filter" aria-label="Filtrer le stock"><option value="all" ${filter === "all" ? "selected" : ""}>Tous les produits</option><option value="low" ${filter === "low" ? "selected" : ""}>Stock faible</option><option value="out" ${filter === "out" ? "selected" : ""}>Rupture</option><option value="archived" ${filter === "archived" ? "selected" : ""}>Archivés</option></select>${admin() ? action("new-product", "Produit", "plus", "", "primary") : ""}${admin()?action("fill-product-photos","Compléter les photos manquantes","refresh"):""}${action("photo-credits","Crédits photos")}${action("export-products", "CSV", "down")}</div><div id="image-progress">${imageProgress()}</div><div id="products-results">${productResults()}</div>`;
  },
  orders() {
    return `<div class="toolbar sales-toolbar">${action('new-sale','Nouvelle vente','plus','','primary')}${action('export-sales','Exporter CSV','down')}</div><form id="sales-filter" class="sales-filters panel"><label class="sales-search">Rechercher<input id="search-orders" type="search" name="q" value="${esc(query)}" placeholder="Facture, client, téléphone ou vendeur…" maxlength="200"></label><label>Du<input id="sales-from" type="date" name="from" value="${salesFrom}"></label><label>Au<input id="sales-to" type="date" name="to" value="${salesTo}"></label><button type="submit" class="btn">Appliquer</button>${action('reset-sales','Réinitialiser')}</form><div class="filter-chips" aria-label="Statut des ventes">${[['all','Toutes'],['reserved','À livrer'],['unpaid','À encaisser'],['delivered','Livrées'],['cancelled','Annulées']].map(([value,label])=>`<button type="button" data-action="order-filter" data-status="${value}" class="${orderStatus===value?'active':''}" aria-pressed="${orderStatus===value}">${label}</button>`).join('')}</div><div id="orders-results">${orderResults()}</div>`;
  },

  movements() {
    return `<div class="toolbar"><div class="search">${ic("search")}<input id="search-movements" type="search" value="${esc(query)}" placeholder="Produit, motif, référence…" aria-label="Rechercher les mouvements de cette page"></div>${action("stock-start", "Entrée", "down", 'data-kind="receipt"', "primary")}${action("stock-start", "Sortie", "up", 'data-kind="out"')}${action("stock-start", "Inventaire", "count", 'data-kind="inventory"')}</div><div id="movements-results">${movementResults()}</div>`;
  },
  contacts() {
    const list = db.contacts.filter((c) =>
      `${c.name} ${c.phone}`.toLowerCase().includes(query.toLowerCase()),
    );
    return `<div class="toolbar"><div class="search">${ic("search")}<input id="search-contacts" type="search" value="${esc(query)}" placeholder="Nom ou téléphone…" aria-label="Rechercher un contact"></div>${action("new-contact", "Ajouter", "plus", "", "primary")}</div><div id="contacts-results">${contactResults(list)}</div>`;
  },
  finance() {
    return `${cashSummary()}<section class="cash-entry panel"><div class="cash-entry-copy"><span class="eyebrow">DÉPENSES & SORTIES DE CAISSE</span><h2>Dépenses</h2></div><div class="cash-entry-actions">${action("expense-purchase", "Achat de marchandises", "box", "", "primary")}${action("expense", "Autre dépense", "plus", "", "soft")}</div></section><div class="toolbar finance-toolbar">${action("export-finance", "Exporter CSV", "down")}</div><div class="panel" style="margin-bottom:18px"><div class="panel-body report-filters"><label>Du<input type="date" id="report-from" value="${reportFrom}"></label><label>Au<input type="date" id="report-to" value="${reportTo}"></label>${action("report-load", "Appliquer", "check")}</div></div><div id="finance-results">${
      reportData
        ? financeResults()
        : expenseHistory(
            db.expenses.filter(
              (e) =>
                dayOf(e.created_at) >= reportFrom &&
                dayOf(e.created_at) <= reportTo,
            ),
            "Dépenses de la période",
          )
    }</div>`;
  },
  settings() {
    const d = db.settings.documents || {};
    const area = (label,name,max=1500) => `<label>${esc(label)}<textarea name="${name}" rows="3" maxlength="${max}">${esc(d[name] || '')}</textarea></label>`;
    return `<div class="settings-sections"><section class="panel settings-company"><h2>Entreprise & facturation</h2><div class="panel-body"><form id="settings-form" class="form"><fieldset><legend>Identité de l’entreprise</legend>${field("Nom de l’application (login & navigation)", "app_name", d.app_name || db.settings.shop, "text", 'required maxlength="100"')}${field("Nom de la boutique", "shop", db.settings.shop, "text", 'required maxlength="200"')}${field("Nom de l’entreprise sur les factures", "company_name", d.company_name || '', "text", 'maxlength="200"')}${field("Téléphone", "phone", db.settings.phone, "tel", 'maxlength="100"')}${field("Adresse", "address", db.settings.address, "text", 'maxlength="500"')}${field("E-mail", "email", d.email || '', "email", 'maxlength="200"')}${field("Site web", "website", d.website || '', "url", 'maxlength="300"')}${field("Référence de l’entreprise", "registration", d.registration || '', "text", 'maxlength="300"')}<label>Logo principal<input name="logo_file" type="file" accept="image/png,image/jpeg,image/webp"></label><label>Logo pour le mode sombre (facultatif)<input name="logo_dark_file" type="file" accept="image/png,image/jpeg,image/webp"></label><label class="check"><input type="checkbox" name="remove_background" checked>Retirer automatiquement le fond uni du logo</label>${companyLogo(db.settings) ? `<img class="settings-logo" src="${companyLogo(db.settings)}" alt="Logo actuel de l’entreprise"><label class="check"><input name="remove_logo" type="checkbox">Retirer le logo</label>` : ''}</fieldset><fieldset><legend>Présentation des factures A5</legend>${area('En-tête complémentaire','header',600)}${area('Note par défaut','note')}${area('Pied de page','footer',600)}</fieldset><fieldset><legend>Conditions commerciales</legend>${area('Conditions de paiement','payment_terms')}${area('Coordonnées de paiement / Mobile Money','payment_details',1000)}${area('Conditions de livraison','delivery_terms')}${area('Garantie & retours','warranty_terms')}</fieldset><div class="modal-error" role="alert"></div><button class="btn primary" type="submit">Enregistrer les paramètres</button></form></div></section><section class="panel"><h2>Équipe & autorisations</h2><div class="panel-body">${db.profiles.map((u) => `<div class="user-row"><div><strong>${esc(u.name)}</strong><small>${esc(u.email || "")}</small><small>${esc(roles[u.role])} · ${u.active ? "Actif" : "Désactivé"}</small></div>${u.id !== db.me.id ? action("edit-profile", "Modifier", "", `data-id="${u.id}"`) : badge("Vous")}</div>`).join("")}<div style="margin-top:15px">${action("create-team-user", "Créer un compte", "plus", "", "primary")}${action("new-profile", "Compte existant", "users", "", "soft")}</div></div></section><section class="panel"><h2>Données & sauvegardes</h2><div class="panel-body form">${action("backup", "Exporter la sauvegarde", "down")}${action("import", "Importer l’ancienne sauvegarde", "up")}</div></section></div>`;
  },
  profits: () => profitsView(),
  account() {
    return `<section class="panel" style="max-width:540px"><div class="panel-body form"><h2>${esc(db.me.name)}</h2><p class="muted">${esc(session.user.email)} · ${esc(roles[db.me.role])}</p><form id="password-form" class="form">${field("Mot de passe actuel", "current", "", "password", 'required autocomplete="current-password"')}${field("Nouveau mot de passe", "password", "", "password", 'required minlength="10" autocomplete="new-password"')}${field("Confirmer le nouveau mot de passe", "confirm", "", "password", 'required minlength="10" autocomplete="new-password"')}<div class="modal-error" role="alert"></div><button class="btn primary" type="submit">Changer le mot de passe</button></form>${action("logout", "Se déconnecter", "logout", "", "danger")}</div></section>`;
  },
};
const photoVariants=new Map();
const photoLoading=new Set();
const imageJob={running:false,stop:false,total:0,done:0,success:0,failed:0,current:'',errors:[]};
function imageProgress() {
 if(!imageJob.total)return '';
 const percent=Math.round(100*imageJob.done/imageJob.total);
 return `<section class="panel image-progress"><div><strong>${imageJob.running?'Recherche des photos':imageJob.stop?'Recherche arrêtée':'Recherche terminée'}</strong><span>${percent} % · ${imageJob.done}/${imageJob.total}</span></div><div class="image-progress-track" role="progressbar" aria-label="Recherche des photos produits" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}"><span style="width:${percent}%"></span></div><p role="status">${imageJob.success} ajoutée(s) · ${imageJob.failed} sans résultat exploitable${imageJob.running?' · '+esc(imageJob.current):''}</p>${imageJob.running?action('stop-product-photos','Arrêter','','','soft'):imageJob.errors.length?`<details><summary>Voir les produits non complétés</summary><ul>${imageJob.errors.map(e=>`<li>${esc(e)}</li>`).join('')}</ul></details>`:''}</section>`;
}
function updateImageProgress(){const el=$('#image-progress');if(el)el.innerHTML=imageProgress();}
async function imageApi(body) {
 const {data,error}=await client.functions.invoke('product-image',{body});
 if(error){let message='Recherche de photo indisponible.';try{message=(await error.context.json()).error||message;}catch{}throw new Error(message);}
 if(data?.error)throw new Error(data.error);return data;
}
function photoHistoryKey(product) { return 'atom-photo-history-'+session.user.id+'-'+(product.id||[product.name,product.category,product.sku].join('|'))+(product.color?'|'+String(product.color).toLowerCase():''); }
function readPhotoHistory(product) {try{return JSON.parse(sessionStorage.getItem(photoHistoryKey(product))||'{"next":0,"seen":[]}');}catch{return {next:0,seen:[]};}}
async function findProductPhoto(product, requireExact = false) {
 if(!admin())throw new Error('Administrateur requis.');
 const history=readPhotoHistory(product),start=Math.max(Number(history.next)||0,product._variant||0);
 const {candidates,message,models}=await imageApi({name:product.name,category:product.category,sku:product.sku,color:product.color||'',variant:start});
 if(!candidates?.length)throw new Error(message||'Aucune autre photo disponible.');
 if(requireExact&&!candidates.some(c=>c.exact))throw new Error(`Aucune photo correspondant exactement au modèle${models?.length?' ('+models.join(', ')+')':''}. Précisez la marque et le modèle dans le nom.`);
 const {whiteProductPhoto,productPhotoSignature,sameProductPhoto}=await import('./product-images.js');
 const previous=[...(history.seen||[])];
 if(product.photo){
  let source=product.photo_url||product.photo;
  if(product.photo.startsWith('products/')){const {data,error}=await client.storage.from('product-photos').createSignedUrl(product.photo,3600);if(error)throw error;source=data.signedUrl;}
  previous.push(await productPhotoSignature(source));
 }
 const failures=[];let duplicates=0,fallback=null;
 const credit=c=>({source:c.source,author:c.author,license:c.license,license_url:c.license_url,title:c.title,query:c.query});
 const remember=(c,signature)=>{try{sessionStorage.setItem(photoHistoryKey(product),JSON.stringify({next:(c.variant??start)+1,seen:[...previous,signature].slice(-40)}));}catch{}};
 for(const candidate of candidates){
  if(requireExact&&!candidate.exact)continue;
  let stage='Téléchargement';
  try{
   let image;
   try{image=await imageApi({action:'download',url:candidate.url});}
   catch(e){if(!candidate.alt)throw e;image=await imageApi({action:'download',url:candidate.alt});}
   stage='Traitement de la photo';
   // The top result is kept as found, whatever its background: rejecting photos that are not on a
   // white background used to discard the right product in favour of a lower, often wrong, result.
   const dataUri=await whiteProductPhoto(image.data_uri,false);
   const signature=await productPhotoSignature(dataUri);
   if(previous.some(p=>sameProductPhoto(p,signature))){duplicates++;continue;}
   remember(candidate,signature);
   return {dataUri,exact:!!candidate.exact,credit:credit(candidate)};
  }catch(e){failures.push(stage+' : '+errorText(e));}
 }
 if(fallback){remember(fallback.candidate,fallback.signature);return {dataUri:fallback.dataUri,exact:true,credit:credit(fallback.candidate)};}
 try{sessionStorage.setItem(photoHistoryKey(product),JSON.stringify({next:start+candidates.length,seen:previous.slice(-40)}));}catch{}
 if(duplicates)throw new Error('Les photos trouvées sont identiques à la photo actuelle : elle est conservée.');
 throw new Error([...new Set(failures)].join(' · ')||'Aucune autre photo exploitable.');
}
async function storeFoundPhoto(product,id=null,requireExact=false) {
 const uid=session?.user.id,result=await findProductPhoto(product,requireExact);if(uid!==session?.user.id)throw new Error('Session modifiée.');
 const path=await uploadPhoto(result.dataUri);
 const {error}=await client.rpc('atom_set_product_photo',{p_path:path,p_credit:result.credit,p_id:id,p_version:id?product.version:null});if(error)throw error;
 return {path,...result};
}
async function fillMissingPhotos() {
 if(!admin()||imageJob.running||busy)return;
 const uid=session.user.id,list=db.products.filter(p=>p.active&&!p.photo).map(p=>p.id);
 if(!list.length){notify('Tous les produits actifs ont déjà une photo.');return;}
 Object.assign(imageJob,{running:true,stop:false,total:list.length,done:0,success:0,failed:0,current:'',errors:[]});updateImageProgress();
 try{
 for(const id of list){if(imageJob.stop||uid!==session?.user.id)break;const p=getP(id);imageJob.current=p?.name||'';updateImageProgress();
  try{if(!p||p.photo)continue;const found=await storeFoundPhoto({...p},id,true);p.photo=found.path;p.version++;await resolvePhotoUrls(db);imageJob.success++;}
  catch(e){imageJob.failed++;imageJob.errors.push(`${p?.name||id} : ${errorText(e)}`);}
  finally{imageJob.done++;updateImageProgress();}
  if(page==='products'&&!modal.open)$('#products-results').innerHTML=productResults();
 }
 }finally{imageJob.running=false;updateImageProgress();if(uid===session?.user.id)await refresh();}
}
async function searchFormPhoto() {
 const f=$('#product-form');if(!f||!admin())return;
 const product={name:f.elements.name.value.trim(),category:f.elements.category.value,sku:f.elements.sku.value,color:f.elements.color?.value.trim()||''};
 if(product.name.length<3)throw new Error('Indiquez le nom précis du produit.');
 const fingerprint=JSON.stringify(product);setBusy(true);
 try{const found=await storeFoundPhoto({...product,id:f.elements.id.value||null,photo:f.elements.photo.value,_variant:Number(f.dataset.photoVariant||0)});if(!f.isConnected)return;f.dataset.photoVariant=String(Number(f.dataset.photoVariant||0)+1);
  if(fingerprint!==JSON.stringify({name:f.elements.name.value.trim(),category:f.elements.category.value,sku:f.elements.sku.value,color:f.elements.color?.value.trim()||''}))throw new Error('Le produit a changé pendant la recherche. Relancez-la.');
  f.elements.photo.value=found.path;f.elements.image.value='';if(f.elements.remove_photo)f.elements.remove_photo.checked=false;
  $('#product-photo-preview').innerHTML=`<img src="${found.dataUri}" width="160" height="120" alt="Photo trouvée pour le produit"><span>${esc(found.credit.author)} · ${esc(found.credit.license)}</span>`;
  notify(found.exact?'Photo exacte trouvée. Enregistrez la fiche pour la conserver.':'Aucune photo exacte du modèle : photo approximative proposée.',!found.exact);
 }finally{setBusy(false);}
}

function productResults() {
  const q = query.toLowerCase().trim();
  const list = db.products.filter(
    (p) =>
      (filter === "archived" ? !p.active : p.active) &&
      `${p.name} ${p.sku} ${p.category} ${p.serial} ${p.location} ${p.color||''}`
        .toLowerCase()
        .includes(q) &&
      (filter !== "low" || p.qty - p.reserved <= p.minimum) &&
      (filter !== "out" || p.qty - p.reserved === 0),
  );
  return `<div class="counter">${list.length} produit(s)</div><div class="product-grid">${list.length ? list.slice(0,productLimit).map((p) => `<div class="product-photo-card"><button class="product" data-action="product-detail" data-id="${esc(p.id)}"><div class="product-top">${safeImage(p.photo_url || p.photo) ? `<img src="${safeImage(p.photo_url || p.photo)}" alt="" loading="lazy" decoding="async" width="240" height="150">` : ic("box")}${badge(p.active ? (p.qty - p.reserved <= 0 ? "Rupture" : p.qty - p.reserved <= p.minimum ? "Stock faible" : "Disponible") : "Archivé", p.qty - p.reserved <= p.minimum ? "warn" : "")}</div><div class="product-info"><div class="category">${esc(p.category || "Produit")}</div><h3>${esc(p.name)}</h3><small>${esc(p.sku || p.location || "Sans référence")}</small>${colorChip(p.color)}<div class="product-meta"><b>${money(p.sell)}</b><span>${number(p.qty - p.reserved)} dispo.<br>${number(p.reserved)} réservé(s)</span></div></div></button>${admin()&&p.active?action("auto-product-photo","","refresh",`data-id="${esc(p.id)}" aria-label="Rechercher une photo pour ${esc(p.name)}" title="Rechercher une photo sur Internet" ${photoLoading.has(p.id)?'disabled aria-busy="true"':''}`,`icon photo-refresh ${photoLoading.has(p.id)?'is-loading':''}`):""}</div>`).join("") : empty("Aucun produit ne correspond à votre recherche.")}</div>${list.length>productLimit?action("more-products","Afficher plus","down"):""}`;
}
function pager(type, total, offset) {
  return `<div class="pager">${action("paginate", "Précédent", "", `data-type="${type}" data-offset="${Math.max(0, offset - 100)}" ${offset === 0 ? "disabled" : ""}`)}<span>${Math.min(offset + 1, total)}–${Math.min(offset + 100, total)} / ${total}</span>${action("paginate", "Suivant", "", `data-type="${type}" data-offset="${offset + 100}" ${offset + 100 >= total ? "disabled" : ""}`)}</div>`;
}
let salesData = null, salesError = '', salesRequest = 0, salesTimer;
let salesFrom = '', salesTo = '';
async function salesRpc(offset = orderOffset, filters = { query, status: orderStatus, from: salesFrom, to: salesTo }, id = null) {
  const { data, error } = await client.rpc('atom_sales', { p_query: filters.query, p_status: filters.status, p_from: filters.from || null, p_to: filters.to || null, p_offset: offset, p_id: id });
  if (error) throw error;
  return data;
}
async function loadSales(show = true) {
  const request = ++salesRequest, uid = session?.user.id;
  salesError = '';
  try {
    const data = await salesRpc();
    if (request !== salesRequest || uid !== session?.user.id) return;
    if (orderOffset && orderOffset >= data.count) { orderOffset = Math.floor(Math.max(0,data.count-1)/100)*100; return loadSales(show); }
    salesData = data;
  } catch (e) {
    if (request !== salesRequest || uid !== session?.user.id) return;
    salesError = errorText(e); salesData = null;
  }
  if (show && page === 'orders' && $('#orders-results')) $('#orders-results').innerHTML = orderResults();
}
async function loadOrder(id) {
  const uid = session?.user.id, data = await salesRpc(0, { query:'',status:'all',from:'',to:'' }, id);
  if (uid !== session?.user.id) throw new Error('Session modifiée.');
  const order = data.orders[0];
  if (!order) throw new Error('Vente introuvable.');
  orderCache.set(id, order);
  return order;
}
function orderResults() {
  if (salesError) return `<div class="notice error" role="alert">${esc(salesError)}</div>`;
  if (!salesData) return '<div class="empty" role="status">Chargement des ventes…</div>';
  const list = salesData.orders;
  return `<div class="sales-summary">${kpi('Factures',number(salesData.count))}${kpi('Montant hors annulations',money(salesData.active_total))}${kpi('Reçu net',money(salesData.paid))}${kpi('Reste à encaisser',money(salesData.due))}</div><div class="sales-caption">${number(salesData.count)} vente(s)</div>` +
    (list.length ? `<div class="sales-list">${list.map(o => `<article class="order-card"><div class="card-heading"><div><strong>${esc(no(o))} · ${esc(o.client)}</strong><small>${date(o.created_at)} · ${esc(o.actor_name)}</small></div><span class="amount">${money(o.total)}</span></div><div class="card-tags">${badge(o.fulfillment === 'cancelled' ? 'Annulée' : o.fulfillment === 'delivered' ? 'Livrée' : 'À livrer',o.fulfillment === 'cancelled' ? 'bad' : o.fulfillment === 'reserved' ? 'warn' : '')}${o.fulfillment !== 'cancelled' ? badge(Number(o.paid) >= Number(o.total) ? 'Payée' : Number(o.paid)>0 ? 'Acompte reçu' : 'À encaisser',Number(o.paid)<Number(o.total)?'warn':'') : ''}${o.legacy?badge('Historique','neutral'):''}</div><div class="card-footer"><span class="muted">${o.fulfillment !== 'cancelled' ? 'Reste : '+money(Math.max(0,o.total-o.paid)) : 'Vente annulée'}</span><div class="sales-card-actions">${action('order-detail','Détails','arrow',`data-id="${esc(o.id)}"`)}${action('invoice','Facture A5','print',`data-id="${esc(o.id)}"`,'primary')}</div></div></article>`).join('')}</div>` : empty('Aucune vente ne correspond à ces filtres.','orders')) + pager('orders',salesData.count,orderOffset);
}

function movementResults() {
  const q = query.toLowerCase();
  const list = db.movements.filter((m) =>
    `${m.product_name} ${m.reason} ${m.reference} ${m.actor_name}`
      .toLowerCase()
      .includes(q),
  );
  return (
    (list.length
      ? list
          .map(
            (m) =>
              `<article class="movement-card"><div class="card-heading"><div><strong>${esc(m.product_name)}</strong><small>${date(m.created_at)} · ${esc(m.actor_name)}</small></div>${badge((m.delta > 0 ? "+" : "") + m.delta, m.delta < 0 ? "bad" : m.delta === 0 ? "neutral" : "")}</div><div class="card-tags">${badge(kinds[m.kind] || m.kind, "neutral")}<span class="muted">${m.stock_before} → ${m.stock_after}</span></div><p class="muted">${esc(m.reason)}</p>${m.reference || m.supplier ? `<p class="record-meta" style="margin-top:6px">${esc(m.supplier)} ${esc(m.reference)}</p>` : ""}</article>`,
          )
          .join("")
      : empty("Aucun mouvement sur cette page.", "history")) +
    pager("movements", db.movement_count, movementOffset)
  );
}
function contactResults(list) {
  return `<section class="panel">${list.length ? list.slice(0,contactLimit).map((c) => `<div class="list-row"><div class="row-start"><span class="mini-icon">${ic("users")}</span><div><strong>${esc(c.name)}</strong><small>${esc(c.phone || "Sans téléphone")} ${c.address ? "· " + esc(c.address) : ""}</small></div></div>${badge(c.kind === "client" ? "Client" : "Fournisseur", "neutral")}</div>`).join("") : empty("Ajoutez votre premier contact.", "users")}</section>${list.length>contactLimit?action("more-contacts","Afficher plus","down"):""}`;
}
function productDetail(id) {
  const p = getP(id);
  if (!p) return;
  openModal(
    p.name,
    `<div class="muted">${esc(p.category)} ${p.sku ? "· " + esc(p.sku) : ""}</div>${p.color ? `<div class="detail-color">Couleur ${colorChip(p.color)}</div>` : ""}<div class="detail-facts"><div><small>Physique</small><strong>${p.qty}</strong></div><div><small>Réservé</small><strong>${p.reserved}</strong></div><div><small>Disponible</small><strong>${p.qty - p.reserved}</strong></div></div><div class="list-row" style="padding-left:0;padding-right:0"><span class="muted">Prix de vente</span><strong>${money(p.sell)}</strong></div>${admin() ? `<div class="list-row" style="padding-left:0;padding-right:0"><span class="muted">Coût moyen</span><strong>${money(p.buy)}</strong></div>` : ""}<p class="record-meta" style="margin:14px 0">Emplacement : ${esc(p.location || "Non défini")}<br>N° série : ${esc(p.serial || "Non défini")}<br>Alerte à ${p.minimum} unité(s).</p>${stocker() && p.active ? `<div class="detail-actions">${action("stock", "Entrée", "down", `data-id="${esc(id)}" data-kind="receipt"`, "primary")}${action("stock", "Sortie", "up", `data-id="${esc(id)}" data-kind="out"`)}${action("stock", "Compter", "count", `data-id="${esc(id)}" data-kind="inventory"`)}</div>` : ""}${admin() ? `<div class="detail-actions">${action("edit-product", "Modifier", "settings", `data-id="${esc(id)}"`)}${action("archive", p.active ? "Archiver" : "Réactiver", "", `data-id="${esc(id)}"`)}</div>` : ""}`,
  );
}
function productForm(id) {
  const p = getP(id) || {
    name: "",
    sku: "",
    category: "",
    location: "",
    serial: "",
    color: "",
    buy: 0,
    sell: 0,
    minimum: 2,
    photo: "",
  };
  openModal(
    id ? "Modifier le produit" : "Nouveau produit",
    form(
      "product-form",
      `<input type="hidden" name="id" value="${esc(id || "")}"><input type="hidden" name="version" value="${p.version || 1}"><input type="hidden" name="photo" value="${esc(p.photo)}">${field("Nom du produit", "name", p.name, "text", 'required maxlength="200"')}<div class="form-row">${field("Référence / code-barres", "sku", p.sku, "text", 'maxlength="100"')}${field("Catégorie", "category", p.category, "text", 'list="categories" maxlength="100"')}</div><datalist id="categories">${[...new Set(db.products.map((x) => x.category).filter(Boolean))].map((c) => `<option value="${esc(c)}"></option>`).join("")}</datalist><div class="form-row">${field("Coût d’achat / moyen (Ar)", "buy", p.buy, "number", 'min="0" max="999999999" step="0.01" required')}${field("Prix de vente (Ar)", "sell", p.sell, "number", 'min="0" max="999999999" step="0.01" required')}</div><div class="form-row">${field("Emplacement", "location", p.location)}${field("Seuil d’alerte", "minimum", p.minimum, "number", 'min="0" max="100000000" step="1" required')}</div><div class="form-row">${field("N° série (facultatif)", "serial", p.serial)}${field("Couleur", "color", p.color || "", "text", 'list="product-colors" maxlength="40" placeholder="Ex. Noir, Gris, Argent…" autocomplete="off"')}</div><datalist id="product-colors">${[...new Set([...PRODUCT_COLORS.map(([n]) => n), ...db.products.map((x) => x.color).filter(Boolean)])].map((c) => `<option value="${esc(c)}"></option>`).join("")}</datalist><p class="form-hint">La couleur s’affiche sur la fiche et précise la recherche automatique de photo.</p><label>Photo<input name="image" type="file" accept="image/jpeg,image/png,image/webp"></label><div class="photo-form-tools">${action("search-form-photo","Rechercher via Bing","search")}${action("open-form-bing","Ouvrir Bing Images","arrow")}</div><div id="product-photo-preview" class="product-photo-preview"></div>${!p.photo?'<label class="check"><input type="checkbox" name="auto_photo" checked>Rechercher automatiquement une photo si aucun fichier n’est choisi</label>':""}${p.photo ? '<label class="check"><input type="checkbox" name="remove_photo">Retirer la photo actuelle</label>' : ""}`,
    ),
  );
}
function stockForm(id, kind = "receipt") {
  const p = getP(id);
  const select = !p;
  openModal(
    kind === "receipt"
      ? "Recevoir du stock"
      : kind === "out"
        ? "Sortir du stock"
        : "Compter le stock",
    form(
      "stock-form",
      `${
        select
          ? `<label>Produit<select name="id" id="stock-product" required><option value="">Choisir un produit…</option>${activeProducts()
              .map(
                (x) =>
                  `<option value="${esc(x.id)}">${esc(x.name)} (${x.qty - x.reserved} dispo.)</option>`,
              )
              .join("")}</select></label>`
          : `<input type="hidden" name="id" value="${esc(id)}"><div class="notice">${esc(p.name)} · Physique : ${p.qty} · Réservé : ${p.reserved}</div>`
      }<input type="hidden" name="kind" value="${kind}"><input type="hidden" name="version" value="${p?.version || ""}">${field(kind === "inventory" ? "Quantité réellement comptée" : "Quantité", "qty", kind === "inventory" ? (p?.qty ?? 0) : 1, "number", `min="${kind === "inventory" ? 0 : 1}" max="100000000" step="1" required`)}${
        kind === "receipt"
          ? `${field("Fournisseur", "supplier", "", "text", 'list="suppliers" maxlength="200"')}<datalist id="suppliers">${db.contacts
              .filter((c) => c.kind === "fournisseur")
              .map((c) => `<option value="${esc(c.name)}"></option>`)
              .join(
                "",
              )}</datalist>${admin() ? field("Coût unitaire reçu (Ar)", "unit_cost", p?.buy ?? "", "number", 'min="0" max="999999999" step="0.01" placeholder="Coût actuel si vide"') : ""}${field("Bon / référence fournisseur", "reference")}`
          : field("Référence du document (facultatif)", "reference")
      }${field("Motif obligatoire", "reason", kind === "receipt" ? "Réception fournisseur" : kind === "inventory" ? "Inventaire physique" : "", "text", 'required minlength="3" maxlength="300"')}`,
      "Valider le mouvement",
    ),
  );
}
let posQuery='',posCategory='',posLimit=48,posCartOpen=false;
const newPosCustomer=()=>({client:'',phone:'',distribution:'pickup',address:'',scheduled_at:'',delivery:'0'});
let posCustomer=newPosCustomer();
let deliveryData=null,deliveryError='',deliveryRequest=0,deliveryOffset=0,deliveryStatus='reserved',deliveryQuery='';
const cartSubtotal=()=>cart.reduce((s,i)=>s+Math.round(i.expected_price*100)*i.qty,0)/100;
function posProducts() {
 const all=activeProducts(),list=all.filter(p=>(!posCategory||p.category===posCategory)&&`${p.name} ${p.sku} ${p.serial} ${p.color||''}`.toLowerCase().includes(posQuery.toLowerCase()));
 return `<div class="pos-product-grid">${list.slice(0,posLimit).map(p=>{const available=p.qty-p.reserved-(cart.find(i=>i.id===p.id)?.qty||0);return `<button type="button" class="pos-product" data-action="pos-add" data-id="${esc(p.id)}" ${available<=0?'disabled':''} aria-label="Ajouter ${esc(p.name)} au panier"><div class="pos-product-image">${safeImage(p.photo_url||p.photo)?`<img src="${safeImage(p.photo_url||p.photo)}" alt="" width="240" height="180" loading="lazy" decoding="async">`:ic('box')}<span>${Math.max(0,available)} disponible(s)</span></div><strong>${esc(p.name)}</strong><small>${esc(p.category||p.sku||'Produit')}</small>${colorChip(p.color,'sm')}<b>${money(p.sell)}</b><span class="pos-add-label">${ic('plus')} Ajouter au panier</span></button>`;}).join('')||empty('Aucun produit ne correspond.','box')}</div>${list.length>posLimit?action('pos-more','Afficher plus','down'):''}`;
}
function posCustomerFields() {
 const c=posCustomer,ship=c.distribution==='delivery';
 return `<form id="pos-customer-form" class="pos-customer form"><div class="pos-customer-row">${field('Client','client',c.client,'text','maxlength="200" list="basket-clients" autocomplete="name"'+(ship?' required':''))}${field('Téléphone','phone',c.phone,'tel','maxlength="100" autocomplete="tel"'+(ship?' required':''))}</div><datalist id="basket-clients">${db.contacts.filter(c=>c.kind==='client').map(c=>`<option value="${esc(c.name)}"></option>`).join('')}</datalist><label>Distribution<select name="distribution"><option value="pickup" ${!ship?'selected':''}>À récupérer en boutique</option><option value="delivery" ${ship?'selected':''}>À la livraison</option></select></label>${ship?`<div class="pos-shipping-fields">${field('Adresse de livraison','address',c.address,'text','required maxlength="500" autocomplete="street-address"')}${field('Date et heure (Madagascar)','scheduled_at',c.scheduled_at,'datetime-local','required')}${field('Frais de livraison (Ar)','delivery',c.delivery,'number','min="0" max="999999999" step="0.01"')}</div>`:''}</form>`;
}
function capturePosCustomer(f) { for(const key of Object.keys(posCustomer))if(f.elements[key])posCustomer[key]=f.elements[key].value; }
function posCart() {
 return `<div class="pos-cart-head"><h2>Panier client <span>${cart.reduce((s,i)=>s+i.qty,0)}</span></h2>${action('pos-clear','Vider','close','','soft')}${action('pos-toggle','','close','aria-label="Fermer le panier"','icon pos-close')}</div>${posCustomerFields()}<div class="pos-cart-lines">${cart.map(i=>{const p=getP(i.id);return `<article class="pos-cart-line"><div><strong>${esc(p?.name||'Produit indisponible')}</strong><small>${money(i.expected_price)} / unité</small></div>${action('pos-remove','','close',`data-id="${esc(i.id)}" aria-label="Retirer ${esc(p?.name)}"`,'icon')}<div class="pos-quantity">${action('pos-qty','−','',`data-id="${esc(i.id)}" data-step="-1" aria-label="Diminuer la quantité de ${esc(p?.name)}"`)}<input type="number" min="1" max="${p?p.qty-p.reserved:0}" step="1" value="${i.qty}" data-pos-qty="${esc(i.id)}" aria-label="Quantité ${esc(p?.name)}">${action('pos-qty','+','',`data-id="${esc(i.id)}" data-step="1" aria-label="Augmenter la quantité de ${esc(p?.name)}"`)}</div><b>${money(Math.round(i.expected_price*100)*i.qty/100)}</b></article>`;}).join('')||empty('Sélectionnez des produits.','orders')}</div><div class="pos-cart-bottom"><div><span>Sous-total</span><strong>${money(cartSubtotal())}</strong></div>${action('pos-checkout','Encaisser','wallet',cart.length?'':'disabled','primary')}</div>`;
}
function posMobileButton() {
 return posCartOpen
  ? action('pos-checkout',`Encaisser · ${money(cartSubtotal())}`,'wallet',cart.length?'':'disabled','primary pos-mobile-cart')
  : action('pos-toggle',`Panier · ${money(cartSubtotal())}`,'orders','aria-controls="pos-cart" aria-expanded="false"','primary pos-mobile-cart');
}
function updateMobileCartButton() { const b=$('.pos-mobile-cart');if(b)b.outerHTML=posMobileButton(); }
function posView() {
 const categories=[...new Set(activeProducts().map(p=>p.category).filter(Boolean))].sort();
 return `<div class="pos-page ${posCartOpen?'pos-cart-open':''}"><section class="pos-catalog"><div class="toolbar"><div class="search">${ic('search')}<input id="pos-search" type="search" value="${esc(posQuery)}" placeholder="Produit, référence, série…" aria-label="Rechercher un produit à vendre"></div></div><div class="filter-chips pos-categories">${['',...categories].map(c=>action('pos-category',c||'Tous les produits','',`data-category="${esc(c)}" aria-pressed="${posCategory===c}"`,posCategory===c?'active':'')).join('')}</div><div id="pos-products">${posProducts()}</div></section><aside class="pos-cart" id="pos-cart" aria-label="Panier client">${posCart()}</aside>${posMobileButton()}</div>`;
}
function updatePos() {
 if(page!=='pos')return;
 $('#pos-products').innerHTML=posProducts();$('#pos-cart').innerHTML=posCart();
 updateMobileCartButton();
}
function posQuantity(id,qty) {
 const p=getP(id),i=cart.find(i=>i.id===id);if(!i||!p)return;
 if(!Number.isInteger(qty)||qty<1||qty>p.qty-p.reserved)throw new Error('Quantité invalide ou stock disponible insuffisant.');
 i.qty=qty;updatePos();
}
function checkoutForm() {
 if(!cart.length)throw new Error('Ajoutez au moins un produit.');
 const customerForm=$('#pos-customer-form');if(customerForm){capturePosCustomer(customerForm);if(!customerForm.reportValidity())return;}
 for(const i of cart){const p=getP(i.id);if(!p||!p.active||i.qty>p.qty-p.reserved)throw new Error('Stock modifié : vérifiez le panier.');}
 const ship=posCustomer.distribution==='delivery';
 openModal('Encaisser',form('pos-checkout-form',`${Object.entries(posCustomer).map(([key,value])=>`<input type="hidden" name="${key}" value="${esc(value)}">`).join('')}<input type="hidden" name="payment_timing" value="now"><p class="pos-payment-client">${esc(posCustomer.client||'Client comptoir')} · ${ship?'À la livraison':'À récupérer en boutique'}</p><div id="pos-checkout-totals" class="totals"></div><label>Mode de paiement<select name="mode">${options(PAY,'Espèces')}${ship?'<option value="on_delivery">À la livraison — encaisser plus tard</option>':''}</select></label>${field('Montant reçu (Ar)','paid',cartSubtotal(),'number','required min="0" max="999999999" step="0.01"')}${admin()?`<details class="pos-payment-extra"><summary>Ajouter une remise</summary><div class="form-row">${field('Remise','discount',0,'number','min="0" max="999999999" step="0.01"')}<label>Type<select name="discount_type"><option value="fixed">Montant en Ar</option><option value="percent">Pourcentage (%)</option></select></label></div></details>`:'<input type="hidden" name="discount" value="0"><input type="hidden" name="discount_type" value="fixed">'}<details class="pos-payment-extra"><summary>Référence ou note</summary>${field('Référence de paiement','reference','','text','maxlength="200"')}${field('Note','note','','text','maxlength="500"')}</details>`,'Valider'));

 checkoutTotal(true);
}
function checkoutTotal(auto=false) {
 const f=$('#pos-checkout-form');if(!f)return 0;
 const ship=f.elements.distribution.value==='delivery',cod=f.elements.mode.value==='on_delivery';
 f.elements.payment_timing.value=cod?'on_delivery':'now';
 if(!ship)f.elements.delivery.value=0;
 let discount=Number(f.elements.discount.value)||0;const subtotal=cartSubtotal();
 if(f.elements.discount_type.value==='percent')discount=Math.round(subtotal*discount)/100;
 const fee=ship?Number(f.elements.delivery.value)||0:0,total=Math.round((subtotal-discount+fee)*100)/100;
 f.elements.paid.readOnly=cod;f.elements.paid.closest('.form-field').hidden=cod;
 if(cod)f.elements.paid.value=0;else if(auto&&!f.dataset.partial)f.elements.paid.value=Math.max(0,total);
 $('#pos-checkout-totals').innerHTML=`<div><span>Sous-total</span><b>${money(subtotal)}</b></div><div><span>Remise</span><b>− ${money(discount)}</b></div><div><span>Livraison</span><b>${money(fee)}</b></div><div class="grand"><span>Total</span><strong>${money(total)}</strong></div>`;
 return total;
}
async function loadDeliveries(show=true) {
 const request=++deliveryRequest,uid=session?.user.id;deliveryError='';
 try{const {data,error}=await client.rpc('atom_deliveries',{p_query:deliveryQuery,p_status:deliveryStatus,p_offset:deliveryOffset});if(error)throw error;if(request!==deliveryRequest||uid!==session?.user.id)return;deliveryData=data;for(const o of data.orders)orderCache.set(o.id,o);}
 catch(e){if(request!==deliveryRequest||uid!==session?.user.id)return;deliveryError=errorText(e);deliveryData=null;}
 if(show&&page==='deliveries'&&$('#delivery-results'))$('#delivery-results').innerHTML=deliveryResults();
}
function deliveryResults() {
 if(deliveryError)return `<div class="notice error" role="alert">${esc(deliveryError)}</div>`;
 if(!deliveryData)return '<div class="empty" role="status">Chargement des livraisons…</div>';
 return `<div class="sales-list">${deliveryData.orders.map(o=>`<article class="order-card"><div class="card-heading"><div><strong>${esc(no(o))} · ${esc(o.client)}</strong><small>${esc(o.phone)} · ${o.scheduled_at?date(o.scheduled_at):'Horaire non défini'}</small></div><strong>${money(o.total)}</strong></div><p class="delivery-address">${esc(o.address||'Adresse non renseignée')}</p><div class="card-tags">${badge(o.fulfillment==='reserved'?'À livrer':o.fulfillment==='delivered'?'Livrée':'Annulée',o.fulfillment==='reserved'?'warn':'neutral')}${o.payment_timing==='on_delivery'?badge('Paiement à la livraison','neutral'):''}<span>Reste : ${money(Math.max(0,o.total-o.paid))}</span></div><div class="detail-actions">${action('order-detail','Détails','arrow',`data-id="${esc(o.id)}"`)}${o.fulfillment==='reserved'?action('deliver','Livrer & encaisser','check',`data-id="${esc(o.id)}"`,'primary'):''}${action('invoice','Facture A5','print',`data-id="${esc(o.id)}"`)}</div></article>`).join('')||empty('Aucune livraison pour ces filtres.','orders')}</div>${pager('deliveries',deliveryData.count,deliveryOffset)}`;
}
function deliveriesView() {
 return `<form id="delivery-filter" class="toolbar"><div class="search">${ic('search')}<input name="q" type="search" value="${esc(deliveryQuery)}" placeholder="Facture, client, téléphone…" aria-label="Rechercher une livraison"></div><select name="status" aria-label="Statut des livraisons">${[['reserved','À livrer'],['delivered','Livrées'],['cancelled','Annulées'],['all','Toutes']].map(([v,l])=>`<option value="${v}" ${v===deliveryStatus?'selected':''}>${l}</option>`).join('')}</select><button type="submit" class="btn">Filtrer</button></form><div id="delivery-results">${deliveryResults()}</div>`;
}

function saleForm() {
  cart = [];
  openModal(
    "Nouvelle vente",
    form(
      "sale-form",
      `<div class="form-row">${field("Client", "client", "", "text", 'list="clients" placeholder="Client comptoir"')}${field("Téléphone", "phone", "", "tel")}</div><datalist id="clients">${db.contacts
        .filter((c) => c.kind === "client")
        .map((c) => `<option value="${esc(c.name)}"></option>`)
        .join(
          "",
        )}</datalist>${field("Adresse / livraison", "address")}<label>Rechercher un produit<input id="sale-search" type="search" placeholder="Nom ou référence…"></label><label>Produit<select id="sale-product"><option value="">Choisir…</option>${saleOptions()}</select></label>${action("cart-add", "Ajouter au panier", "plus", "", "soft")}<div id="cart"></div><div class="form-row">${field("Frais de livraison (Ar)", "delivery", 0, "number", 'min="0" max="999999999" step="0.01"')}${admin() ? field("Remise", "discount", 0, "number", 'min="0" max="999999999" step="0.01"') : '<input type="hidden" name="discount" value="0">'}</div>${admin() ? `<label>Type de remise<select name="discount_type"><option value="fixed">Montant en Ar</option><option value="percent">Pourcentage (%)</option></select></label>` : '<input type="hidden" name="discount_type" value="fixed">'}<div id="sale-totals" class="totals"></div><label class="check"><input name="delivered" type="checkbox" checked>Produits remis au client / livraison effectuée</label>${field("Paiement reçu maintenant (Ar)", "paid", 0, "number", 'min="0" max="999999999" step="0.01" required')}${action("pay-full", "Régler le total", "check", "", "soft")}<div class="form-row"><label>Mode de paiement<select name="mode">${options(PAY, "Espèces")}</select></label>${field("Référence transaction", "reference")}</div>${field("Note (facultatif)", "note", "", "text", 'maxlength="500"')}`,
      "Enregistrer la vente",
    ),
  );
  drawCart();
}
function saleOptions(q = "") {
  return activeProducts()
    .filter(
      (p) =>
        p.qty - p.reserved > 0 &&
        `${p.name} ${p.sku} ${p.serial}`
          .toLowerCase()
          .includes(q.toLowerCase()),
    )
    .map(
      (p) =>
        `<option value="${esc(p.id)}">${esc(p.name)} · ${money(p.sell)} · ${p.qty - p.reserved} dispo.</option>`,
    )
    .join("");
}
function saleTotal() {
  const f = $("#sale-form");
  if (!f) return 0;
  const subtotal = cart.reduce((s, i) => s + getP(i.id).sell * i.qty, 0);
  let discount = Number(f.elements.discount.value) || 0;
  if (f.elements.discount_type.value === "percent")
    discount = Math.round(subtotal * discount) / 100;
  const delivery = Number(f.elements.delivery.value) || 0;
  const total = Math.round((subtotal - discount + delivery) * 100) / 100;
  $("#sale-totals").innerHTML =
    `<div><span>Sous-total</span><b>${money(subtotal)}</b></div><div><span>Remise</span><b>− ${money(discount)}</b></div><div><span>Livraison</span><b>${money(delivery)}</b></div><div class="grand"><span>Total</span><span>${money(total)}</span></div>`;
  return total;
}
function drawCart() {
  const el = $("#cart");
  if (!el) return;
  el.innerHTML = cart.length
    ? cart
        .map(
          (i) =>
            `<div class="cart-line"><div><strong>${esc(getP(i.id).name)}</strong><small>${money(getP(i.id).sell)} / unité</small></div><input class="qty" type="number" min="1" max="${getP(i.id).qty - getP(i.id).reserved}" step="1" value="${i.qty}" data-cart-id="${esc(i.id)}" aria-label="Quantité ${esc(getP(i.id).name)}">${action("cart-remove", "", "close", `data-id="${esc(i.id)}" aria-label="Retirer"`)}</div>`,
        )
        .join("")
    : empty("Le panier est vide.");
  saleTotal();
}
function orderDetail(id) {
  const o = getO(id);
  if (!o) return;
  openModal(
    "Vente " + no(o),
    `<div class="form"><div class="totals"><div><span>Client</span><strong>${esc(o.client)}</strong></div><div><span>Total</span><strong>${money(o.total)}</strong></div><div><span>Reçu net</span><strong>${money(o.paid)}</strong></div><div class="grand"><span>Reste à payer</span><span>${money(o.fulfillment === "cancelled" ? 0 : Math.max(0, o.total - o.paid))}</span></div></div><div class="card-tags">${badge(o.fulfillment === "reserved" ? "Réservée" : o.fulfillment === "delivered" ? "Livrée" : "Annulée")}</div>${o.items.map((i) => `<div class="list-row" style="padding:10px 0"><div><strong>${esc(i.name)}</strong><small>${i.qty} × ${money(i.price)}</small></div><strong>${money(i.qty * i.price)}</strong></div>`).join("")}${o.payment_history?.length ? `<section class="sale-payments"><h3>Historique des paiements</h3>${o.payment_history.map(p => `<div class="list-row"><div><strong>${esc(p.mode)}</strong><small>${date(p.date)}${p.reference ? " · "+esc(p.reference) : ""}</small></div><strong>${money(p.amount)}</strong></div>`).join("")}</section>` : ""}${o.note ? `<p class="help-text invoice-note">${esc(o.note)}</p>` : ""}<div class="modal-error" role="alert"></div>${o.fulfillment !== "cancelled" && o.paid < o.total ? action("payment", "Recevoir un paiement", "wallet", `data-id="${esc(id)}"`, "primary") : ""}${o.fulfillment === "reserved" ? action("deliver", "Confirmer la livraison", "check", `data-id="${esc(id)}"`) : ""}${action("invoice", "Facture / impression", "print", `data-id="${esc(id)}"`)}${admin() && o.fulfillment !== "cancelled" ? action("cancel-order", "Annuler / retour total", "", `data-id="${esc(id)}"`, "danger") : ""}</div>`,
  );
}
function paymentForm(id) {
  const o = getO(id);
  openModal(
    "Paiement " + no(o),
    form(
      "payment-form",
      `<input type="hidden" name="id" value="${esc(id)}"><div class="notice">Reste à payer : ${money(o.total - o.paid)}</div>${field("Montant reçu (Ar)", "amount", o.total - o.paid, "number", `required min="0.01" step="0.01" max="${o.total - o.paid}"`)}<label>Mode<select name="mode">${options(PAY, "Espèces")}</select></label>${field("Référence transaction", "reference")}`,
      "Confirmer l’encaissement",
    ),
  );
}
function invoiceHtml(o) {
  const importNote = 'Import historique : livraison supposée, frais inclus dans le paiement total ; contrôler les remises livreur.';
  const invoiceNote = o.legacy && o.note === importNote ? '' : o.note;
  const company = o.company?.shop ? o.company : db.settings;
  const doc = company.documents || {};
  const companyName = doc.company_name || company.shop;
  const documentSections = [['Conditions de paiement','payment_terms'],['Coordonnées de paiement','payment_details'],['Livraison','delivery_terms'],['Garantie & retours','warranty_terms'],['Note','note']].filter(([,key])=>doc[key]).map(([label,key])=>`<section class="invoice-notes"><span class="invoice-eyebrow">${esc(label)}</span><p class="invoice-note">${esc(doc[key])}</p></section>`).join('');
  const cancelled = o.fulfillment === 'cancelled';
  const due = cancelled ? 0 : Math.max(0, Number(o.total) - Number(o.paid));
  const status = cancelled ? 'ANNULÉE' : due === 0 ? 'PAYÉE' : Number(o.paid)>0 ? 'PAIEMENT PARTIEL' : 'À RÉGLER';
  const modes = [...new Set((o.payment_history || []).filter(p => Number(p.amount)>0).map(p => p.mode))];
  return `<article class="invoice a5-invoice ${cancelled ? 'invoice-cancelled' : ''}"><header class="invoice-head"><div class="invoice-brand">${companyLogo(company) ? `<img class="invoice-logo" src="${companyLogo(company)}" alt="Logo de ${esc(companyName)}">` : ''}<div><h2>${esc(companyName)}</h2>${company.address ? `<p>${esc(company.address)}</p>` : ''}${company.phone ? `<p>Tél. ${esc(company.phone)}</p>` : ''}${[doc.email,doc.website,doc.registration,doc.header].filter(Boolean).map(v=>`<p class="invoice-note">${esc(v)}</p>`).join('')}</div></div><div class="invoice-reference"><span class="invoice-eyebrow">FACTURE</span><strong>${esc(no(o))}</strong><p>${date(o.created_at)}</p><span class="invoice-state">${status}</span></div></header><section class="invoice-client"><div><span class="invoice-eyebrow">FACTURÉ À</span><strong>${esc(o.client)}</strong>${o.phone ? `<p>Tél. ${esc(o.phone)}</p>` : ''}${o.address ? `<p>${esc(o.address)}</p>` : ''}</div><div class="invoice-delivery"><span class="invoice-eyebrow">LIVRAISON</span><strong>${cancelled ? 'Vente annulée' : o.fulfillment === 'delivered' ? 'Articles remis au client' : 'À livrer · stock réservé'}</strong>${o.scheduled_at ? `<p>Prévue : ${date(o.scheduled_at)}</p>` : ''}${o.delivered_at ? `<p>${date(o.delivered_at)}</p>` : ''}</div></section><table class="invoice-lines"><thead><tr><th scope="col">Désignation</th><th scope="col" class="right">Qté</th><th scope="col" class="right">Prix unitaire</th><th scope="col" class="right">Montant</th></tr></thead><tbody>${o.items.map(i => `<tr><td><strong>${esc(i.name)}</strong>${i.sku ? `<small>Réf. ${esc(i.sku)}</small>` : ''}${i.serial ? `<small>S/N ${esc(i.serial)}</small>` : ''}</td><td class="right">${number(i.qty)}</td><td class="right">${money(i.price)}</td><td class="right">${money(Math.round(Number(i.qty)*Number(i.price)*100)/100)}</td></tr>`).join('')}</tbody></table><section class="invoice-bottom"><div class="invoice-payment-info"><span class="invoice-eyebrow">RÈGLEMENT</span><p>Devise : Ariary (Ar)</p>${modes.length ? `<p>${esc(modes.join(' · '))}</p>` : '<p>Aucun encaissement enregistré</p>'}${o.actor_name ? `<p>Établie par ${esc(o.actor_name)}</p>` : ''}</div><div class="invoice-total"><div><span>Sous-total</span><span>${money(o.subtotal)}</span></div>${Number(o.discount)>0 ? `<div><span>Remise</span><span>− ${money(o.discount)}</span></div>` : ''}${(o.fees||[]).length ? o.fees.map(f => `<div><span>${esc(f.label)}</span><span>${money(f.amount)}</span></div>`).join('') : Number(o.delivery)>0 ? `<div><span>Livraison</span><span>${money(o.delivery)}</span></div>` : ''}<div class="grand"><strong>Total</strong><strong>${money(o.total)}</strong></div><div><span>Reçu net</span><span>${money(o.paid)}</span></div><div class="invoice-due"><strong>Reste à payer</strong><strong>${money(due)}</strong></div></div></section>${cancelled ? '<div class="invoice-cancellation">Facture annulée — ne constitue pas une demande de paiement.</div>' : ''}${invoiceNote ? `<section class="invoice-notes"><span class="invoice-eyebrow">NOTES</span><p class="invoice-note">${esc(invoiceNote)}</p></section>` : ''}${documentSections}<footer class="invoice-footer">${doc.footer ? `<p class="invoice-note">${esc(doc.footer)}</p>` : ''}<span>${esc(companyName)} · ${esc(no(o))}</span></footer></article>`;
}

function cashSummary() {
  if(!db.cash)return '';
  return `<section class="panel cash-summary"><div class="panel-title"><h2>Solde actuel de caisse</h2><strong>${money(db.cash.total)}</strong></div><div class="panel-body cash-modes">${db.cash.balances.map(b=>`<div><span>${esc(b.mode)}</span><strong>${money(b.balance)}</strong></div>`).join('')}</div></section>`;
}
function financeResults() {
  const d = reportData;
  const { sales, incoming: receipts, outgoing: spent, balances } = d;
  const expenses = d.expenses.filter(e => dayOf(e.created_at) >= d.from && dayOf(e.created_at) <= d.to);
  const corrections = d.expenses.filter(e => e.voided && e.voided_at && dayOf(e.voided_at) >= d.from && dayOf(e.voided_at) <= d.to);
  return `<div class="kpis">${kpi("Ventes nettes livrées", money(sales), "Remises et retours déduits", true)}${kpi("Marge brute", money(d.margin), "Ventes − coût des produits")}${kpi("Encaissements nets", money(receipts), "Inclut acomptes et frais livraison")}${kpi("Décaissements nets", money(spent), "Dépenses − corrections")}</div><section class="panel"><div class="panel-title"><h2>Flux par moyen de paiement</h2></div><div class="table-wrap"><table><thead><tr><th scope="col">Moyen</th><th scope="col" class="right">Entrées nettes</th><th scope="col" class="right">Dépenses</th><th scope="col" class="right">Flux net</th></tr></thead><tbody>${balances.map((b) => `<tr><td>${esc(b.mode)}</td><td class="right">${money(b.in)}</td><td class="right">${money(b.out)}</td><td class="right">${money(b.net)}</td></tr>`).join("")}</tbody></table></div></section>${expenseHistory(expenses, "Dépenses de la période")}${corrections.length ? `<section class="panel"><div class="panel-title"><h2>Corrections de la période</h2></div><div class="panel-body">${corrections.map(e => `<div class="list-row"><div><strong>${esc(e.label)}</strong><small>${date(e.voided_at)} · ${esc(e.mode)}</small></div><strong>+ ${money(e.amount)}</strong></div>`).join("")}</div></section>` : ""}`;
}
async function expenseSaved() {
  if (page === "finance") {
    try {
      await reportLoad();
    } catch {
      notify("Dépense enregistrée. Synchronisation de la caisse en attente.", true);
      return;
    }
  }
  notify("Dépense enregistrée dans la caisse.");
}
function expenseHistory(rows, title = "Dépenses enregistrées") {
  return `<div class="section-head"><h2>${esc(title)}</h2><span>${rows.length} paiement(s)</span></div><section class="panel expense-history">${rows.length ? rows.map((e) => `<article class="expense-row"><span class="expense-icon">${ic(e.category === "Achat de marchandises" ? "box" : "wallet")}</span><div class="expense-row-body"><strong>${esc(e.label)}</strong><div class="expense-tags">${badge(e.category || "Autre", "neutral")}<span>${esc(e.mode)}</span>${e.voided ? badge("Annulée", "bad") : ""}</div><small>${date(e.created_at)}${e.beneficiary ? " · " + esc(e.beneficiary) : ""}</small></div><div class="expense-row-end"><strong class="negative">− ${money(e.amount)}</strong>${action("expense-detail", "Détails", "", `data-id="${esc(e.id)}"`, "text-button")}</div></article>`).join("") : empty("Aucune dépense sur cette période. Ajoutez un achat ou une autre dépense.", "wallet")}</section>`;
}
function expenseForm(purchase = false) {
  openModal(
    purchase ? "Achat de marchandises" : "Ajouter une dépense",
    form(
      "expense-form",
      `<label>Type de dépense<select name="category" id="expense-category">${options(["Achat de marchandises", "Transport", "Loyer", "Électricité et internet", "Salaire", "Entretien et réparation", "Autre"], purchase ? "Achat de marchandises" : "Autre")}</select></label>${field("Libellé / motif", "label", purchase ? "Achat de marchandises / réapprovisionnement" : "", "text", 'required maxlength="300" placeholder="Ex. : achat de claviers, transport, fournitures…"')}${field("Montant payé (Ar)", "amount", "", "number", 'required min="0.01" max="999999999" step="0.01" inputmode="decimal"')}<label>Argent sorti depuis<select name="mode">${options(PAY, "Espèces")}</select></label>${field("Fournisseur / bénéficiaire (facultatif)", "beneficiary", "", "text", 'maxlength="200" list="expense-beneficiaries" placeholder="À qui le paiement a-t-il été remis ?"')}<datalist id="expense-beneficiaries">${db.contacts
        .filter((c) => c.kind === "fournisseur")
        .map((c) => `<option value="${esc(c.name)}"></option>`)
        .join(
          "",
        )}</datalist>${field("Référence / numéro de reçu (facultatif)", "reference", "", "text", 'maxlength="100"')}<label>Note (facultatif)<textarea name="note" maxlength="1000" rows="3" placeholder="Détails de l’achat ou de la dépense…"></textarea></label>`,
      "Enregistrer la dépense",
    ),
  );
}
function expenseHelp(category) {
  return category === "Achat de marchandises"
    ? "Enregistrez ici le paiement réel pour votre achat. Les articles reçus sont ajoutés séparément au stock via « Recevoir du stock », pour éviter un double mouvement."
    : "Enregistrez une somme réellement payée : elle apparaîtra dans les sorties du moyen de paiement choisi et dans l’historique de caisse.";
}
function expenseDetail(id) {
  const e = db.expenses.find((e) => e.id === id);
  if (!e) return;
  openModal(
    "Détail de la dépense",
    `<div class="form"><div class="totals"><div><span>Montant</span><strong>${money(e.amount)}</strong></div><div><span>Catégorie</span><strong>${esc(e.category)}</strong></div><div><span>Paiement</span><strong>${esc(e.mode)}</strong></div></div><div class="expense-details"><h3>${esc(e.label)}</h3><p><strong>Bénéficiaire :</strong> ${esc(e.beneficiary || "Non renseigné")}</p><p><strong>Référence :</strong> ${esc(e.reference || "Non renseignée")}</p><p><strong>Date :</strong> ${date(e.created_at)}</p><p><strong>Enregistré par :</strong> ${esc(e.actor_name)}</p>${e.note ? `<p class="invoice-note">${esc(e.note)}</p>` : ""}${e.voided ? `<div class="notice">Annulée : ${esc(e.void_reason)}<br>${date(e.voided_at)}</div>` : ""}</div>${!e.voided ? action("void-expense", "Annuler cette dépense", "", `data-id="${esc(id)}"`, "danger") : ""}</div>`,
  );
}

function contactForm() {
  openModal(
    "Nouveau contact",
    form(
      "contact-form",
      `<label>Type<select name="kind"><option value="client">Client</option>${stocker() ? '<option value="fournisseur">Fournisseur</option>' : ""}</select></label>${field("Nom", "name", "", "text", 'required maxlength="200"')}${field("Téléphone", "phone", "", "tel")}${field("Adresse", "address")}`,
    ),
  );
}
function teamUserForm() {
  if (!admin()) return;
  let draft = null;
  try {
    draft = JSON.parse(
      sessionStorage.getItem("atom-team-draft-" + db.me.id) || "null",
    );
  } catch {}
  openModal(
    "Créer un compte utilisateur",
    form(
      "team-create-form",
      `${field("Nom complet", "name", draft?.name || "", "text", 'required maxlength="100" autocomplete="name"')}${field("Adresse e-mail", "email", draft?.email || "", "email", 'required maxlength="254" autocomplete="off"')}<label>Rôle<select name="role">${Object.entries(
        roles,
      )
        .map(
          ([v, label]) =>
            `<option value="${v}" ${v === (draft?.role || "admin") ? "selected" : ""}>${label}</option>`,
        )
        .join(
          "",
        )}</select></label>${field(draft ? "Mot de passe initial de la tentative précédente" : "Mot de passe initial", "password", "", "password", 'required minlength="12" maxlength="128" autocomplete="new-password"')}${field("Confirmer le mot de passe", "confirm", "", "password", 'required minlength="12" maxlength="128" autocomplete="new-password"')}<label class="check"><input name="checked_email" type="checkbox" required>J’ai vérifié l’adresse et les droits à attribuer à cette personne.</label>${draft ? '<div class="notice">Une création précédente attend confirmation. Réutilisez les mêmes informations et le mot de passe initial pour reprendre.</div>' : ""}`,
      "Créer le compte",
    ),
  );
  const f = $("#team-create-form");
  f.dataset.request = draft?.request || crypto.randomUUID();
}
function roleHelp(role) {
  return role === "admin"
    ? "Administrateur : accès complet, finances, prix d’achat, paramètres et gestion des utilisateurs."
    : role === "gestionnaire"
      ? "Gestionnaire : entrées, sorties, inventaires, fournisseurs et ventes, sans coûts d’achat ni marges."
      : role === "livreur"
        ? "Livreur : uniquement ses livraisons assignées (statuts, report, annulation motivée, encaissement à la livraison)."
        : "Vendeur : catalogue, clients, ventes, livraison et encaissements, sans gestion interne du stock ni finances.";
}
async function createTeamAccount(f) {
  if (!admin()) throw new Error("Administrateur requis.");
  const name = f.elements.name.value.trim(),
    email = f.elements.email.value.trim().toLowerCase(),
    role = f.elements.role.value,
    password = f.elements.password.value;
  if (password !== f.elements.confirm.value)
    throw new Error("Les mots de passe ne correspondent pas.");
  if (
    password.length < 12 ||
    !/[a-z]/.test(password) ||
    !/[A-Z]/.test(password) ||
    !/[0-9]/.test(password)
  )
    throw new Error(
      "Utilisez 12 caractères minimum, avec majuscule, minuscule et chiffre.",
    );
  if (!f.elements.checked_email.checked)
    throw new Error("Confirmez l’adresse et les droits.");
  const draft = { name, email, role, request: f.dataset.request };
  const storageKey = "atom-team-draft-" + db.me.id;
  let previous;
  try {
    previous = JSON.parse(sessionStorage.getItem(storageKey) || "null");
  } catch {}
  if (
    previous &&
    ["name", "email", "role", "request"].some((k) => previous[k] !== draft[k])
  )
    throw new Error(
      "Reprenez la création en cours avec les informations initiales.",
    );
  sessionStorage.setItem(storageKey, JSON.stringify(draft));
  setBusy(true);
  try {
    const { data: auth, error: sessionError } = await client.auth.getSession();
    if (sessionError || !auth.session)
      throw new Error("Reconnectez-vous avant de créer un compte.");
    const { data, error } = await client.functions.invoke("team-admin", {
      body: { ...draft, password },
      headers: { Authorization: "Bearer " + auth.session.access_token },
    });
    if (error) {
      let detail;
      try {
        detail = await error.context?.json();
      } catch {}
      if (
        detail?.safeToEdit ||
        detail?.error?.includes("Cette adresse possède déjà un compte")
      )
        sessionStorage.removeItem(storageKey);
      throw new Error(
        detail?.error || error.message || "Création non confirmée. Réessayez.",
      );
    }
    if (!data?.success)
      throw new Error(data?.error || "Création non confirmée.");
    sessionStorage.removeItem(storageKey);
    f.reset();
    modal.close();
    modal.innerHTML = "";
    try {
      db = await fetchState();
      render();
    } catch {
      notify(
        "Compte créé. Synchronisation de l’équipe en attente.",
        true,
      );
      return;
    }
    notify("Compte " + email + " créé. Il peut maintenant se connecter.");
  } finally {
    setBusy(false);
  }
}
function profileForm(id) {
  const u = db.profiles.find((x) => x.id === id) || {
    id: "",
    name: "",
    role: "gestionnaire",
    active: true,
  };
  openModal(
    id ? "Modifier les autorisations" : "Autoriser un utilisateur",
    form(
      "profile-form",
      `${id ? `<input type="hidden" name="id" value="${esc(u.id)}"><div class="notice">${esc(u.email || u.name)}</div>` : field("UID du compte Supabase existant", "id", "", "text", `required pattern="[0-9a-fA-F-]{36}"`)}${field("Nom affiché", "name", u.name, "text", 'required maxlength="100"')}<label>Rôle<select name="role">${Object.entries(
        roles,
      )
        .map(
          ([v, l]) =>
            `<option value="${v}" ${u.role === v ? "selected" : ""}>${l}</option>`,
        )
        .join(
          "",
        )}</select></label><label class="check"><input type="checkbox" name="active" ${u.active ? "checked" : ""}>Compte autorisé</label>`,
    ),
  );
}
function download(name, content, type) {
  const a = document.createElement("a"),
    u = URL.createObjectURL(new Blob([content], { type }));
  a.href = u;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(u), 2000);
}
function csv(name, rows) {
  const text = rows
    .map((row) =>
      row
        .map((value) => {
          let cell = String(value ?? "");
          if (typeof value === "string" && /^\s*[=+@-]/.test(cell))
            cell = "'" + cell;
          return '"' + cell.replace(/"/g, '""') + '"';
        })
        .join(";"),
    )
    .join("\r\n");
  download(name, "\uFEFF" + text, "text/csv;charset=utf-8");
}
let reportRequest = 0;
async function reportLoad() {
  if (!admin()) return;
  const from = $("#report-from")?.value || reportFrom,
    to = $("#report-to")?.value || reportTo;
  if (!from || !to || from > to)
    throw new Error("Choisissez une période valide.");
  const request = ++reportRequest;
  const uid = session?.user.id;
  const { data, error } = await client.rpc("atom_report", { p_from: from, p_to: to });
  if (error) throw error;
  if (request !== reportRequest || session?.user.id !== uid) return;
  reportFrom = data.from;
  reportTo = data.to;
  reportData = data;
  document.querySelectorAll(".report-filters [data-draft]").forEach(el => delete el.dataset.draft);
  if (page === "finance" && $("#finance-results"))
    $("#finance-results").innerHTML = financeResults();
}
async function resizePhoto(file) {
  if (file.size > 8 * 1024 * 1024)
    throw new Error("Photo trop volumineuse (8 Mo maximum).");
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type))
    throw new Error("Choisissez une photo JPEG, PNG ou WebP.");
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 480 / Math.max(bitmap.width, bitmap.height));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(bitmap.width * scale));
  c.height = Math.max(1, Math.round(bitmap.height * scale));
  c.getContext("2d").drawImage(bitmap, 0, 0, c.width, c.height);
  bitmap.close();
  return c.toDataURL("image/jpeg", 0.72);
}
const clickActions = {
  'open-form-bing'(){const f=$('#product-form');if(!f)return;const q=topImageQuery({name:f.elements.name.value,category:f.elements.category.value,sku:f.elements.sku?.value||'',color:f.elements.color?.value||''},0);if(q.length<3)throw new Error('Indiquez un nom de produit.');window.open('https://www.bing.com/images/search?q='+encodeURIComponent(q),'_blank','noopener,noreferrer');},
  'fill-product-photos':()=>fillMissingPhotos(),
  'stop-product-photos'(){imageJob.stop=true;updateImageProgress();},
  'search-form-photo':()=>searchFormPhoto(),
  async 'auto-product-photo'(b){
    if(!admin()||imageJob.running||photoLoading.has(b.dataset.id))return;
    const p=getP(b.dataset.id);if(!p)return;
    const uid=session.user.id,previousRevision=Number(db.settings.revision),snapshot={...p};
    photoLoading.add(p.id);b.disabled=true;b.classList.add('is-loading');b.setAttribute('aria-busy','true');
    try{
      const variant=photoVariants.get(p.id)??(p.photo?1:0),found=await storeFoundPhoto({...snapshot,_variant:variant},p.id);
      if(uid!==session?.user.id)return;
      photoVariants.set(p.id,variant+1);
      const current=getP(p.id);if(current){current.photo=found.path;current.version=Math.max(current.version,snapshot.version+1);}
      const {data:signed,error:signError}=await client.storage.from('product-photos').createSignedUrl(found.path,3600);
      if(signError)throw signError;
      photoUrls.set(found.path,{url:signed.signedUrl,until:Date.now()+3300000});if(current)current.photo_url=signed.signedUrl;
      // Patch only the media in this card; do not rebuild the catalogue or reset focus/scroll.
      const card=[...document.querySelectorAll('.product-photo-card')].find(el=>el.querySelector('[data-action="auto-product-photo"]')?.dataset.id===p.id);
      const media=card?.querySelector('.product-top');
      if(media){let img=media.querySelector('img');if(!img){media.querySelector('svg')?.remove();img=document.createElement('img');img.alt='';img.width=240;img.height=150;img.decoding='async';media.prepend(img);}img.src=signed.signedUrl;}
      const {data:revision,error:revisionError}=await client.rpc('atom_revision');
      // Only acknowledge an isolated photo-only revision. Concurrent business changes still synchronize.
      if(!revisionError&&Number(db.settings.revision)===previousRevision&&Number(revision)===previousRevision+1)db.settings.revision=Number(revision);
      notify(found.exact?'Photo exacte du produit mise à jour.':'Aucune photo exacte du modèle trouvée : photo approximative appliquée.',!found.exact);
    }finally{
      photoLoading.delete(p.id);b.disabled=false;b.classList.remove('is-loading');b.removeAttribute('aria-busy');updateSyncStatus();setTimeout(applyEvents,0);
    }
  },
  async 'photo-credits'(){const {data,error}=await client.rpc('atom_photo_credits');if(error)throw error;openModal('Crédits photos',`<div class="form">${data.length?data.map(c=>`<div><strong>${esc(c.product)}</strong><p>${esc(c.author)} · ${esc(c.license)}</p>${/^https:\/\//.test(c.source)?`<a href="${esc(c.source)}" target="_blank" rel="noopener noreferrer">Source de la photo</a>`:''}</div>`).join(''):empty('Aucune photo issue de la recherche Internet.')}</div>`);},
  'pos-more'(){posLimit+=48;$('#pos-products').innerHTML=posProducts();},
  'pos-category'(b){posCategory=b.dataset.category;posLimit=48;$('#view').innerHTML=posView();},
  'pos-add'(b){const p=getP(b.dataset.id),line=cart.find(i=>i.id===p?.id);if(!p||!p.active||(line?.qty||0)+1>p.qty-p.reserved)throw new Error('Stock insuffisant.');if(line)line.qty++;else {if(cart.length>=100)throw new Error('100 références maximum par vente.');cart.push({id:p.id,qty:1,expected_price:p.sell});}updatePos();},
  'pos-remove'(b){cart=cart.filter(i=>i.id!==b.dataset.id);updatePos();$('#pos-cart [data-action=pos-checkout]')?.focus({preventScroll:true});},
  'pos-qty'(b){const i=cart.find(i=>i.id===b.dataset.id);if(i)posQuantity(i.id,i.qty+Number(b.dataset.step));},
  'pos-clear'(){cart=[];posCustomer=newPosCustomer();updatePos();},
  'pos-toggle'(){posCartOpen=!posCartOpen;$('.pos-page')?.classList.toggle('pos-cart-open',posCartOpen);updateMobileCartButton();if(posCartOpen)$('.pos-close')?.focus();else $('.pos-mobile-cart')?.focus();},
  'pos-checkout':()=>checkoutForm(),
  'more-products'() { productLimit+=60; $('#products-results').innerHTML=productResults(); $('#products-results .product:nth-child('+Math.max(1,productLimit-59)+')')?.focus({preventScroll:true}); },
  'more-contacts'() { contactLimit+=100; $('#contacts-results').innerHTML=contactResults(db.contacts.filter(c=>`${c.name} ${c.phone}`.toLowerCase().includes(query.toLowerCase()))); },
  'profit-load': () => loadProfit(),
  'export-profits': () => exportProfits(),
  'profit-expand'() { profitExpanded=!profitExpanded; $('#profit-product-results').innerHTML=profitProductRows(); },
  'toggle-theme'() {
    const dark = document.documentElement.dataset.theme !== 'dark';
    const theme = dark ? 'dark' : 'light';
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    try { localStorage.setItem('atom-appearance', theme); } catch {}
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#121813' : '#172019');
    document.querySelectorAll('[data-action="toggle-theme"]').forEach(b => {
      b.setAttribute('aria-pressed',String(dark)); b.setAttribute('aria-label',`Passer en mode ${dark?'clair':'sombre'}`);
      b.innerHTML = ic(dark?'sun':'moon');
    });
  },
  async 'reset-sales'() {
    ++salesRequest;
    clearTimeout(salesTimer); query = salesFrom = salesTo = ''; orderStatus='all'; orderOffset=0; salesData=null;
    $('#view').innerHTML=views.orders(); await loadSales();
  },
  async 'export-sales'() {
    if (page !== 'orders') return;
    const filterForm = $("#sales-filter");
    if (filterForm && (filterForm.elements.q.value.trim() !== query || filterForm.elements.from.value !== salesFrom || filterForm.elements.to.value !== salesTo)) await forms["sales-filter"](filterForm);
    if (salesError) throw new Error(salesError);
    const uid=session?.user.id, filters={query,status:orderStatus,from:salesFrom,to:salesTo};
    const rows=[]; let offset=0, revision=null;
    setBusy(true);
    try {
      do {
        const data=await salesRpc(offset,filters);
        if (uid!==session?.user.id) throw new Error('Session modifiée.');
        if (revision!==null && revision!==data.revision) throw new Error('Les ventes ont changé pendant l’export. Relancez l’export.');
        revision=data.revision; rows.push(...data.orders); offset+=data.orders.length;
        if (offset>=data.count) break;
        if (!data.orders.length) throw new Error('Export interrompu. Réessayez.');
      } while (true);
      csv('ATOM-Store-ventes-'+today()+'.csv', [['Facture','Date','Client','Téléphone','Vendeur','Livraison','Sous-total','Remise','Livraison (Ar)','Total (Ar)','Reçu net (Ar)','Reste (Ar)'],...rows.map(o=>[no(o),date(o.created_at),o.client,o.phone,o.actor_name,o.fulfillment,o.subtotal,o.discount,o.delivery,o.total,o.paid,o.fulfillment==='cancelled'?0:Math.max(0,o.total-o.paid)])]);
    } finally { setBusy(false); setTimeout(applyEvents,0); }
  },
  "toggle-password"(b) {
    const input = b.closest(".password-field").querySelector("input");
    const visible = input.type === "password";
    input.type = visible ? "text" : "password";
    b.setAttribute("aria-pressed", String(visible));
    b.setAttribute(
      "aria-label",
      visible ? "Masquer le mot de passe" : "Afficher le mot de passe",
    );
  },
  "create-team-user": () => teamUserForm(),
  "order-filter"(b) {
    clearTimeout(salesTimer);
    orderStatus = b.dataset.status; orderOffset = 0; salesData = null;
    $("#view").innerHTML = views.orders();
    document.querySelector(`[data-action="order-filter"][data-status="${orderStatus}"]`)?.focus();
    void loadSales();
  },
  "activate-owner"() {
    openModal(
      "Activer mon accès administrateur",
      form(
        "owner-activation",
        `${field("E-mail administrateur", "email", "contact.velorasolution@gmail.com", "email", 'required readonly autocomplete="username"')}${field("Choisissez votre mot de passe", "password", "", "password", 'required minlength="10" autocomplete="new-password"')}${field("Confirmez le mot de passe", "confirm", "", "password", 'required minlength="10" autocomplete="new-password"')}`,
        "Créer mon accès",
      ),
    );
  },
  alerts() {
    const low = courier() ? [] : activeProducts().filter((p) => p.qty - p.reserved <= p.minimum);
    const reminders = deliveryReminders();
    openModal(
      courier() ? "Rappels" : "Alertes et rappels",
      `${reminders.length ? `<h3 class="d-modal-title">Livraisons</h3><div class="d-reminders">${reminders.map(([kind, text, tab]) => `<button type="button" class="d-reminder ${kind}" data-action="reminder-go" data-tab="${tab}">${ic(kind === "bad" ? "bell" : "calendar")}<span>${esc(text)}</span>${ic("chevronRight")}</button>`).join("")}</div>` : ""}${courier() ? (reminders.length ? "" : empty("Aucun rappel.")) : `<h3 class="d-modal-title">Stock</h3>`}${courier() ? "" : `<div class="alert-list">${low.length ? low.map((p) => `<div class="list-row"><div><strong>${esc(p.name)}</strong><small>Seuil : ${p.minimum} · Disponible : ${p.qty - p.reserved}</small></div>${action("product-detail", "Voir", "arrow", `data-id="${esc(p.id)}"`)}</div>`).join("") : empty("Aucune alerte de stock.")}</div>`}`,
    );
  },
  async "reminder-go"(b) {
    modal.close();
    if (courier()) { courierTab = b.dataset.tab === "done" ? "done" : "todo"; await clickActions.nav({ dataset: { page: "courier" } }); return; }
    if (b.dataset.tab) deliveryTab = b.dataset.tab;
    await clickActions.nav({ dataset: { page: "deliveries" } });
  },
  close: () => closeModal(),
  async nav(b) {
    clearTimeout(salesTimer);
    ++salesRequest;
    const next = b.dataset.page;
    if (!navigation.some((n) => n[0] === next && navAllowed(n))) return;
    page = next;
    if (next === "profits") { profitData=null; profitError=""; }
    if (next === "dashboard" && profitPeriod === "custom") { profitPeriod="month"; profitData=null; }
    query = "";
    productLimit=60;contactLimit=100;
    filter = "all";
    if (next === "orders") {
      orderOffset = 0;
      salesData = null;
      salesFrom = salesTo = "";
      orderStatus = "all";
    }
    if (next === "movements") movementOffset = 0;
    render();
    scrollPageTop();
    if (['deliveries','courier','online'].includes(next)) await loadBoard();
    else if (next === 'movements') await refresh();
    else if (next === 'orders') await loadSales();
    else if (next === 'cancelled') await loadAudit();
    else if (['dashboard','profits'].includes(next) && admin()) await loadProfit();
    $("#main-content")?.focus({ preventScroll: true });
    if (next === "finance" && db && page === "finance") {
      try {
        await reportLoad();
      } catch (e) {
        notify(errorText(e), true);
      }
    }
  },
  refresh: async () => { await refresh(); startEvents(); },
  async logout() {
    if (
      pending &&
      !confirm(
        "Une opération attend confirmation. Reprenez-la avant de partir si possible. Se déconnecter quand même ?",
      )
    )
      return;
    const { error } = await client.auth.signOut();
    if (error) throw error;
    session = null;
    db = null;
    pending = null;
    modal.close();
    loginView();
  },
  "toggle-sales-menu"(b) {
    salesMenuOpen = !b.closest(".rx-group").classList.contains("open");
    b.closest(".rx-group").classList.toggle("open", salesMenuOpen);
    b.setAttribute("aria-expanded", salesMenuOpen);
  },
  "toggle-sidebar"(b) {
    sidebarCollapsed = !sidebarCollapsed;
    try { localStorage.setItem("atom-sidebar-collapsed", sidebarCollapsed ? "1" : "0"); } catch {}
    $(".rx-layout")?.classList.toggle("rx-collapsed", sidebarCollapsed);
    b.setAttribute("aria-pressed", sidebarCollapsed);
    b.title = sidebarCollapsed ? "Déplier le menu" : "Réduire le menu";
  },
  "hide-promo"() {
    promoHidden = true;
    try { sessionStorage.setItem("atom-promo-hidden", "1"); } catch {}
    $(".rx-promo")?.remove();
  },
  "chart-mode"(b) {
    dashboardChartMode = b.dataset.mode;
    $("#view").innerHTML = views.dashboard();
  },
  more() {
    openModal(
      "Votre espace",
      `<div class="more-menu">${navigation
        .filter(navAllowed)
        .filter((n) => !["dashboard", "products", "orders"].includes(n[0]))
        .map((n) => action("more-nav", n[1], n[2], `data-page="${n[0]}"`))
        .join("")}</div>`,
    );
  },
  async "more-nav"(b) {
    modal.close();
    await clickActions.nav(b);
  },
  "new-product": () => productForm(),
  "edit-product": (b) => productForm(b.dataset.id),
  "product-detail": (b) => productDetail(b.dataset.id),
  "stock-start": (b) => stockForm(null, b.dataset.kind),
  stock: (b) => stockForm(b.dataset.id, b.dataset.kind),
  archive(b) {
    const p = getP(b.dataset.id);
    openModal(
      p.active ? "Archiver le produit" : "Réactiver le produit",
      form(
        "archive-form",
        `<input type="hidden" name="id" value="${esc(p.id)}"><p class="record-meta">${esc(p.name)}</p>`,
        "Confirmer",
      ),
    );
  },
  "new-sale": () => clickActions.nav({dataset:{page:"pos"}}),
  "cart-add"() {
    const id = $("#sale-product").value,
      p = getP(id);
    if (!p) return;
    const line = cart.find((i) => i.id === id);
    if ((line?.qty || 0) + 1 > p.qty - p.reserved)
      throw new Error("Stock disponible insuffisant.");
    if (line) line.qty++;
    else cart.push({ id, qty: 1, expected_price: p.sell });
    drawCart();
  },
  "cart-remove"(b) {
    cart = cart.filter((i) => i.id !== b.dataset.id);
    drawCart();
  },
  "pay-full"() {
    const total = saleTotal();
    $("#sale-form").elements.paid.value = Math.max(0, total);
  },
  "order-detail": async (b) => { await loadOrder(b.dataset.id); orderDetail(b.dataset.id); },
  payment: (b) => paymentForm(b.dataset.id),
  deliver(b) {
    const o = getO(b.dataset.id);
    openModal(
      "Confirmer la livraison",
      form(
        "deliver-form",
        `<input type="hidden" name="id" value="${esc(o.id)}"><p class="record-meta">${esc(no(o))} · ${esc(o.client)}</p>${field("Montant encaissé à la livraison (Ar)","amount",Math.max(0,o.total-o.paid),"number",`required min="0" max="${Math.max(0,o.total-o.paid)}" step="0.01"`)}<label>Mode de paiement<select name="mode">${options(PAY,"Espèces")}</select></label>${field("Référence paiement","reference")}`,
        "Produits livrés",
      ),
    );
  },
  "cancel-order": (b) => cancelRefundForm(b.dataset.id),
  invoice: (b) => clickActions.print(b),
  async print(b) {
    const o = await loadOrder(b.dataset.id);
    await resolveCompanyLogo(o.company || db.settings);
    $('#print-root').innerHTML = invoiceHtml(o);
    document.body.classList.remove('ticket');
    let style = $('#print-size');
    if (!style) { style = document.createElement('style'); style.id='print-size'; document.head.append(style); }
    style.textContent = '@media print{@page{size:A5 portrait;margin:8mm}}';
    await document.fonts.ready;
    await Promise.all([...$('#print-root').querySelectorAll('img')].map(img => img.decode()));
    window.print();
  },

  async paginate(b) {
    if (b.disabled) return;
    if (b.dataset.type === "deliveries") {deliveryOffset=Number(b.dataset.offset);await loadDeliveries();scrollPageTop();return;}
    if (b.dataset.type === "orders") { clearTimeout(salesTimer); orderOffset = Number(b.dataset.offset); await loadSales(); scrollPageTop(); return; }
    query = "";
    movementOffset = Number(b.dataset.offset);
    await refresh();
    scrollPageTop();
  },
  "new-contact": () => contactForm(),
  expense: () => expenseForm(),
  "expense-purchase": () => expenseForm(true),
  "expense-detail": (b) => expenseDetail(b.dataset.id),
  "void-expense"(b) {
    openModal(
      "Annuler une dépense",
      form(
        "void-expense-form",
        `<input type="hidden" name="id" value="${esc(b.dataset.id)}">${field("Motif de correction", "reason", "", "text", 'required minlength="3" maxlength="300"')}`,
        "Confirmer",
      ),
    );
  },
  "new-profile": () => profileForm(),
  "edit-profile": (b) => profileForm(b.dataset.id),
  "report-load": () => reportLoad(),
  "export-products"() {
    csv("atom-stock-" + today() + ".csv", [
      [
        ...[
          "Référence",
          "Produit",
          "Catégorie",
          "Emplacement",
          "Série",
          "Physique",
          "Réservé",
          "Disponible",
          "Seuil",
          "Prix vente",
        ],
        ...(admin() ? ["Coût moyen"] : []),
      ],
      ...db.products.map((p) => [
        p.sku,
        p.name,
        p.category,
        p.location,
        p.serial,
        p.qty,
        p.reserved,
        p.qty - p.reserved,
        p.minimum,
        p.sell,
        ...(admin() ? [p.buy] : []),
      ]),
    ]);
  },
  async "export-finance"() {
    if (!reportData || document.querySelector(".report-filters [data-draft]")) await reportLoad();
    csv("atom-flux-" + reportFrom + "-" + reportTo + ".csv", [
      [
        "Type",
        "Date",
        "Libellé / facture",
        "Moyen",
        "Montant",
        "Catégorie",
        "Bénéficiaire",
        "Référence / reçu",
        "Note",
      ],
      ...reportData.payments
        .filter(
          (p) =>
            dayOf(p.created_at) >= reportFrom &&
            dayOf(p.created_at) <= reportTo,
        )
        .map((p) => [
          "Paiement",
          date(p.created_at),
          p.order_id,
          p.mode,
          p.amount,
          "",
          "",
          "",
          "",
        ]),
      ...reportData.expenses
        .filter(
          (e) =>
            dayOf(e.created_at) >= reportFrom &&
            dayOf(e.created_at) <= reportTo,
        )
        .map((e) => [
          "Dépense",
          date(e.created_at),
          e.label,
          e.mode,
          -Number(e.amount),
          e.category,
          e.beneficiary,
          e.reference,
          e.note,
        ]),
      ...reportData.expenses
        .filter(
          (e) =>
            e.voided &&
            e.voided_at &&
            dayOf(e.voided_at) >= reportFrom &&
            dayOf(e.voided_at) <= reportTo,
        )
        .map((e) => [
          "Correction dépense",
          date(e.voided_at),
          e.label,
          e.mode,
          Number(e.amount),
          e.category,
          e.beneficiary,
          e.reference,
          e.void_reason,
        ]),
    ]);
  },
  async backup() {
    const d = await fetchState(true);
    download(
      "atom-stock-v1-" + today() + ".json",
      JSON.stringify(d, null, 2),
      "application/json",
    );
    notify("Export complet téléchargé.");
  },
  import() {
    openModal(
      "Importer la sauvegarde historique",
      form(
        "import-form",
        `<div class="notice">Import initial uniquement, dans une base métier vide. Les anciens comptes et mots de passe ne sont pas importés. Les quantités actuelles sont conservées sans rejouer les ventes.</div><label>Fichier JSON de l’ancien HTML<input type="file" name="backup" accept=".json,application/json" required></label><label class="check"><input type="checkbox" name="ack" required>J’accepte l’hypothèse de migration : commandes historiques non annulées considérées livrées ; frais inclus dans les paiements totaux. Je contrôlerai les sommes encore détenues par les livreurs.</label>`,
        "Importer les données",
      ),
    );
  },
  async retry() {
    if (!pending) return;
    await save(pending.action, pending.payload);
  },
};
const forms = {
  'pos-customer-form':()=>checkoutForm(),
  async 'delivery-filter'(f){deliveryQuery=f.elements.q.value.trim();deliveryStatus=f.elements.status.value;deliveryOffset=0;await loadDeliveries();},
  async 'pos-checkout-form'(f){
    if(!cart.length)throw new Error('Panier vide.');
    checkoutTotal();
    const d=Object.fromEntries(new FormData(f));
    if(d.mode==='on_delivery')d.mode='Espèces';
    for(const i of cart)if(!Number.isInteger(i.qty)||i.qty<1)throw new Error('Quantité invalide.');
    d.items=cart.map(i=>({...i}));d.delivered=d.distribution==='pickup';
    if(d.payment_timing==='on_delivery'){d.distribution='delivery';d.delivered=false;d.paid=0;}
    if(d.distribution==='delivery'&&(!d.address.trim()||!d.phone.trim()||!d.client.trim()||!d.scheduled_at))throw new Error('Client, téléphone, adresse et horaire requis.');
    d.scheduled_at=d.distribution==='delivery'?d.scheduled_at+':00+03:00':null;
    const total=checkoutTotal();if(total<0||Number(d.paid)>total)throw new Error('Montants invalides.');
    await save('sale',d,async result=>{
      cart=[];posCartOpen=false;posCustomer=newPosCustomer();
      if(d.distribution==='delivery'){page='deliveries';deliveryTab='all';await loadBoard(false);render();notify('Commande ajoutée aux livraisons.');}
      else {page='pos';render();notify('Vente enregistrée.');await clickActions.print({dataset:{id:result.id}});}
    });
  },
  async 'profit-range'(f) {
    const from=f.elements.from.value,to=f.elements.to.value;
    if(!from||!to||from>to) throw new Error('Choisissez une période valide.');
    profitFrom=from; profitTo=to; profitPeriod='custom'; profitData=null;
    await loadProfit();
  },
  async 'sales-filter'(f) {
    clearTimeout(salesTimer);
    const from=f.elements.from.value,to=f.elements.to.value;
    if (from && to && from>to) throw new Error('Choisissez une période valide.');
    query=f.elements.q.value.trim(); salesFrom=from; salesTo=to; orderOffset=0; salesData=null;
    await loadSales();
  },
  "team-create-form": (f) => createTeamAccount(f),
  async "owner-activation"(f) {
    if (f.elements.password.value !== f.elements.confirm.value)
      throw new Error("Les mots de passe ne correspondent pas.");
    const { data, error } = await client.auth.signUp({
      email: "contact.velorasolution@gmail.com",
      password: f.elements.password.value,
      options: { emailRedirectTo: location.origin },
    });
    if (error) throw error;
    if (data.session) {
      session = data.session;
      loadPending();
      modal.close();
      await refresh();
    } else {
      openModal(
        "Confirmez votre adresse e-mail",
        `<div class="help-text"><p>Consultez la boîte <strong>contact.velorasolution@gmail.com</strong> et cliquez sur le lien de confirmation Supabase.</p><p>Revenez ensuite sur cette application et connectez-vous avec le mot de passe que vous venez de choisir. Si le lien de confirmation ouvre une page indisponible, votre adresse peut tout de même être confirmée : revenez ici pour vous connecter.</p></div><div class="modal-actions">${action("close", "Retour à la connexion", "", "", "primary")}</div>`,
      );
    }
  },
  "global-search"(f) {
    page = "products";
    query = f.elements.q.value.trim();
    filter = "all";
    render();
    scrollPageTop();
  },
  async login(f) {
    const { error } = await client.auth.signInWithPassword({
      email: f.elements.email.value.trim(),
      password: f.elements.password.value,
    });
    if (error) throw error;
    const { data } = await client.auth.getSession();
    session = data.session;
    loadPending();
    await refresh();
    startEvents();
  },
  async "product-form"(f) {
    const d = Object.fromEntries(new FormData(f));
    if (d.image instanceof File && d.image.size && !d.remove_photo) {
      const fingerprint = [
        d.image.name,
        d.image.size,
        d.image.lastModified,
      ].join(":");
      if (pending && !f.dataset.photoPath)
        throw new Error("Reprenez d’abord l’opération en attente.");
      if (f.dataset.photoFile !== fingerprint || !f.dataset.photoPath) {
        f.dataset.photoPath = await uploadPhoto(await resizePhoto(d.image));
        f.dataset.photoFile = fingerprint;
      }
      d.photo = f.dataset.photoPath;
      f.elements.photo.value = d.photo;
    }
    if (d.remove_photo) d.photo = "";
    if(!d.photo && !d.remove_photo && d.auto_photo && !(d.image instanceof File && d.image.size)) {
      try { const found=await storeFoundPhoto({name:d.name,category:d.category,sku:d.sku,color:d.color||''},null,true);d.photo=found.path;f.elements.photo.value=d.photo; }
      catch(e){notify('Produit enregistré sans photo automatique : '+errorText(e),true);}
    }
    delete d.auto_photo;
    delete d.image;
    delete d.remove_photo;
    await save("product", d);
  },
  async "stock-form"(f) {
    const d = Object.fromEntries(new FormData(f));
    if (!d.id) throw new Error("Choisissez un produit.");
    await save("stock", d);
  },
  async "sale-form"(f) {
    if (!cart.length) throw new Error("Ajoutez au moins un produit.");
    for (const i of cart) {
      if (!Number.isInteger(i.qty) || i.qty < 1)
        throw new Error("Quantité invalide.");
    }
    const d = Object.fromEntries(new FormData(f));
    d.items = cart.map((i) => ({ ...i }));
    d.delivered = f.elements.delivered.checked;
    orderOffset = 0;
    await save("sale", d, async () => {
      cart = [];
      page = "orders";
      query = salesFrom = salesTo = ""; orderStatus = "all";
      await loadSales(false);
      render();
      notify("Vente enregistrée. Retrouvez-la dans Ventes.");
    });
  },
  "payment-form": (f) => save("payment", Object.fromEntries(new FormData(f))),
  "deliver-form": (f) => save("deliver", Object.fromEntries(new FormData(f))),
  "cancel-form"(f) {
    const d = Object.fromEntries(new FormData(f));
    d.confirmed = f.elements.confirmed.checked;
    if (!d.category) throw new Error("Choisissez le motif d’annulation.");
    if ((d.reason || "").trim().length < 3) throw new Error("Le détail du motif est obligatoire.");
    if (d.refund !== undefined && (Number(d.refund) < 0 || Number(d.refund) > Number(f.elements.refund.max))) throw new Error("Montant remboursé invalide.");
    return save("cancel", d, async () => { notify("Commande annulée" + (Number(d.refund) > 0 ? " et remboursement enregistré." : ".")); if (page === "cancelled") await loadAudit(); });
  },
  "archive-form": (f) => save("archive", Object.fromEntries(new FormData(f))),
  "contact-form": (f) => save("contact", Object.fromEntries(new FormData(f))),
  "expense-form": (f) =>
    save("expense", Object.fromEntries(new FormData(f)), expenseSaved),
  "void-expense-form": (f) =>
    save("void_expense", Object.fromEntries(new FormData(f)), expenseSaved),
  async "settings-form"(f) {
    const values = Object.fromEntries(new FormData(f));
    let logo = db.settings.documents?.logo || '';
    const logoFields = [['logo_file','logo'],['logo_dark_file','logo_dark']];
    const documents = {logo,logo_dark:db.settings.documents?.logo_dark || ''};
    if(values.remove_logo) { documents.logo=''; documents.logo_dark=''; }
    for(const [input,key] of logoFields) {
      const file=values[input];
      if(values.remove_logo || !(file instanceof File) || !file.size)continue;
      if(pending && !f.dataset[key])throw new Error('Reprenez d’abord l’opération en attente.');
      const fingerprint=[file.name,file.size,file.lastModified,!!values.remove_background].join(':');
      if(f.dataset[key+'File']!==fingerprint || !f.dataset[key]) {
        const {prepareLogo}=await import('./logo.js');
        const blob=await prepareLogo(file,!!values.remove_background);
        const path='brand/'+crypto.randomUUID()+'.png';
        const {error}=await client.storage.from('brand-assets').upload(path,blob,{contentType:'image/png',upsert:false,cacheControl:'31536000'});
        if(error)throw error;
        f.dataset[key]=path;f.dataset[key+'File']=fingerprint;
      }
      documents[key]=f.dataset[key];
    }
    for (const key of ['app_name','company_name','email','website','registration','header','footer','note','payment_terms','payment_details','delivery_terms','warranty_terms']) documents[key] = String(values[key] || '').trim();
    return save('settings',{shop:values.shop,phone:values.phone,address:values.address,documents});
  },
  "profile-form"(f) {
    const d = Object.fromEntries(new FormData(f));
    d.active = f.elements.active.checked;
    return save("profile", d);
  },
  async "import-form"(f) {
    if (!f.elements.ack.checked)
      throw new Error("Confirmez les règles de migration.");
    const file = f.elements.backup.files[0];
    if (!file || file.size > 8 * 1024 * 1024)
      throw new Error("Fichier manquant ou supérieur à 8 Mo.");
    let d;
    try {
      d = JSON.parse(await file.text());
    } catch {
      throw new Error("Le fichier JSON est invalide.");
    }
    if (
      !Array.isArray(d.products) ||
      !Array.isArray(d.orders) ||
      !Array.isArray(d.expenses)
    )
      throw new Error("Sauvegarde historique invalide.");
    delete d.users;
    await save("import", { data: d });
  },
  async "password-form"(f) {
    if (f.elements.password.value !== f.elements.confirm.value)
      throw new Error("Les nouveaux mots de passe ne correspondent pas.");
    const { error: authError } = await client.auth.signInWithPassword({
      email: session.user.email,
      password: f.elements.current.value,
    });
    if (authError) throw authError;
    const { error } = await client.auth.updateUser({
      password: f.elements.password.value,
    });
    if (error) throw error;
    f.reset();
    dirtyForms.delete(f);
    notify("Mot de passe modifié.");
  },
};
Object.assign(clickActions, deliveryClicks);
Object.assign(forms, deliveryForms);
document.addEventListener("click", (e) => {
  for (const m of document.querySelectorAll("details.d-menu[open]"))
    if (!m.contains(e.target) || e.target.closest(".d-menu-list .btn")) m.open = false;
});
document.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-action]");
  if (!b || b.disabled || busy) return;
  try {
    await clickActions[b.dataset.action]?.(b);
  } catch (err) {
    const el = modal.open ? $(".modal-error", modal) : null;
    if (el) { el.textContent = errorText(err); el.tabIndex = -1; el.focus(); }
    else notify(errorText(err), true);
  }
});
document.addEventListener("submit", async (e) => {
  const handler = forms[e.target.getAttribute('id')];
  if (!handler) return;
  e.preventDefault();
  if (busy || e.target.dataset.submitting) return;
  const f = e.target;
  f.dataset.submitting = "1";
  const submit = f.querySelector("button[type=submit]");
  if (submit) submit.disabled = true;
  try {
    await handler(f);
  } catch (err) {
    const el = $(".modal-error", f);
    if (el) { el.textContent = errorText(err); el.tabIndex = -1; el.focus(); }
    else notify(errorText(err), true);
  } finally {
    delete f.dataset.submitting;
    if (submit) submit.disabled = false;
  }
});
document.addEventListener("input", (e) => {
  const t = e.target;
  if(t.closest('#pos-customer-form'))capturePosCustomer(t.closest('form'));
  if(t.id==='pos-search'){posQuery=t.value;posLimit=48;$('#pos-products').innerHTML=posProducts();}
  if(t.dataset.feeLabel!==undefined){onlineFees[Number(t.dataset.feeLabel)].label=t.value;}
  if(t.dataset.feeAmount!==undefined||t.dataset.onlineDiscount!==undefined){if(t.dataset.feeAmount!==undefined)onlineFees[Number(t.dataset.feeAmount)].amount=t.value;else onlineDiscount.value=t.value;const el=$('#online-totals');if(el)el.outerHTML=onlineTotalsHtml();}
  if(t.id==='audit-search'){auditQuery=t.value;const ui=keepUi();$('#view').innerHTML=views.cancelled();restoreUi(ui);}
  if(t.id==='online-search'){onlineQuery=t.value;onlineLimit=48;$('#online-products').innerHTML=onlineProducts();}
  if(t.id==='delivery-search'){deliverySearch=t.value;const pos=t.selectionStart;$('#view').innerHTML=views.deliveries();const n=$('#delivery-search');if(n){n.focus();n.setSelectionRange(pos,pos);}}
  if(t.closest('#online-order-form'))captureOnline();
  if(t.closest('#pos-checkout-form')){if(t.name==='paid')t.closest('form').dataset.partial='1';if(['discount','delivery'].includes(t.name))checkoutTotal(true);}
  if (t.id === "profit-product-search") { profitSearch=t.value; profitExpanded=false; $("#profit-product-results").innerHTML=profitProductRows(); }
  if (t.id === "search-products") {
    query = t.value; productLimit=60;
    $("#products-results").innerHTML = productResults();
  }
  if (t.id === "search-orders") {
    query = t.value; orderOffset = 0;
    clearTimeout(salesTimer);
    ++salesRequest;
    salesData = null;
    $("#orders-results").innerHTML = orderResults();
    salesTimer = setTimeout(() => loadSales(), 300);
  }
  if (t.id === "search-movements") {
    query = t.value;
    $("#movements-results").innerHTML = movementResults();
  }
  if (t.id === "search-contacts") {
    query = t.value; contactLimit=100;
    $("#contacts-results").innerHTML = contactResults(
      db.contacts.filter((c) =>
        `${c.name} ${c.phone}`.toLowerCase().includes(query.toLowerCase()),
      ),
    );
  }
  if (t.id === "sale-search")
    $("#sale-product").innerHTML =
      '<option value="">Choisir…</option>' + saleOptions(t.value);
  if (t.dataset.cartId) {
    const i = cart.find((i) => i.id === t.dataset.cartId);
    if (i) i.qty = Number(t.value);
    saleTotal();
  }
  if (t.closest("#sale-form") && ["delivery", "discount"].includes(t.name))
    saleTotal();
});
document.addEventListener("change", (e) => {
  const t = e.target;
  if (['profit-period','dashboard-profit-period','profit-curve-period','profit-bars-period'].includes(t.id)) {
    profitPeriod=t.value; profitData=null; profitError='';
    if(page==='profits') $('#view').innerHTML=profitsView();
    else $('#dashboard-profit').innerHTML=dashboardProfitBody();
    void loadProfit();
  }
  if(t.id==='profit-product-sort') { profitSort=t.value; $('#profit-product-results').innerHTML=profitProductRows(); }
  if(t.dataset.onlineQty){captureOnline();const i=onlineCart.find(x=>x.id===t.dataset.onlineQty),p=getP(t.dataset.onlineQty),q=Number(t.value);if(i&&p){if(Number.isInteger(q)&&q>=1&&q<=p.qty-p.reserved)i.qty=q;else notify('Quantité invalide ou stock disponible insuffisant.',true);}updateOnline();}
  if(t.dataset.onlineDiscountType!==undefined){onlineDiscount.type=t.value;const el=$('#online-totals');if(el)el.outerHTML=onlineTotalsHtml();}
  if(t.closest('#online-order-form')&&['parcel','payment','region'].includes(t.name)){captureOnline();if(t.name==='parcel'&&onlineCustomer.parcel==='no')onlineCustomer.region='';refreshOnlineModal();}
  if(t.dataset.posQty){try{posQuantity(t.dataset.posQty,Number(t.value));}catch(e){notify(errorText(e),true);updatePos();}}
  if(t.closest('#pos-customer-form')){
    const f=t.closest('form');capturePosCustomer(f);
    if(t.name==='client'){const c=db.contacts.find(c=>c.kind==='client'&&c.name===t.value);if(c){posCustomer.phone=c.phone||'';posCustomer.address=c.address||'';f.elements.phone.value=posCustomer.phone;if(f.elements.address)f.elements.address.value=posCustomer.address;}}
    if(t.name==='distribution'){if(posCustomer.distribution==='pickup')posCustomer.delivery='0';updatePos();$('#pos-customer-form select[name=distribution]')?.focus({preventScroll:true});}
  }
  if(t.closest('#pos-checkout-form'))checkoutTotal(true);
  if (t.id === "stock-filter") {
    filter = t.value;
    $("#products-results").innerHTML = productResults();
  }
  if (t.name === "discount_type") saleTotal();
  if (["dashboard-period", "dashboard-period-cost"].includes(t.id)) {
    dashboardPeriod = t.value;
    $("#view").innerHTML = views.dashboard();
  }
  if (t.id === "expense-category")
    $("#expense-help")?.replaceChildren(document.createTextNode(expenseHelp(t.value)));
  if (t.closest("#team-create-form") && t.name === "role")
    $("#team-role-help")?.replaceChildren(document.createTextNode(roleHelp(t.value)));
  if (t.id === "stock-product") {
    const p = getP(t.value),
      f = t.closest("form");
    f.elements.version.value = p?.version || "";
    if (f.elements.kind.value === "inventory")
      f.elements.qty.value = p?.qty || 0;
    if (f.elements.unit_cost) f.elements.unit_cost.value = p?.buy ?? "";
  }
  if (t.name === "client") {
    const c = db?.contacts.find(
        (c) => c.kind === "client" && c.name === t.value,
      ),
      f = t.closest("form");
    if (c && f?.getAttribute('id') === "sale-form") {
      f.elements.phone.value = c.phone;
      f.elements.address.value = c.address;
    }
  }
});
modal.addEventListener("cancel", (e) => {
  if (busy) e.preventDefault();
});
window.addEventListener("afterprint", () => {
  document.body.classList.remove("ticket");
  $("#print-root").innerHTML = "";
});
// Fetch-based SSE keeps the bearer token in headers, never in URLs/history.
let eventAbort = null, eventTimer, eventGeneration = 0, eventDelay = 1000;
let eventRevision = null, eventDay = null, eventConnected = false, applyingEvents = false;
const dirtyForms = new WeakSet();
function updateSyncStatus() {
  const waiting = eventRevision !== null && (eventRevision > db?.settings.revision || (eventDay && eventDay !== db?.server_day));
  const label = !navigator.onLine ? 'Hors connexion' : syncError ? 'Synchronisation interrompue. Reconnexion automatique…' : waiting ? 'Modifications en attente de fin de saisie' : '';
  const el = $('.sync'), mobile = $('.live-status');
  if (el) { el.hidden = !label; const text = $('span', el); if (text && text.textContent !== label) text.textContent = label; }
  if (mobile) { mobile.hidden = !label; if (mobile.textContent !== label) mobile.textContent = label; }
}

function hasOpenDraft() {
  return modal.open || busy || imageJob.running || photoLoading.size>0 || !!document.querySelector(".report-filters [data-draft]") || !!document.querySelector('details.d-menu[open]') || (!!document.activeElement?.closest('input,textarea,select,form') && !document.activeElement.matches('input[type=search][id]:not(form *)')) || [...document.forms].some(f => dirtyForms.has(f));
}
async function applyEvents() {
  updateSyncStatus();
  if (applyingEvents || refreshing || !session || !db || hasOpenDraft() || document.visibilityState !== 'visible' || !navigator.onLine || eventRevision === null || (eventRevision <= db.settings.revision && (!eventDay || eventDay === db.server_day))) return;
  applyingEvents = true;
  try {
    // Preserve the focused keyboard control when replacing a view.
    const active = document.activeElement;
    const focusKey = active?.dataset?.action ? { action: active.dataset.action, page: active.dataset.page, id: active.dataset.id } : null;
    await refresh();
    if (db && page === 'finance') await reportLoad();
    if (focusKey && !modal.open) {
      const candidate = [...document.querySelectorAll('[data-action]')].find(el => el.dataset.action === focusKey.action && el.dataset.page === focusKey.page && el.dataset.id === focusKey.id);
      candidate?.focus({ preventScroll: true });
    }
  } catch { syncError = true; }
  finally {
    applyingEvents = false;
    updateSyncStatus();
    if (db && !syncError && !hasOpenDraft() && (eventRevision > db.settings.revision || (eventDay && eventDay !== db.server_day))) setTimeout(applyEvents, 150);
  }
}
function stopEvents() {
  ++eventGeneration;
  clearTimeout(eventTimer);
  eventAbort?.abort();
  eventAbort = null;
  eventConnected = false;
}
function startEvents() {
  stopEvents();
  if (!session || !navigator.onLine || document.visibilityState !== 'visible') return;
  const generation = eventGeneration;
  const controller = new AbortController();
  eventAbort = controller;
  const run = async () => {
    let watchdog = setTimeout(() => controller.abort(), 45000);
    try {
      void loadPublicBrand().catch(() => {});
  const { data, error } = await client.auth.getSession();
      if (error || !data.session) throw error || new Error('Session expirée');
      if (generation !== eventGeneration) return;
      const response = await fetch(`${url}/functions/v1/events`, {
        headers: { Authorization: `Bearer ${data.session.access_token}`, apikey: key, Accept: 'text/event-stream' },
        signal: controller.signal, cache: 'no-store',
      });
      if (!response.ok || !response.body || !response.headers.get('content-type')?.includes('text/event-stream')) throw new Error('Direct indisponible');
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      while (generation === eventGeneration) {
        const { done, value } = await reader.read();
        if (done) break;
        clearTimeout(watchdog);
        watchdog = setTimeout(() => controller.abort(), 45000);
        buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, '\n');
        if (buffer.length > 65536) throw new Error('Événement invalide');
        let boundary;
        while ((boundary = buffer.indexOf('\n\n')) >= 0) {
          const block = buffer.slice(0, boundary); buffer = buffer.slice(boundary + 2);
          const event = block.split('\n').find(line => line.startsWith('event:'))?.slice(6).trim();
          const raw = block.split('\n').filter(line => line.startsWith('data:')).map(line => line.slice(5).trimStart()).join('\n');
          if (event === 'denied') { await refresh(); throw new Error('Accès révoqué'); }
          if (event === 'ready' || event === 'change') {
            const payload = JSON.parse(raw);
            if (!Number.isSafeInteger(payload.revision) || payload.revision < 0) throw new Error('Révision invalide');
            eventRevision = Math.max(eventRevision ?? 0, payload.revision);
            eventDay = payload.day || null;
            eventConnected = true; syncError = false; eventDelay = 1000;
            void applyEvents();
          }
        }
      }
    } catch (e) {
      if (generation !== eventGeneration || controller.signal.aborted) return;
      syncError = true;
    } finally {
      clearTimeout(watchdog);
      controller.abort(); // Closes any reader left after a protocol/network error.
      if (generation === eventGeneration) {
        eventConnected = false;
        updateSyncStatus();
        if (session && navigator.onLine && document.visibilityState === 'visible') {
          eventTimer = setTimeout(startEvents, eventDelay + Math.random() * 500);
          eventDelay = Math.min(30000, eventDelay * 2);
        }
      }
    }
  };
  void run();
}
document.addEventListener('input', e => {
  if (['report-from','report-to'].includes(e.target.id)) e.target.dataset.draft = '1';
  const f = e.target.closest('form');
  if (f && !['global-search','login','sales-filter','profit-range','pos-customer-form'].includes(f.getAttribute('id'))) dirtyForms.add(f);
});
document.addEventListener('focusout', () => setTimeout(applyEvents, 0));
modal.addEventListener('close', () => setTimeout(applyEvents, 0));
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') { startEvents(); void applyEvents(); }
  else stopEvents();
});
window.addEventListener('online', () => { startEvents(); void applyEvents(); });
window.addEventListener('offline', () => {
  stopEvents(); updateSyncStatus();
  notify('Hors connexion : les opérations nécessitent Internet.', true);
});
window.addEventListener('pagehide', stopEvents);

async function start() {
  if (!configured) {
    app.innerHTML = `<div class="login-main" style="min-height:100dvh"><div class="login-box"><div class="brand text-brand">${wordmark()}</div><h2>Configuration requise</h2><p>Ajoutez VITE_SUPABASE_URL et VITE_SUPABASE_PUBLISHABLE_KEY dans les variables Vercel, puis redéployez. Utilisez uniquement la clé publique publishable, jamais une clé secrète.</p><p>Exécutez aussi supabase/INSTALL.sql et autorisez votre compte comme indiqué dans le guide fourni.</p></div></div>`;
    return;
  }
  app.innerHTML =
    '<div class="loading"><span class="spinner"></span>Ouverture de votre espace…</div>';
  void loadPublicBrand().catch(() => {});
  const { data, error } = await client.auth.getSession();
  if (error) throw error;
  session = data.session;
  if (session) {
    loadPending();
    await refresh();
    startEvents();
  } else loginView();
  client.auth.onAuthStateChange((event, newSession) => {
    if (event === "SIGNED_OUT") {
      stopEvents();
      eventRevision = null;
      eventDay = null;
      session = null;
      db = null;
      pending = null;
      reportData = null;
      profitData = null; ++profitRequest;
      salesData = null; ++salesRequest; clearTimeout(salesTimer); orderCache.clear();
      imageJob.stop=true;
      cart = []; deliveryData=null;deliveryError='';++deliveryRequest;posCartOpen=false;posQuery='';posCategory='';posCustomer=newPosCustomer();
      page = "dashboard";
      modal.close();
      loginView();
    } else if (event === "TOKEN_REFRESHED") { session = newSession; setTimeout(startEvents, 0); }
    else if (
      event === "SIGNED_IN" &&
      session?.user.id !== newSession?.user.id
    ) {
      session = newSession;
      loadPending();
      eventRevision = null;
      eventDay = null;
      setTimeout(async () => { await refresh(); startEvents(); }, 0);
    }
  });
}
start().catch((e) => {
  app.innerHTML = `<div class="loading">${esc(errorText(e))}</div>`;
});
