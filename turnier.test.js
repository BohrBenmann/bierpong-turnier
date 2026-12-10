import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as T from './turnier.js';

function turnier(n) {
  const t = T.neuesTurnier();
  for (let i = 1; i <= n; i++) T.teamHinzufuegen(t, `Team ${i}`, `t${i}`);
  T.starten(t, () => 0.5);
  return t;
}

// Spielt das nächste startbare Spiel mit dem gegebenen Ergebnis.
function spiele(t, a, b, sieger) {
  const s = T.offen(t).find(x => T.startbar(t, x));
  assert.ok(s, 'kein startbares Spiel');
  T.spielStarten(t, s.id, 0);
  const teams = T.teamsVon(t, s);
  T.ergebnis(t, s.id, a, b, sieger === undefined ? undefined : teams[sieger]);
  return s;
}

test('Gruppenanzahl passt sich der Teamzahl an', () => {
  assert.deepEqual([3, 5, 6, 10, 11, 16].map(T.gruppenAnzahl), [1, 1, 2, 2, 4, 4]);
  assert.throws(() => T.gruppenAnzahl(2));
  assert.throws(() => T.gruppenAnzahl(17));
});

test('jede Gruppe spielt jeder gegen jeden, niemand zweimal direkt hintereinander', () => {
  for (let n = 3; n <= 16; n++) {
    const t = turnier(n);
    const gruppenSpiele = t.spiele.filter(s => !s.ko);
    const erwartet = t.gruppen.reduce((sum, g) => sum + (g.teams.length * (g.teams.length - 1)) / 2, 0);
    assert.equal(gruppenSpiele.length, erwartet, `n=${n}`);
    const paare = new Set(gruppenSpiele.map(s => [s.a, s.b].sort().join('-')));
    assert.equal(paare.size, erwartet, `doppelte Paarung bei n=${n}`);
    if (n >= 6) // bei 1 Gruppe mit 3 Teams lässt es sich nicht vermeiden
      for (let i = 1; i < gruppenSpiele.length; i++) {
        const vorher = [gruppenSpiele[i - 1].a, gruppenSpiele[i - 1].b];
        assert.ok(!vorher.includes(gruppenSpiele[i].a) && !vorher.includes(gruppenSpiele[i].b), `n=${n}, Spiel ${i}`);
      }
  }
});

test('7 Teams: 2 Gruppen (4+3), 9 Gruppenspiele, Halbfinale, Finale', () => {
  const t = turnier(7);
  assert.deepEqual(t.gruppen.map(g => g.teams.length), [4, 3]);
  assert.equal(t.spiele.filter(s => !s.ko).length, 9);
  assert.deepEqual(t.spiele.filter(s => s.ko).map(s => s.id), ['HF1', 'HF2', 'P3', 'F']);
});

// Trägt das Gruppenspiel zwischen a und b ein (egal in welcher Reihenfolge es im Plan steht).
function setze(t, a, b, ba, bb) {
  const s = t.spiele.find(x => !x.ko && ((x.a === a && x.b === b) || (x.a === b && x.b === a)));
  T.spielStarten(t, s.id, 0);
  s.a === a ? T.ergebnis(t, s.id, ba, bb) : T.ergebnis(t, s.id, bb, ba);
}
const reihe = (t, g = 'A') => T.tabelle(t, g).map(r => r.id);

test('Tabelle: Punkte 2/1/0 entscheiden zuerst', () => {
  const t = turnier(3);
  setze(t, 't1', 't2', 6, 2);
  setze(t, 't1', 't3', 3, 3); // Remis
  setze(t, 't2', 't3', 6, 5);
  const tab = T.tabelle(t, 'A');
  assert.deepEqual(tab.map(r => [r.id, r.punkte]), [['t1', 3], ['t2', 2], ['t3', 1]]);
  assert.deepEqual(tab.map(r => r.diff), [4, -3, -1]);
});

test('Tabelle: bei Punktgleichheit Becherdifferenz vor Los', () => {
  const t = turnier(3);
  t.los = ['t3', 't2', 't1']; // Los würde t3 vorne sehen
  setze(t, 't1', 't2', 6, 0);
  setze(t, 't2', 't3', 6, 0);
  setze(t, 't3', 't1', 6, 5);
  assert.deepEqual(reihe(t), ['t1', 't2', 't3']); // Diff +5, 0, -5
});

test('Tabelle: bei kompletter Gleichheit direkter Vergleich, dann Los', () => {
  const t = turnier(4);
  t.los = ['t1', 't2', 't3', 't4'];
  setze(t, 't2', 't1', 6, 5); // t2 schlägt t1 direkt
  setze(t, 't1', 't3', 6, 5);
  setze(t, 't1', 't4', 6, 4);
  setze(t, 't2', 't3', 6, 4);
  setze(t, 't2', 't4', 5, 6);
  setze(t, 't3', 't4', 6, 0);
  // t1 und t2: je 4 Punkte, 17:15 Becher -> direkter Vergleich: t2 vor t1, obwohl t1 das bessere Los hat
  assert.deepEqual(reihe(t).slice(0, 2), ['t2', 't1']);

  const u = turnier(3);
  u.los = ['t3', 't1', 't2'];
  setze(u, 't1', 't2', 6, 0);
  setze(u, 't2', 't3', 6, 0);
  setze(u, 't3', 't1', 6, 0); // Kreis: alles gleich, auch im direkten Vergleich
  assert.deepEqual(reihe(u), ['t3', 't1', 't2']);
});

test('K.-o.: Teams stehen erst nach der Gruppenphase fest, Sieger rückt weiter', () => {
  const t = turnier(7);
  const hf1 = T.spielById(t, 'HF1');
  assert.deepEqual(T.teamsVon(t, hf1), [null, null]);
  while (T.offen(t).some(s => !s.ko)) spiele(t, 6, 2);
  const [a1, b2] = T.teamsVon(t, hf1);
  assert.equal(a1, T.tabelle(t, 'A')[0].id);
  assert.equal(b2, T.tabelle(t, 'B')[1].id);
  spiele(t, 6, 4);                // HF1: Team A gewinnt
  spiele(t, 3, 3, 1);             // HF2: Gleichstand, Sudden Death für Team B
  assert.equal(T.teamsVon(t, T.spielById(t, 'F'))[0], a1);
  assert.equal(T.teamsVon(t, T.spielById(t, 'F'))[1], T.teamsVon(t, T.spielById(t, 'HF2'))[1]);
  assert.equal(T.champion(t), null);
  const p3 = spiele(t, 6, 1);      // Platz 3 kommt vor dem Finale
  assert.equal(p3.id, 'P3');
  assert.deepEqual(T.teamsVon(t, p3), [T.teamsVon(t, hf1)[1], T.teamsVon(t, T.spielById(t, 'HF2'))[0]]);
  spiele(t, 2, 6);
  const f = T.teamsVon(t, T.spielById(t, 'F'));
  assert.equal(T.champion(t), f[1]);
  assert.deepEqual(T.podest(t), [f[1], f[0], T.teamsVon(t, p3)[0]]);
});

test('K.-o.-Gleichstand ohne Sieger wird abgelehnt, in der Gruppe ist er ein Remis', () => {
  const t = turnier(3);
  const g = T.offen(t)[0];
  T.spielStarten(t, g.id, 0);
  T.ergebnis(t, g.id, 2, 2);
  assert.equal(T.siegerVon(t, g), null);
  while (T.offen(t).some(s => !s.ko)) spiele(t, 6, 0);
  T.spielStarten(t, 'F', 0);
  assert.throws(() => T.ergebnis(t, 'F', 4, 4), /Sudden-Death/);
});

test('2 Tische: kein Team spielt an zwei Tischen gleichzeitig', () => {
  const t = turnier(7);
  t.tische = 2;
  for (let runde = 0; runde < 5; runde++) {
    const gestartet = [];
    let s;
    while ((s = T.offen(t).find(x => T.startbar(t, x)))) { T.spielStarten(t, s.id, 0); gestartet.push(s); }
    const teams = gestartet.flatMap(x => T.teamsVon(t, x));
    assert.equal(new Set(teams).size, teams.length);
    assert.ok(gestartet.length <= 2);
    for (const x of gestartet) T.ergebnis(t, x.id, 6, 1);
  }
});

test('Ergebnis nicht mehr änderbar, sobald die nächste Runde läuft', () => {
  const t = turnier(6);
  const erstes = T.offen(t)[0];
  while (T.offen(t).some(s => !s.ko)) spiele(t, 6, 2);
  T.ergebnis(t, erstes.id, 5, 6); // Korrektur vor dem K.-o. geht
  T.spielStarten(t, 'HF1', 0);
  assert.throws(() => T.ergebnis(t, erstes.id, 6, 0), /nicht mehr änderbar/);
});

test('Teamnamen werden geprüft', () => {
  const t = T.neuesTurnier();
  T.teamHinzufuegen(t, 'Die Becherbande', 'x');
  assert.throws(() => T.teamHinzufuegen(t, '  die becherbande '), /gibt es schon/);
  assert.throws(() => T.teamHinzufuegen(t, '   '), /Teamnamen/);
  assert.throws(() => T.ergebnis(turnier(3), 'G1', 7, 0));
});

test('Teams losen: 15 Spieler zu zweit → 7 Teams, eins davon zu dritt, jeder genau einmal', () => {
  const t = T.neuesTurnier();
  t.losen = true;
  for (let i = 0; i < 15; i++) T.spielerHinzufuegen(t, `Spieler ${i}`);
  T.starten(t);
  assert.equal(t.teams.length, 7);
  assert.deepEqual(t.teams.map(x => x.spieler.length).sort(), [2, 2, 2, 2, 2, 2, 3]);
  assert.deepEqual(t.teams.flatMap(x => x.spieler).sort(), [...t.spieler].sort());
  const drei = t.teams.find(x => x.spieler.length === 3);
  assert.equal(drei.name, `${drei.spieler[0]}, ${drei.spieler[1]} & ${drei.spieler[2]}`);
  assert.equal(T.teamVon(t, drei.spieler[1]).id, drei.id);
  T.zuruecksetzen(t);
  assert.equal(t.teams.length, 0, 'neu auslosen löst die Teams wieder auf');
});

test('Teams losen: zu wenige Spieler und doppelte Namen werden abgelehnt', () => {
  const t = T.neuesTurnier();
  t.losen = true;
  for (const n of ['Anna', 'Ben', 'Cleo', 'Dana', 'Emil']) T.spielerHinzufuegen(t, n);
  assert.throws(() => T.spielerHinzufuegen(t, ' anna '), /schon eingetragen/);
  assert.throws(() => T.starten(t), /2 Teams/);
  assert.equal(t.spiele.length, 0);
});

test('nächstes Spiel eines Teams: läuft oder Platz in der Warteschlange', () => {
  const t = T.neuesTurnier();
  ['A', 'B', 'C', 'D'].forEach(n => T.teamHinzufuegen(t, n, n));
  T.starten(t, () => 0.5);
  const [erstes, zweites] = T.offen(t);
  const frei = ['A', 'B', 'C', 'D'].find(id => !T.teamsVon(t, erstes).includes(id));
  T.spielStarten(t, erstes.id, Date.now());
  assert.equal(T.naechstesSpiel(t, erstes.a).laeuft, true);
  const n = T.naechstesSpiel(t, frei);
  assert.equal(n.laeuft, false);
  assert.equal(n.s.id, T.offen(t).find(s => T.teamsVon(t, s).includes(frei)).id);
  assert.ok(zweites);
});

test('Nachzügler kommt in eins der kleinsten Teams, Teamname wird ergänzt', () => {
  const t = T.neuesTurnier();
  t.losen = true;
  for (let i = 0; i < 7; i++) T.spielerHinzufuegen(t, `S${i}`);
  T.starten(t, () => 0); // 3 Teams: 2, 2, 3
  const team = T.nachzueglerHinzufuegen(t, 'Paul', () => 0.99);
  assert.equal(team.spieler.length, 3);
  assert.ok(team.name.endsWith('& Paul'));
  assert.deepEqual(t.teams.map(x => x.spieler.length).sort(), [2, 3, 3]);
  assert.throws(() => T.nachzueglerHinzufuegen(t, 'paul'), /schon eingetragen/);
});

test('Spieler tauschen: Teamnamen passen sich an, gleiches Team geht nicht', () => {
  const t = T.neuesTurnier();
  t.losen = true;
  for (let i = 0; i < 6; i++) T.spielerHinzufuegen(t, `S${i}`);
  T.starten(t, () => 0);
  const [x, y] = t.teams, a = x.spieler[0], b = y.spieler[1];
  T.spielerTauschen(t, a, b);
  assert.ok(x.spieler.includes(b) && y.spieler.includes(a));
  assert.ok(x.name.includes(b) && !x.name.includes(a));
  assert.throws(() => T.spielerTauschen(t, x.spieler[0], x.spieler[1]), /selben Team/);
  assert.throws(() => T.spielerTauschen(t, a, ''), /zwei Spieler/);
});

test('Auszeichnungen: meiste Becher, beste Abwehr, zu null, Sudden Death', () => {
  const t = turnier(4); // 1 Gruppe, 6 Spiele, dann Finale
  setze(t, 't1', 't2', 6, 0);
  setze(t, 't1', 't3', 5, 5);
  setze(t, 't1', 't4', 6, 1);
  setze(t, 't2', 't3', 2, 6);
  setze(t, 't2', 't4', 3, 6);
  setze(t, 't3', 't4', 6, 4);
  spiele(t, 4, 4, 0); // Finale per Sudden Death
  const a = Object.fromEntries(T.auszeichnungen(t).map(x => [x.titel, x.teams]));
  const f = T.teamsVon(t, T.spielById(t, 'F'));
  assert.ok(a['Meiste Becher'].includes('t1') || a['Meiste Becher'].includes('t3'));
  assert.deepEqual(a['Zu-null-Könige'], ['t1']);
  assert.deepEqual(a['Sudden-Death-Held'], [f[0]]);
  assert.ok(a['Beste Abwehr'].length >= 1);
});

test('Profis landen in verschiedenen Teams, die Extra-Person bekommt ein Team ohne Profi', () => {
  for (let lauf = 0; lauf < 20; lauf++) {
    const t = T.neuesTurnier();
    t.losen = true;
    for (let i = 0; i < 9; i++) T.spielerHinzufuegen(t, `S${i}`);
    ['S0', 'S1', 'S2'].forEach(n => T.profiUmschalten(t, n));
    T.starten(t); // 4 Teams: 2, 2, 2, 3
    const profisJeTeam = t.teams.map(x => x.spieler.filter(n => t.profis.includes(n)).length);
    assert.ok(profisJeTeam.every(z => z <= 1), 'höchstens ein Profi pro Team');
    const gross = t.teams.find(x => x.spieler.length === 3);
    assert.equal(gross.spieler.filter(n => t.profis.includes(n)).length, 0);
    assert.deepEqual(t.teams.flatMap(x => x.spieler).sort(), [...t.spieler].sort());
  }
});

test('Startzeit-Schätzung: Tische werden der Reihe nach frei', () => {
  const t = turnier(4);
  t.tische = 2;
  const min = 60000, jetzt = 100 * min;
  const [a, b] = T.offen(t);
  T.spielStarten(t, a.id, jetzt - 20 * min); // mit 10+2 min Standarddauer schon überfällig
  T.ergebnis(t, a.id, 6, 2, undefined, jetzt - 10 * min); // dauerte 10 min → Dauer 12 min
  T.spielStarten(t, b.id, jetzt - 6 * min); // läuft noch ca. 6 min
  assert.equal(T.spielDauer(t), 12 * min);
  assert.equal(T.geschaetzterStart(t, 0, jetzt), jetzt);           // Tisch 1 ist frei
  assert.equal(T.geschaetzterStart(t, 1, jetzt), jetzt + 6 * min); // Tisch 2 wird frei
  assert.equal(T.geschaetzterStart(t, 2, jetzt), jetzt + 12 * min);
});
