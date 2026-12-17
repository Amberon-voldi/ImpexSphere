"""Builds framed Play Store phone screenshots (1080x1920) from raw phone captures.

Usage: python3 make_screenshots.py raw1.png "EYEBROW" "Headline line 1|line 2" out.png [...]
"""
import sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H = 1080, 1920
BG, BG2, GOLD, INK, MUTED = (5, 10, 23), (15, 27, 54), (217, 181, 107), (238, 241, 248), (135, 144, 170)
BOLD = "/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf"
REG = "/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf"
STATUS_BAR = 0.04  # share of the capture's height to crop off the top (phone status bar)


def background():
    img = Image.new("RGB", (W, H), BG)
    px = img.load()
    for y in range(H):
        t = y / H
        c = tuple(round(BG[i] + (BG2[i] - BG[i]) * t) for i in range(3))
        for x in range(W):
            px[x, y] = c
    glow = Image.new("L", (W, H), 0)
    ImageDraw.Draw(glow).ellipse((W * 0.1, 900, W * 0.9, 1700), fill=70)
    glow = glow.filter(ImageFilter.GaussianBlur(160))
    img.paste(Image.new("RGB", (W, H), GOLD), (0, 0), glow)
    return img


def rounded(size, r):
    m = Image.new("L", size, 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, size[0] - 1, size[1] - 1), r, fill=255)
    return m


def spaced(draw, xy, text, font, fill, spacing):
    x, y = xy
    total = sum(draw.textlength(ch, font=font) for ch in text) + spacing * (len(text) - 1)
    x = (W - total) / 2
    for ch in text:
        draw.text((x, y), ch, font=font, fill=fill)
        x += draw.textlength(ch, font=font) + spacing


def build(raw, eyebrow, headline, out):
    img = background()
    d = ImageDraw.Draw(img)

    spaced(d, (0, 110), eyebrow.upper(), ImageFont.truetype(BOLD, 30), GOLD, 6)
    f = ImageFont.truetype(BOLD, 70)
    y = 170
    for line in headline.split("|"):
        tw = d.textlength(line, font=f)
        d.text(((W - tw) / 2, y), line, font=f, fill=INK)
        y += 88

    shot = Image.open(raw).convert("RGB")
    shot = shot.crop((0, round(shot.height * STATUS_BAR), shot.width, shot.height))
    sw = 680
    sh = round(shot.height * sw / shot.width)
    shot = shot.resize((sw, sh), Image.LANCZOS)

    bezel = 16
    fw, fh = sw + 2 * bezel, sh + 2 * bezel
    fx, fy = (W - fw) // 2, y + 60

    shadow = Image.new("L", (W, H), 0)
    ImageDraw.Draw(shadow).rounded_rectangle((fx, fy + 30, fx + fw, fy + fh + 30), 72, fill=170)
    img.paste((0, 0, 0), (0, 0), shadow.filter(ImageFilter.GaussianBlur(40)))

    d = ImageDraw.Draw(img)
    d.rounded_rectangle((fx, fy, fx + fw, fy + fh), 72, fill=(22, 32, 58), outline=(52, 64, 96), width=3)
    img.paste(shot, (fx + bezel, fy + bezel), rounded((sw, sh), 58))

    img.save(out, optimize=True)
    print(out, img.size)


if __name__ == "__main__":
    a = sys.argv[1:]
    for i in range(0, len(a), 4):
        build(*a[i : i + 4])
