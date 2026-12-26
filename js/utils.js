/* ============================================================================
 * DataForge Studio — Core Utilities, Seeded PRNG, PT-BR Data Pools & ZIP Engine
 * ============================================================================ */
window.DataForge = window.DataForge || {};

(function (DF) {
  'use strict';

  // --- Seeded PRNG (Mulberry32) ---
  function createRng(seed) {
    let a = (Number(seed) || 42) >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function randInt(rng, min, max) {
    return Math.floor(rng() * (max - min + 1)) + min;
  }

  function randFloat(rng, min, max, decimals = 2) {
    const val = rng() * (max - min) + min;
    const factor = Math.pow(10, decimals);
    return Math.round(val * factor) / factor;
  }

  function randNormal(rng, mean, std) {
    let u = 0, v = 0;
    while (u === 0) u = rng();
    while (v === 0) v = rng();
    return mean + std * Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
  }

  function pick(rng, arr) {
    return arr[Math.floor(rng() * arr.length)];
  }

  function pickWeighted(rng, items) {
    // items: [{ value, weight }]
    let total = 0;
    for (let i = 0; i < items.length; i++) total += items[i].weight;
    let r = rng() * total;
    for (let i = 0; i < items.length; i++) {
      r -= items[i].weight;
      if (r <= 0) return items[i].value;
    }
    return items[items.length - 1].value;
  }

  function pad2(n) {
    return n < 10 ? '0' + n : '' + n;
  }

  function padNum(n, len) {
    return String(n).padStart(len, '0');
  }

  function formatDateISO(d) {
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  }

  function formatDateBR(d) {
    return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()}`;
  }

  function formatDateTimeISO(d) {
    return `${formatDateISO(d)} ${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
  }

  function randDateBetween(rng, startStr, endStr) {
    const rawStart = new Date((startStr || '2024-01-01') + 'T00:00:00').getTime();
    const rawEnd = new Date((endStr || '2026-12-20') + 'T23:59:59').getTime();
    const start = Number.isFinite(rawStart) ? rawStart : new Date('2024-01-01T00:00:00').getTime();
    const end = Number.isFinite(rawEnd) ? rawEnd : new Date('2026-12-20T23:59:59').getTime();
    const safeEnd = end >= start ? end : start + 86400000 * 365;
    return new Date(start + Math.floor(rng() * (safeEnd - start)));
  }

  function addDays(date, days) {
    return new Date(date.getTime() + days * 86400000);
  }

  function slugify(str) {
    return String(str || 'dataset')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '') || 'dataset';
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatBytes(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  }

  function formatNumberBR(num) {
    return Number(num || 0).toLocaleString('pt-BR');
  }

  function makeUuid(rng) {
    const hex = '0123456789abcdef';
    const seg = (n) => {
      let s = '';
      for (let i = 0; i < n; i++) s += hex[Math.floor(rng() * 16)];
      return s;
    };
    return `${seg(8)}-${seg(4)}-4${seg(3)}-${hex[8 + Math.floor(rng() * 4)]}${seg(3)}-${seg(12)}`;
  }

  // --- Authentic PT-BR Data Pools ---
  const FIRST_NAMES = [
    'Lucas', 'Mariana', 'Gabriel', 'Beatriz', 'Rafael', 'Camila', 'Matheus', 'Larissa',
    'Pedro', 'Juliana', 'Bruno', 'Fernanda', 'Thiago', 'Amanda', 'Felipe', 'Carolina',
    'Rodrigo', 'Patrícia', 'Diego', 'Aline', 'Gustavo', 'Renata', 'André', 'Letícia',
    'Vinícius', 'Bianca', 'Daniel', 'Natália', 'Eduardo', 'Vanessa', 'Leonardo', 'Isabela',
    'Caio', 'Helena', 'Murilo', 'Sofia', 'Henrique', 'Laura', 'Igor', 'Tatiane',
    'Marcelo', 'Débora', 'Ricardo', 'Priscila', 'Sérgio', 'Raquel', 'Fábio', 'Lívia'
  ];

  const LAST_NAMES = [
    'Silva', 'Santos', 'Oliveira', 'Souza', 'Rodrigues', 'Ferreira', 'Alves', 'Pereira',
    'Lima', 'Gomes', 'Costa', 'Ribeiro', 'Martins', 'Carvalho', 'Almeida', 'Lopes',
    'Soares', 'Fernandes', 'Vieira', 'Barbosa', 'Rocha', 'Dias', 'Nascimento', 'Andrade',
    'Moreira', 'Nunes', 'Marques', 'Machado', 'Mendes', 'Freitas', 'Cardoso', 'Ramos',
    'Teixeira', 'Moura', 'Cavalcanti', 'Correia', 'Araújo', 'Monteiro', 'Pinto', 'Campos'
  ];

  const CITIES_BR = [
    { city: 'São Paulo', uf: 'SP', region: 'Sudeste', lat: -23.55, lon: -46.63, baseTemp: 21.5 },
    { city: 'Rio de Janeiro', uf: 'RJ', region: 'Sudeste', lat: -22.91, lon: -43.17, baseTemp: 25.5 },
    { city: 'Belo Horizonte', uf: 'MG', region: 'Sudeste', lat: -19.92, lon: -43.94, baseTemp: 22.0 },
    { city: 'Curitiba', uf: 'PR', region: 'Sul', lat: -25.43, lon: -49.27, baseTemp: 17.8 },
    { city: 'Porto Alegre', uf: 'RS', region: 'Sul', lat: -30.03, lon: -51.23, baseTemp: 19.5 },
    { city: 'Florianópolis', uf: 'SC', region: 'Sul', lat: -27.59, lon: -48.55, baseTemp: 21.0 },
    { city: 'Brasília', uf: 'DF', region: 'Centro-Oeste', lat: -15.79, lon: -47.88, baseTemp: 22.5 },
    { city: 'Goiânia', uf: 'GO', region: 'Centro-Oeste', lat: -16.68, lon: -49.26, baseTemp: 24.5 },
    { city: 'Salvador', uf: 'BA', region: 'Nordeste', lat: -12.97, lon: -38.50, baseTemp: 26.8 },
    { city: 'Recife', uf: 'PE', region: 'Nordeste', lat: -8.05, lon: -34.88, baseTemp: 27.2 },
    { city: 'Fortaleza', uf: 'CE', region: 'Nordeste', lat: -3.73, lon: -38.52, baseTemp: 27.8 },
    { city: 'Natal', uf: 'RN', region: 'Nordeste', lat: -5.79, lon: -35.21, baseTemp: 27.4 },
    { city: 'Manaus', uf: 'AM', region: 'Norte', lat: -3.12, lon: -60.02, baseTemp: 28.4 },
    { city: 'Belém', uf: 'PA', region: 'Norte', lat: -1.45, lon: -48.50, baseTemp: 27.6 },
    { city: 'Campinas', uf: 'SP', region: 'Sudeste', lat: -22.90, lon: -47.06, baseTemp: 22.4 },
    { city: 'Vitória', uf: 'ES', region: 'Sudeste', lat: -20.32, lon: -40.34, baseTemp: 25.0 },
    { city: 'Cuiabá', uf: 'MT', region: 'Centro-Oeste', lat: -15.60, lon: -56.10, baseTemp: 28.0 },
    { city: 'Joinville', uf: 'SC', region: 'Sul', lat: -26.30, lon: -48.85, baseTemp: 20.5 }
  ];

  const EMAIL_DOMAINS = ['gmail.com', 'outlook.com', 'hotmail.com', 'uol.com.br', 'empresa.com.br', 'techbr.io'];

  function randomPersonName(rng) {
    return `${pick(rng, FIRST_NAMES)} ${pick(rng, LAST_NAMES)}`;
  }

  function makeEmail(name, idNum, domain) {
    const base = slugify(name).replace(/_/g, '.');
    return `${base}${idNum ? '.' + idNum : ''}@${domain || 'empresa.com.br'}`;
  }

  // --- Pure-JS Standard PKZIP (Method 0 / Store, UTF-8 filenames, CRC-32) ---
  const CRC_TABLE = (function () {
    const tbl = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) {
        c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      }
      tbl[i] = c >>> 0;
    }
    return tbl;
  })();

  function crc32(bytes) {
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) {
      crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function buildZipBlob(files) {
    // files: [{ name: 'path/file.csv', content: string | Uint8Array }]
    const encoder = new TextEncoder();
    const now = new Date();
    const dosTime = ((now.getHours() & 0x1f) << 11) | ((now.getMinutes() & 0x3f) << 5) | ((now.getSeconds() >> 1) & 0x1f);
    const dosDate = (((Math.max(1980, now.getFullYear()) - 1980) & 0x7f) << 9) | (((now.getMonth() + 1) & 0x0f) << 5) | (now.getDate() & 0x1f);

    const localParts = [];
    const centralParts = [];
    let offset = 0;

    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      const nameBytes = encoder.encode(f.name);
      const dataBytes = typeof f.content === 'string' ? encoder.encode(f.content) : f.content;
      const crc = crc32(dataBytes);
      const size = dataBytes.length;

      // Local File Header (30 bytes + filename)
      const localHeader = new Uint8Array(30 + nameBytes.length);
      const lv = new DataView(localHeader.buffer);
      lv.setUint32(0, 0x04034b50, true); // signature
      lv.setUint16(4, 20, true);         // version needed
      lv.setUint16(6, 0x0800, true);     // general purpose flag (UTF-8)
      lv.setUint16(8, 0, true);          // compression = 0 (store)
      lv.setUint16(10, dosTime, true);
      lv.setUint16(12, dosDate, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, size, true);
      lv.setUint32(22, size, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);         // extra len
      localHeader.set(nameBytes, 30);

      localParts.push(localHeader, dataBytes);

      // Central Directory Header (46 bytes + filename)
      const centralHeader = new Uint8Array(46 + nameBytes.length);
      const cv = new DataView(centralHeader.buffer);
      cv.setUint32(0, 0x02014b50, true); // signature
      cv.setUint16(4, 20, true);         // version made by
      cv.setUint16(6, 20, true);         // version needed
      cv.setUint16(8, 0x0800, true);     // UTF-8 flag
      cv.setUint16(10, 0, true);         // store
      cv.setUint16(12, dosTime, true);
      cv.setUint16(14, dosDate, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, size, true);
      cv.setUint32(24, size, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);         // extra len
      cv.setUint16(32, 0, true);         // comment len
      cv.setUint16(34, 0, true);         // disk start
      cv.setUint16(36, 0, true);         // internal attr
      cv.setUint32(38, 0, true);         // external attr
      cv.setUint32(42, offset, true);    // local header offset
      centralHeader.set(nameBytes, 46);

      centralParts.push(centralHeader);
      offset += localHeader.length + size;
    }

    let centralSize = 0;
    for (let i = 0; i < centralParts.length; i++) centralSize += centralParts[i].length;

    // End of Central Directory Record (22 bytes)
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, files.length, true);
    ev.setUint16(10, files.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    return new Blob([...localParts, ...centralParts, eocd], { type: 'application/zip' });
  }

  async function triggerDownload(blob, filename) {
    if (DF.desktop && DF.desktop.isDesktop) {
      try {
        const res = await DF.desktop.saveBlobNative(blob, filename);
        if (res && res.saved) {
          DF.desktop.showActionToast(
            `Arquivo salvo: ${res.filename}`,
            `${res.path} (${formatBytes(res.sizeBytes || blob.size)})`,
            res.path
          );
        }
        return res;
      } catch (err) {
        DF.desktop.showActionToast('Erro ao salvar arquivo', err.message || String(err), null);
        return { saved: false, error: err };
      }
    }

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 1000);
    return { saved: true, filename: filename };
  }

  async function copyToClipboard(text) {
    if (DF.desktop && DF.desktop.isDesktop) {
      try {
        await DF.desktop.callNative('copyText', { text: String(text || '') });
        return true;
      } catch (_) {
        // Fallback below
      }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {
        // Fallback below
      }
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (_) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  DF.utils = {
    createRng,
    randInt,
    randFloat,
    randNormal,
    pick,
    pickWeighted,
    pad2,
    padNum,
    formatDateISO,
    formatDateBR,
    formatDateTimeISO,
    randDateBetween,
    addDays,
    slugify,
    escapeHtml,
    formatBytes,
    formatNumberBR,
    makeUuid,
    FIRST_NAMES,
    LAST_NAMES,
    CITIES_BR,
    EMAIL_DOMAINS,
    randomPersonName,
    makeEmail,
    crc32,
    buildZipBlob,
    triggerDownload,
    copyToClipboard
  };
})(window.DataForge);
