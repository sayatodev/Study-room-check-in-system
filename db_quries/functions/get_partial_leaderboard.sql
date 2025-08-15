-- DROP FUNCTION get_partial_leaderboard(timestamp, timestamp,int,int,text[], boolean);
CREATE OR REPLACE FUNCTION get_partial_leaderboard(from_time timestamp, to_time timestamp, from_idx int, to_idx int, filter_forms text[] DEFAULT ARRAY['1','2','3','4','5','6'], allow_carry_on boolean DEFAULT false)
RETURNS TABLE (pyccode text, cls text, clsnum smallint, ename text, usage_time bigint)
LANGUAGE sql
AS $$

SELECT
  userUsageMap.pyccode, s.cls, s.clsnum, s.ename, userUsageMap.usage_s
FROM
  students s
  RIGHT JOIN
  (
    SELECT 
      card.pyccode, SUM(cardUsageMap.usage_s) as usage_s
    FROM 

      "rfid-cards" card
      RIGHT JOIN
      (
        SELECT 
          rfid, 
          CAST(sum(extract(epoch from (out::timestamp - timestamp::timestamp))) AS bigint) AS usage_s
        FROM (
            SELECT records.*, lead(timestamp) OVER (PARTITION BY rfid ORDER BY timestamp) AS out
            FROM records
          ) records
        WHERE (operation = 'IN' OR operation = 'MAN_IN') AND out::timestamp IS NOT NULL
              AND timestamp::timestamp < to_time
              AND out::timestamp > from_time AND out::timestamp < to_time
              AND (allow_carry_on OR (timestamp::timestamp) > from_time)
        GROUP BY rfid
      ) cardUsageMap
      ON card.rfid = cardUsageMap.rfid

      GROUP BY card.pyccode
  ) userUsageMap
  ON userUsageMap.pyccode = s.pyccode AND s.schyear = 2023
  WHERE EXISTS (SELECT * FROM unnest(filter_forms) f WHERE s.cls ILIKE f||'%')

ORDER BY usage_s DESC
LIMIT CASE WHEN (to_idx >= 0) THEN to_idx - from_idx END 
OFFSET from_idx

$$;
SELECT get_partial_leaderboard(CAST('2024-04-26 04:37:18.571' AS timestamp),CAST (now() AS timestamp),0,-1);