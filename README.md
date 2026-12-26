# DataForge Studio — Gerador de CSV para Pandas & Projetos de Engenharia de Dados

Plataforma web para gerar arquivos CSV completos (em tabela única ou pacote relacional com 3 tabelas), praticar limpeza e análise com **Pandas** e explorar **88 blueprints progressivos de projetos de Engenharia de Dados** (com **PostgreSQL**, **Docker**, **Apache Airflow**, **Databricks**, **Nuvem AWS/GCP/Azure** e **Power BI**) baseados nos CSVs gerados ou em **82 APIs públicas reais** (62 sem chave + 20 com API Key / OAuth2 grátis).

## Funcionalidades

- **Gerador de CSV para Pandas**: 10 temas prontos pt-BR + construtor de tema personalizado, de `50` a `50.000` linhas com seed reprodutível.
- **Tabela Única ou Pacote Relacional (3 CSVs)**: pratique tanto `groupby`/`pivot_table` quanto `pd.merge()` e modelagem Star Schema.
- **Desafios de Limpeza (Data Cleaning)**: modos `Limpo`, `Realista` e `Caótico` (nulos/`N/A`, duplicatas, espaços/caixa inconsistente, outliers e datas mistas BR+ISO) com relatório exato das anomalias injetadas.
- **Kit Pandas (.ZIP)**: baixe o CSV ou o pacote completo contendo CSV(s) + `estudo_pandas.py` + notebook `estudo_pandas.ipynb` (pronto para Google Colab/Jupyter) + `dicionario_dados.md`.
- **88 Projetos de Engenharia de Dados**: organizados por nível (`Iniciante`, `Intermediário`, `Avançado`) e escopo (`Essencial`, `Prático`, `Completo`), com arquitetura visual, checklist interativo, guia DAX de Power BI e template de `README.md`.
- **82 APIs Públicas Reais**: filtro por acesso (`Sem Chave` vs `Com API Key / OAuth2`), categorias e snippets prontos em Python (`requests` + `pandas` + `.env`).

## Estrutura do Projeto

- `index.html` — Interface web responsiva (desktop e mobile) com 3 módulos.
- `styles.css` — Design system com modo claro e escuro.
- `js/utils.js` — PRNG determinístico (seed), pools de dados pt-BR e gerador de arquivos `.zip`.
- `js/themes.js` — 10 temas completos + construtor de tema personalizado + desafios práticos de Pandas.
- `js/csv-engine.js` — Motor de serialização CSV/TSV, injeção auditável de problemas de limpeza, perfilador estatístico e gerador de `.py` / `.ipynb` / `.md`.
- `js/projects-data.js`, `js/projects-extra.js`, `js/projects-cloud-apis.js` e `js/projects-apikeys.js` — 88 projetos progressivos e catálogo de 82 APIs públicas reais.
- `js/app.js` — Controle de estado, prévia paginada, filtros e modal de arquitetura.
