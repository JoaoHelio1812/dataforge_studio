/* ============================================================================
 * DataForge Studio — Extended Catalog (+15 Public APIs, +26 DE Projects & Power BI Guides)
 * Appends cleanly to window.DataForge.projectsData
 * ============================================================================ */
window.DataForge = window.DataForge || {};

(function (DF) {
  'use strict';

  const EXTRA_APIS = [
    {
      id: 'bcb_olinda_focus',
      name: 'Banco Central Olinda (Boletim Focus)',
      category: 'Finanças & Economia',
      auth: 'Sem chave (Grátis)',
      format: 'JSON / OData',
      baseUrl: 'https://olinda.bcb.gov.br/olinda/servico/Expectativas/versao/v1/odata/ExpectativasMercadoAnuais?$top=50&$format=json&$orderby=Data%20desc',
      docsUrl: 'https://olinda.bcb.gov.br/olinda/servico/Expectativas/versao/v1/documentacao',
      description: 'API OData oficial do Banco Central com expectativas de mercado (IPCA, PIB, Selic, Câmbio) publicadas semanalmente no Boletim Focus.',
      engineeringNotes: 'Aceita filtros OData ($filter, $orderby, $top) direto na URL — excelente para reduzir volume extraído antes de carregar no Pandas ou PostgreSQL.',
      snippet: `import requests\nimport pandas as pd\n\nurl = "https://olinda.bcb.gov.br/olinda/servico/Expectativas/versao/v1/odata/ExpectativasMercadoAnuais"\nparams = {"$top": 100, "$format": "json", "$orderby": "Data desc"}\ndata = requests.get(url, params=params, timeout=30).json()["value"]\ndf_focus = pd.DataFrame(data)[["Indicador", "Data", "DataReferencia", "Media", "Mediana"]]\nprint(df_focus.head(10))`
    },
    {
      id: 'dados_gov',
      name: 'Portal Dados Abertos (dados.gov.br)',
      category: 'Governo & Transparência',
      auth: 'Sem chave (Grátis)',
      format: 'JSON (CKAN)',
      baseUrl: 'https://dados.gov.br/dados/api/publico/conjuntos-dados?pagina=1',
      docsUrl: 'https://dados.gov.br/swagger-ui.html',
      description: 'Catálogo oficial de conjuntos de dados públicos do Governo Federal brasileiro (saúde, educação, transportes, energia e orçamento).',
      engineeringNotes: 'Ideal para catalogar metadados públicos e automatizar a descoberta de URLs CSV/JSON governamentais atualizados.',
      snippet: `import requests\nimport pandas as pd\n\nheaders = {"accept": "application/json"}\nurl = "https://dados.gov.br/dados/api/publico/conjuntos-dados?pagina=1"\nresp = requests.get(url, headers=headers, timeout=30).json()\nregistros = resp if isinstance(resp, list) else resp.get("registros", [])\ndf_gov = pd.json_normalize(registros)\nprint(df_gov.head())`
    },
    {
      id: 'senado',
      name: 'Dados Abertos do Senado Federal',
      category: 'Governo & Transparência',
      auth: 'Sem chave (Grátis)',
      format: 'JSON / XML',
      baseUrl: 'https://legis.senado.leg.br/dadosabertos/senador/lista/atual.json',
      docsUrl: 'https://legis.senado.leg.br/dadosabertos/docs/',
      description: 'Endpoints oficiais com senadores em exercício, partidos, estados, matérias legislativas, comissões e votações nominais.',
      engineeringNotes: 'JSON profundamente aninhado (ListaParlamentarEmExercicio.Parlamentares.Parlamentar) — ótimo para harmonizar schema com a API da Câmara.',
      snippet: `import requests\nimport pandas as pd\n\nurl = "https://legis.senado.leg.br/dadosabertos/senador/lista/atual.json"\ndata = requests.get(url, headers={"Accept": "application/json"}, timeout=30).json()\nlista = data["ListaParlamentarEmExercicio"]["Parlamentares"]["Parlamentar"]\ndf_sen = pd.json_normalize(lista)[[\n    "IdentificacaoParlamentar.CodigoParlamentar",\n    "IdentificacaoParlamentar.NomeParlamentar",\n    "IdentificacaoParlamentar.SiglaPartidoParlamentar",\n    "IdentificacaoParlamentar.UfParlamentar"\n]]\nprint(df_sen.head())`
    },
    {
      id: 'worldbank',
      name: 'World Bank Indicators API',
      category: 'Finanças & Economia',
      auth: 'Sem chave (Grátis)',
      format: 'JSON',
      baseUrl: 'https://api.worldbank.org/v2/country/BRA;ARG;MEX;CHL;COL/indicator/NY.GDP.MKTP.CD?format=json&per_page=100',
      docsUrl: 'https://datahelpdesk.worldbank.org/knowledgebase/articles/889392-about-the-indicators-api-documentation',
      description: 'Indicadores socioeconômicos de mais de 200 países (PIB, inflação, expectativa de vida, energia renovável, educação e população).',
      engineeringNotes: 'Retorna uma lista de 2 elementos: [metadados_paginacao, lista_de_dados]. Perfeita para séries históricas mundiais no Power BI.',
      snippet: `import requests\nimport pandas as pd\n\nurl = "https://api.worldbank.org/v2/country/BRA;ARG;MEX;CHL;COL/indicator/NY.GDP.MKTP.CD"\npayload = requests.get(url, params={"format": "json", "per_page": 100}, timeout=30).json()\ndf_pib = pd.json_normalize(payload[1])[["countryiso3code", "country.value", "date", "value"]]\ndf_pib.columns = ["iso3", "pais", "ano", "pib_usd"]\nprint(df_pib.dropna().head(10))`
    },
    {
      id: 'openmeteo_air',
      name: 'Open-Meteo Air Quality API',
      category: 'Clima & IoT',
      auth: 'Sem chave (Grátis)',
      format: 'JSON',
      baseUrl: 'https://air-quality-api.open-meteo.com/v1/air-quality?latitude=-23.55&longitude=-46.63&hourly=pm10,pm2_5,carbon_monoxide,european_aqi',
      docsUrl: 'https://open-meteo.com/en/docs/air-quality-api',
      description: 'Concentração horária de material particulado (PM2.5, PM10), monóxido de carbono, ozônio, NO2 e índice europeu/americano de qualidade do ar.',
      engineeringNotes: 'Combina perfeitamente com a Open-Meteo Clima e com o CSV de IoT & Sensores usando as mesmas coordenadas geográficas.',
      snippet: `import requests\nimport pandas as pd\n\nparams = {\n    "latitude": -23.55, "longitude": -46.63,\n    "hourly": "pm10,pm2_5,european_aqi", "timezone": "America/Sao_Paulo"\n}\ndata = requests.get("https://air-quality-api.open-meteo.com/v1/air-quality", params=params, timeout=30).json()\ndf_ar = pd.DataFrame(data["hourly"])\ndf_ar["time"] = pd.to_datetime(df_ar["time"])\nprint(df_ar.dropna().head())`
    },
    {
      id: 'nasa_neo',
      name: 'NASA Open APIs (Asteroides NEO)',
      category: 'Ciência & Espaço',
      auth: 'DEMO_KEY grátis na hora',
      format: 'JSON',
      baseUrl: 'https://api.nasa.gov/neo/rest/v1/feed?start_date=2025-01-01&end_date=2025-01-07&api_key=DEMO_KEY',
      docsUrl: 'https://api.nasa.gov/',
      description: 'Dados oficiais da NASA de asteroides próximos da Terra (diâmetro mínimo/máximo, velocidade relativa, distância da Terra e risco potencial).',
      engineeringNotes: 'O JSON vem agrupado por data em near_earth_objects["YYYY-MM-DD"] — ótimo exercício de achatamento de dicionários aninhados no Pandas.',
      snippet: `import requests\nimport pandas as pd\n\nparams = {"start_date": "2025-01-01", "end_date": "2025-01-05", "api_key": "DEMO_KEY"}\ndata = requests.get("https://api.nasa.gov/neo/rest/v1/feed", params=params, timeout=30).json()\nrows = []\nfor dt, itens in data["near_earth_objects"].items():\n    for obj in itens:\n        rows.append({\n            "data": dt, "nome": obj["name"],\n            "perigoso": obj["is_potentially_hazardous_asteroid"],\n            "diam_max_m": obj["estimated_diameter"]["meters"]["estimated_diameter_max"]\n        })\nprint(pd.DataFrame(rows).head())`
    },
    {
      id: 'tvmaze',
      name: 'TVMaze API (Séries & TV)',
      category: 'Entretenimento & Mídia',
      auth: 'Sem chave (Grátis)',
      format: 'JSON',
      baseUrl: 'https://api.tvmaze.com/shows?page=0',
      docsUrl: 'https://www.tvmaze.com/api',
      description: 'Base extensa de séries de TV e streaming com notas médias, gêneros, idiomas, emissoras, status e lista completa de episódios.',
      engineeringNotes: 'Paginação simples por ?page=0, 1, 2... até retornar HTTP 404. Contém listas de gêneros e tags HTML em summary para praticar limpeza com regex.',
      snippet: `import requests\nimport pandas as pd\n\nshows = requests.get("https://api.tvmaze.com/shows?page=0", timeout=30).json()\ndf_tv = pd.json_normalize(shows)[["id", "name", "language", "status", "premiered", "rating.average", "genres"]]\nprint(df_tv.sort_values("rating.average", ascending=False).head(10))`
    },
    {
      id: 'jikan',
      name: 'Jikan API (MyAnimeList)',
      category: 'Entretenimento & Mídia',
      auth: 'Sem chave (Grátis)',
      format: 'JSON',
      baseUrl: 'https://api.jikan.moe/v4/top/anime?page=1&limit=25',
      docsUrl: 'https://docs.api.jikan.moe/',
      description: 'Rankings, notas, episódios, estúdios, gêneros, popularidade e temporadas de milhares de animes e mangás do MyAnimeList.',
      engineeringNotes: 'Possui rate limit de ~3 req/segundo: adicione time.sleep(0.5) entre páginas para praticar extração educada e paginação real.',
      snippet: `import requests\nimport pandas as pd\n\nresp = requests.get("https://api.jikan.moe/v4/top/anime", params={"page": 1, "limit": 25}, timeout=30).json()\ndf_anime = pd.json_normalize(resp["data"])[["mal_id", "title", "type", "episodes", "score", "year", "members"]]\nprint(df_anime.head(10))`
    },
    {
      id: 'freetogame',
      name: 'FreeToGame API (Games)',
      category: 'Entretenimento & Mídia',
      auth: 'Sem chave (Grátis)',
      format: 'JSON',
      baseUrl: 'https://www.freetogame.com/api/games',
      docsUrl: 'https://www.freetogame.com/api-doc',
      description: 'Catálogo completo de jogos gratuitos (PC e navegador) com gênero, plataforma, publisher, desenvolvedor e data de lançamento.',
      engineeringNotes: 'Excelente para iniciantes: entrega ~400 registros em uma única chamada rápida, mas tem algumas datas de lançamento com dia "00" para testar limpeza!',
      snippet: `import requests\nimport pandas as pd\n\ndf_games = pd.DataFrame(requests.get("https://www.freetogame.com/api/games", timeout=25).json())\nprint(df_games[["id", "title", "genre", "platform", "publisher", "release_date"]].head(10))`
    },
    {
      id: 'dummyjson',
      name: 'DummyJSON Commerce API',
      category: 'Varejo & Alimentos',
      auth: 'Sem chave (Grátis)',
      format: 'JSON',
      baseUrl: 'https://dummyjson.com/products?limit=50&skip=0',
      docsUrl: 'https://dummyjson.com/docs/products',
      description: 'API REST realista para simular ERP/E-commerce: produtos com estoque, desconto e avaliações (/products), carrinhos (/carts) e usuários (/users).',
      engineeringNotes: 'Suporta ?limit= e ?skip= e retorna campo "total" — ideal para aprender laço while de paginação completa em Python.',
      snippet: `import requests\nimport pandas as pd\n\nresp = requests.get("https://dummyjson.com/products", params={"limit": 50, "skip": 0}, timeout=20).json()\ndf_prod = pd.DataFrame(resp["products"])[["id", "title", "category", "price", "discountPercentage", "rating", "stock"]]\nprint(df_prod.head(10))`
    },
    {
      id: 'openbrewery',
      name: 'Open Brewery DB',
      category: 'Varejo & Alimentos',
      auth: 'Sem chave (Grátis)',
      format: 'JSON',
      baseUrl: 'https://api.openbrewerydb.org/v1/breweries?per_page=50&page=1',
      docsUrl: 'https://www.openbrewerydb.org/documentation',
      description: 'Base pública mundial de cervejarias artesanais com tipo, cidade, estado, país e coordenadas geográficas. Um dos cases mais famosos em entrevistas de Engenharia de Dados!',
      engineeringNotes: 'Padrão ouro para praticar arquitetura Medallion (Bronze JSON -> Silver Parquet particionado por país/estado -> Gold agregada por tipo).',
      snippet: `import requests\nimport pandas as pd\n\nresp = requests.get("https://api.openbrewerydb.org/v1/breweries", params={"per_page": 50, "page": 1}, timeout=25).json()\ndf_brew = pd.DataFrame(resp)[["id", "name", "brewery_type", "city", "state_province", "country", "latitude", "longitude"]]\nprint(df_brew.head(10))`
    },
    {
      id: 'jolpica_f1',
      name: 'Jolpica F1 API (Fórmula 1)',
      category: 'Esportes',
      auth: 'Sem chave (Grátis)',
      format: 'JSON',
      baseUrl: 'https://api.jolpi.ca/ergast/f1/2024/results.json?limit=100',
      docsUrl: 'https://github.com/jolpica/jolpica-f1',
      description: 'Sucessora oficial da famosa Ergast API: histórico completo da Fórmula 1 com GPs, pilotos, equipes, voltas rápidas, grid de largada e pontuações.',
      engineeringNotes: 'JSON estruturado em MRData.RaceTable.Races[].Results[] — excelente para praticar normalização de tabelas Fato (resultados) e Dimensões (pilotos/equipes) para Power BI.',
      snippet: `import requests\nimport pandas as pd\n\ndata = requests.get("https://api.jolpi.ca/ergast/f1/2024/results.json?limit=100", timeout=30).json()\nraces = data["MRData"]["RaceTable"]["Races"]\nrows = [\n    {"gp": r["raceName"], "round": int(r["round"]), "piloto": res["Driver"]["familyName"],\n     "equipe": res["Constructor"]["name"], "pos": int(res["position"]), "pts": float(res["points"])}\n    for r in races for res in r["Results"]\n]\nprint(pd.DataFrame(rows).head(10))`
    },
    {
      id: 'openalex',
      name: 'OpenAlex API (Ciência & Artigos)',
      category: 'Ciência & Espaço',
      auth: 'Sem chave (Grátis)',
      format: 'JSON',
      baseUrl: 'https://api.openalex.org/works?search=data+engineering&per-page=25',
      docsUrl: 'https://docs.openalex.org/',
      description: 'Catálogo aberto com mais de 250 milhões de artigos científicos, autores, citações por ano e universidades do mundo inteiro (incluindo Brasil).',
      engineeringNotes: 'Aceita filtro por país da instituição (authorships.institutions.country_code:BR) e paginação por cursor (*).',
      snippet: `import requests\nimport pandas as pd\n\nparams = {"search": "data engineering", "per-page": 25}\nworks = requests.get("https://api.openalex.org/works", params=params, timeout=30).json()["results"]\ndf_art = pd.DataFrame([{"id": w["id"], "titulo": w["title"], "ano": w["publication_year"], "citacoes": w["cited_by_count"]} for w in works])\nprint(df_art.sort_values("citacoes", ascending=False).head(10))`
    },
    {
      id: 'hackernews',
      name: 'Hacker News API (Firebase)',
      category: 'Tecnologia & Dev',
      auth: 'Sem chave (Grátis)',
      format: 'JSON',
      baseUrl: 'https://hacker-news.firebaseio.com/v0/topstories.json',
      docsUrl: 'https://github.com/HackerNews/API',
      description: 'Feed em tempo real das notícias, debates e lançamentos mais votados da comunidade global de tecnologia e engenharia.',
      engineeringNotes: 'Retorna uma lista de IDs e depois você consulta /v0/item/{id}.json — caso prático clássico para ensinar coleta paralela com ThreadPoolExecutor ou asyncio.',
      snippet: `import requests\nimport pandas as pd\n\nids = requests.get("https://hacker-news.firebaseio.com/v0/topstories.json", timeout=20).json()[:15]\nitems = [requests.get(f"https://hacker-news.firebaseio.com/v0/item/{i}.json", timeout=15).json() for i in ids]\ndf_hn = pd.DataFrame(items)[["id", "title", "by", "score", "descendants", "time"]]\ndf_hn["time"] = pd.to_datetime(df_hn["time"], unit="s")\nprint(df_hn.sort_values("score", ascending=False).head(10))`
    },
    {
      id: 'pypistats',
      name: 'PyPI Stats API (Downloads Python)',
      category: 'Tecnologia & Dev',
      auth: 'Sem chave (Grátis)',
      format: 'JSON',
      baseUrl: 'https://pypistats.org/api/packages/pandas/overall?mirrors=true',
      docsUrl: 'https://pypistats.org/api/',
      description: 'Estatísticas diárias reais de downloads de qualquer pacote Python no PyPI (pandas, polars, duckdb, dbt-core, apache-airflow, pyspark).',
      engineeringNotes: 'Permite montar um projeto meta incrível comparando a curva de adoção de Pandas vs Polars vs DuckDB direto no Power BI!',
      snippet: `import requests\nimport pandas as pd\n\npacotes = ["pandas", "polars", "duckdb"]\nframes = []\nfor pkg in pacotes:\n    data = requests.get(f"https://pypistats.org/api/packages/{pkg}/overall?mirrors=false", timeout=25).json()["data"]\n    df_p = pd.DataFrame(data)\n    df_p["pacote"] = pkg\n    frames.append(df_p)\ndf_all = pd.concat(frames, ignore_index=True)\nprint(df_all.tail(10))`
    }
  ];

  const EXTRA_PROJECTS = [
    // =========================================================================
    // 12 NOVOS PROJETOS INICIANTES (Python + Requests + Pandas + Banco/Arquivo + Power BI)
    // =========================================================================
    {
      id: 'pbi-init-csv-ecommerce-vendas',
      title: 'Dashboard Executivo de E-commerce no Power BI (CSV → Pandas → Star Schema)',
      sourceType: 'csv',
      themeId: 'ecommerce',
      apiIds: [],
      level: 'Iniciante',
      duration: '3 a 5 dias',
      impact: 'Portfólio visual de alto impacto',
      powerBi: true,
      powerBiGuide: {
        connection: 'Importar os 4 arquivos CSV/Parquet finais (fct_pedidos, dim_clientes, dim_produtos, dim_calendario) ou conectar direto no PostgreSQL.',
        daxMeasures: [
          'Receita Total = SUM(fct_pedidos[valor_total])',
          'Margem Bruta = SUMX(fct_pedidos, fct_pedidos[valor_total] - fct_pedidos[quantidade] * RELATED(dim_produtos[custo_unitario]))',
          'Ticket Médio = DIVIDE([Receita Total], DISTINCTCOUNT(fct_pedidos[pedido_id]))',
          'Taxa Cancelamento % = DIVIDE(CALCULATE(COUNTROWS(fct_pedidos), fct_pedidos[status_pedido] = "Cancelado"), COUNTROWS(fct_pedidos))'
        ],
        visuals: [
          'Página 1 (Executivo): Cartões KPI (Receita, Pedidos, Ticket Médio, Margem %), linha temporal mensal e mapa coroplético por UF.',
          'Página 2 (Produtos & Canais): Matriz Categoria × Canal de Venda, gráfico de barras de Top Produtos e distribuição por método de pagamento (PIX vs Cartão).'
        ]
      },
      businessProblem: 'A diretoria comercial quer acompanhar faturamento, margem bruta, cancelamentos e desempenho regional em um dashboard interativo no Power BI, mas os CSVs chegam com duplicatas, nulos e datas inconsistentes.',
      architecture: [
        { stage: 'Fonte', label: 'CSVs Relacionais de E-commerce (pedidos, clientes, produtos)' },
        { stage: 'ETL Python', label: 'Pandas: limpeza, padronização e geração de dim_calendario' },
        { stage: 'Carga Final', label: 'Pasta gold/ (Parquet/CSV) ou banco PostgreSQL' },
        { stage: 'Power BI', label: 'Star Schema (1:N) + Medidas DAX + Dashboard 2 páginas' }
      ],
      stack: ['Python', 'Pandas', 'Parquet / CSV Gold', 'Power BI', 'DAX'],
      steps: [
        'Gere o pacote relacional de E-commerce (5.000 linhas, modo Realista) aqui no gerador.',
        'Escreva um script Python/Pandas que limpa pedidos.csv, remove duplicatas, trata nulos e cria a tabela dim_calendario com Ano, Mês, Trimestre e Dia da Semana.',
        'Exporte as 4 tabelas limpas (fct_pedidos, dim_clientes, dim_produtos, dim_calendario) em uma pasta gold/ pronta para consumo.',
        'No Power BI Desktop, importe as 4 tabelas, configure os relacionamentos 1:N no modelo Estrela e marque dim_calendario como tabela de datas.',
        'Crie as medidas DAX (Receita, Ticket Médio, Margem Bruta, % Cancelamento) e monte 2 páginas limpas com filtros de período, região e canal.'
      ],
      dataQuality: [
        'Garantir chaves únicas em dim_clientes e dim_produtos antes de exportar (requisito obrigatório para relação 1:N no Power BI).',
        'Usar ponto decimal consistente e datas no formato ISO YYYY-MM-DD.'
      ],
      portfolioDeliverables: [
        'Script ETL em Python + arquivo .pbix (ou prints/GIF do dashboard no README do GitHub).',
        'Print da tela de Modelagem (Star Schema) mostrando os relacionamentos limpos no Power BI.'
      ],
      recommendedCsvPreset: { themeId: 'ecommerce', rows: 5000, mode: 'relational', messiness: 'realistic' }
    },
    {
      id: 'pbi-init-csv-rh-people',
      title: 'Painel de People Analytics & Turnover no Power BI (CSV → Pandas → PostgreSQL/CSV)',
      sourceType: 'csv',
      themeId: 'rh',
      apiIds: [],
      level: 'Iniciante',
      duration: '3 a 4 dias',
      impact: 'Clássico de BI + Python',
      powerBi: true,
      powerBiGuide: {
        connection: 'Exportar tabelas limpas (funcionarios, departamentos, avaliacoes) em CSV/Parquet ou carregar no PostgreSQL.',
        daxMeasures: [
          'Headcount Ativo = CALCULATE(COUNTROWS(funcionarios), funcionarios[ativo] = TRUE())',
          'Taxa Turnover % = DIVIDE(CALCULATE(COUNTROWS(funcionarios), funcionarios[ativo] = FALSE()), COUNTROWS(funcionarios))',
          'Folha Mensal = CALCULATE(SUM(funcionarios[salario_base]), funcionarios[ativo] = TRUE())',
          'Satisfação Média = AVERAGE(avaliacoes[nivel_satisfacao])'
        ],
        visuals: [
          'Cartões de Headcount, Folha Mensal, Turnover % e Média eNPS.',
          'Gráfico de barras de Turnover por Departamento e Regime (Remoto vs Híbrido vs Presencial) + dispersão Horas Extras × Satisfação.'
        ]
      },
      businessProblem: 'O time de Pessoas precisa entender onde o turnover está mais alto, qual o impacto do regime de trabalho na retenção e como a folha salarial está distribuída por senioridade em um painel visual no Power BI.',
      architecture: [
        { stage: 'Fonte', label: 'CSVs Relacionais de RH (funcionarios, departamentos, avaliacoes)' },
        { stage: 'ETL Pandas', label: 'Limpeza, anonimização de e-mail, cálculo de tempo de casa' },
        { stage: 'Saída', label: 'PostgreSQL + CSVs Gold prontos para BI' },
        { stage: 'Power BI', label: 'Painel de Headcount, Folha, Turnover & Burnout' }
      ],
      stack: ['Python', 'Pandas', 'PostgreSQL', 'CSV Gold', 'Power BI'],
      steps: [
        'Gere o pacote relacional de RH com 2.000 linhas em modo Realista.',
        'No Pandas, limpe nulos e duplicatas, crie a coluna faixa_salarial com pd.cut() e calcule tempo_de_casa_meses entre data_admissao e data_demissao (ou data atual).',
        'Remova/mascare colunas sensíveis (e-mail pessoal) e grave o resultado em PostgreSQL + arquivos CSV Gold.',
        'Conecte os arquivos no Power BI Desktop, relacione funcionarios com departamentos e avaliacoes e construa o painel com as medidas DAX.'
      ],
      dataQuality: [
        'Garantir que desligados tenham data_demissao >= data_admissao e ativos tenham data_demissao nula.',
        'Validar distribuição de notas de satisfação entre 1 e 10.'
      ],
      portfolioDeliverables: [
        'Pipeline Python de preparação de dados para BI + Dashboard de People Analytics no Power BI.'
      ],
      recommendedCsvPreset: { themeId: 'rh', rows: 2000, mode: 'relational', messiness: 'realistic' }
    },
    {
      id: 'pbi-init-csv-logistica-torre',
      title: 'Torre de Controle Logística no Power BI (CSV → Pandas → Parquet & BI)',
      sourceType: 'csv',
      themeId: 'logistica',
      apiIds: [],
      level: 'Iniciante',
      duration: '3 a 5 dias',
      impact: 'Dashboard operacional muito valorizado',
      powerBi: true,
      powerBiGuide: {
        connection: 'Importar os arquivos Parquet/CSV Gold (fct_envios, dim_transportadoras, dim_rotas) direto no Power BI Desktop.',
        daxMeasures: [
          'OTIF % = DIVIDE(CALCULATE(COUNTROWS(fct_envios), fct_envios[atrasado] = FALSE(), fct_envios[status_entrega] = "Entregue"), CALCULATE(COUNTROWS(fct_envios), fct_envios[status_entrega] = "Entregue"))',
          'Frete Total = SUM(fct_envios[custo_frete])',
          'Custo Médio por KM = DIVIDE(SUM(fct_envios[custo_frete]), SUM(fct_envios[distancia_km]))',
          'Média Dias Atraso = CALCULATE(AVERAGE(fct_envios[dias_atraso]), fct_envios[atrasado] = TRUE())'
        ],
        visuals: [
          'Velocímetro/KPI de OTIF % (meta 85%), mapa do Brasil por UF de destino colorido por taxa de atraso.',
          'Ranking de Transportadoras (OTIF % × Frete Médio) e Pareto de principais ocorrências de atraso.'
        ]
      },
      businessProblem: 'Gestores de Supply Chain precisam enxergar rapidamente quais transportadoras, modais e estados estão estourando o prazo de entrega (SLA) e elevando o custo de frete por quilômetro.',
      architecture: [
        { stage: 'Fonte', label: 'CSVs Logística (envios, transportadoras, rotas)' },
        { stage: 'Transformação', label: 'Python + Pandas: cálculo de dias_atraso, OTIF e custo/km' },
        { stage: 'Arquivo Final', label: 'Arquivos Parquet/CSV Gold limpos' },
        { stage: 'Power BI', label: 'Torre de Controle OTIF + Mapa de Rotas' }
      ],
      stack: ['Python', 'Pandas', 'Parquet', 'Power BI', 'DAX'],
      steps: [
        'Gere o pacote relacional de Logística (5.000 linhas, modo Realista).',
        'No Pandas, calcule dias_atraso, prazo_real_dias e custo_por_km tratando envios ainda "Em Trânsito".',
        'Exporte as tabelas prontas em Parquet (o Power BI Desktop lê Parquet nativamente!) ou CSV limpo.',
        'Monte no Power BI a Torre de Controle com filtros por Modal, Transportadora e UF de Origem/Destino.'
      ],
      dataQuality: [
        'Não incluir envios em trânsito ou extraviados no denominador do OTIF sem explicitar a regra.',
        'Garantir distancia_km > 0 antes de calcular custo por km.'
      ],
      portfolioDeliverables: [
        'Script ETL em Pandas + Dashboard Logístico no Power BI com análise de Pareto de atrasos.'
      ],
      recommendedCsvPreset: { themeId: 'logistica', rows: 5000, mode: 'relational', messiness: 'realistic' }
    },
    {
      id: 'pbi-init-api-worldbank-macro',
      title: 'Panorama Econômico Mundial no Power BI (World Bank API → Pandas → PostgreSQL/BI)',
      sourceType: 'api',
      themeId: null,
      apiIds: ['worldbank'],
      level: 'Iniciante',
      duration: '3 a 4 dias',
      impact: 'Dados reais globais no Power BI',
      powerBi: true,
      powerBiGuide: {
        connection: 'Importar o arquivo indicadores_latam.parquet (ou CSV) gerado pelo Pandas direto no Power BI Desktop.',
        daxMeasures: [
          'PIB Atual (Bi USD) = DIVIDE(SUM(indicadores[pib_usd]), 1000000000)',
          'PIB per Capita = DIVIDE(SUM(indicadores[pib_usd]), SUM(indicadores[populacao]))',
          'Crescimento PIB YoY % = VAR AnoAtual = [PIB Atual (Bi USD)] VAR AnoAnt = CALCULATE([PIB Atual (Bi USD)], DATEADD(dim_ano[data], -1, YEAR)) RETURN DIVIDE(AnoAtual - AnoAnt, AnoAnt)'
        ],
        visuals: [
          'Gráfico de linhas comparando PIB e Inflação entre Brasil, México, Argentina, Chile e Colômbia (2000–2025).',
          'Gráfico de dispersão (Scatter): PIB per Capita × Expectativa de Vida com eixo de reprodução por ano!'
        ]
      },
      businessProblem: 'Compare a evolução econômica de países da América Latina (PIB, População, Inflação e Expectativa de Vida) extraindo os indicadores oficiais do Banco Mundial via API e montando um painel interativo no Power BI.',
      architecture: [
        { stage: 'Extração', label: 'Python + requests na World Bank API (4 indicadores)' },
        { stage: 'Transformação', label: 'Pandas: merge por (país, ano) + limpeza de nulos' },
        { stage: 'Carga Final', label: 'PostgreSQL + Arquivo Parquet/CSV Gold' },
        { stage: 'Power BI', label: 'Dashboard Comparativo América Latina' }
      ],
      stack: ['Python', 'Requests', 'Pandas', 'PostgreSQL', 'Parquet', 'Power BI'],
      steps: [
        'Crie uma função em Python com requests que recebe o código do indicador do Banco Mundial (PIB: NY.GDP.MKTP.CD, População: SP.POP.TOTL, Inflação: FP.CPI.TOTL.ZG, Expectativa de vida: SP.DYN.LE00.IN).',
        'Extraia os dados de 2000 em diante para 6 países da América Latina + EUA.',
        'Faça o merge dos 4 DataFrames no Pandas por (iso3, pais, ano) e calcule pib_per_capita.',
        'Salve a base consolidada no PostgreSQL e em Parquet, depois conecte no Power BI para montar gráficos comparativos e o scatter animado por ano.'
      ],
      dataQuality: [
        'Tratar anos recentes sem divulgação oficial (valores None) sem zerar o indicador.',
        'Validar tipos numéricos e unicidade da chave (iso3, ano).'
      ],
      portfolioDeliverables: [
        'Extrator parametrizado do Banco Mundial + Dashboard interativo no Power BI.'
      ]
    },
    {
      id: 'pbi-init-api-f1-championship',
      title: 'Dashboard de Fórmula 1 no Power BI (Jolpica F1 API → Pandas → PostgreSQL & BI)',
      sourceType: 'api',
      themeId: null,
      apiIds: ['jolpica_f1'],
      level: 'Iniciante',
      duration: '4 dias',
      impact: 'Portfólio criativo e apaixonante',
      powerBi: true,
      powerBiGuide: {
        connection: 'Carregar dim_pilotos.csv, dim_equipes.csv, dim_corridas.csv e fct_resultados.csv no Power BI Desktop.',
        daxMeasures: [
          'Total Pontos = SUM(fct_resultados[pontos])',
          'Vitórias = CALCULATE(COUNTROWS(fct_resultados), fct_resultados[posicao] = 1)',
          'Pódios = CALCULATE(COUNTROWS(fct_resultados), fct_resultados[posicao] <= 3)',
          'Ganho Médio de Posições = AVERAGE(fct_resultados[posicoes_ganhas])'
        ],
        visuals: [
          'Gráfico de linhas de pontos acumulados rodada a rodada (Campeonato de Pilotos e Construtores).',
          'Tabela de desempenho por piloto com Vitórias, Pódios, Abandonos (DNF) e posições ganhas na largada.'
        ]
      },
      businessProblem: 'Os dados de corridas da Fórmula 1 vêm em JSON aninhado por GP. Crie um ETL em Python que extrai temporadas completas da Jolpica F1 API, modela em Star Schema com Pandas e alimenta um dashboard completo de F1 no Power BI.',
      architecture: [
        { stage: 'Extração', label: 'Requests na Jolpica F1 API (temporadas 2022–2024)' },
        { stage: 'Normalização', label: 'Pandas: 4 tabelas (resultados, corridas, pilotos, equipes)' },
        { stage: 'Carga', label: 'PostgreSQL + CSVs dimensionais' },
        { stage: 'Power BI', label: 'Painel de Temporada & Evolução de Pontos' }
      ],
      stack: ['Python', 'Requests', 'Pandas', 'PostgreSQL', 'Power BI'],
      steps: [
        'Extraia os resultados das corridas de 1 a 3 temporadas usando paginação (limit/offset) na Jolpica F1 API.',
        'Separe o JSON aninhado em 4 DataFrames limpos: fct_resultados, dim_corridas, dim_pilotos e dim_equipes.',
        'Calcule no Pandas posicoes_ganhas = grid - posicao e flag_dnf (abandonos).',
        'Grave as 4 tabelas no PostgreSQL e em CSV, conecte no Power BI em Star Schema e crie o painel de pilotos e construtores.'
      ],
      dataQuality: [
        'Tratar pilotos que largaram do pit lane (grid == 0) para não distorcer posições ganhas.',
        'Salvar JSON bruto em cache local para evitar repetir chamadas durante o desenvolvimento.'
      ],
      portfolioDeliverables: [
        'Modelo relacional de F1 construído em Python + Dashboard visual no Power BI.'
      ]
    },
    {
      id: 'init-api-openbrewery-medallion',
      title: 'Case Clássico de Entrevista: Pipeline Open Brewery DB (Requests → Pandas → Parquet)',
      sourceType: 'api',
      themeId: null,
      apiIds: ['openbrewery'],
      level: 'Iniciante',
      duration: '3 a 4 dias',
      impact: 'Case mais pedido em entrevistas DE!',
      businessProblem: 'Inspirado no famoso teste técnico de Engenharia de Dados: consuma a API Open Brewery DB com paginação, salve os dados brutos na camada Bronze (JSON), transforme em Parquet particionado por país/estado na Silver e gere uma visão agregada Gold por tipo e localização.',
      architecture: [
        { stage: 'Extração', label: 'Python + requests paginado (Open Brewery DB)' },
        { stage: 'Bronze', label: 'Arquivos JSON brutos com timestamp de coleta' },
        { stage: 'Silver', label: 'Pandas -> Parquet particionado por country/state' },
        { stage: 'Gold', label: 'Tabela agregada (qtd cervejarias por tipo e local) + PostgreSQL' }
      ],
      stack: ['Python', 'Requests', 'Pandas', 'PyArrow (Parquet)', 'PostgreSQL / DuckDB'],
      steps: [
        'Implemente a extração paginada (?per_page=200&page=1,2,3...) com tratamento de erro e timeout até receber lista vazia.',
        'Salve o payload bruto em data/bronze/breweries_YYYYMMDD.json.',
        'Na camada Silver, limpe nomes de estados/países nulos, converta latitude/longitude para float e grave em data/silver/ usando partition_cols=["country", "state_province"].',
        'Na camada Gold, agregue a contagem de cervejarias por (country, state_province, brewery_type) e salve em Parquet e PostgreSQL.'
      ],
      dataQuality: [
        'Teste simples com assert garantindo 0 IDs duplicados na Silver.',
        'Tratamento de campos de estado ausentes ("Unknown") para não quebrar o particionamento.'
      ],
      portfolioDeliverables: [
        'Estrutura profissional bronze/silver/gold em Python puro — perfeito para responder entrevistas Júnior/Estágio!'
      ]
    },
    {
      id: 'init-api-tvmaze-series-PostgreSQL',
      title: 'Catálogo Analítico de Séries (TVMaze API → Pandas → PostgreSQL & CSV)',
      sourceType: 'api',
      themeId: null,
      apiIds: ['tvmaze'],
      level: 'Iniciante',
      duration: '3 dias',
      impact: 'Treino completo de Regex + N:N',
      businessProblem: 'Consuma centenas de séries da TVMaze API, remova tags HTML das sinopses, normalize a lista de gêneros em uma tabela ponte N:N no Pandas e carregue tudo em um banco PostgreSQL para responder perguntas analíticas com SQL.',
      architecture: [
        { stage: 'Extração', label: 'Requests paginado (?page=0..5 na TVMaze API)' },
        { stage: 'Limpeza', label: 'Pandas: Regex HTML, notas, anos e explode de gêneros' },
        { stage: 'Banco SQL', label: 'PostgreSQL (series, series_generos)' },
        { stage: 'Arquivo Final', label: 'CSV limpo de catálogo' }
      ],
      stack: ['Python', 'Requests', 'Pandas', 'Regex', 'PostgreSQL'],
      steps: [
        'Baixe 4 a 6 páginas de /shows?page=N com requests e salve o JSON bruto.',
        'Limpe tags HTML (<p>, <b>) da coluna summary com .str.replace(r"<[^>]+>", "", regex=True).',
        'Crie duas tabelas: series (1 linha por série) e series_generos (usando .explode("genres")).',
        'Carregue ambas no PostgreSQL e escreva queries SQL descobrindo quais gêneros e emissoras têm melhor nota média.'
      ],
      dataQuality: [
        'Tratar séries sem data de estreia ou sem nota média sem gerar exceções.',
        'Garantir unicidade de show_id na tabela principal.'
      ],
      portfolioDeliverables: [
        'Script ETL com limpeza de texto/HTML + consultas SQL respondidas no README.'
      ]
    },
    {
      id: 'init-api-jikan-anime-pbi',
      title: 'Mercado de Animes no Power BI (Jikan API → Pandas → PostgreSQL & Dashboard)',
      sourceType: 'api',
      themeId: null,
      apiIds: ['jikan'],
      level: 'Iniciante',
      duration: '3 a 4 dias',
      impact: 'Treino de Rate Limit + Power BI',
      powerBi: true,
      powerBiGuide: {
        connection: 'Importar animes_gold.csv e animes_generos.csv no Power BI Desktop.',
        daxMeasures: [
          'Nota Média = AVERAGE(animes_gold[score])',
          'Total Membros = SUM(animes_gold[members])',
          'Qtd Animes = DISTINCTCOUNT(animes_gold[mal_id])'
        ],
        visuals: [
          'Dispersão Popularidade (membros) × Nota Média por tipo (TV, Movie, OVA).',
          'Ranking de Estúdios e Gêneros mais bem avaliados ao longo das décadas.'
        ]
      },
      businessProblem: 'Extraia o ranking dos top 250 animes da Jikan API (MyAnimeList) respeitando rate-limits reais, normalize estúdios e gêneros com Pandas e construa um dashboard interativo no Power BI.',
      architecture: [
        { stage: 'Extração', label: 'Requests paginado + time.sleep() (Jikan API)' },
        { stage: 'Transformação', label: 'Pandas: estúdio principal, gêneros e décadas' },
        { stage: 'Carga', label: 'PostgreSQL + CSVs prontos para BI' },
        { stage: 'Power BI', label: 'Dashboard de Notas, Estúdios & Popularidade' }
      ],
      stack: ['Python', 'Requests', 'Pandas', 'PostgreSQL', 'Power BI'],
      steps: [
        'Percorra 10 páginas da Jikan API (/v4/top/anime?page=1..10&limit=25) aguardando 0.5s entre requisições e tratando HTTP 429.',
        'Extraia estúdio principal, lista de gêneros, ano, número de episódios, score e quantidade de membros.',
        'Salve em PostgreSQL e em CSVs normalizados (animes_gold.csv e animes_generos.csv) e construa o dashboard no Power BI.'
      ],
      dataQuality: [
        'Deduplicação por mal_id caso a paginação mude durante a coleta.',
        'Tratar episódios/anos nulos de obras ainda em exibição.'
      ],
      portfolioDeliverables: [
        'Coletor com controle de rate-limit + Dashboard super visual no Power BI.'
      ]
    },
    {
      id: 'init-api-freetogame-catalog',
      title: 'ETL de Mercado de Games Gratuitos (FreeToGame API → Pandas → DuckDB & Parquet)',
      sourceType: 'api',
      themeId: null,
      apiIds: ['freetogame'],
      level: 'Iniciante',
      duration: '2 a 3 dias',
      impact: 'Rápido, limpo e direto ao ponto',
      businessProblem: 'Extraia o catálogo completo de jogos gratuitos da FreeToGame API, corrija datas de lançamento inconsistentes e strings de gênero com espaços extras no Pandas, grave em Parquet e analise publishers dominantes usando DuckDB.',
      architecture: [
        { stage: 'Extração', label: 'Requests na FreeToGame API' },
        { stage: 'Limpeza', label: 'Pandas: correção de datas (dia 00) e normalização de gênero' },
        { stage: 'Arquivo Final', label: 'Parquet + CSV limpo' },
        { stage: 'SQL Local', label: 'DuckDB consultando o Parquet final' }
      ],
      stack: ['Python', 'Requests', 'Pandas', 'Parquet', 'DuckDB'],
      steps: [
        'Baixe o JSON completo de /api/games via requests e salve na pasta raw/.',
        'Inspecione release_date e genre no Pandas: corrija datas com dia "00" (ex: YYYY-MM-00 -> YYYY-MM-01) e remova espaços extras em genre.',
        'Salve a base tratada em games_tratados.parquet e rode 5 queries analíticas no DuckDB (lançamentos por ano, top publishers e divisão PC vs Browser).'
      ],
      dataQuality: [
        'Auditar quantas datas vieram corrompidas na API original e logar a correção aplicada.',
        'Garantir 0 gêneros duplicados por erro de espaço ("MMORPG" vs " MMORPG").'
      ],
      portfolioDeliverables: [
        'Projeto enxuto de 1 dia demonstrando descoberta real de sujeira em API pública.'
      ]
    },
    {
      id: 'init-api-dummyjson-erp',
      title: 'Extração Paginada de ERP Fictício (DummyJSON → Requests → Pandas → PostgreSQL)',
      sourceType: 'api',
      themeId: null,
      apiIds: ['dummyjson'],
      level: 'Iniciante',
      duration: '3 dias',
      impact: 'Domínio de paginação limit/skip',
      businessProblem: 'Simule a integração de um ERP de estoque e carrinhos consumindo todos os registros paginados da DummyJSON API, calculando valor de estoque, preço com desconto e margem simulada no Pandas para carregar no PostgreSQL.',
      architecture: [
        { stage: 'Extração', label: 'Loop while (limit/skip) na DummyJSON API' },
        { stage: 'Transformação', label: 'Pandas: estoque, preço líquido e curva ABC' },
        { stage: 'Carga Banco', label: 'PostgreSQL (produtos, carrinhos, itens_carrinho)' },
        { stage: 'Relatório', label: 'Excel / CSV final de Curva ABC de Estoque' }
      ],
      stack: ['Python', 'Requests', 'Pandas', 'PostgreSQL', 'CSV / Excel'],
      steps: [
        'Implemente um laço while usando limit=50 e skip incremental até coletar todos os produtos e carrinhos (conferindo com o campo "total").',
        'No Pandas, calcule preco_com_desconto, valor_total_estoque e classifique os produtos em Curva ABC (A: 80% do valor, B: 15%, C: 5%).',
        'Carregue as tabelas normalizadas no PostgreSQL e exporte o relatório de reposição de estoque em CSV/Excel.'
      ],
      dataQuality: [
        'Validar que len(df_produtos) == total retornado pela API (garantia de paginação completa).',
        'Checar stock >= 0 e discountPercentage entre 0 e 100.'
      ],
      portfolioDeliverables: [
        'Implementação reutilizável de extrator paginado + cálculo de Curva ABC em Pandas.'
      ]
    },
    {
      id: 'init-api-nasa-asteroides',
      title: 'Monitor de Asteroides Próximos da Terra (NASA API → Pandas → PostgreSQL & Parquet)',
      sourceType: 'api',
      themeId: null,
      apiIds: ['nasa_neo'],
      level: 'Iniciante',
      duration: '3 dias',
      impact: 'Projeto diferente que se destaca',
      businessProblem: 'Consuma a API pública da NASA (Near Earth Objects) para um intervalo de datas, desempacote o dicionário aninhado de asteroides no Pandas, identifique objetos potencialmente perigosos e armazene em PostgreSQL e Parquet.',
      architecture: [
        { stage: 'Extração', label: 'Requests na NASA NEO API (DEMO_KEY)' },
        { stage: 'Parsing', label: 'Pandas: flatten de objetos por data e aproximação' },
        { stage: 'Enriquecimento', label: 'Classificação por tamanho e distância lunar' },
        { stage: 'Saída', label: 'PostgreSQL + Arquivo Parquet final' }
      ],
      stack: ['Python', 'Requests', 'Pandas', 'PostgreSQL', 'Parquet'],
      steps: [
        'Consulte 7 dias de asteroides na NASA NEO API usando DEMO_KEY (ou solicite sua chave grátis em api.nasa.gov).',
        'Extraia nome, data_aproximacao, diametro_min_m, diametro_max_m, velocidade_kmh, distancia_km e potencialmente_perigoso.',
        'Calcule diametro_medio_m e classifique o porte do asteroide com pd.cut().',
        'Grave no PostgreSQL evitando duplicatas por neo_id e exporte em Parquet.'
      ],
      dataQuality: [
        'Converter strings numéricas da NASA (velocidade e distância vêm como string!) para float64.',
        'Salvar resposta bruta local para não estourar o limite horário da DEMO_KEY.'
      ],
      portfolioDeliverables: [
        'Pipeline completo de dados científicos da NASA com ranking dos maiores asteroides da semana.'
      ]
    },
    {
      id: 'init-api-pypi-ecossistema',
      title: 'Termômetro de Ferramentas de Dados no Power BI (PyPI Stats API → Pandas → BI)',
      sourceType: 'api',
      themeId: null,
      apiIds: ['pypistats'],
      level: 'Iniciante',
      duration: '3 dias',
      impact: 'Meta-projeto genial p/ portfólio!',
      powerBi: true,
      powerBiGuide: {
        connection: 'Importar pypi_downloads.csv (ou .parquet) no Power BI Desktop.',
        daxMeasures: [
          'Downloads Totais = SUM(pypi_downloads[downloads])',
          'Média Móvel 7d = AVERAGEX(DATESINPERIOD(pypi_downloads[date], LASTDATE(pypi_downloads[date]), -7, DAY), [Downloads Totais])',
          'Share entre Frameworks % = DIVIDE([Downloads Totais], CALCULATE([Downloads Totais], ALL(pypi_downloads[pacote])))'
        ],
        visuals: [
          'Curva de downloads diários comparando Pandas, Polars, DuckDB, PySpark, dbt-core e Apache Airflow.',
          'Análise de sazonalidade por dia da semana (quase todos caem no fim de semana — sinal de uso corporativo!).'
        ]
      },
      businessProblem: 'Acompanhe com dados reais a popularidade diária das principais bibliotecas Python de Engenharia de Dados (pandas, polars, duckdb, pyspark, dbt-core, apache-airflow) e construa um painel comparativo no Power BI.',
      architecture: [
        { stage: 'Extração', label: 'Requests na PyPI Stats API (6+ bibliotecas)' },
        { stage: 'Transformação', label: 'Pandas: consolidação, dia da semana e médias móveis' },
        { stage: 'Carga', label: 'PostgreSQL + CSV/Parquet Gold' },
        { stage: 'Power BI', label: 'Painel de Adoção do Ecossistema Python' }
      ],
      stack: ['Python', 'Requests', 'Pandas', 'PostgreSQL', 'Power BI'],
      steps: [
        'Crie uma lista com 6 a 8 bibliotecas de dados (pandas, polars, duckdb, pyspark, dbt-core, apache-airflow, pandera, great-expectations).',
        'Consulte /overall?mirrors=false para cada biblioteca usando requests com pausa curta entre chamadas.',
        'Concatene tudo em um único DataFrame Pandas, filtre category == "without_mirrors", calcule média móvel de 7 dias e variação mensal.',
        'Salve em PostgreSQL e Parquet e conecte no Power BI para visualizar a disputa entre as ferramentas!'
      ],
      dataQuality: [
        'Filtrar mirrors=false / without_mirrors para não inflar contagem com espelhos automáticos.',
        'Verificar lacunas de datas antes de calcular médias móveis.'
      ],
      portfolioDeliverables: [
        'Projeto originalíssimo que mostra interesse real no ecossistema de Engenharia de Dados + Dashboard no Power BI.'
      ]
    },

    // =========================================================================
    // 8 NOVOS PROJETOS INTERMEDIÁRIOS (Docker, Postgres, Airflow, Prefect, dbt, MinIO, Power BI)
    // =========================================================================
    {
      id: 'pbi-mid-csv-marketing-postgres',
      title: 'Marketing BI End-to-End: CSV Ads → Docker + PostgreSQL + dbt → Power BI',
      sourceType: 'csv',
      themeId: 'marketing',
      apiIds: [],
      level: 'Intermediário',
      duration: '1 a 2 semanas',
      impact: 'Fluxo completo de Analytics Eng. + BI',
      powerBi: true,
      powerBiGuide: {
        connection: 'Conectar Power BI Desktop diretamente no PostgreSQL (localhost:5432) lendo apenas o schema gold criado pelo dbt.',
        daxMeasures: [
          'Investimento = SUM(mart_marketing[custo_reais])',
          'Receita = SUM(mart_marketing[receita_atribuida])',
          'ROAS Real = DIVIDE([Receita], [Investimento])',
          'CTR Real % = DIVIDE(SUM(mart_marketing[cliques]), SUM(mart_marketing[impressoes]))',
          'CPA = DIVIDE([Investimento], SUM(mart_marketing[conversoes]))'
        ],
        visuals: [
          'Funil de Mídia (Impressões → Cliques → Conversões) e comparativo de ROAS por Plataforma e Dispositivo.',
          'Tabela de performance de Criativos A/B com formatação condicional para ROAS < 2.0.'
        ]
      },
      businessProblem: 'Substitua planilhas manuais de mídia paga por um pipeline profissional: CSVs carregados em PostgreSQL via Docker, modelados em camadas no dbt Core (métricas aditivas corretas) e conectados direto ao Power BI.',
      architecture: [
        { stage: 'Fonte', label: 'CSVs Relacionais Marketing (performance, campanhas, criativos)' },
        { stage: 'Ingestão', label: 'Python/Pandas -> PostgreSQL raw (Docker Compose)' },
        { stage: 'Transformação', label: 'dbt Core (staging → marts no schema gold)' },
        { stage: 'Power BI', label: 'Conexão direta PostgreSQL + Painel ROAS & Funil' }
      ],
      stack: ['Python', 'Pandas', 'Docker Compose', 'PostgreSQL', 'dbt Core', 'Power BI'],
      steps: [
        'Gere o pacote relacional de Marketing Digital (10.000 linhas, modo Realista).',
        'Suba um PostgreSQL em Docker Compose com schemas raw, staging e gold.',
        'Carregue os 3 CSVs no schema raw via Python/SQLAlchemy e construa no dbt Core os modelos dim_campanha, dim_criativo e fct_performance_diaria.',
        'Adicione testes dbt garantindo conversoes <= cliques <= impressoes e conecte o Power BI no schema gold para montar o dashboard de ROAS.'
      ],
      dataQuality: [
        'Manter apenas colunas aditivas na tabela fato para que o Power BI calcule CTR, CPC e ROAS corretamente em qualquer filtro.',
        'Testes dbt (not_null, unique, relationships) executando antes da atualização do BI.'
      ],
      portfolioDeliverables: [
        'Pipeline completo Docker + Postgres + dbt + Power BI pronto para demonstrar em entrevistas.'
      ],
      recommendedCsvPreset: { themeId: 'marketing', rows: 10000, mode: 'relational', messiness: 'realistic' }
    },
    {
      id: 'pbi-mid-csv-financas-postgres',
      title: 'Cockpit Financeiro & Fraude no Power BI (Airflow + Docker + Postgres + BCB)',
      sourceType: 'hybrid',
      themeId: 'financas',
      apiIds: ['bcb', 'awesomeapi'],
      level: 'Intermediário',
      duration: '1 a 2 semanas',
      impact: 'Pipeline agendado + BI Executivo',
      powerBi: true,
      powerBiGuide: {
        connection: 'Conectar Power BI ao PostgreSQL (views gold_fluxo_caixa_mensal e gold_alertas_fraude).',
        daxMeasures: [
          'Entradas BRL = CALCULATE(SUM(fct_transacoes[valor_brl]), fct_transacoes[tipo_transacao] = "Crédito")',
          'Saídas BRL = ABS(CALCULATE(SUM(fct_transacoes[valor_brl]), fct_transacoes[tipo_transacao] = "Débito"))',
          'Taxa Fraude % = DIVIDE(CALCULATE(COUNTROWS(fct_transacoes), fct_transacoes[suspeita_fraude] = TRUE()), COUNTROWS(fct_transacoes))'
        ],
        visuals: [
          'Fluxo de Caixa Mensal (Entradas, Saídas e Saldo Acumulado) corrigido por câmbio/IPCA.',
          'Painel de Monitoramento de Fraudes por categoria, horário e moeda estrangeira.'
        ]
      },
      businessProblem: 'Unifique extratos bancários multi-moeda (CSV) com séries oficiais de câmbio e inflação (BCB/AwesomeAPI) em um pipeline orquestrado no Apache Airflow + Docker, gravando no PostgreSQL para alimentar um cockpit financeiro no Power BI.',
      architecture: [
        { stage: 'Orquestração', label: 'Apache Airflow em Docker Compose' },
        { stage: 'Fontes', label: 'CSV Finanças + Banco Central (IPCA) + AwesomeAPI (USD/EUR)' },
        { stage: 'DW', label: 'PostgreSQL (tabelas conciliadas em BRL)' },
        { stage: 'Power BI', label: 'Cockpit de Fluxo de Caixa Real & Antifraude' }
      ],
      stack: ['Python', 'Requests', 'Pandas', 'Docker Compose', 'Apache Airflow', 'PostgreSQL', 'Power BI'],
      steps: [
        'Gere o pacote relacional de Finanças (10.000 linhas, modo Realista).',
        'Suba Airflow + PostgreSQL via Docker Compose e crie tasks separadas para ingestão do CSV, coleta de câmbio/IPCA e conciliação em BRL.',
        'Valide os dados com Pandera e grave as tabelas Gold no PostgreSQL com upsert.',
        'Conecte o Power BI ao PostgreSQL e construa 2 páginas: Fluxo de Caixa Real e Monitor de Fraudes.'
      ],
      dataQuality: [
        'Auditoria contábil: total de transações aprovadas no raw == total na camada gold.',
        'Forward-fill de cotações em finais de semana antes de converter compras USD/EUR.'
      ],
      portfolioDeliverables: [
        'DAG do Airflow + banco PostgreSQL containerizado + Dashboard Financeiro no Power BI.'
      ],
      recommendedCsvPreset: { themeId: 'financas', rows: 10000, mode: 'relational', messiness: 'realistic' }
    },
    {
      id: 'pbi-mid-api-focus-bcb-airflow',
      title: 'Boletim Focus Automatizado: Airflow + Docker + PostgreSQL + Power BI',
      sourceType: 'api',
      themeId: null,
      apiIds: ['bcb_olinda_focus', 'bcb'],
      level: 'Intermediário',
      duration: '1 a 2 semanas',
      impact: 'Dados oficiais do BCB em tempo real',
      powerBi: true,
      powerBiGuide: {
        connection: 'Conectar Power BI ao PostgreSQL lendo as expectativas do Boletim Focus cruzadas com o IPCA/Selic realizados.',
        daxMeasures: [
          'Mediana Expectativa IPCA = AVERAGE(focus_expectativas[mediana])',
          'Desvio Previsão vs Realizado = [Mediana Expectativa IPCA] - [IPCA Realizado 12m]'
        ],
        visuals: [
          'Evolução semanal das expectativas de mercado para IPCA, PIB, Câmbio e Selic.',
          'Comparativo: o que o mercado previa no início do ano vs o dado oficial realizado.'
        ]
      },
      businessProblem: 'Toda segunda-feira o Banco Central divulga o Boletim Focus com as projeções do mercado para IPCA, Selic, PIB e Dólar. Automatize a extração OData no Airflow (Docker), persista o histórico no PostgreSQL e exiba em um painel macroeconômico no Power BI.',
      architecture: [
        { stage: 'Orquestração', label: 'Apache Airflow (agendamento semanal toda segunda)' },
        { stage: 'Extração', label: 'API Olinda Focus (OData) + BCB SGS realizados' },
        { stage: 'DW', label: 'PostgreSQL em Docker (Upsert por indicador/data)' },
        { stage: 'Power BI', label: 'Painel Macroeconômico Previsto vs Realizado' }
      ],
      stack: ['Python', 'Requests', 'Pandas', 'Docker Compose', 'Apache Airflow', 'PostgreSQL', 'Power BI'],
      steps: [
        'Suba Airflow + PostgreSQL com Docker Compose.',
        'Escreva uma task Python que consulta a API Olinda do Boletim Focus usando filtros OData para IPCA, Selic, PIB Total e Câmbio.',
        'Em paralelo, colete os valores realizados na API SGS do Banco Central e persista tudo no PostgreSQL sem duplicatas.',
        'Conecte o Power BI ao PostgreSQL e construa o painel comparando a trajetória das expectativas ao longo do ano.'
      ],
      dataQuality: [
        'Checagem de frescor: validar se a data mais recente da coleta corresponde à última segunda-feira útil.',
        'Tipagem estrita de valores decimais e datas.'
      ],
      portfolioDeliverables: [
        'Pipeline semanal real de dados econômicos brasileiros + Dashboard no Power BI.'
      ]
    },
    {
      id: 'mid-api-openmeteo-air-prefect',
      title: 'Monitor Ambiental das Capitais: Open-Meteo Ar & Clima + Prefect + Docker + DuckDB',
      sourceType: 'api',
      themeId: null,
      apiIds: ['openmeteo_air', 'openmeteo'],
      level: 'Intermediário',
      duration: '1 semana',
      impact: 'Orquestração moderna com Prefect',
      businessProblem: 'Monitore simultaneamente temperatura, chuva e poluentes (PM2.5, PM10, AQI) nas 15 maiores capitais do Brasil usando Prefect em Docker, validando leituras com Pandera e gravando Parquet particionado para consultas rápidas em DuckDB.',
      architecture: [
        { stage: 'Orquestração', label: 'Prefect Flows & Tasks em Docker (retries automáticos)' },
        { stage: 'APIs', label: 'Open-Meteo Clima + Open-Meteo Air Quality (15 capitais)' },
        { stage: 'Qualidade', label: 'Pandera validando faixas físicas e nulos' },
        { stage: 'Storage/SQL', label: 'Parquet particionado por UF/data + DuckDB' }
      ],
      stack: ['Python', 'Requests', 'Pandas', 'Prefect', 'Docker', 'Pandera', 'DuckDB'],
      steps: [
        'Monte uma tabela de 15 capitais brasileiras com latitude, longitude e UF.',
        'Crie um Flow Prefect com tasks paralelas (.map) que consultam Clima e Qualidade do Ar na Open-Meteo para cada capital.',
        'Una os dois datasets por (cidade, timestamp), valide com Pandera e grave Parquet particionado por uf/ano/mes.',
        'Gere alertas automáticos no log quando PM2.5 ou AQI ultrapassar limiares críticos da OMS.'
      ],
      dataQuality: [
        'Retries automáticos do Prefect com exponential backoff em falhas temporárias de rede.',
        'Consistência de fuso horário (America/Sao_Paulo) entre as duas APIs.'
      ],
      portfolioDeliverables: [
        'Flow Prefect containerizado com UI de monitoramento e relatório ambiental das capitais.'
      ]
    },
    {
      id: 'mid-api-senado-dbt-postgres',
      title: 'Pipeline Legislativo Unificado: Senado + Câmara → Docker + PostgreSQL + dbt',
      sourceType: 'api',
      themeId: null,
      apiIds: ['senado', 'camara', 'ibge'],
      level: 'Intermediário',
      duration: '1 a 2 semanas',
      impact: 'Harmonização de múltiplas APIs reais',
      businessProblem: 'A API do Senado e a API da Câmara possuem nomes de campos, aninhamentos e códigos completamente diferentes. Construa um pipeline em Docker + PostgreSQL + dbt que unifica parlamentares das duas casas em um modelo canônico enriquecido com dados do IBGE.',
      architecture: [
        { stage: 'Fontes', label: 'API Senado Federal + API Câmara + API IBGE' },
        { stage: 'Ingestão', label: 'Python/Requests -> PostgreSQL (schema raw)' },
        { stage: 'Harmonização', label: 'dbt Core (stg_senado + stg_camara → dim_parlamentares)' },
        { stage: 'Marts', label: 'Análise de bancadas por partido, UF e região' }
      ],
      stack: ['Python', 'Requests', 'Pandas', 'Docker Compose', 'PostgreSQL', 'dbt Core'],
      steps: [
        'Suba o PostgreSQL em Docker e crie extratores independentes para Senado, Câmara e IBGE.',
        'Carregue os dados crus no schema raw do PostgreSQL preservando o histórico.',
        'No dbt Core, crie stg_senadores e stg_deputados padronizando colunas (nome, partido, uf, casa_legislativa) e una ambos com UNION ALL em dim_parlamentares.',
        'Enriqueça com macrorregião do IBGE e crie testes dbt garantindo que todas as UFs são válidas.'
      ],
      dataQuality: [
        'Testes dbt de accepted_values para casa_legislativa ("Senado", "Câmara") e siglas de UF.',
        'Documentação de linhagem mostrando a união das 3 fontes públicas.'
      ],
      portfolioDeliverables: [
        'Exemplo real de integração de fontes heterogêneas com dbt Core + Docker.'
      ]
    },
    {
      id: 'mid-api-openalex-polars-minio',
      title: 'Data Lake Científico: OpenAlex API + Polars + MinIO (S3) + DuckDB',
      sourceType: 'api',
      themeId: null,
      apiIds: ['openalex'],
      level: 'Intermediário',
      duration: '1 semana',
      impact: 'Polars + Object Storage S3 local',
      businessProblem: 'Extraia milhares de artigos científicos sobre Inteligência Artificial e Engenharia de Dados da OpenAlex usando paginação por cursor, processe em alta velocidade com Polars, armazene no MinIO (S3 local) e analise instituições mais citadas.',
      architecture: [
        { stage: 'Extração', label: 'OpenAlex API com Cursor Pagination (NDJSON)' },
        { stage: 'Object Storage', label: 'MinIO S3 (Docker) — buckets bronze e silver' },
        { stage: 'Engine Rápida', label: 'Polars LazyFrame (unnest + explode de autores/instituições)' },
        { stage: 'Analytics', label: 'DuckDB consultando Parquet direto no MinIO' }
      ],
      stack: ['Python', 'Requests', 'Polars', 'Docker Compose', 'MinIO (S3)', 'DuckDB'],
      steps: [
        'Suba o MinIO via Docker Compose e crie os buckets bronze e silver.',
        'Colete 2.000+ artigos da OpenAlex usando cursor pagination salvando NDJSON compactado no bucket bronze.',
        'Use Polars para normalizar autores, países das universidades e citações por ano, salvando em Parquet no bucket silver.',
        'Consulte via DuckDB quais universidades brasileiras mais publicam e recebem citações em IA e Dados.'
      ],
      dataQuality: [
        'Respeitar o "polite pool" da OpenAlex enviando e-mail de contato no header User-Agent.',
        'Deduplicar artigos pelo openalex_id.'
      ],
      portfolioDeliverables: [
        'Pipeline moderno com Polars + MinIO S3 + DuckDB (100% gratuito e local).'
      ]
    },
    {
      id: 'mid-api-hackernews-async',
      title: 'Ingestão Concorrente em Python: Hacker News API + Airflow + PostgreSQL',
      sourceType: 'api',
      themeId: null,
      apiIds: ['hackernews'],
      level: 'Intermediário',
      duration: '1 semana',
      impact: 'Performance de extração concorrente',
      businessProblem: 'A API do Hacker News exige 1 chamada HTTP para cada notícia. Fazer 300 chamadas sequenciais leva minutos; implemente um coletor paralelo (asyncio/httpx ou ThreadPoolExecutor) orquestrado no Airflow salvando snapshots horários no PostgreSQL para rastrear notícias virais.',
      architecture: [
        { stage: 'Extração Paralela', label: 'Python asyncio/httpx ou Threads (300 top stories)' },
        { stage: 'Orquestração', label: 'Apache Airflow (Docker) rodando de hora em hora' },
        { stage: 'Persistência', label: 'PostgreSQL (snapshots de pontuação & comentários)' },
        { stage: 'Analytics', label: 'SQL Window Functions: velocidade de subida (pontos/hora)' }
      ],
      stack: ['Python', 'httpx / asyncio', 'Pandas', 'Apache Airflow', 'Docker Compose', 'PostgreSQL'],
      steps: [
        'Implemente primeiro uma coleta sequencial de 100 itens medindo o tempo, e depois a versão concorrente com asyncio + httpx (ou ThreadPoolExecutor) comparando o ganho de velocidade.',
        'Suba Airflow + PostgreSQL em Docker e agende a coleta horária das top stories.',
        'Grave snapshots (story_id, collected_at, score, comments) no PostgreSQL para acompanhar a curva de viralização de cada tema (AI, Python, Rust, SQL).'
      ],
      dataQuality: [
        'Usar semáforo (ex: máximo 15 requisições simultâneas) para não sobrecarregar a API.',
        'Ignorar itens deletados/nulos sem interromper o lote.'
      ],
      portfolioDeliverables: [
        'Benchmark real de extração sequencial vs concorrente + DAG Airflow gravando séries temporais no Postgres.'
      ]
    },
    {
      id: 'mid-csv-saude-polars-duckdb-pbi',
      title: 'Gestão Hospitalar de Alta Performance (CSV 50k → Polars + DuckDB → Power BI)',
      sourceType: 'csv',
      themeId: 'saude',
      apiIds: [],
      level: 'Intermediário',
      duration: '1 semana',
      impact: 'Benchmark Polars + Dashboard Power BI',
      powerBi: true,
      powerBiGuide: {
        connection: 'Importar os arquivos Parquet Gold (fct_atendimentos, dim_pacientes, dim_medicos) gerados pelo Polars no Power BI Desktop.',
        daxMeasures: [
          'Espera Mediana (min) = MEDIAN(fct_atendimentos[tempo_espera_min])',
          'Espera P90 (min) = PERCENTILE.INC(fct_atendimentos[tempo_espera_min], 0.90)',
          'Taxa Internação % = DIVIDE(CALCULATE(COUNTROWS(fct_atendimentos), fct_atendimentos[internacao] = TRUE()), COUNTROWS(fct_atendimentos))',
          'Custo Médio = AVERAGE(fct_atendimentos[custo_atendimento])'
        ],
        visuals: [
          'Painel de Pronto-Socorro: Espera Mediana vs P90 por Turno/Especialidade e Mapa de Calor Hora × Dia da Semana.',
          'Análise Financeira Clínica: Custo Total e Custo Médio por Convênio e Faixa Etária.'
        ]
      },
      businessProblem: 'Processe rapidamente 50.000 atendimentos hospitalares em modo Caótico usando Polars (comparando velocidade e RAM contra Pandas), gere camadas Star Schema em Parquet/DuckDB e entregue um dashboard hospitalar no Power BI.',
      architecture: [
        { stage: 'Fonte', label: 'Pacote Relacional Saúde (50.000 linhas, modo Caótico)' },
        { stage: 'Processamento', label: 'Polars Lazy API (vs benchmark Pandas)' },
        { stage: 'Armazenamento', label: 'Parquet otimizado + DuckDB' },
        { stage: 'Power BI', label: 'Dashboard de SLA Hospitalar (p90) & Custos' }
      ],
      stack: ['Python', 'Polars', 'Pandas (benchmark)', 'DuckDB', 'Parquet', 'Power BI'],
      steps: [
        'Gere o pacote relacional de Saúde com 50.000 linhas em modo Caótico.',
        'Implemente a limpeza completa (datas invertidas, outliers de custo/espera, faixas etárias) em Polars e cronometre contra a mesma lógica em Pandas.',
        'Valide as agregações via SQL no DuckDB e exporte o Star Schema em Parquet.',
        'Conecte no Power BI e crie o dashboard com percentil 90 de espera, taxa de internação e custos por convênio.'
      ],
      dataQuality: [
        'Auditoria de integridade clínica: 0 registros com data_alta anterior a data_entrada na Gold.',
        'Tabela comparativa no README: tempo e memória Pandas vs Polars.'
      ],
      portfolioDeliverables: [
        'Benchmark reproduzível Pandas vs Polars + Dashboard Hospitalar no Power BI.'
      ],
      recommendedCsvPreset: { themeId: 'saude', rows: 50000, mode: 'relational', messiness: 'chaotic' }
    },

    // =========================================================================
    // 6 NOVOS PROJETOS AVANÇADOS (Lakehouse, Spark, Iceberg, Delta, Kafka, ClickHouse, Terraform, Power BI)
    // =========================================================================
    {
      id: 'pbi-adv-lakehouse-ecommerce-pbi',
      title: 'Da Ingestão ao Power BI: Airflow + MinIO + PySpark + dbt + Postgres → Power BI',
      sourceType: 'hybrid',
      themeId: 'ecommerce',
      apiIds: ['ibge', 'awesomeapi', 'brasilapi'],
      level: 'Avançado',
      duration: '2 a 3 semanas',
      impact: 'Projeto End-to-End Completo!',
      powerBi: true,
      powerBiGuide: {
        connection: 'Conectar Power BI diretamente na camada Gold do PostgreSQL (Serving Layer) populada pelo dbt/Airflow.',
        daxMeasures: [
          'Receita USD = SUM(mart_vendas_exec[valor_total_usd])',
          'Receita BRL = SUM(mart_vendas_exec[valor_total_brl])',
          'Efeito Feriado % = DIVIDE(CALCULATE([Receita BRL], mart_vendas_exec[eh_feriado] = TRUE()), [Receita BRL])',
          'Clientes Recorrentes = CALCULATE(DISTINCTCOUNT(mart_vendas_exec[cliente_id]), mart_vendas_exec[qtd_pedidos_cliente] > 1)'
        ],
        visuals: [
          'Visão Executiva Multi-Moeda (toggle BRL/USD), Mapa IBGE por Região e Matriz RFM de Clientes.',
          'Página de Saúde do Pipeline: exibe a tabela audit_pipeline_runs do PostgreSQL mostrando status e linhas processadas no Airflow!'
        ]
      },
      businessProblem: 'Mostre domínio de ponta a ponta da cadeia de dados: desde a ingestão bruta de 50k pedidos + 3 APIs públicas no MinIO (S3), transformação distribuída em PySpark, modelagem Gold com dbt no PostgreSQL (tudo orquestrado pelo Airflow em Docker) até um dashboard executivo e de observabilidade no Power BI.',
      architecture: [
        { stage: 'Orquestração', label: 'Apache Airflow (Docker Compose)' },
        { stage: 'Data Lake S3', label: 'MinIO (CSVs 50k + IBGE + Câmbio + Feriados)' },
        { stage: 'Processamento', label: 'PySpark (Bronze → Silver Parquet)' },
        { stage: 'Serving DW', label: 'PostgreSQL + dbt Core (Marts Gold + Auditoria)' },
        { stage: 'Power BI', label: 'Dashboard Executivo Multi-Moeda + Aba de Observabilidade' }
      ],
      stack: ['Docker Compose', 'Apache Airflow', 'MinIO (S3)', 'PySpark', 'PostgreSQL', 'dbt Core', 'Power BI'],
      steps: [
        'Suba a stack completa em Docker Compose (Airflow, MinIO, Spark e PostgreSQL).',
        'Gere o pacote relacional de E-commerce com 50.000 linhas em modo Realista e configure a DAG do Airflow para ingerir os CSVs + APIs do IBGE, AwesomeAPI e BrasilAPI no bucket bronze do MinIO.',
        'Escreva jobs PySpark que limpam, padronizam municípios IBGE e convertem pedidos para BRL/USD gravando Parquet na camada silver.',
        'Carregue a Silver para o PostgreSQL, modele os marts executivos e a tabela de auditoria no dbt Core com testes automatizados.',
        'Conecte o Power BI no PostgreSQL Gold e crie o dashboard executivo + uma aba de Observabilidade do Pipeline!'
      ],
      dataQuality: [
        'Tabela de auditoria de execuções (linhas lidas, descartadas, duração e status) exposta até no Power BI.',
        'Testes dbt + validação de 100% de match com municípios do IBGE.'
      ],
      portfolioDeliverables: [
        'Projeto flagship cobrindo literalmente todas as etapas do ciclo de vida dos dados (Ingestão → Lake → Spark → dbt → BI).'
      ],
      recommendedCsvPreset: { themeId: 'ecommerce', rows: 50000, mode: 'relational', messiness: 'realistic' }
    },
    {
      id: 'adv-api-openbrewery-airflow-spark',
      title: 'Case Enterprise Open Brewery: Airflow + PySpark + Delta Lake + Great Expectations',
      sourceType: 'api',
      themeId: null,
      apiIds: ['openbrewery', 'restcountries'],
      level: 'Avançado',
      duration: '2 semanas',
      impact: 'Nível Sênior do teste técnico clássico',
      businessProblem: 'Eleve o famoso case da Open Brewery DB ao nível de produção corporativa: orquestração em Airflow (Docker), enriquecimento com REST Countries, processamento em PySpark gravando em Delta Lake (ACID) e validação automatizada com Great Expectations + alertas de falha.',
      architecture: [
        { stage: 'Orquestração', label: 'Apache Airflow (Docker) + Retries & Callbacks' },
        { stage: 'Bronze S3', label: 'MinIO S3 (JSON paginado Open Brewery + REST Countries)' },
        { stage: 'Silver Delta', label: 'PySpark + Delta Lake particionado por país/estado' },
        { stage: 'Quality Gate', label: 'Great Expectations gerando Data Docs HTML' },
        { stage: 'Gold', label: 'Tabela Delta agregada + CI no GitHub Actions' }
      ],
      stack: ['Docker Compose', 'Apache Airflow', 'MinIO (S3)', 'PySpark', 'Delta Lake', 'Great Expectations', 'GitHub Actions'],
      steps: [
        'Containerize Airflow, MinIO e PySpark + Delta Lake com Docker Compose.',
        'Crie a DAG paginando a Open Brewery DB e cruzando países com a REST Countries API para adicionar região e população.',
        'Implemente a camada Silver em Delta Lake com MERGE idempotente e particionamento por country.',
        'Adicione uma task Great Expectations validando unicidade de ID, coordenadas válidas e tipos permitidos de cervejaria antes de gerar a Gold.',
        'Configure testes unitários PySpark com pytest rodando automaticamente no GitHub Actions.'
      ],
      dataQuality: [
        'Great Expectations Data Docs versionados como evidência visual de qualidade.',
        'Circuit breaker: se a API devolver < 50% do volume histórico, o pipeline aborta antes de sobrescrever a Gold.'
      ],
      portfolioDeliverables: [
        'Versão nível sênior do teste técnico mais conhecido do mercado de dados brasileiro.'
      ]
    },
    {
      id: 'adv-kafka-streaming-clickhouse-pbi',
      title: 'Streaming Analytics em Tempo Real: Redpanda + ClickHouse + Power BI',
      sourceType: 'csv',
      themeId: 'streaming',
      apiIds: [],
      level: 'Avançado',
      duration: '2 semanas',
      impact: 'Arquitetura Real-Time + OLAP + BI',
      powerBi: true,
      powerBiGuide: {
        connection: 'Conectar Power BI ao ClickHouse via driver ODBC oficial (ou exportar snapshots Gold/PostgreSQL para atualização agendada).',
        daxMeasures: [
          'Horas Assistidas = DIVIDE(SUM(views_agg[minutos_assistidos]), 60)',
          'Taxa Conclusão % = DIVIDE(SUM(views_agg[sessoes_concluidas]), SUM(views_agg[total_sessoes]))',
          'Usuários Ativos (DAU) = DISTINCTCOUNT(views_agg[usuario_id])'
        ],
        visuals: [
          'Painel de Audiência por Hora, Top Títulos em Alta, Retenção por Plano (Básico vs 4K) e distribuição por Dispositivo.'
        ]
      },
      businessProblem: 'Plataformas de vídeo precisam monitorar em tempo real quais títulos estão bombando, onde os usuários abandonam episódios e qual a carga por dispositivo. Transmita o CSV de Streaming via Redpanda (Kafka) para o ClickHouse com Materialized Views e conecte no Power BI.',
      architecture: [
        { stage: 'Produtor', label: 'Python Stream Producer (CSV Streaming 50k eventos)' },
        { stage: 'Broker', label: 'Redpanda / Kafka (Docker Compose)' },
        { stage: 'OLAP Engine', label: 'ClickHouse (Kafka Engine + MergeTree + MVs)' },
        { stage: 'Consumo BI', label: 'Power BI / Grafana monitorando engajamento' }
      ],
      stack: ['Python', 'Docker Compose', 'Redpanda (Kafka)', 'ClickHouse', 'SQL OLAP', 'Power BI'],
      steps: [
        'Gere o pacote relacional de Streaming com 50.000 linhas.',
        'Suba Redpanda e ClickHouse via Docker Compose e carregue catalogo.csv e usuarios.csv como tabelas de dimensão no ClickHouse.',
        'Crie um produtor Python enviando visualizacoes.csv em ritmo acelerado para o tópico streaming_plays.',
        'Configure a Kafka Engine e Materialized Views no ClickHouse agregando minutos assistidos e taxa de conclusão por minuto/título e conecte no Power BI.'
      ],
      dataQuality: [
        'Validar minutos_assistidos >= 0 e tratar eventos fora de ordem por timestamp do evento.',
        'Medir latência ponta a ponta entre publicação no Redpanda e disponibilidade na consulta OLAP.'
      ],
      portfolioDeliverables: [
        'Pipeline Real-Time Analytics em Docker com ClickHouse + Dashboard de engajamento.'
      ],
      recommendedCsvPreset: { themeId: 'streaming', rows: 50000, mode: 'relational', messiness: 'realistic' }
    },
    {
      id: 'adv-spark-logistica-geo-iceberg',
      title: 'Torre Logística Preditiva: PySpark + Apache Iceberg + Airflow + Open-Meteo',
      sourceType: 'hybrid',
      themeId: 'logistica',
      apiIds: ['openmeteo', 'ibge'],
      level: 'Avançado',
      duration: '2 a 3 semanas',
      impact: 'Lakehouse Geoespacial & Clima',
      businessProblem: 'Una 50.000 envios logísticos com séries históricas de chuva da Open-Meteo e malha oficial do IBGE em um Lakehouse Apache Iceberg orquestrado pelo Airflow, criando uma tabela de features pronta para prever atrasos por corredor e clima.',
      architecture: [
        { stage: 'Orquestração', label: 'Apache Airflow (Docker Compose)' },
        { stage: 'Fontes', label: 'CSVs Logística (50k) + Open-Meteo Clima + IBGE' },
        { stage: 'Lakehouse', label: 'PySpark + Apache Iceberg no MinIO S3' },
        { stage: 'Feature Table', label: 'Gold Iceberg: SLA ajustado pelo clima + Risco de rota' }
      ],
      stack: ['Docker Compose', 'Apache Airflow', 'MinIO (S3)', 'PySpark', 'Apache Iceberg', 'Open-Meteo API'],
      steps: [
        'Gere o pacote relacional de Logística (50.000 linhas, modo Realista) e suba a stack Airflow + MinIO + Spark/Iceberg.',
        'Orquestre a coleta deduplicada de histórico de chuvas da Open-Meteo para as capitais de destino e municípios do IBGE.',
        'No PySpark, grave envios e clima em tabelas Apache Iceberg particionadas por mês e realize o join por (destino_uf/cidade, data).',
        'Construa a tabela Gold separando atrasos climáticos de atrasos operacionais e demonstrando Iceberg Partition Evolution e Time Travel.'
      ],
      dataQuality: [
        'Auditoria de match geográfico e temporal (100% dos envios entregues associados à condição climática do dia).',
        'Compactação periódica de arquivos Iceberg (rewrite_data_files).'
      ],
      portfolioDeliverables: [
        'Lakehouse Iceberg real cruzando dados operacionais com dados meteorológicos públicos.'
      ],
      recommendedCsvPreset: { themeId: 'logistica', rows: 50000, mode: 'relational', messiness: 'realistic' }
    },
    {
      id: 'adv-api-usgs-kafka-delta-stream',
      title: 'Streaming Sísmico Global: USGS GeoJSON → Redpanda → PySpark Streaming → Delta Lake',
      sourceType: 'api',
      themeId: null,
      apiIds: ['usgs'],
      level: 'Avançado',
      duration: '2 semanas',
      impact: 'Dados reais ao vivo + Streaming CDC',
      businessProblem: 'Transforme o feed vivo de terremotos do USGS (atualizado a cada minuto) em uma arquitetura de streaming real: um coletor publica apenas eventos novos/atualizados no Redpanda, o PySpark Structured Streaming aplica MERGE (Upsert) em Delta Lake e dispara alertas para tremores fortes.',
      architecture: [
        { stage: 'Poller Vivo', label: 'Python Poller (USGS GeoJSON -> deduplicação por updated)' },
        { stage: 'Streaming', label: 'Redpanda / Kafka (tópico usgs_earthquakes)' },
        { stage: 'Spark Stream', label: 'PySpark foreachBatch + Delta Lake MERGE (Upsert)' },
        { stage: 'Alerting', label: 'Webhook Discord/Slack quando magnitude >= 5.5' }
      ],
      stack: ['Python', 'Requests', 'Docker Compose', 'Redpanda (Kafka)', 'PySpark Structured Streaming', 'Delta Lake'],
      steps: [
        'Suba Redpanda e PySpark + Delta Lake em Docker Compose.',
        'Escreva um produtor Python que consulta o feed all_hour.geojson do USGS a cada 60 segundos e publica no Redpanda apenas eventos novos ou com campo "updated" alterado.',
        'Consuma o tópico com PySpark Structured Streaming usando foreachBatch() para executar DeltaTable.merge() atualizando revisões de magnitude sem duplicar.',
        'Envie notificação automática (ou registre em tabela de alertas críticos) sempre que magnitude >= 5.5.'
      ],
      dataQuality: [
        'Checkpointing de streaming + idempotência no foreachBatch garantem exatamente 1 registro atualizado por event_id.',
        'Validação de coordenadas geográficas (lat/lon) e magnitude não nula.'
      ],
      portfolioDeliverables: [
        'Sistema real de streaming consumindo eventos reais do mundo inteiro com Delta Lake Upsert.'
      ]
    },
    {
      id: 'adv-csv-rh-governanca-terraform',
      title: 'Plataforma Governada LGPD: Terraform + Docker + Airflow + dbt + Power BI',
      sourceType: 'hybrid',
      themeId: 'rh',
      apiIds: ['brasilapi'],
      level: 'Avançado',
      duration: '2 a 3 semanas',
      impact: 'Diferencial raro: IaC + LGPD + BI',
      powerBi: true,
      powerBiGuide: {
        connection: 'Conectar Power BI usando um usuário PostgreSQL de leitura restrita (role bi_reader) que enxerga apenas a camada Gold anonimizada!',
        daxMeasures: [
          'Turnover 12m % = DIVIDE(CALCULATE(COUNTROWS(mart_people), mart_people[ativo] = FALSE()), COUNTROWS(mart_people))',
          'Equidade Salarial (Razão) = DIVIDE(AVERAGE(mart_people[salario_base]), CALCULATE(AVERAGE(mart_people[salario_base]), ALLEXCEPT(mart_people, mart_people[cargo], mart_people[senioridade])))'
        ],
        visuals: [
          'Dashboard seguro de People Analytics sem nenhuma PII exposta, focado em retenção, equidade salarial e sobrecarga por área.'
        ]
      },
      businessProblem: 'Construa uma plataforma de People Analytics digna de auditoria: infraestrutura provisionada como código com Terraform (buckets MinIO e roles PostgreSQL), mascaramento determinístico de PII (LGPD) na camada Silver, orquestração Airflow + dbt e consumo seguro no Power BI via usuário com permissão mínima.',
      architecture: [
        { stage: 'IaC', label: 'Terraform provisionando buckets MinIO + roles/schemas Postgres' },
        { stage: 'Orquestração', label: 'Apache Airflow (Docker) ingerindo CSV RH + BrasilAPI' },
        { stage: 'Segurança LGPD', label: 'Pseudonimização PII + Separação de Schemas (RBAC)' },
        { stage: 'Modelagem', label: 'dbt Core com Data Contracts & Testes de Zero-PII' },
        { stage: 'Power BI', label: 'Role bi_reader conectada apenas ao schema Gold' }
      ],
      stack: ['Terraform (IaC)', 'Docker Compose', 'Apache Airflow', 'MinIO (S3)', 'PostgreSQL (RBAC)', 'dbt Core', 'Power BI'],
      steps: [
        'Gere o pacote relacional de RH (15.000 linhas, modo Caótico) e suba MinIO + PostgreSQL + Airflow em Docker.',
        'Escreva scripts Terraform locais criando os buckets no MinIO e dois papéis no PostgreSQL: role etl_writer (acesso total) e role bi_reader (SELECT apenas no schema gold).',
        'No Airflow, aplique hash SHA-256 com salt secreto nas colunas PII (nome, email) antes de gravar na Silver.',
        'Crie modelos Gold no dbt com teste customizado confirmando que nenhuma coluna contém padrões de e-mail/CPF e conecte o Power BI usando a role bi_reader.'
      ],
      dataQuality: [
        'Segurança by design: o usuário do Power BI literalmente não tem permissão SQL para consultar tabelas raw com PII.',
        'Infraestrutura 100% versionada em Terraform + Docker.'
      ],
      portfolioDeliverables: [
        'Projeto diferenciado unindo Engenharia de Dados, Segurança/LGPD, Infraestrutura como Código (Terraform) e Power BI.'
      ],
      recommendedCsvPreset: { themeId: 'rh', rows: 15000, mode: 'relational', messiness: 'chaotic' }
    }
  ];

  // Also enrich selected existing projects with Power BI metadata so filtering by Power BI is comprehensive
  const EXISTING_PBI_IDS = new Set([
    'de-ecommerce-medallion',
    'de-saude-dw',
    'de-logistica-otif',
    'de-marketing-roas',
    'api-macro-brasil',
    'api-camara-transparencia'
  ]);

  if (DF.projectsData) {
    DF.projectsData.apis.push(...EXTRA_APIS);
    DF.projectsData.projects.forEach((p) => {
      if (EXISTING_PBI_IDS.has(p.id)) {
        p.powerBi = true;
      }
    });
    DF.projectsData.projects.push(...EXTRA_PROJECTS);
  }
})(window.DataForge);
