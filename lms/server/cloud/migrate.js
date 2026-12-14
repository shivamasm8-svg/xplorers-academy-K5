'use strict';
// Apply database migrations (DATABASE_URL from the environment). Safe to run repeatedly.
//   node lms/server/cloud/migrate.js
const {createDb, migrate} = require('./db.js');
(async () => {
  const db = createDb();
  try {
    const applied = await migrate(db, m => console.log(m));
    const [r] = await db.q('SELECT count(*)::int AS n FROM schema_migrations');
    console.log(applied.length ? 'Applied ' + applied.length + ' migration(s); ' + r.n + ' recorded.' : 'Database is up to date (' + r.n + ' migration(s) recorded).');
  } finally { await db.close(); }
})().catch(e => { console.error('Migration failed: ' + e.message); process.exit(1); });
