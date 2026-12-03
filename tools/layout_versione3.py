"""Versione 3: tutto distribuito con passo costante (distanza uguale dalle estremità e tra un oggetto e l'altro).
Sala 9,7 × 9,2 m. Tatami 7 × 7 m (x 0–7, z 1–8). Zona pesi 2,7 × 9,2 m lungo le finestre (x 7–9,7).
Ingresso in legno (z 0–1), striscia del kamiza in legno (z 8–9,2) che porta dal passaggio alla zona pesi."""
import json, math, sys
PI = math.pi
W, D = 9.7, 9.2
TAT = (0.0, 7.0, 1.0, 8.0)          # tatami x0, x1, z0, z1
PES = (7.0, 9.7, 0.0, 9.2)          # zona pesi
def spread(a, b, widths):
    """centri di oggetti di larghezza `widths` in [a, b] con spazi uguali (estremità comprese)"""
    g = (b - a - sum(widths)) / (len(widths) + 1)
    out, p = [], a + g
    for w in widths: out.append(round(p + w / 2, 4)); p += w + g
    return out, round(g, 4)
items, notes = [], []
def it(k, x=None, z=None, rot=0.0, elev=None, wall=None, u=None):
    o = {'id': len(items) + 1, 'k': k, 'rot': round(rot, 4)}
    if wall: o.update(wall=wall, u=round(u, 4), x=0, z=0)
    else: o.update(x=round(x, 4), z=round(z, 4))
    if elev is not None: o['elev'] = elev
    items.append(o)
# misure reali (i modelli 3D scalano le proporzioni): rack 2,25 × 1,43, panca 0,86 × 1,54
RACK_W, RACK_D, BENCH_D = 2.246, 1.432, 1.54
# ---------- zona pesi (x 7–9,7) ----------
cx = (PES[0] + PES[1]) / 2                                   # 8,35: asse della zona
it('halfrack', cx, D - RACK_D / 2, PI)                       # contro la parete di fondo, margini uguali (0,23 m)
it('benchadj', cx, D - RACK_D + 0.3, PI)                     # dentro il rack
rack_front = D - RACK_D
zs, g = spread(0.0, rack_front, [])                          # (niente)
# parete B davanti al rack: kettlebell e manubri, spazi uguali dall'angolo al rack
zs, g1 = spread(0.0, rack_front, [1.4, 2.2]); notes.append(('Parete B, rastrelliere', zs, g1))
it('kbrack', W - 0.25, zs[0], -PI / 2); it('dbrack', W - 0.31, zs[1], -PI / 2)
# sotto la vetrata A, nella zona pesi: due plyo box; davanti, due sacchi sullo stesso asse
xs, g2 = spread(PES[0], PES[1], [0.75, 0.75]); notes.append(('Parete A, plyo box', xs, g2))
for x in xs: it('plyo', x, 0.25)
for x in xs: it('sacco', x, 1.6, elev=0.7)
it('timer', wall='B', u=0.85, elev=2.4)                      # parete piena B (z 0–1,7), al centro
# ---------- tatami: tre makiwara lungo la parete D, sopra ogni makiwara un'applique ----------
mz, g3 = spread(TAT[2], TAT[3], [0.4, 0.4, 0.4]); notes.append(('Parete D, makiwara', mz, g3))
for z in mz: it('makiwara', 0.25, z, PI / 2)
for z in mz: it('applique', wall='D', u=z, elev=1.9)
it('persona', 3.5, 4.5, 0)
# ---------- kamiza sulla parete C (tratto del tatami, x 0–7): rotolo, kamidana, rotolo; targa sopra ----------
kx, g4 = spread(TAT[0], TAT[1], [0.5, 0.9, 0.5]); notes.append(('Parete C, kamiza', kx, g4))
it('kamidana', wall='C', u=kx[1], elev=2.2)
for x in ((kx[0] + kx[1]) / 2, (kx[1] + kx[2]) / 2): it('applique', wall='C', u=x, elev=1.6)
# ---------- ingresso ----------
it('scarpiera', (4.6 + PES[0]) / 2, 0.175, 0)               # sotto la vetrata, tra il portone e la zona pesi
it('estintore', wall='A', u=4.75, elev=0.25)                 # tratto di muro tra portone e vetrata
it('appendiabiti', wall='D', u=0.61, elev=1.65)
# ---------- luci a soffitto: griglie regolari ----------
bx, g5 = spread(TAT[0], TAT[1], [0, 0, 0]); bz, g6 = spread(TAT[2], TAT[3], [1.5, 1.5]); notes.append(('Barre sul tatami x', bx, g5)); notes.append(('Barre sul tatami z', bz, g6))
for x in bx:
    for z in bz: it('barraled', x, z, PI / 2, elev=3.2)
pz, g7 = spread(PES[2], PES[3], [1.5, 1.5, 1.5]); notes.append(('Barre zona pesi z', pz, g7))
for z in pz: it('barraled', cx, z, PI / 2, elev=3.2)
# ---------- pavimento ----------
nx, nz = 10, 10
cells = []
for j in range(nz):
    for i in range(nx):
        if i >= 7: c = 'g2'
        elif 1 <= j <= 7: c = 'tp'
        else: c = 'lg'
        cells.append(c)
room = {'cols': {'A': '#e3d3b5', 'B': '#e3d3b5', 'C': '#3b4a6b', 'D': '#e3d3b5'}, 'curPat': 'sakura'}
decals = [
  {'type': 'txt', 'text': '空手道', 'font': 'brush', 'color': '#1d1d1d', 'bg': '#efe6d2', 'frame': 'gaku', 'w': 2.0, 'wall': 'C', 'u': kx[1], 'elev': 3.1, 'name': 'Karate-dō'},
  {'type': 'txt', 'text': '心技体', 'font': 'brush', 'color': '#1d1d1d', 'bg': '#f3ecdc', 'vert': True, 'frame': 'scroll', 'w': 0.5, 'wall': 'C', 'u': kx[0], 'elev': 0.95, 'name': 'Rotolo: mente, tecnica, corpo'},
  {'type': 'txt', 'text': '守破離', 'font': 'brush', 'color': '#1d1d1d', 'bg': '#f3ecdc', 'vert': True, 'frame': 'scroll', 'w': 0.5, 'wall': 'C', 'u': kx[2], 'elev': 0.95, 'name': 'Rotolo: shu ha ri'},
]
json.dump({'items': items, 'cells': cells, 'nx': nx, 'nz': nz, 'room': room, 'decals': decals}, open(sys.argv[1], 'w'), separators=(',', ':'))
for n, c, g in notes: print(f'{n}: centri {c}, spazio {g}')
print(len(items), 'oggetti')
