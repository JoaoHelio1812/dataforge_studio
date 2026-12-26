# DataForge Studio — Gerador de CSV para Pandas & Projetos de Engenharia de Dados

Aplicativo web **100% local e sem dependências** para gerar arquivos CSV completos (em tabela única ou pacote relacional com 3 tabelas), praticar limpeza e análise com **Pandas** e explorar **88 blueprints progressivos de projetos de Engenharia de Dados** (com **PostgreSQL**, **Docker**, **Apache Airflow**, **Databricks**, **Nuvem AWS/GCP/Azure** e **Power BI**) baseados nos CSVs gerados ou em **82 APIs públicas reais** (62 sem chave + 20 com API Key / OAuth2 grátis).

## Como abrir e usar

1. Abra o arquivo `index.html` diretamente no navegador (Chrome, Edge, Firefox) com um duplo clique.
2. Escolha o **tema** do dataset (10 domínios prontos ou **Criar Tema Personalizado** com suas próprias colunas).
3. Ajuste:
   - **Modo**: `Tabela Única (.csv)` ou `Relacional (3 CSVs)` para treinar `pd.merge()` e Star Schema.
   - **Volume**: de `50` até `50.000` linhas com **Seed reprodutível**.
   - **Desafios de Limpeza (Data Cleaning)**: `Limpo`, `Realista` ou `Caótico` (nulos/`N/A`, duplicatas, espaços/caixa inconsistente, outliers e datas mistas BR+ISO).
   - **Formato**: separador (`,` `;` `\t`), decimal (`.` `,`) e `UTF-8 BOM` para Excel.
4. Clique em **Baixar CSV** ou **Baixar Kit Pandas (.ZIP)** (inclui CSV(s) + script `estudo_pandas.py` + notebook `estudo_pandas.ipynb` para Google Colab/Jupyter + `dicionario_dados.md`).
5. Explore as abas **Projetos de Eng. de Dados** e **APIs Públicas** para escolher projetos de portfólio com arquitetura visual, checklist salvo no navegador e template pronto de `README.md`.

## Estrutura do Projeto

- `index.html` — Interface principal com 3 módulos (Gerador de CSV, Projetos de Eng. de Dados e Catálogo de APIs Públicas).
- `styles.css` — Design system responsivo com modo claro e escuro.
- `js/utils.js` — PRNG determinístico (seed), pools de dados pt-BR e gerador de arquivos `.zip` em JavaScript puro.
- `js/themes.js` — 10 temas completos (E-commerce, RH, Finanças, Saúde, Logística, Streaming, Esportes, Educação, IoT/Clima, Marketing Ads) + construtor de tema personalizado + desafios práticos de Pandas.
- `js/csv-engine.js` — Motor de serialização CSV/TSV, injeção auditável de problemas de limpeza, perfilador estatístico e gerador de `.py` / `.ipynb` / `.md`.
- `js/projects-data.js`, `js/projects-extra.js`, `js/projects-cloud-apis.js` e `js/projects-apikeys.js` — 88 projetos progressivos divididos por dificuldade (`Iniciante`, `Intermediário`, `Avançado`) e escopo (`Essencial`, `Prático`, `Completo`), usando PostgreSQL, Docker, Apache Airflow, dbt, Databricks, AWS/GCP/Azure, PySpark, Delta/Iceberg, Kafka/Redpanda, ClickHouse e Power BI, além do catálogo de 82 APIs públicas reais (sem chave, API Key grátis e OAuth2) com snippets Python.
- `js/app.js` — Controle de estado, prévia paginada, filtros, modal de arquitetura e persistência de progresso em `localStorage`.
