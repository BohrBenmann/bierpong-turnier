# Bierpong-Turnier – Konzept

Eine Web-App, mit der ein einzelnes Bierpong-Turnier geplant, geleitet und live angezeigt wird.
Vorbild für die Optik: KIXX-ELO-Rangliste (schlicht, weiß, Akzent Orange, schmale Großbuchstaben-Überschriften).

## Zwei Ansichten
| Ansicht | Wer | Zugang | Darf |
|---|---|---|---|
| **Turnierleitung** (`admin.html`) | ein zentrales Gerät (Laptop/Tablet) | Admin-PIN | alles eintragen und ändern |
| **Zuschauer** (`index.html`) | alle Mitspielenden am Handy | Link / QR-Code, ohne Login | nur lesen, aktualisiert sich alle 3 s |

Nur die Turnierleitung schreibt → keine widersprüchlichen Ergebnisse.

## Spielregeln
- 6 Becher pro Seite.
- Ein Spiel endet, wenn ein Team alle 6 Becher getroffen hat, spätestens nach 20 min (Countdown in beiden Ansichten).
- **Gilt in allen Runden:** Das Team mit mehr getroffenen Bechern gewinnt. Gleich viele Becher = Unentschieden
  (in der Gruppenphase) bzw. Sudden Death (im K.-o.).
- Eingetragen werden pro Spiel die **getroffenen Becher beider Teams** (0–6). Daraus folgt Sieg/Unentschieden.

### Gruppenphase
- Punkte: Sieg 2, Unentschieden 1, Niederlage 0.
- Tabelle: Punkte → Becherdifferenz → getroffene Becher → direkter Vergleich → Los.

### K.-o.-Phase
- Unentschieden gibt es nicht. Endet die Zeit mit Gleichstand an Bechern: **Sudden Death**,
  wer zuerst trifft, gewinnt. Die Turnierleitung trägt dann den Sieger ein.
- Nach 2 Gruppen: **Halbfinale**, dann Finale.
- Spiel um Platz 3 zwischen den Halbfinal-Verlierern, vor dem Finale.

## Modus (passt sich der Teamanzahl an)
Die App teilt die Teams nach dem Turnierstart zufällig und möglichst gleich groß auf.

| Teams | Gruppen | danach | Spiele (Beispiel) |
|---|---|---|---|
| 3–5 | 1 Gruppe | Finale: 1. gegen 2. | 5 Teams: 10 + 1 = 11 |
| 6–10 | 2 Gruppen | Halbfinale A1–B2, B1–A2, Platz 3, dann Finale | 7 Teams: 6 + 3 + 4 = 13 |
| 11–16 | 4 Gruppen | Viertelfinale (Gruppenerste gegen Gruppenzweite über Kreuz), HF, Finale | 12 Teams: 4 × 3 + 7 = 19 |

**Dauer 7 Teams**, ca. 10 min pro Spiel + Wechsel: 1 Tisch ≈ 2–2,5 h, 2 Tische ≈ 1,5 h.
Schlimmster Fall (jedes Spiel 20 min): 1 Tisch ≈ 4 h.

### Spielreihenfolge
- Gruppenspiele wechseln zwischen den Gruppen.
- Kein Team spielt zweimal direkt hintereinander, wenn es sich vermeiden lässt.
- Anzahl Tische (1 oder 2) stellt die Turnierleitung ein. Das nächste Spiel geht an den nächsten freien Tisch.
- K.-o.-Spiele erscheinen, sobald die Gruppenphase komplett ist.

## Funktionen
**Turnierleitung**
- Turnier anlegen: Name, Anzahl Tische
- Teams anlegen, umbenennen, löschen (nur vor dem Start)
- Turnier starten → Gruppen auslosen, Spielplan erzeugen
- Spiel starten (startet den 20-min-Countdown), Ergebnis eintragen, Ergebnis korrigieren
- K.-o.-Sieger bei Gleichstand auswählen
- Turnier zurücksetzen (mit Rückfrage)

**Zuschauer**
- Jetzt läuft: Tisch, Teams, Restzeit
- Als Nächstes: die nächsten Spiele
- Gruppentabellen
- K.-o.-Baum
- Alle Ergebnisse; Team antippen → nur die Spiele dieses Teams

## Technik
- **Oberfläche:** statisches HTML + Vanilla-JavaScript, kein Build-Schritt.
- **Daten:** Supabase (gehostetes Postgres, kostenloser Tarif). Das ganze Turnier ist **ein JSON-Dokument**
  in einer Tabelle.
  - Lesen: öffentlich.
  - Schreiben: nur über eine Datenbankfunktion, die die Admin-PIN prüft. Die PIN steht nur in der
    Datenbank, nicht im Quellcode der Seite.
- **Turnierlogik** (Gruppen einteilen, Spielplan, Tabelle, K.-o.-Baum): reines JavaScript-Modul
  `turnier.js`, läuft im Browser der Turnierleitung. Tests mit `node --test`, ohne weitere Abhängigkeiten.
- **Hosting:** GitHub Pages (kostenlos). Verteilung per Link; QR-Code z. B. über „Teilen → QR-Code“ im Browser.

### Einmalig von dir zu erledigen
1. Supabase-Account und Projekt anlegen.
2. Das mitgelieferte SQL-Skript im Supabase-SQL-Editor ausführen (legt Tabelle, Rechte und PIN an).
3. Projekt-URL und öffentlichen Schlüssel („anon key“) in `config.js` eintragen.
4. Repo auf GitHub hochladen und GitHub Pages einschalten.

## Nicht im Umfang
Benutzerkonten, mehrere Turniere, ELO/Rangliste über mehrere Turniere, Eingabe durch Teams selbst,
Beamer-Ansicht, Anmeldung der Teams online.
