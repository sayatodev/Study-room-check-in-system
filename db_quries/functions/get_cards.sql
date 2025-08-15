CREATE OR REPLACE FUNCTION get_cards() RETURNS TABLE (rfid text, pyccode text, status user_status) LANGUAGE SQL AS $$
SELECT cards.rfid as rfid,
    cards.pyccode as pyccode,
    get_status(cards.rfid) as status
FROM "rfid-cards" cards $$;
SELECT get_cards()