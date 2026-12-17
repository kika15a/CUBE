CREATE TABLE users (
  id            uuid PRIMARY KEY,
  nombre        text NOT NULL,
  apodo         text NOT NULL,
  email         text NOT NULL CONSTRAINT users_email_key UNIQUE,
  password_hash text NOT NULL,
  rol           text NOT NULL DEFAULT 'usuario' CHECK (rol IN ('usuario', 'admin')),
  created_at    timestamptz NOT NULL DEFAULT now()
);

-- Apodo único sin distinguir mayúsculas
CREATE UNIQUE INDEX users_apodo_lower_key ON users (lower(apodo));

CREATE TABLE solves (
  id         uuid PRIMARY KEY,
  user_id    uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  cube       text NOT NULL CHECK (cube IN ('2x2', '3x3', '4x4')),
  ms         integer NOT NULL CHECK (ms BETWEEN 1 AND 3600000),
  scramble   text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX solves_user_created_idx ON solves (user_id, created_at DESC);
