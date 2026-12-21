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

/* ---------- Die fünf Teile ---------- */

/* ---------- Die Figur (Teil 01) ----------

   Aufbau: ein <img> mit dem Standbild, darüber deckend ein <canvas>.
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

  const video = el("video", "figur__druck");
  /* Ohne src wird gar nichts abgerufen; die Quelle setzt druck(),
     wenn der Browser Luft hat. Mit src und preload="none" schickt
     Chrome trotzdem einen Erstabruf, den das Laden dann abbricht. */
  video.preload = "none";
  video.muted = true;              // stumm, und es gibt keine Tonspur
  video.playsInline = true;
  video.setAttribute("aria-hidden", "true");
  box.appendChild(video);

  const d = f.displayBox;
  const schirm = el("div", "figur__schirm");
  schirm.style.left = d.x + "%";
  schirm.style.top = d.y + "%";
  schirm.style.width = d.w + "%";
  schirm.style.height = d.h + "%";
  schirm.setAttribute("aria-hidden", "true");
  box.appendChild(schirm);

  druck(box, f.druck, dreh(box, canvas));
  return box;
}

/* Die Drehung selbst. Alles, was Zustand hat, bleibt in dieser Funktion. */
function dreh(box, canvas) {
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
    if (geladen || mqRuhe.matches || !mqFein.matches) return;
    geladen = true;
    await Promise.all(Array.from({ length: FB.count }, (_, i) => {
      const im = new Image();
      im.decoding = "async";
      im.src = frameUrl(i);
      /* decode() statt onload: erst danach ist das Bild wirklich
         zeichenbereit, sonst stockt der erste Durchlauf. */
      return im.decode().then(() => { bilder[i] = im; }, () => {});
    }));
    if (!bilder[NEUTRAL]) { geladen = false; return; }   // nichts da: Standbild bleibt
    bereit = true;
    groesse();
    male(NEUTRAL);
    canvas.classList.add("is-on");
    addEventListener("pointermove", amZeiger, { passive: true });
    ruheTimer = setTimeout(idleStart, IDLE_AFTER);
  }

  /* ----- An- und abschalten ----- */

  new IntersectionObserver((eintraege) => {
    sichtbar = eintraege[0].isIntersecting;
    if (sichtbar) {
      laden();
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

  mqFein.addEventListener("change", () => { if (sichtbar) laden(); });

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

  box.addEventListener("click", los);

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

const builders = {

  start(sec, p) {
    add(sec, el("p", "part__num mono", `${p.num} — ${p.label}`));
    add(sec, el("p", "mono", p.eyebrow));
    add(sec, figur(p.figur));
    add(sec, stub("Das Display — Durchgang 5",
      "Drehung und Druck laufen. Es folgt: Teil 02 live auf dem " +
      "Rückdisplay, und der Übergang dort hinein."));
    add(sec, el("p", "part__text", p.claim));
    add(sec, hint(p));
  },

  ueber(sec, p) {
    add(sec, el("p", "part__num mono", `${p.num} — ${p.label}`));
    for (const abs of p.paragraphs) {
      const n = el("p", "part__text", abs.text);
      /* Die Objekte hängen in Durchgang 5 hinter ihren Wörtern.
         Solange sie fehlen, bleibt der Satz unangetastet lesbar. */
      n.dataset.objects = abs.objects.map((o) => `${o.after}:${o.asset}`).join(",");
      sec.appendChild(n);
    }
    add(sec, stub("Fülltext und Objekte — Durchgang 5",
      "Der Absatz füllt sich beim Scrollen von blass zu Tusche, " +
      "vier 3D-Objekte stehen hinter ihren Wörtern."));
    add(sec, backlink(p.backlink));
  },

  fotografie(sec, p) {
    add(sec, el("p", "part__num mono", `${p.num} — ${p.label}`));
    add(sec, el("h2", "part__heading", p.heading));
    const anzahl = p.sets.reduce((s, x) => s + x.bilder.length, 0);
    add(sec, stub("Bilder — Durchgang 6",
      `${anzahl} Bilder aus ${p.sets.length} Serien (${p.sets.map((s) => s.titel).join(", ")}). ` +
      "Sie regnen herein und stapeln sich, mit dem Zeiger wegschiebbar. " +
      "Die Dateien liegen schon optimiert im Repo."));
    add(sec, hint(p));
  },

  gebaut(sec, p) {
    add(sec, el("p", "part__num mono", `${p.num} — ${p.label}`));
    add(sec, el("h2", "part__heading", p.heading));
    /* Die Dias stehen jetzt schon als Liste im DOM — damit der Inhalt
       auch ohne JS-Effekte und für Screenreader vollständig da ist. */
    const ol = el("ol", "part__text");
    for (const s of p.slides) {
      const li = el("li");
      li.appendChild(el("strong", null, s.titel + " — "));
      li.appendChild(document.createTextNode(s.text));
      if (s.link) {
        const a = el("a", null, " " + s.link.label);
        a.href = s.link.href;
        a.target = "_blank";
        a.rel = "noopener";
        li.appendChild(a);
      }
      ol.appendChild(li);
    }
    sec.appendChild(ol);
    add(sec, stub("Diaprojektor — Durchgang 7",
      "Der Lichtpunkt aus Teil 03 fliegt in die Linse, der Strahl öffnet sich, " +
      "die Arbeiten liegen auf der Wand."));
    add(sec, hint(p));
  },

  hallo(sec, p) {
    add(sec, el("p", "part__num mono", `${p.num} — ${p.label}`));
    add(sec, el("h2", "part__heading", p.heading));
    add(sec, el("p", "part__text", p.text));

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

  builders[p.id](sec, p);
  main.appendChild(sec);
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
const home = el("a", null, "Startseite");
home.href = "/";
fl.appendChild(home);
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

/* ---------- Grundwechsel hell ↔ dunkel ----------
   Der Teil, der die Mitte des Bildschirms schneidet, bestimmt den Grund
   der ganzen Seite. Ab Durchgang 6 übernimmt das der Übergang; bis dahin
   zeigt das schon, ob der Bogen trägt. */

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
