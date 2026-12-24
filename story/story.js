/* ═══════════════════════════════════════════════════════════════
   story.js — baut die vier Teile aus CONTENT und treibt sie an.

   Hier steht bewusst KEIN Text. Alles kommt aus content.js, damit ein
   neuer Satz oder ein neues Foto später eine Zeile ist und kein
   Eingriff in vier Übergänge (Guide Kap. 09).
   ═══════════════════════════════════════════════════════════════ */

/* Lebend abgefragt, nicht eingefroren: wer die Einstellung mitten in der
   Sitzung umlegt, soll es sofort merken — dieselbe Falle wie beim Zeiger. */
const mqRuhe = matchMedia("(prefers-reduced-motion: reduce)");
const mqFein = matchMedia("(pointer: fine)");

/* Der Lichtpunkt zwischen Teil 01 und 02. Die Kamera schreibt, wo er auf
   dem Schirm steht, die Werkbank zeichnet ihn von dort in ihr Display. */
const licht = { an: 0, y: 0 };

/* Wohin das Launch Panel fahren kann. Jeder Teil trägt sich selbst ein.
   Der Fokus kommt nur mit, wenn jemand mit der Tastatur unterwegs ist. */
const wege = {};

const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};

/* Platzhalter für alles, was noch aus einem späteren Durchgang kommt.
   Sichtbar statt leer: so sieht man beim Durchscrollen, was fehlt. */
const stub = (titel, was) => {
  const n = el("div", "stub");
  n.appendChild(el("b", null, titel));
  n.appendChild(document.createTextNode(was));
  return n;
};

/* Beide Fassungen ins Markup, CSS blendet die passende ein.
   Eine beim Laden eingefrorene JS-Variable waere auf einem Touch-Laptop
   oder nach einem Geraetewechsel falsch — die Media Query nie. */
const hint = (part) => {
  if (!part.hintPointer && !part.hintTouch) return null;
  const wrap = el("p", "part__hint mono");
  if (part.hintPointer) wrap.appendChild(el("span", "only-pointer", part.hintPointer));
  if (part.hintTouch) wrap.appendChild(el("span", "only-touch", part.hintTouch));
  return wrap;
};

const add = (parent, node) => { if (node) parent.appendChild(node); };

/* ---------- Absätze, die sich Wort für Wort füllen ----------

   Jedes Wort ist ein eigener <span>, die Leerzeichen bleiben als
   Textknoten dazwischen: so liest ein Screenreader den Satz am Stück.
   Umgeschaltet wird per Klasse und nur dort, wo sich etwas ändert —
   nicht 40 Stile pro Bild. */

const absatz = (text, objekte) => {
  const n = el("p", "part__text fuellt");
  const nach = new Map((objekte || []).map((o) => [o.after, o]));
  let i = 0;
  for (const t of text.split(/(\s+)/)) {
    if (!t) continue;
    if (!t.trim()) { n.appendChild(document.createTextNode(t)); continue; }
    const wort = el("span", "w", t);
    /* Satzzeichen abstreifen, damit "Fotograf" auch in "Fotograf," trifft. */
    const o = nach.get(t.replace(/[^\p{L}\p{N}-]/gu, ""));
    /* Mit Objekt kommen beide in eine Klammer, die nicht umbricht;
       ohne Objekt haengt das Wort direkt im Absatz. */
    const ziel = o ? el("span", "paar") : n;
    ziel.appendChild(wort);
    if (o) {
      n.appendChild(ziel);
      const img = el("img", "obj");
      /* Nicht lazy: zusammen 25 KB, und fehlt eins beim Lesen, steht da
         eine Lücke wie ein Tippfehler. */
      img.fetchPriority = "low";
      img.decoding = "async";
      img.width = 192; img.height = 192;
      img.src = o.asset;
      /* Leeres alt mit Absicht: das Objekt bebildert das Wort direkt
         davor. Mit alt="Kamera" läse ein Screenreader mitten im Satz
         "… seit 2010 Fotograf Kamera mit Sitz in Köln". */
      img.alt = "";
      img.setAttribute("aria-hidden", "true");
      img.dataset.nach = i;
      ziel.appendChild(img);
      nach.delete(o.after);
    }
    i++;
  }
  return n;
};

/* Gibt eine Funktion zurück, die einen Anteil 0..1 auf den Absatz legt. */
const fueller = (n) => {
  const woerter = [...n.querySelectorAll(".w")];
  const objekte = [...n.querySelectorAll(".obj")];
  let stand = 0;
  return (anteil) => {
    const ziel = Math.round(Math.min(Math.max(anteil, 0), 1) * woerter.length);
    if (ziel === stand) return;
    if (ziel > stand) for (let i = stand; i < ziel; i++) woerter[i].classList.add("an");
    else for (let i = stand - 1; i >= ziel; i--) woerter[i].classList.remove("an");
    stand = ziel;
    for (const o of objekte) o.classList.toggle("an", ziel > +o.dataset.nach);
  };
};

/* Füllt die Absätze einer Sektion, während sie durchs Bild laufen.
   Fertig, sobald die Oberkante bei 35 % steht — also bevor der Absatz
   oben hinausläuft. */
const fuellenBeimScrollen = (knoten) => {
  if (!knoten.length) return;
  const legen = knoten.map((n) => ({ n, setzen: fueller(n) }));
  if (mqRuhe.matches) { for (const k of legen) k.setzen(1); return; }
  let geplant = false;
  const zeichne = () => {
    geplant = false;
    const oben = innerHeight * 0.85, unten = innerHeight * 0.35;
    for (const k of legen) {
      const r = k.n.getBoundingClientRect();
      k.setzen((oben - r.top) / (oben - unten));
    }
  };
  const plane = () => { if (!geplant) { geplant = true; requestAnimationFrame(zeichne); } };
  addEventListener("scroll", plane, { passive: true });
  addEventListener("resize", plane);
  plane();
};

/* ---------- Die Figur (Teil 01) ----------

   Aufbau: ein <img> mit dem Standbild, darüber deckend ein <canvas>.
   Das Rückdisplay ist schwarz: darüber liegt das Display aus kamera.js.
   Das <img> trägt den Alt-Text und ist zugleich der Stand ohne JS, bei
   reduzierter Bewegung und auf Touch. Das Canvas zeigt immer genau EIN
   Frame — gezeichnet, nicht überblendet, deshalb kann kein Doppelgesicht
   entstehen. Weil das Standbild Frame 18 IST, ist der Moment, in dem das
   Canvas übernimmt, unsichtbar.

   Warum Canvas und nicht 45 gestapelte <img>: 45 Bilder à 900×1201
   wären rund 195 MB entschlüsselt. Das Canvas hält nur eine Zeichenfläche
   in Anzeigegröße; die Quellbilder darf der Browser verwerfen und bei
   Bedarf neu entschlüsseln. */

const FB = CONTENT.flipbook;

/* Einholfaktor, bezogen auf 60 Hz: 0,18 heißt rund 0,27 s, bis der
   Abstand zum Ziel unter 5 % liegt — die im Plan geforderten ~0,3 s.
   Umgerechnet auf die tatsächliche Bildzeit, siehe tick(). */
const EASE = 0.18;
/* Höchstens ein Frame je 16 ms. Ohne diese Bremse schaltet die Drehung
   einmal pro Bild weiter und liefe auf einem 120-Hz-Schirm doppelt so
   schnell wie auf einem 60-Hz-Schirm. So dauert der volle Schwenk
   überall 44 x 16 ms = 0,7 s. */
const SCHRITT_MS = 16;
const IDLE_AFTER = 3000;          // so lange Ruhe am Zeiger, dann Leerlauf
const IDLE_PAUSE = [2000, 4500];  // Abstand zwischen zwei Blicken
const IDLE_HOLD  = [1200, 2000];  // wie lange der Blick stehen bleibt
const IDLE_TURN  = 900;           // Dauer einer Blickbewegung
const IDLE_WEITE = [6, 13];       // wie weit zur Seite, in Frames

const zufall = ([a, b]) => a + Math.random() * (b - a);
const frameUrl = (i) =>
  `${FB.dir}${FB.prefix}${String(i).padStart(FB.pad, "0")}.${FB.ext}`;

/* `beiBild(i)` meldet jedes gezeichnete Frame, `beiDruck(an, geklappt)`
   Anfang und Ende einer Aufnahme. Gibt die Schaltfläche zurück und zwei
   Griffe: `halt` bricht alles ab und dreht den Kopf zur Mitte, `frei`
   lässt sie wieder leben. */
function figur(f, { beiBild, beiDruck, beiBlitz }) {
  /* Eine Schaltflaeche, kein div: Druecken ist das Spielzeug dieses
     Teils, und ueber die Tastatur muss man da hin kommen. Der
     aria-label beschreibt Figur UND Handlung, weil er den Alt-Text
     des Bildes als Name der Schaltflaeche ueberschreibt. */
  const box = el("button", "figur");
  box.type = "button";
  box.setAttribute("aria-label", f.druck.label);

  const img = el("img", "figur__bild");
  img.src = f.still;
  img.alt = f.alt;
  img.width = FB.width;
  img.height = FB.height;
  img.draggable = false;
  /* Das erste Bild der Seite: kein lazy, sonst blinkt es beim Laden auf. */
  img.decoding = "async";
  box.appendChild(img);

  const canvas = el("canvas", "figur__dreh");
  canvas.setAttribute("aria-hidden", "true");   // den Alt-Text trägt das <img>
  box.appendChild(canvas);

  /* Ladebalken fuer die 45 Frames. Nicht aria-hidden: wer nicht sieht,
     soll trotzdem mitbekommen, dass etwas laedt. */
  const balken = el("div", "figur__laden");
  balken.hidden = true;
  balken.setAttribute("role", "progressbar");
  balken.setAttribute("aria-label", "Drehung wird geladen");
  box.appendChild(balken);

  const film = el("canvas", "figur__druck");
  film.setAttribute("aria-hidden", "true");
  box.appendChild(film);
  const video = el("video", "figur__quelle");
  /* Ohne src wird gar nichts abgerufen; die Quelle setzt druck(),
     wenn der Browser Luft hat. Mit src und preload="none" schickt
     Chrome trotzdem einen Erstabruf, den das Laden dann abbricht. */
  video.preload = "none";
  video.muted = true;              // stumm, und es gibt keine Tonspur
  video.playsInline = true;
  video.setAttribute("aria-hidden", "true");
  box.appendChild(video);

  const dreher = dreh(box, canvas, balken, beiBild);
  const ausloeser = druck(box, f.druck, dreher, { beiDruck, beiBlitz });
  return {
    box,
    halt(fertig) { ausloeser.ab(); dreher.zurMitte(fertig, FB.gerade); },
    frei: dreher.frei,
  };
}

/* Die Drehung selbst. Alles, was Zustand hat, bleibt in dieser Funktion. */
function dreh(box, canvas, balken, beiBild) {
  const NEUTRAL = FB.neutral, GERADE = FB.gerade;
  const LETZTE = FB.count - 1;
  const ctx = canvas.getContext("2d");

  const bilder = new Array(FB.count).fill(null);
  const lager = new Map();
  let bereit = false, sichtbar = false, geladen = false, alleDa = false;
  let gezeigt = NEUTRAL, weich = NEUTRAL, ziel = NEUTRAL;
  let raf = 0, tween = null, idleTimer = 0, ruheTimer = 0, idleAn = false;
  let letzterTick = 0, guthaben = 0;
  /* Waehrend des Drucks und in der Kamera folgt sie nicht dem Zeiger. `beiMitte` meldet
     dem Druck, dass die gerade Haltung gezeichnet ist. */
  let gesperrt = false, beiMitte = null, mitte = NEUTRAL;
  /* Nach einem Zieh-Gesten-Ende feuert der Browser trotzdem ein click.
     Das meldet `druck()` ab, damit Ziehen nicht ausloest. */
  let zogGerade = false;

  /* ----- Zeichnen ----- */

  function groesse() {
    const r = box.getBoundingClientRect();
    if (!r.width) return;
    const dpr = Math.min(devicePixelRatio || 1, 3);
    /* Nie größer als die Quelle — mehr Pixel bringen nichts. */
    const w = Math.min(FB.width, Math.round(r.width * dpr));
    if (canvas.width === w) return;
    canvas.width = w;
    canvas.height = Math.round((w * FB.height) / FB.width);
    if (bereit) male(gezeigt);
  }

  function male(i) {
    const b = bilder[i];
    if (!b) return;                       // defektes Frame: Stand halten
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(b, 0, 0, canvas.width, canvas.height);
    gezeigt = i;
    /* Der gezeichnete Stand steht im DOM: so ist in den Entwicklerwerkzeugen
       und im Test ablesbar, welches Frame liegt, ohne ins Canvas zu greifen. */
    canvas.dataset.frame = i;
    beiBild(i);
    if (beiMitte && i === mitte) {
      const fertig = beiMitte;
      beiMitte = null;
      fertig();
    }
  }

  /* ----- Die Schleife -----
     Der Zielwert wird weich eingeholt, aber pro Bild höchstens EIN Frame
     weitergeschaltet. Ein Sprung quer über den Schirm überspringt so
     keine Zwischenstellung (Plan: „nie ein Frame überspringen“); er
     braucht dann 44/60 ≈ 0,7 s und liest sich als Drehung statt als
     Schnitt. Kleine Wege sind nach ~0,3 s da. */

  function tick(jetzt) {
    raf = 0;
    /* Nach einer Pause (Tab im Hintergrund) ist der Abstand riesig —
       dann lieber einen normalen Schritt annehmen als springen. */
    const dt = letzterTick ? Math.min(jetzt - letzterTick, 100) : 16.667;
    letzterTick = jetzt;

    if (tween) {
      const p = Math.min((jetzt - tween.start) / tween.dauer, 1);
      /* easeInOutSine: ruhig an, ruhig ab, kein Überschwingen. */
      ziel = tween.von + (tween.nach - tween.von) * (0.5 - Math.cos(Math.PI * p) / 2);
      if (p >= 1) tween = null;
    }

    /* Auf die tatsächliche Bildzeit umgerechnet, damit die Feder auf
       jedem Schirm gleich weich ist. */
    weich += (ziel - weich) * (1 - Math.pow(1 - EASE, dt / 16.667));

    guthaben = Math.min(guthaben + dt, SCHRITT_MS * 2);
    const will = Math.round(weich);
    while (will !== gezeigt && guthaben >= SCHRITT_MS) {
      male(gezeigt + Math.sign(will - gezeigt));
      guthaben -= SCHRITT_MS;
    }

    if (tween || Math.abs(ziel - weich) > 0.01 || gezeigt !== Math.round(weich)) plane();
    else { letzterTick = 0; guthaben = 0; }
  }

  function plane() {
    if (!raf && bereit && sichtbar) raf = requestAnimationFrame(tick);
  }

  function halt() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    letzterTick = 0;
    guthaben = 0;
  }

  /* ----- Der Zeiger -----
     Die Bildschirmmitte zeigt die gerade Haltung, nicht die Mitte der
     Frameliste: der Schwenk geht weiter nach rechts als nach links, und
     „schaut mich an, wenn der Zeiger mittig steht“ fällt mehr auf als
     die leicht ungleiche Drehgeschwindigkeit der beiden Hälften. */

  function amZeiger(e) {
    if (gesperrt || e.pointerType === "touch") return;
    idleStop();
    const t = Math.min(Math.max(e.clientX / innerWidth, 0), 1);
    ziel = t <= 0.5
      ? t * 2 * NEUTRAL
      : NEUTRAL + (t - 0.5) * 2 * (LETZTE - NEUTRAL);
    plane();
    clearTimeout(ruheTimer);
    ruheTimer = setTimeout(idleStart, IDLE_AFTER);
  }

  /* ----- Leerlauf: ab und zu ein Blick zur Seite ----- */

  function idleStart() {
    if (idleAn || gesperrt || !alleDa || !sichtbar || mqRuhe.matches) return;
    idleAn = true;
    idleTimer = setTimeout(idleBlick, zufall(IDLE_PAUSE) / 2);
  }

  function idleStop() {
    idleAn = false;
    clearTimeout(idleTimer);
    tween = null;
  }

  function idleBlick() {
    if (!idleAn || !sichtbar) return;
    /* Die Weite in Frames, nicht in Anteilen der jeweiligen Seite: die
       Frames sind gleichmäßig im Winkel verteilt, Anteile wären es nicht
       — der Schwenk geht nach rechts weiter als nach links, und ein
       Blick nach rechts fiele sonst deutlich größer aus. Nie an den
       Anschlag: ein beiläufiger Blick, kein Umdrehen. */
    const weite = Math.round(zufall(IDLE_WEITE));
    const nach = Math.random() < 0.5
      ? Math.max(0, NEUTRAL - weite)
      : Math.min(LETZTE, NEUTRAL + weite);
    tween = { von: ziel, nach, dauer: IDLE_TURN, start: performance.now() };
    plane();
    idleTimer = setTimeout(() => {
      if (!idleAn) return;
      tween = { von: ziel, nach: NEUTRAL, dauer: IDLE_TURN, start: performance.now() };
      plane();
      idleTimer = setTimeout(idleBlick, IDLE_TURN + zufall(IDLE_PAUSE));
    }, IDLE_TURN + zufall(IDLE_HOLD));
  }

  /* ----- Laden -----
     Erst wenn die Figur im Bild ist UND ein feiner Zeiger da ist. Auf dem
     Telefon lädt so kein Megabyte für eine Drehung, die niemand auslösen
     kann; den Druck in Durchgang 4 bekommt Touch separat. */

  /* Jedes Bild nur einmal, egal wer es zuerst braucht. */
  function hole(i) {
    if (!lager.has(i)) {
      const im = new Image();
      im.decoding = "async";
      im.src = frameUrl(i);
      /* decode() statt onload: erst danach ist das Bild wirklich
         zeichenbereit, sonst stockt der erste Durchlauf. */
      lager.set(i, im.decode().then(() => { bilder[i] = im; }, () => { lager.delete(i); }));
    }
    return lager.get(i);
  }

  function anfangen() {
    if (bereit || !bilder[NEUTRAL]) return;   // nichts da: Standbild bleibt
    bereit = true;
    groesse();
    male(NEUTRAL);
    box.classList.add("dreht");
  }

  /* Vorab nur das kurze Stück von der Starthaltung zur geraden, damit der
     Kopf beim Losscrollen dreht und nicht springt. */
  if (!mqRuhe.matches) {
    wennLuft(() => Promise.all(Array.from({ length: GERADE - NEUTRAL + 1 }, (_, i) => hole(NEUTRAL + i))).then(anfangen));
  }

  async function laden() {
    if (geladen || mqRuhe.matches) return;
    geladen = true;
    let fertig = 0;
    balken.hidden = false;
    balken.style.setProperty("--f", "0");
    await Promise.all(Array.from({ length: FB.count }, (_, i) => hole(i).then(() => {
      fertig++;
      balken.style.setProperty("--f", (fertig / FB.count).toFixed(3));
    })));
    balken.hidden = true;
    anfangen();
    if (!bereit) { geladen = false; return; }
    alleDa = true;
    addEventListener("pointermove", amZeiger, { passive: true });
    if (!mqFein.matches) return;   // auf Touch keine Leerlauf-Blicke
    ruheTimer = setTimeout(idleStart, IDLE_AFTER);
  }

  /* ----- Finger statt Zeiger -----
     Auf dem Telefon gibt es kein Darueberfahren, also zieht man die
     Figur. Geladen wird erst, wenn sie wirklich gezogen wird: beim
     Losscrollen liegt der Finger auch auf ihr. Unter 10 px Weg bleibt es
     ein Tipp und der Druck aus Durchgang 4 laeuft. */
  let finger = null;

  function amFinger(e) {
    if (!finger || gesperrt) return;
    if (!finger.zieht) {
      if (Math.abs(e.clientX - finger.x) <= 10) return;
      finger.zieht = true;
      idleStop();
      laden();
    }
    e.preventDefault();
    const r = box.getBoundingClientRect();
    if (!r.width) return;
    const t = Math.min(Math.max((e.clientX - r.left) / r.width, 0), 1);
    ziel = t <= 0.5
      ? t * 2 * NEUTRAL
      : NEUTRAL + (t - 0.5) * 2 * (LETZTE - NEUTRAL);
    plane();
  }

  box.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "touch" || mqRuhe.matches) return;
    finger = { x: e.clientX, zieht: false };
  });
  box.addEventListener("pointermove", amFinger, { passive: false });
  for (const ev of ["pointerup", "pointercancel"]) {
    box.addEventListener(ev, () => {
      if (finger && finger.zieht) zogGerade = true;
      finger = null;
    });
  }

  /* ----- An- und abschalten ----- */

  new IntersectionObserver((eintraege) => {
    sichtbar = eintraege[0].isIntersecting;
    if (sichtbar) {
      /* Nicht hier laden. Touch wartet, bis jemand zieht (siehe
         `amFinger`), der Zeiger auf die erste Mausbewegung (siehe
         `vielleichtLaden`). Beim Sichtbarwerden zu laden hiess: ein
         Megabyte im kritischen Pfad des ersten Schirms, gemessen
         1145 statt 113 KB — fuer eine Drehung, die ohne Bewegung
         niemand sieht. */
      plane();
      /* Auch ohne Mausweg wieder lebendig werden: wer zurückscrollt und
         den Zeiger stehen lässt, soll nicht auf eine Statue schauen. */
      clearTimeout(ruheTimer);
      ruheTimer = setTimeout(idleStart, IDLE_AFTER);
    } else {
      halt();
      idleStop();
    }
  }, { rootMargin: "200px" }).observe(box);

  /* Erste Mausbewegung = Absicht. Genau das sagt auch der Hinweis
     ("Beweg den Zeiger"), und genau dann faengt der Balken an. */
  function vielleichtLaden() {
    if (!sichtbar || geladen || mqRuhe.matches || !mqFein.matches) return;
    removeEventListener("pointermove", vielleichtLaden);
    laden();
  }
  addEventListener("pointermove", vielleichtLaden, { passive: true });

  mqFein.addEventListener("change", () => { if (sichtbar) vielleichtLaden(); });

  mqRuhe.addEventListener("change", () => {
    if (mqRuhe.matches) {
      /* Zurück auf das Standbild: Canvas aus, Schleife aus. */
      halt(); idleStop();
      clearTimeout(ruheTimer);
      removeEventListener("pointermove", amZeiger);
      box.classList.remove("dreht");
    } else if (sichtbar) {
      laden();
      if (bereit) { box.classList.add("dreht"); plane(); }
    }
  });

  addEventListener("resize", groesse, { passive: true });

  /* Der Griff, mit dem der Druck die Drehung anhaelt und wieder loslaesst. */
  return {
    zurMitte(fertig, haltung = NEUTRAL) {
      gesperrt = true;
      mitte = haltung;
      idleStop();
      clearTimeout(ruheTimer);
      /* Ohne geladene Frames (Touch, reduzierte Bewegung) gibt es
         nichts zu drehen — dann sofort weiter. */
      if (!bereit || gezeigt === mitte) { fertig(); return; }
      let offen = true;
      const einmal = () => { if (offen) { offen = false; fertig(); } };
      beiMitte = einmal;
      /* Sicherung: haengt die Feder, laeuft es trotzdem an. */
      setTimeout(einmal, 1000);
      ziel = mitte;
      plane();
    },
    /* Hat die letzte Geste gezogen statt getippt? Einmal abfragbar. */
    zogGerade() {
      const z = zogGerade;
      zogGerade = false;
      return z;
    },
    frei() {
      gesperrt = false;
      beiMitte = null;
      ziel = NEUTRAL;
      plane();
      clearTimeout(ruheTimer);
      ruheTimer = setTimeout(idleStart, IDLE_AFTER);
    },
    sperren(an) { if (an) { gesperrt = true; idleStop(); } },
  };
}

/* ---------- Druck: er hebt die Kamera und loest aus ----------

   Der Film liegt ueber Standbild und Drehung und blendet nur sich selbst
   ein. Weil alles freigestellt ist, muss das Darunter danach weg, sonst
   schaut hinter den gehobenen Armen die alte Haltung hervor (`druckt`).
   Erstes und letztes Bild sind das Standbild, also ist weder beim Ein-
   noch beim Ausblenden etwas zu sehen. */

const BLENDE_MS = 200;

/* Laedt erst, wenn der Browser Luft hat: das Video gehoert nicht in
   den ersten Bildschirm, aber es muss da sein, bevor jemand drueckt. */
const wennLuft = (fn) => {
  const los = () => ("requestIdleCallback" in window)
    ? requestIdleCallback(fn, { timeout: 3000 })
    : setTimeout(fn, 1200);
  if (document.readyState === "complete") los();
  else addEventListener("load", los, { once: true });
};

function druck(box, cfg, dreher, { beiDruck, beiBlitz }) {
  const video = box.querySelector(".figur__quelle");
  const leinwand = box.querySelector(".figur__druck");
  let laeuft = false, angefordert = false, film = null, geblitzt = false, uhr = 0;

  function laden() {
    if (angefordert) return;
    angefordert = true;
    video.preload = "auto";
    video.src = cfg.video;
    film = maskenfilm(leinwand, video);
    new Image().src = cfg.funke;
  }

  function weg() {
    clearTimeout(uhr);
    laeuft = false;
    box.classList.remove("druckt");
    leinwand.classList.remove("is-on");
  }
  function zurueck() {
    if (laeuft) beiDruck(false, false);
    weg();
    dreher.frei();
  }
  function fertig() {
    weg();
    beiDruck(false, true);
    /* Erst wenn die Blende durch ist, darf der Zeiger wieder drehen —
       sonst springt das Bild unter dem noch sichtbaren Film. */
    uhr = setTimeout(() => { if (!laeuft && !box.classList.contains("weg")) dreher.frei(); }, BLENDE_MS);
  }

  const naechstes = (fn) => (video.requestVideoFrameCallback ? video.requestVideoFrameCallback(fn) : requestAnimationFrame(fn));
  function bild() {
    if (!laeuft) return;
    film.male();
    if (!leinwand.classList.contains("is-on")) {
      leinwand.classList.add("is-on");
      uhr = setTimeout(() => box.classList.add("druckt"), BLENDE_MS);
    }
    if (!geblitzt && video.currentTime >= cfg.blitz.s) { geblitzt = true; beiBlitz(); }
    naechstes(bild);
  }

  function los() {
    if (laeuft || mqRuhe.matches) return;
    laeuft = true;
    geblitzt = false;
    laden();
    beiDruck(true);
    dreher.zurMitte(() => {
      if (!laeuft) return;         // inzwischen weitergescrollt
      /* Ohne WebGL gibt es keinen Film, aber den Blitz und das Foto. */
      if (!film || !film.geht()) { beiBlitz(); uhr = setTimeout(fertig, 700); return; }
      if (video.currentTime) video.currentTime = 0;
      video.play().then(() => naechstes(bild), zurueck);   // Autoplay verweigert, Datei fehlt
    });
  }

  video.addEventListener("error", zurueck);
  video.addEventListener("ended", () => { if (laeuft) fertig(); });

  box.addEventListener("click", () => {
    if (dreher.zogGerade()) return;   // das war Ziehen, kein Tippen
    los();
  });

  const stand = () => {
    box.disabled = mqRuhe.matches;
    if (mqRuhe.matches) {
      video.pause();
      zurueck();
      dreher.sperren(true);
    }
  };
  mqRuhe.addEventListener("change", stand);
  stand();

  if (!mqRuhe.matches) wennLuft(laden);
  return { ab() { if (laeuft) { video.pause(); zurueck(); } } };
}

const SVG = "http://www.w3.org/2000/svg";

/* ---------- Teil 02: die Werkbank ----------

   Jedes Projekt steht als Gerät auf der Bank. Vorn ist, was man gerade
   bedient; ein Klick auf ein anderes holt es nach vorn. Was im Display
   läuft, kommt aus einem Treiber in `geraete` — ein Projekt ohne eigenen
   Treiber steht einfach da. */

/* Clawds Gesicht, Punkt für Punkt nach der Firmware des Clawd Meter
   (src/channels/ch_clawd.cpp): dieselben Maße im 320×240-Raster, dieselben
   Schwellen für den Verbrauch des 5-Stunden-Fensters. */
const AUGE = { l: 80, r: 240, y: 94, b: 78, h: 84 };

const STIMMUNGEN = [
  { bis: 20,  name: "begeistert" },
  { bis: 40,  name: "zufrieden" },
  { bis: 60,  name: "wach" },
  { bis: 80,  name: "besorgt" },
  { bis: 95,  name: "am Limit" },
  { bis: 101, name: "k. o." },
];
const stimmungVon = (v) => STIMMUNGEN.findIndex((s) => v < s.bis);

/* Balken mit eckigen Enden (`thickLine`). Alle Teile laufen im
   Uhrzeigersinn, sonst löschen sich Überlappungen gegenseitig aus. */
const balken = (x0, y0, x1, y1, w) => {
  const n = Math.hypot(x1 - x0, y1 - y0);
  const ox = -(y1 - y0) / n * w / 2, oy = (x1 - x0) / n * w / 2;
  return `M${x0 + ox} ${y0 + oy}L${x0 - ox} ${y0 - oy}L${x1 - ox} ${y1 - oy}L${x1 + ox} ${y1 + oy}Z`;
};
const punktForm = (x, y, r) =>
  `M${x - r} ${y}A${r} ${r} 0 0 1 ${x + r} ${y}A${r} ${r} 0 0 1 ${x - r} ${y}Z`;
const kasten = (cx, h) =>
  `M${cx - AUGE.b / 2} ${AUGE.y - h / 2}h${AUGE.b}v${h}h${-AUGE.b}Z`;

function augenForm(stimmung, links, zu) {
  const cx = links ? AUGE.l : AUGE.r, y = AUGE.y;
  const hb = AUGE.b / 2, v = AUGE.h / 3;
  if (stimmung === 0) {
    const R = AUGE.h / 2 - (zu ? 16 : 6), r = R * 0.32;
    let d = "";
    for (let k = 0; k < 8; k++) {
      const a = (-90 + k * 45) * Math.PI / 180, rad = k % 2 ? r : R;
      d += `${k ? "L" : "M"}${(cx + rad * Math.cos(a)).toFixed(2)} ${(y + rad * Math.sin(a)).toFixed(2)}`;
    }
    return d + "Z";
  }
  if (stimmung === 1) {
    return balken(cx - hb, y + v, cx, y - v, 14) + balken(cx, y - v, cx + hb, y + v, 14) + punktForm(cx, y - v, 7);
  }
  if (stimmung === 5) {
    const h = hb - 4, w = AUGE.h / 2 - 8;
    return balken(cx - h, y - w, cx + h, y + w, 13) + balken(cx - h, y + w, cx + h, y - w, 13);
  }
  if (zu) return kasten(cx, 12);
  if (stimmung === 4) {
    const s = links ? 1 : -1;
    return balken(cx - s * hb, y - v, cx + s * hb, y, 14) + balken(cx + s * hb, y, cx - s * hb, y + v, 14)
         + punktForm(cx + s * hb, y, 7);
  }
  return kasten(cx, AUGE.h);
}
const braue = (links) => {
  const cx = links ? AUGE.l : AUGE.r, hb = AUGE.b / 2, oben = AUGE.y - AUGE.h / 2;
  return balken(cx - hb, oben - (links ? 12 : 26), cx + hb, oben - (links ? 26 : 12), 9);
};

const svgEl = (tag, attrs) => {
  const n = document.createElementNS(SVG, tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  return n;
};

/* Ein Treiber bekommt die Displayfläche und seinen Eintrag aus content.js.
   Zurück kommen: `bedienung` (steht unter der Bank), `tippe` (Klick auf
   das Gerät, wenn es vorn ist), `tun` (was dieser Klick macht, für
   Screenreader) und `regung` (die Leute sind da, also darf es leben). */
const geraete = {

  bogen: (flaeche, o) => kontaktbogen(flaeche, o),

  clawd(flaeche) {
    const svg = svgEl("svg", { viewBox: "0 0 320 240", preserveAspectRatio: "none", class: "clawd", "aria-hidden": "true" });
    const licht = svgEl("linearGradient", { id: "clawdLicht", x1: 0, y1: 0, x2: 1, y2: 1 });
    licht.append(svgEl("stop", { offset: 0, "stop-color": "#ffb776" }), svgEl("stop", { offset: 1, "stop-color": "#fd8064" }));
    svg.append(licht, svgEl("rect", { width: 320, height: 240, class: "clawd__grund" }));
    const blick = svgEl("g", { class: "clawd__blick" });
    const augen = [true, false].map((links) => {
      const g = svgEl("g", { class: `clawd__auge clawd__auge--${links ? "l" : "r"}` });
      const auge = svgEl("path", {}), br = svgEl("path", { d: braue(links) });
      g.append(auge, br);
      blick.appendChild(g);
      return { auge, br, links };
    });
    const zeile = svgEl("text", { x: 160, y: 224, class: "clawd__zeile" });
    svg.append(blick, zeile);
    flaeche.appendChild(svg);

    const box = el("div", "regler");
    const label = el("label", "regler__label", "Kontingent verbraucht");
    label.htmlFor = "clawd-regler";
    const stand = el("output", "regler__stand");
    stand.htmlFor = "clawd-regler";
    const regler = el("input", "regler__bahn");
    Object.assign(regler, { type: "range", id: "clawd-regler", min: 0, max: 100, step: 1, value: 10 });
    box.append(label, stand, regler);

    let zu = false, uhr = 0, wachBis = 0;
    const male = () => {
      const s = stimmungVon(+regler.value);
      for (const a of augen) {
        a.auge.setAttribute("d", augenForm(s, a.links, zu));
        a.br.style.display = s === 3 ? "" : "none";
      }
    };
    const setze = () => {
      const v = +regler.value, name = STIMMUNGEN[stimmungVon(v)].name;
      zeile.textContent = `5H ${v}% USED`;
      stand.textContent = `${v} %, ${name}`;
      regler.setAttribute("aria-valuetext", `${v} Prozent verbraucht, Clawd ist ${name}`);
      regler.style.setProperty("--v", v / 100);
      male();
    };
    /* Blinzeln nur, solange jemand da ist: fünf Sekunden nach der letzten
       Regung steht das Gesicht still. Dauerbewegung neben Text braucht
       sonst einen Ausschalter (WCAG 2.2.2). */
    const takt = () => {
      uhr = 0;
      if (mqRuhe.matches || performance.now() > wachBis) return;
      zu = true; male();
      setTimeout(() => { zu = false; male(); }, stimmungVon(+regler.value) ? 150 : 420);
      uhr = setTimeout(takt, 1900);
    };
    const regung = () => {
      wachBis = performance.now() + 5000;
      if (!uhr && !mqRuhe.matches) uhr = setTimeout(takt, 900);
    };
    regler.addEventListener("input", () => { setze(); regung(); });
    setze();

    return {
      bedienung: box,
      tun: "Clawds nächste Stimmung",
      tippe() {
        const s = (stimmungVon(+regler.value) + 1) % STIMMUNGEN.length;
        regler.value = [10, 30, 50, 70, 88, 98][s];
        setze();
      },
      regung,
      schau(x) { svg.style.setProperty("--blick", (x * 14).toFixed(1)); },
    };
  },

  figma(flaeche, o) {
    flaeche.classList.add("figma");
    const plugin = el("div", "plugin");
    const leiste = el("div", "plugin__leiste");
    leiste.append(el("span", null, o.titel), el("i"));
    const schirm = el("div", "plugin__schirm");
    plugin.append(leiste, schirm);
    const bild = (wo, src, alt, grund) => {
      const img = el("img", "blende");
      img.dataset.src = src;
      img.alt = alt;
      img.decoding = "async";
      if (grund) img.style.background = grund;
      wo.appendChild(img);
      return img;
    };
    const paare = o.fenster.map((f) => [bild(flaeche, f.hinten, ""), bild(schirm, f.bild, f.alt, f.grund)]);
    /* Der Zeiger mit Namen, wie Figma ihn zeigt, wenn jemand mitarbeitet. */
    const zeiger = el("div", "plugin__zeiger");
    const pfeil = svgEl("svg", { viewBox: "0 0 16 16", "aria-hidden": "true" });
    pfeil.appendChild(svgEl("path", { d: "M1.5 1.5L14.5 6.6L8.6 8.9L6.2 14.6Z", fill: "var(--accent)", stroke: "#fff", "stroke-width": 1.2, "stroke-linejoin": "round" }));
    zeiger.append(pfeil, el("span", null, "Dennis"));
    plugin.appendChild(zeiger);
    flaeche.after(plugin);

    const box = el("div", "wahl");
    box.setAttribute("role", "group");
    box.setAttribute("aria-label", "Fenster des Plugins");
    let i = 0;
    const zeige = (n) => {
      i = n;
      paare.forEach((p, k) => p.forEach((b) => { b.classList.toggle("an", k === i); b.setAttribute("aria-hidden", String(k !== i)); }));
      plugin.classList.toggle("dunkel", i === 1);
      zeiger.style.left = `${o.fenster[i].ziel[0]}%`;
      zeiger.style.top = `${o.fenster[i].ziel[1]}%`;
      [...box.children].forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
    };
    o.fenster.forEach((f, k) => {
      const b = el("button", null, f.label);
      b.type = "button";
      b.addEventListener("click", () => zeige(k));
      box.appendChild(b);
    });
    zeige(0);
    return { bedienung: box, tun: "Zwischen Export und Import wechseln", tippe: () => zeige((i + 1) % paare.length) };
  },

  /* Screens nebeneinander auf einem Band, wie am echten Panel: wischen,
     antippen oder unten wählen. */
  seiten(flaeche, o) {
    const band = el("div", "band");
    const blaetter = o.seiten.map((s) => {
      if (s.art) {
        const n = panelScreens[s.art](s, o);
        n.setAttribute("role", "group");
        n.setAttribute("aria-label", s.alt);
        band.appendChild(n);
        return n;
      }
      const img = el("img");
      img.dataset.src = s.bild;
      img.alt = s.alt;
      img.decoding = "async";
      band.appendChild(img);
      return img;
    });
    flaeche.appendChild(band);

    const box = el("div", "wahl wahl--reihe");
    box.setAttribute("role", "group");
    box.setAttribute("aria-label", `Screens: ${o.titel}`);
    const letzte = blaetter.length - 1;
    let i = 0, vorn = false;
    /* Was nicht zu sehen ist, darf auch keinen Fokus bekommen. */
    const sperre = () => blaetter.forEach((b, k) => { b.inert = !vorn || k !== i; });
    const zeige = (n) => {
      i = n;
      band.style.setProperty("--i", i);
      blaetter.forEach((b, k) => b.setAttribute("aria-hidden", String(k !== i)));
      sperre();
      [...box.children].forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
    };
    o.seiten.forEach((s, k) => {
      const b = el("button", null, s.label);
      b.type = "button";
      b.addEventListener("click", () => zeige(k));
      box.appendChild(b);
    });
    zeige(0);

    return {
      bedienung: box,
      tun: "Nächster Screen",
      tippe: () => zeige((i + 1) % blaetter.length),
      vorn(an) { vorn = an; sperre(); },
      hin(art) { zeige(o.seiten.findIndex((s) => s.art === art)); },
      band,
      wisch: {
        /* Am ersten und letzten Screen gibt das Band nur zäh nach. */
        zieh(dx) {
          const rand = (i === 0 && dx > 0) || (i === letzte && dx < 0);
          band.toggleAttribute("data-zug", true);
          band.style.setProperty("--zug", `${(rand ? dx * 0.25 : dx).toFixed(1)}px`);
        },
        /* Ein Drittel der Breite oder ein schneller Wisch blättert. */
        los(dx, tempo) {
          band.removeAttribute("data-zug");
          band.style.setProperty("--zug", "0px");
          const weit = Math.abs(dx) > flaeche.getBoundingClientRect().width / 3 || Math.abs(tempo) > 0.35;
          if (weit) zeige(Math.min(Math.max(i - Math.sign(dx), 0), letzte));
        },
      },
    };
  },
};

/* Wischen auf einem Gerät. Unter 6 px bleibt es ein Tipp; danach gehört
   die Geste dem Band, und der Klick, der ihr folgt, zählt nicht. */
function wischen(griff, istVorn, wisch) {
  let start = null;
  griff.classList.add("wischbar");
  griff.addEventListener("pointerdown", (e) => {
    if (!istVorn() || !e.isPrimary || e.button) return;
    start = { x: e.clientX, zieht: false, vx: 0, lx: e.clientX, lt: e.timeStamp };
  });
  griff.addEventListener("pointermove", (e) => {
    if (!start || !e.isPrimary) return;
    const dx = e.clientX - start.x;
    if (!start.zieht) {
      if (Math.abs(dx) < 6) return;
      start.zieht = true;
      griff.setPointerCapture(e.pointerId);
    }
    const dt = e.timeStamp - start.lt;
    if (dt > 0) { start.vx = (e.clientX - start.lx) / dt; start.lx = e.clientX; start.lt = e.timeStamp; }
    wisch.zieh(dx);
  });
  let schluck = false;
  const ende = (e) => {
    if (!start) return;
    const s = start;
    start = null;
    if (!s.zieht) return;
    const abbruch = e.type === "pointercancel";
    const steht = e.timeStamp - s.lt > 90;
    wisch.los(abbruch ? 0 : e.clientX - s.x, abbruch || steht ? 0 : s.vx);
    if (abbruch) return;
    schluck = true;
    setTimeout(() => { schluck = false; }, 0);
  };
  griff.addEventListener("pointerup", ende);
  griff.addEventListener("pointercancel", ende);
  griff.addEventListener("click", (e) => {
    if (schluck) { schluck = false; e.stopImmediatePropagation(); }
  }, true);   // vor den Tasten, die auf dem Band liegen
}

function werkbank(sec, bank, punkt, dinge, ansage) {
  let vorn = -1;

  /* Wer steht wo: das vordere in der Mitte, die übrigen abwechselnd
     rechts und links dahinter. Bei gerader Zahl steht rechts eins mehr,
     dafür rückt das vordere etwas nach links. */
  function stelle(n, still) {
    vorn = n;
    const z = dinge.length;
    dinge.forEach((d, k) => {
      let rel = (k - n + z) % z;
      if (rel > z / 2) rel -= z;
      const weit = Math.abs(rel), seite = Math.sign(rel);
      const s = weit ? Math.max(0.48 - (weit - 1) * 0.12, 0.2) : 1;
      /* Teilen sich zwei eine Seite, schaut vom hinteren außen ein Streifen
         hervor. */
      const zuZweit = z > 3 && seite > 0;
      /* Breite Geräte rücken hinten nach innen, sonst ragen sie auf dem
         Telefon aus dem Bild. */
      d.wurzel.style.setProperty("--x", weit ? seite * Math.min(29 + weit * 9, (zuZweit && weit === 1 ? 42.5 : 54.5) - d.o.breit * s / 2) : (z % 2 ? 0 : z === 2 ? -9 : -6));
      d.wurzel.style.setProperty("--y", weit ? 10 + weit * 3 : 0);
      d.wurzel.dataset.seite = seite < 0 ? "links" : "rechts";
      d.wurzel.toggleAttribute("data-hinten", weit > 1);
      d.wurzel.style.setProperty("--s", s);
      d.wurzel.style.zIndex = z - weit;
      d.wurzel.toggleAttribute("data-vorn", !weit);
      d.griff.setAttribute("aria-label", weit ? `${d.o.kurz} nach vorn holen` : (d.treiber ? d.treiber.tun : d.o.kurz));
      d.text.toggleAttribute("data-weg", !!weit);
      if (d.bedienung) d.bedienung.toggleAttribute("data-weg", !!weit);
      if (d.treiber && d.treiber.vorn) d.treiber.vorn(!weit);
    });
    /* Die Namen von zweien auf einer Seite stehen über dem höheren der
       beiden, sonst liegt einer auf dem Gerät des anderen. */
    const oben = (d) => +d.wurzel.style.getPropertyValue("--y") + d.o.breit * d.o.mass[1] / d.o.mass[0] * d.wurzel.style.getPropertyValue("--s");
    const hinten = dinge.find((d) => d.wurzel.hasAttribute("data-hinten"));
    dinge.forEach((d) => d.wurzel.style.setProperty("--stufe", 0));
    if (hinten) {
      const paar = [hinten, dinge[(n + 1) % z]], hoechstes = Math.max(...paar.map(oben));
      paar.forEach((d) => d.wurzel.style.setProperty("--stufe", (hoechstes - oben(d)).toFixed(2)));
    }
    bank.style.setProperty("--schein", dinge[n].o.schein || "transparent");
    if (!still) ansage.textContent = `Vorn: ${dinge[n].o.titel}`;
    regen();
  }

  const regen = () => { const t = dinge[vorn].treiber; if (t && t.regung) t.regung(); };

  dinge.forEach((d, k) => {
    /* Vor dem Klick anmelden: ein Wisch schluckt den Klick danach. */
    if (d.treiber && d.treiber.wisch) for (const n of [d.griff, d.treiber.band]) wischen(n, () => k === vorn, d.treiber.wisch);
    if (d.treiber && d.treiber.halt) d.treiber.halt(d.griff);
    d.griff.addEventListener("click", (e) => {
      if (k !== vorn) { stelle(k); return; }
      if (d.treiber) { d.treiber.tippe(e); regen(); }
    });
  });

  /* Vom mitlaufenden Timer zurück zum Panel. */
  const mitTimer = dinge.findIndex((d) => d.treiber && d.treiber.hin);
  wege.timer = () => {
    stelle(mitTimer, true);
    dinge[mitTimer].treiber.hin("timer");
    const r = bank.getBoundingClientRect();
    return gleite(r.top + scrollY - (innerHeight - r.height) / 2);
  };

  /* Clawd schaut dem Zeiger nach. */
  bank.addEventListener("pointermove", (e) => {
    if (!mqFein.matches || mqRuhe.matches) return;
    regen();
    const r = bank.getBoundingClientRect();
    const x = Math.min(Math.max(((e.clientX - r.left) / r.width - 0.5) * 2, -1), 1);
    for (const d of dinge) if (d.treiber && d.treiber.schau) d.treiber.schau(x);
  });

  /* Die Bilder liegen drei Schirme tief: erst holen, wenn der Teil
     näherkommt, und gleich dekodieren (sonst kostet der erste Durchlauf ein Bild). */
  const naeher = new IntersectionObserver((es) => {
    if (!es.some((e) => e.isIntersecting)) return;
    naeher.disconnect();
    for (const img of sec.querySelectorAll("img[data-src]")) {
      img.src = img.dataset.src;
      delete img.dataset.src;
      if (img.decode) img.decode().catch(() => {});
    }
  }, { rootMargin: "100% 0px" });
  naeher.observe(bank);

  /* Der Lichtpunkt aus Teil 01 fällt ins vordere Display und schaltet es
     ein (`--an` 0..1). Sein Takt hängt an der Displaymitte auf dem Schirm:
     er beginnt, wenn sie von unten hereinkommt, und ist da, wenn sie auf
     rund zwei Dritteln Höhe steht — so liegt die ganze Bahn im Bild. */
  let geplant = false;
  function zeichne() {
    geplant = false;
    if (mqRuhe.matches) { bank.style.setProperty("--an", 1); return; }
    const rb = bank.getBoundingClientRect();
    const ziel = (dinge[vorn].anzeige || dinge[vorn].wurzel).getBoundingClientRect();
    const zx = ziel.left + ziel.width / 2 - rb.left, zy = ziel.top + ziel.height / 2 - rb.top;
    const q = Math.min(Math.max((innerHeight - rb.top - zy) / (innerHeight * 0.38), 0), 1);
    const e = q * q * (3 - 2 * q);
    /* Er kommt aus dem Kameradisplay in Teil 01, also aus der Mitte des
       Schirms, und steht dort schon, bevor die Bank ins Bild kommt. */
    const sx = innerWidth / 2 - rb.left, sy = licht.y - rb.top;
    punkt.style.transform = `translate(${(sx + (zx - sx) * e).toFixed(1)}px, ${(sy + (zy - sy) * e).toFixed(1)}px)`;
    punkt.style.opacity = (q < 1 ? Math.min(licht.an, (1 - q) * 5) : 0).toFixed(3);
    const an = Math.min(Math.max((q - 0.82) / 0.18, 0), 1);
    if (an > 0 && bank.style.getPropertyValue("--an") !== "1") regen();
    bank.style.setProperty("--an", an === 1 ? "1" : an.toFixed(3));
  }
  const plane = () => { if (!geplant) { geplant = true; requestAnimationFrame(zeichne); } };

  stelle(0, true);
  zeichne();
  addEventListener("scroll", plane, { passive: true });
  addEventListener("resize", plane);
  bank.addEventListener("transitionend", plane);
  /* Schrift und Bilder kommen nach und verschieben die Bank. */
  new ResizeObserver(plane).observe(sec);
  mqRuhe.addEventListener("change", plane);
}

const builders = {

  start(sec, p) {
    sec.classList.add("part--kamera");
    const buehne = el("div", "kambuehne");
    const kopf = el("div", "kambuehne__kopf");
    p.rollen.forEach((r, i) => {
      const rolle = el("div", `rolle rolle--${i ? "rechts" : "links"}`);
      if (!i) {
        add(rolle, el("p", "rolle__gruss", p.gruss));
        add(rolle, el("p", "rolle__satz", p.satz));
      }
      add(rolle, el("p", "rolle__titel", r.titel));
      add(rolle, el("p", "rolle__zusatz", r.zusatz));
      add(rolle, el("p", "rolle__text sr", r.text));
      kopf.appendChild(rolle);
    });
    buehne.appendChild(kopf);
    sec.appendChild(buehne);

    kamera(sec, buehne, kopf, p);
  },

  ueber(sec, p) {
    add(sec, el("p", "part__num mono", `${p.num} — ${p.label}`));
    const knoten = p.paragraphs.map((a) => {
      const n = absatz(a.text, a.objects);
      sec.appendChild(n);
      return n;
    });
    fuellenBeimScrollen(knoten);
    sec.appendChild(ausweis(p.ausweis));
  },

  gebaut(sec, p) {
    const stand = el("div", "stand");
    const kopf = el("div", "stand__kopf");
    add(kopf, el("p", "part__num mono", `${p.num} — ${p.label}`));
    add(kopf, el("h2", "part__heading", p.heading));
    const bank = el("div", "bank");
    /* Alle Texte und alle Regler liegen übereinander in je einer Zelle:
       die Höhe steht damit fest und nichts springt beim Wechseln. */
    const texte = el("div", "stapel stand__text");
    const regler = el("div", "stapel stand__regler");

    const dinge = p.objekte.map((o) => {
      const wurzel = el("div", "ding");
      wurzel.style.setProperty("--breit", o.breit);
      const koerper = el("div", "ding__koerper");
      const img = el("img", "ding__bild");
      /* src kommt erst aus dem Beobachter — siehe `werkbank`. */
      img.dataset.src = o.bild;
      img.alt = "";
      img.decoding = "async";
      [img.width, img.height] = o.mass;
      koerper.appendChild(img);

      let anzeige = null, treiber = null;
      if (o.anzeige) {
        anzeige = el("div", "ding__anzeige");
        anzeige.style.left = o.anzeige.x + "%";
        anzeige.style.top = o.anzeige.y + "%";
        anzeige.style.width = o.anzeige.w + "%";
        anzeige.style.height = o.anzeige.h + "%";
        if (o.anzeige.form) anzeige.style.clipPath = o.anzeige.form;
        koerper.appendChild(anzeige);
        if (o.geraet) treiber = geraete[o.geraet](anzeige, o);
      }

      /* Der Knopf liegt über Bild und Display, damit das ganze Gerät
         antippbar ist und das Display trotzdem kein Kind des Knopfs. */
      const griff = el("button", "ding__griff");
      griff.type = "button";
      koerper.appendChild(griff);

      const name = el("span", "ding__name mono", o.kurz);
      name.setAttribute("aria-hidden", "true");
      wurzel.append(koerper, name);
      bank.appendChild(wurzel);

      const text = el("div", "werk");
      text.appendChild(el("h3", "werk__titel", o.titel));
      text.appendChild(el("p", "werk__tag", o.tag));
      text.appendChild(el("p", "werk__satz", o.text));
      if (o.links) {
        const reihe = el("p", "werk__links");
        o.links.forEach((l) => {
          const a = el("a", "werk__link", l.label);
          a.href = l.href; a.target = "_blank"; a.rel = "noopener";
          reihe.appendChild(a);
        });
        text.appendChild(reihe);
      }
      if (o.foto) {
        const f = el("figure", "werk__foto");
        const fi = el("img");
        fi.dataset.src = o.foto.bild;
        fi.alt = o.foto.alt;
        fi.decoding = "async";
        [fi.width, fi.height] = o.foto.mass;
        fi.style.setProperty("--hoch", o.foto.mass[1] / o.foto.mass[0]);
        f.append(fi, el("figcaption", "mono", o.foto.label));
        text.appendChild(f);
      }
      texte.appendChild(text);

      const bedienung = treiber ? treiber.bedienung : null;
      if (bedienung) regler.appendChild(bedienung);
      return { o, wurzel, griff, anzeige, treiber, text, bedienung };
    });

    const punkt = el("div", "punkt");
    punkt.setAttribute("aria-hidden", "true");
    bank.appendChild(punkt);

    const ansage = el("p", "sr");
    ansage.setAttribute("aria-live", "polite");

    stand.append(kopf, bank, regler, texte, ansage);
    sec.appendChild(stand);
    werkbank(sec, bank, punkt, dinge, ansage);
    add(sec, hint(p));
  },

  hallo(sec, p) {
    add(sec, el("p", "part__num mono", `${p.num} — ${p.label}`));
    finale(sec, p);
    wege.kontakt = async (tastatur) => {
      /* Auf kleinen Telefonen ist der Teil höher als der Schirm, und die
         Adresse steht unten. */
      const r = sec.getBoundingClientRect();
      if (await gleite(scrollY + Math.max(r.top, r.bottom - innerHeight)) && tastatur) sec.querySelector(".finale__mail").focus({ preventScroll: true });
    };
  },
};

/* ---------- Aufbauen ---------- */

const main = document.getElementById("story");

for (const p of CONTENT.parts) {
  const sec = el("section", "part");
  sec.id = p.id;
  sec.dataset.ground = p.ground;
  sec.setAttribute("aria-labelledby", `${p.id}-label`);

  const label = el("h2", "sr", p.label);
  label.id = `${p.id}-label`;
  sec.appendChild(label);
  for (const a of p.alias || []) {
    const marke = el("i", "marke");
    marke.id = a;
    sec.appendChild(marke);
  }

  /* Sektion ERST einhaengen, dann fuellen: `loading="lazy"` greift nur
     bei Bildern, die im Dokument haengen. An einem losgeloesten <img>
     startet `src` den Abruf sofort und das Attribut bleibt wirkungslos —
     gemessen: alle 21 Blaetter luden beim Laden der Seite, 1972 px unter
     dem Schirm. */
  main.appendChild(sec);
  builders[p.id](sec, p);
}

/* Footer */
const foot = el("footer", "foot mono");
foot.appendChild(el("span", null, CONTENT.copyright));
const fl = el("div", "foot__links");
for (const r of CONTENT.rechtliches) {
  const a = el("a", null, r.label);
  a.href = r.href;
  fl.appendChild(a);
}
foot.appendChild(fl);
main.appendChild(foot);

/* Feste Rechtsleiste — in Deutschland Pflicht und darf nicht erst nach
   vier Teilen auftauchen. Mobil übernimmt der Footer (siehe CSS). */
const legal = el("nav", "legal mono");
legal.setAttribute("aria-label", "Rechtliches");
for (const r of CONTENT.rechtliches) {
  const a = el("a", null, r.label);
  a.href = r.href;
  legal.appendChild(a);
}
document.body.appendChild(legal);

/* Leiste weg, sobald der Footer im Bild ist — sonst stehen Impressum
   und Datenschutz doppelt in derselben Ecke. */
new IntersectionObserver(([e]) => {
  legal.classList.toggle("legal--weg", e.isIntersecting);
}).observe(foot);

/* ---------- Grundwechsel hell ↔ dunkel ----------
   Der Teil, der die Mitte des Bildschirms schneidet, bestimmt den Grund
   der ganzen Seite. Der Wechsel selbst liegt im CSS auf `body` (900 ms),
   hier faellt nur die Entscheidung, welcher Grund gilt. Teil 01 wird
   mittendrin dunkel, beim Heranfahren an die Kamera (`grundwechsel`),
   Teil 03 ist hell, und am Schluss geht das Licht noch einmal aus. */

const parts = [...document.querySelectorAll(".part")];
let queued = false;

function updateGround() {
  queued = false;
  const mitte = innerHeight / 2;
  let aktiv = parts[0];
  for (const s of parts) {
    const r = s.getBoundingClientRect();
    if (r.top <= mitte && r.bottom >= mitte) { aktiv = s; break; }
  }
  const g = aktiv.dataset.ground;
  if (document.body.dataset.ground !== g) document.body.dataset.ground = g;
}

addEventListener("scroll", () => {
  if (!queued) { queued = true; requestAnimationFrame(updateGround); }
}, { passive: true });
addEventListener("resize", updateGround, { passive: true });
addEventListener("grundwechsel", updateGround);
updateGround();

/* Links mit Sprungmarke: Der Browser springt, bevor die Schriften da sind,
   danach stimmt die Stelle nicht mehr. Beim Zurückgehen gilt die alte.
   Sanft scrollt die Seite erst danach: Sonst fährt der Browser noch zur
   Marke, während hier gesprungen wird, und schiebt die Seite zu weit. */
document.fonts.ready.then(() => {
  if (location.hash.length > 1 && performance.getEntriesByType("navigation")[0]?.type === "navigate") {
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }
  requestAnimationFrame(() => document.documentElement.classList.add("sanft"));
});
