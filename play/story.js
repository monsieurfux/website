/* ═══════════════════════════════════════════════════════════════
   story.js — Durchgang 0: baut die fünf Teile aus CONTENT.

   Hier steht bewusst KEIN Text. Alles kommt aus content.js, damit ein
   neuer Satz oder ein neues Foto später eine Zeile ist und kein
   Eingriff in vier Übergänge (Guide Kap. 09).

   Noch ohne Flipbook, Übergänge und Projektor — die kommen ab
   Durchgang 3. Was jetzt steht: Struktur, Texte, Grundwechsel.
   ═══════════════════════════════════════════════════════════════ */

const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;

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

/* Die Figur. Solange `frames` leer ist, steht hier das Standbild;
   Durchgang 2 tauscht es gegen das Flipbook, ohne dass sich das
   Markup drumherum ändert. Das Rückdisplay bekommt schon jetzt seinen
   Platzhalter an der gemessenen Stelle — so ist in jedem Durchgang
   sichtbar, ob er sitzt, statt dass es erst in Durchgang 5 auffällt. */
function figur(f) {
  const box = el("div", "figur");

  const img = el("img", "figur__bild");
  img.src = f.still;
  img.alt = f.alt;
  img.width = 1536;
  img.height = 2048;
  img.draggable = false;
  /* Das erste Bild der Seite: kein lazy, sonst blinkt es beim Laden auf. */
  img.decoding = "async";
  box.appendChild(img);

  const d = f.displayBox;
  const schirm = el("div", "figur__schirm");
  schirm.style.left = d.x + "%";
  schirm.style.top = d.y + "%";
  schirm.style.width = d.w + "%";
  schirm.style.height = d.h + "%";
  schirm.setAttribute("aria-hidden", "true");
  box.appendChild(schirm);

  return box;
}

const builders = {

  start(sec, p) {
    add(sec, el("p", "part__num mono", `${p.num} — ${p.label}`));
    add(sec, el("p", "mono", p.eyebrow));
    add(sec, figur(p.figur));
    add(sec, stub("Drehung, Druck und Display — Durchgang 2, 4 und 5",
      "Noch ein Standbild. Es folgt: 45 Frames für die Cursor-Drehung, " +
      "eine Schleife fürs Drücken, und Teil 02 live auf dem Rückdisplay."));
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
