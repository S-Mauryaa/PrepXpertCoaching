CREATE TABLE IF NOT EXISTS students (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  class TEXT NOT NULL,
  subjects TEXT NOT NULL DEFAULT '[]',
  monthly_fee REAL NOT NULL,
  status TEXT NOT NULL DEFAULT 'Pending',
  enrollment_status TEXT NOT NULL DEFAULT 'Active',
  due_date TEXT NOT NULL,
  photo_url TEXT,
  gender TEXT,
  dob TEXT,
  admission_date TEXT NOT NULL,
  stream TEXT,
  mobile TEXT,
  parent_name TEXT,
  parent_mobile TEXT,
  address TEXT,
  subject_batches TEXT NOT NULL DEFAULT '{}',
  subject_statuses TEXT NOT NULL DEFAULT '{}',
  subject_due_dates TEXT NOT NULL DEFAULT '{}',
  month_joined TEXT,
  attendance TEXT NOT NULL DEFAULT '{}',
  payments TEXT NOT NULL DEFAULT '[]',
  created_at TEXT,
  updated_at TEXT
);

CREATE TABLE IF NOT EXISTS batches (
  id TEXT PRIMARY KEY,
  time TEXT NOT NULL,
  days TEXT NOT NULL,
  class TEXT,
  created_at TEXT,
  updated_at TEXT
);

CREATE TABLE IF NOT EXISTS subject_fees (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  classes TEXT NOT NULL,
  base_fee REAL NOT NULL,
  created_at TEXT,
  updated_at TEXT
);

CREATE TABLE IF NOT EXISTS courses (
  id TEXT PRIMARY KEY,
  subject_name TEXT NOT NULL,
  class TEXT NOT NULL,
  description TEXT,
  thumbnail_url TEXT,
  created_at TEXT,
  updated_at TEXT
);

CREATE TABLE IF NOT EXISTS lessons (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  topics TEXT NOT NULL DEFAULT '[]',
  one_shots TEXT NOT NULL DEFAULT '[]',
  created_at TEXT,
  updated_at TEXT
);

CREATE TABLE IF NOT EXISTS settings (
  id TEXT PRIMARY KEY,
  bank_name TEXT NOT NULL DEFAULT '',
  account_number TEXT NOT NULL DEFAULT '',
  ifsc_code TEXT NOT NULL DEFAULT '',
  upi_id TEXT NOT NULL DEFAULT '',
  upi_number TEXT NOT NULL DEFAULT '',
  upi_qr_code TEXT NOT NULL DEFAULT '',
  signature_name TEXT NOT NULL DEFAULT '',
  signature_designation TEXT NOT NULL DEFAULT '',
  email_js_config TEXT NOT NULL DEFAULT '{}',
  disqus_shortname TEXT NOT NULL DEFAULT '',
  created_at TEXT,
  updated_at TEXT
);
