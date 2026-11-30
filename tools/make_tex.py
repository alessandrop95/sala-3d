# uso: python3 tools/make_tex.py (le foto originali 1k in tex_in/, nomi sala3d_tex_<nome>_<diff/disp/rough>.*)
# converte le texture fotografiche (Poly Haven, CC0) nel formato dei livelli di dettaglio del motore:
# R = variazione di colore (1 + (R-0.5)*2 = rapporto sul colore scelto), G = rilievo, B = ruvidità (attorno a 0.5)
import sys, json
import numpy as np
from PIL import Image
from scipy import ndimage
S = 1024
# nome: (cartella, contrasto fine, contrasto ampio, ruvidità, sfocatura del rilievo)
MATS = {
    'tatami':   (1.10, 0.35, 1.2, 28),
    'gomma':    (1.00, 0.30, 1.2, 24),
    'legno':    (1.15, 0.45, 1.0, 40),
    'intonaco': (0.75, 0.30, 1.0, 40),
    'cemento':  (0.90, 0.40, 1.0, 48),
    'pelle':    (0.80, 0.25, 1.0, 24),
    'tessuto':  (0.80, 0.20, 1.0, 24),
}
stats = {}
for name, (chi, clo, kr, sig) in MATS.items():
    load = lambda m: Image.open(f'tex_in/sala3d_tex_{name}_{m}')
    diff = np.asarray(load('diff.jpg').convert('RGB').resize((S, S), Image.LANCZOS)).astype(np.float64) / 255
    lin = diff ** 2.2
    L = 0.2126 * lin[..., 0] + 0.7152 * lin[..., 1] + 0.0722 * lin[..., 2]
    G = ndimage.gaussian_filter(L, 64, mode='wrap')
    ratio = 1 + chi * (L / G - 1) + clo * (G / L.mean() - 1)
    R = np.clip(0.5 + (ratio - 1) / 2, 0, 1)
    dimg = load('disp.png')
    d = np.asarray(dimg.resize((S, S), Image.LANCZOS) if dimg.mode != 'I;16' else Image.fromarray(np.asarray(dimg).astype(np.float32)).resize((S, S), Image.LANCZOS)).astype(np.float64)
    if d.ndim == 3: d = d[..., 0]
    d = d - ndimage.gaussian_filter(d, sig, mode='wrap')
    lo, hi = np.percentile(d, [0.5, 99.5]); Gc = np.clip((d - lo) / max(hi - lo, 1e-9), 0, 1)
    rgh = np.asarray(load('rough.jpg').convert('L').resize((S, S), Image.LANCZOS)).astype(np.float64) / 255
    B = np.clip(0.5 + (rgh - rgh.mean()) * kr * 2, 0, 1)
    out = (np.stack([R, Gc, B], -1) * 255 + 0.5).astype(np.uint8)
    im = Image.fromarray(out, 'RGB')
    if name in ('pelle', 'tessuto', 'cemento'): im = im.resize((512, 512), Image.LANCZOS)   # oggetti piccoli o poco visti: basta metà risoluzione
    im.save(f'tex/{name}.jpg', quality=82, subsampling=0)
    stats[name] = dict(ratio=[round(float(np.percentile(ratio, 1)), 2), round(float(np.percentile(ratio, 99)), 2)], rough_mean=round(float(rgh.mean()), 2))
print(json.dumps(stats))
