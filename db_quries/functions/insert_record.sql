-- DROP FUNCTION insert_record(text, timestamp, record_op);
CREATE OR REPLACE FUNCTION insert_record(
        _rfid text,
        _timestamp timestamp,
        _operation record_op
    ) RETURNS TABLE (
        rfid text,
        pyccode text,
        cls text,
        clsnum int2,
        ename text,
        status user_status,
        duration numeric
    ) LANGUAGE plpgsql AS $$ BEGIN IF NOT EXISTS (
        SELECT get_card(_rfid)
    ) THEN RAISE EXCEPTION 'E_NO_SUCH_CARD';
END IF;
IF NOT EXISTS (
    SELECT *
    FROM (
            SELECT *
            FROM "rfid-cards" cards
            WHERE cards.rfid = _rfid
        ) filtered
        JOIN "students" ss ON filtered.pyccode = ss.pyccode
        AND ss.schyear = 2023
) THEN RAISE EXCEPTION 'E_NO_USER_WITH_CARD';
END IF;
INSERT INTO records (rfid, timestamp, operation)
VALUES (_rfid, _timestamp, _operation);
RETURN QUERY
SELECT filtered.rfid,
    filtered.pyccode,
    ss.cls,
    ss.clsnum,
    ss.ename,
    get_status(filtered.rfid) as status,
    extract(
        'epoch'
        from (_timestamp - last_timestamp)
    ) as duration
FROM (
        SELECT *
        FROM "rfid-cards" cards
        WHERE cards.rfid = _rfid
    ) filtered
    LEFT JOIN (
        SELECT records.rfid,
            MAX(records.timestamp) as last_timestamp
        FROM records
        WHERE (
                (
                    _operation = 'OUT'
                    or _operation = 'MAN_OUT'
                )
                AND (
                    records.operation = 'IN'
                    or records.operation = 'MAN_IN'
                )
                OR (
                    _operation = 'IN'
                    or _operation = 'MAN_IN'
                )
                AND (
                    records.operation = 'OUT'
                    or records.operation = 'MAN_OUT'
                )
            )
        GROUP BY records.rfid
    ) rec1 ON rec1.rfid = _rfid
    JOIN "students" ss ON filtered.pyccode = ss.pyccode
    AND ss.schyear = 2023;
END;
$$;