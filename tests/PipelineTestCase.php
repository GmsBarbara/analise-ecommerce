<?php

declare(strict_types=1);

namespace Tests;

use App\Database;
use App\Importer;
use App\QueryRunner;
use PDO;
use PHPUnit\Framework\TestCase;

/** Monta um banco em memória com os CSVs de exemplo de tests/fixtures. */
abstract class PipelineTestCase extends TestCase
{
    protected PDO $pdo;
    protected QueryRunner $queries;

    /** @var array<string, int> */
    protected array $counts;

    protected function setUp(): void
    {
        $root = dirname(__DIR__);
        $this->pdo = Database::create(':memory:', "{$root}/sql");
        $this->counts = (new Importer($this->pdo))->importAll(__DIR__ . '/fixtures');
        $this->queries = new QueryRunner($this->pdo, "{$root}/sql/queries");
    }
}
