/* =========================================================================
     * === MODULE MOD_13_TAB7_AI_APP_LAB START ===
     * TAB 7: KHO AI APP & CLONE LAB (V2.0.0 PHASE 1)
     * - Tu gom link AI App tu Tab 2 + Nhap 1 dong / Hang loat 20 link chong trung Domain
     * - He thong Phan Loai Tu Sinh Nhom Dong (Dynamic Auto-Taxonomy + Gop/Sua Nhom)
     * - Den Giao Thong Kha Thi Clone (Xanh/Vang/Do) + Nhan dien Vibe-Coded App
     * - Khung Mo Xe 6 Truc + Bang So Sanh Cheo Da AI App + AI Lai Ghep Tinh Hoa
     * - Tim GitHub Nguon Mo Tuong Duong (day Tab 3) + Day Tab 5 Xuong MMO
     * - Kho Da Luu Rieng bat tu khoi Xoa Trial Tab 7 + 4 Tab con Lazy-Render sieu nhe RAM
     * ========================================================================= */
    var MOD_13_TAB7_AI_APP_LAB = (function () {
      var PRESET_GROUPS = [
        'Viết & Prompt',
        'Slide & Infographic',
        'Học Tập & EMI/CLIL',
        'OCR & PDF',
        'Audio / Video / TTS',
        'Tự Động Hóa & Agent',
        'Tiện Ích Web'
      ];

      var PIPELINE_META = {
        COLLECTED:   { label: 'Mới thu thập', cls: '' },
        XRAYED:      { label: 'Đã X-Ray', cls: 'badge-blue' },
        PROMPTED:    { label: 'Đã xuất Prompt', cls: 'badge-amber' },
        CLONED_LIVE: { label: 'Đã clone chạy thật', cls: 'badge-green' },
        MMO_ACTIVE:  { label: 'Đang kiếm tiền MMO', cls: 'badge-green' }
      };

      var state = {
        allApps: [],
        filteredApps: [],
        selectedId: null,
        activeDetailTab: 'analysis', // 'analysis' | 'xray' | 'clone' | 'pipeline'
        activeGroup: 'ALL',
        pipelineFilter: 'ALL',
        multiFilters: { greenOnly: false, vibeOnly: false, emiFit: false, savedOnly: false, notCloned: false, aliveOnly: false },
        compareIds: {},
        compareOpen: false,
        savedVault: [],
        vaultOpen: false,
        vaultSearch: '',
        pendingInboxUrls: [],
        customGroups: [],
        searchQuery: '',
        page: 1,
        isScanning: false,
        cancelRequested: false,
        lastXrayPullMs: 0,
        showRawXrayEditor: false,
        activeUiRefsCache: [],
        targetStack: 'GAS_SHEETS', // 'GAS_SHEETS' | 'NEON_POSTGRES' | 'OFFLINE_HTML'
        selectedBricks: ['B01', 'B03', 'B05', 'B11', 'B21'],
        activeBrickGroup: 1,
        activeBeatNum: 1,
        generatedMvpMap: {},
        isCloningMvp: false
      };

      /* === 1. CHUAN HOA URL / DOMAIN & BO PHAN LOAI TU SINH NHOM DONG (AUTO-TAXONOMY) === */
      function normalizeAiAppUrl(rawInput) {
        var line = String(rawInput || '').trim();
        if (!line) return null;
        var customName = '';
        var urlPart = line;
        if (line.indexOf('|') !== -1) {
          var segs = line.split('|');
          if (segs.length >= 2 && /[a-z0-9.-]+\.[a-z]{2,}/i.test(segs[1])) {
            customName = segs[0].trim();
            urlPart = segs[1].trim();
          }
        }
        var m = urlPart.match(/(?:https?:\/\/)?(?:www\.)?[A-Za-z0-9\-]+(?:\.[A-Za-z0-9\-]+)+(?:\/[^\s"'<>\]\)]*)?/i);
        if (!m) return null;
        var uStr = m[0].replace(/[),.;\]\}]+$/, '');
        if (!/^https?:\/\//i.test(uStr)) uStr = 'https://' + uStr;
        try {
          var parsed = new URL(uStr);
          var host = parsed.hostname.toLowerCase().replace(/^www\./, '');
          var pathClean = parsed.pathname.replace(/\/+$/, '');
          // Voi cac nen tang dung chung nhieu app (vercel/netlify/hf/gas/github.io), giu ca path de khong trung nhau!
          var sharedHosts = /^(huggingface\.co|script\.google\.com|chatgpt\.com|poe\.com|replit\.com|bolt\.new|lovable\.dev)$/i;
          var domainKey = sharedHosts.test(host) ? (host + pathClean.toLowerCase()) : host;
          var cleanUrl = parsed.origin + (pathClean && pathClean !== '/' ? pathClean : '');
          var autoName = customName || host.split('.')[0].replace(/[-_]/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
          return { url: cleanUrl, domainKey: domainKey, host: host, appName: autoName };
        } catch (e) {
          return null;
        }
      }

      function loadCustomGroups() {
        var raw = MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.TAB7_CUSTOM_GROUPS, '[]');
        try {
          var arr = JSON.parse(raw);
          state.customGroups = Array.isArray(arr) ? arr.filter(Boolean) : [];
        } catch (e) { state.customGroups = []; }
        return state.customGroups;
      }

      function saveCustomGroups() {
        MOD_01_CORE_UTILS.safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.TAB7_CUSTOM_GROUPS, JSON.stringify(state.customGroups || []));
      }

      function ensureGroupExistsDynamic(groupName) {
        var g = String(groupName || '').trim().substring(0, 42);
        if (!g) return 'Tiện Ích Web';
        loadCustomGroups();
        var existsPreset = PRESET_GROUPS.some(function (x) { return x.toLowerCase() === g.toLowerCase(); });
        if (existsPreset) {
          return PRESET_GROUPS.find(function (x) { return x.toLowerCase() === g.toLowerCase(); });
        }
        var existsCustom = state.customGroups.find(function (x) { return x.toLowerCase() === g.toLowerCase(); });
        if (existsCustom) return existsCustom;
        // TU DONG SINH NHOM CONG NANG MOI!
        state.customGroups.push(g);
        saveCustomGroups();
        return g;
      }

      function getAllGroupsList() {
        loadCustomGroups();
        var merged = PRESET_GROUPS.slice();
        state.customGroups.forEach(function (cg) {
          if (merged.indexOf(cg) === -1) merged.push(cg);
        });
        state.allApps.forEach(function (a) {
          var g = String(a.CategoryGroup || '').trim();
          if (g && merged.indexOf(g) === -1) merged.push(g);
        });
        return merged;
      }

      /* Phan loai thong minh 0 dong — TU DONG SINH NHOM MOI neu phat sinh ngach ngoai 7 nhom mac dinh! */
      function autoDetectOrSpawnCategoryGroup(textHay) {
        var low = String(textHay || '').toLowerCase();
        // Kiem tra cac ngach dac thu moi -> tu dong sinh nhom rieng ngay!
        if (/y khoa|clinical|medical|bệnh án|chẩn đoán|dược|bác sĩ|pubmed|diagnos|symptom|pharmacology/.test(low)) {
          return ensureGroupExistsDynamic('Y Khoa & Lâm Sàng');
        }
        if (/montessori|mầm non|trẻ em|kids|tô màu|tập đọc|busy board|early childhood/.test(low)) {
          return ensureGroupExistsDynamic('Giáo Dục Sớm & Trẻ Em');
        }
        if (/tài chính|kế toán|ngân sách|chi tiêu|stock|crypto|finance|budget|invoice/.test(low)) {
          return ensureGroupExistsDynamic('Tài Chính & Kinh Doanh');
        }
        if (/ui design|wireframe|mockup|figma|css generator|color palette|icon|font|logo/.test(low)) {
          return ensureGroupExistsDynamic('Thiết Kế UI & Đồ Họa');
        }

        // 7 nhom cong nang thuc chien mac dinh
        if (/emi|clil|quiz|flashcard|anki|học tập|tiếng anh|giáo án|ngữ pháp|từ vựng|exam|tutor|study|lesson|edtech|notebooklm/.test(low)) return 'Học Tập & EMI/CLIL';
        if (/slide|deck|gamma|infographic|mindmap|sơ đồ|excalidraw|mermaid|presentation|canva|chart|diagram/.test(low)) return 'Slide & Infographic';
        if (/ocr|pdf|scan|docling|mathpix|convert|document|word|excel|sheet|extract table/.test(low)) return 'OCR & PDF';
        if (/video|audio|voice|tts|speech|podcast|whisper|music|suno|runway|kling|heygen|capcut|subtitle|reel|remotion/.test(low)) return 'Audio / Video / TTS';
        if (/agent|workflow|automation|n8n|zapier|make\.com|mcp|scrape|crawl|bot|webhook|pipeline/.test(low)) return 'Tự Động Hóa & Agent';
        if (/prompt|writing|copywriting|blog|seo|email|chat|summariz|translate|dịch|viết/.test(low)) return 'Viết & Prompt';
        return 'Tiện Ích Web';
      }

      /* === 2. CHAM DEN GIAO THONG KHA THI CLONE (XANH / VANG / DO) & NHAN DIEN VIBE-CODED === */
      function evaluateCloneFeasibility(meta) {
        var hay = (
          String(meta.url || '') + ' ' +
          String(meta.appName || '') + ' ' +
          String(meta.title || '') + ' ' +
          String(meta.description || '') + ' ' +
          String(meta.plainTextPreview || '').substring(0, 2500)
        ).toLowerCase();
        var hints = Array.isArray(meta.vibeHints) ? meta.vibeHints : [];

        var isHeavyProprietary = /\b(midjourney|suno|udio|runwayml|runway|klingai|sora|pika\.art|heygen|elevenlabs|luma\.ai|figma\.com|photoshop|blender|veo|ideogram|leonardo\.ai)\b/.test(hay)
          || (/text-to-video|generate video|ai music generator|voice cloning|3d model generator/.test(hay) && !/wrapper|prompt|remotion|template/.test(hay));

        var isVibeCoded = hints.indexOf('HOST_VIBE_CODE') !== -1 || hints.indexOf('STACK_VIBE_MODERN') !== -1
          || /vibe code|lovable|bolt\.new|v0\.dev|vercel\.app|netlify\.app|pages\.dev|replit\.app|streamlit|github\.io|script\.google\.com|web app/.test(hay);

        var isCanvasMedium = /excalidraw|mindmap|diagram|whiteboard|slide editor|canva|infographic|pdf editor|chart|flowchart/.test(hay);

        if (isHeavyProprietary) {
          return {
            light: 'RED',
            score: 25,
            clone0DongScore: 20,
            isVibeCoded: false,
            label: 'Đỏ (25%) — Lõi Model GPU Độc Quyền',
            shortHint: 'Không clone lõi AI nặng -> Chỉ học UI/UX hoặc nối API rẻ hơn.'
          };
        }
        if (isCanvasMedium && !isVibeCoded) {
          return {
            light: 'AMBER',
            score: 76,
            clone0DongScore: 75,
            isVibeCoded: false,
            label: 'Vàng (76%) — Đồ Họa / Sơ Đồ Nhẹ',
            shortHint: 'Clone ngon theo hướng rút gọn bằng SVG / Mermaid / HTML-to-Print A4.'
          };
        }
        var score = isVibeCoded ? 95 : 88;
        return {
          light: 'GREEN',
          score: score,
          clone0DongScore: score,
          isVibeCoded: isVibeCoded,
          label: 'Xanh (' + score + '%) — ' + (isVibeCoded ? 'Vibe-Coded Cực Dễ Clone' : 'AI Wrapper / Dashboard Dễ Clone'),
          shortHint: 'Clone chuẩn 90–100% sang HTML + Google Apps Script + Sheets (hoặc Neon Postgres) với chi phí 0 đồng!'
        };
      }

      /* === 3. KHO LUU RIENG (SAVED VAULT) & HOP CHO AI APP TU TAB 2 === */
      function loadSavedVault() {
        var raw = MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.TAB7_SAVED_VAULT, '[]');
        try { var arr = JSON.parse(raw); state.savedVault = Array.isArray(arr) ? arr : []; } catch (e) { state.savedVault = []; }
        return state.savedVault;
      }
      function persistSavedVault() {
        MOD_01_CORE_UTILS.safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.TAB7_SAVED_VAULT, JSON.stringify(state.savedVault || []));
      }
      function isDomainInVault(domainKey) {
        var dk = String(domainKey || '').toLowerCase().trim();
        return Boolean(dk && state.savedVault.some(function (x) { return String(x.domainKey || '').toLowerCase() === dk; }));
      }
      function getProtectedDomainMap() {
        loadSavedVault();
        var map = {};
        state.savedVault.forEach(function (v) { if (v.domainKey) map[String(v.domainKey).toLowerCase()] = true; });
        state.allApps.forEach(function (a) { if (a.IsSavedVault && a.DomainKey) map[String(a.DomainKey).toLowerCase()] = true; });
        return map;
      }
      function upsertSavedVaultItems(items) {
        loadSavedVault();
        var added = 0;
        var now = MOD_01_CORE_UTILS.nowIso();
        (items || []).forEach(function (it) {
          var norm = normalizeAiAppUrl(it.url || it.AppUrl || '');
          if (!norm) return;
          var idx = state.savedVault.findIndex(function (x) { return String(x.domainKey || '').toLowerCase() === norm.domainKey; });
          if (idx === -1) {
            state.savedVault.unshift({
              domainKey: norm.domainKey,
              url: norm.url,
              appName: it.appName || it.AppName || norm.appName,
              group: it.group || it.CategoryGroup || 'Đã Lưu',
              savedAt: now
            });
            added++;
          } else {
            if (it.appName || it.AppName) state.savedVault[idx].appName = it.appName || it.AppName;
            if (it.group || it.CategoryGroup) state.savedVault[idx].group = it.group || it.CategoryGroup;
          }
        });
        persistSavedVault();
        return { added: added, total: state.savedVault.length };
      }

      function toggleAppSavedVault(appRec) {
        var dk = String(appRec.DomainKey || '').toLowerCase();
        if (appRec.IsSavedVault || isDomainInVault(dk)) {
          loadSavedVault();
          state.savedVault = state.savedVault.filter(function (x) { return String(x.domainKey || '').toLowerCase() !== dk; });
          persistSavedVault();
          appRec.IsSavedVault = false;
          return MOD_02_STORAGE_ADAPTER.put('ai_app_vault', appRec).then(function () {
            MOD_01_CORE_UTILS.AppToast.show('Đã gỡ "' + appRec.AppName + '" khỏi Kho Lưu Riêng.', 'info');
            reload();
          });
        } else {
          upsertSavedVaultItems([{ url: appRec.AppUrl, appName: appRec.AppName, group: appRec.CategoryGroup }]);
          appRec.IsSavedVault = true;
          return MOD_02_STORAGE_ADAPTER.put('ai_app_vault', appRec).then(function () {
            MOD_01_CORE_UTILS.AppToast.show('Đã LƯU "' + appRec.AppName + '" vào Kho Riêng (bảo vệ 100% khỏi Xóa Trial Tab 7)!', 'ok');
            reload();
          });
        }
      }

      /* HOP CHO AI APP MOI TU TAB 2 */
      function loadPendingInboxUrls() {
        var raw = MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.TAB7_PENDING_APPS, '[]');
        try { var arr = JSON.parse(raw); state.pendingInboxUrls = Array.isArray(arr) ? arr : []; } catch (e) { state.pendingInboxUrls = []; }
        return state.pendingInboxUrls;
      }
      function savePendingInboxUrls() {
        MOD_01_CORE_UTILS.safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.TAB7_PENDING_APPS, JSON.stringify(state.pendingInboxUrls || []));
      }
      function registerIncomingPendingAiApps(urlsList) {
        loadPendingInboxUrls();
        var existingDom = {};
        state.allApps.forEach(function (a) { if (a.DomainKey) existingDom[String(a.DomainKey).toLowerCase()] = true; });
        var seenPending = {};
        state.pendingInboxUrls.forEach(function (u) {
          var n = normalizeAiAppUrl(u);
          if (n) seenPending[n.domainKey] = true;
        });

        var added = 0;
        (urlsList || []).forEach(function (rawU) {
          var norm = normalizeAiAppUrl(rawU);
          if (norm && !existingDom[norm.domainKey] && !seenPending[norm.domainKey]) {
            seenPending[norm.domainKey] = true;
            state.pendingInboxUrls.unshift(norm.url);
            added++;
          }
        });
        if (state.pendingInboxUrls.length > 50) state.pendingInboxUrls = state.pendingInboxUrls.slice(0, 50);
        if (added > 0) savePendingInboxUrls();
        renderPendingInboxStrip();
        return added;
      }

      function renderPendingInboxStrip() {
        loadPendingInboxUrls();
        var existingDom = {};
        state.allApps.forEach(function (a) { if (a.DomainKey) existingDom[String(a.DomainKey).toLowerCase()] = true; });
        var clean = state.pendingInboxUrls.filter(function (u) {
          var n = normalizeAiAppUrl(u);
          return n && !existingDom[n.domainKey];
        });
        if (clean.length !== state.pendingInboxUrls.length) {
          state.pendingInboxUrls = clean;
          savePendingInboxUrls();
        }
        var navB = document.getElementById('tab7PendingAppBadge');
        if (navB) {
          navB.textContent = String(clean.length);
          navB.style.display = clean.length > 0 ? 'inline-block' : 'none';
        }
        var strip = document.getElementById('tab7PendingInboxStrip');
        var cnt = document.getElementById('tab7PendingInboxCount');
        var pills = document.getElementById('tab7PendingInboxPills');
        if (cnt) cnt.textContent = String(clean.length);
        if (!strip || !pills) return;
        if (clean.length === 0) { strip.classList.remove('visible'); return; }
        strip.classList.add('visible');
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        pills.innerHTML = clean.slice(0, 14).map(function (u) {
          var n = normalizeAiAppUrl(u);
          return '<span class="vam-link-pill-wrap vam-link-web"><a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(n ? n.host : u) + '</a></span>';
        }).join('');
      }

      /* === 3B. PARSER X-RAY DNA 6 LOP + KHO ANH GIAO DIEN MAU NEN NHE (INDEXEDDB APP_META — 0 NHOI SHEETS!) === */
      function buildUiRefMetaKey(appUuid) {
        return 't7_ui_refs_' + String(appUuid || '').trim();
      }

      function parseStructuredXRayDna(rawSummary) {
        var s = String(rawSummary || '').trim();
        if (!s || s.charAt(0) !== '{') return null;
        try {
          var obj = JSON.parse(s);
          if (obj && (obj.schemaVersion === 'VAM_XRAY_V1' || Array.isArray(obj.screens) || Array.isArray(obj.palette))) {
            return obj;
          }
          return null;
        } catch (e) {
          return null;
        }
      }

      function formatXRayDnaReadableSummary(dnaObj) {
        if (!dnaObj || typeof dnaObj !== 'object') return '';
        var lines = [
          '=== HỒ SƠ GIẢI PHẪU APP DNA (VAM X-RAY 6 LỚP) ===',
          '- App: ' + (dnaObj.appName || dnaObj.domainKey || '') + ' | URL: ' + (dnaObj.url || ''),
          '- Phong cách & Theme: ' + (dnaObj.themeMode || 'Clean Light') + ' | Font: ' + ((dnaObj.fonts || []).join(', ') || 'system-ui'),
          '- Bảng màu Hex chủ đạo: ' + ((dnaObj.palette || []).join(', ') || '(chưa có)'),
          '- Stack / Thư viện mặt tiền: ' + ((dnaObj.stack || []).join(', ') || 'Web App')
        ];
        (dnaObj.screens || []).forEach(function (sc, idx) {
          var ly = sc.layout || {};
          lines.push('');
          lines.push('--- MÀN HÌNH #' + (idx + 1) + ': ' + (sc.name || 'Chính') + ' (' + (sc.path || '/') + ') ---');
          lines.push('  + Bố cục: Header=' + Boolean(ly.hasHeader) + ', Sidebar=' + Boolean(ly.hasSidebar) + ', Tabs=' + Number(ly.tabCount || 0) + ', Cards=' + Number(ly.cardCount || 0) + ', Tables=' + Number(ly.tableCount || 0));
          if (sc.navItems && sc.navItems.length) lines.push('  + Điều hướng/Menu: ' + sc.navItems.join(' | '));
          if (sc.headings && sc.headings.length) lines.push('  + Tiêu đề chính: ' + sc.headings.slice(0, 8).join(' ; '));
          if (sc.inputs && sc.inputs.length) lines.push('  + Ô nhập liệu: ' + sc.inputs.slice(0, 12).join(' ; '));
          if (sc.selects && sc.selects.length) lines.push('  + Bộ lọc/Dropdown: ' + sc.selects.slice(0, 8).join(' ; '));
          if (sc.buttons && sc.buttons.length) lines.push('  + Nút bấm: ' + sc.buttons.slice(0, 18).join(' | '));
          if (sc.flowHints && sc.flowHints.length) lines.push('  + Luồng Input -> Output: ' + sc.flowHints.join(' -> '));
        });
        return lines.join('\n');
      }

      function loadUiRefsForApp(appUuid) {
        if (!appUuid) return Promise.resolve([]);
        return Promise.resolve().then(function () {
          return MOD_02_STORAGE_ADAPTER.getByKey('app_meta', buildUiRefMetaKey(appUuid));
        }).then(function (rec) {
          return (rec && Array.isArray(rec.items)) ? rec.items : [];
        }).catch(function () { return []; });
      }

      function saveUiRefsForApp(appUuid, itemsArr) {
        if (!appUuid) return Promise.resolve();
        var trimmed = (itemsArr || []).slice(0, 3); // Toi da 3 anh nen nhe/App chong tran IndexedDB!
        return MOD_02_STORAGE_ADAPTER.put('app_meta', {
          MetaKey: buildUiRefMetaKey(appUuid),
          items: trimmed,
          UpdatedAt: MOD_01_CORE_UTILS.nowIso()
        });
      }

      /* Nen anh chup man hinh qua HTML5 Canvas xuong < 80KB (max width 1100px) de luu sieu nhe trong IndexedDB! */
      function compressImageFileToLightweightDataUrl(fileOrBlob) {
        return new Promise(function (resolve, reject) {
          var reader = new FileReader();
          reader.onerror = function () { reject(new Error('Không đọc được dữ liệu ảnh.')); };
          reader.onload = function () {
            var img = new Image();
            img.onerror = function () { reject(new Error('Định dạng ảnh không hợp lệ.')); };
            img.onload = function () {
              var maxW = 1100;
              var w = img.width || 800;
              var h = img.height || 600;
              if (w > maxW) {
                h = Math.round(h * (maxW / w));
                w = maxW;
              }
              var canvas = document.createElement('canvas');
              canvas.width = w;
              canvas.height = h;
              var ctx = canvas.getContext('2d');
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(0, 0, w, h);
              ctx.drawImage(img, 0, 0, w, h);

              // Thu nen WebP truoc, giam chat luong neu van > 85KB -> fallback JPEG
              var quality = 0.74;
              var dataUrl = canvas.toDataURL('image/webp', quality);
              if (dataUrl.indexOf('data:image/webp') !== 0) {
                dataUrl = canvas.toDataURL('image/jpeg', quality);
              }
              while (dataUrl.length > 115000 && quality > 0.35) {
                quality -= 0.12;
                dataUrl = canvas.toDataURL('image/jpeg', quality);
              }
              var sizeKb = Math.max(1, Math.round((dataUrl.length * 0.75) / 1024));
              resolve({ dataUrl: dataUrl, width: w, height: h, sizeKb: sizeKb });
            };
            img.src = String(reader.result || '');
          };
          reader.readAsDataURL(fileOrBlob);
        });
      }

      function attachImageBlobToActiveApp(activeApp, blob, customLabel) {
        return loadUiRefsForApp(activeApp.AppUUID).then(function (curList) {
          if (curList.length >= 3) {
            throw new Error('Mỗi AI App lưu tối đa 3 ảnh UI nén nhẹ (để bảo vệ RAM). Hãy xóa bớt 1 ảnh cũ trước!');
          }
          return compressImageFileToLightweightDataUrl(blob).then(function (comp) {
            var item = {
              id: MOD_01_CORE_UTILS.generateUUID(),
              label: String(customLabel || ('Màn hình #' + (curList.length + 1))).substring(0, 40),
              dataUrl: comp.dataUrl,
              sizeKb: comp.sizeKb,
              width: comp.width,
              height: comp.height,
              driveUrl: '',
              addedAt: MOD_01_CORE_UTILS.nowIso().slice(0, 16)
            };
            curList.push(item);
            return saveUiRefsForApp(activeApp.AppUUID, curList).then(function () { return item; });
          });
        });
      }

      function openManualPasteXRayModal(activeApp) {
        MOD_01_CORE_UTILS.AppModal.open({
          title: 'Dán Gói JSON X-Ray Thủ Công — ' + activeApp.AppName,
          bodyHtml:
            '<p class="muted" style="margin-top:0;">Dán đoạn JSON bạn vừa bấm <strong>Copy JSON</strong> từ hộp nổi <em>VAM App X-Ray v1.0</em> trên trình duyệt vào đây:</p>' +
            '<textarea id="t7ManualXrayJsonInp" class="text-area" rows="9" placeholder="{\n  &quot;url&quot;: &quot;https://...&quot;,\n  &quot;palette&quot;: [...],\n  &quot;screens&quot;: [...]\n}"></textarea>',
          buttons: [
            { label: 'Hủy', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } },
            {
              label: 'Nạp & Lưu X-Ray DNA',
              cls: 'btn btn-green',
              onClick: function () {
                var raw = (document.getElementById('t7ManualXrayJsonInp').value || '').trim();
                try {
                  var parsed = JSON.parse(raw);
                  if (!parsed || typeof parsed !== 'object') throw new Error('JSON không hợp lệ');
                  if (!parsed.schemaVersion) parsed.schemaVersion = 'VAM_XRAY_V1';
                  activeApp.XRayDnaSummary = JSON.stringify(parsed);
                  if (!activeApp.PipelineStatus || activeApp.PipelineStatus === 'COLLECTED') activeApp.PipelineStatus = 'XRAYED';
                  activeApp.AliveStatus = 'ALIVE';
                  activeApp.UpdatedAt = MOD_01_CORE_UTILS.nowIso();
                  MOD_02_STORAGE_ADAPTER.put('ai_app_vault', activeApp).then(function () {
                    MOD_01_CORE_UTILS.AppModal.close();
                    MOD_01_CORE_UTILS.AppToast.show('Đã nạp xong Hồ Sơ X-Ray DNA (' + ((parsed.screens || []).length || 1) + ' màn hình)!', 'ok');
                    reload();
                  });
                } catch (e) {
                  MOD_01_CORE_UTILS.AppToast.show('JSON X-Ray chưa đúng định dạng: ' + e.message, 'err');
                }
              }
            }
          ]
        });
      }

      /* Dong bo nhanh cac goi X-Ray vua ban tu Tampermonkey len Sheet 6 -> IndexedDB Tab 7 */
      function pullXRayUpdatesFromSheets(silent) {
        var nowMs = Date.now();
        if (silent && (nowMs - state.lastXrayPullMs < 20000)) return Promise.resolve();
        state.lastXrayPullMs = nowMs;

        return MOD_02_STORAGE_ADAPTER.callGasBackend({ action: 'pullAiAppsFromSheets' }).then(function (res) {
          if (!res || !res.ok || !Array.isArray(res.records)) {
            if (!silent) MOD_01_CORE_UTILS.AppToast.show((res && res.error) || 'Cần cập nhật Code.gs v2.1.0 để đồng bộ X-Ray.', 'warn');
            return;
          }
          if (res.records.length === 0) {
            if (!silent) MOD_01_CORE_UTILS.AppToast.show('Chưa có gói X-Ray mới nào trên Google Sheets.', 'info');
            return;
          }
          // Giu cac ban ghi moi hon tu server (hoac ban ghi vua X-Ray tu Tampermonkey)
          return MOD_02_STORAGE_ADAPTER.getAll('ai_app_vault', true).then(function (localRows) {
            var localByDom = {};
            (localRows || []).forEach(function (lr) {
              if (lr.DomainKey) localByDom[String(lr.DomainKey).toLowerCase()] = lr;
            });
            var toUpsert = [];
            res.records.forEach(function (sr) {
              var dk = String(sr.DomainKey || '').toLowerCase();
              var loc = localByDom[dk];
              if (!loc) {
                toUpsert.push(sr);
              } else {
                var sNewer = String(sr.UpdatedAt || '') > String(loc.UpdatedAt || '');
                var sHasXray = Boolean(parseStructuredXRayDna(sr.XRayDnaSummary)) && !parseStructuredXRayDna(loc.XRayDnaSummary);
                if (sNewer || sHasXray) {
                  // Bao toan AppUUID cuc bo de khong mat lien ket anh UI da dan trong app_meta!
                  var merged = Object.assign({}, loc, sr);
                  merged.AppUUID = loc.AppUUID;
                  merged.IsSavedVault = Boolean(loc.IsSavedVault) || Boolean(sr.IsSavedVault);
                  toUpsert.push(merged);
                }
              }
            });
            if (toUpsert.length === 0) {
              if (!silent) MOD_01_CORE_UTILS.AppToast.show('Tab 7 đã là bản X-Ray mới nhất!', 'ok');
              return;
            }
            return MOD_02_STORAGE_ADAPTER.bulkPut('ai_app_vault', toUpsert).then(function () {
              if (!silent) MOD_01_CORE_UTILS.AppToast.show('Đã đồng bộ +' + toUpsert.length + ' AI App / Hồ Sơ X-Ray mới từ Drive 0G & Sheets!', 'ok');
              return reload();
            });
          });
        }).catch(function (err) {
          if (!silent) MOD_01_CORE_UTILS.AppToast.show('Lỗi đồng bộ X-Ray: ' + err.message, 'err');
        });
      }

      function renderUiRefStripIntoDom(activeApp) {
        var box = document.getElementById('tab7UiRefStripBox');
        if (!box) return;
        loadUiRefsForApp(activeApp.AppUUID).then(function (items) {
          state.activeUiRefsCache = items;
          if (!document.getElementById('tab7UiRefStripBox')) return;
          if (items.length === 0) {
            box.innerHTML = '<div class="muted" style="font-size:12px;">Chưa có ảnh giao diện mẫu nào (0/3). Chụp màn hình App gốc bằng <strong>Win + Shift + S</strong> rồi nhấn <strong>Ctrl + V</strong> ngay tại đây!</div>';
            return;
          }
          var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
          box.innerHTML = '<div class="t7-ui-strip">' + items.map(function (im, idx) {
            return '<div class="t7-ui-thumb-card">' +
              '<img class="t7-ui-thumb-img" src="' + esc(im.dataUrl) + '" data-ui-zoom="' + idx + '" alt="' + esc(im.label) + '">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;">' +
                '<strong>' + esc(im.label) + '</strong>' +
                '<span class="muted">' + Number(im.sizeKb || 0) + ' KB</span>' +
              '</div>' +
              '<div style="display:flex;gap:4px;flex-wrap:wrap;">' +
                '<button type="button" class="btn" data-ui-zoom="' + idx + '" style="padding:2px 6px;font-size:10.5px;">Phóng To</button>' +
                '<button type="button" class="btn" data-ui-dl="' + idx + '" style="padding:2px 6px;font-size:10.5px;">Tải Ảnh</button>' +
                (im.driveUrl
                  ? '<a class="btn btn-green" href="' + esc(im.driveUrl) + '" target="_blank" rel="noopener" style="padding:2px 6px;font-size:10.5px;text-decoration:none;">Drive 0G ↗</a>'
                  : '<button type="button" class="btn btn-green" data-ui-drive="' + idx + '" style="padding:2px 6px;font-size:10.5px;">Lưu Drive 0G</button>') +
                '<button type="button" class="btn" data-ui-del="' + idx + '" style="padding:2px 6px;font-size:10.5px;color:var(--red);">Xóa</button>' +
              '</div>' +
            '</div>';
          }).join('') + '</div>';

          var zBtns = box.querySelectorAll('[data-ui-zoom]');
          for (var z = 0; z < zBtns.length; z++) {
            zBtns[z].onclick = function () {
              var it = items[Number(this.getAttribute('data-ui-zoom'))];
              if (!it) return;
              MOD_01_CORE_UTILS.AppModal.open({
                title: 'Ảnh Giao Diện Mẫu: ' + it.label + ' (' + it.width + 'x' + it.height + ' — ' + it.sizeKb + ' KB)',
                bodyHtml: '<div style="text-align:center;"><img src="' + esc(it.dataUrl) + '" style="max-width:100%;max-height:70vh;border:1px solid #cbd5e1;border-radius:6px;"></div>',
                buttons: [{ label: 'Đóng', cls: 'btn btn-primary', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } }]
              });
            };
          }
          var dlBtns = box.querySelectorAll('[data-ui-dl]');
          for (var d = 0; d < dlBtns.length; d++) {
            dlBtns[d].onclick = function () {
              var it = items[Number(this.getAttribute('data-ui-dl'))];
              if (!it) return;
              var a = document.createElement('a');
              a.href = it.dataUrl;
              a.download = (activeApp.DomainKey || 'app').replace(/[^a-z0-9_-]/gi, '_') + '_ui_' + (Number(this.getAttribute('data-ui-dl')) + 1) + '.jpg';
              document.body.appendChild(a); a.click(); document.body.removeChild(a);
            };
          }
          var drBtns = box.querySelectorAll('[data-ui-drive]');
          for (var u = 0; u < drBtns.length; u++) {
            drBtns[u].onclick = function () {
              var btn = this;
              var idxU = Number(btn.getAttribute('data-ui-drive'));
              var it = items[idxU];
              if (!it) return;
              btn.disabled = true; btn.textContent = 'Đang lưu...';
              MOD_02_STORAGE_ADAPTER.callGasBackend({
                action: 'saveAppUiScreenshot',
                domainKey: activeApp.DomainKey || activeApp.AppName,
                label: it.label,
                dataUrl: it.dataUrl
              }).then(function (r) {
                if (r && r.ok && r.fileUrl) {
                  items[idxU].driveUrl = r.fileUrl;
                  return saveUiRefsForApp(activeApp.AppUUID, items).then(function () {
                    MOD_01_CORE_UTILS.AppToast.show('Đã sao lưu ảnh UI lên Drive 0G_CLONED_APPS_VAULT / 02_UI_REFS!', 'ok');
                    renderUiRefStripIntoDom(activeApp);
                  });
                }
                btn.disabled = false; btn.textContent = 'Lưu Drive 0G';
                MOD_01_CORE_UTILS.AppToast.show((r && r.error) || 'Chưa lưu được lên Drive 0G.', 'warn');
              }).catch(function (e) {
                btn.disabled = false; btn.textContent = 'Lưu Drive 0G';
                MOD_01_CORE_UTILS.AppToast.show('Lỗi lưu Drive 0G: ' + e.message, 'err');
              });
            };
          }
          var rmBtns = box.querySelectorAll('[data-ui-del]');
          for (var r = 0; r < rmBtns.length; r++) {
            rmBtns[r].onclick = function () {
              var idxR = Number(this.getAttribute('data-ui-del'));
              items.splice(idxR, 1);
              saveUiRefsForApp(activeApp.AppUUID, items).then(function () {
                MOD_01_CORE_UTILS.AppToast.show('Đã xóa ảnh mẫu khỏi IndexedDB.', 'info');
                renderUiRefStripIntoDom(activeApp);
              });
            };
          }
        });
      }

      /* === 3C. GIAI DOAN 3 — DONG CO CLONE 2 CHE DO + 50 DON BAY + CONG TAC GAS/NEON + FRANKENSTEIN + SANDBOX === */
      var BRICK_GROUPS_META = [
        { id: 1, title: '1. Chi Phí & 0đ (1–10)' },
        { id: 2, title: '2. Giáo Dục / VN (11–20)' },
        { id: 3, title: '3. Low-Tech UX (21–30)' },
        { id: 4, title: '4. Lõi AI Sâu (31–40)' },
        { id: 5, title: '5. MMO & Scale (41–50)' }
      ];

      var UPGRADE_BRICKS_50 = [
        // NHOM 1: CHI PHI & HA TANG 0 DONG (1-10)
        { id: 'B01', g: 1, name: '#01 BYOK xoay vòng 3–5 Gemini Key', spec: 'BYOK xoay vòng đa Gemini API Key từ người dùng (tự tránh lỗi 429, tuyệt đối không hardcode Key).' },
        { id: 'B02', g: 1, name: '#02 Gỡ Paywall & bỏ Watermark', spec: 'Không giới hạn số lượt tạo, không đóng dấu watermark, cho xuất file sạch 100%.' },
        { id: 'B03', g: 1, name: '#03 Offline-First bằng IndexedDB', spec: 'Lưu lịch sử & dữ liệu cục bộ trên IndexedDB để mở xem/sửa tức thì kể cả khi mất mạng.' },
        { id: 'B04', g: 1, name: '#04 Hạ tầng 0đ sở hữu dữ liệu riêng', spec: 'Dữ liệu nằm hoàn toàn trên Google Sheets/Drive (hoặc Neon Free Tier) thuộc sở hữu người dùng.' },
        { id: 'B05', g: 1, name: '#05 Siêu nhẹ RAM (Zero-Lag)', spec: 'Thuần HTML/CSS/Vanilla JS nhẹ RAM, không animation nặng, phân trang 20 mục/trang, chạy mượt laptop cũ.' },
        { id: 'B06', g: 1, name: '#06 Xử lý hàng loạt (Batch)', spec: 'Hỗ trợ dán 20–50 dòng hoặc nhập file CSV/TXT xử lý 1 lượt thay vì gõ lẻ từng mục.' },
        { id: 'B07', g: 1, name: '#07 Tự chọn Flash / Pro theo độ khó', spec: 'Tự động gọi Gemini Flash cho tác vụ nhanh/rẻ và Gemini Pro cho tác vụ phân tích sâu + fallback model.' },
        { id: 'B08', g: 1, name: '#08 Bộ nhớ đệm thông minh (Smart Cache)', spec: 'Băm nội dung đầu vào để lấy lại kết quả tức thì nếu trùng yêu cầu cũ, không tốn lại token AI.' },
        { id: 'B09', g: 1, name: '#09 Chạy ngay không cần đăng ký', spec: 'Mở trang là dùng thử được ngay lập tức không ép đăng ký tài khoản rườm rà.' },
        { id: 'B10', g: 1, name: '#10 Tự động sao lưu đa phiên bản', spec: 'Lưu các bản nháp cũ để khôi phục 1-Click khi kết quả AI mới không ưng bằng bản cũ.' },

        // NHOM 2: GIAO DUC, EMI/CLIL, Y KHOA & THI TRUONG VN (11-20)
        { id: 'B11', g: 2, name: '#11 Việt hóa chuẩn sư phạm/chuyên ngành', spec: 'Tiếng Việt tự nhiên chuẩn chuyên môn; giữ nguyên thuật ngữ tiếng Anh chuyên ngành kèm nghĩa Việt.' },
        { id: 'B12', g: 2, name: '#12 Khóa chuẩn SGK VN / EMI / Y khoa', spec: 'Tích hợp chọn khung chương trình SGK Tiếng Anh 6–9, EMI/CLIL Toán-Lý-Hóa hoặc phác đồ lâm sàng.' },
        { id: 'B13', g: 2, name: '#13 Xuất Word sạch & In ấn A4', spec: 'Có nút xuất văn bản thuần sạch copy vào MS Word không vỡ dấu (dùng =>, -/+) và chế độ in A4 ngang/dọc.' },
        { id: 'B14', g: 2, name: '#14 Báo cáo Zalo phụ huynh (Copy 1-Click)', spec: 'Tự soạn tin nhắn báo cáo tiến độ/điểm số gọn đẹp + Copy 1-Click mở Zalo gửi phụ huynh (không cần API trả phí).' },
        { id: 'B15', g: 2, name: '#15 Bối cảnh & ví dụ Việt Nam', spec: 'Ép AI luôn lấy ví dụ gần gũi thực tế Việt Nam thay vì bối cảnh Âu-Mỹ xa lạ.' },
        { id: 'B16', g: 2, name: '#16 2 vai trò Giáo Viên / Học Sinh', spec: 'Tách rõ chế độ Admin/Giáo viên soạn bài và chế độ Học sinh/Khách làm bài gọn nhẹ.' },
        { id: 'B17', g: 2, name: '#17 Chống gian lận (Anti-Cheat)', spec: 'Cảnh báo chuyển tab, khóa copy đề, tự xáo trộn câu hỏi & đáp án cho từng người làm.' },
        { id: 'B18', g: 2, name: '#18 Đọc mẫu IPA & Nhận xét phát âm', spec: 'Tích hợp phiên âm IPA, trọng âm, đọc mẫu Web Speech 0đ + tùy chọn gửi audio ngắn lên Gemini nhận xét.' },
        { id: 'B19', g: 2, name: '#19 Đổi 3 trình độ 1-Click', spec: 'Chuyển nhanh cùng 1 nội dung sang 3 mức: Cơ bản (trẻ nhỏ/mất gốc) — Trung bình — Chuyên sâu.' },
        { id: 'B20', g: 2, name: '#20 Từ điển thuật ngữ Hover Glossary', spec: 'Gạch chấm thuật ngữ khó trong kết quả AI; di chuột vào hiện ngay 1 dòng giải thích tiếng Việt.' },

        // NHOM 3: TRAI NGHIEM LOW-TECH & NHANH GAP 3 LAN (21-30)
        { id: 'B21', g: 3, name: '#21 Giao diện 3 bước sáng đèn', spec: 'Thanh chỉ dẫn trực quan 3 bước: 1. Nhập dữ liệu -> 2. AI xử lý -> 3. Xuất & Dùng ngay.' },
        { id: 'B22', g: 3, name: '#22 Bộ Template Mồi 1-Click', spec: 'Tích hợp sẵn 5–10 mẫu dữ liệu thực tế bấm 1 cái là điền sẵn chạy thử được ngay (tránh màn hình trống).' },
        { id: 'B23', g: 3, name: '#23 Bố cục Split-View 2 cột', spec: 'Cột trái nhập liệu/chọn mẫu, cột phải hiển thị kết quả trực tiếp song song không phải chuyển trang.' },
        { id: 'B24', g: 3, name: '#24 Sửa nhanh riêng 1 phần', spec: 'Cho phép tạo lại riêng từng khối/mục bị yếu thay vì phải chạy lại toàn bộ bài.' },
        { id: 'B25', g: 3, name: '#25 4 nút chỉnh độ dài & giọng điệu', spec: 'Gắn sẵn 4 nút 1-Click: Ngắn hơn | Dài hơn | Đời thường | Học thuật ngay dưới kết quả.' },
        { id: 'B26', g: 3, name: '#26 Phím tắt & Duyệt quẹt nhanh', spec: 'Hỗ trợ phím tắt bàn phím để duyệt/xác nhận hàng loạt mục cực nhanh không mỏi chuột.' },
        { id: 'B27', g: 3, name: '#27 Chế độ Trình Chiếu Toàn Màn Hình', spec: 'Nút phóng to toàn màn hình sạch sẽ để chiếu lên lớp học hoặc TV Box.' },
        { id: 'B28', g: 3, name: '#28 Đầu vào đa phương thức (Ảnh/PDF/Text)', spec: 'Hỗ trợ thả ảnh chụp trang sách, file PDF/TXT hoặc dán văn bản trực tiếp (qua GAS/Tampermonkey).' },
        { id: 'B29', g: 3, name: '#29 Ghim Bookmark & Ghi chú cá nhân', spec: 'Cho phép gắn sao kết quả tâm đắc và lưu ghi chú cá nhân đồng bộ tự động.' },
        { id: 'B30', g: 3, name: '#30 Nút Giải Ngố ELI5 3 dòng', spec: 'Bấm 1 nút dịch bất kỳ kết quả học thuật phức tạp nào thành ví dụ đời thường 3 dòng.' },

        // NHOM 4: LOI AI THONG MINH & CHONG AO GIAC (31-40)
        { id: 'B31', g: 4, name: '#31 Tự kiểm định AI 2 vòng (Self-Critique)', spec: 'AI tự soi lỗi kiến thức, chính tả, logic ở vòng 2 trước khi xuất kết quả cuối cùng.' },
        { id: 'B32', g: 4, name: '#32 Dẫn nguồn tài liệu gốc (RAG)', spec: 'Khóa AI chỉ trả lời từ tài liệu gốc nạp vào (Mini-RAG <100 trang trên GAS/IDB, hoặc pgvector nếu chọn Neon Postgres).' },
        { id: 'B33', g: 4, name: '#33 Xuất song song 2 phương án đối chiếu', spec: 'Tạo cùng lúc 2 góc tiếp cận (An toàn thực chiến vs Sáng tạo) để người dùng chọn hoặc trộn.' },
        { id: 'B34', g: 4, name: '#34 Tách dàn ý tư duy ẩn (CoT)', spec: 'Bắt AI kiểm tra ràng buộc & lập dàn ý logic trước khi sinh đầu ra cuối.' },
        { id: 'B35', g: 4, name: '#35 Hồ sơ Phong Cách Riêng (Style Profile)', spec: 'Lưu 1 lần giọng văn, đối tượng học sinh/khách hàng để mọi lần chạy sau tự áp dụng đúng gu.' },
        { id: 'B36', g: 4, name: '#36 Nút Phản Biện & Tìm Lỗ Hổng', spec: 'Tự chỉ ra 3 điểm yếu, rủi ro hoặc hiểu nhầm thường gặp của chính phương án vừa tạo.' },
        { id: 'B37', g: 4, name: '#37 1 Đầu vào -> 5 Định dạng đầu ra', spec: 'Từ 1 nguồn bấm 1 nút xuất đồng thời: Tóm tắt + Quiz + Flashcard + Kịch bản video + Prompt Infographic.' },
        { id: 'B38', g: 4, name: '#38 Ôn tập ngắt quãng (1–3–7 ngày)', spec: 'Tự động lên lịch nhắc ôn tập sau 1, 3 và 7 ngày để ghi nhớ dài hạn.' },
        { id: 'B39', g: 4, name: '#39 Xuất JSON/CSV/Excel chuẩn cấu trúc', spec: 'Tách kết quả thành các trường JSON sạch xuất được ngay sang Excel/Sheets/Anki.' },
        { id: 'B40', g: 4, name: '#40 Cảnh báo độ tin cậy chuyên môn', spec: 'Tự gắn nhãn nhắc kiểm chứng ở các đoạn chứa số liệu, phác đồ y khoa hoặc công thức quan trọng.' },

        // NHOM 5: THUONG MAI HOA MMO & SCALE-UP (41-50)
        { id: 'B41', g: 5, name: '#41 Gamification (Vàng/Streak/BXH)', spec: 'Tích hợp hệ thống điểm thưởng/vàng, chuỗi ngày học và bảng xếp hạng tăng tỷ lệ quay lại.' },
        { id: 'B42', g: 5, name: '#42 Mã kích hoạt / Gói dùng thử (License)', spec: 'Quản lý mã kích hoạt theo ngày/tháng ngay trên bảng Google Sheets (hoặc bảng Neon SQL).' },
        { id: 'B43', g: 5, name: '#43 Chia sẻ Link Xem Chỉ Đọc', spec: 'Tạo link chỉ đọc cho học sinh/khách (dưới 30 người đồng thời dùng GAS; trên 100 người bật nhánh Neon+Cloudflare).' },
        { id: 'B44', g: 5, name: '#44 Đóng dấu thương hiệu riêng (White-Label)', spec: 'Tự gắn tên thương hiệu/banner cá nhân (VD: BaiGiaiDenRoi.com) vào chân trang & file in.' },
        { id: 'B45', g: 5, name: '#45 Xuất Cẩm Nang .HTML Offline 1 file', spec: 'Đóng gói kết quả ra 1 file .html đọc offline trên điện thoại có sẵn thanh tìm kiếm & nút Copy.' },
        { id: 'B46', g: 5, name: '#46 Xuất sang Docs/Sheets & Webhook', spec: 'Nút xuất dữ liệu thẳng vào Google Sheets/Docs và hỗ trợ Webhook (doPost) nối tự động hóa.' },
        { id: 'B47', g: 5, name: '#47 Nút liên thông VAM Studio', spec: 'Có nút Copy JSON chuẩn để nạp ngược kết quả vào Tab 1 (Học tập) hoặc Tab 6 (Kho Vũ Khí).' },
        { id: 'B48', g: 5, name: '#48 Thống kê hành vi nhẹ (Analytics)', spec: 'Ghi nhận nhẹ lượt dùng tính năng & câu hỏi hay sai nhất để tối ưu sản phẩm.' },
        { id: 'B49', g: 5, name: '#49 Nhân bản nhanh sang ngách mới', spec: 'Tách 100% dữ liệu cấu hình ngách ra biến CONFIG riêng để đổi sang môn/ngành khác trong 10 phút.' },
        { id: 'B50', g: 5, name: '#50 Kiến trúc Adapter (GAS <-> Neon)', spec: 'Tách riêng lớp StorageAdapter để khởi đầu 0đ bằng GAS+Sheets, lên 1.000+ user thay đúng 1 lớp sang Neon Postgres.' }
      ];

      function loadClonePrefs() {
        var raw = MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.TAB7_CLONE_PREFS, '');
        if (!raw) return;
        try {
          var p = JSON.parse(raw);
          if (p && p.targetStack && /^(GAS_SHEETS|NEON_POSTGRES|OFFLINE_HTML)$/.test(p.targetStack)) {
            state.targetStack = p.targetStack;
          }
          if (p && Array.isArray(p.selectedBricks)) {
            state.selectedBricks = p.selectedBricks;
          }
        } catch (e) {}
      }

      function saveClonePrefs() {
        MOD_01_CORE_UTILS.safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.TAB7_CLONE_PREFS, JSON.stringify({
          targetStack: state.targetStack,
          selectedBricks: state.selectedBricks
        }));
      }

      function getSelectedBricksObjects(brickIds) {
        var ids = Array.isArray(brickIds) ? brickIds : state.selectedBricks;
        return UPGRADE_BRICKS_50.filter(function (b) { return ids.indexOf(b.id) !== -1; });
      }

      function buildTargetStackSpec(stackKey, brickIds) {
        var useRag = (brickIds || []).indexOf('B32') !== -1;
        if (stackKey === 'NEON_POSTGRES') {
          return {
            title: 'Neon Serverless Postgres + Web App (Cloudflare Pages / Vercel)',
            shortTag: 'Neon Postgres (Scale-Up)',
            rulesText: [
              '- KIẾN TRÚC ĐÍCH: Neon Serverless PostgreSQL (Free Tier 0.5GB, mở rộng hàng nghìn người dùng đồng thời) + Serverless API Routes (Cloudflare Pages Functions / Vercel API) + Frontend HTML/CSS/JS siêu nhẹ.',
              '- CƠ SỞ DỮ LIỆU NEON: Thiết kế chuẩn SQL Migration (CREATE TABLE có khóa chính UUID, index tìm kiếm, timestamps' + (useRag ? ', bật extension pgvector lưu vector embedding cho RAG kho tài liệu lớn' : '') + ').',
              '- BẢO MẬT NEON: Tuyệt đối KHÔNG nhúng DATABASE_URL hay API Key vào Frontend; đọc 100% từ biến môi trường Server (process.env.DATABASE_URL / env.DATABASE_URL) dùng parameterized queries chống SQL Injection.',
              '- HƯỚNG DẪN LOW-TECH: Kèm hướng dẫn từng bước tạo database miễn phí trên console.neon.tech, dán SQL Migration vào SQL Editor và điền biến môi trường.'
            ].join('\n')
          };
        }
        if (stackKey === 'OFFLINE_HTML') {
          return {
            title: 'Single-File HTML 100% Offline (IndexedDB — 0 Server)',
            shortTag: 'Offline HTML 1 File',
            rulesText: [
              '- KIẾN TRÚC ĐÍCH: Duy nhất 1 file index.html độc lập (HTML + CSS + Vanilla JS + IndexedDB) — nhấp đúp mở thẳng trên Chrome/Edge/điện thoại là chạy, KHÔNG cần server, KHÔNG cần Google Apps Script.',
              '- LƯU TRỮ & SAO LƯU: Lưu toàn bộ dữ liệu trên IndexedDB + nút Xuất/Nhập Backup .JSON 1-Click để chuyển máy.',
              '- GỌI AI: Gọi trực tiếp Google Gemini REST API từ trình duyệt với ô nhập API Key của người dùng (lưu localStorage, tuyệt đối không hardcode Key).'
            ].join('\n')
          };
        }
        return {
          title: 'Google Sheets + Google Apps Script (Code.gs) + Single-File Index.html + IndexedDB (0 Đồng)',
          shortTag: 'GAS + Sheets + HTML (0đ)',
          rulesText: [
            '- KIẾN TRÚC ĐÍCH MẶC ĐỊNH (0 ĐỒNG): Google Sheets (Database) + Google Apps Script Backend (Code.gs với doGet/doPost & LockService) + Single-File Frontend (Index.html thuần HTML/CSS/Vanilla JS + IndexedDB cache siêu nhanh).',
            '- LUẬT SẮT HỆ THỐNG:',
            '  1) Tuyệt đối KHÔNG hardcode API Key (Gemini Key / GitHub Token) hay URL/ID cá nhân trong code — mọi Key lưu localStorage (BYOK xoay vòng nhiều Key).',
            '  2) Giới hạn 45.000 ký tự/ô Google Sheets: nội dung dài hơn tự động cắt an toàn & lưu bản đầy đủ sang file JSON trên Google Drive.',
            '  3) Xóa dữ liệu trên Sheets dùng clearContent() (không dùng deleteRows để tránh lỗi hàng cố định) và giữ nguyên cấu trúc cột khi nâng cấp.',
            '  4) Kiến trúc Modular JS sạch (MOD_00 -> MOD_N), 0 dùng alert()/confirm() (dùng AppModal/AppToast riêng), kiểm định 0 lỗi cú pháp & 0 thiếu DOM ID.'
          ].join('\n')
        };
      }

      /* SINH SUPER PROMPT 4 NHIP CHUAN 95% CHONG CUT CODE (CO CONG TAC GAS/NEON + 50 DON BAY + X-RAY DNA!) */
      function buildSuperPromptBeat(appRec, beatNum, stackKey, brickIds, hasUiRefImgs) {
        var sk = stackKey || state.targetStack || 'GAS_SHEETS';
        var bIds = Array.isArray(brickIds) ? brickIds : state.selectedBricks;
        var stackSpec = buildTargetStackSpec(sk, bIds);
        var bricks = getSelectedBricksObjects(bIds);
        var parsedDna = parseStructuredXRayDna(appRec.XRayDnaSummary);
        var dnaText = parsedDna
          ? formatXRayDnaReadableSummary(parsedDna)
          : (appRec.XRayDnaSummary ? ('[Ghi chú X-Ray / Trang gốc]\n' + String(appRec.XRayDnaSummary).substring(0, 1800)) : '(Chưa chụp X-Ray 6 lớp — hãy dựa vào URL gốc, 6 trục phân tích dưới đây và ảnh chụp màn hình đính kèm nếu có.)');

        var bricksBlock = bricks.length > 0
          ? bricks.map(function (b) { return '  - [' + b.name + ']: ' + b.spec; }).join('\n')
          : '  - [Cơ bản]: Giữ gọn nhẹ, 0đ, BYOK Gemini API, giao diện tiếng Việt dễ dùng cho người không biết code.';

        var appContext = [
          '=== THÔNG TIN APP GỐC CẦN CLONE & NÂNG CẤP ===',
          '- Tên App & Link gốc: ' + appRec.AppName + ' | ' + appRec.AppUrl,
          '- Nhóm công năng: ' + (appRec.CategoryGroup || 'AI App') + ' | Đèn khả thi: ' + (appRec.CloneFeasibility || 'GREEN') + ' (' + Number(appRec.FeasibilityScore || 90) + '%)',
          '- Nỗi đau giải quyết: ' + (appRec.PainPoint1Line || ''),
          '- Ưu điểm ăn tiền PHẢI GIỮ 100%: ' + (appRec.CorePros || ''),
          '- Nhược điểm bản gốc CẦN KHẮC PHỤC: ' + (appRec.CoreCons || ''),
          '- Hướng dẫn dùng bản gốc: ' + (appRec.HowToUse3Steps || ''),
          '- Tư duy mở rộng vượt bản gốc: ' + (appRec.ExpansionAngle || ''),
          '',
          dnaText,
          '',
          '=== KIẾN TRÚC ĐÍCH ĐÃ CHỌN: ' + stackSpec.title + ' ===',
          stackSpec.rulesText,
          '',
          '=== CÁC ĐÒN BẨY NÂNG CẤP BẮT BUỘC LẮP THÊM (' + bricks.length + ' ĐÒN BẨY) ===',
          bricksBlock
        ].join('\n');

        var uiHint = hasUiRefImgs
          ? '\n[MẸO ĐẠT ĐỘ CHÍNH XÁC UI 98%]: Bạn đang có ảnh giao diện mẫu trong Tab con 2 (Kho Ảnh UI) — hãy đính kèm thêm 1–3 ảnh đó vào ngay khung chat Gemini Pro cùng lệnh Nhịp 1 này!'
          : '';

        if (beatNum === 1) {
          return [
            '=== NHỊP 1/4: KIẾN TRÚC, FEATURE PARITY MATRIX & DATABASE SCHEMA ===',
            'Hãy đóng vai Principal Full-Stack Architect chuyên dựng ứng dụng hoàn chỉnh cho Vibe Coder không biết code (CHỈ dùng Gemini API, tuyệt đối không viết code nửa vời hay placeholder).',
            '',
            appContext,
            uiHint,
            '',
            '=== NHIỆM VỤ CHỈ LÀM TRONG NHỊP 1 (CHƯA VIẾT CODE TOÀN BỘ) ===',
            '1. Lập BẢNG ĐỐI CHIẾU TÍNH NĂNG (Feature Parity Matrix) 3 cột: [Tính năng gốc giữ nguyên 100%] | [Tối ưu sang hạ tầng đích & Gemini API] | [Đòn bẩy nâng cấp vượt bản gốc].',
            '2. Thiết kế trọn bộ DATABASE SCHEMA cho kiến trúc đích (' + (sk === 'NEON_POSTGRES' ? 'Neon PostgreSQL SQL CREATE TABLE + Indexes + pgvector nếu cần' : (sk === 'OFFLINE_HTML' ? 'IndexedDB Object Stores & Schema JSON' : 'Google Sheets từng Tab, tên cột cố định, khóa UUID & cấu trúc thư mục Drive')) + ').',
            '3. Thiết kế REVERSE-ENGINEERED AI BRAIN: Viết rõ chuỗi System Prompt & JSON Schema đầu ra để Gemini API cho kết quả ngang hoặc tốt hơn App gốc.',
            '4. Chốt danh sách Module giao diện (MOD_00 -> MOD_N) & bảng màu Hex bám sát X-Ray DNA. Cuối câu hỏi tôi xác nhận để chuyển sang Nhịp 2!'
          ].join('\n');
        }

        if (beatNum === 2) {
          var targetBack = sk === 'NEON_POSTGRES'
            ? 'toàn bộ SQL Migration (schema.sql cho Neon Console) + trọn bộ mã nguồn Serverless Backend API (endpoints đọc/ghi Postgres, kiểm tra hợp lệ, biến môi trường DATABASE_URL, không hardcode mật khẩu)'
            : (sk === 'OFFLINE_HTML'
              ? 'trọn bộ lớp StorageAdapter IndexedDB + Export/Import JSON Backup + lớp gọi Gemini REST API xoay vòng đa Key (tự động hạ model dự phòng khi gặp 429)'
              : 'TOÀN BỘ FILE Code.gs hoàn chỉnh (copy-paste 1 phát chạy ngay trên Google Apps Script): tự tạo Google Sheets đúng Schema Nhịp 1, LockService chống ghi đè, doGet/doPost API đầy đủ CRUD, cắt an toàn 45.000 ký tự tràn sang Drive JSON Vault');
          return [
            '=== NHỊP 2/4: XUẤT TRỌN VẸN BACKEND & STORAGE LAYER (KHÔNG RÚT GỌN) ===',
            'Dựa chính xác trên Blueprint & Database Schema vừa chốt ở Nhịp 1 cho bản Clone nâng cấp của "' + appRec.AppName + '" (' + stackSpec.shortTag + '):',
            '',
            'Hãy xuất ĐẦY ĐỦ 100% ' + targetBack + '.',
            'YÊU CẦU NGHIÊM NGẶT:',
            '- Xuất toàn bộ code hoàn chỉnh từ dòng đầu đến dòng cuối (KHÔNG viết "// ... phần còn lại tương tự").',
            '- Không hardcode bất kỳ API Key, mật khẩu hay ID file cá nhân nào.',
            '- Kiểm tra lại toàn bộ dấu ngoặc, tên hàm, JSON response `{ ok: true/false }` đảm bảo 0 lỗi cú pháp.'
          ].join('\n');
        }

        if (beatNum === 3) {
          return [
            '=== NHỊP 3/4: XUẤT TRỌN VẸN FRONTEND SINGLE-FILE Index.html (ĐỦ 100% NÚT BẤM THẬT) ===',
            'Tiếp nối Nhịp 1 & Nhịp 2 cho bản Clone nâng cấp của "' + appRec.AppName + '" (' + stackSpec.shortTag + '):',
            '',
            'Hãy xuất TOÀN BỘ file Index.html hoàn chỉnh (HTML + CSS + Vanilla JS theo kiến trúc Module MOD_00 -> MOD_N):',
            '1. Bám sát bảng màu Hex, bố cục màn hình & danh sách nút bấm/ô nhập từ Hồ Sơ X-Ray DNA ở Nhịp 1.',
            '2. Lắp ĐẦY ĐỦ toàn bộ ' + bricks.length + ' đòn bẩy nâng cấp đã chọn ở Nhịp 1 (BYOK xoay vòng đa Gemini Key, giao diện tiếng Việt thuần sạch, siêu nhẹ RAM, phân trang 20 mục/trang, không dùng alert/confirm).',
            '3. Đảm bảo 100% nút bấm đều gắn sự kiện hoạt động thật (không nút giả/placeholder), mọi getElementById đều khớp chính xác ID trong HTML.',
            '4. Cuối file tích hợp sẵn hàm tự kiểm tra (Smoke Test) xác nhận mọi module và kết nối Backend/IndexedDB hoạt động trơn tru.'
          ].join('\n');
        }

        return [
          '=== NHỊP 4/4: KIỂM THỬ, VÁ LỖI & HƯỚNG DẪN DEPLOY A–Z CHO NGƯỜI KHÔNG BIẾT CODE ===',
          'Hãy rà soát lại toàn bộ code đã xuất ở Nhịp 2 & Nhịp 3 cho bản Clone "' + appRec.AppName + '" (' + stackSpec.shortTag + ') và cung cấp:',
          '1. BẢNG KIỂM ĐỊNH 5 LỚP: Xác nhận không sót tính năng nào trong Feature Parity Matrix, không lộ API Key, không thiếu DOM ID và không lỗi tràn 45.000 ký tự.',
          '2. HƯỚNG DẪN DEPLOY TỪNG CÚ CLICK CHUỘT (A -> Z) dành cho người không biết code: ' + (sk === 'NEON_POSTGRES' ? 'tạo project trên console.neon.tech -> chạy schema.sql -> dán DATABASE_URL lên Cloudflare Pages / Vercel -> bấm Deploy' : (sk === 'OFFLINE_HTML' ? 'lưu file index.html -> nhấp đúp mở trình duyệt -> dán Gemini API Key -> chạy thử mẫu đầu tiên' : 'tạo Google Apps Script -> dán Code.gs & Index.html -> bấm Deploy Web App -> lấy link /exec')),
          '3. KỊCH BẢN TEST 5 PHÚT: 5 thao tác kiểm chứng nhanh từ đầu vào mẫu -> AI xử lý -> lưu dữ liệu -> F5 kiểm tra không mất dữ liệu.'
        ].join('\n');
      }

      /* CHE DO LAI GHEP DA APP (FRANKENSTEIN APP BUILDER — TRON 2-5 APP THANH 1 SIEU APP!) */
      function buildFrankensteinSuperPrompt(appsList, roleMap, stackKey, brickIds) {
        var sk = stackKey || state.targetStack || 'GAS_SHEETS';
        var bIds = Array.isArray(brickIds) ? brickIds : state.selectedBricks;
        var stackSpec = buildTargetStackSpec(sk, bIds);
        var bricks = getSelectedBricksObjects(bIds);

        var appLines = (appsList || []).map(function (a, i) {
          var role = (roleMap && roleMap[a.AppUUID]) ? roleMap[a.AppUUID] : (i === 0 ? 'Lấy Giao Diện UI/UX & Bố Cục Chính' : (i === 1 ? 'Lấy Lõi Tính Năng Xử Lý AI Chính' : 'Lấy Tính Năng Bổ Trợ & Xuất Kết Quả'));
          var pd = parseStructuredXRayDna(a.XRayDnaSummary);
          return [
            '--- NGUỒN LAI GHÉP #' + (i + 1) + ': ' + a.AppName + ' (' + a.AppUrl + ') ---',
            '  * VAI TRÒ LẤY TỪ APP NÀY: ' + role,
            '  * Ưu điểm ăn tiền: ' + String(a.CorePros || '').replace(/\n/g, ' ; ').substring(0, 320),
            '  * Nhược điểm cần loại bỏ: ' + String(a.CoreCons || '').replace(/\n/g, ' ; ').substring(0, 260),
            pd ? ('  * X-Ray DNA: Theme=' + pd.themeMode + ' | Màu=' + (pd.palette || []).slice(0, 5).join(', ') + ' | Stack=' + (pd.stack || []).slice(0, 4).join(', ') + ' | Màn hình=' + (pd.screens || []).length) : ''
          ].filter(Boolean).join('\n');
        }).join('\n\n');

        return [
          '=== SUPER PROMPT LAI GHÉP ĐA APP (FRANKENSTEIN SUPER-APP BUILDER) ===',
          'Hãy đóng vai Principal Product Architect thiết kế 1 SIÊU ỨNG DỤNG MỚI bằng cách lai ghép tinh hoa của ' + (appsList || []).length + ' AI App dưới đây (vượt trội tất cả bản gốc, chạy nhẹ RAM cho người không biết code):',
          '',
          appLines,
          '',
          '=== KIẾN TRÚC ĐÍCH: ' + stackSpec.title + ' ===',
          stackSpec.rulesText,
          '',
          '=== ĐÒN BẨY NÂNG CẤP TÍCH HỢP THÊM (' + bricks.length + ' GẠCH) ===',
          bricks.map(function (b) { return '- ' + b.name + ': ' + b.spec; }).join('\n'),
          '',
          '=== LỘ TRÌNH THỰC HIỆN CHỐNG CỤT CODE ===',
          'Hãy bắt đầu bằng NHỊP 1: Lập Bảng Hợp Nhất Tính Năng (giải quyết xung đột giữa các App nguồn), chốt Tên Siêu App, Database Schema và Luồng màn hình thống nhất; sau khi tôi gõ OK mới lần lượt xuất trọn vẹn Backend (Nhịp 2) và Frontend Index.html (Nhịp 3).'
        ].join('\n');
      }

      function openFrankensteinModal() {
        var picked = getSelectedCompareApps();
        if (picked.length < 2) {
          return MOD_01_CORE_UTILS.AppToast.show('Hãy tick chọn ít nhất 2 AI App ở cột trái để Lai Ghép Siêu App!', 'warn');
        }
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        var defaultRoles = [
          'Lấy Giao Diện UI/UX & Bố Cục Chính',
          'Lấy Lõi Tính Năng Xử Lý AI Chính',
          'Lấy Tính Năng Xuất File / Báo Cáo / Gamification',
          'Lấy Luồng Nhập Liệu Hàng Loạt & Quản Lý Dữ Liệu',
          'Lấy Tính Năng Bổ Trợ Đặc Thù'
        ];
        var roleMap = {};
        picked.forEach(function (a, i) { roleMap[a.AppUUID] = defaultRoles[i] || defaultRoles[4]; });

        var roleRowsHtml = picked.map(function (a, i) {
          return '<div style="display:grid;grid-template-columns:190px 1fr;gap:8px;align-items:center;margin-bottom:6px;">' +
            '<strong style="font-size:12px;">#' + (i + 1) + ' ' + esc(a.AppName) + '</strong>' +
            '<input type="text" class="text-input t7-fk-role" data-fk-id="' + esc(a.AppUUID) + '" value="' + esc(roleMap[a.AppUUID]) + '" style="padding:5px 8px;font-size:12px;">' +
          '</div>';
        }).join('');

        var initPrompt = buildFrankensteinSuperPrompt(picked, roleMap, state.targetStack, state.selectedBricks);

        MOD_01_CORE_UTILS.AppModal.open({
          title: 'Frankenstein App Builder — Lai Ghép ' + picked.length + ' AI App Thành 1 Siêu App',
          bodyHtml:
            '<p class="muted" style="margin-top:0;">Gán vai trò bạn muốn lấy từ từng App, chọn Kiến trúc đích rồi bấm Copy &amp; Mở Gemini Pro (đã tự gắn <strong>' + state.selectedBricks.length + ' đòn bẩy nâng cấp</strong> bạn đang tick ở Tab con 3):</p>' +
            roleRowsHtml +
            '<div style="display:flex;gap:8px;align-items:center;margin:8px 0;">' +
              '<label style="font-size:12px;font-weight:700;">Kiến trúc đích:</label>' +
              '<select id="t7FkStackSel" class="ws-select" style="max-width:290px;">' +
                '<option value="GAS_SHEETS"' + (state.targetStack === 'GAS_SHEETS' ? ' selected' : '') + '>Google Sheets + Apps Script + HTML (0đ)</option>' +
                '<option value="NEON_POSTGRES"' + (state.targetStack === 'NEON_POSTGRES' ? ' selected' : '') + '>Neon Serverless Postgres + Web App (Scale-Up)</option>' +
                '<option value="OFFLINE_HTML"' + (state.targetStack === 'OFFLINE_HTML' ? ' selected' : '') + '>Single-File HTML 100% Offline (IndexedDB)</option>' +
              '</select>' +
              '<button type="button" class="btn btn-primary" id="btnT7FkRefresh" style="padding:5px 9px;font-size:11.5px;">Cập Nhật Prompt</button>' +
            '</div>' +
            '<textarea id="t7FkPromptArea" class="text-area" rows="12" style="font-size:11.5px;">' + esc(initPrompt) + '</textarea>',
          buttons: [
            {
              label: 'Copy Super Prompt Lai Ghép & Mở Gemini Pro',
              cls: 'btn btn-primary',
              onClick: function () {
                var txt = (document.getElementById('t7FkPromptArea') && document.getElementById('t7FkPromptArea').value) || initPrompt;
                MOD_01_CORE_UTILS.copyPlainText(txt, 'Đã Copy Super Prompt Lai Ghép! Sang Gemini Pro nhấn Ctrl+V -> Enter.');
                window.open('https://gemini.google.com/app', '_blank', 'noopener');
              }
            },
            { label: 'Đóng', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } }
          ]
        });

        setTimeout(function () {
          var bRef = document.getElementById('btnT7FkRefresh');
          var selS = document.getElementById('t7FkStackSel');
          var ta = document.getElementById('t7FkPromptArea');
          var rebuild = function () {
            var curRoles = {};
            var inps = document.querySelectorAll('.t7-fk-role');
            for (var i = 0; i < inps.length; i++) curRoles[inps[i].getAttribute('data-fk-id')] = inps[i].value;
            if (ta && selS) ta.value = buildFrankensteinSuperPrompt(picked, curRoles, selS.value, state.selectedBricks);
          };
          if (bRef) bRef.onclick = rebuild;
          if (selS) selS.onchange = rebuild;
        }, 40);
      }

      /* CHE DO CLONE 1: 1-CLICK CLONE MVP TUC THI BANG GEMINI API + INSTANT PREVIEW SANDBOX! */
      function extractCleanHtmlFromAiOutput(rawText) {
        var txt = String(rawText || '').trim();
        var fence = txt.match(/```(?:html)?\s*([\s\S]*?)```/i);
        if (fence && fence[1]) txt = fence[1].trim();
        var docIdx = txt.search(/<!doctype\s+html|<html\b/i);
        if (docIdx !== -1) txt = txt.substring(docIdx);
        var endIdx = txt.toLowerCase().lastIndexOf('</html>');
        if (endIdx !== -1) txt = txt.substring(0, endIdx + 7);
        return txt.trim();
      }

      function buildStarterGasTemplateForClone(appRec) {
        var safeTitle = String(appRec.AppName || 'Cloned App').replace(/[^0-9A-Za-z \u00C0-\u1EF9_-]/g, '');
        return [
          '/* Starter Code.gs — Deploy kem file Index.html vua clone tu ' + appRec.AppName + ' */',
          'function doGet() {',
          '  return HtmlService.createHtmlOutputFromFile("Index")',
          '    .setTitle("' + safeTitle + ' (0đ Clone)")',
          '    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);',
          '}',
          '',
          'function saveRecordToSheet(sheetName, rowObj) {',
          '  var ss = SpreadsheetApp.getActiveSpreadsheet() || SpreadsheetApp.create("DB_' + safeTitle.replace(/\s+/g, '_') + '");',
          '  var sh = ss.getSheetByName(sheetName || "Data") || ss.insertSheet(sheetName || "Data");',
          '  var keys = Object.keys(rowObj || {});',
          '  if (sh.getLastRow() === 0) sh.appendRow(["SavedAt"].concat(keys));',
          '  var row = [new Date().toISOString()].concat(keys.map(function(k){ return String(rowObj[k] || "").substring(0, 45000); }));',
          '  sh.appendRow(row);',
          '  return { ok: true, sheetUrl: ss.getUrl() };',
          '}'
        ].join('\n');
      }

      function openMvpSandboxModal(appName, htmlCode) {
        if (!htmlCode) return MOD_01_CORE_UTILS.AppToast.show('Chưa có mã MVP để chạy thử.', 'warn');
        MOD_01_CORE_UTILS.AppModal.open({
          title: 'Instant Preview Sandbox — Chạy Thử Bản Clone: ' + appName,
          bodyHtml:
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;font-size:12px;">' +
              '<span class="muted">Đang chạy cách ly an toàn trong Sandbox — đóng cửa sổ này sẽ tự hủy iframe để giải phóng 100% RAM!</span>' +
              '<span class="badge badge-green">' + Math.max(1, Math.round(htmlCode.length / 1024)) + ' KB</span>' +
            '</div>' +
            '<iframe id="t7LiveSandboxIframe" class="t7-sandbox-frame" sandbox="allow-scripts allow-forms allow-modals"></iframe>',
          buttons: [
            {
              label: 'Tải File Index.html Về Máy',
              cls: 'btn btn-green',
              onClick: function () {
                downloadTextFileLocal('CLONE_' + String(appName || 'app').replace(/[^a-z0-9_-]/gi, '_') + '_Index.html', htmlCode, 'text/html;charset=utf-8');
              }
            },
            {
              label: 'Đóng & Giải Phóng RAM',
              cls: 'btn btn-primary',
              onClick: function () {
                var fr = document.getElementById('t7LiveSandboxIframe');
                if (fr) { fr.srcdoc = ''; fr.remove(); }
                MOD_01_CORE_UTILS.AppModal.close();
              }
            }
          ]
        });
        setTimeout(function () {
          var fr = document.getElementById('t7LiveSandboxIframe');
          if (fr) fr.srcdoc = htmlCode;
        }, 40);
      }

      function downloadTextFileLocal(fileName, textContent, mimeType) {
        var blob = new Blob([textContent], { type: mimeType || 'text/plain;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        MOD_01_CORE_UTILS.AppToast.show('Đã tải về: ' + fileName, 'ok');
      }

      function runOneClickCloneMvp(appRec) {
        if (state.isCloningMvp) return;
        var snap = MOD_03_AI_ADAPTER.getPoolSnapshot ? MOD_03_AI_ADAPTER.getPoolSnapshot() : [];
        var cfg = MOD_03_AI_ADAPTER.loadConfigFromStorage ? MOD_03_AI_ADAPTER.loadConfigFromStorage() : {};
        var hasAi = (cfg.provider === 'openai_compat' && cfg.openaiBaseUrl && cfg.openaiModel) || snap.length > 0;
        if (!hasAi) {
          return MOD_01_CORE_UTILS.AppToast.show('Chưa nạp Gemini API Key trong Engine Room (hoặc hãy dùng Chế Độ 2: Copy Super Prompt 4 Nhịp sang Gemini Pro)!', 'warn');
        }

        state.isCloningMvp = true;
        render();

        var parsedDna = parseStructuredXRayDna(appRec.XRayDnaSummary);
        var bricks = getSelectedBricksObjects(state.selectedBricks).slice(0, 8);
        var paletteHint = (parsedDna && parsedDna.palette && parsedDna.palette.length) ? parsedDna.palette.slice(0, 5).join(', ') : '#2563eb, #059669, #f8fafc, #0f172a';
        var uiHints = parsedDna ? formatXRayDnaReadableSummary(parsedDna).substring(0, 1800) : ('Nỗi đau: ' + (appRec.PainPoint1Line || '') + '\nƯu điểm: ' + (appRec.CorePros || ''));

        var mvpPrompt = [
          'Bạn là Senior Frontend Engineer. Hãy tạo DUY NHẤT 1 FILE HTML hoàn chỉnh (bắt đầu bằng <!DOCTYPE html> và kết thúc bằng </html>, chỉ trả mã HTML, không giải thích dài dòng) là bản CLONE MVP CHẠY THẬT NGAY LẬP TỨC trên trình duyệt cho AI App sau:',
          '- Tên App: ' + appRec.AppName + ' (' + appRec.CategoryGroup + ')',
          '- Mô tả & X-Ray DNA:\n' + uiHints,
          '- Bảng màu chủ đạo: ' + paletteHint,
          '- Đòn bẩy nâng cấp ưu tiên: ' + bricks.map(function (b) { return b.name; }).join(' | '),
          '- YÊU CẦU BẮT BUỘC:',
          '  1) Giao diện tiếng Việt thuần sạch, siêu nhẹ (0 dùng CDN nặng), 2 cột (Trái: Nhập liệu + 2 nút Điền Mẫu Thử 1-Click + ô nhập Gemini API Key lưu localStorage; Phải: Kết quả đẹp + nút Copy sạch Word + nút Lưu lịch sử localStorage).',
          '  2) Nếu người dùng đã dán Gemini API Key -> gọi trực tiếp Gemini REST API (`gemini-2.5-flash`); nếu chưa dán Key -> chạy chế độ Demo thông minh tạo kết quả mẫu thật để bấm thử thấy chạy ngay!',
          '  3) Toàn bộ nút bấm hoạt động 100%, không dùng alert()/confirm(), 0 lỗi cú pháp JavaScript.'
        ].join('\n');

        MOD_03_AI_ADAPTER.callAI({ tier: 'SMART', maxTokens: 4800, prompt: mvpPrompt }).then(function (res) {
          state.isCloningMvp = false;
          var cleanHtml = extractCleanHtmlFromAiOutput(res.text);
          if (cleanHtml.length < 300 || cleanHtml.toLowerCase().indexOf('<html') === -1) {
            throw new Error('Model trả về chưa đủ cấu trúc HTML hoàn chỉnh — hãy dùng Chế độ 2 (Super Prompt 4 Nhịp) dán lên Gemini Pro!');
          }
          state.generatedMvpMap[appRec.AppUUID] = {
            html: cleanHtml,
            gas: buildStarterGasTemplateForClone(appRec),
            model: res.model || 'Gemini',
            elapsedMs: res.elapsedMs || 0,
            createdAt: MOD_01_CORE_UTILS.nowIso().slice(0, 16)
          };
          if (appRec.PipelineStatus === 'COLLECTED' || appRec.PipelineStatus === 'XRAYED') {
            appRec.PipelineStatus = 'PROMPTED';
            appRec.UpdatedAt = MOD_01_CORE_UTILS.nowIso();
            MOD_02_STORAGE_ADAPTER.put('ai_app_vault', appRec);
          }
          MOD_01_CORE_UTILS.AppToast.show('Đã sinh xong Bản Clone MVP (' + Math.round(cleanHtml.length / 1024) + ' KB)! Bấm "Mở Sandbox Chạy Thử" ngay!', 'ok');
          render();
        }).catch(function (err) {
          state.isCloningMvp = false;
          MOD_01_CORE_UTILS.AppToast.show('Clone MVP chưa xong: ' + err.message, 'warn');
          render();
        });
      }

      /* NHAT KY BAN CLONE (CLONE CHANGELOG LUU INDEXEDDB APP_META) */
      function buildCloneLogKey(appUuid) { return 't7_clone_log_' + String(appUuid || '').trim(); }
      function loadCloneChangelog(appUuid) {
        if (!appUuid) return Promise.resolve([]);
        return Promise.resolve().then(function () {
          return MOD_02_STORAGE_ADAPTER.getByKey('app_meta', buildCloneLogKey(appUuid));
        }).then(function (rec) {
          return (rec && Array.isArray(rec.entries)) ? rec.entries : [];
        }).catch(function () { return []; });
      }
      function saveCloneChangelog(appUuid, entries) {
        return MOD_02_STORAGE_ADAPTER.put('app_meta', {
          MetaKey: buildCloneLogKey(appUuid),
          entries: (entries || []).slice(0, 20),
          UpdatedAt: MOD_01_CORE_UTILS.nowIso()
        });
      }
      function renderCloneChangelogIntoDom(activeApp) {
        var box = document.getElementById('tab7CloneChangelogBox');
        if (!box) return;
        loadCloneChangelog(activeApp.AppUUID).then(function (entries) {
          if (!document.getElementById('tab7CloneChangelogBox')) return;
          if (entries.length === 0) {
            box.innerHTML = '<div class="muted" style="font-size:12px;">Chưa có phiên bản Clone nào được ghi nhật ký. Khi bạn deploy thành công bản Clone (GAS `/exec` hoặc Neon/Cloudflare), hãy lưu mốc v1.0 ở dưới!</div>';
            return;
          }
          var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
          box.innerHTML = entries.map(function (en, idx) {
            return '<div class="t7-clog-item">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">' +
                '<span><strong style="color:var(--primary);">' + esc(en.ver || 'v1.0') + '</strong> <span class="badge">' + esc(en.stack || 'GAS+Sheets') + '</span> <span class="muted">' + esc(en.at || '') + '</span></span>' +
                '<div style="display:flex;gap:4px;">' +
                  (en.url ? '<a class="btn btn-green" href="' + esc(en.url) + '" target="_blank" rel="noopener" style="padding:2px 6px;font-size:10.5px;text-decoration:none;">Mở App ↗</a>' : '') +
                  '<button type="button" class="btn" data-clg-del="' + idx + '" style="padding:2px 6px;font-size:10.5px;color:var(--red);">Xóa</button>' +
                '</div>' +
              '</div>' +
              (en.note ? '<div style="margin-top:3px;">' + esc(en.note) + '</div>' : '') +
            '</div>';
          }).join('');
          var dBtns = box.querySelectorAll('[data-clg-del]');
          for (var i = 0; i < dBtns.length; i++) {
            dBtns[i].onclick = function () {
              entries.splice(Number(this.getAttribute('data-clg-del')), 1);
              saveCloneChangelog(activeApp.AppUUID, entries).then(function () { renderCloneChangelogIntoDom(activeApp); });
            };
          }
        });
      }

      /* === 4. PHAN TICH 6 TRUC (HEURISTIC 0 DONG + DEEP AI TU SINH NHOM DONG) === */
      function buildHeuristicAppProfile(normObj, probeRes, userGoal) {
        var title = (probeRes && probeRes.title) ? probeRes.title : normObj.appName;
        var desc = (probeRes && probeRes.description) ? probeRes.description : '';
        var plain = (probeRes && probeRes.plainTextPreview) ? probeRes.plainTextPreview : '';
        var headings = (probeRes && Array.isArray(probeRes.headings)) ? probeRes.headings : [];
        var navButtons = (probeRes && Array.isArray(probeRes.navButtons)) ? probeRes.navButtons : [];
        var isSpaShell = Boolean(probeRes && probeRes.isSpaShell);
        var hay = title + ' ' + desc + ' ' + headings.join(' ') + ' ' + navButtons.join(' ') + ' ' + plain + ' ' + normObj.url;
        var feas = evaluateCloneFeasibility({ url: normObj.url, appName: normObj.appName, title: title, description: desc, plainTextPreview: plain, vibeHints: probeRes ? probeRes.vibeHints : [] });
        var groupName = autoDetectOrSpawnCategoryGroup(hay);
        var hasPricing = Boolean(probeRes && probeRes.vibeHints && probeRes.vibeHints.indexOf('HAS_PRICING_PAGE') !== -1);
        var now = MOD_01_CORE_UTILS.nowIso();

        var probeSummaryParts = [];
        if (isSpaShell) probeSummaryParts.push('[SPA_JS_SHELL] Trang web này dựng bằng JavaScript (SPA) -> máy chủ chỉ thấy khung vỏ ngoài. Hãy mở trang gốc nhấn Alt+Shift+X (chụp X-Ray) hoặc dán ảnh màn hình Ctrl+V vào Tab con 2 rồi bấm Deep AI!');
        if (title) probeSummaryParts.push('Tiêu đề: ' + title);
        if (desc) probeSummaryParts.push('Mô tả Meta: ' + desc);
        if (headings.length) probeSummaryParts.push('Các mục/tiêu đề trên trang (' + headings.length + '): ' + headings.slice(0, 18).join(' | '));
        if (navButtons.length) probeSummaryParts.push('Các nút bấm/menu thấy được (' + navButtons.length + '): ' + navButtons.slice(0, 25).join(' | '));
        if (plain) probeSummaryParts.push('Trích nội dung trang:\n' + plain.substring(0, 4500));

        return {
          AppUUID: MOD_01_CORE_UTILS.generateUUID(),
          AppName: (title && title.length <= 65 && !/just a moment|cloudflare|403|404/i.test(title)) ? title : normObj.appName,
          AppUrl: normObj.url,
          DomainKey: normObj.domainKey,
          CategoryGroup: groupName,
          CloneFeasibility: feas.light,
          FeasibilityScore: feas.score,
          IsVibeCoded: feas.isVibeCoded,
          PricingTeardown: hasPricing ? 'Có gói Free giới hạn + gói Pro trả phí -> Bản Clone dùng BYOK Gemini API tiết kiệm 100%.' : 'Web App miễn phí / Freemium (bấm Deep AI để soi kỹ mô hình kiếm tiền & quảng cáo).',
          TargetAudience: 'Đang chờ Deep AI mổ sâu chân dung người dùng thực sự (độ tuổi, bối cảnh dùng, ai hưởng lợi nhất).',
          PainPoint1Line: desc || ('Ứng dụng thuộc nhóm ' + groupName + ' tại ' + normObj.host + ' — bấm "Deep AI (Mổ Sâu Người Dùng 360°)" để phân tích chi tiết.'),
          FeatureInventory: headings.length > 0 || navButtons.length > 0
            ? ('Phát hiện sơ bộ từ trang web:\n- Các mục chính: ' + (headings.slice(0, 10).join(', ') || '(chưa đọc được)') + '\n- Các nút/chức năng thấy được: ' + (navButtons.slice(0, 15).join(', ') || '(chưa đọc được)') + '\n-> Bấm "Deep AI (Mổ Sâu Người Dùng 360°)" để AI kiểm kê & đếm chi tiết từng chức năng!')
            : 'Chưa kiểm kê được danh sách chức năng chi tiết (nếu là Web App SPA, hãy chụp X-Ray Alt+Shift+X hoặc dán ảnh màn hình ở Tab con 2 rồi bấm Deep AI!).',
          UserExperienceAudit: 'Bấm "Deep AI (Mổ Sâu Người Dùng 360°)" để chấm trải nghiệm sử dụng thật (độ dễ dùng, độ cuốn hút, thiết bị phù hợp, điểm gây phiền).',
          AllVisibleAspects: 'Bấm "Deep AI (Mổ Sâu Người Dùng 360°)" để phân tích 360°: Nội dung/học liệu, Hình ảnh & Âm thanh, Gamification, Lưu tiến độ, Offline/In ấn & Độ an toàn.',
          CorePros: '- Chưa phân tích sâu — bấm "Deep AI (Mổ Sâu Người Dùng 360°)" để rút ra ưu điểm thực tế từ góc nhìn người dùng.',
          CoreCons: '- Chưa phân tích sâu — bấm "Deep AI (Mổ Sâu Người Dùng 360°)" để chỉ rõ thiếu sót và điểm đau khi dùng thực tế.',
          HowToUse3Steps: 'Bấm "Deep AI (Mổ Sâu Người Dùng 360°)" để tạo hướng dẫn hành trình sử dụng thực tế từng bước cho người mới.',
          ExpansionAngle: 'Bấm "Deep AI (Mổ Sâu Người Dùng 360°)" để nhận 5–7 góc mở rộng & nâng cấp vượt bản gốc từ cả trải nghiệm người dùng lẫn hạ tầng 0đ.',
          Clone0DongScore: feas.clone0DongScore,
          PipelineStatus: 'COLLECTED',
          AliveStatus: (probeRes && probeRes.aliveStatus) ? probeRes.aliveStatus : 'UNKNOWN',
          LastCheckedAt: now,
          XRayDnaSummary: probeSummaryParts.join('\n'),
          CloneDeployUrl: '',
          IsSavedVault: isDomainInVault(normObj.domainKey),
          IsStarred: false,
          UserNote: userGoal ? ('Mục tiêu: ' + userGoal) : '',
          SourceOrigin: 'TAB7_INPUT',
          IsDeleted: false,
          CreatedAt: now,
          UpdatedAt: now
        };
      }

      function buildUserDeepDivePrompt(appRec, hasAttachedImg) {
        var curGroups = getAllGroupsList().join(' | ');
        var parsedDna = parseStructuredXRayDna(appRec.XRayDnaSummary);
        var richEvidence = parsedDna
          ? formatXRayDnaReadableSummary(parsedDna)
          : String(appRec.XRayDnaSummary || appRec.PainPoint1Line || '').substring(0, 6000);

        return [
          'Bạn là Chuyên gia Phân Tích Sản Phẩm & Trải Nghiệm Người Dùng (Senior Product Manager & UX Researcher).',
          'YÊU CẦU CỐT LÕI: Hãy MỔ XẺ CHUYÊN SÂU 360° ứng dụng dưới đây ĐỨNG TRÊN CƯƠNG VỊ NGƯỜI DÙNG THỰC TẾ (trải nghiệm, công dụng, từng chức năng cụ thể, cảm giác dùng thật, ưu/nhược điểm đời thực) — TUYỆT ĐỐI KHÔNG nói chung chung kỹ thuật sáo rỗng kiểu "chạy trên trình duyệt không cần cài đặt" hay "phụ thuộc server hãng"!',
          '',
          '=== DỮ LIỆU THỰC TẾ THU ĐƯỢC TỪ APP ===',
          '- Tên App & Link: ' + appRec.AppName + ' | ' + appRec.AppUrl,
          '- Mục tiêu/Góc nhìn người dùng: ' + (appRec.UserNote || 'Phân tích cực sâu công dụng, toàn bộ chức năng, trải nghiệm người dùng và cách mở rộng nâng cấp vượt bản gốc'),
          '- Các nhóm công năng hiện có: ' + curGroups,
          hasAttachedImg ? '- ĐÍNH KÈM ẢNH CHỤP MÀN HÌNH THẬT CỦA APP: Hãy quan sát kỹ từng nút bấm, thẻ bài, màu sắc, chữ hiển thị và chức năng nhìn thấy trong ảnh đính kèm!' : '',
          '- Hồ sơ nội dung / X-Ray DNA thu thập được:\n' + richEvidence,
          '',
          'QUY TẮC TRUNG THỰC: Chỉ mô tả chắc chắn những chức năng thấy rõ từ dữ liệu/ảnh/tên miền; nếu một khía cạnh chưa đủ bằng chứng (VD: trang là SPA chưa chụp X-Ray), hãy ghi rõ "[Cần mở trang chụp X-Ray Alt+Shift+X hoặc dán ảnh UI để xác nhận thêm]" bên cạnh phần suy luận hợp lý.',
          'QUY TẮC PHÂN NHÓM TỰ SINH ĐỘNG: Chọn 1 nhóm phù hợp nhất trong danh sách trên; NẾU App thuộc ngách mới chưa có thì TỰ ĐẶT 1 tên nhóm tiếng Việt ngắn gọn (2–4 từ) để hệ thống tự sinh nhóm mới!',
          '',
          'Hãy trả về ĐÚNG 1 đối tượng JSON (không bọc markdown ```json, dùng \\n để xuống dòng trong chuỗi):',
          '{',
          '  "appName": "Tên chuẩn đẹp của App",',
          '  "categoryGroup": "Tên nhóm công năng (có sẵn hoặc tự sinh mới)",',
          '  "cloneFeasibility": "GREEN hoặc AMBER hoặc RED",',
          '  "feasibilityScore": 0-100,',
          '  "isVibeCoded": true/false,',
          '  "targetAudience": "Chân dung người dùng thật (Ai dùng chính? Độ tuổi/trình độ? Dùng trong hoàn cảnh thực tế nào? Ai là người trả tiền/chọn app?)",',
          '  "painPoint1Line": "Công dụng chính & nỗi đau thực sự App giải quyết (2 câu súc tích, dễ hiểu cho người không biết công nghệ)",',
          '  "featureInventory": "KIỂM KÊ CHI TIẾT TOÀN BỘ CHỨC NĂNG (ghi rõ: Tổng cộng khoảng X chức năng/chế độ chính):\\n1. [Tên chức năng 1]: Người dùng bấm vào sẽ làm gì, tương tác ra sao, nhận được kết quả gì?\\n2. [Tên chức năng 2]: ...\\n(Liệt kê ĐẦY ĐỦ tất cả các chức năng/chế độ chơi/học/công cụ con nhìn thấy được!)",',
          '  "userExperienceAudit": "ĐÁNH GIÁ TRẢI NGHIỆM NGƯỜI DÙNG THỰC TẾ (UX):\\n- Giao diện & Độ dễ dùng (người mới/trẻ em/phụ huynh có tự bấm được ngay không?): ...\\n- Tính cuốn hút & giữ chân (hình ảnh, âm thanh, phản hồi, gamification): ...\\n- Thiết bị phù hợp (Điện thoại / iPad / Laptop / TV) & Ma sát (đăng nhập, quảng cáo, tốc độ): ...",',
          '  "allVisibleAspects": "PHÂN TÍCH 360° MỌI KHÍA CẠNH NHÌN THẤY CỦA APP:\\n- Nội dung & Chất lượng học liệu/dữ liệu: ...\\n- Hình ảnh, Âm thanh & Giọng đọc (TTS/Audio): ...\\n- Lưu tiến độ, Tài khoản & Cá nhân hóa: ...\\n- Khả năng dùng Offline, Xuất file / In ấn: ...\\n- Độ tin cậy, An toàn & Quyền riêng tư: ...",',
          '  "corePros": "4–5 gạch đầu dòng ƯU ĐIỂM THỰC TẾ ĐẮT GIÁ NHẤT dưới góc nhìn người dùng (cụ thể, không sáo rỗng)",',
          '  "coreCons": "4–5 gạch đầu dòng NHƯỢC ĐIỂM, THIẾU SÓT & ĐIỂM ĐAU KHI DÙNG THẬT (dùng lâu sẽ chán/thiếu gì? bất tiện chỗ nào?)",',
          '  "howToUse3Steps": "HÀNH TRÌNH NGƯỜI DÙNG TỪ A ĐẾN Z:\\nBước 1 (Vào App): ...\\nBước 2 (Chọn chức năng & Thao tác): ...\\nBước 3 (Nhận kết quả & Duy trì dùng lại): ...",',
          '  "pricingTeardown": "Phân tích mô hình giá / Miễn phí hay Freemium / Có quảng cáo hay khóa tính năng gì không?",',
          '  "expansionAngle": "5–7 HƯỚNG MỞ RỘNG & NÂNG CẤP VƯỢT BẢN GỐC (từ cả trải nghiệm người dùng lẫn tính năng thực chiến nếu bạn Clone sang 0đ GAS+Sheets hoặc Neon Postgres)"',
          '}'
        ].filter(Boolean).join('\n');
      }

      function enrichAiAppWithAI(appRec) {
        return Promise.resolve().then(function () {
          var snap = MOD_03_AI_ADAPTER.getPoolSnapshot ? MOD_03_AI_ADAPTER.getPoolSnapshot() : [];
          var cfg = MOD_03_AI_ADAPTER.loadConfigFromStorage ? MOD_03_AI_ADAPTER.loadConfigFromStorage() : {};
          var hasAi = (cfg.provider === 'openai_compat' && cfg.openaiBaseUrl && cfg.openaiModel) || snap.length > 0;
          if (!hasAi) throw new Error('Chưa nạp Gemini API Key trong Engine Room (Phòng Máy).');

          // Neu ban ghi cu chua co XRayDnaSummary -> tu dong goi probeAiAppUrl lay them tieu de/nut bam/noi dung moi nhat!
          var needFreshProbe = (!appRec.XRayDnaSummary || String(appRec.XRayDnaSummary).trim().length < 80) && Boolean(appRec.AppUrl);
          var probeJob = needFreshProbe
            ? MOD_02_STORAGE_ADAPTER.callGasBackend({ action: 'probeAiAppUrl', url: appRec.AppUrl }).then(function (pr) {
                if (pr && pr.ok) {
                  var parts = [];
                  if (pr.isSpaShell) parts.push('[SPA_JS_SHELL]');
                  if (pr.title) parts.push('Tiêu đề: ' + pr.title);
                  if (pr.description) parts.push('Mô tả: ' + pr.description);
                  if (Array.isArray(pr.headings) && pr.headings.length) parts.push('Tiêu đề mục: ' + pr.headings.slice(0, 18).join(' | '));
                  if (Array.isArray(pr.navButtons) && pr.navButtons.length) parts.push('Nút/Menu: ' + pr.navButtons.slice(0, 25).join(' | '));
                  if (pr.plainTextPreview) parts.push('Nội dung trang:\n' + String(pr.plainTextPreview).substring(0, 4500));
                  if (parts.length > 0) appRec.XRayDnaSummary = parts.join('\n');
                  if (pr.aliveStatus) appRec.AliveStatus = pr.aliveStatus;
                }
              }).catch(function () {})
            : Promise.resolve();

          return probeJob.then(function () { return loadUiRefsForApp(appRec.AppUUID); });
        }).then(function (uiImgs) {
          var inlineImg = null;
          if (uiImgs && uiImgs.length > 0 && uiImgs[0].dataUrl) {
            var dUrl = String(uiImgs[0].dataUrl);
            var cIdx = dUrl.indexOf(',');
            if (cIdx !== -1) {
              var mimeM = dUrl.substring(0, cIdx).match(/data:([^;]+);base64/i);
              inlineImg = {
                mimeType: mimeM ? mimeM[1] : 'image/jpeg',
                data: dUrl.substring(cIdx + 1)
              };
            }
          }

          var prompt = buildUserDeepDivePrompt(appRec, Boolean(inlineImg));
          var callOpts = { tier: 'SMART', jsonMode: true, maxTokens: 6144, prompt: prompt };
          if (inlineImg) callOpts.inlineData = inlineImg;

          return MOD_03_AI_ADAPTER.callAI(callOpts).then(function (res) {
            var parsed = MOD_03_AI_ADAPTER.parseAiJsonSafe(res.text);
            if (!parsed || typeof parsed !== 'object') {
              throw new Error('AI trả về định dạng chưa chuẩn JSON (thử bấm Deep AI lại 1 lần nữa hoặc đổi Model SMART).');
            }
            if (parsed.appName) appRec.AppName = String(parsed.appName).substring(0, 80);
            if (parsed.categoryGroup) appRec.CategoryGroup = ensureGroupExistsDynamic(parsed.categoryGroup);
            if (parsed.cloneFeasibility && /^(GREEN|AMBER|RED)$/i.test(parsed.cloneFeasibility)) appRec.CloneFeasibility = String(parsed.cloneFeasibility).toUpperCase();
            if (parsed.feasibilityScore !== undefined) {
              var sc = Math.max(0, Math.min(100, Number(parsed.feasibilityScore) || 85));
              appRec.FeasibilityScore = sc;
              appRec.Clone0DongScore = sc;
            }
            if (parsed.isVibeCoded !== undefined) appRec.IsVibeCoded = Boolean(parsed.isVibeCoded);
            if (parsed.targetAudience) appRec.TargetAudience = String(parsed.targetAudience);
            if (parsed.painPoint1Line) appRec.PainPoint1Line = String(parsed.painPoint1Line);
            if (parsed.featureInventory) appRec.FeatureInventory = String(parsed.featureInventory);
            if (parsed.userExperienceAudit) appRec.UserExperienceAudit = String(parsed.userExperienceAudit);
            if (parsed.allVisibleAspects) appRec.AllVisibleAspects = String(parsed.allVisibleAspects);
            if (parsed.pricingTeardown) appRec.PricingTeardown = String(parsed.pricingTeardown);
            if (parsed.corePros) appRec.CorePros = String(parsed.corePros);
            if (parsed.coreCons) appRec.CoreCons = String(parsed.coreCons);
            if (parsed.howToUse3Steps) appRec.HowToUse3Steps = String(parsed.howToUse3Steps);
            if (parsed.expansionAngle) appRec.ExpansionAngle = String(parsed.expansionAngle);
            appRec.UpdatedAt = MOD_01_CORE_UTILS.nowIso();
            return appRec;
          });
        });
      }

      /* QUET HANG LOAT 1 -> 20 LINK AI APP (PROBE SONG/CHET + PHAN TICH 6 TRUC + AUTO-TAXONOMY) */
      function runBatchAnalyzeAiApps(overrideRawText) {
        if (state.isScanning) return;
        var rawText = overrideRawText !== undefined ? String(overrideRawText) : ((document.getElementById('tab7BatchInput') && document.getElementById('tab7BatchInput').value) || '');
        var userGoal = (document.getElementById('tab7GoalInput') && document.getElementById('tab7GoalInput').value || '').trim();
        var lines = rawText.split(/\r?\n/);
        var targets = [];
        var seenDom = {};
        for (var i = 0; i < lines.length; i++) {
          var n = normalizeAiAppUrl(lines[i]);
          if (n && !seenDom[n.domainKey]) {
            seenDom[n.domainKey] = true;
            targets.push(n);
            if (targets.length >= 20) break;
          }
        }
        if (targets.length === 0) {
          return MOD_01_CORE_UTILS.AppToast.show('Chưa có đường link AI App hợp lệ nào để mổ!', 'warn');
        }

        state.isScanning = true;
        state.cancelRequested = false;
        var btnB = document.getElementById('btnTab7AnalyzeBatch');
        var btnC = document.getElementById('btnTab7Cancel');
        var stEl = document.getElementById('tab7ScanStatus');
        if (btnB) btnB.disabled = true;
        if (btnC) btnC.style.display = 'inline-flex';

        var idx = 0, done = 0;
        var newlyAnalyzedIds = [];

        function nextApp() {
          if (state.cancelRequested || idx >= targets.length) {
            state.isScanning = false;
            if (btnB) btnB.disabled = false;
            if (btnC) btnC.style.display = 'none';
            if (stEl) stEl.textContent = 'Hoàn tất! Đã mổ ' + done + '/' + targets.length + ' AI App.';
            if (newlyAnalyzedIds.length >= 2) {
              state.compareIds = {};
              newlyAnalyzedIds.slice(0, 5).forEach(function (id) { state.compareIds[id] = true; });
              state.compareOpen = true;
            }
            if (newlyAnalyzedIds.length > 0) state.selectedId = newlyAnalyzedIds[0];
            reload().then(function () { MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED'); });
            return;
          }

          var t = targets[idx];
          idx++;
          if (stEl) stEl.textContent = 'Đang kiểm tra & mổ (' + idx + '/' + targets.length + '): ' + t.host + '...';

          MOD_02_STORAGE_ADAPTER.callGasBackend({ action: 'probeAiAppUrl', url: t.url })
            .catch(function () { return { ok: false, aliveStatus: 'UNKNOWN', title: t.appName, description: '', plainTextPreview: '', vibeHints: [] }; })
            .then(function (probeRes) {
              var rec = buildHeuristicAppProfile(t, probeRes, userGoal);
              var old = state.allApps.find(function (a) { return String(a.DomainKey || '').toLowerCase() === t.domainKey; });
              if (old) {
                rec.AppUUID = old.AppUUID;
                rec.IsSavedVault = Boolean(old.IsSavedVault) || isDomainInVault(t.domainKey);
                rec.IsStarred = Boolean(old.IsStarred);
                rec.PipelineStatus = old.PipelineStatus || 'COLLECTED';
                rec.CloneDeployUrl = old.CloneDeployUrl || '';
                if (old.UserNote && !userGoal) rec.UserNote = old.UserNote;
                rec.CreatedAt = old.CreatedAt || rec.CreatedAt;
              }
              return enrichAiAppWithAI(rec).catch(function () { return rec; });
            })
            .then(function (finalRec) {
              return MOD_02_STORAGE_ADAPTER.put('ai_app_vault', finalRec).then(function () {
                done++;
                newlyAnalyzedIds.push(finalRec.AppUUID);
              });
            })
            .then(function () { setTimeout(nextApp, 260); })
            .catch(function () { setTimeout(nextApp, 260); });
        }

        nextApp();
      }

      /* === 5. QUAN LY / GOP NHOM CONG NANG & TIM GITHUB TUONG DUONG & SO SANH CHEO === */
      function openManageGroupsModal() {
        var groups = getAllGroupsList();
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        var listRows = groups.map(function (g) {
          var cnt = state.allApps.filter(function (a) { return a.CategoryGroup === g; }).length;
          var isPreset = PRESET_GROUPS.indexOf(g) !== -1;
          return '<div style="display:flex;justify-content:space-between;align-items:center;padding:5px 0;border-bottom:1px dashed #e2e8f0;font-size:12.5px;">' +
            '<span><strong>' + esc(g) + '</strong> (' + cnt + ' App) ' + (isPreset ? '<span class="badge">Mặc định</span>' : '<span class="badge" style="background:#faf5ff;color:#6b21a8;border-color:#c084fc;">Tự sinh</span>') + '</span>' +
          '</div>';
        }).join('');

        var opts = groups.map(function (g) { return '<option value="' + esc(g) + '">' + esc(g) + '</option>'; }).join('');
        var bodyHtml =
          '<p class="muted" style="margin-top:0;">Hệ thống tự sinh nhóm mới khi gặp ngách lạ. Bạn có thể tạo nhóm mới hoặc gộp 2 nhóm giống nhau tại đây để kho luôn gọn:</p>' +
          '<div style="max-height:170px;overflow-y:auto;margin-bottom:10px;padding:6px 8px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;">' + listRows + '</div>' +
          '<div class="field-row"><label class="field-label">Gộp toàn bộ App từ nhóm nguồn -> sang nhóm đích:</label>' +
            '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">' +
              '<select id="t7MergeSrcGrp" class="ws-select" style="flex:1;">' + opts + '</select>' +
              '<span>-&gt;</span>' +
              '<select id="t7MergeDstGrp" class="ws-select" style="flex:1;">' + opts + '</select>' +
              '<button type="button" class="btn btn-primary" id="btnT7ExecMergeGrp">Gộp Nhóm</button>' +
            '</div>' +
          '</div>' +
          '<div class="field-row"><label class="field-label">Hoặc tạo sẵn 1 Nhóm Công Năng mới:</label>' +
            '<div style="display:flex;gap:6px;">' +
              '<input id="t7NewGroupNameInp" type="text" class="text-input" placeholder="VD: Y Khoa Lâm Sàng, Thiết Kế Flashcard...">' +
              '<button type="button" class="btn btn-green" id="btnT7AddCustomGrp">+ Tạo Nhóm</button>' +
            '</div>' +
          '</div>';

        MOD_01_CORE_UTILS.AppModal.open({
          title: 'Quản Lý & Gộp Nhóm Công Năng Tự Sinh (Auto-Taxonomy)',
          bodyHtml: bodyHtml,
          buttons: [{ label: 'Đóng', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } }]
        });

        setTimeout(function () {
          var bMerge = document.getElementById('btnT7ExecMergeGrp');
          if (bMerge) {
            bMerge.onclick = function () {
              var src = document.getElementById('t7MergeSrcGrp').value;
              var dst = document.getElementById('t7MergeDstGrp').value;
              if (!src || !dst || src === dst) return MOD_01_CORE_UTILS.AppToast.show('Chọn 2 nhóm khác nhau để gộp!', 'warn');
              var jobs = state.allApps.filter(function (a) { return a.CategoryGroup === src; }).map(function (a) {
                a.CategoryGroup = dst;
                a.UpdatedAt = MOD_01_CORE_UTILS.nowIso();
                return MOD_02_STORAGE_ADAPTER.put('ai_app_vault', a);
              });
              state.customGroups = state.customGroups.filter(function (g) { return g !== src; });
              saveCustomGroups();
              Promise.all(jobs).then(function () {
                MOD_01_CORE_UTILS.AppModal.close();
                MOD_01_CORE_UTILS.AppToast.show('Đã gộp "' + src + '" -> "' + dst + '" (' + jobs.length + ' App)!', 'ok');
                state.activeGroup = dst;
                reload();
              });
            };
          }
          var bAdd = document.getElementById('btnT7AddCustomGrp');
          if (bAdd) {
            bAdd.onclick = function () {
              var nm = (document.getElementById('t7NewGroupNameInp').value || '').trim();
              if (!nm) return;
              ensureGroupExistsDynamic(nm);
              MOD_01_CORE_UTILS.AppModal.close();
              MOD_01_CORE_UTILS.AppToast.show('Đã thêm nhóm mới: "' + nm + '"!', 'ok');
              render();
            };
          }
        }, 40);
      }

      /* Tim 3 GitHub Repo nguon mo tuong duong -> 1-Click day sang Tab 3! */
      function openFindGithubAlternativesModal(appRec) {
        MOD_01_CORE_UTILS.AppModal.open({
          title: 'Tìm GitHub Nguồn Mở Tương Đương — ' + appRec.AppName,
          bodyHtml: '<div id="t7GhAltBox" class="code-box" style="max-height:340px;min-height:100px;">Đang gọi AI tìm 3 GitHub Repo mã nguồn mở miễn phí thay thế được cho "' + MOD_01_CORE_UTILS.escapeHtmlSafe(appRec.AppName) + '"...</div>',
          buttons: [
            {
              label: 'Đẩy Toàn Bộ Link GitHub Sang Tab 3',
              cls: 'btn btn-primary',
              onClick: function () {
                var txt = (document.getElementById('t7GhAltBox') && document.getElementById('t7GhAltBox').textContent) || '';
                var matches = txt.match(/https?:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+/gi) || [];
                if (matches.length === 0) return MOD_01_CORE_UTILS.AppToast.show('Chưa thấy link GitHub nào trong kết quả.', 'warn');
                MOD_01_CORE_UTILS.AppModal.close();
                MOD_01_CORE_UTILS.EventBus.emit('SEND_REPO_TO_LAB', { repoText: matches.join('\n') });
              }
            },
            { label: 'Đóng', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } }
          ]
        });

        var prompt = [
          'Hãy gợi ý đúng 3 GitHub Repo mã nguồn mở uy tín, nhiều sao (MIT/Apache-2.0 càng tốt) có tính năng tương đương hoặc thay thế được cho AI App sau:',
          '- AI App gốc: ' + appRec.AppName + ' (' + appRec.AppUrl + ') | Nhóm: ' + appRec.CategoryGroup,
          '- Công năng: ' + String(appRec.PainPoint1Line || '') + ' ' + String(appRec.CorePros || '').substring(0, 300),
          '- Yêu cầu định dạng: Với mỗi Repo ghi rõ đường link đầy đủ dạng https://github.com/owner/repo và 2 dòng tiếng Việt nêu ưu điểm khi chạy 0 đồng trên laptop 12GB RAM.'
        ].join('\n');

        MOD_03_AI_ADAPTER.callAI({ tier: 'SMART', maxTokens: 1200, prompt: prompt }).then(function (res) {
          var box = document.getElementById('t7GhAltBox');
          if (box) box.textContent = res.text;
        }).catch(function (err) {
          var box = document.getElementById('t7GhAltBox');
          if (box) box.textContent = 'Lỗi AI: ' + err.message + ' (kiểm tra API Key trong Phòng Máy).';
        });
      }

      /* Day tron bo ho so phan tich sang Tab 5 Xuong MMO */
      function sendAppToMmoStudio(appRec) {
        MOD_02_STORAGE_ADAPTER.put('mmo_and_assets', {
          RecordUUID: MOD_01_CORE_UTILS.generateUUID(),
          RecordType: 'MMO_PROJECT',
          NicheTag: 'EDTECH_EMI_CLIL',
          Title: 'Clone & Nâng Cấp: ' + appRec.AppName,
          Stage1_MarketAndPricing: 'App gốc tham chiếu: ' + appRec.AppName + ' (' + appRec.AppUrl + ')\nĐịnh giá gốc: ' + (appRec.PricingTeardown || '') + '\nNỗi đau giải quyết: ' + (appRec.PainPoint1Line || ''),
          Stage2_Mvp7Days: 'Đèn khả thi Clone: ' + appRec.CloneFeasibility + ' (' + appRec.FeasibilityScore + '%)\nGóc mở rộng vượt bản gốc:\n' + (appRec.ExpansionAngle || ''),
          Stage3_PrdAndPrompts: 'Kiến trúc đích: ' + buildTargetStackSpec(state.targetStack, state.selectedBricks).title + '\nĐòn bẩy nâng cấp đã chọn: ' + getSelectedBricksObjects(state.selectedBricks).map(function(b){return b.name;}).join(', ') + '\n\nƯu điểm giữ lại:\n' + (appRec.CorePros || '') + '\n\nNhược điểm khắc phục:\n' + (appRec.CoreCons || ''),
          CompletionPercent: 25
        }).then(function () {
          MOD_01_CORE_UTILS.AppToast.show('Đã tạo Dự Án Clone "' + appRec.AppName + '" sang Tab 5 (Xưởng MMO)!', 'ok');
          MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
          VAM_APP.switchTab('tab5');
          if (typeof MOD_08_TAB5_MMO_STUDIO !== 'undefined' && MOD_08_TAB5_MMO_STUDIO.reload) MOD_08_TAB5_MMO_STUDIO.reload();
        });
      }

      /* Bang So Sanh Cheo Da AI App & AI Lai Ghep Tinh Hoa */
      function getSelectedCompareApps() {
        return state.allApps.filter(function (a) { return Boolean(state.compareIds[a.AppUUID]); }).slice(0, 5);
      }

      function renderCompareMatrix() {
        var card = document.getElementById('tab7CompareCard');
        var box = document.getElementById('tab7CompareMatrixContainer');
        var cntLbl = document.getElementById('tab7CompareCountLbl');
        var picked = getSelectedCompareApps();
        if (cntLbl) cntLbl.textContent = String(picked.length);
        if (!card || !box) return;
        card.style.display = state.compareOpen ? 'block' : 'none';
        if (!state.compareOpen) return;

        if (picked.length < 2) {
          box.innerHTML = '<div class="state-box"><p>Hãy tick vào ô vuông của ít nhất <strong>2 AI App</strong> ở cột trái để so sánh chéo &amp; lai ghép tinh hoa!</p></div>';
          return;
        }
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        function buildRow(label, fn) {
          return '<tr><th style="width:155px;background:#f8fafc;">' + label + '</th>' + picked.map(function (a) { return '<td>' + fn(a) + '</td>'; }).join('') + '</tr>';
        }
        var head = '<tr><th style="background:#f1f5f9;">Tiêu chí</th>' + picked.map(function (a) {
          return '<th style="background:#eff6ff;"><a href="' + esc(a.AppUrl) + '" target="_blank" rel="noopener" style="color:var(--primary);text-decoration:none;">' + esc(a.AppName) + ' ↗</a></th>';
        }).join('') + '</tr>';

        var rows = [
          buildRow('Nhóm công năng', function (a) { return '<span class="badge badge-blue">' + esc(a.CategoryGroup || 'Tiện Ích Web') + '</span>'; }),
          buildRow('Đèn Khả Thi Clone', function (a) {
            var lc = a.CloneFeasibility === 'GREEN' ? 't7-light-green' : (a.CloneFeasibility === 'AMBER' ? 't7-light-amber' : 't7-light-red');
            return '<span class="t7-light-pill ' + lc + '">' + esc(a.CloneFeasibility || 'GREEN') + ' (' + Number(a.FeasibilityScore || 85) + '%)</span>' + (a.IsVibeCoded ? ' <span class="t7-vibe-pill">VIBE</span>' : '');
          }),
          buildRow('Giá gói gốc', function (a) { return esc(a.PricingTeardown || ''); }),
          buildRow('Ưu điểm ăn tiền', function (a) { return '<div style="white-space:pre-wrap;font-size:11.5px;">' + esc(a.CorePros || '') + '</div>'; }),
          buildRow('Nhược điểm / Điểm nghẽn', function (a) { return '<div style="white-space:pre-wrap;font-size:11.5px;">' + esc(a.CoreCons || '') + '</div>'; }),
          buildRow('Góc Mở Rộng Vượt Bản Gốc', function (a) { return '<div style="white-space:pre-wrap;font-size:11.5px;color:#065f46;">' + esc(a.ExpansionAngle || '') + '</div>'; })
        ].join('');

        box.innerHTML = '<div style="overflow-x:auto;"><table class="cmp-table"><thead>' + head + '</thead><tbody>' + rows + '</tbody></table></div>';
      }

      function runAiHybridCompare() {
        var picked = getSelectedCompareApps();
        if (picked.length < 2) return MOD_01_CORE_UTILS.AppToast.show('Chọn ít nhất 2 AI App để AI so sánh & lai ghép!', 'warn');
        var outEl = document.getElementById('tab7AiCompareOutput');
        var btn = document.getElementById('btnTab7AiCompare');
        if (outEl) { outEl.style.display = 'block'; outEl.textContent = 'Đang nhờ AI so sánh chéo & thiết kế công thức Lai Ghép Siêu App từ ' + picked.length + ' AI App...'; }
        if (btn) btn.disabled = true;

        var summary = picked.map(function (a, i) {
          return 'APP #' + (i + 1) + ': ' + a.AppName + ' (' + a.AppUrl + ')\n- Nhóm: ' + a.CategoryGroup + ' | Khả thi clone: ' + a.CloneFeasibility + ' (' + a.FeasibilityScore + '%)\n- Nỗi đau: ' + a.PainPoint1Line + '\n- Ưu: ' + a.CorePros + '\n- Nhược: ' + a.CoreCons;
        }).join('\n\n===\n\n');

        var prompt = [
          'Bạn là Giám đốc Sản phẩm AI chuyên tư vấn cho Vibe Coder xây ứng dụng 0 đồng (Google Sheets + Apps Script + HTML hoặc Neon Postgres, ngách EdTech EMI/CLIL & Y khoa).',
          'Hãy so sánh ' + picked.length + ' AI App sau bằng tiếng Việt thuần sạch (không dùng dấu ** thừa):',
          '1. SO SÁNH ĐIỂM MẠNH / ĐIỂM YẾU CỦA TỪNG APP.',
          '2. CHỌN 1 APP XỨNG ĐÁNG CLONE ĐẦU TIÊN (dễ clone nhất, giữ chân người dùng nhất, giải quyết nỗi đau thật nhất).',
          '3. CÔNG THỨC "LAI GHÉP SIÊU APP" (Frankenstein Spec): Lấy giao diện/tính năng nào của App #1 + lấy lõi nào của App #2 + thêm 3 nâng cấp 0 đồng (BYOK đa Key, xuất Word/A4, Việt hóa...) để tạo ra 1 siêu app vượt trội tất cả bản gốc!',
          '\nDANH SÁCH SO SÁNH:\n' + summary
        ].join('\n');

        MOD_03_AI_ADAPTER.callAI({ tier: 'SMART', maxTokens: 1800, prompt: prompt }).then(function (res) {
          if (btn) btn.disabled = false;
          if (outEl) outEl.textContent = res.text;
        }).catch(function (err) {
          if (btn) btn.disabled = false;
          if (outEl) outEl.textContent = 'Lỗi AI: ' + err.message;
        });
      }

      /* XOA TRIAL TAB 7 AN TOAN (GIU 100% KHO DA LUU RIENG) */
      function openPurgeTab7TrialModal() {
        var protMap = getProtectedDomainMap();
        var trialCnt = 0, keptCnt = 0;
        state.allApps.forEach(function (a) {
          var dk = String(a.DomainKey || '').toLowerCase();
          if (a.IsSavedVault || protMap[dk]) keptCnt++;
          else trialCnt++;
        });

        MOD_01_CORE_UTILS.AppModal.open({
          title: 'Xác Nhận Xóa Trial Tab 7 (Bảo Vệ Kho Đã Lưu)',
          bodyHtml:
            '<p style="margin-top:0;color:#b91c1c;font-weight:700;">Dọn sạch các AI App thử nghiệm trong Tab 7:</p>' +
            '<ul style="font-size:13px;padding-left:18px;margin:6px 0;">' +
              '<li>Sẽ <strong>XÓA SẠCH ' + trialCnt + ' AI App thử nghiệm</strong> (chưa bấm Lưu Kho Riêng) trên cả trình duyệt và Sheet <code>6_AI_App_Clone_Lab</code>.</li>' +
              '<li><strong>GIỮ NGUYÊN 100% ' + Math.max(keptCnt, state.savedVault.length) + ' AI App</strong> trong Kho Đã Lưu Riêng và toàn bộ dữ liệu Tab 1–6!</li>' +
            '</ul>',
          buttons: [
            { label: 'Hủy', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } },
            {
              label: 'XÓA ' + trialCnt + ' APP TRIAL (GIỮ KHO LƯU)',
              cls: 'btn btn-red',
              onClick: function () {
                MOD_01_CORE_UTILS.AppModal.close();
                var protKeys = Object.keys(protMap);
                Promise.all([
                  MOD_02_STORAGE_ADAPTER.purgeAiAppTrialLocalRecords(protMap),
                  MOD_02_STORAGE_ADAPTER.callGasBackend({ action: 'purgeAiAppTrialData', protectedDomainKeys: protKeys }).catch(function () { return { ok: false }; })
                ]).then(function (res) {
                  var loc = res[0] || {};
                  state.compareIds = {};
                  state.compareOpen = false;
                  state.selectedId = null;
                  reload();
                  MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
                  MOD_01_CORE_UTILS.AppToast.show('Đã xóa sạch ' + Number(loc.removedCount || 0) + ' AI App Trial! Giữ nguyên 100% Kho Đã Lưu Riêng.', 'ok');
                });
              }
            }
          ]
        });
      }

      /* === 6. RENDER KHO DA LUU, CHIP NHOM TU SINH & MASTER-DETAIL 4 TAB CON === */
      function renderSavedVaultPanel() {
        loadSavedVault();
        var panel = document.getElementById('tab7SavedVaultPanel');
        var grid = document.getElementById('tab7SavedVaultGrid');
        var btnCnt = document.getElementById('tab7VaultBtnCount');
        var statCnt = document.getElementById('tab7StatVault');
        if (btnCnt) btnCnt.textContent = String(state.savedVault.length);
        if (statCnt) statCnt.textContent = String(state.savedVault.length);
        if (!panel || !grid) return;
        panel.style.display = state.vaultOpen ? 'block' : 'none';
        if (!state.vaultOpen) return;

        var list = state.savedVault.filter(function (v) {
          if (!state.vaultSearch) return true;
          return (String(v.appName || '') + ' ' + String(v.url || '') + ' ' + String(v.group || '')).toLowerCase().indexOf(state.vaultSearch) !== -1;
        });

        if (list.length === 0) {
          grid.innerHTML = '<div class="state-box" style="background:#fff;"><p>Kho AI App Đã Lưu đang trống. Bấm <strong>+ Lưu Kho</strong> trên thanh nhập hoặc trên từng hồ sơ App để bảo vệ vĩnh viễn khỏi Xóa Trial!</p></div>';
          return;
        }

        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        grid.innerHTML = '<div class="t3-vault-grid">' + list.map(function (v) {
          var match = state.allApps.find(function (a) { return String(a.DomainKey || '').toLowerCase() === String(v.domainKey || '').toLowerCase(); });
          return '<div class="t3-vault-item">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">' +
              '<a href="' + esc(v.url) + '" target="_blank" rel="noopener" style="font-weight:700;font-size:12.5px;color:var(--primary);text-decoration:none;word-break:break-word;">' + esc(v.appName || v.domainKey) + ' ↗</a>' +
              '<span class="badge badge-green">' + esc(v.group || 'Đã Lưu') + '</span>' +
            '</div>' +
            '<div class="muted" style="font-size:11px;word-break:break-all;">' + esc(v.url) + '</div>' +
            '<div style="display:flex;gap:5px;margin-top:2px;">' +
              (match
                ? '<button type="button" class="btn btn-primary" data-t7v-focus="' + esc(match.AppUUID) + '" style="padding:3px 7px;font-size:11px;">Xem Hồ Sơ</button>'
                : '<button type="button" class="btn btn-primary" data-t7v-load="' + esc(v.url) + '" style="padding:3px 7px;font-size:11px;">Đưa Lên Mổ</button>') +
              '<button type="button" class="btn" data-t7v-rm="' + esc(v.domainKey) + '" style="padding:3px 7px;font-size:11px;color:var(--red);">Gỡ</button>' +
            '</div>' +
          '</div>';
        }).join('') + '</div>';

        var fBtns = grid.querySelectorAll('[data-t7v-focus]');
        for (var i = 0; i < fBtns.length; i++) {
          fBtns[i].onclick = function () { state.selectedId = this.getAttribute('data-t7v-focus'); state.activeGroup = 'ALL'; render(); };
        }
        var lBtns = grid.querySelectorAll('[data-t7v-load]');
        for (var j = 0; j < lBtns.length; j++) {
          lBtns[j].onclick = function () {
            document.getElementById('tab7QuickUrlInput').value = this.getAttribute('data-t7v-load');
            MOD_01_CORE_UTILS.AppToast.show('Đã đưa link lên ô nhập nhanh -> bấm Mổ Ngay!', 'ok');
          };
        }
        var rBtns = grid.querySelectorAll('[data-t7v-rm]');
        for (var k = 0; k < rBtns.length; k++) {
          rBtns[k].onclick = function () {
            var dk = this.getAttribute('data-t7v-rm');
            state.savedVault = state.savedVault.filter(function (x) { return String(x.domainKey || '').toLowerCase() !== dk.toLowerCase(); });
            persistSavedVault();
            var m = state.allApps.find(function (a) { return String(a.DomainKey || '').toLowerCase() === dk.toLowerCase(); });
            if (m) { m.IsSavedVault = false; MOD_02_STORAGE_ADAPTER.put('ai_app_vault', m).then(reload); }
            else render();
          };
        }
      }

      function renderGroupChipsBar() {
        var bar = document.getElementById('tab7GroupChipsBar');
        if (!bar) return;
        var groups = getAllGroupsList();
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        bar.innerHTML =
          '<button type="button" class="t7-group-chip ' + (state.activeGroup === 'ALL' ? 'active' : '') + '" data-t7-grp="ALL">Tất cả nhóm (' + state.allApps.length + ')</button>' +
          groups.map(function (g) {
            var cnt = state.allApps.filter(function (a) { return a.CategoryGroup === g; }).length;
            var isAutoBorn = PRESET_GROUPS.indexOf(g) === -1;
            return '<button type="button" class="t7-group-chip ' + (isAutoBorn ? 'auto-born ' : '') + (state.activeGroup === g ? 'active' : '') + '" data-t7-grp="' + esc(g) + '">' +
              (isAutoBorn ? '★ ' : '') + esc(g) + ' (' + cnt + ')' +
            '</button>';
          }).join('');
        var chips = bar.querySelectorAll('[data-t7-grp]');
        for (var i = 0; i < chips.length; i++) {
          chips[i].onclick = function () {
            state.activeGroup = this.getAttribute('data-t7-grp');
            state.page = 1;
            render();
          };
        }
      }

      function updateStepLights() {
        var p1 = document.getElementById('t7StepPill1');
        var p2 = document.getElementById('t7StepPill2');
        var p3 = document.getElementById('t7StepPill3');
        if (!p1 || !p2 || !p3) return;
        var hasApps = state.allApps.length > 0;
        var hasCloned = state.allApps.some(function (a) { return a.PipelineStatus === 'CLONED_LIVE' || a.PipelineStatus === 'MMO_ACTIVE'; });
        p1.className = 't1-step-btn ' + (hasApps ? 'done' : 'active');
        p2.className = 't1-step-btn ' + (hasCloned ? 'done' : (hasApps ? 'active' : ''));
        p3.className = 't1-step-btn ' + (hasCloned ? 'done' : (state.selectedId ? 'active' : ''));
      }

      function reload() {
        loadSavedVault();
        loadPendingInboxUrls();
        loadCustomGroups();
        loadClonePrefs();
        return MOD_02_STORAGE_ADAPTER.getAll('ai_app_vault', false).then(function (rows) {
          state.allApps = (rows || []).sort(function (a, b) {
            var sDiff = Number(b.FeasibilityScore || 0) - Number(a.FeasibilityScore || 0);
            if (sDiff !== 0) return sDiff;
            return String(b.UpdatedAt || '').localeCompare(String(a.UpdatedAt || ''));
          });
          render();
        });
      }

      function setSearch(q) {
        state.searchQuery = String(q || '').trim().toLowerCase();
        state.page = 1;
        render();
      }

      function render() {
        var listEl = document.getElementById('tab7ListContainer');
        var detailEl = document.getElementById('tab7DetailContainer');
        if (!listEl || !detailEl) return;

        updateStepLights();
        renderSavedVaultPanel();
        renderPendingInboxStrip();
        renderCompareMatrix();
        renderGroupChipsBar();

        var setTxt = function (id, v) { var el = document.getElementById(id); if (el) el.textContent = String(v); };
        setTxt('tab7StatTotal', state.allApps.length);
        setTxt('tab7StatGreen', state.allApps.filter(function (a) { return a.CloneFeasibility === 'GREEN'; }).length);
        setTxt('tab7StatVibe', state.allApps.filter(function (a) { return Boolean(a.IsVibeCoded); }).length);
        setTxt('tab7StatCloned', state.allApps.filter(function (a) { return a.PipelineStatus === 'CLONED_LIVE' || a.PipelineStatus === 'MMO_ACTIVE'; }).length);

        state.filteredApps = state.allApps.filter(function (a) {
          if (state.activeGroup !== 'ALL' && a.CategoryGroup !== state.activeGroup) return false;
          if (state.pipelineFilter !== 'ALL' && (a.PipelineStatus || 'COLLECTED') !== state.pipelineFilter) return false;
          if (state.multiFilters.greenOnly && a.CloneFeasibility !== 'GREEN') return false;
          if (state.multiFilters.vibeOnly && !a.IsVibeCoded) return false;
          if (state.multiFilters.emiFit && !/emi|clil|học tập|tiếng anh|giáo dục|quiz|flashcard|edtech/i.test(String(a.CategoryGroup) + ' ' + String(a.ExpansionAngle) + ' ' + String(a.PainPoint1Line))) return false;
          if (state.multiFilters.savedOnly && !(a.IsSavedVault || isDomainInVault(a.DomainKey))) return false;
          if (state.multiFilters.notCloned && (a.PipelineStatus === 'CLONED_LIVE' || a.PipelineStatus === 'MMO_ACTIVE')) return false;
          if (state.multiFilters.aliveOnly && a.AliveStatus === 'DEAD') return false;
          if (state.searchQuery) {
            var hay = (String(a.AppName) + ' ' + String(a.AppUrl) + ' ' + String(a.CategoryGroup) + ' ' + String(a.PainPoint1Line) + ' ' + String(a.CorePros) + ' ' + String(a.ExpansionAngle) + ' ' + String(a.UserNote)).toLowerCase();
            if (hay.indexOf(state.searchQuery) === -1) return false;
          }
          return true;
        });

        setTxt('tab7CountBadge', state.filteredApps.length);
        var totalPages = Math.max(1, Math.ceil(state.filteredApps.length / MOD_00_CONFIG.PAGE_SIZE));
        if (state.page > totalPages) state.page = totalPages;
        setTxt('tab7PageInfo', 'Trang ' + state.page + '/' + totalPages);
        document.getElementById('btnTab7Prev').disabled = (state.page <= 1);
        document.getElementById('btnTab7Next').disabled = (state.page >= totalPages);

        if (state.filteredApps.length === 0) {
          listEl.innerHTML = '<div class="state-box"><p>Chưa có AI App nào khớp bộ lọc. Dán link vào thanh trên cùng hoặc bấm <strong>Nhập Nhiều Link v -> Điền 4 AI App Mẫu Thử</strong>!</p></div>';
          detailEl.innerHTML = '<div class="state-box"><h4>Kho AI App &amp; Clone Lab</h4><p>Dán link AI App bạn sưu tầm được để tự phân nhóm, mổ xẻ 6 trục và chấm Đèn Khả Thi Clone 0đ!</p></div>';
          return;
        }

        if (!state.selectedId || !state.filteredApps.some(function (x) { return x.AppUUID === state.selectedId; })) {
          state.selectedId = state.filteredApps[0].AppUUID;
        }

        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        var startIdx = (state.page - 1) * MOD_00_CONFIG.PAGE_SIZE;
        var pageItems = state.filteredApps.slice(startIdx, startIdx + MOD_00_CONFIG.PAGE_SIZE);

        listEl.innerHTML = pageItems.map(function (a) {
          var cls = a.AppUUID === state.selectedId ? 'list-item selected' : 'list-item';
          var lc = a.CloneFeasibility === 'GREEN' ? 't7-light-green' : (a.CloneFeasibility === 'AMBER' ? 't7-light-amber' : 't7-light-red');
          var isCmp = Boolean(state.compareIds[a.AppUUID]);
          var isSaved = Boolean(a.IsSavedVault || isDomainInVault(a.DomainKey));
          var aliveDot = a.AliveStatus === 'DEAD' ? '<span class="t7-alive-dead">[Chết]</span> ' : (a.AliveStatus === 'ALIVE' ? '<span class="t7-alive-ok">●</span> ' : '');
          return '<div class="' + cls + '" data-t7-id="' + esc(a.AppUUID) + '">' +
            '<div style="display:flex;align-items:flex-start;gap:7px;">' +
              '<input type="checkbox" class="t7-cmp-chk" data-t7-cmp="' + esc(a.AppUUID) + '"' + (isCmp ? ' checked' : '') + ' style="margin-top:3px;">' +
              '<div style="flex:1;min-width:0;">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;gap:5px;">' +
                  '<strong style="font-size:12.5px;word-break:break-word;">' +
                    aliveDot +
                    (isSaved ? '<span class="badge badge-green" style="font-size:9px;padding:1px 4px;margin-right:3px;">LƯU</span>' : '') +
                    esc(a.AppName || a.DomainKey) +
                  '</strong>' +
                  '<span class="t7-light-pill ' + lc + '">' + Number(a.FeasibilityScore || 85) + '%</span>' +
                '</div>' +
                '<div class="muted" style="margin-top:3px;font-size:11px;">' +
                  '<span class="badge badge-blue">' + esc(a.CategoryGroup || 'Tiện Ích Web') + '</span> ' +
                  (a.IsVibeCoded ? '<span class="t7-vibe-pill">VIBE</span> ' : '') +
                  esc(a.DomainKey || '') +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>';
        }).join('');

        var chks = listEl.querySelectorAll('.t7-cmp-chk');
        for (var ci = 0; ci < chks.length; ci++) {
          chks[ci].onclick = function (ev) {
            ev.stopPropagation();
            var aid = this.getAttribute('data-t7-cmp');
            if (this.checked) state.compareIds[aid] = true;
            else delete state.compareIds[aid];
            if (Object.keys(state.compareIds).length >= 2) state.compareOpen = true;
            renderCompareMatrix();
          };
        }
        var rowsDom = listEl.querySelectorAll('.list-item');
        for (var ri = 0; ri < rowsDom.length; ri++) {
          rowsDom[ri].onclick = function () { state.selectedId = this.getAttribute('data-t7-id'); render(); };
        }

        /* === RENDER COT PHAI (THẺ KẾT LUẬN 3 GIÂY + 4 TAB CON LAZY-RENDER) === */
        var active = state.filteredApps.find(function (x) { return x.AppUUID === state.selectedId; }) || pageItems[0];
        var lCls = active.CloneFeasibility === 'GREEN' ? 't7-light-green' : (active.CloneFeasibility === 'AMBER' ? 't7-light-amber' : 't7-light-red');
        var vCls = active.CloneFeasibility === 'GREEN' ? 'go' : (active.CloneFeasibility === 'AMBER' ? 'cloud' : 'warn');
        var vHead = active.CloneFeasibility === 'GREEN'
          ? ('NÊN CLONE (' + Number(active.FeasibilityScore || 90) + '%) — Tái tạo cực mượt sang HTML + Google Sheets + Apps Script 0đ!')
          : (active.CloneFeasibility === 'AMBER'
            ? ('CLONE RÚT GỌN (' + Number(active.FeasibilityScore || 75) + '%) — Tập trung lõi tạo tài liệu / xuất A4, bỏ phần đồ họa nặng.')
            : ('KHÔNG CLONE LÕI GPU (' + Number(active.FeasibilityScore || 25) + '%) — Chỉ học giao diện UI/UX hoặc tìm API thay thế.'));
        var aliveHtml = active.AliveStatus === 'ALIVE'
          ? '<span class="t7-alive-ok">● Link Sống (OK)</span>'
          : (active.AliveStatus === 'ALIVE_PROTECTED'
            ? '<span class="t7-alive-prot">● Sống (Có Đăng Nhập / Cloudflare)</span>'
            : (active.AliveStatus === 'DEAD' ? '<span class="t7-alive-dead">✗ Link Chết / Lỗi Truy Cập</span>' : '<span class="muted">Chưa kiểm tra</span>'));
        var pMeta = PIPELINE_META[active.PipelineStatus || 'COLLECTED'] || PIPELINE_META.COLLECTED;
        var tab = state.activeDetailTab || 'analysis';
        var allGroups = getAllGroupsList();

        var subHtml = '';
        if (tab === 'analysis') {
          var isSpaThin = String(active.XRayDnaSummary || '').indexOf('[SPA_JS_SHELL]') !== -1 && !parseStructuredXRayDna(active.XRayDnaSummary);
          var spaAlertHtml = isSpaThin
            ? '<div style="background:#fffbeb;border:1.5px solid #f59e0b;border-left:4px solid #d97706;border-radius:8px;padding:9px 12px;margin-bottom:10px;font-size:12px;color:#92400e;">' +
                '<strong>Mẹo mổ sâu chính xác 100% cho Web App SPA:</strong> Trang <code>' + esc(active.DomainKey) + '</code> dựng nội dung bằng JavaScript nên máy chủ chỉ đọc được vỏ ngoài. Để AI thấy ĐẦY ĐỦ 100% chức năng &amp; nút bấm thật: hãy mở <a href="' + esc(active.AppUrl) + '" target="_blank" rel="noopener" style="font-weight:800;color:#b45309;">trang gốc ↗</a> -> nhấn <strong>Alt + Shift + X</strong> chụp X-Ray bắn về đây (hoặc chụp màn hình dán <strong>Ctrl + V</strong> vào Tab con 2) -> rồi bấm <strong>Deep AI (Mổ Sâu Người Dùng 360°)</strong>!' +
              '</div>'
            : '';

          subHtml =
            spaAlertHtml +
            '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">' +
              '<button type="button" class="btn btn-primary" id="btnTab7DeepAi">Deep AI (Mổ Sâu Người Dùng 360°)</button>' +
              '<button type="button" class="btn" id="btnTab7CopyDeepPromptGem" style="background:#faf5ff;border-color:#c084fc;color:#6b21a8;font-weight:700;">Copy Prompt Mổ Sâu &amp; Mở Gemini Pro</button>' +
              '<button type="button" class="btn" id="btnTab7CheckAlive">Kiểm Tra Link</button>' +
              '<button type="button" class="btn btn-green" id="btnTab7FindGhAlt">Tìm GitHub Tương Đương (Tab 3)</button>' +
              '<button type="button" class="btn" id="btnTab7SendMmo">Đẩy Xưởng MMO (Tab 5)</button>' +
            '</div>' +

            '<div class="t7-pricing-box"><strong>Giá &amp; Mô hình kiếm tiền (Pricing Teardown):</strong> ' + esc(active.PricingTeardown || 'Chưa phân tích') + '</div>' +

            '<div class="t7-axis-grid">' +
              '<div class="t1-step-card" style="margin:0;border-left-color:#2563eb;">' +
                '<div class="section-label">1. Công Dụng Chính &amp; Nỗi Đau Giải Quyết</div>' +
                '<div style="white-space:pre-wrap;font-size:13px;font-weight:600;">' + esc(active.PainPoint1Line || '') + '</div>' +
              '</div>' +
              '<div class="t1-step-card" style="margin:0;border-left-color:#7c3aed;background:#faf5ff;">' +
                '<div class="section-label">2. Đối Tượng Người Dùng Thật &amp; Bối Cảnh Dùng</div>' +
                '<div style="white-space:pre-wrap;font-size:12.5px;">' + esc(active.TargetAudience || 'Bấm "Deep AI (Mổ Sâu Người Dùng 360°)" để phân tích chân dung người dùng thực tế.') + '</div>' +
              '</div>' +
            '</div>' +

            '<div class="section-block" style="background:#eff6ff;border:1.5px solid #93c5fd;border-radius:8px;padding:11px 13px;">' +
              '<div class="section-label" style="color:#1e40af;">3. Kiểm Kê Chi Tiết Toàn Bộ Chức Năng (App Làm Được Những Gì? Bao Nhiêu Chức Năng?)</div>' +
              '<div style="white-space:pre-wrap;font-size:12.5px;line-height:1.58;">' + esc(active.FeatureInventory || 'Bấm "Deep AI (Mổ Sâu Người Dùng 360°)" để kiểm kê chi tiết từng chức năng/chế độ hoạt động của App!') + '</div>' +
            '</div>' +

            '<div class="t7-axis-grid">' +
              '<div class="t1-step-card" style="margin:0;border-left-color:#0284c7;">' +
                '<div class="section-label">4. Trải Nghiệm Người Dùng Thật (UX / Cảm Giác Dùng)</div>' +
                '<div style="white-space:pre-wrap;font-size:12.5px;line-height:1.55;">' + esc(active.UserExperienceAudit || 'Bấm "Deep AI (Mổ Sâu Người Dùng 360°)" để đánh giá UX thực tế.') + '</div>' +
              '</div>' +
              '<div class="t1-step-card" style="margin:0;border-left-color:#059669;">' +
                '<div class="section-label">5. Mọi Khía Cạnh Nhìn Thấy 360° (Nội Dung, Âm Thanh, Lưu Tiến Độ, An Toàn)</div>' +
                '<div style="white-space:pre-wrap;font-size:12.5px;line-height:1.55;">' + esc(active.AllVisibleAspects || 'Bấm "Deep AI (Mổ Sâu Người Dùng 360°)" để soi đủ 360° mọi mặt của App.') + '</div>' +
              '</div>' +
            '</div>' +

            '<div class="t7-axis-grid">' +
              '<div class="t1-step-card green" style="margin:0;">' +
                '<div class="section-label">6. Ưu Điểm Thực Tế Dưới Góc Nhìn Người Dùng</div>' +
                '<div style="white-space:pre-wrap;font-size:12.5px;line-height:1.55;">' + esc(active.CorePros || '') + '</div>' +
              '</div>' +
              '<div class="t1-step-card" style="margin:0;border-left-color:var(--red);">' +
                '<div class="section-label">7. Nhược Điểm, Thiếu Sót &amp; Điểm Đau Khi Dùng Thật</div>' +
                '<div style="white-space:pre-wrap;font-size:12.5px;line-height:1.55;">' + esc(active.CoreCons || '') + '</div>' +
              '</div>' +
            '</div>' +

            '<div class="section-block">' +
              '<div class="section-label">8. Hành Trình Người Dùng Từ A Đến Z (User Journey)</div>' +
              '<div style="white-space:pre-wrap;font-size:12.5px;line-height:1.55;">' + esc(active.HowToUse3Steps || '') + '</div>' +
            '</div>' +

            '<div class="section-block">' +
              '<div class="section-label">9. Tư Duy Mở Rộng &amp; Nâng Cấp Vượt Bản Gốc (Người Dùng + Hạ Tầng 0đ / Neon)</div>' +
              '<div class="vam-fit-box" style="white-space:pre-wrap;line-height:1.55;">' + esc(active.ExpansionAngle || '') + '</div>' +
            '</div>';
        } else if (tab === 'xray') {
          var parsedDna = parseStructuredXRayDna(active.XRayDnaSummary);
          var dnaVisualHtml = '';
          if (parsedDna) {
            var swHtml = (parsedDna.palette || []).map(function (hex) {
              return '<span class="t7-swatch-chip"><span class="t7-swatch-dot" style="background:' + esc(hex) + ';"></span>' + esc(hex) + '</span>';
            }).join('');
            var stkHtml = (parsedDna.stack || []).map(function (st) {
              return '<span class="t7-vibe-pill" style="margin-right:4px;">' + esc(st) + '</span>';
            }).join('');
            var scrHtml = (parsedDna.screens || []).map(function (sc, si) {
              var ly = sc.layout || {};
              return '<div class="t7-screen-box">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">' +
                  '<strong style="color:var(--primary);">Màn hình #' + (si + 1) + ': ' + esc(sc.name || 'Chính') + '</strong>' +
                  '<span class="muted" style="font-size:11px;">' + esc(sc.path || '/') + ' | Tabs: ' + Number(ly.tabCount || 0) + ' | Cards: ' + Number(ly.cardCount || 0) + ' | Tables: ' + Number(ly.tableCount || 0) + '</span>' +
                '</div>' +
                (sc.navItems && sc.navItems.length ? '<div style="margin-top:4px;"><strong>Menu/Điều hướng:</strong> ' + esc(sc.navItems.join(' | ')) + '</div>' : '') +
                (sc.inputs && sc.inputs.length ? '<div style="margin-top:3px;"><strong>Ô nhập liệu (' + sc.inputs.length + '):</strong> ' + esc(sc.inputs.slice(0, 10).join(' ; ')) + '</div>' : '') +
                (sc.selects && sc.selects.length ? '<div style="margin-top:3px;"><strong>Bộ lọc/Dropdown:</strong> ' + esc(sc.selects.slice(0, 6).join(' ; ')) + '</div>' : '') +
                (sc.buttons && sc.buttons.length ? '<div style="margin-top:3px;"><strong>Nút bấm (' + sc.buttons.length + '):</strong> ' + esc(sc.buttons.slice(0, 16).join(' | ')) + '</div>' : '') +
                (sc.flowHints && sc.flowHints.length ? '<div style="margin-top:3px;color:#065f46;"><strong>Luồng Input -&gt; Output:</strong> ' + esc(sc.flowHints.join(' -> ')) + '</div>' : '') +
              '</div>';
            }).join('');

            dnaVisualHtml =
              '<div class="t7-xray-card">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px;">' +
                  '<strong style="color:#1e40af;">✓ ĐÃ CHỤP X-RAY 6 LỚP DNA (' + (parsedDna.screens ? parsedDna.screens.length : 0) + ' MÀN HÌNH)</strong>' +
                  '<span class="badge badge-green">Theme: ' + esc(parsedDna.themeMode || 'Clean Light') + '</span>' +
                '</div>' +
                '<div><strong>Stack mặt tiền:</strong> ' + (stkHtml || '<span class="muted">-</span>') + ' | <strong>Font:</strong> ' + esc((parsedDna.fonts || []).join(', ') || 'system-ui') + '</div>' +
                '<div class="t7-swatch-row"><strong>Bảng màu Hex:</strong> ' + (swHtml || '<span class="muted">-</span>') + '</div>' +
                '<div style="margin-top:8px;">' + (scrHtml || '<div class="muted">Chưa có chi tiết màn hình.</div>') + '</div>' +
              '</div>';
          } else {
            dnaVisualHtml =
              '<div class="t7-xray-card" style="border-style:dashed;background:#fff;">' +
                '<strong>Chưa có gói X-Ray 6 Lớp cho App này.</strong><br>' +
                '<span class="muted">Cách chụp trong 5 giây (vượt 100% Login/Cloudflare): Mở trang <strong>' + esc(active.AppUrl) + '</strong> trên trình duyệt -> nhấn phím tắt <strong>Alt + Shift + X</strong> (hoặc bấm menu Tampermonkey -> <em>Chụp X-Ray App Này</em>) -> bấm <strong>Bắn DNA Về Tab 7</strong> -> quay lại đây bấm <strong>Đồng Bộ X-Ray</strong>!</span>' +
              '</div>';
          }

          subHtml =
            '<div class="section-block">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px;">' +
                '<div class="section-label" style="margin:0;">1. Hồ Sơ Giải Phẫu App DNA (6 Lớp Trực Quan Từ X-Ray)</div>' +
                '<div style="display:flex;gap:5px;flex-wrap:wrap;">' +
                  '<button type="button" class="btn btn-primary" id="btnTab7PasteManualXray" style="padding:4px 9px;font-size:11px;">Dán JSON X-Ray</button>' +
                  '<button type="button" class="btn" id="btnTab7CopyReadableDna" style="padding:4px 9px;font-size:11px;">Copy Tóm Tắt DNA</button>' +
                  '<button type="button" class="btn" id="btnTab7LoadFullDnaDrive" style="padding:4px 9px;font-size:11px;">Mở Full DNA (Drive 0G)</button>' +
                  '<button type="button" class="btn" id="btnTab7ToggleRawDna" style="padding:4px 9px;font-size:11px;">' + (state.showRawXrayEditor ? 'Ẩn DNA Thô' : 'Sửa DNA Thô') + '</button>' +
                '</div>' +
              '</div>' +
              dnaVisualHtml +
              (state.showRawXrayEditor
                ? '<textarea id="tab7XrayDnaArea" class="text-area" rows="7" placeholder="Dữ liệu X-Ray DNA thô hoặc ghi chú luồng màn hình...">' + esc(active.XRayDnaSummary || '') + '</textarea>' +
                  '<div style="margin-top:6px;"><button type="button" class="btn btn-green" id="btnTab7SaveXrayDna">Lưu DNA Thô</button></div>'
                : '') +
            '</div>' +

            /* KHO ANH GIAO DIEN MAU (UI REFERENCE STRIP — CTRL+V NEN NHE < 80KB LUU INDEXEDDB) */
            '<div class="section-block">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px;">' +
                '<div class="section-label" style="margin:0;">2. Kho Ảnh Giao Diện Mẫu (UI Reference Strip — Tối Đa 3 Ảnh Nén Nhẹ &lt;80KB)</div>' +
                '<input type="file" id="tab7UiImageFileInp" accept="image/*" style="display:none;">' +
                '<button type="button" class="btn btn-green" id="btnTab7PickUiImg" style="padding:4px 9px;font-size:11px;">+ Chọn Ảnh UI Từ Máy</button>' +
              '</div>' +
              '<div id="tab7UiPasteZone" class="t7-ui-dropzone" tabindex="0">' +
                '<strong>Bấm vào đây rồi nhấn Ctrl + V</strong> để dán trực tiếp ảnh chụp màn hình App gốc (Win + Shift + S) — tự động nén &lt;80KB lưu IndexedDB (không làm nặng Sheets)!' +
              '</div>' +
              '<div id="tab7UiRefStripBox"><span class="muted">Đang tải ảnh giao diện mẫu...</span></div>' +
            '</div>';
        } else if (tab === 'clone') {
          var mvpCache = state.generatedMvpMap[active.AppUUID] || null;
          var hasUiImgs = Array.isArray(state.activeUiRefsCache) && state.activeUiRefsCache.length > 0;
          var activeBeatPrompt = buildSuperPromptBeat(active, state.activeBeatNum || 1, state.targetStack, state.selectedBricks, hasUiImgs);
          var curGroupBricks = UPGRADE_BRICKS_50.filter(function (b) { return b.g === (state.activeBrickGroup || 1); });

          var bricksChecksHtml = curGroupBricks.map(function (b) {
            var isOn = state.selectedBricks.indexOf(b.id) !== -1;
            return '<label class="t7-brick-item ' + (isOn ? 'checked' : '') + '" title="' + esc(b.spec) + '">' +
              '<input type="checkbox" class="t7-brick-chk" data-brick-id="' + esc(b.id) + '"' + (isOn ? ' checked' : '') + ' style="margin-top:2px;">' +
              '<span><strong>' + esc(b.name) + '</strong></span>' +
            '</label>';
          }).join('');

          var mvpResultHtml = mvpCache
            ? '<div style="margin-top:8px;padding-top:8px;border-top:1px dashed #86efac;display:flex;gap:6px;flex-wrap:wrap;align-items:center;">' +
                '<span class="badge badge-green">✓ MVP Sẵn Sàng (' + Math.max(1, Math.round(mvpCache.html.length / 1024)) + ' KB | ' + esc(mvpCache.model) + ')</span>' +
                '<button type="button" class="btn btn-primary" id="btnTab7OpenSandbox" style="padding:5px 10px;font-size:12px;">Mở Sandbox Chạy Thử</button>' +
                '<button type="button" class="btn btn-green" id="btnTab7DownloadMvpHtml" style="padding:5px 9px;font-size:11.5px;">Tải Index.html</button>' +
                (state.targetStack === 'GAS_SHEETS' ? '<button type="button" class="btn" id="btnTab7DownloadMvpGas" style="padding:5px 9px;font-size:11.5px;">Tải Code.gs Mẫu</button>' : '') +
                '<button type="button" class="btn" id="btnTab7SaveMvpDrive" style="padding:5px 9px;font-size:11.5px;">Lưu Lên Drive</button>' +
                '<button type="button" class="btn" id="btnTab7CopyMvpCode" style="padding:5px 9px;font-size:11.5px;">Copy Code</button>' +
              '</div>'
            : '';

          subHtml =
            /* CONG TAC CHON KIEN TRUC DICH (TARGET STACK SWITCHER: GAS+SHEETS | NEON POSTGRES | OFFLINE HTML) */
            '<div class="section-block">' +
              '<div class="section-label">1. Công Tắc Chọn Kiến Trúc Đích (Áp Dụng Cho Cả Clone MVP &amp; Super Prompt)</div>' +
              '<div class="t7-stack-grid">' +
                '<button type="button" class="t7-stack-card ' + (state.targetStack === 'GAS_SHEETS' ? 'active' : '') + '" data-t7-stack="GAS_SHEETS">' +
                  '<strong>Google Sheets + GAS + HTML (Mặc định 0đ)</strong>' +
                  '<div class="muted" style="font-size:11px;margin-top:2px;">Nhanh nhất cho Vibe Coder, tự chèn đủ Luật Sắt 45k ký tự &amp; Drive JSON Vault.</div>' +
                '</button>' +
                '<button type="button" class="t7-stack-card neon ' + (state.targetStack === 'NEON_POSTGRES' ? 'active' : '') + '" data-t7-stack="NEON_POSTGRES">' +
                  '<strong style="color:#047857;">Neon Serverless Postgres (Scale-Up)</strong>' +
                  '<div class="muted" style="font-size:11px;margin-top:2px;">Tự sinh SQL Migration, pgvector RAG, API bảo mật DATABASE_URL cho 1.000+ user.</div>' +
                '</button>' +
                '<button type="button" class="t7-stack-card ' + (state.targetStack === 'OFFLINE_HTML' ? 'active' : '') + '" data-t7-stack="OFFLINE_HTML">' +
                  '<strong>Single-File HTML 100% Offline</strong>' +
                  '<div class="muted" style="font-size:11px;margin-top:2px;">Nhẹ nhất (0 server), lưu IndexedDB + nút Backup JSON, nhấp đúp mở chạy ngay.</div>' +
                '</button>' +
              '</div>' +
            '</div>' +

            /* BANG TICK CHON 50 DON BAY NANG CAP (CHI RENDER 10 GACH/NHOM -> SIEU NHE DOM!) */
            '<div class="t7-bricks-box">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px;">' +
                '<strong style="font-size:12.5px;">2. Bảng Tick Chọn 50 Đòn Bẩy Mở Rộng (Đang chọn: <span style="color:#059669;">' + state.selectedBricks.length + '/50</span>)</strong>' +
                '<div style="display:flex;gap:4px;flex-wrap:wrap;">' +
                  '<button type="button" class="btn" id="btnT7PresetEmi" style="padding:3px 7px;font-size:10.5px;">Preset EMI/CLIL</button>' +
                  '<button type="button" class="btn" id="btnT7PresetLight" style="padding:3px 7px;font-size:10.5px;">Preset Siêu Nhẹ 0đ</button>' +
                  '<button type="button" class="btn" id="btnT7PresetNeon" style="padding:3px 7px;font-size:10.5px;">Preset Scale Neon</button>' +
                  '<button type="button" class="btn" id="btnT7ClearBricks" style="padding:3px 7px;font-size:10.5px;color:var(--red);">Bỏ Hết</button>' +
                '</div>' +
              '</div>' +
              '<div style="display:flex;gap:4px;flex-wrap:wrap;">' +
                BRICK_GROUPS_META.map(function (gm) {
                  var cntInG = UPGRADE_BRICKS_50.filter(function (b) { return b.g === gm.id && state.selectedBricks.indexOf(b.id) !== -1; }).length;
                  return '<button type="button" class="t7-group-chip ' + (state.activeBrickGroup === gm.id ? 'active' : '') + '" data-t7-bg="' + gm.id + '" style="font-size:10.5px;padding:2px 8px;">' + esc(gm.title) + (cntInG > 0 ? (' [' + cntInG + ']') : '') + '</button>';
                }).join('') +
              '</div>' +
              '<div class="t7-bricks-grid">' + bricksChecksHtml + '</div>' +
            '</div>' +

            /* CHE DO CLONE 1: 1-CLICK CLONE MVP TUC THI + INSTANT PREVIEW SANDBOX */
            '<div class="t7-mvp-card">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">' +
                '<div>' +
                  '<strong style="color:#065f46;font-size:13px;">Chế Độ 1: 1-Click Clone MVP Tức Thì &amp; Chạy Thử Sandbox</strong>' +
                  '<div class="muted" style="font-size:11.5px;">Phù hợp Vibe-Coded App gọn (1–3 màn hình): tự gọi Gemini API sinh <code>Index.html</code> chạy thử trực tiếp trong Sandbox!</div>' +
                '</div>' +
                '<button type="button" class="btn btn-green" id="btnTab7RunMvpClone" style="padding:7px 12px;font-size:12px;"' + (state.isCloningMvp ? ' disabled' : '') + '>' + (state.isCloningMvp ? 'Đang sinh code MVP...' : '1-Click Clone MVP Tức Thì') + '</button>' +
              '</div>' +
              mvpResultHtml +
            '</div>' +

            /* CHE DO CLONE 2: SUPER PROMPT 4 NHIP CHUAN 95% CHONG CUT CODE */
            '<div class="section-block">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px;">' +
                '<div class="section-label" style="margin:0;">Chế Độ 2: Super Prompt 4 Nhịp Chuẩn 95% (Dán Lần Lượt Lên Gemini Pro — Không Cụt Code)</div>' +
                '<button type="button" class="btn" id="btnTab7CopyAll4Beats" style="padding:3px 8px;font-size:11px;">Copy Trọn 4 Nhịp</button>' +
              '</div>' +
              '<div class="t7-beat-bar">' +
                '<button type="button" class="t7-beat-btn ' + (state.activeBeatNum === 1 ? 'active' : '') + '" data-t7-beat="1">Nhịp 1: Kiến Trúc &amp; Schema</button>' +
                '<button type="button" class="t7-beat-btn ' + (state.activeBeatNum === 2 ? 'active' : '') + '" data-t7-beat="2">Nhịp 2: Backend (' + (state.targetStack === 'NEON_POSTGRES' ? 'Neon SQL/API' : (state.targetStack === 'OFFLINE_HTML' ? 'IDB Adapter' : 'Code.gs')) + ')</button>' +
                '<button type="button" class="t7-beat-btn ' + (state.activeBeatNum === 3 ? 'active' : '') + '" data-t7-beat="3">Nhịp 3: Frontend Index.html</button>' +
                '<button type="button" class="t7-beat-btn ' + (state.activeBeatNum === 4 ? 'active' : '') + '" data-t7-beat="4">Nhịp 4: Kiểm Thử &amp; Deploy</button>' +
              '</div>' +
              '<div class="code-box" style="max-height:310px;" id="tab7SuperPromptBeatBox">' +
                '<button type="button" class="code-copy-btn" id="btnTab7CopyQuickClone">Copy Nhịp ' + (state.activeBeatNum || 1) + '</button>' +
                esc(activeBeatPrompt) +
              '</div>' +
              '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">' +
                '<button type="button" class="btn btn-primary" id="btnTab7LaunchGeminiClone" style="background:#7c3aed;border-color:#7c3aed;">Copy Nhịp ' + (state.activeBeatNum || 1) + ' &amp; Mở Gemini Pro</button>' +
                '<button type="button" class="btn btn-green" id="btnTab7SendMmoFromClone">Đẩy Hồ Sơ Sang Xưởng MMO (Tab 5)</button>' +
              '</div>' +
            '</div>';
        } else {
          subHtml =
            '<div class="section-block">' +
              '<div class="section-label">1. Quản Lý Nhóm Công Năng, Link Bản Clone Chính &amp; Ghi Chú</div>' +
              '<div style="display:grid;grid-template-columns:220px 1fr;gap:8px;margin-bottom:8px;">' +
                '<div><label class="field-label">Nhóm công năng (có thể gõ nhóm mới):</label><input id="tab7EditGroupInp" type="text" list="t7GroupsDatalist" class="text-input" value="' + esc(active.CategoryGroup || '') + '"></div>' +
                '<div><label class="field-label">Link Bản Clone Chính Đã Deploy (/exec hoặc Neon/Cloudflare):</label><input id="tab7EditDeployUrl" type="text" class="text-input" placeholder="https://script.google.com/macros/s/.../exec" value="' + esc(active.CloneDeployUrl || '') + '"></div>' +
              '</div>' +
              '<datalist id="t7GroupsDatalist">' + allGroups.map(function (g) { return '<option value="' + esc(g) + '">'; }).join('') + '</datalist>' +
              '<div class="field-row"><label class="field-label">Ghi chú cá nhân:</label><textarea id="tab7EditNoteArea" class="text-area" rows="3" placeholder="Ghi lại ý tưởng cải tiến, các điểm cần sửa...">' + esc(active.UserNote || '') + '</textarea></div>' +
              '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
                '<button type="button" class="btn btn-green" id="btnTab7SavePipelineMeta">Lưu Thay Đổi</button>' +
                (active.CloneDeployUrl ? '<a class="btn btn-primary" href="' + esc(active.CloneDeployUrl) + '" target="_blank" rel="noopener" style="text-decoration:none;">Mở Bản Clone Của Bạn ↗</a>' : '') +
              '</div>' +
            '</div>' +

            /* NHAT KY PHIEN BAN CLONE (CLONE CHANGELOG) */
            '<div class="section-block">' +
              '<div class="section-label">2. Nhật Ký Phiên Bản Bản Clone (Clone Changelog)</div>' +
              '<div id="tab7CloneChangelogBox"><span class="muted">Đang tải nhật ký bản Clone...</span></div>' +
              '<div style="display:grid;grid-template-columns:95px 1fr 1fr;gap:6px;margin-top:8px;">' +
                '<input id="t7ClogVerInp" type="text" class="text-input" placeholder="v1.0" value="v1.0">' +
                '<input id="t7ClogUrlInp" type="text" class="text-input" placeholder="Link deploy (/exec hoặc Cloudflare/Neon)...">' +
                '<input id="t7ClogNoteInp" type="text" class="text-input" placeholder="Đã thêm tính năng gì mới ở bản này...">' +
              '</div>' +
              '<button type="button" class="btn btn-primary" id="btnTab7AddCloneLog" style="margin-top:6px;padding:5px 10px;font-size:12px;">+ Ghi Mốc Phiên Bản Clone</button>' +
            '</div>';
        }

        detailEl.innerHTML =
          '<div class="card-header">' +
            '<div>' +
              '<div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;">' +
                '<span class="t7-light-pill ' + lCls + '">Khả thi Clone: ' + Number(active.FeasibilityScore || 85) + '%</span>' +
                '<span class="badge badge-blue">' + esc(active.CategoryGroup || 'Tiện Ích Web') + '</span>' +
                (active.IsVibeCoded ? '<span class="t7-vibe-pill">VIBE-CODED</span>' : '') +
                '<span class="badge ' + pMeta.cls + '">' + esc(pMeta.label) + '</span>' +
                aliveHtml +
              '</div>' +
              '<h2 class="card-title" style="margin-top:6px;"><a href="' + esc(active.AppUrl) + '" target="_blank" rel="noopener" style="color:var(--primary);text-decoration:none;">' + esc(active.AppName) + ' ↗</a></h2>' +
              '<div class="muted" style="word-break:break-all;">' + esc(active.AppUrl) + '</div>' +
            '</div>' +
            '<div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;">' +
              '<select id="tab7DetailPipelineSel" class="ws-select" style="font-weight:700;max-width:155px;">' +
                '<option value="COLLECTED"' + (active.PipelineStatus === 'COLLECTED' ? ' selected' : '') + '>Mới thu thập</option>' +
                '<option value="XRAYED"' + (active.PipelineStatus === 'XRAYED' ? ' selected' : '') + '>Đã X-Ray</option>' +
                '<option value="PROMPTED"' + (active.PipelineStatus === 'PROMPTED' ? ' selected' : '') + '>Đã xuất Prompt</option>' +
                '<option value="CLONED_LIVE"' + (active.PipelineStatus === 'CLONED_LIVE' ? ' selected' : '') + '>Đã clone chạy thật</option>' +
                '<option value="MMO_ACTIVE"' + (active.PipelineStatus === 'MMO_ACTIVE' ? ' selected' : '') + '>Đang kiếm tiền MMO</option>' +
              '</select>' +
              '<button type="button" class="btn ' + ((active.IsSavedVault || isDomainInVault(active.DomainKey)) ? 'btn-green' : '') + '" id="btnTab7SaveVault">' + ((active.IsSavedVault || isDomainInVault(active.DomainKey)) ? '✓ Đã Lưu Kho' : '+ Lưu Kho') + '</button>' +
              '<button type="button" class="btn btn-red" id="btnTab7DeleteOne">Xóa</button>' +
            '</div>' +
          '</div>' +

          '<div class="t3-verdict-box ' + vCls + '">' +
            '<div style="font-weight:800;font-size:13.5px;">KẾT LUẬN 3 GIÂY: ' + esc(vHead) + '</div>' +
            '<div class="t3-verdict-grid">' +
              '<div class="t3-verdict-tile"><div class="lbl">Nhóm công năng</div><div class="val">' + esc(active.CategoryGroup) + '</div></div>' +
              '<div class="t3-verdict-tile"><div class="lbl">Bản chất App</div><div class="val">' + (active.IsVibeCoded ? 'Vibe-Coded (Rất dễ clone)' : 'Web / SaaS AI App') + '</div></div>' +
              '<div class="t3-verdict-tile"><div class="lbl">Độ hợp 0đ GAS/Sheets</div><div class="val" style="color:#047857;">' + Number(active.Clone0DongScore || active.FeasibilityScore || 85) + '/100</div></div>' +
              '<div class="t3-verdict-tile"><div class="lbl">Tiến độ Clone</div><div class="val" style="color:var(--primary);">' + esc(pMeta.label) + '</div></div>' +
            '</div>' +
          '</div>' +

          '<div class="subtab-bar" style="margin-bottom:12px;">' +
            '<button type="button" class="subtab-btn ' + (tab === 'analysis' ? 'active' : '') + '" data-t7-sub="analysis">1. Mổ Sâu Người Dùng 360°</button>' +
            '<button type="button" class="subtab-btn ' + (tab === 'xray' ? 'active' : '') + '" data-t7-sub="xray">2. Hồ Sơ X-Ray &amp; DNA</button>' +
            '<button type="button" class="subtab-btn ' + (tab === 'clone' ? 'active' : '') + '" data-t7-sub="clone">3. Clone &amp; Super Prompt</button>' +
            '<button type="button" class="subtab-btn ' + (tab === 'pipeline' ? 'active' : '') + '" data-t7-sub="pipeline">4. Pipeline &amp; Ghi Chú</button>' +
          '</div>' +

          subHtml;

        // Bind 4 Detail Sub-Tabs
        var subBtns = detailEl.querySelectorAll('[data-t7-sub]');
        for (var sb = 0; sb < subBtns.length; sb++) {
          subBtns[sb].onclick = function () { state.activeDetailTab = this.getAttribute('data-t7-sub'); render(); };
        }

        var selPipe = document.getElementById('tab7DetailPipelineSel');
        if (selPipe) {
          selPipe.onchange = function () {
            active.PipelineStatus = this.value;
            active.UpdatedAt = MOD_01_CORE_UTILS.nowIso();
            MOD_02_STORAGE_ADAPTER.put('ai_app_vault', active).then(reload);
          };
        }
        var bSaveV = document.getElementById('btnTab7SaveVault');
        if (bSaveV) bSaveV.onclick = function () { toggleAppSavedVault(active); };
        var bDel1 = document.getElementById('btnTab7DeleteOne');
        if (bDel1) {
          bDel1.onclick = function () {
            MOD_01_CORE_UTILS.AppModal.confirm('Xóa AI App', 'Ẩn AI App "' + active.AppName + '" khỏi danh sách?', function () {
              delete state.compareIds[active.AppUUID];
              MOD_02_STORAGE_ADAPTER.softDelete('ai_app_vault', active.AppUUID).then(function () {
                MOD_01_CORE_UTILS.AppToast.show('Đã xóa AI App khỏi danh sách.', 'ok');
                reload();
                MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
              });
            });
          };
        }

        var bDeep = document.getElementById('btnTab7DeepAi');
        if (bDeep) {
          bDeep.onclick = function () {
            var btn = this;
            btn.disabled = true;
            btn.textContent = 'AI đang mổ sâu 360°...';
            Promise.resolve().then(function () {
              return enrichAiAppWithAI(active);
            }).then(function (upd) {
              return MOD_02_STORAGE_ADAPTER.put('ai_app_vault', upd);
            }).then(function () {
              btn.disabled = false;
              btn.textContent = 'Deep AI (Mổ Sâu Người Dùng 360°)';
              MOD_01_CORE_UTILS.AppToast.show('Đã hoàn tất Phân Tích Sâu Người Dùng 360° + Kiểm kê chức năng!', 'ok');
              reload();
            }).catch(function (err) {
              btn.disabled = false;
              btn.textContent = 'Deep AI (Mổ Sâu Người Dùng 360°)';
              MOD_01_CORE_UTILS.FlightRecorder.record('ERROR', 'TAB7_DEEP_AI', err);
              MOD_01_CORE_UTILS.AppToast.show('Lỗi AI: ' + (err && err.message ? err.message : String(err)), 'err');
            });
          };
        }

        var bCopyGemDeep = document.getElementById('btnTab7CopyDeepPromptGem');
        if (bCopyGemDeep) {
          bCopyGemDeep.onclick = function () {
            var pTxt = [
              'Hãy truy cập/nghiên cứu và MỔ XẺ CHUYÊN SÂU 360° ứng dụng sau DƯỚI GÓC NHÌN NGƯỜI DÙNG THỰC TẾ (tránh nói chung chung kỹ thuật):',
              '- Tên App & Link: ' + active.AppName + ' | ' + active.AppUrl,
              '',
              'Hãy trình bày chi tiết bằng tiếng Việt thuần sạch đủ 8 mục sau:',
              '1. CÔNG DỤNG CHÍNH & ĐỐI TƯỢNG NGƯỜI DÙNG THẬT (ai dùng, dùng lúc nào, giải quyết nỗi đau gì?).',
              '2. KIỂM KÊ ĐẦY ĐỦ TẤT CẢ CHỨC NĂNG CỦA APP (đếm rõ có bao nhiêu chức năng/chế độ học-chơi/công cụ con, giải thích từng chức năng bấm vào làm được gì).',
              '3. TRẢI NGHIỆM NGƯỜI DÙNG THỰC TẾ (UX: giao diện dễ dùng hay rối, độ cuốn hút, tốc độ trên điện thoại/iPad/PC, quảng cáo hay đăng nhập phiền phức).',
              '4. MỌI KHÍA CẠNH NHÌN THẤY CỦA APP (chất lượng nội dung/học liệu, hình ảnh, âm thanh/giọng đọc, gamification, lưu tiến độ, offline/in ấn, an toàn).',
              '5. ƯU ĐIỂM ĐẮT GIÁ NHẤT dưới góc nhìn người dùng.',
              '6. NHƯỢC ĐIỂM, THIẾU SÓT & ĐIỂM ĐAU KHI DÙNG LÂU.',
              '7. HÀNH TRÌNH NGƯỜI DÙNG (A -> Z từ lúc mở trang lần đầu tới khi ra kết quả).',
              '8. 5–7 HƯỚNG MỞ RỘNG & CẢI TIẾN VƯỢT BẢN GỐC nếu tôi tự Clone lại App này.',
              parseStructuredXRayDna(active.XRayDnaSummary) ? ('\n' + formatXRayDnaReadableSummary(parseStructuredXRayDna(active.XRayDnaSummary))) : ''
            ].filter(Boolean).join('\n');
            MOD_01_CORE_UTILS.copyPlainText(pTxt, 'Đã Copy Prompt Mổ Sâu 360°! Sang Gemini Pro nhấn Ctrl+V (kèm ảnh màn hình nếu có) -> Enter.');
            window.open('https://gemini.google.com/app', '_blank', 'noopener');
          };
        }

        var bAlive = document.getElementById('btnTab7CheckAlive');
        if (bAlive) {
          bAlive.onclick = function () {
            var btn = this;
            btn.disabled = true; btn.textContent = 'Đang kiểm tra...';
            MOD_02_STORAGE_ADAPTER.callGasBackend({ action: 'probeAiAppUrl', url: active.AppUrl }).then(function (r) {
              btn.disabled = false;
              if (r && r.ok) {
                active.AliveStatus = r.aliveStatus || 'ALIVE';
                active.LastCheckedAt = r.checkedAt || MOD_01_CORE_UTILS.nowIso();
                if (r.plainTextPreview && !active.XRayDnaSummary) active.XRayDnaSummary = '[Trích trang web]\n' + r.plainTextPreview.substring(0, 1200);
                return MOD_02_STORAGE_ADAPTER.put('ai_app_vault', active).then(function () {
                  MOD_01_CORE_UTILS.AppToast.show('Kết quả kiểm tra: ' + active.AliveStatus + ' (HTTP ' + (r.httpCode || 0) + ')', 'ok');
                  reload();
                });
              }
              btn.textContent = 'Kiểm Tra Link Sống/Chết';
            }).catch(function (e) { btn.disabled = false; btn.textContent = 'Kiểm Tra Link Sống/Chết'; MOD_01_CORE_UTILS.AppToast.show('Lỗi kiểm tra: ' + e.message, 'err'); });
          };
        }

        var bGhAlt = document.getElementById('btnTab7FindGhAlt');
        if (bGhAlt) bGhAlt.onclick = function () { openFindGithubAlternativesModal(active); };
        var bMmo = document.getElementById('btnTab7SendMmo');
        if (bMmo) bMmo.onclick = function () { sendAppToMmoStudio(active); };

        var bSaveDna = document.getElementById('btnTab7SaveXrayDna');
        if (bSaveDna) {
          bSaveDna.onclick = function () {
            active.XRayDnaSummary = (document.getElementById('tab7XrayDnaArea') && document.getElementById('tab7XrayDnaArea').value) || '';
            if (active.PipelineStatus === 'COLLECTED' && active.XRayDnaSummary.trim().length > 40) active.PipelineStatus = 'XRAYED';
            active.UpdatedAt = MOD_01_CORE_UTILS.nowIso();
            MOD_02_STORAGE_ADAPTER.put('ai_app_vault', active).then(function () {
              MOD_01_CORE_UTILS.AppToast.show('Đã lưu Hồ Sơ X-Ray DNA!', 'ok');
              reload();
            });
          };
        }
        var bManualXr = document.getElementById('btnTab7PasteManualXray');
        if (bManualXr) bManualXr.onclick = function () { openManualPasteXRayModal(active); };
        var bTglRaw = document.getElementById('btnTab7ToggleRawDna');
        if (bTglRaw) bTglRaw.onclick = function () { state.showRawXrayEditor = !state.showRawXrayEditor; render(); };
        var bCopyDna = document.getElementById('btnTab7CopyReadableDna');
        if (bCopyDna) {
          bCopyDna.onclick = function () {
            var pd = parseStructuredXRayDna(active.XRayDnaSummary);
            var outTxt = pd ? formatXRayDnaReadableSummary(pd) : String(active.XRayDnaSummary || '');
            if (!outTxt.trim()) return MOD_01_CORE_UTILS.AppToast.show('Chưa có dữ liệu X-Ray DNA để Copy.', 'info');
            MOD_01_CORE_UTILS.copyPlainText(outTxt, 'Đã Copy trọn bộ Hồ Sơ 6 Lớp X-Ray DNA!');
          };
        }
        var bFullDr = document.getElementById('btnTab7LoadFullDnaDrive');
        if (bFullDr) {
          bFullDr.onclick = function () {
            var pd = parseStructuredXRayDna(active.XRayDnaSummary);
            if (pd && pd.dnaFileUrl) { window.open(pd.dnaFileUrl, '_blank', 'noopener'); return; }
            MOD_02_STORAGE_ADAPTER.callGasBackend({ action: 'getAppXRayFullDna', domainKey: active.DomainKey }).then(function (r) {
              if (r && r.ok && r.fileUrl) window.open(r.fileUrl, '_blank', 'noopener');
              else MOD_01_CORE_UTILS.AppToast.show((r && r.error) || 'Chưa có file Full DNA trên Drive 0G.', 'warn');
            }).catch(function (e) { MOD_01_CORE_UTILS.AppToast.show('Lỗi mở Drive 0G: ' + e.message, 'err'); });
          };
        }

        // UI Reference Strip (File Picker + Click Dropzone + Async Render Thumbnails)
        if (tab === 'xray') {
          renderUiRefStripIntoDom(active);
          var uiInp = document.getElementById('tab7UiImageFileInp');
          var bPickUi = document.getElementById('btnTab7PickUiImg');
          var dropZone = document.getElementById('tab7UiPasteZone');
          if (bPickUi && uiInp) bPickUi.onclick = function () { uiInp.click(); };
          if (dropZone) {
            dropZone.onclick = function () {
              this.focus();
              MOD_01_CORE_UTILS.AppToast.show('Sẵn sàng nhận ảnh! Hãy nhấn Ctrl + V để dán ảnh chụp màn hình App gốc.', 'info');
            };
          }
          if (uiInp) {
            uiInp.onchange = function () {
              var f = this.files && this.files[0];
              if (!f) return;
              attachImageBlobToActiveApp(active, f, f.name.replace(/\.[^.]+$/, '')).then(function (saved) {
                MOD_01_CORE_UTILS.AppToast.show('Đã nén & lưu ảnh UI (' + saved.sizeKb + ' KB) vào IndexedDB!', 'ok');
                renderUiRefStripIntoDom(active);
              }).catch(function (err) { MOD_01_CORE_UTILS.AppToast.show(err.message, 'warn'); });
              this.value = '';
            };
          }
        }

        // Bind Target Stack Switcher, 50 Bricks Picker, Mode 1 Clone MVP + Sandbox & Mode 2 4-Beat Super Prompt!
        if (tab === 'clone') {
          var stCards = detailEl.querySelectorAll('[data-t7-stack]');
          for (var sc = 0; sc < stCards.length; sc++) {
            stCards[sc].onclick = function () {
              state.targetStack = this.getAttribute('data-t7-stack');
              saveClonePrefs();
              render();
            };
          }
          var bgBtns = detailEl.querySelectorAll('[data-t7-bg]');
          for (var bg = 0; bg < bgBtns.length; bg++) {
            bgBtns[bg].onclick = function () {
              state.activeBrickGroup = Number(this.getAttribute('data-t7-bg')) || 1;
              render();
            };
          }
          var bChks = detailEl.querySelectorAll('.t7-brick-chk');
          for (var bc = 0; bc < bChks.length; bc++) {
            bChks[bc].onchange = function () {
              var bid = this.getAttribute('data-brick-id');
              if (this.checked) {
                if (state.selectedBricks.indexOf(bid) === -1) state.selectedBricks.push(bid);
              } else {
                state.selectedBricks = state.selectedBricks.filter(function (x) { return x !== bid; });
              }
              saveClonePrefs();
              render();
            };
          }
          var applyPreset = function (arr, stackOpt, msg) {
            state.selectedBricks = arr.slice();
            if (stackOpt) state.targetStack = stackOpt;
            saveClonePrefs();
            MOD_01_CORE_UTILS.AppToast.show(msg, 'ok');
            render();
          };
          var pEmi = document.getElementById('btnT7PresetEmi');
          if (pEmi) pEmi.onclick = function () { applyPreset(['B01','B03','B05','B11','B12','B13','B14','B17','B21','B41'], 'GAS_SHEETS', 'Đã chọn Preset EdTech EMI/CLIL (10 đòn bẩy + GAS 0đ)!'); };
          var pLight = document.getElementById('btnT7PresetLight');
          if (pLight) pLight.onclick = function () { applyPreset(['B01','B02','B03','B05','B09','B21','B22'], 'OFFLINE_HTML', 'Đã chọn Preset Siêu Nhẹ 0đ (7 đòn bẩy + Offline HTML)!'); };
          var pNeon = document.getElementById('btnT7PresetNeon');
          if (pNeon) pNeon.onclick = function () { applyPreset(['B01','B06','B31','B32','B42','B43','B48','B50'], 'NEON_POSTGRES', 'Đã chọn Preset Scale-Up Neon Postgres (8 đòn bẩy + pgvector)!'); };
          var pClr = document.getElementById('btnT7ClearBricks');
          if (pClr) pClr.onclick = function () { applyPreset([], null, 'Đã bỏ chọn tất cả đòn bẩy.'); };

          var beatBtns = detailEl.querySelectorAll('[data-t7-beat]');
          for (var bt = 0; bt < beatBtns.length; bt++) {
            beatBtns[bt].onclick = function () {
              state.activeBeatNum = Number(this.getAttribute('data-t7-beat')) || 1;
              render();
            };
          }

          var bRunMvp = document.getElementById('btnTab7RunMvpClone');
          if (bRunMvp) bRunMvp.onclick = function () { runOneClickCloneMvp(active); };

          var mvpNow = state.generatedMvpMap[active.AppUUID];
          var bSb = document.getElementById('btnTab7OpenSandbox');
          if (bSb && mvpNow) bSb.onclick = function () { openMvpSandboxModal(active.AppName, mvpNow.html); };
          var bDlH = document.getElementById('btnTab7DownloadMvpHtml');
          if (bDlH && mvpNow) bDlH.onclick = function () {
            downloadTextFileLocal('CLONE_' + String(active.DomainKey || 'app').replace(/[^a-z0-9_-]/gi, '_') + '_Index.html', mvpNow.html, 'text/html;charset=utf-8');
          };
          var bDlG = document.getElementById('btnTab7DownloadMvpGas');
          if (bDlG && mvpNow) bDlG.onclick = function () {
            downloadTextFileLocal('CLONE_' + String(active.DomainKey || 'app').replace(/[^a-z0-9_-]/gi, '_') + '_Code.gs', mvpNow.gas, 'text/plain;charset=utf-8');
          };
          var bSvD = document.getElementById('btnTab7SaveMvpDrive');
          if (bSvD && mvpNow) {
            bSvD.onclick = function () {
              var btn = this; btn.disabled = true; btn.textContent = 'Đang lưu Drive...';
              MOD_02_STORAGE_ADAPTER.callGasBackend({
                action: 'saveBackupSnapshot',
                fileName: 'CLONE_MVP_' + String(active.DomainKey || 'app').replace(/[^a-z0-9_-]/gi, '_') + '_' + MOD_01_CORE_UTILS.nowIso().slice(0, 10) + '.html',
                content: mvpNow.html
              }).then(function (r) {
                btn.disabled = false; btn.textContent = 'Lưu Lên Drive';
                if (r && r.ok) MOD_01_CORE_UTILS.AppToast.show('Đã lưu bản Clone MVP lên Google Drive!', 'ok');
                else MOD_01_CORE_UTILS.AppToast.show((r && r.error) || 'Chưa lưu được lên Drive.', 'warn');
              }).catch(function (e) { btn.disabled = false; btn.textContent = 'Lưu Lên Drive'; MOD_01_CORE_UTILS.AppToast.show('Lỗi lưu Drive: ' + e.message, 'err'); });
            };
          }
          var bCpMvp = document.getElementById('btnTab7CopyMvpCode');
          if (bCpMvp && mvpNow) bCpMvp.onclick = function () { MOD_01_CORE_UTILS.copyPlainText(mvpNow.html, 'Đã Copy toàn bộ mã HTML MVP!'); };

          var currentBeatTxt = buildSuperPromptBeat(active, state.activeBeatNum || 1, state.targetStack, state.selectedBricks, Array.isArray(state.activeUiRefsCache) && state.activeUiRefsCache.length > 0);
          var bCpClone = document.getElementById('btnTab7CopyQuickClone');
          if (bCpClone) bCpClone.onclick = function () {
            MOD_01_CORE_UTILS.copyPlainText(currentBeatTxt, 'Đã Copy Nhịp ' + (state.activeBeatNum || 1) + ' (' + buildTargetStackSpec(state.targetStack, state.selectedBricks).shortTag + ')!');
            if (active.PipelineStatus === 'COLLECTED' || active.PipelineStatus === 'XRAYED') {
              active.PipelineStatus = 'PROMPTED'; active.UpdatedAt = MOD_01_CORE_UTILS.nowIso();
              MOD_02_STORAGE_ADAPTER.put('ai_app_vault', active);
            }
          };
          var bOpenGemClone = document.getElementById('btnTab7LaunchGeminiClone');
          if (bOpenGemClone) bOpenGemClone.onclick = function () {
            MOD_01_CORE_UTILS.copyPlainText(currentBeatTxt, 'Đã Copy Nhịp ' + (state.activeBeatNum || 1) + '! Sang Gemini Pro nhấn Ctrl+V -> Enter.');
            if (active.PipelineStatus === 'COLLECTED' || active.PipelineStatus === 'XRAYED') {
              active.PipelineStatus = 'PROMPTED'; active.UpdatedAt = MOD_01_CORE_UTILS.nowIso();
              MOD_02_STORAGE_ADAPTER.put('ai_app_vault', active);
            }
            window.open('https://gemini.google.com/app', '_blank', 'noopener');
          };
          var bAll4 = document.getElementById('btnTab7CopyAll4Beats');
          if (bAll4) bAll4.onclick = function () {
            var allTxt = [1, 2, 3, 4].map(function (n) {
              return buildSuperPromptBeat(active, n, state.targetStack, state.selectedBricks, Array.isArray(state.activeUiRefsCache) && state.activeUiRefsCache.length > 0);
            }).join('\n\n================================================================\n\n');
            MOD_01_CORE_UTILS.copyPlainText(allTxt, 'Đã Copy trọn bộ cả 4 Nhịp Super Prompt!');
          };
          var bMmoCl = document.getElementById('btnTab7SendMmoFromClone');
          if (bMmoCl) bMmoCl.onclick = function () { sendAppToMmoStudio(active); };
        }

        if (tab === 'pipeline') {
          renderCloneChangelogIntoDom(active);
          var bAddClog = document.getElementById('btnTab7AddCloneLog');
          if (bAddClog) {
            bAddClog.onclick = function () {
              var ver = (document.getElementById('t7ClogVerInp').value || '').trim() || 'v1.0';
              var u = (document.getElementById('t7ClogUrlInp').value || '').trim();
              var nt = (document.getElementById('t7ClogNoteInp').value || '').trim();
              if (!u && !nt) return MOD_01_CORE_UTILS.AppToast.show('Nhập link deploy hoặc ghi chú phiên bản trước nhé!', 'warn');
              loadCloneChangelog(active.AppUUID).then(function (arr) {
                arr.unshift({ ver: ver, url: u, note: nt, stack: buildTargetStackSpec(state.targetStack, state.selectedBricks).shortTag, at: MOD_01_CORE_UTILS.nowIso().slice(0, 10) });
                return saveCloneChangelog(active.AppUUID, arr);
              }).then(function () {
                if (u) {
                  active.CloneDeployUrl = u;
                  active.PipelineStatus = 'CLONED_LIVE';
                  active.UpdatedAt = MOD_01_CORE_UTILS.nowIso();
                  return MOD_02_STORAGE_ADAPTER.put('ai_app_vault', active).then(reload);
                }
                renderCloneChangelogIntoDom(active);
                MOD_01_CORE_UTILS.AppToast.show('Đã ghi mốc Nhật Ký Bản Clone ' + ver + '!', 'ok');
              });
            };
          }
        }

        var bSaveMeta = document.getElementById('btnTab7SavePipelineMeta');
        if (bSaveMeta) {
          bSaveMeta.onclick = function () {
            var gVal = (document.getElementById('tab7EditGroupInp').value || '').trim();
            var depVal = (document.getElementById('tab7EditDeployUrl').value || '').trim();
            var nVal = (document.getElementById('tab7EditNoteArea').value || '').trim();
            if (gVal) active.CategoryGroup = ensureGroupExistsDynamic(gVal);
            active.CloneDeployUrl = depVal;
            active.UserNote = nVal;
            if (depVal && (active.PipelineStatus === 'COLLECTED' || active.PipelineStatus === 'XRAYED' || active.PipelineStatus === 'PROMPTED')) {
              active.PipelineStatus = 'CLONED_LIVE';
            }
            active.UpdatedAt = MOD_01_CORE_UTILS.nowIso();
            MOD_02_STORAGE_ADAPTER.put('ai_app_vault', active).then(function () {
              MOD_01_CORE_UTILS.AppToast.show('Đã lưu thông tin Pipeline & Ghi chú!', 'ok');
              reload();
            });
          };
        }
      }

      /* === 7. BIND STATIC CONTROLS & CROSS-TAB EVENTS === */
      function bindControls() {
        var bPullXr = document.getElementById('btnTab7PullXray');
        if (bPullXr) {
          bPullXr.onclick = function () {
            var b = this;
            b.disabled = true; b.textContent = 'Đang đồng bộ...';
            pullXRayUpdatesFromSheets(false).then(function () {
              b.disabled = false; b.textContent = 'Đồng Bộ X-Ray';
            });
          };
        }

        // Lang nghe Ctrl+V dan anh giao dien truc tiep CHI KHI dang mo Tab 7 & Tab con 2 (xray) -> 0 xung dot Tab khac!
        document.addEventListener('paste', function (ev) {
          var t7Panel = document.getElementById('tab7');
          if (!t7Panel || !t7Panel.classList.contains('active')) return;
          if (state.activeDetailTab !== 'xray' || !state.selectedId) return;
          var activeElTag = document.activeElement && document.activeElement.tagName ? document.activeElement.tagName.toUpperCase() : '';
          if (activeElTag === 'INPUT' || activeElTag === 'TEXTAREA') return;

          var items = ev.clipboardData && ev.clipboardData.items ? ev.clipboardData.items : [];
          var imgBlob = null;
          for (var i = 0; i < items.length; i++) {
            if (items[i].type && items[i].type.indexOf('image/') === 0) {
              imgBlob = items[i].getAsFile();
              break;
            }
          }
          if (!imgBlob) return;
          ev.preventDefault();
          var activeApp = state.allApps.find(function (a) { return a.AppUUID === state.selectedId; });
          if (!activeApp) return;
          attachImageBlobToActiveApp(activeApp, imgBlob, '').then(function (saved) {
            MOD_01_CORE_UTILS.AppToast.show('Đã dán & nén ảnh giao diện mẫu (' + saved.sizeKb + ' KB) vào Kho Ảnh UI!', 'ok');
            renderUiRefStripIntoDom(activeApp);
          }).catch(function (err) {
            MOD_01_CORE_UTILS.AppToast.show(err.message, 'warn');
          });
        });
        var qInp = document.getElementById('tab7QuickUrlInput');
        var runQuickOne = function () {
          var val = String((qInp && qInp.value) || '').trim();
          if (!val) return MOD_01_CORE_UTILS.AppToast.show('Dán 1 link AI App vào ô trên trước nhé!', 'warn');
          if (qInp) qInp.value = '';
          runBatchAnalyzeAiApps(val);
        };
        document.getElementById('btnTab7QuickAnalyze').onclick = runQuickOne;
        if (qInp) {
          qInp.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); runQuickOne(); } });
        }
        document.getElementById('btnTab7QuickSave').onclick = function () {
          var val = String((qInp && qInp.value) || '').trim();
          var n = normalizeAiAppUrl(val);
          if (!n) return MOD_01_CORE_UTILS.AppToast.show('Dán 1 link AI App hợp lệ trước khi lưu Kho!', 'warn');
          var stat = upsertSavedVaultItems([{ url: n.url, appName: n.appName, group: autoDetectOrSpawnCategoryGroup(n.url) }]);
          if (qInp) qInp.value = '';
          state.vaultOpen = true;
          MOD_01_CORE_UTILS.AppToast.show('Đã lưu "' + n.appName + '" vào Kho Riêng (Tổng Kho: ' + stat.total + ')!', 'ok');
          render();
        };
        document.getElementById('btnTab7ToggleBatch').onclick = function () {
          var dr = document.getElementById('tab7BatchDrawer');
          var open = dr.classList.toggle('open');
          this.textContent = open ? 'Thu Gọn Ô Nhập ^' : 'Nhập Nhiều Link (Max 20) v';
        };
        document.getElementById('btnTab7AnalyzeBatch').onclick = function () { runBatchAnalyzeAiApps(); };
        document.getElementById('btnTab7SaveInputLinks').onclick = function () {
          var raw = (document.getElementById('tab7BatchInput') && document.getElementById('tab7BatchInput').value) || '';
          var items = raw.split(/\r?\n/).map(normalizeAiAppUrl).filter(Boolean).map(function (n) {
            return { url: n.url, appName: n.appName, group: autoDetectOrSpawnCategoryGroup(n.url) };
          });
          if (items.length === 0) return MOD_01_CORE_UTILS.AppToast.show('Chưa có link hợp lệ nào trong ô dán!', 'warn');
          var st = upsertSavedVaultItems(items);
          state.vaultOpen = true;
          MOD_01_CORE_UTILS.AppToast.show('Đã lưu +' + st.added + ' AI App vào Kho Riêng (an toàn khỏi Xóa Trial)!', 'ok');
          render();
        };
        document.getElementById('btnTab7LoadSample').onclick = function () {
          document.getElementById('tab7BatchInput').value = [
            'Gamma AI Slide | https://gamma.app',
            'QuizGecko EdTech | https://quizgecko.com',
            'Excalidraw Mindmap | https://excalidraw.com',
            'NotebookLM Research | https://notebooklm.google.com'
          ].join('\n');
          MOD_01_CORE_UTILS.AppToast.show('Đã điền 4 AI App mẫu! Bấm "Mổ Hàng Loạt & Tự Phân Nhóm" để trải nghiệm ngay.', 'ok');
        };
        document.getElementById('btnTab7Cancel').onclick = function () { state.cancelRequested = true; };

        document.getElementById('btnTab7ToggleVault').onclick = function () { state.vaultOpen = !state.vaultOpen; renderSavedVaultPanel(); };
        document.getElementById('btnTab7VaultClose').onclick = function () { state.vaultOpen = false; renderSavedVaultPanel(); };
        document.getElementById('tab7VaultSearchInput').oninput = function () { state.vaultSearch = String(this.value || '').trim().toLowerCase(); renderSavedVaultPanel(); };
        document.getElementById('btnTab7VaultLoadAll').onclick = function () {
          loadSavedVault();
          if (state.savedVault.length === 0) return MOD_01_CORE_UTILS.AppToast.show('Kho Đã Lưu đang trống.', 'info');
          document.getElementById('tab7BatchInput').value = state.savedVault.map(function (v) { return v.url; }).join('\n');
          document.getElementById('tab7BatchDrawer').classList.add('open');
          MOD_01_CORE_UTILS.AppToast.show('Đã đưa ' + state.savedVault.length + ' link từ Kho Đã Lưu lên ô Mổ!', 'ok');
        };
        document.getElementById('btnTab7VaultCopyAll').onclick = function () {
          loadSavedVault();
          if (state.savedVault.length === 0) return MOD_01_CORE_UTILS.AppToast.show('Kho Đã Lưu đang trống.', 'info');
          var txt = state.savedVault.map(function (v) { return '[' + (v.group || 'Chung') + '] ' + v.appName + ' | ' + v.url; }).join('\n');
          MOD_01_CORE_UTILS.copyPlainText(txt, 'Đã Copy toàn bộ ' + state.savedVault.length + ' link AI App!');
        };

        document.getElementById('btnTab7ToggleCompare').onclick = function () { state.compareOpen = !state.compareOpen; renderCompareMatrix(); };
        document.getElementById('btnTab7CloseCompare').onclick = function () { state.compareOpen = false; renderCompareMatrix(); };
        document.getElementById('btnTab7AiCompare').onclick = runAiHybridCompare;
        var bFk = document.getElementById('btnTab7Frankenstein');
        if (bFk) bFk.onclick = openFrankensteinModal;
        document.getElementById('btnTab7PickTopCompare').onclick = function () {
          state.compareIds = {};
          state.allApps.slice(0, 3).forEach(function (a) { state.compareIds[a.AppUUID] = true; });
          state.compareOpen = true;
          render();
        };

        document.getElementById('btnTab7ManageGroups').onclick = openManageGroupsModal;
        document.getElementById('btnTab7PurgeTrial').onclick = openPurgeTab7TrialModal;

        document.getElementById('btnTab7AnalyzePending').onclick = function () {
          loadPendingInboxUrls();
          if (state.pendingInboxUrls.length === 0) return MOD_01_CORE_UTILS.AppToast.show('Hộp chờ AI App đang trống.', 'info');
          runBatchAnalyzeAiApps(state.pendingInboxUrls.slice(0, 20).join('\n'));
        };
        document.getElementById('btnTab7ClearPending').onclick = function () {
          state.pendingInboxUrls = [];
          savePendingInboxUrls();
          renderPendingInboxStrip();
          MOD_01_CORE_UTILS.AppToast.show('Đã xóa sạch Hộp Chờ AI App.', 'info');
        };

        document.getElementById('tab7PipelineFilter').onchange = function () { state.pipelineFilter = this.value; state.page = 1; render(); };
        document.getElementById('btnTab7Prev').onclick = function () { if (state.page > 1) { state.page--; render(); } };
        document.getElementById('btnTab7Next').onclick = function () { state.page++; render(); };

        var mfBar = document.getElementById('tab7MultiFilterBar');
        if (mfBar) {
          var chips = mfBar.querySelectorAll('[data-t7-mf]');
          for (var i = 0; i < chips.length; i++) {
            chips[i].onclick = function () {
              var k = this.getAttribute('data-t7-mf');
              state.multiFilters[k] = !state.multiFilters[k];
              this.classList.toggle('on', Boolean(state.multiFilters[k]));
              state.page = 1;
              render();
            };
          }
        }

        MOD_01_CORE_UTILS.EventBus.on('REGISTER_PENDING_AI_APPS', function (payload) {
          if (payload && Array.isArray(payload.urls)) registerIncomingPendingAiApps(payload.urls);
        });
        MOD_01_CORE_UTILS.EventBus.on('SEND_AI_APP_TO_LAB', function (payload) {
          if (payload && payload.urlText) {
            var q = document.getElementById('tab7QuickUrlInput');
            if (q) q.value = payload.urlText;
            VAM_APP.switchTab('tab7');
            MOD_01_CORE_UTILS.AppToast.show('Đã nạp link AI App sang Tab 7 — bấm "Mổ Ngay" để phân tích 6 trục!', 'ok');
          }
        });
      }

      return {
        init: function () { bindControls(); return reload(); },
        reload: reload,
        setSearch: setSearch,
        normalizeAiAppUrl: normalizeAiAppUrl,
        autoDetectOrSpawnCategoryGroup: autoDetectOrSpawnCategoryGroup,
        evaluateCloneFeasibility: evaluateCloneFeasibility,
        ensureGroupExistsDynamic: ensureGroupExistsDynamic,
        pullXRayUpdatesFromSheets: pullXRayUpdatesFromSheets,
        parseStructuredXRayDna: parseStructuredXRayDna,
        formatXRayDnaReadableSummary: formatXRayDnaReadableSummary,
        buildUiRefMetaKey: buildUiRefMetaKey,
        UPGRADE_BRICKS_50: UPGRADE_BRICKS_50,
        buildSuperPromptBeat: buildSuperPromptBeat,
        buildFrankensteinSuperPrompt: buildFrankensteinSuperPrompt,
        buildUserDeepDivePrompt: buildUserDeepDivePrompt
      };
    })();
    /* === MODULE MOD_13_TAB7_AI_APP_LAB END === */
