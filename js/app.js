/* ============================================================================
 * DataForge Studio — Main Application Controller & Interactive UI
 * ============================================================================ */
window.DataForge = window.DataForge || {};

(function (DF) {
  'use strict';

  const U = DF.utils;
  const STORAGE_KEY_SAVED = 'dataforge_saved_projects_v1';
  const STORAGE_KEY_STEPS = 'dataforge_project_steps_v1';
  const STORAGE_KEY_THEME = 'dataforge_ui_theme_v1';

  // --- Crisp Inline SVG Icons (Zero CDN dependency) ---
  const ICONS = {
    table: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/></svg>',
    layers: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
    globe: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
    star: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    starFilled: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    moon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    sun: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>',
    download: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    package: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16.5 9.4 7.55 4.24"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.29 7 12 12 20.71 7"/><line x1="12" y1="22" x2="12" y2="12"/></svg>',
    refresh: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>',
    x: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    cart: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>',
    users: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    wallet: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M16 12h4"/></svg>',
    heart: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>',
    truck: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>',
    play: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 3 19 12 5 21 5 3"/></svg>',
    trophy: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>',
    book: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    cloud: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>',
    megaphone: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 11l18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/></svg>',
    sparkles: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8L12 3z"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z"/></svg>',
    folder: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>',
    zap: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>'
  };

  function loadJsonStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function saveJsonStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {
      // ignore quota / restricted storage
    }
  }

  // --- Application State ---
  const state = {
    view: 'generator',
    subtab: 'preview',
    opts: {
      themeId: 'ecommerce',
      mode: 'single',
      rows: 1000,
      dateStart: '2024-01-01',
      dateEnd: '2026-12-20',
      seed: 2026,
      messiness: 'realistic',
      customDirtyOverride: false,
      dirtyNulls: true,
      dirtyDuplicates: true,
      dirtyText: true,
      dirtyOutliers: true,
      dirtyDates: false,
      separator: ',',
      decimal: '.',
      bom: true
    },
    customCfg: DF.themes.createDefaultCustomConfig(),
    dataset: null,
    activeTableIdx: 0,
    previewPage: 1,
    previewPageSize: 50,
    previewSearch: '',
    projectFilters: {
      source: 'all',
      level: 'all',
      tier: 'all',
      themeId: 'all',
      powerBiOnly: false,
      cloudOnly: false,
      search: ''
    },
    apiFilters: {
      auth: 'all',
      category: 'Todas',
      search: ''
    },
    savedProjects: new Set(loadJsonStorage(STORAGE_KEY_SAVED, [])),
    completedSteps: loadJsonStorage(STORAGE_KEY_STEPS, {}), // { projectId: [0, 2] }
    openModalProjectId: null
  };

  // --- Helpers ---
  function hydrateStaticIcons() {
    document.querySelectorAll('[data-icon]').forEach((el) => {
      const name = el.getAttribute('data-icon');
      if (ICONS[name]) el.innerHTML = ICONS[name];
    });
  }

  function showToast(msg) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = msg;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.25s ease';
      setTimeout(() => toast.remove(), 260);
    }, 2600);
  }

  function levelBadgeClass(level) {
    if (level === 'Iniciante') return 'badge-iniciante';
    if (level === 'Intermediário') return 'badge-intermediario';
    return 'badge-avancado';
  }

  function sourceBadge(sourceType) {
    if (sourceType === 'csv') return '<span class="badge badge-csv">CSV Gerado</span>';
    if (sourceType === 'hybrid') return '<span class="badge badge-hybrid">CSV + API Pública</span>';
    return '<span class="badge badge-api">API Pública</span>';
  }

  // --- Theme Dark/Light ---
  function initUiTheme() {
    const saved = loadJsonStorage(STORAGE_KEY_THEME, 'light');
    applyUiTheme(saved);
  }

  function applyUiTheme(mode) {
    document.documentElement.setAttribute('data-theme', mode);
    const iconEl = document.getElementById('theme-toggle-icon');
    if (iconEl) iconEl.innerHTML = mode === 'dark' ? ICONS.sun : ICONS.moon;
    saveJsonStorage(STORAGE_KEY_THEME, mode);
    if (DF.desktop && DF.desktop.isDesktop) {
      DF.desktop.syncWindowTheme(mode);
    }
  }

  // --- Navigation ---
  function switchView(viewName) {
    state.view = viewName;
    document.querySelectorAll('.nav-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === viewName);
    });
    document.querySelectorAll('.view-section').forEach((sec) => {
      sec.classList.toggle('active', sec.id === 'view-' + viewName);
    });
    if (viewName === 'projects') renderProjectsView();
    if (viewName === 'apis') renderApisView();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function switchSubtab(subtabName) {
    state.subtab = subtabName;
    document.querySelectorAll('.subtab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.subtab === subtabName);
    });
    document.querySelectorAll('.subtab-panel').forEach((panel) => {
      panel.classList.toggle('active', panel.id === 'subtab-' + subtabName);
    });
  }

  // --- Render Theme Selector Grid ---
  function renderThemeGrid() {
    const grid = document.getElementById('theme-grid');
    const cards = DF.themes.list.map((t) => {
      const active = state.opts.themeId === t.id ? ' active' : '';
      return `
        <button type="button" class="theme-option${active}" data-theme-id="${t.id}">
          <span class="theme-icon-wrap" style="background:${t.accent}">${ICONS[t.icon] || ICONS.table}</span>
          <span class="theme-opt-meta">
            <span class="theme-opt-name">${U.escapeHtml(t.shortName)}</span>
            <span class="theme-opt-sub">${t.columns.length} colunas</span>
          </span>
        </button>`;
    });

    const customActive = state.opts.themeId === 'custom' ? ' active' : '';
    cards.push(`
      <button type="button" class="theme-option custom-option${customActive}" data-theme-id="custom">
        <span class="theme-icon-wrap" style="background:#0f766e">${ICONS.sparkles}</span>
        <span class="theme-opt-meta">
          <span class="theme-opt-name">Criar Tema Personalizado</span>
          <span class="theme-opt-sub">Defina suas próprias colunas e categorias</span>
        </span>
      </button>
    `);

    grid.innerHTML = cards.join('');
    grid.querySelectorAll('.theme-option').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.opts.themeId = btn.dataset.themeId;
        if (state.opts.themeId === 'custom' && state.opts.mode === 'relational') {
          state.opts.mode = 'single';
          syncControlsFromState();
        }
        renderThemeGrid();
        toggleCustomBuilder();
        runGeneration();
      });
    });
  }

  function toggleCustomBuilder() {
    const builder = document.getElementById('custom-builder');
    const isCustom = state.opts.themeId === 'custom';
    builder.classList.toggle('hidden', !isCustom);
    // Disable relational button when custom theme is selected
    const relBtn = document.querySelector('#mode-segmented [data-mode="relational"]');
    if (relBtn) {
      relBtn.disabled = isCustom;
      relBtn.style.opacity = isCustom ? '0.45' : '1';
      relBtn.title = isCustom ? 'Modo relacional disponível nos 10 temas prontos' : '';
    }
    if (isCustom) renderCustomBuilder();
  }

  function renderCustomBuilder() {
    const titleInput = document.getElementById('custom-theme-title');
    titleInput.value = state.customCfg.title || '';

    const listEl = document.getElementById('custom-cols-list');
    const typeOptions = DF.themes.CUSTOM_FIELD_TYPES;

    listEl.innerHTML = state.customCfg.columns.map((col, idx) => {
      const optsHtml = typeOptions.map((t) => `<option value="${t.id}" ${t.id === col.type ? 'selected' : ''}>${U.escapeHtml(t.label)}</option>`).join('');
      let extraHtml = '';
      if (col.type === 'category') {
        extraHtml = `<input type="text" class="input" data-col-idx="${idx}" data-field="values" value="${U.escapeHtml(col.values || 'A, B, C')}" placeholder="Valores separados por vírgula" />`;
      } else if (col.type === 'int' || col.type === 'float') {
        extraHtml = `
          <div class="custom-col-extra">
            <input type="number" class="input" data-col-idx="${idx}" data-field="min" value="${col.min ?? 1}" placeholder="Mín" />
            <input type="number" class="input" data-col-idx="${idx}" data-field="max" value="${col.max ?? 100}" placeholder="Máx" />
          </div>`;
      } else if (col.type === 'seq_id') {
        extraHtml = `<input type="text" class="input" data-col-idx="${idx}" data-field="prefix" value="${U.escapeHtml(col.prefix || 'REG')}" placeholder="Prefixo (ex: PED)" />`;
      }

      return `
        <div class="custom-col-row">
          <div class="custom-col-top">
            <input type="text" class="input" data-col-idx="${idx}" data-field="name" value="${U.escapeHtml(col.name)}" placeholder="nome_coluna" />
            <select class="input" data-col-idx="${idx}" data-field="type">${optsHtml}</select>
            <button type="button" class="btn-remove-col" data-remove-col="${idx}" title="Remover coluna">×</button>
          </div>
          ${extraHtml}
        </div>`;
    }).join('');

    listEl.querySelectorAll('input, select').forEach((inp) => {
      inp.addEventListener('change', (e) => {
        const idx = Number(e.target.dataset.colIdx);
        const field = e.target.dataset.field;
        const val = e.target.value;
        state.customCfg.columns[idx][field] = (field === 'min' || field === 'max') ? Number(val) : val;
        if (field === 'type') {
          if (val === 'category' && !state.customCfg.columns[idx].values) state.customCfg.columns[idx].values = 'Categoria A, Categoria B, Categoria C';
          if ((val === 'int' || val === 'float') && state.customCfg.columns[idx].min == null) {
            state.customCfg.columns[idx].min = 1;
            state.customCfg.columns[idx].max = 100;
          }
          renderCustomBuilder();
        }
      });
    });

    listEl.querySelectorAll('[data-remove-col]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (state.customCfg.columns.length <= 2) {
          showToast('Mantenha pelo menos 2 colunas no dataset.');
          return;
        }
        state.customCfg.columns.splice(Number(btn.dataset.removeCol), 1);
        renderCustomBuilder();
      });
    });
  }

  // --- Sync Sidebar Controls ---
  function applyMessinessPreset(presetKey) {
    state.opts.messiness = presetKey;
    state.opts.customDirtyOverride = false;
    if (presetKey === 'clean') {
      state.opts.dirtyNulls = false;
      state.opts.dirtyDuplicates = false;
      state.opts.dirtyText = false;
      state.opts.dirtyOutliers = false;
      state.opts.dirtyDates = false;
    } else if (presetKey === 'realistic') {
      state.opts.dirtyNulls = true;
      state.opts.dirtyDuplicates = true;
      state.opts.dirtyText = true;
      state.opts.dirtyOutliers = true;
      state.opts.dirtyDates = false;
    } else {
      state.opts.dirtyNulls = true;
      state.opts.dirtyDuplicates = true;
      state.opts.dirtyText = true;
      state.opts.dirtyOutliers = true;
      state.opts.dirtyDates = true;
    }
    syncControlsFromState();
  }

  function syncControlsFromState() {
    // Mode
    document.querySelectorAll('#mode-segmented .seg-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.mode === state.opts.mode);
    });
    document.getElementById('mode-help-text').textContent = state.opts.mode === 'relational'
      ? 'Gera 3 tabelas normalizadas (Fato + 2 Dimensões) prontas para praticar pd.merge() e Star Schema.'
      : '1 CSV rico e desnormalizado — ideal para filtros, groupby, pivot_table e séries temporais.';

    // Rows
    document.getElementById('rows-range').value = state.opts.rows;
    document.getElementById('rows-display').textContent = U.formatNumberBR(state.opts.rows);
    document.querySelectorAll('#rows-presets .mini-chip').forEach((c) => {
      c.classList.toggle('active', Number(c.dataset.rows) === Number(state.opts.rows));
    });

    // Dates & Seed
    document.getElementById('date-start').value = state.opts.dateStart;
    document.getElementById('date-end').value = state.opts.dateEnd;
    document.getElementById('seed-input').value = state.opts.seed;

    // Messiness
    document.querySelectorAll('#messiness-segmented .seg-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.messiness === state.opts.messiness);
    });
    const presetInfo = DF.engine.MESSINESS_PRESETS[state.opts.messiness];
    document.getElementById('messiness-help-text').textContent = presetInfo ? presetInfo.desc : '';
    document.getElementById('chk-nulls').checked = state.opts.dirtyNulls;
    document.getElementById('chk-dups').checked = state.opts.dirtyDuplicates;
    document.getElementById('chk-text').checked = state.opts.dirtyText;
    document.getElementById('chk-outliers').checked = state.opts.dirtyOutliers;
    document.getElementById('chk-dates').checked = state.opts.dirtyDates;

    // Export format
    document.getElementById('sep-select').value = state.opts.separator;
    document.getElementById('dec-select').value = state.opts.decimal;
    document.getElementById('chk-bom').checked = state.opts.bom;

    // Mobile compact config summary
    const mobSum = document.getElementById('mobile-config-summary');
    if (mobSum) {
      const modeLbl = state.opts.mode === 'relational' ? '3 CSVs' : 'Tabela Única';
      const messLbl = state.opts.messiness === 'clean' ? 'Limpo' : state.opts.messiness === 'chaotic' ? 'Caótico' : 'Realista';
      const sepLbl = state.opts.separator === 'tab' ? 'TAB' : state.opts.separator;
      mobSum.textContent = `${U.formatNumberBR(state.opts.rows)} linhas • ${modeLbl} • ${messLbl} • sep "${sepLbl}"`;
    }
  }

  // --- Dataset Generation & Rendering ---
  function runGeneration(toastMsg) {
    state.dataset = DF.engine.generateDataset(state.opts, state.customCfg);
    state.activeTableIdx = 0;
    state.previewPage = 1;
    state.previewSearch = '';
    const searchEl = document.getElementById('preview-search');
    if (searchEl) searchEl.value = '';
    renderDatasetWorkspace();
    if (toastMsg) showToast(toastMsg);
  }

  function renderDatasetWorkspace() {
    const ds = state.dataset;
    if (!ds) return;

    // Hero
    document.getElementById('hero-theme-dot').style.background = ds.theme.accent || '#0d9488';
    document.getElementById('hero-theme-title').textContent = ds.theme.name;
    document.getElementById('hero-mode-badge').textContent = ds.isRelational
      ? `Pacote Relacional (${ds.tables.length} CSVs)`
      : 'Tabela Única (.csv)';
    document.getElementById('hero-theme-desc').textContent = ds.theme.summary;
    document.getElementById('hero-skill-chips').innerHTML = (ds.theme.pandasSkills || [])
      .map((s) => `<span class="skill-chip">${U.escapeHtml(s)}</span>`)
      .join('');

    const dlLabel = document.getElementById('btn-download-csv-label');
    dlLabel.textContent = ds.isRelational
      ? `Baixar ${ds.tables.length} CSVs (.ZIP)`
      : `Baixar ${ds.tables[0].filename}`;

    // KPIs
    const a = ds.audit;
    const totalIssues = a.nullsInjected + a.duplicatesInjected + a.messyTextInjected + a.outliersInjected + a.mixedDatesInjected;
    document.getElementById('kpi-strip').innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">Linhas (${ds.isRelational ? 'Tabela Fato' : 'Total'})</div>
        <div class="kpi-value">${U.formatNumberBR(ds.totalRows)}</div>
        <div class="kpi-sub">Seed #${ds.opts.seed}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">${ds.isRelational ? 'Tabelas / Colunas Fato' : 'Colunas'}</div>
        <div class="kpi-value">${ds.isRelational ? ds.tables.length + ' / ' + ds.tables[0].columns.length : ds.tables[0].columns.length}</div>
        <div class="kpi-sub">${ds.isRelational ? 'Pronto p/ pd.merge()' : 'Tipos variados'}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Tamanho Estimado</div>
        <div class="kpi-value">${U.formatBytes(ds.totalBytes)}</div>
        <div class="kpi-sub">Sep: "${ds.opts.separator === 'tab' ? 'TAB' : ds.opts.separator}" • Dec: "${ds.opts.decimal}"</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Anomalias de Limpeza</div>
        <div class="kpi-value ${totalIssues > 0 ? 'warn' : 'ok'}">${U.formatNumberBR(totalIssues)}</div>
        <div class="kpi-sub">${totalIssues > 0 ? a.nullsInjected + ' nulos • ' + a.duplicatesInjected + ' dups' : 'Base 100% limpa'}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Tempo de Geração</div>
        <div class="kpi-value">${ds.elapsedMs} ms</div>
        <div class="kpi-sub">100% local no navegador</div>
      </div>
    `;

    renderPreviewTab();
    renderSchemaTab();
    renderPandasTab();
    renderRelatedProjectsTab();
  }

  function renderPreviewTab() {
    const ds = state.dataset;
    const tbl = ds.tables[state.activeTableIdx] || ds.tables[0];

    // Table switcher pills
    const switcher = document.getElementById('table-switcher');
    const dlActiveBtn = document.getElementById('btn-download-active-table');
    if (ds.isRelational) {
      switcher.innerHTML = ds.tables.map((t, idx) => `
        <button type="button" class="table-pill ${idx === state.activeTableIdx ? 'active' : ''}" data-tbl-idx="${idx}">
          ${U.escapeHtml(t.filename)} (${U.formatNumberBR(t.rows.length)})
        </button>
      `).join('');
      switcher.querySelectorAll('.table-pill').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.activeTableIdx = Number(btn.dataset.tblIdx);
          state.previewPage = 1;
          renderPreviewTab();
          renderSchemaTab();
        });
      });
      dlActiveBtn.classList.remove('hidden');
    } else {
      switcher.innerHTML = `<span class="table-pill active">${U.escapeHtml(tbl.filename)}</span>`;
      dlActiveBtn.classList.add('hidden');
    }

    // Filter rows by preview search
    const q = state.previewSearch.trim().toLowerCase();
    let filtered = tbl.rows;
    if (q) {
      filtered = tbl.rows.filter((r) => {
        for (let i = 0; i < tbl.columns.length; i++) {
          const v = r[tbl.columns[i].name];
          if (v !== null && v !== undefined && String(v).toLowerCase().includes(q)) return true;
        }
        return false;
      });
    }

    const totalPages = Math.max(1, Math.ceil(filtered.length / state.previewPageSize));
    if (state.previewPage > totalPages) state.previewPage = totalPages;
    const startIdx = (state.previewPage - 1) * state.previewPageSize;
    const pageRows = filtered.slice(startIdx, startIdx + state.previewPageSize);

    // Header
    document.getElementById('preview-thead').innerHTML = `<tr>${
      tbl.columns.map((c) => `<th><div class="th-inner"><span>${U.escapeHtml(c.name)}</span><span class="th-dtype">${U.escapeHtml(c.dtype)}</span></div></th>`).join('')
    }</tr>`;

    // Body
    if (pageRows.length === 0) {
      document.getElementById('preview-tbody').innerHTML = `<tr><td colspan="${tbl.columns.length}" style="text-align:center;padding:24px;color:var(--text-muted)">Nenhum registro encontrado para "${U.escapeHtml(state.previewSearch)}".</td></tr>`;
    } else {
      document.getElementById('preview-tbody').innerHTML = pageRows.map((row) => {
        const tds = tbl.columns.map((col) => {
          const val = row[col.name];
          if (val === null || val === undefined || val === '' || val === 'N/A') {
            return `<td><span class="cell-null">${val === 'N/A' ? 'N/A' : 'NaN'}</span></td>`;
          }
          if (typeof val === 'boolean') {
            return `<td class="${val ? 'cell-bool-true' : 'cell-bool-false'}">${val ? 'True' : 'False'}</td>`;
          }
          if (typeof val === 'number') {
            const txt = ds.opts.decimal === ',' ? String(val).replace('.', ',') : String(val);
            return `<td class="cell-num">${U.escapeHtml(txt)}</td>`;
          }
          const str = String(val);
          const hasMessySpace = str !== str.trim();
          const hasBrDate = col.role === 'date' && /^\d{2}\/\d{2}\/\d{4}$/.test(str);
          if (hasMessySpace || hasBrDate) {
            return `<td><span class="cell-messy" title="${hasBrDate ? 'Formato misto DD/MM/YYYY injetado' : 'Espaços extras injetados'}">${U.escapeHtml(str.replace(/ /g, '\u00A0'))}</span></td>`;
          }
          return `<td title="${U.escapeHtml(str)}">${U.escapeHtml(str)}</td>`;
        }).join('');
        return `<tr>${tds}</tr>`;
      }).join('');
    }

    const endShow = Math.min(filtered.length, startIdx + pageRows.length);
    document.getElementById('preview-meta').textContent =
      `Mostrando ${filtered.length ? startIdx + 1 : 0}–${endShow} de ${U.formatNumberBR(filtered.length)} linhas` +
      (q ? ` (filtrado de ${U.formatNumberBR(tbl.rows.length)})` : '');
    document.getElementById('page-indicator').textContent = `${state.previewPage} / ${totalPages}`;
    document.getElementById('btn-prev-page').disabled = state.previewPage <= 1;
    document.getElementById('btn-next-page').disabled = state.previewPage >= totalPages;
  }

  function renderSchemaTab() {
    const ds = state.dataset;
    const tbl = ds.tables[state.activeTableIdx] || ds.tables[0];
    const a = ds.audit;
    const totalIssues = a.nullsInjected + a.duplicatesInjected + a.messyTextInjected + a.outliersInjected + a.mixedDatesInjected;

    const banner = document.getElementById('audit-banner');
    if (totalIssues === 0) {
      banner.className = 'audit-banner is-clean';
      banner.innerHTML = `
        <div class="audit-title">Base gerada em modo Limpo (0 anomalias artificiais)</div>
        <div style="font-size:12.5px;color:var(--text-secondary)">Quer praticar limpeza de dados com <code>fillna</code>, <code>drop_duplicates</code> e <code>str.strip</code>? Troque o nível de limpeza no menu esquerdo para <strong>Realista</strong> ou <strong>Caótico</strong>.</div>`;
    } else {
      banner.className = 'audit-banner has-issues';
      banner.innerHTML = `
        <div class="audit-title">Relatório de Desafios de Limpeza Injetados na Tabela Principal (para você conferir no Pandas!)</div>
        <div class="audit-chips">
          <span class="audit-chip"><strong>${a.nullsInjected}</strong> nulos / N/A</span>
          <span class="audit-chip"><strong>${a.duplicatesInjected}</strong> linhas duplicadas</span>
          <span class="audit-chip"><strong>${a.messyTextInjected}</strong> textos com espaço/caixa mista</span>
          <span class="audit-chip"><strong>${a.outliersInjected}</strong> outliers numéricos</span>
          <span class="audit-chip"><strong>${a.mixedDatesInjected}</strong> datas em formato misto BR</span>
        </div>`;
    }

    document.getElementById('schema-tbody').innerHTML = tbl.profile.map((p) => {
      const comp = Math.max(0, Math.round((100 - p.nullPct) * 10) / 10);
      const statsStr = p.min !== null
        ? `min ${p.min} • méd ${p.mean} • máx ${p.max}`
        : (p.topVal ? `Top: "${p.topVal}" (${p.topCount}×)` : '—');
      return `
        <tr>
          <td><code style="font-weight:700">${U.escapeHtml(p.name)}</code></td>
          <td><span class="dtype-badge">${U.escapeHtml(p.dtype)}</span></td>
          <td>
            <div class="completeness-bar">
              <div class="bar-track"><div class="bar-fill ${p.nullPct > 3 ? 'warn' : ''}" style="width:${comp}%"></div></div>
              <span class="mono" style="font-size:11.5px">${comp}%</span>
            </div>
          </td>
          <td class="cell-num">${U.formatNumberBR(p.uniqueCount)}</td>
          <td style="font-size:12px;color:var(--text-secondary)">${U.escapeHtml(statsStr)}</td>
          <td style="white-space:normal;min-width:220px;color:var(--text-secondary)">${U.escapeHtml(p.desc)}</td>
        </tr>`;
    }).join('');
  }

  function renderPandasTab() {
    const ds = state.dataset;
    const script = DF.engine.buildPandasScript(ds);
    document.getElementById('pandas-code-output').textContent = script;

    const exList = document.getElementById('exercises-list');
    const exercises = ds.theme.exercises || [];
    exList.innerHTML = exercises.map((ex, idx) => `
      <div class="exercise-card">
        <div class="ex-top">
          <span class="ex-title">${idx + 1}. ${U.escapeHtml(ex.title)}</span>
          <span class="badge ${levelBadgeClass(ex.level)}">${U.escapeHtml(ex.level)}</span>
        </div>
        <p class="ex-prompt">${U.escapeHtml(ex.prompt)}</p>
        <div class="ex-actions">
          <button type="button" class="btn-secondary btn-sm" data-toggle-hint="${idx}">Ver Dica</button>
          <button type="button" class="btn-secondary btn-sm" data-toggle-sol="${idx}">Ver Solução</button>
        </div>
        <div class="ex-reveal hidden" id="ex-hint-${idx}">
          <strong>Dica:</strong> ${U.escapeHtml(ex.hint)}
        </div>
        <div class="ex-reveal hidden" id="ex-sol-${idx}">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <strong>Solução sugerida em Pandas:</strong>
            <button type="button" class="btn-link" data-copy-sol="${idx}">Copiar</button>
          </div>
          <pre><code>${U.escapeHtml(ex.solution)}</code></pre>
        </div>
      </div>
    `).join('');

    exList.querySelectorAll('[data-toggle-hint]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const box = document.getElementById('ex-hint-' + btn.dataset.toggleHint);
        box.classList.toggle('hidden');
      });
    });

    exList.querySelectorAll('[data-toggle-sol]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const box = document.getElementById('ex-sol-' + btn.dataset.toggleSol);
        box.classList.toggle('hidden');
      });
    });

    exList.querySelectorAll('[data-copy-sol]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const sol = exercises[Number(btn.dataset.copySol)].solution;
        await U.copyToClipboard(sol);
        showToast('Solução copiada para a área de transferência!');
      });
    });
  }

  function renderRelatedProjectsTab() {
    const ds = state.dataset;
    let related = DF.projectsData.projectsForTheme(ds.theme.id);
    // If custom theme, show versatile top starter projects (CSV + Hybrid + API)
    if (related.length === 0) {
      related = DF.projectsData.projects.slice(0, 4);
    }
    document.getElementById('related-projects-count').textContent = related.length;
    const grid = document.getElementById('related-projects-grid');
    grid.innerHTML = related.map((p) => buildProjectCardHtml(p, true)).join('');
    bindProjectCardEvents(grid);
  }

  // --- Projects View & Blueprint Modal ---
  function getProjectProgress(project) {
    const done = state.completedSteps[project.id] || [];
    const total = project.steps.length;
    return { doneCount: done.length, total, pct: total ? Math.round((done.length / total) * 100) : 0 };
  }

  function buildProjectCardHtml(p, compact) {
    const isSaved = state.savedProjects.has(p.id);
    const prog = getProjectProgress(p);
    const themeObj = p.themeId ? DF.themes.byId(p.themeId) : null;
    const flowHtml = p.architecture
      .map((a) => `<span>${U.escapeHtml(a.stage)}</span>`)
      .join('<span class="mini-flow-arrow">→</span>');

    return `
      <article class="project-card">
        <div class="project-card-top">
          <div class="badge-row">
            ${sourceBadge(p.sourceType)}
            <span class="badge ${levelBadgeClass(p.level)}">${U.escapeHtml(p.level)}</span>
            ${p.tier ? `<span class="badge badge-tier">${U.escapeHtml(p.tier)}</span>` : ''}
            ${p.cloudOrPlatform ? '<span class="badge badge-cloud">Databricks / Nuvem</span>' : ''}
            ${p.powerBi ? '<span class="badge badge-pbi">Power BI</span>' : ''}
            ${themeObj ? `<span class="badge badge-neutral">${U.escapeHtml(themeObj.shortName)}</span>` : ''}
          </div>
          <button type="button" class="star-btn ${isSaved ? 'saved' : ''}" data-star-project="${p.id}" title="${isSaved ? 'Remover dos favoritos' : 'Favoritar projeto'}">
            ${isSaved ? ICONS.starFilled : ICONS.star}
          </button>
        </div>

        <h3 class="project-title">${U.escapeHtml(p.title)}</h3>
        <p class="project-problem">${U.escapeHtml(p.businessProblem)}</p>

        <div class="mini-flow" title="Fluxo da arquitetura">${flowHtml}</div>

        <div class="stack-row">
          ${p.stack.slice(0, compact ? 4 : 6).map((s) => `<span class="stack-tag">${U.escapeHtml(s)}</span>`).join('')}
        </div>

        <div class="project-progress-row">
          <div class="bar-track"><div class="bar-fill" style="width:${prog.pct}%"></div></div>
          <span>${prog.doneCount}/${prog.total} passos</span>
          <span>• ${U.escapeHtml(p.duration)}</span>
        </div>

        <div class="project-card-actions">
          <button type="button" class="btn-primary btn-sm" data-open-project="${p.id}">Ver Arquitetura &amp; Passos</button>
          ${p.recommendedCsvPreset ? `<button type="button" class="btn-secondary btn-sm" data-preset-project="${p.id}">Gerar CSV Ideal</button>` : ''}
        </div>
      </article>
    `;
  }

  function bindProjectCardEvents(container) {
    container.querySelectorAll('[data-open-project]').forEach((btn) => {
      btn.addEventListener('click', () => openProjectModal(btn.dataset.openProject));
    });

    container.querySelectorAll('[data-star-project]').forEach((btn) => {
      btn.addEventListener('click', () => {
        toggleSaveProject(btn.dataset.starProject);
      });
    });

    container.querySelectorAll('[data-preset-project]').forEach((btn) => {
      btn.addEventListener('click', () => {
        applyProjectCsvPreset(btn.dataset.presetProject);
      });
    });
  }

  function toggleSaveProject(projectId) {
    if (state.savedProjects.has(projectId)) {
      state.savedProjects.delete(projectId);
      showToast('Projeto removido dos favoritos.');
    } else {
      state.savedProjects.add(projectId);
      showToast('Projeto salvo nos seus favoritos!');
    }
    const savedArr = Array.from(state.savedProjects);
    saveJsonStorage(STORAGE_KEY_SAVED, savedArr);
    if (DF.desktop && DF.desktop.isDesktop) {
      DF.desktop.syncUserState({ savedProjects: savedArr });
    }
    updateSavedBadge();
    renderRelatedProjectsTab();
    if (state.view === 'projects') renderProjectsView();
    if (state.openModalProjectId === projectId) openProjectModal(projectId);
  }

  function updateSavedBadge() {
    document.getElementById('saved-count-badge').textContent = state.savedProjects.size;
  }

  function applyProjectCsvPreset(projectId) {
    const p = DF.projectsData.projects.find((x) => x.id === projectId);
    if (!p || !p.recommendedCsvPreset) return;
    const pre = p.recommendedCsvPreset;
    state.opts.themeId = pre.themeId;
    state.opts.rows = pre.rows;
    state.opts.mode = pre.mode;
    applyMessinessPreset(pre.messiness);
    closeProjectModal();
    renderThemeGrid();
    toggleCustomBuilder();
    switchView('generator');
    switchSubtab('preview');
    runGeneration(`CSV ideal gerado para: ${p.title}`);
  }

  function renderProjectsView() {
    const all = DF.projectsData.projects;
    const f = state.projectFilters;

    // Progress summary & roadmap counts
    let totalStepsDone = 0;
    let totalStepsAll = 0;
    let countInit = 0, countMid = 0, countAdv = 0, countPbi = 0, countCloud = 0;
    all.forEach((p) => {
      totalStepsAll += p.steps.length;
      totalStepsDone += (state.completedSteps[p.id] || []).length;
      if (p.level === 'Iniciante') countInit++;
      else if (p.level === 'Intermediário') countMid++;
      else countAdv++;
      if (p.powerBi) countPbi++;
      if (p.cloudOrPlatform) countCloud++;
    });
    document.getElementById('count-level-iniciante').textContent = `${countInit} projetos`;
    document.getElementById('count-level-intermediario').textContent = `${countMid} projetos`;
    document.getElementById('count-level-avancado').textContent = `${countAdv} projetos`;
    document.getElementById('projects-progress-summary').innerHTML = `
      <div class="summary-metric"><strong>${all.length}</strong><span>Projetos</span></div>
      <div class="summary-metric"><strong>${countPbi}</strong><span>Power BI</span></div>
      <div class="summary-metric"><strong>${countCloud}</strong><span>Databricks/Nuvem</span></div>
      <div class="summary-metric"><strong>${totalStepsDone}/${totalStepsAll}</strong><span>Passos feitos</span></div>
    `;

    // Sync roadmap & filter pills UI
    document.querySelectorAll('#roadmap-strip .roadmap-step').forEach((b) => {
      b.classList.toggle('active', b.dataset.roadmapLevel === f.level);
    });
    document.querySelectorAll('#project-source-filters .filter-pill').forEach((b) => {
      b.classList.toggle('active', b.dataset.source === f.source);
    });
    document.querySelectorAll('#project-level-filters .filter-pill').forEach((b) => {
      b.classList.toggle('active', b.dataset.level === f.level);
    });
    document.querySelectorAll('#project-tier-filters .filter-pill').forEach((b) => {
      b.classList.toggle('active', b.dataset.tier === f.tier);
    });
    const pbiBtn = document.getElementById('btn-filter-powerbi');
    if (pbiBtn) {
      pbiBtn.classList.toggle('active', !!f.powerBiOnly);
      pbiBtn.textContent = `Dashboard Power BI (${countPbi})`;
    }
    const cloudBtn = document.getElementById('btn-filter-cloud');
    if (cloudBtn) {
      cloudBtn.classList.toggle('active', !!f.cloudOnly);
      cloudBtn.textContent = `Databricks & Nuvem (${countCloud})`;
    }
    document.getElementById('project-theme-filter').value = f.themeId;

    const q = f.search.trim().toLowerCase();
    const filtered = all.filter((p) => {
      if (f.source === 'saved') {
        if (!state.savedProjects.has(p.id)) return false;
      } else if (f.source !== 'all' && p.sourceType !== f.source) {
        return false;
      }
      if (f.level !== 'all' && p.level !== f.level) return false;
      if (f.tier !== 'all' && p.tier !== f.tier) return false;
      if (f.powerBiOnly && !p.powerBi) return false;
      if (f.cloudOnly && !p.cloudOrPlatform) return false;
      if (f.themeId !== 'all' && p.themeId !== f.themeId) return false;
      if (q) {
        const hay = [
          p.title, p.businessProblem, p.level, p.tier || '',
          p.powerBi ? 'power bi powerbi dashboard dax' : '',
          p.cloudOrPlatform ? 'databricks nuvem cloud aws gcp azure' : '',
          ...p.stack,
          ...p.architecture.map((a) => a.stage + ' ' + a.label),
          ...(p.apiIds || []).map((id) => (DF.projectsData.apiById(id) || {}).name || '')
        ].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const resCounter = document.getElementById('projects-results-counter');
    if (resCounter) resCounter.textContent = `Exibindo ${filtered.length} de ${all.length} projetos`;

    const grid = document.getElementById('projects-grid');
    if (filtered.length === 0) {
      grid.innerHTML = `<div class="empty-state">Nenhum projeto encontrado com os filtros selecionados. Tente limpar a busca ou trocar a origem dos dados.</div>`;
      return;
    }
    grid.innerHTML = filtered.map((p) => buildProjectCardHtml(p, false)).join('');
    bindProjectCardEvents(grid);
  }

  function openProjectModal(projectId) {
    const p = DF.projectsData.projects.find((x) => x.id === projectId);
    if (!p) return;
    state.openModalProjectId = projectId;

    const isSaved = state.savedProjects.has(p.id);
    const doneSet = new Set(state.completedSteps[p.id] || []);
    const themeObj = p.themeId ? DF.themes.byId(p.themeId) : null;
    const apis = (p.apiIds || []).map((id) => DF.projectsData.apiById(id)).filter(Boolean);

    document.getElementById('modal-project-badges').innerHTML = `
      ${sourceBadge(p.sourceType)}
      <span class="badge ${levelBadgeClass(p.level)}">${U.escapeHtml(p.level)}</span>
      ${p.tier ? `<span class="badge badge-tier">Escopo: ${U.escapeHtml(p.tier)}</span>` : ''}
      ${p.cloudOrPlatform ? '<span class="badge badge-cloud">Databricks / Nuvem</span>' : ''}
      ${p.powerBi ? '<span class="badge badge-pbi">Pronto para Power BI</span>' : ''}
      <span class="badge badge-neutral">${U.escapeHtml(p.duration)}</span>
      <span class="badge badge-neutral">${U.escapeHtml(p.impact)}</span>
      ${themeObj ? `<span class="badge badge-csv">Tema: ${U.escapeHtml(themeObj.shortName)}</span>` : ''}
    `;
    document.getElementById('modal-project-title').textContent = p.title;

    const archHtml = p.architecture.map((node, idx) => `
      <div class="arch-node">
        <div class="arch-stage">${U.escapeHtml(node.stage)}</div>
        <div class="arch-label">${U.escapeHtml(node.label)}</div>
      </div>
      ${idx < p.architecture.length - 1 ? '<div class="arch-arrow">→</div>' : ''}
    `).join('');

    const apisHtml = apis.length ? `
      <div class="modal-section">
        <h3>APIs Públicas Utilizadas</h3>
        <div class="pill-group">
          ${apis.map((a) => `<button type="button" class="api-proj-chip" data-jump-api="${a.id}">${U.escapeHtml(a.name)} — Ver código Python →</button>`).join('')}
        </div>
      </div>` : '';

    const pbiHtml = p.powerBiGuide ? `
      <div class="modal-section">
        <h3>Guia de Dashboard no Power BI</h3>
        <div class="pbi-guide-box">
          <div><strong>Conexão recomendada:</strong> ${U.escapeHtml(p.powerBiGuide.connection)}</div>
          <div>
            <strong>Medidas DAX sugeridas:</strong>
            <div class="pbi-dax-list" style="margin-top:6px">
              ${p.powerBiGuide.daxMeasures.map((m) => `<div class="pbi-dax-item">${U.escapeHtml(m)}</div>`).join('')}
            </div>
          </div>
          <div>
            <strong>Visuais &amp; Páginas do Painel:</strong>
            <ul class="bullet-list" style="margin-top:6px">
              ${p.powerBiGuide.visuals.map((v) => `<li>${U.escapeHtml(v)}</li>`).join('')}
            </ul>
          </div>
        </div>
      </div>` : '';

    document.getElementById('modal-project-body').innerHTML = `
      <div class="modal-section">
        <h3>Problema de Negócio</h3>
        <p>${U.escapeHtml(p.businessProblem)}</p>
      </div>

      <div class="modal-section">
        <h3>Arquitetura do Pipeline</h3>
        <div class="arch-pipeline">${archHtml}</div>
      </div>

      <div class="modal-section">
        <h3>Stack Recomendada</h3>
        <div class="stack-row">
          ${p.stack.map((s) => `<span class="stack-tag">${U.escapeHtml(s)}</span>`).join('')}
        </div>
      </div>

      ${apisHtml}
      ${pbiHtml}

      <div class="modal-section">
        <h3>Checklist de Implementação (${doneSet.size}/${p.steps.length} concluídos)</h3>
        <div class="checklist">
          ${p.steps.map((st, idx) => `
            <label class="checklist-item ${doneSet.has(idx) ? 'done' : ''}">
              <input type="checkbox" data-step-idx="${idx}" ${doneSet.has(idx) ? 'checked' : ''} />
              <span><strong>Passo ${idx + 1}:</strong> ${U.escapeHtml(st)}</span>
            </label>
          `).join('')}
        </div>
      </div>

      <div class="field-grid-2">
        <div class="modal-section">
          <h3>Qualidade de Dados &amp; Engenharia</h3>
          <ul class="bullet-list">
            ${p.dataQuality.map((q) => `<li>${U.escapeHtml(q)}</li>`).join('')}
          </ul>
        </div>
        <div class="modal-section">
          <h3>Entregáveis de Portfólio</h3>
          <ul class="bullet-list">
            ${p.portfolioDeliverables.map((d) => `<li>${U.escapeHtml(d)}</li>`).join('')}
          </ul>
        </div>
      </div>
    `;

    document.getElementById('modal-project-footer').innerHTML = `
      <div class="modal-footer-group">
        ${p.recommendedCsvPreset ? `<button type="button" class="btn-primary" id="modal-btn-preset">Gerar CSV Ideal no Gerador</button>` : ''}
        <button type="button" class="btn-secondary desktop-only" id="modal-btn-scaffold">Criar Pasta do Projeto</button>
        <button type="button" class="btn-secondary" id="modal-btn-readme">Copiar Template README.md</button>
      </div>
      <button type="button" class="btn-secondary" id="modal-btn-star">
        ${isSaved ? '★ Salvo nos Favoritos' : '☆ Favoritar Projeto'}
      </button>
    `;

    const modal = document.getElementById('project-modal');
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';

    // Bind checklist (preserve modal scroll position cleanly!)
    modal.querySelectorAll('[data-step-idx]').forEach((chk) => {
      chk.addEventListener('change', () => {
        const bodyEl = document.getElementById('modal-project-body');
        const prevScroll = bodyEl ? bodyEl.scrollTop : 0;
        const idx = Number(chk.dataset.stepIdx);
        const set = new Set(state.completedSteps[p.id] || []);
        if (chk.checked) set.add(idx);
        else set.delete(idx);
        state.completedSteps[p.id] = Array.from(set);
        saveJsonStorage(STORAGE_KEY_STEPS, state.completedSteps);
        if (DF.desktop && DF.desktop.isDesktop) {
          DF.desktop.syncUserState({ completedSteps: state.completedSteps });
        }
        openProjectModal(p.id);
        if (bodyEl) bodyEl.scrollTop = prevScroll;
        if (state.view === 'projects') renderProjectsView();
        renderRelatedProjectsTab();
      });
    });

    modal.querySelectorAll('[data-jump-api]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const api = DF.projectsData.apiById(btn.dataset.jumpApi);
        closeProjectModal();
        state.apiFilters.auth = 'all';
        state.apiFilters.category = 'Todas';
        state.apiFilters.search = api ? api.name.split(' ')[0] : '';
        document.getElementById('api-search').value = state.apiFilters.search;
        switchView('apis');
      });
    });

    const presetBtn = document.getElementById('modal-btn-preset');
    if (presetBtn) presetBtn.addEventListener('click', () => applyProjectCsvPreset(p.id));

    const scaffoldBtn = document.getElementById('modal-btn-scaffold');
    if (scaffoldBtn) {
      scaffoldBtn.addEventListener('click', async () => {
        if (DF.desktop && DF.desktop.isDesktop) {
          await DF.desktop.scaffoldProjectFolder(p);
        }
      });
    }

    document.getElementById('modal-btn-readme').addEventListener('click', async () => {
      const md = DF.projectsData.buildProjectReadmeTemplate(p);
      await U.copyToClipboard(md);
      showToast('Template README.md copiado! Cole direto no seu repositório GitHub.');
    });

    document.getElementById('modal-btn-star').addEventListener('click', () => toggleSaveProject(p.id));
  }

  function closeProjectModal() {
    state.openModalProjectId = null;
    document.getElementById('project-modal').classList.add('hidden');
    document.body.style.overflow = '';
  }

  // --- Public APIs View ---
  function renderApisView() {
    const apis = DF.projectsData.apis;
    const freeCount = apis.filter((a) => !a.requiresKey).length;
    const keyCount = apis.filter((a) => !!a.requiresKey).length;

    // Auth pills sync + counts
    document.querySelectorAll('#api-auth-filters .filter-pill').forEach((btn) => {
      const mode = btn.dataset.apiAuth;
      btn.classList.toggle('active', state.apiFilters.auth === mode);
      if (mode === 'all') btn.textContent = `Todas (${apis.length})`;
      else if (mode === 'free') btn.textContent = `Sem Chave (${freeCount})`;
      else if (mode === 'key') btn.textContent = `Com API Key / OAuth2 (${keyCount})`;
    });

    const categories = ['Todas', ...Array.from(new Set(apis.map((a) => a.category)))];
    const catWrap = document.getElementById('api-category-filters');
    catWrap.innerHTML = categories.map((cat) => `
      <button type="button" class="filter-pill ${state.apiFilters.category === cat ? 'active' : ''}" data-api-cat="${U.escapeHtml(cat)}">
        ${U.escapeHtml(cat)}
      </button>
    `).join('');

    catWrap.querySelectorAll('.filter-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.apiFilters.category = btn.dataset.apiCat;
        renderApisView();
      });
    });

    const q = state.apiFilters.search.trim().toLowerCase();
    const filtered = apis.filter((a) => {
      if (state.apiFilters.auth === 'free' && a.requiresKey) return false;
      if (state.apiFilters.auth === 'key' && !a.requiresKey) return false;
      if (state.apiFilters.category !== 'Todas' && a.category !== state.apiFilters.category) return false;
      if (q) {
        const hay = `${a.name} ${a.category} ${a.auth} ${a.description} ${a.engineeringNotes} ${a.format} ${a.requiresKey ? 'api key apikey token oauth' : 'sem chave livre'}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const apiCounter = document.getElementById('apis-results-counter');
    if (apiCounter) apiCounter.textContent = `Exibindo ${filtered.length} de ${apis.length} APIs`;

    const grid = document.getElementById('apis-grid');
    if (filtered.length === 0) {
      grid.innerHTML = `<div class="empty-state">Nenhuma API encontrada com os filtros atuais.</div>`;
      return;
    }

    grid.innerHTML = filtered.map((a) => {
      const linkedProjects = DF.projectsData.projects.filter((p) => (p.apiIds || []).includes(a.id));
      const authBadgeCls = a.requiresKey ? 'badge-intermediario' : 'badge-iniciante';
      return `
        <article class="api-card">
          <div class="api-head">
            <div>
              <h3>${U.escapeHtml(a.name)}</h3>
              <div class="badge-row">
                <span class="badge badge-api">${U.escapeHtml(a.category)}</span>
                <span class="badge ${authBadgeCls}">${U.escapeHtml(a.auth)}</span>
                <span class="badge badge-neutral">${U.escapeHtml(a.format)}</span>
              </div>
            </div>
            <a class="btn-secondary btn-sm" href="${U.escapeHtml(a.docsUrl)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none">Docs ↗</a>
          </div>

          <p class="api-desc">${U.escapeHtml(a.description)}</p>
          <div class="api-note"><strong>Dica de Engenharia:</strong> ${U.escapeHtml(a.engineeringNotes)}</div>

          <div class="endpoint-box">
            <code title="${U.escapeHtml(a.baseUrl)}">${U.escapeHtml(a.baseUrl)}</code>
            <button type="button" class="btn-primary btn-sm desktop-only" data-test-api="${a.id}">${ICONS.zap} Testar ao Vivo</button>
            <button type="button" class="btn-secondary btn-sm" data-copy-url="${a.id}">Copiar URL</button>
          </div>

          <div class="api-snippet-wrap">
            <div class="api-snippet-bar">
              <span>Python (requests + pandas)</span>
              <button type="button" class="btn-link" style="color:#5eead4" data-copy-api-code="${a.id}">Copiar snippet</button>
            </div>
            <pre><code>${U.escapeHtml(a.snippet)}</code></pre>
          </div>

          ${linkedProjects.length ? `
            <div class="api-projects-row">
              <span>Usada em:</span>
              ${linkedProjects.map((p) => `<button type="button" class="api-proj-chip" data-open-api-proj="${p.id}">${U.escapeHtml(p.title)}</button>`).join('')}
            </div>` : ''}
        </article>
      `;
    }).join('');

    grid.querySelectorAll('[data-test-api]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const api = DF.projectsData.apiById(btn.dataset.testApi);
        if (DF.desktop && DF.desktop.isDesktop && api) {
          DF.desktop.openApiTesterModal(api);
        }
      });
    });

    grid.querySelectorAll('[data-copy-url]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const api = DF.projectsData.apiById(btn.dataset.copyUrl);
        await U.copyToClipboard(api.baseUrl);
        showToast(`Endpoint da ${api.name} copiado!`);
      });
    });

    grid.querySelectorAll('[data-copy-api-code]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const api = DF.projectsData.apiById(btn.dataset.copyApiCode);
        await U.copyToClipboard(api.snippet);
        showToast(`Código Python da ${api.name} copiado!`);
      });
    });

    grid.querySelectorAll('[data-open-api-proj]').forEach((btn) => {
      btn.addEventListener('click', () => openProjectModal(btn.dataset.openApiProj));
    });
  }

  // --- Wire Global Event Listeners ---
  function bindEvents() {
    // Top navigation
    document.querySelectorAll('.nav-pill').forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });
    document.getElementById('brand-home').addEventListener('click', () => switchView('generator'));

    document.getElementById('btn-theme-toggle').addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      applyUiTheme(current === 'dark' ? 'light' : 'dark');
    });

    document.getElementById('btn-saved-projects').addEventListener('click', () => {
      state.projectFilters.source = 'saved';
      switchView('projects');
    });

    // Subtabs
    document.querySelectorAll('.subtab').forEach((btn) => {
      btn.addEventListener('click', () => switchSubtab(btn.dataset.subtab));
    });

    // Mode segmented
    document.querySelectorAll('#mode-segmented .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.disabled) return;
        state.opts.mode = btn.dataset.mode;
        syncControlsFromState();
        runGeneration();
      });
    });

    // Rows slider & presets
    const rowsRange = document.getElementById('rows-range');
    rowsRange.addEventListener('input', () => {
      state.opts.rows = Number(rowsRange.value);
      syncControlsFromState();
    });
    rowsRange.addEventListener('change', () => runGeneration());

    document.querySelectorAll('#rows-presets .mini-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.opts.rows = Number(btn.dataset.rows);
        syncControlsFromState();
        runGeneration();
      });
    });

    // Dates & Seed
    document.getElementById('date-start').addEventListener('change', (e) => {
      if (e.target.value) {
        state.opts.dateStart = e.target.value;
        runGeneration();
      }
    });
    document.getElementById('date-end').addEventListener('change', (e) => {
      if (e.target.value) {
        state.opts.dateEnd = e.target.value;
        runGeneration();
      }
    });
    document.getElementById('seed-input').addEventListener('change', (e) => {
      state.opts.seed = Math.max(1, Number(e.target.value) || 42);
      runGeneration();
    });
    document.getElementById('btn-random-seed').addEventListener('click', () => {
      state.opts.seed = Math.floor(Math.random() * 90000) + 1000;
      syncControlsFromState();
      runGeneration(`Nova semente #${state.opts.seed} gerada!`);
    });

    // Messiness presets & granular checkboxes
    document.querySelectorAll('#messiness-segmented .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        applyMessinessPreset(btn.dataset.messiness);
        runGeneration();
      });
    });

    const dirtyBindings = [
      ['chk-nulls', 'dirtyNulls'],
      ['chk-dups', 'dirtyDuplicates'],
      ['chk-text', 'dirtyText'],
      ['chk-outliers', 'dirtyOutliers'],
      ['chk-dates', 'dirtyDates']
    ];
    dirtyBindings.forEach(([id, key]) => {
      document.getElementById(id).addEventListener('change', (e) => {
        state.opts[key] = e.target.checked;
        state.opts.customDirtyOverride = true;
        runGeneration();
      });
    });

    // Format options
    document.getElementById('sep-select').addEventListener('change', (e) => {
      state.opts.separator = e.target.value;
      runGeneration();
    });
    document.getElementById('dec-select').addEventListener('change', (e) => {
      state.opts.decimal = e.target.value;
      runGeneration();
    });
    document.getElementById('chk-bom').addEventListener('change', (e) => {
      state.opts.bom = e.target.checked;
      runGeneration();
    });

    // Custom theme builder controls
    document.getElementById('custom-theme-title').addEventListener('input', (e) => {
      state.customCfg.title = e.target.value;
    });
    document.getElementById('btn-add-custom-col').addEventListener('click', () => {
      state.customCfg.columns.push({
        name: 'coluna_' + (state.customCfg.columns.length + 1),
        type: 'category',
        values: 'Opção 1, Opção 2, Opção 3'
      });
      renderCustomBuilder();
    });

    // Mobile collapsible advanced CSV options
    const mobToggle = document.getElementById('btn-mobile-config-toggle');
    const mobBlocks = document.getElementById('config-advanced-blocks');
    if (mobToggle && mobBlocks) {
      mobToggle.addEventListener('click', () => {
        const isOpen = mobBlocks.classList.toggle('mobile-open');
        mobToggle.setAttribute('aria-expanded', String(isOpen));
        const panel = mobToggle.closest('.config-panel');
        if (panel) panel.classList.toggle('mobile-expanded', isOpen);
      });
    }

    // Primary generate button
    document.getElementById('btn-generate').addEventListener('click', () => {
      runGeneration('Dataset atualizado com sucesso!');
    });

    // Downloads
    document.getElementById('btn-download-csv').addEventListener('click', async () => {
      const ds = state.dataset;
      if (!ds) return;
      const isDesk = !!(DF.desktop && DF.desktop.isDesktop);
      if (ds.isRelational) {
        const zipBlob = U.buildZipBlob(ds.tables.map((t) => ({ name: t.filename, content: t.csvText })));
        await U.triggerDownload(zipBlob, `${ds.theme.fileBase}_relacional_${ds.opts.rows}linhas.zip`);
        if (!isDesk) showToast(`Pacote ZIP com ${ds.tables.length} CSVs baixado!`);
      } else {
        await DF.engine.downloadSingleCsv(ds.tables[0]);
        if (!isDesk) showToast(`Arquivo ${ds.tables[0].filename} baixado!`);
      }
    });

    document.getElementById('btn-download-active-table').addEventListener('click', async () => {
      const tbl = state.dataset && state.dataset.tables[state.activeTableIdx];
      if (!tbl) return;
      const isDesk = !!(DF.desktop && DF.desktop.isDesktop);
      await DF.engine.downloadSingleCsv(tbl);
      if (!isDesk) showToast(`Tabela ${tbl.filename} baixada!`);
    });

    document.getElementById('btn-download-kit').addEventListener('click', async () => {
      if (!state.dataset) return;
      const isDesk = !!(DF.desktop && DF.desktop.isDesktop);
      await DF.engine.downloadStudyKitZip(state.dataset);
      if (!isDesk) showToast('Kit de Estudo (.ZIP) com CSV + .py + .ipynb + dicionário baixado!');
    });

    document.getElementById('btn-copy-pandas').addEventListener('click', async () => {
      const script = DF.engine.buildPandasScript(state.dataset);
      await U.copyToClipboard(script);
      showToast('Script Pandas copiado!');
    });

    document.getElementById('btn-download-ipynb').addEventListener('click', async () => {
      const ipynb = DF.engine.buildJupyterNotebook(state.dataset);
      const blob = new Blob([ipynb], { type: 'application/json;charset=utf-8' });
      const isDesk = !!(DF.desktop && DF.desktop.isDesktop);
      await U.triggerDownload(blob, `estudo_pandas_${state.dataset.theme.fileBase}.ipynb`);
      if (!isDesk) showToast('Notebook Jupyter (.ipynb) baixado! Pronto para Colab ou VS Code.');
    });

    // Preview search & pagination
    document.getElementById('preview-search').addEventListener('input', (e) => {
      state.previewSearch = e.target.value;
      state.previewPage = 1;
      renderPreviewTab();
    });
    document.getElementById('btn-prev-page').addEventListener('click', () => {
      if (state.previewPage > 1) {
        state.previewPage--;
        renderPreviewTab();
      }
    });
    document.getElementById('btn-next-page').addEventListener('click', () => {
      state.previewPage++;
      renderPreviewTab();
    });

    // Jump to all projects from related tab
    document.getElementById('btn-goto-all-projects').addEventListener('click', () => {
      state.projectFilters.source = 'all';
      state.projectFilters.level = 'all';
      state.projectFilters.themeId = 'all';
      switchView('projects');
    });

    // Projects view filters & roadmap progression cards
    document.querySelectorAll('#roadmap-strip .roadmap-step').forEach((btn) => {
      btn.addEventListener('click', () => {
        const lvl = btn.dataset.roadmapLevel;
        state.projectFilters.level = state.projectFilters.level === lvl ? 'all' : lvl;
        renderProjectsView();
      });
    });

    document.getElementById('btn-filter-powerbi').addEventListener('click', () => {
      state.projectFilters.powerBiOnly = !state.projectFilters.powerBiOnly;
      renderProjectsView();
    });

    document.getElementById('btn-filter-cloud').addEventListener('click', () => {
      state.projectFilters.cloudOnly = !state.projectFilters.cloudOnly;
      renderProjectsView();
    });

    document.querySelectorAll('#project-tier-filters .filter-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.projectFilters.tier = btn.dataset.tier;
        renderProjectsView();
      });
    });

    document.querySelectorAll('#project-source-filters .filter-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.projectFilters.source = btn.dataset.source;
        renderProjectsView();
      });
    });
    document.querySelectorAll('#project-level-filters .filter-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.projectFilters.level = btn.dataset.level;
        renderProjectsView();
      });
    });

    const themeFilterSelect = document.getElementById('project-theme-filter');
    DF.themes.list.forEach((t) => {
      const opt = document.createElement('option');
      opt.value = t.id;
      opt.textContent = t.name;
      themeFilterSelect.appendChild(opt);
    });
    themeFilterSelect.addEventListener('change', (e) => {
      state.projectFilters.themeId = e.target.value;
      renderProjectsView();
    });

    document.getElementById('btn-sync-current-theme').addEventListener('click', () => {
      if (state.opts.themeId === 'custom') {
        showToast('Você está no Tema Personalizado — exibindo todos os projetos.');
        state.projectFilters.themeId = 'all';
      } else {
        state.projectFilters.themeId = state.opts.themeId;
        state.projectFilters.source = 'all';
      }
      renderProjectsView();
    });

    document.getElementById('project-search').addEventListener('input', (e) => {
      state.projectFilters.search = e.target.value;
      renderProjectsView();
    });

    // API auth & search
    document.querySelectorAll('#api-auth-filters .filter-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.apiFilters.auth = btn.dataset.apiAuth;
        renderApisView();
      });
    });

    document.getElementById('api-search').addEventListener('input', (e) => {
      state.apiFilters.search = e.target.value;
      renderApisView();
    });

    // Modal close
    document.getElementById('btn-close-modal').addEventListener('click', closeProjectModal);
    document.getElementById('project-modal').addEventListener('click', (e) => {
      if (e.target.id === 'project-modal') closeProjectModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && state.openModalProjectId) closeProjectModal();
    });
  }

  // --- Bootstrap ---
  async function init() {
    hydrateStaticIcons();
    initUiTheme();
    document.getElementById('nav-projects-count').textContent = DF.projectsData.projects.length;
    document.getElementById('nav-apis-count').textContent = DF.projectsData.apis.length;
    const gotoAllBtn = document.getElementById('btn-goto-all-projects');
    if (gotoAllBtn) gotoAllBtn.textContent = `Ver todos os ${DF.projectsData.projects.length} projetos →`;
    updateSavedBadge();
    renderThemeGrid();
    toggleCustomBuilder();
    syncControlsFromState();
    bindEvents();
    runGeneration();

    if (DF.desktop && DF.desktop.isDesktop) {
      const info = await DF.desktop.init();
      if (info) {
        if (info.uiTheme === 'dark' || info.uiTheme === 'light') {
          applyUiTheme(info.uiTheme);
        }
        if (info.userState) {
          if (Array.isArray(info.userState.savedProjects) && info.userState.savedProjects.length > 0) {
            info.userState.savedProjects.forEach((id) => state.savedProjects.add(id));
            saveJsonStorage(STORAGE_KEY_SAVED, Array.from(state.savedProjects));
            updateSavedBadge();
          }
          if (info.userState.completedSteps && typeof info.userState.completedSteps === 'object') {
            state.completedSteps = Object.assign({}, info.userState.completedSteps, state.completedSteps);
            saveJsonStorage(STORAGE_KEY_STEPS, state.completedSteps);
          }
          renderRelatedProjectsTab();
        }
      }
      DF.desktop.runAutomatedSelfTestIfRequested();
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})(window.DataForge);
