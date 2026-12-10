const SITE_CONFIG = {
  // Cloudflare 面板 → Web Analytics → 管理站点 → 复制 JS snippet 里的 token（Zone 自动注入时无需填写）
  cfAnalyticsToken: '',
  // 远程 JSON 优先；跨域需 stock 站返回 Access-Control-Allow-Origin
  feeds: {
    trades: [
      'https://stock.prb9.top/data/trades.json',
      '/data/trades.json',
    ],
    stock: [
      'https://stock.prb9.top/data/latest.json',
      '/data/stock-latest.json',
    ],
  },
  launchAt: '2026-07-14T08:00:00+08:00',
  // Uptime Kuma（仅拉取徽章，不跳转公开状态页）
  kuma: {
    base: 'https://status.prb9.top',
    monitors: [
      { id: 2, name: '主机', label: '主机' },
      { id: 1, name: '股票分析', label: '股票分析' },
    ],
  },
  // 名字下面状态框：写日常 / 心情 / 在干什么（轮播）
  statusLines: [
    '新玩家入场：是个女儿，全站切换喜庆模式。',
    '今天起存档点 +1，职位更新为 DAD MODE。',
    '玫瑰金 HUD 已点亮，彩屑为她飘一下午。',
    '奶瓶冷却好了吗？先去 ARCADE 喂会儿 RIBBON。',
    '盘面先放放，女儿的掉落才是 SSR。',
    '派对模式进行中：欢迎来访，别空手走。',
  ],
  tradesFallback: [],
  tradesPreview: 5,
  // MIX TAPE：多套歌单按 ISO 周轮换；当天 NOW 在当周 5 首里轮
  mixtape: {
    tapes: [
      {
        title: 'NIGHT DRIVE',
        tracks: [
          { title: 'Nightcall', artist: 'Kavinsky' },
          { title: 'Midnight City', artist: 'M83' },
          { title: 'Sunset', artist: 'The Midnight' },
          { title: 'Future Club', artist: 'Perturbator' },
          { title: 'Tech Noir', artist: 'Gunship' },
        ],
      },
      {
        title: 'MACHINE',
        tracks: [
          { title: 'The Robots', artist: 'Kraftwerk' },
          { title: 'Digital Love', artist: 'Daft Punk' },
          { title: 'Genesis', artist: 'Justice' },
          { title: 'Roygbiv', artist: 'Boards of Canada' },
          { title: 'Xtal', artist: 'Aphex Twin' },
        ],
      },
      {
        title: 'CITY POP',
        tracks: [
          { title: 'Plastic Love', artist: 'Mariya Takeuchi' },
          { title: 'Stay With Me', artist: 'Miki Matsubara' },
          { title: 'Sparkle', artist: 'Tatsuro Yamashita' },
          { title: 'Ride on Time', artist: 'Tatsuro Yamashita' },
          { title: "Cat's Eye", artist: 'Anri' },
        ],
      },
      {
        title: 'AFTER HOURS',
        tracks: [
          { title: 'Teardrop', artist: 'Massive Attack' },
          { title: 'Glory Box', artist: 'Portishead' },
          { title: 'Idioteque', artist: 'Radiohead' },
          { title: 'Archangel', artist: 'Burial' },
          { title: 'Heartbeats', artist: 'The Knife' },
        ],
      },
      {
        title: 'LOCAL',
        tracks: [
          { title: '杀死那个石家庄人', artist: '万能青年旅店' },
          { title: '山海', artist: '草东没有派对' },
          { title: '公路之歌', artist: '痛仰' },
          { title: '没有理想的人不伤心', artist: '新裤子' },
          { title: '完全性', artist: '腰' },
        ],
      },
      {
        title: 'TERMINAL',
        tracks: [
          { title: 'Blue Monday', artist: 'New Order' },
          { title: 'Enjoy the Silence', artist: 'Depeche Mode' },
          { title: 'Dance Yrself Clean', artist: 'LCD Soundsystem' },
          { title: 'Around the World', artist: 'Daft Punk' },
          { title: 'Harder Better Faster', artist: 'Daft Punk' },
        ],
      },
    ],
  },
  // 豆瓣封面卡：本地托管 idouban（避免国内访问 unpkg 慢）+ mouban 缓存
  douban: {
    id: '139105239',
    profile: 'https://www.douban.com/people/139105239/',
    css: '/assets/vendor/idouban/index.css',
    js: '/assets/vendor/idouban/index.js',
    pageSize: 4,
    maxLine: 2,
    actions: ['wish', 'do', 'collect'],
  },
  // 天气：默认直接显示烟台·芝罘；点击天气 chip 才请求浏览器定位
  weather: {
    lat: 37.54064,
    lon: 121.40023,
    label: '烟台·芝罘',
  },
};

function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 3500) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
}

function loadStylesheet(href) {
  return new Promise((resolve, reject) => {
    if ([...document.styleSheets].some((s) => s.href && s.href.includes('idouban'))) {
      resolve();
      return;
    }
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.onload = () => resolve();
    link.onerror = () => reject(new Error('idouban css failed'));
    document.head.appendChild(link);
  });
}

function loadScript(src) {
  return new Promise((resolve, reject) => {
    if (window.idouban) {
      resolve(window.idouban);
      return;
    }
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.onload = () => (window.idouban ? resolve(window.idouban) : reject(new Error('idouban missing')));
    s.onerror = () => reject(new Error('idouban js failed'));
    document.body.appendChild(s);
  });
}

async function nudgeMouban(id) {
  try {
    await fetchWithTimeout(
      `https://mouban.mythsman.com/guest/check_user?id=${encodeURIComponent(id)}`,
      { mode: 'cors', cache: 'no-store' },
      3500,
    );
  } catch (_) { /* ignore */ }
}

let doubanLoaded = false;

async function loadDoubanCards() {
  if (doubanLoaded) return;
  doubanLoaded = true;
  const cfg = SITE_CONFIG.douban || {};
  const status = document.getElementById('douban-status');
  const link = document.getElementById('douban-link');
  if (link && cfg.profile) link.href = cfg.profile;
  if (!cfg.id || !status) return;

  status.hidden = false;
  status.classList.remove('ok', 'err');
  status.textContent = '豆瓣封面卡加载中（首次收录可能要等一会儿）…';

  await nudgeMouban(cfg.id);

  try {
    await loadStylesheet(cfg.css);
    const idouban = await loadScript(cfg.js);
    const common = {
      lang: 'zh',
      douban_id: String(cfg.id),
      actions: cfg.actions || ['wish', 'do', 'collect'],
      page_size: cfg.pageSize || 4,
      max_line: cfg.maxLine || 2,
    };
    idouban.init({
      ...common,
      selector: '#idouban-movie',
      type: 'movie',
      quote: '',
    });
    idouban.init({
      ...common,
      selector: '#idouban-book',
      type: 'book',
      quote: '',
    });
    status.classList.add('ok');
    status.textContent = '封面来自 idouban / mouban · 若空白说明后台还在首次收录，过会儿刷新即可。';
    setTimeout(() => { status.hidden = true; }, 8000);
  } catch (err) {
    doubanLoaded = false;
    status.classList.add('err');
    status.textContent = '豆瓣卡片加载失败，可点「主页 →」打开豆瓣。';
    console.warn('[douban]', err);
  }
}

function bindDouban() {
  const cfg = SITE_CONFIG.douban || {};
  const link = document.getElementById('douban-link');
  const strip = document.getElementById('douban-strip');
  if (link && cfg.profile) link.href = cfg.profile;
  if (!strip) {
    loadDoubanCards();
    return;
  }
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        loadDoubanCards();
      }
    }, { rootMargin: '120px' });
    io.observe(strip);
  } else {
    loadDoubanCards();
  }
}

/** 绑定 Kuma 徽章（单次加载，避免静态 src + JS 覆写导致双倍请求） */
function bindKuma() {
  const { base, monitors } = SITE_CONFIG.kuma;
  const bust = Math.floor(Date.now() / 60_000);
  monitors.forEach((m) => {
    const nameEl = document.getElementById(`kuma-name-${m.id}`);
    const img = document.getElementById(`kuma-badge-${m.id}`);
    if (nameEl) nameEl.textContent = m.name;
    if (img) {
      img.src = `${base}/api/badge/${m.id}/status?label=${encodeURIComponent(m.label)}&_=${bust}`;
      img.alt = m.name;
    }
  });
}

function pad(n) { return String(n).padStart(2, '0'); }

/** EXP：用本站运行时长推导等级（无独立后台数据） */
function renderExp(days, hours, mins) {
  const lv = days + 1;
  const exp = hours * 60 + mins;
  const need = 1440;
  const pct = Math.min(100, (exp / need) * 100);
  const badge = document.getElementById('lv-badge');
  const nums = document.getElementById('exp-nums');
  const fill = document.getElementById('exp-fill');
  const caption = document.getElementById('exp-caption');
  if (badge) badge.textContent = `DAD.${lv}`;
  if (nums) nums.textContent = `${exp} / ${need}`;
  if (fill) fill.style.width = `${pct}%`;
  if (caption) caption.textContent = `EXP · DAY ${lv} · GIRL`;
}

function feedUrls(key, fallback) {
  const raw = SITE_CONFIG.feeds?.[key];
  if (Array.isArray(raw)) return raw.filter(Boolean);
  if (typeof raw === 'string' && raw) return [raw];
  return fallback ? [fallback] : [];
}

async function fetchFeedJson(urls) {
  let lastErr;
  for (const url of urls) {
    try {
      const res = await fetchWithTimeout(url, { cache: 'no-store' }, 3000);
      if (!res.ok) throw new Error(`http ${res.status}`);
      return await res.json();
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error('feed unavailable');
}

/** Cloudflare Web Analytics：兼容边缘自动注入（</body> 前）与手动 token */
function initCfAnalytics() {
  const token = String(SITE_CONFIG.cfAnalyticsToken || '').trim();
  const plate = document.getElementById('guest-label');
  const foot = document.getElementById('guest-foot');

  const hasAutoBeacon = () => Boolean(
    document.querySelector('script[src*="cloudflareinsights.com"]')
    || document.querySelector('script[data-cf-beacon]'),
  );

  const updateUi = () => {
    const on = Boolean(token || hasAutoBeacon());
    if (plate) {
      plate.textContent = on ? 'ON' : 'OFF';
      plate.title = on
        ? 'Cloudflare Web Analytics 已启用（数据在 CF 面板）'
        : '可在 Pages / Zone 设置里开启 Web Analytics';
    }
    if (foot) {
      foot.textContent = on ? '· CF ANALYTICS' : '· ANALYTICS OFF';
      foot.title = on
        ? '访问数据在 Cloudflare 面板 → Web Analytics'
        : 'Cloudflare 面板 → Web Analytics 可一键开启';
    }
  };

  if (token && !hasAutoBeacon()) {
    const script = document.createElement('script');
    script.defer = true;
    script.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    script.setAttribute('data-cf-beacon', JSON.stringify({ token }));
    document.body.appendChild(script);
  }

  updateUi();
  window.addEventListener('load', updateUi, { once: true });
}

async function loadStockTeaser() {
  const root = document.getElementById('stock-teaser');
  const titleEl = document.getElementById('stock-title');
  const summaryEl = document.getElementById('stock-summary');
  const linkEl = document.getElementById('stock-teaser-link');
  const updatedEl = document.getElementById('stock-updated');
  if (!root || !titleEl || !summaryEl || !linkEl) return;

  root.hidden = false;
  root.classList.add('is-loading');
  try {
    const data = await fetchFeedJson(feedUrls('stock', '/data/stock-latest.json'));
    const title = data.title || data.name || '最新分析';
    const summary = data.summary || data.conclusion || data.excerpt || '';
    const url = /^https?:\/\//i.test(String(data.url || '')) ? data.url : 'https://stock.prb9.top/';
    titleEl.textContent = title;
    summaryEl.textContent = summary || '点击查看完整分析';
    linkEl.href = url;
    if (updatedEl) {
      const when = data.updatedAt || data.date || '';
      updatedEl.textContent = when ? String(when).slice(0, 10) : '';
    }
  } catch (_) {
    titleEl.textContent = 'STOCK 离线';
    summaryEl.textContent = '稍后再试，或直接打开 stock.prb9.top';
    linkEl.href = 'https://stock.prb9.top/';
    if (updatedEl) updatedEl.textContent = '';
  } finally {
    root.classList.remove('is-loading');
  }
}

async function loadTradesFeed() {
  const fallback = Array.isArray(SITE_CONFIG.tradesFallback) ? SITE_CONFIG.tradesFallback : [];
  try {
    const data = await fetchFeedJson(feedUrls('trades', '/data/trades.json'));
    const list = Array.isArray(data) ? data : (data.trades || []);
    if (list.length) return list;
  } catch (_) { /* fallback */ }
  return fallback;
}

function tickUptimeClock() {
  let diff = Math.max(0, Date.now() - new Date(SITE_CONFIG.launchAt));
  const days = Math.floor(diff / 86400000); diff %= 86400000;
  const hours = Math.floor(diff / 3600000); diff %= 3600000;
  const mins = Math.floor(diff / 60000); diff %= 60000;
  const secs = Math.floor(diff / 1000);
  const root = document.getElementById('uptime-clock');
  if (!root) return;
  root.querySelector('[data-unit="days"]').textContent = pad(days);
  root.querySelector('[data-unit="hours"]').textContent = pad(hours);
  root.querySelector('[data-unit="mins"]').textContent = pad(mins);
  root.querySelector('[data-unit="secs"]').textContent = pad(secs);
  renderExp(days, hours, mins);
}

function renderLaunchLabel() {
  const el = document.getElementById('launch-label');
  if (!el) return;
  el.textContent = new Date(SITE_CONFIG.launchAt).toLocaleString('zh-CN', {
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit',
  });
}

function updateSky() {
  const h = new Date().getHours();
  let state;
  if (h >= 5 && h < 11) state = { icon: '🎀', text: 'MORNING PARTY' };
  else if (h >= 11 && h < 17) state = { icon: '☀', text: 'GIRL DAY' };
  else if (h >= 17 && h < 20) state = { icon: '🌇', text: 'DUSK LULLABY' };
  else state = { icon: '🌙', text: 'NIGHT WATCH' };
  const skyIcon = document.getElementById('sky-icon');
  const skyText = document.getElementById('sky-text');
  if (skyIcon) skyIcon.textContent = state.icon;
  if (skyText) skyText.textContent = state.text;

  const hp = h >= 6 && h < 18 ? 70 + ((h - 6) % 6) * 4 : 45 + (h % 5) * 3;
  const mp = h >= 18 || h < 6 ? 75 + (h % 5) * 4 : 40 + (h % 6) * 3;
  const hpC = Math.min(99, hp);
  const mpC = Math.min(99, mp);
  const hpBar = document.getElementById('hp-bar');
  const mpBar = document.getElementById('mp-bar');
  const hpVal = document.getElementById('hp-val');
  const mpVal = document.getElementById('mp-val');
  if (hpBar) hpBar.style.width = `${hpC}%`;
  if (mpBar) mpBar.style.width = `${mpC}%`;
  if (hpVal) hpVal.textContent = hpC;
  if (mpVal) mpVal.textContent = mpC;
}

function rotateDialog() {
  const lines = SITE_CONFIG.statusLines || [];
  if (!lines.length) return;
  let i = 0;
  const el = document.getElementById('dialog-text');
  if (!el) return;
  el.style.transition = 'opacity .12s steps(2)';
  setInterval(() => {
    i = (i + 1) % lines.length;
    el.style.opacity = '0';
    setTimeout(() => {
      el.textContent = lines[i];
      el.style.opacity = '1';
    }, 120);
  }, 5200);
}

/** 一言 API（hitokoto.cn，带超时保护） */
function quoteHtml(text) {
  const safe = escapeHtml(text || '……');
  return `<span class="q">「</span>${safe}\u2060<span class="q">」</span>`;
}

async function loadHitokoto() {
  const textEl = document.getElementById('quote-text');
  const fromEl = document.getElementById('quote-from');
  if (!textEl) return;
  textEl.innerHTML = quoteHtml('信号检索中…');
  if (fromEl) fromEl.textContent = '…';
  try {
    const res = await fetchWithTimeout('https://v1.hitokoto.cn/?c=a&c=b&c=c&c=d&c=i&c=k', {}, 4000);
    if (!res.ok) throw new Error('hitokoto http');
    const data = await res.json();
    textEl.innerHTML = quoteHtml(data.hitokoto || '……');
    if (fromEl) {
      fromEl.textContent = data.from_who
        ? `${data.from_who} · ${data.from || '未知'}`
        : (data.from || 'hitokoto');
    }
  } catch (_) {
    textEl.innerHTML = quoteHtml('星空很安静，稍后再抽一句。');
    if (fromEl) fromEl.textContent = 'offline';
  }
}

function wxCodeIcon(code) {
  if (code === 0) return '☀';
  if (code <= 3) return '⛅';
  if (code <= 48) return '🌫';
  if (code <= 67) return '🌧';
  if (code <= 77) return '❄';
  if (code <= 82) return '🌦';
  if (code <= 99) return '⛈';
  return '🌤';
}

const WX_POS_KEY = 'pixel-home-wx-pos-v1';

function readCachedWxPos() {
  try {
    const raw = JSON.parse(localStorage.getItem(WX_POS_KEY) || 'null');
    if (!raw || typeof raw.lat !== 'number' || typeof raw.lon !== 'number') return null;
    if (Date.now() - (raw.ts || 0) > 6 * 3600_000) return null;
    return raw;
  } catch (_) {
    return null;
  }
}

function writeCachedWxPos(pos) {
  try {
    localStorage.setItem(WX_POS_KEY, JSON.stringify({ ...pos, ts: Date.now() }));
  } catch (_) { /* ignore quota */ }
}

function getDefaultWxPos() {
  return {
    lat: SITE_CONFIG.weather?.lat ?? 37.54064,
    lon: SITE_CONFIG.weather?.lon ?? 121.40023,
    label: SITE_CONFIG.weather?.label || '烟台·芝罘',
    fromGeo: false,
  };
}

function requestBrowserWxPosition() {
  const fallback = getDefaultWxPos();
  if (!navigator.geolocation) return Promise.resolve(fallback);

  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const next = {
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          label: '本地',
          fromGeo: true,
        };
        writeCachedWxPos(next);
        resolve(next);
      },
      () => resolve(fallback),
      { enableHighAccuracy: false, timeout: 6000, maximumAge: 30 * 60_000 },
    );
  });
}

async function resolveWxLabel(lat, lon, fallbackLabel) {
  try {
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=zh`;
    const res = await fetchWithTimeout(url, {}, 3500);
    if (!res.ok) throw new Error('geo');
    const data = await res.json();
    return data.city || data.locality || data.principalSubdivision || fallbackLabel || '本地';
  } catch (_) {
    return fallbackLabel || '本地';
  }
}

/** 默认不弹定位权限框；仅当用户主动点击天气 chip 时才请求浏览器定位 */
async function loadWeather(askGeo = false) {
  const iconEl = document.getElementById('wx-icon');
  const textEl = document.getElementById('wx-text');
  if (!iconEl || !textEl) return;
  textEl.innerHTML = `<span class="dim">${askGeo ? '定位中…' : '天气…'}</span>`;

  try {
    const pos = askGeo
      ? await requestBrowserWxPosition()
      : (readCachedWxPos() || getDefaultWxPos());

    const label = pos.fromGeo && (!pos.label || pos.label === '本地')
      ? await resolveWxLabel(pos.lat, pos.lon, pos.label)
      : (pos.label || '默认');

    if (pos.fromGeo) writeCachedWxPos({ ...pos, label });

    const url = `https://api.open-meteo.com/v1/forecast?latitude=${pos.lat}&longitude=${pos.lon}&current=temperature_2m,weather_code,apparent_temperature&timezone=auto`;
    const res = await fetchWithTimeout(url, {}, 4000);
    if (!res.ok) throw new Error('wx http');
    const data = await res.json();
    const cur = data.current || {};
    const t = Math.round(cur.temperature_2m);
    const feels = Math.round(cur.apparent_temperature);
    iconEl.textContent = wxCodeIcon(cur.weather_code);
    textEl.innerHTML = `${escapeHtml(t)}° <span class="dim">${escapeHtml(label)} · 体感 ${escapeHtml(feels)}°</span>`;
    const zone = document.getElementById('zone-label');
    if (zone) zone.textContent = label;
  } catch (_) {
    iconEl.textContent = '·';
    textEl.innerHTML = '<span class="dim">天气 offline</span>';
  }
}

/** 二十四节气（近似公历日界，±1 天可接受） */
function getJieQi(date = new Date()) {
  const terms = [
    [1, 6, '小寒'], [1, 20, '大寒'],
    [2, 4, '立春'], [2, 19, '雨水'],
    [3, 6, '惊蛰'], [3, 21, '春分'],
    [4, 5, '清明'], [4, 20, '谷雨'],
    [5, 6, '立夏'], [5, 21, '小满'],
    [6, 6, '芒种'], [6, 21, '夏至'],
    [7, 7, '小暑'], [7, 23, '大暑'],
    [8, 8, '立秋'], [8, 23, '处暑'],
    [9, 8, '白露'], [9, 23, '秋分'],
    [10, 8, '寒露'], [10, 23, '霜降'],
    [11, 7, '立冬'], [11, 22, '小雪'],
    [12, 7, '大雪'], [12, 22, '冬至'],
  ];
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const key = m * 100 + d;
  let cur = terms[terms.length - 1];
  let next = terms[0];
  for (let i = 0; i < terms.length; i += 1) {
    const [tm, td] = terms[i];
    const tkey = tm * 100 + td;
    if (key >= tkey) {
      cur = terms[i];
      next = terms[(i + 1) % terms.length];
    }
  }
  return { current: cur[2], next: next[2], nextDate: `${next[0]}/${next[1]}` };
}

function getMoonPhase(date = new Date()) {
  const knownNew = Date.UTC(2000, 0, 6, 18, 14, 0);
  const synodic = 29.53058867;
  const days = (date.getTime() - knownNew) / 86400000;
  const age = ((days % synodic) + synodic) % synodic;
  const phase = age / synodic;
  const table = [
    [0.03, '🌑', '新月'],
    [0.22, '🌒', '蛾眉月'],
    [0.28, '🌓', '上弦月'],
    [0.47, '🌔', '盈凸月'],
    [0.53, '🌕', '满月'],
    [0.72, '🌖', '亏凸月'],
    [0.78, '🌗', '下弦月'],
    [0.97, '🌘', '残月'],
    [1.01, '🌑', '新月'],
  ];
  for (const [max, icon, name] of table) {
    if (phase <= max) return { icon, name, age: age.toFixed(1) };
  }
  return { icon: '☾', name: '月相', age: '—' };
}

function renderCosmos() {
  const jq = getJieQi();
  const moon = getMoonPhase();
  const jqEl = document.getElementById('jq-text');
  const moonIcon = document.getElementById('moon-icon');
  const moonText = document.getElementById('moon-text');
  const quest = document.getElementById('quest-line');
  if (jqEl) jqEl.innerHTML = `${escapeHtml(jq.current)} <span class="dim">→ ${escapeHtml(jq.next)} ${escapeHtml(jq.nextDate)}</span>`;
  if (moonIcon) moonIcon.textContent = moon.icon;
  if (moonText) moonText.textContent = moon.name;
  if (quest) quest.textContent = `QUEST · ${jq.current} · ${moon.name}`;
}

const PET_KEY = 'pixel-home-pet-v1';
const PET_FACES = { happy: '🎀', hungry: '🍼', sleepy: '😴', play: '🧸' };

function loadPet() {
  try {
    return JSON.parse(localStorage.getItem(PET_KEY) || 'null') || {
      hunger: 40,
      mood: 70,
      lastAction: Date.now(),
    };
  } catch (_) {
    return { hunger: 40, mood: 70, lastAction: Date.now() };
  }
}

function savePet(state) {
  try {
    localStorage.setItem(PET_KEY, JSON.stringify(state));
  } catch (_) { /* ignore */ }
}

function decayPet(state) {
  const hours = Math.max(0, (Date.now() - (state.lastAction || Date.now())) / 3600000);
  state.hunger = Math.min(100, state.hunger + hours * 4);
  state.mood = Math.max(0, state.mood - hours * 2);
  return state;
}

function petMoodOf(state) {
  if (state.hunger > 75) return 'hungry';
  if (state.mood < 30) return 'sleepy';
  return 'happy';
}

function renderPet() {
  const state = decayPet(loadPet());
  savePet(state);
  const mood = petMoodOf(state);
  const sprite = document.getElementById('pet-sprite');
  const face = document.getElementById('pet-face');
  const line = document.getElementById('pet-line');
  if (sprite) sprite.dataset.mood = mood;
  if (face) face.textContent = PET_FACES[mood] || PET_FACES.happy;
  if (line) {
    line.textContent = `饱食 ${Math.round(100 - state.hunger)} · 心情 ${Math.round(state.mood)} · ${
      mood === 'hungry' ? '想喝奶了' : mood === 'sleepy' ? '想听摇篮曲…' : '派对状态良好'
    }`;
  }
}

function petAct(kind) {
  const state = decayPet(loadPet());
  if (kind === 'feed') {
    state.hunger = Math.max(0, state.hunger - 35);
    state.mood = Math.min(100, state.mood + 8);
  } else if (kind === 'play') {
    state.mood = Math.min(100, state.mood + 22);
    state.hunger = Math.min(100, state.hunger + 8);
  } else {
    state.mood = Math.min(100, state.mood + 10);
  }
  state.lastAction = Date.now();
  savePet(state);
  const face = document.getElementById('pet-face');
  if (face) {
    face.textContent = kind === 'play' ? PET_FACES.play : PET_FACES.happy;
    setTimeout(renderPet, 450);
  } else {
    renderPet();
  }
}

const ORACLE_POOL = [
  { r: 'N', t: '今天适合把客厅收成温柔的小据点。' },
  { r: 'N', t: '水位平稳，先陪女儿睡个安稳觉。' },
  { r: 'N', t: '少刷一会短视频，多走走晒晒太阳。' },
  { r: 'R', t: '会碰到一句刚好暖心的祝福。' },
  { r: 'R', t: '晚上歌单运气不错，允许自己放松。' },
  { r: 'R', t: '小工具派上用场的一天，记得备份。' },
  { r: 'SR', t: '卡点之事将松动：试一次更温柔的切法。' },
  { r: 'SR', t: '有人想听听你当爸爸的近况，回一句就好。' },
  { r: 'SSR', t: '隐藏存档点出现：新玩家已加入派对。' },
  { r: 'SSR', t: '稀有掉落：千金入场，好运拉满。' },
];

function dayKey(d = new Date()) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function pickOracleForDay(key) {
  const weights = { N: 50, R: 30, SR: 15, SSR: 5 };
  const bag = [];
  ORACLE_POOL.forEach((item, idx) => {
    const w = weights[item.r] || 10;
    for (let i = 0; i < w; i += 1) bag.push(idx);
  });
  const idx = bag[hashStr(key) % bag.length];
  return ORACLE_POOL[idx];
}

function renderOracle(force) {
  const key = `pixel-home-oracle:${dayKey()}`;
  const box = document.getElementById('oracle-result');
  const hint = document.getElementById('oracle-hint');
  if (!box) return;
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(key) || 'null'); } catch (_) {}
  if (!saved && !force) {
    box.innerHTML = '<span class="dim">今日签未抽 · 点下面按钮</span>';
    if (hint) hint.textContent = '每天一签 · 与日期绑定';
    return;
  }
  const item = saved || pickOracleForDay(dayKey());
  if (!saved) {
    try { localStorage.setItem(key, JSON.stringify(item)); } catch (_) {}
  }
  const rarity = ['N', 'R', 'SR', 'SSR'].includes(item.r) ? item.r : 'N';
  box.innerHTML = `<span class="rarity ${rarity}">${rarity}</span><div>${escapeHtml(item.t)}</div>`;
  if (hint) hint.textContent = `封印至明日 00:00 · ${dayKey()}`;
}

function bindArcade() {
  document.getElementById('pet-feed')?.addEventListener('click', () => petAct('feed'));
  document.getElementById('pet-play')?.addEventListener('click', () => petAct('play'));
  document.getElementById('pet-sprite')?.addEventListener('click', () => petAct('pet'));
  document.getElementById('oracle-draw')?.addEventListener('click', () => {
    const key = `pixel-home-oracle:${dayKey()}`;
    if (localStorage.getItem(key)) {
      renderOracle(false);
      const hint = document.getElementById('oracle-hint');
      if (hint) hint.textContent = '今日已抽过 · 明天再来';
      return;
    }
    renderOracle(true);
  });
  renderPet();
  renderOracle(false);
  setInterval(renderPet, 60_000);
}

function formatTradeDate(t) {
  const dateStr = typeof t === 'string' ? t : (t?.date || '');
  const timeStr = typeof t === 'object' && t?.time ? String(t.time) : '';
  const m = String(dateStr || '').match(/(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return dateStr || '—';
  const day = `${m[1]}-${m[2]}-${m[3]}`;
  return timeStr ? `${day} ${timeStr}` : day;
}

function formatTradePrice(n) {
  const num = Number(n);
  if (!Number.isFinite(num)) return '—';
  return num.toFixed(2);
}

function tradePnlClass(pnl) {
  const s = String(pnl || '');
  if (!s || s === '—' || s === '0' || s === '0%') return 'flat';
  if (s.trim().startsWith('-')) return 'loss';
  return '';
}

function tradeStatus(t) {
  const side = (t.side || '').toLowerCase() === 'sell' ? 'sell' : 'buy';
  if (t.pnl || t.pnlPct) {
    return [t.pnl, t.pnlPct].filter(Boolean).join('  ');
  }
  return side === 'sell' ? 'FLAT' : 'OPEN';
}

function tradeRowHtml(t) {
  const side = (t.side || '').toLowerCase() === 'sell' ? 'sell' : 'buy';
  const status = tradeStatus(t);
  return `<div class="blotter-row">
    <span class="d">${escapeHtml(formatTradeDate(t))}</span>
    <span class="sym">${escapeHtml(t.symbol || '—')}</span>
    <span class="side ${side}">${side === 'sell' ? 'SELL' : 'BUY'}</span>
    <span class="px">${escapeHtml(formatTradePrice(t.price))}</span>
    <span class="pnl ${tradePnlClass(t.pnl || t.pnlPct)}">${escapeHtml(status)}</span>
  </div>`;
}

function blotterStatsHtml(list) {
  const open = list.filter((t) => {
    const side = (t.side || '').toLowerCase();
    return side !== 'sell' && !t.pnl && !t.pnlPct;
  }).length;
  const closed = list.filter((t) => t.pnl || t.pnlPct || (t.side || '').toLowerCase() === 'sell').length;
  const last = list[0];
  const lastTxt = last
    ? `${last.symbol || '—'} ${formatTradePrice(last.price)}`
    : '—';
  return `<span class="kv"><b>${open}</b> OPEN</span>
    <span class="sep">│</span>
    <span class="kv dim"><b>${closed}</b> CLOSED</span>
    <span class="sep">│</span>
    <span class="kv">LAST <b>${escapeHtml(lastTxt)}</b></span>
    <span class="sep">│</span>
    <span class="kv dim"><b>${list.length}</b> FILLS</span>`;
}

function bindTrades(list) {
  const rows = Array.isArray(list) ? list.slice() : [];
  const previewN = SITE_CONFIG.tradesPreview || 5;
  const previewEl = document.getElementById('trade-preview');
  const emptyEl = document.getElementById('trade-empty');
  const moreBtn = document.getElementById('trade-more');
  const allEl = document.getElementById('trade-all');
  const statsEl = document.getElementById('blotter-stats');
  const modal = document.getElementById('trade-modal');
  const blotter = previewEl?.closest('.blotter');
  if (!previewEl) return;

  if (!rows.length) {
    previewEl.innerHTML = '';
    if (statsEl) statsEl.hidden = true;
    if (blotter) blotter.hidden = true;
    if (emptyEl) emptyEl.hidden = false;
    if (moreBtn) moreBtn.hidden = true;
    return;
  }
  if (emptyEl) emptyEl.hidden = true;
  if (blotter) blotter.hidden = false;
  if (statsEl) {
    statsEl.hidden = false;
    statsEl.innerHTML = blotterStatsHtml(rows);
  }
  previewEl.innerHTML = rows.slice(0, previewN).map(tradeRowHtml).join('');
  if (allEl) allEl.innerHTML = rows.map(tradeRowHtml).join('');
  if (moreBtn) {
    moreBtn.hidden = rows.length <= previewN;
    moreBtn.textContent = `FULL TAPE · ${rows.length} FILLS →`;
    moreBtn.onclick = () => modal?.classList.add('show');
  }
  document.getElementById('trade-modal-close')?.addEventListener('click', () => {
    modal?.classList.remove('show');
  });
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('show');
  });
}

function isoWeekNumber(date = new Date()) {
  const utc = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  return Math.ceil(((utc - yearStart) / 86400000 + 1) / 7);
}

function bindMixtape() {
  const cfg = SITE_CONFIG.mixtape || {};
  const tapes = Array.isArray(cfg.tapes) && cfg.tapes.length
    ? cfg.tapes
    : [{ title: cfg.title || 'PIXEL FM', tracks: cfg.tracks || [] }];
  const week = isoWeekNumber();
  const tape = tapes[(week - 1) % tapes.length] || tapes[0];
  const tracks = Array.isArray(tape.tracks) ? tape.tracks : [];
  const titleEl = document.getElementById('tape-title');
  const listEl = document.getElementById('tape-tracks');
  const nowTrack = document.getElementById('tape-now-track');
  const nowArtist = document.getElementById('tape-now-artist');
  if (!listEl) return;

  if (titleEl) titleEl.textContent = `W${String(week).padStart(2, '0')} · ${tape.title || 'MIX'}`;

  const day = new Date().getDay();
  let idx = tracks.length ? day % tracks.length : 0;

  function render() {
    if (!tracks.length) {
      listEl.innerHTML = '<li class="dim">还没有曲目</li>';
      if (nowTrack) nowTrack.textContent = '—';
      if (nowArtist) nowArtist.textContent = '空磁带';
      return;
    }
    const cur = tracks[idx] || tracks[0];
    if (nowTrack) nowTrack.textContent = cur.title || '—';
    if (nowArtist) nowArtist.textContent = cur.artist || '';
    listEl.innerHTML = tracks.map((t, i) => `
      <li class="${i === idx ? 'on' : ''}">
        <button type="button" class="track-btn" data-i="${i}" ${i === idx ? 'aria-current="true"' : ''}>
          <span class="n">${String(i + 1).padStart(2, '0')}</span>
          <span class="t">${escapeHtml(t.title || '—')}${t.artist ? `<small>${escapeHtml(t.artist)}</small>` : ''}</span>
        </button>
      </li>
    `).join('');
    listEl.querySelectorAll('button.track-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        idx = Number(btn.dataset.i) || 0;
        render();
      });
    });
  }

  document.getElementById('tape-prev')?.addEventListener('click', () => {
    if (!tracks.length) return;
    idx = (idx - 1 + tracks.length) % tracks.length;
    render();
  });
  document.getElementById('tape-next')?.addEventListener('click', () => {
    if (!tracks.length) return;
    idx = (idx + 1) % tracks.length;
    render();
  });
  render();
}

function bindNavSpy() {
  const links = [...document.querySelectorAll('.topnav a[href^="#"]')];
  const setOn = (id) => {
    links.forEach((a) => {
      a.classList.toggle('is-on', a.getAttribute('href') === `#${id}`);
    });
  };
  const fromHash = () => {
    const id = location.hash.replace('#', '');
    setOn(links.some((a) => a.getAttribute('href') === `#${id}`) ? id : 'profile');
  };
  links.forEach((a) => {
    a.addEventListener('click', () => setOn(a.getAttribute('href').slice(1)));
  });
  fromHash();
  window.addEventListener('hashchange', fromHash);
}

function bindHoverPreconnect() {
  const warmed = new Set();
  const warm = (href) => {
    try {
      const origin = new URL(href, location.href).origin;
      if (origin === location.origin || warmed.has(origin)) return;
      warmed.add(origin);
      const link = document.createElement('link');
      link.rel = 'preconnect';
      link.href = origin;
      link.crossOrigin = 'anonymous';
      document.head.appendChild(link);
    } catch (_) { /* ignore */ }
  };
  document.querySelectorAll('a[href^="https://"][href*=".prb9.top"]').forEach((a) => {
    const trigger = () => warm(a.href);
    a.addEventListener('pointerenter', trigger, { passive: true, once: true });
    a.addEventListener('touchstart', trigger, { passive: true, once: true });
    a.addEventListener('focus', trigger, { passive: true, once: true });
  });
}

function bindModalsEsc() {
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    document.getElementById('trade-modal')?.classList.remove('show');
    document.getElementById('easter')?.classList.remove('show');
  });
}

function bindKonami() {
  const seq = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let progress = 0;
  const modal = document.getElementById('easter');
  window.addEventListener('keydown', (e) => {
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (key === seq[progress]) {
      progress += 1;
      if (progress === seq.length) {
        modal?.classList.add('show');
        progress = 0;
      }
    } else {
      progress = key === seq[0] ? 1 : 0;
    }
  });
  document.getElementById('easter-close')?.addEventListener('click', () => {
    modal?.classList.remove('show');
  });
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('show');
  });
}

function init() {
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
  bindKuma();
  bindDouban();
  initCfAnalytics();
  loadStockTeaser();
  renderLaunchLabel();
  tickUptimeClock();
  setInterval(tickUptimeClock, 1000);
  updateSky();
  setInterval(updateSky, 60_000);
  renderCosmos();
  loadWeather(false);
  document.getElementById('wx-chip')?.addEventListener('click', () => loadWeather(true));
  setInterval(() => loadWeather(false), 30 * 60_000);
  rotateDialog();
  loadHitokoto();
  document.getElementById('quote-refresh')?.addEventListener('click', loadHitokoto);
  bindArcade();
  loadTradesFeed().then(bindTrades);
  bindMixtape();
  bindNavSpy();
  bindHoverPreconnect();
  bindModalsEsc();
  bindKonami();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}
