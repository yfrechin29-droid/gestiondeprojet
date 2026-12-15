"use strict";
/* ===== Constantes et utilitaires ===== */
const MIN = 60e3, H = 3600e3, DAY = 86400e3, DUR = 2 * H;
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pad = n => String(n).padStart(2, "0");
const fmtT = t => { const d = new Date(t); return pad(d.getHours()) + "h" + pad(d.getMinutes()); };
const fmtD = t => new Date(t).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" });
const fmtKg = n => n.toLocaleString("fr-FR", { maximumFractionDigits: 1 }) + " kg";
const isoDay = t => { const d = new Date(t); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
const parseLocal = (day, hm) => { const [y, m, d] = day.split("-").map(Number); const [hh, mm] = hm.split(":").map(Number); return new Date(y, m - 1, d, hh, mm).getTime(); };
const roundQ = t => Math.round(t / (15 * MIN)) * 15 * MIN;

const SECTEURS = [
  { id: "plouzane", nom: "Plouzané", x: 52, y: 104 },
  { id: "brest", nom: "Brest", x: 150, y: 96 },
  { id: "relecq", nom: "Le Relecq-Kerhuon", x: 247, y: 80 },
  { id: "plougastel", nom: "Plougastel-Daoulas", x: 316, y: 168 }
];
const CRIQUES0 = [
  { id: "minou", nom: "Plage du Minou", secteur: "plouzane", amb: "Yann" , lat: 48.3376, lng: -4.6135 },
  { id: "mengant", nom: "Anse de Mengant", secteur: "plouzane", amb: null , lat: 48.3445, lng: -4.564 },
  { id: "moulin", nom: "Plage du Moulin Blanc", secteur: "brest", amb: "Camille" , lat: 48.3935, lng: -4.431 },
  { id: "stmarc", nom: "Plage de Saint-Marc", secteur: "brest", amb: "Nolwenn" , lat: 48.3925, lng: -4.4475 },
  { id: "kerhuon", nom: "Anse de Kerhuon", secteur: "relecq", amb: "Maryse" , lat: 48.4, lng: -4.405 },
  { id: "passage", nom: "Cale du Passage", secteur: "relecq", amb: null , lat: 48.3955, lng: -4.3965 },
  { id: "tinduff", nom: "Anse de Tinduff", secteur: "plougastel", amb: "Erwan" , lat: 48.3374, lng: -4.3705 },
  { id: "lauber", nom: "Presqu'île de Lauberlac'h", secteur: "plougastel", amb: null , lat: 48.337, lng: -4.41 }
];
const CATS = [
  { id: "plastique", ico: "🧴", nom: "Plastiques", aide: "Bouteilles, emballages", col: "var(--c1)" },
  { id: "megots", ico: "🚬", nom: "Mégots", aide: "Filtres de cigarettes", col: "var(--c2)" },
  { id: "verre", ico: "🍾", nom: "Verre", aide: "Bouteilles, tessons", col: "var(--c3)" },
  { id: "filets", ico: "🪢", nom: "Filets et cordages", aide: "Pêche et plaisance", col: "var(--c4)" },
  { id: "metal", ico: "🥫", nom: "Métal", aide: "Canettes, ferraille", col: "var(--c5)" },
  { id: "autres", ico: "🧦", nom: "Autres", aide: "Textile, mousse, divers", col: "var(--c6)" }
];

/* ===== Modèle de marée simplifié (indicatif) ===== */
const LW0 = new Date(2026, 10, 11, 0, 30).getTime();      // une basse mer de référence
const SEMI = 12.4206 * H;                                  // période semi-diurne
const SPRING = new Date(2026, 10, 11, 12, 0).getTime();    // vive-eau de référence
const SYN = 14.765 * DAY;                                  // cycle vive-eau / morte-eau
const mNearestLW = t => LW0 + Math.round((t - LW0) / SEMI) * SEMI;
const mNextLW = t => LW0 + Math.ceil((t - LW0) / SEMI) * SEMI;
const mCoefAt = t => Math.max(25, Math.min(115, Math.round(70 + 40 * Math.cos(2 * Math.PI * (t - SPRING) / SYN))));
const mLevelAt = t => { const c = mCoefAt(mNearestLW(t)) / 120; return 0.5 - 0.5 * c * Math.cos(2 * Math.PI * (t - LW0) / SEMI); };

/* ===== Marées réelles (Stormglass), avec repli sur le modèle ===== */
// ⚠️ Pour tester en local uniquement : ne publiez jamais votre clé (GitHub, site en ligne).
const STORMGLASS_KEY = "";                  // collez votre clé entre les guillemets
const BREST = { lat: 48.383, lng: -4.495 };
const TIDE_CACHE = "maree-claire-tides-v1";
let EXT = [];                               // extrêmes triés : { t, h, type: "low" | "high" }
let TIDE_REAL = false;

const covered = t => EXT.length > 1 && t >= EXT[0].t && t <= EXT[EXT.length - 1].t;
const lows = () => EXT.filter(e => e.type === "low");
const closest = (list, t) => list.reduce((b, e) => (!b || Math.abs(e.t - t) < Math.abs(b.t - t) ? e : b), null);

const nearestLW = t => { if (covered(t)) { const e = closest(lows(), t); if (e) return e.t; } return mNearestLW(t); };
const nextLW = t => { if (covered(t)) { const e = lows().find(e => e.t >= t); if (e) return e.t; } return mNextLW(t); };
// Coefficient estimé à partir du marnage à Brest (unité de hauteur ≈ 6,1 m pour un coef 100)
const coefAt = t => {
  if (covered(t)) {
    const low = closest(lows(), t), high = low && closest(EXT.filter(e => e.type === "high"), low.t);
    if (low && high) return Math.max(20, Math.min(120, Math.round((high.h - low.h) / 6.1 * 100)));
  }
  return mCoefAt(t);
};
// Niveau normalisé 0..1 pour la courbe (interpolation en cosinus entre deux extrêmes)
const levelAt = t => {
  if (covered(t)) {
    const i = EXT.findIndex(e => e.t > t);
    if (i > 0) {
      const a = EXT[i - 1], b = EXT[i], f = (t - a.t) / (b.t - a.t);
      const h = a.h + (b.h - a.h) * (1 - Math.cos(Math.PI * f)) / 2;
      return Math.max(0, Math.min(1, (h + 3.8) / 7.6));
    }
  }
  return mLevelAt(t);
};

async function loadTides() {
  try {
    const c = JSON.parse(localStorage.getItem(TIDE_CACHE) || "null");
    if (c && Date.now() - c.fetched < 12 * H && c.ext && c.ext.length) { EXT = c.ext; return true; }
  } catch (e) {}
  if (!STORMGLASS_KEY) return false;
  try {
    const start = Math.floor((Date.now() - DAY) / 1000), end = Math.floor((Date.now() + 10 * DAY) / 1000);
    const url = `https://api.stormglass.io/v2/tide/extremes/point?lat=${BREST.lat}&lng=${BREST.lng}&start=${start}&end=${end}`;
    const r = await fetch(url, { headers: { Authorization: STORMGLASS_KEY } });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const j = await r.json();
    EXT = (j.data || []).map(d => ({ t: Date.parse(d.time), h: d.height, type: d.type })).sort((a, b) => a.t - b.t);
    if (!EXT.length) throw new Error("réponse vide");
    try { localStorage.setItem(TIDE_CACHE, JSON.stringify({ fetched: Date.now(), ext: EXT })); } catch (e) {}
    return true;
  } catch (e) {
    console.warn("Marées réelles indisponibles, modèle simplifié utilisé :", e);
    EXT = [];
    return false;
  }
}
const sociableLW = dayMs => { const d = new Date(dayMs); d.setHours(7, 0, 0, 0); return nextLW(d.getTime()); };
function tideInfo(start) {
  const mid = start + DUR / 2, lw = nearestLW(mid), d = Math.abs(mid - lw) / MIN, coef = coefAt(lw);
  const level = d <= 45 ? "good" : d <= 90 ? "ok" : "poor";
  const label = level === "good" ? "Calée sur la basse mer" : level === "ok" ? "Un peu loin de la basse mer" : "Estran peu découvert";
  return { lw, coef, level, label, ideal: roundQ(lw - DUR / 2) };
}
const coefNote = c => c >= 95 ? "grande marée, grand estran découvert" : c >= 70 ? "vive-eau" : c >= 45 ? "marée moyenne" : "morte-eau, estran limité";

/* ===== Données de démonstration et état ===== */
function seed() {
  const now = Date.now();
  const slot = (off, shiftMin = 0) => roundQ(sociableLW(now + off * DAY) - H + shiftMin * MIN);
  const sorties = [
    { id: "s1", titre: "Laisse de mer du Minou", criqueId: "minou", start: slot(1), places: 20, org: "Yann", parts: ["Yann", "Awena", "Tom", "Inès"] },
    { id: "s2", titre: "Ramassage étudiant au Moulin Blanc", criqueId: "moulin", start: slot(3), places: 30, org: "Camille", parts: ["Camille", "Maël", "Lou", "Sacha", "Jade", "Ewen", "Nina", "Théo"] },
    { id: "s3", titre: "Kerhuon en famille", criqueId: "kerhuon", start: slot(5), places: 15, org: "Maryse", parts: ["Maryse", "Gaël", "Anna", "Lena"] },
    { id: "s4", titre: "Tinduff : filets et cordages", criqueId: "tinduff", start: slot(6), places: 12, org: "Erwan", parts: ["Erwan", "Soazig", "Paul", "Clara", "Mathis"] },
    { id: "s5", titre: "Saint-Marc au coucher du soleil", criqueId: "stmarc", start: slot(9, 170), places: 25, org: "Nolwenn", parts: ["Nolwenn", "Alex", "Léa"] },
    { id: "s6", titre: "Lauberlac'h : grande marée", criqueId: "lauber", start: slot(11, 50), places: 18, org: "Erwan", parts: ["Erwan", "Hugo"] },
    { id: "p1", titre: "Minou, première sortie", criqueId: "minou", start: slot(-3), places: 20, org: "Yann", parts: ["Yann", "Awena", "Tom", "Maël"] },
    { id: "p2", titre: "Moulin Blanc, nettoyage de printemps", criqueId: "moulin", start: slot(-8), places: 30, org: "Camille", parts: ["Camille", "Lou", "Sacha", "Jade"] },
    { id: "p3", titre: "Kerhuon, anse du bout", criqueId: "kerhuon", start: slot(-14), places: 15, org: "Maryse", parts: ["Maryse", "Gaël", "Anna"] },
    { id: "p4", titre: "Tinduff, estran de vive-eau", criqueId: "tinduff", start: slot(-20), places: 12, org: "Erwan", parts: ["Erwan", "Soazig", "Paul"] }
  ];
  const kg = (plastique, megots, verre, filets, metal, autres) => ({ plastique, megots, verre, filets, metal, autres });
  const bilans = [
    ["p1", "Yann", kg(14, 1.2, 9, 3, 2, 5)], ["p1", "Awena", kg(8, .8, 4, 0, 1, 3)], ["p1", "Tom", kg(11, 1, 6, 2, 1.5, 4)],
    ["p2", "Camille", kg(18, 2.4, 12, 1, 3, 6)], ["p2", "Lou", kg(9, 1.6, 5, 0, 2, 4)], ["p2", "Sacha", kg(12, 1.9, 7, 0, 1, 2)],
    ["p3", "Maryse", kg(10, .6, 8, 4, 2, 5)], ["p3", "Gaël", kg(7, .5, 3, 6, 1, 2)],
    ["p4", "Erwan", kg(6, .4, 2, 28, 3, 7)], ["p4", "Soazig", kg(5, .3, 1, 22, 1, 3)], ["p4", "Paul", kg(4, .2, 2, 16, 0, 2)]
  ].map((b, i) => ({ id: "b" + i, sortieId: b[0], pseudo: b[1], ts: now - 5 * DAY, kg: b[2] }));
  return { v: 1, me: "Lila", tab: "sorties", filtre: "tous", sorties, bilans, criques: CRIQUES0.map(c => ({ ...c })), signalements: seedSignalements(now) };
}
function seedSignalements(now) {
  return [
    { id: "r1", criqueId: "passage", type: "filets", note: "Gros paquet de cordages coincé dans les rochers, côté cale.", par: "Gaël", ts: now - 2 * DAY, votes: ["Gaël", "Anna", "Tom"], resolu: false },
    { id: "r2", criqueId: "mengant", type: "plastique", note: "Laisse de mer très chargée après le coup de vent.", par: "Awena", ts: now - DAY, votes: ["Awena", "Yann"], resolu: false },
    { id: "r3", criqueId: "lauber", type: "verre", note: "Tessons de bouteilles près de l'escalier d'accès.", par: "Hugo", ts: now - 3 * H, votes: ["Hugo"], resolu: false }
  ];
}
const KEY = "maree-claire-v1";
let state;
function load() {
  try { const raw = localStorage.getItem(KEY); if (raw) { const s = JSON.parse(raw); if (s && s.v === 1 && s.sorties && s.bilans && s.criques) { if (!Array.isArray(s.signalements)) s.signalements = seedSignalements(Date.now()); s.criques.forEach(c => { const o = CRIQUES0.find(x => x.id === c.id); if (o && c.lat == null) { c.lat = o.lat; c.lng = o.lng; } }); return s; } } } catch (e) {}
  return seed();
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
const crique = id => state.criques.find(c => c.id === id);
const secteur = id => SECTEURS.find(s => s.id === id);
const upcoming = () => state.sorties.filter(s => s.start + DUR > Date.now()).sort((a, b) => a.start - b.start);

/* ===== Calculs d'impact ===== */
function totals(list) {
  const byCat = {}, bySect = {}; let kg = 0;
  CATS.forEach(c => byCat[c.id] = 0); SECTEURS.forEach(s => bySect[s.id] = 0);
  list.forEach(b => {
    const so = state.sorties.find(x => x.id === b.sortieId), cr = so && crique(so.criqueId);
    CATS.forEach(c => { const v = b.kg[c.id] || 0; byCat[c.id] += v; kg += v; if (cr) bySect[cr.secteur] += v; });
  });
  return { kg, byCat, bySect };
}
function myStats() {
  const mine = state.bilans.filter(b => b.pseudo === state.me), t = totals(mine);
  return { kg: t.kg, byCat: t.byCat, sorties: new Set(mine.map(b => b.sortieId)).size, adopted: state.criques.filter(c => c.amb === state.me).length, signals: state.signalements.filter(r => r.par === state.me).length };
}

/* ===== Grades des Goélands de la rade ===== */
const GRADES = [
  { kg: 0, nom: "Œuf de goéland", txt: "Tout commence par une première sortie." },
  { kg: 1, nom: "Poussin", txt: "Premier kilo retiré de la rade." },
  { kg: 10, nom: "Goéland juvénile", txt: "Le plumage brun des débuts, mais déjà efficace." },
  { kg: 30, nom: "Goéland argenté", txt: "Un pilier des sorties du week-end." },
  { kg: 75, nom: "Goéland marin", txt: "Le plus grand goéland de nos côtes. Respect." }
];
function grade(kg) {
  let i = 0; GRADES.forEach((g, j) => { if (kg >= g.kg) i = j; });
  const cur = GRADES[i], next = GRADES[i + 1];
  const pct = next ? Math.round((kg - cur.kg) / (next.kg - cur.kg) * 100) : 100;
  return { cur, next, pct, rank: i };
}
const GULL = (size = 40) => `<svg viewBox="0 0 48 48" width="${size}" height="${size}" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="#0b3a53"/><path d="M6 21.5C10 15 16.5 14.5 21.5 21L24 23.5 26.5 21C31.5 14.5 38 15 42 21.5 36.5 19 31 20.5 27 25.5L24 28.5 21 25.5C17 20.5 11.5 19 6 21.5z" fill="#fff"/><ellipse cx="24" cy="25.5" rx="2.6" ry="4" fill="#fff"/><circle cx="24" cy="21.2" r="2.5" fill="#fff"/><path d="M22.9 22.6h2.2L24 25z" fill="#f5b301"/></svg>`;

/* ===== Sensibilisation : le saviez-vous ? ===== */
const FACTS = [
  "Un seul mégot peut polluer jusqu'à 500 litres d'eau : il relâche nicotine et métaux lourds.",
  "Une bouteille en plastique mettrait de 100 à 1 000 ans à se dégrader en mer, en se fragmentant en microplastiques.",
  "Environ 80 % des déchets retrouvés en mer viennent de la terre : rues, égouts, rivières et plages.",
  "L'Élorn et l'Aulne se jettent dans la rade : un déchet jeté en amont peut finir sur nos plages.",
  "Les filets perdus continuent de piéger poissons et oiseaux pendant des années : c'est la « pêche fantôme ».",
  "Le verre ne se dégrade quasiment pas : un tesson peut rester des milliers d'années sur l'estran.",
  "Les goélands avalent parfois des morceaux de plastique en les confondant avec de la nourriture.",
  "La laisse de mer naturelle (algues, coquillages) est utile à l'écosystème : on ne ramasse que les déchets humains !"
];
const ago = ts => { const m = Math.round((Date.now() - ts) / MIN); return m < 60 ? `il y a ${Math.max(1, m)} min` : m < 1440 ? `il y a ${Math.round(m / 60)} h` : `il y a ${Math.round(m / 1440)} j`; };
const BADGES = [
  { id: "premiere", nom: "Première marée", txt: "Déclarer une première collecte", ok: s => s.sorties >= 1 },
  { id: "dix", nom: "Dix kilos", txt: "Ramasser 10 kg au total", ok: s => s.kg >= 10 },
  { id: "cinquante", nom: "Cinquante kilos", txt: "Ramasser 50 kg au total", ok: s => s.kg >= 50 },
  { id: "fidele", nom: "Fidèle des marées", txt: "Participer à 3 sorties", ok: s => s.sorties >= 3 },
  { id: "plastique", nom: "Chasseur·se de plastique", txt: "5 kg de plastiques ramassés", ok: s => s.byCat.plastique >= 5 },
  { id: "megots", nom: "Zéro mégot", txt: "Déclarer des mégots collectés", ok: s => s.byCat.megots > 0 },
  { id: "gardien", nom: "Gardien·ne de crique", txt: "Adopter une crique", ok: s => s.adopted >= 1 },
  { id: "sentinelle", nom: "Sentinelle de la rade", txt: "Signaler un point noir", ok: s => s.signals >= 1 }
];
const unlocked = () => { const s = myStats(); return BADGES.filter(b => b.ok(s)).map(b => b.id); };

/* ===== Vues ===== */
const ICONS = {
  sorties: '<path d="M4 6h16M4 12h16M4 18h10"/>',
  carte: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.4"/>',
  proposer: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
  impact: '<path d="M12 3s6 6.2 6 10.5a6 6 0 0 1-12 0C6 9.2 12 3 12 3z"/>',
  rade: '<path d="M2 9c3-3 5 3 8 0s5 3 8 0 3 0 4-1M2 15c3-3 5 3 8 0s5 3 8 0 3 0 4-1"/>'
};
const TABS = [["sorties", "Sorties"], ["carte", "Carte"], ["proposer", "Proposer"], ["impact", "Mon impact"], ["rade", "La rade"]];

function tideHero() {
  const now = Date.now(), d0 = new Date(now); d0.setHours(0, 0, 0, 0);
  const t0 = d0.getTime(), W = 360, X0 = 8, X1 = 352, YT = 14, YB = 62;
  const x = t => X0 + (t - t0) / DAY * (X1 - X0), y = t => YB - levelAt(t) * (YB - YT);
  let path = "";
  for (let t = t0; t <= t0 + DAY; t += 15 * MIN) path += (path ? "L" : "M") + x(t).toFixed(1) + " " + y(t).toFixed(1);
  const lws = []; for (let t = nextLW(t0); t < t0 + DAY; t = nextLW(t + MIN)) lws.push(t);
  const marks = lws.map(t => `<circle cx="${x(t).toFixed(1)}" cy="${y(t).toFixed(1)}" r="4" fill="var(--buoy)"/><text x="${x(t).toFixed(1)}" y="${YB + 18}" text-anchor="middle" font-size="11" fill="currentColor" font-family="var(--mono)">${fmtT(t)}</text>`).join("");
  const ticks = [0, 6, 12, 18, 24].map(h => `<line x1="${x(t0 + h * H).toFixed(1)}" x2="${x(t0 + h * H).toFixed(1)}" y1="${YT}" y2="${YB}" stroke="var(--hero-soft)" stroke-opacity=".25"/>`).join("");
  const nx = x(now), ny = y(now), nl = nextLW(now), mins = Math.round((nl - now) / MIN);
  const rel = mins >= 60 ? Math.floor(mins / 60) + " h " + pad(mins % 60) : mins + " min";
  return `<section class="hero" aria-label="Marée du jour à Brest">
    <p class="eyebrow">Brest · ${fmtD(now)}</p>
    <h2>Prochaine basse mer à ${fmtT(nl)}</h2>
    <p class="sub">Dans ${rel}, coefficient <span class="mono">${coefAt(nl)}</span> (${coefNote(coefAt(nl))})</p>
    <svg viewBox="0 0 ${W} 86" role="img" aria-label="Courbe de marée de la journée, basses mers à ${lws.map(fmtT).join(" et ")}">
      ${ticks}<path d="${path}L${X1} ${YB}L${X0} ${YB}Z" fill="var(--hero-soft)" fill-opacity=".18"/><path d="${path}" fill="none" stroke="var(--hero-soft)" stroke-width="2.2"/>
      ${marks}<line x1="${nx.toFixed(1)}" x2="${nx.toFixed(1)}" y1="${YT - 4}" y2="${YB}" stroke="var(--hero-ink)" stroke-dasharray="3 3"/><circle cx="${nx.toFixed(1)}" cy="${ny.toFixed(1)}" r="4" fill="var(--hero-ink)"/>
    </svg>
    <p class="note">${TIDE_REAL ? "Horaires Stormglass, coefficient estimé." : "Horaires indicatifs (modèle simplifié)."} Vérifiez les horaires officiels du SHOM avant toute sortie.</p>
  </section>`;
}

function sortieCard(s) {
  const cr = crique(s.criqueId), se = secteur(cr.secteur), t = tideInfo(s.start);
  const mine = s.parts.includes(state.me), full = s.parts.length >= s.places, isOrg = s.org === state.me;
  const pct = Math.min(100, Math.round(s.parts.length / s.places * 100));
  const doneByMe = state.bilans.some(b => b.sortieId === s.id && b.pseudo === state.me);
  let acts = "";
  if (isOrg) acts += `<span class="pill">Vous organisez</span>`;
  else if (mine) acts += `<button class="btn small" data-act="join" data-id="${s.id}">Se désinscrire</button>`;
  else acts += `<button class="btn primary small" data-act="join" data-id="${s.id}" ${full ? "disabled" : ""}>${full ? "Complet" : "Rejoindre"}</button>`;
  if (mine || isOrg) acts += `<button class="btn small" data-act="declare" data-id="${s.id}">${doneByMe ? "Modifier mon bilan" : "Déclarer ma collecte"}</button><button class="btn small" data-act="ics" data-id="${s.id}" aria-label="Ajouter à mon agenda">📅 Agenda</button>`;
  const alerts = state.signalements.filter(r => !r.resolu && r.criqueId === s.criqueId).length;
  return `<article class="sortie ${t.level}">
    <div class="when"><span>${fmtD(s.start)}</span><span class="hour mono">${fmtT(s.start)}</span><span>à ${fmtT(s.start + DUR)}</span></div>
    <div class="body">
      <h3>${esc(s.titre)}</h3>
      <p class="where">${esc(cr.nom)} · ${se.nom}</p>
      <p class="tide"><span class="mono">Basse mer ${fmtT(t.lw)} · coef ${t.coef}</span><span class="pill ${t.level}">${t.label}</span></p>
      <div class="places"><div class="bar" aria-hidden="true"><i style="width:${pct}%"></i></div><span>${s.parts.length} / ${s.places} inscrit·e·s</span></div>
      <p class="where">Ambassadeur·rice : ${esc(s.org)}</p>
      ${alerts ? `<p class="alertline">⚠️ ${alerts} point${alerts > 1 ? "s" : ""} noir${alerts > 1 ? "s" : ""} signalé${alerts > 1 ? "s" : ""} sur cette crique</p>` : ""}
      <div class="actions">${acts}</div>
    </div></article>`;
}

function viewSorties() {
  const f = state.filtre, list = upcoming().filter(s => f === "tous" || crique(s.criqueId).secteur === f);
  const chips = [{ id: "tous", nom: "Tous les secteurs" }, ...SECTEURS].map(c => `<button class="chip" data-act="filter" data-id="${c.id}" aria-pressed="${f === c.id}">${c.nom}</button>`).join("");
  const fi = ((state.fact ?? Math.floor(Date.now() / DAY)) % FACTS.length + FACTS.length) % FACTS.length;
  const fact = `<aside class="fact"><span class="fact-ico" aria-hidden="true">💡</span><div><b>Le saviez-vous ?</b><p>${FACTS[fi]}</p></div><button class="btn small" data-act="fact" aria-label="Autre anecdote">Suivant</button></aside>`;
  return tideHero() + fact + `<div class="chips" role="group" aria-label="Filtrer par secteur">${chips}</div>
    <h2 class="section-title">Prochaines sorties <small>${list.length} à venir</small></h2>
    <div class="list">${list.length ? list.map(sortieCard).join("") : `<div class="empty">Aucune sortie prévue dans ce secteur. Proposez la première depuis l'onglet « Proposer ».</div>`}</div>`;
}

function reportCard(r) {
  const cr = crique(r.criqueId), cat = CATS.find(c => c.id === r.type) || CATS[5], seen = r.votes.includes(state.me);
  return `<article class="report"><span class="report-ico" aria-hidden="true">${cat.ico}</span><div class="body">
      <b>${esc(cr.nom)}</b><small>${cat.nom} · ${secteur(cr.secteur).nom} · ${ago(r.ts)} par ${esc(r.par)}</small>
      ${r.note ? `<p>${esc(r.note)}</p>` : ""}
      <div class="actions"><button class="btn small" data-act="vote" data-id="${r.id}" aria-pressed="${seen}">👀 Je l'ai vu aussi · ${r.votes.length}</button>
      <button class="btn primary small" data-act="organize" data-id="${r.criqueId}">Organiser une sortie ici</button></div></div></article>`;
}
function viewCarte() {
  const up = upcoming(), cnt = id => up.filter(s => crique(s.criqueId).secteur === id).length;
  const reports = state.signalements.filter(r => !r.resolu).sort((a, b) => b.votes.length - a.votes.length || b.ts - a.ts);
  const markers = SECTEURS.map(s => {
    const n = cnt(s.id), al = state.signalements.filter(r => !r.resolu && crique(r.criqueId).secteur === s.id).length;
    return `<g class="marker" data-act="sector" data-id="${s.id}" role="button" tabindex="0" aria-label="${s.nom}, ${n} sortie(s) à venir${al ? ", " + al + " point(s) noir(s)" : ""}">
      <circle cx="${s.x}" cy="${s.y}" r="13"/><text class="n" x="${s.x}" y="${s.y + 4}">${n}</text>
      ${al ? `<g class="alert"><circle cx="${s.x + 12}" cy="${s.y - 11}" r="7"/><text x="${s.x + 12}" y="${s.y - 7.5}">!</text></g>` : ""}
      <text x="${s.id === "plougastel" ? s.x + 14 : s.x}" y="${s.y + (s.id === "plougastel" ? 30 : -19)}" text-anchor="${s.id === "plougastel" ? "end" : "middle"}" font-weight="600">${s.nom}</text></g>`;
  }).join("");
  const rows = SECTEURS.map(se => {
    const cs = state.criques.filter(c => c.secteur === se.id).map(c => {
      const mine = c.amb === state.me;
      const right = c.amb ? (mine ? `<button class="btn small" data-act="adopt" data-id="${c.id}">Quitter</button>` : `<span class="pill">Adoptée</span>`) : `<button class="btn primary small" data-act="adopt" data-id="${c.id}">Adopter</button>`;
      return `<div class="crique"><div><b>${esc(c.nom)}</b><small>${c.amb ? "Ambassadeur·rice : " + esc(c.amb) : "Pas encore d'ambassadeur·rice"}</small></div>${right}</div>`;
    }).join("");
    return `<h3 style="font-size:1rem;margin-top:12px">${se.nom}</h3>${cs}`;
  }).join("");
  return `<h2 class="section-title">La rade en un coup d'œil <small>sorties à venir</small></h2>
    <div class="mapbox">${window.L ? `<div id="map" role="region" aria-label="Carte de la rade de Brest"></div>` : `<svg viewBox="0 0 360 300" role="group" aria-label="Schéma de la rade de Brest avec les quatre secteurs">
      <rect width="360" height="300" rx="8" fill="var(--land)"/>
      <path d="M0 132 L40 120 L90 123 L150 104 L205 98 L240 92 L252 64 L284 46 L294 62 L283 98 L300 130 L332 148 L342 200 L312 242 L272 272 L200 272 L150 252 L100 232 L60 202 L38 172 L0 164 Z" fill="var(--water)" stroke="var(--coast)" stroke-width="1.5"/>
      ${markers}</svg>`}
      <p class="foot" style="padding:6px 6px 2px">${window.L ? "Touchez une crique pour voir ses sorties ou organiser un ramassage. Rouge : point noir signalé." : "Carte hors ligne (schéma). Connectez-vous à Internet pour la vraie carte."}</p></div>
    <h2 class="section-title">Points noirs signalés <small>${reports.length} à nettoyer</small></h2>
    <button class="btn primary" data-act="report">Signaler un point noir</button>
    <div class="list">${reports.length ? reports.map(reportCard).join("") : `<div class="empty">Aucun point noir en attente. La rade vous dit merci !</div>`}</div>
    <h2 class="section-title">Criques à adopter</h2>
    <div class="panel">${rows}</div>`;
}

function formDefaults() {
  const t = nextLW(Date.now() + 18 * H), ideal = roundQ(sociableLW(Date.now() + DAY) - H);
  return { day: isoDay(ideal), hm: pad(new Date(ideal).getHours()) + ":" + pad(new Date(ideal).getMinutes()) };
}
function viewProposer() {
  const d = formDefaults(), pre = state.prefill; state.prefill = null;
  const opts = SECTEURS.map(se => `<optgroup label="${se.nom}">${state.criques.filter(c => c.secteur === se.id).map(c => `<option value="${c.id}" ${pre === c.id ? "selected" : ""}>${esc(c.nom)}</option>`).join("")}</optgroup>`).join("");
  return `<h2 class="section-title">Proposer une sortie <small>en tant que ${esc(state.me)}</small></h2>
    <form class="panel" id="createForm" novalidate>
      <label for="f-titre">Titre <span class="hint">Facultatif : on en propose un à partir de la crique</span><input type="text" id="f-titre" maxlength="60" placeholder="Ex. Ramassage de la laisse de mer"></label>
      <label for="f-crique">Crique<select id="f-crique">${opts}</select></label>
      <div class="row2">
        <label for="f-date">Date<input type="date" id="f-date" value="${d.day}" min="${isoDay(Date.now())}"></label>
        <label for="f-heure">Heure de début<input type="time" id="f-heure" value="${d.hm}" step="900"></label>
      </div>
      <div class="tidehint" id="hint" aria-live="polite"></div>
      <label for="f-places">Nombre de places<input type="number" id="f-places" min="2" max="80" value="15"></label>
      <label class="check" for="f-adopt" id="adoptRow"><input type="checkbox" id="f-adopt" checked> J'adopte aussi cette crique</label>
      <p class="err" id="err" role="alert"></p>
      <button class="btn primary" type="submit">Publier la sortie</button>
    </form>`;
}
function updateHint() {
  const day = $("#f-date").value, hm = $("#f-heure").value, hint = $("#hint");
  if (!day || !hm) { hint.textContent = "Choisissez une date et une heure pour voir la marée."; return; }
  const start = parseLocal(day, hm), t = tideInfo(start);
  hint.className = "tidehint " + t.level;
  hint.innerHTML = `<span><b class="mono">Basse mer ${fmtT(t.lw)} · coef ${t.coef}</b> (${coefNote(t.coef)}). ${t.label}.</span>` +
    (t.level === "good" ? "" : `<button type="button" class="btn small" data-act="snap" style="align-self:flex-start">Caler sur la basse mer (${fmtT(t.ideal)})</button>`);
  const cr = crique($("#f-crique").value); $("#adoptRow").style.display = cr && !cr.amb ? "" : "none";
}

function viewImpact() {
  const s = myStats(), ok = unlocked(), bottles = Math.round(s.byCat.plastique * 40);
  const badges = BADGES.map(b => {
    const on = ok.includes(b.id);
    return `<div class="badge ${on ? "" : "locked"}"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="${on ? "var(--buoy)" : "none"}" stroke="${on ? "var(--buoy)" : "var(--muted)"}" stroke-width="2"/>${on ? '<path d="M12 21l6 6 11-13" fill="none" stroke="var(--on-buoy)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' : '<path d="M20 12v9M20 27v.5" stroke="var(--muted)" stroke-width="2.5" stroke-linecap="round"/>'}</svg><div><b>${b.nom}</b><small>${on ? "Débloqué" : b.txt}</small></div></div>`;
  }).join("");
  const g = grade(s.kg);
  const gradeCard = `<section class="grade panel">${GULL(52)}<div><small>Grade ${g.rank + 1} / ${GRADES.length}</small><b>${g.cur.nom}</b><p>${g.cur.txt}</p>
      ${g.next ? `<div class="track" aria-hidden="true"><i style="width:${g.pct}%"></i></div><small>Encore ${fmtKg(Math.max(0, g.next.kg - s.kg))} pour devenir ${g.next.nom}</small>` : `<small>Grade maximal atteint !</small>`}</div></section>`;
  return `<section class="big"><p style="font-size:.85rem;color:var(--hero-soft)">Collecté par ${esc(state.me)}</p>
      <p class="num mono">${s.kg.toLocaleString("fr-FR", { maximumFractionDigits: 1 })}<small>kg</small></p>
      <div class="stats"><div><b>${s.sorties}</b>sortie${s.sorties > 1 ? "s" : ""}</div><div><b>${s.adopted}</b>crique${s.adopted > 1 ? "s" : ""} adoptée${s.adopted > 1 ? "s" : ""}</div><div><b>${bottles}</b>bouteilles env.</div></div></section>
    ${gradeCard}
    ${s.sorties ? "" : `<div class="empty">Vous n'avez pas encore déclaré de collecte. Rejoignez une sortie puis touchez « Déclarer ma collecte ».</div>`}
    <h2 class="section-title">Mes badges <small>${ok.length} / ${BADGES.length}</small></h2>
    <div class="badges">${badges}</div>
    <button class="btn primary" data-act="share">Partager mon impact</button>`;
}

function viewRade() {
  const t = totals(state.bilans), goal = 1000, pct = Math.min(100, Math.round(t.kg / goal * 100));
  const benevoles = new Set(state.bilans.map(b => b.pseudo)).size, sorties = new Set(state.bilans.map(b => b.sortieId)).size;
  const maxC = Math.max(1, ...Object.values(t.byCat)), maxS = Math.max(1, ...Object.values(t.bySect));
  const cats = CATS.map(c => `<div class="hbar"><span><span class="ico" aria-hidden="true">${c.ico}</span>${c.nom}</span><div class="track"><i style="width:${t.byCat[c.id] / maxC * 100}%;background:${c.col}"></i></div><span class="v">${fmtKg(t.byCat[c.id])}</span></div>`).join("");
  const MED = ["🥇", "🥈", "🥉"];
  const secs = SECTEURS.slice().sort((a, b) => t.bySect[b.id] - t.bySect[a.id]).map((s, i) => `<div class="hbar"><span>${MED[i] || "　"} ${s.nom}</span><div class="track"><i style="width:${t.bySect[s.id] / maxS * 100}%;background:var(--c1)"></i></div><span class="v">${fmtKg(t.bySect[s.id])}</span></div>`).join("");
  const byP = {}; state.bilans.forEach(b => { byP[b.pseudo] = (byP[b.pseudo] || 0) + Object.values(b.kg).reduce((a, v) => a + v, 0); });
  if (!(state.me in byP)) byP[state.me] = 0;
  const ranked = Object.entries(byP).sort((a, b) => b[1] - a[1]), myPos = ranked.findIndex(([p]) => p === state.me);
  const top = ranked.slice(0, 5).map(([p, k], i) => `<li class="${p === state.me ? "me-row" : ""}"><span>${MED[i] || i + 1 + "."} ${esc(p)} <small>${grade(k).cur.nom}</small></span><b class="mono">${fmtKg(k)}</b></li>`).join("")
    + (myPos >= 5 ? `<li class="me-row"><span>${myPos + 1}. ${esc(state.me)} <small>${grade(byP[state.me]).cur.nom}</small></span><b class="mono">${fmtKg(byP[state.me])}</b></li>` : "");
  const feed = state.bilans.slice().sort((a, b) => b.ts - a.ts).slice(0, 5).map(b => {
    const so = state.sorties.find(x => x.id === b.sortieId), cr = so && crique(so.criqueId), k = Object.values(b.kg).reduce((a, v) => a + v, 0);
    return `<li><span>${esc(b.pseudo)} · ${cr ? esc(cr.nom) : ""}</span><b class="mono">${fmtKg(k)}</b></li>`;
  }).join("");
  return `<section class="big"><p style="font-size:.85rem;color:var(--hero-soft)">Retiré de la rade par la communauté</p>
      <p class="num mono">${t.kg.toLocaleString("fr-FR", { maximumFractionDigits: 0 })}<small>kg</small></p>
      <div class="stats"><div><b>${benevoles}</b>bénévoles</div><div><b>${sorties}</b>sorties</div><div><b>${state.criques.filter(c => c.amb).length}/${state.criques.length}</b>criques adoptées</div></div></section>
    <div class="goal panel" style="padding:14px"><b>Objectif collectif : une tonne</b><div class="track" role="progressbar" aria-valuemin="0" aria-valuemax="${goal}" aria-valuenow="${Math.round(t.kg)}"><i style="width:${pct}%"></i></div><span class="foot">${pct} % de l'objectif atteint</span></div>
    <h2 class="section-title">Par type de déchet</h2><div class="panel" style="padding:10px 14px">${cats}</div>
    <h2 class="section-title">Coupe de la rade <small>classement des secteurs</small></h2><div class="panel" style="padding:10px 14px">${secs}</div>
    <h2 class="section-title">Top goélands <small>bénévoles les plus actifs</small></h2><div class="panel"><ul class="feed">${top}</ul></div>
    <h2 class="section-title">Derniers bilans</h2><div class="panel"><ul class="feed">${feed}</ul></div>
    <p class="foot">Lieux, sorties et bilans de démonstration. Les données sont enregistrées uniquement dans ce navigateur.</p>
    <button class="btn small" data-act="reset" style="align-self:flex-start">Réinitialiser la démo</button>`;
}

/* ===== Rendu et interactions ===== */
function render() {
  $("#meBtn").innerHTML = `<span>Pseudo</span> <strong>${esc(state.me)}</strong>`;
  $("#tabs").innerHTML = TABS.map(([id, nom]) => `<button data-act="tab" data-id="${id}" ${state.tab === id ? 'aria-current="page"' : ""}><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[id]}</svg>${nom}</button>`).join("");
  const v = { sorties: viewSorties, carte: viewCarte, proposer: viewProposer, impact: viewImpact, rade: viewRade }[state.tab]();
  $("#view").innerHTML = v;
  if (state.tab === "proposer") updateHint();
  initMap();
}

/* ===== Vraie carte (Leaflet + OpenStreetMap, sans clé API) ===== */
let MAP = null;
function initMap() {
  if (MAP) { MAP.remove(); MAP = null; }
  const box = $("#map"); if (!box || !window.L) return;
  MAP = L.map(box, { scrollWheelZoom: false, zoomControl: true, zoomSnap: 0.5 });
  const IGN = "Carte &copy; <a href=\"https://www.ign.fr\">IGN</a> Géoplateforme";
  const ign = (layer, fmt) => L.tileLayer(`https://data.geopf.fr/wmts?REQUEST=GetTile&SERVICE=WMTS&VERSION=1.0.0&STYLE=normal&TILEMATRIXSET=PM&FORMAT=${fmt}&LAYER=${layer}&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}`, { maxZoom: 19, attribution: IGN });
  const plan = ign("GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2", "image/png");
  const photo = ign("ORTHOIMAGERY.ORTHOPHOTOS", "image/jpeg");
  const esri = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}", { maxZoom: 18, attribution: "Tiles &copy; Esri" });
  plan.addTo(MAP);
  L.control.layers({ "Plan IGN": plan, "Photo aérienne": photo, "Plan Esri (secours)": esri }, null, { position: "topright" }).addTo(MAP);
  // si le serveur IGN ne répond pas, on bascule automatiquement sur Esri
  // une tuile IGN qui échoue est redemandée 2 fois ; si trop d'échecs, on bascule sur Esri
  let fails = 0;
  [plan, photo].forEach(layer => layer.on("tileerror", ev => {
    const img = ev.tile, n = +(img.dataset.retry || 0);
    if (n < 2) {
      img.dataset.retry = n + 1;
      setTimeout(() => { img.src = img.src.split("&_r=")[0] + "&_r=" + Date.now(); }, 800 * (n + 1));
    } else if (++fails >= 3 && MAP && MAP.hasLayer(layer)) {
      MAP.removeLayer(layer); esri.addTo(MAP);
      toast("Le serveur IGN répond mal, passage sur le plan Esri.");
    }
  }));
  const up = upcoming(), pts = [];
  state.criques.forEach(c => {
    if (c.lat == null) return;
    const n = up.filter(s => s.criqueId === c.id).length, al = state.signalements.filter(r => !r.resolu && r.criqueId === c.id).length;
    const icon = L.divIcon({ className: "", iconSize: [28, 28], iconAnchor: [14, 14], popupAnchor: [0, -14],
      html: `<div class="pin ${al ? "warn" : ""} ${n ? "" : "empty-pin"}">${n}${al ? `<span class="pin-alert">!</span>` : ""}</div>` });
    const next = up.find(s => s.criqueId === c.id);
    const html = `<div class="pop"><b>${esc(c.nom)}</b><small>${secteur(c.secteur).nom} · ${c.amb ? "Ambassadeur·rice : " + esc(c.amb) : "À adopter"}</small>
      <p>${n ? `${n} sortie${n > 1 ? "s" : ""} à venir${next ? ", la prochaine " + fmtD(next.start) + " à " + fmtT(next.start) : ""}` : "Aucune sortie prévue"}${al ? `<br><span class="alertline">⚠️ ${al} point${al > 1 ? "s" : ""} noir${al > 1 ? "s" : ""} signalé${al > 1 ? "s" : ""}</span>` : ""}</p>
      <div class="actions">${n ? `<button class="btn small" data-act="sector" data-id="${c.secteur}">Voir les sorties</button>` : ""}<button class="btn primary small" data-act="organize" data-id="${c.id}">Organiser ici</button></div></div>`;
    L.marker([c.lat, c.lng], { icon, title: c.nom, alt: `${c.nom}, ${n} sortie(s)` }).addTo(MAP).bindPopup(html);
    pts.push([c.lat, c.lng]);
  });
  MAP.fitBounds(pts, { padding: [20, 20] }); if (box.clientWidth < 480) MAP.setZoom(MAP.getZoom() + 0.5);
  // Leaflet bloque la propagation des clics dans ses popups : on relie les boutons à la main
  MAP.on("popupopen", ev => ev.popup.getElement().querySelectorAll("[data-act]").forEach(b => b.addEventListener("click", () => { MAP.closePopup(); onAct(b); })));
}
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove("show"), 3200); }
function openSheet(html) { const o = $("#overlay"); o.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${html}</div>`; o.hidden = false; const f = o.querySelector("input,textarea,button"); if (f) f.focus(); }
function closeSheet() { const o = $("#overlay"); o.hidden = true; o.innerHTML = ""; }
function go(tab) { state.tab = tab; save(); render(); window.scrollTo(0, 0); }

function openDeclare(id) {
  const s = state.sorties.find(x => x.id === id), prev = state.bilans.find(b => b.sortieId === id && b.pseudo === state.me);
  const fields = CATS.map(c => `<label for="k-${c.id}"><span><span class="ico" aria-hidden="true">${c.ico}</span> ${c.nom}</span><span class="hint">${c.aide}</span><input type="text" inputmode="decimal" id="k-${c.id}" placeholder="0" value="${prev && prev.kg[c.id] ? String(prev.kg[c.id]).replace(".", ",") : ""}"></label>`).join("");
  openSheet(`<h2>Mon bilan de collecte</h2><p class="where">${esc(s.titre)} · ${fmtD(s.start)}</p>
    <form id="declareForm" data-id="${id}" novalidate><div class="cats">${fields}</div><p class="err" id="derr" role="alert"></p>
    <div class="actions" style="margin-top:12px"><button class="btn primary" type="submit">Enregistrer</button><button class="btn" type="button" data-act="close">Annuler</button></div></form>
    <p class="foot">Poids en kilogrammes, estimation à l'œil ou pesée. Mode démo : la déclaration est possible avant la sortie.</p>`);
}
function openShare() {
  const s = myStats(), txt = s.kg ? `J'ai ramassé ${fmtKg(s.kg)} de déchets sur la rade de Brest avec Marée Claire. Rejoignez-moi à la prochaine basse mer !` : `Je rejoins Marée Claire pour nettoyer la rade de Brest à marée basse. Venez avec moi !`;
  openSheet(`<h2>Partager mon impact</h2><label for="shareTxt">Message<textarea id="shareTxt" rows="4" readonly style="border:1px solid var(--line);background:var(--bg);border-radius:10px;padding:10px 12px;width:100%">${esc(txt)}</textarea></label>
    <div class="actions"><button class="btn primary" data-act="copy">Copier le message</button><button class="btn" data-act="close">Fermer</button></div>`);
}
function openReport() {
  const opts = SECTEURS.map(se => `<optgroup label="${se.nom}">${state.criques.filter(c => c.secteur === se.id).map(c => `<option value="${c.id}">${esc(c.nom)}</option>`).join("")}</optgroup>`).join("");
  const types = CATS.map(c => `<option value="${c.id}">${c.ico} ${c.nom}</option>`).join("");
  openSheet(`<h2>Signaler un point noir</h2><p class="where">Un dépôt de déchets repéré en balade ? Les ambassadeur·rice·s pourront organiser une sortie.</p>
    <form id="reportForm" novalidate><label for="r-crique">Crique<select id="r-crique">${opts}</select></label>
    <label for="r-type">Type de déchet principal<select id="r-type">${types}</select></label>
    <label for="r-note">Description <span class="hint">Facultatif : où exactement, quelle quantité…</span><textarea id="r-note" rows="3" maxlength="140"></textarea></label>
    <div class="actions" style="margin-top:12px"><button class="btn primary" type="submit">Envoyer le signalement</button><button class="btn" type="button" data-act="close">Annuler</button></div></form>
    <p class="foot">Pour votre sécurité, ne vous approchez pas des zones dangereuses (falaises, vase, marée montante).</p>`);
}
function downloadICS(s) {
  const cr = crique(s.criqueId), t = tideInfo(s.start);
  const f = ms => new Date(ms).toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const tx = v => String(v).replace(/[\\,;]/g, m => "\\" + m);
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Goelands de la rade//Maree Claire//FR", "BEGIN:VEVENT",
    "UID:" + s.id + "@maree-claire", "DTSTAMP:" + f(Date.now()), "DTSTART:" + f(s.start), "DTEND:" + f(s.start + DUR),
    "SUMMARY:" + tx(s.titre), "LOCATION:" + tx(cr.nom + ", " + secteur(cr.secteur).nom),
    "DESCRIPTION:" + tx(`Ramassage Marée Claire. Basse mer vers ${fmtT(t.lw)} (coef ${t.coef}). Prévoir gants, sac, bonnes chaussures et de l'eau.`),
    "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  a.download = "sortie-maree-claire.ics"; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function openPseudo() {
  openSheet(`<h2>Votre pseudo</h2><form id="pseudoForm"><label for="p-input">Pseudo public<span class="hint">Aucun compte ni donnée personnelle en MVP</span><input type="text" id="p-input" maxlength="24" value="${esc(state.me)}"></label>
    <div class="actions" style="margin-top:12px"><button class="btn primary" type="submit">Enregistrer</button><button class="btn" type="button" data-act="close">Annuler</button></div></form>`);
}

document.addEventListener("click", e => {
  if (e.target === $("#overlay")) return closeSheet();
  const el = e.target.closest("[data-act]"); if (el) onAct(el);
});
function onAct(el) {
  const act = el.dataset.act, id = el.dataset.id;
  if (act === "tab") go(id);
  else if (act === "filter") { state.filtre = id; save(); render(); }
  else if (act === "sector") { state.filtre = id; go("sorties"); }
  else if (act === "join") {
    const s = state.sorties.find(x => x.id === id), i = s.parts.indexOf(state.me);
    if (i >= 0) { s.parts.splice(i, 1); toast("Inscription annulée."); }
    else if (s.parts.length < s.places) { s.parts.push(state.me); toast("C'est noté, rendez-vous à " + fmtT(s.start) + " !"); }
    save(); render();
  }
  else if (act === "declare") openDeclare(id);
  else if (act === "adopt") {
    const c = crique(id);
    if (c.amb === state.me) { c.amb = null; toast("Vous avez quitté " + c.nom + "."); }
    else if (!c.amb) { c.amb = state.me; toast("Merci ! Vous êtes ambassadeur·rice de " + c.nom + "."); }
    save(); render();
  }
  else if (act === "snap") { const t = tideInfo(parseLocal($("#f-date").value, $("#f-heure").value)); const d = new Date(t.ideal); $("#f-date").value = isoDay(t.ideal); $("#f-heure").value = pad(d.getHours()) + ":" + pad(d.getMinutes()); updateHint(); }
  else if (act === "fact") { state.fact = ((state.fact ?? Math.floor(Date.now() / DAY)) + 1) % FACTS.length; save(); render(); }
  else if (act === "ics") { downloadICS(state.sorties.find(x => x.id === id)); toast("Fichier agenda téléchargé : ouvrez-le pour ajouter la sortie."); }
  else if (act === "report") openReport();
  else if (act === "vote") {
    const r = state.signalements.find(x => x.id === id), i = r.votes.indexOf(state.me);
    if (i >= 0) r.votes.splice(i, 1); else { r.votes.push(state.me); toast("Merci, ce point noir remonte dans la liste."); }
    save(); render();
  }
  else if (act === "organize") { state.prefill = id; go("proposer"); }
  else if (act === "pseudo") openPseudo();
  else if (act === "share") openShare();
  else if (act === "copy") {
    const ta = $("#shareTxt"); ta.select();
    try { navigator.clipboard.writeText(ta.value).then(() => toast("Message copié."), () => toast("Sélectionnez le texte et copiez-le.")); } catch (err) { toast("Sélectionnez le texte et copiez-le."); }
  }
  else if (act === "close") closeSheet();
  else if (act === "reset") { state = seed(); save(); render(); toast("Données de démonstration rétablies."); }
}
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && !$("#overlay").hidden) closeSheet();
  if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches("g.marker")) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent("click", { bubbles: true })); }
});
document.addEventListener("input", e => { if (e.target.closest && e.target.closest("#createForm")) updateHint(); });
document.addEventListener("change", e => { if (e.target.closest && e.target.closest("#createForm")) updateHint(); });

document.addEventListener("submit", e => {
  e.preventDefault();
  if (e.target.id === "createForm") {
    const cr = crique($("#f-crique").value), day = $("#f-date").value, hm = $("#f-heure").value, places = parseInt($("#f-places").value, 10), err = $("#err");
    if (!day || !hm) return void (err.textContent = "Indiquez la date et l'heure de début.");
    const start = parseLocal(day, hm);
    if (start < Date.now()) return void (err.textContent = "La sortie doit avoir lieu dans le futur.");
    if (!(places >= 2 && places <= 80)) return void (err.textContent = "Le nombre de places doit être compris entre 2 et 80.");
    const titre = $("#f-titre").value.trim() || "Ramassage " + cr.nom;
    state.sorties.push({ id: "s" + Date.now(), titre, criqueId: cr.id, start, places, org: state.me, parts: [state.me] });
    if (!cr.amb && $("#f-adopt").checked) cr.amb = state.me;
    state.filtre = "tous"; state.tab = "sorties"; save(); render(); window.scrollTo(0, 0);
    toast("Sortie publiée. Elle apparaît dans la liste et sur la carte.");
  } else if (e.target.id === "declareForm") {
    const id = e.target.dataset.id, kg = {}; let total = 0, bad = "";
    CATS.forEach(c => {
      const raw = $("#k-" + c.id).value.trim().replace(",", "."), v = raw === "" ? 0 : Number(raw);
      if (!isFinite(v) || v < 0) bad = "Saisissez des nombres positifs (ex. 2,5).";
      else if (v > 200) bad = "Un poids de plus de 200 kg par type semble trop élevé : vérifiez la saisie.";
      kg[c.id] = Math.round(v * 10) / 10; total += kg[c.id];
    });
    if (!bad && total <= 0) bad = "Indiquez au moins un poids supérieur à 0.";
    if (bad) return void ($("#derr").textContent = bad);
    const before = unlocked();
    state.bilans = state.bilans.filter(b => !(b.sortieId === id && b.pseudo === state.me));
    state.bilans.push({ id: "b" + Date.now(), sortieId: id, pseudo: state.me, ts: Date.now(), kg });
    const gained = BADGES.filter(b => unlocked().includes(b.id) && !before.includes(b.id));
    const so = state.sorties.find(x => x.id === id); let cleaned = 0;
    if (so) state.signalements.forEach(r => { if (!r.resolu && r.criqueId === so.criqueId) { r.resolu = true; cleaned++; } });
    closeSheet(); state.tab = "impact"; save(); render(); window.scrollTo(0, 0);
    toast(fmtKg(total) + " ajoutés au compteur de la rade." + (cleaned ? ` ${cleaned} point${cleaned > 1 ? "s" : ""} noir${cleaned > 1 ? "s" : ""} nettoyé${cleaned > 1 ? "s" : ""} !` : "") + (gained.length ? " Nouveau badge : " + gained[0].nom + "." : ""));
  } else if (e.target.id === "reportForm") {
    const before = unlocked();
    state.signalements.push({ id: "r" + Date.now(), criqueId: $("#r-crique").value, type: $("#r-type").value, note: $("#r-note").value.trim().slice(0, 140), par: state.me, ts: Date.now(), votes: [state.me], resolu: false });
    const gained = BADGES.filter(b => unlocked().includes(b.id) && !before.includes(b.id));
    closeSheet(); state.tab = "carte"; save(); render();
    toast("Signalement envoyé, merci !" + (gained.length ? " Nouveau badge : " + gained[0].nom + "." : ""));
  } else if (e.target.id === "pseudoForm") {
    const v = $("#p-input").value.trim();
    if (v) { const old = state.me; state.me = v.slice(0, 24); }
    closeSheet(); save(); render();
  }
});

state = load();
render();
loadTides().then(ok => { TIDE_REAL = ok; if (ok) render(); });