<?php

declare(strict_types=1);

namespace Tests;

use App\Report;

final class QueriesTest extends PipelineTestCase
{
    public function testViewConsideraSoPedidosEntreguesECalculaPrazos(): void
    {
        $rows = $this->pdo->query('SELECT * FROM delivered_orders ORDER BY order_id')->fetchAll();

        self::assertSame(['o1', 'o2', 'o4'], array_column($rows, 'order_id'));
        [$o1, $o2, $o4] = $rows;
        self::assertEqualsWithDelta(7.25, $o1['delivery_days'], 0.001);
        self::assertEqualsWithDelta(-12.0, $o1['days_vs_promise'], 0.001);
        self::assertEqualsWithDelta(5.0, $o2['days_vs_promise'], 0.001);
        // Entregue às 18h do dia prometido continua no prazo.
        self::assertEqualsWithDelta(0.0, $o4['days_vs_promise'], 0.001);
        self::assertEqualsWithDelta(80.0, $o2['items_value'], 0.001);
        self::assertEqualsWithDelta(2.0, $o1['approval_hours'], 0.001);
        self::assertNull($o4['review_score']);
    }

    public function testIndicadoresGerais(): void
    {
        $kpis = $this->queries->one('kpis');

        self::assertSame(3, $kpis['orders']);
        self::assertEqualsWithDelta(295.0, $kpis['revenue'], 0.001);
        self::assertEqualsWithDelta(33.3, $kpis['late_rate'], 0.001);
        self::assertEqualsWithDelta(3.0, $kpis['average_review'], 0.001);
    }

    public function testNotaPorFaixaDeAtraso(): void
    {
        $rows = $this->queries->run('lateness');

        self::assertSame(['8 a 14 dias antes', '4 a 7 dias depois'], array_column($rows, 'label'));
        self::assertEqualsWithDelta(5.0, $rows[0]['average_review'], 0.001);
        self::assertEqualsWithDelta(100.0, $rows[1]['low_review_rate'], 0.001);
    }

    public function testMedianaDoPrazoPorEstado(): void
    {
        $states = array_column($this->queries->run('states'), null, 'state');

        // SP tem dois pedidos (7,25 e 9,33 dias): a mediana é a média dos dois do meio.
        self::assertEqualsWithDelta(8.3, $states['SP']['median_delivery_days'], 0.001);
        self::assertSame(2, $states['SP']['orders']);
        self::assertEqualsWithDelta(100.0, $states['RJ']['late_rate'], 0.001);
    }

    public function testEtapasDaEntregaSeparamAtrasadosDosNoPrazo(): void
    {
        $stages = array_column($this->queries->run('stages'), null, 'group_name');

        self::assertEqualsWithDelta(16.0, $stages['late']['carrier_days'], 0.001);
        self::assertEqualsWithDelta(7.5, $stages['late']['seller_days'], 0.001);
        self::assertSame(2, $stages['on_time']['orders']);
    }

    public function testCategoriasContamPedidoEmCadaCategoriaDosItens(): void
    {
        $categories = array_column($this->queries->run('categories'), null, 'category');

        self::assertSame(2, $categories['cama_mesa_banho']['orders']);
        self::assertEqualsWithDelta(150.0, $categories['cama_mesa_banho']['revenue'], 0.001);
        self::assertSame(1, $categories['sem_categoria']['orders']);
    }

    public function testRelatorioTemTodasAsSecoes(): void
    {
        $report = (new Report($this->queries))->build();

        self::assertSame(
            ['generatedAt', 'source', 'kpis', 'monthly', 'states', 'lateness', 'stages', 'categories', 'weeklyRhythm'],
            array_keys($report),
        );
        self::assertSame('São Paulo', array_column($report['states'], 'name', 'state')['SP']);
        self::assertSame('Cama, mesa e banho', array_column($report['categories'], 'name', 'category')['cama_mesa_banho']);
    }

    public function testNomeDeCategoriaDesconhecida(): void
    {
        self::assertSame('Artes artesanato', Report::categoryName('artes_artesanato'));
        self::assertSame('Flores', Report::categoryName('flores'));
        self::assertSame('Livros interesse geral', Report::categoryName('livros_interesse_geral'));
    }
}
