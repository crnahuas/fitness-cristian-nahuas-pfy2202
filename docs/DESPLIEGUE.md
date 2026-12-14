# Servir y publicar Pulso

La aplicación se compila como un sitio estático:

```bash
npm ci
npm run build
npm run preview
```

La vista previa queda en `http://127.0.0.1:4188/`. Publica el contenido completo de `dist/` en un servidor estático, incluidos `mockServiceWorker.js`, fuentes y archivos de `assets/`. Abrir `index.html` con `file://` no permite iniciar el Service Worker.

MSW requiere HTTPS en alojamiento remoto. Para desarrollo, los navegadores permiten Service Workers en `localhost` y `127.0.0.1` mediante HTTP. La aplicación espera la activación del worker antes de iniciar sus consultas.

`vite.config.js` utiliza `base: './'`. Las rutas React se encuentran en el fragmento de la URL mediante `HashRouter`, por lo que el servidor no necesita reescribir rutas. Esto permite alojar el sitio en un subdirectorio, por ejemplo `/fitness-cristian-nahuas-pfy2202/`, y abrir directamente `#/entrenamientos/fuerza-base`.

## GitHub Pages

La aplicación está disponible en [Pulso](https://crnahuas.github.io/fitness-cristian-nahuas-pfy2202/). El repositorio utiliza **GitHub Actions** como origen de publicación de Pages.

Cada cambio en `main` ejecuta las verificaciones. Si pasan, el flujo compila con `npm run build -- --base /fitness-cristian-nahuas-pfy2202/` y publica únicamente el contenido de `dist/`. Las fuentes, imágenes y el Service Worker utilizan esa misma ruta. Las solicitudes de integración ejecutan las pruebas sin publicar.

El trabajo **Publicar GitHub Pages** muestra la URL y el resultado del despliegue en Actions. También se puede iniciar el flujo **Verificar Pulso** manualmente sobre `main`. Para reproducir esa compilación localmente:

```bash
npm run build -- --base /fitness-cristian-nahuas-pfy2202/
npm run preview -- --base /fitness-cristian-nahuas-pfy2202/
```

Abre `http://127.0.0.1:4188/fitness-cristian-nahuas-pfy2202/`. Los enlaces a las rutinas conservan el fragmento, por ejemplo `#/entrenamientos/fuerza-base`.

La configuración sigue el [flujo de publicación de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) y la [ruta base recomendada por Vite](https://vite.dev/guide/static-deploy.html#github-pages).

## Verificación automática

`.github/workflows/verify.yml` ejecuta ESLint, Jest con cobertura y Cypress al recibir cambios o solicitudes de integración en GitHub. Conserva logs, capturas y cobertura como artefactos de la ejecución. Después de verificaciones satisfactorias en `main`, prepara el artefacto de Pages y ejecuta la publicación.

Antes de publicar una compilación, ejecuta `npm run evidencias` y, para revisar los motores adicionales, `npm run test:navegadores`. Los resultados deben corresponder a los archivos que se van a publicar.

## Datos y persistencia

El sitio utiliza servicios simulados en desarrollo y producción. Los parámetros de simulación de errores solo están habilitados en desarrollo. No requiere credenciales ni variables de entorno.

El plan se guarda en `localStorage` y pertenece al origen del navegador. Cambiar de dominio, puerto o navegador no transfiere el plan. Borrar los datos del sitio elimina las sesiones guardadas. Los datos no se envían a un servidor ni se comparten entre dispositivos.
