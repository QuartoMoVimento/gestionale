create or replace function private.grant_teacher_cancellation_makeup_credits()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_student record;
  v_makeup_deadline date;
  v_expires_on date;
  v_reason text;
begin
  if not (select private.is_admin()) then
    raise exception 'Operazione riservata all''amministratore'
      using errcode = '42501';
  end if;

  select nullif(setting.value #>> '{}', '')::date
  into v_makeup_deadline
  from public.app_settings setting
  where setting.key = 'makeup_deadline';

  v_reason := concat_ws(
    ' · ',
    'Lezione annullata dall''insegnante',
    nullif(btrim(new.cancellation_reason), '')
  );

  for v_student in
    select
      student.id as student_id,
      enrollment.id as enrollment_id,
      enrollment.ends_on
    from public.students student
    left join lateral (
      select enrollment.id, enrollment.ends_on
      from public.enrollments enrollment
      where enrollment.student_id = student.id
        and enrollment.course_id = new.course_id
        and enrollment.is_active
        and enrollment.starts_on <=
          (new.starts_at at time zone 'Europe/Rome')::date
        and (
          enrollment.ends_on is null
          or enrollment.ends_on >=
            (new.starts_at at time zone 'Europe/Rome')::date
        )
      order by enrollment.starts_on desc, enrollment.created_at desc
      limit 1
    ) enrollment on true
    where student.is_active
      and (
        student.id = new.student_id
        or (new.student_id is null and enrollment.id is not null)
      )
  loop
    v_expires_on := least(
      v_student.ends_on,
      v_makeup_deadline,
      current_date + 180
    );

    insert into public.makeup_credits as existing_credit (
      student_id,
      enrollment_id,
      source_lesson_id,
      status,
      reason,
      expires_on
    )
    values (
      v_student.student_id,
      v_student.enrollment_id,
      new.id,
      'available',
      v_reason,
      v_expires_on
    )
    on conflict (student_id, source_lesson_id) do update
    set enrollment_id = coalesce(
          excluded.enrollment_id,
          existing_credit.enrollment_id
        ),
        status = case
          when existing_credit.status in ('scheduled', 'used')
            then existing_credit.status
          else 'available'
        end,
        used_lesson_id = case
          when existing_credit.status in ('scheduled', 'used')
            then existing_credit.used_lesson_id
          else null
        end,
        used_at = case
          when existing_credit.status in ('scheduled', 'used')
            then existing_credit.used_at
          else null
        end,
        reason = case
          when existing_credit.status in ('scheduled', 'used')
            then existing_credit.reason
          else excluded.reason
        end,
        expires_on = case
          when existing_credit.status in ('scheduled', 'used')
            then existing_credit.expires_on
          else excluded.expires_on
        end;
  end loop;

  return new;
end;
$$;

revoke all on function private.grant_teacher_cancellation_makeup_credits()
  from public, anon, authenticated;

create trigger lessons_grant_teacher_cancellation_makeup_credits
after update of status on public.lessons
for each row
when (
  old.status = 'scheduled'
  and new.status = 'cancelled_teacher'
  and new.lesson_type = 'regular'
)
execute function private.grant_teacher_cancellation_makeup_credits();

create or replace function public.update_lesson_status(
  p_lesson_id uuid,
  p_status text,
  p_cancellation_reason text default null
)
returns public.lessons
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_lesson public.lessons;
  v_reason text;
begin
  if not (select private.is_admin()) then
    raise exception 'Operazione riservata all''amministratore'
      using errcode = '42501';
  end if;

  if p_status not in (
    'scheduled',
    'completed',
    'cancelled_teacher',
    'cancelled_holiday',
    'cancelled_other'
  ) then
    raise exception 'Stato lezione non valido: %', coalesce(p_status, '(null)')
      using errcode = '22023';
  end if;

  select * into v_lesson
  from public.lessons
  where id = p_lesson_id
  for update;

  if not found then
    raise exception 'Lezione non trovata' using errcode = 'P0002';
  end if;

  if p_status = 'completed'
     and v_lesson.lesson_type in ('makeup', 'recovery') then
    if not exists (
      select 1
      from public.makeup_credits mc
      where mc.used_lesson_id = p_lesson_id
        and mc.status in ('scheduled', 'used')
    ) then
      raise exception
        'Un recupero senza allievi assegnati non può essere completato'
        using errcode = '23514';
    end if;

    if exists (
      select 1
      from public.makeup_credits mc
      where mc.used_lesson_id = p_lesson_id
        and mc.status in ('scheduled', 'used')
        and not exists (
          select 1
          from public.attendance a
          where a.lesson_id = p_lesson_id
            and a.student_id = mc.student_id
            and a.status in (
              'present',
              'absent_excused',
              'absent_unexcused'
            )
        )
    ) then
      raise exception
        'Registrare presenza o assenza per tutti gli allievi assegnati'
        using errcode = '23514';
    end if;
  end if;

  if p_status like 'cancelled_%' then
    v_reason := coalesce(
      nullif(btrim(p_cancellation_reason), ''),
      case p_status
        when 'cancelled_teacher' then 'Lezione annullata dall''insegnante'
        when 'cancelled_holiday' then 'Lezione annullata per festività'
        else 'Lezione annullata'
      end
    );

    if v_lesson.lesson_type in ('makeup', 'recovery') then
      update public.makeup_credits
      set status = case
            when expires_on is not null and expires_on < current_date
              then 'expired'
            else 'available'
          end,
          used_lesson_id = null,
          used_at = null,
          reason = concat_ws(
            ' · ',
            nullif(reason, ''),
            'Recupero assegnato annullato: ' || v_reason
          )
      where used_lesson_id = p_lesson_id
        and status = 'scheduled';
    end if;

    if v_lesson.lesson_type = 'regular'
       and p_status <> 'cancelled_teacher' then
      update public.makeup_credits
      set status = 'cancelled',
          used_lesson_id = null,
          used_at = null,
          reason = concat_ws(
            ' · ',
            nullif(reason, ''),
            'Lezione di origine annullata: ' || v_reason
          )
      where source_lesson_id = p_lesson_id
        and status not in ('used', 'cancelled');
    end if;
  else
    v_reason := null;
  end if;

  update public.lessons
  set status = p_status,
      cancellation_reason = v_reason
  where id = p_lesson_id
  returning * into v_lesson;

  return v_lesson;
end;
$$;

revoke all on function public.update_lesson_status(uuid, text, text)
  from public;
grant execute on function public.update_lesson_status(uuid, text, text)
  to authenticated;
