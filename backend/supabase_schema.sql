-- Supabase Postgres Schema for PrepXpert Migration
-- This schema mirrors the exact data structure used by the existing MongoDB/Express backend
-- to allow for a seamless 1:1 migration without rewriting frontend API payloads.

-- Enable UUID extension just in case required for future
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

--------------------------------------------------------
-- 1. COURSES TABLE
--------------------------------------------------------
CREATE TABLE IF NOT EXISTS courses (
    -- Using TEXT to allow direct insertion of existing MongoDB ObjectIds
    id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    subject_name TEXT NOT NULL,
    class TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

--------------------------------------------------------
-- 2. LESSONS (UNITS) TABLE
--------------------------------------------------------
CREATE TABLE IF NOT EXISTS lessons (
    id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    -- JSONB allows storing the nested arrays of topics and oneShots exactly as they were in Mongo
    -- Example topic: { id: "...", title: "...", youtubeId: "...", driveUrl: "..." }
    topics JSONB DEFAULT '[]'::jsonb,
    one_shots JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

--------------------------------------------------------
-- 3. STUDENTS TABLE
--------------------------------------------------------
CREATE TABLE IF NOT EXISTS students (
    id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    name TEXT NOT NULL,
    student_id TEXT NOT NULL UNIQUE,
    class TEXT NOT NULL,
    subjects JSONB DEFAULT '[]'::jsonb,
    monthly_fee NUMERIC NOT NULL,
    status TEXT DEFAULT 'Pending' CHECK (status IN ('Paid', 'Pending', 'Partial', 'Unassigned', '')),
    enrollment_status TEXT DEFAULT 'Active' CHECK (enrollment_status IN ('Active', 'Left', 'Completed')),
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
    
    -- Sub-document records
    payments JSONB DEFAULT '[]'::jsonb,
    attendance JSONB DEFAULT '{}'::jsonb,
    subject_batches JSONB DEFAULT '{}'::jsonb,
    subject_statuses JSONB DEFAULT '{}'::jsonb,
    subject_due_dates JSONB DEFAULT '{}'::jsonb,

    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

--------------------------------------------------------
-- 4. BATCHES TABLE
--------------------------------------------------------
CREATE TABLE IF NOT EXISTS batches (
    id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    time TEXT NOT NULL,
    days TEXT NOT NULL,
    class TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

--------------------------------------------------------
-- 5. SUBJECT FEES TABLE
--------------------------------------------------------
CREATE TABLE IF NOT EXISTS subject_fees (
    id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    name TEXT NOT NULL,
    classes TEXT,
    base_fee NUMERIC NOT NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

--------------------------------------------------------
-- END OF SCHEMA
--------------------------------------------------------
