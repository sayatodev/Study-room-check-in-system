select cron.schedule(
        'generate-usage-report',
        '0 19 * * *',
        $$
        SELECT generate_report();
$$
);