<?php

declare(strict_types=1);

namespace App;

use PDO;

/** Abre o SQLite e aplica o esquema e as views do projeto. */
final class Database
{
    public static function create(string $path, string $sqlDir): PDO
    {
        if ($path !== ':memory:' && is_file($path)) {
            unlink($path);
        }

        $pdo = new PDO("sqlite:{$path}", options: [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_STRINGIFY_FETCHES => false,
        ]);

        // O banco é recriado a cada build: dá para trocar segurança por velocidade na carga.
        $pdo->exec('PRAGMA journal_mode = OFF');
        $pdo->exec('PRAGMA synchronous = OFF');
        $pdo->exec('PRAGMA foreign_keys = OFF');

        $pdo->exec(self::read("{$sqlDir}/schema.sql"));
        $pdo->exec(self::read("{$sqlDir}/views.sql"));

        return $pdo;
    }

    private static function read(string $file): string
    {
        $sql = file_get_contents($file);
        if ($sql === false) {
            throw new \RuntimeException("Não consegui ler {$file}.");
        }

        return $sql;
    }
}
