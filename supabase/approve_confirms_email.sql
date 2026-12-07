-- Approving a member also confirms their email, so they can log in even if the confirmation email went to junk.
create or replace function public.confirm_email_on_approve()
returns trigger language plpgsql security definer set search_path = public, auth as $$
begin
  if new.status = 'approved' and (old.status is distinct from 'approved') then
    update auth.users set email_confirmed_at = coalesce(email_confirmed_at, now()) where id = new.id;
  end if;
  return new;
end $$;
revoke execute on function public.confirm_email_on_approve() from public, anon, authenticated;
drop trigger if exists confirm_email_on_approve on public.profiles;
create trigger confirm_email_on_approve after update of status on public.profiles
  for each row execute function public.confirm_email_on_approve();
