// Reine Turnierlogik ohne DOM und ohne Speicher. Genutzt von admin.html, index.html und den Tests.
// Alle Funktionen arbeiten auf einem einfachen JSON-Objekt (dem "Turnier" t), das 1:1 gespeichert wird.

export const BECHER = 6;
const GRUPPEN_NAMEN = 'ABCD';
const KO_RUNDEN = { VF: 'Viertelfinale', HF: 'Halbfinale', P: 'Spiel um Platz 3', F: 'Finale' };

export function neuesTurnier() {
  return { name: "Big B's Bierpong Battle", tische: 1, spielzeitMin: 20, losen: false, teamgroesse: 2, spieler: [], profis: [], teams: [], gruppen: [], spiele: [], los: [] };
}

export function gruppenAnzahl(n) {
  if (n < 3 || n > 16) throw new Error('Es werden 3 bis 16 Teams gebraucht.');
  return n <= 5 ? 1 : n <= 10 ? 2 : 4;
}

export const gestartet = t => t.spiele.length > 0;

// ---------- Teams (nur vor dem Start) ----------

export function teamHinzufuegen(t, name, id = crypto.randomUUID().slice(0, 8)) {
  t.teams.push({ id, name: pruefeName(t, name) });
  return id;
}

export function teamUmbenennen(t, id, name) {
  t.teams.find(x => x.id === id).name = pruefeName(t, name, id);
}

export function teamLoeschen(t, id) {
  if (gestartet(t)) throw new Error('Nach dem Start können keine Teams mehr gelöscht werden.');
  t.teams = t.teams.filter(x => x.id !== id);
}

function pruefeName(t, name, eigeneId) {
  name = String(name ?? '').trim();
  if (!name) throw new Error('Bitte einen Teamnamen eingeben.');
  if (name.length > 30) throw new Error('Teamname ist zu lang (max. 30 Zeichen).');
  if (t.teams.some(x => x.id !== eigeneId && x.name.toLowerCase() === name.toLowerCase()))
    throw new Error(`Den Namen „${name}“ gibt es schon.`);
  return name;
}

// ---------- Spieler (Modus "Teams losen", nur vor dem Start) ----------

export function spielerHinzufuegen(t, name) {
  name = String(name ?? '').trim();
  if (!name) throw new Error('Bitte einen Namen eingeben.');
  if (name.length > 20) throw new Error('Name ist zu lang (max. 20 Zeichen).');
  t.spieler ??= [];
  if (t.spieler.some(n => n.toLowerCase() === name.toLowerCase())) throw new Error(`„${name}“ ist schon eingetragen.`);
  t.spieler.push(name);
}

export function spielerLoeschen(t, name) {
  t.spieler = t.spieler.filter(n => n !== name);
  t.profis = (t.profis ?? []).filter(n => n !== name);
}

/** Profis landen beim Losen in verschiedenen Teams (solange es genug Teams gibt). */
export function profiUmschalten(t, name) {
  t.profis ??= [];
  t.profis = t.profis.includes(name) ? t.profis.filter(n => n !== name) : [...t.profis, name];
}

const teamNameAus = g => (g.length > 1 ? `${g.slice(0, -1).join(', ')} & ${g.at(-1)}` : g[0]);

/** Nach dem Start: Spieler in eins der kleinsten Teams losen. Gibt das Team zurück. */
export function nachzueglerHinzufuegen(t, name, zufall = Math.random) {
  if (!t.losen || !gestartet(t)) throw new Error('Nachzügler gibt es nur im Losmodus nach dem Start.');
  spielerHinzufuegen(t, name);
  const min = Math.min(...t.teams.map(x => x.spieler.length));
  const kleinste = t.teams.filter(x => x.spieler.length === min);
  const team = kleinste[Math.floor(zufall() * kleinste.length)];
  team.spieler.push(t.spieler.at(-1));
  team.name = teamNameAus(team.spieler);
  return team;
}

/** Zwei Spieler aus verschiedenen Teams tauschen (Losmodus). Ergebnisse bleiben beim Team. */
export function spielerTauschen(t, a, b) {
  const ta = t.teams.find(x => x.spieler?.includes(a)), tb = t.teams.find(x => x.spieler?.includes(b));
  if (!ta || !tb) throw new Error('Bitte zwei Spieler auswählen.');
  if (ta === tb) throw new Error(`${a} und ${b} sind schon im selben Team.`);
  ta.spieler[ta.spieler.indexOf(a)] = b;
  tb.spieler[tb.spieler.indexOf(b)] = a;
  ta.name = teamNameAus(ta.spieler);
  tb.name = teamNameAus(tb.spieler);
}

/** Wie viele Teams aus n Spielern entstehen; Übrige kommen in bestehende Teams. */
export const losTeams = (n, groesse) => Math.floor(n / groesse);

/** Teams aus den Spielern losen; übrige Spieler machen zufällige Teams eine Person größer. */
export function teamsLosen(t, zufall = Math.random) {
  const k = t.teamgroesse, profis = new Set(t.profis ?? []), n = losTeams(t.spieler.length, k);
  if (n < 3 || n > 16) throw new Error(`Mit ${t.spieler.length} Spielern und Teams zu ${k} entstehen ${n} Teams, gebraucht werden 3 bis 16.`);
  const teams = Array.from({ length: n }, () => []);
  mischen(t.spieler.filter(x => profis.has(x)), zufall).forEach((name, i) => teams[i % n].push(name));
  const profiZahl = team => team.filter(x => profis.has(x)).length;
  // Rest jeweils ins kleinste Team; bei Gleichstand ins Team mit weniger Profis (die eine Person mehr geht also an ein Team ohne Profi).
  for (const name of mischen(t.spieler.filter(x => !profis.has(x)), zufall)) {
    const ziel = teams.reduce((a, b) => (b.length < a.length || (b.length === a.length && profiZahl(b) < profiZahl(a)) ? b : a));
    ziel.push(name);
  }
  t.teams = teams.map(g => ({ id: crypto.randomUUID().slice(0, 8), name: teamNameAus(g), spieler: g }));
}

function mischen(a, zufall) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(zufall() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------- Start: Gruppen auslosen, Spielplan erzeugen ----------

export function starten(t, zufall = Math.random) {
  if (gestartet(t)) throw new Error('Das Turnier läuft schon.');
  if (t.losen) teamsLosen(t, zufall);
  const ids = mischen(t.teams.map(x => x.id), zufall);
  const g = gruppenAnzahl(ids.length);
  t.los = ids; // die ausgeloste Reihenfolge entscheidet auch den letzten Tie-Break "Los"
  t.gruppen = Array.from({ length: g }, (_, i) => ({ name: GRUPPEN_NAMEN[i], teams: [] }));
  ids.forEach((id, i) => t.gruppen[i % g].teams.push(id));

  const proGruppe = t.gruppen.map(gr => paarungen(gr.teams).map(([a, b]) => ({ gruppe: gr.name, a, b })));
  const gemischt = [];
  for (let i = 0; proGruppe.some(p => p[i]); i++) proGruppe.forEach(p => p[i] && gemischt.push(p[i]));

  t.spiele = [
    ...reihenfolge(gemischt).map((s, i) => spiel({ id: `G${i + 1}`, runde: `Gruppe ${s.gruppe}`, stufe: 0, ...s })),
    ...koSpiele(g).map(spiel),
  ];
}

const spiel = s => ({ tisch: null, start: null, becherA: null, becherB: null, sieger: null, ...s });

function paarungen(teams) {
  const p = [];
  for (let i = 0; i < teams.length; i++) for (let j = i + 1; j < teams.length; j++) p.push([teams[i], teams[j]]);
  return p;
}

// Gierig: als Nächstes das Spiel, dessen Teams am längsten Pause hatten -> niemand spielt zweimal direkt hintereinander.
// Bei Gleichstand zuerst Teams mit vielen offenen Spielen, sonst bleiben am Ende nur Spiele derselben Teams übrig.
function reihenfolge(spiele) {
  const rest = [...spiele], aus = [], zuletzt = {}, offenProTeam = {};
  for (const s of spiele) for (const id of [s.a, s.b]) offenProTeam[id] = (offenProTeam[id] ?? 0) + 1;
  while (rest.length) {
    let best = 0, bestPause = Infinity, bestOffen = -1;
    rest.forEach((s, i) => {
      const pause = Math.max(zuletzt[s.a] ?? -1, zuletzt[s.b] ?? -1);
      const offen = offenProTeam[s.a] + offenProTeam[s.b];
      if (pause < bestPause || (pause === bestPause && offen > bestOffen)) [best, bestPause, bestOffen] = [i, pause, offen];
    });
    const [s] = rest.splice(best, 1);
    zuletzt[s.a] = zuletzt[s.b] = aus.length;
    offenProTeam[s.a]--; offenProTeam[s.b]--;
    aus.push(s);
  }
  return aus;
}

function koSpiele(g) {
  const ko = (id, von) => ({ id, runde: KO_RUNDEN[id.replace(/\d/g, '')], stufe: { VF: 1, HF: 2, P: 3, F: 3 }[id.replace(/\d/g, '')], ko: true, von });
  if (g === 1) return [ko('F', ['A1', 'A2'])];
  // Platz 3 steht vor dem Finale, damit das Finale das letzte Spiel des Abends ist.
  if (g === 2) return [ko('HF1', ['A1', 'B2']), ko('HF2', ['B1', 'A2']), ko('P3', ['V:HF1', 'V:HF2']), ko('F', ['S:HF1', 'S:HF2'])];
  return [
    ko('VF1', ['A1', 'B2']), ko('VF2', ['C1', 'D2']), ko('VF3', ['B1', 'A2']), ko('VF4', ['D1', 'C2']),
    ko('HF1', ['S:VF1', 'S:VF2']), ko('HF2', ['S:VF3', 'S:VF4']), ko('P3', ['V:HF1', 'V:HF2']), ko('F', ['S:HF1', 'S:HF2']),
  ];
}

// ---------- Abfragen ----------

export const spielById = (t, id) => t.spiele.find(s => s.id === id);
export const gespielt = s => s.becherA != null;
export const laufend = t => t.spiele.filter(s => s.start != null && !gespielt(s));

/** [teamIdA, teamIdB]; im K.-o. null, solange die Quelle noch nicht feststeht. */
export function teamsVon(t, s) {
  return s.ko ? s.von.map(q => quelle(t, q)) : [s.a, s.b];
}

function quelle(t, q) {
  if (q.startsWith('S:')) return siegerVon(t, spielById(t, q.slice(2)));
  if (q.startsWith('V:')) return verliererVon(t, spielById(t, q.slice(2)));
  const gruppe = q[0];
  return gruppeFertig(t, gruppe) ? tabelle(t, gruppe)[Number(q.slice(1)) - 1].id : null;
}

export function quellenText(q) {
  if (q[1] === ':') return `${q[0] === 'S' ? 'Sieger' : 'Verlierer'} ${q.slice(2)}`;
  return `${q.slice(1)}. Gruppe ${q[0]}`;
}

export function siegerVon(t, s) {
  if (!gespielt(s)) return null;
  const [a, b] = teamsVon(t, s);
  return s.becherA > s.becherB ? a : s.becherA < s.becherB ? b : s.sieger;
}

export function verliererVon(t, s) {
  const sieger = siegerVon(t, s);
  return sieger && teamsVon(t, s).find(id => id !== sieger);
}

export const gruppeFertig = (t, name) => t.spiele.filter(s => s.gruppe === name).every(gespielt);

/** [1., 2., 3.] Platz, soweit schon bekannt (null = offen). */
export function podest(t) {
  const f = spielById(t, 'F'), p3 = spielById(t, 'P3');
  return [f && siegerVon(t, f), f && verliererVon(t, f), p3 ? siegerVon(t, p3) : null];
}

/** Auszeichnungen über alle gespielten Spiele; Gleichstand: alle Teams mit dem Bestwert. */
export function auszeichnungen(t) {
  const w = {};
  for (const s of t.spiele.filter(gespielt)) {
    const [a, b] = teamsVon(t, s);
    [[a, s.becherA, s.becherB], [b, s.becherB, s.becherA]].forEach(([id, eigen, gegen]) => {
      const x = (w[id] ??= { spiele: 0, becher: 0, gegen: 0, null: 0, sd: 0 });
      x.spiele++; x.becher += eigen; x.gegen += gegen;
      if (gegen === 0 && eigen > 0) x.null++;
      if (s.sieger === id) x.sd++;
    });
  }
  const ids = Object.keys(w);
  const beste = (wert, max = true) => {
    const werte = ids.map(id => wert(w[id]));
    const ziel = max ? Math.max(...werte) : Math.min(...werte);
    return { teams: ids.filter((_, i) => werte[i] === ziel), wert: ziel };
  };
  const liste = [
    { titel: 'Meiste Becher', ...beste(x => x.becher) },
    { titel: 'Beste Abwehr', ...beste(x => x.gegen / x.spiele, false) },
    { titel: 'Zu-null-Könige', ...beste(x => x.null) },
    { titel: 'Sudden-Death-Held', ...beste(x => x.sd) },
  ];
  return ids.length ? liste.filter(a => a.titel === 'Meiste Becher' || a.titel === 'Beste Abwehr' || a.wert > 0) : [];
}

export function champion(t) {
  const f = spielById(t, 'F');
  return f ? siegerVon(t, f) : null;
}

/** Noch nicht gestartete Spiele in Spielplan-Reihenfolge. */
export const offen = t => t.spiele.filter(s => s.start == null && !gespielt(s));

/** Ungefähre Dauer eines Spiels inkl. Tischwechsel: Schnitt des Abends, vorher 10 min. */
export function spielDauer(t) {
  const d = t.spiele.filter(s => s.ende && s.start).map(s => s.ende - s.start);
  const schnitt = d.length ? d.reduce((a, b) => a + b, 0) / d.length : 10 * 60000;
  return Math.min(schnitt, t.spielzeitMin * 60000) + 2 * 60000;
}

/** Geschätzter Start des i-ten wartenden Spiels (offen(t)[i]): jedes Spiel nimmt den Tisch, der als erster frei wird. */
export function geschaetzterStart(t, i, jetzt = Date.now()) {
  const dauer = spielDauer(t);
  const frei = laufend(t).map(s => Math.max(jetzt, s.start + dauer));
  while (frei.length < t.tische) frei.push(jetzt);
  for (let k = 0; k <= i; k++) {
    frei.sort((a, b) => a - b);
    if (k === i) return frei[0];
    frei[0] += dauer;
  }
}

/** Vorschlag fürs Regelwerk; die Turnierleitung passt ihn vor dem Start gemeinsam mit allen an. */
export function standardRegeln(t) {
  return `# Turnier
- ${BECHER} Becher pro Seite, höchstens ${t.spielzeitMin} Minuten pro Spiel.
- Ist die Zeit um, gewinnt das Team mit mehr getroffenen Bechern.
- Gruppenphase: Gleichstand ist ein Unentschieden. Sieg 2, Unentschieden 1, Niederlage 0 Punkte.
- K.-o.-Runde: Bei Gleichstand Sudden Death, der nächste Treffer gewinnt.

# Am Tisch (legen wir gemeinsam fest)
- Ellbogen bleiben beim Wurf hinter der Tischkante.
- Bounce-Treffer zählen: …
- Beide Teams treffen in derselben Runde: …
- Becher nachstellen (Re-Rack): … pro Spiel
- Ball rollt zurück zum werfenden Team: …`;
}

/** Team eines Spielers (Losmodus) oder Team per id. */
export const teamVon = (t, ich) => t.teams.find(x => x.id === ich || x.spieler?.includes(ich)) ?? null;

/** Wann spielt ein Team als Nächstes? {s, laeuft} bzw. {s, vorher: Spiele davor in der Warteschlange} oder null. */
export function naechstesSpiel(t, teamId) {
  const jetzt = laufend(t).find(s => teamsVon(t, s).includes(teamId));
  if (jetzt) return { s: jetzt, laeuft: true };
  const warte = offen(t), i = warte.findIndex(s => teamsVon(t, s).includes(teamId));
  return i < 0 ? null : { s: warte[i], laeuft: false, vorher: i };
}

export function freierTisch(t) {
  const belegt = new Set(laufend(t).map(s => s.tisch));
  for (let i = 1; i <= t.tische; i++) if (!belegt.has(i)) return i;
  return null;
}

/** Kann jetzt angepfiffen werden: beide Teams stehen fest, keins spielt gerade, ein Tisch ist frei. */
export function startbar(t, s) {
  const teams = teamsVon(t, s);
  if (s.start != null || gespielt(s) || teams.includes(null) || freierTisch(t) == null) return false;
  const imSpiel = new Set(laufend(t).flatMap(x => teamsVon(t, x)));
  return !teams.some(id => imSpiel.has(id));
}

/** Ergebnis darf nur geändert werden, solange keine spätere Runde begonnen hat. */
export const korrigierbar = (t, s) => !t.spiele.some(x => x.stufe > s.stufe && (x.start != null || gespielt(x)));

// ---------- Aktionen der Turnierleitung ----------

export function spielStarten(t, id, jetzt = Date.now()) {
  const s = spielById(t, id);
  if (!startbar(t, s)) throw new Error('Dieses Spiel kann gerade nicht gestartet werden.');
  s.tisch = freierTisch(t);
  s.start = jetzt;
}

export function spielAbbrechen(t, id) {
  const s = spielById(t, id);
  if (gespielt(s)) throw new Error('Das Spiel hat schon ein Ergebnis.');
  s.start = s.tisch = null;
}

export function ergebnis(t, id, becherA, becherB, sieger = null, jetzt = Date.now()) {
  const s = spielById(t, id);
  for (const b of [becherA, becherB])
    if (!Number.isInteger(b) || b < 0 || b > BECHER) throw new Error(`Becher müssen zwischen 0 und ${BECHER} liegen.`);
  if (gespielt(s) && !korrigierbar(t, s)) throw new Error('Die nächste Runde läuft schon – Ergebnis nicht mehr änderbar.');
  if (s.start == null) throw new Error('Das Spiel wurde noch nicht gestartet.');
  const teams = teamsVon(t, s);
  if (s.ko && becherA === becherB && !teams.includes(sieger))
    throw new Error('Gleichstand im K.-o.: Bitte den Sudden-Death-Sieger auswählen.');
  Object.assign(s, { becherA, becherB, sieger: s.ko && becherA === becherB ? sieger : null });
  s.ende ??= jetzt; // Korrekturen ändern die Spieldauer nicht
}

/** Zurück zur Team-Eingabe; Teams bleiben erhalten. */
export function zuruecksetzen(t) {
  Object.assign(t, { gruppen: [], spiele: [], los: [] });
  if (t.losen) t.teams = []; // beim nächsten Start werden auch die Teams neu gelost
}

// ---------- Tabelle ----------

export function tabelle(t, name) {
  const gruppe = t.gruppen.find(g => g.name === name);
  const spiele = t.spiele.filter(s => s.gruppe === name && gespielt(s));
  const zeilen = werte(gruppe.teams, spiele);
  const schluessel = z => `${z.punkte}|${z.diff}|${z.becher}`;
  zeilen.sort((x, y) => y.punkte - x.punkte || y.diff - x.diff || y.becher - x.becher);

  // Gleichstand -> direkter Vergleich (Mini-Tabelle nur der punktgleichen Teams), dann Los.
  const aus = [];
  for (let i = 0; i < zeilen.length;) {
    let j = i;
    while (j < zeilen.length && schluessel(zeilen[j]) === schluessel(zeilen[i])) j++;
    const block = zeilen.slice(i, j);
    if (block.length > 1) {
      const ids = new Set(block.map(z => z.id));
      const mini = Object.fromEntries(werte([...ids], spiele.filter(s => ids.has(s.a) && ids.has(s.b))).map(z => [z.id, z.punkte]));
      block.sort((x, y) => mini[y.id] - mini[x.id] || t.los.indexOf(x.id) - t.los.indexOf(y.id));
    }
    aus.push(...block);
    i = j;
  }
  return aus;
}

function werte(teamIds, spiele) {
  const z = Object.fromEntries(teamIds.map(id => [id, { id, spiele: 0, s: 0, u: 0, n: 0, punkte: 0, becher: 0, gegen: 0, diff: 0 }]));
  for (const s of spiele) {
    const A = z[s.a], B = z[s.b];
    A.spiele++; B.spiele++;
    A.becher += s.becherA; A.gegen += s.becherB;
    B.becher += s.becherB; B.gegen += s.becherA;
    if (s.becherA > s.becherB) { A.s++; A.punkte += 2; B.n++; }
    else if (s.becherA < s.becherB) { B.s++; B.punkte += 2; A.n++; }
    else { A.u++; B.u++; A.punkte++; B.punkte++; }
  }
  return Object.values(z).map(r => ({ ...r, diff: r.becher - r.gegen }));
}
