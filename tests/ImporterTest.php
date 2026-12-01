<?php

declare(strict_types=1);

namespace Tests;

use App\Importer;

final class ImporterTest extends PipelineTestCase
{
    public function testImportaTodasAsTabelasEIgnoraAvaliacaoRepetida(): void
    {
        self::assertSame([
            'customers' => 4,
            'sellers' => 1,
            'products' => 3,
            'orders' => 4,
            'order_items' => 5,
            'payments' => 4,
            'reviews' => 4,
        ], $this->counts);
        self::assertSame(3, (int) $this->pdo->query('SELECT COUNT(*) FROM reviews')->fetchColumn());
    }

    public function testTextoVazioViraNullEDataSemHoraGanhaMeiaNoite(): void
    {
        $order = $this->pdo->query("SELECT * FROM orders WHERE order_id = 'o3'")->fetch();
        self::assertNull($order['approved_at']);
        self::assertNull($order['delivered_customer_at']);

        $estimated = $this->pdo->query("SELECT estimated_delivery_at FROM orders WHERE order_id = 'o2'")->fetchColumn();
        self::assertSame('2018-02-20 00:00:00', $estimated);

        $product = $this->pdo->query("SELECT category, weight_g FROM products WHERE product_id = 'p3'")->fetch();
        self::assertSame(['category' => null, 'weight_g' => null], $product);
    }

    public function testConverteTipos(): void
    {
        self::assertSame(3, Importer::cast(' 3 ', 'int'));
        self::assertSame(19.9, Importer::cast('19.90', 'float'));
        self::assertNull(Importer::cast('', 'float'));
        self::assertSame('2018-01-01 10:00:00', Importer::cast('2018-01-01 10:00:00', 'datetime'));
    }

    public function testRecusaDataEmFormatoDesconhecido(): void
    {
        $this->expectException(\UnexpectedValueException::class);
        Importer::cast('01/02/2018', 'datetime');
    }
}
