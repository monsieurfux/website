/* ═══════════════════════════════════════════════════════════════
   kamera.js — Teil 03: das Portfolio im Kameradisplay.

   Drei Stücke, die sich nicht kennen müssen:
     kameraDisplay()  was im Display steht: Menü, Übersicht, Einzelbild
     kameraFahrt()    wo die Kamera steht: fern, nah, ganz nah
     kamera()         verdrahtet beide mit den Tasten der Kamera

   Das Menü ist nur `menue()` plus der gleichnamige Block in story.css:
   wer es umgestaltet, fasst den Rest nicht an.

   Texte, Bilder und Tastenmaße stehen in content.js. `el`, `mqRuhe`,
   `mqFein`, `wischen` und `licht` kommen aus story.js; diese Datei lädt
   davor, ruft sie aber erst beim Aufbauen auf.
   ═══════════════════════════════════════════════════════════════ */

const klemme = (x, a, b) => Math.min(Math.max(x, a), b);
const sanft = (t) => t * t * (3 - 2 * t);
const zahlBilder = (n) => (n === 1 ? "1 Bild" : `${n} Bilder`);

/* ---------- Das Menü ----------

   Eine Zeile je Serie, auf Höhe der Taste daneben, rechts die Vorschau.
   Gibt zurück: `wurzel`, `markiere(k)` und `zeile(k)`. */
function menue(serien, { waehle, zeige }) {
  const wurzel = el("div", "lage menue");
  const vorschau = el("div", "menue__vorschau");
  vorschau.setAttribute("aria-hidden", "true");

  const zeilen = serien.map((s, k) => {
    const b = el("button", "menue__zeile");
    b.type = "button";
    b.appendChild(el("b", null, s.titel));
    b.appendChild(el("span", null, zahlBilder(s.bilder.length)));
    b.addEventListener("click", () => waehle(k));
    b.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") zeige(k); });
    b.addEventListener("focus", () => zeige(k));
    wurzel.appendChild(b);

    const i = el("img");
    i.alt = "";
    i.decoding = "async";
    i.dataset.src = s.bilder[s.titelbild || 0].klein;
    vorschau.appendChild(i);
    return b;
  });
  wurzel.appendChild(vorschau);

  return {
    wurzel,
    markiere(k) {
      zeilen.forEach((z, n) => z.classList.toggle("an", n === k));
      [...vorschau.children].forEach((i, n) => i.classList.toggle("an", n === k));
    },
    zeile: (k) => zeilen[k],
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

  const menueTeil = menue(serien, { waehle: oeffne, zeige: (k) => markiere(k) });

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

  /* Kleine Bilder einer Serie holen, sobald sie im Menü markiert ist:
     bis jemand öffnet, sind sie da. */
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
      knopf.addEventListener("click", () => { stand.bild = i; zeige("bild"); });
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
    zeige(n === 1 ? "bild" : "raster");
  }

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
      const ziel = l === "menue" ? menueTeil.zeile(stand.serie)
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
      else if (stand.lage === "bild" && serie().bilder.length > 1) zeige("raster");
      else if (stand.lage !== "menue") zeige("menue");
    },
    ok() {
      if (stand.lage === "menue") oeffne(stand.serie);
      else if (stand.lage === "raster") zeige("bild");
      else ganz(!stand.ganz);
    },
    kreuz(dx, dy) {
      if (stand.lage === "menue") {
        if (dx > 0) { oeffne(stand.serie); return; }
        if (!dy) return;
        const k = (stand.serie + dy + serien.length) % serien.length;
        markiere(k);
        if (schirm.contains(document.activeElement)) menueTeil.zeile(k).focus({ preventScroll: true });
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
    /* Die Titelbilder; alles Weitere holt erst das Markieren. */
    lade() {
      for (const i of schirm.querySelectorAll("img[data-src]")) {
        i.src = i.dataset.src;
        delete i.dataset.src;
      }
    },
  };
}

/* ---------- Die Fahrt ----------

   Eine einzige Transformation auf der Figur, wie beim Zoom in Teil 01.
   Der Scroll fährt von fern nach nah, `ganz` von nah auf den ganzen
   Schirm. Auf dem Telefon dreht sich die Kamera dabei um 90°, wenn das
   Bild hochkant ist: so füllt es den Schirm, statt klein in der Mitte
   zu stehen. Die Bilder drehen gegen und bleiben aufrecht.

   Abschnitte der Strecke: */
const FAHRT = { nah: 0.28, ausAb: 0.86, ausBis: 0.98 };

function kameraFahrt(sec, buehne, feld, figur, k, display) {
  const D = { x: k.display.x + k.display.w / 2, y: k.display.y + k.display.h / 2, w: k.display.w, h: k.display.h };
  const [FW, FH] = k.mass;
  const { stand, schirm, film } = display;
  /* Von der Displaymitte bis zur äußersten Taste. */
  const tastenWeite = Math.max(...[...k.serientasten, ...Object.values(k.tasten)].map(([x, , d = 66]) => Math.abs(x - D.x) + d / 2));
  let massstab = 1, w = 0, h = 0, eng = false;
  let fern, nah, voll, hoch;
  let g = 0, dreh = 0, drehZiel = 0, lief = 0, wendeUhr = 0, scrollBeiGanz = 0;

  /* Nur bei Größenwechsel: Schrift und Lagen hängen nicht am Scroll. */
  function messen() {
    w = feld.clientWidth;
    h = feld.clientHeight;
    eng = w < 720;
    const fs = h * (eng ? 0.8 : 0.97) / FH;
    fern = { s: fs, x: w / 2 + (D.x - FW / 2) * fs, y: h - (FH - D.y) * fs };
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

  const strecke = () => mqRuhe.matches ? FAHRT.nah
    : klemme(-sec.getBoundingClientRect().top / Math.max(sec.offsetHeight - buehne.offsetHeight, 1), 0, 1);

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
    const q = strecke(), e = sanft(Math.min(q / FAHRT.nah, 1)), m = sanft(g), r = sanft(dreh);
    /* Maßstäbe multiplikativ mischen, sonst rast der Anfang der Fahrt. */
    const S = (a, b, t) => a * Math.pow(b / a, t), L = (a, b, t) => a + (b - a) * t;
    const s1 = S(fern.s, nah.s, e), s = S(s1, S(voll.s, hoch, r), m);
    /* Auch unterwegs nie über die Unterkante der Figur hinaus. */
    const y1 = Math.max(L(fern.y, nah.y, e), h - (FH - D.y) * s1);
    const x = L(L(fern.x, nah.x, e), voll.x, m), y = L(y1, voll.y, m);
    massstab = s;
    figur.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${(-90 * r).toFixed(3)}deg) scale(${s.toFixed(5)}) translate(${-D.x}px, ${-D.y}px)`;
    film.style.setProperty("--dreh", r.toFixed(4));
    buehne.style.setProperty("--fern", (1 - e).toFixed(3));

    /* Am Ende fällt das Display auf einen Lichtpunkt zusammen. Den
       zeichnet Teil 04: hier steht nur, wo er gerade ist. */
    const aus = mqRuhe.matches ? 0 : klemme((q - FAHRT.ausAb) / (FAHRT.ausBis - FAHRT.ausAb), 0, 1);
    schirm.style.clipPath = aus ? `inset(${(aus * 50).toFixed(2)}% ${(Math.max(aus - 0.5, 0) * 100).toFixed(2)}%)` : "";
    figur.style.opacity = aus ? (1 - sanft(aus) * 0.85).toFixed(3) : "";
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

  return {
    fahre, zeichne,
    massstab: () => massstab,
    gedreht: () => feld.classList.contains("gedreht"),
    istNah: () => strecke() >= FAHRT.nah * 0.9,
    /* Wer die Kamera aus der Ferne anfasst, wird herangefahren. */
    komm() {
      if (mqRuhe.matches || strecke() >= FAHRT.nah * 0.9) return;
      const oben = sec.getBoundingClientRect().top + scrollY;
      scrollTo({ top: oben + (sec.offsetHeight - buehne.offsetHeight) * (FAHRT.nah + 0.08), behavior: "smooth" });
    },
  };
}

/* ---------- Alles zusammen ---------- */

function kamera(sec, buehne, p) {
  const k = p.kamera, serien = p.sets;
  const feld = el("div", "kam");
  const figur = el("div", "kam__figur");
  figur.style.width = `${k.mass[0]}px`;
  figur.style.height = `${k.mass[1]}px`;

  const bild = el("img");
  bild.dataset.src = k.bild;
  bild.alt = k.alt;
  bild.draggable = false;
  const nah = el("img", "kam__nah");
  nah.dataset.src = k.nah.bild;
  nah.alt = "";
  nah.draggable = false;
  const lege = (n, x, y, w, h) => Object.assign(n.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` });
  lege(bild, 0, 0, ...k.mass);
  lege(nah, k.nah.x, k.nah.y, k.nah.w, k.nah.h);
  figur.append(bild, nah);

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
  figur.appendChild(schirm);

  /* ---------- Wer nur schaut, sieht jede Serie einmal ---------- */
  let runde = 0, uhr = 0;
  const wach = () => { clearTimeout(uhr); runde = serien.length; };
  const weiter = () => {
    if (stand.lage !== "menue" || runde >= serien.length) return;
    runde++;
    display.markiere(runde % serien.length);
    display.hole(runde % serien.length);
    uhr = setTimeout(weiter, 1150);
  };
  for (const art of ["pointerdown", "keydown", "focusin"]) feld.addEventListener(art, wach);
  schirm.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") wach(); });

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
    figur.appendChild(t);
    return t;
  };
  k.serientasten.slice(0, serien.length).forEach(([x, y], n) => {
    const t = taste(serien[n].titel, x, y, 66, 48, () => display.oeffne(n));
    t.classList.add("taste--eckig");
    t.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "mouse" && stand.lage === "menue") { wach(); display.markiere(n); }
    });
    serientasten.push(t);
  });
  const T = k.tasten;
  const rund = (name, [x, y, d], tu) => taste(name, x, y, d, d, tu);
  const pfeile = {
    ArrowUp: rund("Hoch", T.hoch, () => display.kreuz(0, -1)),
    ArrowDown: rund("Runter", T.runter, () => display.kreuz(0, 1)),
    ArrowLeft: rund("Links", T.links, () => display.kreuz(-1, 0)),
    ArrowRight: rund("Rechts", T.rechts, () => display.kreuz(1, 0)),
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

  figur.addEventListener("click", () => fahrt.komm());
  figur.addEventListener("focusin", (e) => { if (e.target.matches(":focus-visible")) fahrt.komm(); });

  feld.append(figur, fuss, hinweis);
  buehne.appendChild(feld);
  sec.appendChild(ansage);

  fahrt = kameraFahrt(sec, buehne, feld, figur, k, display);
  display.start();
  fahrt.zeichne();

  /* Erst holen, wenn der Teil näherkommt, und gleich dekodieren. */
  const naeher = new IntersectionObserver((es) => {
    if (!es.some((e) => e.isIntersecting)) return;
    naeher.disconnect();
    for (const i of [bild, nah]) {
      i.src = i.dataset.src;
      delete i.dataset.src;
      i.decode().catch(() => {});
    }
    display.lade();
    display.hole(0);
  }, { rootMargin: "100% 0px" });
  naeher.observe(sec);

  const angekommen = () => {
    if (!fahrt.istNah() || sec.getBoundingClientRect().bottom < innerHeight) return;
    removeEventListener("scroll", angekommen);
    if (!mqRuhe.matches && runde < serien.length) uhr = setTimeout(weiter, 900);
  };
  addEventListener("scroll", angekommen, { passive: true });
}
