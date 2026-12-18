/* Données : forme, fusion, note, chiffrement. Partagé par l'application et par donnees.mjs. */
export const OWNER = 'mohamed-K-L', REPO = 'cheesimo-data';

export const CRIT = [
  { id: 'viande', n: 'Viande', d: 'goût, cuisson, croûte', w: 25 },
  { id: 'fromage', n: 'Fromage', d: 'fondu, goût, quantité', w: 15 },
  { id: 'pain', n: 'Pain', d: 'moelleux, grillé, tient bien', w: 15 },
  { id: 'sauce', n: 'Sauce', d: 'goût, dosage', w: 15 },
  { id: 'equilibre', n: 'Équilibre', d: 'une bouchée, tout ensemble', w: 15 },
  { id: 'prix', n: 'Prix', d: 'ce que ça vaut pour ce prix', w: 10 },
  { id: 'chaud', n: 'Chaud et frais', d: 'à l’arrivée dans tes mains', w: 5 }
];
export const neuf = () => ({ v: 1, restos: {}, visites: {}, plus: {}, crit: { l: CRIT, m: 0 } });

/* Deux copies : pour chaque fiche, la plus récente gagne. Une fiche effacée reste marquée, sinon elle reviendrait. */
export function fusion(a, b) {
  const o = neuf();
  for (const k of ['restos', 'visites', 'plus']) {
    for (const s of [a, b]) for (const [id, f] of Object.entries((s && s[k]) || {})) if (!o[k][id] || f.m > o[k][id].m) o[k][id] = f;
  }
  for (const s of [a, b]) if (s && s.crit && s.crit.m > o.crit.m) o.crit = s.crit;
  return o;
}

/* Sur 100. Un critère non noté est ignoré : son poids se répartit sur les autres. */
export function note(v, crit) {
  let s = 0, w = 0;
  for (const c of crit) if (typeof v.s[c.id] === 'number' && c.w > 0) { s += v.s[c.id] * c.w; w += c.w; }
  return w ? Math.round(s / w * 10) : null;
}

const b64 = (u) => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
const ub64 = (s) => Uint8Array.from(atob(s.replace(/\s/g, '')), (c) => c.charCodeAt(0));
export const cleNeuve = () => b64(crypto.getRandomValues(new Uint8Array(32))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
export const cleValide = (k) => /^[\w-]{43}$/.test(k || '');
const importer = (k) => crypto.subtle.importKey('raw', ub64(k.replace(/-/g, '+').replace(/_/g, '/') + '='), 'AES-GCM', false, ['encrypt', 'decrypt']);
export async function fermer(k, octets) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await importer(k), octets));
  const o = new Uint8Array(12 + c.length); o.set(iv); o.set(c, 12); return o;
}
export const ouvrir = async (k, u) => new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.subarray(0, 12) }, await importer(k), u.subarray(12)));

/* Du code à 6 chiffres à une clé : volontairement lent. */
export async function cleCode(code, sel) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(code), 'PBKDF2', false, ['deriveBits']);
  const u = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(sel), iterations: 600000 }, k, 256));
  return b64(u).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}
export { b64, ub64 };

/* Dépôt privé de Simo : le jeton est obligatoire. */
export function depot({ base, jeton }) {
  const url = (p) => `${base}/repos/${OWNER}/${REPO}/contents/${p}`;
  const h = (x) => ({ Accept: 'application/vnd.github+json', ...(jeton ? { Authorization: 'Bearer ' + jeton } : {}), ...x });
  const faute = (r) => Object.assign(new Error('GitHub ' + r.status), { status: r.status });
  async function lire(p) {
    const r = await fetch(url(p), { headers: h(), cache: 'no-store' });
    if (r.status === 404) return null;
    if (!r.ok) throw faute(r);
    const j = await r.json();
    let brut;
    if (j.content) brut = ub64(j.content);
    else { /* au-delà de 1 Mo, GitHub ne donne que le format brut */
      const x = await fetch(url(p), { headers: h({ Accept: 'application/vnd.github.raw+json' }), cache: 'no-store' });
      if (!x.ok) throw faute(x);
      brut = new Uint8Array(await x.arrayBuffer());
    }
    return { sha: j.sha, octets: brut };
  }
  async function ecrire(p, octets, sha) {
    const r = await fetch(url(p), { method: 'PUT', headers: h({ 'Content-Type': 'application/json' }), body: JSON.stringify({ message: 'maj', content: b64(octets), ...(sha ? { sha } : {}) }) });
    if (!r.ok) throw faute(r);
  }
  return {
    lire, ecrire,
    async acces() { const r = await fetch(`${base}/repos/${OWNER}/${REPO}`, { headers: h(), cache: 'no-store' }); if (!r.ok) throw faute(r); },
    async base() { const f = await lire('carnet.json'); return f ? { sha: f.sha, d: JSON.parse(new TextDecoder().decode(f.octets)) } : { sha: null, d: neuf() }; },
    /* Relit, fusionne, écrit ; recommence si quelqu'un a écrit entre-temps. */
    async synchro(local, ecriture) {
      for (let i = 0; ; i++) {
        const { sha, d } = await this.base(), o = fusion(local, d);
        if (!ecriture || JSON.stringify(o) === JSON.stringify(fusion(d, neuf()))) return o;
        try { await ecrire('carnet.json', new TextEncoder().encode(JSON.stringify(o)), sha); return o; } catch (e) { if (i > 2 || ![409, 422].includes(e.status)) throw e; }
      }
    }
  };
}
