(function () {
  const ROOT_ID = 'pdf-toolkit-root';
  const PDFJS_SRC = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
  const PDFJS_WORKER = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

  function loadPdfJs() {
    return new Promise((resolve, reject) => {
      if (window.pdfjsLib) {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
        resolve(window.pdfjsLib);
        return;
      }
      const existing = document.querySelector('script[data-sr-pdfjs="1"]');
      if (existing) {
        existing.addEventListener('load', () => {
          if (window.pdfjsLib) {
            window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
            resolve(window.pdfjsLib);
          } else reject(new Error('pdfjsLib unavailable'));
        });
        existing.addEventListener('error', reject);
        return;
      }
      const s = document.createElement('script');
      s.src = PDFJS_SRC;
      s.async = true;
      s.dataset.srPdfjs = '1';
      s.onload = () => {
        if (window.pdfjsLib) {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
          resolve(window.pdfjsLib);
        } else reject(new Error('pdfjsLib failed to load'));
      };
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  function sanitizeName(name, fallback = 'Signed_PDF_Page') {
    const cleaned = String(name || fallback)
      .trim()
      .replace(/[^a-zA-Z0-9._-]/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_+|_+$/g, '');
    return cleaned || fallback;
  }

  function canvasToSinglePagePdfBlob(canvas) {
    const imgData = canvas.toDataURL('image/jpeg', 0.92);
    const w = Math.max(200, canvas.width || 800);
    const h = Math.max(200, canvas.height || 1000);
    const b64 = imgData.split(',')[1] || '';
    const bin = atob(b64);
    const jpegBytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) jpegBytes[i] = bin.charCodeAt(i);

    const pdfW = Math.max(72, Math.round((w * 72) / 96));
    const pdfH = Math.max(72, Math.round((h * 72) / 96));
    const streamCmd = `q ${pdfW} 0 0 ${pdfH} 0 0 cm /Im0 Do Q`;

    const header = '%PDF-1.4\n';
    const obj1 = '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n';
    const obj2 = '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n';
    const obj3 = `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pdfW} ${pdfH}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`;
    const obj4Head = `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`;
    const obj4Tail = '\nendstream\nendobj\n';
    const obj5 = `5 0 obj\n<< /Length ${streamCmd.length} >>\nstream\n${streamCmd}\nendstream\nendobj\n`;

    const enc = new TextEncoder();
    const bHeader = enc.encode(header);
    const b1 = enc.encode(obj1);
    const b2 = enc.encode(obj2);
    const b3 = enc.encode(obj3);
    const b4Head = enc.encode(obj4Head);
    const b4Tail = enc.encode(obj4Tail);
    const b5 = enc.encode(obj5);

    let offset = bHeader.length;
    const off1 = offset; offset += b1.length;
    const off2 = offset; offset += b2.length;
    const off3 = offset; offset += b3.length;
    const off4 = offset; offset += b4Head.length + jpegBytes.length + b4Tail.length;
    const off5 = offset; offset += b5.length;
    const xrefStart = offset;

    const pad10 = (n) => String(n).padStart(10, '0');
    const xref =
      'xref\n0 6\n' +
      '0000000000 65535 f \n' +
      `${pad10(off1)} 00000 n \n` +
      `${pad10(off2)} 00000 n \n` +
      `${pad10(off3)} 00000 n \n` +
      `${pad10(off4)} 00000 n \n` +
      `${pad10(off5)} 00000 n \n` +
      `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

    const bXref = enc.encode(xref);
    const out = new Uint8Array(offset + bXref.length);
    let p = 0;
    const write = (bytes) => { out.set(bytes, p); p += bytes.length; };
    write(bHeader); write(b1); write(b2); write(b3); write(b4Head);
    write(jpegBytes); write(b4Tail); write(b5); write(bXref);

    return new Blob([out], { type: 'application/pdf' });
  }

  function initPdfToolkit() {
    const root = document.getElementById(ROOT_ID);
    if (!root || root.dataset.srPdfMounted === '1') return;
    root.dataset.srPdfMounted = '1';

    root.innerHTML = `
      <style>
        .sr-pdf-wrap { background:#F5F7FB; color:#172033; border-radius:14px; padding:12px; display:flex; flex-direction:column; gap:12px; font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif; }
        .sr-pdf-card { background:#FFFFFF; border:1px solid #E2E8F0; border-radius:12px; padding:12px; box-shadow:0 2px 6px rgba(23,32,51,0.04); }
        .sr-pdf-head { background:#0866F5; color:#FFFFFF; border-radius:12px; padding:12px 14px; }
        .sr-pdf-title { margin:0; font-size:17px; font-weight:700; }
        .sr-pdf-sub { margin:3px 0 0; font-size:12px; opacity:0.92; }
        .sr-pdf-row { display:flex; flex-wrap:wrap; gap:8px; align-items:center; }
        .sr-pdf-btn { border:1px solid #CBD5E1; background:#FFFFFF; color:#172033; border-radius:9px; padding:8px 11px; font-size:12px; font-weight:600; cursor:pointer; }
        .sr-pdf-btn.primary { background:#0866F5; border-color:#0866F5; color:#FFFFFF; }
        .sr-pdf-btn.soft { background:#EEF4FF; border-color:#BFDBFE; color:#0866F5; }
        .sr-pdf-btn:disabled { opacity:0.5; cursor:not-allowed; }
        .sr-pdf-input { flex:1; min-width:140px; height:36px; border:1px solid #CBD5E1; border-radius:9px; padding:0 10px; font-size:13px; background:#FFFFFF; color:#172033; }
        .sr-pdf-stage { position:relative; width:100%; min-height:280px; max-height:65vh; overflow:auto; border:1px solid #CBD5E1; border-radius:12px; background:#FFFFFF; }
        #srPdfPageCanvas { display:block; max-width:100%; height:auto; }
        #srPdfSignCanvas { position:absolute; left:0; top:0; width:100%; height:100%; touch-action:none; }
      </style>

      <div class="sr-pdf-wrap">
        <div class="sr-pdf-head">
          <h2 class="sr-pdf-title">PDF Viewer, Search &amp; Sign Studio</h2>
          <p class="sr-pdf-sub">Open PDF | Search Text | Draw Sign | Export PNG / PDF</p>
        </div>

        <div class="sr-pdf-card">
          <div class="sr-pdf-row" style="margin-bottom:8px;">
            <label class="sr-pdf-btn primary" style="cursor:pointer;">
              Select PDF
              <input type="file" id="srPdfFileInput" accept="application/pdf,.pdf" hidden />
            </label>
            <input type="text" id="srPdfSearchInput" class="sr-pdf-input" placeholder="Search text in PDF..." />
            <button type="button" id="srPdfSearchBtn" class="sr-pdf-btn soft" disabled>Find</button>
          </div>
          <div id="srPdfStatus" style="font-size:12px;color:#475569;">Load a PDF file to view, search, or sign.</div>
        </div>

        <div class="sr-pdf-card">
          <div class="sr-pdf-row" style="margin-bottom:8px;justify-content:space-between;">
            <div class="sr-pdf-row">
              <button type="button" id="srPdfPrevBtn" class="sr-pdf-btn" disabled>&lt; Prev</button>
              <span id="srPdfPageInfo" style="font-size:12px;font-weight:700;">0 / 0</span>
              <button type="button" id="srPdfNextBtn" class="sr-pdf-btn" disabled>Next &gt;</button>
            </div>
            <div class="sr-pdf-row">
              <button type="button" id="srPdfClearSignBtn" class="sr-pdf-btn" disabled>Clear Sign</button>
              <button type="button" id="srPdfSavePngBtn" class="sr-pdf-btn soft" disabled>Save PNG</button>
              <button type="button" id="srPdfSavePdfBtn" class="sr-pdf-btn primary" disabled>Save PDF</button>
            </div>
          </div>

          <input type="text" id="srPdfFileName" class="sr-pdf-input" value="Signed_PDF_Page" placeholder="Output filename" style="width:100%;margin-bottom:8px;" />

          <div class="sr-pdf-stage" id="srPdfStage">
            <canvas id="srPdfPageCanvas"></canvas>
            <canvas id="srPdfSignCanvas"></canvas>
          </div>
        </div>
      </div>
    `;

    const el = {
      fileInput: root.querySelector('#srPdfFileInput'),
      searchInput: root.querySelector('#srPdfSearchInput'),
      searchBtn: root.querySelector('#srPdfSearchBtn'),
      status: root.querySelector('#srPdfStatus'),
      prevBtn: root.querySelector('#srPdfPrevBtn'),
      nextBtn: root.querySelector('#srPdfNextBtn'),
      pageInfo: root.querySelector('#srPdfPageInfo'),
      clearSignBtn: root.querySelector('#srPdfClearSignBtn'),
      savePngBtn: root.querySelector('#srPdfSavePngBtn'),
      savePdfBtn: root.querySelector('#srPdfSavePdfBtn'),
      fileName: root.querySelector('#srPdfFileName'),
      pageCanvas: root.querySelector('#srPdfPageCanvas'),
      signCanvas: root.querySelector('#srPdfSignCanvas')
    };

    const pageCtx = el.pageCanvas.getContext('2d');
    const signCtx = el.signCanvas.getContext('2d');

    let pdfDoc = null;
    let currentPage = 1;
    let drawing = false;

    async function renderPage(num) {
      if (!pdfDoc) return;
      const page = await pdfDoc.getPage(num);
      const viewport = page.getViewport({ scale: 1.35 });

      el.pageCanvas.width = Math.max(1, Math.round(viewport.width));
      el.pageCanvas.height = Math.max(1, Math.round(viewport.height));
      el.signCanvas.width = el.pageCanvas.width;
      el.signCanvas.height = el.pageCanvas.height;

      signCtx.lineWidth = 2.5;
      signCtx.lineCap = 'round';
      signCtx.lineJoin = 'round';
      signCtx.strokeStyle = '#0F172A';

      await page.render({ canvasContext: pageCtx, viewport }).promise;
      currentPage = num;
      el.pageInfo.textContent = `${currentPage} / ${pdfDoc.numPages}`;
      el.prevBtn.disabled = currentPage <= 1;
      el.nextBtn.disabled = currentPage >= pdfDoc.numPages;
      el.searchBtn.disabled = false;
      el.clearSignBtn.disabled = false;
      el.savePngBtn.disabled = false;
      el.savePdfBtn.disabled = false;
    }

    el.fileInput.addEventListener('change', async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      el.status.textContent = 'Loading PDF...';
      try {
        const pdfjs = await loadPdfJs();
        const buf = await f.arrayBuffer();
        pdfDoc = await pdfjs.getDocument({ data: buf }).promise;
        el.status.textContent = `Loaded: ${f.name} (${pdfDoc.numPages} pages)`;
        await renderPage(1);
      } catch (err) {
        el.status.textContent = `Could not load PDF: ${err?.message || 'Error'}`;
      }
    });

    el.prevBtn.addEventListener('click', () => {
      if (pdfDoc && currentPage > 1) renderPage(currentPage - 1);
    });

    el.nextBtn.addEventListener('click', () => {
      if (pdfDoc && currentPage < pdfDoc.numPages) renderPage(currentPage + 1);
    });

    el.searchBtn.addEventListener('click', async () => {
      const q = el.searchInput.value.trim().toLowerCase();
      if (!pdfDoc || !q) return;
      el.status.textContent = 'Searching...';
      const matches = [];
      for (let p = 1; p <= pdfDoc.numPages; p++) {
        const page = await pdfDoc.getPage(p);
        const tc = await page.getTextContent();
        const txt = tc.items.map((item) => item.str || '').join(' ').toLowerCase();
        if (txt.includes(q)) matches.push(p);
      }
      if (matches.length) {
        el.status.textContent = `Found "${el.searchInput.value.trim()}" on page(s): ${matches.join(', ')}`;
        await renderPage(matches[0]);
      } else {
        el.status.textContent = `No match found for "${el.searchInput.value.trim()}".`;
      }
    });

    function getPointerPt(evt) {
      const rect = el.signCanvas.getBoundingClientRect();
      const touch = evt.touches?.[0] || evt.changedTouches?.[0];
      const cx = touch ? touch.clientX : evt.clientX;
      const cy = touch ? touch.clientY : evt.clientY;
      return {
        x: ((cx - rect.left) / Math.max(1, rect.width)) * el.signCanvas.width,
        y: ((cy - rect.top) / Math.max(1, rect.height)) * el.signCanvas.height
      };
    }

    el.signCanvas.addEventListener('touchstart', (e) => {
      if (el.savePngBtn.disabled) return;
      e.preventDefault();
      drawing = true;
      const pt = getPointerPt(e);
      signCtx.beginPath();
      signCtx.moveTo(pt.x, pt.y);
    }, { passive: false });

    el.signCanvas.addEventListener('touchmove', (e) => {
      if (!drawing) return;
      e.preventDefault();
      const pt = getPointerPt(e);
      signCtx.lineTo(pt.x, pt.y);
      signCtx.stroke();
    }, { passive: false });

    el.signCanvas.addEventListener('mousedown', (e) => {
      if (el.savePngBtn.disabled) return;
      drawing = true;
      const pt = getPointerPt(e);
      signCtx.beginPath();
      signCtx.moveTo(pt.x, pt.y);
    });

    window.addEventListener('mousemove', (e) => {
      if (!drawing) return;
      const pt = getPointerPt(e);
      signCtx.lineTo(pt.x, pt.y);
      signCtx.stroke();
    });

    window.addEventListener('mouseup', () => { drawing = false; });
    window.addEventListener('touchend', () => { drawing = false; });

    el.clearSignBtn.addEventListener('click', () => {
      signCtx.clearRect(0, 0, el.signCanvas.width, el.signCanvas.height);
    });

    function buildMergedCanvas() {
      const out = document.createElement('canvas');
      out.width = el.pageCanvas.width || 800;
      out.height = el.pageCanvas.height || 1000;
      const ctx = out.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, out.width, out.height);
      if (el.pageCanvas.width && el.pageCanvas.height) ctx.drawImage(el.pageCanvas, 0, 0);
      if (el.signCanvas.width && el.signCanvas.height) ctx.drawImage(el.signCanvas, 0, 0);
      return out;
    }

    function triggerDownload(blob, fileName) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2500);
    }

    el.savePngBtn.addEventListener('click', async () => {
      const c = buildMergedCanvas();
      const blob = await new Promise((r) => c.toBlob(r, 'image/png'));
      const base = sanitizeName(el.fileName.value, `PDF_Page_${currentPage}`);
      if (blob) triggerDownload(blob, `${base}_p${currentPage}.png`);
    });

    el.savePdfBtn.addEventListener('click', () => {
      const c = buildMergedCanvas();
      const blob = canvasToSinglePagePdfBlob(c);
      const base = sanitizeName(el.fileName.value, `PDF_Page_${currentPage}`);
      triggerDownload(blob, `${base}_p${currentPage}.pdf`);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPdfToolkit);
  } else {
    initPdfToolkit();
  }
})();
