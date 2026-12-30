import http from 'node:http';
import path from 'node:path';
import { createReadStream } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { Readable } from 'node:stream';
import { fileURLToPath } from 'node:url';
import { musicModuleName, musicSlugs, updateMusicRuntime } from './music-runtime.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const mediaRoot = path.resolve(process.env.BLANKED_MEDIA_DIR || path.join(root, 'local-media'));
const published = 'https://guillemarcos.com';
const port = Number(process.env.PORT || 4173);
const myComputerSoundPath = '/assets/framerusercontent.com/assets/uAScMrddW5pnUx2eWO2PWeeTipw.mp3';
const errorModuleName = /^RgUDBr2x8g1BDc6rznCS1JCG7GU0PVWGVdFBlAZpOX4\.[\w-]+\.mjs$/;
const local = new Map([
  ...['language.js', 'personalize.js', 'anonymizer.js', 'desktop-folder.js', 'branding.css', 'startup-sound.js']
    .map(name => ['/' + name, ['src/' + name]]),
  ['/desktop-additions.css', ['src/desktop-additions.css', 'src/about-native-menu.css']],
  ['/translations.en.json', ['content/translations.en.json']],
]);
const localAudio = new Map([
  ['/assets/motionape-website.s3.us-east-1.amazonaws.com/Freebies/SoundFX/Sounds/Mouse-click/Click-09.mp3', 'sounds/mouse-click.mp3'],
  ['/assets/framerusercontent.com/assets/TNuCtwiWG8HneplwZMJsoi4I0N0.mp3', 'sounds/startup.mp3'],
  [myComputerSoundPath, 'sounds/my-computer.mp3'],
  ...musicSlugs.map(slug => ['/music/early-2000s/' + slug + '.mp3', 'music/early-2000s/' + slug + '.mp3']),
  ...['soldadito-marinero', 'no-puedo-vivir-sin-ti', 'mediterraneo']
    .map(name => ['/music/' + name + '.mp3', 'music/' + name + '.mp3']),
]);

async function audioSize(file) {
  try {
    const info = await stat(path.join(mediaRoot, file));
    return info.isFile() ? info.size : 0;
  } catch (error) {
    if (['ENOENT', 'ENOTDIR'].includes(error.code)) return 0;
    throw error;
  }
}

async function availableMusic() {
  const sizes = await Promise.all(musicSlugs.map(slug => audioSize('music/early-2000s/' + slug + '.mp3')));
  return musicSlugs.filter((_, index) => sizes[index] > 0);
}

async function serveAudio(req, res, file) {
  const size = await audioSize(file);
  if (!size) {
    res.writeHead(404).end();
    return;
  }

  const headers = {
    'Content-Type': 'audio/mpeg',
    'Accept-Ranges': 'bytes',
    'Cross-Origin-Resource-Policy': 'same-origin',
  };
  let start = 0;
  let end = size - 1;
  let status = 200;
  if (req.headers.range) {
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
    if (range?.[1]) {
      start = Number(range[1]);
      if (range[2]) end = Math.min(end, Number(range[2]));
    } else if (range?.[2]) {
      start = Math.max(0, size - Number(range[2]));
    }
    if ((!range?.[1] && !range?.[2]) || start > end) {
      res.writeHead(416, { ...headers, 'Content-Range': `bytes */${size}` }).end();
      return;
    }
    status = 206;
    headers['Content-Range'] = `bytes ${start}-${end}/${size}`;
  }
  res.writeHead(status, { ...headers, 'Content-Length': end - start + 1 });
  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  const stream = createReadStream(path.join(mediaRoot, file), { start, end });
  res.on('close', () => stream.destroy());
  stream.on('error', () => res.destroy());
  stream.pipe(res);
}

async function updatePage(html, pathname) {
  html = html.replace(/<meta\b[^>]*\bname="viewport"[^>]*>/i, tag =>
    tag.replace(/\bcontent="([^"]*)"/i, (_, content) =>
      `content="${content.replace(/,?\s*viewport-fit=[^,]*/i, '')}, viewport-fit=cover"`));
  if (/^\/music\/?$/.test(pathname)) {
    const [firstTrack] = await availableMusic();
    html = html.replace(/<audio\b[^>]*\bsrc="\/music\/[^"]+"[^>]*>/gi, tag => tag
      .replace(/\sautoplay=""/i, '')
      .replace(/\ssrc="[^"]+"/i, firstTrack ? ` src="/music/early-2000s/${firstTrack}.mp3"` : ''));
  }
  return html;
}
const textTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.wav': 'audio/wav',
  '.wasm': 'application/wasm',
  '.webmanifest': 'application/manifest+json',
};

function localPaths(urlPath) {
  if (local.has(urlPath)) return local.get(urlPath);
  if (/^\/icons\/[\w-]+\.svg$/.test(urlPath)) return ['src/' + path.posix.basename(urlPath)];
  if (/^\/(anonymizer|personal)\/[\w.-]+\.(png|jpg|webp)$/.test(urlPath)) {
    return ['assets' + urlPath];
  }
  return [];
}

http.createServer(async (req, res) => {
  try {
    if (!['GET', 'HEAD'].includes(req.method)) {
      res.writeHead(405, { Allow: 'GET, HEAD' }).end();
      return;
    }

    const url = new URL(req.url, published);
    if (url.origin !== published) {
      res.writeHead(400).end();
      return;
    }

    res.setHeader('Cache-Control', 'no-store');
    if (url.pathname.startsWith('/jspaint/')) {
      const relative = decodeURIComponent(url.pathname.slice('/jspaint/'.length)) || 'index.html';
      const paintRoot = path.join(root, 'local-media', 'jspaint');
      const file = path.resolve(paintRoot, relative);
      if (!file.startsWith(paintRoot + path.sep)) {
        res.writeHead(404).end();
        return;
      }
      try {
        const body = await readFile(file);
        res.writeHead(200, {
          'Content-Type': textTypes[path.extname(file)] || 'application/octet-stream',
        });
        res.end(req.method === 'HEAD' ? undefined : body);
      } catch (error) {
        if (!['ENOENT', 'EISDIR'].includes(error.code)) throw error;
        res.writeHead(404).end();
      }
      return;
    }
    const audioFile = localAudio.get(url.pathname);
    if (audioFile) {
      await serveAudio(req, res, audioFile);
      return;
    }
    if (/^\/music\/.+/.test(url.pathname) || /\.(mp3|wav|m4a|ogg|aac|flac|mp4|webm)$/i.test(url.pathname)) {
      res.writeHead(404).end();
      return;
    }

    const files = localPaths(url.pathname);
    if (files.length) {
      try {
        const parts = await Promise.all(files.map(file => readFile(path.join(root, file))));
        const body = files.length === 1 ? parts[0] : Buffer.from(parts.join('\n'));
        res.writeHead(200, { 'Content-Type': textTypes[path.extname(url.pathname)] });
        res.end(req.method === 'HEAD' ? undefined : body);
        return;
      } catch (error) {
        if (error.code !== 'ENOENT') throw error;
      }
    }

    const headers = req.headers.range ? { range: req.headers.range } : {};
    const upstream = await fetch(url, {
      method: req.method,
      headers,
      redirect: 'manual',
      signal: AbortSignal.timeout(15000),
    });
    const contentType = upstream.headers.get('content-type') || 'application/octet-stream';
    if (/^(audio|video)\//i.test(contentType)) {
      await upstream.body?.cancel();
      res.writeHead(404).end();
      return;
    }
    res.setHeader('Content-Type', contentType);
    for (const name of ['content-range', 'accept-ranges']) {
      const value = upstream.headers.get(name);
      if (value) res.setHeader(name, value);
    }
    const location = upstream.headers.get('location');
    if (location) {
      const destination = new URL(location, url);
      if (destination.origin === published) {
        res.setHeader('Location', destination.pathname + destination.search + destination.hash);
      }
    }
    const moduleName = path.posix.basename(url.pathname);
    if (req.method === 'GET' && upstream.ok && musicModuleName.test(moduleName)) {
      const source = updateMusicRuntime(await upstream.text(), await availableMusic());
      res.writeHead(200).end(source);
      return;
    }
    if (req.method === 'GET' && upstream.ok && errorModuleName.test(moduleName)) {
      // Framer's hydrated error screen disables the player even though its HTML autoplays.
      const source = (await upstream.text()).replace(
        /playing:!1(?=,progress:0,[^}]*srcFile:`\/assets\/framerusercontent\.com\/assets\/uAScMrddW5pnUx2eWO2PWeeTipw\.mp3`)/,
        'playing:!0');
      res.writeHead(200).end(source);
      return;
    }
    if (/^text\/html\b/i.test(contentType)) {
      res.setHeader('Content-Security-Policy', "media-src 'self'");
      if (req.method === 'GET') {
        const html = await updatePage(await upstream.text(), url.pathname);
        res.writeHead(upstream.status).end(html);
        return;
      }
    }
    res.writeHead(upstream.status);
    if (upstream.body) {
      const stream = Readable.fromWeb(upstream.body);
      res.on('close', () => stream.destroy());
      stream.on('error', () => res.destroy());
      stream.pipe(res);
    } else {
      res.end();
    }
  } catch (error) {
    if (res.headersSent) res.destroy();
    else res.writeHead(502, { 'Content-Type': 'text/plain; charset=utf-8' }).end('No se pudo cargar la base publicada.');
    console.error(error.message);
  }
}).listen(port, '127.0.0.1', () => console.log(`Portfolio móvil: http://127.0.0.1:${port}/desktop`));
