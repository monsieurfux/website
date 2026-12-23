"""Setzt den Kontaktbogen: drei Streifen Kleinbild im Halbformat (18 x 24 mm, also 3:4 wie die
Entwuerfe), Markierungen mit Wachsstift, darauf das Licht aus kontaktbogen.html.
Weisses Blatt mit hellen Perforationen: so sieht ein Kontakt von Diafilm auf Umkehrpapier aus.
  bogen.py <Entwuerfe> <r-bogen.png> <r-maske.png> <Schrift.ttf> <Ziel>"""
import sys, json
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from scipy.ndimage import gaussian_filter, zoom

Q, LICHT, MASKE, SCHRIFT, ZIEL = [Path(a) for a in sys.argv[1:6]]
S = 16                                   # Pixel je mm
W, H = 147 * S, round(136.5 * S)         # Bildfenster aus kontaktbogen.html
PX, PY = 2.5, 15                         # linke obere Ecke des Blatts im Fenster, mm
FX, FY = PX + 4.5, PY + 7                # erster Streifen
PAPIER, FILM, ROSA = (255, 255, 255), (15, 13, 14), (255, 45, 133)
rng = np.random.default_rng(7)
mm = lambda v: round(v * S)

# (Datei, Halbbilder, Markierung, Ausschnitt oben 0..1)
STREIFEN = [
    [("v1.png", 1, "x"), ("v3.png", 1, "x"), ("w2.png", 1, "x"), ("figur-v2/w4.png", 1, "B"), ("figur-v2/b9.png", 1, "x"), ("figur-v2/m14.png", 1, "x"), ("figur-v2/b8.png", 1, "o")],
    [("turn/f/086.png", 1, "x"), ("turn/k1/121.png", 1, "x"), ("turn/k2/001.png", 1, ""), ("turn/k2/121.png", 1, "ooo"), ("turn/k2/242.png", 1, ""), ("druck/seed26/050.png", 1, "x"), ("making/blitz.png", 1, "o")],
    [("making/tiefenflug.png", 2, "x"), ("making/projektor-dunkel.png", 2, "x"), ("making/dennis.png", 2, "x"), ("making/heute.png", 1, "o")],
]

blatt = Image.new("RGB", (W, H), PAPIER)
z = ImageDraw.Draw(blatt)
klein = ImageFont.truetype(str(SCHRIFT), mm(1.75))

def einpassen(im, w, h):
    im = im.convert("RGBA"); g = Image.new("RGBA", im.size, (252, 235, 237, 255)); g.alpha_composite(im); im = g.convert("RGB")
    k = max(w / im.width, h / im.height); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    x, y = (im.width - w) // 2, (im.height - h) // 2
    a = np.asarray(im.crop((x, y, x + w, y + h))).astype(np.float32) / 255
    # Abzug statt Bildschirm: etwas steilere Kurve, Korn, dunklere Ecken
    a = a + .16 * a * (1 - a) * (2 * a - 1) * 2
    korn = gaussian_filter(rng.normal(0, 1, (h, w)), .7)[..., None] * .034 * (.35 + 2.4 * a.mean(2, keepdims=True) * (1 - a.mean(2, keepdims=True)))
    yy, xx = np.mgrid[-1:1:h * 1j, -1:1:w * 1j]
    a = (a + korn) * (1 - .07 * (xx ** 2 + yy ** 2))[..., None] * np.array([1, .985, .965])
    return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))

felder, marken, nr = [], [], 0
for r, reihe in enumerate(STREIFEN):
    y0 = FY + r * 36
    z.rectangle([mm(FX), mm(y0), mm(FX + 134) - 1, mm(y0 + 35) - 1], fill=FILM)
    for k in range(28):
        for yl in (2.01, 35 - 4.8):
            x = FX + .5 + 1.4 + k * 4.75
            z.rounded_rectangle([mm(x), mm(y0 + yl), mm(x + 1.98), mm(y0 + yl + 2.79)], mm(.5), fill=PAPIER)
    x = FX + 1
    for datei, halb, marke in reihe:
        w = 19 * halb - 1
        im = einpassen(Image.open(Q / datei), mm(w), mm(24))
        blatt.paste(im, (mm(x), mm(y0 + 5.5)))
        nr += 1
        z.text((mm(x + 1.2), mm(y0 + 34)), f"{nr}", font=klein, fill=(247, 178, 96), anchor="lm")
        z.text((mm(x + w - 1.2), mm(y0 + 34)), f"{nr}A", font=klein, fill=(247, 178, 96), anchor="rm")
        felder.append((x, y0 + 5.5, w)); marken.append(marke)
        x += 19 * halb
    for t in range(3):
        z.text((mm(FX + 8 + t * 47), mm(y0 + 1.05)), "DENNIS GALL   KÖLN", font=klein, fill=(247, 178, 96), anchor="lm")

# Wachsstift: Strich mit unruhigem Rand, der nur auf den Spitzen des Papiers haftet
ebene = Image.new("L", (W, H), 0)
stift = ImageDraw.Draw(ebene)
def strich(punkte, dick=.82):
    p = np.array(punkte, float); L = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
    n = max(int(L[-1] / .12), 2); t = np.linspace(0, L[-1], n)
    q = np.c_[np.interp(t, L, p[:, 0]), np.interp(t, L, p[:, 1])]
    q += gaussian_filter(rng.normal(0, 1, (n, 2)), (14, 0)) * 1.0
    druck = dick * (1 + .5 * gaussian_filter(rng.normal(0, 1, n), 9)) * np.clip(np.minimum(t, L[-1] - t) / 1.2 + .55, 0, .8)
    for (a, b), d in zip(q, druck): stift.ellipse([mm(a - d / 2), mm(b - d / 2), mm(a + d / 2), mm(b + d / 2)], fill=255)
def bogen(cx, cy, rx, ry, von=-2.2, um=6.9):
    t = np.linspace(von, von + um, 60); k = 1 + .055 * np.linspace(-1, 1, 60)
    e = 2 / 3.1; f = lambda c: np.sign(c) * np.abs(c) ** e
    strich(np.c_[cx + rx * k * f(np.cos(t)), cy + ry * k * f(np.sin(t))])
for (x, y, w), m in zip(felder, marken):
    j = lambda: rng.uniform(-.9, .9)
    if m == "x":
        strich([(x + 1.6 + j(), y + 1.8 + j()), (x + w * .5 + j(), y + 12 + j()), (x + w - 1.4 + j(), y + 22.4 + j())])
        strich([(x + w - 1.8 + j(), y + 1.4 + j()), (x + w * .5 + j(), y + 11.6 + j()), (x + 1.2 + j(), y + 22.6 + j())])
    elif m == "o": bogen(x + w / 2, y + 12, w / 2 + .2, 13.4)
    elif m == "ooo": bogen(x + w / 2, y + 12, w / 2 + 19.2, 13.5)
    elif m == "B":
        bx, by = x + 1.9, y + 1.9
        strich([(bx, by), (bx - .1, by + 3.2), (bx + .1, by + 6.4)], .8)
        strich([(bx - .5, by + .1), (bx + 2.4, by + .1), (bx + 3.3, by + 1.5), (bx + 2.3, by + 2.9), (bx + .3, by + 3.1), (bx + 2.7, by + 3.2), (bx + 3.8, by + 4.8), (bx + 2.6, by + 6.4), (bx - .4, by + 6.5)], .8)
rauh = gaussian_filter(rng.normal(0, 1, (H, W)), 1.5); rauh /= rauh.std()
grob = gaussian_filter(rng.normal(0, 1, (H, W)), 5); grob /= grob.std()
s = np.asarray(ebene.filter(ImageFilter.GaussianBlur(1.6))).astype(np.float32) / 255
haft = np.clip((s * 2.5 - 1.05 + .42 * rauh + .25 * grob) * 1.9, 0, 1) * np.clip(s * 3, 0, .8)
bild = np.asarray(blatt).astype(np.float32)
bild = bild * (1 - .96 * haft[..., None]) + np.array(ROSA) * (.96 * haft[..., None])

licht = Image.open(LICHT).convert("RGBA"); assert licht.size == (W, H), licht.size
l = np.asarray(licht).astype(np.float32); m = np.asarray(Image.open(MASKE).convert("L")).astype(np.float32)[..., None] / 255
weich = np.stack([gaussian_filter(l[..., k], 3) for k in range(3)], -1)
glanz = np.clip(gaussian_filter(l[..., 1], 60) - 196, 0, 60)[..., None] * .22      # Hochglanz hellt das Schwarz auf
aus = l.copy(); aus[..., :3] = l[..., :3] * (1 - m) + np.clip(bild * weich / 232 + glanz, 0, 255) * m
gross = Image.fromarray(aus.clip(0, 255).astype(np.uint8), "RGBA")
ZIEL.mkdir(parents=True, exist_ok=True)
gross.save(ZIEL / "bogen-gross.png"); gross.resize((W // 2, H // 2), Image.LANCZOS).save(ZIEL / "bogen.png")
print(W, H, json.dumps([[round(x / 1.47, 2), round(y / 1.365, 2), round(w / 1.47, 2)] for x, y, w in felder]), "hoch", round(24 / 1.365, 2))
