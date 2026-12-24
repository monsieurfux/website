/* ═══════════════════════════════════════════════════════════════
   buehne.js — Teil 01: Licht, Blitz und Auftritt rund um die Figur.

     maskenfilm()    spielt das Auslöse-Video freigestellt ab
     blitzlicht()    der Blitz trifft den ganzen Raum, Funken fliegen
     klebebaender()  Rollen und Details laufen hinter dem Kopf durch
     zeigerlicht()   der Zeiger ist die Lampe: Schatten, Tiefe, Schild
     auftritt()      die Reihenfolge beim Laden

   Schatten, Schein und Lichtkante selbst sind Bilder aus der Silhouette
   der Figur und hängen in kamera.js an ihr. Texte stehen in content.js.
   ═══════════════════════════════════════════════════════════════ */

/* ---------- Ein Video mit Transparenz ----------

   Kein Videoformat kann das in allen Browsern. Deshalb liegen im Bild
   zwei Hälften übereinander: oben die Farbe, unten die Maske, und ein
   kleiner Shader setzt sie zusammen. */
const FILM_ECKEN = `attribute vec2 p; varying vec2 t;
void main() { t = vec2(p.x * .5 + .5, .5 - p.y * .5); gl_Position = vec4(p, 0., 1.); }`;
const FILM_FARBE = `precision mediump float; varying vec2 t; uniform sampler2D v; uniform float zeile;
void main() {
  vec3 f = texture2D(v, vec2(t.x, min(t.y * .5, .5 - zeile))).rgb;
  float a = smoothstep(.04, .96, texture2D(v, vec2(t.x, max(t.y * .5 + .5, .5 + zeile))).g);
  gl_FragColor = vec4(f * a, a);
}`;

/* Gibt `male()` zurück oder null, wenn der Browser kein WebGL hat. */
function maskenfilm(leinwand, video) {
  const gl = leinwand.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const prog = gl.createProgram();
  for (const [art, quelle] of [[gl.VERTEX_SHADER, FILM_ECKEN], [gl.FRAGMENT_SHADER, FILM_FARBE]]) {
    const s = gl.createShader(art);
    gl.shaderSource(s, quelle);
    gl.compileShader(s);
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(p);
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [k, w] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) {
    gl.texParameteri(gl.TEXTURE_2D, k, w);
  }
  const zeile = gl.getUniformLocation(prog, "zeile");
  return {
    geht: () => !gl.isContextLost(),
    male() {
      const w = video.videoWidth, h = video.videoHeight / 2;
      if (leinwand.width !== w || leinwand.height !== h) {
        leinwand.width = w;
        leinwand.height = h;
        gl.viewport(0, 0, w, h);
        gl.uniform1f(zeile, 0.75 / video.videoHeight);
      }
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
  };
}

/* ---------- Der Blitz ---------- */

function blitzlicht(buehne, funke) {
  const hell = el("div", "blitz");
  hell.setAttribute("aria-hidden", "true");
  buehne.appendChild(hell);

  /* Sie fliegen los, werden gebremst und fallen. */
  function flug(x, y) {
    const breit = klemme(innerWidth / 1100, 0.5, 1.15);
    for (let i = 0; i < Math.round(20 * breit); i++) {
      const n = el("img", "funke");
      n.src = funke;
      n.alt = "";
      const gr = 13 + Math.random() ** 2 * 42, w = Math.random() * Math.PI * 2;
      const v = (520 + Math.random() * 1500) * breit, vx = Math.cos(w) * v, vy = Math.sin(w) * v - 380 * breit;
      const dauer = 1000 + Math.random() * 900, drall = (Math.random() - 0.5) * 900;
      n.style.cssText = `width:${gr}px;left:${x - gr / 2}px;top:${y - gr / 2}px`;
      buehne.appendChild(n);
      const bahn = Array.from({ length: 13 }, (_, k) => {
        const s = k / 12, t = s * dauer / 1000, weg = (1 - Math.exp(-3 * t)) / 3;
        return {
          transform: `translate(${(vx * weg).toFixed(1)}px, ${(vy * weg + 420 * t * t).toFixed(1)}px) rotate(${(drall * t).toFixed(0)}deg) scale(${Math.min(0.3 + s * 6, 1) * (s > 0.7 ? 1 - (s - 0.7) * 2.6 : 1)})`,
          opacity: s > 0.75 ? (1 - s) * 4 : 1,
        };
      });
      n.animate(bahn, { duration: dauer, easing: "linear", fill: "forwards" }).finished.then(() => n.remove(), () => n.remove());
    }
  }

  return (x, y) => {
    hell.style.setProperty("--bx", `${x}px`);
    hell.style.setProperty("--by", `${y}px`);
    hell.animate([{ opacity: 0 }, { opacity: 1, offset: 0.06 }, { opacity: 0.8, offset: 0.16 }, { opacity: 0 }], { duration: 760, easing: "ease-out" });
    flug(x, y);
  };
}

/* ---------- Die Klebebänder ----------

   Sie liegen hinter der Figur. Was sich dort bewegt, zwingt Safari, alles
   davor als eigene Ebene zu halten. Deshalb sind sie nur an, solange er
   ruhig dasteht: geht das Licht aus, ziehen sie weg, bevor die Fahrt
   beginnt, und sind dann `visibility: hidden`. */
function klebebaender(buehne, kopf, reihen, hoehe) {
  const laeufe = reihen.hoch.map((_, i) => {
    const band = el("div", `klebeband klebeband--${i ? "links" : "rechts"}`);
    band.setAttribute("aria-hidden", "true");
    const lauf = el("div", "klebeband__lauf");
    band.appendChild(lauf);
    buehne.insertBefore(band, kopf);
    return lauf;
  });
  /* Nach der Hälfte fängt es unsichtbar von vorn an, deshalb eine gerade
     Zahl. Quer ist eine Reihe schmaler als der Schirm, da braucht es vier. */
  function fuelle() {
    const quer = mqQuer.matches;
    laeufe.forEach((lauf, i) => {
      lauf.replaceChildren();
      for (let n = quer ? 4 : 2; n; n--) {
        for (const wort of reihen[quer ? "quer" : "hoch"][i]) lauf.append(el("span", null, wort), el("i"));
      }
    });
  }
  fuelle();
  mqQuer.addEventListener("change", fuelle);
  /* Hochkant schiebt der Text die Figur nach unten, die Bänder gehen mit.
     Quer hängt die Schräge an der Fensterhöhe: so bleiben die Enden auch
     in einem flachen Fenster über den Texten. */
  const neu = new ResizeObserver(() => {
    const winkel = Math.atan2(buehne.clientHeight * 0.154, buehne.clientWidth) * 180 / Math.PI;
    buehne.style.setProperty("--band", `${hoehe().toFixed(1)}px`);
    buehne.style.setProperty("--schraege", `${winkel.toFixed(2)}deg`);
  });
  neu.observe(buehne);
  neu.observe(kopf);
  return { zeige(an) { buehne.classList.toggle("beklebt", an); } };
}

/* ---------- Der Zeiger als Lampe ----------

   Er schreibt nur zwei Zahlen (`--lx`, `--ly`, je -1 bis 1), story.css
   schiebt damit Schatten, Schein, Figur und Text verschieden weit.
   Das Schild sagt, was ein Klick tut. Bis jemand die Maus auf die Figur
   bewegt, und auf dem Telefon immer, hängt es fest neben dem Kopf. */
function zeigerlicht(buehne, kopf, worte, dock) {
  const schild = el("span", "schild");
  schild.setAttribute("aria-hidden", "true");
  buehne.appendChild(schild);

  const soll = { x: 0, y: 0 }, ist = { x: 0, y: 0 };
  let ort = null, da = null, gefunden = false, stumm = false, lief = 0, platz = 0;

  function sage(wort) {
    if (wort && schild.textContent !== wort) schild.textContent = wort;
    platz = buehne.clientWidth - schild.offsetWidth - 10;
    schild.classList.toggle("da", Boolean(wort) && !stumm);
  }
  function haenge() {
    if (gefunden) { sage(null); return; }
    ort = dock();
    sage(mqRuhe.matches ? null : mqFein.matches ? worte.figur : worte.figurTouch);
    los();
  }
  function los() {
    if (!lief) { lief = performance.now(); requestAnimationFrame(schritt); }
  }
  function schritt(t) {
    const d = klemme((t - lief) / 1000, 0.001, 0.05), f = mqRuhe.matches ? 1 : 1 - Math.exp(-d * 6), g = mqRuhe.matches ? 1 : 1 - Math.exp(-d * 16);
    lief = t;
    ist.x += (soll.x - ist.x) * f;
    ist.y += (soll.y - ist.y) * f;
    buehne.style.setProperty("--lx", ist.x.toFixed(4));
    buehne.style.setProperty("--ly", ist.y.toFixed(4));
    let rest = Math.abs(soll.x - ist.x) + Math.abs(soll.y - ist.y);
    if (ort) {
      da = da || { ...ort };
      da.x += (ort.x - da.x) * g;
      da.y += (ort.y - da.y) * g;
      rest += (Math.abs(ort.x - da.x) + Math.abs(ort.y - da.y)) / 100;
      schild.style.transform = `translate(${Math.min(da.x, platz).toFixed(1)}px, ${da.y.toFixed(1)}px)`;
    }
    if (rest > 0.002) requestAnimationFrame(schritt);
    else lief = 0;
  }

  buehne.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    if (!mqRuhe.matches) {
      soll.x = e.clientX / innerWidth * 2 - 1;
      soll.y = e.clientY / innerHeight * 2 - 1;
    }
    const kamera = e.target.closest(".kam__griff"), figur = e.target.closest(".figur:enabled");
    if (kamera || figur) {
      gefunden = true;
      const r = buehne.getBoundingClientRect();
      /* Am rechten Rand kippt es auf die andere Seite des Zeigers. */
      const links = e.clientX + 200 > innerWidth;
      ort = { x: e.clientX - r.left + (links ? -schild.offsetWidth - 14 : 18), y: e.clientY - r.top + 20 };
      sage(kamera ? worte.kamera : worte.figur);
    } else haenge();
    los();
  }, { passive: true });
  buehne.addEventListener("pointerleave", () => { if (gefunden) sage(null); });
  mqRuhe.addEventListener("change", () => { soll.x = soll.y = 0; haenge(); });
  /* Auch der Text zählt: hochkant schiebt er die Figur nach unten. */
  const neu = new ResizeObserver(() => { if (!gefunden) { da = null; haenge(); } });
  neu.observe(buehne);
  neu.observe(kopf);

  return {
    /* Während er fotografiert, steht das Schild nicht im Weg. Danach
       hat es auf dem Telefon seinen Dienst getan. */
    stumm(an) {
      stumm = an;
      if (an) schild.classList.remove("da");
      if (an) gefunden = true;
    },
  };
}

/* ---------- Der Auftritt ----------

   Er kommt von unten ins Bild, dann der Text, dann geht das Display an.
   Wer mitten auf der Seite neu lädt, bekommt ihn nicht. */
function auftritt(buehne, bild) {
  if (mqRuhe.matches || scrollY > 4) return;
  buehne.classList.add("wartet");
  let offen = true;
  const los = () => {
    if (!offen) return;
    offen = false;
    buehne.classList.replace("wartet", "auftritt");
    setTimeout(() => buehne.classList.remove("auftritt"), 2600);
  };
  bild.decode().then(los, los);
  setTimeout(los, 2500);   // hängt das Netz, kommt wenigstens der Text
}
