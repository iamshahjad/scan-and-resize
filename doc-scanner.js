(function () {
  const ROOT_ID = 'doc-scanner-root';

  function formatKb(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return '0.0 KB';
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  function sanitizeName(name, fallback = 'Scanned_Document') {
    const cleaned = String(name || fallback)
      .trim()
      .replace(/[^a-zA-Z0-9._-]/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_+|_+$/g, '');
    return cleaned || fallback;
  }

  function pagesToPdfBlob(canvases) {
    const list = Array.isArray(canvases) && canvases.length ? canvases : [];
    const pageEntries = list.map((c) => {
      const imgData = c.toDataURL('image/jpeg', 0.9);
      const w = Math.max(200, c.width || 1240);
      const h = Math.max(200, c.height || 1754);
      const b64 = imgData.split(',')[1] || '';
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const pageW = 595;
      const pageH = 842;
      const margin = 24;
      const availW = pageW - margin * 2;
      const availH = pageH - margin * 2;
      const scale = Math.min(availW / w, availH / h);
      const drawW = Math.round(w * scale);
      const drawH = Math.round(h * scale);
      const x = Math.round((pageW - drawW) / 2);
      const y = Math.round((pageH - drawH) / 2);
      return { w, h, bytes, pageW, pageH, stream: `q ${drawW} 0 0 ${drawH} ${x} ${y} cm /Im0 Do Q` };
    });

    const enc = new TextEncoder();
    const parts = [];
    const offsets = [0];
    let pos = 0;

    const pushStr = (s) => {
      const b = enc.encode(s);
      parts.push(b);
      pos += b.length;
    };
    const pushBytes = (b) => {
      parts.push(b);
      pos += b.length;
    };

    pushStr('%PDF-1.4\n');
    // 1: Catalog, 2: Pages
    offsets.push(pos);
    pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

    const numPages = pageEntries.length;
    // Object IDs: 3..3+3*n-1 => for each page i: pageObj = 3+i*3, imgObj = 4+i*3, cntObj = 5+i*3
    const kids = pageEntries.map((_, i) => `${3 + i * 3} 0 R`).join(' ');
    offsets.push(pos);
    pushStr(`2 0 obj\n<< /Type /Pages /Kids [${kids}] /Count ${numPages} >>\nendobj\n`);

    pageEntries.forEach((p, i) => {
      const pageObjId = 3 + i * 3;
      const imgObjId = 4 + i * 3;
      const cntObjId = 5 + i * 3;

      offsets.push(pos);
      pushStr(
        `${pageObjId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${p.pageW} ${p.pageH}] /Resources << /XObject << /Im0 ${imgObjId} 0 R >> >> /Contents ${cntObjId} 0 R >>\nendobj\n`
      );

      const head = `${imgObjId} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.bytes.length} >>\nstream\n`;
      offsets.push(pos);
      pushStr(head);
      pushBytes(p.bytes);
      pushStr('\nendstream\nendobj\n');

      offsets.push(pos);
      pushStr(`${cntObjId} 0 obj\n<< /Length ${p.stream.length} >>\nstream\n${p.stream}\nendstream\nendobj\n`);
    });

    const totalObjs = 2 + numPages * 3;
    const xrefStart = pos;
    const pad10 = (n) => String(n).padStart(10, '0');
    let xref = `xref\n0 ${totalObjs + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i <= totalObjs; i++) {
      xref += `${pad10(offsets[i])} 00000 n \n`;
    }
    xref += `trailer\n<< /Size ${totalObjs + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;
    pushStr(xref);

    const out = new Uint8Array(pos);
    let p = 0;
    parts.forEach((b) => {
      out.set(b, p);
      p += b.length;
    });
    return new Blob([out], { type: 'application/pdf' });
  }

  function initDocScanner() {
    const root = document.getElementById(ROOT_ID);
    if (!root || root.dataset.srScannerMounted === '1') return;
    root.dataset.srScannerMounted = '1';

    const state = {
      pages: [], // { name, img, rotation, flipX, flipY, zoom, panX, panY, filterMode, contrast, brightness, docEnhance }
      activeIdx: -1,
      outBlob: null,
      outFmt: 'PDF',
      gesture: null,
      lastTap: 0
    };

    root.innerHTML = `
      <style>
        .sr-sc-wrap { background:#F5F7FB; color:#172033; border-radius:14px; padding:12px; display:flex; flex-direction:column; gap:12px; font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif; }
        .sr-sc-card { background:#FFFFFF; border:1px solid #E2E8F0; border-radius:12px; padding:12px; box-shadow:0 2px 6px rgba(23,32,51,0.04); }
        .sr-sc-head { background:#0866F5; color:#FFFFFF; border-radius:12px; padding:12px 14px; }
        .sr-sc-title { margin:0; font-size:17px; font-weight:700; }
        .sr-sc-sub { margin:3px 0 0; font-size:12px; opacity:0.92; }
        .sr-sc-sec { margin:0 0 8px; font-size:12px; font-weight:700; text-transform:uppercase; letter-spacing:0.4px; color:#334155; }
        .sr-sc-row3 { display:grid; grid-template-columns:repeat(3,1fr); gap:8px; }
        .sr-sc-row2 { display:grid; grid-template-columns:repeat(2,1fr); gap:8px; }
        .sr-sc-flex { display:flex; flex-wrap:wrap; gap:6px; }
        .sr-sc-btn { border:1px solid #CBD5E1; background:#FFFFFF; color:#172033; border-radius:9px; padding:8px 10px; font-size:12px; font-weight:600; cursor:pointer; }
        .sr-sc-btn.primary { background:#0866F5; border-color:#0866F5; color:#FFFFFF; }
        .sr-sc-btn.soft { background:#EEF4FF; border-color:#BFDBFE; color:#0866F5; }
        .sr-sc-btn.warn { background:#FEF3C7; border-color:#F59E0B; color:#92400E; }
        .sr-sc-input, .sr-sc-select { width:100%; height:36px; border:1px solid #CBD5E1; border-radius:9px; padding:0 10px; font-size:13px; background:#FFFFFF; color:#172033; }
        .sr-sc-stage { position:relative; width:100%; height:310px; border:1px solid #CBD5E1; border-radius:12px; background:#0F172A; overflow:hidden; display:flex; align-items:center; justify-content:center; touch-action:none; }
        .sr-sc-canvas { max-width:100%; max-height:100%; transform-origin:center center; }
        .sr-sc-pages { display:flex; gap:6px; overflow-x:auto; padding-top:6px; }
        .sr-sc-chip { padding:6px 10px; border-radius:8px; border:1px solid #CBD5E1; background:#F8FAFC; font-size:12px; font-weight:600; cursor:pointer; white-space:nowrap; }
        .sr-sc-chip.active { background:#0866F5; border-color:#0866F5; color:#FFFFFF; }
        .sr-sc-meta { display:grid; grid-template-columns:repeat(2,1fr); gap:6px; font-size:12px; background:#F8FAFC; padding:8px; border-radius:8px; border:1px solid #E2E8F0; margin-top:8px; }
      </style>

      <div class="sr-sc-wrap">
        <div class="sr-sc-head">
          <h2 class="sr-sc-title">Document Scanner Studio</h2>
          <p class="sr-sc-sub">Multi-Page Scan | Doc Enhance | Rotate &amp; Zoom | PDF &amp; Image Export</p>
        </div>

        <div class="sr-sc-card">
          <p class="sr-sc-sec">Capture or Add Document Pages</p>
          <div class="sr-sc-row3">
            <button type="button" class="sr-sc-btn primary" id="scCamBtn">Camera</button>
            <button type="button" class="sr-sc-btn soft" id="scGalBtn">Gallery</button>
            <button type="button" class="sr-sc-btn" id="scFilesBtn">Files</button>
          </div>
          <input type="file" id="scCamInput" accept="image/*" capture="environment" hidden />
          <input type="file" id="scGalInput" accept="image/jpeg,image/png,image/webp" multiple hidden />
          <input type="file" id="scFileInput" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" multiple hidden />
          <div id="scPageStrip" class="sr-sc-pages"></div>
        </div>

        <div class="sr-sc-card">
          <p class="sr-sc-sec">Scan Preview (Pinch Zoom | Twist Rotate | Drag | Double-Tap Reset)</p>
          <div class="sr-sc-stage" id="scStage">
            <canvas id="scPreviewCanvas" class="sr-sc-canvas"></canvas>
          </div>
        </div>

        <div class="sr-sc-card">
          <p class="sr-sc-sec">Transform &amp; Document Clarity</p>
          <div class="sr-sc-flex" style="margin-bottom:8px;">
            <button type="button" class="sr-sc-btn" id="scRotL">-90 deg</button>
            <button type="button" class="sr-sc-btn" id="scRotR">+90 deg</button>
            <button type="button" class="sr-sc-btn" id="scFlipH">Flip H</button>
            <button type="button" class="sr-sc-btn" id="scFlipV">Flip V</button>
            <button type="button" class="sr-sc-btn" id="scZoomIn">+ Zoom</button>
            <button type="button" class="sr-sc-btn" id="scZoomOut">- Zoom</button>
            <button type="button" class="sr-sc-btn warn" id="scReset">Reset</button>
            <button type="button" class="sr-sc-btn" id="scDelPage">Remove Page</button>
          </div>
          <div class="sr-sc-row2" style="margin-bottom:8px;">
            <select id="scFilterSelect" class="sr-sc-select">
              <option value="doc_clean">Document Clean (High Contrast)</option>
              <option value="natural">Natural Color</option>
              <option value="grayscale">Grayscale Scan</option>
              <option value="bw">Black &amp; White Text</option>
            </select>
            <select id="scTargetKbSelect" class="sr-sc-select">
              <option value="">Target KB (Auto)</option>
              <option value="100">100 KB</option>
              <option value="150">150 KB</option>
              <option value="200">200 KB</option>
              <option value="300">300 KB</option>
              <option value="500">500 KB</option>
              <option value="1024">1 MB</option>
            </select>
          </div>
          <label style="display:flex;align-items:center;gap:6px;font-size:12px;">
            <input type="checkbox" id="scWhitenChk" checked />
            <span>Whiten light paper background while keeping ink sharp</span>
          </label>
        </div>

        <div class="sr-sc-card">
          <p class="sr-sc-sec">Scan &amp; Export</p>
          <div class="sr-sc-row2" style="margin-bottom:8px;">
            <select id="scFmtSelect" class="sr-sc-select">
              <option value="PDF">PDF (All Pages)</option>
              <option value="JPG">JPG (Active Page)</option>
              <option value="PNG">PNG (Active Page)</option>
            </select>
            <input type="text" id="scFileName" class="sr-sc-input" value="Scanned_Document" placeholder="Filename" />
          </div>
          <button type="button" class="sr-sc-btn primary" id="scProcessBtn" style="width:100%;padding:10px;font-size:14px;">
            Process Scan
          </button>
          <div id="scStats" class="sr-sc-meta"></div>
          <div class="sr-sc-row2" style="margin-top:8px;">
            <button type="button" class="sr-sc-btn primary" id="scDownloadBtn">Download</button>
            <button type="button" class="sr-sc-btn soft" id="scShareBtn">Share</button>
          </div>
        </div>
      </div>
    `;

    const el = {
      camBtn: root.querySelector('#scCamBtn'),
      galBtn: root.querySelector('#scGalBtn'),
      filesBtn: root.querySelector('#scFilesBtn'),
      camInput: root.querySelector('#scCamInput'),
      galInput: root.querySelector('#scGalInput'),
      fileInput: root.querySelector('#scFileInput'),
      pageStrip: root.querySelector('#scPageStrip'),
      stage: root.querySelector('#scStage'),
      canvas: root.querySelector('#scPreviewCanvas'),
      rotL: root.querySelector('#scRotL'),
      rotR: root.querySelector('#scRotR'),
      flipH: root.querySelector('#scFlipH'),
      flipV: root.querySelector('#scFlipV'),
      zoomIn: root.querySelector('#scZoomIn'),
      zoomOut: root.querySelector('#scZoomOut'),
      reset: root.querySelector('#scReset'),
      delPage: root.querySelector('#scDelPage'),
      filterSelect: root.querySelector('#scFilterSelect'),
      targetKbSelect: root.querySelector('#scTargetKbSelect'),
      whitenChk: root.querySelector('#scWhitenChk'),
      fmtSelect: root.querySelector('#scFmtSelect'),
      fileName: root.querySelector('#scFileName'),
      processBtn: root.querySelector('#scProcessBtn'),
      stats: root.querySelector('#scStats'),
      downloadBtn: root.querySelector('#scDownloadBtn'),
      shareBtn: root.querySelector('#scShareBtn')
    };

    const getPage = () => (state.activeIdx >= 0 ? state.pages[state.activeIdx] : null);

    function getFilterCss(p) {
      if (!p) return 'none';
      if (p.filterMode === 'grayscale') return 'grayscale(100%) contrast(120%) brightness(105%)';
      if (p.filterMode === 'bw') return 'grayscale(100%) contrast(195%) brightness(108%)';
      if (p.filterMode === 'natural') return 'none';
      return 'contrast(122%) brightness(106%) saturate(92%)';
    }

    function renderPageStrip() {
      if (!state.pages.length) {
        el.pageStrip.innerHTML = '<span style="font-size:12px;color:#64748B;">No pages added yet.</span>';
        return;
      }
      el.pageStrip.innerHTML = state.pages
        .map(
          (pg, i) =>
            `<button type="button" class="sr-sc-chip ${i === state.activeIdx ? 'active' : ''}" data-pidx="${i}">Page ${i + 1}</button>`
        )
        .join('');
      el.pageStrip.querySelectorAll('[data-pidx]').forEach((b) => {
        b.addEventListener('click', () => {
          state.activeIdx = Number(b.getAttribute('data-pidx'));
          syncControlsToPage();
          renderPreview();
          renderPageStrip();
        });
      });
    }

    function syncControlsToPage() {
      const p = getPage();
      if (!p) return;
      el.filterSelect.value = p.filterMode;
      el.whitenChk.checked = p.whiten;
    }

    function renderPreview() {
      const ctx = el.canvas.getContext('2d');
      const p = getPage();
      if (!p || !p.img) {
        el.canvas.width = 260;
        el.canvas.height = 200;
        ctx.clearRect(0, 0, 260, 200);
        ctx.fillStyle = '#CBD5E1';
        ctx.font = '13px sans-serif';
        ctx.fillText('Capture or select a document page', 20, 102);
        el.canvas.style.transform = '';
        return;
      }

      const maxW = Math.max(220, el.stage.clientWidth - 20);
      const maxH = Math.max(220, el.stage.clientHeight - 20);
      const iw = p.img.naturalWidth || 800;
      const ih = p.img.naturalHeight || 1000;
      const fit = Math.min(maxW / iw, maxH / ih);

      el.canvas.width = Math.max(1, Math.round(iw * fit));
      el.canvas.height = Math.max(1, Math.round(ih * fit));

      ctx.save();
      ctx.filter = getFilterCss(p);
      ctx.drawImage(p.img, 0, 0, el.canvas.width, el.canvas.height);
      ctx.restore();

      el.canvas.style.transform = `translate(${p.panX}px, ${p.panY}px) rotate(${p.rotation % 360}deg) scale(${p.zoom * p.flipX}, ${p.zoom * p.flipY})`;
    }

    function renderFullPageCanvas(p) {
      const iw = p.img.naturalWidth || 1240;
      const ih = p.img.naturalHeight || 1754;
      const scaleOut = Math.min(1, 1800 / Math.max(iw, ih));
      const w = Math.max(300, Math.round(iw * scaleOut));
      const h = Math.max(300, Math.round(ih * scaleOut));

      const out = document.createElement('canvas');
      out.width = w;
      out.height = h;
      const ctx = out.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.translate(w / 2 + p.panX * 0.6, h / 2 + p.panY * 0.6);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.scale(p.zoom * p.flipX, p.zoom * p.flipY);
      ctx.filter = getFilterCss(p);
      ctx.drawImage(p.img, -w / 2, -h / 2, w, h);
      ctx.restore();

      if (p.whiten) {
        const imgData = ctx.getImageData(0, 0, w, h);
        const d = imgData.data;
        for (let i = 0; i < d.length; i += 4) {
          const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
          if (lum > 190) {
            d[i] = 255; d[i + 1] = 255; d[i + 2] = 255;
          }
        }
        ctx.putImageData(imgData, 0, 0);
      }
      return out;
    }

    async function compressImageBlob(canvas, mime, targetKb) {
      const makeBlob = (q) =>
        new Promise((res) => {
          if (mime === 'image/png') canvas.toBlob(res, mime);
          else canvas.toBlob(res, mime, Math.min(1, Math.max(0.1, q / 100)));
        });

      if (!targetKb || mime === 'image/png') return makeBlob(88);
      const limit = targetKb * 1024;
      let lo = 15, hi = 92, best = await makeBlob(hi);
      for (let i = 0; i < 6; i++) {
        const mid = Math.round((lo + hi) / 2);
        const b = await makeBlob(mid);
        if (!b) break;
        if (b.size <= limit) { best = b; lo = mid + 1; }
        else { hi = mid - 1; }
      }
      return best;
    }

    async function processScan() {
      if (!state.pages.length) {
        alert('Please add a document image first.');
        return;
      }
      const fmt = el.fmtSelect.value;
      const kb = Number(el.targetKbSelect.value) || null;
      state.outFmt = fmt;

      if (fmt === 'PDF') {
        const canvases = state.pages.map(renderFullPageCanvas);
        state.outBlob = pagesToPdfBlob(canvases);
      } else {
        const pg = getPage() || state.pages[0];
        const c = renderFullPageCanvas(pg);
        const mime = fmt === 'PNG' ? 'image/png' : 'image/jpeg';
        state.outBlob = await compressImageBlob(c, mime, kb);
      }

      el.stats.innerHTML = `
        <div><strong>Pages:</strong> ${state.pages.length}</div>
        <div><strong>Output Size:</strong> ${formatKb(state.outBlob?.size || 0)}</div>
        <div><strong>Format:</strong> ${fmt}</div>
        <div><strong>Status:</strong> Ready</div>
      `;
    }

    function addFiles(fileList) {
      const files = Array.from(fileList || []).filter(Boolean);
      if (!files.length) return;
      files.forEach((f) => {
        const reader = new FileReader();
        reader.onload = () => {
          const img = new Image();
          img.onload = () => {
            state.pages.push({
              name: f.name,
              img,
              rotation: 0,
              flipX: 1,
              flipY: 1,
              zoom: 1,
              panX: 0,
              panY: 0,
              filterMode: el.filterSelect.value,
              whiten: el.whitenChk.checked
            });
            state.activeIdx = state.pages.length - 1;
            syncControlsToPage();
            renderPageStrip();
            renderPreview();
          };
          img.src = String(reader.result);
        };
        reader.readAsDataURL(f);
      });
    }

    el.camBtn.addEventListener('click', () => el.camInput.click());
    el.galBtn.addEventListener('click', () => el.galInput.click());
    el.filesBtn.addEventListener('click', () => el.fileInput.click());
    el.camInput.addEventListener('change', (e) => addFiles(e.target.files));
    el.galInput.addEventListener('change', (e) => addFiles(e.target.files));
    el.fileInput.addEventListener('change', (e) => addFiles(e.target.files));

    const getAng = (a, b) => (Math.atan2(b.clientY - a.clientY, b.clientX - a.clientX) * 180) / Math.PI;
    const getDst = (a, b) => Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY);

    el.stage.addEventListener('touchstart', (e) => {
      const p = getPage();
      if (!p) return;
      const now = Date.now();
      if (now - state.lastTap < 280 && e.touches.length === 1) {
        p.rotation = 0; p.zoom = 1; p.panX = 0; p.panY = 0;
        renderPreview();
        return;
      }
      state.lastTap = now;
      if (e.touches.length === 2) {
        e.preventDefault();
        state.gesture = { m: 'pr', a0: getAng(e.touches[0], e.touches[1]), r0: p.rotation, d0: getDst(e.touches[0], e.touches[1]), z0: p.zoom };
      } else if (e.touches.length === 1) {
        state.gesture = { m: 'dr', x0: e.touches[0].clientX, y0: e.touches[0].clientY, px0: p.panX, py0: p.panY };
      }
    }, { passive: false });

    el.stage.addEventListener('touchmove', (e) => {
      const p = getPage();
      if (!p || !state.gesture) return;
      if (e.touches.length === 2 && state.gesture.m === 'pr') {
        e.preventDefault();
        p.rotation = (state.gesture.r0 + (getAng(e.touches[0], e.touches[1]) - state.gesture.a0)) % 360;
        p.zoom = Math.min(4, Math.max(0.4, state.gesture.z0 * (getDst(e.touches[0], e.touches[1]) / Math.max(1, state.gesture.d0))));
        renderPreview();
      } else if (e.touches.length === 1 && state.gesture.m === 'dr') {
        e.preventDefault();
        p.panX = state.gesture.px0 + (e.touches[0].clientX - state.gesture.x0);
        p.panY = state.gesture.py0 + (e.touches[0].clientY - state.gesture.y0);
        renderPreview();
      }
    }, { passive: false });

    el.stage.addEventListener('touchend', () => { state.gesture = null; });

    el.rotL.addEventListener('click', () => { const p = getPage(); if (p) { p.rotation = (p.rotation - 90) % 360; renderPreview(); } });
    el.rotR.addEventListener('click', () => { const p = getPage(); if (p) { p.rotation = (p.rotation + 90) % 360; renderPreview(); } });
    el.flipH.addEventListener('click', () => { const p = getPage(); if (p) { p.flipX *= -1; renderPreview(); } });
    el.flipV.addEventListener('click', () => { const p = getPage(); if (p) { p.flipY *= -1; renderPreview(); } });
    el.zoomIn.addEventListener('click', () => { const p = getPage(); if (p) { p.zoom = Math.min(4, +(p.zoom + 0.15).toFixed(2)); renderPreview(); } });
    el.zoomOut.addEventListener('click', () => { const p = getPage(); if (p) { p.zoom = Math.max(0.4, +(p.zoom - 0.15).toFixed(2)); renderPreview(); } });
    el.reset.addEventListener('click', () => { const p = getPage(); if (p) { p.rotation = 0; p.flipX = 1; p.flipY = 1; p.zoom = 1; p.panX = 0; p.panY = 0; renderPreview(); } });

    el.delPage.addEventListener('click', () => {
      if (state.activeIdx < 0) return;
      state.pages.splice(state.activeIdx, 1);
      state.activeIdx = state.pages.length ? Math.min(state.activeIdx, state.pages.length - 1) : -1;
      renderPageStrip();
      renderPreview();
    });

    el.filterSelect.addEventListener('change', () => { const p = getPage(); if (p) { p.filterMode = el.filterSelect.value; renderPreview(); } });
    el.whitenChk.addEventListener('change', () => { const p = getPage(); if (p) { p.whiten = el.whitenChk.checked; } });
    el.processBtn.addEventListener('click', processScan);

    async function getFilePayload() {
      if (!state.outBlob) await processScan();
      if (!state.outBlob) return null;
      const base = sanitizeName(el.fileName.value, 'Scanned_Document');
      const ext = state.outFmt === 'PDF' ? 'pdf' : state.outFmt === 'PNG' ? 'png' : 'jpg';
      return { blob: state.outBlob, fileName: `${base}.${ext}` };
    }

    el.downloadBtn.addEventListener('click', async () => {
      const pay = await getFilePayload();
      if (!pay) return;
      const url = URL.createObjectURL(pay.blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = pay.fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2500);
    });

    el.shareBtn.addEventListener('click', async () => {
      const pay = await getFilePayload();
      if (!pay) return;
      try {
        const f = new File([pay.blob], pay.fileName, { type: pay.blob.type });
        if (navigator.share && (!navigator.canShare || navigator.canShare({ files: [f] }))) {
          await navigator.share({ files: [f], title: pay.fileName });
          return;
        }
      } catch (_) {}
      el.downloadBtn.click();
    });

    renderPageStrip();
    renderPreview();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDocScanner);
  } else {
    initDocScanner();
  }
})();
