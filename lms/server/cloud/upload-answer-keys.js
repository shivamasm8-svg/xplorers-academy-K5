'use strict';
// Upload the protected Math answer keys (unit worksheet PDFs and the full worksheet HTML with its answer-key page)
// to private Blob storage, recording metadata in file_assets. Teachers open them through /api/files/<id> only.
// Idempotent: a file already recorded (same kind + source path) is skipped. Never part of the deployment bundle.
//   node lms/server/cloud/upload-answer-keys.js [--dry-run]     (DATABASE_URL and BLOB_READ_WRITE_TOKEN from the environment)
const fs = require('fs');
const path = require('path');
const {createDb, migrate} = require('./db.js');
const {createBlobStore, newPath, sha256} = require('./blob.js');

const ROOT = path.resolve(__dirname, '..', '..', '..');
const GRADE_DIR = /^(Pre-K|Kindergarten|Grade [1-8]) Texas Math$/;
const HAS_KEY = /<section class="ws key">|AnswerKey|answer key/i;

function listKeys(root = ROOT) {
  const out = [];
  for (const g of fs.readdirSync(root).filter(d => GRADE_DIR.test(d)).sort()) {
    const dir = path.join(root, g, 'Worksheets');
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir).sort()) {
      const full = path.join(dir, f), rel = g + '/Worksheets/' + f;
      // Unit worksheets (student pages followed by the answer-key page) and the grade's complete answer key.
      // Student-only workbooks have no answers and stay out.
      const m = /^(\d\d)_teks-([0-9a-z-]+?)_([a-z0-9-]+)\.(pdf|html)$/.exec(f), all = /^[A-Za-z0-9]+_AnswerKey_ALL\.(pdf|html)$/.exec(f);
      if (!m && !all) continue;
      const ext = m ? m[4] : all[1];
      if (ext === 'html' && !HAS_KEY.test(fs.readFileSync(full, 'utf8'))) continue;
      const title = m ? 'Unit ' + m[1] + ': ' + m[3].split('-').map(w => w[0].toUpperCase() + w.slice(1)).join(' ') + ' (TEKS ' + m[2].replace(/-/g, '.') + ')' : 'Complete answer key (all units)';
      out.push({file: full, rel, kind: ext === 'pdf' ? 'answer-key-pdf' : 'answer-key-html', contentType: ext === 'pdf' ? 'application/pdf' : 'text/html; charset=utf-8', grade: GRADE_DIR.exec(g)[1], title});
    }
  }
  return out;
}

async function uploadKeys(db, blob, {dryRun = false, root = ROOT} = {}) {
  const keys = listKeys(root), result = {found: keys.length, uploaded: 0, skipped: 0, bytes: 0};
  for (const k of keys) {
    const [have] = await db.q('SELECT id FROM file_assets WHERE kind = $1 AND original_name = $2', [k.kind, k.rel]);
    if (have) { result.skipped++; continue; }
    const buf = fs.readFileSync(k.file);
    result.bytes += buf.length;
    if (dryRun) { result.uploaded++; continue; }
    const p = newPath('answer-keys', path.basename(k.file));
    await blob.put(p, buf, k.contentType);
    try {
      await db.q(`INSERT INTO file_assets (kind, storage_path, content_type, byte_size, sha256, grade, title, original_name, created_by)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'upload-answer-keys')`, [k.kind, p, k.contentType, buf.length, sha256(buf), k.grade, k.title, k.rel]);
      result.uploaded++;
    } catch (e) { await blob.del(p).catch(() => {}); throw e; }
  }
  return result;
}

if (require.main === module) {
  (async () => {
    const db = createDb();
    try {
      await migrate(db);
      const r = await uploadKeys(db, createBlobStore(), {dryRun: process.argv.includes('--dry-run')});
      console.log((process.argv.includes('--dry-run') ? 'DRY RUN: ' : '') + 'answer keys found ' + r.found + ', uploaded ' + r.uploaded + ', already stored ' + r.skipped + ' (' + (r.bytes / 1e6).toFixed(1) + ' MB)');
    } finally { await db.close(); }
  })().catch(e => { console.error('Answer-key upload failed: ' + e.message); process.exit(1); });
}

module.exports = {listKeys, uploadKeys};
