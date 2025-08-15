CREATE OR REPLACE FUNCTION get_current_users() RETURNS TABLE (
        rfid text,
        pyccode text,
        cls text,
        clsnum int2,
        ename text
    ) LANGUAGE SQL AS $$
SELECT rec.rfid,
    ss.pyccode,
    ss.cls,
    ss.clsnum,
    ss.ename
FROM (
        SELECT rfid,
            operation
        FROM records
        WHERE timestamp IN (
                SELECT MAX(timestamp)
                FROM records
                GROUP BY rfid
            )
    ) rec
    JOIN "rfid-cards" cards ON rec.rfid = cards.rfid
    JOIN "students" ss ON cards.pyccode = ss.pyccode
    AND ss.schyear = 2023
WHERE operation = 'IN';
$$;
SELECT get_current_users()