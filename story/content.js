/* ═══════════════════════════════════════════════════════════════
   content.js — ALLES, was auf der Story Text, Link oder Zahl ist.

   Der Guide macht diese Datei zum allerersten Schritt (Kap. 09), und
   zwar aus einem Grund: Sobald die Übergänge stehen, hängt ein neues
   Foto sonst an vier Stellen gleichzeitig. Hier ist es eine Zeile.

   REGEL: Kein Text im Markup. Nichts hier drin wird in index.html
   wiederholt — story.js baut die Teile aus diesem Objekt.

   `alias` sind die Sprungmarken der alten Startseite: Links auf
   /#werdegang oder /#kontakt landen damit weiter am richtigen Teil.
   ═══════════════════════════════════════════════════════════════ */

const CONTENT = {

  /* Die vier Teile. Reihenfolge = Scroll-Reihenfolge.
     `ground` steuert den Hell-Dunkel-Hell-Bogen, `handoff` beschreibt,
     wie dieser Teil in den nächsten übergeht (Guide Kap. 02). */
  parts: [

    {
      id: "start",
      alias: ["arbeiten"],
      num: "01",
      label: "fotografie",
      ground: "paper", // wird dunkel, sobald man an die Kamera heranfährt
      handoff: "Das Kameradisplay fällt auf einen Lichtpunkt zusammen, der das Display in Teil 02 einschaltet.",
      /* Wie auf einem Titelbild: er in der Mitte, die zwei Rollen links
         und rechts unten, ihre Details laufen als Klebebänder hinter ihm
         durch. */
      gruss: "Hi, ich bin Dennis.",
      /* Nur hochkant, also auf Telefon und Tablet: dort ersetzt der Satz
         die beiden Rollen, und die stehen mit auf den Bändern. */
      satz: "Ich baue KI-Anwendungen und fotografiere Menschen.",
      baender: {
        hoch: [
          ["AI Application Engineer", "Mawave", "TEDi", "Huawei", "E.ON"],
          ["Fotograf seit 2010", "Portraits", "Hochzeiten", "Kampagnen", "Köln", "100% Liebe, 10% Einhornglitzer"],
        ],
        quer: [
          ["Portraits", "Hochzeiten", "Kampagnen", "100% Liebe, 10% Einhornglitzer"],
          ["KI-Anwendungen", "Creatives", "TEDi", "Huawei", "E.ON"],
        ],
      },
      /* `text` hören nur Screenreader, für sie sind die Bänder stumm. Zu
         sehen ist er nur auf dem quer gehaltenen Telefon. */
      rollen: [
        {
          titel: "AI Application Engineer",
          zusatz: "bei Mawave",
          text: "Creatives für Marken wie TEDi, Huawei und E.ON.",
        },
        {
          titel: "Fotograf seit 2010",
          zusatz: "mit Sitz in Köln",
          text: "Portraits, Hochzeiten und Kampagnen. 100%\u00a0Liebe, 10%\u00a0Einhornglitzer.",
        },
      ],
      /* Das kleine Schild neben Kopf oder Mauszeiger. */
      schild: { figur: "Drück mich", figurTouch: "Tipp mich an", kamera: "Fotos ansehen" },
      /* Die lebendige Figur: sie dreht den Kopf und drückt ab. `still` ist
         zugleich Frame 18 des Flipbooks (siehe `flipbook` unten), sonst
         springt das Aussehen beim ersten Mausweg. Sie liegt deckungsgleich
         über der scharfen Figur aus `kamera`, die beim Heranfahren
         übernimmt. */
      figur: {
        still: "assets/play/figur-master.webp",
        alt: "Dennis als 3D-Figur, hält eine Kamera mit dem Display nach vorn",
        /* Er hebt die Kamera, löst aus, der Blitz geht los, er senkt sie
           wieder. Erstes und letztes Frame sind das Standbild, deshalb
           sind Ein- und Ausblende unsichtbar. Das Video ist doppelt so
           hoch wie das Bild: oben die Farbe, unten die Maske. */
        druck: {
          video: "assets/play/druck.mp4",
          blitz: { s: 1.63, x: 0.657, y: 0.28 }, // wann, und wo in der Figur
          funke: "assets/play/obj-funke.webp",
          label: "Dennis als 3D-Figur mit Kamera — drücken, dann fotografiert er dich",
        },
      },
      /* Nach dem Blitz kommt ein Polaroid heraus. `zeile` steht unten auf
         dem weißen Rand, aus Sicht dessen, der es mitnimmt. */
      polaroid: {
        name: "Dein Polaroid",
        zeile: { allein: "Hier fehlst du noch.", zusammen: "Dennis & ich" },
        absender: "dennisgall.de",
        datei: "polaroid-mit-dennis.jpg",
        teiltext: "Dennis hat mich fotografiert: https://dennisgall.de",
        lagen: {
          leer: {
            titel: "Da ist noch Platz.",
            text: "Stell dich dazu. Deine Kamera geht erst an, wenn du zustimmst, und das Bild bleibt in deinem Browser.",
            alt: "Polaroid: Dennis als 3D-Figur mit Kamera, neben ihm ein gestrichelter Umriss mit Platz für dich",
          },
          vorschau: {
            titel: "Bisschen näher ran.",
            text: "Nach dem Auslösen hast du drei Sekunden.",
            alt: "Live-Bild deiner Kamera, rechts daneben Dennis als 3D-Figur",
          },
          bild: {
            titel: "Steht dir.",
            text: "Das Bild gibt es nur hier. Speicher es, bevor du schließt.",
            alt: "Polaroid: du und Dennis als 3D-Figur",
          },
        },
        tun: { dazu: "Mit aufs Bild", ausloesen: "Auslösen", speichern: "Speichern", teilen: "Teilen", nochmal: "Nochmal", abbrechen: "Abbrechen" },
        schliessen: "Schließen",
        frage: "Dein Browser fragt jetzt nach der Kamera.",
        gespeichert: "Gespeichert.",
        ohneKamera: "In diesem Browser geht die Kamera leider nicht. Das Polaroid kannst du trotzdem mitnehmen.",
        fehler: {
          nein: "Kein Problem, die Kamera bleibt aus. Das Polaroid kannst du trotzdem mitnehmen.",
          keine: "Ich finde keine Kamera. Das Polaroid kannst du trotzdem mitnehmen.",
        },
      },
      /* Dieselbe Figur, scharf und freigestellt: beim Scrollen fährt man
         an ihre Kamera heran. Von fern laufen im Display Fotos (`schau`),
         von nah zeigt es ein Menü mit den Serien, darunter Übersicht und
         Einzelbild.

         Je Bild zwei Dateien: `klein` (lange Kante 700px) für Menü und
         Übersicht, `gross` (das große Galeriebild) erst, wenn
         jemand das Bild wirklich öffnet.

         Vier Serien, weil neben dem Display vier Tasten sitzen. Eine
         fünfte bekäme eine Kachel, aber keine Taste.

         Alle Maße unten in Pixeln der Figur (1752 x 2336). */
      kamera: {
        bild: "assets/play/kamera/figur.avif",
        alt: "Dennis als 3D-Figur hält eine schwarze Kamera mit dem Display nach vorn",
        mass: [1752, 2336],
        /* Derselbe Ausschnitt doppelt so fein, liegt genau darüber. */
        nah: { bild: "assets/play/kamera/nah.avif", x: 196, y: 1372, w: 1368, h: 912 },
        /* Licht aus seiner eigenen Silhouette: auf Papier ein Schatten an
           der Wand, im Dunkeln Gegenlicht und eine Kante auf Haar und
           Schultern. Schatten und Schein ragen über die Figur hinaus. */
        licht: {
          schatten: "assets/play/kamera/schatten.webp",
          schein: "assets/play/kamera/schein.webp",
          kante: "assets/play/kamera/kante.webp",
          lage: { x: -1000, y: -1000, w: 3752, h: 3336 },
        },
        display: { x: 618, y: 1676, w: 459, h: 316 },
        /* Die ganze Kamera als Schaltfläche, solange sie fern ist. */
        griff: { x: 378, y: 1430, w: 985, h: 644, label: "Fotos in der Kamera ansehen: Portraits, Hochzeiten, Business, Foto trifft KI" },
        /* Was von fern im Display läuft, einmal der Reihe nach. Jeder
           Druck auf die Figur bringt das nächste. */
        schau: [
          "assets/play/bogen/hochzeit-5.avif",
          "assets/play/bogen/portrait-5.avif",
          "assets/play/bogen/business-4.avif",
          "assets/play/bogen/foto-trifft-ki.avif",
          "assets/play/bogen/portrait-9.avif",
          "assets/play/bogen/hochzeit-2.avif",
          "assets/play/bogen/portrait-6.avif",
          "assets/play/bogen/hochzeit-4.avif",
        ],
        /* Mitte und Größe der echten Tasten, an den Kanten in `nah`
           gemessen. Das Rad trägt die vier Pfeile, je ein Viertel. */
        serientasten: { mass: [60, 41], mitten: [[519.5, 1709], [519.8, 1791.5], [520, 1874.3], [520, 1956.3]] },
        tasten: {
          zurueck: [1181, 1720.5, 44],
          rad: [1220, 1844, 118],
          ok: [1220.4, 1844, 52],
          lupe: [1180.4, 1964.8, 44],
        },
      },
      /* `schmal`: auf dem Telefon liegen die Kameratasten neben dem
         Schirm, dort wird nur im Display bedient. */
      hinweise: {
        menue: {
          breit: "Drück eine Taste an der Kamera oder wähl im Display",
          schmal: "Wähl eine Serie im Display",
        },
        raster: {
          breit: "Tipp ein Bild an, das Steuerkreuz wandert mit",
          schmal: "Tipp ein Bild an",
        },
        bild: {
          breit: "Wischen oder Steuerkreuz blättert, ein Tipp holt das Bild groß heran",
          schmal: "Wischen blättert, ein Tipp holt das Bild groß heran",
        },
        einzelbild: {
          breit: "Ein Tipp holt das Bild groß heran",
          schmal: "Ein Tipp holt das Bild groß heran",
        },
      },
      sets: [
        {
          id: "portraits",
          titel: "Portraits",
          bilder: [
            { klein: "assets/play/bogen/portrait-1.avif", gross: "assets/portraits/portrait-1.avif" },
            { klein: "assets/play/bogen/portrait-2.avif", gross: "assets/portraits/portrait-2.avif" },
            { klein: "assets/play/bogen/portrait-3.avif", gross: "assets/portraits/portrait-3.avif" },
            { klein: "assets/play/bogen/portrait-4.avif", gross: "assets/portraits/portrait-4.avif" },
            { klein: "assets/play/bogen/portrait-5.avif", gross: "assets/portraits/portrait-5.avif" },
            { klein: "assets/play/bogen/portrait-6.avif", gross: "assets/portraits/portrait-6.avif" },
            { klein: "assets/play/bogen/portrait-7.avif", gross: "assets/portraits/portrait-7.avif" },
            { klein: "assets/play/bogen/portrait-8.avif", gross: "assets/portraits/portrait-8.avif" },
            { klein: "assets/play/bogen/portrait-9.avif", gross: "assets/portraits/portrait-9.avif" },
          ],
          alt: "Portraitfotografie von Dennis Gall",
          titelbild: 2, // das erste Querformat: füllt die Kachel
        },
        {
          id: "hochzeiten",
          titel: "Hochzeiten",
          bilder: [
            { klein: "assets/play/bogen/hochzeit-1.avif", gross: "assets/hochzeiten/hochzeit-1.avif" },
            { klein: "assets/play/bogen/hochzeit-2.avif", gross: "assets/hochzeiten/hochzeit-2.avif" },
            { klein: "assets/play/bogen/hochzeit-3.avif", gross: "assets/hochzeiten/hochzeit-3.avif" },
            { klein: "assets/play/bogen/hochzeit-4.avif", gross: "assets/hochzeiten/hochzeit-4.avif" },
            { klein: "assets/play/bogen/hochzeit-5.avif", gross: "assets/hochzeiten/hochzeit-5.avif" },
            { klein: "assets/play/bogen/hochzeit-6.avif", gross: "assets/hochzeiten/hochzeit-6.avif" },
            { klein: "assets/play/bogen/hochzeit-7.avif", gross: "assets/hochzeiten/hochzeit-7.avif" },
            { klein: "assets/play/bogen/hochzeit-8.avif", gross: "assets/hochzeiten/hochzeit-8.avif" },
          ],
          alt: "Hochzeitsfotografie von Dennis Gall",
        },
        {
          id: "business",
          titel: "Business",
          bilder: [
            { klein: "assets/play/bogen/business-1.avif", gross: "assets/business/business-1.avif" },
            { klein: "assets/play/bogen/business-2.avif", gross: "assets/business/business-2.avif" },
            { klein: "assets/play/bogen/business-3.avif", gross: "assets/business/business-3.avif" },
            { klein: "assets/play/bogen/business-4.avif", gross: "assets/business/business-4.avif" },
          ],
          alt: "Businessfotografie von Dennis Gall",
        },
        /* Stand bis zur Werkbank in Teil 02. Es ist ein Bild und nichts
           Gebautes, also gehört es zu den Fotos. */
        {
          id: "digital",
          titel: "Foto trifft KI",
          satz: "Eine echte Aufnahme, weitergedacht mit KI-generierten Elementen — dort, wo Fotografie endet, beginnt die generative Bildwelt.",
          bilder: [{ klein: "assets/play/bogen/foto-trifft-ki.avif", gross: "assets/digitaldesign/digitaldesign.avif" }],
          alt: "Portrait mit KI-generierten Elementen von Dennis Gall",
        },
      ],
    },

    {
      id: "gebaut",
      num: "02",
      label: "gebaut",
      ground: "dark",
      handoff: "Der Raum wird wieder hell, zurück auf Papier.",
      heading: "Gebaut",
      hintPointer: "Bedien, was vorn steht. Oder hol das nächste Gerät nach vorn.",
      hintTouch: "Tipp an, was vorn steht. Oder hol das nächste Gerät nach vorn.",
      /* Die Werkbank: jedes Projekt steht als Gerät da, statt abfotografiert
         zu werden. Ein neues Projekt ist ein weiterer Eintrag:

           bild     freigestelltes Objekt, frontal, Unterkante = Standlinie
           mass     Pixelmaß der Datei [Breite, Höhe]
           breit    Breite vorn, in Prozent der Bankbreite
           anzeige  Displayfläche in Prozent des Bildes, am Bild gemessen
                    (weglassen, wenn das Ding kein Display hat); `form`
                    ist der genaue Umriss, falls sie kein Rechteck ist
           geraet   Name des Treibers in story.js, der die Anzeige laufen
                    lässt (weglassen, wenn nichts läuft)
           schein   Farbe, die das Display auf die Bank wirft

         Texte von Clawd und PSD-Plugin wörtlich aus den Bildunterschriften
         der alten Startseite, der vom Panel aus der README des Projekts, der
         Satz zum Gehäuse von Dennis. Die Zitate im Making-of sind Rückmeldungen
         von Dennis, nur Rechtschreibung geglättet und gekürzt. */
      objekte: [
        {
          id: "clawd",
          kurz: "Clawd Meter",
          titel: "Clawd Meter",
          tag: "Tool & 3D-Druck",
          text: "Ein Schreibtisch-Begleiter aus selbst modelliertem 3D-Druck-Gehäuse und eigenem Tool: Das Mini-Display zeigt die aktuelle Claude-Nutzung — und das Maskottchen Clawd verzieht je nach verbleibendem Kontingent das Gesicht. Anzeigen, Maskottchen und Wetterdaten lassen sich direkt über eine kleine Weboberfläche auf dem Gerät einstellen.",
          links: [{ label: "Projekt auf GitHub ↗", href: "https://github.com/monsieurfux/clawd-meter" }],
          bild: "assets/play/werkbank/clawd.avif",
          mass: [825, 555],
          breit: 66,
          anzeige: { x: 21.45, y: 14.05, w: 53.33, h: 57.48 },
          schein: "#ff8a4c",
          geraet: "clawd",
          foto: { bild: "assets/play/werkbank/clawd-foto.avif", mass: [640, 360], label: "Das echte Gerät", alt: "Foto des Clawd Meter auf einem dunklen Holztisch: oranges Gehäuse aus dem 3D-Drucker, leuchtendes Display mit zwei Augen" },
        },
        {
          id: "panel",
          kurz: "Launch Panel",
          titel: "Launch Panel",
          tag: "ESP32-Touchpanel",
          text: "Ein Touchpanel für den Schreibtisch, mit eigener Firmware und einem Begleitprogramm für den Mac: Es zeigt Uhr, Termine und Claude-Sessions, startet Apps per Kachel und hat einen Fokus-Timer. Braucht Claude Code eine Freigabe, erscheint sie auf dem Display und lässt sich dort per Tipp beantworten. Das passende Gehäuse dazu ist selbst in 3D modelliert. Shortcuts, Timer und Freigabe kannst du gleich hier ausprobieren.",
          links: [
            { label: "Projekt auf GitHub ↗", href: "https://github.com/monsieurfux/launch-panel" },
            { label: "Gehäuse bei MakerWorld ↗", href: "https://makerworld.com/de/models/3895806-launch-panel-te#profileId-4518434" },
          ],
          bild: "assets/play/werkbank/panel.avif",
          mass: [1242, 1232],
          breit: 64,
          anzeige: { x: 13.12, y: 5.68, w: 56.44, h: 55.84, form: "polygon(0.71% 0, 99.57% 0, 100% 100%, 0 100%)" },
          schein: "#7fe3a6",
          geraet: "seiten",
          funke: "assets/play/obj-funke.webp",
          /* Mit `bild` ist es ein Bildschirmfoto, mit `art` läuft der
             Screen wirklich (panel.js). */
          seiten: [
            { label: "Home", bild: "assets/play/werkbank/panel-home.avif", alt: "Startseite des Panels: große Uhr, drei Termine auf einer Zeitleiste, Status „Claude bereit“, Mikrofon-Taste und Musiksteuerung" },
            { label: "Sessions", bild: "assets/play/werkbank/panel-sessions.avif", alt: "Liste von drei Claude-Sessions: eine arbeitet, eine wartet auf Freigabe, eine ist fertig" },
            {
              label: "Shortcuts", art: "kacheln", alt: "Shortcuts: vier Kacheln führen durch diese Seite",
              kacheln: [
                { weg: "fotos", label: "Fotos" },
                { weg: "polaroid", label: "Polaroid" },
                { weg: "werdegang", label: "Werdegang" },
                { weg: "kontakt", label: "Kontakt" },
              ],
            },
            {
              label: "Timer", art: "timer", alt: "Fokus-Timer", minuten: [5, 15, 25, 45], start: 25,
              name: "Fokus", bereit: "Bereit", fertig: "Fertig!", meldung: "Der Fokus-Timer ist fertig.", zumPanel: "Zurück zum Launch Panel",
              tun: { start: "Start", pause: "Pause", weiter: "Weiter", reset: "Reset" },
            },
            {
              label: "Freigabe", art: "freigabe", alt: "Freigabe", marke: "Plan", wer: "dennisgall.de",
              frage: "Einhornglitzer freigeben?",
              plan: ["Funken zählen", "Tief Luft holen", "Über die ganze Seite streuen"],
              nein: { taste: "Nein", antwort: "Schade. Die Einhörner warten." },
              ja: { taste: "Ja", antwort: "Freigegeben. Achtung, es glitzert." },
            },
          ],
          foto: { bild: "assets/play/werkbank/panel-teile.avif", mass: [640, 360], label: "Gehäuse, gerendert", alt: "Rendering der Gehäuseteile nebeneinander: Rahmen für das Display, Sockel mit Ablagefach und oranger Drehknopf" },
        },
        {
          id: "psd",
          kurz: "Figma-Plugin",
          titel: "PSD Exporter & Importer",
          tag: "Figma-Plugin",
          text: "Ein Figma-Plugin, das den Bruch zwischen Figma und Photoshop schließt: Es überträgt Layouts in beide Richtungen — samt Textstilen, Vektoren, Verläufen, Masken, Effekten und Ebenenstruktur.",
          links: [{ label: "Plugin bei Figma ↗", href: "https://www.figma.com/community/plugin/1610258845845995569/psd-exporter-importer" }],
          /* Selbst gerendert, siehe docs/render/. Die Kamera steht senkrecht
             zum Deckel, deshalb ist das Display ein genaues Rechteck. */
          bild: "assets/play/werkbank/macbook.avif",
          mass: [1240, 1086],
          breit: 74,
          anzeige: { x: 8.4, y: 3.93, w: 83.2, h: 61.64 },
          schein: "#b8e1e6",
          geraet: "figma",
          /* `hinten`: Figma schematisch im Display. `ziel`: wo der Zeiger im
             Plugin steht, in Prozent des Fensters. */
          fenster: [
            { label: "Export", hinten: "assets/play/werkbank/figma-export.avif", ziel: [82, 93], bild: "assets/play/werkbank/psd-export.avif", grund: "#fffefb", alt: "Fenster des Plugins beim Export: Artboards auswählen, Umfang, Modus, Skalierung und DPI einstellen, als PSD exportieren" },
            { label: "Import", hinten: "assets/play/werkbank/figma-import.avif", ziel: [82, 66], bild: "assets/play/werkbank/psd-import.avif", grund: "#1f1f20", alt: "Fenster des Plugins beim Import: Vorschau der PSD-Datei mit Maßen und Ebenenzahl, fehlende Schrift ersetzen, nach Figma importieren" },
          ],
        },
        {
          id: "making",
          kurz: "Making-of",
          titel: "Making-of",
          tag: "Kontaktbogen",
          text: "So ist diese Seite entstanden. Figur und Film sind mit KI gemacht, ausgesucht und korrigiert habe ich sie. Was durchgestrichen ist, war nicht gut genug. Was eingekreist ist, ist geblieben. Die Zitate sind meine echten Rückmeldungen aus der Arbeit daran.",
          /* Selbst gerendert, siehe docs/render/ (kontaktbogen.html, bogen.py).
             `feld` je Bild: links, oben, Breite in Prozent, gibt bogen.py aus. */
          bild: "assets/play/werkbank/bogen.avif",
          mass: [1176, 1092],
          breit: 75,
          anzeige: { x: 0.68, y: 9.89, w: 98.64, h: 89.38 },
          schein: "#ffd9e6",
          geraet: "bogen",
          bogen: {
            gross: "assets/play/werkbank/bogen-gross.avif",
            lupe: "assets/play/werkbank/lupe.avif",
            hoch: 17.58,
            start: 6,
            bilder: [
              { feld: [5.44, 20.15, 12.24], weg: true, satz: "Der erste Entwurf. Noch fast ein Foto." },
              { feld: [18.37, 20.15, 12.24], weg: true, zitat: "Nein, vielleicht besser noch abstrakter.", satz: "Sechs Entwürfe sahen so aus. Keiner ist geblieben." },
              { feld: [31.29, 20.15, 12.24], weg: true, satz: "Noch eine Runde in dieselbe Richtung. Immer noch zu nah am Foto." },
              { feld: [44.22, 20.15, 12.24], zitat: "Nimm B und mach die Kamera größer.", satz: "Entwurf B: große Augen, glatte Flächen. Die Richtung stimmt." },
              { feld: [57.14, 20.15, 12.24], weg: true, satz: "Die Kamera ist größer, das Display aber noch zu klein." },
              { feld: [70.07, 20.15, 12.24], weg: true, zitat: "Kann man das Mandala entfernen? So sieht’s komisch aus.", satz: "Es saß mal auf der Brust, mal auf dem Ärmel, und störte überall." },
              { feld: [82.99, 20.15, 12.24], satz: "Große Kamera, kein Mandala. Von 15 Entwürfen ist dieser geblieben." },
              { feld: [5.44, 46.52, 12.24], weg: true, satz: "Der Kopf sollte nur zur Seite schauen. Er drehte sich ganz herum." },
              { feld: [18.37, 46.52, 12.24], weg: true, satz: "Noch ein Versuch. Diesmal drehte sich der ganze Körper mit, samt Kamera." },
              { feld: [31.29, 46.52, 12.24], satz: "Dieser Dreh sitzt: Nur der Kopf bewegt sich." },
              { feld: [44.22, 46.52, 12.24], satz: "27 Einzelbilder daraus stecken in der Figur ganz oben." },
              { feld: [57.14, 46.52, 12.24], satz: "Maus oder Finger blättern sie durch, so schaut er dir nach." },
              { feld: [70.07, 46.52, 12.24], weg: true, satz: "Hier hält er sich nur das Display vors Gesicht." },
              { feld: [82.99, 46.52, 12.24], zitat: "Bekommen wir beim Objektiv die Texte noch schärfer?", satz: "Hier fotografiert er dich. Die Gravur am Objektiv kam erst später dazu." },
              { feld: [5.44, 72.89, 25.17], weg: true, zitat: "Ne, gefällt mir leider auch nicht so.", satz: "Eine frühere Idee für die Seite: ein Flug durchs Objektiv." },
              { feld: [31.29, 72.89, 25.17], weg: true, zitat: "Ich mag den Projektor nicht.", satz: "Er sollte meine Projekte zeigen. Dafür gibt es jetzt diese Werkbank." },
              { feld: [57.14, 72.89, 25.17], weg: true, zitat: "Ich möchte das nicht mit dem Namen. Den Rest finde ich cool.", satz: "Der Aufbau ist geblieben, der Name nicht." },
              { feld: [82.99, 72.89, 12.24], satz: "Und das ist die Seite, auf der du gerade bist." },
            ],
          },
        },
      ],
    },

    {
      id: "ueber",
      alias: ["ueber-mich", "leistungen", "werdegang"],
      num: "03",
      label: "über mich",
      ground: "paper",
      handoff: "Auf demselben Papier geht es in den Kontakt über.",
      /* Füllt sich beim Scrollen von blass zu Tusche, Wort für Wort.
         `objects` sind die kleinen 3D-Dinger neben den Wörtern:
         `after` ist das Wort, hinter dem das Objekt steht. */
      paragraphs: [
        {
          text: "Hinter der Kamera gilt meine Leidenschaft den Menschen: Portraits, Hochzeiten und Business-Fotografie, die echte Momente festhält statt gestellter Bilder.",
          objects: [{ after: "Hochzeiten", asset: "assets/play/obj-ring.webp", alt: "Ehering" }],
        },
        {
          text: "Zehn Jahre Art Direction und Teamleitung, dann Creatives für Marken wie TEDi, Huawei und E.ON — heute baue ich nutzerzentrierte KI-Anwendungen an der Schnittstelle von Design und Software Engineering.",
          objects: [{ after: "KI-Anwendungen", asset: "assets/play/obj-funke.webp", alt: "Funke" }],
        },
        {
          text: "Was mich antreibt: verschiedene Kunstformen zu verschmelzen — analog und digital, Handwerk und KI — und daraus Dinge zu bauen, die es so noch nicht gab.",
          objects: [{ after: "bauen", asset: "assets/play/obj-drucker.webp", alt: "3D-Drucker" }],
        },
      ],
      /* Leistungen und Werdegang in Kurzform, ausführlich auf LinkedIn. */
      ausweis: {
        name: "Dennis Gall",
        bild: "assets/play/ausweis.webp",
        alt: "Dennis als 3D-Figur, Portrait",
        bereiche: [
          { titel: "Fotografie", text: "Portraits, Hochzeiten, Business" },
          { titel: "Design", text: "Art Direction, Social, Digital" },
          { titel: "AI & Technologie", text: "KI-Anwendungen, Bildwelten, 3D-Druck" },
        ],
        stationen: [
          { zeit: "Seit 08/2026", wo: "Mawave", rolle: "AI Application Engineer" },
          { zeit: "05/2025 – 07/2026", wo: "Mawave", rolle: "Senior Creative Designer" },
          { zeit: "03/2024 – 05/2025", wo: "Nerds", rolle: "Head of Content & Creation" },
          { zeit: "07/2016 – 03/2024", wo: "antwerpes ag", rolle: "Artdirektor & Team Manager" },
          { zeit: "01/2016 – 06/2016", wo: "Dr. Babor", rolle: "Screendesigner" },
          { zeit: "08/2010 – 12/2015", wo: "antwerpes ag", rolle: "Designer & Ausbildung" },
          { zeit: "Seit 04/2010", wo: "selbstständig", rolle: "Fotograf" },
        ],
        linkedin: { label: "Mehr auf LinkedIn ↗", href: "https://www.linkedin.com/in/dennis-gall/" },
      },
    },

    {
      id: "hallo",
      alias: ["kontakt"],
      num: "04",
      label: "sag hallo",
      ground: "dark", // schließt den Bogen zur Kamera
      handoff: null, // Ende
      wort: ["Sag", "hallo."],
      kopf: {
        gesicht: "assets/play/finale-kopf.webp",
        augen: "assets/play/finale-augen.webp",
        iris: "assets/play/finale-iris.webp",
      },
      frage: "Was hast du vor?",
      /* Betreff und erste Zeile der Mail, die sich öffnet. */
      anliegen: [
        { label: "Portrait", betreff: "Anfrage: Portrait", text: "Hi Dennis,\n\nich habe etwas vor: ein Portrait.\n\n" },
        { label: "Hochzeit", betreff: "Anfrage: Hochzeit", text: "Hi Dennis,\n\nich habe etwas vor: eine Hochzeit.\n\n" },
        { label: "Business", betreff: "Anfrage: Business", text: "Hi Dennis,\n\nich habe etwas vor: Business-Fotos.\n\n" },
        { label: "KI-Projekt", betreff: "Anfrage: KI-Projekt", text: "Hi Dennis,\n\nich habe etwas vor: ein KI-Projekt.\n\n" },
        { label: "Einfach hallo", betreff: "Hallo!", text: "Hi Dennis,\n\n" },
      ],
      mail: "mail@dennisgall.de",
      hinweis: "Auftragsanfragen bitte per E-Mail",
      kopieren: { vorher: "Kopieren", nachher: "Kopiert ✓" },
      links: [
        { label: "Instagram", href: "https://www.instagram.com/monsieurfux" },
        { label: "LinkedIn", href: "https://www.linkedin.com/in/dennis-gall/" },
        { label: "+49 176 61 61 86 76", href: "tel:+4917661618676" },
      ],
    },
  ],

  /* Flipbook — die 45 Frames der Kopfdrehung (Durchgang 2).
     turn00 schaut nach links, turn44 nach rechts. */
  flipbook: {
    dir: "assets/play/",
    prefix: "turn",
    pad: 2,
    count: 45,                 // turn00 … turn44
    ext: "webp",
    width: 900,
    height: 1201,
    /* Die gerade Haltung mit direktem Blick. NICHT die Mitte der Liste:
       der Schwenk geht weiter nach rechts als nach links. Dieses Frame
       ist zugleich das Standbild `figur.still`. */
    neutral: 18,
    /* Am nächsten an der scharfen Figur in der Kamerafahrt. Beim
       Losscrollen dreht sie den Kopf hierher, dann wird getauscht. */
    gerade: 25,
    /* Beim Drehen wandert die Kamera ein wenig mit: so weit liegt das
       Display je Frame neben dem Standbild, gemessen in Pixeln bei 900
       Breite. Die Fotos im Display rücken um genau das mit. */
    versatz: [
      -8, -8, -8, -7, -7, -6, -5, -5, -5, -4, -4, -4, -4, -3, -3,
      -2, -2, -1, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 2, 2,
      2, 3, 3, 3, 3, 4, 4, 5, 5, 7, 7, 7, 8, 8, 10,
    ],
  },

  rechtliches: [
    { label: "Impressum", href: "impressum.html" },
    { label: "Datenschutz", href: "datenschutz.html" },
  ],

  copyright: "© 2026 Dennis Gall — gebaut in Köln",
};
