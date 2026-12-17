-- Deploy before redeem-code. Errors roll back both take_code and the grant.
create or replace function public.apply_access_code(p_code text, p_user uuid)
returns public.codes
language plpgsql security invoker set search_path = public as $$
declare
  e public.entitlements;
  c public.codes;
  base timestamptz;
begin
  select * into strict e from public.entitlements where user_id = p_user for update;
  c := public.take_code(p_code, p_user);
  if c.kind = 'discount' then
    update public.entitlements set discount_coupon = c.stripe_coupon, updated_at = now()
      where user_id = p_user;
  else
    if e.plan = 'pro' and e.source = 'stripe' and e.status <> 'ended'
       and (e.stripe_subscription is not null or e.ends_at is null or e.ends_at > now()) then
      raise exception 'Check your existing Pro subscription before applying free time. Your code has not been used.';
    end if;
    if e.plan = 'code' and e.status <> 'ended' and e.ends_at is null then
      raise exception 'You already have lifetime access. Your code has not been used.';
    end if;
    base := case when e.plan = 'code' and e.status <> 'ended' and e.ends_at > now()
                 then e.ends_at else now() end;
    update public.entitlements set plan = 'code', source = 'code:' || c.label,
      status = 'active', starts_at = now(), ends_at = base + interval '720 hours' * c.months,
      renews = null, price_label = null, updated_at = now() where user_id = p_user;
  end if;
  if not found then raise exception 'Could not apply access code.'; end if;
  return c;
end $$;
revoke all on function public.apply_access_code(text, uuid) from public, anon, authenticated;
grant execute on function public.apply_access_code(text, uuid) to service_role;
