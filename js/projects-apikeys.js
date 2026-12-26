/* ============================================================================
 * DataForge Studio — 20 Popular Public APIs with Free API Key + 8 Projects
 * Expands catalog to 82 Public APIs & 88 Progressive Data Engineering Projects
 * ============================================================================ */
window.DataForge = window.DataForge || {};

(function (DF) {
  'use strict';

  const API_KEY_APIS = [
    {
      id: 'brapi',
      name: 'brapi.dev (Bolsa Brasileira B3)',
      category: 'Finanças & Economia',
      auth: 'API Key Grátis (Bearer)',
      requiresKey: true,
      format: 'JSON',
      baseUrl: 'https://brapi.dev/api/quote/PETR4,VALE3,ITUB4?range=3mo&interval=1d',
      docsUrl: 'https://brapi.dev/docs',
      description: 'Cotações reais de ações, FIIs, ETFs e BDRs da B3 brasileira com histórico diário, dividendos e indicadores fundamentalistas.',
      engineeringNotes: 'Crie sua chave gratuita em brapi.dev e guarde em BRAPI_TOKEN no arquivo .env. Excelente para projetos de mercado financeiro brasileiro no PostgreSQL e Power BI.',
      snippet: `import os\nimport requests\nimport pandas as pd\nfrom dotenv import load_dotenv\n\nload_dotenv()\nheaders = {"Authorization": f"Bearer {os.getenv('BRAPI_TOKEN')}"}\nurl = "https://brapi.dev/api/quote/PETR4,VALE3,ITUB4"\nresp = requests.get(url, headers=headers, timeout=25).json()\ndf_b3 = pd.DataFrame(resp["results"])[["symbol", "shortName", "regularMarketPrice", "regularMarketChangePercent", "marketCap"]]\nprint(df_b3)`
    },
    {
      id: 'alphavantage',
      name: 'Alpha Vantage (Ações, Forex & Indicadores)',
      category: 'Finanças & Economia',
      auth: 'API Key Grátis (Query)',
      requiresKey: true,
      format: 'JSON / CSV',
      baseUrl: 'https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol=PETR4.SA&apikey=SUA_CHAVE',
      docsUrl: 'https://www.alphavantage.co/documentation/',
      description: 'Séries históricas diárias e intradiárias de ações globais e brasileiras (.SA), Forex, commodities e indicadores técnicos (RSI, MACD, SMA).',
      engineeringNotes: 'Tier gratuita tem limite de 25 req/dia — cenário real para implementar cache local/Delta Lake e controle rigoroso de chamadas incrementais.',
      snippet: `import os\nimport requests\nimport pandas as pd\n\nparams = {"function": "TIME_SERIES_DAILY", "symbol": "IBM", "apikey": os.getenv("ALPHAVANTAGE_API_KEY")}\ndata = requests.get("https://www.alphavantage.co/query", params=params, timeout=30).json()["Time Series (Daily)"]\ndf_av = pd.DataFrame.from_dict(data, orient="index").reset_index().rename(columns={"index": "data"})\nprint(df_av.head())`
    },
    {
      id: 'finnhub',
      name: 'Finnhub Stock & Market API',
      category: 'Finanças & Economia',
      auth: 'API Key Grátis (Header)',
      requiresKey: true,
      format: 'JSON',
      baseUrl: 'https://finnhub.io/api/v1/quote?symbol=AAPL',
      docsUrl: 'https://finnhub.io/docs/api',
      description: 'Dados de mercado de ações em tempo real, recomendações de analistas, calendário de resultados (earnings) e notícias financeiras.',
      engineeringNotes: 'Autenticação limpa via header X-Finnhub-Token (60 chamadas/minuto na tier gratuita) — ótimo para coletar múltiplos tickers em loop.',
      snippet: `import os\nimport requests\nimport pandas as pd\n\nheaders = {"X-Finnhub-Token": os.getenv("FINNHUB_API_KEY")}\ntickers = ["AAPL", "MSFT", "GOOGL", "NVDA", "AMZN"]\nrows = [{"ticker": t, **requests.get("https://finnhub.io/api/v1/quote", params={"symbol": t}, headers=headers, timeout=15).json()} for t in tickers]\nprint(pd.DataFrame(rows)[["ticker", "c", "d", "dp", "h", "l"]])`
    },
    {
      id: 'twelvedata',
      name: 'Twelve Data Financial API',
      category: 'Finanças & Economia',
      auth: 'API Key Grátis (Query)',
      requiresKey: true,
      format: 'JSON / CSV',
      baseUrl: 'https://api.twelvedata.com/time_series?symbol=AAPL&interval=1day&outputsize=30',
      docsUrl: 'https://twelvedata.com/docs',
      description: 'Séries temporais OHLCV de ações, ETFs, índices, moedas e criptomoedas com 800 créditos/dia gratuitos e suporte nativo a retorno em CSV.',
      engineeringNotes: 'Aceita format=CSV direto na URL para ingestão ultrarrápida em Pandas ou PySpark!',
      snippet: `import os\nimport requests\nimport pandas as pd\n\nparams = {"symbol": "AAPL", "interval": "1day", "outputsize": 30, "apikey": os.getenv("TWELVEDATA_API_KEY")}\nvals = requests.get("https://api.twelvedata.com/time_series", params=params, timeout=25).json()["values"]\ndf_td = pd.DataFrame(vals)\nprint(df_td.head())`
    },
    {
      id: 'fred',
      name: 'FRED API (Federal Reserve EUA)',
      category: 'Finanças & Economia',
      auth: 'API Key Grátis (Query)',
      requiresKey: true,
      format: 'JSON / XML',
      baseUrl: 'https://api.stlouisfed.org/fred/series/observations?series_id=FEDFUNDS&file_type=json',
      docsUrl: 'https://fred.stlouisfed.org/docs/api/fred/',
      description: 'Mais de 800.000 séries econômicas oficiais do Banco Central dos EUA: taxa de juros americana (FEDFUNDS), inflação (CPIAUCSL), desemprego (UNRATE) e PIB.',
      engineeringNotes: 'Valores ausentes vêm marcados como "." (ponto) — lembre de passar na_values=["."] ou converter com pd.to_numeric(..., errors="coerce").',
      snippet: `import os\nimport requests\nimport pandas as pd\n\nparams = {"series_id": "FEDFUNDS", "file_type": "json", "api_key": os.getenv("FRED_API_KEY")}\nobs = requests.get("https://api.stlouisfed.org/fred/series/observations", params=params, timeout=25).json()["observations"]\ndf_fred = pd.DataFrame(obs)[["date", "value"]]\ndf_fred["value"] = pd.to_numeric(df_fred["value"], errors="coerce")\nprint(df_fred.tail(10))`
    },
    {
      id: 'coinmarketcap',
      name: 'CoinMarketCap API',
      category: 'Cripto & Mercados',
      auth: 'API Key Grátis (Header)',
      requiresKey: true,
      format: 'JSON',
      baseUrl: 'https://pro-api.coinmarketcap.com/v1/cryptocurrency/listings/latest?limit=50&convert=BRL',
      docsUrl: 'https://coinmarketcap.com/api/documentation/v1/',
      description: 'Referência institucional do mercado cripto com ranking de moedas, capitalização, dominância, volume 24h e cotações convertidas em BRL ou USD.',
      engineeringNotes: 'Usa header X-CMC_PRO_API_KEY e oferece 10.000 créditos/mês gratuitos. JSON aninhado em quote.BRL.* ideal para pd.json_normalize().',
      snippet: `import os\nimport requests\nimport pandas as pd\n\nheaders = {"X-CMC_PRO_API_KEY": os.getenv("CMC_API_KEY"), "Accept": "application/json"}\nparams = {"limit": 30, "convert": "BRL"}\ndata = requests.get("https://pro-api.coinmarketcap.com/v1/cryptocurrency/listings/latest", headers=headers, params=params, timeout=25).json()["data"]\ndf_cmc = pd.json_normalize(data)[["cmc_rank", "symbol", "name", "quote.BRL.price", "quote.BRL.percent_change_24h"]]\nprint(df_cmc.head(10))`
    },
    {
      id: 'openweather',
      name: 'OpenWeatherMap API',
      category: 'Clima & IoT',
      auth: 'API Key Grátis (appid)',
      requiresKey: true,
      format: 'JSON',
      baseUrl: 'https://api.openweathermap.org/data/2.5/weather?q=Sao%20Paulo,BR&units=metric&lang=pt_br',
      docsUrl: 'https://openweathermap.org/api',
      description: 'A API meteorológica mais presente em vagas e projetos de portfólio: clima atual, previsão 5 dias/3h e poluição do ar em qualquer cidade do mundo.',
      engineeringNotes: 'Chave gratuita (até 1.000 chamadas/dia). Clássico absoluto para configurar Airflow Variables / Docker .env e carregar séries horárias no PostgreSQL.',
      snippet: `import os\nimport requests\nimport pandas as pd\n\ncidades = ["Sao Paulo,BR", "Rio de Janeiro,BR", "Curitiba,BR", "Recife,BR"]\nrows = []\nfor cid in cidades:\n    r = requests.get("https://api.openweathermap.org/data/2.5/weather", params={"q": cid, "units": "metric", "lang": "pt_br", "appid": os.getenv("OPENWEATHER_API_KEY")}, timeout=20).json()\n    rows.append({"cidade": r["name"], "temp_c": r["main"]["temp"], "umidade": r["main"]["humidity"], "clima": r["weather"][0]["description"]})\nprint(pd.DataFrame(rows))`
    },
    {
      id: 'weatherapi',
      name: 'WeatherAPI.com',
      category: 'Clima & IoT',
      auth: 'API Key Grátis (1M/mês)',
      requiresKey: true,
      format: 'JSON',
      baseUrl: 'https://api.weatherapi.com/v1/forecast.json?q=Sao%20Paulo&days=3&aqi=yes',
      docsUrl: 'https://www.weatherapi.com/docs/',
      description: 'Clima atual, previsão diária/horária, qualidade do ar (AQI), índice UV e dados astronômicos com plano gratuito generoso de 1 milhão de chamadas/mês.',
      engineeringNotes: 'Retorna clima + previsão horária + AQI no mesmo JSON — ótimo para desempacotar forecast.forecastday[].hour[] no Pandas ou PySpark.',
      snippet: `import os\nimport requests\nimport pandas as pd\n\nparams = {"key": os.getenv("WEATHERAPI_KEY"), "q": "Belo Horizonte", "days": 2, "aqi": "yes"}\ndata = requests.get("https://api.weatherapi.com/v1/forecast.json", params=params, timeout=20).json()\nhours = [h for day in data["forecast"]["forecastday"] for h in day["hour"]]\ndf_w = pd.DataFrame(hours)[["time", "temp_c", "humidity", "precip_mm", "wind_kph"]]\nprint(df_w.head(10))`
    },
    {
      id: 'openaq',
      name: 'OpenAQ API v3 (Qualidade do Ar)',
      category: 'Clima & IoT',
      auth: 'API Key Grátis (Header)',
      requiresKey: true,
      format: 'JSON',
      baseUrl: 'https://api.openaq.org/v3/locations?iso=BR&limit=50',
      docsUrl: 'https://docs.openaq.org/',
      description: 'Plataforma aberta com medições reais de estações governamentais e comunitárias de qualidade do ar (PM2.5, PM10, O3, NO2) no Brasil e no mundo.',
      engineeringNotes: 'A v3 exige header X-API-Key (cadastro gratuito em explore.openaq.org). Ótima para cruzar com sensores IoT em Databricks/PostgreSQL.',
      snippet: `import os\nimport requests\nimport pandas as pd\n\nheaders = {"X-API-Key": os.getenv("OPENAQ_API_KEY")}\nres = requests.get("https://api.openaq.org/v3/locations", params={"iso": "BR", "limit": 50}, headers=headers, timeout=25).json()["results"]\ndf_aq = pd.json_normalize(res)[["id", "name", "locality", "coordinates.latitude", "coordinates.longitude"]]\nprint(df_aq.head(10))`
    },
    {
      id: 'portal_transparencia',
      name: 'Portal da Transparência Federal (CGU)',
      category: 'Governo & Transparência',
      auth: 'API Key Grátis (Header)',
      requiresKey: true,
      format: 'JSON',
      baseUrl: 'https://api.portaldatransparencia.gov.br/api-de-dados/contratos?codigoOrgao=26000&pagina=1',
      docsUrl: 'https://api.portaldatransparencia.gov.br/swagger-ui.html',
      description: 'API oficial da CGU com contratos federais, licitações, emendas parlamentares, viagens a serviço, convênios e transferências do Governo Federal.',
      engineeringNotes: 'Chave gratuita emitida na hora em portaldatransparencia.gov.br/api-de-dados/cadastrar-email e enviada no header chave-api-dados. Portfólio cívico de altíssimo impacto!',
      snippet: `import os\nimport requests\nimport pandas as pd\n\nheaders = {"chave-api-dados": os.getenv("CGU_API_KEY")}\nparams = {"codigoOrgao": "26000", "pagina": 1}\nresp = requests.get("https://api.portaldatransparencia.gov.br/api-de-dados/contratos", headers=headers, params=params, timeout=30).json()\ndf_cgu = pd.json_normalize(resp)\nprint(df_cgu.head())`
    },
    {
      id: 'tmdb',
      name: 'TMDB (The Movie Database)',
      category: 'Entretenimento & Mídia',
      auth: 'API Key / Bearer Grátis',
      requiresKey: true,
      format: 'JSON',
      baseUrl: 'https://api.themoviedb.org/3/movie/popular?language=pt-BR&page=1',
      docsUrl: 'https://developer.themoviedb.org/docs',
      description: 'Base completa de filmes e séries: orçamento, bilheteria mundial, notas, gêneros, elenco, trailers e traduções em português.',
      engineeringNotes: 'Autenticação via Authorization: Bearer <TMDB_TOKEN>. Perfeita para calcular ROI de filmes (receita / orçamento) e enriquecer o tema Streaming.',
      snippet: `import os\nimport requests\nimport pandas as pd\n\nheaders = {"Authorization": f"Bearer {os.getenv('TMDB_BEARER_TOKEN')}", "accept": "application/json"}\nres = requests.get("https://api.themoviedb.org/3/movie/popular", params={"language": "pt-BR", "page": 1}, headers=headers, timeout=20).json()["results"]\ndf_tmdb = pd.DataFrame(res)[["id", "title", "release_date", "vote_average", "vote_count", "popularity"]]\nprint(df_tmdb.head(10))`
    },
    {
      id: 'omdb',
      name: 'OMDb API (IMDb & Rotten Tomatoes)',
      category: 'Entretenimento & Mídia',
      auth: 'API Key Grátis (1k/dia)',
      requiresKey: true,
      format: 'JSON',
      baseUrl: 'https://www.omdbapi.com/?t=Interstellar&apikey=SUA_CHAVE',
      docsUrl: 'https://www.omdbapi.com/',
      description: 'Metadados de filmes e séries com nota IMDb, Metascore, Rotten Tomatoes, prêmios Oscar, bilheteria americana e diretor.',
      engineeringNotes: 'Valores como BoxOffice ("$188,020,017") e Runtime ("169 min") vêm como texto com símbolos — treino excelente de limpeza Regex no Pandas!',
      snippet: `import os\nimport requests\nimport pandas as pd\n\ntitulos = ["Interstellar", "Inception", "The Matrix", "Parasite"]\nrows = [requests.get("https://www.omdbapi.com/", params={"t": t, "apikey": os.getenv("OMDB_API_KEY")}, timeout=15).json() for t in titulos]\ndf_omdb = pd.DataFrame(rows)[["Title", "Year", "Runtime", "imdbRating", "Metascore", "BoxOffice"]]\nprint(df_omdb)`
    },
    {
      id: 'spotify',
      name: 'Spotify Web API (OAuth2)',
      category: 'Entretenimento & Mídia',
      auth: 'OAuth2 Grátis (Client ID/Secret)',
      requiresKey: true,
      format: 'JSON',
      baseUrl: 'https://api.spotify.com/v1/search?q=genre:mpb&type=artist&limit=25',
      docsUrl: 'https://developer.spotify.com/documentation/web-api',
      description: 'Artistas, álbuns, faixas, popularidade, seguidores e gêneros musicais usando autenticação profissional OAuth2 (Client Credentials Flow).',
      engineeringNotes: 'Aprender a trocar CLIENT_ID + CLIENT_SECRET por um access_token temporário (POST /api/token) é uma das habilidades mais valorizadas em entrevistas de Eng. de Dados!',
      snippet: `import os\nimport requests\nimport pandas as pd\n\ntoken = requests.post(\n    "https://accounts.spotify.com/api/token",\n    data={"grant_type": "client_credentials"},\n    auth=(os.getenv("SPOTIFY_CLIENT_ID"), os.getenv("SPOTIFY_CLIENT_SECRET")),\n    timeout=20\n).json()["access_token"]\n\nheaders = {"Authorization": f"Bearer {token}"}\nartists = requests.get("https://api.spotify.com/v1/search", params={"q": "brazil", "type": "artist", "limit": 20}, headers=headers, timeout=20).json()["artists"]["items"]\ndf_sp = pd.json_normalize(artists)[["id", "name", "popularity", "followers.total", "genres"]]\nprint(df_sp.sort_values("popularity", ascending=False).head(10))`
    },
    {
      id: 'youtube_data',
      name: 'YouTube Data API v3',
      category: 'Entretenimento & Mídia',
      auth: 'API Key Grátis (Google Cloud)',
      requiresKey: true,
      format: 'JSON',
      baseUrl: 'https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics&chart=mostPopular&regionCode=BR&maxResults=25',
      docsUrl: 'https://developers.google.com/youtube/v3/docs',
      description: 'Vídeos em alta no Brasil, estatísticas de canais, visualizações, curtidas, comentários e categorias diretamente da API oficial do Google.',
      engineeringNotes: 'Cota gratuita de 10.000 unidades/dia no Google Cloud Console. Combine com Spotify no Databricks para projetos de Mídia & Engajamento.',
      snippet: `import os\nimport requests\nimport pandas as pd\n\nparams = {"part": "snippet,statistics", "chart": "mostPopular", "regionCode": "BR", "maxResults": 25, "key": os.getenv("YOUTUBE_API_KEY")}\nitems = requests.get("https://www.googleapis.com/youtube/v3/videos", params=params, timeout=25).json()["items"]\ndf_yt = pd.json_normalize(items)[["id", "snippet.title", "snippet.channelTitle", "statistics.viewCount", "statistics.likeCount"]]\nprint(df_yt.head(10))`
    },
    {
      id: 'rawg',
      name: 'RAWG Video Games Database API',
      category: 'Entretenimento & Mídia',
      auth: 'API Key Grátis (20k/mês)',
      requiresKey: true,
      format: 'JSON',
      baseUrl: 'https://api.rawg.io/api/games?ordering=-metacritic&page_size=40',
      docsUrl: 'https://rawg.io/apidocs',
      description: 'Maior base aberta de videogames (500 mil+ títulos) com notas Metacritic, plataformas, lojas, tempo médio de jogo, tags e gêneros.',
      engineeringNotes: 'Chave gratuita com 20.000 req/mês. Possui campo "next" para paginação e arrays aninhados de plataformas/gêneros.',
      snippet: `import os\nimport requests\nimport pandas as pd\n\nparams = {"key": os.getenv("RAWG_API_KEY"), "ordering": "-metacritic", "page_size": 30}\ngames = requests.get("https://api.rawg.io/api/games", params=params, timeout=25).json()["results"]\ndf_rawg = pd.DataFrame(games)[["id", "name", "released", "rating", "metacritic", "playtime"]]\nprint(df_rawg.head(10))`
    },
    {
      id: 'football_data',
      name: 'Football-Data.org (Futebol & Brasileirão)',
      category: 'Esportes',
      auth: 'API Key Grátis (Header)',
      requiresKey: true,
      format: 'JSON',
      baseUrl: 'https://api.football-data.org/v4/competitions/BSA/standings',
      docsUrl: 'https://www.football-data.org/documentation/quickstart',
      description: 'Tabelas, rodadas, placares e artilharia das principais ligas do mundo — incluindo Brasileirão Série A (código BSA), Premier League e Champions League.',
      engineeringNotes: 'Chave gratuita enviada em X-Auth-Token (10 req/min). Ideal para atualizar a classificação do Brasileirão via Airflow + PostgreSQL + Power BI!',
      snippet: `import os\nimport requests\nimport pandas as pd\n\nheaders = {"X-Auth-Token": os.getenv("FOOTBALL_DATA_TOKEN")}\ndata = requests.get("https://api.football-data.org/v4/competitions/BSA/standings", headers=headers, timeout=25).json()\ntable = data["standings"][0]["table"]\ndf_bsa = pd.json_normalize(table)[["position", "team.name", "playedGames", "won", "draw", "lost", "points", "goalDifference"]]\nprint(df_bsa)`
    },
    {
      id: 'api_football',
      name: 'API-Football (API-Sports)',
      category: 'Esportes',
      auth: 'API Key Grátis (100/dia)',
      requiresKey: true,
      format: 'JSON',
      baseUrl: 'https://v3.football.api-sports.io/leagues?country=Brazil',
      docsUrl: 'https://www.api-football.com/documentation-v3',
      description: 'Estatísticas aprofundadas de partidas de futebol: posse de bola, chutes a gol, escanteios, escalações, transferências e lesões.',
      engineeringNotes: 'Header x-apisports-key (100 req/dia no plano free). Excelente para ensinar economia de cota salvando snapshots em Parquet/PostgreSQL.',
      snippet: `import os\nimport requests\nimport pandas as pd\n\nheaders = {"x-apisports-key": os.getenv("APISPORTS_KEY")}\nres = requests.get("https://v3.football.api-sports.io/leagues", params={"country": "Brazil"}, headers=headers, timeout=25).json()["response"]\ndf_ligas = pd.json_normalize(res)[["league.id", "league.name", "league.type", "country.name"]]\nprint(df_ligas.head(10))`
    },
    {
      id: 'newsapi',
      name: 'NewsAPI.org (Manchetes & Mídia)',
      category: 'Carreira & Mercado',
      auth: 'API Key Grátis (Header)',
      requiresKey: true,
      format: 'JSON',
      baseUrl: 'https://newsapi.org/v2/everything?q=engenharia+de+dados&language=pt&sortBy=publishedAt&pageSize=30',
      docsUrl: 'https://newsapi.org/docs',
      description: 'Busca de manchetes e artigos de milhares de portais de notícias globais e em português por palavra-chave, fonte e intervalo de datas.',
      engineeringNotes: 'Header X-Api-Key (100 req/dia para desenvolvimento). Muito usada em pipelines de texto/NLP e análise de sentimento de mercado.',
      snippet: `import os\nimport requests\nimport pandas as pd\n\nheaders = {"X-Api-Key": os.getenv("NEWSAPI_KEY")}\nparams = {"q": "inteligencia artificial OR dados", "language": "pt", "pageSize": 25}\narts = requests.get("https://newsapi.org/v2/everything", headers=headers, params=params, timeout=25).json()["articles"]\ndf_news = pd.json_normalize(arts)[["source.name", "title", "publishedAt", "url"]]\nprint(df_news.head(10))`
    },
    {
      id: 'guardian',
      name: 'The Guardian Open Platform',
      category: 'Carreira & Mercado',
      auth: 'API Key Grátis (Query)',
      requiresKey: true,
      format: 'JSON',
      baseUrl: 'https://content.guardianapis.com/search?q=artificial+intelligence&show-fields=wordcount,headline&page-size=30',
      docsUrl: 'https://open-platform.theguardian.com/documentation/',
      description: 'Acervo jornalístico completo do The Guardian desde 1999 com texto integral, seções, tags e metadados editoriais (500 req/dia grátis).',
      engineeringNotes: 'Aceita inclusive api-key=test para testes rápidos antes de gerar sua chave gratuita definitiva!',
      snippet: `import os\nimport requests\nimport pandas as pd\n\nparams = {"q": "data engineering", "show-fields": "wordcount,trailText", "page-size": 25, "api-key": os.getenv("GUARDIAN_API_KEY", "test")}\nres = requests.get("https://content.guardianapis.com/search", params=params, timeout=25).json()["response"]["results"]\ndf_g = pd.json_normalize(res)[["id", "sectionName", "webPublicationDate", "webTitle", "fields.wordcount"]]\nprint(df_g.head(10))`
    },
    {
      id: 'geoapify',
      name: 'Geoapify Places & Geocoding API',
      category: 'Geoespacial & Eventos',
      auth: 'API Key Grátis (3k/dia)',
      requiresKey: true,
      format: 'GeoJSON / JSON',
      baseUrl: 'https://api.geoapify.com/v1/geocode/search?text=Avenida%20Paulista%2C%20Sao%20Paulo%2C%20Brazil',
      docsUrl: 'https://apidocs.geoapify.com/',
      description: 'Geocodificação rápida, busca de pontos de interesse (hospitais, supermercados, restaurantes, escolas) e rotas em GeoJSON com 3.000 créditos/dia grátis.',
      engineeringNotes: 'Muito mais rápida e permissiva que o Nominatim para enriquecer endereços/cidades de e-commerce, saúde ou logística em larga escala.',
      snippet: `import os\nimport requests\nimport pandas as pd\n\nparams = {"text": "Curitiba, PR, Brazil", "apiKey": os.getenv("GEOAPIFY_API_KEY")}\nfeats = requests.get("https://api.geoapify.com/v1/geocode/search", params=params, timeout=20).json()["features"]\ndf_geo = pd.json_normalize(feats)[["properties.formatted", "properties.city", "properties.state", "properties.lat", "properties.lon"]]\nprint(df_geo.head())`
    }
  ];

  // ===========================================================================
  // 8 NOVOS PROJETOS FOCADOS EM APIS COM API KEY, OAUTH2 & GESTÃO DE SEGREDOS
  // ===========================================================================
  const API_KEY_PROJECTS = [
    {
      id: 'key-init-brapi-b3-postgres-pbi',
      title: 'Carteira da B3 no Power BI: brapi.dev (API Key) + BCB → Docker PostgreSQL & BI',
      sourceType: 'api',
      themeId: null,
      apiIds: ['brapi', 'bcb'],
      level: 'Iniciante',
      tier: 'Prático',
      duration: '3 a 5 dias',
      impact: 'Autenticação Bearer + Mercado BR!',
      powerBi: true,
      powerBiGuide: {
        connection: 'Conectar Power BI ao PostgreSQL (Docker) consumindo cotacoes_b3 e taxa_selic.',
        daxMeasures: [
          'Retorno Acumulado % = DIVIDE(MAX(cotacoes_b3[close]) - MIN(cotacoes_b3[close]), MIN(cotacoes_b3[close]))',
          'Volatilidade Diária = STDEV.P(cotacoes_b3[retorno_diario])',
          'Comparativo vs Selic = [Retorno Acumulado %] - [Selic Acumulada Período]'
        ],
        visuals: [
          'Curva de rentabilidade comparando PETR4, VALE3, ITUB4, WEGE3 e HGLG11 contra a Taxa Selic do Banco Central.'
        ]
      },
      businessProblem: 'Aprenda a autenticar com Bearer Token seguro via .env consumindo cotações reais da B3 na brapi.dev, compare com a Selic do Banco Central no Pandas, persista no PostgreSQL (Docker) e monte um painel de investimentos no Power BI.',
      architecture: [
        { stage: 'Auth .env', label: 'python-dotenv gerenciando BRAPI_TOKEN (nunca hardcoded)' },
        { stage: 'Extração', label: 'brapi.dev (ações/FIIs B3) + BCB SGS (Selic)' },
        { stage: 'Transformação', label: 'Pandas: retorno diário, acumulado e volatilidade' },
        { stage: 'Docker + BI', label: 'PostgreSQL em Docker → Dashboard Power BI' }
      ],
      stack: ['Python', 'Requests (Bearer Auth)', 'python-dotenv', 'Pandas', 'Docker', 'PostgreSQL', 'Power BI'],
      steps: [
        'Crie uma conta grátis em brapi.dev, gere seu token e salve em um arquivo .env (com .env no .gitignore e um .env.example no repo).',
        'Extraia 3 meses de cotações diárias de 5 ativos brasileiros (ex: PETR4, VALE3, ITUB4, WEGE3, HGLG11) + a série Selic do Banco Central.',
        'Calcule retorno diário (.pct_change()), retorno acumulado e média móvel de 21 dias no Pandas.',
        'Carregue no PostgreSQL em Docker e conecte no Power BI para montar seu dashboard da B3!'
      ],
      dataQuality: [
        'Verificação de segurança: validar no início do script se BRAPI_TOKEN está definido no ambiente.',
        'Checar ausência de preços nulos ou negativos antes de gravar no banco.'
      ],
      portfolioDeliverables: [
        'Exemplo limpo de autenticação Bearer Token + .env + PostgreSQL Docker + Power BI de ações brasileiras.'
      ]
    },
    {
      id: 'key-init-tmdb-omdb-streaming',
      title: 'Cinema Analytics com API Keys: CSV Streaming + TMDB + OMDb → PostgreSQL',
      sourceType: 'hybrid',
      themeId: 'streaming',
      apiIds: ['tmdb', 'omdb'],
      level: 'Iniciante',
      tier: 'Prático',
      duration: '4 dias',
      impact: '2 tipos de API Key + limpeza Regex',
      businessProblem: 'Combine o CSV de Streaming gerado aqui com dados reais de filmes da TMDB (Bearer Token) e notas IMDb/Rotten Tomatoes/Bilheteria da OMDb (Query API Key), limpando strings de dólares/minutos em Pandas e salvando um banco analítico no PostgreSQL.',
      architecture: [
        { stage: 'Fontes', label: 'CSV Streaming + TMDB (Bearer) + OMDb (API Key)' },
        { stage: 'Limpeza', label: 'Pandas + Regex ("$188,020,017" -> float, "169 min" -> int)' },
        { stage: 'Carga', label: 'PostgreSQL (catalogo_enriquecido + visualizacoes)' },
        { stage: 'SQL / BI', label: 'Análise de ROI de filmes e notas IMDb vs engajamento' }
      ],
      stack: ['Python', 'Requests', 'python-dotenv', 'Pandas', 'Regex', 'Docker', 'PostgreSQL'],
      steps: [
        'Configure TMDB_BEARER_TOKEN e OMDB_API_KEY no arquivo .env.',
        'Colete os 100 filmes mais populares da TMDB (orçamento, receita, gênero) e enriqueça uma amostra com nota IMDb e Metascore na OMDb.',
        'Limpe BoxOffice e Runtime com Regex no Pandas e calcule ROI = (receita - orcamento) / orcamento.',
        'Carregue junto com o CSV de Streaming no PostgreSQL e rode consultas SQL analisando quais gêneros têm melhor retorno e nota.'
      ],
      dataQuality: [
        'Tratar filmes com orçamento == 0 (não informado na TMDB) para evitar divisão por zero no ROI.',
        'Implementar cache em disco para não gastar cota da OMDb ao testar transformações.'
      ],
      portfolioDeliverables: [
        'Pipeline combinando 2 APIs autenticadas + limpeza de strings monetárias + PostgreSQL.'
      ],
      recommendedCsvPreset: { themeId: 'streaming', rows: 2000, mode: 'single', messiness: 'realistic' }
    },
    {
      id: 'key-init-openweather-airflow-docker',
      title: 'Clima em Tempo Real com API Key: Airflow + Docker + OpenWeatherMap → PostgreSQL',
      sourceType: 'api',
      themeId: null,
      apiIds: ['openweather', 'weatherapi'],
      level: 'Iniciante',
      tier: 'Completo',
      duration: '4 a 6 dias',
      impact: 'O clássico Airflow + API Key!',
      businessProblem: 'Construa o projeto clássico que todo recrutador de Eng. de Dados reconhece imediatamente: uma DAG no Apache Airflow (Docker) que lê sua OpenWeatherMap API Key com segurança (Airflow Variable/Env), coleta o clima de 10 cidades brasileiras a cada hora e grava a série temporal no PostgreSQL.',
      architecture: [
        { stage: 'Segredos', label: 'OPENWEATHER_API_KEY via Airflow Variables / .env' },
        { stage: 'Orquestração', label: 'Apache Airflow (Docker) — DAG horária (@hourly)' },
        { stage: 'Transformação', label: 'Pandas: padronização °C, sensação térmica e timestamp BR' },
        { stage: 'PostgreSQL', label: 'Série temporal clima_cidades_br + alertas de chuva' }
      ],
      stack: ['Python', 'Requests', 'Pandas', 'Docker Compose', 'Apache Airflow', 'PostgreSQL'],
      steps: [
        'Gere sua chave gratuita na OpenWeatherMap (ou WeatherAPI) e injete no container do Airflow via variável de ambiente.',
        'Crie uma DAG @hourly usando TaskFlow API (@task) que consulta 10 cidades brasileiras e trata códigos HTTP 401/429.',
        'Normaliza o JSON aninhado (main.temp, wind.speed, weather[0].description) em Pandas e faz append na tabela clima_cidades_br do PostgreSQL.',
        'Valide os dados acumulados rodando queries de amplitude térmica por cidade no PostgreSQL.'
      ],
      dataQuality: [
        'Jamais imprimir a API Key nos logs do Airflow.',
        'Checar faixas válidas de temperatura (-10°C a 55°C) e umidade (0 a 100%).'
      ],
      portfolioDeliverables: [
        'Projeto clássico de Airflow + Docker + OpenWeatherMap + PostgreSQL com gestão segura de credenciais.'
      ]
    },
    {
      id: 'key-mid-transparencia-cgu-dbt-pbi',
      title: 'Auditoria de Contratos Federais: API CGU (API Key) + Docker + Postgres + dbt + Power BI',
      sourceType: 'api',
      themeId: null,
      apiIds: ['portal_transparencia', 'ibge'],
      level: 'Intermediário',
      tier: 'Completo',
      duration: '1 a 2 semanas',
      impact: 'Dados públicos reais + dbt + Power BI',
      powerBi: true,
      powerBiGuide: {
        connection: 'Conectar Power BI ao schema gold do PostgreSQL criado pelo dbt Core.',
        daxMeasures: [
          'Valor Total Contratos = SUM(fct_contratos[valor_inicial])',
          'Qtd Contratos = DISTINCTCOUNT(fct_contratos[contrato_id])',
          'Ticket Médio Contrato = DIVIDE([Valor Total Contratos], [Qtd Contratos])'
        ],
        visuals: [
          'Ranking de órgãos e fornecedores contratados, evolução mensal de gastos públicos e distribuição por modalidade de licitação.'
        ]
      },
      businessProblem: 'Extraia contratos e emendas reais do Portal da Transparência do Governo Federal usando chave gratuita da CGU (header chave-api-dados), orquestre a ingestão paginada no PostgreSQL em Docker, modele marts auditáveis no dbt Core e publique um dashboard cívico no Power BI.',
      architecture: [
        { stage: 'Extração', label: 'Portal da Transparência CGU (chave-api-dados) + IBGE' },
        { stage: 'Bronze DB', label: 'PostgreSQL em Docker (schema raw)' },
        { stage: 'Modelagem', label: 'dbt Core (dim_orgao, dim_fornecedor, fct_contratos)' },
        { stage: 'Power BI', label: 'Dashboard de Transparência de Contratos Federais' }
      ],
      stack: ['Python', 'Requests', 'Pandas', 'Docker Compose', 'PostgreSQL', 'dbt Core', 'Power BI'],
      steps: [
        'Cadastre gratuitamente sua chave da CGU e configure CGU_API_KEY no .env.',
        'Extraia contratos de 2 ou 3 órgãos federais paginando ?pagina=1,2,3... com pausa e retry.',
        'Carregue o JSON normalizado na camada raw do PostgreSQL e modele Star Schema + testes de integridade no dbt Core.',
        'Conecte o Power BI no schema gold e construa o painel de acompanhamento de contratos públicos.'
      ],
      dataQuality: [
        'Limpeza e validação de CNPJs e valores monetários nulos/zerados.',
        'Testes dbt garantindo unicidade do ID de contrato.'
      ],
      portfolioDeliverables: [
        'Projeto cívico de altíssimo impacto usando API autenticada oficial do Governo Federal + dbt + Power BI.'
      ]
    },
    {
      id: 'key-mid-spotify-oauth-databricks',
      title: 'Music & Media Analytics no Databricks: Spotify (OAuth2) + YouTube API → Delta Lake',
      sourceType: 'api',
      themeId: null,
      apiIds: ['spotify', 'youtube_data'],
      level: 'Intermediário',
      tier: 'Prático',
      cloudOrPlatform: true,
      duration: '1 a 2 semanas',
      impact: 'OAuth2 real + Databricks Secrets!',
      businessProblem: 'Domine autenticação OAuth2 (Spotify Client Credentials) junto com Google API Key (YouTube Data v3) dentro do Databricks, cruzando popularidade de artistas brasileiros no Spotify com vídeos musicais em alta no YouTube em camadas Delta Lake.',
      architecture: [
        { stage: 'Auth OAuth2', label: 'Spotify Token Exchange + YouTube Key (Databricks Secrets)' },
        { stage: 'Bronze', label: 'Delta Tables raw_spotify_artists & raw_youtube_trending' },
        { stage: 'Silver', label: 'PySpark: normalização de nomes/gêneros + explode' },
        { stage: 'Gold', label: 'Ranking unificado Spotify × YouTube + Databricks SQL' }
      ],
      stack: ['Databricks', 'OAuth2 (Spotify API)', 'YouTube Data API v3', 'PySpark', 'Delta Lake', 'Databricks SQL'],
      steps: [
        'Crie apps gratuitos no Spotify for Developers e Google Cloud Console (YouTube Data API v3) e armazene credenciais em Secrets/.env.',
        'Implemente a função de autenticação OAuth2 Client Credentials no notebook Databricks para renovar o Bearer Token automaticamente.',
        'Extraia artistas populares e vídeos em alta no Brasil (regionCode=BR), gravando snapshots diários em Bronze Delta Lake.',
        'Na Silver/Gold, normalize nomes de artistas/canais, exploda gêneros musicais e calcule taxa de engajamento (likes / views) no YouTube.'
      ],
      dataQuality: [
        'Tratar expiração do token OAuth2 (1 hora) encapsulando a renovação em uma classe cliente.',
        'Converter viewCount e likeCount (que vêm como string na YouTube API) para BIGINT.'
      ],
      portfolioDeliverables: [
        'Domínio comprovado de OAuth2 + API Key + Databricks Delta Lake em um tema super envolvente.'
      ]
    },
    {
      id: 'key-mid-football-data-airflow-pbi',
      title: 'Brasileirão & Europa ao Vivo: Football-Data.org (Token) + Airflow + PostgreSQL + BI',
      sourceType: 'hybrid',
      themeId: 'esportes',
      apiIds: ['football_data', 'api_football'],
      level: 'Intermediário',
      tier: 'Prático',
      duration: '1 semana',
      impact: 'Token Auth + Airflow + Power BI',
      powerBi: true,
      powerBiGuide: {
        connection: 'Conectar Power BI ao PostgreSQL (Docker) lendo classificacao_ligas e jogos_rodada.',
        daxMeasures: [
          'Aproveitamento % = DIVIDE(SUM(classificacao_ligas[points]), SUM(classificacao_ligas[played_games]) * 3)',
          'Saldo de Gols = SUM(classificacao_ligas[goal_difference])'
        ],
        visuals: [
          'Tabela interativa do Brasileirão Série A e Premier League atualizada automaticamente + comparativo de aproveitamento mandante vs visitante.'
        ]
      },
      businessProblem: 'Automatize a atualização de classificações e resultados reais do Brasileirão (BSA) e ligas europeias na Football-Data.org (header X-Auth-Token) via Airflow em Docker, integrando ao modelo histórico do CSV de Esportes no PostgreSQL e Power BI.',
      architecture: [
        { stage: 'Orquestração', label: 'Apache Airflow (Docker) respeitando 10 req/min' },
        { stage: 'Fontes', label: 'Football-Data.org (X-Auth-Token) + CSV Esportes' },
        { stage: 'DW', label: 'PostgreSQL com UPSERT por partida/clube' },
        { stage: 'Power BI', label: 'Dashboard ao vivo de Classificação & Aproveitamento' }
      ],
      stack: ['Python', 'Requests', 'Pandas', 'Docker Compose', 'Apache Airflow', 'PostgreSQL', 'Power BI'],
      steps: [
        'Cadastre sua chave grátis na Football-Data.org e salve em FOOTBALL_DATA_TOKEN.',
        'Monte uma DAG Airflow coletando standings e matches do Brasileirão (BSA) e Premier League (PL) com pausa respeitando o limite de 10 req/min.',
        'Faça UPSERT das partidas e classificações no PostgreSQL e una com as métricas sintéticas de bilheteria do CSV de Esportes.',
        'Conecte o Power BI no PostgreSQL para montar o painel esportivo.'
      ],
      dataQuality: [
        'Rate-limit guard: pausa automática para nunca tomar HTTP 429.',
        'Integridade: pontos == vitorias * 3 + empates validado em teste.'
      ],
      portfolioDeliverables: [
        'Pipeline esportivo real automatizado no Airflow + PostgreSQL + Power BI.'
      ],
      recommendedCsvPreset: { themeId: 'esportes', rows: 2000, mode: 'relational', messiness: 'clean' }
    },
    {
      id: 'key-adv-alphavantage-fred-databricks-cloud',
      title: 'Quant Finance Lakehouse no Databricks: Ações + Juros Fed (FRED) + Cripto → Power BI',
      sourceType: 'api',
      themeId: null,
      apiIds: ['alphavantage', 'finnhub', 'fred', 'coinmarketcap', 'brapi'],
      level: 'Avançado',
      tier: 'Completo',
      cloudOrPlatform: true,
      duration: '2 a 3 semanas',
      impact: 'Multi-API Key Enterprise no Databricks',
      powerBi: true,
      powerBiGuide: {
        connection: 'Conectar Power BI no Databricks SQL Warehouse lendo as tabelas Gold do mercado global.',
        daxMeasures: [
          'Retorno YTD % = DIVIDE(LASTNONBLANKVALUE(gold_precos[data], SUM(gold_precos[close])) - FIRSTNONBLANKVALUE(gold_precos[data], SUM(gold_precos[close])), FIRSTNONBLANKVALUE(gold_precos[data], SUM(gold_precos[close])))',
          'Spread Selic vs Fed Funds = [Selic Atual] - [Fed Funds Atual]'
        ],
        visuals: [
          'Painel Quantitativo Global: correlação entre Juros EUA (FRED), Ações Tech (Finnhub/Alpha Vantage), B3 (brapi) e Cripto (CoinMarketCap).'
        ]
      },
      businessProblem: 'Gerencie 4+ chaves de APIs financeiras profissionais com segurança (Databricks Secret Scopes / AWS Secrets Manager), harmonize frequências diferentes (diária vs mensal) em PySpark/Delta Lake e entregue análises quantitativas no Power BI.',
      architecture: [
        { stage: 'Secret Mgmt', label: 'Databricks Secret Scopes / AWS Secrets Manager' },
        { stage: 'Multi-API', label: 'brapi (B3) + Finnhub/AlphaVantage + FRED (Fed) + CoinMarketCap' },
        { stage: 'Lakehouse', label: 'PySpark + Delta Lake (alinhamento calendário + asof/ffill)' },
        { stage: 'Consumo BI', label: 'Databricks SQL → Dashboard Quantitativo no Power BI' }
      ],
      stack: ['Databricks', 'PySpark', 'Delta Lake', 'Databricks Workflows', 'Secrets Manager', 'Requests', 'Power BI'],
      steps: [
        'Configure todas as chaves de API com segurança fora do código (Databricks Secret Scopes ou AWS Secrets Manager / .env).',
        'Construa coletores idempotentes com controle de cota diária para brapi (B3), Finnhub/Alpha Vantage (EUA), FRED (taxa de juros e CPI) e CoinMarketCap.',
        'Na camada Silver em PySpark, alinhe diferentes calendários (feriados EUA vs Brasil vs cripto 24/7) usando forward-fill controlado.',
        'Na Gold, calcule matriz de correlação móvel (90 dias), retorno ajustado ao risco (Sharpe simplificado) e conecte no Power BI.'
      ],
      dataQuality: [
        'Auditoria de cota consumida por API + fallback automático caso uma fonte atinja limite diário.',
        'Validação de continuidade temporal e checagem de splits/outliers extremos.'
      ],
      portfolioDeliverables: [
        'Lakehouse financeiro nível sênior com gestão profissional de múltiplos segredos + Power BI.'
      ]
    },
    {
      id: 'key-adv-newsapi-guardian-geo-cloud',
      title: 'Pipeline de Mídia, NLP & Geo em Nuvem: NewsAPI + Guardian + Geoapify → AWS S3 & Databricks',
      sourceType: 'hybrid',
      themeId: 'marketing',
      apiIds: ['newsapi', 'guardian', 'geoapify', 'rawg'],
      level: 'Avançado',
      tier: 'Prático',
      cloudOrPlatform: true,
      duration: '2 semanas',
      impact: 'Dados não-estruturados + Nuvem + API Keys',
      businessProblem: 'Combine texto jornalístico real (NewsAPI e The Guardian com API Keys) + enriquecimento geoespacial (Geoapify) + performance de campanhas (CSV Marketing) em um pipeline na nuvem (AWS S3 + Databricks + Airflow) para cruzar sentimento de notícias com conversão de mídia.',
      architecture: [
        { stage: 'Orquestração', label: 'Apache Airflow (Docker) gerenciando múltiplas API Keys' },
        { stage: 'AWS S3', label: 'Landing Bronze: NewsAPI + Guardian + Geoapify + CSV Marketing' },
        { stage: 'Databricks NLP', label: 'PySpark: limpeza textual, extração de tópicos e sentimento' },
        { stage: 'Gold Delta', label: 'Correlação sentimento diário da mídia × CTR/ROAS das campanhas' }
      ],
      stack: ['Apache Airflow', 'AWS S3', 'Databricks', 'PySpark', 'Delta Lake', 'Python NLP', 'Docker'],
      steps: [
        'Gere o CSV de Marketing (25.000 linhas) e configure NewsAPI, The Guardian e Geoapify API Keys no Airflow Connections / AWS Secrets.',
        'Ingira artigos diários sobre economia/tecnologia na NewsAPI e The Guardian gravando JSON no Amazon S3.',
        'No Databricks, aplique limpeza de texto e classificação de sentimento (positivo/neutro/negativo) por data em PySpark.',
        'Cruze o índice diário de sentimento da mídia com o CTR e ROAS do CSV de Marketing na tabela Delta Gold.'
      ],
      dataQuality: [
        'Deduplicação de notícias repetidas por hash da URL/título normalizado.',
        'Preservação do texto bruto no S3 para permitir reprocessar com novos modelos NLP no futuro.'
      ],
      portfolioDeliverables: [
        'Pipeline combinando dados tabulares + texto não estruturado (NLP) + múltiplas API Keys na nuvem.'
      ],
      recommendedCsvPreset: { themeId: 'marketing', rows: 25000, mode: 'single', messiness: 'realistic' }
    }
  ];

  if (DF.projectsData) {
    // Mark all previous APIs explicitly as requiresKey: false (except nasa_neo / github note)
    DF.projectsData.apis.forEach((a) => {
      if (a.requiresKey === undefined) {
        a.requiresKey = false;
      }
    });
    DF.projectsData.apis.push(...API_KEY_APIS);
    DF.projectsData.projects.push(...API_KEY_PROJECTS);
  }
})(window.DataForge);
