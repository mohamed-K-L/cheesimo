import { b64, cleCode, cleNeuve, cleValide, depot, fermer, fusion, neuf, note, ouvrir, ub64 } from './coffre.js';

const $ = (s, r = document) => r.querySelector(s), vue = $('#vue');
const e = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const ls = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} }, del: (k) => { try { localStorage.removeItem(k); } catch {} } };
const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const BASE = location.hostname === '127.0.0.1' ? '/api' : 'https://api.github.com';
const SVG = (p) => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const ICO = { retour: SVG('<path d="M15 5l-7 7 7 7"/>'), regler: SVG('<path d="M4 7h9m5 0h2M4 17h2m5 0h9"/><circle cx="15.500" cy="7" r="2.500"/><circle cx="8.500" cy="17" r="2.500"/>'), moins: SVG('<path d="M6 12h12"/>'), plus: SVG('<path d="M12 5v14M5 12h14"/>'), crayon: SVG('<path d="M4 20l1-4L16 5l3 3L8 19z"/>'), photo: SVG('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.500"/>'), efface: SVG('<path d="M9 6h11v12H9l-6-6z"/><path d="M12 10l4 4m0-4l-4 4"/>') };
const VILLES = { Montréal: [45.5019, -73.5674, 'CA'], Laval: [45.6066, -73.7124, 'CA'], Longueuil: [45.5312, -73.5181, 'CA'], Brossard: [45.4584, -73.4655, 'CA'], Québec: [46.8131, -71.2075, 'CA'], Gatineau: [45.4765, -75.7013, 'CA'], Ottawa: [45.4215, -75.6972, 'CA'], Toronto: [43.6532, -79.3832, 'CA'], Sherbrooke: [45.4042, -71.8929, 'CA'], 'Trois-Rivières': [46.343, -72.5421, 'CA'], Vancouver: [49.2827, -123.1207, 'CA'],
  Casablanca: [33.5731, -7.5898, 'MA'], Rabat: [34.0209, -6.8416, 'MA'], Marrakech: [31.6295, -7.9811, 'MA'], Fès: [34.0181, -5.0078, 'MA'], Tanger: [35.7595, -5.834, 'MA'], Agadir: [30.4278, -9.5981, 'MA'], Meknès: [33.8935, -5.5473, 'MA'], Salé: [34.0531, -6.7985, 'MA'], Kénitra: [34.261, -6.5802, 'MA'], Tétouan: [35.5889, -5.3626, 'MA'], Oujda: [34.6814, -1.9086, 'MA'], Mohammedia: [33.6835, -7.3848, 'MA'], Témara: [33.9287, -6.9067, 'MA'], 'El Jadida': [33.2316, -8.5007, 'MA'], Essaouira: [31.5085, -9.7595, 'MA'], Nador: [35.1681, -2.9335, 'MA'], 'Al Hoceïma': [35.2517, -3.9372, 'MA'], Ouarzazate: [30.9189, -6.8934, 'MA'], Figuig: [32.1089, -1.229, 'MA'], Safi: [32.2994, -9.2372, 'MA'], 'Béni Mellal': [32.3373, -6.3498, 'MA'], Ifrane: [33.5228, -5.1106, 'MA'], Guelmim: [28.987, -10.0574, 'MA'], Laâyoune: [27.1536, -13.2033, 'MA'], Dakhla: [23.6848, -15.958, 'MA'] };
const DEDANS = ['Viande', 'Sauce', 'Fromage', 'Pain'], AJOUTS = ['Double viande', 'Bacon', 'Œuf', 'Oignons frits', 'Oignons', 'Salade', 'Tomate', 'Cornichons', 'Champignons', 'Piment'];
const PAYS = { CA: 'Canada', MA: 'Maroc', XX: 'Ailleurs' };

/* ---------- État ---------- */
const h = new URLSearchParams(location.hash.slice(1)).get('k');
if (cleValide(h)) ls.set('cs_cle', h);
let D = neuf(), jeton = null, K = null; /* jeton et clé du code : en mémoire seulement, une fois le code tapé */
const ferme = () => !!ls.get('cs_coffre') && !jeton, moi = () => !!jeton, cle = () => ls.get('cs_cle'), dedans = () => moi() || !!cle();
if (!ls.get('cs_coffre')) try { D = fusion(JSON.parse(ls.get('cs_invite') || 'null'), null); } catch {}
let etat = 'attente', page = { p: 'carnet' }, filtre = { ff: 'tous', pays: 'tous', tag: '' }, carte = null;
const crit = () => D.crit.l;
const vivant = (o) => Object.entries(o).filter(([, x]) => !x.x).map(([i, x]) => ({ ...x, id: i }));
const visites = (r) => vivant(D.visites).filter((v) => v.r === r).sort((a, b) => b.d.localeCompare(a.d) || b.m - a.m);
function restos() {
  return vivant(D.restos).map((r) => {
    const v = visites(r.id), n = v.map((x) => note(x, crit())).filter((x) => x !== null), pl = D.plus[r.id] || {};
    return { ...r, v, nb: v.length, moy: n.length ? Math.round(n.reduce((a, b) => a + b, 0) / n.length) : null, max: n.length ? Math.max(...n) : null, der: n[0] ?? null, tags: pl.tags || [], logo: pl.logo, aVoir: !pl.ok && moi(), vu: !!pl.ok && moi() };
  }).sort((a, b) => (b.moy ?? -1) - (a.moy ?? -1) || a.n.localeCompare(b.n, 'fr'));
}
const garder = (r) => (filtre.ff === 'tous' || !!r.ff === (filtre.ff === 'ff')) && (filtre.pays === 'tous' || r.p === filtre.pays) && (!filtre.tag || r.tags.includes(filtre.tag));

let ditT; function dire(t) { const d = $('#dit'); d.textContent = t; d.classList.add('on'); clearTimeout(ditT); ditT = setTimeout(() => d.classList.remove('on'), 2600); }
/* Copie locale : chiffrée par le code chez Simo. Une écriture à la fois, la dernière gagne. */
const O8 = (t) => new TextEncoder().encode(t), T8 = (u) => new TextDecoder().decode(u);
let aRanger = null, range = null;
function ranger() {
  if (!moi()) return ls.set('cs_invite', JSON.stringify(D));
  aRanger = JSON.stringify(D);
  range ||= (async () => { while (aRanger) { const t = aRanger; aRanger = null; ls.set('cs_carnet', b64(await fermer(K, O8(t)))); } range = null; })();
}
function poser(k, i, f) { D[k][i] = { ...f, m: Date.now() }; ranger(); ls.set('cs_sale', '1'); synchro(); }

/* ---------- Synchro ---------- */
let enCours = null, encore = false;
const API = () => depot({ base: BASE, jeton });
async function partage() { /* invité : la copie que Simo a fait publier, rien d'autre */
  const r = await fetch('partage/carnet.enc', { cache: 'no-store' }); if (!r.ok) throw Object.assign(new Error('partage'), { status: r.status });
  return JSON.parse(T8(await ouvrir(cle(), new Uint8Array(await r.arrayBuffer()))));
}
function synchro() {
  if (enCours) { encore = true; return enCours; }
  if (!dedans() || ferme()) return Promise.resolve();
  enCours = (async () => {
    try {
      const avant = JSON.stringify(D);
      if (!moi()) D = fusion(await partage(), null);
      else {
      const a = API();
      for (const i of JSON.parse(ls.get('cs_photos') || '[]')) {
        const b = await photos.lire(i); if (b) { try { await a.ecrire(`p/${i}.jpg`, b); } catch (x) { if (x.status !== 422) throw x; } }
        ls.set('cs_photos', JSON.stringify(JSON.parse(ls.get('cs_photos') || '[]').filter((z) => z !== i)));
      }
      const o = await a.synchro(D, ls.get('cs_sale') === '1');
      D = fusion(D, o); if (!encore) ls.del('cs_sale'); }
      ranger(); etat = 'ok';
      if (JSON.stringify(D) !== avant && ['carnet', 'carte', 'scores', 'resto', 'visite'].includes(page.p)) dessiner(true);
    } catch (x) { etat = moi() ? ([401, 403, 404].includes(x.status) ? 'jeton' : 'hors') : x.status === 404 ? 'rien' : x.name === 'OperationError' ? 'cle' : 'hors'; }
    enCours = null; tete();
    if (encore) { encore = false; synchro(); }
  })();
  return enCours;
}
addEventListener('online', synchro);
let parti = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { parti = Date.now(); return; }
  if (moi() && Date.now() - parti > 3e5 && !['noter', 'lieu', 'regler'].includes(page.p)) return location.reload(); /* 5 min ailleurs : code redemandé */
  synchro();
});

/* ---------- Photos : une copie dans le téléphone, une copie chiffrée en ligne ---------- */
const photos = {
  db: null,
  async tx(mode, f) {
    this.db ||= await new Promise((ok, no) => { const r = indexedDB.open('cheesimo', 1); r.onupgradeneeded = () => r.result.createObjectStore('p'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
    return new Promise((ok, no) => { const q = f(this.db.transaction('p', mode).objectStore('p')); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
  },
  async lire(i) { const u = await this.tx('readonly', (s) => s.get(i)); return u && moi() ? ouvrir(K, u) : u; },
  async garder(i, u) { const c = moi() ? await fermer(K, u) : u; return this.tx('readwrite', (s) => s.put(c, i)); },
  async url(i) {
    let u = await this.lire(i).catch(() => null);
    if (!u) {
      if (moi()) u = (await API().lire(`p/${i}.jpg`))?.octets;
      else { const r = await fetch(`partage/${i}.enc`); if (r.ok) u = await ouvrir(cle(), new Uint8Array(await r.arrayBuffer())); }
      if (!u) return null; this.garder(i, u).catch(() => {});
    }
    return URL.createObjectURL(new Blob([u], { type: 'image/jpeg' }));
  },
  async reduire(f) {
    const im = await createImageBitmap(f, { imageOrientation: 'from-image' }), k = Math.min(1, 1200 / Math.max(im.width, im.height));
    const c = document.createElement('canvas'); c.width = im.width * k; c.height = im.height * k;
    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); /* redessinée : la position GPS de la photo disparaît */
    return new Uint8Array(await (await new Promise((r) => c.toBlob(r, 'image/jpeg', .78))).arrayBuffer());
  }
};

/* ---------- Morceaux ---------- */
const logo = (r, x = '') => `<span class="lg ${x}"><span class="im" aria-hidden="true">${r.logo ? `<img alt="" src="data:image/svg+xml,${encodeURIComponent(r.logo).replace(/'/g, '%27')}">` : e((r.n || '?').trim()[0].toUpperCase())}</span>${r.aVoir ? '<i class="voir" role="img" aria-label="Pas encore vérifié"></i>' : r.vu ? '<i class="voir vu" role="img" aria-label="Vérifié"></i>' : ''}</span>`;
const lieuDe = (r) => r.c || PAYS[r.p] || '';
/* Même enseigne dans deux pays : le pays s'ajoute au nom. */
const nom = (r) => { const t = new Set(vivant(D.restos).filter((x) => x.n.toLowerCase() === (r.n || '').toLowerCase()).map((x) => x.p)); return e(r.n) + (t.size > 1 && r.p !== 'XX' ? ' ' + PAYS[r.p] : ''); };
const nb = (n) => n + (n > 1 ? ' visites' : ' visite');
const jour = (d) => new Date(d + 'T12:00').toLocaleDateString('fr-CA', { day: 'numeric', month: 'short', year: d.slice(0, 4) === String(new Date().getFullYear()) ? undefined : 'numeric' });
/* Étoiles d'un resto, selon sa moyenne : 90 et plus 5, 80 4, 70 3, 60 2, 50 1, sous 50 une étoile fissurée. */
const ETOILE = '<path d="M12.00 3.00L14.65 8.96L21.13 9.63L16.28 13.99L17.64 20.37L12.00 17.10L6.36 20.37L7.72 13.99L2.87 9.63L9.35 8.96Z"/>';
const etoiles = (n) => { if (n === null || n === undefined) return ''; const k = n >= 90 ? 5 : n >= 80 ? 4 : n >= 70 ? 3 : n >= 60 ? 2 : 1, f = n < 50; return `<span class="et" role="img" aria-label="${f ? 'Une étoile fissurée' : k + (k > 1 ? ' étoiles' : ' étoile') + ' sur 5'}">${f ? SVG(ETOILE + '<path class="fis" d="M11.4 0.5L10.4 8.6L13.9 11.2L10 15.4L12.6 22.5"/>') : SVG(ETOILE).repeat(k)}</span>`; };
const tags = (r) => r.tags.length ? `<span>${r.tags.map((t) => `<span class="mention">${e(t)}</span>`).join('')}</span>` : '';
const ligne = (r) => `<button class="r g" data-va="resto" data-id="${r.id}">${logo(r)}<div><b>${nom(r)}</b><small>${e(lieuDe(r))}, ${nb(r.nb)}</small>${etoiles(r.moy)}${tags(r)}</div><strong>${r.moy ?? '–'}</strong></button>`;
const seg = (nom, val, o) => `<div class="seg" role="group">${o.map(([v, t]) => `<button type="button" data-seg="${nom}" data-v="${v}" aria-pressed="${v === val}">${t}</button>`).join('')}</div>`;
const filtres = () => {
  const r = restos(), t = [...new Set(r.flatMap((x) => x.tags))].sort(), p = new Set(r.map((x) => x.p));
  return (p.size > 1 ? seg('pays', filtre.pays, [['tous', 'Partout'], ...[...p].sort().map((x) => [x, PAYS[x]])]) : '') + seg('ff', filtre.ff, [['tous', 'Tous'], ['ff', 'Fast-food'], ['autre', 'Restos']])
    + (t.length ? `<div class="puces">${t.map((x) => `<button class="puce" data-tag="${e(x)}" aria-pressed="${filtre.tag === x}">${e(x)}</button>`).join('')}</div>` : '');
};

/* ---------- Écrans ---------- */
const E = {
  bienvenue: () => `<div class="vide"><img src="icone.svg" alt=""><h1>CheeSimo</h1><input id="lien" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Lien d'invitation" placeholder="Lien d'invitation"><button class="b p" data-f="lien">Ouvrir</button><button class="lien" data-va="regler">Je suis Simo</button></div>`,
  code() {
    const t = { ouvrir: 'Ton code', creer: 'Choisis ton code', encore: 'Encore une fois' }[page.quoi];
    return `<div class="code"><img src="icone.svg" alt=""><h1>${t}</h1><div class="pts" role="status" aria-label="0 chiffre sur 6">${'<i></i>'.repeat(6)}</div><div class="pave">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button data-n="${n}">${n}</button>`).join('')}<span></span><button data-n="0">0</button><button data-n="x" class="nu" aria-label="Effacer">${ICO.efface}</button></div></div>`;
  },
  carnet() {
    const tout = restos(), l = tout.filter(garder);
    if (!tout.length) return `<div class="vide"><img src="icone.svg" alt=""><h1>${moi() ? 'Ton premier burger ?' : 'Rien pour le moment'}</h1></div>`;
    const u = l[0];
    return (u && u.moy !== null ? `<button class="une g" data-va="resto" data-id="${u.id}"><small>Meilleur burger</small><strong>${u.moy}</strong><b>${nom(u)}</b><small>${e(lieuDe(u))}, ${nb(u.nb)}</small>${etoiles(u.moy)}${tags(u)}</button>` : '')
      + filtres() + `<div class="liste">${l.slice(u && u.moy !== null ? 1 : 0).map(ligne).join('')}${l.length ? '' : '<p class="aide">Aucun resto avec ce filtre.</p>'}</div>`;
  },
  carte: () => `<div id="carte"><div class="sans">La carte demande du réseau.</div></div>${filtres()}<div class="liste">${restos().filter(garder).map(ligne).join('') || '<p class="aide">Aucun resto avec ce filtre.</p>'}</div>`,
  resto() {
    const r = restos().find((x) => x.id === page.id); if (!r) return E.carnet();
    return `<div class="fiche">${logo(r, 'xl')}<div><h1>${nom(r)}</h1><small>${e(lieuDe(r))}${r.ff ? ', fast-food' : ''}</small>${etoiles(r.moy)}${tags(r)}</div></div>
      <dl class="trois g"><div><dt>Moyenne</dt><dd>${r.moy ?? '–'}</dd></div><div><dt>Meilleure</dt><dd>${r.max ?? '–'}</dd></div><div><dt>Dernière</dt><dd>${r.der ?? '–'}</dd></div></dl>
      <div class="liste">${r.v.map((v) => `<button class="r g" style="padding-left:18px" data-va="visite" data-id="${v.id}"><div><b>${jour(v.d)}</b><small>${v.w === 'cmd' ? 'Commandé' : 'Sur place'}</small></div><strong>${note(v, crit()) ?? '–'}</strong></button>`).join('')}</div>`;
  },
  visite() {
    const v = D.visites[page.id]; if (!v || v.x) return E.carnet();
    const r = restos().find((x) => x.id === v.r) || { n: '?', c: '' };
    return `<article class="tk"><header>${logo(r)}<div><b>${nom(r)}</b><small>${jour(v.d)}, ${v.w === 'cmd' ? 'commandé' : 'sur place'}</small></div></header>
      ${crit().filter((c) => typeof v.s[c.id] === 'number').map((c) => `<div class="li"><span>${e(c.n)}</span><b>${String(v.s[c.id]).replace('.', ',')}</b></div>`).join('')}
      ${v.eur ? `<div class="li"><span>Payé</span><b>${e(v.eur)}</b></div>` : ''}<div class="li"><small>${e((v.i || []).join(', '))}</small></div>
      <div class="to"><span>Note</span><strong>${note(v, crit()) ?? '–'}</strong></div></article>
      ${v.t ? `<p class="mot">${e(v.t)}</p>` : ''}${v.ph ? `<img class="photo" data-photo="${e(v.ph)}" alt="Burger du ${jour(v.d)}" hidden>` : ''}`;
  },
  scores() {
    const l = restos(), v = l.flatMap((r) => r.v.map((x) => ({ ...x, o: r, s100: note(x, crit()) }))).filter((x) => x.s100 !== null), moy = (a) => a.length ? Math.round(a.reduce((p, q) => p + q, 0) / a.length) : null;
    if (!v.length) return '<div class="vide"><img src="icone.svg" alt=""><h1>Rien à compter</h1></div>';
    const mois = new Date().toLocaleDateString('en-CA').slice(0, 7), villes = new Set(l.filter((r) => r.c).map((r) => r.c.toLowerCase()));
    const cr = crit().filter((c) => c.w > 0).map((c) => { const n = v.map((x) => x.s[c.id]).filter((x) => typeof x === 'number'); return [c.n, n.length ? n.reduce((p, q) => p + q, 0) * 10 / n.length : null]; }).filter(([, x]) => x !== null).sort((a, b) => b[1] - a[1]);
    const gr = [['Canada', (x) => x.o.p === 'CA'], ['Maroc', (x) => x.o.p === 'MA'], ['Fast-food', (x) => x.o.ff], ['Restos', (x) => !x.o.ff]].map(([t, f]) => { const a = v.filter(f); return [t, moy(a.map((x) => x.s100)), a.length]; }).filter((x) => x[2]);
    const cumul = {}; for (const x of v) { const m = parseFloat(String(x.eur || '').replace(',', '.').replace(/[^\d.]/g, '')); if (m > 0 && x.o.p !== 'XX') cumul[x.o.p] = (cumul[x.o.p] || 0) + m; }
    const barre = (t, x, d) => `<div class="ba"><span>${e(t)}</span><i style="--v:${x}%"></i><b>${d}</b></div>`;
    return `<div class="une g"><strong>${v.length}</strong><b>${v.length > 1 ? 'burgers notés' : 'burger noté'}</b></div>
      <dl class="tuiles"><div class="g"><dd>${new Set(v.map((x) => x.r)).size}</dd><dt>Restos différents</dt></div><div class="g"><dd>${moy(v.map((x) => x.s100))}</dd><dt>Moyenne</dt></div><div class="g"><dd>${v.filter((x) => x.d.startsWith(mois)).length}</dd><dt>Ce mois-ci</dt></div><div class="g"><dd>${villes.size}</dd><dt>${villes.size > 1 ? 'Villes' : 'Ville'}</dt></div></dl>
      <h2>Par critère, sur 10</h2><div class="bars g">${cr.map(([t, x]) => barre(t, x, (x / 10).toFixed(1).replace('.', ','))).join('')}</div>
      <h2>Moyennes, sur 100</h2><div class="bars g">${gr.map(([t, x]) => barre(t, x, x)).join('')}</div>
      ${Object.keys(cumul).length ? `<h2>Dépensé</h2><dl class="tuiles">${cumul.CA ? `<div class="g"><dd>${Math.round(cumul.CA)} $</dd><dt>Canada</dt></div>` : ''}${cumul.MA ? `<div class="g"><dd>${Math.round(cumul.MA)} DH</dd><dt>Maroc</dt></div>` : ''}</dl>` : ''}`;
  },
  /* Nouveau : tout est là, sans titres. Nouvelle note d'un resto connu : les curseurs, et le + pour le reste. */
  noter() {
    const b = page.b, connu = D.restos[b.r], plus = page.tout || !connu;
    const prises = [...new Set([...DEDANS, ...b.i, ...(page.dedans ? AJOUTS : [])])];
    return (connu ? `<div class="fiche">${logo({ ...connu, logo: D.plus[b.r]?.logo }, '')}<div><h1>${nom(connu)}</h1></div></div>`
      : `<div class="bloc g"><input id="qui" class="gros" list="lr" autocomplete="off" aria-label="Nom du resto" placeholder="Nom du resto" value="${e(b.nom)}"><datalist id="lr">${restos().map((r) => `<option value="${e(r.n + ', ' + lieuDe(r))}">`).join('')}</datalist>
        <input id="ville" list="lv" autocomplete="off" aria-label="Ville" placeholder="Ville" value="${e(b.c)}"><datalist id="lv">${Object.keys(VILLES).map((x) => `<option value="${x}">`).join('')}</datalist>${seg('bp', b.p, Object.entries(PAYS))}${seg('bff', b.ff ? 'ff' : 'autre', [['autre', 'Resto'], ['ff', 'Fast-food']])}</div>`)
      + `<div class="notes g">${crit().filter((c) => c.w > 0 && !(c.id === 'fromage' && !b.i.includes('Fromage'))).map((c) => { const x = b.s[c.id]; return `<div class="n ${x === undefined ? 'nul' : ''}"><div><b>${e(c.n)}</b><small>${e(c.d || '')}</small><output>${x === undefined ? '–' : String(x).replace('.', ',')}</output></div><input type="range" min="0" max="10" step="0.5" value="${x ?? 5}" style="--v:${(x ?? 0) * 10}%" data-c="${c.id}" aria-label="${e(c.n)} sur 10"></div>`; }).join('')}</div>`
      + (plus ? `<div class="bloc g"><div class="puces">${prises.map((x) => `<button type="button" class="puce" data-in="${e(x)}" aria-pressed="${b.i.includes(x)}">${e(x)}</button>`).join('')}${page.dedans ? '' : `<button type="button" class="puce ico" data-f="dedans" aria-label="Autres ingrédients">${ICO.plus}</button>`}</div>
        ${seg('w', b.w, [['place', 'Sur place'], ['cmd', 'Commandé']])}
        <div class="deux"><input id="jour" type="date" aria-label="Jour" value="${b.d}"><input id="prix" inputmode="decimal" autocomplete="off" aria-label="Prix payé" placeholder="Prix" value="${e(b.eur)}"></div>
        <div class="motph"><textarea id="mot" rows="1" aria-label="Un mot" placeholder="Un mot">${e(b.t)}</textarea><button type="button" class="rond ${b.ph ? 'fait' : ''}" data-f="photo" aria-label="${b.ph ? 'Changer la photo' : 'Ajouter une photo'}">${ICO.photo}</button></div><input type="file" id="ph" accept="image/*" hidden></div>`
        : `<button class="rond seul" data-f="tout" aria-label="Ajouter des détails">${ICO.plus}</button>`)
      + `<div class="total"><strong id="tot">${note({ s: b.s }, crit()) ?? '–'}</strong><button class="b p" data-f="garder">Enregistrer</button></div>${page.id ? `<button class="b l s" data-f="effacer" data-k="visites" data-id="${page.id}">Supprimer</button>` : ''}`;
  },
  lieu() {
    const r = page.b;
    return `<h1>Modifier le resto</h1><label for="rn">Nom</label><input id="rn" value="${e(r.n)}"><label for="rc">Ville</label><input id="rc" list="lv" value="${e(r.c)}"><datalist id="lv">${Object.keys(VILLES).map((x) => `<option value="${x}">`).join('')}</datalist>
      ${seg('rff', r.ff ? 'ff' : 'autre', [['autre', 'Resto'], ['ff', 'Fast-food']])}${seg('rp', r.p, Object.entries(PAYS))}
      <h2>Sur la carte</h2><p class="aide">Glisse la carte sous le point.</p><div id="carte" class="mini"><div class="sans">La carte demande du réseau.</div></div><button class="b l" data-f="ici">Je suis ici</button>
      <div class="rang"><button class="b p" data-f="lieu">Enregistrer</button><button class="b s" data-f="effacer" data-k="restos" data-id="${page.id}">Supprimer</button></div>`;
  },
  regler() {
    const msg = { ok: 'Synchronisé.', attente: 'Connexion...', hors: 'Sans réseau. Tout est gardé ici et partira plus tard.', jeton: 'Jeton refusé ou expiré. Colles-en un nouveau.', rien: 'Simo n’a encore rien partagé.', cle: 'Ce lien n’ouvre pas ce carnet.' }[etat];
    return `<h1>Réglages</h1>${seg('theme', csTheme(), [['light', 'Clair'], ['dark', 'Sombre'], ['auto', 'Auto']])}${dedans() ? `<p class="aide">${msg}</p>` : ''}
      ${moi() ? `<h2>Critères et poids</h2><div class="reg g" id="cr">${crit().map(E.cr).join('')}</div><div class="rang"><button class="rond" data-f="plus" aria-label="Ajouter un critère">${ICO.plus}</button><button class="b p" data-f="crit">Enregistrer</button></div>${D.plus._lien ? '<button class="b l" data-f="inviter">Partager le lien invité</button>' : ''}<button class="b l" data-f="exporter">Exporter le carnet</button>` : ''}
      ${moi() && etat !== 'jeton' ? '<button class="b l s" data-f="sortir">Retirer l’accès de cet appareil</button>' : '<h2>Je suis Simo</h2><input id="jeton" type="password" autocomplete="off" aria-label="Jeton GitHub" placeholder="Jeton GitHub"><button class="b l p" data-f="jeton">Activer</button>'}`;
  },
  cr: (c) => `<div class="cr" data-id="${e(c.id)}"><input value="${e(c.n)}" aria-label="Nom du critère"><input inputmode="numeric" value="${c.w}" aria-label="Poids de ${e(c.n)}"><button class="rond" data-f="moins" aria-label="Retirer ${e(c.n)}">${ICO.moins}</button><input class="ind" value="${e(c.d || '')}" placeholder="Indication" aria-label="Indication de ${e(c.n)}"></div>`
};

/* ---------- Navigation ---------- */
const onglet = () => ['carnet', 'carte', 'scores'].includes(page.p);
function tete() {
  if (page.p === 'code' || (!dedans() && page.p !== 'regler')) { $('#top').innerHTML = $('#tab').innerHTML = ''; return; }
  const modif = moi() && { resto: 'lieu', visite: 'noter' }[page.p];
  $('#top').innerHTML = (onglet() ? '<img src="icone.svg" alt=""><b>CheeSimo</b>' : `<button class="rond" data-f="retour" aria-label="Retour">${ICO.retour}</button>`)
    + `<div class="fin">${moi() || !cle() ? '' : '<span class="pill">Invité spécial</span>'}${modif ? `<button class="rond" data-va="${modif}" data-id="${page.id}" aria-label="Modifier">${ICO.crayon}</button>` : page.p === 'regler' ? '' : `<button class="rond" data-va="regler" aria-label="Réglages">${ICO.regler}</button>`}</div>`;
  $('#tab').innerHTML = !dedans() || ['noter', 'lieu', 'regler'].includes(page.p) ? '' : `<div>${[['carnet', 'Carnet'], ['carte', 'Carte'], ['scores', 'Scores']].map(([p, t]) => `<button data-va="${p}" ${page.p === p || (p === 'carnet' && ['resto', 'visite'].includes(page.p)) ? 'aria-current="page"' : ''}>${t}</button>`).join('')}</div>`
    + (moi() ? `<button class="ajout" data-va="noter" ${page.p === 'resto' ? `data-r="${page.id}" aria-label="Noter une visite"` : 'aria-label="Nouveau burger"'}>${ICO.plus}</button>` : '');
}
function dessiner(doux) {
  if (carte) { carte.remove(); carte = null; }
  const y = scrollY;
  tete(); vue.innerHTML = page.p === 'code' || page.p === 'regler' || dedans() ? E[page.p]() : E.bienvenue();
  if (doux) scrollTo(0, y); else { vue.classList.remove('entre'); void vue.offsetWidth; vue.classList.add('entre'); scrollTo(0, 0); }
  if ($('#carte')) poserCarte();
  vue.querySelectorAll('[data-photo]').forEach(async (i) => { try { const u = await photos.url(i.dataset.photo); if (u) { i.src = u; i.hidden = false; } } catch {} });
}
function aller(p, remplace) { page = p; history[remplace ? 'replaceState' : 'pushState']({ ...p, b: undefined }, ''); dessiner(); }
addEventListener('popstate', (x) => { if (page.p === 'code') return; const s = x.state || { p: 'carnet' }; page = s.p === 'noter' ? brouillon(s) : s.p === 'lieu' ? { ...s, b: { ...D.restos[s.id] } } : s; dessiner(); });
function brouillon(q) {
  const v = q.id && D.visites[q.id], r = D.restos[v ? v.r : q.r], t = new Date(), d = new Date(t - t.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  return { p: 'noter', id: q.id, tout: !!q.id, b: { r: v ? v.r : q.r, nom: '', c: '', p: ls.get('cs_pays') || 'CA', ff: false, d: v ? v.d : d, w: v ? v.w : 'place', i: v ? [...v.i] : [...DEDANS], s: v ? { ...v.s } : {}, t: v ? v.t : '', eur: v ? v.eur : '', ph: v ? v.ph : '' } };
}

/* ---------- Carte ---------- */
let mlP; const ML = 'https://unpkg.com/maplibre-gl@5.6.0/dist/maplibre-gl.';
const mapLib = () => mlP ||= new Promise((ok, no) => {
  const l = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: ML + 'css', integrity: 'sha384-Nq6PQ+9vJPvw7U/VfDELyrWoGQMsy0gi6QShhaSrGzkpF5KkM40csg2leky+YMTd', crossOrigin: 'anonymous' });
  const s = Object.assign(document.createElement('script'), { src: ML + 'js', integrity: 'sha384-GfxBM9x46BaAFxtCq39Fxir8fNZ4VDnwgfi6Kzi5/F1tAFsm0amuuV8kd+Pxzuf/', crossOrigin: 'anonymous', onload: () => ok(window.maplibregl), onerror: () => { mlP = null; no(new Error('carte')); } });
  document.head.append(l, s);
});
/* Le Maroc entier, de Tanger à Lagouira. Aucune ligne de frontière nulle part : rien n'est coupé, rien n'est retracé. */
const MAROC = [[-17.2, 20.7], [-0.9, 36]];
const NUIT = { fond: '#1c222b', eau: '#16304f', vert: '#1d3330', route: '#343c4a', grande: '#4a5366', bati: '#242b36', texte: '#e8ecf6', halo: '#1c222b' };
const JOUR = { fond: '#f4f1ea', eau: '#9fd2f2', vert: '#cfe8bd', route: '#ffffff', grande: '#ffe08f', bati: '#e6e1d8', texte: '#2b3346', halo: '#ffffff' };
function habiller(st, k) {
  const g = (x, r) => r.test(x.id + ' ' + (x['source-layer'] || ''));
  st.layers = st.layers.filter((x) => x['source-layer'] !== 'boundary' && !/state|natural_earth|shield|poi/.test(x.id) && x.type !== 'raster' && x.type !== 'fill-extrusion');
  for (const x of st.layers) {
    const p = x.paint ||= {};
    if (x.type === 'background') p['background-color'] = k.fond;
    else if (x.type === 'symbol') {
      if (x['source-layer'] === 'place' || x['source-layer'] === 'transportation_name') x.layout['text-field'] = ['coalesce', ['get', 'name:fr'], ['get', 'name:latin'], ['get', 'name']];
      p['text-color'] = g(x, /water/) ? (k === NUIT ? '#8fbbe6' : '#3f7fb0') : k.texte; p['text-halo-color'] = g(x, /water/) ? k.eau : k.halo;
    } else if (g(x, /water/)) { delete p['fill-pattern']; p[x.type + '-color'] = k.eau; }
    else if (x.type === 'fill') { delete p['fill-pattern']; delete p['fill-outline-color']; p['fill-color'] = g(x, /building/) ? k.bati : g(x, /park|wood|grass|landcover|cemetery|pitch/) && !g(x, /sand|ice/) ? k.vert : k.fond; }
    else if (x.type === 'line') { if (g(x, /casing/)) p['line-color'] = k.bati; else p['line-color'] = g(x, /motorway|trunk/) ? k.grande : g(x, /park/) ? k.vert : k.route; }
  }
  return { ...st, projection: { type: 'globe' } };
}
async function poserCarte() {
  const ici = page;
  try {
    const M = await mapLib(), boite = $('#carte'); if (page !== ici || !boite || carte) return;
    const st = await (await fetch('https://tiles.openfreemap.org/styles/liberty')).json(); if (page !== ici || !$('#carte') || carte) return;
    const mini = page.p === 'lieu', l = restos().filter(garder).filter((r) => r.y);
    boite.innerHTML = '';
    carte = new M.Map({ container: boite, style: habiller(st, document.documentElement.dataset.theme === 'dark' ? NUIT : JOUR), center: mini ? [page.b.x1 ?? -73.5674, page.b.y ?? 45.5019] : [-73.5674, 45.5019], zoom: mini ? 13 : 10, attributionControl: { compact: true }, dragRotate: false });
    carte.touchZoomRotate.disableRotation();
    carte.once('load', () => $('.maplibregl-compact-show', boite)?.classList.remove('maplibregl-compact-show'));
    carte.on('error', () => {}); /* tuile annulée en quittant la page : sans conséquence */
    if (mini) { carte.on('moveend', (m) => { if (m.originalEvent || m.ici) { const c = carte.getCenter(); page.b.y = +c.lat.toFixed(5); page.b.x1 = +c.lng.toFixed(5); } }); return; }
    const b = new M.LngLatBounds();
    for (const r of l) {
      const k = document.createElement('button'); k.className = 'mk'; k.textContent = r.moy ?? '–'; k.dataset.va = 'resto'; k.dataset.id = r.id; k.setAttribute('aria-label', `${r.n}, ${r.moy ?? 'pas de note'}`);
      new M.Marker({ element: k }).setLngLat([r.x1, r.y]).addTo(carte); b.extend([r.x1, r.y]);
    }
    if (filtre.pays === 'MA') carte.fitBounds(MAROC, { padding: 18, duration: 0 });
    else if (l.length) carte.fitBounds(b, { padding: 60, maxZoom: 13, duration: 0 });
  } catch {}
}
addEventListener('cs-theme', () => { if (carte) dessiner(true); });

/* ---------- Gestes ---------- */
const F = {
  lien() { const k = ($('#lien').value.match(/(?:k=|^)([\w-]{43})\s*$/) || [])[1]; if (!k) return dire('Ce lien n’est pas complet.'); ls.set('cs_cle', k); history.replaceState(null, '', '#k=' + k); aller({ p: 'carnet' }, true); synchro(); },
  retour() { history.length > 1 && history.state ? history.back() : aller({ p: 'carnet' }, true); },
  tout() { page.tout = true; dessiner(true); },
  dedans() { lireForme(); page.dedans = true; dessiner(true); },
  photo() { $('#ph').click(); },
  garder() {
    lireForme(); const b = page.b;
    if (!b.r && !b.nom.trim()) { $('#qui').focus(); return dire('Quel resto ?'); }
    if (note({ s: b.s }, crit()) === null) return dire('Donne au moins une note.');
    if (!b.r) {
      const c = b.c.trim(), v = VILLES[c]; b.r = id(); ls.set('cs_pays', b.p);
      poser('restos', b.r, { n: b.nom.trim(), c, ff: b.ff, p: v ? v[2] : b.p, y: v ? v[0] : null, x1: v ? v[1] : null });
    }
    const i = page.id || id(), s = { ...b.s }; if (!b.i.includes('Fromage')) delete s.fromage;
    poser('visites', i, { r: b.r, d: b.d, w: b.w, i: b.i, s, t: b.t.trim(), eur: b.eur.trim(), ph: b.ph });
    aller({ p: 'visite', id: i }, true);
  },
  ici() { navigator.geolocation.getCurrentPosition((g) => { page.b.y = +g.coords.latitude.toFixed(5); page.b.x1 = +g.coords.longitude.toFixed(5); if (carte) carte.jumpTo({ center: [page.b.x1, page.b.y], zoom: 16 }); else dire('Position notée.'); }, () => dire('Position refusée ou introuvable.'), { enableHighAccuracy: true, timeout: 12000 }); },
  lieu() { lireLieu(); const { id: _, ...r } = page.b; if (!r.n) return dire('Il faut un nom.'); poser('restos', page.id, r); F.retour(); },
  effacer(x) {
    if (!x.dataset.sur) { x.dataset.sur = 1; x.textContent = 'Appuie encore pour supprimer'; return; }
    const k = x.dataset.k, i = x.dataset.id, r = D.visites[i]?.r;
    if (k === 'restos') visites(i).forEach((v) => poser('visites', v.id, { x: 1 }));
    poser(k, i, { x: 1 }); if (k === 'visites' && r && !visites(r).length) poser('restos', r, { x: 1 });
    aller({ p: 'carnet' }, true); dire('Supprimé.');
  },
  plus() { $('#cr').insertAdjacentHTML('beforeend', E.cr({ id: id(), n: '', d: '', w: 10 })); $('#cr').lastElementChild.firstElementChild.focus(); },
  moins(x) { x.closest('.cr').remove(); },
  crit() {
    const l = [...document.querySelectorAll('.cr')].map((c) => { const [n, w, d] = c.querySelectorAll('input'); return { id: c.dataset.id, n: n.value.trim(), d: d.value.trim(), w: Math.min(100, Math.max(0, parseInt(w.value, 10) || 0)) }; }).filter((c) => c.n);
    if (!l.some((c) => c.w)) return dire('Garde au moins un critère.');
    D.crit = { l, m: Date.now() }; ranger(); ls.set('cs_sale', '1'); synchro(); dire('Critères enregistrés.');
  },
  async inviter() { const url = location.origin + location.pathname + '#k=' + D.plus._lien.k; try { if (navigator.share) await navigator.share({ title: 'CheeSimo', url }); else { await navigator.clipboard.writeText(url); dire('Lien copié.'); } } catch (x) { if (x.name !== 'AbortError') dire('Partage impossible.'); } },
  async jeton() {
    const t = $('#jeton').value.trim(); if (!t) return;
    try { await depot({ base: BASE, jeton: t }).acces(); } catch (x) { return dire([401, 403, 404].includes(x.status) ? 'Jeton refusé.' : 'Connexion impossible, réessaie.'); }
    if (moi()) { jeton = t; await sceller(); ls.set('cs_sale', '1'); await synchro(); return dessiner(); }
    page = { p: 'code', quoi: 'creer', t }; dessiner();
  },
  async sortir(x) {
    if (!x.dataset.sur) { x.dataset.sur = 1; x.textContent = 'Appuie encore pour retirer'; return; }
    await synchro(); if (ls.get('cs_sale') || JSON.parse(ls.get('cs_photos') || '[]').length) return dire('Pas encore envoyé. Réessaie avec du réseau.');
    await photos.tx('readwrite', (s) => s.clear()).catch(() => {}); ['cs_coffre', 'cs_sel', 'cs_carnet', 'cs_photos'].forEach(ls.del); location.replace(location.pathname);
  },
  exporter() { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(D, null, 1)], { type: 'application/json' })); a.download = 'CheeSimo.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
};
/* ---------- Code à 6 chiffres ---------- */
const sceller = async () => ls.set('cs_coffre', b64(await fermer(K, O8(jeton))));
let tape = '', bloque = false;
async function touche(n) {
  if (bloque) return;
  tape = n === 'x' ? tape.slice(0, -1) : (tape + n).slice(0, 6);
  const pts = $('.pts'); pts.querySelectorAll('i').forEach((i, k) => i.classList.toggle('on', k < tape.length)); pts.setAttribute('aria-label', `${tape.length} chiffre${tape.length > 1 ? 's' : ''} sur 6`);
  if (tape.length < 6) return;
  const c = tape; tape = ''; bloque = true;
  const rate = async (t) => { pts.classList.add('non'); dire(t); await new Promise((r) => setTimeout(r, 500)); if (pts.isConnected) { pts.classList.remove('non'); pts.querySelectorAll('i').forEach((i) => i.classList.remove('on')); } };
  try {
    if (page.quoi === 'creer') { await new Promise((r) => setTimeout(r, 160)); page = { ...page, quoi: 'encore', c }; dessiner(); }
    else if (page.quoi === 'encore') {
      if (c !== page.c) { await rate('Pas le même code.'); page = { p: 'code', quoi: 'creer', t: page.t }; dessiner(); }
      else {
        const sel = cleNeuve(); ls.set('cs_sel', sel); K = await cleCode(c, sel); jeton = page.t; D = neuf(); D.crit.m = 1;
        await photos.tx('readwrite', (s) => s.clear()).catch(() => {}); ls.del('cs_invite'); await sceller(); ls.set('cs_sale', '1'); ranger(); entrer();
      }
    } else {
      const att = +ls.get('cs_attendre') - Date.now();
      if (att > 0) await rate(`Attends ${Math.ceil(att / 1000)} s.`);
      else try {
        const k = await cleCode(c, ls.get('cs_sel')), t = T8(await ouvrir(k, ub64(ls.get('cs_coffre'))));
        const u = ls.get('cs_carnet'); D = u ? fusion(JSON.parse(T8(await ouvrir(k, ub64(u)))), null) : neuf();
        K = k; jeton = t; ls.del('cs_rates'); ls.del('cs_attendre'); entrer();
      } catch { const r = +ls.get('cs_rates') + 1; ls.set('cs_rates', r); if (r >= 5) ls.set('cs_attendre', Date.now() + Math.min(3600, 30 * 2 ** (r - 5)) * 1000); await rate('Mauvais code.'); }
    }
  } finally { bloque = false; }
}
function entrer() { page = { p: 'carnet' }; history.replaceState(page, ''); dessiner(); synchro(); }
addEventListener('keydown', (x) => { if (page.p === 'code' && /^(\d|Backspace)$/.test(x.key)) touche(x.key === 'Backspace' ? 'x' : x.key); });

function trouver(t) { t = t.trim().toLowerCase(); return restos().find((r) => (r.n + ', ' + lieuDe(r)).toLowerCase() === t); }
function lireForme() {
  const b = page.b, v = (q, d) => $(q)?.value ?? d;
  b.d = v('#jour', b.d) || b.d; b.eur = v('#prix', b.eur); b.t = v('#mot', b.t);
  if (!$('#qui')) return;
  b.nom = $('#qui').value; b.c = $('#ville').value;
  const p = VILLES[b.c.trim()]?.[2] || b.p; b.r = (trouver(b.nom) || restos().find((r) => r.p === p && r.n.toLowerCase() === b.nom.trim().toLowerCase() && r.c.toLowerCase() === b.c.trim().toLowerCase()))?.id;
}
function lireLieu() { const b = page.b, c = $('#rc').value.trim(); if (c !== b.c && VILLES[c]) { [b.y, b.x1, b.p] = VILLES[c]; } b.n = $('#rn').value.trim(); b.c = c; }
document.addEventListener('click', (x) => {
  const t = x.target.closest('button'); if (!t) return;
  const d = t.dataset;
  if (d.va) return aller(d.va === 'noter' ? brouillon({ id: d.id, r: d.r }) : d.va === 'lieu' ? { p: 'lieu', id: d.id, b: { ...D.restos[d.id] } } : { p: d.va, id: d.id });
  if (d.n) return touche(d.n);
  if (d.f) return F[d.f](t);
  if (d.tag) { filtre.tag = filtre.tag === d.tag ? '' : d.tag; return dessiner(true); }
  if (d.in) { lireForme(); const i = page.b.i; i.includes(d.in) ? i.splice(i.indexOf(d.in), 1) : i.push(d.in); return dessiner(true); }
  if (d.seg) {
    if (d.seg === 'ff' || d.seg === 'pays') { filtre[d.seg] = d.v; return dessiner(true); }
    if (d.seg === 'theme') csTheme(d.v);
    if (d.seg === 'bp') page.b.p = d.v;
    if (d.seg === 'bff') page.b.ff = d.v === 'ff';
    if (d.seg === 'w') page.b.w = d.v;
    if (d.seg === 'rff') page.b.ff = d.v === 'ff';
    if (d.seg === 'rp') page.b.p = d.v;
    t.parentNode.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === t));
  }
});
vue.addEventListener('input', (x) => {
  const t = x.target;
  if (t.id === 'qui') { const r = trouver(t.value); if (r) { lireForme(); page.b.r = r.id; dessiner(); } return; }
  if (t.id === 'ville') { const v = VILLES[t.value.trim()]; if (v) $(`[data-seg=bp][data-v=${v[2]}]`).click(); return; }
  if (!t.dataset.c) return;
  page.b.s[t.dataset.c] = +t.value; t.style.setProperty('--v', t.value * 10 + '%');
  const n = t.closest('.n'); n.classList.remove('nul'); $('output', n).textContent = t.value.replace('.', ',');
  $('#tot').textContent = note({ s: page.b.s }, crit());
});
vue.addEventListener('change', async (x) => {
  if (x.target.id !== 'ph' || !x.target.files[0]) return;
  try {
    const i = id(), u = await photos.reduire(x.target.files[0]); await photos.garder(i, u);
    ls.set('cs_photos', JSON.stringify([...JSON.parse(ls.get('cs_photos') || '[]'), i])); page.b.ph = i; $('[data-f=photo]').classList.add('fait'); dire('Photo ajoutée.');
  } catch { dire('Cette photo ne s’ouvre pas.'); }
});

if (ferme()) page = { p: 'code', quoi: 'ouvrir' }; else history.replaceState({ p: 'carnet' }, '');
dessiner(); synchro();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
if (navigator.storage?.persist) navigator.storage.persist().catch(() => {});
