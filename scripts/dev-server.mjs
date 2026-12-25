#!/usr/bin/env node
// Zero-dependency static server for local development.
//   node scripts/dev-server.mjs --root public [--mount /design=design] [--spa] [--port 5173] [--host 0.0.0.0]
// --mount maps a URL prefix to a folder (repeatable). --spa serves index.html for unknown extension-less paths.
// Binds to 127.0.0.1 unless --host says otherwise (--host 0.0.0.0: every interface, to open it from a phone on the
// same network). Needed because the icon sprite and ES modules do not work from file://.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { networkInterfaces } from 'node:os';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ttf': 'font/ttf',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

export function parseArgs(argv) {
  const opts = { root: 'public', mounts: [], spa: false, port: 5173, host: '127.0.0.1' };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--root') opts.root = argv[++i];
    else if (a === '--mount') {
      const [prefix, dir] = argv[++i].split('=');
      opts.mounts.push({ prefix, dir });
    } else if (a === '--spa') opts.spa = true;
    else if (a === '--port') opts.port = Number(argv[++i]);
    else if (a === '--host') opts.host = argv[++i];
  }
  return opts;
}

/** Maps a URL path to a file path inside a base folder, or null when it would escape the folder. */
export function safeJoin(base, urlPath) {
  const rel = normalize(decodeURIComponent(urlPath)).replace(/^([/\\])+/, '');
  const full = resolve(base, rel);
  return full === resolve(base) || full.startsWith(resolve(base) + sep) ? full : null;
}

async function fileFor(opts, pathname) {
  const candidates = [];
  for (const m of opts.mounts) {
    if (pathname === m.prefix || pathname.startsWith(`${m.prefix}/`)) {
      candidates.push(safeJoin(m.dir, pathname.slice(m.prefix.length)));
    }
  }
  candidates.push(safeJoin(opts.root, pathname));
  for (let file of candidates) {
    if (!file) continue;
    try {
      let s = await stat(file);
      if (s.isDirectory()) {
        file = join(file, 'index.html');
        s = await stat(file);
      }
      if (s.isFile()) return file;
    } catch {
      /* try the next candidate */
    }
  }
  return null;
}

export function startServer(opts) {
  const server = createServer(async (req, res) => {
    try {
      const { pathname } = new URL(req.url, 'http://localhost');
      let file = await fileFor(opts, pathname);
      if (!file && opts.spa && !extname(pathname)) file = await fileFor(opts, '/index.html');
      if (!file) {
        res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
        res.end('Not found');
        return;
      }
      res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
      res.end(await readFile(file));
    } catch {
      res.writeHead(400);
      res.end('Bad request');
    }
  });
  return new Promise((ok) => server.listen(opts.port, opts.host ?? '127.0.0.1', () => ok(server)));
}

if (process.argv[1] && resolve(process.argv[1]) === new URL(import.meta.url).pathname) {
  const opts = parseArgs(process.argv.slice(2));
  await startServer(opts);
  const local = opts.host === '0.0.0.0' || opts.host === '::';
  if (!local) {
    console.log(`Serving ${opts.root} at http://${opts.host}:${opts.port}/`);
  } else {
    const lan = Object.values(networkInterfaces()).flat()
      .filter((i) => i && i.family === 'IPv4' && !i.internal).map((i) => `http://${i.address}:${opts.port}/`);
    console.log(`Serving ${opts.root} on every interface:`);
    for (const url of [`http://127.0.0.1:${opts.port}/`, ...lan]) console.log(`  ${url}`);
    console.log('Anyone on these networks can read the served folders. Stop with Ctrl+C when done.');
  }
}
