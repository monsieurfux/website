/* ═══════════════════════════════════════════════════════════════
   kamera.js — Teil 01: die Figur und das Portfolio in ihrer Kamera.

   Licht, Blitz und Auftritt drumherum stehen in buehne.js.

   Vier Stücke, die sich nicht kennen müssen:
     kameraDisplay()  was im Display steht: Menü, Übersicht, Einzelbild
     vorfuehrung()    die Fotos, die von fern im Display laufen
     kameraFahrt()    wo die Kamera steht: fern, nah, ganz nah
     kamera()         verdrahtet alles mit der Figur und den Tasten

   Das Menü ist nur `menue()` plus der gleichnamige Block in story.css:
   wer es umgestaltet, fasst den Rest nicht an.

   Texte, Bilder und Tastenmaße stehen in content.js. `el`, `mqRuhe`,
   `figur`, `wennLuft`, `wischen` und `licht` kommen aus story.js; diese
   Datei lädt davor, ruft sie aber erst beim Aufbauen auf.
   ═══════════════════════════════════════════════════════════════ */

const klemme = (x, a, b) => Math.min(Math.max(x, a), b);
const sanft = (t) => t * t * (3 - 2 * t);
const zahlBilder = (n) => (n === 1 ? "1 Bild" : `${n} Bilder`);

/* ---------- Das Menü ----------

   Eine Kachel je Serie, zwei nebeneinander: so sieht man sofort Fotos.
   Gibt zurück: `wurzel`, `markiere(k)` und `kachel(k)`. */
const MENUE_SPALTEN = 2;
function menue(serien, { waehle, zeige }) {
  const wurzel = el("div", "lage menue");
  wurzel.style.gridTemplateColumns = `repeat(${MENUE_SPALTEN}, 1fr)`;

  const kacheln = serien.map((s, k) => {
    const b = el("button", "menue__kachel");
    b.type = "button";
    const i = el("img");
    i.alt = "";
    i.decoding = "async";
    i.draggable = false;
    i.dataset.src = s.bilder[s.titelbild || 0].klein;
    b.append(i, el("b", null, s.titel), " ", el("span", null, zahlBilder(s.bilder.length)));
    b.addEventListener("click", () => waehle(k));
    b.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") zeige(k); });
    b.addEventListener("focus", () => zeige(k));
    wurzel.appendChild(b);
    return b;
  });

  return {
    wurzel,
    markiere(k) { kacheln.forEach((b, n) => b.classList.toggle("an", n === k)); },
    kachel: (k) => kacheln[k],
  };
}

/* ---------- Der Inhalt des Displays ----------

   `stand` ist die einzige Wahrheit: welche Lage, welche Serie, welches
   Bild, und ob das Bild den Schirm füllt. Jede Änderung läuft über
   `stelle()`, danach weiß `beiWechsel` Bescheid. */
function kameraDisplay(serien, ansage, beiWechsel) {
  const stand = { lage: "menue", serie: 0, bild: 0, ganz: false };
  const schirm = el("div", "kam__schirm");
  let spalten = 1;

  const menueTeil = menue(serien, { waehle: oeffne, zeige: (k) => { markiere(k); hole(k); } });

  const raster = el("div", "lage raster");
  const rasterKopf = el("div", "leiste");
  const zumMenue = el("button", null, "‹ Menü");
  zumMenue.type = "button";
  const rasterTitel = el("span", "leiste__info");
  rasterKopf.append(zumMenue, rasterTitel);
  const rasterFeld = el("div", "raster__feld");
  raster.append(rasterKopf, rasterFeld);

  const einzel = el("div", "lage einzel");
  const film = el("div", "film");
  const einzelKopf = el("div", "leiste");
  const zurueckKnopf = el("button", null, "‹ Zurück");
  zurueckKnopf.type = "button";
  const einzelInfo = el("span", "leiste__info");
  const lupe = el("button", null, "Groß");
  lupe.type = "button";
  einzelKopf.append(zurueckKnopf, einzelInfo, lupe);
  einzel.append(film, einzelKopf);

  schirm.append(menueTeil.wurzel, raster, einzel);
  const lagen = { menue: menueTeil.wurzel, raster, bild: einzel };

  const serie = () => serien[stand.serie];
  const aktuell = () => film.children[stand.bild];
  const zaehler = () => (serie().bilder.length === 1 ? "" : `${stand.bild + 1}/${serie().bilder.length}`);

  /* Kleine Bilder einer Serie holen, bevor jemand sie öffnet. */
  const geholt = new Set();
  function hole(k) {
    if (geholt.has(k)) return;
    geholt.add(k);
    for (const b of serien[k].bilder) new Image().src = b.klein;
  }

  function markiere(k) {
    stand.serie = k;
    menueTeil.markiere(k);
    beiWechsel("serie");
  }

  /* Das große Bild ersetzt das kleine erst, wenn es dekodiert ist. */
  function schaerfe(i) {
    const f = film.children[i], b = serie().bilder[i];
    if (!f || f.dataset.gross) return Promise.resolve();
    f.dataset.gross = "1";
    const gross = new Image();
    gross.src = b.gross;
    return gross.decode().then(() => { f.querySelector("img").src = b.gross; }, () => { delete f.dataset.gross; });
  }

  function oeffne(k) {
    const s = serien[k], n = s.bilder.length;
    markiere(k);
    hole(k);
    stand.bild = 0;
    /* Acht Bilder in 4 x 2, neun in 3 x 3, vier in 2 x 2. */
    spalten = n > 6 ? (n === 8 ? 4 : 3) : 2;
    rasterFeld.style.gridTemplate = `repeat(${Math.ceil(n / spalten)}, 1fr) / repeat(${spalten}, 1fr)`;
    rasterTitel.textContent = s.titel;
    rasterFeld.replaceChildren(...s.bilder.map((b, i) => {
      const knopf = el("button");
      knopf.type = "button";
      knopf.setAttribute("aria-label", `${s.titel}, Bild ${i + 1} von ${n} öffnen`);
      const img = el("img");
      img.alt = "";
      img.src = b.klein;
      knopf.appendChild(img);
      knopf.addEventListener("click", () => { stand.bild = i; oeffneBild(); });
      knopf.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { stand.bild = i; rahmen(); } });
      knopf.addEventListener("focus", () => { stand.bild = i; rahmen(); });
      return knopf;
    }));
    film.replaceChildren(...s.bilder.map((b, i) => {
      const f = el("figure", "film__bild");
      const img = el("img");
      img.alt = n === 1 ? s.alt : `${s.alt}, Bild ${i + 1} von ${n}`;
      img.draggable = false;
      const richte = () => { f.dataset.hoch = img.naturalHeight > img.naturalWidth ? "1" : "0"; };
      img.addEventListener("load", () => { richte(); if (f === aktuell() && stand.ganz) beiWechsel("bild"); });
      img.src = b.klein;
      if (img.complete) richte();
      f.appendChild(img);
      if (s.satz) f.appendChild(el("figcaption", null, s.satz));
      return f;
    }));
    wachseAus(n === 1 ? einzel : raster, menueTeil.kachel(k));
    zeige(n === 1 ? "bild" : "raster");
  }

  /* Eine Lage wächst aus dem Bild, das man angetippt hat, und schrumpft
     dorthin zurück. `offset…` statt Rechteck: das misst ohne die gerade
     laufende Skalierung. */
  function wachseAus(lage, n) {
    let x = n.offsetWidth / 2, y = n.offsetHeight / 2;
    for (let e = n; e && e !== schirm; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
    lage.style.transformOrigin = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
  }
  function oeffneBild() { wachseAus(einzel, rasterFeld.children[stand.bild]); zeige("bild"); }

  function rahmen() {
    [...rasterFeld.children].forEach((b, i) => b.classList.toggle("an", i === stand.bild));
  }

  function stelleFilm() {
    const n = serie().bilder.length;
    film.style.setProperty("--i", stand.bild);
    [...film.children].forEach((f, i) => f.setAttribute("aria-hidden", String(i !== stand.bild)));
    einzelInfo.textContent = zaehler();
    if (stand.lage !== "bild") return;
    ansage.textContent = n === 1 ? serie().titel : `${serie().titel}, Bild ${stand.bild + 1} von ${n}`;
    const i = stand.bild;
    schaerfe(i).then(() => { if (stand.lage === "bild" && stand.bild === i) schaerfe(i + 1); });
  }

  /* Die Lage, die abtritt, wird `inert` — der Fokus darin fiele auf den
     Body. Also vorher merken und in die neue Lage mitnehmen. */
  function zeige(l) {
    const hatteFokus = schirm.contains(document.activeElement);
    stand.lage = l;
    for (const [n, e] of Object.entries(lagen)) {
      e.classList.toggle("an", n === l);
      e.inert = n !== l;
    }
    rahmen();
    if (l !== "bild") stand.ganz = false;
    stelleFilm();
    if (hatteFokus) {
      const ziel = l === "menue" ? menueTeil.kachel(stand.serie)
        : l === "raster" ? rasterFeld.children[stand.bild] : lupe;
      ziel.focus({ preventScroll: true });
    }
    beiWechsel("lage");
  }

  function blaettere(d) {
    stand.bild = klemme(stand.bild + d, 0, serie().bilder.length - 1);
    rahmen();
    stelleFilm();
    if (stand.lage === "raster" && rasterFeld.contains(document.activeElement)) {
      rasterFeld.children[stand.bild].focus({ preventScroll: true });
    }
    beiWechsel("bild");
  }

  function ganz(an) {
    if (stand.lage !== "bild" || stand.ganz === an) return;
    stand.ganz = an;
    beiWechsel("ganz");
  }

  const tun = {
    zurueck() {
      if (stand.ganz) ganz(false);
      else if (stand.lage === "bild" && serie().bilder.length > 1) { wachseAus(einzel, rasterFeld.children[stand.bild]); zeige("raster"); }
      else if (stand.lage !== "menue") zeige("menue");
    },
    ok() {
      if (stand.lage === "menue") oeffne(stand.serie);
      else if (stand.lage === "raster") oeffneBild();
      else ganz(!stand.ganz);
    },
    kreuz(dx, dy) {
      if (stand.lage === "menue") {
        const spalte = stand.serie % MENUE_SPALTEN + dx, k = stand.serie + dx + dy * MENUE_SPALTEN;
        if (spalte < 0 || spalte >= MENUE_SPALTEN || k < 0 || k >= serien.length) return;
        markiere(k);
        hole(k);
        if (schirm.contains(document.activeElement)) menueTeil.kachel(k).focus({ preventScroll: true });
      } else if (stand.lage === "bild") {
        if (dx) blaettere(dx);
      } else {
        const ziel = stand.bild + dx + dy * spalten;
        if (ziel >= 0 && ziel < serie().bilder.length) blaettere(ziel - stand.bild);
      }
    },
  };

  zumMenue.addEventListener("click", () => zeige("menue"));
  zurueckKnopf.addEventListener("click", tun.zurueck);
  lupe.addEventListener("click", tun.ok);

  return {
    schirm, film, lupe, stand, ...tun, markiere, oeffne, blaettere, ganz, hole, aktuell, zaehler,
    start() { markiere(0); zeige("menue"); },
    /* Der Fokus kommt von außen ins Display, dorthin, wo man gerade war. */
    fokus() { (stand.lage === "menue" ? menueTeil.kachel(stand.serie) : lagen[stand.lage].querySelector("button")).focus({ preventScroll: true }); },
    /* Die Titelbilder. */
    lade() {
      for (const i of schirm.querySelectorAll("img[data-src]")) {
        i.src = i.dataset.src;
        delete i.dataset.src;
      }
    },
  };
}

/* ---------- Die Fotos im fernen Display ----------

   Einmal der Reihe nach, dann Ruhe. Das nächste Bild erscheint erst,
   wenn es dekodiert ist, sonst blitzte das Display schwarz. */
const SCHAU_MS = 2600;

function vorfuehrung(quellen) {
  const wurzel = el("div", "kam__schau");
  const bilder = quellen.map((q) => {
    const i = el("img");
    i.alt = "";
    i.dataset.src = q;
    wurzel.appendChild(i);
    return i;
  });
  let dran = 0, uhr = 0, laeuft = false, gezeigt = 1;

  const hole = (n) => {
    const i = bilder[n % bilder.length];
    if (i.dataset.src) { i.src = i.dataset.src; delete i.dataset.src; }
    return i.decode().catch(() => {});
  };
  function weiter() {
    const n = (dran + 1) % bilder.length;
    return hole(n).then(() => {
      bilder[dran].classList.remove("an");
      bilder[n].classList.add("an");
      dran = n;
      gezeigt++;
      if (laeuft) hole(n + 1);
    });
  }
  function takt() {
    clearTimeout(uhr);
    if (!laeuft || gezeigt >= bilder.length || mqRuhe.matches) return;
    uhr = setTimeout(() => (document.hidden ? takt() : weiter().then(takt)), SCHAU_MS);
  }
  hole(0);
  bilder[0].classList.add("an");

  return {
    wurzel, weiter,
    laufe(an) { if (an !== laeuft) { laeuft = an; takt(); } },
  };
}

/* ---------- Die Fahrt ----------

   Eine einzige Transformation für Figur, Kamera, Display und Fotos,
   deshalb können sie nicht auseinanderlaufen. Sie liegt auf zwei Knoten:
   `figur` trägt Display und Tasten in Pixeln der Figur, `koerper`
   darunter die großen Bilder in einem Viertel davon (`KLEIN`).
   Der Scroll fährt von fern nach nah, `ganz` von nah auf den ganzen
   Schirm. Auf dem Telefon dreht sich die Kamera dabei um 90°, wenn das
   Bild hochkant ist: so füllt es den Schirm, statt klein in der Mitte
   zu stehen. Die Bilder drehen gegen und bleiben aufrecht.

   Abschnitte der Strecke: erst geht das Licht aus und die Lampe hinter
   ihm an, solange er noch ganz im Bild steht. Dann gehen die Texte und
   die Fahrt beginnt. */
const FAHRT = { dunkel: 0.04, ab: 0.09, textWeg: 0.17, nah: 0.45, ausAb: 0.81, ausBis: 0.97 };

/* Safari legt eine eigene Ebene in Layoutgröße mal Pixeldichte an, auch
   wenn sie per transform winzig erscheint. In Pixeln der Figur waren das
   bis zu 450 MB je Ebene, und das iPhone hat die Seite beendet. Deshalb
   stehen die großen Bilder klein im Layout und werden nie verkleinert. */
const KLEIN = 4;

/* Ab hier stehen Text und Figur nebeneinander, siehe story.css. */
const mqQuer = matchMedia("(min-aspect-ratio: 23/20)");

/* Eigenes Tempo statt `behavior: smooth`: iOS ist in 0,3 s durch, dann
   sieht niemand, wie das Licht angeht. Wer selbst scrollt, hat Vorrang. */
function gleite(ziel) {
  if (mqRuhe.matches) { scrollTo({ top: ziel, behavior: "instant" }); return Promise.resolve(true); }
  const von = scrollY, t0 = performance.now(), weg = Math.abs(ziel - von) / innerHeight;
  const dauer = klemme(700 + weg * 700, 700, 1900), ende = new AbortController();
  for (const art of ["wheel", "touchstart", "pointerdown", "keydown"]) {
    addEventListener(art, (e) => { if (!e.repeat) ende.abort(); }, { signal: ende.signal, passive: true });
  }
  /* Meldet, ob er angekommen ist oder jemand dazwischen gescrollt hat. */
  return new Promise((fertig) => {
    (function schritt(t) {
      if (ende.signal.aborted) { fertig(false); return; }
      const k = klemme((t - t0) / dauer, 0, 1);
      scrollTo({ top: von + (ziel - von) * sanft(k), behavior: "instant" });
      if (k < 1) requestAnimationFrame(schritt);
      else { ende.abort(); fertig(true); }
    })(t0);
  });
}

function kameraFahrt(sec, buehne, feld, figur, koerper, kopf, k, display, beiStrecke) {
  const D = { x: k.display.x + k.display.w / 2, y: k.display.y + k.display.h / 2, w: k.display.w, h: k.display.h };
  const [FW, FH] = k.mass;
  const { stand, schirm, film } = display;
  /* Von der Displaymitte bis zur äußersten Taste. */
  const tastenWeite = Math.max(...Object.values(k.tasten).map(([x, , d]) => Math.abs(x - D.x) + d / 2));
  let massstab = 1, w = 0, h = 0, eng = false, klein = 0;
  let fern, nah, voll, hoch;
  let g = 0, dreh = 0, drehZiel = 0, lief = 0, wendeUhr = 0, scrollBeiGanz = 0;

  /* Nur bei Größenwechsel: Schrift und Lagen hängen nicht am Scroll. */
  function messen() {
    w = feld.clientWidth;
    h = feld.clientHeight;
    eng = w < 720;
    /* So viel davon ist zu sehen, solange das Telefon seine Leiste zeigt. */
    klein = Math.min(parseFloat(getComputedStyle(buehne).getPropertyValue("--klein")) || h, h);
    /* Von fern steht sie in der Mitte unten auf der Kante: quer zwischen
       den Texten, hochkant darunter, so groß, wie der Text Platz lässt. */
    const frei = klein - kopf.offsetTop - kopf.offsetHeight;
    const fs = mqQuer.matches ? Math.min(klein * 0.92 / FH, w * 0.48 / FW)
      : Math.min(Math.max(frei, klein * 0.4) / FH, w * 1.12 / FW);
    /* So weit reicht der Platz neben seinen Ellbogen. */
    kopf.style.setProperty("--seite", `${Math.round(w / 2 - FW * 0.45 * fs)}px`);
    fern = { s: fs, x: w / 2 + (D.x - FW / 2) * fs, y: klein - (FH - D.y) * fs };
    /* Schmal: das Display füllt die Breite. Flach (Telefon quer): es
       füllt die Höhe. Sonst so groß, dass alle Tasten im Bild sind. */
    const flach = h < 500;
    const ns = eng ? w * 0.86 / D.w
      : flach ? Math.min(w * 0.86 / D.w, h * 0.72 / D.h)
      : Math.min((w / 2 - 16) / tastenWeite, h * 0.82 / 640);
    /* Auf hohen Schirmen rückt sie nach unten, sonst sähe man, wo die
       Figur aufhört. */
    nah = { s: ns, x: w / 2, y: Math.max(h * (flach ? 0.45 : 0.5), h - (FH - D.y) * ns) };
    voll = { s: Math.min(w * 0.97 / D.w, h * 0.92 / D.h), x: w / 2, y: h / 2 };
    hoch = Math.min(w * 0.98 / D.h, h * 0.84 / D.w);
    /* Feste Schriftgröße auf dem Schirm, egal wie groß die Kamera ist. */
    schirm.style.setProperty("--schrift", (Math.max(15, nah.s * D.w * 0.034) / nah.s).toFixed(2));
  }

  const strecke = () => klemme(-sec.getBoundingClientRect().top / Math.max(sec.offsetHeight - buehne.offsetHeight, 1), 0, 1);
  /* Bei reduzierter Bewegung wird nicht gefahren, sondern geschnitten:
     erst die ganze Figur, dann gleich die Kamera. */
  const naehe = (q) => mqRuhe.matches ? Number(q >= FAHRT.ab) : sanft(klemme((q - FAHRT.ab) / (FAHRT.nah - FAHRT.ab), 0, 1));

  /* Der Film liegt quer, in der gedrehten Kamera hochkant: dann ist
     seine Laufrichtung auf dem Schirm wieder links und rechts. Der
     Wechsel ist unsichtbar, solange er nicht überblendet. */
  function wende() {
    const f = display.aktuell();
    const an = stand.ganz && eng && f && f.dataset.hoch === "1";
    drehZiel = an ? 1 : 0;
    if (feld.classList.contains("gedreht") !== an) {
      film.style.transition = "none";
      feld.classList.toggle("gedreht", an);
      void film.offsetWidth;
      film.style.transition = "";
    }
  }

  function fahre(nachDemBlaettern) {
    clearTimeout(wendeUhr);
    feld.classList.toggle("ganz", stand.ganz);
    if (stand.ganz) scrollBeiGanz = scrollY;
    /* Erst zu Ende blättern, dann drehen. */
    if (nachDemBlaettern && stand.ganz && !mqRuhe.matches) wendeUhr = setTimeout(() => { wende(); los(); }, 380);
    else wende();
    los();
  }
  function los() {
    if (mqRuhe.matches) { g = stand.ganz ? 1 : 0; dreh = drehZiel; zeichne(); return; }
    if (!lief) { lief = performance.now(); requestAnimationFrame(schritt); }
  }
  function schritt(t) {
    const d = klemme((t - lief) / 1000, 0, 0.05), f = 1 - Math.exp(-d * 7), ziel = stand.ganz ? 1 : 0;
    lief = t;
    g += (ziel - g) * f;
    dreh += (drehZiel - dreh) * f;
    if (Math.abs(ziel - g) < 0.001 && Math.abs(drehZiel - dreh) < 0.001) { g = ziel; dreh = drehZiel; lief = 0; }
    else requestAnimationFrame(schritt);
    zeichne();
  }

  function zeichne() {
    if (!w || w !== feld.clientWidth || h !== feld.clientHeight) { messen(); wende(); }
    const q = strecke(), e = naehe(q), m = sanft(g), r = sanft(dreh);
    /* Maßstäbe multiplikativ mischen, sonst rast der Anfang der Fahrt. */
    const S = (a, b, t) => a * Math.pow(b / a, t), L = (a, b, t) => a + (b - a) * t;
    const s1 = S(fern.s, nah.s, e), s = S(s1, S(voll.s, hoch, r), m);
    /* Auch unterwegs nie über die Unterkante der Figur hinaus. Blendet das
       Telefon beim Losscrollen seine Leiste aus, sinkt sie mit. */
    const unten = Math.min(h, klein + Math.max(-sec.getBoundingClientRect().top, 0));
    const y1 = Math.max(L(fern.y, nah.y, e), unten - (FH - D.y) * s1);
    const x = L(L(fern.x, nah.x, e), voll.x, m), y = L(y1, voll.y, m);
    massstab = s;
    const lage = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${(-90 * r).toFixed(3)}deg)`;
    figur.style.transform = `${lage} scale(${s.toFixed(5)}) translate(${-D.x}px, ${-D.y}px)`;
    koerper.style.transform = `${lage} scale(${(s * KLEIN).toFixed(5)}) translate(${-D.x / KLEIN}px, ${-D.y / KLEIN}px)`;
    film.style.setProperty("--dreh", r.toFixed(4));
    buehne.style.setProperty("--text", mqRuhe.matches ? 1 - e : (1 - klemme((q - FAHRT.ab) / (FAHRT.textWeg - FAHRT.ab), 0, 1)).toFixed(3));
    beiStrecke(q, e);

    /* Am Ende fällt das Display auf einen Lichtpunkt zusammen. Den
       zeichnet die Werkbank: hier steht nur, wo er gerade ist. */
    const aus = mqRuhe.matches ? 0 : klemme((q - FAHRT.ausAb) / (FAHRT.ausBis - FAHRT.ausAb), 0, 1);
    schirm.style.clipPath = aus ? `inset(${(aus * 50).toFixed(2)}% ${(Math.max(aus - 0.5, 0) * 100).toFixed(2)}%)` : "";
    figur.style.opacity = koerper.style.opacity = aus ? (1 - sanft(aus) * 0.85).toFixed(3) : "";
    feld.classList.toggle("steht", e > 0.9 && !aus);
    const hinaus = klemme((h - sec.getBoundingClientRect().bottom) / (h * 0.5), 0, 1);
    licht.an = aus > 0.5 ? (aus - 0.5) * 2 : 0;
    licht.y = L(y, h * 0.22, sanft(hinaus));
  }

  let geplant = false;
  const plane = () => { if (!geplant) { geplant = true; requestAnimationFrame(() => { geplant = false; zeichne(); }); } };
  addEventListener("scroll", () => {
    /* Wer weiterscrollt, will weiter: das große Bild gibt den Weg frei. */
    if (stand.ganz && Math.abs(scrollY - scrollBeiGanz) > 60) display.ganz(false);
    plane();
  }, { passive: true });
  addEventListener("resize", plane);
  mqRuhe.addEventListener("change", () => fahre());
  /* Die Schrift kommt nach: dann ist der Text anders hoch. */
  new ResizeObserver(() => { w = 0; plane(); }).observe(kopf);

  return {
    fahre, zeichne,
    /* Wo ein Punkt der Figur liegt, solange sie fern steht. */
    vonFern(x, y) {
      if (!w) { messen(); w = 0; }   // `zeichne` soll trotzdem neu messen
      return { x: fern.x + (x - D.x) * fern.s, y: fern.y + (y - D.y) * fern.s };
    },
    massstab: () => massstab,
    gedreht: () => feld.classList.contains("gedreht"),
    istNah: () => naehe(strecke()) > 0.95,
    /* Wer die Kamera aus der Ferne anfasst, wird herangefahren. */
    komm() { if (naehe(strecke()) <= 0.95) this.hin(); },
    hin() {
      const oben = sec.getBoundingClientRect().top + scrollY;
      return gleite(oben + (sec.offsetHeight - buehne.offsetHeight) * (FAHRT.nah + 0.08));
    },
  };
}

/* ---------- Zwei Figuren, die wie eine aussehen ----------

   Die lebendige dreht den Kopf und drückt ab, die scharfe liegt
   deckungsgleich darunter und trägt im Dunkeln die Lichtkante. Es ist
   immer nur eine zu sehen (`lebt`). Also:
     Scroll beginnt     der Kopf geht zur Mitte, dann tritt die lebendige ab
     Raum wird dunkel   erst, wenn die scharfe geladen ist; die Lampe geht
                        an, sobald sie übernommen hat
     zurück nach oben   sie kommt wieder, sobald die Seite ganz oben steht */

function doppel(sec, lebendig, beiWechsel) {
  let scharf = false, fern = true, da = true, q = 0;

  function lege() {
    const dunkel = scharf && q > FAHRT.dunkel;
    if ((sec.dataset.ground === "dark") !== dunkel) {
      sec.dataset.ground = dunkel ? "dark" : "paper";
      dispatchEvent(new Event("grundwechsel"));
    }
    const soll = !scharf || (q < 0.005 && !mqRuhe.matches);
    if (soll !== fern) {
      fern = soll;
      if (fern) { zeige(true); lebendig.frei(); }
      else lebendig.halt(() => { if (!fern) zeige(false); });
    }
  }
  function zeige(an) {
    if (an === da) return;
    da = an;
    lebendig.box.classList.toggle("weg", !an);
    beiWechsel(an);
  }

  mqRuhe.addEventListener("change", lege);
  return {
    strecke(neu) { q = neu; lege(); },
    scharf() { scharf = true; lege(); },
    da: () => da,
  };
}

/* ---------- Alles zusammen ---------- */

function kamera(sec, buehne, kopf, p) {
  const k = p.kamera, serien = p.sets;
  const feld = el("div", "kam lebt");
  const traeger = el("div", "kam__figur");
  const koerper = el("div", "kam__koerper");
  koerper.style.width = `${k.mass[0] / KLEIN}px`;
  koerper.style.height = `${k.mass[1] / KLEIN}px`;

  const bild = el("img", "kam__bild");
  bild.dataset.src = k.bild;
  bild.alt = "";   // den Namen trägt die lebendige Figur, siehe `beiWechsel`
  bild.draggable = false;
  const nah = el("img", "kam__nah");
  nah.dataset.src = k.nah.bild;
  nah.alt = "";
  nah.draggable = false;
  const lege = (n, x, y, w, h) => Object.assign(n.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` });
  const legeKlein = (n, ...lage) => lege(n, ...lage.map((v) => v / KLEIN));
  legeKlein(bild, 0, 0, ...k.mass);
  legeKlein(nah, k.nah.x, k.nah.y, k.nah.w, k.nah.h);
  const lichtbild = (name, x, y, w, h) => {
    const n = el("img", `kam__${name}`);
    n.dataset.src = k.licht[name];
    n.alt = "";
    n.draggable = false;
    legeKlein(n, x, y, w, h);
    return n;
  };
  const { x: lx, y: ly, w: lw, h: lh } = k.licht.lage;
  const schatten = lichtbild("schatten", lx, ly, lw, lh);
  const schein = lichtbild("schein", lx, ly, lw, lh);
  const kante = lichtbild("kante", 0, 0, ...k.mass);
  schatten.src = schatten.dataset.src;   // steht im ersten Bildschirm

  /* ---------- Von fern: Figur und laufende Fotos ---------- */
  const schau = vorfuehrung(k.schau);
  let versatz = 0;
  const ruecke = () => {
    const x = zwei.da() ? versatz * k.mass[0] / FB.width : 0;
    schirm.style.transform = x ? `translateX(${x.toFixed(1)}px)` : "";
  };
  const lebendig = figur(p.figur, {
    beiBild(i) { versatz = FB.versatz[i]; ruecke(); },
    /* Beim Fotografieren ist das Display aus, danach zeigt es das
       nächste Foto. */
    beiDruck(an, geklappt) {
      schild.stumm(an);
      if (an) abzug.bereite();
      schau.laufe(!an && !offen);
      if (an) schirm.classList.add("zu");
      /* Im Dunkeln wechseln, sonst blendet das alte Foto noch einmal aus. */
      else (geklappt ? schau.weiter() : Promise.resolve()).then(() => { void schirm.offsetWidth; schirm.classList.remove("zu"); });
    },
    beiBlitz() {
      const r = lebendig.box.getBoundingClientRect(), b = buehne.getBoundingClientRect(), { x, y } = p.figur.druck.blitz;
      const bx = r.left - b.left + r.width * x, by = r.top - b.top + r.height * y;
      blitz(bx, by);
      /* Erst der Blitz, dann das Foto. Wer inzwischen weiterscrollt, will
         keins. */
      const tastatur = lebendig.box.matches(":focus-visible");
      setTimeout(() => { if (zwei.da() && scrollY < 40) abzug.oeffne({ von: { x: b.left + bx, y: b.top + by }, tastatur }); }, 420);
    },
  });
  const zwei = doppel(sec, lebendig, (da) => {
    bild.alt = da ? "" : k.alt;
    feld.classList.toggle("lebt", da);
    ruecke();
  });

  /* Solange die Kamera fern ist, ist sie eine einzige Schaltfläche. */
  const griff = el("button", "kam__griff");
  griff.type = "button";
  griff.setAttribute("aria-label", k.griff.label);
  lege(griff, k.griff.x, k.griff.y, k.griff.w, k.griff.h);
  let offen = null;
  function oeffne(an) {
    if (an === offen) return;
    offen = an;
    const fokus = document.activeElement;
    schau.wurzel.classList.toggle("weg", an);
    schau.laufe(!an);
    schirm.inert = !an;
    if (an && fokus === griff) display.fokus();
    griff.hidden = an;
    if (!an && schirm.contains(fokus)) griff.focus({ preventScroll: true });
  }

  koerper.append(schatten, schein, bild, nah, kante, lebendig.box);

  const ansage = el("p", "sr");
  ansage.setAttribute("aria-live", "polite");

  const hinweis = el("p", "part__hint kam__hinweis mono");
  const hBreit = el("span", "nur-breit"), hSchmal = el("span", "nur-schmal");
  hinweis.append(hBreit, hSchmal);

  /* In der gedrehten Kamera läge die Leiste des Displays hochkant. */
  const fuss = el("div", "kam__fuss");
  const fussZurueck = el("button", null, "‹ Zurück");
  fussZurueck.type = "button";
  const fussInfo = el("span", "mono");
  fuss.append(fussZurueck, fussInfo);

  let fahrt = null;
  const serientasten = [];
  const display = kameraDisplay(serien, ansage, (was) => {
    const { stand } = display;
    serientasten.forEach((t, n) => t.classList.toggle("wahl", n === stand.serie));
    const allein = stand.lage === "bild" && serien[stand.serie].bilder.length === 1;
    const h = p.hinweise[allein ? "einzelbild" : stand.lage];
    hBreit.textContent = h.breit;
    hSchmal.textContent = h.schmal;
    fussInfo.textContent = display.zaehler();
    display.lupe.textContent = stand.ganz ? "Kleiner" : "Groß";
    if (fahrt && was !== "serie") fahrt.fahre(was === "bild");
  });
  const { schirm, film, stand } = display;
  lege(schirm, k.display.x, k.display.y, k.display.w, k.display.h);
  schirm.appendChild(schau.wurzel);
  traeger.appendChild(schirm);

  /* ---------- Die echten Tasten ----------
     Sie doppeln, was im Display steht, und sind deshalb reine Zugabe
     für den Zeiger: für Tastatur und Screenreader gibt es sie nicht,
     dort trägt das Display. */
  const taste = (name, x, y, w, h, tu) => {
    const t = el("button", "taste");
    t.type = "button";
    t.tabIndex = -1;
    t.title = name;
    t.setAttribute("aria-hidden", "true");
    lege(t, x - w / 2, y - h / 2, w, h);
    t.addEventListener("click", tu);
    traeger.appendChild(t);
    return t;
  };
  k.serientasten.mitten.slice(0, serien.length).forEach(([x, y], n) => {
    const t = taste(serien[n].titel, x, y, ...k.serientasten.mass, () => display.oeffne(n));
    t.classList.add("taste--eckig");
    t.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "mouse" && stand.lage === "menue") { display.markiere(n); display.hole(n); }
    });
    serientasten.push(t);
  });
  const T = k.tasten;
  const rund = (name, [x, y, d], tu) => taste(name, x, y, d, d, tu);
  const viertel = (name, grad, dx, dy) => {
    const t = rund(name, T.rad, () => display.kreuz(dx, dy));
    t.classList.add("taste--viertel");
    t.style.rotate = `${grad}deg`;
    return t;
  };
  const pfeile = {
    ArrowUp: viertel("Hoch", 0, 0, -1),
    ArrowRight: viertel("Rechts", 90, 1, 0),
    ArrowDown: viertel("Runter", 180, 0, 1),
    ArrowLeft: viertel("Links", 270, -1, 0),
  };
  rund("Auswählen", T.ok, () => display.ok());
  rund("Zurück", T.zurueck, () => display.zurueck());
  rund("Bild groß zeigen", T.lupe, () => display.ok());

  fussZurueck.addEventListener("click", () => display.zurueck());

  /* Tasten nur, solange der Fokus in der Kamera steht oder ein Bild den
     Schirm füllt — sonst könnte niemand mehr mit den Pfeilen durch die
     Seite scrollen. */
  document.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (!stand.ganz && !feld.contains(document.activeElement)) return;
    if (e.key === "Escape" && stand.lage !== "menue") { e.preventDefault(); display.zurueck(); return; }
    const t = pfeile[e.key];
    if (!t || (stand.lage === "bild" && /Up|Down/.test(e.key))) return;
    e.preventDefault();
    t.click();
    t.classList.add("druck");
    setTimeout(() => t.classList.remove("druck"), 160);
  });

  /* ---------- Wischen und Tippen im Einzelbild ---------- */
  const breiteAufSchirm = () => (fahrt.gedreht() ? k.display.h : k.display.w) * fahrt.massstab();
  wischen(film, () => stand.lage === "bild", {
    zieh(dx) {
      const rand = dx > 0 ? stand.bild === 0 : stand.bild === serien[stand.serie].bilder.length - 1;
      film.classList.add("zieht");
      film.style.setProperty("--zug", `${(dx / fahrt.massstab() * (rand ? 0.25 : 1)).toFixed(1)}px`);
    },
    los(dx, v) {
      film.classList.remove("zieht");
      film.style.setProperty("--zug", "0px");
      const schnell = Math.abs(v) > 0.4;
      if (schnell || Math.abs(dx) > breiteAufSchirm() / 4) display.blaettere(-Math.sign(schnell ? v : dx));
    },
  });
  film.addEventListener("click", () => display.ganz(!stand.ganz));

  traeger.appendChild(griff);
  for (const n of [traeger, koerper]) n.addEventListener("click", (e) => { if (!lebendig.box.contains(e.target)) fahrt.komm(); });
  schirm.addEventListener("focusin", (e) => { if (e.target.matches(":focus-visible")) fahrt.komm(); });

  feld.append(koerper, traeger, fuss, hinweis);
  buehne.appendChild(feld);
  sec.appendChild(ansage);

  fahrt = kameraFahrt(sec, buehne, feld, traeger, koerper, kopf, k, display, (q, e) => { zwei.strecke(q); oeffne(e > 0.5); baender.zeige(q < FAHRT.dunkel); });
  /* Mund und Ohren: dort ist der Kopf breit genug, dass sie dahinter
     verschwinden. Erst nach der Fahrt anlegen: sie misst zuerst neu, wenn
     sich der Text ändert, und die Bänder fragen sie danach. */
  const baender = klebebaender(buehne, kopf, p.baender, () => fahrt.vonFern(k.mass[0] / 2, 960).y);
  display.start();
  fahrt.zeichne();
  const blitz = blitzlicht(buehne, p.figur.druck.funke);
  const schild = zeigerlicht(buehne, kopf, p.schild, () => (mqQuer.matches ? fahrt.vonFern(1245, 400) : fahrt.vonFern(1120, 130)));
  const abzug = polaroid({ ...p.polaroid, funke: p.figur.druck.funke }, k);
  auftritt(buehne, lebendig.box.querySelector("img"));

  wege.fotos = (tastatur) => fahrt.hin().then((da) => { if (da && tastatur) display.fokus(); });
  /* Erst zu ihm hoch, dann drückt er ab. Ohne Bewegung gibt es keinen
     Film, dann kommt das Foto gleich. */
  wege.polaroid = async () => {
    if (!await gleite(sec.getBoundingClientRect().top + scrollY)) return;
    if (mqRuhe.matches) { abzug.oeffne(); return; }
    setTimeout(() => lebendig.box.click(), 300);
  };

  /* Die scharfe Figur und die Titelbilder gehören nicht in den ersten
     Bildschirm: geholt wird, wenn der Browser Luft hat oder jemand
     losscrollt. Bis dahin bleibt es hell. */
  let geholt = false;
  const hole = () => {
    if (geholt) return;
    geholt = true;
    for (const i of [bild, nah, schein, kante]) { i.src = i.dataset.src; delete i.dataset.src; }
    Promise.all([bild.decode(), ...[schein, kante].map((i) => i.decode().catch(() => {}))]).then(zwei.scharf, () => {});
    nah.decode().catch(() => {});
    display.lade();
  };
  wennLuft(hole);
  addEventListener("scroll", hole, { once: true, passive: true });

  /* Wer an der Kamera ankommt, öffnet wohl gleich eine Serie. */
  const angekommen = () => {
    if (!fahrt.istNah() || sec.getBoundingClientRect().bottom < innerHeight) return;
    removeEventListener("scroll", angekommen);
    serien.forEach((_, k) => display.hole(k));
  };
  addEventListener("scroll", angekommen, { passive: true });
}
