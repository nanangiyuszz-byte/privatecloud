
drop view if exists public.leaderboard;

create view public.leaderboard
with (security_invoker = true) as
select
  p.id,
  p.full_name,
  p.email,
  p.avatar_url,
  coalesce(sum(f.size_bytes), 0)::bigint as total_bytes,
  count(f.id)::int as file_count
from public.profiles p
left join public.files f on f.user_id = p.id
group by p.id, p.full_name, p.email, p.avatar_url;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin new.updated_at = now(); return new; end;
$$;
