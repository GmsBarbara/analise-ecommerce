-- Esquema do dataset público de e-commerce da Olist (2016–2018).
-- Datas ficam em TEXT no formato ISO (AAAA-MM-DD HH:MM:SS), que o SQLite compara e calcula com julianday().

CREATE TABLE customers (
    customer_id        TEXT PRIMARY KEY,
    customer_unique_id TEXT NOT NULL,
    zip_code_prefix    TEXT,
    city               TEXT,
    state              TEXT NOT NULL
);

CREATE TABLE sellers (
    seller_id       TEXT PRIMARY KEY,
    zip_code_prefix TEXT,
    city            TEXT,
    state           TEXT NOT NULL
);

CREATE TABLE products (
    product_id    TEXT PRIMARY KEY,
    category      TEXT,
    weight_g      INTEGER,
    length_cm     INTEGER,
    height_cm     INTEGER,
    width_cm      INTEGER
);

CREATE TABLE orders (
    order_id                      TEXT PRIMARY KEY,
    customer_id                   TEXT NOT NULL REFERENCES customers (customer_id),
    status                        TEXT NOT NULL,
    purchased_at                  TEXT NOT NULL,
    approved_at                   TEXT,
    delivered_carrier_at          TEXT,
    delivered_customer_at         TEXT,
    estimated_delivery_at         TEXT NOT NULL
);

CREATE TABLE order_items (
    order_id         TEXT NOT NULL REFERENCES orders (order_id),
    item_number      INTEGER NOT NULL,
    product_id       TEXT NOT NULL REFERENCES products (product_id),
    seller_id        TEXT NOT NULL REFERENCES sellers (seller_id),
    shipping_limit_at TEXT,
    price            REAL NOT NULL,
    freight          REAL NOT NULL,
    PRIMARY KEY (order_id, item_number)
);

CREATE TABLE payments (
    order_id      TEXT NOT NULL REFERENCES orders (order_id),
    sequential    INTEGER NOT NULL,
    type          TEXT NOT NULL,
    installments  INTEGER,
    value         REAL NOT NULL,
    PRIMARY KEY (order_id, sequential)
);

-- O mesmo review_id aparece em mais de um pedido no dataset original, por isso a chave é composta.
CREATE TABLE reviews (
    review_id   TEXT NOT NULL,
    order_id    TEXT NOT NULL REFERENCES orders (order_id),
    score       INTEGER NOT NULL CHECK (score BETWEEN 1 AND 5),
    created_at  TEXT,
    answered_at TEXT,
    PRIMARY KEY (review_id, order_id)
);

CREATE INDEX idx_orders_customer ON orders (customer_id);
CREATE INDEX idx_orders_status ON orders (status);
CREATE INDEX idx_items_product ON order_items (product_id);
CREATE INDEX idx_items_seller ON order_items (seller_id);
CREATE INDEX idx_reviews_order ON reviews (order_id);
