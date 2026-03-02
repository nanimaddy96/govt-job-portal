-- ============================================================
-- Job basket – Complete PostgreSQL Database Schema
-- ============================================================
-- Run this on your PostgreSQL server to set up the full schema.
-- Designed for production: UUIDs, indexes, soft delete, RLS-ready.
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- 1. ROLES TABLE
-- ============================================================
CREATE TABLE roles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(50) UNIQUE NOT NULL,  -- 'user', 'admin'
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO roles (name, description) VALUES
  ('user', 'Regular user who can browse and apply for jobs'),
  ('admin', 'Administrator who can manage jobs and view analytics');

-- ============================================================
-- 2. USERS TABLE
-- ============================================================
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(150) NOT NULL,
  phone VARCHAR(20),
  qualification VARCHAR(100),
  age INTEGER CHECK (age >= 14 AND age <= 100),
  state VARCHAR(100),
  role_id UUID REFERENCES roles(id) DEFAULT (SELECT id FROM roles WHERE name = 'user'),
  avatar_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  email_verified_at TIMESTAMPTZ,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ  -- soft delete
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role_id);
CREATE INDEX idx_users_state ON users(state);
CREATE INDEX idx_users_deleted ON users(deleted_at) WHERE deleted_at IS NULL;

-- ============================================================
-- 3. JOBS TABLE
-- ============================================================
CREATE TABLE jobs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(300) NOT NULL,
  department VARCHAR(200) NOT NULL,
  organization VARCHAR(300) NOT NULL,
  state VARCHAR(100) NOT NULL,
  qualification_required VARCHAR(150) NOT NULL,
  age_min INTEGER NOT NULL CHECK (age_min >= 14),
  age_max INTEGER NOT NULL CHECK (age_max <= 100),
  category VARCHAR(100) NOT NULL,
  vacancies INTEGER NOT NULL DEFAULT 1,
  salary_range VARCHAR(100),
  description TEXT,
  apply_link TEXT NOT NULL,
  last_date DATE NOT NULL,
  posted_date DATE NOT NULL DEFAULT CURRENT_DATE,
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired', 'draft')),
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ  -- soft delete
);

CREATE INDEX idx_jobs_state ON jobs(state);
CREATE INDEX idx_jobs_qualification ON jobs(qualification_required);
CREATE INDEX idx_jobs_last_date ON jobs(last_date);
CREATE INDEX idx_jobs_category ON jobs(category);
CREATE INDEX idx_jobs_status ON jobs(status);
CREATE INDEX idx_jobs_department ON jobs(department);
CREATE INDEX idx_jobs_deleted ON jobs(deleted_at) WHERE deleted_at IS NULL;
CREATE INDEX idx_jobs_filter_composite ON jobs(state, qualification_required, category, status);

-- Full text search index
ALTER TABLE jobs ADD COLUMN search_vector tsvector 
  GENERATED ALWAYS AS (
    to_tsvector('english', coalesce(title, '') || ' ' || coalesce(department, '') || ' ' || coalesce(description, '') || ' ' || coalesce(organization, ''))
  ) STORED;
CREATE INDEX idx_jobs_search ON jobs USING GIN(search_vector);

-- ============================================================
-- 4. APPLICATIONS TABLE
-- ============================================================
CREATE TABLE applications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  status VARCHAR(30) NOT NULL DEFAULT 'applied' CHECK (status IN ('applied', 'in_review', 'shortlisted', 'rejected')),
  applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  UNIQUE(user_id, job_id)
);

CREATE INDEX idx_applications_user ON applications(user_id);
CREATE INDEX idx_applications_job ON applications(job_id);
CREATE INDEX idx_applications_user_job ON applications(user_id, job_id);
CREATE INDEX idx_applications_status ON applications(status);

-- ============================================================
-- 5. SAVED JOBS TABLE
-- ============================================================
CREATE TABLE saved_jobs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  saved_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  UNIQUE(user_id, job_id)
);

CREATE INDEX idx_saved_jobs_user ON saved_jobs(user_id);
CREATE INDEX idx_saved_jobs_job ON saved_jobs(job_id);

-- ============================================================
-- 6. USER ACTIVITY TABLE (for AI recommendations)
-- ============================================================
CREATE TABLE user_activity (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  action VARCHAR(30) NOT NULL CHECK (action IN ('view', 'save', 'unsave', 'apply', 'share', 'search')),
  metadata JSONB DEFAULT '{}',  -- extra context (search query, referrer, etc.)
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_activity_user ON user_activity(user_id);
CREATE INDEX idx_activity_job ON user_activity(job_id);
CREATE INDEX idx_activity_action ON user_activity(action);
CREATE INDEX idx_activity_user_action ON user_activity(user_id, action);
CREATE INDEX idx_activity_created ON user_activity(created_at DESC);

-- ============================================================
-- 7. NOTIFICATIONS TABLE
-- ============================================================
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(300) NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(30) NOT NULL DEFAULT 'info' CHECK (type IN ('info', 'deadline', 'recommendation', 'system')),
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  link TEXT,  -- optional deep link
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  read_at TIMESTAMPTZ,
  deleted_at TIMESTAMPTZ
);

CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_unread ON notifications(user_id, is_read) WHERE is_read = FALSE;
CREATE INDEX idx_notifications_type ON notifications(type);

-- ============================================================
-- 8. ROW LEVEL SECURITY POLICIES (RLS)
-- ============================================================
-- Enable RLS on all user-facing tables

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_activity ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;

-- Helper function to check admin role
CREATE OR REPLACE FUNCTION is_admin(uid UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM users u
    JOIN roles r ON u.role_id = r.id
    WHERE u.id = uid AND r.name = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- USERS: users can read/update their own profile
CREATE POLICY users_select_own ON users FOR SELECT USING (id = current_setting('app.current_user_id')::UUID OR is_admin(current_setting('app.current_user_id')::UUID));
CREATE POLICY users_update_own ON users FOR UPDATE USING (id = current_setting('app.current_user_id')::UUID);

-- JOBS: everyone can read active jobs; admins can CRUD
CREATE POLICY jobs_select_all ON jobs FOR SELECT USING (deleted_at IS NULL);
CREATE POLICY jobs_insert_admin ON jobs FOR INSERT WITH CHECK (is_admin(current_setting('app.current_user_id')::UUID));
CREATE POLICY jobs_update_admin ON jobs FOR UPDATE USING (is_admin(current_setting('app.current_user_id')::UUID));
CREATE POLICY jobs_delete_admin ON jobs FOR DELETE USING (is_admin(current_setting('app.current_user_id')::UUID));

-- APPLICATIONS: users see only their own
CREATE POLICY apps_select_own ON applications FOR SELECT USING (user_id = current_setting('app.current_user_id')::UUID OR is_admin(current_setting('app.current_user_id')::UUID));
CREATE POLICY apps_insert_own ON applications FOR INSERT WITH CHECK (user_id = current_setting('app.current_user_id')::UUID);
CREATE POLICY apps_update_own ON applications FOR UPDATE USING (user_id = current_setting('app.current_user_id')::UUID);

-- SAVED JOBS: users see only their own
CREATE POLICY saved_select_own ON saved_jobs FOR SELECT USING (user_id = current_setting('app.current_user_id')::UUID);
CREATE POLICY saved_insert_own ON saved_jobs FOR INSERT WITH CHECK (user_id = current_setting('app.current_user_id')::UUID);
CREATE POLICY saved_delete_own ON saved_jobs FOR DELETE USING (user_id = current_setting('app.current_user_id')::UUID);

-- ACTIVITY: users see only their own
CREATE POLICY activity_select_own ON user_activity FOR SELECT USING (user_id = current_setting('app.current_user_id')::UUID OR is_admin(current_setting('app.current_user_id')::UUID));
CREATE POLICY activity_insert_own ON user_activity FOR INSERT WITH CHECK (user_id = current_setting('app.current_user_id')::UUID);

-- NOTIFICATIONS: users see only their own
CREATE POLICY notif_select_own ON notifications FOR SELECT USING (user_id = current_setting('app.current_user_id')::UUID);
CREATE POLICY notif_update_own ON notifications FOR UPDATE USING (user_id = current_setting('app.current_user_id')::UUID);

-- ============================================================
-- 9. AUTO-UPDATE TIMESTAMPS TRIGGER
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_jobs_updated BEFORE UPDATE ON jobs FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_applications_updated BEFORE UPDATE ON applications FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- 10. USEFUL VIEWS
-- ============================================================

-- Admin analytics view
CREATE VIEW admin_stats AS
SELECT
  (SELECT COUNT(*) FROM jobs WHERE deleted_at IS NULL) AS total_jobs,
  (SELECT COUNT(*) FROM jobs WHERE status = 'active' AND deleted_at IS NULL) AS active_jobs,
  (SELECT COUNT(*) FROM users WHERE deleted_at IS NULL) AS total_users,
  (SELECT COUNT(*) FROM applications WHERE deleted_at IS NULL) AS total_applications,
  (SELECT COUNT(*) FROM applications WHERE applied_at >= NOW() - INTERVAL '7 days') AS applications_this_week;

-- User dashboard view
CREATE VIEW user_job_summary AS
SELECT
  u.id AS user_id,
  (SELECT COUNT(*) FROM saved_jobs s WHERE s.user_id = u.id AND s.deleted_at IS NULL) AS saved_count,
  (SELECT COUNT(*) FROM applications a WHERE a.user_id = u.id AND a.deleted_at IS NULL) AS applied_count,
  (SELECT COUNT(*) FROM user_activity ua WHERE ua.user_id = u.id AND ua.action = 'view') AS viewed_count
FROM users u;
