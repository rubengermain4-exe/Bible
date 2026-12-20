import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';

const root = resolve(process.env.STATIC_ROOT || 'dist');
const indexPath = resolve(root, 'index.html');
const template = await readFile(indexPath, 'utf8');
const publicConfig = {
  supabaseUrl: process.env.VITE_SUPABASE_URL?.trim() || null,
  supabaseAnonKey: process.env.VITE_SUPABASE_ANON_KEY?.trim() || null,
};
const configJson = JSON.stringify(publicConfig).replaceAll('<', '\\u003c');
const runtimeScript = `<script>globalThis.__CLOVER_CONFIG__=${configJson};</script>`;
const indexHtml = template.replace(/<\/head>/i, `${runtimeScript}</head>`);

const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

function reply(response, status, body, headers = {}) {
  response.writeHead(status, {
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    ...headers,
  });
  response.end(body);
}

const server = createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    reply(response, 405, 'Method not allowed', { Allow: 'GET, HEAD', 'Content-Type': 'text/plain; charset=utf-8' });
    return;
  }

  let pathname;
  try {
    const rawPath = (request.url || '/').split(/[?#]/, 1)[0] || '/';
    const decodedRawPath = decodeURIComponent(rawPath);
    const segments = decodedRawPath.replaceAll('\\', '/').split('/');
    if (segments.includes('..') || /[\u0000-\u001f\u007f]/.test(decodedRawPath)) {
      reply(response, 400, 'Bad request', { 'Content-Type': 'text/plain; charset=utf-8' });
      return;
    }
    pathname = decodeURIComponent(new URL(request.url || '/', 'http://localhost').pathname);
  } catch {
    reply(response, 400, 'Bad request', { 'Content-Type': 'text/plain; charset=utf-8' });
    return;
  }

  if (pathname === '/_clover/health') {
    reply(response, 200, request.method === 'HEAD' ? undefined : 'ok', {
      'Cache-Control': 'no-store',
      'Content-Type': 'text/plain; charset=utf-8',
    });
    return;
  }

  let filePath = resolve(root, `.${pathname}`);
  if (filePath !== root && !filePath.startsWith(`${root}${sep}`)) {
    reply(response, 400, 'Bad request', { 'Content-Type': 'text/plain; charset=utf-8' });
    return;
  }

  try {
    const info = await stat(filePath);
    if (info.isDirectory()) filePath = resolve(filePath, 'index.html');
    await stat(filePath);
  } catch {
    if (extname(pathname)) {
      reply(response, 404, 'Not found', { 'Content-Type': 'text/plain; charset=utf-8' });
      return;
    }
    filePath = indexPath;
  }

  try {
    const isHtml = filePath === indexPath;
    const body = isHtml ? indexHtml : await readFile(filePath);
    const cacheControl = isHtml
      ? 'no-cache'
      : pathname.startsWith('/assets/')
        ? 'public, max-age=31536000, immutable'
        : 'public, max-age=3600';
    const headers = {
      'Cache-Control': cacheControl,
      'Content-Type': contentTypes[extname(filePath)] || 'application/octet-stream',
    };
    reply(response, 200, request.method === 'HEAD' ? undefined : body, headers);
  } catch {
    reply(response, 500, 'Internal server error', { 'Content-Type': 'text/plain; charset=utf-8' });
  }
});

const port = Number(process.env.PORT) || 3000;
server.listen(port, '0.0.0.0', () => console.log(`Clover Bible web server listening on port ${port}`));
