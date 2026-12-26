/* ============================================================================
 * DataForge Studio — Data Engineering Project Ideas (CSV & Public APIs) + API Hub
 * ============================================================================ */
window.DataForge = window.DataForge || {};

(function (DF) {
  'use strict';

  const PUBLIC_APIS = [
    {
      id: 'ibge',
      name: 'IBGE Localidades & SIDRA',
      category: 'Brasil & Demografia',
      auth: 'Sem chave (Grátis)',
      format: 'JSON',
      baseUrl: 'https://servicodados.ibge.gov.br/api/v1/localidades/municipios',
      docsUrl: 'https://servicodados.ibge.gov.br/api/docs',
      description: 'API oficial do IBGE com todos os municípios, estados, regiões, microrregiões e agregados estatísticos (população, PIB, IPCA).',
      engineeringNotes: 'Payload leve para localidades (~5.570 municípios); ideal para criar uma tabela Dimensão Geográfica (dim_municipios) e enriquecer CSVs por cidade/UF.',
      snippet: `import requests\nimport pandas as pd\n\nurl = "https://servicodados.ibge.gov.br/api/v1/localidades/municipios"\nresp = requests.get(url, timeout=30)\nresp.raise_for_status()\n\ndf_mun = pd.json_normalize(resp.json())\ndf_dim_geo = df_mun[[\n    "id", "nome",\n    "microrregiao.mesorregiao.UF.sigla",\n    "microrregiao.mesorregiao.UF.regiao.nome"\n]].rename(columns={\n    "id": "ibge_id", "nome": "cidade",\n    "microrregiao.mesorregiao.UF.sigla": "uf",\n    "microrregiao.mesorregiao.UF.regiao.nome": "regiao"\n})\nprint(df_dim_geo.head())`
    },
    {
      id: 'brasilapi',
      name: 'BrasilAPI',
      category: 'Brasil & Utilidades',
      auth: 'Sem chave (Grátis)',
      format: 'JSON',
      baseUrl: 'https://brasilapi.com.br/api/feriados/v1/2026',
      docsUrl: 'https://brasilapi.com.br/docs',
      description: 'Reúne endpoints comunitários de alta disponibilidade para Feriados Nacionais, Bancos, CEP, CNPJ, DDD, Tabela FIPE e Taxas (Selic/CDI).',
      engineeringNotes: 'Excelente para enriquecer dim_calendario com feriados nacionais ou validar códigos bancários/CEPs em pipelines Silver.',
      snippet: `import requests\nimport pandas as pd\n\nferiados = requests.get("https://brasilapi.com.br/api/feriados/v1/2026", timeout=20).json()\ndf_feriados = pd.DataFrame(feriados)\ndf_feriados["date"] = pd.to_datetime(df_feriados["date"])\nprint(df_feriados)`
    },
    {
      id: 'bcb',
      name: 'Banco Central do Brasil (SGS / PTAX)',
      category: 'Finanças & Economia',
      auth: 'Sem chave (Grátis)',
      format: 'JSON / CSV',
      baseUrl: 'https://api.bcb.gov.br/dados/serie/bcdata.sgs.432/dados?formato=json&dataInicial=01/01/2024&dataFinal=31/12/2026',
      docsUrl: 'https://dadosabertos.bcb.gov.br/',
      description: 'Séries temporais oficiais do Banco Central: Taxa Selic (432), IPCA mensal (433), Dólar PTAX diário (1), CDI e indicadores de crédito.',
      engineeringNotes: 'Datas vêm no padrão BR (DD/MM/YYYY) e números como string — ótimo cenário real de tipagem e carga incremental diária.',
      snippet: `import requests\nimport pandas as pd\n\n# Série 433 = IPCA mensal (%) | Série 432 = Meta Selic (% a.a.)\nurl = "https://api.bcb.gov.br/dados/serie/bcdata.sgs.433/dados?formato=json&dataInicial=01/01/2024&dataFinal=31/12/2026"\ndf_ipca = pd.DataFrame(requests.get(url, timeout=30).json())\ndf_ipca["data"] = pd.to_datetime(df_ipca["data"], format="%d/%m/%Y")\ndf_ipca["valor"] = pd.to_numeric(df_ipca["valor"])\nprint(df_ipca.tail())`
    },
    {
      id: 'openmeteo',
      name: 'Open-Meteo (Clima & Histórico)',
      category: 'Clima & IoT',
      auth: 'Sem chave (Grátis)',
      format: 'JSON',
      baseUrl: 'https://api.open-meteo.com/v1/forecast?latitude=-23.55&longitude=-46.63&hourly=temperature_2m,precipitation,relative_humidity_2m',
      docsUrl: 'https://open-meteo.com/en/docs',
      description: 'API meteorológica open-source com previsão horária, histórico desde 1940 e qualidade do ar por latitude e longitude.',
      engineeringNotes: 'Retorna listas paralelas em JSON (hourly.time, hourly.temperature_2m) — ótimo exercício para transformar estrutura colunar JSON em DataFrame tabular e particionar por cidade/data.',
      snippet: `import requests\nimport pandas as pd\n\nparams = {\n    "latitude": -23.55,\n    "longitude": -46.63,\n    "hourly": "temperature_2m,relative_humidity_2m,precipitation",\n    "timezone": "America/Sao_Paulo"\n}\ndata = requests.get("https://api.open-meteo.com/v1/forecast", params=params, timeout=30).json()\ndf_clima = pd.DataFrame(data["hourly"])\ndf_clima["time"] = pd.to_datetime(df_clima["time"])\nprint(df_clima.head())`
    },
    {
      id: 'awesomeapi',
      name: 'AwesomeAPI (Cotações de Moedas)',
      category: 'Finanças & Economia',
      auth: 'Sem chave (Grátis)',
      format: 'JSON',
      baseUrl: 'https://economia.awesomeapi.com.br/json/daily/USD-BRL/30',
      docsUrl: 'https://docs.awesomeapi.com.br/api-de-moedas',
      description: 'Cotações em tempo real e séries diárias para USD-BRL, EUR-BRL, BTC-BRL e dezenas de pares cambiais.',
      engineeringNotes: 'Timestamps vêm em epoch Unix (segundos) como string. Perfeita para enriquecer pedidos ou transações internacionais (USD/EUR -> BRL).',
      snippet: `import requests\nimport pandas as pd\n\nresp = requests.get("https://economia.awesomeapi.com.br/json/daily/USD-BRL/30", timeout=20).json()\ndf_usd = pd.DataFrame(resp)\ndf_usd["data"] = pd.to_datetime(df_usd["timestamp"].astype(int), unit="s").dt.date\ndf_usd["bid"] = pd.to_numeric(df_usd["bid"])\nprint(df_usd[["data", "bid", "high", "low"]].head())`
    },
    {
      id: 'camara',
      name: 'Dados Abertos — Câmara dos Deputados',
      category: 'Governo & Transparência',
      auth: 'Sem chave (Grátis)',
      format: 'JSON / CSV',
      baseUrl: 'https://dadosabertos.camara.leg.br/api/v2/deputados?itens=100&ordem=ASC&ordenarPor=nome',
      docsUrl: 'https://dadosabertos.camara.leg.br/swagger/api.html',
      description: 'Endpoints oficiais com lista de deputados, despesas da cota parlamentar (CEAP), proposições, votações e frentes parlamentares.',
      engineeringNotes: 'Possui paginação HATEOAS (campo links[].rel == "next") — cenário de ouro para praticar extração paginada, retry com backoff e modelagem relacional.',
      snippet: `import requests\nimport pandas as pd\n\nheaders = {"Accept": "application/json"}\nurl = "https://dadosabertos.camara.leg.br/api/v2/deputados?itens=50&pagina=1"\nresp = requests.get(url, headers=headers, timeout=30).json()\ndf_dep = pd.DataFrame(resp["dados"])\nprint(df_dep[["id", "nome", "siglaPartido", "siglaUf"]].head())`
    },
    {
      id: 'coingecko',
      name: 'CoinGecko Public API',
      category: 'Cripto & Mercados',
      auth: 'Grátis (Rate limit suave)',
      format: 'JSON',
      baseUrl: 'https://api.coingecko.com/api/v3/coins/markets?vs_currency=brl&order=market_cap_desc&per_page=50&page=1',
      docsUrl: 'https://docs.coingecko.com/',
      description: 'Preços de mercado, capitalização, volume 24h, variação percentual e séries históricas de milhares de criptomoedas.',
      engineeringNotes: 'Implemente controle de rate-limit (sleep / retry em HTTP 429) e armazenamento incremental com snapshot por timestamp (SCD / append-only).',
      snippet: `import requests\nimport pandas as pd\n\nurl = "https://api.coingecko.com/api/v3/coins/markets"\nparams = {"vs_currency": "brl", "order": "market_cap_desc", "per_page": 25, "page": 1}\ndf_crypto = pd.DataFrame(requests.get(url, params=params, timeout=30).json())\nprint(df_crypto[["symbol", "name", "current_price", "market_cap", "price_change_percentage_24h"]].head())`
    },
    {
      id: 'openfoodfacts',
      name: 'OpenFoodFacts API',
      category: 'Varejo & Alimentos',
      auth: 'Sem chave (User-Agent)',
      format: 'JSON',
      baseUrl: 'https://world.openfoodfacts.org/cgi/search.pl?search_terms=chocolate&countries_tags_en=brazil&page_size=25&json=1',
      docsUrl: 'https://openfoodfacts.github.io/openfoodfacts-server/api/',
      description: 'Base colaborativa global com milhões de produtos alimentícios, códigos de barras, Nutri-Score, ingredientes e tabelas nutricionais.',
      engineeringNotes: 'JSON altamente aninhado e semiestruturado com muitos campos nulos/heterogêneos — fantástico para testar limpeza robusta em Pandas/PySpark.',
      snippet: `import requests\nimport pandas as pd\n\nheaders = {"User-Agent": "DataForgeStudyApp/1.0"}\nurl = "https://world.openfoodfacts.org/cgi/search.pl"\nparams = {"search_terms": "cafe", "countries_tags_en": "brazil", "page_size": 20, "json": 1}\ndata = requests.get(url, params=params, headers=headers, timeout=30).json()\ndf_food = pd.json_normalize(data["products"])\ncols = [c for c in ["code", "product_name", "brands", "nutriscore_grade", "nutriments.energy-kcal_100g"] if c in df_food.columns]\nprint(df_food[cols].head())`
    },
    {
      id: 'usgs',
      name: 'USGS Earthquake GeoJSON',
      category: 'Geoespacial & Eventos',
      auth: 'Sem chave (Grátis)',
      format: 'GeoJSON',
      baseUrl: 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_week.geojson',
      docsUrl: 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/geojson.php',
      description: 'Feed oficial do Serviço Geológico dos EUA com todos os terremotos detectados no mundo (última hora, dia, semana ou mês), com magnitude e coordenadas.',
      engineeringNotes: 'Atualizado a cada minuto! Perfeito para simular pipelines near-real-time, deduplicação por event_id (upsert/merge) e análise geoespacial.',
      snippet: `import requests\nimport pandas as pd\n\nurl = "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson"\ngeo = requests.get(url, timeout=30).json()\nrecords = []\nfor feat in geo["features"]:\n    p, coords = feat["properties"], feat["geometry"]["coordinates"]\n    records.append({\n        "event_id": feat["id"], "place": p["place"], "mag": p["mag"],\n        "time_utc": pd.to_datetime(p["time"], unit="ms"),\n        "lon": coords[0], "lat": coords[1], "depth_km": coords[2]\n    })\ndf_quakes = pd.DataFrame(records)\nprint(df_quakes.sort_values("mag", ascending=False).head())`
    },
    {
      id: 'github',
      name: 'GitHub REST API',
      category: 'Tecnologia & Dev',
      auth: 'Sem chave (60 req/h) ou Token grátis',
      format: 'JSON',
      baseUrl: 'https://api.github.com/search/repositories?q=topic:data-engineering&sort=stars&per_page=30',
      docsUrl: 'https://docs.github.com/en/rest',
      description: 'Dados públicos de repositórios, estrelas, forks, linguagens, issues, releases e tendências open-source.',
      engineeringNotes: 'Ótima para aprender autenticação via Bearer Token em variáveis de ambiente (.env), headers de rate-limit (X-RateLimit-Remaining) e snapshots semanais.',
      snippet: `import requests\nimport pandas as pd\n\nurl = "https://api.github.com/search/repositories"\nparams = {"q": "topic:data-engineering", "sort": "stars", "per_page": 20}\nresp = requests.get(url, params=params, timeout=30).json()\ndf_repos = pd.json_normalize(resp["items"])[[\n    "full_name", "language", "stargazers_count", "forks_count", "updated_at"\n]]\nprint(df_repos.head(10))`
    },
    {
      id: 'pokeapi',
      name: 'PokéAPI',
      category: 'Aprendizado & JSON',
      auth: 'Sem chave (Grátis)',
      format: 'JSON',
      baseUrl: 'https://pokeapi.co/api/v2/pokemon?limit=50&offset=0',
      docsUrl: 'https://pokeapi.co/docs/v2',
      description: 'API RESTful clássica e estável com relacionamentos N:N (tipos, habilidades, estatísticas, evoluções).',
      engineeringNotes: 'Ideal para iniciantes treinarem paginação (offset/limit), chamadas encadeadas com cache local e modelagem de tabelas ponte (bridge tables).',
      snippet: `import requests\nimport pandas as pd\n\nlista = requests.get("https://pokeapi.co/api/v2/pokemon?limit=20", timeout=20).json()["results"]\nrows = []\nfor item in lista:\n    d = requests.get(item["url"], timeout=20).json()\n    rows.append({\n        "id": d["id"], "nome": d["name"],\n        "altura": d["height"], "peso": d["weight"],\n        "tipos": "|".join(t["type"]["name"] for t in d["types"])\n    })\ndf_poke = pd.DataFrame(rows)\nprint(df_poke.head())`
    },
    {
      id: 'viacep',
      name: 'ViaCEP',
      category: 'Brasil & Endereços',
      auth: 'Sem chave (Grátis)',
      format: 'JSON',
      baseUrl: 'https://viacep.com.br/ws/01001000/json/',
      docsUrl: 'https://viacep.com.br/',
      description: 'Consulta gratuita de logradouro, bairro, cidade, UF e código IBGE a partir de CEPs brasileiros.',
      engineeringNotes: 'Ensina a importância de deduplicar chaves ANTES de chamar a API e usar cache em disco/PostgreSQL para não sobrecarregar o serviço.',
      snippet: `import requests\nimport pandas as pd\n\nceps = ["01001000", "20040020", "30130110"]\ndados = [requests.get(f"https://viacep.com.br/ws/{c}/json/", timeout=15).json() for c in ceps]\ndf_cep = pd.DataFrame(dados)[["cep", "logradouro", "bairro", "localidade", "uf", "ibge"]]\nprint(df_cep)`
    },
    {
      id: 'fakestore',
      name: 'FakeStore API',
      category: 'Varejo & Alimentos',
      auth: 'Sem chave (Grátis)',
      format: 'JSON',
      baseUrl: 'https://fakestoreapi.com/products',
      docsUrl: 'https://fakestoreapi.com/docs',
      description: 'API REST de e-commerce pronta para treino com endpoints de produtos (/products), carrinhos (/carts) e clientes (/users).',
      engineeringNotes: 'Excelente para iniciantes treinarem extração de 3 endpoints distintos com requests, explode de itens do carrinho e merge no Pandas antes de gravar no PostgreSQL.',
      snippet: `import requests\nimport pandas as pd\n\nprods = requests.get("https://fakestoreapi.com/products", timeout=20).json()\ncarts = requests.get("https://fakestoreapi.com/carts", timeout=20).json()\ndf_prods = pd.json_normalize(prods)\ndf_carts = pd.DataFrame(carts).explode("products")\nprint(df_prods[["id", "title", "category", "price"]].head())`
    },
    {
      id: 'openlibrary',
      name: 'Open Library Search API',
      category: 'Aprendizado & JSON',
      auth: 'Sem chave (Grátis)',
      format: 'JSON',
      baseUrl: 'https://openlibrary.org/search.json?q=data+engineering&limit=30',
      docsUrl: 'https://openlibrary.org/developers/api',
      description: 'Acervo aberto com milhões de livros, autores, anos de publicação, idiomas, editoras e assuntos.',
      engineeringNotes: 'Campos como author_name e subject vêm como listas Python — cenário real ótimo para limpeza com Pandas antes de salvar em PostgreSQL ou Excel.',
      snippet: `import requests\nimport pandas as pd\n\nresp = requests.get("https://openlibrary.org/search.json", params={"q": "python pandas", "limit": 25}, timeout=30).json()\ndf_books = pd.DataFrame(resp["docs"])[["title", "author_name", "first_publish_year", "edition_count"]]\ndf_books["autor_principal"] = df_books["author_name"].apply(lambda x: x[0] if isinstance(x, list) and x else None)\nprint(df_books[["title", "autor_principal", "first_publish_year"]].head())`
    },
    {
      id: 'restcountries',
      name: 'REST Countries API',
      category: 'Geoespacial & Eventos',
      auth: 'Sem chave (Grátis)',
      format: 'JSON',
      baseUrl: 'https://restcountries.com/v3.1/all?fields=name,cca2,region,subregion,population,currencies',
      docsUrl: 'https://restcountries.com/',
      description: 'Dados completos de todos os países do mundo: região, sub-região, população, idiomas, fuso horário e moedas.',
      engineeringNotes: 'Use o parâmetro ?fields= para reduzir o payload da API (boa prática de performance) e enriqueça tabelas de vendas ou streaming por país.',
      snippet: `import requests\nimport pandas as pd\n\nurl = "https://restcountries.com/v3.1/all?fields=name,cca2,region,population"\ndata = requests.get(url, timeout=30).json()\ndf_paises = pd.json_normalize(data)[["cca2", "name.common", "region", "population"]]\nprint(df_paises.sort_values("population", ascending=False).head(10))`
    },
    {
      id: 'frankfurter',
      name: 'Frankfurter Exchange Rates (BCE)',
      category: 'Finanças & Economia',
      auth: 'Sem chave (Grátis)',
      format: 'JSON',
      baseUrl: 'https://api.frankfurter.app/2025-01-01..?from=USD&to=BRL,EUR,GBP',
      docsUrl: 'https://www.frankfurter.app/docs/',
      description: 'API open-source baseada no Banco Central Europeu com taxas cambiais diárias e séries históricas multi-moeda sem limites rígidos.',
      engineeringNotes: 'Retorna um dicionário aninhado por data (rates["2025-01-02"]["BRL"]) — ótimo para praticar pd.DataFrame.from_dict(..., orient="index") e melt().',
      snippet: `import requests\nimport pandas as pd\n\ndata = requests.get("https://api.frankfurter.app/2025-01-01..?from=USD&to=BRL,EUR", timeout=20).json()\ndf_fx = pd.DataFrame.from_dict(data["rates"], orient="index").reset_index().rename(columns={"index": "data"})\ndf_fx["data"] = pd.to_datetime(df_fx["data"])\nprint(df_fx.tail())`
    },
    {
      id: 'spacedevs',
      name: 'The Space Devs (Launch Library 2)',
      category: 'Tecnologia & Dev',
      auth: 'Sem chave (Grátis)',
      format: 'JSON',
      baseUrl: 'https://ll.thespacedevs.com/2.2.0/launch/?limit=25',
      docsUrl: 'https://thespacedevs.com/llapi',
      description: 'Base pública de lançamentos espaciais mundiais (SpaceX, NASA, ESA, Rocket Lab), foguetes, missões e status.',
      engineeringNotes: 'Possui campo "next" para paginação e limite de ~15 req/hora na tier gratuita — ótimo para praticar cache local em arquivo JSON/Parquet.',
      snippet: `import requests\nimport pandas as pd\n\nresp = requests.get("https://ll.thespacedevs.com/2.2.0/launch/?limit=20", timeout=30).json()\ndf_launch = pd.json_normalize(resp["results"])[[\n    "id", "name", "net", "status.abbrev", "launch_service_provider.name", "rocket.configuration.name"\n]]\nprint(df_launch.head())`
    }
  ];

  const PROJECTS = [
    // =========================================================================
    // PROJETOS BASEADOS NOS CSVs GERADOS (1 por tema!)
    // =========================================================================
    {
      id: 'de-ecommerce-medallion',
      title: 'Lakehouse Medallion de E-commerce com DuckDB & dbt',
      sourceType: 'csv',
      themeId: 'ecommerce',
      apiIds: [],
      level: 'Intermediário',
      duration: '1 a 2 semanas',
      impact: 'Alto impacto em portfólio',
      businessProblem: 'O time comercial recebe planilhas diárias de pedidos com duplicatas, descontos inconsistentes e cadastros desnormalizados. É preciso construir um pipeline confiável em camadas Bronze, Silver e Gold que entregue métricas auditáveis de receita, margem e RFM.',
      architecture: [
        { stage: 'Fonte', label: 'CSVs Relacionais (pedidos, clientes, produtos)' },
        { stage: 'Bronze', label: 'Parquet particionado por ano/mês' },
        { stage: 'Silver', label: 'Limpeza Pandas + Contratos Pandera' },
        { stage: 'Gold', label: 'Modelos dbt (fct_vendas, dim_cliente, rfm)' },
        { stage: 'Consumo', label: 'DuckDB + Dashboard Streamlit/Power BI' }
      ],
      stack: ['Python', 'Pandas', 'PyArrow (Parquet)', 'DuckDB', 'dbt Core', 'Pandera'],
      steps: [
        'Gere o pacote relacional de E-commerce (10.000 linhas, modo Realista) com pedidos.csv, clientes.csv e produtos.csv.',
        'Crie o script de ingestão Bronze que lê os CSVs, adiciona metadados (ingested_at, source_file) e salva em data/bronze/ em Parquet.',
        'Na camada Silver, remova duplicatas, padronize textos/datas, valide chaves estrangeiras e cheque regras com Pandera (preco_unitario > 0).',
        'Configure o dbt-duckdb para criar o Star Schema Gold: dim_clientes, dim_produtos, fct_pedidos e mart_rfm_clientes.',
        'Adicione testes automáticos do dbt (unique, not_null, relationships) e gere a documentação (dbt docs generate).',
        'Publique no GitHub com diagrama da arquitetura, métricas antes/depois da limpeza e prints das consultas analíticas.'
      ],
      dataQuality: [
        'Idempotência: rodar o pipeline duas vezes para o mesmo lote não pode duplicar pedidos.',
        'Integridade referencial: 100% dos cliente_id e produto_id de fct_pedidos devem existir nas dimensões.',
        'Reconciliação financeira: validar se valor_total bate com quantidade * preco_unitario * (1 - desconto) + frete.'
      ],
      portfolioDeliverables: [
        'Repositório organizado (src/, dbt_project/, tests/, data_contracts/).',
        'Relatório de Data Quality gerado automaticamente em Markdown/HTML.',
        'Consultas SQL prontas de Ticket Médio, Cohort de Retenção e Margem Bruta.'
      ],
      recommendedCsvPreset: { themeId: 'ecommerce', rows: 10000, mode: 'relational', messiness: 'realistic' }
    },
    {
      id: 'de-rh-lgpd',
      title: 'Pipeline de People Analytics com Anonimização LGPD',
      sourceType: 'csv',
      themeId: 'rh',
      apiIds: [],
      level: 'Iniciante',
      duration: '4 a 7 dias',
      impact: 'Diferencial em governança',
      businessProblem: 'Dados de RH contêm PII (nome, e-mail, salário individual) que não podem ser expostos na camada analítica. A empresa precisa de um ETL que anonimize dados pessoais na ingestão e produza indicadores agregados de turnover e equidade salarial.',
      architecture: [
        { stage: 'Fonte', label: 'CSV de RH (modo Caótico)' },
        { stage: 'Privacidade', label: 'Hash SHA-256 + Mascaramento PII' },
        { stage: 'Transformação', label: 'Pandas Cleaning + Regras de Negócio' },
        { stage: 'Carga', label: 'PostgreSQL (tabelas analíticas)' },
        { stage: 'KPIs', label: 'Views SQL de Turnover & Faixas Salariais' }
      ],
      stack: ['Python', 'Pandas', 'Hashlib (LGPD)', 'PostgreSQL', 'SQLAlchemy', 'Pytest'],
      steps: [
        'Gere o CSV de Recursos Humanos com 3.000 linhas em modo Realista ou Caótico.',
        'Implemente uma etapa de classificação de colunas PII: substitua nome e email por hashes irreversíveis (SHA-256 com salt) antes de gravar na Silver.',
        'Trate datas de demissão nulas (ativos), remova duplicatas de matrícula e normalize senioridade e departamento.',
        'Carregue os dados tratados em um banco relacional (PostgreSQL (local ou via Docker)) usando upsert idempotente.',
        'Crie views SQL para calcular taxa de turnover mensal, tempo médio de casa (tenure) e comparação salarial por departamento/regime.',
        'Escreva testes unitários com Pytest garantindo que nenhum e-mail real vazou para a camada Gold.'
      ],
      dataQuality: [
        'Teste automatizado de PII: regex confirmando 0 endereços de e-mail na camada analítica.',
        'Regra temporal: data_demissao deve ser sempre nula (quando ativo=True) ou maior que data_admissao.'
      ],
      portfolioDeliverables: [
        'Documentação clara da política de anonimização LGPD aplicada no pipeline.',
        'Testes automatizados (Pytest) rodando via GitHub Actions.'
      ],
      recommendedCsvPreset: { themeId: 'rh', rows: 3000, mode: 'single', messiness: 'realistic' }
    },
    {
      id: 'de-financas-fraude',
      title: 'Pipeline de Auditoria Bancária & Quarentena de Anomalias',
      sourceType: 'csv',
      themeId: 'financas',
      apiIds: [],
      level: 'Intermediário',
      duration: '1 semana',
      impact: 'Padrão de bancos e fintechs',
      businessProblem: 'Transações financeiras com valores corrompidos, duplicatas ou indícios de fraude não podem contaminar relatórios contábeis — mas também não podem ser simplesmente descartadas: precisam ir para uma tabela de Quarentena (Dead-Letter Queue) para investigação.',
      architecture: [
        { stage: 'Fonte', label: 'CSV Financeiro (modo Caótico)' },
        { stage: 'Validação', label: 'Roteador: Válidas vs Quarentena (DLQ)' },
        { stage: 'Feature Eng.', label: 'Janelas móveis + Z-Score por conta' },
        { stage: 'Armazenamento', label: 'Parquet particionado por data + DuckDB' },
        { stage: 'Alertas', label: 'Relatório de Suspeitas & Saldo Diário' }
      ],
      stack: ['Python', 'Pandas', 'Great Expectations / Pandera', 'DuckDB', 'Parquet'],
      steps: [
        'Gere o CSV de Finanças com 15.000 linhas em modo Caótico para ter outliers, nulos e duplicatas reais.',
        'Implemente um roteador de qualidade: linhas válidas seguem para silver_transacoes e linhas corrompidas vão para quarantine_transacoes com o motivo do erro.',
        'Calcule features antifraude por conta: desvio padrão do valor por titular, transações fora da cidade base e operações em moeda estrangeira.',
        'Compute o saldo acumulado diário (cumsum) e crie um snapshot contábil reconciliado por conta.',
        'Exporte um resumo automático em JSON/Markdown com taxa de rejeição e top alertas de fraude.'
      ],
      dataQuality: [
        'Padrão Dead-Letter Queue (DLQ): nenhuma linha some silenciosamente — soma(válidas) + soma(quarentena) == soma(raw).',
        'Verificação de schema estrito e tipagem monetária sem perda de precisão.'
      ],
      portfolioDeliverables: [
        'Implementação real do padrão Quarantine/DLQ (muito cobrado em entrevistas de Eng. de Dados).',
        'Notebook comparando precisão das regras antifraude sobre a flag suspeita_fraude.'
      ],
      recommendedCsvPreset: { themeId: 'financas', rows: 15000, mode: 'relational', messiness: 'chaotic' }
    },
    {
      id: 'de-saude-dw',
      title: 'Data Warehouse Hospitalar (Star Schema & SLA de Espera)',
      sourceType: 'csv',
      themeId: 'saude',
      apiIds: [],
      level: 'Intermediário',
      duration: '1 semana',
      impact: 'Forte em modelagem dimensional',
      businessProblem: 'Hospitais precisam cruzar prontuários, corpo clínico e perfil demográfico para monitorar gargalos no Pronto-Socorro (percentil 90 de espera), taxa de ocupação de internações e custos por convênio.',
      architecture: [
        { stage: 'Fonte', label: 'CSVs Relacionais (atendimentos, pacientes, medicos)' },
        { stage: 'Staging', label: 'Limpeza Pandas + Dimensão Tempo' },
        { stage: 'DW', label: 'PostgreSQL Star Schema (Kimball)' },
        { stage: 'Métricas', label: 'SQL Window Functions (p90, permanência)' },
        { stage: 'BI', label: 'Painel de Gestão Hospitalar' }
      ],
      stack: ['Python', 'Pandas', 'PostgreSQL', 'Docker Compose', 'SQL (Window Functions)'],
      steps: [
        'Gere o pacote relacional de Saúde (5.000 linhas) com atendimentos, pacientes e medicos.',
        'Suba um PostgreSQL local com Docker Compose e modele dim_paciente, dim_medico, dim_tempo e fct_atendimentos.',
        'Valide consistência clínica no ETL: data_alta >= data_entrada, idade entre 0 e 120 e custo > 0.',
        'Crie consultas analíticas com PERCENTILE_CONT(0.90) para tempo de espera por especialidade e turno do dia.',
        'Gere uma tabela agregada de custo médio por convênio e taxa de internação por faixa etária.'
      ],
      dataQuality: [
        'Checagem de consistência temporal entre triagem e alta.',
        'Surrogate keys numéricas nas dimensões seguindo metodologia Kimball.'
      ],
      portfolioDeliverables: [
        'Diagrama Entidade-Relacionamento (DER) do Star Schema em Mermaid.',
        'Scripts SQL versionados com criação de índices para acelerar consultas analíticas.'
      ],
      recommendedCsvPreset: { themeId: 'saude', rows: 5000, mode: 'relational', messiness: 'realistic' }
    },
    {
      id: 'de-logistica-otif',
      title: 'Torre de Controle Logística: SLA OTIF & Custo por Rota',
      sourceType: 'csv',
      themeId: 'logistica',
      apiIds: [],
      level: 'Iniciante',
      duration: '5 dias',
      impact: 'Problema clássico de negócios',
      businessProblem: 'O time de Supply Chain precisa descobrir quais transportadoras e rotas interestaduais concentram mais atrasos e maior custo por quilômetro, automatizando alertas semanais quando o OTIF cair abaixo de 85%.',
      architecture: [
        { stage: 'Fonte', label: 'CSVs Logística (envios, transportadoras, rotas)' },
        { stage: 'ETL', label: 'Pandas / Polars + Cálculo de SLA' },
        { stage: 'Armazenamento', label: 'DuckDB + Parquet por origem_uf' },
        { stage: 'Alertas', label: 'Regra de Alerta OTIF < 85%' }
      ],
      stack: ['Python', 'Pandas', 'Polars (comparativo)', 'DuckDB', 'Parquet'],
      steps: [
        'Gere o pacote relacional de Logística com 10.000 linhas.',
        'Faça o join das 3 tabelas, calcule dias_atraso, flag_otif e custo_por_km.',
        'Compare o tempo de processamento e uso de memória fazendo a mesma transformação em Pandas vs Polars (ótimo benchmark para portfólio!).',
        'Salve os dados tratados em Parquet particionados por origem_uf e gere um relatório automático listando transportadoras fora da meta de SLA.'
      ],
      dataQuality: [
        'Tratar envios "Em Trânsito" (data_entrega_real nula) sem distorcer o cálculo de atraso.',
        'Validar distância > 0 antes de dividir para evitar divisão por zero (inf).'
      ],
      portfolioDeliverables: [
        'Benchmark documentado: Pandas vs Polars no mesmo pipeline.',
        'Relatório executivo de SLA OTIF por transportadora e corredor logístico.'
      ],
      recommendedCsvPreset: { themeId: 'logistica', rows: 10000, mode: 'relational', messiness: 'realistic' }
    },
    {
      id: 'de-streaming-retencao',
      title: 'Pipeline de Engajamento & Churn de Plataforma de Streaming',
      sourceType: 'csv',
      themeId: 'streaming',
      apiIds: [],
      level: 'Avançado',
      duration: '1 a 2 semanas',
      impact: 'Alto nível técnico (Spark/Polars)',
      businessProblem: 'Plataformas de mídia lidam com milhões de eventos de play. Construa um pipeline escalável capaz de processar logs de visualização em lotes, calcular taxa de conclusão por título e identificar assinantes em risco de cancelamento (churn).',
      architecture: [
        { stage: 'Fonte', label: 'Logs de Visualizações (25.000+ eventos)' },
        { stage: 'Processamento', label: 'PySpark ou Polars Lazy API' },
        { stage: 'Camada Gold', label: 'Tabelas Delta / Parquet (Cohort & Retenção)' },
        { stage: 'Orquestração', label: 'Apache Airflow / Prefect' }
      ],
      stack: ['Python', 'PySpark ou Polars', 'Pandas', 'Prefect / Airflow', 'Parquet'],
      steps: [
        'Gere o pacote relacional de Streaming com 25.000 linhas em modo Realista.',
        'Simule ingestão particionada quebrando visualizacoes.csv em arquivos diários/mensais.',
        'Implemente a transformação usando Polars LazyFrame (ou PySpark) unindo visualizacoes, catalogo e usuarios.',
        'Construa métricas de retenção por coorte de assinatura, horas assistidas por plano e score de engajamento por usuário.',
        'Orquestre o fluxo com Prefect ou Airflow com logs estruturados e retry automático.'
      ],
      dataQuality: [
        'Garantir minutos_assistidos <= duracao_min (ou flagar sessões anômalas).',
        'Schema evolution: pipeline não quebra se uma coluna opcional faltar em um arquivo diário.'
      ],
      portfolioDeliverables: [
        'DAG funcional em Prefect/Airflow com captura de tela da execução bem-sucedida.',
        'Análise de retenção e ranking de títulos com maior poder de retenção de assinantes.'
      ],
      recommendedCsvPreset: { themeId: 'streaming', rows: 25000, mode: 'relational', messiness: 'realistic' }
    },
    {
      id: 'de-esportes-warehouse',
      title: 'Pipeline de Sports Analytics & Classificação Automatizada',
      sourceType: 'csv',
      themeId: 'esportes',
      apiIds: [],
      level: 'Iniciante',
      duration: '3 a 5 dias',
      impact: 'Super divertido e visual',
      businessProblem: 'Transformar logs brutos de partidas e eventos de gols em uma base analítica que recalcula automaticamente a tabela de classificação, aproveitamento em casa/fora, eficiência de finalização e bilheteria por rodada.',
      architecture: [
        { stage: 'Fonte', label: 'CSVs de Futebol (partidas, clubes, gols)' },
        { stage: 'Transformação', label: 'Pandas Unpivot (Mandante + Visitante)' },
        { stage: 'Persistência', label: 'PostgreSQL / DuckDB' },
        { stage: 'App', label: 'Dashboard interativo de classificação' }
      ],
      stack: ['Python', 'Pandas', 'DuckDB', 'Streamlit / Plotly'],
      steps: [
        'Gere o pacote relacional de Esportes com 2.000 linhas.',
        'Crie o pipeline que transforma cada linha de jogo em 2 registros de desempenho (visão mandante e visão visitante) para calcular pontos e saldo acumulado por rodada.',
        'Cruze com gols_destaque.csv para criar o ranking de artilheiros e distribuição de gols por minuto (0-15, 16-30, ..., 76-90+).',
        'Exporte os resultados para DuckDB e construa um painel com evolução rodada a rodada.'
      ],
      dataQuality: [
        'Checar que mandante_id != visitante_id em 100% das partidas.',
        'Conferir integridade de gols >= 0 e posse de bola entre 0 e 100.'
      ],
      portfolioDeliverables: [
        'Função de transformação bem testada que gera classificação por qualquer filtro de rodada/temporada.',
        'Gráfico de corrida de pontos ao longo das rodadas.'
      ],
      recommendedCsvPreset: { themeId: 'esportes', rows: 2000, mode: 'relational', messiness: 'clean' }
    },
    {
      id: 'de-educacao-evasao',
      title: 'Pipeline EdTech: Alerta Precoce de Risco de Reprovação',
      sourceType: 'csv',
      themeId: 'educacao',
      apiIds: [],
      level: 'Iniciante',
      duration: '4 a 6 dias',
      impact: 'Ótimo primeiro projeto completo',
      businessProblem: 'Uma plataforma de cursos EAD quer identificar rapidamente alunos com queda de frequência e notas abaixo da média para acionar a equipe pedagógica antes do fim do módulo.',
      architecture: [
        { stage: 'Fonte', label: 'CSVs Educação (matriculas, alunos, cursos)' },
        { stage: 'Qualidade', label: 'Limpeza de notas fora de 0–10 e duplicatas' },
        { stage: 'Scoring', label: 'Regras de Risco Pedagógico em Pandas' },
        { stage: 'Entrega', label: 'CSV Gold + Banco PostgreSQL + Relatório' }
      ],
      stack: ['Python', 'Pandas', 'PostgreSQL', 'Pytest', 'Jupyter'],
      steps: [
        'Gere o CSV de Educação com 3.000 linhas em modo Caótico (vai incluir notas outliers e strings sujas).',
        'Limpe notas inválidas (< 0 ou > 10), recalcule media_final para auditar se o arquivo fonte tinha erros e padronize nomes de cursos.',
        'Crie uma classificação de risco (Alto, Médio, Baixo) baseada em frequencia_pct, horas_estudo_semana e nota_p1.',
        'Gere uma tabela Gold com a lista priorizada de alunos para contato da tutoria.'
      ],
      dataQuality: [
        'Auditoria de cálculo: comparar media_final original vs recalculada e registrar divergências.',
        'Garantir 0 registros duplicados por (aluno_id, curso, modulo).'
      ],
      portfolioDeliverables: [
        'Pipeline CLI executável via python run_pipeline.py com logs limpos.',
        'Resumo executivo mostrando impacto das horas de estudo na taxa de aprovação.'
      ],
      recommendedCsvPreset: { themeId: 'educacao', rows: 3000, mode: 'relational', messiness: 'chaotic' }
    },
    {
      id: 'de-iot-timeseries',
      title: 'Engenharia de Séries Temporais IoT com Particionamento Parquet',
      sourceType: 'csv',
      themeId: 'iot_clima',
      apiIds: [],
      level: 'Avançado',
      duration: '1 semana',
      impact: 'Forte em performance e particionamento',
      businessProblem: 'Sensores ambientais enviam leituras contínuas com falhas intermitentes (nulos, picos de calibração, bateria crítica). Construa um pipeline de séries temporais que limpa ruídos, interpola lacunas e armazena agregações horárias/diárias de forma eficiente.',
      architecture: [
        { stage: 'Fonte', label: 'Telemetria IoT (25.000 leituras)' },
        { stage: 'Limpeza TS', label: 'Interpolação temporal + Filtro de spikes' },
        { stage: 'Partição', label: 'Hive Partitioning (uf=XX/ano=YYYY/mes=MM)' },
        { stage: 'Agregação', label: 'Rollups 1h / 24h + Tabela de Alertas' }
      ],
      stack: ['Python', 'Pandas (Time Series)', 'PyArrow', 'DuckDB', 'Parquet'],
      steps: [
        'Gere o pacote relacional de IoT & Clima com 25.000 linhas em modo Caótico.',
        'Detecte e filtre leituras fisicamente impossíveis (ex: temperatura > 60°C ou umidade > 100%).',
        'Aplique resample horário por sensor_id e use interpolação linear limitada (.interpolate(limit=2)) para lacunas curtas.',
        'Salve os dados em formato Parquet usando particionamento Hive (uf/ano/mes) e meça a velocidade de leitura via DuckDB comparado ao CSV original.'
      ],
      dataQuality: [
        'Nunca interpolar lacunas longas demais (evitar inventar dados em sensores offline).',
        'Separar leituras com status_sensor == "Calibração" das métricas oficiais.'
      ],
      portfolioDeliverables: [
        'Comparativo de tamanho em disco e tempo de consulta: CSV vs Parquet particionado.',
        'Detector automático de sensores com bateria crítica e picos de AQI.'
      ],
      recommendedCsvPreset: { themeId: 'iot_clima', rows: 25000, mode: 'relational', messiness: 'chaotic' }
    },
    {
      id: 'de-marketing-roas',
      title: 'Hub de Marketing Analytics: Funil Pago & Atribuição de ROAS',
      sourceType: 'csv',
      themeId: 'marketing',
      apiIds: [],
      level: 'Intermediário',
      duration: '1 semana',
      impact: 'Muito demandado em Analytics Eng.',
      businessProblem: 'Times de Growth exportam dados separados de Google Ads, Meta Ads, TikTok e LinkedIn. Unifique tudo em um modelo canônico que recalcula CTR, CPC, CPA e ROAS ponderados corretamente por canal, campanha e criativo.',
      architecture: [
        { stage: 'Fonte', label: 'CSVs Marketing (performance, campanhas, criativos)' },
        { stage: 'Normalização', label: 'Schema unificado de mídia paga' },
        { stage: 'Modelagem', label: 'dbt / SQL marts (métricas aditivas)' },
        { stage: 'Consumo', label: 'Relatório de Alocação de Verba' }
      ],
      stack: ['Python', 'Pandas', 'dbt Core', 'DuckDB', 'SQL'],
      steps: [
        'Gere o pacote relacional de Marketing Digital com 5.000 linhas.',
        'Construa um pipeline que ignora métricas pré-calculadas (como média de ROAS) e mantém apenas métricas aditivas na fato (impressoes, cliques, custo, conversoes, receita).',
        'Crie modelos Gold por plataforma, dispositivo e formato de criativo calculando CTR, CPC, Taxa de Conversão e ROAS reais.',
        'Implemente um alerta automático para campanhas com ROAS < 1.5 nos últimos 7 dias.'
      ],
      dataQuality: [
        'Regra de funil: conversoes <= cliques <= impressoes em 100% das linhas.',
        'Proteção contra divisão por zero (NULLIF no SQL / np.where no Pandas).'
      ],
      portfolioDeliverables: [
        'Camada semântica documentada explicando por que razões não são aditivas.',
        'Recomendador de realocação de budget baseado em ROAS incremental.'
      ],
      recommendedCsvPreset: { themeId: 'marketing', rows: 5000, mode: 'relational', messiness: 'realistic' }
    },

    // =========================================================================
    // PROJETOS HÍBRIDOS (CSV GERADO + API PÚBLICA REAL!)
    // =========================================================================
    {
      id: 'hybrid-ecommerce-ibge-cambio',
      title: 'Enriquecimento de E-commerce (CSV) com IBGE + Câmbio & Feriados',
      sourceType: 'hybrid',
      themeId: 'ecommerce',
      apiIds: ['ibge', 'brasilapi', 'awesomeapi'],
      level: 'Intermediário',
      duration: '1 a 2 semanas',
      impact: 'Projeto estrela de portfólio!',
      businessProblem: 'O CSV interno de vendas mostra faturamento por cidade em Reais, mas a diretoria quer analisar vendas em Dólar (para investidores), impacto de feriados nacionais e penetração por código oficial do IBGE.',
      architecture: [
        { stage: 'Batch CSV', label: 'Pedidos E-commerce gerados aqui' },
        { stage: 'APIs Públicas', label: 'IBGE + BrasilAPI Feriados + AwesomeAPI USD' },
        { stage: 'Enriquecimento', label: 'Join normalizado (acentos/caixa) + asof merge' },
        { stage: 'Gold', label: 'DuckDB + Parquet (Vendas BRL/USD + Feriados)' }
      ],
      stack: ['Python', 'Requests', 'Pandas', 'DuckDB', 'Parquet', 'Tenacity (Retry)'],
      steps: [
        'Gere o CSV de E-commerce (5.000 linhas, modo Realista) neste aplicativo.',
        'Crie 3 extratores independentes para: Municípios (IBGE), Feriados Nacionais (BrasilAPI) e Dólar diário (AwesomeAPI), salvando o JSON bruto em data/bronze/.',
        'Normalize nomes de cidades (remover acentos, lowercase, strip) para cruzar 100% das cidades do CSV com o código oficial ibge_id.',
        'Use pd.merge_asof() para associar cada data_pedido à cotação de fechamento do dólar mais recente e calcular valor_total_usd.',
        'Enriqueça com a flag eh_feriado_nacional e descubra se feriados aumentam ou reduzem o ticket médio por categoria!'
      ],
      dataQuality: [
        'Taxa de match geográfico (CSV × IBGE) auditada e logada (meta: 100%).',
        'Fallback/cache local dos JSONs das APIs para permitir reprocessamento offline.'
      ],
      portfolioDeliverables: [
        'Pipeline híbrido (Batch + REST API) muito próximo do dia a dia real de empresas brasileiras.',
        'Uso avançado de pd.merge_asof para cruzamento temporal de câmbio.'
      ],
      recommendedCsvPreset: { themeId: 'ecommerce', rows: 5000, mode: 'single', messiness: 'realistic' }
    },
    {
      id: 'hybrid-logistica-clima',
      title: 'Logística (CSV) + Open-Meteo API: Impacto da Chuva nos Atrasos',
      sourceType: 'hybrid',
      themeId: 'logistica',
      apiIds: ['openmeteo', 'ibge'],
      level: 'Avançado',
      duration: '1 a 2 semanas',
      impact: 'Altíssimo valor analítico',
      businessProblem: 'As transportadoras justificam atrasos alegando "chuva intensa". Cruze o CSV de entregas com dados meteorológicos reais da API Open-Meteo por cidade e data para auditar se os atrasos realmente coincidem com precipitação.',
      architecture: [
        { stage: 'CSV Interno', label: 'Envios Logísticos por cidade/data' },
        { stage: 'API Clima', label: 'Open-Meteo Historical/Forecast API' },
        { stage: 'Join Espacial', label: 'Cruzamento por (cidade_destino, data)' },
        { stage: 'Analytics', label: 'Auditoria de SLA ajustado pelo clima' }
      ],
      stack: ['Python', 'Requests', 'Pandas', 'DuckDB', 'Open-Meteo API', 'Docker'],
      steps: [
        'Gere o CSV de Logística (5.000 linhas) no modo Tabela Única.',
        'Mapeie as cidades únicas de destino para latitude/longitude (você pode usar a tabela estacoes.csv do tema IoT ou uma tabela de capitais).',
        'Consulte a Open-Meteo API (uma requisição por cidade única — nunca uma por linha do CSV!) coletando precipitação diária e vento.',
        'Faça o merge do CSV de entregas com o histórico de chuva na data prevista de entrega.',
        'Gere um relatório separando atrasos com justificativa climática real (chuva > 10mm) de atrasos operacionais da transportadora.'
      ],
      dataQuality: [
        'Otimização de chamadas HTTP: deduplicar cidades/datas antes de chamar a API.',
        'Tratamento de timezone (America/Sao_Paulo) ao alinhar datas de entrega com datas climáticas.'
      ],
      portfolioDeliverables: [
        'Prova de conceito de auditoria de SLA baseada em dados externos reais.',
        'Código de extração com rate-limiting respeitoso e cache em Parquet.'
      ],
      recommendedCsvPreset: { themeId: 'logistica', rows: 5000, mode: 'single', messiness: 'realistic' }
    },
    {
      id: 'hybrid-financas-bcb',
      title: 'Conciliação Multi-Moeda: Transações (CSV) + Banco Central (PTAX & IPCA)',
      sourceType: 'hybrid',
      themeId: 'financas',
      apiIds: ['bcb', 'awesomeapi'],
      level: 'Intermediário',
      duration: '1 semana',
      impact: 'Muito valorizado em fintechs',
      businessProblem: 'O extrato bancário contém compras em BRL, USD e EUR ao longo do tempo. É preciso converter todas as despesas para BRL usando a cotação oficial do dia (PTAX/AwesomeAPI) e deflacionar os gastos mensais pelo IPCA do Banco Central.',
      architecture: [
        { stage: 'CSV Interno', label: 'Transações Bancárias (BRL/USD/EUR)' },
        { stage: 'API Oficial', label: 'Banco Central SGS (IPCA + PTAX)' },
        { stage: 'Conciliação', label: 'Conversão cambial + Ajuste inflação' },
        { stage: 'Gold', label: 'Fluxo de Caixa Real (a preços constantes)' }
      ],
      stack: ['Python', 'Requests', 'Pandas', 'Banco Central API', 'DuckDB'],
      steps: [
        'Gere o CSV de Finanças com 5.000 linhas.',
        'Extraia as séries oficiais do Banco Central (SGS 433 IPCA e PTAX USD/EUR) salvando a camada Bronze.',
        'Preencha fins de semana e feriados nas cotações usando forward-fill (.ffill()) no calendário diário.',
        'Converta cada transação estrangeira para BRL usando a taxa exata do dia da compra e calcule o gasto real mensal corrigido pela inflação.'
      ],
      dataQuality: [
        'Validação de cobertura temporal: garantir que toda transação USD/EUR encontrou uma taxa válida após ffill.',
        'Registro da taxa de câmbio aplicada em cada linha para auditabilidade.'
      ],
      portfolioDeliverables: [
        'Módulo reutilizável de ingestão de séries do Banco Central do Brasil.',
        'Relatório financeiro nominal vs real (corrigido pelo IPCA).'
      ],
      recommendedCsvPreset: { themeId: 'financas', rows: 5000, mode: 'single', messiness: 'realistic' }
    },

    // =========================================================================
    // PROJETOS 100% COM APIS PÚBLICAS REAIS
    // =========================================================================
    {
      id: 'api-macro-brasil',
      title: 'Observatório Macroeconômico Brasileiro (Banco Central + IBGE)',
      sourceType: 'api',
      themeId: null,
      apiIds: ['bcb', 'ibge', 'brasilapi'],
      level: 'Iniciante',
      duration: '5 a 7 dias',
      impact: 'Dados 100% reais e oficiais',
      businessProblem: 'Analistas financeiros perdem horas baixando manualmente Selic, IPCA e câmbio em sites governamentais. Automatize um pipeline diário que coleta séries oficiais do BCB e IBGE, calcula juros reais (Selic descontada a inflação) e publica tabelas analíticas prontas.',
      architecture: [
        { stage: 'Extração', label: 'BCB SGS (Selic, IPCA, Dólar) + BrasilAPI' },
        { stage: 'Bronze', label: 'JSON bruto versionado por data de coleta' },
        { stage: 'Silver', label: 'Pandas: padronização datas/tipos + alinhamento mensal' },
        { stage: 'Gold', label: 'DuckDB / Parquet + Juro Real (Equação de Fisher)' },
        { stage: 'Automação', label: 'GitHub Actions agendado (cron diário)' }
      ],
      stack: ['Python', 'Requests', 'Pandas', 'DuckDB', 'GitHub Actions (CI/CD)'],
      steps: [
        'Crie um extrator parametrizado que aceita um dicionário de códigos SGS do Banco Central (ex: 432 Selic, 433 IPCA, 1 Dólar PTAX).',
        'Salve os payloads brutos em JSON e transforme para Parquet na camada Silver convertendo datas BR e floats.',
        'Calcule na Gold o IPCA acumulado em 12 meses (janela móvel de 12 meses com produto composto) e o juro real ex-post.',
        'Configure um workflow no GitHub Actions (schedule cron) para atualizar a base automaticamente toda semana de graça!'
      ],
      dataQuality: [
        'Checagem de completude: alertar se alguma série retornar vazia ou com lag superior a 45 dias.',
        'Controle de timeout e retry exponencial nas chamadas ao BCB.'
      ],
      portfolioDeliverables: [
        'Pipeline rodando automaticamente de graça no GitHub Actions com badge de status verde.',
        'Dataset histórico pronto e gráficos de Selic × IPCA × Juro Real.'
      ]
    },
    {
      id: 'api-camara-transparencia',
      title: 'Radar de Transparência Pública (API Câmara dos Deputados)',
      sourceType: 'api',
      themeId: null,
      apiIds: ['camara', 'ibge'],
      level: 'Intermediário',
      duration: '2 semanas',
      impact: 'Portfólio memorável e cívico',
      businessProblem: 'Os dados de despesas parlamentares (CEAP) ficam distribuídos em centenas de páginas da API pública. Construa um pipeline paginado e incremental que consolida gastos por deputado, partido, UF e categoria de despesa.',
      architecture: [
        { stage: 'Extração', label: 'Loop HATEOAS paginado + Retry/Backoff' },
        { stage: 'Bronze', label: 'NDJSON / Parquet bruto por deputado/ano' },
        { stage: 'Silver', label: 'Deduplicação por codDocumento + Limpeza CNPJ' },
        { stage: 'Gold', label: 'Star Schema (dbt + PostgreSQL/DuckDB)' },
        { stage: 'Consumo', label: 'Painel de Transparência & Outliers' }
      ],
      stack: ['Python', 'Requests', 'Pandas', 'DuckDB / PostgreSQL', 'dbt Core', 'Airflow / Prefect'],
      steps: [
        'Consuma /api/v2/deputados seguindo os links de paginação até capturar todos os parlamentares ativos.',
        'Para um recorte (ex: 1 estado ou ano corrente), extraia /deputados/{id}/despesas respeitando um rate-limit educado e salvando checkpoints.',
        'Deduplique notas fiscais pelo identificador único, limpe CNPJs/nomes de fornecedores e cruze com a população estadual (IBGE).',
        'Modele dim_deputado, dim_fornecedor e fct_despesas no dbt com testes de unicidade e valores não negativos.'
      ],
      dataQuality: [
        'Checkpoint por página/deputado: se a internet cair na metade, o pipeline retoma de onde parou.',
        'Tratamento de valores estornados (despesas negativas válidas vs erros).'
      ],
      portfolioDeliverables: [
        'Scraper/Extrator paginado resiliente com logging estruturado.',
        'Análise de concentração de fornecedores e gastos per capita por estado.'
      ]
    },
    {
      id: 'api-crypto-lakehouse',
      title: 'Pipeline Incremental de Mercado Cripto (CoinGecko + Airflow/Prefect)',
      sourceType: 'api',
      themeId: null,
      apiIds: ['coingecko', 'awesomeapi'],
      level: 'Intermediário',
      duration: '1 a 2 semanas',
      impact: 'Clássico de pipelines agendados',
      businessProblem: 'Monitorar continuamente o top 50 criptomoedas, armazenando snapshots horários sem sobrescrever o histórico (append-only / SCD Tipo 2) para calcular volatilidade, dominância de mercado e médias móveis.',
      architecture: [
        { stage: 'Orquestração', label: 'Prefect / Airflow (a cada 1 hora)' },
        { stage: 'Extração', label: 'CoinGecko Markets API + HTTP 429 Handling' },
        { stage: 'Bronze', label: 'Snapshots JSON imutáveis com collected_at' },
        { stage: 'Silver/Gold', label: 'Parquet particionado por data + Médias Móveis' }
      ],
      stack: ['Python', 'Requests', 'Pandas', 'Prefect ou Airflow', 'Docker', 'DuckDB'],
      steps: [
        'Escreva um coletor que busca as top 50 moedas em BRL/USD na CoinGecko e trata códigos HTTP 429 (Too Many Requests) com backoff.',
        'Grave cada coleta como snapshot imutável particionado por ano/mes/dia/hora.',
        'Implemente uma camada Silver incremental que processa apenas os snapshots novos (watermark de timestamp).',
        'Calcule métricas Gold: ranking histórico de market cap, retorno 24h/7d e alertas de variação extrema (> 10%).'
      ],
      dataQuality: [
        'Controle de watermark para evitar reprocessar todo o histórico a cada execução.',
        'Monitoramento de frescor dos dados (freshness check).'
      ],
      portfolioDeliverables: [
        'Container Docker pronto para subir todo o ambiente com 1 comando (docker compose up).',
        'Documentação de estratégia incremental e tratamento de rate limits.'
      ]
    },
    {
      id: 'api-usgs-earthquakes',
      title: 'Monitoramento Geoespacial Quase Tempo Real (USGS Earthquakes)',
      sourceType: 'api',
      themeId: null,
      apiIds: ['usgs'],
      level: 'Avançado',
      duration: '1 semana',
      impact: 'Diferencial em GeoJSON & Upsert',
      businessProblem: 'O serviço geológico USGS atualiza revisões de magnitude de terremotos após a detecção inicial. Construa um pipeline periódico que lê o feed GeoJSON, faz UPSERT (MERGE) atualizando revisões sem duplicar eventos e classifica alertas sísmicos.',
      architecture: [
        { stage: 'Feed Vivo', label: 'USGS GeoJSON (atualizado a cada minuto)' },
        { stage: 'Parsing', label: 'Desempacotamento GeoJSON -> Tabular' },
        { stage: 'Upsert', label: 'MERGE por event_id (DuckDB / Postgres / Delta)' },
        { stage: 'Geo Analytics', label: 'Mapa interativo + Alerta Magnitude >= 5.0' }
      ],
      stack: ['Python', 'Requests', 'Pandas', 'DuckDB / PostgreSQL', 'Plotly / Folium'],
      steps: [
        'Consuma o feed GeoJSON do USGS (all_day.geojson ou all_week.geojson) e extraia latitude, longitude, profundidade, magnitude e timestamp UTC.',
        'Implemente lógica de UPSERT (INSERT ... ON CONFLICT DO UPDATE no Postgres ou MERGE no DuckDB/Delta) usando event_id e updated_at.',
        'Verifique quantos eventos tiveram revisão de magnitude entre coletas sucessivas.',
        'Gere um mapa interativo (Plotly/Folium) destacando a distribuição geográfica e profundidade dos tremores.'
      ],
      dataQuality: [
        'Idempotência rigorosa via Upsert: rodar o script a cada 5 minutos mantém exatamente 1 registro atualizado por event_id.',
        'Validação geográfica: latitude em [-90, 90] e longitude em [-180, 180].'
      ],
      portfolioDeliverables: [
        'Demonstração clara de Upsert/CDC simples em dados reais atualizados continuamente.',
        'Mapa geoespacial interativo publicado como página estática ou Streamlit.'
      ]
    },
    {
      id: 'api-openfoodfacts-json',
      title: 'Normalização de JSON Semiestruturado (OpenFoodFacts / PokéAPI)',
      sourceType: 'api',
      themeId: null,
      apiIds: ['openfoodfacts', 'pokeapi'],
      level: 'Iniciante',
      duration: '4 a 6 dias',
      impact: 'Domínio de JSON aninhado',
      businessProblem: 'Na engenharia de dados, quase nenhuma API devolve tabelas prontas: você recebe JSONs profundamente aninhados, listas dentro de objetos e chaves faltantes. Construa um normalizador que transforma respostas da OpenFoodFacts (ou PokéAPI) em tabelas relacionais limpas.',
      architecture: [
        { stage: 'Fonte', label: 'OpenFoodFacts API (JSON aninhado complexo)' },
        { stage: 'Flatten', label: 'pd.json_normalize + explode de listas' },
        { stage: 'Normalização', label: '3 tabelas: produtos, nutrientes, ingredientes' },
        { stage: 'Qualidade', label: 'Perfilamento de nulos + Parquet final' }
      ],
      stack: ['Python', 'Requests', 'Pandas (json_normalize / explode)', 'PostgreSQL / DuckDB'],
      steps: [
        'Extraia 200+ produtos brasileiros da OpenFoodFacts (ou 150 registros da PokéAPI) salvando o JSON bruto localmente.',
        'Use pd.json_normalize() e .explode() para quebrar listas aninhadas (categorias, ingredientes/tipos) em tabelas ponte N:N.',
        'Trate campos ausentes, unidades inconsistentes (g vs mg) e texto multilíngue.',
        'Persista o modelo normalizado em PostgreSQL/DuckDB e responda perguntas analíticas via SQL (ex: produtos com maior teor de açúcar por categoria).'
      ],
      dataQuality: [
        'Schema resiliente: acesso seguro a chaves opcionais sem KeyError.',
        'Relatório de completude mostrando o % de preenchimento de cada campo nutricional.'
      ],
      portfolioDeliverables: [
        'Antes e depois visual: de JSON aninhado caótico para modelo relacional 3FN.',
        'Notebook didático explicando json_normalize, explode e normalização.'
      ]
    },

    // =========================================================================
    // NOVOS PROJETOS INICIANTES — Python + Requests + Pandas -> Banco / Arquivo
    // =========================================================================
    {
      id: 'init-csv-ecommerce-PostgreSQL',
      title: 'Primeiro ETL Completo: CSV E-commerce → Pandas → PostgreSQL & Parquet',
      sourceType: 'csv',
      themeId: 'ecommerce',
      apiIds: [],
      level: 'Iniciante',
      duration: '2 a 3 dias',
      impact: 'Base essencial de todo Eng. de Dados',
      businessProblem: 'Você recebeu uma exportação suja de pedidos de e-commerce com nulos, duplicatas, espaços extras e datas misturadas. Construa seu primeiro script ETL completo em Python que limpa tudo com Pandas e entrega um banco PostgreSQL pronto para consultas SQL + um arquivo Parquet final.',
      architecture: [
        { stage: 'Extração', label: 'CSV E-commerce (modo Caótico)' },
        { stage: 'Limpeza', label: 'Python + Pandas (strip, to_datetime, drop_duplicates)' },
        { stage: 'Modelagem', label: 'Tabela limpa + Resumo mensal por categoria' },
        { stage: 'Carga Final', label: 'PostgreSQL + Arquivo Parquet/CSV Gold' }
      ],
      stack: ['Python', 'Pandas', 'PostgreSQL (SQLAlchemy/psycopg2)', 'Parquet (PyArrow)'],
      steps: [
        'Gere o CSV de E-commerce com 2.000 linhas em modo Caótico aqui no gerador.',
        'Leia o CSV com pd.read_csv() tratando na_values e verifique o diagnóstico de nulos e duplicatas.',
        'Aplique limpeza em Pandas: remova duplicatas, normalize textos (.str.strip().str.title()), corrija datas mistas com pd.to_datetime(..., format="mixed") e filtre outliers negativos.',
        'Crie duas tabelas finais: pedidos_tratados e resumo_faturamento_mensal.',
        'Grave ambas no banco PostgreSQL usando df.to_sql(..., if_exists="replace", index=False) e salve também em data/gold/pedidos.parquet.',
        'Execute 3 consultas SQL no PostgreSQL via pd.read_sql() validando que o faturamento bate com o DataFrame.'
      ],
      dataQuality: [
        'Logar no terminal: linhas lidas, duplicatas removidas, outliers filtrados e linhas gravadas no banco.',
        'Comparar o tamanho do arquivo CSV original vs o arquivo Parquet final gerado.'
      ],
      portfolioDeliverables: [
        'Script etl_ecommerce.py limpo e separado em funções extract(), transform() e load().',
        'Consultas SQL de negócio rodando sobre as tabelas no PostgreSQL.'
      ],
      recommendedCsvPreset: { themeId: 'ecommerce', rows: 2000, mode: 'single', messiness: 'chaotic' }
    },
    {
      id: 'init-api-fakestore-PostgreSQL',
      title: 'Mini ETL de E-commerce via API REST (FakeStore → Pandas → PostgreSQL)',
      sourceType: 'api',
      themeId: null,
      apiIds: ['fakestore'],
      level: 'Iniciante',
      duration: '3 a 4 dias',
      impact: 'Treino real de API + Merge + Banco',
      businessProblem: 'Os dados de uma loja virtual ficam em 3 endpoints REST separados (/products, /carts e /users). Extraia os 3 com requests, desempacote os itens de cada carrinho no Pandas, cruze tudo e salve o modelo analítico pronto em um banco PostgreSQL e em CSV final.',
      architecture: [
        { stage: 'Extração', label: 'Python + requests (3 endpoints FakeStore)' },
        { stage: 'Transformação', label: 'Pandas explode() + merge() + cálculo de receita' },
        { stage: 'Carga Banco', label: 'PostgreSQL (produtos, clientes, itens_venda)' },
        { stage: 'Arquivo Final', label: 'CSV Gold consolidado de vendas' }
      ],
      stack: ['Python', 'Requests', 'Pandas', 'PostgreSQL', 'SQL'],
      steps: [
        'Faça requisições GET com requests (com timeout e raise_for_status()) para /products, /carts e /users da FakeStore API.',
        'Salve os 3 JSONs brutos em uma pasta raw/ para não perder os dados originais.',
        'Use df_carts.explode("products") + pd.json_normalize() para transformar cada item do carrinho em uma linha tabular.',
        'Faça merge com produtos (preço e categoria) e usuários (cidade e nome) e calcule valor_item = quantity * price.',
        'Carregue as tabelas finais no PostgreSQL (.to_sql) e exporte vendas_consolidadas.csv pronto para abrir no BI ou Excel.'
      ],
      dataQuality: [
        'Verificar se nenhuma requisição retornou status diferente de 200.',
        'Confirmar que nenhum productId do carrinho ficou sem correspondência após o merge.'
      ],
      portfolioDeliverables: [
        'Pipeline simples e 100% reproduzível que qualquer recrutador roda com python main.py.',
        'Relatório no README mostrando top categorias e clientes a partir de queries SQL no PostgreSQL.'
      ]
    },
    {
      id: 'init-api-ibge-feriados-PostgreSQL',
      title: 'Banco de Dimensões Corporativas: IBGE + BrasilAPI em PostgreSQL & Parquet',
      sourceType: 'api',
      themeId: null,
      apiIds: ['ibge', 'brasilapi'],
      level: 'Iniciante',
      duration: '2 a 3 dias',
      impact: 'Tabela reutilizável em vários projetos',
      businessProblem: 'Quase todo projeto de dados brasileiro precisa de uma tabela oficial de municípios (IBGE) e uma tabela calendário com feriados nacionais. Crie um pipeline em Python + requests + Pandas que constrói e atualiza essas duas dimensões em PostgreSQL e Parquet.',
      architecture: [
        { stage: 'APIs BR', label: 'IBGE Localidades + BrasilAPI Feriados' },
        { stage: 'Transformação', label: 'Pandas: padronização UF, região e dias úteis' },
        { stage: 'Carga', label: 'PostgreSQL (dim_municipios, dim_calendario)' },
        { stage: 'Exportação', label: 'Arquivos Parquet prontos para reuso' }
      ],
      stack: ['Python', 'Requests', 'Pandas', 'PostgreSQL', 'Parquet'],
      steps: [
        'Busque os 5.570 municípios na API do IBGE e normalize o JSON aninhado com pd.json_normalize().',
        'Consulte os feriados nacionais de 2024, 2025 e 2026 na BrasilAPI usando um loop por ano.',
        'Gere um calendário completo com pd.date_range("2024-01-01", "2026-12-31"), marque finais de semana e faça left merge com os feriados para criar a coluna eh_dia_util.',
        'Grave dim_municipios e dim_calendario em um banco PostgreSQL e salve também em arquivos .parquet limpos.'
      ],
      dataQuality: [
        'Garantir exatamente 1 linha por data na dim_calendario (sem datas faltantes nem duplicadas).',
        'Validar unicidade do ibge_id na tabela dim_municipios.'
      ],
      portfolioDeliverables: [
        'Banco dimensional reutilizável com documentação das colunas no README.',
        'Query SQL pronta calculando quantidade de dias úteis por mês/ano.'
      ]
    },
    {
      id: 'init-api-livros-excel-PostgreSQL',
      title: 'ETL Editorial: Open Library API → Pandas → PostgreSQL & Excel Multi-Abas',
      sourceType: 'api',
      themeId: null,
      apiIds: ['openlibrary'],
      level: 'Iniciante',
      duration: '3 dias',
      impact: 'Ótimo para treinar API + Excel/SQL',
      businessProblem: 'Uma escola de tecnologia quer catalogar livros de Python, SQL e Engenharia de Dados consultando a Open Library API, limpando listas de autores/anos ausentes no Pandas e entregando tanto um banco PostgreSQL quanto um relatório Excel pronto para a diretoria.',
      architecture: [
        { stage: 'Extração', label: 'Requests na Open Library API (múltiplos temas)' },
        { stage: 'Limpeza', label: 'Pandas: listas -> strings, deduplicação, décadas' },
        { stage: 'Banco', label: 'PostgreSQL (livros_tech)' },
        { stage: 'Entrega', label: 'Excel (.xlsx) multi-abas (Catálogo + Ranking)' }
      ],
      stack: ['Python', 'Requests', 'Pandas', 'PostgreSQL', 'OpenPyXL (Excel)'],
      steps: [
        'Faça consultas na Open Library API para 3 termos ("python pandas", "data engineering", "sql database") adicionando a coluna tema_busca.',
        'Remova livros duplicados pelo título/chave, extraia o autor principal da lista author_name e trate anos nulos.',
        'Crie a coluna decada_publicacao e calcule quantas edições cada autor publicou.',
        'Salve a base limpa no PostgreSQL e use pd.ExcelWriter(..., engine="openpyxl") para gerar um arquivo .xlsx com 3 abas: Catalogo_Completo, Por_Decada e Top_Autores.'
      ],
      dataQuality: [
        'Checar tipos numéricos de ano de publicação (filtrando valores fora de 1950–2026).',
        'Evitar erros quando a chave author_name ou language vier ausente no JSON.'
      ],
      portfolioDeliverables: [
        'Script configurável por linha de comando para buscar qualquer tema de livros.',
        'Arquivo final Excel multi-abas + banco PostgreSQL populado.'
      ]
    },
    {
      id: 'init-api-espacial-duckdb',
      title: 'Pipeline de Lançamentos Espaciais (Space Devs API → Pandas → DuckDB)',
      sourceType: 'api',
      themeId: null,
      apiIds: ['spacedevs'],
      level: 'Iniciante',
      duration: '3 a 4 dias',
      impact: 'Tema criativo que chama atenção',
      businessProblem: 'Extraia dados reais de missões espaciais (SpaceX, NASA, ESA) via API pública, limpe datas UTC, status e provedores em Pandas, salve em arquivo Parquet e rode análises SQL rápidas usando DuckDB.',
      architecture: [
        { stage: 'Extração', label: 'Requests (Launch Library 2 API + Cache JSON)' },
        { stage: 'Transformação', label: 'Pandas: parsing UTC, status e taxa de sucesso' },
        { stage: 'Arquivo Final', label: 'Parquet particionado por ano' },
        { stage: 'Análise', label: 'DuckDB lendo direto do Parquet' }
      ],
      stack: ['Python', 'Requests', 'Pandas', 'Parquet', 'DuckDB'],
      steps: [
        'Consulte 100 lançamentos recentes usando paginação (?limit=25&offset=...) e salve o JSON local para respeitar o rate limit da API.',
        'Use pd.json_normalize() para extrair agência, foguete, plataforma de lançamento, data UTC e status da missão.',
        'Converta datas para o fuso America/Sao_Paulo, derive ano/mês e crie flag sucesso_missao.',
        'Salve em lancamentos_espaciais.parquet e use DuckDB em Python para consultar taxa de sucesso por agência e foguete.'
      ],
      dataQuality: [
        'Implementar cache simples em disco: se raw/launches.json já existir hoje, não chama a API novamente.',
        'Tratar campos aninhados nulos (missões sem descrição) sem quebrar o script.'
      ],
      portfolioDeliverables: [
        'Pipeline leve com cache local, Parquet final e 5 perguntas respondidas em SQL no DuckDB.'
      ]
    },
    {
      id: 'init-hybrid-streaming-paises',
      title: 'Audiência Global: CSV de Streaming + REST Countries API → PostgreSQL/CSV',
      sourceType: 'hybrid',
      themeId: 'streaming',
      apiIds: ['restcountries'],
      level: 'Iniciante',
      duration: '3 a 4 dias',
      impact: 'Primeiro projeto híbrido CSV + API',
      businessProblem: 'O CSV de Streaming traz sessões por país (Brasil, Portugal, México, Argentina, EUA), mas sem contexto geográfico. Enriqueça o CSV consultando a REST Countries API via requests para calcular horas assistidas por continente e audiência relativa à população.',
      architecture: [
        { stage: 'Fontes', label: 'CSV Streaming + REST Countries API (requests)' },
        { stage: 'De-Para', label: 'Mapeamento PT-BR → ISO2/Nome oficial' },
        { stage: 'Transformação', label: 'Pandas merge + métricas por região/plano' },
        { stage: 'Saída Final', label: 'PostgreSQL + CSV Gold enriquecido' }
      ],
      stack: ['Python', 'Requests', 'Pandas', 'PostgreSQL', 'CSV / Parquet'],
      steps: [
        'Gere o CSV de Streaming (2.000 linhas, modo Realista) aqui no DataForge Studio.',
        'Consulte a REST Countries API com ?fields=name,cca2,region,subregion,population via requests.',
        'Crie um dicionário de normalização de nomes (ex: "Brasil" -> "BR", "EUA" -> "US") e faça o left merge no Pandas.',
        'Calcule total de horas assistidas, taxa de conclusão e sessões por milhão de habitantes para cada país.',
        'Grave a tabela enriquecida no banco PostgreSQL e exporte um CSV final limpo para visualização.'
      ],
      dataQuality: [
        'Validar 100% de correspondência de países no merge (nenhum population nulo após enriquecimento).',
        'Tratar notas nulas de usuários sem distorcer a média.'
      ],
      portfolioDeliverables: [
        'Exemplo limpo de enriquecimento de base interna (CSV) com fonte externa gratuita (API).',
        'Script Python modular + queries SQL de audiência no PostgreSQL.'
      ],
      recommendedCsvPreset: { themeId: 'streaming', rows: 2000, mode: 'single', messiness: 'realistic' }
    },
    {
      id: 'init-hybrid-rh-feriados-excel',
      title: 'Folha & Horas Extras: CSV de RH + BrasilAPI Feriados → PostgreSQL & Excel',
      sourceType: 'hybrid',
      themeId: 'rh',
      apiIds: ['brasilapi'],
      level: 'Iniciante',
      duration: '3 dias',
      impact: 'Caso real de People & Finance',
      businessProblem: 'O RH quer cruzar a base de colaboradores com o calendário oficial de feriados nacionais para estimar o custo mensal de horas extras (adicional de 50% vs 100%) e gerar um banco PostgreSQL + planilha final pronta para a controladoria.',
      architecture: [
        { stage: 'Fontes', label: 'CSV RH + BrasilAPI Feriados (requests)' },
        { stage: 'Limpeza', label: 'Pandas: nulos, salários, datas de admissão' },
        { stage: 'Cálculos', label: 'Valor hora + Custo mensal total por área' },
        { stage: 'Carga Final', label: 'PostgreSQL + Relatório Excel (.xlsx)' }
      ],
      stack: ['Python', 'Requests', 'Pandas', 'PostgreSQL', 'OpenPyXL'],
      steps: [
        'Gere o CSV de RH com 1.500 linhas em modo Realista.',
        'Consulte os feriados nacionais na BrasilAPI usando requests e conte quantos feriados caem em dias úteis no ano.',
        'No Pandas, limpe a base de RH, calcule valor_hora = salario_base / 220 e estime o custo de horas extras por departamento e senioridade.',
        'Carregue a tabela final no PostgreSQL e gere um Excel multi-abas (Resumo_Departamento, Top_Horas_Extras, Feriados_Ano).'
      ],
      dataQuality: [
        'Garantir que colaboradores inativos (ativo == False) não entrem na projeção da folha mensal futura.',
        'Checar que salario_base > 0 e horas_extras_mes >= 0.'
      ],
      portfolioDeliverables: [
        'Pipeline Python de RH completo com saída dupla (banco PostgreSQL + Excel gerencial).'
      ],
      recommendedCsvPreset: { themeId: 'rh', rows: 1500, mode: 'single', messiness: 'realistic' }
    },

    // =========================================================================
    // NOVOS PROJETOS INTERMEDIÁRIOS — Docker, PostgreSQL, Airflow, MinIO, dbt
    // =========================================================================
    {
      id: 'mid-airflow-docker-cambio',
      title: 'Pipeline Diário de Câmbio Global com Apache Airflow + Docker + PostgreSQL',
      sourceType: 'api',
      themeId: null,
      apiIds: ['frankfurter', 'bcb', 'awesomeapi'],
      level: 'Intermediário',
      duration: '1 a 2 semanas',
      impact: 'Stack padrão de vagas Pleno',
      businessProblem: 'Times financeiros precisam de uma base diária unificada de taxas de câmbio (USD, EUR, GBP em BRL) atualizada automaticamente todas as manhãs, com validação de schema e reprocessamento seguro em caso de falha na API.',
      architecture: [
        { stage: 'Orquestração', label: 'Apache Airflow rodando em Docker Compose' },
        { stage: 'Extração', label: 'Frankfurter API + BCB PTAX (Task Python)' },
        { stage: 'Validação', label: 'Pandera DataFrameSchema (limites & tipos)' },
        { stage: 'Carga DW', label: 'PostgreSQL com UPSERT (ON CONFLICT)' },
        { stage: 'Monitor', label: 'Alertas de falha e retry exponencial' }
      ],
      stack: ['Python', 'Requests', 'Pandas', 'Apache Airflow', 'Docker Compose', 'PostgreSQL', 'Pandera'],
      steps: [
        'Configure um docker-compose.yml subindo Apache Airflow e um banco PostgreSQL dedicado para o Data Warehouse.',
        'Crie uma DAG diária (@daily) dividida em 3 tasks claras: extract_fx_rates, transform_and_validate e load_to_postgres.',
        'Na extração, use a data lógica de execução do Airflow (ds) para buscar as taxas do dia na Frankfurter API e AwesomeAPI (tornando backfills possíveis!).',
        'Valide o DataFrame com Pandera garantindo taxas > 0 e sem nulos.',
        'Persista no PostgreSQL usando INSERT ... ON CONFLICT (data, moeda_origem, moeda_destino) DO UPDATE para garantir 100% de idempotência.'
      ],
      dataQuality: [
        'Idempotência real com Airflow backfill: reexecutar uma data passada atualiza o registro sem duplicar.',
        'Contrato de schema em Pandera bloqueando taxas absurdas ou ausentes.'
      ],
      portfolioDeliverables: [
        'Repositório com docker-compose.yml, DAG comentada e prints da árvore de execução (Grid View) do Airflow.',
        'Documentação explicando como rodar um backfill histórico de 30 dias.'
      ]
    },
    {
      id: 'mid-minio-s3-marketing',
      title: 'Data Lake Local S3 (MinIO + Docker) para Mídia Paga Multi-Moeda',
      sourceType: 'hybrid',
      themeId: 'marketing',
      apiIds: ['frankfurter'],
      level: 'Intermediário',
      duration: '1 a 2 semanas',
      impact: 'Simula AWS S3 sem gastar nada',
      businessProblem: 'Uma agência de marketing precisa centralizar CSVs de campanhas (Google, Meta, TikTok) em um Object Storage compatível com S3, converter investimentos para USD/BRL usando câmbio histórico e disponibilizar camadas Bronze/Silver/Gold consultáveis via SQL.',
      architecture: [
        { stage: 'Ingestão', label: 'CSVs Marketing + Frankfurter API (USD/BRL)' },
        { stage: 'Object Storage', label: 'MinIO (S3 local em Docker) — buckets raw/silver/gold' },
        { stage: 'Transformação', label: 'Pandas / Polars + PyArrow via boto3 / s3fs' },
        { stage: 'Query Engine', label: 'DuckDB consultando Parquet direto do MinIO S3' }
      ],
      stack: ['Python', 'Pandas / Polars', 'Docker Compose', 'MinIO (S3)', 'boto3 / s3fs', 'DuckDB'],
      steps: [
        'Suba o MinIO em Docker Compose e crie os buckets bronze, silver e gold (simulando AWS S3).',
        'Gere o pacote relacional de Marketing Digital (10.000 linhas) e faça upload dos CSVs + JSON da Frankfurter API para o bucket bronze via boto3.',
        'Escreva o job Silver que lê direto do MinIO (s3://bronze/...), limpa os dados, converte custo e receita para USD pela data exata e grava Parquet particionado em s3://silver/.',
        'Crie a camada Gold agregada (ROAS, CTR, CPA ponderados por plataforma/criativo) e consulte direto do S3 usando a extensão httpfs do DuckDB.'
      ],
      dataQuality: [
        'Credenciais do MinIO sempre em .env (nunca hardcoded no código).',
        'Verificação de funil (conversoes <= cliques <= impressoes) antes de promover para Gold.'
      ],
      portfolioDeliverables: [
        'Arquitetura S3 Data Lake 100% local e gratuita usando exatamente as mesmas APIs da AWS (boto3/s3fs).',
        'Benchmark de leitura SQL direto em arquivos Parquet no MinIO.'
      ],
      recommendedCsvPreset: { themeId: 'marketing', rows: 10000, mode: 'relational', messiness: 'realistic' }
    },
    {
      id: 'mid-docker-postgres-github',
      title: 'Monitor de Tendências Open-Source (GitHub API + Docker + Postgres + dbt)',
      sourceType: 'api',
      themeId: null,
      apiIds: ['github'],
      level: 'Intermediário',
      duration: '1 a 2 semanas',
      impact: 'Combina API + Docker + dbt Core',
      businessProblem: 'Quais ferramentas de Engenharia de Dados (dbt, Airflow, DuckDB, Polars, Iceberg) estão crescendo mais rápido no GitHub? Construa um pipeline em Docker que coleta snapshots semanais da GitHub API no PostgreSQL e usa dbt para calcular crescimento de estrelas.',
      architecture: [
        { stage: 'Extração', label: 'GitHub REST API (Token .env + Rate Limit)' },
        { stage: 'Bronze DB', label: 'PostgreSQL em Docker (snapshots append-only)' },
        { stage: 'Transformação', label: 'dbt Core (staging → snapshots SCD2 → marts)' },
        { stage: 'CI / Docs', label: 'dbt test + dbt docs + GitHub Actions' }
      ],
      stack: ['Python', 'Requests', 'Pandas', 'Docker', 'PostgreSQL', 'dbt Core', 'GitHub Actions'],
      steps: [
        'Suba um PostgreSQL com Docker Compose e crie um extrator Python que consulta tópicos de dados no GitHub respeitando os headers X-RateLimit-Remaining.',
        'Armazene cada execução como snapshot com data_coleta na tabela raw_github_repos.',
        'Inicialize um projeto dbt Core conectado ao PostgreSQL e construa stg_repos, snp_repos (dbt snapshot) e mart_tendencias_ferramentas.',
        'Crie testes no schema.yml (not_null, unique, accepted_values) e automatize a coleta semanal via GitHub Actions.'
      ],
      dataQuality: [
        'Tratamento automático de autenticação via GITHUB_TOKEN em variável de ambiente.',
        'Testes dbt garantindo que stargazers_count nunca diminua de forma corrompida ou venha nulo.'
      ],
      portfolioDeliverables: [
        'Projeto dbt completo com grafo de linhagem (Lineage Graph) e documentação navegável.',
        'Ranking real das ferramentas de dados mais quentes do momento.'
      ]
    },
    {
      id: 'mid-airflow-saude-qualidade',
      title: 'Orquestração Clínica com Airflow, Pandera/GX & PostgreSQL (CSV + IBGE)',
      sourceType: 'hybrid',
      themeId: 'saude',
      apiIds: ['ibge'],
      level: 'Intermediário',
      duration: '1 a 2 semanas',
      impact: 'Foco forte em Data Quality Gates',
      businessProblem: 'Em dados de saúde, um arquivo corrompido (datas invertidas, idades negativas ou cidades inválidas) não pode ir para o painel gerencial. Monte um pipeline orquestrado no Airflow com portões de qualidade (Quality Gates) que validam e enriquecem lotes clínicos com o IBGE.',
      architecture: [
        { stage: 'Orquestração', label: 'Apache Airflow (Docker) com Branching' },
        { stage: 'Fontes', label: 'CSV Saúde (Caótico) + API IBGE Municípios' },
        { stage: 'Quality Gate', label: 'Pandera / Great Expectations (Aprova vs Quarentena)' },
        { stage: 'DW Final', label: 'PostgreSQL (Star Schema + Auditoria de Lotes)' }
      ],
      stack: ['Python', 'Pandas', 'Apache Airflow', 'Docker Compose', 'PostgreSQL', 'Pandera / Great Expectations'],
      steps: [
        'Gere o CSV de Saúde (5.000 linhas) em modo Caótico para ter erros reais de idade, datas e nulos.',
        'Crie uma DAG no Airflow (Docker) que primeiro sincroniza a dimensão de municípios da API do IBGE.',
        'Implemente uma task de validação com Pandera ou Great Expectations que separa registros válidos dos inválidos e gera um relatório JSON de qualidade.',
        'Use BranchPythonOperator ou quarentena para gravar os válidos no PostgreSQL (fct_atendimentos) e os inválidos na tabela audit_quarentena.',
        'Crie uma tabela final de KPIs de espera (mediana e p90) e custo por especialidade/região IBGE.'
      ],
      dataQuality: [
        'Regra clínica estrita: data_alta >= data_entrada, idade entre 0 e 115 e tempo_espera_min >= 0.',
        'Rastreabilidade de lote: cada linha no banco guarda run_id e dag_execution_date.'
      ],
      portfolioDeliverables: [
        'Arquitetura com Quality Gate real no Airflow + relatório visual de auditoria por execução.',
        'Ambiente inteiro reproduzível via docker compose up.'
      ],
      recommendedCsvPreset: { themeId: 'saude', rows: 5000, mode: 'single', messiness: 'chaotic' }
    },

    // =========================================================================
    // NOVOS PROJETOS AVANÇADOS — PySpark, Iceberg, Delta, Kafka/Redpanda, ClickHouse
    // =========================================================================
    {
      id: 'adv-kafka-financas-streaming',
      title: 'Streaming Antifraude em Tempo Real: Redpanda (Kafka) + PySpark + PostgreSQL',
      sourceType: 'hybrid',
      themeId: 'financas',
      apiIds: ['awesomeapi'],
      level: 'Avançado',
      duration: '2 a 3 semanas',
      impact: 'Projeto Sênior de Streaming',
      businessProblem: 'Fraudes bancárias precisam ser detectadas em segundos, não no lote da madrugada. Simule um fluxo contínuo de transações a partir do CSV financeiro passando por Kafka/Redpanda, enriquecido com cotação em tempo real e processado em janelas deslizantes com PySpark Structured Streaming.',
      architecture: [
        { stage: 'Produtor', label: 'Python Producer enviando CSV Finanças como eventos JSON' },
        { stage: 'Message Broker', label: 'Redpanda / Apache Kafka (Docker Compose)' },
        { stage: 'Stream Engine', label: 'PySpark Structured Streaming (Watermarks + Janela 5min)' },
        { stage: 'Sink Duplo', label: 'PostgreSQL (Alertas Fraude) + Parquet (Histórico)' }
      ],
      stack: ['Python', 'Apache Kafka / Redpanda', 'PySpark Structured Streaming', 'Docker Compose', 'PostgreSQL', 'Parquet'],
      steps: [
        'Suba Redpanda (compatível com API do Kafka, muito mais leve no Docker) + Redpanda Console + PostgreSQL via Docker Compose.',
        'Gere o CSV de Finanças com 25.000 linhas e crie um produtor Python (kafka-python / confluent-kafka) publicando transações em tempo real no tópico transacoes_raw.',
        'Enriqueça transações em USD/EUR com taxa obtida da AwesomeAPI em cache na memória.',
        'Implemente um job PySpark Structured Streaming com watermark que detecta: (a) compras acima de R$ 3.000 fora da cidade base, ou (b) mais de 3 débitos na mesma conta em 5 minutos.',
        'Grave os alertas em tempo real no PostgreSQL e arquive todas as transações processadas em Parquet particionado.'
      ],
      dataQuality: [
        'Garantia de entrega com Checkpointing do Spark Structured Streaming (retomada sem perda após crash).',
        'Roteamento de mensagens JSON malformadas para um tópico Dead-Letter (transacoes_dlq).'
      ],
      portfolioDeliverables: [
        'Stack real de streaming rodando localmente em Docker com GIF/vídeo dos eventos chegando em tempo real.',
        'Explicação técnica de Watermarks, Stateful Aggregations e Dead-Letter Topics no README.'
      ],
      recommendedCsvPreset: { themeId: 'financas', rows: 25000, mode: 'single', messiness: 'realistic' }
    },
    {
      id: 'adv-lakehouse-iceberg-ecommerce',
      title: 'Modern Data Lakehouse: Airflow + MinIO (S3) + PySpark + Apache Iceberg + dbt',
      sourceType: 'hybrid',
      themeId: 'ecommerce',
      apiIds: ['ibge', 'brasilapi', 'awesomeapi'],
      level: 'Avançado',
      duration: '3 semanas',
      impact: 'Arquitetura Enterprise completa',
      businessProblem: 'Construa um Lakehouse moderno de ponta a ponta rodando 100% local via Docker Compose, combinando ingestão batch e APIs públicas, formato de tabela aberto Apache Iceberg (ACID + Time Travel) no MinIO e modelagem analítica em camadas com dbt.',
      architecture: [
        { stage: 'Orquestração', label: 'Apache Airflow (Docker)' },
        { stage: 'Landing S3', label: 'MinIO S3 (CSVs E-commerce + IBGE/Câmbio/Feriados)' },
        { stage: 'Lakehouse Engine', label: 'PySpark gravando tabelas Apache Iceberg (ACID)' },
        { stage: 'Analytics Eng.', label: 'dbt + Trino / DuckDB (Camada Gold)' },
        { stage: 'Governança', label: 'Time Travel + Schema Evolution + Testes' }
      ],
      stack: ['Docker Compose', 'Apache Airflow', 'MinIO (S3)', 'PySpark', 'Apache Iceberg', 'dbt Core', 'DuckDB / Trino'],
      steps: [
        'Monte o docker-compose.yml integrando Airflow, MinIO (S3), catálogo Iceberg (REST/Nesssie ou SQL) e Spark.',
        'Gere o pacote relacional de E-commerce (50.000 linhas, modo Realista) e envie para o bucket bronze no MinIO junto aos dados do IBGE, BrasilAPI e AwesomeAPI.',
        'Escreva jobs PySpark que gravam camadas bronze/silver em tabelas Apache Iceberg particionadas por mês e demonstram MERGE INTO (upsert) e Time Travel.',
        'Simule uma evolução de schema (adicionar coluna cupom_desconto) sem quebrar leituras antigas.',
        'Construa os modelos Gold finais (receita BRL/USD, impacto de feriados, cohort e RFM) com dbt e testes automatizados.'
      ],
      dataQuality: [
        'Transações ACID garantidas pelo Apache Iceberg (sem arquivos corrompidos ou parciais em caso de falha).',
        'Testes de contrato de dados entre Bronze -> Silver -> Gold + auditoria de snapshots Iceberg.'
      ],
      portfolioDeliverables: [
        'Projeto âncora de portfólio mostrando domínio real do stack Modern Data Lakehouse.',
        'Diagrama arquitetural completo, Makefile para subir/derrubar tudo e demonstração de Iceberg Time Travel.'
      ],
      recommendedCsvPreset: { themeId: 'ecommerce', rows: 50000, mode: 'relational', messiness: 'realistic' }
    },
    {
      id: 'adv-clickhouse-iot-realtime',
      title: 'Telemetria IoT em Alta Vazão: Redpanda + ClickHouse + Open-Meteo (Docker)',
      sourceType: 'hybrid',
      themeId: 'iot_clima',
      apiIds: ['openmeteo'],
      level: 'Avançado',
      duration: '2 semanas',
      impact: 'Forte em OLAP & Real-Time Analytics',
      businessProblem: 'Sensores ambientais enviam milhares de leituras por minuto que precisam ser agregadas em tempo real e comparadas com a previsão oficial da Open-Meteo para detectar deriva de calibração de sensores em milissegundos.',
      architecture: [
        { stage: 'Ingestão Stream', label: 'Simulador IoT (CSV) → Redpanda (Kafka)' },
        { stage: 'API Externa', label: 'Open-Meteo Forecast sincronizado por estação' },
        { stage: 'Banco OLAP', label: 'ClickHouse (Kafka Engine + Materialized Views)' },
        { stage: 'Observabilidade', label: 'Grafana / Streamlit lendo em < 50ms' }
      ],
      stack: ['Python', 'Docker Compose', 'Redpanda (Kafka)', 'ClickHouse', 'Open-Meteo API', 'SQL OLAP'],
      steps: [
        'Suba Redpanda e ClickHouse via Docker Compose.',
        'Gere o pacote relacional de IoT & Clima (50.000 linhas) e envie estacoes.csv + previsão real da Open-Meteo (usando latitude/longitude de cada estação) para tabelas de referência no ClickHouse.',
        'Configure uma tabela com Kafka Engine + Materialized View no ClickHouse que consome automaticamente do tópico Redpanda para uma tabela MergeTree particionada por mês.',
        'Crie Materialized Views agregadas por hora/cidade calculando erro médio entre temperatura do sensor e previsão Open-Meteo para detectar sensores descalibrados.'
      ],
      dataQuality: [
        'Descartar ou flagar na view leituras com temperatura fora de [-15°C, 60°C] e bateria < 15%.',
        'Benchmark documentado do tempo de agregação sobre 50k–500k eventos no ClickHouse vs PostgreSQL.'
      ],
      portfolioDeliverables: [
        'Arquitetura OLAP em tempo real (muito valorizada em empresas de IoT, logística e adtech).',
        'DDLs completos do ClickHouse (MergeTree, Kafka Engine e Materialized Views).'
      ],
      recommendedCsvPreset: { themeId: 'iot_clima', rows: 50000, mode: 'relational', messiness: 'chaotic' }
    },
    {
      id: 'adv-airflow-dbt-cosmos-educacao',
      title: 'Analytics Engineering em Produção: Airflow + dbt (Cosmos) + Data Contracts',
      sourceType: 'csv',
      themeId: 'educacao',
      apiIds: [],
      level: 'Avançado',
      duration: '2 semanas',
      impact: 'Padrão moderno de Analytics Eng.',
      businessProblem: 'Em times maduros, rodar um único comando "dbt run" dentro do Airflow esconde qual modelo falhou. Estruture uma plataforma onde cada modelo e teste dbt vira uma task individual no Airflow usando Astronomer Cosmos, com Data Contracts e CI automatizado.',
      architecture: [
        { stage: 'Fonte', label: 'CSVs Relacionais Educação (matriculas, alunos, cursos)' },
        { stage: 'Orquestração', label: 'Apache Airflow + Astronomer Cosmos (Docker)' },
        { stage: 'Transformação', label: 'dbt Core (Staging → Intermediate → Marts)' },
        { stage: 'Governança', label: 'dbt Model Contracts + Slim CI (GitHub Actions)' }
      ],
      stack: ['Docker Compose', 'Apache Airflow', 'Astronomer Cosmos', 'dbt Core', 'PostgreSQL', 'GitHub Actions'],
      steps: [
        'Gere o pacote relacional de Educação (15.000 linhas, modo Caótico) e suba Airflow + PostgreSQL em Docker.',
        'Estruture o projeto dbt em 3 camadas (staging, intermediate, marts) definindo Model Contracts (contract: {enforced: true}) nas tabelas Gold.',
        'Integre o dbt ao Airflow usando Astronomer Cosmos (DbtTaskGroup) para visualizar cada modelo e teste como uma task independente no grafo.',
        'Adicione testes customizados de negócio (ex: auditar media_final recalculada e notas entre 0 e 10) e configure um workflow de CI no GitHub Actions validando cada Pull Request.'
      ],
      dataQuality: [
        'Contratos de dados enforced no dbt: mudanças de tipo ou nome de coluna quebram o build antes de chegar em produção.',
        'Retry granular por modelo via Airflow + Cosmos sem precisar reprocessar todo o projeto.'
      ],
      portfolioDeliverables: [
        'Print do grafo do Airflow renderizando automaticamente a linhagem do dbt via Cosmos.',
        'Pipeline de CI no GitHub Actions rodando dbt build + testes de contrato.'
      ],
      recommendedCsvPreset: { themeId: 'educacao', rows: 15000, mode: 'relational', messiness: 'chaotic' }
    },
    {
      id: 'adv-spark-delta-esportes-cdc',
      title: 'Lakehouse Delta Lake com PySpark, CDC (MERGE/Upsert) & Time Travel',
      sourceType: 'csv',
      themeId: 'esportes',
      apiIds: [],
      level: 'Avançado',
      duration: '2 semanas',
      impact: 'Domínio de Spark + Delta Lake',
      businessProblem: 'Bases esportivas recebem lotes diários de jogos E correções retroativas (ex: gols anulados no VAR, público revisado no borderô). Construa um pipeline PySpark + Delta Lake capaz de processar lotes incrementais com MERGE (CDC), manter histórico auditável e consultar versões anteriores via Time Travel.',
      architecture: [
        { stage: 'Lotes CDC', label: 'CSVs Esportes divididos em Lote 1 + Lote 2 (correções)' },
        { stage: 'Engine', label: 'PySpark + Delta Lake (em Docker)' },
        { stage: 'Upsert CDC', label: 'DeltaTable.merge() atualizando revisões sem duplicar' },
        { stage: 'Manutenção', label: 'OPTIMIZE, ZORDER & Auditoria Time Travel' }
      ],
      stack: ['Python', 'PySpark', 'Delta Lake', 'Docker', 'SQL', 'Parquet'],
      steps: [
        'Gere o pacote relacional de Esportes (15.000 linhas) aqui e crie um script que divide os dados em 2 lotes: carga inicial + lote incremental com novos jogos e 50 placares/públicos corrigidos.',
        'Suba um container Docker com PySpark + Delta Lake pré-configurados.',
        'Implemente o pipeline Medallion gravando em formato Delta e use DeltaTable.forPath(...).merge() para aplicar inserções e atualizações (Upsert/CDC) na tabela prata.',
        'Recalcule a classificação Gold e demonstre via SQL/Python o Time Travel (VERSION AS OF 0 vs VERSION AS OF 1) provando o impacto das correções na tabela do campeonato.',
        'Execute OPTIMIZE e compare a quantidade de arquivos pequenos antes e depois da compactação.'
      ],
      dataQuality: [
        'Validação de unicidade de partida_id após múltiplos lotes MERGE.',
        'Auditoria automatizada listando exatamente quantas partidas foram inseridas vs atualizadas (Delta Commit History).'
      ],
      portfolioDeliverables: [
        'Implementação prática de CDC/Upsert e Time Travel em Delta Lake (tópicos recorrentes em entrevistas de Databricks/Spark).',
        'Notebook e script PySpark reproduzíveis em Docker.'
      ],
      recommendedCsvPreset: { themeId: 'esportes', rows: 15000, mode: 'relational', messiness: 'realistic' }
    }
  ];

  function buildProjectReadmeTemplate(project) {
    const themeObj = project.themeId ? DF.themes.byId(project.themeId) : null;
    const apis = (project.apiIds || []).map((id) => PUBLIC_APIS.find((a) => a.id === id)).filter(Boolean);

    const lines = [
      `# ${project.title}`,
      ``,
      `> Projeto de Engenharia de Dados (${project.level}) — Duração estimada: ${project.duration}`,
      ``,
      `## 1. Problema de Negócio`,
      `${project.businessProblem}`,
      ``,
      `## 2. Arquitetura do Pipeline`,
      '```mermaid',
      'flowchart LR',
      ...project.architecture.map((s, i) => {
        const next = project.architecture[i + 1];
        const currNode = `S${i}["${s.stage}: ${s.label}"]`;
        return next ? `    ${currNode} --> S${i + 1}["${next.stage}: ${next.label}"]` : (project.architecture.length === 1 ? `    ${currNode}` : null);
      }).filter(Boolean),
      '```',
      ``,
      `## 3. Fontes de Dados`,
      ...(themeObj ? [`- **Dataset CSV (DataForge Studio)**: Tema *${themeObj.name}*`] : []),
      ...apis.map((a) => `- **API Pública**: [${a.name}](${a.docsUrl}) — \`${a.baseUrl}\``),
      ``,
      `## 4. Stack Tecnológica`,
      project.stack.map((s) => `- ${s}`).join('\n'),
      ``,
      `## 5. Etapas de Implementação`,
      ...project.steps.map((st, idx) => `- [ ] **Passo ${idx + 1}:** ${st}`),
      ``,
      `## 6. Controles de Qualidade & Boas Práticas`,
      ...project.dataQuality.map((q) => `- ${q}`),
      ``,
      `## 7. Entregáveis de Portfólio`,
      ...project.portfolioDeliverables.map((d) => `- ${d}`),
      ...(project.powerBiGuide ? [
        ``,
        `## 8. Guia de Dashboard no Power BI`,
        `- **Conexão:** ${project.powerBiGuide.connection}`,
        `- **Medidas DAX sugeridas:**`,
        ...project.powerBiGuide.daxMeasures.map((m) => `  - \`${m}\``),
        `- **Páginas e Visuais:**`,
        ...project.powerBiGuide.visuals.map((v) => `  - ${v}`)
      ] : []),
      ``,
      `## ${project.powerBiGuide ? '9' : '8'}. Como Executar Localmente`,
      '```bash',
      'python -m venv .venv',
      'source .venv/bin/activate  # Windows: .venv\\Scripts\\activate',
      'pip install -r requirements.txt',
      'python src/pipeline.py',
      '```'
    ];
    return lines.join('\n');
  }

  DF.projectsData = {
    apis: PUBLIC_APIS,
    projects: PROJECTS,
    apiById(id) {
      return PUBLIC_APIS.find((a) => a.id === id);
    },
    projectsForTheme(themeId) {
      return PROJECTS.filter((p) => p.themeId === themeId);
    },
    buildProjectReadmeTemplate
  };
})(window.DataForge);
