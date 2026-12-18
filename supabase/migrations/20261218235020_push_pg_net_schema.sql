-- pg_net in schema extensions, not public (Supabase security advisor:
-- "Extension in Public"; 20261218235000_push.sql created it without a schema).
-- The connector asks a confirmation for a DROP, so the owner runs this file once
-- in Supabase Studio > SQL Editor (paste, Run). Safe to run twice. pg_net's
-- functions stay in schema net, where private.push_tick() calls net.http_post;
-- the cron job push-send needs no change.
drop extension if exists pg_net;
create extension pg_net with schema extensions;

-- Check: pg_net now in schema extensions, the push-send job still there.
select e.extname, n.nspname as schema from pg_extension e join pg_namespace n on n.oid = e.extnamespace
where e.extname = 'pg_net';
select jobname, schedule from cron.job where jobname like 'push-%';
