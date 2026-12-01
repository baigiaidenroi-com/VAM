/* =========================================================================
     * === MODULE MOD_17_REPO_RADAR START ===
     * V4.4.0 PHASE 2: KHO DAI VANG REPO RADAR (TOPREPO + PHANDONGGIANG)
     * - Nhan Delta Sync tu Tampermonkey_Repo_Radar_V1 (hoac Dan JSON / Link)
     * - Cong diem Dong Thuan 2 Nguon (Cross-Source Bonus) + 9 Danh muc Xanh / 5 Vang
     * - Hien Phap VAM_DNA.md co dinh doi chieu chuan 9 Tab + Ha tang 0d may nhe
     * - Nhap yeu cau tieng Viet truc tiep -> AI Loc Pheu Batch 50 Repo/luot
     *   tra ve Top 3-8 ung vien (REPLACE / STEAL / SIDECAR + Hardware Reality)
     * - 1-Click day sang Phong Mo Tab 3 hoac chot Shortlist Hang Doi Thay Mau
     * ========================================================================= */
    var MOD_17_REPO_RADAR = (function () {
      var GREEN_CATEGORIES = [
        'Hiểu nội dung video',
        'Nhận dạng giọng nói (ASR)',
        'Dựng & xử lý video',
        'Ghi chú & quản lý kiến thức',
        'Văn phòng & tài liệu',
        'RAG, bộ nhớ & tìm kiếm',
        'Dịch thuật',
        'Tự động hoá & workflow',
        'Ứng dụng chat & trợ lý'
      ];

      var YELLOW_CATEGORIES = [
        'Agent & trợ lý lập trình',
        'Skill & prompt cho agent',
        'MCP server & công cụ',
        'Review code & kiểm thử',
        'Tiện ích desktop'
      ];

      var DEFAULT_VAM_DNA = [
        '# HIẾN PHÁP VAM STUDIO (V4.4.0 — DÙNG ĐỂ ĐỐI CHIẾU & LỌC REPO CHUYÊN GIA)',
        '1. Kiến trúc hạ tầng: Web tĩnh Modular (HTML/CSS/Vanilla JS deploy GitHub + Vercel PWA) + Backend Google Apps Script (GAS) + Google Sheets + Google Drive + IndexedDB + Tampermonkey + Dàn Gemini API Key miễn phí xoay vòng.',
        '2. Ràng buộc phần cứng & chi phí: Laptop Windows cấu hình vừa/cũ (RAM hạn chế, KHÔNG GPU NVIDIA mạnh, KHÔNG Docker nặng, KHÔNG server trả phí, KHÔNG ép mua Claude/OpenAI API trả phí).',
        '3. Bản đồ 6 Module cốt lõi của VAM cần nâng cấp (Thay Máu bằng tư duy/prompt/code chuyên gia):',
        '   - M1 (Tab 8 Video Radar & Local Script): Tải YouTube/TikTok/FB/Drive (yt-dlp/FFmpeg), quản lý thư viện media local.',
        '   - M2 (Tab 8 & Pipeline Y Khoa): Bóc băng/lấy phụ đề/ASR (Whisper), giữ chuẩn thuật ngữ tiếng Việt/chuyên môn.',
        '   - M3 (Tab 1 Học Tập & Tab 9 SuperBrain): Tổng hợp video dài/PDF, trực quan hóa sơ đồ (HTML/SVG/Mindmap), Knowledge Graph / Mini-RAG truy vấn kho tri thức không tốn RAM.',
        '   - M4 (Tab 2 Social & Tab 7 AI App): Cào web/FB/Reddit/App vượt bot, biến HTML thành Markdown sạch cho LLM.',
        '   - M5 (Tab 4 & Tab 9 Antigravity Kit): Kỹ năng Vibe Code, giảm lỗi code AI, tiết kiệm context/quota (GEMINI.md, CLAUDE.md, Skills, MCP).',
        '   - M6 (Tab 5 MMO & Ngách đặc thù): EdTech EMI/CLIL (dạy Toán/Lý/Hóa bằng Tiếng Anh), Flashcard/Học liệu, hoặc tính năng MỚI đột phá cực dễ ghép vào VAM.',
        '4. Luật Cấm Đụng: Không phá schema cột Google Sheets cũ; không hardcode API Key; mọi thứ phải đơn giản, trực quan cho người không chuyên code (Vibe Coder).'
      ].join('\n');

      var REQUEST_PRESETS = [
        { label: 'M1/M2: Tải YT + Bóc Sub + Tổng hợp', q: 'Tìm các repo làm tốt hơn Tab 8 Video Radar của VAM: tải video YouTube/đa nền tảng, bóc phụ đề/ASR chính xác, cắt đoạn trọng tâm và tổng hợp video dài không bị sót ý.' },
        { label: 'M3: Sơ đồ / Knowledge Graph / RAG nhẹ', q: 'Tìm các repo trực quan hóa kiến thức (sơ đồ HTML/SVG đẹp hơn Mermaid), hoặc lập bản đồ tri thức / tìm kiếm RAG cực nhẹ không cần server nặng cho Tab 1 & Tab 9 Super Brain.' },
        { label: 'M4: Cào Web / Social / Vượt chống bot', q: 'Tìm các repo cào dữ liệu web, Reddit, YouTube, biến trang web thành Markdown sạch cho AI hoặc vượt chặn bot tốt hơn các script hiện tại của VAM.' },
        { label: 'M5: Nâng trình Vibe Code / Antigravity', q: 'Tìm các repo bộ Skill, Prompt, quy trình chống AI slop hoặc công cụ giúp Vibe Coder điều phối AI (Gemini/Antigravity/Cursor) viết code ít lỗi và tiết kiệm quota hơn.' },
        { label: 'M6: Tính năng MỚI đột phá cho VAM', q: 'Tìm những repo ngoài vùng phủ sóng (chức năng VAM chưa có) nhưng cực kỳ hữu ích, gọn nhẹ 0 đồng, có thể chôm tư duy/prompt hoặc chạy song song để nâng cấp VAM.' },
        { label: '🔥 Quét toàn kho: Top 8 đáng Thay Máu nhất', q: 'Soi toàn bộ kho repo hiện có so với VAM_DNA, nhặt ra Top 8 repo xuất sắc nhất (ưu tiên đồng thuận 2 nguồn và chạy nhẹ 0 đồng) để Thay Máu hoặc Steal tư duy/prompt vào VAM.' }
      ];

      var DEMO_SAMPLE_REPOS = [
        { repoKey: 'zhouxiaoka/autoclip', sources: ['toprepo'], categoryVi: 'Dựng & xử lý video', language: 'Python', stars: 18600, stars7d: 5200, activityStatus: 'ACTIVE_90D', description: 'Open-source OpusClip alternative — local-first AI clipping & MCP server, zero subscriptions. Tự cắt video dài (khóa học, podcast) thành đoạn trọng tâm, sinh phụ đề và tóm tắt.' },
        { repoKey: 'sol1560/captae', sources: ['toprepo'], categoryVi: 'MCP server & công cụ', language: 'Rust', stars: 1200, stars7d: 583, activityStatus: 'ACTIVE_90D', description: 'Local media downloader and library for Windows/macOS/Linux with browser extension and MCP server for AI assistants.' },
        { repoKey: 'mvanhorn/last30days-skill', sources: ['toprepo', 'phandonggiang'], categoryVi: 'Skill & prompt cho agent', language: 'Python', stars: 77400, stars7d: 4800, activityStatus: 'ACTIVE_90D', description: 'AI agent skill that researches any topic across Reddit, X, YouTube, HN and the web, then synthesizes a grounded summary with citations.', viReviewNote: 'Cực hợp để học cách tổng hợp đa nguồn có trích dẫn chống bịa cho VAM.' },
        { repoKey: 'cathrynlavery/diagram-design', sources: ['toprepo', 'phandonggiang'], categoryVi: 'Ghi chú & quản lý kiến thức', language: 'HTML', stars: 75400, stars7d: 5200, activityStatus: 'ACTIVE_90D', description: 'Editorial diagram design for coding agents. 52 diagram types in self-contained HTML + SVG. No shadows, no Mermaid slop.', viReviewNote: '52 mẫu sơ đồ HTML+SVG thuần siêu nhẹ, ghép thẳng vào web VAM được ngay.' },
        { repoKey: 'graphify-labs/graphify', sources: ['toprepo'], categoryVi: 'RAG, bộ nhớ & tìm kiếm', language: 'Python', stars: 154900, stars7d: 3000, activityStatus: 'ACTIVE_90D', description: 'Turn any codebase, docs, SQL schemas and PDFs into a queryable knowledge graph using local deterministic AST parsing, no vector store.' },
        { repoKey: 'firecrawl/firecrawl', sources: ['toprepo', 'phandonggiang'], categoryVi: 'Tự động hoá & workflow', language: 'TypeScript', stars: 212800, stars7d: 6000, activityStatus: 'ACTIVE_90D', description: 'Knowledge infrastructure for agents: turn entire websites into clean LLM-ready Markdown and structured data.', viReviewNote: 'Chuẩn mực biến web rác thành Markdown sạch cho LLM.' }
      ];

      var state = {
        activeTab3Mode: 'lab', // 'lab' | 'radar'
        allRadar: [],
        filteredRadar: [],
        lastTriageWinners: [],
        sourceFilter: 'ALL',
        tierFilter: 'ALL',
        statusFilter: 'ACTIVE',
        sortMode: 'SMART',
        searchQuery: '',
        page: 1,
        isTriaging: false,
        lastPullMs: 0
      };

      function normalizeRepoKey(raw) {
        var s = String(raw || '').trim();
        if (!s) return '';
        s = s.replace(/\.git$/i, '').replace(/\/+$/, '');
        var m = s.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)/i);
        if (m) return (m[1] + '/' + m[2]).toLowerCase();
        var m2 = s.match(/^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)$/);
        if (m2) return (m2[1] + '/' + m2[2]).toLowerCase();
        return '';
      }

      function classifyCategoryTier(catVi) {
        var c = String(catVi || '').trim().toLowerCase();
        if (!c) return 'OTHER';
        for (var i = 0; i < GREEN_CATEGORIES.length; i++) {
          if (c.indexOf(GREEN_CATEGORIES[i].toLowerCase()) !== -1 || GREEN_CATEGORIES[i].toLowerCase().indexOf(c) !== -1) return 'GREEN';
        }
        for (var j = 0; j < YELLOW_CATEGORIES.length; j++) {
          if (c.indexOf(YELLOW_CATEGORIES[j].toLowerCase()) !== -1 || YELLOW_CATEGORIES[j].toLowerCase().indexOf(c) !== -1) return 'YELLOW';
        }
        if (/video|asr|sub|transcript|rag|knowledge|ghi chú|tài liệu|dịch|workflow|automation|chat|scrap|crawl|pdf|ocr/.test(c)) return 'GREEN';
        if (/agent|skill|prompt|mcp|coding|code|desktop|vibe/.test(c)) return 'YELLOW';
        return 'OTHER';
      }

      function parseSourcesArray(raw) {
        if (Array.isArray(raw)) return raw.filter(Boolean);
        if (!raw) return [];
        try {
          var p = JSON.parse(String(raw));
          return Array.isArray(p) ? p.filter(Boolean) : [String(raw)];
        } catch (e) {
          return String(raw).split(/[,|]+/).map(function (x) { return x.trim(); }).filter(Boolean);
        }
      }

      function loadVamDna() {
        var saved = MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.TAB3_VAM_DNA, '');
        return (saved && saved.trim().length > 40) ? saved : DEFAULT_VAM_DNA;
      }

      function saveVamDna(text) {
        MOD_01_CORE_UTILS.safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.TAB3_VAM_DNA, String(text || '').trim() || DEFAULT_VAM_DNA);
      }

      function normalizeRadarItem(raw) {
        var key = normalizeRepoKey(raw.RepoKey || raw.repoKey || raw.RepoUrl || raw.repoUrl || raw.url || raw.repo || '');
        if (!key) return null;
        var srcs = parseSourcesArray(raw.SourcesJson || raw.sources || raw.source || 'manual');
        var uniqSrc = [];
        srcs.forEach(function (s) {
          var sl = String(s || '').toLowerCase().trim();
          if (sl && uniqSrc.indexOf(sl) === -1) uniqSrc.push(sl);
        });
        var catVi = String(raw.CategoryVi || raw.categoryVi || raw.category || '').trim();
        var tier = String(raw.CategoryTier || raw.categoryTier || '').toUpperCase();
        if (!/^(GREEN|YELLOW|OTHER)$/.test(tier)) tier = classifyCategoryTier(catVi + ' ' + String(raw.Description || raw.description || ''));
        var now = MOD_01_CORE_UTILS.nowIso();

        return {
          RepoKey: key,
          RepoUrl: 'https://github.com/' + key,
          SourcesJson: JSON.stringify(uniqSrc),
          SourceCount: uniqSrc.length,
          CategoryVi: catVi || 'Chưa phân loại',
          CategoryTier: tier,
          Language: String(raw.Language || raw.language || '').trim(),
          Stars: Number(raw.Stars !== undefined ? raw.Stars : (raw.stars || 0)),
          Stars7d: Number(raw.Stars7d !== undefined ? raw.Stars7d : (raw.stars7d || 0)),
          Stars30d: Number(raw.Stars30d !== undefined ? raw.Stars30d : (raw.stars30d || 0)),
          ActivityStatus: String(raw.ActivityStatus || raw.activityStatus || 'ACTIVE_90D'),
          Description: String(raw.Description || raw.description || raw.desc || '').trim().substring(0, 900),
          ViReviewNote: String(raw.ViReviewNote || raw.viReviewNote || '').trim().substring(0, 900),
          MatchedModule: String(raw.MatchedModule || raw.matchedModule || '').trim(),
          LastScore: Number(raw.LastScore !== undefined ? raw.LastScore : (raw.lastScore || 0)),
          TriageVerdict: String(raw.TriageVerdict || raw.triageVerdict || '').trim().toUpperCase(),
          HardwareFlag: String(raw.HardwareFlag || raw.hardwareFlag || '').trim(),
          TriageWhyBetter: String(raw.TriageWhyBetter || raw.triageWhyBetter || '').trim(),
          TriageStealHint: String(raw.TriageStealHint || raw.triageStealHint || '').trim(),
          QueueStatus: String(raw.QueueStatus || raw.queueStatus || 'NEW').toUpperCase(),
          FirstSeenAt: String(raw.FirstSeenAt || raw.firstSeenAt || now),
          UpdatedAt: String(raw.UpdatedAt || raw.updatedAt || now),
          IsDeleted: Boolean(raw.IsDeleted === true || String(raw.IsDeleted).toUpperCase() === 'TRUE')
        };
      }

      /* Delta Merge cuc bo + giu nguyen ket qua AI & trang thai Shortlist da cham */
      function mergeRadarRecordsLocal(incomingRawList, syncToGas) {
        return MOD_02_STORAGE_ADAPTER.getAll('repo_radar_pool', true).then(function (existingRows) {
          var byKey = {};
          (existingRows || []).forEach(function (r) { if (r && r.RepoKey) byKey[r.RepoKey.toLowerCase()] = r; });

          var toSave = [];
          var addedCnt = 0;
          var updatedCnt = 0;
          var consensusHits = 0;

          (incomingRawList || []).forEach(function (raw) {
            var norm = normalizeRadarItem(raw);
            if (!norm) return;
            var prev = byKey[norm.RepoKey];
            if (!prev) {
              byKey[norm.RepoKey] = norm;
              toSave.push(norm);
              addedCnt++;
              if (norm.SourceCount >= 2) consensusHits++;
            } else {
              var mergedSrcs = parseSourcesArray(prev.SourcesJson);
              parseSourcesArray(norm.SourcesJson).forEach(function (s) {
                if (mergedSrcs.indexOf(s) === -1) mergedSrcs.push(s);
              });
              var merged = Object.assign({}, prev, {
                SourcesJson: JSON.stringify(mergedSrcs),
                SourceCount: mergedSrcs.length,
                CategoryVi: (prev.CategoryVi && prev.CategoryVi !== 'Chưa phân loại') ? prev.CategoryVi : norm.CategoryVi,
                CategoryTier: prev.CategoryTier === 'GREEN' ? 'GREEN' : (norm.CategoryTier === 'GREEN' ? 'GREEN' : (prev.CategoryTier || norm.CategoryTier)),
                Language: norm.Language || prev.Language,
                Stars: Math.max(Number(prev.Stars || 0), Number(norm.Stars || 0)),
                Stars7d: Math.max(Number(prev.Stars7d || 0), Number(norm.Stars7d || 0)),
                Stars30d: Math.max(Number(prev.Stars30d || 0), Number(norm.Stars30d || 0)),
                ActivityStatus: norm.ActivityStatus || prev.ActivityStatus,
                Description: (norm.Description && norm.Description.length > String(prev.Description || '').length) ? norm.Description : prev.Description,
                ViReviewNote: norm.ViReviewNote ? (prev.ViReviewNote && prev.ViReviewNote.indexOf(norm.ViReviewNote) === -1 ? (prev.ViReviewNote + ' | ' + norm.ViReviewNote) : norm.ViReviewNote) : prev.ViReviewNote,
                UpdatedAt: MOD_01_CORE_UTILS.nowIso(),
                IsDeleted: false
              });
              byKey[norm.RepoKey] = merged;
              toSave.push(merged);
              updatedCnt++;
              if (merged.SourceCount >= 2) consensusHits++;
            }
          });

          if (toSave.length === 0) return { added: 0, updated: 0, consensus: 0 };

          return MOD_02_STORAGE_ADAPTER.bulkPut('repo_radar_pool', toSave).then(function () {
            if (syncToGas) {
              MOD_02_STORAGE_ADAPTER.callGasBackend({
                action: 'saveRepoRadarBatch',
                repos: toSave
              }).catch(function () {});
            }
            return { added: addedCnt, updated: updatedCnt, consensus: consensusHits };
          });
        });
      }

      /* Tien loc 0d sieu nhanh de chon Top 50-60 ung vien sat nhat voi yeu cau nguoi dung truoc khi goi Gemini */
      function preRankCandidatesForRequest(requestText, preferLightHw, limitN) {
        var qNorm = String(requestText || '').toLowerCase()
          .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        var tokens = qNorm.replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(function (w) { return w.length >= 2; });

        var activePool = state.allRadar.filter(function (r) {
          return r.QueueStatus !== 'IGNORED' && !r.IsDeleted;
        });

        var scored = activePool.map(function (r) {
          var hay = (
            String(r.RepoKey || '') + ' ' +
            String(r.CategoryVi || '') + ' ' +
            String(r.Language || '') + ' ' +
            String(r.Description || '') + ' ' +
            String(r.ViReviewNote || '')
          ).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

          var sc = 0;
          if (Number(r.SourceCount || 1) >= 2) sc += 38;
          if (r.CategoryTier === 'GREEN') sc += 18;
          else if (r.CategoryTier === 'YELLOW') sc += 10;
          if (r.Stars7d >= 1000) sc += 14;
          else if (r.Stars7d >= 200) sc += 8;
          if (r.Stars >= 10000) sc += 10;
          else if (r.Stars >= 1000) sc += 6;
          if (r.QueueStatus === 'SHORTLISTED') sc += 8;

          for (var i = 0; i < tokens.length; i++) {
            if (hay.indexOf(tokens[i]) !== -1) sc += (tokens[i].length >= 4 ? 16 : 7);
          }
          var synMap = [
            [/youtube|\byt\b|video|clip/, /youtube|video|clip|yt-dlp|ffmpeg|subtitle|caption|podcast/],
            [/sub|phu de|boc bang|asr|whisper|giong noi/, /whisper|asr|transcrib|subtitl|caption|speech|voice|audio/],
            [/so do|diagram|mindmap|truc quan|svg/, /diagram|svg|mermaid|chart|canvas|mindmap|graph|visual/],
            [/cao|scrape|crawl|bot|reddit|facebook|social/, /crawl|scrap|browser|playwright|stealth|reddit|firecrawl|markdown/],
            [/vibe|prompt|skill|agent|antigravity|cursor|code/, /skill|prompt|agent|claude|cursor|codex|mcp|harness|design/]
          ];
          for (var s = 0; s < synMap.length; s++) {
            if (synMap[s][0].test(qNorm) && synMap[s][1].test(hay)) sc += 24;
          }
          if (preferLightHw && /\b(cuda|vllm|comfyui|stable-diffusion|tensorrt|80gb|a100|bare-metal|assembly)\b/.test(hay)) {
            sc -= 30;
          }
          return { repo: r, preScore: sc };
        });

        scored.sort(function (a, b) { return b.preScore - a.preScore; });
        return scored.slice(0, limitN || 50).map(function (x) { return x.repo; });
      }

      /* VONG 1: AI LOC PHEU THEO YEU CAU TRUC TIEP + HIEN PHAP VAM_DNA (BATCH 50 REPO/LUOT) */
      function runAiRadarTriage() {
        if (state.isTriaging) return;
        var reqEl = document.getElementById('tab3RadarRequestInput');
        var requestText = String((reqEl && reqEl.value) || '').trim();
        if (!requestText) {
          return MOD_01_CORE_UTILS.AppToast.show('Hãy gõ yêu cầu cụ thể (hoặc bấm 1 Preset M1–M6 ở trên) trước khi lọc!', 'warn');
        }
        if (state.allRadar.length === 0) {
          return MOD_01_CORE_UTILS.AppToast.show('Kho Đãi Vàng đang trống! Bấm "Nạp 6 Mẫu Demo" để thử ngay, hoặc dùng Tampermonkey hút từ TopRepo / PhanDongGiang.', 'warn');
        }

        var preferLight = Boolean(!document.getElementById('chkT3rPreferLight') || document.getElementById('chkT3rPreferLight').checked);
        var deep100 = Boolean(document.getElementById('chkT3rScan100') && document.getElementById('chkT3rScan100').checked);
        var candidates = preRankCandidatesForRequest(requestText, preferLight, deep100 ? 100 : 50);

        var stEl = document.getElementById('tab3RadarTriageStatus');
        var btn = document.getElementById('btnTab3RadarRunAi');
        var outBox = document.getElementById('tab3RadarTriageResults');
        state.isTriaging = true;
        if (btn) { btn.disabled = true; btn.textContent = 'Đang đãi vàng bằng Gemini AI...'; }
        if (stEl) stEl.textContent = 'Đang đối chiếu ' + candidates.length + '/' + state.allRadar.length + ' ứng viên sáng giá nhất với VAM_DNA & yêu cầu của bạn...';
        if (outBox) outBox.style.display = 'none';

        var vamDna = loadVamDna();
        var batches = [];
        for (var i = 0; i < candidates.length; i += 50) {
          batches.push(candidates.slice(i, i + 50));
        }

        var allWinners = [];
        var bIdx = 0;

        function nextBatch() {
          if (bIdx >= batches.length) {
            state.isTriaging = false;
            if (btn) { btn.disabled = false; btn.textContent = '⚡ AI Đãi Vàng Theo Yêu Cầu'; }

            allWinners.sort(function (a, b) { return Number(b.score || 0) - Number(a.score || 0); });
            state.lastTriageWinners = allWinners.slice(0, 12);

            var byKey = {};
            state.allRadar.forEach(function (r) { byKey[r.RepoKey] = r; });
            var toUpdate = [];
            state.lastTriageWinners.forEach(function (w) {
              var rk = normalizeRepoKey(w.repoKey || w.repo || '');
              var rec = byKey[rk];
              if (!rec) return;
              rec.LastScore = Math.max(1, Math.min(5, Number(w.score || 4)));
              rec.MatchedModule = String(w.targetModule || 'M6').substring(0, 24);
              rec.TriageVerdict = String(w.verdict || 'STEAL').toUpperCase();
              rec.HardwareFlag = String(w.hardwareReality || '').substring(0, 120);
              rec.TriageWhyBetter = String(w.whyBetterThanVam || '').substring(0, 500);
              rec.TriageStealHint = String(w.stealHint || '').substring(0, 320);
              rec.UpdatedAt = MOD_01_CORE_UTILS.nowIso();
              toUpdate.push(rec);
            });

            var saveJob = toUpdate.length > 0 ? MOD_02_STORAGE_ADAPTER.bulkPut('repo_radar_pool', toUpdate) : Promise.resolve();
            return saveJob.then(function () {
              if (stEl) {
                stEl.textContent = state.lastTriageWinners.length > 0
                  ? ('✓ Đã lọc ra Top ' + state.lastTriageWinners.length + ' Repo chuyên gia khớp nhất từ ' + candidates.length + ' ứng viên! Xem bảng đề xuất ngay bên dưới.')
                  : 'Không có repo nào trong kho hiện tại đạt chuẩn >= 4/5 cho yêu cầu này (hãy hút thêm danh mục tương ứng từ TopRepo / PhanDongGiang).';
              }
              renderTriageWinnersBox();
              return reload();
            });
          }

          var chunk = batches[bIdx++];
          if (stEl) stEl.textContent = 'Đang chạy lô AI ' + bIdx + '/' + batches.length + ' (' + chunk.length + ' repo)...';

          var compactList = chunk.map(function (r, idx) {
            var srcs = parseSourcesArray(r.SourcesJson).join('+');
            return (idx + 1) + '. ' + r.RepoKey +
              ' | Src:' + srcs + (r.SourceCount >= 2 ? ' [2-NGUỒN]' : '') +
              ' | Cat:' + r.CategoryVi +
              ' | Lang:' + (r.Language || '?') +
              ' | ★' + r.Stars + (r.Stars7d ? (' (+' + r.Stars7d + '/7d)') : '') +
              ' | Desc: ' + String(r.Description || '').substring(0, 220) +
              (r.ViReviewNote ? (' | NoteVN: ' + String(r.ViReviewNote).substring(0, 120)) : '');
          }).join('\n');

          var prompt = [
            'Bạn là Principal Software Architect đang kiểm toán kho GitHub Repo để tìm phương án THAY MÁU hoặc STEAL tư duy/prompt/thuật toán chuyên gia cho ứng dụng VAM Studio (của 1 Vibe Coder không chuyên lập trình).',
            '',
            '=== HIẾN PHÁP VAM STUDIO ===',
            vamDna,
            '',
            '=== YÊU CẦU TRỰC TIẾP CỦA NGƯỜI DÙNG ===',
            requestText,
            '',
            '=== QUY TẮC LỌC NGHIÊM NGẶT ===',
            '- Chỉ chọn các repo THỰC SỰ giải quyết trúng yêu cầu trên và đạt điểm 4 hoặc 5 trên thang 5 (tối đa 8 repo xuất sắc nhất trong lô này).',
            preferLight ? '- Loại ngay các repo đòi GPU NVIDIA khủng / Docker nặng trừ khi có thể STEAL riêng thuật toán/prompt chạy nhẹ 0 đồng trên VAM.' : '- Ghi rõ yêu cầu phần cứng thực tế để người dùng tự cân nhắc.',
            '- Loại các repo chỉ là list link tổng hợp, game, crypto, hoặc quá chung chung.',
            '- Mỗi repo chốt ĐÚNG 1 chiến lược verdict: "REPLACE" (thay luôn lõi cũ), "STEAL" (chôm prompt/tư duy/thuật toán về viết lại cho VAM), hoặc "SIDECAR" (chạy song song như công cụ phụ trợ nhẹ).',
            '',
            'CHỈ TRẢ VỀ MẢNG JSON HỢP LỆ (không bọc giải thích thừa):',
            '[{"repoKey":"owner/repo","score":5,"targetModule":"M1..M6 (ghi tên ngắn)","verdict":"REPLACE|STEAL|SIDECAR","hardwareReality":"Nhẹ 0đ OK | Cần rút ruột HTML/GAS | ⚠ Nặng GPU/Docker","whyBetterThanVam":"Chỉ cụ thể repo này làm tốt hơn VAM hiện tại ở điểm nào (tiếng Việt thuần sạch)","stealHint":"1 câu chỉ rõ thứ đáng chôm nhất (file prompt / thuật toán / cấu trúc UI)"}]',
            '',
            '=== DANH SÁCH REPO CẦN ĐÃI VÀNG (' + chunk.length + ' REPO) ===',
            compactList
          ].join('\n');

          return MOD_03_AI_ADAPTER.callAI({
            tier: 'SMART',
            jsonMode: true,
            maxTokens: 2600,
            prompt: prompt
          }).then(function (aiRes) {
            var parsed = MOD_03_AI_ADAPTER.parseAiJsonSafe(aiRes.text);
            var arr = Array.isArray(parsed) ? parsed : (parsed && Array.isArray(parsed.winners) ? parsed.winners : (parsed && Array.isArray(parsed.repos) ? parsed.repos : []));
            arr.forEach(function (item) {
              if (item && (item.repoKey || item.repo) && Number(item.score || 0) >= 3) {
                allWinners.push(item);
              }
            });
            return nextBatch();
          }).catch(function (err) {
            state.isTriaging = false;
            if (btn) { btn.disabled = false; btn.textContent = '⚡ AI Đãi Vàng Theo Yêu Cầu'; }
            if (stEl) stEl.textContent = 'Lỗi gọi AI Đãi Vàng: ' + err.message + ' (kiểm tra dàn Gemini Key trong Phòng Máy ⚙️).';
            MOD_01_CORE_UTILS.AppToast.show('Lỗi AI Đãi Vàng: ' + err.message, 'err');
          });
        }

        nextBatch();
      }

      function renderTriageWinnersBox() {
        var box = document.getElementById('tab3RadarTriageResults');
        if (!box) return;
        if (!state.lastTriageWinners || state.lastTriageWinners.length === 0) {
          box.style.display = 'none';
          return;
        }
        box.style.display = 'block';
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        var byKey = {};
        state.allRadar.forEach(function (r) { byKey[r.RepoKey] = r; });

        var rowsHtml = state.lastTriageWinners.map(function (w, idx) {
          var rk = normalizeRepoKey(w.repoKey || w.repo || '');
          var rec = byKey[rk] || {};
          var vUpper = String(w.verdict || 'STEAL').toUpperCase();
          var vBadgeCls = vUpper === 'REPLACE' ? 'badge-red' : (vUpper === 'STEAL' ? 'badge-green' : 'badge-blue');
          var isShort = rec.QueueStatus === 'SHORTLISTED';
          return '<tr>' +
            '<td><strong>#' + (idx + 1) + '</strong> <span class="badge badge-amber">' + Number(w.score || 4) + '/5★</span></td>' +
            '<td>' +
              '<a href="https://github.com/' + esc(rk) + '" target="_blank" rel="noopener" style="font-weight:800;color:var(--primary);text-decoration:none;">' + esc(rk) + ' ↗</a>' +
              (rec.SourceCount >= 2 ? ' <span class="t3r-consensus-pill">★★ 2 Nguồn</span>' : '') +
              '<div class="muted" style="font-size:11px;">★ ' + Number(rec.Stars || 0).toLocaleString() + (rec.Language ? (' | ' + esc(rec.Language)) : '') + '</div>' +
            '</td>' +
            '<td><span class="badge badge-blue">' + esc(w.targetModule || 'M6') + '</span><br><span class="badge ' + vBadgeCls + '" style="margin-top:3px;">' + esc(vUpper) + '</span></td>' +
            '<td style="font-size:12px;line-height:1.45;">' +
              '<div>' + esc(w.whyBetterThanVam || '') + '</div>' +
              (w.stealHint ? ('<div style="margin-top:4px;color:#047857;font-weight:700;">💡 Đáng chôm nhất: ' + esc(w.stealHint) + '</div>') : '') +
            '</td>' +
            '<td style="font-size:11.5px;">' + esc(w.hardwareReality || 'Chưa rõ') + '</td>' +
            '<td style="white-space:nowrap;">' +
              '<div style="display:flex;flex-direction:column;gap:4px;">' +
                '<button type="button" class="btn btn-primary" data-t3r-surgery="' + esc(rk) + '" style="background:#7c3aed;border-color:#7c3aed;padding:4px 8px;font-size:11px;font-weight:700;">🩺 Mổ 2 Nhịp</button>' +
                '<button type="button" class="btn" data-t3r-send-lab="' + esc(rk) + '" style="padding:4px 8px;font-size:11px;">🔬 Phòng Mổ</button>' +
                '<button type="button" class="btn ' + (isShort ? 'btn-green' : '') + '" data-t3r-shortlist="' + esc(rk) + '" style="padding:4px 8px;font-size:11px;">' + (isShort ? '✓ Shortlist' : '⭐ Shortlist') + '</button>' +
              '</div>' +
            '</td>' +
          '</tr>';
        }).join('');

        box.innerHTML =
          '<div class="card" style="border:2px solid #7c3aed;background:#faf5ff;margin-bottom:12px;">' +
            '<div class="card-header" style="margin-bottom:8px;">' +
              '<div><h3 class="card-title" style="color:#5b21b6;">🏆 TOP ' + state.lastTriageWinners.length + ' REPO CHUYÊN GIA KHỚP NHẤT VỚI YÊU CẦU</h3>' +
              '<span class="muted">Đã chấm theo VAM_DNA — bấm <strong>⭐ Shortlist</strong> để giữ vào Hàng Đợi Thay Máu (Phase 3) hoặc <strong>🔬 Mổ Tab 3</strong> ngay!</span></div>' +
              '<button type="button" class="btn" id="btnT3rCloseTriageBox" style="padding:4px 9px;font-size:11px;">Thu gọn</button>' +
            '</div>' +
            '<div style="overflow-x:auto;background:#fff;border-radius:8px;border:1px solid #d8b4fe;">' +
              '<table class="t3-compare-table" style="min-width:740px;">' +
                '<thead><tr><th>Điểm</th><th>GitHub Repo</th><th>Module / Hướng</th><th>Tốt hơn VAM ở điểm nào &amp; Thứ đáng chôm</th><th>Phần cứng</th><th>Hành động</th></tr></thead>' +
                '<tbody>' + rowsHtml + '</tbody>' +
              '</table>' +
            '</div>' +
          '</div>';

        var bCls = document.getElementById('btnT3rCloseTriageBox');
        if (bCls) bCls.onclick = function () { box.style.display = 'none'; };
        bindActionButtonsInContainer(box);
      }

      function bindActionButtonsInContainer(container) {
        if (!container) return;
        var surgBtns = container.querySelectorAll('[data-t3r-surgery]');
        for (var si = 0; si < surgBtns.length; si++) {
          surgBtns[si].onclick = function () {
            var rk = this.getAttribute('data-t3r-surgery');
            var reqTxt = String((document.getElementById('tab3RadarRequestInput') && document.getElementById('tab3RadarRequestInput').value) || '').trim();
            var rec = state.allRadar.find(function (x) { return x.RepoKey === rk; });
            if (typeof MOD_18_SURGERY_LAB !== 'undefined' && MOD_18_SURGERY_LAB.openRepoForSurgery) {
              MOD_18_SURGERY_LAB.openRepoForSurgery(rk, reqTxt || (rec && rec.TriageWhyBetter) || '', (rec && rec.MatchedModule) || '');
            }
          };
        }
        var labBtns = container.querySelectorAll('[data-t3r-send-lab]');
        for (var i = 0; i < labBtns.length; i++) {
          labBtns[i].onclick = function () {
            var rk = this.getAttribute('data-t3r-send-lab');
            var reqTxt = String((document.getElementById('tab3RadarRequestInput') && document.getElementById('tab3RadarRequestInput').value) || '').trim();
            var rec = state.allRadar.find(function (x) { return x.RepoKey === rk; });
            var goalInp = document.getElementById('repoGoalInput');
            if (goalInp) {
              goalInp.value = reqTxt || (rec && rec.TriageWhyBetter) || ('So sánh & chôm tư duy/prompt/logic đỉnh nhất của ' + rk + ' để nâng cấp VAM Studio');
            }
            switchTab3Mode('lab');
            MOD_01_CORE_UTILS.EventBus.emit('SEND_REPO_TO_LAB', { repoText: 'https://github.com/' + rk });
          };
        }

        var slBtns = container.querySelectorAll('[data-t3r-shortlist]');
        for (var j = 0; j < slBtns.length; j++) {
          slBtns[j].onclick = function () {
            var rk = this.getAttribute('data-t3r-shortlist');
            var rec = state.allRadar.find(function (x) { return x.RepoKey === rk; });
            if (!rec) return;
            rec.QueueStatus = (rec.QueueStatus === 'SHORTLISTED') ? 'NEW' : 'SHORTLISTED';
            rec.UpdatedAt = MOD_01_CORE_UTILS.nowIso();
            MOD_02_STORAGE_ADAPTER.put('repo_radar_pool', rec).then(function () {
              MOD_01_CORE_UTILS.AppToast.show(rec.QueueStatus === 'SHORTLISTED' ? ('⭐ Đã chốt "' + rk + '" vào Hàng Đợi Thay Máu (Shortlist)!') : ('Đã gỡ "' + rk + '" khỏi Shortlist.'), 'ok');
              renderTriageWinnersBox();
              reload();
            });
          };
        }

        var igBtns = container.querySelectorAll('[data-t3r-ignore]');
        for (var k = 0; k < igBtns.length; k++) {
          igBtns[k].onclick = function () {
            var rk = this.getAttribute('data-t3r-ignore');
            var rec = state.allRadar.find(function (x) { return x.RepoKey === rk; });
            if (!rec) return;
            rec.QueueStatus = (rec.QueueStatus === 'IGNORED') ? 'NEW' : 'IGNORED';
            rec.UpdatedAt = MOD_01_CORE_UTILS.nowIso();
            MOD_02_STORAGE_ADAPTER.put('repo_radar_pool', rec).then(function () {
              MOD_01_CORE_UTILS.AppToast.show(rec.QueueStatus === 'IGNORED' ? ('Đã ẩn "' + rk + '" vào mục Bỏ qua.') : ('Đã khôi phục "' + rk + '".'), 'info');
              reload();
            });
          };
        }
      }

      /* Dong bo tu Sheet 9_Repo_Radar_Pool ve IndexedDB */
      function pullFromSheets(silent) {
        var now = Date.now();
        if (silent && (now - state.lastPullMs < 15000)) return Promise.resolve();
        state.lastPullMs = now;
        var btn = document.getElementById('btnTab3RadarPull');
        if (!silent && btn) { btn.disabled = true; btn.textContent = 'Đang kéo...'; }

        return MOD_02_STORAGE_ADAPTER.callGasBackend({ action: 'pullRepoRadarPool' }).then(function (res) {
          if (!silent && btn) { btn.disabled = false; btn.textContent = '🔄 Đồng Bộ Sheets'; }
          if (!res || !res.ok) {
            if (!silent) MOD_01_CORE_UTILS.AppToast.show((res && res.error) || 'Cần cập nhật Code.gs & GAS_Repo_AppLab.gs V4.4.0.', 'warn');
            return;
          }
          var rows = Array.isArray(res.records) ? res.records : [];
          if (rows.length === 0) {
            if (!silent) MOD_01_CORE_UTILS.AppToast.show('Sheet 9_Repo_Radar_Pool chưa có repo nào (hãy chạy Tampermonkey Repo Radar trên TopRepo hoặc PhanDongGiang!).', 'info');
            return reload();
          }
          return mergeRadarRecordsLocal(rows, false).then(function (st) {
            if (!silent) {
              MOD_01_CORE_UTILS.AppToast.show('Đã đồng bộ ' + rows.length + ' Repo từ Sheets (+' + st.added + ' mới | ' + st.updated + ' cập nhật | ' + st.consensus + ' đồng thuận 2 nguồn)!', 'ok');
            }
            return reload();
          });
        }).catch(function (err) {
          if (!silent && btn) { btn.disabled = false; btn.textContent = '🔄 Đồng Bộ Sheets'; }
          if (!silent) MOD_01_CORE_UTILS.AppToast.show('Lỗi kéo Repo Radar: ' + err.message, 'err');
        });
      }

      function openManualImportModal() {
        MOD_01_CORE_UTILS.AppModal.open({
          title: 'Nạp Repo Vào Kho Đãi Vàng (JSON từ Tampermonkey hoặc Link GitHub)',
          bodyHtml:
            '<p class="muted" style="margin-top:0;">Dán đoạn <strong>JSON</strong> vừa bấm Copy từ Tampermonkey Repo Radar (trên <code>toprepo.cuongit.net</code> / <code>phandonggiang.com</code>), HOẶC dán trực tiếp danh sách link GitHub (mỗi dòng 1 link, có thể kèm <code>https://github.com/owner/repo | mô tả tiếng Việt</code>):</p>' +
            '<div class="field-row"><label class="field-label">Nguồn mặc định (nếu dán link lẻ):</label>' +
              '<select id="t3rImpSourceSel" class="select-input"><option value="phandonggiang">phandonggiang.com/kho-repo</option><option value="toprepo">toprepo.cuongit.net/vi</option><option value="manual">Tự sưu tầm</option></select></div>' +
            '<textarea id="t3rManualImportArea" class="text-area" rows="9" placeholder="Dán JSON từ Tampermonkey Repo Radar hoặc mỗi dòng 1 link GitHub..."></textarea>',
          buttons: [
            { label: 'Hủy', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } },
            {
              label: 'Nạp & Hợp Nhất (Delta Sync)',
              cls: 'btn btn-green',
              onClick: function () {
                var raw = String((document.getElementById('t3rManualImportArea').value || '')).trim();
                var defSrc = (document.getElementById('t3rImpSourceSel') && document.getElementById('t3rImpSourceSel').value) || 'manual';
                if (!raw) return MOD_01_CORE_UTILS.AppToast.show('Chưa dán dữ liệu nào!', 'warn');

                var parsedList = [];
                if (raw.charAt(0) === '{' || raw.charAt(0) === '[') {
                  try {
                    var j = JSON.parse(raw);
                    var arr = Array.isArray(j) ? j : (Array.isArray(j.repos) ? j.repos : [j]);
                    parsedList = arr.map(function (it) {
                      if (!it.sources && !it.source && j && j.source) it.source = j.source;
                      return it;
                    });
                  } catch (e) {}
                }
                if (parsedList.length === 0) {
                  var lines = raw.split(/\r?\n/);
                  lines.forEach(function (ln) {
                    var rk = normalizeRepoKey(ln);
                    if (!rk) return;
                    var note = '';
                    if (ln.indexOf('|') !== -1) note = ln.split('|').slice(1).join('|').trim();
                    parsedList.push({
                      repoKey: rk,
                      sources: [defSrc],
                      description: note,
                      viReviewNote: defSrc === 'phandonggiang' ? note : ''
                    });
                  });
                }

                if (parsedList.length === 0) {
                  return MOD_01_CORE_UTILS.AppToast.show('Không nhận diện được GitHub repo hợp lệ nào trong nội dung dán!', 'warn');
                }
                mergeRadarRecordsLocal(parsedList, true).then(function (st) {
                  MOD_01_CORE_UTILS.AppModal.close();
                  MOD_01_CORE_UTILS.AppToast.show('Đã nạp +' + st.added + ' repo mới, cập nhật ' + st.updated + ' repo (' + st.consensus + ' đồng thuận 2 nguồn)!', 'ok');
                  reload();
                  MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
                });
              }
            }
          ]
        });
      }

      function openVamDnaModal() {
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        MOD_01_CORE_UTILS.AppModal.open({
          title: '📜 Hiến Pháp VAM_DNA — Hồ Sơ Kiến Trúc Để AI Lọc Repo Chuẩn 100%',
          bodyHtml:
            '<p class="muted" style="margin-top:0;">Bản mô tả này tự động được kẹp vào mọi lệnh <strong>AI Đãi Vàng</strong> để Gemini biết chính xác VAM đang có những Tab/Module nào và cấm đề xuất các repo GPU/Docker viển vông.</p>' +
            '<textarea id="t3rVamDnaEditor" class="text-area" rows="13" style="font-family:var(--font-mono);font-size:12px;">' + esc(loadVamDna()) + '</textarea>',
          buttons: [
            {
              label: 'Khôi Phục Mặc Định',
              cls: 'btn',
              onClick: function () {
                var ed = document.getElementById('t3rVamDnaEditor');
                if (ed) ed.value = DEFAULT_VAM_DNA;
              }
            },
            { label: 'Đóng', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } },
            {
              label: 'Lưu Hiến Pháp VAM_DNA',
              cls: 'btn btn-green',
              onClick: function () {
                var val = (document.getElementById('t3rVamDnaEditor').value || '').trim();
                saveVamDna(val);
                MOD_02_STORAGE_ADAPTER.callGasBackend({ action: 'saveVamDnaToDrive', content: val }).catch(function () {});
                MOD_01_CORE_UTILS.AppModal.close();
                MOD_01_CORE_UTILS.AppToast.show('Đã lưu Hiến Pháp VAM_DNA (cục bộ + đồng bộ Drive 0I/01_VAM_DNA)!', 'ok');
              }
            }
          ]
        });
      }

      function switchTab3Mode(mode) {
        state.activeTab3Mode = (mode === 'radar' || mode === 'surgery') ? mode : 'lab';
        var pLab = document.getElementById('tab3PaneLab');
        var pRad = document.getElementById('tab3PaneRadar');
        var pSur = document.getElementById('tab3PaneSurgery');
        var bLab = document.getElementById('btnTab3ModeLab');
        var bRad = document.getElementById('btnTab3ModeRadar');
        var bSur = document.getElementById('btnTab3ModeSurgery');
        if (pLab) pLab.style.display = state.activeTab3Mode === 'lab' ? 'block' : 'none';
        if (pRad) pRad.style.display = state.activeTab3Mode === 'radar' ? 'block' : 'none';
        if (pSur) pSur.style.display = state.activeTab3Mode === 'surgery' ? 'block' : 'none';
        if (bLab) bLab.classList.toggle('active', state.activeTab3Mode === 'lab');
        if (bRad) bRad.classList.toggle('active', state.activeTab3Mode === 'radar');
        if (bSur) bSur.classList.toggle('active', state.activeTab3Mode === 'surgery');
        if (state.activeTab3Mode === 'radar') render();
        if (state.activeTab3Mode === 'surgery' && typeof MOD_18_SURGERY_LAB !== 'undefined' && MOD_18_SURGERY_LAB.reload) MOD_18_SURGERY_LAB.reload();
      }

      function reload() {
        return MOD_02_STORAGE_ADAPTER.getAll('repo_radar_pool', false).then(function (rows) {
          state.allRadar = (rows || []).map(function (r) {
            return Object.assign({}, r, {
              SourceCount: Number(r.SourceCount || parseSourcesArray(r.SourcesJson).length || 1),
              Stars: Number(r.Stars || 0),
              Stars7d: Number(r.Stars7d || 0),
              LastScore: Number(r.LastScore || 0)
            });
          });
          render();
        });
      }

      function setSearch(q) {
        state.searchQuery = String(q || '').trim().toLowerCase();
        state.page = 1;
        if (state.activeTab3Mode === 'radar') render();
      }

      function render() {
        var setT = function (id, v) { var el = document.getElementById(id); if (el) el.textContent = String(v); };
        var activeAll = state.allRadar.filter(function (r) { return r.QueueStatus !== 'IGNORED'; });
        var consensusCnt = activeAll.filter(function (r) { return r.SourceCount >= 2; }).length;
        var greenCnt = activeAll.filter(function (r) { return r.CategoryTier === 'GREEN'; }).length;
        var shortCnt = activeAll.filter(function (r) { return r.QueueStatus === 'SHORTLISTED'; }).length;
        var scoredCnt = activeAll.filter(function (r) { return r.LastScore >= 4; }).length;

        setT('tab3RadarTabCount', activeAll.length);
        setT('t3rStatTotal', activeAll.length);
        setT('t3rStatConsensus', consensusCnt);
        setT('t3rStatGreen', greenCnt);
        setT('t3rStatShortlist', shortCnt);
        setT('t3rStatAiScored', scoredCnt);

        var presetBox = document.getElementById('tab3RadarPresetChips');
        if (presetBox && !presetBox.getAttribute('data-built')) {
          presetBox.setAttribute('data-built', '1');
          presetBox.innerHTML = REQUEST_PRESETS.map(function (pr, idx) {
            return '<button type="button" class="t8-preset-chip" data-t3r-pre="' + idx + '">' + MOD_01_CORE_UTILS.escapeHtmlSafe(pr.label) + '</button>';
          }).join('');
          var pBtns = presetBox.querySelectorAll('[data-t3r-pre]');
          for (var p = 0; p < pBtns.length; p++) {
            pBtns[p].onclick = function () {
              var obj = REQUEST_PRESETS[Number(this.getAttribute('data-t3r-pre'))];
              var inp = document.getElementById('tab3RadarRequestInput');
              if (obj && inp) {
                inp.value = obj.q;
                inp.focus();
              }
            };
          }
        }

        state.filteredRadar = state.allRadar.filter(function (r) {
          var srcs = parseSourcesArray(r.SourcesJson);
          if (state.statusFilter === 'ACTIVE' && r.QueueStatus === 'IGNORED') return false;
          if (state.statusFilter === 'SHORTLISTED' && r.QueueStatus !== 'SHORTLISTED') return false;
          if (state.statusFilter === 'AI_SCORED' && Number(r.LastScore || 0) < 4) return false;
          if (state.statusFilter === 'IGNORED' && r.QueueStatus !== 'IGNORED') return false;

          if (state.sourceFilter === 'CONSENSUS_2' && r.SourceCount < 2) return false;
          if (state.sourceFilter === 'toprepo' && srcs.indexOf('toprepo') === -1) return false;
          if (state.sourceFilter === 'phandonggiang' && srcs.indexOf('phandonggiang') === -1) return false;

          if (state.tierFilter !== 'ALL' && r.CategoryTier !== state.tierFilter) return false;

          if (state.searchQuery) {
            var hay = (r.RepoKey + ' ' + r.CategoryVi + ' ' + r.Language + ' ' + r.Description + ' ' + r.ViReviewNote + ' ' + r.MatchedModule + ' ' + r.TriageWhyBetter).toLowerCase();
            if (hay.indexOf(state.searchQuery) === -1) return false;
          }
          return true;
        });

        state.filteredRadar.sort(function (a, b) {
          if (state.sortMode === 'AI_SCORE') {
            if (b.LastScore !== a.LastScore) return b.LastScore - a.LastScore;
            if (b.SourceCount !== a.SourceCount) return b.SourceCount - a.SourceCount;
            return b.Stars7d - a.Stars7d;
          }
          if (state.sortMode === 'CONSENSUS') {
            if (b.SourceCount !== a.SourceCount) return b.SourceCount - a.SourceCount;
            return b.Stars7d - a.Stars7d;
          }
          if (state.sortMode === 'STARS_7D') return b.Stars7d - a.Stars7d;
          if (state.sortMode === 'STARS') return b.Stars - a.Stars;
          var aRank = (a.QueueStatus === 'SHORTLISTED' ? 1000 : 0) + (a.LastScore * 120) + (a.SourceCount >= 2 ? 250 : 0) + (a.CategoryTier === 'GREEN' ? 80 : 0) + Math.min(200, Math.round(a.Stars7d / 30));
          var bRank = (b.QueueStatus === 'SHORTLISTED' ? 1000 : 0) + (b.LastScore * 120) + (b.SourceCount >= 2 ? 250 : 0) + (b.CategoryTier === 'GREEN' ? 80 : 0) + Math.min(200, Math.round(b.Stars7d / 30));
          return bRank - aRank;
        });

        var totalPages = Math.max(1, Math.ceil(state.filteredRadar.length / MOD_00_CONFIG.PAGE_SIZE));
        if (state.page > totalPages) state.page = totalPages;
        setT('t3rListCountLbl', state.filteredRadar.length);
        setT('t3rPageInfo', 'Trang ' + state.page + '/' + totalPages);
        var bPrev = document.getElementById('btnT3rPrev');
        var bNext = document.getElementById('btnT3rNext');
        if (bPrev) bPrev.disabled = state.page <= 1;
        if (bNext) bNext.disabled = state.page >= totalPages;

        var listBox = document.getElementById('tab3RadarListContainer');
        if (!listBox) return;

        if (state.filteredRadar.length === 0) {
          listBox.innerHTML =
            '<div class="state-box">' +
              '<h4>Kho Đãi Vàng (TopRepo &amp; PhanDongGiang) sẵn sàng!</h4>' +
              '<p>Cài script <strong>Tampermonkey_Repo_Radar_V1_0_0.user.js</strong> để bấm 1 nút hút thẳng từ <code>toprepo.cuongit.net/vi</code> và <code>phandonggiang.com/kho-repo</code> về đây — hoặc bấm <strong>Nạp 6 Mẫu Demo</strong> để test bộ lọc AI ngay lập tức!</p>' +
              '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">' +
                '<button type="button" class="btn btn-primary" id="btnT3rEmptySeed">Nạp 6 Mẫu Demo (Thử Ngay)</button>' +
                '<button type="button" class="btn btn-green" id="btnT3rEmptyPaste">📥 Dán JSON / Link Thủ Công</button>' +
              '</div>' +
            '</div>';
          var bS = document.getElementById('btnT3rEmptySeed');
          if (bS) bS.onclick = seedDemoRepos;
          var bP = document.getElementById('btnT3rEmptyPaste');
          if (bP) bP.onclick = openManualImportModal;
          return;
        }

        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        var start = (state.page - 1) * MOD_00_CONFIG.PAGE_SIZE;
        var pageItems = state.filteredRadar.slice(start, start + MOD_00_CONFIG.PAGE_SIZE);

        listBox.innerHTML = '<div class="t3r-grid">' + pageItems.map(function (r) {
          var srcs = parseSourcesArray(r.SourcesJson);
          var isCon = r.SourceCount >= 2;
          var isShort = r.QueueStatus === 'SHORTLISTED';
          var tierBadge = r.CategoryTier === 'GREEN'
            ? '<span class="badge badge-green">🟢 Nhóm Xanh</span>'
            : (r.CategoryTier === 'YELLOW' ? '<span class="badge badge-amber">🟡 Vibe Code</span>' : '<span class="badge">Khác</span>');
          var verdictBadge = r.TriageVerdict
            ? '<span class="badge ' + (r.TriageVerdict === 'REPLACE' ? 'badge-red' : (r.TriageVerdict === 'STEAL' ? 'badge-green' : 'badge-blue')) + '">' + esc(r.TriageVerdict) + ' (' + r.LastScore + '/5★)</span>'
            : '';

          return '<div class="t3r-card ' + (isCon ? 'is-consensus ' : '') + (isShort ? 'is-shortlisted' : '') + '">' +
            '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:6px;flex-wrap:wrap;">' +
              '<a href="' + esc(r.RepoUrl) + '" target="_blank" rel="noopener" style="font-weight:800;font-size:13.5px;color:var(--primary);text-decoration:none;word-break:break-all;">' + esc(r.RepoKey) + ' ↗</a>' +
              '<div style="display:flex;gap:4px;flex-wrap:wrap;">' +
                (isCon ? '<span class="t3r-consensus-pill">★★ ĐỒNG THUẬN 2 NGUỒN</span>' : srcs.map(function (s) { return '<span class="badge">' + esc(s) + '</span>'; }).join(' ')) +
              '</div>' +
            '</div>' +
            '<div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;font-size:11px;margin:5px 0;">' +
              tierBadge +
              '<span class="badge badge-blue">' + esc(r.CategoryVi || 'Chưa phân loại') + '</span>' +
              (r.Language ? '<span class="badge">' + esc(r.Language) + '</span>' : '') +
              '<span class="badge">★ ' + Number(r.Stars || 0).toLocaleString() + (r.Stars7d > 0 ? (' <strong style="color:#059669;">(+' + Number(r.Stars7d).toLocaleString() + '/7d)</strong>') : '') + '</span>' +
              (r.MatchedModule ? '<span class="badge badge-blue">' + esc(r.MatchedModule) + '</span>' : '') +
              verdictBadge +
            '</div>' +
            '<div style="font-size:12.5px;color:var(--text-main);line-height:1.45;">' + esc(r.Description || '(Chưa có mô tả)') + '</div>' +
            (r.ViReviewNote ? '<div class="t3r-note-vn"><strong>Ghi chú VN:</strong> ' + esc(r.ViReviewNote) + '</div>' : '') +
            (r.TriageWhyBetter ? '<div class="t3r-ai-verdict"><strong>AI Đối chiếu VAM:</strong> ' + esc(r.TriageWhyBetter) + (r.HardwareFlag ? (' <span class="badge">' + esc(r.HardwareFlag) + '</span>') : '') + '</div>' : '') +
            '<div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:auto;padding-top:7px;">' +
              '<button type="button" class="btn btn-primary" data-t3r-surgery="' + esc(r.RepoKey) + '" style="background:#7c3aed;border-color:#7c3aed;padding:4px 9px;font-size:11.5px;flex:1;justify-content:center;font-weight:700;">🩺 Mổ 2 Nhịp</button>' +
              '<button type="button" class="btn" data-t3r-send-lab="' + esc(r.RepoKey) + '" style="padding:4px 8px;font-size:11px;" title="Đẩy sang Phòng Mổ cơ bản">🔬</button>' +
              '<button type="button" class="btn ' + (isShort ? 'btn-green' : '') + '" data-t3r-shortlist="' + esc(r.RepoKey) + '" style="padding:4px 9px;font-size:11.5px;">' + (isShort ? '✓ Đã Chốt' : '⭐ Shortlist') + '</button>' +
              '<button type="button" class="btn" data-t3r-ignore="' + esc(r.RepoKey) + '" style="padding:4px 8px;font-size:11px;color:var(--text-sub);" title="Ẩn / Khôi phục">' + (r.QueueStatus === 'IGNORED' ? '↺ Khôi phục' : '✕ Ẩn') + '</button>' +
            '</div>' +
          '</div>';
        }).join('') + '</div>';

        bindActionButtonsInContainer(listBox);
      }

      function seedDemoRepos() {
        mergeRadarRecordsLocal(DEMO_SAMPLE_REPOS, false).then(function (st) {
          MOD_01_CORE_UTILS.AppToast.show('Đã nạp ' + DEMO_SAMPLE_REPOS.length + ' Repo mẫu (gồm ' + st.consensus + ' repo Đồng thuận 2 nguồn)! Hãy bấm 1 Preset M1–M6 rồi bấm "⚡ AI Đãi Vàng" để thử ngay!', 'ok');
          reload();
        });
      }

      function bindControls() {
        var bLab = document.getElementById('btnTab3ModeLab');
        var bRad = document.getElementById('btnTab3ModeRadar');
        var bSur = document.getElementById('btnTab3ModeSurgery');
        if (bLab) bLab.onclick = function () { switchTab3Mode('lab'); };
        if (bRad) bRad.onclick = function () { switchTab3Mode('radar'); };
        if (bSur) bSur.onclick = function () { switchTab3Mode('surgery'); };

        var bPull = document.getElementById('btnTab3RadarPull');
        if (bPull) bPull.onclick = function () { pullFromSheets(false); };
        var bImp = document.getElementById('btnTab3RadarManualImp');
        if (bImp) bImp.onclick = openManualImportModal;
        var bDna = document.getElementById('btnTab3RadarVamDna');
        if (bDna) bDna.onclick = openVamDnaModal;
        var bSeed = document.getElementById('btnTab3RadarSeedDemo');
        if (bSeed) bSeed.onclick = seedDemoRepos;
        var bRunAi = document.getElementById('btnTab3RadarRunAi');
        if (bRunAi) bRunAi.onclick = runAiRadarTriage;

        var bCleanIg = document.getElementById('btnTab3RadarCleanIgnored');
        if (bCleanIg) {
          bCleanIg.onclick = function () {
            var igKeys = state.allRadar.filter(function (r) { return r.QueueStatus === 'IGNORED'; }).map(function (r) { return r.RepoKey; });
            if (igKeys.length === 0) return MOD_01_CORE_UTILS.AppToast.show('Không có repo nào ở mục Đã Ẩn để dọn.', 'info');
            MOD_01_CORE_UTILS.AppModal.confirm('Dọn Repo Đã Ẩn', 'Xóa sạch ' + igKeys.length + ' repo bạn đã bấm Ẩn khỏi Kho Đãi Vàng (cả App & Sheets)?', function () {
              Promise.all([
                MOD_02_STORAGE_ADAPTER.hardDeleteMany('repo_radar_pool', igKeys),
                MOD_02_STORAGE_ADAPTER.callGasBackend({ action: 'purgeRepoRadarIgnored', repoKeys: igKeys }).catch(function () {})
              ]).then(function () {
                MOD_01_CORE_UTILS.AppToast.show('Đã dọn sạch ' + igKeys.length + ' repo đã ẩn!', 'ok');
                reload();
              });
            });
          };
        }

        var selSrc = document.getElementById('t3rSourceFilterSel');
        if (selSrc) selSrc.onchange = function () { state.sourceFilter = this.value; state.page = 1; render(); };
        var selTier = document.getElementById('t3rTierFilterSel');
        if (selTier) selTier.onchange = function () { state.tierFilter = this.value; state.page = 1; render(); };
        var selSt = document.getElementById('t3rStatusFilterSel');
        if (selSt) selSt.onchange = function () { state.statusFilter = this.value; state.page = 1; render(); };
        var selSort = document.getElementById('t3rSortSel');
        if (selSort) selSort.onchange = function () { state.sortMode = this.value; state.page = 1; render(); };
        var inpS = document.getElementById('t3rSearchInput');
        if (inpS) inpS.oninput = function () { setSearch(this.value); };
        var bPrev = document.getElementById('btnT3rPrev');
        if (bPrev) bPrev.onclick = function () { if (state.page > 1) { state.page--; render(); } };
        var bNext = document.getElementById('btnT3rNext');
        if (bNext) bNext.onclick = function () { state.page++; render(); };
      }

      return {
        init: function () { bindControls(); return reload(); },
        reload: reload,
        setSearch: setSearch,
        switchTab3Mode: switchTab3Mode,
        pullFromSheets: pullFromSheets,
        normalizeRepoKey: normalizeRepoKey,
        classifyCategoryTier: classifyCategoryTier,
        mergeRadarRecordsLocal: mergeRadarRecordsLocal,
        preRankCandidatesForRequest: preRankCandidatesForRequest,
        loadVamDna: loadVamDna,
        GREEN_CATEGORIES: GREEN_CATEGORIES,
        YELLOW_CATEGORIES: YELLOW_CATEGORIES
      };
    })();
    /* === MODULE MOD_17_REPO_RADAR END === */
