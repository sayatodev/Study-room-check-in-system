ALTER DEFAULT PRIVILEGES REVOKE EXECUTE ON FUNCTIONS
FROM PUBLIC;
-- Choose which roles can execute functions
GRANT EXECUTE ON FUNCTION get_card TO service_role;
GRANT EXECUTE ON FUNCTION get_cards TO service_role;
GRANT EXECUTE ON FUNCTION get_current_users TO service_role;
GRANT EXECUTE ON FUNCTION get_status TO service_role;
GRANT EXECUTE ON FUNCTION insert_record TO service_role;