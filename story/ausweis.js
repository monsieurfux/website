/* ═══════════════════════════════════════════════════════════════
   story/ausweis.js — der Ausweis am Band (Teil 03).

   Vorn die drei Bereiche, hinten die Stationen und der Weg zu
   LinkedIn. Er hängt an einem Stift, schwingt beim Scrollen und lässt
   sich anstoßen und ziehen. Ein Klick dreht ihn um.

   `el`, `svgEl` und `mqRuhe` kommen aus story.js; diese Datei lädt
   davor, ruft sie aber erst beim Aufbauen auf.
   ═══════════════════════════════════════════════════════════════ */

function ausweis(d) {
  const wurzel = el("div", "ausweis");
  const riemen = svgEl("svg", { class: "ausweis__riemen", width: 120, "aria-hidden": "true" });
  const haenger = el("div", "ausweis__haenger");
  const karte = el("div", "ausweis__karte");

  /* ---------- Die zwei Seiten ---------- */
  const wendeknopf = (text, label) => {
    const b = el("button", "ausweis__wende mono", text);
    b.type = "button";
    b.setAttribute("aria-label", label);
    const pfeil = svgEl("svg", { viewBox: "0 0 16 16", width: 13, height: 13, "aria-hidden": "true" });
    pfeil.appendChild(svgEl("path", { d: "M13.2 8a5.2 5.2 0 1 1-1.7-3.9M13.4 1.6v3.2h-3.2", fill: "none", stroke: "currentColor", "stroke-width": 1.6, "stroke-linecap": "round", "stroke-linejoin": "round" }));
    b.appendChild(pfeil);
    return b;
  };

  const vorn = el("div", "ausweis__seite ausweis__seite--vorn");
  const bild = el("div", "ausweis__bild");
  const img = el("img");
  img.alt = d.alt;
  img.decoding = "async";
  img.draggable = false;
  bild.appendChild(img);
  const bereiche = el("dl", "ausweis__bereiche");
  for (const b of d.bereiche) {
    const zeile = el("div");
    zeile.append(el("dt", null, b.titel), el("dd", null, b.text));
    bereiche.appendChild(zeile);
  }
  const vornKnopf = wendeknopf("Werdegang", "Ausweis umdrehen: Werdegang ansehen");
  vorn.append(bild, el("p", "ausweis__name", d.name), bereiche, vornKnopf);

  const hinten = el("div", "ausweis__seite ausweis__seite--hinten");
  const stationen = el("ol", "ausweis__stationen");
  for (const s of d.stationen) {
    const li = el("li");
    li.append(el("span", "mono", `${s.zeit} · ${s.wo}`), el("b", null, s.rolle));
    stationen.appendChild(li);
  }
  const mehr = el("a", "ausweis__mehr", d.linkedin.label);
  mehr.href = d.linkedin.href;
  mehr.target = "_blank";
  mehr.rel = "noopener";
  mehr.draggable = false;
  const hintenKnopf = wendeknopf("Leistungen", "Ausweis umdrehen: Leistungen ansehen");
  hinten.append(stationen, mehr, hintenKnopf);

  karte.append(vorn, hinten);
  haenger.append(el("i", "ausweis__klemme"), karte);
  wurzel.append(riemen, haenger, el("i", "ausweis__stift"));

  /* ---------- Umdrehen ---------- */
  let grad = 0;
  const istHinten = () => (grad / 180) % 2 !== 0;
  function wende(richtung) {
    const hatteFokus = karte.contains(document.activeElement);
    grad += 180 * richtung;
    karte.style.transform = `rotateY(${grad}deg)`;
    vorn.inert = istHinten();
    hinten.inert = !istHinten();
    if (hatteFokus) (istHinten() ? hintenKnopf : vornKnopf).focus({ preventScroll: true });
    stoss(richtung * 55);
  }
  hinten.inert = true;
  wege.werdegang = async (tastatur) => {
    const r = wurzel.getBoundingClientRect();
    if (!await gleite(r.top + scrollY - Math.max((innerHeight - r.height) / 2, 0))) return;
    if (!istHinten()) wende(1);
    if (tastatur) hintenKnopf.focus({ preventScroll: true });
  };

  /* ---------- Schwingen ----------
     Zwei Federn: die Klemme am Band (x, y neben ihrer Ruhelage), und die
     Karte, die der Schräge des Bands hinterherhängt (w in Grad). Steht
     alles still, steht auch die Schleife. */
  let x = 0, y = 0, w = -2, vx = 0, vy = 0, vw = 0;
  let laenge = 190, letzte = 0, raf = 0, sichtbar = false, griff = null, gezogen = false;
  const SCHRITT = 1 / 120;

  function rechne() {
    if (griff && gezogen) {
      const nx = x + (griff.x - x) * 0.16, ny = y + (griff.y - y) * 0.16;
      vx = (nx - x) / SCHRITT; vy = (ny - y) / SCHRITT;
      x = nx; y = ny;
    } else {
      vx += (-30 * x - 3.4 * vx) * SCHRITT;
      vy += (-230 * y - 13 * vy) * SCHRITT;
      x += vx * SCHRITT; y += vy * SCHRITT;
    }
    const soll = schraege() + (istHinten() ? 1.5 : -2);
    vw += (-95 * (w - soll) - 10 * vw) * SCHRITT;
    w += vw * SCHRITT;
  }
  const schraege = () => -Math.atan2(x, laenge + y) * 180 / Math.PI;

  function zeige() {
    const lang = Math.hypot(x, laenge + y) / laenge;
    riemen.style.transform = `rotate(${schraege().toFixed(3)}deg) scaleY(${lang.toFixed(4)})`;
    haenger.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${w.toFixed(3)}deg)`;
    karte.style.setProperty("--glanz", (w * 3.4).toFixed(2));
  }

  let rest = 0;
  function bildlauf(t) {
    raf = 0;
    rest += Math.min(letzte ? (t - letzte) / 1000 : SCHRITT, 0.05);
    letzte = t;
    while (rest >= SCHRITT) { rechne(); rest -= SCHRITT; }
    zeige();
    const soll = schraege() + (istHinten() ? 1.5 : -2);
    const ruht = !griff && Math.abs(x) + Math.abs(y) + Math.abs(w - soll) < 0.3 && Math.abs(vx) + Math.abs(vy) + Math.abs(vw) < 1.5;
    if (ruht || !sichtbar) { letzte = 0; return; }
    raf = requestAnimationFrame(bildlauf);
  }
  const los = () => { if (!raf && sichtbar && !mqRuhe.matches) raf = requestAnimationFrame(bildlauf); };
  /* Am kurzen Band schlägt derselbe Stoß weiter aus, deshalb zählt die
     Länge mit. Die Grenze hält die Karte auch bei schnellem Scrollen im Bild. */
  function stoss(v) {
    if (mqRuhe.matches) return;
    const mass = laenge / 200;
    vx = Math.min(Math.max(vx + v * mass, -150 * mass), 150 * mass);
    los();
  }

  /* ---------- Anfassen ----------
     Erst ab 6 px Weg wird gezogen, darunter ist es ein Klick. Auf dem
     Telefon bleibt senkrecht das Scrollen der Seite (`touch-action`). */
  karte.addEventListener("pointerdown", (e) => {
    if (e.button || mqRuhe.matches) return;
    gezogen = false;
    griff = { id: e.pointerId, sx: e.clientX - x, sy: e.clientY - y, ax: e.clientX, ay: e.clientY, x, y };
  });
  /* Die Maus stößt ihn nur beim Hereinkommen an. Danach hängt er ruhig,
     sonst wackelt der Link unter dem Zeiger weg. */
  let herein = 0;
  karte.addEventListener("pointerenter", (e) => { herein = e.timeStamp; });
  karte.addEventListener("pointermove", (e) => {
    if (!griff) {
      if (e.pointerType === "mouse" && e.timeStamp - herein < 180) stoss(Math.min(Math.max(e.movementX, -24), 24) * 1.4);
      return;
    }
    if (e.pointerId !== griff.id) return;
    if (!gezogen) {
      if (Math.hypot(e.clientX - griff.ax, e.clientY - griff.ay) < 6) return;
      gezogen = true;
      karte.setPointerCapture(e.pointerId);
      wurzel.classList.add("zieht");
    }
    /* Je weiter, desto zäher: das Band ist kein Gummi. */
    const zaeh = (v, max) => max * Math.tanh(v / max);
    griff.x = zaeh(e.clientX - griff.sx, laenge * 0.65);
    griff.y = zaeh(e.clientY - griff.sy, laenge * 0.35);
    los();
  });
  const lassLos = () => {
    if (!griff) return;
    griff = null;
    wurzel.classList.remove("zieht");
    vx = Math.min(Math.max(vx, -450), 450);
    vy = Math.min(Math.max(vy, -400), 400);
    los();
  };
  for (const art of ["pointerup", "pointercancel"]) karte.addEventListener(art, lassLos);
  karte.addEventListener("click", (e) => {
    if (gezogen) { gezogen = false; e.preventDefault(); return; }
    if (e.target.closest("a")) return;
    const r = karte.getBoundingClientRect();
    /* Von der Tastatur kommt keine Stelle, dann nach rechts. */
    wende(e.detail && e.clientX < r.left + r.width / 2 ? -1 : 1);
  });

  let scrollStand = scrollY;
  addEventListener("scroll", () => {
    const weg = scrollY - scrollStand;
    scrollStand = scrollY;
    if (sichtbar) stoss(Math.min(Math.max(weg, -50), 50) * 0.4);
  }, { passive: true });

  /* ---------- Maß nehmen, laden, einschwingen ---------- */
  function miss() {
    laenge = haenger.offsetTop;
    const u = laenge - 14;
    riemen.setAttribute("height", laenge);
    riemen.replaceChildren(
      /* Hinten der dunkle Strang, vorn der helle mit der Schlaufe. */
      svgEl("path", { d: `M64 14L80 14L68 ${u}L54 ${u}Z`, class: "dunkel" }),
      svgEl("path", { d: `M40 14A20 20 0 0 1 80 14L64 14A4 4 0 0 0 56 14L67 ${u}L52 ${u}Z` }),
    );
    zeige();
  }
  new ResizeObserver(miss).observe(wurzel);

  const nah = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    nah.disconnect();
    img.src = d.bild;
  }, { rootMargin: "1200px" });
  nah.observe(wurzel);

  let begruesst = false;
  new IntersectionObserver(([e]) => {
    sichtbar = e.isIntersecting;
    if (sichtbar && !begruesst) { begruesst = true; stoss(140); }
    los();
  }, { threshold: 0.15 }).observe(wurzel);

  return wurzel;
}
