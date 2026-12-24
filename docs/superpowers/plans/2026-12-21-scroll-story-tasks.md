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
| `--paper` | `#FCEBED` | **neu** — heller Grund für Teil 01, 02, 05 |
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
The look: ink and neon pink. Warm off-white paper background (#FCEBED) for the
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
Seamless warm off-white (#FCEBED) backdrop, soft studio light, clean stylised
3D shading.
```

- [ ] Mehrere Varianten erzeugen, **nicht** nachbearbeiten — der Guide warnt: kleine Edits lassen das Gesicht driften. Lieber neu würfeln.
- [ ] Gewählte Variante als `assets/play/still.webp`

**Geprüft wenn:** Du sagst, das bist erkennbar du. Das ist die einzige Abnahme, die hier zählt.

**Wichtig fürs Weitere:** flaches, einfarbiges Display (für Durchgang 5), ruhige Pose (alles, was später animiert, braucht einen stillen Körper), Hintergrund exakt `#FCEBED`.

---

## Durchgang 2 — Der Flipbook ✅

**So gelaufen, nicht wie oben geplant.** Drei Erkenntnisse aus der Umsetzung:

1. **„turn all the way across" erzeugt eine 360°-Drehung.** Der erste Versuch
   (Higgsfield Seedance 2.0, 8 s) zeigte ab Frame 70 den Hinterkopf. Die
   Formulierung muss den Winkel nennen *und* Profil und Hinterkopf ausdrücklich
   verbieten.
2. **Start- und Endframe auf dasselbe Bild zu setzen erzwingt den Rückweg.**
   Besser: die beiden Extrempositionen als Keyframes pinnen, dann muss das
   Modell nur noch dazwischen interpolieren.
3. **Ein 5-s-Schwenk liefert zu wenig Frames.** Der brauchbare, zusammenhängende
   Teil war nur 27 Frames lang. Mit 10 s wurden es 79.

### Was tatsächlich gebaut wurde

- [x] Vorlauf: zwei Extremposen aus einem ersten Clip gewinnen (Higgsfield,
      Seedance 2.0, 5 s/720p) und als Keyframes hochladen
- [x] **Magnific, Kling 2.5, 10 s, 1080p, 3:4, Start- *und* Endframe gepinnt**
      (650 Credits/Take, zwei Takes). Prompt siehe unten.
- [x] Take 1 verworfen: die Kamera wanderte 320 px. Take 2 steht auf 2 px genau.
- [x] 242 Frames zerlegt, je Frame gemessen:
      *Gierwinkel* (Schwerpunkt der Hautfläche relativ zur Kopfmitte),
      *Kameraposition* (dunkelste Fläche der unteren Bildhälfte),
      *Lidschlag* (Augenweiß im Band y 28–38 %, als **lokaler Einbruch** gegen
      den gleitenden Median — ein fester Schwellwert verwechselt den
      abgewandten Kopf mit geschlossenen Augen)
- [x] Grundton auf exakt `#FCEBED` gezogen: Flutfüllung nur vom Rand her, damit
      das eingeschlossene rosa Display nicht mitgefärbt wird; weicher Saum über
      die Farbdistanz, dann deckend auf Papier gerechnet
- [x] Jedes Frame an der Kameraposition des ersten ausgerichtet (±2 px)
- [x] 45 Frames **nach Gierwinkel** gewählt, nicht nach Zeitabstand — der
      Schwenk läuft in der Mitte schneller als an den Rändern
- [x] Auf 900×1201 skaliert (420 px Darstellung × 2 für Retina), WebP q74
- [x] Kontaktbogen geprüft: gleichmäßige Drehung, alle Augen offen

**Ergebnis:** `assets/play/turn00.webp … turn44.webp`, 44 von 45 Frames
verschieden, Schritte +0,000…+0,008 bei Soll +0,004, **1,01 MB gesamt**
(Referenz playwithvivian: 1,7 MB). Standbild = Frame 18, die frontalste Pose
mit direktem Blick; `figur-master.webp` ist jetzt dieses Frame, damit Standbild
und Flipbook aus derselben Quelle stammen und beim ersten Mausweg nichts springt.

### Der Prompt, der funktioniert hat

```text
Turntable-style head rotation, locked-off tripod shot.

A stylised 3D animated-film character holds a black camera out towards the
viewer with both hands, its flat pink rear screen facing the lens. He rotates
his head at a single constant angular speed, like a motorised turntable: linear
from the first frame to the last, the same number of degrees per frame
throughout, no acceleration at the start and no deceleration at the end. The
sweep is small, three-quarter view at most; both eyes stay visible for the
entire shot.

His body is rigid. Shoulders, chest, arms, hands, fingers and the held camera
occupy identical pixels in every frame. The pink screen is a flat unchanging
fill. No breathing, no blinking, no expression change.

Camera locked. Lighting constant, soft and shadowless. Background a flat, even
pale pink field.

Rendering style unchanged from the supplied frames: matte clay skin in one flat
tone, hair as a sculpted mass, beard as a flat shape, large graphic eyes,
clearly animated and not photoreal.
```

Negativ-Prompt: `camera movement, panning, zooming, dolly, handheld shake, body
movement, shoulders moving, arms moving, hands moving, the held camera moving or
resizing, breathing, leaning, blinking, talking, changing expression, full side
profile, back of the head, head spinning, fast motion, jerky motion, easing,
slowing down, speeding up, lighting change, flicker, background gradient,
photorealistic skin, different face`

**Geprüft:** 45 Frames über HTTP erreichbar, 1033 KB, keine Konsolenfehler,
Displayfeld deckungsgleich mit der Messung (35,11 / 71,86 / 26,11 / 13,24 %).

**Offen für Durchgang 3:** `CONTENT.parts[0].figur.frames` steht noch auf `null`
— die Cursor-Logik gehört in Durchgang 3, der `figur()`-Builder ist darauf
vorbereitet.

### Für Durchgang 4 (Druck-Schleife) mitnehmen

- Kling 2.5 über Magnific, 10 s/1080p, 650 Credits — deutlich günstiger als
  Seedance 2.5 (11 850 Credits für 15 s) und stabiler als Seedance 2.0
- Higgsfield-Guthaben ist für diesen Monat aufgebraucht (59 von 15 000 Credits)
- Magnific-Guthaben: rund 21 500 Credits

---

## Durchgang 3 — Teil 01, die Figur folgt dem Cursor ✅

Der größte Code-Brocken. Danach ist die Hauptmechanik gelöst.

- [x] Alle 45 Frames vorladen, bevor etwas angezeigt wird — `new Image()` + `await img.decode()`, nicht `onload`: erst danach ist ein Bild wirklich zeichenbereit
- [x] Cursor-X wählt das Frame: ganz links `turn00`, **Mitte `turn18`**, ganz rechts `turn44`
- [x] Weiche Feder, Einschwingen in etwa 0,3 s, **nie ein Frame übersprungen, nie überblendet** — ein Canvas zeichnet genau ein Frame, es wird nichts gestapelt und nichts gecrossfadet
- [x] Ohne Cursorbewegung nach 3 s: alle 2 bis 4,5 s ein langsamer Blick zur Seite, 1,2 bis 2 s halten, zurück
- [x] Reduced Motion: Standbild, keine Verfolgung
- [x] Touch: gar kein Flipbook, das Standbild bleibt — spart 1 MB auf dem Telefon
- [x] Außerhalb des Bildes hält die Schleife an, bei der Rückkehr lebt sie ohne Mausweg wieder auf

**Geprüft:** Zuordnung 0 / 18 / 44 getroffen; voller Schwenk 0,67 s hin wie zurück, 43 Schritte, **null Lücken**; Leerlauf-Umkehrpunkte in zwei Läufen bei 6–13 Frames von der Mitte, beide Seiten; Telefon lädt **0 Frame-Dateien**, kein Überlauf; Desktop 45 Dateien / 1033 KB; keine Konsolenfehler.

### Drei Abweichungen vom geplanten Wortlaut, mit Grund

**Die Mitte ist Frame 18, nicht 22.** Der Schwenk ist asymmetrisch: 0→18 deckt den Gierbereich −0,0717…+0,0021 ab, 18→44 die Spanne +0,0021…+0,1070. Frame 18 ist die gerade Haltung mit direktem Blick. „Schaut mich an, wenn der Zeiger mittig steht" fällt mehr auf als die etwas ungleiche Drehgeschwindigkeit der beiden Hälften.

**Ein Canvas statt 45 gestapelter `<img>`.** 45 Bilder à 900×1201 wären rund 195 MB entschlüsselt — auf dem Telefon nicht tragbar. Das `<img>` mit dem Standbild bleibt darunter liegen: es trägt den Alt-Text und ist der Stand ohne JS, bei reduzierter Bewegung und auf Touch. Weil das Standbild Frame 18 **ist**, ist die Übernahme unsichtbar.

**Alles zeitbasiert, nicht pro Bild.** Der erste Entwurf schaltete ein Frame je `requestAnimationFrame`. Gemessen: der Pane lief mit 120 Hz, der volle Schwenk dauerte 353 ms statt der erwarteten 0,7 s — die Drehgeschwindigkeit hing an der Bildwiederholrate. Jetzt rechnet die Feder mit `dt` und ein Frameschritt braucht mindestens 16 ms. Der Nachhol-Puffer ist auf zwei Schritte gedeckelt, damit nach einer Pause kein Sprung entsteht.

### Fürs Telefon offen

Touch bekommt in Durchgang 4 den Druck. Die Drehung bleibt dort bewusst aus.

---

## Durchgang 4 — Druck ✅

Statt Vivians Tanz: **du hebst die Kamera, löst aus, der Blitz geht los, du senkst sie wieder.** Eine Handlung, die loopt und bei einem Fotografen etwas bedeutet.

- [x] Clip mit Start- und Endframe = `figur-master.webp`, **3,2 s statt 5 s** (siehe unten)

```text
Locked-off camera, no zoom, no cut. The character raises the camera to their
eye, takes one photo with a short soft flash, lowers the camera back to chest
height and settles back into exactly their starting pose so the clip loops
seamlessly. Same character, same look, same #FCEBED backdrop and soft light
throughout.
```

- [x] **450 KB**, 830x1108, geladen wenn der Browser Luft hat (`requestIdleCallback`), nicht im ersten Abruf
- [x] Video liegt **auf** dem Standbild und blendet in 0,2 s ein, während das Standbild voll sichtbar darunter bleibt — nie beides gleichzeitig faden, das ist der Blitz-Fehler aus dem Guide
- [x] Stumm — der Clip hat gar keine Tonspur, also braucht es auch keinen Schalter
- [x] Die Figur ist eine Schaltfläche: erster Tabstopp, Fokusring, Enter löst aus
- [x] Zeigerverfolgung ist während des Drucks gesperrt, ein zweiter Druck wird ignoriert
- [x] Reduzierte Bewegung: Schaltfläche abgeschaltet, Video per CSS aus, Hinweis weg

**Geprüft:** Druck → 0,40 s Rückweg zur geraden Haltung (26 Frameschritte, **null Lücken**) → 3,2 s Aktion → Blende; Grund im dekodierten Video `#FCEBEE`, eine Stufe Blau neben dem Seitengrund; Naht zum Standbild liegt zu 12x überdurchschnittlich auf Kanten (Umskalieren, kein Versatz); Telefon: 0 Flipbook-Dateien, Druck läuft sofort; Tastatur: Tab → Fokusring → Enter startet; genau ein Netzabruf, 450 KB; keine Konsolenfehler.

### Was anders kam als geplant

**Ein Druck = ein Durchlauf, keine Endlosschleife.** Eine Handlung, die sich von selbst wiederholt, wäre Zappeln. Dass erstes und letztes Frame gleich sind, bleibt trotzdem die Bedingung: nur so sind Ein- und Ausblende unsichtbar und zwei Drücke hintereinander nahtlos.

**3,2 s statt 5 s.** Gemessen am fertigen Clip: Bewegung von Frame 1 bis 88, danach 61 Frames (2,03 s) Stillstand. Zwei Sekunden Warten nach dem Blitz hätten sich wie ein Hänger angefühlt. Geschnitten bei Frame 95.

**Das Telefon bekommt das Video, obwohl es das Flipbook nicht bekommt.** 450 KB gegen 1 MB, und anders als die Drehung ist der Druck dort die einzige Handlung — der Hinweis lädt ausdrücklich dazu ein.

**„Erst nach dem ersten Bildschirm nachladen" ging nicht wörtlich:** der Druck *ist* der erste Bildschirm. Stattdessen: keine `src` im Markup, gesetzt wird sie in `requestIdleCallback` nach `load`. Damit ist im ersten Abruf nichts davon drin und trotzdem alles da, bevor jemand drückt.

**Der Grund musste vorkompensiert werden.** `#FCEBED` kommt durch yuv420p als `#FAE9EB` zurück, drei Stufen daneben — auf einer glatten Fläche mit harter Rechteckkante sichtbar. Encodiert wird jetzt mit `#FDEBEF`, dekodiert kommt `#FCEBEE`: eine Stufe Blau, unsichtbar.

### Zwei Takes, einer verworfen

1.550 Credits auf Magnific (Higgsfield ist leer): wan 2.7 für 650, Seedance Flash 2.6 für 900. Beide schlossen die Schleife sauber. Seedance hielt die Kamera durchgehend mit dem Display nach vorn — er hält sich einen Schirm vors Gesicht, das bedeutet nichts. Bei wan dreht sich die Kamera beim Heben vom Display zum Objektiv: **er fotografiert dich.** Das ist die Handlung, um die es ging.

### Fürs nächste Mal

Start- UND Endframe auf dasselbe Bild zu setzen war in Durchgang 2 der Fehler (es erzwang den Rückweg zur Mitte). Hier ist es genau richtig: eine Handlung, die zu ihrem Ausgangspunkt zurückkehrt.

---

## Durchgang 5 — Teil 02 und der Übergang hinein ✅

- [x] ~~Kamera-Ebene freistellen~~ — **entfällt, gemessen statt angenommen.** Die
      Displayfläche ist zu 100,000 % gefüllt (ohne die 4 px runden Ecken): es
      ragt nichts hinein, was vor der Live-Sektion liegen müsste. Vivian braucht
      die dritte Ebene, weil bei ihr eine Hand über dem Laptopschirm liegt.
- [x] Die vier Displayecken gemessen: x 315..551, y 863..1023 bei 900×1201.
      Kanten achsparallel (obere Zeile 316..548, untere 316..549), also reicht
      ein Rechteck — keine Vier-Ecken-Entzerrung. In `content.js`: x 35,00 %,
      y 71,86 %, w 26,33 %, h 13,41 %
- [x] Zwei Ebenen statt drei: Standbild hinten, Teil 02 live im Display.
      **Eine einzige Transformation** auf `.zoomer`; `.fenster` ist ihr Kind
      und wächst deshalb zwangsläufig im selben Takt wie die Kamera drumherum
- [x] Zoom in beide Richtungen: Rückweg über 21 Messpunkte identisch
      (Abweichung < 0,001), monoton, größter Schritt Faktor 1,14
- [x] Teil 02 füllt sich Wort für Wort von blass zu Tusche, die 3D-Objekte
      schalten mit ihrem Wort an

```text
[LOOK-ABSATZ]

A single standalone 3D icon object: matte charcoal and brushed black metal with
soft hot pink light, chunky rounded proportions, smooth clean surfaces, soft
studio light from above. The object: [Kamera / Ehering / 3D-Drucker / Funke].
Not a charm or pendant: nothing to hang it by. Centred, three-quarter view,
whole object in frame, isolated on a fully transparent background, no shadow,
no text.
```

- [x] Kamera (k1) als Referenzbild, die drei anderen mit „In exactly the same
      style, material and lighting as the reference object". 450 Credits.

**Geprüft:** Rückweg identisch, kein Sprung (max. Faktor 1,14 pro Schritt),
Verzerrung des Displays max. 0,0124 am Seitenverhältnis 1,478 — formtreu.
Am Ende deckt das Fenster 1452×987 den Schirm 554×986.

**Was anders kam:**

- **Keine Kamera-Ebene.** Siehe oben: nichts überlappt das Display.
- **`will-change: transform` musste weg.** Damit friert Chrome die Rasterung
  auf dem Maßstab beim Befördern der Ebene ein, und der Vorspann kam nach
  14-fachem Zoom unscharf an. Ohne: Median 8,3 ms bei 120 Hz, kein Bild über
  16,7 ms — es kostet hier nichts.
- **Grid zentriert übergroße Items nicht.** `place-items: center` klemmte
  `.innen` (554 px breit) an den Anfang seiner 102-px-Zelle; gemessen landete
  es 3210 px rechts außerhalb. Jetzt absolut plus `translate(-50%, -50%)`.
- **`messen()` liest `offsetWidth/offsetHeight`,** nicht
  `getBoundingClientRect()`. Layoutmaße kennen die Transformation nicht, also
  stimmen sie auch mitten im Zoom — der Transform muss zum Messen nicht kurz
  abgeschaltet werden.
- **Der Vorspann ist der erste Absatz von Teil 02,** keine neue Überschrift:
  er läuft im Display und füllt beim Hineinfliegen den Schirm. Kein erfundener
  Text, keine Dopplung. Bei reduzierter Bewegung wandert er per JS nach Teil 02,
  weil er im 102-px-Display unlesbar wäre.
- **`img { display: block }` aus dem Grundstil** sprengte die Zeile, in der die
  Objekte stehen sollen. `.obj` ist jetzt `inline-block`, Wort und Objekt
  stehen in einer `.paar`-Klammer mit `white-space: nowrap`.
- **`alt=""` auf den Objekten.** Mit `alt="Kamera"` läse ein Screenreader
  mitten im Satz „… seit 2010 Fotograf Kamera mit Sitz in Köln".

**Gewicht:** erster Schirm 110 KB (Seite 55 + Standbild 23 + vier Objekte 31).
Flipbook 1033 KB nur bei Zeigergeräten, Druckvideo 450 KB im Leerlauf.
Zusammen 1593 KB.

---

## Durchgang 6 — Teil 03 Fotografie, Licht aus ✅

Der Teil, den der Guide nicht abdeckt, weil Vivian keine Fotos zeigt. **Dein Kern.**

- [x] Übergang: eine Linie zieht sich auf, während Teil 03 hereinkommt, und
      ist dann die Oberkante des Bogens. Der Grund läuft über 16 Zwischenfarben
      von `--paper` nach `--bg` — kein Sprung, kein Blitz
- [x] **Kontaktbogen, nicht Regen.** Die dunkle Mitte ist bei einem Fotografen
      eine Dunkelkammer: die Blätter liegen unentwickelt da und kommen hoch, wo
      der Zeiger hinkommt. Entwickelt bleibt entwickelt, wie im Bad. Der Regen
      hätte die Bilder verdeckt statt sie zu zeigen
- [x] Blätter in Bogengröße statt der Galeriebilder: lange Kante 700px,
      `avifenc -q 52`. 377 KB statt 2328 KB, erzeugt aus genau denselben
      Dateien. Die Originale bleiben unangetastet im Repo
- [x] Bildunterschriften: Serientitel und Bildzahl aus `content.js`, die
      Blattnummer aus dem Index. Nichts erfunden

**Geprüft:** Grundwechsel über 16 Zwischenfarben ohne Blitz. Beim Laden **0 von
21** Blättern geladen, bei Teil 02 neun, kurz davor 17, drin 21. Bildtakt beim
ersten Durchlauf durch den Bogen Median 8,3 ms bei 121 Hz, max 9,4 ms, kein Bild
über 16,7 ms. Telefon (375×812): zwei Spalten, 0 Blätter beim Laden, versetztes
Entwickeln beim Hereinscrollen, kein Überlauf. Keine Konsolenfehler.

**Was anders kam:**

- **`loading="lazy"` hielt nichts zurück.** Gemessen: alle 21 Blätter luden beim
  Laden der Seite, 1972 px unter dem Schirm — eine Probe bei 6572 px wurde
  dagegen zurückgehalten. Chromes Schwelle hängt an der geschätzten Verbindung.
  Zwei naheliegende Erklärungen habe ich geprüft und verworfen: `loading` nach
  `src` zu setzen (korrigiert, half nicht) und die Sektion erst nach dem Füllen
  einzuhängen (korrigiert, half auch nicht). Jetzt setzt ein eigener Beobachter
  mit einer Schirmhöhe Vorlauf das `src` — nachprüfbar statt geschätzt.
- **Vorab dekodieren.** Ohne `img.decode()` kostete der erste Durchlauf ein Bild
  von 166 ms, wenn ein Dutzend AVIFs gleichzeitig sichtbar wurden. Mit: 9,4 ms.
- **`body[data-ground="light"]` traf nie** — der Grund heißt `paper`. Die
  Bogenköpfe und Blattnummern wären unsichtbar gewesen, solange der Wechsel
  noch läuft.
- **Auf Touch entwickeln die Blätter beim Hereinscrollen**, versetzt, plus Tipp
  zum Vorwegnehmen. Darüberfahren gibt es dort nicht, und ein dunkles Raster
  ohne Weg weiter wäre eine Sackgasse. Die Hinweistexte sind entsprechend neu.
- **Auch am Zeiger kommen übersprungene Blätter nach**, 1,4 s verzögert — sonst
  bliebe der untere Teil des Bogens für jeden dunkel, der nur scrollt.

---

## Durchgang 7 — Teil 04 gebaut, der Diaprojektor ✅ (ersetzt)

> **Der Diaprojektor ist wieder raus.** Dennis mochte ihn nicht. An seiner
> Stelle steht die Werkbank, siehe „Durchgang 11". Der Abschnitt bleibt als
> Protokoll stehen.

- [x] Übergang: die Bilder ziehen sich auf einen Lichtpunkt zusammen, der in die Projektorlinse fliegt
- [x] Projektor als 3D-Objekt im selben Stil erzeugen
- [x] Der Strahl öffnet sich, die erste Arbeit liegt auf der Wand
- [x] Inhalte: Clawd Meter (mit GitHub-Link), PSD Exporter & Importer (mit Figma-Link), Foto trifft KI
- [x] Klick oder Pfeiltasten für die nächste Arbeit

**Geprüft:** Vier Dias (Clawd Meter hat zwei) über Projektorklick, Diaklick,
Pfeiltasten in beide Richtungen und vier Magazinknöpfe erreichbar, Umlauf
04 → 01 stimmt. Links nur bei 01 (GitHub) und 03 (Figma), mit den richtigen
Zielen. Echter Tab-Druck gibt den rosa Fokusring. Strahl, Öffnen und
Lichtpunkt monoton über den Scroll, Punkt landet exakt auf der gemessenen
Linse. Breit: Projektor links unten, Dia rechts. Schmal: gestapelt, kein
Überlauf, Tipp schaltet weiter. Erster Durchlauf Median 8,3 ms / max
10,3 ms / 0 über 16,7 ms bei 122 Hz. Beim Laden der Seite 0 Projektor- und
0 Diabilder. Keine Konsolenfehler.

**Was anders kam:**

- **Der Strahl zielt auf die Silhouette, nicht auf eine feste Kante.** Welche
  Kante das Dia der Linse zuwendet, hängt vom Umbruch ab. Also die beiden
  Ecken nehmen, die von der Linse aus den größten Winkel aufspannen — dann
  endet der Strahl in jedem Layout genau am Rand.
- **Vier Dias statt drei Arbeiten.** Clawd Meter hat ein zweites Bild
  (Konfiguration im Browser), das im Kontaktbogen keinen Platz hatte.
- **Projektor und Dias laden erst auf Zuruf.** Wie beim Bogen: ein Beobachter
  mit einer Schirmhöhe Vorlauf. Spart 62 KB beim Laden und nimmt dem ersten
  Durchlauf ein Bild von 142 ms.

**Nach dem Design-Hook nachgebessert:**

- Der Lichtpunkt war ein rosa Punkt mit farbigem Nullversatz-Schatten. Jetzt
  ein Radialverlauf: eine Lichtquelle hat einen weichen Abfall, keine harte
  Scheibe mit Schein dahinter. Detektor auf `play/index.html` sauber.
- **Dabei einen echten Fehler gefunden:** der Punkt war am hellsten, während
  er noch 200 bis 600 px unter der Schirmkante lag — nie zu sehen. Ich hatte
  die Bahn geprüft, nicht die Sichtbarkeit. Sein Takt hängt jetzt an der
  Linse auf dem Schirm statt an `auf`: er beginnt, wenn die Linse von unten
  hereinkommt, und erlischt auf rund zwei Dritteln Höhe. Gemessen: vier
  Messpunkte leuchtend im Bild auf Desktop wie Telefon, Landung auf der
  Linse ohne Abweichung.

**Zwei Fehler beim Messen gefunden:**

- `np.polyfit` über die rosa Pixel gab eine Steigung nach unten, weil der
  Linsenring und der ausfransende Schein den Fit verziehen. Spaltenweise
  Schwerpunkte zeigen die Wahrheit: Strahl waagerecht, Öffnung ~35°.
- `.dia__link[hidden]` fehlte. `display: inline-block` im Autorenstil schlägt
  die UA-Regel für `[hidden]`, also stand bei Dia 02 und 04 noch der Link des
  vorigen Dias. Im Screenshot gesehen, nicht im Code.

---

## Durchgang 8 — Teil 05 und Licht an ✅

- [x] Der Raum wird wieder hell, zurück auf `--paper`
- [x] Gleiche Füll-Mechanik wie Teil 02, damit es endet, wo es anfing
- [x] Mail, Instagram, Link zurück auf die Startseite für Werdegang und Leistungen
- [x] Kein Spielzeug mehr. Der Guide hat recht: das Ende darf ruhig sein.

**Geprüft:** Der Bogen schließt sich — paper, paper, dunkel, dunkel, paper,
alle fünf Teile stimmen mit ihrem `ground` überein. Der Wechsel dunkel →
paper läuft über 67 Zwischenfarben, kein Blitz. Füllung in Teil 05 0 → 11
Wörter, monoton. Zehn Links, keiner defekt, genau einer auf die Startseite.
Teil 05 enthält kein `button`, `canvas` oder `video` — das Ende bleibt
ruhig. Zweiter und dritter Durchlauf über die ganze Seite: Median 8,3 ms,
max 9,4 ms, 0 über 16,7 ms. Design-Hook sauber.

**Was anders kam:**

- **Der Ausgang benennt, was dort wartet** statt „Zur klassischen Seite":
  `Zur Startseite: Werdegang, Leistungen und alle Arbeiten` → `/`. Anders
  als der Rückverweis in Teil 02, der mitten im Lesen auf `#werdegang`
  springt — am Ende ist es der Weg hinaus, also auf die Seite.
- **Keine Objekte in der Füllung.** Teil 02 hat vier, Teil 05 keins: die
  Mechanik ist der Rückbezug, der Rest soll ruhig bleiben.

**Zwei Doppelungen gefunden, beide aus Durchgang 0:**

- Der Footer trug einen zweiten „Startseite"-Link, sechs Zeilen unter dem
  neuen Ausgang. Raus — der Footer behält Impressum und Datenschutz.
- **Impressum und Datenschutz standen bei 1280 px doppelt untereinander:**
  feste Leiste und Footer gleichzeitig, in derselben Ecke. Nur `.legal` war
  unter 640 px ausgeblendet, `.foot__links` nie. Die Leiste hilft jetzt nur
  unterwegs und blendet ab, sobald der Footer im Bild ist. Geprüft an vier
  Stellen: oben und Teil 04 Leiste sichtbar, Teil 05 und ganz unten weg.

---

## Durchgang 9 — Telefon, Reduced Motion, Barrierefreiheit, Gewicht ✅

Nicht überspringen. Der Guide: die meisten öffnen den Link auf dem Handy.

- [x] Jeder Teil bei 390 × 844 geprüft, Screenshot pro Teil
- [x] Figur folgt Neigung oder Finger statt Cursor, „klicken" heißt überall „tippen"
- [x] Projektor steht unten und strahlt nach oben
- [x] **Reduced Motion:** ruhige Langfassung — alle Inhalte da, kein Scroll-Zwang, keine Verfolgung, keine Parallaxe
- [x] **Screenreader:** aller Text im DOM, Bilder mit Alt, die Story in logischer Lesereihenfolge
- [x] Ladebalken, solange die Frames laden
- [x] Gewicht messen, Ziel unter 1,5 MB für den ersten Bildschirm

### Finger statt Cursor

Gebaut: Ziehen über die Figur dreht den Kopf. Unter 10 px Weg bleibt es ein
Tipp und der Druck läuft. Geladen wird erst bei der ersten Berührung — wer
nur vorbeiscrollt, zahlt das Megabyte nicht.

Geprüft mit echten Touch-PointerEvents (der Pane sendet Mausklicks, also
synthetisch — die Logik ist damit belegt, ein echter Finger nicht):
0 → 45 Frames bei der ersten Berührung, fünf Zielpositionen (0,02 / 0,26 /
0,5 / 0,74 / 0,98) ergeben fünf verschiedene Bilder, Abstand zum linken Ende
monoton wachsend. Zug unterdrückt den Klick, reiner Tipp spielt das Video
0 → 3,2 s. **Neigung bewusst nicht gebaut:** DeviceOrientation braucht auf
iOS eine eigene Freigabe über eine Nutzergeste — der Finger ist direkter.

### Reduced Motion, zum ersten Mal LAUFEND geprüft

Seit Durchgang 5 stand das offen, weil der Pane die Media Query nicht
emuliert. Jetzt über einen Prüfstand gelöst: `matchMedia` so gestubbt, dass
`reduce` true meldet (alle JS-Zweige laufen ruhig), und alle 23
`@media (prefers-reduced-motion)`-Regeln aus dem CSSOM gezogen und unbedingt
neu eingefügt (die CSS-Seite ist live). Der Prüfstand lag nur während der
Messung im Repo und ist wieder gelöscht.

Ergebnis: alle 5 Teile da, 103/103 Wörter gefüllt, 4/4 Objekte, 21/21
Blätter entwickelt, 1650 Zeichen Text. Bühne nicht klebend, Sektion genau
eine Schirmhöhe (kein Scroll-Zwang). Canvas aus, Figur gesperrt (keine
Verfolgung). Zoomer ohne Transform, Fenster und Lichtpunkt aus, Bogen ohne
Transform (keine Parallaxe). **Der Vorspann wandert nachweislich nach Teil
02** — im Fenster wäre er bei `display: none` verloren gewesen.

### Was dabei herauskam

- **Teil 04 war in der ruhigen Fassung stumm.** Die Regel blendete *alle*
  Hinweise aus — aus Durchgang 3, als es nur die Figur gab. Projektor,
  Pfeiltasten und Magazin funktionieren aber auch ruhig; ohne Hinweis
  erfährt niemand, dass dort vier Arbeiten liegen. Jetzt nur noch Teil 01
  und 03 ausgeblendet. Nachgeprüft: Klick 01 → 02, Pfeil → 03.
- **Der Diawechsel war für Screenreader lautlos.** `aria-live="polite"` und
  `aria-atomic` auf den Diatext.
- **Das Flipbook lag im kritischen Pfad.** Es lud beim Sichtbarwerden, also
  sofort: erster Schirm 1145 statt 115 KB, für eine Drehung, die ohne
  Mausbewegung niemand sieht. Lädt jetzt bei der ersten Zeigerbewegung —
  genau das, wozu der Hinweis auffordert.

### Gewicht, aus Dateigrößen gerechnet statt aus dem Cache gelesen

| | |
|---|---|
| Erster Schirm vor jeder Bewegung | **115 KB** (HTML, CSS, JS, Standbild, ein Objekt) |
| + Druckvideo im Leerlauf | 565 KB |
| Flipbook, auf Absicht | 1033 KB |
| Kontaktbogen, auf Nähe | 377 KB |
| Alles, wenn jemand jede Ecke anfasst | 3065 KB |

Erste Messung im Browser war cache-verfälscht (45 Frames „13 KB"); die
Tabelle kommt von `stat`, der Browser sagt nur noch, *was* lädt.

### Offen, außerhalb dieses Durchgangs

**Google Fonts laden extern** — auf der Story wie auf der ganzen Seite, und
die Datenschutzseite erwähnt sie nicht. Für eine deutsche Seite heikel
(LG München, 2022). Selbst hosten wäre ein Eingriff in die Live-Startseite:
Entscheidung des Nutzers.

**Geprüft:** Alle Punkte abgehakt und belegt, nicht behauptet.

---

## Durchgang 10 — Online ✅

- [x] Eigener Branch, PR, du schaust drauf
- [x] `/play/` in die Sitemap, `canonical` sitzt
- [x] Eigenes OG-Bild für die Story
- [x] Startseite verlinkt die Story, Story verlinkt zurück
- [ ] Erst nach deinem OK überlegen, ob sie die Startseite wird

**Was anders kam:** Beim Abnehmen habe ich den Design-Detektor zum ersten
Mal auf die *gerenderte* Seite losgelassen statt nur per Regex auf die
Dateien. 63 Befunde. Davon waren rund drei Viertel Artefakte: der Detektor
misst einen Standbild-Zustand am Seitenanfang, und Teil 03 und 04 laufen
dunkel, stehen dort aber noch auf Papiergrund.

Mein eigener Gegencheck war anfangs genauso unbrauchbar — drei Läufe, drei
Zahlen (31, 10, 60), weil ich mitten in Überblendung und Fülleffekt gemessen
habe. Verlässlich wurde es erst in zwei Schritten: die Token-Paare statisch
durchrechnen, und dann über 15 Scrollpunkte je Element den *schlechtesten*
Fall nehmen. 188 Textelemente, am Ende null Durchfaller.

Echt und behoben:
- `--*-faint` als Textfarbe war 1,93:1 (Papier) und 2,62:1 (dunkel). Teil-
  nummern, Hinweise, Blattnummern und der ungefüllte Zustand der Füll-
  mechanik laufen jetzt auf `muted` (4,83:1 / 7,01:1). Als Rahmen- und
  Flächenfarbe bleibt `faint`.
- Mikrotypo lag bei 10,88 px, die Blattnummer bei 9,6 px. Alles auf
  mindestens 11 px.
- Marken-Pink auf Papier ist 2,89:1. Statt die Marke zu ändern zwei
  Papier-Tokens: `--accent-paper` (3,00:1, optisch kaum unterscheidbar,
  für Überschriften) und `--accent-ink` (4,50:1, für kleine Schrift).
  `--accent` selbst bleibt überall `#ff3d8e`.
- Die Blattnummer lag **auf dem Foto**. Ihr Kontrast hing am Motiv, gemessen
  3,1 bis 4,0:1 — und mein CSS-Check hat das übersehen, weil er gegen die
  Elternfarbe misst statt gegen Pixel. Sie steht jetzt in einem eigenen
  Streifen unter dem Bild, wie auf dem Filmrand. Kleinste Luft über 21
  Blätter: 3,2 px.

Offen gelassen: der Detektor meldet `kicker-above-heading` für die
nummerierten Teilüberschriften („04 — gebaut"). Das ist die Gliederung aus
der Vorlage und steht so im Plan — entfernen wäre eine Designentscheidung,
keine Korrektur.

---

## Was ich für Durchgang 1 von dir brauche

Zwei Dinge, sonst rate ich:

1. **Zwei bis drei klare Fotos von dir**, Gesicht frontal, gutes Licht. Die beiden im Repo nehme ich ohnehin, aber mehr Winkel macht die Figur treffsicherer.
2. **Die Klammern im Prompt bestätigen** — Bart, Haare, Tattoos, Outfit. Ich habe sie aus deinen Fotos abgelesen, aber dein Avatar soll nicht auf meiner Vermutung beruhen.

---

## Durchgang 11 — Teil 04 neu: die Werkbank ✅

Der Projektor zeigte Fotos von Dingen, die selbst Displays haben. Jetzt stehen
die Dinge da und laufen. Gewählt aus drei Scribbles (Werkbank, Setzkasten,
Explosionszeichnung).

- [x] Clawd Meter und ein Monitor fürs PSD-Plugin als 3D-Objekte im Stil der Kamera
- [x] Clawds Display läuft live: sechs Stimmungen am Regler, Maße und Schwellen aus `ch_clawd.cpp`
- [x] PSD-Plugin schaltet zwischen den beiden echten Fenstern Export und Import um
- [x] Der Lichtpunkt aus Teil 03 schaltet das vordere Display ein und wird zu Clawds ✦ ✦
- [x] „Konfiguration im Browser" geht im Clawd Meter auf, „Foto trifft KI" zieht auf den Kontaktbogen
- [x] Das dritte Projekt: Launch Panel, aus den frontalen Renderings des Projekts, fünf Screens zum Durchwischen (Treiber `seiten`)

**Geprüft:** Mit echten Klicks und nur per Tastatur bedient. Lichtpunkt auf der
ganzen Bahn im Bild, Landung mit 0 px Abweichung. Scrollen und Gerätewechsel
Median 8,3 ms, max 10,4 ms, nichts über 16,7 ms. 0 Werkbank-Dateien beim Laden
der Seite. Ruhige Fassung im Prüfstand: Display an, kein Blinzeln, Wechsel ohne
Bewegung. Ein drittes Testgerät ohne Display und ohne Treiber fügt sich ohne
Codeänderung ein. Kontrast eingeschwungen auf beiden Gründen mindestens 4,78:1.

**Beim Messen gefunden:**

- Das Display lag per `z-index` über dem Knopf und schluckte jeden Klick. Mit
  `element.click()` wäre das nicht aufgefallen, nur mit echten Mausklicks.
- Clawd blinzelt nur, solange jemand da ist. Fünf Sekunden nach der letzten
  Regung steht er still (WCAG 2.2.2).

**Launch Panel (22.12.2026):** Wischen folgt dem Finger, blättert ab einem
Drittel der Breite oder bei schnellem Wisch und gibt am ersten und letzten
Screen nur zäh nach. Ein Wisch löst keinen Klick aus, ein abgebrochener
(`pointercancel`, also senkrechtes Scrollen) springt zurück. Geprüft mit
echter Maus, synthetischem Touch und Tastatur, nicht an einem echten Telefon.
Die Namen der hinteren Geräte stehen jetzt darüber: bei drei Geräten hat das
vordere sie auf dem Telefon verdeckt.

- [x] **Links zum Launch Panel ergänzen,** sobald sie da sind: MakerWorld (Gehäuse)
      und GitHub (Code). `story.js` baut je Objekt nur ein `link`, für zwei
      braucht es dort eine Liste

---

## Durchgang 12 — Teil 03 neu: das Portfolio im Kameradisplay ✅

Idee von Dennis: die Fotos dort ansehen, wo ein Fotograf sie ansieht. Ersetzt
den Kontaktbogen; der lebt als Übersicht im Display weiter.

- [x] Heranfahren an die Kamera, Menü mit vier Serien auf Höhe der vier echten Tasten
- [x] Übersicht, Einzelbild, Wischen, Steuerkreuz, Tipp holt das Bild auf den ganzen Schirm
- [x] Telefon: bei Hochformaten dreht sich die Kamera um 90°, das Bild bleibt aufrecht
- [x] Das Display fällt auf den Lichtpunkt zusammen; Teil 04 übernimmt ihn ohne Sprung
- [ ] **Menü gestalten:** gefällt noch nicht zu 100 % (Dennis, 22.12.2026). Es steckt
      allein in `menue()` in `play/kamera.js` und im Block „Das Menü" in `story.css`

**Aufbau:** eigene Datei `play/kamera.js` (Display, Fahrt, Verdrahtung). Alle
Maße der Kamera stehen in `content.js`, in Pixeln der Figur.

**Bilder:** Figur aus `b8`, Kamera als zweiter, doppelt so feiner Ausschnitt
darüber (Magnific ultra-sublime 2x, 90 Credits), zusammen 153 KB.
Kleine Fotos aus `bogen/`, das große Galeriebild lädt erst beim Öffnen.

**Geprüft:** echte Klicks und nur Tastatur, 360 bis 2560 px Breite, Tablet und
Telefon quer. Drei Läufe durch den Teil: Median 8,3 ms, max 10,4 ms. Beim Laden
der Seite 0 Kamera-Dateien. Ruhige Fassung im Prüfstand. **Nicht geprüft:** ein
echtes Telefon.

## Durchgang 13 — Eine Figur, eine Kamera ✅

Dennis, 22.12.2026: „Mich stört, dass ich mit der Kamera jetzt doppelt drin bin.“
Start und Fotografie sind jetzt ein Teil, aus fünf Teilen werden vier:
01 Fotografie · 02 Gebaut · 03 Über mich · 04 Sag hallo.

- [x] Von fern laufen Fotos im Display, ein Klick auf die Kamera oder Scrollen fährt heran
- [x] Ein Druck auf die Figur fotografiert, danach zeigt das Display das nächste Foto
- [x] „Hi, ich bin Dennis …“ steht neben der Figur statt im zweiten Zoom
- [x] „Über mich“ steht hinter „Gebaut“, in großer Schrift
- [x] Der zweite Zoom ins Rückdisplay und die Linie sind ausgebaut

**Zwei Figuren, die wie eine aussehen** (`doppel()` in `kamera.js`): die lebendige
hat einen festen hellen Grund, die scharfe ist freigestellt. Gewechselt wird, bevor
der Raum dunkel wird, und zurück erst, wenn der Grund wieder hell ist.

**Bilder:** Display in den 45 Drehbildern und im Video von Rosa auf Schwarz
gefärbt. Beim Drehen wandert das Display um bis zu 10 px mit, die Tabelle dazu ist
`flipbook.versatz`. Das Video trägt jetzt Farbangaben (bt709, sRGB): vorher riet der
Browser und der Kasten schimmerte.

**Geprüft:** 785 Bilder wildes Scrollen ohne hellen Kasten auf Dunkel; zwei Läufe
durch die ganze Seite, 1680 Bilder, max 10,4 ms; 360 bis 2560 px, Telefon quer,
Tastatur, ruhige Fassung. **Nicht geprüft:** ein echtes Telefon.

## Durchgang 14 — Der Start als Bühne

Dennis, 22.12.2026: „wie mir das Ganze noch fancier bekommt“. Vorschlag war ein
Magazincover mit riesigem Namen. Antwort: Aufbau und Glow ja, **großer Name nein**.

- [x] Figur freigestellt in der Mitte, die zwei Rollen links und rechts unten, „Hi, ich bin Dennis.“ klein darüber
- [x] Der Zeiger ist die Lampe: Schatten, Figur und Texte rücken verschieden stark
- [x] Beim Losscrollen geht das Licht aus und eine pinke Lampe hinter ihm an
- [x] Ein Druck auf die Figur blitzt über die ganze Bühne, Funken fliegen
- [x] Schild am Zeiger („Drück mich“, „Fotos ansehen“), auf dem Telefon fest am Kopf
- [x] Auftritt beim Laden: Figur fährt hoch, Display schaltet sich ein

**Film mit Transparenz** (`maskenfilm()` in `buehne.js`): `druck.mp4` trägt oben die
Farbe, unten die Maske, WebGL setzt beides zusammen. So läuft eine Datei überall.

**Safari ruckelte** bei der Fahrt, bis zu 13 Bilder über 34 ms: läuft hinter der Figur
eine `opacity`-Blende, bekommt jedes Bild darüber eine eigene Ebene. Jetzt laufen zwei
Zahlen (`--tag`, `--glut`), danach 2 Bilder wie in der alten Fassung.

**Schatten im Hellen** (Dennis: „der Glow in dem Magenta … unsauber“): jetzt weich und
fast neutral statt magenta. `korn.webp` löst die Farbstufen im Verlauf auf. Es liegt
im Schatten selbst (hinter ihm wirkt es nicht) und nur auf Geräten mit Maus.

**Texte auf dem Handy:** hochkant untereinander statt nebeneinander (Dennis: „fehlt mir
… die Zuordnung“). Quer und am Desktop unverändert links und rechts der Figur.

**Schriftzug auf der Kamera:** im Film Bild für Bild ersetzt (17 bis 70), nicht neu
generiert. Vorbild ist die digitale M: roter Punkt mit Schreibschrift, LEICA auf dem
Objektivring, links auf der Deckplatte nichts.

**Gravur auf dem Objektiv:** der Ring trug sonst nur erfundene Striche. Jetzt ist er in
Bild 22 bis 70 leer geräumt und neu graviert: LEICA, SUMMICRON-M, 1:2/50, wie auf einem
echten 50er. Beim Kodieren bekommt der Bereich mehr Datenrate (`addroi`, −1/8).

**Bekannt:** Scrollt man auf dem iPhone aus dem Dunkeln zurück nach oben, bleibt die
Leiste von Safari dunkel. War vor dem Umbau schon so.

**Bekannt:** Auf dem iPhone endet die Figur gerade über der Leiste von Safari. Unter
einer `sticky`-Fläche malt Safari dort nur den Grund der Seite. War vorher auch so.

---

## Durchgang 15 — Absturz auf dem iPhone

Nach dem Merge von Durchgang 14 hat Chrome auf Dennis' iPhone die Seite zweimal neu
geladen und dann aufgegeben.

**Ursache (gemessen; mit der Korrektur läuft die Seite auf Dennis' iPhone):** Safari legt eine eigene Ebene
in Layoutgröße mal Pixeldichte an. Ein `transform`, das verkleinert, zählt dabei nicht.
Die Bilder standen in Pixeln der Figur im Layout (Schatten 3752 x 3336), und die
Einblendung des Schattens machte daraus beim Laden eigene Ebenen.

| Grafikspeicher (IOSurface) | Spitze beim Laden |
|---|---|
| Durchgang 14 | 1.890 MB |
| davor | 848 MB |
| jetzt | 284 MB, ganze Seite höchstens 290 MB |

**Behoben:** `.kam__koerper` trägt die großen Bilder in einem Viertel der Größe (`KLEIN`),
`.kam__figur` hat keine eigene Fläche mehr, der Schatten blendet über `--tag` ein.

**So messen:** im Simulator `vmmap -w <pid von WebKit.GPU>` und die Zeilen `IOSurface`
summieren. Die üblichen Speicherzähler zeigen diese Flächen dort nicht an. Die Spitze
dauert unter einer Sekunde, also dicht messen.

---

## Durchgang 16 — Feinschliff nach dem Test auf dem iPhone

- **Galerie:** Die Kamera stand 1,7 Bildschirmhöhen still, jetzt 0,9 (`.part--kamera` 350svh
  statt 430svh, `FAHRT` angepasst, die Fahrt selbst ist gleich lang geblieben).
- **Abgeschnittene Figur:** Die Bühne war `100svh` hoch. Blendet das Telefon seine Leiste
  aus, fehlte unten ein Streifen. Jetzt `100lvh`, und die Figur sinkt beim Losscrollen mit.
- **Kopf-Ruckler:** Der Kopf dreht beim Losscrollen von Bild 18 nach 25 (`flipbook.gerade`),
  das passt am besten zur scharfen Figur. Erst dann wird getauscht. Dafür laden die acht
  Bilder vorab, sobald der Browser Luft hat.
- **Nebenbei:** Schon das Aufsetzen des Fingers lud alle 45 Drehbilder, auch beim bloßen
  Scrollen. Jetzt erst beim Ziehen.

**So prüfen:** Die Leiste klappt im Simulator nur bei echten Wischgesten ein, nicht bei
`scrollTo`. Also wischen, dabei `simctl io … recordVideo`, dann die Bilder ansehen.

---

## Durchgang 17 — Kachelmenü und Ausweis

- **Menü im Display:** vier Fotos statt Liste mit Vorschau. Pfeile und Steuerkreuz gehen
  zweidimensional, OK oder Enter öffnet. Der pinke Rahmen zeigt, wo man steht, auf dem
  Telefon gibt es ihn nicht. Übersicht und Einzelbild wachsen aus dem angetippten Bild
  (`wachseAus`). Der automatische Durchlauf ist weg, es ist ja alles zu sehen.
- **Icons im Text:** stehen von Anfang an blass da, sonst wirkte die Lücke wie ein Fehler.
- **Ausweis am Band** (`play/ausweis.js`, Inhalt unter `ueber.ausweis`): vorn die drei
  Bereiche, hinten Stationen und LinkedIn. Die Angaben sind aus der Startseite gekürzt;
  ändert sich dort etwas, dann auch hier.
- **Startseite:** Leistungen und Werdegang bleiben dort vorerst stehen.

**Safari:** Kinder mit eigener Ebene scheinen trotz `backface-visibility` gespiegelt durch.
Deshalb wird die abgewandte Seite nach 112 ms ausgeblendet, dann steht die Karte auf der Kante.

---

## Durchgang 18 — Das Finale, und die Story wird Startseite

**Finale** (`story/finale.js`, Inhalt unter `hallo`): Es wird noch einmal dunkel, er taucht
vor „Sag hallo.“ auf und schaut dem Zeiger nach.

- **Augen:** Der Kopf ist aus `kamera/figur.avif` geschnitten und in drei Ebenen zerlegt:
  `finale-augen` (Augapfel), `finale-iris`, davor `finale-kopf` mit zwei Öffnungen. Der
  Lidschatten liegt in der Kopfebene und bleibt deshalb stehen, wenn die Iris wandert.
  Die Lage der Ebenen steht in Prozent des Kopfs in `story.css`.
- **Auswahl:** setzt nur Betreff und erste Zeile der Mail. Gesendet wird nichts.
- **Telefon:** Er schaut auf das, was man antippt. Der Kopf bewegt sich nur mit einer Maus.

**Umzug:** Der Code liegt jetzt in `story/`, `index.html` ist die Story. `/play/` leitet um,
alte Sprungmarken (`#werdegang`, `#kontakt` …) stehen als `alias` in `content.js`. Die alte
Startseite samt `style.css` und `script.js` gibt es nur noch im Git-Verlauf.

**Impressum, Datenschutz, 404** teilen sich `seiten.css`. Im Impressum steht jetzt § 5 DDG,
§ 18 Abs. 2 MStV und beim Haftungsabsatz § 7 Abs. 1 DDG mit Art. 8 DSA. Nicht einfach TMG durch
DDG ersetzen: §§ 8 bis 10 DDG regeln etwas anderes als früher im TMG.
„Zurück“ führt an dieselbe Stelle der Startseite, wenn man von dort kam.

**Gemessen:** Chrome und Safari im Simulator ohne Aussetzer, Grafikspeicher höchstens 306 MB.

**Ausweis:** Er schwang zu stark. Beim schnellen Scrollen jetzt höchstens 13° statt 42°, ruhig
nach unter einer Sekunde statt nach gut drei (`stoss` und die Dämpfung in `ausweis.js`).

---

## Durchgang 19 — Tastenflächen an der Kamera

Die Flächen saßen links 3, rechts bis zu 10 Figurpixel daneben und waren größer als die
Tasten. Jetzt stehen in `content.js` die an `nah.avif` gemessenen Kanten, und der Leuchtrand
liegt innen (`inset`). Die Pfeile sind Viertel des gezeichneten Rads (`.taste--viertel`).
Wird das Kamerabild ersetzt, müssen diese Maße neu gemessen werden.

---

## Durchgang 20 — Vorschaubild und MacBook

**Vorschaubild:** `assets/og-sag-hallo.jpg` im Look des Finales. Neuer Dateiname, weil die
Netzwerke das alte Bild unter der alten Adresse zwischenspeichern. `og-play.jpg` und
`og-image.jpg` sind nicht mehr eingebunden, bleiben aber für schon geteilte Links liegen.

**MacBook statt Monitor:** Niemand erkannte das Gerät, und Figma kam nirgends vor. Jetzt steht
ein MacBook auf der Werkbank, im Display Figma schematisch, davor das Plugin vergrößert
(`geraete.figma` in `story.js`). Export und Import wechseln vorn und hinten zugleich.

**Alles selbst gerendert**, Quellen in `docs/render/`, in Chrome öffnen und abfotografieren:

- `macbook.html?b=1400&n=2200`: kleiner Path-Tracer. Die Kamera steht senkrecht zum Deckel,
  damit das Display ein genaues Rechteck ist. Seine Lage steht in `window.MASS` und gehört als
  `anzeige` in `content.js`.
- `figma.html#export` und `#import` (1240 × 804), `og.html` (1200 × 630).

**Werkbank:** Breite Geräte rücken hinten nach innen (`--x`), sonst ragen sie auf dem Telefon
aus dem Bild. Die Namen stehen dort zweizeilig.

---

## Durchgang 21 — Sprungmarken und Lücke unter dem Plugin

**Sprungmarken** (`/#kontakt`, alte Links) landeten bis zu 220 px daneben. Der Browser fuhr
sanft zur Marke, während `story.js` nach dem Laden der Schriften sprang, und schob die Seite
weiter. Sanftes Scrollen gibt es jetzt erst nach dem Sprung (`html.sanft`).

**Fotos an der Werkbank** hatten keine feste Höhe. Beim Laden verschob sich alles darunter,
in Safari um 69 px. Jetzt steht die Höhe aus `mass` fest (`--hoch`).

**Lücke auf dem Telefon:** Texte und Regler der drei Geräte liegen übereinander, der längste
gab die Höhe vor. Unter 52rem zählt nur noch das Gerät, das vorn steht.

---

## Durchgang 22 — GitHub-Link beim Launch Panel

Der Text des Launch Panels verlinkt jetzt auf `monsieurfux/launch-panel`. Offen ist noch
MakerWorld. Ein Gerät kann bisher nur einen `link` haben, dafür braucht es dann eine Liste.

---

## Durchgang 23: MakerWorld-Link am Launch Panel (2026-12-23)

Das Gehäuse ist auf MakerWorld, das Launch Panel hat jetzt zwei Links. Aus `link`
wurde bei allen drei Geräten die Liste `links`, `story.js` baut daraus eine Reihe.
Sie bricht um, wenn der Platz fehlt. MakerWorld antwortet auf automatische
Abfragen mit 403, das Ziel deshalb im Browser prüfen.

---

## Durchgang 24: Polaroid und bedienbares Launch Panel (2026-12-23)

**Polaroid** (`story/polaroid.js`, Texte in `parts[0].polaroid`): Nach dem Blitz fliegt ein Foto
aus der Kamera groß nach vorn und entwickelt sich. Man kann sich per Webcam dazustellen,
speichern und teilen. (Erst lag es klein neben der Figur, Dennis wollte es direkt.) Nach dem
Schließen ist es weg, deshalb schließt ein Klick daneben nur ohne eigenes Bild. Die Webcam startet erst nach Klick und Freigabe im Browser und geht beim
Auslösen, Abbrechen, Schließen und Tabwechsel aus. Alles bleibt im Canvas, es wird nichts
übertragen. In `datenschutz.html` steht dazu der Abschnitt „Kamera (Polaroid)“.

**Launch Panel** (`story/panel.js`): Shortcuts, Timer und Freigabe sind echte Screens statt
Bildschirmfotos. Ein Eintrag in `seiten` hat entweder `bild` oder `art`.

- Shortcuts fährt über `wege` (story.js) durch die Seite. Jeder Teil trägt sein Ziel selbst ein.
- Der Timer läuft unten rechts mit, sobald das Panel aus dem Bild ist, und steht im Seitentitel.
- Freigabe und Timer-Ende rufen `glitzer()`.

**Gelernt**

- `cqw`/`cqh` meinen am Container selbst den äußeren Container. Deshalb ist `.band` der
  Container und nicht der Screen.
- Safari zeigt den Fokusrahmen auch, wenn ein Skript nach einem Tipp den Fokus setzt. Der Fokus
  wandert deshalb nur mit, wenn der Klick von der Tastatur kam (`e.detail === 0`).
- Safari färbt seine Leisten nach dem Grund von `body`, nicht nach dem Dialog.

**Offen:** Das Polaroid mit echter iPhone-Kamera ist erst live prüfbar, der Simulator hat keine.

---

## Durchgang 25 — Making-of als Kontaktbogen

Viertes Objekt auf der Werkbank (`story/bogen.js`, Eintrag `making` in `content.js`): 18 echte
Bilder aus der Entstehung der Seite, Verworfenes durchgestrichen, Behaltenes eingekreist. Unter der
Lupe steht jedes Bild groß, darunter die Anmerkung. Entwürfe und Zitate sind von Dennis
freigegeben. In den Zitaten ist nur die Rechtschreibung geglättet und gekürzt, neue Zitate also
nie erfinden.

**Bedienung:** Maus: Die Lupe folgt dem Zeiger. Finger: Man schiebt sie von irgendwo auf dem
Blatt aus, die Hand verdeckt so nichts. `touch-action: pan-y`, damit senkrechtes Wischen weiter
die Seite scrollt. Tippen holt ein Bild, Pfeiltasten unter der Bank und Eingabetaste blättern.
Unten auf dem Blatt dreht sich der Griff nach oben, sonst liegt er über der Anmerkung.

**Bilder selbst gerendert**, Quellen in `docs/render/`:

- `kontaktbogen.html?was=bogen&b=2352&n=1000`, dasselbe mit `&maske=1`, und
  `?was=lupe&b=1450&n=1500`: Path-Tracer für Blatt, Klammern und Lupe.
- `bogen.py` setzt die Filmstreifen (Halbformat 18 × 24 mm, also 3:4 wie die Entwürfe), den
  Wachsstift und das Licht. Es gibt die Bildfelder für `content.js` aus.
- `bogen-gross.avif` (2352 px) lädt erst, wenn der Bogen nach vorn geholt wird: entpackt sind das
  20 MB, und das iPhone ist wegen Speicher schon einmal abgestürzt.

**Werkbank mit vier Geräten:** Rechts stehen zwei hintereinander. `.ding` fängt keine Klicks mehr
ab, nur noch der Griff: Der unverkleinerte Kasten des näheren Geräts lag über dem hinteren.

---

## Durchgang 26 — Mobiler Einstieg mit Klebebändern

Hochkant (alles unter 23:20) steht oben nur noch die Begrüßung groß und ein Satz. Die beiden Rollen
laufen als Klebebänder gegeneinander hinter dem Kopf durch (`klebebaender()` in `story/buehne.js`,
Texte `satz` und `baender` in `content.js`). Quer und am Rechner bleibt alles wie vorher.
Screenreader lesen überall weiter die Rollen, die Bänder sind für sie stumm.

- **Speicher:** Was sich hinter der Figur bewegt, zwingt Safari zu eigenen Ebenen davor. Deshalb hat
  `.kam` einen `z-index` (eine Ebene in Schirmgröße statt einer je Bild), und die Bänder sind nur an,
  solange er ruhig dasteht. Gemessen im iPhone-Simulator: Spitze 177 MB, vorher 180 MB.
- **Höhe:** `--band` kommt aus `fahrt.vonFern()`. `klebebaender()` muss nach `kameraFahrt()` angelegt
  werden, sonst fragt es die alte Lage ab, wenn die Schrift nachkommt.
- Reduzierte Bewegung: Die Bänder stehen still. Offenes Polaroid: Sie sind aus.

---

## Durchgang 27 — Klebebänder auch quer und am Rechner

Unten stehen die beiden Rollen jetzt groß in je zwei Zeilen auf gleicher Höhe, darunter klein „bei
Mawave“ und „mit Sitz in Köln“. Die Details (TEDi, Huawei, E.ON, Hochzeiten, Kampagnen …) laufen als
Klebebänder hinter dem Kopf durch. Die alten Beschreibungen hören nur noch Screenreader.

- **Worte:** `baender.hoch` und `baender.quer` in `content.js`. Hochkant stehen die Rollen selbst auf
  dem Band, quer nicht, weil sie dort schon groß zu lesen sind. Beim Drehen wird neu gefüllt.
- **Größe der Titel:** richtet sich nach dem Platz bis zum Ellbogen (`--seite`), deshalb stoßen sie bei
  keiner Fensterform an.
- **Band:** nie unter 2,1vw, sonst reichen die Worte nicht über einen sehr breiten Schirm. Die Schräge
  hängt an der Fensterhöhe, so bleiben die Enden auch in flachen Fenstern über den Texten.
- **Telefon quer** (unter 500 px Höhe): keine Bänder, die Details stehen als Text. Mit Adress- und
  Tableiste lässt Safari dort nur 292 px, die Bänder liefen sonst über die Schrift.
