-- Run this in Supabase SQL Editor

create table registrations (
  id uuid primary key default gen_random_uuid(),
  registration_id text unique not null,
  created_at timestamptz default now(),

  -- Section 1: Student Details
  student_full_name text not null,
  student_date_of_birth text,
  student_age text,
  student_mobile_number text not null,
  student_alternate_mobile text,
  student_email text not null,
  student_school_name text not null,
  student_city text not null,
  student_current_class text not null,
  student_board text not null,

  -- Section 2: Academic Profile
  student_stream text,
  student_subjects text,
  student_half_yearly_percentage text,
  student_expected_percentage text,
  student_english_test_status text,
  student_preferred_intake text,

  -- Section 3: Study Interest
  student_course_interest text,
  student_career_goal text,

  -- Section 4: Destination, Budget & Funding
  student_preferred_country text,
  student_annual_budget text,
  student_funding_plan text,
  parent_attending text,
  parent_name text,
  parent_mobile text,

  -- Section 5: Consent
  counseling_consent boolean default false,
  marketing_consent boolean default false
);

-- Enable Row Level Security
alter table registrations enable row level security;

-- Allow public inserts (form submissions)
create policy "Allow public insert" on registrations
  for insert with check (true);

-- Only service role can read (for admin page)
create policy "Service role read" on registrations
  for select using (auth.role() = 'service_role');
