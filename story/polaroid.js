/* ═══════════════════════════════════════════════════════════════
   polaroid.js — nach dem Blitz kommt ein Foto aus der Kamera.

   Es landet klein neben der Figur. Wer es antippt, sieht es groß und
   kann sich dazustellen: Erst dann, und erst nach dem Okay im Browser,
   geht die Webcam an. Das Bild entsteht im Canvas und verlässt den
   Browser nicht. Beim Auslösen, Schließen und Tabwechsel geht die
   Kamera wieder aus.
   ═══════════════════════════════════════════════════════════════ */

const ABZUG = { b: 900, h: 1100, x: 60, y: 60, w: 780, hoch: 800 };

function polaroid(buehne, p, k, platz) {
  const leinwand = (b, h) => Object.assign(el("canvas"), { width: b, height: h });
  const lade = (url) => {
    const i = new Image();
    i.src = url;
    return i.decode().then(() => i);
  };
  const datum = new Date().toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" });

  /* ---------- Das Bild ---------- */
  let teile = null, ich = null, wirzwei = null;
  const hole = () => (teile ||= Promise.all([
    lade(k.bild), lade(p.funke),
    document.fonts.load('italic 400 74px "Fraunces"', "Dennis"), document.fonts.load('400 24px "IBM Plex Mono"', "0"),
  ]).then(([figur, funke]) => {
    ich = stelle(figur, funke, 600, 230);
    wirzwei = stelle(figur, funke, 440, 385);
    return { funke };
  }));

  /* Die Figur einmal fertig legen, mit Schatten und Funke im Display.
     In der Vorschau wird sie sonst 30-mal je Sekunde gerechnet. */
  function stelle(figur, funke, breit, links) {
    const n = leinwand(ABZUG.w, ABZUG.hoch), c = n.getContext("2d"), f = breit / k.mass[0], oben = ABZUG.hoch - 2235 * f;
    c.shadowColor = "rgba(0, 0, 0, 0.5)";
    c.shadowBlur = 46;
    c.shadowOffsetX = -12;
    c.drawImage(figur, links, oben, breit, k.mass[1] * f);
    c.shadowColor = "transparent";
    const d = k.display, x = links + d.x * f, y = oben + d.y * f, w = d.w * f, h = d.h * f;
    const g = c.createRadialGradient(x + w / 2, y + h / 2, 0, x + w / 2, y + h / 2, w * 0.6);
    g.addColorStop(0, "#d3236f");
    g.addColorStop(1, "#3a0a22");
    c.fillStyle = g;
    c.fillRect(x, y, w, h);
    c.drawImage(funke, x + w / 2 - h * 0.36, y + h * 0.14, h * 0.72, h * 0.72);
    return n;
  }

  /* `quelle`: Video oder Standbild vom Besucher, sonst bleibt sein Platz frei. */
  function male(c, quelle, qb, qh) {
    const { b, h, x, y, w, hoch } = ABZUG;
    c.fillStyle = "#fbf7f4";
    c.fillRect(0, 0, b, h);
    c.save();
    c.beginPath();
    c.rect(x, y, w, hoch);
    c.clip();
    c.translate(x, y);
    if (quelle) {
      const s = Math.max(w / qb, hoch / qh), sw = w / s, sh = hoch / s;
      c.save();
      c.translate(w, 0);
      c.scale(-1, 1);   // wie im Spiegel, und etwas nach links: rechts steht Dennis
      c.drawImage(quelle, klemme(qb / 2 - sw * 0.63, 0, qb - sw), (qh - sh) / 2, sw, sh, 0, 0, w, hoch);
      c.restore();
      c.globalCompositeOperation = "soft-light";
      const g = c.createLinearGradient(0, 0, w, hoch);
      g.addColorStop(0, "rgba(255, 214, 226, 0.3)");
      g.addColorStop(1, "rgba(255, 61, 142, 0.45)");
      c.fillStyle = g;
      c.fillRect(0, 0, w, hoch);
      c.globalCompositeOperation = "source-over";
      const v = c.createRadialGradient(w / 2, hoch * 0.45, w * 0.1, w / 2, hoch * 0.5, w * 0.82);
      v.addColorStop(0, "rgba(10, 10, 12, 0)");
      v.addColorStop(0.5, "rgba(10, 10, 12, 0.07)");
      v.addColorStop(1, "rgba(10, 10, 12, 0.46)");
      c.fillStyle = v;
      c.fillRect(0, 0, w, hoch);
    } else {
      const g = c.createRadialGradient(w * 0.62, hoch * 0.46, 0, w * 0.62, hoch * 0.46, w * 0.82);
      g.addColorStop(0, "#ee2f7e");
      g.addColorStop(0.55, "#7a1745");
      g.addColorStop(1, "#16070e");
      c.fillStyle = g;
      c.fillRect(0, 0, w, hoch);
      c.strokeStyle = "rgba(255, 255, 255, 0.8)";
      c.lineWidth = 5;
      c.setLineDash([14, 13]);
      c.lineCap = "round";
      c.beginPath();
      c.ellipse(178, 372, 84, 106, 0, 0, Math.PI * 2);
      c.moveTo(-20, hoch);
      c.bezierCurveTo(-10, 600, 60, 540, 132, 520);
      c.moveTo(224, 520);
      c.bezierCurveTo(262, 530, 292, 548, 318, 576);
      c.stroke();
    }
    c.drawImage(quelle ? wirzwei : ich, 0, 0);
    c.restore();
    c.strokeStyle = "rgba(22, 21, 26, 0.16)";
    c.lineWidth = 2;
    c.setLineDash([]);
    c.strokeRect(x, y, w, hoch);

    c.fillStyle = "#16151a";
    c.textAlign = "center";
    c.font = 'italic 400 74px "Fraunces", Georgia, serif';
    c.fillText(quelle ? p.zeile.zusammen : p.zeile.allein, b / 2, 966);
    c.fillStyle = "rgba(22, 21, 26, 0.62)";
    c.font = '400 25px "IBM Plex Mono", monospace';
    c.fillText(`${p.absender} · ${datum}`, b / 2, 1030);
  }

  /* Zum Mitnehmen liegt es auf dem Rosa der Seite, im Hochformat für
     Instagram und LinkedIn. */
  function verpacke(funke) {
    const n = leinwand(1080, 1350), c = n.getContext("2d");
    const g = c.createLinearGradient(0, 0, 0, 1350);
    g.addColorStop(0, "#fdeff1");
    g.addColorStop(1, "#ffc4da");
    c.fillStyle = g;
    c.fillRect(0, 0, 1080, 1350);
    for (const [x, y, d, w] of [[128, 150, 120, -12], [962, 1200, 170, 14], [956, 108, 62, 8]]) {
      c.save();
      c.translate(x, y);
      c.rotate(w * Math.PI / 180);
      c.drawImage(funke, -d / 2, -d / 2, d, d);
      c.restore();
    }
    c.translate(540, 675);
    c.rotate(-3 * Math.PI / 180);
    c.shadowColor = "rgba(90, 10, 45, 0.35)";
    c.shadowBlur = 60;
    c.shadowOffsetY = 26;
    c.drawImage(bild, -432, -528, 864, 1056);
    return new Promise((ok) => n.toBlob((b) => ok(new File([b], p.datei, { type: "image/jpeg" })), "image/jpeg", 0.92));
  }

  /* ---------- Klein auf der Bühne ---------- */
  const karte = el("button", "pola");
  karte.type = "button";
  karte.hidden = true;
  karte.setAttribute("aria-label", p.ansehen);
  const klein = leinwand(360, 440);
  klein.setAttribute("aria-hidden", "true");
  karte.append(klein, el("span", "pola__ruf", p.ruf));
  buehne.appendChild(karte);

  const lege = () => {
    if (karte.hidden) return;
    const { x, y } = platz(), b = karte.offsetWidth;
    karte.style.left = `${Math.min(x - b / 2, buehne.clientWidth - b - 14)}px`;
    karte.style.top = `${y - karte.offsetHeight / 2}px`;
  };
  new ResizeObserver(lege).observe(buehne);

  /* ---------- Groß ---------- */
  const dialog = el("dialog", "abzug");
  dialog.setAttribute("aria-label", p.name);
  dialog.tabIndex = -1;
  const rahmen = el("div", "abzug__karte");
  const bild = leinwand(ABZUG.b, ABZUG.h);
  bild.className = "abzug__bild";
  bild.setAttribute("role", "img");
  const chemie = el("i", "abzug__chemie"), hell = el("i", "abzug__hell"), zahl = el("b", "abzug__zahl");
  zahl.setAttribute("aria-hidden", "true");
  rahmen.append(bild, chemie, hell, zahl);

  const seite = el("div", "abzug__tun");
  const titel = el("p", "abzug__titel"), text = el("p", "abzug__text"), knoepfe = el("div", "abzug__knoepfe");
  text.setAttribute("aria-live", "polite");
  seite.append(titel, text, knoepfe);
  const zu = el("button", "abzug__zu", "×");
  zu.type = "button";
  zu.setAttribute("aria-label", p.schliessen);
  const video = el("video", "abzug__video");
  video.muted = true;
  video.playsInline = true;
  video.setAttribute("aria-hidden", "true");
  dialog.append(rahmen, seite, zu, video);
  document.body.appendChild(dialog);

  const c = bild.getContext("2d");
  const kannFilmen = Boolean(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  let strom = null, versuch = 0, mitBesuch = null, datei = null;

  const knopf = (name, tu, haupt) => {
    const b = el("button", haupt ? "haupt" : null, name);
    b.type = "button";
    b.addEventListener("click", tu);
    return b;
  };
  function stelleDar(lage, meldung) {
    const l = p.lagen[lage];
    dialog.dataset.lage = lage;
    titel.textContent = l.titel;
    text.textContent = meldung || (lage === "leer" && !kannFilmen ? p.ohneKamera : l.text);
    bild.setAttribute("aria-label", l.alt);
    const hatteFokus = knoepfe.contains(document.activeElement);
    knoepfe.replaceChildren(...{
      leer: () => [kannFilmen && knopf(p.tun.dazu, filme, true), knopf(p.tun.speichern, speichere, !kannFilmen), !kannFilmen && kannTeilen() && knopf(p.tun.teilen, teile_)],
      vorschau: () => [knopf(p.tun.ausloesen, zaehle, true), knopf(p.tun.abbrechen, zurueck)],
      bild: () => [knopf(p.tun.speichern, speichere, true), kannTeilen() && knopf(p.tun.teilen, teile_), knopf(p.tun.nochmal, filme)],
    }[lage]().filter(Boolean));
    if (hatteFokus) knoepfe.firstChild.focus();
  }

  async function zeichne(entwickeln) {
    const { funke } = await hole();
    male(c, mitBesuch, mitBesuch && mitBesuch.width, mitBesuch && mitBesuch.height);
    klein.getContext("2d").drawImage(bild, 0, 0, klein.width, klein.height);
    /* Fertig, bevor jemand teilt: Safari erlaubt das nur direkt nach dem Tippen. */
    if (dialog.open) datei = verpacke(funke);
    if (entwickeln && !mqRuhe.matches) {
      for (const n of [chemie, bild]) n.getAnimations().forEach((a) => a.cancel());
      chemie.animate([{ opacity: 1 }, { opacity: 0.86, offset: 0.2 }, { opacity: 0 }], { duration: 3200, easing: "ease-in-out" });
      bild.animate([{ filter: "saturate(0.2) contrast(0.7)" }, { filter: "none" }], { duration: 3600, easing: "ease-in" });
    }
  }

  /* ---------- Webcam ---------- */
  function aus() {
    versuch++;
    if (strom) for (const t of strom.getTracks()) t.stop();
    strom = null;
    video.srcObject = null;
    zahl.textContent = "";
  }
  async function filme() {
    aus();
    const meiner = versuch;
    text.textContent = p.frage;
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 960 } } });
      /* Inzwischen geschlossen: sofort wieder aus. */
      if (meiner !== versuch) { for (const t of s.getTracks()) t.stop(); return; }
      strom = s;
      video.srcObject = s;
      await video.play();
      await hole();
    } catch (e) {
      if (meiner !== versuch) return;
      aus();
      stelleDar(mitBesuch ? "bild" : "leer", e.name === "NotAllowedError" ? p.fehler.nein : p.fehler.keine);
      return;
    }
    if (meiner !== versuch) return;
    stelleDar("vorschau");
    (function schleife() {
      if (meiner !== versuch) return;
      if (video.videoWidth) male(c, video, video.videoWidth, video.videoHeight);
      requestAnimationFrame(schleife);
    })();
  }
  async function zaehle() {
    if (zahl.textContent) return;
    const meiner = versuch;
    for (const n of [3, 2, 1]) {
      zahl.textContent = n;
      if (!mqRuhe.matches) zahl.animate([{ scale: 1.5, opacity: 0 }, { scale: 1, opacity: 1, offset: 0.25 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 800, fill: "forwards" });
      await new Promise((r) => setTimeout(r, 800));
      if (meiner !== versuch) return;
    }
    const n = leinwand(video.videoWidth, video.videoHeight);
    n.getContext("2d").drawImage(video, 0, 0);
    mitBesuch = n;
    aus();
    if (!mqRuhe.matches) hell.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: "ease-out" });
    stelleDar("bild");
    zeichne(true);
  }
  function zurueck() {
    aus();
    stelleDar(mitBesuch ? "bild" : "leer");
    zeichne(false);
  }

  /* ---------- Mitnehmen ---------- */
  function kannTeilen() {
    try { return navigator.canShare({ files: [new File(["x"], p.datei, { type: "image/jpeg" })] }); } catch { return false; }
  }
  async function speichere() {
    const url = URL.createObjectURL(await datei);
    const a = el("a");
    a.href = url;
    a.download = p.datei;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 20000);
    text.textContent = p.gespeichert;
  }
  async function teile_() {
    try { await navigator.share({ files: [await datei], text: p.teiltext }); } catch { /* Teilen abgebrochen */ }
  }

  /* ---------- Auf und zu ---------- */
  /* Der Fokus springt nur für die Tastatur auf den ersten Knopf: Safari
     zeigt den Rahmen sonst auch nach dem Tippen. */
  function oeffne(e) {
    if (dialog.open) return;
    stelleDar(mitBesuch ? "bild" : "leer");
    dialog.showModal();
    zeichne(!mitBesuch);
    (e && e.detail === 0 ? knoepfe.firstChild : dialog).focus({ preventScroll: true });
  }
  karte.addEventListener("click", oeffne);
  zu.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener("close", () => { const lief = Boolean(strom); aus(); if (lief) zeichne(false); });
  document.addEventListener("visibilitychange", () => { if (document.hidden && strom) zurueck(); });
  /* Sonst scrollt dahinter die Seite, und die Bühne fährt weg. */
  for (const art of ["wheel", "touchmove"]) {
    dialog.addEventListener(art, (e) => { if (dialog.scrollHeight <= dialog.clientHeight) e.preventDefault(); }, { passive: false });
  }

  return {
    oeffne,
    /* Von der Kamera aus auf den Platz neben ihm. */
    async wirf(x, y) {
      mitBesuch = null;
      await zeichne(false);
      for (const a of karte.getAnimations()) a.cancel();
      karte.hidden = false;
      lege();
      const r = { x: karte.offsetLeft + karte.offsetWidth / 2, y: karte.offsetTop + karte.offsetHeight / 2 };
      karte.classList.add("frisch");
      karte.animate([
        { transform: `translate(${x - r.x}px, ${y - r.y}px) rotate(-70deg) scale(0.15)`, opacity: 0 },
        { opacity: 1, offset: 0.15 },
        { transform: "translate(0, -14px) rotate(13deg) scale(1.06)", offset: 0.7 },
        { transform: "none", opacity: 1 },
      ], { duration: 900, delay: 260, easing: "cubic-bezier(0.2, 0.8, 0.3, 1)", fill: "backwards" });
      klein.animate([{ filter: "brightness(0.35) saturate(0.2)" }, { filter: "none" }], { duration: 2600, delay: 500, easing: "ease-in", fill: "backwards" });
    },
    /* Er fotografiert noch einmal: das alte fällt herunter. */
    weg() {
      hole();
      if (karte.hidden) return;
      karte.animate([{ transform: "none", opacity: 1 }, { transform: "translateY(60px) rotate(16deg)", opacity: 0 }], { duration: 260, easing: "ease-in" })
        .finished.then(() => { karte.hidden = true; }, () => {});
    },
    zeige(an) { karte.classList.toggle("weg", !an); },
  };
}
