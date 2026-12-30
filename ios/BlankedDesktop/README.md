# Blanked Desktop en el simulador

El proyecto `BlankedDesktop.xcodeproj` abre el escritorio que sirve el preview
de `Portfolio-prototipo` en `http://127.0.0.1:4173/desktop`. El servidor utiliza
las personalizaciones de `preview/` y la base web de `guillemarcos.com`.

## Preparar el audio en el Mac

1. Coloca los MP3 autorizados en `preview/local-media/` o usa una biblioteca
   local autorizada con la misma estructura. La raíz de audio puede seleccionarse
   con `BLANKED_MEDIA_DIR`.

   ```text
   local-media/
   ├── music/early-2000s/
   │   └── <identificador>.mp3
   └── sounds/
       ├── mouse-click.mp3
       ├── startup.mp3
       └── my-computer.mp3
   ```

   Music acepta cualquier subconjunto de estos identificadores:
   `beautiful-girls`, `in-da-club`, `numb`, `without-me`, `in-the-end`,
   `bad-romance`, `dilemma`, `poker-face`, `bring-me-to-life` y
   `californication`. Usa un MP3 de la pista que corresponde a su nombre.
   La carpeta de audio predeterminada está excluida de Git. Xcode no empaqueta
   los archivos de audio.

2. Desde esta carpeta, identifica el proceso del puerto 4173 con
   `lsof -nP -iTCP:4173 -sTCP:LISTEN`. Si es el preview anterior, páralo con
   `Ctrl+C` en su terminal o con `kill PID` usando el PID identificado. Inicia
   el servidor con el comando correspondiente a la ubicación de los archivos.

   ```sh
   node preview/scripts/preview-published.mjs
   # Si el audio ya está en otra carpeta autorizada:
   BLANKED_MEDIA_DIR="/ruta/absoluta/local-media" node preview/scripts/preview-published.mjs
   ```

3. En otra terminal, comprueba el rango de una pista disponible. Sustituye
   `beautiful-girls` por el identificador de un MP3 que hayas preparado.

   ```sh
   curl -fsSI -H 'Range: bytes=0-1' http://127.0.0.1:4173/music/early-2000s/beautiful-girls.mp3
   ```

   Debe devolver `206 Partial Content`, `Content-Type: audio/mpeg` y un
   `Content-Range` que empiece por `bytes 0-1/`.

## Ejecutar en Xcode

Para habilitar Paint, prepara primero su versión fijada con
`python3 preview/scripts/prepare-paint.py`. Su instalación queda en
`preview/local-media/jspaint/`.

Abre el proyecto en Xcode y ejecuta el destino BlankedDesktop en un iPhone
simulado. Comprueba Music al abrirlo, pausa y cambio de pista. Prueba un clic
del escritorio, My Computer y el arranque desde la pantalla BIOS. Revisa el
fondo, los iconos y la barra de tareas en vertical. Las interacciones de
Tiempo de uso y NFC se simulan en el prototipo.
