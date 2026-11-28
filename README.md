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

## Pendientes de contenido

- [ ] Número de WhatsApp en `js/main.js` (`WHATSAPP_NUMBER`)
- [ ] Enlaces de redes sociales en el pie de página
- [ ] Texto real de "Nosotros" y cifras
- [ ] Logo y colores de marca definitivos
