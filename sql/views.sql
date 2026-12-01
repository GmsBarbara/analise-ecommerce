-- Uma linha por pedido entregue, já com os números que as análises usam.
CREATE VIEW delivered_orders AS
WITH items AS (
    SELECT order_id,
           SUM(price)   AS items_value,
           SUM(freight) AS freight_value,
           COUNT(*)     AS items
    FROM order_items
    GROUP BY order_id
),
order_reviews AS (
    -- Alguns pedidos têm mais de uma avaliação: vale a média.
    SELECT order_id, AVG(score) AS review_score
    FROM reviews
    GROUP BY order_id
)
SELECT o.order_id,
       c.state                                                         AS customer_state,
       o.purchased_at,
       strftime('%Y-%m', o.purchased_at)                               AS purchase_month,
       CAST(strftime('%w', o.purchased_at) AS INTEGER)                 AS purchase_weekday,
       CAST(strftime('%H', o.purchased_at) AS INTEGER)                 AS purchase_hour,
       julianday(o.delivered_customer_at) - julianday(o.purchased_at)  AS delivery_days,
       julianday(o.estimated_delivery_at) - julianday(o.purchased_at)  AS promised_days,
       -- O prazo prometido é uma data (meia-noite): entregar em qualquer hora desse dia ainda é no prazo.
       julianday(date(o.delivered_customer_at)) - julianday(date(o.estimated_delivery_at)) AS days_vs_promise,
       (julianday(o.approved_at) - julianday(o.purchased_at)) * 24     AS approval_hours,
       julianday(o.delivered_carrier_at) - julianday(o.approved_at)    AS seller_days,
       julianday(o.delivered_customer_at) - julianday(o.delivered_carrier_at) AS carrier_days,
       i.items_value,
       i.freight_value,
       i.items,
       r.review_score
FROM orders o
JOIN customers c ON c.customer_id = o.customer_id
JOIN items i ON i.order_id = o.order_id
LEFT JOIN order_reviews r ON r.order_id = o.order_id
WHERE o.status = 'delivered'
  AND o.delivered_customer_at IS NOT NULL
  -- Descarta registros inconsistentes (entrega antes da compra).
  AND o.delivered_customer_at >= o.purchased_at;
