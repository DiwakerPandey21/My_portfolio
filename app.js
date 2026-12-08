// ════════════════════════════════════════════════
//  DP OS — CORE RUNTIME
// ════════════════════════════════════════════════

function escHtml(str) {
  return String(str || '').replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

function safeHref(url) {
  if (!url) return '#';
  if (/^(https?:|mailto:|tel:)/i.test(url)) return url;
  return '#';
}

// ── HALFTONE WALLPAPER ENGINE ─────────────────────
window.useHalftone = true;
var wallResizeTmr = null;

function drawWall() {
  var cv = document.getElementById('wall-cv');
  if (!cv) return;
  var w = window.innerWidth, h = window.innerHeight;
  cv.width = w;
  cv.height = h;
  var ctx = cv.getContext('2d');

  var src = (window.IM && IM.wall) || window.DP_BASE_WALL || '';
  if (!src) {
    ctx.fillStyle = '#07080d';
    ctx.fillRect(0, 0, w, h);
    return;
  }

  var img = new Image();
  if (/^https?:/i.test(src) && src.indexOf(window.location.origin) !== 0) {
    img.crossOrigin = 'anonymous';
  }
  img.onload = function () {
    var ar = (img.naturalWidth || 1) / (img.naturalHeight || 1);
    var dw = w, dh = w / ar;
    if (dh < h) { dh = h; dw = h * ar; }
    var dx = (w - dw) / 2, dy = (h - dh) / 2;

    if (window.useHalftone === false) {
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(img, dx, dy, dw, dh);
      return;
    }

    try {
      // Sample on tiny grid offscreen canvas (~36x fewer pixels) and batch by tone bucket
      var sp = w < 768 ? 7 : 6;
      var cols = Math.max(1, Math.ceil(w / sp));
      var rows = Math.max(1, Math.ceil(h / sp));
      var smp = document.createElement('canvas');
      smp.width = cols;
      smp.height = rows;
      var sctx = smp.getContext('2d', { willReadFrequently: true });
      sctx.drawImage(img, dx / sp, dy / sp, dw / sp, dh / sp);
      var data = sctx.getImageData(0, 0, cols, rows).data;

      ctx.fillStyle = '#f2f2f4';
      ctx.fillRect(0, 0, w, h);

      var BUCKETS = 8;
      var buckets = [];
      for (var b = 0; b < BUCKETS; b++) buckets[b] = [];

      for (var rIdx = 0; rIdx < rows; rIdx++) {
        var cy = rIdx * sp + sp * 0.5;
        for (var cIdx = 0; cIdx < cols; cIdx++) {
          var p = (rIdx * cols + cIdx) * 4;
          var rawB = (data[p] + data[p + 1] + data[p + 2]) / 765;
          var dark = 1 - (rawB * 0.85);
          var rad = (sp / 2.08) * dark;
          if (rad < 0.25) continue;
          var bIdx = Math.min(BUCKETS - 1, Math.floor(dark * BUCKETS));
          buckets[bIdx].push(cIdx * sp + sp * 0.5, cy, rad);
        }
      }

      for (var k = 0; k < BUCKETS; k++) {
        var pts = buckets[k];
        if (!pts.length) continue;
        var alpha = ((k + 1) / BUCKETS * 0.92).toFixed(2);
        ctx.fillStyle = 'rgba(8,8,12,' + alpha + ')';
        ctx.beginPath();
        for (var j = 0; j < pts.length; j += 3) {
          var cx = pts[j], cyPos = pts[j + 1], r = pts[j + 2];
          ctx.moveTo(cx + r, cyPos);
          ctx.arc(cx, cyPos, r, 0, Math.PI * 2);
        }
        ctx.fill();
      }
    } catch (corsErr) {
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(img, dx, dy, dw, dh);
    }
  };
  img.onerror = function () {
    ctx.fillStyle = '#07080d';
    ctx.fillRect(0, 0, w, h);
  };
  img.src = src;
}

window.addEventListener('resize', function () {
  clearTimeout(wallResizeTmr);
  wallResizeTmr = setTimeout(drawWall, 150);
});

function changeWall(url, optId) {
  if (!window.IM) window.IM = {};
  IM.wall = optId === 'portrait' ? window.DP_BASE_WALL : url;
  window.activeWallId = optId || url;
  drawWall();
  renderWallpaperWin();
  notify('Wallpaper Updated', optId === 'portrait' ? 'Signature Halftone Portrait active' : 'Custom display theme applied');
}

function toggleHalftone(chk) {
  window.useHalftone = !!chk;
  drawWall();
  var box = document.getElementById('wp-halftone');
  if (box && box.checked !== window.useHalftone) box.checked = window.useHalftone;
}

// ── GLOBAL PRELOADER SEQUENCE (~1.0s smooth reveal) ────
var bPct = 0;
var bootDone = false;
var bootTmr = null;

function setBootPhase(pct) {
  var phase = document.getElementById('boot-phase');
  if (!phase) return;
  if (pct < 35) phase.textContent = 'Initializing visual compositor...';
  else if (pct < 75) phase.textContent = 'Hydrating portfolio modules...';
  else if (pct < 100) phase.textContent = 'Calibrating workspace UI...';
  else phase.textContent = 'Workspace ready';
}

function bootStep() {
  if (bootDone) return;
  bPct = Math.min(100, bPct + 3.4);

  var fill = document.getElementById('bpf');
  var pctEl = document.getElementById('bpct');
  if (fill) fill.style.width = bPct + '%';
  if (pctEl) pctEl.textContent = Math.floor(bPct) + '%';
  setBootPhase(bPct);

  if (bPct >= 100) {
    bootTmr = setTimeout(showLogin, 260);
    return;
  }
  bootTmr = setTimeout(bootStep, 22);
}

function skipBoot() {
  if (bootDone) return;
  clearTimeout(bootTmr);
  bPct = 100;
  var fill = document.getElementById('bpf');
  var pctEl = document.getElementById('bpct');
  if (fill) fill.style.width = '100%';
  if (pctEl) pctEl.textContent = '100%';
  setBootPhase(100);
  showLogin();
}

// ── LOGIN SCREEN ──────────────────────────────────
function showLogin() {
  if (bootDone) return;
  bootDone = true;
  clearTimeout(bootTmr);
  if (window.IM) {
    var bg = document.getElementById('lg-bg');
    var av = document.getElementById('lg-av');
    if (bg && IM.wall) bg.style.backgroundImage = 'url(' + IM.wall + ')';
    if (av && IM.av) av.src = IM.av;
  }
  var boot = document.getElementById('boot');
  if (boot) boot.classList.add('out');
  setTimeout(function () {
    var lg = document.getElementById('login');
    if (lg) lg.classList.add('on');
    var inp = document.getElementById('lg-in');
    if (inp) inp.focus();
  }, 320);
}

function enterDesktop(isGuest) {
  var lg = document.getElementById('login');
  var err = document.getElementById('lg-err');
  if (err) err.textContent = '';
  if (lg) {
    lg.style.opacity = '0';
    lg.style.visibility = 'hidden';
    lg.classList.remove('on');
  }
  var desk = document.getElementById('desk');
  if (desk) desk.classList.add('on');
  startDesk(!!isGuest);
}

function doLogin() {
  var input = document.getElementById('lg-in');
  var field = document.getElementById('lg-field');
  var err = document.getElementById('lg-err');
  if (!input) return;

  if (input.value.trim() !== '123a') {
    input.classList.add('err');
    if (field) {
      field.classList.remove('shake');
      void field.offsetWidth;
      field.classList.add('shake');
    }
    if (err) err.textContent = 'Incorrect password — enter 123a or click Guest Access.';
    setTimeout(function () { input.classList.remove('err'); }, 750);
    input.focus();
    return;
  }
  enterDesktop(false);
}

function togglePwVis() {
  var inp = document.getElementById('lg-in');
  var btn = document.getElementById('lg-eye');
  if (!inp || !btn) return;
  var showing = inp.type === 'text';
  inp.type = showing ? 'password' : 'text';
  btn.setAttribute('aria-pressed', String(!showing));
  btn.setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
  btn.innerHTML = showing
    ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>'
    : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>';
  inp.focus();
}

function lockOS() {
  closeAllMenus();
  var sp = document.getElementById('spot'); if (sp) sp.classList.remove('on');
  var mc = document.getElementById('mc'); if (mc) mc.classList.remove('on');
  var desk = document.getElementById('desk'); if (desk) desk.classList.remove('on');
  var lg = document.getElementById('login');
  var inp = document.getElementById('lg-in');
  var err = document.getElementById('lg-err');
  if (err) err.textContent = '';
  if (inp) { inp.value = ''; inp.type = 'password'; }
  if (lg) {
    lg.style.visibility = 'visible';
    lg.style.opacity = '1';
    lg.classList.add('on');
  }
  setTimeout(function () { if (inp) inp.focus(); }, 100);
}

// ── DESKTOP HYDRATION ─────────────────────────────
function renderDesktopIconsAndDock() {
  var di = document.getElementById('di');
  if (di) {
    di.innerHTML = DP_APPS.filter(function (a) { return a.desk; }).map(function (a) {
      return '<div class="di" role="button" tabindex="0" data-app="' + a.id + '" aria-label="Open ' + escHtml(a.nm) + '">' +
        dpSquircle(a.id, 44, 21) +
        '<div class="di-l">' + escHtml(a.nm) + '</div></div>';
    }).join('');

    di.querySelectorAll('.di').forEach(function (el) {
      var id = el.dataset.app;
      el.addEventListener('click', function (e) {
        e.stopPropagation();
        di.querySelectorAll('.di').forEach(function (x) { x.classList.remove('selected'); });
        el.classList.add('selected');
        if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) {
          ow(id);
        }
      });
      el.addEventListener('dblclick', function () { ow(id); });
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ow(id); }
      });
    });

    document.getElementById('desk').addEventListener('click', function (e) {
      if (!e.target.closest('.di')) {
        di.querySelectorAll('.di').forEach(function (x) { x.classList.remove('selected'); });
      }
    });
  }

  var dock = document.getElementById('dock');
  if (dock) {
    var html = '<button type="button" class="dk dk-mob-only mob-pin" id="dk-mob-home" onclick="pocketGoHome()" aria-label="Home">' +
      '<div class="dk-i" style="background:linear-gradient(135deg,#FF9500,#FFB84D)">' + dpSvg('home', 20) + '</div>' +
      '<span class="dk-l">Home</span><span class="dk-d"></span></button>';

    DP_APPS.filter(function (a) { return a.dock; }).forEach(function (a) {
      if (a.sepBefore) html += '<div class="dk-sep" aria-hidden="true"></div>';
      html += '<button type="button" class="dk' + (a.mobPin ? ' mob-pin' : '') + '" id="dk-' + a.id + '" onclick="dockClick(\'' + a.id + '\')" aria-label="' + escHtml(a.nm) + '">' +
        '<div class="dk-i" style="background:' + a.bg + '">' + dpSvg(a.id, 21) + '</div>' +
        '<span class="dk-l">' + escHtml(a.nm) + '</span><span class="dk-d"></span></button>';
    });

    // Resume on mobile pin + All Apps launcher on mobile
    html += '<button type="button" class="dk dk-mob-only mob-pin" id="dk-mob-resume" onclick="ow(\'resume\')" aria-label="Resume">' +
      '<div class="dk-i" style="background:linear-gradient(135deg,#FF9500,#E67E00)">' + dpSvg('resume', 20) + '</div>' +
      '<span class="dk-l">Resume</span><span class="dk-d"></span></button>';
    html += '<button type="button" class="dk dk-mob-only mob-pin" id="dk-mob-apps" onclick="missionControl()" aria-label="All Apps">' +
      '<div class="dk-i" style="background:linear-gradient(135deg,#303038,#4a4a55)">' + dpSvg('apps', 20) + '</div>' +
      '<span class="dk-l">Apps</span><span class="dk-d"></span></button>';

    dock.innerHTML = html;
  }
}

function renderStageAndPocketHome() {
  var p = PORTFOLIO_DATA.profile;
  var heroEl = document.getElementById('desk-hero');
  if (heroEl) {
    heroEl.innerHTML =
      '<div class="dh-bar" id="dh-drag-bar">' +
        '<span class="dh-grip">⋮⋮ Welcome · Intro Card</span>' +
        '<button type="button" class="dh-hide-btn" id="dh-hide-btn" onclick="toggleHeroCard(false)" aria-label="Hide intro card" title="Hide card (can restore anytime)">×</button>' +
      '</div>' +
      '<div class="dh-badge"><span class="wg-dot"></span><span>' + escHtml(p.status) + ' · ' + escHtml(p.yearLabel) + '</span></div>' +
      '<h1 class="dh-h1">' + escHtml(p.headline) + '</h1>' +
      '<div class="dh-role">' + escHtml(p.role) + ' · ' + escHtml(p.university) + '</div>' +
      '<p class="dh-p">' + escHtml(p.heroSub) + '</p>' +
      '<div class="dh-ctas">' +
        '<button type="button" class="cta-pri" onclick="ow(\'projects\')">' + dpSvg('projects', 15) + ' Explore Projects (' + PORTFOLIO_DATA.projects.length + ')</button>' +
        '<button type="button" class="cta-sec" onclick="ow(\'bot\')">' + dpSvg('bot', 15) + ' Ask 3D OrangeBot</button>' +
        '<button type="button" class="cta-sec" onclick="ow(\'term\')">' + dpSvg('term', 15) + ' Terminal · ⌘K</button>' +
      '</div>' +
      '<div class="dh-kbs"><span>⌘Space Spotlight</span><span>⌘K Terminal</span><span>Right-click Wallpaper</span></div>';
    initHeroDrag(heroEl);
  }
  syncHeroUiState();

  renderCalendarWidget();

  var pk = document.getElementById('pocket-home');
  if (pk) {
    var feat = PORTFOLIO_DATA.projects.slice(0, 3);
    pk.innerHTML =
      '<div class="pk-hero">' +
        '<div class="dh-badge" style="margin-bottom:10px"><span class="wg-dot"></span><span>' + escHtml(p.status) + '</span></div>' +
        '<h1 style="font-size:1.3rem;font-weight:800;color:#fff;margin-bottom:4px">' + escHtml(p.headline) + '</h1>' +
        '<div style="font-size:.76rem;color:var(--gold);font-weight:600;margin-bottom:8px">' + escHtml(p.role) + ' · ' + escHtml(p.yearLabel) + '</div>' +
        '<p style="font-size:.77rem;color:var(--text2);line-height:1.55;margin-bottom:13px">' + escHtml(p.heroSub) + '</p>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
          '<button type="button" class="cta-pri" onclick="ow(\'projects\')">Explore Projects</button>' +
          '<button type="button" class="cta-sec" onclick="ow(\'bot\')">3D OrangeBot AI</button>' +
          '<button type="button" class="cta-sec" onclick="ow(\'resume\')">Resume / PDF</button>' +
        '</div>' +
      '</div>' +
      '<div class="pk-row-2">' +
        '<div class="wcard"><div class="wc-hd"><span>Today</span></div><div class="wg-time" id="pk-time" style="font-size:1.25rem">--:--</div><div class="wg-date" id="pk-weath">Weather loading...</div></div>' +
        '<div class="wcard" onclick="ow(\'music\')" style="cursor:pointer"><div class="wc-hd"><span>Now Playing</span></div><div class="wg-tr-n" id="pk-tr-nm">Ready</div><div class="wg-tr-a" id="pk-tr-ar">Tap to listen</div></div>' +
      '</div>' +
      '<div class="wcard">' +
        '<div class="wc-hd"><span>Flagship Builds</span><button type="button" onclick="ow(\'projects\')" style="background:none;border:none;color:var(--gold);font-size:.62rem;font-weight:700;cursor:pointer">All ' + PORTFOLIO_DATA.projects.length + ' →</button></div>' +
        feat.map(function (pr) {
          return '<div onclick="openProjectDetail(\'' + pr.id + '\')" style="display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-top:1px solid rgba(255,255,255,.06);cursor:pointer">' +
            '<div><div style="font-size:.78rem;font-weight:700;color:#fff">' + escHtml(pr.name) + '</div><div style="font-size:.66rem;color:var(--text2)">' + escHtml(pr.tagline) + '</div></div>' +
            '<span class="pb pb-l">' + escHtml(pr.status) + '</span></div>';
        }).join('') +
      '</div>' +
      '<div class="wcard"><div class="wc-hd"><span>Pocket OS Apps</span></div><div class="pk-apps-grid">' +
        DP_APPS.filter(function (a) { return a.id !== 'tour'; }).map(function (a) {
          return '<button type="button" class="pk-app" onclick="ow(\'' + a.id + '\')">' + dpSquircle(a.id, 46, 21) + '<span class="pk-lbl">' + escHtml(a.nm) + '</span></button>';
        }).join('') +
      '</div></div>';
  }
}

function renderCalendarWidget() {
  var grid = document.getElementById('wg-cal');
  var dateEl = document.getElementById('wg-date');
  if (!grid || !dateEl) return;
  var now = new Date();
  var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  dateEl.textContent = days[now.getDay()] + ', ' + months[now.getMonth()] + ' ' + now.getDate() + ', ' + now.getFullYear();

  var firstDay = new Date(now.getFullYear(), now.getMonth(), 1).getDay();
  var totalDays = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  var out = ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(function (d) { return '<div class="cal-dh">' + d + '</div>'; }).join('');
  for (var i = 0; i < firstDay; i++) out += '<div class="cal-d"></div>';
  for (var day = 1; day <= totalDays; day++) {
    out += '<div class="cal-d' + (day === now.getDate() ? ' today' : '') + '">' + day + '</div>';
  }
  grid.innerHTML = out;
}

// ── DESKTOP START & TOUR ──────────────────────────
var tSl = 1;
function resetTour() {
  tSl = 1;
  [1, 2, 3].forEach(function (n) {
    var sl = document.getElementById('ts' + n);
    if (sl) sl.style.display = n === 1 ? 'flex' : 'none';
  });
  var dots = document.getElementById('tour-dots');
  if (dots) {
    Array.from(dots.children).forEach(function (d, i) {
      d.style.background = i === 0 ? '#FF9500' : 'rgba(255,255,255,0.2)';
    });
  }
  var btn = document.getElementById('tour-btn');
  if (btn) btn.textContent = 'Next →';
}

function nextTour() {
  var cur = document.getElementById('ts' + tSl);
  var dots = document.getElementById('tour-dots');
  if (cur) cur.style.display = 'none';
  if (dots && dots.children[tSl - 1]) dots.children[tSl - 1].style.background = 'rgba(255,255,255,0.2)';
  tSl++;
  if (tSl > 3) { cw('tour'); resetTour(); return; }
  var nxt = document.getElementById('ts' + tSl);
  if (nxt) nxt.style.display = 'flex';
  if (dots && dots.children[tSl - 1]) dots.children[tSl - 1].style.background = '#FF9500';
  var btn = document.getElementById('tour-btn');
  if (btn && tSl === 3) btn.textContent = 'Get Started';
}

var battInfo = { supported: false, level: 100, charging: true };
var weatherInfo = { summary: 'Live Telemetry Ready', city: 'India', temp: null };

function initLiveApis() {
  if (navigator.getBattery) {
    navigator.getBattery().then(function (b) {
      battInfo.supported = true;
      var updateB = function () {
        var el = document.getElementById('mb-batt');
        var pct = Math.round(b.level * 100);
        battInfo.level = pct;
        battInfo.charging = b.charging;
        if (el) {
          el.style.display = 'inline-flex';
          el.innerHTML = '<span style="color:' + (b.charging ? '#32D74B' : '#FF9500') + '">●</span> ' + pct + '%' + (b.charging ? ' CHG' : '');
        }
      };
      updateB();
      b.addEventListener('levelchange', updateB);
      b.addEventListener('chargingchange', updateB);
    }).catch(function () {});
  }
}

function startDesk(isGuest) {
  if (window.deskStarted) return;
  window.deskStarted = true;

  renderDesktopIconsAndDock();
  renderStageAndPocketHome();
  hydratePortfolioApps();
  drawWall();

  clockTick();
  setInterval(clockTick, 1000);
  fetchWeather();
  initLiveApis();
  setupMB();
  setupCtx();
  initMusic();

  setTimeout(function () {
    notify(
      isGuest ? 'Guest Session Active' : 'Welcome to DP OS',
      'Explore Projects, Spotlight (⌘Space) or Terminal (⌘K).'
    );
  }, 550);
}

function clockTick() {
  var now = new Date(), h = now.getHours(), m = now.getMinutes(), s = now.getSeconds(), ap = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  var txt = pad(h) + ':' + pad(m) + ':' + pad(s) + ' ' + ap;
  var shortTxt = pad(h) + ':' + pad(m) + ' ' + ap;
  var el = document.getElementById('mb-clk');
  var wgt = document.getElementById('wg-time');
  var pkt = document.getElementById('pk-time');
  if (el) el.textContent = txt;
  if (wgt) wgt.textContent = shortTxt;
  if (pkt) pkt.textContent = shortTxt;
}
function pad(n) { return n < 10 ? '0' + n : String(n); }

function updateWeatherUI(temp, city) {
  weatherInfo.temp = temp;
  weatherInfo.city = city || 'Local';
  weatherInfo.summary = temp + '°C · ' + weatherInfo.city;
  var el = document.getElementById('mb-weath');
  var wg = document.getElementById('wg-weath');
  var pk = document.getElementById('pk-weath');
  if (el) el.textContent = temp + '°C ' + weatherInfo.city;
  if (wg) wg.textContent = temp + '°C · ' + weatherInfo.city;
  if (pk) pk.textContent = temp + '°C · ' + weatherInfo.city;
}

function fetchWeather() {
  function fetchCoords(lat, lon, label) {
    fetch('https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lon + '&current_weather=true')
      .then(function (r) { if (!r.ok) throw new Error('weather'); return r.json(); })
      .then(function (d) {
        if (d && d.current_weather) updateWeatherUI(Math.round(d.current_weather.temperature), label);
      }).catch(function () {});
  }

  // Only use browser GPS when permission is already granted (zero unsolicited popups / zero 429 ipapi noise)
  if (navigator.permissions && navigator.permissions.query && navigator.geolocation) {
    navigator.permissions.query({ name: 'geolocation' }).then(function (res) {
      if (res && res.state === 'granted') {
        navigator.geolocation.getCurrentPosition(function (pos) {
          fetchCoords(pos.coords.latitude, pos.coords.longitude, 'Local');
        }, function () {
          fetchCoords(31.2536, 75.7037, 'LPU');
        });
      } else {
        fetchCoords(31.2536, 75.7037, 'LPU');
      }
    }).catch(function () {
      fetchCoords(31.2536, 75.7037, 'LPU');
    });
  } else {
    fetchCoords(31.2536, 75.7037, 'LPU');
  }
}

// ── MENUBAR & POPOVERS ────────────────────────────
function closeAllMenus() {
  document.querySelectorAll('.mb-m, .mb-brand').forEach(function (m) { m.classList.remove('op'); });
  var pop = document.getElementById('mb-pop');
  if (pop) pop.classList.remove('on');
  var ctx = document.getElementById('ctx');
  if (ctx) ctx.style.display = 'none';
}

function setupMB() {
  document.querySelectorAll('.mb-m, .mb-brand').forEach(function (m) {
    m.addEventListener('click', function (e) {
      e.stopPropagation();
      var was = m.classList.contains('op');
      closeAllMenus();
      if (!was) m.classList.add('op');
    });
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('#mb-pop') && !e.target.closest('.mb-ri')) {
      closeAllMenus();
    }
  });
}

function showStatusPop(kind, ev) {
  if (ev) ev.stopPropagation();
  var pop = document.getElementById('mb-pop');
  if (!pop) return;
  var same = pop.classList.contains('on') && pop.dataset.kind === kind;
  closeAllMenus();
  if (same) return;

  pop.dataset.kind = kind;
  if (kind === 'batt') {
    pop.innerHTML =
      '<div style="font-size:.7rem;font-weight:700;color:var(--gold);margin-bottom:6px;text-transform:uppercase;letter-spacing:.12em">Power & Session</div>' +
      '<div style="font-size:.82rem;font-weight:600;color:#fff;margin-bottom:4px">' + (battInfo.supported ? (battInfo.level + '% ' + (battInfo.charging ? '(Charging)' : '(Battery)')) : 'AC Power · Web Session') + '</div>' +
      '<div style="font-size:.68rem;color:var(--text2);margin-bottom:10px">DP OS running smoothly in dark glassmorphic mode.</div>' +
      '<button type="button" class="rv-btn" style="width:100%" onclick="ow(\'sys\');closeAllMenus()">Open System Info</button>';
  } else {
    pop.innerHTML =
      '<div style="font-size:.7rem;font-weight:700;color:var(--cyan);margin-bottom:6px;text-transform:uppercase;letter-spacing:.12em">Environment & Status</div>' +
      '<div style="font-size:.84rem;font-weight:700;color:#fff;margin-bottom:4px">' + escHtml(weatherInfo.summary) + '</div>' +
      '<div style="font-size:.69rem;color:var(--lime);margin-bottom:10px">● ' + escHtml(PORTFOLIO_DATA.profile.status) + '</div>' +
      '<button type="button" class="rv-btn" style="width:100%" onclick="ow(\'contact\');closeAllMenus()">Connect with Diwaker</button>';
  }
  pop.classList.add('on');
}

// ── AUDIO SFX ─────────────────────────────────────
var actx = null;
function initSfx() {
  if (!actx && (window.AudioContext || window.webkitAudioContext)) {
    try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {}
  }
}
function playSfx(type) {
  if (!actx) return;
  try {
    var osc = actx.createOscillator(), gain = actx.createGain();
    osc.connect(gain); gain.connect(actx.destination);
    var t = actx.currentTime;
    if (type === 'click') {
      osc.type = 'sine'; osc.frequency.setValueAtTime(580, t); osc.frequency.exponentialRampToValueAtTime(120, t + 0.045);
      gain.gain.setValueAtTime(0.06, t); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
      osc.start(t); osc.stop(t + 0.045);
    } else if (type === 'pop') {
      osc.type = 'sine'; osc.frequency.setValueAtTime(420, t); osc.frequency.exponentialRampToValueAtTime(820, t + 0.08);
      gain.gain.setValueAtTime(0.06, t); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      osc.start(t); osc.stop(t + 0.08);
    }
  } catch (e) {}
}
document.addEventListener('click', initSfx);

// ── WINDOW MANAGER ────────────────────────────────
var topZ = 100, openW = {}, minS = {}, prevSz = {}, activeWinId = null;

function focusWin(id) {
  activeWinId = id || null;
  document.querySelectorAll('.win').forEach(function (winEl) {
    winEl.classList.toggle('focused', winEl.id === 'win-' + id && winEl.classList.contains('on'));
  });
  var w = id ? document.getElementById('win-' + id) : null;
  if (w && w.classList.contains('on')) w.style.zIndex = ++topZ;
}

function focusTopRemaining() {
  var bestId = null, bestZ = -1;
  Object.keys(openW).forEach(function (k) {
    if (minS[k]) return;
    var el = document.getElementById('win-' + k);
    if (!el || !el.classList.contains('on')) return;
    var z = parseInt(el.style.zIndex, 10) || 100;
    if (z >= bestZ) { bestZ = z; bestId = k; }
  });
  focusWin(bestId);
}

function updateStageDimming() {
  var st = document.getElementById('desk-stage');
  if (!st) return;
  var hasVisibleWin = Object.keys(openW).some(function (k) { return !minS[k]; });
  var hasMaximized = Object.keys(openW).some(function (k) {
    var w = document.getElementById('win-' + k);
    return !minS[k] && w && w.dataset.mx === '1';
  });
  var isMobile = window.innerWidth <= 768;
  st.classList.toggle('dimmed', isMobile ? hasVisibleWin : hasMaximized);
}

function dockClick(id) {
  if (openW[id] && !minS[id] && activeWinId === id) {
    mw(id);
    return;
  }
  ow(id);
}

function pocketGoHome() {
  Object.keys(openW).forEach(function (id) {
    var w = document.getElementById('win-' + id);
    if (w) w.classList.remove('on');
    minS[id] = true;
  });
  activeWinId = null;
  updateStageDimming();
}

function ow(id) {
  var w = document.getElementById('win-' + id);
  var dk = document.getElementById('dk-' + id);
  if (!w) return;

  if (id === 'tour') resetTour();

  if (openW[id]) {
    if (minS[id]) {
      w.style.display = 'flex';
      w.classList.add('on');
      w.style.animation = 'wO .25s var(--ease)';
      minS[id] = false;
    }
    focusWin(id);
    updateStageDimming();
    if (id === 'github') loadGH();
    if (id === 'music') ensureYouTubeApi();
    if (id === 'bot') initOrangeBotWin();
    if (id === 'term') setTimeout(function () { var ti = document.getElementById('ti'); if (ti) ti.focus(); }, 60);
    return;
  }

  var wl = document.getElementById('wl');
  var wlW = wl ? wl.clientWidth : window.innerWidth;
  var wlH = wl ? wl.clientHeight : (window.innerHeight - 112);

  // Measure target natural size before positioning
  w.classList.remove('genie');
  w.style.transform = '';
  w.classList.add('on');

  var safeLeft = wlW >= 1120 ? 274 : 14;
  var safeRight = wlW > 768 ? 196 : 12;
  var rawW = parseInt(w.dataset.w || w.offsetWidth || 500, 10);
  var rawH = parseInt(w.dataset.h || w.offsetHeight || 480, 10);
  var ww = Math.min(rawW, wlW - 24);
  var wh = Math.min(rawH, wlH - 16);
  w.style.width = ww + 'px';
  w.style.height = wh + 'px';

  var n = Object.keys(openW).length;
  var cx, cy;
  if (id === 'tour') {
    cx = Math.max(12, Math.round((wlW - ww) / 2));
    cy = Math.max(18, Math.round((wlH - wh) / 2));
  } else if (wlW - safeLeft - safeRight >= ww) {
    var spanW = wlW - safeLeft - safeRight;
    cx = safeLeft + Math.round((spanW - ww) / 2) + ((n % 3) * 18 - 12);
    cx = Math.max(safeLeft, Math.min(cx, wlW - safeRight - ww));
    cy = Math.max(10, Math.min(14 + n * 20, wlH - wh - 10));
  } else {
    var baseX = Math.max(14, Math.round((wlW - ww) / 2) + ((n % 3) * 16 - 10));
    cx = Math.max(12, Math.min(baseX, wlW - ww - 12));
    cy = Math.max(10, Math.min(14 + n * 20, wlH - wh - 10));
  }
  w.style.left = Math.round(cx) + 'px';
  w.style.top = Math.round(cy) + 'px';

  openW[id] = true;
  minS[id] = false;
  if (dk) dk.classList.add('run');

  if (!w._focusBound) {
    w._focusBound = true;
    w.addEventListener('mousedown', function () { focusWin(id); });
    w.addEventListener('touchstart', function () { focusWin(id); }, { passive: true });
  }

  focusWin(id);
  updateStageDimming();
  drag(w, document.getElementById('b-' + id));
  rsz(w);

  if (id === 'skills') setTimeout(animBars, 200);
  if (id === 'snake') snakeInit();
  if (id === 'github') setTimeout(loadGH, 150);
  if (id === 'music') ensureYouTubeApi();
  if (id === 'bot') initOrangeBotWin();
  if (id === 'term') setTimeout(function () { var ti = document.getElementById('ti'); if (ti) ti.focus(); }, 80);
  playSfx('pop');
}

function cw(id) {
  var w = document.getElementById('win-' + id);
  var dk = document.getElementById('dk-' + id);
  if (!w) return;
  w.classList.remove('on', 'focused');
  w.dataset.mx = '0';
  delete openW[id];
  delete minS[id];
  if (dk) dk.classList.remove('run');
  if (id === 'snake') snakeStop();
  if (id === 'tour') resetTour();
  focusTopRemaining();
  updateStageDimming();
  playSfx('click');
}

function mw(id) {
  var w = document.getElementById('win-' + id);
  if (!w) return;
  playSfx('pop');

  // Target-aware Genie transform towards its Dock icon
  var dk = document.getElementById('dk-' + id) || document.getElementById('dock');
  if (dk) {
    var wr = w.getBoundingClientRect();
    var dr = dk.getBoundingClientRect();
    var gx = (dr.left + dr.width / 2) - (wr.left + wr.width / 2);
    var gy = (dr.top + dr.height / 2) - (wr.top + wr.height / 2);
    w.style.setProperty('--gx', Math.round(gx) + 'px');
    w.style.setProperty('--gy', Math.round(gy) + 'px');
  }

  w.classList.add('genie');
  setTimeout(function () {
    w.classList.remove('on', 'genie', 'focused');
    minS[id] = true;
    focusTopRemaining();
    updateStageDimming();
  }, 270);
}

function xw(id) {
  var w = document.getElementById('win-' + id);
  if (!w) return;
  if (w.dataset.mx === '1') {
    w.style.cssText = prevSz[id] || '';
    w.dataset.mx = '0';
  } else {
    prevSz[id] = w.style.cssText;
    w.style.left = '0px';
    w.style.top = '0px';
    w.style.width = '100%';
    w.style.height = '100%';
    w.dataset.mx = '1';
  }
  focusWin(id);
  updateStageDimming();
  if (id === 'bot' && typeof botCtrl !== 'undefined' && botCtrl) {
    setTimeout(function () { botCtrl.resize(); }, 60);
  }
}

function drag(win, bar) {
  if (!bar || bar._d) return;
  bar._d = true;
  var ox, oy, sl, st;
  function s(cx, cy) {
    ox = cx; oy = cy;
    sl = parseInt(win.style.left, 10) || 0;
    st = parseInt(win.style.top, 10) || 0;
    focusWin(win.id.replace('win-', ''));
  }
  function mv(cx, cy) {
    var wl = document.getElementById('wl');
    var maxW = wl ? wl.clientWidth : window.innerWidth;
    var maxH = wl ? wl.clientHeight : (window.innerHeight - 112);
    win.style.left = Math.max(-win.offsetWidth + 100, Math.min(sl + (cx - ox), maxW - 100)) + 'px';
    win.style.top = Math.max(0, Math.min(st + (cy - oy), maxH - 38)) + 'px';
  }
  bar.addEventListener('mousedown', function (e) {
    if (e.target.closest('.wd') || window.innerWidth <= 768) return;
    e.preventDefault();
    s(e.clientX, e.clientY);
    function m(ev) { mv(ev.clientX, ev.clientY); }
    function u() { document.removeEventListener('mousemove', m); document.removeEventListener('mouseup', u); }
    document.addEventListener('mousemove', m);
    document.addEventListener('mouseup', u);
  });
  bar.addEventListener('touchstart', function (e) {
    if (e.target.closest('.wd') || window.innerWidth <= 768) return;
    s(e.touches[0].clientX, e.touches[0].clientY);
    function m(ev) { ev.preventDefault(); mv(ev.touches[0].clientX, ev.touches[0].clientY); }
    function u() { document.removeEventListener('touchmove', m); document.removeEventListener('touchend', u); }
    document.addEventListener('touchmove', m, { passive: false });
    document.addEventListener('touchend', u);
  }, { passive: true });
}

function rsz(win) {
  var rs = win.querySelector('.wrs');
  if (!rs || rs._r) return;
  rs._r = true;
  var ox, oy, sw, sh;
  rs.addEventListener('mousedown', function (e) {
    e.preventDefault(); e.stopPropagation();
    ox = e.clientX; oy = e.clientY;
    sw = win.offsetWidth; sh = win.offsetHeight;
    var wl = document.getElementById('wl');
    var maxH = wl ? wl.clientHeight - (parseInt(win.style.top, 10) || 0) : 700;
    function m(ev) {
      win.style.width = Math.max(300, sw + (ev.clientX - ox)) + 'px';
      win.style.height = Math.max(200, Math.min(maxH, sh + (ev.clientY - oy))) + 'px';
    }
    function u() { document.removeEventListener('mousemove', m); document.removeEventListener('mouseup', u); }
    document.addEventListener('mousemove', m);
    document.addEventListener('mouseup', u);
  });
}

function animBars() {
  document.querySelectorAll('.br-f').forEach(function (b) {
    b.style.width = (b.dataset.w || '0') + '%';
  });
}

// ── PORTFOLIO HYDRATION (SINGLE SOURCE OF TRUTH) ──
var pfState = { cat: 'all', q: '', detailId: null };
var certFilter = 'all';

function hydratePortfolioApps() {
  renderAboutWin();
  initProjectsApp();
  renderSkillsWin();
  renderCertsWin('all');
  renderAchWin();
  renderContactWin();
  renderSafariWin();
  renderResumeWin();
  renderGalleryWin();
  renderWallpaperWin();
  renderSysWin();
}

function renderAboutWin() {
  var p = PORTFOLIO_DATA.profile;
  var el = document.getElementById('ab-body');
  if (!el) return;
  el.innerHTML =
    '<div class="ab-hero">' +
      '<img class="ab-ph" id="ab-ph" src="' + ((window.IM && IM.av) || '') + '" alt="Diwaker Pandey portrait"/>' +
      '<div><div class="ab-h1">' + escHtml(p.name) + '</div>' +
      '<div class="ab-role">' + escHtml(p.role) + ' · LPU · ' + escHtml(p.yearLabel) + '</div>' +
      '<div class="ab-p">' + escHtml(p.heroSub) + '</div>' +
      '<div class="chips"><span class="chip ch-o">TypeScript / React 19</span><span class="chip ch-o">Node / Express RBAC</span><span class="chip ch-b">Supabase + Gemini AI</span><span class="chip ch-g">Open to Work</span></div></div>' +
    '</div>' +
    '<div class="ws">Internship &amp; Experience</div>' +
    p.experience.map(function (ex) {
      return '<div class="exp-card">' +
        '<div class="exp-hd"><div class="exp-role">' + escHtml(ex.title) + '</div><div class="exp-dt">' + escHtml(ex.period) + '</div></div>' +
        '<div class="exp-org">' + escHtml(ex.org) + '</div>' +
        '<div class="exp-d">' + escHtml(ex.summary) + '</div></div>';
    }).join('') +
    '<div class="ws">Quick Info</div>' +
    '<div class="ig">' +
      '<div class="ic"><div class="ic-l">University</div><div class="ic-v">LPU — B.Tech CSE</div></div>' +
      '<div class="ic"><div class="ic-l">Academic Year</div><div class="ic-v">' + escHtml(p.yearLabel) + ' · CGPA ' + escHtml(p.cgpa) + '</div></div>' +
      '<div class="ic"><div class="ic-l">Location</div><div class="ic-v">' + escHtml(p.location) + '</div></div>' +
      '<div class="ic"><div class="ic-l">Status</div><div class="ic-v" style="color:var(--lime)">● ' + escHtml(p.status) + '</div></div>' +
      '<div class="ic"><div class="ic-l">Email</div><div class="ic-v"><a href="mailto:' + escHtml(p.email) + '">' + escHtml(p.email) + '</a></div></div>' +
      '<div class="ic"><div class="ic-l">Phone</div><div class="ic-v"><a href="' + safeHref(p.phoneHref) + '">' + escHtml(p.phone) + '</a></div></div>' +
    '</div>' +
    '<div class="ws">Education</div>' +
    '<div class="ig">' +
      p.education.map(function (ed, idx) {
        return '<div class="ic"' + (idx === 0 ? ' style="grid-column:span 2"' : '') + '><div class="ic-l">' + escHtml(ed.period) + '</div><div class="ic-v"><strong style="color:#fff">' + escHtml(ed.school) + '</strong> — ' + escHtml(ed.detail) + '</div></div>';
      }).join('') +
    '</div>' +
    '<div style="background:rgba(255,149,0,.08);border:1px solid rgba(255,149,0,.25);border-radius:8px;padding:11px 13px;font-size:.77rem;color:rgba(255,255,255,.82);font-style:italic">"' + escHtml(p.motto) + '"</div>';
}

// ── FINDER PROJECTS APP ───────────────────────────
function getFilteredProjects() {
  var q = (pfState.q || '').trim().toLowerCase();
  return PORTFOLIO_DATA.projects.filter(function (pr) {
    if (pfState.cat === 'featured' && !pr.featured) return false;
    if (pfState.cat !== 'all' && pfState.cat !== 'featured' && pr.category !== pfState.cat) return false;
    if (!q) return true;
    return pr.name.toLowerCase().indexOf(q) > -1 ||
      pr.tagline.toLowerCase().indexOf(q) > -1 ||
      pr.summary.toLowerCase().indexOf(q) > -1 ||
      pr.stack.join(' ').toLowerCase().indexOf(q) > -1;
  });
}

function initProjectsApp() {
  renderProjectsShell();
}

function renderProjectsShell() {
  var wrap = document.getElementById('pf-root');
  if (!wrap) return;
  var counts = {
    all: PORTFOLIO_DATA.projects.length,
    featured: PORTFOLIO_DATA.projects.filter(function (x) { return x.featured; }).length,
    ai: PORTFOLIO_DATA.projects.filter(function (x) { return x.category === 'ai'; }).length,
    fullstack: PORTFOLIO_DATA.projects.filter(function (x) { return x.category === 'fullstack'; }).length,
    tools: PORTFOLIO_DATA.projects.filter(function (x) { return x.category === 'tools'; }).length
  };
  var cats = [
    { id: 'all', lbl: 'All Projects' },
    { id: 'featured', lbl: 'Featured' },
    { id: 'ai', lbl: 'AI & ML' },
    { id: 'fullstack', lbl: 'Full Stack' },
    { id: 'tools', lbl: 'Tools & 3D' }
  ];

  var detailProj = pfState.detailId ? PORTFOLIO_DATA.projects.find(function (p) { return p.id === pfState.detailId; }) : null;

  var sideHtml = '<aside class="pf-side" aria-label="Project categories"><div class="pf-side-h">Favorites</div>' +
    cats.map(function (c) {
      return '<button type="button" class="pf-cat' + (!detailProj && pfState.cat === c.id ? ' on' : '') + '" onclick="setProjCat(\'' + c.id + '\')">' +
        '<span>' + escHtml(c.lbl) + '</span><span class="pf-cnt">' + counts[c.id] + '</span></button>';
    }).join('') + '</aside>';

  var crumbHtml = detailProj
    ? '<button type="button" onclick="closeProjectDetail()">← Back</button><span>Finder › Projects › <strong style="color:#fff">' + escHtml(detailProj.name) + '</strong></span>'
    : '<span>Finder › <strong style="color:#fff">Projects</strong></span>';

  var mainHtml = '';
  if (detailProj) {
    var idx = PORTFOLIO_DATA.projects.findIndex(function (p) { return p.id === detailProj.id; });
    var prev = PORTFOLIO_DATA.projects[(idx - 1 + PORTFOLIO_DATA.projects.length) % PORTFOLIO_DATA.projects.length];
    var next = PORTFOLIO_DATA.projects[(idx + 1) % PORTFOLIO_DATA.projects.length];
    mainHtml =
      '<div class="pf-detail">' +
        '<div class="pf-detail-ban" style="background:' + detailProj.grad + '">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px">' +
            '<span class="pj-code">' + escHtml(detailProj.code) + ' · ' + escHtml(detailProj.year) + '</span>' +
            '<span class="pb ' + (detailProj.statusKind === 'live' ? 'pb-l' : 'pb-h') + '">' + escHtml(detailProj.status) + '</span>' +
          '</div>' +
          '<h2 class="pf-det-h">' + escHtml(detailProj.name) + '</h2>' +
          '<div style="font-size:.8rem;color:rgba(255,255,255,.85)">' + escHtml(detailProj.tagline) + '</div>' +
        '</div>' +
        '<div class="pf-det-sec"><h4>Overview</h4><p>' + escHtml(detailProj.summary) + '</p></div>' +
        '<div class="pf-det-sec"><h4>Problem Solved</h4><p>' + escHtml(detailProj.problem) + '</p></div>' +
        '<div class="pf-det-sec"><h4>Key Architecture</h4><ul>' +
          detailProj.architecture.map(function (pt) { return '<li>' + escHtml(pt) + '</li>'; }).join('') +
        '</ul></div>' +
        '<div class="pf-det-sec"><h4>Tech Stack</h4><div class="pj-st">' +
          detailProj.stack.map(function (s) { return '<span class="stg">' + escHtml(s) + '</span>'; }).join('') +
        '</div></div>' +
        '<div class="pj-ls" style="margin-top:8px">' +
          (detailProj.live ? '<a href="' + safeHref(detailProj.live) + '" target="_blank" rel="noopener noreferrer" class="pj-a pri">↗ Open Live App</a>' : '') +
          '<a href="' + safeHref(detailProj.github) + '" target="_blank" rel="noopener noreferrer" class="pj-a">⬡ View Source on GitHub</a>' +
        '</div>' +
        '<div class="pf-det-nav">' +
          '<button type="button" class="pj-a" onclick="openProjectDetail(\'' + prev.id + '\')">← ' + escHtml(prev.name) + '</button>' +
          '<button type="button" class="pj-a" onclick="openProjectDetail(\'' + next.id + '\')">' + escHtml(next.name) + ' →</button>' +
        '</div>' +
      '</div>';
  } else {
    var list = getFilteredProjects();
    if (!list.length) {
      mainHtml = '<div style="padding:36px 16px;text-align:center;color:var(--text3);font-size:.8rem">No projects match "' + escHtml(pfState.q) + '".</div>';
    } else {
      mainHtml = '<div class="pf-grid">' + list.map(function (pr) {
        return '<article class="pj-card">' +
          '<div class="pj-banner" style="background:' + pr.grad + '">' +
            '<span class="pj-code">' + escHtml(pr.code) + '</span>' +
            '<span class="pb ' + (pr.statusKind === 'live' ? 'pb-l' : 'pb-h') + '">' + escHtml(pr.status) + '</span>' +
          '</div>' +
          '<div class="pj-inner">' +
            '<div class="pj-top"><div class="pj-nm">' + escHtml(pr.name) + '</div><span style="font-size:.62rem;color:var(--text3);font-family:var(--mono)">' + escHtml(pr.year) + '</span></div>' +
            '<div class="pj-tag">' + escHtml(pr.tagline) + '</div>' +
            '<div class="pj-d">' + escHtml(pr.summary) + '</div>' +
            '<div class="pj-st">' + pr.stack.slice(0, 4).map(function (s) { return '<span class="stg">' + escHtml(s) + '</span>'; }).join('') + '</div>' +
            '<div class="pj-ls">' +
              '<button type="button" class="pj-a pri" onclick="openProjectDetail(\'' + pr.id + '\')">Case Study</button>' +
              '<a href="' + safeHref(pr.github) + '" target="_blank" rel="noopener noreferrer" class="pj-a">⬡ GitHub</a>' +
              (pr.live ? '<a href="' + safeHref(pr.live) + '" target="_blank" rel="noopener noreferrer" class="pj-a">↗ Live</a>' : '') +
            '</div>' +
          '</div>' +
        '</article>';
      }).join('') + '</div>';
    }
  }

  wrap.innerHTML =
    '<div class="pf-toolbar">' +
      '<div class="pf-crumb">' + crumbHtml + '</div>' +
      '<input class="pf-search" id="pj-search" type="search" value="' + escHtml(pfState.q) + '" placeholder="Filter projects or stack..." aria-label="Search projects" oninput="filterProjects(this.value)"/>' +
    '</div>' +
    '<div class="pf-body">' + sideHtml + '<div class="pf-main">' + mainHtml + '</div></div>';
}

function setProjCat(cat) {
  pfState.cat = cat;
  pfState.detailId = null;
  renderProjectsShell();
}

function filterProjects(val) {
  pfState.q = val;
  pfState.detailId = null;
  renderProjectsShell();
  var inp = document.getElementById('pj-search');
  if (inp) { inp.focus(); inp.setSelectionRange(val.length, val.length); }
}

function openProjectDetail(id) {
  pfState.detailId = id;
  ow('projects');
  renderProjectsShell();
}

function closeProjectDetail() {
  pfState.detailId = null;
  renderProjectsShell();
}

// ── SKILLS, CERTS, ACHIEVEMENTS, CONTACT ──────────
function renderSkillsWin() {
  var el = document.getElementById('sk-body');
  if (!el) return;
  el.innerHTML =
    '<div class="sk-g">' + PORTFOLIO_DATA.skills.categories.map(function (c) {
      return '<div class="sk-c"><div class="sk-ct">' + escHtml(c.title) + '</div><div class="sk-tgs">' +
        c.tags.map(function (t) { return '<span class="sk-t">' + escHtml(t) + '</span>'; }).join('') +
      '</div></div>';
    }).join('') + '</div>' +
    '<div class="ws">Proficiency</div><div id="sk-b">' +
    PORTFOLIO_DATA.skills.proficiency.map(function (b) {
      var cls = b.tone === 'cyan' ? 'bf-c' : 'bf-g';
      var clr = b.tone === 'cyan' ? ' style="color:var(--cyan)"' : '';
      return '<div class="br"><span class="br-n">' + escHtml(b.name) + '</span><div class="br-t"><div class="br-f ' + cls + '" data-w="' + b.pct + '"></div></div><span class="br-p"' + clr + '>' + b.pct + '%</span></div>';
    }).join('') + '</div>';
}

function renderCertsWin(filter) {
  certFilter = filter || 'all';
  var el = document.getElementById('ct-body');
  if (!el) return;
  var items = PORTFOLIO_DATA.certifications.filter(function (c) {
    return certFilter === 'all' || c.kind === certFilter;
  });
  el.innerHTML =
    '<div class="ct-tabs">' +
      '<button type="button" class="ct-tab' + (certFilter === 'all' ? ' on' : '') + '" onclick="renderCertsWin(\'all\')">All (' + PORTFOLIO_DATA.certifications.length + ')</button>' +
      '<button type="button" class="ct-tab' + (certFilter === 'course' ? ' on' : '') + '" onclick="renderCertsWin(\'course\')">Online Courses</button>' +
      '<button type="button" class="ct-tab' + (certFilter === 'hackathon' ? ' on' : '') + '" onclick="renderCertsWin(\'hackathon\')">Hackathons</button>' +
    '</div>' +
    items.map(function (c) {
      var inner = '<div class="ct-ico">' + (c.kind === 'course' ? 'CRS' : 'HCK') + '</div>' +
        '<div><div class="ct-nm">' + escHtml(c.title) + '</div><div class="ct-or">' + escHtml(c.issuer) + '</div>' +
        '<div class="ct-ok">✓ ' + escHtml(c.badge) + '</div></div>' +
        (c.url ? '<div class="ct-arr">↗</div>' : '');
      return c.url
        ? '<a href="' + safeHref(c.url) + '" target="_blank" rel="noopener noreferrer" class="ct">' + inner + '</a>'
        : '<div class="ct">' + inner + '</div>';
    }).join('');
}

function renderAchWin() {
  var el = document.getElementById('ach-body');
  if (!el) return;
  el.innerHTML = '<div class="ach-g">' + PORTFOLIO_DATA.achievements.map(function (a) {
    var col = a.tone === 'cyan' ? 'var(--cyan)' : a.tone === 'lime' ? 'var(--lime)' : a.tone === 'purple' ? 'var(--purple)' : 'var(--gold)';
    return '<div class="ach"><div class="ach-n" style="color:' + col + '">' + escHtml(a.stat) + '</div><div class="ach-t">' + escHtml(a.title) + '</div><div class="ach-d">' + escHtml(a.desc) + '</div></div>';
  }).join('') + '</div>';
}

function renderContactWin() {
  var p = PORTFOLIO_DATA.profile;
  var el = document.getElementById('cnt-body');
  if (!el) return;
  var links = [
    { lbl: 'Email', val: p.email, href: 'mailto:' + p.email, tag: '@', color: '#FF9500' },
    { lbl: 'Phone', val: p.phone, href: p.phoneHref, tag: 'TEL', color: '#FF9500' },
    { lbl: 'WhatsApp', val: p.phone, href: p.whatsapp, tag: 'WA', color: '#25D366', ext: true },
    { lbl: 'GitHub', val: p.githubUser, href: p.github, tag: 'GH', color: '#FF9500', ext: true },
    { lbl: 'LinkedIn', val: p.linkedinHandle, href: p.linkedin, tag: 'IN', color: '#0A66C2', ext: true },
    { lbl: 'Instagram', val: p.instagramHandle, href: p.instagram, tag: 'IG', color: '#E1306C', ext: true }
  ];
  el.innerHTML =
    '<div style="font-size:.82rem;color:var(--text2);margin-bottom:14px;line-height:1.65">Open to SWE internships, full-stack roles, and AI product collaborations. Reach out directly:</div>' +
    links.map(function (l) {
      return '<a href="' + safeHref(l.href) + '"' + (l.ext ? ' target="_blank" rel="noopener noreferrer"' : '') + ' class="cl" style="border-left-color:' + l.color + '">' +
        '<div class="cl-i" style="color:' + l.color + '">' + escHtml(l.tag) + '</div>' +
        '<div><div class="cl-l">' + escHtml(l.lbl) + '</div><div class="cl-v">' + escHtml(l.val) + '</div></div></a>';
    }).join('') +
    '<div style="margin-top:12px;background:rgba(50,215,75,.08);border:1px solid rgba(50,215,75,.22);border-radius:9px;padding:11px;display:flex;align-items:center;gap:10px"><span class="wg-dot"></span><span style="font-size:.74rem;color:rgba(50,215,75,.92);font-weight:600">' + escHtml(p.status) + '</span></div>';
}

// ── SAFARI ────────────────────────────────────────
function renderSafariWin() {
  var grid = document.getElementById('sf-grid');
  if (!grid) return;
  grid.innerHTML = PORTFOLIO_DATA.safariBookmarks.map(function (b) {
    return '<a href="' + safeHref(b.url) + '" target="_blank" rel="noopener noreferrer" class="sf-fav" onclick="safariPreviewUrl(\'' + escHtml(b.url) + '\')">' +
      '<div class="sf-badge" style="background:' + b.tone + '">' + escHtml(b.code) + '</div>' +
      '<div><div class="sf-fn">' + escHtml(b.name) + '</div><div class="sf-fu">' + escHtml(b.sub) + '</div></div></a>';
  }).join('');
}

function safariPreviewUrl(url) {
  var inp = document.getElementById('sf-url');
  if (inp) inp.value = url;
}

function safariGo() {
  var inp = document.getElementById('sf-url');
  if (!inp) return;
  var val = inp.value.trim();
  if (!val) return;
  if (val === 'portfolio.diwaker.dev') { ow('projects'); return; }
  var target = /^https?:\/\//i.test(val) || /^mailto:/i.test(val) ? val : 'https://' + val;
  inp.value = target;
  window.open(target, '_blank', 'noopener,noreferrer');
}

// ── RESUME ────────────────────────────────────────
function renderResumeWin() {
  var p = PORTFOLIO_DATA.profile;
  var el = document.getElementById('rv-body');
  if (!el) return;
  var topProj = PORTFOLIO_DATA.projects.slice(0, 6);
  el.innerHTML =
    '<div class="rv-bar">' +
      '<span style="font-size:.7rem;color:var(--text2);font-weight:600">Updated Dec 2026 · ATS Ready</span>' +
      '<div style="display:flex;gap:7px">' +
        '<button type="button" class="rv-btn sec" onclick="copyResumeText()">Copy Text</button>' +
        '<button type="button" class="rv-btn" onclick="downloadResumePDF()">Download / Print PDF</button>' +
      '</div>' +
    '</div>' +
    '<div class="rv">' +
      '<div class="rv-h">' + escHtml(p.name.toUpperCase()) + '</div>' +
      '<div class="rv-s">' + escHtml(p.location) + ' · ' + escHtml(p.email) + ' · ' + escHtml(p.phone) + '</div>' +
      '<div class="rv-sec"><h3>Internship &amp; Experience</h3>' +
        p.experience.map(function (ex) {
          return '<div class="rv-it"><strong>' + escHtml(ex.title) + ' — ' + escHtml(ex.org) + '</strong><span class="rt">' + escHtml(ex.period) + '</span><br/>' + escHtml(ex.summary) + '</div>';
        }).join('') +
      '</div>' +
      '<div class="rv-sec"><h3>Technical Skills</h3>' +
        PORTFOLIO_DATA.skills.categories.map(function (c) {
          return '<div class="rv-it"><strong>' + escHtml(c.title) + ':</strong> ' + escHtml(c.tags.join(' · ')) + '</div>';
        }).join('') +
      '</div>' +
      '<div class="rv-sec"><h3>Featured Projects</h3>' +
        topProj.map(function (pr) {
          return '<div class="rv-it"><strong>' + escHtml(pr.name) + '</strong><span class="rt">' + escHtml(pr.year) + ' · ' + escHtml(pr.status) + '</span><br/>' + escHtml(pr.summary) + '</div>';
        }).join('') +
      '</div>' +
      '<div class="rv-sec"><h3>Certificates</h3>' +
        '<div class="rv-it"><strong>Data Structures &amp; Algorithms using Java</strong><span class="rt">July 2025</span><br/>Cipher Schools · Verified Java + OOPs (70h)</div>' +
        '<div class="rv-it"><strong>Cloud Computing</strong><span class="rt">March 2025</span><br/>NPTEL Certification</div>' +
        '<div class="rv-it"><strong>Google, IBM, Rice, Colorado &amp; Skillsoft</strong><span class="rt">2024 – 2026</span><br/>Networking, OS/Hardware, Computational Theory &amp; Engineering Leadership</div>' +
      '</div>' +
      '<div class="rv-sec"><h3>Achievements</h3>' +
        '<div class="rv-it">• <strong>Secured 4th Place among 200+ Teams</strong> — University-Level Hackathon</div>' +
        '<div class="rv-it">• <strong>Co-organiser, CHAKRAVYUH (2025)</strong> — National Cybersecurity CTF at LPU</div>' +
        '<div class="rv-it">• <strong>SIH 2025 Participant</strong> — AI Predictive Heat Stroke Prevention Wearable System (Full-Stack &amp; AI Lead · Patent Invention)</div>' +
      '</div>' +
      '<div class="rv-sec"><h3>Education</h3>' +
        p.education.map(function (ed) {
          return '<div class="rv-it"><strong>' + escHtml(ed.school) + '</strong><span class="rt">' + escHtml(ed.period) + '</span><br/>' + escHtml(ed.detail) + '</div>';
        }).join('') +
      '</div>' +
    '</div>';
}

function downloadResumePDF() {
  ow('resume');
  setTimeout(function () { window.print(); }, 180);
}

function copyResumeText() {
  var p = PORTFOLIO_DATA.profile;
  var txt = p.name + ' — ' + p.role + ' (' + p.yearLabel + ')\n' +
    p.email + ' | ' + p.phone + ' | ' + p.github + '\n\n' +
    'Internship:\n' + p.experience.map(function (ex) {
      return '- ' + ex.title + ' @ ' + ex.org + ' (' + ex.period + '): ' + ex.summary;
    }).join('\n') + '\n\n' +
    'Projects:\n' + PORTFOLIO_DATA.projects.slice(0, 6).map(function (pr) {
      return '- ' + pr.name + ' (' + pr.year + '): ' + pr.tagline + (pr.live ? ' [' + pr.live + ']' : '');
    }).join('\n') + '\n\n' +
    'Education:\n' + p.education.map(function (ed) {
      return '- ' + ed.school + ' (' + ed.period + '): ' + ed.detail;
    }).join('\n');
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).then(function () {
      notify('Resume Copied', 'Plain-text resume copied to clipboard');
    }).catch(function () { notify('Resume Ready', 'Use Download / Print PDF to save'); });
  }
}

// ── GALLERY, WALLPAPER, SYS INFO ──────────────────
function renderGalleryWin() {
  var el = document.getElementById('gl-body');
  if (!el) return;
  var portrait = (window.IM && IM.p1) || window.DP_BASE_WALL || 'assets/portrait.jpg';
  var showcaseIds = ['deceptra-ai', 'suppsync', 'aqarflow'];
  el.innerHTML = '<div class="gl-g">' +
    '<div class="gl-i" onclick="lb(\'' + portrait + '\')"><img src="' + portrait + '" alt="Diwaker Pandey at LPU campus"/><div class="gl-cap">LPU Campus Portrait</div></div>' +
    showcaseIds.map(function (pid) {
      var pr = PORTFOLIO_DATA.projects.find(function (x) { return x.id === pid; });
      if (!pr) return '';
      return '<div class="gl-i" onclick="openProjectDetail(\'' + pr.id + '\')" style="background:' + pr.grad + ';display:flex;flex-direction:column;justify-content:center;padding:13px">' +
        '<div style="font-family:var(--mono);font-size:.58rem;color:var(--gold2);margin-bottom:4px">' + escHtml(pr.code) + ' · ' + escHtml(pr.year) + '</div>' +
        '<div style="font-size:.88rem;font-weight:800;color:#fff;margin-bottom:3px">' + escHtml(pr.name) + '</div>' +
        '<div style="font-size:.64rem;color:var(--text2);line-height:1.4">' + escHtml(pr.tagline) + '</div></div>';
    }).join('') +
  '</div>';
}

function renderWallpaperWin() {
  var el = document.getElementById('wp-body');
  if (!el) return;
  var active = window.activeWallId || 'portrait';
  el.innerHTML =
    '<div style="font-size:.82rem;font-weight:700;color:#fff;margin-bottom:10px">Choose Desktop Wallpaper</div>' +
    '<div class="wp-grid">' +
    PORTFOLIO_DATA.wallpapers.map(function (w, idx) {
      var bgStyle = w.type === 'base'
        ? 'background-image:url(' + (window.DP_BASE_WALL || 'assets/portrait.jpg') + ');filter:grayscale(1) contrast(1.2)'
        : 'background-image:url(\'' + escHtml(w.thumb) + '\')';
      var isOn = active === w.id || (!window.activeWallId && idx === 0);
      return '<div class="wp-opt' + (isOn ? ' on' : '') + '" role="button" tabindex="0" onclick="changeWall(\'' + escHtml(w.url || '') + '\',\'' + w.id + '\')">' +
        '<div style="position:absolute;inset:0;background-size:cover;background-position:center;' + bgStyle + '"></div>' +
        '<div class="wp-lbl">' + escHtml(w.label) + '</div></div>';
    }).join('') + '</div>' +
    '<div style="margin-top:14px;display:flex;align-items:center;gap:10px;padding:10px 12px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);border-radius:8px">' +
      '<input type="checkbox" id="wp-halftone" ' + (window.useHalftone ? 'checked' : '') + ' onchange="toggleHalftone(this.checked)" style="accent-color:var(--gold);width:16px;height:16px;cursor:pointer"/>' +
      '<label for="wp-halftone" style="font-size:.78rem;color:var(--text);cursor:pointer">Enable Dot-Matrix Halftone Shader</label>' +
    '</div>';
}

function renderSysWin() {
  var el = document.getElementById('sy-body');
  if (!el) return;
  el.innerHTML = '<div class="sy">' +
    '<div style="text-align:center;padding:6px 0 4px">' + dpBrandLogoSvg(50, false) +
      '<div style="font-size:1.05rem;font-weight:700;color:#fff;margin-top:7px">' + escHtml(PORTFOLIO_DATA.profile.osVersion) + '</div>' +
      '<div style="font-size:.68rem;color:var(--text3)">Diwaker Pandey · Full Stack &amp; AI Portfolio</div></div>' +
    '<div class="sy-c"><div class="sy-i">' + dpSvg('skills', 16) + '</div><div><div class="sy-l">Experience</div><div class="sy-v">Ex-Intern @ Unified Mentor (Backend)</div></div></div>' +
    '<div class="sy-c"><div class="sy-i">' + dpSvg('projects', 16) + '</div><div style="flex:1"><div class="sy-l">Projects Shipped</div><div class="sy-v">' + PORTFOLIO_DATA.projects.length + ' Verified Portfolio Builds</div><div class="sy-bar"><div class="sy-bf" style="width:88%"></div></div></div></div>' +
    '<div class="sy-c"><div class="sy-i">' + dpSvg('ach', 16) + '</div><div style="flex:1"><div class="sy-l">DSA &amp; Credentials</div><div class="sy-v">' + PORTFOLIO_DATA.profile.dsaSolved + ' Problems · ' + PORTFOLIO_DATA.certifications.length + ' Certs · 4th/200+</div><div class="sy-bar"><div class="sy-bf" style="width:78%;background:linear-gradient(90deg,var(--cyan),#0099BB)"></div></div></div></div>' +
    '<div class="sy-c"><div class="sy-i">' + dpSvg('music', 16) + '</div><div><div class="sy-l">Compositor &amp; Audio</div><div class="sy-v">Batched Halftone Shader · Background Audio</div></div></div>' +
  '</div>';
}

// ── MISSION CONTROL ───────────────────────────────
function missionControl() {
  var mc = document.getElementById('mc');
  if (!mc) return;
  if (mc.classList.contains('on')) { mc.classList.remove('on'); return; }
  var grid = document.getElementById('mc-grid');
  grid.innerHTML = DP_APPS.map(function (a) {
    var isOpen = !!openW[a.id];
    return '<div class="mc-th' + (isOpen ? ' open' : '') + '" role="button" tabindex="0" onclick="ow(\'' + a.id + '\');missionControl()">' +
      '<div class="mc-th-bar"><div class="mc-wdots"><div class="mc-d" style="background:#FF5F57"></div><div class="mc-d" style="background:#FEBC2E"></div><div class="mc-d" style="background:#28CA41"></div></div><span class="mc-tn">' + escHtml(a.nm) + (isOpen ? ' ●' : '') + '</span></div>' +
      '<div class="mc-th-body">' + dpSquircle(a.id, 46, 22) + '</div></div>';
  }).join('');
  mc.classList.add('on');
}

// ── STICKY NOTES ──────────────────────────────────
var sColors = [{ bg: '#FFE066', bar: '#F5C900' }, { bg: '#B8F5B8', bar: '#6DD97B' }, { bg: '#B8DDFF', bar: '#5BA8F5' }, { bg: '#FFB8E0', bar: '#F56FA1' }, { bg: '#E8B8FF', bar: '#C57AF5' }];
var sIdx = 0;
function addSticky() {
  var col = sColors[sIdx % sColors.length]; sIdx++;
  var s = document.createElement('div');
  s.className = 'sticky';
  s.style.cssText = 'left:' + Math.min(window.innerWidth - 220, 120 + Math.random() * 240) + 'px;top:' + (70 + Math.random() * 160) + 'px;background:' + col.bg + ';z-index:' + (++topZ);
  s.innerHTML = '<div class="sticky-bar" style="background:' + col.bar + '"><span style="font-size:.68rem;font-weight:700;color:rgba(0,0,0,.6)">Sticky Note</span><button type="button" class="sticky-close" aria-label="Close note" onclick="this.closest(\'.sticky\').remove()">×</button></div><textarea class="sticky-txt" placeholder="Type here..."></textarea>';
  document.getElementById('desk').appendChild(s);
  drag(s, s.querySelector('.sticky-bar'));
  s.querySelector('textarea').focus();
}

// ── DEEP SPOTLIGHT SEARCH ─────────────────────────
var spSel = 0;

function getSpotlightEntries(query) {
  var entries = [];
  DP_APPS.forEach(function (a) {
    entries.push({ kind: 'App', name: a.nm, sub: 'Application', iconId: a.id, act: 'app:' + a.id, kw: a.id + ' ' + a.nm });
  });
  entries.push({ kind: 'Action', name: 'Mission Control', sub: 'View all windows', iconId: 'mc', act: '__mc', kw: 'mission control windows' });
  entries.push({ kind: 'Action', name: 'New Sticky Note', sub: 'Desktop note', iconId: 'sticky', act: '__sticky', kw: 'sticky note' });
  entries.push({ kind: 'Action', name: 'Download / Print Resume PDF', sub: 'Print A4 CV', iconId: 'resume', act: '__pdf', kw: 'pdf resume download cv' });

  PORTFOLIO_DATA.projects.forEach(function (pr) {
    entries.push({ kind: 'Case Study', name: pr.name, sub: pr.year + ' · ' + pr.stack.slice(0, 2).join(', '), iconId: 'projects', act: 'proj:' + pr.id, kw: pr.name + ' ' + pr.tagline + ' ' + pr.stack.join(' ') });
  });
  PORTFOLIO_DATA.skills.categories.forEach(function (c) {
    entries.push({ kind: 'Skill', name: c.title + ': ' + c.tags.slice(0, 3).join(', '), sub: 'Skills Stack', iconId: 'skills', act: 'app:skills', kw: c.title + ' ' + c.tags.join(' ') });
  });
  PORTFOLIO_DATA.certifications.forEach(function (ct) {
    entries.push({ kind: 'Cert', name: ct.title, sub: ct.issuer, iconId: 'certs', act: 'app:certs', kw: ct.title + ' ' + ct.issuer });
  });

  var q = (query || '').trim().toLowerCase();
  if (!q) return entries.slice(0, 14);
  return entries.filter(function (it) {
    return it.name.toLowerCase().indexOf(q) > -1 || it.kw.toLowerCase().indexOf(q) > -1 || it.kind.toLowerCase().indexOf(q) > -1;
  }).slice(0, 16);
}

function spotToggle() {
  var sp = document.getElementById('spot');
  if (!sp) return;
  if (sp.classList.contains('on')) {
    sp.classList.remove('on');
  } else {
    sp.classList.add('on');
    var inp = document.getElementById('sp-in');
    inp.value = '';
    spS('');
    inp.focus();
  }
}

function spS(q) {
  var r = document.getElementById('sp-r');
  if (!r) return;
  var src = getSpotlightEntries(q);
  if (!src.length) {
    r.innerHTML = '<div style="padding:14px;font-size:.76rem;color:var(--text3);text-align:center">No matching apps, projects, or skills.</div>';
    spSel = 0;
    return;
  }
  r.innerHTML = src.map(function (a, i) {
    return '<div class="sp-it' + (i === 0 ? ' sel' : '') + '" role="option" onclick="spAct(\'' + escHtml(a.act) + '\')">' +
      '<span class="sp-ii">' + dpSquircle(a.iconId, 24, 13) + '</span>' +
      '<span>' + escHtml(a.name) + '</span>' +
      '<span class="sp-it-sub">' + escHtml(a.kind) + ' · ' + escHtml(a.sub) + '</span></div>';
  }).join('');
  spSel = 0;
}

function spAct(act) {
  var sp = document.getElementById('spot');
  if (sp) sp.classList.remove('on');
  if (act === '__mc') missionControl();
  else if (act === '__sticky') addSticky();
  else if (act === '__pdf') downloadResumePDF();
  else if (act.indexOf('proj:') === 0) openProjectDetail(act.slice(5));
  else if (act.indexOf('app:') === 0) ow(act.slice(4));
  else ow(act);
}

function spK(e) {
  var items = document.querySelectorAll('.sp-it');
  if (!items.length) { if (e.key === 'Escape') spotToggle(); return; }
  if (e.key === 'ArrowDown') { e.preventDefault(); spSel = Math.min(spSel + 1, items.length - 1); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); spSel = Math.max(spSel - 1, 0); }
  else if (e.key === 'Enter') { e.preventDefault(); items[spSel].click(); return; }
  else if (e.key === 'Escape') { spotToggle(); return; }
  items.forEach(function (it, i) { it.classList.toggle('sel', i === spSel); });
  if (items[spSel]) items[spSel].scrollIntoView({ block: 'nearest' });
}

document.addEventListener('keydown', function (e) {
  if ((e.ctrlKey || e.metaKey) && e.key === 'ArrowUp') { e.preventDefault(); missionControl(); }
  if ((e.ctrlKey || e.metaKey) && e.code === 'Space') { e.preventDefault(); spotToggle(); }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); ow('term'); }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 't') { e.preventDefault(); ow('term'); }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'm') { e.preventDefault(); ow('music'); }
  if (e.key === 'Escape') {
    var boot = document.getElementById('boot');
    if (boot && !boot.classList.contains('out')) { skipBoot(); return; }
    closeAllMenus();
    var sp = document.getElementById('spot'); if (sp) sp.classList.remove('on');
    var lb = document.getElementById('lb'); if (lb) lb.classList.remove('on');
    var mc = document.getElementById('mc'); if (mc) mc.classList.remove('on');
  }
});

// ── CONTEXT MENU ──────────────────────────────────
function setupCtx() {
  var ctx = document.getElementById('ctx');
  var desk = document.getElementById('desk');
  if (!ctx || !desk) return;
  desk.addEventListener('contextmenu', function (e) {
    if (e.target.closest('#mb') || e.target.closest('#dock') || e.target.closest('.win') || e.target.closest('.sticky')) return;
    e.preventDefault();
    ctx.style.left = Math.min(e.clientX, window.innerWidth - 208) + 'px';
    ctx.style.top = Math.min(e.clientY, window.innerHeight - 280) + 'px';
    ctx.style.display = 'block';
  });
}

// ── NOTIFICATIONS ─────────────────────────────────
function notify(title, msg) {
  var el = document.createElement('div');
  el.className = 'notif';
  el.setAttribute('role', 'status');
  el.innerHTML =
    '<div class="n-i">' + dpSvg('tour', 18) + '</div>' +
    '<div><div class="n-t">' + escHtml(title) + '</div><div class="n-m">' + escHtml(msg) + '</div></div>' +
    '<button type="button" class="n-x" aria-label="Dismiss notification">×</button>';
  var existing = document.querySelectorAll('.notif').length;
  if (window.innerWidth > 768) el.style.top = (38 + existing * 68) + 'px';

  var dismiss = function () {
    el.classList.add('out');
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 260);
  };
  el.querySelector('.n-x').addEventListener('click', dismiss);
  document.body.appendChild(el);
  setTimeout(dismiss, 4200);
}

// ── CALCULATOR ────────────────────────────────────
var cCur = '0', cPrev = '', cOper = '', cNew = true;
function cN(n) { if (cNew) { cCur = n === '.' ? '0.' : n; cNew = false; } else { cCur = (cCur === '0' && n !== '.') ? n : cCur + n; } document.getElementById('ca-r').textContent = cCur; }
function cOp(op) { cPrev = cCur; cOper = op; cNew = true; document.getElementById('ca-e').textContent = cCur + ' ' + op; }
function cEq() {
  var a = parseFloat(cPrev), b = parseFloat(cCur), r;
  if (cOper === '+') r = a + b;
  else if (cOper === '-') r = a - b;
  else if (cOper === '×') r = a * b;
  else if (cOper === '÷') r = b ? a / b : 'Error';
  else r = b;
  document.getElementById('ca-e').textContent = cPrev + ' ' + cOper + ' ' + cCur + ' =';
  cCur = String(r);
  document.getElementById('ca-r').textContent = r;
  cNew = true; cOper = '';
}
function cFn(f) {
  if (f === 'AC') { cCur = '0'; cPrev = ''; cOper = ''; cNew = true; document.getElementById('ca-e').textContent = ''; document.getElementById('ca-r').textContent = '0'; }
  else if (f === '+/-') { cCur = String(-parseFloat(cCur)); document.getElementById('ca-r').textContent = cCur; }
  else if (f === '%') { cCur = String(parseFloat(cCur) / 100); document.getElementById('ca-r').textContent = cCur; }
}

// ── TERMINAL ──────────────────────────────────────
var tHist = [], tHi = -1;

function askKnowledge(topic) {
  var q = topic.toLowerCase();
  if (!q) return "Usage: ask <topic>  (try: ask intern, ask projects, ask skills, ask lpu, ask contact, ask deceptra)";
  if (q.indexOf('intern') > -1 || q.indexOf('exp') > -1 || q.indexOf('unified') > -1 || q.indexOf('job') > -1) {
    return PORTFOLIO_DATA.profile.experience.map(function (ex) {
      return '• ' + ex.title + ' @ ' + ex.org + ' (' + ex.period + ')\n  ' + ex.summary;
    }).join('\n');
  }
  if (q.indexOf('project') > -1 || q.indexOf('build') > -1 || q.indexOf('work') > -1) {
    return PORTFOLIO_DATA.projects.slice(0, 6).map(function (pr) {
      return '• ' + pr.name + ' (' + pr.year + ') — ' + pr.tagline + (pr.live ? ' → ' + pr.live : '');
    }).join('\n');
  }
  if (q.indexOf('skill') > -1 || q.indexOf('stack') > -1 || q.indexOf('tech') > -1) {
    return PORTFOLIO_DATA.skills.categories.map(function (c) { return c.title + ': ' + c.tags.join(', '); }).join('\n');
  }
  if (q.indexOf('lpu') > -1 || q.indexOf('edu') > -1 || q.indexOf('cgpa') > -1 || q.indexOf('year') > -1) {
    return PORTFOLIO_DATA.profile.university + ' · ' + PORTFOLIO_DATA.profile.degree + ' · CGPA ' + PORTFOLIO_DATA.profile.cgpa;
  }
  if (q.indexOf('contact') > -1 || q.indexOf('email') > -1 || q.indexOf('hire') > -1 || q.indexOf('phone') > -1) {
    return 'Email: ' + PORTFOLIO_DATA.profile.email + '\nPhone/WA: ' + PORTFOLIO_DATA.profile.phone + '\nStatus: ' + PORTFOLIO_DATA.profile.status;
  }
  var matchProj = PORTFOLIO_DATA.projects.find(function (pr) { return pr.name.toLowerCase().indexOf(q) > -1 || pr.id.indexOf(q) > -1; });
  if (matchProj) {
    return matchProj.name + ' (' + matchProj.year + ')\n' + matchProj.summary + '\nStack: ' + matchProj.stack.join(', ') + '\nRepo: ' + matchProj.github + (matchProj.live ? '\nLive: ' + matchProj.live : '');
  }
  return 'Try asking about: intern, deceptra, suppsync, aqarflow, civicpulse, skills, lpu, or contact.';
}

function runTermCmd(rawCmd) {
  var cmd = (rawCmd || '').trim();
  if (!cmd) return;
  var lc = cmd.toLowerCase();
  tHist.unshift(cmd); tHi = -1;
  tLine('diwaker@dp-os:~$ ' + cmd, 'tc');

  var cmds = {
    help: 'Commands:\n  about · exp · whoami · projects · skills · contact · neofetch\n  project <name> · ask <topic> · open <app> · ls · clear · date\n  hire · ping [host] · cowsay [text] · matrix · hack',
    about: 'Name: ' + PORTFOLIO_DATA.profile.name + '\nRole: ' + PORTFOLIO_DATA.profile.role + '\nExp: Unified Mentor Backend Intern (May–Aug 2026)\nUni: ' + PORTFOLIO_DATA.profile.degree + ' · CGPA ' + PORTFOLIO_DATA.profile.cgpa + '\nMotto: ' + PORTFOLIO_DATA.profile.motto,
    exp: askKnowledge('intern'),
    internship: askKnowledge('intern'),
    whoami: 'diwaker@dp-os · ' + PORTFOLIO_DATA.profile.role + ' · Ex-Unified Mentor Intern\nSIH 2025 Patent Invention · 4th/200+ Hackathon · ' + PORTFOLIO_DATA.profile.dsaSolved + ' DSA · ' + PORTFOLIO_DATA.projects.length + ' Projects',
    skills: askKnowledge('skills'),
    projects: PORTFOLIO_DATA.projects.map(function (pr, i) { return (i + 1) + '. ' + pr.name + ' [' + pr.status + '] — ' + pr.tagline; }).join('\n'),
    contact: askKnowledge('contact'),
    ls: '  about    projects  skills    certs     ach\n  contact  music     term      gallery   safari\n  github   imsg      snake     calc      notepad\n  resume   sys       wallpaper',
    clear: '__CLR', date: '__DATE', neofetch: '__NEO', hack: '__HACK', matrix: '__MATRIX', hire: '__HIRE', cowsay: '__COW', ping: '__PING'
  };

  if (lc.indexOf('open ') === 0) {
    var target = lc.split(' ')[1];
    ow(target);
    tLine('Opening ' + target + '...', 'to');
  } else if (lc.indexOf('project ') === 0) {
    askKnowledge(lc.slice(8)).split('\n').forEach(function (l) { tLine(l, 'to'); });
  } else if (lc.indexOf('ask ') === 0 || lc === 'ask') {
    askKnowledge(lc.slice(4)).split('\n').forEach(function (l) { tLine(l, 'to'); });
  } else if (lc.indexOf('ping ') === 0) {
    tPing(cmd.split(' ')[1]);
  } else if (lc.indexOf('cowsay ') === 0) {
    tCow(cmd.slice(7));
  } else if (cmds[lc] !== undefined) {
    var r = cmds[lc];
    if (r === '__CLR') { document.getElementById('tout').innerHTML = ''; return; }
    else if (r === '__DATE') tLine(new Date().toLocaleString(), 'to');
    else if (r === '__NEO') tNeo();
    else if (r === '__HACK') tHack();
    else if (r === '__MATRIX') tMatrix();
    else if (r === '__HIRE') { tHire(); setTimeout(function () { ow('contact'); }, 1200); }
    else if (r === '__COW') tCow('Hire Diwaker!');
    else if (r === '__PING') tPing('github.com');
    else r.split('\n').forEach(function (l) { tLine(l, 'to'); });
  } else {
    tLine("bash: '" + cmd + "': command not found. Type 'help'", 'te');
  }
  var tb = document.getElementById('tb');
  if (tb) tb.scrollTop = tb.scrollHeight;
}

function termK(e) {
  var inp = document.getElementById('ti');
  if (!inp) return;
  if (e.key === 'Enter') {
    var val = inp.value;
    inp.value = '';
    runTermCmd(val);
  } else if (e.key === 'ArrowUp') {
    tHi = Math.min(tHi + 1, tHist.length - 1); inp.value = tHist[tHi] || '';
  } else if (e.key === 'ArrowDown') {
    tHi = Math.max(tHi - 1, -1); inp.value = tHi >= 0 ? tHist[tHi] : '';
  }
}

function tLine(t, c) {
  var tout = document.getElementById('tout');
  if (!tout) return;
  var d = document.createElement('div');
  d.className = 'tl ' + (c || '');
  d.textContent = t;
  tout.appendChild(d);
}

function tNeo() {
  [
    'tg: ██████╗ ██████╗   OS: ' + PORTFOLIO_DATA.profile.osVersion,
    'tg: ██╔══██╗██╔══██╗  Host: Diwaker Pandey @ LPU',
    'tg: ██████╔╝██████╔╝  Year: ' + PORTFOLIO_DATA.profile.yearLabel,
    'tg: ██╔═══╝ ██╔═══╝   Stack: TypeScript · Next.js · MERN · AI',
    'to: Projects: ' + PORTFOLIO_DATA.projects.length + ' · Certs: ' + PORTFOLIO_DATA.certifications.length + ' · DSA: ' + PORTFOLIO_DATA.profile.dsaSolved,
    'to: Status: ' + PORTFOLIO_DATA.profile.status
  ].forEach(function (l) { var p = l.indexOf(':'); tLine(l.slice(p + 1).trim(), l.slice(0, p)); });
}
function tHack() { var c = '01アイウカキクサシスタチツナニヌハヒフ', n = 0; var iv = setInterval(function () { tLine(Array.from({ length: 50 }, function () { return c[Math.floor(Math.random() * c.length)]; }).join(''), 'to'); n++; if (n > 20) { clearInterval(iv); tLine('>>> ACCESS GRANTED.', 'tg'); } var tb = document.getElementById('tb'); if (tb) tb.scrollTop = 9999; }, 50); }
function tMatrix() { var c = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%', n = 0; var iv = setInterval(function () { tLine(Array.from({ length: 50 }, function () { return Math.random() > .7 ? ' ' : c[Math.floor(Math.random() * c.length)]; }).join(''), 'to'); n++; if (n > 16) { clearInterval(iv); tLine('MATRIX EXITED.', 'tg'); } var tb = document.getElementById('tb'); if (tb) tb.scrollTop = 9999; }, 75); }
function tHire() { ['tg: ╔══════════════════════════════╗', 'tg: ║   HIRING REQUEST RECEIVED!   ║', 'tg: ║   Candidate: Diwaker Pandey  ║', 'tg: ╚══════════════════════════════╝', 'to: Email: ' + PORTFOLIO_DATA.profile.email, 'to: Phone: ' + PORTFOLIO_DATA.profile.phone].forEach(function (l) { var p = l.indexOf(':'); tLine(l.slice(p + 1).trim(), l.slice(0, p)); }); }
function tPing(host) { tLine('PING ' + (host || 'github.com') + ': 56 bytes', 'to'); var n = 0; var iv = setInterval(function () { tLine('64 bytes: icmp_seq=' + n + ' ttl=64 time=' + (Math.floor(Math.random() * 25 + 5)) + ' ms', 'to'); n++; if (n >= 4) { clearInterval(iv); tLine('4 packets, 0% loss', 'tg'); } var tb = document.getElementById('tb'); if (tb) tb.scrollTop = 9999; }, 350); }
function tCow(msg) { ['  ' + '_'.repeat(msg.length + 2), '< ' + msg + ' >', ' ' + '-'.repeat(msg.length + 2), '      \\   ^__^', '       \\  (oo)\\______', '          (__)\\      )\\/\\', '              ||----w |', '              ||     ||'].forEach(function (l) { tLine(l, 'to'); }); }

// ── MOVABLE & HIDEABLE DESKTOP HERO WIDGET ────────
var heroVisible = true;

function syncHeroUiState() {
  var heroEl = document.getElementById('desk-hero');
  var pill = document.getElementById('dh-restore-pill');
  var mbItem = document.getElementById('mb-hero-toggle');
  var ctxItem = document.getElementById('ctx-hero-toggle');
  if (heroEl) heroEl.classList.toggle('hidden-hero', !heroVisible);
  if (pill) pill.classList.toggle('on', !heroVisible);
  var lbl = heroVisible ? 'Hide Intro Card' : 'Show Intro Card';
  if (mbItem) mbItem.textContent = lbl;
  if (ctxItem) ctxItem.textContent = lbl;
}

function toggleHeroCard(forceVisible) {
  closeAllMenus();
  heroVisible = typeof forceVisible === 'boolean' ? forceVisible : !heroVisible;
  var heroEl = document.getElementById('desk-hero');
  if (heroVisible && heroEl && heroEl.style.position === 'absolute') {
    var stage = document.getElementById('desk-stage');
    if (stage) {
      var stRect = stage.getBoundingClientRect();
      var hw = heroEl.offsetWidth || 520;
      var hh = heroEl.offsetHeight || 280;
      var l = parseFloat(heroEl.style.left) || 0;
      var t = parseFloat(heroEl.style.top) || 0;
      if (l > stRect.width - hw - 8 || t > stRect.height - hh - 8 || l < 8 || t < 8) {
        heroEl.style.position = '';
        heroEl.style.left = '';
        heroEl.style.top = '';
        heroEl.style.margin = '';
      }
    }
  }
  syncHeroUiState();
  if (typeof playSfx === 'function') playSfx('click');
}

function initHeroDrag(heroEl) {
  var bar = document.getElementById('dh-drag-bar');
  if (!heroEl || !bar || heroEl._dragBound) return;
  heroEl._dragBound = true;
  var ox = 0, oy = 0, sl = 0, st = 0, moving = false;

  function beginDrag(cx, cy) {
    if (window.innerWidth <= 768) return;
    var stage = document.getElementById('desk-stage');
    if (!stage) return;
    var hr = heroEl.getBoundingClientRect();
    var sr = stage.getBoundingClientRect();
    if (heroEl.style.position !== 'absolute') {
      heroEl.style.position = 'absolute';
      heroEl.style.margin = '0';
      heroEl.style.left = Math.round(hr.left - sr.left) + 'px';
      heroEl.style.top = Math.round(hr.top - sr.top) + 'px';
    }
    sl = parseFloat(heroEl.style.left) || 0;
    st = parseFloat(heroEl.style.top) || 0;
    ox = cx;
    oy = cy;
    moving = true;
    heroEl.classList.add('dragging');
  }

  function moveDrag(cx, cy) {
    if (!moving) return;
    var stage = document.getElementById('desk-stage');
    if (!stage) return;
    var maxX = Math.max(12, stage.clientWidth - heroEl.offsetWidth - 12);
    var maxY = Math.max(10, stage.clientHeight - heroEl.offsetHeight - 10);
    heroEl.style.left = Math.round(Math.max(12, Math.min(sl + (cx - ox), maxX))) + 'px';
    heroEl.style.top = Math.round(Math.max(10, Math.min(st + (cy - oy), maxY))) + 'px';
  }

  function endDrag() {
    if (!moving) return;
    moving = false;
    heroEl.classList.remove('dragging');
  }

  heroEl.addEventListener('mousedown', function (e) {
    if (e.target.closest('button, a, input')) return;
    e.preventDefault();
    beginDrag(e.clientX, e.clientY);
    var onMove = function (ev) { moveDrag(ev.clientX, ev.clientY); };
    var onUp = function () {
      endDrag();
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  });

  heroEl.addEventListener('touchstart', function (e) {
    if (e.target.closest('button, a, input') || !e.touches[0]) return;
    beginDrag(e.touches[0].clientX, e.touches[0].clientY);
    var onMove = function (ev) {
      if (!ev.touches[0]) return;
      ev.preventDefault();
      moveDrag(ev.touches[0].clientX, ev.touches[0].clientY);
    };
    var onEnd = function () {
      endDrag();
      document.removeEventListener('touchmove', onMove);
      document.removeEventListener('touchend', onEnd);
    };
    document.addEventListener('touchmove', onMove, { passive: false });
    document.addEventListener('touchend', onEnd);
  }, { passive: true });

  window.addEventListener('resize', function () {
    if (window.innerWidth <= 768) {
      heroEl.style.position = '';
      heroEl.style.left = '';
      heroEl.style.top = '';
      heroEl.style.margin = '';
      return;
    }
    if (heroEl.style.position === 'absolute') {
      var stage = document.getElementById('desk-stage');
      if (!stage) return;
      var maxX = Math.max(12, stage.clientWidth - heroEl.offsetWidth - 12);
      var maxY = Math.max(10, stage.clientHeight - heroEl.offsetHeight - 10);
      var curX = parseFloat(heroEl.style.left) || 12;
      var curY = parseFloat(heroEl.style.top) || 10;
      heroEl.style.left = Math.round(Math.max(12, Math.min(curX, maxX))) + 'px';
      heroEl.style.top = Math.round(Math.max(10, Math.min(curY, maxY))) + 'px';
    }
  });
}

// ── LIGHTBOX ──────────────────────────────────────
function lb(src) {
  if (!src) return;
  document.getElementById('lb-img').src = src;
  document.getElementById('lb').classList.add('on');
}

// ── MUSIC ENGINE (LAZY YOUTUBE NOCOOOKIE API) ─────
var curTr = -1, pendingTr = -1, playing = false, ytP = null, ytOk = false, ytLoading = false, progIv = null;

function initMusic() {
  var pl = document.getElementById('pl-l');
  if (pl) {
    pl.innerHTML = PORTFOLIO_DATA.tracks.map(function (tr, i) {
      return '<div class="pl-it" id="pl' + i + '" onclick="selTr(' + i + ')">' +
        '<div class="pl-n">' + (i + 1) + '</div>' +
        '<div class="pl-inf"><div class="pl-tn">' + escHtml(tr.t) + '</div><div class="pl-ta">' + escHtml(tr.a) + '</div></div>' +
        '<div class="pl-fl">' + escHtml(tr.f) + '</div></div>';
    }).join('');
  }
  syncMiniMusicWidgets();
  var idxEl = document.getElementById('ipod-track-idx');
  if (idxEl) idxEl.textContent = '0 / ' + PORTFOLIO_DATA.tracks.length;
}

function ensureYouTubeApi() {
  if (window.YT && YT.Player) { createYTP(); return; }
  if (ytLoading || document.querySelector('script[src*="youtube.com/iframe_api"]')) return;
  ytLoading = true;
  var s = document.createElement('script');
  s.src = 'https://www.youtube.com/iframe_api';
  s.async = true;
  s.onerror = function () { ytLoading = false; ytOk = false; updateMusicSt('Audio offline'); };
  document.head.appendChild(s);
}

window.onYouTubeIframeAPIReady = function () { setTimeout(createYTP, 180); };

function createYTP() {
  var c = document.getElementById('ytc');
  if (!c || document.getElementById('ytp')) return;
  var d = document.createElement('div'); d.id = 'ytp'; c.appendChild(d);
  var pVars = { autoplay: 0, controls: 0, mute: 0, playsinline: 1, rel: 0, modestbranding: 1, enablejsapi: 1 };
  if (window.location.protocol && window.location.protocol.indexOf('http') === 0) {
    pVars.origin = window.location.origin;
  }
  try {
    ytP = new YT.Player('ytp', {
      host: 'https://www.youtube-nocookie.com',
      height: '1', width: '1',
      playerVars: pVars,
      events: {
        onReady: function (e) {
          ytOk = true;
          ytLoading = false;
          e.target.setVolume(75);
          updateMusicSt('Ready');
          if (pendingTr >= 0) {
            var queued = pendingTr;
            pendingTr = -1;
            selTr(queued);
          }
        },
        onStateChange: onYTState,
        onError: function () { updateMusicSt('Try next track'); }
      }
    });
  } catch (err) { ytLoading = false; ytOk = false; updateMusicSt('Audio offline'); }
}

function onYTState(e) {
  if (e.data === YT.PlayerState.PLAYING) {
    playing = true;
    updatePlayButtons();
    document.getElementById('aa').classList.add('sp');
    updateMusicSt('Playing');
    updateMBMusic(true);
    startProg();
  } else if (e.data === YT.PlayerState.PAUSED) {
    playing = false;
    updatePlayButtons();
    document.getElementById('aa').classList.remove('sp');
    updateMusicSt('Paused');
    updateMBMusic(false);
  } else if (e.data === YT.PlayerState.ENDED) {
    playing = false;
    nextTr();
  } else if (e.data === YT.PlayerState.BUFFERING) {
    updateMusicSt('Buffering...');
  }
}

function updatePlayButtons() {
  var btn = document.getElementById('mc-p');
  var wbtn = document.getElementById('wg-play');
  var lbl = playing ? '⏸' : '▶';
  if (btn) btn.textContent = lbl;
  if (wbtn) wbtn.textContent = lbl;
  document.querySelectorAll('.pl-n').forEach(function (el, j) {
    el.textContent = (j === curTr && playing) ? '♪' : (j + 1);
  });
}

function syncMiniMusicWidgets() {
  var tr = curTr >= 0 ? PORTFOLIO_DATA.tracks[curTr] : PORTFOLIO_DATA.tracks[0];
  var wn = document.getElementById('wg-tr-nm'), wa = document.getElementById('wg-tr-ar');
  var pn = document.getElementById('pk-tr-nm'), pa = document.getElementById('pk-tr-ar');
  var art = document.getElementById('wg-art');
  if (wn) wn.textContent = curTr >= 0 ? tr.t : 'Click Play to Listen';
  if (wa) wa.textContent = tr.a;
  if (pn) pn.textContent = curTr >= 0 ? tr.t : tr.t + ' (Tap)';
  if (pa) pa.textContent = tr.a;
  if (art) art.style.background = 'linear-gradient(135deg,' + tr.c + ',#FF9500)';
}

function selTr(i) {
  curTr = i;
  var tr = PORTFOLIO_DATA.tracks[i];
  document.getElementById('tr-nm').textContent = tr.t;
  document.getElementById('tr-ar').textContent = tr.a;
  document.getElementById('aa').style.background = 'linear-gradient(135deg,' + tr.c + ',' + tr.c + '99)';
  document.getElementById('mp-art-bg').style.background = 'radial-gradient(circle at 50% 30%,' + tr.c + '44,transparent 70%)';
  document.querySelectorAll('.pl-it').forEach(function (el, j) { el.classList.toggle('on', j === i); });
  document.getElementById('mb-music-title').textContent = tr.t + ' — ' + tr.a;
  syncMiniMusicWidgets();
  var idxEl = document.getElementById('ipod-track-idx');
  if (idxEl) idxEl.textContent = (i + 1) + ' / ' + PORTFOLIO_DATA.tracks.length;
  ipodToggleMenu(false);

  if (ytOk && ytP && ytP.loadVideoById) {
    try {
      ytP.loadVideoById({ videoId: tr.yt, startSeconds: 0 });
      updateMusicSt('Loading...');
      playing = true;
      updatePlayButtons();
    } catch (err) { updateMusicSt('Load error'); }
  } else {
    pendingTr = i;
    ensureYouTubeApi();
    updateMusicSt('Connecting...');
  }
}

function togglePlay() {
  if (!ytOk || !ytP) {
    ensureYouTubeApi();
    if (curTr < 0) selTr(0);
    else pendingTr = curTr;
    return;
  }
  try {
    if (playing) ytP.pauseVideo();
    else if (curTr < 0) selTr(0);
    else ytP.playVideo();
  } catch (err) { if (curTr >= 0) selTr(curTr); }
}

function nextTr() { curTr = (curTr + 1) % PORTFOLIO_DATA.tracks.length; selTr(curTr); }
function prevTr() { curTr = (curTr - 1 + PORTFOLIO_DATA.tracks.length) % PORTFOLIO_DATA.tracks.length; selTr(curTr); }

function startProg() {
  clearInterval(progIv);
  progIv = setInterval(function () {
    if (!ytOk || !ytP || !playing) return;
    try {
      var c = ytP.getCurrentTime() || 0, d = ytP.getDuration() || 1;
      document.getElementById('prog-f').style.width = (c / d * 100) + '%';
      document.getElementById('t-c').textContent = fmtT(c);
      document.getElementById('t-t').textContent = fmtT(d);
    } catch (e) {}
  }, 600);
}

function seekTr(e) { if (ytOk && ytP) try { ytP.seekTo(ytP.getDuration() * (e.offsetX / e.currentTarget.offsetWidth)); } catch (e) {} }
function setVol(e) {
  var p = Math.max(0, Math.min(1, e.offsetX / e.currentTarget.offsetWidth));
  var pct = Math.round(p * 100);
  document.getElementById('vol-f').style.width = pct + '%';
  var vp = document.getElementById('ipod-vol-pct');
  if (vp) vp.textContent = String(pct);
  if (ytOk && ytP) try { ytP.setVolume(pct); } catch (err) {}
}
function ipodToggleMenu(forceMenu) {
  var scr = document.getElementById('ipod-screen');
  var lbl = document.getElementById('ipod-mode-lbl');
  if (!scr) return;
  var nextMenu = typeof forceMenu === 'boolean' ? forceMenu : !scr.classList.contains('menu-mode');
  scr.classList.toggle('menu-mode', nextMenu);
  if (lbl) lbl.textContent = nextMenu ? 'Playlist' : 'Now Playing';
  if (typeof playSfx === 'function' && typeof forceMenu !== 'boolean') playSfx('click');
}
function ipodCenter() {
  var scr = document.getElementById('ipod-screen');
  if (scr && scr.classList.contains('menu-mode')) {
    if (curTr < 0) selTr(0);
    else { ipodToggleMenu(false); togglePlay(); }
    return;
  }
  togglePlay();
}
function fmtT(s) { return Math.floor(s / 60) + ':' + pad(Math.floor(s % 60)); }
function updateMusicSt(txt) {
  var el = document.getElementById('music-st-txt'), ico = document.getElementById('music-st-icon'), st = document.getElementById('music-st');
  if (el) el.textContent = txt;
  if (ico) ico.textContent = playing ? '▶' : '⏸';
  if (st) st.classList.toggle('playing', playing);
}
function updateMBMusic(isPlaying) {
  var ind = document.getElementById('mb-music-ind');
  if (!ind) return;
  ind.classList.toggle('paused', !isPlaying);
  ind.querySelectorAll('.mb-bar').forEach(function (b) { b.style.animationPlayState = isPlaying ? 'running' : 'paused'; if (!isPlaying) b.style.height = '4px'; });
}

// ── GITHUB LIVE STATS (CACHED + FULL REPO SYNC) ───
function loadGH() {
  var user = PORTFOLIO_DATA.profile.githubUser;
  var lc = { 'TypeScript': '#3178c6', 'JavaScript': '#f1e05a', 'Python': '#3572A5', 'HTML': '#e34c26', 'CSS': '#563d7c', 'PHP': '#4F5D95', 'Java': '#b07219', 'C++': '#f34b7d', 'Ruby': '#701516' };

  function renderProfile(d) {
    if (!d || d.message) return;
    document.getElementById('gh-name').textContent = d.name || d.login || user;
    document.getElementById('gh-bio').textContent = d.bio || (PORTFOLIO_DATA.profile.role + ' · ' + PORTFOLIO_DATA.profile.yearLabel);
    document.getElementById('gh-repos').textContent = String(d.public_repos != null ? d.public_repos : '21');
    document.getElementById('gh-followers').textContent = String(d.followers != null ? d.followers : '0');
    if (d.avatar_url) {
      var aw = document.getElementById('gh-av-wrap');
      aw.innerHTML = '<img src="' + d.avatar_url + '" alt="GitHub avatar" style="width:100%;height:100%;object-fit:cover;border-radius:50%"/>';
    }
    var meta = document.getElementById('gh-meta');
    if (meta) meta.innerHTML = (d.location ? '<span style="font-size:.63rem;color:#8b949e">Location: ' + escHtml(d.location) + '</span>' : '');
  }

  function renderRepos(repos) {
    if (!Array.isArray(repos)) return;
    var stars = repos.reduce(function (a, r) { return a + (r.stargazers_count || 0); }, 0);
    document.getElementById('gh-stars').textContent = String(stars);

    var langs = {}, totalLangRepos = 0;
    repos.forEach(function (r) {
      if (r.language) { langs[r.language] = (langs[r.language] || 0) + 1; totalLangRepos++; }
    });
    var langEntries = Object.keys(langs).sort(function (a, b) { return langs[b] - langs[a]; });
    var topLangEl = document.getElementById('gh-toplang');
    if (topLangEl && langEntries.length) topLangEl.textContent = langEntries[0];

    var lg = document.getElementById('gh-langs');
    if (lg && langEntries.length) {
      var barHtml = '<div class="gh-lang-bar" style="width:100%">' +
        langEntries.map(function (l) {
          var pct = Math.max(4, Math.round((langs[l] / totalLangRepos) * 100));
          return '<div title="' + escHtml(l) + ' ' + pct + '%" style="width:' + pct + '%;background:' + (lc[l] || '#8b949e') + '"></div>';
        }).join('') + '</div>';
      var chipsHtml = langEntries.slice(0, 6).map(function (l) {
        var pct = Math.round((langs[l] / totalLangRepos) * 100);
        return '<div style="display:flex;align-items:center;gap:5px;background:rgba(22,27,34,.85);border:1px solid rgba(48,54,61,.9);border-radius:20px;padding:3px 9px">' +
          '<div style="width:8px;height:8px;border-radius:50%;background:' + (lc[l] || '#8b949e') + '"></div>' +
          '<span style="font-size:.64rem;color:#e6edf3">' + escHtml(l) + ' ' + pct + '%</span></div>';
      }).join('');
      lg.innerHTML = barHtml + chipsHtml;
    }

    var sorted = repos.filter(function (r) { return r.name !== user; }).slice(0, 6);
    var rl = document.getElementById('gh-repos-list');
    if (rl) {
      rl.innerHTML = sorted.map(function (r) {
        return '<a href="' + safeHref(r.html_url) + '" target="_blank" rel="noopener noreferrer" class="gh-repo">' +
          '<div class="gh-repo-name"><span>⬡ ' + escHtml(r.name) + '</span><span style="font-size:.64rem;color:#8b949e">' + (r.homepage ? '↗ Live' : '') + '</span></div>' +
          '<div class="gh-repo-desc">' + escHtml(r.description || 'Repository on GitHub') + '</div>' +
          '<div class="gh-repo-meta">' + (r.language ? '<span style="display:inline-flex;align-items:center;gap:5px"><span style="width:8px;height:8px;border-radius:50%;background:' + (lc[r.language] || '#8b949e') + '"></span>' + escHtml(r.language) + '</span>' : '') +
          '<span>★ ' + r.stargazers_count + '</span></div></a>';
      }).join('');
    }
  }

  try {
    var cached = sessionStorage.getItem('dp_gh_cache');
    if (cached) {
      var parsed = JSON.parse(cached);
      if (parsed && (Date.now() - parsed.ts) < 600000) {
        renderProfile(parsed.profile);
        renderRepos(parsed.repos);
        return;
      }
    }
  } catch (e) {}

  Promise.all([
    fetch('https://api.github.com/users/' + user, { headers: { 'Accept': 'application/vnd.github.v3+json' } }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }),
    fetch('https://api.github.com/users/' + user + '/repos?sort=updated&per_page=100&type=public', { headers: { 'Accept': 'application/vnd.github.v3+json' } }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
  ]).then(function (res) {
    renderProfile(res[0]);
    renderRepos(res[1]);
    try { sessionStorage.setItem('dp_gh_cache', JSON.stringify({ ts: Date.now(), profile: res[0], repos: res[1] })); } catch (e) {}
  }).catch(function () {
    document.getElementById('gh-repos').textContent = '21';
    document.getElementById('gh-stars').textContent = '4';
    document.getElementById('gh-followers').textContent = '3';
    document.getElementById('gh-toplang').textContent = 'TypeScript';
    var rl = document.getElementById('gh-repos-list');
    if (rl) {
      rl.innerHTML = PORTFOLIO_DATA.projects.slice(0, 5).map(function (pr) {
        return '<a href="' + safeHref(pr.github) + '" target="_blank" rel="noopener noreferrer" class="gh-repo"><div class="gh-repo-name">⬡ ' + escHtml(pr.name) + '</div><div class="gh-repo-desc">' + escHtml(pr.tagline) + '</div></a>';
      }).join('');
    }
  });
}

// ── iMESSAGE ──────────────────────────────────────
function imsgSend() {
  var inp = document.getElementById('imsg-in');
  if (!inp) return;
  var msg = inp.value.trim(); if (!msg) return;
  var msgs = document.getElementById('imsg-msgs');
  var s = document.createElement('div'); s.style.cssText = 'display:flex;justify-content:flex-end';
  s.innerHTML = '<div class="imsg-bubble imsg-sent">' + escHtml(msg) + '</div>';
  msgs.appendChild(s); inp.value = ''; msgs.scrollTop = msgs.scrollHeight;

  setTimeout(function () {
    var ty = document.createElement('div'); ty.style.cssText = 'display:flex;justify-content:flex-start';
    ty.innerHTML = '<div class="imsg-bubble imsg-recv" style="padding:10px 14px"><span style="display:flex;gap:4px;align-items:center"><span style="width:6px;height:6px;border-radius:50%;background:rgba(255,255,255,.45);animation:dot1 1.2s infinite"></span><span style="width:6px;height:6px;border-radius:50%;background:rgba(255,255,255,.45);animation:dot1 1.2s .2s infinite"></span><span style="width:6px;height:6px;border-radius:50%;background:rgba(255,255,255,.45);animation:dot1 1.2s .4s infinite"></span></span></div>';
    msgs.appendChild(ty); msgs.scrollTop = msgs.scrollHeight;
    setTimeout(function () {
      if (ty.parentNode) ty.parentNode.removeChild(ty);
      var r = document.createElement('div'); r.style.cssText = 'display:flex;justify-content:flex-start';
      var rep = PORTFOLIO_DATA.iReplies[Math.floor(Math.random() * PORTFOLIO_DATA.iReplies.length)];
      r.innerHTML = '<div class="imsg-bubble imsg-recv">' + escHtml(rep) + '</div>';
      msgs.appendChild(r); msgs.scrollTop = msgs.scrollHeight;
    }, 1050);
  }, 600);
}
function sendQR(msg) { var inp = document.getElementById('imsg-in'); if (inp) { inp.value = msg; imsgSend(); } }

// ── 3D ORANGEBOT GEMINI AI CHATBOT ───────────────
var botCtrl = null;
var botModPromise = null;
var botLoadAttempt = 0;
var botIsFallback2D = false;
var botHistory = [];
var botCurEmote = 'wave';
var botBusy = false;
var BOT_EMOTES = ['wave', 'happy', 'love', 'excited', 'wink', 'cool', 'think', 'shocked', 'cry'];
var BOT_VALID_NAVS = {
  about: 1, projects: 1, skills: 1, certs: 1, ach: 1, resume: 1, contact: 1, music: 1, github: 1,
  'proj:deceptra-ai': 1, 'proj:suppsync': 1, 'proj:aqarflow': 1, 'proj:civicpulse': 1, 'proj:infrapulse3d': 1,
  'proj:promptray': 1, 'proj:greenthumb': 1, 'proj:citizen-sentinel': 1, 'proj:dropout-predictor': 1,
  'proj:fertilizer-planner': 1, 'proj:eventezy': 1
};
var BOT_EMOTE_CAPTIONS = {
  wave: 'Wave · Saying Hi!',
  happy: 'Happy · Ready to Help',
  love: 'Smile · Feeling Grateful',
  excited: 'Excited · Full Energy',
  wink: 'Wink · Insider Note',
  cool: 'Cool · Confident Mode',
  think: 'Thinking · Processing',
  shocked: 'Shocked · Mind Blown!',
  cry: 'Puppy Eyes · Aww'
};

function botIsNetlifyHost() {
  var h = window.location.hostname || '';
  if (!h) return false;
  var isLocal = /^(localhost|127\.0\.0\.1|0\.0\.0\.0|::1)$/i.test(h);
  return !isLocal || window.location.port === '8888';
}

function botGetSessionKey() {
  try { return (window.sessionStorage.getItem('dp_bot_gemini_key') || '').trim(); }
  catch (e) { return ''; }
}

function botUpdateModeSub() {
  var sub = document.getElementById('bot-mode-sub');
  if (!sub) return;
  if (botGetSessionKey()) sub.textContent = 'Gemini Direct (Session Key)';
  else if (botIsNetlifyHost()) sub.textContent = 'Gemini Proxy · Netlify Env';
  else sub.textContent = 'Smart Local Engine · Ready';
}

function botSetStatus(txt, state) {
  var stTxt = document.getElementById('bot-st-txt');
  var stDot = document.getElementById('bot-st-dot');
  if (stTxt) stTxt.textContent = txt;
  if (stDot) {
    stDot.classList.toggle('ready', state === 'ready');
    stDot.classList.toggle('err', state === 'err');
  }
}

function botTriggerEmote(emote, fromUser) {
  var next = BOT_EMOTE_CAPTIONS[emote] ? emote : 'happy';
  botCurEmote = next;
  if (botCtrl) botCtrl.setEmote(next);
  document.querySelectorAll('.bot-echip').forEach(function (el) {
    el.classList.toggle('on', el.getAttribute('data-emote') === next);
  });
  var cap = document.getElementById('bot-emote-caption');
  if (cap) cap.textContent = BOT_EMOTE_CAPTIONS[next] || next;
  if (fromUser && typeof playSfx === 'function') playSfx('pop');
}

function botResetCam() {
  if (botCtrl) botCtrl.resetView();
  if (typeof playSfx === 'function') playSfx('click');
}

function botToggleKeyDrawer() {
  var d = document.getElementById('bot-key-drawer');
  if (!d) return;
  d.classList.toggle('on');
  if (d.classList.contains('on')) {
    var inp = document.getElementById('bot-key-inp');
    if (inp) { inp.value = botGetSessionKey(); inp.focus(); }
  }
}

function botSaveSessionKey() {
  var inp = document.getElementById('bot-key-inp');
  var val = inp ? inp.value.trim() : '';
  try {
    if (val) window.sessionStorage.setItem('dp_bot_gemini_key', val);
    else window.sessionStorage.removeItem('dp_bot_gemini_key');
  } catch (e) {}
  botUpdateModeSub();
  var d = document.getElementById('bot-key-drawer');
  if (d) d.classList.remove('on');
  botTriggerEmote(val ? 'excited' : 'happy', true);
  if (typeof notify === 'function') notify('OrangeBot AI', val ? 'Session Gemini key activated for this tab.' : 'Session key cleared.');
}

function botClearSessionKey() {
  try { window.sessionStorage.removeItem('dp_bot_gemini_key'); } catch (e) {}
  var inp = document.getElementById('bot-key-inp');
  if (inp) inp.value = '';
  botUpdateModeSub();
  var d = document.getElementById('bot-key-drawer');
  if (d) d.classList.remove('on');
}

function botExecNav(target) {
  if (!target) return;
  if (target.indexOf('proj:') === 0 && typeof openProjectDetail === 'function') {
    openProjectDetail(target.slice(5));
  } else {
    ow(target);
  }
  botTriggerEmote('wink', true);
}

function botAppendMsg(role, text, nav) {
  var box = document.getElementById('bot-msgs');
  if (!box) return;
  var row = document.createElement('div');
  row.className = 'bot-msg-row ' + (role === 'user' ? 'user' : 'bot');
  var bubble = document.createElement('div');
  bubble.className = 'bot-bubble';
  bubble.textContent = text;
  row.appendChild(bubble);
  if (role !== 'user' && nav && nav.target && BOT_VALID_NAVS[nav.target]) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'bot-nav-btn';
    btn.textContent = '↗ ' + nav.label;
    btn.onclick = function () { botExecNav(nav.target); };
    row.appendChild(btn);
  }
  box.appendChild(row);
  box.scrollTop = box.scrollHeight;
}

function botRenderWelcome() {
  var box = document.getElementById('bot-msgs');
  if (!box || box.children.length > 0) return;
  botAppendMsg(
    'bot',
    "Hey! I'm OrangeBot — Diwaker's 3D AI guide inside DP OS. Tap my visor or pick an expression on the left, drag to spin me 360°, or ask about Unified Mentor, Deceptra-AI, CGPA, and tech stack!",
    { target: 'projects', label: 'Browse All Projects' }
  );
}

function botResetChat() {
  botHistory = [];
  var box = document.getElementById('bot-msgs');
  if (box) box.innerHTML = '';
  botRenderWelcome();
  botTriggerEmote('wave', true);
}

function botSetPillMode(isFallback) {
  botIsFallback2D = !!isFallback;
  var modeEl = document.getElementById('bot-pill-mode');
  var actEl = document.getElementById('bot-pill-act');
  if (modeEl) modeEl.textContent = isFallback ? '2D SAFE MODE' : 'DRAG 360°';
  if (actEl) actEl.textContent = isFallback ? 'RETRY 3D' : 'RESET';
}

function botPillAction() {
  if (botIsFallback2D) {
    initOrangeBotWin(true);
    return;
  }
  botResetCam();
}

function buildBot2DFaceSvg(emote) {
  var eyeY = 66;
  var mouthY = 89;
  var blush = '<ellipse cx="42" cy="76" rx="5.5" ry="3" fill="#ff7680" opacity=".45"/><ellipse cx="98" cy="76" rx="5.5" ry="3" fill="#ff7680" opacity=".45"/>';
  if (emote === 'wave') {
    return blush + '<path d="M47 68a8 8 0 0 1 14 0M79 68a8 8 0 0 1 14 0" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M58 84a12 12 0 0 0 24 0z" fill="#fff"/>';
  }
  if (emote === 'love') {
    return '<ellipse cx="42" cy="76" rx="6" ry="3.2" fill="#ff698c" opacity=".6"/><ellipse cx="98" cy="76" rx="6" ry="3.2" fill="#ff698c" opacity=".6"/><path d="M54 71c-7-5-11-11-5-15 3-2 5 1 5 3 0-2 2-5 5-3 6 4 2 10-5 15z" fill="#FF758F"/><path d="M86 71c-7-5-11-11-5-15 3-2 5 1 5 3 0-2 2-5 5-3 6 4 2 10-5 15z" fill="#FF758F"/><path d="M60 86q5 6 10 0q5 6 10 0" stroke="#fff" stroke-width="3.4" stroke-linecap="round" fill="none"/>';
  }
  if (emote === 'excited') {
    return '<polygon points="54,53 56.5,61 64,63 56.5,65.5 54,73 51.5,65.5 44,63 51.5,61" fill="#FF9500"/><polygon points="86,53 88.5,61 96,63 88.5,65.5 86,73 83.5,65.5 76,63 83.5,61" fill="#FF9500"/><path d="M56 83a14 14 0 0 0 28 0z" fill="#fff"/>';
  }
  if (emote === 'wink') {
    return blush + '<circle cx="54" cy="' + eyeY + '" r="6" fill="#fff"/><circle cx="55.5" cy="' + (eyeY + 1) + '" r="2.2" fill="#06070b"/><path d="M92 60l-11 6 11 6" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M59 84a11 11 0 0 0 22 0z" fill="#fff"/>';
  }
  if (emote === 'cool') {
    return '<path d="M44 61h20M76 61h20" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/><path d="M47 63a7 7 0 0 0 14 0zM79 63a7 7 0 0 0 14 0z" fill="#fff"/><path d="M59 87q12 5 22-4" stroke="#fff" stroke-width="3.5" stroke-linecap="round" fill="none"/>';
  }
  if (emote === 'think') {
    return '<path d="M46 57l14 3" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/><ellipse cx="54" cy="68" rx="5.5" ry="2.6" fill="#fff"/><path d="M78 61a8 8 0 0 1 16 0" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/><circle cx="86" cy="69" r="5" fill="#fff"/><path d="M62 ' + mouthY + 'q8-3 16 0" stroke="#fff" stroke-width="3.2" stroke-linecap="round" fill="none"/>';
  }
  if (emote === 'shocked') {
    return '<circle cx="53" cy="' + eyeY + '" r="8" fill="#fff"/><circle cx="87" cy="' + eyeY + '" r="8" fill="#fff"/><circle cx="53" cy="' + eyeY + '" r="2.6" fill="#06070b"/><circle cx="87" cy="' + eyeY + '" r="2.6" fill="#06070b"/><ellipse cx="70" cy="88" rx="6" ry="7.5" stroke="#fff" stroke-width="3.5" fill="none"/>';
  }
  if (emote === 'cry') {
    return '<path d="M46 59l12-4M94 59l-12-4" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/><circle cx="54" cy="67" r="5.5" fill="#fff"/><circle cx="86" cy="67" r="5.5" fill="#fff"/><ellipse cx="46" cy="76" rx="3" ry="4.5" fill="#7CE0FF"/><ellipse cx="94" cy="76" rx="3" ry="4.5" fill="#7CE0FF"/><path d="M60 90q10-7 20 0" stroke="#fff" stroke-width="3.5" stroke-linecap="round" fill="none"/>';
  }
  return blush + '<path d="M47 68a7 7 0 0 1 14 0zM79 68a7 7 0 0 1 14 0z" fill="#fff"/><path d="M58 84l12 8 12-8" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>';
}

function mountOrangeBotFallbackSVG(host) {
  var wrap = document.createElement('div');
  wrap.className = 'bot-fb-stage';
  wrap.setAttribute('data-emote', botCurEmote || 'wave');
  wrap.title = 'Click OrangeBot to react';

  function draw(em) {
    wrap.setAttribute('data-emote', em);
    var armTransform = em === 'wave' ? 'rotate(-36 32 114)' : em === 'excited' ? 'rotate(-42 32 114)' : 'rotate(6 32 114)';
    var rArmTransform = em === 'excited' ? 'rotate(42 108 114)' : 'rotate(-6 108 114)';
    wrap.innerHTML =
      '<svg class="bot-fb-svg" viewBox="0 0 140 165" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<ellipse cx="70" cy="148" rx="34" ry="8" fill="#1a1c24" stroke="#FF9500" stroke-width="2"/>' +
        '<ellipse cx="70" cy="154" rx="44" ry="6" fill="rgba(255,149,0,0.2)"/>' +
        '<g transform="' + armTransform + '"><rect x="18" y="106" width="16" height="24" rx="8" fill="#FF7A00" stroke="#181b22" stroke-width="2"/></g>' +
        '<g transform="' + rArmTransform + '"><rect x="106" y="106" width="16" height="24" rx="8" fill="#FF7A00" stroke="#181b22" stroke-width="2"/></g>' +
        '<rect x="46" y="101" width="48" height="36" rx="14" fill="#FF7A00" stroke="#181b22" stroke-width="2.5"/>' +
        '<rect x="52" y="128" width="14" height="17" rx="6" fill="#181b22"/><rect x="74" y="128" width="14" height="17" rx="6" fill="#181b22"/>' +
        '<rect x="27" y="34" width="86" height="68" rx="22" fill="#FF8400" stroke="#181b22" stroke-width="3"/>' +
        '<rect x="58" y="28" width="24" height="7" rx="3.5" fill="#F8FAFC"/>' +
        '<rect x="20" y="54" width="9" height="24" rx="4.5" fill="#181b22"/>' +
        '<rect x="111" y="54" width="9" height="24" rx="4.5" fill="#181b22"/>' +
        '<rect x="35" y="45" width="70" height="49" rx="15" fill="#06070b" stroke="#232632" stroke-width="2"/>' +
        buildBot2DFaceSvg(em) +
      '</svg>';
  }

  wrap.onclick = function () {
    var idx = BOT_EMOTES.indexOf(botCurEmote);
    var next = BOT_EMOTES[(idx + 1) % BOT_EMOTES.length];
    botTriggerEmote(next, true);
  };

  host.innerHTML = '';
  host.appendChild(wrap);
  draw(botCurEmote || 'wave');

  var api = {
    setEmote: function (em) { draw(em); },
    getEmote: function () { return botCurEmote; },
    resetView: function () {},
    resize: function () {},
    isReady: function () { return true; },
    destroy: function () { host.innerHTML = ''; }
  };
  return api;
}

function initOrangeBotWin(forceRetry) {
  botUpdateModeSub();
  botRenderWelcome();
  var host = document.getElementById('bot-canvas-host');
  if (!host) return;
  if (botCtrl && !(forceRetry && botIsFallback2D)) {
    setTimeout(function () { botCtrl.resize(); }, 60);
    return;
  }
  if (forceRetry && botCtrl && botIsFallback2D) {
    botCtrl.destroy();
    botCtrl = null;
    botModPromise = null;
    var loaderEl = document.getElementById('bot-loader');
    if (loaderEl) loaderEl.classList.remove('hidden');
    botSetStatus('Retrying 3D...', '');
  }
  if (botModPromise) return;

  function load3DModule(specifier, allowAutoRetry) {
    return import(specifier).then(function (mod) {
      botSetPillMode(false);
      var stageCtrl = mod.mountOrangeBotStage(host, {
        initialEmote: botCurEmote || 'wave',
        onProgress: function (pct) {
          var el = document.getElementById('bot-load-pct');
          if (el) el.textContent = pct + '%';
        },
        onReady: function () {
          var loader = document.getElementById('bot-loader');
          if (loader) loader.classList.add('hidden');
          botSetStatus('Online · 3D Ready', 'ready');
          botTriggerEmote(botCurEmote || 'wave', false);
        },
        onError: function () {
          botCtrl = mountOrangeBotFallbackSVG(host);
          botSetPillMode(true);
          var loader = document.getElementById('bot-loader');
          if (loader) loader.classList.add('hidden');
          botSetStatus('Online · 2D Interactive', 'ready');
        },
        onTap: function () {
          var idx = BOT_EMOTES.indexOf(botCurEmote);
          var next = BOT_EMOTES[(idx + 1) % BOT_EMOTES.length];
          botTriggerEmote(next, true);
        }
      });
      if (!stageCtrl || stageCtrl.isFallback) {
        botCtrl = mountOrangeBotFallbackSVG(host);
        botSetPillMode(true);
        var l = document.getElementById('bot-loader');
        if (l) l.classList.add('hidden');
        botSetStatus('Online · 2D Interactive', 'ready');
      } else {
        botCtrl = stageCtrl;
      }
      window._dpBot = botCtrl;
    }).catch(function () {
      botModPromise = null;
      if (allowAutoRetry) {
        return load3DModule('./orangebot3d.js?v=' + (++botLoadAttempt) + '&t=' + Date.now(), false);
      }
      botCtrl = mountOrangeBotFallbackSVG(host);
      botSetPillMode(true);
      var loader = document.getElementById('bot-loader');
      if (loader) loader.classList.add('hidden');
      botSetStatus('Online · 2D Fallback', 'ready');
      window._dpBot = botCtrl;
    });
  }

  var initialSpec = forceRetry ? './orangebot3d.js?v=' + (++botLoadAttempt) + '&t=' + Date.now() : './orangebot3d.js';
  botModPromise = load3DModule(initialSpec, true);
}

function parseBotTagResponse(raw) {
  var clean = String(raw || '').trim();
  var emote = 'happy';
  var nav = null;
  var em = clean.match(/\[\[EMOTE:([a-z]+)\]\]/i);
  if (em && BOT_EMOTE_CAPTIONS[em[1].toLowerCase()]) emote = em[1].toLowerCase();
  var nm = clean.match(/\[\[NAV:([^|\]]+)\|([^\]]+)\]\]/i);
  if (nm && BOT_VALID_NAVS[nm[1].trim()]) {
    nav = { target: nm[1].trim(), label: nm[2].trim().slice(0, 40) };
  }
  clean = clean.replace(/\[\[EMOTE:[^\]]*\]\]/gi, '').replace(/\[\[NAV:[^\]]*\]\]/gi, '').trim();
  return { text: clean, emote: emote, nav: nav };
}

function askOrangeBotLocal(text) {
  var q = String(text || '').toLowerCase();
  var p = PORTFOLIO_DATA.profile;
  if (/^(hi|hey|hello|hola|namaste|yo)\b|\b(say hello|say hi|wave)\b/.test(q)) {
    return {
      text: 'Hey there! Welcome to DP OS — I can walk you through Diwaker’s backend internship at Unified Mentor, 11 shipped full-stack & AI builds, or his verified resume.',
      emote: 'wave',
      nav: { target: 'about', label: 'Meet Diwaker' }
    };
  }
  if (/\b(shock|shocked|surprise|wow|omg|mind blown|crazy)\b/.test(q)) {
    return {
      text: 'Whoa!! Fun fact: Diwaker compressed my full 7.56 MB 3D rig into an 822 KB Draco GLB with 26 articulated bones running smoothly right inside DP OS!',
      emote: 'shocked',
      nav: { target: 'proj:deceptra-ai', label: 'Inspect Deceptra-AI' }
    };
  }
  if (/\b(cry|sad|sorry|hurt|fail|broken|puppy)\b/.test(q)) {
    return {
      text: "Aww, don't worry! Every tricky bug just needs calm debugging — want to unwind with a track on the Dark Titanium DP iPod or play Snake?",
      emote: 'cry',
      nav: { target: 'music', label: 'Open DP iPod' }
    };
  }
  if (/\b(love|smile|awesome|amazing|coolest|great|thank|thanks|cute)\b/.test(q)) {
    return {
      text: 'Thank you!! Always stoked to share Diwaker’s engineering work — feel free to jump straight to his contact links or resume anytime.',
      emote: 'love',
      nav: { target: 'contact', label: 'Open Contact Card' }
    };
  }
  if (/\b(deceptra|deepfake|forensic|scam|bot)\b/.test(q)) {
    return {
      text: 'Deceptra-AI is Diwaker’s flagship multi-modal forensics platform combining real/fake detection across media, audio, and phishing links with my original 3D interactive mascot!',
      emote: 'excited',
      nav: { target: 'proj:deceptra-ai', label: 'Open Deceptra-AI Case Study' }
    };
  }
  if (/\b(unified|mentor|intern|internship|experience|backend|job|work)\b/.test(q)) {
    return {
      text: 'At Unified Mentor (Backend Division), Diwaker worked as a Full-Stack Web Dev Intern architecting scalable Node.js & Express REST APIs, MongoDB schemas, JWT auth, RBAC, and React UIs.',
      emote: 'cool',
      nav: { target: 'about', label: 'View Experience Details' }
    };
  }
  if (/\b(cgpa|gpa|grade|marks|percent|10th|12th|school|lpu|university|education|college)\b/.test(q)) {
    return {
      text: 'Diwaker is a Final Year B.Tech CSE (’27) student at LPU with a CGPA of 7.24, backed by 82% in Intermediate (12th) and 80.6% in Matriculation (10th).',
      emote: 'happy',
      nav: { target: 'resume', label: 'Open Verified Resume' }
    };
  }
  if (/\b(suppsync|aqarflow|civicpulse|infrapulse|greenthumb|promptray|project|build|portfolio)\b/.test(q)) {
    var matchedPr = PORTFOLIO_DATA.projects.find(function (pr) {
      return q.indexOf(pr.name.toLowerCase().split(' ')[0]) > -1 || q.indexOf(pr.id.split('-')[0]) > -1;
    });
    if (matchedPr) {
      return {
        text: matchedPr.name + ' (' + matchedPr.year + '): ' + matchedPr.tagline + '. Built with ' + matchedPr.stack.slice(0, 4).join(', ') + '.',
        emote: 'excited',
        nav: { target: 'proj:' + matchedPr.id, label: 'Open ' + matchedPr.name }
      };
    }
    return {
      text: 'Diwaker has shipped ' + PORTFOLIO_DATA.projects.length + ' production projects including Deceptra-AI, SuppSync offline AI PWA, AqarFlow property SaaS, and CivicPulse 2.0.',
      emote: 'excited',
      nav: { target: 'projects', label: 'Open Projects Finder' }
    };
  }
  if (/\b(skill|stack|tech|react|node|python|java|typescript|ai|ml|cloud)\b/.test(q)) {
    return {
      text: 'Diwaker builds full-stack web apps with React, Next.js, TypeScript, Node.js, Express, MongoDB, PostgreSQL, Firebase, and Python GenAI/Gemini workflows plus C++/Java DSA (200+ solved).',
      emote: 'think',
      nav: { target: 'skills', label: 'Inspect Skills Matrix' }
    };
  }
  if (/\b(hack|ctf|win|award|achievement|cert|certificate|sih|chakravyuh)\b/.test(q)) {
    return {
      text: 'Highlights include 4th Place out of 200+ teams at University Hackathon, Smart India Hackathon 2025 AI wearable system leadership, and co-organising the CHAKRAVYUH National CTF!',
      emote: 'excited',
      nav: { target: 'ach', label: 'View Wins & CTF' }
    };
  }
  if (/\b(hire|contact|email|phone|whatsapp|linkedin|github|reach)\b/.test(q)) {
    return {
      text: 'You can reach Diwaker directly at ' + p.email + ', call/WhatsApp ' + p.phone + ', or explore his codebases on github.com/' + p.githubUser + '!',
      emote: 'wink',
      nav: { target: 'contact', label: 'Open Contact Links' }
    };
  }
  if (/\b(music|song|ipod|track|play)\b/.test(q)) {
    return {
      text: 'Need vibes while exploring? Check out the new brushed Dark Titanium DP iPod with an interactive Click Wheel and 6 curated tracks!',
      emote: 'cool',
      nav: { target: 'music', label: 'Launch DP iPod' }
    };
  }
  return {
    text: "Great question! Diwaker is a Full-Stack & AI Engineer (LPU CSE '27 · CGPA 7.24 · Unified Mentor intern) who builds interactive 3D web & Gemini-powered apps like Deceptra-AI and AqarFlow.",
    emote: 'happy',
    nav: { target: 'projects', label: 'Explore Flagship Projects' }
  };
}

async function queryBotGeminiSession(apiKey, msg, historySlice) {
  var sys = 'You are OrangeBot inside Diwaker Pandey\'s DP OS portfolio. Facts: LPU B.Tech CSE 27, CGPA 7.24, 12th 82%, 10th 80.6%, Unified Mentor Backend Intern, projects Deceptra-AI, SuppSync, AqarFlow, CivicPulse, InfraPulse3D, GreenThumb. Reply concisely (2-3 sentences) and end with [[EMOTE:<happy|wave|love|excited|wink|cool|think|shocked|cry>]] and optional [[NAV:<about|projects|skills|certs|ach|resume|contact|music|github|proj:deceptra-ai|proj:suppsync|proj:aqarflow|proj:civicpulse>|<Label>]].';
  var contents = historySlice.map(function (h) { return { role: h.role, parts: [{ text: h.text }] }; });
  contents.push({ role: 'user', parts: [{ text: msg }] });
  var models = ['gemini-3.8-flash', 'gemini-3.5-flash-lite', 'gemini-2.5-flash'];
  var resp = null;
  for (var i = 0; i < models.length; i++) {
    resp = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + models[i] + ':generateContent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: sys }] },
        contents: contents,
        generationConfig: { maxOutputTokens: 320, temperature: 0.45 }
      })
    });
    if (resp.ok) break;
  }
  if (!resp || !resp.ok) throw new Error('Gemini session status ' + (resp ? resp.status : 0));
  var json = await resp.json();
  var raw = (json.candidates && json.candidates[0] && json.candidates[0].content && json.candidates[0].content.parts || [])
    .map(function (pt) { return pt.text || ''; }).join('');
  if (!raw) throw new Error('Empty Gemini response');
  return parseBotTagResponse(raw);
}

async function botSend() {
  if (botBusy) return;
  var inp = document.getElementById('bot-in');
  var btn = document.getElementById('bot-send-btn');
  var box = document.getElementById('bot-msgs');
  if (!inp || !box) return;
  var msg = inp.value.trim();
  if (!msg) return;

  botBusy = true;
  inp.value = '';
  if (btn) btn.disabled = true;
  botAppendMsg('user', msg);
  botTriggerEmote('think', false);

  var ty = document.createElement('div');
  ty.className = 'bot-msg-row bot';
  ty.innerHTML = '<div class="bot-bubble" style="padding:10px 14px"><span style="display:flex;gap:4px;align-items:center"><span style="width:6px;height:6px;border-radius:50%;background:var(--gold);animation:dot1 1.2s infinite"></span><span style="width:6px;height:6px;border-radius:50%;background:var(--gold);animation:dot1 1.2s .2s infinite"></span><span style="width:6px;height:6px;border-radius:50%;background:var(--gold);animation:dot1 1.2s .4s infinite"></span></span></div>';
  box.appendChild(ty);
  box.scrollTop = box.scrollHeight;

  var histSnap = botHistory.slice(-6);
  var result = null;
  var sKey = botGetSessionKey();
  var sub = document.getElementById('bot-mode-sub');

  try {
    if (sKey) {
      result = await queryBotGeminiSession(sKey, msg, histSnap);
    } else if (botIsNetlifyHost()) {
      var res = await fetch('/.netlify/functions/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg, history: histSnap })
      });
      if (res.ok) {
        var netData = await res.json();
        if (netData && netData.text) {
          result = netData;
          if (sub) sub.textContent = 'Gemini AI · ' + (netData.model || 'Live');
        } else if (netData && netData.upstreamReason && sub) {
          sub.textContent = 'Local Engine · ' + netData.upstreamReason;
        }
      }
    }
  } catch (e) {
    result = null;
  }

  if (!result || !result.text) {
    await new Promise(function (resolve) { setTimeout(resolve, sKey || botIsNetlifyHost() ? 80 : 480); });
    result = askOrangeBotLocal(msg);
  }

  if (ty.parentNode) ty.parentNode.removeChild(ty);
  botHistory.push({ role: 'user', text: msg });
  botHistory.push({ role: 'model', text: result.text });
  if (botHistory.length > 16) botHistory = botHistory.slice(-16);

  botAppendMsg('bot', result.text, result.nav || null);
  botTriggerEmote(result.emote || 'happy', true);

  botBusy = false;
  if (btn) btn.disabled = false;
}

function botQuick(promptText) {
  var inp = document.getElementById('bot-in');
  if (!inp) return;
  inp.value = promptText;
  botSend();
}

// ── SNAKE ─────────────────────────────────────────
var snkCv, snkCtx, snk, snkFood, snkDir, snkNDir, snkScore, snkBest = 0, snkIv, snkRun = false;
var CELL = 14, COLS = 24, ROWS = 24;
function snakeInit() {
  snkCv = document.getElementById('snake-cv'); if (!snkCv) return;
  snkCtx = snkCv.getContext('2d');
  var w = Math.min((snkCv.parentElement.clientWidth || 336) - 16, 336);
  snkCv.width = Math.floor(w / CELL) * CELL; snkCv.height = snkCv.width;
  COLS = Math.floor(snkCv.width / CELL); ROWS = COLS;
  snkDraw(); document.addEventListener('keydown', snkKey);
}
function snakeStart() {
  snk = [{ x: Math.floor(COLS / 2), y: Math.floor(ROWS / 2) }];
  snkDir = { x: 1, y: 0 }; snkNDir = { x: 1, y: 0 }; snkScore = 0;
  document.getElementById('s-score').textContent = '0';
  snkFood = snkRF(); snkRun = true;
  clearInterval(snkIv); snkIv = setInterval(snkTick, 125);
}
function snakeStop() { clearInterval(snkIv); snkRun = false; document.removeEventListener('keydown', snkKey); }
function snkTick() {
  snkDir = { x: snkNDir.x, y: snkNDir.y };
  var h = { x: snk[0].x + snkDir.x, y: snk[0].y + snkDir.y };
  if (h.x < 0 || h.x >= COLS || h.y < 0 || h.y >= ROWS || snk.some(function (s) { return s.x === h.x && s.y === h.y; })) {
    snkRun = false; clearInterval(snkIv);
    if (snkScore > snkBest) { snkBest = snkScore; document.getElementById('s-best').textContent = snkBest; }
    snkGO(); return;
  }
  snk.unshift(h);
  if (h.x === snkFood.x && h.y === snkFood.y) { snkScore += 10; document.getElementById('s-score').textContent = snkScore; snkFood = snkRF(); }
  else snk.pop();
  snkDraw();
}
function snkRF() { var f; do { f = { x: Math.floor(Math.random() * COLS), y: Math.floor(Math.random() * ROWS) }; } while (snk && snk.some(function (s) { return s.x === f.x && s.y === f.y; })); return f; }
function snkDraw() {
  if (!snkCtx) return;
  snkCtx.fillStyle = '#08080a'; snkCtx.fillRect(0, 0, snkCv.width, snkCv.height);
  snkCtx.strokeStyle = 'rgba(255,255,255,.04)'; snkCtx.lineWidth = .5;
  for (var x = 0; x < COLS; x++) for (var y = 0; y < ROWS; y++) snkCtx.strokeRect(x * CELL, y * CELL, CELL, CELL);
  if (snkFood) {
    snkCtx.fillStyle = '#FF453A';
    snkCtx.beginPath();
    snkCtx.arc(snkFood.x * CELL + CELL / 2, snkFood.y * CELL + CELL / 2, CELL / 2 - 2, 0, Math.PI * 2);
    snkCtx.fill();
  }
  if (snk) {
    snk.forEach(function (s, i) {
      var g = snkCtx.createLinearGradient(s.x * CELL, s.y * CELL, s.x * CELL + CELL, s.y * CELL + CELL);
      g.addColorStop(0, i === 0 ? '#FF9500' : '#32D74B'); g.addColorStop(1, i === 0 ? '#FFB84D' : '#28CA41');
      snkCtx.fillStyle = g;
      snkCtx.beginPath();
      if (snkCtx.roundRect) snkCtx.roundRect(s.x * CELL + 1, s.y * CELL + 1, CELL - 2, CELL - 2, 3);
      else snkCtx.rect(s.x * CELL + 1, s.y * CELL + 1, CELL - 2, CELL - 2);
      snkCtx.fill();
    });
  }
  if (!snkRun && !snk) {
    snkCtx.fillStyle = 'rgba(255,149,0,.92)'; snkCtx.font = 'bold 14px sans-serif'; snkCtx.textAlign = 'center';
    snkCtx.fillText('Press ▶ Play', snkCv.width / 2, snkCv.height / 2); snkCtx.textAlign = 'left';
  }
}
function snkGO() {
  snkCtx.fillStyle = 'rgba(0,0,0,.78)'; snkCtx.fillRect(0, 0, snkCv.width, snkCv.height);
  snkCtx.fillStyle = '#FF453A'; snkCtx.font = 'bold 16px sans-serif'; snkCtx.textAlign = 'center';
  snkCtx.fillText('GAME OVER', snkCv.width / 2, snkCv.height / 2 - 8);
  snkCtx.fillStyle = '#fff'; snkCtx.font = '13px sans-serif';
  snkCtx.fillText('Score: ' + snkScore, snkCv.width / 2, snkCv.height / 2 + 16); snkCtx.textAlign = 'left';
}
function snkKey(e) {
  var k = { ArrowUp: { x: 0, y: -1 }, ArrowDown: { x: 0, y: 1 }, ArrowLeft: { x: -1, y: 0 }, ArrowRight: { x: 1, y: 0 }, w: { x: 0, y: -1 }, s: { x: 0, y: 1 }, a: { x: -1, y: 0 }, d: { x: 1, y: 0 } };
  var d = k[e.key];
  if (d && snkRun && !(d.x === -snkDir.x && d.y === -snkDir.y)) { snkNDir = d; e.preventDefault(); }
}

// ── INITIALIZATION & ACCESSIBILITY ────────────────
document.addEventListener('DOMContentLoaded', function () {
  var skipBtn = document.getElementById('boot-skip-btn');
  if (skipBtn) skipBtn.addEventListener('click', skipBoot);

  var lgGo = document.getElementById('lg-go');
  var lgIn = document.getElementById('lg-in');
  var lgEye = document.getElementById('lg-eye');
  var lgGuest = document.getElementById('lg-guest');
  if (lgGo) lgGo.addEventListener('click', doLogin);
  if (lgIn) lgIn.addEventListener('keydown', function (e) { if (e.key === 'Enter') doLogin(); });
  if (lgEye) lgEye.addEventListener('click', togglePwVis);
  if (lgGuest) lgGuest.addEventListener('click', function () { enterDesktop(true); });

  // Keyboard support on role="button" elements
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.getAttribute && e.target.getAttribute('role') === 'button' && e.target.tagName !== 'BUTTON') {
      e.preventDefault();
      e.target.click();
    }
  });

  bootTmr = setTimeout(bootStep, 90);
});
