# Scroll-Story — Task-Plan

> Umsetzung von [2026-12-21-interaktive-scroll-story.md](2026-12-21-interaktive-scroll-story.md).
> Ein Durchgang pro Runde. Nach jedem Durchgang schaust du drauf, bevor der nächste anfängt.

**Ziel:** `dennisgall.de/play` — eine Scroll-Story in fünf Teilen mit 3D-Dennis als Centerpiece, nach dem Interactive Portfolio Guide.

**Entschieden:** 3D-Figur von dir · Marke bleibt · Werdegang bleibt auf der Startseite

**Stack:** Vanilla HTML/CSS/JS wie bisher, kein Build. Bilder über Higgsfield oder Magnific, Frame-Extraktion über ffmpeg.

---

## Globale Vorgaben

Gelten für jeden Durchgang und jeden Prompt.

### Farben

| Token | Wert | Wofür |
|---|---|---|
| `--paper` | `#F2EDE6` | **neu** — heller Grund für Teil 01, 02, 05 |
| `--bg` | `#0A0A0C` | dunkler Grund für Teil 03, 04 |
| `--ink` | `#F4F1F2` | Schrift auf Dunkel |
| `--accent` | `#FF3D8E` | durchgehend |

`--paper` ist der einzige neue Wert. Deine Seite hat bisher keinen hellen Grund, die Story braucht ihn für den Hell-Dunkel-Hell-Bogen. Wenn dir der Ton nicht passt, ändern wir ihn hier an einer Stelle.

### Schriften

Bleiben wie auf der Startseite und decken sich zufällig genau mit der Dreiteilung des Guides:

| Guide | Du |
|---|---|
| Inter — zum Lesen | **Space Grotesk** |
| Instrument Serif — die Wörter, die zählen | **Fraunces Kursiv** |
| Geist Mono — kleine Labels | **IBM Plex Mono** |

### Der Look-Absatz

Kommt **an den Anfang jedes Bild-Prompts**. Nicht umformulieren, sonst driften die Objekte auseinander.

```text
The look: ink and neon pink. Warm off-white paper background (#F2EDE6) for the
open parts, near-black (#0A0A0C) for the dark middle, one hot pink accent
(#FF3D8E). Things are made of matte charcoal, brushed black metal and soft pink
light. Lots of empty space. No cards, no boxes around things, no flat icons:
the things you play with are 3D objects. Fine film grain over everything.
```

### Dateien und Namen

```
play/index.html          die Story
play/story.css
play/story.js
play/content.js          ALLE Texte, Links, Zahlen, Bildschirmecken — eine Datei
assets/play/turn00.webp … turn44.webp
assets/play/camera_layer.webp
assets/play/shoot.mp4
assets/play/obj-*.webp
```

### Vorlagen für die Bildgenerierung

Die Dateien im Repo sind seit heute AVIF und komprimiert. Für die Generierung die **Originale aus der Historie** ziehen:

```bash
git show f80b9cd:assets/portrait.jpg > /tmp/ref-portrait.jpg   # 2000×3000, 800 KB
git show f80b9cd:assets/dennis.jpg   > /tmp/ref-dennis.jpg     # 3000×2800, 1042 KB
```

---

## Durchgang 0 — Content-Datei und Gerüst

Kein Bild, kein Effekt. Nur: alles, was später Text ist, an einer Stelle.

- [ ] `play/content.js` anlegen: Absatz für jeden der fünf Teile, alle Links, Mail, Instagram, die Bildunterschriften der Fotos, die Projektnamen
- [ ] `play/index.html` mit fünf leeren `<section>` und korrektem `<head>` (Meta, OG, canonical auf `/play/`, Verweis auf Impressum und Datenschutz im Footer)
- [ ] Link von der Startseite auf `/play/` — und von der Story zurück auf `/` für den Werdegang
- [ ] `--paper` in `play/story.css` definieren, restliche Tokens aus `style.css` übernehmen

**Geprüft wenn:** Die fünf Abschnitte scrollen untereinander durch, aller Text steht drin, Impressum und Datenschutz sind erreichbar, keine Konsolenfehler.

**Warum zuerst:** Der Guide macht das zum ersten Schritt, und zu Recht — wenn jeder Satz an einer Stelle liegt, ist ein neues Foto später eine Zeile und kein Eingriff in vier Übergänge.

---

## Durchgang 1 — Die Figur

Der eine Schritt, der mehrere Anläufe braucht. Der Guide ist hier eindeutig: **lieber stilisiert als realistisch.** Die fotorealistischen Versionen der Autorin sahen ihr nicht ähnlich, die animierte tat es.

- [ ] Vorlagen ziehen (siehe oben), dazu zwei bis drei weitere klare Fotos von dir — Gesicht frontal, gutes Licht
- [ ] Prompt absetzen, Look-Absatz voran. Erst Higgsfield, bei schwachem Ergebnis Magnific mit dem `character-pipeline`-Skill als zweiter Weg

```text
[LOOK-ABSATZ]

Turn the person in the reference photos into a stylised 3D animated film
character. Clearly animated and not photoreal, but not cute, chibi or
childlike: adult proportions, a cool editorial look. Keep their general
features: [Bartform, Haarfarbe und -schnitt, Tattoos auf den Unterarmen —
PRÜF DAS, ich habe es aus deinen Fotos abgelesen]. Calm, self-assured
expression. They wear [Outfit]. Chest-up, centred, facing the viewer, holding
a black mirrorless camera at chest height with both hands, the rear display
facing the viewer and glowing plain flat hot pink (#FF3D8E) with nothing on it.
Seamless warm off-white (#F2EDE6) backdrop, soft studio light, clean stylised
3D shading.
```

- [ ] Mehrere Varianten erzeugen, **nicht** nachbearbeiten — der Guide warnt: kleine Edits lassen das Gesicht driften. Lieber neu würfeln.
- [ ] Gewählte Variante als `assets/play/still.webp`

**Geprüft wenn:** Du sagst, das bist erkennbar du. Das ist die einzige Abnahme, die hier zählt.

**Wichtig fürs Weitere:** flaches, einfarbiges Display (für Durchgang 5), ruhige Pose (alles, was später animiert, braucht einen stillen Körper), Hintergrund exakt `#F2EDE6`.

---

## Durchgang 2 — Der Flipbook

- [ ] 6-Sekunden-Video erzeugen, erstes **und** letztes Frame = `still.webp`

```text
Locked-off static camera, no camera movement, no zoom. The character stands
perfectly still. Only their head turns, smoothly and slowly at an even speed:
first they look far to the left of the frame, then turn steadily all the way
across to look far to the right, then turn back to face the camera. Their eyes
lead the turn. Their body, shoulders, arms, hands, the camera they are holding,
hair below the chin and the plain #F2EDE6 background do not move at all. Same
face, same neutral expression, same soft studio light throughout. No blinking,
no talking, no other motion.
```

- [ ] Frame für Frame prüfen: bewegt sich irgendetwas außer dem Kopf, Video neu machen
- [ ] Zerlegen und 45 gleichmäßige Frames behalten:

```bash
ffmpeg -i turn.mp4 -vf fps=10 /tmp/frames/f%03d.png
# den Abschnitt ganz-links → ganz-rechts suchen, 45 gleichmäßig daraus
# als turn00.webp … turn44.webp, cwebp -q 72
```

- [ ] Kontaktbogen bauen und ansehen, ob die Drehung gleichmäßig läuft

**Geprüft wenn:** Alle 45 Frames hintereinander ergeben eine saubere Drehung, Summe unter 2 MB.

---

## Durchgang 3 — Teil 01, die Figur folgt dem Cursor

Der größte Code-Brocken. Danach ist die Hauptmechanik gelöst.

- [ ] Alle 45 Frames vorladen, bevor etwas angezeigt wird
- [ ] Cursor-X wählt das Frame: ganz links `turn00`, Mitte `turn22`, ganz rechts `turn44`
- [ ] Weiche Feder, Einschwingen in etwa 0,3 s, **nie ein Frame überspringen, nie überblenden** — Frames werden gezeigt und versteckt, nicht gecrossfadet
- [ ] Ohne Cursorbewegung nach 3 s: alle 2 bis 4,5 s ein langsamer Blick zur Seite, 1,2 bis 2 s halten, zurück
- [ ] Reduced Motion: Standbild, keine Verfolgung

**Geprüft wenn:** Die Drehung läuft flüssig in beide Richtungen, kein Flackern beim ersten Mal, kein Doppelgesicht, auf dem Telefon kein Fehler.

---

## Durchgang 4 — Druck

Statt Vivians Tanz: **du hebst die Kamera, löst aus, der Blitz geht los, du senkst sie wieder.** Eine Handlung, die loopt und bei einem Fotografen etwas bedeutet.

- [ ] 5-Sekunden-Loop, erstes und letztes Frame = `still.webp`

```text
Locked-off camera, no zoom, no cut. The character raises the camera to their
eye, takes one photo with a short soft flash, lowers the camera back to chest
height and settles back into exactly their starting pose so the clip loops
seamlessly. Same character, same look, same #F2EDE6 backdrop and soft light
throughout.
```

- [ ] Unter 2 MB, 720p, erst nach dem ersten Bildschirm nachladen
- [ ] Video liegt **auf** dem Standbild und blendet in 0,2 s ein, während das Standbild voll sichtbar darunter bleibt — nie beides gleichzeitig faden, das ist der Blitz-Fehler aus dem Guide
- [ ] Stumm. Ton nur über einen Schalter, aus als Standard.

**Geprüft wenn:** Kein Ruck beim Start, keine Naht im Loop, Seitenfarbe ändert sich nicht.

---

## Durchgang 5 — Teil 02 und der Übergang hinein

- [ ] Kamera-Ebene freistellen: Kopie des Bildes, alles außer Kamera und Händen weg, Display ebenfalls weg → `camera_layer.webp`, gleiche Größe
- [ ] Die vier Displayecken in Pixeln am Originalbild messen und in `content.js` schreiben
- [ ] Drei Ebenen stapeln: Standbild hinten, Teil 02 live in der Mitte, `camera_layer.webp` oben
- [ ] Beim Scrollen in das Display zoomen, bis Teil 02 die Seite füllt. Zurückscrollen spielt es rückwärts.
- [ ] Teil 02: dein Absatz füllt sich von blass zu Tusche, kleine 3D-Objekte neben den Wörtern

```text
[LOOK-ABSATZ]

A single standalone 3D icon object: matte charcoal and brushed black metal with
soft hot pink light, chunky rounded proportions, smooth clean surfaces, soft
studio light from above. The object: [Kamera / Ehering / 3D-Drucker / Funke].
Not a charm or pendant: nothing to hang it by. Centred, three-quarter view,
whole object in frame, isolated on a fully transparent background, no shadow,
no text.
```

- [ ] Erstes gelungenes Objekt als Referenzbild für alle weiteren, Prompt dann mit „In exactly the same style, material and lighting as the reference object"

**Geprüft wenn:** Der Zoom läuft in beide Richtungen ohne Sprung, das Display ist nicht verzerrt, die Objekte sehen aus wie ein Satz.

---

## Durchgang 6 — Teil 03 Fotografie, Licht aus

Der Teil, den der Guide nicht abdeckt, weil Vivian keine Fotos zeigt. **Dein Kern.**

- [ ] Übergang: die Wörter aus Teil 02 lassen eine Linie zurück, der Grund wird von `--paper` auf `--bg` dunkel
- [ ] Deine Bilder aus `assets/portraits`, `assets/hochzeiten`, `assets/business` — schon AVIF und optimiert, direkt verwendbar
- [ ] Interaktion: die Bilder regnen herein und stapeln sich, mit dem Cursor wegschiebbar. Alternative, falls das zu verspielt wirkt: Kontaktbogen, der sich unter dem Zeiger entwickelt
- [ ] Bildunterschriften aus `content.js`

**Geprüft wenn:** Der Übergang ins Dunkle läuft ohne Blitz, die Bilder laden erst in der Nähe, auf dem Telefon kein Ruckeln.

---

## Durchgang 7 — Teil 04 gebaut, der Diaprojektor

- [ ] Übergang: die Bilder ziehen sich auf einen Lichtpunkt zusammen, der in die Projektorlinse fliegt
- [ ] Projektor als 3D-Objekt im selben Stil erzeugen
- [ ] Der Strahl öffnet sich, die erste Arbeit liegt auf der Wand
- [ ] Inhalte: Clawd Meter (mit GitHub-Link), PSD Exporter & Importer (mit Figma-Link), Foto trifft KI
- [ ] Klick oder Pfeiltasten für die nächste Arbeit

**Geprüft wenn:** Alle drei Arbeiten erreichbar, Links öffnen richtig, Tastatur funktioniert.

---

## Durchgang 8 — Teil 05 und Licht an

- [ ] Der Raum wird wieder hell, zurück auf `--paper`
- [ ] Gleiche Füll-Mechanik wie Teil 02, damit es endet, wo es anfing
- [ ] Mail, Instagram, Link zurück auf die Startseite für Werdegang und Leistungen
- [ ] Kein Spielzeug mehr. Der Guide hat recht: das Ende darf ruhig sein.

**Geprüft wenn:** Der Bogen schließt sich sichtbar, alle Links stimmen.

---

## Durchgang 9 — Telefon, Reduced Motion, Barrierefreiheit, Gewicht

Nicht überspringen. Der Guide: die meisten öffnen den Link auf dem Handy.

- [ ] Jeder Teil bei 390 × 844 geprüft, Screenshot pro Teil
- [ ] Figur folgt Neigung oder Finger statt Cursor, „klicken" heißt überall „tippen"
- [ ] Projektor steht unten und strahlt nach oben
- [ ] **Reduced Motion:** ruhige Langfassung — alle Inhalte da, kein Scroll-Zwang, keine Verfolgung, keine Parallaxe
- [ ] **Screenreader:** aller Text im DOM, Bilder mit Alt, die Story in logischer Lesereihenfolge
- [ ] Ladebalken, solange die Frames laden
- [ ] Gewicht messen, Ziel unter 1,5 MB für den ersten Bildschirm

**Geprüft wenn:** Alle Punkte abgehakt und belegt, nicht behauptet.

---

## Durchgang 10 — Online

- [ ] Eigener Branch, PR, du schaust drauf
- [ ] `/play/` in die Sitemap, `canonical` sitzt
- [ ] Eigenes OG-Bild für die Story
- [ ] Startseite verlinkt die Story, Story verlinkt zurück
- [ ] Erst nach deinem OK überlegen, ob sie die Startseite wird

---

## Was ich für Durchgang 1 von dir brauche

Zwei Dinge, sonst rate ich:

1. **Zwei bis drei klare Fotos von dir**, Gesicht frontal, gutes Licht. Die beiden im Repo nehme ich ohnehin, aber mehr Winkel macht die Figur treffsicherer.
2. **Die Klammern im Prompt bestätigen** — Bart, Haare, Tattoos, Outfit. Ich habe sie aus deinen Fotos abgelesen, aber dein Avatar soll nicht auf meiner Vermutung beruhen.
