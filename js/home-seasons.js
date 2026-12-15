/**
 * Home Page Seasonal Ambient Effect (Spring / Summer / Autumn / Winter)
 * Pure native Canvas, zero external dependencies, Retina-ready, auto-pauses in background.
 */
(function () {
  if (typeof window === 'undefined' || !document.body) return;

  var STORAGE_KEY = 'blog_home_season_pref';
  var SEASONS = ['spring', 'summer', 'autumn', 'winter'];
  var META = {
    spring: { icon: '🌸', label: '春·樱' },
    summer: { icon: '✨', label: '夏·萤' },
    autumn: { icon: '🍂', label: '秋·叶' },
    winter: { icon: '❄', label: '冬·雪' },
    off:    { icon: '○', label: '已关' }
  };

  function getAutoSeason() {
    var m = new Date().getMonth() + 1; // 1 - 12
    if (m >= 3 && m <= 5) return 'spring';
    if (m >= 6 && m <= 8) return 'summer';
    if (m >= 9 && m <= 11) return 'autumn';
    return 'winter';
  }

  function loadInitialMode() {
    try {
      var saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'off' || SEASONS.indexOf(saved) !== -1) return saved;
    } catch (e) {}
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return 'off';
    }
    return getAutoSeason();
  }

  var mode = loadInitialMode();
  var isMobile = window.innerWidth < 768;
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var width = window.innerWidth;
  var height = window.innerHeight;
  var particles = [];
  var rafId = null;
  var paused = false;
  var mouse = { x: -9999, y: -9999, active: false };

  // Create full-viewport non-blocking canvas
  var canvas = document.createElement('canvas');
  canvas.id = 'home-season-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = [
    'position:fixed',
    'inset:0',
    'width:100vw',
    'height:100vh',
    'pointer-events:none',
    'z-index:9990'
  ].join(';');
  document.body.appendChild(canvas);

  var ctx = canvas.getContext('2d');
  if (!ctx) return;

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    isMobile = width < 768;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();

  function rand(min, max) {
    return Math.random() * (max - min) + min;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function createParticle(season, randomY) {
    var base = {
      x: rand(0, width),
      y: randomY ? rand(0, height) : (season === 'summer' ? height + rand(10, 60) : -rand(10, 80)),
      angle: rand(0, Math.PI * 2),
      spin: rand(-0.018, 0.018),
      swayAmp: rand(0.25, 0.85),
      swayFreq: rand(0.006, 0.016),
      phase: rand(0, Math.PI * 2),
      vx: 0,
      vy: 0
    };

    if (season === 'winter') {
      base.size = rand(2.2, 6.2);
      base.speedY = rand(0.45, 1.25);
      base.driftX = rand(-0.2, 0.25);
      base.alpha = rand(0.32, 0.72);
      base.isCrystal = Math.random() < 0.35;
      base.color = pick(['#7FAED4', '#94BBD9', '#6B9EC8', '#A8C7DF']);
    } else if (season === 'spring') {
      base.size = rand(5.5, 10.5);
      base.speedY = rand(0.55, 1.35);
      base.driftX = rand(0.2, 0.65);
      base.alpha = rand(0.32, 0.68);
      base.flipSpeed = rand(0.015, 0.038);
      base.flipPhase = rand(0, Math.PI * 2);
      base.color = pick(['#F2A2B7', '#F6BDCC', '#E98FA8', '#F8CED8']);
    } else if (season === 'autumn') {
      base.size = rand(7.0, 12.5);
      base.speedY = rand(0.55, 1.3);
      base.driftX = rand(-0.25, 0.5);
      base.alpha = rand(0.32, 0.65);
      base.flipSpeed = rand(0.012, 0.03);
      base.flipPhase = rand(0, Math.PI * 2);
      base.color = pick(['#D9822B', '#E2B04A', '#C95B42', '#D49A3A']);
    } else {
      // summer: gentle rising fireflies / cool light motes
      base.size = rand(2.0, 5.2);
      base.speedY = -rand(0.22, 0.65);
      base.driftX = rand(-0.18, 0.18);
      base.alpha = rand(0.25, 0.65);
      base.pulseSpeed = rand(0.018, 0.042);
      base.pulsePhase = rand(0, Math.PI * 2);
      base.color = pick(['#4DB6AC', '#80CBC4', '#E6C262', '#68C3B7']);
    }
    return base;
  }

  function resetParticles() {
    particles = [];
    if (mode === 'off') {
      ctx.clearRect(0, 0, width, height);
      return;
    }
    var count = isMobile ? 20 : (mode === 'summer' ? 30 : 38);
    for (var i = 0; i < count; i++) {
      particles.push(createParticle(mode, true));
    }
  }

  function drawSnowflake(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.globalAlpha = p.alpha;
    if (p.isCrystal) {
      ctx.rotate(p.angle);
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 1.05;
      ctx.lineCap = 'round';
      var r = p.size;
      for (var i = 0; i < 6; i++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -r);
        ctx.moveTo(0, -r * 0.55);
        ctx.lineTo(-r * 0.28, -r * 0.8);
        ctx.moveTo(0, -r * 0.55);
        ctx.lineTo(r * 0.28, -r * 0.8);
        ctx.stroke();
      }
    } else {
      var g = ctx.createRadialGradient(0, 0, 0, 0, 0, p.size);
      g.addColorStop(0, p.color);
      g.addColorStop(1, 'rgba(127, 174, 212, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawPetal(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    var scaleY = 0.45 + 0.55 * Math.abs(Math.cos(p.flipPhase));
    ctx.scale(1, scaleY);
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.color;
    var s = p.size;
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.55);
    ctx.bezierCurveTo(s * 0.65, -s * 0.85, s * 0.85, s * 0.2, 0, s * 0.75);
    ctx.bezierCurveTo(-s * 0.85, s * 0.2, -s * 0.65, -s * 0.85, 0, -s * 0.55);
    ctx.fill();
    ctx.restore();
  }

  function drawLeaf(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    var scaleX = 0.5 + 0.5 * Math.abs(Math.cos(p.flipPhase));
    ctx.scale(scaleX, 1);
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.color;
    var s = p.size;
    // Minimal ginkgo fan silhouette
    ctx.beginPath();
    ctx.moveTo(0, s * 0.6);
    ctx.quadraticCurveTo(-s * 0.85, 0, -s * 0.6, -s * 0.55);
    ctx.quadraticCurveTo(-s * 0.18, -s * 0.8, 0, -s * 0.42);
    ctx.quadraticCurveTo(s * 0.18, -s * 0.8, s * 0.6, -s * 0.55);
    ctx.quadraticCurveTo(s * 0.85, 0, 0, s * 0.6);
    ctx.fill();
    // Stem
    ctx.strokeStyle = p.color;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.55);
    ctx.lineTo(0, s * 0.92);
    ctx.stroke();
    ctx.restore();
  }

  function drawFirefly(p) {
    var pulse = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(p.pulsePhase));
    var r = p.size * (1.2 + 0.4 * pulse);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.globalAlpha = p.alpha * pulse;
    var g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 2.2);
    g.addColorStop(0, p.color);
    g.addColorStop(0.45, p.color);
    g.addColorStop(1, 'rgba(77, 182, 172, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r * 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function step() {
    if (paused || mode === 'off') return;
    ctx.clearRect(0, 0, width, height);

    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      p.phase += p.swayFreq;
      p.angle += p.spin;
      if (p.flipSpeed) p.flipPhase += p.flipSpeed;
      if (p.pulseSpeed) p.pulsePhase += p.pulseSpeed;

      // Subtle mouse breeze interaction
      if (mouse.active) {
        var dx = p.x - mouse.x;
        var dy = p.y - mouse.y;
        var distSq = dx * dx + dy * dy;
        var radius = 110;
        if (distSq > 1 && distSq < radius * radius) {
          var dist = Math.sqrt(distSq);
          var force = (1 - dist / radius) * 0.45;
          p.vx += (dx / dist) * force;
          p.vy += (dy / dist) * force * 0.4;
        }
      }

      p.vx *= 0.94;
      p.vy *= 0.94;
      p.x += p.driftX + Math.sin(p.phase) * p.swayAmp + p.vx;
      p.y += p.speedY + p.vy;

      // Wrap around viewport
      if (mode === 'summer') {
        if (p.y < -30) {
          particles[i] = createParticle(mode, false);
          continue;
        }
      } else {
        if (p.y > height + 30) {
          particles[i] = createParticle(mode, false);
          continue;
        }
      }
      if (p.x > width + 30) p.x = -20;
      if (p.x < -30) p.x = width + 20;

      if (mode === 'winter') drawSnowflake(p);
      else if (mode === 'spring') drawPetal(p);
      else if (mode === 'autumn') drawLeaf(p);
      else drawFirefly(p);
    }

    rafId = window.requestAnimationFrame(step);
  }

  function start() {
    if (rafId) window.cancelAnimationFrame(rafId);
    rafId = null;
    if (mode !== 'off' && !paused) {
      rafId = window.requestAnimationFrame(step);
    }
  }

  // Minimal floating pill button at bottom-left to preview seasons or turn off
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.id = 'home-season-toggle';
  btn.title = '首页四季特效：点击切换季节预览或关闭';
  btn.style.cssText = [
    'position:fixed',
    'left:18px',
    'bottom:18px',
    'z-index:9995',
    'display:inline-flex',
    'align-items:center',
    'gap:5px',
    'padding:5px 11px',
    'border-radius:999px',
    'border:1px solid rgba(0,0,0,0.08)',
    'background:rgba(255,255,255,0.78)',
    'backdrop-filter:blur(6px)',
    '-webkit-backdrop-filter:blur(6px)',
    'color:#555',
    'font-size:12px',
    'line-height:1.2',
    'cursor:pointer',
    'box-shadow:0 2px 8px rgba(0,0,0,0.06)',
    'opacity:0.72',
    'transition:opacity 0.2s ease, transform 0.2s ease'
  ].join(';');

  function updateButton() {
    var m = META[mode] || META.winter;
    btn.textContent = m.icon + ' ' + m.label;
  }

  btn.addEventListener('mouseenter', function () {
    btn.style.opacity = '1';
    btn.style.transform = 'translateY(-1px)';
  });
  btn.addEventListener('mouseleave', function () {
    btn.style.opacity = '0.72';
    btn.style.transform = 'translateY(0)';
  });

  // Cycle order: winter -> spring -> summer -> autumn -> off -> winter
  var CYCLE = ['winter', 'spring', 'summer', 'autumn', 'off'];
  btn.addEventListener('click', function () {
    var idx = CYCLE.indexOf(mode);
    mode = CYCLE[(idx + 1) % CYCLE.length];
    try {
      if (mode === getAutoSeason()) {
        window.localStorage.removeItem(STORAGE_KEY);
      } else {
        window.localStorage.setItem(STORAGE_KEY, mode);
      }
    } catch (e) {}
    updateButton();
    resetParticles();
    start();
  });

  document.body.appendChild(btn);

  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('mousemove', function (e) {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.active = true;
  }, { passive: true });
  window.addEventListener('mouseleave', function () {
    mouse.active = false;
  });
  document.addEventListener('visibilitychange', function () {
    paused = document.hidden;
    if (!paused) start();
    else if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  });

  updateButton();
  resetParticles();
  start();
})();
