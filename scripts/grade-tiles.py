#!/usr/bin/env python3
"""Make the lore grid tiles (<name>-100.webp, <name>-200.webp) from the originals in
public/images/memories/, with the site's "elegant" grade.

    python3 scripts/grade-tiles.py              # every original
    python3 scripts/grade-tiles.py 2027.01      # just these (names without extension)

Needs: ffmpeg, cwebp, and `pip install numpy pillow scikit-image`.

The grade is restrained on purpose: it only ever quiets a photo so it sits calmly on the
charcoal page (bg L* ~11), and never brightens one. Each step is measured per photo
(CIELAB), and stays off when the photo doesn't need it:
  - brightness: photos with mean L* above 46 move halfway down to it; darker
    photos keep their tone (max move 8). Darkening uses a curve with slope 1 at black, so shadows
    are not crushed.
  - glare: if >2% of the photo is near-white (L* > 90), a soft shoulder lands pure white
    at paper-white (95%).
  - hazy blacks: if the darkest 1% sits above L* 8, a soft-toe black point brings it
    to ~6, keeping a quarter of the haze.
  - colour cast: if near-neutral pixels are visibly tinted (|a*b*| > 2.5), half of it is
    removed (von Kries, linear light, max 5% per channel, faded out toward black).
  - embedded colour profiles (e.g. Display P3 screenshots) are converted to sRGB,
    which cwebp would otherwise drop.
No sharpening, no saturation change. Crop: centre square. Add a photo to INTENT below
when its light *is* the memory (sunsets, stages, skies) so those steps stay off.
"""
import glob, io, os, subprocess, sys, tempfile
import numpy as np
from PIL import Image, ImageCms
from skimage import color

D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "images", "memories")
OUT = D
if "--out" in sys.argv:  # write somewhere else (for comparing before replacing)
    i = sys.argv.index("--out"); OUT = sys.argv[i + 1]; del sys.argv[i:i + 2]

CEIL_L = 46.0    # brighter photos are pulled toward this mean L*
K = 0.5          # ...by half the distance
CAP_L = 8        # ...and never more than this
CAST_K = 0.5     # share of a measured colour cast that is removed
SH_S, SH_H = 0.70, 0.05  # highlight shoulder: starts at 70%, white lands at 95%

# Per-photo intent (the light is the memory): tone=0 keeps brightness, cast=0 keeps colour,
# black=0 keeps the blacks as they are.
INTENT = {
    "2023.07": dict(tone=0, cast=0, black=0),  # sunset silhouettes
    "2023.08": dict(cast=0),                   # emerald lake and sky
    "2024.04": dict(cast=0),                   # purple fountain stage light
    "2025.06": dict(cast=0, black=0),          # concert haze and lasers
    "2025.10": dict(cast=0),                   # stratosphere blue
    "2026.07": dict(cast=0.35),                # lamplight: keep most of the warmth
}


def load_rgb(p):
    im = Image.open(p)
    icc = im.info.get("icc_profile")
    if icc:
        im = ImageCms.profileToProfile(im.convert("RGB"), ImageCms.ImageCmsProfile(io.BytesIO(icc)),
                                       ImageCms.createProfile("sRGB"), renderingIntent=1)
    elif im.mode in ("RGBA", "LA", "P"):
        im = im.convert("RGBA")
        im = Image.alpha_composite(Image.new("RGBA", im.size, (28, 27, 26, 255)), im)
    return np.asarray(im.convert("RGB")) / 255.0


def crop(a):
    h, w = a.shape[:2]; s = min(h, w); y, x = (h - s) // 2, (w - s) // 2
    return a[y:y + s, x:x + s]


def tone(x, b, g, sh):
    y = np.clip(x - b * (1 - x) ** 2, 0, 1)                         # soft-toe black point
    y = y ** (1 / g) if g >= 1 else y + 4 * (g - 1) * y * y * (1 - y)  # darken: slope 1 at black
    return y - SH_H * np.clip((y - SH_S) / (1 - SH_S), 0, 1) ** 2 if sh else y


def wb(a, gains):  # cast gains fade in from black, full by 25%
    return np.clip(a + (gains - 1) * a * np.minimum(1, a / 0.25), 0, 1)


def apply(a, gains, b, g, sh): return tone(wb(a, gains), b, g, sh)
def L(a): return color.rgb2lab(a)[..., 0]


def fit(a, it):
    lab = color.rgb2lab(a); Lm = lab[..., 0].mean(); p1 = np.percentile(lab[..., 0], 1)
    sh = (lab[..., 0] > 90).mean() > 0.02
    neu = (np.hypot(lab[..., 1], lab[..., 2]) < 12) & (lab[..., 0] > 20) & (lab[..., 0] < 92)
    cast = np.hypot(lab[..., 1][neu].mean(), lab[..., 2][neu].mean()) if neu.mean() > 0.03 else 0
    gains = np.ones(3)
    if it["cast"] and cast > 2.5:
        m = (a ** 2.2)[neu].mean(0)
        gains = np.clip(((m.mean() / m) ** it["cast"]) ** (1 / 2.2), 0.95, 1.05); gains /= gains.max()
    b, g = 0.0, 1.0
    tgtL = Lm + np.clip(it["tone"] * min(0, CEIL_L - Lm), -CAP_L, 0)
    tgtP = 6 + (p1 - 8) * 0.25 if (it["black"] and p1 > 8) else None
    for _ in range(4):  # black point and brightness affect each other: fit them alternately
        if tgtP is not None:
            lo, hi = 0, 0.2
            for _ in range(25):
                b = (lo + hi) / 2; v = np.percentile(L(apply(a, gains, b, g, sh)), 1)
                lo, hi = (b, hi) if v > tgtP else (lo, b)
        lo, hi = 0.75, 1.0
        for _ in range(25):
            g = (lo + hi) / 2; v = L(apply(a, gains, b, g, sh)).mean()
            lo, hi = (g, hi) if v < tgtL else (lo, g)
    if abs(g - 1) < 0.03: g = 1.0  # too small to see
    if np.allclose(gains, 1, atol=0.01): gains = np.ones(3)
    return gains, b, g, sh


def ffmpeg_lut(gains, b, g, sh):  # the same curve as apply(), as lutrgb expressions
    y = f"clip(val/maxval-{b}*pow(1-val/maxval,2),0,1)"
    z = f"pow({y},{1 / g})" if g >= 1 else f"({y}+{4 * (g - 1)}*{y}*{y}*(1-{y}))"
    if sh: z = f"({z}-{SH_H}*pow(clip(({z}-{SH_S})/{1 - SH_S},0,1),2))"
    return [f"clip({z.replace('val/maxval', f'(val/maxval+{k - 1}*val/maxval*min(1,val/maxval/0.25))')},0,1)*maxval"
            for k in gains]


def main():
    originals = {os.path.splitext(os.path.basename(p))[0]: p for p in glob.glob(os.path.join(D, "*"))
                 if p.lower().endswith((".jpeg", ".jpg", ".png"))}
    names = sys.argv[1:] or sorted(originals)
    os.makedirs(OUT, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        for n in names:
            if n not in originals: sys.exit(f"no original for {n} in {D}")
            full = (crop(load_rgb(originals[n])) * 255 + .5).astype(np.uint8)
            src = os.path.join(tmp, f"{n}.png"); Image.fromarray(full).save(src)
            a = np.asarray(Image.fromarray(full).resize((200, 200), Image.LANCZOS)) / 255.0
            gains, b, g, sh = fit(a, {"tone": K, "cast": CAST_K, "black": 1, **INTENT.get(n, {})})
            r, gg, bb = ffmpeg_lut(gains, b, g, sh)
            sc = "flags=lanczos+accurate_rnd+full_chroma_int,format=rgb24"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-filter_complex",
                            f"format=rgb48le,lutrgb=r='{r}':g='{gg}':b='{bb}',split[a][b];"
                            f"[a]scale=200:200:{sc}[o2];[b]scale=100:100:{sc}[o1]",
                            "-map", "[o2]", f"{tmp}/{n}-200.png", "-map", "[o1]", f"{tmp}/{n}-100.png"], check=True)
            for s in (200, 100):
                subprocess.run(["cwebp", "-quiet", "-q", "78", "-m", "6", "-sharp_yuv",
                                f"{tmp}/{n}-{s}.png", "-o", os.path.join(OUT, f"{n}-{s}.webp")], check=True)
            print(f"{n}: gains {np.round(gains, 3).tolist()} black {b:.3f} gamma {g:.3f} shoulder {sh}")


if __name__ == "__main__":
    main()
