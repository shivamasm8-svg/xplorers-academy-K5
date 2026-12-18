'use strict';
// Xplorers LMS cloud API: the school-server routes (same request/response shapes) backed by Postgres and private
// Blob storage, with HttpOnly cookie sessions, CSRF + Origin checks, request-size limits and security headers.
// Used by the Vercel Function (api/index.js) and by the local development server (dev-server.js).
const crypto = require('crypto');
const Auth = require('../auth.js');
const Worksheets = require('../interactive-worksheets.js');
const {createSchoolStore} = require('./school-store.js');
const {createWorksheetStore} = require('./worksheet-store.js');

const COOKIE = 'xa_sid';
const LIMIT = {default: 64e3, ops: 1e6, worksheet: 2e6};
const LESSON_ID = /^[a-z0-9-]{3,80}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const str = (v, n) => String(v == null ? '' : v).trim().slice(0, n || 80);
const code6 = () => Array.from(crypto.randomBytes(6)).map(b => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join('');
// A real scrypt check against a throwaway hash, so "no such account" takes as long as "wrong PIN".
let dummy = null;
const dummyHash = async () => dummy || (dummy = await Auth.hash(crypto.randomBytes(12).toString('hex')));

const API_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'same-origin', 'X-Frame-Options': 'DENY', 'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
  'Cross-Origin-Resource-Policy': 'same-origin',
};

class HttpError extends Error { constructor(code, msg) { super(msg); this.code = code; } }

function parseCookies(h) {
  const out = {};
  String(h || '').split(';').forEach(p => { const i = p.indexOf('='); if (i > 0) out[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim()); });
  return out;
}

function createApp({db, blob, secure = process.env.NODE_ENV === 'production', appOrigin = process.env.APP_ORIGIN || '', log = console}) {
  const store = createSchoolStore(db);
  const wsStore = createWorksheetStore(db, blob);
  const cookieName = secure ? '__Host-' + COOKIE : COOKIE;
  const cookie = (tok, maxAge) => cookieName + '=' + (tok || '') + '; Path=/; HttpOnly; SameSite=Lax' + (secure ? '; Secure' : '') + '; Max-Age=' + maxAge;

  function send(res, code, body, extra) {
    res.writeHead(code, Object.assign({}, API_HEADERS, extra || {}));
    res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
  }
  function readBody(req, limit) {
    // On Vercel the Node helpers may already have parsed the body (reading req.body consumes the stream).
    let pre;
    try { pre = req.body; } catch (_) { return Promise.reject(new HttpError(400, 'Bad request.')); }
    if (pre !== undefined && pre !== null) {
      if (typeof pre === 'string' || Buffer.isBuffer(pre)) {
        if (pre.length > limit) return Promise.reject(new HttpError(413, 'That is too much to save at once.'));
        try { const v = pre.length ? JSON.parse(String(pre)) : {}; return Promise.resolve(v && typeof v === 'object' && !Array.isArray(v) ? v : {}); } catch (_) { return Promise.reject(new HttpError(400, 'Bad request.')); }
      }
      if (typeof pre !== 'object' || Array.isArray(pre)) return Promise.reject(new HttpError(400, 'Bad request.'));
      if (JSON.stringify(pre).length > limit) return Promise.reject(new HttpError(413, 'That is too much to save at once.'));
      return Promise.resolve(pre);
    }
    return new Promise((ok, bad) => {
      let n = 0, over = false; const chunks = [];
      // Too large: answer 413 at once and discard the rest of the upload (no buffering).
      req.on('data', d => { n += d.length; if (over) return; if (n > limit) { over = true; chunks.length = 0; bad(new HttpError(413, 'That is too much to save at once.')); } else chunks.push(d); });
      req.on('end', () => { if (over) return; const s = Buffer.concat(chunks).toString('utf8'); try { const v = s ? JSON.parse(s) : {}; ok(v && typeof v === 'object' && !Array.isArray(v) ? v : {}); } catch (e) { bad(new HttpError(400, 'Bad request.')); } });
      req.on('error', () => bad(new HttpError(400, 'Bad request.')));
    });
  }
  const ipOf = req => String(req.headers['x-real-ip'] || (req.headers['x-forwarded-for'] || '').split(',')[0] || (req.socket && req.socket.remoteAddress) || '?').trim();
  // State-changing requests must come from this site: Origin (or Referer) must match the request's own host.
  function sameOrigin(req) {
    const host = String(req.headers['x-forwarded-host'] || req.headers.host || '');
    const proto = String(req.headers['x-forwarded-proto'] || (secure ? 'https' : 'http')).split(',')[0];
    const allowed = new Set([proto + '://' + host].concat(appOrigin ? [appOrigin.replace(/\/+$/, '')] : []));
    const o = req.headers.origin || (req.headers.referer ? (() => { try { return new URL(req.headers.referer).origin; } catch (_) { return ''; } })() : '');
    return !!o && allowed.has(o);
  }
  async function signedIn(user, res, extra) {
    const s = await store.newSession(user.id), sec = await store.secret(user.id) || {};
    res.setHeader('Set-Cookie', cookie(s.token, Math.floor(Auth.TTL / 1000)));
    await store.audit(user.id, 'session.start', user.id, {role: user.role});
    return Object.assign({user: Auth.strip(user), mustChange: !!sec.mustChange, csrf: s.csrf}, extra || {});
  }

  async function handle(req, res) {
    const url = new URL(req.url, 'http://x'), p = url.pathname, M = req.method;
    try {
      if (M === 'OPTIONS') return send(res, 204, '');
      if (!['GET', 'HEAD', 'POST'].includes(M)) return send(res, 405, {error: 'Method not allowed.'});
      // No API route looks like a file: /api/index.js, /api/x.json … are simply not found (never source).
      if (/\.[A-Za-z0-9]{1,8}$/.test(p)) return send(res, 404, {error: 'not found'});
      const writing = M === 'POST';
      if (writing && !sameOrigin(req)) return send(res, 403, {error: 'This request did not come from the LMS page.'});
      const body = limit => readBody(req, limit || LIMIT.default);
      const ip = ipOf(req);

      /* ---- public ---- */
      if (p === '/api/health') {
        const t = Date.now();
        try { const [m] = await db.q('SELECT count(*)::int AS n FROM schema_migrations'); return send(res, 200, {ok: true, db: 'ok', migrations: m.n, ms: Date.now() - t}); }
        catch (e) { log.error('[health] database unavailable'); return send(res, 503, {ok: false, db: 'unavailable'}); }
      }
      if (p === '/api/hello') { const r = await db.q("SELECT count(*)::int AS n FROM users WHERE role = 'teacher'"); return send(res, 200, {auth: true, name: 'Xplorers LMS', setup: r[0].n === 0}); }
      if (p === '/api/login' && writing) {
        const b = await body();
        const ipKey = 'ip:' + ip, ipLock = await store.locked(ipKey);
        let cand = [], key = '', secret = '';
        const {doc} = await store.loadDoc(), users = doc ? doc.users : [];
        if (b.kind === 'teacher') { const em = str(b.email, 200).toLowerCase(); key = 'T:' + em; secret = String(b.password || '').slice(0, 200); cand = users.filter(x => x.role === 'teacher' && String(x.email || '').toLowerCase() === em); }
        else if (b.kind === 'student') { const cls = doc && doc.classes.find(c => c.joinCode === str(b.code, 12).toUpperCase()); key = 'S:' + str(b.userId, 40); secret = String(b.pin || '').slice(0, 20); if (cls && cls.studentIds.includes(b.userId)) cand = users.filter(x => x.id === b.userId); }
        else if (b.kind === 'parent') { const fc = str(b.familyCode, 12).toUpperCase(); key = 'P:' + fc; secret = String(b.pin || '').slice(0, 20); const kid = users.find(x => x.role === 'student' && x.familyCode === fc); if (kid) cand = users.filter(x => x.role === 'parent' && (x.childIds || []).includes(kid.id)); }
        else return send(res, 400, {error: 'Choose student, parent or teacher.'});
        const lk = await store.locked(key);
        // A valid teacher password must work from another device even if an earlier typo
        // temporarily locked the shared account or network. Invalid attempts remain throttled.
        if (b.kind !== 'teacher' && ipLock) return send(res, 429, {error: 'Too many tries from this device. Wait ' + ipLock + ' seconds.'});
        if (b.kind !== 'teacher' && lk) return send(res, 429, {error: 'Too many wrong tries. Wait ' + lk + ' seconds or ask your teacher.'});
        if (!cand.length) await Auth.verify(secret, await dummyHash());
        for (const c of cand) if (await Auth.verify(secret, await store.secret(c.id))) { await store.okKey(key); await store.okKey(ipKey); return send(res, 200, await signedIn(c, res)); }
        if (lk) return send(res, 429, {error: 'Too many wrong tries. Wait ' + lk + ' seconds. A correct password can still sign in.'});
        if (ipLock) return send(res, 429, {error: 'Too many tries from this device. Wait ' + ipLock + ' seconds. A correct password can still sign in.'});
        await store.fail(key); await store.fail(ipKey, 15);
        await store.audit(null, 'session.denied', null, {kind: b.kind});
        return send(res, 401, {error: b.kind === 'teacher' ? 'Email or password is wrong.' : 'That PIN is not right.'});
      }
      if (p === '/api/roster') {
        if (await store.throttle('roster:' + ip, 30, 60e3)) return send(res, 429, {error: 'Slow down a little.'});
        const {doc} = await store.loadDoc(), cls = doc && doc.classes.find(c => c.joinCode === str(url.searchParams.get('code'), 12).toUpperCase());
        if (!cls) return send(res, 404, {error: 'Class code not found.'});
        const byId = new Map(doc.users.map(u => [u.id, u]));
        return send(res, 200, {class: {name: cls.name, grade: cls.grade}, students: cls.studentIds.map(id => byId.get(id)).filter(Boolean).map(s => ({id: s.id, name: s.name, avatar: s.avatar}))});
      }
      if (p === '/api/join' && writing) {
        if (await store.throttle('join:' + ip, 10, 600e3)) return send(res, 429, {error: 'Too many new accounts from this device. Ask your teacher.'});
        const b = await body(), {doc} = await store.loadDoc(), cls = doc && doc.classes.find(c => c.joinCode === str(b.code, 12).toUpperCase()), nm = str(b.name, 60);
        if (!cls) return send(res, 404, {error: 'Class code not found.'});
        if (!nm || !Auth.validPin(b.pin)) return send(res, 400, {error: 'Enter a name and a 4–6 digit PIN.'});
        const byId = new Map(doc.users.map(u => [u.id, u]));
        if (cls.studentIds.map(id => byId.get(id)).some(s => s && s.name.toLowerCase() === nm.toLowerCase())) return send(res, 409, {error: 'Someone in this class already has that name. Pick your name from the list, or add your last initial.'});
        const s = {id: Auth.rid('s'), role: 'student', name: nm, avatar: str(b.avatar, 8) || '🙂', grade: cls.grade, xp: 0, streak: 0, lastDay: '', badges: [], familyCode: code6(), acc: {}};
        await store.createUser(s, b.pin, {classId: cls.id});
        return send(res, 200, await signedIn(s, res, {welcome: cls.name}));
      }
      if (p === '/api/parent-join' && writing) {
        if (await store.throttle('join:' + ip, 10, 600e3)) return send(res, 429, {error: 'Too many new accounts from this device.'});
        const b = await body(), fc = str(b.familyCode, 12).toUpperCase(), nm = str(b.name, 60);
        if (await store.locked('P:' + fc)) return send(res, 429, {error: 'Too many tries. Wait a few minutes.'});
        const {doc} = await store.loadDoc(), kid = doc && doc.users.find(x => x.role === 'student' && x.familyCode === fc);
        if (!kid) { await store.fail('ip:' + ip, 15); return send(res, 404, {error: 'Family code not found.'}); }
        if (!nm || !Auth.validPin(b.pin)) return send(res, 400, {error: 'Enter your name and a 4–6 digit PIN.'});
        const pa = {id: Auth.rid('p'), role: 'parent', name: nm, avatar: '🧑', childIds: [kid.id]};
        await store.createUser(pa, b.pin);
        return send(res, 200, await signedIn(pa, res));
      }
      if (p === '/api/teacher-signup' && writing) {
        const b = await body(), lockKey = 'setup:' + ip, lk = await store.locked(lockKey);
        if (lk) return send(res, 429, {error: 'Too many tries. Wait ' + lk + ' seconds.'});
        const em = str(b.email, 200).toLowerCase(), nm = str(b.name, 60);
        if (!nm || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return send(res, 400, {error: 'Enter your name and a valid email.'});
        if (!Auth.validPw(b.password)) return send(res, 400, {error: 'Password must be at least 8 characters.'});
        const {doc} = await store.loadDoc(), users = doc ? doc.users : [];
        let creator = null;
        if (users.some(x => x.role === 'teacher')) {
          const tok = parseCookies(req.headers.cookie)[cookieName], session = tok ? await store.session(tok) : null;
          creator = session ? await store.userById(session.uid) : null;
          if (!creator || creator.role !== 'teacher' || !creator.admin) {
            await store.fail(lockKey);
            return send(res, 403, {error: 'Sign in as the school admin to create teacher accounts.'});
          }
          if (!store.csrfOk(session.key, req.headers['x-csrf-token'])) return send(res, 403, {error: 'Please reload the page and try again.'});
          await store.okKey(lockKey);
        } else {
          const want = Buffer.from(await store.setupKey()), got = Buffer.from(str(b.setupKey, 40).toUpperCase());
          if (want.length !== got.length || !crypto.timingSafeEqual(want, got)) { await store.fail(lockKey); return send(res, 403, {error: 'The first teacher needs the school setup key.'}); }
        }
        if (users.some(x => String(x.email || '').toLowerCase() === em)) return send(res, 409, {error: 'That account could not be created. Sign in instead, or ask the school administrator.'});
        const t = {id: Auth.rid('t'), role: 'teacher', name: nm, avatar: '???????????', email: em};
        if (!users.some(x => x.role === 'teacher')) t.admin = true;
        await store.createUser(t, b.password);
        if (creator) { await store.audit(creator.id, 'teacher.create', t.id, {}); return send(res, 200, {ok: true, user: Auth.strip(t)}); }
        return send(res, 200, await signedIn(t, res));
      }

      /* ---- signed in ---- */
      const tok = parseCookies(req.headers.cookie)[cookieName];
      const sess = tok ? await store.session(tok) : null;
      const me = sess ? await store.userById(sess.uid) : null;
      if (!me) return send(res, 401, {error: 'Please sign in again.'}, tok ? {'Set-Cookie': cookie('', 0)} : undefined);
      if (writing && !store.csrfOk(sess.key, req.headers['x-csrf-token'])) return send(res, 403, {error: 'Please reload the page and try again.'});
      if (p === '/api/session' || p === '/api/me') { const sec = await store.secret(me.id) || {}; return send(res, 200, {user: Auth.strip(me), mustChange: !!sec.mustChange, csrf: sess.csrf}); }
      if (p === '/api/logout' && writing) { await store.endSession(tok); await store.audit(me.id, 'session.end', me.id, {}); return send(res, 200, {ok: true}, {'Set-Cookie': cookie('', 0)}); }
      if (p === '/api/rev') { const rev = await store.rev(); const r = await db.q('SELECT count(*)::int AS n FROM users'); return send(res, 200, {rev, empty: r[0].n === 0}); }
      if (p === '/api/doc') { const {rev, doc} = await store.loadDoc(); return send(res, 200, {rev, doc: Auth.scope(doc, me)}); }
      if (p === '/api/ops' && writing) { const b = await body(LIMIT.ops); return send(res, 200, await store.applyOps(me, Array.isArray(b.ops) ? b.ops.slice(0, 500) : [])); }
      if (p === '/api/password' && writing) {
        const b = await body();
        if (await store.locked('pw:' + me.id)) return send(res, 429, {error: 'Too many tries. Wait a few minutes.'});
        if (!await Auth.verify(String(b.old || '').slice(0, 200), await store.secret(me.id))) { await store.fail('pw:' + me.id); return send(res, 401, {error: 'Current ' + (me.role === 'teacher' ? 'password' : 'PIN') + ' is wrong.'}); }
        const ok = me.role === 'teacher' ? Auth.validPw(b.new) : Auth.validPin(b.new);
        if (!ok) return send(res, 400, {error: me.role === 'teacher' ? 'New password must be at least 8 characters.' : 'New PIN must be 4–6 digits.'});
        if (String(b.new) === String(b.old)) return send(res, 400, {error: 'Choose something different from the old one.'});
        await store.setSecret(me.id, b.new, false); await store.endSessionsOf(me.id, sess.key); await store.audit(me.id, 'secret.change', me.id, {});
        return send(res, 200, {ok: true});
      }
      if (p === '/api/setpin' && writing) {
        const b = await body(), {doc} = await store.loadDoc(), t = doc && doc.users.find(u => u.id === b.userId);
        if (me.role !== 'teacher' || !t) return send(res, 403, {error: 'Not allowed.'});
        const mine = me.admin || (t.role === 'student' && doc.classes.some(c => c.teacherId === me.id && c.studentIds.includes(t.id))) || (t.role === 'parent' && doc.classes.some(c => c.teacherId === me.id && c.studentIds.some(i => (t.childIds || []).includes(i))));
        if (!mine || t.id === me.id || (t.role === 'teacher' && !me.admin)) return send(res, 403, {error: 'Not allowed.'});
        if (t.role === 'teacher') { if (!Auth.validPw(b.pin)) return send(res, 400, {error: 'Temporary password must be at least 8 characters.'}); await store.setSecret(t.id, b.pin, true); }
        else { if (!Auth.validPin(b.pin)) return send(res, 400, {error: 'PIN must be 4–6 digits.'}); await store.setSecret(t.id, b.pin, false); }
        await store.endSessionsOf(t.id); await store.okKey('S:' + t.id); await store.audit(me.id, 'secret.reset', t.id, {role: t.role});
        return send(res, 200, {ok: true});
      }
      if (p === '/api/link-child' && writing) {
        const b = await body();
        if (me.role !== 'parent') return send(res, 403, {error: 'Only parents can link a child.'});
        const fc = str(b.familyCode, 12).toUpperCase();
        if (await store.locked('P:' + fc) || await store.locked('ip:' + ip)) return send(res, 429, {error: 'Too many tries. Wait a few minutes.'});
        const {doc} = await store.loadDoc(), kid = doc && doc.users.find(x => x.role === 'student' && x.familyCode === fc);
        if (!kid) { await store.fail('ip:' + ip, 15); return send(res, 404, {error: 'Family code not found.'}); }
        await store.linkChild(me.id, kid.id);
        return send(res, 200, {ok: true, child: kid.name});
      }
      if (p === '/api/kv' && M === 'GET') return send(res, 200, await store.kvList(String(url.searchParams.get('prefix') || '').slice(0, 200)));
      if (p === '/api/kv' && writing) {
        const b = await body(LIMIT.ops);
        if (typeof b.k !== 'string' || !b.k.startsWith('xpLive.') || b.k.length > 200) return send(res, 400, {error: 'bad key'});
        if (b.v != null && String(b.v).length > 200e3) return send(res, 400, {error: 'too large'});
        await store.kvSet(b.k, b.v == null ? null : String(b.v));
        return send(res, 200, {ok: true});
      }
      /* lesson progress: each person reads and writes only their own */
      if (p === '/api/progress' && M === 'GET') return send(res, 200, {progress: await store.progress(me.id)});
      if (p === '/api/progress' && writing) {
        const b = await body();
        if (typeof b.lessonId !== 'string' || b.lessonId.startsWith('release--') || !LESSON_ID.test(b.lessonId)) return send(res, 400, {error: 'Unknown lesson.'});
        if (!b.state || typeof b.state !== 'object' || Array.isArray(b.state) || JSON.stringify(b.state).length > 20000) return send(res, 400, {error: 'Bad progress.'});
        return send(res, 200, {ok: true, updatedAt: await store.saveProgress(me.id, b.lessonId, b.state)});
      }
      // Release is bound to one authenticated learner and one submitted attempt.
      // The ordinary progress endpoint cannot write this reserved namespace.
      if (p==='/api/lesson-key') {
        const b=writing?await body():Object.fromEntries(url.searchParams);
        const lesson=b.lessonId, sheet=Worksheets.load()[lesson];
        if (!LESSON_ID.test(lesson)||!sheet?.items) return send(res,400,{error:'Unknown lesson'});
        const k='release--'+lesson;
        const eligible=async sid=>{
          const progress=await store.progress(sid);
          if(!progress[lesson]?.state?.keyPointsOpened)return null;
          const sub=(await wsStore.get(sid,lesson))?.submitted;
          if(!sub?.at)return null;
          return {at:sub.at,released:progress[k]?.state?.attempt===sub.at};
        };
        if(me.role==='student'){
          if(writing)return send(res,403,{error:'Only an adult can release keys'});
          if(!(await eligible(me.id))?.released)return send(res,200,{locked:true});
          return send(res,200,{answers:sheet.items.map(x=>x.answer||'Teacher-reviewed response')});
        }
        if(!['teacher','parent'].includes(me.role))return send(res,403,{error:'Forbidden'});
        const {doc}=await store.loadDoc();
        const learners=doc.users.filter(u=>u.role==='student'&&(me.role==='parent'?
          (me.childIds||[]).includes(u.id):me.admin||doc.classes.some(c=>c.teacherId===me.id&&c.studentIds.includes(u.id))));
        if(!writing)return send(res,200,{learners:learners.map(u=>({id:u.id,name:u.name}))});
        if(!learners.some(u=>u.id===b.studentId))return send(res,403,{error:'Student outside your class'});
        const state=await eligible(b.studentId);
        if(!state)return send(res,409,{error:'Key Points and a submitted worksheet are required.'});
        await store.saveProgress(b.studentId,k,{attempt:state.at,by:me.id});
        return send(res,200,{released:true});
      }
      if (p.startsWith('/api/worksheet')) {
        // Teachers need the class list to check which students they may review (admin teachers: every class).
        let doc = null;
        if (me.role === 'teacher') doc = (await store.loadDoc()).doc;
        const canReview = (t, sid) => !!(doc && t.role === 'teacher' && doc.users.some(u => u.id === sid && u.role === 'student') && (t.admin || doc.classes.some(c => c.teacherId === t.id && c.studentIds.includes(sid))));
        const W = Worksheets.create(wsStore, {canReview, userName: id => { const u = doc && doc.users.find(x => x.id === id); return u ? u.name : ''; },
          reviewableIds: t => doc ? doc.users.filter(u => u.role === 'student' && canReview(t, u.id)).map(u => u.id) : []});
        let cached;
        const w = await W.handle(p, M, me, url, () => cached || (cached = body(LIMIT.worksheet)));
        if (w) return send(res, w.code, w.body);
      }
      /* protected files: answer keys (teachers only) and student work (owner or their reviewing teacher) */
      if (p === '/api/answer-keys' && M === 'GET') {
        if (me.role !== 'teacher') return send(res, 403, {error: 'Only teachers can open answer keys.'});
        const rows = await db.q("SELECT id, kind, grade, title, original_name FROM file_assets WHERE kind IN ('answer-key-pdf', 'answer-key-html') ORDER BY grade, title, kind");
        return send(res, 200, {keys: rows.map(r => ({id: r.id, format: r.kind === 'answer-key-pdf' ? 'pdf' : 'html', grade: r.grade, title: r.title}))});
      }
      const fm = /^\/api\/files\/([^/]+)$/.exec(p);
      if (fm && M === 'GET') {
        if (!UUID.test(fm[1])) return send(res, 404, {error: 'Not found.'});
        const [f] = await db.q('SELECT id, kind, storage_path, content_type, owner_user_id, title FROM file_assets WHERE id = $1', [fm[1]]);
        if (!f) return send(res, 404, {error: 'Not found.'});
        let allowed = false;
        if (/^answer-key-|^teacher-document$/.test(f.kind)) allowed = me.role === 'teacher';
        else if (f.owner_user_id === me.id) allowed = true;
        else if (me.role === 'teacher') {
          const {doc} = await store.loadDoc();
          allowed = !!(doc && doc.users.some(u => u.id === f.owner_user_id && u.role === 'student') && (me.admin || doc.classes.some(c => c.teacherId === me.id && c.studentIds.includes(f.owner_user_id))));
        }
        if (!allowed) return send(res, 403, {error: 'Not allowed.'});
        const data = await blob.get(f.storage_path);
        if (!data) return send(res, 404, {error: 'Not found.'});
        await store.audit(me.id, 'file.read', f.id, {kind: f.kind});
        const name = String(f.title || 'file').replace(/[^A-Za-z0-9 ._-]+/g, '').slice(0, 80) || 'file';
        res.writeHead(200, {'Content-Type': f.content_type, 'Content-Length': data.length, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff',
          'Referrer-Policy': 'same-origin', 'X-Frame-Options': 'SAMEORIGIN', 'Cross-Origin-Resource-Policy': 'same-origin',
          // Protected HTML is shown in a sandbox: no scripts, no access to this site's cookies or storage.
          'Content-Security-Policy': f.content_type.startsWith('text/html') ? "sandbox; default-src 'none'; style-src 'unsafe-inline'; img-src data:" : "default-src 'none'; frame-ancestors 'self'",
          'Content-Disposition': 'inline; filename="' + name + (f.kind === 'answer-key-pdf' ? '.pdf' : f.kind === 'answer-key-html' ? '.html' : '') + '"'});
        return res.end(data);
      }
      if (p === '/api/info') { const r = await db.q('SELECT count(*)::int AS n FROM users'); return send(res, 200, {name: 'Xplorers LMS', rev: await store.rev(), users: r[0].n, addresses: []}); }
      return send(res, 404, {error: 'not found'});
    } catch (e) {
      if (e instanceof HttpError) return send(res, e.code, {error: e.message});
      const id = crypto.randomBytes(4).toString('hex');
      log.error('[api] ' + id + ' ' + M + ' ' + p + ' failed: ' + (e && e.code ? e.code + ' ' : '') + String(e && e.message || e).slice(0, 200));
      if (!res.headersSent) send(res, 500, {error: 'Something went wrong. Please try again. (' + id + ')'});
    }
  }
  return {handle, store, wsStore};
}

module.exports = {createApp, parseCookies, COOKIE};
