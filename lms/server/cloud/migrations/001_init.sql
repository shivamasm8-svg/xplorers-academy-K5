-- Xplorers LMS: persistent storage for the cloud deployment (Neon Postgres / PGlite for local development).
-- Applied once by migrate.js inside a transaction; recorded in schema_migrations.
-- IDs: user, class, assignment and attempt IDs are the random IDs the LMS already issues (kept so existing
-- records and client caches stay valid); everything new uses gen_random_uuid().

CREATE TABLE IF NOT EXISTS schema_migrations (
  version     text PRIMARY KEY,
  checksum    text NOT NULL,
  applied_at  timestamptz NOT NULL DEFAULT now()
);

-- One row: the school document revision every client polls (/api/rev).
CREATE TABLE school_meta (
  id          int PRIMARY KEY CHECK (id = 1),
  rev         bigint NOT NULL DEFAULT 0,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);
INSERT INTO school_meta (id, rev) VALUES (1, 0);

CREATE TABLE users (
  id            text PRIMARY KEY CHECK (length(id) BETWEEN 4 AND 64),
  role          text NOT NULL CHECK (role IN ('teacher', 'student', 'parent')),
  is_admin      boolean NOT NULL DEFAULT false CHECK (NOT is_admin OR role = 'teacher'),
  name          text NOT NULL DEFAULT '',
  email         text,
  family_code   text,
  data          jsonb NOT NULL DEFAULT '{}'::jsonb,   -- avatar, grade, xp, streak, badges, acc … (never secrets)
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX users_email_unique ON users (lower(email)) WHERE email IS NOT NULL AND email <> '';
CREATE UNIQUE INDEX users_family_code_unique ON users (family_code) WHERE family_code IS NOT NULL AND family_code <> '';
CREATE INDEX users_role_idx ON users (role);

-- Password / PIN hashes (scrypt), never part of any document sent to a browser.
CREATE TABLE user_secrets (
  user_id      text PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
  algo         text NOT NULL DEFAULT 'scrypt-n16384',
  salt         text NOT NULL,
  hash         text NOT NULL,
  must_change  boolean NOT NULL DEFAULT false,
  updated_at   timestamptz NOT NULL DEFAULT now()
);

-- Sessions: only the SHA-256 of the session token is stored.
CREATE TABLE sessions (
  id_hash     text PRIMARY KEY,
  user_id     text NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  created_at  timestamptz NOT NULL DEFAULT now(),
  last_seen   timestamptz NOT NULL DEFAULT now(),
  expires_at  timestamptz NOT NULL,
  revoked_at  timestamptz
);
CREATE INDEX sessions_user_idx ON sessions (user_id);
CREATE INDEX sessions_expiry_idx ON sessions (expires_at);

CREATE TABLE classrooms (
  id          text PRIMARY KEY CHECK (length(id) BETWEEN 2 AND 64),
  teacher_id  text REFERENCES users (id) ON DELETE SET NULL,
  name        text NOT NULL DEFAULT '',
  grade       text,
  join_code   text,
  data        jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX classrooms_join_code_unique ON classrooms (upper(join_code)) WHERE join_code IS NOT NULL AND join_code <> '';
CREATE INDEX classrooms_teacher_idx ON classrooms (teacher_id);

CREATE TABLE classroom_memberships (
  classroom_id  text NOT NULL REFERENCES classrooms (id) ON DELETE CASCADE,
  student_id    text NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  position      int NOT NULL DEFAULT 0,
  created_at    timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (classroom_id, student_id)
);
CREATE INDEX classroom_memberships_student_idx ON classroom_memberships (student_id);

-- Parent access exists only through an explicit row here.
CREATE TABLE parent_student_relationships (
  parent_id   text NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  student_id  text NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  position    int NOT NULL DEFAULT 0,
  verified    boolean NOT NULL DEFAULT true,   -- linked with the child's family code
  created_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (parent_id, student_id)
);
CREATE INDEX parent_student_student_idx ON parent_student_relationships (student_id);

CREATE TABLE assignments (
  id            text PRIMARY KEY CHECK (length(id) BETWEEN 2 AND 64),
  classroom_id  text NOT NULL REFERENCES classrooms (id) ON DELETE CASCADE,
  ref_id        text,
  data          jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX assignments_classroom_idx ON assignments (classroom_id);

CREATE TABLE quiz_attempts (
  id             text PRIMARY KEY CHECK (length(id) BETWEEN 2 AND 64),
  student_id     text NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  assignment_id  text,           -- kept even if the assignment is later deleted (history)
  data           jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX quiz_attempts_student_idx ON quiz_attempts (student_id, created_at DESC);

CREATE TABLE messages (
  id          text PRIMARY KEY CHECK (length(id) BETWEEN 2 AND 64),
  from_id     text,
  to_id       text,
  data        jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX messages_to_idx ON messages (to_id);

CREATE TABLE custom_quizzes (
  id          text PRIMARY KEY CHECK (length(id) BETWEEN 2 AND 64),
  created_by  text,
  data        jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE paper_scores (
  assignment_id  text NOT NULL,
  student_id     text NOT NULL,
  score          numeric NOT NULL CHECK (score >= 0 AND score <= 100),
  updated_at     timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (assignment_id, student_id)
);

-- Per-lesson learner progress (Key Points, quiz and worksheet completion flags), shared across devices.
CREATE TABLE lesson_progress (
  user_id     text NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  lesson_id   text NOT NULL CHECK (lesson_id ~ '^[a-z0-9-]{3,80}$'),
  state       jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, lesson_id)
);

-- Private files (Vercel Private Blob in the cloud). Only pathnames are stored; raw URLs never leave the server.
CREATE TABLE file_assets (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind           text NOT NULL CHECK (kind IN ('drawing', 'response-file', 'answer-key-pdf', 'answer-key-html', 'teacher-document')),
  storage_path   text NOT NULL UNIQUE,
  content_type   text NOT NULL,
  byte_size      int NOT NULL CHECK (byte_size >= 0),
  sha256         text NOT NULL,
  owner_user_id  text REFERENCES users (id) ON DELETE CASCADE,   -- the student for student work
  grade          text,
  title          text,
  original_name  text,
  created_by     text,
  created_at     timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX file_assets_kind_idx ON file_assets (kind, grade);
CREATE UNIQUE INDEX file_assets_answer_key_unique ON file_assets (kind, original_name) WHERE kind IN ('answer-key-pdf', 'answer-key-html');

CREATE TABLE worksheet_drafts (
  student_id         text NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  lesson_id          text NOT NULL,
  answers            jsonb NOT NULL,
  flags              jsonb NOT NULL DEFAULT '[]'::jsonb,
  sketches           jsonb NOT NULL DEFAULT '[]'::jsonb,
  worksheet_version  text,
  items              jsonb,
  updated_at         timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (student_id, lesson_id)
);

CREATE TABLE worksheet_submissions (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id         text NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  lesson_id          text NOT NULL,
  attempt            int NOT NULL DEFAULT 1,
  is_current         boolean NOT NULL DEFAULT true,
  submitted_at       text NOT NULL,          -- the exact ISO timestamp the learner saw (part of review IDs)
  worksheet_version  text,                   -- NULL for records saved before versions existed
  items              jsonb,                  -- what the learner saw (ID, position, prompt, activity type)
  correct            int,
  total              int NOT NULL DEFAULT 0,
  score              int,
  pending_review     int NOT NULL DEFAULT 0,
  created_at         timestamptz NOT NULL DEFAULT now(),
  UNIQUE (student_id, lesson_id, submitted_at)
);
CREATE UNIQUE INDEX worksheet_submissions_current ON worksheet_submissions (student_id, lesson_id) WHERE is_current;
CREATE INDEX worksheet_submissions_review_idx ON worksheet_submissions (student_id) WHERE pending_review > 0;

CREATE TABLE worksheet_answers (
  submission_id     uuid NOT NULL REFERENCES worksheet_submissions (id) ON DELETE CASCADE,
  position          int NOT NULL CHECK (position >= 0),
  answer            text NOT NULL DEFAULT '',
  result            boolean,                 -- NULL = teacher review (never counted wrong)
  drawing_asset_id  uuid REFERENCES file_assets (id) ON DELETE SET NULL,
  PRIMARY KEY (submission_id, position)
);

CREATE TABLE worksheet_reviews (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id  uuid NOT NULL REFERENCES worksheet_submissions (id) ON DELETE CASCADE,
  position       int NOT NULL,
  status         text NOT NULL CHECK (status IN ('pending', 'reviewed', 'needs-follow-up')),
  private_note   text NOT NULL DEFAULT '',   -- teachers only; never sent to students or parents
  reviewer_id    text REFERENCES users (id) ON DELETE SET NULL,
  updated_at     timestamptz NOT NULL DEFAULT now(),
  UNIQUE (submission_id, position)
);

-- What the learner may read about a reviewed answer.
CREATE TABLE student_feedback (
  review_id   uuid PRIMARY KEY REFERENCES worksheet_reviews (id) ON DELETE CASCADE,
  student_id  text NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  feedback    text NOT NULL DEFAULT '',
  updated_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX student_feedback_student_idx ON student_feedback (student_id);

-- Who did what, when. Never answers, notes, passwords or tokens.
CREATE TABLE audit_events (
  id          bigserial PRIMARY KEY,
  at          timestamptz NOT NULL DEFAULT now(),
  actor_id    text,
  action      text NOT NULL,
  target      text,
  detail      jsonb NOT NULL DEFAULT '{}'::jsonb
);
CREATE INDEX audit_events_at_idx ON audit_events (at DESC);

-- Login lockouts and request throttles, shared by every Function instance.
CREATE TABLE rate_limits (
  key           text PRIMARY KEY,
  failures      int NOT NULL DEFAULT 0,
  locked_until  timestamptz,
  hits          jsonb NOT NULL DEFAULT '[]'::jsonb,
  updated_at    timestamptz NOT NULL DEFAULT now()
);

-- Short-lived live-game keys (xpLive.*), formerly held in server memory.
CREATE TABLE live_keys (
  k           text PRIMARY KEY CHECK (k LIKE 'xpLive.%' AND length(k) <= 200),
  v           text NOT NULL,
  expires_at  timestamptz NOT NULL
);

-- Server-only settings (local development stores its generated teacher setup key here).
CREATE TABLE settings (
  key         text PRIMARY KEY,
  value       text NOT NULL,
  updated_at  timestamptz NOT NULL DEFAULT now()
);
