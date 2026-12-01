-- Desempenho por estado do cliente, com a mediana do prazo calculada por funções de janela.
WITH ranked AS (
    SELECT customer_state,
           delivery_days,
           ROW_NUMBER() OVER (PARTITION BY customer_state ORDER BY delivery_days) AS position,
           COUNT(*)     OVER (PARTITION BY customer_state)                         AS total
    FROM delivered_orders
),
medians AS (
    SELECT customer_state, AVG(delivery_days) AS median_delivery_days
    FROM ranked
    -- Linha do meio (ou a média das duas do meio quando o total é par).
    WHERE position IN ((total + 1) / 2, (total + 2) / 2)
    GROUP BY customer_state
)
SELECT d.customer_state                                       AS state,
       COUNT(*)                                               AS orders,
       ROUND(m.median_delivery_days, 1)                       AS median_delivery_days,
       ROUND(AVG(d.delivery_days), 1)                         AS average_delivery_days,
       ROUND(AVG(d.days_vs_promise > 0) * 100, 1)             AS late_rate,
       ROUND(AVG(d.review_score), 2)                          AS average_review,
       ROUND(SUM(d.freight_value) * 100.0 / SUM(d.items_value), 1) AS freight_ratio
FROM delivered_orders d
JOIN medians m ON m.customer_state = d.customer_state
GROUP BY d.customer_state
ORDER BY median_delivery_days DESC;
