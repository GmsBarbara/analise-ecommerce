# O que o atraso custa no e-commerce brasileiro

Análise de **96.470 pedidos entregues** pela Olist entre 2016 e 2018, feita com um pipeline em **PHP + SQL**, uma análise estatística em **Python** e um **dashboard** publicado.

**Dashboard:** https://gmsbarbara.github.io/analise-ecommerce/

## O que os dados mostram

| Pergunta | Resposta |
| --- | --- |
| O prazo prometido é realista? | Não: a promessa média é de **23,7 dias** e a entrega leva **12,6**. O pedido chega, em média, **11,9 dias antes** do prometido. |
| Quanto o atraso pesa na nota? | Muito. Quem recebe antes dá **4,31**. Com 8 dias ou mais de atraso, a nota cai para **1,69**, e **79%** das avaliações são 1 ou 2. |
| Isso é estatisticamente significativo? | Sim. Nos atrasados, **62,8%** das notas são 1 ou 2, contra **9,5%** no prazo. O IC 95% da diferença vai de 52 a 54 pontos, e o teste de Mann-Whitney dá p < 1e-300. |
| Onde o atraso nasce? | No **transporte**: **87%** dos dias a mais dos pedidos atrasados acontecem depois que o vendedor posta o pedido. |
| A distância importa? | Sim. A mediana do prazo é de **7,2 dias** em São Paulo e de **25,9** no Amazonas. Vendas para outro estado atrasam quase o dobro (**8,0%** contra 4,5%). |

## Como funciona

```
data/raw/*.csv.gz ──► PHP (bin/build) ──► SQLite ──► sql/queries/*.sql ──► report.json ──► dashboard
                                             │
                                             └──► notebooks/analise_exploratoria.ipynb (Python)
```

1. **Importação (PHP 8.3):** o `CsvReader` lê os CSVs compactados linha a linha, sem carregar tudo na memória. O `Importer` converte tipos, troca texto vazio por `NULL`, valida datas e grava em lotes de 5 mil linhas por transação. Os 556 mil registros carregam em cerca de 15 segundos.
2. **Modelagem (SQL):** `sql/schema.sql` define as tabelas e os índices. A view `delivered_orders` calcula, para cada pedido, o prazo real, o prometido, os dias de atraso e o tempo de cada etapa.
3. **Análises (SQL):** cada pergunta é um arquivo em `sql/queries/`, escrito com CTEs, `CASE` e funções de janela. A mediana por estado, por exemplo, usa `ROW_NUMBER()` e `COUNT()` com `OVER (PARTITION BY ...)`.
4. **Relatório:** o `Report` junta os resultados num JSON que o dashboard lê.
5. **Estatística (Python):** o notebook lê o mesmo SQLite com pandas e testa as conclusões: Mann-Whitney para a nota, bootstrap para o intervalo de confiança e qui-quadrado para as vendas entre estados.
6. **Dashboard (TypeScript):** gráficos em SVG feitos à mão, com dica ao passar o mouse (e pelo teclado), tabela com os dados de cada gráfico e paleta checada para daltonismo.

## Qualidade

- **PHPUnit:** 15 testes rodam o pipeline inteiro sobre CSVs de exemplo. Cobrem leitura, conversão de tipos, a view e cada consulta.
- **PHPStan** no nível máximo.
- **Vitest** para a formatação e as escalas do dashboard.
- **GitHub Actions:** roda tudo isso a cada push, executa o notebook do começo ao fim e publica o dashboard no GitHub Pages.

## Rodando

```bash
composer install
composer build        # gera build/olist.sqlite e o relatório
composer test         # PHPUnit
composer analyse      # PHPStan

cd dashboard && npm install && npm run dev

pip install -r notebooks/requirements.txt
jupyter notebook notebooks/analise_exploratoria.ipynb
```

## Dados e licença

Dados: [Brazilian E-Commerce Public Dataset by Olist](https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce), licença CC BY-NC-SA 4.0 (detalhes em `data/README.md`). O código está sob a licença MIT.

Um pedido conta como **atrasado** quando chega depois do dia prometido. Entregar no próprio dia conta como no prazo.
