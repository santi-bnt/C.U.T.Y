"""C.U.T.Y brand assets: mark, app icon, horizontal lockups (light/dark), social preview.

All text is converted to outlines so the SVGs render the same on GitHub (no web fonts).
Run from the repository root:  python docs/assets/brand/make_brand.py
Needs: pip install fonttools uharfbuzz, rsvg-convert (librsvg), and two OFL fonts:
Fredoka (wght 700 instance, Google Fonts) and Inter. Set CUTY_FONTS to the folder that holds
Fredoka-700.ttf, Inter-SemiBold.otf and Inter-Medium.otf.
"""
import base64
import os
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from textpath import Font  # noqa: E402

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
FONTS = Path(os.environ.get("CUTY_FONTS", HERE / "fonts"))
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE
OUT.mkdir(parents=True, exist_ok=True)

FREDOKA = Font(str(FONTS / "Fredoka-700.ttf"))
INTER = Font(str(FONTS / "Inter-SemiBold.otf"))
INTER_MED = Font(str(FONTS / "Inter-Medium.otf"))

# Palette taken from the CAD renders and the visitor infographic
CREAM = "#F6F1E9"
CREAM_SHADE = "#E7DED1"
NAVY = "#13203A"
INK = "#0E1626"
ORANGE = "#E8732C"
ORANGE_DEEP = "#C4561C"
TEAL = "#3FD4BD"
BLUSH = "#F391A4"
GRAY = "#5F6B7A"
GRAY_DARK = "#A7B0BD"


def mark(outline=True, stroke=NAVY):
    """Cuty's head, drawn in a 240 x 240 box. Outline gives contrast on white backgrounds."""
    sw = 7 if outline else 0
    st = f' stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round"' if outline else ""
    return f"""
  <g>
    <!-- antenna -->
    <rect x="113" y="20" width="14" height="40" rx="7" fill="{ORANGE}"{st}/>
    <circle cx="120" cy="22" r="15" fill="{ORANGE}"{st}/>
    <circle cx="115" cy="17" r="4.5" fill="#F7A86E"/>
    <!-- ears -->
    <circle cx="30" cy="132" r="25" fill="{ORANGE}"{st}/>
    <circle cx="210" cy="132" r="25" fill="{ORANGE}"{st}/>
    <circle cx="30" cy="132" r="13" fill="none" stroke="{ORANGE_DEEP}" stroke-width="5"/>
    <circle cx="210" cy="132" r="13" fill="none" stroke="{ORANGE_DEEP}" stroke-width="5"/>
    <!-- head -->
    <rect x="34" y="54" width="172" height="156" rx="52" fill="{CREAM}"{st}/>
    <path d="M38 150 C 46 196, 80 206, 120 206 C 160 206, 194 196, 202 150 L 202 160 C 196 200, 166 206, 120 206 C 74 206, 44 200, 38 160 Z" fill="{CREAM_SHADE}"/>
    <!-- visor -->
    <rect x="56" y="78" width="128" height="104" rx="32" fill="{INK}"/>
    <rect x="66" y="86" width="40" height="8" rx="4" fill="#FFFFFF" opacity="0.10"/>
    <!-- eyes -->
    <circle cx="96" cy="124" r="18" fill="#FFFFFF"/>
    <circle cx="144" cy="124" r="18" fill="#FFFFFF"/>
    <circle cx="97" cy="125" r="13" fill="{TEAL}"/>
    <circle cx="145" cy="125" r="13" fill="{TEAL}"/>
    <circle cx="98" cy="126" r="6.5" fill="{INK}"/>
    <circle cx="146" cy="126" r="6.5" fill="{INK}"/>
    <circle cx="93" cy="120" r="3.6" fill="#FFFFFF"/>
    <circle cx="141" cy="120" r="3.6" fill="#FFFFFF"/>
    <!-- blush + smile -->
    <ellipse cx="76" cy="152" rx="10" ry="5.5" fill="{BLUSH}" opacity="0.9"/>
    <ellipse cx="164" cy="152" rx="10" ry="5.5" fill="{BLUSH}" opacity="0.9"/>
    <path d="M110 151 Q120 161 130 151" fill="none" stroke="{BLUSH}" stroke-width="4.5" stroke-linecap="round"/>
  </g>"""


def svg(w, h, body, title="C.U.T.Y"):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" '
            f'role="img" aria-label="{title}">\n  <title>{title}</title>{body}\n</svg>\n')


def wordmark(x, baseline, size, letter, dot):
    glyphs, width = FREDOKA.glyphs("C.U.T.Y", size, x, baseline, tracking=0.02)
    parts = [f'<path d="{d}" fill="{dot if ch == "." else letter}"/>' for ch, d, _ in glyphs]
    return "\n  ".join(parts), width


def text(font, s, x, baseline, size, fill, tracking=0.0, anchor="start"):
    glyphs, width = font.glyphs(s, size, 0, 0, tracking)
    width -= tracking * size
    if anchor == "middle":
        x -= width / 2
    glyphs, _ = font.glyphs(s, size, x, baseline, tracking)
    d = " ".join(g[1] for g in glyphs if g[1])
    return f'<path d="{d}" fill="{fill}"/>', width


def lockup(dark):
    """Horizontal logo: head + wordmark + tagline. Transparent background."""
    letter = CREAM if dark else NAVY
    tag = GRAY_DARK if dark else GRAY
    size = 150
    mx, my, ms = 0, 0, 1.0
    x0 = 240 + 34
    wm, wmw = wordmark(x0, 158, size, letter, ORANGE)
    tg, tgw = text(INTER, "COMPANION UNIT THAT YAPS", x0 + 6, 214, 27.5, tag, tracking=0.16)
    width = int(max(x0 + wmw, x0 + 6 + tgw) + 8)
    body = f"""
  <g transform="translate({mx},{my}) scale({ms})">{mark(outline=True, stroke=(INK if not dark else NAVY))}</g>
  {wm}
  {tg}"""
    return svg(width, 240, body, "C.U.T.Y — Companion Unit That Yaps")


def icon():
    body = f"""
  <rect width="512" height="512" rx="116" fill="{NAVY}"/>
  <circle cx="256" cy="268" r="210" fill="#1B2B4A"/>
  <g transform="translate(46,52) scale(1.75)">{mark(outline=False)}</g>"""
    return svg(512, 512, body, "C.U.T.Y")


def mark_only():
    return svg(240, 240, mark(outline=True, stroke=INK), "C.U.T.Y")


def social(render_png: Path):
    """1280 x 640 GitHub social preview, render on the right."""
    bg = "#EEF1EE"  # the CAD renders' background, so the render blends in
    b64 = base64.b64encode(render_png.read_bytes()).decode()
    wm, _ = wordmark(96, 300, 156, NAVY, ORANGE)
    tg, _ = text(INTER, "COMPANION UNIT THAT YAPS", 102, 360, 28, GRAY, tracking=0.16)
    l1, _ = text(INTER_MED, "An expressive desk companion robot that talks,", 100, 452, 30, INK)
    l2, _ = text(INTER_MED, "sees, and moves.", 100, 494, 30, INK)
    chips = ["Raspberry Pi 5", "STM32 + FreeRTOS", "KiCad PCB", "3D printed"]
    cx, chip_svg = 100, []
    for c in chips:
        t, w = text(INTER, c, 0, 0, 20, NAVY)
        w = int(w) + 36
        tt, _ = text(INTER, c, cx + 18, 566, 20, NAVY)
        chip_svg.append(f'<rect x="{cx}" y="538" width="{w}" height="40" rx="20" fill="#FFFFFF" stroke="#D5DBD8" stroke-width="2"/>{tt}')
        cx += w + 12
    body = f"""
  <rect width="1280" height="640" fill="{bg}"/>
  <image href="data:image/png;base64,{b64}" x="700" y="20" width="600" height="600" preserveAspectRatio="xMidYMid slice"/>
  <g transform="translate(92,34) scale(0.55)">{mark(outline=True, stroke=INK)}</g>
  {wm}
  {tg}
  {l1}
  {l2}
  {"".join(chip_svg)}
  <rect x="0" y="628" width="1280" height="12" fill="{ORANGE}"/>"""
    return svg(1280, 640, body, "C.U.T.Y social preview")


def write(name, content):
    (OUT / name).write_text(content, encoding="utf-8")
    return OUT / name


if __name__ == "__main__":
    write("logo-light.svg", lockup(dark=False))
    write("logo-dark.svg", lockup(dark=True))
    write("logo-mark.svg", mark_only())
    write("logo-icon.svg", icon())
    s = write("social-preview.svg", social(ROOT / "hardware/cad/carcasa_v17_fija/renders/frente_34.png"))
    subprocess.run(["rsvg-convert", "-w", "1280", "-h", "640", str(s), "-o", str(OUT / "social-preview.png")], check=True)
    s.unlink()
    subprocess.run(["rsvg-convert", "-w", "512", str(OUT / "logo-icon.svg"), "-o", str(OUT / "logo-icon.png")], check=True)
    print("ok", sorted(p.name for p in OUT.iterdir()))
