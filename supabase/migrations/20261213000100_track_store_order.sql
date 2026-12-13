-- Public order tracking with a two-factor lookup: order number + matching phone.
-- Returns only non-sensitive order summary fields; never exposes customer address or notes.
create or replace function public.track_store_order(p_order_number text, p_phone text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_result jsonb;
  v_order text := upper(trim(coalesce(p_order_number, '')));
  v_phone text := regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g');
begin
  if v_order = '' or length(v_phone) < 7 then
    return null;
  end if;

  select jsonb_build_object(
    'order_number', o.order_number,
    'status', o.status,
    'created_at', o.created_at,
    'total', o.total,
    'currency', o.currency
  )
  into v_result
  from public.orders o
  where upper(trim(o.order_number)) = v_order
    and regexp_replace(coalesce(o.phone, ''), '[^0-9]', '', 'g') = v_phone
  limit 1;

  return v_result;
end;
$$;

revoke all on function public.track_store_order(text, text) from public;
grant execute on function public.track_store_order(text, text) to anon, authenticated;
