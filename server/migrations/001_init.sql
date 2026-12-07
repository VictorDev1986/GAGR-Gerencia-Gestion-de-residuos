CREATE TABLE IF NOT EXISTS app_users (
  id BIGSERIAL PRIMARY KEY,
  email TEXT NOT NULL,
  display_name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'viewer' CHECK (role IN ('admin', 'editor', 'viewer')),
  active BOOLEAN NOT NULL DEFAULT TRUE,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS app_users_email_lower_uidx
  ON app_users (LOWER(email));

CREATE TABLE IF NOT EXISTS schedule_contracts (
  id TEXT PRIMARY KEY,
  project TEXT NOT NULL,
  responsible TEXT NOT NULL DEFAULT '',
  contract_end_date DATE,
  planned_start_date DATE,
  planned_end_date DATE,
  week INTEGER NOT NULL DEFAULT 1 CHECK (week > 0),
  priority TEXT NOT NULL DEFAULT 'Media',
  status TEXT NOT NULL DEFAULT 'Pendiente',
  position INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS schedule_phases (
  id BIGSERIAL PRIMARY KEY,
  contract_id TEXT NOT NULL REFERENCES schedule_contracts(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Pendiente'
    CHECK (status IN ('Pendiente', 'En proceso', 'Completado', 'Bloqueado')),
  position INTEGER NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (contract_id, position)
);

CREATE INDEX IF NOT EXISTS schedule_contracts_position_idx
  ON schedule_contracts (position, id);

CREATE INDEX IF NOT EXISTS schedule_phases_contract_idx
  ON schedule_phases (contract_id, position);
