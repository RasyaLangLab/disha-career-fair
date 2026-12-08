-- Run this in your Supabase SQL editor (idempotent)

create table if not exists disha_registrations (
  id              uuid primary key default gen_random_uuid(),
  reg_id          text unique not null,
  created_at      timestamptz default now(),

  -- Section 1: Student Details
  full_name       text not null,
  dob             text,
  age             text,
  mobile          text,
  alt_mobile      text,
  email           text,
  city            text,
  school_name     text,

  -- Section 2: Academic Profile
  current_class   text,
  board           text,
  stream          text,
  subjects        text,          -- not collected by current form; retained for legacy rows
  last_result_pct text,
  expected_pct    text,
  english_test    text,          -- not collected by current form; retained for legacy rows
  intake          text,

  -- Section 3: Study Interest
  course_interest text,
  career_goal     text,

  -- Section 4: Destination, Budget & Funding
  destinations    text[],
  budget          text,
  funding         text,

  -- Section 5: Parent & Consent
  parent_attending  text,
  parent_name       text,
  parent_mobile     text,
  parent_profession text,
  family_income     text
);

-- Run these if the table already exists and is missing the two new columns:
-- alter table disha_registrations add column if not exists parent_profession text;
-- alter table disha_registrations add column if not exists family_income text;

alter table disha_registrations enable row level security;

create policy "Anyone can insert"
  on disha_registrations for insert
  with check (true);

create policy "Service role can read"
  on disha_registrations for select
  using (auth.role() = 'service_role');
