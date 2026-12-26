import sys, json, numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi
src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB'); a = np.asarray(im).astype(np.float32)
b = np.concatenate([a[:8].reshape(-1,3),a[-8:].reshape(-1,3),a[:,:8].reshape(-1,3),a[:,-8:].reshape(-1,3)])
bg = np.median(b,0)
d = np.sqrt(((a-bg)**2).sum(2))
m = d > 22
m = ndi.binary_opening(m, iterations=1)
lab, n = ndi.label(ndi.binary_dilation(m, iterations=6))
objs = ndi.find_objects(lab)
comps=[]
for i,sl in enumerate(objs):
    area = int(((lab[sl]==i+1)&m[sl]).sum())
    if area < 150: continue
    y,x = sl; comps.append(dict(id=len(comps),x=x.start,y=y.start,w=x.stop-x.start,h=y.stop-y.start,area=area))
comps.sort(key=lambda c:(round((c['y']+c['h']/2)/250), c['x']))
for i,c in enumerate(comps): c['id']=i
ov = im.copy(); dr = ImageDraw.Draw(ov)
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 34)
except: font=None
for c in comps:
    dr.rectangle([c['x'],c['y'],c['x']+c['w'],c['y']+c['h']], outline=(255,255,0), width=3)
    dr.text((c['x']+4,c['y']+2), str(c['id']), fill=(255,255,0), font=font, stroke_width=3, stroke_fill=(0,0,0))
ov.resize((ov.width//2, ov.height//2)).save(out+'.png')
json.dump(dict(bg=bg.tolist(), comps=comps), open(out+'.json','w'))
print(src, 'bg', bg, 'n', len(comps))
