/* ============================================================================
 * DataForge Studio — Cloud, Databricks, Airflow Beginners & +30 Public APIs
 * Expands catalog to 62 Public APIs & 80 Progressive Data Engineering Projects
 * ============================================================================ */
window.DataForge = window.DataForge || {};

(function (DF) {
  'use strict';

  const MORE_APIS = [
    {
      id: 'binance',
      name: 'Binance Public Market API',
      category: 'Cripto & Mercados',
      auth: 'Sem chave (Grátis)',
      format: 'JSON',
      baseUrl: 'https://api.binance.com/api/v3/ticker/24hr?symbol=BTCBRL',
      docsUrl: 'https://developers.binance.com/docs/binance-spot-api-docs/rest-api/market-data-endpoints',
      description: 'Cotações 24h, livros de ofertas e velas históricas OHLCV (/klines) de centenas de pares cripto incluindo pares em Reais (BTCBRL, ETHBRL).',
      engineeringNotes: 'O endpoint /klines retorna listas posicionais sem nomes de colunas — ótimo exercício para aplicar schema explícito no Pandas ou PySpark/Databricks.',
      snippet: `import requests\nimport pandas as pd\n\nparams = {"symbol": "BTCBRL", "interval": "1d", "limit": 60}\nrows = requests.get("https://api.binance.com/api/v3/klines", params=params, timeout=20).json()\ncols = ["open_time", "open", "high", "low", "close", "volume", "close_time", "qav", "trades", "tb_base", "tb_quote", "ignore"]\ndf = pd.DataFrame(rows, columns=cols)[["open_time", "open", "high", "low", "close", "volume"]]\ndf["open_time"] = pd.to_datetime(df["open_time"], unit="ms")\nprint(df.tail())`
    },
    {
      id: 'coinbase',
      name: 'Coinbase Exchange Rates API',
      category: 'Cripto & Mercados',
      auth: 'Sem chave (Grátis)',
      format: 'JSON',
      baseUrl: 'https://api.coinbase.com/v2/exchange-rates?currency=USD',
      docsUrl: 'https://docs.cdp.coinbase.com/coinbase-app/track-apis/exchange-rates',
      description: 'Taxas de câmbio instantâneas de uma moeda base para mais de 180 moedas fiduciárias e criptomoedas em uma única requisição.',
      engineeringNotes: 'Retorna um dicionário chave-valor em data.rates — perfeito para praticar conversão dict -> DataFrame e armazenamento incremental no PostgreSQL.',
      snippet: `import requests\nimport pandas as pd\n\nrates = requests.get("https://api.coinbase.com/v2/exchange-rates?currency=USD", timeout=20).json()["data"]["rates"]\ndf_rates = pd.DataFrame(list(rates.items()), columns=["moeda", "taxa_por_usd"])\ndf_rates["taxa_por_usd"] = pd.to_numeric(df_rates["taxa_por_usd"])\nprint(df_rates[df_rates["moeda"].isin(["BRL", "EUR", "GBP", "BTC", "ETH"])])`
    },
    {
      id: 'coincap',
      name: 'CoinCap Assets API v2',
      category: 'Cripto & Mercados',
      auth: 'Sem chave (Grátis)',
      format: 'JSON',
      baseUrl: 'https://api.coincap.io/v2/assets?limit=50',
      docsUrl: 'https://docs.coincap.io/',
      description: 'Ranking de ativos digitais com preço USD, volume 24h, oferta circulante, capitalização de mercado e histórico diário/horário.',
      engineeringNotes: 'Todos os números chegam como string para preservar precisão decimal — ótimo cenário para conversão com pd.to_numeric() e validação de tipos.',
      snippet: `import requests\nimport pandas as pd\n\ndata = requests.get("https://api.coincap.io/v2/assets?limit=30", timeout=25).json()["data"]\ndf_cap = pd.DataFrame(data)[["rank", "symbol", "name", "priceUsd", "marketCapUsd", "changePercent24Hr"]]\nfor c in ["priceUsd", "marketCapUsd", "changePercent24Hr"]:\n    df_cap[c] = pd.to_numeric(df_cap[c], errors="coerce").round(2)\nprint(df_cap.head(10))`
    },
    {
      id: 'er_api',
      name: 'Open ExchangeRate-API (ER-API)',
      category: 'Finanças & Economia',
      auth: 'Sem chave (Grátis)',
      format: 'JSON',
      baseUrl: 'https://open.er-api.com/v6/latest/BRL',
      docsUrl: 'https://www.exchangerate-api.com/docs/free',
      description: 'Cotações diárias gratuitas sem cadastro para mais de 160 moedas mundiais a partir de qualquer moeda base (BRL, USD, EUR).',
      engineeringNotes: 'Atualizada 1x ao dia com timestamp da próxima atualização (time_next_update_utc) — ótima para tarefas diárias no Airflow ou Azure/AWS.',
      snippet: `import requests\nimport pandas as pd\n\nresp = requests.get("https://open.er-api.com/v6/latest/BRL", timeout=20).json()\ndf_er = pd.DataFrame(list(resp["rates"].items()), columns=["moeda", "valor_para_1_brl"])\ndf_er["atualizado_em"] = resp["time_last_update_utc"]\nprint(df_er[df_er["moeda"].isin(["USD", "EUR", "GBP", "ARS", "JPY"])])`
    },
    {
      id: 'us_treasury',
      name: 'US Treasury Fiscal Data API',
      category: 'Finanças & Economia',
      auth: 'Sem chave (Grátis)',
      format: 'JSON / CSV',
      baseUrl: 'https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v2/accounting/od/debt_to_penny?page[size]=50&sort=-record_date',
      docsUrl: 'https://fiscaldata.treasury.gov/api-documentation/',
      description: 'Dados fiscais oficiais do Tesouro Americano: dívida pública diária (Debt to the Penny), taxas médias de juros, receitas e gastos federais.',
      engineeringNotes: 'API modelo com filtros avançados (?filter=record_date:gte:2020-01-01) e metadados completos de paginação (meta.total-pages) — excelente para BigQuery e Power BI.',
      snippet: `import requests\nimport pandas as pd\n\nurl = "https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v2/accounting/od/debt_to_penny"\nresp = requests.get(url, params={"page[size]": 30, "sort": "-record_date"}, timeout=25).json()\ndf_debt = pd.DataFrame(resp["data"])[["record_date", "tot_pub_debt_out_amt"]]\ndf_debt["tot_pub_debt_out_amt"] = pd.to_numeric(df_debt["tot_pub_debt_out_amt"])\nprint(df_debt.head())`
    },
    {
      id: 'nager_date',
      name: 'Nager.Date Public Holidays API',
      category: 'Brasil & Utilidades',
      auth: 'Sem chave (Grátis)',
      format: 'JSON',
      baseUrl: 'https://date.nager.at/api/v3/PublicHolidays/2026/BR',
      docsUrl: 'https://date.nager.at/Api',
      description: 'Feriados públicos nacionais e regionais de mais de 100 países (BR, US, PT, MX, AR, DE, GB) para enriquecer tabelas calendário globais.',
      engineeringNotes: 'Indispensável para empresas multinacionais e projetos híbridos que cruzam vendas ou RH de múltiplos países.',
      snippet: `import requests\nimport pandas as pd\n\npaises = ["BR", "US", "PT", "AR"]\ndfs = [pd.DataFrame(requests.get(f"https://date.nager.at/api/v3/PublicHolidays/2026/{p}", timeout=15).json()) for p in paises]\ndf_hol = pd.concat(dfs, ignore_index=True)[["date", "countryCode", "localName", "name"]]\nprint(df_hol.head(10))`
    },
    {
      id: 'openmeteo_marine',
      name: 'Open-Meteo Marine & Waves API',
      category: 'Clima & IoT',
      auth: 'Sem chave (Grátis)',
      format: 'JSON',
      baseUrl: 'https://marine-api.open-meteo.com/v1/marine?latitude=-23.96&longitude=-46.33&hourly=wave_height,wave_period,wave_direction',
      docsUrl: 'https://open-meteo.com/en/docs/marine-weather-api',
      description: 'Condições oceânicas e portuárias horárias: altura de ondas, swell, período e direção das marés por coordenada costeira (ex: Porto de Santos, Paranaguá, Suape).',
      engineeringNotes: 'Combina com o tema Logística & Supply Chain para monitorar risco de atrasos marítimos e portuários em Databricks ou PostgreSQL.',
      snippet: `import requests\nimport pandas as pd\n\nparams = {"latitude": -23.96, "longitude": -46.33, "hourly": "wave_height,wave_period"}\ndata = requests.get("https://marine-api.open-meteo.com/v1/marine", params=params, timeout=25).json()\ndf_mar = pd.DataFrame(data["hourly"])\ndf_mar["time"] = pd.to_datetime(df_mar["time"])\nprint(df_mar.head())`
    },
    {
      id: 'nasa_eonet',
      name: 'NASA EONET (Desastres & Eventos Naturais)',
      category: 'Ciência & Espaço',
      auth: 'Sem chave (Grátis)',
      format: 'GeoJSON',
      baseUrl: 'https://eonet.gsfc.nasa.gov/api/v3/events?limit=50&status=open',
      docsUrl: 'https://eonet.gsfc.nasa.gov/docs/v3',
      description: 'Observatório da NASA com eventos naturais ativos e históricos no planeta: incêndios florestais, tempestades severas, vulcões, icebergs e inundações.',
      engineeringNotes: 'Cada evento possui múltiplas geometrias (trajetória ao longo do tempo) — ótimo para praticar explode + análise geoespacial em AWS S3 / Athena.',
      snippet: `import requests\nimport pandas as pd\n\nevents = requests.get("https://eonet.gsfc.nasa.gov/api/v3/events?limit=40&status=open", timeout=30).json()["events"]\nrows = [\n    {"id": e["id"], "titulo": e["title"], "categoria": e["categories"][0]["title"],\n     "data": e["geometry"][-1]["date"], "coords": e["geometry"][-1]["coordinates"]}\n    for e in events if e.get("geometry")\n]\nprint(pd.DataFrame(rows).head(10))`
    },
    {
      id: 'sunrise_sunset',
      name: 'Sunrise-Sunset Solar API',
      category: 'Clima & IoT',
      auth: 'Sem chave (Grátis)',
      format: 'JSON',
      baseUrl: 'https://api.sunrise-sunset.org/json?lat=-23.5505&lng=-46.6333&formatted=0',
      docsUrl: 'https://sunrise-sunset.org/api',
      description: 'Horários astronômicos de nascer do sol, pôr do sol, meio-dia solar e duração do dia (day_length) em ISO-8601 para qualquer latitude/longitude.',
      engineeringNotes: 'Use formatted=0 para receber timestamps UTC padronizados — ótimo para enriquecer dados de sensores IoT ou energia fotovoltaica.',
      snippet: `import requests\nimport pandas as pd\n\nresp = requests.get("https://api.sunrise-sunset.org/json", params={"lat": -23.55, "lng": -46.63, "formatted": 0}, timeout=15).json()["results"]\ndf_sol = pd.DataFrame([resp])[["sunrise", "sunset", "solar_noon", "day_length"]]\nprint(df_sol)`
    },
    {
      id: 'gbif',
      name: 'GBIF Biodiversity API',
      category: 'Ciência & Espaço',
      auth: 'Sem chave (Grátis)',
      format: 'JSON',
      baseUrl: 'https://api.gbif.org/v1/occurrence/search?country=BR&limit=50&offset=0',
      docsUrl: 'https://techdocs.gbif.org/en/openapi/',
      description: 'Maior base aberta de biodiversidade do mundo, com milhões de ocorrências georreferenciadas de fauna e flora no Brasil (espécie, bioma, latitude/longitude, ano).',
      engineeringNotes: 'Volume massivo e paginação via limit/offset — cenário perfeito para ingestão em nuvem (GCP BigQuery / AWS S3) e particionamento por estado/ano.',
      snippet: `import requests\nimport pandas as pd\n\nresp = requests.get("https://api.gbif.org/v1/occurrence/search", params={"country": "BR", "limit": 50}, timeout=30).json()\ncols = ["key", "species", "kingdom", "stateProvince", "decimalLatitude", "decimalLongitude", "year"]\ndf_bio = pd.DataFrame(resp["results"])[[c for c in cols if c in pd.DataFrame(resp["results"]).columns]]\nprint(df_bio.dropna(subset=["species"]).head(10))`
    },
    {
      id: 'nominatim',
      name: 'OpenStreetMap Nominatim Geocoding',
      category: 'Geoespacial & Eventos',
      auth: 'Sem chave (User-Agent)',
      format: 'JSON',
      baseUrl: 'https://nominatim.openstreetmap.org/search?city=Curitiba&country=Brazil&format=json&limit=3',
      docsUrl: 'https://nominatim.org/release-docs/latest/api/Search/',
      description: 'Serviço gratuito de geocodificação do OpenStreetMap que converte nomes de cidades/endereços em latitude, longitude e bounding boxes.',
      engineeringNotes: 'Política de uso exige header User-Agent identificável e máximo 1 req/segundo — sempre deduplicar cidades únicas e salvar cache em PostgreSQL/Parquet.',
      snippet: `import requests\nimport pandas as pd\n\nheaders = {"User-Agent": "DataForgeStudioStudy/1.0"}\nparams = {"city": "Curitiba", "country": "Brazil", "format": "json", "limit": 1}\ndata = requests.get("https://nominatim.openstreetmap.org/search", params=params, headers=headers, timeout=20).json()\nprint(pd.DataFrame(data)[["display_name", "lat", "lon"]])`
    },
    {
      id: 'wikipedia_pageviews',
      name: 'Wikimedia / Wikipedia Pageviews API',
      category: 'Tecnologia & Dev',
      auth: 'Sem chave (User-Agent)',
      format: 'JSON',
      baseUrl: 'https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/pt.wikipedia/all-access/user/Python/daily/20250101/20250131',
      docsUrl: 'https://doc.wikimedia.org/generated-data-platform/aqs/analytics-api/',
      description: 'Tráfego real diário de visualizações de qualquer artigo da Wikipédia em português ou inglês — ótimo para séries temporais de interesse público.',
      engineeringNotes: 'Datas na URL usam formato YYYYMMDD e a API pede User-Agent personalizado. Excelente para testar carga incremental diária em PostgreSQL na nuvem.',
      snippet: `import requests\nimport pandas as pd\n\nheaders = {"User-Agent": "DataForgeStudyBot/1.0 (contato@exemplo.com)"}\nurl = "https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/pt.wikipedia/all-access/user/Python/daily/20250101/20250131"\nitems = requests.get(url, headers=headers, timeout=20).json()["items"]\ndf_wiki = pd.DataFrame(items)[["article", "timestamp", "views"]]\ndf_wiki["data"] = pd.to_datetime(df_wiki["timestamp"].str[:8], format="%Y%m%d")\nprint(df_wiki[["data", "article", "views"]].tail())`
    },
    {
      id: 'arxiv',
      name: 'arXiv API (Preprints em XML/Atom)',
      category: 'Ciência & Espaço',
      auth: 'Sem chave (Grátis)',
      format: 'XML (Atom)',
      baseUrl: 'https://export.arxiv.org/api/query?search_query=cat:cs.DB&start=0&max_results=25',
      docsUrl: 'https://info.arxiv.org/help/api/index.html',
      description: 'Artigos recentes de ciência da computação, bancos de dados (cs.DB), IA (cs.AI) e engenharia retornados em feed XML/Atom.',
      engineeringNotes: 'Diferencial de portfólio: quase todo mundo só consome JSON; extrair e parsear XML/Atom com xml.etree.ElementTree + Pandas destaca seu currículo!',
      snippet: `import requests\nimport xml.etree.ElementTree as ET\nimport pandas as pd\n\nxml_text = requests.get("https://export.arxiv.org/api/query?search_query=cat:cs.DB&max_results=15", timeout=25).text\nns = {"atom": "http://www.w3.org/2005/Atom"}\nroot = ET.fromstring(xml_text)\nrows = [{"titulo": e.find("atom:title", ns).text.strip(), "publicado": e.find("atom:published", ns).text[:10]} for e in root.findall("atom:entry", ns)]\nprint(pd.DataFrame(rows).head())`
    },
    {
      id: 'crossref',
      name: 'Crossref Academic Metadata API',
      category: 'Ciência & Espaço',
      auth: 'Sem chave (Grátis)',
      format: 'JSON',
      baseUrl: 'https://api.crossref.org/works?query=data+lakehouse&rows=25',
      docsUrl: 'https://api.crossref.org/swagger-ui/index.html',
      description: 'Metadados bibliográficos globais com DOIs, citações, editoras científicas, anos de publicação e tipos de documento.',
      engineeringNotes: 'Datas vêm como listas aninhadas (published.date-parts: [[2024, 5, 12]]) — excelente treino de normalização defensiva no Pandas.',
      snippet: `import requests\nimport pandas as pd\n\nitems = requests.get("https://api.crossref.org/works", params={"query": "data lakehouse", "rows": 20}, timeout=25).json()["message"]["items"]\ndf_cr = pd.DataFrame([{"doi": x.get("DOI"), "titulo": (x.get("title") or [""])[0], "citacoes": x.get("is-referenced-by-count", 0)} for x in items])\nprint(df_cr.sort_values("citacoes", ascending=False).head())`
    },
    {
      id: 'stackexchange',
      name: 'Stack Exchange / Stack Overflow API',
      category: 'Tecnologia & Dev',
      auth: 'Sem chave (Grátis)',
      format: 'JSON (Gzip)',
      baseUrl: 'https://api.stackexchange.com/2.3/questions?order=desc&sort=votes&tagged=pandas&site=stackoverflow&pagesize=30',
      docsUrl: 'https://api.stackexchange.com/docs',
      description: 'Perguntas, tags, visualizações, respostas aceitas e tendências de dúvidas da comunidade Stack Overflow (ex: pandas, pyspark, airflow, dbt).',
      engineeringNotes: 'Monitora quota_remaining na própria resposta JSON — ideal para aprender controle de cota de API em pipelines agendados no Airflow.',
      snippet: `import requests\nimport pandas as pd\n\nparams = {"order": "desc", "sort": "votes", "tagged": "pandas", "site": "stackoverflow", "pagesize": 25}\nresp = requests.get("https://api.stackexchange.com/2.3/questions", params=params, timeout=25).json()\ndf_so = pd.DataFrame(resp["items"])[["question_id", "title", "score", "view_count", "answer_count", "is_answered"]]\nprint(df_so.head(10))`
    },
    {
      id: 'npm_downloads',
      name: 'npm Registry Downloads API',
      category: 'Tecnologia & Dev',
      auth: 'Sem chave (Grátis)',
      format: 'JSON',
      baseUrl: 'https://api.npmjs.org/downloads/range/last-month/react',
      docsUrl: 'https://github.com/npm/registry/blob/main/docs/download-counts.md',
      description: 'Contagem diária real de downloads de qualquer pacote JavaScript/TypeScript no ecossistema npm (react, next, vue, typescript, duckdb).',
      engineeringNotes: 'Combina com PyPI Stats para construir um observatório completo de tendências de desenvolvimento Web + Dados.',
      snippet: `import requests\nimport pandas as pd\n\ndata = requests.get("https://api.npmjs.org/downloads/range/last-month/typescript", timeout=20).json()["downloads"]\ndf_npm = pd.DataFrame(data)\ndf_npm["day"] = pd.to_datetime(df_npm["day"])\nprint(df_npm.tail(10))`
    },
    {
      id: 'gitlab',
      name: 'GitLab Public Projects API',
      category: 'Tecnologia & Dev',
      auth: 'Sem chave (Grátis)',
      format: 'JSON',
      baseUrl: 'https://gitlab.com/api/v4/projects?order_by=star_count&sort=desc&per_page=30',
      docsUrl: 'https://docs.gitlab.com/ee/api/projects.html',
      description: 'Repositórios públicos do GitLab com estrelas, forks, tópicos, visibilidade e datas de atividade recente.',
      engineeringNotes: 'Paginação baseada em headers HTTP (X-Next-Page / X-Total-Pages) — ótimo contraste técnico em relação à paginação no corpo JSON.',
      snippet: `import requests\nimport pandas as pd\n\nresp = requests.get("https://gitlab.com/api/v4/projects", params={"order_by": "star_count", "sort": "desc", "per_page": 20}, timeout=25).json()\ndf_gl = pd.DataFrame(resp)[["id", "name_with_namespace", "star_count", "forks_count", "last_activity_at"]]\nprint(df_gl.head(10))`
    },
    {
      id: 'remotive',
      name: 'Remotive Remote Jobs API',
      category: 'Carreira & Mercado',
      auth: 'Sem chave (Grátis)',
      format: 'JSON',
      baseUrl: 'https://remotive.com/api/remote-jobs?category=data&limit=50',
      docsUrl: 'https://remotive.com/api-documentation',
      description: 'Vagas reais remotas na área de Dados, Software e DevOps com título, empresa, categoria, tags de tecnologias, faixa salarial e região.',
      engineeringNotes: 'Incrível para extrair as ferramentas mais exigidas nas vagas de Engenharia de Dados (regex em description + tags) e exibir no Power BI!',
      snippet: `import requests\nimport pandas as pd\n\njobs = requests.get("https://remotive.com/api/remote-jobs", params={"category": "data", "limit": 50}, timeout=25).json()["jobs"]\ndf_jobs = pd.DataFrame(jobs)[["id", "title", "company_name", "candidate_required_location", "salary", "publication_date", "tags"]]\nprint(df_jobs.head(10))`
    },
    {
      id: 'arbeitnow',
      name: 'Arbeitnow Job Board API',
      category: 'Carreira & Mercado',
      auth: 'Sem chave (Grátis)',
      format: 'JSON',
      baseUrl: 'https://www.arbeitnow.com/api/job-board-api?page=1',
      docsUrl: 'https://www.arbeitnow.com/api/job-board-api',
      description: 'Feed público paginado de vagas de tecnologia na Europa e trabalho remoto, com tags, localização e data de publicação em timestamp Unix.',
      engineeringNotes: 'Combina com Remotive API para treinar unificação de múltiplas fontes de vagas em um banco PostgreSQL via Docker.',
      snippet: `import requests\nimport pandas as pd\n\ndata = requests.get("https://www.arbeitnow.com/api/job-board-api?page=1", timeout=25).json()["data"]\ndf_ab = pd.DataFrame(data)[["slug", "company_name", "title", "remote", "location", "tags", "created_at"]]\ndf_ab["created_at"] = pd.to_datetime(df_ab["created_at"], unit="s")\nprint(df_ab.head(10))`
    },
    {
      id: 'thesportsdb',
      name: 'TheSportsDB Free API',
      category: 'Esportes',
      auth: 'Chave pública "3" (Grátis)',
      format: 'JSON',
      baseUrl: 'https://www.thesportsdb.com/api/v1/json/3/search_all_teams.php?l=Brazilian%20Serie%20A',
      docsUrl: 'https://www.thesportsdb.com/free_sports_api',
      description: 'Clubes, estádios, capacidades, ano de fundação, ligas e eventos esportivos do mundo inteiro — incluindo times do Brasileirão Série A.',
      engineeringNotes: 'Perfeita para enriquecer o CSV de Futebol com dados reais de estádio, ano de fundação e localização.',
      snippet: `import requests\nimport pandas as pd\n\nurl = "https://www.thesportsdb.com/api/v1/json/3/search_all_teams.php?l=Brazilian%20Serie%20A"\nteams = requests.get(url, timeout=25).json()["teams"]\ndf_br = pd.DataFrame(teams)[["idTeam", "strTeam", "intFormedYear", "strStadium", "intStadiumCapacity", "strLocation"]]\nprint(df_br.head(10))`
    },
    {
      id: 'openligadb',
      name: 'OpenLigaDB (Futebol Europeu)',
      category: 'Esportes',
      auth: 'Sem chave (Grátis)',
      format: 'JSON',
      baseUrl: 'https://api.openligadb.de/getmatchdata/bl1/2024',
      docsUrl: 'https://api.openligadb.de/index.html',
      description: 'Resultados completos, rodadas, gols por minuto e artilharia de temporadas inteiras da Bundesliga alemã sem necessidade de cadastro.',
      engineeringNotes: 'Contém placares parciais (1º tempo vs placar final) dentro de listas matchResults — ótimo exercício de filtragem de arrays JSON no Pandas.',
      snippet: `import requests\nimport pandas as pd\n\nmatches = requests.get("https://api.openligadb.de/getmatchdata/bl1/2024", timeout=30).json()\nrows = [\n    {"rodada": m["group"]["groupOrderID"], "data": m["matchDateTime"],\n     "mandante": m["team1"]["teamName"], "visitante": m["team2"]["teamName"],\n     "finalizado": m["matchIsFinished"]}\n    for m in matches\n]\nprint(pd.DataFrame(rows).head(10))`
    },
    {
      id: 'chesscom',
      name: 'Chess.com Public Data API',
      category: 'Esportes',
      auth: 'Sem chave (User-Agent)',
      format: 'JSON',
      baseUrl: 'https://api.chess.com/pub/leaderboards',
      docsUrl: 'https://www.chess.com/news/view/published-data-api',
      description: 'Rankings globais de xadrez (Blitz, Rapid, Bullet), perfis de Grandes Mestres, títulos FIDE, países e histórico mensal de partidas.',
      engineeringNotes: 'Exige header User-Agent. Permite cruzar o país dos jogadores com REST Countries e montar rankings no PostgreSQL e Power BI.',
      snippet: `import requests\nimport pandas as pd\n\nheaders = {"User-Agent": "DataForgeStudyApp/1.0"}\nboards = requests.get("https://api.chess.com/pub/leaderboards", headers=headers, timeout=25).json()\ndf_blitz = pd.DataFrame(boards["live_blitz"])[["rank", "username", "title", "score", "win_count", "loss_count"]]\nprint(df_blitz.head(10))`
    },
    {
      id: 'cheapshark',
      name: 'CheapShark API (Ofertas Steam/PC)',
      category: 'Entretenimento & Mídia',
      auth: 'Sem chave (Grátis)',
      format: 'JSON',
      baseUrl: 'https://www.cheapshark.com/api/1.0/deals?storeID=1&pageSize=50',
      docsUrl: 'https://apidocs.cheapshark.com/',
      description: 'Monitor real de promoções de jogos de PC (Steam, GOG, Humble, GreenManGaming) com preço cheio, preço promocional, % de desconto e nota Metacritic.',
      engineeringNotes: 'Ótima para aprender monitoramento diário de preços no Apache Airflow + Docker + PostgreSQL + dashboard de melhores descontos no Power BI!',
      snippet: `import requests\nimport pandas as pd\n\ndeals = requests.get("https://www.cheapshark.com/api/1.0/deals", params={"storeID": 1, "pageSize": 30}, timeout=25).json()\ndf_deals = pd.DataFrame(deals)[["title", "salePrice", "normalPrice", "savings", "metacriticScore", "steamRatingPercent"]]\nfor c in ["salePrice", "normalPrice", "savings"]:\n    df_deals[c] = pd.to_numeric(df_deals[c], errors="coerce").round(2)\nprint(df_deals.head(10))`
    },
    {
      id: 'itunes',
      name: 'Apple iTunes & Podcasts Search API',
      category: 'Entretenimento & Mídia',
      auth: 'Sem chave (Grátis)',
      format: 'JSON',
      baseUrl: 'https://itunes.apple.com/search?term=engenharia+de+dados&country=BR&entity=podcast&limit=30',
      docsUrl: 'https://performance-partners.apple.com/search-api',
      description: 'Busca gratuita no catálogo brasileiro da Apple para podcasts, músicas, aplicativos e audiobooks com gênero, quantidade de episódios e datas.',
      engineeringNotes: 'Permite parametrizar country=BR e entity=podcast/musicTrack/software — ótimo para comparar catálogos digitais por tema.',
      snippet: `import requests\nimport pandas as pd\n\nparams = {"term": "dados", "country": "BR", "entity": "podcast", "limit": 25}\nres = requests.get("https://itunes.apple.com/search", params=params, timeout=20).json()["results"]\ndf_pod = pd.DataFrame(res)[["collectionName", "artistName", "primaryGenreName", "trackCount", "releaseDate"]]\nprint(df_pod.head(10))`
    },
    {
      id: 'musicbrainz',
      name: 'MusicBrainz Open Music API',
      category: 'Entretenimento & Mídia',
      auth: 'Sem chave (User-Agent)',
      format: 'JSON',
      baseUrl: 'https://musicbrainz.org/ws/2/artist?query=area:Brazil&fmt=json&limit=25',
      docsUrl: 'https://musicbrainz.org/doc/MusicBrainz_API',
      description: 'Enciclopédia musical aberta com artistas, bandas, álbuns, selos, gêneros e países de origem do mundo inteiro.',
      engineeringNotes: 'Requer User-Agent descritivo e limite de 1 req/s — cenário realista de throttling e cache em pipelines Python.',
      snippet: `import requests\nimport pandas as pd\n\nheaders = {"User-Agent": "DataForgeStudio/1.0 (estudo@exemplo.com)"}\nartists = requests.get("https://musicbrainz.org/ws/2/artist?query=area:Brazil&fmt=json&limit=25", headers=headers, timeout=25).json()["artists"]\ndf_mb = pd.DataFrame([{"id": a["id"], "nome": a["name"], "tipo": a.get("type"), "score": a.get("score")} for a in artists])\nprint(df_mb.head(10))`
    },
    {
      id: 'gutendex',
      name: 'Gutendex (Project Gutenberg Books)',
      category: 'Aprendizado & JSON',
      auth: 'Sem chave (Grátis)',
      format: 'JSON',
      baseUrl: 'https://gutendex.com/books/?languages=pt',
      docsUrl: 'https://gutendex.com/',
      description: 'Catálogo JSON moderno de mais de 70.000 livros de domínio público (incluindo clássicos em português) com contagem real de downloads e assuntos.',
      engineeringNotes: 'Paginação super limpa pelo campo "next" — ótimo para iniciantes carregarem livros em português no PostgreSQL.',
      snippet: `import requests\nimport pandas as pd\n\nbooks = requests.get("https://gutendex.com/books/?languages=pt", timeout=25).json()["results"]\ndf_gut = pd.DataFrame([{"id": b["id"], "titulo": b["title"], "autor": b["authors"][0]["name"] if b["authors"] else None, "downloads": b["download_count"]} for b in books])\nprint(df_gut.sort_values("downloads", ascending=False).head(10))`
    },
    {
      id: 'themealdb',
      name: 'TheMealDB API (Receitas & Wide Data)',
      category: 'Varejo & Alimentos',
      auth: 'Chave pública "1" (Grátis)',
      format: 'JSON',
      baseUrl: 'https://www.themealdb.com/api/json/v1/1/search.php?s=a',
      docsUrl: 'https://www.themealdb.com/api.php',
      description: 'Base de receitas culinárias internacionais com categoria, país de origem e até 20 pares de colunas de ingredientes e medidas.',
      engineeringNotes: 'Caso de escola para praticar pd.melt() (wide -> long) transformando strIngredient1..20 em tabela normalizada receita_ingredientes no PostgreSQL!',
      snippet: `import requests\nimport pandas as pd\n\nmeals = requests.get("https://www.themealdb.com/api/json/v1/1/search.php?s=a", timeout=20).json()["meals"]\ndf_raw = pd.DataFrame(meals)\ning_cols = [f"strIngredient{i}" for i in range(1, 21)]\ndf_long = df_raw.melt(id_vars=["idMeal", "strMeal", "strCategory", "strArea"], value_vars=ing_cols, value_name="ingrediente")\ndf_long = df_long[df_long["ingrediente"].fillna("").str.strip() != ""]\nprint(df_long.head(10))`
    },
    {
      id: 'openfda',
      name: 'openFDA API (Saúde & Medicamentos)',
      category: 'Saúde & Governo',
      auth: 'Sem chave (Grátis)',
      format: 'JSON',
      baseUrl: 'https://api.fda.gov/drug/event.json?limit=30',
      docsUrl: 'https://open.fda.gov/apis/',
      description: 'Base aberta do FDA (EUA) com eventos adversos de medicamentos, recalls de alimentos e dispositivos médicos — dados médicos reais e complexos.',
      engineeringNotes: 'JSON profundamente aninhado com arrays de pacientes e fármacos; excelente para pipelines de saúde no Databricks/PySpark.',
      snippet: `import requests\nimport pandas as pd\n\nres = requests.get("https://api.fda.gov/drug/event.json?limit=25", timeout=25).json()["results"]\nrows = [\n    {"id": r.get("safetyreportid"), "data": r.get("receivedate"), "grave": r.get("serious"),\n     "pais": r.get("occurcountry"), "qtd_reacoes": len(r.get("patient", {}).get("reaction", []))}\n    for r in res\n]\nprint(pd.DataFrame(rows).head(10))`
    },
    {
      id: 'who_gho',
      name: 'WHO Global Health Observatory (OMS)',
      category: 'Saúde & Governo',
      auth: 'Sem chave (Grátis)',
      format: 'JSON (OData)',
      baseUrl: 'https://ghoapi.azureedge.net/api/WHOSIS_000001?$top=100',
      docsUrl: 'https://www.who.int/data/gho/info/gho-odata-api',
      description: 'Indicadores oficiais de saúde global da Organização Mundial da Saúde (expectativa de vida ao nascer, mortalidade, vacinação e nutrição por país/ano).',
      engineeringNotes: 'Suporta filtros OData ($filter=SpatialDim eq \'BRA\') e combina com World Bank para análises socioeconômicas globais no BigQuery e Power BI.',
      snippet: `import requests\nimport pandas as pd\n\nurl = "https://ghoapi.azureedge.net/api/WHOSIS_000001"\nparams = {"$filter": "SpatialDim eq 'BRA'", "$top": 50}\nvals = requests.get(url, params=params, timeout=30).json()["value"]\ndf_who = pd.DataFrame(vals)[["SpatialDim", "TimeDim", "Dim1", "NumericValue"]]\nprint(df_who.sort_values("TimeDim", ascending=False).head(10))`
    },
    {
      id: 'metmuseum',
      name: 'The Metropolitan Museum of Art API',
      category: 'Entretenimento & Mídia',
      auth: 'Sem chave (Grátis)',
      format: 'JSON',
      baseUrl: 'https://collectionapi.metmuseum.org/public/collection/v1/search?q=brazil',
      docsUrl: 'https://metmuseum.github.io/',
      description: 'Mais de 470.000 obras de arte do Met Museum com departamento, período histórico, cultura, artista, dimensões e imagens em domínio público.',
      engineeringNotes: 'Fluxo de 2 etapas (busca retorna IDs -> busca detalhes por objectID) ideal para treinar coleta paralela e cache em PostgreSQL.',
      snippet: `import requests\nimport pandas as pd\n\nids = requests.get("https://collectionapi.metmuseum.org/public/collection/v1/search?q=brazil", timeout=25).json()["objectIDs"][:10]\nobras = [requests.get(f"https://collectionapi.metmuseum.org/public/collection/v1/objects/{i}", timeout=20).json() for i in ids]\ndf_met = pd.DataFrame(obras)[["objectID", "title", "department", "artistDisplayName", "objectDate", "country"]]\nprint(df_met.head())`
    }
  ];

  // ===========================================================================
  // 20 NOVOS PROJETOS: Docker/Airflow Iniciante + Databricks + Cloud (AWS/GCP/Azure/Neon)
  // ===========================================================================
  const MORE_PROJECTS = [
    // --- INICIANTES COM DOCKER, POSTGRESQL, AIRFLOW, CLOUD GRÁTIS E DATABRICKS ---
    {
      id: 'init-docker-themealdb-melt',
      title: 'Normalização Wide-to-Long (pd.melt): TheMealDB API → PostgreSQL no Docker',
      sourceType: 'api',
      themeId: null,
      apiIds: ['themealdb'],
      level: 'Iniciante',
      tier: 'Essencial',
      duration: '2 a 3 dias',
      impact: 'Primeiro passo com Docker + Postgres',
      businessProblem: 'A API TheMealDB devolve 20 colunas repetidas de ingredientes (strIngredient1..20) na mesma linha — formato impossível de consultar em SQL. Use Pandas (pd.melt) para normalizar em modelo relacional e salve no seu primeiro banco PostgreSQL rodando em Docker.',
      architecture: [
        { stage: 'Extração', label: 'Python + requests (TheMealDB API)' },
        { stage: 'Transformação', label: 'Pandas pd.melt() + limpeza de strings vazias' },
        { stage: 'Banco Docker', label: 'PostgreSQL 16 em 1 container Docker' },
        { stage: 'Consultas SQL', label: 'Ranking de ingredientes mais usados por país' }
      ],
      stack: ['Python', 'Requests', 'Pandas (melt)', 'Docker', 'PostgreSQL', 'SQLAlchemy'],
      steps: [
        'Suba um PostgreSQL local em 10 segundos com: docker run --name pg-estudo -e POSTGRES_PASSWORD=admin -p 5432:5432 -d postgres:16.',
        'Extraia receitas de 4 letras iniciais na TheMealDB API usando requests.',
        'Use df.melt() no Pandas para transformar as 20 colunas de ingredientes em 2 tabelas normalizadas: receitas e receita_ingredientes.',
        'Carregue ambas no PostgreSQL via SQLAlchemy (df.to_sql) e descubra via SQL quais ingredientes mais aparecem na culinária mundial.'
      ],
      dataQuality: [
        'Remover ingredientes vazios ou espaços em branco antes de gravar no PostgreSQL.',
        'Garantir deduplicação por idMeal ao consultar múltiplas letras.'
      ],
      portfolioDeliverables: [
        'Exemplo claro de transformação wide-to-long + comando Docker reproduzível no README.'
      ]
    },
    {
      id: 'init-docker-postgres-remotive-vagas',
      title: 'Radar de Vagas de Dados: Remotive & Arbeitnow → Docker + PostgreSQL + Power BI',
      sourceType: 'api',
      themeId: null,
      apiIds: ['remotive', 'arbeitnow'],
      level: 'Iniciante',
      tier: 'Prático',
      duration: '3 a 5 dias',
      impact: 'Portfólio útil até p/ sua carreira!',
      powerBi: true,
      powerBiGuide: {
        connection: 'Conectar Power BI Desktop direto no PostgreSQL rodando no Docker (localhost:5432) lendo vagas_dados e vagas_skills.',
        daxMeasures: [
          'Total Vagas = DISTINCTCOUNT(vagas_dados[vaga_id])',
          '% Vagas com Python = DIVIDE(CALCULATE(DISTINCTCOUNT(vagas_skills[vaga_id]), vagas_skills[skill] = "Python"), [Total Vagas])',
          '% Vagas Remotas = DIVIDE(CALCULATE(COUNTROWS(vagas_dados), vagas_dados[remoto] = TRUE()), COUNTROWS(vagas_dados))'
        ],
        visuals: [
          'Ranking das ferramentas mais pedidas nas vagas reais (Python, SQL, Airflow, Docker, Spark, dbt, AWS, Databricks, Power BI).',
          'Evolução de vagas abertas por semana e filtro por empresa/localização.'
        ]
      },
      businessProblem: 'Quais ferramentas estão sendo mais exigidas agora nas vagas de Dados? Consuma duas APIs reais de empregos (Remotive e Arbeitnow), extraia menções a tecnologias com Regex no Pandas, salve no PostgreSQL em Docker e acompanhe em um dashboard no Power BI.',
      architecture: [
        { stage: 'Extração', label: 'Requests (Remotive API + Arbeitnow API)' },
        { stage: 'Text Mining', label: 'Pandas + Regex extraindo skills (SQL, Airflow, Spark, dbt...)' },
        { stage: 'Docker DB', label: 'Docker Compose com PostgreSQL + pgAdmin' },
        { stage: 'Power BI', label: 'Radar de Mercado & Skills mais pedidas' }
      ],
      stack: ['Python', 'Requests', 'Pandas', 'Docker Compose', 'PostgreSQL', 'Power BI'],
      steps: [
        'Crie um docker-compose.yml simples com PostgreSQL e pgAdmin.',
        'Extraia vagas das APIs Remotive (category=data) e Arbeitnow usando requests e unifique o schema no Pandas.',
        'Escreva uma função com regex para detectar quais skills aparecem no título/descrição/tags (Python, SQL, Docker, Airflow, Databricks, AWS, Power BI) gerando a tabela ponte vagas_skills.',
        'Carregue vagas_dados e vagas_skills no PostgreSQL e conecte o Power BI para visualizar o radar real de mercado!'
      ],
      dataQuality: [
        'Evitar duplicação de vagas entre execuções diárias usando upsert por (fonte, vaga_id).',
        'Normalizar datas de publicação de ambas as APIs para UTC.'
      ],
      portfolioDeliverables: [
        'Projeto super original com Docker + PostgreSQL + Power BI usando vagas reais de tecnologia.'
      ]
    },
    {
      id: 'init-docker-chess-openliga-pbi',
      title: 'Esportes Internacionais: Chess.com & Bundesliga → Docker PostgreSQL + Power BI',
      sourceType: 'api',
      themeId: null,
      apiIds: ['chesscom', 'openligadb', 'thesportsdb'],
      level: 'Iniciante',
      tier: 'Prático',
      duration: '3 a 4 dias',
      impact: 'Multi-API + Docker + Power BI',
      powerBi: true,
      powerBiGuide: {
        connection: 'Conectar Power BI ao PostgreSQL (Docker) consumindo as tabelas chess_ranking e bundesliga_partidas.',
        daxMeasures: [
          'Taxa Vitória Xadrez % = DIVIDE(SUM(chess_ranking[win_count]), SUM(chess_ranking[win_count]) + SUM(chess_ranking[loss_count]))',
          'Média Gols/Jogo = AVERAGE(bundesliga_partidas[total_gols])'
        ],
        visuals: [
          'Aba 1 (Xadrez): Top 50 jogadores Blitz/Rapid/Bullet por pontuação e título FIDE.',
          'Aba 2 (Futebol): Tabela da Bundesliga recalculada + média de gols por rodada.'
        ]
      },
      businessProblem: 'Combine APIs esportivas reais (Chess.com, OpenLigaDB e TheSportsDB), normalize rankings e partidas em Pandas, carregue em schemas separados no PostgreSQL via Docker e crie um dashboard multi-esportes no Power BI.',
      architecture: [
        { stage: 'Extração', label: 'Requests (Chess.com + OpenLigaDB + TheSportsDB)' },
        { stage: 'Limpeza', label: 'Pandas: padronização placares, títulos e clubes' },
        { stage: 'Docker DB', label: 'PostgreSQL em Docker (schema sports)' },
        { stage: 'Power BI', label: 'Painel Multi-Esportes interativo' }
      ],
      stack: ['Python', 'Requests', 'Pandas', 'Docker', 'PostgreSQL', 'Power BI'],
      steps: [
        'Suba o PostgreSQL no Docker e crie o schema sports.',
        'Extraia os leaderboards do Chess.com (enviando header User-Agent), os jogos da Bundesliga na OpenLigaDB e os clubes brasileiros na TheSportsDB.',
        'Trate campos aninhados no Pandas, calcule métricas derivadas e grave as tabelas no PostgreSQL.',
        'Conecte o Power BI ao PostgreSQL e construa o painel comparativo.'
      ],
      dataQuality: [
        'Tratar partidas ainda não finalizadas (matchIsFinished == False) para não zerar médias de gols.',
        'Validar User-Agent obrigatório na API do Chess.com.'
      ],
      portfolioDeliverables: [
        'Pipeline multi-API esportivo carregando no PostgreSQL containerizado + Power BI.'
      ]
    },
    {
      id: 'init-cloud-neon-wikipedia',
      title: 'Primeiro Carregamento em Nuvem Grátis: Wikipedia API → Pandas → PostgreSQL Cloud',
      sourceType: 'api',
      themeId: null,
      apiIds: ['wikipedia_pageviews'],
      level: 'Iniciante',
      tier: 'Prático',
      cloudOrPlatform: true,
      duration: '2 a 4 dias',
      impact: 'Seu primeiro banco real na Nuvem!',
      businessProblem: 'Em vez de rodar o banco apenas na sua máquina, construa um ETL em Python que extrai visualizações diárias de artigos de tecnologia da Wikipédia (Python, SQL, Power BI, Apache Spark) e carrega direto em um PostgreSQL gerenciado na nuvem (Neon ou Supabase — gratuitos).',
      architecture: [
        { stage: 'Extração', label: 'Python + requests (Wikimedia Pageviews API)' },
        { stage: 'Transformação', label: 'Pandas: série diária, média móvel 7d e picos' },
        { stage: 'Nuvem Grátis', label: 'PostgreSQL Cloud (Neon.tech ou Supabase Free Tier)' },
        { stage: 'Segurança', label: 'Credenciais via .env + SSL (sslmode=require)' }
      ],
      stack: ['Python', 'Requests', 'Pandas', 'PostgreSQL Cloud (Neon/Supabase)', 'SQLAlchemy', 'dotenv'],
      steps: [
        'Crie gratuitamente um banco PostgreSQL na nuvem no Neon.tech ou Supabase e copie a Connection String para um arquivo .env (nunca suba o .env para o GitHub!).',
        'Consulte 90 dias de visualizações na Wikimedia Pageviews API para 6 artigos (Python, SQL, Pandas, Apache_Spark, Power_BI, Docker).',
        'Trate datas e calcule média móvel de 7 dias no Pandas.',
        'Carregue a tabela no PostgreSQL da nuvem usando SQLAlchemy com sslmode=require e valide rodando queries SQL direto do painel web do Neon/Supabase.'
      ],
      dataQuality: [
        'Adicionar .env no .gitignore e fornecer um .env.example no repositório.',
        'Garantir idempotência (não duplicar dias já carregados ao reexecutar).'
      ],
      portfolioDeliverables: [
        'Primeiro pipeline com carga real em Cloud Database + boas práticas de segurança (.env/SSL).'
      ]
    },
    {
      id: 'init-airflow-docker-cheapshark-pbi',
      title: 'Minha Primeira DAG no Airflow (Docker): Monitor de Ofertas Steam → PostgreSQL & BI',
      sourceType: 'api',
      themeId: null,
      apiIds: ['cheapshark'],
      level: 'Iniciante',
      tier: 'Completo',
      duration: '4 a 6 dias',
      impact: 'Entrada didática em Docker + Airflow!',
      powerBi: true,
      powerBiGuide: {
        connection: 'Conectar Power BI ao PostgreSQL (Docker) lendo a tabela ofertas_jogos com histórico diário de preços.',
        daxMeasures: [
          'Maior Desconto % = MAX(ofertas_jogos[savings_pct])',
          'Preço Médio Promo = AVERAGE(ofertas_jogos[sale_price])',
          'Jogos Nota > 80 = CALCULATE(DISTINCTCOUNT(ofertas_jogos[game_id]), ofertas_jogos[metacritic_score] >= 80)'
        ],
        visuals: [
          'Top Ofertas do Dia (Desconto % × Nota Metacritic) e histórico de preço de um jogo selecionado ao longo dos dias.'
        ]
      },
      businessProblem: 'Projeto desenhado para ser seu PRIMEIRO contato prático com Docker e Apache Airflow sem complicação: uma DAG diária simples de 3 tasks (extract → transform → load) que monitora descontos de jogos na Steam via CheapShark API, guarda o histórico no PostgreSQL e exibe no Power BI.',
      architecture: [
        { stage: 'Docker Compose', label: 'Apache Airflow Standalone + PostgreSQL DW' },
        { stage: 'Task 1 (Extract)', label: 'Requests na CheapShark API (salva JSON temporário)' },
        { stage: 'Task 2 (Transform)', label: 'Pandas: tipagem numérica + filtro boas ofertas' },
        { stage: 'Task 3 (Load)', label: 'Carga incremental no PostgreSQL + Power BI' }
      ],
      stack: ['Python', 'Requests', 'Pandas', 'Docker Compose', 'Apache Airflow', 'PostgreSQL', 'Power BI'],
      steps: [
        'Suba o ambiente usando o docker-compose oficial enxuto do Airflow + um serviço postgres_dw separado para os seus dados.',
        'Crie uma DAG simples com TaskFlow API (@dag e @task) dividida em 3 funções: extrair_ofertas(), transformar_pandas() e carregar_postgres().',
        'Adicione a coluna data_coleta em cada execução para formar histórico diário de preços no PostgreSQL.',
        'Dispare a DAG manualmente pela interface web do Airflow (localhost:8080), confira os logs verdes e conecte o Power BI no PostgreSQL!'
      ],
      dataQuality: [
        'Garantir retry=2 na DAG caso a API oscile.',
        'Converter salePrice, normalPrice e savings para float antes de gravar no banco.'
      ],
      portfolioDeliverables: [
        'Primeira DAG limpa e bem comentada em TaskFlow API + print da UI do Airflow verde + Dashboard Power BI.'
      ]
    },
    {
      id: 'init-airflow-docker-csv-vendas',
      title: 'Primeira DAG Airflow em Docker com CSV: E-commerce → Pandas → PostgreSQL',
      sourceType: 'csv',
      themeId: 'ecommerce',
      apiIds: [],
      level: 'Iniciante',
      tier: 'Completo',
      duration: '4 a 5 dias',
      impact: 'Orquestre seu primeiro CSV no Airflow',
      businessProblem: 'Em vez de rodar seu script de limpeza de CSV manualmente todo dia, coloque-o dentro de uma DAG do Apache Airflow rodando em Docker: o Airflow lê a pasta de entrada (volume Docker), limpa o CSV de E-commerce com Pandas, carrega no PostgreSQL e arquiva o lote processado.',
      architecture: [
        { stage: 'Volume Docker', label: 'Pasta data/inbox/ com CSV E-commerce (Caótico)' },
        { stage: 'Airflow DAG', label: 'Task 1: Validar CSV → Task 2: Limpar Pandas → Task 3: Postgres' },
        { stage: 'PostgreSQL', label: 'Tabelas vendas_silver e kpis_diarios' },
        { stage: 'Saída Extra', label: 'Arquivo Parquet arquivado em data/processed/' }
      ],
      stack: ['Python', 'Pandas', 'Docker Compose', 'Apache Airflow', 'PostgreSQL', 'Parquet'],
      steps: [
        'Gere o CSV de E-commerce (3.000 linhas, modo Caótico) e salve na pasta data/inbox/ mapeada como volume no docker-compose.yml.',
        'Construa sua primeira DAG usando @task: validar existência do arquivo, limpar nulos/duplicatas/datas mistas em Pandas e gravar no PostgreSQL.',
        'Adicione uma task final que salva uma cópia em Parquet em data/processed/ com a data da execução.',
        'Teste a reexecução da DAG confirmando que o banco não fica com pedidos duplicados.'
      ],
      dataQuality: [
        'Falhar a task com mensagem clara se alguma coluna obrigatória (pedido_id, valor_total) estiver ausente no CSV.',
        'Logar métricas de qualidade diretamente nos logs do Airflow.'
      ],
      portfolioDeliverables: [
        'Template inicial reutilizável de Airflow + Docker + PostgreSQL para qualquer CSV deste aplicativo.'
      ],
      recommendedCsvPreset: { themeId: 'ecommerce', rows: 3000, mode: 'single', messiness: 'chaotic' }
    },
    {
      id: 'init-databricks-csv-ecommerce',
      title: 'Primeiros Passos no Databricks: CSV E-commerce → PySpark/Pandas → Delta Lake',
      sourceType: 'csv',
      themeId: 'ecommerce',
      apiIds: [],
      level: 'Iniciante',
      tier: 'Completo',
      cloudOrPlatform: true,
      duration: '3 a 5 dias',
      impact: 'Sua primeira entrega no Databricks!',
      businessProblem: 'Dê o primeiro passo na plataforma líder de Lakehouse do mercado: crie uma conta gratuita no Databricks (Free Edition), carregue os CSVs relacionais de E-commerce em um Volume, limpe com Pandas/PySpark em notebooks e salve tabelas Delta Lake prontas para SQL.',
      architecture: [
        { stage: 'Upload', label: 'CSVs Relacionais E-commerce no Databricks Volume' },
        { stage: 'Bronze', label: 'Notebook 01: Leitura CSV -> Tabela Delta bronze_pedidos' },
        { stage: 'Silver', label: 'Notebook 02: Limpeza PySpark/Pandas -> silver_pedidos' },
        { stage: 'Gold SQL', label: 'Databricks SQL: views de Receita, Margem e Top UFs' }
      ],
      stack: ['Databricks (Free Edition)', 'PySpark', 'Pandas', 'Delta Lake', 'Databricks SQL'],
      steps: [
        'Gere o pacote relacional de E-commerce (5.000 linhas, modo Realista) aqui no DataForge Studio.',
        'No Databricks, faça upload de pedidos.csv, clientes.csv e produtos.csv em um Volume ou DBFS.',
        'No Notebook 01 (Bronze), leia os CSVs com spark.read.csv(..., header=True, inferSchema=True) e salve como tabelas Delta (.write.format("delta")).',
        'No Notebook 02 (Silver), remova duplicatas, corrija textos/nulos, faça join com clientes e produtos e salve a tabela Gold.',
        'Crie um gráfico nativo no Databricks SQL respondendo faturamento mensal, margem por categoria e ranking de estados.'
      ],
      dataQuality: [
        'Usar DESCRIBE HISTORY na tabela Delta para visualizar o versionamento automático do Databricks.',
        'Comparar a sintaxe de limpeza em Pandas vs PySpark no mesmo notebook.'
      ],
      portfolioDeliverables: [
        'Notebooks Databricks exportados (.ipynb/.py) no GitHub com prints do fluxo Bronze → Silver → Gold.'
      ],
      recommendedCsvPreset: { themeId: 'ecommerce', rows: 5000, mode: 'relational', messiness: 'realistic' }
    },

    // --- INTERMEDIÁRIOS COM DATABRICKS, AWS, GCP, AZURE, DOCKER & AIRFLOW ---
    {
      id: 'mid-airflow-docker-stackoverflow-arxiv',
      title: 'Radar Tech Multi-Formato (JSON + XML): Stack Overflow & arXiv → Airflow + Postgres',
      sourceType: 'api',
      themeId: null,
      apiIds: ['stackexchange', 'arxiv'],
      level: 'Intermediário',
      tier: 'Essencial',
      duration: '1 semana',
      impact: 'Combina API JSON + XML no Airflow',
      businessProblem: 'Combine sinais práticos (dúvidas mais votadas no Stack Overflow em JSON) com sinais acadêmicos (novos artigos no arXiv em XML/Atom) dentro de uma DAG Airflow em Docker gravando tudo no PostgreSQL.',
      architecture: [
        { stage: 'Orquestração', label: 'Apache Airflow (Docker) com tasks paralelas' },
        { stage: 'Fontes', label: 'Stack Overflow API (JSON) + arXiv API (XML/Atom)' },
        { stage: 'Parsing', label: 'Pandas + xml.etree.ElementTree' },
        { stage: 'DW', label: 'PostgreSQL (tendências práticas vs acadêmicas)' }
      ],
      stack: ['Python', 'Requests', 'XML Parsing', 'Pandas', 'Docker Compose', 'Apache Airflow', 'PostgreSQL'],
      steps: [
        'Suba Airflow + PostgreSQL em Docker Compose.',
        'Crie duas tasks paralelas na DAG: uma consome JSON do Stack Overflow (tags pandas, pyspark, airflow, dbt) e outra faz parsing do XML Atom do arXiv (cs.DB e cs.AI).',
        'Padronize datas, tags e contagem de engajamento em Pandas e grave no PostgreSQL com upsert.',
        'Crie views SQL comparando quais tópicos dominam dúvidas práticas vs pesquisas recentes.'
      ],
      dataQuality: [
        'Monitorar quota_remaining da API do Stack Exchange nos logs da DAG.',
        'Validar namespaces XML sem falhar quando um artigo não tiver resumo.'
      ],
      portfolioDeliverables: [
        'DAG paralela ingerindo formatos heterogêneos (JSON + XML) no PostgreSQL.'
      ]
    },
    {
      id: 'mid-databricks-binance-medallion',
      title: 'Lakehouse Cripto no Databricks: Binance & Frankfurter → Delta Lake + Workflows',
      sourceType: 'api',
      themeId: null,
      apiIds: ['binance', 'frankfurter', 'coincap'],
      level: 'Intermediário',
      tier: 'Prático',
      cloudOrPlatform: true,
      duration: '1 a 2 semanas',
      impact: 'Pipeline real automatizado no Databricks',
      businessProblem: 'Construa um Lakehouse de mercado cripto dentro do Databricks: notebooks extraem velas diárias OHLCV da Binance API e câmbio da Frankfurter, processam em Medallion (Bronze/Silver/Gold) com Delta Lake MERGE e rodam automaticamente via Databricks Workflows.',
      architecture: [
        { stage: 'Extração', label: 'Notebook Python/Requests (Binance Klines + Frankfurter)' },
        { stage: 'Bronze', label: 'Delta Table raw_binance_klines (append-only)' },
        { stage: 'Silver', label: 'PySpark MERGE (Upsert por par/data) + conversão BRL/USD' },
        { stage: 'Gold & Job', label: 'Databricks Workflows + Métricas de Volatilidade & Médias Móveis' }
      ],
      stack: ['Databricks', 'PySpark', 'Delta Lake', 'Databricks Workflows', 'Python', 'Requests'],
      steps: [
        'Crie 3 notebooks modulares no Databricks: 01_bronze_ingest, 02_silver_transform e 03_gold_analytics.',
        'Extraia 180 dias de velas diárias (/klines) para BTCUSDT, ETHUSDT, SOLUSDT e BTCBRL na Binance API + câmbio USD/BRL na Frankfurter.',
        'Na Silver, aplique schema explícito em PySpark e faça MERGE INTO na tabela Delta evitando duplicar candles já ingeridos.',
        'Na Gold, use Spark Window Functions para calcular médias móveis (7d, 30d), retorno diário e volatilidade.',
        'Encadeie os 3 notebooks como tarefas dependentes em um Databricks Workflow.'
      ],
      dataQuality: [
        'Validar high >= low e volume >= 0 antes de promover para a tabela Gold.',
        'Usar Time Travel do Delta Lake para auditar cargas incrementais.'
      ],
      portfolioDeliverables: [
        'Notebooks versionados via Git Folders (Databricks Repos) + print do Workflow DAG verde.'
      ]
    },
    {
      id: 'mid-databricks-openfda-saude',
      title: 'Health Analytics no Databricks: CSV Hospitalar + openFDA + OMS em Delta Lake',
      sourceType: 'hybrid',
      themeId: 'saude',
      apiIds: ['openfda', 'who_gho'],
      level: 'Intermediário',
      tier: 'Prático',
      cloudOrPlatform: true,
      duration: '1 a 2 semanas',
      impact: 'Databricks com CSV + APIs de Saúde',
      businessProblem: 'Combine dados internos hospitalares (CSV de Saúde gerado aqui) com eventos reais de farmacovigilância da openFDA e indicadores da OMS dentro do Databricks, aplicando regras de qualidade clínica em PySpark e Delta Lake.',
      architecture: [
        { stage: 'Fontes', label: 'CSVs Relacionais Saúde + openFDA API + WHO OData' },
        { stage: 'Bronze', label: 'Tabelas Delta brutas no Databricks' },
        { stage: 'Silver', label: 'PySpark: flatten de arrays openFDA + limpeza clínica' },
        { stage: 'Gold', label: 'Marts de custo, p90 de espera e benchmark OMS' }
      ],
      stack: ['Databricks', 'PySpark', 'Delta Lake', 'SQL', 'Requests', 'Pandas'],
      steps: [
        'Gere o pacote relacional de Saúde (15.000 linhas, modo Caótico) e suba para um Volume no Databricks.',
        'Extraia dados de eventos adversos na openFDA e expectativa de vida do Brasil na WHO OData API.',
        'Limpe inconsistências clínicas do CSV em PySpark (datas invertidas, custos negativos) e desempacote reações medicamentosas da openFDA com explode().',
        'Modele tabelas Delta Gold e crie um dashboard nativo no Databricks SQL.'
      ],
      dataQuality: [
        'Separar registros hospitalares inválidos em uma tabela Delta quarantine_saude.',
        'Validar schema e nulos em cada camada.'
      ],
      portfolioDeliverables: [
        'Pipeline híbrido de saúde no Databricks demonstrando explode() em JSON complexo + limpeza clínica.'
      ],
      recommendedCsvPreset: { themeId: 'saude', rows: 15000, mode: 'relational', messiness: 'chaotic' }
    },
    {
      id: 'mid-cloud-aws-s3-athena-nasa',
      title: 'Pipeline Serverless na AWS: NASA EONET & USGS → S3 (Parquet) → Glue → Athena',
      sourceType: 'api',
      themeId: null,
      apiIds: ['nasa_eonet', 'usgs'],
      level: 'Intermediário',
      tier: 'Prático',
      cloudOrPlatform: true,
      duration: '1 a 2 semanas',
      impact: 'Stack AWS real (S3 + Glue + Athena)',
      businessProblem: 'Construa seu primeiro pipeline 100% em nuvem na AWS gastando quase zero (Free Tier / serverless): extraia desastres naturais da NASA EONET e terremotos do USGS em Python, grave Parquet particionado no Amazon S3 via boto3 e consulte com SQL no Amazon Athena.',
      architecture: [
        { stage: 'Extração', label: 'Python + requests (NASA EONET + USGS GeoJSON)' },
        { stage: 'Cloud Lake', label: 'Amazon S3 (buckets bronze/json e silver/parquet)' },
        { stage: 'Catálogo', label: 'AWS Glue Data Catalog (Crawler / DDL)' },
        { stage: 'Query SQL', label: 'Amazon Athena consultando Parquet direto do S3' }
      ],
      stack: ['Python', 'Requests', 'Pandas / Awswrangler', 'AWS S3 (boto3)', 'AWS Glue', 'Amazon Athena'],
      steps: [
        'Crie um bucket S3 na AWS (ou use LocalStack/MinIO antes de subir para AWS) e configure um usuário IAM com permissão restrita ao bucket.',
        'Extraia eventos da NASA EONET (incêndios, tempestades, vulcões) e terremotos da semana do USGS.',
        'Salve JSON bruto em s3://seu-bucket/bronze/ e use Pandas/awswrangler para gravar Parquet particionado por categoria/ano em s3://seu-bucket/silver/.',
        'Rode um Glue Crawler (ou CREATE EXTERNAL TABLE) e execute consultas analíticas no Amazon Athena comparando custo de scan JSON vs Parquet!'
      ],
      dataQuality: [
        'Validar latitude [-90, 90] e longitude [-180, 180] antes do upload para Silver.',
        'Nunca commitar AWS_ACCESS_KEY_ID ou AWS_SECRET_ACCESS_KEY (usar aws configure / IAM roles).'
      ],
      portfolioDeliverables: [
        'Prova prática de redução de dados escaneados no Athena (JSON vs Parquet particionado no S3).'
      ]
    },
    {
      id: 'mid-cloud-gcp-bigquery-worldbank-pbi',
      title: 'Data Warehouse na Nuvem Google: APIs Globais → GCS → BigQuery + dbt → Power BI',
      sourceType: 'api',
      themeId: null,
      apiIds: ['worldbank', 'us_treasury', 'who_gho'],
      level: 'Intermediário',
      tier: 'Prático',
      cloudOrPlatform: true,
      duration: '1 a 2 semanas',
      impact: 'Google Cloud (BigQuery) + dbt + BI',
      powerBi: true,
      powerBiGuide: {
        connection: 'Usar o conector nativo Google BigQuery do Power BI Desktop lendo apenas o dataset gold criado pelo dbt.',
        daxMeasures: [
          'PIB Total USD = SUM(mart_macro_global[pib_usd])',
          'Expectativa de Vida Média = AVERAGE(mart_macro_global[expectativa_vida])',
          'Dívida Pública EUA (Tri USD) = DIVIDE(MAX(mart_treasury[tot_pub_debt_out_amt]), 1000000000000)'
        ],
        visuals: [
          'Painel Macro Global comparando PIB, Saúde (OMS) e Dívida Americana com filtros de década e continente.'
        ]
      },
      businessProblem: 'Carregue indicadores reais do Banco Mundial, Tesouro dos EUA e OMS para o Google Cloud Storage (GCS) e Google BigQuery (possui Sandbox gratuito!), modele camadas analíticas com dbt-bigquery e conecte no Power BI.',
      architecture: [
        { stage: 'Extração', label: 'Python + requests (World Bank + US Treasury + OMS)' },
        { stage: 'Cloud Storage', label: 'Google Cloud Storage (GCS) — arquivos Parquet' },
        { stage: 'Cloud DW', label: 'Google BigQuery (particionado por data) + dbt Core' },
        { stage: 'Power BI', label: 'Conector nativo BigQuery → Dashboard Macro Global' }
      ],
      stack: ['Python', 'Requests', 'Pandas', 'Google Cloud Storage', 'BigQuery', 'dbt-bigquery', 'Power BI'],
      steps: [
        'Ative o BigQuery Sandbox gratuito no Google Cloud e crie os datasets raw e gold.',
        'Extraia dados do World Bank, US Treasury Fiscal Data e WHO OData API com Python/Pandas e suba Parquet para o GCS (ou direto via pandas-gbq / google-cloud-bigquery).',
        'Configure dbt-bigquery criando modelos staging e marts com particionamento por data e clustering por país.',
        'Conecte o Power BI Desktop ao BigQuery e monte o dashboard executivo global.'
      ],
      dataQuality: [
        'Usar particionamento no BigQuery para minimizar bytes processados por query.',
        'Testes dbt validando integridade de códigos ISO de países entre World Bank e OMS.'
      ],
      portfolioDeliverables: [
        'Arquitetura Modern Data Stack no Google Cloud (GCS → BigQuery → dbt → Power BI).'
      ]
    },
    {
      id: 'mid-databricks-csv-logistica-clima-pbi',
      title: 'Databricks Lakehouse + Power BI: Logística & Clima Portuário (Delta Lake → BI)',
      sourceType: 'hybrid',
      themeId: 'logistica',
      apiIds: ['openmeteo', 'openmeteo_marine', 'ibge'],
      level: 'Intermediário',
      tier: 'Completo',
      cloudOrPlatform: true,
      duration: '2 semanas',
      impact: 'Combinação mais pedida: Databricks + Power BI',
      powerBi: true,
      powerBiGuide: {
        connection: 'Usar o conector nativo Azure Databricks / Databricks SQL Warehouse no Power BI Desktop apontando para o schema gold.',
        daxMeasures: [
          'OTIF % = DIVIDE(CALCULATE(COUNTROWS(gold_entregas_clima), gold_entregas_clima[atrasado] = FALSE()), COUNTROWS(gold_entregas_clima))',
          'OTIF em Dias de Chuva % = CALCULATE([OTIF %], gold_entregas_clima[precipitacao_mm] >= 10)',
          'Custo Frete / KM = DIVIDE(SUM(gold_entregas_clima[custo_frete]), SUM(gold_entregas_clima[distancia_km]))'
        ],
        visuals: [
          'Comparativo OTIF com Chuva vs Sem Chuva por Transportadora + Painel de Condição Marítima (altura de ondas em portos) + Mapa de rotas críticas.'
        ]
      },
      businessProblem: 'Cruze 25.000 envios logísticos (CSV) com chuva real (Open-Meteo), condições de ondas em portos brasileiros (Open-Meteo Marine) e municípios do IBGE dentro do Databricks em Delta Lake, expondo a camada Gold direto no Power BI.',
      architecture: [
        { stage: 'Fontes', label: 'CSVs Relacionais Logística (25k) + Open-Meteo Clima/Marine + IBGE' },
        { stage: 'Databricks', label: 'Medallion Delta Lake (PySpark + Databricks Workflows)' },
        { stage: 'SQL Warehouse', label: 'Camada Gold otimizada (ZORDER por data/uf)' },
        { stage: 'Power BI', label: 'Conector Databricks → Torre Logística Climática' }
      ],
      stack: ['Databricks', 'PySpark', 'Delta Lake', 'Databricks SQL', 'Requests', 'Power BI'],
      steps: [
        'Gere o pacote relacional de Logística (25.000 linhas, modo Realista) e suba no Databricks.',
        'Colete clima das capitais (Open-Meteo), altura de ondas nos principais portos (Santos, Paranaguá, Suape na Open-Meteo Marine) e municípios no IBGE.',
        'Processe Bronze → Silver → Gold em PySpark/Delta Lake unindo envios ao clima da data prevista.',
        'Conecte o Power BI ao Databricks SQL Warehouse (ou exporte Gold em Parquet caso use versão sem endpoint externo) e monte a Torre Logística.'
      ],
      dataQuality: [
        'Validar 100% de integridade entre envios, transportadoras e rotas antes da carga Gold.',
        'Otimizar a tabela Gold com OPTIMIZE no Delta Lake.'
      ],
      portfolioDeliverables: [
        'Case completo Databricks + Power BI resolvendo um problema real de auditoria logística.'
      ],
      recommendedCsvPreset: { themeId: 'logistica', rows: 25000, mode: 'relational', messiness: 'realistic' }
    },
    {
      id: 'mid-cloud-azure-adls-csv-financas-pbi',
      title: 'Pipeline Financeiro na Nuvem Azure: CSV + APIs → ADLS Gen2 → PostgreSQL/BI',
      sourceType: 'hybrid',
      themeId: 'financas',
      apiIds: ['bcb', 'er_api'],
      level: 'Intermediário',
      tier: 'Completo',
      cloudOrPlatform: true,
      duration: '1 a 2 semanas',
      impact: 'Ecossistema Microsoft (Azure + Power BI)',
      powerBi: true,
      powerBiGuide: {
        connection: 'Conectar Power BI direto no Azure Data Lake Storage Gen2 (Parquet) ou Azure Database for PostgreSQL.',
        daxMeasures: [
          'Despesas BRL = ABS(CALCULATE(SUM(gold_transacoes[valor_brl]), gold_transacoes[tipo_transacao] = "Débito"))',
          'Receitas BRL = CALCULATE(SUM(gold_transacoes[valor_brl]), gold_transacoes[tipo_transacao] = "Crédito")',
          'Saldo Real (IPCA) = [Receitas BRL] - [Despesas BRL]'
        ],
        visuals: [
          'Painel financeiro executivo com despesas por categoria, alertas de fraude e conversão multi-moeda.'
        ]
      },
      businessProblem: 'Em empresas que usam Microsoft, o padrão é ingerir dados no Azure Data Lake Storage (ADLS Gen2), transformar com Python/Pandas ou Databricks e publicar no PostgreSQL/Power BI. Construa esse fluxo com o CSV Financeiro + APIs do Banco Central e ER-API.',
      architecture: [
        { stage: 'Ingestão', label: 'Python (azure-storage-blob) → ADLS Gen2 (camada raw)' },
        { stage: 'APIs', label: 'Banco Central (IPCA/Selic) + Open ER-API (câmbio)' },
        { stage: 'Transformação', label: 'Pandas/PySpark → Parquet Silver/Gold no Azure Storage' },
        { stage: 'Consumo', label: 'Azure PostgreSQL / Power BI conectado na nuvem' }
      ],
      stack: ['Python', 'Pandas', 'Azure Storage (ADLS Gen2)', 'PostgreSQL', 'Docker', 'Power BI'],
      steps: [
        'Gere o pacote relacional de Finanças (15.000 linhas, modo Realista).',
        'Envie os CSVs e as respostas JSON das APIs do Banco Central e ER-API para o container raw no Azure Storage (ou emulador Azurite no Docker para treino 100% gratuito!).',
        'Processe a conciliação multi-moeda (BRL/USD/EUR) e salve arquivos Parquet particionados no container gold + tabelas no PostgreSQL.',
        'Conecte o Power BI e publique o dashboard financeiro.'
      ],
      dataQuality: [
        'Usar Azurite (emulador oficial do Azure Storage no Docker) para desenvolver sem custos antes do deploy na nuvem.',
        'Garantir auditoria de saldo e quarentena de anomalias.'
      ],
      portfolioDeliverables: [
        'Pipeline compatível com Azure Storage SDK + opção de rodar 100% local com Azurite em Docker + Power BI.'
      ],
      recommendedCsvPreset: { themeId: 'financas', rows: 15000, mode: 'relational', messiness: 'realistic' }
    },

    // --- AVANÇADOS COM DATABRICKS ENTERPRISE, MULTI-CLOUD, TERRAFORM & STREAMING ---
    {
      id: 'adv-databricks-ml-feature-logistica',
      title: 'Feature Engineering & MLflow no Databricks: Previsão de Atrasos Logísticos',
      sourceType: 'hybrid',
      themeId: 'logistica',
      apiIds: ['openmeteo', 'nominatim'],
      level: 'Avançado',
      tier: 'Essencial',
      cloudOrPlatform: true,
      duration: '1 a 2 semanas',
      impact: 'Une Eng. de Dados + MLOps no Databricks',
      businessProblem: 'O time de Ciência de Dados precisa de uma Feature Table confiável e versionada no Databricks para treinar modelos de previsão de atraso de entrega antes mesmo da coleta sair do CD.',
      architecture: [
        { stage: 'Fontes', label: 'CSV Logística (50k) + Nominatim Geo + Open-Meteo' },
        { stage: 'Bronze/Silver', label: 'Delta Lake com janelas históricas por transportadora/rota' },
        { stage: 'Feature Table', label: 'Databricks Feature Engineering (histórico SLA 30d + clima)' },
        { stage: 'MLflow', label: 'Modelo baseline de risco de atraso rastreado no MLflow' }
      ],
      stack: ['Databricks', 'PySpark', 'Delta Lake', 'Feature Engineering', 'MLflow', 'Python'],
      steps: [
        'Gere o pacote relacional de Logística (50.000 linhas) e enriqueça cidades únicas com coordenadas (Nominatim com cache) e chuva diária (Open-Meteo).',
        'No Databricks, construa features sem data leakage usando Spark Window Functions (ex: taxa de atraso da transportadora nos últimos 30 dias anteriores à data_coleta).',
        'Publique a tabela de features em Delta Lake e treine um modelo baseline (LightGBM/XGBoost) registrando parâmetros, ROC-AUC e artefatos no MLflow.'
      ],
      dataQuality: [
        'Prevenção rigorosa de data leakage: nenhuma feature pode usar data_entrega_real ou informações futuras.',
        'Validação de cobertura de coordenadas geográficas e ausência de NaNs nas features.'
      ],
      portfolioDeliverables: [
        'Pipeline de Feature Engineering no Databricks + experimento reproduzível no MLflow.'
      ],
      recommendedCsvPreset: { themeId: 'logistica', rows: 50000, mode: 'relational', messiness: 'realistic' }
    },
    {
      id: 'adv-cloud-gcp-terraform-bigquery-gbif',
      title: 'Infraestrutura como Código na Nuvem: Terraform + GCP GCS + BigQuery + Airflow',
      sourceType: 'api',
      themeId: null,
      apiIds: ['gbif', 'openmeteo'],
      level: 'Avançado',
      tier: 'Prático',
      cloudOrPlatform: true,
      duration: '2 semanas',
      impact: 'IaC real na Nuvem (Terraform + GCP)',
      businessProblem: 'Em times maduros ninguém cria buckets ou tabelas clicando no console da nuvem. Provisione toda a infraestrutura GCP (GCS, BigQuery particionado e IAM) com Terraform e orquestre com Airflow a ingestão de centenas de milhares de registros de biodiversidade brasileira da API GBIF.',
      architecture: [
        { stage: 'Terraform IaC', label: 'Provisiona Buckets GCS + Datasets/Tabelas BigQuery + IAM' },
        { stage: 'Orquestração', label: 'Apache Airflow (Docker) paginando GBIF API (country=BR)' },
        { stage: 'Cloud Lake', label: 'GCS Parquet particionado por estado/ano' },
        { stage: 'Cloud DW', label: 'BigQuery External/Native Tables + dbt testes geográficos' }
      ],
      stack: ['Terraform', 'Google Cloud (GCS & BigQuery)', 'Apache Airflow', 'Docker Compose', 'Python', 'dbt-bigquery'],
      steps: [
        'Escreva módulos Terraform (main.tf, variables.tf, outputs.tf) criando o bucket GCS, o dataset BigQuery e a tabela particionada por ano e clusterizada por stateProvince.',
        'Crie uma DAG no Airflow (Docker) que extrai ocorrências de biodiversidade do Brasil na API GBIF em lotes paginados, grava Parquet no GCS e carrega no BigQuery.',
        'Enriqueça coordenadas dos estados com dados climáticos da Open-Meteo e valide qualidade espacial com dbt.'
      ],
      dataQuality: [
        'Validar que todas as coordenadas de ocorrências brasileiras caem dentro do bounding box geográfico do Brasil.',
        'Terraform plan/apply documentado + comando terraform destroy para evitar qualquer custo residual.'
      ],
      portfolioDeliverables: [
        'Código Terraform limpo + DAG Airflow + BigQuery particionado/clusterizado.'
      ]
    },
    {
      id: 'adv-cloud-azure-fabric-rh-pbi',
      title: 'People Analytics Enterprise na Nuvem: Azure / Fabric + Direct Lake → Power BI',
      sourceType: 'hybrid',
      themeId: 'rh',
      apiIds: ['nager_date', 'remotive'],
      level: 'Avançado',
      tier: 'Prático',
      cloudOrPlatform: true,
      duration: '2 semanas',
      impact: 'Microsoft Fabric / Azure + Direct Lake',
      powerBi: true,
      powerBiGuide: {
        connection: 'Usar modo Direct Lake (Microsoft Fabric / OneLake Delta Tables) ou DirectQuery no Azure PostgreSQL/Databricks apontando apenas para a camada Gold anonimizada.',
        daxMeasures: [
          'Turnover Anualizado % = DIVIDE(CALCULATE(COUNTROWS(gold_people), gold_people[ativo] = FALSE()), COUNTROWS(gold_people))',
          'Índice Competitividade Salarial = DIVIDE(AVERAGE(gold_people[salario_base]), AVERAGE(gold_market_bench[salario_mercado]))'
        ],
        visuals: [
          'Painel Executivo de Retenção, Equidade Salarial e Benchmark de Mercado (cruzado com vagas remotas Remotive) com atualização direta das tabelas Delta.'
        ]
      },
      businessProblem: 'Construa uma arquitetura moderna Microsoft de People Analytics unindo CSV de RH anonimizado (LGPD), feriados globais (Nager.Date) e benchmark salarial/skills de vagas (Remotive) em Delta Lake (OneLake/ADLS) consumido pelo Power BI.',
      architecture: [
        { stage: 'Fontes', label: 'CSV RH (25k) + Nager.Date Holidays + Remotive Jobs' },
        { stage: 'Cloud Lake', label: 'OneLake / ADLS Gen2 (camadas Bronze/Silver/Gold em Delta)' },
        { stage: 'Governança', label: 'Anonimização LGPD + Row-Level Security (RLS) por área' },
        { stage: 'Power BI', label: 'Modelo Semântico Direct Lake com RLS ativo' }
      ],
      stack: ['Microsoft Fabric / Azure ADLS', 'PySpark', 'Delta Lake', 'Python', 'Power BI (Direct Lake & RLS)'],
      steps: [
        'Gere o pacote relacional de RH (25.000 linhas, modo Caótico) e suba para o Lakehouse (Fabric OneLake ou ADLS Gen2).',
        'Enriqueça calendário com feriados da Nager.Date e extraia benchmark de cargos tech na Remotive API.',
        'Aplique anonimização de PII na Silver em PySpark e grave tabelas Gold em Delta Lake.',
        'Configure Row-Level Security (RLS) no Power BI para que cada gestor veja apenas seu próprio departamento!'
      ],
      dataQuality: [
        'Garantia de zero PII na camada Gold + testes automatizados de RLS no Power BI.',
        'Validação de faixas salariais e datas de desligamento.'
      ],
      portfolioDeliverables: [
        'Projeto corporativo completo com Delta Lake, LGPD e Row-Level Security no Power BI.'
      ],
      recommendedCsvPreset: { themeId: 'rh', rows: 25000, mode: 'relational', messiness: 'chaotic' }
    },
    {
      id: 'adv-databricks-dlt-autoloader-ecommerce',
      title: 'Databricks Produção: Auto Loader + Lakeflow/DLT + Unity Catalog + Power BI',
      sourceType: 'hybrid',
      themeId: 'ecommerce',
      apiIds: ['ibge', 'awesomeapi', 'brasilapi'],
      level: 'Avançado',
      tier: 'Completo',
      cloudOrPlatform: true,
      duration: '2 a 3 semanas',
      impact: 'Padrão ouro de Databricks Sênior!',
      powerBi: true,
      powerBiGuide: {
        connection: 'Conectar Power BI no Databricks SQL Warehouse governado pelo Unity Catalog (catálogo prod_ecommerce.gold).',
        daxMeasures: [
          'GMV BRL = SUM(gold_vendas[valor_total])',
          'GMV USD = SUM(gold_vendas[valor_total_usd])',
          'Taxa Rejeição DLT % = DIVIDE(SUM(dlt_event_log[dropped_records]), SUM(dlt_event_log[passed_records]) + SUM(dlt_event_log[dropped_records]))'
        ],
        visuals: [
          'Dashboard Comercial Multi-Moeda + Painel de Observabilidade lendo os Event Logs de qualidade (Expectations) do Lakeflow/DLT!'
        ]
      },
      businessProblem: 'Implemente o padrão ouro oficial da Databricks: arquivos CSV chegando continuamente em nuvem (S3/ADLS/Volume) ingeridos incrementalmente via Auto Loader (cloudFiles), transformados declarativamente com Delta Live Tables / Lakeflow Expectations, governados pelo Unity Catalog e servidos no Power BI.',
      architecture: [
        { stage: 'Auto Loader', label: 'spark.readStream.format("cloudFiles") (CSV + Schema Evolution)' },
        { stage: 'Lakeflow / DLT', label: 'Pipelines declarativos Bronze → Silver (Expectations) → Gold' },
        { stage: 'Unity Catalog', label: 'Governança, Linhagem automática e Permissões SQL' },
        { stage: 'Consumo BI', label: 'Databricks SQL Warehouse → Power BI Executivo + Qualidade' }
      ],
      stack: ['Databricks', 'Auto Loader (cloudFiles)', 'Delta Live Tables / Lakeflow', 'Unity Catalog', 'PySpark', 'Power BI'],
      steps: [
        'Gere o pacote relacional de E-commerce (50.000 linhas, modo Caótico) e divida pedidos.csv em 5 arquivos simulando chegadas diárias em um Volume/S3.',
        'Configure o Databricks Auto Loader (cloudFiles) para detectar e ingerir cada novo arquivo automaticamente com inferência e evolução de schema.',
        'Defina expectativas de qualidade declarativas (@dlt.expect_or_drop / @dlt.expect_or_fail) validando preco_unitario > 0, pedido_id não nulo e datas válidas.',
        'Enriqueça a camada Gold com IBGE, AwesomeAPI e BrasilAPI, consulte a linhagem automática no Unity Catalog e conecte no Power BI.'
      ],
      dataQuality: [
        'Monitoramento nativo de linhas aprovadas vs descartadas via Event Log do Delta Live Tables.',
        'Schema rescue (_rescued_data) capturando automaticamente colunas inesperadas do CSV.'
      ],
      portfolioDeliverables: [
        'Arquitetura referência oficial da Databricks com Auto Loader, Expectations, Unity Catalog e Power BI.'
      ],
      recommendedCsvPreset: { themeId: 'ecommerce', rows: 50000, mode: 'relational', messiness: 'chaotic' }
    },
    {
      id: 'adv-cloud-aws-airflow-databricks-dbt',
      title: 'Orquestração Cloud Multi-Plataforma: Airflow + AWS S3 + Databricks + dbt',
      sourceType: 'hybrid',
      themeId: 'marketing',
      apiIds: ['pypistats', 'github'],
      level: 'Avançado',
      tier: 'Completo',
      cloudOrPlatform: true,
      duration: '3 semanas',
      impact: 'Stack real de Big Techs & Scale-ups',
      businessProblem: 'Orquestre um ecossistema cloud realista onde o Apache Airflow coordena 3 plataformas diferentes: extração para o Amazon S3, disparo de Jobs PySpark no Databricks (DatabricksRunNowOperator) e modelagem Gold + testes de contrato no dbt.',
      architecture: [
        { stage: 'Airflow', label: 'Apache Airflow (Docker) + Databricks Provider & AWS Hooks' },
        { stage: 'AWS S3', label: 'Landing de CSVs Marketing (50k) + APIs GitHub/PyPI' },
        { stage: 'Databricks Job', label: 'Transformação pesada PySpark -> Delta Lake Silver' },
        { stage: 'dbt + Alertas', label: 'dbt-databricks (Gold Marts + Testes) → Webhook Discord/Slack' }
      ],
      stack: ['Apache Airflow', 'Docker Compose', 'AWS S3', 'Databricks Jobs API', 'PySpark', 'dbt-databricks', 'GitHub Actions'],
      steps: [
        'Gere o pacote relacional de Marketing (50.000 linhas) e configure uma DAG no Airflow que envia os CSVs + métricas GitHub/PyPI para o AWS S3.',
        'Adicione o DatabricksRunNowOperator (ou DatabricksSubmitRunOperator) na DAG para disparar o notebook Silver no Databricks e aguardar conclusão.',
        'Após o sucesso do Databricks, acione o dbt-databricks rodando modelos Gold (ROAS, funil, atribuição) e testes de contrato.',
        'Configure callbacks on_failure_callback no Airflow enviando alerta formatado para Discord/Slack.'
      ],
      dataQuality: [
        'Isolamento de falhas: se o teste dbt falhar, o alerta informa exatamente qual modelo e regra quebrou.',
        'Segredos gerenciados via Airflow Connections (aws_default e databricks_default).'
      ],
      portfolioDeliverables: [
        'Arquitetura multi-serviço nível sênior integrando Airflow + AWS S3 + Databricks + dbt.'
      ],
      recommendedCsvPreset: { themeId: 'marketing', rows: 50000, mode: 'relational', messiness: 'realistic' }
    },
    {
      id: 'adv-databricks-streaming-binance-kafka',
      title: 'Streaming no Databricks: Binance & CoinCap → Redpanda/Kafka → Spark Streaming → Delta',
      sourceType: 'api',
      themeId: null,
      apiIds: ['binance', 'coincap'],
      level: 'Avançado',
      tier: 'Completo',
      cloudOrPlatform: true,
      duration: '2 a 3 semanas',
      impact: 'Real-Time Lakehouse no Databricks!',
      businessProblem: 'Construa um pipeline de mercado financeiro em tempo real consumindo ticks de preços da Binance e CoinCap via Kafka/Redpanda diretamente no Databricks Structured Streaming, calculando VWAP em janelas de 1 minuto e gravando em Delta Lake.',
      architecture: [
        { stage: 'Produtor Live', label: 'Python coletando ticks Binance/CoinCap -> Kafka/Redpanda' },
        { stage: 'Databricks Stream', label: 'PySpark Structured Streaming + Watermarks (1 min / 5 min)' },
        { stage: 'Delta Gold', label: 'Tabelas Delta em tempo real (VWAP + Alertas Volatilidade)' },
        { stage: 'Monitoramento', label: 'Databricks SQL Dashboard atualizando ao vivo' }
      ],
      stack: ['Databricks', 'PySpark Structured Streaming', 'Delta Lake', 'Redpanda / Kafka', 'Python', 'Docker'],
      steps: [
        'Configure um cluster Kafka/Redpanda (Confluent Cloud Free Tier ou Redpanda Serverless/Docker) recebendo ticks em tempo real da Binance API a cada 5 segundos.',
        'No Databricks, leia o tópico com spark.readStream.format("kafka"), parseie o JSON com from_json() e schema estrito.',
        'Calcule VWAP (Volume-Weighted Average Price) e variação percentual em janelas deslizantes de 5 minutos com watermark de 2 minutos.',
        'Grave os dados agregados em Delta Lake usando foreachBatch() + MERGE e visualize alertas de pico de volatilidade no Databricks SQL.'
      ],
      dataQuality: [
        'Checkpointing durável no Object Storage para exatamente-uma-vez (exactly-once) no Delta Lake.',
        'Roteamento de mensagens com schema inválido para tabela Delta de quarentena.'
      ],
      portfolioDeliverables: [
        'Streaming financeiro ao vivo integrando Kafka/Redpanda + Databricks + Delta Lake.'
      ]
    }
  ];

  // Explicit sub-tier (Essencial / Prático / Completo) & Cloud/Platform flags for all existing 60 projects
  const TIER_MAP = {
    // Iniciante existentes
    'init-csv-ecommerce-postgresql': 'Essencial',
    'init-api-freetogame-catalog': 'Essencial',
    'init-api-ibge-feriados-postgresql': 'Essencial',
    'init-api-nasa-asteroides': 'Essencial',
    'init-api-dummyjson-erp': 'Essencial',
    'init-api-tvmaze-series-postgresql': 'Essencial',
    'init-api-fakestore-postgresql': 'Prático',
    'init-api-livros-excel-postgresql': 'Prático',
    'init-api-espacial-duckdb': 'Prático',
    'init-api-openbrewery-medallion': 'Prático',
    'init-hybrid-streaming-paises': 'Prático',
    'init-hybrid-rh-feriados-excel': 'Prático',
    'de-esportes-warehouse': 'Essencial',
    'de-educacao-evasao': 'Prático',
    'de-logistica-otif': 'Prático',
    'api-openfoodfacts-json': 'Essencial',
    'de-rh-lgpd': 'Completo',
    'api-macro-brasil': 'Completo',
    'pbi-init-csv-ecommerce-vendas': 'Prático',
    'pbi-init-csv-rh-people': 'Prático',
    'pbi-init-csv-logistica-torre': 'Prático',
    'pbi-init-api-worldbank-macro': 'Prático',
    'pbi-init-api-f1-championship': 'Completo',
    'init-api-jikan-anime-pbi': 'Prático',
    'init-api-pypi-ecossistema': 'Prático',

    // Intermediário existentes
    'de-financas-fraude': 'Essencial',
    'de-marketing-roas': 'Essencial',
    'hybrid-financas-bcb': 'Essencial',
    'mid-api-openmeteo-air-prefect': 'Essencial',
    'mid-api-hackernews-async': 'Essencial',
    'de-saude-dw': 'Prático',
    'de-ecommerce-medallion': 'Prático',
    'hybrid-ecommerce-ibge-cambio': 'Prático',
    'mid-csv-saude-polars-duckdb-pbi': 'Prático',
    'mid-api-senado-dbt-postgres': 'Prático',
    'mid-api-openalex-polars-minio': 'Prático',
    'mid-docker-postgres-github': 'Prático',
    'mid-minio-s3-marketing': 'Prático',
    'api-crypto-lakehouse': 'Prático',
    'api-camara-transparencia': 'Completo',
    'mid-airflow-docker-cambio': 'Completo',
    'mid-airflow-saude-qualidade': 'Completo',
    'pbi-mid-csv-marketing-postgres': 'Completo',
    'pbi-mid-csv-financas-postgres': 'Completo',
    'pbi-mid-api-focus-bcb-airflow': 'Completo',

    // Avançado existentes
    'de-iot-timeseries': 'Essencial',
    'api-usgs-earthquakes': 'Essencial',
    'hybrid-logistica-clima': 'Essencial',
    'de-streaming-retencao': 'Prático',
    'adv-spark-delta-esportes-cdc': 'Prático',
    'adv-airflow-dbt-cosmos-educacao': 'Prático',
    'adv-clickhouse-iot-realtime': 'Prático',
    'adv-kafka-streaming-clickhouse-pbi': 'Prático',
    'adv-api-usgs-kafka-delta-stream': 'Prático',
    'adv-kafka-financas-streaming': 'Completo',
    'adv-lakehouse-iceberg-ecommerce': 'Completo',
    'pbi-adv-lakehouse-ecommerce-pbi': 'Completo',
    'adv-api-openbrewery-airflow-spark': 'Completo',
    'adv-spark-logistica-geo-iceberg': 'Completo',
    'adv-csv-rh-governanca-terraform': 'Completo'
  };

  if (DF.projectsData) {
    DF.projectsData.apis.push(...MORE_APIS);
    DF.projectsData.projects.push(...MORE_PROJECTS);

    // Ensure every project has tier & cloudOrPlatform normalized
    DF.projectsData.projects.forEach((p) => {
      if (!p.tier) {
        p.tier = TIER_MAP[p.id] || 'Prático';
      }
      if (p.cloudOrPlatform === undefined) {
        const stackStr = (p.stack || []).join(' ').toLowerCase();
        p.cloudOrPlatform = /databricks|aws|s3|gcp|bigquery|azure|fabric|neon|supabase|minio|terraform/.test(stackStr);
      }
    });
  }
})(window.DataForge);
