-- Elimina definitivamente soltanto appuntamenti individuali manuali ancora
-- modificabili: nessuna lezione generata, svolta o collegata a presenze/recuperi.

create or replace function public.admin_delete_manual_individual_lesson(
  p_lesson_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_lesson public.lessons;
begin
  if not (select private.is_admin()) then
    raise exception 'Operazione riservata all''amministratrice'
      using errcode = '42501';
  end if;

  select lesson.*
  into v_lesson
  from public.lessons lesson
  where lesson.id = p_lesson_id
  for update;

  if not found then
    raise exception 'Appuntamento non trovato'
      using errcode = 'P0002';
  end if;

  if v_lesson.origin <> 'manual'
     or v_lesson.student_id is null
     or v_lesson.status <> 'scheduled'
     or v_lesson.lesson_type in ('makeup', 'recovery') then
    raise exception 'Questa lezione individuale non può essere eliminata';
  end if;

  if v_lesson.starts_at < now()
     or exists (
       select 1
       from public.attendance attendance
       where attendance.lesson_id = v_lesson.id
         and attendance.status is distinct from 'pending'
     )
     or exists (
       select 1
       from public.makeup_credits credit
       where credit.source_lesson_id = v_lesson.id
          or credit.used_lesson_id = v_lesson.id
     ) then
    raise exception 'Questa lezione individuale non può essere eliminata';
  end if;

  delete from public.lessons
  where id = v_lesson.id;

  return jsonb_build_object(
    'deleted_lesson_id', v_lesson.id
  );
end;
$$;

revoke all on function public.admin_delete_manual_individual_lesson(uuid) from public, anon, authenticated;
grant execute on function public.admin_delete_manual_individual_lesson(uuid) to authenticated;
