# Andrea Restrepo · CV one-page

Sitio estático (HTML + CSS + JavaScript vanilla) con el CV de Andrea Restrepo, listo para GitHub Pages. No requiere build ni dependencias.

```
/index.html
/cv.html             versión imprimible del CV (fuente del PDF)
/assets/css/styles.css
/assets/css/cv.css    estilos del CV imprimible (A4, barra lateral)
/assets/js/main.js
/assets/img/        favicon.svg, og-image.png, andrea.jpg (foto del sitio y del PDF)
                    andrearestrepos.jpg (foto original, no se usa en la página)
/assets/docs/CV_Andrea_Restrepo_2026.pdf
/.nojekyll
/README.md
```

## Antes de publicar: qué reemplazar

| Qué | Dónde | Cómo |
|---|---|---|
| **Foto de perfil** (opcional) | `assets/img/andrea.jpg` | Ya incluida: recorte 4:5 (576 × 720) de `andrearestrepos.jpg`, sin la marca de agua "PhotoBoost". Si hay una versión original de mayor resolución y sin marca, reemplázala con el mismo nombre (ideal 960 × 1200). |
| **URL del sitio** (solo si cambia) | `index.html` (`canonical`, `og:url`, `og:image`, `twitter:image`, JSON-LD `url` e `image`) y `cv.html` (`canonical`) | Hoy apunta a `https://andrearestrepos.github.io/andrearestrepos/`. Si usas un dominio propio, reemplaza esa URL. |
| **CV en PDF** | `assets/docs/CV_Andrea_Restrepo_2026.pdf` | Generado desde `cv.html` (ver «Regenerar el PDF»). Si cambias el contenido del CV, actualízalo en `index.html` **y** en `cv.html` y vuelve a generarlo. |
| **Imagen para redes (opcional)** | `assets/img/og-image.png` | Ya incluye una versión 1200 × 630 con nombre, cargo y frase. Cámbiala si quieres usar la foto. |

## Regenerar el PDF

El PDF descargable sale de `cv.html`, un documento A4 con barra lateral (foto, contacto, competencias, educación, formación ejecutiva, certificaciones, idiomas y herramientas) y cuerpo con perfil, cifras, experiencia y docencia.

1. Abrir `cv.html` en Chrome o Edge.
2. Imprimir (Ctrl+P) → Destino: **Guardar como PDF**.
3. Tamaño **A4**, márgenes **Ninguno**, y activar **Gráficos de fondo** (sin esto la barra lateral sale en blanco).
4. Guardar como `assets/docs/CV_Andrea_Restrepo_2026.pdf`.

> `cv.html` repite el contenido de `index.html`: cualquier cambio de texto debe hacerse en los dos archivos. Al imprimir directamente la página web (`index.html`) se obtiene otra versión, de una sola columna.

## Publicar en GitHub Pages

1. **Crear el repositorio** en GitHub (público). Si se llama `USUARIO.github.io`, el sitio queda en la raíz `https://USUARIO.github.io/`; con cualquier otro nombre queda en `https://USUARIO.github.io/REPOSITORIO/`. Ambos funcionan: todas las rutas son relativas.
2. **Subir los archivos** a la rama `main`:
   ```bash
   git add .
   git commit -m "Sitio CV Andrea Restrepo"
   git branch -M main
   git remote add origin https://github.com/USUARIO/REPOSITORIO.git
   git push -u origin main
   ```
   (O arrastrar los archivos en GitHub → *Add file → Upload files*; incluye la carpeta `.github/`.)
3. **Activar Pages con GitHub Actions:** *Settings → Pages → Build and deployment → Source:* **GitHub Actions**. No hay que elegir rama: el workflow se encarga.
4. El workflow [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml) se ejecuta en cada `push` a `main` (y a mano desde *Actions → Desplegar en GitHub Pages → Run workflow*). Al terminar, la URL aparece en el resumen del job **deploy** y en *Settings → Pages*.

**Qué publica el workflow:** solo `index.html`, `cv.html`, `.nojekyll` y la carpeta `assets/` (más `CNAME` si existe). No publica el README, la configuración del repositorio ni la foto original `assets/img/andrearestrepos.jpg`, que lleva marca de agua.

`.nojekyll` evita que GitHub procese el sitio con Jekyll y sirve los archivos tal cual.

### Dominio personalizado (opcional)

1. En *Settings → Pages → Custom domain*, escribir el dominio (p. ej. `andrearestrepo.com`) y guardar. Con GitHub Actions no hace falta archivo `CNAME`; si prefieres tenerlo, créalo en la raíz con el dominio y el workflow lo publicará.
2. En el proveedor DNS:
   - Dominio raíz: registros **A** hacia `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`.
   - Subdominio `www`: registro **CNAME** hacia `USUARIO.github.io`.
3. Cuando el certificado esté listo, marcar **Enforce HTTPS**.
4. Actualizar `canonical`, `og:url`, `og:image` y el JSON-LD con el nuevo dominio.

## Probar en local

Basta con abrir `index.html` en el navegador. Para simular el servidor:

```bash
python -m http.server 8000
# http://localhost:8000
```

## Notas técnicas

- **Accesibilidad:** HTML semántico, enlace "Saltar al contenido", foco visible, navegación por teclado (menú, diagrama con flechas, timeline con `aria-expanded`), `prefers-reduced-motion` respetado.
- **Sin JavaScript** todo el contenido sigue visible: cifras finales, logros expandidos y descripciones del diagrama.
- **Tema claro/oscuro:** respeta la preferencia del sistema y recuerda la elección en `localStorage` (con `try/catch`).
