/* ═══════════════════════════════════════════════════════════════
   story.js — Durchgang 0: baut die fünf Teile aus CONTENT.

   Hier steht bewusst KEIN Text. Alles kommt aus content.js, damit ein
   neuer Satz oder ein neues Foto später eine Zeile ist und kein
   Eingriff in vier Übergänge (Guide Kap. 09).

   Noch ohne Flipbook, Übergänge und Projektor — die kommen ab
   Durchgang 3. Was jetzt steht: Struktur, Texte, Grundwechsel.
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

/* ---------- Teil 04: der Diaprojektor ----------

   Der Strahl wird aus echten Rects aufgespannt: Linse (am erzeugten
   Bild gemessen, siehe content.js) und die linke Kante des Dias. Feste
   Werte waeren auf dem naechsten Schirm falsch. */

function projektor(sec, buehne, t) {
  let i = -1;

  /* Projektor und Dias liegen vier Schirme tief. Sie erst holen, wenn
     der Teil naeherkommt, und gleich dekodieren: sonst kostet der erste
     Durchlauf ein Bild von 142 ms (gemessen) und 62 KB beim Laden der
     Seite, die dort niemand braucht. */
  let nah = false;
  function bildLaden(k) {
    if (!nah) return;
    const img = t.bilder[k];
    if (!img || !img.dataset.src) return;
    img.src = img.dataset.src;
    delete img.dataset.src;
    if (img.decode) img.decode().catch(() => {});
  }
  const naeher = new IntersectionObserver((es) => {
    if (!es.some((e) => e.isIntersecting)) return;
    naeher.disconnect();
    nah = true;
    const pimg = t.knopf.querySelector("img");
    if (pimg.dataset.src) {
      pimg.src = pimg.dataset.src;
      delete pimg.dataset.src;
      if (pimg.decode) pimg.decode().catch(() => {});
    }
    bildLaden(i);
  }, { rootMargin: "100% 0px" });
  naeher.observe(buehne);

  function zeige(n, blinken) {
    const neu = (n + t.slides.length) % t.slides.length;
    if (neu === i) return;
    const d = t.slides[neu];

    const setzen = () => {
      i = neu;
      bildLaden(neu);
      t.bilder.forEach((img, k) => img.classList.toggle("an", k === neu));
      t.nr.textContent = `${String(neu + 1).padStart(2, "0")} / ${String(t.slides.length).padStart(2, "0")}`;
      t.tag.textContent = d.tag;
      t.titel.textContent = d.titel;
      t.satz.textContent = d.text;
      if (d.link) {
        t.link.textContent = d.link.label;
        t.link.href = d.link.href;
        t.link.hidden = false;
      } else {
        t.link.hidden = true;
        t.link.removeAttribute("href");
      }
      for (const b of t.magazin.children) {
        b.setAttribute("aria-current", String(+b.dataset.i === neu));
      }
    };

    /* Kurzer Aussetzer wie beim echten Magazin — aber nur beim
       Weiterschalten, nicht beim ersten Aufbau. */
    if (blinken && !mqRuhe.matches) {
      t.dia.classList.add("wechsel");
      setTimeout(() => { setzen(); t.dia.classList.remove("wechsel"); }, 110);
    } else {
      setzen();
    }
  }

  t.slides.forEach((d, k) => {
    const b = el("button");
    b.type = "button";
    b.dataset.i = k;
    b.setAttribute("aria-label", `${k + 1}. Arbeit: ${d.titel}`);
    b.addEventListener("click", () => zeige(k, true));
    t.magazin.appendChild(b);
  });

  t.knopf.addEventListener("click", () => zeige(i + 1, true));
  t.dia.addEventListener("click", () => zeige(i + 1, true));
  sec.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") { zeige(i + 1, true); e.preventDefault(); }
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") { zeige(i - 1, true); e.preventDefault(); }
  });

  zeige(0, false);

  /* --- Strahl und Oeffnen --- */
  function spannen() {
    const rb = buehne.getBoundingClientRect();
    const rk = t.knopf.getBoundingClientRect();
    const rd = t.dia.getBoundingClientRect();
    if (!rb.width || !rk.width) return;
    t.svg.setAttribute("viewBox", `0 0 ${rb.width} ${rb.height}`);

    const lx = rk.left - rb.left + rk.width * t.lens.x / 100;
    const ly = rk.top - rb.top + rk.height * t.lens.y / 100;
    const dx = rd.left - rb.left;
    const dy = rd.top - rb.top;

    /* Nicht fest auf die linke Kante zielen: welche Kante das Dia der
       Linse zuwendet, haengt vom Umbruch ab (untereinander oder
       nebeneinander). Also die beiden Ecken nehmen, die von der Linse
       aus den groessten Winkel aufspannen — die Silhouette des Dias.
       Dann endet der Strahl in jedem Layout genau an seinem Rand. */
    const ecken = [[dx, dy], [dx + rd.width, dy],
                   [dx + rd.width, dy + rd.height], [dx, dy + rd.height]];
    const mx = dx + rd.width / 2 - lx, my = dy + rd.height / 2 - ly;
    const mitte = Math.atan2(my, mx);
    const rel = ecken.map(([x, y]) => {
      let a = Math.atan2(y - ly, x - lx) - mitte;
      while (a > Math.PI) a -= 2 * Math.PI;
      while (a < -Math.PI) a += 2 * Math.PI;
      return { x, y, a };
    }).sort((u, v) => u.a - v.a);
    const c1 = rel[0], c2 = rel[rel.length - 1];

    /* Die Blende an der Linse ist schmal, das Dia ist das breite Ende. */
    const n = Math.hypot(mx, my) || 1;
    const qx = -my / n * 5, qy = mx / n * 5;

    t.keil.setAttribute("points",
      `${lx + qx},${ly + qy} ${c1.x},${c1.y} ${c2.x},${c2.y} ${lx - qx},${ly - qy}`);
    t.grad.setAttribute("x1", lx); t.grad.setAttribute("y1", ly);
    t.grad.setAttribute("x2", lx + mx); t.grad.setAttribute("y2", ly + my);

    t.punkt.dataset.lx = lx;
    t.punkt.dataset.ly = ly;
    /* Startpunkt: oben mittig ueber der Buehne — dort, wo sich der
       Bogen aus Teil 03 gerade zusammengezogen hat. */
    t.punkt.dataset.sx = rb.width / 2;
  }

  let geplant = false;
  function zeichne() {
    geplant = false;
    const r = sec.getBoundingClientRect();
    /* 0, wenn die Sektion noch unten steht; 1, sobald sie zur Haelfte
       durchgelaufen ist. */
    const auf = Math.min(Math.max((innerHeight - r.top) / (innerHeight * 0.75), 0), 1);
    buehne.style.setProperty("--auf", auf.toFixed(3));
    /* Der Lichtpunkt faehrt von oben in die Linse und erlischt dort —
       der Uebergang aus Teil 03 (Guide: "shrink to a dot").

       Sein Takt haengt an der Linse auf dem Schirm, nicht an `auf`:
       gemessen war er mit `auf` am hellsten, waehrend er noch 200 bis
       600 px unter der Schirmkante lag, also nie zu sehen. Jetzt
       beginnt er, wenn die Linse von unten hereinkommt, und erlischt,
       wenn sie auf rund zwei Dritteln Hoehe steht. Start ist eine
       Handbreit unter der oberen Schirmkante, damit die Bahn ganz im
       Bild liegt, egal wie hoch der Schirm ist. */
    const rbTop = buehne.getBoundingClientRect().top;
    const lx = +t.punkt.dataset.lx || 0, ly = +t.punkt.dataset.ly || 0;
    const linseY = rbTop + ly;
    const q = Math.min(Math.max((innerHeight - linseY) / (innerHeight * 0.38), 0), 1);
    const sx = +t.punkt.dataset.sx || 0;
    const sy = -rbTop + 60;
    const e = q * q * (3 - 2 * q);          // weich rein und raus
    t.punkt.style.left = (sx + (lx - sx) * e).toFixed(1) + "px";
    t.punkt.style.top = (sy + (ly - sy) * e).toFixed(1) + "px";
    t.punkt.style.setProperty("--punkt-an", (q > 0 && q < 1 ? Math.min(q * 4, 1) * (1 - q) : 0).toFixed(3));
  }
  const plane = () => { if (!geplant) { geplant = true; requestAnimationFrame(zeichne); } };

  spannen();
  zeichne();
  addEventListener("scroll", plane, { passive: true });
  addEventListener("resize", () => { spannen(); plane(); });
  new ResizeObserver(() => { spannen(); plane(); }).observe(buehne);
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
       Lichtpunkt in Teil 04 in die Linse faehrt. */
    const bogen = el("div", "bogen");
    const blaetter = [];
    for (const serie of p.sets) {
      const box = el("div", "bogen__serie");
      const kopf = el("div", "bogen__kopf");
      kopf.appendChild(el("span", null, serie.titel));
      kopf.appendChild(el("span", null, `${serie.bilder.length} Bilder`));
      box.appendChild(kopf);

      const raster = el("div", "bogen__blaetter");
      serie.bilder.forEach((src, i) => {
        const blatt = el("figure", "blatt");
        const img = el("img");
        img.loading = "lazy";
        img.decoding = "async";
        /* Jedes Bild bekommt seine Nummer in den Alt-Text: 21-mal
           derselbe Satz waere fuer einen Screenreader wertlos. */
        img.alt = `${serie.alt}, Bild ${i + 1} von ${serie.bilder.length}`;
        /* src kommt erst aus dem Beobachter — siehe `entwickeln`. */
        img.dataset.src = src;
        blatt.appendChild(img);
        const nr = el("figcaption", "blatt__nr", String(i + 1).padStart(2, "0"));
        blatt.appendChild(nr);
        raster.appendChild(blatt);
        blaetter.push(blatt);
      });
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
    add(sec, el("p", "part__num mono", `${p.num} — ${p.label}`));
    add(sec, el("h2", "part__heading", p.heading));

    const buehne = el("div", "buehne04");

    /* Der Strahl liegt hinter allem und wird in JS aufgespannt. */
    const svg = document.createElementNS(SVG, "svg");
    svg.setAttribute("class", "strahl");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("preserveAspectRatio", "none");
    const defs = document.createElementNS(SVG, "defs");
    const grad = document.createElementNS(SVG, "linearGradient");
    grad.id = "strahlFarbe";
    grad.setAttribute("gradientUnits", "userSpaceOnUse");
    for (const [off, deck] of [["0%", "0.55"], ["55%", "0.16"], ["100%", "0.05"]]) {
      const st = document.createElementNS(SVG, "stop");
      st.setAttribute("offset", off);
      st.setAttribute("stop-color", "#ff3d8e");
      st.setAttribute("stop-opacity", deck);
      grad.appendChild(st);
    }
    defs.appendChild(grad);
    svg.appendChild(defs);
    const keil = document.createElementNS(SVG, "polygon");
    keil.setAttribute("fill", "url(#strahlFarbe)");
    svg.appendChild(keil);
    buehne.appendChild(svg);

    /* Text, Dia und Projektor — die Reihenfolge im Markup ist die
       Lesereihenfolge; das Raster stellt sie auf breiten Schirmen um. */
    const text = el("div", "dia__text");
    /* Der Diawechsel aendert Titel und Text stillschweigend. Ohne
       aria-live merkt ein Screenreader nichts davon und der Knopf
       "Naechste Arbeit" fuehlt sich an, als passiere nichts. */
    text.setAttribute("aria-live", "polite");
    text.setAttribute("aria-atomic", "true");
    const tag = el("p", "dia__tag");
    const titel = el("h3", "dia__titel");
    const satz = el("p", "dia__satz");
    const link = el("a", "dia__link");
    link.target = "_blank";
    link.rel = "noopener";
    text.append(tag, titel, satz, link);

    const spalte = el("div", "dia-spalte");
    const dia = el("div", "dia");
    const nr = el("span", "dia__nr");
    const bilder = p.slides.map((d, i) => {
      const img = el("img");
      img.loading = i === 0 ? "eager" : "lazy";
      img.decoding = "async";
      img.alt = "";
      img.dataset.src = d.bild;
      dia.appendChild(img);
      return img;
    });
    dia.appendChild(nr);
    spalte.appendChild(dia);

    const magazin = el("div", "magazin");
    magazin.setAttribute("role", "group");
    magazin.setAttribute("aria-label", "Arbeiten");
    spalte.appendChild(magazin);

    const knopf = el("button", "projektor");
    knopf.type = "button";
    const pimg = el("img");
    /* src kommt erst aus dem Beobachter — siehe `projektor`. */
    pimg.dataset.src = p.projektor.bild;
    pimg.alt = "";
    pimg.width = 800; pimg.height = 645;
    knopf.appendChild(pimg);
    knopf.setAttribute("aria-label", "Nächste Arbeit zeigen");

    const punkt = el("div", "punkt");
    punkt.setAttribute("aria-hidden", "true");

    buehne.append(text, spalte, knopf, punkt);
    sec.appendChild(buehne);

    projektor(sec, buehne, { svg, keil, grad, dia, bilder, nr, tag, titel, satz, link,
                             magazin, knopf, punkt, lens: p.projektor.lens, slides: p.slides });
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
