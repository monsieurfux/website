/* ═══════════════════════════════════════════════════════════════
   polaroid.js — nach dem Blitz kommt ein Foto aus der Kamera.

   Es fliegt groß nach vorn und entwickelt sich. Wer mag, stellt sich
   dazu: Erst dann, und erst nach dem Okay im Browser, geht die Webcam
   an. Das Bild entsteht im Canvas und verlässt den Browser nicht. Beim
   Auslösen, Schließen und Tabwechsel geht die Kamera wieder aus.
   ═══════════════════════════════════════════════════════════════ */

const ABZUG = { b: 900, h: 1100, x: 60, y: 60, w: 780, hoch: 800 };

/* Der freie Platz: Kopf und Schultern, so groß wie Dennis daneben. */
const PLATZ = "M176 190C242 190 288 238 290 318C292 330 291 338 291 346C304 338 318 350 314 376C311 400 298 414 285 408C280 444 262 474 234 492C232 510 232 522 236 534C242 556 272 566 312 578C382 600 412 652 416 860L-64 860C-60 652-30 600 40 578C80 566 110 556 116 534C120 522 120 510 118 492C90 474 72 444 67 408C54 414 41 400 38 376C34 350 48 338 61 346C61 338 60 330 62 318C64 238 110 190 176 190Z";

function polaroid(p, k) {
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
      const form = new Path2D(PLATZ), verlauf = (...stufen) => {
        const v = c.createLinearGradient(0, 190, 0, hoch);
        stufen.forEach((a, i) => v.addColorStop([0, 0.58, 1][i], `rgba(255, 255, 255, ${a})`));
        return v;
      };
      c.fillStyle = verlauf(0.34, 0.14, 0.03);
      c.fill(form);
      c.save();
      c.strokeStyle = verlauf(1, 0.85, 0.1);
      c.lineWidth = 4.5;
      c.lineJoin = "round";
      c.shadowColor = "#ff6eaa";
      c.shadowBlur = 26;
      c.stroke(form);
      c.restore();
    }
    c.drawImage(quelle ? wirzwei : ich, 0, 0);
    c.restore();
    c.strokeStyle = "rgba(22, 21, 26, 0.16)";
    c.lineWidth = 2;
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

  /* ---------- Das Fenster ---------- */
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

  async function zeichne(entwickeln, ab = 0) {
    const { funke } = await hole();
    male(c, mitBesuch, mitBesuch && mitBesuch.width, mitBesuch && mitBesuch.height);
    /* Fertig, bevor jemand teilt: Safari erlaubt das nur direkt nach dem Tippen. */
    datei = verpacke(funke);
    if (entwickeln && !mqRuhe.matches) {
      for (const n of [chemie, bild]) n.getAnimations().forEach((a) => a.cancel());
      chemie.animate([{ opacity: 1 }, { opacity: 0.86, offset: 0.2 }, { opacity: 0 }], { duration: 3000, delay: ab, easing: "ease-in-out", fill: "backwards" });
      bild.animate([{ filter: "saturate(0.2) contrast(0.7)" }, { filter: "none" }], { duration: 3400, delay: ab, easing: "ease-in", fill: "backwards" });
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

  /* ---------- Auf und zu ----------
     `von` ist die Stelle auf dem Schirm, aus der es geflogen kommt. Der
     Fokus springt nur für die Tastatur auf den ersten Knopf: Safari zeigt
     den Rahmen sonst auch nach dem Tippen. */
  const FLUG_MS = 950;
  async function oeffne({ von, tastatur } = {}) {
    if (dialog.open) return;
    mitBesuch = null;
    stelleDar("leer");
    await zeichne(true, von ? FLUG_MS * 0.7 : 0);
    dialog.showModal();
    (tastatur ? knoepfe.firstChild : dialog).focus({ preventScroll: true });
    if (!von || mqRuhe.matches) return;
    const r = rahmen.getBoundingClientRect();
    rahmen.animate([
      { transform: `translate(${von.x - r.left - r.width / 2}px, ${von.y - r.top - r.height / 2}px) rotate(-75deg) scale(0.1)`, opacity: 0, easing: "cubic-bezier(0.25, 0.7, 0.3, 1)" },
      { opacity: 1, offset: 0.1 },
      { transform: "translate(0, -14px) rotate(9deg) scale(1.05)", offset: 0.7, easing: "ease-in-out" },
      { transform: "none", opacity: 1 },
    ], { duration: FLUG_MS });
  }
  zu.addEventListener("click", () => dialog.close());
  /* Daneben klicken schließt nur, solange noch kein eigenes Bild da ist:
     danach wäre es weg. */
  dialog.addEventListener("click", (e) => { if (e.target === dialog && dialog.dataset.lage === "leer") dialog.close(); });
  dialog.addEventListener("close", () => { aus(); mitBesuch = datei = null; });
  document.addEventListener("visibilitychange", () => { if (document.hidden && strom) zurueck(); });
  /* Sonst scrollt dahinter die Seite, und die Bühne fährt weg. */
  for (const art of ["wheel", "touchmove"]) {
    dialog.addEventListener(art, (e) => { if (dialog.scrollHeight <= dialog.clientHeight) e.preventDefault(); }, { passive: false });
  }

  /* `bereite` holt die Bilder, während er noch die Kamera hebt. */
  return { oeffne, bereite: () => { hole(); } };
}
