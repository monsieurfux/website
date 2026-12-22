/* ═══════════════════════════════════════════════════════════════
   story.js — baut die fünf Teile aus CONTENT und treibt sie an.

   Hier steht bewusst KEIN Text. Alles kommt aus content.js, damit ein
   neuer Satz oder ein neues Foto später eine Zeile ist und kein
   Eingriff in vier Übergänge (Guide Kap. 09).
   ═══════════════════════════════════════════════════════════════ */

/* Lebend abgefragt, nicht eingefroren: wer die Einstellung mitten in der
   Sitzung umlegt, soll es sofort merken — dieselbe Falle wie beim Zeiger. */
const mqRuhe = matchMedia("(prefers-reduced-motion: reduce)");
const mqFein = matchMedia("(pointer: fine)");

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

const backlink = (b) => {
  if (!b) return null;
  const a = el("a", "part__backlink", b.label);
  a.href = b.href;
  return a;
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
      /* loading VOR src: danach gesetzt ist der Abruf schon unterwegs
         und das Attribut wirkungslos. */
      img.loading = "lazy";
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

/* ---------- Der Zoom ins Rückdisplay (Guide Kap. 07) ----------

   Eine einzige Transformation auf `.zoomer`. Der Drehpunkt liegt in
   der Displaymitte, also bleibt sie beim Skalieren stehen; die
   Verschiebung bringt sie auf die Schirmmitte. `.fenster` ist ein Kind
   und wächst deshalb exakt mit — Kamera und Display können nicht
   auseinanderlaufen.

   S(p) = Send^p statt linear: gleichmäßige Zoomrate. Linear wäre am
   Anfang ein Sprung und am Ende Stillstand. */

function zoom(sec, buehne, zoomer, fenster, innen, d) {
  let send = 1, tx = 0, ty = 0;
  const mitteX = d.x + d.w / 2, mitteY = d.y + d.h / 2;
  zoomer.style.setProperty("--ox", mitteX + "%");
  zoomer.style.setProperty("--oy", mitteY + "%");

  /* Ueber offsetWidth/offsetHeight statt getBoundingClientRect: das sind
     Layoutmasse ohne Transformation, also stimmen sie auch mitten im Zoom.
     Die Lage kommt von `.buehne`, die nie transformiert wird und zugleich
     der offsetParent ist (sticky ist positioniert). So muss der Transform
     zum Messen nicht kurz abgeschaltet werden — das waere ein Flackern
     und eine Fehlerquelle. */
  function messen() {
    const bw = zoomer.offsetWidth, bh = zoomer.offsetHeight;
    const dw = bw * d.w / 100, dh = bh * d.h / 100;
    if (!dw || !dh) return false;
    const rb = buehne.getBoundingClientRect();
    send = Math.max(innerWidth / dw, innerHeight / dh);
    tx = innerWidth / 2 - (rb.left + zoomer.offsetLeft + bw * mitteX / 100);
    ty = innerHeight / 2 - (rb.top + zoomer.offsetTop + bh * mitteY / 100);
    innen.style.setProperty("--k", 1 / send);
    return true;
  }

  function stand() {
    const bahn = sec.offsetHeight - buehne.offsetHeight;
    if (bahn <= 0) return 0;
    return Math.min(Math.max(-sec.getBoundingClientRect().top / bahn, 0), 1);
  }

  let geplant = false, fuellLead = null, warW = 0, warH = 0;
  function zeichne() {
    geplant = false;
    /* Der Schirm kann sich geaendert haben, ohne dass ein resize kam —
       beim ersten Messen war er 897 hoch, gezeichnet wurde auf 986, und
       der Zoom blieb 10 % zu klein. Ein Vergleich pro Bild, kein Layout. */
    if (innerWidth !== warW || innerHeight !== warH) {
      warW = innerWidth; warH = innerHeight;
      messen();
    }
    const p = stand();
    const s = Math.pow(send, p);
    const e = send > 1 ? (s - 1) / (send - 1) : 0;
    zoomer.style.transform = `translate(${(tx * e).toFixed(2)}px, ${(ty * e).toFixed(2)}px) scale(${s.toFixed(4)})`;
    buehne.style.setProperty("--p", p.toFixed(4));
    /* Der Vorspann füllt sich beim Hineinfliegen, nicht erst danach. */
    if (fuellLead) fuellLead((p - 0.12) / 0.6);
  }
  const plane = () => { if (!geplant) { geplant = true; requestAnimationFrame(zeichne); } };

  /* Bei reduzierter Bewegung: kein Zoom, und der Vorspann wandert aus
     dem Display heraus nach Teil 02 — sonst wäre er 38 px breit und
     unlesbar. Lebend, nicht beim Laden eingefroren. */
  let lead = null, heim = null;
  function ruhe() {
    if (mqRuhe.matches) {
      zoomer.style.transform = "none";
      buehne.style.setProperty("--p", "0");
      if (lead && heim && lead.parentElement !== heim) {
        /* Vor den ersten Absatz, nicht an den Anfang der Sektion: dort
           stehen die versteckte Ueberschrift und die Nummer. */
        heim.insertBefore(lead, heim.querySelector(".fuellt"));
        for (const w of lead.querySelectorAll(".w")) w.classList.add("an");
        for (const o of lead.querySelectorAll(".obj")) o.classList.add("an");
      }
    } else {
      if (lead && lead.parentElement !== innen) innen.appendChild(lead);
      if (messen()) zeichne();
    }
  }

  return {
    vorspann(n, teil02) {
      lead = n; heim = teil02;
      innen.appendChild(n);
      fuellLead = fueller(n);
    },
    los() {
      mqRuhe.addEventListener("change", ruhe);
      addEventListener("scroll", plane, { passive: true });
      addEventListener("resize", plane);
      /* Die Figur kann ihre Groesse auch ohne resize aendern (Schrift
         nachgeladen, Zoom im Browser). Transform beeinflusst die
         Layoutgroesse nicht, also kann das hier nicht kreisen. */
      new ResizeObserver(() => { warW = 0; plane(); }).observe(zoomer);
      ruhe();
    },
  };
}


/* ---------- Die fünf Teile ---------- */

/* ---------- Die Figur (Teil 01) ----------

   Aufbau: ein <img> mit dem Standbild, darüber deckend ein <canvas>.
   Das Rückdisplay bleibt frei: dort liegt `.fenster` der Bühne, und
   nichts der Figur ragt hinein (gemessen, siehe content.js).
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

function figur(f) {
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

  const video = el("video", "figur__druck");
  /* Ohne src wird gar nichts abgerufen; die Quelle setzt druck(),
     wenn der Browser Luft hat. Mit src und preload="none" schickt
     Chrome trotzdem einen Erstabruf, den das Laden dann abbricht. */
  video.preload = "none";
  video.muted = true;              // stumm, und es gibt keine Tonspur
  video.playsInline = true;
  video.setAttribute("aria-hidden", "true");
  box.appendChild(video);

  druck(box, f.druck, dreh(box, canvas, balken));
  return box;
}

/* Die Drehung selbst. Alles, was Zustand hat, bleibt in dieser Funktion. */
function dreh(box, canvas, balken) {
  const NEUTRAL = FB.neutral;
  const LETZTE = FB.count - 1;
  const ctx = canvas.getContext("2d");

  const bilder = new Array(FB.count).fill(null);
  let bereit = false, sichtbar = false, geladen = false;
  let gezeigt = NEUTRAL, weich = NEUTRAL, ziel = NEUTRAL;
  let raf = 0, tween = null, idleTimer = 0, ruheTimer = 0, idleAn = false;
  let letzterTick = 0, guthaben = 0;
  /* Waehrend des Drucks folgt sie nicht dem Zeiger. `beiMitte` meldet
     dem Druck, dass die gerade Haltung gezeichnet ist. */
  let gesperrt = false, beiMitte = null;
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
    ctx.drawImage(b, 0, 0, canvas.width, canvas.height);
    gezeigt = i;
    /* Der gezeichnete Stand steht im DOM: so ist in den Entwicklerwerkzeugen
       und im Test ablesbar, welches Frame liegt, ohne ins Canvas zu greifen. */
    canvas.dataset.frame = i;
    if (beiMitte && i === NEUTRAL) {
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
    if (idleAn || !sichtbar || mqRuhe.matches) return;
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

  async function laden() {
    if (geladen || mqRuhe.matches) return;
    geladen = true;
    let fertig = 0;
    balken.hidden = false;
    balken.style.setProperty("--f", "0");
    await Promise.all(Array.from({ length: FB.count }, (_, i) => {
      const im = new Image();
      im.decoding = "async";
      im.src = frameUrl(i);
      /* decode() statt onload: erst danach ist das Bild wirklich
         zeichenbereit, sonst stockt der erste Durchlauf. */
      return im.decode().then(() => { bilder[i] = im; }, () => {})
        .then(() => {
          fertig++;
          balken.style.setProperty("--f", (fertig / FB.count).toFixed(3));
        });
    }));
    balken.hidden = true;
    if (!bilder[NEUTRAL]) { geladen = false; return; }   // nichts da: Standbild bleibt
    bereit = true;
    groesse();
    male(NEUTRAL);
    canvas.classList.add("is-on");
    addEventListener("pointermove", amZeiger, { passive: true });
    if (!mqFein.matches) return;   // auf Touch keine Leerlauf-Blicke
    ruheTimer = setTimeout(idleStart, IDLE_AFTER);
  }

  /* ----- Finger statt Zeiger -----
     Auf dem Telefon gibt es kein Darueberfahren, also zieht man die
     Figur. Geladen wird erst bei der ersten Beruehrung: wer nur
     vorbeiscrollt, zahlt das Megabyte nicht. Unter 10 px Weg bleibt es
     ein Tipp und der Druck aus Durchgang 4 laeuft. */
  let finger = null;

  function amFinger(e) {
    if (!finger || gesperrt) return;
    if (!finger.zieht) {
      if (Math.abs(e.clientX - finger.x) <= 10) return;
      finger.zieht = true;
      idleStop();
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
    laden();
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
      /* Nicht hier laden. Touch wartet auf die erste Beruehrung (siehe
         `pointerdown`), der Zeiger auf die erste Mausbewegung (siehe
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
      canvas.classList.remove("is-on");
    } else if (sichtbar) {
      laden();
      if (bereit) { canvas.classList.add("is-on"); plane(); }
    }
  });

  addEventListener("resize", groesse, { passive: true });

  /* Der Griff, mit dem der Druck die Drehung anhaelt und wieder loslaesst. */
  return {
    zurMitte(fertig) {
      gesperrt = true;
      idleStop();
      clearTimeout(ruheTimer);
      /* Ohne geladene Frames (Touch, reduzierte Bewegung) gibt es
         nichts zu drehen — dann sofort weiter. */
      if (!bereit || gezeigt === NEUTRAL) { fertig(); return; }
      let offen = true;
      const einmal = () => { if (offen) { offen = false; fertig(); } };
      beiMitte = einmal;
      /* Sicherung: haengt die Feder, laeuft es trotzdem an. */
      setTimeout(einmal, 1000);
      ziel = NEUTRAL;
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
      clearTimeout(ruheTimer);
      ruheTimer = setTimeout(idleStart, IDLE_AFTER);
    },
    sperren(an) { if (an) { gesperrt = true; idleStop(); } },
  };
}

/* ---------- Druck: er hebt die Kamera und loest aus ----------

   Das Video liegt ueber Standbild und Drehung und faehrt nur seine
   eigene Deckkraft hoch; darunter bleibt alles stehen. Erstes und
   letztes Videoframe sind das Standbild, also ist weder beim Ein-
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

function druck(box, cfg, dreher) {
  const video = box.querySelector(".figur__druck");
  let laeuft = false, angefordert = false;

  function laden() {
    if (angefordert) return;
    angefordert = true;
    video.preload = "auto";
    video.src = cfg.video;
  }

  function zurueck() {
    laeuft = false;
    video.classList.remove("is-on");
    dreher.frei();
  }

  function los() {
    if (laeuft || mqRuhe.matches) return;
    laeuft = true;
    laden();
    dreher.zurMitte(() => {
      if (video.currentTime) video.currentTime = 0;
      const p = video.play();
      if (p) p.catch(zurueck);     // Autoplay verweigert, Datei fehlt
    });
  }

  video.addEventListener("playing", () => video.classList.add("is-on"));
  video.addEventListener("error", zurueck);
  video.addEventListener("ended", () => {
    laeuft = false;
    video.classList.remove("is-on");
    /* Erst wenn die Blende durch ist, darf der Zeiger wieder drehen —
       sonst springt das Bild unter dem noch sichtbaren Video. */
    setTimeout(() => dreher.frei(), BLENDE_MS);
  });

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
}

/* ---------- Teil 03: entwickeln ----------

   Am Zeiger: jedes Blatt kommt hoch, sobald der Zeiger darueber faehrt,
   und bleibt oben — wie im Entwicklerbad, nicht wie ein Hover-Effekt.
   Ein Listener pro Blatt statt pointermove auf dem Bogen: genauer, und
   es laeuft nichts, solange der Zeiger stillsteht.

   Auf Touch gibt es kein Darueberfahren. Dort kommen die Blaetter hoch,
   waehrend sie ins Bild scrollen, versetzt — sonst stuende man vor
   einem dunklen Raster ohne Weg weiter. Ein Tipp nimmt es vorweg. */

function entwickeln(blaetter) {
  if (!blaetter.length) return;

  /* Nachladen in eigener Hand statt per `loading="lazy"`. Gemessen: das
     Attribut hielt die Blaetter bei 1972 px unter dem Schirm NICHT zurueck
     (eine Probe bei 6572 px schon) — Chromes Schwelle haengt an der
     geschaetzten Verbindung und ist nichts, worauf man bauen sollte.
     Ein Beobachter mit einer Schirmhoehe Vorlauf ist nachpruefbar. */
  const laden = (b) => {
    const img = b.querySelector("img");
    if (!img.dataset.src) return;
    img.src = img.dataset.src;
    delete img.dataset.src;
    /* Jetzt dekodieren statt beim ersten Zeichnen. Gemessen: ohne das
       kostet der erste Durchlauf durch den Bogen ein Bild von 166 ms,
       wenn ein Dutzend AVIFs gleichzeitig sichtbar werden. */
    if (img.decode) img.decode().catch(() => {});
  };
  const lader = new IntersectionObserver((es) => {
    for (const e of es) if (e.isIntersecting) { lader.unobserve(e.target); laden(e.target); }
  }, { rootMargin: "100% 0px" });
  for (const b of blaetter) lader.observe(b);

  if (mqRuhe.matches) { for (const b of blaetter) b.classList.add("da"); return; }

  /* Entwickelt wird erst, wenn das Bild auch da ist — sonst entwickelt
     sich ein leerer Kasten. */
  const auf = (b) => { laden(b); b.classList.add("da"); };

  if (mqFein.matches) {
    for (const b of blaetter) b.addEventListener("pointerenter", () => auf(b), { once: true });
  }

  /* Auch am Zeiger: was durchgescrollt wurde, ohne dass der Zeiger je
     dort war, kommt verzoegert von selbst hoch — sonst bleibt der untere
     Teil des Bogens fuer jeden dunkel, der nur scrollt. */
  const verzug = mqFein.matches ? 1400 : 0;
  const beob = new IntersectionObserver((eintraege) => {
    for (const e of eintraege) {
      if (!e.isIntersecting) continue;
      const b = e.target;
      beob.unobserve(b);
      const i = blaetter.indexOf(b);
      setTimeout(auf, verzug + (i % 6) * 110, b);
    }
  }, { rootMargin: "-12% 0px -12% 0px" });

  for (const b of blaetter) {
    beob.observe(b);
    b.addEventListener("click", () => auf(b));
  }
}

/* Der Bogen zieht sich zusammen, waehrend Teil 03 hinauslaeuft. */
function zusammenziehen(sec, bogen) {
  if (mqRuhe.matches) return;
  let geplant = false;
  const zeichne = () => {
    geplant = false;
    const r = sec.getBoundingClientRect();
    /* 0, solange die Unterkante noch unter dem Schirm steht; 1, wenn
       sie eine halbe Schirmhoehe darueber hinaus ist. */
    const w = (innerHeight - r.bottom) / (innerHeight * 0.5);
    bogen.style.setProperty("--weg", Math.min(Math.max(w, 0), 1).toFixed(3));
  };
  const plane = () => { if (!geplant) { geplant = true; requestAnimationFrame(zeichne); } };
  addEventListener("scroll", plane, { passive: true });
  addEventListener("resize", plane);
  plane();
}

/* Die Linie zieht sich auf, waehrend Teil 03 hereinkommt. */
function linieZiehen(sec, linie) {
  if (mqRuhe.matches) return;
  let geplant = false;
  const zeichne = () => {
    geplant = false;
    const r = sec.getBoundingClientRect();
    const z = (innerHeight - r.top) / (innerHeight * 0.55);
    linie.style.setProperty("--z", Math.min(Math.max(z, 0), 1).toFixed(3));
  };
  const plane = () => { if (!geplant) { geplant = true; requestAnimationFrame(zeichne); } };
  addEventListener("scroll", plane, { passive: true });
  addEventListener("resize", plane);
  plane();
}

const SVG = "http://www.w3.org/2000/svg";

/* ---------- Teil 04: die Werkbank ----------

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

  fenster(flaeche, o) {
    const bilder = o.fenster.map((f) => {
      const img = el("img", "fenster04");
      img.dataset.src = f.bild;
      img.alt = f.alt;
      img.decoding = "async";
      img.style.background = f.grund;
      flaeche.appendChild(img);
      return img;
    });
    const box = el("div", "wahl");
    box.setAttribute("role", "group");
    box.setAttribute("aria-label", "Fenster des Plugins");
    let i = 0;
    const zeige = (n) => {
      i = n;
      bilder.forEach((b, k) => { b.classList.toggle("an", k === i); b.setAttribute("aria-hidden", String(k !== i)); });
      [...box.children].forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
    };
    o.fenster.forEach((f, k) => {
      const b = el("button", null, f.label);
      b.type = "button";
      b.addEventListener("click", () => zeige(k));
      box.appendChild(b);
    });
    zeige(0);
    return { bedienung: box, tun: "Zwischen Export und Import wechseln", tippe: () => zeige((i + 1) % bilder.length) };
  },

  /* Screens nebeneinander auf einem Band, wie am echten Panel: wischen,
     antippen oder unten wählen. */
  seiten(flaeche, o) {
    const band = el("div", "band");
    const bilder = o.seiten.map((s) => {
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
    const letzte = bilder.length - 1;
    let i = 0;
    const zeige = (n) => {
      i = n;
      band.style.setProperty("--i", i);
      bilder.forEach((b, k) => b.setAttribute("aria-hidden", String(k !== i)));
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
      tippe: () => zeige((i + 1) % bilder.length),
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
  griff.classList.add("ding__griff--wisch");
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
  });
}

function werkbank(sec, bank, punkt, dinge, ansage) {
  let vorn = -1;

  /* Wer steht wo: das vordere in der Mitte, die übrigen abwechselnd
     rechts und links dahinter. Bei zweien rückt das vordere etwas nach
     links, damit das zweite Platz hat. */
  function stelle(n, still) {
    vorn = n;
    const z = dinge.length;
    dinge.forEach((d, k) => {
      let rel = (k - n + z) % z;
      if (rel > z / 2) rel -= z;
      const weit = Math.abs(rel), seite = Math.sign(rel);
      d.wurzel.style.setProperty("--x", weit ? seite * (29 + weit * 9) : (z === 2 ? -9 : 0));
      d.wurzel.style.setProperty("--y", weit ? 11 + weit * 2 : 0);
      d.wurzel.style.setProperty("--aus", seite * 3);
      d.wurzel.style.setProperty("--s", weit ? Math.max(0.5 - (weit - 1) * 0.12, 0.2) : 1);
      d.wurzel.style.zIndex = z - weit;
      d.wurzel.toggleAttribute("data-vorn", !weit);
      d.griff.setAttribute("aria-label", weit ? `${d.o.kurz} nach vorn holen` : (d.treiber ? d.treiber.tun : d.o.kurz));
      d.text.toggleAttribute("data-weg", !!weit);
      if (d.bedienung) d.bedienung.toggleAttribute("data-weg", !!weit);
    });
    bank.style.setProperty("--schein", dinge[n].o.schein || "transparent");
    if (!still) ansage.textContent = `Vorn: ${dinge[n].o.titel}`;
    regen();
  }

  const regen = () => { const t = dinge[vorn].treiber; if (t && t.regung) t.regung(); };

  dinge.forEach((d, k) => {
    /* Vor dem Klick anmelden: ein Wisch schluckt den Klick danach. */
    if (d.treiber && d.treiber.wisch) wischen(d.griff, () => k === vorn, d.treiber.wisch);
    d.griff.addEventListener("click", () => {
      if (k !== vorn) { stelle(k); return; }
      if (d.treiber) { d.treiber.tippe(); regen(); }
    });
  });

  /* Clawd schaut dem Zeiger nach. */
  bank.addEventListener("pointermove", (e) => {
    if (!mqFein.matches || mqRuhe.matches) return;
    regen();
    const r = bank.getBoundingClientRect();
    const x = Math.min(Math.max(((e.clientX - r.left) / r.width - 0.5) * 2, -1), 1);
    for (const d of dinge) if (d.treiber && d.treiber.schau) d.treiber.schau(x);
  });

  /* Die Bilder liegen vier Schirme tief: erst holen, wenn der Teil
     näherkommt, und gleich dekodieren (siehe `entwickeln`). */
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

  /* Der Lichtpunkt aus Teil 03 fällt ins vordere Display und schaltet es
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
    const sx = rb.width / 2, sy = 60 - rb.top;
    punkt.style.transform = `translate(${(sx + (zx - sx) * e).toFixed(1)}px, ${(sy + (zy - sy) * e).toFixed(1)}px)`;
    punkt.style.opacity = (q > 0 && q < 1 ? Math.min(q * 4, (1 - q) * 5, 1) : 0).toFixed(3);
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
  mqRuhe.addEventListener("change", plane);
}

const buehnen = [];

const builders = {

  start(sec, p) {
    sec.classList.add("part--buehne");
    const buehne = el("div", "buehne");

    const kopf = el("div", "buehne__text");
    add(kopf, el("p", "part__num mono", `${p.num} — ${p.label}`));
    add(kopf, el("p", "mono", p.eyebrow));
    buehne.appendChild(kopf);

    const zoomer = el("div", "zoomer");
    zoomer.appendChild(figur(p.figur));

    const d = p.figur.displayBox;
    const fenster = el("div", "fenster");
    fenster.style.left = d.x + "%";
    fenster.style.top = d.y + "%";
    fenster.style.width = d.w + "%";
    fenster.style.height = d.h + "%";
    const innen = el("div", "innen");
    fenster.appendChild(innen);
    zoomer.appendChild(fenster);
    buehne.appendChild(zoomer);

    const fuss = el("div", "buehne__text");
    add(fuss, el("p", "part__text", p.claim));
    add(fuss, hint(p));
    buehne.appendChild(fuss);

    sec.appendChild(buehne);
    /* Der Treiber wird erst gestartet, wenn Teil 02 im DOM steht —
       er braucht dessen Sektion als Heimat für den Vorspann. */
    buehnen.push(zoom(sec, buehne, zoomer, fenster, innen, d));
  },

  ueber(sec, p) {
    add(sec, el("p", "part__num mono", `${p.num} — ${p.label}`));

    /* Der erste Absatz ist der Vorspann: er läuft im Rückdisplay und
       füllt beim Hineinzoomen den Schirm. Hier stehen die übrigen. */
    const [vorspann, ...rest] = p.paragraphs;
    const knoten = rest.map((a) => {
      const n = absatz(a.text, a.objects);
      sec.appendChild(n);
      return n;
    });
    fuellenBeimScrollen(knoten);

    if (vorspann && buehnen.length) {
      buehnen[0].vorspann(absatz(vorspann.text, vorspann.objects), sec);
    }

    add(sec, backlink(p.backlink));
  },

  fotografie(sec, p) {
    add(sec, el("p", "part__num mono", `${p.num} — ${p.label}`));
    /* Die Linie, die Teil 02 zurücklässt, ist die Oberkante des Bogens. */
    const linie = el("div", "linie");
    linie.setAttribute("aria-hidden", "true");
    sec.appendChild(linie);
    add(sec, el("h2", "part__heading", p.heading));

    /* Alles in einer Klammer, damit sich der Bogen beim Hinausscrollen
       als Ganzes zusammenzieht — die Bilder sammeln sich, bevor der
       Lichtpunkt in Teil 04 das Display einschaltet. */
    const bogen = el("div", "bogen");
    const blaetter = [];
    for (const serie of p.sets) {
      const box = el("div", "bogen__serie");
      const kopf = el("div", "bogen__kopf");
      kopf.appendChild(el("span", null, serie.titel));
      const zahl = serie.bilder.length;
      kopf.appendChild(el("span", null, zahl === 1 ? "1 Bild" : `${zahl} Bilder`));
      box.appendChild(kopf);

      const raster = el("div", "bogen__blaetter");
      serie.bilder.forEach((src, i) => {
        const blatt = el("figure", "blatt");
        const img = el("img");
        img.loading = "lazy";
        img.decoding = "async";
        /* Jedes Bild bekommt seine Nummer in den Alt-Text: 21-mal
           derselbe Satz waere fuer einen Screenreader wertlos. */
        img.alt = zahl === 1 ? serie.alt : `${serie.alt}, Bild ${i + 1} von ${zahl}`;
        /* src kommt erst aus dem Beobachter — siehe `entwickeln`. */
        img.dataset.src = src;
        blatt.appendChild(img);
        const nr = el("figcaption", "blatt__nr", String(i + 1).padStart(2, "0"));
        blatt.appendChild(nr);
        raster.appendChild(blatt);
        blaetter.push(blatt);
      });
      if (serie.satz) raster.appendChild(el("p", "bogen__satz", serie.satz));
      box.appendChild(raster);
      bogen.appendChild(box);
    }
    sec.appendChild(bogen);

    entwickeln(blaetter);
    linieZiehen(sec, linie);
    zusammenziehen(sec, bogen);
    add(sec, hint(p));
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
      if (o.link) {
        const a = el("a", "werk__link", o.link.label);
        a.href = o.link.href; a.target = "_blank"; a.rel = "noopener";
        text.appendChild(a);
      }
      if (o.foto) {
        const f = el("figure", "werk__foto");
        const fi = el("img");
        fi.dataset.src = o.foto.bild;
        fi.alt = o.foto.alt;
        fi.decoding = "async";
        [fi.width, fi.height] = o.foto.mass;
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
    add(sec, el("h2", "part__heading", p.heading));

    /* Dieselbe Fuell-Mechanik wie Teil 02: die Story endet, wo sie
       angefangen hat. Ohne Objekte — das Ende darf ruhig sein. */
    const satz = absatz(p.text, null);
    sec.appendChild(satz);
    fuellenBeimScrollen([satz]);

    const mail = el("a", "hallo__mail", p.mail);
    mail.href = `mailto:${p.mail}`;
    sec.appendChild(mail);

    const rows = el("div", "hallo__rows");
    const ig = el("a", null, p.instagram.label);
    ig.href = p.instagram.href; ig.target = "_blank"; ig.rel = "noopener";
    rows.appendChild(ig);

    const tel = el("a", null, p.telefon.label);
    tel.href = p.telefon.href;
    rows.appendChild(tel);
    rows.appendChild(el("span", "mono", p.telefon.note));
    sec.appendChild(rows);

    add(sec, backlink(p.backlink));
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

  /* Sektion ERST einhaengen, dann fuellen: `loading="lazy"` greift nur
     bei Bildern, die im Dokument haengen. An einem losgeloesten <img>
     startet `src` den Abruf sofort und das Attribut bleibt wirkungslos —
     gemessen: alle 21 Blaetter luden beim Laden der Seite, 1972 px unter
     dem Schirm. */
  main.appendChild(sec);
  builders[p.id](sec, p);
}

for (const b of buehnen) b.los();

/* Footer */
const foot = el("footer", "foot mono");
foot.appendChild(el("span", null, CONTENT.copyright));
const fl = el("div", "foot__links");
for (const r of CONTENT.rechtliches) {
  const a = el("a", null, r.label);
  a.href = r.href;
  fl.appendChild(a);
}
/* Kein zweiter Startseiten-Link hier: den trug der Footer, solange
   Teil 05 keinen eigenen Ausgang hatte. Seit Durchgang 8 steht der
   benannte Weg zurueck sechs Zeilen darueber im Inhalt. */
foot.appendChild(fl);
main.appendChild(foot);

/* Feste Rechtsleiste — in Deutschland Pflicht und darf nicht erst nach
   fünf Teilen auftauchen. Mobil übernimmt der Footer (siehe CSS). */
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
   hier faellt nur die Entscheidung, welcher Grund gilt. Paper → dunkel
   vor Teil 03, dunkel → paper vor Teil 05: so schliesst sich der Bogen. */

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
updateGround();
