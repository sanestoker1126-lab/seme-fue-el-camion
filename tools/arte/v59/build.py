import json, os, sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
sys.path.insert(0, os.path.dirname(__file__))
from cut import cut, load
REPO = sys.argv[1]
SEG = {n: {c['id']: c for c in json.load(open(f'out/seg_{n}.json'))['comps']} for n in ['astro_blaster','astro_espada','ovni','toxica_sheet','toxica_panels']}
def C(n, i, pad=3):
    c = SEG[n][i]; return (c['x']/2-pad, c['y']/2-pad, (c['x']+c['w'])/2+pad, (c['y']+c['h'])/2+pad)
def clipy(b, y0, y1): return (b[0], max(b[1], y0), b[2], min(b[3], y1))

def feet_anchor(im):
    a = np.asarray(im.getchannel('A')) > 128
    ys, xs = np.nonzero(a); h = a.shape[0]
    band = ys >= ys.max() - max(4, int(h*0.08))
    return float(xs[band].mean()), float(ys.max()+1)

# ---------- 1. Sofía astronauta con armas ----------
def sofia_frames(sheet, clips):
    out = {}
    for clip, boxes in clips.items():
        out[clip] = []
        for b in boxes:
            im, _ = cut(sheet, b, min_frac=0.15)
            out[clip].append(im)
    return out
B = 'astro_blaster'; E = 'astro_espada'
blaster = sofia_frames(B, {
    'recoger': [C(B,4), C(B,5), C(B,6)],
    'idle': [C(B,7), C(B,8), C(B,9), C(B,10)],
    'walk': [C(B,41), C(B,42), C(B,43), C(B,44)],
    'cargar': [C(B,11)],
    'disparo': [(50,420,166,580), (235,420,352,580), (395,420,532,580), (610,420,745,580)],
    'victoria': [C(B,39), C(B,40)],
})
espada = sofia_frames(E, {
    'recoger': [C(E,5), C(E,6), C(E,7), C(E,8)],
    'alzar': [C(E,12), C(E,16), C(E,17)],
    'idle': [C(E,34), C(E,35), C(E,36), C(E,37), C(E,38)],
    'walk': [C(E,19), C(E,20)],
    'tajo': [(5,385,165,577), (180,385,365,577), (600,425,758,577)],
})
# Escala: el cuadro de caminar sin arma (0) de cada hoja = 202 px, como el «walk» del atlas actual.
def sheet_scale(sheet):
    im, _ = cut(sheet, C(sheet, 0)); return 202.0 / im.height
def scaled(frames, k):
    return {c: [f.resize((max(1,round(f.width*k)), max(1,round(f.height*k))), Image.LANCZOS) for f in L] for c, L in frames.items()}
kb, ke = sheet_scale(B), sheet_scale(E)
blaster = scaled(blaster, kb); espada = scaled(espada, ke)

def pack(images, pad=6, maxw=2048):
    order = sorted(range(len(images)), key=lambda i: -images[i].height)
    x = y = pad; row = 0; pos = [None]*len(images)
    for i in order:
        im = images[i]
        if x + im.width + pad > maxw: x = pad; y += row + pad; row = 0
        pos[i] = (x, y); x += im.width + pad; row = max(row, im.height)
    H = y + row + pad
    W = max(p[0]+images[i].width for i,p in enumerate(pos)) + pad
    can = Image.new('RGBA', (W, H), (0,0,0,0))
    for i,(px,py) in enumerate(pos): can.alpha_composite(images[i], (px,py))
    return can, pos

def production(sets, sheet_rel, ms):
    imgs = []; idx = {}
    for sid, frames in sets.items():
        for clip, L in frames.items():
            for j, im in enumerate(L): idx[(sid,clip,j)] = len(imgs); imgs.append(im)
    can, pos = pack(imgs)
    os.makedirs(os.path.dirname(os.path.join(REPO, sheet_rel)), exist_ok=True)
    can.save(os.path.join(REPO, sheet_rel), 'WEBP', quality=92, method=6)
    out = {}
    for sid, frames in sets.items():
        clips = {}
        for clip, L in frames.items():
            fr = []
            for j, im in enumerate(L):
                ax, ay = feet_anchor(im); px, py = pos[idx[(sid,clip,j)]]
                fr.append([px, py, im.width, im.height, round(ax,1), round(ay,1), 'right'])
            clips[clip] = {'frames': fr, 'ms': ms.get(clip, 120), 'loop': clip in ('idle','walk'), 'anchor': 'feet', 'direction': 'right'}
        out[sid] = {'sheet': sheet_rel, 'ref': 206, 'clips': clips}
    return out, can.size
PROD, psize = production({'sofia_astro_blaster': blaster, 'sofia_astro_espada': espada},
    'assets/production/sofia_astro_armas/atlas.webp',
    {'recoger': 140, 'idle': 200, 'walk': 120, 'cargar': 100, 'disparo': 70, 'victoria': 220, 'alzar': 130, 'tajo': 80})

# ---------- 2. Efectos (armas y OVNI) ----------
def arco_mask(name, box):
    """Arco del tajo (cuadro 23): píxeles cian/azules fuera del casco; el traje blanco no entra (b ≈ r)."""
    a, bg = load(name)
    x0,y0,x1,y1 = [int(v*2) for v in box]
    rgb = a[y0:y1, x0:x1]; r,g,b = rgb[...,0], rgb[...,1], rgb[...,2]
    cyan = (b - r > 22) & (g > r) & (b > 110)
    yy, xx = np.mgrid[y0:y1, x0:x1]
    helmet = ((xx/2-472)**2 + (yy/2-428)**2) < 34**2
    m = cyan & ~helmet
    m = ndi.binary_opening(m, iterations=1)
    lab, n = ndi.label(ndi.binary_dilation(m, iterations=3))
    areas = ndi.sum(m, lab, np.arange(1,n+1)); keep = [i+1 for i,ar in enumerate(areas) if ar > 400]
    m = m & np.isin(lab, keep)
    d = np.sqrt(((rgb-bg)**2).sum(2)); al = np.clip((d-8)/110,0,1) * ndi.gaussian_filter(m.astype(float), 1.0)
    al = np.clip(al*1.4, 0, 1)
    col = np.clip(bg + (rgb-bg)/np.maximum(al,1e-3)[...,None], 0, 255)
    im = Image.fromarray(np.dstack([col, al*255]).astype(np.uint8), 'RGBA')
    return im.crop(im.getchannel('A').point(lambda v: 255 if v>8 else 0).getbbox())
O = 'ovni'
FX_SRC = {
  # clip: [(imagen, ancla 'c'|'l'|'t'), ...]
  'blaster_anillo': [(cut(B,(169,440,205,525),'fx')[0],'l'), (cut(B,(355,440,392,520),'fx')[0],'l')],
  'blaster_bola': [(cut(B,(534,435,612,525),'fx')[0],'l')],
  'blaster_estallido': [(cut(B,(747,418,862,550),'fx')[0],'l')],
  'blaster_polvo': [(cut(B,(818,520,878,578),'fx',keep='all')[0],'c')],
  'blaster_proyectil': [(cut(B,(1255,462,1352,512),'fx')[0],'r'), (cut(B,(1140,468,1242,505),'fx')[0],'r')],
  'espada_arco': [(arco_mask(E,(380,388,596,575)),'c')],
  'ovni_rayo': [(cut(O,(458,198,675,292),'fx')[0],'l')],
  'ovni_rayo_v': [(cut(O,(525,425,680,577),'fx',keep='all')[0],'t'), (cut(O,(698,428,845,577),'fx',keep='all')[0],'t'), (cut(O,(860,432,1025,578),'fx',keep='all')[0],'t')],
}
ICONS = {'blaster': cut(B, C(B,1))[0], 'espada': cut(E, (425,132,515,195))[0]}
fx_imgs = []; fx_meta = {}
for clip, L in FX_SRC.items():
    fx_meta[clip] = []
    for im, anc in L:
        fx_meta[clip].append((len(fx_imgs), anc)); fx_imgs.append(im)
for k, im in ICONS.items():
    fx_meta['icono_'+k] = [(len(fx_imgs), 'c')]; fx_imgs.append(im)
can, pos = pack(fx_imgs)
can.save(os.path.join(REPO, 'assets/fx/v59_armas_ovni.webp'), 'WEBP', quality=92, method=6)
FX = {'sheet': 'assets/fx/v59_armas_ovni.webp', 'clips': {}}
for clip, L in fx_meta.items():
    fr = []
    for i, anc in L:
        im = fx_imgs[i]; px, py = pos[i]; w, h = im.size
        ax = {'c': w/2, 'l': 0, 'r': w, 't': w/2}[anc]; ay = 0 if anc == 't' else h/2
        fr.append([px, py, w, h, round(ax,1), round(ay,1)])
    FX['clips'][clip] = fr

# ---------- 3. OVNI (enemigo con arte propio, formato EXTRA_FOES) ----------
def saucer_center(im):
    a = np.asarray(im).astype(int); r,g,b,al = a[...,0],a[...,1],a[...,2],a[...,3]
    m = (al > 200) & (g < r) & (g < b) & (r < 175) & (b < 210)
    ys, xs = np.nonzero(m)
    return float(xs.mean()), float(ys.mean())
UFO = {
  'flota': [C(O,i) for i in range(8)],
  'carga': [C(O,8), C(O,9)],
  'disparo': [(340,190,462,305)],
  'rayo_carga': [C(O,16), C(O,17), C(O,18)],
  'rayo': [(525,345,680,428), (698,345,845,432), (868,345,1022,438)],
  'humo': [C(O,19)],
  'golpe': [C(O,25), C(O,26), C(O,27), C(O,28)],
  'derrota': [C(O,31), C(O,32), (1033,563,1215,752), C(O,39)],
}
u_imgs = []; u_anims = {}; u_piv = []
ms = {'flota': 110, 'carga': 160, 'disparo': 200, 'rayo_carga': 150, 'rayo': 90, 'humo': 200, 'golpe': 120, 'derrota': 180}
for name, boxes in UFO.items():
    ids = []
    for bx in boxes:
        im, _ = cut(O, bx, keep='all' if name == 'derrota' else 'main')
        u_piv.append(saucer_center(im)); ids.append(len(u_imgs)); u_imgs.append(im)
    u_anims[name] = [ids, ms[name], 1 if name in ('flota','carga','rayo','golpe') else 0]
# misma escala que el resto de enemigos: el OVNI en reposo mide ~150 px de alto
ref_h = np.median([u_imgs[i].height for i in u_anims['flota'][0]])
k = 150.0 / ref_h
u_imgs = [im.resize((round(im.width*k), round(im.height*k)), Image.LANCZOS) for im in u_imgs]
u_piv = [(x*k, y*k) for x,y in u_piv]
can, pos = pack(u_imgs)
can.save(os.path.join(REPO, 'assets/enemies/extra/ovni.webp'), 'WEBP', quality=90, method=6)
OVNI = {'src': 'assets/enemies/extra/ovni.webp', 'ref': 150, 'vis': 1.6,
        'frames': [[p[0], p[1], im.width, im.height, round(-pv[0],1), round(-pv[1],1)] for p, im, pv in zip(pos, u_imgs, u_piv)],
        'anims': u_anims}

# ---------- 4. Doña Tóxica: cuadros para las cinemáticas (lienzo común, pies abajo, cadera al centro) ----------
T = 'toxica_sheet'
R3, R4 = (300, 463), (463, 625)
TOX = {
  'reposo_a': C(T,0), 'reposo_b': C(T,1), 'reposo_c': C(T,2), 'reposo_d': C(T,5), 'pisoton': C(T,3), 'punos': C(T,4),
  **{f'camina_{j}': C(T,i) for j,i in enumerate([6,7,8,9,10,11])},
  **{f'corre_{j}': C(T,i) for j,i in enumerate([12,13,14,15,16,17,18,19,20,21])},
  **{f'punetazo_{j}': clipy(C(T,i),*R3) for j,i in enumerate([22,23,24,36,25,26])},
  **{f'patada_{j}': C(T,i) for j,i in enumerate([27,28,29,30,31,32])},
  **{f'furia_{j}': (clipy(C(T,i),*R4) if i == 36 else C(T,i)) for j,i in enumerate([33,34,35,36,37,38,39])},
  **{f'resopla_{j}': C(T,i) for j,i in enumerate([42,43,44,45])},
  'golpe': C(T,46), 'guardia': C(T,47), 'empuje': C(T,48),
}
# la furia 39 lleva llamas sueltas (40, 41): se recortan juntas
TOX['furia_6'] = (C(T,39)[0]-12, C(T,39)[1]-10, C(T,39)[2]+12, C(T,39)[3])
timgs = {}
for n, bx in TOX.items():
    im, _ = cut(T, bx, keep='all' if n.startswith('furia') else 'main', min_frac=0.12)
    timgs[n] = im
def hip_x(im):
    a = np.asarray(im.getchannel('A')) > 128; h = a.shape[0]
    ys, xs = np.nonzero(a[int(h*0.45):int(h*0.62)]); return float(xs.mean())
H = max(im.height for im in timgs.values())
L = max(hip_x(im) for im in timgs.values()); Rr = max(im.width - hip_x(im) for im in timgs.values())
W = int(np.ceil(2*max(L, Rr))) + 8
odir = os.path.join(REPO, 'assets/cinematica/toxica_v59'); os.makedirs(odir, exist_ok=True)
# Solo se guardan los cuadros que usan las cinemáticas (js/core/toxifamilia.js); el resto de la hoja queda en las fuentes.
TOX_USED = {'reposo_a','reposo_b','reposo_c','reposo_d','furia_2','furia_4','furia_6','resopla_0','resopla_1','pisoton','punos','guardia',
            'patada_2','patada_3','punetazo_2'}
for n, im in timgs.items():
    if n not in TOX_USED: continue
    can = Image.new('RGBA', (W, H + 4), (0,0,0,0))
    can.alpha_composite(im, (int(round(W/2 - hip_x(im))), H + 2 - im.height))
    can.save(os.path.join(odir, n + '.webp'), 'WEBP', quality=90, method=6)
# Retratos de radio (viñetas cuadradas sobre el rostro)
P = 'toxica_panels'; pim = Image.open('src/toxica_panels.jpg').convert('RGB')
RADIO = {'retrato': (0, 0.52, 0.47), 'senala': (1, 0.58, 0.40), 'ojos_fuego': (5, 0.50, 0.42), 'jala_pelo': (6, 0.52, 0.42), 'resopla': (7, 0.50, 0.42), 'ojos_cerrados': (8, 0.48, 0.42)}
for n, (pid, fx_, fy_) in RADIO.items():
    c = SEG[P][pid]; x0, y0, w, h = c['x']+10, c['y']+10, c['w']-20, c['h']-20
    side = h; cx = x0 + w*fx_; left = int(min(max(x0, cx - side/2), x0 + w - side))
    sq = pim.crop((left, y0, left+side, y0+side)).resize((240, 240), Image.LANCZOS)
    sq.save(os.path.join(odir, 'radio_' + n + '.webp'), 'WEBP', quality=90, method=6)

meta = {'production': PROD, 'production_size': psize, 'fx': FX, 'ovni': OVNI, 'toxica': {'canvas': [W, H+4], 'frames': sorted(timgs)}, 'radio': sorted(RADIO),
        'scales': {'blaster': kb, 'espada': ke, 'ovni': k}}
json.dump(meta, open('out/meta_v59.json', 'w'), indent=1)
print('ok', psize, 'fx', can.size, 'scales', kb, ke, k, 'tox canvas', W, H)
