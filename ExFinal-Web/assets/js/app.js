/* ==========================================================================
   Interactive Brokers (IBKR) — Shared Interactive Engine
   Incluye: Modo Claro/Oscuro, Smart Scroll, Menú Móvil, Carrusel, Acordeón,
   Modal Informativo, Alertas/Toast, Contador setInterval, Tarjetas 3D,
   Curva SVG Matemática y Videos Financieros Generados en Tiempo Real.
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_THEME = 'ibkr_theme_mode';

  /* ------------------------------------------------------------------------
     1. Toast & Alertas
     ------------------------------------------------------------------------ */
  let toastTimer = null;

  window.notify = function (title, msg) {
    const toast = document.getElementById('ibkr-toast');
    if (!toast) return;
    const titleEl = document.getElementById('ibkr-toast-title');
    const msgEl = document.getElementById('ibkr-toast-msg');
    if (titleEl) titleEl.textContent = title;
    if (msgEl) msgEl.textContent = msg;

    toast.classList.remove('translate-y-24', 'opacity-0', 'pointer-events-none');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.add('translate-y-24', 'opacity-0', 'pointer-events-none');
    }, 3800);
  };

  function initAlerts() {
    document.querySelectorAll('[data-dismiss-alert]').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.closest('[role="alert"]');
        if (target) {
          target.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
          target.style.opacity = '0';
          target.style.transform = 'translateY(-6px)';
          setTimeout(() => target.remove(), 250);
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     2. Conmutador de Modo Oscuro / Claro
     ------------------------------------------------------------------------ */
  function applyTheme(mode) {
    const html = document.documentElement;
    if (mode === 'light') {
      html.classList.add('light');
      html.classList.remove('dark');
    } else {
      html.classList.remove('light');
      html.classList.add('dark');
    }
    document.querySelectorAll('[data-theme-label]').forEach(el => {
      el.textContent = mode === 'light' ? 'Modo Oscuro' : 'Modo Claro';
    });
    document.querySelectorAll('[data-theme-icon]').forEach(el => {
      el.textContent = mode === 'light' ? '🌙' : '☀️';
    });
  }

  function initThemeToggle() {
    const saved = localStorage.getItem(STORAGE_THEME) || 'dark';
    applyTheme(saved);

    document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
      btn.addEventListener('click', () => {
        const isLight = document.documentElement.classList.contains('light');
        const next = isLight ? 'dark' : 'light';
        localStorage.setItem(STORAGE_THEME, next);
        applyTheme(next);
        window.notify('Apariencia actualizada', next === 'light' ? 'Modo Claro Corporativo IBKR activado.' : 'Modo Oscuro Terminal Fintech activado.');
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. Smart Scroll Navbar + Menú Hamburguesa Móvil
     ------------------------------------------------------------------------ */
  function initNavbar() {
    const navbar = document.getElementById('main-navbar');
    const mobileBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');

    if (mobileBtn && mobileMenu) {
      mobileBtn.addEventListener('click', () => {
        const isHidden = mobileMenu.classList.toggle('hidden');
        mobileBtn.setAttribute('aria-expanded', String(!isHidden));
      });

      mobileMenu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
          mobileMenu.classList.add('hidden');
          mobileBtn.setAttribute('aria-expanded', 'false');
        });
      });
    }

    if (!navbar) return;
    let lastScrollY = window.scrollY;

    window.addEventListener('scroll', () => {
      const currentY = window.scrollY;
      const menuOpen = mobileMenu && !mobileMenu.classList.contains('hidden');

      if (currentY > 24) {
        navbar.classList.add('navbar-scrolled');
      } else {
        navbar.classList.remove('navbar-scrolled');
      }

      if (!menuOpen && currentY > 140 && currentY > lastScrollY + 8) {
        navbar.classList.add('navbar-hidden');
      } else if (currentY < lastScrollY - 4 || currentY <= 90) {
        navbar.classList.remove('navbar-hidden');
      }

      lastScrollY = currentY;
    }, { passive: true });
  }

  /* ------------------------------------------------------------------------
     4. Ventana Modal Global (Fichas de Activos e Información)
     ------------------------------------------------------------------------ */
  window.openIBKRModal = function (options) {
    const modal = document.getElementById('ibkr-modal');
    if (!modal) return;
    const badgeEl = document.getElementById('modal-badge');
    const titleEl = document.getElementById('modal-title');
    const bodyEl = document.getElementById('modal-body');

    if (badgeEl) badgeEl.textContent = options.badge || 'INTERACTIVE BROKERS';
    if (titleEl) titleEl.textContent = options.title || 'Detalle Informativo';
    if (bodyEl) bodyEl.innerHTML = options.html || '';

    modal.classList.remove('hidden');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  window.closeIBKRModal = function () {
    const modal = document.getElementById('ibkr-modal');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  function initModal() {
    const modal = document.getElementById('ibkr-modal');
    if (!modal) return;

    modal.querySelectorAll('[data-close-modal]').forEach(el => {
      el.addEventListener('click', window.closeIBKRModal);
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') window.closeIBKRModal();
    });
  }

  /* ------------------------------------------------------------------------
     5. Carrusel Interactivo (Inicio)
     ------------------------------------------------------------------------ */
  function initCarousel() {
    const carousel = document.getElementById('hero-carousel');
    if (!carousel) return;

    const slides = Array.from(carousel.querySelectorAll('.carousel-slide'));
    const dots = Array.from(carousel.querySelectorAll('[data-carousel-dot]'));
    const prevBtn = carousel.querySelector('[data-carousel-prev]');
    const nextBtn = carousel.querySelector('[data-carousel-next]');
    if (!slides.length) return;

    let current = 0;
    let timer = null;

    const showSlide = idx => {
      current = (idx + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle('active', i === current));
      dots.forEach((d, i) => {
        d.classList.toggle('bg-red-500', i === current);
        d.classList.toggle('w-7', i === current);
        d.classList.toggle('bg-white/40', i !== current);
        d.classList.toggle('w-2.5', i !== current);
      });
    };

    const startAuto = () => {
      clearInterval(timer);
      timer = setInterval(() => showSlide(current + 1), 5200);
    };

    if (prevBtn) prevBtn.addEventListener('click', () => { showSlide(current - 1); startAuto(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { showSlide(current + 1); startAuto(); });
    dots.forEach((dot, i) => dot.addEventListener('click', () => { showSlide(i); startAuto(); }));

    carousel.addEventListener('mouseenter', () => clearInterval(timer));
    carousel.addEventListener('mouseleave', startAuto);

    showSlide(0);
    startAuto();
  }

  /* ------------------------------------------------------------------------
     6. Acordeón Interactivo
     ------------------------------------------------------------------------ */
  function initAccordions() {
    document.querySelectorAll('.accordion-trigger').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.accordion-item');
        if (!item) return;
        const container = item.closest('[data-accordion-group]');
        const isOpen = item.classList.contains('open');

        if (container) {
          container.querySelectorAll('.accordion-item').forEach(other => {
            other.classList.remove('open');
            const otherBtn = other.querySelector('.accordion-trigger');
            if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
          });
        }

        if (!isOpen) {
          item.classList.add('open');
          btn.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. Contador Reactivo en Tiempo Real (setInterval)
     ------------------------------------------------------------------------ */
  function initReactiveCounters() {
    const ordersEl = document.getElementById('live-orders-counter');
    const spxEl = document.getElementById('live-spx-price');
    const qqqEl = document.getElementById('live-qqq-price');
    const ibkrEl = document.getElementById('live-ibkr-price');
    const clockEl = document.getElementById('live-market-clock');

    let orders = 2841920;
    let spx = 5984.45;
    let qqq = 514.82;
    let ibkr = 176.40;

    setInterval(() => {
      orders += Math.floor(Math.random() * 48) + 19;
      spx += (Math.random() - 0.46) * 1.15;
      qqq += (Math.random() - 0.45) * 0.38;
      ibkr += (Math.random() - 0.45) * 0.14;

      if (ordersEl) ordersEl.textContent = orders.toLocaleString('es-ES');
      if (spxEl) spxEl.textContent = spx.toFixed(2);
      if (qqqEl) qqqEl.textContent = `$${qqq.toFixed(2)}`;
      if (ibkrEl) ibkrEl.textContent = `$${ibkr.toFixed(2)}`;
      if (clockEl) {
        const now = new Date();
        clockEl.textContent = now.toLocaleTimeString('es-ES', { hour12: false });
      }

      document.querySelectorAll('[data-live-ticker]').forEach(el => {
        const base = parseFloat(el.dataset.base || '100');
        const drift = (Math.random() - 0.46) * (base * 0.0012);
        const currentVal = parseFloat(el.dataset.current || String(base)) + drift;
        el.dataset.current = currentVal.toFixed(2);
        el.textContent = `$${currentVal.toFixed(2)}`;
      });
    }, 1000);
  }

  /* ------------------------------------------------------------------------
     8. Tarjetas 3D Holográficas (.holo-card)
     ------------------------------------------------------------------------ */
  function initHoloCards() {
    const cards = document.querySelectorAll('.holo-card');
    if (!cards.length) return;

    cards.forEach(card => {
      const glare = card.querySelector('.holo-glare');

      const applyTilt = (clientX, clientY) => {
        const rect = card.getBoundingClientRect();
        const x = clientX - rect.left;
        const y = clientY - rect.top;
        const percentX = Math.max(0, Math.min(1, x / rect.width));
        const percentY = Math.max(0, Math.min(1, y / rect.height));
        const rotY = (percentX - 0.5) * 24;
        const rotX = (percentY - 0.5) * -24;

        card.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale3d(1.03, 1.03, 1.03)`;
        if (glare) {
          glare.style.opacity = '1';
          glare.style.background = `radial-gradient(circle at ${(percentX * 100).toFixed(1)}% ${(percentY * 100).toFixed(1)}%, rgba(255,255,255,0.38), rgba(255,255,255,0.08) 42%, transparent 72%)`;
        }
      };

      const resetTilt = () => {
        card.style.transform = 'rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
        if (glare) glare.style.opacity = '0';
      };

      card.addEventListener('mousemove', e => applyTilt(e.clientX, e.clientY));
      card.addEventListener('mouseleave', resetTilt);
      card.addEventListener('touchmove', e => {
        if (e.touches && e.touches[0]) {
          applyTilt(e.touches[0].clientX, e.touches[0].clientY);
        }
      }, { passive: true });
      card.addEventListener('touchend', resetTilt);
    });
  }

  /* ------------------------------------------------------------------------
     9. Diagrama de Barras en SVG (Servicios: Valor Mensual de Acciones y Tasas)
     ------------------------------------------------------------------------ */
  function initSvgBarChart() {
    const chart = document.getElementById('svg-bar-chart');
    const gridGroup = document.getElementById('svg-bar-grid');
    const barGroup = document.getElementById('svg-bar-group');
    if (!chart || !gridGroup || !barGroup) return;

    const datasets = {
      sp500: {
        name: 'S&P 500 (SPX / SPY)',
        status: 'Tendencia Alcista Semestral',
        level: '5,984.45 pts',
        change: '+9.60% acumulado (6M)',
        fill: 'url(#barGradUp)',
        unitSuffix: ' pts',
        unitPrefix: '',
        minScale: 5200,
        maxScale: 6100,
        summary: 'En los últimos 6 meses, el S&P 500 pasó de 5,460.48 a 5,984.45 puntos (+9.60%), respaldado por utilidades sólidas en tecnología, banca e industria.',
        bars: [
          { month: 'Jun', full: 'Junio', value: 5460.48, pct: '+3.47%' },
          { month: 'Jul', full: 'Julio', value: 5522.30, pct: '+1.13%' },
          { month: 'Ago', full: 'Agosto', value: 5648.40, pct: '+2.28%' },
          { month: 'Sep', full: 'Septiembre', value: 5762.48, pct: '+2.02%' },
          { month: 'Oct', full: 'Octubre', value: 5815.20, pct: '+0.91%' },
          { month: 'Nov', full: 'Noviembre', value: 5984.45, pct: '+2.91%' }
        ]
      },
      qqq: {
        name: 'Nasdaq-100 (QQQ)',
        status: 'Líder Tecnológico & IA',
        level: '$514.82 USD',
        change: '+7.46% acumulado (6M)',
        fill: 'url(#barGradCyan)',
        unitSuffix: '',
        unitPrefix: '$',
        minScale: 450,
        maxScale: 530,
        summary: 'El ETF QQQ avanzó de $479.10 a $514.82 en los últimos 6 meses. Tras una breve toma de ganancias en julio (-2.21%), retomó el impulso impulsado por IA y semiconductores.',
        bars: [
          { month: 'Jun', full: 'Junio', value: 479.10, pct: '+6.18%' },
          { month: 'Jul', full: 'Julio', value: 468.50, pct: '-2.21%' },
          { month: 'Ago', full: 'Agosto', value: 476.20, pct: '+1.64%' },
          { month: 'Sep', full: 'Septiembre', value: 488.00, pct: '+2.48%' },
          { month: 'Oct', full: 'Octubre', value: 499.15, pct: '+2.28%' },
          { month: 'Nov', full: 'Noviembre', value: 514.82, pct: '+3.14%' }
        ]
      },
      ibkr: {
        name: 'Interactive Brokers (NASDAQ: IBKR)',
        status: 'Máximos Históricos S&P 500',
        level: '$176.40 USD',
        change: '+43.88% acumulado (6M)',
        fill: 'url(#barGradRed)',
        unitSuffix: '',
        unitPrefix: '$',
        minScale: 100,
        maxScale: 185,
        summary: 'Las acciones de IBKR escalaron de $122.60 a $176.40 USD en seis meses (+43.88%), impulsadas por crecimiento récord en cuentas activas globales y volumen de órdenes.',
        bars: [
          { month: 'Jun', full: 'Junio', value: 122.60, pct: '+4.25%' },
          { month: 'Jul', full: 'Julio', value: 129.40, pct: '+5.55%' },
          { month: 'Ago', full: 'Agosto', value: 138.90, pct: '+7.34%' },
          { month: 'Sep', full: 'Septiembre', value: 149.20, pct: '+7.42%' },
          { month: 'Oct', full: 'Octubre', value: 164.10, pct: '+9.99%' },
          { month: 'Nov', full: 'Noviembre', value: 176.40, pct: '+7.50%' }
        ]
      },
      rates: {
        name: 'Tasas Fed / IBKR Cash Yield',
        status: 'Rendimiento en Efectivo USD',
        level: '4.83% APY',
        change: '-0.50% ajuste gradual (6M)',
        fill: 'url(#barGradAmber)',
        unitSuffix: '%',
        unitPrefix: '',
        minScale: 4.4,
        maxScale: 5.5,
        summary: 'Mientras las tasas de referencia descendieron gradualmente de 5.33% a 4.83% APY en los últimos meses, la renta variable (S&P 500 y QQQ) aceleró sus ganancias.',
        bars: [
          { month: 'Jun', full: 'Junio', value: 5.33, pct: '0.00%' },
          { month: 'Jul', full: 'Julio', value: 5.33, pct: '0.00%' },
          { month: 'Ago', full: 'Agosto', value: 5.20, pct: '-0.13%' },
          { month: 'Sep', full: 'Septiembre', value: 5.00, pct: '-0.20%' },
          { month: 'Oct', full: 'Octubre', value: 4.83, pct: '-0.17%' },
          { month: 'Nov', full: 'Noviembre', value: 4.83, pct: '0.00%' }
        ]
      }
    };

    const nameEl = document.getElementById('bar-active-name');
    const statusEl = document.getElementById('bar-active-status');
    const levelEl = document.getElementById('bar-active-level');
    const changeEl = document.getElementById('bar-active-change');
    const summaryEl = document.getElementById('bar-active-summary');
    const detailEl = document.getElementById('bar-month-detail');
    const avgLine = document.getElementById('svg-bar-avg-line');
    const growthSlider = document.getElementById('bar-growth-slider');
    const pulseSlider = document.getElementById('bar-pulse-slider');
    const growthReadout = document.getElementById('bar-growth-readout');
    const pulseReadout = document.getElementById('bar-pulse-readout');
    const liveToggleBtn = document.getElementById('bar-live-toggle');

    let currentKey = 'sp500';
    let growthPct = 0;
    let pulseFactor = 1;
    let isLive = true;
    let phase = 0;
    let selectedMonthIdx = 5;
    let barNodes = [];

    const formatVal = (ds, v) => {
      const formatted = v >= 1000 ? v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : v.toFixed(2);
      return `${ds.unitPrefix}${formatted}${ds.unitSuffix}`;
    };

    const getAdjustedValue = (ds, item, idx, waveOffset = 0) => {
      // Aplica el slider de proyección progresiva + pulso en vivo opcional
      const progressFactor = (idx + 1) / ds.bars.length;
      const projected = item.value * (1 + (growthPct / 100) * progressFactor);
      const amplitude = (ds.maxScale - ds.minScale) * 0.04 * pulseFactor;
      return projected + waveOffset * amplitude;
    };

    const updateDetailText = (ds, item, val) => {
      if (!detailEl) return;
      const baseFirst = ds.bars[0].value;
      const gainPct = (((val - baseFirst) / baseFirst) * 100).toFixed(2);
      const sign = parseFloat(gainPct) >= 0 ? '+' : '';
      detailEl.textContent = `${item.full}: ${formatVal(ds, val)} (${item.pct} mes | ${sign}${gainPct}% vs Jun)`;
    };

    const buildStaticAndBars = key => {
      currentKey = key;
      const ds = datasets[key];
      if (!ds) return;

      if (nameEl) nameEl.textContent = ds.name;
      if (statusEl) statusEl.textContent = ds.status;
      if (summaryEl) summaryEl.textContent = ds.summary;

      document.querySelectorAll('[data-bar-preset]').forEach(btn => {
        const active = btn.dataset.barPreset === key;
        btn.classList.toggle('ring-2', active);
        btn.classList.toggle('ring-red-500', active);
      });

      const chartTop = 28;
      const chartBottom = 262;
      const chartHeight = chartBottom - chartTop;
      const leftPad = 62;
      const rightPad = 20;
      const usableW = 600 - leftPad - rightPad;

      // Líneas guía horizontales y eje Y
      gridGroup.innerHTML = '';
      for (let i = 0; i <= 4; i++) {
        const ratio = i / 4;
        const y = chartBottom - ratio * chartHeight;
        const val = ds.minScale + ratio * (ds.maxScale - ds.minScale);

        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', String(leftPad));
        line.setAttribute('x2', String(600 - rightPad));
        line.setAttribute('y1', y.toFixed(1));
        line.setAttribute('y2', y.toFixed(1));
        line.setAttribute('stroke', i === 0 ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.07)');
        if (i > 0) line.setAttribute('stroke-dasharray', '4 4');
        gridGroup.appendChild(line);

        const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        label.setAttribute('x', String(leftPad - 8));
        label.setAttribute('y', String(y + 4));
        label.setAttribute('text-anchor', 'end');
        label.setAttribute('fill', '#94a3b8');
        label.setAttribute('font-size', '11');
        label.setAttribute('font-family', 'JetBrains Mono, monospace');
        label.textContent = `${ds.unitPrefix}${val >= 1000 ? Math.round(val).toLocaleString('en-US') : val.toFixed(1)}${ds.unitSuffix}`;
        gridGroup.appendChild(label);
      }

      barGroup.innerHTML = '';
      barNodes = [];
      const count = ds.bars.length;
      const slotW = usableW / count;
      const barW = Math.min(54, slotW * 0.58);

      ds.bars.forEach((item, idx) => {
        const x = leftPad + idx * slotW + (slotW - barW) / 2;
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.style.cursor = 'pointer';

        const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        rect.setAttribute('x', x.toFixed(1));
        rect.setAttribute('y', String(chartBottom));
        rect.setAttribute('width', barW.toFixed(1));
        rect.setAttribute('height', '0');
        rect.setAttribute('rx', '8');
        rect.setAttribute('fill', item.pct.startsWith('-') && key !== 'rates' ? 'url(#barGradRed)' : ds.fill);

        const valText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        valText.setAttribute('x', (x + barW / 2).toFixed(1));
        valText.setAttribute('y', String(chartBottom - 8));
        valText.setAttribute('text-anchor', 'middle');
        valText.setAttribute('fill', '#f8fafc');
        valText.setAttribute('font-size', '11');
        valText.setAttribute('font-weight', '700');
        valText.setAttribute('font-family', 'JetBrains Mono, monospace');

        const monthText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        monthText.setAttribute('x', (x + barW / 2).toFixed(1));
        monthText.setAttribute('y', String(chartBottom + 20));
        monthText.setAttribute('text-anchor', 'middle');
        monthText.setAttribute('fill', '#cbd5e1');
        monthText.setAttribute('font-size', '12');
        monthText.setAttribute('font-weight', '700');
        monthText.setAttribute('font-family', 'Inter, sans-serif');
        monthText.textContent = item.month;

        const pctText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        pctText.setAttribute('x', (x + barW / 2).toFixed(1));
        pctText.setAttribute('y', String(chartBottom + 36));
        pctText.setAttribute('text-anchor', 'middle');
        pctText.setAttribute('fill', item.pct.startsWith('-') ? '#f87171' : '#34d399');
        pctText.setAttribute('font-size', '10');
        pctText.setAttribute('font-family', 'JetBrains Mono, monospace');
        pctText.textContent = item.pct;

        g.addEventListener('mouseenter', () => {
          selectedMonthIdx = idx;
          rect.setAttribute('stroke', '#ffffff');
          rect.setAttribute('stroke-width', '2');
        });
        g.addEventListener('mouseleave', () => {
          rect.removeAttribute('stroke');
          rect.removeAttribute('stroke-width');
        });
        g.addEventListener('click', () => {
          selectedMonthIdx = idx;
        });

        g.appendChild(rect);
        g.appendChild(valText);
        g.appendChild(monthText);
        g.appendChild(pctText);
        barGroup.appendChild(g);
        barNodes.push({ item, idx, rect, valText });
      });
    };

    function animateBars() {
      const ds = datasets[currentKey];
      if (ds && barNodes.length) {
        const chartTop = 28;
        const chartBottom = 262;
        const chartHeight = chartBottom - chartTop;
        let sumVals = 0;

        barNodes.forEach(node => {
          const waveOffset = isLive ? Math.sin(phase + node.idx * 0.85) : 0;
          const liveVal = getAdjustedValue(ds, node.item, node.idx, waveOffset);
          sumVals += liveVal;

          const norm = Math.max(0.06, Math.min(1.06, (liveVal - ds.minScale) / (ds.maxScale - ds.minScale)));
          const barH = Math.min(chartHeight + 8, norm * chartHeight);
          const barY = chartBottom - barH;

          node.rect.setAttribute('y', barY.toFixed(1));
          node.rect.setAttribute('height', barH.toFixed(1));
          node.valText.setAttribute('y', Math.max(14, barY - 8).toFixed(1));
          node.valText.textContent = formatVal(ds, liveVal);

          if (node.idx === selectedMonthIdx) {
            updateDetailText(ds, node.item, liveVal);
          }
          if (node.idx === barNodes.length - 1) {
            if (levelEl) levelEl.textContent = formatVal(ds, liveVal);
            const firstVal = ds.bars[0].value;
            const totalPct = (((liveVal - firstVal) / firstVal) * 100).toFixed(2);
            const sign = parseFloat(totalPct) >= 0 ? '+' : '';
            if (changeEl) changeEl.textContent = `${sign}${totalPct}% acumulado (6M)`;
          }
        });

        if (avgLine) {
          const avgVal = sumVals / barNodes.length;
          const avgNorm = Math.max(0.06, Math.min(1, (avgVal - ds.minScale) / (ds.maxScale - ds.minScale)));
          const avgY = chartBottom - avgNorm * chartHeight;
          avgLine.setAttribute('y1', avgY.toFixed(1));
          avgLine.setAttribute('y2', avgY.toFixed(1));
        }

        if (isLive) phase += 0.045;
      }
      requestAnimationFrame(animateBars);
    }

    document.querySelectorAll('[data-bar-preset]').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedMonthIdx = 5;
        buildStaticAndBars(btn.dataset.barPreset);
      });
    });

    if (growthSlider) {
      growthSlider.addEventListener('input', e => {
        growthPct = parseFloat(e.target.value);
        if (growthReadout) {
          growthReadout.textContent = `${growthPct > 0 ? '+' : ''}${growthPct}%`;
          growthReadout.className = `font-bold ${growthPct < 0 ? 'text-red-400' : 'text-emerald-400'}`;
        }
      });
    }

    if (pulseSlider) {
      pulseSlider.addEventListener('input', e => {
        pulseFactor = parseFloat(e.target.value);
        if (pulseReadout) pulseReadout.textContent = `${pulseFactor.toFixed(1)}x`;
      });
    }

    if (liveToggleBtn) {
      liveToggleBtn.addEventListener('click', () => {
        isLive = !isLive;
        liveToggleBtn.textContent = isLive ? '● En Vivo' : '❚❚ Pausado';
        liveToggleBtn.className = isLive
          ? 'px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/30 font-bold transition'
          : 'px-2.5 py-1 rounded-lg bg-slate-700/60 text-slate-300 border border-white/15 hover:bg-slate-700 font-bold transition';
      });
    }

    buildStaticAndBars('sp500');
    requestAnimationFrame(animateBars);
  }

  /* ------------------------------------------------------------------------
     10. Generador de Videos Financieros Reales (<video> vía Canvas Stream)
     ------------------------------------------------------------------------ */
  function initFinancialVideos() {
    const videos = document.querySelectorAll('video[data-ibkr-video]');
    if (!videos.length) return;

    videos.forEach((videoEl, idx) => {
      const mode = videoEl.dataset.ibkrVideo || 'sp500';
      const title = videoEl.dataset.videoTitle || 'IBKR Market Terminal';
      const canvas = document.createElement('canvas');
      canvas.width = 960;
      canvas.height = 540;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      let tick = idx * 40;
      const points = Array.from({ length: 34 }, (_, i) => 270 + Math.sin(i * 0.45 + idx) * 65);

      const drawFrame = () => {
        tick += 1;
        const grad = ctx.createLinearGradient(0, 0, 960, 540);
        grad.addColorStop(0, '#070b14');
        grad.addColorStop(1, '#111827');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 960, 540);

        ctx.strokeStyle = 'rgba(255,255,255,0.05)';
        ctx.lineWidth = 1;
        for (let gx = 0; gx < 960; gx += 48) {
          ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, 540); ctx.stroke();
        }
        for (let gy = 0; gy < 540; gy += 48) {
          ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(960, gy); ctx.stroke();
        }

        ctx.fillStyle = '#d81e05';
        ctx.fillRect(42, 38, 12, 34);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 26px Inter, sans-serif';
        ctx.fillText(title, 68, 63);

        ctx.fillStyle = '#94a3b8';
        ctx.font = '15px monospace';
        ctx.fillText(`IBKR SMARTROUTING STREAM • ${mode.toUpperCase()} • LIVE TELEMETRY`, 68, 88);

        if (tick % 6 === 0) {
          const last = points[points.length - 1];
          const next = Math.max(135, Math.min(420, last + (Math.sin(tick * 0.12) * 18) + (Math.random() - 0.48) * 24));
          points.shift();
          points.push(next);
        }

        points.forEach((py, i) => {
          const x = 52 + i * 26;
          const isUp = i === 0 || py <= points[i - 1];
          ctx.fillStyle = isUp ? 'rgba(16, 185, 129, 0.35)' : 'rgba(239, 68, 68, 0.35)';
          const barH = 460 - py;
          ctx.fillRect(x - 6, py, 12, Math.max(16, barH * 0.42));

          ctx.fillStyle = isUp ? '#10b981' : '#ef4444';
          ctx.fillRect(x - 4, py - 12, 8, 24);
        });

        ctx.beginPath();
        points.forEach((py, i) => {
          const x = 52 + i * 26;
          if (i === 0) ctx.moveTo(x, py);
          else ctx.lineTo(x, py);
        });
        ctx.strokeStyle = mode === 'qqq' ? '#06b6d4' : mode === 'rates' ? '#f59e0b' : '#ef4444';
        ctx.lineWidth = 3.5;
        ctx.stroke();

        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.fillRect(42, 456, 876, 52);
        ctx.strokeStyle = 'rgba(255,255,255,0.12)';
        ctx.strokeRect(42, 456, 876, 52);

        ctx.fillStyle = '#e2e8f0';
        ctx.font = 'bold 16px monospace';
        const val = (mode === 'qqq' ? 514.8 : mode === 'rates' ? 4.83 : 5984.4) + Math.sin(tick * 0.04) * 1.8;
        ctx.fillText(`SPX: 5,984.45 (+1.42%)   |   QQQ: $514.82 (+2.18%)   |   FEED: ${val.toFixed(2)}   |   T+0ms`, 64, 488);
      };

      drawFrame();
      const interval = setInterval(drawFrame, 33);

      if (typeof canvas.captureStream === 'function') {
        try {
          const stream = canvas.captureStream(30);
          videoEl.srcObject = stream;
          videoEl.play().catch(() => {});
        } catch (_) {
          clearInterval(interval);
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     11. Filtros de Acciones y Noticias + Salto directo a Noticias
     ------------------------------------------------------------------------ */
  function initCatalogAndNews() {
    document.querySelectorAll('[data-asset-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.assetFilter;
        document.querySelectorAll('[data-asset-filter]').forEach(b => {
          b.classList.toggle('btn-ibkr', b === btn);
          b.classList.toggle('ibkr-surface-2', b !== btn);
        });
        document.querySelectorAll('[data-asset-card]').forEach(card => {
          const cat = card.dataset.assetCard;
          card.classList.toggle('hidden', filter !== 'all' && cat !== filter);
        });
      });
    });

    document.querySelectorAll('[data-news-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.newsFilter;
        document.querySelectorAll('[data-news-filter]').forEach(b => {
          b.classList.toggle('btn-ibkr', b === btn);
          b.classList.toggle('ibkr-surface-2', b !== btn);
        });
        document.querySelectorAll('[data-news-article]').forEach(art => {
          const cat = art.dataset.newsArticle;
          art.classList.toggle('hidden', filter !== 'all' && cat !== filter);
        });
      });
    });

    document.querySelectorAll('[data-asset-detail]').forEach(btn => {
      btn.addEventListener('click', () => {
        const ticker = btn.dataset.ticker || 'IBKR';
        const name = btn.dataset.name || 'Activo Global';
        const price = btn.dataset.price || '$100.00';
        const fee = btn.dataset.fee || '$0.005 / acción';
        const exchange = btn.dataset.exchange || 'NASDAQ / SMART';
        const desc = btn.dataset.desc || '';

        window.openIBKRModal({
          badge: `FICHA DE MERCADO • ${exchange}`,
          title: `${ticker} — ${name}`,
          html: `
            <div class="grid grid-cols-2 gap-3 mb-4">
              <div class="p-3 rounded-xl ibkr-surface-2">
                <span class="text-[11px] font-mono-tech ibkr-text-muted block">Cotización referencial</span>
                <span class="text-lg font-extrabold ibkr-text-primary font-mono-tech">${price}</span>
              </div>
              <div class="p-3 rounded-xl ibkr-surface-2">
                <span class="text-[11px] font-mono-tech ibkr-text-muted block">Comisión IBKR Pro</span>
                <span class="text-lg font-extrabold text-emerald-400 font-mono-tech">${fee}</span>
              </div>
            </div>
            <p class="text-sm ibkr-text-secondary leading-relaxed mb-5">${desc}</p>
            <div class="flex flex-col sm:flex-row gap-2.5">
              <a href="noticias.html" class="btn-ibkr flex-1 py-2.5 px-4 rounded-xl font-bold text-xs uppercase tracking-wider text-center">Ver noticias relacionadas</a>
              <a href="https://wa.me/59169710419?text=Hola,%20quisiera%20consultar%20sobre%20operar%20${encodeURIComponent(ticker)}%20en%20Interactive%20Brokers." target="_blank" rel="noopener" class="py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider text-center transition">Consultar por WhatsApp</a>
            </div>
          `
        });
      });
    });

    if (window.location.hash && window.location.hash.startsWith('#noticia-')) {
      const target = document.querySelector(window.location.hash);
      if (target) {
        target.classList.add('news-target-highlight');
      }
    }
  }

  /* ------------------------------------------------------------------------
     12. Validación de Formulario de Contacto con Alertas Dinámicas
     ------------------------------------------------------------------------ */
  function initContactForm() {
    const form = document.getElementById('ibkr-contact-form');
    const alertBox = document.getElementById('contact-form-alert');
    if (!form || !alertBox) return;

    const showAlert = (isSuccess, text) => {
      alertBox.className = isSuccess
        ? 'mb-4 rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold border border-emerald-500/45 bg-emerald-500/15 ibkr-text-primary'
        : 'mb-4 rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold border border-red-500/45 bg-red-500/15 ibkr-text-primary';
      alertBox.textContent = text;
    };

    form.addEventListener('submit', e => {
      e.preventDefault();
      const name = (document.getElementById('contact-name')?.value || '').trim();
      const email = (document.getElementById('contact-email')?.value || '').trim();
      const topic = (document.getElementById('contact-topic')?.value || '').trim();
      const message = (document.getElementById('contact-message')?.value || '').trim();

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (name.length < 3) {
        showAlert(false, '⚠️ Ingresa tu nombre completo (mínimo 3 caracteres).');
        window.notify('Formulario incompleto', 'Verifica el campo de nombre completo.');
        return;
      }
      if (!emailRegex.test(email)) {
        showAlert(false, '⚠️ Ingresa un correo electrónico válido (ej. usuario@dominio.com).');
        window.notify('Correo inválido', 'Revisa el formato de tu correo electrónico.');
        return;
      }
      if (!topic) {
        showAlert(false, '⚠️ Selecciona un tema de consulta antes de enviar.');
        window.notify('Tema requerido', 'Elige el motivo de tu consulta.');
        return;
      }
      if (message.length < 10) {
        showAlert(false, '⚠️ Escribe un mensaje más detallado (mínimo 10 caracteres).');
        window.notify('Mensaje muy corto', 'Describe brevemente tu consulta.');
        return;
      }

      showAlert(true, `✅ ¡Gracias, ${name}! Tu consulta sobre "${topic}" fue validada y registrada correctamente. Un asesor responderá a ${email}.`);
      window.notify('Consulta enviada', 'Tu solicitud fue validada y recibida con éxito.');
      form.reset();
    });
  }

  /* ------------------------------------------------------------------------
     Inicialización Global
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    initNavbar();
    initAlerts();
    initModal();
    initCarousel();
    initAccordions();
    initReactiveCounters();
    initHoloCards();
    initSvgBarChart();
    initFinancialVideos();
    initCatalogAndNews();
    initContactForm();
  });
})();
