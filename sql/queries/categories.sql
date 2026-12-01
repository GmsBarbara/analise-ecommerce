-- Categorias com mais faturamento, com nota e atraso. Um pedido com itens de categorias
-- diferentes conta em cada uma delas.
WITH order_categories AS (
    SELECT DISTINCT oi.order_id, COALESCE(p.category, 'sem_categoria') AS category
    FROM order_items oi
    JOIN products p ON p.product_id = oi.product_id
),
category_revenue AS (
    SELECT COALESCE(p.category, 'sem_categoria') AS category,
           SUM(oi.price)                         AS revenue
    FROM order_items oi
    JOIN products p ON p.product_id = oi.product_id
    JOIN delivered_orders d ON d.order_id = oi.order_id
    GROUP BY 1
)
SELECT oc.category,
       COUNT(*)                                   AS orders,
       ROUND(cr.revenue, 2)                       AS revenue,
       ROUND(AVG(d.review_score), 2)              AS average_review,
       ROUND(AVG(d.days_vs_promise > 0) * 100, 1) AS late_rate
FROM order_categories oc
JOIN delivered_orders d ON d.order_id = oc.order_id
JOIN category_revenue cr ON cr.category = oc.category
GROUP BY oc.category
ORDER BY cr.revenue DESC
LIMIT 12;
