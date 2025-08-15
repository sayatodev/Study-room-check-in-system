CREATE OR REPLACE FUNCTION GET_STATUS(_rfid text) RETURNS user_status LANGUAGE plpgsql as $$
DECLARE _last_op record_op;
BEGIN IF NOT EXISTS (
    SELECT rfid
    FROM "rfid-cards"
    WHERE rfid = _rfid
) THEN RETURN 'NULL';
END IF;
SELECT operation INTO _last_op
FROM records
WHERE rfid = _rfid
    AND operation != 'NO_OP'
ORDER BY timestamp DESC
LIMIT 1;
IF (
    _last_op = 'IN'
    OR _last_op = 'MAN_IN'
) THEN RETURN 'ACTIVE';
END IF;
RETURN 'INACTIVE';
END;
$$;