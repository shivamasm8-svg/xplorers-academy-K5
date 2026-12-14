'use strict';
// Database access for the cloud LMS. Production/Preview: Neon Postgres via `pg` (DATABASE_URL).
// Local development and tests: PGlite (embedded Postgres) — same SQL, no network.
// Every query is parameterized; multi-table writes go through tx().
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const MIGRATIONS_DIR = path.join(__dirname, 'migrations');

function wrapPg(url) {
  const {Pool} = require('pg');
  // TLS with full certificate and host verification (what Neon's "sslmode=require" means to pg today), stated
  // explicitly so a future pg release cannot silently weaken it.
  if (!/sslmode=disable/.test(url)) url = /[?&]sslmode=/.test(url) ? url.replace(/sslmode=[a-z-]+/, 'sslmode=verify-full') : url + (url.includes('?') ? '&' : '?') + 'sslmode=verify-full';
  const pool = new Pool({connectionString: url, max: 3, idleTimeoutMillis: 10000, connectionTimeoutMillis: 10000, ssl: /sslmode=disable/.test(url) ? false : {rejectUnauthorized: true}});
  const run = c => (sql, params) => c.query(sql, params || []).then(r => r.rows);
  return {
    kind: 'postgres',
    q: run(pool),
    async tx(fn) {
      const c = await pool.connect();
      // One connection runs one query at a time: queue this transaction's queries (callers may use Promise.all).
      let line = Promise.resolve();
      const q = (sql, params) => { const p = line.then(() => c.query(sql, params || [])).then(r => r.rows); line = p.catch(() => {}); return p; };
      try {
        await c.query('BEGIN');
        const out = await fn(q);
        await c.query('COMMIT');
        return out;
      } catch (e) { try { await c.query('ROLLBACK'); } catch (_) {} throw e; } finally { c.release(); }
    },
    exec: sql => pool.query(sql),
    close: () => pool.end(),
  };
}

function wrapPglite(dataDir) {
  const {PGlite} = require('@electric-sql/pglite');
  const db = dataDir ? new PGlite(dataDir) : new PGlite();
  const run = c => (sql, params) => c.query(sql, params || []).then(r => r.rows);
  // PGlite runs one transaction at a time; queue them so concurrent requests behave like separate connections.
  let chain = Promise.resolve();
  return {
    kind: 'pglite',
    q: run(db),
    tx(fn) { const p = chain.then(() => db.transaction(t => fn(run(t)))); chain = p.catch(() => {}); return p; },
    exec: sql => db.exec(sql),
    close: () => db.close(),
  };
}

// opts.url (postgres://…) or opts.pgliteDir / opts.memory for PGlite.
function createDb(opts = {}) {
  const url = opts.url !== undefined ? opts.url : process.env.DATABASE_URL;
  if (url && !opts.memory && !opts.pgliteDir) return wrapPg(url);
  return wrapPglite(opts.memory ? null : opts.pgliteDir || null);
}

function migrationFiles() {
  return fs.readdirSync(MIGRATIONS_DIR).filter(f => /^\d{3}_[a-z0-9_]+\.sql$/.test(f)).sort()
    .map(f => { const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, f), 'utf8'); return {version: f.replace(/\.sql$/, ''), sql, checksum: crypto.createHash('sha256').update(sql).digest('hex')}; });
}

// Apply pending migrations in order, each in its own transaction. Safe to run repeatedly.
// A changed migration that was already applied is an error (never silently re-run).
async function migrate(db, log = () => {}) {
  await db.exec('CREATE TABLE IF NOT EXISTS schema_migrations (version text PRIMARY KEY, checksum text NOT NULL, applied_at timestamptz NOT NULL DEFAULT now())');
  const done = new Map((await db.q('SELECT version, checksum FROM schema_migrations')).map(r => [r.version, r.checksum]));
  const applied = [];
  for (const m of migrationFiles()) {
    if (done.has(m.version)) {
      if (done.get(m.version) !== m.checksum) throw new Error('Migration ' + m.version + ' changed after it was applied');
      continue;
    }
    await db.tx(async q => {
      for (const stmt of splitSql(m.sql)) await q(stmt);
      await q('INSERT INTO schema_migrations (version, checksum) VALUES ($1, $2)', [m.version, m.checksum]);
    });
    applied.push(m.version); log('applied ' + m.version);
  }
  return applied;
}

// Split a migration file into statements (no procedural blocks are used in migrations).
function splitSql(sql) {
  return sql.split('\n').filter(l => !/^\s*--/.test(l)).join('\n').split(/;\s*(?:\n|$)/).map(s => s.trim()).filter(Boolean);
}

module.exports = {createDb, migrate, migrationFiles, splitSql};
