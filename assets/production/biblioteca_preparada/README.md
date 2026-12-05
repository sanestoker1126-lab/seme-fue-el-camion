# Hojas preparadas de la biblioteca — V59

Tres láminas de sprites exportadas como PNG RGBA con fondo plano eliminado desde el borde. Los JPG originales de la biblioteca no se modificaron. Las hojas conservan tamaño, escala y disposición originales; no se inventaron poses ni se recortaron cuadros.

## Archivos

- `astronauta_espada.png` — poses y efectos de espada (fuente `43806.jpg`).
- `astronauta_arma.png` — poses y efectos de disparo (fuente `43807.jpg`).
- `protagonista_poses.png` — poses de la protagonista (fuente `43809.jpg`).
- `manifest.json` — medidas, procedencia y método de transparencia.

## Integración

`astronauta_espada.png` ya alimenta el atlas versionado `assets/production/sofia_astronauta_espada/`: se mapearon 13 cuadros con ancla de pies y clips de reposo/corte/ataque fuerte. En juego solo se muestran reposo y corte visual asociado a la patada existente; el resto de estados conserva el atlas original. El ataque fuerte no activa una mecánica nueva.

`astronauta_arma.png` y `protagonista_poses.png` siguen deliberadamente como referencias no activas: la primera implicaría añadir un ataque a distancia que no existe en los controles, y la segunda muestra un diseño que no corresponde con la protagonista actual. Los JPG originales de biblioteca permanecen intactos. La transparencia de estas exportaciones se obtuvo por relleno de borde con tolerancia y puede conservar algo de halo de compresión en contornos finos; revisar antes de nuevos recortes.
