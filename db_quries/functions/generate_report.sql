CREATE OR REPLACE FUNCTION GENERATE_REPORT() RETURNS VOID LANGUAGE plpgsql AS $$
DECLARE gen_start timestamp with time zone;
ref timestamp with time zone;
BEGIN
SELECT now() INTO gen_start;
SELECT max(rec.timestamp) INTO ref
FROM records rec
WHERE rec.timestamp <= gen_start;
TRUNCATE TABLE "carry-forward-records";
INSERT INTO "carry-forward-records" (rfid, usage_time)
SELECT rfid,
    sum(
        extract(
            epoch
            from ("out"::timestamp - timestamp::timestamp)
        )
    ) AS decimal_s
FROM (
        SELECT records.*,
            lead(timestamp) OVER (
                PARTITION BY rfid
                ORDER BY timestamp
            ) AS out
        FROM records
    ) records
WHERE (
        operation = 'IN'
        OR operation = 'MAN_IN'
    )
    AND "out" IS NOT NULL
    AND timestamp IS NOT NULL
GROUP BY rfid;
INSERT INTO "report-generation-log" (ref_time, generated_at)
values (ref, gen_start);
END;
$$