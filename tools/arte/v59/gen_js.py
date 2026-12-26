"""Escribe js/app/art_v59.js a partir de out/meta_v59.json (lo genera build.py)."""
import json, sys
REPO = sys.argv[1]
m = json.load(open('out/meta_v59.json'))
P, FX, O = m['production'], m['fx'], m['ovni']
js = '''/* V59.3 · Arte aportado (tools/arte/v59: hojas originales, build.py y gen_js.py, que genera este archivo). Metadatos; sin física.
   - PRODUCTION.sofia_astro_blaster / sofia_astro_espada: Sofía astronauta con el arma o la espada que encuentra en la
     Luna (recoger, reposo, caminar, carga, disparo, alzar, tajo). Misma escala que el atlas del astronauta (ref 206).
     frames: [x, y, w, h, ax, ay, dirección] con (ax, ay) = pies.
   - FX_V59: efectos separados de los cuadros (anillo, bola y estallido del disparo, polvo, proyectil, arco del tajo,
     rayo del OVNI de frente y hacia abajo) y los íconos de los objetos que se recogen. frames: [x, y, w, h, ax, ay].
   - EXTRA_FOES.ovni: el OVNI (enemigo de la Luna con arte propio). frames: [x, y, w, h, ox, oy], (ox, oy) = esquina
     respecto al centro del platillo. */
(function(root){
  const NS=root.CAMION=root.CAMION||{};
  NS.ART=NS.ART||{};
  NS.ART.PRODUCTION=NS.ART.PRODUCTION||{};
'''
for k, v in P.items(): js += f'  NS.ART.PRODUCTION[{json.dumps(k)}]={json.dumps(v, separators=(",", ":"))};\n'
js += f'  NS.ART.FX_V59={json.dumps(FX, separators=(",", ":"))};\n'
js += '  NS.ART.EXTRA_FOES=NS.ART.EXTRA_FOES||{};\n'
js += f'  NS.ART.EXTRA_FOES.ovni={json.dumps(O, separators=(",", ":"))};\n'
js += "})(typeof globalThis!=='undefined'?globalThis:window);\n"
open(REPO + '/js/app/art_v59.js', 'w').write(js)
print('art_v59.js', len(js))
