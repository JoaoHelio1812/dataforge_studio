/* ============================================================================
 * DataForge Studio Desktop — Native Windows Bridge (WebView2 <-> C# Host)
 * Provides native SaveFileDialog, Folder Picker, Zero-CORS Live API Tester,
 * Project Folder Scaffolder, Native Theme Titlebar Sync & AppData Persistence
 * ============================================================================ */
window.DataForge = window.DataForge || {};

(function (DF) {
  'use strict';

  const isDesktop = !!(
    window.__DATAFORGE_DESKTOP__ ||
    (window.chrome && window.chrome.webview && typeof window.chrome.webview.postMessage === 'function')
  );

  let reqSeq = 0;
  const pending = new Map();
  let appInfoCache = null;

  if (isDesktop && window.chrome && window.chrome.webview) {
    window.chrome.webview.addEventListener('message', (event) => {
      try {
        const msg = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        if (!msg || !msg.id) return;
        const entry = pending.get(msg.id);
        if (!entry) return;
        pending.delete(msg.id);
        if (msg.ok) {
          entry.resolve(msg.data);
        } else {
          entry.reject(new Error(msg.error || 'Erro desconhecido na ponte nativa.'));
        }
      } catch (err) {
        console.error('[DataForge Desktop Bridge]', err);
      }
    });
  }

  function callNative(action, payload) {
    if (!isDesktop || !window.chrome || !window.chrome.webview) {
      return Promise.reject(new Error('Bridge desktop indisponível fora do aplicativo.'));
    }
    const id = 'df_' + (++reqSeq) + '_' + Date.now();
    return new Promise((resolve, reject) => {
      pending.set(id, { resolve, reject });
      try {
        window.chrome.webview.postMessage({
          id: id,
          action: action,
          payload: payload || {}
        });
      } catch (err) {
        pending.delete(id);
        reject(err);
      }
    });
  }

  function getFileDialogFilter(filename) {
    const lower = String(filename || '').toLowerCase();
    if (lower.endsWith('.csv')) return 'Arquivo CSV (*.csv)|*.csv|Todos os arquivos (*.*)|*.*';
    if (lower.endsWith('.tsv')) return 'Arquivo TSV (*.tsv)|*.tsv|Todos os arquivos (*.*)|*.*';
    if (lower.endsWith('.zip')) return 'Pacote ZIP (*.zip)|*.zip|Todos os arquivos (*.*)|*.*';
    if (lower.endsWith('.ipynb')) return 'Notebook Jupyter (*.ipynb)|*.ipynb|Todos os arquivos (*.*)|*.*';
    if (lower.endsWith('.py')) return 'Script Python (*.py)|*.py|Todos os arquivos (*.*)|*.*';
    if (lower.endsWith('.json')) return 'Arquivo JSON (*.json)|*.json|Todos os arquivos (*.*)|*.*';
    if (lower.endsWith('.md')) return 'Arquivo Markdown (*.md)|*.md|Todos os arquivos (*.*)|*.*';
    return 'Todos os arquivos (*.*)|*.*';
  }

  function uint8ToBase64(bytes) {
    let binary = '';
    const sliceSize = 0x8000;
    for (let i = 0; i < bytes.length; i += sliceSize) {
      const sub = bytes.subarray(i, Math.min(i + sliceSize, bytes.length));
      binary += String.fromCharCode.apply(null, sub);
    }
    return btoa(binary);
  }

  async function saveBlobNative(blob, filename, options) {
    const opts = options || {};
    const transferId = 'tr_' + Date.now() + '_' + Math.floor(Math.random() * 100000);
    const hasDefaultDir = !!(appInfoCache && appInfoCache.defaultExportDir);
    const askDialog = opts.forceDialog ? true : !hasDefaultDir;

    const startRes = await callNative('saveFileStart', {
      transferId: transferId,
      filename: filename,
      filter: opts.filter || getFileDialogFilter(filename),
      askDialog: askDialog
    });

    if (startRes && startRes.cancelled) {
      return { cancelled: true };
    }

    try {
      const arrayBuf = await blob.arrayBuffer();
      const bytes = new Uint8Array(arrayBuf);
      const chunkSize = 512 * 1024; // 512 KB binary chunks (~682 KB base64)

      for (let offset = 0; offset < bytes.length; offset += chunkSize) {
        const chunk = bytes.subarray(offset, Math.min(offset + chunkSize, bytes.length));
        await callNative('saveFileChunk', {
          transferId: transferId,
          base64: uint8ToBase64(chunk)
        });
      }

      const finishRes = await callNative('saveFileFinish', { transferId: transferId });
      return finishRes;
    } catch (err) {
      try { await callNative('saveFileAbort', { transferId: transferId }); } catch (_) {}
      throw err;
    }
  }

  function showActionToast(title, subtitle, filePath) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const U = DF.utils;
    const toast = document.createElement('div');
    toast.className = 'toast toast-desktop';
    toast.innerHTML = `
      <div class="toast-desktop-body">
        <strong>${U.escapeHtml(title)}</strong>
        ${subtitle ? `<span class="toast-desktop-sub" title="${U.escapeHtml(subtitle)}">${U.escapeHtml(subtitle)}</span>` : ''}
      </div>
      ${filePath ? `
        <div class="toast-desktop-actions">
          <button type="button" class="toast-action-btn" data-act="explorer">Abrir Pasta</button>
          <button type="button" class="toast-action-btn primary" data-act="open">Abrir</button>
        </div>` : ''}
    `;

    let timer = null;
    const scheduleRemove = () => {
      timer = setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.25s ease';
        setTimeout(() => toast.remove(), 260);
      }, 6500);
    };

    toast.addEventListener('mouseenter', () => { if (timer) clearTimeout(timer); });
    toast.addEventListener('mouseleave', scheduleRemove);

    const expBtn = toast.querySelector('[data-act="explorer"]');
    if (expBtn) {
      expBtn.addEventListener('click', () => {
        callNative('openInExplorer', { path: filePath }).catch(() => {});
      });
    }
    const openBtn = toast.querySelector('[data-act="open"]');
    if (openBtn) {
      openBtn.addEventListener('click', () => {
        callNative('openFile', { path: filePath }).catch(() => {});
      });
    }

    container.appendChild(toast);
    scheduleRemove();
  }

  function shortenFolderLabel(fullPath) {
    if (!fullPath) return 'Perguntar ao salvar';
    const parts = fullPath.replace(/[/\\]+$/, '').split(/[/\\]/);
    return parts[parts.length - 1] || fullPath;
  }

  function updateExportFolderButton() {
    const btn = document.getElementById('btn-desktop-folder');
    const lbl = document.getElementById('desktop-folder-label');
    if (!btn || !lbl) return;
    const dir = appInfoCache && appInfoCache.defaultExportDir ? appInfoCache.defaultExportDir : '';
    lbl.textContent = dir ? shortenFolderLabel(dir) : 'Salvar Como...';
    btn.title = dir
      ? `Salvamento rápido em: ${dir}\nClique para alterar ou voltar a perguntar`
      : 'Modo atual: sempre abrir diálogo "Salvar Como..."\nClique para definir uma pasta padrão de salvamento rápido';
    btn.classList.toggle('has-folder', !!dir);
  }

  // --- Project Scaffold Generator (Creates Ready-to-Code Folder on Disk) ---
  function inferRequirements(project) {
    const stackText = (project.stack || []).join(' ').toLowerCase();
    const reqs = ['pandas>=2.2.0', 'requests>=2.32.0', 'python-dotenv>=1.0.1'];
    if (stackText.includes('postgresql') || stackText.includes('postgres')) {
      reqs.push('SQLAlchemy>=2.0.30', 'psycopg2-binary>=2.9.9');
    }
    if (stackText.includes('parquet') || stackText.includes('pyarrow') || stackText.includes('delta') || stackText.includes('iceberg')) {
      reqs.push('pyarrow>=16.0.0');
    }
    if (stackText.includes('duckdb')) reqs.push('duckdb>=1.0.0');
    if (stackText.includes('polars')) reqs.push('polars>=1.0.0');
    if (stackText.includes('pandera')) reqs.push('pandera>=0.20.0');
    if (stackText.includes('great expectations')) reqs.push('great-expectations>=0.18.0');
    if (stackText.includes('openpyxl') || stackText.includes('excel')) reqs.push('openpyxl>=3.1.5');
    if (stackText.includes('httpx') || stackText.includes('asyncio')) reqs.push('httpx>=0.27.0');
    if (stackText.includes('fastapi')) reqs.push('fastapi>=0.111.0', 'uvicorn>=0.30.0');
    if (stackText.includes('boto3') || stackText.includes('aws') || stackText.includes('minio') || stackText.includes('s3')) {
      reqs.push('boto3>=1.34.0');
    }
    if (stackText.includes('bigquery') || stackText.includes('gcp')) {
      reqs.push('google-cloud-bigquery>=3.24.0', 'google-cloud-storage>=2.17.0');
    }
    if (stackText.includes('azure')) reqs.push('azure-storage-blob>=12.20.0');
    if (stackText.includes('pyspark') || stackText.includes('databricks')) reqs.push('pyspark>=3.5.1');
    if (stackText.includes('dbt')) reqs.push('dbt-core>=1.8.0', 'dbt-postgres>=1.8.0');
    return Array.from(new Set(reqs)).join('\n') + '\n';
  }

  function buildEnvExample(project) {
    const lines = [
      '# ============================================================================',
      `# Variáveis de ambiente — ${project.title}`,
      '# Copie este arquivo para .env e preencha suas credenciais (nunca suba o .env!)',
      '# ============================================================================',
      '',
      '# PostgreSQL (local ou Docker)',
      'PGHOST=localhost',
      'PGPORT=5432',
      'PGDATABASE=dataforge_dw',
      'PGUSER=postgres',
      'PGPASSWORD=troque_esta_senha',
      ''
    ];

    const linkedApis = (project.apiIds || [])
      .map((id) => DF.projectsData.apiById(id))
      .filter(Boolean);

    const keyApis = linkedApis.filter((a) => a.requiresKey);
    if (keyApis.length > 0) {
      lines.push('# Credenciais de APIs Públicas (crie sua chave gratuita na documentação)');
      keyApis.forEach((api) => {
        const matches = (api.snippet || '').match(/os\.getenv\(['"]([A-Z0-9_]+)['"]\)/g) || [];
        if (matches.length > 0) {
          matches.forEach((m) => {
            const varName = m.replace(/os\.getenv\(['"]|['"]\)/g, '');
            lines.push(`${varName}=sua_chave_${api.id}_aqui  # ${api.docsUrl}`);
          });
        } else {
          lines.push(`${api.id.toUpperCase()}_API_KEY=sua_chave_aqui  # ${api.docsUrl}`);
        }
      });
      lines.push('');
    }
    return lines.join('\n');
  }

  function buildStarterExtractPy(project) {
    const linkedApis = (project.apiIds || [])
      .map((id) => DF.projectsData.apiById(id))
      .filter(Boolean);

    const header = [
      '"""',
      `Projeto: ${project.title}`,
      `Nível: ${project.level}${project.tier ? ' (' + project.tier + ')' : ''}`,
      'Gerado automaticamente pelo DataForge Studio Desktop',
      '"""',
      'import os',
      'from pathlib import Path',
      'import pandas as pd',
      'import requests',
      'from dotenv import load_dotenv',
      '',
      'load_dotenv()',
      'RAW_DIR = Path(__file__).resolve().parent.parent / "data" / "raw"',
      'PROCESSED_DIR = Path(__file__).resolve().parent.parent / "data" / "processed"',
      'RAW_DIR.mkdir(parents=True, exist_ok=True)',
      'PROCESSED_DIR.mkdir(parents=True, exist_ok=True)',
      ''
    ];

    if (linkedApis.length > 0) {
      header.push('# --- Snippets iniciais das APIs utilizadas neste projeto ---');
      linkedApis.forEach((api, idx) => {
        header.push('');
        header.push(`def extract_${api.id}():`);
        header.push(`    """Extrai dados da API: ${api.name} (${api.docsUrl})"""`);
        const snippetLines = (api.snippet || '').split('\n');
        snippetLines.forEach((ln) => {
          if (ln.trim().startsWith('import ') || ln.trim().startsWith('from ')) return;
          header.push('    ' + ln);
        });
        if (idx === 0) {
          header.push('    print("Extração inicial concluída!")');
        }
      });
    } else {
      header.push('def extract_local_csv(csv_filename: str):');
      header.push('    """Carrega o CSV gerado no DataForge Studio a partir de data/raw/"""');
      header.push('    path = RAW_DIR / csv_filename');
      header.push('    df = pd.read_csv(path, encoding="utf-8-sig")');
      header.push('    print(f"Linhas carregadas: {len(df):,} | Colunas: {list(df.columns)}")');
      header.push('    return df');
    }

    header.push('');
    header.push('if __name__ == "__main__":');
    header.push(`    print("Iniciando pipeline: ${project.title.replace(/"/g, "'")}")`);
    if (linkedApis.length > 0) {
      header.push(`    # Descomente para testar a extração:`);
      header.push(`    # extract_${linkedApis[0].id}()`);
    } else {
      header.push('    # Salve o CSV do DataForge Studio em data/raw/ e informe o nome abaixo:');
      header.push('    # df = extract_local_csv("seu_arquivo.csv")');
    }
    header.push('');
    return header.join('\n');
  }

  function buildGitignore() {
    return [
      '.env',
      '.venv/',
      'venv/',
      '__pycache__/',
      '*.pyc',
      '.ipynb_checkpoints/',
      'data/raw/*.csv',
      'data/processed/*.parquet',
      '.DS_Store',
      'Thumbs.db',
      ''
    ].join('\n');
  }

  async function scaffoldProjectFolder(project) {
    const U = DF.utils;
    const folderName = U.slugify(project.id || project.title);
    const files = [
      { path: 'README.md', content: DF.projectsData.buildProjectReadmeTemplate(project) },
      { path: 'requirements.txt', content: inferRequirements(project) },
      { path: '.env.example', content: buildEnvExample(project) },
      { path: '.gitignore', content: buildGitignore() },
      { path: 'src/extract.py', content: buildStarterExtractPy(project) },
      { path: 'sql/01_schema.sql', content: `-- Schema inicial PostgreSQL para: ${project.title}\nCREATE SCHEMA IF NOT EXISTS analytics;\n` }
    ];

    const res = await callNative('createProjectScaffold', {
      folderName: folderName,
      files: files
    });

    if (res && !res.cancelled) {
      showActionToast(
        `Pasta do projeto criada (${res.filesWritten} arquivos)!`,
        res.path,
        res.path
      );
    }
    return res;
  }

  // --- Live Zero-CORS API Tester Modal ---
  let currentTesterApi = null;
  let lastTesterResponseBody = '';

  function guessDefaultHeaderName(api) {
    if (!api || !api.requiresKey) return '';
    const auth = (api.auth || '').toLowerCase();
    const snip = (api.snippet || '');
    if (snip.includes('chave-api-dados')) return 'chave-api-dados';
    if (snip.includes('X-Auth-Token')) return 'X-Auth-Token';
    if (snip.includes('X-CMC_PRO_API_KEY')) return 'X-CMC_PRO_API_KEY';
    if (snip.includes('x-apisports-key')) return 'x-apisports-key';
    if (snip.includes('X-API-Key')) return 'X-API-Key';
    if (auth.includes('bearer') || auth.includes('oauth') || snip.includes('Authorization')) return 'Authorization';
    return '';
  }

  function openApiTesterModal(api) {
    if (!api) return;
    currentTesterApi = api;
    lastTesterResponseBody = '';

    const modal = document.getElementById('api-tester-modal');
    if (!modal) return;

    document.getElementById('api-tester-title').textContent = `Testar API ao Vivo — ${api.name}`;
    document.getElementById('api-tester-subtitle').textContent = `${api.category} • ${api.auth} • Requisição nativa sem bloqueio de CORS`;
    document.getElementById('api-tester-url').value = api.baseUrl || '';

    const headerRow = document.getElementById('api-tester-auth-row');
    const hNameInput = document.getElementById('api-tester-header-name');
    const hValInput = document.getElementById('api-tester-header-value');
    const guessed = guessDefaultHeaderName(api);
    hNameInput.value = guessed;
    hValInput.value = '';
    hValInput.placeholder = guessed === 'Authorization' ? 'Bearer SUA_CHAVE_AQUI' : 'Cole sua API Key / Token (opcional)';
    headerRow.classList.toggle('highlight-auth', !!api.requiresKey);

    document.getElementById('api-tester-status').innerHTML = api.requiresKey
      ? '<span class="tester-hint">Esta API exige API Key/Token (insira na URL ou no cabeçalho acima antes de executar).</span>'
      : '<span class="tester-hint">API livre sem chave! Clique em <strong>Executar GET</strong> para consultar dados reais agora.</span>';

    document.getElementById('api-tester-output').textContent = '// A resposta real da API aparecerá aqui...';
    document.getElementById('btn-tester-save-json').disabled = true;
    document.getElementById('btn-tester-copy-resp').disabled = true;

    modal.classList.remove('hidden');
  }

  function closeApiTesterModal() {
    const modal = document.getElementById('api-tester-modal');
    if (modal) modal.classList.add('hidden');
  }

  async function runLiveApiTest() {
    const urlInput = document.getElementById('api-tester-url');
    const hName = document.getElementById('api-tester-header-name').value.trim();
    const hVal = document.getElementById('api-tester-header-value').value.trim();
    const statusEl = document.getElementById('api-tester-status');
    const outEl = document.getElementById('api-tester-output');
    const runBtn = document.getElementById('btn-tester-run');

    const url = urlInput.value.trim();
    if (!url) return;

    const headers = {};
    if (hName && hVal) headers[hName] = hVal;

    runBtn.disabled = true;
    runBtn.textContent = 'Consultando...';
    statusEl.innerHTML = '<span class="tester-hint">Enviando requisição HTTP nativa via Windows...</span>';
    outEl.textContent = 'Aguardando resposta...';

    try {
      const res = await callNative('httpRequest', { url: url, headers: headers });
      const U = DF.utils;
      let formatted = res.body || '';
      try {
        const parsed = JSON.parse(formatted);
        formatted = JSON.stringify(parsed, null, 2);
      } catch (_) {
        // Keep raw text (XML / CSV / plain text)
      }

      lastTesterResponseBody = formatted;
      outEl.textContent = formatted || '(Resposta vazia)';

      const badgeCls = res.isSuccess ? 'badge-iniciante' : 'badge-avancado';
      statusEl.innerHTML = `
        <span class="badge ${badgeCls}">HTTP ${res.statusCode} ${U.escapeHtml(res.statusText || '')}</span>
        <span class="badge badge-neutral">${res.elapsedMs} ms</span>
        <span class="badge badge-neutral">${U.formatBytes(res.byteLength || 0)}</span>
        <span class="badge badge-neutral">${U.escapeHtml((res.contentType || '').split(';')[0])}</span>
        ${res.truncated ? '<span class="badge badge-intermediario">Prévia truncada (resposta grande)</span>' : ''}
      `;
      document.getElementById('btn-tester-save-json').disabled = !formatted;
      document.getElementById('btn-tester-copy-resp').disabled = !formatted;
    } catch (err) {
      lastTesterResponseBody = '';
      statusEl.innerHTML = `<span class="badge badge-avancado">Erro</span> <span class="tester-hint">${DF.utils.escapeHtml(err.message)}</span>`;
      outEl.textContent = err.message;
      document.getElementById('btn-tester-save-json').disabled = true;
      document.getElementById('btn-tester-copy-resp').disabled = true;
    } finally {
      runBtn.disabled = false;
      runBtn.textContent = 'Executar GET';
    }
  }

  // --- Desktop Folder Settings Modal ---
  function openFolderSettingsModal() {
    const modal = document.getElementById('desktop-folder-modal');
    if (!modal) return;
    const dir = appInfoCache && appInfoCache.defaultExportDir ? appInfoCache.defaultExportDir : '';
    const pathEl = document.getElementById('folder-modal-current');
    const openBtn = document.getElementById('btn-folder-modal-open');
    const clearBtn = document.getElementById('btn-folder-modal-clear');
    pathEl.textContent = dir || 'Nenhuma pasta fixa (sempre abre a janela "Salvar Como..." do Windows)';
    openBtn.disabled = !dir;
    clearBtn.disabled = !dir;
    modal.classList.remove('hidden');
  }

  function closeFolderSettingsModal() {
    const modal = document.getElementById('desktop-folder-modal');
    if (modal) modal.classList.add('hidden');
  }

  function bindDesktopUi() {
    if (!isDesktop) return;
    document.body.classList.add('is-desktop');

    // Reveal desktop-only topbar controls
    const folderBtn = document.getElementById('btn-desktop-folder');
    if (folderBtn) {
      folderBtn.classList.remove('hidden');
      folderBtn.addEventListener('click', openFolderSettingsModal);
    }

    // Folder modal controls
    const closeFolderBtn = document.getElementById('btn-close-folder-modal');
    if (closeFolderBtn) closeFolderBtn.addEventListener('click', closeFolderSettingsModal);
    const folderModal = document.getElementById('desktop-folder-modal');
    if (folderModal) {
      folderModal.addEventListener('click', (e) => {
        if (e.target.id === 'desktop-folder-modal') closeFolderSettingsModal();
      });
    }

    const pickBtn = document.getElementById('btn-folder-modal-pick');
    if (pickBtn) {
      pickBtn.addEventListener('click', async () => {
        try {
          const res = await callNative('chooseExportFolder', {});
          if (res && !res.cancelled) {
            appInfoCache = appInfoCache || {};
            appInfoCache.defaultExportDir = res.defaultExportDir;
            updateExportFolderButton();
            openFolderSettingsModal();
            showActionToast('Pasta padrão definida!', res.defaultExportDir, res.defaultExportDir);
          }
        } catch (_) {}
      });
    }

    const openDirBtn = document.getElementById('btn-folder-modal-open');
    if (openDirBtn) {
      openDirBtn.addEventListener('click', () => {
        if (appInfoCache && appInfoCache.defaultExportDir) {
          callNative('openInExplorer', { path: appInfoCache.defaultExportDir }).catch(() => {});
        }
      });
    }

    const clearDirBtn = document.getElementById('btn-folder-modal-clear');
    if (clearDirBtn) {
      clearDirBtn.addEventListener('click', async () => {
        try {
          await callNative('clearExportFolder', {});
          if (appInfoCache) appInfoCache.defaultExportDir = '';
          updateExportFolderButton();
          openFolderSettingsModal();
        } catch (_) {}
      });
    }

    // API Tester Modal controls
    const closeTesterBtn = document.getElementById('btn-close-api-tester');
    if (closeTesterBtn) closeTesterBtn.addEventListener('click', closeApiTesterModal);
    const testerModal = document.getElementById('api-tester-modal');
    if (testerModal) {
      testerModal.addEventListener('click', (e) => {
        if (e.target.id === 'api-tester-modal') closeApiTesterModal();
      });
    }
    const runBtn = document.getElementById('btn-tester-run');
    if (runBtn) runBtn.addEventListener('click', runLiveApiTest);

    const urlInput = document.getElementById('api-tester-url');
    if (urlInput) {
      urlInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') runLiveApiTest();
      });
    }

    const copyRespBtn = document.getElementById('btn-tester-copy-resp');
    if (copyRespBtn) {
      copyRespBtn.addEventListener('click', async () => {
        if (!lastTesterResponseBody) return;
        await DF.utils.copyToClipboard(lastTesterResponseBody);
        showActionToast('Resposta da API copiada para a área de transferência!', '', null);
      });
    }

    const saveJsonBtn = document.getElementById('btn-tester-save-json');
    if (saveJsonBtn) {
      saveJsonBtn.addEventListener('click', async () => {
        if (!lastTesterResponseBody) return;
        const base = currentTesterApi ? DF.utils.slugify(currentTesterApi.id) : 'api_response';
        const blob = new Blob([lastTesterResponseBody], { type: 'application/json;charset=utf-8' });
        const res = await saveBlobNative(blob, `${base}_resposta.json`, { forceDialog: true });
        if (res && res.saved) {
          showActionToast(`Resposta salva: ${res.filename}`, res.path, res.path);
        }
      });
    }

    // Desktop keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeApiTesterModal();
        closeFolderSettingsModal();
      }
      if (!e.ctrlKey || e.altKey) return;
      const tag = (e.target && e.target.tagName || '').toLowerCase();
      const inInput = tag === 'input' || tag === 'textarea' || tag === 'select';

      if (e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (e.shiftKey) {
          const kitBtn = document.getElementById('btn-download-kit');
          if (kitBtn) kitBtn.click();
        } else {
          const csvBtn = document.getElementById('btn-download-csv');
          if (csvBtn) csvBtn.click();
        }
      } else if (!inInput && e.key === '1') {
        e.preventDefault();
        const nav = document.querySelector('.nav-pill[data-view="generator"]');
        if (nav) nav.click();
      } else if (!inInput && e.key === '2') {
        e.preventDefault();
        const nav = document.querySelector('.nav-pill[data-view="projects"]');
        if (nav) nav.click();
      } else if (!inInput && e.key === '3') {
        e.preventDefault();
        const nav = document.querySelector('.nav-pill[data-view="apis"]');
        if (nav) nav.click();
      } else if (!inInput && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        const themeBtn = document.getElementById('btn-theme-toggle');
        if (themeBtn) themeBtn.click();
      }
    });
  }

  async function initDesktopBridge() {
    if (!isDesktop) return null;
    bindDesktopUi();
    try {
      appInfoCache = await callNative('getAppInfo', {});
      updateExportFolderButton();
      return appInfoCache;
    } catch (err) {
      console.error('Desktop bridge init failed:', err);
      return null;
    }
  }

  function syncWindowTheme(theme) {
    if (!isDesktop) return;
    callNative('setWindowTheme', { theme: theme }).catch(() => {});
  }

  function syncUserState(partial) {
    if (!isDesktop) return;
    callNative('saveUserState', partial).catch(() => {});
  }

  // Automated Self-Test Mode (invoked only with --self-test <reportPath>)
  async function runAutomatedSelfTestIfRequested() {
    if (!isDesktop || !window.__DATAFORGE_SELF_TEST__) return;
    const checks = [];
    let failures = 0;
    function assert(cond, label) {
      checks.push({ pass: !!cond, label: label });
      if (!cond) failures++;
    }

    try {
      const info = await callNative('getAppInfo', {});
      assert(info && info.isDesktop === true, 'Native bridge getAppInfo returned isDesktop=true');
      assert(DF.themes && DF.themes.list.length === 10, 'All 10 CSV themes loaded');
      assert(DF.projectsData && DF.projectsData.projects.length === 88, 'All 88 DE projects loaded');
      assert(DF.projectsData && DF.projectsData.apis.length === 82, 'All 82 public APIs loaded');

      // Test all 10 themes single + relational + chaotic
      for (let i = 0; i < DF.themes.list.length; i++) {
        const t = DF.themes.list[i];
        const ds = DF.engine.generateDataset({
          themeId: t.id, mode: 'single', rows: 100, dateStart: '2024-01-01', dateEnd: '2026-12-20',
          seed: 2026, messiness: 'chaotic', dirtyNulls: true, dirtyDuplicates: true,
          dirtyText: true, dirtyOutliers: true, dirtyDates: true, separator: ',', decimal: '.', bom: true
        });
        assert(ds.tables.length === 1 && ds.tables[0].rows.length >= 100, `Theme ${t.id} single chaotic OK`);

        const rel = DF.engine.generateDataset({
          themeId: t.id, mode: 'relational', rows: 60, dateStart: '2024-01-01', dateEnd: '2026-12-20',
          seed: 2026, messiness: 'realistic', dirtyNulls: true, dirtyDuplicates: false,
          dirtyText: false, dirtyOutliers: false, dirtyDates: false, separator: ';', decimal: ',', bom: true
        });
        assert(rel.tables.length === 3, `Theme ${t.id} relational 3 tables OK`);
      }

      // Test ZIP archive binary validity (PK\x03\x04)
      const zipBlob = DF.utils.buildZipBlob([
        { name: 'teste.csv', content: '\uFEFFid,nome\r\n1,João\r\n' },
        { name: 'estudo.py', content: 'import pandas as pd\n' }
      ]);
      const buf = new Uint8Array(await zipBlob.arrayBuffer());
      assert(buf.length > 80 && buf[0] === 0x50 && buf[1] === 0x4b && buf[2] === 0x03 && buf[3] === 0x04, 'ZIP binary PK signature valid');

      // Test DOM rendered cleanly
      const themeCards = document.querySelectorAll('#theme-grid .theme-option').length;
      const previewRows = document.querySelectorAll('#preview-tbody tr').length;
      assert(themeCards === 11, `Rendered 11 theme cards (got ${themeCards})`);
      assert(previewRows > 0, `Rendered preview rows (got ${previewRows})`);

      // Test theme sync bridge
      const themeRes = await callNative('setWindowTheme', { theme: 'light' });
      assert(themeRes && themeRes.theme === 'light', 'Native window theme bridge OK');

      await callNative('selfTestResult', {
        ok: failures === 0,
        failures: failures,
        totalChecks: checks.length,
        version: info.version,
        appDataDir: info.appDataDir,
        checks: checks
      });
    } catch (err) {
      await callNative('selfTestResult', {
        ok: false,
        failures: failures + 1,
        error: String(err && err.stack ? err.stack : err),
        checks: checks
      });
    }
  }

  DF.desktop = {
    isDesktop: isDesktop,
    callNative: callNative,
    saveBlobNative: saveBlobNative,
    showActionToast: showActionToast,
    scaffoldProjectFolder: scaffoldProjectFolder,
    openApiTesterModal: openApiTesterModal,
    closeApiTesterModal: closeApiTesterModal,
    openFolderSettingsModal: openFolderSettingsModal,
    syncWindowTheme: syncWindowTheme,
    syncUserState: syncUserState,
    init: initDesktopBridge,
    runAutomatedSelfTestIfRequested: runAutomatedSelfTestIfRequested
  };
})(window.DataForge);
