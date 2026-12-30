# Instrucciones para la IA: libro Purrdoku

Lee primero `README.md` (archivos, comandos, decisiones y pendientes).

## Cómo trabajar

- Todo se edita en `build.mjs`. No edites a mano los HTML ni los PDF de `out/`.
- Para ver un cambio en las maquetas: `node book/build.mjs` y sube a la maqueta solo los tableros
  que cambiaron (`mockups/project/`). Antes de subir, revisa la versión viva del artifact: el
  dueño u otra sesión pueden haberla cambiado. No sobrescribas cambios sin decirlo.
- Los PDF (`pnpm book`) se regeneran cuando cambia algo que va impreso.
- El dueño revisa el resultado: no abras ni captures las páginas para verificarlas. Di qué cambió y
  qué revisar.
- Cambia solo lo que se pide. Si te piden opciones, propón; no apliques ninguna sin que la elija.

## Maquetas y artifact

- Vista previa local: `mockups/index.html`.
- Para actualizar el artifact, usa `publish_files` con su slug (está en `README.md`), la versión viva
  como `base_version` y cada archivo como `project/<nombre>`.
- Si no tienes acceso a ese artifact, crea uno nuevo de tipo Design (consulta antes la guía de
  artifacts), sube todo `mockups/project/` y anota el enlace nuevo en `README.md`.
- Si el dueño editó un tablero en el lienzo, pasa ese cambio a `build.mjs` antes de regenerar, o se
  pierde.

## Estilo

- Español neutro de México, con tú. Nunca voseo.
- Tono casual y sobrio: poco texto, sin exclamaciones ni relleno.
- Cuida el diseño editorial: composición, alineación a un margen, saltos de línea a propósito y
  `text-wrap: pretty`. Evita palabras solas al final de un párrafo.
- Sin bordes decorativos ni sombras. Los globos de diálogo van sin borde, arriba del gato, con la
  punta hacia él.
- Los únicos gatos son Pan (negro, serio, no enojado) y Haku (blanco, travieso), con los mismos ojos
  que en la app.
- Las personas se dibujan ligeramente cartoon, sin aspecto genérico de imagen de IA.
- Los tableros deben poder rayarse con lápiz: casillas claras sobre marco oscuro.

## Contenido

- La dedicatoria y las descripciones de Pan y Haku son personales: no las reescribas si no te lo
  piden.
- El reparto de autoría de la página de IA es de colaboración: el autor desarrolló la lógica junto
  con la IA y escribió buena parte de los textos. No le atribuyas a la IA más de lo que hizo.
- El repositorio es público: no guardes aquí fotos ni datos personales.
