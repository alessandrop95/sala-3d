"""Versione 2, tutta nuova: kamiza sulla parete sinistra (D) color sumi con scritte, tatami grigio con bordo rosso,
forza lungo la parete di fondo (C) su gomma grigia, pareti bianche, tende asanoha. Pochi oggetti, tatami libero."""
import json, math, sys
PI = math.pi
items = []
def it(k, x=None, z=None, rot=0.0, elev=None, wall=None, u=None, **kw):
    o = {'id': len(items) + 1, 'k': k, 'rot': round(rot, 4)}
    if wall: o.update(wall=wall, u=u, x=0, z=0)
    else: o.update(x=x, z=z)
    if elev is not None: o['elev'] = elev
    o.update(kw); items.append(o)
# ---- ingresso (fascia di legno davanti, a destra del portone, sotto la vetrata) ----
it('scarpiera', 6.0, 0.2)
it('panchina', 7.65, 0.25)
it('appendiabiti', wall='B', u=0.75, elev=1.65)
it('estintore', wall='A', u=4.75, elev=0.25)
it('chochin', 6.3, 0.75, elev=2.3); it('chochin', 8.1, 0.75, elev=2.3)
# ---- kamiza sulla parete D (sumi): kamidana, lanterne a muro, taiko ----
it('kamidana', wall='D', u=3.45, elev=2.2)
it('applique', wall='D', u=2.55, elev=1.95); it('applique', wall='D', u=4.35, elev=1.95)
it('taiko', 0.55, 6.05, PI / 2)
for u in (2.0, 4.9): it('ledstrip', wall='D', u=u, elev=2.75)
# ---- tatami libero ----
it('persona', 4.6, 3.8, -PI / 2)
it('sacco', 7.5, 2.4, elev=0.7); it('sacco', 7.5, 5.4, elev=0.7)
# ---- corsia sotto le finestre (B): scaletta per agilità e porta dischi ----
it('scaletta', 9.15, 4.0)
it('platetree', 9.3, 6.95)
# ---- forza lungo il fondo (C) ----
for x in (1.95, 2.8, 3.65): it('makiwara', x, 8.95, PI)
it('timer', wall='C', u=2.8, elev=2.35)
it('cordesalto', wall='C', u=4.15, elev=1.1)
it('kbrack', 5.35, 8.95, PI)
it('plyo', 6.55, 8.95, PI); it('plyo', 6.55, 8.35, PI)
it('pullbar', wall='C', u=5.3, elev=2.2); it('pullbar', wall='C', u=6.6, elev=2.2)
it('halfrack', 8.55, 8.55)
it('benchadj', 8.55, 7.85)
# ---- luci ----
for x in (3.0, 6.0):
    for z in (2.6, 5.4): it('barraled', x, z, PI / 2, elev=3.0)
it('barraled', 3.0, 8.15, 0, elev=3.0); it('barraled', 6.3, 8.15, 0, elev=3.0)
for u in (4.3, 6.7): it('ledstrip', wall='C', u=u, elev=2.7)
# ---- pavimento: fascia d'ingresso e kamiza in legno, tatami 7 × 6 m grigio con bordo rosso, gomma grigia per la forza ----
nx, nz = 10, 10
cells = []
for j in range(nz):
    for i in range(nx):
        if j == 0 or i == 0: c = 'lg'
        elif j >= 7: c = 'g2'
        elif i >= 8: c = 'g2'
        elif i in (1, 7) or j in (1, 6): c = 'tr'
        else: c = 'tg'
        cells.append(c)
room = {'cols': {'A': '#f8f7f4', 'B': '#f8f7f4', 'C': '#f8f7f4', 'D': '#3a3937'}, 'curPat': 'asanoha'}
decals = [
  {'type': 'img', 'file': 'stampe/montagne-sumie.webp', 'w': 4.4, 'frame': 'gaku', 'wall': 'C', 'u': 5.6, 'elev': 2.85, 'name': 'Montagne nella nebbia (stampa)'},
  {'type': 'txt', 'text': '神の館道場', 'font': 'brush', 'color': '#1d1d1d', 'bg': '#efe6d2', 'frame': 'gaku', 'w': 2.5, 'wall': 'D', 'u': 3.45, 'elev': 3.0, 'name': 'Nome del dojo'},
  {'type': 'txt', 'text': '礼に始まり礼に終わる', 'font': 'brush', 'color': '#1d1d1d', 'bg': '#f3ecdc', 'vert': True, 'frame': 'scroll', 'w': 0.5, 'wall': 'D', 'u': 1.55, 'elev': 0.75, 'name': 'Rotolo: inizia e finisce con il saluto'},
  {'type': 'txt', 'text': '空手に先手なし', 'font': 'brush', 'color': '#1d1d1d', 'bg': '#f3ecdc', 'vert': True, 'frame': 'scroll', 'w': 0.5, 'wall': 'D', 'u': 5.35, 'elev': 0.95, 'name': 'Rotolo: nel karate non si attacca per primi'},
]
import base64
for d in decals:
    if d['type'] == 'img':
        d['src'] = 'data:image/webp;base64,' + base64.b64encode(open(d.pop('file'), 'rb').read()).decode()
        d['iw'], d['ih'] = 1800, 600
json.dump({'items': items, 'cells': cells, 'nx': nx, 'nz': nz, 'room': room, 'decals': decals}, open(sys.argv[1], 'w'), separators=(',', ':'))
print(len(items), 'oggetti +', len(decals), 'decorazioni')
