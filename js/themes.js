/* ============================================================================
 * DataForge Studio — 10 Complete CSV Themes + Relational Generators + Exercises
 * ============================================================================ */
window.DataForge = window.DataForge || {};

(function (DF) {
  'use strict';

  const U = DF.utils;

  function buildColumnDef(name, dtype, desc, role) {
    return { name, dtype, desc, role: role || 'normal' };
    // role: 'id' | 'date' | 'datetime' | 'numeric' | 'money' | 'category' | 'text' | 'bool' | 'email' | 'tags'
  }

  const THEMES = [
    // -------------------------------------------------------------------------
    // 1. E-COMMERCE & VENDAS ONLINE
    // -------------------------------------------------------------------------
    {
      id: 'ecommerce',
      name: 'E-commerce & Vendas Online',
      shortName: 'E-commerce',
      icon: 'cart',
      accent: '#0d9488',
      badge: 'Mais Popular',
      fileBase: 'ecommerce_vendas',
      summary: 'Pedidos, produtos, clientes, descontos, frete, canal de venda e avaliações para praticar KPIs comerciais, ticket médio, cohort e merge.',
      pandasSkills: ['groupby', 'pivot_table', 'pd.to_datetime', 'merge', 'str.split', 'receita líquida'],
      columns: [
        buildColumnDef('pedido_id', 'object', 'Identificador único do pedido (ex: PED-00001)', 'id'),
        buildColumnDef('data_pedido', 'datetime64', 'Data da compra', 'date'),
        buildColumnDef('cliente_id', 'object', 'Chave do cliente', 'id'),
        buildColumnDef('nome_cliente', 'object', 'Nome completo do comprador', 'text'),
        buildColumnDef('cidade', 'object', 'Cidade de entrega', 'category'),
        buildColumnDef('uf', 'object', 'Sigla do estado (UF)', 'category'),
        buildColumnDef('regiao', 'object', 'Macrorregião do Brasil', 'category'),
        buildColumnDef('categoria', 'object', 'Categoria do produto', 'category'),
        buildColumnDef('produto', 'object', 'Nome do item adquirido', 'text'),
        buildColumnDef('quantidade', 'int64', 'Unidades compradas no pedido', 'numeric'),
        buildColumnDef('preco_unitario', 'float64', 'Preço unitário em reais (R$)', 'money'),
        buildColumnDef('desconto_pct', 'float64', 'Percentual de desconto aplicado (0 a 30%)', 'numeric'),
        buildColumnDef('frete', 'float64', 'Valor do frete em reais (R$)', 'money'),
        buildColumnDef('valor_total', 'float64', 'Total líquido do pedido com desconto e frete', 'money'),
        buildColumnDef('metodo_pagamento', 'object', 'Meio de pagamento (PIX, Cartão, Boleto)', 'category'),
        buildColumnDef('canal_venda', 'object', 'Canal de origem da venda', 'category'),
        buildColumnDef('status_pedido', 'object', 'Situação atual do pedido', 'category'),
        buildColumnDef('avaliacao_estrelas', 'float64', 'Nota do cliente de 1 a 5 (pode ser nula se cancelado)', 'numeric'),
        buildColumnDef('tags_pedido', 'object', 'Etiquetas separadas por | para praticar str.split/explode', 'tags')
      ],
      generate(rng, opts) {
        const catalog = [
          { cat: 'Eletrônicos', name: 'Fone Bluetooth ANC', min: 189, max: 499 },
          { cat: 'Eletrônicos', name: 'Smartwatch Fitness Pro', min: 349, max: 980 },
          { cat: 'Eletrônicos', name: 'Teclado Mecânico RGB', min: 229, max: 620 },
          { cat: 'Eletrônicos', name: 'Monitor 27" IPS 144Hz', min: 1099, max: 2150 },
          { cat: 'Casa & Cozinha', name: 'Air Fryer 5.5L Digital', min: 320, max: 690 },
          { cat: 'Casa & Cozinha', name: 'Cafeteira Espresso Automática', min: 450, max: 1490 },
          { cat: 'Casa & Cozinha', name: 'Aspirador Robô Smart', min: 699, max: 1850 },
          { cat: 'Moda', name: 'Tênis Running Amortecimento', min: 249, max: 680 },
          { cat: 'Moda', name: 'Jaqueta Corta-Vento Impermeável', min: 159, max: 390 },
          { cat: 'Moda', name: 'Mochila Executiva Notebook', min: 139, max: 340 },
          { cat: 'Livros & Papelaria', name: 'Python para Análise de Dados', min: 89, max: 149 },
          { cat: 'Livros & Papelaria', name: 'Engenharia de Dados Moderna', min: 95, max: 165 },
          { cat: 'Livros & Papelaria', name: 'Kit Caderno Inteligente A5', min: 65, max: 130 },
          { cat: 'Esporte & Lazer', name: 'Bicicleta Ergômetro Dobrável', min: 790, max: 1590 },
          { cat: 'Esporte & Lazer', name: 'Kit Halteres Ajustáveis 20kg', min: 280, max: 590 },
          { cat: 'Beleza & Saúde', name: 'Sérum Facial Vitamina C', min: 59, max: 169 },
          { cat: 'Beleza & Saúde', name: 'Escova Secadora Cerâmica', min: 119, max: 279 }
        ];
        const payments = [
          { value: 'PIX', weight: 42 },
          { value: 'Cartão de Crédito', weight: 38 },
          { value: 'Boleto', weight: 10 },
          { value: 'Cartão de Débito', weight: 7 },
          { value: 'Carteira Digital', weight: 3 }
        ];
        const channels = [
          { value: 'App Mobile', weight: 40 },
          { value: 'Site Desktop', weight: 28 },
          { value: 'Marketplace', weight: 20 },
          { value: 'Social Commerce', weight: 12 }
        ];
        const statuses = [
          { value: 'Entregue', weight: 78 },
          { value: 'Em Trânsito', weight: 9 },
          { value: 'Processando', weight: 5 },
          { value: 'Cancelado', weight: 5 },
          { value: 'Devolvido', weight: 3 }
        ];
        const tagPool = ['prime', 'cupom', 'presente', 'recompra', 'frete_gratis', 'campanha_sazonal', 'mobile'];

        const nClients = Math.max(25, Math.min(2000, Math.floor(opts.rows * 0.35)));
        const clients = [];
        for (let i = 1; i <= nClients; i++) {
          const loc = U.pick(rng, U.CITIES_BR);
          const name = U.randomPersonName(rng);
          clients.push({
            cliente_id: 'CLI-' + U.padNum(i, 5),
            nome_cliente: name,
            email: U.makeEmail(name, i, U.pick(rng, U.EMAIL_DOMAINS)),
            cidade: loc.city,
            uf: loc.uf,
            regiao: loc.region,
            data_cadastro: U.formatDateISO(U.randDateBetween(rng, '2021-01-01', opts.dateStart)),
            segmento: U.pickWeighted(rng, [
              { value: 'Recorrente', weight: 45 },
              { value: 'Novo', weight: 35 },
              { value: 'VIP', weight: 20 }
            ])
          });
        }

        const products = catalog.map((p, idx) => ({
          produto_id: 'PRD-' + U.padNum(idx + 1, 3),
          categoria: p.cat,
          produto: p.name,
          preco_tabela: U.randFloat(rng, p.min, p.max, 2),
          custo_unitario: U.randFloat(rng, p.min * 0.45, p.min * 0.72, 2)
        }));

        const rows = [];
        const factPedidos = [];
        for (let i = 1; i <= opts.rows; i++) {
          const cli = U.pick(rng, clients);
          const prod = U.pick(rng, products);
          const dt = U.randDateBetween(rng, opts.dateStart, opts.dateEnd);
          const qty = U.pickWeighted(rng, [
            { value: 1, weight: 62 },
            { value: 2, weight: 22 },
            { value: 3, weight: 10 },
            { value: 4, weight: 4 },
            { value: 5, weight: 2 }
          ]);
          const unitPrice = Math.round(prod.preco_tabela * U.randFloat(rng, 0.94, 1.06, 3) * 100) / 100;
          const discount = U.pickWeighted(rng, [
            { value: 0, weight: 52 },
            { value: 5, weight: 16 },
            { value: 10, weight: 16 },
            { value: 15, weight: 10 },
            { value: 20, weight: 4 },
            { value: 30, weight: 2 }
          ]);
          const baseFreight = cli.regiao === 'Sudeste' ? 16.9 : cli.regiao === 'Sul' ? 22.5 : cli.regiao === 'Centro-Oeste' ? 27.9 : 34.9;
          const frete = unitPrice * qty > 350 && rng() < 0.65 ? 0 : Math.round((baseFreight + U.randFloat(rng, 0, 18, 2)) * 100) / 100;
          const total = Math.round((qty * unitPrice * (1 - discount / 100) + frete) * 100) / 100;
          const status = U.pickWeighted(rng, statuses);
          const rating = status === 'Cancelado'
            ? null
            : status === 'Devolvido'
              ? U.randInt(rng, 1, 2)
              : U.pickWeighted(rng, [
                  { value: 5, weight: 48 },
                  { value: 4, weight: 29 },
                  { value: 3, weight: 13 },
                  { value: 2, weight: 6 },
                  { value: 1, weight: 4 }
                ]);
          const t1 = U.pick(rng, tagPool);
          let t2 = U.pick(rng, tagPool);
          if (t2 === t1) t2 = frete === 0 ? 'frete_gratis' : 'padrao';
          const tags = rng() < 0.5 ? `${t1}|${t2}` : t1;
          const pedidoId = 'PED-' + U.padNum(i, 6);
          const pagamento = U.pickWeighted(rng, payments);
          const canal = U.pickWeighted(rng, channels);
          const dataPedido = U.formatDateISO(dt);

          rows.push({
            pedido_id: pedidoId,
            data_pedido: dataPedido,
            cliente_id: cli.cliente_id,
            nome_cliente: cli.nome_cliente,
            cidade: cli.cidade,
            uf: cli.uf,
            regiao: cli.regiao,
            categoria: prod.categoria,
            produto: prod.produto,
            quantidade: qty,
            preco_unitario: unitPrice,
            desconto_pct: discount,
            frete,
            valor_total: total,
            metodo_pagamento: pagamento,
            canal_venda: canal,
            status_pedido: status,
            avaliacao_estrelas: rating,
            tags_pedido: tags
          });

          factPedidos.push({
            pedido_id: pedidoId,
            data_pedido: dataPedido,
            cliente_id: cli.cliente_id,
            produto_id: prod.produto_id,
            quantidade: qty,
            preco_unitario: unitPrice,
            desconto_pct: discount,
            frete,
            valor_total: total,
            metodo_pagamento: pagamento,
            canal_venda: canal,
            status_pedido: status,
            avaliacao_estrelas: rating
          });
        }

        const relationalTables = [
          {
            name: 'pedidos',
            filename: 'pedidos.csv',
            description: 'Tabela fato com os pedidos e métricas financeiras (chaves estrangeiras: cliente_id, produto_id).',
            columns: [
              buildColumnDef('pedido_id', 'object', 'PK do pedido', 'id'),
              buildColumnDef('data_pedido', 'datetime64', 'Data da compra', 'date'),
              buildColumnDef('cliente_id', 'object', 'FK para clientes.csv', 'id'),
              buildColumnDef('produto_id', 'object', 'FK para produtos.csv', 'id'),
              buildColumnDef('quantidade', 'int64', 'Unidades compradas', 'numeric'),
              buildColumnDef('preco_unitario', 'float64', 'Preço cobrado', 'money'),
              buildColumnDef('desconto_pct', 'float64', 'Desconto %', 'numeric'),
              buildColumnDef('frete', 'float64', 'Frete em R$', 'money'),
              buildColumnDef('valor_total', 'float64', 'Valor final do pedido', 'money'),
              buildColumnDef('metodo_pagamento', 'object', 'Forma de pagamento', 'category'),
              buildColumnDef('canal_venda', 'object', 'Canal de aquisição', 'category'),
              buildColumnDef('status_pedido', 'object', 'Status atual', 'category'),
              buildColumnDef('avaliacao_estrelas', 'float64', 'Nota 1 a 5', 'numeric')
            ],
            rows: factPedidos
          },
          {
            name: 'clientes',
            filename: 'clientes.csv',
            description: 'Dimensão de clientes com localização e segmento.',
            columns: [
              buildColumnDef('cliente_id', 'object', 'PK do cliente', 'id'),
              buildColumnDef('nome_cliente', 'object', 'Nome completo', 'text'),
              buildColumnDef('email', 'object', 'E-mail de contato', 'email'),
              buildColumnDef('cidade', 'object', 'Cidade', 'category'),
              buildColumnDef('uf', 'object', 'Estado (UF)', 'category'),
              buildColumnDef('regiao', 'object', 'Região', 'category'),
              buildColumnDef('data_cadastro', 'datetime64', 'Data de entrada na base', 'date'),
              buildColumnDef('segmento', 'object', 'Segmento comercial', 'category')
            ],
            rows: clients
          },
          {
            name: 'produtos',
            filename: 'produtos.csv',
            description: 'Dimensão de catálogo com custo unitário para cálculo de margem.',
            columns: [
              buildColumnDef('produto_id', 'object', 'PK do produto', 'id'),
              buildColumnDef('categoria', 'object', 'Categoria', 'category'),
              buildColumnDef('produto', 'object', 'Nome do item', 'text'),
              buildColumnDef('preco_tabela', 'float64', 'Preço padrão', 'money'),
              buildColumnDef('custo_unitario', 'float64', 'Custo unitário (para margem)', 'money')
            ],
            rows: products
          }
        ];

        return { rows, relationalTables };
      },
      exercises: [
        {
          level: 'Iniciante',
          title: 'Faturamento e Ticket Médio por Categoria',
          prompt: 'Filtre apenas pedidos com status "Entregue" e calcule o faturamento total, quantidade de pedidos e ticket médio por categoria, ordenando do maior faturamento para o menor.',
          hint: 'Use df[df["status_pedido"] == "Entregue"].groupby("categoria")["valor_total"].agg(["sum", "count", "mean"]).',
          solution: `entregues = df[df['status_pedido'] == 'Entregue']\nresumo_cat = (\n    entregues.groupby('categoria', as_index=False)\n    .agg(\n        faturamento=('valor_total', 'sum'),\n        pedidos=('pedido_id', 'count'),\n        ticket_medio=('valor_total', 'mean')\n    )\n    .sort_values('faturamento', ascending=False)\n)\nprint(resumo_cat)`
        },
        {
          level: 'Iniciante',
          title: 'Ranking de Estados (UF) com Maior Volume',
          prompt: 'Descubra os 5 estados (UF) com maior valor vendido e qual o percentual de participação de cada um sobre a receita total.',
          hint: 'Some valor_total por uf e divida pela soma geral multiplicando por 100.',
          solution: `por_uf = df.groupby('uf')['valor_total'].sum().sort_values(ascending=False)\npct_uf = (por_uf / por_uf.sum() * 100).round(2)\nprint(pd.DataFrame({'receita': por_uf, 'participacao_pct': pct_uf}).head(5))`
        },
        {
          level: 'Intermediário',
          title: 'Série Temporal Mensal e Crescimento MoM%',
          prompt: 'Converta data_pedido para datetime, agrupe o faturamento por mês (YYYY-MM) e crie uma coluna crescimento_mom_pct com a variação percentual mês a mês.',
          hint: 'Use pd.to_datetime, dt.to_period("M") e .pct_change() * 100.',
          solution: `df['data_pedido'] = pd.to_datetime(df['data_pedido'], errors='coerce')\nmensal = (\n    df.assign(mes=df['data_pedido'].dt.to_period('M'))\n    .groupby('mes')['valor_total'].sum()\n    .to_frame('receita')\n)\nmensal['crescimento_mom_pct'] = mensal['receita'].pct_change().mul(100).round(2)\nprint(mensal)`
        },
        {
          level: 'Intermediário',
          title: 'Tabela Dinâmica: Canal de Venda × Pagamento',
          prompt: 'Monte uma pivot_table mostrando o valor total vendido com canal_venda nas linhas e metodo_pagamento nas colunas, preenchendo ausências com 0.',
          hint: 'Use pd.pivot_table(..., values="valor_total", index="canal_venda", columns="metodo_pagamento", aggfunc="sum", fill_value=0).',
          solution: `tabela = pd.pivot_table(\n    df, values='valor_total', index='canal_venda',\n    columns='metodo_pagamento', aggfunc='sum', fill_value=0\n).round(2)\nprint(tabela)`
        },
        {
          level: 'Avançado',
          title: 'Explodir Tags e Analisar Impacto de Cupons',
          prompt: 'Separe a coluna tags_pedido pelo delimitador "|" usando .str.split("|").explode() e descubra qual tag gera maior ticket médio.',
          hint: 'Crie um DataFrame expandido com assign(tag=df["tags_pedido"].str.split("|")).explode("tag").',
          solution: `tags_df = df.dropna(subset=['tags_pedido']).assign(\n    tag=lambda d: d['tags_pedido'].str.split('|')\n).explode('tag')\nprint(tags_df.groupby('tag')['valor_total'].agg(['count', 'mean']).sort_values('mean', ascending=False))`
        },
        {
          level: 'Avançado',
          title: 'Análise RFM (Recência, Frequência, Valor Monetário)',
          prompt: 'Calcule para cada cliente_id os dias desde a última compra (Recência), total de pedidos (Frequência) e gasto acumulado (Monetário).',
          hint: 'Defina data_ref = df["data_pedido"].max() + pd.Timedelta(days=1) e agregue por cliente_id.',
          solution: `df['data_pedido'] = pd.to_datetime(df['data_pedido'], errors='coerce')\ndata_ref = df['data_pedido'].max() + pd.Timedelta(days=1)\nrfm = df.groupby('cliente_id').agg(\n    recencia_dias=('data_pedido', lambda s: (data_ref - s.max()).days),\n    frequencia=('pedido_id', 'nunique'),\n    monetario=('valor_total', 'sum')\n).sort_values('monetario', ascending=False)\nprint(rfm.head(10))`
        }
      ]
    },

    // -------------------------------------------------------------------------
    // 2. RECURSOS HUMANOS & FOLHA (RH)
    // -------------------------------------------------------------------------
    {
      id: 'rh',
      name: 'Recursos Humanos & Folha',
      shortName: 'RH & Pessoas',
      icon: 'users',
      accent: '#6366f1',
      badge: 'People Analytics',
      fileBase: 'rh_colaboradores',
      summary: 'Colaboradores, cargos, senioridade, salários, bônus, turnover (admissão/demissão), regime híbrido/remoto e desempenho.',
      pandasSkills: ['turnover', 'faixas salariais', 'cut/qcut', 'datas nulas', 'correlação', 'boxplots'],
      columns: [
        buildColumnDef('funcionario_id', 'object', 'Matrícula única do colaborador', 'id'),
        buildColumnDef('nome', 'object', 'Nome completo', 'text'),
        buildColumnDef('email', 'object', 'E-mail corporativo', 'email'),
        buildColumnDef('departamento', 'object', 'Área organizacional', 'category'),
        buildColumnDef('cargo', 'object', 'Função exercida', 'category'),
        buildColumnDef('senioridade', 'object', 'Nível (Estagiário a Gerente)', 'category'),
        buildColumnDef('data_admissao', 'datetime64', 'Data de entrada na empresa', 'date'),
        buildColumnDef('data_demissao', 'datetime64', 'Data de saída (nula se ativo)', 'date'),
        buildColumnDef('salario_base', 'float64', 'Salário mensal bruto em R$', 'money'),
        buildColumnDef('bonus_anual', 'float64', 'Bônus anual em R$', 'money'),
        buildColumnDef('regime_trabalho', 'object', 'Remoto, Híbrido ou Presencial', 'category'),
        buildColumnDef('cidade_unidade', 'object', 'Cidade da unidade de lotação', 'category'),
        buildColumnDef('uf', 'object', 'Estado da unidade', 'category'),
        buildColumnDef('avaliacao_desempenho', 'float64', 'Nota anual de performance (1.0 a 5.0)', 'numeric'),
        buildColumnDef('horas_extras_mes', 'float64', 'Média mensal de horas extras', 'numeric'),
        buildColumnDef('nivel_satisfacao', 'int64', 'Pesquisa eNPS interna (1 a 10)', 'numeric'),
        buildColumnDef('ativo', 'bool', 'Se o colaborador continua na empresa', 'bool')
      ],
      generate(rng, opts) {
        const depts = [
          { id: 'DEP-01', name: 'Engenharia de Dados', roles: ['Engenheiro de Dados', 'Analytics Engineer', 'Arquiteto de Dados'], mult: 1.32 },
          { id: 'DEP-02', name: 'Tecnologia', roles: ['Desenvolvedor Backend', 'Desenvolvedor Frontend', 'Engenheiro DevOps', 'QA Engineer'], mult: 1.25 },
          { id: 'DEP-03', name: 'Produto & Design', roles: ['Product Manager', 'Product Designer', 'UX Researcher'], mult: 1.18 },
          { id: 'DEP-04', name: 'Comercial', roles: ['Executivo de Contas', 'SDR', 'Analista de Vendas'], mult: 0.96 },
          { id: 'DEP-05', name: 'Marketing', roles: ['Analista de Growth', 'Analista de Mídia', 'Especialista CRM'], mult: 0.98 },
          { id: 'DEP-06', name: 'Financeiro', roles: ['Analista Financeiro', 'Controller', 'Analista Fiscal'], mult: 1.05 },
          { id: 'DEP-07', name: 'Pessoas & Cultura', roles: ['Tech Recruiter', 'Business Partner', 'Analista de DHO'], mult: 0.94 },
          { id: 'DEP-08', name: 'Operações', roles: ['Analista de Operações', 'Coordenador Logístico', 'Analista de Suporte'], mult: 0.88 }
        ];
        const seniorities = [
          { level: 'Estagiário', min: 1900, max: 2800, weight: 8 },
          { level: 'Júnior', min: 3800, max: 5800, weight: 25 },
          { level: 'Pleno', min: 6500, max: 10200, weight: 34 },
          { level: 'Sênior', min: 11200, max: 16800, weight: 21 },
          { level: 'Especialista', min: 16500, max: 21500, weight: 7 },
          { level: 'Gerente', min: 17500, max: 25500, weight: 5 }
        ];
        const regimes = [
          { value: 'Híbrido', weight: 46 },
          { value: 'Remoto', weight: 36 },
          { value: 'Presencial', weight: 18 }
        ];
        const hubs = U.CITIES_BR.slice(0, 8);

        const rows = [];
        const tblFuncionarios = [];
        const tblAvaliacoes = [];

        for (let i = 1; i <= opts.rows; i++) {
          const dept = U.pick(rng, depts);
          const sen = U.pickWeighted(rng, seniorities.map((s) => ({ value: s, weight: s.weight })));
          const role = U.pick(rng, dept.roles);
          const name = U.randomPersonName(rng);
          const id = 'FUNC-' + U.padNum(i, 5);
          const email = U.makeEmail(name, i, 'corporacao.com.br');
          const loc = U.pick(rng, hubs);
          const adm = U.randDateBetween(rng, '2019-01-10', opts.dateEnd);
          const isActive = rng() > 0.19;
          let demStr = null;
          if (!isActive) {
            const maxEnd = new Date(opts.dateEnd + 'T00:00:00');
            const minDem = U.addDays(adm, 45);
            const demDate = minDem < maxEnd
              ? new Date(minDem.getTime() + rng() * (maxEnd.getTime() - minDem.getTime()))
              : U.addDays(adm, 60);
            demStr = U.formatDateISO(demDate);
          }
          const baseSal = Math.round(U.randFloat(rng, sen.min, sen.max, 0) * dept.mult / 50) * 50;
          const perf = Math.min(5, Math.max(1.2, Math.round(U.randNormal(rng, 3.85, 0.72) * 10) / 10));
          const bonusMult = sen.level === 'Estagiário' ? 0 : perf >= 4.2 ? U.randFloat(rng, 1.5, 3.0, 2) : perf >= 3.2 ? U.randFloat(rng, 0.5, 1.4, 2) : 0;
          const bonus = Math.round(baseSal * bonusMult);
          const horasExtras = Math.max(0, Math.round(U.randNormal(rng, isActive ? 6.5 : 13.5, 5.5) * 10) / 10);
          const sat = Math.min(10, Math.max(1, Math.round(U.randNormal(rng, isActive ? 7.8 : 4.6, 1.7))));
          const regime = U.pickWeighted(rng, regimes);

          rows.push({
            funcionario_id: id,
            nome: name,
            email,
            departamento: dept.name,
            cargo: role,
            senioridade: sen.level,
            data_admissao: U.formatDateISO(adm),
            data_demissao: demStr,
            salario_base: baseSal,
            bonus_anual: bonus,
            regime_trabalho: regime,
            cidade_unidade: loc.city,
            uf: loc.uf,
            avaliacao_desempenho: perf,
            horas_extras_mes: horasExtras,
            nivel_satisfacao: sat,
            ativo: isActive
          });

          tblFuncionarios.push({
            funcionario_id: id,
            nome: name,
            email,
            departamento_id: dept.id,
            cargo: role,
            senioridade: sen.level,
            data_admissao: U.formatDateISO(adm),
            data_demissao: demStr,
            salario_base: baseSal,
            regime_trabalho: regime,
            cidade_unidade: loc.city,
            uf: loc.uf,
            ativo: isActive
          });

          tblAvaliacoes.push({
            avaliacao_id: 'AVL-' + U.padNum(i, 5),
            funcionario_id: id,
            ciclo: '2025-S2',
            avaliacao_desempenho: perf,
            bonus_anual: bonus,
            horas_extras_mes: horasExtras,
            nivel_satisfacao: sat
          });
        }

        const tblDepartamentos = depts.map((d) => ({
          departamento_id: d.id,
          departamento: d.name,
          fator_salarial_mercado: d.mult,
          orcamento_anual_k: U.randInt(rng, 850, 4200)
        }));

        const relationalTables = [
          {
            name: 'funcionarios',
            filename: 'funcionarios.csv',
            description: 'Cadastro principal de colaboradores (FK: departamento_id).',
            columns: [
              buildColumnDef('funcionario_id', 'object', 'PK colaborador', 'id'),
              buildColumnDef('nome', 'object', 'Nome completo', 'text'),
              buildColumnDef('email', 'object', 'E-mail corporativo', 'email'),
              buildColumnDef('departamento_id', 'object', 'FK departamento', 'id'),
              buildColumnDef('cargo', 'object', 'Cargo', 'category'),
              buildColumnDef('senioridade', 'object', 'Senioridade', 'category'),
              buildColumnDef('data_admissao', 'datetime64', 'Admissão', 'date'),
              buildColumnDef('data_demissao', 'datetime64', 'Demissão (nulo se ativo)', 'date'),
              buildColumnDef('salario_base', 'float64', 'Salário mensal', 'money'),
              buildColumnDef('regime_trabalho', 'object', 'Modalidade', 'category'),
              buildColumnDef('cidade_unidade', 'object', 'Cidade', 'category'),
              buildColumnDef('uf', 'object', 'UF', 'category'),
              buildColumnDef('ativo', 'bool', 'Ativo na folha', 'bool')
            ],
            rows: tblFuncionarios
          },
          {
            name: 'departamentos',
            filename: 'departamentos.csv',
            description: 'Dimensão de departamentos e orçamento anual.',
            columns: [
              buildColumnDef('departamento_id', 'object', 'PK departamento', 'id'),
              buildColumnDef('departamento', 'object', 'Nome da área', 'category'),
              buildColumnDef('fator_salarial_mercado', 'float64', 'Índice salarial de mercado', 'numeric'),
              buildColumnDef('orcamento_anual_k', 'int64', 'Orçamento anual (milhares R$)', 'numeric')
            ],
            rows: tblDepartamentos
          },
          {
            name: 'avaliacoes',
            filename: 'avaliacoes.csv',
            description: 'Ciclo de avaliação de performance, horas extras e eNPS.',
            columns: [
              buildColumnDef('avaliacao_id', 'object', 'PK avaliação', 'id'),
              buildColumnDef('funcionario_id', 'object', 'FK colaborador', 'id'),
              buildColumnDef('ciclo', 'object', 'Período de avaliação', 'category'),
              buildColumnDef('avaliacao_desempenho', 'float64', 'Nota 1 a 5', 'numeric'),
              buildColumnDef('bonus_anual', 'float64', 'Bônus recebido', 'money'),
              buildColumnDef('horas_extras_mes', 'float64', 'Média horas extras', 'numeric'),
              buildColumnDef('nivel_satisfacao', 'int64', 'Satisfação 1 a 10', 'numeric')
            ],
            rows: tblAvaliacoes
          }
        ];

        return { rows, relationalTables };
      },
      exercises: [
        {
          level: 'Iniciante',
          title: 'Folha Salarial e Salário Médio por Departamento',
          prompt: 'Considere apenas colaboradores ativos (ativo == True) e calcule a soma dos salários, média, mediana e headcount por departamento.',
          hint: 'Filtre df[df["ativo"] == True] e aplique groupby("departamento")["salario_base"].agg(...).',
          solution: `ativos = df[df['ativo'] == True]\nfolha = ativos.groupby('departamento')['salario_base'].agg(\n    headcount='count', folha_mensal='sum', media='mean', mediana='median'\n).round(2).sort_values('folha_mensal', ascending=False)\nprint(folha)`
        },
        {
          level: 'Intermediário',
          title: 'Taxa de Turnover por Departamento e Regime',
          prompt: 'Calcule o percentual de desligamento (onde ativo == False) para cada departamento e compare Remoto vs Híbrido vs Presencial.',
          hint: 'Como ativo é booleano, (~df["ativo"]).mean() * 100 já entrega o percentual de turnover!',
          solution: `turnover_dep = df.groupby('departamento')['ativo'].apply(lambda s: (1 - s.mean()) * 100).round(2)\nturnover_reg = df.groupby('regime_trabalho')['ativo'].apply(lambda s: (1 - s.mean()) * 100).round(2)\nprint("Turnover % por dept:\\n", turnover_dep.sort_values(ascending=False))\nprint("\\nTurnover % por regime:\\n", turnover_reg)`
        },
        {
          level: 'Intermediário',
          title: 'Faixas Salariais com pd.cut',
          prompt: 'Crie uma coluna faixa_salarial dividindo salario_base em: Até 4k, 4k–8k, 8k–15k e Acima de 15k, e conte quantos colaboradores há em cada faixa.',
          hint: 'Use pd.cut(df["salario_base"], bins=[0, 4000, 8000, 15000, float("inf")], labels=[...]).',
          solution: `bins = [0, 4000, 8000, 15000, float('inf')]\nlabels = ['Até 4k', '4k-8k', '8k-15k', 'Acima de 15k']\ndf['faixa_salarial'] = pd.cut(df['salario_base'], bins=bins, labels=labels)\nprint(df['faixa_salarial'].value_counts().sort_index())`
        },
        {
          level: 'Avançado',
          title: 'Sinais de Burnout: Horas Extras × Satisfação × Saída',
          prompt: 'Compare a média de horas_extras_mes e nivel_satisfacao entre ativos e desligados e calcule a matriz de correlação entre salário, desempenho, horas extras e satisfação.',
          hint: 'Use groupby("ativo")[...].mean() e df[[...]].corr().',
          solution: `print(df.groupby('ativo')[['horas_extras_mes', 'nivel_satisfacao', 'avaliacao_desempenho']].mean().round(2))\ncols = ['salario_base', 'bonus_anual', 'avaliacao_desempenho', 'horas_extras_mes', 'nivel_satisfacao']\nprint(df[cols].corr().round(3))`
        }
      ]
    },

    // -------------------------------------------------------------------------
    // 3. FINANÇAS PESSOAIS & TRANSAÇÕES BANCÁRIAS
    // -------------------------------------------------------------------------
    {
      id: 'financas',
      name: 'Finanças & Transações Bancárias',
      shortName: 'Finanças',
      icon: 'wallet',
      accent: '#10b981',
      badge: 'Detecção de Fraude',
      fileBase: 'financas_transacoes',
      summary: 'Extratos bancários, débitos/créditos, parcelamentos, saldo acumulado, categorias de gasto e flag de suspeita de fraude.',
      pandasSkills: ['datetime/hora', 'cumsum', 'rolling', 'anomalias', 'desbalanceamento', 'resampling'],
      columns: [
        buildColumnDef('transacao_id', 'object', 'ID único da transação bancária', 'id'),
        buildColumnDef('data_hora', 'datetime64', 'Data e hora exata da movimentação', 'datetime'),
        buildColumnDef('conta_id', 'object', 'Identificador da conta bancária', 'id'),
        buildColumnDef('titular', 'object', 'Nome do titular da conta', 'text'),
        buildColumnDef('tipo_transacao', 'object', 'Débito ou Crédito', 'category'),
        buildColumnDef('categoria_gasto', 'object', 'Categoria financeira', 'category'),
        buildColumnDef('estabelecimento', 'object', 'Comércio ou origem', 'text'),
        buildColumnDef('valor', 'float64', 'Valor movimentado (negativo em débitos)', 'money'),
        buildColumnDef('moeda', 'object', 'Moeda da transação (BRL, USD, EUR)', 'category'),
        buildColumnDef('forma_pagamento', 'object', 'PIX, Crédito, Débito, TED, Boleto', 'category'),
        buildColumnDef('parcelas', 'int64', 'Número de parcelas (1 para à vista)', 'numeric'),
        buildColumnDef('cidade', 'object', 'Cidade onde ocorreu a transação', 'category'),
        buildColumnDef('status', 'object', 'Aprovada, Pendente ou Estornada', 'category'),
        buildColumnDef('suspeita_fraude', 'bool', 'Indicador de operação atípica', 'bool')
      ],
      generate(rng, opts) {
        const debitCats = [
          { cat: 'Alimentação', merchants: ['Supermercado Pão Fresco', 'Restaurante Sabor Brasil', 'iFood Entrega', 'Padaria Central'], min: 22, max: 460 },
          { cat: 'Transporte', merchants: ['Uber Viagens', 'Posto Shell Centro', '99App', 'Estacionamento Park'], min: 15, max: 320 },
          { cat: 'Moradia', merchants: ['Imobiliária Horizonte', 'Enel Energia', 'Sabesp Saneamento', 'Condomínio Residencial'], min: 140, max: 2900 },
          { cat: 'Saúde', merchants: ['Drogasil Farmácia', 'Laboratório Fleury', 'Clínica Vida', 'Academia Smart'], min: 45, max: 780 },
          { cat: 'Lazer & Assinaturas', merchants: ['Netflix Brasil', 'Spotify', 'Cinema Cinemark', 'Steam Games'], min: 21, max: 360 },
          { cat: 'Compras Online', merchants: ['Amazon Brasil', 'Mercado Livre', 'Magazine Luiza', 'Shopee'], min: 49, max: 1850 },
          { cat: 'Educação', merchants: ['Alura Cursos', 'Udemy', 'Livraria Cultura', 'Mensalidade Faculdade'], min: 59, max: 1200 },
          { cat: 'Viagem', merchants: ['LATAM Airlines', 'Azul Linhas Aéreas', 'Booking.com', 'Airbnb'], min: 290, max: 4200 }
        ];
        const creditSources = [
          { cat: 'Salário', merchant: 'Folha Pagamento Empresa', min: 3800, max: 14500 },
          { cat: 'Freelance', merchant: 'Consultoria de Dados PJ', min: 900, max: 4500 },
          { cat: 'Dividendos', merchant: 'Corretora B3 Proventos', min: 85, max: 1400 },
          { cat: 'Cashback', merchant: 'Programa Pontos Banco', min: 15, max: 180 }
        ];

        const nAccounts = Math.max(12, Math.min(350, Math.floor(opts.rows * 0.08)));
        const accounts = [];
        for (let i = 1; i <= nAccounts; i++) {
          const loc = U.pick(rng, U.CITIES_BR);
          accounts.push({
            conta_id: 'CTA-' + U.padNum(i, 4),
            titular: U.randomPersonName(rng),
            tipo_conta: U.pick(rng, ['Corrente', 'Digital', 'Black', 'Universitária']),
            cidade_base: loc.city,
            uf: loc.uf,
            limite_credito: U.pick(rng, [2500, 5000, 8500, 15000, 30000])
          });
        }

        const rows = [];
        const txFact = [];
        for (let i = 1; i <= opts.rows; i++) {
          const acc = U.pick(rng, accounts);
          const dt = U.randDateBetween(rng, opts.dateStart, opts.dateEnd);
          dt.setHours(U.randInt(rng, 0, 23), U.randInt(rng, 0, 59), U.randInt(rng, 0, 59));
          const isCredit = rng() < 0.14;
          const isFraud = !isCredit && rng() < 0.025;
          let cat, merchant, rawVal, moeda, forma, parcelas, city;

          if (isCredit) {
            const c = U.pick(rng, creditSources);
            cat = c.cat;
            merchant = c.merchant;
            rawVal = U.randFloat(rng, c.min, c.max, 2);
            moeda = 'BRL';
            forma = c.cat === 'Salário' ? 'TED' : 'PIX';
            parcelas = 1;
            city = acc.cidade_base;
          } else {
            const d = U.pick(rng, debitCats);
            cat = d.cat;
            merchant = U.pick(rng, d.merchants);
            rawVal = isFraud
              ? -U.randFloat(rng, 2200, 9800, 2)
              : -U.randFloat(rng, d.min, d.max, 2);
            moeda = isFraud && rng() < 0.45 ? U.pick(rng, ['USD', 'EUR']) : (cat === 'Viagem' && rng() < 0.2 ? 'USD' : 'BRL');
            forma = U.pickWeighted(rng, [
              { value: 'Cartão de Crédito', weight: 46 },
              { value: 'PIX', weight: 32 },
              { value: 'Cartão de Débito', weight: 15 },
              { value: 'Boleto', weight: 7 }
            ]);
            parcelas = forma === 'Cartão de Crédito' && Math.abs(rawVal) > 250
              ? U.pick(rng, [1, 2, 3, 6, 10, 12])
              : 1;
            city = isFraud ? U.pick(rng, U.CITIES_BR).city : acc.cidade_base;
          }

          const status = isFraud && rng() < 0.6
            ? 'Estornada'
            : U.pickWeighted(rng, [
                { value: 'Aprovada', weight: 92 },
                { value: 'Pendente', weight: 5 },
                { value: 'Estornada', weight: 3 }
              ]);
          const txId = 'TRX-' + U.padNum(i, 7);
          const dtStr = U.formatDateTimeISO(dt);

          rows.push({
            transacao_id: txId,
            data_hora: dtStr,
            conta_id: acc.conta_id,
            titular: acc.titular,
            tipo_transacao: isCredit ? 'Crédito' : 'Débito',
            categoria_gasto: cat,
            estabelecimento: merchant,
            valor: rawVal,
            moeda,
            forma_pagamento: forma,
            parcelas,
            cidade: city,
            status,
            suspeita_fraude: isFraud
          });

          txFact.push({
            transacao_id: txId,
            data_hora: dtStr,
            conta_id: acc.conta_id,
            tipo_transacao: isCredit ? 'Crédito' : 'Débito',
            categoria_gasto: cat,
            estabelecimento: merchant,
            valor: rawVal,
            moeda,
            forma_pagamento: forma,
            parcelas,
            cidade: city,
            status,
            suspeita_fraude: isFraud
          });
        }

        const catDim = [...debitCats.map((d) => ({ categoria_gasto: d.cat, natureza: 'Despesa', essencial: ['Alimentação', 'Moradia', 'Saúde', 'Transporte'].includes(d.cat) })),
          ...creditSources.map((c) => ({ categoria_gasto: c.cat, natureza: 'Receita', essencial: true }))];

        return {
          rows,
          relationalTables: [
            {
              name: 'transacoes',
              filename: 'transacoes.csv',
              description: 'Fato de movimentações financeiras (FK: conta_id, categoria_gasto).',
              columns: [
                buildColumnDef('transacao_id', 'object', 'PK transação', 'id'),
                buildColumnDef('data_hora', 'datetime64', 'Timestamp', 'datetime'),
                buildColumnDef('conta_id', 'object', 'FK conta', 'id'),
                buildColumnDef('tipo_transacao', 'object', 'Crédito/Débito', 'category'),
                buildColumnDef('categoria_gasto', 'object', 'FK categoria', 'category'),
                buildColumnDef('estabelecimento', 'object', 'Comércio', 'text'),
                buildColumnDef('valor', 'float64', 'Valor (+/-)', 'money'),
                buildColumnDef('moeda', 'object', 'Moeda', 'category'),
                buildColumnDef('forma_pagamento', 'object', 'Meio', 'category'),
                buildColumnDef('parcelas', 'int64', 'Parcelas', 'numeric'),
                buildColumnDef('cidade', 'object', 'Cidade da compra', 'category'),
                buildColumnDef('status', 'object', 'Status', 'category'),
                buildColumnDef('suspeita_fraude', 'bool', 'Flag fraude', 'bool')
              ],
              rows: txFact
            },
            {
              name: 'contas',
              filename: 'contas.csv',
              description: 'Dimensão de contas bancárias e limites de crédito.',
              columns: [
                buildColumnDef('conta_id', 'object', 'PK conta', 'id'),
                buildColumnDef('titular', 'object', 'Nome do titular', 'text'),
                buildColumnDef('tipo_conta', 'object', 'Pacote da conta', 'category'),
                buildColumnDef('cidade_base', 'object', 'Cidade de residência', 'category'),
                buildColumnDef('uf', 'object', 'UF', 'category'),
                buildColumnDef('limite_credito', 'float64', 'Limite aprovado R$', 'money')
              ],
              rows: accounts
            },
            {
              name: 'categorias',
              filename: 'categorias.csv',
              description: 'Classificação de categorias em essenciais vs discricionárias.',
              columns: [
                buildColumnDef('categoria_gasto', 'object', 'PK categoria', 'category'),
                buildColumnDef('natureza', 'object', 'Receita ou Despesa', 'category'),
                buildColumnDef('essencial', 'bool', 'Gasto essencial', 'bool')
              ],
              rows: catDim
            }
          ]
        };
      },
      exercises: [
        {
          level: 'Iniciante',
          title: 'Fluxo de Caixa Mensal (Entradas vs Saídas)',
          prompt: 'Calcule o total de Créditos, o total de Débitos e o saldo líquido por mês, considerando apenas transações com status "Aprovada".',
          hint: 'Converta data_hora para datetime, filtre Aprovada e use pivot_table por mês e tipo_transacao.',
          solution: `df['data_hora'] = pd.to_datetime(df['data_hora'], errors='coerce')\naprov = df[df['status'] == 'Aprovada']\nfluxo = aprov.pivot_table(\n    index=aprov['data_hora'].dt.to_period('M'),\n    columns='tipo_transacao', values='valor', aggfunc='sum', fill_value=0\n)\nfluxo['saldo_liquido'] = fluxo.sum(axis=1)\nprint(fluxo.round(2))`
        },
        {
          level: 'Intermediário',
          title: 'Saldo Acumulado por Conta (cumsum)',
          prompt: 'Ordene as transações aprovadas por conta_id e data_hora e crie a coluna saldo_acumulado usando groupby().cumsum().',
          hint: 'Use sort_values(["conta_id", "data_hora"]) antes do groupby("conta_id")["valor"].cumsum().',
          solution: `df['data_hora'] = pd.to_datetime(df['data_hora'], errors='coerce')\nordenado = df[df['status'] == 'Aprovada'].sort_values(['conta_id', 'data_hora']).copy()\nordenado['saldo_acumulado'] = ordenado.groupby('conta_id')['valor'].cumsum()\nprint(ordenado[['conta_id', 'data_hora', 'valor', 'saldo_acumulado']].head(15))`
        },
        {
          level: 'Avançado',
          title: 'Perfil de Transações Suspeitas de Fraude',
          prompt: 'Compare o valor absoluto médio, o percentual de moeda estrangeira (moeda != "BRL") e a hora do dia entre transações normais e suspeita_fraude == True.',
          hint: 'Crie valor_abs = df["valor"].abs() e moeda_estrangeira = df["moeda"] != "BRL".',
          solution: `analise = df.assign(\n    valor_abs=df['valor'].abs(),\n    moeda_estrangeira=df['moeda'] != 'BRL'\n).groupby('suspeita_fraude').agg(\n    qtd=('transacao_id', 'count'),\n    valor_medio=('valor_abs', 'mean'),\n    pct_moeda_estrangeira=('moeda_estrangeira', lambda s: s.mean() * 100)\n).round(2)\nprint(analise)`
        }
      ]
    },

    // -------------------------------------------------------------------------
    // 4. SAÚDE & ATENDIMENTOS HOSPITALARES
    // -------------------------------------------------------------------------
    {
      id: 'saude',
      name: 'Saúde & Atendimentos Clínicos',
      shortName: 'Saúde',
      icon: 'heart',
      accent: '#e11d48',
      badge: 'Analytics Clínico',
      fileBase: 'saude_atendimentos',
      summary: 'Prontuários sintéticos com especialidades, tempo de espera, internação, faixa etária, convênios, custos hospitalares e NPS.',
      pandasSkills: ['timedelta', 'faixas etárias', 'custos', 'quantis/p95', 'filtros compostos'],
      columns: [
        buildColumnDef('atendimento_id', 'object', 'ID único do atendimento', 'id'),
        buildColumnDef('data_entrada', 'datetime64', 'Data/hora da triagem', 'datetime'),
        buildColumnDef('data_alta', 'datetime64', 'Data/hora da alta', 'datetime'),
        buildColumnDef('paciente_id', 'object', 'ID anonimizado do paciente', 'id'),
        buildColumnDef('idade', 'int64', 'Idade do paciente em anos', 'numeric'),
        buildColumnDef('sexo', 'object', 'F ou M', 'category'),
        buildColumnDef('cidade', 'object', 'Cidade da unidade hospitalar', 'category'),
        buildColumnDef('uf', 'object', 'UF da unidade', 'category'),
        buildColumnDef('especialidade', 'object', 'Especialidade médica', 'category'),
        buildColumnDef('tipo_atendimento', 'object', 'Pronto-Socorro, Ambulatorial ou Eletivo', 'category'),
        buildColumnDef('convenio', 'object', 'Operadora ou SUS/Particular', 'category'),
        buildColumnDef('grupo_diagnostico', 'object', 'Macrogrupo clínico (CID resumido)', 'category'),
        buildColumnDef('tempo_espera_min', 'int64', 'Minutos aguardando atendimento', 'numeric'),
        buildColumnDef('custo_atendimento', 'float64', 'Custo total estimado em R$', 'money'),
        buildColumnDef('internacao', 'bool', 'Se houve internação hospitalar', 'bool'),
        buildColumnDef('satisfacao_paciente', 'float64', 'Avaliação de 1 a 5', 'numeric')
      ],
      generate(rng, opts) {
        const specialties = [
          { name: 'Clínica Geral', diags: ['Infecção Respiratória', 'Gastroenterite', 'Cefaleia', 'Hipertensão'], cost: [180, 750] },
          { name: 'Ortopedia', diags: ['Fratura de Membro', 'Lombalgia Aguda', 'Entorse Articular'], cost: [320, 2900] },
          { name: 'Cardiologia', diags: ['Arritmia', 'Dor Torácica', 'Insuficiência Cardíaca'], cost: [450, 5800] },
          { name: 'Pediatria', diags: ['Virose Sazonal', 'Otite', 'Bronquiolite'], cost: [160, 920] },
          { name: 'Ginecologia', diags: ['Pré-Natal', 'Acompanhamento Preventivo', 'Distúrbio Hormonal'], cost: [220, 1400] },
          { name: 'Neurologia', diags: ['Enxaqueca Severa', 'Vertigem', 'Avaliação Neurológica'], cost: [390, 4100] }
        ];
        const convenios = [
          { value: 'SUS', weight: 32 },
          { value: 'Unimed', weight: 24 },
          { value: 'Bradesco Saúde', weight: 16 },
          { value: 'Amil', weight: 13 },
          { value: 'SulAmérica', weight: 9 },
          { value: 'Particular', weight: 6 }
        ];
        const tipos = [
          { value: 'Pronto-Socorro', weight: 52 },
          { value: 'Ambulatorial', weight: 34 },
          { value: 'Eletivo', weight: 14 }
        ];

        const nPatients = Math.max(30, Math.min(2000, Math.floor(opts.rows * 0.6)));
        const patients = [];
        for (let i = 1; i <= nPatients; i++) {
          const loc = U.pick(rng, U.CITIES_BR);
          patients.push({
            paciente_id: 'PAC-' + U.padNum(i, 5),
            idade: U.randInt(rng, 1, 89),
            sexo: rng() < 0.52 ? 'F' : 'M',
            cidade: loc.city,
            uf: loc.uf,
            convenio_padrao: U.pickWeighted(rng, convenios)
          });
        }

        const doctors = [];
        for (let i = 1; i <= 24; i++) {
          const sp = specialties[(i - 1) % specialties.length];
          doctors.push({
            medico_id: 'MED-' + U.padNum(i, 3),
            nome_medico: 'Dr(a). ' + U.randomPersonName(rng),
            especialidade: sp.name,
            crm_uf: U.pick(rng, ['SP', 'RJ', 'MG', 'PR', 'BA', 'RS'])
          });
        }

        const rows = [];
        const factAtend = [];
        for (let i = 1; i <= opts.rows; i++) {
          const pac = U.pick(rng, patients);
          const doc = pac.idade <= 14 && rng() < 0.7
            ? U.pick(rng, doctors.filter((d) => d.especialidade === 'Pediatria'))
            : U.pick(rng, doctors);
          const sp = specialties.find((s) => s.name === doc.especialidade);
          const tipo = U.pickWeighted(rng, tipos);
          const entrada = U.randDateBetween(rng, opts.dateStart, opts.dateEnd);
          entrada.setHours(U.randInt(rng, 0, 23), U.randInt(rng, 0, 59), 0);
          const internacao = tipo === 'Pronto-Socorro' ? rng() < 0.16 : tipo === 'Eletivo' ? rng() < 0.35 : rng() < 0.03;
          const durHoras = internacao ? U.randInt(rng, 24, 168) : U.randFloat(rng, 0.5, 4.5, 1);
          const alta = new Date(entrada.getTime() + durHoras * 3600000);
          const espera = Math.max(5, Math.round(U.randNormal(rng, tipo === 'Pronto-Socorro' ? 48 : 22, 19)));
          const baseCost = U.randFloat(rng, sp.cost[0], sp.cost[1], 2);
          const cost = Math.round((internacao ? baseCost * U.randFloat(rng, 2.4, 5.2, 2) : baseCost) * 100) / 100;
          const sat = Math.min(5, Math.max(1, Math.round((espera > 70 ? U.randNormal(rng, 3.1, 0.9) : U.randNormal(rng, 4.3, 0.7)) * 10) / 10));
          const diag = U.pick(rng, sp.diags);
          const atdId = 'ATD-' + U.padNum(i, 6);

          rows.push({
            atendimento_id: atdId,
            data_entrada: U.formatDateTimeISO(entrada),
            data_alta: U.formatDateTimeISO(alta),
            paciente_id: pac.paciente_id,
            idade: pac.idade,
            sexo: pac.sexo,
            cidade: pac.cidade,
            uf: pac.uf,
            especialidade: sp.name,
            tipo_atendimento: tipo,
            convenio: pac.convenio_padrao,
            grupo_diagnostico: diag,
            tempo_espera_min: espera,
            custo_atendimento: cost,
            internacao,
            satisfacao_paciente: sat
          });

          factAtend.push({
            atendimento_id: atdId,
            data_entrada: U.formatDateTimeISO(entrada),
            data_alta: U.formatDateTimeISO(alta),
            paciente_id: pac.paciente_id,
            medico_id: doc.medico_id,
            tipo_atendimento: tipo,
            convenio: pac.convenio_padrao,
            grupo_diagnostico: diag,
            tempo_espera_min: espera,
            custo_atendimento: cost,
            internacao,
            satisfacao_paciente: sat
          });
        }

        return {
          rows,
          relationalTables: [
            {
              name: 'atendimentos',
              filename: 'atendimentos.csv',
              description: 'Fato de atendimentos clínicos (FK: paciente_id, medico_id).',
              columns: [
                buildColumnDef('atendimento_id', 'object', 'PK atendimento', 'id'),
                buildColumnDef('data_entrada', 'datetime64', 'Entrada', 'datetime'),
                buildColumnDef('data_alta', 'datetime64', 'Alta', 'datetime'),
                buildColumnDef('paciente_id', 'object', 'FK paciente', 'id'),
                buildColumnDef('medico_id', 'object', 'FK médico', 'id'),
                buildColumnDef('tipo_atendimento', 'object', 'Tipo', 'category'),
                buildColumnDef('convenio', 'object', 'Convênio', 'category'),
                buildColumnDef('grupo_diagnostico', 'object', 'Diagnóstico', 'category'),
                buildColumnDef('tempo_espera_min', 'int64', 'Espera (min)', 'numeric'),
                buildColumnDef('custo_atendimento', 'float64', 'Custo R$', 'money'),
                buildColumnDef('internacao', 'bool', 'Internação', 'bool'),
                buildColumnDef('satisfacao_paciente', 'float64', 'Nota 1-5', 'numeric')
              ],
              rows: factAtend
            },
            {
              name: 'pacientes',
              filename: 'pacientes.csv',
              description: 'Dimensão demográfica anonimizada de pacientes.',
              columns: [
                buildColumnDef('paciente_id', 'object', 'PK paciente', 'id'),
                buildColumnDef('idade', 'int64', 'Idade', 'numeric'),
                buildColumnDef('sexo', 'object', 'Sexo', 'category'),
                buildColumnDef('cidade', 'object', 'Cidade', 'category'),
                buildColumnDef('uf', 'object', 'UF', 'category'),
                buildColumnDef('convenio_padrao', 'object', 'Convênio principal', 'category')
              ],
              rows: patients
            },
            {
              name: 'medicos',
              filename: 'medicos.csv',
              description: 'Dimensão de corpo clínico e especialidade.',
              columns: [
                buildColumnDef('medico_id', 'object', 'PK médico', 'id'),
                buildColumnDef('nome_medico', 'object', 'Nome', 'text'),
                buildColumnDef('especialidade', 'object', 'Especialidade', 'category'),
                buildColumnDef('crm_uf', 'object', 'UF do CRM', 'category')
              ],
              rows: doctors
            }
          ]
        };
      },
      exercises: [
        {
          level: 'Iniciante',
          title: 'Tempo Médio e Percentil 90 de Espera por Tipo',
          prompt: 'Calcule a média, mediana e o percentil 90 (p90) de tempo_espera_min para cada tipo_atendimento.',
          hint: 'Use groupby("tipo_atendimento")["tempo_espera_min"].agg(["mean", "median", lambda s: s.quantile(0.9)]).',
          solution: `resumo = df.groupby('tipo_atendimento')['tempo_espera_min'].agg(\n    media='mean', mediana='median', p90=lambda s: s.quantile(0.90)\n).round(1)\nprint(resumo)`
        },
        {
          level: 'Intermediário',
          title: 'Tempo de Permanência Hospitalar em Horas',
          prompt: 'Subtraia data_entrada de data_alta para calcular permanencia_horas e compare o tempo médio de casos com e sem internação.',
          hint: '(pd.to_datetime(df["data_alta"]) - pd.to_datetime(df["data_entrada"])).dt.total_seconds() / 3600.',
          solution: `df['data_entrada'] = pd.to_datetime(df['data_entrada'], errors='coerce')\ndf['data_alta'] = pd.to_datetime(df['data_alta'], errors='coerce')\ndf['permanencia_horas'] = (df['data_alta'] - df['data_entrada']).dt.total_seconds() / 3600\nprint(df.groupby('internacao')[['permanencia_horas', 'custo_atendimento']].mean().round(2))`
        },
        {
          level: 'Avançado',
          title: 'Taxa de Internação por Faixa Etária e Especialidade',
          prompt: 'Agrupe os pacientes em faixas etárias (0-14, 15-35, 36-59, 60+) e descubra qual combinação de faixa etária e especialidade possui maior taxa de internação.',
          hint: 'Crie faixa_etaria com pd.cut e faça groupby(["faixa_etaria", "especialidade"])["internacao"].mean().',
          solution: `df['faixa_etaria'] = pd.cut(df['idade'], bins=[-1, 14, 35, 59, 120], labels=['0-14', '15-35', '36-59', '60+'])\ntaxa = df.groupby(['faixa_etaria', 'especialidade'], observed=True)['internacao'].agg(\n    atendimentos='count', taxa_internacao_pct=lambda s: s.mean() * 100\n).round(2)\nprint(taxa.sort_values('taxa_internacao_pct', ascending=False).head(10))`
        }
      ]
    },

    // -------------------------------------------------------------------------
    // 5. LOGÍSTICA & ENTREGAS (SUPPLY CHAIN)
    // -------------------------------------------------------------------------
    {
      id: 'logistica',
      name: 'Logística & Supply Chain',
      shortName: 'Logística',
      icon: 'truck',
      accent: '#d97706',
      badge: 'SLA & Rotas',
      fileBase: 'logistica_entregas',
      summary: 'Coletas, prazos previstos vs realizados, transportadoras, distância em km, peso, frete, modais e indicadores de atraso (OTIF).',
      pandasSkills: ['SLA / OTIF', 'diferença de datas', 'custo por km', 'ranking transportadoras', 'joins'],
      columns: [
        buildColumnDef('envio_id', 'object', 'Código de rastreio do envio', 'id'),
        buildColumnDef('data_coleta', 'datetime64', 'Data de saída do CD', 'date'),
        buildColumnDef('previsao_entrega', 'datetime64', 'Prazo acordado (SLA)', 'date'),
        buildColumnDef('data_entrega_real', 'datetime64', 'Data efetiva da entrega', 'date'),
        buildColumnDef('transportadora', 'object', 'Parceiro logístico', 'category'),
        buildColumnDef('origem_uf', 'object', 'Estado do Centro de Distribuição', 'category'),
        buildColumnDef('destino_cidade', 'object', 'Cidade de destino', 'category'),
        buildColumnDef('destino_uf', 'object', 'Estado de destino', 'category'),
        buildColumnDef('distancia_km', 'int64', 'Distância estimada da rota em km', 'numeric'),
        buildColumnDef('peso_kg', 'float64', 'Peso bruto da carga em kg', 'numeric'),
        buildColumnDef('custo_frete', 'float64', 'Valor do frete pago à transportadora (R$)', 'money'),
        buildColumnDef('modal', 'object', 'Rodoviário, Aéreo ou Expresso Urbano', 'category'),
        buildColumnDef('status_entrega', 'object', 'Entregue, Em Trânsito ou Extraviado', 'category'),
        buildColumnDef('ocorrencia', 'object', 'Motivo de eventual atraso/avaria', 'category'),
        buildColumnDef('atrasado', 'bool', 'Se ultrapassou previsao_entrega', 'bool')
      ],
      generate(rng, opts) {
        const carriers = [
          { id: 'TRP-01', name: 'Rápido Sul Log', delayProb: 0.14, rateKm: 0.042 },
          { id: 'TRP-02', name: 'Brasil Express', delayProb: 0.21, rateKm: 0.036 },
          { id: 'TRP-03', name: 'VeloCargo Aéreo', delayProb: 0.09, rateKm: 0.068 },
          { id: 'TRP-04', name: 'TransNorte Rodoviário', delayProb: 0.27, rateKm: 0.031 },
          { id: 'TRP-05', name: 'EntregaJá Urbana', delayProb: 0.16, rateKm: 0.049 }
        ];
        const hubs = ['SP', 'MG', 'PR', 'PE', 'GO'];
        const issues = ['Chuva Intensa', 'Endereço Incompleto', 'Congestionamento Rodoviário', 'Avaria na Triagem', 'Destinatário Ausente'];

        const rows = [];
        const factEnvios = [];
        const routeSet = new Map();

        for (let i = 1; i <= opts.rows; i++) {
          const trp = U.pick(rng, carriers);
          const origem = U.pick(rng, hubs);
          const dest = U.pick(rng, U.CITIES_BR);
          const modal = trp.name.includes('Aéreo')
            ? 'Aéreo'
            : origem === dest.uf
              ? 'Expresso Urbano'
              : U.pickWeighted(rng, [{ value: 'Rodoviário', weight: 78 }, { value: 'Aéreo', weight: 22 }]);
          const dist = origem === dest.uf ? U.randInt(rng, 18, 260) : U.randInt(rng, 380, 3200);
          const peso = Math.round(Math.max(0.4, U.randNormal(rng, 9.5, 8.2)) * 100) / 100;
          const coleta = U.randDateBetween(rng, opts.dateStart, opts.dateEnd);
          const slaDays = modal === 'Aéreo' ? U.randInt(rng, 1, 3) : modal === 'Expresso Urbano' ? U.randInt(rng, 1, 2) : Math.max(2, Math.round(dist / 420) + U.randInt(rng, 1, 3));
          const prev = U.addDays(coleta, slaDays);
          const delayed = rng() < trp.delayProb;
          const realDays = delayed ? slaDays + U.randInt(rng, 1, 6) : Math.max(1, slaDays - U.randInt(rng, 0, 1));
          const real = U.addDays(coleta, realDays);
          const status = rng() < 0.02 ? 'Extraviado' : rng() < 0.06 ? 'Em Trânsito' : 'Entregue';
          const custo = Math.round((14 + dist * trp.rateKm + peso * 2.15) * (modal === 'Aéreo' ? 1.55 : 1) * 100) / 100;
          const ocorrencia = delayed || status === 'Extraviado' ? U.pick(rng, issues) : 'Sem Ocorrência';
          const envioId = 'ENV-' + U.padNum(i, 6);
          const rotaKey = `${origem}-${dest.uf}`;
          if (!routeSet.has(rotaKey)) {
            routeSet.set(rotaKey, {
              rota_id: 'RT-' + rotaKey,
              origem_uf: origem,
              destino_uf: dest.uf,
              distancia_media_km: dist,
              pedagio_estimado: Math.round(dist * 0.08 * 100) / 100
            });
          }

          rows.push({
            envio_id: envioId,
            data_coleta: U.formatDateISO(coleta),
            previsao_entrega: U.formatDateISO(prev),
            data_entrega_real: status === 'Entregue' ? U.formatDateISO(real) : null,
            transportadora: trp.name,
            origem_uf: origem,
            destino_cidade: dest.city,
            destino_uf: dest.uf,
            distancia_km: dist,
            peso_kg: peso,
            custo_frete: custo,
            modal,
            status_entrega: status,
            ocorrencia,
            atrasado: status === 'Entregue' ? delayed : false
          });

          factEnvios.push({
            envio_id: envioId,
            transportadora_id: trp.id,
            rota_id: 'RT-' + rotaKey,
            data_coleta: U.formatDateISO(coleta),
            previsao_entrega: U.formatDateISO(prev),
            data_entrega_real: status === 'Entregue' ? U.formatDateISO(real) : null,
            peso_kg: peso,
            custo_frete: custo,
            modal,
            status_entrega: status,
            ocorrencia,
            atrasado: status === 'Entregue' ? delayed : false
          });
        }

        return {
          rows,
          relationalTables: [
            {
              name: 'envios',
              filename: 'envios.csv',
              description: 'Fato de remessas e SLA (FK: transportadora_id, rota_id).',
              columns: [
                buildColumnDef('envio_id', 'object', 'PK envio', 'id'),
                buildColumnDef('transportadora_id', 'object', 'FK transportadora', 'id'),
                buildColumnDef('rota_id', 'object', 'FK rota', 'id'),
                buildColumnDef('data_coleta', 'datetime64', 'Coleta', 'date'),
                buildColumnDef('previsao_entrega', 'datetime64', 'Previsão SLA', 'date'),
                buildColumnDef('data_entrega_real', 'datetime64', 'Entrega real', 'date'),
                buildColumnDef('peso_kg', 'float64', 'Peso kg', 'numeric'),
                buildColumnDef('custo_frete', 'float64', 'Frete R$', 'money'),
                buildColumnDef('modal', 'object', 'Modal', 'category'),
                buildColumnDef('status_entrega', 'object', 'Status', 'category'),
                buildColumnDef('ocorrencia', 'object', 'Ocorrência', 'category'),
                buildColumnDef('atrasado', 'bool', 'Atrasado', 'bool')
              ],
              rows: factEnvios
            },
            {
              name: 'transportadoras',
              filename: 'transportadoras.csv',
              description: 'Dimensão de parceiros logísticos e tarifa base por km.',
              columns: [
                buildColumnDef('transportadora_id', 'object', 'PK transportadora', 'id'),
                buildColumnDef('transportadora', 'object', 'Nome fantasia', 'category'),
                buildColumnDef('tarifa_base_km', 'float64', 'Tarifa base R$/km', 'money')
              ],
              rows: carriers.map((c) => ({ transportadora_id: c.id, transportadora: c.name, tarifa_base_km: c.rateKm }))
            },
            {
              name: 'rotas',
              filename: 'rotas.csv',
              description: 'Dimensão de rotas interestaduais com distância e pedágio.',
              columns: [
                buildColumnDef('rota_id', 'object', 'PK rota', 'id'),
                buildColumnDef('origem_uf', 'object', 'UF origem', 'category'),
                buildColumnDef('destino_uf', 'object', 'UF destino', 'category'),
                buildColumnDef('distancia_media_km', 'int64', 'Distância km', 'numeric'),
                buildColumnDef('pedagio_estimado', 'float64', 'Pedágio R$', 'money')
              ],
              rows: Array.from(routeSet.values())
            }
          ]
        };
      },
      exercises: [
        {
          level: 'Iniciante',
          title: 'Ranking OTIF (Entregas no Prazo) por Transportadora',
          prompt: 'Para envios com status "Entregue", calcule o percentual de entregas no prazo (OTIF = 100 - % atrasado) e o frete médio de cada transportadora.',
          hint: 'Use (~s).mean() * 100 na coluna atrasado após agrupar por transportadora.',
          solution: `ent = df[df['status_entrega'] == 'Entregue']\nranking = ent.groupby('transportadora').agg(\n    entregas=('envio_id', 'count'),\n    otif_pct=('atrasado', lambda s: (1 - s.mean()) * 100),\n    frete_medio=('custo_frete', 'mean')\n).round(2).sort_values('otif_pct', ascending=False)\nprint(ranking)`
        },
        {
          level: 'Intermediário',
          title: 'Dias de Atraso e Custo por Quilômetro',
          prompt: 'Calcule dias_atraso = (data_entrega_real - previsao_entrega).dt.days e custo_por_km = custo_frete / distancia_km, resumindo por modal.',
          hint: 'Converta ambas as colunas de data com pd.to_datetime(..., errors="coerce").',
          solution: `for c in ['previsao_entrega', 'data_entrega_real']:\n    df[c] = pd.to_datetime(df[c], errors='coerce')\ndf['dias_atraso'] = (df['data_entrega_real'] - df['previsao_entrega']).dt.days\ndf['custo_por_km'] = df['custo_frete'] / df['distancia_km']\nprint(df.groupby('modal')[['dias_atraso', 'custo_por_km']].mean().round(3))`
        },
        {
          level: 'Avançado',
          title: 'Corredores Logísticos Críticos (Origem × Destino)',
          prompt: 'Agrupe por (origem_uf, destino_uf), filtre rotas com pelo menos 10 envios e encontre os 5 corredores com maior taxa de atraso e custo médio de frete.',
          hint: 'Use groupby(["origem_uf", "destino_uf"]).agg(...) seguido de .query("envios >= 10").',
          solution: `rotas = df.groupby(['origem_uf', 'destino_uf']).agg(\n    envios=('envio_id', 'count'),\n    taxa_atraso_pct=('atrasado', lambda s: s.mean() * 100),\n    frete_medio=('custo_frete', 'mean')\n).query('envios >= 10').round(2)\nprint(rotas.sort_values('taxa_atraso_pct', ascending=False).head(5))`
        }
      ]
    },

    // -------------------------------------------------------------------------
    // 6. STREAMING, FILMES & SÉRIES
    // -------------------------------------------------------------------------
    {
      id: 'streaming',
      name: 'Streaming, Filmes & Séries',
      shortName: 'Streaming',
      icon: 'play',
      accent: '#9333ea',
      badge: 'Engajamento',
      fileBase: 'streaming_visualizacoes',
      summary: 'Sessões de play, taxa de conclusão, planos de assinatura, catálogo por gênero, dispositivos e avaliações de usuários.',
      pandasSkills: ['retenção', 'taxa de conclusão', 'top N por grupo', 'horário de pico', 'rankings'],
      columns: [
        buildColumnDef('sessao_id', 'object', 'ID da sessão de reprodução', 'id'),
        buildColumnDef('data_visualizacao', 'datetime64', 'Data e hora do play', 'datetime'),
        buildColumnDef('usuario_id', 'object', 'ID do assinante', 'id'),
        buildColumnDef('plano_assinatura', 'object', 'Básico, Padrão ou Premium 4K', 'category'),
        buildColumnDef('titulo', 'object', 'Nome do filme ou série', 'text'),
        buildColumnDef('tipo_conteudo', 'object', 'Filme, Série ou Documentário', 'category'),
        buildColumnDef('genero_principal', 'object', 'Gênero principal do título', 'category'),
        buildColumnDef('ano_lancamento', 'int64', 'Ano de estreia', 'numeric'),
        buildColumnDef('duracao_min', 'int64', 'Duração total em minutos', 'numeric'),
        buildColumnDef('minutos_assistidos', 'int64', 'Minutos efetivamente assistidos', 'numeric'),
        buildColumnDef('concluido', 'bool', 'Se assistiu >= 85% do conteúdo', 'bool'),
        buildColumnDef('dispositivo', 'object', 'Smart TV, Mobile, Web, Console', 'category'),
        buildColumnDef('pais', 'object', 'País da sessão', 'category'),
        buildColumnDef('nota_usuario', 'float64', 'Nota atribuída de 1 a 5', 'numeric')
      ],
      generate(rng, opts) {
        const titles = [
          { id: 'TIT-01', title: 'Horizonte Quântico', type: 'Série', genre: 'Ficção Científica', year: 2025, dur: 52 },
          { id: 'TIT-02', title: 'Código de Silêncio', type: 'Filme', genre: 'Suspense', year: 2024, dur: 118 },
          { id: 'TIT-03', title: 'Amazônia Invisível', type: 'Documentário', genre: 'Natureza', year: 2025, dur: 74 },
          { id: 'TIT-04', title: 'Café com Caos', type: 'Série', genre: 'Comédia', year: 2023, dur: 32 },
          { id: 'TIT-05', title: 'O Último Algoritmo', type: 'Filme', genre: 'Ficção Científica', year: 2026, dur: 131 },
          { id: 'TIT-06', title: 'Sombra em Copacabana', type: 'Série', genre: 'Drama', year: 2024, dur: 48 },
          { id: 'TIT-07', title: 'Velocidade Máxima BR', type: 'Documentário', genre: 'Esportes', year: 2025, dur: 62 },
          { id: 'TIT-08', title: 'Noite de Neblina', type: 'Filme', genre: 'Terror', year: 2022, dur: 102 },
          { id: 'TIT-09', title: 'Startup em Chamas', type: 'Série', genre: 'Drama', year: 2026, dur: 55 },
          { id: 'TIT-10', title: 'Aventura nos Andes', type: 'Filme', genre: 'Ação', year: 2024, dur: 124 },
          { id: 'TIT-11', title: 'Culinária de Raiz', type: 'Série', genre: 'Documentário', year: 2023, dur: 42 },
          { id: 'TIT-12', title: 'Riso Solto Especial', type: 'Filme', genre: 'Comédia', year: 2025, dur: 86 }
        ];
        const plans = [
          { value: 'Básico com Anúncios', weight: 30 },
          { value: 'Padrão HD', weight: 45 },
          { value: 'Premium 4K', weight: 25 }
        ];
        const devices = [
          { value: 'Smart TV', weight: 44 },
          { value: 'Mobile', weight: 32 },
          { value: 'Navegador Web', weight: 16 },
          { value: 'Console', weight: 8 }
        ];
        const countries = [
          { value: 'Brasil', weight: 68 },
          { value: 'Portugal', weight: 10 },
          { value: 'México', weight: 8 },
          { value: 'Argentina', weight: 7 },
          { value: 'EUA', weight: 7 }
        ];

        const nUsers = Math.max(25, Math.min(1500, Math.floor(opts.rows * 0.28)));
        const users = [];
        for (let i = 1; i <= nUsers; i++) {
          users.push({
            usuario_id: 'USR-' + U.padNum(i, 5),
            plano_assinatura: U.pickWeighted(rng, plans),
            pais: U.pickWeighted(rng, countries),
            mensalidade_brl: U.pick(rng, [20.9, 39.9, 55.9]),
            data_assinatura: U.formatDateISO(U.randDateBetween(rng, '2022-01-01', opts.dateStart))
          });
        }

        const rows = [];
        const factViews = [];
        for (let i = 1; i <= opts.rows; i++) {
          const usr = U.pick(rng, users);
          const tit = U.pick(rng, titles);
          const dt = U.randDateBetween(rng, opts.dateStart, opts.dateEnd);
          const peakHour = rng() < 0.65 ? U.randInt(rng, 19, 23) : U.randInt(rng, 7, 18);
          dt.setHours(peakHour, U.randInt(rng, 0, 59), U.randInt(rng, 0, 59));
          const ratio = rng() < 0.62 ? U.randFloat(rng, 0.85, 1.0, 2) : U.randFloat(rng, 0.08, 0.84, 2);
          const watched = Math.max(2, Math.round(tit.dur * ratio));
          const done = watched / tit.dur >= 0.85;
          const nota = rng() < 0.35 ? null : Math.min(5, Math.max(1, Math.round(U.randNormal(rng, done ? 4.3 : 2.8, 0.8) * 10) / 10));
          const dev = U.pickWeighted(rng, devices);
          const sesId = 'SES-' + U.padNum(i, 6);

          rows.push({
            sessao_id: sesId,
            data_visualizacao: U.formatDateTimeISO(dt),
            usuario_id: usr.usuario_id,
            plano_assinatura: usr.plano_assinatura,
            titulo: tit.title,
            tipo_conteudo: tit.type,
            genero_principal: tit.genre,
            ano_lancamento: tit.year,
            duracao_min: tit.dur,
            minutos_assistidos: watched,
            concluido: done,
            dispositivo: dev,
            pais: usr.pais,
            nota_usuario: nota
          });

          factViews.push({
            sessao_id: sesId,
            data_visualizacao: U.formatDateTimeISO(dt),
            usuario_id: usr.usuario_id,
            titulo_id: tit.id,
            minutos_assistidos: watched,
            concluido: done,
            dispositivo: dev,
            nota_usuario: nota
          });
        }

        return {
          rows,
          relationalTables: [
            {
              name: 'visualizacoes',
              filename: 'visualizacoes.csv',
              description: 'Logs de reprodução (FK: usuario_id, titulo_id).',
              columns: [
                buildColumnDef('sessao_id', 'object', 'PK sessão', 'id'),
                buildColumnDef('data_visualizacao', 'datetime64', 'Timestamp play', 'datetime'),
                buildColumnDef('usuario_id', 'object', 'FK usuário', 'id'),
                buildColumnDef('titulo_id', 'object', 'FK catálogo', 'id'),
                buildColumnDef('minutos_assistidos', 'int64', 'Minutos assistidos', 'numeric'),
                buildColumnDef('concluido', 'bool', 'Concluído', 'bool'),
                buildColumnDef('dispositivo', 'object', 'Dispositivo', 'category'),
                buildColumnDef('nota_usuario', 'float64', 'Nota 1-5', 'numeric')
              ],
              rows: factViews
            },
            {
              name: 'catalogo',
              filename: 'catalogo.csv',
              description: 'Dimensão de filmes, séries e documentários.',
              columns: [
                buildColumnDef('titulo_id', 'object', 'PK título', 'id'),
                buildColumnDef('titulo', 'object', 'Nome', 'text'),
                buildColumnDef('tipo_conteudo', 'object', 'Tipo', 'category'),
                buildColumnDef('genero_principal', 'object', 'Gênero', 'category'),
                buildColumnDef('ano_lancamento', 'int64', 'Ano', 'numeric'),
                buildColumnDef('duracao_min', 'int64', 'Duração min', 'numeric')
              ],
              rows: titles.map((t) => ({ titulo_id: t.id, titulo: t.title, tipo_conteudo: t.type, genero_principal: t.genre, ano_lancamento: t.year, duracao_min: t.dur }))
            },
            {
              name: 'usuarios',
              filename: 'usuarios.csv',
              description: 'Dimensão de assinantes e planos.',
              columns: [
                buildColumnDef('usuario_id', 'object', 'PK usuário', 'id'),
                buildColumnDef('plano_assinatura', 'object', 'Plano', 'category'),
                buildColumnDef('pais', 'object', 'País', 'category'),
                buildColumnDef('mensalidade_brl', 'float64', 'Mensalidade R$', 'money'),
                buildColumnDef('data_assinatura', 'datetime64', 'Data de entrada', 'date')
              ],
              rows: users
            }
          ]
        };
      },
      exercises: [
        {
          level: 'Iniciante',
          title: 'Top 5 Títulos Mais Assistidos em Horas',
          prompt: 'Some minutos_assistidos por titulo, converta para horas e exiba os 5 títulos mais populares junto com a taxa de conclusão.',
          hint: 'Agrupe por titulo somando minutos_assistidos e tirando a média de concluido.',
          solution: `top = df.groupby('titulo').agg(\n    horas_assistidas=('minutos_assistidos', lambda s: s.sum() / 60),\n    taxa_conclusao_pct=('concluido', lambda s: s.mean() * 100),\n    nota_media=('nota_usuario', 'mean')\n).round(2).sort_values('horas_assistidas', ascending=False)\nprint(top.head(5))`
        },
        {
          level: 'Intermediário',
          title: 'Horários de Pico por Dispositivo',
          prompt: 'Extraia a hora da coluna data_visualizacao e monte uma tabela cruzada (crosstab) de hora × dispositivo para identificar quando o Mobile supera a Smart TV.',
          hint: 'Use pd.to_datetime(df["data_visualizacao"]).dt.hour e pd.crosstab.',
          solution: `hora = pd.to_datetime(df['data_visualizacao'], errors='coerce').dt.hour\nprint(pd.crosstab(hora, df['dispositivo']))`
        },
        {
          level: 'Avançado',
          title: 'Engajamento por Plano de Assinatura e Retenção de Título',
          prompt: 'Calcule para cada plano_assinatura a média de sessões por usuário único, minutos médios assistidos e percentual de conclusão.',
          hint: 'Divida sessao_id.count() por usuario_id.nunique() dentro do resumo por plano.',
          solution: `planos = df.groupby('plano_assinatura').agg(\n    sessoes=('sessao_id', 'count'),\n    usuarios=('usuario_id', 'nunique'),\n    min_medios=('minutos_assistidos', 'mean'),\n    conclusao_pct=('concluido', lambda s: s.mean() * 100)\n)\nplanos['sessoes_por_usuario'] = planos['sessoes'] / planos['usuarios']\nprint(planos.round(2))`
        }
      ]
    },

    // -------------------------------------------------------------------------
    // 7. ESPORTES & FUTEBOL
    // -------------------------------------------------------------------------
    {
      id: 'esportes',
      name: 'Esportes & Campeonato de Futebol',
      shortName: 'Esportes',
      icon: 'trophy',
      accent: '#16a34a',
      badge: 'Sports Analytics',
      fileBase: 'futebol_partidas',
      summary: 'Partidas de campeonato com placares, posse de bola, finalizações, cartões, público pagante, renda e tabela de classificação.',
      pandasSkills: ['np.select', 'classificação/pontos', 'melt/concat', 'correlação', 'agregação'],
      columns: [
        buildColumnDef('partida_id', 'object', 'ID único da partida', 'id'),
        buildColumnDef('data_partida', 'datetime64', 'Data do jogo', 'date'),
        buildColumnDef('temporada', 'int64', 'Ano da temporada', 'numeric'),
        buildColumnDef('rodada', 'int64', 'Número da rodada (1 a 38)', 'numeric'),
        buildColumnDef('time_mandante', 'object', 'Clube jogando em casa', 'category'),
        buildColumnDef('time_visitante', 'object', 'Clube visitante', 'category'),
        buildColumnDef('gols_mandante', 'int64', 'Gols marcados pelo mandante', 'numeric'),
        buildColumnDef('gols_visitante', 'int64', 'Gols marcados pelo visitante', 'numeric'),
        buildColumnDef('posse_bola_mandante_pct', 'float64', 'Posse de bola do mandante (%)', 'numeric'),
        buildColumnDef('finalizacoes_mandante', 'int64', 'Chutes do mandante', 'numeric'),
        buildColumnDef('finalizacoes_visitante', 'int64', 'Chutes do visitante', 'numeric'),
        buildColumnDef('cartoes_amarelos', 'int64', 'Total de amarelos no jogo', 'numeric'),
        buildColumnDef('cartoes_vermelhos', 'int64', 'Total de expulsões no jogo', 'numeric'),
        buildColumnDef('publico_pagante', 'int64', 'Torcedores pagantes no estádio', 'numeric'),
        buildColumnDef('renda_reais', 'float64', 'Bilheteria bruta em R$', 'money'),
        buildColumnDef('estadio', 'object', 'Nome do estádio mandante', 'category')
      ],
      generate(rng, opts) {
        const clubs = [
          { id: 'CLB-01', name: 'Atlético Paulista', uf: 'SP', stadium: 'Arena Paulista', strength: 1.25 },
          { id: 'CLB-02', name: 'Flamengo do Sul', uf: 'RJ', stadium: 'Estádio Guanabara', strength: 1.3 },
          { id: 'CLB-03', name: 'Cruzeiro Real', uf: 'MG', stadium: 'Mineirão Norte', strength: 1.15 },
          { id: 'CLB-04', name: 'Grêmio Pampa', uf: 'RS', stadium: 'Arena dos Pampas', strength: 1.18 },
          { id: 'CLB-05', name: 'Bahia Tricolor', uf: 'BA', stadium: 'Fonte do Sol', strength: 1.12 },
          { id: 'CLB-06', name: 'Fortaleza Leão', uf: 'CE', stadium: 'Castelão Arena', strength: 1.14 },
          { id: 'CLB-07', name: 'Curitiba Furacão', uf: 'PR', stadium: 'Arena Araucária', strength: 1.08 },
          { id: 'CLB-08', name: 'Recife Sportivo', uf: 'PE', stadium: 'Ilha Atlântica', strength: 0.96 },
          { id: 'CLB-09', name: 'Botafogo Estrela', uf: 'RJ', stadium: 'Estádio Engenho', strength: 1.22 },
          { id: 'CLB-10', name: 'Goiás Esmeralda', uf: 'GO', stadium: 'Serra Cerrado', strength: 0.92 },
          { id: 'CLB-11', name: 'Santos Litoral', uf: 'SP', stadium: 'Vila Oceânica', strength: 1.05 },
          { id: 'CLB-12', name: 'Internacional Serra', uf: 'RS', stadium: 'Beira Lago', strength: 1.16 }
        ];

        const goalDist = (mult) => {
          const r = rng() * mult;
          if (r < 0.28) return 0;
          if (r < 0.64) return 1;
          if (r < 0.88) return 2;
          if (r < 0.99) return 3;
          if (r < 1.12) return 4;
          return 5;
        };

        const rows = [];
        const factMatches = [];
        const scorers = [];

        for (let i = 1; i <= opts.rows; i++) {
          const home = U.pick(rng, clubs);
          let away = U.pick(rng, clubs);
          while (away.id === home.id) away = U.pick(rng, clubs);

          const dt = U.randDateBetween(rng, opts.dateStart, opts.dateEnd);
          const gm = goalDist(home.strength * 0.95);
          const gv = goalDist(away.strength * 0.78);
          const posse = Math.min(72, Math.max(32, Math.round((50 + (home.strength - away.strength) * 20 + U.randNormal(rng, 2, 7.5)) * 10) / 10));
          const finM = Math.max(gm + 2, Math.round(U.randNormal(rng, 13.5, 4.2)));
          const finV = Math.max(gv + 1, Math.round(U.randNormal(rng, 10.2, 3.8)));
          const amarelos = U.randInt(rng, 1, 9);
          const vermelhos = rng() < 0.18 ? U.randInt(rng, 1, 2) : 0;
          const publico = Math.round(Math.max(4500, U.randNormal(rng, 28000 * home.strength, 11000)));
          const ticket = U.randFloat(rng, 45, 95, 2);
          const renda = Math.round(publico * ticket * 100) / 100;
          const matchId = 'JOG-' + U.padNum(i, 5);
          const rodada = ((i - 1) % 38) + 1;

          rows.push({
            partida_id: matchId,
            data_partida: U.formatDateISO(dt),
            temporada: dt.getFullYear(),
            rodada,
            time_mandante: home.name,
            time_visitante: away.name,
            gols_mandante: gm,
            gols_visitante: gv,
            posse_bola_mandante_pct: posse,
            finalizacoes_mandante: finM,
            finalizacoes_visitante: finV,
            cartoes_amarelos: amarelos,
            cartoes_vermelhos: vermelhos,
            publico_pagante: publico,
            renda_reais: renda,
            estadio: home.stadium
          });

          factMatches.push({
            partida_id: matchId,
            data_partida: U.formatDateISO(dt),
            temporada: dt.getFullYear(),
            rodada,
            mandante_id: home.id,
            visitante_id: away.id,
            gols_mandante: gm,
            gols_visitante: gv,
            posse_bola_mandante_pct: posse,
            publico_pagante: publico,
            renda_reais: renda
          });

          if (gm + gv > 0 && scorers.length < opts.rows * 2) {
            scorers.push({
              evento_id: 'GOL-' + U.padNum(scorers.length + 1, 6),
              partida_id: matchId,
              clube_id: gm >= gv ? home.id : away.id,
              jogador: U.randomPersonName(rng),
              minuto: U.randInt(rng, 1, 95),
              tipo_gol: U.pick(rng, ['Jogada Trabalhada', 'Cabeça', 'Pênalti', 'Falta', 'Contra-Ataque'])
            });
          }
        }

        return {
          rows,
          relationalTables: [
            {
              name: 'partidas',
              filename: 'partidas.csv',
              description: 'Fato de jogos (FK: mandante_id, visitante_id).',
              columns: [
                buildColumnDef('partida_id', 'object', 'PK partida', 'id'),
                buildColumnDef('data_partida', 'datetime64', 'Data', 'date'),
                buildColumnDef('temporada', 'int64', 'Ano', 'numeric'),
                buildColumnDef('rodada', 'int64', 'Rodada', 'numeric'),
                buildColumnDef('mandante_id', 'object', 'FK clube casa', 'id'),
                buildColumnDef('visitante_id', 'object', 'FK clube fora', 'id'),
                buildColumnDef('gols_mandante', 'int64', 'Gols casa', 'numeric'),
                buildColumnDef('gols_visitante', 'int64', 'Gols fora', 'numeric'),
                buildColumnDef('posse_bola_mandante_pct', 'float64', 'Posse %', 'numeric'),
                buildColumnDef('publico_pagante', 'int64', 'Público', 'numeric'),
                buildColumnDef('renda_reais', 'float64', 'Renda R$', 'money')
              ],
              rows: factMatches
            },
            {
              name: 'clubes',
              filename: 'clubes.csv',
              description: 'Dimensão de clubes participantes e estádios.',
              columns: [
                buildColumnDef('clube_id', 'object', 'PK clube', 'id'),
                buildColumnDef('clube', 'object', 'Nome do clube', 'category'),
                buildColumnDef('uf', 'object', 'Estado', 'category'),
                buildColumnDef('estadio', 'object', 'Estádio sede', 'category')
              ],
              rows: clubs.map((c) => ({ clube_id: c.id, clube: c.name, uf: c.uf, estadio: c.stadium }))
            },
            {
              name: 'gols_destaque',
              filename: 'gols_destaque.csv',
              description: 'Eventos de gols por partida (FK: partida_id, clube_id).',
              columns: [
                buildColumnDef('evento_id', 'object', 'PK evento', 'id'),
                buildColumnDef('partida_id', 'object', 'FK partida', 'id'),
                buildColumnDef('clube_id', 'object', 'FK clube', 'id'),
                buildColumnDef('jogador', 'object', 'Autor do gol', 'text'),
                buildColumnDef('minuto', 'int64', 'Minuto do gol', 'numeric'),
                buildColumnDef('tipo_gol', 'object', 'Tipo da finalização', 'category')
              ],
              rows: scorers
            }
          ]
        };
      },
      exercises: [
        {
          level: 'Iniciante',
          title: 'Fator Casa: % de Vitórias do Mandante vs Visitante',
          prompt: 'Classifique cada jogo em "Mandante", "Empate" ou "Visitante" usando np.select (ou apply) e mostre a distribuição percentual.',
          hint: 'Compare gols_mandante > gols_visitante, == e <.',
          solution: `import numpy as np\nconds = [df['gols_mandante'] > df['gols_visitante'], df['gols_mandante'] < df['gols_visitante']]\ndf['resultado'] = np.select(conds, ['Mandante', 'Visitante'], default='Empate')\nprint((df['resultado'].value_counts(normalize=True) * 100).round(2))`
        },
        {
          level: 'Intermediário',
          title: 'Eficiência de Finalização e Ticket Médio de Bilheteria',
          prompt: 'Crie gols_por_chute = gols_mandante / finalizacoes_mandante e ingresso_medio = renda_reais / publico_pagante, agrupando por estádio.',
          hint: 'Evite divisão por zero usando .replace(0, np.nan) no denominador.',
          solution: `import numpy as np\ndf['efic_mandante'] = df['gols_mandante'] / df['finalizacoes_mandante'].replace(0, np.nan)\ndf['ingresso_medio'] = df['renda_reais'] / df['publico_pagante'].replace(0, np.nan)\nprint(df.groupby('estadio')[['publico_pagante', 'ingresso_medio', 'efic_mandante']].mean().round(2).sort_values('publico_pagante', ascending=False))`
        },
        {
          level: 'Avançado',
          title: 'Montar a Tabela de Classificação Completa',
          prompt: 'Some os pontos conquistados por cada time (3 vitória, 1 empate, 0 derrota) tanto como mandante quanto como visitante, incluindo saldo de gols.',
          hint: 'Crie dois DataFrames (visão mandante e visão visitante), concatene com pd.concat e agrupe por time.',
          solution: `m = pd.DataFrame({\n    'time': df['time_mandante'],\n    'gp': df['gols_mandante'], 'gc': df['gols_visitante'],\n    'pts': (df['gols_mandante'] > df['gols_visitante']) * 3 + (df['gols_mandante'] == df['gols_visitante']) * 1\n})\nv = pd.DataFrame({\n    'time': df['time_visitante'],\n    'gp': df['gols_visitante'], 'gc': df['gols_mandante'],\n    'pts': (df['gols_visitante'] > df['gols_mandante']) * 3 + (df['gols_mandante'] == df['gols_visitante']) * 1\n})\ntabela = pd.concat([m, v]).groupby('time').agg(jogos=('pts', 'count'), pontos=('pts', 'sum'), gp=('gp', 'sum'), gc=('gc', 'sum'))\ntabela['sg'] = tabela['gp'] - tabela['gc']\nprint(tabela.sort_values(['pontos', 'sg'], ascending=False))`
        }
      ]
    },

    // -------------------------------------------------------------------------
    // 8. EDUCAÇÃO & DESEMPENHO EAD
    // -------------------------------------------------------------------------
    {
      id: 'educacao',
      name: 'Educação & Plataforma EAD',
      shortName: 'Educação',
      icon: 'book',
      accent: '#2563eb',
      badge: 'EdTech',
      fileBase: 'educacao_desempenho',
      summary: 'Matrículas, notas parciais (P1, P2, Trabalho), média final, frequência, horas de estudo, bolsas e aprovação.',
      pandasSkills: ['média ponderada', 'regras condicionais', 'correlação', 'evasão', 'agregação'],
      columns: [
        buildColumnDef('matricula_id', 'object', 'ID único da matrícula', 'id'),
        buildColumnDef('aluno_id', 'object', 'ID do estudante', 'id'),
        buildColumnDef('nome_aluno', 'object', 'Nome do estudante', 'text'),
        buildColumnDef('curso', 'object', 'Trilha ou curso matriculado', 'category'),
        buildColumnDef('modulo', 'object', 'Módulo avaliado', 'category'),
        buildColumnDef('modalidade', 'object', 'EAD, Ao Vivo ou Híbrido', 'category'),
        buildColumnDef('data_inscricao', 'datetime64', 'Data da matrícula', 'date'),
        buildColumnDef('nota_p1', 'float64', 'Nota da Prova 1 (0 a 10)', 'numeric'),
        buildColumnDef('nota_p2', 'float64', 'Nota da Prova 2 (0 a 10)', 'numeric'),
        buildColumnDef('nota_trabalho', 'float64', 'Nota do Projeto Prático (0 a 10)', 'numeric'),
        buildColumnDef('media_final', 'float64', 'Média ponderada (0.3*P1 + 0.4*P2 + 0.3*Trab)', 'numeric'),
        buildColumnDef('frequencia_pct', 'float64', 'Percentual de presença/aulas assistidas', 'numeric'),
        buildColumnDef('horas_estudo_semana', 'float64', 'Horas semanais dedicadas na plataforma', 'numeric'),
        buildColumnDef('bolsista', 'bool', 'Se possui bolsa de estudos', 'bool'),
        buildColumnDef('situacao', 'object', 'Aprovado, Recuperação ou Reprovado', 'category'),
        buildColumnDef('uf', 'object', 'Estado do estudante', 'category')
      ],
      generate(rng, opts) {
        const courses = [
          { id: 'CRS-01', name: 'Engenharia de Dados', mods: ['Python & Pandas', 'SQL Avançado', 'Airflow & Orquestração', 'Spark & Lakehouse'] },
          { id: 'CRS-02', name: 'Ciência de Dados', mods: ['Estatística Aplicada', 'Machine Learning', 'Visualização de Dados', 'Feature Engineering'] },
          { id: 'CRS-03', name: 'Analytics Engineering', mods: ['Modelagem Dimensional', 'dbt Core', 'Qualidade de Dados', 'BI & Métricas'] },
          { id: 'CRS-04', name: 'Cloud & DevOps', mods: ['Docker & Containers', 'Terraform IaC', 'AWS para Dados', 'Monitoramento'] }
        ];
        const modalities = ['EAD Gravado', 'Ao Vivo Online', 'Híbrido'];

        const nStudents = Math.max(25, Math.min(1200, Math.floor(opts.rows * 0.45)));
        const students = [];
        for (let i = 1; i <= nStudents; i++) {
          const loc = U.pick(rng, U.CITIES_BR);
          const name = U.randomPersonName(rng);
          students.push({
            aluno_id: 'ALU-' + U.padNum(i, 5),
            nome_aluno: name,
            email: U.makeEmail(name, i, 'estudante.edu.br'),
            uf: loc.uf,
            bolsista: rng() < 0.28
          });
        }

        const rows = [];
        const factMat = [];
        for (let i = 1; i <= opts.rows; i++) {
          const alu = U.pick(rng, students);
          const crs = U.pick(rng, courses);
          const mod = U.pick(rng, crs.mods);
          const horas = Math.max(1, Math.round(U.randNormal(rng, 8.5, 4.0) * 10) / 10);
          const baseScore = Math.min(9.5, Math.max(2.5, 4.4 + horas * 0.36));
          const p1 = Math.min(10, Math.max(0, Math.round(U.randNormal(rng, baseScore, 1.4) * 10) / 10));
          const p2 = Math.min(10, Math.max(0, Math.round(U.randNormal(rng, baseScore + 0.2, 1.3) * 10) / 10));
          const trab = Math.min(10, Math.max(0, Math.round(U.randNormal(rng, baseScore + 0.6, 1.1) * 10) / 10));
          const media = Math.round((p1 * 0.3 + p2 * 0.4 + trab * 0.3) * 100) / 100;
          const freq = Math.min(100, Math.max(35, Math.round(U.randNormal(rng, 68 + horas * 2.4, 11) * 10) / 10));
          const sit = freq < 70 || media < 5 ? 'Reprovado' : media >= 7 ? 'Aprovado' : 'Recuperação';
          const dt = U.formatDateISO(U.randDateBetween(rng, opts.dateStart, opts.dateEnd));
          const matId = 'MAT-' + U.padNum(i, 6);
          const modal = U.pick(rng, modalities);

          rows.push({
            matricula_id: matId,
            aluno_id: alu.aluno_id,
            nome_aluno: alu.nome_aluno,
            curso: crs.name,
            modulo: mod,
            modalidade: modal,
            data_inscricao: dt,
            nota_p1: p1,
            nota_p2: p2,
            nota_trabalho: trab,
            media_final: media,
            frequencia_pct: freq,
            horas_estudo_semana: horas,
            bolsista: alu.bolsista,
            situacao: sit,
            uf: alu.uf
          });

          factMat.push({
            matricula_id: matId,
            aluno_id: alu.aluno_id,
            curso_id: crs.id,
            modulo: mod,
            modalidade: modal,
            data_inscricao: dt,
            nota_p1: p1,
            nota_p2: p2,
            nota_trabalho: trab,
            media_final: media,
            frequencia_pct: freq,
            horas_estudo_semana: horas,
            situacao: sit
          });
        }

        return {
          rows,
          relationalTables: [
            {
              name: 'matriculas',
              filename: 'matriculas.csv',
              description: 'Fato de desempenho acadêmico (FK: aluno_id, curso_id).',
              columns: [
                buildColumnDef('matricula_id', 'object', 'PK matrícula', 'id'),
                buildColumnDef('aluno_id', 'object', 'FK aluno', 'id'),
                buildColumnDef('curso_id', 'object', 'FK curso', 'id'),
                buildColumnDef('modulo', 'object', 'Módulo', 'category'),
                buildColumnDef('modalidade', 'object', 'Modalidade', 'category'),
                buildColumnDef('data_inscricao', 'datetime64', 'Inscrição', 'date'),
                buildColumnDef('nota_p1', 'float64', 'P1', 'numeric'),
                buildColumnDef('nota_p2', 'float64', 'P2', 'numeric'),
                buildColumnDef('nota_trabalho', 'float64', 'Trabalho', 'numeric'),
                buildColumnDef('media_final', 'float64', 'Média final', 'numeric'),
                buildColumnDef('frequencia_pct', 'float64', 'Frequência %', 'numeric'),
                buildColumnDef('horas_estudo_semana', 'float64', 'Horas/semana', 'numeric'),
                buildColumnDef('situacao', 'object', 'Situação', 'category')
              ],
              rows: factMat
            },
            {
              name: 'alunos',
              filename: 'alunos.csv',
              description: 'Dimensão de estudantes.',
              columns: [
                buildColumnDef('aluno_id', 'object', 'PK aluno', 'id'),
                buildColumnDef('nome_aluno', 'object', 'Nome', 'text'),
                buildColumnDef('email', 'object', 'E-mail', 'email'),
                buildColumnDef('uf', 'object', 'Estado', 'category'),
                buildColumnDef('bolsista', 'bool', 'Bolsista', 'bool')
              ],
              rows: students
            },
            {
              name: 'cursos',
              filename: 'cursos.csv',
              description: 'Dimensão de trilhas e carga horária.',
              columns: [
                buildColumnDef('curso_id', 'object', 'PK curso', 'id'),
                buildColumnDef('curso', 'object', 'Nome do curso', 'category'),
                buildColumnDef('carga_horaria_h', 'int64', 'Carga horária total', 'numeric')
              ],
              rows: courses.map((c) => ({ curso_id: c.id, curso: c.name, carga_horaria_h: U.randInt(rng, 80, 180) }))
            }
          ]
        };
      },
      exercises: [
        {
          level: 'Iniciante',
          title: 'Taxa de Aprovação por Curso e Módulo',
          prompt: 'Calcule a média final e o percentual de aprovados para cada curso e descubra qual módulo tem maior índice de reprovação.',
          hint: 'Crie uma coluna booleana aprovado = df["situacao"] == "Aprovado" e agrupe.',
          solution: `res = df.assign(aprovado=df['situacao'] == 'Aprovado').groupby(['curso', 'modulo']).agg(\n    alunos=('matricula_id', 'count'),\n    media=('media_final', 'mean'),\n    aprovacao_pct=('aprovado', lambda s: s.mean() * 100)\n).round(2)\nprint(res.sort_values('aprovacao_pct'))`
        },
        {
          level: 'Intermediário',
          title: 'Horas de Estudo × Nota Final',
          prompt: 'Verifique a correlação entre horas_estudo_semana, frequencia_pct e media_final e compare bolsistas vs não bolsistas.',
          hint: 'Use .corr() e groupby("bolsista")[...].mean().',
          solution: `print(df[['horas_estudo_semana', 'frequencia_pct', 'media_final']].corr().round(3))\nprint(df.groupby('bolsista')[['media_final', 'frequencia_pct', 'horas_estudo_semana']].mean().round(2))`
        },
        {
          level: 'Avançado',
          title: 'Auditoria da Média Ponderada e Risco de Evasão',
          prompt: 'Recalcule media_calc = 0.3*nota_p1 + 0.4*nota_p2 + 0.3*nota_trabalho, compare com media_final e identifique alunos com frequência < 75% e média < 6.',
          hint: 'Calcule diferenca = (df["media_final"] - media_calc).abs() para detectar inconsistências ou outliers.',
          solution: `df['media_calc'] = (df['nota_p1'] * 0.3 + df['nota_p2'] * 0.4 + df['nota_trabalho'] * 0.3).round(2)\nrisco = df[(df['frequencia_pct'] < 75) & (df['media_calc'] < 6)]\nprint(f"Alunos em risco crítico: {len(risco)} ({len(risco)/len(df)*100:.1f}%)")\nprint(risco[['aluno_id', 'curso', 'modulo', 'frequencia_pct', 'media_calc']].head(10))`
        }
      ]
    },

    // -------------------------------------------------------------------------
    // 9. IOT, CLIMA & SENSORES AMBIENTAIS
    // -------------------------------------------------------------------------
    {
      id: 'iot_clima',
      name: 'IoT, Clima & Sensores Ambientais',
      shortName: 'IoT & Clima',
      icon: 'cloud',
      accent: '#0284c7',
      badge: 'Séries Temporais',
      fileBase: 'iot_sensores_clima',
      summary: 'Telemetria contínua de estações meteorológicas: temperatura, umidade, pressão, vento, chuva, qualidade do ar (AQI) e bateria.',
      pandasSkills: ['resample', 'rolling mean', 'interpolate', 'anomalias de sensor', 'séries temporais'],
      columns: [
        buildColumnDef('leitura_id', 'object', 'ID sequencial da telemetria', 'id'),
        buildColumnDef('timestamp', 'datetime64', 'Data e hora da leitura do sensor', 'datetime'),
        buildColumnDef('sensor_id', 'object', 'Identificador do equipamento IoT', 'id'),
        buildColumnDef('estacao', 'object', 'Nome da estação meteorológica', 'category'),
        buildColumnDef('cidade', 'object', 'Município monitorado', 'category'),
        buildColumnDef('uf', 'object', 'UF da estação', 'category'),
        buildColumnDef('temperatura_c', 'float64', 'Temperatura ambiente em °C', 'numeric'),
        buildColumnDef('umidade_pct', 'float64', 'Umidade relativa do ar (%)', 'numeric'),
        buildColumnDef('pressao_hpa', 'float64', 'Pressão atmosférica (hPa)', 'numeric'),
        buildColumnDef('velocidade_vento_kmh', 'float64', 'Velocidade do vento (km/h)', 'numeric'),
        buildColumnDef('precipitacao_mm', 'float64', 'Volume de chuva na janela (mm)', 'numeric'),
        buildColumnDef('qualidade_ar_aqi', 'int64', 'Índice de qualidade do ar (0 a 300)', 'numeric'),
        buildColumnDef('bateria_sensor_pct', 'float64', 'Nível de bateria do sensor (%)', 'numeric'),
        buildColumnDef('status_sensor', 'object', 'OK, Bateria Baixa ou Calibração', 'category')
      ],
      generate(rng, opts) {
        const stations = U.CITIES_BR.slice(0, 10).map((c, idx) => ({
          sensor_id: 'SNS-' + U.padNum(idx + 1, 3),
          estacao: `Estação ${c.city} #${idx + 1}`,
          cidade: c.city,
          uf: c.uf,
          latitude: c.lat,
          longitude: c.lon,
          baseTemp: c.baseTemp
        }));

        const rawStartMs = new Date((opts.dateStart || '2024-01-01') + 'T00:00:00').getTime();
        const rawEndMs = new Date((opts.dateEnd || '2026-12-20') + 'T23:59:59').getTime();
        const startMs = Number.isFinite(rawStartMs) ? rawStartMs : new Date('2024-01-01T00:00:00').getTime();
        const endMs = Number.isFinite(rawEndMs) && rawEndMs > startMs ? rawEndMs : startMs + 86400000 * 365;
        const stepMs = Math.max(600000, Math.floor((endMs - startMs) / Math.max(1, opts.rows)));

        const rows = [];
        const factReadings = [];
        const alerts = [];

        for (let i = 1; i <= opts.rows; i++) {
          const st = stations[(i - 1) % stations.length];
          const ts = new Date(startMs + (i - 1) * stepMs + U.randInt(rng, 0, 300) * 1000);
          const hour = ts.getHours();
          const diurnal = Math.sin(((hour - 8) / 24) * 2 * Math.PI) * 4.2;
          const temp = Math.round((st.baseTemp + diurnal + U.randNormal(rng, 0, 2.2)) * 10) / 10;
          const rain = rng() < 0.22 ? U.randFloat(rng, 0.4, 34.0, 1) : 0;
          const umid = Math.min(100, Math.max(18, Math.round((rain > 0 ? U.randNormal(rng, 84, 7) : U.randNormal(rng, 60 - diurnal * 2, 12)) * 10) / 10));
          const press = Math.round(U.randNormal(rng, rain > 0 ? 1008 : 1015, 4.5) * 10) / 10;
          const vento = Math.max(0, Math.round(U.randNormal(rng, rain > 0 ? 24 : 12, 7.5) * 10) / 10);
          const aqi = Math.min(280, Math.max(12, Math.round(U.randNormal(rng, st.uf === 'SP' || st.uf === 'RJ' ? 78 : 44, 24))));
          const bat = Math.max(5, Math.min(100, Math.round((100 - ((i * 0.08) % 92) + U.randFloat(rng, -2, 2, 1)) * 10) / 10));
          const status = bat < 15 ? 'Bateria Baixa' : rng() < 0.03 ? 'Calibração' : 'OK';
          const leituraId = 'IOT-' + U.padNum(i, 7);
          const tsStr = U.formatDateTimeISO(ts);

          rows.push({
            leitura_id: leituraId,
            timestamp: tsStr,
            sensor_id: st.sensor_id,
            estacao: st.estacao,
            cidade: st.cidade,
            uf: st.uf,
            temperatura_c: temp,
            umidade_pct: umid,
            pressao_hpa: press,
            velocidade_vento_kmh: vento,
            precipitacao_mm: rain,
            qualidade_ar_aqi: aqi,
            bateria_sensor_pct: bat,
            status_sensor: status
          });

          factReadings.push({
            leitura_id: leituraId,
            timestamp: tsStr,
            sensor_id: st.sensor_id,
            temperatura_c: temp,
            umidade_pct: umid,
            pressao_hpa: press,
            velocidade_vento_kmh: vento,
            precipitacao_mm: rain,
            qualidade_ar_aqi: aqi,
            bateria_sensor_pct: bat,
            status_sensor: status
          });

          if (aqi >= 120 || rain >= 20 || bat < 15) {
            alerts.push({
              alerta_id: 'ALR-' + U.padNum(alerts.length + 1, 5),
              leitura_id: leituraId,
              sensor_id: st.sensor_id,
              timestamp: tsStr,
              tipo_alerta: aqi >= 120 ? 'Ar Insalubre' : rain >= 20 ? 'Chuva Forte' : 'Bateria Crítica',
              severidade: aqi >= 160 || rain >= 28 ? 'Alta' : 'Média'
            });
          }
        }

        return {
          rows,
          relationalTables: [
            {
              name: 'leituras_sensores',
              filename: 'leituras_sensores.csv',
              description: 'Série temporal de medições IoT (FK: sensor_id).',
              columns: [
                buildColumnDef('leitura_id', 'object', 'PK leitura', 'id'),
                buildColumnDef('timestamp', 'datetime64', 'Data/hora', 'datetime'),
                buildColumnDef('sensor_id', 'object', 'FK estação', 'id'),
                buildColumnDef('temperatura_c', 'float64', 'Temp °C', 'numeric'),
                buildColumnDef('umidade_pct', 'float64', 'Umidade %', 'numeric'),
                buildColumnDef('pressao_hpa', 'float64', 'Pressão hPa', 'numeric'),
                buildColumnDef('velocidade_vento_kmh', 'float64', 'Vento km/h', 'numeric'),
                buildColumnDef('precipitacao_mm', 'float64', 'Chuva mm', 'numeric'),
                buildColumnDef('qualidade_ar_aqi', 'int64', 'AQI', 'numeric'),
                buildColumnDef('bateria_sensor_pct', 'float64', 'Bateria %', 'numeric'),
                buildColumnDef('status_sensor', 'object', 'Status', 'category')
              ],
              rows: factReadings
            },
            {
              name: 'estacoes',
              filename: 'estacoes.csv',
              description: 'Dimensão geográfica com latitude e longitude para enriquecer com Open-Meteo.',
              columns: [
                buildColumnDef('sensor_id', 'object', 'PK sensor', 'id'),
                buildColumnDef('estacao', 'object', 'Estação', 'category'),
                buildColumnDef('cidade', 'object', 'Cidade', 'category'),
                buildColumnDef('uf', 'object', 'UF', 'category'),
                buildColumnDef('latitude', 'float64', 'Latitude', 'numeric'),
                buildColumnDef('longitude', 'float64', 'Longitude', 'numeric')
              ],
              rows: stations.map(({ baseTemp, ...rest }) => rest)
            },
            {
              name: 'alertas',
              filename: 'alertas.csv',
              description: 'Eventos críticos disparados por limiares ambientais ou bateria.',
              columns: [
                buildColumnDef('alerta_id', 'object', 'PK alerta', 'id'),
                buildColumnDef('leitura_id', 'object', 'FK leitura', 'id'),
                buildColumnDef('sensor_id', 'object', 'FK sensor', 'id'),
                buildColumnDef('timestamp', 'datetime64', 'Momento do alerta', 'datetime'),
                buildColumnDef('tipo_alerta', 'object', 'Categoria', 'category'),
                buildColumnDef('severidade', 'object', 'Severidade', 'category')
              ],
              rows: alerts
            }
          ]
        };
      },
      exercises: [
        {
          level: 'Iniciante',
          title: 'Amplitude Térmica e Chuva Acumulada por Cidade',
          prompt: 'Calcule temperatura mínima, média, máxima e precipitação total acumulada para cada cidade.',
          hint: 'Use groupby("cidade").agg(...).',
          solution: `clima = df.groupby('cidade').agg(\n    temp_min=('temperatura_c', 'min'),\n    temp_media=('temperatura_c', 'mean'),\n    temp_max=('temperatura_c', 'max'),\n    chuva_mm=('precipitacao_mm', 'sum')\n).round(1)\nprint(clima.sort_values('temp_media', ascending=False))`
        },
        {
          level: 'Intermediário',
          title: 'Monitoramento de Qualidade do Ar (AQI) e Bateria Crítica',
          prompt: 'Classifique qualidade_ar_aqi em Boa (<=50), Moderada (51-100) e Insalubre (>100) e liste quais estações mais vezes ficaram com bateria < 20%.',
          hint: 'Use pd.cut para o AQI e filtre df[df["bateria_sensor_pct"] < 20]["estacao"].value_counts().',
          solution: `df['faixa_aqi'] = pd.cut(df['qualidade_ar_aqi'], bins=[-1, 50, 100, 500], labels=['Boa', 'Moderada', 'Insalubre'])\nprint(pd.crosstab(df['cidade'], df['faixa_aqi']))\nprint("\\nAlertas de bateria < 20%:\\n", df[df['bateria_sensor_pct'] < 20]['estacao'].value_counts())`
        },
        {
          level: 'Avançado',
          title: 'Resample Diário e Média Móvel de 7 Dias (rolling)',
          prompt: 'Escolha uma cidade (ex: São Paulo), defina timestamp como índice, faça resample("D") da temperatura média e calcule a média móvel de 7 dias.',
          hint: 'Use set_index("timestamp").resample("D")["temperatura_c"].mean().rolling(7, min_periods=1).mean().',
          solution: `df['timestamp'] = pd.to_datetime(df['timestamp'], errors='coerce')\nsp = df[df['cidade'] == 'São Paulo'].dropna(subset=['timestamp']).set_index('timestamp').sort_index()\ndiario = sp['temperatura_c'].resample('D').mean().to_frame('temp_media_dia')\ndiario['mm_7d'] = diario['temp_media_dia'].rolling(7, min_periods=1).mean()\nprint(diario.dropna().round(2).head(15))`
        }
      ]
    },

    // -------------------------------------------------------------------------
    // 10. MARKETING DIGITAL & ADS
    // -------------------------------------------------------------------------
    {
      id: 'marketing',
      name: 'Marketing Digital & Campanhas de Ads',
      shortName: 'Marketing Ads',
      icon: 'megaphone',
      accent: '#ec4899',
      badge: 'Growth & ROAS',
      fileBase: 'marketing_campanhas',
      summary: 'Métricas diárias de mídia paga (Google, Meta, TikTok, LinkedIn): impressões, cliques, custo, conversões, CTR, CPC, CPA e ROAS.',
      pandasSkills: ['funil de conversão', 'razão ponderada vs média', 'ROAS', 'atribuição', 'cohorts'],
      columns: [
        buildColumnDef('registro_id', 'object', 'ID único do registro diário', 'id'),
        buildColumnDef('data', 'datetime64', 'Data de veiculação', 'date'),
        buildColumnDef('campanha_id', 'object', 'ID da campanha', 'id'),
        buildColumnDef('nome_campanha', 'object', 'Nome da campanha', 'text'),
        buildColumnDef('plataforma', 'object', 'Google Ads, Meta Ads, TikTok, LinkedIn', 'category'),
        buildColumnDef('objetivo', 'object', 'Conversão, Tráfego ou Reconhecimento', 'category'),
        buildColumnDef('publico_alvo', 'object', 'Segmentação do anúncio', 'category'),
        buildColumnDef('dispositivo', 'object', 'Mobile ou Desktop', 'category'),
        buildColumnDef('impressoes', 'int64', 'Total de exibições do anúncio', 'numeric'),
        buildColumnDef('cliques', 'int64', 'Total de cliques recebidos', 'numeric'),
        buildColumnDef('custo_reais', 'float64', 'Investimento em mídia (R$)', 'money'),
        buildColumnDef('conversoes', 'int64', 'Vendas ou leads convertidos', 'numeric'),
        buildColumnDef('receita_atribuida', 'float64', 'Receita gerada pela campanha (R$)', 'money'),
        buildColumnDef('ctr_pct', 'float64', 'Click-Through Rate (%)', 'numeric'),
        buildColumnDef('cpc_reais', 'float64', 'Custo por clique (R$)', 'money'),
        buildColumnDef('roas', 'float64', 'Retorno sobre investimento em mídia', 'numeric')
      ],
      generate(rng, opts) {
        const campaigns = [
          { id: 'CMP-01', name: 'Search Brand Brasil', plat: 'Google Ads', obj: 'Conversão', aud: 'Intenção Alta', ctrBase: 0.055, cvrBase: 0.09, cpc: 1.85 },
          { id: 'CMP-02', name: 'Shopping Performance Max', plat: 'Google Ads', obj: 'Conversão', aud: 'Lookalike Compradores', ctrBase: 0.028, cvrBase: 0.065, cpc: 1.45 },
          { id: 'CMP-03', name: 'Reels Lançamento Coleção', plat: 'Meta Ads', obj: 'Conversão', aud: 'Interesse Tech & Dados', ctrBase: 0.019, cvrBase: 0.042, cpc: 1.15 },
          { id: 'CMP-04', name: 'Remarketing Carrinho 7d', plat: 'Meta Ads', obj: 'Conversão', aud: 'Visitantes Recentes', ctrBase: 0.036, cvrBase: 0.11, cpc: 1.65 },
          { id: 'CMP-05', name: 'Vídeos Curtos Topo Funil', plat: 'TikTok Ads', obj: 'Tráfego', aud: 'Jovens 18-30', ctrBase: 0.022, cvrBase: 0.024, cpc: 0.72 },
          { id: 'CMP-06', name: 'Lead Gen B2B Enterprise', plat: 'LinkedIn Ads', obj: 'Conversão', aud: 'Gestores & Tech Leads', ctrBase: 0.012, cvrBase: 0.075, cpc: 6.40 },
          { id: 'CMP-07', name: 'YouTube Awareness Institucional', plat: 'YouTube Ads', obj: 'Reconhecimento', aud: 'Amplo Nacional', ctrBase: 0.009, cvrBase: 0.015, cpc: 0.95 }
        ];

        const rows = [];
        const factPerf = [];
        const creatives = [];
        campaigns.forEach((c, idx) => {
          creatives.push(
            { criativo_id: `CRT-${idx + 1}A`, campanha_id: c.id, formato: 'Vídeo 15s', cta: 'Compre Agora' },
            { criativo_id: `CRT-${idx + 1}B`, campanha_id: c.id, formato: 'Carrossel Estático', cta: 'Saiba Mais' }
          );
        });

        for (let i = 1; i <= opts.rows; i++) {
          const cmp = U.pick(rng, campaigns);
          const dt = U.formatDateISO(U.randDateBetween(rng, opts.dateStart, opts.dateEnd));
          const dev = rng() < 0.72 ? 'Mobile' : 'Desktop';
          const imp = U.randInt(rng, 2500, 95000);
          const ctr = Math.max(0.003, cmp.ctrBase * U.randFloat(rng, 0.65, 1.4, 3));
          const cliques = Math.max(1, Math.min(imp, Math.round(imp * ctr)));
          const cpc = Math.round(cmp.cpc * U.randFloat(rng, 0.75, 1.35, 3) * 100) / 100;
          const custo = Math.round(cliques * cpc * 100) / 100;
          const cvr = Math.max(0.005, cmp.cvrBase * U.randFloat(rng, 0.55, 1.5, 3));
          const conv = Math.min(cliques, Math.round(cliques * cvr));
          const avgTicket = cmp.plat === 'LinkedIn Ads' ? U.randFloat(rng, 680, 1450, 2) : U.randFloat(rng, 140, 340, 2);
          const receita = Math.round(conv * avgTicket * 100) / 100;
          const ctrPct = Math.round((cliques / imp) * 10000) / 100;
          const roas = custo > 0 ? Math.round((receita / custo) * 100) / 100 : 0;
          const regId = 'ADS-' + U.padNum(i, 6);
          const crt = U.pick(rng, creatives.filter((x) => x.campanha_id === cmp.id));

          rows.push({
            registro_id: regId,
            data: dt,
            campanha_id: cmp.id,
            nome_campanha: cmp.name,
            plataforma: cmp.plat,
            objetivo: cmp.obj,
            publico_alvo: cmp.aud,
            dispositivo: dev,
            impressoes: imp,
            cliques,
            custo_reais: custo,
            conversoes: conv,
            receita_atribuida: receita,
            ctr_pct: ctrPct,
            cpc_reais: cpc,
            roas
          });

          factPerf.push({
            registro_id: regId,
            data: dt,
            campanha_id: cmp.id,
            criativo_id: crt.criativo_id,
            dispositivo: dev,
            impressoes: imp,
            cliques,
            custo_reais: custo,
            conversoes: conv,
            receita_atribuida: receita
          });
        }

        return {
          rows,
          relationalTables: [
            {
              name: 'performance_diaria',
              filename: 'performance_diaria.csv',
              description: 'Fato de métricas brutas de anúncios (FK: campanha_id, criativo_id).',
              columns: [
                buildColumnDef('registro_id', 'object', 'PK registro', 'id'),
                buildColumnDef('data', 'datetime64', 'Data', 'date'),
                buildColumnDef('campanha_id', 'object', 'FK campanha', 'id'),
                buildColumnDef('criativo_id', 'object', 'FK criativo', 'id'),
                buildColumnDef('dispositivo', 'object', 'Dispositivo', 'category'),
                buildColumnDef('impressoes', 'int64', 'Impressões', 'numeric'),
                buildColumnDef('cliques', 'int64', 'Cliques', 'numeric'),
                buildColumnDef('custo_reais', 'float64', 'Custo R$', 'money'),
                buildColumnDef('conversoes', 'int64', 'Conversões', 'numeric'),
                buildColumnDef('receita_atribuida', 'float64', 'Receita R$', 'money')
              ],
              rows: factPerf
            },
            {
              name: 'campanhas',
              filename: 'campanhas.csv',
              description: 'Dimensão de campanhas, plataforma e público-alvo.',
              columns: [
                buildColumnDef('campanha_id', 'object', 'PK campanha', 'id'),
                buildColumnDef('nome_campanha', 'object', 'Campanha', 'text'),
                buildColumnDef('plataforma', 'object', 'Canal pago', 'category'),
                buildColumnDef('objetivo', 'object', 'Objetivo', 'category'),
                buildColumnDef('publico_alvo', 'object', 'Segmentação', 'category')
              ],
              rows: campaigns.map((c) => ({ campanha_id: c.id, nome_campanha: c.name, plataforma: c.plat, objetivo: c.obj, publico_alvo: c.aud }))
            },
            {
              name: 'criativos',
              filename: 'criativos.csv',
              description: 'Dimensão de criativos A/B por campanha.',
              columns: [
                buildColumnDef('criativo_id', 'object', 'PK criativo', 'id'),
                buildColumnDef('campanha_id', 'object', 'FK campanha', 'id'),
                buildColumnDef('formato', 'object', 'Formato', 'category'),
                buildColumnDef('cta', 'object', 'Chamada para ação', 'category')
              ],
              rows: creatives
            }
          ]
        };
      },
      exercises: [
        {
          level: 'Iniciante',
          title: 'Erro Clássico: ROAS e CTR Ponderados vs Média Simples',
          prompt: 'Calcule o CTR real (soma cliques / soma impressões * 100) e o ROAS real (soma receita / soma custo) por plataforma — e compare com a média simples de roas!',
          hint: 'Em Analytics, nunca tire a média de razões diretamente; some numerador e denominador primeiro.',
          solution: `plat = df.groupby('plataforma').agg(\n    impressoes=('impressoes', 'sum'),\n    cliques=('cliques', 'sum'),\n    custo=('custo_reais', 'sum'),\n    receita=('receita_atribuida', 'sum'),\n    roas_media_errada=('roas', 'mean')\n)\nplat['ctr_real_pct'] = (plat['cliques'] / plat['impressoes'] * 100).round(2)\nplat['roas_real'] = (plat['receita'] / plat['custo']).round(2)\nprint(plat[['custo', 'receita', 'ctr_real_pct', 'roas_real', 'roas_media_errada']].round(2))`
        },
        {
          level: 'Intermediário',
          title: 'CPA e Eficiência por Dispositivo (Mobile vs Desktop)',
          prompt: 'Compare o Custo por Aquisição (CPA = custo / conversões) e a taxa de conversão pós-clique (conversões / cliques) entre Mobile e Desktop para cada plataforma.',
          hint: 'Agrupe por ["plataforma", "dispositivo"], some custo, cliques e conversoes e derive as taxas.',
          solution: `dev = df.groupby(['plataforma', 'dispositivo']).agg(\n    cliques=('cliques', 'sum'),\n    conversoes=('conversoes', 'sum'),\n    custo=('custo_reais', 'sum')\n)\ndev['cvr_pct'] = (dev['conversoes'] / dev['cliques'] * 100).round(2)\ndev['cpa_reais'] = (dev['custo'] / dev['conversoes'].replace(0, float('nan'))).round(2)\nprint(dev)`
        },
        {
          level: 'Avançado',
          title: 'Tendência Semanal de ROAS e Alerta de Queda',
          prompt: 'Converta data para datetime, agrupe por semana (W) e nome_campanha e identifique as semanas em que alguma campanha de Conversão teve ROAS real < 2.0.',
          hint: 'Use pd.Grouper(key="data", freq="W") dentro do groupby.',
          solution: `df['data'] = pd.to_datetime(df['data'], errors='coerce')\nconv = df[df['objetivo'] == 'Conversão']\nsem = conv.groupby([pd.Grouper(key='data', freq='W'), 'nome_campanha'])[['custo_reais', 'receita_atribuida']].sum()\nsem['roas_real'] = (sem['receita_atribuida'] / sem['custo_reais']).round(2)\nprint(sem[sem['roas_real'] < 2.0].head(15))`
        }
      ]
    },

    // -------------------------------------------------------------------------
    // 11. VAREJO FÍSICO & SUPERMERCADO (BONUS 10th PRESET: RESTAURANTES / SUPERMERCADO)
    // Wait: let's count above: 1 ecommerce, 2 rh, 3 financas, 4 saude, 5 logistica,
    // 6 streaming, 7 esportes, 8 educacao, 9 iot_clima, 10 marketing => 10 themes!
    // Let's also support 'custom' (Tema Personalizado)!
    // -------------------------------------------------------------------------
  ];

  // --- Custom Theme Generator (User defines ANY theme + columns!) ---
  const CUSTOM_FIELD_TYPES = [
    { id: 'seq_id', label: 'ID Sequencial (ID-0001)', dtype: 'object', role: 'id' },
    { id: 'uuid', label: 'UUID Aleatório', dtype: 'object', role: 'id' },
    { id: 'person', label: 'Nome Completo (BR)', dtype: 'object', role: 'text' },
    { id: 'email', label: 'E-mail', dtype: 'object', role: 'email' },
    { id: 'city', label: 'Cidade (BR)', dtype: 'object', role: 'category' },
    { id: 'uf', label: 'Estado (UF)', dtype: 'object', role: 'category' },
    { id: 'date', label: 'Data (YYYY-MM-DD)', dtype: 'datetime64', role: 'date' },
    { id: 'datetime', label: 'Data e Hora', dtype: 'datetime64', role: 'datetime' },
    { id: 'category', label: 'Categoria Personalizada', dtype: 'object', role: 'category' },
    { id: 'int', label: 'Número Inteiro (Min–Max)', dtype: 'int64', role: 'numeric' },
    { id: 'float', label: 'Decimal / Moeda (Min–Max)', dtype: 'float64', role: 'money' },
    { id: 'pct', label: 'Porcentagem (0–100)', dtype: 'float64', role: 'numeric' },
    { id: 'bool', label: 'Booleano (True/False)', dtype: 'bool', role: 'bool' },
    { id: 'rating', label: 'Avaliação (1 a 5)', dtype: 'float64', role: 'numeric' }
  ];

  function createDefaultCustomConfig() {
    return {
      title: 'Cafeteria & Vendas Locais',
      columns: [
        { name: 'venda_id', type: 'seq_id', prefix: 'CAF' },
        { name: 'data_venda', type: 'datetime' },
        { name: 'cliente', type: 'person' },
        { name: 'cidade', type: 'city' },
        { name: 'produto', type: 'category', values: 'Espresso, Cappuccino, Latte Gelado, Pão de Queijo, Bolo de Cenoura, Croissant' },
        { name: 'quantidade', type: 'int', min: 1, max: 5 },
        { name: 'valor_reais', type: 'float', min: 7.5, max: 48.9 },
        { name: 'pagamento', type: 'category', values: 'PIX, Cartão Débito, Cartão Crédito, Dinheiro' },
        { name: 'cliente_fidelidade', type: 'bool' },
        { name: 'avaliacao', type: 'rating' }
      ]
    };
  }

  function generateCustomDataset(rng, opts, customCfg) {
    const safeCols = (customCfg.columns || []).filter((c) => c.name && c.name.trim());
    const colDefs = safeCols.map((c) => {
      const meta = CUSTOM_FIELD_TYPES.find((t) => t.id === c.type) || CUSTOM_FIELD_TYPES[0];
      return buildColumnDef(U.slugify(c.name), meta.dtype, `Coluna personalizada (${meta.label})`, meta.role);
    });

    const rows = [];
    for (let i = 1; i <= opts.rows; i++) {
      const row = {};
      const cityObj = U.pick(rng, U.CITIES_BR);
      const personName = U.randomPersonName(rng);

      for (let j = 0; j < safeCols.length; j++) {
        const spec = safeCols[j];
        const key = colDefs[j].name;
        switch (spec.type) {
          case 'seq_id':
            row[key] = `${(spec.prefix || 'REG').toUpperCase()}-${U.padNum(i, 5)}`;
            break;
          case 'uuid':
            row[key] = U.makeUuid(rng);
            break;
          case 'person':
            row[key] = personName;
            break;
          case 'email':
            row[key] = U.makeEmail(personName, i, U.pick(rng, U.EMAIL_DOMAINS));
            break;
          case 'city':
            row[key] = cityObj.city;
            break;
          case 'uf':
            row[key] = cityObj.uf;
            break;
          case 'date':
            row[key] = U.formatDateISO(U.randDateBetween(rng, opts.dateStart, opts.dateEnd));
            break;
          case 'datetime': {
            const d = U.randDateBetween(rng, opts.dateStart, opts.dateEnd);
            d.setHours(U.randInt(rng, 7, 22), U.randInt(rng, 0, 59), U.randInt(rng, 0, 59));
            row[key] = U.formatDateTimeISO(d);
            break;
          }
          case 'category': {
            const vals = String(spec.values || 'Opção A, Opção B, Opção C')
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean);
            row[key] = U.pick(rng, vals.length ? vals : ['Opção A', 'Opção B']);
            break;
          }
          case 'int': {
            const mn = Number.isFinite(Number(spec.min)) ? Number(spec.min) : 1;
            const mx = Number.isFinite(Number(spec.max)) ? Number(spec.max) : 100;
            row[key] = U.randInt(rng, Math.min(mn, mx), Math.max(mn, mx));
            break;
          }
          case 'float': {
            const mn = Number.isFinite(Number(spec.min)) ? Number(spec.min) : 10;
            const mx = Number.isFinite(Number(spec.max)) ? Number(spec.max) : 500;
            row[key] = U.randFloat(rng, Math.min(mn, mx), Math.max(mn, mx), 2);
            break;
          }
          case 'pct':
            row[key] = U.randFloat(rng, 0, 100, 1);
            break;
          case 'bool':
            row[key] = rng() < 0.55;
            break;
          case 'rating':
            row[key] = U.pickWeighted(rng, [
              { value: 5, weight: 42 },
              { value: 4, weight: 30 },
              { value: 3, weight: 15 },
              { value: 2, weight: 8 },
              { value: 1, weight: 5 }
            ]);
            break;
          default:
            row[key] = 'valor_' + i;
        }
      }
      rows.push(row);
    }

    const firstCat = colDefs.find((c) => c.role === 'category');
    const firstNum = colDefs.find((c) => c.role === 'money' || c.role === 'numeric');
    const firstDate = colDefs.find((c) => c.role === 'date' || c.role === 'datetime');

    const exercises = [
      {
        level: 'Iniciante',
        title: 'Exploração Inicial e Resumo Estatístico',
        prompt: `Inspecione tipos, valores nulos e estatísticas descritivas do seu dataset personalizado "${customCfg.title}".`,
        hint: 'Combine df.info(), df.isna().sum() e df.describe(include="all").',
        solution: `print(df.shape)\nprint(df.isna().sum())\nprint(df.describe(include='all').T)`
      }
    ];
    if (firstCat && firstNum) {
      exercises.push({
        level: 'Intermediário',
        title: `Agrupamento de ${firstNum.name} por ${firstCat.name}`,
        prompt: `Calcule soma, média, contagem e mediana de "${firstNum.name}" agrupando pela categoria "${firstCat.name}".`,
        hint: `Use df.groupby("${firstCat.name}")["${firstNum.name}"].agg(["count", "sum", "mean", "median"]).`,
        solution: `res = df.groupby('${firstCat.name}')['${firstNum.name}'].agg(['count', 'sum', 'mean', 'median']).round(2)\nprint(res.sort_values('sum', ascending=False))`
      });
    }
    if (firstDate && firstNum) {
      exercises.push({
        level: 'Avançado',
        title: `Evolução Mensal de ${firstNum.name}`,
        prompt: `Converta "${firstDate.name}" para datetime e acompanhe o somatório mensal de "${firstNum.name}".`,
        hint: `Use pd.to_datetime(df["${firstDate.name}"], errors="coerce").dt.to_period("M").`,
        solution: `df['${firstDate.name}'] = pd.to_datetime(df['${firstDate.name}'], errors='coerce')\nmensal = df.groupby(df['${firstDate.name}'].dt.to_period('M'))['${firstNum.name}'].sum()\nprint(mensal.round(2))`
      });
    }

    return {
      theme: {
        id: 'custom',
        name: customCfg.title || 'Dataset Personalizado',
        shortName: 'Personalizado',
        icon: 'sparkles',
        accent: '#0f766e',
        fileBase: U.slugify(customCfg.title || 'dataset_personalizado'),
        summary: 'Dataset sob medida criado com suas próprias colunas, tipos e categorias.',
        pandasSkills: ['read_csv', 'limpeza', 'groupby', 'filtros'],
        columns: colDefs,
        exercises
      },
      rows,
      relationalTables: null
    };
  }

  DF.themes = {
    list: THEMES,
    byId(id) {
      return THEMES.find((t) => t.id === id) || THEMES[0];
    },
    CUSTOM_FIELD_TYPES,
    createDefaultCustomConfig,
    generateCustomDataset
  };
})(window.DataForge);
