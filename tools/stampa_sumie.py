"""Stampa originale in stile sumi-e: catene di montagne nella nebbia, sole rosso, ramo di pino, uccelli, sigillo rosso."""
import numpy as np, math, sys, io, base64
from PIL import Image, ImageDraw, ImageFilter, ImageFont
W, H = 1800, 600
rng = np.random.default_rng(7)
# carta: avorio con fibre leggere
paper = np.ones((H, W, 3)) * np.array([239, 232, 216]) / 255
fib = rng.normal(0, 1, (H // 4, W // 4)); fib = np.array(Image.fromarray(((fib - fib.min()) / np.ptp(fib) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)) / 255
paper *= (0.97 + 0.03 * fib)[..., None]
img = paper.copy()
yy, xx = np.mgrid[0:H, 0:W]
def ridge(base, amp, freq, seed, rough=0.35):
    r = np.random.default_rng(seed); x = np.linspace(0, 1, W); y = np.zeros(W)
    for k in range(1, 7):
        y += amp / k ** (1 + rough) * np.sin(2 * math.pi * (freq * k * x + r.random()))
    return base - y
def wash(mask_top, tone, fade):
    """inchiostro diluito: più scuro sul crinale, si perde verso il basso nella nebbia"""
    global img
    d = yy - mask_top[None, :]
    a = np.clip(1 - d / fade, 0, 1) * (d >= 0)
    a = np.where(d >= 0, np.clip(0.25 + 0.75 * np.exp(-d / (fade * 0.35)), 0, 1) * np.clip(1 - d / fade, 0, 1), 0)
    edge = np.exp(-np.abs(d) / 2.2) * (d >= -2) * 0.35   # bordo del pennello
    a = np.clip(a + edge, 0, 1) * tone
    img = img * (1 - a[..., None]) + np.array([0.13, 0.12, 0.12]) * a[..., None]
# sole rosso dietro le montagne
cx, cy, R = 1260, 250, 105
sun = np.clip((R - np.hypot(xx - cx, yy - cy)) / 3, 0, 1) * 0.88
img = img * (1 - sun[..., None]) + np.array([0.72, 0.18, 0.14]) * sun[..., None]
# tre catene: lontana chiara, media, vicina scura
wash(ridge(330, 70, 1.3, 3), 0.28, 260)
wash(ridge(400, 85, 0.9, 11), 0.45, 230)
wash(ridge(470, 70, 1.6, 5, 0.2), 0.72, 200)
# nebbia bassa
mist = np.clip((yy - 430) / 170, 0, 1) ** 1.4 * 0.55
img = img * (1 - mist[..., None]) + paper * mist[..., None]
im = Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8))
d = ImageDraw.Draw(im)
# ramo di pino da sinistra
ink = (28, 26, 25)
pts = [(-20, 80), (120, 120), (240, 105), (360, 150), (470, 140)]
for i in range(len(pts) - 1):
    for t in range(4):
        d.line([(pts[i][0], pts[i][1] + t), (pts[i + 1][0], pts[i + 1][1] + t)], fill=ink, width=int(18 - i * 3.5))
for (x0, y0) in [(140, 118), (250, 106), (330, 140), (420, 142), (200, 112), (380, 146)]:
    for a in np.linspace(-2.6, -0.5, 11):
        L = rng.uniform(32, 52); d.line([(x0, y0), (x0 + L * math.cos(a) * 1.3, y0 + L * math.sin(a) * 0.7)], fill=(32, 40, 34), width=3)
    for a in np.linspace(0.4, 2.7, 11):
        L = rng.uniform(24, 40); d.line([(x0, y0), (x0 + L * math.cos(a) * 1.3, y0 + L * math.sin(a) * 0.55)], fill=(32, 40, 34), width=3)
# uccelli in volo
for (bx, by, s) in [(820, 150, 22), (870, 128, 17), (905, 160, 14)]:
    d.line([(bx - s, by - s * 0.35), (bx - s * 0.3, by - s * 0.1), (bx, by)], fill=ink, width=4)
    d.line([(bx, by), (bx + s * 0.3, by - s * 0.15), (bx + s, by - s * 0.45)], fill=ink, width=4)
# sigillo rosso (hanko) con 神館
sx, sy, S = 1640, 440, 92
d.rectangle([sx, sy, sx + S, sy + S], fill=(176, 40, 32))
try:
    f = ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc', 40, index=0)
    for i, ch in enumerate('神館'):
        d.text((sx + S / 2, sy + 24 + i * 44), ch, font=f, fill=(244, 232, 214), anchor='mm')
except Exception as e:
    print('font', e)
im = im.filter(ImageFilter.GaussianBlur(0.6))
out = io.BytesIO(); im.save(out, 'WEBP', quality=72, method=6)
b = out.getvalue(); open(sys.argv[1], 'wb').write(b)
im.save(sys.argv[1].replace('.webp', '.png'))
print('webp', len(b), 'b64', len(base64.b64encode(b)), 'asp', H / W)
