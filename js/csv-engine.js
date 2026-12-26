/* ============================================================================
 * DataForge Studio — CSV Engine, Dirty-Data Injection, Profiler & Pandas Kit
 * ============================================================================ */
window.DataForge = window.DataForge || {};

(function (DF) {
  'use strict';

  const U = DF.utils;

  const MESSINESS_PRESETS = {
    clean: {
      label: 'Limpo (Iniciante)',
      desc: 'Dados íntegros e padronizados, ideais para aprender filtros, groupby e gráficos.',
      nullRate: 0,
      dupRate: 0,
      messyTextRate: 0,
      outlierRate: 0,
      mixedDateRate: 0
    },
    realistic: {
      label: 'Realista (Pleno)',
      desc: 'Simula base corporativa real: ~5% nulos, ~2% duplicatas e pequenas variações de texto.',
      nullRate: 0.05,
      dupRate: 0.02,
      messyTextRate: 0.04,
      outlierRate: 0.008,
      mixedDateRate: 0
    },
    chaotic: {
      label: 'Caótico (Engenharia)',
      desc: 'Desafio completo de Data Cleaning: nulos/N/A, duplicatas, espaços, caixa misturada, outliers e datas em formatos mistos.',
      nullRate: 0.11,
      dupRate: 0.05,
      messyTextRate: 0.14,
      outlierRate: 0.025,
      mixedDateRate: 0.18
    }
  };

  function resolveDirtyConfig(opts) {
    const base = MESSINESS_PRESETS[opts.messiness] || MESSINESS_PRESETS.clean;
    if (opts.messiness === 'clean' && !opts.customDirtyOverride) {
      return { ...base };
    }
    return {
      nullRate: opts.dirtyNulls ? Math.max(base.nullRate, opts.messiness === 'chaotic' ? 0.11 : 0.05) : 0,
      dupRate: opts.dirtyDuplicates ? Math.max(base.dupRate, opts.messiness === 'chaotic' ? 0.05 : 0.02) : 0,
      messyTextRate: opts.dirtyText ? Math.max(base.messyTextRate, opts.messiness === 'chaotic' ? 0.14 : 0.05) : 0,
      outlierRate: opts.dirtyOutliers ? Math.max(base.outlierRate, opts.messiness === 'chaotic' ? 0.025 : 0.01) : 0,
      mixedDateRate: opts.dirtyDates ? Math.max(base.mixedDateRate, opts.messiness === 'chaotic' ? 0.18 : 0.10) : 0
    };
  }

  function applyDirtyTransform(rng, rows, columns, dirtyCfg) {
    const audit = {
      nullsInjected: 0,
      duplicatesInjected: 0,
      messyTextInjected: 0,
      outliersInjected: 0,
      mixedDatesInjected: 0,
      affectedNullCols: new Set(),
      affectedTextCols: new Set(),
      affectedOutlierCols: new Set(),
      affectedDateCols: new Set()
    };

    const out = rows.map((r) => ({ ...r }));
    const nonIdCols = columns.filter((c) => c.role !== 'id');
    const textCols = columns.filter((c) => c.role === 'category' || c.role === 'text');
    const numCols = columns.filter((c) => c.role === 'money' || c.role === 'numeric');
    const dateCols = columns.filter((c) => c.role === 'date');

    for (let i = 0; i < out.length; i++) {
      const row = out[i];

      // 1. Nulls / missing markers
      if (dirtyCfg.nullRate > 0 && nonIdCols.length) {
        if (rng() < dirtyCfg.nullRate * 2.2) {
          const col = U.pick(rng, nonIdCols);
          if (row[col.name] !== null && row[col.name] !== undefined) {
            row[col.name] = dirtyCfg.nullRate >= 0.10 && rng() < 0.25 ? 'N/A' : null;
            audit.nullsInjected++;
            audit.affectedNullCols.add(col.name);
          }
        }
      }

      // 2. Messy casing & whitespace
      if (dirtyCfg.messyTextRate > 0 && textCols.length) {
        if (rng() < dirtyCfg.messyTextRate) {
          const col = U.pick(rng, textCols);
          const val = row[col.name];
          if (typeof val === 'string' && val.length > 2 && val !== 'N/A') {
            const mode = U.randInt(rng, 0, 3);
            if (mode === 0) row[col.name] = '  ' + val + ' ';
            else if (mode === 1) row[col.name] = val.toLowerCase();
            else if (mode === 2) row[col.name] = val.toUpperCase();
            else row[col.name] = ' ' + val.toLowerCase() + '  ';
            audit.messyTextInjected++;
            audit.affectedTextCols.add(col.name);
          }
        }
      }

      // 3. Numeric outliers
      if (dirtyCfg.outlierRate > 0 && numCols.length) {
        if (rng() < dirtyCfg.outlierRate) {
          const col = U.pick(rng, numCols);
          const val = row[col.name];
          if (typeof val === 'number' && Number.isFinite(val)) {
            row[col.name] = rng() < 0.7
              ? Math.round(Math.abs(val) * U.randFloat(rng, 12, 45, 1) * 100) / 100
              : -Math.abs(val);
            audit.outliersInjected++;
            audit.affectedOutlierCols.add(col.name);
          }
        }
      }

      // 4. Mixed date formats (YYYY-MM-DD -> DD/MM/YYYY)
      if (dirtyCfg.mixedDateRate > 0 && dateCols.length) {
        if (rng() < dirtyCfg.mixedDateRate) {
          const col = U.pick(rng, dateCols);
          const val = row[col.name];
          if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val)) {
            const parts = val.split('-');
            row[col.name] = `${parts[2]}/${parts[1]}/${parts[0]}`;
            audit.mixedDatesInjected++;
            audit.affectedDateCols.add(col.name);
          }
        }
      }
    }

    // 5. Duplicate rows (O(1) push + random swap for fast 50k-row performance)
    if (dirtyCfg.dupRate > 0 && out.length > 5) {
      const origLen = out.length;
      const dupCount = Math.max(1, Math.round(origLen * dirtyCfg.dupRate));
      for (let d = 0; d < dupCount; d++) {
        const src = out[U.randInt(rng, 0, origLen - 1)];
        const newIdx = out.length;
        out.push({ ...src });
        const swapWith = U.randInt(rng, 0, newIdx);
        const tmp = out[swapWith];
        out[swapWith] = out[newIdx];
        out[newIdx] = tmp;
        audit.duplicatesInjected++;
      }
    }

    return {
      rows: out,
      audit: {
        nullsInjected: audit.nullsInjected,
        duplicatesInjected: audit.duplicatesInjected,
        messyTextInjected: audit.messyTextInjected,
        outliersInjected: audit.outliersInjected,
        mixedDatesInjected: audit.mixedDatesInjected,
        affectedNullCols: Array.from(audit.affectedNullCols),
        affectedTextCols: Array.from(audit.affectedTextCols),
        affectedOutlierCols: Array.from(audit.affectedOutlierCols),
        affectedDateCols: Array.from(audit.affectedDateCols)
      }
    };
  }

  // --- CSV Serialization ---
  function formatCellForCsv(val, decimalChar) {
    if (val === null || val === undefined) return '';
    if (typeof val === 'boolean') return val ? 'True' : 'False';
    if (typeof val === 'number') {
      const s = String(val);
      return decimalChar === ',' ? s.replace('.', ',') : s;
    }
    return String(val);
  }

  function escapeCsvField(str, sep) {
    if (str === '') return '';
    if (str.includes(sep) || str.includes('"') || str.includes('\n') || str.includes('\r')) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  }

  function serializeTableToCsv(columns, rows, opts) {
    const sep = opts.separator === 'tab' ? '\t' : (opts.separator || ',');
    const dec = opts.decimal || '.';
    const bom = opts.bom ? '\uFEFF' : '';
    const lines = new Array(rows.length + 1);
    lines[0] = columns.map((c) => escapeCsvField(c.name, sep)).join(sep);

    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      const cells = new Array(columns.length);
      for (let j = 0; j < columns.length; j++) {
        const raw = formatCellForCsv(r[columns[j].name], dec);
        cells[j] = escapeCsvField(raw, sep);
      }
      lines[i + 1] = cells.join(sep);
    }
    return bom + lines.join('\r\n');
  }

  // --- Dataset Profiler ---
  function profileTable(columns, rows) {
    const total = rows.length;
    const stats = [];

    for (let c = 0; c < columns.length; c++) {
      const col = columns[c];
      let nullCount = 0;
      const freq = new Map();
      let numCount = 0;
      let sum = 0;
      let min = Infinity;
      let max = -Infinity;

      for (let i = 0; i < total; i++) {
        const v = rows[i][col.name];
        if (v === null || v === undefined || v === '' || v === 'N/A') {
          nullCount++;
          continue;
        }
        const key = String(v);
        freq.set(key, (freq.get(key) || 0) + 1);
        if (typeof v === 'number' && Number.isFinite(v)) {
          numCount++;
          sum += v;
          if (v < min) min = v;
          if (v > max) max = v;
        }
      }

      let topVal = null;
      let topCount = 0;
      for (const [k, cnt] of freq.entries()) {
        if (cnt > topCount) {
          topVal = k;
          topCount = cnt;
        }
      }

      stats.push({
        name: col.name,
        dtype: col.dtype,
        desc: col.desc,
        role: col.role,
        nonNull: total - nullCount,
        nullCount,
        nullPct: total > 0 ? Math.round((nullCount / total) * 1000) / 10 : 0,
        uniqueCount: freq.size,
        min: numCount > 0 ? Math.round(min * 100) / 100 : null,
        max: numCount > 0 ? Math.round(max * 100) / 100 : null,
        mean: numCount > 0 ? Math.round((sum / numCount) * 100) / 100 : null,
        topVal,
        topCount
      });
    }

    return stats;
  }

  // --- Full Generation Pipeline ---
  function generateDataset(opts, customCfg) {
    const t0 = performance.now();
    const rng = U.createRng(opts.seed || 42);
    const dirtyCfg = resolveDirtyConfig(opts);

    let theme;
    let baseResult;
    if (opts.themeId === 'custom') {
      baseResult = DF.themes.generateCustomDataset(rng, opts, customCfg);
      theme = baseResult.theme;
    } else {
      theme = DF.themes.byId(opts.themeId);
      baseResult = theme.generate(rng, opts);
    }

    const isRelational = opts.mode === 'relational' && Array.isArray(baseResult.relationalTables) && baseResult.relationalTables.length > 0;
    const ext = opts.separator === 'tab' ? 'tsv' : 'csv';

    let tables = [];
    let mainAudit;

    if (isRelational) {
      tables = baseResult.relationalTables.map((tbl, idx) => {
        // Apply dirty data mainly to the fact table (index 0) so joins stay realistic and teachable
        const transformed = idx === 0
          ? applyDirtyTransform(rng, tbl.rows, tbl.columns, dirtyCfg)
          : { rows: tbl.rows, audit: { nullsInjected: 0, duplicatesInjected: 0, messyTextInjected: 0, outliersInjected: 0, mixedDatesInjected: 0, affectedNullCols: [], affectedTextCols: [], affectedOutlierCols: [], affectedDateCols: [] } };
        if (idx === 0) mainAudit = transformed.audit;
        const filename = tbl.filename.replace(/\.csv$/i, '.' + ext);
        const csvText = serializeTableToCsv(tbl.columns, transformed.rows, opts);
        const byteSize = new Blob([csvText]).size;
        return {
          name: tbl.name,
          filename,
          description: tbl.description,
          columns: tbl.columns,
          rows: transformed.rows,
          csvText,
          byteSize,
          profile: profileTable(tbl.columns, transformed.rows)
        };
      });
    } else {
      const transformed = applyDirtyTransform(rng, baseResult.rows, theme.columns, dirtyCfg);
      mainAudit = transformed.audit;
      const filename = `${theme.fileBase}_${opts.rows}linhas.${ext}`;
      const csvText = serializeTableToCsv(theme.columns, transformed.rows, opts);
      const byteSize = new Blob([csvText]).size;
      tables = [
        {
          name: theme.fileBase,
          filename,
          description: theme.summary,
          columns: theme.columns,
          rows: transformed.rows,
          csvText,
          byteSize,
          profile: profileTable(theme.columns, transformed.rows)
        }
      ];
    }

    const elapsedMs = Math.max(1, Math.round(performance.now() - t0));

    return {
      theme,
      opts: { ...opts },
      isRelational,
      tables,
      audit: mainAudit,
      elapsedMs,
      totalRows: tables[0].rows.length,
      totalBytes: tables.reduce((acc, t) => acc + t.byteSize, 0)
    };
  }

  // --- Pandas Starter Script (.py) & Jupyter Notebook (.ipynb) Generator ---
  function buildPandasScript(result) {
    const main = result.tables[0];
    const sepRepr = result.opts.separator === 'tab' ? '\\t' : result.opts.separator;
    const dec = result.opts.decimal || '.';
    const hasExtraNa = result.audit.nullsInjected > 0;
    const hasDates = main.columns.filter((c) => c.role === 'date' || c.role === 'datetime').map((c) => c.name);
    const textCols = main.columns.filter((c) => c.role === 'category' || c.role === 'text').map((c) => c.name);

    const readArgs = [`"${main.filename}"`, `sep="${sepRepr}"`];
    if (dec === ',') readArgs.push('decimal=","');
    if (hasExtraNa) readArgs.push('na_values=["", "N/A", "null", "None"]');
    readArgs.push('encoding="utf-8-sig"' /* handles both UTF-8 and UTF-8 BOM safely */);

    const lines = [
      `# ==============================================================================`,
      `# Kit de Estudo Pandas — Tema: ${result.theme.name}`,
      `# Gerado no DataForge Studio (Seed: ${result.opts.seed} | Modo: ${result.isRelational ? 'Relacional' : 'Tabela Única'})`,
      `# ==============================================================================`,
      `import pandas as pd`,
      `import numpy as np`,
      ``,
      `# 1. Carregamento do CSV com os parâmetros exatos do arquivo gerado`,
      `df = pd.read_csv(${readArgs.join(', ')})`,
      `print(f"Dimensões iniciais: {df.shape[0]} linhas x {df.shape[1]} colunas")`,
      `print(df.head())`,
      ``,
      `# 2. Raio-X inicial (tipos, memória e valores ausentes)`,
      `print("\\n--- Informações do DataFrame ---")`,
      `df.info()`,
      `print("\\n--- Valores nulos por coluna ---")`,
      `print(df.isna().sum()[df.isna().sum() > 0])`,
      `print("\\n--- Duplicatas exatas encontradas:", df.duplicated().sum())`
    ];

    // Cleaning section tailored to injected issues
    lines.push(``, `# 3. Limpeza e Padronização (Data Cleaning)`);
    if (result.audit.duplicatesInjected > 0) {
      lines.push(`df = df.drop_duplicates().reset_index(drop=True)`);
    } else {
      lines.push(`# Boa prática mesmo em bases limpas: garantir ausência de duplicatas`);
      lines.push(`df = df.drop_duplicates().reset_index(drop=True)`);
    }

    if (result.audit.messyTextInjected > 0 && textCols.length) {
      const sampleTextCols = textCols.slice(0, 4).map((c) => `"${c}"`).join(', ');
      lines.push(`# Padronizar espaços extras e capitalização em colunas de texto`);
      lines.push(`for col in [${sampleTextCols}]:`);
      lines.push(`    if col in df.columns:`);
      lines.push(`        df[col] = df[col].astype("string").str.strip().str.title()`);
    }

    if (hasDates.length) {
      lines.push(`# Converter colunas temporais (format="mixed" lida inclusive com datas mistas DD/MM/YYYY + ISO)`);
      hasDates.forEach((dCol) => {
        lines.push(`df["${dCol}"] = pd.to_datetime(df["${dCol}"], format="mixed", dayfirst=True, errors="coerce")`);
      });
    }

    if (result.audit.outliersInjected > 0 && result.audit.affectedOutlierCols.length) {
      const col = result.audit.affectedOutlierCols[0];
      lines.push(`# Inspecionar possíveis outliers com regra IQR na coluna "${col}"`);
      lines.push(`q1, q3 = df["${col}"].quantile([0.25, 0.75])`);
      lines.push(`iqr = q3 - q1`);
      lines.push(`outliers = df[(df["${col}"] < q1 - 1.5 * iqr) | (df["${col}"] > q3 + 1.5 * iqr)]`);
      lines.push(`print(f"Possíveis outliers em '${col}': {len(outliers)} linhas")`);
    }

    if (result.isRelational && result.tables.length > 1) {
      lines.push(``, `# 4. Praticando JOINS / MERGE com as tabelas relacionais`);
      lines.push(`df_completo = df.copy()`);
      result.tables.slice(1).forEach((t) => {
        lines.push(`df_${t.name} = pd.read_csv("${t.filename}", sep="${sepRepr}"${dec === ',' ? ', decimal=","' : ''}, encoding="utf-8-sig")`);
        const commonKey = t.columns.find((c) => main.columns.some((mc) => mc.name === c.name));
        if (commonKey) {
          lines.push(`df_completo = df_completo.merge(df_${t.name}, on="${commonKey.name}", how="left")`);
        }
      });
      lines.push(`print("\\nApós merges relacionais:", df_completo.shape)`);
    }

    lines.push(``, `# 5. Estatísticas descritivas finais`);
    lines.push(`print("\\n--- Resumo Estatístico ---")`);
    lines.push(`print(df.describe(include="all").T)`);

    if (result.theme.exercises && result.theme.exercises.length) {
      lines.push(``, `# ==============================================================================`);
      lines.push(`# DESAFIOS PRÁTICOS PARA RESOLVER COM ESTE DATASET:`);
      lines.push(`# ==============================================================================`);
      result.theme.exercises.forEach((ex, idx) => {
        lines.push(`# ${idx + 1}. [${ex.level}] ${ex.title}`);
        lines.push(`#    ${ex.prompt}`);
      });
    }

    return lines.join('\n');
  }

  function buildDataDictionaryMd(result) {
    const lines = [
      `# Dicionário de Dados — ${result.theme.name}`,
      ``,
      `- **Gerado por**: DataForge Studio`,
      `- **Modo**: ${result.isRelational ? 'Pacote Relacional (' + result.tables.length + ' tabelas)' : 'Tabela Única Completa'}`,
      `- **Semente (Seed)**: \`${result.opts.seed}\``,
      `- **Separador**: \`${result.opts.separator === 'tab' ? 'TAB (\\t)' : result.opts.separator}\` | **Decimal**: \`${result.opts.decimal}\``,
      `- **Nível de Sujeira**: \`${result.opts.messiness}\``,
      ``
    ];

    const a = result.audit;
    const totalIssues = a.nullsInjected + a.duplicatesInjected + a.messyTextInjected + a.outliersInjected + a.mixedDatesInjected;
    lines.push(`## Relatório de Qualidade / Problemas Injetados`);
    if (totalIssues === 0) {
      lines.push(`Base gerada em modo **Limpo** (sem anomalias artificiais injetadas).`);
    } else {
      lines.push(`- Valores nulos / \`N/A\` injetados: **${a.nullsInjected}** ${a.affectedNullCols.length ? '(' + a.affectedNullCols.join(', ') + ')' : ''}`);
      lines.push(`- Linhas duplicadas injetadas: **${a.duplicatesInjected}**`);
      lines.push(`- Textos com espaços/caixa inconsistente: **${a.messyTextInjected}** ${a.affectedTextCols.length ? '(' + a.affectedTextCols.join(', ') + ')' : ''}`);
      lines.push(`- Outliers numéricos injetados: **${a.outliersInjected}** ${a.affectedOutlierCols.length ? '(' + a.affectedOutlierCols.join(', ') + ')' : ''}`);
      lines.push(`- Datas em formato misto (DD/MM/YYYY): **${a.mixedDatesInjected}** ${a.affectedDateCols.length ? '(' + a.affectedDateCols.join(', ') + ')' : ''}`);
    }
    lines.push(``);

    result.tables.forEach((tbl) => {
      lines.push(`## Tabela: \`${tbl.filename}\` (${tbl.rows.length} linhas × ${tbl.columns.length} colunas)`);
      lines.push(tbl.description || '');
      lines.push(``);
      lines.push(`| Coluna | Tipo Pandas | Nulos (%) | Únicos | Descrição |`);
      lines.push(`|---|---|---:|---:|---|`);
      tbl.profile.forEach((p) => {
        lines.push(`| \`${p.name}\` | \`${p.dtype}\` | ${p.nullCount} (${p.nullPct}%) | ${p.uniqueCount} | ${p.desc} |`);
      });
      lines.push(``);
    });

    return lines.join('\n');
  }

  function buildJupyterNotebook(result) {
    const toLines = (text) => text.split('\n').map((l, idx, arr) => (idx < arr.length - 1 ? l + '\n' : l));
    const script = buildPandasScript(result);

    const cells = [
      {
        cell_type: 'markdown',
        metadata: {},
        source: toLines(
          `# Estudo Prático de Pandas — ${result.theme.name}\n\n` +
          `Notebook gerado automaticamente pelo **DataForge Studio**.\n\n` +
          `- **Arquivo principal:** \`${result.tables[0].filename}\`\n` +
          `- **Linhas:** ${result.tables[0].rows.length} | **Colunas:** ${result.tables[0].columns.length}\n` +
          `- **Nível de limpeza:** \`${result.opts.messiness}\``
        )
      },
      {
        cell_type: 'code',
        execution_count: null,
        metadata: {},
        outputs: [],
        source: toLines(script)
      }
    ];

    (result.theme.exercises || []).forEach((ex, i) => {
      cells.push({
        cell_type: 'markdown',
        metadata: {},
        source: toLines(`### Desafio ${i + 1} (${ex.level}): ${ex.title}\n\n${ex.prompt}\n\n> **Dica:** ${ex.hint}`)
      });
      cells.push({
        cell_type: 'code',
        execution_count: null,
        metadata: {},
        outputs: [],
        source: toLines(`# Escreva sua solução abaixo (ou descomente o gabarito se precisar de ajuda)\n\n${ex.solution.split('\n').map((l) => '# ' + l).join('\n')}`)
      });
    });

    return JSON.stringify({
      cells,
      metadata: {
        kernelspec: { display_name: 'Python 3', language: 'python', name: 'python3' },
        language_info: { name: 'python', version: '3.11' }
      },
      nbformat: 4,
      nbformat_minor: 5
    }, null, 2);
  }

  function downloadSingleCsv(table) {
    const blob = new Blob([table.csvText], { type: 'text/csv;charset=utf-8' });
    return U.triggerDownload(blob, table.filename);
  }

  function downloadStudyKitZip(result) {
    const files = result.tables.map((t) => ({ name: t.filename, content: t.csvText }));
    files.push({ name: 'dicionario_dados.md', content: buildDataDictionaryMd(result) });
    files.push({ name: 'estudo_pandas.py', content: buildPandasScript(result) });
    files.push({ name: 'estudo_pandas.ipynb', content: buildJupyterNotebook(result) });

    const zipBlob = U.buildZipBlob(files);
    const zipName = `kit_pandas_${result.theme.fileBase}_${result.opts.rows}linhas.zip`;
    return U.triggerDownload(zipBlob, zipName);
  }

  DF.engine = {
    MESSINESS_PRESETS,
    generateDataset,
    buildPandasScript,
    buildDataDictionaryMd,
    buildJupyterNotebook,
    downloadSingleCsv,
    downloadStudyKitZip
  };
})(window.DataForge);
