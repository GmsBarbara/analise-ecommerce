-- Nota do cliente conforme a entrega chega antes ou depois do prometido.
WITH bucketed AS (
    SELECT review_score,
           CASE
               WHEN days_vs_promise <= -15 THEN 1
               WHEN days_vs_promise <= -8  THEN 2
               WHEN days_vs_promise <= -1  THEN 3
               WHEN days_vs_promise <= 0   THEN 4
               WHEN days_vs_promise <= 3   THEN 5
               WHEN days_vs_promise <= 7   THEN 6
               ELSE 7
           END AS bucket
    FROM delivered_orders
    WHERE review_score IS NOT NULL
)
SELECT bucket,
       CASE bucket
           WHEN 1 THEN '15+ dias antes'
           WHEN 2 THEN '8 a 14 dias antes'
           WHEN 3 THEN '1 a 7 dias antes'
           WHEN 4 THEN 'No dia'
           WHEN 5 THEN '1 a 3 dias depois'
           WHEN 6 THEN '4 a 7 dias depois'
           ELSE '8+ dias depois'
       END                                              AS label,
       COUNT(*)                                         AS orders,
       ROUND(AVG(review_score), 2)                      AS average_review,
       ROUND(AVG(review_score <= 2) * 100, 1)           AS low_review_rate
FROM bucketed
GROUP BY bucket
ORDER BY bucket;
