/* =========================================================================
     * === MODULE MOD_24_PROD_SUITE START ===
     * V5.4.0 GIAI DOAN 5 — THUC CHIEN SAN XUAT, KIEM TOAN, SNIPPETS & DA KHO
     * ========================================================================= */
    var MOD_24_PROD_SUITE = (function () {
      var KEY_ACTIVE_WS = 'vam_v54_active_workspace_id';
      var KEY_CUSTOM_SNIPPETS = 'vam_v54_verified_snippets_custom';

      var WORKSPACES = [
        { id: 'ws_it_mmo_default', label: 'Kho 1: Vibe Code & AI Engineering (Chính)' },
        { id: 'ws_edtech_english', label: 'Kho 2: Học Liệu EdTech / Tiếng Anh THCS' },
        { id: 'ws_medical_clinical', label: 'Kho 3: Tri Thức Y Khoa Lâm Sàng' }
      ];

      var BUILTIN_SNIPPETS = [
        {
          id: 'snp_gemini_pool',
          title: '1. Bộ Xoay Vòng Đa Key Gemini API + Cooldown 60s (0 Hardcode)',
          tag: 'AI Engine / Quota 0đ',
          desc: 'Xoay vòng tự động nhiều API Key (AIza... & AQ...), tự cách ly Key bị 429 trong 60 giây và chuyển sang Key kế tiếp.',
          code: 'var keyPool = keys.map(function(k){ return { key: k, coolUntil: 0 }; });\nfunction pickReadyKey() {\n  var now = Date.now();\n  for (var i = 0; i < keyPool.length; i++) {\n    if (keyPool[i].coolUntil <= now) return keyPool[i];\n  }\n  return keyPool[0];\n}\n// Khi nhan HTTP 429 -> keyObj.coolUntil = Date.now() + 60000; va thu lai Key tiep theo.'
        },
        {
          id: 'snp_trusted_dom',
          title: '2. Hàm Tạo DOM Thuần Vượt Trusted Types CSP (YouTube / Google)',
          tag: 'Tampermonkey / Bảo Mật',
          desc: 'Thay thế hoàn toàn innerHTML bằng document.createElement + textContent để không bao giờ bị YouTube chặn giao diện.',
          code: 'function el(tag, attrs, children) {\n  var n = document.createElement(tag);\n  if (attrs) Object.keys(attrs).forEach(function(k){\n    if (k === "style") n.style.cssText = attrs[k];\n    else if (k === "text") n.textContent = attrs[k];\n    else n.setAttribute(k, attrs[k]);\n  });\n  (children || []).forEach(function(c){\n    if (c != null) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c);\n  });\n  return n;\n}'
        },
        {
          id: 'snp_zerodrop_loop',
          title: '3. Khung Vòng Lặp Try/Catch/Finally Zero-Drop Cho Crawler',
          tag: 'Crawler / Chống Mất Bài',
          desc: 'Dù xảy ra lỗi bất ngờ giữa chừng, nhánh finally luôn tự xả toàn bộ hàng chờ pending lên Google Sheets và mở lại nút điều khiển.',
          code: 'try {\n  while (!stopReq) { /* xu ly tung bai -> pending.push(item) */ }\n} catch (err) {\n  stopReason = "Loi: " + err.message;\n} finally {\n  if (pending.length > 0) await flushBatchToGas(pending.splice(0));\n  isRunning = false;\n  updateButtonsUI();\n}'
        },
        {
          id: 'snp_sheets_1899',
          title: '4. Bộ Chuẩn Hóa Thời Lượng Chống Lỗi Google Sheets 1899-12-30',
          tag: 'Google Sheets / GAS',
          desc: 'Khôi phục chuỗi giờ "Sat Dec 30 1899 20:00:00..." về đúng định dạng "20:00" hoặc tính chuẩn từ số giây DurationSec.',
          code: 'function sanitizeDuration(rawLabel, durSec) {\n  var s = Number(durSec || 0);\n  if (s > 0) { var h = Math.floor(s/3600), m = Math.floor((s%3600)/60), r = s%60; return (h>0?h+":":"") + String(m).padStart(2,"0") + ":" + String(r).padStart(2,"0"); }\n  var mT = String(rawLabel || "").match(/(\\d{1,2}):(\\d{2}):(\\d{2})/);\n  return mT ? (mT[3] === "00" ? mT[1]+":"+mT[2] : mT[0]) : (rawLabel || "00:00");\n}'
        },
        {
          id: 'snp_gas_cors',
          title: '5. Gọi Google Apps Script Web App Không Dính Lỗi CORS Preflight',
          tag: 'GAS / Frontend',
          desc: 'Dùng Content-Type: text/plain;charset=utf-8 để trình duyệt bỏ qua OPTIONS preflight khi gọi Web App /exec từ Vercel/Localhost.',
          code: 'fetch(gasExecUrl, {\n  method: "POST",\n  headers: { "Content-Type": "text/plain;charset=utf-8" },\n  body: JSON.stringify({ action: "myAction", payload: data })\n}).then(function(r){ return r.json(); });'
        },
        {
          id: 'snp_mobile_css',
          title: '6. Khung CSS Responsive Mobile-First (<768px — 0 Tràn Ngang)',
          tag: 'UI/UX / Mobile',
          desc: 'Chống tràn ngang, chống tự zoom ô nhập iOS/Android và bảo toàn đáy màn hình điện thoại.',
          code: '.split-2 > * { min-width: 0; }\n.table-wrap { width: 100%; overflow-x: auto; }\n@media (max-width: 768px) {\n  .split-2 { grid-template-columns: 1fr !important; }\n  input, textarea, select { font-size: 16px !important; }\n  body { padding-bottom: calc(68px + env(safe-area-inset-bottom)); }\n}'
        }
      ];

      var BUILTIN_QUIZ = [
        {
          q: '1. Khi Google Sheets trả về chuỗi thời lượng "Sat Dec 30 1899 20:00:00 GMT+0642" thay vì "20:00", nguyên nhân và cách phòng thủ chuẩn nhất là gì?',
          opts: [
            'Do lỗi trình duyệt Chrome — cần cài lại Chrome.',
            'Do Google Sheets tự ép kiểu chuỗi "20:00" thành đối tượng Date; cần lưu kèm DurationSec dạng số nguyên và viết hàm chuẩn hóa ở cả Backend GAS lẫn Frontend.',
            'Do hết quota Gemini API — cần đổi Key mới.'
          ],
          ans: 1,
          explain: 'Google Sheets luôn tự parse chuỗi dạng HH:MM thành Date gốc 30/12/1899. Lưu số giây chuẩn (DurationSec) và nắn lại chuỗi ở 2 đầu giúp triệt tiêu 100% lỗi này.'
        },
        {
          q: '2. Khi nâng cấp ứng dụng đang có dữ liệu thật trên Google Sheets, hành động nào bị CẤM TUYỆT ĐỐI trong Hợp Đồng Dữ Liệu (Schema Contract)?',
          opts: [
            'Nối thêm 2 cột mới vào vị trí cuối cùng bên phải của bảng.',
            'Chèn thêm 1 cột mới vào giữa bảng hoặc đổi tên cột cũ cho đẹp hơn.',
            'Tạo bản sao dự phòng Google Sheet gốc trước khi deploy bản mới.'
          ],
          ans: 1,
          explain: 'Chèn cột vào giữa hoặc đổi tên cột cũ sẽ làm lệch toàn bộ dữ liệu cũ sang sai cột và vỡ mọi hàm đọc dữ liệu hiện hành.'
        },
        {
          q: '3. Bạn muốn cải tạo một App cũ làm tự phát (dồn 3.000 dòng vào 1 file HTML) mà không làm hỏng tính năng cũ. Cách làm chuẩn nhất là gì?',
          opts: [
            'Ném nguyên file cho AI bảo "Viết lại toàn bộ từ đầu bằng React cho hiện đại".',
            'Áp dụng Strangler Pattern: Đóng băng backup -> Kiểm kê tách Spec 100% tính năng -> Khóa Schema cũ -> Tách từng mảnh (Nhịp 1 CSS+Core, Nhịp 2 từng Module) và test sau mỗi nhịp.',
            'Xóa hết code cũ đi làm lại cho nhanh.'
          ],
          ans: 1,
          explain: 'Viết lại toàn bộ 1 lần khiến AI âm thầm cắt bỏ 30% tính năng ngầm và đổi cấu trúc dữ liệu. Phẫu thuật từng nhịp giúp app luôn chạy mượt 100%.'
        },
        {
          q: '4. Vì sao khi viết Tampermonkey chèn giao diện trên youtube.com mà dùng panel.innerHTML = "..." lại làm nút bấm bị treo cứng không phản ứng?',
          opts: [
            'YouTube áp dụng chính sách bảo mật Trusted Types CSP chặn lệnh gán chuỗi HTML thô; phải tạo giao diện bằng document.createElement và textContent.',
            'Do YouTube không cho cài Tampermonkey.',
            'Do máy tính thiếu RAM.'
          ],
          ans: 0,
          explain: 'Trusted Types của YouTube ném ngoại lệ ngay tại dòng innerHTML khiến toàn bộ đoạn gắn sự kiện onclick phía sau không bao giờ được thực thi.'
        },
        {
          q: '5. Phiên chat AI của bạn đã kéo dài quá 18 lượt, AI bắt đầu quên luật đầu phiên và tốn rất nhiều token. Cách xử lý chuẩn Context Engineering là gì?',
          opts: [
            'Tiếp tục chat tiếp và chép lại toàn bộ 15 file dự án vào khung chat.',
            'Nén trạng thái hiện tại thành file PROGRESS.md gọn dưới 40 dòng, mở phiên chat mới sạch sẽ và chỉ nạp đúng 2-4 file liên quan tới Phase tiếp theo.',
            'Tăng nhiệt độ (temperature) lên tối đa.'
          ],
          ans: 1,
          explain: 'Nén sang PROGRESS.md và mở phiên mới chỉ nạp 2-4 file liên quan giúp tiết kiệm tới 80% quota và giữ trí nhớ AI sắc bén nhất.'
        }
      ];

      var state = {
        activeTool: 'scaffold', // 'scaffold' | 'audit' | 'preflight' | 'quiz' | 'accept' | 'dna'
        activeWorkspace: 'ws_it_mmo_default',
        auditFiles: [],
        quizQuestions: BUILTIN_QUIZ.slice(),
        quizAnswers: {}
      };

      function triggerDownload(fileName, content, mime) {
        var blob = new Blob([content], { type: mime || 'text/plain;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url; a.download = fileName;
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }

      /* === 1. MULTI-WORKSPACE REAL ISOLATION (3 KHO DOC LAP) === */
      function getActiveWorkspaceId() {
        return state.activeWorkspace || 'ws_it_mmo_default';
      }

      function applyWorkspaceSelection(wsId, silent) {
        var valid = WORKSPACES.some(function (w) { return w.id === wsId; }) ? wsId : 'ws_it_mmo_default';
        state.activeWorkspace = valid;
        MOD_00_CONFIG.DEFAULT_WORKSPACE_ID = valid;
        MOD_01_CORE_UTILS.safeStorage.set(KEY_ACTIVE_WS, valid);

        var sel = document.getElementById('workspaceSelect');
        if (sel && sel.value !== valid) sel.value = valid;

        // Reload Tab 1 & Tab 9 de loc dung du lieu cua Kho dang chon
        if (typeof MOD_04_TAB1_KNOWLEDGE !== 'undefined' && MOD_04_TAB1_KNOWLEDGE.reload) MOD_04_TAB1_KNOWLEDGE.reload();
        if (typeof MOD_16_SUPER_BRAIN !== 'undefined' && MOD_16_SUPER_BRAIN.reload) MOD_16_SUPER_BRAIN.reload();

        if (!silent) {
          var wObj = WORKSPACES.find(function (w) { return w.id === valid; });
          MOD_01_CORE_UTILS.AppToast.show('Đã chuyển sang ' + (wObj ? wObj.label : valid) + ' (Cô lập dữ liệu Tab 1 & Super Brain)!', 'ok');
        }
      }

      /* === 2. KHOI TAO DU AN MOI 1-CLICK (.BAT DUNG KHUNG CHUAN TU SUPER BRAIN) === */
      function buildNewProjectScaffoldBat(projName, projGoal, stackType) {
        var safeSlug = String(projName || 'MyVibeApp').replace(/[^0-9A-Za-z_\-]/g, '_').replace(/_+/g, '_').substring(0, 36) || 'MyVibeApp';
        var snap = (typeof MOD_16_SUPER_BRAIN !== 'undefined' && MOD_16_SUPER_BRAIN.getBrainStateSnapshot) ? MOD_16_SUPER_BRAIN.getBrainStateSnapshot() : { allAtoms: [] };
        var antiBlock = (typeof MOD_20_BRAIN_PRO !== 'undefined') ? MOD_20_BRAIN_PRO.buildTop20AntiPatternsBlock(snap.allAtoms) : '1. Cam hardcode API Key.\n2. Cam chen cot vao giua bang cu.';
        var uxBlock = (typeof MOD_21_VIBE_WORKBENCH !== 'undefined') ? MOD_21_VIBE_WORKBENCH.buildUiUxAndMobileGuardrailsText(false) : 'Mobile-First <768px, 0 tran ngang.';

        var geminiMd = [
          '# GEMINI.md — HIẾN PHÁP DỰ ÁN: ' + projName,
          '- Mục tiêu: ' + (projGoal || 'Ứng dụng web siêu nhẹ bền vững'),
          '- Tech Stack: ' + (stackType || 'HTML/CSS/Vanilla JS Modular + IndexedDB + GAS/Sheets 0đ'),
          '',
          '## LUẬT CỨNG BẮT BUỘC',
          '1. Chốt SPEC_TEMPLATE.md trước khi viết dòng code đầu tiên. Chia 3 Phase nhỏ độc lập.',
          '2. Tách file modular <= 150KB/file; 0 file rác ở thư mục gốc; chỉ nạp 2-4 file liên quan mỗi lượt.',
          '3. Giữ nguyên 100% tên & thứ tự cột cũ; chỉ nối cột mới ở cuối bảng.',
          '4. Chống lag RAM: phân trang <= 20 mục/trang, lazy-load ảnh, 0 dùng alert/confirm.',
          '5. Trước khi bàn giao: 0 lỗi ngoặc cú pháp, 0 thiếu DOM ID, 0 hardcode Key, chạy Smoke Tests PASS.'
        ].join('\n');

        var specMd = (typeof MOD_21_VIBE_WORKBENCH !== 'undefined')
          ? MOD_21_VIBE_WORKBENCH.buildSpecDraftOffline({ name: projName, pain: projGoal, stack: stackType, features: '1. Tính năng lõi 1\n2. Tính năng lõi 2\n3. Tính năng lõi 3', incUx: true, incAnti: false })
          : ('# SPEC — ' + projName + '\n' + projGoal);

        var progressMd = '# PROGRESS.md — ' + projName + '\n- Trạng thái: Khởi tạo khung dự án chuẩn VAM V5.4.0\n- Phase 1: Chốt SPEC.md và xây khung lõi + Smoke Tests\n';

        var filesSpec = [
          { rel: safeSlug + '\\GEMINI.md', content: geminiMd },
          { rel: safeSlug + '\\CLAUDE.md', content: geminiMd },
          { rel: safeSlug + '\\AGENTS.md', content: geminiMd },
          { rel: safeSlug + '\\docs\\SPEC_TEMPLATE.md', content: specMd },
          { rel: safeSlug + '\\docs\\PROGRESS.md', content: progressMd },
          { rel: safeSlug + '\\.agent\\rules\\ANTI_PATTERNS.md', content: antiBlock },
          { rel: safeSlug + '\\.agent\\rules\\UI_UX_MOBILE.md', content: uxBlock }
        ];

        function utf8ToB64(s) {
          var bytes = new TextEncoder().encode(String(s || ''));
          var bin = '';
          for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
          return window.btoa(bin);
        }

        var lines = [
          '@echo off',
          'setlocal EnableExtensions',
          'chcp 65001 >nul',
          'title VAM STUDIO V5.4.0 - KHOI TAO DU AN CHUAN: ' + safeSlug,
          'echo Dang khoi tao cay thu muc chuan cho du an: ' + safeSlug,
          'mkdir "' + safeSlug + '\\css" 2>nul',
          'mkdir "' + safeSlug + '\\js" 2>nul',
          'mkdir "' + safeSlug + '\\docs" 2>nul',
          'mkdir "' + safeSlug + '\\.agent\\rules" 2>nul',
          'mkdir "' + safeSlug + '\\.agent\\skills" 2>nul'
        ];

        filesSpec.forEach(function (fo) {
          var b64 = utf8ToB64(fo.content);
          var tmp = safeSlug + '\\.agent\\tmp.b64';
          lines.push('del /q "' + tmp + '" 2>nul');
          for (var c = 0; c < b64.length; c += 700) {
            lines.push('>> "' + tmp + '" echo ' + b64.substring(c, c + 700));
          }
          lines.push('powershell -NoProfile -Command "$s=(Get-Content -Raw \'' + tmp + '\') -replace \'\\s\',\'\'; [IO.File]::WriteAllBytes(\'' + fo.rel + '\',[Convert]::FromBase64String($s))"');
          lines.push('echo   [OK] ' + fo.rel);
        });
        lines.push('del /q "' + safeSlug + '\\.agent\\tmp.b64" 2>nul');
        lines.push('echo.');
        lines.push('echo HOAN TAT! Thu muc du an "' + safeSlug + '" da san sang voi GEMINI.md, CLAUDE.md, AGENTS.md, SPEC & Rules!');
        lines.push('pause');

        return { fileName: 'INIT_PROJECT_' + safeSlug + '.bat', content: lines.join('\r\n') };
      }

      /* === 3. VIBE CODE HEALTH AUDIT (CHAM DIEM SUC KHOE APP CU 5 TRUC — 0D TUC THI) === */
      function runVibeCodeHealthAudit5Axes(filesList, pastedCode) {
        var items = (filesList || []).slice();
        if (pastedCode && pastedCode.trim().length > 20) items.push({ name: 'pasted_code.html', size: pastedCode.length, text: pastedCode });
        if (items.length === 0) return null;

        var totalText = items.map(function (f) { return f.text || ''; }).join('\n');
        var totalKb = Math.round(totalText.length / 1024);
        var maxFileKb = 0;
        items.forEach(function (f) { var kb = Math.round((f.text || '').length / 1024); if (kb > maxFileKb) maxFileKb = kb; });

        var secrets = (totalText.match(/(?:AIza[0-9A-Za-z_\-]{20,}|AQ\.[0-9A-Za-z_\-\.]{20,}|ghp_[0-9A-Za-z_]{20,})/g) || []).length;
        var alerts = (totalText.match(/\b(?:alert|confirm|prompt)\s*\(/g) || []).length;
        var innerHtmls = (totalText.match(/\.innerHTML\s*[+]?=/g) || []).length;
        var hasEscape = /escapeHtml|textContent/i.test(totalText);
        var hasPagination = /PAGE_SIZE|slice\(|pagination|Trang\s*trước/i.test(totalText);
        var hasLazy = /loading\s*=\s*["']lazy["']/i.test(totalText);
        var hasMediaMob = /@media\s*\([^)]*max-width\s*:\s*(?:768|820|900|640)px/i.test(totalText);
        var hasViewport = /viewport/i.test(totalText);
        var hasUuid = /UUID|generateUUID|crypto\.randomUUID/i.test(totalText);
        var hasBackup = /Backup|Export.*JSON|IndexedDB/i.test(totalText);

        // Cham 5 truc (moi truc 20 diem -> tong 100 diem)
        var sMod = 20;
        if (items.length === 1 && totalKb > 60) sMod -= 10;
        if (maxFileKb > 220) sMod -= 8;
        else if (maxFileKb > 150) sMod -= 4;

        var sSec = 20;
        if (secrets > 0) sSec -= 14;
        if (innerHtmls > 10 && !hasEscape) sSec -= 5;
        if (alerts > 0) sSec -= Math.min(4, alerts);

        var sData = 14 + (hasUuid ? 3 : 0) + (hasBackup ? 3 : 0);
        var sRam = 10 + (hasPagination ? 5 : 0) + (hasLazy ? 3 : 0) + (maxFileKb <= 180 ? 2 : 0);
        var sMob = 8 + (hasMediaMob ? 8 : 0) + (hasViewport ? 4 : 0);

        sMod = Math.max(0, Math.min(20, sMod));
        sSec = Math.max(0, Math.min(20, sSec));
        sData = Math.max(0, Math.min(20, sData));
        sRam = Math.max(0, Math.min(20, sRam));
        sMob = Math.max(0, Math.min(20, sMob));
        var totalScore = sMod + sSec + sData + sRam + sMob;

        var topFixes = [];
        if (secrets > 0) topFixes.push('KHẨN CẤP #1 (Bảo mật): Gỡ ngay ' + secrets + ' chuỗi API Key viết cứng khỏi mã nguồn và chuyển sang nhập cục bộ (BYOK).');
        if (items.length === 1 && totalKb > 60) topFixes.push('Ưu tiên Tách File: Đang dồn ' + totalKb + ' KB vào 1 file duy nhất -> dùng Strangler Pattern tách CSS + JS_Core.js trước.');
        if (maxFileKb > 180) topFixes.push('Giảm dung lượng file phình to (' + maxFileKb + ' KB > 150 KB) để AI không quên ngữ cảnh khi sửa.');
        if (!hasMediaMob) topFixes.push('Bổ sung @media (max-width: 768px) + min-width: 0 để giao diện không vỡ trên điện thoại.');
        if (!hasPagination) topFixes.push('Gắn phân trang 15-20 mục/trang + loading="lazy" cho ảnh để không lag RAM laptop khi dữ liệu lớn.');
        if (alerts > 0) topFixes.push('Thay thế ' + alerts + ' lệnh alert()/confirm() mặc định bằng Toast/Modal không chặn luồng.');
        if (!hasBackup) topFixes.push('Bổ sung nút Export/Import Backup JSON để bảo vệ dữ liệu người dùng.');

        return {
          totalScore: totalScore,
          grade: totalScore >= 85 ? 'A (Rất Khỏe — Sẵn Sàng Scale-Up)' : (totalScore >= 65 ? 'B (Khá — Cần Vá Vài Điểm Nghẽn)' : (totalScore >= 45 ? 'C (Trung Bình — Nên Tái Cấu Trúc Nhẹ)' : 'D (Nguy Cơ Vỡ Code Cao — Cần Phẫu Thuật Ngay)')),
          axes: [
            { label: '1. Tách File & Modularity', score: sMod, max: 20, note: items.length + ' file | File lớn nhất: ' + maxFileKb + ' KB' },
            { label: '2. Bảo Mật Key & XSS', score: sSec, max: 20, note: 'Key lộ: ' + secrets + ' | alert(): ' + alerts + ' | escapeHtml: ' + (hasEscape ? 'Có' : 'Thiếu') },
            { label: '3. An Toàn Dữ Liệu & Schema', score: sData, max: 20, note: 'UUID: ' + (hasUuid ? 'Có' : 'Thiếu') + ' | Backup: ' + (hasBackup ? 'Có' : 'Thiếu') },
            { label: '4. Tối Ưu RAM & Chống Lag', score: sRam, max: 20, note: 'Phân trang: ' + (hasPagination ? 'Có' : 'Thiếu') + ' | Lazy ảnh: ' + (hasLazy ? 'Có' : 'Thiếu') },
            { label: '5. Responsive Mobile (<768px)', score: sMob, max: 20, note: 'Media query <768px: ' + (hasMediaMob ? 'Có' : 'Thiếu') + ' | Viewport: ' + (hasViewport ? 'Có' : 'Thiếu') }
          ],
          top3Fixes: topFixes.slice(0, 3)
        };
      }

      /* === 4. PRE-FLIGHT INTERVIEWER (5 CAU HOI PHAN BIEN TRUOC KHI CODE) === */
      function buildPreFlightLockedPrompt(featTitle, a1, a2, a3, a4, a5) {
        return [
          '=== PRE-FLIGHT SPEC LOCK (ĐÃ PHẢN BIỆN ĐỦ 5 CHỐT TRƯỚC KHI CODE) ===',
          '- Tính năng cần triển khai: ' + (featTitle || '(Chưa nhập tên tính năng)'),
          '1. Dữ liệu lưu ở đâu & cột nào (không phá cột cũ): ' + (a1 || 'IndexedDB + nối cột mới ở cuối bảng Sheets'),
          '2. Khi dữ liệu rỗng (Empty State) hiển thị gì: ' + (a2 || 'Hiện hộp hướng dẫn 1 bước làm ngay, không báo lỗi undefined'),
          '3. Trên điện thoại (<768px) bố cục trông ra sao: ' + (a3 || '1 cột 100%, min-width: 0, bảng tự cuộn ngang, chữ >= 16px'),
          '4. Khi mất mạng / API lỗi / người dùng bấm nhầm xử lý thế nào: ' + (a4 || 'Khóa nút khi đang chạy, báo Toast rõ nguyên nhân, giữ nguyên dữ liệu đã nhập'),
          '5. Nếu sai hoặc muốn quay lại bản cũ thì Rollback thế nào: ' + (a5 || 'Tách module độc lập, giữ bản ZIP/Git trước khi sửa + GAS New Version'),
          '',
          'YÊU CẦU THI CÔNG: Tuân thủ chính xác 5 chốt trên, chỉ sửa đúng 2-4 file liên quan, tự kiểm tra 0 lỗi cú pháp, 0 thiếu DOM ID và bổ sung 1 Smoke Test nghiệm thu!'
        ].join('\n');
      }

      /* === 5. VERIFIED SNIPPETS VAULT (TAB 6 KHO VU KHI) === */
      function loadAllSnippets() {
        var custom = [];
        try { custom = JSON.parse(MOD_01_CORE_UTILS.safeStorage.get(KEY_CUSTOM_SNIPPETS, '[]')) || []; } catch (e) {}
        return custom.concat(BUILTIN_SNIPPETS);
      }

      function renderTab6SnippetsVault() {
        var box = document.getElementById('tab6VerifiedSnippetsList');
        if (!box) return;
        var list = loadAllSnippets();
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        box.innerHTML = list.map(function (s, idx) {
          return '<div class="card" style="padding:10px 12px;margin-bottom:8px;border-left:4px solid #059669;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:4px;">' +
              '<div><strong style="font-size:13px;color:var(--primary);">' + esc(s.title) + '</strong> <span class="badge badge-green">' + esc(s.tag || 'Verified') + '</span></div>' +
              '<button type="button" class="btn btn-primary" data-t6-snp-cp="' + idx + '" style="padding:3px 9px;font-size:11.5px;">Copy Công Thức</button>' +
            '</div>' +
            '<div class="muted" style="font-size:11.5px;margin-bottom:6px;">' + esc(s.desc || '') + '</div>' +
            '<pre class="code-box" style="max-height:140px;font-size:11.5px;margin:0;">' + esc(s.code) + '</pre>' +
          '</div>';
        }).join('');
        var cpBtns = box.querySelectorAll('[data-t6-snp-cp]');
        for (var i = 0; i < cpBtns.length; i++) {
          cpBtns[i].onclick = function () {
            var it = list[Number(this.getAttribute('data-t6-snp-cp'))];
            if (it) MOD_01_CORE_UTILS.copyPlainText(it.code, 'Đã Copy công thức: ' + it.title);
          };
        }
      }

      /* === 6. TU DONG CAP NHAT VAM_DNA.md TU HIEN TRANG HE THONG === */
      function generateLiveVamDnaMarkdown() {
        return Promise.all([
          MOD_02_STORAGE_ADAPTER.getAll('knowledge_cards', false).catch(function () { return []; }),
          MOD_02_STORAGE_ADAPTER.getAll('repo_vault', false).catch(function () { return []; }),
          MOD_02_STORAGE_ADAPTER.getAll('repo_radar_pool', false).catch(function () { return []; }),
          MOD_02_STORAGE_ADAPTER.getAll('ai_apps', false).catch(function () { return []; }),
          MOD_02_STORAGE_ADAPTER.getAll('video_vault', false).catch(function () { return []; }),
          MOD_02_STORAGE_ADAPTER.getAll('super_brain_atoms', false).catch(function () { return []; })
        ]).then(function (res) {
          var cards = res[0] || [], repos = res[1] || [], radar = res[2] || [], apps = res[3] || [], vids = res[4] || [], atoms = res[5] || [];
          var vid3p = vids.filter(function (v) { return Boolean(v && v.DeepDive3MinMd); }).length;
          var aiPure = atoms.filter(function (a) { return a && (a.DistilledBy === 'GEMINI_AI' || a.DistilledBy === 'VIDEO_3MIN_STUDIO' || a.DistilledBy === 'PERSONAL_WAR_STORY'); }).length;

          return [
            '# VAM_DNA.md — HỒ SƠ KIẾN TRÚC HIỆN TRẠNG VAM STUDIO (' + MOD_00_CONFIG.BUILD_ID + ')',
            '- Ngày chụp tự động: ' + MOD_01_CORE_UTILS.nowIso().slice(0, 16).replace('T', ' '),
            '- Hạ tầng: HTML/CSS/Vanilla JS Modular (16 module JS độc lập) + IndexedDB + Google Apps Script + 11 bảng Google Sheets + Google Drive + Local Python Sub Engine (0đ).',
            '',
            '## 1. QUY MÔ DỮ LIỆU THỰC TẾ HIỆN TẠI',
            '- Thẻ tri thức & Bài Facebook (Tab 1/2): ' + cards.length + ' bản ghi',
            '- GitHub Repo Phòng Mổ (Tab 3): ' + repos.length + ' | Kho Đãi Vàng Repo Radar: ' + radar.length,
            '- Kho AI App & Clone Lab (Tab 7): ' + apps.length,
            '- Kho Video Radar (Tab 8): ' + vids.length + ' video (đã phân tích sâu 3 phút: ' + vid3p + ')',
            '- Kho Super Brain (Tab 9): ' + atoms.length + ' Hạt Tri Thức (Hạt AI Tinh Khiết: ' + aiPure + ')',
            '',
            '## 2. CÁC PHÂN HỆ ĐÃ HOÀN THIỆN FULL 5 GIAI ĐOẠN (V5.0 -> V5.4)',
            '- GD1 (JS_Tab9_BrainPro.js): Topic Gatekeeper VIBE_CORE/SIDE_TECH, Chưng Cất Hàng Loạt, Gộp Trùng Đồng Thuận, Bộ Sổ Tay 8 Chương Map-Reduce, Xuất .agent/skills/.',
            '- GD2 (JS_Tab9_VibeWorkbench.js): Spec Architect 4 ô, Luật UI/UX Anti-Slop & Mobile-First, Context PROGRESS.md, Gỡ Lỗi 5 Bước, Phẫu Thuật App Cũ, Schema Diff Guard.',
            '- GD3 (JS_CrossTab_Bridge.js): Lọc từ chối chủ đề Tab 2, Đẩy GitHub FB -> Tab 3, Bóc đồ nghề Video 3p -> Tab 3/7, Bản Đồ Liên Kết Xuyên Tab, Changelog tuần, Kéo thả .MD.',
            '- GD4 (JS_UX_EcoShell.js): 3 chế độ Tập Trung, Bảng Chỉ Huy 3 việc Hôm Nay, Thu gọn toolbar Tab 2/3/8, Slide-Over Reader, Auto Eco-Mode RAM, Ctrl+K phân nhóm, 3 Đèn trạng thái, Cảnh báo cổng Local, Nhắc Backup.',
            '- GD5 (JS_Production_Suite.js): Khởi tạo dự án 1-Click .BAT, Health Audit 5 trục, Pre-Flight Interviewer, Kho Công Thức Verified Tab 6, Cô lập 3 Kho Workspace, Quiz 3 Phút, Biên Bản Nghiệm Thu Phase, Auto VAM_DNA.md.',
            '',
            '## 3. RÀNG BUỘC KỸ THUẬT BẮT BUỘC CHO MỌI LẦN NÂNG CẤP TIẾP THEO',
            '- Giữ nguyên 100% tên và thứ tự cột của 11 bảng Google Sheets (chỉ nối cột mới ở cuối).',
            '- Tách tính năng mới thành file JS độc lập <= 150KB, 0 hardcode API Key, chạy đạt 105/105 Smoke Tests.'
          ].join('\n');
        });
      }

      /* === RENDER GIAO DIEN NGAN 10 TAB 9 (XƯỞNG THỰC CHIẾN & SẢN XUẤT GD5) === */
      function renderQuizBox() {
        var box = document.getElementById('psQuizContainer');
        if (!box) return;
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        box.innerHTML = state.quizQuestions.map(function (item, qIdx) {
          var chosen = state.quizAnswers[qIdx];
          var optsHtml = item.opts.map(function (op, oIdx) {
            var isPicked = chosen === oIdx;
            var styleExtra = '';
            if (chosen !== undefined) {
              if (oIdx === item.ans) styleExtra = 'border-color:#059669;background:#ecfdf5;font-weight:700;';
              else if (isPicked && oIdx !== item.ans) styleExtra = 'border-color:#dc2626;background:#fef2f2;';
            }
            return '<label style="display:block;padding:6px 9px;margin:4px 0;border:1px solid var(--border);border-radius:6px;cursor:pointer;font-size:12.5px;' + styleExtra + '">' +
              '<input type="radio" name="psQuizQ_' + qIdx + '" data-ps-q="' + qIdx + '" data-ps-o="' + oIdx + '"' + (isPicked ? ' checked' : '') + '> ' + esc(op) +
            '</label>';
          }).join('');
          return '<div class="card" style="padding:10px 12px;margin-bottom:8px;">' +
            '<div style="font-weight:800;font-size:13px;margin-bottom:6px;">' + esc(item.q) + '</div>' +
            optsHtml +
            (chosen !== undefined ? ('<div style="margin-top:6px;padding:6px 9px;border-radius:6px;font-size:12px;background:' + (chosen === item.ans ? '#ecfdf5;color:#065f46;' : '#fef2f2;color:#991b1b;') + '"><strong>' + (chosen === item.ans ? 'CHÍNH XÁC!' : 'CHƯA ĐÚNG!') + '</strong> ' + esc(item.explain) + '</div>') : '') +
          '</div>';
        }).join('');

        var radios = box.querySelectorAll('[data-ps-q]');
        for (var i = 0; i < radios.length; i++) {
          radios[i].onchange = function () {
            state.quizAnswers[Number(this.getAttribute('data-ps-q'))] = Number(this.getAttribute('data-ps-o'));
            renderQuizBox();
            var correct = 0, answered = 0;
            state.quizQuestions.forEach(function (q, idx) {
              if (state.quizAnswers[idx] !== undefined) { answered++; if (state.quizAnswers[idx] === q.ans) correct++; }
            });
            var scEl = document.getElementById('psQuizScoreLbl');
            if (scEl) scEl.textContent = 'Điểm hiện tại: ' + correct + '/' + state.quizQuestions.length + ' (Đã trả lời ' + answered + ')';
          };
        }
      }

      function render() {
        var root = document.getElementById('tab9PaneProdSuite');
        if (!root) return;
        var btns = root.querySelectorAll('[data-ps-tool]');
        for (var i = 0; i < btns.length; i++) {
          btns[i].className = (btns[i].getAttribute('data-ps-tool') === state.activeTool) ? 'btn btn-primary' : 'btn';
        }
        ['scaffold', 'audit', 'preflight', 'quiz', 'accept', 'dna'].forEach(function (k) {
          var p = document.getElementById('psPane_' + k);
          if (p) p.style.display = (k === state.activeTool) ? 'block' : 'none';
        });
        if (state.activeTool === 'quiz') renderQuizBox();
      }

      function bindControls() {
        // 1. Multi-Workspace Selector
        var wsSel = document.getElementById('workspaceSelect');
        if (wsSel) {
          wsSel.innerHTML = WORKSPACES.map(function (w) {
            return '<option value="' + w.id + '">' + w.label + '</option>';
          }).join('');
          var savedWs = MOD_01_CORE_UTILS.safeStorage.get(KEY_ACTIVE_WS, 'ws_it_mmo_default');
          state.activeWorkspace = WORKSPACES.some(function (w) { return w.id === savedWs; }) ? savedWs : 'ws_it_mmo_default';
          MOD_00_CONFIG.DEFAULT_WORKSPACE_ID = state.activeWorkspace;
          wsSel.value = state.activeWorkspace;
          wsSel.onchange = function () { applyWorkspaceSelection(this.value, false); };
        }

        // 2. Tab 6 Verified Snippets Vault
        renderTab6SnippetsVault();
        var bAddSnp = document.getElementById('btnTab6AddVerifiedSnippet');
        if (bAddSnp) {
          bAddSnp.onclick = function () {
            var ttl = String((document.getElementById('tab6SnpTitleInp') && document.getElementById('tab6SnpTitleInp').value) || '').trim();
            var tag = String((document.getElementById('tab6SnpTagInp') && document.getElementById('tab6SnpTagInp').value) || 'Custom Verified').trim();
            var code = String((document.getElementById('tab6SnpCodeInp') && document.getElementById('tab6SnpCodeInp').value) || '').trim();
            if (!ttl || !code) return MOD_01_CORE_UTILS.AppToast.show('Nhập đủ Tiêu đề và Mã công thức!', 'warn');
            var custom = [];
            try { custom = JSON.parse(MOD_01_CORE_UTILS.safeStorage.get(KEY_CUSTOM_SNIPPETS, '[]')) || []; } catch (e) {}
            custom.unshift({ id: 'snp_' + Date.now(), title: ttl, tag: tag, desc: 'Công thức cá nhân đã kiểm chứng', code: code });
            MOD_01_CORE_UTILS.safeStorage.set(KEY_CUSTOM_SNIPPETS, JSON.stringify(custom));
            document.getElementById('tab6SnpTitleInp').value = '';
            document.getElementById('tab6SnpCodeInp').value = '';
            renderTab6SnippetsVault();
            MOD_01_CORE_UTILS.AppToast.show('Đã lưu công thức vào Kho Verified Snippets!', 'ok');
          };
        }

        // 3. Prod Suite Sub-tool buttons
        var root = document.getElementById('tab9PaneProdSuite');
        if (!root) return;
        var btns = root.querySelectorAll('[data-ps-tool]');
        for (var i = 0; i < btns.length; i++) btns[i].onclick = function () { state.activeTool = this.getAttribute('data-ps-tool'); render(); };

        // Tool 1: Project Scaffold .BAT
        var bScaf = document.getElementById('btnPsDlScaffoldBat');
        if (bScaf) {
          bScaf.onclick = function () {
            var n = (document.getElementById('psScafName') && document.getElementById('psScafName').value) || 'MyVibeApp';
            var g = (document.getElementById('psScafGoal') && document.getElementById('psScafGoal').value) || '';
            var st = (document.getElementById('psScafStack') && document.getElementById('psScafStack').value) || '';
            var bat = buildNewProjectScaffoldBat(n, g, st);
            triggerDownload(bat.fileName, bat.content, 'text/plain;charset=utf-8');
            MOD_01_CORE_UTILS.AppToast.show('Đã tải ' + bat.fileName + '! Nhấp đúp để tự dựng khung dự án chuẩn GEMINI.md + CLAUDE.md + SPEC + Rules!', 'ok');
          };
        }

        // Tool 2: 5-Axis Health Audit
        var fAud = document.getElementById('psAuditFilesInp');
        if (fAud) {
          fAud.onchange = function (ev) {
            var fl = ev.target.files;
            if (!fl || fl.length === 0) return;
            state.auditFiles = [];
            var done = 0, mx = Math.min(fl.length, 15);
            for (var k = 0; k < mx; k++) {
              (function (f) {
                var rd = new FileReader();
                rd.onload = function () {
                  state.auditFiles.push({ name: f.name, size: f.size, text: String(rd.result || '') });
                  if (++done === mx) {
                    var l = document.getElementById('psAuditFilesLbl');
                    if (l) l.textContent = 'Đã nạp ' + state.auditFiles.length + ' file để kiểm toán 5 trục.';
                  }
                };
                rd.readAsText(f, 'UTF-8');
              })(fl[k]);
            }
          };
        }
        var bAudRun = document.getElementById('btnPsRunHealthAudit');
        if (bAudRun) {
          bAudRun.onclick = function () {
            var pasted = (document.getElementById('psAuditPasteCode') && document.getElementById('psAuditPasteCode').value) || '';
            var rep = runVibeCodeHealthAudit5Axes(state.auditFiles, pasted);
            var out = document.getElementById('psAuditResultBox');
            if (!rep) return MOD_01_CORE_UTILS.AppToast.show('Hãy chọn file hoặc dán code app cũ để chấm điểm 5 trục!', 'warn');
            var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
            if (out) {
              out.style.display = 'block';
              out.innerHTML =
                '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">' +
                  '<strong style="font-size:16px;color:var(--primary);">Tổng Điểm Sức Khỏe: ' + rep.totalScore + '/100 — Hạng ' + esc(rep.grade) + '</strong>' +
                '</div>' +
                '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:7px;margin-bottom:10px;">' +
                  rep.axes.map(function (ax) {
                    var clr = ax.score >= 16 ? '#059669' : (ax.score >= 12 ? '#d97706' : '#dc2626');
                    return '<div style="padding:8px;border:1px solid var(--border);border-left:4px solid ' + clr + ';border-radius:6px;background:var(--vam-bg-canvas);">' +
                      '<div style="font-weight:800;font-size:12px;">' + esc(ax.label) + ': <span style="color:' + clr + ';">' + ax.score + '/20</span></div>' +
                      '<div class="muted" style="font-size:11px;margin-top:2px;">' + esc(ax.note) + '</div>' +
                    '</div>';
                  }).join('') +
                '</div>' +
                '<div style="padding:9px 11px;background:#fef2f2;border:1px solid #fca5a5;border-radius:7px;font-size:12.5px;color:#991b1b;">' +
                  '<strong>TOP 3 VIỆC CẦN SỬA ĐẦU TIÊN:</strong><br>' +
                  (rep.top3Fixes.length ? rep.top3Fixes.map(function (f, i) { return (i + 1) + '. ' + esc(f); }).join('<br>') : 'Tuyệt vời! Mã nguồn đạt chuẩn kiến trúc sạch.') +
                '</div>';
            }
          };
        }

        // Tool 3: Pre-Flight Interviewer
        var bPfBuild = document.getElementById('btnPsBuildPreFlight');
        if (bPfBuild) {
          bPfBuild.onclick = function () {
            var txt = buildPreFlightLockedPrompt(
              document.getElementById('psPfFeat').value,
              document.getElementById('psPfQ1').value,
              document.getElementById('psPfQ2').value,
              document.getElementById('psPfQ3').value,
              document.getElementById('psPfQ4').value,
              document.getElementById('psPfQ5').value
            );
            var out = document.getElementById('psPfOutput');
            if (out) out.value = txt;
            MOD_01_CORE_UTILS.AppToast.show('Đã khóa xong 5 chốt Pre-Flight Spec Prompt!', 'ok');
          };
        }
        var bPfCp = document.getElementById('btnPsCopyPreFlight');
        if (bPfCp) bPfCp.onclick = function () {
          var v = (document.getElementById('psPfOutput') && document.getElementById('psPfOutput').value) || '';
          if (!v.trim()) return MOD_01_CORE_UTILS.AppToast.show('Hãy bấm Tạo Prompt Phản Biện trước!', 'warn');
          MOD_01_CORE_UTILS.copyPlainText(v, 'Đã Copy Pre-Flight Spec Prompt!');
        };

        // Tool 4: 3-Minute Architect Quiz (AI Generate from Super Brain or Reset)
        var bQuizAi = document.getElementById('btnPsQuizAiGen');
        if (bQuizAi) {
          bQuizAi.onclick = function () {
            var btn = this;
            btn.disabled = true; btn.textContent = 'AI đang tạo 5 câu tình huống từ 700+ hạt...';
            var snap = (typeof MOD_16_SUPER_BRAIN !== 'undefined' && MOD_16_SUPER_BRAIN.getBrainStateSnapshot) ? MOD_16_SUPER_BRAIN.getBrainStateSnapshot() : { allAtoms: [] };
            var sample = (snap.allAtoms || []).slice(0, 25).map(function (a) { return '[' + a.SourceCode + '] ' + a.AtomTitle + ': ' + String(a.AtomTakeaway || '').substring(0, 140); }).join('\n');
            var pr = 'Từ kho tri thức Vibe Code sau, hãy tạo 5 câu hỏi trắc nghiệm tình huống kiến trúc thực tế (mỗi câu 3 đáp án A/B/C, chỉ 1 đáp án đúng, kèm giải thích ngắn). CHỈ TRẢ VỀ JSON MẢNG: [{"q":"Câu hỏi...","opts":["A","B","C"],"ans":1,"explain":"Giải thích"}]\n\n' + sample;
            MOD_03_AI_ADAPTER.callAI({ tier: 'FAST', jsonMode: true, maxTokens: 2200, timeoutMs: 65000, prompt: pr }).then(function (r) {
              btn.disabled = false; btn.textContent = 'AI Sinh 5 Câu Mới Từ Super Brain';
              var parsed = MOD_03_AI_ADAPTER.parseAiJsonSafe(r.text);
              if (Array.isArray(parsed) && parsed.length >= 3) {
                state.quizQuestions = parsed.slice(0, 5);
                state.quizAnswers = {};
                renderQuizBox();
                MOD_01_CORE_UTILS.AppToast.show('Đã sinh 5 câu tình huống mới từ kho Super Brain của bạn!', 'ok');
              }
            }).catch(function (err) {
              btn.disabled = false; btn.textContent = 'AI Sinh 5 Câu Mới Từ Super Brain';
              MOD_01_CORE_UTILS.AppToast.show('Lỗi AI: ' + err.message, 'err');
            });
          };
        }
        var bQuizReset = document.getElementById('btnPsQuizReset');
        if (bQuizReset) bQuizReset.onclick = function () { state.quizQuestions = BUILTIN_QUIZ.slice(); state.quizAnswers = {}; renderQuizBox(); };

        // Tool 5: Phase Acceptance Checklist Export
        var bAccExp = document.getElementById('btnPsExportAcceptMd');
        if (bAccExp) {
          bAccExp.onclick = function () {
            var pName = (document.getElementById('psAccPhaseName') && document.getElementById('psAccPhaseName').value) || 'Phase V5.4.0';
            var chks = document.querySelectorAll('.ps-acc-chk');
            var lines = ['# BIÊN BẢN NGHIỆM THU SAU PHASE: ' + pName, '- Thời điểm chốt: ' + MOD_01_CORE_UTILS.nowIso().slice(0, 16).replace('T', ' '), ''];
            var passCnt = 0;
            for (var j = 0; j < chks.length; j++) {
              if (chks[j].checked) passCnt++;
              lines.push('- [' + (chks[j].checked ? 'x' : ' ') + '] ' + chks[j].getAttribute('data-lbl'));
            }
            lines.push('', '=> KẾT QUẢ: ' + passCnt + '/' + chks.length + ' chốt đạt chuẩn (' + (passCnt === chks.length ? 'ĐỦ ĐIỀU KIỆN DEPLOY LIVE' : 'CẦN HOÀN TẤT THÊM TRƯỚC KHI DEPLOY') + ').');
            triggerDownload('BIEN_BAN_NGHIEM_THU_' + pName.replace(/[^0-9A-Za-z_\-]/g, '_') + '.md', lines.join('\n'), 'text/markdown;charset=utf-8');
            MOD_01_CORE_UTILS.AppToast.show('Đã xuất Biên Bản Nghiệm Thu (' + passCnt + '/' + chks.length + ' chốt)!', 'ok');
          };
        }

        // Tool 6: Auto VAM_DNA.md Generator
        var bDnaGen = document.getElementById('btnPsGenVamDna');
        if (bDnaGen) {
          bDnaGen.onclick = function () {
            generateLiveVamDnaMarkdown().then(function (md) {
              var out = document.getElementById('psDnaOutput');
              if (out) out.value = md;
              MOD_01_CORE_UTILS.safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.TAB3_VAM_DNA, md);
              MOD_01_CORE_UTILS.AppToast.show('Đã cập nhật VAM_DNA.md mới nhất và đồng bộ vào Tab 3!', 'ok');
            });
          };
        }
        var bDnaDl = document.getElementById('btnPsDlVamDna');
        if (bDnaDl) {
          bDnaDl.onclick = function () {
            var v = (document.getElementById('psDnaOutput') && document.getElementById('psDnaOutput').value) || '';
            if (!v.trim()) return MOD_01_CORE_UTILS.AppToast.show('Hãy bấm Tự Động Cập Nhật VAM_DNA.md trước!', 'warn');
            triggerDownload('VAM_DNA.md', v, 'text/markdown;charset=utf-8');
          };
        }
      }

      return {
        init: function () { bindControls(); render(); return Promise.resolve(); },
        render: render,
        WORKSPACES: WORKSPACES,
        getActiveWorkspaceId: getActiveWorkspaceId,
        applyWorkspaceSelection: applyWorkspaceSelection,
        buildNewProjectScaffoldBat: buildNewProjectScaffoldBat,
        runVibeCodeHealthAudit5Axes: runVibeCodeHealthAudit5Axes,
        buildPreFlightLockedPrompt: buildPreFlightLockedPrompt,
        generateLiveVamDnaMarkdown: generateLiveVamDnaMarkdown,
        BUILTIN_SNIPPETS: BUILTIN_SNIPPETS
      };
    })();
    /* === MODULE MOD_24_PROD_SUITE END === */
