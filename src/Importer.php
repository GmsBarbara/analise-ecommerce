<?php

declare(strict_types=1);

namespace App;

use PDO;

/**
 * Carrega os CSVs da Olist nas tabelas do esquema, convertendo tipos e
 * trocando texto vazio por NULL.
 */
final class Importer
{
    /**
     * Arquivo => [tabela, [coluna da tabela => [coluna do CSV, tipo]]].
     *
     * @var array<string, array{0: string, 1: array<string, array{0: string, 1: string}>}>
     */
    private const SOURCES = [
        'olist_customers_dataset' => ['customers', [
            'customer_id' => ['customer_id', 'text'],
            'customer_unique_id' => ['customer_unique_id', 'text'],
            'zip_code_prefix' => ['customer_zip_code_prefix', 'text'],
            'city' => ['customer_city', 'text'],
            'state' => ['customer_state', 'text'],
        ]],
        'olist_sellers_dataset' => ['sellers', [
            'seller_id' => ['seller_id', 'text'],
            'zip_code_prefix' => ['seller_zip_code_prefix', 'text'],
            'city' => ['seller_city', 'text'],
            'state' => ['seller_state', 'text'],
        ]],
        'olist_products_dataset' => ['products', [
            'product_id' => ['product_id', 'text'],
            'category' => ['product_category_name', 'text'],
            'weight_g' => ['product_weight_g', 'int'],
            'length_cm' => ['product_length_cm', 'int'],
            'height_cm' => ['product_height_cm', 'int'],
            'width_cm' => ['product_width_cm', 'int'],
        ]],
        'olist_orders_dataset' => ['orders', [
            'order_id' => ['order_id', 'text'],
            'customer_id' => ['customer_id', 'text'],
            'status' => ['order_status', 'text'],
            'purchased_at' => ['order_purchase_timestamp', 'datetime'],
            'approved_at' => ['order_approved_at', 'datetime'],
            'delivered_carrier_at' => ['order_delivered_carrier_date', 'datetime'],
            'delivered_customer_at' => ['order_delivered_customer_date', 'datetime'],
            'estimated_delivery_at' => ['order_estimated_delivery_date', 'datetime'],
        ]],
        'olist_order_items_dataset' => ['order_items', [
            'order_id' => ['order_id', 'text'],
            'item_number' => ['order_item_id', 'int'],
            'product_id' => ['product_id', 'text'],
            'seller_id' => ['seller_id', 'text'],
            'shipping_limit_at' => ['shipping_limit_date', 'datetime'],
            'price' => ['price', 'float'],
            'freight' => ['freight_value', 'float'],
        ]],
        'olist_order_payments_dataset' => ['payments', [
            'order_id' => ['order_id', 'text'],
            'sequential' => ['payment_sequential', 'int'],
            'type' => ['payment_type', 'text'],
            'installments' => ['payment_installments', 'int'],
            'value' => ['payment_value', 'float'],
        ]],
        'olist_order_reviews_dataset' => ['reviews', [
            'review_id' => ['review_id', 'text'],
            'order_id' => ['order_id', 'text'],
            'score' => ['review_score', 'int'],
            'created_at' => ['review_creation_date', 'datetime'],
            'answered_at' => ['review_answer_timestamp', 'datetime'],
        ]],
    ];

    private const BATCH = 5_000;

    public function __construct(private readonly PDO $pdo)
    {
    }

    /**
     * Importa todos os arquivos encontrados em $dir (.csv ou .csv.gz).
     *
     * @return array<string, int> linhas importadas por tabela
     */
    public function importAll(string $dir, ?callable $onTable = null): array
    {
        $counts = [];
        foreach (self::SOURCES as $name => [$table, $columns]) {
            $file = $this->find($dir, $name);
            $started = hrtime(true);
            $counts[$table] = $this->import($file, $table, $columns);
            if ($onTable !== null) {
                $onTable($table, $counts[$table], (hrtime(true) - $started) / 1e9);
            }
        }

        return $counts;
    }

    /**
     * @param array<string, array{0: string, 1: string}> $columns
     */
    private function import(string $file, string $table, array $columns): int
    {
        $names = array_keys($columns);
        $placeholders = implode(', ', array_fill(0, count($names), '?'));
        // INSERT OR IGNORE: o dataset tem algumas avaliações repetidas para o mesmo pedido.
        $statement = $this->pdo->prepare(
            "INSERT OR IGNORE INTO {$table} (" . implode(', ', $names) . ") VALUES ({$placeholders})",
        );

        $count = 0;
        $this->pdo->beginTransaction();
        try {
            foreach (CsvReader::rows($file) as $row) {
                $values = [];
                foreach ($columns as [$source, $type]) {
                    if (!array_key_exists($source, $row)) {
                        throw new \UnexpectedValueException("{$file}: falta a coluna {$source}.");
                    }
                    $values[] = self::cast($row[$source], $type);
                }
                $statement->execute($values);
                if (++$count % self::BATCH === 0) {
                    $this->pdo->commit();
                    $this->pdo->beginTransaction();
                }
            }
            $this->pdo->commit();
        } catch (\Throwable $error) {
            $this->pdo->rollBack();
            throw $error;
        }

        return $count;
    }

    public static function cast(string $value, string $type): int|float|string|null
    {
        $value = trim($value);
        if ($value === '') {
            return null;
        }

        return match ($type) {
            'int' => (int) $value,
            'float' => (float) $value,
            'datetime' => self::datetime($value),
            default => $value,
        };
    }

    /** Normaliza para "AAAA-MM-DD HH:MM:SS"; datas sem hora ganham meia-noite. */
    private static function datetime(string $value): string
    {
        if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $value) === 1) {
            return "{$value} 00:00:00";
        }
        if (preg_match('/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/', $value) !== 1) {
            throw new \UnexpectedValueException("Data em formato inesperado: {$value}");
        }

        return $value;
    }

    private function find(string $dir, string $name): string
    {
        foreach (["{$dir}/{$name}.csv", "{$dir}/{$name}.csv.gz"] as $candidate) {
            if (is_file($candidate)) {
                return $candidate;
            }
        }
        throw new \RuntimeException("Arquivo {$name}.csv(.gz) não encontrado em {$dir}.");
    }
}
