/* ═══════════════════════════════════════════════════════════════
   panel.js — die Screens des Launch Panels, die wirklich etwas tun.

   Shortcuts fährt durch die Seite, der Timer läuft beim Scrollen mit,
   und die Freigabe lässt es glitzern. Jede Funktion baut einen Screen
   für das Band in story.js.

   `el`, `svgEl`, `wege` und `mqRuhe` kommen aus story.js; diese Datei
   lädt davor, ruft sie aber erst beim Aufbauen auf.
   ═══════════════════════════════════════════════════════════════ */

const ZEICHEN = {
  fotos: ["M3 8.2h4l1.6-2.4h6.8L17 8.2h4v10.6H3z", "M12 16.6a3.4 3.4 0 1 0 0-6.8 3.4 3.4 0 0 0 0 6.8z"],
  polaroid: ["M4.5 3.5h15v17h-15z", "M7.3 6.3h9.4v8.4H7.3z"],
  werdegang: ["M4.5 7h15v13.5h-15z", "M10 7V3.5h4V7", "M9.4 13.2a1.7 1.7 0 1 0 0-3.4 1.7 1.7 0 0 0 0 3.4z", "M7 16.8h4.8M14.4 11.4h2.6M14.4 14.6h2.6"],
  kontakt: ["M3 5.5h18v13H3z", "M3.4 6l8.6 7 8.6-7"],
};
const zeichen = (name) => {
  const s = svgEl("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" });
  for (const d of ZEICHEN[name]) s.appendChild(svgEl("path", { d }));
  return s;
};
const taster = (klasse, text, tu) => {
  const b = el("button", klasse, text);
  b.type = "button";
  b.addEventListener("click", tu);
  return b;
};

const panelScreens = {
  kacheln(s) {
    const n = el("div", "schirm schirm--kacheln");
    for (const k of s.kacheln) {
      const b = taster("kachel", null, (e) => wege[k.weg](e.detail === 0));
      b.dataset.weg = k.weg;
      const i = el("i");
      i.appendChild(zeichen(k.weg));
      b.append(i, el("span", null, k.label));
      n.appendChild(b);
    }
    return n;
  },

  timer(s, o) {
    const n = el("div", "schirm schirm--timer");
    const uhr = el("div", "uhr"), zeit = el("b"), lage = el("span");
    const ringe = [ring(uhr)];
    uhr.append(lage, zeit);
    const wahl = el("div", "schirm__reihe"), tun = el("div", "schirm__reihe schirm__reihe--unten");
    const vorgaben = s.minuten.map((m) => {
      const b = taster("vorgabe", `${m}'`, () => { stelle(m); });
      b.setAttribute("aria-label", `${m} Minuten`);
      wahl.appendChild(b);
      return b;
    });
    const zurueck = taster("still", s.tun.reset, () => stelle(minuten));
    const los = taster("los", "", () => (ende ? halte() : starte()));
    tun.append(zurueck, los);
    n.append(uhr, wahl, tun);

    /* Läuft beim Scrollen unten rechts mit und bringt einen zurück. */
    const mit = taster("mitlauf", null, () => wege.timer());
    mit.hidden = true;
    ringe.push(ring(mit));
    const mitZeit = el("b");
    mit.appendChild(mitZeit);
    const meldung = el("p", "sr");
    meldung.setAttribute("role", "status");
    document.body.append(mit, meldung);

    let minuten = s.start, rest = 0, ende = 0, takt = 0, fertig = false, imBild = false;
    const seitentitel = document.title;

    function zeige() {
      const sek = Math.ceil(rest / 1000), text = fertig ? s.fertig : `${Math.floor(sek / 60)}:${String(sek % 60).padStart(2, "0")}`;
      zeit.textContent = mitZeit.textContent = text;
      lage.textContent = ende || fertig ? s.name : s.bereit;
      los.textContent = ende ? s.tun.pause : (rest < minuten * 60000 && !fertig ? s.tun.weiter : s.tun.start);
      zurueck.disabled = !ende && rest === minuten * 60000;
      vorgaben.forEach((b, k) => b.setAttribute("aria-pressed", String(s.minuten[k] === minuten)));
      for (const r of ringe) r.style.strokeDashoffset = fertig ? 0 : 1 - rest / (minuten * 60000);
      for (const k of [n, mit]) k.toggleAttribute("data-fertig", fertig);
      mit.hidden = imBild || (!fertig && !ende && rest === minuten * 60000);
      mit.setAttribute("aria-label", `${fertig ? s.meldung : `${s.name}, noch ${text}.`} ${s.zumPanel}`);
      document.title = ende || fertig ? `${text} · ${seitentitel}` : seitentitel;
    }
    function halte() {
      clearInterval(takt);
      if (ende) rest = Math.max(ende - Date.now(), 0);
      ende = 0;
      zeige();
    }
    function stelle(m) {
      clearInterval(takt);
      fertig = false;
      ende = 0;
      minuten = m;
      rest = m * 60000;
      zeige();
    }
    function starte() {
      if (fertig) stelle(minuten);
      ende = Date.now() + rest;
      clearInterval(takt);
      takt = setInterval(() => {
        rest = Math.max(ende - Date.now(), 0);
        if (rest) { zeige(); return; }
        clearInterval(takt);
        ende = 0;
        fertig = true;
        zeige();
        meldung.textContent = s.meldung;
        feiere();
      }, 250);
      zeige();
    }
    /* Wer gerade in einem anderen Tab arbeitet, soll es noch sehen. */
    function feiere() {
      if (document.hidden) { document.addEventListener("visibilitychange", feiere, { once: true }); return; }
      glitzer(o.funke);
      setTimeout(() => { if (fertig) stelle(minuten); }, 9000);
    }
    new IntersectionObserver(([e]) => { imBild = e.isIntersecting; zeige(); }, { threshold: 0.4 }).observe(n);
    stelle(minuten);
    return n;
  },

  freigabe(s, o) {
    const n = el("div", "schirm schirm--freigabe");
    const kopf = el("p", "schirm__kopf");
    kopf.append(el("b", null, s.marke), el("span", null, s.wer));
    const frage = el("p", "schirm__frage"), plan = el("ol", "schirm__plan"), tun = el("div", "schirm__reihe schirm__reihe--unten");
    frage.setAttribute("aria-live", "polite");
    for (const p of s.plan) plan.appendChild(el("li", null, p));
    const nein = taster("nein", s.nein.taste, () => antworte("nein")), ja = taster("ja", s.ja.taste, () => antworte("ja"));
    tun.append(nein, ja);
    n.append(kopf, frage, plan, tun);

    let uhr = 0;
    function frag() {
      delete n.dataset.antwort;
      frage.textContent = s.frage;
      nein.disabled = ja.disabled = false;
    }
    function antworte(was) {
      if (n.dataset.antwort) return;
      n.dataset.antwort = was;
      frage.textContent = s[was].antwort;
      if (was === "ja") glitzer(o.funke);
      clearTimeout(uhr);
      uhr = setTimeout(frag, 5500);
    }
    frag();
    return n;
  },
};

/* Zwei Kreise übereinander; der obere nimmt mit `strokeDashoffset` ab. */
function ring(wohin) {
  const s = svgEl("svg", { viewBox: "0 0 100 100", "aria-hidden": "true", class: "ring" });
  s.appendChild(svgEl("circle", { cx: 50, cy: 50, r: 45 }));
  const lauf = svgEl("circle", { cx: 50, cy: 50, r: 45, pathLength: 1, class: "ring__lauf" });
  s.appendChild(lauf);
  wohin.appendChild(s);
  return lauf;
}

/* ---------- Einhornglitzer ----------
   Regnet über den ganzen Schirm, egal wo man gerade steht. Die Farben
   sind derselbe Funke, im Farbkreis gedreht. */
function glitzer(funke) {
  if (document.querySelector(".glitzer")) return;
  const feld = el("div", "glitzer");
  feld.setAttribute("aria-hidden", "true");
  document.body.appendChild(feld);
  const farben = [0, 0, 0, -55, -150, 72], h = innerHeight;
  const alle = Array.from({ length: Math.round(Math.min(Math.max(innerWidth / 13, 38), 96)) }, () => {
    const n = el("img");
    n.src = funke;
    n.alt = "";
    const gr = 12 + Math.random() ** 2 * 44, farbe = farben[Math.floor(Math.random() * farben.length)];
    n.style.cssText = `width:${gr}px;left:${(Math.random() * 104 - 2).toFixed(1)}%;${farbe ? `filter:hue-rotate(${farbe}deg)` : ""}`;
    feld.appendChild(n);
    if (mqRuhe.matches) {
      n.style.top = `${(Math.random() * 100).toFixed(1)}%`;
      return n.animate([{ opacity: 0 }, { opacity: 0.9, offset: 0.25 }, { opacity: 0.9, offset: 0.7 }, { opacity: 0 }], { duration: 3200, fill: "both" }).finished;
    }
    const weit = (Math.random() - 0.5) * 190, drall = (Math.random() - 0.5) * 900, bogen = Math.random() * 40 + 14, takt = Math.random() * 6;
    return n.animate(Array.from({ length: 13 }, (_, k) => {
      const t = k / 12;
      return {
        transform: `translate(${(weit * t + Math.sin(takt + t * 9) * bogen).toFixed(1)}px, ${(-70 + (h + 140) * t).toFixed(1)}px) rotate(${(drall * t).toFixed(0)}deg) scale(${(0.72 + 0.28 * Math.sin(takt + t * 21)).toFixed(2)})`,
      };
    }), { duration: 2300 + Math.random() * 2400, delay: Math.random() * 1500, easing: "cubic-bezier(0.3, 0.1, 0.7, 1)", fill: "both" }).finished;
  });
  Promise.allSettled(alle).then(() => feld.remove());
}
