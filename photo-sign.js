(function () {
  const ROOT_ID = 'photo-studio-root';
  const STORAGE_PRESETS_KEY = 'sr_exam_presets_v2';
  const STORAGE_NOTIFS_KEY = 'sr_exam_notifs_v2';

  const EXAMS = [
    {
      id: 'upsc_cse',
      name: 'UPSC Civil Services (CSE)',
      notification: 'UPSC CSE Notice (Verify Current Notice)',
      sourceUrl: 'https://upsc.gov.in',
      notificationDate: 'Verify Latest Notice',
      lastVerified: '2026-12-01',
      verified: false,
      photo: { w: 350, h: 350, minKb: 20, maxKb: 300, formats: ['JPG', 'JPEG'], bg: 'White / Light' },
      signature: { w: 350, h: 150, minKb: 20, maxKb: 300, formats: ['JPG', 'JPEG'], bg: 'White' },
      thumb: { w: 350, h: 350, minKb: 20, maxKb: 300, formats: ['JPG', 'JPEG'], bg: 'White' }
    },
    {
      id: 'bpsc_cce_tre',
      name: 'BPSC (CCE / TRE)',
      notification: 'BPSC Advt. (Verify Latest Advt.)',
      sourceUrl: 'https://bpsc.bih.nic.in',
      notificationDate: 'Verify Latest Advt.',
      lastVerified: '2026-12-01',
      verified: false,
      photo: { w: 250, h: 250, minKb: 20, maxKb: 100, formats: ['JPG', 'JPEG'], bg: 'White / Light' },
      signature: { w: 220, h: 100, minKb: 10, maxKb: 50, formats: ['JPG', 'JPEG'], bg: 'White' },
      thumb: { w: 220, h: 100, minKb: 10, maxKb: 50, formats: ['JPG', 'JPEG'], bg: 'White' }
    },
    {
      id: 'ssc_cgl_chsl',
      name: 'SSC / SSC CGL / SSC CHSL',
      notification: 'SSC Examination Notice (Verify Current Notice)',
      sourceUrl: 'https://ssc.gov.in',
      notificationDate: 'Verify Latest Notice',
      lastVerified: '2026-12-01',
      verified: false,
      photo: { w: 200, h: 230, minKb: 20, maxKb: 50, formats: ['JPG', 'JPEG'], bg: 'Light / Plain' },
      signature: { w: 140, h: 60, minKb: 10, maxKb: 20, formats: ['JPG', 'JPEG'], bg: 'White' },
      thumb: { w: 240, h: 320, minKb: 20, maxKb: 50, formats: ['JPG', 'JPEG'], bg: 'White' }
    },
    {
      id: 'railway_rrb',
      name: 'Railway RRB (NTPC / Group D)',
      notification: 'RRB CEN Notice (Verify Current CEN)',
      sourceUrl: 'https://indianrailways.gov.in',
      notificationDate: 'Verify Latest CEN',
      lastVerified: '2026-12-01',
      verified: false,
      photo: { w: 350, h: 450, minKb: 30, maxKb: 70, formats: ['JPG', 'JPEG'], bg: 'White / Light' },
      signature: { w: 140, h: 60, minKb: 30, maxKb: 70, formats: ['JPG', 'JPEG'], bg: 'White' },
      thumb: { w: 240, h: 320, minKb: 30, maxKb: 70, formats: ['JPG', 'JPEG'], bg: 'White' }
    },
    {
      id: 'ibps_sbi',
      name: 'IBPS / SBI',
      notification: 'IBPS / SBI Recruitment Call Letter / Adv.',
      sourceUrl: '',
      notificationDate: 'Verify Latest Adv.',
      lastVerified: '2026-12-01',
      verified: false,
      photo: { w: 200, h: 230, minKb: 20, maxKb: 50, formats: ['JPG', 'JPEG'], bg: 'White / Light' },
      signature: { w: 140, h: 60, minKb: 10, maxKb: 20, formats: ['JPG', 'JPEG'], bg: 'White' },
      thumb: { w: 240, h: 320, minKb: 20, maxKb: 50, formats: ['JPG', 'JPEG'], bg: 'White' }
    },
    {
      id: 'neet_jee_cuet_ctet',
      name: 'NEET / JEE Main / CUET / CTET',
      notification: 'NTA / CBSE Exam Bulletin (Verify Current Bulletin)',
      sourceUrl: '',
      notificationDate: 'Verify Latest Bulletin',
      lastVerified: '2026-12-01',
      verified: false,
      photo: { w: 200, h: 230, minKb: 10, maxKb: 200, formats: ['JPG', 'JPEG'], bg: 'White / Light' },
      signature: { w: 140, h: 60, minKb: 4, maxKb: 30, formats: ['JPG', 'JPEG'], bg: 'White' },
      thumb: { w: 240, h: 320, minKb: 10, maxKb: 50, formats: ['JPG', 'JPEG'], bg: 'White' }
    },
    {
      id: 'bihar_police_stet_state',
      name: 'Bihar Police / Bihar STET / State Govt / Other Exams',
      notification: 'State Recruitment Adv. (Verify Current Adv.)',
      sourceUrl: '',
      notificationDate: 'Verify Latest Adv.',
      lastVerified: '2026-12-01',
      verified: false,
      photo: { w: 200, h: 230, minKb: 10, maxKb: 100, formats: ['JPG', 'JPEG'], bg: 'White / Light' },
      signature: { w: 140, h: 60, minKb: 5, maxKb: 50, formats: ['JPG', 'JPEG'], bg: 'White' },
      thumb: { w: 240, h: 320, minKb: 10, maxKb: 100, formats: ['JPG', 'JPEG'], bg: 'White' }
    }
  ];

  const DIM_PRESETS = [
    { label: 'Custom Dimensions', w: null, h: null },
    { label: '100 x 100 px', w: 100, h: 100 },
    { label: '200 x 230 px', w: 200, h: 230 },
    { label: '200 x 250 px', w: 200, h: 250 },
    { label: '300 x 300 px', w: 300, h: 300 },
    { label: '350 x 450 px', w: 350, h: 450 },
    { label: '400 x 400 px', w: 400, h: 400 },
    { label: '600 x 800 px', w: 600, h: 800 }
  ];

  const KB_PRESETS = [
    { label: 'Target KB (Auto)', kb: null },
    { label: '10 KB', kb: 10 },
    { label: '20 KB', kb: 20 },
    { label: '30 KB', kb: 30 },
    { label: '40 KB', kb: 40 },
    { label: '50 KB', kb: 50 },
    { label: '60 KB', kb: 60 },
    { label: '80 KB', kb: 80 },
    { label: '100 KB', kb: 100 },
    { label: '150 KB', kb: 150 },
    { label: '200 KB', kb: 200 },
    { label: '250 KB', kb: 250 },
    { label: '300 KB', kb: 300 },
    { label: '500 KB', kb: 500 },
    { label: '1 MB', kb: 1024 },
    { label: 'Custom KB', kb: 'custom' }
  ];

  window.SRExamData = {
    ROOT_ID,
    STORAGE_PRESETS_KEY,
    STORAGE_NOTIFS_KEY,
    EXAMS,
    DIM_PRESETS,
    KB_PRESETS
  };

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function saveJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (_) {}
  }

  function formatKb(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return '0.0 KB';
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function sanitizeFileName(name, fallback = 'Exam_Document') {
    const cleaned = String(name || fallback)
      .trim()
      .replace(/[^a-zA-Z0-9._-]/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_+|_+$/g, '');
    return cleaned || fallback;
  }

  function canvasToPdfBlob(canvas, opts = {}) {
    const imgData = canvas.toDataURL('image/jpeg', 0.92);
    const w = Math.max(100, canvas.width || 600);
    const h = Math.max(100, canvas.height || 700);
    const base64 = imgData.split(',')[1] || '';
    const binary = atob(base64);
    const jpegBytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) jpegBytes[i] = binary.charCodeAt(i);

    let pageW = Math.max(72, Math.round((w * 72) / 96));
    let pageH = Math.max(72, Math.round((h * 72) / 96));
    const margin = Math.max(0, Number(opts.marginPt ?? 18));

    if (opts.pageSize === 'a4') {
      pageW = 595;
      pageH = 842;
    } else if (opts.pageSize === 'custom' && opts.customW && opts.customH) {
      pageW = Math.max(120, Math.round((Number(opts.customW) * 72) / 96));
      pageH = Math.max(120, Math.round((Number(opts.customH) * 72) / 96));
    }

    if (opts.orientation === 'landscape' && pageW < pageH) [pageW, pageH] = [pageH, pageW];
    if (opts.orientation === 'portrait' && pageW > pageH) [pageW, pageH] = [pageH, pageW];

    const availW = Math.max(36, pageW - margin * 2);
    const availH = Math.max(36, pageH - margin * 2);
    const scale = opts.fitMode === 'stretch' ? 1 : Math.min(availW / pageW, availH / pageH);
    const drawW = Math.round(availW * scale);
    const drawH = Math.round(availH * scale);
    const x = Math.round((pageW - drawW) / 2);
    const y = Math.round((pageH - drawH) / 2);
    const streamCmd = `q ${drawW} 0 0 ${drawH} ${x} ${y} cm /Im0 Do Q`;

    const header = `%PDF-1.4\n`;
    const obj1 = `1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n`;
    const obj2 = `2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n`;
    const obj3 = `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`;
    const obj4Head = `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`;
    const obj4Tail = `\nendstream\nendobj\n`;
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
      `xref\n0 6\n` +
      `0000000000 65535 f \n` +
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

  window.SRExamCore = function initExamStudioPart1() {
    const root = document.getElementById(ROOT_ID);
    if (!root || root.dataset.srExamMounted === '1') return;
    root.dataset.srExamMounted = '1';

    let customPresets = loadJson(STORAGE_PRESETS_KEY, []);
    let savedNotifications = loadJson(STORAGE_NOTIFS_KEY, []);

    const state = {
      docType: 'photo',
      subDocLabel: 'Passport-size Photograph',
      thumbSide: 'Left Thumb',
      selectedExamId: EXAMS[0].id,
      searchQuery: '',
      originalImg: null,
      originalMeta: { width: 0, height: 0, sizeBytes: 0, format: '-' },
      undoStack: [],
      redoStack: [],
      rotationDeg: 0,
      flipX: 1,
      flipY: 1,
      zoom: 1,
      panX: 0,
      panY: 0,
      cropMode: 'free',
      outWidth: 200,
      outHeight: 230,
      lockAspect: true,
      targetKb: null,
      quality: 85,
      bgMode: 'white',
      customBgColor: '#ffffff',
      cleanPaper: false,
      brightness: 100,
      contrast: 100,
      saturation: 100,
      exposure: 100,
      sharpness: 0,
      grayscale: false,
      blackAndWhite: false,
      outputFormat: 'JPG',
      pdfPageSize: 'original',
      pdfOrientation: 'portrait',
      pdfFitMode: 'fit',
      pdfMarginPt: 18,
      fileName: 'Exam_Photo_50KB',
      processedCanvas: null,
      processedBlob: null,
      processedBytes: 0,
      actualQualityUsed: 85,
      compressionNote: '',
      validationReport: null,
      batchItems: [],
      gesture: null,
      lastTapTime: 0
    };

    const getAllExams = () => [...EXAMS, ...customPresets];
    const getActiveExam = () => getAllExams().find((e) => e.id === state.selectedExamId) || EXAMS[0];
    const getActiveSpec = () => {
      const ex = getActiveExam();
      if (state.docType === 'signature') return ex.signature;
      if (state.docType === 'thumb') return ex.thumb;
      return ex.photo;
    };

    root.innerHTML = `
      <style>
        .sr-exam-app { background:#F5F7FB; color:#172033; border-radius:14px; padding:12px; display:flex; flex-direction:column; gap:12px; font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif; }
        .sr-card { background:#FFFFFF; border:1px solid #E2E8F0; border-radius:12px; padding:12px; box-shadow:0 2px 6px rgba(23,32,51,0.04); }
        .sr-head-box { background:#0866F5; color:#FFFFFF; border-radius:12px; padding:12px 14px; display:flex; align-items:flex-start; justify-content:space-between; gap:10px; }
        .sr-head-title { margin:0; font-size:17px; font-weight:700; }
        .sr-head-sub { margin:3px 0 0; font-size:12px; opacity:0.92; }
        .sr-info-btn { width:30px; height:30px; border-radius:50%; border:1px solid rgba(255,255,255,0.45); background:rgba(255,255,255,0.15); color:#FFFFFF; font-weight:700; cursor:pointer; flex-shrink:0; }
        .sr-sec-title { margin:0 0 8px; font-size:12px; font-weight:700; text-transform:uppercase; letter-spacing:0.4px; color:#334155; }
        .sr-row-3 { display:grid; grid-template-columns:repeat(3,1fr); gap:8px; }
        .sr-row-2 { display:grid; grid-template-columns:repeat(2,1fr); gap:8px; }
        .sr-row-wrap { display:flex; flex-wrap:wrap; gap:6px; }
        .sr-btn { border:1px solid #CBD5E1; background:#FFFFFF; color:#172033; border-radius:9px; padding:8px 10px; font-size:12px; font-weight:600; cursor:pointer; transition:all 0.15s ease; }
        .sr-btn:hover { border-color:#0866F5; }
        .sr-btn.active, .sr-btn.primary { background:#0866F5; border-color:#0866F5; color:#FFFFFF; }
        .sr-btn.soft { background:#EEF4FF; border-color:#BFDBFE; color:#0866F5; }
        .sr-btn.warn { background:#FEF3C7; border-color:#F59E0B; color:#92400E; }
        .sr-btn.danger { background:#FEE2E2; border-color:#EF4444; color:#991B1B; }
        .sr-input, .sr-select { width:100%; height:36px; border:1px solid #CBD5E1; border-radius:9px; padding:0 10px; font-size:13px; background:#FFFFFF; color:#172033; }
        .sr-preview-box { position:relative; width:100%; height:290px; border:1px solid #CBD5E1; border-radius:12px; background:#E2E8F0; overflow:hidden; display:flex; align-items:center; justify-content:center; touch-action:none; }
        .sr-preview-canvas { max-width:100%; max-height:100%; transform-origin:center center; }
        .sr-crop-guide { position:absolute; inset:14px; border:1.5px dashed #0866F5; pointer-events:none; border-radius:8px; }
        .sr-meta-grid { display:grid; grid-template-columns:repeat(2,1fr); gap:6px; margin-top:8px; font-size:12px; background:#F8FAFC; padding:8px; border-radius:8px; border:1px solid #E2E8F0; }
        .sr-badge-ok { color:#15803D; background:#DCFCE7; padding:2px 8px; border-radius:999px; font-size:11px; font-weight:700; }
        .sr-badge-warn { color:#B45309; background:#FEF3C7; padding:2px 8px; border-radius:999px; font-size:11px; font-weight:700; }
        .sr-badge-err { color:#B91C1C; background:#FEE2E2; padding:2px 8px; border-radius:999px; font-size:11px; font-weight:700; }
        .sr-details summary { font-size:13px; font-weight:700; cursor:pointer; color:#172033; list-style:none; display:flex; justify-content:space-between; }
        .sr-details-body { margin-top:10px; display:flex; flex-direction:column; gap:8px; }
        .sr-slider-row { display:flex; flex-direction:column; gap:3px; font-size:12px; }
        .sr-compare-grid { display:grid; grid-template-columns:1fr 1fr; gap:8px; }
        .sr-compare-img { width:100%; max-height:180px; object-fit:contain; background:#F1F5F9; border-radius:8px; border:1px solid #E2E8F0; }
        .sr-sticky-cta { position:sticky; bottom:68px; z-index:20; background:rgba(255,255,255,0.96); backdrop-filter:blur(6px); border:1px solid #BFDBFE; border-radius:12px; padding:8px; box-shadow:0 6px 18px rgba(8,102,245,0.16); }
        .sr-val-item { font-size:12px; padding:6px 8px; border-radius:8px; border:1px solid #E2E8F0; margin-bottom:5px; display:flex; justify-content:space-between; gap:6px; }
      </style>

      <div class="sr-exam-app">
        <div class="sr-head-box">
          <div>
            <h2 class="sr-head-title">Exam Photo &amp; Document Resizer</h2>
            <p class="sr-head-sub">Resize | Compress | Convert | Validate | Share</p>
          </div>
          <button type="button" class="sr-info-btn" id="srInfoBtn" title="Instructions">i</button>
        </div>
        <div id="srInstructionsBox" class="sr-card" style="display:none;font-size:12px;">
          Choose document type (Photo / Signature / Thumb), select an exam preset, upload/capture image, adjust size/KB/format, tap Resize &amp; Compress, validate, and Download or Share. Always verify against the latest official notification.
        </div>

        <div class="sr-card">
          <p class="sr-sec-title">Document Type</p>
          <div class="sr-row-3" id="srDocTypeRow">
            <button type="button" class="sr-btn active" data-doctype="photo">PHOTO</button>
            <button type="button" class="sr-btn" data-doctype="signature">SIGNATURE</button>
            <button type="button" class="sr-btn" data-doctype="thumb">THUMB</button>
          </div>
          <div class="sr-row-2" style="margin-top:8px;">
            <select id="srSubDocSelect" class="sr-select"></select>
            <select id="srThumbSideSelect" class="sr-select" style="display:none;">
              <option value="Left Thumb">Left Thumb Impression</option>
              <option value="Right Thumb">Right Thumb Impression</option>
            </select>
          </div>
        </div>

        <div class="sr-card">
          <p class="sr-sec-title">Examination Preset</p>
          <input type="text" id="srExamSearch" class="sr-input" placeholder="Search exam (UPSC, BPSC, SSC, RRB, NEET, JEE, STET...)" style="margin-bottom:8px;" />
          <select id="srExamSelect" class="sr-select"></select>
          <div id="srExamSpecBox" class="sr-meta-grid"></div>
        </div>

        <div class="sr-card">
          <details class="sr-details" id="srNotifDetails">
            <summary><span>Notification Reader &amp; Custom Presets</span><span>v</span></summary>
            <div class="sr-details-body">
              <div class="sr-row-2">
                <label class="sr-btn soft" style="text-align:center;">
                  Upload Notification
                  <input type="file" id="srNotifFile" accept="application/pdf,.txt,.csv" hidden />
                </label>
                <button type="button" class="sr-btn" id="srClearNotifBtn">Clear</button>
              </div>
              <textarea id="srNotifText" class="sr-input" style="height:68px;padding:8px;" placeholder="Paste notification requirement text (e.g., 200x230 px, 20 to 50 KB)..."></textarea>
              <button type="button" class="sr-btn soft" id="srExtractNotifBtn">Extract Requirements</button>
              <div id="srExtractedReview" style="font-size:12px;"></div>

              <hr style="border:none;border-top:1px solid #E2E8F0;margin:4px 0;" />
              <strong>Custom Preset Manager (Local)</strong>
              <input type="text" id="srCustomPresetName" class="sr-input" placeholder="Preset Name" />
              <div class="sr-row-2">
                <input type="number" id="srCustomW" class="sr-input" placeholder="Width (px)" value="200" />
                <input type="number" id="srCustomH" class="sr-input" placeholder="Height (px)" value="230" />
              </div>
              <div class="sr-row-2">
                <input type="number" id="srCustomMinKb" class="sr-input" placeholder="Min KB" value="10" />
                <input type="number" id="srCustomMaxKb" class="sr-input" placeholder="Max KB" value="100" />
              </div>
              <button type="button" class="sr-btn primary" id="srSaveCustomPresetBtn">Save Preset</button>
              <div id="srSavedPresetsList" style="font-size:12px;"></div>
            </div>
          </details>
        </div>

        <div class="sr-card">
          <p class="sr-sec-title">Upload Image</p>
          <div class="sr-row-3">
            <button type="button" class="sr-btn primary" id="srGalleryBtn">Gallery</button>
            <button type="button" class="sr-btn soft" id="srCameraBtn">Camera</button>
            <button type="button" class="sr-btn" id="srFilesBtn">Files</button>
          </div>
          <input type="file" id="srFileGallery" accept="image/jpeg,image/png,image/webp" multiple hidden />
          <input type="file" id="srFileCamera" accept="image/*" capture="environment" hidden />
          <input type="file" id="srFileBrowse" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" multiple hidden />
          <div id="srOrigMetaBox" class="sr-meta-grid">
            <div><strong>Width:</strong> <span id="srOrigW">-</span></div>
            <div><strong>Height:</strong> <span id="srOrigH">-</span></div>
            <div><strong>Size:</strong> <span id="srOrigSize">-</span></div>
            <div><strong>Format:</strong> <span id="srOrigFmt">-</span></div>
          </div>
          <div id="srBatchStrip" style="margin-top:8px;font-size:12px;"></div>
        </div>

        <div class="sr-card">
          <p class="sr-sec-title">Image Preview (Pinch Zoom | Twist Rotate | Drag | Double-Tap Reset)</p>
          <div class="sr-preview-box" id="srPreviewStage">
            <canvas id="srPreviewCanvas" class="sr-preview-canvas"></canvas>
            <div class="sr-crop-guide" id="srCropGuide"></div>
          </div>
        </div>

        <div class="sr-card">
          <p class="sr-sec-title">Rotate, Flip, Zoom, Pan &amp; Crop</p>
          <div class="sr-row-wrap" style="margin-bottom:8px;">
            <button type="button" class="sr-btn" id="srRotLeftBtn">-90 deg</button>
            <button type="button" class="sr-btn" id="srRotRightBtn">+90 deg</button>
            <button type="button" class="sr-btn" id="srFlipHBtn">Flip H</button>
            <button type="button" class="sr-btn" id="srFlipVBtn">Flip V</button>
            <button type="button" class="sr-btn" id="srZoomInBtn">+ Zoom</button>
            <button type="button" class="sr-btn" id="srZoomOutBtn">- Zoom</button>
            <button type="button" class="sr-btn" id="srCenterBtn">Center</button>
            <button type="button" class="sr-btn warn" id="srResetTransformBtn">Reset</button>
          </div>
          <div class="sr-row-wrap" id="srCropRow">
            <button type="button" class="sr-btn active" data-crop="free">Free Crop</button>
            <button type="button" class="sr-btn" data-crop="square">Square</button>
            <button type="button" class="sr-btn" data-crop="3:4">3:4</button>
            <button type="button" class="sr-btn" data-crop="4:5">4:5</button>
            <button type="button" class="sr-btn" data-crop="custom">Custom</button>
          </div>
        </div>

        <div class="sr-card">
          <p class="sr-sec-title">Dimensions (px) &amp; Presets</p>
          <div style="display:grid;grid-template-columns:1fr auto 1fr;gap:6px;align-items:center;margin-bottom:8px;">
            <input type="number" id="srOutW" class="sr-input" value="200" min="16" max="4000" aria-label="Width" />
            <button type="button" class="sr-btn active" id="srLockAspectBtn" title="Aspect Lock">Lock</button>
            <input type="number" id="srOutH" class="sr-input" value="230" min="16" max="4000" aria-label="Height" />
          </div>
          <div class="sr-row-2">
            <select id="srDimPresetSelect" class="sr-select"></select>
            <button type="button" class="sr-btn soft" id="srFitExamDimsBtn">Match Exam Spec</button>
          </div>
        </div>

        <div class="sr-card">
          <p class="sr-sec-title">Target KB &amp; Quality</p>
          <div class="sr-row-2" style="margin-bottom:8px;">
            <select id="srKbPresetSelect" class="sr-select"></select>
            <input type="number" id="srCustomKbInput" class="sr-input" placeholder="Custom KB" min="1" max="5120" />
          </div>
          <div class="sr-row-wrap" style="margin-bottom:6px;">
            <button type="button" class="sr-btn" data-qpreset="45">Low</button>
            <button type="button" class="sr-btn" data-qpreset="72">Medium</button>
            <button type="button" class="sr-btn active" data-qpreset="85">High</button>
            <button type="button" class="sr-btn" data-qpreset="95">Best</button>
          </div>
          <div class="sr-slider-row">
            <label for="srQualitySlider">Quality: <strong id="srQualityVal">85</strong> / 100</label>
            <input type="range" id="srQualitySlider" min="1" max="100" value="85" />
          </div>
        </div>

        <div class="sr-card">
          <p class="sr-sec-title">Background &amp; Adjustments</p>
          <div class="sr-row-2" style="margin-bottom:8px;">
            <select id="srBgModeSelect" class="sr-select">
              <option value="white">White Background</option>
              <option value="original">Original Background</option>
              <option value="black">Black Background</option>
              <option value="lightblue">Light Blue Background</option>
              <option value="custom">Custom Color</option>
              <option value="transparent">Transparent (PNG / WebP)</option>
            </select>
            <input type="color" id="srCustomBgColor" value="#ffffff" style="width:100%;height:36px;border:1px solid #CBD5E1;border-radius:9px;" />
          </div>
          <label style="display:flex;align-items:center;gap:6px;margin-bottom:8px;font-size:12px;">
            <input type="checkbox" id="srCleanPaperChk" />
            <span>Clean signature / thumb background (preserves strokes &amp; ridges)</span>
          </label>
          <details class="sr-details">
            <summary><span>More Adjustments (Brightness, Contrast, Undo/Redo)</span><span>v</span></summary>
            <div class="sr-details-body">
              <div class="sr-row-wrap">
                <button type="button" class="sr-btn" id="srUndoBtn">Undo</button>
                <button type="button" class="sr-btn" id="srRedoBtn">Redo</button>
                <button type="button" class="sr-btn" id="srGrayBtn">Grayscale</button>
                <button type="button" class="sr-btn" id="srBwBtn">Black &amp; White</button>
                <button type="button" class="sr-btn warn" id="srResetAdjBtn">Reset All</button>
              </div>
              <div class="sr-slider-row"><label>Brightness: <span id="srBrightVal">100%</span></label><input type="range" id="srBrightSlider" min="50" max="150" value="100" /></div>
              <div class="sr-slider-row"><label>Contrast: <span id="srContrastVal">100%</span></label><input type="range" id="srContrastSlider" min="50" max="160" value="100" /></div>
              <div class="sr-slider-row"><label>Saturation: <span id="srSatVal">100%</span></label><input type="range" id="srSatSlider" min="0" max="180" value="100" /></div>
              <div class="sr-slider-row"><label>Exposure: <span id="srExpVal">100%</span></label><input type="range" id="srExpSlider" min="60" max="140" value="100" /></div>
              <div class="sr-slider-row"><label>Sharpness: <span id="srSharpVal">0</span></label><input type="range" id="srSharpSlider" min="0" max="100" value="0" /></div>
            </div>
          </details>
        </div>

        <div id="srPart2Mount"></div>
      </div>
    `;

    window.SRExamState = {
      root, state, customPresets, savedNotifications,
      loadJson, saveJson, formatKb, escapeHtml, sanitizeFileName, canvasToPdfBlob,
      getAllExams, getActiveExam, getActiveSpec
    };
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      window.SRExamCore?.();
      window.SRExamPart2?.();
    });
  } else {
    window.SRExamCore?.();
    window.SRExamPart2?.();
  }
})();
window.SRExamPart2 = function initExamStudioPart2() {
  const ctxHub = window.SRExamState;
  if (!ctxHub) return;

  const {
    root,
    state,
    formatKb,
    escapeHtml,
    sanitizeFileName,
    canvasToPdfBlob,
    getAllExams,
    getActiveExam,
    getActiveSpec
  } = ctxHub;

  const mount = root.querySelector('#srPart2Mount');
  if (!mount || mount.dataset.srPart2Mounted === '1') return;
  mount.dataset.srPart2Mounted = '1';

  mount.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:12px;">
      <!-- 16. OUTPUT FORMAT CONVERTER & PDF OPTIONS -->
      <div class="sr-card">
        <p class="sr-sec-title">Output Format &amp; Filename</p>
        <div class="sr-row-2" style="margin-bottom:8px;">
          <select id="srFormatSelect" class="sr-select">
            <option value="JPG">JPG</option>
            <option value="JPEG">JPEG</option>
            <option value="PNG">PNG</option>
            <option value="WebP">WebP</option>
            <option value="PDF">PDF</option>
          </select>
          <input type="text" id="srFileNameInput" class="sr-input" value="Exam_Photo_50KB" placeholder="Output filename" />
        </div>
        <div id="srPdfOptionsBox" style="display:none;gap:8px;" class="sr-row-2">
          <select id="srPdfSizeSelect" class="sr-select">
            <option value="original">Original Image Size PDF</option>
            <option value="a4">A4 PDF</option>
            <option value="custom">Custom Page Size</option>
          </select>
          <select id="srPdfOrientSelect" class="sr-select">
            <option value="portrait">Portrait</option>
            <option value="landscape">Landscape</option>
          </select>
        </div>
      </div>

      <!-- 17. RESIZE & COMPRESS BUTTON -->
      <div class="sr-sticky-cta">
        <button type="button" class="sr-btn primary" id="srProcessBtn" style="width:100%;padding:10px;font-size:14px;">
          Resize &amp; Compress
        </button>
      </div>

      <!-- 18. ORIGINAL VS FINAL COMPARISON -->
      <div class="sr-card">
        <p class="sr-sec-title">Original vs Final Comparison</p>
        <div class="sr-compare-grid">
          <div>
            <div style="font-size:11px;font-weight:700;margin-bottom:4px;">Original</div>
            <img id="srOrigThumb" class="sr-compare-img" alt="Original" />
          </div>
          <div>
            <div style="font-size:11px;font-weight:700;margin-bottom:4px;">Processed</div>
            <img id="srFinalThumb" class="sr-compare-img" alt="Processed" />
          </div>
        </div>
        <div id="srCompareStats" class="sr-meta-grid"></div>
      </div>

      <!-- 19. SMART EXAM VALIDATOR & APPLICATION READINESS -->
      <div class="sr-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap;">
          <p class="sr-sec-title" style="margin:0;">Smart Exam Validator</p>
          <button type="button" class="sr-btn soft" id="srReadinessBtn">Check Application Readiness</button>
        </div>
        <div id="srValidationList"></div>
        <div id="srReadinessBox" style="margin-top:8px;font-size:12px;"></div>
      </div>

      <!-- 21-24. FINAL RESULT, DOWNLOAD / SHARE / EDIT AGAIN, REPORT & PRIVACY -->
      <div class="sr-card">
        <p class="sr-sec-title">Final Result &amp; Export</p>
        <div id="srResultSummary" class="sr-meta-grid" style="margin-bottom:8px;"></div>
        <div class="sr-row-3" style="margin-bottom:8px;">
          <button type="button" class="sr-btn primary" id="srDownloadBtn">Download</button>
          <button type="button" class="sr-btn soft" id="srShareBtn">Share</button>
          <button type="button" class="sr-btn" id="srEditAgainBtn">Edit Again</button>
        </div>
        <div class="sr-row-2" style="margin-bottom:8px;">
          <button type="button" class="sr-btn" id="srDownloadReportBtn">Validation Report</button>
          <button type="button" class="sr-btn danger" id="srClearAllBtn">Clear All Data</button>
        </div>
        <div id="srBatchExportBox"></div>
      </div>
    </div>
  `;

  const el = {
    infoBtn: root.querySelector('#srInfoBtn'),
    infoBox: root.querySelector('#srInstructionsBox'),
    docTypeRow: root.querySelector('#srDocTypeRow'),
    subDocSelect: root.querySelector('#srSubDocSelect'),
    thumbSideSelect: root.querySelector('#srThumbSideSelect'),
    examSearch: root.querySelector('#srExamSearch'),
    examSelect: root.querySelector('#srExamSelect'),
    examSpecBox: root.querySelector('#srExamSpecBox'),
    notifFile: root.querySelector('#srNotifFile'),
    clearNotifBtn: root.querySelector('#srClearNotifBtn'),
    notifText: root.querySelector('#srNotifText'),
    extractNotifBtn: root.querySelector('#srExtractNotifBtn'),
    extractedReview: root.querySelector('#srExtractedReview'),
    customPresetName: root.querySelector('#srCustomPresetName'),
    customW: root.querySelector('#srCustomW'),
    customH: root.querySelector('#srCustomH'),
    customMinKb: root.querySelector('#srCustomMinKb'),
    customMaxKb: root.querySelector('#srCustomMaxKb'),
    saveCustomPresetBtn: root.querySelector('#srSaveCustomPresetBtn'),
    savedPresetsList: root.querySelector('#srSavedPresetsList'),
    galleryBtn: root.querySelector('#srGalleryBtn'),
    cameraBtn: root.querySelector('#srCameraBtn'),
    filesBtn: root.querySelector('#srFilesBtn'),
    fileGallery: root.querySelector('#srFileGallery'),
    fileCamera: root.querySelector('#srFileCamera'),
    fileBrowse: root.querySelector('#srFileBrowse'),
    origW: root.querySelector('#srOrigW'),
    origH: root.querySelector('#srOrigH'),
    origSize: root.querySelector('#srOrigSize'),
    origFmt: root.querySelector('#srOrigFmt'),
    batchStrip: root.querySelector('#srBatchStrip'),
    previewStage: root.querySelector('#srPreviewStage'),
    previewCanvas: root.querySelector('#srPreviewCanvas'),
    rotLeftBtn: root.querySelector('#srRotLeftBtn'),
    rotRightBtn: root.querySelector('#srRotRightBtn'),
    flipHBtn: root.querySelector('#srFlipHBtn'),
    flipVBtn: root.querySelector('#srFlipVBtn'),
    zoomInBtn: root.querySelector('#srZoomInBtn'),
    zoomOutBtn: root.querySelector('#srZoomOutBtn'),
    centerBtn: root.querySelector('#srCenterBtn'),
    resetTransformBtn: root.querySelector('#srResetTransformBtn'),
    cropRow: root.querySelector('#srCropRow'),
    outW: root.querySelector('#srOutW'),
    outH: root.querySelector('#srOutH'),
    lockAspectBtn: root.querySelector('#srLockAspectBtn'),
    dimPresetSelect: root.querySelector('#srDimPresetSelect'),
    fitExamDimsBtn: root.querySelector('#srFitExamDimsBtn'),
    kbPresetSelect: root.querySelector('#srKbPresetSelect'),
    customKbInput: root.querySelector('#srCustomKbInput'),
    qualitySlider: root.querySelector('#srQualitySlider'),
    qualityVal: root.querySelector('#srQualityVal'),
    bgModeSelect: root.querySelector('#srBgModeSelect'),
    customBgColor: root.querySelector('#srCustomBgColor'),
    cleanPaperChk: root.querySelector('#srCleanPaperChk'),
    undoBtn: root.querySelector('#srUndoBtn'),
    redoBtn: root.querySelector('#srRedoBtn'),
    grayBtn: root.querySelector('#srGrayBtn'),
    bwBtn: root.querySelector('#srBwBtn'),
    resetAdjBtn: root.querySelector('#srResetAdjBtn'),
    brightSlider: root.querySelector('#srBrightSlider'),
    brightVal: root.querySelector('#srBrightVal'),
    contrastSlider: root.querySelector('#srContrastSlider'),
    contrastVal: root.querySelector('#srContrastVal'),
    satSlider: root.querySelector('#srSatSlider'),
    satVal: root.querySelector('#srSatVal'),
    expSlider: root.querySelector('#srExpSlider'),
    expVal: root.querySelector('#srExpVal'),
    sharpSlider: root.querySelector('#srSharpSlider'),
    sharpVal: root.querySelector('#srSharpVal'),
    formatSelect: root.querySelector('#srFormatSelect'),
    fileNameInput: root.querySelector('#srFileNameInput'),
    pdfOptionsBox: root.querySelector('#srPdfOptionsBox'),
    pdfSizeSelect: root.querySelector('#srPdfSizeSelect'),
    pdfOrientSelect: root.querySelector('#srPdfOrientSelect'),
    processBtn: root.querySelector('#srProcessBtn'),
    origThumb: root.querySelector('#srOrigThumb'),
    finalThumb: root.querySelector('#srFinalThumb'),
    compareStats: root.querySelector('#srCompareStats'),
    readinessBtn: root.querySelector('#srReadinessBtn'),
    validationList: root.querySelector('#srValidationList'),
    readinessBox: root.querySelector('#srReadinessBox'),
    resultSummary: root.querySelector('#srResultSummary'),
    downloadBtn: root.querySelector('#srDownloadBtn'),
    shareBtn: root.querySelector('#srShareBtn'),
    editAgainBtn: root.querySelector('#srEditAgainBtn'),
    downloadReportBtn: root.querySelector('#srDownloadReportBtn'),
    clearAllBtn: root.querySelector('#srClearAllBtn'),
    batchExportBox: root.querySelector('#srBatchExportBox')
  };

  ctxHub.DIM_PRESETS.forEach((p, idx) => {
    const o = document.createElement('option');
    o.value = String(idx);
    o.textContent = p.label;
    el.dimPresetSelect.appendChild(o);
  });

  ctxHub.KB_PRESETS.forEach((p, idx) => {
    const o = document.createElement('option');
    o.value = String(idx);
    o.textContent = p.label;
    el.kbPresetSelect.appendChild(o);
  });

  function syncSubDocOptions() {
    el.subDocSelect.innerHTML = '';
    el.thumbSideSelect.style.display = state.docType === 'thumb' ? 'block' : 'none';
    const map = {
      photo: ['Passport-size Photograph', 'Examination Photograph'],
      signature: ['Digital Signature'],
      thumb: ['Left / Right Thumb Impression', 'Handwritten Document', 'Other Custom Document']
    };
    const items = map[state.docType] || ['Custom Document'];
    items.forEach((lbl) => {
      const o = document.createElement('option');
      o.value = lbl;
      o.textContent = lbl;
      el.subDocSelect.appendChild(o);
    });
    state.subDocLabel = items[0];
  }

  function renderExamOptions() {
    const q = state.searchQuery.trim().toLowerCase();
    const list = getAllExams().filter(
      (e) => !q || e.name.toLowerCase().includes(q) || e.notification.toLowerCase().includes(q)
    );
    const prev = state.selectedExamId;
    el.examSelect.innerHTML = '';
    (list.length ? list : getAllExams()).forEach((e) => {
      const o = document.createElement('option');
      o.value = e.id;
      o.textContent = `${e.name}${e.isCustom ? ' [Custom]' : e.verified ? ' [Verified]' : ' [Verify Adv.]'}`;
      el.examSelect.appendChild(o);
    });
    if ([...el.examSelect.options].some((opt) => opt.value === prev)) {
      el.examSelect.value = prev;
    } else if (el.examSelect.options[0]) {
      state.selectedExamId = el.examSelect.options[0].value;
    }
    renderExamSpec();
  }

  function renderExamSpec() {
    const ex = getActiveExam();
    const sp = getActiveSpec();
    const badge = ex.isCustom
      ? '<span class="sr-badge-ok">CUSTOM PRESET</span>'
      : ex.verified
      ? '<span class="sr-badge-ok">VERIFIED</span>'
      : '<span class="sr-badge-warn">VERIFY NOTIFICATION</span>';

    el.examSpecBox.innerHTML = `
      <div><strong>Dims:</strong> ${sp.w} x ${sp.h} px</div>
      <div><strong>KB Range:</strong> ${sp.minKb}-${sp.maxKb} KB</div>
      <div><strong>Formats:</strong> ${sp.formats.join(', ')}</div>
      <div><strong>Status:</strong> ${badge}</div>
      <div style="grid-column:1 / -1;color:#475569;">
        ${escapeHtml(ex.notification)} | <em>Please verify the latest official examination notification.</em>
      </div>
    `;
  }

  function buildFilterCss() {
    const bFactor = (state.brightness / 100) * (state.exposure / 100);
    const list = [
      `brightness(${bFactor.toFixed(2)})`,
      `contrast(${(state.contrast / 100).toFixed(2)})`,
      `saturate(${(state.saturation / 100).toFixed(2)})`
    ];
    if (state.grayscale) list.push('grayscale(100%)');
    if (state.blackAndWhite) list.push('grayscale(100%) contrast(185%)');
    return list.join(' ');
  }

  function renderLivePreview() {
    const ctx = el.previewCanvas.getContext('2d');
    if (!state.originalImg) {
      el.previewCanvas.width = 260;
      el.previewCanvas.height = 220;
      ctx.clearRect(0, 0, 260, 220);
      ctx.fillStyle = '#475569';
      ctx.font = '13px sans-serif';
      ctx.fillText('Upload or capture image to preview', 24, 112);
      el.previewCanvas.style.transform = '';
      return;
    }
    const stageW = Math.max(240, el.previewStage.clientWidth - 20);
    const stageH = Math.max(200, el.previewStage.clientHeight - 20);
    const iw = state.originalImg.naturalWidth || 400;
    const ih = state.originalImg.naturalHeight || 400;
    const fit = Math.min(stageW / iw, stageH / ih);

    el.previewCanvas.width = Math.max(1, Math.round(iw * fit));
    el.previewCanvas.height = Math.max(1, Math.round(ih * fit));

    ctx.save();
    ctx.filter = buildFilterCss();
    ctx.drawImage(state.originalImg, 0, 0, el.previewCanvas.width, el.previewCanvas.height);
    ctx.restore();

    const rot = state.rotationDeg % 360;
    el.previewCanvas.style.transform = `translate(${state.panX}px, ${state.panY}px) rotate(${rot}deg) scale(${state.zoom * state.flipX}, ${state.zoom * state.flipY})`;
  }

  function applyExamDimensions() {
    const sp = getActiveSpec();
    state.outWidth = sp.w;
    state.outHeight = sp.h;
    el.outW.value = String(sp.w);
    el.outH.value = String(sp.h);
    renderLivePreview();
  }

  function renderProcessedCanvas() {
    if (!state.originalImg) return null;
    const w = Math.max(16, Number(el.outW.value) || state.outWidth || 200);
    const h = Math.max(16, Number(el.outH.value) || state.outHeight || 230);
    state.outWidth = w;
    state.outHeight = h;

    const out = document.createElement('canvas');
    out.width = w;
    out.height = h;
    const ctx = out.getContext('2d');
    const fmt = el.formatSelect.value;
    const alphaOk = fmt === 'PNG' || fmt === 'WebP';

    if (state.bgMode === 'transparent' && alphaOk) {
      ctx.clearRect(0, 0, w, h);
    } else {
      const bgColors = {
        white: '#FFFFFF',
        black: '#000000',
        lightblue: '#DCEEFF',
        custom: state.customBgColor || '#FFFFFF',
        transparent: '#FFFFFF',
        original: '#FFFFFF'
      };
      ctx.fillStyle = bgColors[state.bgMode] || '#FFFFFF';
      ctx.fillRect(0, 0, w, h);
    }

    ctx.save();
    ctx.translate(w / 2 + state.panX * 0.5, h / 2 + state.panY * 0.5);
    ctx.rotate((state.rotationDeg * Math.PI) / 180);
    ctx.scale(state.zoom * state.flipX, state.zoom * state.flipY);

    const iw = state.originalImg.naturalWidth;
    const ih = state.originalImg.naturalHeight;
    let sx = 0, sy = 0, sw = iw, sh = ih;

    if (state.cropMode === 'square') {
      const side = Math.min(iw, ih);
      sx = (iw - side) / 2; sy = (ih - side) / 2; sw = side; sh = side;
    } else if (state.cropMode === '3:4') {
      const r = 3 / 4;
      if (iw / ih > r) { sw = ih * r; sx = (iw - sw) / 2; }
      else { sh = iw / r; sy = (ih - sh) / 2; }
    } else if (state.cropMode === '4:5') {
      const r = 4 / 5;
      if (iw / ih > r) { sw = ih * r; sx = (iw - sw) / 2; }
      else { sh = iw / r; sy = (ih - sh) / 2; }
    }

    const fitScale = Math.min(w / sw, h / sh);
    const dw = sw * fitScale;
    const dh = sh * fitScale;
    ctx.filter = buildFilterCss();
    ctx.drawImage(state.originalImg, sx, sy, sw, sh, -dw / 2, -dh / 2, dw, dh);
    ctx.restore();

    if (state.cleanPaper) {
      const imgData = ctx.getImageData(0, 0, w, h);
      const d = imgData.data;
      for (let i = 0; i < d.length; i += 4) {
        const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        if (lum > 185) {
          d[i] = 255; d[i + 1] = 255; d[i + 2] = 255;
        }
      }
      ctx.putImageData(imgData, 0, 0);
    }

    return out;
  }

  async function encodeTargetBlob(canvas, fmt, quality, targetKb) {
    const mime = fmt === 'PNG' ? 'image/png' : fmt === 'WebP' ? 'image/webp' : 'image/jpeg';
    const makeBlob = (q) =>
      new Promise((resolve) => {
        if (mime === 'image/png') canvas.toBlob(resolve, mime);
        else canvas.toBlob(resolve, mime, Math.min(1, Math.max(0.05, q / 100)));
      });

    if (!targetKb || targetKb <= 0 || mime === 'image/png') {
      const blob = await makeBlob(quality);
      return {
        blob,
        usedQuality: mime === 'image/png' ? 100 : quality,
        note: mime === 'image/png' && targetKb ? 'PNG is lossless; size depends on dimensions.' : ''
      };
    }

    const targetBytes = targetKb * 1024;
    let lo = 10;
    let hi = Math.max(20, quality);
    let bestBlob = await makeBlob(hi);
    let bestQ = hi;

    for (let i = 0; i < 7; i++) {
      const mid = Math.round((lo + hi) / 2);
      const b = await makeBlob(mid);
      if (!b) break;
      if (b.size <= targetBytes) {
        bestBlob = b;
        bestQ = mid;
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }

    const note =
      bestBlob && bestBlob.size > targetBytes
        ? `Target ${targetKb} KB not reached at current dimensions without severe quality loss (actual ${formatKb(bestBlob.size)}).`
        : '';

    return { blob: bestBlob, usedQuality: bestQ, note };
  }

  function runValidation() {
    if (!state.processedCanvas || !state.processedBytes) {
      el.validationList.innerHTML = '<div style="font-size:12px;color:#64748B;">Run Resize &amp; Compress first to validate.</div>';
      return null;
    }

    const sp = getActiveSpec();
    const actualKb = state.processedBytes / 1024;
    const w = state.processedCanvas.width;
    const h = state.processedCanvas.height;
    const fmt = el.formatSelect.value.toUpperCase();
    const checks = [];

    checks.push(
      w === sp.w
        ? { label: 'Width', status: 'PASSED', detail: `${w} px matches ${sp.w} px` }
        : { label: 'Width', status: Math.abs(w - sp.w) <= Math.round(sp.w * 0.15) ? 'WARNING' : 'FAILED', detail: `${w} px (preset ${sp.w} px)` }
    );

    checks.push(
      h === sp.h
        ? { label: 'Height', status: 'PASSED', detail: `${h} px matches ${sp.h} px` }
        : { label: 'Height', status: Math.abs(h - sp.h) <= Math.round(sp.h * 0.15) ? 'WARNING' : 'FAILED', detail: `${h} px (preset ${sp.h} px)` }
    );

    checks.push(
      actualKb >= sp.minKb && actualKb <= sp.maxKb
        ? { label: 'File Size', status: 'PASSED', detail: `${actualKb.toFixed(1)} KB within ${sp.minKb}-${sp.maxKb} KB` }
        : { label: 'File Size', status: 'FAILED', detail: `${actualKb.toFixed(1)} KB outside ${sp.minKb}-${sp.maxKb} KB` }
    );

    const allowed = sp.formats.map((x) => x.toUpperCase());
    checks.push(
      allowed.includes(fmt) || (fmt === 'PDF' && state.docType !== 'photo')
        ? { label: 'Format', status: 'PASSED', detail: fmt }
        : { label: 'Format', status: 'WARNING', detail: `${fmt} (preset: ${allowed.join(', ')})` }
    );

    checks.push({
      label: 'Background & Visual Check',
      status: 'WARNING',
      detail: `${state.bgMode} - MANUAL VERIFICATION REQUIRED against latest official notification`
    });

    const overall = checks.some((c) => c.status === 'FAILED')
      ? 'FAILED'
      : checks.some((c) => c.status === 'WARNING')
      ? 'WARNING'
      : 'PASSED';

    state.validationReport = {
      examName: getActiveExam().name,
      notificationName: getActiveExam().notification,
      docType: state.subDocLabel,
      origW: state.originalMeta.width,
      origH: state.originalMeta.height,
      origSize: formatKb(state.originalMeta.sizeBytes),
      finalW: w,
      finalH: h,
      finalSize: formatKb(state.processedBytes),
      outputFormat: fmt,
      overall,
      checks,
      date: new Date().toLocaleDateString()
    };

    const cls = (st) => (st === 'PASSED' ? 'sr-badge-ok' : st === 'WARNING' ? 'sr-badge-warn' : 'sr-badge-err');
    el.validationList.innerHTML =
      `<div style="margin-bottom:8px;"><strong>Overall:</strong> <span class="${cls(overall)}">${overall}</span></div>` +
      checks
        .map(
          (c) =>
            `<div class="sr-val-item"><span><strong>${escapeHtml(c.label)}:</strong> ${escapeHtml(c.detail)}</span><span class="${cls(c.status)}">${c.status}</span></div>`
        )
        .join('');

    return state.validationReport;
  }

  async function handleProcess() {
    if (!state.originalImg) {
      alert('Please upload or capture an image first.');
      return;
    }
    const canvas = renderProcessedCanvas();
    if (!canvas) return;
    const fmt = el.formatSelect.value;
    const { blob, usedQuality, note } = await encodeTargetBlob(canvas, fmt, state.quality, state.targetKb);

    state.processedCanvas = canvas;
    state.processedBlob = blob;
    state.processedBytes = blob ? blob.size : 0;
    state.actualQualityUsed = usedQuality;
    state.compressionNote = note;

    const savings =
      state.originalMeta.sizeBytes > 0
        ? (((state.originalMeta.sizeBytes - state.processedBytes) / state.originalMeta.sizeBytes) * 100).toFixed(1)
        : '0.0';

    el.origThumb.src = state.originalImg.src;
    el.finalThumb.src = canvas.toDataURL('image/jpeg', 0.9);

    el.compareStats.innerHTML = `
      <div><strong>Orig Size:</strong> ${formatKb(state.originalMeta.sizeBytes)}</div>
      <div><strong>Final Size:</strong> ${formatKb(state.processedBytes)}</div>
      <div><strong>Orig Dims:</strong> ${state.originalMeta.width} x ${state.originalMeta.height}</div>
      <div><strong>Final Dims:</strong> ${canvas.width} x ${canvas.height}</div>
      <div><strong>Orig Fmt:</strong> ${escapeHtml(state.originalMeta.format)}</div>
      <div><strong>Savings:</strong> ${savings}%</div>
    `;

    el.resultSummary.innerHTML = `
      <div><strong>Final WxH:</strong> ${canvas.width} x ${canvas.height} px</div>
      <div><strong>Actual KB:</strong> ${formatKb(state.processedBytes)}</div>
      <div><strong>Format:</strong> ${escapeHtml(fmt)}</div>
      <div><strong>Quality:</strong> ${usedQuality}</div>
      <div style="grid-column:1 / -1;color:${note ? '#B45309' : '#15803D'};">
        ${escapeHtml(note || 'Processed locally. Check validation details below.')}
      </div>
    `;

    runValidation();
  }

  async function getExportFile() {
    if (!state.processedCanvas) await handleProcess();
    if (!state.processedCanvas) return null;

    const fmt = el.formatSelect.value;
    const base = sanitizeFileName(el.fileNameInput.value, 'Exam_Document');

    if (fmt === 'PDF') {
      const pdfBlob = canvasToPdfBlob(state.processedCanvas, {
        pageSize: el.pdfSizeSelect.value,
        orientation: el.pdfOrientSelect.value,
        fitMode: state.pdfFitMode,
        marginPt: state.pdfMarginPt
      });
      return { blob: pdfBlob, fileName: `${base}.pdf` };
    }

    const blob = state.processedBlob || (await new Promise((r) => state.processedCanvas.toBlob(r, 'image/jpeg', 0.9)));
    const ext = fmt === 'JPEG' ? 'jpeg' : fmt === 'PNG' ? 'png' : fmt === 'WebP' ? 'webp' : 'jpg';
    return { blob, fileName: `${base}.${ext}` };
  }

  function saveBlob(blob, fileName) {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2500);
  }

  function loadSingleFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        state.originalImg = img;
        state.originalMeta = {
          width: img.naturalWidth,
          height: img.naturalHeight,
          sizeBytes: file.size || 0,
          format: (file.type || 'image/jpeg').replace('image/', '').toUpperCase()
        };
        el.origW.textContent = `${img.naturalWidth} px`;
        el.origH.textContent = `${img.naturalHeight} px`;
        el.origSize.textContent = formatKb(file.size || 0);
        el.origFmt.textContent = state.originalMeta.format;

        state.rotationDeg = 0; state.flipX = 1; state.flipY = 1; state.zoom = 1; state.panX = 0; state.panY = 0;
        renderLivePreview();
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  }

  function handleFiles(list) {
    const files = Array.from(list || []).filter(Boolean);
    if (!files.length) return;
    loadSingleFile(files[0]);
    if (files.length > 1) {
      state.batchItems = files;
      el.batchStrip.innerHTML = `<strong>Batch Selected:</strong> ${files.length} images (${files.map((f) => escapeHtml(f.name)).slice(0, 3).join(', ')})`;
    } else {
      state.batchItems = [];
      el.batchStrip.innerHTML = '';
    }
  }

  el.infoBtn.addEventListener('click', () => {
    el.infoBox.style.display = el.infoBox.style.display === 'none' ? 'block' : 'none';
  });

  el.docTypeRow.querySelectorAll('[data-doctype]').forEach((b) => {
    b.addEventListener('click', () => {
      el.docTypeRow.querySelectorAll('[data-doctype]').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      state.docType = b.getAttribute('data-doctype');
      syncSubDocOptions();
      renderExamSpec();
      applyExamDimensions();
    });
  });

  el.subDocSelect.addEventListener('change', () => { state.subDocLabel = el.subDocSelect.value; });
  el.thumbSideSelect.addEventListener('change', () => { state.thumbSide = el.thumbSideSelect.value; });
  el.examSearch.addEventListener('input', () => { state.searchQuery = el.examSearch.value; renderExamOptions(); });
  el.examSelect.addEventListener('change', () => { state.selectedExamId = el.examSelect.value; renderExamSpec(); });
  el.fitExamDimsBtn.addEventListener('click', applyExamDimensions);

  el.notifFile.addEventListener('change', async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.type === 'text/plain' || /\.(txt|csv)$/i.test(f.name)) {
      el.notifText.value = await f.text();
    } else {
      el.notifText.value = `Uploaded: ${f.name} (${formatKb(f.size)}). Paste notification text here if needed.`;
    }
    ctxHub.savedNotifications.unshift({ name: f.name, date: new Date().toLocaleDateString() });
    ctxHub.saveJson(ctxHub.STORAGE_NOTIFS_KEY, ctxHub.savedNotifications.slice(0, 10));
  });

  el.clearNotifBtn.addEventListener('click', () => {
    el.notifFile.value = '';
    el.notifText.value = '';
    el.extractedReview.innerHTML = '';
  });

  el.extractNotifBtn.addEventListener('click', () => {
    const txt = el.notifText.value || '';
    const dim = txt.match(/(\d{2,4})\s*[x*]\s*(\d{2,4})/i);
    const kb = txt.match(/(\d{1,4})\s*(?:to|-)\s*(\d{1,4})\s*kb/i);
    const wv = dim ? Number(dim[1]) : null;
    const hv = dim ? Number(dim[2]) : null;
    const minK = kb ? Number(kb[1]) : null;
    const maxK = kb ? Number(kb[2]) : null;

    el.extractedReview.innerHTML = `
      <div class="sr-val-item"><span>Width: <strong>${wv ? wv + ' px' : 'NOT SPECIFIED'}</strong></span><span class="sr-badge-warn">UNVERIFIED - CONFIRM</span></div>
      <div class="sr-val-item"><span>Height: <strong>${hv ? hv + ' px' : 'NOT SPECIFIED'}</strong></span><span class="sr-badge-warn">UNVERIFIED - CONFIRM</span></div>
      <div class="sr-val-item"><span>KB Range: <strong>${minK && maxK ? `${minK}-${maxK} KB` : 'NOT SPECIFIED'}</strong></span><span class="sr-badge-warn">UNVERIFIED - CONFIRM</span></div>
      <button type="button" class="sr-btn primary" id="srConfirmExtractedBtn" style="margin-top:4px;">Confirm &amp; Apply</button>
    `;

    root.querySelector('#srConfirmExtractedBtn')?.addEventListener('click', () => {
      if (wv) { state.outWidth = wv; el.outW.value = String(wv); }
      if (hv) { state.outHeight = hv; el.outH.value = String(hv); }
      if (maxK) { state.targetKb = maxK; el.customKbInput.value = String(maxK); }
      renderLivePreview();
      el.extractedReview.innerHTML += '<div style="color:#15803D;margin-top:4px;">Confirmed for current session.</div>';
    });
  });

  function renderSavedPresets() {
    if (!ctxHub.customPresets.length) {
      el.savedPresetsList.innerHTML = '<div style="color:#64748B;">No custom presets saved yet.</div>';
      return;
    }
    el.savedPresetsList.innerHTML = ctxHub.customPresets
      .map(
        (p) =>
          `<div class="sr-val-item"><span><strong>${escapeHtml(p.name)}</strong> (${p.photo.w}x${p.photo.h}, ${p.photo.minKb}-${p.photo.maxKb} KB)</span><button type="button" class="sr-btn" data-delpreset="${escapeHtml(p.id)}">x</button></div>`
      )
      .join('');

    el.savedPresetsList.querySelectorAll('[data-delpreset]').forEach((b) => {
      b.addEventListener('click', () => {
        const id = b.getAttribute('data-delpreset');
        ctxHub.customPresets = ctxHub.customPresets.filter((x) => x.id !== id);
        ctxHub.saveJson(ctxHub.STORAGE_PRESETS_KEY, ctxHub.customPresets);
        renderExamOptions();
        renderSavedPresets();
      });
    });
  }

  el.saveCustomPresetBtn.addEventListener('click', () => {
    const name = el.customPresetName.value.trim();
    const w = Math.max(16, Number(el.customW.value) || 200);
    const h = Math.max(16, Number(el.customH.value) || 230);
    const minKb = Math.max(1, Number(el.customMinKb.value) || 10);
    const maxKb = Math.max(minKb, Number(el.customMaxKb.value) || 100);
    if (!name) return alert('Enter a preset name.');

    const id = `custom_${Date.now()}`;
    const spec = { w, h, minKb, maxKb, formats: ['JPG', 'JPEG', 'PNG'], bg: 'User Preset' };
    ctxHub.customPresets.push({
      id,
      name,
      notification: 'Local Custom Preset',
      sourceUrl: '',
      notificationDate: new Date().toLocaleDateString(),
      lastVerified: new Date().toLocaleDateString(),
      verified: false,
      isCustom: true,
      photo: spec,
      signature: spec,
      thumb: spec
    });
    ctxHub.saveJson(ctxHub.STORAGE_PRESETS_KEY, ctxHub.customPresets);
    state.selectedExamId = id;
    el.customPresetName.value = '';
    renderExamOptions();
    renderSavedPresets();
    applyExamDimensions();
  });

  el.galleryBtn.addEventListener('click', () => el.fileGallery.click());
  el.cameraBtn.addEventListener('click', () => el.fileCamera.click());
  el.filesBtn.addEventListener('click', () => el.fileBrowse.click());
  el.fileGallery.addEventListener('change', (e) => handleFiles(e.target.files));
  el.fileCamera.addEventListener('change', (e) => handleFiles(e.target.files));
  el.fileBrowse.addEventListener('change', (e) => handleFiles(e.target.files));

  const getAngle = (t1, t2) => (Math.atan2(t2.clientY - t1.clientY, t2.clientX - t1.clientX) * 180) / Math.PI;
  const getDist = (t1, t2) => Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);

  el.previewStage.addEventListener('touchstart', (e) => {
    const now = Date.now();
    if (now - state.lastTapTime < 280 && e.touches.length === 1) {
      state.rotationDeg = 0; state.zoom = 1; state.panX = 0; state.panY = 0;
      renderLivePreview();
      return;
    }
    state.lastTapTime = now;
    if (e.touches.length === 2) {
      e.preventDefault();
      state.gesture = {
        mode: 'pinch-rotate',
        a0: getAngle(e.touches[0], e.touches[1]),
        rot0: state.rotationDeg,
        d0: getDist(e.touches[0], e.touches[1]),
        z0: state.zoom
      };
    } else if (e.touches.length === 1) {
      state.gesture = {
        mode: 'drag',
        x0: e.touches[0].clientX,
        y0: e.touches[0].clientY,
        px0: state.panX,
        py0: state.panY
      };
    }
  }, { passive: false });

  el.previewStage.addEventListener('touchmove', (e) => {
    if (!state.gesture) return;
    if (e.touches.length === 2 && state.gesture.mode === 'pinch-rotate') {
      e.preventDefault();
      state.rotationDeg = (state.gesture.rot0 + (getAngle(e.touches[0], e.touches[1]) - state.gesture.a0)) % 360;
      state.zoom = Math.min(4, Math.max(0.4, state.gesture.z0 * (getDist(e.touches[0], e.touches[1]) / Math.max(1, state.gesture.d0))));
      renderLivePreview();
    } else if (e.touches.length === 1 && state.gesture.mode === 'drag') {
      e.preventDefault();
      state.panX = state.gesture.px0 + (e.touches[0].clientX - state.gesture.x0);
      state.panY = state.gesture.py0 + (e.touches[0].clientY - state.gesture.y0);
      renderLivePreview();
    }
  }, { passive: false });

  el.previewStage.addEventListener('touchend', () => { state.gesture = null; });

  el.rotLeftBtn.addEventListener('click', () => { state.rotationDeg = (state.rotationDeg - 90) % 360; renderLivePreview(); });
  el.rotRightBtn.addEventListener('click', () => { state.rotationDeg = (state.rotationDeg + 90) % 360; renderLivePreview(); });
  el.flipHBtn.addEventListener('click', () => { state.flipX *= -1; renderLivePreview(); });
  el.flipVBtn.addEventListener('click', () => { state.flipY *= -1; renderLivePreview(); });
  el.zoomInBtn.addEventListener('click', () => { state.zoom = Math.min(4, +(state.zoom + 0.15).toFixed(2)); renderLivePreview(); });
  el.zoomOutBtn.addEventListener('click', () => { state.zoom = Math.max(0.4, +(state.zoom - 0.15).toFixed(2)); renderLivePreview(); });
  el.centerBtn.addEventListener('click', () => { state.panX = 0; state.panY = 0; renderLivePreview(); });
  el.resetTransformBtn.addEventListener('click', () => {
    state.rotationDeg = 0; state.flipX = 1; state.flipY = 1; state.zoom = 1; state.panX = 0; state.panY = 0;
    renderLivePreview();
  });

  el.cropRow.querySelectorAll('[data-crop]').forEach((b) => {
    b.addEventListener('click', () => {
      el.cropRow.querySelectorAll('[data-crop]').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      state.cropMode = b.getAttribute('data-crop');
      renderLivePreview();
    });
  });

  el.lockAspectBtn.addEventListener('click', () => {
    state.lockAspect = !state.lockAspect;
    el.lockAspectBtn.classList.toggle('active', state.lockAspect);
    el.lockAspectBtn.textContent = state.lockAspect ? 'Lock' : 'Unlock';
  });

  el.outW.addEventListener('input', () => {
    const nw = Math.max(16, Number(el.outW.value) || 16);
    if (state.lockAspect && state.outWidth > 0 && state.outHeight > 0) {
      const nh = Math.max(16, Math.round(nw * (state.outHeight / state.outWidth)));
      state.outHeight = nh;
      el.outH.value = String(nh);
    }
    state.outWidth = nw;
    el.dimPresetSelect.value = '0';
  });

  el.outH.addEventListener('input', () => {
    const nh = Math.max(16, Number(el.outH.value) || 16);
    if (state.lockAspect && state.outWidth > 0 && state.outHeight > 0) {
      const nw = Math.max(16, Math.round(nh * (state.outWidth / state.outHeight)));
      state.outWidth = nw;
      el.outW.value = String(nw);
    }
    state.outHeight = nh;
    el.dimPresetSelect.value = '0';
  });

  el.dimPresetSelect.addEventListener('change', () => {
    const p = ctxHub.DIM_PRESETS[Number(el.dimPresetSelect.value)];
    if (p && p.w && p.h) {
      state.outWidth = p.w; state.outHeight = p.h;
      el.outW.value = String(p.w); el.outH.value = String(p.h);
    }
  });

  el.kbPresetSelect.addEventListener('change', () => {
    const p = ctxHub.KB_PRESETS[Number(el.kbPresetSelect.value)];
    if (!p) return;
    if (p.kb === 'custom') {
      state.targetKb = Number(el.customKbInput.value) || null;
    } else {
      state.targetKb = p.kb;
      if (p.kb) el.customKbInput.value = String(p.kb);
    }
  });

  el.customKbInput.addEventListener('input', () => {
    const v = Number(el.customKbInput.value);
    state.targetKb = v > 0 ? v : null;
  });

  el.qualitySlider.addEventListener('input', () => {
    state.quality = Number(el.qualitySlider.value);
    el.qualityVal.textContent = String(state.quality);
  });

  root.querySelectorAll('[data-qpreset]').forEach((b) => {
    b.addEventListener('click', () => {
      root.querySelectorAll('[data-qpreset]').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      state.quality = Number(b.getAttribute('data-qpreset'));
      el.qualitySlider.value = String(state.quality);
      el.qualityVal.textContent = String(state.quality);
    });
  });

  const snapAdj = () => {
    state.undoStack.push({
      brightness: state.brightness, contrast: state.contrast, saturation: state.saturation,
      exposure: state.exposure, sharpness: state.sharpness, grayscale: state.grayscale,
      blackAndWhite: state.blackAndWhite, bgMode: state.bgMode,
      customBgColor: state.customBgColor, cleanPaper: state.cleanPaper
    });
    if (state.undoStack.length > 25) state.undoStack.shift();
    state.redoStack = [];
  };

  const applyAdjSnap = (s) => {
    if (!s) return;
    Object.assign(state, s);
    el.brightSlider.value = String(state.brightness); el.brightVal.textContent = `${state.brightness}%`;
    el.contrastSlider.value = String(state.contrast); el.contrastVal.textContent = `${state.contrast}%`;
    el.satSlider.value = String(state.saturation); el.satVal.textContent = `${state.saturation}%`;
    el.expSlider.value = String(state.exposure); el.expVal.textContent = `${state.exposure}%`;
    el.sharpSlider.value = String(state.sharpness); el.sharpVal.textContent = String(state.sharpness);
    el.bgModeSelect.value = state.bgMode;
    el.customBgColor.value = state.customBgColor;
    el.cleanPaperChk.checked = state.cleanPaper;
    renderLivePreview();
  };

  el.bgModeSelect.addEventListener('change', () => { snapAdj(); state.bgMode = el.bgModeSelect.value; });
  el.customBgColor.addEventListener('input', () => { snapAdj(); state.customBgColor = el.customBgColor.value; });
  el.cleanPaperChk.addEventListener('change', () => { snapAdj(); state.cleanPaper = el.cleanPaperChk.checked; });

  const bindRange = (sl, lbl, key, suf = '') => {
    sl.addEventListener('input', () => {
      snapAdj();
      state[key] = Number(sl.value);
      lbl.textContent = `${state[key]}${suf}`;
      renderLivePreview();
    });
  };
  bindRange(el.brightSlider, el.brightVal, 'brightness', '%');
  bindRange(el.contrastSlider, el.contrastVal, 'contrast', '%');
  bindRange(el.satSlider, el.satVal, 'saturation', '%');
  bindRange(el.expSlider, el.expVal, 'exposure', '%');
  bindRange(el.sharpSlider, el.sharpVal, 'sharpness', '');

  el.grayBtn.addEventListener('click', () => { snapAdj(); state.grayscale = !state.grayscale; renderLivePreview(); });
  el.bwBtn.addEventListener('click', () => { snapAdj(); state.blackAndWhite = !state.blackAndWhite; renderLivePreview(); });
  el.resetAdjBtn.addEventListener('click', () => {
    snapAdj();
    applyAdjSnap({
      brightness: 100, contrast: 100, saturation: 100, exposure: 100,
      sharpness: 0, grayscale: false, blackAndWhite: false,
      bgMode: 'white', customBgColor: '#ffffff', cleanPaper: false
    });
  });

  el.undoBtn.addEventListener('click', () => {
    if (!state.undoStack.length) return;
    state.redoStack.push({
      brightness: state.brightness, contrast: state.contrast, saturation: state.saturation,
      exposure: state.exposure, sharpness: state.sharpness, grayscale: state.grayscale,
      blackAndWhite: state.blackAndWhite, bgMode: state.bgMode,
      customBgColor: state.customBgColor, cleanPaper: state.cleanPaper
    });
    applyAdjSnap(state.undoStack.pop());
  });

  el.redoBtn.addEventListener('click', () => {
    if (!state.redoStack.length) return;
    state.undoStack.push({
      brightness: state.brightness, contrast: state.contrast, saturation: state.saturation,
      exposure: state.exposure, sharpness: state.sharpness, grayscale: state.grayscale,
      blackAndWhite: state.blackAndWhite, bgMode: state.bgMode,
      customBgColor: state.customBgColor, cleanPaper: state.cleanPaper
    });
    applyAdjSnap(state.redoStack.pop());
  });

  el.formatSelect.addEventListener('change', () => {
    state.outputFormat = el.formatSelect.value;
    el.pdfOptionsBox.style.display = state.outputFormat === 'PDF' ? 'grid' : 'none';
  });

  el.processBtn.addEventListener('click', handleProcess);

  el.readinessBtn.addEventListener('click', () => {
    const rep = state.validationReport || runValidation();
    if (!rep) {
      el.readinessBox.innerHTML = '<span class="sr-badge-warn">Upload &amp; process a document first.</span>';
      return;
    }
    const fails = rep.checks.filter((c) => c.status === 'FAILED');
    if (!fails.length) {
      el.readinessBox.innerHTML =
        '<div class="sr-val-item"><span class="sr-badge-ok">READY FOR REVIEW</span><span>Technical checks passed. Confirm manual rules before final upload.</span></div>';
    } else {
      el.readinessBox.innerHTML =
        '<div class="sr-val-item"><span class="sr-badge-err">NOT FULLY READY</span><span>Fix failed items below, then re-process.</span></div>' +
        '<button type="button" class="sr-btn soft" id="srAutoFixBtn">Auto-Fix Dimensions &amp; Re-Check</button>';

      root.querySelector('#srAutoFixBtn')?.addEventListener('click', async () => {
        applyExamDimensions();
        await handleProcess();
      });
    }
  });

  el.downloadBtn.addEventListener('click', async () => {
    const out = await getExportFile();
    if (out) saveBlob(out.blob, out.fileName);
  });

  el.shareBtn.addEventListener('click', async () => {
    const out = await getExportFile();
    if (!out) return;
    try {
      const file = new File([out.blob], out.fileName, { type: out.blob.type });
      if (navigator.share && (!navigator.canShare || navigator.canShare({ files: [file] }))) {
        await navigator.share({ files: [file], title: out.fileName });
        return;
      }
    } catch (_) {}
    saveBlob(out.blob, out.fileName);
  });

  el.editAgainBtn.addEventListener('click', () => {
    el.previewStage.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  el.downloadReportBtn.addEventListener('click', () => {
    const rep = state.validationReport || runValidation();
    if (!rep) return alert('Process an image first to generate a report.');
    const text = [
      `EXAM VALIDATION REPORT (${rep.date})`,
      `Exam: ${rep.examName}`,
      `Notification: ${rep.notificationName}`,
      `Document Type: ${rep.docType}`,
      `Original: ${rep.origW}x${rep.origH} (${rep.origSize})`,
      `Final: ${rep.finalW}x${rep.finalH} (${rep.finalSize}) as ${rep.outputFormat}`,
      `Overall: ${rep.overall}`,
      ...rep.checks.map((c) => `- ${c.label}: ${c.status} (${c.detail})`),
      `Note: Passing technical checks does not guarantee official acceptance.`
    ].join('\n');
    saveBlob(new Blob([text], { type: 'text/plain;charset=utf-8' }), `${sanitizeFileName(rep.examName, 'Exam')}_Report.txt`);
  });

  el.clearAllBtn.addEventListener('click', () => {
    state.originalImg = null;
    state.processedCanvas = null;
    state.processedBlob = null;
    state.processedBytes = 0;
    state.validationReport = null;
    state.batchItems = [];
    el.origW.textContent = '-';
    el.origH.textContent = '-';
    el.origSize.textContent = '-';
    el.origFmt.textContent = '-';
    el.batchStrip.innerHTML = '';
    el.validationList.innerHTML = '';
    el.readinessBox.innerHTML = '';
    el.resultSummary.innerHTML = '';
    el.compareStats.innerHTML = '';
    el.origThumb.removeAttribute('src');
    el.finalThumb.removeAttribute('src');
    renderLivePreview();
  });

  syncSubDocOptions();
  renderExamOptions();
  renderSavedPresets();
  applyExamDimensions();
  renderLivePreview();
};

if (document.readyState !== 'loading') {
  window.SRExamCore?.();
  window.SRExamPart2?.();
}
