/* ============================================
 *  MÙA — Hiệu ứng Giáng sinh
 *  Tuyết rơi (canvas) + dải đèn nhấp nháy trên nav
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
    setupSnow();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
