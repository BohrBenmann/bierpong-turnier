---
name: Eichstrich
description: Bierpong-Turnier live – Bernstein und Schaum auf dunklem Holz, die Restzeit ist Bier im Glas.
colors:
  holz: "#1b1410"
  flaeche: "#2a1f18"
  flaeche-hoch: "#33261d"
  naht: "#3e2e22"
  schaum: "#f6efe1"
  neben: "#bba98f"
  bernstein: "#e8a317"
  bernstein-hell: "#f3b23c"
  bernstein-tief: "#c97b0c"
  rot: "#ff7a5c"
typography:
  display:
    fontFamily: "Avenir Next Condensed, Roboto Condensed, Arial Narrow, sans-serif-condensed, sans-serif"
    fontSize: "clamp(24px, 6.4vw, 40px)"
    fontWeight: 800
    lineHeight: 1.02
    letterSpacing: "0.01em"
  headline:
    fontFamily: "Avenir Next Condensed, Roboto Condensed, Arial Narrow, sans-serif-condensed, sans-serif"
    fontSize: "clamp(28px, 7vw, 44px)"
    fontWeight: 800
    lineHeight: 1.02
    letterSpacing: "0.01em"
  countdown:
    fontFamily: "Avenir Next Condensed, Roboto Condensed, Arial Narrow, sans-serif-condensed, sans-serif"
    fontSize: "40px"
    fontWeight: 800
    lineHeight: 1.05
    fontFeature: "tnum"
  section:
    fontFamily: "Avenir Next Condensed, Roboto Condensed, Arial Narrow, sans-serif-condensed, sans-serif"
    fontSize: "15px"
    fontWeight: 800
    letterSpacing: "0.16em"
  title:
    fontFamily: "Avenir Next Condensed, Roboto Condensed, Arial Narrow, sans-serif-condensed, sans-serif"
    fontSize: "17px"
    fontWeight: 800
    letterSpacing: "0.06em"
  label:
    fontFamily: "Avenir Next Condensed, Roboto Condensed, Arial Narrow, sans-serif-condensed, sans-serif"
    fontSize: "13px"
    fontWeight: 700
    letterSpacing: "0.14em"
  team:
    fontFamily: "-apple-system, system-ui, Segoe UI, Roboto, sans-serif"
    fontSize: "19px"
    fontWeight: 700
    lineHeight: 1.25
  body:
    fontFamily: "-apple-system, system-ui, Segoe UI, Roboto, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.45
  meta:
    fontFamily: "-apple-system, system-ui, Segoe UI, Roboto, sans-serif"
    fontSize: "13px"
    fontWeight: 400
  table-head:
    fontFamily: "-apple-system, system-ui, Segoe UI, Roboto, sans-serif"
    fontSize: "11px"
    fontWeight: 600
    letterSpacing: "0.08em"
rounded:
  fokus: "6px"
  knopf: "10px"
  glas: "12px"
  karte: "14px"
  pille: "999px"
spacing:
  eng: "8px"
  luecke: "12px"
  karte: "16px"
  rand: "18px"
  abschnitt: "36px"
components:
  knopf:
    backgroundColor: "{colors.bernstein}"
    textColor: "{colors.holz}"
    rounded: "{rounded.knopf}"
    padding: "11px 18px"
    height: "44px"
  knopf-hover:
    backgroundColor: "{colors.bernstein-hell}"
    textColor: "{colors.holz}"
  knopf-leise:
    backgroundColor: "transparent"
    textColor: "{colors.schaum}"
    rounded: "{rounded.knopf}"
    padding: "11px 18px"
    height: "44px"
  knopf-gefahr:
    backgroundColor: "transparent"
    textColor: "{colors.rot}"
    rounded: "{rounded.knopf}"
    padding: "11px 18px"
    height: "44px"
  feld:
    backgroundColor: "{colors.holz}"
    textColor: "{colors.schaum}"
    rounded: "{rounded.knopf}"
    padding: "10px 12px"
    height: "44px"
  tab:
    backgroundColor: "transparent"
    textColor: "{colors.schaum}"
    rounded: "{rounded.pille}"
    padding: "7px 14px"
  tab-aktiv:
    backgroundColor: "{colors.bernstein}"
    textColor: "{colors.holz}"
    rounded: "{rounded.pille}"
    padding: "7px 14px"
  karte:
    backgroundColor: "{colors.flaeche}"
    textColor: "{colors.schaum}"
    rounded: "{rounded.karte}"
    padding: "16px"
  champion:
    backgroundColor: "{colors.flaeche-hoch}"
    textColor: "{colors.schaum}"
    rounded: "{rounded.karte}"
    padding: "28px 22px 20px"
  glas:
    rounded: "{rounded.glas}"
    width: "64px"
    height: "118px"
---

# Design System: Eichstrich

## Overview

**Creative North Star: "Das Glas am Eichstrich"**

Die Oberfläche ist ein Tresen bei gedämpftem Licht: dunkles Holz als Grund, Schaumweiß als Text, Bernstein als das eine warme Signal. Die Restzeit eines Spiels wird nicht nur gezählt, sondern ausgeschenkt: ein Bierglas neben dem Countdown leert sich sekündlich, bei null steht das Glas leer und die Uhr auf „Zeit um – austrinken!“. Alles andere tritt zurück, damit ein Gast in einer Sekunde sieht, was an welchem Tisch läuft.

Die Dichte ist die eines Spielplans, nicht die einer Landingpage: ruhige, gerundete Flächen auf Holz, Zeilen mit feinen Nähten, Zahlen in Tabellenziffern. Persönlichkeit steckt in genau drei Stellen: im Glas, in den bernsteinfarbenen B-Initialen des Turniernamens und im überlaufenden Schaum beim Turniersieger. Abgelehnt sind weiße Liveticker-Karten und das Neon-auf-Schwarz-Scoreboard.

**Key Characteristics:**
- Dunkler, warmer Grund (Holz) mit tonal gestaffelten Flächen statt Schatten.
- Bernstein nur für Laufendes, Aktionen, Punkte und Sieger.
- Schmale, fette Versalien für Überschriften und Etiketten; Systemschrift für Fließtext und Namen.
- Das Glas als einzige Illustration: Füllstand = Restzeit.
- Große Tippziele (44 px) in der Turnierleitung.

## Colors

Eine warme, gedeckte Holz-Palette mit einem einzigen leuchtenden Akzent und einem Warnrot.

### Primary
- **Bernstein** (bernstein): Countdown, aktive Knöpfe und Tabs, Punkte-Spalte, Gruppenplatz „weiter“, K.-o.-Sieger, Fokusring, Textauswahl, B-Initialen im Turniernamen.
- **Bernstein hell** (bernstein-hell): Hover des Hauptknopfs, Links, oberes Ende des Bierverlaufs.
- **Bernstein tief** (bernstein-tief): nur unteres Ende des Bierverlaufs im Glas.

### Secondary
- **Ziegelrot** (rot): abgelaufene Uhr, Verbindungsfehler, Gefahr-Knopf (Rahmen mit 50 % Deckkraft). Nie dekorativ.

### Neutral
- **Dunkles Holz** (holz): Seitengrund, Eingabefelder, Text auf Bernstein, `theme-color`.
- **Theke** (flaeche): Karten, Listen, Tabellen, K.-o.-Spiele.
- **Theke im Licht** (flaeche-hoch): nur die Sieger-Fläche.
- **Naht** (naht): 1-px-Trennlinien zwischen Zeilen, Rahmen von Tabs und Feldern, Scrollbar.
- **Schaumweiß** (schaum): Haupttext, Glasrand, Schaumkrone, Eichstrich.
- **Nebentext** (neben): Abschnittsüberschriften, Rundennamen, „gegen“/„vs“, Tabellenköpfe, Hinweise, Hover-Rahmen.

### Named Rules
**Die Bernstein-heißt-jetzt-Regel.** Bernstein markiert, was läuft, was man drücken kann oder was zählt (Punkte, Sieger). Ein bernsteinfarbenes Element ohne diese Bedeutung ist ein Fehler.

**Die Nur-im-Glas-Regel.** Der Bierverlauf von Bernstein hell nach Bernstein tief existiert nur im Glas. Keine Verläufe auf Flächen, Knöpfen oder Text.

## Typography

**Display Font:** Schmale Groteske aus dem System (Avenir Next Condensed, dann Roboto Condensed, Arial Narrow)
**Body Font:** Systemschrift (-apple-system, system-ui, Segoe UI, Roboto)

**Character:** Schmale, fette Versalien wie auf einem Zapfhahn-Etikett, daneben eine unaufgeregte Systemschrift für Namen und Text.

**Offener Punkt:** Die schmale Schrift ist derzeit ein System-Stack ohne selbst gehostete Datei. Je nach Gerät rendert sie als Avenir Next Condensed, Roboto Condensed oder Arial Narrow, und ohne diese fällt sie auf eine normale Groteske zurück. Das ist vorläufig und keine Vorgabe: Die Rolle (schmal, 800, Versalien) ist das System, nicht der Stack. Eine selbst gehostete schmale Schrift (PRODUCT.md: keine Google-Server) soll sie ersetzen.

### Hierarchy
- **Display** (800, clamp 24–40 px, 1.02, Versalien): nur der Turniername im Kopf; bei Alliteration (mind. drei Wörter mit gleichem Anfangsbuchstaben) stehen die Initialen in Bernstein.
- **Headline** (800, clamp 28–44 px, 1.02, Versalien): „Prost auf …!“ des Turniersiegers. „Die Becher werden noch aufgestellt“ nutzt dieselbe Rolle bei 26 px.
- **Countdown** (800, 40 px, Tabellenziffern, Bernstein): Restzeit in der Live-Karte; in der Turnierleitung 30 px.
- **Section** (800, 15 px, 0.16em, Versalien, Nebentext): Abschnittsüberschriften („Jetzt läuft“, „Gruppen“).
- **Title** (800, 17 px, 0.06em, Versalien): Gruppen- und K.-o.-Rundennamen.
- **Label** (700, 13 px, 0.14em, Versalien): Turnierstand unter dem Titel, Tisch und Runde in der Live-Karte, „Turniersieger“.
- **Team** (700, 19 px, 1.25): Teamnamen in der Live-Karte.
- **Body** (400, 16 px, 1.45): Zeilen, Hinweise, Formulare.
- **Meta** (400, 13 px): Rundennamen in Zeilen, „gegen“/„vs“, Status.
- **Table head** (600, 11 px, 0.08em, Versalien): Tabellenköpfe, Becher-Kopf.

### Named Rules
**Die Versalien-nur-schmal-Regel.** Versalien gibt es in der schmalen Schrift (und in den kleinen Tabellenköpfen). Fließtext, Teamnamen und Knöpfe bleiben in normaler Schreibung.

**Die Tabellenziffern-Regel.** Uhr, Ergebnisse, Tabellen und K.-o.-Becher laufen mit `tabular-nums`, damit Zahlen beim Ticken nicht springen.

## Layout

Eine Spalte, maximal 980 px breit, Seitenrand 18 px (14 px unter 480 px), 56 px Luft am Ende. Abschnitte beginnen mit 36 px Abstand über der Abschnittsüberschrift und 12 px darunter. Live-Karten und Admin-Karten sind ein Auto-Fill-Raster (min. 320 bzw. 340 px, Lücke 12 px), Gruppentabellen ein Auto-Fit-Raster (min. 330 px, Lücke 20 px). Die K.-o.-Runde läuft als horizontale Spaltenreihe (min. 220 px je Runde) und stapelt sich unter 480 px. Auf dem Handy entfällt die Spalte „Sp“ der Tabelle. Zeilen umbrechen statt zu kürzen.

## Elevation & Depth

Tiefe entsteht durch Tonwerte, nicht durch Schatten: Holz → Theke → Theke im Licht. Ränder innerhalb von Containern sind 1-px-Nähte. Schatten kommen nur als Innenring vor (Hairline des leisen Knopfs, Live-Markierung im K.-o.) und einmal als weicher Schlagschatten der schwebenden Meldung.

### Shadow Vocabulary
- **Live-Ring** (`box-shadow: inset 0 0 0 2px var(--bernstein)`): K.-o.-Spiel, das gerade läuft.
- **Hairline** (`box-shadow: inset 0 0 0 1px var(--naht)`, Hover `var(--neben)`): leiser Knopf; beim Gefahr-Knopf in Rot mit 50 %.
- **Meldung** (`box-shadow: 0 8px 24px rgba(0,0,0,.45)`): nur die unten fixierte Fehlermeldung.

### Named Rules
**Die Theken-Regel.** Eine Fläche hebt sich durch einen helleren Holzton, nie durch einen Schatten. Der einzige echte Schlagschatten gehört zu etwas, das wirklich über der Seite schwebt.

## Shapes

Weich gerundete Flächen (14 px) für Karten, Listen, Tabellen und K.-o.-Spiele; etwas knappere Rundung (10 px) für Knöpfe, Felder und Meldungen; Pillen (999 px) für Team-Filter. Listen und Tabellen schneiden ihren Inhalt an der Rundung ab. Das Glas ist die einzige freie Form: oben offen, 2 px Schaumrand an drei Seiten, unten mit 12 px gerundet.

## Components

### Buttons
Satt und eindeutig, ohne Effekte.
- **Shape:** gerundet (10 px), mindestens 44 px hoch.
- **Primary:** Bernstein auf Holztext, 700, 11 px × 18 px.
- **Hover / Focus:** Hover wechselt zu Bernstein hell; Fokus ist global ein 2-px-Bernsteinring mit 2 px Abstand.
- **Leise:** transparent, Schaumweiß, Naht-Hairline, 600.
- **Gefahr:** transparent, Ziegelrot, rote Hairline; steht in der Turnierleitung abgesetzt hinter einer Naht.
- **Disabled:** 35 % Deckkraft.

### Chips (Team-Filter)
- **Style:** Pille mit Naht-Rahmen, transparent, 7 × 14 px; Hover hebt den Rahmen auf Nebentext.
- **State:** aktiv in Bernstein mit Holztext und 600.

### Cards / Containers
- **Corner Style:** 14 px.
- **Background:** Theke; Sieger auf Theke im Licht.
- **Shadow Strategy:** keine (siehe Elevation & Depth); laufende K.-o.-Spiele mit Live-Ring.
- **Border:** keiner außen; Zeilen innen mit 1-px-Naht, letzte Zeile ohne.
- **Internal Padding:** Karten 16–18 px, Zeilen 12 × 16 px, Tabellenzellen 10 × 6 px.

### Inputs / Fields
- **Style:** Holzgrund (eine Stufe tiefer als die Karte), Naht-Rahmen, 10 px Rundung, 44 px hoch, Bernstein-Cursor; Beschriftung darüber in Meta-Nebentext.
- **Focus:** globaler Bernstein-Fokusring; Hover hebt den Rahmen auf Nebentext.

### Navigation
Keine Navigation. Der Kopf trägt nur Turniername und Turnierstand; Teamnamen in Tabellen sind gepunktet unterstrichene Text-Knöpfe, die zur gefilterten Spielliste springen.

### Das Glas (Signatur)
Bierglas 64 × 118 px (in der Turnierleitung 40 × 72 px ohne Eichstrich-Beschriftung). Der Füllstand `--f` (1 voll, 0 leer) wird sekündlich aus der Restzeit gesetzt und gleitet mit 1 s linear. Bier als Verlauf Bernstein hell → tief unter einer 11 px Schaumkrone, fünf aufsteigende Bläschen, ein Eichstrich bei 16 % Höhe mit „0,3 l“. Leer: nur noch ein dünner Schaumrest. Ohne laufendes Spiel (Warten, Sieger) steht es voll.

### Turniersieger
Volles Glas auf Theke im Licht; der Schaum wächst einmal über den Rand und läuft an einer Seite herunter (1,6 s und 1,4 s, `cubic-bezier(.2,.8,.2,1)`), dann Ruhe. Darunter „Prost auf …!“ als Headline und „Turniersieger“ als bernsteinfarbenes Label.

### Named Rules
**Die Eichstrich-Regel.** Das Glas zeigt immer einen echten Zustand: Restzeit eines Spiels oder „voll“, wenn keins läuft. Es steht neben der Zahl, nie statt ihr, und ist für Screenreader verborgen.

**Die Ruhige-Bewegung-Regel.** Bewegung gibt es nur im Glas (Füllstand, Bläschen, Überlaufen). Bei `prefers-reduced-motion` verschwinden Bläschen und Animationen; der Füllstand springt.

## Do's and Don'ts

### Do:
- **Do** Bernstein nur für Laufendes, Aktionen, Punkte und Sieger einsetzen (Die Bernstein-heißt-jetzt-Regel).
- **Do** Flächen über Holztöne staffeln: Holz, Theke, Theke im Licht.
- **Do** jede Zahl, die tickt oder verglichen wird, in Tabellenziffern setzen.
- **Do** Tippziele in der Turnierleitung mindestens 44 px hoch halten.
- **Do** Zustände mit Text sagen („läuft · Tisch 1“, „Zeit um – austrinken!“), nicht nur mit Farbe.

### Don't:
- **Don't** weiße Liveticker-Karten oder Neon-auf-Schwarz-Scoreboards bauen.
- **Don't** den Bierverlauf außerhalb des Glases verwenden.
- **Don't** Flächen mit Schlagschatten anheben; Schatten nur als Innenring oder für die schwebende Meldung.
- **Don't** das Glas als Dekoration ohne Spielzustand oder ohne die Zahl daneben zeigen.
- **Don't** Schriften von Google-Servern laden; eine schmale Schrift kommt selbst gehostet ins Projekt.
