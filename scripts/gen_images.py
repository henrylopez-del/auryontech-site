"""
Aury · generador de imágenes WebP originales
Sin assets externos. Todo es composición algorítmica con Pillow.
Paleta: orange #FF6B00, indigo #312E81, ink #0B0A1F, cream #F8F3EC, cyan #00D5FF.
"""
import os, random, math
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance

random.seed(2026)

OUT = os.path.join(os.path.dirname(__file__), "..", "assets")
os.makedirs(OUT, exist_ok=True)

ORANGE = (255, 107, 0)
INDIGO = (49, 46, 129)
INDIGO_DEEP = (26, 24, 64)
INK = (11, 10, 31)
CREAM = (248, 243, 236)
CYAN = (0, 213, 255)
VIOLET = (139, 92, 246)


def soft_orb(canvas, cx, cy, radius, color, alpha=180):
    """Paint a soft radial glow on canvas (RGBA)."""
    size = radius * 2
    overlay = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    for r in range(radius, 0, -2):
        a = int(alpha * (r / radius) ** 2.5 * 0.06)
        draw.ellipse(
            [radius - r, radius - r, radius + r, radius + r],
            fill=color + (a,),
        )
    overlay = overlay.filter(ImageFilter.GaussianBlur(radius * 0.18))
    canvas.alpha_composite(overlay, (int(cx - radius), int(cy - radius)))


def vertical_grad(w, h, top, bottom):
    img = Image.new("RGB", (w, h), top)
    px = img.load()
    for y in range(h):
        t = y / max(1, h - 1)
        r = int(top[0] * (1 - t) + bottom[0] * t)
        g = int(top[1] * (1 - t) + bottom[1] * t)
        b = int(top[2] * (1 - t) + bottom[2] * t)
        for x in range(w):
            px[x, y] = (r, g, b)
    return img


def hero_ambient(path, w=1920, h=1080):
    base = vertical_grad(w, h, INK, INDIGO_DEEP).convert("RGBA")
    soft_orb(base, w * 0.18, h * 0.22, 520, ORANGE, alpha=200)
    soft_orb(base, w * 0.78, h * 0.68, 600, INDIGO, alpha=220)
    soft_orb(base, w * 0.55, h * 0.40, 300, CYAN, alpha=80)
    # Subtle grain
    grain = Image.effect_noise((w, h), 9).convert("L")
    grain = grain.point(lambda v: 8 if v > 128 else 0)
    base.alpha_composite(Image.merge("RGBA", (grain, grain, grain, grain)))
    base.convert("RGB").save(path, "WEBP", quality=82, method=6)


def case_accent(path, w=1200, h=800):
    base = Image.new("RGBA", (w, h), INDIGO_DEEP + (255,))
    soft_orb(base, w * 0.7, h * 0.35, 450, ORANGE, alpha=180)
    soft_orb(base, w * 0.2, h * 0.8, 320, INDIGO, alpha=200)
    # Abstract line chart overlay
    draw = ImageDraw.Draw(base)
    points = []
    y = h * 0.7
    for i in range(0, w + 40, 60):
        y -= random.uniform(8, 24) + (i / w) * 30
        points.append((i, max(80, y)))
    if len(points) >= 2:
        for i in range(len(points) - 1):
            draw.line([points[i], points[i + 1]], fill=ORANGE + (220,), width=4)
    base.convert("RGB").save(path, "WEBP", quality=85, method=6)


def tile_geometric(path, kind, w=600, h=600):
    base = Image.new("RGBA", (w, h), INDIGO_DEEP + (255,))
    soft_orb(base, w * 0.5, h * 0.5, 380, INDIGO, alpha=180)
    soft_orb(base, w * 0.3, h * 0.3, 200, ORANGE, alpha=110)
    draw = ImageDraw.Draw(base)
    cx, cy = w / 2, h / 2
    if kind == "target":
        for r in (220, 150, 90, 45):
            draw.ellipse([cx - r, cy - r, cx + r, cy + r], outline=ORANGE + (200,), width=3)
        draw.ellipse([cx - 8, cy - 8, cx + 8, cy + 8], fill=ORANGE)
    elif kind == "link":
        # two interlocking arcs
        draw.arc([cx - 180, cy - 100, cx + 20, cy + 100], 270, 90, fill=ORANGE + (220,), width=8)
        draw.arc([cx - 20, cy - 100, cx + 180, cy + 100], 90, 270, fill=CYAN + (220,), width=8)
    elif kind == "bars":
        for i, hbar in enumerate([0.35, 0.55, 0.75, 0.95]):
            x0 = cx - 180 + i * 110
            y0 = cy + 160 - hbar * 320
            draw.rectangle([x0, y0, x0 + 70, cy + 160], fill=ORANGE if i % 2 else CYAN)
    elif kind == "screen":
        draw.rounded_rectangle([cx - 220, cy - 140, cx + 220, cy + 140], radius=20, outline=CREAM + (220,), width=4)
        draw.line([cx - 220, cy - 90, cx + 220, cy - 90], fill=CREAM + (200,), width=3)
        draw.rectangle([cx - 180, cy - 50, cx - 40, cy + 80], outline=ORANGE + (220,), width=3)
        draw.rectangle([cx + 30, cy - 50, cx + 180, cy + 80], outline=CYAN + (220,), width=3)
    elif kind == "chartup":
        pts = [(cx - 200, cy + 120), (cx - 100, cy + 40), (cx, cy + 70), (cx + 100, cy - 30), (cx + 200, cy - 120)]
        for i in range(len(pts) - 1):
            draw.line([pts[i], pts[i + 1]], fill=ORANGE + (240,), width=6)
        for p in pts:
            draw.ellipse([p[0] - 9, p[1] - 9, p[0] + 9, p[1] + 9], fill=CREAM)
    elif kind == "spark":
        # starburst
        for ang in range(0, 360, 30):
            rad = math.radians(ang)
            x2 = cx + math.cos(rad) * 200
            y2 = cy + math.sin(rad) * 200
            draw.line([cx, cy, x2, y2], fill=ORANGE + (200,), width=3)
        draw.ellipse([cx - 24, cy - 24, cx + 24, cy + 24], fill=CREAM)
    base = base.filter(ImageFilter.GaussianBlur(0.4))
    base.convert("RGB").save(path, "WEBP", quality=84, method=6)


def avatar(path, initials, palette_a, palette_b, size=400):
    base = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    # gradient disc
    disc = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    dd = ImageDraw.Draw(disc)
    dd.ellipse([0, 0, size, size], fill=palette_a + (255,))
    overlay = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)
    for r in range(size // 2, 0, -1):
        a = int(255 * (r / (size / 2)) ** 1.8 * 0.35)
        od.ellipse([size / 2 - r, size / 2 - r, size / 2 + r, size / 2 + r], fill=palette_b + (a,))
    disc.alpha_composite(overlay)
    base.alpha_composite(disc)
    # No text rendered (font dependency); UI puts initials in HTML
    base.convert("RGB").save(path, "WEBP", quality=88, method=6)


def footer_grain(path, w=1600, h=400):
    base = Image.new("RGBA", (w, h), INK + (255,))
    soft_orb(base, w * 0.5, h * 1.2, 700, ORANGE, alpha=70)
    grain = Image.effect_noise((w, h), 10).convert("L").point(lambda v: 10 if v > 128 else 0)
    base.alpha_composite(Image.merge("RGBA", (grain, grain, grain, grain)))
    base.convert("RGB").save(path, "WEBP", quality=78, method=6)


def main():
    hero_ambient(os.path.join(OUT, "hero-ambient.webp"))
    case_accent(os.path.join(OUT, "case-accent.webp"))
    for kind in ["target", "link", "bars", "screen", "chartup", "spark"]:
        tile_geometric(os.path.join(OUT, f"tile-{kind}.webp"), kind)
    avatar(os.path.join(OUT, "avatar-sj.webp"), "SJ", ORANGE, VIOLET)
    avatar(os.path.join(OUT, "avatar-ex.webp"), "EX", INDIGO, CYAN)
    footer_grain(os.path.join(OUT, "footer-grain.webp"))
    print("done")


if __name__ == "__main__":
    main()
