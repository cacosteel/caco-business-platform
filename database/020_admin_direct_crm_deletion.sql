begin;

create function public.admin_delete_crm_record(record_type text, record_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if private.is_admin() is not true then
    raise exception 'Only administrators can delete records' using errcode = '42501';
  end if;

  case record_type
    when 'company' then
      update public.companies
      set deleted_at = now(), deleted_by = auth.uid()
      where id = record_id and deleted_at is null;
    when 'contact' then
      update public.company_contacts
      set deleted_at = now(), deleted_by = auth.uid()
      where id = record_id and deleted_at is null;
    else
      raise exception 'Unsupported record type' using errcode = '22023';
  end case;
end;
$$;

revoke all on function public.admin_delete_crm_record(text, uuid) from public, anon;
grant execute on function public.admin_delete_crm_record(text, uuid) to authenticated;

commit;
