CREATE OR REPLACE FUNCTION GEN_DUMMIES() RETURNS VOID LANGUAGE plpgsql AS $$
DECLARE n smallint;
BEGIN FOR n IN 1..50 LOOP
INSERT INTO students (pyccode, cls, clsnum, ename, schyear)
values (
        'pyc' || (
            select (array ['18', '19', '20']) [floor(random() * 3 + 1)]
        ) || floor(random() * 5 + 4) || floor(random() * 9) || floor(random() * 9),
        floor(random() * 4 + 1) || (array ['F', 'G', 'H']) [floor(random() * 3 + 1)],
        CAST(
            CAST(floor(random() * 4) AS text) || CAST(floor(random() * 10) AS text) AS smallINT
        ),
        (
            select (
                    array ['DONG CUI FEN', 'FU YONGRUI', 'WEI JIN HAI', 'QIN SHAO QING', 'LIANG ZE DONG', 'XIAO WEI SHENG', 'XIONG MING XIA', 'LUO XUEQIN', 'TAN HUILING', 'ZHAO HUAN']
                ) [floor(random() * 10 + 1)]
        ),
        2023
    );
END LOOP;
END;
$$;
select GEN_DUMMIES();