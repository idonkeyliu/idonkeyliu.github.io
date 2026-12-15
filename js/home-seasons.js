/**
 * Refined Seasonal Ambient Canvas for Home Page
 * - Offscreen Retina sprite pre-rendering (crisp fractal snowflakes, gradient sakura petals,
 *   veined maple/ginkgo leaves, soft summer bokeh fireflies)
 * - 3-layer depth of field + natural wind gusts + pendulum aerodynamic flutter
 * - Minimal expandable glassmorphic SVG switcher (no clunky system emojis)
 */
(function () {
  if (typeof window === 'undefined' || !document.body) return;

  var STORAGE_KEY = 'blog_home_season_pref_v2';
  var SEASONS = ['winter', 'spring', 'summer', 'autumn'];

  function getAutoSeason() {
    var m = new Date().getMonth() + 1;
    if (m >= 3 && m <= 5) return 'spring';
    if (m >= 6 && m <= 8) return 'summer';
    if (m >= 9 && m <= 11) return 'autumn';
    return 'winter';
  }

  function loadMode() {
    try {
      var saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'off' || SEASONS.indexOf(saved) !== -1) return saved;
    } catch (e) {}
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return 'off';
    }
    return getAutoSeason();
  }

  var mode = loadMode();
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var width = window.innerWidth;
  var height = window.innerHeight;
  var isMobile = width < 768;
  var particles = [];
  var sprites = {};
  var rafId = null;
  var paused = false;
  var time = 0;
  var wind = { current: 0, target: 0, nextGust: 120 };
  var mouse = { x: -9999, y: -9999, active: false };

  // ---------- Offscreen High-DPI Sprite Generators ----------
  function makeCanvas(size) {
    var c = document.createElement('canvas');
    c.width = size * 2;
    c.height = size * 2;
    var g = c.getContext('2d');
    g.scale(2, 2);
    return { c: c, g: g, s: size };
  }

  function buildWinterSprites() {
    var list = [];
    // 3 intricate fractal snowflake crystal variants
    var palettes = [
      { stroke: '#6E9ECF', core: '#EAF3FB', glow: 'rgba(110,158,207,0.22)' },
      { stroke: '#87B0D8', core: '#F3F8FD', glow: 'rgba(135,176,216,0.20)' },
      { stroke: '#5C8BC0', core: '#E4EFFA', glow: 'rgba(92,139,192,0.18)' }
    ];
    for (var v = 0; v < 3; v++) {
      var o = makeCanvas(44);
      var g = o.g;
      var cx = 22, cy = 22, r = 16;
      var pal = palettes[v];

      // Subtle soft halo behind crystal so it reads cleanly on white
      var halo = g.createRadialGradient(cx, cy, 1, cx, cy, r + 4);
      halo.addColorStop(0, pal.glow);
      halo.addColorStop(1, 'rgba(110,158,207,0)');
      g.fillStyle = halo;
      g.beginPath();
      g.arc(cx, cy, r + 4, 0, Math.PI * 2);
      g.fill();

      g.save();
      g.translate(cx, cy);
      g.strokeStyle = pal.stroke;
      g.lineCap = 'round';
      g.lineJoin = 'round';

      // Delicate central hexagon plate
      g.beginPath();
      for (var h = 0; h < 6; h++) {
        var ha = (Math.PI / 3) * h;
        var hx = Math.cos(ha) * 3.4;
        var hy = Math.sin(ha) * 3.4;
        if (h === 0) g.moveTo(hx, hy);
        else g.lineTo(hx, hy);
      }
      g.closePath();
      g.fillStyle = pal.core;
      g.fill();
      g.lineWidth = 0.85;
      g.stroke();

      // 6 dendritic branches with dual feather barbs
      for (var i = 0; i < 6; i++) {
        g.rotate(Math.PI / 3);
        g.lineWidth = 1.05;
        g.beginPath();
        g.moveTo(0, -3.2);
        g.lineTo(0, -r);
        g.stroke();

        // Inner pair of barbs
        g.lineWidth = 0.85;
        g.beginPath();
        g.moveTo(0, -r * 0.44);
        g.lineTo(-r * 0.28, -r * 0.66);
        g.moveTo(0, -r * 0.44);
        g.lineTo(r * 0.28, -r * 0.66);
        g.stroke();

        // Outer pair of barbs
        g.lineWidth = 0.72;
        g.beginPath();
        g.moveTo(0, -r * 0.72);
        g.lineTo(-r * 0.20, -r * 0.90);
        g.moveTo(0, -r * 0.72);
        g.lineTo(r * 0.20, -r * 0.90);
        g.stroke();

        // Variant detail: tiny crystal diamond tip
        if (v !== 1) {
          g.beginPath();
          g.arc(0, -r, 0.9, 0, Math.PI * 2);
          g.fillStyle = pal.stroke;
          g.fill();
        }
      }
      g.restore();
      list.push(o.c);
    }

    // 1 soft airy micro-snow dot (for distant bokeh depth)
    var dot = makeCanvas(20);
    var dg = dot.g;
    var rg = dg.createRadialGradient(10, 10, 0.5, 10, 10, 8);
    rg.addColorStop(0, 'rgba(138, 178, 218, 0.85)');
    rg.addColorStop(0.55, 'rgba(165, 198, 230, 0.35)');
    rg.addColorStop(1, 'rgba(165, 198, 230, 0)');
    dg.fillStyle = rg;
    dg.beginPath();
    dg.arc(10, 10, 8, 0, Math.PI * 2);
    dg.fill();
    list.push(dot.c);

    return list;
  }

  function buildSpringSprites() {
    var list = [];
    var combos = [
      ['#E57E97', '#FADCE4'],
      ['#EE96AD', '#FDEBF0'],
      ['#DC6F8B', '#F8CDD8']
    ];
    for (var i = 0; i < combos.length; i++) {
      var o = makeCanvas(36);
      var g = o.g;
      g.save();
      g.translate(18, 18);

      // Realistic notched cherry blossom petal
      var grad = g.createLinearGradient(0, 11, 0, -12);
      grad.addColorStop(0, combos[i][0]);
      grad.addColorStop(0.55, combos[i][1]);
      grad.addColorStop(1, '#FFF8FA');

      g.fillStyle = grad;
      g.beginPath();
      g.moveTo(0, 11);
      g.bezierCurveTo(-10, 5, -11, -7, -3.5, -12);
      g.quadraticCurveTo(-0.5, -9, 0, -7.2); // characteristic sakura notch
      g.quadraticCurveTo(0.5, -9, 3.5, -12);
      g.bezierCurveTo(11, -7, 10, 5, 0, 11);
      g.closePath();
      g.fill();

      // Ultra-fine petal rim & center vein
      g.strokeStyle = 'rgba(220, 111, 139, 0.28)';
      g.lineWidth = 0.65;
      g.stroke();

      g.beginPath();
      g.moveTo(0, 9.5);
      g.quadraticCurveTo(0.5, 0, 0, -6.5);
      g.strokeStyle = 'rgba(229, 126, 151, 0.22)';
      g.lineWidth = 0.6;
      g.stroke();

      g.restore();
      list.push(o.c);
    }
    return list;
  }

  function buildAutumnSprites() {
    var list = [];
    // 2 Ginkgo fan leaves
    var ginkgoColors = [
      ['#C88A24', '#F0C95C'],
      ['#D69A32', '#F5D87A']
    ];
    for (var i = 0; i < ginkgoColors.length; i++) {
      var o = makeCanvas(40);
      var g = o.g;
      g.save();
      g.translate(20, 22);
      var grad = g.createLinearGradient(0, 8, 0, -14);
      grad.addColorStop(0, ginkgoColors[i][0]);
      grad.addColorStop(1, ginkgoColors[i][1]);
      g.fillStyle = grad;
      g.beginPath();
      g.moveTo(0, 6);
      g.bezierCurveTo(-11, 1, -15, -7, -10, -13);
      g.quadraticCurveTo(-4, -15, -0.8, -9.5);
      g.lineTo(0, -7.5);
      g.lineTo(0.8, -9.5);
      g.quadraticCurveTo(4, -15, 10, -13);
      g.bezierCurveTo(15, -7, 11, 1, 0, 6);
      g.closePath();
      g.fill();
      g.strokeStyle = 'rgba(160, 100, 20, 0.30)';
      g.lineWidth = 0.6;
      g.stroke();
      // Delicate stem & radiating veins
      g.beginPath();
      g.moveTo(0, 5.5);
      g.quadraticCurveTo(0.6, 10, 1.2, 13.5);
      g.strokeStyle = ginkgoColors[i][0];
      g.lineWidth = 1.0;
      g.lineCap = 'round';
      g.stroke();
      g.strokeStyle = 'rgba(160, 100, 20, 0.22)';
      g.lineWidth = 0.5;
      for (var v = -2; v <= 2; v++) {
        g.beginPath();
        g.moveTo(0, 4);
        g.lineTo(v * 3.5, -10.5);
        g.stroke();
      }
      g.restore();
      list.push(o.c);
    }

    // 1 Delicate 5-lobed Maple leaf
    var m = makeCanvas(42);
    var mg = m.g;
    mg.save();
    mg.translate(21, 22);
    var mgrad = mg.createLinearGradient(0, 8, 0, -15);
    mgrad.addColorStop(0, '#B23A28');
    mgrad.addColorStop(0.55, '#D46233');
    mgrad.addColorStop(1, '#E99B48');
    mg.fillStyle = mgrad;
    mg.beginPath();
    mg.moveTo(0, 7);
    mg.lineTo(-4.5, 4.5);
    mg.lineTo(-12.5, 5.5);
    mg.lineTo(-9, 0.5);
    mg.lineTo(-14.5, -4);
    mg.lineTo(-6.5, -4.5);
    mg.lineTo(-8.5, -11.5);
    mg.lineTo(-3, -8.5);
    mg.lineTo(0, -15.5);
    mg.lineTo(3, -8.5);
    mg.lineTo(8.5, -11.5);
    mg.lineTo(6.5, -4.5);
    mg.lineTo(14.5, -4);
    mg.lineTo(9, 0.5);
    mg.lineTo(12.5, 5.5);
    mg.lineTo(4.5, 4.5);
    mg.closePath();
    mg.fill();
    mg.strokeStyle = 'rgba(140, 45, 25, 0.28)';
    mg.lineWidth = 0.6;
    mg.stroke();
    mg.beginPath();
    mg.moveTo(0, 6.5);
    mg.lineTo(0, 13.5);
    mg.strokeStyle = '#9C3B27';
    mg.lineWidth = 1.0;
    mg.lineCap = 'round';
    mg.stroke();
    mg.restore();
    list.push(m.c);

    return list;
  }

  function buildSummerSprites() {
    var list = [];
    var colors = [
      ['rgba(74, 179, 165, 0.95)', 'rgba(74, 179, 165, 0.25)', 'rgba(74, 179, 165, 0)'],
      ['rgba(218, 178, 72, 0.92)', 'rgba(232, 198, 98, 0.25)', 'rgba(232, 198, 98, 0)'],
      ['rgba(104, 190, 146, 0.90)', 'rgba(104, 190, 146, 0.22)', 'rgba(104, 190, 146, 0)']
    ];
    for (var i = 0; i < colors.length; i++) {
      var o = makeCanvas(32);
      var g = o.g;
      var rg = g.createRadialGradient(16, 16, 0.8, 16, 16, 14);
      rg.addColorStop(0, '#FFFFFF');
      rg.addColorStop(0.22, colors[i][0]);
      rg.addColorStop(0.55, colors[i][1]);
      rg.addColorStop(1, colors[i][2]);
      g.fillStyle = rg;
      g.beginPath();
      g.arc(16, 16, 14, 0, Math.PI * 2);
      g.fill();
      list.push(o.c);
    }
    return list;
  }

  function getSprites(season) {
    if (!sprites[season]) {
      if (season === 'winter') sprites[season] = buildWinterSprites();
      else if (season === 'spring') sprites[season] = buildSpringSprites();
      else if (season === 'autumn') sprites[season] = buildAutumnSprites();
      else sprites[season] = buildSummerSprites();
    }
    return sprites[season];
  }

  // ---------- Canvas Setup ----------
  var canvas = document.createElement('canvas');
  canvas.id = 'home-season-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9990;';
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

  function rand(a, b) {
    return Math.random() * (b - a) + a;
  }

  // 3-layer depth: 0 = far/subtle, 1 = mid, 2 = near/crisp
  function createParticle(season, randomY) {
    var rLayer = Math.random();
    var layer = rLayer < 0.42 ? 0 : (rLayer < 0.82 ? 1 : 2);
    var depthScale = layer === 0 ? rand(0.45, 0.68) : (layer === 1 ? rand(0.75, 1.02) : rand(1.08, 1.38));
    var speedFactor = layer === 0 ? 0.55 : (layer === 1 ? 0.9 : 1.25);
    var alphaBase = layer === 0 ? rand(0.28, 0.46) : (layer === 1 ? rand(0.48, 0.72) : rand(0.65, 0.88));

    var spList = getSprites(season);
    var spriteIndex;
    if (season === 'winter') {
      // Far layer prefers soft snow dot, mid/near layers showcase intricate fractal crystals
      spriteIndex = (layer === 0 && Math.random() < 0.65) ? 3 : Math.floor(Math.random() * 3);
    } else {
      spriteIndex = Math.floor(Math.random() * spList.length);
    }

    var p = {
      layer: layer,
      sprite: spList[spriteIndex],
      size: (season === 'winter' ? (spriteIndex === 3 ? 12 : 22) : (season === 'summer' ? 18 : 22)) * depthScale,
      x: rand(-20, width + 20),
      y: randomY ? rand(-20, height + 20) : (season === 'summer' ? height + rand(15, 70) : -rand(20, 90)),
      angle: rand(0, Math.PI * 2),
      spin: rand(-0.012, 0.012) * (season === 'winter' ? 0.6 : 1),
      phase: rand(0, Math.PI * 2),
      freq: rand(0.010, 0.022),
      amp: rand(0.35, 1.05) * speedFactor,
      flipPhase: rand(0, Math.PI * 2),
      flipSpeed: rand(0.016, 0.036),
      twinklePhase: rand(0, Math.PI * 2),
      twinkleSpeed: rand(0.02, 0.045),
      alpha: alphaBase,
      vx: 0,
      vy: 0
    };

    if (season === 'winter') {
      p.speedY = rand(0.38, 0.88) * speedFactor;
      p.baseDrift = rand(-0.08, 0.14);
    } else if (season === 'spring') {
      p.speedY = rand(0.45, 0.95) * speedFactor;
      p.baseDrift = rand(0.18, 0.48) * speedFactor;
    } else if (season === 'autumn') {
      p.speedY = rand(0.42, 0.92) * speedFactor;
      p.baseDrift = rand(0.08, 0.36) * speedFactor;
    } else {
      p.speedY = -rand(0.18, 0.48) * speedFactor;
      p.baseDrift = rand(-0.12, 0.12);
    }

    return p;
  }

  function resetParticles() {
    particles = [];
    if (mode === 'off') {
      ctx.clearRect(0, 0, width, height);
      return;
    }
    var count = isMobile ? 22 : (mode === 'summer' ? 28 : 42);
    for (var i = 0; i < count; i++) {
      particles.push(createParticle(mode, true));
    }
    // Sort by depth layer so near particles draw cleanly over far ones
    particles.sort(function (a, b) { return a.layer - b.layer; });
  }

  function updateWind() {
    time++;
    if (time >= wind.nextGust) {
      // Gentle intermittent breeze
      wind.target = Math.random() < 0.45 ? 0 : rand(-0.45, 0.75);
      wind.nextGust = time + Math.floor(rand(180, 420));
    }
    wind.current += (wind.target - wind.current) * 0.008;
  }

  function step() {
    if (paused || mode === 'off') return;
    updateWind();
    ctx.clearRect(0, 0, width, height);

    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      p.phase += p.freq;
      p.flipPhase += p.flipSpeed;
      p.twinklePhase += p.twinkleSpeed;

      // Subtle mouse breeze interaction
      if (mouse.active) {
        var dx = p.x - mouse.x;
        var dy = p.y - mouse.y;
        var distSq = dx * dx + dy * dy;
        var rad = 115;
        if (distSq > 1 && distSq < rad * rad) {
          var dist = Math.sqrt(distSq);
          var f = (1 - dist / rad) * 0.38;
          p.vx += (dx / dist) * f;
          p.vy += (dy / dist) * f * 0.35;
        }
      }

      p.vx *= 0.93;
      p.vy *= 0.93;

      var sway = Math.sin(p.phase) * p.amp;
      var windEffect = wind.current * (p.layer === 0 ? 0.45 : (p.layer === 1 ? 0.85 : 1.15));

      p.x += p.baseDrift + sway + windEffect + p.vx;
      if (mode === 'spring' || mode === 'autumn') {
        // Aerodynamic flutter: slows slightly at the peak of each swing
        p.y += p.speedY * (0.72 + 0.38 * Math.abs(Math.cos(p.phase))) + p.vy;
        p.angle = Math.sin(p.phase) * 0.55 + windEffect * 0.25;
      } else {
        p.y += p.speedY + p.vy;
        p.angle += p.spin + windEffect * 0.006;
      }

      // Wrap boundaries
      if (mode === 'summer') {
        if (p.y < -40) { particles[i] = createParticle(mode, false); continue; }
      } else {
        if (p.y > height + 40) { particles[i] = createParticle(mode, false); continue; }
      }
      if (p.x > width + 45) p.x = -35;
      if (p.x < -45) p.x = width + 35;

      // Render cached high-DPI sprite
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);

      if (mode === 'spring' || mode === 'autumn') {
        var tumble = 0.42 + 0.58 * Math.abs(Math.cos(p.flipPhase));
        ctx.scale(1, tumble);
        ctx.globalAlpha = p.alpha;
      } else if (mode === 'summer') {
        var pulse = 0.32 + 0.68 * (0.5 + 0.5 * Math.sin(p.twinklePhase));
        ctx.globalAlpha = p.alpha * pulse;
      } else {
        // Subtle crystal shimmer
        var shimmer = 0.82 + 0.18 * Math.sin(p.twinklePhase);
        ctx.globalAlpha = p.alpha * shimmer;
      }

      var half = p.size * 0.5;
      ctx.drawImage(p.sprite, -half, -half, p.size, p.size);
      ctx.restore();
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

  // ---------- Minimal Glassmorphic Expandable SVG Switcher ----------
  var ICONS = {
    winter: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07"/><path d="M12 6l-2-2m2 2l2-2M12 18l-2 2m2-2l2 2M6 12l-2-2m2 2l-2 2M18 12l2-2m-2 2l2 2"/></svg>',
    spring: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21c-5-3-7-8.5-3.2-13.5 1.3-1.7 2.5-.6 3.2.5.7-1.1 1.9-2.2 3.2-.5C19 12.5 17 18 12 21z"/></svg>',
    summer: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 3l1.9 5.6L19.5 10.5l-5.6 1.9L12 18l-1.9-5.6-5.6-1.9 5.6-1.9L12 3z"/></svg>',
    autumn: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M12 19c-5-1.5-8-6-7-11 2.5 0 5 1 7 3 2-2 4.5-3 7-3 1 5-2 9.5-7 11z"/></svg>',
    off:    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><path d="M6.5 6.5l11 11"/></svg>'
  };

  var ACCENTS = {
    winter: '#5C8BC0',
    spring: '#D96F8B',
    summer: '#3BA396',
    autumn: '#C86D2D',
    off:    '#999999'
  };

  var LABELS = {
    winter: '冬',
    spring: '春',
    summer: '夏',
    autumn: '秋',
    off:    '关'
  };

  var styleEl = document.createElement('style');
  styleEl.textContent = [
    '#home-season-dock{position:fixed;left:18px;bottom:18px;z-index:9995;display:inline-flex;align-items:center;padding:3px;border-radius:999px;background:rgba(255,255,255,0.82);border:1px solid rgba(0,0,0,0.07);box-shadow:0 4px 16px rgba(0,0,0,0.06);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;transition:box-shadow .2s ease;}',
    '#home-season-dock:hover{box-shadow:0 6px 20px rgba(0,0,0,0.10);}',
    '#home-season-dock .hs-trigger{width:28px;height:28px;border:none;border-radius:999px;background:transparent;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;padding:0;transition:transform .2s ease;}',
    '#home-season-dock .hs-menu{display:inline-flex;align-items:center;gap:2px;max-width:0;overflow:hidden;opacity:0;transition:max-width .28s cubic-bezier(.4,0,.2,1),opacity .2s ease,margin-left .2s ease;}',
    '#home-season-dock.open .hs-menu,#home-season-dock:hover .hs-menu{max-width:210px;opacity:1;margin-left:2px;padding-right:3px;}',
    '#home-season-dock .hs-item{border:none;background:transparent;border-radius:999px;padding:4px 8px;font-size:12px;color:#666;cursor:pointer;display:inline-flex;align-items:center;gap:3px;white-space:nowrap;transition:background .15s ease,color .15s ease;}',
    '#home-season-dock .hs-item:hover{background:rgba(0,0,0,0.05);color:#222;}',
    '#home-season-dock .hs-item.active{background:rgba(0,0,0,0.06);font-weight:600;}'
  ].join('');
  document.head.appendChild(styleEl);

  var dock = document.createElement('div');
  dock.id = 'home-season-dock';

  var trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'hs-trigger';
  trigger.setAttribute('aria-label', '切换首页四季特效');
  dock.appendChild(trigger);

  var menu = document.createElement('div');
  menu.className = 'hs-menu';
  var ITEMS = ['winter', 'spring', 'summer', 'autumn', 'off'];
  var itemButtons = {};

  ITEMS.forEach(function (key) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'hs-item';
    b.innerHTML = LABELS[key];
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      mode = key;
      try {
        if (mode === getAutoSeason()) window.localStorage.removeItem(STORAGE_KEY);
        else window.localStorage.setItem(STORAGE_KEY, mode);
      } catch (err) {}
      syncUI();
      resetParticles();
      start();
      dock.classList.remove('open');
    });
    menu.appendChild(b);
    itemButtons[key] = b;
  });

  dock.appendChild(menu);
  document.body.appendChild(dock);

  trigger.addEventListener('click', function (e) {
    e.stopPropagation();
    dock.classList.toggle('open');
  });
  document.addEventListener('click', function () {
    dock.classList.remove('open');
  });

  function syncUI() {
    trigger.innerHTML = ICONS[mode] || ICONS.winter;
    trigger.style.color = ACCENTS[mode] || ACCENTS.winter;
    ITEMS.forEach(function (key) {
      var b = itemButtons[key];
      if (key === mode) {
        b.classList.add('active');
        b.style.color = ACCENTS[key];
      } else {
        b.classList.remove('active');
        b.style.color = '#666';
      }
    });
  }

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

  syncUI();
  resetParticles();
  start();
})();
