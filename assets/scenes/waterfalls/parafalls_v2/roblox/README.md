# Objetos Roblox de Parafalls

Recortes de la hoja compartida `43750.jpg` (2752 × 1536 px), preparada a partir de la biblioteca del proyecto. La fuente original no se modifica; el fondo ciruela se convierte a transparencia para que los objetos se integren con las escenas de cascadas.

| PNG | Rectángulo fuente (x1, y1, x2, y2) | Uso |
| --- | --- | --- |
| `crystal_rock.png` | (1010, 570, 1370, 900) | Objeto rompible; entrega piedra. |
| `gold_ore.png` | (1420, 565, 1715, 830) | Objeto rompible; entrega piedra; excluye la herramienta de la fila inferior. |
| `wood_crate.png` | (1050, 905, 1340, 1185) | Objeto rompible; entrega madera; excluye el puente de la fila inferior. |
| `wood_bridge.png` | (930, 1240, 1345, 1495) | Puente visual colocado en el nivel; excluye ladrillos vecinos y margen vacío. |
| `brick_pile.png` | (1390, 1245, 1650, 1536) | Objeto rompible; entrega piedra. |

Los recortes se regeneran con `python3 tools/arte/extract_roblox_build_assets.py [ruta_a_43750.jpg]`. Los fragmentos de roca pequeña alrededor del cristal pertenecen al propio sprite. La mecánica y los puntos de colocación viven en `js/core/parafalls_build.js`; estos recursos no reemplazan ni alteran las ilustraciones originales del nivel.
