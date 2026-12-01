-- Números gerais dos pedidos entregues.
SELECT COUNT(*)                                                   AS orders,
       ROUND(SUM(items_value + freight_value), 2)                 AS revenue,
       ROUND(AVG(items_value + freight_value), 2)                 AS average_ticket,
       ROUND(AVG(delivery_days), 1)                               AS average_delivery_days,
       ROUND(AVG(promised_days), 1)                               AS average_promised_days,
       ROUND(AVG(days_vs_promise > 0) * 100, 1)                   AS late_rate,
       ROUND(-AVG(days_vs_promise), 1)                            AS days_before_promise,
       ROUND(AVG(review_score), 2)                                AS average_review,
       ROUND(SUM(freight_value) * 100.0 / SUM(items_value + freight_value), 1) AS freight_share,
       MIN(date(purchased_at))                                    AS first_purchase,
       MAX(date(purchased_at))                                    AS last_purchase
FROM delivered_orders;
