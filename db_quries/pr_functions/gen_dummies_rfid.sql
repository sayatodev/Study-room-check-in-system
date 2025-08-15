CREATE OR REPLACE FUNCTION GEN_DUMMIES_RFID() RETURNS VOID LANGUAGE plpgsql AS $$
DECLARE n text;
arr text [] := array ['pyc20901','pyc20902','pyc20903','pyc20904','pyc20905','pyc19824','pyc19582','pyc20735','pyc19526','pyc19551','pyc18632','pyc20808','pyc20454','pyc18546','pyc19858','pyc20752','pyc18451','pyc20500','pyc18625','pyc19824','pyc18583','pyc20511','pyc20553','pyc18570','pyc19688','pyc20434','pyc18488','pyc19651','pyc18561','pyc19653','pyc19507','pyc20434','pyc20478','pyc20735','pyc19515','pyc19861','pyc19585','pyc19477','pyc19501','pyc20616','pyc20630','pyc20861','pyc19525','pyc18536','pyc19505','pyc18678','pyc20535','pyc20604','pyc20674','pyc20442','pyc19608','pyc19662','pyc20755','pyc18676','pyc20635'];
BEGIN FOREACH n IN ARRAY arr LOOP
INSERT INTO "rfid-cards" (rfid, pyccode)
VALUES (
    CAST(
      1000000000 + floor(random() * 9000000000) AS bigint
    ),
    n
  );
END LOOP;
END;
$$;
select GEN_DUMMIES_RFID();
select rfid
from "rfid-cards";