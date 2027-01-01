#!/usr/bin/env python3
"""Generate section Open Graph images in the style of app/opengraph-image.png.

Run from the repo root: python3 scripts/gen-section-og.py
"""

from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
BASE = ROOT / "app/opengraph-image.png"
def _font_path(*candidates: str) -> Path:
    for candidate in candidates:
        path = Path(candidate)
        if path.exists():
            return path
    raise FileNotFoundError(candidates[0])


DISPLAY = _font_path(
    "/usr/share/fonts/truetype/sand-box/google/Plus Jakarta Sans/PlusJakartaSans-VariableFont_wght.ttf",
    "/tmp/og-fonts/PlusJakartaSans-VariableFont_wght.ttf",
)
SANS = _font_path(
    "/usr/share/fonts/truetype/sand-box/google/Inter/Inter-VariableFont_opsz,wght.ttf",
    "/tmp/og-fonts/Inter-VariableFont.ttf",
)

FILL = (246, 240, 228)
LINE = (240, 230, 217)
AA = (246, 239, 227)
HEAD = (33, 24, 19)
BODY = (79, 68, 59)
HIGHLIGHT = (242, 181, 60)
GRID = 24
TEXT_LEFT = 74
TEXT_RIGHT = 600
TEXT_TOP = 174
FOOTER_TOP = 620
PHOTO_LEFT = 681

SECTIONS = [
    {
        "path": ROOT / "app/guides/opengraph-image.png",
        "alt_path": ROOT / "app/guides/opengraph-image.alt.txt",
        "lines": ["Cost guides", "with the", "source named"],
        "highlight": "source named",
        "body": "Quantities you can check. Dollar figures only with a source.",
        "alt": "BuildItCost cost guides with the source named. Quantities you can check. Dollar figures only with a source.",
    },
    {
        "path": ROOT / "app/tools/opengraph-image.png",
        "alt_path": ROOT / "app/tools/opengraph-image.alt.txt",
        "lines": ["Count yards,", "bags, boards,", "and boxes"],
        "highlight": "and boxes",
        "body": "Calculators for concrete, lumber, flooring, paint, and more.",
        "alt": "BuildItCost calculators. Count yards, bags, boards, and boxes.",
    },
    {
        "path": ROOT / "app/estimates/opengraph-image.png",
        "alt_path": ROOT / "app/estimates/opengraph-image.alt.txt",
        "lines": ["Sample project", "plans"],
        "highlight": "plans",
        "body": "Compare materials and labor costs before you plan your own.",
        "alt": "BuildItCost sample estimates. Sample project plans. Compare materials and labor costs before you plan your own.",
    },
    {
        "path": ROOT / "app/methodology/opengraph-image.png",
        "alt_path": ROOT / "app/methodology/opengraph-image.alt.txt",
        "lines": ["How", "BuildItCost", "estimates"],
        "highlight": "estimates",
        "body": "Installed cost, materials plus labor, from a measurement.",
        "alt": "How BuildItCost estimates. Installed cost, materials plus labor, from a measurement.",
    },
]


def font(path: Path, size: int, weight: int, optical: int | None = None) -> ImageFont.FreeTypeFont:
    loaded = ImageFont.truetype(str(path), size)
    axes = loaded.get_variation_axes()
    if len(axes) == 2 and optical is not None:
        loaded.set_variation_by_axes([optical, weight])
    else:
        loaded.set_variation_by_axes([weight])
    return loaded


def paint_grid(im: Image.Image, box: tuple[int, int, int, int]) -> None:
    x0, y0, x1, y1 = box
    crop = im.crop((x0, y0, x1, y1))
    pix = crop.load()
    w, h = crop.size
    for y in range(h):
        gy = y0 + y
        for x in range(w):
            gx = x0 + x
            on_x = gx % GRID == 0
            on_y = gy % GRID == 0
            near_x = gx % GRID == 1 or gx % GRID == GRID - 1
            near_y = gy % GRID == 1 or gy % GRID == GRID - 1
            if on_x or on_y:
                pix[x, y] = LINE
            elif near_x or near_y:
                pix[x, y] = AA
            else:
                pix[x, y] = FILL
    im.paste(crop, (x0, y0))


def wrap(draw: ImageDraw.ImageDraw, text: str, fnt: ImageFont.FreeTypeFont, max_width: int) -> list[str]:
    words = text.split()
    lines: list[str] = []
    current = ""
    for word in words:
        trial = word if not current else f"{current} {word}"
        if draw.textlength(trial, font=fnt) <= max_width:
            current = trial
        else:
            if current:
                lines.append(current)
            current = word
    if current:
        lines.append(current)
    return lines


def rounded_highlight(im: Image.Image, xy: tuple[int, int, int, int], radius: int, color: tuple[int, int, int]) -> None:
    overlay = Image.new("RGBA", im.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    draw.rounded_rectangle(xy, radius=radius, fill=color + (255,))
    base = im.convert("RGBA")
    composed = Image.alpha_composite(base, overlay)
    im.paste(composed.convert("RGB"))


def render_section(base: Image.Image, spec: dict) -> Image.Image:
    im = base.copy()
    paint_grid(im, (0, 140, PHOTO_LEFT, FOOTER_TOP))
    draw = ImageDraw.Draw(im)
    head_font = font(DISPLAY, 68, 800)
    body_font = font(SANS, 26, 500, optical=32)
    max_width = TEXT_RIGHT - TEXT_LEFT
    lines = spec["lines"]
    line_height = 76
    # Vertically align a 2–4 line headline so the last line sits near the
    # homepage highlight band (around y=424) when there are four lines.
    y = TEXT_TOP
    if len(lines) < 4:
        y = TEXT_TOP + (4 - len(lines)) * 20

    highlight = spec["highlight"]
    # Draw highlight first, under the matching words.
    joined_start = 0
    for line in lines:
        if highlight and highlight in line:
            idx = line.find(highlight)
            prefix = line[:idx]
            x0 = TEXT_LEFT + int(draw.textlength(prefix, font=head_font))
            x1 = x0 + int(draw.textlength(highlight, font=head_font))
            ascent, descent = head_font.getmetrics()
            # Marker stroke sits under the lowercase letters, like the homepage.
            top = y + ascent - 18
            bottom = top + 24
            rounded_highlight(im, (x0 - 6, top, x1 + 8, bottom), 6, HIGHLIGHT)
            draw = ImageDraw.Draw(im)
        y += line_height
        joined_start += len(line) + 1

    y = TEXT_TOP
    if len(lines) < 4:
        y = TEXT_TOP + (4 - len(lines)) * 20
    for line in lines:
        draw.text((TEXT_LEFT, y), line, font=head_font, fill=HEAD)
        y += line_height

    body_y = max(y + 8, 450)
    body_lines = wrap(draw, spec["body"], body_font, max_width)
    for line in body_lines:
        draw.text((TEXT_LEFT, body_y), line, font=body_font, fill=BODY)
        body_y += 36
    return im


def main() -> None:
    base = Image.open(BASE).convert("RGB")
    for spec in SECTIONS:
        spec["path"].parent.mkdir(parents=True, exist_ok=True)
        image = render_section(base, spec)
        # Palette-compress so WhatsApp and other crawlers accept the file (< 300 KB).
        image.convert("RGB").convert("P", palette=Image.ADAPTIVE, colors=256).save(spec["path"], "PNG", optimize=True)
        spec["alt_path"].write_text(spec["alt"].rstrip() + "\n")
        print(f"wrote {spec['path'].relative_to(ROOT)} ({spec['path'].stat().st_size} bytes)")


if __name__ == "__main__":
    main()
