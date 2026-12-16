# Sistema personal de Bryan Avila

## Empezar

Abre `index.html` en un navegador o usa Live Server en VS Code. Está hecho con
HTML, CSS y JavaScript vanilla; no requiere dependencias.

## Agregar un enlace

En `script.js`, agrega un objeto al arreglo `pages` con `id`, `label`,
`description`, `href`, `type`, `size`, `color` y `speed`. El astro y la entrada
del menú se generan automáticamente. Tipos disponibles: `planet`, `moon`,
`ringed-planet`, `comet` y `asteroid`.

Usa `href: "#portafolio"` para una sección de esta página, una URL para un sitio
externo o `mailto:` para correo. Para el currículum, usa `download: true` y
coloca el PDF en la raíz del proyecto.

`color` cambia el color del astro y `speed` define los segundos por vuelta:
un número menor lo hace girar más rápido. Los enlaces se reparten en órbitas
automáticamente al superar cinco elementos. En móvil, con más de 20 enlaces,
se usa una constelación compacta para mantener las etiquetas legibles.

Los colores generales y las animaciones están en `styles.css`. El movimiento
respeta la preferencia del sistema para reducir animaciones.
