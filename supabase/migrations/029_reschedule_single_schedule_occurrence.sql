-- Consente di spostare una singola occorrenza senza cambiare la ricorrenza.

alter table public.lessons
  add column schedule_overridden boolean not null default false,
  add constraint lessons_schedule_override_origin_valid check (
    not schedule_overridden
    or origin in ('course_schedule', 'enrollment_schedule')
  );

comment on column public.lessons.schedule_overridden is
  'Indica che questa singola occorrenza generata e stata spostata manualmente';

create or replace function private.guard_course_schedule_lesson_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.origin = 'course_schedule'
     and (
       not (select private.is_admin())
       or not new.schedule_overridden
       or old.course_id is distinct from new.course_id
       or old.student_id is distinct from new.student_id
       or old.enrollment_id is distinct from new.enrollment_id
       or old.lesson_type is distinct from new.lesson_type
       or old.status is distinct from new.status
       or old.origin is distinct from new.origin
       or old.occurrence_on is distinct from new.occurrence_on
     ) then
    raise exception
      'Questa lezione e collegata al corso: puoi spostare solo questa occorrenza'
      using errcode = '55000';
  end if;
  return new;
end;
$$;

drop trigger lessons_guard_course_schedule_update on public.lessons;
create trigger lessons_guard_course_schedule_update
before update of
  course_id,
  starts_at,
  ends_at,
  lesson_type,
  title,
  location,
  notes,
  origin,
  occurrence_on,
  schedule_overridden
on public.lessons
for each row execute function private.guard_course_schedule_lesson_update();

create or replace function private.guard_enrollment_schedule_lesson_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.origin = 'enrollment_schedule'
     and (
       not (select private.is_admin())
       or not new.schedule_overridden
       or old.course_id is distinct from new.course_id
       or old.student_id is distinct from new.student_id
       or old.enrollment_id is distinct from new.enrollment_id
       or old.lesson_type is distinct from new.lesson_type
       or old.status is distinct from new.status
       or old.origin is distinct from new.origin
       or old.occurrence_on is distinct from new.occurrence_on
     ) then
    raise exception
      'Questa lezione e collegata all''orario fisso: puoi spostare solo questa occorrenza'
      using errcode = '55000';
  end if;
  return new;
end;
$$;

drop trigger lessons_guard_enrollment_schedule_update on public.lessons;
create trigger lessons_guard_enrollment_schedule_update
before update of
  course_id,
  student_id,
  enrollment_id,
  starts_at,
  ends_at,
  lesson_type,
  title,
  location,
  notes,
  origin,
  occurrence_on,
  schedule_overridden
on public.lessons
for each row execute function private.guard_enrollment_schedule_lesson_update();

create or replace function private.preserve_overridden_schedule_occurrence()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.schedule_overridden
     and old.status = 'scheduled'
     and old.starts_at >= now() then
    return null;
  end if;
  return old;
end;
$$;

create trigger lessons_preserve_overridden_schedule_occurrence
before delete on public.lessons
for each row execute function private.preserve_overridden_schedule_occurrence();

create or replace function public.reschedule_lesson(
  p_lesson_id uuid,
  p_starts_at timestamptz,
  p_ends_at timestamptz,
  p_title text,
  p_location text,
  p_notes text
)
returns public.lessons
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_lesson public.lessons;
begin
  if not (select private.is_admin()) then
    raise exception 'Operazione riservata all''amministratore'
      using errcode = '42501';
  end if;

  if p_starts_at is null
     or p_ends_at is null
     or p_ends_at <= p_starts_at then
    raise exception 'Intervallo della lezione non valido'
      using errcode = '22023';
  end if;

  if exists (
    select 1
    from public.school_closures closure
    where closure.closure_date =
      (p_starts_at at time zone 'Europe/Rome')::date
  ) then
    raise exception 'La data scelta e una giornata di chiusura'
      using errcode = '23514';
  end if;

  select * into v_lesson
  from public.lessons
  where id = p_lesson_id
  for update;

  if not found then
    raise exception 'Lezione non trovata' using errcode = 'P0002';
  end if;

  if v_lesson.status <> 'scheduled' then
    raise exception 'Solo una lezione programmata può essere ripianificata'
      using errcode = '23514';
  end if;

  if v_lesson.lesson_type in ('makeup', 'recovery') then
    raise exception 'Le sessioni di recupero non possono essere ripianificate'
      using errcode = '23514';
  end if;

  if exists (
    select 1
    from public.attendance attendance
    where attendance.lesson_id = p_lesson_id
      and attendance.status <> 'pending'
  ) then
    raise exception
      'La lezione ha già presenze o assenze registrate'
      using errcode = '23514';
  end if;

  if exists (
    select 1
    from public.makeup_credits credit
    where credit.source_lesson_id = p_lesson_id
       or credit.used_lesson_id = p_lesson_id
  ) then
    raise exception
      'La lezione è collegata a crediti di recupero'
      using errcode = '23514';
  end if;

  update public.lessons
  set starts_at = p_starts_at,
      ends_at = p_ends_at,
      title = p_title,
      location = coalesce(p_location, ''),
      notes = coalesce(p_notes, ''),
      schedule_overridden = origin in (
        'course_schedule',
        'enrollment_schedule'
      )
  where id = p_lesson_id
  returning * into v_lesson;

  return v_lesson;
end;
$$;

revoke all on function private.preserve_overridden_schedule_occurrence() from public;
revoke all on function public.reschedule_lesson(
  uuid, timestamptz, timestamptz, text, text, text
) from public;
grant execute on function public.reschedule_lesson(
  uuid, timestamptz, timestamptz, text, text, text
) to authenticated;
