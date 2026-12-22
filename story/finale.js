/* ═══════════════════════════════════════════════════════════════
   finale.js — der Schluss (Teil 04): Er taucht vor "Sag hallo." auf
   und schaut dem Zeiger nach.

   Der Kopf ist dieselbe scharfe Figur wie an der Kamera, in Ebenen
   zerlegt: Augapfel, Iris, Lid, davor das Gesicht mit zwei Öffnungen.
   Lage und Größe der Ebenen stehen in story.css in Prozent des Kopfs.

   `el`, `mqRuhe`, `mqFein` und `klemme` kommen aus story.js und
   kamera.js; benutzt werden sie erst beim Aufbauen.
   ═══════════════════════════════════════════════════════════════ */

function finale(sec, p) {
  sec.classList.add("part--finale");

  const licht = el("div", "finale__licht");
  const wort = el("div", "finale__wort");
  wort.setAttribute("aria-hidden", "true"); // steht schon als Überschrift da
  const zeilen = p.wort.map((w) => el("span", null, w));
  wort.append(zeilen[0], " ", zeilen[1]);

  /* ---------- Der Kopf ---------- */
  const auftritt = el("div", "finale__auftritt");
  auftritt.setAttribute("aria-hidden", "true");
  const kopf = el("div", "finale__kopf");
  const ebene = (klasse, src) => {
    const i = el("img", klasse);
    i.alt = "";
    i.decoding = "async";
    i.draggable = false;
    i.dataset.src = src;
    return i;
  };
  const augen = ["links", "rechts"].map((seite) => {
    const iris = ebene(`finale__iris finale__iris--${seite}`, p.kopf.iris);
    const glanz = el("i", `finale__glanz finale__glanz--${seite}`);
    const lid = el("i", `finale__lid finale__lid--${seite}`);
    return { iris, glanz, lid };
  });
  kopf.append(ebene("finale__augen", p.kopf.augen));
  for (const a of augen) kopf.append(a.iris, a.glanz, a.lid);
  kopf.append(ebene("finale__gesicht", p.kopf.gesicht));
  auftritt.appendChild(kopf);

  /* ---------- Was hast du vor? ---------- */
  const tun = el("div", "finale__tun");
  const frage = el("p", "finale__frage", p.frage);
  frage.id = "finale-frage";
  const wahl = el("div", "finale__wahl");
  wahl.setAttribute("role", "group");
  wahl.setAttribute("aria-labelledby", frage.id);
  tun.append(frage, wahl);

  const wege = el("div", "finale__wege");
  const zeile = el("div", "finale__post");
  const mail = el("a", "finale__mail", p.mail);
  const kopie = el("button", "finale__kopie", p.kopieren.vorher);
  kopie.type = "button";
  zeile.append(mail, kopie);
  const betreff = el("p", "finale__betreff mono");
  betreff.setAttribute("aria-live", "polite");
  const links = el("div", "finale__links");
  for (const l of p.links) {
    const a = el("a", null, l.label);
    a.href = l.href;
    if (/^http/.test(l.href)) { a.target = "_blank"; a.rel = "noopener"; }
    links.appendChild(a);
  }
  wege.append(zeile, betreff, links);

  /* Die Wahl steckt nur in Betreff und erster Zeile der Mail. Gesendet
     wird nichts, das macht das Mailprogramm. */
  let gewaehlt = null;
  function nimm(a) {
    gewaehlt = a;
    knoepfe.forEach((b, i) => b.setAttribute("aria-pressed", String(p.anliegen[i] === a)));
    mail.href = `mailto:${p.mail}` + (a ? `?subject=${encodeURIComponent(a.betreff)}&body=${encodeURIComponent(a.text.replace(/\n/g, "\r\n"))}` : "");
    betreff.textContent = a ? `Betreff: ${a.betreff}` : p.hinweis;
  }
  const knoepfe = p.anliegen.map((a) => {
    const b = el("button", null, a.label);
    b.type = "button";
    b.addEventListener("click", () => {
      nimm(gewaehlt === a ? null : a);
      if (!gewaehlt) return;
      blinzle();
      schau(mail, 1100);
    });
    wahl.appendChild(b);
    return b;
  });
  nimm(null);

  kopie.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(p.mail); } catch { return; }
    kopie.textContent = p.kopieren.nachher;
    blinzle();
    setTimeout(() => { kopie.textContent = p.kopieren.vorher; }, 1800);
  });

  sec.append(licht, wort, auftritt, tun, wege);

  /* ---------- Blick ----------
     `ziel` ist eine Stelle im Fenster oder null, dann schaut er geradeaus.
     Jedes Auge zielt für sich, deshalb schielt er, wenn man ihm auf die
     Nase zeigt. */
  let ziel = null, zeiger = null, sichtbar = false, raf = 0, letzte = 0, uhrBlick = 0, uhrLid = 0;
  const ist = { x: 0, y: 0, augen: [{ x: 0, y: 0 }, { x: 0, y: 0 }] };
  const AUGE = [{ x: 0.411, y: 0.559 }, { x: 0.59, y: 0.562 }];

  function schau(wohin, dauer) {
    clearTimeout(uhrBlick);
    if (wohin instanceof Element) {
      const r = wohin.getBoundingClientRect();
      ziel = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    } else ziel = wohin;
    if (dauer) uhrBlick = setTimeout(() => { ziel = zeiger; los(); }, dauer);
    los();
  }
  /* Der Kopf neigt sich nur mit einer Maus. Beim Tippen reichen die Augen. */
  function schritt(t) {
    raf = 0;
    const d = letzte ? klemme((t - letzte) / 1000, 0.001, 0.05) : 1 / 60;
    letzte = t;
    const r = auftritt.getBoundingClientRect(), w = r.width, h = r.height;
    const schnell = 1 - Math.exp(-d * 15), traege = 1 - Math.exp(-d * 4);
    let rest = 0;
    augen.forEach((a, i) => {
      const s = ist.augen[i];
      const dx = ziel ? Math.tanh((ziel.x - r.left - w * AUGE[i].x) / (w * 0.42)) : 0;
      const dy = ziel ? Math.tanh((ziel.y - r.top - h * AUGE[i].y) / (h * 0.5)) : 0;
      s.x += (dx - s.x) * schnell;
      s.y += (dy - s.y) * schnell;
      rest += Math.abs(dx - s.x) + Math.abs(dy - s.y);
      const x = s.x * w * 0.0152, y = s.y * w * (s.y > 0 ? 0.0085 : 0.006);
      a.iris.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`;
      a.glanz.style.transform = `translate(${(x * 0.45).toFixed(2)}px, ${(y * 0.45).toFixed(2)}px)`;
    });
    const nx = zeiger && ziel ? (ist.augen[0].x + ist.augen[1].x) / 2 : 0, ny = zeiger && ziel ? ist.augen[0].y : 0;
    ist.x += (nx - ist.x) * traege;
    ist.y += (ny - ist.y) * traege;
    rest += Math.abs(nx - ist.x) + Math.abs(ny - ist.y);
    kopf.style.transform = `translate(${(ist.x * w * 0.016).toFixed(2)}px, ${(ist.y * w * 0.009).toFixed(2)}px) rotate(${(ist.x * 1.7).toFixed(3)}deg)`;
    if (rest > 0.004 && sichtbar) raf = requestAnimationFrame(schritt);
    else letzte = 0;
  }
  const los = () => { if (!raf && sichtbar && !mqRuhe.matches) raf = requestAnimationFrame(schritt); };

  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || !sichtbar) return;
    zeiger = { x: e.clientX, y: e.clientY };
    schau(zeiger);
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => { zeiger = null; schau(null); });
  sec.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") schau({ x: e.clientX, y: e.clientY }, 1500); }, { passive: true });
  sec.addEventListener("focusin", (e) => { if (e.target.matches(":focus-visible")) schau(e.target, 1600); });

  /* ---------- Blinzeln ---------- */
  function blinzle() {
    if (mqRuhe.matches || !sichtbar) return;
    for (const a of augen) {
      a.lid.animate([{ transform: "translateY(-104%)" }, { transform: "translateY(0)", offset: 0.38 }, { transform: "translateY(0)", offset: 0.5 }, { transform: "translateY(-104%)" }], { duration: 230, easing: "ease-in-out" });
    }
  }
  function gleich() {
    clearTimeout(uhrLid);
    if (!sichtbar) return;
    uhrLid = setTimeout(() => {
      blinzle();
      if (Math.random() < 0.22) setTimeout(blinzle, 300);
      gleich();
    }, 2200 + Math.random() * 3600);
  }
  auftritt.addEventListener("click", blinzle);

  /* ---------- Auftauchen beim Scrollen ----------
     Er kommt von unten, die Wörter von den Seiten. */
  let gemalt = -1;
  function tauche() {
    if (mqRuhe.matches) return;
    const r = sec.getBoundingClientRect();
    const roh = klemme((innerHeight - r.top) / Math.min(r.height, innerHeight * 1.02), 0, 1), q = 1 - (1 - klemme((roh - 0.12) / 0.88, 0, 1)) ** 2;
    if (q === gemalt) return;
    gemalt = q;
    auftritt.style.translate = `0 ${((1 - q) * 62).toFixed(2)}%`;
    zeilen[0].style.transform = `translateX(${((q - 1) * 16).toFixed(2)}vw)`;
    zeilen[1].style.transform = `translateX(${((1 - q) * 16).toFixed(2)}vw)`;
  }
  addEventListener("scroll", tauche, { passive: true });
  addEventListener("resize", () => { gemalt = -1; tauche(); }, { passive: true });
  tauche();

  const nah = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    nah.disconnect();
    for (const i of kopf.querySelectorAll("img[data-src]")) { i.src = i.dataset.src; delete i.dataset.src; }
  }, { rootMargin: "1400px" });
  nah.observe(sec);
  new IntersectionObserver(([e]) => { sichtbar = e.isIntersecting; gleich(); los(); }, { threshold: 0.3 }).observe(sec);
}
