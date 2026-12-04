/* =========================================================================
     * === MODULE MOD_05_TAB2_SOCIAL_QUARANTINE START ===
     * V1.3.0 T2_AUTO: Nem 1 dong link tu dong phan nhom (Group/Fanpage/Profile/
     * Saved/Threads), Tu dong tinh Trust Score (0 nhap tay), 1 nut Loc Thong Minh
     * (Auto 2 Tang), Keo & Tu Loc 1-Click, Khu Cach Ly 2 ngan + Phim tat A/D
     * ========================================================================= */
    var MOD_05_TAB2_SOCIAL_QUARANTINE = (function () {
      var PLATFORM_META = {
        FACEBOOK_GROUP: { code: 'FACEBOOK_GROUP', label: 'Group FB', short: 'Group FB' },
        FACEBOOK_PAGE: { code: 'FACEBOOK_PAGE', label: 'Fanpage FB', short: 'Fanpage' },
        FACEBOOK_PROFILE: { code: 'FACEBOOK_PROFILE', label: 'Profile FB', short: 'Profile' },
        FACEBOOK_SAVED: { code: 'FACEBOOK_SAVED', label: 'Mục Đã Lưu FB', short: 'FB Saved' },
        THREADS: { code: 'THREADS', label: 'Threads', short: 'Threads' }
      };
      var PLATFORM_ORDER = ['FACEBOOK_GROUP', 'FACEBOOK_PAGE', 'FACEBOOK_PROFILE', 'FACEBOOK_SAVED', 'THREADS'];

      /* === V4.7.0: MULTI-KEYWORD TOPIC TAGGER + TAG CLOUD + EXPORT / REUSE ENGINE === */
      var TOPIC_TAG_DEFS = [
        { key: 'vibe_code',      label: 'Vibe Coding',             icon: '🔥', cls: 't2-kw-vibe',     vibeGroup: true,  re: /vibe\s*cod|ai\s*cod|claude\s*code|cursor|antigravity|windsurf|codex|cline|roo\s*code|copilot/i },
        { key: 'workflow_spec',  label: 'Quy Trình & Spec',        icon: '📋', cls: 't2-kw-spec',     vibeGroup: true,  re: /quy trình|workflow|\bspec\b|\bprd\b|roadmap|phase|từng bước|kiến trúc|architecture|plan|blueprint|chặng/i },
        { key: 'rules_claudemd', label: 'CLAUDE.md / AGENTS.md',   icon: '📜', cls: 't2-kw-rules',    vibeGroup: true,  re: /claude\.md|agents\.md|cursorrules|rules\.md|gemini\.md|hiến pháp|guardrail|system prompt|luật cho ai/i },
        { key: 'folder_module',  label: 'Cấu Trúc Folder / Module',icon: '📂', cls: 't2-kw-folder',   vibeGroup: true,  re: /\bfolder\b|thư mục|tách repo|tách file|\bmodule\b|monorepo|component|chia folder|trách nhiệm|root/i },
        { key: 'refactor_legacy',label: 'Cải Tạo App Cũ',          icon: '🔧', cls: 't2-kw-refactor', vibeGroup: true,  re: /refactor|đập đi xây lại|tách app|app cũ|legacy|tái cấu trúc|viết lại|dính bug cũ|scale được|phá nát dự án/i },
        { key: 'prompt_skill',   label: 'Prompt & Skill',          icon: '⚡', cls: 't2-kw-prompt',   vibeGroup: true,  re: /\bprompt\b|\bskill\b|context|harness|template|few-shot|chain of thought|câu lệnh/i },
        { key: 'agent_mcp',      label: 'AI Agent & MCP',          icon: '🤖', cls: 't2-kw-agent',    vibeGroup: false, re: /ai\s*agent|multi-?agent|\bmcp\b|subagent|orchestrat|praxist|openworker|team r&d|n8n|automation|tự động hóa/i },
        { key: 'ux_ui_mobile',   label: 'UX/UI & Mobile',          icon: '🎨', cls: 't2-kw-ux',       vibeGroup: false, re: /\bux\b|\bui\b|giao diện|responsive|mobile|frontend|tailwind|css|dashboard|design|gradient|mô hình 3d|layout/i },
        { key: 'debug_sec',      label: 'Debug, Test & Bảo Mật',   icon: '🛡️', cls: 't2-kw-sec',      vibeGroup: true,  re: /debug|\btest\b|smoke test|\bbug\b|security|bảo mật|prompt injection|api key|audit|review|lỗ hổng|hardcode/i },
        { key: 'deploy_ram',     label: 'Deploy, Server & RAM',    icon: '🚀', cls: 't2-kw-deploy',   vibeGroup: false, re: /deploy|vercel|cloudflare|docker|container|vps|server|nginx|self-?host|\bram\b|\bgpu\b|\bvram\b|neon|postgres|supabase|scale/i },
        { key: 'github_tool',    label: 'GitHub Repo / Tool',      icon: '🐙', cls: 't2-kw-agent',    vibeGroup: false, re: /github\.com|open[- ]source|mã nguồn mở|\brepo\b|free tool|miễn phí|thay thế/i },
        { key: 'video_ocr',      label: 'Video / OCR / Media',     icon: '🎬', cls: 't2-kw-ux',       vibeGroup: false, re: /\bvideo\b|youtube|reels|tiktok|remotion|whisper|ocr|pdf|subtitle|phụ đề|tts|voice/i },
        { key: 'edtech_mmo',     label: 'EdTech / MMO / Sản Phẩm', icon: '💰', cls: 't2-kw-folder',   vibeGroup: false, re: /edtech|\bemi\b|\bclil\b|\bmmo\b|saas|kiếm tiền|khách hàng|giáo dục|học viên|giáo viên|y khoa|production|enterprise/i }
      ];


      var TOPIC_EXCLUDE_STORAGE_KEY = 'vam_v52_tab2_topic_exclude_cfg';
      function loadTopicExcludeCfg() {
        try {
          var raw = JSON.parse(MOD_01_CORE_UTILS.safeStorage.get(TOPIC_EXCLUDE_STORAGE_KEY, 'null'));
          if (raw) {
            state.topicExcludeEnabled = Boolean(raw.enabled);
            if (Array.isArray(raw.keywords)) state.topicExcludeKeywords = raw.keywords;
          }
        } catch (e) {}
      }
      function saveTopicExcludeCfg() {
        MOD_01_CORE_UTILS.safeStorage.set(TOPIC_EXCLUDE_STORAGE_KEY, JSON.stringify({
          enabled: Boolean(state.topicExcludeEnabled),
          keywords: state.topicExcludeKeywords || []
        }));
      }
      function shouldExcludeByTopic(rawText) {
        if (!state.topicExcludeEnabled || !state.topicExcludeKeywords || state.topicExcludeKeywords.length === 0) return false;
        var low = String(rawText || '').toLowerCase();
        for (var i = 0; i < state.topicExcludeKeywords.length; i++) {
          var kw = String(state.topicExcludeKeywords[i] || '').trim().toLowerCase();
          if (kw.length >= 2 && low.indexOf(kw) !== -1) return true;
        }
        return false;
      }

      var VIBE_CODE_PRESET_KEYS = ['vibe_code', 'workflow_spec', 'rules_claudemd', 'folder_module', 'refactor_legacy', 'prompt_skill', 'debug_sec'];

      function extractPostTopicTags(rawText) {
        var txt = String(rawText || '');
        if (!txt) return [];
        var matched = [];
        for (var i = 0; i < TOPIC_TAG_DEFS.length; i++) {
          var def = TOPIC_TAG_DEFS[i];
          if (def.re.test(txt)) {
            matched.push(def);
          }
        }
        return matched.slice(0, 5);
      }

      function getEntryRawText(entry) {
        if (!entry || !entry.data) return '';
        if (entry.kind === 'APPROVED') {
          return String(entry.data.ConceptTitle || '') + '\n' + String(entry.data.RawSourcePreview || entry.data.CoreSummary3Bullets || '');
        }
        return String(entry.data.PostPreview || '') + '\n' + String(entry.data.DetectedToolOrRepoNames || '');
      }

      function renderPostTopKeywordStripHtml(tags) {
        if (!tags || tags.length === 0) return '';
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        return '<div class="t2-post-kw-top">' +
          '<span class="muted" style="font-size:10.5px;font-weight:800;">🏷️ Chủ đề:</span>' +
          tags.map(function (t) {
            var isAct = state.selectedTags.indexOf(t.key) !== -1;
            return '<button type="button" class="t2-kw-badge ' + t.cls + '" data-t2-tag-click="' + esc(t.key) + '" style="' + (isAct ? 'box-shadow:0 0 0 2px #7c3aed;' : '') + '" title="Bấm để lọc toàn bộ bài có từ khóa ' + esc(t.label) + '">' + t.icon + ' ' + esc(t.label) + '</button>';
          }).join('') +
        '</div>';
      }

      function renderTagCloudPanel(allEntriesBeforeTagFilter) {
        var box = document.getElementById('tab2TagCloudContainer');
        var btnClr = document.getElementById('btnTab2ClearTags');
        if (btnClr) btnClr.style.display = state.selectedTags.length > 0 ? 'inline-flex' : 'none';
        if (!box) return;

        var counts = {};
        (allEntriesBeforeTagFilter || []).forEach(function (en) {
          var tags = en._tags || extractPostTopicTags(getEntryRawText(en));
          en._tags = tags;
          tags.forEach(function (t) { counts[t.key] = (counts[t.key] || 0) + 1; });
        });

        var sortedDefs = TOPIC_TAG_DEFS.filter(function (d) { return (counts[d.key] || 0) > 0; })
          .sort(function (a, b) { return (counts[b.key] || 0) - (counts[a.key] || 0); });

        if (sortedDefs.length === 0) {
          box.innerHTML = '<span class="muted" style="font-size:11.5px;">Chưa có bài viết để tạo Đám mây từ khóa.</span>';
          return;
        }

        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        var maxCnt = counts[sortedDefs[0].key] || 1;
        box.innerHTML = sortedDefs.map(function (d) {
          var c = counts[d.key] || 0;
          var isAct = state.selectedTags.indexOf(d.key) !== -1;
          var isHot = c >= Math.max(8, Math.round(maxCnt * 0.45));
          return '<button type="button" class="t2-tc-pill ' + (isHot ? 'hot-sz ' : '') + (isAct ? 'active' : '') + '" data-t2-tc="' + esc(d.key) + '">' +
            d.icon + ' ' + esc(d.label) + ' <span class="t2-tc-cnt">' + c + '</span>' +
          '</button>';
        }).join('');

        var pills = box.querySelectorAll('[data-t2-tc]');
        for (var i = 0; i < pills.length; i++) {
          pills[i].onclick = function () {
            var k = this.getAttribute('data-t2-tc');
            var idx = state.selectedTags.indexOf(k);
            if (idx === -1) state.selectedTags.push(k);
            else state.selectedTags.splice(idx, 1);
            state.page = 1;
            render();
          };
        }
      }

      function buildConsolidatedMarkdownFromEntries(entries, labelTag) {
        var list = entries || [];
        var lines = [
          '# KHO BÀI VIẾT TỔNG HỢP TỪ SOCIAL RADAR — CHỦ ĐỀ: ' + String(labelTag || 'TẤT CẢ').toUpperCase(),
          '- Ngày xuất: ' + MOD_01_CORE_UTILS.nowIso().slice(0, 10) + ' | Tổng số bài: ' + list.length,
          '- Mục đích: Đưa vào Gemini Pro / NotebookLM / Super Brain để viết lại Quy Trình Vibe Code Full hoặc tài liệu chuyên sâu.',
          ''
        ];
        list.forEach(function (en, idx) {
          var raw = en.kind === 'APPROVED'
            ? cleanSocialPostText(en.data.RawSourcePreview || en.data.CoreSummary3Bullets || '')
            : cleanSocialPostText(en.data.PostPreview || '');
          var title = en.kind === 'APPROVED'
            ? pickCleanTitle(en.data.ConceptTitle, raw, 'Bài #' + (idx + 1))
            : pickCleanTitle('', raw, 'Bài #' + (idx + 1));
          var tags = (en._tags || extractPostTopicTags(raw)).map(function (t) { return '#' + t.label; }).join(' ');
          var url = en.kind === 'APPROVED' ? (en.data.SourceUrl || '') : (en.data.PostUrl || '');
          var src = en.kind === 'APPROVED' ? (en.data.SourceTitle || '') : (en.data.SourceName || '');
          var dt = String((en.data && (en.data.PostPublishedAt || en.data.CapturedAt || en.data.CreatedAt)) || '').slice(0, 10);

          lines.push('================================================================');
          lines.push('## BÀI #' + (idx + 1) + ': ' + title);
          lines.push('- Chủ đề: ' + (tags || '#General') + ' | Nguồn: ' + src + ' | Ngày: ' + dt + (url ? (' | Link: ' + url) : ''));
          lines.push('');
          lines.push(raw);
          lines.push('');
        });
        return lines.join('\n');
      }

      function getCurrentActiveTagLabels() {
        if (state.selectedTags.length === 0) return 'Tat_Ca_Bai_Dang_Loc';
        return state.selectedTags.map(function (k) {
          var d = TOPIC_TAG_DEFS.find(function (x) { return x.key === k; });
          return d ? d.label : k;
        }).join(' + ');
      }


      var state = {
        watchlist: [],
        quarantineAll: [],
        socialCardsAll: [],
        activePlatformFilter: 'ALL',
        selectedSourceUuid: 'ALL',
        activeBin: 'ALL',
        selectedItemId: null,
        searchQuery: '',
        page: 1,
        sessionBlockedDups: 0,
        autoSyncEnabled: true,
        autoSyncBusy: false,
        lastAutoSyncMs: 0,
        autoSyncTimer: null,
        onlyHasToolFilter: false,
        lastDigestText: '',
        lastDigestTitle: '',
        currentGhUrls: [],
        linksOnlyMode: false,
        linkSearchQuery: '',
        seenPostMap: {},
        swipeQueue: [],
        swipeIndex: 0,
        swipeOpen: false,
        sortMode: 'published_desc',
        lastServerStats: null,
        selectedTags: [],
        topicExcludeEnabled: false,
        topicExcludeKeywords: ['pentest', 'penetration test', 'exploit', 'attack toolkit', 'pwn request', 'unreal engine', 'game studio', 'unity 3d', 'card rtx', 'crypto', 'forex'],
        lastExcludedTopicCount: 0
      };

      /* Chuan hoa URL & tu nhan dien chinh xac 1 trong 5 nhom nen tang */
      function normalizeSocialUrl(rawUrl) {
        var u = String(rawUrl || '').trim();
        if (!u) return '';
        if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
        try {
          var parsed = new URL(u);
          var host = parsed.hostname.toLowerCase().replace(/^m\./, 'www.').replace(/^web\./, 'www.');
          var path = parsed.pathname.replace(/\/+$/, '');
          // Giu nguyen ?id=... cho profile.php, xoa het tham so tracking mibextid/ref...
          if (host.indexOf('facebook.com') !== -1 && path.toLowerCase() === '/profile.php') {
            var idParam = parsed.searchParams.get('id');
            return 'https://www.facebook.com/profile.php' + (idParam ? ('?id=' + idParam) : '');
          }
          if (host.indexOf('facebook.com') !== -1 && path.toLowerCase().indexOf('/saved') === 0) {
            var listId = parsed.searchParams.get('list_id');
            return 'https://www.facebook.com/saved' + (listId ? ('/?list_id=' + listId) : '');
          }
          // Neu dan link 1 bai le trong Group (/groups/xyz/posts/123) -> quy gon ve Group goc
          var grpM = path.match(/^(\/groups\/[^\/]+)/i);
          if (host.indexOf('facebook.com') !== -1 && grpM) {
            return 'https://www.facebook.com' + grpM[1];
          }
          return 'https://' + host + path;
        } catch (e) {
          return u.replace(/\/+$/, '');
        }
      }

      function detectSocialLinkInfo(rawLine) {
        var line = String(rawLine || '').trim();
        if (!line) return null;

        // Ho tro dinh dang "Ten nguon | https://..."
        var customName = '';
        var urlPart = line;
        if (line.indexOf('|') !== -1) {
          var segs = line.split('|');
          if (segs.length >= 2 && /facebook\.com|fb\.com|threads\.net|threads\.com/i.test(segs[1])) {
            customName = segs[0].trim();
            urlPart = segs[1].trim();
          }
        }

        // Tu nhat link FB/Threads ke ca khi nguoi dung dan lan chu thua
        var urlMatch = urlPart.match(/(?:https?:\/\/)?(?:www\.|m\.|web\.)?(?:facebook\.com|fb\.com|threads\.net|threads\.com)[^\s"'<>]+/i);
        if (!urlMatch) return null;

        var cleanUrl = normalizeSocialUrl(urlMatch[0].replace(/[),.;]+$/, ''));
        var lower = cleanUrl.toLowerCase();
        var platform = 'FACEBOOK_PAGE';
        var autoName = '';

        if (lower.indexOf('threads.net') !== -1 || lower.indexOf('threads.com') !== -1) {
          platform = 'THREADS';
          var tm = cleanUrl.match(/threads\.(?:net|com)\/(@?[A-Za-z0-9_.-]+)/i);
          autoName = tm ? ('Threads ' + (tm[1].charAt(0) === '@' ? tm[1] : ('@' + tm[1]))) : 'Threads Source';
        } else if (/facebook\.com\/saved/i.test(lower)) {
          platform = 'FACEBOOK_SAVED';
          autoName = 'Facebook Saved (Mục Đã Lưu)';
        } else if (/facebook\.com\/groups\/([^\/?#]+)/i.test(lower)) {
          platform = 'FACEBOOK_GROUP';
          var gm = cleanUrl.match(/facebook\.com\/groups\/([^\/?#]+)/i);
          autoName = gm ? ('Group: ' + decodeURIComponent(gm[1]).replace(/[-_.]+/g, ' ')) : 'Facebook Group';
        } else if (/facebook\.com\/profile\.php/i.test(lower) || /facebook\.com\/people\/([^\/?#]+)/i.test(lower)) {
          platform = 'FACEBOOK_PROFILE';
          var pm = cleanUrl.match(/people\/([^\/?#]+)/i);
          var idm = cleanUrl.match(/[?&]id=([0-9]+)/i);
          autoName = pm ? ('Profile: ' + decodeURIComponent(pm[1]).replace(/[-_.]+/g, ' ')) : (idm ? ('Profile #' + idm[1]) : 'Facebook Profile');
        } else {
          platform = 'FACEBOOK_PAGE';
          var fm = cleanUrl.match(/(?:facebook\.com|fb\.com)\/(?:pages\/)?([^\/?#]+)/i);
          autoName = fm ? ('Page: ' + decodeURIComponent(fm[1]).replace(/[-_.]+/g, ' ')) : 'Facebook Fanpage';
        }

        return {
          platform: platform,
          sourceName: customName || autoName,
          sourceUrl: cleanUrl
        };
      }

      /* Phan tich 1 dong link lon xon -> tu phan nhom & chong trung URL */
      function parseBulkSocialLinks(rawText) {
        var lines = String(rawText || '').split(/\r?\n/);
        var parsed = [];
        var seenUrls = {};

        for (var i = 0; i < lines.length; i++) {
          var line = lines[i].trim();
          if (!line) continue;
          // Neu 1 dong chua nhieu link cach nhau bang khoang trang
          var info = detectSocialLinkInfo(line);
          if (info && !seenUrls[info.sourceUrl.toLowerCase()]) {
            seenUrls[info.sourceUrl.toLowerCase()] = true;
            parsed.push(info);
          }
        }
        return parsed;
      }

      /* TU DONG TINH DO TIN CAY (AUTO TRUST SCORE 0-100 — KHONG BAO GIO BAT NGUOI DUNG TU GO TAY!) */
      function computeAutoTrustScore(src) {
        var collected = Math.max(0, Number((src && src.TotalCollected) || 0));
        var spam = Math.max(0, Number((src && src.SpamCount) || 0));
        var approved = Math.max(0, Number((src && src.ApprovedCount) || 0));
        var clean = Math.max(0, collected - spam) + approved;

        if (clean === 0 && spam === 0) {
          return {
            score: 75,
            tier: 'mid',
            badgeText: 'Chất lượng: 75% (Mới)',
            explain: 'Nguồn mới thêm — điểm khởi tạo tự động 75/100, sẽ tự tăng/giảm theo tỷ lệ bài sạch và rác sau mỗi lần quét.'
          };
        }

        // Cong thuc Bayesian lam muot: khong bi tuot ve 0 chi vi 1 bai spam dau tien
        var score = Math.round(((75 * 2) + (clean * 96) + (spam * 12)) / (2 + clean + spam));
        score = Math.max(5, Math.min(99, score));
        var tier = score >= 80 ? 'high' : (score >= 55 ? 'mid' : 'low');
        var tag = score >= 80 ? 'Uy tín cao' : (score >= 55 ? 'Trung bình' : 'Nhiều rác');
        return {
          score: score,
          tier: tier,
          badgeText: 'Chất lượng: ' + score + '%',
          explain: 'Tự động tính từ dữ liệu thật: ' + clean + ' bài sạch/duyệt cứu vs ' + spam + ' bài rác.'
        };
      }

      function computeContentHash120(rawText) {
        var norm = String(rawText || '')
          .toLowerCase()
          .replace(/\s+/g, ' ')
          .trim()
          .substring(0, 120);
        if (!norm) return '';
        var h1 = 2166136261;
        var h2 = 5381;
        for (var i = 0; i < norm.length; i++) {
          var code = norm.charCodeAt(i);
          h1 ^= code;
          h1 = Math.imul ? Math.imul(h1, 16777619) : ((h1 * 16777619) >>> 0);
          h2 = (((h2 << 5) + h2) ^ code) >>> 0;
        }
        return 'h120_' + (h1 >>> 0).toString(16) + '_' + (h2 >>> 0).toString(16);
      }

      function detectToolsAndRepos(rawText) {
        var text = String(rawText || '');
        var found = [];
        var ghRe = /(?:https?:\/\/)?(?:www\.)?github\.com\/([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+)/gi;
        var m;
        while ((m = ghRe.exec(text)) !== null) {
          var cleanRepo = 'https://github.com/' + m[1].replace(/\.git$/i, '').replace(/[),.;]+$/, '');
          if (found.indexOf(cleanRepo) === -1) found.push(cleanRepo);
        }
        var lower = text.toLowerCase();
        var toolHints = [
          'Claude Code', 'MCP', 'Cursor', 'n8n', 'Ollama', 'Supabase', 'Cloudflare',
          'NotebookLM', 'PocketBase', 'Dify', 'LangGraph', 'CrewAI', 'AutoGen', 'OpenRouter', 'Groq'
        ];
        for (var i = 0; i < toolHints.length; i++) {
          if (lower.indexOf(toolHints[i].toLowerCase()) !== -1 && found.indexOf(toolHints[i]) === -1) {
            found.push(toolHints[i]);
          }
        }
        return found;
      }

      function autoClassifyCategory(rawText) {
        var t = String(rawText || '').toLowerCase();
        if (/emi|clil|kiếm tiền|mmo|affiliate|saas|giá bán|doanh thu|traffic/.test(t)) return 'CAT_08';
        if (/multi-agent|văn phòng ảo|orchestration|crewai|autogen|handoff/.test(t)) return 'CAT_04';
        if (/agent|mcp|n8n|automation|tự động hóa|tool use|workflow/.test(t)) return 'CAT_03';
        if (/prompt|context|skill|system prompt|few-shot/.test(t)) return 'CAT_02';
        if (/github\.com|repo|free api|ollama|supabase|cloudflare|0 đồng/.test(t)) return 'CAT_05';
        if (/bảo mật|debug|test|token|security|xss|rate limit/.test(t)) return 'CAT_06';
        if (/giáo dục|học sinh|giáo viên|edtech|worksheet|flashcard|tiếng anh/.test(t)) return 'CAT_07';
        if (/vibe code|kiến trúc|architecture|prd|indexeddb|single-file/.test(t)) return 'CAT_01';
        return 'CAT_09';
      }

      /* === PHASE 1 HELPERS: BLACKLIST/WHITELIST, SEEN STATE, CLONE DRIVE 0F, CLICKBAIT BUSTER, SAVE 1 CMT, FOCUS SWIPE === */
      function loadCustomKeywordRules() {
        var def = { blacklist: [], whitelist: ['emi', 'clil', 'y khoa', 'giáo dục', 'gemini', 'edtech'] };
        var raw = MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.SOCIAL_CUSTOM_RULES, '');
        if (!raw) return def;
        try {
          var p = JSON.parse(raw);
          return {
            blacklist: Array.isArray(p.blacklist) ? p.blacklist : [],
            whitelist: Array.isArray(p.whitelist) ? p.whitelist : def.whitelist
          };
        } catch (e) { return def; }
      }

      function saveCustomKeywordRules(rules) {
        MOD_01_CORE_UTILS.safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.SOCIAL_CUSTOM_RULES, JSON.stringify(rules));
      }

      function loadSeenPostMap() {
        var raw = MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.SOCIAL_SEEN_IDS, '{}');
        try { state.seenPostMap = JSON.parse(raw) || {}; } catch (e) { state.seenPostMap = {}; }
      }

      function markPostAsSeen(id) {
        if (!id) return;
        state.seenPostMap[id] = 1;
        var keys = Object.keys(state.seenPostMap);
        if (keys.length > 1500) {
          var trimmed = {};
          keys.slice(-1200).forEach(function (k) { trimmed[k] = 1; });
          state.seenPostMap = trimmed;
        }
        MOD_01_CORE_UTILS.safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.SOCIAL_SEEN_IDS, JSON.stringify(state.seenPostMap));
      }

      function triggerWatchlistAutoBackup() {
        if (!state.watchlist || state.watchlist.length === 0) return;
        MOD_02_STORAGE_ADAPTER.callGasBackend({
          action: 'backupWatchlistToDrive',
          watchlist: state.watchlist
        }).catch(function () {});
      }

      function pushNewGithubLinksToTab3Inbox(urlsList, itemsMeta) {
        if ((!urlsList || urlsList.length === 0) && (!itemsMeta || itemsMeta.length === 0)) return;
        MOD_01_CORE_UTILS.EventBus.emit('REGISTER_PENDING_REPOS', { urls: urlsList || [], items: itemsMeta || [] });
      }

      function extractAllVideoUrlsFromEntries(entries) {
        var found = [];
        var seen = {};
        var vidRe = /(?:youtube\.com\/watch\?v=|youtu\.be\/|tiktok\.com\/@[^\/]+\/video\/|facebook\.com\/.*(?:\/videos\/|\/watch|\/reel\/)|dailymotion\.com\/video\/|vimeo\.com\/\d+|drive\.google\.com\/(?:file\/d\/|drive\/folders\/))/i;
        (entries || []).forEach(function (entry) {
          var rawTxt = entry.kind === 'APPROVED'
            ? (String(entry.data.RawSourcePreview || '') + ' ' + String(entry.data.CoreSummary3Bullets || '') + ' ' + String(entry.data.SourceUrl || ''))
            : (String(entry.data.PostPreview || '') + ' ' + String(entry.data.PostUrl || ''));
          var titleHint = entry.kind === 'APPROVED'
            ? String(entry.data.ConceptTitle || '')
            : String(entry.data.PostPreview || '').split(/\r?\n/)[0].substring(0, 95);
          var authorHint = entry.kind === 'APPROVED'
            ? String(entry.data.SourceTitle || 'Tab 2')
            : String(entry.data.AuthorName || entry.data.SourceName || 'Tab 2');
          var urls = MOD_01_CORE_UTILS.LinkHighlighter.extractAllUrls(rawTxt);
          for (var i = 0; i < urls.length; i++) {
            var u = urls[i];
            if (!vidRe.test(u)) continue;
            var k = u.toLowerCase().replace(/\/+$/, '');
            if (!seen[k]) {
              seen[k] = true;
              found.push({ url: u, titleHint: titleHint, authorHint: authorHint });
              if (found.length >= 30) return;
            }
          }
        });
        return found;
      }

      function extractAllAiAppUrlsFromEntries(entries) {
        var found = [];
        var seen = {};
        var skipRe = /github\.com|gitlab\.com|facebook\.com|fb\.com|l\.facebook\.com|threads\.net|threads\.com|youtube\.com|youtu\.be|tiktok\.com|vimeo\.com|drive\.google\.com|docs\.google\.com|sheets\.google\.com|slides\.google\.com|zalo\.me|t\.me|instagram\.com|twitter\.com|x\.com|linkedin\.com|bit\.ly|tinyurl\.com/i;
        (entries || []).forEach(function (entry) {
          var txt = entry.kind === 'APPROVED'
            ? (String(entry.data.RawSourcePreview || '') + ' ' + String(entry.data.CoreSummary3Bullets || ''))
            : String(entry.data.PostPreview || '');
          var urls = MOD_01_CORE_UTILS.LinkHighlighter.extractAllUrls(txt);
          for (var i = 0; i < urls.length; i++) {
            var u = urls[i];
            if (skipRe.test(u) || /\.pdf($|\?)|\.(png|jpg|jpeg|gif|webp|mp4|zip)($|\?)/i.test(u)) continue;
            var k = u.toLowerCase().replace(/\/+$/, '');
            if (!seen[k]) {
              seen[k] = true;
              found.push(u);
              if (found.length >= 25) return;
            }
          }
        });
        return found;
      }

      function cloneResourceLinkToDrive0F(url, sourceName, sendToPdfQueue) {
        MOD_01_CORE_UTILS.AppToast.show('Đang Clone tài liệu về Google Drive (0F_CLONED_RESOURCES)...', 'info');
        MOD_02_STORAGE_ADAPTER.callGasBackend({
          action: 'cloneResourceToDrive',
          url: url,
          sourceName: sourceName || 'Social_Comment',
          sendToPdfQueue: Boolean(sendToPdfQueue)
        }).then(function (res) {
          if (res && res.ok) {
            MOD_01_CORE_UTILS.AppToast.show(
              'ĐÃ CLONE THÀNH CÔNG vào Drive 0F (' + res.category + '): ' + res.fileName + (res.sentToPdfQueue ? ' + Đã gửi vào 0A_PDF_QUEUE!' : ''),
              'ok'
            );
          } else {
            MOD_01_CORE_UTILS.AppToast.show((res && res.error) || 'Không thể Clone tự động link này.', 'warn');
          }
        }).catch(function (err) {
          MOD_01_CORE_UTILS.AppToast.show('Lỗi Clone Drive: ' + err.message, 'err');
        });
      }

      /* Tach phan [BINH_LUAN_GIA_TRI] ra khoi than bai de hien thi dep & bam nut "Luu Rieng 1 Binh Luan Hay"! */
      function parseSavedPostImagesJson(rawJson) {
        if (!rawJson) return [];
        try {
          var arr = typeof rawJson === 'string' ? JSON.parse(rawJson) : rawJson;
          return Array.isArray(arr) ? arr.filter(function (x) { return x && (x.thumbUrl || x.driveUrl); }) : [];
        } catch (e) { return []; }
      }

      function renderPostImagesStripHtml(rawJson) {
        var imgs = parseSavedPostImagesJson(rawJson);
        if (imgs.length === 0) return '';
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        return '<div class="t2-img-strip">' +
          imgs.slice(0, 4).map(function (im, idx) {
            var thumb = esc(im.thumbUrl || im.driveUrl);
            var full = esc(im.driveUrl || im.thumbUrl);
            return '<img class="t2-img-thumb" loading="lazy" src="' + thumb + '" data-t2-zoom-img="' + thumb + '" data-t2-drive-img="' + full + '" alt="Ảnh ' + (idx + 1) + '" title="Bấm phóng to ảnh đã lưu trên Google Drive">';
          }).join('') +
        '</div>';
      }

      function recordLocalTombstone(idsArr, hashesArr) {
        try {
          var k = MOD_00_CONFIG.STORAGE_KEYS.TAB9_TOMBSTONES_LOCAL;
          var cur = JSON.parse(MOD_01_CORE_UTILS.safeStorage.get(k, '{"ids":[],"hashes":[]}')) || { ids: [], hashes: [] };
          var idSet = {}; var hSet = {};
          (cur.ids || []).forEach(function (x) { if (x) idSet[x] = 1; });
          (cur.hashes || []).forEach(function (x) { if (x) hSet[x] = 1; });
          (idsArr || []).forEach(function (x) { if (x) idSet[String(x)] = 1; });
          (hashesArr || []).forEach(function (x) { if (x) hSet[String(x)] = 1; });
          MOD_01_CORE_UTILS.safeStorage.set(k, JSON.stringify({ ids: Object.keys(idSet).slice(-5000), hashes: Object.keys(hSet).slice(-5000) }));
        } catch (e) {}
      }

      function formatViDateTime(isoStr, includeTime) {
        var s = String(isoStr || '').trim();
        if (!s) return '';
        var d = new Date(s);
        if (isNaN(d.getTime())) return s.slice(0, 10);
        var pad = function (n) { return n < 10 ? ('0' + n) : String(n); };
        var dPart = pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear();
        if (!includeTime) return dPart;
        return dPart + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
      }

      /* Loc sach binh luan vo nghia & link profile FB tao lao (ap dung NGAY CA CHO BAI CU DA LUU!) */
      function cleanAndFilterSingleCommentLine(rawLine, postAuthorHint) {
        var ln = String(rawLine || '').replace(/^(?:\d+\.\s+|-\s+)/, '').trim();
        if (!ln) return null;

        // 1. Lay tat ca link HUU ICH THUC SU (da chan 100% link FB profile/?__cft__/comment_id!)
        var usefulLinks = MOD_01_CORE_UTILS.LinkHighlighter.extractAllUrls(ln);

        // 2. Xoa bo doan `| Links: ...` chua link FB profile rac, roi noi lai chi voi link HUU ICH!
        var basePart = ln.replace(/\s*\|\s*Links:[\s\S]*$/i, '').trim();
        // Xoa sach nhan cam xuc "· · by author", "· by author", so luot thich cuoi dong
        basePart = basePart
          .replace(/[·•]\s*[·•]?\s*(?:liked\s+)?by\s+author\b/gi, '')
          .replace(/[·•]\s*[·•]?\s*(?:được\s+thích\s+)?bởi\s+tác\s+giả\b/gi, '')
          .replace(/\s+\d{1,4}\s*$/, '')
          .replace(/\s{2,}/g, ' ')
          .trim();

        // 3. Tach tag + ten nguoi cmt + noi dung thuc
        var m = basePart.match(/^(?:\[(TÁC GIẢ|CÓ LINK|Ý HAY)\]\s*)?([^:]{2,55}):\s*([\s\S]*)$/i);
        var cmtAuthor = m ? m[2].replace(/\s*·\s*Author\b/i, '').trim() : '';
        var cmtBody = m ? m[3].replace(/^[·•\s]*(?:Author|Tác giả)?\s*/i, '').trim() : basePart;

        // Kiem tra lai co dung la tac gia that khong (khong bi lua boi "by author" cu!)
        var srcAscii = toAsciiCompactSlug(String(postAuthorHint || '').replace(/\([^)]*\)/g, ''));
        var cmtAscii = toAsciiCompactSlug(cmtAuthor);
        var isRealAuthor = Boolean(srcAscii && cmtAscii && srcAscii.length >= 4 && (cmtAscii.indexOf(srcAscii) !== -1 || srcAscii.indexOf(cmtAscii) !== -1));

        // 4. Loc triet de binh luan vo nghia neu KHONG co link huu ich!
        if (usefulLinks.length === 0) {
          var lowBody = cmtBody.toLowerCase().replace(/[^\w\s\u00C0-\u1EF9+]/g, ' ').replace(/\s+/g, ' ').trim();
          if (!lowBody || lowBody.length < 36) return null;
          if (/^(?:repo|router|aigoat|prompt|skill|code|link|qt|ib|inbox|done|ok|oke|okay|thanks?|thank|thx|tks|hay|đỉnh|tuyệt|chấm|hóng|quan tâm|xin|\+1|respect|kkk+|haha+|hihi+)\b/i.test(lowBody) && lowBody.length < 68) return null;
          if (/(?:\+1\s*respect|hay vậy|để ích quá|hữu ích quá|cảm ơn (?:thầy|ad|bạn|anh|bác)|okay\s*(?:r|rồi|thank)|thiếu cmt|đủ kpi|được đó phải ko|check ib|đã ib|xin link|cho mình xin|cho em xin|quan tâm ạ)/i.test(lowBody) && lowBody.length < 105) return null;
        }

        var tagOut = isRealAuthor ? '[TÁC GIẢ]' : (usefulLinks.length > 0 ? '[CÓ LINK]' : '[Ý HAY]');
        var rebuilt = tagOut + ' ' + (cmtAuthor ? (cmtAuthor + ': ') : '') + cmtBody + (usefulLinks.length > 0 ? (' | Links: ' + usefulLinks.join(' , ')) : '');
        return { text: rebuilt, isAuthor: isRealAuthor, hasLink: usefulLinks.length > 0 };
      }

      function splitPostBodyAndComments(fullText, postAuthorHint) {
        var txt = String(fullText || '');
        var markers = [
          txt.indexOf('=== BÌNH LUẬN GIÁ TRỊ'),
          txt.indexOf('=== ALL LINKS'),
          txt.indexOf('[BINH_LUAN_GIA_TRI'),
          txt.indexOf('[LINK_TRONG_BINH_LUAN')
        ].filter(function (x) { return x !== -1; });

        var cutAt = markers.length > 0 ? Math.min.apply(null, markers) : -1;
        var mainBody = (cutAt !== -1 ? txt.substring(0, cutAt) : txt)
          .replace(/\s*(?:See less|See more|Ẩn bớt|Thu gọn)\s*$/gi, '')
          .trim();

        var commentsArr = [];
        var seenC = {};
        var idxCmtNew = txt.indexOf('=== BÌNH LUẬN GIÁ TRỊ');
        var idxCmtOld = txt.indexOf('[BINH_LUAN_GIA_TRI');
        var idxCmt = idxCmtNew !== -1 ? idxCmtNew : idxCmtOld;

        if (idxCmt !== -1) {
          var endCmt = txt.indexOf('=== ALL LINKS', idxCmt + 5);
          var cmtBlock = endCmt !== -1 ? txt.substring(idxCmt, endCmt) : txt.substring(idxCmt);
          var cLines = cmtBlock.split(/\r?\n/).slice(1);
          for (var i = 0; i < cLines.length; i++) {
            var ln = cLines[i].trim();
            if (!ln) continue;
            if (/^(?:\d+\.\s+|-\s+|\[TÁC GIẢ\]|\[CÓ LINK\]|\[Ý HAY\])/i.test(ln)) {
              var cleaned = cleanAndFilterSingleCommentLine(ln, postAuthorHint);
              if (!cleaned) continue;
              var dk = cleaned.text.toLowerCase().substring(0, 70);
              if (seenC[dk]) continue;
              seenC[dk] = true;
              if (cleaned.hasLink || cleaned.isAuthor) commentsArr.unshift(cleaned.text);
              else commentsArr.push(cleaned.text);
            }
          }
        }
        return { mainBody: mainBody, comments: commentsArr };
      }

      function saveSingleCommentAsCard(commentLine, sourceTitle, postUrl, targetDest) {
        var clean = String(commentLine || '').replace(/^\d+\.\s+/, '').trim();
        if (!clean) return;
        if (targetDest === 'tab6') {
          MOD_02_STORAGE_ADAPTER.put('mmo_and_assets', {
            RecordUUID: MOD_01_CORE_UTILS.generateUUID(),
            RecordType: 'PROMPT_ASSET',
            NicheTag: 'SOCIAL_COMMENT',
            Title: 'Bình luận hay (' + String(sourceTitle || 'FB').substring(0, 40) + ')',
            RawAssetContent: clean + (postUrl ? ('\nNguồn: ' + postUrl) : ''),
            CompletionPercent: 100
          }).then(function () {
            MOD_01_CORE_UTILS.AppToast.show('Đã lưu riêng bình luận này vào Kho Vũ Khí (Tab 6)!', 'ok');
            MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
          });
        } else {
          var card = {
            CardUUID: MOD_01_CORE_UTILS.generateUUID(),
            CategoryCode: autoClassifyCategory(clean),
            SourceType: 'SOCIAL_COMMENT',
            SourceTitle: 'Bình luận hay — ' + (sourceTitle || 'Social'),
            SourceUrl: postUrl || '',
            ConceptTitle: clean.substring(0, 88),
            CoreSummary3Bullets: clean,
            ExtractedAssetsJson: JSON.stringify(MOD_04_TAB1_KNOWLEDGE.extractAssetsPreserved(clean)),
            PracticeStatus: 'NEW',
            RawSourcePreview: clean
          };
          var bid = MOD_04_TAB1_KNOWLEDGE.startNewBatchId();
          MOD_04_TAB1_KNOWLEDGE.bulkPutDeduplicatedCards([card], bid).then(function () {
            MOD_01_CORE_UTILS.AppToast.show('Đã tách riêng bình luận này thành Thẻ Học ở Tab 1!', 'ok');
            MOD_04_TAB1_KNOWLEDGE.reload();
            MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
          });
        }
      }

      /* NUT AI PHA BAY CLICKBAIT (CHI LA BO SUNG — LUON UU TIEN LINK TU TAC GIA TRUOC!) */
      function openAiClickbaitBusterModal(postText, sourceTitle, existingUrls) {
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        var hasAuthLink = existingUrls && existingUrls.length > 0;
        var warnHead = hasAuthLink
          ? '<div style="background:#ecfdf5;border:1px solid #6ee7b7;border-radius:6px;padding:7px 10px;margin-bottom:8px;font-size:12px;"><strong>Ưu tiên số 1:</strong> Bài này đã tìm thấy <strong>' + existingUrls.length + ' link</strong> ở trên — bạn nên mở link gốc của tác giả trước! Nếu link thiếu tài liệu, bấm nút bên dưới để AI tự tạo bản thay thế bổ sung.</div>'
          : '<div style="background:#fffbeb;border:1px solid #f59e0b;border-radius:6px;padding:7px 10px;margin-bottom:8px;font-size:12px;"><strong>Chưa thấy link công khai từ tác giả:</strong> AI sẽ đọc nội dung bài mồi câu này để tự dựng lại bộ quy trình / Template / Prompt tương đương miễn phí bằng Gemini Pro (không cần comment xin inbox!).</div>';

        MOD_01_CORE_UTILS.AppModal.open({
          title: 'AI Phá Bẫy Clickbait (Bổ Sung Khi Chưa Có Link Tác Giả)',
          bodyHtml: warnHead + '<div id="cbBusterResultBox" class="code-box" style="max-height:360px;min-height:110px;">Đang gọi AI tự dựng quy trình &amp; Prompt thay thế từ nội dung bài viết...</div>',
          buttons: [
            { label: 'Đóng', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } },
            {
              label: 'Lưu Kết Quả Sang Tab 1',
              cls: 'btn btn-green',
              onClick: function () {
                var txt = (document.getElementById('cbBusterResultBox') && document.getElementById('cbBusterResultBox').textContent) || '';
                if (!txt || txt.indexOf('Đang gọi AI') === 0) return;
                saveSingleCommentAsCard(txt, 'AI Phá Clickbait — ' + (sourceTitle || ''), '', 'tab1');
                MOD_01_CORE_UTILS.AppModal.close();
              }
            }
          ]
        });

        var prompt = [
          'Người dùng gặp 1 bài đăng mạng xã hội hay nhưng tác giả bắt comment "Quan tâm" mới inbox gửi tài liệu (không công khai link).',
          'Hãy đóng vai chuyên gia thực chiến (CHỈ dùng Gemini Pro & công cụ 0 đồng) đọc kỹ nội dung bài dưới đây và trả lời tiếng Việt thuần sạch gồm 3 phần:',
          '1. NGUỒN GỐC / CÔNG CỤ MIỄN PHÍ TƯƠNG ĐƯƠNG (nếu bài nhắc tên công cụ/GitHub/framework cụ thể thì chỉ rõ tên chính xác để tự tìm nguồn gốc).',
          '2. TỰ TÁI TẠO BỘ QUY TRÌNH + TEMPLATE + PROMPT MẪU TƯƠNG ĐƯƠNG 100% (làm sẵn dùng được ngay bằng Gemini Pro, không cần đi xin tác giả).',
          '3. CÁCH ÁP DỤNG TRONG 10 PHÚT cho người không biết code.',
          '\nNỘI DUNG BÀI VIẾT:\n' + String(postText || '').substring(0, 2600)
        ].join('\n');

        MOD_03_AI_ADAPTER.callAI({ tier: 'SMART', maxTokens: 1800, prompt: prompt }).then(function (res) {
          var box = document.getElementById('cbBusterResultBox');
          if (box) box.textContent = res.text;
        }).catch(function (err) {
          var box = document.getElementById('cbBusterResultBox');
          if (box) box.textContent = 'Lỗi gọi AI: ' + err.message + ' (kiểm tra đã nạp API Key trong Phòng Máy).';
        });
      }

      /* HOP THOAI CAI DAT TU KHOA DEN (BLACKLIST) & TU KHOA VANG (WHITELIST) */
      function openCustomRulesModal() {
        var cur = loadCustomKeywordRules();
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        var bodyHtml =
          '<p class="muted" style="margin-top:0;">Hệ thống áp dụng 0 đồng tự động mỗi khi lọc bài mới hoặc bấm Lọc Lại.</p>' +
          '<div class="field-row"><label class="field-label" for="inpT2Blacklist">Từ Khóa Đen — Blacklist (ngăn cách dấu phẩy -> tự ném thẳng vào Tin Rác):</label>' +
          '<textarea id="inpT2Blacklist" class="text-area" rows="2" placeholder="VD: bán sim, tuyển dụng, vay tiền, game lậu, thanh lý...">' + esc(cur.blacklist.join(', ')) + '</textarea></div>' +
          '<div class="field-row"><label class="field-label" for="inpT2Whitelist">Từ Khóa Vàng — Whitelist (ngăn cách dấu phẩy -> ưu tiên giữ, cộng điểm &amp; gắn sao):</label>' +
          '<textarea id="inpT2Whitelist" class="text-area" rows="2" placeholder="VD: emi, clil, y khoa, giáo dục, gemini, ocr...">' + esc(cur.whitelist.join(', ')) + '</textarea></div>';

        MOD_01_CORE_UTILS.AppModal.open({
          title: 'Bộ Từ Khóa Đen (Blacklist) & Từ Khóa Vàng (Whitelist)',
          bodyHtml: bodyHtml,
          buttons: [
            { label: 'Hủy', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } },
            {
              label: 'Lưu Quy Tắc Lọc',
              cls: 'btn btn-green',
              onClick: function () {
                var bl = (document.getElementById('inpT2Blacklist').value || '').split(',').map(function (x) { return x.trim().toLowerCase(); }).filter(Boolean);
                var wl = (document.getElementById('inpT2Whitelist').value || '').split(',').map(function (x) { return x.trim().toLowerCase(); }).filter(Boolean);
                saveCustomKeywordRules({ blacklist: bl, whitelist: wl });
                MOD_01_CORE_UTILS.AppModal.close();
                MOD_01_CORE_UTILS.AppToast.show('Đã lưu ' + bl.length + ' Từ Khóa Đen & ' + wl.length + ' Từ Khóa Vàng!', 'ok');
              }
            }
          ]
        });
      }

      /* CHE DO DUYET QUET SIEU TOC (TINDER / FOCUS MODE: A=Cuu | D=Xoa | S=Bo qua | M=Mo Repo) */
      function openFocusSwipeModal() {
        var queue = getPendingItemsByBin('LEAD_MAGNET', false).concat(getPendingItemsByBin('PURE_SPAM', false));
        if (queue.length === 0) {
          return MOD_01_CORE_UTILS.AppToast.show('Không có bài nào trong Khu Cách Ly (Có Công Cụ/Repo hoặc Tin Rác) để duyệt quẹt!', 'info');
        }
        state.swipeQueue = queue;
        state.swipeIndex = 0;
        state.swipeOpen = true;
        renderSwipeCardInModal();
      }

      function renderSwipeCardInModal() {
        if (!state.swipeOpen || state.swipeIndex >= state.swipeQueue.length) {
          state.swipeOpen = false;
          MOD_01_CORE_UTILS.AppModal.close();
          MOD_01_CORE_UTILS.AppToast.show('Đã duyệt xong toàn bộ danh sách quẹt siêu tốc!', 'ok');
          reload();
          return;
        }
        var it = state.swipeQueue[state.swipeIndex];
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        var cleanBody = cleanSocialPostText(it.PostPreview || '');
        var urls = MOD_01_CORE_UTILS.LinkHighlighter.extractAllUrls(cleanBody);
        var ghOnly = urls.filter(function (u) { return /github\.com/i.test(u); });
        markPostAsSeen(it.ItemUUID);

        var bodyHtml =
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
            '<span class="badge badge-blue">Bài ' + (state.swipeIndex + 1) + ' / ' + state.swipeQueue.length + '</span>' +
            '<span class="muted">Phím nhanh: <strong>A</strong> = Cứu Tab 1 | <strong>D</strong> = Xóa | <strong>S</strong> = Bỏ qua | <strong>M</strong> = Mổ Repo</span>' +
          '</div>' +
          '<div style="font-weight:700;font-size:14px;margin-bottom:4px;">' + esc(it.SourceName || 'Social') + ' — ' + esc(cleanAuthorDisplay(it.AuthorName || '')) + '</div>' +
          MOD_01_CORE_UTILS.LinkHighlighter.renderQuickLinkStripHtml(urls, it.SourceName) +
          '<div class="quar-preview" style="max-height:310px;">' + MOD_01_CORE_UTILS.LinkHighlighter.renderInlineHighlightedHtml(cleanBody) + '</div>';

        MOD_01_CORE_UTILS.AppModal.open({
          title: 'Duyệt Quẹt Siêu Tốc (Focus Mode)',
          bodyHtml: bodyHtml,
          buttons: [
            { label: 'Cứu -> Tab 1 [A]', cls: 'btn btn-green', onClick: function () { approveQuarantineItem(it); state.swipeIndex++; renderSwipeCardInModal(); } },
            { label: 'Xóa [D]', cls: 'btn btn-red', onClick: function () { deleteQuarantineItem(it); state.swipeIndex++; renderSwipeCardInModal(); } },
            { label: 'Bỏ Qua [S]', cls: 'btn', onClick: function () { state.swipeIndex++; renderSwipeCardInModal(); } },
            { label: 'Mổ Repo [M]', cls: 'btn btn-primary', onClick: function () { if (ghOnly.length || it.DetectedToolOrRepoNames) { state.swipeOpen = false; MOD_01_CORE_UTILS.AppModal.close(); sendQuarantineRepoToTab3(it); } else { MOD_01_CORE_UTILS.AppToast.show('Bài này chưa thấy link GitHub Repo.', 'info'); } } },
            { label: 'Đóng', cls: 'btn', onClick: function () { state.swipeOpen = false; MOD_01_CORE_UTILS.AppModal.close(); reload(); } }
          ]
        });
      }

      function classifyPostTier1(post) {
        var text = String(post.content || post.postPreview || '').trim();
        var lower = text.toLowerCase();
        var customRules = loadCustomKeywordRules();
        for (var bi = 0; bi < customRules.blacklist.length; bi++) {
          if (customRules.blacklist[bi] && lower.indexOf(customRules.blacklist[bi]) !== -1) {
            return {
              route: 'PURE_SPAM', categoryCode: 'CAT_09', detectedTools: '',
              filterReason: 'Khớp Từ Khóa Đen (Blacklist): "' + customRules.blacklist[bi] + '"',
              aiScore: 5, obviousSpam: true
            };
          }
        }
        var whiteHit = '';
        for (var wi = 0; wi < customRules.whitelist.length; wi++) {
          if (customRules.whitelist[wi] && lower.indexOf(customRules.whitelist[wi]) !== -1) {
            whiteHit = customRules.whitelist[wi]; break;
          }
        }
        var detected = detectToolsAndRepos(text);
        var spamHits = [];
        var spamList = MOD_00_CONFIG.SPAM_KEYWORDS || [];
        for (var i = 0; i < spamList.length; i++) {
          if (lower.indexOf(spamList[i].toLowerCase()) !== -1) spamHits.push(spamList[i]);
        }
        if (/comment\s*["']?\.["']?|cmt\s*["']?1["']?|chấm\s*nhận|ib\s*gửi|inbox\s*gửi|tặng\s*free/.test(lower)) {
          spamHits.push('mồi câu comment/inbox');
        }
        if (/\nreply\n|\nshare$/i.test(text) && text.length < 180) {
          return {
            route: 'PURE_SPAM',
            categoryCode: 'CAT_09',
            detectedTools: '',
            filterReason: 'Bình luận ngắn/rác FB (Reply/Share)',
            aiScore: 5,
            obviousSpam: true
          };
        }

        var hasTechSignal = detected.length > 0 || /vibe code|ai agent|prompt|github|api|mcp|automation|edtech|emi|clil|mmo|saas|workflow|code/.test(lower);

        if (spamHits.length > 0) {
          if (detected.length > 0) {
            return {
              route: 'LEAD_MAGNET',
              categoryCode: autoClassifyCategory(text),
              detectedTools: detected.join(', '),
              filterReason: 'Mồi câu (' + spamHits.slice(0, 2).join(', ') + ') nhưng có Tool/Repo thật',
              aiScore: 68,
              obviousSpam: false
            };
          }
          return {
            route: 'PURE_SPAM',
            categoryCode: 'CAT_09',
            detectedTools: '',
            filterReason: 'Spam/câu tương tác: ' + spamHits.slice(0, 2).join(', '),
            aiScore: 15,
            obviousSpam: true
          };
        }

        if (!hasTechSignal || text.length < 70) {
          return {
            route: 'PURE_SPAM',
            categoryCode: 'CAT_09',
            detectedTools: detected.join(', '),
            filterReason: text.length < 70 ? 'Bài quá ngắn (< 70 ký tự)' : 'Lạc đề (không thuộc 9 Đại Chủ Đề IT/AI/MMO)',
            aiScore: 22,
            obviousSpam: text.length < 55
          };
        }

        return {
          route: 'KNOWLEDGE_CARD',
          categoryCode: autoClassifyCategory(text),
          detectedTools: detected.join(', '),
          filterReason: whiteHit ? ('Ưu tiên Từ Khóa Vàng: ' + whiteHit) : 'Bài chất lượng cao (Auto Filter Pass)',
          aiScore: whiteHit ? 94 : 84,
          obviousSpam: false
        };
      }

      function parseRawIngestInput(rawText) {
        var trimmed = String(rawText || '').trim();
        if (!trimmed) return [];

        if (trimmed.charAt(0) === '{' || trimmed.charAt(0) === '[') {
          try {
            var parsed = JSON.parse(trimmed);
            var arr = Array.isArray(parsed) ? parsed : (Array.isArray(parsed.posts) ? parsed.posts : [parsed]);
            return arr.map(function (p) {
              var sUrl = String(p.sourceUrl || parsed.sourceUrl || '');
              var linkInfo = sUrl ? detectSocialLinkInfo(sUrl) : null;
              return {
                postId: String(p.postId || p.id || '').trim(),
                platform: String(p.platform || parsed.platform || (linkInfo && linkInfo.platform) || 'FACEBOOK_GROUP'),
                sourceName: String(p.sourceName || parsed.sourceName || (linkInfo && linkInfo.sourceName) || 'Social Radar'),
                sourceUrl: sUrl,
                authorName: String(p.authorName || p.author || 'Unknown'),
                postUrl: String(p.postUrl || p.url || sUrl || ''),
                content: String(p.content || p.text || p.postPreview || '').trim()
              };
            }).filter(function (x) { return x.content.length > 0; });
          } catch (e) {
            // fallback plain text split
          }
        }

        var blocks = trimmed.split(/\r?\n\s*---+\s*\r?\n/);
        return blocks.map(function (blk, idx) {
          return {
            postId: '',
            platform: 'FACEBOOK_GROUP',
            sourceName: 'Dán Thủ Công',
            sourceUrl: '',
            authorName: 'Bài #' + (idx + 1),
            postUrl: '',
            content: blk.trim()
          };
        }).filter(function (x) { return x.content.length > 0; });
      }

      function buildKnownDedupSets() {
        return Promise.all([
          MOD_02_STORAGE_ADAPTER.getAll('social_watchlist', true),
          MOD_02_STORAGE_ADAPTER.getAll('quarantine_items', true),
          MOD_02_STORAGE_ADAPTER.getAll('knowledge_cards', true)
        ]).then(function (res) {
          var knownIds = {};
          var knownHashes = {};

          (res[0] || []).forEach(function (w) {
            if (w.LastPostId) knownIds[String(w.LastPostId)] = true;
            try {
              var log = JSON.parse(String(w.DedupHashLogJson || '{}'));
              (log.ids || []).forEach(function (id) { knownIds[String(id)] = true; });
              (log.hashes || []).forEach(function (h) { knownHashes[String(h)] = true; });
            } catch (e) {}
          });
          (res[1] || []).forEach(function (q) {
            if (q.ContentHash) knownHashes[String(q.ContentHash)] = true;
          });
          (res[2] || []).forEach(function (c) {
            var h = computeContentHash120(c.RawSourcePreview || c.CoreSummary3Bullets || '');
            if (h) knownHashes[h] = true;
          });
          return { knownIds: knownIds, knownHashes: knownHashes };
        });
      }

      /* Smart Auto 2-Tier Classifier:
         1. Ray 0 dong chan ngay spam lo lieu (khong ton quota AI).
         2. Neu nguoi dung bat AI VA da nap Key -> gom lo 5 bai/luot cho AI doc sau cac bai con lai.
         3. Neu chua co Key -> hoan tat muot bang Tier 1 (0 bao loi). */
      function runSmartClassifyPosts(postsList, wantAi) {
        var aiReady = false;
        if (wantAi && MOD_03_AI_ADAPTER.getReadyKeysList) {
          aiReady = MOD_03_AI_ADAPTER.getReadyKeysList().length > 0;
        }
        var preResults = postsList.map(function (p) {
          return { post: p, decision: classifyPostTier1(p) };
        });
        if (!aiReady) {
          return Promise.resolve({ items: preResults, usedAi: false });
        }

        var obviousSpams = [];
        var needAi = [];
        for (var i = 0; i < preResults.length; i++) {
          if (preResults[i].decision.obviousSpam) obviousSpams.push(preResults[i]);
          else needAi.push(preResults[i].post);
        }

        if (needAi.length === 0) {
          return Promise.resolve({ items: preResults, usedAi: false });
        }

        return MOD_03_AI_ADAPTER.runBatch(needAi, 5, function (chunk, chunkNum, totalChunks) {
          var stEl = document.getElementById('socialIngestStatus');
          if (stEl) stEl.textContent = 'Lọc Thông Minh AI: đang xử lý lô ' + chunkNum + '/' + totalChunks + ' (' + chunk.length + ' bài)...';

          var promptItems = chunk.map(function (p, idx) {
            return 'BÀI ' + idx + ' (Nguồn: ' + (p.sourceName || '') + '):\n' + String(p.content || p.postPreview || '').substring(0, 900);
          }).join('\n\n===\n\n');

          var prompt = [
            'Hãy phân loại lô ' + chunk.length + ' bài mạng xã hội sau cho hệ thống học IT / Vibe Code / AI Agent / MMO EdTech EMI-CLIL.',
            'Mỗi bài chọn ĐÚNG 1 route: "KNOWLEDGE_CARD" (kiến thức kỹ thuật thực chất), "LEAD_MAGNET" (mồi câu nhưng có tên Tool AI hoặc link GitHub Repo thật), hoặc "PURE_SPAM" (spam, bán khóa học rỗng, bình luận rác, lạc đề).',
            'Trả về ĐÚNG mảng JSON gồm ' + chunk.length + ' phần tử:',
            '[{"index":0,"route":"KNOWLEDGE_CARD|LEAD_MAGNET|PURE_SPAM","categoryCode":"CAT_01..CAT_09","title":"Tiêu đề gọn <=80 ký tự","summary":"Tóm tắt 2-3 ý ngắn","detectedTools":"Tên Tool/Repo nếu có","reason":"Lý do ngắn","score":0-100}]',
            '\nNỘI DUNG LÔ BÀI:\n' + promptItems
          ].join('\n');

          return MOD_03_AI_ADAPTER.callAI({
            tier: 'FAST',
            jsonMode: true,
            maxTokens: 1800,
            prompt: prompt
          }).then(function (aiRes) {
            var m = String(aiRes.text || '').match(/\[[\s\S]*\]/);
            var arr = m ? JSON.parse(m[0]) : [];
            return chunk.map(function (post, idx) {
              var found = arr.find(function (x) { return Number(x.index) === idx; }) || arr[idx];
              var fb = classifyPostTier1(post);
              if (!found || !found.route) return { post: post, decision: fb };
              return {
                post: post,
                decision: {
                  route: String(found.route).toUpperCase(),
                  categoryCode: String(found.categoryCode || fb.categoryCode || 'CAT_09'),
                  title: String(found.title || ''),
                  summary: String(found.summary || ''),
                  detectedTools: String(found.detectedTools || fb.detectedTools || ''),
                  filterReason: String(found.reason || 'Lọc Thông Minh AI'),
                  aiScore: Number(found.score !== undefined ? found.score : fb.aiScore)
                }
              };
            });
          }).catch(function () {
            return chunk.map(function (post) { return { post: post, decision: classifyPostTier1(post) }; });
          });
        }).then(function (nested) {
          var flat = obviousSpams.slice();
          for (var j = 0; j < nested.length; j++) flat = flat.concat(nested[j] || []);
          return { items: flat, usedAi: true };
        });
      }

      /* 1 NUT DUY NHAT: Loc Thong Minh cho o dan thu cong */
      function runSmartIngestPipeline() {
        var rawText = document.getElementById('socialIngestInput').value;
        var stEl = document.getElementById('socialIngestStatus');
        var useAi = document.getElementById('chkSocialUseAi') ? document.getElementById('chkSocialUseAi').checked : true;

        var parsedPosts = parseRawIngestInput(rawText);
        if (parsedPosts.length === 0) {
          return MOD_01_CORE_UTILS.AppToast.show('Chưa có bài viết nào trong ô dán (bấm "Điền 4 Bài Mẫu Thử" để test ngay).', 'warn');
        }

        var btn = document.getElementById('btnSocialSmartFilter');
        if (btn) btn.disabled = true;
        stEl.textContent = 'Đang chạy chống trùng 2 lớp cho ' + parsedPosts.length + ' bài...';

        buildKnownDedupSets().then(function (dedup) {
          var uniquePosts = [];
          var blockedCount = 0;
          var newIds = [];
          var newHashes = [];

          for (var i = 0; i < parsedPosts.length; i++) {
            var p = parsedPosts[i];
            var h = computeContentHash120(p.content);
            p.contentHash = h;
            if ((p.postId && dedup.knownIds[p.postId]) || (h && dedup.knownHashes[h])) {
              blockedCount++;
              continue;
            }
            if (p.postId) { dedup.knownIds[p.postId] = true; newIds.push(p.postId); }
            if (h) { dedup.knownHashes[h] = true; newHashes.push(h); }
            uniquePosts.push(p);
          }

          state.sessionBlockedDups += blockedCount;

          if (uniquePosts.length === 0) {
            if (btn) btn.disabled = false;
            stEl.textContent = 'Chống trùng 2 lớp đã chặn sạch ' + blockedCount + '/' + parsedPosts.length + ' bài trùng!';
            MOD_01_CORE_UTILS.AppToast.show('Đã chặn ' + blockedCount + ' bài trùng (0 bài mới).', 'ok');
            render();
            return;
          }

          return runSmartClassifyPosts(uniquePosts, useAi).then(function (resPack) {
            var classifiedList = resPack.items || [];
            var cardsToSave = [];
            var quarToSave = [];
            var binACnt = 0;
            var binBCnt = 0;
            var now = MOD_01_CORE_UTILS.nowIso();

            for (var c = 0; c < classifiedList.length; c++) {
              var post = classifiedList[c].post;
              var dec = classifiedList[c].decision;

              if (dec.route === 'KNOWLEDGE_CARD') {
                var firstLine = post.content.split(/\r?\n/)[0].trim().substring(0, 88);
                cardsToSave.push({
                  CardUUID: MOD_01_CORE_UTILS.generateUUID(),
                  CategoryCode: dec.categoryCode || 'CAT_09',
                  SourceType: 'SOCIAL_' + post.platform,
                  SourceTitle: post.sourceName + ' (' + post.authorName + ')',
                  SourceUrl: post.postUrl || post.sourceUrl || '',
                  ConceptTitle: dec.title || firstLine || 'Bài từ ' + post.sourceName,
                  CoreSummary3Bullets: dec.summary || post.content.substring(0, 320),
                  ExtractedAssetsJson: JSON.stringify(MOD_04_TAB1_KNOWLEDGE.extractAssetsPreserved(post.content)),
                  PracticeStatus: 'NEW',
                  QualityScore: String(dec.aiScore || 82),
                  RawSourcePreview: post.content
                });
              } else {
                var bin = dec.route === 'LEAD_MAGNET' ? 'LEAD_MAGNET' : 'PURE_SPAM';
                if (bin === 'LEAD_MAGNET') binACnt++; else binBCnt++;
                quarToSave.push({
                  ItemUUID: MOD_01_CORE_UTILS.generateUUID(),
                  QuarantineBin: bin,
                  Platform: post.platform,
                  SourceName: post.sourceName,
                  AuthorName: post.authorName,
                  PostUrl: post.postUrl || post.sourceUrl || '',
                  ContentHash: post.contentHash,
                  PostPreview: post.content,
                  DetectedToolOrRepoNames: dec.detectedTools || '',
                  FilterReason: dec.filterReason || '',
                  AiScore: String(dec.aiScore !== undefined ? dec.aiScore : ''),
                  ReviewStatus: 'PENDING',
                  CapturedAt: now
                });
              }
            }

            // Cap nhat Watchlist & Tu dong tinh lai Auto Trust Score!
            var p0 = uniquePosts[0];
            var cleanSrcUrl = p0.sourceUrl ? normalizeSocialUrl(p0.sourceUrl) : '';
            var existingWatch = state.watchlist.find(function (w) {
              return (cleanSrcUrl && normalizeSocialUrl(w.SourceUrl) === cleanSrcUrl) || w.SourceName === p0.sourceName;
            });
            var dedupLog = { ids: [], hashes: [] };
            if (existingWatch && existingWatch.DedupHashLogJson) {
              try {
                var pl = JSON.parse(existingWatch.DedupHashLogJson);
                if (Array.isArray(pl.ids)) dedupLog.ids = pl.ids;
                if (Array.isArray(pl.hashes)) dedupLog.hashes = pl.hashes;
              } catch (e) {}
            }
            dedupLog.ids = dedupLog.ids.concat(newIds).slice(-500);
            dedupLog.hashes = dedupLog.hashes.concat(newHashes).slice(-500);

            var watchObj = existingWatch ? Object.assign({}, existingWatch) : {
              SourceUUID: MOD_01_CORE_UTILS.generateUUID(),
              Platform: p0.platform || 'FACEBOOK_GROUP',
              SourceName: p0.sourceName || 'Social Radar',
              SourceUrl: cleanSrcUrl,
              ScanSchedule: 'DAILY',
              IsActive: true,
              TotalCollected: 0,
              SpamCount: 0,
              ApprovedCount: 0
            };
            watchObj.LastScannedAt = now;
            if (newIds.length > 0) watchObj.LastPostId = newIds[0];
            watchObj.TotalCollected = Number(watchObj.TotalCollected || 0) + uniquePosts.length;
            watchObj.SpamCount = Number(watchObj.SpamCount || 0) + binBCnt;
            watchObj.BlockedDups = Number(watchObj.BlockedDups || 0) + blockedCount;
            watchObj.TrustScore = computeAutoTrustScore(watchObj).score;
            watchObj.DedupHashLogJson = JSON.stringify(dedupLog);

            var batchId = cardsToSave.length ? MOD_04_TAB1_KNOWLEDGE.startNewBatchId() : '';
            return Promise.all([
              cardsToSave.length ? MOD_04_TAB1_KNOWLEDGE.bulkPutDeduplicatedCards(cardsToSave, batchId) : Promise.resolve({ added: 0 }),
              quarToSave.length ? MOD_02_STORAGE_ADAPTER.bulkPut('quarantine_items', quarToSave) : Promise.resolve(0),
              MOD_02_STORAGE_ADAPTER.put('social_watchlist', watchObj)
            ]).then(function (saveRes) {
              if (btn) btn.disabled = false;
              var addedCards = (saveRes[0] && saveRes[0].added) ? saveRes[0].added : 0;
              stEl.textContent = 'Xong (' + (resPack.usedAi ? '0đ + AI' : '0đ') + ')! Chặn ' + blockedCount + ' trùng | Tab 1 (NEW): +' + addedCards + ' | Ngăn A: +' + binACnt + ' | Ngăn B: +' + binBCnt;
              MOD_01_CORE_UTILS.AppToast.show('Lọc xong! Tab 1: +' + addedCards + ' NEW | Ngăn A: +' + binACnt + ' | Ngăn B: +' + binBCnt + ' | Chặn trùng: ' + blockedCount, 'ok');
              MOD_04_TAB1_KNOWLEDGE.reload();
              reload();
              MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
            });
          });
        }).catch(function (err) {
          if (btn) btn.disabled = false;
          stEl.textContent = 'Lỗi lọc: ' + err.message;
          MOD_01_CORE_UTILS.AppToast.show('Lỗi lọc: ' + err.message, 'err');
        });
      }

      /* Smart Re-Filter cho toan bo bai PENDING dang co trong Khu Cach Ly (dung khi bam nut hoac sau khi Pull tu Sheets) */
      function runSmartReFilterPending(useAiOverride) {
        return MOD_02_STORAGE_ADAPTER.getAll('quarantine_items', false).then(function (allQ) {
          var pending = (allQ || []).filter(function (q) {
            return String(q.ReviewStatus || 'PENDING').toUpperCase() === 'PENDING';
          });
          if (pending.length === 0) return { total: 0, tab1: 0, binA: 0, binB: 0 };

          var wantAi = useAiOverride !== undefined
            ? useAiOverride
            : (document.getElementById('chkSocialUseAi') ? document.getElementById('chkSocialUseAi').checked : true);

          var pseudoPosts = pending.map(function (it) {
            return {
              _origItem: it,
              content: String(it.PostPreview || ''),
              sourceName: it.SourceName || 'Social',
              authorName: it.AuthorName || '',
              platform: it.Platform || 'FACEBOOK_GROUP',
              postUrl: it.PostUrl || ''
            };
          });

          return runSmartClassifyPosts(pseudoPosts, wantAi).then(function (pack) {
            var cardsToAdd = [];
            var updatedQuar = [];
            var binA = 0;
            var binB = 0;
            var srcSpamDelta = {};

            for (var i = 0; i < pack.items.length; i++) {
              var orig = Object.assign({}, pack.items[i].post._origItem);
              var dec = pack.items[i].decision;
              var txt = String(orig.PostPreview || '');

              if (dec.route === 'KNOWLEDGE_CARD') {
                var cleanTxt = cleanSocialPostText(txt);
                var newCardId = MOD_01_CORE_UTILS.generateUUID();
                cardsToAdd.push({
                  CardUUID: newCardId,
                  SourceItemUUID: orig.ItemUUID || '',
                  CategoryCode: dec.categoryCode || 'CAT_09',
                  SourceType: 'SOCIAL_' + (orig.Platform || 'FB'),
                  SourceTitle: (orig.SourceName || 'Social') + (orig.AuthorName ? (' (' + cleanAuthorDisplay(orig.AuthorName) + ')') : ''),
                  SourceUrl: orig.PostUrl || '',
                  ConceptTitle: pickCleanTitle(dec.title, cleanTxt, 'Bài từ Social'),
                  CoreSummary3Bullets: cleanSocialPostText(dec.summary || cleanTxt.substring(0, 420)),
                  ExtractedAssetsJson: JSON.stringify(MOD_04_TAB1_KNOWLEDGE.extractAssetsPreserved(cleanTxt)),
                  PracticeStatus: 'NEW',
                  QualityScore: String(dec.aiScore || 82),
                  RawSourcePreview: cleanTxt,
                  FeedOrder: Number(orig.FeedOrder || 0),
                  ArchiveUrl: orig.ArchiveUrl || '',
                  PostPublishedAt: orig.PostPublishedAt || '',
                  ImageDriveUrlsJson: orig.ImageDriveUrlsJson || '',
                  CapturedAt: orig.CapturedAt || MOD_01_CORE_UTILS.nowIso()
                });
                orig.ReviewStatus = 'APPROVED';
                orig.LinkedCardUUID = newCardId;
                orig.IsDeleted = true;
              } else {
                orig.QuarantineBin = dec.route === 'LEAD_MAGNET' ? 'LEAD_MAGNET' : 'PURE_SPAM';
                orig.DetectedToolOrRepoNames = dec.detectedTools || '';
                orig.FilterReason = dec.filterReason || 'Đã lọc thông minh';
                orig.AiScore = String(dec.aiScore !== undefined ? dec.aiScore : '');
                if (orig.QuarantineBin === 'PURE_SPAM') {
                  binB++;
                  srcSpamDelta[orig.SourceName || ''] = (srcSpamDelta[orig.SourceName || ''] || 0) + 1;
                } else {
                  binA++;
                }
              }
              updatedQuar.push(orig);
            }

            var batchId = cardsToAdd.length ? MOD_04_TAB1_KNOWLEDGE.startNewBatchId() : '';
            var saveCardsJob = cardsToAdd.length
              ? MOD_04_TAB1_KNOWLEDGE.bulkPutDeduplicatedCards(cardsToAdd, batchId)
              : Promise.resolve({ added: 0, skippedDuplicates: 0 });

            return saveCardsJob.then(function (cardStat) {
              var added = Number((cardStat && cardStat.added) || 0);
              var skippedDups = Number((cardStat && cardStat.skippedDuplicates) || 0);
              if (skippedDups > 0) state.sessionBlockedDups += skippedDups;
              return MOD_02_STORAGE_ADAPTER.bulkPut('quarantine_items', updatedQuar).then(function () {
                if (binB > 0 && binA === 0) state.activeBin = 'PURE_SPAM';
                return { total: pending.length, tab1: added, skippedDups: skippedDups, binA: binA, binB: binB, usedAi: pack.usedAi };
              });
            });
          });
        });
      }

      /* Nem hang loat link vao Watchlist: Tu nhan dien 5 nhom, chong trung URL, tu khoi tao Auto Trust Score */
      function importBulkWatchlistLinks() {
        var ta = document.getElementById('wlBulkInput');
        var raw = ta ? String(ta.value || '').trim() : '';
        if (!raw) {
          var qOne = document.getElementById('wlQuickSingleInput');
          if (qOne && String(qOne.value || '').trim()) { raw = String(qOne.value || '').trim(); qOne.value = ''; }
        }
        var parsed = parseBulkSocialLinks(raw);
        if (parsed.length === 0) {
          return MOD_01_CORE_UTILS.AppToast.show('Không tìm thấy link Facebook hoặc Threads hợp lệ nào! (Bấm "Link Mẫu" để xem ví dụ).', 'warn');
        }

        var existingUrlSet = {};
        state.watchlist.forEach(function (w) {
          if (w.SourceUrl) existingUrlSet[normalizeSocialUrl(w.SourceUrl).toLowerCase()] = true;
        });

        var toAdd = [];
        var dupCount = 0;
        var groupCounts = {};

        for (var i = 0; i < parsed.length; i++) {
          var item = parsed[i];
          var key = item.sourceUrl.toLowerCase();
          if (existingUrlSet[key]) {
            dupCount++;
            continue;
          }
          existingUrlSet[key] = true;
          groupCounts[item.platform] = (groupCounts[item.platform] || 0) + 1;
          toAdd.push({
            SourceUUID: MOD_01_CORE_UTILS.generateUUID(),
            Platform: item.platform,
            SourceName: item.sourceName,
            SourceUrl: item.sourceUrl,
            TrustScore: 75,
            ScanSchedule: 'DAILY',
            IsActive: true,
            LastScannedAt: '',
            LastPostId: '',
            TotalCollected: 0,
            SpamCount: 0,
            ApprovedCount: 0,
            BlockedDups: 0,
            DedupHashLogJson: '{"ids":[],"hashes":[]}'
          });
        }

        if (toAdd.length === 0) {
          return MOD_01_CORE_UTILS.AppToast.show('Tất cả ' + dupCount + ' link đều đã có sẵn trong Watchlist (đã chặn trùng)!', 'info');
        }

        MOD_02_STORAGE_ADAPTER.bulkPut('social_watchlist', toAdd).then(function () {
          if (ta) ta.value = '';
          var summary = Object.keys(groupCounts).map(function (k) {
            return (PLATFORM_META[k] ? PLATFORM_META[k].short : k) + ': +' + groupCounts[k];
          }).join(', ');
          MOD_01_CORE_UTILS.FlightRecorder.record('ACTION', 'WL_BULK_IMPORT', 'Added ' + toAdd.length + ' (' + summary + ')');
          MOD_01_CORE_UTILS.AppToast.show('Đã tự phân nhóm & lưu ' + toAdd.length + ' nguồn (' + summary + ')' + (dupCount ? (' | Chặn ' + dupCount + ' link trùng') : '') + '!', 'ok');
          state.activePlatformFilter = 'ALL';
          reload().then(triggerWatchlistAutoBackup);
          MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
        });
      }

      function adjustSourceTrustOnReview(sourceName, isApproved) {
        if (!sourceName) return;
        var found = state.watchlist.find(function (w) { return w.SourceName === sourceName; });
        if (!found) return;
        if (isApproved) found.ApprovedCount = Number(found.ApprovedCount || 0) + 1;
        else found.SpamCount = Number(found.SpamCount || 0) + 1;
        found.TrustScore = computeAutoTrustScore(found).score;
        MOD_02_STORAGE_ADAPTER.put('social_watchlist', found).catch(function () {});
      }

      function approveQuarantineItem(item) {
        if (!item) return;
        var text = String(item.PostPreview || '');
        var firstLine = text.split(/\r?\n/)[0].trim().substring(0, 88);
        var card = {
          CardUUID: MOD_01_CORE_UTILS.generateUUID(),
          CategoryCode: autoClassifyCategory(text),
          SourceType: 'SOCIAL_' + (item.Platform || 'FB'),
          SourceTitle: (item.SourceName || 'Social') + (item.AuthorName ? (' (' + item.AuthorName + ')') : ''),
          SourceUrl: item.PostUrl || '',
          ConceptTitle: firstLine || ('Bài duyệt cứu từ ' + (item.SourceName || 'Social')),
          CoreSummary3Bullets: text.substring(0, 340),
          ExtractedAssetsJson: JSON.stringify(MOD_04_TAB1_KNOWLEDGE.extractAssetsPreserved(text)),
          PracticeStatus: 'NEW',
          RawSourcePreview: text,
          FeedOrder: Number(item.FeedOrder || 0),
          ArchiveUrl: item.ArchiveUrl || '',
          CapturedAt: item.CapturedAt || MOD_01_CORE_UTILS.nowIso()
        };
        item.ReviewStatus = 'APPROVED';
        item.IsDeleted = true;
        adjustSourceTrustOnReview(item.SourceName, true);

        var batchId = MOD_04_TAB1_KNOWLEDGE.startNewBatchId();
        Promise.all([
          MOD_04_TAB1_KNOWLEDGE.bulkPutDeduplicatedCards([card], batchId),
          MOD_02_STORAGE_ADAPTER.put('quarantine_items', item)
        ]).then(function () {
          MOD_01_CORE_UTILS.AppToast.show('Đã duyệt cứu bài sang Tab 1 Học Tập (' + card.CategoryCode + ' — gắn NEW)!', 'ok');
          MOD_04_TAB1_KNOWLEDGE.reload();
          reload();
          MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
          MOD_02_STORAGE_ADAPTER.callGasBackend({ action: 'manageQuarantine', subAction: 'approve', itemUuid: item.ItemUUID }).catch(function () {});
        });
      }

      function sendQuarantineRepoToTab3(item) {
        if (!item) return;
        var repoHint = String(item.DetectedToolOrRepoNames || '').trim();
        var ghLinks = (String(item.PostPreview || '').match(/(?:https?:\/\/)?(?:www\.)?github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+/gi) || []);
        var payloadText = ghLinks.length > 0 ? ghLinks.join('\n') : repoHint;
        item.ReviewStatus = 'SENT_TO_REPO_LAB';
        item.IsDeleted = true;
        adjustSourceTrustOnReview(item.SourceName, true);

        MOD_02_STORAGE_ADAPTER.put('quarantine_items', item).then(function () {
          MOD_01_CORE_UTILS.EventBus.emit('SEND_REPO_TO_LAB', { repoText: payloadText });
          reload();
          MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
          MOD_02_STORAGE_ADAPTER.callGasBackend({ action: 'manageQuarantine', subAction: 'sendToRepoLab', itemUuid: item.ItemUUID }).catch(function () {});
        });
      }

      /* V3.2.2: XOA SACH TRIET DE (APP IDB + CACHE LOCALSTORAGE + SHEETS + DRIVE 0E + DEDUP LOG) */
      function scrubLinksFromLocalCaches(textBody, removedId) {
        if (removedId && state.seenPostMap && state.seenPostMap[removedId]) {
          delete state.seenPostMap[removedId];
          try { MOD_01_CORE_UTILS.safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.TAB2_SEEN_POSTS || 'vam_v1_tab2_seen_posts', JSON.stringify(state.seenPostMap)); } catch (e) {}
        }
        var urls = MOD_01_CORE_UTILS.LinkHighlighter.extractAllUrls(textBody || '');
        if (urls.length === 0) return;
        var lowSet = {};
        urls.forEach(function (u) { lowSet[u.toLowerCase().replace(/\/+$/, '')] = true; });
        try {
          var pKey = MOD_00_CONFIG.STORAGE_KEYS.TAB3_PENDING_REPOS;
          var pArr = JSON.parse(MOD_01_CORE_UTILS.safeStorage.get(pKey, '[]')) || [];
          var pClean = pArr.filter(function (x) {
            var uStr = (typeof x === 'string' ? x : (x && x.url) || '').toLowerCase().replace(/\/+$/, '');
            return !lowSet[uStr];
          });
          if (pClean.length !== pArr.length) MOD_01_CORE_UTILS.safeStorage.set(pKey, JSON.stringify(pClean));
        } catch (e2) {}
      }

      function deleteQuarantineItem(item) {
        if (!item) return;
        var postUrl = String(item.PostUrl || '');
        var cHash = String(item.ContentHash || '');
        var archUrl = String(item.ArchiveUrl || '');
        scrubLinksFromLocalCaches(item.PostPreview || '', item.ItemUUID);

        // Xoa that trong IndexedDB (ca quarantine_items lan the knowledge_cards cung URL neu co!)
        var matchingCardIds = (state.socialCardsAll || []).filter(function (c) {
          return postUrl && c.SourceUrl && String(c.SourceUrl).toLowerCase() === postUrl.toLowerCase();
        }).map(function (c) { return c.CardUUID; });

        Promise.all([
          MOD_02_STORAGE_ADAPTER.hardDelete('quarantine_items', item.ItemUUID),
          MOD_02_STORAGE_ADAPTER.hardDeleteMany('knowledge_cards', matchingCardIds),
          (typeof MOD_16_SUPER_BRAIN !== 'undefined' && MOD_16_SUPER_BRAIN.purgeAtomsBySourceRef ? MOD_16_SUPER_BRAIN.purgeAtomsBySourceRef([item.ItemUUID].concat(matchingCardIds), postUrl) : Promise.resolve(0)),
          MOD_02_STORAGE_ADAPTER.callGasBackend({
            action: 'hardDeleteSocialPost',
            itemUuid: item.ItemUUID,
            cardUuid: matchingCardIds[0] || '',
            postUrl: postUrl,
            contentHash: cHash,
            archiveUrl: archUrl,
            imageDriveUrls: parseSavedPostImagesJson(item.ImageDriveUrlsJson),
            keepTombstone: true
          }).catch(function () { return { ok: false }; })
        ]).then(function (res) {
          recordLocalTombstone([item.ItemUUID], [cHash]);
          var srv = res[3] || {};
          MOD_01_CORE_UTILS.AppToast.show(
            'ĐÃ XÓA SẠCH BÀI VIẾT khỏi App, Cache, Sheets' + (srv.trashedDriveFiles > 0 ? (' & ' + srv.trashedDriveFiles + ' file Drive 0E') : ' & Drive') + '!',
            'ok'
          );
          reload();
          if (typeof MOD_04_TAB1_KNOWLEDGE !== 'undefined' && MOD_04_TAB1_KNOWLEDGE.reload) MOD_04_TAB1_KNOWLEDGE.reload();
          if (typeof MOD_06_TAB3_REPO_LAB !== 'undefined' && MOD_06_TAB3_REPO_LAB.reload) MOD_06_TAB3_REPO_LAB.reload();
          MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
        });
      }

      function hardDeleteApprovedSocialCard(card) {
        if (!card) return;
        var postUrl = String(card.SourceUrl || '');
        var archUrl = String(card.ArchiveUrl || '');
        var rawText = String(card.RawSourcePreview || card.CoreSummary3Bullets || '');
        var cHash = computeContentHash120(rawText);
        scrubLinksFromLocalCaches(rawText, card.CardUUID);

        var matchingQIds = (state.quarantineAll || []).filter(function (q) {
          return (postUrl && q.PostUrl && String(q.PostUrl).toLowerCase() === postUrl.toLowerCase())
            || (cHash && q.ContentHash === cHash);
        }).map(function (q) { return q.ItemUUID; });

        Promise.all([
          MOD_02_STORAGE_ADAPTER.hardDelete('knowledge_cards', card.CardUUID),
          MOD_02_STORAGE_ADAPTER.hardDeleteMany('quarantine_items', matchingQIds),
          (typeof MOD_16_SUPER_BRAIN !== 'undefined' && MOD_16_SUPER_BRAIN.purgeAtomsBySourceRef ? MOD_16_SUPER_BRAIN.purgeAtomsBySourceRef([card.CardUUID].concat(matchingQIds), postUrl) : Promise.resolve(0)),
          MOD_02_STORAGE_ADAPTER.callGasBackend({
            action: 'hardDeleteSocialPost',
            cardUuid: card.CardUUID,
            itemUuid: matchingQIds[0] || '',
            postUrl: postUrl,
            contentHash: cHash,
            archiveUrl: archUrl,
            imageDriveUrls: parseSavedPostImagesJson(card.ImageDriveUrlsJson),
            keepTombstone: true
          }).catch(function () { return { ok: false }; })
        ]).then(function (res) {
          recordLocalTombstone([card.CardUUID].concat(matchingQIds), [cHash]);
          var srv = res[3] || {};
          MOD_01_CORE_UTILS.AppToast.show(
            'ĐÃ XÓA SẠCH BÀI ĐÃ DUYỆT khỏi Tab 1, Tab 2, Cache, Sheets' + (srv.trashedDriveFiles > 0 ? (' & ' + srv.trashedDriveFiles + ' file Drive 0E') : ' & Drive') + '!',
            'ok'
          );
          reload();
          if (typeof MOD_04_TAB1_KNOWLEDGE !== 'undefined' && MOD_04_TAB1_KNOWLEDGE.reload) MOD_04_TAB1_KNOWLEDGE.reload();
          if (typeof MOD_06_TAB3_REPO_LAB !== 'undefined' && MOD_06_TAB3_REPO_LAB.reload) MOD_06_TAB3_REPO_LAB.reload();
          MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
        });
      }

      function openHardDeleteSourceAllModal(srcObj) {
        if (!srcObj) return MOD_01_CORE_UTILS.AppToast.show('Hãy chọn 1 nguồn cụ thể trước!', 'warn');
        var qIds = (state.quarantineAll || []).filter(function (q) { return doesRecordBelongToSource(q, srcObj); }).map(function (q) { return q.ItemUUID; });
        var cIds = (state.socialCardsAll || []).filter(function (c) { return doesRecordBelongToSource(c, srcObj); }).map(function (c) { return c.CardUUID; });
        var totalCnt = qIds.length + cIds.length;
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;

        MOD_01_CORE_UTILS.AppModal.open({
          title: 'XÓA SẠCH ALL BÀI — ' + srcObj.SourceName,
          bodyHtml:
            '<p style="margin-top:0;color:#b91c1c;font-weight:800;">Thao tác này sẽ XÓA SẠCH NHƯ CHƯA TỒN TẠI toàn bộ dữ liệu của nguồn "' + esc(srcObj.SourceName) + '":</p>' +
            '<ul style="font-size:13px;padding-left:18px;margin:6px 0;">' +
              '<li>Xóa sạch <strong>' + totalCnt + ' bài viết</strong> (' + cIds.length + ' bài đã vào Tab 1 + ' + qIds.length + ' bài trong Khu Cách Ly) khỏi IndexedDB &amp; Cache trình duyệt.</li>' +
              '<li>Xóa sạch toàn bộ dòng của nguồn này trên <strong>Google Sheets</strong> (Tab 1, Tab 3 &amp; Reset sạch lịch sử chống trùng DedupLog để có thể cào mới lại 100%).</li>' +
              '<li>Chuyển toàn bộ thư mục &amp; file lưu trữ của nguồn này trong <strong>Google Drive (0E_SOCIAL_ARCHIVE)</strong> vào Thùng rác Drive!</li>' +
            '</ul>' +
            '<label style="display:flex;align-items:center;gap:6px;margin-top:8px;font-size:12.5px;cursor:pointer;">' +
              '<input type="checkbox" id="chkHardDelSourceRowToo"> Xóa luôn cả dòng nguồn "' + esc(srcObj.SourceName) + '" khỏi Danh Sách Theo Dõi bên trái' +
            '</label>',
          buttons: [
            { label: 'Hủy', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } },
            {
              label: 'XÓA SẠCH 100% MỌI NƠI',
              cls: 'btn btn-red',
              onClick: function () {
                var delSrcToo = Boolean(document.getElementById('chkHardDelSourceRowToo') && document.getElementById('chkHardDelSourceRowToo').checked);
                MOD_01_CORE_UTILS.AppModal.close();
                MOD_01_CORE_UTILS.AppToast.show('Đang dọn sạch toàn bộ bài của "' + srcObj.SourceName + '" trên App, Sheets & Drive 0E...', 'info');

                // Scrub links cua nguon nay khoi Pending Repo / Seen Cache
                (state.quarantineAll || []).forEach(function (q) { if (doesRecordBelongToSource(q, srcObj)) scrubLinksFromLocalCaches(q.PostPreview || '', q.ItemUUID); });
                (state.socialCardsAll || []).forEach(function (c) { if (doesRecordBelongToSource(c, srcObj)) scrubLinksFromLocalCaches(c.RawSourcePreview || '', c.CardUUID); });

                var wlJob = delSrcToo
                  ? MOD_02_STORAGE_ADAPTER.hardDelete('social_watchlist', srcObj.SourceUUID)
                  : (function () {
                      srcObj.TotalCollected = 0; srcObj.SpamCount = 0; srcObj.LastPostId = ''; srcObj.DedupHashLogJson = '{"ids":[],"hashes":[]}';
                      return MOD_02_STORAGE_ADAPTER.put('social_watchlist', srcObj);
                    })();

                Promise.all([
                  MOD_02_STORAGE_ADAPTER.hardDeleteMany('quarantine_items', qIds),
                  MOD_02_STORAGE_ADAPTER.hardDeleteMany('knowledge_cards', cIds),
                  wlJob,
                  MOD_02_STORAGE_ADAPTER.callGasBackend({
                    action: 'hardDeleteSocialSourceAll',
                    sourceUuid: srcObj.SourceUUID,
                    sourceName: srcObj.SourceName,
                    sourceUrl: srcObj.SourceUrl || '',
                    deleteSourceToo: delSrcToo
                  }).catch(function () { return { ok: false }; })
                ]).then(function (res) {
                  var srv = res[3] || {};
                  if (delSrcToo && state.selectedSourceUuid === srcObj.SourceUUID) state.selectedSourceUuid = 'ALL';
                  MOD_01_CORE_UTILS.AppToast.show(
                    'HOÀN TẤT XÓA SẠCH "' + srcObj.SourceName + '"! (App: ' + totalCnt + ' bài | Drive 0E: ' + Number(srv.trashedDriveItems || 0) + ' mục đã dọn sạch như chưa tồn tại!)',
                    'ok'
                  );
                  reload();
                  if (typeof MOD_04_TAB1_KNOWLEDGE !== 'undefined' && MOD_04_TAB1_KNOWLEDGE.reload) MOD_04_TAB1_KNOWLEDGE.reload();
                  if (typeof MOD_06_TAB3_REPO_LAB !== 'undefined' && MOD_06_TAB3_REPO_LAB.reload) MOD_06_TAB3_REPO_LAB.reload();
                  MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
                });
              }
            }
          ]
        });
      }

      function deleteAllInCurrentBin() {
        var binItems = getPendingItemsByBin(state.activeBin);
        if (binItems.length === 0) return MOD_01_CORE_UTILS.AppToast.show('Ngăn này hiện đã trống sạch.', 'info');
        var binLabel = state.activeBin === 'LEAD_MAGNET' ? 'Ngăn A (Có Tool/Repo)' : 'Ngăn B (Spam / Lạc Đề)';
        MOD_01_CORE_UTILS.AppModal.confirm(
          'Xác nhận XÓA ALL — ' + binLabel,
          'Bạn chắc chắn muốn xóa toàn bộ ' + binItems.length + ' bài đang chờ duyệt trong ' + binLabel + '? (Ngăn kia không bị ảnh hưởng.)',
          function () {
            var updated = binItems.map(function (it) {
              var copy = Object.assign({}, it);
              copy.ReviewStatus = 'DELETED';
              copy.IsDeleted = true;
              return copy;
            });
            MOD_02_STORAGE_ADAPTER.bulkPut('quarantine_items', updated).then(function () {
              MOD_01_CORE_UTILS.AppToast.show('Đã dọn sạch ' + updated.length + ' bài trong ' + binLabel + '!', 'ok');
              reload();
              MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
              MOD_02_STORAGE_ADAPTER.callGasBackend({ action: 'manageQuarantine', subAction: 'deleteAllBin', quarantineBin: state.activeBin }).catch(function () {});
            });
          }
        );
      }

      /* V3.2.1: Xoa dau tieng Viet tao slug so khop "Code Web Không Khó" === "codewebkhongkho" */
      function toAsciiCompactSlug(str) {
        return String(str || '')
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/đ/g, 'd').replace(/Đ/g, 'd')
          .toLowerCase()
          .replace(/[^a-z0-9]/g, '');
      }

      function isFacebookUiChromeJunk(txt) {
        var t = String(txt || '').trim();
        if (!t || t.length < 18) return true;
        if (/^Notifications\s*All\s*Unread/i.test(t) || /See previous notifications/i.test(t)) return true;
        if (/^Thông báo\s*Tất cả\s*Chưa đọc/i.test(t) || /Xem thông báo trước đó/i.test(t)) return true;
        if (/You['’]re featured on .+ weekly engagement list/i.test(t) && /Unread/i.test(t)) return true;
        return false;
      }

      function canonicalizeFbSourceUrlClient(rawUrl) {
        var s = normalizeSocialUrl(rawUrl);
        if (!s) return '';
        var mPost = s.match(/^(https?:\/\/www\.facebook\.com\/[^\/]+)\/(?:posts|videos|reels|reel|photos|permalink)/i);
        if (mPost) return mPost[1];
        var mGrp = s.match(/^(https?:\/\/www\.facebook\.com\/groups\/[^\/]+)/i);
        if (mGrp) return mGrp[1];
        return s;
      }

      function detectPlatformFromUrl(rawUrl) {
        var u = String(rawUrl || '').toLowerCase();
        if (u.indexOf('threads.') !== -1) return 'THREADS';
        if (u.indexOf('/groups/') !== -1) return 'FACEBOOK_GROUP';
        if (u.indexOf('/saved') !== -1) return 'FACEBOOK_SAVED';
        if (u.indexOf('profile.php') !== -1) return 'FACEBOOK_PROFILE';
        return 'FACEBOOK_PAGE';
      }

      function deduplicateWatchlistList(rows) {
        var byKey = {};
        var merged = [];
        var redundantIds = [];

        var realPagesCount = (rows || []).filter(function (x) {
          var n = String(x.SourceName || '').trim();
          return n && !/^(facebook|threads|\(\d+\)\s*facebook)$/i.test(n);
        }).length;

        (rows || []).forEach(function (w) {
          var cleanNm = String(w.SourceName || '').replace(/^\(\d+\)\s*/, '').trim();
          var canonU = canonicalizeFbSourceUrlClient(w.SourceUrl || '');
          // Neu day la dong nguon gia "Facebook" (sinh ra do tab title cu) va da co nguon that -> tu bo qua/gop sach!
          if (/^(facebook|threads)$/i.test(cleanNm) && (!canonU || /^https?:\/\/www\.facebook\.com\/?$/i.test(canonU)) && realPagesCount > 0) {
            if (w.SourceUUID) redundantIds.push(w.SourceUUID);
            return;
          }
          if (canonU) w.SourceUrl = canonU;
          // Chuan hoa Platform de KHONG BAO GIO bi tang hinh (VD: 'FACEBOOK' -> 'FACEBOOK_PAGE' / 'FACEBOOK_GROUP'!)
          var rawP = String(w.Platform || '').toUpperCase().trim();
          if (PLATFORM_ORDER.indexOf(rawP) === -1) {
            w.Platform = detectPlatformFromUrl(canonU || w.SourceUrl || '') || 'FACEBOOK_PAGE';
          }
          if (/^(facebook|threads)$/i.test(cleanNm) && canonU) {
            var mp = canonU.match(/facebook\.com\/([^\/?#]+)/i);
            if (mp) w.SourceName = 'Page: ' + mp[1];
          }
          var urlKey = canonU ? ('u:' + canonU.toLowerCase()) : '';
          var nameKey = 'n:' + String(w.SourceName || '').toLowerCase().replace(/\s+/g, ' ').trim();
          var key = (urlKey && byKey[urlKey]) ? urlKey : (byKey[nameKey] ? nameKey : (urlKey || nameKey));

          if (!byKey[key]) {
            byKey[key] = Object.assign({}, w);
            if (urlKey) byKey[urlKey] = byKey[key];
            if (nameKey) byKey[nameKey] = byKey[key];
            merged.push(byKey[key]);
          } else {
            var keep = byKey[key];
            if (Number(w.TotalCollected || 0) > Number(keep.TotalCollected || 0)) {
              if (w.SourceName && w.SourceName.indexOf('Group: ') !== 0) keep.SourceName = w.SourceName;
              keep.TotalCollected = Math.max(Number(keep.TotalCollected || 0), Number(w.TotalCollected || 0));
              keep.LastPostId = w.LastPostId || keep.LastPostId;
              keep.LastScannedAt = w.LastScannedAt || keep.LastScannedAt;
              if (w.DedupHashLogJson && w.DedupHashLogJson.length > String(keep.DedupHashLogJson || '').length) {
                keep.DedupHashLogJson = w.DedupHashLogJson;
              }
            } else if (keep.SourceName && keep.SourceName.indexOf('Group: ') === 0 && w.SourceName && w.SourceName.indexOf('Group: ') !== 0) {
              keep.SourceName = w.SourceName;
            }
            if (!keep.SourceUrl && w.SourceUrl) keep.SourceUrl = w.SourceUrl;
            keep.SpamCount = Math.max(Number(keep.SpamCount || 0), Number(w.SpamCount || 0));
            keep.ApprovedCount = Math.max(Number(keep.ApprovedCount || 0), Number(w.ApprovedCount || 0));
            keep.TrustScore = computeAutoTrustScore(keep).score;
            if (w.SourceUUID && w.SourceUUID !== keep.SourceUUID) redundantIds.push(w.SourceUUID);
          }
        });
        return { unique: merged, redundantIds: redundantIds };
      }

      function doesRecordBelongToSource(rec, sourceObj) {
        if (!sourceObj) return true;
        var sName = String(sourceObj.SourceName || '').toLowerCase().trim();
        var sUrl = sourceObj.SourceUrl ? normalizeSocialUrl(sourceObj.SourceUrl).toLowerCase() : '';
        var sSlug = '';
        if (sUrl) {
          var m = sUrl.match(/\/groups\/([^\/?#]+)/i) || sUrl.match(/facebook\.com\/([^\/?#]+)/i) || sUrl.match(/threads\.(?:net|com)\/(@?[^\/?#]+)/i);
          if (m) sSlug = m[1].toLowerCase();
        }
        var rName = String(rec.SourceName || rec.SourceTitle || '').toLowerCase().trim();
        var rAuthor = String(rec.AuthorName || '').toLowerCase().trim();
        var rUrl = String(rec.PostUrl || rec.SourceUrl || '').toLowerCase();
        if (sUrl && rUrl && rUrl.indexOf(sUrl) !== -1) return true;
        if (sSlug && sSlug.length >= 4 && rUrl && rUrl.indexOf(sSlug) !== -1) return true;
        if (sName && rName && (rName === sName || rName.indexOf(sName) === 0 || sName.indexOf(rName) === 0)) return true;
        if (sSlug && sSlug.length >= 4 && rName && rName.indexOf(sSlug) !== -1) return true;
        // So khop thong minh bo dau tieng Viet: "Code Web Không Khó" <-> "codewebkhongkho"!
        var sAscii = toAsciiCompactSlug(sSlug || sName.replace(/^(page|group|profile|fb saved|threads):\s*/i, ''));
        var rAsciiAll = toAsciiCompactSlug(rName + ' ' + rAuthor + ' ' + rUrl);
        if (sAscii && sAscii.length >= 4 && rAsciiAll.indexOf(sAscii) !== -1) return true;
        return false;
      }

      function getSelectedSourceObj() {
        if (!state.selectedSourceUuid || state.selectedSourceUuid === 'ALL') return null;
        return state.watchlist.find(function (w) { return w.SourceUUID === state.selectedSourceUuid; }) || null;
      }

      function getApprovedSocialCardsForSource(sourceObj) {
        return state.socialCardsAll.filter(function (c) {
          if (sourceObj && !doesRecordBelongToSource(c, sourceObj)) return false;
          if (state.searchQuery) {
            var hay = (String(c.ConceptTitle || '') + ' ' + String(c.SourceTitle || '') + ' ' + String(c.CoreSummary3Bullets || '')).toLowerCase();
            if (hay.indexOf(state.searchQuery) === -1) return false;
          }
          return true;
        });
      }

      function getCountsForSourceObj(sourceObj) {
        var appr = state.socialCardsAll.filter(function (c) { return doesRecordBelongToSource(c, sourceObj); }).length;
        var binA = 0, binB = 0;
        state.quarantineAll.forEach(function (q) {
          if (String(q.ReviewStatus || 'PENDING').toUpperCase() !== 'PENDING') return;
          if (!doesRecordBelongToSource(q, sourceObj)) return;
          if (String(q.QuarantineBin || 'LEAD_MAGNET').toUpperCase() === 'PURE_SPAM') binB++;
          else binA++;
        });
        return { approved: appr, binA: binA, binB: binB, total: appr + binA + binB };
      }

      function renderSyncAuditBanner() {
        var box = document.getElementById('tab2SyncAuditBanner');
        var txtEl = document.getElementById('tab2SyncAuditText');
        if (!box || !txtEl) return;
        var localAppr = state.socialCardsAll.length;
        var localBinA = getPendingItemsByBin('LEAD_MAGNET', true).length;
        var localBinB = getPendingItemsByBin('PURE_SPAM', true).length;
        var localTotal = localAppr + localBinA + localBinB;
        var srv = state.lastServerStats;
        if (!srv) {
          txtEl.innerHTML =
            'Đối soát số liệu: <strong>App (IDB) đang có ' + localTotal + ' bài</strong> (' + localAppr + ' Hay + ' + (localBinA + localBinB) + ' Cách ly) — bấm <strong>Đối Soát &amp; Bù Bài Từ Sheets</strong> để kiểm tra 1-1 với Google Sheets!';
          box.style.background = '#f8fafc';
          box.style.borderColor = '#cbd5e1';
          return;
        }
        var srvUniqueTotal = Number(srv.quarantinePending || 0) + Number(srv.socialCardsCount || 0);
        var diff = srvUniqueTotal - localTotal;
        var isMatch = Math.abs(diff) === 0;
        var colorStyle = isMatch ? 'color:#047857;' : 'color:#b45309;';
        box.style.background = isMatch ? '#f0fdf4' : '#fffbeb';
        box.style.borderColor = isMatch ? '#86efac' : '#f59e0b';
        txtEl.innerHTML =
          'Đối soát 1-1: <strong>App (IDB) = ' + localTotal + ' bài</strong> (' + localAppr + ' Hay + ' + (localBinA + localBinB) + ' Cách ly) | ' +
          '<strong>Google Sheets = ' + srvUniqueTotal + ' bài</strong> (' + Number(srv.quarantinePending || 0) + ' Tab 3 + ' + Number(srv.socialCardsCount || 0) + ' Tab 1 | Chặn trùng: ' + Number(srv.blockedDupsTotal || 0) + ') | ' +
          '<strong style="' + colorStyle + '">' + (isMatch ? '✓ KHỚP 100%' : (diff > 0 ? ('⚠ Thiếu ' + diff + ' bài so với Sheets (bấm Bù Bài)') : ('App nhiều hơn Sheets ' + Math.abs(diff) + ' bài (chưa bấm Đồng Bộ 2 Chiều)'))) + '</strong>';
      }

      function normalizeQuarBin(rawBin) {
        var b = String(rawBin || 'LEAD_MAGNET').toUpperCase().trim();
        if (b === 'BIN_A_TOOL_CANDIDATE' || b === 'LEAD_MAGNET') return 'LEAD_MAGNET';
        if (b === 'BIN_B_JUNK' || b === 'PURE_SPAM') return 'PURE_SPAM';
        return 'LEAD_MAGNET';
      }

      function pullAndAutoFilterFromSheets(isSilentBackground, forceReconcile) {
        if (state.autoSyncBusy) return Promise.resolve({ skipped: true });
        var nowMs = Date.now();
        if (isSilentBackground && !forceReconcile && (nowMs - state.lastAutoSyncMs < 8000)) return Promise.resolve({ skipped: true });

        state.autoSyncBusy = true;
        state.lastAutoSyncMs = nowMs;
        var btn = document.getElementById('btnSocialPullGas');
        var btnRec = document.getElementById('btnTab2ReconcileSheets');
        if (!isSilentBackground && btn) { btn.disabled = true; btn.textContent = 'Đang đồng bộ...'; }
        if (forceReconcile && btnRec) { btnRec.disabled = true; btnRec.textContent = 'Đang đối soát...'; }

        return Promise.all([
          MOD_02_STORAGE_ADAPTER.callGasBackend({
            action: 'syncData', mode: 'pull', stores: ['social_watchlist', 'quarantine_items', 'knowledge_cards']
          }),
          MOD_02_STORAGE_ADAPTER.callGasBackend({ action: 'getSocialSyncStats' }).catch(function () { return null; })
        ]).then(function (pairRes) {
          var res = pairRes[0];
          var statsRes = pairRes[1];
          if (statsRes && statsRes.ok) state.lastServerStats = statsRes;
          if (!res || !res.ok) throw new Error((res && res.error) || 'Không kéo được dữ liệu từ Sheets.');

          var wlRaw = (res.data && res.data.social_watchlist) || [];
          var wl = wlRaw.map(function (w) {
            var copy = Object.assign({}, w);
            var rp = String(copy.Platform || '').toUpperCase().trim();
            if (PLATFORM_ORDER.indexOf(rp) === -1) copy.Platform = detectPlatformFromUrl(copy.SourceUrl || '');
            return copy;
          });
          var qi = (res.data && res.data.quarantine_items) || [];
          var kc = (res.data && res.data.knowledge_cards) || [];

          if (!state.lastServerStats) {
            var qPendCnt = qi.filter(function (x) { return x && x.ItemUUID && String(x.ReviewStatus || 'PENDING').toUpperCase() === 'PENDING'; }).length;
            var kSocCnt = kc.filter(function (c) {
              if (!c || !c.CardUUID || c.IsDeleted === true || String(c.IsDeleted).toUpperCase() === 'TRUE') return false;
              var st = String(c.SourceType || '').toUpperCase();
              return st.indexOf('SOCIAL_') === 0 || st.indexOf('FACEBOOK') !== -1 || st.indexOf('THREADS') !== -1 || st.indexOf('REDDIT') !== -1;
            }).length;
            state.lastServerStats = {
              ok: true,
              quarantinePending: qPendCnt,
              quarantineTotal: qi.length,
              socialCardsCount: kSocCnt,
              blockedDupsTotal: wl.reduce(function (acc, w) { return acc + Number(w.BlockedDups || 0); }, 0)
            };
          }

          return Promise.all([
            MOD_02_STORAGE_ADAPTER.getAll('quarantine_items', true),
            MOD_02_STORAGE_ADAPTER.getAll('social_watchlist', false),
            MOD_02_STORAGE_ADAPTER.getAll('knowledge_cards', true)
          ]).then(function (localCur) {
            var localQMap = {};
            (localCur[0] || []).forEach(function (x) { localQMap[x.ItemUUID] = x; });
            var localKAll = localCur[2] || [];
            var localKMap = {};
            var localActiveKByUrl = {};
            var localActiveKByHash = {};
            var localActiveKBySrcItem = {};
            localKAll.forEach(function (x) {
              localKMap[x.CardUUID] = x;
              var isDel = x.IsDeleted === true || String(x.IsDeleted).toUpperCase() === 'TRUE';
              if (!isDel) {
                if (x.SourceItemUUID) localActiveKBySrcItem[String(x.SourceItemUUID)] = x;
                if (x.SourceUrl) localActiveKByUrl[String(x.SourceUrl).toLowerCase().replace(/\/+$/, '')] = x;
                var kh = computeContentHash120(x.RawSourcePreview || x.CoreSummary3Bullets || '');
                if (kh) localActiveKByHash[kh] = x;
              }
            });

            var newlyArrivedQ = [];
            var patchedCards = [];
            var restoredLostCount = 0;

            for (var i = 0; i < qi.length; i++) {
              var srvItem = qi[i];
              if (!srvItem || !srvItem.ItemUUID || isFacebookUiChromeJunk(srvItem.PostPreview || '')) continue;
              var srvStatus = String(srvItem.ReviewStatus || 'PENDING').toUpperCase();
              var local = localQMap[srvItem.ItemUUID];

              // Backfill ngay dang / anh Drive / ArchiveUrl cho the Tab 1 tuong ung neu dang thieu
              var srvUrlKey = String(srvItem.PostUrl || '').toLowerCase().replace(/\/+$/, '');
              var srvHashKey = computeContentHash120(cleanSocialPostText(srvItem.PostPreview || ''));
              var matchCard = localActiveKBySrcItem[srvItem.ItemUUID] || (srvUrlKey && localActiveKByUrl[srvUrlKey]) || (srvHashKey && localActiveKByHash[srvHashKey]);
              if (matchCard) {
                var cardNeedsPatch = false;
                if (!matchCard.PostPublishedAt && srvItem.PostPublishedAt) { matchCard.PostPublishedAt = srvItem.PostPublishedAt; cardNeedsPatch = true; }
                if (!matchCard.ImageDriveUrlsJson && srvItem.ImageDriveUrlsJson) { matchCard.ImageDriveUrlsJson = srvItem.ImageDriveUrlsJson; cardNeedsPatch = true; }
                if (!matchCard.ArchiveUrl && srvItem.ArchiveUrl) { matchCard.ArchiveUrl = srvItem.ArchiveUrl; cardNeedsPatch = true; }
                if (!matchCard.FeedOrder && srvItem.FeedOrder) { matchCard.FeedOrder = Number(srvItem.FeedOrder || 0); cardNeedsPatch = true; }
                if (cardNeedsPatch) patchedCards.push(matchCard);
              }

              if (!local) {
                if (srvStatus === 'PENDING') {
                  srvItem.QuarantineBin = normalizeQuarBin(srvItem.QuarantineBin);
                  newlyArrivedQ.push(srvItem);
                }
              } else if (forceReconcile && srvStatus === 'PENDING') {
                // Neu truoc do bai bi an o local (APPROVED + IsDeleted) nhung KHONG he co mat trong Tab 1 -> phuc hoi ngay!
                var localDel = local.IsDeleted === true || String(local.IsDeleted).toUpperCase() === 'TRUE';
                if (localDel && !matchCard && String(local.ReviewStatus || '').toUpperCase() !== 'DELETED') {
                  var restored = Object.assign({}, srvItem, {
                    QuarantineBin: normalizeQuarBin(srvItem.QuarantineBin),
                    ReviewStatus: 'PENDING',
                    IsDeleted: false
                  });
                  newlyArrivedQ.push(restored);
                  restoredLostCount++;
                } else if (!localDel) {
                  var qDirty = false;
                  var updQ = Object.assign({}, local);
                  if (!updQ.PostPublishedAt && srvItem.PostPublishedAt) { updQ.PostPublishedAt = srvItem.PostPublishedAt; qDirty = true; }
                  if (!updQ.ImageDriveUrlsJson && srvItem.ImageDriveUrlsJson) { updQ.ImageDriveUrlsJson = srvItem.ImageDriveUrlsJson; qDirty = true; }
                  if (!updQ.ArchiveUrl && srvItem.ArchiveUrl) { updQ.ArchiveUrl = srvItem.ArchiveUrl; qDirty = true; }
                  if (qDirty) newlyArrivedQ.push(updQ);
                }
              }
            }

            var newlyArrivedK = [];
            for (var k = 0; k < kc.length; k++) {
              var srvCard = kc[k];
              if (!srvCard || !srvCard.CardUUID) continue;
              if (!localKMap[srvCard.CardUUID]) {
                newlyArrivedK.push(srvCard);
              } else {
                var locK = localKMap[srvCard.CardUUID];
                var kDirty = false;
                if (!locK.PostPublishedAt && srvCard.PostPublishedAt) { locK.PostPublishedAt = srvCard.PostPublishedAt; kDirty = true; }
                if (!locK.ImageDriveUrlsJson && srvCard.ImageDriveUrlsJson) { locK.ImageDriveUrlsJson = srvCard.ImageDriveUrlsJson; kDirty = true; }
                if (!locK.ArchiveUrl && srvCard.ArchiveUrl) { locK.ArchiveUrl = srvCard.ArchiveUrl; kDirty = true; }
                if (kDirty) patchedCards.push(locK);
              }
            }

            var putTasks = [];
            if (wl.length > 0) putTasks.push(MOD_02_STORAGE_ADAPTER.bulkPut('social_watchlist', wl));
            if (newlyArrivedQ.length > 0) putTasks.push(MOD_02_STORAGE_ADAPTER.bulkPut('quarantine_items', newlyArrivedQ));
            var allKToPut = newlyArrivedK.concat(patchedCards);
            if (allKToPut.length > 0) putTasks.push(MOD_02_STORAGE_ADAPTER.bulkPut('knowledge_cards', allKToPut));

            return Promise.all(putTasks).then(function () {
              if (isSilentBackground && !forceReconcile && newlyArrivedQ.length === 0 && patchedCards.length === 0) {
                return { total: 0, tab1: 0, binA: 0, binB: 0, restoredLostCount: 0, silentNoChange: true };
              }
              return runSmartReFilterPending().then(function (fltRes) {
                fltRes.restoredLostCount = restoredLostCount;
                fltRes.patchedMeta = patchedCards.length;
                return fltRes;
              });
            });
          });
        }).then(function (flt) {
          state.autoSyncBusy = false;
          if (!isSilentBackground && btn) { btn.disabled = false; btn.textContent = 'Đồng Bộ Ngay'; }
          if (forceReconcile && btnRec) { btnRec.disabled = false; btnRec.textContent = 'Đối Soát & Bù Bài Từ Sheets'; }
          if (flt && flt.silentNoChange) return reload().then(function () { return flt; });
          if (flt && (flt.total > 0 || flt.restoredLostCount > 0 || flt.patchedMeta > 0)) {
            MOD_01_CORE_UTILS.AppToast.show(
              (forceReconcile ? 'ĐỐI SOÁT XONG! ' : (isSilentBackground ? 'AUTO-SYNC: ' : 'Đồng bộ xong! ')) +
              'Nhận ' + Number(flt.total || 0) + ' bài -> Tab 1: +' + Number(flt.tab1 || 0) +
              (flt.restoredLostCount ? (' | Khôi phục bài ẩn: +' + flt.restoredLostCount) : '') +
              (flt.patchedMeta ? (' | Bù ngày/ảnh: ' + flt.patchedMeta) : '') +
              ' | Ngăn A: ' + Number(flt.binA || 0) + ' | Ngăn B: ' + Number(flt.binB || 0),
              'ok'
            );
          } else if (!isSilentBackground) {
            MOD_01_CORE_UTILS.AppToast.show('Đã đối soát xong với Google Sheets — không có bài mới bị thiếu!', 'info');
          }
          MOD_04_TAB1_KNOWLEDGE.reload();
          MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
          return reload().then(function () { return flt; });
        }).catch(function (err) {
          state.autoSyncBusy = false;
          if (!isSilentBackground && btn) { btn.disabled = false; btn.textContent = 'Đồng Bộ Ngay'; }
          if (forceReconcile && btnRec) { btnRec.disabled = false; btnRec.textContent = 'Đối Soát & Bù Bài Từ Sheets'; }
          if (!isSilentBackground) MOD_01_CORE_UTILS.AppToast.show('Lỗi đồng bộ Social: ' + err.message, 'err');
          return { error: err.message };
        });
      }

      function syncAutoSyncButtonUI() {
        var b = document.getElementById('btnSocialAutoSyncToggle');
        if (!b) return;
        b.className = state.autoSyncEnabled ? 'btn btn-green' : 'btn';
        b.textContent = state.autoSyncEnabled ? 'Tự Nhận Bài FB: BẬT' : 'Tự Nhận Bài FB: TẮT';
      }

      function setupLiveAutoSyncHooks() {
        state.autoSyncEnabled = MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.SOCIAL_AUTO_SYNC, 'true') !== 'false';
        syncAutoSyncButtonUI();

        document.addEventListener('visibilitychange', function () {
          if (!document.hidden && state.autoSyncEnabled) pullAndAutoFilterFromSheets(true);
        });
        window.addEventListener('focus', function () {
          if (state.autoSyncEnabled) pullAndAutoFilterFromSheets(true);
        });
        if (state.autoSyncTimer) clearInterval(state.autoSyncTimer);
        state.autoSyncTimer = setInterval(function () {
          if (!document.hidden && state.autoSyncEnabled) {
            var tab2El = document.getElementById('tab2');
            if (tab2El && tab2El.classList.contains('active')) pullAndAutoFilterFromSheets(true);
          }
        }, 25000);
      }

      function getPendingItemsByBin(binName, ignoreSourceFilter) {
        var selSrc = ignoreSourceFilter ? null : getSelectedSourceObj();
        return state.quarantineAll.filter(function (q) {
          var st = String(q.ReviewStatus || 'PENDING').toUpperCase();
          if (st !== 'PENDING') return false;
          if (binName && normalizeQuarBin(q.QuarantineBin) !== binName) return false;
          if (selSrc && !doesRecordBelongToSource(q, selSrc)) return false;
          if (state.searchQuery) {
            var hay = (String(q.SourceName || '') + ' ' + String(q.AuthorName || '') + ' ' + String(q.PostPreview || '') + ' ' + String(q.DetectedToolOrRepoNames || '')).toLowerCase();
            if (hay.indexOf(state.searchQuery) === -1) return false;
          }
          return true;
        });
      }

      function updateTab2StepLights(hasSources, pendingCount) {
        var s1 = document.getElementById('t2StepPill1');
        var s2 = document.getElementById('t2StepPill2');
        var s3 = document.getElementById('t2StepPill3');
        if (!s1 || !s2 || !s3) return;
        [s1, s2, s3].forEach(function (el) { el.classList.remove('active', 'done'); });
        if (!hasSources) {
          s1.classList.add('active');
        } else if (pendingCount > 0) {
          s1.classList.add('done');
          s2.classList.add('done');
          s3.classList.add('active');
        } else {
          s1.classList.add('done');
          s2.classList.add('active');
        }
      }

      function renderPlatformChips() {
        var box = document.getElementById('tab2PlatformChips');
        if (!box) return;
        var counts = {};
        state.watchlist.forEach(function (w) {
          var p = String(w.Platform || '').toUpperCase();
          if (PLATFORM_ORDER.indexOf(p) === -1) p = detectPlatformFromUrl(w.SourceUrl || '');
          counts[p] = (counts[p] || 0) + 1;
        });

        var html = '<button type="button" class="cat-chip-btn ' + (state.activePlatformFilter === 'ALL' ? 'active' : '') + '" data-wl-plat="ALL">' +
          'Tất cả (' + state.watchlist.length + ')</button>';

        for (var i = 0; i < PLATFORM_ORDER.length; i++) {
          var code = PLATFORM_ORDER[i];
          var meta = PLATFORM_META[code];
          var c = counts[code] || 0;
          html += '<button type="button" class="cat-chip-btn ' + (state.activePlatformFilter === code ? 'active' : '') + '" data-wl-plat="' + code + '">' +
            MOD_01_CORE_UTILS.escapeHtmlSafe(meta.short) + ' (' + c + ')</button>';
        }
        box.innerHTML = html;

        var btns = box.querySelectorAll('[data-wl-plat]');
        for (var b = 0; b < btns.length; b++) {
          btns[b].onclick = function () {
            state.activePlatformFilter = this.getAttribute('data-wl-plat');
            render();
          };
        }
      }

      function reload() {
        loadSeenPostMap();
        return Promise.all([
          MOD_02_STORAGE_ADAPTER.getAll('social_watchlist', false),
          MOD_02_STORAGE_ADAPTER.getAll('quarantine_items', false),
          MOD_02_STORAGE_ADAPTER.getAll('knowledge_cards', false)
        ]).then(function (res) {
          var dedupedWl = deduplicateWatchlistList(res[0] || []);
          state.watchlist = dedupedWl.unique;
          if (dedupedWl.redundantIds.length > 0) {
            dedupedWl.redundantIds.forEach(function (rid) {
              MOD_02_STORAGE_ADAPTER.softDelete('social_watchlist', rid).catch(function () {});
            });
            MOD_02_STORAGE_ADAPTER.bulkPut('social_watchlist', dedupedWl.unique).catch(function () {});
          }
          var rawQuar = res[1] || [];
          var cleanQuar = [];
          rawQuar.forEach(function (qItem) {
            if (isFacebookUiChromeJunk(qItem.PostPreview || '')) {
              MOD_02_STORAGE_ADAPTER.softDelete('quarantine_items', qItem.ItemUUID).catch(function () {});
            } else { cleanQuar.push(qItem); }
          });
          state.quarantineAll = cleanQuar.sort(function (a, b) {
            return String(b.CapturedAt || '').localeCompare(String(a.CapturedAt || ''));
          });
          state.socialCardsAll = (res[2] || []).filter(function (c) {
            var st = String(c.SourceType || '').toUpperCase();
            return st.indexOf('SOCIAL_') === 0 || st.indexOf('FACEBOOK') !== -1 || st.indexOf('THREADS') !== -1 || st.indexOf('REDDIT') !== -1;
          }).sort(function (a, b) {
            return String(b.UpdatedAt || b.CreatedAt || '').localeCompare(String(a.UpdatedAt || a.CreatedAt || ''));
          });
          render();
        });
      }

      function setSearch(q) {
        state.searchQuery = String(q || '').trim().toLowerCase();
        state.page = 1;
        render();
      }

      /* Gom toan bo link GitHub xuat hien trong cac bai dang hien thi -> 1-Click gui sang Tab 3 */
      function extractAllGithubMetaFromEntries(entries) {
        var found = [];
        var seen = {};
        var ghRe = /(?:https?:\/\/)?(?:www\.)?github\.com\/([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+)/gi;
        (entries || []).forEach(function (entry) {
          var txt = '';
          var srcName = '';
          var postTitle = '';
          var postUrl = '';
          if (entry.kind === 'APPROVED' && entry.data) {
            txt = String(entry.data.RawSourcePreview || '') + ' ' + String(entry.data.CoreSummary3Bullets || '') + ' ' + String(entry.data.SourceUrl || '');
            srcName = String(entry.data.SourceTitle || 'Tab 2');
            postTitle = String(entry.data.ConceptTitle || '').substring(0, 85);
            postUrl = String(entry.data.SourceUrl || '');
          } else if (entry.data) {
            txt = String(entry.data.PostPreview || '') + ' ' + String(entry.data.DetectedToolOrRepoNames || '');
            srcName = String(entry.data.SourceName || entry.data.AuthorName || 'Tab 2');
            postTitle = String(entry.data.PostPreview || '').split(/\r?\n/)[0].substring(0, 85);
            postUrl = String(entry.data.PostUrl || '');
          }
          var m;
          while ((m = ghRe.exec(txt)) !== null) {
            var fn = m[1].replace(/\.git$/i, '').replace(/[),.;]+$/, '');
            var key = fn.toLowerCase();
            if (!seen[key]) {
              seen[key] = true;
              found.push({
                url: 'https://github.com/' + fn,
                fullName: fn,
                sourceName: srcName,
                postTitle: postTitle,
                postUrl: postUrl,
                addedAt: MOD_01_CORE_UTILS.nowIso().slice(0, 10)
              });
            }
          }
        });
        return found.slice(0, 60);
      }

      function extractAllGithubUrlsFromEntries(entries) {
        return extractAllGithubMetaFromEntries(entries).map(function (x) { return x.url; });
      }

      function entryHasToolOrLink(entry) {
        var txt = '';
        if (entry.kind === 'APPROVED' && entry.data) {
          txt = String(entry.data.RawSourcePreview || '') + ' ' + String(entry.data.CoreSummary3Bullets || '');
        } else if (entry.data) {
          if (String(entry.data.DetectedToolOrRepoNames || '').trim()) return true;
          txt = String(entry.data.PostPreview || '');
        }
        return /github\.com|https?:\/\/|mcp|claude|gemini|n8n|supabase|pocketbase|notebooklm|cursor|ollama|prompt/i.test(txt);
      }

      /* 1-CLICK AI TOM TAT BAN TIN HOM NAY (Doc toi da 15 bai trong 1 luot AI -> doc trong 30 giay!) */
      function runAiDailyDigestForCurrentView(unifiedEntries, selSrc) {
        if (!unifiedEntries || unifiedEntries.length === 0) {
          return MOD_01_CORE_UTILS.AppToast.show('Chưa có bài viết nào trong danh sách để tóm tắt bản tin.', 'warn');
        }
        var panel = document.getElementById('tab2AiDigestPanel');
        var contentEl = document.getElementById('tab2AiDigestContent');
        var btn = document.getElementById('btnTab2AiDigest');
        if (!panel || !contentEl) return;

        var topEntries = unifiedEntries.slice(0, 15);
        var srcTitle = selSrc ? selSrc.SourceName : 'Tất cả nguồn Facebook / Threads';
        panel.classList.add('open');
        contentEl.textContent = 'Đang đọc nhanh ' + topEntries.length + ' bài từ "' + srcTitle + '" để tổng hợp Bản Tin 30 Giây...';
        if (btn) btn.disabled = true;

        var digestInput = topEntries.map(function (e, idx) {
          var body = e.kind === 'APPROVED'
            ? cleanSocialPostText(e.data.RawSourcePreview || e.data.CoreSummary3Bullets || '')
            : cleanSocialPostText(e.data.PostPreview || '');
          var author = e.kind === 'APPROVED' ? (e.data.SourceTitle || '') : cleanAuthorDisplay(e.data.AuthorName || '');
          return 'BÀI #' + (idx + 1) + ' (' + author + '):\n' + body.substring(0, 520);
        }).join('\n\n---\n\n');

        var prompt = [
          'Bạn là trợ lý tin tức công nghệ cho người không biết code (Low-Tech Vibe Coder, làm EdTech EMI/CLIL và AI Agent 0 đồng).',
          'Hãy đọc ' + topEntries.length + ' bài mạng xã hội dưới đây từ nguồn "' + srcTitle + '" và viết 1 BẢN TIN NGẮN GỌN ĐỌC TRONG 30 GIÂY bằng tiếng Việt thuần sạch (không dùng dấu ** thừa):',
          '1. 3 XU HƯỚNG / KIẾN THỨC ĐÁNG CHÚ Ý NHẤT HÔM NAY (3 gạch đầu dòng ngắn gọn, dễ hiểu).',
          '2. DANH SÁCH CÔNG CỤ AI & LINK GITHUB ĐƯỢC NHẮC TỚI (liệt kê rõ tên công cụ + link nếu có).',
          '3. GÓC NHÌN PHẢN BIỆN & CẢNH BÁO TỪ BÌNH LUẬN (tách riêng các bình luận chê lỗi, chỉ ra điểm yếu hoặc bẫy thổi phồng công cụ để tránh sập bẫy quảng cáo).',
          '4. 1 Ý TƯỞNG ÁP DỤNG NGAY (gợi ý cụ thể 1 việc làm được ngay trong 10 phút cho công việc hoặc App).',
          '\nNỘI DUNG CÁC BÀI:\n' + digestInput
        ].join('\n');

        MOD_03_AI_ADAPTER.callAI({ tier: 'SMART', maxTokens: 1600, prompt: prompt }).then(function (res) {
          if (btn) btn.disabled = false;
          state.lastDigestTitle = 'Bản Tin Social (' + MOD_01_CORE_UTILS.nowIso().slice(0, 10) + '): ' + srcTitle;
          state.lastDigestText = res.text;
          contentEl.textContent = res.text;
          MOD_01_CORE_UTILS.AppToast.show('Đã tóm tắt xong Bản Tin ' + topEntries.length + ' bài (' + res.elapsedMs + 'ms)!', 'ok');
        }).catch(function (err) {
          if (btn) btn.disabled = false;
          contentEl.textContent = 'Lỗi tạo Bản Tin AI: ' + err.message + ' (kiểm tra đã nạp Gemini API Key trong Phòng Máy).';
          MOD_01_CORE_UTILS.AppToast.show('Lỗi AI: ' + err.message, 'err');
        });
      }

      function render() {
        var selSrc = getSelectedSourceObj();
        if (state.selectedSourceUuid !== 'ALL' && !selSrc) state.selectedSourceUuid = 'ALL';

        var globalAppr = state.socialCardsAll.length;
        var globalBinA = getPendingItemsByBin('LEAD_MAGNET', true).length;
        var globalBinB = getPendingItemsByBin('PURE_SPAM', true).length;
        var totalBlocked = state.sessionBlockedDups;
        for (var w = 0; w < state.watchlist.length; w++) totalBlocked += Number(state.watchlist[w].BlockedDups || 0);

        var scopedAppr = getApprovedSocialCardsForSource(selSrc);
        var scopedBinA = getPendingItemsByBin('LEAD_MAGNET', false);
        var scopedBinB = getPendingItemsByBin('PURE_SPAM', false);
        var scopedAllCount = scopedAppr.length + scopedBinA.length + scopedBinB.length;

        updateTab2StepLights(state.watchlist.length > 0, globalBinA + globalBinB);
        renderPlatformChips();
        renderSyncAuditBanner();

        var setTxt = function (id, val) { var el = document.getElementById(id); if (el) el.textContent = String(val); };
        setTxt('tab2StatSources', state.watchlist.length);
        setTxt('tab2StatApproved', globalAppr);
        setTxt('tab2StatBinA', globalBinA);
        setTxt('tab2StatBinB', globalBinB);
        setTxt('tab2StatDedup', totalBlocked);

        setTxt('lblBinAllCount', scopedAllCount);
        setTxt('lblBinApprovedCount', scopedAppr.length);
        setTxt('lblBinACount', scopedBinA.length);
        setTxt('lblBinBCount', scopedBinB.length);

        var br = document.getElementById('badgeRadar');
        if (br) {
          br.textContent = String(globalBinA + globalBinB);
          br.className = (globalBinA + globalBinB) > 0 ? 'badge badge-amber' : 'badge';
        }

        var bannerTxt = document.getElementById('tab2ActiveSourceText');
        var btnShowAll = document.getElementById('btnTab2ShowAllSources');
        if (bannerTxt) {
          if (selSrc) {
            bannerTxt.innerHTML =
              'Đang lọc riêng nguồn: <strong>' + MOD_01_CORE_UTILS.escapeHtmlSafe(selSrc.SourceName) + '</strong> ' +
              '(<span style="color:var(--green);font-weight:700;">' + scopedAppr.length + ' Bài Hay Tab 1</span> | ' +
              '<span style="color:var(--primary);font-weight:700;">' + scopedBinA.length + ' Ngăn A</span> | ' +
              '<span style="color:var(--red);font-weight:700;">' + scopedBinB.length + ' Ngăn B</span>)';
          } else {
            bannerTxt.innerHTML =
              'Đang xem: <strong>Tất cả các nguồn (' + scopedAllCount + ' bài)</strong> — Bấm vào tên 1 Group/Page bên trái để xem riêng bài của nguồn đó!';
          }
        }
        if (btnShowAll) btnShowAll.style.display = selSrc ? 'inline-flex' : 'none';
        var btnHdSrc = document.getElementById('btnTab2HardDeleteSource');
        if (btnHdSrc) {
          btnHdSrc.style.display = selSrc ? 'inline-flex' : 'none';
          btnHdSrc.onclick = function () { if (selSrc) openHardDeleteSourceAllModal(selSrc); };
        }

        var btnAll = document.getElementById('btnBinAll');
        var btnAppr = document.getElementById('btnBinApproved');
        var btnA = document.getElementById('btnBinA');
        var btnB = document.getElementById('btnBinB');
        var btnDelAll = document.getElementById('btnQuarDeleteAll');
        if (btnAll) btnAll.className = state.activeBin === 'ALL' ? 'btn btn-primary' : 'btn';
        if (btnAppr) btnAppr.className = state.activeBin === 'APPROVED' ? 'btn btn-green' : 'btn';
        if (btnA) btnA.className = state.activeBin === 'LEAD_MAGNET' ? 'btn btn-primary' : 'btn';
        if (btnB) btnB.className = state.activeBin === 'PURE_SPAM' ? 'btn btn-red' : 'btn';
        if (btnDelAll) btnDelAll.style.display = (state.activeBin === 'LEAD_MAGNET' || state.activeBin === 'PURE_SPAM') ? 'inline-flex' : 'none';

        // Render Clickable Watchlist
        var wlBox = document.getElementById('tab2WatchlistContainer');
        if (wlBox) {
          var filteredWl = state.watchlist.filter(function (src) {
            if (state.activePlatformFilter !== 'ALL' && (src.Platform || 'FACEBOOK_PAGE') !== state.activePlatformFilter) return false;
            if (state.searchQuery) {
              var hay = (String(src.SourceName || '') + ' ' + String(src.SourceUrl || '')).toLowerCase();
              if (hay.indexOf(state.searchQuery) === -1) return false;
            }
            return true;
          });

          if (filteredWl.length === 0) {
            wlBox.innerHTML = '<div class="state-box"><p>Chưa có nguồn nào ở nhóm này. Dán link vào khung xanh ở trên rồi bấm <strong>+ Tự Phân Nhóm &amp; Lưu</strong>!</p></div>';
          } else {
            var wlHtml = '';
            for (var po = 0; po < PLATFORM_ORDER.length; po++) {
              var pCode = PLATFORM_ORDER[po];
              var itemsInPlat = filteredWl.filter(function (x) { var p = String(x.Platform || '').toUpperCase(); if (PLATFORM_ORDER.indexOf(p) === -1) p = detectPlatformFromUrl(x.SourceUrl || '') || 'FACEBOOK_PAGE'; return p === pCode; });
              if (itemsInPlat.length === 0) continue;
              var meta = PLATFORM_META[pCode] || { label: pCode };
              wlHtml += '<div class="wl-group-head"><span>' + MOD_01_CORE_UTILS.escapeHtmlSafe(meta.label) + ' (' + itemsInPlat.length + ')</span></div>';

              for (var idx = 0; idx < itemsInPlat.length; idx++) {
                var src = itemsInPlat[idx];
                var active = src.IsActive !== false && String(src.IsActive).toUpperCase() !== 'FALSE';
                var trust = computeAutoTrustScore(src);
                var counts = getCountsForSourceObj(src);
                var srcUid = MOD_01_CORE_UTILS.escapeHtmlSafe(src.SourceUUID);
                var isSelectedSrc = state.selectedSourceUuid === src.SourceUUID;

                wlHtml +=
                  '<div class="list-item wl-card-click ' + (isSelectedSrc ? 'selected' : '') + '" data-wl-select="' + srcUid + '">' +
                    '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">' +
                      (src.SourceUrl
                        ? '<a href="' + MOD_01_CORE_UTILS.escapeHtmlSafe(src.SourceUrl) + '" target="_blank" rel="noopener" data-wl-stop="1" title="Bấm mở thẳng link nguồn Facebook / Threads" style="font-size:13px;font-weight:700;color:var(--primary);text-decoration:none;word-break:break-word;">' + MOD_01_CORE_UTILS.escapeHtmlSafe(src.SourceName) + ' ↗</a>'
                        : '<strong style="font-size:13px;word-break:break-word;">' + MOD_01_CORE_UTILS.escapeHtmlSafe(src.SourceName) + '</strong>') +
                      '<span class="trust-pill trust-' + trust.tier + '" ' +
                        'data-tip-title="Auto Trust Score (Độ Uy Tín Tự Động)" ' +
                        'data-tip-what="' + MOD_01_CORE_UTILS.escapeHtmlSafe(trust.explain) + '" ' +
                        'data-tip-task="Tự động cập nhật theo tỷ lệ bài sạch và rác của nguồn này." ' +
                        'data-tip-outcome="Không cần tự gõ tay điểm tin cậy.">' + MOD_01_CORE_UTILS.escapeHtmlSafe(trust.badgeText) + '</span>' +
                    '</div>' +
                    '<div class="muted" style="margin-top:4px;display:flex;gap:6px;flex-wrap:wrap;">' +
                      '<span style="color:var(--green);font-weight:700;">Hay (Tab 1): ' + counts.approved + '</span>' +
                      '<span>|</span>' +
                      '<span style="color:var(--primary);font-weight:700;">Tool A: ' + counts.binA + '</span>' +
                      '<span>|</span>' +
                      '<span style="color:var(--red);font-weight:700;">Rác B: ' + counts.binB + '</span>' +
                    '</div>' +
                    '<div style="display:flex;gap:5px;margin-top:6px;flex-wrap:wrap;align-items:center;">' +
                      (src.SourceUrl ? '<a class="btn btn-primary" href="' + MOD_01_CORE_UTILS.escapeHtmlSafe(src.SourceUrl) + '" target="_blank" rel="noopener" data-wl-stop="1" style="text-decoration:none;padding:3px 7px;font-size:11px;">Mở Quét</a>' : '') +
                      '<select class="wl-mini-select" data-wl-retype="' + srcUid + '" data-wl-stop="1" title="Đổi nhóm nhanh">' +
                        PLATFORM_ORDER.map(function (c) {
                          return '<option value="' + c + '"' + ((src.Platform || 'FACEBOOK_PAGE') === c ? ' selected' : '') + '>' + PLATFORM_META[c].short + '</option>';
                        }).join('') +
                      '</select>' +
                      '<button type="button" class="btn" data-wl-toggle="' + srcUid + '" data-wl-stop="1" style="padding:3px 7px;font-size:11px;">' + (active ? 'Đang Bật' : 'Đang Tắt') + '</button>' +
                      '<button type="button" class="btn btn-red" data-wl-wipe="' + srcUid + '" data-wl-stop="1" style="padding:3px 7px;font-size:11px;" title="Xóa sạch 100% bài viết của nguồn này trên App, Sheets &amp; Drive 0E">Xóa ALL Bài</button>' +
                      '<button type="button" class="btn" data-wl-del="' + srcUid + '" data-wl-stop="1" style="padding:3px 7px;font-size:11px;">Xóa</button>' +
                    '</div>' +
                  '</div>';
              }
            }
            wlBox.innerHTML = wlHtml;

            var selCards = wlBox.querySelectorAll('[data-wl-select]');
            for (var sc = 0; sc < selCards.length; sc++) {
              selCards[sc].onclick = function (ev) {
                if (ev.target && ev.target.closest && ev.target.closest('[data-wl-stop]')) return;
                var uid = this.getAttribute('data-wl-select');
                state.selectedSourceUuid = (state.selectedSourceUuid === uid) ? 'ALL' : uid;
                state.activeBin = 'ALL';
                state.page = 1;
                render();
              };
            }
            var retypeSels = wlBox.querySelectorAll('[data-wl-retype]');
            for (var r = 0; r < retypeSels.length; r++) {
              retypeSels[r].onchange = function () {
                var uid = this.getAttribute('data-wl-retype');
                var s = state.watchlist.find(function (x) { return x.SourceUUID === uid; });
                if (!s) return;
                s.Platform = this.value;
                MOD_02_STORAGE_ADAPTER.put('social_watchlist', s).then(reload);
              };
            }
            var wlWipes = wlBox.querySelectorAll('[data-wl-wipe]');
            for (var ww = 0; ww < wlWipes.length; ww++) {
              wlWipes[ww].onclick = function (ev) {
                ev.stopPropagation();
                var uid = this.getAttribute('data-wl-wipe');
                var sObj = state.watchlist.find(function (x) { return x.SourceUUID === uid; });
                if (sObj) openHardDeleteSourceAllModal(sObj);
              };
            }
            var tBtns = wlBox.querySelectorAll('[data-wl-toggle]');
            for (var ti = 0; ti < tBtns.length; ti++) {
              tBtns[ti].onclick = function (ev) {
                ev.stopPropagation();
                var uid = this.getAttribute('data-wl-toggle');
                var s = state.watchlist.find(function (x) { return x.SourceUUID === uid; });
                if (!s) return;
                s.IsActive = !(s.IsActive !== false && String(s.IsActive).toUpperCase() !== 'FALSE');
                MOD_02_STORAGE_ADAPTER.put('social_watchlist', s).then(reload);
              };
            }
            var dBtns = wlBox.querySelectorAll('[data-wl-del]');
            for (var di = 0; di < dBtns.length; di++) {
              dBtns[di].onclick = function (ev) {
                ev.stopPropagation();
                var uid = this.getAttribute('data-wl-del');
                var s = state.watchlist.find(function (x) { return x.SourceUUID === uid; });
                if (!s) return;
                MOD_01_CORE_UTILS.AppModal.confirm('Xóa nguồn Watchlist', 'Xóa nguồn "' + s.SourceName + '" khỏi danh sách theo dõi?', function () {
                  MOD_02_STORAGE_ADAPTER.softDelete('social_watchlist', s.SourceUUID).then(reload);
                });
              };
            }
          }
        }

        // Render Right Panel (Unified 4 views)
        var qBox = document.getElementById('tab2QuarantineContainer');
        var pageInfo = document.getElementById('tab2PageInfo');
        if (!qBox) return;

        var unifiedList = [];
        if (state.activeBin === 'ALL' || state.activeBin === 'APPROVED') {
          scopedAppr.forEach(function (c) {
            unifiedList.push({
              kind: 'APPROVED',
              data: c,
              feedOrder: Number(c.FeedOrder || 9999),
              dayKey: String(c.CapturedAt || c.CreatedAt || c.UpdatedAt || '').slice(0, 10),
              tsKey: String(c.CapturedAt || c.CreatedAt || c.UpdatedAt || '')
            });
          });
        }
        if (state.activeBin === 'ALL' || state.activeBin === 'LEAD_MAGNET') {
          scopedBinA.forEach(function (q) {
            unifiedList.push({
              kind: 'QUARANTINE',
              data: q,
              feedOrder: Number(q.FeedOrder || 9999),
              dayKey: String(q.CapturedAt || '').slice(0, 10),
              tsKey: String(q.CapturedAt || '')
            });
          });
        }
        if (state.activeBin === 'ALL' || state.activeBin === 'PURE_SPAM') {
          scopedBinB.forEach(function (q) {
            unifiedList.push({
              kind: 'QUARANTINE',
              data: q,
              feedOrder: Number(q.FeedOrder || 9999),
              dayKey: String(q.CapturedAt || '').slice(0, 10),
              tsKey: String(q.CapturedAt || '')
            });
          });
        }

        // SAP XEP CHUAN THEO NGAY GIO DANG FB (MOI NHAT -> CU NHAT) / HOAC MOI CAO / THU TU #01->#15
        unifiedList.sort(function (a, b) {
          var mode = state.sortMode || 'published_desc';
          var aPub = String((a.data && a.data.PostPublishedAt) || '');
          var bPub = String((b.data && b.data.PostPublishedAt) || '');
          if (mode === 'published_desc') {
            var aEff = aPub || String(a.tsKey || '');
            var bEff = bPub || String(b.tsKey || '');
            if (aPub && bPub && aPub !== bPub) return bPub.localeCompare(aPub);
            if (aPub && !bPub) return -1;
            if (!aPub && bPub) return 1;
            if (aEff !== bEff) return bEff.localeCompare(aEff);
            return a.feedOrder - b.feedOrder;
          }
          if (mode === 'feed_order') {
            if (a.feedOrder !== b.feedOrder) return a.feedOrder - b.feedOrder;
            return b.tsKey.localeCompare(a.tsKey);
          }
          // captured_desc
          if (a.tsKey !== b.tsKey) return b.tsKey.localeCompare(a.tsKey);
          return a.feedOrder - b.feedOrder;
        });

        // Ap dung Bo Loc Tu Choi Theo Chu De (an bai Pentest/Game/Crypto/GPU... neu dang bat)
        state.lastExcludedTopicCount = 0;
        if (state.topicExcludeEnabled && state.topicExcludeKeywords.length > 0) {
          var beforeEx = unifiedList.length;
          unifiedList = unifiedList.filter(function (en) { return !shouldExcludeByTopic(getEntryRawText(en)); });
          state.lastExcludedTopicCount = beforeEx - unifiedList.length;
        }
        var exStatEl = document.getElementById('tab2TopicExcludeStat');
        if (exStatEl) exStatEl.textContent = state.topicExcludeEnabled ? ('Đang ẩn ' + state.lastExcludedTopicCount + ' bài lạc đề') : 'Đang tắt';

        // Gan nhan tu khoa chu de (1 bai co the co nhieu KW) & ve Tag Cloud ben trai truoc khi loc theo Tag
        unifiedList.forEach(function (en) { en._tags = extractPostTopicTags(getEntryRawText(en)); });
        renderTagCloudPanel(unifiedList);
        if (state.selectedTags.length > 0) {
          unifiedList = unifiedList.filter(function (en) {
            var tKeys = (en._tags || []).map(function (t) { return t.key; });
            return state.selectedTags.some(function (sk) { return tKeys.indexOf(sk) !== -1; });
          });
        }

        // Cap nhat danh sach link GitHub tim thay trong view hien tai -> bat nut 1-Click gui sang Tab 3!
        var ghMetaList = extractAllGithubMetaFromEntries(unifiedList);
        state.currentGhUrls = ghMetaList.map(function (x) { return x.url; });
        if (ghMetaList.length > 0) pushNewGithubLinksToTab3Inbox(state.currentGhUrls, ghMetaList);
        var aiAppUrlsFound = extractAllAiAppUrlsFromEntries(unifiedList);
        if (aiAppUrlsFound.length > 0) MOD_01_CORE_UTILS.EventBus.emit('REGISTER_PENDING_AI_APPS', { urls: aiAppUrlsFound });
        var videoItemsFound = extractAllVideoUrlsFromEntries(unifiedList);
        if (videoItemsFound.length > 0) MOD_01_CORE_UTILS.EventBus.emit('REGISTER_PENDING_VIDEOS', { items: videoItemsFound });
        state._lastRenderedEntries = unifiedList;
        var btnGhAll = document.getElementById('btnTab2SendAllGhTab3');
        var cntGhAll = document.getElementById('tab2GhFoundCount');
        if (cntGhAll) cntGhAll.textContent = String(state.currentGhUrls.length);
        if (btnGhAll) btnGhAll.style.display = state.currentGhUrls.length > 0 ? 'inline-flex' : 'none';

        var btnOnlyTool = document.getElementById('btnTab2FilterHasTool');
        if (btnOnlyTool) btnOnlyTool.className = state.onlyHasToolFilter ? 'btn btn-primary' : 'btn';
        if (state.onlyHasToolFilter) {
          unifiedList = unifiedList.filter(entryHasToolOrLink);
        }
        if (state.linkSearchQuery) {
          var lq = state.linkSearchQuery;
          unifiedList = unifiedList.filter(function (en) {
            var rawT = en.kind === 'APPROVED'
              ? String(en.data.RawSourcePreview || '') + ' ' + String(en.data.SourceUrl || '')
              : String(en.data.PostPreview || '') + ' ' + String(en.data.DetectedToolOrRepoNames || '');
            var urlsIn = MOD_01_CORE_UTILS.LinkHighlighter.extractAllUrls(rawT);
            return urlsIn.some(function (u) { return u.toLowerCase().indexOf(lq) !== -1; });
          });
        }

        state._lastFilteredEntries = unifiedList.slice();
        var btnLinksOnly = document.getElementById('btnTab2LinksOnlyView');
        if (btnLinksOnly) btnLinksOnly.className = state.linksOnlyMode ? 'btn btn-primary' : 'btn';

        var totalPages = Math.max(1, Math.ceil(unifiedList.length / MOD_00_CONFIG.PAGE_SIZE));
        if (state.page > totalPages) state.page = totalPages;
        if (pageInfo) pageInfo.textContent = 'Trang ' + state.page + '/' + totalPages;
        document.getElementById('btnTab2Prev').disabled = (state.page <= 1);
        document.getElementById('btnTab2Next').disabled = (state.page >= totalPages);

        if (unifiedList.length === 0) {
          state.selectedItemId = null;
          qBox.innerHTML =
            '<div class="state-box">' +
              '<h4>Chưa có bài viết nào ở bộ lọc này</h4>' +
              '<p>' + (selSrc
                ? ('Nguồn <strong>' + MOD_01_CORE_UTILS.escapeHtmlSafe(selSrc.SourceName) + '</strong> chưa có bài nào ở mục này. Bấm <strong>Mở Quét</strong> để chạy Tampermonkey v3.0 — App sẽ tự động kéo về!')
                : 'Khi bạn quét bài trên Facebook bằng Tampermonkey v3.0, chỉ cần quay lại tab App — chế độ <strong>Auto-Sync Live</strong> sẽ tự động kéo &amp; lọc bài về đây!') + '</p>' +
            '</div>';
          return;
        }

        var start = (state.page - 1) * MOD_00_CONFIG.PAGE_SIZE;
        var pageItems = unifiedList.slice(start, start + MOD_00_CONFIG.PAGE_SIZE);
        var firstQuar = pageItems.find(function (x) { return x.kind === 'QUARANTINE'; });
        if (!state.selectedItemId || !pageItems.some(function (x) { return x.kind === 'QUARANTINE' && x.data.ItemUUID === state.selectedItemId; })) {
          state.selectedItemId = firstQuar ? firstQuar.data.ItemUUID : null;
        }

        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        var LH = MOD_01_CORE_UTILS.LinkHighlighter;
        var todayIso = MOD_01_CORE_UTILS.nowIso().slice(0, 10);
        var qHtml = '';

        /* CHE DO "CHI KHO LINK" — BANG SIEU GON CHI HIEN TAT CA DUONG LINK QUY DA CAO! */
        if (state.linksOnlyMode) {
          var allCollectedLinks = [];
          var seenL = {};
          unifiedList.forEach(function (en) {
            var rawBody = en.kind === 'APPROVED' ? cleanSocialPostText(en.data.RawSourcePreview || '') : cleanSocialPostText(en.data.PostPreview || '');
            var srcNm = en.kind === 'APPROVED' ? (en.data.SourceTitle || 'Social') : (en.data.SourceName || 'Social');
            var archU = en.data.ArchiveUrl || '';
            var urls = LH.extractAllUrls(rawBody);
            urls.forEach(function (u) {
              var k = u.toLowerCase().replace(/\/+$/, '');
              if (state.linkSearchQuery && k.indexOf(state.linkSearchQuery) === -1) return;
              if (!seenL[k]) {
                seenL[k] = true;
                allCollectedLinks.push({ url: u, src: srcNm, arch: archU });
              }
            });
          });

          if (allCollectedLinks.length === 0) {
            qHtml = '<div class="state-box"><p>Chưa có đường link nào khớp bộ lọc hiện tại.</p></div>';
          } else {
            qHtml = '<div class="section-label">KHO LINK TỔNG HỢP (' + allCollectedLinks.length + ' LINK ĐỘC NHẤT)</div>' +
              allCollectedLinks.slice(0, 80).map(function (lk, idx) {
                var cat = LH.classifyUrl(lk.url);
                var uEsc = esc(lk.url);
                var actBtn = cat.isGithub
                  ? '<button type="button" class="vam-mini-act" data-hl-gh="' + uEsc + '">Mổ Tab 3</button>'
                  : (cat.isCloneable ? '<button type="button" class="vam-mini-act" data-hl-clone="' + uEsc + '" data-hl-src="' + esc(lk.src) + '">Clone Drive 0F</button>' : '');
                return '<div class="t2-cmt-row" style="padding:6px 8px;background:#fff;border:1px solid #e2e8f0;border-radius:6px;margin-bottom:5px;">' +
                  '<div style="flex:1;min-width:0;">' +
                    '<span class="muted" style="margin-right:5px;">#' + (idx + 1) + '</span>' +
                    '<a href="' + uEsc + '" target="_blank" rel="noopener" class="vam-link-inline ' + cat.cls + '">[' + cat.label + '] ' + uEsc + '</a>' +
                    '<div class="muted" style="margin-top:2px;font-size:11px;">Nguồn: ' + esc(lk.src) + (lk.arch ? (' | <a href="' + esc(lk.arch) + '" target="_blank" rel="noopener">Mở Drive 0E</a>') : '') + '</div>' +
                  '</div>' +
                  '<div style="flex-shrink:0;">' + actBtn + '</div>' +
                '</div>';
              }).join('');
          }
          qBox.innerHTML = qHtml;
        } else {
          for (var i = 0; i < pageItems.length; i++) {
            var entry = pageItems[i];
            var isToday = (entry.dayKey === todayIso);

            if (entry.kind === 'APPROVED') {
              var card = entry.data;
              var isSeen = Boolean(state.seenPostMap[card.CardUUID]);
              var fullOriginal = cleanSocialPostText(card.RawSourcePreview || card.CoreSummary3Bullets || '');
              var splitC = splitPostBodyAndComments(fullOriginal, card.SourceTitle);
              var urlsAll = LH.extractAllUrls(fullOriginal);
              var pubDateTxt = formatViDateTime(card.PostPublishedAt || '', true);
              var capDateTxt = formatViDateTime(card.CapturedAt || card.CreatedAt || card.UpdatedAt || '', true);
              var isBrandNew = Boolean(isToday && !isSeen);
              var aiSummary = cleanSocialPostText(card.CoreSummary3Bullets || '');
              var showAiStrip = Boolean(aiSummary && fullOriginal && aiSummary !== fullOriginal && fullOriginal.indexOf(aiSummary.substring(0, 60)) === -1);
              var cleanTitle = pickCleanTitle(card.ConceptTitle, splitC.mainBody, 'Bài viết hay');
              var isClickbaitNoLink = urlsAll.length === 0 && /comment|coment|cmt|inbox|ib|quan tâm|chấm/i.test(splitC.mainBody);

              var cmtBoxHtml = splitC.comments.length > 0
                ? '<div class="t2-cmt-box"><div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;font-weight:800;color:#1d4ed8;margin-bottom:4px;">' +
                    '<span>💬 BOX BÌNH LUẬN GIÁ TRỊ &amp; TÁC GIẢ (' + splitC.comments.length + ')</span>' +
                  '</div>' +
                    splitC.comments.slice(0, 10).map(function (cLine, ci) {
                      var isAuthC = /^\[TÁC GIẢ\]/i.test(cLine);
                      return '<div class="t2-cmt-row ' + (isAuthC ? 'is-author-cmt' : '') + '"><div style="flex:1;min-width:0;">' + LH.renderInlineHighlightedHtml(cLine) + '</div>' +
                        '<div style="display:flex;gap:3px;flex-shrink:0;">' +
                          '<button type="button" class="vam-mini-act" data-save-cmt-t1="' + i + ':' + ci + '" title="Tách riêng bình luận này thành Thẻ Học Tab 1">+Tab 1</button>' +
                          '<button type="button" class="vam-mini-act" data-save-cmt-t6="' + i + ':' + ci + '" title="Lưu bình luận này vào Kho Vũ Khí Tab 6">+Tab 6</button>' +
                        '</div></div>';
                    }).join('') +
                  '</div>'
                : '';

              qHtml +=
                '<div class="quar-card approved-card ' + (isBrandNew ? 'is-brand-new ' : '') + (isSeen ? 'is-seen-card' : '') + '" data-seen-id="' + esc(card.CardUUID) + '">' +
                  renderPostTopKeywordStripHtml(entry._tags || []) +
                  '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">' +
                    '<div>' +
                      (isBrandNew ? '<span class="badge-today-hot">★ NEW</span> ' : (isSeen ? '<span class="badge-seen-dim">✓ Đã xem</span> ' : '')) +
                      '<span class="badge" style="background:#0f172a;color:#fde68a;" title="Thứ tự thật trong danh sách hiện tại trên App">#' + (start + i + 1) + '/' + unifiedList.length + '</span> ' +
                      (entry.feedOrder < 999 ? '<span class="badge" style="font-size:10px;opacity:0.78;" title="Số khung bài Tampermonkey đi qua trên tường FB (bao gồm cả bài trùng đã bỏ qua)">FB#' + entry.feedOrder + '</span> ' : '') +
                      '<span class="badge badge-green">ĐÃ VÀO TAB 1</span> ' +
                      '<span class="badge badge-blue">' + esc(card.CategoryCode || 'CAT_01') + '</span> ' +
                      '<strong>' + esc(cleanTitle) + '</strong>' +
                    '</div>' +
                    '<span class="muted">Điểm AI: ' + esc(card.QualityScore || '85') + '</span>' +
                  '</div>' +
                  '<div class="t2-post-meta-pills">' +
                    '<span class="muted">Nguồn: <strong>' + esc(card.SourceTitle || '') + '</strong></span>' +
                    '<span class="t2-date-pill pub">📅 Đăng: ' + esc(pubDateTxt || 'Chưa rõ') + '</span>' +
                    '<span class="t2-date-pill cap">📥 Cào: ' + esc(capDateTxt || 'Hôm nay') + '</span>' +
                    '<span class="badge badge-blue">🔗 ' + urlsAll.length + ' Link sạch</span>' +
                    '<span class="badge ' + (splitC.comments.length > 0 ? 'badge-green' : '') + '">💬 ' + splitC.comments.length + ' CMT hữu ích</span>' +
                  '</div>' +
                  LH.renderQuickLinkStripHtml(urlsAll, card.SourceTitle) +
                  (showAiStrip ? ('<div class="t2-ai-summary-strip"><strong>Tóm tắt AI:</strong> ' + esc(aiSummary) + '</div>') : '') +
                  '<div class="quar-preview" style="max-height:220px;">' + LH.renderInlineHighlightedHtml(splitC.mainBody) + '</div>' +
                  renderPostImagesStripHtml(card.ImageDriveUrlsJson) +
                  cmtBoxHtml +
                  '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;">' +
                    '<button type="button" class="btn btn-primary" data-jump-t1="' + esc(card.CardUUID) + '">Mở Trong Tab 1</button>' +
                    '<button type="button" class="btn" data-vam-slide-card="' + esc(card.CardUUID) + '" style="border-color:#2563eb;color:#1d4ed8;">Đọc Trượt</button>' +
                    '<button type="button" class="btn" data-toggle-expand="1">Mở Full Bài</button>' +
                    '<button type="button" class="btn" data-cb-buster="' + i + '" style="background:#fffbeb;border-color:#f59e0b;color:#92400e;">' + (isClickbaitNoLink ? 'AI Phá Clickbait' : 'AI Tạo Bản Bổ Sung') + '</button>' +
                    (card.ArchiveUrl ? '<a class="btn btn-green" href="' + esc(card.ArchiveUrl) + '" target="_blank" rel="noopener" style="text-decoration:none;">Mở Drive 0E</a>' : '') +
                    (card.SourceUrl ? '<a class="btn" href="' + esc(card.SourceUrl) + '" target="_blank" rel="noopener" style="text-decoration:none;">Bài Gốc</a>' : '') +
                    '<button type="button" class="btn btn-red" data-hard-del-appr="' + i + '">Xóa Sạch</button>' +
                  '</div>' +
                '</div>';
            } else {
              var it = entry.data;
              var isSel = it.ItemUUID === state.selectedItemId;
              var isSeenQ = Boolean(state.seenPostMap[it.ItemUUID]);
              var hasTools = Boolean(String(it.DetectedToolOrRepoNames || '').trim());
              var cleanQuarBody = cleanSocialPostText(it.PostPreview || '');
              var splitQ = splitPostBodyAndComments(cleanQuarBody, it.SourceName || it.AuthorName);
              var urlsQ = LH.extractAllUrls(cleanQuarBody);
              var pubDateQ = formatViDateTime(it.PostPublishedAt || '', true);
              var capDateQ = formatViDateTime(it.CapturedAt || '', true);
              var isBrandNewQ = Boolean(isToday && !isSeenQ);

              var cmtBoxQ = splitQ.comments.length > 0
                ? '<div class="t2-cmt-box"><div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;font-weight:800;color:#1d4ed8;margin-bottom:4px;">' +
                    '<span>💬 BOX BÌNH LUẬN GIÁ TRỊ &amp; TÁC GIẢ (' + splitQ.comments.length + ')</span>' +
                  '</div>' +
                    splitQ.comments.slice(0, 10).map(function (cLine, ci) {
                      var isAuthQ = /^\[TÁC GIẢ\]/i.test(cLine);
                      return '<div class="t2-cmt-row ' + (isAuthQ ? 'is-author-cmt' : '') + '"><div style="flex:1;min-width:0;">' + LH.renderInlineHighlightedHtml(cLine) + '</div>' +
                        '<div style="display:flex;gap:3px;flex-shrink:0;">' +
                          '<button type="button" class="vam-mini-act" data-save-cmt-t1="' + i + ':' + ci + '">+Tab 1</button>' +
                          '<button type="button" class="vam-mini-act" data-save-cmt-t6="' + i + ':' + ci + '">+Tab 6</button>' +
                        '</div></div>';
                    }).join('') +
                  '</div>'
                : '';

              qHtml +=
                '<div class="quar-card ' + (isBrandNewQ ? 'is-brand-new ' : '') + (isSel ? 'selected ' : '') + (isSeenQ ? 'is-seen-card' : '') + '" data-q-id="' + esc(it.ItemUUID) + '" data-seen-id="' + esc(it.ItemUUID) + '">' +
                  renderPostTopKeywordStripHtml(entry._tags || []) +
                  '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">' +
                    '<div>' +
                      (isBrandNewQ ? '<span class="badge-today-hot">★ NEW</span> ' : (isSeenQ ? '<span class="badge-seen-dim">✓ Đã xem</span> ' : '')) +
                      '<span class="badge" style="background:#0f172a;color:#fde68a;" title="Thứ tự thật trong danh sách hiện tại trên App">#' + (start + i + 1) + '/' + unifiedList.length + '</span> ' +
                      (entry.feedOrder < 999 ? '<span class="badge" style="font-size:10px;opacity:0.78;" title="Số khung bài Tampermonkey đi qua trên tường FB (bao gồm cả bài trùng đã bỏ qua)">FB#' + entry.feedOrder + '</span> ' : '') +
                      '<span class="badge ' + (normalizeQuarBin(it.QuarantineBin) === 'LEAD_MAGNET' ? 'badge-blue' : 'badge-red') + '">' + (it.QuarantineBin === 'LEAD_MAGNET' ? 'CÓ CÔNG CỤ/REPO' : 'TIN RÁC') + '</span> ' +
                      '<strong>' + esc(it.SourceName || 'Social') + '</strong>' +
                      ' <span class="muted">— ' + esc(cleanAuthorDisplay(it.AuthorName || '')) + '</span>' +
                    '</div>' +
                    '<span class="muted">Điểm AI: ' + esc(it.AiScore || '-') + '</span>' +
                  '</div>' +
                  LH.renderQuickLinkStripHtml(urlsQ, it.SourceName) +
                  (hasTools ? ('<div style="margin-top:4px;"><span class="badge badge-green">Phát hiện Tool/Repo: ' + esc(it.DetectedToolOrRepoNames) + '</span></div>') : '') +
                  '<div class="t2-post-meta-pills">' +
                    '<span class="t2-date-pill pub">📅 Đăng: ' + esc(pubDateQ || 'Chưa rõ') + '</span>' +
                    '<span class="t2-date-pill cap">📥 Cào: ' + esc(capDateQ || 'Hôm nay') + '</span>' +
                    '<span class="badge badge-blue">🔗 ' + urlsQ.length + ' Link sạch</span>' +
                    '<span class="badge ' + (splitQ.comments.length > 0 ? 'badge-green' : '') + '">💬 ' + splitQ.comments.length + ' CMT hữu ích</span>' +
                    '<span class="muted">Lý do: ' + esc(it.FilterReason || 'Chờ lọc') + '</span>' +
                  '</div>' +
                  '<div class="quar-preview" style="max-height:220px;">' + LH.renderInlineHighlightedHtml(splitQ.mainBody) + '</div>' +
                  renderPostImagesStripHtml(it.ImageDriveUrlsJson) +
                  cmtBoxQ +
                  '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;">' +
                    (hasTools ? '<button type="button" class="btn btn-primary" data-q-repo="' + i + '">Mổ Repo (Tab 3)</button>' : '') +
                    '<button type="button" class="btn btn-green" data-q-approve="' + i + '">Duyệt Cứu -> Tab 1 [A]</button>' +
                    '<button type="button" class="btn" data-vam-slide-quar="' + esc(it.ItemUUID) + '" style="border-color:#2563eb;color:#1d4ed8;">Đọc Trượt</button>' +
                    '<button type="button" class="btn" data-toggle-expand="1">Mở Full Bài</button>' +
                    '<button type="button" class="btn" data-cb-buster="' + i + '" style="background:#fffbeb;border-color:#f59e0b;color:#92400e;">AI Phá Clickbait</button>' +
                    (it.ArchiveUrl ? '<a class="btn btn-green" href="' + esc(it.ArchiveUrl) + '" target="_blank" rel="noopener" style="text-decoration:none;">Mở Drive 0E</a>' : '') +
                    (it.PostUrl ? '<a class="btn" href="' + esc(it.PostUrl) + '" target="_blank" rel="noopener" style="text-decoration:none;">Bài Gốc</a>' : '') +
                    '<button type="button" class="btn btn-red" data-q-del="' + i + '">Xóa Sạch [D]</button>' +
                  '</div>' +
                '</div>';
            }
          }
          qBox.innerHTML = qHtml;
        }

        var kwCardBtns = qBox.querySelectorAll('[data-t2-tag-click]');
        for (var kwI = 0; kwI < kwCardBtns.length; kwI++) {
          kwCardBtns[kwI].onclick = function (ev) {
            ev.stopPropagation();
            var k = this.getAttribute('data-t2-tag-click');
            state.selectedTags = (state.selectedTags.length === 1 && state.selectedTags[0] === k) ? [] : [k];
            state.page = 1;
            render();
          };
        }
        var hdApprBtns = qBox.querySelectorAll('[data-hard-del-appr]');
        for (var hd = 0; hd < hdApprBtns.length; hd++) {
          hdApprBtns[hd].onclick = function (ev) {
            ev.stopPropagation();
            var idx = Number(this.getAttribute('data-hard-del-appr'));
            var ent = pageItems[idx];
            if (ent && ent.kind === 'APPROVED' && ent.data) hardDeleteApprovedSocialCard(ent.data);
          };
        }
        var jumpBtns = qBox.querySelectorAll('[data-jump-t1]');
        for (var jb = 0; jb < jumpBtns.length; jb++) {
          jumpBtns[jb].onclick = function () {
            MOD_04_TAB1_KNOWLEDGE.focusCardById(this.getAttribute('data-jump-t1'));
            VAM_APP.switchTab('tab1');
          };
        }
        var expBtns = qBox.querySelectorAll('[data-toggle-expand]');
        for (var eb = 0; eb < expBtns.length; eb++) {
          expBtns[eb].onclick = function (ev) {
            ev.stopPropagation();
            var cardWrap = this.closest('.quar-card');
            if (cardWrap && cardWrap.getAttribute('data-seen-id')) markPostAsSeen(cardWrap.getAttribute('data-seen-id'));
            var prev = cardWrap ? cardWrap.querySelector('.quar-preview') : null;
            if (!prev) return;
            var isExp = prev.classList.toggle('expanded-full');
            this.textContent = isExp ? 'Thu Gọn' : 'Mở Full Bài';
          };
        }

        // Bind 1-Click mini [Mổ Tab 3] & [Clone Drive] on 5-color Link Pills
        var imgZooms = qBox.querySelectorAll('[data-t2-zoom-img]');
        for (var iz = 0; iz < imgZooms.length; iz++) {
          imgZooms[iz].onclick = function (ev) {
            ev.stopPropagation();
            var srcThumb = this.getAttribute('data-t2-zoom-img') || '';
            var srcDrive = this.getAttribute('data-t2-drive-img') || srcThumb;
            MOD_01_CORE_UTILS.AppModal.open({
              title: 'Xem Ảnh Bài Viết (Đã Lưu Vĩnh Viễn Trên Google Drive)',
              bodyHtml: '<div style="text-align:center;"><img src="' + MOD_01_CORE_UTILS.escapeHtmlSafe(srcThumb) + '" style="max-width:100%;max-height:68vh;border-radius:8px;border:1px solid #cbd5e1;"></div>',
              buttons: [
                { label: 'Mở Ảnh Gốc Trên Drive ↗', cls: 'btn btn-primary', onClick: function () { window.open(srcDrive, '_blank', 'noopener'); } },
                { label: 'Đóng', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } }
              ]
            });
          };
        }
        var copyAllLinkBtns = qBox.querySelectorAll('[data-hl-copy-all]');
        for (var ca = 0; ca < copyAllLinkBtns.length; ca++) {
          copyAllLinkBtns[ca].onclick = function (ev) {
            ev.stopPropagation();
            var txt = this.getAttribute('data-hl-copy-all') || '';
            if (txt) MOD_01_CORE_UTILS.copyPlainText(txt, 'Đã Copy toàn bộ link sạch của bài này!');
          };
        }
        var ghSaveBtns = qBox.querySelectorAll('[data-hl-gh-save]');
        for (var gs = 0; gs < ghSaveBtns.length; gs++) {
          ghSaveBtns[gs].onclick = function (ev) {
            ev.stopPropagation();
            var u = this.getAttribute('data-hl-gh-save');
            var srcN = this.getAttribute('data-hl-src') || 'Social';
            if (typeof MOD_06_TAB3_REPO_LAB !== 'undefined' && MOD_06_TAB3_REPO_LAB.upsertSavedVaultEntries) {
              var fn = MOD_06_TAB3_REPO_LAB.parseGithubFullName(u);
              if (fn) {
                MOD_06_TAB3_REPO_LAB.upsertSavedVaultEntries([{ fullName: fn, url: 'https://github.com/' + fn, note: 'Lưu 1-Click từ Tab 2 (' + srcN + ')', folder: 'Bộ Vibe Code & AI Agent' }]);
                this.textContent = '✓ Đã Lưu Kho';
                MOD_01_CORE_UTILS.AppToast.show('Đã lưu thẳng Repo ' + fn + ' vào Kho Lưu Riêng Tab 3!', 'ok');
              }
            }
          };
        }
        var ghPillBtns = qBox.querySelectorAll('[data-hl-gh]');
        for (var gp = 0; gp < ghPillBtns.length; gp++) {
          ghPillBtns[gp].onclick = function (ev) {
            ev.stopPropagation();
            MOD_01_CORE_UTILS.EventBus.emit('SEND_REPO_TO_LAB', { repoText: this.getAttribute('data-hl-gh') });
          };
        }
        var aiAppPillBtns = qBox.querySelectorAll('[data-hl-aiapp]');
        for (var ap = 0; ap < aiAppPillBtns.length; ap++) {
          aiAppPillBtns[ap].onclick = function (ev) {
            ev.stopPropagation();
            MOD_01_CORE_UTILS.EventBus.emit('SEND_AI_APP_TO_LAB', { urlText: this.getAttribute('data-hl-aiapp') });
          };
        }
        var clonePillBtns = qBox.querySelectorAll('[data-hl-clone]');
        for (var cp = 0; cp < clonePillBtns.length; cp++) {
          clonePillBtns[cp].onclick = function (ev) {
            ev.stopPropagation();
            var u = this.getAttribute('data-hl-clone');
            var s = this.getAttribute('data-hl-src') || 'Social';
            var isPdf = /\.pdf($|\?)|drive\.google\.com/i.test(u);
            cloneResourceLinkToDrive0F(u, s, isPdf);
          };
        }

        // Bind Save 1 Valuable Comment (+Tab 1 / +Tab 6)
        function bindSaveCmtBtns(attrName, dest) {
          var btns = qBox.querySelectorAll('[' + attrName + ']');
          for (var x = 0; x < btns.length; x++) {
            btns[x].onclick = function (ev) {
              ev.stopPropagation();
              var parts = String(this.getAttribute(attrName)).split(':');
              var en = pageItems[Number(parts[0])];
              if (!en) return;
              var rawBody = en.kind === 'APPROVED' ? cleanSocialPostText(en.data.RawSourcePreview || '') : cleanSocialPostText(en.data.PostPreview || '');
              var sp = splitPostBodyAndComments(rawBody);
              var cLine = sp.comments[Number(parts[1])];
              var srcT = en.kind === 'APPROVED' ? en.data.SourceTitle : en.data.SourceName;
              var pUrl = en.kind === 'APPROVED' ? en.data.SourceUrl : en.data.PostUrl;
              saveSingleCommentAsCard(cLine, srcT, pUrl, dest);
            };
          }
        }
        bindSaveCmtBtns('data-save-cmt-t1', 'tab1');
        bindSaveCmtBtns('data-save-cmt-t6', 'tab6');

        // Bind AI Clickbait Buster buttons
        var cbBtns = qBox.querySelectorAll('[data-cb-buster]');
        for (var cb = 0; cb < cbBtns.length; cb++) {
          cbBtns[cb].onclick = function (ev) {
            ev.stopPropagation();
            var en = pageItems[Number(this.getAttribute('data-cb-buster'))];
            if (!en) return;
            var rawBody = en.kind === 'APPROVED' ? cleanSocialPostText(en.data.RawSourcePreview || '') : cleanSocialPostText(en.data.PostPreview || '');
            var srcT = en.kind === 'APPROVED' ? en.data.SourceTitle : en.data.SourceName;
            openAiClickbaitBusterModal(rawBody, srcT, LH.extractAllUrls(rawBody));
          };
        }
        var cardsDom = qBox.querySelectorAll('[data-q-id]');
        for (var ci = 0; ci < cardsDom.length; ci++) {
          cardsDom[ci].onclick = function () { state.selectedItemId = this.getAttribute('data-q-id'); render(); };
        }
        var repoBtns = qBox.querySelectorAll('[data-q-repo]');
        for (var ri = 0; ri < repoBtns.length; ri++) {
          repoBtns[ri].onclick = function (ev) { ev.stopPropagation(); sendQuarantineRepoToTab3(pageItems[Number(this.getAttribute('data-q-repo'))].data); };
        }
        var appBtns = qBox.querySelectorAll('[data-q-approve]');
        for (var ai = 0; ai < appBtns.length; ai++) {
          appBtns[ai].onclick = function (ev) { ev.stopPropagation(); approveQuarantineItem(pageItems[Number(this.getAttribute('data-q-approve'))].data); };
        }
        var delBtns = qBox.querySelectorAll('[data-q-del]');
        for (var dj = 0; dj < delBtns.length; dj++) {
          delBtns[dj].onclick = function (ev) { ev.stopPropagation(); deleteQuarantineItem(pageItems[Number(this.getAttribute('data-q-del'))].data); };
        }
      }

      function handleShortcutKey(keyLower) {
        var tab2El = document.getElementById('tab2');
        if (!tab2El || !tab2El.classList.contains('active')) return false;
        if (state.swipeOpen && state.swipeIndex < state.swipeQueue.length) {
          var swItem = state.swipeQueue[state.swipeIndex];
          if (keyLower === 'a') { approveQuarantineItem(swItem); state.swipeIndex++; renderSwipeCardInModal(); return true; }
          if (keyLower === 'd') { deleteQuarantineItem(swItem); state.swipeIndex++; renderSwipeCardInModal(); return true; }
          if (keyLower === 's') { state.swipeIndex++; renderSwipeCardInModal(); return true; }
          if (keyLower === 'm') { state.swipeOpen = false; MOD_01_CORE_UTILS.AppModal.close(); sendQuarantineRepoToTab3(swItem); return true; }
          return false;
        }
        if (!state.selectedItemId) return false;
        var item = state.quarantineAll.find(function (x) { return x.ItemUUID === state.selectedItemId; });
        if (!item) return false;
        if (keyLower === 'a') { approveQuarantineItem(item); return true; }
        if (keyLower === 'd') { deleteQuarantineItem(item); return true; }
        return false;
      }

      function cleanSocialPostText(raw) {
        return String(raw || '')
          .replace(/(?:Facebook){2,}/gi, '')
          .replace(/^\s*Facebook\s*$/gim, '')
          .replace(/\s*[·•]\s*Shared with Public group/gi, '')
          .replace(/\bShared with Public group\b/gi, '')
          .replace(/\n{3,}/g, '\n\n')
          .trim();
      }

      function pickCleanTitle(preferredTitle, bodyText, fallbackTitle) {
        var t = cleanSocialPostText(preferredTitle || '');
        if (!t || /^facebook$/i.test(t) || t.length < 3) {
          var lines = cleanSocialPostText(bodyText || '').split(/\r?\n/).map(function (x) { return x.trim(); }).filter(function (x) { return x.length >= 3 && !/^facebook$/i.test(x); });
          t = lines[0] ? lines[0].substring(0, 88) : (fallbackTitle || 'Bài từ Social');
        }
        return t;
      }

      function cleanAuthorDisplay(raw) {
        return String(raw || 'Unknown')
          .replace(/\s*[·•|]\s*(Follow|Following|Theo dõi|Đang theo dõi|Admin|Top Voice|Quản trị viên).*/gi, '')
          .replace(/\b(Follow|Theo dõi)\b/gi, '')
          .replace(/\s+/g, ' ').trim() || 'Unknown';
      }

      function openPurgeSocialTrialModal() {
        var bodyHtml =
          '<p style="margin-top:0;color:#b91c1c;font-weight:700;">Cảnh báo dọn sạch giai đoạn Trial (Thử Nghiệm):</p>' +
          '<ul style="font-size:13px;padding-left:18px;margin:6px 0 10px 0;">' +
            '<li>Chuyển toàn bộ thư mục con &amp; file HTML trong <strong>0E_SOCIAL_ARCHIVE</strong> trên Google Drive vào Thùng rác (vẫn khôi phục được trong 30 ngày).</li>' +
            '<li>Xóa sạch toàn bộ bài trong <strong>Khu Cách Ly 2 Ngăn</strong> (IndexedDB &amp; Google Sheets Tab 3).</li>' +
            '<li>Xóa các thẻ có nguồn <strong>Facebook / Threads</strong> ở Tab 1 (<strong>GIỮ NGUYÊN 100%</strong> sách PDF, NotebookLM, Tab 3 Repo, Tab 5 MMO &amp; Version Vault).</li>' +
            '<li>Reset sạch lịch sử trùng (<code>LastPostId</code>, <code>TotalCollected</code>) để bạn test cào lại chuẩn 15 bài từ đầu.</li>' +
          '</ul>' +
          '<label style="display:flex;align-items:center;gap:6px;font-size:13px;padding:8px;background:#fef2f2;border:1px solid #fca5a5;border-radius:6px;cursor:pointer;">' +
            '<input type="checkbox" id="chkPurgeWipeWatchlist" checked> <strong>Xóa sạch cả danh sách nguồn Watchlist ở Tab 2</strong> (mặc định BẬT — bỏ tích nếu muốn giữ lại các link Group/Page)' +
          '</label>';

        MOD_01_CORE_UTILS.AppModal.open({
          title: 'Xác Nhận 1-Click Xóa Sạch Data FB / Social (Reset Trial)',
          bodyHtml: bodyHtml,
          buttons: [
            { label: 'Hủy (Cancel)', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } },
            {
              label: 'XÁC NHẬN XÓA SẠCH NGAY',
              cls: 'btn btn-red',
              onClick: function () {
                var wipeWl = Boolean(document.getElementById('chkPurgeWipeWatchlist') && document.getElementById('chkPurgeWipeWatchlist').checked);
                MOD_01_CORE_UTILS.AppModal.close();
                // KHOA Auto-Sync Live trong suot qua trinh Xoa + 20 giay sau khi xoa de TUYET DOI khong keo lai bai cu!
                state.autoSyncBusy = true;
                state.lastAutoSyncMs = Date.now() + 20000;
                MOD_01_CORE_UTILS.AppToast.show('Đang dọn sạch 100% Drive 0E, Google Sheets & trình duyệt...', 'info');

                // Xoa Server (Drive + Sheets) TRUOC -> sau do xoa sach IndexedDB cuc bo -> 0% troi nguoc!
                MOD_02_STORAGE_ADAPTER.callGasBackend({ action: 'purgeSocialTrialData', wipeWatchlist: wipeWl })
                  .catch(function (e) { return { ok: false, error: e.message }; })
                  .then(function (srvRes) {
                    return MOD_02_STORAGE_ADAPTER.purgeSocialLocalRecords(wipeWl).then(function (localRes) {
                      return [localRes, srvRes];
                    });
                  }).then(function (res) {
                  state.autoSyncBusy = false;
                  state.lastAutoSyncMs = Date.now() + 12000;
                  var localRes = res[0] || {};
                  var srvRes = res[1] || {};
                  state.sessionBlockedDups = 0;
                  state.selectedItemId = null;
                  state.selectedSourceUuid = 'ALL';
                  state.activePlatformFilter = 'ALL';
                  state.activeBin = 'ALL';
                  state.page = 1;
                  var wlInp = document.getElementById('wlBulkInput');
                  if (wlInp) wlInp.value = '';
                  var ingInp = document.getElementById('socialIngestInput');
                  if (ingInp) ingInp.value = '';
                  MOD_04_TAB1_KNOWLEDGE.reload();
                  reload();
                  MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');

                  if (srvRes.ok) {
                    MOD_01_CORE_UTILS.AppToast.show(
                      'ĐÃ XÓA SẠCH 100% TAB 2 & DRIVE 0E! Tampermonkey v2.8 sẽ TỰ ĐỘNG xóa bộ nhớ trùng & quét mới lại đủ 15 bài!',
                      'ok'
                    );
                  } else {
                    MOD_01_CORE_UTILS.AppToast.show(
                      'Đã xóa sạch trên trình duyệt! Google Drive/Sheets báo: ' + (srvRes.error || 'Chưa cập nhật Code.gs v1.3.1'),
                      'warn'
                    );
                  }
                });
              }
            }
          ]
        });
      }

      
      /* === V3.2.0: CAO ALL POST REDDIT THEO CHU DE (0 API KEY + MULTI-PAGE + DIRECT FALLBACK!) === */
      var REDDIT_SUB_PRESETS = [
        { sub: '', label: 'Toàn Reddit' },
        { sub: 'vibecoding', label: 'r/vibecoding' },
        { sub: 'AI_Agents', label: 'r/AI_Agents' },
        { sub: 'ClaudeAI', label: 'r/ClaudeAI' },
        { sub: 'cursor', label: 'r/cursor' },
        { sub: 'LocalLLaMA', label: 'r/LocalLLaMA' },
        { sub: 'n8n', label: 'r/n8n' },
        { sub: 'SideProject', label: 'r/SideProject' }
      ];

      function normalizeRedditPostToQuarantine(p, topicLabel) {
        var now = MOD_01_CORE_UTILS.nowIso();
        var content = String(p.content || (p.title || ''));
        var dec = classifyPostTier1({ content: content, platform: 'REDDIT' });
        var bin = (dec.route === 'KNOWLEDGE_CARD' || dec.route === 'LEAD_MAGNET' || Boolean(dec.detectedTools) || Number(p.score || 0) >= 20) ? 'LEAD_MAGNET' : 'PURE_SPAM';
        return {
          ItemUUID: 'rd_' + String(p.id || MOD_01_CORE_UTILS.generateUUID()),
          QuarantineBin: bin,
          Platform: 'REDDIT',
          SourceName: 'Reddit: r/' + String(p.subreddit || topicLabel || 'all'),
          AuthorName: String(p.author || 'u/reddit'),
          PostUrl: String(p.postUrl || ''),
          ContentHash: computeContentHash120(content),
          PostPreview: content,
          DetectedToolOrRepoNames: dec.detectedTools || '',
          FilterReason: 'Reddit ▲' + Number(p.score || 0) + ' | 💬' + Number(p.numComments || 0) + (dec.filterReason ? (' | ' + dec.filterReason) : ''),
          AiScore: String(Math.min(100, 60 + Math.min(35, Math.floor(Number(p.score || 0) / 5)))),
          ReviewStatus: 'PENDING',
          CapturedAt: String(p.createdIso || now)
        };
      }

      /* Du phong goi truc tiep Reddit Public JSON tu trinh duyet (neu GAS chua cai hoac bi Reddit 429) */
      function fetchRedditDirectlyFromBrowser(cfg) {
        var query = String(cfg.query || '').trim();
        var sub = String(cfg.subreddit || '').trim().replace(/^\/?r\//i, '').replace(/[^A-Za-z0-9_]/g, '');
        var sortBy = cfg.sortBy || 'top';
        var timeF = cfg.timeFilter || 'month';
        var maxPosts = Math.min(100, Number(cfg.maxPosts || 50));
        var minScore = Number(cfg.minScore || 0);

        var collected = [];
        var seen = {};
        var maxPages = Math.min(3, Math.ceil(maxPosts / 25) + 1);

        function fetchPage(pageIdx, afterTok) {
          if (pageIdx >= maxPages || collected.length >= maxPosts) return Promise.resolve(collected);
          var url = '';
          if (query) {
            url = sub
              ? ('https://www.reddit.com/r/' + encodeURIComponent(sub) + '/search.json?q=' + encodeURIComponent(query) + '&restrict_sr=1&sort=' + encodeURIComponent(sortBy) + '&t=' + encodeURIComponent(timeF) + '&limit=50&raw_json=1')
              : ('https://www.reddit.com/search.json?q=' + encodeURIComponent(query) + '&sort=' + encodeURIComponent(sortBy) + '&t=' + encodeURIComponent(timeF) + '&limit=50&raw_json=1');
          } else {
            var ls = (sortBy === 'relevance' || sortBy === 'comments') ? 'top' : sortBy;
            url = 'https://www.reddit.com/r/' + encodeURIComponent(sub) + '/' + encodeURIComponent(ls) + '.json?t=' + encodeURIComponent(timeF) + '&limit=50&raw_json=1';
          }
          if (afterTok) url += '&after=' + encodeURIComponent(afterTok);

          return fetch(url, { headers: { 'Accept': 'application/json' } }).then(function (r) {
            if (!r.ok) throw new Error('Reddit Browser HTTP ' + r.status);
            return r.json();
          }).then(function (data) {
            var kids = (data && data.data && Array.isArray(data.data.children)) ? data.data.children : [];
            for (var i = 0; i < kids.length && collected.length < maxPosts; i++) {
              var d = kids[i] && kids[i].data;
              if (!d || !d.id || seen[d.id]) continue;
              seen[d.id] = true;
              var sc = Number(d.score || 0);
              if (sc < minScore) continue;
              var ext = String(d.url || '').trim();
              var isExt = ext && ext.indexOf('reddit.com') === -1 && ext.indexOf('redd.it') === -1;
              var body = String(d.selftext || '').trim();
              var fullTxt = '[r/' + (d.subreddit || sub || 'reddit') + ' | ▲ ' + sc + ' | 💬 ' + Number(d.num_comments || 0) + '] ' + String(d.title || '') +
                (isExt ? ('\nLink đính kèm: ' + ext) : '') +
                (body ? ('\n\n' + body.substring(0, 2600)) : '');
              collected.push({
                id: d.id,
                subreddit: String(d.subreddit || sub || 'reddit'),
                title: String(d.title || ''),
                author: 'u/' + String(d.author || 'anonymous'),
                score: sc,
                numComments: Number(d.num_comments || 0),
                createdIso: d.created_utc ? new Date(Number(d.created_utc) * 1000).toISOString() : MOD_01_CORE_UTILS.nowIso(),
                postUrl: 'https://www.reddit.com' + String(d.permalink || ('/comments/' + d.id)),
                externalUrl: isExt ? ext : '',
                content: fullTxt
              });
            }
            var nextTok = (data && data.data && data.data.after) ? String(data.data.after) : '';
            if (!nextTok || kids.length === 0) return collected;
            return fetchPage(pageIdx + 1, nextTok);
          });
        }
        return fetchPage(0, '');
      }

      function openRedditTopicScraperModal() {
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        var chipsHtml = REDDIT_SUB_PRESETS.map(function (pr) {
          return '<button type="button" class="t8-preset-chip t2-rd-sub-chip" data-rd-sub="' + esc(pr.sub) + '">' + esc(pr.label) + '</button>';
        }).join('');

        MOD_01_CORE_UTILS.AppModal.open({
          title: 'Cào All Post Reddit Theo Chủ Đề (0 API Key — Tự Bóc Link GitHub / AI App / Video)',
          bodyHtml:
            '<p class="muted" style="margin-top:0;">Gõ 1 chủ đề (VD: <code>vibe coding</code>, <code>mcp agent</code>, <code>gemini apps script</code>) hoặc chọn Subreddit bên dưới -> hệ thống tự kéo nhiều trang bài viết, lọc bỏ bài ít tương tác, tô 5 màu link và đẩy thẳng vào Tab 2 (tự chia link GitHub sang Tab 3, AI App sang Tab 7, Video sang Tab 8)!</p>' +
            '<div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:8px;">' + chipsHtml + '</div>' +
            '<div style="display:grid;grid-template-columns:1fr 160px;gap:8px;margin-bottom:8px;">' +
              '<div><label class="field-label">Chủ đề / Từ khóa cần cào (để trống nếu muốn lấy Top Subreddit):</label><input id="inpRdTopic" type="text" class="text-input" placeholder="VD: vibe coding, ai agent mcp, cursor workflow..."></div>' +
              '<div><label class="field-label">Subreddit (tùy chọn):</label><input id="inpRdSub" type="text" class="text-input" placeholder="VD: vibecoding"></div>' +
            '</div>' +
            '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:7px;margin-bottom:10px;">' +
              '<div><label class="field-label">Sắp xếp:</label><select id="selRdSort" class="select-input"><option value="top">Nhiều Upvote (Top)</option><option value="relevance">Liên quan nhất</option><option value="new">Mới nhất (New)</option><option value="comments">Nhiều bình luận</option></select></div>' +
              '<div><label class="field-label">Thời gian:</label><select id="selRdTime" class="select-input"><option value="day">24 giờ qua</option><option value="week">1 tuần qua</option><option value="month" selected>1 tháng qua</option><option value="year">1 năm qua</option><option value="all">Mọi thời gian</option></select></div>' +
              '<div><label class="field-label">Số bài tối đa:</label><select id="selRdMax" class="select-input"><option value="25">25 bài (Nhanh)</option><option value="50" selected>50 bài (Đề xuất)</option><option value="100">100 bài (Đa trang)</option></select></div>' +
              '<div><label class="field-label">Upvote tối thiểu:</label><input id="inpRdMinScore" type="number" min="0" value="10" class="text-input"></div>' +
            '</div>' +
            '<div id="rdScrapeStatus" style="font-size:12px;font-weight:700;color:var(--primary);background:#eff6ff;border:1px solid #bfdbfe;border-radius:6px;padding:8px 10px;margin-bottom:8px;">Sẵn sàng cào Reddit hoàn toàn miễn phí!</div>' +
            '<div id="rdScrapePreview" style="max-height:210px;overflow-y:auto;"></div>',
          buttons: [
            { label: 'Đóng', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } },
            {
              label: 'Cào & Nạp Vào Tab 2 Ngay',
              cls: 'btn btn-primary',
              onClick: function () {
                var cfg = {
                  query: (document.getElementById('inpRdTopic').value || '').trim(),
                  subreddit: (document.getElementById('inpRdSub').value || '').trim(),
                  sortBy: document.getElementById('selRdSort').value,
                  timeFilter: document.getElementById('selRdTime').value,
                  maxPosts: Number(document.getElementById('selRdMax').value || 50),
                  minScore: Number(document.getElementById('inpRdMinScore').value || 0)
                };
                if (!cfg.query && !cfg.subreddit) return MOD_01_CORE_UTILS.AppToast.show('Nhập Chủ đề hoặc chọn 1 Subreddit trước nhé!', 'warn');
                var stEl = document.getElementById('rdScrapeStatus');
                var pvEl = document.getElementById('rdScrapePreview');
                if (stEl) stEl.textContent = 'Đang quét Reddit (tự kéo nhiều trang & lọc bài chất lượng)...';

                MOD_02_STORAGE_ADAPTER.callGasBackend(Object.assign({ action: 'searchRedditTopic' }, cfg))
                  .then(function (r) {
                    if (r && r.ok && Array.isArray(r.posts) && r.posts.length > 0) return { posts: r.posts, via: 'GAS' };
                    return fetchRedditDirectlyFromBrowser(cfg).then(function (posts) { return { posts: posts, via: 'Trình duyệt trực tiếp' }; });
                  })
                  .catch(function () {
                    return fetchRedditDirectlyFromBrowser(cfg).then(function (posts) { return { posts: posts, via: 'Trình duyệt trực tiếp' }; });
                  })
                  .then(function (pack) {
                    var posts = (pack && Array.isArray(pack.posts)) ? pack.posts : [];
                    if (posts.length === 0) {
                      if (stEl) stEl.textContent = 'Không tìm thấy bài Reddit nào khớp bộ lọc (thử giảm Upvote tối thiểu về 0 hoặc mở rộng thời gian).';
                      return;
                    }
                    var quarRecs = posts.map(function (p) { return normalizeRedditPostToQuarantine(p, cfg.subreddit || cfg.query); });
                    return MOD_02_STORAGE_ADAPTER.bulkPut('quarantine_items', quarRecs).then(function () {
                      if (stEl) stEl.textContent = 'THÀNH CÔNG! Đã cào & nạp ' + quarRecs.length + ' bài Reddit (' + pack.via + ') vào Tab 2 — tự động phân luồng link GitHub/App/Video!';
                      if (pvEl) {
                        pvEl.innerHTML = posts.slice(0, 15).map(function (p, i) {
                          return '<div style="padding:5px 0;border-bottom:1px dashed #e2e8f0;font-size:12px;">' +
                            '<span class="badge badge-amber">▲' + p.score + '</span> <span class="badge">r/' + esc(p.subreddit) + '</span> ' +
                            '<a href="' + esc(p.postUrl) + '" target="_blank" rel="noopener" style="font-weight:700;color:var(--primary);">' + (i + 1) + '. ' + esc(p.title) + ' ↗</a>' +
                          '</div>';
                        }).join('');
                      }
                      MOD_01_CORE_UTILS.AppToast.show('Đã cào thành công ' + quarRecs.length + ' bài Reddit về "' + (cfg.query || ('r/' + cfg.subreddit)) + '"!', 'ok');
                      reload();
                      MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
                    });
                  })
                  .catch(function (err) {
                    if (stEl) stEl.textContent = 'Không kết nối được Reddit JSON (' + err.message + '). Mẹo: Đảm bảo đã cập nhật GAS_Social_OCR.gs v3.2.0 hoặc tắt chặn quảng cáo cho reddit.com.';
                  });
              }
            }
          ]
        });

        setTimeout(function () {
          var chips = document.querySelectorAll('.t2-rd-sub-chip');
          for (var i = 0; i < chips.length; i++) {
            chips[i].onclick = function () {
              var s = this.getAttribute('data-rd-sub');
              var inp = document.getElementById('inpRdSub');
              if (inp) inp.value = s;
            };
          }
        }, 40);
      }

      function bindControls() {
        var btnArch = document.getElementById('btnSocialOpenArchive0E');
        if (btnArch) {
          btnArch.onclick = function () {
            MOD_02_STORAGE_ADAPTER.callGasBackend({ action: 'getSocialArchiveOverview' }).then(function (r) {
              if (r && r.ok && r.archiveRootUrl) window.open(r.archiveRootUrl, '_blank', 'noopener');
              else MOD_01_CORE_UTILS.AppToast.show('Chưa mở được 0E_SOCIAL_ARCHIVE (kiểm tra Code.gs v1.3.1).', 'warn');
            }).catch(function (e) { MOD_01_CORE_UTILS.AppToast.show('Lỗi mở Drive 0E: ' + e.message, 'err'); });
          };
        }
        var selSortT2 = document.getElementById('tab2SortModeSel');
        if (selSortT2) selSortT2.onchange = function () { state.sortMode = this.value || 'published_desc'; state.page = 1; render(); };
        var btnRd = document.getElementById('btnTab2RedditScraper');
        if (btnRd) btnRd.onclick = openRedditTopicScraperModal;
        var btnPurge = document.getElementById('btnSocialPurgeTrial');
        if (btnPurge) btnPurge.onclick = openPurgeSocialTrialModal;

        document.getElementById('btnTab2ToggleManual').onclick = function () {
          var d = document.getElementById('tab2ManualDrawer');
          var isOpen = d.classList.toggle('open');
          this.textContent = isOpen ? 'Đóng Khung Dán ^' : 'Dán Bài Thủ Công v';
        };

        document.getElementById('btnSocialSmartFilter').onclick = runSmartIngestPipeline;
        // Thanh them nhanh 1 link Watchlist + nut mo/dong khung dan nhieu link
        var qWlInp = document.getElementById('wlQuickSingleInput');
        var addSingleWl = function () {
          var v = String((qWlInp && qWlInp.value) || '').trim();
          if (!v) return MOD_01_CORE_UTILS.AppToast.show('Dán 1 link Group/Page FB hoặc Threads vào ô trên trước nhé!', 'warn');
          document.getElementById('wlBulkInput').value = v;
          if (qWlInp) qWlInp.value = '';
          importBulkWatchlistLinks();
        };
        document.getElementById('btnWlQuickAddSingle').onclick = addSingleWl;
        if (qWlInp) {
          qWlInp.addEventListener('keydown', function (ev) {
            if (ev.key === 'Enter') { ev.preventDefault(); addSingleWl(); }
          });
        }
        document.getElementById('btnWlToggleBulkDrawer').onclick = function () {
          var d = document.getElementById('tab2WlBulkDrawer');
          var open = d.classList.toggle('open');
          this.textContent = open ? 'Thu Gọn ^' : 'Nhiều Link v';
        };

        // Nut AI Tom Tat Ban Tin Hom Nay + Luu sang Tab 1 + 1-Click Gui All Link GitHub sang Tab 3 + Loc Chi Co Tool
        document.getElementById('btnTab2AiDigest').onclick = function () {
          runAiDailyDigestForCurrentView(state._lastRenderedEntries || [], getSelectedSourceObj());
        };
        document.getElementById('btnTab2CloseDigest').onclick = function () {
          var p = document.getElementById('tab2AiDigestPanel');
          if (p) p.classList.remove('open');
        };
        document.getElementById('btnTab2SaveDigestTab1').onclick = function () {
          if (!state.lastDigestText) return MOD_01_CORE_UTILS.AppToast.show('Chưa có nội dung Bản Tin để lưu.', 'info');
          var card = {
            CardUUID: MOD_01_CORE_UTILS.generateUUID(),
            CategoryCode: 'CAT_09',
            SourceType: 'LIVING_GUIDE',
            SourceTitle: 'Bản Tin Social AI',
            ConceptTitle: state.lastDigestTitle || 'Bản Tin Social Hôm Nay',
            CoreSummary3Bullets: state.lastDigestText,
            PracticeStatus: 'NEW',
            RawSourcePreview: state.lastDigestText
          };
          var bid = MOD_04_TAB1_KNOWLEDGE.startNewBatchId();
          MOD_04_TAB1_KNOWLEDGE.bulkPutDeduplicatedCards([card], bid).then(function () {
            MOD_01_CORE_UTILS.AppToast.show('Đã lưu Bản Tin Hôm Nay thành Thẻ Cẩm Nang ở Tab 1!', 'ok');
            MOD_04_TAB1_KNOWLEDGE.reload();
            MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
          });
        };
        document.getElementById('btnTab2SendAllGhTab3').onclick = function () {
          if (!state.currentGhUrls || state.currentGhUrls.length === 0) return;
          MOD_01_CORE_UTILS.EventBus.emit('SEND_REPO_TO_LAB', { repoText: state.currentGhUrls.join('\n') });
        };
        var bRules = document.getElementById('btnTab2RulesModal');
        if (bRules) bRules.onclick = openCustomRulesModal;
        var bClean7 = document.getElementById('btnTab2Clean7dJunk');
        if (bClean7) {
          bClean7.onclick = function () {
            MOD_01_CORE_UTILS.AppToast.show('Đang dọn các bài Tin Rác cũ hơn 7 ngày trên Google Sheets...', 'info');
            MOD_02_STORAGE_ADAPTER.callGasBackend({ action: 'cleanupOldSocialJunk', daysOld: 7 }).then(function (r) {
              if (r && r.ok) MOD_01_CORE_UTILS.AppToast.show('Đã dọn sạch ' + Number(r.removedCount || 0) + ' bài rác cũ (> 7 ngày) trên Sheets!', 'ok');
              else MOD_01_CORE_UTILS.AppToast.show((r && r.error) || 'Cần cập nhật Code.gs v1.6.0.', 'warn');
            }).catch(function (e) { MOD_01_CORE_UTILS.AppToast.show('Lỗi dọn rác: ' + e.message, 'err'); });
          };
        }
        var bRestWl = document.getElementById('btnWlRestoreDrive');
        if (bRestWl) {
          bRestWl.onclick = function () {
            MOD_02_STORAGE_ADAPTER.callGasBackend({ action: 'restoreWatchlistFromDrive' }).then(function (r) {
              if (r && r.ok && Array.isArray(r.watchlist) && r.watchlist.length > 0) {
                return MOD_02_STORAGE_ADAPTER.bulkPut('social_watchlist', r.watchlist).then(function () {
                  MOD_01_CORE_UTILS.AppToast.show('Đã khôi phục ' + r.watchlist.length + ' nguồn Watchlist từ Drive JSON!', 'ok');
                  reload();
                });
              }
              MOD_01_CORE_UTILS.AppToast.show((r && r.error) || 'Chưa có bản sao lưu Watchlist nào trên Drive.', 'warn');
            }).catch(function (e) { MOD_01_CORE_UTILS.AppToast.show('Lỗi khôi phục: ' + e.message, 'err'); });
          };
        }
        var bSwipe = document.getElementById('btnTab2FocusSwipe');
        if (bSwipe) bSwipe.onclick = openFocusSwipeModal;
        var bLinksOnly = document.getElementById('btnTab2LinksOnlyView');
        if (bLinksOnly) {
          bLinksOnly.onclick = function () {
            state.linksOnlyMode = !state.linksOnlyMode;
            state.page = 1;
            render();
          };
        }
        var lSearch = document.getElementById('tab2LinkSearchInput');
        if (lSearch) {
          lSearch.oninput = function () {
            state.linkSearchQuery = String(this.value || '').trim().toLowerCase();
            state.page = 1;
            render();
          };
        }

        document.getElementById('btnTab2FilterHasTool').onclick = function () {
          state.onlyHasToolFilter = !state.onlyHasToolFilter;
          state.page = 1;
          render();
        };

        document.getElementById('btnWlBulkImport').onclick = importBulkWatchlistLinks;
        document.getElementById('btnWlBulkSample').onclick = function () {
          document.getElementById('wlBulkInput').value = [
            'Hội Vibe Code VN | https://www.facebook.com/groups/vibehubvietnam',
            'https://www.facebook.com/saved',
            'https://www.threads.net/@openai',
            'https://www.facebook.com/profile.php?id=100000123456789',
            'https://www.facebook.com/googledeepmind'
          ].join('\n');
          MOD_01_CORE_UTILS.AppToast.show('Đã điền 5 link mẫu đủ 5 nền tảng! Bấm "+ Tự Phân Nhóm & Lưu" để xem tự chia nhóm.', 'ok');
        };

        document.getElementById('btnWlOpenGroupTabs').onclick = function () {
          var list = state.watchlist.filter(function (s) {
            var active = s.IsActive !== false && String(s.IsActive).toUpperCase() !== 'FALSE';
            var matchPlat = state.activePlatformFilter === 'ALL' || (s.Platform || 'FACEBOOK_PAGE') === state.activePlatformFilter;
            return active && matchPlat && s.SourceUrl;
          }).slice(0, 5);
          if (list.length === 0) return MOD_01_CORE_UTILS.AppToast.show('Không có link đang bật nào trong nhóm này.', 'warn');
          for (var i = 0; i < list.length; i++) {
            window.open(list[i].SourceUrl, '_blank', 'noopener');
          }
          MOD_01_CORE_UTILS.AppToast.show('Đã mở ' + list.length + ' tab nguồn (nếu trình duyệt chặn popup, bấm Cho phép ở thanh địa chỉ).', 'ok');
        };

        document.getElementById('btnBinAll').onclick = function () { state.activeBin = 'ALL'; state.page = 1; render(); };
        document.getElementById('btnBinApproved').onclick = function () { state.activeBin = 'APPROVED'; state.page = 1; render(); };
        document.getElementById('btnBinA').onclick = function () { state.activeBin = 'LEAD_MAGNET'; state.page = 1; render(); };
        document.getElementById('btnBinB').onclick = function () { state.activeBin = 'PURE_SPAM'; state.page = 1; render(); };
        document.getElementById('btnTab2ShowAllSources').onclick = function () { state.selectedSourceUuid = 'ALL'; state.page = 1; render(); };
        var bClrTag = document.getElementById('btnTab2ClearTags');
        if (bClrTag) bClrTag.onclick = function () { state.selectedTags = []; state.page = 1; render(); };
        var bPreVibe = document.getElementById('btnTab2TagPresetVibe');
        if (bPreVibe) {
          bPreVibe.onclick = function () {
            state.selectedTags = VIBE_CODE_PRESET_KEYS.slice();
            state.page = 1;
            render();
            MOD_01_CORE_UTILS.AppToast.show('🔥 Đã lọc toàn bộ bài thuộc Nhóm VIBE CODE (' + (state._lastFilteredEntries ? state._lastFilteredEntries.length : 0) + ' bài)! Bấm "Xuất All (.MD)" hoặc "Viết Full Quy Trình" ngay bên dưới.', 'ok');
          };
        }
        var bExpMd = document.getElementById('btnTab2ExportFilteredMd');
        if (bExpMd) {
          bExpMd.onclick = function () {
            var list = state._lastFilteredEntries || state._lastRenderedEntries || [];
            if (list.length === 0) return MOD_01_CORE_UTILS.AppToast.show('Không có bài viết nào để xuất!', 'warn');
            var lbl = getCurrentActiveTagLabels();
            var md = buildConsolidatedMarkdownFromEntries(list, lbl);
            var blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
            var url = URL.createObjectURL(blob);
            var a = document.createElement('a');
            a.href = url;
            a.download = 'VAM_SOCIAL_' + lbl.replace(/[^0-9A-Za-z_\-]/g, '_').substring(0, 40) + '_' + list.length + 'bai_' + MOD_01_CORE_UTILS.nowIso().slice(0, 10) + '.md';
            document.body.appendChild(a); a.click(); document.body.removeChild(a);
            URL.revokeObjectURL(url);
            MOD_01_CORE_UTILS.AppToast.show('✓ Đã xuất ' + list.length + ' bài viết (' + Math.round(md.length / 1024) + ' KB) ra 1 file .MD sạch để tái sử dụng!', 'ok');
          };
        }
        var bCpMd = document.getElementById('btnTab2CopyFilteredMd');
        if (bCpMd) {
          bCpMd.onclick = function () {
            var list = state._lastFilteredEntries || state._lastRenderedEntries || [];
            if (list.length === 0) return MOD_01_CORE_UTILS.AppToast.show('Không có bài viết nào để Copy!', 'warn');
            var md = buildConsolidatedMarkdownFromEntries(list, getCurrentActiveTagLabels());
            MOD_01_CORE_UTILS.copyPlainText(md, '✓ Đã Copy trọn bộ ' + list.length + ' bài viết (' + Math.round(md.length / 1024) + ' KB) — sẵn sàng dán vào Gemini Pro / NotebookLM!');
          };
        }
        loadTopicExcludeCfg();
        var chkEx = document.getElementById('chkTab2TopicExclude');
        var inpEx = document.getElementById('inpTab2TopicExcludeKws');
        if (chkEx) {
          chkEx.checked = state.topicExcludeEnabled;
          chkEx.onchange = function () {
            state.topicExcludeEnabled = Boolean(this.checked);
            saveTopicExcludeCfg();
            state.page = 1;
            render();
          };
        }
        if (inpEx) {
          inpEx.value = (state.topicExcludeKeywords || []).join(', ');
          inpEx.onchange = function () {
            state.topicExcludeKeywords = String(this.value || '').split(/[,
]+/).map(function (s) { return s.trim().toLowerCase(); }).filter(Boolean);
            saveTopicExcludeCfg();
            state.page = 1;
            render();
          };
        }
        var bSyncGhT3 = document.getElementById('btnTab2SyncGhToRadar');
        if (bSyncGhT3) {
          bSyncGhT3.onclick = function () {
            if (typeof MOD_22_CROSSTAB_BRIDGE !== 'undefined' && MOD_22_CROSSTAB_BRIDGE.syncFacebookGithubLinksToRepoRadar) {
              MOD_22_CROSSTAB_BRIDGE.syncFacebookGithubLinksToRepoRadar(false);
            }
          };
        }
        var bSendPb = document.getElementById('btnTab2SendBatchToPlaybook');
        if (bSendPb) {
          bSendPb.onclick = function () {
            var list = state._lastFilteredEntries || state._lastRenderedEntries || [];
            if (list.length === 0) return MOD_01_CORE_UTILS.AppToast.show('Không có bài nào trong bộ lọc hiện tại!', 'warn');
            var cleanBatch = list.map(function (en, i) {
              var raw = en.kind === 'APPROVED' ? cleanSocialPostText(en.data.RawSourcePreview || en.data.CoreSummary3Bullets || '') : cleanSocialPostText(en.data.PostPreview || '');
              var ttl = en.kind === 'APPROVED' ? pickCleanTitle(en.data.ConceptTitle, raw, 'Bài #' + (i + 1)) : pickCleanTitle('', raw, 'Bài #' + (i + 1));
              return { refId: en.kind === 'APPROVED' ? en.data.CardUUID : en.data.ItemUUID, title: ttl, text: raw, tags: (en._tags || []).map(function (t) { return t.label; }) };
            });
            if (typeof MOD_16_SUPER_BRAIN !== 'undefined' && MOD_16_SUPER_BRAIN.receiveBatchForFullPlaybook) {
              MOD_16_SUPER_BRAIN.receiveBatchForFullPlaybook(cleanBatch, getCurrentActiveTagLabels());
            }
          };
        }
        document.getElementById('btnSocialAutoSyncToggle').onclick = function () {
          state.autoSyncEnabled = !state.autoSyncEnabled;
          MOD_01_CORE_UTILS.safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.SOCIAL_AUTO_SYNC, state.autoSyncEnabled ? 'true' : 'false');
          syncAutoSyncButtonUI();
          MOD_01_CORE_UTILS.AppToast.show(state.autoSyncEnabled ? 'Đã BẬT Auto-Sync Live (tự động kéo & lọc bài từ FB)!' : 'Đã TẮT Auto-Sync Live.', 'info');
          if (state.autoSyncEnabled) pullAndAutoFilterFromSheets(true);
        };
        document.getElementById('btnQuarDeleteAll').onclick = deleteAllInCurrentBin;
        document.getElementById('btnTab2Prev').onclick = function () { if (state.page > 1) { state.page--; render(); } };
        document.getElementById('btnTab2Next').onclick = function () { state.page++; render(); };

        document.getElementById('btnQuarReFilter').onclick = function () {
          var b = this;
          b.disabled = true;
          b.textContent = 'Đang lọc thông minh...';
          runSmartReFilterPending().then(function (r) {
            b.disabled = false;
            b.textContent = 'Lọc Lại Thông Minh';
            if (r.total === 0) return MOD_01_CORE_UTILS.AppToast.show('Không có bài nào chờ duyệt để lọc lại.', 'info');
            MOD_01_CORE_UTILS.AppToast.show('Đã lọc lại ' + r.total + ' bài (' + (r.usedAi ? '0đ + AI' : '0đ') + ')! Tab 1: +' + r.tab1 + ' | Ngăn A: ' + r.binA + ' | Ngăn B: ' + r.binB, 'ok');
            MOD_04_TAB1_KNOWLEDGE.reload();
            reload();
            MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
          }).catch(function (err) {
            b.disabled = false;
            b.textContent = 'Lọc Lại Thông Minh';
            MOD_01_CORE_UTILS.AppToast.show('Lỗi lọc lại: ' + err.message, 'err');
          });
        };

        document.getElementById('btnSocialLoadSample').onclick = function () {
          var sampleBatch = {
            platform: 'FACEBOOK_GROUP',
            sourceName: 'Hội Vibe Code & AI Agent VN',
            sourceUrl: 'https://www.facebook.com/groups/vibecode-demo',
            posts: [
              {
                postId: 'sample_fb_101',
                authorName: 'Minh Kiến Trúc',
                postUrl: 'https://www.facebook.com/posts/sample_101',
                content: 'Chia sẻ quy trình Vibe Code 3 bước dựng Web App dạy Tiếng Anh EMI cho giáo viên Toán Lý Hóa bằng Single-file HTML + IndexedDB + Google Apps Script 0 đồng.\n[ASSET_START]\n# RULE: Keep Single-File Fast\n* Always paginate <= 20 items\n[ASSET_END]'
              },
              {
                postId: 'sample_fb_102_dup_content',
                authorName: 'Nick Copy',
                postUrl: 'https://www.facebook.com/posts/sample_102',
                content: 'Chia sẻ quy trình Vibe Code 3 bước dựng Web App dạy Tiếng Anh EMI cho giáo viên Toán Lý Hóa bằng Single-file HTML + IndexedDB + Google Apps Script 0 đồng.\n(Bài này khác postId nhưng trùng 120 ký tự đầu -> bị chặn ở Lớp 2!)'
              },
              {
                postId: 'sample_fb_103_lead',
                authorName: 'Săn Repo AI',
                postUrl: 'https://www.facebook.com/posts/sample_103',
                content: 'Ai muốn nhận bộ tài liệu cài đặt https://github.com/pocketbase/pocketbase kết hợp n8n và MCP chạy 0 đồng thì comment chấm dưới bài mình inbox gửi nhé!'
              },
              {
                postId: 'sample_fb_104_spam',
                authorName: 'Tuyển CTV Online',
                postUrl: 'https://www.facebook.com/posts/sample_104',
                content: 'Tuyển cộng tác viên làm tại nhà thu nhập 500k/ngày, tham gia nhóm zalo ngay, ib nhận việc miễn phí!'
              }
            ]
          };
          document.getElementById('socialIngestInput').value = JSON.stringify(sampleBatch, null, 2);
          MOD_01_CORE_UTILS.AppToast.show('Đã điền 4 bài mẫu! Bấm "Lọc Thông Minh (Auto)" ngay bên dưới.', 'ok');
        };

        /* DONG BO NGAY (MANUAL TRIGGER) */
        document.getElementById('btnSocialPullGas').onclick = function () {
          pullAndAutoFilterFromSheets(false, false);
        };
        var btnRec = document.getElementById('btnTab2ReconcileSheets');
        if (btnRec) {
          btnRec.onclick = function () {
            pullAndAutoFilterFromSheets(false, true);
          };
        }
      }

      return {
        init: function () { bindControls(); setupLiveAutoSyncHooks(); return reload(); },
        reload: reload,
        pullAndAutoFilterFromSheets: pullAndAutoFilterFromSheets,
        deduplicateWatchlistList: deduplicateWatchlistList,
        doesRecordBelongToSource: doesRecordBelongToSource,
        setSearch: setSearch,
        computeContentHash120: computeContentHash120,
        detectToolsAndRepos: detectToolsAndRepos,
        classifyPostTier1: classifyPostTier1,
        parseBulkSocialLinks: parseBulkSocialLinks,
        computeAutoTrustScore: computeAutoTrustScore,
        cleanAuthorDisplay: cleanAuthorDisplay,
        extractAllGithubUrlsFromEntries: extractAllGithubUrlsFromEntries,
        loadCustomKeywordRules: loadCustomKeywordRules,
        handleShortcutKey: handleShortcutKey,
        REDDIT_SUB_PRESETS: REDDIT_SUB_PRESETS,
        normalizeRedditPostToQuarantine: normalizeRedditPostToQuarantine,
        isFacebookUiChromeJunk: isFacebookUiChromeJunk,
        toAsciiCompactSlug: toAsciiCompactSlug,
        splitPostBodyAndComments: splitPostBodyAndComments,
        detectPlatformFromUrl: detectPlatformFromUrl,
        cleanAndFilterSingleCommentLine: cleanAndFilterSingleCommentLine,
        formatViDateTime: formatViDateTime,
        normalizeQuarBin: normalizeQuarBin,
        extractPostTopicTags: extractPostTopicTags,
        TOPIC_TAG_DEFS: TOPIC_TAG_DEFS,
        shouldExcludeByTopic: shouldExcludeByTopic
      };
    })();
    /* === MODULE MOD_05_TAB2_SOCIAL_QUARANTINE END === */
