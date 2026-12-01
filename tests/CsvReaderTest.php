<?php

declare(strict_types=1);

namespace Tests;

use App\CsvReader;
use PHPUnit\Framework\TestCase;

final class CsvReaderTest extends TestCase
{
    public function testLeCamposComVirgulaEQuebraDeLinhaDentroDeAspas(): void
    {
        $rows = iterator_to_array(CsvReader::rows(__DIR__ . '/fixtures/olist_order_reviews_dataset.csv'), false);

        self::assertCount(4, $rows);
        self::assertSame('Chegou rápido, recomendo, tudo certo', $rows[0]['review_comment_message']);
        self::assertSame("Prometeram dia 20\ne chegou só dia 25", $rows[2]['review_comment_message']);
        self::assertSame('', $rows[3]['review_answer_timestamp']);
    }

    public function testLeArquivoCompactado(): void
    {
        $file = tempnam(sys_get_temp_dir(), 'csv') . '.csv.gz';
        file_put_contents($file, gzencode("\"a\",\"b\"\n1,2\n3,4\n"));

        self::assertSame([['a' => '1', 'b' => '2'], ['a' => '3', 'b' => '4']], iterator_to_array(CsvReader::rows($file), false));
        unlink($file);
    }

    public function testRecusaLinhaComNumeroErradoDeColunas(): void
    {
        $file = tempnam(sys_get_temp_dir(), 'csv');
        file_put_contents($file, "a,b\n1,2,3\n");

        $this->expectException(\UnexpectedValueException::class);
        $this->expectExceptionMessage('linha 2');
        iterator_to_array(CsvReader::rows($file));
    }
}
