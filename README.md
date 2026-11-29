# StaneLabs

Sitio de ciberseguridad, OPSEC y protección de información sensible. La dirección oficial configurada es **https://www.stanelabs.com** y el canal de seguridad es **security@stanelabs.com**.

La portada utiliza una escultura WebGL azul satinada con oscilación, barrido de luz, ratón en toda la ventana y scroll limitado. El renderer sigue `requestAnimationFrame` sin el filtro irregular de 30 fps y adapta la resolución al tiempo disponible; se detiene fuera de pantalla, con la pestaña oculta o al perder el contexto. El movimiento reducido muestra un fotograma estático. La geometría y oclusión se precalculan al compilar: 9.216 triángulos y 122.870 bytes en formato compacto, con posiciones/normales int16 y oclusión uint8. Las matrices, luces y colores se calculan en CPU antes del dibujo; se usa compilación paralela de shaders cuando está disponible.

El diseño sigue el estilo de jetbrains.com: fondo negro (`#000`, con superficies `#19191c`), un aviso superior, un hero con una ilustración pixelada y granulada (el analista de espaldas ante los monitores) y el titular centrado sobre su cielo, tres tarjetas debajo con los pasos del método, un titular enorme con una gran tarjeta de herramientas (logotipos de degradado y borde que se ilumina en blanco al pasar el ratón), filas de detalle con una barra vertical a la izquierda y una "captura" a la derecha que sobresale de la página, y tarjetas anchas con arte a la derecha: un abanico de cuadrados con brillo, un lazo 3D iridiscente en WebGL y formas de degradado. Las imágenes son propias: `python3 scripts/generate-hero-scene.py` dibuja la escena del hero y la palabra "stane" en `public/hero/` (Pillow y NumPy; no se ejecuta en la compilación), el arte de las tarjetas son SVG en `src/components/PromoArt.tsx`, los logotipos `src/components/ToolLogo.tsx` y las "capturas" son ventanas de editor hechas con HTML y CSS (`src/components/Mockups.tsx`): decorativas, con datos inventados y ocultas a lectores de pantalla. Los tokens de color están al principio de `src/styles.css`. Las tres especialidades están abiertas; metodología y entregables comparten un panel y las preguntas acompañan al contacto, sin pestañas ni respuestas colapsadas. El formulario y el email están visibles; los enlaces de cada especialidad preseleccionan el tema. Sin API de correo, el formulario prepara un borrador y ofrece un enlace explícito para abrirlo: no envía ni abre otra aplicación automáticamente. Sin JavaScript, la información y el correo siguen siendo visibles, y el formulario se deshabilita para evitar peticiones accidentales con datos personales.

La portada se "construye" a la vista del visitante, como en un editor colaborativo: seis cursores dibujan marcos, escriben el texto y ajustan cada bloque marcado con `data-build` (`src/lib/live-build.ts`, `src/components/LiveBuild.tsx`). El ritmo depende del scroll: cuanto más rápido se desplaza el visitante, más rápido trabajan los cursores, y los bloques que ya ha dejado atrás se muestran de inmediato. Al terminar, los cursores se van. Con movimiento reducido o sin JavaScript no hay animación y todo el contenido es visible.

El titular y la escultura entran en un segundo; el titular nunca parte de opacidad cero. El sitio está disponible en inglés (idioma por defecto, en la raíz del dominio), español (`/es`) y francés (`/fr`). Los textos viven en `src/i18n/{en,es,fr}.json`, con el inglés como referencia de la estructura: TypeScript falla si falta alguna clave en otro idioma. La internacionalización es propia y no añade dependencias: los idiomas son rutas estáticas, cada una con su `lang`, título, descripción, URL canónica y enlaces `hreflang` (también en el sitemap), y un selector de idioma enlaza cada página con sus traducciones. Para añadir un idioma, se añade su JSON y su código en `src/i18n/config.ts`. El correo de seguridad atiende en español en todos los idiomas, y el formulario envía siempre el área en español a la API. Los degradados y brillos son fondos CSS sin filtros de desenfoque, para conservar la fluidez del 3D.

## Arquitectura

- **Frontend:** Next.js 16 y React 19, con exportación estática. Tailwind CSS 4, componentes shadcn/ui basados en Radix y 12 SVG inline derivados de Feather (licencia MIT incluida). TikTok Sans para títulos y Geist para texto e interfaz, autoalojadas con `next/font/local` y licencias OFL incluidas en `src/fonts/`. La compilación y la navegación no necesitan Google Fonts.
- **Vista visual:** Vite utiliza los mismos componentes de `src/` para revisar el diseño; la compilación de producción del frontend usa Next.js.
- **API:** NestJS 11 sobre Express. Sirve los archivos estáticos compilados y la API de contacto en el mismo proceso Node.js. Incluye validación, límites de solicitudes, cabeceras de seguridad y envío SMTP.

La producción utiliza HTML, CSS y JavaScript estáticos de Next y el backend Nest compilado. El contenedor final ejecuta Node con las dependencias de producción de la API; no necesita un servidor Next, compiladores ni código fuente del proyecto.

## Desarrollo y compilación

Usar **Node.js 24.22.2** y **npm 11.19.0**, fijados en `.node-version` y `package.json`. Docker fija también el digest de esa versión. Desde la raíz:

```sh
npm ci --ignore-scripts
npm run dev
```

`npm ci --ignore-scripts` instala también el workspace `backend`, respeta el lock y evita hooks de dependencias. Next inicia en `http://127.0.0.1:3000`. Para revisar el mismo diseño mediante Vite:

```sh
npm run dev:visual
```

Para trabajar con la API local, copiar `backend/.env.example` a `backend/.env`, ajustar `FRONTEND_ORIGIN` al origen exacto del frontend y ejecutar en otra terminal:

```sh
npm run dev:api
```

Ese comando compila una vez y reinicia Node cuando cambia `backend/dist/`. Para que las modificaciones TypeScript se recompilen durante el desarrollo, mantener una tercera terminal:

```sh
cd backend
npm run watch
```

El endpoint público del formulario se indica mediante `NEXT_PUBLIC_CONTACT_API_URL`, por ejemplo `http://127.0.0.1:3001/api` en desarrollo. Definirlo en el entorno del proceso del frontend antes de iniciarlo o compilarlo. Esta variable contiene sólo una URL o ruta pública, nunca credenciales SMTP. El backend local escucha en el puerto 3001 por defecto.

Compilación completa desde la raíz:

```sh
npm run build
```

Compila el frontend con Next, prepara su exportación en `dist/`, genera y verifica los archivos SEO y públicos, y compila Nest en `backend/dist/`. `scripts/verify.mjs` comprueba las cinco rutas prerenderizadas, sus metadatos, los iconos y el archivo de divulgación. `npm run build:visual` y `npm run preview` corresponden exclusivamente a la compilación y revisión con Vite.

## Contacto y configuración SMTP

La revisión estática sin API funciona con un enlace `mailto:`: el formulario prepara un borrador en la aplicación de correo del visitante. No afirma que ese borrador haya sido enviado.

En Docker, `CONTACT_API_URL=/api` es el argumento público de compilación predeterminado y se convierte en `NEXT_PUBLIC_CONTACT_API_URL`. El frontend consulta `/api/contact/status`; cuando el backend dispone de toda la configuración SMTP, ofrece el envío directo a través de `/api/contact`. Si la API no está disponible o falta esa configuración, mantiene el borrador por correo. `/api/health` permite comprobar que el servicio responde.

Para Docker, copiar `.env.example` a `.env` en la raíz y completar `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` y `SMTP_FROM` con los datos reales del proveedor. `SECURITY_EMAIL` identifica el destinatario y `FRONTEND_ORIGIN` el origen permitido. Configurar `TRUST_PROXY` sólo si corresponde al proxy real utilizado.

Las credenciales se inyectan al iniciar el backend. No poner secretos en `NEXT_PUBLIC_*`, argumentos de compilación, archivos de `public/` ni en el repositorio. `.dockerignore` excluye los archivos `.env` del contexto de compilación y conserva únicamente los ejemplos sin credenciales.

El backend no guarda consultas en una base de datos. Un envío se confirma cuando el servidor SMTP acepta al destinatario; esto no garantiza la llegada a su bandeja de entrada. No compartir información sensible en una petición inicial: acordar primero un canal adecuado.

## Docker multietapa

El Dockerfile de la raíz contiene tres etapas:

1. `build`: instala las dependencias y compila el frontend estático y la API.
2. `runtime-dependencies`: instala únicamente las dependencias de producción del workspace `backend`.
3. `runtime`: incorpora las dependencias anteriores, `backend/dist/` y el frontend compilado; elimina npm/npx/Yarn. Ejecuta el servicio como usuario `node` en el puerto 3001.

Con Docker instalado y `.env` preparado:

```sh
docker compose build
docker compose up --build -d
```

`compose.yaml` publica **sólo `127.0.0.1:3001`** del host. Configura el contenedor con sistema de archivos de sólo lectura, `/tmp` temporal, capacidades eliminadas y comprobación de salud. `Caddyfile.example` muestra un proxy inverso opcional en el host para `stanelabs.com`, con HTTPS y destino `127.0.0.1:3001`. Apuntar el DNS del dominio al servidor antes de habilitar esa configuración. Caddy no forma parte del contenedor de la aplicación.

Docker no está disponible en el entorno donde se preparó esta entrega, por lo que la construcción de la imagen y el arranque de Compose **no se han verificado**.

## VPS que sólo ejecuta la aplicación

Si el VPS debe contener únicamente el servicio compilado, construir la imagen en otro equipo compatible con la arquitectura del VPS y transferirla:

```sh
docker build --target runtime -t stanelabs:1.0.0 .
docker save -o stanelabs-1.0.0.tar stanelabs:1.0.0
scp stanelabs-1.0.0.tar usuario@servidor:/ruta/de/despliegue/
```

En el VPS, preparar un `.env` con las credenciales reales y cargar la imagen:

```sh
docker load -i stanelabs-1.0.0.tar
docker run -d --name stanelabs --restart unless-stopped --env-file .env -p 127.0.0.1:3001:3001 --read-only --tmpfs /tmp --cap-drop ALL --security-opt no-new-privileges:true --init stanelabs:1.0.0
```

También se puede usar una configuración Compose de despliegue que declare `image: stanelabs:1.0.0` en lugar de `build`. El VPS necesita Docker, la imagen, su configuración de entorno y el proxy inverso si se utiliza; no necesita el código fuente, Next, TypeScript ni ejecutar `npm install`. La imagen transferida debe haberse construido para su plataforma.

## CI, GHCR y firmas

El workflow de `.github/workflows/ci.yml` valida PRs, `main` y etiquetas `vX.Y.Z`. Construye una sola imagen `linux/amd64`, bloquea vulnerabilidades HIGH/CRITICAL y publica en GHCR privado únicamente tras los checks. La transferencia usa el archivo OCI escaneado y exige conservar su digest. Las firmas nativas de GitHub vinculan imagen, SBOM y archivos de distribución con el repo, workflow y commit; los aliases de lanzamiento se promueven después de verificar las firmas. El repositorio existente `stanehq/stanelabs.com` es público: sus informes y artefactos de Actions siguen esa visibilidad y sus firmas usan Sigstore público. Mantener el paquete GHCR privado no vuelve privados esos artefactos ni los metadatos de firma.

Configura el environment `ghcr`, protecciones de rama/tags y permisos del paquete antes del primer push de publicación. Los workflows de `.github/workflows/` y los scripts de `scripts/ci/` definen los pins, comprobaciones, informes y attestations. La copia local no configura esos permisos externos ni acredita una ejecución de GitHub.

Para desplegar desde GHCR, autentica Docker con acceso de lectura al paquete privado, verifica su attestation con `gh attestation verify` y usa el **digest verificado**:

```sh
docker pull ghcr.io/OWNER/REPO@sha256:DIGEST
docker run -d --name stanelabs --restart unless-stopped --env-file .env -p 127.0.0.1:3001:3001 --read-only --tmpfs /tmp --cap-drop ALL --security-opt no-new-privileges:true --init ghcr.io/OWNER/REPO@sha256:DIGEST
```

El VPS recibe solo la imagen compilada y su configuración; no ejecuta compiladores ni necesita instalar dependencias. Los tests locales se ejecutan con `npm run ci:check`; las pruebas del archivo OCI usan Python y se ejecutan con `npm run test:artifacts`.

## SEO y publicación

Los datos de publicación viven en `project-config.json`: nombre, dominio oficial, correos y `sitePrivate`. Los títulos y descripciones de cada página se definen una sola vez en `src/lib/page-metadata.json`, con el formato `Stane: …`. `scripts/seo.mjs` prepara los archivos públicos y metadatos; su modo `--dist` adapta las páginas exportadas y genera el sitemap a partir de las rutas HTML compiladas. El sitio incluye URLs canónicas, Open Graph, Twitter y datos estructurados `Organization` y `WebSite`.

StaneLabs aún no está constituido. Las páginas `/privacy`, `/security`, `/tos` y `/purchase` describen la fase informativa, el contacto y los límites del sitio; no inventan identidad fiscal ni ofrecen pagos o contratación online. La nota de privacidad no sustituye la identificación completa del responsable y los proveedores/plazos reales pendientes de concretar antes de un lanzamiento.

La revisión mantiene `sitePrivate: true`: todas las páginas tienen `noindex, follow`. `robots.txt` permite el rastreo para que los buscadores puedan leer esa directiva. Esto controla la indexación; la privacidad depende del control de acceso del alojamiento.

Para el lanzamiento público, conectar **stanelabs.com** con el alojamiento, comprobar HTTPS y el correo, completar los datos legales, establecer `sitePrivate: false` y volver a compilar y desplegar. Las canónicas y el sitemap apuntan al dominio oficial; el proyecto no afirma que el dominio o el buzón hayan sido verificados técnicamente.

## Archivos públicos

- `/manifest.webmanifest`: identidad, colores e iconos de instalación; no promete funcionamiento sin conexión.
- `/robots.txt`: instrucciones de rastreo y ubicación del sitemap.
- `/sitemap.xml`: páginas disponibles en la compilación.
- `/.well-known/security.txt`: ubicación canónica conforme al formato de RFC 9116, con correo, página de seguridad, política e idiomas.
- `/security`: instrucciones de divulgación responsable.
- `/privacy`, `/tos` y `/purchase`: privacidad, condiciones de uso y estado de la contratación durante la preparación del proyecto. Completar los datos reales del titular, proveedores y tratamiento antes del lanzamiento comercial.

`security.txt` caduca el **9 de abril de 2027**. Renovar `expiry` en `scripts/seo.mjs` y reconstruir antes de esa fecha. El sitio no añade claves PGP, asociaciones de apps ni certificaciones que no hayan sido aportadas.

Referencias: [RFC 9116](https://www.rfc-editor.org/rfc/rfc9116.html), [rastreo e indexación de Google](https://developers.google.com/search/docs/crawling-indexing/robots/intro).

## Cabeceras de los estáticos y Cloudflare

El backend sirve `/_next/static/*` con `Cache-Control: public, max-age=31536000, immutable` y los HTML con `public, max-age=0, must-revalidate, no-transform`. `vercel.json` declara las mismas políticas para el alojamiento estático en Vercel. La CSP de ambos admite fuentes únicamente del mismo origen; Next todavía necesita scripts inline para hidratar la exportación estática.

Cloudflare documenta que `Cache-Control: no-transform` impide la ofuscación del correo. Esta protección mantiene el enlace `mailto:` legible sin JavaScript cuando el proxy respeta las cabeceras del origen. No se ha cambiado ni verificado el ajuste global de la cuenta de Cloudflare. Al publicar, comprobar las cabeceras reales en el dominio y purgar HTML antiguo si procede. Referencia: https://developers.cloudflare.com/waf/tools/scrape-shield/email-address-obfuscation/.

`scripts/verify.mjs` verifica contenido prerenderizado de las cinco rutas, descripciones, FAQ y especialidades visibles, correo legible y que cada página declara su propio idioma. `backend/test/static.test.cjs` comprueba las cabeceras HTTP con el servidor real. Lighthouse se ejecuta como medición separada, sin añadir un umbral de rendimiento a la compilación ni tratar el `noindex` deliberado como un fallo del sitio.
