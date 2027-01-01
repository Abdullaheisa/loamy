// LOAMY — Staged Web Worker sprite-sheet loader & bitmap cropper

window.LOAMY_LOADER = (() => {
  const { SHEETS, TOTE_BOX, WOOD_HANGER_BOX, CLIP_HANGER_BOX, GARMENTS, LOOKS } = window.LOAMY_DATA;

  const store = {
    garmentFront: new Map(), // id -> { bitmap, isFull }
    garmentBack: new Map(),  // id -> { bitmap, isFull }
    modelFront: new Map(),   // lookId -> ImageBitmap
    modelBack: new Map(),    // lookId -> ImageBitmap
    bunch: new Map(),        // id -> ImageBitmap
    tote: null,              // ImageBitmap
    woodHanger: null,        // ImageBitmap
    clipHanger: null         // ImageBitmap
  };

  const listeners = new Set();
  function emit(event, payload) {
    listeners.forEach(fn => fn(event, payload));
  }
  function on(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function getDpr() {
    return Math.min(window.devicePixelRatio || 1, 2);
  }

  function getU() {
    return Math.min(window.innerWidth / 1440, (window.visualViewport ? window.visualViewport.height : window.innerHeight) / 900);
  }

  function isMobile() {
    return window.innerWidth <= 900;
  }

  // Inline Web Worker code for fetching + cropping sheets off main thread
  function createCropWorker() {
    if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined' || typeof createImageBitmap === 'undefined') {
      return null;
    }
    const workerSrc = `
      self.onmessage = async (e) => {
        const { id, url, crops, sheetScale } = e.data;
        try {
          const res = await fetch(url, { mode: 'cors', credentials: 'omit' });
          if (!res.ok) throw new Error('HTTP ' + res.status);
          const blob = await res.blob();
          const sheetBitmap = await createImageBitmap(blob);
          const results = [];
          const transfer = [];
          for (const c of crops) {
            const [l, t, r, b] = c.box;
            const sx = Math.round(l * sheetScale);
            const sy = Math.round(t * sheetScale);
            const sw = Math.max(1, Math.round((r - l) * sheetScale));
            const sh = Math.max(1, Math.round((b - t) * sheetScale));
            const aspect = (r - l) / Math.max(1, b - t);
            const dh = Math.min(sh, Math.max(64, Math.round(c.targetH)));
            const dw = Math.max(1, Math.round(dh * aspect));
            const off = new OffscreenCanvas(dw, dh);
            const ctx = off.getContext('2d');
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(sheetBitmap, sx, sy, sw, sh, 0, 0, dw, dh);
            const cropped = off.transferToImageBitmap();
            results.push({ key: c.key, bitmap: cropped });
            transfer.push(cropped);
          }
          if (sheetBitmap.close) sheetBitmap.close();
          self.postMessage({ id, ok: true, results }, transfer);
        } catch (err) {
          self.postMessage({ id, ok: false, error: String(err) });
        }
      };
    `;
    try {
      const blob = new Blob([workerSrc], { type: 'application/javascript' });
      const url = URL.createObjectURL(blob);
      const worker = new Worker(url);
      return worker;
    } catch {
      return null;
    }
  }

  let worker = null;
  let workerUnavailable = false;
  let reqId = 0;
  const pending = new Map();

  function ensureWorker() {
    if (workerUnavailable) return null;
    if (!worker) {
      worker = createCropWorker();
      if (!worker) {
        workerUnavailable = true;
        return null;
      }
      worker.onmessage = (e) => {
        const { id, ok, results, error } = e.data;
        const job = pending.get(id);
        if (!job) return;
        pending.delete(id);
        if (ok) job.resolve(results);
        else job.reject(new Error(error));
      };
      worker.onerror = () => {
        workerUnavailable = true;
        pending.forEach(p => p.reject(new Error('Worker failed')));
        pending.clear();
        worker = null;
      };
    }
    return worker;
  }

  // Main-thread fallback if worker is refused
  function loadAndCropFallback(url, crops, sheetScale) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const results = crops.map(c => {
          const [l, t, r, b] = c.box;
          const sx = Math.round(l * sheetScale);
          const sy = Math.round(t * sheetScale);
          const sw = Math.max(1, Math.round((r - l) * sheetScale));
          const sh = Math.max(1, Math.round((b - t) * sheetScale));
          const aspect = (r - l) / Math.max(1, b - t);
          const dh = Math.min(sh, Math.max(64, Math.round(c.targetH)));
          const dw = Math.max(1, Math.round(dh * aspect));
          const cvs = document.createElement('canvas');
          cvs.width = dw;
          cvs.height = dh;
          const ctx = cvs.getContext('2d');
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, sx, sy, sw, sh, 0, 0, dw, dh);
          return { key: c.key, bitmap: cvs };
        });
        resolve(results);
      };
      img.onerror = () => reject(new Error('Image load failed: ' + url));
      img.src = url;
    });
  }

  function fetchSheetCrops(url, crops, sheetScale = 1) {
    const w = ensureWorker();
    if (!w) {
      return loadAndCropFallback(url, crops, sheetScale);
    }
    return new Promise((resolve, reject) => {
      const id = ++reqId;
      pending.set(id, { resolve, reject });
      w.postMessage({ id, url, crops, sheetScale });
    }).catch(() => loadAndCropFallback(url, crops, sheetScale));
  }

  // Draw a bitmap onto a canvas with baked soft drop shadow
  function drawWithShadow(canvas, bitmap, cssW, cssH, shadowOpts) {
    if (!canvas || !bitmap) return;
    const dpr = getDpr();
    const padL = Math.ceil(shadowOpts.padL || 0);
    const padT = Math.ceil(shadowOpts.padT || 0);
    const padR = Math.ceil(shadowOpts.padR || 0);
    const padB = Math.ceil(shadowOpts.padB || 0);

    const totalW = cssW + padL + padR;
    const totalH = cssH + padT + padB;
    canvas.width = Math.max(1, Math.round(totalW * dpr));
    canvas.height = Math.max(1, Math.round(totalH * dpr));
    canvas.style.width = totalW + 'px';
    canvas.style.height = totalH + 'px';
    canvas.style.marginLeft = -padL + 'px';
    canvas.style.marginTop = -padT + 'px';

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, totalW, totalH);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    if (shadowOpts.blur > 0) {
      ctx.shadowColor = shadowOpts.color || 'rgba(40, 28, 24, 0.26)';
      ctx.shadowBlur = shadowOpts.blur;
      ctx.shadowOffsetX = shadowOpts.offsetX || 0;
      ctx.shadowOffsetY = shadowOpts.offsetY || 0;
    }
    ctx.drawImage(bitmap, padL, padT, cssW, cssH);
  }

  // Draw a garment with its hanger clipped away (for flying into the tote)
  function drawClippedGarment(canvas, bitmap, clip, cssW, cssH) {
    if (!canvas || !bitmap) return;
    const dpr = getDpr();
    canvas.width = Math.max(1, Math.round(cssW * dpr));
    canvas.height = Math.max(1, Math.round(cssH * dpr));
    canvas.style.width = cssW + 'px';
    canvas.style.height = cssH + 'px';

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);
    ctx.save();

    // Clip scale is 460 wide
    const s = cssW / 460;
    ctx.beginPath();
    if (clip.type === 'flat') {
      const y = clip.y * s;
      ctx.rect(0, y, cssW, cssH - y);
    } else if (clip.type === 'polygon') {
      clip.points.forEach(([px, py], i) => {
        if (i === 0) ctx.moveTo(px * s, py * s);
        else ctx.lineTo(px * s, py * s);
      });
      ctx.closePath();
    } else if (clip.type === 'neck') {
      const l = clip.left * s;
      const r = clip.right * s;
      const mid = (l + r) * 0.5;
      const sideY = clip.sideLow * s;
      const centreY = clip.centre * s;
      // Outer boundary, dipping down into a soft V at the neck to remove the hanger
      ctx.moveTo(0, 0);
      ctx.lineTo(l, 0);
      ctx.lineTo(l, sideY);
      ctx.quadraticCurveTo(mid, centreY + (sideY - centreY) * 0.65, r, sideY);
      ctx.lineTo(r, 0);
      ctx.lineTo(cssW, 0);
      ctx.lineTo(cssW, cssH);
      ctx.lineTo(0, cssH);
      ctx.closePath();
    } else {
      ctx.rect(0, 0, cssW, cssH);
    }
    ctx.clip();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bitmap, 0, 0, cssW, cssH);
    ctx.restore();
  }

  // Draw the front face of the tote (inside + handle holes cut out below rim at 39.2%)
  function drawToteFront(canvas, bitmap, cssW, cssH) {
    if (!canvas || !bitmap) return;
    const dpr = getDpr();
    canvas.width = Math.max(1, Math.round(cssW * dpr));
    canvas.height = Math.max(1, Math.round(cssH * dpr));
    canvas.style.width = cssW + 'px';
    canvas.style.height = cssH + 'px';

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);
    ctx.save();

    // Rim sits at 39.2% of tote height; subtle curve across front rim
    const rimY = cssH * 0.392;
    ctx.beginPath();
    ctx.moveTo(0, rimY - cssH * 0.012);
    ctx.quadraticCurveTo(cssW * 0.5, rimY + cssH * 0.008, cssW, rimY - cssH * 0.012);
    ctx.lineTo(cssW, cssH);
    ctx.lineTo(0, cssH);
    ctx.closePath();
    ctx.clip();

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bitmap, 0, 0, cssW, cssH);
    ctx.restore();
  }

  function drawPlain(canvas, bitmap, cssW, cssH) {
    if (!canvas || !bitmap) return;
    const dpr = getDpr();
    canvas.width = Math.max(1, Math.round(cssW * dpr));
    canvas.height = Math.max(1, Math.round(cssH * dpr));
    canvas.style.width = cssW + 'px';
    canvas.style.height = cssH + 'px';
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bitmap, 0, 0, cssW, cssH);
  }

  // Helper to build crop lists for garment sheets
  function garmentCrops(sheetKey, side, targetHeightFn) {
    return GARMENTS
      .filter(g => (side === 'front' ? g.frontSheet : g.backSheet) === sheetKey)
      .map(g => ({
        key: String(g.id),
        box: side === 'front' ? g.frontBox : g.backBox,
        targetH: targetHeightFn(g)
      }));
  }

  function modelCrops(sheetKey, side, targetH) {
    return LOOKS
      .filter(l => (side === 'front' ? l.frontSheet : l.backSheet) === sheetKey)
      .map(l => ({
        key: String(l.id),
        box: side === 'front' ? l.frontBox : l.backBox,
        targetH
      }));
  }

  let started = false;
  async function start() {
    if (started) return;
    started = true;
    const dpr = getDpr();
    const u = getU();
    const mobile = isMobile();

    const railTargetH = (g) => mobile
      ? Math.max(420, g.railHeight * 0.95 * dpr)
      : Math.max(260, g.railHeight * u * dpr);
    const fullTargetH = (g) => mobile
      ? Math.max(580, (g.tall ? 600 : 520) * dpr)
      : Math.max(540, (g.tall ? 716 : 610) * u * dpr);
    const modelTargetH = Math.max(640, 742 * u * dpr);

    let frontSignaled = false;
    const signalFront = () => {
      if (frontSignaled) return;
      frontSignaled = true;
      emit('frontReady');
    };

    // Fallback timeout: start entrance anyway after 6s
    const timeoutId = setTimeout(signalFront, 6000);

    try {
      // 1. Half-size front garments first (for fast first paint)
      const [gaHalf, gbHalf] = await Promise.all([
        fetchSheetCrops(SHEETS.ga.halfUrl, garmentCrops('ga', 'front', railTargetH), SHEETS.ga.halfScale),
        fetchSheetCrops(SHEETS.gb.halfUrl, garmentCrops('gb', 'front', railTargetH), SHEETS.gb.halfScale)
      ]);
      for (const r of [...gaHalf, ...gbHalf]) {
        const id = Number(r.key);
        if (!store.garmentFront.has(id)) {
          store.garmentFront.set(id, { bitmap: r.bitmap, isFull: false });
          emit('garmentFront', { id, bitmap: r.bitmap, isFull: false });
        }
      }
    } catch (err) {
      console.warn('Half front garment load error:', err);
    } finally {
      clearTimeout(timeoutId);
      signalFront();
    }

    // 2. Models front
    try {
      const [faRes, fbRes] = await Promise.all([
        fetchSheetCrops(SHEETS.fa.url, modelCrops('fa', 'front', modelTargetH), 1),
        fetchSheetCrops(SHEETS.fb.url, modelCrops('fb', 'front', modelTargetH), 1)
      ]);
      for (const r of [...faRes, ...fbRes]) {
        const id = Number(r.key);
        store.modelFront.set(id, r.bitmap);
        emit('modelFront', { id, bitmap: r.bitmap });
      }
    } catch (err) {
      console.warn('Model front load error:', err);
    }

    // 3. Tote and empty hangers
    try {
      const toRes = await fetchSheetCrops(SHEETS.to.url, [
        { key: 'tote', box: TOTE_BOX, targetH: Math.max(480, 420 * u * dpr) },
        { key: 'wood', box: WOOD_HANGER_BOX, targetH: Math.max(180, 200 * u * dpr) },
        { key: 'clip', box: CLIP_HANGER_BOX, targetH: Math.max(160, 180 * u * dpr) }
      ], 1);
      for (const r of toRes) {
        if (r.key === 'tote') store.tote = r.bitmap;
        if (r.key === 'wood') store.woodHanger = r.bitmap;
        if (r.key === 'clip') store.clipHanger = r.bitmap;
      }
      emit('toteReady');
    } catch (err) {
      console.warn('Tote sheet load error:', err);
    }

    // 4. Twelve folded bunches
    try {
      const buCrops = GARMENTS.map(g => ({
        key: String(g.id),
        box: g.bunchBox,
        targetH: Math.max(180, 200 * u * dpr)
      }));
      const buRes = await fetchSheetCrops(SHEETS.bu.url, buCrops, 1);
      for (const r of buRes) {
        const id = Number(r.key);
        store.bunch.set(id, r.bitmap);
        emit('bunchReady', { id, bitmap: r.bitmap });
      }
    } catch (err) {
      console.warn('Bunch sheet load error:', err);
    }

    // 5. Full garments front & back (on desktop; half-size on phones)
    try {
      const useHalf = mobile;
      const gScale = useHalf ? 0.5 : 1;
      const [gaFull, gbFull, baFull, bbFull] = await Promise.all([
        fetchSheetCrops(useHalf ? SHEETS.ga.halfUrl : SHEETS.ga.url, garmentCrops('ga', 'front', fullTargetH), gScale),
        fetchSheetCrops(useHalf ? SHEETS.gb.halfUrl : SHEETS.gb.url, garmentCrops('gb', 'front', fullTargetH), gScale),
        fetchSheetCrops(useHalf ? SHEETS.ba.halfUrl : SHEETS.ba.url, garmentCrops('ba', 'back', fullTargetH), gScale),
        fetchSheetCrops(useHalf ? SHEETS.bb.halfUrl : SHEETS.bb.url, garmentCrops('bb', 'back', fullTargetH), gScale)
      ]);
      for (const r of [...gaFull, ...gbFull]) {
        const id = Number(r.key);
        store.garmentFront.set(id, { bitmap: r.bitmap, isFull: !useHalf });
        emit('garmentFront', { id, bitmap: r.bitmap, isFull: !useHalf });
      }
      for (const r of [...baFull, ...bbFull]) {
        const id = Number(r.key);
        store.garmentBack.set(id, { bitmap: r.bitmap, isFull: !useHalf });
        emit('garmentBack', { id, bitmap: r.bitmap, isFull: !useHalf });
      }
    } catch (err) {
      console.warn('Full garment load error:', err);
    }

    // 6. Models back
    try {
      const [kaRes, kbRes] = await Promise.all([
        fetchSheetCrops(SHEETS.ka.url, modelCrops('ka', 'back', modelTargetH), 1),
        fetchSheetCrops(SHEETS.kb.url, modelCrops('kb', 'back', modelTargetH), 1)
      ]);
      for (const r of [...kaRes, ...kbRes]) {
        const id = Number(r.key);
        store.modelBack.set(id, r.bitmap);
        emit('modelBack', { id, bitmap: r.bitmap });
      }
    } catch (err) {
      console.warn('Model back load error:', err);
    }
  }

  return {
    store,
    on,
    start,
    getU,
    getDpr,
    drawWithShadow,
    drawClippedGarment,
    drawToteFront,
    drawPlain
  };
})();
