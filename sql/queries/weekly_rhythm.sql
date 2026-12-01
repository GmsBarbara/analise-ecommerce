-- Quando as pessoas compram: dia da semana (0 = domingo) e hora.
SELECT purchase_weekday AS weekday,
       purchase_hour    AS hour,
       COUNT(*)         AS orders
FROM delivered_orders
GROUP BY purchase_weekday, purchase_hour
ORDER BY purchase_weekday, purchase_hour;
