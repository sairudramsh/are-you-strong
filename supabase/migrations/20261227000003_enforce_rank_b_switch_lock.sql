-- Enforce owner rule directly inside Postgres select_character RPC:
-- First-time selection is always allowed.
-- Switching to a DIFFERENT character requires reaching Training Rank B (B, A, or S)
-- on the user's currently active character.

create or replace function public.select_character(p_slug text)
returns user_characters
language plpgsql
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_char_id uuid;
  v_existing public.user_characters;
  v_current_slug text;
  v_has_rank_b boolean := false;
  v_inserted public.user_characters;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  select id into v_char_id
  from public.characters
  where slug = p_slug and is_active = true
  limit 1;

  if v_char_id is null then
    raise exception 'Character not found: %', p_slug;
  end if;

  select * into v_existing
  from public.user_characters
  where user_id = v_user_id and is_active = true and character_id = v_char_id
  limit 1;

  if v_existing.id is not null then
    return v_existing;
  end if;

  -- Check if user already has an active character (switching vs first-time pick)
  select c.slug into v_current_slug
  from public.user_characters uc
  join public.characters c on c.id = uc.character_id
  where uc.user_id = v_user_id and uc.is_active = true
  limit 1;

  if v_current_slug is not null and v_current_slug <> p_slug then
    select exists (
      select 1
      from public.training_arcs
      where user_id = v_user_id
        and character_slug = v_current_slug
        and status in ('accepted', 'completed')
        and hunter_rank in ('B', 'A', 'S')
    ) into v_has_rank_b;

    if not v_has_rank_b then
      raise exception 'Character switching is locked until you reach Training Rank B with your current character.';
    end if;
  end if;

  update public.user_characters
  set is_active = false, ended_at = now()
  where user_id = v_user_id and is_active = true;

  insert into public.user_characters (user_id, character_id, is_active, selected_at)
  values (v_user_id, v_char_id, true, now())
  returning * into v_inserted;

  return v_inserted;
end;
$$;
