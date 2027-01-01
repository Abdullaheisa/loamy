// LOAMY — Main interactive controller (no external libraries)

(() => {
  const { GARMENTS, LOOKS, TOTE_BOX, WOOD_HANGER_BOX, CLIP_HANGER_BOX } = window.LOAMY_DATA;
  const LOADER = window.LOAMY_LOADER;

  // ---------- Math & Easing ----------
  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function cubicBezier(p1x, p1y, p2x, p2y) {
    const cx = 3 * p1x;
    const bx = 3 * (p2x - p1x) - cx;
    const ax = 1 - cx - bx;
    const cy = 3 * p1y;
    const by = 3 * (p2y - p1y) - cy;
    const ay = 1 - cy - by;

    function sampleX(t) { return ((ax * t + bx) * t + cx) * t; }
    function sampleY(t) { return ((ay * t + by) * t + cy) * t; }
    function sampleDX(t) { return (3 * ax * t + 2 * bx) * t + cx; }

    return (x) => {
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      let t = x;
      for (let i = 0; i < 6; i++) {
        const dx = sampleDX(t);
        if (Math.abs(dx) < 1e-6) break;
        const err = sampleX(t) - x;
        t = clamp(t - err / dx, 0, 1);
      }
      return sampleY(t);
    };
  }

  const easeTakeDown = cubicBezier(0.36, 0, 0.1, 1);
  const easeToteRise = cubicBezier(0.32, 0.06, 0.3, 1.09);
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const easeInOutQuad = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

  function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  function animate(durationMs, onFrame, easeFn) {
    return new Promise(resolve => {
      const start = performance.now();
      function step(now) {
        const raw = clamp((now - start) / durationMs, 0, 1);
        const t = easeFn ? easeFn(raw) : raw;
        onFrame(t, raw);
        if (raw < 1) {
          requestAnimationFrame(step);
        } else {
          resolve();
        }
      }
      requestAnimationFrame(step);
    });
  }

  // ---------- Dimensions ----------
  function getU() {
    const h = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    return Math.min(window.innerWidth / 1440, h / 900);
  }

  function getAspect(box) {
    return (box[2] - box[0]) / Math.max(1, box[3] - box[1]);
  }

  // ---------- Global State ----------
  let toteCount = 4;
  let focusedId = null;
  let isTransitioningFocus = false;
  let isShowingBack = false;
  let isFlipping = false;
  let entranceStarted = false;

  const selectedSizes = new Map();
  GARMENTS.forEach(g => selectedSizes.set(g.id, g.selectedSize));

  // ---------- DOM Refs ----------
  const navbar = document.getElementById('navbar');
  const brandLink = document.getElementById('brand-link');
  const toteBadge = document.getElementById('tote-badge');
  const toteTrigger = document.getElementById('tote-trigger');
  const menuBtn = document.getElementById('menu-btn');
  const menuPanel = document.getElementById('menu-panel');

  const shedSection = document.getElementById('the-shed');
  const shedRailViewport = document.getElementById('shed-rail-viewport');
  const shedRailTrack = document.getElementById('shed-rail-track');
  const shedFocusStage = document.getElementById('shed-focus-stage');
  const hangBackBtn = document.getElementById('hang-back-btn');
  const detailsCol = document.getElementById('details-col');
  const detailCat = document.getElementById('detail-cat');
  const detailName = document.getElementById('detail-name');
  const detailMaterial = document.getElementById('detail-material');
  const detailPrice = document.getElementById('detail-price');
  const detailText = document.getElementById('detail-text');
  const detailComp = document.getElementById('detail-comp');
  const detailSizes = document.getElementById('detail-sizes');
  const detailAddBtn = document.getElementById('detail-add-btn');
  const detailFlipBtn = document.getElementById('detail-flip-btn');
  const shedToteLayer = document.getElementById('shed-tote-layer');

  const looksSection = document.getElementById('the-looks');
  const looksStage = document.getElementById('looks-stage');
  const modelShadows = document.getElementById('model-shadows');
  const modelsTrack = document.getElementById('models-track');
  const lookPrevBtn = document.getElementById('look-prev-btn');
  const lookNextBtn = document.getElementById('look-next-btn');
  const lookCounter = document.getElementById('look-counter');
  const lookFlipBtn = document.getElementById('look-flip-btn');
  const looksToteLayer = document.getElementById('looks-tote-layer');
  const looksSubtitle = document.getElementById('looks-subtitle');
  const looksPieces = document.getElementById('looks-pieces');
  const looksRailWrap = document.getElementById('looks-rail-wrap');
  const looksRailTrack = document.getElementById('looks-rail-track');

  const flyLayer = document.getElementById('fly-layer');
  const cursorLabel = document.getElementById('cursor-label');

  // ---------- Cursor Label ----------
  let cursorText = '';
  let cursorX = 0;
  let cursorY = 0;
  let hasPointerMoved = false;

  function setCursorLabel(text) {
    cursorText = text;
    if (!text || !hasPointerMoved || window.innerWidth <= 900) {
      cursorLabel.classList.remove('is-visible');
      return;
    }
    cursorLabel.textContent = text;
    cursorLabel.classList.add('is-visible');
  }

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    hasPointerMoved = true;
    cursorX = e.clientX;
    cursorY = e.clientY;
    cursorLabel.style.left = cursorX + 'px';
    cursorLabel.style.top = cursorY + 'px';
    if (cursorText) cursorLabel.classList.add('is-visible');
  }, { passive: true });

  document.addEventListener('pointerleave', () => {
    cursorLabel.classList.remove('is-visible');
  });

  // ---------- Navbar Menu ----------
  function closeMenu() {
    menuBtn.classList.remove('is-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuPanel.classList.remove('is-open');
    menuPanel.setAttribute('aria-hidden', 'true');
  }

  menuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = menuPanel.classList.toggle('is-open');
    menuBtn.classList.toggle('is-open', isOpen);
    menuBtn.setAttribute('aria-expanded', String(isOpen));
    menuPanel.setAttribute('aria-hidden', String(!isOpen));
  });

  document.addEventListener('click', (e) => {
    if (!navbar.contains(e.target)) closeMenu();
  });

  menuPanel.querySelectorAll('.menu-link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      closeMenu();
      const target = document.querySelector(link.dataset.scroll);
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
  });

  brandLink.addEventListener('click', (e) => {
    e.preventDefault();
    closeMenu();
    if (focusedId !== null) hangItBack();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  toteTrigger.addEventListener('click', () => {
    toteBadge.classList.remove('is-pop');
    void toteBadge.offsetWidth;
    toteBadge.classList.add('is-pop');
  });

  // ---------- Pendulum Helper ----------
  const MAX_ANGLE_RAD = (11 * Math.PI) / 180;
  function stepPendulum(item, railPushAccel, dt) {
    const k = 68;
    const damp = 7.2;
    item.vel += (-k * item.angle - damp * item.vel + railPushAccel) * dt;
    item.angle += item.vel * dt;
    if (item.angle > MAX_ANGLE_RAD) {
      item.angle = MAX_ANGLE_RAD;
      item.vel *= -0.25;
    } else if (item.angle < -MAX_ANGLE_RAD) {
      item.angle = -MAX_ANGLE_RAD;
      item.vel *= -0.25;
    }
    const active = Math.abs(item.angle) > 0.0008 || Math.abs(item.vel) > 0.005 || Math.abs(railPushAccel) > 0.008;
    if (!active) {
      item.angle = 0;
      item.vel = 0;
    }
    item.el.style.transform = `rotate(${(item.angle * 180) / Math.PI}deg)`;
    return active;
  }

  // ---------- THE SHED: Garment Slots & Physics ----------
  const shedSlots = []; // { g, el, bodyWrap, hangerEl, canvas, w, h, x, angle, vel, lastPointerX }
  let railX = 0;
  let railTargetX = 0;
  let railVel = 0;
  let railMinX = 0;
  let isDraggingRail = false;
  let dragStartX = 0;
  let dragStartRailX = 0;
  let dragMoved = false;
  let lastDragTime = 0;
  let lastDragClientX = 0;
  let shedRafId = null;
  let lastFrameTime = 0;

  function buildShedSlots() {
    shedRailTrack.innerHTML = '';
    shedSlots.length = 0;

    GARMENTS.forEach((g) => {
      const el = document.createElement('div');
      el.className = 'garment-slot is-entering';
      el.dataset.id = String(g.id);
      el.setAttribute('role', 'button');
      el.setAttribute('tabindex', '0');
      el.setAttribute('aria-label', `${g.name}, ${g.price}`);

      const hangerEl = document.createElement('canvas');
      hangerEl.className = 'garment-empty-hanger';

      const bodyWrap = document.createElement('div');
      bodyWrap.className = 'garment-body-wrap';

      const canvas = document.createElement('canvas');
      bodyWrap.appendChild(canvas);

      el.appendChild(hangerEl);
      el.appendChild(bodyWrap);
      shedRailTrack.appendChild(el);

      const slot = {
        g, el, bodyWrap, hangerEl, canvas,
        w: 0, h: 0, x: 0,
        angle: 0, vel: 0,
        lastHoverX: null
      };
      shedSlots.push(slot);

      el.addEventListener('pointerenter', (e) => {
        if (focusedId !== null || isDraggingRail) return;
        slot.lastHoverX = e.clientX;
        setCursorLabel('VIEW');
      });

      el.addEventListener('pointermove', (e) => {
        if (focusedId !== null || isDraggingRail) return;
        if (slot.lastHoverX !== null) {
          const dx = clamp(-(e.clientX - slot.lastHoverX), -26, 26);
          if (Math.abs(dx) > 0.2) {
            slot.vel += dx * 1.5;
            startShedLoop();
          }
        }
        slot.lastHoverX = e.clientX;
      });

      el.addEventListener('pointerleave', () => {
        slot.lastHoverX = null;
        if (focusedId === null) setCursorLabel('');
      });

      el.addEventListener('click', (e) => {
        if (dragMoved) return;
        if (focusedId !== null || isTransitioningFocus) return;
        e.stopPropagation();
        takePieceDown(g.id);
      });

      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (focusedId === null && !isTransitioningFocus) {
            takePieceDown(g.id);
          }
        }
      });
    });

    layoutShed();
  }

  function layoutShed() {
    const u = getU();
    const pageW = window.innerWidth;
    const pageH = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    const isMobile = pageW <= 900;

    if (isMobile) {
      const hookY = 114; // 4px above mobile rail bar at 118px
      const mobScale = clamp(Math.min((pageH * 0.48) / 405, pageW / 440), 0.72, 1.05);
      const gap = 16;
      let cursor = 20;

      shedSlots.forEach((s) => {
        const aspect = getAspect(s.g.frontBox);
        s.h = s.g.railHeight * mobScale;
        s.w = s.h * aspect;
        s.x = cursor;
        s.el.style.left = cursor + 'px';
        s.el.style.top = hookY + 'px';
        s.el.style.width = s.w + 'px';
        s.el.style.height = s.h + 'px';
        paintShedSlot(s);
        paintEmptyHangerOnEl(s.hangerEl, s.g, s.w);
        cursor += s.w + gap;
      });

      const totalW = cursor - gap + 20;
      shedRailTrack.style.width = totalW + 'px';
      railMinX = Math.min(0, pageW - totalW);
      railX = clamp(railX, railMinX, 0);
      railTargetX = clamp(railTargetX, railMinX, 0);
      shedRailTrack.style.transform = `translate3d(${railX}px, 0, 0)`;

      if (focusedId !== null) updateDimming();
      return;
    }

    const hookY = 148 * u; // 4u above bar top edge (152u)

    // Compute sizes
    const widths = shedSlots.map(s => {
      const aspect = getAspect(s.g.frontBox);
      const h = s.g.railHeight * u;
      s.h = h;
      s.w = h * aspect;
      return s.w;
    });

    const firstEightWidth = widths.slice(0, 8).reduce((a, b) => a + b, 0);
    const gap = Math.max(6 * u, (pageW - 45 * u - 48 * u - firstEightWidth) / 8);

    let cursor = 45 * u;
    shedSlots.forEach((s) => {
      s.x = cursor;
      s.el.style.left = cursor + 'px';
      s.el.style.top = hookY + 'px';
      s.el.style.width = s.w + 'px';
      s.el.style.height = s.h + 'px';
      paintShedSlot(s);
      paintEmptyHangerOnEl(s.hangerEl, s.g, s.w);
      cursor += s.w + gap;
    });

    const totalW = cursor - gap + 45 * u;
    shedRailTrack.style.width = totalW + 'px';
    railMinX = Math.min(0, pageW - totalW);
    railX = clamp(railX, railMinX, 0);
    railTargetX = clamp(railTargetX, railMinX, 0);
    shedRailTrack.style.transform = `translate3d(${railX}px, 0, 0)`;

    if (focusedId !== null) updateDimming();
  }

  function paintShedSlot(slot) {
    const entry = LOADER.store.garmentFront.get(slot.g.id);
    if (!entry) return;
    const u = getU();
    const blur = 11 * u;
    const ox = 3 * u;
    const oy = 7 * u;
    const pad = Math.ceil(blur * 1.6);
    LOADER.drawWithShadow(slot.canvas, entry.bitmap, slot.w, slot.h, {
      color: 'rgba(40, 28, 24, 0.26)',
      blur,
      offsetX: ox,
      offsetY: oy,
      padL: pad,
      padT: pad,
      padR: pad + Math.ceil(ox),
      padB: pad + Math.ceil(oy)
    });
  }

  function paintEmptyHangerOnEl(hangerCanvas, g, garmentW) {
    const bmp = g.hangerType === 'clip' ? LOADER.store.clipHanger : LOADER.store.woodHanger;
    if (!bmp) return;
    const box = g.hangerType === 'clip' ? CLIP_HANGER_BOX : WOOD_HANGER_BOX;
    const aspect = getAspect(box);
    const hw = garmentW * (g.hangerType === 'clip' ? 0.85 : 0.72);
    const hh = hw / aspect;
    LOADER.drawPlain(hangerCanvas, bmp, hw, hh);
  }

  function triggerEntrance() {
    if (entranceStarted) return;
    entranceStarted = true;
    shedSlots.forEach((slot, i) => {
      paintShedSlot(slot);
      setTimeout(() => {
        slot.el.classList.remove('is-entering');
        slot.vel += (i % 2 === 0 ? 1 : -1) * 0.45;
        startShedLoop();
      }, 45 * i);
    });
  }

  function startShedLoop() {
    if (shedRafId !== null) return;
    lastFrameTime = performance.now();
    shedRafId = requestAnimationFrame(shedLoop);
  }

  function shedLoop(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
    lastFrameTime = now;
    const u = getU();

    const prevRailX = railX;
    if (isDraggingRail) {
      const k = 1 - Math.exp(-26 * dt);
      railX += (railTargetX - railX) * k;
    } else if (Math.abs(railVel) > 1) {
      railTargetX = clamp(railTargetX + railVel * dt, railMinX, 0);
      railVel *= Math.exp(-3.4 * dt);
      if (railTargetX === 0 || railTargetX === railMinX) railVel *= 0.4;
      const k = 1 - Math.exp(-14 * dt);
      railX += (railTargetX - railX) * k;
    } else {
      railVel = 0;
      const k = 1 - Math.exp(-14 * dt);
      railX += (railTargetX - railX) * k;
      if (Math.abs(railTargetX - railX) < 0.05) railX = railTargetX;
    }

    const railSpeedPx = (railX - prevRailX) / dt;
    const isMob = window.innerWidth <= 900;
    const speedUnit = isMob ? Math.max(0.75, window.innerWidth / 440) : Math.max(0.1, u);
    const railSpeedU = railSpeedPx / speedUnit;
    // Prompt formula is in deg/s² (-520..520); convert to rad/s² to match pendulum angle/velocity in radians
    const railPushDeg = clamp(railSpeedU * 0.62, -520, 520);
    const railPushAccel = (railPushDeg * Math.PI) / 180;

    shedRailTrack.style.transform = `translate3d(${railX}px, 0, 0)`;

    let anyActive = isDraggingRail || Math.abs(railVel) > 1 || Math.abs(railTargetX - railX) > 0.05;
    for (const s of shedSlots) {
      if (stepPendulum(s, railPushAccel, dt)) anyActive = true;
    }

    if (anyActive) {
      shedRafId = requestAnimationFrame(shedLoop);
    } else {
      shedRafId = null;
    }
  }

  // Rail pointer drag
  shedRailViewport.addEventListener('pointerdown', (e) => {
    if (focusedId !== null || isTransitioningFocus) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    isDraggingRail = true;
    dragMoved = false;
    dragStartX = e.clientX;
    dragStartRailX = railTargetX;
    lastDragClientX = e.clientX;
    lastDragTime = performance.now();
    railVel = 0;
    shedRailViewport.setPointerCapture?.(e.pointerId);
    startShedLoop();
  });

  shedRailViewport.addEventListener('pointermove', (e) => {
    if (!isDraggingRail) return;
    const rawDx = e.clientX - dragStartX;
    if (!dragMoved && Math.abs(rawDx) > 6) {
      dragMoved = true;
      shedRailViewport.classList.add('is-dragging');
      setCursorLabel('');
    }
    if (dragMoved) {
      railTargetX = clamp(dragStartRailX + rawDx * 1.15, railMinX, 0);
      const now = performance.now();
      const dt = Math.max(0.008, (now - lastDragTime) / 1000);
      railVel = clamp(((e.clientX - lastDragClientX) * 1.15) / dt, -2400, 2400);
      lastDragClientX = e.clientX;
      lastDragTime = now;
    }
  });

  function endRailDrag() {
    if (!isDraggingRail) return;
    isDraggingRail = false;
    if (performance.now() - lastDragTime > 80) {
      railVel = 0;
    }
    shedRailViewport.classList.remove('is-dragging');
    setTimeout(() => { dragMoved = false; }, 20);
    startShedLoop();
  }

  shedRailViewport.addEventListener('pointerup', endRailDrag);
  shedRailViewport.addEventListener('pointercancel', endRailDrag);

  // Horizontal wheel scrolling (vertical scroll always scrolls page)
  shedRailViewport.addEventListener('wheel', (e) => {
    if (focusedId !== null) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 1) {
      e.preventDefault();
      railTargetX = clamp(railTargetX - e.deltaX * 1.15, railMinX, 0);
      railVel = 0;
      startShedLoop();
    }
  }, { passive: false });

  // Keyboard arrows move rail by 260u; Esc puts piece back
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (menuPanel.classList.contains('is-open')) {
        closeMenu();
        return;
      }
      if (focusedId !== null) {
        hangItBack();
        return;
      }
    }
    if (focusedId === null && window.scrollY < window.innerHeight * 0.6) {
      const u = getU();
      if (e.key === 'ArrowRight') {
        railTargetX = clamp(railTargetX - 260 * u, railMinX, 0);
        startShedLoop();
      } else if (e.key === 'ArrowLeft') {
        railTargetX = clamp(railTargetX + 260 * u, railMinX, 0);
        startShedLoop();
      }
    }
  });

  // ---------- FOCUS / TAKE DOWN / TURN / HANG BACK ----------
  let focusEl = null;
  let focusFrontCvs = null;
  let focusBackCvs = null;
  let focusHangerCvs = null;
  let focusRect = null; // { left, top, w, h }

  function getFocusTargetRect(g) {
    const u = getU();
    const pageW = window.innerWidth;
    const isMobile = pageW <= 900;
    const aspect = getAspect(g.frontBox);
    if (isMobile) {
      const top = 92;
      const detailsTop = detailsCol.getBoundingClientRect().top || (window.innerHeight * 0.56);
      const maxAvailH = Math.max(180, detailsTop - top - 16);
      const targetH = Math.min(maxAvailH, g.tall ? 330 : 285);
      const targetW = targetH * aspect;
      return {
        left: (pageW - targetW) * 0.5,
        top,
        w: targetW,
        h: targetH
      };
    }
    const targetH = (g.tall ? 716 : 610) * u;
    const targetW = targetH * aspect;
    const centerX = pageW * 0.292;
    const topY = (g.tall ? 100 : 112) * u;
    return {
      left: centerX - targetW * 0.5,
      top: topY,
      w: targetW,
      h: targetH
    };
  }

  function updateDimming() {
    if (focusedId === null) {
      shedSlots.forEach(s => s.el.classList.remove('is-dimmed', 'is-dimmed-deep', 'is-hidden-for-focus'));
      return;
    }
    const detailsRect = detailsCol.getBoundingClientRect();
    shedSlots.forEach(s => {
      if (s.g.id === focusedId) {
        s.el.classList.add('is-hidden-for-focus');
        s.el.classList.remove('is-dimmed', 'is-dimmed-deep');
        return;
      }
      s.el.classList.remove('is-hidden-for-focus');
      const r = s.el.getBoundingClientRect();
      const overlapsDetails = r.right > detailsRect.left - 16 && r.left < detailsRect.right + 16;
      s.el.classList.toggle('is-dimmed-deep', overlapsDetails);
      s.el.classList.toggle('is-dimmed', !overlapsDetails);
    });
  }

  function renderDetails(g) {
    detailCat.textContent = g.category;
    detailName.textContent = g.name;
    detailMaterial.innerHTML = g.materialLines.join('<br>');
    detailPrice.textContent = g.price;
    detailText.innerHTML = g.textLines.join('<br>');
    detailComp.textContent = g.composition;
    detailFlipBtn.textContent = isShowingBack ? 'SEE THE FRONT' : 'SEE THE BACK';
    updateDetailAddBtnState(g.id);

    detailSizes.innerHTML = '';
    const chosen = selectedSizes.get(g.id) || g.selectedSize;
    g.sizes.forEach(sz => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'size-btn' + (sz === chosen ? ' is-selected' : '');
      btn.textContent = sz;
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(sz === chosen));
      btn.addEventListener('click', () => {
        selectedSizes.set(g.id, sz);
        detailSizes.querySelectorAll('.size-btn').forEach(b => {
          const active = b.textContent === sz;
          b.classList.toggle('is-selected', active);
          b.setAttribute('aria-checked', String(active));
        });
        syncLooksSizeButtons(g.id, sz);
      });
      detailSizes.appendChild(btn);
    });
  }

  function updateDetailAddBtnState(id) {
    const state = toteQueueState.getBtnState(id);
    detailAddBtn.classList.toggle('is-adding', state === 'adding');
    detailAddBtn.classList.toggle('is-added', state === 'added');
    if (state === 'adding') detailAddBtn.textContent = 'ADDING';
    else if (state === 'added') detailAddBtn.textContent = 'ADDED';
    else detailAddBtn.textContent = 'ADD TO TOTE';
  }

  function paintFocusCanvases(g) {
    if (!focusFrontCvs || !focusBackCvs || !focusRect) return;
    const u = getU();
    const blur = 11 * u;
    const ox = 3 * u;
    const oy = 7 * u;
    const pad = Math.ceil(blur * 1.6);
    const shadowOpts = {
      color: 'rgba(40, 28, 24, 0.26)',
      blur, offsetX: ox, offsetY: oy,
      padL: pad, padT: pad, padR: pad + Math.ceil(ox), padB: pad + Math.ceil(oy)
    };
    const fEntry = LOADER.store.garmentFront.get(g.id);
    const bEntry = LOADER.store.garmentBack.get(g.id) || fEntry;
    if (fEntry) LOADER.drawWithShadow(focusFrontCvs, fEntry.bitmap, focusRect.w, focusRect.h, shadowOpts);
    if (bEntry) LOADER.drawWithShadow(focusBackCvs, bEntry.bitmap, focusRect.w, focusRect.h, shadowOpts);
    if (focusHangerCvs) paintEmptyHangerOnEl(focusHangerCvs, g, focusRect.w);
  }

  async function takePieceDown(id) {
    if (focusedId !== null || isTransitioningFocus) return;
    const slot = shedSlots.find(s => s.g.id === id);
    if (!slot) return;
    const g = slot.g;

    isTransitioningFocus = true;
    focusedId = id;
    isShowingBack = false;
    setCursorLabel('');
    renderDetails(g);

    const startRect = slot.el.getBoundingClientRect();
    focusRect = getFocusTargetRect(g);

    // Build focus element
    shedFocusStage.innerHTML = '';
    focusHangerCvs = document.createElement('canvas');
    focusHangerCvs.className = 'focus-empty-hanger';
    focusHangerCvs.style.left = (focusRect.left + focusRect.w * 0.5) + 'px';
    focusHangerCvs.style.top = focusRect.top + 'px';
    focusHangerCvs.style.transform = 'translateX(-50%)';

    focusEl = document.createElement('div');
    focusEl.className = 'focus-garment';
    focusEl.style.left = focusRect.left + 'px';
    focusEl.style.top = focusRect.top + 'px';
    focusEl.style.width = focusRect.w + 'px';
    focusEl.style.height = focusRect.h + 'px';

    focusFrontCvs = document.createElement('canvas');
    focusBackCvs = document.createElement('canvas');
    focusFrontCvs.style.opacity = '1';
    focusBackCvs.style.opacity = '0';
    focusEl.appendChild(focusFrontCvs);
    focusEl.appendChild(focusBackCvs);

    shedFocusStage.appendChild(focusHangerCvs);
    shedFocusStage.appendChild(focusEl);
    paintFocusCanvases(g);

    // Bind turn drag / click on focused garment
    let fDragStartX = null;
    let fDidDrag = false;
    focusEl.addEventListener('pointerenter', () => {
      if (focusedId === g.id && !toteQueueState.isPieceInFlight(g.id)) setCursorLabel('TURN');
    });
    focusEl.addEventListener('pointerleave', () => setCursorLabel(''));
    focusEl.addEventListener('pointerdown', (e) => {
      fDragStartX = e.clientX;
      fDidDrag = false;
      focusEl.setPointerCapture?.(e.pointerId);
    });
    focusEl.addEventListener('pointermove', (e) => {
      if (fDragStartX !== null && Math.abs(e.clientX - fDragStartX) > 28) {
        fDidDrag = true;
        fDragStartX = null;
        flipFocusedGarment();
      }
    });
    focusEl.addEventListener('pointerup', () => {
      if (fDragStartX !== null && !fDidDrag) {
        flipFocusedGarment();
      }
      fDragStartX = null;
    });

    // Calculate starting transform relative to focusRect (origin 50% 0%)
    const startCenterX = startRect.left + startRect.width * 0.5;
    const endCenterX = focusRect.left + focusRect.w * 0.5;
    const dx = startCenterX - endCenterX;
    const dy = startRect.top - focusRect.top;
    const startScale = startRect.height / focusRect.h;

    focusEl.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${startScale}) rotate(0deg)`;

    // Trigger CSS fades (headline/meta .02s, others .38s, details .1s)
    shedSection.classList.add('is-focused');
    shedFocusStage.classList.add('is-active');
    shedFocusStage.setAttribute('aria-hidden', 'false');
    hangBackBtn.setAttribute('aria-hidden', 'false');
    hangBackBtn.setAttribute('tabindex', '0');
    detailsCol.setAttribute('aria-hidden', 'false');
    updateDimming();

    // At .3s leave rail and grow for .72s
    await wait(300);
    await animate(720, (t, raw) => {
      const cx = lerp(dx, 0, t);
      const cy = lerp(dy, 0, t);
      const sc = lerp(startScale, 1, t);
      const lean = Math.sin(raw * Math.PI) * (dx < 0 ? 5 : -5);
      focusEl.style.transform = `translate3d(${cx}px, ${cy}px, 0) scale(${sc}) rotate(${lean}deg)`;
    }, easeTakeDown);

    // One small settling swing
    await animate(340, (t) => {
      const swing = Math.sin(t * Math.PI * 1.5) * (1 - t) * 2.2;
      focusEl.style.transform = `translate3d(0, 0, 0) scale(1) rotate(${swing}deg)`;
    });
    focusEl.style.transform = 'translate3d(0, 0, 0) scale(1) rotate(0deg)';
    isTransitioningFocus = false;
  }

  async function flipFocusedGarment() {
    if (focusedId === null || isFlipping || !focusEl || toteQueueState.isPieceInFlight(focusedId)) return;
    isFlipping = true;
    const toBack = !isShowingBack;
    const u = getU();
    await animate(240, (t) => {
      const blur = Math.sin(t * Math.PI) * 5 * u;
      focusEl.style.filter = blur > 0.1 ? `blur(${blur}px)` : 'none';
      focusFrontCvs.style.opacity = String(toBack ? 1 - t : t);
      focusBackCvs.style.opacity = String(toBack ? t : 1 - t);
    }, easeInOutQuad);
    focusEl.style.filter = 'none';
    isShowingBack = toBack;
    detailFlipBtn.textContent = isShowingBack ? 'SEE THE FRONT' : 'SEE THE BACK';
    isFlipping = false;
  }

  async function hangItBack() {
    if (focusedId === null || isTransitioningFocus) return;
    if (toteQueueState.isBusy()) return; // Waits until tote has left

    isTransitioningFocus = true;
    const id = focusedId;
    const slot = shedSlots.find(s => s.g.id === id);
    const endRect = slot.el.getBoundingClientRect();
    const startCenterX = focusRect.left + focusRect.w * 0.5;
    const endCenterX = endRect.left + endRect.width * 0.5;
    const dx = endCenterX - startCenterX;
    const dy = endRect.top - focusRect.top;
    const endScale = endRect.height / focusRect.h;

    setCursorLabel('');
    shedSection.classList.remove('is-focused');
    shedSlots.forEach(s => {
      if (s.g.id !== id) s.el.classList.remove('is-dimmed', 'is-dimmed-deep');
    });

    await wait(340);
    await animate(600, (t, raw) => {
      const cx = lerp(0, dx, t);
      const cy = lerp(0, dy, t);
      const sc = lerp(1, endScale, t);
      const lean = Math.sin(raw * Math.PI) * (dx > 0 ? -4.5 : 4.5);
      focusEl.style.transform = `translate3d(${cx}px, ${cy}px, 0) scale(${sc}) rotate(${lean}deg)`;
    }, easeTakeDown);

    // Reveal slot back on rail and swing it
    slot.el.classList.remove('is-hidden-for-focus');
    slot.vel += dx > 0 ? -1.4 : 1.4;
    startShedLoop();

    shedFocusStage.classList.remove('is-active');
    shedFocusStage.setAttribute('aria-hidden', 'true');
    hangBackBtn.setAttribute('aria-hidden', 'true');
    hangBackBtn.setAttribute('tabindex', '-1');
    detailsCol.setAttribute('aria-hidden', 'true');
    shedFocusStage.innerHTML = '';
    focusEl = null;
    focusFrontCvs = null;
    focusBackCvs = null;
    focusHangerCvs = null;
    focusedId = null;
    isShowingBack = false;
    isTransitioningFocus = false;
  }

  hangBackBtn.addEventListener('click', hangItBack);
  detailFlipBtn.addEventListener('click', flipFocusedGarment);

  // Clicking empty space in Shed hangs it back
  shedFocusStage.addEventListener('click', (e) => {
    if (e.target === shedFocusStage && focusedId !== null) {
      hangItBack();
    }
  });

  detailAddBtn.addEventListener('click', () => {
    if (focusedId === null) return;
    toteQueueState.enqueue(focusedId, 'shed');
  });

  // ---------- TOTE SYSTEM (BOTH SECTIONS) ----------
  function createToteRig(layerEl, heightPx, centerXPct, bottomPx, isStageRelative) {
    const h = heightPx;
    const aspect = getAspect(TOTE_BOX);
    const w = h * aspect;

    const rig = document.createElement('div');
    rig.className = 'tote-Rig';
    rig.style.width = w + 'px';
    rig.style.height = h + 'px';
    rig.style.bottom = bottomPx + 'px';

    const parentW = layerEl.clientWidth || window.innerWidth;
    const left = parentW * centerXPct - w * 0.5;
    rig.style.left = left + 'px';

    const backCvs = document.createElement('canvas');
    backCvs.className = 'tote-back-canvas';
    const innerSlot = document.createElement('div');
    innerSlot.className = 'tote-inner-slot';
    const frontCvs = document.createElement('canvas');
    frontCvs.className = 'tote-front-canvas';
    const wordmark = document.createElement('div');
    wordmark.className = 'tote-wordmark';
    wordmark.textContent = 'LOAMY';
    wordmark.style.fontSize = (w * 0.27) + 'px';

    rig.appendChild(backCvs);
    rig.appendChild(innerSlot);
    rig.appendChild(frontCvs);
    rig.appendChild(wordmark);
    layerEl.innerHTML = '';
    layerEl.appendChild(rig);

    if (LOADER.store.tote) {
      LOADER.drawPlain(backCvs, LOADER.store.tote, w, h);
      LOADER.drawToteFront(frontCvs, LOADER.store.tote, w, h);
    }

    rig.style.transform = `translate3d(0, ${h + bottomPx + 60}px, 0) rotate(-13deg)`;
    return { rig, innerSlot, w, h, left, bottomPx, isStageRelative };
  }

  function createToteQueue() {
    let busy = false;
    let activeSection = null;
    const queue = []; // { id, section }
    const inFlight = new Set();
    const btnStates = new Map(); // id -> 'idle' | 'adding' | 'added'
    let activeTote = null;
    let currentBunchEl = null;

    function setBtnState(id, state) {
      btnStates.set(id, state);
      if (focusedId === id) updateDetailAddBtnState(id);
      updateLooksAddBtnState(id);
    }

    function getBtnState(id) {
      return btnStates.get(id) || 'idle';
    }

    function isPieceInFlight(id) {
      return inFlight.has(id);
    }

    function isBusy() {
      return busy;
    }

    function enqueue(id, section) {
      if (inFlight.has(id)) return; // Cannot add same piece twice at once
      inFlight.add(id);
      queue.push({ id, section });
      setBtnState(id, 'adding');
      if (!busy) processBatch(section);
    }

    async function processBatch(section) {
      busy = true;
      activeSection = section;
      const u = getU();
      const isMob = window.innerWidth <= 900;
      const isShed = section === 'shed';
      const layerEl = isShed ? shedToteLayer : looksToteLayer;

      if (isShed) {
        activeTote = isMob
          ? createToteRig(layerEl, Math.min(270, window.innerHeight * 0.34), 0.5, 22, false)
          : createToteRig(layerEl, 348 * u, 0.545, 46 * u, false);
      } else {
        activeTote = isMob
          ? createToteRig(layerEl, Math.min(230, window.innerHeight * 0.30), 0.5, 20, true)
          : createToteRig(layerEl, 300 * u, 0.775, 54 * u, true);
      }

      const startY = activeTote.h + activeTote.bottomPx + 80;

      // Step 2: At .12s tote rises from below floor for .62s with overshoot, -13deg -> 0deg
      await wait(120);
      await animate(620, (t) => {
        const y = lerp(startY, 0, t);
        const rot = lerp(-13, 0, clamp(t, 0, 1));
        activeTote.rig.style.transform = `translate3d(0, ${y}px, 0) rotate(${rot}deg)`;
      }, easeToteRise);
      activeTote.rig.style.transform = 'translate3d(0, 0, 0) rotate(0deg)';

      // Process queued items sequentially (.5s stagger)
      const processedIds = [];
      let itemIndex = 0;
      while (queue.length > 0) {
        const next = queue.shift();
        processedIds.push(next.id);
        dropOneItem(next.id, next.section, itemIndex === 0);
        itemIndex++;
        if (queue.length > 0) {
          await wait(500);
        } else {
          // Wait for this item's drop + fold to complete
          await wait(1220);
        }
      }

      // Mark all processed buttons ADDED
      processedIds.forEach(id => setBtnState(id, 'added'));

      // Step 6: After 1.1s, tote flies to navbar counter for .42s shrinking to 12% and fading
      await wait(1100);
      const toteRect = activeTote.rig.getBoundingClientRect();
      const badgeRect = toteBadge.getBoundingClientRect();
      const flyDX = (badgeRect.left + badgeRect.width * 0.5) - (toteRect.left + toteRect.width * 0.5);
      const flyDY = (badgeRect.top + badgeRect.height * 0.5) - (toteRect.top + toteRect.height * 0.5);

      await animate(420, (t) => {
        const sc = lerp(1, 0.12, t);
        const tx = lerp(0, flyDX, t);
        const ty = lerp(0, flyDY, t);
        const op = t > 0.65 ? lerp(1, 0, (t - 0.65) / 0.35) : 1;
        activeTote.rig.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${sc})`;
        activeTote.rig.style.opacity = String(op);
      }, easeInOutQuad);

      // Increment badge & pop 1.35 -> 1 in .35s
      toteCount += processedIds.length;
      toteBadge.textContent = String(toteCount);
      toteBadge.classList.remove('is-pop');
      void toteBadge.offsetWidth;
      toteBadge.classList.add('is-pop');

      // Clean up tote
      layerEl.innerHTML = '';
      activeTote = null;
      currentBunchEl = null;

      // Step 7: Drop garments back onto hangers & return buttons
      await wait(120);
      for (const id of processedIds) {
        restoreGarmentToHanger(id, activeSection);
        inFlight.delete(id);
        setBtnState(id, 'idle');
      }

      busy = false;
      activeSection = null;
    }

    async function dropOneItem(id, section, isFirst) {
      const g = GARMENTS.find(x => x.id === id);
      if (!g || !activeTote) return;
      const u = getU();
      const useBack = section === 'shed' && focusedId === id && isShowingBack;
      const fEntry = (useBack && LOADER.store.garmentBack.get(id)) || LOADER.store.garmentFront.get(id);
      if (!fEntry) return;

      // Find source element to leave empty hanger behind
      let srcRect = null;
      let restoreHide = () => {};

      if (section === 'shed' && focusedId === id && focusEl) {
        srcRect = focusRect ? {
          left: focusRect.left, top: focusRect.top,
          width: focusRect.w, height: focusRect.h
        } : focusEl.getBoundingClientRect();
        focusEl.style.opacity = '0';
        if (focusHangerCvs) focusHangerCvs.classList.add('is-visible');
      } else if (section === 'shed') {
        const slot = shedSlots.find(s => s.g.id === id);
        if (slot) {
          srcRect = slot.el.getBoundingClientRect();
          slot.bodyWrap.classList.add('is-lifted');
          slot.hangerEl.classList.add('is-visible');
        }
      } else {
        const lookSlot = looksRailSlots.find(s => s.g.id === id);
        if (lookSlot) {
          srcRect = lookSlot.el.getBoundingClientRect();
          lookSlot.bodyWrap.classList.add('is-lifted');
          lookSlot.hangerEl.classList.add('is-visible');
        }
      }

      if (!srcRect) return;

      // Create clipped flying piece (no hanger!)
      const flyer = document.createElement('div');
      flyer.className = 'flying-piece';
      flyer.style.width = srcRect.width + 'px';
      flyer.style.height = srcRect.height + 'px';
      flyer.style.left = srcRect.left + 'px';
      flyer.style.top = srcRect.top + 'px';

      const fCvs = document.createElement('canvas');
      LOADER.drawClippedGarment(fCvs, fEntry.bitmap, g.clip, srcRect.width, srcRect.height);
      flyer.appendChild(fCvs);
      flyLayer.appendChild(flyer);

      const toteRect = activeTote.rig.getBoundingClientRect();
      const targetW = activeTote.w * 0.84;
      const targetScale = targetW / srcRect.width;
      const rimWorldY = toteRect.top + toteRect.height * 0.392;
      const targetCenterX = toteRect.left + toteRect.width * 0.5;
      const srcCenterX = srcRect.left + srcRect.width * 0.5;
      const endDX = targetCenterX - srcCenterX;
      const hoverDY = (rimWorldY - srcRect.height * targetScale * 0.92) - srcRect.top;

      // Step 3: Fly to tote for .56s in a low arc (up to 70u), tilting up to 15deg
      await wait(isFirst ? 260 : 60);
      await animate(560, (t) => {
        const arc = -Math.sin(t * Math.PI) * 70 * u;
        const tx = lerp(0, endDX, t);
        const ty = lerp(0, hoverDY, t) + arc;
        const sc = lerp(1, targetScale, t);
        const rot = Math.sin(t * Math.PI) * (endDX >= 0 ? 15 : -15);
        flyer.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${sc}) rotate(${rot}deg)`;
      }, easeInOutQuad);

      // Step 4: Hang above rim .26s, then drop in over .4s folding
      await wait(260);
      const dropEndDY = hoverDY + toteRect.height * 0.24;
      let bunchShown = false;

      await animate(400, (t) => {
        const ty = lerp(hoverDY, dropEndDY, t * t);
        const sy = lerp(targetScale, targetScale * 0.28, t);
        const sx = lerp(targetScale, targetScale * 0.78, t);
        const op = t > 0.65 ? lerp(1, 0, (t - 0.65) / 0.35) : 1;
        flyer.style.transform = `translate3d(${endDX}px, ${ty}px, 0) scale(${sx}, ${sy})`;
        flyer.style.opacity = String(op);

        if (!bunchShown && t >= 0.66) {
          bunchShown = true;
          showBunchInsideTote(id);
          // 1.2% tote squash
          activeTote.rig.animate([
            { transform: 'translate3d(0, 0, 0) scale(1, 1)' },
            { transform: 'translate3d(0, 2px, 0) scale(1.012, 0.988)' },
            { transform: 'translate3d(0, 0, 0) scale(1, 1)' }
          ], { duration: 220, easing: 'ease-out' });
        }
      });

      flyer.remove();
      restoreHide();
    }

    function showBunchInsideTote(id) {
      if (!activeTote) return;
      const bBmp = LOADER.store.bunch.get(id);
      const g = GARMENTS.find(x => x.id === id);
      if (!bBmp || !g) return;

      if (currentBunchEl) currentBunchEl.remove();
      const bW = activeTote.w * 0.74;
      const bH = bW / getAspect(g.bunchBox);
      const bottomY = activeTote.h * 0.535;

      const cvs = document.createElement('canvas');
      cvs.className = 'tote-bunch-img';
      cvs.style.width = bW + 'px';
      cvs.style.height = bH + 'px';
      cvs.style.top = (bottomY - bH) + 'px';
      cvs.style.opacity = '1';
      LOADER.drawPlain(cvs, bBmp, bW, bH);
      activeTote.innerSlot.appendChild(cvs);
      currentBunchEl = cvs;
    }

    function restoreGarmentToHanger(id, section) {
      if (section === 'shed' && focusedId === id && focusEl) {
        if (focusHangerCvs) focusHangerCvs.classList.remove('is-visible');
        focusEl.animate([
          { opacity: 0, transform: 'translate3d(0, -18px, 0) scale(0.96)' },
          { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' }
        ], { duration: 450, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });
        focusEl.style.opacity = '1';
      }
      const sSlot = shedSlots.find(s => s.g.id === id);
      if (sSlot) {
        sSlot.bodyWrap.classList.remove('is-lifted');
        sSlot.hangerEl.classList.remove('is-visible');
        sSlot.vel += 1.6;
        startShedLoop();
      }
      const lSlot = looksRailSlots.find(s => s.g.id === id);
      if (lSlot) {
        lSlot.bodyWrap.classList.remove('is-lifted');
        lSlot.hangerEl.classList.remove('is-visible');
        lSlot.vel += 1.6;
        startLooksLoop();
      }
    }

    return { enqueue, getBtnState, isPieceInFlight, isBusy };
  }

  const toteQueueState = createToteQueue();

  // ---------- SECTION 2: THE LOOKS ----------
  let activeLookIndex = 0;
  let lookShowingBack = false;
  let lookFlipping = false;
  const modelEls = []; // { look, el, frontCvs, backCvs, shadowEl }
  let looksRailSlots = []; // { g, el, bodyWrap, hangerEl, canvas, w, h, angle, vel, lastHoverX }
  let looksRafId = null;
  let looksLastTime = 0;

  function buildModels() {
    modelsTrack.innerHTML = '';
    modelShadows.innerHTML = '';
    modelEls.length = 0;

    LOOKS.forEach((look, idx) => {
      const el = document.createElement('div');
      el.className = 'model-item';
      el.dataset.index = String(idx);
      el.setAttribute('role', 'button');
      el.setAttribute('tabindex', '0');
      el.setAttribute('aria-label', `Look ${idx + 1}, ${look.countLabel}`);

      const frontCvs = document.createElement('canvas');
      const backCvs = document.createElement('canvas');
      frontCvs.style.opacity = '1';
      backCvs.style.opacity = '0';
      el.appendChild(frontCvs);
      el.appendChild(backCvs);

      const shadowEl = document.createElement('div');
      shadowEl.className = 'model-shadow';

      modelsTrack.appendChild(el);
      modelShadows.appendChild(shadowEl);

      const item = { look, el, frontCvs, backCvs, shadowEl };
      modelEls.push(item);

      el.addEventListener('pointerenter', () => {
        if (idx === activeLookIndex) setCursorLabel('TURN');
        else setCursorLabel('VIEW');
      });
      el.addEventListener('pointerleave', () => setCursorLabel(''));

      el.addEventListener('click', () => {
        if (idx === activeLookIndex) {
          flipActiveModel();
        } else {
          setActiveLook(idx);
        }
      });
    });

    layoutModels(false);
    renderLooksPanel();
  }

  function layoutModels(withTransition = true) {
    const u = getU();
    const stageW = looksStage.clientWidth || (window.innerWidth - 635 * u);
    const isMobile = window.innerWidth <= 900;
    const frontH = isMobile ? Math.min(looksStage.clientHeight * 0.82, 460) : 742 * u;
    const sideH = frontH * 0.56;
    const floorBottom = isMobile ? 42 : 54 * u;
    const n = LOOKS.length;

    modelEls.forEach((m, idx) => {
      // Signed circular distance from activeLookIndex
      let diff = idx - activeLookIndex;
      if (diff > n / 2) diff -= n;
      if (diff < -n / 2) diff += n;

      const trans = withTransition ? 'left 0.55s cubic-bezier(0.22,1,0.36,1), height 0.55s cubic-bezier(0.22,1,0.36,1), width 0.55s cubic-bezier(0.22,1,0.36,1), opacity 0.45s ease, transform 0.55s cubic-bezier(0.22,1,0.36,1)' : 'none';
      m.el.style.transition = trans;
      m.shadowEl.style.transition = trans;

      const box = lookShowingBack && idx === activeLookIndex ? m.look.backBox : m.look.frontBox;
      const aspect = getAspect(box);

      if (diff === 0) {
        const h = frontH;
        const w = h * aspect;
        const cx = stageW * (isMobile ? 0.5 : 0.485);
        m.el.style.height = h + 'px';
        m.el.style.width = w + 'px';
        m.el.style.left = (cx - w * 0.5) + 'px';
        m.el.style.bottom = floorBottom + 'px';
        m.el.style.opacity = '1';
        m.el.style.zIndex = '10';
        m.el.style.pointerEvents = 'auto';

        m.shadowEl.style.left = cx + 'px';
        m.shadowEl.style.bottom = floorBottom + 'px';
        m.shadowEl.style.width = (w * 0.62) + 'px';
        m.shadowEl.style.height = (w * 0.11) + 'px';
        m.shadowEl.style.opacity = '1';

        paintModelItem(m, w, h);
      } else if (diff === -1 || diff === 1) {
        const h = sideH;
        const w = h * aspect;
        const cx = diff < 0
          ? stageW * (isMobile ? 0.14 : 0.485 - 0.336)
          : stageW * (isMobile ? 0.86 : 0.485 + 0.336);
        const scaleX = diff < 0 ? 1.02 : 0.98;
        m.el.style.height = h + 'px';
        m.el.style.width = w + 'px';
        m.el.style.left = (cx - w * 0.5) + 'px';
        m.el.style.bottom = floorBottom + 'px';
        m.el.style.opacity = '0.9';
        m.el.style.zIndex = '4';
        m.el.style.transform = `scaleX(${scaleX})`;
        m.el.style.pointerEvents = 'auto';

        m.shadowEl.style.left = cx + 'px';
        m.shadowEl.style.bottom = floorBottom + 'px';
        m.shadowEl.style.width = (w * 0.58) + 'px';
        m.shadowEl.style.height = (w * 0.10) + 'px';
        m.shadowEl.style.opacity = '0.65';

        paintModelItem(m, w, h);
      } else {
        const h = sideH * 0.85;
        const w = h * aspect;
        const cx = diff < 0 ? -w : stageW + w;
        m.el.style.height = h + 'px';
        m.el.style.width = w + 'px';
        m.el.style.left = (cx - w * 0.5) + 'px';
        m.el.style.opacity = '0';
        m.el.style.zIndex = '1';
        m.el.style.pointerEvents = 'none';
        m.shadowEl.style.opacity = '0';
      }

      if (diff === 0) m.el.style.transform = 'scaleX(1)';
    });

    lookCounter.textContent = `${String(activeLookIndex + 1).padStart(2, '0')} / ${String(LOOKS.length).padStart(2, '0')}`;
  }

  function paintModelItem(m, w, h) {
    const fBmp = LOADER.store.modelFront.get(m.look.id);
    const bBmp = LOADER.store.modelBack.get(m.look.id);
    if (fBmp) LOADER.drawPlain(m.frontCvs, fBmp, w, h);
    if (bBmp) LOADER.drawPlain(m.backCvs, bBmp, w, h);
  }

  function setActiveLook(idx) {
    const n = LOOKS.length;
    activeLookIndex = ((idx % n) + n) % n;
    lookShowingBack = false;
    lookFlipBtn.textContent = 'TURN AROUND';
    modelEls.forEach(m => {
      m.frontCvs.style.opacity = '1';
      m.backCvs.style.opacity = '0';
    });
    layoutModels(true);
    renderLooksPanel();
  }

  async function flipActiveModel() {
    if (lookFlipping) return;
    const m = modelEls[activeLookIndex];
    if (!m) return;
    lookFlipping = true;
    const toBack = !lookShowingBack;
    const u = getU();
    await animate(240, (t) => {
      const blur = Math.sin(t * Math.PI) * 5 * u;
      m.el.style.filter = blur > 0.1 ? `blur(${blur}px)` : 'none';
      m.frontCvs.style.opacity = String(toBack ? 1 - t : t);
      m.backCvs.style.opacity = String(toBack ? t : 1 - t);
    }, easeInOutQuad);
    m.el.style.filter = 'none';
    lookShowingBack = toBack;
    lookFlipBtn.textContent = lookShowingBack ? 'SHOW FRONT' : 'TURN AROUND';
    lookFlipping = false;
  }

  lookPrevBtn.addEventListener('click', () => setActiveLook(activeLookIndex - 1));
  lookNextBtn.addEventListener('click', () => setActiveLook(activeLookIndex + 1));
  lookFlipBtn.addEventListener('click', flipActiveModel);

  function renderLooksPanel() {
    const look = LOOKS[activeLookIndex];
    looksSubtitle.textContent = `${look.countLabel} · SEEN ON ${look.pronoun}`;

    looksPieces.innerHTML = '';
    looksRailTrack.innerHTML = '';
    looksRailSlots = [];

    const pieces = look.pieceIds.map(id => GARMENTS.find(g => g.id === id)).filter(Boolean);
    const panelW = looksPanelWidth();
    const colCount = pieces.length;
    const railH = Math.max(170, looksRailWrap.clientHeight - 28);

    pieces.forEach((g, i) => {
      // Piece Column
      const col = document.createElement('div');
      col.className = 'look-col';
      col.dataset.id = String(g.id);

      const nameEl = document.createElement('h3');
      nameEl.className = 'look-col-name';
      nameEl.textContent = g.name;

      const descEl = document.createElement('p');
      descEl.className = 'look-col-desc';
      descEl.textContent = g.shortText;

      const priceEl = document.createElement('p');
      priceEl.className = 'look-col-price';
      priceEl.textContent = g.price;

      const sizeList = document.createElement('div');
      sizeList.className = 'size-list';
      const chosen = selectedSizes.get(g.id) || g.selectedSize;
      g.sizes.forEach(sz => {
        const sb = document.createElement('button');
        sb.type = 'button';
        sb.className = 'size-btn' + (sz === chosen ? ' is-selected' : '');
        sb.textContent = sz;
        sb.addEventListener('click', () => {
          selectedSizes.set(g.id, sz);
          syncLooksSizeButtons(g.id, sz);
          if (focusedId === g.id) renderDetails(g);
        });
        sizeList.appendChild(sb);
      });

      const addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = 'btn btn-primary';
      addBtn.dataset.addId = String(g.id);
      addBtn.textContent = 'ADD TO TOTE';
      addBtn.addEventListener('click', () => toteQueueState.enqueue(g.id, 'looks'));

      col.appendChild(nameEl);
      col.appendChild(descEl);
      col.appendChild(priceEl);
      col.appendChild(sizeList);
      col.appendChild(addBtn);
      looksPieces.appendChild(col);

      // Hanging garment on second rail
      const slotEl = document.createElement('div');
      slotEl.className = 'looks-garment-slot';
      slotEl.dataset.id = String(g.id);

      const hangerEl = document.createElement('canvas');
      hangerEl.className = 'garment-empty-hanger';
      const bodyWrap = document.createElement('div');
      bodyWrap.className = 'garment-body-wrap';
      const cvs = document.createElement('canvas');
      bodyWrap.appendChild(cvs);
      slotEl.appendChild(hangerEl);
      slotEl.appendChild(bodyWrap);
      looksRailTrack.appendChild(slotEl);

      const aspect = getAspect(g.frontBox);
      const isMob = window.innerWidth <= 900;
      const gh = isMob
        ? Math.min(railH * (g.tall ? 0.94 : 0.78), 195)
        : Math.min(railH * (g.tall ? 0.98 : 0.78), g.railHeight * getU() * 0.92);
      const gw = gh * aspect;
      const cellW = panelW / colCount;
      const left = cellW * (i + 0.5) - gw * 0.5;

      slotEl.style.left = left + 'px';
      slotEl.style.width = gw + 'px';
      slotEl.style.height = gh + 'px';

      const slotObj = { g, el: slotEl, colEl: col, bodyWrap, hangerEl, canvas: cvs, w: gw, h: gh, angle: 0, vel: (i % 2 === 0 ? 0.5 : -0.5), lastHoverX: null };
      looksRailSlots.push(slotObj);

      paintLooksSlot(slotObj);
      paintEmptyHangerOnEl(hangerEl, g, gw);

      const setHover = (on) => {
        col.classList.toggle('is-hovered', on);
      };

      col.addEventListener('pointerenter', () => {
        setHover(true);
        slotObj.vel += 0.9;
        startLooksLoop();
      });
      col.addEventListener('pointerleave', () => setHover(false));
      nameEl.addEventListener('click', () => {
        document.getElementById('the-shed').scrollIntoView({ behavior: 'smooth' });
        setTimeout(() => takePieceDown(g.id), 450);
      });

      slotEl.addEventListener('pointerenter', (e) => {
        setHover(true);
        slotObj.lastHoverX = e.clientX;
        setCursorLabel('ADD');
      });
      slotEl.addEventListener('pointermove', (e) => {
        if (slotObj.lastHoverX !== null) {
          const dx = clamp(-(e.clientX - slotObj.lastHoverX), -26, 26);
          if (Math.abs(dx) > 0.2) {
            slotObj.vel += dx * 1.5;
            startLooksLoop();
          }
        }
        slotObj.lastHoverX = e.clientX;
      });
      slotEl.addEventListener('pointerleave', () => {
        setHover(false);
        slotObj.lastHoverX = null;
        setCursorLabel('');
      });
      slotEl.addEventListener('click', () => toteQueueState.enqueue(g.id, 'looks'));

      updateLooksAddBtnState(g.id);
    });

    startLooksLoop();
  }

  function looksPanelWidth() {
    return looksRailWrap.clientWidth || 550 * getU();
  }

  function paintLooksSlot(slot) {
    const entry = LOADER.store.garmentFront.get(slot.g.id);
    if (!entry) return;
    const u = getU();
    const blur = 9 * u;
    const ox = 2.5 * u;
    const oy = 6 * u;
    const pad = Math.ceil(blur * 1.6);
    LOADER.drawWithShadow(slot.canvas, entry.bitmap, slot.w, slot.h, {
      color: 'rgba(40, 28, 24, 0.24)',
      blur, offsetX: ox, offsetY: oy,
      padL: pad, padT: pad, padR: pad + Math.ceil(ox), padB: pad + Math.ceil(oy)
    });
  }

  function syncLooksSizeButtons(garmentId, sz) {
    const col = looksPieces.querySelector(`.look-col[data-id="${garmentId}"]`);
    if (!col) return;
    col.querySelectorAll('.size-btn').forEach(b => {
      b.classList.toggle('is-selected', b.textContent === sz);
    });
  }

  function updateLooksAddBtnState(id) {
    const btn = looksPieces.querySelector(`.btn[data-add-id="${id}"]`);
    if (!btn) return;
    const state = toteQueueState.getBtnState(id);
    btn.classList.toggle('is-adding', state === 'adding');
    btn.classList.toggle('is-added', state === 'added');
    if (state === 'adding') btn.textContent = 'ADDING';
    else if (state === 'added') btn.textContent = 'ADDED';
    else btn.textContent = 'ADD TO TOTE';
  }

  function startLooksLoop() {
    if (looksRafId !== null) return;
    looksLastTime = performance.now();
    looksRafId = requestAnimationFrame(looksLoop);
  }

  function looksLoop(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - looksLastTime) / 1000));
    looksLastTime = now;
    let any = false;
    for (const s of looksRailSlots) {
      if (stepPendulum(s, 0, dt)) any = true;
    }
    if (any) looksRafId = requestAnimationFrame(looksLoop);
    else looksRafId = null;
  }

  // ---------- Loader Event Wiring ----------
  LOADER.on((event, payload) => {
    if (event === 'frontReady') {
      triggerEntrance();
    } else if (event === 'garmentFront') {
      const slot = shedSlots.find(s => s.g.id === payload.id);
      if (slot && entranceStarted) paintShedSlot(slot);
      const lSlot = looksRailSlots.find(s => s.g.id === payload.id);
      if (lSlot) paintLooksSlot(lSlot);
      if (focusedId === payload.id && payload.isFull) {
        const g = GARMENTS.find(x => x.id === payload.id);
        if (g) paintFocusCanvases(g);
      }
    } else if (event === 'garmentBack') {
      if (focusedId === payload.id) {
        const g = GARMENTS.find(x => x.id === payload.id);
        if (g) paintFocusCanvases(g);
      }
    } else if (event === 'toteReady') {
      shedSlots.forEach(s => paintEmptyHangerOnEl(s.hangerEl, s.g, s.w));
      looksRailSlots.forEach(s => paintEmptyHangerOnEl(s.hangerEl, s.g, s.w));
      if (focusedId !== null && focusHangerCvs && focusRect) {
        const g = GARMENTS.find(x => x.id === focusedId);
        if (g) paintEmptyHangerOnEl(focusHangerCvs, g, focusRect.w);
      }
    } else if (event === 'modelFront' || event === 'modelBack') {
      layoutModels(false);
    }
  });

  // ---------- Resize Handling ----------
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      layoutShed();
      layoutModels(false);
      renderLooksPanel();
      if (focusedId !== null) {
        const g = GARMENTS.find(x => x.id === focusedId);
        if (g && focusEl) {
          focusRect = getFocusTargetRect(g);
          focusEl.style.left = focusRect.left + 'px';
          focusEl.style.top = focusRect.top + 'px';
          focusEl.style.width = focusRect.w + 'px';
          focusEl.style.height = focusRect.h + 'px';
          paintFocusCanvases(g);
          updateDimming();
        }
      }
    }, 100);
  });

  // ---------- Init ----------
  buildShedSlots();
  buildModels();
  LOADER.start();
})();
