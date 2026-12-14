'use strict';
// Back up / restore every data table (including Blob metadata in file_assets) as one JSON file.
// The backup holds password hashes and student work: keep it private (default folder lms/server/data/backups is
// gitignored and never served) and delete it once it is no longer needed.
//   node lms/server/cloud/backup.js backup  [file]                      (DATABASE_URL from the environment)
//   node lms/server/cloud/backup.js restore <file> --confirm            (replaces ALL data with the backup)
const fs = require('fs');
const path = require('path');
const {createDb, migrate} = require('./db.js');

// Parent tables before children (restore order); delete runs in reverse.
const TABLES = ['school_meta', 'settings', 'users', 'user_secrets', 'classrooms', 'classroom_memberships', 'parent_student_relationships',
  'assignments', 'quiz_attempts', 'messages', 'custom_quizzes', 'paper_scores', 'lesson_progress', 'file_assets',
  'worksheet_drafts', 'worksheet_submissions', 'worksheet_answers', 'worksheet_reviews', 'student_feedback', 'audit_events'];
// Not backed up: sessions (people sign in again), rate_limits and live_keys (short-lived).

async function backup(db) {
  const out = {format: 'xplorers-lms-backup', version: 1, createdAt: new Date().toISOString(), migrations: (await db.q('SELECT version FROM schema_migrations ORDER BY version')).map(r => r.version), tables: {}};
  for (const t of TABLES) out.tables[t] = await db.q('SELECT * FROM ' + t);
  return out;
}
const counts = b => Object.fromEntries(Object.entries(b.tables).map(([t, rows]) => [t, rows.length]));

async function restore(db, b) {
  if (!b || b.format !== 'xplorers-lms-backup') throw new Error('Not an Xplorers LMS backup');
  await db.tx(async q => {
    for (const t of TABLES.slice().reverse()) if (t !== 'school_meta') await q('DELETE FROM ' + t);
    for (const t of TABLES) {
      for (const row of b.tables[t] || []) {
        const cols = Object.keys(row);
        const vals = cols.map(c => row[c] !== null && typeof row[c] === 'object' && !(row[c] instanceof Date) ? JSON.stringify(row[c]) : row[c]);
        if (t === 'school_meta') { await q('UPDATE school_meta SET rev = $1 WHERE id = 1', [row.rev]); continue; }
        await q('INSERT INTO ' + t + ' (' + cols.map(c => '"' + c.replace(/"/g, '') + '"').join(', ') + ') VALUES (' + cols.map((_, i) => '$' + (i + 1)).join(', ') + ')', vals);
      }
    }
    await q("SELECT setval(pg_get_serial_sequence('audit_events', 'id'), GREATEST((SELECT COALESCE(max(id), 0) FROM audit_events), 1))");
    await q('UPDATE school_meta SET rev = rev + 1 WHERE id = 1');   // every device re-pulls
    await q('DELETE FROM sessions');
  });
}

if (require.main === module) {
  (async () => {
    const [cmd, file] = process.argv.slice(2);
    const db = createDb();
    try {
      if (cmd === 'backup') {
        await migrate(db);
        const b = await backup(db);
        const f = file || path.join(__dirname, '..', 'data', 'backups', 'lms-backup-' + b.createdAt.replace(/[:.]/g, '-') + '.json');
        fs.mkdirSync(path.dirname(f), {recursive: true});
        fs.writeFileSync(f, JSON.stringify(b), {mode: 0o600});
        console.log('Backup written (' + Object.entries(counts(b)).filter(([, n]) => n).map(([t, n]) => t + ' ' + n).join(', ') + ').');
        console.log('File: ' + path.basename(f) + ' in ' + path.dirname(f));
      } else if (cmd === 'restore') {
        if (!process.argv.includes('--confirm')) throw new Error('Restore replaces all data. Re-run with --confirm.');
        const b = JSON.parse(fs.readFileSync(file, 'utf8'));
        await restore(db, b);
        console.log('Restored (' + Object.entries(counts(b)).filter(([, n]) => n).map(([t, n]) => t + ' ' + n).join(', ') + ').');
      } else console.log('Usage: backup.js backup [file] | restore <file> --confirm');
    } finally { await db.close(); }
  })().catch(e => { console.error('Backup tool failed: ' + e.message); process.exit(1); });
}

module.exports = {backup, restore, counts, TABLES};
