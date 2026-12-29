# Blanked Desktop en el simulador

El proyecto `BlankedDesktop.xcodeproj` abre el escritorio que sirve el preview
de `Portfolio-prototipo` en `http://127.0.0.1:4173/desktop`. En el Mac del
simulador, inicia el servidor desde esta carpeta:

```sh
node preview/scripts/preview-published.mjs
```

Para habilitar Paint, prepara primero su versión fijada con
`python3 preview/scripts/prepare-paint.py`. El servidor escucha en loopback.
Usa las personalizaciones incluidas en `preview/` y la base web de
`guillemarcos.com`, por lo que requiere conexión a esa web.

Abre el proyecto en Xcode y ejecuta el destino BlankedDesktop en un iPhone
simulado. Este destino ejecuta las interacciones del prototipo web, donde
Tiempo de uso y NFC son simulados. Las pistas y otros medios locales del
ordenador del desarrollador quedan fuera de esta copia.
