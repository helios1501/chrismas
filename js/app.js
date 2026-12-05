/* ============================================
 *  MÙA — Holiday Gift Landing
 *  Vanilla JS: nav state, slider, sticky buy bar,
 *  announcement rotator, forms, VietQR.
 * ============================================ */
(function () {
  'use strict';

  // ------------------------------------------
  //  Config — nạp từ config.txt
  // ------------------------------------------
  const DEFAULT_CONFIG = {
    acc: '0010000000355',
    bank: 'Vietcombank',
    holder: 'NGUYEN VAN A',
    store: 'MUA GIFT',
    email: 'donhang@muagift.vn'
  };

  const CONFIG = Object.assign({}, DEFAULT_CONFIG, window.MUA_CONFIG || {});

  const PRODUCT = {
    name: 'Hộp Quà An Lành',
    qty: 1,
    price: 689000,
    currency: 'VND'
  };

  const formatVND = (n) => n.toLocaleString('vi-VN') + '₫';

  // ------------------------------------------
  //  Nạp cấu hình tài khoản từ config.txt
  // ------------------------------------------
  function loadConfig() {
    return fetch('config.txt', { cache: 'no-store' })
      .then((res) => {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.text();
      })
      .then((text) => {
        const parsed = {};
        text.split(/\r?\n/).forEach((line) => {
          const trimmed = line.trim();
          if (!trimmed || trimmed.startsWith('#')) return;
          const idx = trimmed.indexOf('=');
          if (idx === -1) return;
          const key = trimmed.slice(0, idx).trim();
          const value = trimmed.slice(idx + 1).trim();
          if (key) parsed[key] = value;
        });
        Object.assign(CONFIG, parsed);
      })
      .catch(() => {
        console.warn('[MÙA] Không đọc được config.txt, dùng cấu hình mặc định.');
      });
  }

  // ------------------------------------------
  //  Helpers
  // ------------------------------------------
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function generateOrderCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 8; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    return 'MUA-' + code;
  }

  function estimatedDeliveryDate() {
    const d = new Date();
    let added = 0;
    while (added < 2) {
      d.setDate(d.getDate() + 1);
      const day = d.getDay();
      if (day !== 0 && day !== 6) added++;
    }
    return d.toLocaleDateString('vi-VN');
  }

  // ------------------------------------------
  //  VietQR (Sepay) — sinh ảnh QR động
  // ------------------------------------------
  function buildTransferDescription(orderCode) {
    return String(orderCode).replace(/[^\w\s]/g, '').trim();
  }

  function buildQrUrl(amount, description) {
    const params = new URLSearchParams({
      acc: CONFIG.acc,
      bank: CONFIG.bank,
      amount: String(amount),
      des: description,
      template: 'compact',
      showinfo: 'true',
      fullacc: 'true',
      holder: CONFIG.holder,
      store: CONFIG.store
    });
    return 'https://vietqr.app/img?' + params.toString();
  }

  // ------------------------------------------
  //  Toast
  // ------------------------------------------
  let toastTimer = null;
  const toastEl = $('#toast');
  const toastText = $('#toast-text');

  function showToast(message) {
    if (!toastEl) return;
    toastText.textContent = message;
    toastEl.classList.add('is-shown');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-shown'), 2600);
  }

  // ------------------------------------------
  //  Scroll-to buttons
  // ------------------------------------------
  document.addEventListener('click', (e) => {
    const scroller = e.target.closest('[data-scroll-to]');
    if (!scroller) return;
    const target = $(scroller.getAttribute('data-scroll-to'));
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // ------------------------------------------
  //  Announcement — chạy quảng cáo luân phiên
  // ------------------------------------------
  function initAnnounce() {
    const items = $$('[data-announce]');
    if (items.length < 2) return;

    let index = 0;

    const show = (next) => {
      const current = items[index];
      const incoming = items[next];

      current.classList.remove('is-active');
      current.classList.add('is-out');

      // Ẩn hẳn item cũ sau khi animation trượt ra kết thúc
      window.setTimeout(() => {
        current.hidden = true;
        current.classList.remove('is-out');
      }, 550);

      incoming.hidden = false;
      // ép reflow để transition chạy lại từ đầu
      void incoming.offsetWidth;
      incoming.classList.add('is-active');

      index = next;
    };

    const interval = window.setInterval(() => {
      show((index + 1) % items.length);
    }, 4200);

    // Dừng vòng lặp khi tab không active
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) window.clearInterval(interval);
    });
  }

  // ------------------------------------------
  //  Gallery — ảnh lớn + dải thumbnail bên dưới
  // ------------------------------------------
  function initSlider() {
    const gallery = $('#gallery');
    const track = $('#slider-track');
    const thumbsWrap = $('#slider-thumbs');
    const counter = $('#gallery-counter');
    if (!gallery || !track) return;

    const slides = $$('.gallery__slide', track);
    if (!slides.length) return;

    let index = 0;
    let timer = null;

    const render = () => {
      track.style.transform = 'translateX(-' + index * 100 + '%)';

      $$('.gallery__thumb', thumbsWrap).forEach((thumb, i) => {
        thumb.classList.toggle('is-active', i === index);
        thumb.setAttribute('aria-selected', i === index ? 'true' : 'false');
      });

      slides.forEach((slide, i) => {
        slide.setAttribute('aria-hidden', i === index ? 'false' : 'true');
      });

      if (counter) {
        counter.textContent = index + 1 + ' / ' + slides.length;
      }
    };

    const goTo = (next) => {
      index = (next + slides.length) % slides.length;
      render();
    };

    // Dải thumbnail
    if (thumbsWrap) {
      slides.forEach((slide, i) => {
        const img = slide.querySelector('img');
        if (!img) return;

        const thumb = document.createElement('button');
        thumb.type = 'button';
        thumb.className = 'gallery__thumb';
        thumb.setAttribute('role', 'tab');
        thumb.setAttribute('aria-label', 'Xem ảnh ' + (i + 1));

        const thumbImg = document.createElement('img');
        thumbImg.src = img.currentSrc || img.src;
        thumbImg.alt = '';
        thumbImg.loading = 'lazy';
        thumb.appendChild(thumbImg);

        thumb.addEventListener('click', () => {
          goTo(i);
          restart();
        });

        thumbsWrap.appendChild(thumb);
      });
    }

    // Prev / Next
    const prev = $('[data-slider-prev]');
    const next = $('[data-slider-next]');

    if (prev) {
      prev.addEventListener('click', () => {
        goTo(index - 1);
        restart();
      });
    }

    if (next) {
      next.addEventListener('click', () => {
        goTo(index + 1);
        restart();
      });
    }

    // Vuốt ngang trên mobile
    let touchX = null;
    track.addEventListener(
      'touchstart',
      (e) => {
        touchX = e.touches[0].clientX;
      },
      { passive: true }
    );

    track.addEventListener(
      'touchend',
      (e) => {
        if (touchX === null) return;
        const diff = e.changedTouches[0].clientX - touchX;
        if (Math.abs(diff) > 45) {
          goTo(diff < 0 ? index + 1 : index - 1);
          restart();
        }
        touchX = null;
      },
      { passive: true }
    );

    // Tự động chạy
    const start = () => {
      if (timer) window.clearInterval(timer);
      timer = window.setInterval(() => goTo(index + 1), 5000);
    };

    const restart = () => {
      if (timer) window.clearInterval(timer);
      timer = window.setInterval(() => goTo(index + 1), 5000);
    };

    gallery.addEventListener('mouseenter', () => {
      if (timer) window.clearInterval(timer);
    });

    gallery.addEventListener('mouseleave', start);

    render();
    start();
  }

  // ------------------------------------------
  //  Accordion (mô tả, hệ thống cửa hàng)
  // ------------------------------------------
  function initAccordions() {
    $$('.accordion').forEach((acc) => {
      const trigger = $('.accordion__trigger', acc);
      if (!trigger) return;

      // Khởi tạo trạng thái từ aria-expanded
      if (trigger.getAttribute('aria-expanded') === 'true') {
        acc.classList.add('is-open');
      }

      trigger.addEventListener('click', () => {
        const open = trigger.getAttribute('aria-expanded') === 'true';
        trigger.setAttribute('aria-expanded', open ? 'false' : 'true');
        acc.classList.toggle('is-open', !open);
      });
    });
  }

  // ------------------------------------------
  //  Sticky buy bar — neo xuống phần nhập thông tin
  // ------------------------------------------
  function initBuybar() {
    const buybar = $('#buybar');
    if (!buybar) return;

    const toggle = () => {
      // Ẩn khi đang ở trong vùng form, để không che nút "Xác nhận đặt quà"
      const checkout = $('#checkout');
      const inCheckout =
        checkout && checkout.getBoundingClientRect().top < window.innerHeight * 0.75;

      buybar.classList.toggle('is-shown', !inCheckout);
    };

    window.addEventListener('scroll', toggle, { passive: true });
    toggle();
  }

  // ------------------------------------------
  //  Modal
  // ------------------------------------------
  const modal = $('#modal-payment');
  let activeModal = null;
  let lastFocused = null;

  function openModal(el) {
    if (!el) return;
    if (activeModal && activeModal !== el) closeModal(activeModal);
    lastFocused = document.activeElement;
    activeModal = el;

    el.hidden = false;
    void el.offsetWidth; // ép reflow để chạy transition
    el.classList.add('is-open');
    document.body.classList.add('is-locked');

    const focusable = getFocusable(el);
    if (focusable) focusable.focus();
  }

  function closeModal(el) {
    if (!el) return;
    el.classList.remove('is-open');
    document.body.classList.remove('is-locked');

    const finish = () => {
      el.hidden = true;
    };
    el.addEventListener('transitionend', function handler(e) {
      if (e.target === el && e.propertyName === 'opacity') {
        el.removeEventListener('transitionend', handler);
        finish();
      }
    });
    setTimeout(finish, 400);

    if (activeModal === el) activeModal = null;
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
  }

  function getFocusable(el) {
    const sel =
      'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';
    return $$(sel, el).filter((node) => node.offsetParent !== null);
  }

  document.addEventListener('click', (e) => {
    const closer = e.target.closest('[data-close]');
    if (closer) {
      e.preventDefault();
      closeModal(closer.closest('.modal'));
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && activeModal) {
      closeModal(activeModal);
      return;
    }
    if (e.key === 'Tab' && activeModal) {
      const items = getFocusable(activeModal);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  // ------------------------------------------
  //  Validation
  // ------------------------------------------
  function validateField(input) {
    const value = input.value.trim();
    const errorEl = $('[data-error-for="' + input.id + '"]');
    let valid = true;

    if (input.hasAttribute('required') && !value) {
      valid = false;
    } else if (input.type === 'email' && value) {
      valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
    } else if (input.type === 'tel' && value) {
      valid = /^[0-9+\s.()-]{8,20}$/.test(value);
    }

    input.classList.toggle('is-invalid', !valid);
    if (errorEl) errorEl.classList.toggle('is-shown', !valid);
    return valid;
  }

  function validateForm(form) {
    const inputs = $$('input, textarea', form).filter(
      (el) => el.type !== 'radio' && el.type !== 'hidden'
    );
    let ok = true;
    let firstInvalid = null;

    inputs.forEach((input) => {
      if (!validateField(input)) {
        ok = false;
        if (!firstInvalid) firstInvalid = input;
      }
    });

    if (firstInvalid) firstInvalid.focus();
    return ok;
  }

  document.addEventListener(
    'blur',
    (e) => {
      if (e.target.matches('.field__control')) validateField(e.target);
    },
    true
  );

  document.addEventListener('input', (e) => {
    if (e.target.matches('.field__control.is-invalid')) validateField(e.target);
  });

  // Đồng bộ trạng thái chọn của phương thức thanh toán
  $$('.pay-option input[type="radio"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      $$('.pay-option').forEach((label) => {
        label.classList.toggle('is-selected', label.querySelector('input').checked);
      });
    });
  });

  // ------------------------------------------
  //  State
  // ------------------------------------------
  const state = {
    order: {
      recipient: '',
      phone: '',
      address: '',
      note: '',
      date: '',
      occasion: ''
    },
    buyer: {
      name: '',
      phone: ''
    },
    orderCode: '',
    qrUrl: '',
    desc: ''
  };

  // ------------------------------------------
  //  Bước 1 — Form đặt quà (checkout section)
  // ------------------------------------------
  const formOrder = $('#form-order');

  formOrder.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validateForm(formOrder)) return;

    state.order.recipient = $('#recipient').value.trim();
    state.order.phone = $('#phone').value.trim();
    state.order.address = $('#address').value.trim();
    state.order.note = $('#note').value.trim();
    state.order.date = $('#date').value.trim();
    state.order.occasion = $('#occasion').value.trim();

    // Chuyển thông tin sang modal thanh toán
    $('#buyer-name').value = state.order.recipient;
    $('#buyer-phone').value = state.order.phone;

    showPaymentStep('form');
    openModal(modal);
  });

  // ------------------------------------------
  //  Bước 2 — Thanh toán
  // ------------------------------------------
  const formPayment = $('#form-payment');
  const stepForm = $('#pay-step-form');
  const stepQr = $('#pay-step-qr');
  const stepSuccess = $('#pay-step-success');

  function showPaymentStep(step) {
    stepForm.hidden = step !== 'form';
    stepQr.hidden = step !== 'qr';
    stepSuccess.hidden = step !== 'success';
  }

  formPayment.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validateForm(formPayment)) return;

    state.buyer.name = $('#buyer-name').value.trim();
    state.buyer.phone = $('#buyer-phone').value.trim();

    if (!state.orderCode) state.orderCode = generateOrderCode();
    state.desc = buildTransferDescription(state.orderCode);
    state.qrUrl = buildQrUrl(PRODUCT.price, state.desc);

    $('#qr-image').src = state.qrUrl;
    $('#bank-name').textContent = CONFIG.bank;
    $('#bank-acc').textContent = CONFIG.acc;
    $('#bank-holder').textContent = CONFIG.holder;
    $('#bank-desc').textContent = state.desc;

    showPaymentStep('qr');
  });

  $('#btn-back-form').addEventListener('click', () => showPaymentStep('form'));

  // Sao chép
  document.addEventListener('click', async (e) => {
    const copyBtn = e.target.closest('[data-copy]');
    if (copyBtn) {
      e.preventDefault();
      const target = document.getElementById(copyBtn.getAttribute('data-copy'));
      if (target) await copyText(target.textContent.trim());
      return;
    }
    if (e.target.closest('#btn-copy-desc')) {
      e.preventDefault();
      await copyText(state.desc);
    }
  });

  async function copyText(text) {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      showToast('Đã sao chép: ' + text);
    } catch (err) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        showToast('Đã sao chép: ' + text);
      } catch (e2) {
        showToast('Không sao chép được, hãy chọn thủ công');
      }
      document.body.removeChild(ta);
    }
  }

  // ------------------------------------------
  //  Bước 3 — Đã chuyển khoản → gửi email
  // ------------------------------------------
  $('#btn-confirm-transfer').addEventListener('click', () => {
    const orderCode = state.orderCode || generateOrderCode();
    state.orderCode = orderCode;

    const recipient = state.order.recipient || state.buyer.name;

    $('#order-code').textContent = orderCode;
    $('#s-recipient').textContent = recipient;
    $('#s-date').textContent = estimatedDeliveryDate();

    showPaymentStep('success');

    sendOrderEmail({
      orderCode: orderCode,
      recipient: recipient,
      phone: state.order.phone || state.buyer.phone,
      address: state.order.address,
      note: state.order.note,
      date: state.order.date,
      occasion: state.order.occasion,
      amount: PRODUCT.price,
      desc: state.desc,
      buyerName: state.buyer.name,
      buyerPhone: state.buyer.phone
    });
  });

  // ------------------------------------------
  //  Gửi email xác nhận đơn hàng (mailto)
  // ------------------------------------------
  function sendOrderEmail(order) {
    const subject = '[MÙA] Xác nhận đơn hàng ' + order.orderCode;

    const rows = [
      ['Mã đơn hàng', order.orderCode],
      ['Sản phẩm', PRODUCT.name + ' × ' + PRODUCT.qty],
      ['Tổng thanh toán', formatVND(order.amount)],
      ['Phương thức', 'Chuyển khoản QR ngân hàng (VietQR)'],
      ['Người nhận', order.recipient || ''],
      ['Số điện thoại', order.phone || ''],
      ['Địa chỉ giao hàng', order.address || ''],
      ['Ngày nhận mong muốn', order.date || ''],
      ['Dịp gửi quà', order.occasion || ''],
      ['Ngày nhận dự kiến', estimatedDeliveryDate()],
      ['Người mua', order.buyerName || ''],
      ['Mã đơn chuyển khoản', order.desc || ''],
      ['Số tài khoản nhận', CONFIG.acc + ' (' + CONFIG.bank + ')']
    ];

    const body =
      'Chào ' + (order.buyerName || 'bạn') + ',\n\n' +
      'Cảm ơn bạn đã đặt quà tại MÙA. Dưới đây là thông tin đơn hàng:\n\n' +
      rows.map((r) => r[0] + ': ' + r[1]).join('\n') +
      '\n\nLời nhắn kèm quà:\n' + (order.note || '(không có)') +
      '\n\nChúng tôi sẽ giao hộp quà tận nơi trong 2–3 ngày làm việc.\n' +
      'Trân trọng,\nMÙA — Quà nhỏ. Thương thật nhiều.\n';

    const mailto =
      'mailto:' + CONFIG.email +
      '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(body);

    window.MUA.lastMailto = mailto;
    window.location.href = mailto;
  }

  // ------------------------------------------
  //  Header scroll state + active nav link
  // ------------------------------------------
  const nav = $('#nav');
  const navLinks = $$('.nav__link');
  const navTargets = navLinks
    .map((link) => $(link.getAttribute('href')))
    .filter(Boolean);

  const onScroll = () => {
    if (window.scrollY > 12) nav.classList.add('is-scrolled');
    else nav.classList.remove('is-scrolled');

    // Đánh dấu link đang active theo section đang hiện
    const probe = window.innerHeight * 0.35;
    let currentId = null;

    navTargets.forEach((section) => {
      if (section.getBoundingClientRect().top <= probe) {
        currentId = section.id;
      }
    });

    navLinks.forEach((link) => {
      link.classList.toggle(
        'nav__link--active',
        link.getAttribute('href') === '#' + currentId
      );
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ------------------------------------------
  //  Reveal on scroll
  // ------------------------------------------
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }
    );

    revealEls.forEach((el, i) => {
      el.style.transitionDelay = (i % 4) * 90 + 'ms';
      io.observe(el);
    });
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // ------------------------------------------
  //  Expose config
  // ------------------------------------------
  window.MUA = {
    config: CONFIG,
    product: PRODUCT,
    buildQrUrl: buildQrUrl
  };

  // ------------------------------------------
  //  Boot các module
  // ------------------------------------------
  initAnnounce();
  initSlider();
  initAccordions();
  initBuybar();

  loadConfig();
})();
