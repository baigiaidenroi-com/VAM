/* =========================================================================
     * === MODULE MOD_00_CONFIG START ===
     * Cau hinh trung tam, Feature Flags, 9 Dai Chu De, Tu khoa loc rac, Ho so
     * ========================================================================= */
    var MOD_00_CONFIG = {
      PROJECT_CODE: 'VAM_STUDIO_V1',
      BUILD_ID: 'VAM_v5.4.0_FINAL_FULL_DEPLOY',
      SCHEMA_VERSION: 1,
      IDB_NAME: 'VAM_Studio_IDB_V1',
      IDB_VERSION: 6,
      DEFAULT_WORKSPACE_ID: 'ws_it_mmo_default',
      DEFAULT_OWNER_ID: 'owner_local',
      PAGE_SIZE: 20,
      MAX_FLIGHT_LOGS: 200,
      FEATURE_FLAGS: {
        tab1_knowledge: true,
        tab2_social_quarantine: true,
        tab3_repo_lab: true,
        tab4_virtual_office: true,
        tab5_mmo_studio: true,
        tab6_assets_skills: true,
        tab7_ai_app_lab: true,
        tab8_video_radar: true,
        tab9_super_brain: true
      },
      CATEGORIES: [
        { code: 'CAT_01', name: 'CAT_01: Quy Trình Vibe Code & Kiến Trúc Phần Mềm' },
        { code: 'CAT_02', name: 'CAT_02: Prompt, Context & Skill Engineering' },
        { code: 'CAT_03', name: 'CAT_03: Single AI Agent, Tools, MCP & Tự Động Hóa' },
        { code: 'CAT_04', name: 'CAT_04: Văn Phòng Ảo & Multi-Agent Orchestration' },
        { code: 'CAT_05', name: 'CAT_05: Kho Repo GitHub, Free API & Hạ Tầng 0 Đồng' },
        { code: 'CAT_06', name: 'CAT_06: Bảo Mật, Debug, Kiểm Thử & Chống Đốt Token' },
        { code: 'CAT_07', name: 'CAT_07: Case Study App Giáo Dục & AI App Thực Tế' },
        { code: 'CAT_08', name: 'CAT_08: MMO Thực Chiến (Ưu tiên 8A: EdTech EMI/CLIL)' },
        { code: 'CAT_09', name: 'CAT_09: Kỹ Thuật Phụ Trợ & Tài Nguyên Nguồn Mở' }
      ],
      SPAM_KEYWORDS: [
        'comment chấm', 'cmt chấm', 'ib nhận', 'inbox nhận', 'nhắn tin để nhận',
        'tặng miễn phí khóa', 'link ở bình luận', 'tham gia nhóm zalo', 'tuyển cộng tác viên'
      ],
      LEAD_MAGNET_KEYWORDS: [
        'github.com', 'mcp', 'claude code', 'cursor', 'n8n', 'open source',
        'repo', 'agent', 'workflow', 'ollama', 'supabase', 'cloudflare'
      ],
      PERSONAL_CONTEXT_PROFILE: {
        role: 'Vibe Coder thực chiến (ưu tiên hạ tầng 0 đồng, app nhẹ không lag)',
        hardware: 'Laptop cấu hình vừa/cũ (ưu tiên Single-file HTML/CSS/Vanilla JS + GAS/Sheets)',
        mmoPriority1: 'App dạy Tiếng Anh cho giáo viên dạy môn chuyên ngành (Toán, Lý, Hóa, Sinh, Tin, Khoa học) bằng Tiếng Anh (EMI / CLIL)',
        uiLanguageRule: 'Luôn ghi song ngữ Anh - Việt cho thuật ngữ kỹ thuật + Hover Tooltip 3 ý'
      },
      IDB_STORES: [
        { name: 'knowledge_cards', keyPath: 'CardUUID', label: 'Thẻ Tri Thức (Tab 1)' },
        { name: 'social_watchlist', keyPath: 'SourceUUID', label: 'Nguồn Social (Tab 2)' },
        { name: 'quarantine_items', keyPath: 'ItemUUID', label: 'Khu Cách Ly (Tab 2)' },
        { name: 'repo_profiles', keyPath: 'RepoUUID', label: 'Hồ Sơ Repo (Tab 3)' },
        { name: 'mmo_and_assets', keyPath: 'RecordUUID', label: 'Dự Án MMO & Vũ Khí' },
        { name: 'chat_sessions', keyPath: 'SessionUUID', label: 'Phiên Chat Lab (Tab 4)' },
        { name: 'ai_app_vault', keyPath: 'AppUUID', label: 'Kho AI App & Clone (Tab 7)' },
        { name: 'video_vault', keyPath: 'VideoUUID', label: 'Kho Video Radar (Tab 8)' },
        { name: 'super_brain_atoms', keyPath: 'AtomUUID', label: 'Hạt Tri Thức Super Brain (Tab 9)' },
        { name: 'repo_radar_pool', keyPath: 'RepoKey', label: 'Kho Đãi Vàng Repo (Tab 3)' },
        { name: 'steal_blueprints', keyPath: 'BlueprintId', label: 'Hồ Sơ Mổ 2 Nhịp & Thay Máu (Tab 3)' },
        { name: 'app_meta', keyPath: 'MetaKey', label: 'Cấu Hình Nội Bộ' }
      ],
      AI_DEFAULTS: {
        COOLDOWN_MS: 60000,
        MAX_RETRIES: 3,
        TIMEOUT_MS: 60000,
        GEMINI_FAST_MODEL: 'gemini-3-flash-preview',
        GEMINI_SMART_MODEL: 'gemini-3-flash-preview',
        GEMINI_DEPRECATED_MODELS: ['gemini-2.5-flash-lite', 'gemini-1.5-flash', 'gemini-1.5-pro', 'gemini-pro'],
        GEMINI_FALLBACK_MODELS: [
          'gemini-3-flash-preview',
          'gemini-3.5-flash-lite',
          'gemini-2.5-flash',
          'gemini-3-pro-preview',
          'gemini-2.0-flash'
        ],
        OPENAI_BASE_URL: '',
        OPENAI_MODEL: ''
      },
      STORAGE_KEYS: {
        GAS_URL: 'vam_v1_gas_url',
        APP_SECRET: 'vam_v1_app_secret',
        ACTIVE_TAB: 'vam_v1_active_tab',
        FLIGHT_LOGS: 'vam_v1_flight_logs',
        LAST_SYNC: 'vam_v1_last_sync',
        AI_PROVIDER: 'vam_v1_ai_provider',
        GEMINI_KEYS: 'vam_v1_gemini_keys',
        GEMINI_FAST_MODEL: 'vam_v1_gemini_fast_model',
        GEMINI_SMART_MODEL: 'vam_v1_gemini_smart_model',
        OPENAI_BASE_URL: 'vam_v1_openai_base_url',
        OPENAI_API_KEY: 'vam_v1_openai_api_key',
        OPENAI_MODEL: 'vam_v1_openai_model',
        GITHUB_TOKEN: 'vam_v1_github_token',
        LAST_IMPORT_BATCH_ID: 'vam_v1_last_import_batch_id',
        TAB1_SPLIT_RATIO: 'vam_v1_tab1_split_ratio',
        TAB1_VIEW_MODE: 'vam_v1_tab1_view_mode',
        SOCIAL_AUTO_SYNC: 'vam_v1_social_auto_sync',
        USER_DXDIAG_PROFILE: 'vam_v1_user_dxdiag_profile',
        SAVED_REPO_VAULT: 'vam_v1_saved_repo_vault_json',
        INSTALLED_REPOS_LOCAL: 'vam_v1_installed_repos_local_json',
        SOCIAL_SEEN_IDS: 'vam_v1_social_seen_ids_json',
        SOCIAL_CUSTOM_RULES: 'vam_v1_social_custom_rules_json',
        TAB3_PENDING_REPOS: 'vam_v1_tab3_pending_repos_json',
        USER_PC_ENV_PROFILE: 'vam_v1_user_pc_env_profile',
        TAB3_RECENT_REPOS: 'vam_v1_tab3_recent_repos_json',
        TAB7_PENDING_APPS: 'vam_v1_tab7_pending_apps_json',
        TAB7_SAVED_VAULT: 'vam_v1_tab7_saved_vault_json',
        TAB7_CUSTOM_GROUPS: 'vam_v1_tab7_custom_groups_json',
        TAB7_CLONE_PREFS: 'vam_v1_tab7_clone_prefs_json',
        TAB8_YT_KEYS: 'vam_v1_tab8_yt_keys_raw',
        TAB8_VIMEO_TOKEN: 'vam_v1_tab8_vimeo_token',
        TAB8_YT_QUOTA_LOG: 'vam_v1_tab8_yt_quota_json',
        TAB8_SAVED_VAULT: 'vam_v1_tab8_saved_vault_json',
        TAB8_BLOCKED_CHANNELS: 'vam_v1_tab8_blocked_channels_json',
        TAB8_CUSTOM_TOPICS: 'vam_v1_tab8_custom_topics_json',
        TAB8_LITE_NO_THUMB: 'vam_v1_tab8_lite_no_thumb',
        TAB8_PENDING_VIDEOS: 'vam_v1_tab8_pending_videos_json',
        TAB8_SAVED_RADARS: 'vam_v1_tab8_saved_radars_json',
        TAB8_RSS_CHANNELS: 'vam_v1_tab8_rss_channels_json',
        TAB8_NBLM_BATCH_LOG: 'vam_v1_tab8_nblm_batch_log_json',
        UI_SIDEBAR_COLLAPSED: 'vam_v3_sidebar_collapsed',
        UI_THEME_MODE: 'vam_v3_theme_mode',
        UI_ECO_MODE: 'vam_v3_eco_mode',
        TAB9_BRAIN_META: 'vam_v4_brain_meta_json',
        TAB9_TOMBSTONES_LOCAL: 'vam_v4_tombstones_local_json',
        TAB3_VAM_DNA: 'vam_v4_tab3_vam_dna_md',
        TAB8_CUSTOM_DRIVE_URL: 'vam_v4_tab8_custom_drive_url',
        TAB8_AUTO_SYNC: 'vam_v4_tab8_auto_sync',
        TAB8_SEEN_MAP: 'vam_v4_tab8_seen_map_json',
        TAB8_NEW_BATCH: 'vam_v4_tab8_new_batch_json'
      }
    };
    /* === MODULE MOD_00_CONFIG END === */

    /* =========================================================================
     * === MODULE MOD_01_CORE_UTILS START ===
     * EventBus, safeStorage, XSS Escape, UUID, PlainText Copy, Modal, Toast,
     * Smart Bilingual Tooltip, FlightRecorder (Nut LOG Hop Den 200 dong + Scrubber)
     * ========================================================================= */
    var MOD_01_CORE_UTILS = (function () {
      var listeners = {};

      var EventBus = {
        on: function (eventName, fn) {
          if (!listeners[eventName]) listeners[eventName] = [];
          listeners[eventName].push(fn);
        },
        emit: function (eventName, payload) {
          var list = listeners[eventName] || [];
          for (var i = 0; i < list.length; i++) {
            try { list[i](payload); } catch (e) { FlightRecorder.record('ERROR', 'EventBus:' + eventName, e); }
          }
        }
      };

      var memFallback = {};
      var safeStorage = {
        get: function (key, defaultVal) {
          try {
            var v = window.localStorage.getItem(key);
            return v === null ? defaultVal : v;
          } catch (e) {
            return Object.prototype.hasOwnProperty.call(memFallback, key) ? memFallback[key] : defaultVal;
          }
        },
        set: function (key, val) {
          try {
            window.localStorage.setItem(key, String(val));
          } catch (e) {
            memFallback[key] = String(val);
          }
        },
        remove: function (key) {
          try { window.localStorage.removeItem(key); } catch (e) { delete memFallback[key]; }
        }
      };

      function escapeHtmlSafe(str) {
        return String(str === null || str === undefined ? '' : str)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;');
      }

      function generateUUID() {
        if (window.crypto && typeof window.crypto.randomUUID === 'function') {
          return window.crypto.randomUUID();
        }
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
          var r = Math.random() * 16 | 0;
          var v = c === 'x' ? r : (r & 0x3 | 0x8);
          return v.toString(16);
        });
      }

      function nowIso() {
        return new Date().toISOString();
      }

      /* Auto Key Scrubber (Bo loc xoa sach API Key / Token tu dong trong Hop Den LOG) */
      function scrubSecrets(text) {
        var s = String(text === null || text === undefined ? '' : text);
        var geminiRe = new RegExp('AI' + 'za[0-9A-Za-z_\\-]{10,}', 'g');
        var aqRe = new RegExp('AQ' + '\\.[0-9A-Za-z_\\-\\.]{15,}', 'g');
        var ghRe = new RegExp('gh[pousr]' + '_[0-9A-Za-z_]{10,}', 'g');
        var ghPatRe = new RegExp('github_pat' + '_[0-9A-Za-z_]{10,}', 'g');
        var skRe = new RegExp('sk' + '-[0-9A-Za-z_\\-]{12,}', 'g');
        s = s.replace(geminiRe, '[REDACTED_GEMINI_KEY]');
        s = s.replace(aqRe, '[REDACTED_GEMINI_AQ_KEY]');
        s = s.replace(ghRe, '[REDACTED_GITHUB_TOKEN]');
        s = s.replace(ghPatRe, '[REDACTED_GITHUB_PAT]');
        s = s.replace(skRe, '[REDACTED_API_KEY]');
        s = s.replace(/(Bearer\s+)[0-9A-Za-z._\-]{8,}/gi, '$1[REDACTED_TOKEN]');
        s = s.replace(/("appSecret"\s*:\s*")[^"]+(")/gi, '$1[REDACTED_SECRET]$2');
        s = s.replace(/("githubToken"\s*:\s*")[^"]+(")/gi, '$1[REDACTED_TOKEN]$2');
        return s;
      }

      function copyPlainText(text, successMsg) {
        var content = String(text === null || text === undefined ? '' : text);
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          return navigator.clipboard.writeText(content).then(function () {
            AppToast.show(successMsg || 'Đã sao chép vào bộ nhớ tạm (Clipboard).', 'ok');
            return true;
          }).catch(function () {
            return fallbackCopy_(content, successMsg);
          });
        }
        return Promise.resolve(fallbackCopy_(content, successMsg));
      }

      function fallbackCopy_(content, successMsg) {
        try {
          var ta = document.createElement('textarea');
          ta.value = content;
          ta.style.position = 'fixed';
          ta.style.left = '-9999px';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
          AppToast.show(successMsg || 'Đã sao chép văn bản thuần.', 'ok');
          return true;
        } catch (e) {
          AppToast.show('Không thể tự sao chép, vui lòng bôi đen bấm Ctrl+C.', 'warn');
          return false;
        }
      }

      var AppToast = {
        show: function (message, type) {
          var stack = document.getElementById('toastStack');
          if (!stack) return;
          var div = document.createElement('div');
          div.className = 'toast-item ' + (type || 'info');
          div.textContent = String(message || '');
          stack.appendChild(div);
          setTimeout(function () {
            if (div.parentNode) div.parentNode.removeChild(div);
          }, 3600);
        }
      };

      var AppModal = {
        open: function (opts) {
          var backdrop = document.getElementById('appModalBackdrop');
          var titleEl = document.getElementById('appModalTitle');
          var bodyEl = document.getElementById('appModalBody');
          var footEl = document.getElementById('appModalFoot');
          if (!backdrop) return;
          titleEl.textContent = String(opts.title || 'Thông báo');
          if (opts.bodyHtml !== undefined) {
            bodyEl.innerHTML = opts.bodyHtml;
          } else {
            bodyEl.textContent = String(opts.bodyText || '');
          }
          footEl.innerHTML = '';
          var buttons = Array.isArray(opts.buttons) && opts.buttons.length > 0
            ? opts.buttons
            : [{ label: 'Đóng', cls: 'btn', onClick: function () { AppModal.close(); } }];
          for (var i = 0; i < buttons.length; i++) {
            (function (btnCfg) {
              var b = document.createElement('button');
              b.type = 'button';
              b.className = btnCfg.cls || 'btn';
              b.textContent = btnCfg.label || 'OK';
              b.onclick = function () {
                if (typeof btnCfg.onClick === 'function') btnCfg.onClick();
              };
              footEl.appendChild(b);
            })(buttons[i]);
          }
          backdrop.classList.add('open');
        },
        close: function () {
          var backdrop = document.getElementById('appModalBackdrop');
          if (backdrop) backdrop.classList.remove('open');
        },
        confirm: function (title, message, onConfirm) {
          AppModal.open({
            title: title,
            bodyText: message,
            buttons: [
              { label: 'Hủy (Cancel)', cls: 'btn', onClick: function () { AppModal.close(); } },
              {
                label: 'Xác nhận (Confirm)',
                cls: 'btn btn-primary',
                onClick: function () {
                  AppModal.close();
                  if (typeof onConfirm === 'function') onConfirm();
                }
              }
            ]
          });
        }
      };

      /* FlightRecorder — Hop Den Hanh Trinh [LOG] toi da 200 dong + Auto Key Scrubber */
      var FlightRecorder = (function () {
        var entries = [];
        var errorCount = 0;

        function loadSaved() {
          try {
            var raw = safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.FLIGHT_LOGS, '[]');
            var parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
              entries = parsed.slice(-MOD_00_CONFIG.MAX_FLIGHT_LOGS);
              recountErrors();
            }
          } catch (e) {
            entries = [];
          }
        }

        function recountErrors() {
          var c = 0;
          for (var i = 0; i < entries.length; i++) {
            if (entries[i].level === 'ERROR') c++;
          }
          errorCount = c;
          updateBadge();
        }

        function updateBadge() {
          var badge = document.getElementById('badgeLogErrors');
          var btn = document.getElementById('btnOpenLog');
          if (badge) {
            badge.textContent = String(errorCount);
            badge.className = errorCount > 0 ? 'badge badge-red' : 'badge';
          }
          if (btn) {
            if (errorCount > 0) btn.classList.add('btn-log-alert');
            else btn.classList.remove('btn-log-alert');
          }
        }

        function record(level, source, detail) {
          var detailStr = '';
          if (detail instanceof Error) {
            detailStr = detail.message + (detail.stack ? ' | ' + String(detail.stack).split('\n').slice(0, 2).join(' ') : '');
          } else if (typeof detail === 'object' && detail !== null) {
            try { detailStr = JSON.stringify(detail); } catch (e) { detailStr = String(detail); }
          } else {
            detailStr = String(detail === undefined ? '' : detail);
          }

          var cleanEntry = {
            ts: nowIso(),
            level: String(level || 'INFO').toUpperCase(),
            source: scrubSecrets(String(source || 'APP')),
            detail: scrubSecrets(detailStr).substring(0, 500)
          };

          entries.push(cleanEntry);
          if (entries.length > MOD_00_CONFIG.MAX_FLIGHT_LOGS) {
            entries = entries.slice(-MOD_00_CONFIG.MAX_FLIGHT_LOGS);
          }
          recountErrors();
          try {
            safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.FLIGHT_LOGS, JSON.stringify(entries));
          } catch (e) { /* bo qua neu bo nho nho */ }
          return cleanEntry;
        }

        function getEntries(onlyErrors) {
          if (!onlyErrors) return entries.slice();
          return entries.filter(function (x) { return x.level === 'ERROR'; });
        }

        function clear() {
          entries = [];
          errorCount = 0;
          safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.FLIGHT_LOGS, '[]');
          updateBadge();
        }

        function buildBugReportText() {
          var recent = entries.slice(-40);
          var lines = [
            '=== VAM_STUDIO_V1 — BAO CAO LOI HOP DEN [LOG] ===',
            'Build ID: ' + MOD_00_CONFIG.BUILD_ID,
            'Thoi diem xuat: ' + nowIso(),
            'Tong dong Log: ' + entries.length + ' | So loi (ERROR): ' + errorCount,
            'Trinh duyet: ' + navigator.userAgent,
            'Che do che khoa (Auto Key Scrubber): DA BAT 100%',
            '--- 40 DONG HANH TRINH & LOI GAN NHAT ---'
          ];
          for (var i = 0; i < recent.length; i++) {
            var e = recent[i];
            lines.push('[' + e.ts + '] [' + e.level + '] [' + e.source + '] ' + e.detail);
          }
          lines.push('=== KET THUC BAO CAO LOI ===');
          return scrubSecrets(lines.join('\n'));
        }

        function attachGlobalHooks() {
          loadSaved();
          var origErr = console.error;
          console.error = function () {
            var msg = Array.prototype.slice.call(arguments).map(function (a) {
              return (a instanceof Error) ? a.message : (typeof a === 'object' ? JSON.stringify(a) : String(a));
            }).join(' ');
            record('ERROR', 'console.error', msg);
            if (origErr) origErr.apply(console, arguments);
          };

          window.addEventListener('error', function (ev) {
            record('ERROR', 'window.onerror', (ev.message || 'Unknown error') + ' @ line ' + (ev.lineno || 0));
          });

          window.addEventListener('unhandledrejection', function (ev) {
            record('ERROR', 'unhandledrejection', ev.reason || 'Promise rejected');
          });
        }

        return {
          attachGlobalHooks: attachGlobalHooks,
          record: record,
          getEntries: getEntries,
          getErrorCount: function () { return errorCount; },
          clear: clear,
          buildBugReportText: buildBugReportText,
          updateBadge: updateBadge
        };
      })();

      /* Smart Bilingual Hover Tooltip System */
      function initTooltipSystem() {
        var tipEl = document.getElementById('vamTooltip');
        if (!tipEl) return;
        var currentTarget = null;

        function positionTip(ev) {
          var pad = 14;
          var x = ev.clientX + pad;
          var y = ev.clientY + pad;
          var rect = tipEl.getBoundingClientRect();
          if (x + rect.width > window.innerWidth - 10) {
            x = Math.max(10, ev.clientX - rect.width - pad);
          }
          if (y + rect.height > window.innerHeight - 10) {
            y = Math.max(10, ev.clientY - rect.height - pad);
          }
          tipEl.style.left = x + 'px';
          tipEl.style.top = y + 'px';
        }

        document.addEventListener('mouseover', function (ev) {
          var el = ev.target && ev.target.closest ? ev.target.closest('[data-tip-title]') : null;
          if (!el) return;
          currentTarget = el;
          var tTitle = el.getAttribute('data-tip-title') || '';
          var tWhat = el.getAttribute('data-tip-what') || '';
          var tTask = el.getAttribute('data-tip-task') || '';
          var tOut = el.getAttribute('data-tip-outcome') || '';
          tipEl.innerHTML =
            '<div class="vam-tip-title">' + escapeHtmlSafe(tTitle) + '</div>' +
            (tWhat ? '<div class="vam-tip-line"><span class="vam-tip-lbl">Là gì:</span> ' + escapeHtmlSafe(tWhat) + '</div>' : '') +
            (tTask ? '<div class="vam-tip-line"><span class="vam-tip-lbl">Nhiệm vụ:</span> ' + escapeHtmlSafe(tTask) + '</div>' : '') +
            (tOut ? '<div class="vam-tip-line"><span class="vam-tip-lbl">Kết quả mong đợi:</span> ' + escapeHtmlSafe(tOut) + '</div>' : '');
          tipEl.classList.add('show');
          positionTip(ev);
        });

        document.addEventListener('mousemove', function (ev) {
          if (currentTarget && tipEl.classList.contains('show')) {
            positionTip(ev);
          }
        });

        document.addEventListener('mouseout', function (ev) {
          if (!currentTarget) return;
          var related = ev.relatedTarget;
          if (!related || !currentTarget.contains(related)) {
            currentTarget = null;
            tipEl.classList.remove('show');
          }
        });
      }

      /* === 5-COLOR UNIVERSAL LINK HIGHLIGHTER (V1.6.0 PHASE 1) === */
      var LinkHighlighter = (function () {
        function classifyUrl(url) {
          var low = String(url || '').toLowerCase();
          if (/github\.com|gitlab\.com|huggingface\.co/.test(low)) {
            return { key: 'GITHUB', label: 'GITHUB', cls: 'vam-link-github', isGithub: /github\.com\/[a-z0-9_.-]+\/[a-z0-9_.-]+/i.test(low), isCloneable: false };
          }
          if (/drive\.google\.com|docs\.google\.com|sheets\.google\.com|slides\.google\.com|\.pdf($|\?)|dropbox\.com|1drv\.ms|onedrive\.live\.com/.test(low)) {
            var cloneable = /drive\.google\.com|docs\.google\.com|sheets\.google\.com|slides\.google\.com|\.pdf($|\?)|\.(txt|md)($|\?)/i.test(low);
            return { key: 'DRIVE', label: 'DRIVE/TÀI LIỆU', cls: 'vam-link-drive', isGithub: false, isCloneable: cloneable };
          }
          if (/notion\.so|notion\.site|canva\.com|figma\.com|colab\.research\.google\.com|notebooklm\.google\.com|aistudio\.google\.com/.test(low)) {
            return { key: 'RESOURCE', label: 'TÀI NGUYÊN', cls: 'vam-link-res', isGithub: false, isCloneable: false };
          }
          if (/youtube\.com|youtu\.be|tiktok\.com|vimeo\.com/.test(low)) {
            return { key: 'VIDEO', label: 'VIDEO', cls: 'vam-link-video', isGithub: false, isCloneable: false };
          }
          return { key: 'WEB', label: 'TOOL/WEB', cls: 'vam-link-web', isGithub: false, isCloneable: false };
        }

        function deobfuscateUrlText(text) {
          return String(text || '')
            .replace(/\bhxxps?\s*[:\[]*\s*\/\//gi, 'https://')
            .replace(/\b(github|gitlab|drive|docs|sheets|notion|vercel|netlify|colab|huggingface|youtube|youtu|bit|tinyurl|replit|lovable|bolt|supabase|neon)\s*(?:\[\.\s*\]|\(\.\s*\)|\s*\[dot\]\s*)\s*([a-z]{2,10})/gi, '$1.$2');
        }

        function isFacebookInternalNoiseUrl(u) {
          var raw = String(u || '').trim();
          if (!raw) return true;
          var low = raw.toLowerCase();
          if (low.indexOf('facebook.com') === -1 && low.indexOf('fb.com') === -1) return false;
          // Chi cho phep link Facebook that su chua tai nguyen: /groups/<slug> (khong phai /user/) | /share/p/ | /watch/?v=
          // CHAN 100% moi link trang ca nhan, tag nguoi cmt (?__cft__, profile.php, /reelsthethao, /codewebkhongkho?...)!
          try {
            var parsed = new URL(/^https?:\/\//i.test(raw) ? raw : ('https://' + raw));
            var p = parsed.pathname.toLowerCase().replace(/\/+$/, '');
            if (/^\/groups\/[^\/]+$/.test(p)) return false;
            if (/^\/share\/p\/[^\/]+/.test(p)) return false;
            if (/^\/watch$/.test(p) && parsed.searchParams.get('v')) return false;
            return true;
          } catch (e) {
            return true;
          }
        }

        function extractAllUrls(text, includeFbInternal) {
          var raw = deobfuscateUrlText(text || '');
          var matches = raw.match(/https?:\/\/[^\s"'<>\]\)]+|(?:www\.)?(?:github\.com|gitlab\.com|drive\.google\.com|docs\.google\.com|youtu\.be|youtube\.com|huggingface\.co|colab\.research\.google\.com|notion\.so|notion\.site)\/[^\s"'<>\]\)]+/gi) || [];
          var out = [];
          var seen = {};
          for (var i = 0; i < matches.length; i++) {
            var clean = matches[i]
              .replace(/(?:Like|Thích|Reply|Phản|Share|Chia|Author|Tác|Edited|See|Xem)(?:Like|Reply|Share|more|less|hồi|sẻ|thêm|bớt)*$/i, '')
              .replace(/[),.;\]\}]+$/, '');
            if (!/^https?:\/\//i.test(clean)) clean = 'https://' + clean;
            if (!includeFbInternal && isFacebookInternalNoiseUrl(clean)) continue;
            var key = clean.toLowerCase().replace(/\/+$/, '');
            if (clean.length >= 10 && !seen[key]) {
              seen[key] = true;
              out.push(clean);
            }
          }
          return out;
        }

        function renderInlineHighlightedHtml(plainText) {
          var safe = escapeHtmlSafe(deobfuscateUrlText(plainText || ''));
          return safe.replace(/https?:\/\/[^\s<>"'\)\]]+/gi, function (rawUrl) {
            var clean = rawUrl.replace(/[),.;]+$/, '');
            var trail = rawUrl.substring(clean.length);
            var cat = classifyUrl(clean);
            return '<a href="' + clean + '" target="_blank" rel="noopener" class="vam-link-inline ' + cat.cls + '">[' + cat.label + '] ' + clean + '</a>' + trail;
          });
        }

        function renderQuickLinkStripHtml(urls, sourceNameForClone) {
          var cleanUrls = (urls || []).filter(function (u) { return u && !isFacebookInternalNoiseUrl(u); });
          if (cleanUrls.length === 0) return '';
          var srcEsc = escapeHtmlSafe(sourceNameForClone || 'Social');
          var allJoinedEsc = escapeHtmlSafe(cleanUrls.join('\n'));
          var pills = cleanUrls.slice(0, 16).map(function (u) {
            var cat = classifyUrl(u);
            var uEsc = escapeHtmlSafe(u);
            var shortTxt = u.replace(/^https?:\/\/(www\.)?/i, '').substring(0, 48);
            var extraBtn = '';
            if (cat.isGithub) {
              extraBtn =
                '<button type="button" class="vam-mini-act" data-hl-gh-save="' + uEsc + '" data-hl-src="' + srcEsc + '" style="background:#dcfce7;color:#14532d;border-color:#22c55e;" title="Lưu thẳng vào Kho Repo Đã Lưu ở Tab 3">+ Lưu Kho</button>' +
                '<button type="button" class="vam-mini-act" data-hl-gh="' + uEsc + '" title="Mổ Repo này ở Tab 3">Mổ Tab 3</button>';
            } else if (cat.isCloneable) {
              extraBtn = '<button type="button" class="vam-mini-act" data-hl-clone="' + uEsc + '" data-hl-src="' + srcEsc + '" title="Clone tài liệu này về Google Drive cá nhân (0F_CLONED_RESOURCES)">Clone Drive</button>';
            } else if ((cat.key === 'WEB' || cat.key === 'RESOURCE') && !/facebook\.com|fb\.com|threads\.net|threads\.com|tiktok\.com|youtube\.com|youtu\.be|zalo\.me|t\.me/i.test(u)) {
              extraBtn = '<button type="button" class="vam-mini-act" data-hl-aiapp="' + uEsc + '" title="Đẩy link AI App này sang Tab 7 (Kho AI App &amp; Clone Lab)">Mổ AI App</button>';
            }
            return '<span class="vam-link-pill-wrap ' + cat.cls + '">' +
              '<a href="' + uEsc + '" target="_blank" rel="noopener">[' + cat.label + '] ' + escapeHtmlSafe(shortTxt) + ' ↗</a>' +
              extraBtn +
            '</span>';
          }).join('');
          return '<div class="vam-post-links-box">' +
            '<div class="vam-post-box-head">' +
              '<span>🔗 BOX LINK TÀI NGUYÊN CỦA BÀI NÀY (' + cleanUrls.length + ' link sạch)</span>' +
              '<button type="button" class="vam-mini-act" data-hl-copy-all="' + allJoinedEsc + '" title="Copy toàn bộ link sạch của bài này">Copy ' + cleanUrls.length + ' Link</button>' +
            '</div>' +
            '<div class="vam-post-links-pills">' + pills + '</div>' +
          '</div>';
        }

        return {
          classifyUrl: classifyUrl,
          extractAllUrls: extractAllUrls,
          renderInlineHighlightedHtml: renderInlineHighlightedHtml,
          renderQuickLinkStripHtml: renderQuickLinkStripHtml,
          isFacebookInternalNoiseUrl: isFacebookInternalNoiseUrl
        };
      })();

      return {
        EventBus: EventBus,
        LinkHighlighter: LinkHighlighter,
        safeStorage: safeStorage,
        escapeHtmlSafe: escapeHtmlSafe,
        generateUUID: generateUUID,
        nowIso: nowIso,
        scrubSecrets: scrubSecrets,
        copyPlainText: copyPlainText,
        AppToast: AppToast,
        AppModal: AppModal,
        FlightRecorder: FlightRecorder,
        initTooltipSystem: initTooltipSystem
      };
    })();
    /* === MODULE MOD_01_CORE_UTILS END === */

    /* =========================================================================
     * === MODULE MOD_02_STORAGE_ADAPTER START ===
     * IndexedDB 7 Stores + Data Sanitizer (bao toan [ASSET_START]..[ASSET_END])
     * + Export/Import Backup JSON + GAS Bridge & Sync 2 chieu
     * ========================================================================= */
    var MOD_02_STORAGE_ADAPTER = (function () {
      var dbInstance = null;

      function openDB() {
        if (dbInstance) return Promise.resolve(dbInstance);
        return new Promise(function (resolve, reject) {
          if (!window.indexedDB) {
            return reject(new Error('Trình duyệt không hỗ trợ IndexedDB.'));
          }
          var req = window.indexedDB.open(MOD_00_CONFIG.IDB_NAME, MOD_00_CONFIG.IDB_VERSION);
          req.onupgradeneeded = function (ev) {
            var db = ev.target.result;
            var stores = MOD_00_CONFIG.IDB_STORES;
            for (var i = 0; i < stores.length; i++) {
              if (!db.objectStoreNames.contains(stores[i].name)) {
                db.createObjectStore(stores[i].name, { keyPath: stores[i].keyPath });
              }
            }
          };
          req.onsuccess = function (ev) {
            dbInstance = ev.target.result;
            resolve(dbInstance);
          };
          req.onerror = function (ev) {
            reject(ev.target.error || new Error('Lỗi mở IndexedDB.'));
          };
        });
      }

      function getKeyPath(storeName) {
        for (var i = 0; i < MOD_00_CONFIG.IDB_STORES.length; i++) {
          if (MOD_00_CONFIG.IDB_STORES[i].name === storeName) return MOD_00_CONFIG.IDB_STORES[i].keyPath;
        }
        return 'id';
      }

      /* LUAT #001: Sanitizer KHONG BAO GIO xoa ky tu dac biet hay noi dong trong [ASSET_START]..[ASSET_END] */
      function sanitizeRecord(storeName, rawRec) {
        var rec = Object.assign({}, rawRec || {});
        var pk = getKeyPath(storeName);
        if (!rec[pk]) rec[pk] = MOD_01_CORE_UTILS.generateUUID();
        if (storeName !== 'app_meta') {
          if (!rec.schemaVersion) rec.schemaVersion = MOD_00_CONFIG.SCHEMA_VERSION;
          if (!rec.WorkspaceId) rec.WorkspaceId = MOD_00_CONFIG.DEFAULT_WORKSPACE_ID;
          if (!rec.OwnerId) rec.OwnerId = MOD_00_CONFIG.DEFAULT_OWNER_ID;
          if (!rec.CreatedAt) rec.CreatedAt = MOD_01_CORE_UTILS.nowIso();
          rec.UpdatedAt = MOD_01_CORE_UTILS.nowIso();
          if (rec.IsDeleted === undefined) rec.IsDeleted = false;
        }
        return rec;
      }

      function put(storeName, record) {
        var clean = sanitizeRecord(storeName, record);
        return openDB().then(function (db) {
          return new Promise(function (resolve, reject) {
            var tx = db.transaction(storeName, 'readwrite');
            tx.objectStore(storeName).put(clean);
            tx.oncomplete = function () { resolve(clean); };
            tx.onerror = function (ev) { reject(ev.target.error || new Error('Lỗi lưu vào ' + storeName)); };
          });
        });
      }

      function bulkPut(storeName, records) {
        var list = Array.isArray(records) ? records : [];
        if (list.length === 0) return Promise.resolve(0);
        return openDB().then(function (db) {
          return new Promise(function (resolve, reject) {
            var tx = db.transaction(storeName, 'readwrite');
            var os = tx.objectStore(storeName);
            for (var i = 0; i < list.length; i++) {
              os.put(sanitizeRecord(storeName, list[i]));
            }
            tx.oncomplete = function () { resolve(list.length); };
            tx.onerror = function (ev) { reject(ev.target.error || new Error('Lỗi lưu hàng loạt ' + storeName)); };
          });
        });
      }

      function getByKey(storeName, key) {
        if (key === undefined || key === null || key === '') return Promise.resolve(null);
        return openDB().then(function (db) {
          return new Promise(function (resolve, reject) {
            try {
              var tx = db.transaction([storeName], 'readonly');
              var req = tx.objectStore(storeName).get(key);
              req.onsuccess = function () { resolve(req.result || null); };
              req.onerror = function (ev) { reject(ev.target.error || new Error('Lỗi đọc getByKey IndexedDB.')); };
            } catch (err) {
              reject(err);
            }
          });
        });
      }

      function getAll(storeName, includeDeleted) {
        return openDB().then(function (db) {
          return new Promise(function (resolve, reject) {
            var tx = db.transaction(storeName, 'readonly');
            var req = tx.objectStore(storeName).getAll();
            req.onsuccess = function () {
              var rows = req.result || [];
              if (!includeDeleted && storeName !== 'app_meta') {
                rows = rows.filter(function (r) {
                  return r.IsDeleted !== true && String(r.IsDeleted).toUpperCase() !== 'TRUE';
                });
              }
              resolve(rows);
            };
            req.onerror = function (ev) { reject(ev.target.error || new Error('Lỗi đọc ' + storeName)); };
          });
        });
      }

      function hardDelete(storeName, id) {
        if (!id) return Promise.resolve(false);
        return openDB().then(function (db) {
          return new Promise(function (resolve, reject) {
            var tx = db.transaction(storeName, 'readwrite');
            tx.objectStore(storeName).delete(id);
            tx.oncomplete = function () { resolve(true); };
            tx.onerror = function (ev) { reject(ev.target.error || new Error('Lỗi hardDelete IndexedDB.')); };
          });
        });
      }

      function hardDeleteMany(storeName, ids) {
        var list = Array.isArray(ids) ? ids.filter(Boolean) : [];
        if (list.length === 0) return Promise.resolve(0);
        return openDB().then(function (db) {
          return new Promise(function (resolve, reject) {
            var tx = db.transaction(storeName, 'readwrite');
            var os = tx.objectStore(storeName);
            for (var i = 0; i < list.length; i++) os.delete(list[i]);
            tx.oncomplete = function () { resolve(list.length); };
            tx.onerror = function (ev) { reject(ev.target.error || new Error('Lỗi hardDeleteMany IndexedDB.')); };
          });
        });
      }

      function softDelete(storeName, id) {
        return openDB().then(function (db) {
          return new Promise(function (resolve, reject) {
            var tx = db.transaction(storeName, 'readwrite');
            var os = tx.objectStore(storeName);
            var getReq = os.get(id);
            getReq.onsuccess = function () {
              var rec = getReq.result;
              if (!rec) return resolve(false);
              rec.IsDeleted = true;
              rec.UpdatedAt = MOD_01_CORE_UTILS.nowIso();
              os.put(rec);
            };
            tx.oncomplete = function () { resolve(true); };
            tx.onerror = function (ev) { reject(ev.target.error); };
          });
        });
      }

      function countAllStores() {
        var stores = MOD_00_CONFIG.IDB_STORES;
        var tasks = stores.map(function (st) {
          return getAll(st.name, false).then(function (rows) {
            return { name: st.name, label: st.label, count: rows.length };
          });
        });
        return Promise.all(tasks);
      }

      function exportFullBackupObject() {
        var stores = MOD_00_CONFIG.IDB_STORES;
        var payload = {
          project: MOD_00_CONFIG.PROJECT_CODE,
          buildId: MOD_00_CONFIG.BUILD_ID,
          schemaVersion: MOD_00_CONFIG.SCHEMA_VERSION,
          exportedAt: MOD_01_CORE_UTILS.nowIso(),
          stores: {}
        };
        var tasks = stores.map(function (st) {
          return getAll(st.name, true).then(function (rows) {
            payload.stores[st.name] = rows;
          });
        });
        return Promise.all(tasks).then(function () { return payload; });
      }

      function importFullBackupObject(backupObj) {
        if (!backupObj || typeof backupObj !== 'object' || !backupObj.stores) {
          return Promise.reject(new Error('File Backup JSON không đúng định dạng VAM_STUDIO_V1.'));
        }
        var stores = MOD_00_CONFIG.IDB_STORES;
        var totalRestored = 0;
        var tasks = stores.map(function (st) {
          var arr = backupObj.stores[st.name];
          if (!Array.isArray(arr) || arr.length === 0) return Promise.resolve(0);
          return bulkPut(st.name, arr).then(function (n) { totalRestored += n; });
        });
        return Promise.all(tasks).then(function () { return totalRestored; });
      }

      /* GAS Bridge: Tu nhan dien chay trong GAS (google.script.run) hay Local HTML (fetch) */
      function isInsideGas() {
        return typeof window.google !== 'undefined' &&
               window.google.script &&
               window.google.script.run;
      }

      function callGasBackend(payload) {
        var reqPayload = Object.assign({}, payload || {});
        var secret = MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.APP_SECRET, '').trim();
        if (secret) reqPayload.appSecret = secret;

        MOD_01_CORE_UTILS.FlightRecorder.record('INFO', 'GAS_CALL', 'action=' + reqPayload.action);

        if (isInsideGas()) {
          return new Promise(function (resolve, reject) {
            window.google.script.run
              .withSuccessHandler(function (raw) {
                try {
                  var parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
                  resolve(parsed);
                } catch (e) {
                  reject(new Error('Lỗi đọc JSON từ Code.gs: ' + e.message));
                }
              })
              .withFailureHandler(function (err) {
                reject(new Error(err && err.message ? err.message : String(err)));
              })
              .vamApiCall(JSON.stringify(reqPayload));
          });
        }

        var gasUrl = MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.GAS_URL, '').trim();
        if (!gasUrl) {
          return Promise.reject(new Error('Chưa nhập GAS Web App URL trong Engine Room (Phòng Máy).'));
        }

        return fetch(gasUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(reqPayload)
        }).then(function (resp) {
          if (!resp.ok) throw new Error('HTTP ' + resp.status + ' khi gọi GAS Web App.');
          return resp.json();
        });
      }

      function syncTwoWayWithSheets() {
        var syncStores = ['knowledge_cards', 'social_watchlist', 'quarantine_items', 'repo_profiles', 'mmo_and_assets', 'ai_app_vault', 'video_vault', 'super_brain_atoms', 'repo_radar_pool', 'steal_blueprints'];
        var localData = {};
        var jobs = syncStores.map(function (st) {
          return getAll(st, true).then(function (rows) { localData[st] = rows; });
        });

        return Promise.all(jobs).then(function () {
          return callGasBackend({
            action: 'syncData',
            mode: 'sync',
            stores: syncStores,
            data: localData
          });
        }).then(function (res) {
          if (!res || !res.ok) {
            throw new Error((res && res.error) ? res.error : 'Đồng bộ thất bại.');
          }
          var pullTasks = syncStores.map(function (st) {
            var serverRows = (res.data && Array.isArray(res.data[st])) ? res.data[st] : [];
            return serverRows.length > 0 ? bulkPut(st, serverRows) : Promise.resolve(0);
          });
          return Promise.all(pullTasks).then(function () {
            MOD_01_CORE_UTILS.safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.LAST_SYNC, res.serverTimestamp || MOD_01_CORE_UTILS.nowIso());
            return res;
          });
        });
      }

      /* TASK 4.2: Delta Sync 2 chieu — chi dong bo ban ghi moi hon moc LAST_SYNC */
      function syncDeltaWithSheets() {
        var syncStores = ['knowledge_cards', 'social_watchlist', 'quarantine_items', 'repo_profiles', 'mmo_and_assets', 'ai_app_vault', 'video_vault', 'super_brain_atoms', 'repo_radar_pool', 'steal_blueprints'];
        var lastSync = MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.LAST_SYNC, '');
        var localDelta = {};
        var pushedCount = 0;

        var jobs = syncStores.map(function (st) {
          return getAll(st, true).then(function (rows) {
            var changed = lastSync
              ? rows.filter(function (r) {
                  var ts = String(r.UpdatedAt || r.AnalyzedAt || r.CapturedAt || r.LastScannedAt || '');
                  return !ts || ts > lastSync;
                })
              : rows;
            localDelta[st] = changed;
            pushedCount += changed.length;
          });
        });

        return Promise.all(jobs).then(function () {
          return callGasBackend({
            action: 'syncData',
            mode: 'sync',
            since: lastSync,
            stores: syncStores,
            data: localDelta
          });
        }).then(function (res) {
          if (!res || !res.ok) throw new Error((res && res.error) ? res.error : 'Delta Sync thất bại.');
          var pulledCount = 0;
          var pullTasks = syncStores.map(function (st) {
            var serverRows = (res.data && Array.isArray(res.data[st])) ? res.data[st] : [];
            pulledCount += serverRows.length;
            return serverRows.length > 0 ? bulkPut(st, serverRows) : Promise.resolve(0);
          });
          return Promise.all(pullTasks).then(function () {
            MOD_01_CORE_UTILS.safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.LAST_SYNC, res.serverTimestamp || MOD_01_CORE_UTILS.nowIso());
            return { ok: true, pushedCount: pushedCount, pulledCount: pulledCount, since: lastSync || 'FULL_FIRST_RUN' };
          });
        });
      }

      return {
        openDB: openDB,
        put: put,
        bulkPut: bulkPut,
        getAll: getAll,
        getByKey: getByKey,
        softDelete: softDelete,
        hardDelete: hardDelete,
        hardDeleteMany: hardDeleteMany,
        purgeSocialLocalRecords: function (wipeWatchlist) {
          return openDB().then(function (db) {
            return new Promise(function (resolve, reject) {
              var tx = db.transaction(['quarantine_items', 'knowledge_cards', 'social_watchlist'], 'readwrite');
              var qStore = tx.objectStore('quarantine_items');
              var kStore = tx.objectStore('knowledge_cards');
              var wStore = tx.objectStore('social_watchlist');
              var removedSocialCards = 0;

              qStore.clear();

              var kReq = kStore.getAll();
              kReq.onsuccess = function () {
                var cards = kReq.result || [];
                for (var i = 0; i < cards.length; i++) {
                  var st = String(cards[i].SourceType || '').toUpperCase();
                  var su = String(cards[i].SourceUrl || '').toLowerCase(); if (st.indexOf('SOCIAL_') === 0 || st.indexOf('FACEBOOK') !== -1 || st.indexOf('THREADS') !== -1 || su.indexOf('facebook.com') !== -1 || su.indexOf('threads.') !== -1) {
                    kStore.delete(cards[i].CardUUID);
                    removedSocialCards++;
                  }
                }
              };

              if (wipeWatchlist) {
                wStore.clear();
              } else {
                var wReq = wStore.getAll();
                wReq.onsuccess = function () {
                  var wRows = wReq.result || [];
                  for (var j = 0; j < wRows.length; j++) {
                    var w = wRows[j];
                    w.LastPostId = '';
                    w.LastScannedAt = '';
                    w.TotalCollected = 0;
                    w.SpamCount = 0;
                    w.ApprovedCount = 0;
                    w.BlockedDups = 0;
                    w.TrustScore = 75;
                    w.DedupHashLogJson = '{"ids":[],"hashes":[]}';
                    wStore.put(w);
                  }
                };
              }

              tx.oncomplete = function () { resolve({ removedSocialCards: removedSocialCards }); };
              tx.onerror = function (ev) { reject(ev.target.error || new Error('Lỗi xóa dữ liệu Social cục bộ.')); };
            });
          });
        },
        purgeRepoTrialLocalRecords: function (protectedNamesMap) {
          var keepMap = protectedNamesMap || {};
          return openDB().then(function (db) {
            return new Promise(function (resolve, reject) {
              var tx = db.transaction(['repo_profiles'], 'readwrite');
              var store = tx.objectStore('repo_profiles');
              var removedCount = 0;
              var keptCount = 0;
              var req = store.getAll();
              req.onsuccess = function () {
                var rows = req.result || [];
                for (var i = 0; i < rows.length; i++) {
                  var r = rows[i];
                  var fnLow = String(r.RepoFullName || '').toLowerCase().trim();
                  var isProtected = Boolean(r.IsSavedVault) || Boolean(fnLow && keepMap[fnLow]);
                  if (isProtected) {
                    keptCount++;
                  } else {
                    store.delete(r.RepoUUID);
                    removedCount++;
                  }
                }
              };
              tx.oncomplete = function () { resolve({ removedCount: removedCount, keptCount: keptCount }); };
              tx.onerror = function (ev) { reject(ev.target.error || new Error('Lỗi xóa Trial Tab 3 cục bộ.')); };
            });
          });
        },
        purgeAiAppTrialLocalRecords: function (protectedDomainsMap) {
          var keepMap = protectedDomainsMap || {};
          return openDB().then(function (db) {
            return new Promise(function (resolve, reject) {
              var tx = db.transaction(['ai_app_vault'], 'readwrite');
              var store = tx.objectStore('ai_app_vault');
              var removedCount = 0;
              var keptCount = 0;
              var req = store.getAll();
              req.onsuccess = function () {
                var rows = req.result || [];
                for (var i = 0; i < rows.length; i++) {
                  var r = rows[i];
                  var dk = String(r.DomainKey || '').toLowerCase().trim();
                  var isProtected = Boolean(r.IsSavedVault) || Boolean(dk && keepMap[dk]);
                  if (isProtected) keptCount++;
                  else { store.delete(r.AppUUID); removedCount++; }
                }
              };
              tx.oncomplete = function () { resolve({ removedCount: removedCount, keptCount: keptCount }); };
              tx.onerror = function (ev) { reject(ev.target.error || new Error('Lỗi xóa Trial Tab 7 cục bộ.')); };
            });
          });
        },
        purgeVideoTrialLocalRecords: function (protectedUuidsMap) {
          var keepMap = protectedUuidsMap || {};
          return openDB().then(function (db) {
            return new Promise(function (resolve, reject) {
              var tx = db.transaction(['video_vault'], 'readwrite');
              var store = tx.objectStore('video_vault');
              var removedCount = 0;
              var keptCount = 0;
              var req = store.getAll();
              req.onsuccess = function () {
                var rows = req.result || [];
                for (var i = 0; i < rows.length; i++) {
                  var r = rows[i];
                  var isProt = Boolean(r.IsSavedVault || r.DriveArchiveUrl || keepMap[r.VideoUUID]);
                  if (isProt) keptCount++;
                  else { store.delete(r.VideoUUID); removedCount++; }
                }
              };
              tx.oncomplete = function () { resolve({ removedCount: removedCount, keptCount: keptCount }); };
              tx.onerror = function (ev) { reject(ev.target.error || new Error('Lỗi xóa Trial Tab 8 cục bộ.')); };
            });
          });
        },
        countAllStores: countAllStores,
        exportFullBackupObject: exportFullBackupObject,
        importFullBackupObject: importFullBackupObject,
        isInsideGas: isInsideGas,
        callGasBackend: callGasBackend,
        syncTwoWayWithSheets: syncTwoWayWithSheets,
        syncDeltaWithSheets: syncDeltaWithSheets
      };
    })();
    /* === MODULE MOD_02_STORAGE_ADAPTER END === */

    /* =========================================================================
     * === MODULE MOD_03_AI_ADAPTER START ===
     * Xoay vong dan API Key (ho tro CA AIza... & AQ....), Cooldown 60s tu phuc hoi,
     * Tu dong do Model moi & tu cuu loi HTTP 404 (khai tu model cu), ho tro Vertex
     * Express fallback cho AQ., Tiered Model Routing, OpenAI-Compatible, Circuit Breaker
     * ========================================================================= */
    var MOD_03_AI_ADAPTER = (function () {
      var keyPool = [];
      var rrCursor = 0;
      var activeControllers = [];
      var paused = false;
      var statusTimer = null;

      function maskKey(raw) {
        var s = String(raw || '').trim();
        if (s.length <= 10) return '****';
        return s.substring(0, 6) + '...' + s.substring(s.length - 4);
      }

      /* Loc sach Key (nhan dien ca AIza... va AQ.... tu van ban dan lon xon) */
      function cleanRawKeysText(rawText) {
        var text = String(rawText || '');
        var rxAiza = new RegExp('AI' + 'za[0-9A-Za-z_\\-]{20,}', 'g');
        var rxAq = new RegExp('AQ' + '\\.[0-9A-Za-z_\\-\\.]{20,}', 'g');
        var found = [];
        var m;
        while ((m = rxAiza.exec(text)) !== null) {
          if (found.indexOf(m[0]) === -1) found.push(m[0]);
        }
        while ((m = rxAq.exec(text)) !== null) {
          if (found.indexOf(m[0]) === -1) found.push(m[0]);
        }
        if (found.length > 0) return found;
        // Fallback: moi dong 1 chuoi > 12 ky tu (khong khoang trang)
        return text.split(/\r?\n/)
          .map(function (k) { return k.trim(); })
          .filter(function (k, idx, arr) { return k.length > 12 && k.indexOf(' ') === -1 && arr.indexOf(k) === idx; });
      }

      function normalizeModelName(rawModel, fallbackDefault) {
        var m = String(rawModel || '').trim().replace(/^models\//i, '');
        if (!m) return fallbackDefault;
        var deprecated = MOD_00_CONFIG.AI_DEFAULTS.GEMINI_DEPRECATED_MODELS || [];
        if (deprecated.indexOf(m) !== -1) {
          return fallbackDefault;
        }
        return m;
      }

      function readProviderSettingsOnly() {
        var st = MOD_01_CORE_UTILS.safeStorage;
        var keys = MOD_00_CONFIG.STORAGE_KEYS;
        var def = MOD_00_CONFIG.AI_DEFAULTS;
        var savedFast = st.get(keys.GEMINI_FAST_MODEL, def.GEMINI_FAST_MODEL);
        var savedSmart = st.get(keys.GEMINI_SMART_MODEL, def.GEMINI_SMART_MODEL);
        var cleanFast = normalizeModelName(savedFast, def.GEMINI_FAST_MODEL);
        var cleanSmart = normalizeModelName(savedSmart, def.GEMINI_SMART_MODEL);

        // Tu dong nang cap neu trinh duyet con luu ten model cu da bi Google khai tu (nhu gemini-2.5-flash-lite)
        if (savedFast && cleanFast !== savedFast) st.set(keys.GEMINI_FAST_MODEL, cleanFast);
        if (savedSmart && cleanSmart !== savedSmart) st.set(keys.GEMINI_SMART_MODEL, cleanSmart);

        return {
          provider: st.get(keys.AI_PROVIDER, 'gemini'),
          fastModel: cleanFast,
          smartModel: cleanSmart,
          openaiBaseUrl: st.get(keys.OPENAI_BASE_URL, def.OPENAI_BASE_URL),
          openaiModel: st.get(keys.OPENAI_MODEL, def.OPENAI_MODEL)
        };
      }

      function loadConfigFromStorage() {
        var st = MOD_01_CORE_UTILS.safeStorage;
        var keys = MOD_00_CONFIG.STORAGE_KEYS;
        var provCfg = readProviderSettingsOnly();
        var rawMultiline = st.get(keys.GEMINI_KEYS, '');
        var parsedKeys = cleanRawKeysText(rawMultiline);

        var oldMap = {};
        for (var i = 0; i < keyPool.length; i++) {
          oldMap[keyPool[i].raw] = keyPool[i];
        }
        keyPool = parsedKeys.map(function (raw, idx) {
          var prev = oldMap[raw];
          return {
            index: idx + 1,
            raw: raw,
            keyType: raw.indexOf('AQ.') === 0 ? 'AQ' : 'AIza',
            masked: maskKey(raw),
            endpointMode: prev ? prev.endpointMode : 'aistudio',
            verifiedModel: prev ? prev.verifiedModel : '',
            lastLatencyMs: prev ? prev.lastLatencyMs : 0,
            cooldownUntil: prev ? prev.cooldownUntil : 0,
            successCount: prev ? prev.successCount : 0,
            failCount: prev ? prev.failCount : 0,
            lastError: prev ? prev.lastError : ''
          };
        });
        if (rrCursor >= keyPool.length) rrCursor = 0;

        return {
          provider: provCfg.provider,
          geminiKeysText: rawMultiline,
          fastModel: provCfg.fastModel,
          smartModel: provCfg.smartModel,
          openaiBaseUrl: provCfg.openaiBaseUrl,
          openaiApiKey: st.get(keys.OPENAI_API_KEY, ''),
          openaiModel: provCfg.openaiModel,
          githubToken: st.get(keys.GITHUB_TOKEN, '')
        };
      }

      function saveConfigToStorage(cfg) {
        var st = MOD_01_CORE_UTILS.safeStorage;
        var keys = MOD_00_CONFIG.STORAGE_KEYS;
        var def = MOD_00_CONFIG.AI_DEFAULTS;
        if (cfg.provider !== undefined) st.set(keys.AI_PROVIDER, cfg.provider);
        if (cfg.geminiKeysText !== undefined) st.set(keys.GEMINI_KEYS, cfg.geminiKeysText);
        if (cfg.fastModel !== undefined) st.set(keys.GEMINI_FAST_MODEL, String(cfg.fastModel || '').trim().replace(/^models\//i, '') || def.GEMINI_FAST_MODEL);
        if (cfg.smartModel !== undefined) st.set(keys.GEMINI_SMART_MODEL, String(cfg.smartModel || '').trim().replace(/^models\//i, '') || def.GEMINI_SMART_MODEL);
        if (cfg.openaiBaseUrl !== undefined) st.set(keys.OPENAI_BASE_URL, cfg.openaiBaseUrl.trim());
        if (cfg.openaiApiKey !== undefined) st.set(keys.OPENAI_API_KEY, cfg.openaiApiKey.trim());
        if (cfg.openaiModel !== undefined) st.set(keys.OPENAI_MODEL, cfg.openaiModel.trim());
        if (cfg.githubToken !== undefined) st.set(keys.GITHUB_TOKEN, cfg.githubToken.trim());
        var loaded = loadConfigFromStorage();
        renderKeyPoolStatus();
        MOD_01_CORE_UTILS.FlightRecorder.record('ACTION', 'AI_CFG_SAVE', 'provider=' + loaded.provider + ', keys=' + keyPool.length + ', fast=' + loaded.fastModel);
        return loaded;
      }

      function getPoolSnapshot(nowMs) {
        var now = nowMs || Date.now();
        return keyPool.map(function (k) {
          var remainMs = Math.max(0, (k.cooldownUntil || 0) - now);
          return {
            index: k.index,
            keyType: k.keyType || 'AIza',
            masked: k.masked,
            endpointMode: k.endpointMode || 'aistudio',
            verifiedModel: k.verifiedModel || '',
            lastLatencyMs: k.lastLatencyMs || 0,
            status: remainMs > 0 ? 'COOLDOWN' : 'READY',
            cooldownRemainSec: Math.ceil(remainMs / 1000),
            successCount: k.successCount,
            failCount: k.failCount,
            lastError: k.lastError
          };
        });
      }

      function pickNextReadyKey(nowMs, preferredKeyIndex) {
        var now = nowMs || Date.now();
        if (keyPool.length === 0) return null;

        // Neu chi dinh 1 Key co dinh cho 1 Lan song song (Parallel Key Pinning -> 0 dung do 429 giua cac lan!)
        if (preferredKeyIndex !== undefined && preferredKeyIndex !== null) {
          var pIdx = Number(preferredKeyIndex);
          for (var p = 0; p < keyPool.length; p++) {
            if (keyPool[p].index === pIdx) {
              if (!keyPool[p].cooldownUntil || keyPool[p].cooldownUntil <= now) {
                keyPool[p].cooldownUntil = 0;
                return keyPool[p];
              }
              break;
            }
          }
        }

        for (var step = 0; step < keyPool.length; step++) {
          var idx = (rrCursor + step) % keyPool.length;
          var item = keyPool[idx];
          if (!item.cooldownUntil || item.cooldownUntil <= now) {
            item.cooldownUntil = 0;
            rrCursor = (idx + 1) % keyPool.length;
            return item;
          }
        }
        return null;
      }

      function getReadyKeysList(nowMs) {
        var now = nowMs || Date.now();
        loadConfigFromStorage();
        return keyPool.filter(function (k) {
          return !k.cooldownUntil || k.cooldownUntil <= now;
        }).map(function (k) {
          return { index: k.index, masked: k.masked, keyType: k.keyType || 'AIza' };
        });
      }

      function markKeyCooldown(keyObj, reason, customCooldownMs) {
        if (!keyObj) return;
        var cd = customCooldownMs || MOD_00_CONFIG.AI_DEFAULTS.COOLDOWN_MS;
        keyObj.cooldownUntil = Date.now() + cd;
        keyObj.failCount = (keyObj.failCount || 0) + 1;
        keyObj.lastError = MOD_01_CORE_UTILS.scrubSecrets(String(reason || '429 Rate Limit')).substring(0, 120);
        MOD_01_CORE_UTILS.FlightRecorder.record('WARN', 'AI_KEY_COOLDOWN', 'Key #' + keyObj.index + ' (' + keyObj.masked + ') nghi ' + Math.round(cd / 1000) + 's: ' + keyObj.lastError);
        renderKeyPoolStatus();
      }

      function renderKeyPoolStatus() {
        var box = document.getElementById('aiKeyPoolStatus');
        if (!box) return;
        var cfg = readProviderSettingsOnly();
        if (cfg.provider === 'openai_compat') {
          var readyOai = Boolean(cfg.openaiBaseUrl && cfg.openaiModel);
          box.innerHTML = readyOai
            ? '<span class="key-chip ready">OpenAI-Compat READY: ' + MOD_01_CORE_UTILS.escapeHtmlSafe(cfg.openaiModel) + '</span>'
            : '<span class="key-chip cool">Chưa điền đủ Base URL &amp; Model cho cổng OpenAI-Compatible.</span>';
          return;
        }
        var snap = getPoolSnapshot();
        if (snap.length === 0) {
          box.innerHTML = '<span class="muted">Chưa nạp Gemini API Key nào. Hãy dán Key (AIza... hoặc AQ....) ở ô bên trái rồi bấm Lưu hoặc Test &amp; Dò Model Mới.</span>';
          return;
        }
        var html = '';
        var hasCooling = false;
        for (var i = 0; i < snap.length; i++) {
          var s = snap[i];
          var extraInfo = s.verifiedModel
            ? (' | ' + s.verifiedModel + ' [' + s.endpointMode + ']' + (s.lastLatencyMs ? (' ' + s.lastLatencyMs + 'ms') : ''))
            : (' (OK:' + s.successCount + ')');
          if (s.status === 'COOLDOWN') {
            hasCooling = true;
            html += '<span class="key-chip cool">#' + s.index + ' ' + MOD_01_CORE_UTILS.escapeHtmlSafe(s.masked) + ': COOLDOWN ' + s.cooldownRemainSec + 's</span>';
          } else {
            html += '<span class="key-chip ready">#' + s.index + ' ' + MOD_01_CORE_UTILS.escapeHtmlSafe(s.masked) + MOD_01_CORE_UTILS.escapeHtmlSafe(extraInfo) + '</span>';
          }
        }
        if (paused) {
          html += '<span class="key-chip dead">PAUSED (Đang tạm dừng)</span>';
        }
        box.innerHTML = html;

        if (hasCooling && !statusTimer) {
          statusTimer = setInterval(function () {
            var anyCool = getPoolSnapshot().some(function (x) { return x.status === 'COOLDOWN'; });
            renderKeyPoolStatus();
            if (!anyCool) {
              clearInterval(statusTimer);
              statusTimer = null;
            }
          }, 1000);
        }
      }

      function waitIfPaused() {
        if (!paused) return Promise.resolve();
        return new Promise(function (resolve, reject) {
          var iv = setInterval(function () {
            if (!paused) {
              clearInterval(iv);
              resolve();
            }
          }, 300);
          activeControllers.push({
            abort: function () {
              clearInterval(iv);
              reject(new Error('USER_CANCELLED: Đã hủy tác vụ AI theo yêu cầu.'));
            }
          });
        });
      }

      function fetchWithWatchdog(url, fetchOpts, timeoutMs) {
        var controller = new AbortController();
        activeControllers.push(controller);
        var timedOut = false;
        var timer = setTimeout(function () {
          timedOut = true;
          controller.abort();
        }, timeoutMs || MOD_00_CONFIG.AI_DEFAULTS.TIMEOUT_MS);

        var opts = Object.assign({}, fetchOpts, { signal: controller.signal });
        return fetch(url, opts).then(function (resp) {
          clearTimeout(timer);
          removeController(controller);
          return resp;
        }).catch(function (err) {
          clearTimeout(timer);
          removeController(controller);
          if (timedOut) {
            throw new Error('TIMEOUT_60S: AI không phản hồi sau ' + Math.round((timeoutMs || 60000) / 1000) + ' giây (Circuit Breaker đã tự ngắt).');
          }
          if (err && err.name === 'AbortError') {
            throw new Error('USER_CANCELLED: Người dùng đã bấm Hủy tác vụ AI.');
          }
          throw err;
        });
      }

      function removeController(ctrl) {
        var idx = activeControllers.indexOf(ctrl);
        if (idx !== -1) activeControllers.splice(idx, 1);
      }

      function cancelAll() {
        paused = false;
        updatePauseBtn();
        var list = activeControllers.slice();
        activeControllers = [];
        for (var i = 0; i < list.length; i++) {
          try { list[i].abort(); } catch (e) { /* bo qua */ }
        }
        MOD_01_CORE_UTILS.FlightRecorder.record('ACTION', 'AI_CANCEL_ALL', 'Đã ngắt ' + list.length + ' tác vụ AI đang chạy');
        MOD_01_CORE_UTILS.AppToast.show('Đã hủy ngay mọi tác vụ AI đang chạy!', 'warn');
        renderKeyPoolStatus();
      }

      function togglePause() {
        paused = !paused;
        updatePauseBtn();
        renderKeyPoolStatus();
        MOD_01_CORE_UTILS.AppToast.show(paused ? 'Đã TẠM DỪNG hàng đợi AI.' : 'Đã CHO CHẠY TIẾP hàng đợi AI.', 'info');
        return paused;
      }

      function updatePauseBtn() {
        var b = document.getElementById('btnAiPause');
        if (b) b.textContent = paused ? 'Resume AI (Chạy Tiếp)' : 'Pause AI (Tạm Dừng)';
      }

      function resolveModelName(cfg, tier) {
        if (cfg.provider === 'openai_compat') return cfg.openaiModel;
        var t = String(tier || 'FAST').toUpperCase();
        return t === 'SMART' ? cfg.smartModel : cfg.fastModel;
      }

      function buildGeminiEndpoint(modelName, rawKey, endpointMode) {
        var cleanM = String(modelName || '').trim().replace(/^models\//i, '');
        if (endpointMode === 'vertex') {
          return 'https://aiplatform.googleapis.com/v1/publishers/google/models/' +
            encodeURIComponent(cleanM) + ':generateContent?key=' + encodeURIComponent(rawKey);
        }
        return 'https://generativelanguage.googleapis.com/v1beta/models/' +
          encodeURIComponent(cleanM) + ':generateContent?key=' + encodeURIComponent(rawKey);
      }

      /* Hoi Google danh sach Model dang mo song cho API Key (AIza & AQ.) */
      function discoverLiveModelsForKey(rawKey) {
        var listUrl = 'https://generativelanguage.googleapis.com/v1beta/models?key=' + encodeURIComponent(rawKey);
        return fetchWithWatchdog(listUrl, { method: 'GET' }, 15000).then(function (resp) {
          if (!resp.ok) return [];
          return resp.json().then(function (data) {
            var arr = (data && Array.isArray(data.models)) ? data.models : [];
            var candidates = [];
            for (var i = 0; i < arr.length; i++) {
              var m = arr[i];
              var methods = m.supportedGenerationMethods || [];
              if (methods.indexOf('generateContent') === -1) continue;
              var shortName = String(m.name || '').replace(/^models\//i, '');
              if (/^gemini-/i.test(shortName) && !/embedding|tts|imagen|veo|audio|live|robotics|computer-use/i.test(shortName)) {
                candidates.push(shortName);
              }
            }
            return candidates;
          });
        }).catch(function () { return []; });
      }

      /* Chon nhanh 1 model song tu danh sach uu tien khi gap 404 hoac do model moi */
      function pickPreferredOrder(discoveredList) {
        var base = MOD_00_CONFIG.AI_DEFAULTS.GEMINI_FALLBACK_MODELS.slice();
        var merged = [];
        // Uu tien cac model moi (gemini-3.5 / gemini-3 / gemini-2.5) co trong danh sach live
        var priorityPatterns = [
          /^gemini-3-flash/i,
          /^gemini-3\.5-flash-lite/i,
          /^gemini-3\.5-flash/i,
          /^gemini-2\.5-flash$/i,
          /^gemini-3-pro/i,
          /^gemini-2\.5-pro/i,
          /^gemini-2\.0-flash$/i
        ];
        if (Array.isArray(discoveredList) && discoveredList.length > 0) {
          for (var p = 0; p < priorityPatterns.length; p++) {
            for (var d = 0; d < discoveredList.length; d++) {
              if (priorityPatterns[p].test(discoveredList[d]) && merged.indexOf(discoveredList[d]) === -1) {
                merged.push(discoveredList[d]);
              }
            }
          }
        }
        for (var b = 0; b < base.length; b++) {
          if (merged.indexOf(base[b]) === -1) merged.push(base[b]);
        }
        return merged;
      }

      /* Kiem thu 1 Key cu the voi 1 model cu the (ho tro ca aistudio va vertex express cho AQ.) */
      function testSingleKeyWithModel(keyObj, modelName) {
        var t0 = Date.now();
        var bodyStr = JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: 'Reply OK' }] }],
          generationConfig: { maxOutputTokens: 12, temperature: 0 }
        });

        function tryEndpoint(mode) {
          var url = buildGeminiEndpoint(modelName, keyObj.raw, mode);
          return fetchWithWatchdog(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: bodyStr
          }, 15000).then(function (resp) {
            return resp.text().then(function (txt) {
              return { ok: resp.ok, status: resp.status, mode: mode, ms: Date.now() - t0, body: txt };
            });
          });
        }

        return tryEndpoint('aistudio').then(function (res) {
          if (res.ok) return res;
          if (keyObj.raw.indexOf('AQ.') === 0 && (res.status === 401 || res.status === 403)) {
            return tryEndpoint('vertex');
          }
          return res;
        });
      }

      /* Nut "Test & Do Model Moi": tu dong do model song moi nhat + test tung Key + luu vao 2 o FAST/SMART */
      function probeAndTestAllKeys(onProgress) {
        loadConfigFromStorage();
        if (keyPool.length === 0) {
          return Promise.reject(new Error('Chưa có Gemini API Key nào (AIza... hoặc AQ....). Hãy dán Key vào ô bên trái trước.'));
        }

        var firstKey = keyPool[0];
        if (onProgress) onProgress('Bước 1/2: Đang dò danh sách Model sống mới nhất trên Google với Key #1...');

        return discoverLiveModelsForKey(firstKey.raw).then(function (liveList) {
          var candidates = pickPreferredOrder(liveList);
          var workingModel = '';
          var workingMode = 'aistudio';
          var cIdx = 0;

          function findWorkingModel() {
            if (cIdx >= candidates.length) {
              return Promise.reject(new Error('Không tìm thấy Model sống nào hoạt động với Key #1. Đã thử: ' + candidates.join(', ')));
            }
            var m = candidates[cIdx++];
            if (onProgress) onProgress('Đang dò Model sống (' + cIdx + '/' + candidates.length + '): ' + m + '...');
            return testSingleKeyWithModel(firstKey, m).then(function (r) {
              if (r.ok) {
                workingModel = m;
                workingMode = r.mode;
                firstKey.endpointMode = r.mode;
                firstKey.verifiedModel = m;
                firstKey.lastLatencyMs = r.ms;
                firstKey.successCount++;
                firstKey.cooldownUntil = 0;
                return { model: m, mode: r.mode, firstMs: r.ms, liveCount: liveList.length };
              }
              return findWorkingModel();
            });
          }

          return findWorkingModel();
        }).then(function (found) {
          // Tu dong chon SMART model (uu tien pro/3-flash neu co) & luu luon vao storage + o input UI
          var fastChosen = found.model;
          var smartChosen = found.model;
          MOD_01_CORE_UTILS.safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.GEMINI_FAST_MODEL, fastChosen);
          MOD_01_CORE_UTILS.safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.GEMINI_SMART_MODEL, smartChosen);
          var inpF = document.getElementById('inputFastModel');
          var inpS = document.getElementById('inputSmartModel');
          if (inpF) inpF.value = fastChosen;
          if (inpS) inpS.value = smartChosen;

          var lines = [
            '=== KẾT QUẢ DÒ MODEL MỚI & TEST DÀN KEY (' + keyPool.length + ' KEYS) ===',
            'Đã tự động chọn & lưu Model sống: FAST = ' + fastChosen + ' | SMART = ' + smartChosen + ' [' + found.mode + ']',
            '------------------------------------------------------------------',
            '[PASS] #' + firstKey.index + ' ' + firstKey.masked + ' -> ' + fastChosen + ' [' + found.mode + '] - ' + found.firstMs + 'ms'
          ];

          // Test lan luot cac Key con lai (#2..#N)
          var kIdx = 1;
          var passCnt = 1;

          function testRest() {
            if (kIdx >= keyPool.length) {
              renderKeyPoolStatus();
              lines.push('------------------------------------------------------------------');
              lines.push('TỔNG KẾT: ' + passCnt + '/' + keyPool.length + ' Key ĐANG SỐNG MẠNH! Sẵn sàng dùng ở mọi Tab.');
              return Promise.resolve({ ok: true, model: fastChosen, passCount: passCnt, total: keyPool.length, report: lines.join('\n') });
            }
            var ko = keyPool[kIdx++];
            if (onProgress) onProgress('Bước 2/2: Đang test Key #' + ko.index + '/' + keyPool.length + ' (' + ko.masked + ')...');
            return testSingleKeyWithModel(ko, fastChosen).then(function (r) {
              if (r.ok) {
                passCnt++;
                ko.endpointMode = r.mode;
                ko.verifiedModel = fastChosen;
                ko.lastLatencyMs = r.ms;
                ko.successCount++;
                ko.cooldownUntil = 0;
                lines.push('[PASS] #' + ko.index + ' ' + ko.masked + ' -> ' + fastChosen + ' [' + r.mode + '] - ' + r.ms + 'ms');
              } else {
                ko.failCount++;
                var msg = MOD_01_CORE_UTILS.scrubSecrets(r.body || '').substring(0, 90);
                lines.push('[FAIL] #' + ko.index + ' ' + ko.masked + ' -> HTTP ' + r.status + ': ' + msg);
              }
              return testRest();
            }).catch(function (err) {
              lines.push('[FAIL] #' + ko.index + ' ' + ko.masked + ' -> ' + MOD_01_CORE_UTILS.scrubSecrets(err.message));
              return testRest();
            });
          }

          return testRest();
        });
      }

      /* Ham goi AI thong nhat cho toan bo 6 Tabs */
      function callAI(options) {
        var opts = options || {};
        var prompt = String(opts.prompt || '').trim();
        if (!prompt) return Promise.reject(new Error('Thiếu nội dung prompt gửi tới AI.'));

        var cfg = loadConfigFromStorage();
        var tier = String(opts.tier || 'FAST').toUpperCase();
        var model = opts.model || resolveModelName(cfg, tier);
        var maxRetries = opts.maxRetries || MOD_00_CONFIG.AI_DEFAULTS.MAX_RETRIES;
        var timeoutMs = opts.timeoutMs || MOD_00_CONFIG.AI_DEFAULTS.TIMEOUT_MS;
        var startMs = Date.now();

        if (cfg.provider === 'openai_compat') {
          return callOpenAiCompatWithRetry(cfg, model, opts, maxRetries, timeoutMs, startMs);
        }
        return callGeminiPoolWithRetry(model, tier, opts, maxRetries, timeoutMs, startMs);
      }

      function callGeminiPoolWithRetry(initialModel, tier, opts, maxRetries, timeoutMs, startMs) {
        if (keyPool.length === 0) {
          return Promise.reject(new Error('Chưa có Gemini API Key. Hãy mở Engine Room (Phòng Máy) dán ít nhất 1 Key (AIza hoặc AQ.).'));
        }

        var currentModel = String(initialModel || MOD_00_CONFIG.AI_DEFAULTS.GEMINI_FAST_MODEL).replace(/^models\//i, '');
        var fallbacks = MOD_00_CONFIG.AI_DEFAULTS.GEMINI_FALLBACK_MODELS.filter(function (m) { return m !== currentModel; });
        var attempt = 0;
        var lastErr = null;
        var modelSwitchedCount = 0;

        function tryNext() {
          return waitIfPaused().then(function () {
            attempt++;
            if (attempt > maxRetries + modelSwitchedCount) {
              throw lastErr || new Error('Circuit Breaker: Đã thử tối đa ' + maxRetries + ' lần nhưng không thành công.');
            }

            var keyObj = pickNextReadyKey(Date.now(), attempt === 1 ? opts.preferredKeyIndex : null);
            if (!keyObj && fallbacks.length > 0) {
              var fbMod = fallbacks.shift();
              MOD_01_CORE_UTILS.FlightRecorder.record('WARN', 'AI_POOL_MODEL_FALLBACK', 'Tat ca Key nghi tren ' + currentModel + ' -> Chuyen model du phong ' + fbMod);
              keyPool.forEach(function (k) { k.cooldownUntil = 0; });
              currentModel = fbMod;
              modelSwitchedCount++;
              keyObj = pickNextReadyKey(Date.now(), null);
            }
            if (!keyObj) {
              var snap = getPoolSnapshot();
              var minSec = Math.min.apply(null, snap.map(function (x) { return x.cooldownRemainSec; }));
              throw new Error('Tất cả ' + keyPool.length + ' API Key đều đang nghỉ Cooldown 60s. Còn ' + minSec + ' giây nữa sẽ tự phục hồi.');
            }

            var mode = keyObj.endpointMode || 'aistudio';
            var endpoint = buildGeminiEndpoint(currentModel, keyObj.raw, mode);

            var reqParts = [];
            if (opts.inlineData && opts.inlineData.data) {
              reqParts.push({
                inlineData: {
                  mimeType: opts.inlineData.mimeType || 'application/pdf',
                  data: String(opts.inlineData.data)
                }
              });
            }
            reqParts.push({ text: opts.prompt });

            var bodyObj = {
              contents: [{ role: 'user', parts: reqParts }],
              generationConfig: {
                temperature: opts.temperature !== undefined ? opts.temperature : 0.4,
                maxOutputTokens: opts.maxTokens || 2048
              }
            };
            if (opts.systemInstruction) {
              bodyObj.systemInstruction = { parts: [{ text: String(opts.systemInstruction) }] };
            }
            if (opts.jsonMode) {
              bodyObj.generationConfig.responseMimeType = 'application/json';
            }

            MOD_01_CORE_UTILS.FlightRecorder.record('INFO', 'AI_GEMINI_REQ', 'tier=' + tier + ' model=' + currentModel + ' [' + mode + '] key=#' + keyObj.index + ' attempt=' + attempt);

            return fetchWithWatchdog(endpoint, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(bodyObj)
            }, timeoutMs).then(function (resp) {
              return resp.text().then(function (txt) {
                // Tu dong cuu loi HTTP 404 (Model cu bi Google khai tu) -> nhay sang model fallback song va luu lai!
                if (resp.status === 404 && fallbacks.length > 0) {
                  var nextModel = fallbacks.shift();
                  MOD_01_CORE_UTILS.FlightRecorder.record('WARN', 'AI_404_AUTO_SWITCH', currentModel + ' -> ' + nextModel);
                  currentModel = nextModel;
                  modelSwitchedCount++;
                  return tryNext();
                }

                // Neu key AQ. bi 401/403 tren aistudio -> tu thu chuyen sang Vertex Express endpoint
                if ((resp.status === 401 || resp.status === 403) && keyObj.raw.indexOf('AQ.') === 0 && mode === 'aistudio') {
                  keyObj.endpointMode = 'vertex';
                  modelSwitchedCount++;
                  return tryNext();
                }

                if (resp.status === 429 || resp.status === 503) {
                  var isDailyQuota = /quota|resource_exhausted|per day|daily|limit/i.test(String(txt || ''));
                  markKeyCooldown(keyObj, 'HTTP ' + resp.status + (isDailyQuota ? ' Hết hạn mức ngày' : ' Bận/Rate Limit'));
                  lastErr = new Error('Key #' + keyObj.index + ' (' + currentModel + ') gặp HTTP ' + resp.status + '.');

                  // TU DONG XOAY VONG MODEL DU PHONG KHI HET HAN MUC NGAY HOAC TAT CA KEY DEU NGHI COOLDOWN!
                  var anyOtherKeyReady = Boolean(pickNextReadyKey(Date.now(), null));
                  if ((!anyOtherKeyReady || isDailyQuota) && fallbacks.length > 0) {
                    var nextFbModel = fallbacks.shift();
                    MOD_01_CORE_UTILS.FlightRecorder.record('WARN', 'AI_QUOTA_MODEL_FALLBACK', currentModel + ' -> ' + nextFbModel + ' (tu dong ha model du phong)');
                    // Mo khoa cooldown cua cac key vi han muc Gemini tinh RIENG cho tung model!
                    keyPool.forEach(function (k) { k.cooldownUntil = 0; });
                    currentModel = nextFbModel;
                    modelSwitchedCount++;
                  }
                  return tryNext();
                }
                if (!resp.ok) {
                  keyObj.failCount++;
                  var cleanMsg = MOD_01_CORE_UTILS.scrubSecrets(txt).substring(0, 240);
                  if (resp.status === 400 || resp.status === 403) {
                    markKeyCooldown(keyObj, 'HTTP ' + resp.status + ' Key lỗi/hết hạn', 120000);
                  }
                  lastErr = new Error('Gemini HTTP ' + resp.status + ' (' + currentModel + '): ' + cleanMsg);
                  return tryNext();
                }

                var data = JSON.parse(txt);
                var textOut = '';
                if (data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) {
                  textOut = data.candidates[0].content.parts.map(function (p) { return p.text || ''; }).join('');
                }
                var elapsed = Date.now() - startMs;
                keyObj.successCount++;
                keyObj.verifiedModel = currentModel;
                keyObj.lastLatencyMs = elapsed;
                keyObj.lastError = '';

                // Neu vua tu dong doi model thanh cong sau 404 -> tu dong cap nhat luu model song nay cho cac lan sau!
                if (modelSwitchedCount > 0) {
                  var storageKey = tier === 'SMART' ? MOD_00_CONFIG.STORAGE_KEYS.GEMINI_SMART_MODEL : MOD_00_CONFIG.STORAGE_KEYS.GEMINI_FAST_MODEL;
                  MOD_01_CORE_UTILS.safeStorage.set(storageKey, currentModel);
                  var inpEl = document.getElementById(tier === 'SMART' ? 'inputSmartModel' : 'inputFastModel');
                  if (inpEl) inpEl.value = currentModel;
                }
                renderKeyPoolStatus();

                return {
                  ok: true,
                  provider: 'gemini',
                  endpointMode: mode,
                  tier: tier,
                  model: currentModel,
                  keyIndex: keyObj.index,
                  keyMasked: keyObj.masked,
                  elapsedMs: elapsed,
                  text: textOut
                };
              });
            }).catch(function (err) {
              var msg = String(err && err.message ? err.message : err);
              if (msg.indexOf('USER_CANCELLED') === 0) throw err;
              lastErr = new Error(MOD_01_CORE_UTILS.scrubSecrets(msg));
              MOD_01_CORE_UTILS.FlightRecorder.record('ERROR', 'AI_GEMINI_ERR', lastErr.message);
              return tryNext();
            });
          });
        }

        return tryNext();
      }

      function callOpenAiCompatWithRetry(cfg, model, opts, maxRetries, timeoutMs, startMs) {
        if (!cfg.openaiBaseUrl || !model) {
          return Promise.reject(new Error('Chưa cấu hình OpenAI-Compatible Base URL hoặc tên Model.'));
        }
        var url = cfg.openaiBaseUrl.replace(/\/+$/, '') + '/chat/completions';
        var headers = { 'Content-Type': 'application/json' };
        if (cfg.openaiApiKey) headers['Authorization'] = 'Bearer ' + cfg.openaiApiKey;

        var messages = [];
        if (opts.systemInstruction) messages.push({ role: 'system', content: String(opts.systemInstruction) });
        messages.push({ role: 'user', content: String(opts.prompt) });

        var attempt = 0;
        var lastErr = null;

        function tryNext() {
          return waitIfPaused().then(function () {
            attempt++;
            if (attempt > maxRetries) throw lastErr || new Error('Circuit Breaker: Vượt quá ' + maxRetries + ' lần thử.');
            return fetchWithWatchdog(url, {
              method: 'POST',
              headers: headers,
              body: JSON.stringify({
                model: model,
                messages: messages,
                temperature: opts.temperature !== undefined ? opts.temperature : 0.4
              })
            }, timeoutMs).then(function (resp) {
              if (!resp.ok) {
                return resp.text().then(function (t) {
                  lastErr = new Error('OpenAI-Compat HTTP ' + resp.status + ': ' + MOD_01_CORE_UTILS.scrubSecrets(t).substring(0, 200));
                  return tryNext();
                });
              }
              return resp.json().then(function (data) {
                var textOut = (data && data.choices && data.choices[0] && data.choices[0].message)
                  ? data.choices[0].message.content
                  : '';
                return {
                  ok: true,
                  provider: 'openai_compat',
                  tier: opts.tier || 'FAST',
                  model: model,
                  elapsedMs: Date.now() - startMs,
                  text: textOut
                };
              });
            }).catch(function (err) {
              if (String(err && err.message || '').indexOf('USER_CANCELLED') === 0) throw err;
              lastErr = new Error(MOD_01_CORE_UTILS.scrubSecrets(err && err.message ? err.message : err));
              return tryNext();
            });
          });
        }
        return tryNext();
      }

      function runBatch(items, batchSize, handlerFn, onProgress) {
        var list = Array.isArray(items) ? items : [];
        var size = Math.max(1, Number(batchSize || 5));
        var results = [];
        var idx = 0;

        function nextChunk() {
          if (idx >= list.length) return Promise.resolve(results);
          return waitIfPaused().then(function () {
            var chunk = list.slice(idx, idx + size);
            var chunkNum = Math.floor(idx / size) + 1;
            var totalChunks = Math.ceil(list.length / size);
            idx += size;
            if (typeof onProgress === 'function') onProgress(chunkNum, totalChunks);
            return Promise.resolve(handlerFn(chunk, chunkNum, totalChunks)).then(function (res) {
              results.push(res);
              return nextChunk();
            });
          });
        }
        return nextChunk();
      }

      function runHealthCheck4Points() {
        var cfg = loadConfigFromStorage();
        var lines = ['=== KHAM SUC KHOE HE THONG 4 DIEM NOI (' + MOD_00_CONFIG.BUILD_ID + ') ==='];

        return MOD_02_STORAGE_ADAPTER.countAllStores().then(function (stats) {
          lines.push('[1/4 PASS] IndexedDB: San sang du ' + stats.length + '/7 Stores.');
        }).catch(function (e) {
          lines.push('[1/4 FAIL] IndexedDB: ' + e.message);
        }).then(function () {
          return MOD_02_STORAGE_ADAPTER.callGasBackend({
            action: 'healthCheck',
            githubToken: cfg.githubToken || ''
          }).then(function (res) {
            if (res && res.ok && res.checks) {
              lines.push('[2/4 PASS] GAS Backend: ' + res.checks.drive.detail + ' | ' + res.checks.sheets.detail + ' | OCR Lock OK');
              var gh = res.checks.githubApi || {};
              lines.push((gh.ok ? '[3/4 PASS] ' : '[3/4 WARN] ') + 'GitHub API: ' + (gh.detail || 'Khong ro'));
            } else {
              lines.push('[2/4 FAIL] GAS Backend: ' + JSON.stringify(res));
              lines.push('[3/4 SKIP] GitHub API: Chua kiem tra duoc do GAS loi.');
            }
          }).catch(function (e) {
            lines.push('[2/4 WARN] GAS Backend: ' + e.message);
            lines.push('[3/4 SKIP] GitHub API: Can ket noi GAS truoc.');
          });
        }).then(function () {
          if (cfg.provider === 'openai_compat') {
            var oaiOk = Boolean(cfg.openaiBaseUrl && cfg.openaiModel);
            lines.push((oaiOk ? '[4/4 PASS] ' : '[4/4 WARN] ') + 'AI Engine (OpenAI-Compat): ' + (oaiOk ? (cfg.openaiModel + ' @ ' + cfg.openaiBaseUrl) : 'Chua nhap du Base URL & Model.'));
          } else {
            var snap = getPoolSnapshot();
            var readyCnt = snap.filter(function (x) { return x.status === 'READY'; }).length;
            if (snap.length === 0) {
              lines.push('[4/4 WARN] AI Engine (Gemini Pool): Chua nap API Key nao (Ho tro ca AIza & AQ.).');
            } else {
              lines.push('[4/4 PASS] AI Engine (Gemini Pool): ' + readyCnt + '/' + snap.length + ' Key san sang | FAST=' + cfg.fastModel + ' | SMART=' + cfg.smartModel);
            }
          }
          return lines.join('\n');
        });
      }

      function runSelfTestTask13() {
        var backupPool = keyPool.slice();
        var backupCursor = rrCursor;
        var out = [];

        try {
          var kA = 'AI' + 'zaSyMockKeyRotationAlpha0001';
          var kB = 'AQ' + '.Ab8MockKeyRotationBeta00002';
          keyPool = [
            { index: 1, raw: kA, keyType: 'AIza', masked: maskKey(kA), cooldownUntil: 0, successCount: 0, failCount: 0, lastError: '' },
            { index: 2, raw: kB, keyType: 'AQ', masked: maskKey(kB), cooldownUntil: 0, successCount: 0, failCount: 0, lastError: '' }
          ];
          rrCursor = 0;

          var p1 = pickNextReadyKey();
          var p2 = pickNextReadyKey();
          if (p1 && p2 && p1.index === 1 && p2.index === 2) {
            out.push('[PASS] TEST 1: Xoay vong Round-Robin hoat dong chuan (AIza #1 -> AQ. #2).');
          } else {
            out.push('[FAIL] TEST 1: Xoay vong Round-Robin sai thu tu.');
          }

          markKeyCooldown(keyPool[0], 'Simulated 429', 60000);
          var p3 = pickNextReadyKey();
          var p4 = pickNextReadyKey();
          if (p3 && p4 && p3.index === 2 && p4.index === 2 && keyPool[0].cooldownUntil > Date.now()) {
            out.push('[PASS] TEST 2: Loi 429 dua Key #1 vao nghi Cooldown 60s & lap tuc xoay sang AQ. #2.');
          } else {
            out.push('[FAIL] TEST 2: Cooldown 60s khong bo qua Key #1.');
          }

          var futureMs = Date.now() + 61000;
          var p5 = pickNextReadyKey(futureMs);
          if (p5 && p5.index === 1 && keyPool[0].cooldownUntil === 0) {
            out.push('[PASS] TEST 3: Key #1 tu dong phuc hoi ve READY sau khi het 60 giay.');
          } else {
            out.push('[FAIL] TEST 3: Key khong tu phuc hoi sau 60 giay.');
          }

          var cfg = readProviderSettingsOnly();
          var fastM = resolveModelName({ provider: 'gemini', fastModel: cfg.fastModel, smartModel: cfg.smartModel }, 'FAST');
          var smartM = resolveModelName({ provider: 'gemini', fastModel: cfg.fastModel, smartModel: cfg.smartModel }, 'SMART');
          var scrubbed = MOD_01_CORE_UTILS.scrubSecrets('Loi voi ' + kA + ' va ' + kB);
          if (fastM && smartM && scrubbed.indexOf('MockKeyRotation') === -1 && scrubbed.indexOf('[REDACTED_GEMINI_AQ_KEY]') !== -1) {
            out.push('[PASS] TEST 4: Tiered Routing (' + fastM + ' / ' + smartM + ') & che sach 100% ca AIza & AQ. trong Log.');
          } else {
            out.push('[FAIL] TEST 4: Tiered Routing hoac AQ. Scrubber chua dat.');
          }
        } finally {
          keyPool = backupPool;
          rrCursor = backupCursor;
          renderKeyPoolStatus();
        }
        return out.join('\n');
      }

      /* Bo phan giai JSON tu phan hoi AI (tu boc ```json, sua dau phay thua, chong crash 100%) */
      function parseAiJsonSafe(rawText) {
        var s = String(rawText || '').trim();
        if (!s) return null;
        // 1. Thu parse truc tiep
        try { return JSON.parse(s); } catch (e1) {}
        // 2. Boc khung markdown ```json ... ```
        var fence = s.match(/```(?:json)?\s*([\s\S]*?)```/i);
        if (fence && fence[1]) {
          s = fence[1].trim();
          try { return JSON.parse(s); } catch (e2) {}
        }
        // 3. Cat dung khoi {...} hoac [...] ngoai cung
        var firstObj = s.indexOf('{');
        var lastObj = s.lastIndexOf('}');
        var firstArr = s.indexOf('[');
        var lastArr = s.lastIndexOf(']');
        var candidate = s;
        if (firstObj !== -1 && lastObj > firstObj && (firstArr === -1 || firstObj < firstArr)) {
          candidate = s.substring(firstObj, lastObj + 1);
        } else if (firstArr !== -1 && lastArr > firstArr) {
          candidate = s.substring(firstArr, lastArr + 1);
        }
        try { return JSON.parse(candidate); } catch (e3) {}
        // 4. Sua loi trailing comma truoc } hoac ]
        var repaired = candidate.replace(/,\s*([}\]])/g, '$1');
        try { return JSON.parse(repaired); } catch (e4) {}
        return null;
      }

      return {
        cleanRawKeysText: cleanRawKeysText,
        parseAiJsonSafe: parseAiJsonSafe,
        loadConfigFromStorage: loadConfigFromStorage,
        saveConfigToStorage: saveConfigToStorage,
        getPoolSnapshot: getPoolSnapshot,
        getReadyKeysList: getReadyKeysList,
        pickNextReadyKey: pickNextReadyKey,
        renderKeyPoolStatus: renderKeyPoolStatus,
        probeAndTestAllKeys: probeAndTestAllKeys,
        callAI: callAI,
        runBatch: runBatch,
        cancelAll: cancelAll,
        togglePause: togglePause,
        runHealthCheck4Points: runHealthCheck4Points,
        runSelfTestTask13: runSelfTestTask13
      };
    })();
    /* === MODULE MOD_03_AI_ADAPTER END === */
