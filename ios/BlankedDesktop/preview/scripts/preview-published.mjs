import http from 'node:http';
import path from 'node:path';
import { readFile } from 'node:fs/promises';
import { Readable } from 'node:stream';
import { fileURLToPath } from 'node:url';
import { musicModuleName, updateMusicRuntime } from './music-runtime.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const published = 'https://guillemarcos.com';
const port = Number(process.env.PORT || 4173);
const local = new Map([
  ...['language.js', 'personalize.js', 'anonymizer.js', 'desktop-folder.js', 'branding.css', 'startup-sound.js']
    .map(name => ['/' + name, ['src/' + name]]),
  ['/desktop-additions.css', ['src/desktop-additions.css', 'src/about-native-menu.css']],
  ['/translations.en.json', ['content/translations.en.json']],
]);
const localAudio = new Map([
  ['/assets/motionape-website.s3.us-east-1.amazonaws.com/Freebies/SoundFX/Sounds/Mouse-click/Click-09.mp3', 'local-media/sounds/mouse-click.mp3'],
  ['/assets/framerusercontent.com/assets/TNuCtwiWG8HneplwZMJsoi4I0N0.mp3', 'local-media/sounds/startup.mp3'],
  ['/assets/framerusercontent.com/assets/uAScMrddW5pnUx2eWO2PWeeTipw.mp3', 'local-media/sounds/my-computer.mp3'],
  ...['soldadito-marinero', 'no-puedo-vivir-sin-ti', 'mediterraneo']
    .map(name => ['/music/' + name + '.mp3', 'local-media/music/' + name + '.mp3']),
]);

async function serveAudio(req, res, file) {
  const buffer = await readFile(path.join(root, file));
  const headers = { 'Content-Type': 'audio/mpeg', 'Accept-Ranges': 'bytes' };
  let bytes = buffer;
  let status = 200;
  if (req.headers.range) {
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
    const start = range?.[1] ? Number(range[1]) : Math.max(0, buffer.length - Number(range?.[2]));
    const end = range?.[1] && range[2] ? Math.min(Number(range[2]), buffer.length - 1) : buffer.length - 1;
    if (!range || !(start <= end) || start >= buffer.length) {
      res.writeHead(416, { 'Content-Range': `bytes */${buffer.length}` }).end();
      return;
    }
    status = 206;
    headers['Content-Range'] = `bytes ${start}-${end}/${buffer.length}`;
    bytes = buffer.subarray(start, end + 1);
  }
  res.writeHead(status, { ...headers, 'Content-Length': bytes.length });
  res.end(req.method === 'HEAD' ? undefined : bytes);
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
    const rankedTrack = /^\/music\/early-2000s\/[a-z0-9-]+\.mp3$/.test(url.pathname)
      ? 'local-media' + url.pathname
      : undefined;
    const audioFile = localAudio.get(url.pathname) ?? rankedTrack;
    if (audioFile) {
      try {
        await serveAudio(req, res, audioFile);
      } catch (error) {
        if (error.code !== 'ENOENT') throw error;
        res.writeHead(404).end();
      }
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
    if (req.method === 'GET' && upstream.ok && musicModuleName.test(path.posix.basename(url.pathname))) {
      const source = updateMusicRuntime(await upstream.text());
      res.writeHead(200).end(source);
      return;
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
