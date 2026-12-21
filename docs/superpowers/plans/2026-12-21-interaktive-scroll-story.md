# Interaktive Scroll-Story — Adaptionsplan

**Referenz:** [playwithvivian.com/portfolio](https://playwithvivian.com/portfolio)
**Anleitung:** Interactive Portfolio Guide · play with vivian, V1 Dezember 2026 (17 Seiten)
**Stand:** 21.12.2026 · Entwurf, drei Entscheidungen offen

---

## Was die Referenz technisch ist

Gemessen, nicht geschätzt — am 21.12.2026 im Browser ausgelesen:

| | |
|---|---|
| Scroll-Länge | 12.595 px = **16,4 Bildschirmhöhen**, eine durchgehende Story |
| Bilder | 123 WebP, 3,1 MB — darunter **45 Frames `turn00`–`turn44`** (der Flipbook) |
| Geräte-Ebene | `laptop_layer.webp` — die freigestellte Laptop-Ebene aus Kapitel 07 |
| Video | 1 stummer Loop (`jam.mp4`) + 3 weitere, zusammen 22 KB nachgeladen |
| Canvas | 2 (Partikel/Herzen) |
| JavaScript | **21 KB**, CSS 11 KB — kein GSAP, kein Three.js, handgeschrieben |
| Gesamtgewicht | **3,5 MB** |
| Schriften | Inter Variable, Instrument Serif, Geist Mono (genau die drei aus dem Guide) |
| Grund | `#eee2cd` |

**Wichtigste Erkenntnis:** Das ist keine WebGL-Maschine, sondern eine bildgetriebene Seite mit sehr wenig Code. Das ist mit unserem Stack ohne Framework reproduzierbar — und es liegt im selben Gewichtsbereich wie deine Seite heute (2,9 MB Assets).

---

## Die unbequeme Vorbemerkung

Das hier ist **kein Umbau der bestehenden Seite, sondern ein zweiter Bau daneben.**

Deine Seite heute ist eine konventionelle Scroll-Seite: Nav, Hero, Portfolio-Akkordeon, Werdegang, Kontakt. Die Referenz ist eine 16-Schirm-Story, in der jeder Teil in den nächsten übergeht und es **keine Nav gibt, die irgendwohin springt**. Diese beiden Strukturen schließen sich aus. Man kann die eine nicht in die andere hineinschieben.

Was das praktisch heißt:

- `index.html` wird ersetzt, nicht erweitert
- Das Akkordeon, der CV-Block und die Leistungsspalten fallen in ihrer heutigen Form weg
- Die Arbeit von heute (Focus-Styles, Meta, JSON-LD, AVIF, Motion) wandert mit, aber muss neu eingebaut werden
- Impressum und Datenschutz bleiben eigenständige Seiten und müssen aus der Story erreichbar bleiben

Deshalb Phase 0 unten: **erst als eigene Seite bauen**, nicht die Startseite anfassen. Der Guide empfiehlt das selbst („keep it on its own page and link to it"), und Vivians eigene Story liegt genau so — unter `/portfolio`, nicht auf ihrer Startseite.

---

## Phase 0 — Wo es lebt

`dennisgall.de/play` (oder `/portfolio`) als eigene Seite. Die Startseite bleibt unverändert online, bis du die Story gut findest.

Das kostet nichts und nimmt jeden Druck raus: Wenn sie nach drei Teilen nicht trägt, hast du nichts verloren und die Live-Seite stand nie still. Wenn sie trägt, entscheidest du dann, ob sie die Startseite wird oder dauerhaft die zweite Adresse bleibt.

**Nebeneffekt, der mir gefällt:** Du kannst sie in der Instagram-Bio und in Pitches verlinken, ohne die SEO-Startseite anzufassen. Eine Story-Seite ist für Google schlechter als die jetzige Struktur — der Inhalt steckt hinter Scroll und JS. Zwei Seiten lösen den Zielkonflikt, statt ihn zu entscheiden.

---

## Phase 1 — Die Form und der Fluss (Guide Kap. 02)

Der Guide nennt fünf Formen: Scroll-Story, Raum, Desktop, ein großer Moment, Spielzeug. Vivian hat die **Scroll-Story**, und dafür hast du dich mit der Referenz faktisch schon entschieden.

### Vorschlag für deine fünf Teile

| # | Teil | Was drin ist | Was man anfassen kann |
|---|---|---|---|
| 01 | **start** | Das Centerpiece, folgt dem Cursor. Auf seinem Display läuft Teil 02 live. | Cursor bewegen, drücken |
| 02 | **über mich** | Dein Absatz, füllt sich beim Scrollen von blass zu Tusche. Kleine 3D-Objekte stehen für die Wörter. | Objekte reagieren auf den Zeiger |
| 03 | **fotografie** | Deine echten Bilder. Der eigentliche Kern — hier unterscheidest du dich am stärksten von der Referenz. | Bilder ziehen, stapeln, aufdecken |
| 04 | **gebaut** | Clawd Meter, PSD-Plugin, generative Arbeiten. | Diaprojektor: klicken oder Pfeiltasten für die nächste Arbeit |
| 05 | **sag hallo** | Mail, Instagram. Gleiche Füll-Mechanik wie 02, damit es endet, wo es anfing. | — |

### Die Übergänge (Guide Kap. 02, „hand-offs")

Der Guide ist hier am wertvollsten: Nichts schneidet, jedes Bild wächst aus dem vorherigen.

```
01 → 02   In den Bildschirm zoomen
          Das Display des Centerpieces füllt die Seite und WIRD Teil 02.

02 → 03   Licht aus
          Die Wörter lassen eine Linie zurück, der Raum wird dunkel.
          → Die Dunkelkammer ist für einen Fotografen der eine Übergang,
            der inhaltlich etwas bedeutet und nicht nur hübsch ist.

03 → 04   Auf einen Punkt schrumpfen
          Die Bilder ziehen sich auf einen Lichtpunkt zusammen,
          der in die Linse des Projektors fliegt.

04 → 05   Licht an
          Der Raum wird wieder hell, zurück auf deinem Papierton.
```

Das ist exakt Vivians Dramaturgie (hell → dunkel → hell), aber die dunkle Mitte ist bei dir eine **Dunkelkammer** statt eines beliebigen dunklen Raums. Das ist der Punkt, an dem die Adaption aufhört, Kopie zu sein.

### Wo deine Inhalte nicht in Vivians Form passen

Drei Stellen, die der Guide nicht löst, weil Vivian sie nicht hat:

1. **Deine 25 echten Fotos.** Vivian zeigt View-Counts, du zeigst Bilder. Teil 03 muss eine echte Galerie sein, keine Statistikwand. Das ist mehr Arbeit als alles andere im Plan und gleichzeitig dein größter Vorteil.
2. **Der Werdegang.** Sechs Stationen mit Beschreibung passen in keine Scroll-Story, ohne sie zu erschlagen. Vorschlag: eine ausklappbare Lage in Teil 02, oder er bleibt auf der bestehenden Startseite und die Story verlinkt dorthin.
3. **Impressum und Datenschutz.** Rechtlich Pflicht, in Vivians Struktur nicht vorgesehen. Sie brauchen einen festen, immer sichtbaren Platz — nicht am Ende von 16 Bildschirmhöhen.

---

## Phase 2 — Der Look, vor den Bildern (Guide Kap. 03)

Der Guide ist hier streng und hat recht: **erst die Farben, Schriften und das Material festlegen, dann erst Bilder erzeugen.** Sonst passt nachher nichts zusammen. Das Ergebnis ist ein „Look-Absatz", der an den Anfang jedes Bild-Prompts kommt.

Zwei Wege:

**A — Deine Marke mitnehmen.** `#0a0a0c`, `#ff3d8e`, Space Grotesk, Fraunces-Kursive, der Funke. Die Story sieht aus wie deine Seite, nur lebendig. Wiedererkennbar, und die ganze Arbeit von heute trägt direkt weiter.

**B — Neuer Look für die Story.** Wie Vivian ihren eigenen (Perle und Chrom) gewählt hat. Mehr Freiheit, aber dann haben Startseite und Story zwei Gesichter.

Ich würde **A** nehmen, mit einer Verschiebung: Vivians Grund ist hell und die Mitte dunkel. Deiner ist durchgehend dunkel — damit fehlt der Kontrast, von dem die Übergänge leben. Vorschlag: ein warmer heller Papierton für 01, 02 und 05, dein `#0a0a0c` für die Dunkelkammer und den Projektor in 03/04. Pink bleibt der Akzent über alles.

---

## Phase 3 — Das Centerpiece (Guide Kap. 04)

**Das ist die Entscheidung, an der der ganze Rest hängt.** Der Guide nennt vier Möglichkeiten: du selbst, ein Maskottchen, dein Produkt, ein Objekt das du liebst.

### Option A — Du, als freigestelltes Foto

Am nächsten an der Referenz. Du hast professionelle Portraits, der Guide erlaubt ausdrücklich „a real photo cut out of its background".

- **Dafür:** Es bist wirklich du. Keine Avatar-Distanz.
- **Dagegen:** Für den Flipbook braucht es eine Kopfdrehung, die es als Foto nicht gibt — die müsste KI erzeugen. Vivians Autorin ist genau deshalb auf stilisiertes 3D ausgewichen: „my realistic versions didn't look like me." Ein leicht danebenliegendes KI-Gesicht ist auf der eigenen Seite eines Fotografen ein größeres Problem als anderswo.

### Option B — Deine Kamera

Der Guide listet „a camera" wörtlich unter „an object you love".

- **Dafür:** Null Uncanny-Valley-Risiko. Eine Kamera, die sich zum Cursor dreht, ist für einen Fotografen inhaltlich richtig und nicht nur dekorativ. Das Objektiv oder das Rückdisplay ist der Bildschirm für Kapitel 07. Deutlich billiger in der Produktion. Dein Favicon ist schon ein Funke, deine alte Bildsprache kennt die Kamera.
- **Dagegen:** Weniger persönlich als ein Gesicht.

### Option C — Stilisiertes 3D von dir

Wie Vivian.

- **Dagegen:** Bei einer Fotografin oder einem Fotografen untergräbt ein gerenderter Avatar genau das, wofür man bezahlt wird — dass die Bilder echt sind.

**Meine Empfehlung: B.** Die Kamera als Centerpiece, und **du erscheinst in Teil 02 als echtes Foto** — unbearbeitet, als das, was du herstellst. Das spielt deine Stärke aus, statt gegen sie zu arbeiten.

Das ist aber eine Geschmacks- und Positionierungsfrage, keine technische. Deshalb steht sie unten als Entscheidung.

---

## Phase 4 — Die Interaktionen (Guide Kap. 05–08)

### Dem Cursor folgen (Kap. 05)

Der Guide nennt fünf Wege mit steigendem Aufwand: Kippen, Ebenen, Flipbook, animierte Figur, echtes 3D. Vivian nutzt den **Flipbook**: 45 Frames aus einem einzigen Video, der Cursor wählt das Frame.

Für ein Objekt wie die Kamera ist der Flipbook ideal und sogar einfacher als bei einem Gesicht — eine Kamera, die sich dreht, hat keine Mimik, die danebenliegen kann.

Pipeline, direkt aus dem Guide (Kap. 05, Seite 9):

```
1. Ein Standbild der Kamera erzeugen (Higgsfield, Look-Absatz im Prompt)
2. Daraus ein 6-s-Video: feststehende Kamera, nur das Objekt dreht sich
   von ganz links nach ganz rechts. Erstes und letztes Frame = das Standbild.
3. ffmpeg: in Frames zerlegen, 45 gleichmäßig verteilte behalten,
   turn00.webp bis turn44.webp
4. Im Browser: Cursor-X wählt das Frame, weiche Feder, nie ein Frame
   überspringen, nie überblenden
```

Das habe ich in dieser Session schon zweimal gemacht (Frame-Extraktion für den Tiefenflug, Higgsfield-Generierung für die Texturen) — der Weg ist erprobt.

### Reaktion auf Druck (Kap. 06)

Vivians Figur tanzt. Für eine Kamera: Auslöser drückt aus, Blende schließt und öffnet, ein Blitz. Ein 5-Sekunden-Loop unter 2 MB, der exakt auf dem Standbild liegt und in 0,2 s eingeblendet wird — der Guide ist hier sehr genau, weil genau das sonst flackert.

### Bildschirm im Bild (Kap. 07)

Das Rückdisplay der Kamera zeigt Teil 02 live. Drei Ebenen: Bild hinten, die echte Sektion in der Mitte, die freigestellte Kamera-Ebene oben drauf. Beim Scrollen zoomt man hinein, bis die Sektion die Seite füllt.

### Etwas zum Spielen pro Teil (Kap. 08)

| Teil | Spielzeug |
|---|---|
| 01 | Kamera folgt dem Cursor, Auslöser drückbar |
| 02 | Kleine Objekte in einem Material-Stil, die für die Wörter stehen (Kamera, Ring, 3D-Drucker, Funke) |
| 03 | Fotos, die hereinregnen und sich stapeln, mit dem Cursor wegschiebbar — oder als Kontaktbogen, der sich unter dem Zeiger entwickelt |
| 04 | Diaprojektor: Klick oder Pfeiltasten für das nächste Projekt |
| 05 | Nichts. Der Guide hat recht: das Ende darf ruhig sein |

---

## Phase 5 — Bauen, ein Teil nach dem anderen (Guide Kap. 09)

Der Guide schreibt die Reihenfolge vor, und sie ist gut: **ein Teil pro Durchgang, auf Rechner und Telefon geprüft, bevor der nächste kommt.**

```
Durchgang 0   Content-Datei: jeder Satz, jeder Link, jede Zahl,
              die Bildschirmecken in Pixeln — an einer Stelle
Durchgang 1   Teil 01, Centerpiece steht und folgt dem Cursor
Durchgang 2   Druck-Reaktion
Durchgang 3   Teil 02 + Übergang 01→02 (Zoom in den Bildschirm)
Durchgang 4   Teil 03 + Übergang 02→03 (Licht aus)
Durchgang 5   Teil 04 + Übergang 03→04 (auf den Punkt)
Durchgang 6   Teil 05 + Übergang 04→05 (Licht an)
Durchgang 7   Telefon, Reduced Motion, Barrierefreiheit, Gewicht
```

Nach jedem Durchgang ein Blick von dir, bevor es weitergeht. Nach vier verworfenen Richtungen ist das der Punkt, der mir am wichtigsten ist: Du siehst Teil 01 fertig, bevor für Teil 03 ein einziges Asset erzeugt wird.

---

## Phase 6 — Telefon (Guide Kap. 10)

Der Guide ist hier deutlich: **die meisten öffnen den Link auf dem Handy.** Kein Cursor, kein Hover, hoher Schirm, langsamer.

- Die Kamera folgt der Geräteneigung oder dem Finger statt dem Cursor
- Der Projektor steht unten und strahlt nach oben
- Weniger bewegte Teile, kleinere Bilder, kürzere Videos
- Jeder Teil wird bei 390 × 844 geprüft, bevor er als fertig gilt

---

## Was wir dabei verlieren — ehrlich

| Was | Warum |
|---|---|
| **SEO** | Inhalt hinter Scroll und JS wird schlechter indexiert als die heutige Struktur. Das JSON-LD und die Meta-Tags wandern mit, aber die Textsubstanz sinkt. → Phase 0 löst das: die Startseite bleibt. |
| **Ladezeit** | Heute 147 KB erster Eindruck. Die Story wird bei etwa 1–1,5 MB landen (Vivian: 3,5 MB). Mit Ladebalken, wie der Guide empfiehlt. |
| **Barrierefreiheit** | Eine 16-Schirm-Story ist für Screenreader und Reduced-Motion-Nutzer feindlich. Braucht einen echten Plan, keinen Nachsatz: alle Inhalte im DOM, Reduced Motion bekommt eine ruhige Langfassung, Impressum und Datenschutz immer erreichbar. |
| **Pflegbarkeit** | Ein neues Foto einzubauen ist heute eine Zeile. In der Story hängt es an Übergängen. Der Guide löst das über die eine Content-Datei aus Durchgang 0 — die ist Pflicht, nicht Kür. |

---

## Aufwand und Kosten

| Posten | Schätzung |
|---|---|
| Assets Higgsfield (Standbild, Drehvideo, Loop, 6–8 Objekte) | mehrere Anläufe nötig, der Guide nennt 96 Credits allein für sein Drehvideo |
| Frame-Extraktion, Freistellen, Optimieren | erprobt, geht schnell |
| Bau Teil 01 inkl. Flipbook und Druck | der größte Einzelbrocken |
| Teile 02–05 mit Übergängen | je ein Durchgang |
| Telefon, Barrierefreiheit, Gewicht | ein Durchgang, nicht überspringen |

Die Asset-Produktion ist der lange Pol, nicht der Code — das JS der Referenz sind 21 KB.

---

## Offene Entscheidungen

1. **Centerpiece:** Kamera (Empfehlung), du als freigestelltes Foto, oder stilisiertes 3D von dir?
2. **Look:** Deine Marke mitnehmen (Empfehlung, mit hellem Grund für Anfang und Ende), oder ein eigener Look für die Story?
3. **Werdegang:** In Teil 02 ausklappbar, oder bleibt er auf der Startseite und die Story verlinkt dorthin?

Sobald die drei stehen, schreibe ich den Task-Plan mit konkreten Dateien, Prompts und Prüfschritten pro Durchgang.
