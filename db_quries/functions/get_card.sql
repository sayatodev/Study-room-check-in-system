CREATE OR REPLACE FUNCTION get_card(_rfid text) RETURNS TABLE (rfid text, pyccode text, status user_status) LANGUAGE SQL AS $$
SELECT cards.rfid as rfid,
    cards.pyccode as pyccode,
    get_status(cards.rfid) as status
FROM "rfid-cards" cards
WHERE rfid = _rfid
LIMIT 1;
$$;
SELECT get_card('0009138055')