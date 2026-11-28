# Creache — Sitio web

Página oficial de **Creache**, agencia de marketing digital para negocios.
Sitio: https://creachemarketing.com

Hecho solo con HTML, CSS y JavaScript (sin frameworks) y publicado con GitHub Pages.

## Estructura

```
creache-web/
├── index.html          → Página principal (contenido y secciones)
├── css/styles.css      → Estilos (colores de marca en :root, al inicio)
├── js/main.js          → Menú móvil, animaciones y formulario a WhatsApp
├── assets/img/         → Imágenes, logo y favicon
├── CNAME               → Dominio propio para GitHub Pages
└── .vscode/            → Configuración y extensiones recomendadas de VS Code
```

## Trabajar en la página

1. Abre la carpeta en VS Code.
2. Clic derecho en `index.html` → **Open with Live Server** para verla en el navegador.
3. Al guardar (`Ctrl + S`), la página se actualiza sola.

## Guardar cambios en GitHub

```powershell
git add .
git commit -m "Describe aquí qué cambiaste"
git push
```

## Agregar un caso al portafolio

1. Guarda la miniatura vertical en `assets/img/portafolio/` (por ejemplo `negocio-1.jpg`).
2. En `index.html`, dentro de la sección `#portafolio`, copia un bloque `<article class="case">`.
3. Cambia nombre, descripción, vistas, enlaces e imágenes, y pon su categoría en
   `data-category` (`restaurante`, `producto` o `servicio`) para que funcione el filtro.

## Pendientes de contenido

- [ ] Enlaces de los videos de Pollería El Marinero y Chamarras (marcados con TODO)
- [ ] Actualizar cifras de "Resultados" cuando crezcan (sección `#resultados`)
