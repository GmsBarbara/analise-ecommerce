-- Onde o tempo é gasto: aprovação, vendedor (até a transportadora) e transporte.
SELECT CASE WHEN days_vs_promise > 0 THEN 'late' ELSE 'on_time' END AS group_name,
       COUNT(*)                                     AS orders,
       ROUND(AVG(approval_hours) / 24, 1)           AS approval_days,
       ROUND(AVG(seller_days), 1)                   AS seller_days,
       ROUND(AVG(carrier_days), 1)                  AS carrier_days,
       ROUND(AVG(delivery_days), 1)                 AS total_days
FROM delivered_orders
WHERE approval_hours >= 0 AND seller_days >= 0 AND carrier_days >= 0
GROUP BY group_name
ORDER BY group_name DESC;
