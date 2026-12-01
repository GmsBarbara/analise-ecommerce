<?php

declare(strict_types=1);

namespace App;

use PDO;

/** Executa as consultas de sql/queries, uma por arquivo. */
final class QueryRunner
{
    public function __construct(
        private readonly PDO $pdo,
        private readonly string $queriesDir,
    ) {
    }

    /**
     * @return list<array<string, int|float|string|null>>
     */
    public function run(string $name): array
    {
        $file = "{$this->queriesDir}/{$name}.sql";
        $sql = is_file($file) ? file_get_contents($file) : false;
        if ($sql === false) {
            throw new \RuntimeException("Consulta {$name} não encontrada.");
        }

        $statement = $this->pdo->query($sql);
        if ($statement === false) {
            throw new \RuntimeException("Falha ao executar a consulta {$name}.");
        }
        /** @var list<array<string, int|float|string|null>> $rows */
        $rows = $statement->fetchAll(PDO::FETCH_ASSOC);

        return $rows;
    }

    /**
     * @return array<string, int|float|string|null>
     */
    public function one(string $name): array
    {
        return $this->run($name)[0] ?? throw new \RuntimeException("Consulta {$name} não retornou linhas.");
    }
}
