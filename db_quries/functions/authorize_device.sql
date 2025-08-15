-- DROP FUNCTION authorize_device(text)
CREATE OR REPLACE FUNCTION authorize_device (_rfid text) RETURNS boolean LANGUAGE plpgsql AS $$ BEGIN IF NOT EXISTS (
        SELECT *
        FROM "rfid-cards" card
            LEFT JOIN teachers t ON card.pyccode = t.pyccode
            AND card.rfid = _rfid
        WHERE t.pyccode IS NOT NULL
    ) THEN RETURN FALSE;
END IF;
INSERT INTO "audit-log" (user_id, rfid, action)
SELECT t.pyccode,
    f_card.rfid,
    'AUTHORIZE_DEVICE'
FROM (
        SELECT *
        FROM "rfid-cards" card
        WHERE card.rfid = _rfid
    ) f_card
    LEFT JOIN teachers t ON f_card.pyccode = t.pyccode;
RETURN TRUE;
END;
$$;
-- SELECT authorize_device('9999999991') as a, authorize_device('1') as b