-- Evolução mensal. Os meses das pontas do dataset têm poucos pedidos e ficam de fora.
SELECT purchase_month                                AS month,
       COUNT(*)                                      AS orders,
       ROUND(SUM(items_value + freight_value), 2)    AS revenue,
       ROUND(AVG(delivery_days), 1)                  AS average_delivery_days,
       ROUND(AVG(days_vs_promise > 0) * 100, 1)      AS late_rate,
       ROUND(AVG(review_score), 2)                   AS average_review
FROM delivered_orders
WHERE purchase_month BETWEEN '2017-01' AND '2018-08'
GROUP BY purchase_month
ORDER BY purchase_month;
