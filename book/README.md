# Purrdoku, el libro impreso

Todo el libro sale de `build.mjs`: textos, dibujos, orden de páginas y PDF.

```sh
pnpm book                  # maquetas y PDF en book/out/
node book/build.mjs        # solo las maquetas, en book/mockups/
```

Necesita Google Chrome (otra ruta con `CHROME=/ruta`) e internet para las tipografías.

## Qué hay en `out/` (no se sube a git)

- `purrdoku-interior-{con,sin}-notas.pdf`: interior para KDP, con sangrado (8.625 × 8.75 in).
- `purrdoku-portada-{con,sin}-notas.pdf`: contraportada, lomo y portada para KDP.
- `purrdoku-completo-{con,sin}-notas.pdf`: para leer o compartir.
## Maquetas (sí se suben a git)

- `mockups/index.html`: ábrelo en el navegador para ver todas las páginas.
- `mockups/project/`: un `.dc.html` por tablero y `canvas.json`, los archivos del artifact de diseño.

Artifact: https://claude.ai/artifact/AKCg6S48Xt8YCFHa1v6JLE (privado, slug
`4b6cd486-635d-438f-b706-b0c7ca3d6117`).

## Decisiones de diseño

- Nombre: **Purrdoku**. Autor: Daniel García (@dannegm solo en créditos). La app también se llama Purrdoku; el dominio es purrdoku.axolote.me.
- El único QR está en la página «Juega en la app» y apunta a `/qr?t=b1` (libro, primera edición):
  redirige al inicio, mide la visita y desbloquea en la app los niveles del libro. La contraportada
  no lleva QR a propósito: se ve en las fotos de venta y desbloquearía sin comprar.
- `build.mjs` también escribe los dibujos de la página de créditos de la app (`public/credits/`).
- Impreso: la página «Juega en la app» lleva el QR y dice que ahí se baja la versión digital.
- Digital (`public/purrdoku-completo.pdf`): el libro con notas, con una invitación a comprar el
  impreso en lugar de esa página. La app la da a quien desbloqueó el libro.
- La app ofrece a los demás `public/purrdoku.pdf`, una muestra gratis (solo
  con las primeras 6 soluciones): un acertijo de cada tamaño, sus
  soluciones y una página con QR a `/getbook` (manda a Amazon cuando `amazonUrl` tenga el enlace,
  en `src/constants/book.js`). No lleva el QR de la app. `pnpm book` la escribe solo.
- 8.5 × 8.5 in. Fredoka en títulos, Nunito en texto. Paleta pastel, marco del tablero oscuro.
- Portada: paleta clásica, un 5×5 a medio resolver.
- Solo aparecen Pan (negro, serio) y Haku (blanco). Las soluciones usan gatos negros.
- Globos de ayuda sin borde, arriba del gato. Separadores con el color de su badge, sin gato grande.
- Acertijo: `número | tamaño | dificultad`, sin campo de tiempo.
- Con notas: notas a la izquierda, acertijo a la derecha.
- Soluciones: 3×3 hasta 10×10, 2×2 de 11×11 en adelante.

## Pendiente

- ISBN (el gratuito de KDP o uno de INDAUTOR).
- Revisar el nombre en USPTO, IMPI y Amazon.
- Declarar el contenido hecho con IA al subirlo.

## Acertijos

`puzzles.json` guarda los 100 del libro (`regions` son las regiones de cada casilla y `solution`
la columna del gato en cada fila, en hexadecimal). Está congelado: la app usa otros 100 y el
generador (`pnpm levels`) evita repetirlos.

## Al editar

- Los números de página de las maquetas y del índice están escritos a mano en `build.mjs`;
  los de los PDF se calculan solos, menos los de las páginas de introducción.
- El lomo depende del número de páginas y del papel (0.002252 in por página, color estándar).
  Si cambian las páginas, actualiza también `SPINES`.
- Si cambian los gatos o las paletas de la app, el libro cambia al regenerarlo.
