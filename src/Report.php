<?php

declare(strict_types=1);

namespace App;

/** Junta o resultado das consultas no JSON que o dashboard lê. */
final class Report
{
    /** Nomes dos estados para o painel. */
    private const STATES = [
        'AC' => 'Acre', 'AL' => 'Alagoas', 'AM' => 'Amazonas', 'AP' => 'Amapá', 'BA' => 'Bahia',
        'CE' => 'Ceará', 'DF' => 'Distrito Federal', 'ES' => 'Espírito Santo', 'GO' => 'Goiás',
        'MA' => 'Maranhão', 'MG' => 'Minas Gerais', 'MS' => 'Mato Grosso do Sul', 'MT' => 'Mato Grosso',
        'PA' => 'Pará', 'PB' => 'Paraíba', 'PE' => 'Pernambuco', 'PI' => 'Piauí', 'PR' => 'Paraná',
        'RJ' => 'Rio de Janeiro', 'RN' => 'Rio Grande do Norte', 'RO' => 'Rondônia', 'RR' => 'Roraima',
        'RS' => 'Rio Grande do Sul', 'SC' => 'Santa Catarina', 'SE' => 'Sergipe', 'SP' => 'São Paulo',
        'TO' => 'Tocantins',
    ];

    public function __construct(private readonly QueryRunner $queries)
    {
    }

    /**
     * @return array{
     *     generatedAt: string,
     *     source: array{name: string, license: string, url: string},
     *     kpis: array<string, int|float|string|null>,
     *     monthly: list<array<string, int|float|string|null>>,
     *     states: list<array<string, int|float|string|null>>,
     *     lateness: list<array<string, int|float|string|null>>,
     *     stages: list<array<string, int|float|string|null>>,
     *     categories: list<array<string, int|float|string|null>>,
     *     weeklyRhythm: list<array<string, int|float|string|null>>,
     * }
     */
    public function build(): array
    {
        $states = array_map(
            static fn (array $row): array => $row + ['name' => self::STATES[(string) $row['state']] ?? $row['state']],
            $this->queries->run('states'),
        );
        $categories = array_map(
            static fn (array $row): array => ['name' => self::categoryName((string) $row['category'])] + $row,
            $this->queries->run('categories'),
        );

        return [
            'generatedAt' => gmdate('c'),
            'source' => [
                'name' => 'Brazilian E-Commerce Public Dataset by Olist',
                'license' => 'CC BY-NC-SA 4.0',
                'url' => 'https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce',
            ],
            'kpis' => $this->queries->one('kpis'),
            'monthly' => $this->queries->run('monthly'),
            'states' => $states,
            'lateness' => $this->queries->run('lateness'),
            'stages' => $this->queries->run('stages'),
            'categories' => $categories,
            'weeklyRhythm' => $this->queries->run('weekly_rhythm'),
        ];
    }

    /** Nomes conhecidos com acento; os demais trocam "_" por espaço ("artes_artesanato" → "Artes artesanato"). */
    public static function categoryName(string $slug): string
    {
        $known = [
            'cama_mesa_banho' => 'Cama, mesa e banho',
            'beleza_saude' => 'Beleza e saúde',
            'informatica_acessorios' => 'Informática e acessórios',
            'moveis_decoracao' => 'Móveis e decoração',
            'relogios_presentes' => 'Relógios e presentes',
            'esporte_lazer' => 'Esporte e lazer',
            'utilidades_domesticas' => 'Utilidades domésticas',
            'ferramentas_jardim' => 'Ferramentas e jardim',
            'automotivo' => 'Automotivo',
            'cool_stuff' => 'Cool stuff',
            'brinquedos' => 'Brinquedos',
            'bebes' => 'Bebês',
            'perfumaria' => 'Perfumaria',
            'telefonia' => 'Telefonia',
            'eletronicos' => 'Eletrônicos',
            'eletroportateis' => 'Eletroportáteis',
            'papelaria' => 'Papelaria',
            'pet_shop' => 'Pet shop',
            'moveis_escritorio' => 'Móveis de escritório',
            'consoles_games' => 'Consoles e games',
            'construcao_ferramentas_construcao' => 'Construção',
            'malas_acessorios' => 'Malas e acessórios',
            'sem_categoria' => 'Sem categoria',
        ];
        if (isset($known[$slug])) {
            return $known[$slug];
        }
        $text = str_replace('_', ' ', $slug);

        return mb_strtoupper(mb_substr($text, 0, 1)) . mb_substr($text, 1);
    }
}
