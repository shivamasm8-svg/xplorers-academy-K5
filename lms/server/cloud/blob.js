'use strict';
// Private file storage. Cloud: Vercel Blob with access 'private' (BLOB_READ_WRITE_TOKEN, server-only).
// Local development and tests: a private folder outside every public directory.
// Callers only ever see storage *pathnames*; raw Blob URLs are never returned to browsers.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const SAFE_PATH = /^[a-z0-9-]+\/[a-f0-9-]{36}(?:\/[A-Za-z0-9._-]{1,120})?$/;

// Randomized, non-guessable pathname: <area>/<uuid>[/<safe file name>]
function newPath(area, fileName) {
  if (!/^[a-z0-9-]+$/.test(area)) throw new Error('bad storage area');
  const safe = fileName ? String(fileName).replace(/[^A-Za-z0-9._-]+/g, '_').replace(/^[._]+/, '').slice(0, 120) : '';
  return area + '/' + crypto.randomUUID() + (safe ? '/' + safe : '');
}

function vercelStore() {
  const sdk = require('@vercel/blob');
  return {
    kind: 'vercel-private',
    async put(pathname, data, contentType) {
      if (!SAFE_PATH.test(pathname)) throw new Error('bad storage path');
      await sdk.put(pathname, data, {access: 'private', contentType, addRandomSuffix: false, allowOverwrite: false});
      return pathname;
    },
    async get(pathname) {
      if (!SAFE_PATH.test(pathname)) return null;
      const r = await sdk.get(pathname, {access: 'private', useCache: false});
      if (!r || !r.stream) return null;
      const chunks = [];
      for await (const c of r.stream) chunks.push(Buffer.from(c));
      return Buffer.concat(chunks);
    },
    async del(pathname) { if (SAFE_PATH.test(pathname)) await sdk.del(pathname); },
  };
}

function folderStore(dir) {
  fs.mkdirSync(dir, {recursive: true});
  const file = p => { if (!SAFE_PATH.test(p)) throw new Error('bad storage path'); return path.join(dir, ...p.split('/')); };
  return {
    kind: 'local-folder',
    async put(pathname, data, contentType) {
      const f = file(pathname);
      fs.mkdirSync(path.dirname(f), {recursive: true});
      fs.writeFileSync(f, data, {flag: 'wx'});
      return pathname;
    },
    async get(pathname) { try { return fs.readFileSync(file(pathname)); } catch (_) { return null; } },
    async del(pathname) { try { fs.rmSync(file(pathname)); } catch (_) {} },
  };
}

function createBlobStore(opts = {}) {
  if (opts.dir) return folderStore(opts.dir);
  if (process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID) return vercelStore();
  return folderStore(path.join(__dirname, '..', 'data', 'private-blob'));
}

const sha256 = buf => crypto.createHash('sha256').update(buf).digest('hex');

module.exports = {createBlobStore, newPath, sha256, SAFE_PATH};
