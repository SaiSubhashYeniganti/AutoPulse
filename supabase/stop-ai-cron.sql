-- Stop every scheduled job that can keep spending OpenAI credits.
--
-- Run this once in the Supabase SQL editor for the project. It is safe to
-- re-run: each unschedule only fires when the job exists.

select cron.unschedule('cars24-rss-ingest')
where exists (select 1 from cron.job where jobname = 'cars24-rss-ingest');

select cron.unschedule('cars24-daily-brief')
where exists (select 1 from cron.job where jobname = 'cars24-daily-brief');

select cron.unschedule('cars24-daily-brief-noon')
where exists (select 1 from cron.job where jobname = 'cars24-daily-brief-noon');

select cron.unschedule('cars24-daily-brief-evening')
where exists (select 1 from cron.job where jobname = 'cars24-daily-brief-evening');

select cron.unschedule('cars24-archive-clusters')
where exists (select 1 from cron.job where jobname = 'cars24-archive-clusters');

select cron.unschedule('cars24-competitor-summary')
where exists (select 1 from cron.job where jobname = 'cars24-competitor-summary');

-- Optional belt-and-suspenders after the site is frozen:
-- 1. Remove OPENAI_API_KEY from Supabase Edge Function secrets.
-- 2. Disable/remove the deployed Edge Functions if you no longer need them.
