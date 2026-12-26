"""Recorta cuadros de una hoja JPG de fondo liso. box en coords de la vista (mitad): se multiplica por 2."""
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
_cache = {}
def load(name):
    if name not in _cache:
        a = np.asarray(Image.open(f'src/{name}.jpg').convert('RGB')).astype(np.float32)
        b = np.concatenate([a[:8].reshape(-1,3),a[-8:].reshape(-1,3),a[:,:8].reshape(-1,3),a[:,-8:].reshape(-1,3)])
        _cache[name] = (a, np.median(b,0))
    return _cache[name]

def unmix(rgb, alpha, bg):
    al = np.maximum(alpha, 1e-3)[...,None]
    c = bg + (rgb - bg) / al
    return np.clip(c, 0, 255)

def cut(name, box, mode='solid', keep='main', min_frac=0.02, fx_gain=110.0):
    a, bg = load(name)
    x0,y0,x1,y1 = [int(round(v*2)) for v in box]
    x0=max(0,x0); y0=max(0,y0); x1=min(a.shape[1],x1); y1=min(a.shape[0],y1)
    rgb = a[y0:y1, x0:x1]
    d = np.sqrt(((rgb-bg)**2).sum(2))
    if mode == 'fx':
        alpha = np.clip((d-8)/fx_gain, 0, 1)
        alpha[alpha < 0.04] = 0
    else:
        core = d < 16
        lab, n = ndi.label(core)
        h, w = core.shape
        border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:,0], lab[:,-1]]))) - {0}
        bgm = np.isin(lab, list(border))
        # huecos encerrados (entre brazo y cuerpo): solo si son claramente fondo
        if n:
            idx = np.arange(1, n+1)
            areas = ndi.sum(np.ones_like(d), lab, idx); means = ndi.mean(d, lab, idx)
            holes = [i for i,ar,m in zip(idx,areas,means) if i not in border and ar >= 40 and m < 9]
            if holes: bgm |= np.isin(lab, holes)
        alpha = (~bgm).astype(np.float32)
        edge = (~bgm) & ndi.binary_dilation(bgm, iterations=2)
        alpha[edge] = np.clip((d[edge]-10)/35, 0, 1)
    # quitar fragmentos de cuadros vecinos: componentes chicas frente a la mayor
    if keep == 'main':
        lab, n = ndi.label(ndi.binary_dilation(alpha > 0.3, iterations=4))
        if n > 1:
            areas = ndi.sum(alpha > 0.3, lab, np.arange(1, n+1))
            big = areas.max()
            ok = [i+1 for i,ar in enumerate(areas) if ar >= big*min_frac]
            alpha = alpha * np.isin(lab, ok)
    col = unmix(rgb, alpha, bg)
    out = np.dstack([col, alpha*255]).astype(np.uint8)
    im = Image.fromarray(out, 'RGBA')
    bb = im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
    if not bb: return None, None
    return im.crop(bb), (x0+bb[0], y0+bb[1])
