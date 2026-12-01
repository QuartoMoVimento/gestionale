begin;

create or replace function private.makeup_credit_deadline()
returns date
language sql
immutable
set search_path = ''
as $$
  select date '2027-04-30';
$$;

revoke all on function private.makeup_credit_deadline()
  from public, anon, authenticated;

create or replace function private.enforce_makeup_credit_deadline()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_target_date date;
  v_check_assignment boolean := false;
begin
  if new.status in ('available', 'proposed', 'scheduled', 'used', 'expired') then
    new.expires_on := private.makeup_credit_deadline();
  end if;

  if new.status = 'scheduled' and new.used_lesson_id is not null then
    if tg_op = 'INSERT' then
      v_check_assignment := true;
    else
      v_check_assignment :=
        old.status is distinct from 'scheduled'
        or old.used_lesson_id is distinct from new.used_lesson_id;
    end if;

    if v_check_assignment then
      select (lesson.starts_at at time zone 'Europe/Rome')::date
      into v_target_date
      from public.lessons lesson
      where lesson.id = new.used_lesson_id;

      if v_target_date > private.makeup_credit_deadline() then
        raise exception 'La data scelta supera la scadenza del recupero'
          using errcode = '23514';
      end if;
    end if;
  end if;

  return new;
end;
$$;

revoke all on function private.enforce_makeup_credit_deadline()
  from public, anon, authenticated;

create trigger makeup_credits_enforce_deadline
before insert or update of status, expires_on, used_lesson_id
on public.makeup_credits
for each row
execute function private.enforce_makeup_credit_deadline();

update public.makeup_credits
set expires_on = private.makeup_credit_deadline(),
    status = case
      when private.makeup_credit_deadline() < current_date then 'expired'
      when status = 'expired' then 'available'
      else status
    end
where status in ('available', 'proposed', 'expired');

delete from public.app_settings
where key = 'makeup_deadline';

commit;
