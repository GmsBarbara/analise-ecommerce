<?php

declare(strict_types=1);

namespace App;

use Generator;

/** Lê CSV (inclusive .gz) linha a linha, sem carregar o arquivo inteiro na memória. */
final class CsvReader
{
    /**
     * @return Generator<int, array<string, string>>
     */
    public static function rows(string $file): Generator
    {
        $path = str_ends_with($file, '.gz') ? "compress.zlib://{$file}" : $file;
        $handle = @fopen($path, 'rb');
        if ($handle === false) {
            throw new \RuntimeException("Não consegui abrir {$file}.");
        }

        try {
            $header = fgetcsv($handle, escape: '');
            if ($header === false) {
                return;
            }
            $header = array_map(static fn (?string $h): string => trim((string) $h, "\u{FEFF} \""), $header);

            $line = 1;
            while (($values = fgetcsv($handle, escape: '')) !== false) {
                $line++;
                if ($values === [null]) {
                    continue; // linha em branco
                }
                if (count($values) !== count($header)) {
                    throw new \UnexpectedValueException("{$file}, linha {$line}: esperava " . count($header) . ' colunas.');
                }
                yield array_combine($header, array_map(static fn (?string $v): string => (string) $v, $values));
            }
        } finally {
            fclose($handle);
        }
    }
}
