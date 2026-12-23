/* Making-of als Kontaktbogen: jedes Bild ein echter Entwurf, die Lupe zeigt
   ihn groß, darunter steht die Anmerkung dazu. Mit der Maus folgt die Lupe
   dem Zeiger. Mit dem Finger schiebt man sie wie eine echte Lupe von
   irgendwo auf dem Blatt aus, so verdeckt die Hand das Bild nicht. */
function kontaktbogen(flaeche, o) {
  const { gross, lupe: fassungBild, start, hoch, bilder } = o.bogen;
  const seitlich = o.mass[1] / o.mass[0];
  const mqSchmal = matchMedia("(max-width: 640px)");
  const ZMAX = 3.1;

  flaeche.classList.add("lampe");
  const lupe = el("div", "lupe");
  lupe.setAttribute("aria-hidden", "true");
  const glas = el("div", "lupe__glas");
  const bild = el("img", "lupe__bild");
  bild.dataset.src = o.bild;
  const fassung = el("img", "lupe__fassung");
  fassung.dataset.src = fassungBild;
  for (const b of [bild, fassung]) { b.alt = ""; b.decoding = "async"; }
  bild.style.width = `${ZMAX * o.breit}cqw`;
  glas.appendChild(bild);
  lupe.append(glas, fassung);
  flaeche.after(lupe);

  /* Hinten auf der Bank liegt die Lupe mitten auf dem Blatt, sonst ragt sie
     über die Nachbarn. */
  const RUHE = 10;

  /* Mitte der Lupe in Prozent des Bilds, z = Vergrößerung. */
  const mitte = (n) => { const [x, y, w] = bilder[n].feld; return { x: x + w / 2, y: y + hoch / 2 }; };
  const nah = (n) => (bilder[n].feld[2] > 20 ? 0.68 : 1) * (mqSchmal.matches ? 3.1 : 2.45);
  let i = start, vorn = false, warVorn = false, takt = 0, davor = 0;
  let ist = { ...mitte(RUHE), z: nah(RUHE) }, ziel = { ...ist };

  function setze() {
    const d = mqSchmal.matches ? 42 : 31, b = o.breit;
    const x = ist.x / 100 * b, y = ist.y / 100 * b * seitlich;
    lupe.style.width = `${d}cqw`;
    lupe.style.transform = `translate(${(x - d / 2).toFixed(3)}cqw, ${(y - d / 2).toFixed(3)}cqw)`;
    /* Unten auf dem Blatt läge der Griff über der Anmerkung: dort zeigt er
       nach oben. */
    fassung.style.transform = `rotate(${(-84 * sanft(klemme((ist.y - 58) / 20, 0, 1))).toFixed(2)}deg)`;
    bild.style.transform = `translate(${(d / 2 - x * ist.z).toFixed(3)}cqw, ${(d / 2 - y * ist.z).toFixed(3)}cqw) scale(${(ist.z / ZMAX).toFixed(4)})`;
  }

  function lauf(jetzt) {
    const dt = Math.min(jetzt - davor, 50);
    davor = jetzt;
    const k = 1 - Math.exp(-dt / 90);
    let rest = 0;
    for (const a of ["x", "y", "z"]) {
      const weg = ziel[a] - ist[a];
      ist[a] += weg * k;
      rest = Math.max(rest, Math.abs(weg) * (a === "z" ? 10 : 1));
    }
    if (rest < 0.03) { ist = { ...ziel }; takt = 0; } else takt = requestAnimationFrame(lauf);
    setze();
  }

  function fahre(neu) {
    ziel = { ...ziel, ...neu };
    if (mqRuhe.matches) { ist = { ...ziel }; setze(); return; }
    if (!takt) { davor = performance.now(); takt = requestAnimationFrame(lauf); }
  }

  /* ---- Anmerkungen ---- */
  const box = el("div", "notiz");
  const knopf = (zeichen, name, schritt) => {
    const b = el("button", "notiz__knopf", zeichen);
    b.type = "button";
    b.setAttribute("aria-label", name);
    b.addEventListener("click", () => blaettere(schritt));
    return b;
  };
  /* Alle Anmerkungen liegen übereinander: die längste hält die Höhe, sonst
     springt die Seite unter der Lupe. */
  const stapel = el("div", "notiz__stapel");
  const zettel = bilder.map((b) => {
    const n = el("div", "notiz__zettel");
    if (b.zitat) n.appendChild(el("p", "notiz__zitat", `„${b.zitat}“`));
    n.appendChild(el("p", "notiz__satz", b.satz));
    stapel.appendChild(n);
    return n;
  });
  const zahl = el("span", "notiz__zahl mono");
  zahl.setAttribute("aria-hidden", "true");
  const ansage = el("span", "sr");
  ansage.setAttribute("aria-live", "polite");
  const reihe = el("div", "notiz__reihe");
  reihe.append(knopf("←", "Vorheriges Bild", -1), zahl, knopf("→", "Nächstes Bild", 1));
  box.append(reihe, stapel, ansage);

  function merke(n) {
    i = n;
    zettel.forEach((z, k) => z.toggleAttribute("data-an", k === i));
    zahl.textContent = `${i + 1} / ${bilder.length}`;
  }
  const lege = (n) => { merke(n); fahre({ ...mitte(n), z: nah(n) }); };
  function blaettere(schritt) {
    lege((i + schritt + bilder.length) % bilder.length);
    const b = bilder[i];
    ansage.textContent = `Bild ${i + 1} von ${bilder.length}, ${b.weg ? "verworfen" : "behalten"}. ${b.zitat ? `„${b.zitat}“ ` : ""}${b.satz}`;
  }

  const naechstes = (x, y) => {
    let beste = 0, kurz = Infinity;
    bilder.forEach(({ feld: [fx, fy, fw] }, k) => {
      const dx = Math.max(fx - x, 0, x - fx - fw), dy = Math.max(fy - y, 0, y - fy - hoch);
      const w = dx * dx + dy * dy;
      if (w < kurz) { kurz = w; beste = k; }
    });
    return beste;
  };
  const schiebe = (x, y) => {
    x = klemme(x, 3, 97);
    y = klemme(y, 12, 97);
    const n = naechstes(x, y);
    if (n !== i) merke(n);
    fahre({ x, y, z: nah(n) });
  };

  function halt(griff) {
    const ort = (e) => { const r = griff.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100, r]; };
    let zug = null, schluck = false;
    griff.classList.add("bogengriff");
    griff.addEventListener("pointerdown", (e) => {
      if (vorn && e.isPrimary && e.pointerType !== "mouse") zug = { px: e.clientX, py: e.clientY, x: ziel.x, y: ziel.y, zieht: false };
    });
    griff.addEventListener("pointermove", (e) => {
      if (!vorn || !e.isPrimary) return;
      const [x, y, r] = ort(e);
      if (e.pointerType === "mouse") { schiebe(x, y); return; }
      if (!zug) return;
      const dx = e.clientX - zug.px, dy = e.clientY - zug.py;
      if (!zug.zieht) {
        if (Math.hypot(dx, dy) < 6) return;
        zug.zieht = true;
        griff.setPointerCapture(e.pointerId);
      }
      schiebe(zug.x + dx / r.width * 130, zug.y + dy / r.height * 130);
    });
    const ende = () => {
      if (!zug) return;
      const { zieht } = zug;
      zug = null;
      if (!zieht) return;
      lege(i);
      schluck = true;
      setTimeout(() => { schluck = false; }, 0);
    };
    griff.addEventListener("pointerup", ende);
    griff.addEventListener("pointercancel", ende);
    griff.addEventListener("pointerleave", (e) => { if (vorn && e.pointerType === "mouse") lege(i); });
    griff.addEventListener("click", (e) => { if (schluck) { schluck = false; e.stopImmediatePropagation(); } }, true);
    tippe = (e) => {
      if (!e.detail) { blaettere(1); return; }     // Eingabetaste
      const [x, y] = ort(e);
      lege(naechstes(x, y));
    };
  }
  let tippe = () => blaettere(1);

  merke(i);
  setze();
  mqSchmal.addEventListener("change", () => { if (vorn) lege(i); setze(); });

  return {
    bedienung: box,
    tun: "Nächstes Bild unter die Lupe",
    tippe: (e) => tippe(e),
    halt,
    vorn(an) {
      if (vorn === an) return;
      vorn = an;
      if (!an) { fahre({ ...mitte(RUHE), z: nah(RUHE) }); return; }
      if (warVorn) { lege(i); return; }
      warVorn = true;
      /* Das große Blatt braucht nur, wer den Bogen wirklich ansieht. */
      const g = new Image();
      g.src = gross;
      g.decode().then(() => { delete bild.dataset.src; bild.src = gross; }, () => {});
      if (mqRuhe.matches) { lege(start); return; }
      /* Einmal vom ersten Entwurf zum gewählten: so versteht man die Lupe. */
      lege(0);
      setTimeout(() => { if (i === 0 && vorn) lege(start); }, 1500);
    },
  };
}
