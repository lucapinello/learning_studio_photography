"""Draw the two original setup records for the key reconstruction exercise."""
import math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).resolve().parents[1] / 'dist' / 'assets' / 'lessons'
SCALE = 2
WIDTH, HEIGHT = 400, 290
INK, MUTED, GRID = '#f5f2eb', '#c4c8c9', '#627278'
LIGHT, FIELD = '#ffd391', '#202a2e'


def canvas():
    return Image.new('RGB', (WIDTH * SCALE, HEIGHT * SCALE), FIELD)


def line(d, points, color, width=2):
    d.line([(round(x * SCALE), round(y * SCALE)) for x, y in points], fill=color, width=width * SCALE)


def label(d, xy, text, color=INK, size=19, anchor='mm'):
    font = ImageFont.truetype('DejaVuSans.ttf', size * SCALE)
    d.text(tuple(v * SCALE for v in xy), text, fill=color, font=font, anchor=anchor)


def dot(d, x, y, color, radius=6):
    d.ellipse(tuple(round(v * SCALE) for v in (x-radius, y-radius, x+radius, y+radius)), fill=color)


def save(image, name):
    image.resize((WIDTH, HEIGHT), Image.Resampling.LANCZOS).save(OUT / name, lossless=True)


def floor_plan():
    image = canvas()
    d = ImageDraw.Draw(image)
    x, y, radius = 247, 57, 164
    angle = math.radians(-60)
    lx, ly = x + radius * math.sin(angle), y + radius * math.cos(angle)
    line(d, [(x, y), (x, 237)], GRID)
    line(d, [(x, y), (lx, ly)], LIGHT, 3)
    arc = [(x+49*math.sin(math.radians(a)), y+49*math.cos(math.radians(a))) for a in range(-60, 1)]
    line(d, arc, MUTED)
    dot(d, x, y, INK)
    dot(d, lx, ly, LIGHT)
    label(d, (x, 31), 'Sitter')
    label(d, (169, 74), '1.40 m', LIGHT)
    label(d, (208, 125), '−60°')
    label(d, (lx, ly + 27), 'A · key', LIGHT)
    label(d, (x, 257), 'Camera axis', MUTED)
    save(image, 'rebuild-floor.webp')


def elevation():
    image = canvas()
    d = ImageDraw.Draw(image)
    ground, scale = 253, 100
    left, right = 122, 122 + 1.40 * scale
    centre, eye = ground - 1.80 * scale, ground - 1.25 * scale
    line(d, [(26, ground), (375, ground)], GRID)
    line(d, [(left, ground), (left, centre)], GRID)
    line(d, [(right, ground), (right, eye)], GRID)
    line(d, [(left, centre), (right, eye)], LIGHT, 3)
    line(d, [(left, eye), (right, eye)], GRID)
    # The bracket runs from eye level to the reference source centre.
    line(d, [(left - 8, centre), (left - 22, centre), (left - 22, eye), (left - 8, eye)], MUTED)
    dot(d, left, centre, LIGHT)
    dot(d, right, eye, INK)
    label(d, (left, centre-23), 'A · 1.80 m', LIGHT)
    label(d, (51, (centre+eye)/2), '55 cm', MUTED)
    label(d, (right + 25, eye-32), 'Eye · 1.25 m')
    label(d, ((left+right)/2, ground - 17), '1.40 m', MUTED)
    for x in (left,right):
        line(d, [(x-5,ground), (x+5,ground)], MUTED, 2)
    save(image, 'rebuild-elevation.webp')


if __name__ == '__main__':
    floor_plan()
    elevation()
