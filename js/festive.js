/* ============================================
 *  MÙA — Hiệu ứng Giáng sinh
 *  Tuyết rơi (canvas) + dải đèn nhấp nháy
 * ============================================ */
(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ------------------------------------------
  //  Dải đèn nhấp nháy trên thanh nav
  // ------------------------------------------
  function buildLights() {
    const wrap = document.getElementById('lights');
    if (!wrap) return;

    const count = Math.max(18, Math.round(window.innerWidth / 46));
    const frag = document.createDocumentFragment();

    for (let i = 0; i < count; i++) {
      const bulb = document.createElement('span');
      bulb.className = 'light';
      frag.appendChild(bulb);
    }
    wrap.appendChild(frag);
  }

  // ------------------------------------------
  //  Vòng đèn Giáng sinh trên section tối
  // ------------------------------------------
  function buildGarland() {
    const wrap = document.getElementById('garland');
    if (!wrap) return;

    const count = Math.max(10, Math.round(window.innerWidth / 120));
    const frag = document.createDocumentFragment();

    for (let i = 0; i < count; i++) {
      const bulb = document.createElement('span');
      bulb.className = 'garland__bulb';
      // vị trí lệch theo hình vòng cung
      const ratio = count === 1 ? 0.5 : i / (count - 1);
      bulb.style.left = (ratio * 100).toFixed(2) + '%';
      bulb.style.top = (6 + Math.sin(ratio * Math.PI) * 22).toFixed(1) + 'px';
      frag.appendChild(bulb);
    }
    wrap.appendChild(frag);
  }

  // ------------------------------------------
  //  Sao nhấp nháy rải rác trong section tối
  // ------------------------------------------
  function buildStars() {
    const host = document.getElementById('ritual');
    if (!host) return;

    const count = 18;
    const frag = document.createDocumentFragment();

    for (let i = 0; i < count; i++) {
      const star = document.createElement('span');
      star.className = 'star';
      star.style.left = (Math.random() * 100).toFixed(1) + '%';
      star.style.top = (Math.random() * 100).toFixed(1) + '%';
      star.style.animationDelay = (Math.random() * 4).toFixed(2) + 's';
      frag.appendChild(star);
    }
    host.appendChild(frag);
  }

  // ------------------------------------------
  //  Tuyết rơi
  // ------------------------------------------
  function setupSnow() {
    const canvas = document.getElementById('snow-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let flakes = [];
    let raf = null;
    let w = 0;
    let h = 0;
    let dpr = 1;

    const COUNT = window.innerWidth < 700 ? 45 : 90;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    }

    function seed() {
      flakes = [];
      for (let i = 0; i < COUNT; i++) {
        flakes.push(makeFlake(Math.random() * h));
      }
    }

    function makeFlake(y) {
      const depth = Math.random(); // 0 = gần, 1 = xa
      return {
        x: Math.random() * w,
        y: y === undefined ? -10 : y,
        r: 1 + depth * 2.6,
        speed: 0.25 + (1 - depth) * 0.85,
        drift: (Math.random() - 0.5) * 0.5,
        sway: Math.random() * Math.PI * 2,
        swaySpeed: 0.008 + Math.random() * 0.014,
        alpha: 0.25 + (1 - depth) * 0.65
      };
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.sway += f.swaySpeed;
        f.y += f.speed;
        f.x += Math.sin(f.sway) * 0.5 + f.drift;

        if (f.y > h + 10 || f.x < -20 || f.x > w + 20) {
          flakes[i] = makeFlake(-8);
          continue;
        }

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,' + f.alpha + ')';
        ctx.fill();
      }

      raf = requestAnimationFrame(draw);
    }

    function start() {
      if (raf === null) raf = requestAnimationFrame(draw);
    }

    function stop() {
      if (raf !== null) {
        cancelAnimationFrame(raf);
        raf = null;
      }
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });

    // Tạm dừng khi tab không active hoặc trang bị cuộn ra ngoài
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop();
      else start();
    });

    if (reduceMotion) {
      // Vẽ một lần tĩnh thay vì loop
      ctx.clearRect(0, 0, w, h);
      flakes.forEach((f) => {
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,' + f.alpha + ')';
        ctx.fill();
      });
      return;
    }

    start();
  }

  // ------------------------------------------
  //  Boot
  // ------------------------------------------
  function init() {
    buildLights();
    buildGarland();
    buildStars();
    setupSnow();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
