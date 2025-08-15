-- DROP FUNCTION get_partial_leaderboard(text,text,int,int,text[]);
CREATE OR REPLACE FUNCTION get_leaderboard(from_idx int, to_idx int, filter_forms text[] DEFAULT ARRAY['1','2','3','4','5','6'])
RETURNS TABLE (pyccode text, cls text, clsnum smallint, ename text, usage_time bigint)
LANGUAGE plpgsql
AS $$
DECLARE
  last_report timestamp;
  items record;
BEGIN  
  SELECT CAST(ref_time as timestamp) INTO last_report FROM "report-generation-log" ORDER BY generated_at DESC LIMIT 1;
  RAISE LOG 'last_report at %', last_report;
  CREATE TEMP TABLE partial_lb ON COMMIT DROP AS 
  SELECT plb.pyccode as pyccode, plb.usage_time
  FROM get_partial_leaderboard(last_report, CAST(now() AS timestamp), 0, -1, filter_forms, true) plb;

  CREATE TEMP TABLE carried_records ON COMMIT DROP AS
  SELECT 
    card.pyccode AS pyccode, SUM(cardUsageMapRecord.usage_time) AS usage_time
  FROM 

    "carry-forward-records" cardUsageMapRecord
    JOIN
    "rfid-cards" card
    ON card.rfid = cardUsageMapRecord.rfid

    GROUP BY card.pyccode;

  FOR items IN SELECT * FROM partial_lb LOOP
      RAISE LOG '[plb] pyc: %, usage: %', quote_ident(CAST(items.pyccode AS text)), quote_ident(CAST(items.usage_time AS text));
  END LOOP;
  -- FOR items IN SELECT * FROM carried_records LOOP
  --     RAISE LOG '[crc] pyc: %, usage: %', quote_ident(CAST(items.pyccode AS text)), quote_ident(CAST(items.usage_time AS text));
  -- END LOOP;

  RETURN QUERY 
  SELECT s.pyccode, s.cls, s.clsnum, s.ename, CAST(newUserUsageMap.usage_time AS bigint)
  FROM
  students s 
  RIGHT JOIN
  (
    SELECT grouped.pyccode, sum(grouped.usage_time) AS usage_time FROM
    (
      SELECT * FROM partial_lb
      UNION ALL 
      SELECT * FROM carried_records
    ) grouped
    GROUP BY grouped.pyccode
  ) newUserUsageMap
  ON s.pyccode = newUserUsageMap.pyccode
  
  ORDER BY usage_time DESC
  LIMIT CASE WHEN (to_idx >= 0) THEN to_idx - from_idx END 
  OFFSET from_idx;



END;
$$;
SELECT get_leaderboard(0, -1)   