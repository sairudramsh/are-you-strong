-- Add regional cuisine style, country, and state/region to fitness_assessments
alter table public.fitness_assessments
  add column if not exists cuisine_style text default 'indian',
  add column if not exists country text,
  add column if not exists state_region text;
