-- Phase 3.1: Add multi-select goals, home equipment details, and body tendency columns

alter table public.fitness_assessments
  add column if not exists home_equipment_details text[] not null default '{}',
  add column if not exists goals text[] not null default '{}',
  add column if not exists body_tendency text check (
    body_tendency is null or body_tendency in ('hard_gainer', 'easy_gainer', 'fluctuating')
  );
