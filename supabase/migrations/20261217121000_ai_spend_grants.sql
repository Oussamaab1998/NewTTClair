-- This project gives new tables no rights by default: grant them explicitly.
-- The function (service role) reads and writes; a signed-in user may only
-- read ai_spend, and row-level security limits him to his own rows.
grant select, insert, update on public.ai_spend to service_role;
grant select, insert, update on public.ai_spend_total to service_role;
grant select on public.ai_spend to authenticated;
