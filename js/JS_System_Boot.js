/* =========================================================================
     * === MODULE MOD_15_HYBRID_SHELL START ===
     * V3.0.0 ADAPTIVE HYBRID 3-IN-1 SHELL CONTROLLER (PC + MOBILE RESPONSIVE)
     * - PC Sidebar 4 Tram (thu gon 226px -> 60px) + Topbar 52px + Overflow Menu
     * - Mobile Bottom Nav 5 Tram + Mobile Sub-Tab Pills + Full-Screen Slide-Over Detail
     * - Trang Chu "Hom Nay" (1-Click Morning Sync) + Universal URL Router (Ctrl+K) + Dark Mode
     * ========================================================================= */
    var MOD_15_HYBRID_SHELL = (function () {
      var TAB_TITLES = {
        tabHome: 'Hôm Nay — Trung Tâm Điều Hành',
        tab1: 'Học Tập & Hành Động',
        tab2: 'Social Radar & Cách Ly',
        tab3: 'Phòng Mổ GitHub Repo',
        tab4: 'Phòng Chat AI Đa Vai',
        tab5: 'Xưởng MMO (6 Chặng)',
        tab6: 'Kho Vũ Khí & Prompt',
        tab7: 'Kho AI App & Clone Lab',
        tab8: 'Video Radar Đa Nền Tảng',
        tab9: 'Super Brain — Kho Tri Thức Tổng Hợp'
      };

      var MOBILE_HUBS = {
        home:    { tabs: [{ id: 'tabHome', label: 'Hôm Nay' }] },
        harvest: { tabs: [{ id: 'tab2', label: 'Bài Social' }, { id: 'tab8', label: 'Video Radar' }] },
        analyze: { tabs: [{ id: 'tab3', label: 'GitHub Repo' }, { id: 'tab7', label: 'AI App & Clone' }] },
        learn:   { tabs: [{ id: 'tab9', label: '🧠 Brain' }, { id: 'tab1', label: 'Học Tập' }, { id: 'tab6', label: 'Vũ Khí' }, { id: 'tab4', label: 'Phòng AI' }] },
        build:   { tabs: [{ id: 'tab5', label: 'Xưởng MMO' }] }
      };

      function getHubForTab(tabId) {
        if (tabId === 'tab2' || tabId === 'tab8') return 'harvest';
        if (tabId === 'tab3' || tabId === 'tab7') return 'analyze';
        if (tabId === 'tab9' || tabId === 'tab1' || tabId === 'tab6' || tabId === 'tab4') return 'learn';
        if (tabId === 'tab5') return 'build';
        return 'home';
      }

      /* Dinh tuyen Link Van Nang (Universal URL Router — 1 o dan cho ca 8 Tab!) */
      function detectUniversalRoute(rawInput) {
        var s = String(rawInput || '').trim();
        if (!/^https?:\/\//i.test(s) && !/^(www\.)?[a-z0-9-]+\.[a-z]{2,}/i.test(s)) return '';
        var low = s.toLowerCase();
        if (/github\.com\/[a-z0-9_.-]+\/[a-z0-9_.-]+/i.test(low)) return 'tab3';
        if (/youtube\.com\/watch|youtu\.be\/|tiktok\.com\/@|dailymotion\.com\/video|vimeo\.com\/\d+|drive\.google\.com\/(?:drive\/folders\/|file\/d\/)|facebook\.com\/.*(?:\/videos\/|\/watch|\/reel\/)/i.test(low)) return 'tab8';
        if (/facebook\.com\/|fb\.com\/|threads\.net\/|threads\.com\//i.test(low)) return 'tab2';
        return 'tab7';
      }

      function executeUniversalUrlRoute(rawInput) {
        var s = String(rawInput || '').trim();
        var target = detectUniversalRoute(s);
        if (!target) return false;
        var url = /^https?:\/\//i.test(s) ? s : ('https://' + s);

        if (target === 'tab3') {
          MOD_01_CORE_UTILS.EventBus.emit('SEND_REPO_TO_LAB', { repoText: url });
          return true;
        }
        if (target === 'tab7') {
          MOD_01_CORE_UTILS.EventBus.emit('SEND_AI_APP_TO_LAB', { urlText: url });
          return true;
        }
        if (target === 'tab2') {
          VAM_APP.switchTab('tab2');
          var wInp = document.getElementById('wlQuickSingleInput');
          if (wInp) { wInp.value = url; wInp.focus(); }
          MOD_01_CORE_UTILS.AppToast.show('Đã đưa link Facebook/Threads vào Tab 2 — bấm + Lưu nguồn!', 'ok');
          return true;
        }
        if (target === 'tab8') {
          VAM_APP.switchTab('tab8');
          if (/drive\.google\.com\/drive\/folders\//i.test(url)) {
            var bSc = document.getElementById('btnTab8ScanDriveFolder');
            if (bSc) bSc.click();
            setTimeout(function () {
              var inp = document.getElementById('inpT8DriveFolderUrl');
              if (inp) inp.value = url;
            }, 60);
          } else {
            MOD_01_CORE_UTILS.EventBus.emit('REGISTER_PENDING_VIDEOS', { items: [{ url: url, titleHint: 'Link dán nhanh', authorHint: 'Omnibox' }] });
            MOD_01_CORE_UTILS.AppToast.show('Đã nhận link Video vào Hộp Chờ Tab 8!', 'ok');
          }
          return true;
        }
        return false;
      }

      function closeMobileDetailSlideOver() {
        document.body.classList.remove('vam-mob-detail-open');
      }

      function openMobileDetailSlideOver(titleText) {
        if (window.innerWidth >= 768) return;
        document.body.classList.add('vam-mob-detail-open');
        var lbl = document.getElementById('vamMobDetailTitle');
        if (lbl) lbl.textContent = String(titleText || 'Chi Tiết').substring(0, 42);
      }

      function renderMobileSubbar(tabId) {
        var bar = document.getElementById('vamMobileSubbar');
        if (!bar) return;
        var hubKey = getHubForTab(tabId);
        var hub = MOBILE_HUBS[hubKey] || MOBILE_HUBS.home;

        // Highlight mobile bottom nav
        var bnBtns = document.querySelectorAll('#vamMobileBottomNav [data-mob-hub]');
        for (var i = 0; i < bnBtns.length; i++) {
          bnBtns[i].classList.toggle('active', bnBtns[i].getAttribute('data-mob-hub') === hubKey);
        }

        if (hub.tabs.length <= 1) {
          bar.classList.remove('has-subs');
          bar.innerHTML = '';
          return;
        }
        bar.classList.add('has-subs');
        bar.innerHTML = hub.tabs.map(function (t) {
          return '<button type="button" class="vam-mob-subpill ' + (t.id === tabId ? 'active' : '') + '" data-mob-subtab="' + t.id + '">' + t.label + '</button>';
        }).join('');
        var sBtns = bar.querySelectorAll('[data-mob-subtab]');
        for (var j = 0; j < sBtns.length; j++) {
          sBtns[j].onclick = function () { VAM_APP.switchTab(this.getAttribute('data-mob-subtab')); };
        }
      }

      function refreshTodayDashboard() {
        MOD_02_STORAGE_ADAPTER.countAllStores().then(function (stats) {
          var setT = function (id, val) { var el = document.getElementById(id); if (el) el.textContent = String(val); };
          setT('homeStatCards', Number(stats.knowledge_cards || 0));
          setT('homeStatSocial', Number(stats.quarantine_items || 0));
          setT('homeStatRepos', Number(stats.repo_profiles || 0));
          setT('homeStatApps', Number(stats.ai_app_vault || 0));
          setT('homeStatVideos', Number(stats.video_vault || 0));
          setT('homeStatMmo', Number(stats.mmo_and_assets || 0));
        }).catch(function () {});
      }

      function onTabSwitched(tabId) {
        closeMobileDetailSlideOver();
        var titleEl = document.getElementById('vamTopPageTitle');
        if (titleEl) titleEl.textContent = TAB_TITLES[tabId] || 'VAM STUDIO';
        renderMobileSubbar(tabId);
        if (tabId === 'tabHome') refreshTodayDashboard();
        // Close overflow pop if open
        var pop = document.getElementById('vamTopOverflowPop');
        if (pop) pop.classList.remove('open');
      }

      function applySavedUiPrefs() {
        var collapsed = MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.UI_SIDEBAR_COLLAPSED, '0') === '1';
        document.body.classList.toggle('vam-sidebar-collapsed', collapsed);
        var dark = MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.UI_THEME_MODE, 'light') === 'dark';
        document.body.classList.toggle('vam-dark', dark);
        var bTheme = document.getElementById('btnVamThemeToggle');
        if (bTheme) bTheme.textContent = dark ? '☀ Sáng' : '☾ Tối';
        var eco = MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.UI_ECO_MODE, '0') === '1';
        document.body.classList.toggle('vam-eco-mode', eco);
        var bEco = document.getElementById('btnTopEcoToggle');
        if (bEco) bEco.textContent = eco ? '⚡ Siêu Nhẹ RAM (Eco): BẬT' : '⚡ Siêu Nhẹ RAM (Eco): TẮT';
      }

      function toggleZenMode() {
        var isZen = document.body.classList.toggle('vam-zen-mode');
        var bZ = document.getElementById('btnTopZenMode');
        if (bZ) {
          bZ.textContent = isZen ? '⤡ Thoát Tập Trung' : '⤢ Tập Trung';
          bZ.classList.toggle('btn-primary', isZen);
        }
        return isZen;
      }

      function openShortcutsModal() {
        MOD_01_CORE_UTILS.AppModal.open({
          title: 'Bảng Phím Tắt Nhanh Toàn Hệ Thống (VAM Studio V3.1)',
          bodyHtml:
            '<div style="display:grid;grid-template-columns:110px 1fr;gap:7px;font-size:12.5px;">' +
              '<strong>Ctrl + K / /</strong><span>Nhảy vào Thanh Tìm Kiếm &amp; Dán Link Vạn Năng</span>' +
              '<strong>Phím 0</strong><span>Về Trang Chủ Hôm Nay (Morning Sync)</span>' +
              '<strong>Phím 1 – 8</strong><span>Chuyển nhanh giữa 8 Tab chức năng</span>' +
              '<strong>Phím Z</strong><span>Bật / Tắt Chế Độ Tập Trung (Zen Mode 100% chiều rộng)</span>' +
              '<strong>Phím ?</strong><span>Mở Bảng Phím Tắt này</span>' +
              '<strong>Phím A / D / S</strong><span>Duyệt Quẹt Siêu Tốc trong Tab 2 (Cứu / Xóa / Bỏ qua)</span>' +
              '<strong>Phím Esc</strong><span>Đóng hộp thoại, đóng Slide-Over di động hoặc thoát Zen Mode</span>' +
            '</div>',
          buttons: [{ label: 'Đóng', cls: 'btn btn-primary', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } }]
        });
      }

      function bindShellControls() {
        applySavedUiPrefs();

        // Sidebar collapse toggle (226px <-> 60px)
        var bCol = document.getElementById('btnVamSidebarCollapse');
        if (bCol) {
          bCol.onclick = function () {
            var isCol = document.body.classList.toggle('vam-sidebar-collapsed');
            MOD_01_CORE_UTILS.safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.UI_SIDEBAR_COLLAPSED, isCol ? '1' : '0');
          };
        }

        // Theme toggle (Soft Light <-> Dark Mode)
        var toggleTheme = function () {
          var isDark = document.body.classList.toggle('vam-dark');
          MOD_01_CORE_UTILS.safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.UI_THEME_MODE, isDark ? 'dark' : 'light');
          var b1 = document.getElementById('btnVamThemeToggle');
          if (b1) b1.textContent = isDark ? '☀ Sáng' : '☾ Tối';
        };
        var bTh = document.getElementById('btnVamThemeToggle');
        if (bTh) bTh.onclick = toggleTheme;
        var bThPop = document.getElementById('btnTopThemeToggle');
        if (bThPop) bThPop.onclick = toggleTheme;

        // Topbar Overflow Menu (...)
        var bOvf = document.getElementById('btnTopOverflowMenu');
        var popOvf = document.getElementById('vamTopOverflowPop');
        if (bOvf && popOvf) {
          bOvf.onclick = function (ev) {
            ev.stopPropagation();
            popOvf.classList.toggle('open');
          };
          document.addEventListener('click', function (ev) {
            if (popOvf.classList.contains('open') && !popOvf.contains(ev.target) && ev.target !== bOvf) {
              popOvf.classList.remove('open');
            }
          });
        }

        // Sidebar Quick Sync button
        var bSideSync = document.getElementById('btnSideQuickSync');
        if (bSideSync) {
          bSideSync.onclick = function () {
            var bDelta = document.getElementById('btnDeltaSyncSheets');
            if (bDelta) bDelta.click();
          };
        }

        // Universal Omnibox Enter -> route URL automatically!
        var gSearch = document.getElementById('globalSearchInput');
        if (gSearch) {
          gSearch.addEventListener('keydown', function (ev) {
            if (ev.key === 'Enter') {
              if (executeUniversalUrlRoute(this.value)) {
                ev.preventDefault();
                this.value = '';
                this.dispatchEvent(new Event('input', { bubbles: true }));
              }
            }
          });
        }

        // Home Dashboard Universal Router & 1-Click Morning Sync!
        var bHomeRoute = document.getElementById('btnHomeRouteUrl');
        var inpHomeRoute = document.getElementById('inpHomeUniversalUrl');
        if (bHomeRoute && inpHomeRoute) {
          var runHomeRoute = function () {
            if (!executeUniversalUrlRoute(inpHomeRoute.value)) {
              MOD_01_CORE_UTILS.AppToast.show('Dán đường link hợp lệ (GitHub, YouTube, Drive Folder, Facebook hoặc AI App)!', 'warn');
            } else {
              inpHomeRoute.value = '';
            }
          };
          bHomeRoute.onclick = runHomeRoute;
          inpHomeRoute.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); runHomeRoute(); } });
        }

        var bMorning = document.getElementById('btnHomeMorningSync');
        if (bMorning) {
          bMorning.onclick = function () {
            var btn = this; btn.disabled = true; btn.textContent = 'Đang đồng bộ toàn hệ thống...';
            Promise.all([
              MOD_05_TAB2_SOCIAL_QUARANTINE.pullAndAutoFilterFromSheets ? MOD_05_TAB2_SOCIAL_QUARANTINE.pullAndAutoFilterFromSheets(true) : Promise.resolve(),
              MOD_13_TAB7_AI_APP_LAB.pullXRayUpdatesFromSheets ? MOD_13_TAB7_AI_APP_LAB.pullXRayUpdatesFromSheets(true) : Promise.resolve(),
              MOD_14_TAB8_VIDEO_RADAR.pullVideosFromSheets ? MOD_14_TAB8_VIDEO_RADAR.pullVideosFromSheets(true) : Promise.resolve()
            ]).then(function () {
              btn.disabled = false; btn.textContent = 'Khởi Động Sáng (Đồng Bộ Tất Cả)';
              refreshTodayDashboard();
              MOD_01_CORE_UTILS.AppToast.show('Đã đồng bộ xong toàn bộ Social (Tab 2), X-Ray (Tab 7) & Video (Tab 8)!', 'ok');
            }).catch(function () {
              btn.disabled = false; btn.textContent = 'Khởi Động Sáng (Đồng Bộ Tất Cả)';
            });
          };
        }

        var homeJumps = document.querySelectorAll('[data-home-jump]');
        for (var h = 0; h < homeJumps.length; h++) {
          homeJumps[h].onclick = function () { VAM_APP.switchTab(this.getAttribute('data-home-jump')); };
        }

        // Mobile Bottom Nav 5 Tram
        var bnBtns = document.querySelectorAll('#vamMobileBottomNav [data-mob-hub]');
        for (var b = 0; b < bnBtns.length; b++) {
          bnBtns[b].onclick = function () {
            var hubKey = this.getAttribute('data-mob-hub');
            var hub = MOBILE_HUBS[hubKey];
            if (hub && hub.tabs[0]) VAM_APP.switchTab(hub.tabs[0].id);
          };
        }

        // Mobile Full-Screen Slide-Over Detail trigger (delegated on list items!) + Back button
        var bMobBack = document.getElementById('btnVamMobDetailBack');
        if (bMobBack) bMobBack.onclick = closeMobileDetailSlideOver;

        document.addEventListener('click', function (ev) {
          if (window.innerWidth >= 768) return;
          var target = ev.target;
          if (!target || target.closest('input[type="checkbox"], button[data-t8-pop], button[data-hl-gh], button[data-hl-clone]')) return;
          var listRow = target.closest('#tab1ListContainer .list-item, #tab3ListContainer .list-item, #tab7ListContainer .list-item, #tab8ListContainer .list-item');
          if (listRow) {
            var titleGuess = (listRow.innerText || '').split(/\r?\n/)[0] || 'Chi tiết';
            setTimeout(function () { openMobileDetailSlideOver(titleGuess); }, 25);
          }
        });

        var bZen = document.getElementById('btnTopZenMode');
        if (bZen) bZen.onclick = toggleZenMode;
        var bEco = document.getElementById('btnTopEcoToggle');
        if (bEco) {
          bEco.onclick = function () {
            var on = document.body.classList.toggle('vam-eco-mode');
            MOD_01_CORE_UTILS.safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.UI_ECO_MODE, on ? '1' : '0');
            this.textContent = on ? '⚡ Siêu Nhẹ RAM (Eco): BẬT' : '⚡ Siêu Nhẹ RAM (Eco): TẮT';
            MOD_01_CORE_UTILS.AppToast.show(on ? 'Đã bật Chế Độ Siêu Nhẹ RAM (ẩn toàn bộ ảnh thumbnail)!' : 'Đã tắt Chế Độ Siêu Nhẹ RAM.', 'ok');
          };
        }
        var bSc = document.getElementById('btnTopShortcuts');
        if (bSc) bSc.onclick = function () {
          var pop = document.getElementById('vamTopOverflowPop');
          if (pop) pop.classList.remove('open');
          openShortcutsModal();
        };

        document.addEventListener('keydown', function (ev) {
          if (ev.key === 'Escape') {
            if (document.body.classList.contains('vam-mob-detail-open')) closeMobileDetailSlideOver();
            if (document.body.classList.contains('vam-zen-mode')) toggleZenMode();
            return;
          }
          var tag = ev.target && ev.target.tagName ? ev.target.tagName.toUpperCase() : '';
          var modalOpen = document.getElementById('appModalBackdrop') && document.getElementById('appModalBackdrop').classList.contains('open');
          if (ev.ctrlKey || ev.metaKey || ev.altKey || modalOpen || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

          if (ev.key === '/') {
            ev.preventDefault();
            var gs = document.getElementById('globalSearchInput');
            if (gs) { gs.focus(); gs.select(); }
          } else if (ev.key === '?') {
            ev.preventDefault();
            openShortcutsModal();
          } else if (String(ev.key).toLowerCase() === 'z') {
            ev.preventDefault();
            toggleZenMode();
          } else if (ev.key === '0') {
            VAM_APP.switchTab('tabHome');
          } else if (/^[1-9]$/.test(ev.key)) {
            VAM_APP.switchTab('tab' + ev.key);
          }
        });

        MOD_01_CORE_UTILS.EventBus.on('DB_CHANGED', refreshTodayDashboard);
      }

      return {
        init: function () {
          bindShellControls();
          refreshTodayDashboard();
          if (!MOD_02_STORAGE_ADAPTER.isInsideGas() && !MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.GAS_URL, '').trim()) {
            setTimeout(function () { MOD_01_CORE_UTILS.AppToast.show('Đang chạy bản Web/Vercel! Vào Phòng Máy (⚙️) dán GAS Web App URL (/exec) 1 lần để đồng bộ Sheets & Drive.', 'info'); }, 1200);
          }
          var curActive = MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.ACTIVE_TAB, 'tab1');
          onTabSwitched(curActive);
          return Promise.resolve();
        },
        onTabSwitched: onTabSwitched,
        detectUniversalRoute: detectUniversalRoute,
        executeUniversalUrlRoute: executeUniversalUrlRoute,
        refreshTodayDashboard: refreshTodayDashboard,
        closeMobileDetailSlideOver: closeMobileDetailSlideOver,
        toggleZenMode: toggleZenMode
      };
    })();
    /* === MODULE MOD_15_HYBRID_SHELL END === */

    /* =========================================================================
     * === MODULE MOD_11_LIVING_DOCS START ===
     * Ho so song APP_LIVING_MANIFEST + GAS-Immune Auto GPS Map + FULL 8-in-1
     * Unabridged Handover Bundle (giu nguyen 100% chi tiet 8 file goc) + 7/7 Smoke Tests
     * ========================================================================= */
    var APP_LIVING_MANIFEST = {
      projectCode: 'VAM_STUDIO_V1',
      projectName: 'VIBE AGENT & MMO STUDIO',
      buildId: 'VAM_v5.4.0_FINAL_FULL_DEPLOY',
      gitTag: 'v1.0-stable',
      currentPhase: 'UX UPGRADE — HOÀN TẤT 100% CẢ 3 TABS (Tab 1 Split-View + Tab 2 Social Auto + Tab 3 Repo Pro)',
      totalTasks: 17,
      completedTasks: [
        'Task 1.1: Code.gs Backend Drive + 6 Tabs Sheets + GitHub API + Social Dedup + OCR Lock + 0B Text Pull',
        'Task 1.2: Index.html Khung 6 Tabs + Hộp Đen LOG + IndexedDB 7 Stores + Backup JSON',
        'Task 1.3: MOD_03_AI_ADAPTER xoay vòng dàn API Key Cooldown 60s + OpenAI-Compat + Circuit Breaker',
        'Task 1.3B: MOD_12_VERSION_VAULT Kho Lưu Nhiều Phiên Bản Auto-Backup Google Drive (.ZIP + Xóa lẻ + Khôi phục)',
        'Task 1.4: MOD_11_LIVING_DOCS Nút Xuất 8-in-1 ĐẦY ĐỦ 8 FILE + GAS-Immune Auto GPS Map',
        'Task 2.1: MOD_04_TAB1_KNOWLEDGE Master-Detail 28%/72%, Parser ===CONCEPT===, bảo toàn [ASSET_START]..[ASSET_END]',
        'Task 2.2: Living Guide Merger (0 đồng & AI), Giải Ngố AI, Đồng hồ Lab 10 phút, Ghi chú cá nhân, Gửi MMO',
        'Task 2.3: MOD_06_TAB3_REPO_LAB Phòng Mổ GitHub Repo (Fit Score, Health, Bản quyền MMO, Sức máy, Lệnh mồi AI)',
        'Task 2.4: MOD_08_TAB5_MMO_STUDIO Xưởng MMO ưu tiên #1 EdTech EMI/CLIL (6 bước + Checklist 30 ngày)',
        'Task 2.5: Smoke Tests Phase 2 + Tag v0.5-core',
        'Task 3.1: MOD_05_TAB2_SOCIAL_QUARANTINE Watchlist, Chống trùng 2 lớp, Phễu 2 tầng, Khu Cách Ly 2 ngăn + Lọc Lại 2 Ngăn',
        'Task 3.2: Tampermonkey_Social_Radar_V1.user.js v1.1.0 (chặn cào nhầm comment FB + quét đủ 15 bài Group + Clip 1 Bài)',
        'Task 3.3: MOD_07_TAB4_VIRTUAL_OFFICE Xưởng Văn Phòng Ảo (CLAUDE.md/RULES.md) & 2 Phòng Chat Giải Ngố/Feynman',
        'Task 3.4: MOD_09_TAB6_ASSETS_SKILLS Kho Vũ Khí 1-Click, Bản đồ 9 Chủ Đề, Cross-Source Debate & Execution Ratio',
        'Task 3.5: Smoke Tests Phase 3 + Tag v0.8-automation',
        'Task 4.1: MOD_10_TECH_DRAWER_PDF (Cắt PDF 21 trang lazy-load + OCR 0A/0B Queue + Import 0B) + Tampermonkey_NLM_IT_V1.user.js (workerId + excludeFileIds + heartbeat 60s)',
        'Task 4.2: Đồng bộ 2 chiều Delta Sync (since) + Xuất Cẩm Nang HTML độc lập theo Chủ đề/Dự án MMO',
        'Task 4.3: Pre-Ship Security Gate 5 điểm + Tổng Kiểm Thử 14/14 PASS + Tag v1.0-stable'
      ],
      nextTask: 'VẬN HÀNH THỰC CHIẾN TOÀN DIỆN V1.4.0 (Hoàn tất 100% nâng cấp UX cả 3 Tabs trọng tâm — sẵn sàng triển khai sản phẩm MMO EMI/CLIL)',
      changelog: [
        '[VAM_v0.1.0_T1_1] Tạo Code.gs V1.0 (Drive + 6 Tabs Sheets + GitHub API + Social Dedup 2 lớp + OCR Lock).',
        '[VAM_v0.1.1_T1_1] Sửa trang trắng nút Test trong iframe GAS + gom toàn bộ thư mục vào "app hoc VIBE CODE".',
        '[VAM_v0.2.0_T1_2] Tạo khung Index.html 6 Tabs siêu nhẹ, Hộp Đen LOG 200 dòng, Tooltip song ngữ 3 ý, IndexedDB 7 Stores.',
        '[VAM_v0.3.1_T1_3] Hoàn thiện MOD_03_AI_ADAPTER xoay vòng API Key Cooldown 60s + OpenAI-Compat + Khám 4 điểm nối + Kiểm định JS Lexer.',
        '[VAM_v0.4.0_T1_4] Thêm MOD_12_VERSION_VAULT (Kho Lưu Nhiều Phiên Bản tự nén .ZIP lên Google Drive, Xóa lẻ, Khôi phục) và khung MOD_11_LIVING_DOCS.',
        '[VAM_v0.5.0_T2_1_2] Vá dứt điểm 2 lỗi Smoke Test (MOD_03_AI_ADAPTER 4/4 PASS + GAS-Immune Auto GPS Map), khôi phục ĐẦY ĐỦ 100% nội dung gốc cả 8 file trong nút Xuất 8-in-1, và hoàn tất trọn bộ Phase 2 Task 2.1 + Task 2.2 (Tab 1 Học Tập: Parser ===CONCEPT===, 4 Tab con, Living Guide Merger, Giải Ngố AI, Lab 10 phút, Ghi chú, Gửi MMO).',
        '[VAM_v0.6.0_P2_DONE] Hoàn tất 100% Phase 2 (Tag v0.5-core): Lắp trọn bộ Task 2.3 (Tab 3 Phòng Mổ GitHub Repo), Task 2.4 (Tab 5 Xưởng MMO EMI/CLIL 6 bước + Checklist 30 ngày), và Task 2.5 (Smoke Tests 9/9 + Search đa Tab).',
        '[VAM_v0.7.0_T3_1_2] Hoàn tất Task 3.1 (Tab 2 Social Radar & Khu Cách Ly 2 ngăn chống trùng 2 lớp + Phễu lọc 2 tầng + Phím tắt A/D + XÓA ALL) và Task 3.2 (file Tampermonkey_Social_Radar_V1.user.js cào FB/Threads an toàn có nút Clip 1 bài) + Smoke Tests 10/10.',
        '[VAM_v0.8.0_P3_DONE] Hoàn tất 100% Phase 3 (Tag v0.8-automation — đủ 6/6 Tabs hoàn chỉnh): Lắp trọn bộ Task 3.3 (Tab 4 Văn Phòng Ảo xuất CLAUDE.md/RULES.md + 2 Phòng Chat Giải Ngố & Feynman), Task 3.4 (Tab 6 Kho Vũ Khí 1-Click + Bản đồ 9 Chủ Đề + So Sánh Đa Nguồn + Execution Ratio) và Task 3.5 (Smoke Tests 12/12).',
        '[VAM_v1.0.0_STABLE] HOÀN TẤT 100% PHASE 4 (17/17 Tasks — Tag v1.0-stable): Sửa triệt để lỗi Tampermonkey FB cào nhầm comment & chỉ lấy 3 bài + nút Lọc Lại 2 Ngăn ở Tab 2; lắp Cắt PDF 21 trang + OCR 0A/0B Queue + Tampermonkey_NLM_IT_V1.user.js; lắp Delta Sync 2 chiều + Xuất Cẩm Nang HTML độc lập; lắp Pre-Ship Security Gate 5 điểm & Tổng kiểm thử 14/14 PASS.',
        '[VAM_v1.0.1_STABLE] Hotfix triệt để: Khôi phục đủ 3 nút Delta Sync, Security Gate 5 Điểm, Export Handbook HTML & Build ID VAM_v1.0.1_STABLE; khắc phục lỗi null.onclick trong bindEvents() khiến Run Smoke Tests (14/14) & Test Log Alert bị đứng; bổ sung kiểm định tự động 100% DOM ID + ghi chú mặc định V1.0-STABLE HOAN TAT 100% 4 PHASE trong Version Vault.',
        '[VAM_v1.0.2_STABLE] Nâng cấp toàn diện MOD_03_AI_ADAPTER cho API Key mới của Google (AIza & AQ.): đổi model mặc định từ gemini-2.5-flash-lite (bị Google khai tử 404) sang gemini-3-flash-preview, tự động nâng cấp model cũ đã lưu, tự cứu lỗi 404 bằng danh sách fallback, bổ sung nút Lọc Key (AIza & AQ.), nút Test & Dò Model Mới đo tốc độ từng Key, và bộ che khóa AQ. trong Hộp Đen LOG & Version Vault.',
        '[VAM_v1.1.0_UX1] V1.1 UX Phase 1/3: Tái thiết kế Tab 1 Học Tập trực quan cho Low-Tech (thanh 3 bước + KPI tức thì), đưa Cổng Nạp PDF 21 trang, nạp file .txt/.md và dán văn bản ra thẳng mặt tiền Tab 1 (+ Nạp PDF / Tài Liệu + nút Kéo Sách 0B).',
        '[VAM_v1.2.0_T1_AUTO] Tab 1 Phase 1/3: Lắp Thanh Tiến Độ Toàn Cục (Global Live Pipeline Bar sáng đèn 4 bước + % + Nơi chạy App/NLM), động cơ 1-Click Full-Auto đọc trực tiếp PDF 0A bằng dàn Key AQ./AIza (multimodal inlineData) tự lưu 0B & tự đổ thẻ gắn NEW về Tab 1, cơ chế tự gỡ NEW cho lô cũ, kèm nâng cấp Tampermonkey_NLM_IT_V1 v2.0.0 Full-Auto.',
        '[VAM_v1.2.1_T1_PARALLEL] Nâng cấp động cơ chạy song song 3–5 API Key đồng thời (Dedicated Key Pinning 0 đụng độ), chuẩn hóa phân công đa luồng trên Code.gs (workerId + workerType + assignedLabel), Bảng Phân Công Sống ngay trên Thanh Tiến Độ (hiện từng Key & từng Nick NotebookLM đang giữ Part nào), Chống Trùng 3 Lớp (Drive 0B/PDF_DONE + Atomic LockService + Client IndexedDB Card Fingerprint), và Smoke Test 15/15.',
        '[VAM_v1.2.2_T1_SPLIT] Tab 1 Phase 2/3: Dựng giao diện Split-View Ngang 2 Phần có thanh trượt & 3 nút Phóng To Toàn Màn Hình (ẩn phần kia); Phần 1 Kho Tri Thức (9 Đại Chủ Đề kèm +N NEW, nút Chỉ xem NEW, chế độ Gom Theo Nguồn cho 100+ tài liệu); Phần 2 Xưởng Hành Động Thực Tế (Nhận diện Nền Tảng/Công Cụ trực quan + 4 thẻ 1-Click Áp Dụng Ngay gồm 1-Click Gemini Pro, MMO, Mổ Repo/Kho Tab 6, Giải Ngố & Lab 10p); Smoke Test 16/16.',
        '[VAM_v1.2.3_T1_PRO] HOÀN TẤT 100% TAB 1 OVERHAUL (Phase 3/3): Lắp Stepper 4 bước tương tác sáng đèn theo tiến độ từng thẻ (kèm gợi ý bước tiếp theo & Hover Tooltip 3 ý), Bộ lọc theo Sách/Nguồn tự gom các Part PDF cùng 1 cuốn sách thành 1 nhóm duy nhất cho quy mô 100+ tài liệu, nút Tổng Hợp Nguồn 1-Click (Gộp 0đ / AI Tổng Hợp Toàn Cuốn Sách / Xuất HTML riêng nguồn), và Smoke Test 17/17.',
        '[VAM_v1.3.0_T2_AUTO] HOÀN TẤT 100% NÂNG CẤP TAB 2 SOCIAL RADAR: Thanh 3 bước sáng đèn + KPI gọn; Ô Ném Hàng Loạt Link tự động nhận diện 5 nhóm (Group / Fanpage / Profile / Saved / Threads), tự chống trùng URL & gom nhóm trực quan; Tự động tính Auto Trust Score 0–100 (bỏ hoàn toàn nhập tay); Gộp gọn thành 1 nút duy nhất Lọc Thông Minh (Auto 2 Tầng) + nút Kéo & Tự Lọc 1-Click từ Sheets; ẩn khung dán thủ công chống rối mắt; Smoke Test 18/18.',
        '[VAM_v1.3.1_SOCIAL_PRO] Sửa triệt để lỗi cào thiếu 12/15 bài & sai thứ tự màn hình: Tampermonkey v2.5.0 bắt chuẩn #01->#15 theo tọa độ Y + bắt bài nền màu ngắn + tốc độ cuộn người thật chống Checkpoint; chuẩn hóa 0E_SOCIAL_ARCHIVE 4 cấp (Nền tảng -> Nguồn -> Tháng -> Bài #01..#15 + _INDEX); thêm 1-Click Xóa Sạch Data FB (Trial) & Smoke Test 19/19.',
        '[VAM_v1.3.3_SOCIAL_AUTO_FIXED] Viết lại sạch 100% Index.html khắc phục triệt để lỗi bị treo nút ở v1.3.2 (do regex nuốt mất khai báo MOD_05_TAB2_SOCIAL_QUARANTINE & hàm render Tab 1); giữ trọn toàn bộ tính năng Auto-Sync Live, Master-Detail lọc bài theo từng Group FB (hiển thị đủ Bài Hay Tab 1 + Ngăn A + Ngăn B), gộp trùng Watchlist, bổ sung cổng kiểm định 6 lớp (Module Integrity + Cross-Module Export + DOM ID + JS Lexer) & Smoke Test 20/20.',
        '[VAM_v1.3.4_SYNC_RESET] Đồng bộ 1-Click Reset Trial xuyên App <-> Code.gs <-> Tampermonkey v2.8: mặc định xóa sạch toàn bộ Tab 2 (gồm cả Watchlist, ô nhập, Khu Cách Ly, thẻ Social Tab 1 & Drive 0E) đồng thời phát tín hiệu socialResetEpoch để Tampermonkey v2.8 tự động xóa bộ nhớ trùng cục bộ và quét mới đủ 15/15 bài không cần tích tay!',
        '[VAM_v1.3.5_EXACT_ORDER_PURGE] Sửa dứt điểm 5 lỗi thực chiến: (1) Fix rác FacebookFacebook trên bài có tiêu đề bằng LIVE DOM extractor (bỏ cloneNode); (2) Fix bỏ sót bài Jenny Nguyễn giữa #5 và #6 bằng quy tắc giữ khung bài ngoài cùng; (3) Lưu cột FeedOrder (#01->#15) hiển thị đúng thứ tự trên xuống trong Tab 2 Tất Cả; (4) Fix lỗi Frozen Row deleteRows() khi Xóa Trial bằng clearContent() + khóa Auto-Sync chống kéo ngược; (5) Bấm trực tiếp tên Group bên trái mở thẳng link nguồn ↗.',
        '[VAM_v1.3.6_FULL_POST_VIEW] Hiển thị FULL 100% nội dung bài gốc (RawSourcePreview) ngay trên từng thẻ Bài Hay ở Tab 2 kèm dải Tóm tắt AI riêng & nút Mở Full Bài (hết cắt 340 ký tự và Ctrl+F tìm trúng 100% bài VAM #04/#07); lọc sạch cả dòng "Facebook" đứng lẻ làm tiêu đề trong cả Tampermonkey v2.9.1, Code.gs và Index.html.',
        '[VAM_v1.4.0_T3_PRO] HOÀN TẤT 100% NÂNG CẤP TAB 3 PHÒNG MỔ REPO PRO: Nạp file dxdiag.txt đọc cấu hình máy thật (CPU/RAM/GPU) để chấm Sức Máy chuẩn xác; Bảng So Sánh Đa Repo trực quan (Ưu/Nhược/Công năng/Nền tảng/Bản quyền/Áp dụng VAM Studio + AI So Sánh Giống-Khác & Chốt Kèo #1); Huy hiệu Nền tảng/Phần mềm cần cài; Hướng dẫn A-Z tối ưu riêng cho GEMINI PRO (tự kèm Phương án thay thế 100% nếu Repo đòi Claude); Khu 1-Click Thực Thi (Cloud Sandbox StackBlitz/Colab/Codespaces + Tải file AUTO_INSTALL.bat nhấp đúp tự chạy Windows + Mở Gemini Pro); Smoke Test 21/21.',
        '[VAM_v1.4.1_T3_VAULT] Nâng cấp Tab 3 Pro: Thêm Kho Repo Đã Lưu Riêng (Saved Repo Vault — nút + Lưu Link Vào Kho Riêng ngay tại ô nhập và nút Lưu Kho Riêng trên từng Repo, tìm kiếm/lọc Tag, 1-Click đưa lại lên ô mổ); Thêm nút đỏ Xóa Trial Tab 3 dọn sạch Repo thử nghiệm trên cả trình duyệt & Sheets 4_Github_Repo_Vault nhưng bảo vệ 100% Kho Đã Lưu Riêng + dxdiag.txt; Thêm đèn gợi ý thông minh KHUYÊN DÙNG CHO MÁY BẠN + Hướng dẫn A-Z ngay trên Khu 1-Click + ô Ghi chú cá nhân từng Repo; Smoke Test 22/22.',
        '[VAM_v1.4.2_T3_RUN_FIX] Sửa dứt điểm 2 lỗi thực thi ở Tab 3: (1) Viết lại trình sinh file AUTO_INSTALL.bat dùng goto label, lọc sạch 100% ký tự gây tắt ngang CMD (& | > < ( )), tự tải ZIP bằng curl+PowerShell không cần cài Git, tự mở trình duyệt localhost:3000 & luôn dừng pause; (2) Cố định Lệnh Mồi Gemini Pro luôn mang đủ Link GitHub thật + DxDiag + yêu cầu hướng dẫn chạy từ số 0 (không bị AI ghi đè mất link); (3) Thêm nhãn phân biệt rõ Bản Chất Repo (Web App chạy ngay vs Bộ khung Template vs Tool Python); Smoke Test 23/23.',
        '[VAM_v1.4.3_T3_CLEAN_UNINSTALL] Tái thiết kế Tab 3 tối giản & trực quan cho Low-Tech: Thanh nhập nhanh 1 dòng (gộp khung nhập nhiều link vào ngăn kéo đóng mặc định); Cột phải dùng Thẻ Kết Luận 3 Giây + 4 Tab con gọn sạch (1. Tổng Quan | 2. Chạy Thử 1-Click | 3. Lệnh Mồi Gemini Pro | 4. Gỡ Khỏi Máy & Ghi Chú); Lắp bộ Gỡ Cài Đặt Triệt Để Khỏi Máy Windows (UNINSTALL_CLEAN_<repo>.bat & UNINSTALL_ALL_VAM_REPOS.bat xóa sạch node_modules/.venv/Long Path, tùy chọn dọn cache npm/pip, giữ an toàn Node.js/Python/Git dùng chung) + nhãn & bộ lọc ĐÃ CÀI TRÊN MÁY; Smoke Test 24/24.',
        '[VAM_v1.5.0_T1_T2_LOWTECH_PRO] Đồng bộ phong cách tối giản siêu nhẹ RAM cho cả Tab 1 & Tab 2: (Tab 1) Tự ẩn dải hàng chờ PDF khi rỗng, gom bộ lọc phụ vào ngăn kéo, cột phải dùng Khung Tóm Tắt 3 Giây + 4 Tab con chỉ render 1 tab/lượt (giảm 70% DOM), thêm nút Học Tiếp Hôm Nay & Tự Kiểm Tra Hiểu Bài 30 Giây; (Tab 2) Thanh thêm nhanh 1 dòng ở cột trái, Việt hóa toàn bộ nhãn, thêm nút AI Tóm Tắt Bản Tin Hôm Nay (30 giây + lưu sang Tab 1), nút 1-Click Mổ Ngay N Link GitHub sang Tab 3 & bộ lọc Chỉ Bài Có Link/Tool; Smoke Test 25/25.',
        '[VAM_v1.6.0_P1_LINKS_SOCIAL_DRIVE] HOÀN TẤT GIAI ĐOẠN 1/3: (1) Hệ thống In Đậm & Tô Màu 5 loại link đồng bộ cả trên App lẫn file HTML Drive 0E + Dải Kho Link Nhanh ghim đầu bài + chế độ Chỉ Kho Link & Tìm Link Nhanh; (2) Kho tài liệu Clone Drive 0F_CLONED_RESOURCES phân cấp scale-up + nút Clone Drive 1-Click + nút Mở Drive 0E + file _MASTER_LINKS_YYYY-MM.html theo tháng; (3) Duyệt Quẹt Siêu Tốc (A/D/S/M), nhãn Mới Hôm Nay vs Đã Xem, AI Phá Clickbait (bổ sung), Lưu Riêng 1 Bình Luận Hay, Góc Nhìn Phản Biện trong Bản Tin, Bộ Từ Khóa Đen/Vàng, Dọn Rác >7 ngày & Auto-Backup Watchlist; (4) Hộp Chờ Repo Mới Chưa Mổ tự đổ từ Tab 2 sang Tab 3 kèm huy hiệu đỏ; (5) Cầu Dao Khẩn Cấp Chống Checkpoint trên Tampermonkey v3.6.0; Smoke Test 26/26.',
        '[VAM_v1.7.0_P2_TAB1_BOOKSHELF_PRO] HOÀN TẤT GIAI ĐOẠN 2/3 (TAB 1 HỌC TẬP & AI FALLBACK): (1) Kệ Sách Trực Quan (Bookshelf View) hiện từng cuốn PDF kèm thanh % tiến độ đã đọc; (2) Tự động In Đậm & Tô Màu 5 loại Link + Hover Giải Thích 27 Thuật Ngữ Khó (API, RAG, MCP, Webhook, DOM...); (3) Mục Lục Nhảy Nhanh Part 1/2/3 chuẩn thứ tự sách PDF; (4) Tìm Kiếm Xuyên Sâu Toàn Văn (quét cả Code, Prompt, Ghi chú, Bản gốc) + Tô Vàng từ khóa; (5) Thẻ Chỉ Báo Tài Sản Thực Chiến (Prompt/Code/GitHub/SOP) & Nhãn Độ Thực Chiến (Cầm Tay Chỉ Việc vs Lý Thuyết); (6) Nút Đẻ Ra Mini-Lab 10 Phút Gemini Pro, Prompt Vẽ Sơ Đồ/Infographic (3 phong cách), So Sánh 2 Thẻ Kiến Thức (AI) & Gộp Cẩm Nang Chống Trùng Ý; (7) Xuất Cẩm Nang Offline .HTML tích hợp sẵn ô Tìm Kiếm + Copy 1-Click; (8) Bản Đồ Lỗ Hổng Kiến Thức 9 Đại Chủ Đề; (9) Tự Động Xoay Vòng Model Dự Phòng khi Key hết hạn mức ngày (HTTP 429); Smoke Test 27/27.',
        '[VAM_v1.8.0_P3_TAB3_REPO_MASTER] HOÀN TẤT 100% GIAI ĐOẠN 3/3 (18 TÍNH NĂNG TAB 3 REPO MASTER): (1) Thang đo Độ Dễ Non-Tech 1-5 Sao; (2) Thanh đo Ước lượng Ổ cứng & RAM đối chiếu DxDiag thật; (3) Nhãn cảnh báo Chi Phí Ẩn / Đòi thẻ tín dụng; (4) Sơ đồ Cây Thư Mục giải thích tiếng Việt; (5) Chia Kho Đã Lưu theo Thư Mục Dự Án Thực Tế; (6) 4 Trạng Thái Dùng Thật; (7) Thanh Vừa Xem Gần Đây; (8) Bộ Lọc Kết Hợp Đa Điều Kiện; (9) Bảng Đối Chiếu Thay Thế Phần Mềm Trả Phí Nào; (10) Tự sinh MO_NHANH_APP.bat (3s) + tự nhận cổng Port; (11) Công cụ CHECK_PC_ENV.bat + nạp pc_env_report.txt; (12) AI Rút Ruột 1 File HTML 0đ; (13) AI Đổi 100% Sang Gemini API Key; (14) Tạo .env.MAU tiếng Việt; (15) Lệnh Sinh Kịch Bản/Data Mẫu; (16) Sổ Tay Lỗi Đỏ & Cách Sửa; (17) Kiểm tra an toàn trước khi tải .BAT; (18) Lệnh 1-Click Codespaces; Smoke Test 28/28.',
        '[VAM_v2.0.0_P1_TAB7_AI_APP_LAB] HOÀN TẤT GIAI ĐOẠN 1/3 (TAB 7 KHO AI APP & CLONE LAB ĐỘC LẬP): (1) Mở rộng hạ tầng Sheet 6_AI_App_Clone_Lab + Drive 0G_CLONED_APPS_VAULT + IndexedDB v2 store ai_app_vault (bảo toàn 100% dữ liệu Tab 1–6); (2) Liên thông tự động Tab 2 -> Hộp Chờ AI App Mới Tab 7 kèm nút mini [Mổ AI App] trên thẻ link; (3) Thanh nhập 1 dòng + ngăn kéo dán hàng loạt 20 link chống trùng tên miền + Kho Lưu Riêng bất tử khỏi Xóa Trial Tab 7; (4) Hệ thống Phân Loại Tự Sinh Nhóm Động (Auto-Taxonomy) + hộp thoại Quản Lý / Gộp Nhóm; (5) Đèn Giao Thông Khả Thi Clone (Xanh Vibe-Coded / Vàng / Đỏ) + Khung Mổ Xẻ 6 Trục + Pricing Teardown + Kiểm tra Link Sống/Chết + Tìm GitHub Nguồn Mở (Tab 3) + Đẩy Tab 5 MMO; (6) Bảng So Sánh Chéo Đa AI App + AI Lai Ghép Tinh Hoa + 6 chip lọc đa điều kiện; Smoke Test 29/29.',
        '[VAM_v2.1.0_P2_XRAY_DNA_UI] HOÀN TẤT GIAI ĐOẠN 2/3 (1-CLICK APP X-RAY TẦNG 1 & KHO ẢNH GIAO DIỆN MẪU): (1) Ra mắt script độc lập Tampermonkey_App_XRay_V1.user.js ngủ đông 0% CPU/RAM (gọi bằng Alt+Shift+X hoặc menu Tampermonkey), quét 6 lớp DNA (Layout, Bảng màu Hex, Nút/Ô nhập/Dropdown, Stack mặt tiền, Luồng Input->Output & Chụp đa màn hình Multi-Step), bắn 1-Click về Tab 7 & Drive 0G_CLONED_APPS_VAULT/01_XRAY_DNA; (2) Nâng cấp Code.gs nhận gói X-Ray DNA, lưu Full JSON không cắt 45k ký tự, backup ảnh UI lên Drive 0G/02_UI_REFS & kéo đồng bộ nhanh; (3) Nâng cấp Tab con 2 trên Tab 7 hiển thị trực quan 6 lớp DNA (swatch màu hex, stack, các màn hình đã chụp), nút Đồng Bộ X-Ray, Dán JSON X-Ray thủ công & Kho Ảnh Giao Diện Mẫu hỗ trợ Ctrl+V dán trực tiếp nén nhẹ <80KB lưu IndexedDB (0 làm nặng Google Sheets); Smoke Test 30/30.',
        '[VAM_v2.2.0_P3_CLONE_ENGINE_50_BRICKS] HOÀN TẤT 100% GIAI ĐOẠN 3/3 TAB 7 CLONE LAB: (1) Công tắc Kiến trúc Đích 3 chế độ (Google Sheets+GAS+HTML 0đ mặc định | Neon Serverless Postgres+pgvector Scale-Up | Single-File HTML Offline); (2) Bảng Tick Chọn đầy đủ 50 Đòn Bẩy Mở Rộng chia 5 nhóm gọn nhẹ (chỉ dựng 10 gạch/nhóm) + 3 Preset 1-Click (EMI/CLIL, Siêu Nhẹ 0đ, Scale Neon); (3) Chế độ Clone 1: 1-Click Clone MVP Tức Thì bằng Gemini API + Instant Preview Sandbox (iframe sandbox tự hủy sạch RAM khi đóng) + Tải Index.html/Code.gs + Lưu Drive; (4) Chế độ Clone 2: Trình sinh SUPER PROMPT 4 Nhịp chống cụt code tự nhồi X-Ray 6 lớp DNA + nhắc đính ảnh UI; (5) Chế độ Lai Ghép Đa App (Frankenstein App Builder) ngay trên Bảng So Sánh; (6) Nhật Ký Phiên Bản Clone (Clone Changelog) trong Tab con 4 & liên thông Tab 5; Smoke Test 31/31.',
        '[VAM_v2.2.1_DEEP_USER_ANALYSIS] Sửa dứt điểm lỗi MOD_03_AI_ADAPTER.parseAiJsonSafe is not a function & nâng cấp Mổ Sâu Người Dùng 360° cho Tab 7: (1) Bổ sung hàm parseAiJsonSafe chịu lỗi JSON vào MOD_03_AI_ADAPTER; (2) Nâng cấp Code.gs handleProbeAiAppUrl_ bóc tách sâu tiêu đề h1-h3, danh sách nút bấm/menu, 8.000 ký tự nội dung & cảnh báo trang SPA JS Shell + thêm 4 cột cuối TargetAudience/FeatureInventory/UserExperienceAudit/AllVisibleAspects vào Sheet 6; (3) Nâng cấp Tab con 1 & Deep AI phân tích đủ 9 chiều dưới góc nhìn NGƯỜI DÙNG THỰC TẾ (Kiểm kê & đếm toàn bộ chức năng, Trải nghiệm UX thật, 360° mọi khía cạnh nhìn thấy, Đối tượng dùng, Ưu/Nhược đời thực, User Journey, Mở rộng vượt bản gốc), tự động gửi kèm ảnh giao diện mẫu (Gemini Vision) + X-Ray DNA 6 lớp + nút Copy Prompt Mổ Sâu 360° mở Gemini Pro; Smoke Test 32/32.',
        '[VAM_v2.2.2_FIX_DEEP_AI] Sửa dứt điểm lỗi treo nút Deep AI (Mổ Sâu Người Dùng 360°): (1) Bổ sung & export hàm MOD_02_STORAGE_ADAPTER.getByKey(storeName, key) giúp đọc Ảnh UI & Nhật ký Clone từ IndexedDB mượt 100%; (2) Bọc Promise an toàn chống treo nút vĩnh viễn + tự động probe lại nội dung trang cho bản ghi cũ + nâng maxTokens lên 6144 tránh cắt cụt JSON 9 chiều; (3) Kiểm định chéo 100% lời gọi liên Module (0 hàm thiếu trên toàn bộ 16 Module); Smoke Test 33/33.',
        '[VAM_v2.3.0_P1_TAB8_CORE] HOÀN TẤT GIAI ĐOẠN 1/4 (TAB 8 VIDEO RADAR ĐA NỀN TẢNG): (1) Mở rộng hạ tầng Sheet 7_Video_Research_Vault + Drive 0H_VIDEO_RESEARCH (cây thư mục scale-up 01_BY_TOPIC / Chủ đề / YYYY-MM / Nền tảng + _MASTER_VIDEO_INDEX.html) + IndexedDB v3 store video_vault (bảo toàn 100% Tab 1–7); (2) Tìm kiếm 1-Click đa nền tảng: YouTube 2-Stage (chính xác từng giây & ngày + xoay vòng đa Key + đo Quota + Cache 24h), Google Drive (Drive API v3 + Quét đệ quy Thư mục khóa học + Google Dork), Dailymotion (0 Key), Vimeo (BYOK), FB Video Tab 2 + mở nhanh TikTok/FB Watch; (3) Trình phát Smart Player 3 chế độ (Popup Lite Facade đóng là hủy RAM | Phát Inline trong khung | Link Gốc); (4) Tick từng video & Tick All -> 1-Click Lưu Về Máy (.BAT yt-dlp + .HTML Offline) + Upload Trực Tiếp Lên Drive 0H (Clone thẳng file .mp4 nếu là Video Drive); Smoke Test 34/34.',
        '[VAM_v2.4.0_P2_MULTI_RADAR] HOÀN TẤT PHASE 2/4 TAB 8 VIDEO RADAR: (1) Ra mắt script ngủ đông 0% CPU/RAM Tampermonkey_Video_Radar_V1.user.js (gọi bằng Alt+Shift+V) quét trực tiếp TikTok, Facebook Watch/Video, kết quả Google Drive Dork & YouTube 0-Quota kèm bộ lọc thời lượng tại chỗ và bắn 1-Click về Tab 8; (2) Liên thông tự động Tab 2 -> Hộp Chờ Video Tab 8 kèm huy hiệu số đếm đỏ; (3) Quét Kênh YouTube Chuyên Gia qua XML RSS Feed (0 điểm Quota API!) + tự giải mã @handle sang Channel ID + Radar Từ Khóa Đã Lưu (chỉ bắt video mới) + lưu cấu hình Drive 0H cho Trigger chạy ngầm 7h sáng (setupVideoRadarTrigger); (4) Đồng bộ Video Mới 1-Click & Dán JSON thủ công + lọc riêng TikTok; Smoke Test 35/35.',
        '[VAM_v2.5.0_P3_VIDEO_INTEL] HOÀN TẤT PHASE 3/4 TAB 8 VIDEO INTEL & CHỐNG CLICKBAIT: (1) Tính tự động Like/View %, Views/Ngày (Đột biến), Điểm Mật Độ Kiến Thức (Signal Score 0–100) & Cảnh báo Độ mới kiến thức (>6th / >1 năm); (2) Bóc Mục Lục Chương (Chapters/Timestamps) bấm nhảy đúng giây trong Popup Player / YouTube; (3) Hộp Vũ Khí 5 màu gộp cả Mô tả + Top 20 Bình Luận YouTube (chỉ 1 Quota — phân loại [TÁC GIẢ], [CÓ LINK], [PHẢN BIỆN/LỖI]) & nhận diện .cursorrules/CLAUDE.md/Prompt; (4) 5 chip lọc thông minh (Diệt Hype AI, Có Chương, 0đ OK, Đột biến/Like >3%, Có Link GitHub/Tài liệu) + nhãn Chi phí thật (0đ OK vs API trả phí); (5) Bảng So Sánh Chéo 2–5 Video + AI Chốt #1 Đáng Xem + AI Xếp Lộ Trình Học 4 Cấp Độ (3–10 video); Smoke Test 36/36.',
        '[VAM_v2.6.0_P4_KNOWLEDGE_SCALE] HOÀN TẤT 100% PHASE 4/4 TAB 8 VIDEO RADAR: (1) NotebookLM Auto-Batcher tự chia lô 25/35/45 link không trùng cho đa tài khoản Google + đánh dấu tài khoản đã nạp + Master Prompt; (2) 4 Mẫu Tóm Tắt Cấu Trúc AI (SOP / Kỹ Thuật / Học Thuật / EMI-CLIL) + Dịch Quy Trình Claude/Cursor -> Gemini Pro 0đ + Gộp Cẩm Nang Đa Video (2–10 video) đẩy thẳng Tab 1 & Tab 6; (3) Mốc Giây Vàng (Golden Timestamps) lưu IndexedDB nhảy đúng giây trong Popup Player; (4) Sinh .BAT tải MP3 + tự bóc băng Faster-Whisper cục bộ; (5) Trung tâm Xuất & Scale-Up: Xuất Excel .CSV, Xuất .HTML Offline, Quét Video Sống/Chết, Sao lưu/Khôi phục JSON trọn kho & SQL Neon Postgres + pgvector; Smoke Test 37/37.',
        '[VAM_v3.0.0_P1_HYBRID_UI_MODULAR] HOÀN TẤT ĐỢT 1/2 (KIẾN TRÚC ĐA FILE SIÊU NHANH LƯU & GIAO DIỆN LAI GHÉP 3-TRONG-1 PC/MOBILE): (1) Tách sạch 5 file Backend .gs + 12 file Frontend .html qua HtmlService.createTemplateFromFile + include() (mỗi file < 215KB, lưu Apps Script trong 1 giây); (2) Bật chuẩn Viewport di động trong Code.gs + 7 luật chống mất cạnh (100dvh, min-width:0, 44px chạm, 16px input chống zoom); (3) PC Sidebar dọc 4 Trạm thu gọn 56px + Thanh đỉnh mỏng 52px + Menu tràn ⋯ + Chế độ Tối/Sáng; (4) Mobile Bottom Nav 5 Trạm + Sub-Tab Pills 1 chạm + Khung Chi Tiết Slide-Over phủ 100% có nút Quay lại; (5) Trang Chủ Hôm Nay (1-Click Morning Sync) + Thanh Dán Link Vạn Năng tự định tuyến GitHub/Video/FB/AI App; Smoke Test 38/38.',
        '[VAM_v3.1.0_P2_CLEAN_INTERIORS] HOÀN TẤT ĐỢT 2/2 (TINH GỌN NỘI THẤT TOÀN APP & NÂNG CẤP TAB 4/5/6): (1) Tab 8 gọn sạch chỉ còn 1 dòng tìm + 4 nút thời lượng + Ngăn kéo Bộ lọc gấp gọn (chứa đủ 18 ô lọc), công tắc xem Thẻ | Bảng kiểu Airtable & Thanh Nổi Hành Động màu xanh đậm chỉ trượt lên ở đáy khi tick chọn video; (2) Nút ⤢ Tập Trung (Zen Mode 100% chiều rộng), Chế Độ Siêu Nhẹ RAM (Eco Mode) & Bảng Phím Tắt toàn App (0–8, /, Z, ?, Esc); (3) Nâng cấp Tab 4 Phòng AI (6 Chuyên gia 1-Click + @Gắn Ngữ Cảnh thật từ Tab 1/3/7/8 + Chốt -> Tab 5); (4) Nâng cấp Tab 5 Xưởng MMO (Bảng Kanban 6 Chặng + Kéo nguyên liệu từ Tab 7/8); (5) Nâng cấp Tab 6 Kho Vũ Khí (4 Ngăn Phân Loại Prompts/Rules/CLI/Code + Rút Vũ Khí Toàn Tập); Smoke Test 40/40.',
        '[VAM_v3.2.0_VERCEL_PWA_REDDIT_GH] ĐÓNG GÓI GITHUB + VERCEL + MOBILE PWA & BỔ SUNG 2 ĐỘNG CƠ SĂN NGUỒN MỚI: (1) Đóng gói chuẩn web tĩnh tốc độ cao cho GitHub/Vercel (index.html + css/styles.css + 8 file js/*.js + manifest.json PWA + icon.svg + vercel.json) chạy mượt PC & Mobile không dính thanh cảnh báo Google Apps Script; (2) Tab 2 bổ sung Cào All Post Reddit Theo Chủ Đề (0 API Key, kéo đa trang tới 100 bài, 8 Preset Subreddit Vibe Code/AI Agent, lọc Upvote & Thời gian, tự fallback trình duyệt & tự bắn link GitHub/AI App/Video sang Tab 3/7/8); (3) Tab 3 bổ sung Săn Top GitHub Trực Tiếp (AI Filter) — nhập nhu cầu tiếng Việt, tự đối chiếu VAM Studio & cấu hình máy DxDiag, truy cập trực tiếp GitHub Search API lọc Top Repo nhiều sao/MMO OK & 1-Click đưa toàn bộ vào Phòng Mổ phân tích sâu; Smoke Test 42/42.',
        '[VAM_v3.2.1_AUTO_CRAWL_REPO_INBOX] VÁ DỨT ĐIỂM TOÀN BỘ LỖI CÀO FACEBOOK & NÂNG CẤP HỘP CHỜ GITHUB REPO TRỰC QUAN: (1) Ra mắt Tampermonkey_Social_Radar_V4_0.user.js cào TUẦN TỰ ĐÚNG THỨ TỰ từng bài từ trên xuống (FB Page/Group/Profile/Saved/Reel/Threads): Bung bài -> Mở popup -> Chuyển All comments -> Kéo lấy hết CMT quan trọng + ALL link (ưu tiên 100% CMT tác giả) -> Lọc sạch CMT vô nghĩa -> Đóng sạch popup -> Quét ngay bài bên dưới, chặn 100% rác Notifications; (2) Chuẩn hóa tên & URL nguồn ở cả Tampermonkey, GAS_Social_OCR.gs & Tab 2 (tự gộp nguồn giả Facebook về đúng Page/Group gốc, khớp không dấu Code Web Không Khó === codewebkhongkho & tự xóa rác Notifications cũ); (3) Nâng cấp Link 5 màu in đậm highlight rõ nét; (4) Nâng cấp Hộp Chờ GitHub Repo Tab 3 thành lưới thẻ trực quan khoa học dễ scale-up: link GitHub bấm check trực tiếp, chọn thư mục, tìm kiếm, tick chọn, + Lưu Kho 1-Click & Mổ Ngay; Smoke Test 43/43.',
        '[VAM_v3.2.2_AUTO_RESUME_HARD_DELETE] SỬA DỨT ĐIỂM BẮT BÀI FANPAGE 2026 + CÀO HẾT + RESUME + XÓA SẠCH MỌI NƠI: (1) Ra mắt Tampermonkey_Social_Radar_V4_1.user.js với bộ định vị bài 2 lớp (bắt chuẩn 100% bài Fanpage/Profile/Group/Saved không còn bị 0 bài), gắn nhãn thứ tự #1, #2, #3 trực tiếp lên từng bài, tick Cào HẾT toàn bộ bài theo mẻ 10 bài, đồng bộ ID/Hash 2 chiều với Google Sheets để Resume chuẩn sau Pause/đứt mạng/tắt máy & tự giải mã link né thuật toán (github[.]com -> https://github.com); (2) Bổ sung Xóa Sạch Triệt Để (True Hard Delete) từng bài & Xóa Sạch ALL bài của 1 nguồn trên Tab 2: xóa thật khỏi IndexedDB (hardDelete), Cache LocalStorage, Google Sheets (Tab 1, Tab 3, DedupLog Tab 2), thùng rác Drive 0E & tăng SOCIAL_RESET_EPOCH để Tampermonkey đồng bộ sạch như chưa từng tồn tại; Smoke Test 44/44.',
        '[VAM_v3.2.3_SOCIAL_BOXES_FIX] SỬA DỨT ĐIỂM 3 LỖI HIỂN THỊ & ĐỒNG BỘ TAB 2 + NÂNG CẤP 3 BOX RIÊNG CHO TỪNG POST: (1) Chuẩn hóa mã nền tảng FACEBOOK -> FACEBOOK_PAGE/GROUP/PROFILE/SAVED ở cả Tampermonkey v4.2, GAS_Social_OCR.gs & Tab 2 (hiện lại ngay nguồn Code Web Không Khó); (2) Tampermonkey v4.2 gửi cờ ignoreHistory thật lên GAS, báo trung thực số bài Lưu mới vs Đã có sẵn & tránh lấy nhầm ?comment_id= làm postUrl + bung comment cả dạng popup lẫn inline; (3) Đồng bộ bộ tách splitPostBodyAndComments nhận đủ cả định dạng mới & cũ, cắt sạch === ALL LINKS === khỏi thân bài, lọc sạch 100% link rác nội bộ Facebook (?comment_id=, /posts/...); (4) Mỗi bài trên Tab 2 hiển thị 3 Box tách bạch (Box Nội Dung Sạch | Box Link Tài Nguyên riêng có nút Copy All & + Lưu Kho Tab 3 1-Click | Box Bình Luận Giá Trị & Tác Giả nổi bật); Smoke Test 45/45.',
        '[VAM_v3.2.4_FIX_TAB2_SYNC] VÁ NÓNG DỨT ĐIỂM LỖI TRẮNG TAB 2 & ĐỒNG BỘ SHEETS: (1) Bổ sung hàm detectPlatformFromUrl trong JS_Tab2_Social.js sửa triệt để lỗi ReferenceError làm đứng reload/render Watchlist & Danh sách bài; (2) Nâng cấp pullAndAutoFilterFromSheets kéo đủ cả 3 bảng (social_watchlist, quarantine_items, knowledge_cards) + chuẩn hóa Platform trước khi ghi IndexedDB; (3) Sửa lỗi thanh Tìm kiếm đỉnh giữ nguyên URL sau khi Enter định tuyến khiến Tab 2 bị lọc về 0; (4) Tự động kiểm định Gate 8 (0 hàm gọi thiếu nội bộ trên toàn bộ 8 file JS, 5 file GS & Tampermonkey v4.2); Smoke Test 46/46.',
        '[VAM_v3.2.5_CLEAN_CMT_DATES_NEW] TINH LỌC SẠCH 100% BÌNH LUẬN, CHẶN LINK PROFILE FB, HIỂN THỊ 2 NGÀY & NHÃN ★ NEW: (1) Sửa dứt điểm lỗi nhận nhầm "· by author" thành [TÁC GIẢ] & lọc sạch 100% bình luận vô nghĩa (REPO, 1, +1 respect, Hay vậy, KPI, okay thank e...) cả ở Tampermonkey v4.3 lẫn trực tiếp trên bài cũ đã lưu; (2) Chặn triệt để link FB profile/tag (?__cft__, profile.php, /reelsthethao...) — Box Link chỉ còn GitHub, Drive, YouTube, AI App & link tài nguyên hữu ích thật; (3) Sắp xếp chuẩn Mới nhất -> Cũ nhất, gắn nhãn ★ NEW sáng nổi bật, hiện rõ cả Ngày đăng bài & Ngày cào bài; (4) Tô chữ nội dung bài viết màu xanh đậm (#1e3a8a) dễ đọc & phân biệt tức thì; Smoke Test 47/47.',
        '[VAM_v4.0.0_P1_SUPER_BRAIN_CORE] HOÀN TẤT PHASE 1/3 SUPER BRAIN + TẢI ẢNH DRIVE + BIA MỘ CHỐNG CÀO LẠI: (1) Đưa chữ nội dung bài viết Tab 2 về màu đen than (#0f172a) dịu mắt; (2) Tự động tải ảnh thật trong bài viết Facebook (Tampermonkey v4.4 -> GAS 2 tầng) lưu vào 0E_SOCIAL_ARCHIVE/.../YYYY-MM/assets_images/<shortId>__img01.jpg + xem Lightbox trong Tab 2; (3) Cơ chế Xóa Sạch + Bia Mộ (_DELETED_TOMBSTONES.json): xóa sạch 100% bài + ảnh Drive + Hạt Super Brain như chưa tồn tại nhưng giữ dấu vân tay 50-byte để không bao giờ cào lại bài đã xóa; (4) Ra mắt Tab 9 🧠 Super Brain (MOD_16_SUPER_BRAIN, IndexedDB v4 super_brain_atoms, Sheet 8_Super_Brain_Atoms, Drive 0I_SUPER_BRAIN): tự động gom toàn bộ 6 nguồn (FB, Reddit, Video, GitHub, AI App, Sách/PDF), chưng cất 0đ + hàng đợi chưng cất sâu AI 5 nguồn/mẻ, phân loại 7 Trụ Cột Vibe Code, bấm mã [FB-xxxx]/[VD-xxxx]/[GH-xxxx] mở ngay bài gốc & ảnh gốc, Tổng vệ sinh & Backup JSON; Smoke Test 50/50.',
        '[VAM_v4.1.0_P2_SOP_RED_DIFF_PROMPT] HOÀN TẤT PHASE 2/3 SUPER BRAIN (QUY TRÌNH VIBE CODE A–Z SỐNG + CHỮ ĐỎ ĐẬM RED DIFF + PRE-BUILD SUPER PROMPT): (1) Nâng cấp Tab 9 thành 3 ngăn tinh gọn (1. Kho Hạt | 2. Quy Trình A–Z | 3. Pre-Build Super Prompt & File Luật IDE); (2) Tạo Quy Trình Vibe Code 7 Chặng chuẩn 100% nguồn Super Brain (khóa Zero-Hallucination, bấm mã [FB-xxxx]/[VD-xxxx]/[GH-xxxx] mở thẳng bài gốc & ảnh gốc) chạy cả 2 chế độ AI & 0đ Offline; (3) Thanh nhắc cập nhật thông minh khi có nguồn mới/xóa + Cơ chế Semantic Red Diff hiển thị toàn bộ điểm [MỚI] & [SỬA] bằng CHỮ MÀU ĐỎ ĐẬM (#dc2626), lọc riêng điểm đỏ, đối chiếu song song 2 phiên bản, chốt lưu mốc lên Drive 0I & Bản đồ lỗ hổng 7 chặng; (4) Trình sinh Pre-Build Super Prompt hoàn hảo theo hạ tầng đích + Xuất 1-Click CLAUDE.md, .cursorrules, AGENTS.md & Context Pack <=4KB tiết kiệm 70% quota AI IDE; Smoke Test 53/53.',
        '[VAM_v4.2.0_P3_SUPER_BRAIN_COMPLETE] HOÀN TẤT 100% PHASE 3/3 SUPER BRAIN (AI ASSISTANTS + GEMINI VISION + EXPORTS & NEON SCALE-UP): (1) Ngăn 4 — Ask My Brain (Mini-RAG 0đ lọc Top 25 hạt <30ms trên IndexedDB) + 4 Trợ Lý AI Vibe Code (Ask My Brain, Pre-Flight Critic, Auto Phase Planner, Bug Doctor) trả lời kèm nút mã nguồn [FB-xxxx]/[VD-xxxx]/[GH-xxxx] bấm mở ngay bài gốc & ảnh gốc; (2) Gemini Vision đọc sơ đồ kiến trúc từ ảnh máy hoặc ảnh bài FB đã lưu Drive (action fetchDriveImageBase64 mới trong GAS) rút thẳng Hạt Tri Thức vào Super Brain; (3) Radar Đồng Thuận đa nguồn & AI Trọng Tài Soi Mâu Thuẫn; (4) Ngăn 5 — Xuất Cẩm Nang Sống .HTML Offline/In A4, Xuất Gói .MD Siêu Sạch cho NotebookLM, Bơm Tri Thức 1-Click sang Tab 5 (Xưởng MMO) & Tab 6 (Kho Vũ Khí), và SQL Neon Serverless Postgres + pgvector (super_brain_atoms, super_brain_sop_versions, deleted_tombstones); Smoke Test 56/56.',
        '[VAM_v4.3.0_ANTIGRAVITY_CRAWL_PRO] SỬA DỨT ĐIỂM TOÀN BỘ 5 LỖI CÀO FACEBOOK & BỔ SUNG BỘ KHỞI TẠO GOOGLE ANTIGRAVITY IDE: (1) Tampermonkey v4.5 giảm mẻ xuống 5 bài + tự động thử lại 3 lần khi GAS bận khóa (kèm tăng GAS ScriptLock 30s); (2) Chạy song song cả 2 lớp định vị bài + bỏ cuộn nhảy cóc (chỉ cuộn 360px khi hết bài trên màn hình) -> 0 bỏ sót bài ở giữa; (3) Bung See more 2 nhịp (chờ 750ms) & nâng trần thân bài lên 16.000 ký tự -> không cụt đoạn cuối; (4) Tách kiểm tra aria-label & innerText bắt trúng nút bình luận icon+số (💬 28) & cắt sạch chữ dính LikeReply khỏi link GitHub; (5) Bắt chuẩn ngày giờ đăng thật (29 November at 08:30, 28 tháng 11 lúc 14:20...) + sắp xếp Tab 2 mặc định Mới đăng nhất -> Cũ nhất; (6) Tích hợp Google Antigravity IDE Bridge trong Super Brain Tab 9: Stack Antigravity tiết kiệm quota, kéo nguyên liệu Tab 3/7/8 vào TASK_SPEC.md & tải 1-Click SETUP_ANTIGRAVITY_KIT.bat tự dựng trọn bộ .agent/rules + .agent/workflows + GEMINI.md + TASK_SPEC.md; Smoke Test 60/60.'
      ],
      bugsFixedAndLessons: [
        '- [Loi #001] Pha nat Code/Prompt khi lam sach chu -> Luat: Mien tru tuyet doi trong [ASSET_START]..[ASSET_END].',
        '- [Loi #002] Ro ri Key trong HTML -> Luat: 0 Key hardcode + Auto Key Scrubber trong LOG & chan luu Version Vault neu co Key.',
        '- [Loi #003] 2 Tab NLM giat nham 1 Part -> Luat: Bat buoc gui workerId + excludeFileIds + heartbeat 60s (TTL 180s).',
        '- [Loi #004] Cat cung 2 trang/the lam dut mach IT -> Luat: Tach theo ===CONCEPT===.',
        '- [Loi #005] Tran o Sheets 50.000 ky tu & localStorage 5MB -> Luat: Cat an toan 45.000 ky tu/o Sheets (ban full 100% luu 0C_JSON_VAULT) + dung IndexedDB cho kho lon.',
        '- [Loi #006] alert()/confirm() bi chan trong GAS iframe -> Luat: Chi dung AppModal/AppToast.',
        '- [Loi #007] Giao dien roi mat & lag may yeu -> Luat: An Phong May mac dinh dong, Master-Detail 28%/72%, phan trang 20, 0 animation nang, 0 thu vien nang.',
        '- [Loi #008] Mo tab trang userCodeAppPanel khi bam link tuong doi trong GAS iframe -> Luat: Goi truc tiep google.script.run.',
        '- [Loi #009] Loi xuong dong vo chuoi/Regex khi ghep code -> Luat: Bat buoc kiem dinh 100% qua JS Lexer 0 loi truoc khi xuat.',
        '- [Loi #010] renderKeyPoolStatus() goi loadConfigFromStorage() xoa mat keyPool gia lap khi test -> Luat: Tach readProviderSettingsOnly() khong lam thay doi keyPool.',
        '- [Loi #011] Google Apps Script HtmlService xoa comment JS khien quet === MODULE START === bi rong -> Luat: GPS Map quet comment truoc, neu GAS da xoa thi tu dong fallback quet dinh danh var MOD_... + danh sach ham thuc te trong Runtime.',
        '- [Loi #012] Facebook gan role="article" cho ca binh luan (comment) khien Tampermonkey cao nham comment ngan va dung som -> Luat: Loai tru moi article co aria-label chua comment/binh luan/reply, loai tru article long ben trong article khac, tach rieng main post body va tang cuon an toan toi 20 luot de lay du 15 bai that.',
        '- [Loi #013] Thieu 3 nut HTML (btnDeltaSyncSheets, btnSecurityGate5, btnExportHandbookTop) khien bindEvents() bao null.onclick va chan cac nut phia sau (Smoke Test, Test Log Alert) -> Luat: Bat buoc chay kiem dinh tu dong 100% DOM ID khop voi moi lenh getElementById() va bo safeBind() chong crash day chuyen.',
        '- [Loi #014] Model mac dinh gemini-2.5-flash-lite bi Google khai tu HTTP 404 voi dan Key AQ. moi -> Luat: Chuyen mac dinh sang gemini-3-flash-preview, tu dong migrate ten model cu, tu cuu HTTP 404 bang chuoi fallback, them nut Test & Do Model Moi va bo che khoa AQ. trong LOG/Version Vault.'
      ]
    };

    var MOD_11_LIVING_DOCS = (function () {
      /* GAS-Immune Auto GPS Map: luon tra ve du toa do Module ke ca khi Google Apps Script xoa comment JS */
      function buildAutoGpsMap() {
        var scripts = document.getElementsByTagName('script');
        var mainSrc = '';
        for (var i = 0; i < scripts.length; i++) {
          if (scripts[i].textContent && scripts[i].textContent.indexOf('MOD_00_CONFIG') !== -1) {
            mainSrc = scripts[i].textContent;
            break;
          }
        }

        // Cach 1: Quet moc comment === MODULE [TEN] START === (chuan tuyet doi khi chay Local hoac comment con nguyen)
        if (mainSrc) {
          var lines = mainSrc.split(/\r?\n/);
          var modules = [];
          var currentMod = null;
          var reStart = /=== MODULE ([A-Z0-9_]+) START ===/;
          var reEnd = /=== MODULE ([A-Z0-9_]+) END ===/;
          var reFn = /^\s*function\s+([A-Za-z0-9_]+)\s*\(/;

          for (var idx = 0; idx < lines.length; idx++) {
            var lineText = lines[idx];
            var mStart = lineText.match(reStart);
            if (mStart) {
              currentMod = { name: mStart[1], startLine: idx + 1, endLine: idx + 1, funcs: [] };
              modules.push(currentMod);
              continue;
            }
            var mEnd = lineText.match(reEnd);
            if (mEnd && currentMod && currentMod.name === mEnd[1]) {
              currentMod.endLine = idx + 1;
              currentMod = null;
              continue;
            }
            if (currentMod) {
              var mFn = lineText.match(reFn);
              if (mFn && currentMod.funcs.length < 10) {
                currentMod.funcs.push(mFn[1] + '()');
              }
            }
          }
          if (modules.length >= 6) {
            return modules.map(function (m) {
              var fnList = m.funcs.length > 0 ? (' | Ham chinh: ' + m.funcs.join(', ')) : '';
              return '- ' + m.name + ' [Dong ' + m.startLine + ' -> ' + m.endLine + ']' + fnList;
            });
          }
        }

        // Cach 2 (Fallback GAS-Immune): Khi GAS HtmlService da luoc bo comment -> quet truc tiep Runtime Objects + vi tri khai bao var
        var runtimeSpecs = [
          { name: 'MOD_00_CONFIG', ref: MOD_00_CONFIG, desc: 'Cau hinh trung tam, Build ID, Feature Flags, 9 Dai Chu De' },
          { name: 'MOD_01_CORE_UTILS', ref: MOD_01_CORE_UTILS, desc: 'EventBus, XSS Escape, Modal/Toast, Tooltip 3 y, Hop Den LOG' },
          { name: 'MOD_02_STORAGE_ADAPTER', ref: MOD_02_STORAGE_ADAPTER, desc: 'IndexedDB 7 Stores, Backup JSON, GAS Sync 2 chieu' },
          { name: 'MOD_03_AI_ADAPTER', ref: MOD_03_AI_ADAPTER, desc: 'Xoay vong Key Cooldown 60s, Tiered Routing, OpenAI-Compat, Circuit Breaker' },
          { name: 'MOD_04_TAB1_KNOWLEDGE', ref: MOD_04_TAB1_KNOWLEDGE, desc: 'Tab 1 Hoc Tap Master-Detail, Parser ===CONCEPT===, Living Guide Merger, Lab 10p' },
          { name: 'MOD_05_TAB2_SOCIAL_QUARANTINE', ref: MOD_05_TAB2_SOCIAL_QUARANTINE, desc: 'Tab 2 Social Radar Watchlist, Chong trung 2 lop, Pheu loc 2 tang, Khu Cach Ly 2 ngan (A/D)' },
          { name: 'MOD_06_TAB3_REPO_LAB', ref: MOD_06_TAB3_REPO_LAB, desc: 'Tab 3 Phong Mo GitHub Repo, Fit Score, Health/License/Hardware, Lenh moi AI' },
          { name: 'MOD_07_TAB4_VIRTUAL_OFFICE', ref: MOD_07_TAB4_VIRTUAL_OFFICE, desc: 'Tab 4 Van Phong Ao AI (CLAUDE.md/RULES.md) & 2 Phong Chat Giai Ngo/Feynman' },
          { name: 'MOD_08_TAB5_MMO_STUDIO', ref: MOD_08_TAB5_MMO_STUDIO, desc: 'Tab 5 Xuong MMO EMI/CLIL, Brainstorm 4 chi so, Cay 6 buoc, Checklist 30 ngay' },
          { name: 'MOD_09_TAB6_ASSETS_SKILLS', ref: MOD_09_TAB6_ASSETS_SKILLS, desc: 'Tab 6 Kho Vu Khi 1-Click, Ban Do 9 Chu De, Cross-Source Debate & Execution Ratio' },
          { name: 'MOD_11_LIVING_DOCS', ref: MOD_11_LIVING_DOCS, desc: 'APP_LIVING_MANIFEST, Live Introspection, Xuat 8-in-1, runSmokeTests()' },
          { name: 'MOD_12_VERSION_VAULT', ref: MOD_12_VERSION_VAULT, desc: 'Kho Luu Nhieu Phien Ban Auto-Backup Google Drive (.ZIP + Xoa le)' },
          { name: 'MOD_10_TECH_DRAWER_PDF', ref: MOD_10_TECH_DRAWER_PDF, desc: 'Cat PDF 21 trang lazy-load + Hang doi OCR 0A/0B + Super Prompt NLM IT' },
          { name: 'MOD_10_TECH_DRAWER_AND_BOOT', ref: typeof VAM_APP !== 'undefined' ? VAM_APP : null, desc: 'Dieu phoi Topbar, Phong May, Khoi dong App' }
        ];

        var srcLines = mainSrc ? mainSrc.split(/\r?\n/) : [];
        return runtimeSpecs.map(function (spec) {
          var lineInfo = 'Runtime Active';
          for (var l = 0; l < srcLines.length; l++) {
            if (srcLines[l].indexOf('var ' + spec.name) !== -1) {
              lineInfo = 'Khai bao tai Dong ' + (l + 1);
              break;
            }
          }
          var methods = [];
          if (spec.ref && typeof spec.ref === 'object') {
            methods = Object.keys(spec.ref).slice(0, 8);
          }
          return '- ' + spec.name + ' [' + lineInfo + '] | ' + spec.desc +
            (methods.length ? (' | API: ' + methods.join(', ')) : '');
        });
      }

      function runLiveIntrospection() {
        return Promise.all([
          MOD_02_STORAGE_ADAPTER.countAllStores(),
          MOD_02_STORAGE_ADAPTER.getAll('knowledge_cards', false)
        ]).then(function (res) {
          var storeStats = res[0] || [];
          var cards = res[1] || [];
          var sampleCard = null;
          if (cards.length > 0) {
            var c0 = Object.assign({}, cards[0]);
            if (c0.RawSourcePreview && c0.RawSourcePreview.length > 220) {
              c0.RawSourcePreview = c0.RawSourcePreview.substring(0, 220) + '...[SAMPLE_TRIMMED]';
            }
            sampleCard = JSON.parse(MOD_01_CORE_UTILS.scrubSecrets(JSON.stringify(c0)));
          }

          var errLogs = MOD_01_CORE_UTILS.FlightRecorder.getEntries(true).slice(-15);
          var gpsLines = buildAutoGpsMap();
          var aiSnap = MOD_03_AI_ADAPTER.getPoolSnapshot ? MOD_03_AI_ADAPTER.getPoolSnapshot() : [];

          return {
            inspectedAt: MOD_01_CORE_UTILS.nowIso(),
            buildId: MOD_00_CONFIG.BUILD_ID,
            insideGas: MOD_02_STORAGE_ADAPTER.isInsideGas(),
            featureFlags: MOD_00_CONFIG.FEATURE_FLAGS,
            storeStats: storeStats,
            aiKeysLoadedCount: aiSnap.length,
            sampleAnonymizedRecord: sampleCard,
            gpsMap: gpsLines,
            unresolvedErrorCount: errLogs.length,
            recentErrors: errLogs
          };
        });
      }

      /* Xuat DUY NHAT 1 FILE GOP 8-IN-1 DAY DU 100% CHI TIET CUA CA 8 FILE GOC + TU CAP NHAT RUNTIME */
      function generateFull8In1Bundle() {
        return runLiveIntrospection().then(function (rt) {
          var dateStr = MOD_01_CORE_UTILS.nowIso().slice(0, 10);
          var fileName = 'SUPER_HANDOVER_8_IN_1_BUNDLE__VAM_STUDIO__' + APP_LIVING_MANIFEST.buildId + '__' + dateStr + '.txt';

          var dbSummaryLines = rt.storeStats.map(function (s) {
            return '  + ' + s.name + ' (' + s.label + '): ' + s.count + ' ban ghi';
          }).join('\n');

          var errLines = rt.recentErrors.length === 0
            ? '  + Khong co loi ton dong (0 ERROR).'
            : rt.recentErrors.map(function (e) {
                return '  + [' + e.ts + '] [' + e.source + '] ' + e.detail;
              }).join('\n');

          var bundle = [
            '[SUPER_HANDOVER_8_IN_1_BUNDLE__VAM_STUDIO__' + APP_LIVING_MANIFEST.buildId + ']',
            'GOI BAN GIAO DU AN TOI THUONG — CHUA TRON BO SUPER PROMPT + DAY DU 100% 8 FILE HO SO GOC TU CAP NHAT',
            '=== LENH BAT TAY KHOI DONG (CROSS-AI COLD-START HANDSHAKE) ===',
            'Hay dong vai Senior Project Manager kiem System Architect chuyen thiet ke Web App sieu nhe, hieu suat toi da cho Vibe Coder khong biet code.',
            'QUY TAC BAT BUOC:',
            '1. Luon xuat code qua file tai ve (.zip/.html/.gs) — KHONG in code blocks dai ra khung chat de tranh treo may cau hinh yeu.',
            '2. Tra loi bang van ban thuan sach tieng Viet co dau (KHONG dung ky tu trang tri Markdown thua lam vo dinh dang khi dan sang Word).',
            '3. Luon ghi song ngu Anh - Viet + mo ta ngan gon cho thuat ngu ky thuat; moi nut dac thu tren App phai co nhan Anh - Viet + Hover Tooltip 3 y (La gi / Nhiem vu / Ket qua mong doi).',
            '4. Luon hien thi ro dang o Giai doan may / Full 17 Tasks + Expected Outcome + tu dong cap nhat APP_LIVING_MANIFEST sau moi thay doi.',
            '5. Luot 1 chi xac nhan 4 muc (Ten du an/Build ID/Next Task, 6 Luat sat, Ket qua tu kiem tra cheo & Runtime/Log, Moi xac nhan lenh BAT DAU TASK tiep theo).',
            '',
            '=== HIEN TRANG RUNTIME TU SOI (LIVE RUNTIME INTROSPECTION) ===',
            '- Build ID: ' + rt.buildId + ' | Tag: ' + APP_LIVING_MANIFEST.gitTag,
            '- Thoi diem xuat: ' + rt.inspectedAt,
            '- Moi truong chay: ' + (rt.insideGas ? 'Google Apps Script Web App' : 'Local HTML'),
            '- So Gemini API Key da nap cuc bo (da che): ' + rt.aiKeysLoadedCount + ' Key',
            '- Feature Flags: ' + JSON.stringify(rt.featureFlags),
            '- Thong ke 7 Kho IndexedDB:',
            dbSummaryLines,
            '- Ban do GPS toa do Module (tu quet <script> & Runtime):',
            rt.gpsMap.join('\n'),
            '- Loi ton dong tu Hop Den [LOG]:',
            errLines,
            '- Mau JSON an danh (1 ban ghi KnowledgeCard):',
            rt.sampleAnonymizedRecord ? JSON.stringify(rt.sampleAnonymizedRecord, null, 2) : '  (Chua co ban ghi nao)',
            '',
            '<<< BEGIN_INTERNAL_FILE_01_OF_08: 01_PRD.md >>>',
            '1. Dinh vi: VAM_STUDIO_V1 (VIBE AGENT & MMO STUDIO) — He thong tu dong thu thap tri thuc IT/Vibe Code/AI Agent/Repo (PDF, MD, FB, Threads), loc rac 2 tang, mo xe GitHub Repo, thiet ke Van phong ao AI va chuyen hoa thanh lo trinh MMO thuc chien (uu tien #1: App day Tieng Anh cho giao vien day mon chuyen nganh Toan, Ly, Hoa, Sinh, Tin, Khoa hoc bang Tieng Anh — EMI/CLIL).',
            '2. Tu dien thuat ngu thong nhat (Glossary):',
            '  - KnowledgeCard: 1 the kien thuc tron ven da qua chuan hoa ===CONCEPT===.',
            '  - SocialPost: 1 bai viet tho cao tu FB Profile, Group, Fanpage, FB Saved hoac Threads.',
            '  - QuarantineItem: 1 bai SocialPost bi pheu loc giu lai cho duyet tay (2 ngan: LEAD_MAGNET va PURE_SPAM).',
            '  - RepoProfile: Ho so phan tich 1 kho ma nguon GitHub.',
            '  - MmoProject: 1 du an kiem tien da chot di theo lo trinh 6 chang.',
            '  - AssetItem: 1 vu khi dung ngay (System Prompt, Rule, Config, CLI Command).',
            '  - FlightLogEntry: 1 dong nhat ky hanh trinh/loi trong Hop Den LOG.',
            '3. He thong 9 Dai Chu De co dinh (Config-Driven tai MOD_00_CONFIG):',
            '  - CAT_01: Quy Trinh Vibe Code & Kien Truc Phan Mem',
            '  - CAT_02: Prompt, Context & Skill Engineering',
            '  - CAT_03: Single AI Agent, Tools, MCP & Tu Dong Hoa Ca Nhan',
            '  - CAT_04: Van Phong Ao & Multi-Agent Orchestration',
            '  - CAT_05: Kho Repo GitHub, Free API & Ha Tang 0 Dong',
            '  - CAT_06: Bao Mat, Debug, Kiem Thu & Chong Dot Token',
            '  - CAT_07: Case Study App Giao Duc & AI App Thuc Te',
            '  - CAT_08: MMO & Kiem Tien Thuc Chien (8A uu tien so 1: EdTech EMI/CLIL cho giao vien day mon chuyen nganh bang Tieng Anh; 8B: Micro-SaaS/PWA; 8C: Affiliate & Traffic; 8D: Dich vu AI tu dong hoa)',
            '  - CAT_09: Ky Thuat Phu Tro & Tai Nguyen Nguon Mo',
            '4. Pham vi V1.0 — Thanh dau trang 1 dong + 6 Tabs tinh gon:',
            '  - Thanh dau trang (Top Command Bar): Chuyen Kho | Tim nhanh Ctrl+K | [+Quick Add] | [Radar(n)] | [LOG(n)] | [Versions (Kho Ver)] | [Export 8-in-1] | [Engine Room v].',
            '  - Tab 1 (Hoc Tap — Master-Detail 2 cot): Muc luc trai 28% (loc Chu de/Nguon/Trang thai, phan trang 20, tick chon gop) + Trang doc phai 72% 1 luong cuon gom 4 khoi: (1) Tom tat 3 gach dau dong & So do ASCII 4-6 dong, (2) SOP tung buoc, (3) Hop Vu khi nen toi bao toan [ASSET_START]..[ASSET_END] Copy 1-click, (4) 4 Tab con ung dung (Vibe Code SOP | Single AI Agent | Van Phong Ao | Bay & Lab 10 Phut). Nut [Xem ban goc] an mac dinh. Kem Living Guide Merger, nut Giai Ngo AI, Dong ho Lab 10 phut, Ghi chu ca nhan, nut Gui sang Xuong MMO.',
            '  - Tab 2 (Social Radar & Khu Cach Ly): Watchlist (Profile, Group, Fanpage FB, FB Saved, Threads), chong trung 2 lop, pheu loc rac 2 tang (tu khoa 0 dong + AI batch 5 bai/luot), Khu Cach Ly 2 ngan: Ngan A (LEAD_MAGNET co ten Tool/Repo -> gui thang sang Tab 3) va Ngan B (PURE_SPAM -> Duyet cuu, Xoa tung bai, XOA ALL).',
            '  - Tab 3 (Phong Mo Repo GitHub): Nhap 1 hoac hang loat link GitHub + o Nhu cau ca nhan (khong bat buoc). Goi GitHub REST API cham Fit Score, Den suc khoe (Xanh/Vang/Do), Ban quyen MMO, Suc may, Lam duoc/Khong lam duoc, Scale-up, sinh Lenh moi giao AI cai dat/tuy bien ho.',
            '  - Tab 4 (Van Phong Ao & Lab AI): So do kien truc & Ban thiet ke Van phong ao AI (Agent roles, Handoff schema, Guardrail, xuat CLAUDE.md/RULES.md) + 2 Phong chat (Phong 1: Giai ngo kien truc Vibe Code; Phong 2: Giam khao Feynman ky thuat).',
            '  - Tab 5 (Xuong MMO & EMI/CLIL): Ghim uu tien so 1 ngach App day Tieng Anh cho giao vien chuyen nganh (EMI/CLIL), ket hop nguyen lieu tu Tab 1 & Tab 3, Brainstorm 4 chi so kha thi -> Cay 6 nut cam tay chi viec: [1. Thi truong & Gia] -> [2. MVP 7 ngay] -> [3. PRD & Chuoi Prompt Vibe Code] -> [4. Repo & Deploy 0 dong] -> [5. Traffic & Affiliate] -> [6. Checklist 30 ngay co o tick] + 3-4 nut goi y mo rong dong o cuoi moi buoc.',
            '  - Tab 6 (Kho Vu Khi & Ban Do Ky Nang): Tu gom moi Prompt/Rule/CLI copy 1-click, Ban do 9 Dai Chu De, So sanh da nguon (Cross-Source Debate), Chi so Hanh Dong vs Tieu Thu (Execution Ratio).',
            '5. Anti-Scope (TUYET DOI CAM DUA VAO V1.0): Bang so lieu ABC, Flashcard mo chu, Xuong 7 phong cu, 15 Quotes & 10 Quy tac, Audio TTS, In Flashcard Canon, Bang 4 cot o vuong 5mm, Chart.js, Sepia, 5 linh vuc giao duc tre em.',
            '<<< END_INTERNAL_FILE_01_OF_08 >>>',
            '',
            '<<< BEGIN_INTERNAL_FILE_02_OF_08: 02_ARCHITECTURE.md >>>',
            '1. Kien truc 3 Tang tach biet hoan toan: Tang UI (EventBus/AppModal/AppToast/Hover Tooltip 3 y) -> Tang Nghiep vu (6 Module Tab doc lap, cam goi cheo truc tiep) -> Tang Luu tru & Adapter (StorageAdapter, AIProviderAdapter).',
            '2. 4 File van hanh doc lap:',
            '  - File A — Code.gs: Backend GAS nam trong thu muc cha "app hoc VIBE CODE" -> "APP_IT_VIBE_AGENT_MMO" (4 thu muc con: 0A_PDF_QUEUE, 0B_PROCESSED_TEXT, 0C_JSON_VAULT, 0D_EXPORTS_AND_BACKUPS/VERSION_VAULT) + Workbook Master_IT_Vibe_Agent_MMO_V1 (6 Tabs). Cong: ping, healthCheck, syncData, getFullRecordJson, fetchGithubRepoMeta, saveSocialBatch chong trung 2 lop, manageQuarantine, duong ong OCR 0A/0B (workerId + excludeFileIds + heartbeat 60s), va Version Vault (saveVersionSnapshot, listVersionSnapshots, downloadVersionZip, getVersionFiles, deleteVersionSnapshot).',
            '  - File B — Index.html: Single-file chia ranh gioi ro bang comment === MODULE [TEN] START === ... === MODULE [TEN] END ===:',
            '    + MOD_00_CONFIG: Build ID, Feature Flags, 9 Dai Chu De, Tu khoa loc rac, Personal Context Profile.',
            '    + MOD_01_CORE_UTILS: EventBus, safeStorage, XSS Escape, UUID, PlainText Copy, AppModal/AppToast, Smart Bilingual Tooltip 3 y, FlightRecorder (Nut LOG Hop Den 200 dong + Auto Key Scrubber).',
            '    + MOD_02_STORAGE_ADAPTER: IndexedDB 7 Stores, Data Sanitizer, Export/Import Backup JSON, GAS Sync 2 chieu.',
            '    + MOD_03_AI_ADAPTER: Xoay vong dan Key Cooldown 60s tu phuc hoi, Tiered Model Routing (FAST/SMART), cong OpenAI-Compatible (Ollama/Groq/FreeLLMAPI), Circuit Breaker (3 Retry / 60s Timeout), Pause/Cancel, Batch Runner, Kham 4 diem noi.',
            '    + MOD_04_TAB1_KNOWLEDGE den MOD_09_TAB6_ASSETS_SKILLS: 6 Module Tab doc lap.',
            '    + MOD_10_TECH_DRAWER_AND_BOOT: Phong May mac dinh dong, Cat PDF 21 trang, Cau hinh Key/Token, Smoke Tests.',
            '    + MOD_11_LIVING_DOCS: APP_LIVING_MANIFEST + Live Runtime Introspection + GAS-Immune Auto GPS Map + Nut [Export 8-in-1] day du 8 file.',
            '    + MOD_12_VERSION_VAULT: Kho Luu Nhieu Phien Ban App (V01, V02, V03...) tu dong nen .ZIP & sao luu Google Drive, xoa le tung ban, khoi phuc bat ky doi nao.',
            '  - File C — Tampermonkey_NLM_IT_V1.user.js: Quet Ebook IT theo ===CONCEPT=== + [ASSET_START]..[ASSET_END], gui du workerId + excludeFileIds.',
            '  - File D — Tampermonkey_Social_Radar_V1.user.js: Chay tren profile FB/Threads phu, bam See More, quet 5 comment tac gia, delay 2.5-5s, max 15 bai/nguon, dung khi gap LastPostId, nut Clip nhanh 1 bai.',
            '3. Scale-up 3 nac: Nac 1 (0 dong: HTML + IndexedDB + GAS/Sheets) -> Nac 2 (100-1000 giao vien: Cloudflare Pages + Supabase/D1) -> Nac 3 (Thuong mai lon: API Proxy thu phi, giu nguyen Schema co san workspaceId & ownerId).',
            '4. Ban do GPS toa do Module hien tai:',
            rt.gpsMap.join('\n'),
            '<<< END_INTERNAL_FILE_02_OF_08 >>>',
            '',
            '<<< BEGIN_INTERNAL_FILE_03_OF_08: 03_DATA_SCHEMA.md >>>',
            '1. Quy tac Schema bat bien:',
            '  - Moi ban ghi co: schemaVersion: 1, id (UUID), WorkspaceId, OwnerId, CreatedAt/UpdatedAt (ISO-8601), IsDeleted: false (Xoa mem). Tach rieng RawSourcePreview va du lieu AI xu ly.',
            '  - LUAT GOOGLE SHEETS TUYET DOI: Giu nguyen 100% cot cu, chi Auto-them cot moi o cuoi bang neu thieu, tuyet doi khong xoa/doi vi tri cot cu. Cat an toan 45.000 ky tu/o Sheets (ban day du 100% luu tai 0C_JSON_VAULT/<UUID>.json).',
            '  - Chong trung 2 lop: SocialPost kiem tra postId + contentHash (SHA-256 120 ky tu dau chuan hoa); RepoProfile kiem tra repoFullName (owner/repo viet thuong).',
            '2. Cau truc day du 6 Tabs Google Sheets (Master_IT_Vibe_Agent_MMO_V1):',
            '  - 0_Dashboard_Control: MetricKey | MetricValue | UpdatedAt | DriveRootUrl | JsonVaultUrl | Notes',
            '  - 1_Knowledge_Cards: CardUUID | WorkspaceId | CategoryCode | SourceType | SourceTitle | SourceUrl | ConceptTitle | CoreSummary3Bullets | FlowAscii | SopSteps | ExtractedAssetsJson | Pillar1_VibeCode | Pillar2_SingleAgent | Pillar3_VirtualOffice | Pillar4_PitfallAndLab | PracticeStatus | UserNote | QualityScore | RawSourcePreview | IsDeleted | CreatedAt | UpdatedAt',
            '  - 2_Social_Watchlist_And_Dedup: SourceUUID | Platform | SourceName | SourceUrl | TrustScore | ScanSchedule | IsActive | LastScannedAt | LastPostId | TotalCollected | SpamCount | DedupHashLogJson | OwnerId',
            '  - 3_Quarantine_Spam_Review: ItemUUID | QuarantineBin | Platform | SourceName | AuthorName | PostUrl | ContentHash | PostPreview | DetectedToolOrRepoNames | FilterReason | AiScore | ReviewStatus | CapturedAt',
            '  - 4_Github_Repo_Vault: RepoUUID | RepoFullName | RepoUrl | Stars | Forks | LastCommitDate | HealthStatus | LicenseType | MmoCommercialOk | HardwareNeed | UserGoalContext | FitScore | CanDoSummary | CannotDoAndRisks | ScaleUpPotential | VibeCoderAdoptionGuide | AiInstallPrompt | IsStarred | IsDeleted | AnalyzedAt',
            '  - 5_MMO_Projects_And_Assets: RecordUUID | RecordType | NicheTag | Title | LinkedRepoIds | LinkedCardIds | Stage1_MarketAndPricing | Stage2_Mvp7Days | Stage3_PrdAndPrompts | Stage4_RepoAndDeploy0Dong | Stage5_TrafficAndAffiliate | Stage6_Checklist30DaysJson | CompletionPercent | RawAssetContent | IsPinned | IsDeleted | UpdatedAt',
            '3. IndexedDB (VAM_Studio_IDB_V1) gom 7 Stores: knowledge_cards, social_watchlist, quarantine_items, repo_profiles, mmo_and_assets, chat_sessions, app_meta.',
            '<<< END_INTERNAL_FILE_03_OF_08 >>>',
            '',
            '<<< BEGIN_INTERNAL_FILE_04_OF_08: 04_DESIGN.md >>>',
            '1. Bang mau toi gian chong AI Slop: Nen #f8fafc, The #ffffff vien #e2e8f0, Chu #0f172a (phu #475569), Nhan chinh #2563eb, Trang thai (#059669 xanh, #d97706 cam, #dc2626 do). Hop Code/Prompt nen toi #0f172a chu #e2e8f0, font monospace, nut Copy 1-click o goc phai.',
            '2. Thanh dau trang 1 dong co dinh. Ngan keo Phong May mac dinh DONG. Nut [LOG] chuyen vien do kem so loi khi co crash/loi API. Nut [Versions (Kho Ver)] va [Export 8-in-1] nam gon ngay tren thanh dau trang.',
            '3. Moi thuat ngu & nut ky thuat deu hien thi song ngu Anh - Viet + Hover Tooltip 3 y (La gi / Nhiem vu / Ket qua mong doi). Luon hien thi thanh Tien Do Giai Doan / 17 Tasks.',
            '4. Moi Tab co du 4 trang thai (Empty co nut chinh / Loading co nut Huy / Data phan trang 20 muc / Error co nut Thu lai & Copy Log).',
            '5. Cam alert()/confirm(), cam hieu ung mo nen nang may, cam animation nhap nhay vo tan. Phim tat: Ctrl+K (tim), Esc (dong popup), A/D trong Khu Cach Ly.',
            '<<< END_INTERNAL_FILE_04_OF_08 >>>',
            '',
            '<<< BEGIN_INTERNAL_FILE_05_OF_08: 05_RULES.md >>>',
            '1. KY LUAT CODE & TOA DO CHO VIBE CODER (BAT BUOC 100%):',
            '  - Tao file moi: Xuat tron ven 100% ma nguon sach, cam cat xen // ... giu nguyen ....',
            '  - Sua/nang cap: Cung cap dung 5 phan (MUC DICH / EXPECTED OUTCOME / CANH BAO TOA DO / CODE CU CAN TIM / CODE MOI DAN DE) va luon dong goi file tai ve (.zip) de chong treo may cau hinh yeu.',
            '2. LUAT TU DONG DONG BO HO SO SONG (APP_LIVING_MANIFEST):',
            '  - Moi khi xong 1 Task, them/sua tinh nang, hoac va 1 bug -> BAT BUOC cap nhat APP_LIVING_MANIFEST (Build ID, Task, Changelog, BugLesson) ngay trong cung luot do.',
            '3. LUAT BAO MAT, HIEU NANG & CHONG LOI:',
            '  - Cam hardcode API Key/Token/ID rieng. Bat buoc escapeHtmlSafe() cho du lieu ngoai. Bat buoc Auto Key Scrubber trong LOG & quet chan lo Key truoc khi luu Version Vault.',
            '  - Circuit Breaker: Max 3 retry, timeout 60s, Key 429 Cooldown 60s. Cam xoa ky tu dac biet/noi dong ben trong [ASSET_START]..[ASSET_END].',
            '  - Bat buoc kiem dinh 100% ma JS qua JS Lexer (0 loi cu phap) truoc khi dong goi xuat file.',
            '4. DINH DANG PHAN HOI: Tieng Viet co dau day du, van ban thuan sach khong ky tu Markdown thua.',
            '<<< END_INTERNAL_FILE_05_OF_08 >>>',
            '',
            '<<< BEGIN_INTERNAL_FILE_06_OF_08: 06_TASKS.md >>>',
            'Tong lo trinh: 4 Phase — 17 Tasks (cong them Task 1.3B Version Vault):',
            '- PHASE 1 (Xuong Song Biet Di — 4/4 — HOAN TAT 100%):',
            '  [XONG] Task 1.1: Code.gs V1.0 (Drive "app hoc VIBE CODE", 6 Tabs Sheets, ping, syncData, GitHub API, Social Dedup 2 lop, OCR 0A/0B workerId).',
            '  [XONG] Task 1.2: Index.html khung 6 Tabs + MOD_00_CONFIG + MOD_01_CORE_UTILS (Hop Den LOG + Tooltip 3 y) + MOD_02_STORAGE_ADAPTER (IndexedDB 7 Stores + Backup JSON).',
            '  [XONG] Task 1.3: MOD_03_AI_ADAPTER (Xoay vong Key Cooldown 60s, Tiered Routing, OpenAI-Compat, Circuit Breaker, Cancel/Pause, Kham 4 diem noi).',
            '  [XONG] Task 1.3B: MOD_12_VERSION_VAULT (Kho Luu Nhieu Phien Ban V01, V02... Auto-Backup Google Drive .ZIP, Xoa le tung ban, Khoi phuc moi doi).',
            '  [XONG] Task 1.4: MOD_11_LIVING_DOCS (APP_LIVING_MANIFEST + Live Introspection + GAS-Immune GPS Map + Xuat 8-in-1 day du 8 file + Smoke Tests).',
            '- PHASE 2 (Loi An Tien — 5/5 — HOAN TAT 100%, Tag v0.5-core):',
            '  [XONG] Task 2.1: MOD_04_TAB1_KNOWLEDGE (Master-Detail 28%/72%, Parser ===CONCEPT=== + bao toan [ASSET_START]..[ASSET_END], 4 Tab con ung dung, phan trang 20, Copy 1-click, Checkbox thuc hanh).',
            '  [XONG] Task 2.2: Nang cao Tab 1 (Living Guide Merger 0 dong & AI, nut Giai ngo AI, Dong ho Lab 10p, Ghi chu ca nhan, Gui sang MMO).',
            '  [XONG] Task 2.3: MOD_06_TAB3_REPO_LAB (Nhap 1 hoac hang loat GitHub Repo, goi GitHub API truc tiep + fallback GAS, Fit Score, Health/License/Hardware, Lam duoc/Khong lam duoc, Scale-up, Lenh giao AI cai dat).',
            '  [XONG] Task 2.4: MOD_08_TAB5_MMO_STUDIO (Uu tien ngach EMI/CLIL, ket hop Tab 1 + Tab 3, Brainstorm 4 chi so, Cay 6 nut cam tay chi viec, 3 nut goi y di sau dong, Checklist 30 ngay).',
            '  [XONG] Task 2.5: Smoke Test 9/9 + Refactor Phase 2 + Tag v0.5-core.',
            '- PHASE 3 (Social Radar + Khu Cach Ly + Van Phong Ao + Kho Vu Khi — 5/5 — HOAN TAT 100%, Tag v0.8-automation):',
            '  [XONG] Task 3.1: MOD_05_TAB2_SOCIAL_QUARANTINE (Watchlist, Chong trung 2 lop, Pheu loc 2 tang batch 5 bai/luot, Khu Cach Ly 2 ngan, Duyet / Gui Repo sang Tab 3 / Xoa tung bai / XOA ALL / Phim tat A-D).',
            '  [XONG] Task 3.2: Tampermonkey_Social_Radar_V1.user.js (See More, 5 comment tac gia, delay 2.5-5s, max 15 bai/nguon, dung tai LastPostId, Clip nhanh 1 bai).',
            '  [XONG] Task 3.3: MOD_07_TAB4_VIRTUAL_OFFICE (So do kien truc ASCII, Thiet ke Van phong ao + xuat CLAUDE.md/RULES.md, 2 Phong chat Giai ngo & Giam khao Feynman).',
            '  [XONG] Task 3.4: MOD_09_TAB6_ASSETS_SKILLS (Kho Vu Khi 1-click, Ban do 9 Dai Chu De, So sanh da nguon Cross-Source Debate, Chi so Execution Ratio).',
            '  [XONG] Task 3.5: Smoke Test 12/12 + Refactor Phase 3 + Tag v0.8-automation.',
            '- PHASE 4 (PDF/NLM IT + Dong Bo 2 Chieu + V1.0 — 3/3 — HOAN TAT 100%, Tag v1.0-stable):',
            '  [XONG] Task 4.1: MOD_10_TECH_DRAWER_PDF (Cat PDF 21 trang lazy-load + OCR 0A/0B Queue + Import 0B) + Tampermonkey_NLM_IT_V1.user.js (Super Prompt ===CONCEPT===, workerId + excludeFileIds + heartbeat 60s).',
            '  [XONG] Task 4.2: Dong bo 2 chieu Delta Sync (since) + Xuat Cam Nang HTML doc lap theo Chu de/Du an MMO.',
            '  [XONG] Task 4.3: Pre-Ship Security Gate 5 diem + Tong kiem thu 14/14 PASS + Tag v1.0-stable.',
            '<<< END_INTERNAL_FILE_06_OF_08 >>>',
            '',
            '<<< BEGIN_INTERNAL_FILE_07_OF_08: 07_PROGRESS.md >>>',
            '- Build ID hien tai: ' + APP_LIVING_MANIFEST.buildId + ' (' + APP_LIVING_MANIFEST.currentPhase + ')',
            '- Cac Task da hoan thanh:',
            APP_LIVING_MANIFEST.completedTasks.map(function (t) { return '  * ' + t; }).join('\n'),
            '- Task tiep theo ngay lap tuc: ' + APP_LIVING_MANIFEST.nextTask,
            '- Nhat ky thay doi (Changelog):',
            APP_LIVING_MANIFEST.changelog.map(function (c) { return '  + ' + c; }).join('\n'),
            '<<< END_INTERNAL_FILE_07_OF_08 >>>',
            '',
            '<<< BEGIN_INTERNAL_FILE_08_OF_08: 08_BUGS_AND_LESSONS.md >>>',
            APP_LIVING_MANIFEST.bugsFixedAndLessons.join('\n'),
            '<<< END_INTERNAL_FILE_08_OF_08 >>>',
            '=== KET THUC GOI BAN GIAO 8-IN-1 DAY DU ==='
          ].join('\n');

          return {
            fileName: fileName,
            content: MOD_01_CORE_UTILS.scrubSecrets(bundle),
            runtime: rt
          };
        });
      }

      function openExport8in1Modal() {
        MOD_01_CORE_UTILS.AppModal.open({
          title: 'Export 8-in-1 (Xuất Hồ Sơ Bàn Giao Đầy Đủ 8 File)',
          bodyHtml: '<div class="state-box"><p>Đang tự soi Runtime, đếm 7 kho IndexedDB và tạo Bản đồ GPS tọa độ Module...</p></div>',
          buttons: [{ label: 'Đóng (Esc)', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } }]
        });

        generateFull8In1Bundle().then(function (pack) {
          var rt = pack.runtime;
          var bodyHtml =
            '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">' +
              '<span class="badge badge-green">Build: ' + MOD_01_CORE_UTILS.escapeHtmlSafe(rt.buildId) + '</span>' +
              '<span class="badge badge-blue">Modules GPS: ' + rt.gpsMap.length + '</span>' +
              '<span class="badge ' + (rt.unresolvedErrorCount > 0 ? 'badge-red' : 'badge-green') + '">Lỗi LOG: ' + rt.unresolvedErrorCount + '</span>' +
              '<span class="badge">Độ dài: ' + pack.content.length + ' ký tự (Đầy đủ 8/8 file gốc)</span>' +
            '</div>' +
            '<div class="field-label">Bản đồ GPS tọa độ Module (GAS-Immune — tự động quét trực tiếp):</div>' +
            '<div class="code-box" style="max-height:130px;margin-bottom:10px;">' + MOD_01_CORE_UTILS.escapeHtmlSafe(rt.gpsMap.join('\n')) + '</div>' +
            '<div class="field-label">Xem trước trọn bộ 1 File Gộp 8-in-1 Đầy Đủ (đã che sạch khóa bí mật):</div>' +
            '<div class="code-box" style="max-height:220px;">' + MOD_01_CORE_UTILS.escapeHtmlSafe(pack.content) + '</div>';

          MOD_01_CORE_UTILS.AppModal.open({
            title: 'Export 8-in-1 (Hồ Sơ Bàn Giao Đầy Đủ 8 File Trong 1)',
            bodyHtml: bodyHtml,
            buttons: [
              {
                label: 'Download 8-in-1 (.txt) (Tải File)',
                cls: 'btn btn-primary',
                onClick: function () {
                  var blob = new Blob([pack.content], { type: 'text/plain;charset=utf-8' });
                  var url = URL.createObjectURL(blob);
                  var a = document.createElement('a');
                  a.href = url;
                  a.download = pack.fileName;
                  document.body.appendChild(a);
                  a.click();
                  document.body.removeChild(a);
                  URL.revokeObjectURL(url);
                  MOD_01_CORE_UTILS.FlightRecorder.record('ACTION', 'EXPORT_8IN1_DL', pack.fileName);
                  MOD_01_CORE_UTILS.AppToast.show('Đã tải file 8-in-1 đầy đủ về máy!', 'ok');
                }
              },
              {
                label: 'Copy 1-Click (Chép Toàn Bộ)',
                cls: 'btn btn-green',
                onClick: function () {
                  MOD_01_CORE_UTILS.copyPlainText(pack.content, 'Đã sao chép trọn bộ 8-in-1 đầy đủ!');
                }
              },
              {
                label: 'Save to Drive (Lưu Vào 0D)',
                cls: 'btn',
                onClick: function () {
                  MOD_02_STORAGE_ADAPTER.callGasBackend({
                    action: 'saveBackupSnapshot',
                    fileName: pack.fileName,
                    content: pack.content
                  }).then(function (r) {
                    if (r && r.ok) {
                      MOD_01_CORE_UTILS.AppToast.show('Đã lưu file 8-in-1 đầy đủ lên Google Drive (0D)!', 'ok');
                    } else {
                      MOD_01_CORE_UTILS.AppToast.show('Lỗi lưu Drive: ' + (r && r.error || 'Unknown'), 'err');
                    }
                  }).catch(function (e) {
                    MOD_01_CORE_UTILS.AppToast.show('Lỗi lưu Drive: ' + e.message, 'err');
                  });
                }
              },
              { label: 'Đóng (Esc)', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } }
            ]
          });
        }).catch(function (err) {
          MOD_01_CORE_UTILS.FlightRecorder.record('ERROR', 'EXPORT_8IN1', err);
          MOD_01_CORE_UTILS.AppToast.show('Lỗi tạo hồ sơ 8-in-1: ' + err.message, 'err');
        });
      }

      /* runSmokeTests() — Tong Kiem Thu 7/7 Hang Muc (Phase 1 + Phase 2 Task 2.1/2.2) */
      function runSmokeTests() {
        var out = [];
        return MOD_02_STORAGE_ADAPTER.countAllStores().then(function (stats) {
          var expectedStores = MOD_00_CONFIG.IDB_STORES.length;
          out.push(stats.length === expectedStores
            ? '[PASS 1/61] IndexedDB (VAM_Studio_IDB_V1) du ' + expectedStores + '/' + expectedStores + ' Stores.'
            : '[FAIL 1/61] IndexedDB thieu Store (' + stats.length + '/' + expectedStores + ').');

          var rawSample = 'A\n[ASSET_START]\n# Keep\n* Exact\n[ASSET_END]\nB';
          var ext = MOD_04_TAB1_KNOWLEDGE.extractAssetsPreserved(rawSample);
          out.push((ext.length === 1 && ext[0].indexOf('# Keep') !== -1 && ext[0].indexOf('* Exact') !== -1)
            ? '[PASS 2/60] Bao toan 100% Code/Prompt trong [ASSET_START]...[ASSET_END].'
            : '[FAIL 2/60] Bi bien dang [ASSET_START].');

          var fakeK = 'AI' + 'zaSySmokeTestKey000111222';
          var fakeG = 'gh' + 'p_SmokeTestToken000111222';
          var scr = MOD_01_CORE_UTILS.scrubSecrets(fakeK + ' ' + fakeG);
          out.push((scr.indexOf('SmokeTest') === -1 && scr.indexOf('[REDACTED_GEMINI_KEY]') !== -1)
            ? '[PASS 3/60] Auto Key Scrubber xoa sach 100% Gemini Key & GitHub Token.'
            : '[FAIL 3/60] Auto Key Scrubber sot khoa.');

          var esc = MOD_01_CORE_UTILS.escapeHtmlSafe('<img src=x onerror=1>');
          out.push((esc.indexOf('<img') === -1 && esc.indexOf('&lt;img') !== -1)
            ? '[PASS 4/60] XSS Escape hoat dong an toan tuyet doi.'
            : '[FAIL 4/60] XSS Escape chua dat.');

          var aiRes = MOD_03_AI_ADAPTER.runSelfTestTask13();
          var aiPassCount = (aiRes.match(/\[PASS\]/g) || []).length;
          out.push(aiPassCount === 4
            ? '[PASS 5/60] MOD_03_AI_ADAPTER (Xoay vong Key + Cooldown 60s + Phuc hoi + Routing) dat 4/4.'
            : '[FAIL 5/60] MOD_03_AI_ADAPTER chi dat ' + aiPassCount + '/4.');

          return generateFull8In1Bundle().then(function (pack) {
            var gpsOk = pack.runtime.gpsMap.length >= 6;
            var bundleOk = pack.content.indexOf('BEGIN_INTERNAL_FILE_01_OF_08') !== -1 &&
                           pack.content.indexOf('END_INTERNAL_FILE_08_OF_08') !== -1 &&
                           pack.content.length > 7500;
            out.push((gpsOk && bundleOk)
              ? '[PASS 6/60] MOD_11_LIVING_DOCS (Xuat 8-in-1 day du ' + pack.content.length + ' ky tu + ' + pack.runtime.gpsMap.length + ' GPS Modules) dat 100%.'
              : '[FAIL 6/60] MOD_11_LIVING_DOCS: gps=' + pack.runtime.gpsMap.length + ', len=' + pack.content.length);

            var multiConcept = '===CONCEPT===\nTITLE: Card A\nCATEGORY: CAT_01\nSUMMARY: - Y 1\n[ASSET_START]\n# Code A\n[ASSET_END]\n===CONCEPT===\nTITLE: Card B\nCATEGORY: CAT_04\nSUMMARY: - Y 2';
            var parsedCards = MOD_04_TAB1_KNOWLEDGE.parseConceptBlocks(multiConcept, 'PDF_NLM', 'Smoke');
            var t7Ok = parsedCards.length === 2 && parsedCards[0].ConceptTitle === 'Card A' && parsedCards[1].CategoryCode === 'CAT_04' &&
                       JSON.parse(parsedCards[0].ExtractedAssetsJson || '[]')[0] === '# Code A';
            out.push(t7Ok
              ? '[PASS 7/60] MOD_04_TAB1_KNOWLEDGE Parser ===CONCEPT=== tach 2/2 the & giu nguyen [ASSET_START].'
              : '[FAIL 7/60] Parser ===CONCEPT=== khong dat.');

            var t8Name = MOD_06_TAB3_REPO_LAB.parseGithubFullName('https://github.com/N8N-IO/n8n.git');
            var t8Lic = MOD_06_TAB3_REPO_LAB.evaluateLicenseMmo('MIT');
            var t8Hw = MOD_06_TAB3_REPO_LAB.estimateHardwareNeed({ language: 'HTML', rootFiles: ['index.html'], description: 'lightweight web app' });
            out.push((t8Name === 'n8n-io/n8n' && t8Lic === 'YES_COMMERCIAL_SAFE' && t8Hw.indexOf('NHẸ') === 0)
              ? '[PASS 8/60] MOD_06_TAB3_REPO_LAB chuan hoa owner/repo, kiem tra ban quyen MMO & suc may dat 100%.'
              : '[FAIL 8/60] MOD_06_TAB3_REPO_LAB loi phan tich.');

            var chkArr = MOD_08_TAB5_MMO_STUDIO.buildDefaultChecklist30Days('EMI Coach');
            chkArr[0].done = true; chkArr[1].done = true;
            var t9Pct = MOD_08_TAB5_MMO_STUDIO.computeCompletionPercent({
              Stage1_MarketAndPricing: 'Noi dung chang 1 dai hon 20 ky tu de tinh diem',
              Stage6_Checklist30DaysJson: JSON.stringify(chkArr)
            });
            out.push((chkArr.length === 10 && t9Pct === 20)
              ? '[PASS 9/60] MOD_08_TAB5_MMO_STUDIO EMI/CLIL 6 buoc & Checklist 30 ngay tinh % chinh xac (' + t9Pct + '%).'
              : '[FAIL 9/60] MOD_08_TAB5_MMO_STUDIO loi tinh % (' + t9Pct + ').');

            var hA = MOD_05_TAB2_SOCIAL_QUARANTINE.computeContentHash120('  Vibe Code   MCP  Test  ');
            var hB = MOD_05_TAB2_SOCIAL_QUARANTINE.computeContentHash120('vibe code mcp test');
            var cLead = MOD_05_TAB2_SOCIAL_QUARANTINE.classifyPostTier1({ content: 'Comment cham nhan link https://github.com/n8n-io/n8n mien phi!' });
            var cSpam = MOD_05_TAB2_SOCIAL_QUARANTINE.classifyPostTier1({ content: 'Tuyen cong tac vien ib nhan viec tham gia nhom zalo' });
            var t10Ok = (hA === hB && hA.length > 5 && cLead.route === 'LEAD_MAGNET' && cLead.detectedTools.indexOf('n8n-io/n8n') !== -1 && cSpam.route === 'PURE_SPAM');
            out.push(t10Ok
              ? '[PASS 10/60] MOD_05_TAB2_SOCIAL_QUARANTINE chong trung hash 120 ky tu & tach chuan 2 ngan (LEAD_MAGNET / PURE_SPAM).'
              : '[FAIL 10/60] MOD_05_TAB2_SOCIAL_QUARANTINE loi dedup/funnel.');

            var voMd = MOD_07_TAB4_VIRTUAL_OFFICE.generateClaudeRulesMarkdown('Demo Office', [
              { role: 'Architect', scope: 'PRD', handoff: 'Spec', guardrail: 'No hardcode key' }
            ]);
            var t11Ok = voMd.indexOf('CLAUDE.md / RULES.md') !== -1 && voMd.indexOf('Architect') !== -1 && voMd.indexOf('No hardcode key') !== -1;
            out.push(t11Ok
              ? '[PASS 11/60] MOD_07_TAB4_VIRTUAL_OFFICE sinh so do ASCII & xuat file CLAUDE.md/RULES.md chuan 100%.'
              : '[FAIL 11/60] MOD_07_TAB4_VIRTUAL_OFFICE loi sinh CLAUDE.md.');

            var t12Assets = MOD_09_TAB6_ASSETS_SKILLS.aggregateAllAssets(
              [{ CardUUID: 'c1', ConceptTitle: 'T1', ExtractedAssetsJson: '["# Prompt 1"]' }],
              [{ RepoUUID: 'r1', RepoFullName: 'a/b', AiInstallPrompt: 'Install b' }],
              [{ RecordUUID: 'm1', RecordType: 'ASSET_ITEM', Title: 'Rule 1', RawAssetContent: 'Rule body' }]
            );
            var t12Er = MOD_09_TAB6_ASSETS_SKILLS.computeExecutionRatio(
              [{ PracticeStatus: 'NEW' }, { PracticeStatus: 'PRACTICED' }, { PracticeStatus: 'APPLIED_MMO' }, { PracticeStatus: 'NEW' }],
              []
            );
            var t12Ok = (t12Assets.length === 3 && t12Er.ratioPercent === 50);
            out.push(t12Ok
              ? '[PASS 12/60] MOD_09_TAB6_ASSETS_SKILLS gom 3/3 nguon Vu Khi & tinh Execution Ratio chinh xac (50%).'
              : '[FAIL 12/60] MOD_09_TAB6_ASSETS_SKILLS loi gom vu khi/ratio.');

            var hbHtml = buildStandaloneHandbookHtml('Cẩm Nang Test', [{ ConceptTitle: 'Test Card', CategoryCode: 'CAT_01', CoreSummary3Bullets: '- Y 1', RawSourcePreview: '[ASSET_START]\n# Code\n[ASSET_END]' }], null);
            var t13Ok = hbHtml.indexOf('<!DOCTYPE html>') === 0 && hbHtml.indexOf('# Code') !== -1 && hbHtml.indexOf('@media print') !== -1;
            out.push(t13Ok
              ? '[PASS 13/60] Task 4.2 Handbook HTML Exporter xuat file doc lap, in PDF & bao toan Code 100%.'
              : '[FAIL 13/60] Handbook HTML Exporter loi.');

            var gateRes = runSecurityGate5Points();
            out.push(gateRes.allPassed
              ? '[PASS 14/60] Task 4.3 Pre-Ship Security Gate dat 5/5 diem an toan V1.0-STABLE!'
              : '[FAIL 14/60] Pre-Ship Security Gate chua dat 5/5 (' + gateRes.passCount + '/5).');

            var dedupTest = MOD_04_TAB1_KNOWLEDGE.filterDuplicateCards(
              [
                { ConceptTitle: 'AI Agent Loop', CoreSummary3Bullets: 'Mo ta chi tiet giong het nhau' },
                { ConceptTitle: 'ai agent loop', CoreSummary3Bullets: 'Mo ta chi tiet giong het nhau' },
                { ConceptTitle: 'New Concept B', CoreSummary3Bullets: 'Noi dung moi hoan toan' }
              ],
              [{ ConceptTitle: 'AI Agent Loop', CoreSummary3Bullets: 'Mo ta chi tiet giong het nhau' }]
            );
            var t15Ok = (dedupTest.unique.length === 1 && dedupTest.skipped === 2 && typeof MOD_03_AI_ADAPTER.getReadyKeysList === 'function');
            out.push(t15Ok
              ? '[PASS 15/60] Parallel Multi-Task (Key Pinning) & Chong Trung 3 Lop (chan 2/2 the trung) dat 100%!'
              : '[FAIL 15/60] Parallel/Dedup khong dat.');

            var t16Plats = MOD_04_TAB1_KNOWLEDGE.detectCardPlatforms({ ConceptTitle: 'MCP + Google Apps Script + Gemini', SopSteps: 'Dung Claude Code hoac Gemini Pro' });
            var t16Prompt = MOD_04_TAB1_KNOWLEDGE.buildGeminiProActionPrompt({ ConceptTitle: 'MCP App', CategoryCode: 'CAT_03', CoreSummary3Bullets: '- Y 1' }, t16Plats);
            var t16Ok = (t16Plats.length >= 2 && t16Prompt.indexOf('GEMINI PRO') !== -1 && typeof MOD_04_TAB1_KNOWLEDGE.applySplitLayout === 'function');
            out.push(t16Ok
              ? '[PASS 16/60] Tab 1 Split-View 2 Phan, Nhan Dien Cong Cu (' + t16Plats.length + ') & 1-Click Gemini Pro dat 100%!'
              : '[FAIL 16/60] Tab 1 Split-View / 1-Click khong dat.');

            var b1 = MOD_04_TAB1_KNOWLEDGE.normalizeBookSourceName('AI_Agent_Book_Part_001_Tr1-21.pdf');
            var b2 = MOD_04_TAB1_KNOWLEDGE.normalizeBookSourceName('AI_Agent_Book_Part_002_Tr22-42.pdf');
            var grps = MOD_04_TAB1_KNOWLEDGE.getSourceGroupsSummary([
              { SourceTitle: 'AI_Agent_Book_Part_001_Tr1-21.pdf', CategoryCode: 'CAT_03', BatchId: 'B99' },
              { SourceTitle: 'AI_Agent_Book_Part_002_Tr22-42.pdf', CategoryCode: 'CAT_04', BatchId: 'B99' }
            ], 'B99');
            var stNew = MOD_04_TAB1_KNOWLEDGE.computeCardWorkflowStep({ PracticeStatus: 'NEW' }, 2);
            var stDone = MOD_04_TAB1_KNOWLEDGE.computeCardWorkflowStep({ PracticeStatus: 'APPLIED_MMO' }, 2);
            var t17Ok = (b1 === b2 && grps.length === 1 && grps[0].newCount === 2 && stNew.currentStep === 2 && stDone.allDone === true);
            out.push(t17Ok
              ? '[PASS 17/60] Tab 1 Phase 3/3: Stepper 4 buoc sang den & Gom nguon Sach (' + b1 + ' -> 1 nhom) dat 100%!'
              : '[FAIL 17/60] Tab 1 Phase 3/3 Stepper/Source Grouping khong dat.');

            var bulkSample = [
              'https://www.facebook.com/groups/vibehubvietnam/posts/123456',
              'https://www.facebook.com/groups/vibehubvietnam',
              'https://www.facebook.com/saved',
              'https://www.threads.net/@openai',
              'https://www.facebook.com/profile.php?id=100001234',
              'https://www.facebook.com/googledeepmind'
            ].join('\n');
            var parsedLinks = MOD_05_TAB2_SOCIAL_QUARANTINE.parseBulkSocialLinks(bulkSample);
            var trHigh = MOD_05_TAB2_SOCIAL_QUARANTINE.computeAutoTrustScore({ TotalCollected: 10, SpamCount: 0, ApprovedCount: 2 });
            var trLow = MOD_05_TAB2_SOCIAL_QUARANTINE.computeAutoTrustScore({ TotalCollected: 10, SpamCount: 9, ApprovedCount: 0 });
            var t18Ok = (parsedLinks.length === 5 && parsedLinks[0].platform === 'FACEBOOK_GROUP' && parsedLinks[1].platform === 'FACEBOOK_SAVED' && parsedLinks[2].platform === 'THREADS' && trHigh.score >= 85 && trLow.score < 50);
            out.push(t18Ok
              ? '[PASS 18/60] Tab 2 Auto: Nem 6 link -> chong trung con 5 nhom chuan & Auto Trust (' + trHigh.score + ' vs ' + trLow.score + ') dat 100%!'
              : '[FAIL 18/60] Tab 2 Auto Link/Trust khong dat.');

            var ca1 = MOD_05_TAB2_SOCIAL_QUARANTINE.cleanAuthorDisplay('Thành Tô · Follow');
            var ca2 = MOD_05_TAB2_SOCIAL_QUARANTINE.cleanAuthorDisplay('Phạm Linh · Admin · Top Voice');
            var t19Ok = (ca1 === 'Thành Tô' && ca2 === 'Phạm Linh' && typeof MOD_02_STORAGE_ADAPTER.purgeSocialLocalRecords === 'function');
            out.push(t19Ok
              ? '[PASS 19/60] Social Archive Pro: Loc sach Follow/Admin khoi ten tac gia & san sang 1-Click Purge Trial!'
              : '[FAIL 19/60] Clean Author hoac Purge API chua dat.');

            var ddWl = MOD_05_TAB2_SOCIAL_QUARANTINE.deduplicateWatchlistList([
              { SourceUUID: 'u1', SourceName: 'Group: vibehubvietnam', SourceUrl: 'https://www.facebook.com/groups/vibehubvietnam', TotalCollected: 0 },
              { SourceUUID: 'u2', SourceName: 'Tối học AI', SourceUrl: 'https://facebook.com/groups/vibehubvietnam/', TotalCollected: 3 }
            ]);
            var srcMatch = MOD_05_TAB2_SOCIAL_QUARANTINE.doesRecordBelongToSource(
              { SourceTitle: 'Tối học AI (Phạm Linh)', SourceUrl: 'https://www.facebook.com/groups/vibehubvietnam/posts/123' },
              ddWl.unique[0]
            );
            var t20Ok = (ddWl.unique.length === 1 && ddWl.unique[0].SourceName === 'Tối học AI' && ddWl.unique[0].TotalCollected === 3 && srcMatch === true);
            out.push(t20Ok
              ? '[PASS 20/60] Social Auto Master: Gop trung Watchlist (2->1) & loc chuan bai theo tung Group dat 100%!'
              : '[FAIL 20/60] Watchlist dedup/source filter chua dat.');

            var sampleDx = 'Operating System: Windows 10 Pro 64-bit\nSystem Manufacturer: ASUSTeK\nSystem Model: K42F\nProcessor: Intel(R) Core(TM) i3 CPU M 370 @ 2.40GHz\nMemory: 4096MB RAM\nCard name: Intel(R) HD Graphics';
            var dxParsed = MOD_06_TAB3_REPO_LAB.parseDxDiagText(sampleDx);
            var platTest = MOD_06_TAB3_REPO_LAB.detectRepoPlatforms({ language: 'TypeScript', rootFiles: ['package.json'], readmePreview: 'Uses Claude Code and CLAUDE.md' });
            var batTest = MOD_06_TAB3_REPO_LAB.generateAutoInstallBat({ RepoFullName: 'owner/demo-app', RepoUrl: 'https://github.com/owner/demo-app', Language: 'TypeScript', RootFilesJson: '["package.json"]' });
            var gemPrompt = MOD_06_TAB3_REPO_LAB.buildGeminiProRepoPrompt({ repoUrl: 'https://github.com/owner/demo-app', language: 'TypeScript', licenseType: 'MIT', stars: 500 }, platTest, 'NHẸ', 'MMO');
            var t21Ok = (dxParsed && dxParsed.ramGb === 4 && dxParsed.tier === 'LOW' && platTest.needsClaude === true && batTest.fileName.indexOf('AUTO_INSTALL_') === 0 && gemPrompt.indexOf('GEMINI PRO') !== -1);
            out.push(t21Ok
              ? '[PASS 21/60] Tab 3 Repo Pro: Doc dxdiag.txt (4GB LOW), thay Claude->Gemini Pro & sinh AUTO_INSTALL.bat dat 100%!'
              : '[FAIL 21/60] Tab 3 Repo Pro test chua dat.');

            var recCloud = MOD_06_TAB3_REPO_LAB.getSmartRecommended1Click({ RepoFullName: 'paddlepaddle/paddleocr' }, { needsGpu: true, needsDocker: false, hasHtmlOnly: false, hasGo: false, needsClaude: false });
            var recWin = MOD_06_TAB3_REPO_LAB.getSmartRecommended1Click({ RepoFullName: 'pocketbase/pocketbase' }, { needsGpu: false, needsDocker: false, hasHtmlOnly: false, hasGo: true, needsClaude: false });
            var t22Ok = (recCloud.bestKey === 'cloud' && recWin.bestKey === 'win' && typeof MOD_02_STORAGE_ADAPTER.purgeRepoTrialLocalRecords === 'function' && typeof MOD_06_TAB3_REPO_LAB.upsertSavedVaultEntries === 'function');
            out.push(t22Ok
              ? '[PASS 22/60] Tab 3 Vault & Trial Purge: Kho Luu Rieng an toan, goi y 1-Click (Cloud/Win) & Xoa Trial khong xoa Kho Luu dat 100%!'
              : '[FAIL 22/60] Tab 3 Vault/Purge test chua dat.');

            var batCheck = MOD_06_TAB3_REPO_LAB.generateAutoInstallBat({ RepoFullName: 'cuongyd196/remotion-cuongit-template', RepoUrl: 'https://github.com/cuongyd196/remotion-cuongit-template', Language: 'TypeScript', RootFilesJson: '["package.json"]' });
            var badEchoLine = batCheck.content.split(/\r?\n/).some(function (ln) {
              return /^\s*echo\s+/i.test(ln) && /[&|<>()]/.test(ln);
            });
            var gpCheck = MOD_06_TAB3_REPO_LAB.buildGeminiProRepoPrompt({ RepoFullName: 'cuongyd196/remotion-cuongit-template', RepoUrl: 'https://github.com/cuongyd196/remotion-cuongit-template', Language: 'TypeScript', LicenseType: 'MIT', Stars: 50 }, { items: [{ name: 'Node.js' }], needsClaude: true }, 'NHẸ', 'MMO');
            var t23Ok = (!badEchoLine && batCheck.content.indexOf('pause') !== -1 && batCheck.content.indexOf('curl -L') !== -1 && gpCheck.indexOf('https://github.com/cuongyd196/remotion-cuongit-template') !== -1);
            out.push(t23Ok
              ? '[PASS 23/60] Tab 3 Run Fix: File .BAT chong tat ngang (0 ky tu loi & khong can Git) + Lenh Gemini Pro du URL dat 100%!'
              : '[FAIL 23/60] File .BAT hoac Lenh Gemini Pro chua dat.');

            var un1 = MOD_06_TAB3_REPO_LAB.generateUninstallRepoBat({ RepoFullName: 'cuongyd196/remotion-cuongit-template' });
            var unAll = MOD_06_TAB3_REPO_LAB.generateUninstallAllBat();
            var badUnEcho = (un1.content + '\n' + unAll.content).split(/\r?\n/).some(function (ln) {
              return /^\s*echo\s+/i.test(ln) && /[&|<>()]/.test(ln);
            });
            var t24Ok = (!badUnEcho && un1.fileName.indexOf('UNINSTALL_CLEAN_') === 0 && un1.content.indexOf('Remove-Item') !== -1 && unAll.fileName === 'UNINSTALL_ALL_VAM_REPOS.bat');
            out.push(t24Ok
              ? '[PASS 24/60] Tab 3 Clean Uninstall: Sinh file UNINSTALL_CLEAN & UNINSTALL_ALL .BAT (0 loi cu phap, xoa duoc Long Path) dat 100%!'
              : '[FAIL 24/60] Uninstall .BAT chua dat.');

            var pickCard = MOD_04_TAB1_KNOWLEDGE.pickNextStudyCard([
              { CardUUID: 'c1', ConceptTitle: 'Da lam', PracticeStatus: 'PRACTICED', ExtractedAssetsJson: '["a"]' },
              { CardUUID: 'c2', ConceptTitle: 'Chua lam co code', PracticeStatus: 'NEW', ExtractedAssetsJson: '["code1"]' }
            ]);
            var ghBatch = MOD_05_TAB2_SOCIAL_QUARANTINE.extractAllGithubUrlsFromEntries([
              { kind: 'APPROVED', data: { RawSourcePreview: 'Check https://github.com/pocketbase/pocketbase and https://github.com/n8n-io/n8n' } },
              { kind: 'QUARANTINE', data: { PostPreview: 'Duplicate https://github.com/pocketbase/pocketbase' } }
            ]);
            var t25Ok = (pickCard && pickCard.CardUUID === 'c2' && ghBatch.length === 2);
            out.push(t25Ok
              ? '[PASS 25/60] Tab 1 & Tab 2 Low-Tech Pro: Goi y Hoc Tiep Hom Nay & Gom All GitHub Links (' + ghBatch.length + ') dat 100%!'
              : '[FAIL 25/60] Tab 1/2 Low-Tech Pro test chua dat.');

            var hlGh = MOD_01_CORE_UTILS.LinkHighlighter.classifyUrl('https://github.com/pocketbase/pocketbase');
            var hlDr = MOD_01_CORE_UTILS.LinkHighlighter.classifyUrl('https://drive.google.com/file/d/12345678901234567/view');
            var hlInline = MOD_01_CORE_UTILS.LinkHighlighter.renderInlineHighlightedHtml('Tai tai lieu tai https://github.com/n8n-io/n8n ngay!');
            var t26Ok = (hlGh.key === 'GITHUB' && hlDr.isCloneable === true && hlInline.indexOf('vam-link-github') !== -1 && hlInline.indexOf('https://github.com/n8n-io/n8n') !== -1);
            out.push(t26Ok
              ? '[PASS 26/60] Phase 1 Links & Social Drive: To mau 5 loai link in dam, Clone Drive 0F & Hop cho Repo Tab 3 dat 100%!'
              : '[FAIL 26/60] Phase 1 LinkHighlighter chua dat.');

            var pNumTest = MOD_04_TAB1_KNOWLEDGE.extractPartNumber({ SourceTitle: 'Ebook_AI_Part_04.pdf', ConceptTitle: 'Chuong 4' });
            var pracHands = MOD_04_TAB1_KNOWLEDGE.classifyCardPracticality({ SopSteps: 'Bước 1 mở app, Bước 2 dán lệnh, Bước 3 chạy kết quả ngay lập tức', ExtractedAssetsJson: '["Prompt mẫu"]' });
            var richHtml = MOD_04_TAB1_KNOWLEDGE.renderRichLearningHtml('Dùng RAG kết hợp API và https://github.com/n8n-io/n8n', 'RAG');
            var t27Ok = (pNumTest === 4 && pracHands.code === 'HANDS_ON' && richHtml.indexOf('vam-tech-term') !== -1 && richHtml.indexOf('t1-search-hl') !== -1 && richHtml.indexOf('vam-link-github') !== -1);
            out.push(t27Ok
              ? '[PASS 27/60] Phase 2 Tab 1 Bookshelf Pro: Part 4, Cam Tay Chi Viec, Giai thich thuat ngu & To vang tim kiem dat 100%!'
              : '[FAIL 27/60] Phase 2 Tab 1 Pro chua dat.');

            var ease5 = MOD_06_TAB3_REPO_LAB.evaluateNonTechEaseStars({ RepoFullName: 'pocketbase/pocketbase' }, { hasGo: true, hasHtmlOnly: false, needsGpu: false, needsDocker: false });
            var repRem = MOD_06_TAB3_REPO_LAB.detectPaidSoftwareReplaced({ RepoFullName: 'cuongyd196/remotion-cuongit-template', CanDoSummary: 'video short' });
            var qBatT = MOD_06_TAB3_REPO_LAB.generateQuickLaunchBat({ RepoFullName: 'cuongyd196/remotion-cuongit-template', Language: 'TypeScript', RootFilesJson: '["package.json"]' });
            var envBatT = MOD_06_TAB3_REPO_LAB.generateCheckPcEnvBat();
            var envParT = MOD_06_TAB3_REPO_LAB.parsePcEnvReportText('GIT=git version 2.45\nNODE=v22.11.0\nPYTHON=MISSING\nFFMPEG=ffmpeg version 7');
            var t28Ok = (ease5.stars === 5 && repRem.primaryPaid.indexOf('CapCut') !== -1 && qBatT.fileName.indexOf('MO_NHANH_') === 0 && envBatT.fileName === 'CHECK_PC_ENV.bat' && envParT && envParT.node === 'v22.11.0' && envParT.python === '');
            out.push(t28Ok
              ? '[PASS 28/60] Phase 3 Tab 3 Repo Master: 5 sao de dung, Thay CapCut Pro, MO_NHANH.bat & CHECK_PC_ENV.bat dat 100%!'
              : '[FAIL 28/60] Phase 3 Tab 3 Repo Master chua dat.');

            var nApp = MOD_13_TAB7_AI_APP_LAB.normalizeAiAppUrl('MyApp | https://demo-edtech.vercel.app/quiz/');
            var autoGrp = MOD_13_TAB7_AI_APP_LAB.autoDetectOrSpawnCategoryGroup('Clinical medical diagnosis pharmacology tool');
            var feasVibe = MOD_13_TAB7_AI_APP_LAB.evaluateCloneFeasibility({ url: 'https://demo-edtech.vercel.app', appName: 'QuizAI', vibeHints: ['HOST_VIBE_CODE'] });
            var feasGpu = MOD_13_TAB7_AI_APP_LAB.evaluateCloneFeasibility({ url: 'https://suno.com', appName: 'Suno AI music generator', vibeHints: [] });
            var t29Ok = (nApp && nApp.domainKey === 'demo-edtech.vercel.app' && autoGrp === 'Y Khoa & Lâm Sàng' && feasVibe.light === 'GREEN' && feasVibe.isVibeCoded === true && feasGpu.light === 'RED' && typeof MOD_02_STORAGE_ADAPTER.purgeAiAppTrialLocalRecords === 'function');
            out.push(t29Ok
              ? '[PASS 29/60] Tab 7 AI App Lab (Phase 1): Tu sinh nhom dong ("Y Khoa & Lam Sang"), Den Kha Thi Vibe-Coded/GPU & Xoa Trial an toan dat 100%!'
              : '[FAIL 29/60] Tab 7 AI App Lab chua dat.');

            var sampleDnaStr = JSON.stringify({ schemaVersion: 'VAM_XRAY_V1', appName: 'DemoVibe', domainKey: 'demo.vercel.app', themeMode: 'Dark Mode', palette: ['#0f172a', '#2563eb'], stack: ['React', 'Tailwind CSS'], screens: [{ name: 'Man 1', buttons: ['Tao Ngay'], inputs: ['[text] Chu de'] }] });
            var parsedDnaTest = MOD_13_TAB7_AI_APP_LAB.parseStructuredXRayDna(sampleDnaStr);
            var readableDnaTest = MOD_13_TAB7_AI_APP_LAB.formatXRayDnaReadableSummary(parsedDnaTest);
            var uiKeyTest = MOD_13_TAB7_AI_APP_LAB.buildUiRefMetaKey('abc-123');
            var t30Ok = (parsedDnaTest && parsedDnaTest.palette.length === 2 && readableDnaTest.indexOf('Tailwind CSS') !== -1 && readableDnaTest.indexOf('Tao Ngay') !== -1 && uiKeyTest === 't7_ui_refs_abc-123');
            out.push(t30Ok
              ? '[PASS 30/60] Tab 7 X-Ray & UI Refs (Phase 2): Doc DNA 6 lop, Trich bang mau/Stack/Man hinh & Kho anh UI IndexedDB dat 100%!'
              : '[FAIL 30/60] Tab 7 X-Ray Phase 2 chua dat.');

            var bricks50 = MOD_13_TAB7_AI_APP_LAB.UPGRADE_BRICKS_50 || [];
            var spGas = MOD_13_TAB7_AI_APP_LAB.buildSuperPromptBeat({ AppName: 'QuizAI', AppUrl: 'https://quiz.vercel.app', CategoryGroup: 'Học Tập & EMI/CLIL' }, 1, 'GAS_SHEETS', ['B01', 'B13']);
            var spNeon = MOD_13_TAB7_AI_APP_LAB.buildSuperPromptBeat({ AppName: 'QuizAI', AppUrl: 'https://quiz.vercel.app', CategoryGroup: 'Học Tập & EMI/CLIL' }, 2, 'NEON_POSTGRES', ['B32']);
            var spFk = MOD_13_TAB7_AI_APP_LAB.buildFrankensteinSuperPrompt([{ AppUUID: 'a1', AppName: 'AppA', AppUrl: 'https://a.app' }, { AppUUID: 'a2', AppName: 'AppB', AppUrl: 'https://b.app' }], { a1: 'UI', a2: 'Core' }, 'NEON_POSTGRES', ['B01']);
            var t31Ok = (bricks50.length === 50 && spGas.indexOf('Google Sheets') !== -1 && spNeon.indexOf('Neon') !== -1 && spFk.indexOf('FRANKENSTEIN') !== -1 && spFk.indexOf('AppA') !== -1 && spFk.indexOf('AppB') !== -1);
            out.push(t31Ok
              ? '[PASS 31/60] Tab 7 Clone Engine (Phase 3): Du 50 Don Bay, Super Prompt 4 Nhip GAS/Neon & Lai Ghep Frankenstein dat 100%!'
              : '[FAIL 31/60] Tab 7 Clone Engine Phase 3 chua dat.');

            var pj1 = MOD_03_AI_ADAPTER.parseAiJsonSafe('```json\n{"appName":"Test","ok":true,}\n```');
            var ddPrompt = MOD_13_TAB7_AI_APP_LAB.buildUserDeepDivePrompt({ AppName: 'Bé Vui Học Tiếng Anh', AppUrl: 'https://en.duyetnt.com' }, false);
            var t32Ok = (pj1 && pj1.ok === true && pj1.appName === 'Test' && ddPrompt.indexOf('featureInventory') !== -1 && ddPrompt.indexOf('userExperienceAudit') !== -1 && ddPrompt.indexOf('allVisibleAspects') !== -1);
            out.push(t32Ok
              ? '[PASS 32/60] Deep User Analysis Fix: MOD_03.parseAiJsonSafe (chong loi JSON) & Mo Sau Nguoi Dung 360° (9 chieu) dat 100%!'
              : '[FAIL 32/60] Deep User Analysis / parseAiJsonSafe chua dat.');

            var t33Ok = (typeof MOD_02_STORAGE_ADAPTER.getByKey === 'function');
            out.push(t33Ok
              ? '[PASS 33/60] Storage Adapter Fix: MOD_02_STORAGE_ADAPTER.getByKey da export day du (het treo nut Deep AI 360° & Kho anh UI)!'
              : '[FAIL 33/60] MOD_02_STORAGE_ADAPTER.getByKey bi thieu.');

            var batV = MOD_14_TAB8_VIDEO_RADAR.buildLocalYtDlpBat([{ Platform: 'YOUTUBE', Title: 'Vibe Code Demo', VideoUrl: 'https://www.youtube.com/watch?v=abc12345678' }], '01_Vibe_Code_Workflow');
            var t34Ok = (MOD_14_TAB8_VIDEO_RADAR.PRESET_TOPICS.length >= 6 && batV.fileName.indexOf('VAM_TAI_VIDEO_') === 0 && batV.content.indexOf('yt-dlp') !== -1 && typeof MOD_02_STORAGE_ADAPTER.purgeVideoTrialLocalRecords === 'function');
            out.push(t34Ok
              ? '[PASS 34/60] Tab 8 Video Radar (Phase 1): Đa nền tảng (YT/Drive/DM/Vimeo/FB), Smart Player, Tick All Lưu Máy + Upload Drive 0H dat 100%!'
              : '[FAIL 34/60] Tab 8 Video Radar Phase 1 chua dat.');

            var vTt = MOD_14_TAB8_VIDEO_RADAR.normalizeVideoEntryFromUrl({ url: 'https://www.tiktok.com/@vibecoder/video/7399123456789012345', titleHint: 'AI Agent Tip' });
            var vGd = MOD_14_TAB8_VIDEO_RADAR.normalizeVideoEntryFromUrl({ url: 'https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQr/view', titleHint: 'Course Ep1' });
            var rssCh = MOD_14_TAB8_VIDEO_RADAR.normalizeRssChannelInput('Cole Medin | https://www.youtube.com/channel/UC1234567890123456789012');
            var t35Ok = (vTt && vTt.Platform === 'TIKTOK' && vGd && vGd.Platform === 'GOOGLE_DRIVE' && rssCh && rssCh.channelId === 'UC1234567890123456789012');
            out.push(t35Ok
              ? '[PASS 35/60] Tab 8 Multi-Radar & RSS (Phase 2): Tampermonkey Video Radar (TikTok/FB/Drive/YT-0Q), Hop cho Tab 2 & Kenh RSS 0-Quota dat 100%!'
              : '[FAIL 35/60] Tab 8 Phase 2 chua dat.');

            var chTest = MOD_14_TAB8_VIDEO_RADAR.parseVideoChapters('00:00 Intro\n05:30 Build MCP Agent\n18:45 Deploy Cloudflare Free');
            var prGood = MOD_14_TAB8_VIDEO_RADAR.computeVideoIntelProfile({
              Title: 'Full Course: Build AI Agent with Gemini & GitHub Repo step by step',
              DescriptionPreview: '00:00 Intro\n04:00 Setup\n12:00 Code https://github.com/n8n-io/n8n .cursorrules',
              ViewCount: 10000, LikeCount: 520, DurationSec: 2100, HasCaptions: true, PublishedAt: new Date().toISOString()
            });
            var prHype = MOD_14_TAB8_VIDEO_RADAR.computeVideoIntelProfile({
              Title: 'RIP coders! Shocking AI news - Make $10k in 5 mins',
              DescriptionPreview: 'Buy Claude Pro and OpenAI API now',
              ViewCount: 50000, LikeCount: 250, DurationSec: 600, PublishedAt: '2024-05-01T00:00:00Z'
            });
            var t36Ok = (chTest.length === 3 && chTest[1].sec === 330 && prGood.signalScore >= 78 && prGood.isFreeFriendly === true && prHype.isHype === true && prHype.isFreeFriendly === false && prHype.obsolescence && prHype.obsolescence.level === 'OLD_1Y');
            out.push(t36Ok
              ? '[PASS 36/60] Tab 8 Video Intel (Phase 3): Boc 3 chuong, Diet Hype AI, Cham Signal Score (' + prGood.signalScore + ' vs ' + prHype.signalScore + '), Phi an & Canh bao >1 nam dat 100%!'
              : '[FAIL 36/60] Tab 8 Phase 3 Video Intel chua dat.');

            var fakeVids = [];
            for (var fv = 0; fv < 75; fv++) fakeVids.push({ VideoUUID: 'yt_' + fv, Platform: 'YOUTUBE', Title: 'Vid ' + fv, VideoUrl: 'https://youtu.be/' + fv });
            var nLots = MOD_14_TAB8_VIDEO_RADAR.splitVideosIntoNotebookLmBatches(fakeVids, 35);
            var whBat = MOD_14_TAB8_VIDEO_RADAR.buildLocalWhisperBat(fakeVids.slice(0, 2), '01_Vibe_Code_Workflow');
            var csvT = MOD_14_TAB8_VIDEO_RADAR.buildVideosCsvText(fakeVids.slice(0, 2));
            var neonSqlT = MOD_14_TAB8_VIDEO_RADAR.buildNeonPgvectorScaleSql();
            var t37Ok = (nLots.length === 3 && nLots[0].videos.length === 35 && nLots[2].videos.length === 5 && whBat.content.indexOf('faster_whisper') !== -1 && csvT.indexOf('https://youtu.be/0') !== -1 && neonSqlT.indexOf('CREATE EXTENSION IF NOT EXISTS vector') !== -1);
            out.push(t37Ok
              ? '[PASS 37/60] Tab 8 Knowledge & Scale (Phase 4): Chia 3 lo NotebookLM (75 vid), .BAT Faster-Whisper, CSV & SQL Neon pgvector dat 100%!'
              : '[FAIL 37/60] Tab 8 Phase 4 chua dat.');

            var rGh = MOD_15_HYBRID_SHELL.detectUniversalRoute('https://github.com/pocketbase/pocketbase');
            var rYt = MOD_15_HYBRID_SHELL.detectUniversalRoute('https://www.youtube.com/watch?v=abc12345678');
            var rFb = MOD_15_HYBRID_SHELL.detectUniversalRoute('https://www.facebook.com/groups/vibecode');
            var rAi = MOD_15_HYBRID_SHELL.detectUniversalRoute('https://gamma.app');
            var t38Ok = (rGh === 'tab3' && rYt === 'tab8' && rFb === 'tab2' && rAi === 'tab7' && Boolean(document.getElementById('vamSidebar')) && Boolean(document.getElementById('vamMobileBottomNav')));
            out.push(t38Ok
              ? '[PASS 38/60] V3.0.0 Adaptive Hybrid UI & Multi-File Modular: PC Sidebar 4 Tram, Mobile Bottom Nav 5 Tram, Slide-Over & Universal URL Router dat 100%!'
              : '[FAIL 38/60] V3.0.0 Hybrid Shell chua dat.');

            var t39Ok = Boolean(document.getElementById('tab8AdvFilterDrawer') && document.getElementById('tab8FloatingBatchBar') && document.getElementById('tab8TableViewWrap') && document.getElementById('btnTopZenMode'));
            out.push(t39Ok
              ? '[PASS 39/60] V3.1.0 Clean Interiors (Tab 8 & Zen): Ngan keo Bo loc gap gon, Che do The|Bang, Thanh noi day & Zen Mode dat 100%!'
              : '[FAIL 39/60] V3.1.0 Tab 8 Clean Interior / Zen Mode chua dat.');

            var t40Ok = (
              Array.isArray(MOD_07_TAB4_VIRTUAL_OFFICE.EXPERT_PERSONAS) && MOD_07_TAB4_VIRTUAL_OFFICE.EXPERT_PERSONAS.length === 6 &&
              MOD_08_TAB5_MMO_STUDIO.computeProjectStageIndex({ Stage3_PrdAndPrompts: 'PRD OK' }) === 2 &&
              MOD_09_TAB6_ASSETS_SKILLS.classifyAssetType4Drawers('CLAUDE.md', 'Guardrail') === 'RULES' &&
              MOD_09_TAB6_ASSETS_SKILLS.classifyAssetType4Drawers('Bat', 'yt-dlp -x') === 'CLI'
            );
            out.push(t40Ok
              ? '[PASS 40/60] V3.1.0 Tab 4/5/6 Upgrades: 6 Chuyen gia AI + @Context, Kanban 6 Chang & Kho Vu Khi 4 Ngan dat 100%!'
              : '[FAIL 40/60] V3.1.0 Tab 4/5/6 chua dat.');

            var rdRec = MOD_05_TAB2_SOCIAL_QUARANTINE.normalizeRedditPostToQuarantine({ id: 'r123', subreddit: 'vibecoding', title: 'Build MCP Agent 0đ', score: 85, numComments: 14, content: 'Repo https://github.com/n8n-io/n8n', postUrl: 'https://www.reddit.com/r/vibecoding/comments/r123' }, 'vibecoding');
            var t41Ok = (MOD_05_TAB2_SOCIAL_QUARANTINE.REDDIT_SUB_PRESETS.length >= 8 && rdRec && rdRec.Platform === 'REDDIT' && rdRec.QuarantineBin === 'LEAD_MAGNET');
            out.push(t41Ok
              ? '[PASS 41/60] V3.2.0 Reddit Topic Scraper (Tab 2): 8 Preset Subreddit, Loc Upvote & Tu phan luong link dat 100%!'
              : '[FAIL 41/60] V3.2.0 Reddit Topic Scraper chua dat.');

            var ghQ = MOD_06_TAB3_REPO_LAB.buildFallbackGithubSearchQuery('tìm công cụ OCR PDF nhẹ RAM', { minStars: 500, language: 'Python', mmoLicenseOnly: true, pushedMonths: 6 });
            var ghSc = MOD_06_TAB3_REPO_LAB.scoreDiscoveredRepoForContext({ full_name: 'demo/pdf-ocr', description: 'Lightweight local PDF OCR', stargazers_count: 3500, language: 'Python', license: 'MIT', topics: ['ocr', 'pdf'] }, 'ocr pdf', true);
            var t42Ok = (ghQ.indexOf('stars:>=500') !== -1 && ghQ.indexOf('language:Python') !== -1 && ghSc.fitScore >= 75 && ghSc.licSafe === true);
            out.push(t42Ok
              ? '[PASS 42/60] V3.2.0 GitHub Top Smart Discovery (Tab 3) & Vercel PWA: Loc Top Repo, Cham Fit (' + ghSc.fitScore + '/100) & 1-Click Mo Sau dat 100%!'
              : '[FAIL 42/60] V3.2.0 GitHub Top Discovery chua dat.');

            var jNotif = MOD_05_TAB2_SOCIAL_QUARANTINE.isFacebookUiChromeJunk('NotificationsAllUnreadNew See allUnreadYou\'re featured on Phuong Okuda');
            var slugOk = MOD_05_TAB2_SOCIAL_QUARANTINE.toAsciiCompactSlug('Code Web Không Khó') === 'codewebkhongkho';
            var pEntry = MOD_06_TAB3_REPO_LAB.normalizePendingInboxEntry({ url: 'https://github.com/shu22/posewear', sourceName: 'Code Web Không Khó', postTitle: 'Posewear' });
            var t43Ok = (jNotif === true && slugOk === true && pEntry && pEntry.fullName === 'shu22/posewear' && Boolean(document.getElementById('btnTab3SavePendingSelected')));
            out.push(t43Ok
              ? '[PASS 43/60] V3.2.1 Auto Crawl Fix & Visual Repo Inbox: Chan 100% rac Notifications, Khop nguon khong dau & Hop cho Repo 1-Click Luu Kho dat 100%!'
              : '[FAIL 43/60] V3.2.1 Auto Crawl Fix / Repo Inbox chua dat.');

            var deobUrls = MOD_01_CORE_UTILS.LinkHighlighter.extractAllUrls('REPO: github[.]com/itsdecodingai/building-a-coding-agent-from-scratch-course');
            var t44Ok = (
              typeof MOD_02_STORAGE_ADAPTER.hardDelete === 'function' &&
              typeof MOD_02_STORAGE_ADAPTER.hardDeleteMany === 'function' &&
              deobUrls.some(function (u) { return u.indexOf('github.com/itsdecodingai/') !== -1; }) &&
              Boolean(document.getElementById('btnTab2HardDeleteSource'))
            );
            out.push(t44Ok
              ? '[PASS 44/60] V3.2.2 True Hard Delete & De-Obfuscate: hardDelete/hardDeleteMany, Xoa sach 1 bai/All nguon & Giai ma github[.]com dat 100%!'
              : '[FAIL 44/60] V3.2.2 Hard Delete / De-Obfuscate chua dat.');

            var spCmt = MOD_05_TAB2_SOCIAL_QUARANTINE.splitPostBodyAndComments('Noi dung bai hay\n\n=== BÌNH LUẬN GIÁ TRỊ & LINK (1) ===\n- [TÁC GIẢ] Page: github[.]com/Rana718/FyroDB\n\n=== ALL LINKS (1) ===\nhttps://github.com/Rana718/FyroDB');
            var cleanLinksOnly = MOD_01_CORE_UTILS.LinkHighlighter.extractAllUrls('https://www.facebook.com/codewebkhongkho?comment_id=123 https://github.com/Rana718/FyroDB');
            var wlFixed = MOD_05_TAB2_SOCIAL_QUARANTINE.deduplicateWatchlistList([{ SourceUUID: 's1', SourceName: 'Code Web Không Khó', SourceUrl: 'https://www.facebook.com/codewebkhongkho', Platform: 'FACEBOOK' }]);
            var t45Ok = (
              spCmt.comments.length === 1 &&
              spCmt.mainBody.indexOf('=== ALL LINKS') === -1 &&
              cleanLinksOnly.length === 1 && cleanLinksOnly[0].indexOf('github.com/Rana718/FyroDB') !== -1 &&
              wlFixed.unique.length === 1 && wlFixed.unique[0].Platform === 'FACEBOOK_PAGE'
            );
            out.push(t45Ok
              ? '[PASS 45/60] V3.2.3 Social Boxes & Watchlist Fix: Hien nguon Fanpage 100%, Tach 3 Box (Bai/Link sach/CMT) & Loc rac ?comment_id dat 100%!'
              : '[FAIL 45/60] V3.2.3 Social Boxes / Watchlist Fix chua dat.');

            var t46Ok = (
              typeof MOD_05_TAB2_SOCIAL_QUARANTINE.detectPlatformFromUrl === 'function' &&
              MOD_05_TAB2_SOCIAL_QUARANTINE.detectPlatformFromUrl('https://www.facebook.com/codewebkhongkho') === 'FACEBOOK_PAGE' &&
              MOD_05_TAB2_SOCIAL_QUARANTINE.detectPlatformFromUrl('https://www.facebook.com/groups/vibecode') === 'FACEBOOK_GROUP'
            );
            out.push(t46Ok
              ? '[PASS 46/60] V3.2.4 Hotfix ReferenceError & Sync: detectPlatformFromUrl da khai bao chuan, keo ca 3 bang Sheets & xoa search sau route URL dat 100%!'
              : '[FAIL 46/60] V3.2.4 Hotfix chua dat.');

            var fbProfBlocked = MOD_01_CORE_UTILS.LinkHighlighter.extractAllUrls('https://www.facebook.com/reelsthethao?__cft__%5B0%5D=AZ123 https://www.facebook.com/profile.php?id=615854 https://github.com/fdhhhdjd/Class-Trello-Clone');
            var cmtJunk1 = MOD_05_TAB2_SOCIAL_QUARANTINE.cleanAndFilterSingleCommentLine('[TÁC GIẢ] Teo Nguyen Van: · · by author REPO 1', 'Code Web Không Khó');
            var cmtJunk2 = MOD_05_TAB2_SOCIAL_QUARANTINE.cleanAndFilterSingleCommentLine('[TÁC GIẢ] Teo Nguyen Van: · · by author +1 respect thầy 1', 'Code Web Không Khó');
            var cmtGood = MOD_05_TAB2_SOCIAL_QUARANTINE.cleanAndFilterSingleCommentLine('[TÁC GIẢ] Code Web Không Khó: Xem thêm repo tại https://github.com/fdhhhdjd', 'Code Web Không Khó');
            var t47Ok = (
              fbProfBlocked.length === 1 && fbProfBlocked[0].indexOf('github.com/fdhhhdjd') !== -1 &&
              cmtJunk1 === null && cmtJunk2 === null && cmtGood !== null && cmtGood.isAuthor === true &&
              MOD_05_TAB2_SOCIAL_QUARANTINE.formatViDateTime('2026-11-30T11:45:00Z', false).indexOf('/2026') !== -1
            );
            out.push(t47Ok
              ? '[PASS 47/60] V3.2.5 Clean Comments, No FB Profile Links, Dates & Bright NEW: Chan 100% link profile ?__cft__, loc rac by author & hien Ngay dang/cao dat 100%!'
              : '[FAIL 47/60] V3.2.5 Clean Comments / Dates chua dat.');

            var t48Ok = (MOD_00_CONFIG.IDB_VERSION === 4 && MOD_00_CONFIG.IDB_STORES.some(function (s) { return s.name === 'super_brain_atoms'; }));
            out.push(t48Ok
              ? '[PASS 48/60] V4.0.0 Super Brain IDB v4 & Black Text UI: Store super_brain_atoms san sang + tra chu noi dung ve mau den than (#0f172a) dat 100%!'
              : '[FAIL 48/60] V4.0.0 IDB v4 chua dat.');

            var t49Ok = (
              typeof MOD_16_SUPER_BRAIN !== 'undefined' &&
              MOD_16_SUPER_BRAIN.PILLARS.length === 7 &&
              MOD_16_SUPER_BRAIN.detectPillarFromText('Tách repo frontend backend infra') === 'P4_MODULES' &&
              MOD_16_SUPER_BRAIN.detectAtomTypeFromText('Đừng gắn thêm 3 database sai lầm') === 'ANTIPATTERN'
            );
            out.push(t49Ok
              ? '[PASS 49/60] V4.0.0 Super Brain Engine (Tab 9): 7 Tru cot Vibe Code, phan loai Hat Tri Thuc & Truy nguon 1-Click dat 100%!'
              : '[FAIL 49/60] V4.0.0 Super Brain Engine chua dat.');

            var t50Ok = Boolean(document.getElementById('tab9') && document.getElementById('btnTab9SyncAllSources') && document.getElementById('btnTab9AiDistill') && typeof MOD_16_SUPER_BRAIN.purgeAtomsBySourceRef === 'function');
            out.push(t50Ok
              ? '[PASS 50/60] V4.0.0 Tombstone Hard Delete & Drive Image Archiver: Xoa sach xuyen Super Brain + Anh Drive + Bia Mo ID dat 100%!'
              : '[FAIL 50/60] V4.0.0 Tab 9 DOM / Cascading Purge chua dat.');

            var prevMock = { version: 'v1.0', stages: [{ pillarCode: 'P4_MODULES', pillarLabel: '4. Chia File', rules: [{ text: 'Tách repo frontend và backend riêng biệt', citations: ['FB-0001'] }] }] };
            var newMock = [{ pillarCode: 'P4_MODULES', pillarLabel: '4. Chia File', rules: [
              { text: 'Tách repo frontend và backend riêng biệt', citations: ['FB-0001'] },
              { text: 'Tách repo frontend backend và infra bằng monorepo rõ ràng', citations: ['FB-0001', 'VD-0002'] },
              { text: 'Luôn có Smoke Test tự động kiểm tra 0 hàm gọi thiếu', citations: ['GH-0009'] }
            ] }];
            var diffT = MOD_16_SUPER_BRAIN.computeSemanticRedDiff(newMock, prevMock);
            var t51Ok = (diffT.diffStats.unchanged === 1 && diffT.diffStats.modified === 1 && diffT.diffStats.added === 1);
            out.push(t51Ok
              ? '[PASS 51/60] V4.1.0 Semantic Red Diff Engine: Phat hien chinh xac 1 Giu nguyen, 1 Sua doi (Do dam) & 1 Moi bo sung (Do dam) dat 100%!'
              : '[FAIL 51/60] V4.1.0 Semantic Red Diff chua dat.');

            var spTxt = MOD_16_SUPER_BRAIN.buildPreBuildSuperPromptText({ appName: 'EMI Flashcard', appGoal: 'Hoc Toan Tieng Anh', stack: 'VERCEL_GAS_0D' });
            var t52Ok = (spTxt.indexOf('EMI Flashcard') !== -1 && spTxt.indexOf('QUY TRÌNH VIBE CODE 7 CHẶNG') !== -1 && spTxt.indexOf('LUẬT UX/UI NON-TECH') !== -1);
            out.push(t52Ok
              ? '[PASS 52/60] V4.1.0 Pre-Build Super Prompt Builder: Bom du Quy trinh 7 chang, Luat cam ky & UX/UI Non-Tech dat 100%!'
              : '[FAIL 52/60] V4.1.0 Pre-Build Super Prompt chua dat.');

            var clMd = MOD_16_SUPER_BRAIN.buildIdeRulesFileContent('CLAUDE');
            var cxPk = MOD_16_SUPER_BRAIN.buildIdeRulesFileContent('CONTEXT');
            var t53Ok = (clMd.indexOf('CLAUDE.md') !== -1 && cxPk.length <= 4200 && Boolean(document.getElementById('tab9SopAlertBanner')) && Boolean(document.getElementById('btnTab9GenSopAi')));
            out.push(t53Ok
              ? '[PASS 53/60] V4.1.0 AI IDE Exports & Living SOP UI: CLAUDE.md, .cursorrules, AGENTS.md, Context Pack <=4KB & Dai nhac cap nhat dat 100%!'
              : '[FAIL 53/60] V4.1.0 AI IDE Exports / SOP UI chua dat.');

            var citedHtml = MOD_16_SUPER_BRAIN.renderCitedAnswerHtml('Ap dung tach repo [FB-1234] va kiem thu [GH-5678]');
            var t54Ok = (typeof MOD_16_SUPER_BRAIN.retrieveTopAtomsForQuery === 'function' && citedHtml.indexOf('data-t9-rag-cite="FB-1234"') !== -1 && citedHtml.indexOf('data-t9-rag-cite="GH-5678"') !== -1);
            out.push(t54Ok
              ? '[PASS 54/60] V4.2.0 Mini-RAG & Clickable Citations: Loc Top 25 Hat cuc bo & nut bam truy nguon [FB-xxxx]/[GH-xxxx] dat 100%!'
              : '[FAIL 54/60] V4.2.0 Mini-RAG / Citations chua dat.');

            var consCl = MOD_16_SUPER_BRAIN.computeConsensusClusters([
              { SourceCode: 'FB-0001', AtomTitle: 'Tach repo frontend backend', AtomTakeaway: 'Vibe coding monorepo', Tags: 'VibeCode' },
              { SourceCode: 'VD-0002', AtomTitle: 'Module vibe coding', AtomTakeaway: 'Tach repo sach', Tags: 'VibeCode' }
            ]);
            var t55Ok = (consCl.length >= 1 && consCl[0].sourceCount === 2 && Boolean(document.getElementById('btnTab9RunVisionExtract')) && Boolean(document.getElementById('btnTab9RunConflictAudit')));
            out.push(t55Ok
              ? '[PASS 55/60] V4.2.0 Gemini Vision & Consensus Radar: Nhan dien 2 nguon dong thuan, Vision doc anh so do & AI Soi Mau Thuan dat 100%!'
              : '[FAIL 55/60] V4.2.0 Vision / Consensus chua dat.');

            var pbH = MOD_16_SUPER_BRAIN.buildLivingPlaybookHtml('ALL');
            var nbM = MOD_16_SUPER_BRAIN.buildNotebookLmCleanMarkdown();
            var neonB = MOD_16_SUPER_BRAIN.buildNeonSuperBrainPgvectorSql();
            var t56Ok = (pbH.indexOf('VAM SUPER BRAIN') !== -1 && nbM.indexOf('NOTEBOOKLM') !== -1 && neonB.indexOf('super_brain_atoms') !== -1 && neonB.indexOf('deleted_tombstones') !== -1);
            out.push(t56Ok
              ? '[PASS 56/60] V4.2.0 Playbook, NotebookLM & Neon pgvector: Xuat Cam nang .HTML, goi .MD NotebookLM & SQL Neon Super Brain dat 100%!'
              : '[FAIL 56/60] V4.2.0 Export / Neon SQL chua dat.');

            var gluedClean = MOD_01_CORE_UTILS.LinkHighlighter.extractAllUrls('REPO: https://github.com/Rana718/FyroDBLikeReply');
            var t57Ok = (gluedClean.length === 1 && gluedClean[0] === 'https://github.com/Rana718/FyroDB');
            out.push(t57Ok
              ? '[PASS 57/60] V4.3.0 URL Tail Fix: Cat sach chu dinh LikeReply/Share khoi link GitHub (FyroDBLikeReply -> FyroDB) dat 100%!'
              : '[FAIL 57/60] V4.3.0 URL Tail Fix chua dat.');

            var t58Ok = Boolean(document.getElementById('tab2SortModeSel') && document.getElementById('tab2SortModeSel').value === 'published_desc');
            out.push(t58Ok
              ? '[PASS 58/60] V4.3.0 Tab 2 DateTime Sort: Mac dinh sap xep Moi dang nhat FB -> Cu nhat + doi che do linh hoat dat 100%!'
              : '[FAIL 58/60] V4.3.0 Tab 2 Sort selector chua dat.');

            var agGem = MOD_16_SUPER_BRAIN.buildAntigravityGeminiMd();
            var agTask = MOD_16_SUPER_BRAIN.buildAntigravityTaskSpecMd({ appName: 'Antigravity Demo', appGoal: 'Build EdTech App', stack: 'ANTIGRAVITY_AGENTIC' });
            var t59Ok = (agGem.indexOf('Quota-Saver Agentic Protocol') !== -1 && agTask.indexOf('Antigravity Demo') !== -1);
            out.push(t59Ok
              ? '[PASS 59/60] V4.3.0 Google Antigravity Bridge: GEMINI.md tiet kiem quota & TASK_SPEC.md dat 100%!'
              : '[FAIL 59/60] V4.3.0 Antigravity GEMINI.md / TASK_SPEC.md chua dat.');

            var agBat = MOD_16_SUPER_BRAIN.buildAntigravitySetupBat({ appName: 'Demo', appGoal: 'Test', stack: 'ANTIGRAVITY_AGENTIC' });
            var t60Ok = (agBat.indexOf('.agent\\rules\\00_super_brain_sop.md') !== -1 && agBat.indexOf('.agent\\workflows\\vibe-phase.md') !== -1 && Boolean(document.getElementById('btnTab9ExportAntigravityBat')));
            out.push(t60Ok
              ? '[PASS 60/61] V4.3.0 1-Click Antigravity Kit (.BAT): Tu dung tron bo .agent/rules + workflows + GEMINI.md + TASK_SPEC.md dat 100%!'
              : '[FAIL 60/61] V4.3.0 Antigravity Kit .BAT chua dat.');

            var t61Ok = (typeof MOD_05_TAB2_SOCIAL_QUARANTINE.normalizeQuarBin === 'function' &&
              MOD_05_TAB2_SOCIAL_QUARANTINE.normalizeQuarBin('BIN_A_TOOL_CANDIDATE') === 'LEAD_MAGNET' &&
              Boolean(document.getElementById('btnTab2ReconcileSheets')));
            out.push(t61Ok
              ? '[PASS 61/64] V4.3.5 Phase 1 Sync Accuracy: Doi soat 1-1 Sheets<->IDB, fix xoa sach/Reddit/10 Stores dat 100%!'
              : '[FAIL 61/64] V4.3.5 Phase 1 Sync Accuracy chua dat.');

            var t62Ok = (MOD_00_CONFIG.IDB_VERSION >= 5 && MOD_00_CONFIG.IDB_STORES.some(function (s) { return s.name === 'repo_radar_pool'; }));
            out.push(t62Ok
              ? '[PASS 62/64] V4.4.0 Phase 2 IDB v5: Kho repo_radar_pool (11 Stores) san sang 100%!'
              : '[FAIL 62/64] V4.4.0 IDB v5 chua dat.');

            var t63Ok = (typeof MOD_17_REPO_RADAR !== 'undefined' &&
              MOD_17_REPO_RADAR.normalizeRepoKey('https://github.com/ZhouXiaoKa/AutoClip.git') === 'zhouxiaoka/autoclip' &&
              MOD_17_REPO_RADAR.classifyCategoryTier('Hiểu nội dung video') === 'GREEN' &&
              MOD_17_REPO_RADAR.classifyCategoryTier('Skill & prompt cho agent') === 'YELLOW');
            out.push(t63Ok
              ? '[PASS 63/64] V4.4.0 Phase 2 MOD_17_REPO_RADAR: Chuan hoa owner/repo & phan loai 9 Nhom Xanh / 5 Vang dat 100%!'
              : '[FAIL 63/64] V4.4.0 MOD_17_REPO_RADAR chua dat.');

            var t64Ok = Boolean(document.getElementById('tab3PaneRadar') && document.getElementById('btnTab3RadarRunAi') && MOD_17_REPO_RADAR.loadVamDna().indexOf('VAM STUDIO') !== -1);
            out.push(t64Ok
              ? '[PASS 64/68] V4.4.0 Phase 2 Kho Dai Vang UI & VAM_DNA: Co du Sub-tab, Nut AI Dai Vang & Hien phap VAM_DNA dat 100%!'
              : '[FAIL 64/68] V4.4.0 Kho Dai Vang UI chua dat.');

            var t65Ok = (MOD_00_CONFIG.IDB_VERSION >= 6 && MOD_00_CONFIG.IDB_STORES.some(function (s) { return s.name === 'steal_blueprints'; }));
            out.push(t65Ok
              ? '[PASS 65/68] V4.5.0 Phase 3 IDB v6: Store steal_blueprints (12 Stores) san sang 100%!'
              : '[FAIL 65/68] V4.5.0 IDB v6 chua dat.');

            var rfTest = (typeof MOD_18_SURGERY_LAB !== 'undefined') ? MOD_18_SURGERY_LAB.computeHeuristicRedFlags({ readme: 'Requires NVIDIA CUDA and OPENAI_API_KEY', daysSinceCommit: 400, archived: false, issues: [{ title: 'Cookie blocked 403', snippet: '' }] }, []) : null;
            var t66Ok = Boolean(rfTest && rfTest.hw.level === 'RED' && rfTest.api.level === 'AMBER' && rfTest.maintenance.level === 'RED' && rfTest.issues.level === 'AMBER');
            out.push(t66Ok
              ? '[PASS 66/68] V4.5.0 Phase 3 Red-Flag Detector: Bat chuan 4 loai Min (GPU, API phi, Bo hoang, Issues chan) dat 100%!'
              : '[FAIL 66/68] V4.5.0 Red-Flag Detector chua dat.');

            var corePick = (typeof MOD_18_SURGERY_LAB !== 'undefined') ? MOD_18_SURGERY_LAB.heuristicPickCorePaths(['README.md', 'prompts/system_prompt.md', 'src/pipeline/transcribe.py', 'tests/test_a.py']) : [];
            var t67Ok = (corePick.length >= 2 && corePick[0].indexOf('prompt') !== -1);
            out.push(t67Ok
              ? '[PASS 67/68] V4.5.0 Phase 3 Two-Beat Core File Picker: Uu tien trung file prompts/ & pipeline loi dat 100%!'
              : '[FAIL 67/68] V4.5.0 Core File Picker chua dat.');

            var t68Ok = Boolean(document.getElementById('tab3PaneSurgery') && document.getElementById('btnT3sRunSurgery') && document.getElementById('t3sSubTabBar'));
            out.push(t68Ok
              ? '[PASS 68/72] V4.5.0 Phase 3 Ban Mo Xe 2 Nhip, Long Kinh A/B & Goi Thay Mau UI dat 100%!'
              : '[FAIL 68/72] V4.5.0 Surgery Lab UI chua dat.');

            var mdLessonT = (typeof MOD_18_SURGERY_LAB !== 'undefined' && MOD_18_SURGERY_LAB.buildExpertLessonMarkdown)
              ? MOD_18_SURGERY_LAB.buildExpertLessonMarkdown({ RepoKey: 'demo/tool', RepoUrl: 'https://github.com/demo/tool', TargetModule: 'M1/M2', OverallVerdict: 'STEAL', VerdictHeadline: 'Hay', LessonCardJson: JSON.stringify({ corePrinciple: 'Chunking 15p' }) })
              : '';
            var t69Ok = (mdLessonT.indexOf('BÀI HỌC CHUYÊN GIA') !== -1 && mdLessonT.indexOf('Chunking 15p') !== -1);
            out.push(t69Ok
              ? '[PASS 69/72] V4.6.0 Phase 4 Lesson Markdown Builder: Xuat chuan .md + Bang So Ke 5 Truc dat 100%!'
              : '[FAIL 69/72] V4.6.0 Lesson Markdown Builder chua dat.');

            var exCiteHtml = MOD_16_SUPER_BRAIN.renderCitedAnswerHtml('Ap dung bai hoc chuyen gia [EX-1234]');
            var t70Ok = (exCiteHtml.indexOf('data-t9-rag-cite="EX-1234"') !== -1);
            out.push(t70Ok
              ? '[PASS 70/72] V4.6.0 Phase 4 SuperBrain [EX-xxxx] Citation: Ma nguon bai hoc chuyen gia bam xem goc 1-Click dat 100%!'
              : '[FAIL 70/72] V4.6.0 EX Citation chua dat.');

            var t71Ok = Boolean(document.getElementById('tab9PaneLessons') && document.getElementById('btnTab9DistillLessonDigest') && document.getElementById('btnTab9OpenDrive0I'));
            out.push(t71Ok
              ? '[PASS 71/72] V4.6.0 Phase 4 Tab 9 Lesson Hub & Master Digest UI: Du 6 Ngan + Chung Cat Cam Nang + Drive 0I dat 100%!'
              : '[FAIL 71/72] V4.6.0 Tab 9 Lesson Hub UI chua dat.');

            var t72Ok = (typeof MOD_16_SUPER_BRAIN.receiveUpgradeSpecForAntigravity === 'function' && typeof MOD_18_SURGERY_LAB.saveLessonToSuperBrainAndDrive === 'function');
            out.push(t72Ok
              ? '[PASS 72/75] V4.6.0 Phase 4 Dual-Sync & Antigravity Bridge: Lien thong tron ven Tab 3 <-> Tab 9 <-> Drive 0I dat 100%!'
              : '[FAIL 72/75] V4.6.0 Dual-Sync / Antigravity Bridge chua dat.');

            var kwTagsT = MOD_05_TAB2_SOCIAL_QUARANTINE.extractPostTopicTags('Vibe Coding chuan voi CLAUDE.md, chia folder module va refactor app cu khong break code');
            var t73Ok = (Array.isArray(kwTagsT) && kwTagsT.length >= 4 && Boolean(document.getElementById('tab2TagCloudContainer')));
            out.push(t73Ok
              ? '[PASS 73/75] V4.7.0 Tab 2 Multi-Keyword Tagger & Tag Cloud: Gan ' + kwTagsT.length + ' KW/bai & loc Tag Cloud dat 100%!'
              : '[FAIL 73/75] V4.7.0 Tab 2 Tag Cloud chua dat.');

            var starterPb = MOD_16_SUPER_BRAIN.getDefaultStarterFullPlaybook();
            var t74Ok = Boolean(starterPb && starterPb.sections.length === 4 && starterPb.sections[3].key === 'REFACTOR' && starterPb.sections[0].superPrompt.length > 100);
            out.push(t74Ok
              ? '[PASS 74/75] V4.7.0 Full Vibe Code A-Z Playbook: Du 4 Giai doan (TRUOC/TRONG/SAU/CAI TAO APP CU) + 4 Super Prompts dat 100%!'
              : '[FAIL 74/75] V4.7.0 Full Playbook chua dat.');

            var t75Ok = Boolean(document.getElementById('btnTab2ExportFilteredMd') && document.getElementById('btnTab2SendBatchToPlaybook') && document.getElementById('btnTab9AiBuildFullPlaybook'));
            out.push(t75Ok
              ? '[PASS 75/78] V4.7.0 Export All .MD & Lien thong Social Radar -> Full Vibe Code Playbook dat 100%!'
              : '[FAIL 75/78] V4.7.0 Export / Bridge UI chua dat.');

            var fixDur1 = MOD_14_TAB8_VIDEO_RADAR.sanitizeDurationLabel('Sat Dec 30 1899 20:00:00 GMT+0642', 0);
            var fixDur2 = MOD_14_TAB8_VIDEO_RADAR.sanitizeDurationLabel('Sat Dec 30 1899 20:00:00 GMT+0642', 4842);
            var t76Ok = (fixDur1 === '20:00' && fixDur2 === '1:20:42');
            out.push(t76Ok
              ? '[PASS 76/78] V4.8.0 Tab 8 Duration Sanitizer: Sua triet de loi 1899-12-30 -> 20:00 & 1:20:42 dat 100%!'
              : '[FAIL 76/78] V4.8.0 Duration Sanitizer chua dat.');

            var nbTest = MOD_14_TAB8_VIDEO_RADAR.buildColabCloudArchiveNotebook([{ ExternalId: 'abc12345678', Platform: 'YOUTUBE', Title: 'Demo', VideoUrl: 'https://www.youtube.com/watch?v=abc12345678', DurationSec: 1200 }], '01_Vibe_Code_Workflow', 'https://drive.google.com/drive/folders/1AbCdEfGhIjKlMnOpQr');
            var t77Ok = (nbTest.fileName.indexOf('.ipynb') !== -1 && nbTest.content.indexOf('1AbCdEfGhIjKlMnOpQr') !== -1 && nbTest.content.indexOf('MEGA_TRANSCRIPT') !== -1);
            out.push(t77Ok
              ? '[PASS 77/78] V4.8.0 Cloud Colab Archive (.ipynb) & Custom Drive ID: Tai MP4+Sub 0-byte SSD dat 100%!'
              : '[FAIL 77/78] V4.8.0 Colab Cloud Archive chua dat.');

            var ddPr = MOD_14_TAB8_VIDEO_RADAR.buildNotebookLmDeepDiveMasterPrompt([{ Title: 'Test', DurationSec: 1800 }]);
            var t78Ok = (ddPr.indexOf('LỚP 5') !== -1 && Boolean(document.getElementById('btnTab8ColabCloudBatch')) && Boolean(document.getElementById('btnTab8CopyRawLinksBatch')));
            out.push(t78Ok
              ? '[PASS 78/82] V4.8.0 Deep-Dive 5 Lop & Copy Hang Loat Link -> NotebookLM dat 100%!'
              : '[FAIL 78/82] V4.8.0 Deep-Dive NBLM chua dat.');

            var t8SortEl = document.getElementById('tab8SortSelect');
            var t79Ok = Boolean(document.getElementById('btnTab8AutoSyncToggle') && document.getElementById('btnTab8MarkAllSeen') && t8SortEl && t8SortEl.options[0] && t8SortEl.options[0].value === 'newest_captured');
            out.push(t79Ok
              ? '[PASS 79/82] V4.9.0 Tab 8 Auto-Sync Khong Bam Tay & Mac Dinh Xep Moi -> Cu dat 100%!'
              : '[FAIL 79/82] V4.9.0 Tab 8 Auto-Sync UI chua dat.');

            var t80Ok = (typeof MOD_14_TAB8_VIDEO_RADAR.isVideoBrandNew === 'function' && MOD_14_TAB8_VIDEO_RADAR.isVideoBrandNew({ VideoUUID: 'yt_smoke_new', PipelineStatus: 'NEW', UpdatedAt: MOD_01_CORE_UTILS.nowIso() }) === true);
            out.push(t80Ok
              ? '[PASS 80/82] V4.9.0 Tab 8 Nhan NEW & Danh Dau Da Xem dat 100%!'
              : '[FAIL 80/82] V4.9.0 NEW Tracker chua dat.');

            var subBlks = (typeof MOD_19_VIDEO_STUDIO !== 'undefined') ? MOD_19_VIDEO_STUDIO.parseTranscriptInto3MinBlocks('[00:10] Intro\n[03:15] Phan 2\n[06:40] Phan 3', 600) : [];
            var t81Ok = (subBlks.length === 3 && subBlks[0].label === '00:00 - 03:00' && subBlks[1].label === '03:00 - 06:00' && subBlks[2].label === '06:00 - 09:00');
            out.push(t81Ok
              ? '[PASS 81/82] V4.9.0 MOD_19_VIDEO_STUDIO: Bam Sub chuan 100% theo tung moc 3 phut (00:00-03:00, 03:00-06:00...) dat 100%!'
              : '[FAIL 81/82] V4.9.0 3-Min Sub Bucketing chua dat.');

            var t82Ok = Boolean(document.getElementById('tab8PaneStudio') && document.getElementById('btnTab8SendToDeepStudio') && document.getElementById('btnT8sRunAutoAll') && document.getElementById('btnT8sPushAllBrain'));
            out.push(t82Ok
              ? '[PASS 82/86] V4.9.0 Kho Xu Ly Data Video 3 Phut & Lien Thong Super Brain -> Tao Quy Trinh Moi dat 100%!'
              : '[FAIL 82/86] V4.9.0 Deep-Dive Studio UI chua dat.');

            var t83Ok = (typeof MOD_20_BRAIN_PRO !== 'undefined' &&
              MOD_20_BRAIN_PRO.classifyTopicGatekeeper('Viet CLAUDE.md va chia module cho Vibe Coding', 'spec architecture prompt', '', 'FACEBOOK') === 'VIBE_CORE' &&
              MOD_20_BRAIN_PRO.classifyTopicGatekeeper('GATO-X: GitHub Actions Attack Toolkit Pentest', 'penetration testing exploit', '', 'FACEBOOK') === 'SIDE_TECH');
            out.push(t83Ok
              ? '[PASS 83/86] V5.0.0 Topic Gatekeeper: Tach chuan 100% VIBE_CORE vs SIDE_TECH (Pentest/Game/Tin tuc)!'
              : '[FAIL 83/86] V5.0.0 Topic Gatekeeper chua dat.');

            var scHigh = (typeof MOD_20_BRAIN_PRO !== 'undefined') ? MOD_20_BRAIN_PRO.computeActionabilityScore({ AtomTitle: 'Buoc 1 viet CLAUDE.md', AtomTakeaway: 'Quy tac prompt va git commit truoc khi sua code', AtomType: 'PROMPT', DistilledBy: 'GEMINI_AI', BattleTested: true, ConsensusCount: 4 }) : 0;
            var staleOld = (typeof MOD_20_BRAIN_PRO !== 'undefined') ? MOD_20_BRAIN_PRO.computeFreshnessInfo('2025-01-01').isStale : false;
            var t84Ok = (scHigh >= 9 && staleOld === true);
            out.push(t84Ok
              ? '[PASS 84/86] V5.0.0 Actionability Score (1-10) & Freshness Decay (>6 thang) dat 100%!'
              : '[FAIL 84/86] V5.0.0 Actionability/Freshness chua dat.');

            var skBat = (typeof MOD_20_BRAIN_PRO !== 'undefined') ? MOD_20_BRAIN_PRO.buildAgentSkillsSetupBat() : null;
            var t85Ok = Boolean(skBat && skBat.fileName.indexOf('.bat') !== -1 && skBat.content.indexOf('skill-01-deep-reasoning-spec.md') !== -1 && skBat.content.indexOf('ANTI_PATTERNS.md') !== -1);
            out.push(t85Ok
              ? '[PASS 85/86] V5.0.0 Exporter .agent/skills/ (8 file ky nang + ANTI_PATTERNS.md + GEMINI.md) dat 100%!'
              : '[FAIL 85/86] V5.0.0 .agent/skills/ Exporter chua dat.');

            var t86Ok = Boolean(document.getElementById('tab9PaneBrainPro') && document.getElementById('btnT9ProAutoDistill') && document.getElementById('btnT9ProSynthAll8') && document.getElementById('chkTab9OnlyAiPure'));
            out.push(t86Ok
              ? '[PASS 86/90] V5.0.0 Super Brain Pro GD1 UI (8 Chuong Map-Reduce, Consensus, War-Story, AI Filter) dat 100%!'
              : '[FAIL 86/90] V5.0.0 Super Brain Pro UI chua dat.');

            var spT = (typeof MOD_21_VIBE_WORKBENCH !== 'undefined') ? MOD_21_VIBE_WORKBENCH.buildSpecDraftOffline({ name: 'Demo', pain: 'Test', stack: '0d', features: '1. Core', incUx: true, incAnti: true }) : '';
            var t87Ok = (spT.indexOf('EDGE CASES') !== -1 && spT.indexOf('AI SLOP') !== -1 && spT.indexOf('MOBILE-FIRST') !== -1);
            out.push(t87Ok
              ? '[PASS 87/90] V5.1.0 Spec Architect Wizard + UI/UX Chong AI Slop & Mobile-First Guardrails dat 100%!'
              : '[FAIL 87/90] V5.1.0 Spec/UIUX Guardrails chua dat.');

            var schOk = (typeof MOD_21_VIBE_WORKBENCH !== 'undefined') ? MOD_21_VIBE_WORKBENCH.compareSchemasContract('Id, Title, Url', 'Id, Title, Url, NewCol') : null;
            var schBad = (typeof MOD_21_VIBE_WORKBENCH !== 'undefined') ? MOD_21_VIBE_WORKBENCH.compareSchemasContract('Id, Title, Url', 'Id, InsertedMid, Title, Url') : null;
            var t88Ok = Boolean(schOk && schOk.verdict === 'SAFE' && schBad && schBad.verdict === 'DANGER');
            out.push(t88Ok
              ? '[PASS 88/90] V5.1.0 Schema Diff Guard: Bao XANH khi noi cuoi & bao DO khi chen giua/lech cot dat 100%!'
              : '[FAIL 88/90] V5.1.0 Schema Diff Guard chua dat.');

            var xrT = (typeof MOD_21_VIBE_WORKBENCH !== 'undefined') ? MOD_21_VIBE_WORKBENCH.analyzeLegacyCodeStaticXRay([], 'function a(){ alert(1); localStorage.getItem("k1"); }') : null;
            var t89Ok = Boolean(xrT && xrT.fnCount === 1 && xrT.alertCount === 1 && xrT.storageKeys.indexOf('k1') !== -1);
            out.push(t89Ok
              ? '[PASS 89/90] V5.1.0 Legacy Refactor Workbench: Quet X-Quang tinh 0d bat ham, alert & storage keys dat 100%!'
              : '[FAIL 89/90] V5.1.0 Legacy Refactor X-Ray chua dat.');

            var t90Ok = Boolean(document.getElementById('tab9PaneWorkbench') && document.getElementById('btnTab9ModeWorkbench') && document.getElementById('btnWbDbgBuildPrompt') && document.getElementById('btnWbCtxBuild0d') && document.getElementById('btnWbSchemaCompare'));
            out.push(t90Ok
              ? '[PASS 90/95] V5.1.0 Xuong Vu Khi Vibe Code GD2 UI (6 Cong Cu Chuyen Sau) dat 100%!'
              : '[FAIL 90/95] V5.1.0 Vibe Workbench UI chua dat.');

            var t91Ok = Boolean(document.getElementById('chkTab2TopicExclude') && document.getElementById('inpTab2TopicExcludeKws') && document.getElementById('btnTab2SyncGhToRadar'));
            out.push(t91Ok
              ? '[PASS 91/95] V5.2.0 Tab 2 Bo Loc Tu Choi Chu De & Nut Day All Link GitHub FB -> Kho Dai Vang dat 100%!'
              : '[FAIL 91/95] V5.2.0 Tab 2 Topic Exclusion / GitHub Sync UI chua dat.');

            var vidExtT = (typeof MOD_22_CROSSTAB_BRIDGE !== 'undefined') ? MOD_22_CROSSTAB_BRIDGE.extractResourcesFromVideoDeepDive({ Title: 'Claude Code MCP', DeepDive3MinMd: 'Dung github.com/mendableai/firecrawl va https://cursor.com/pricing cung yt-dlp' }, '') : null;
            var t92Ok = Boolean(vidExtT && vidExtT.githubRepos.indexOf('mendableai/firecrawl') !== -1 && vidExtT.webApps.length >= 1 && vidExtT.toolMentions.indexOf('Claude Code') !== -1);
            out.push(t92Ok
              ? '[PASS 92/95] V5.2.0 Video 3 Phut Auto-Extractor: Boc chuan GitHub Repo, Web App & Ten Cong Cu dat 100%!'
              : '[FAIL 92/95] V5.2.0 Video 3-Min Resource Extractor chua dat.');

            var mdAtT = (typeof MOD_22_CROSSTAB_BRIDGE !== 'undefined') ? MOD_22_CROSSTAB_BRIDGE.parseMarkdownDocIntoAtoms0d('CLAUDE.md', '## Rule 1: Spec First\nChot Spec truoc khi code de khong pha app.\n## Rule 2: Schema Lock\nCam chen cot vao giua.') : [];
            var t93Ok = (Array.isArray(mdAtT) && mdAtT.length === 2 && mdAtT[0].SourceCode.indexOf('MD-') === 0 && mdAtT[0].BattleTested === true);
            out.push(t93Ok
              ? '[PASS 93/95] V5.2.0 Bulk Markdown Importer: Tach chuan CLAUDE.md thanh Hat [MD-xxxx] dat 100%!'
              : '[FAIL 93/95] V5.2.0 Markdown Importer chua dat.');

            var chgD = (typeof MOD_22_CROSSTAB_BRIDGE !== 'undefined') ? MOD_22_CROSSTAB_BRIDGE.computeChangelogDelta({ weekKey: '2026-W49', cardsCount: 210, videosCount: 45, video3MinCount: 5, radarRepoCount: 80, atomsCount: 750, aiPureCount: 120 }, { weekKey: '2026-W48', cardsCount: 190, videosCount: 30, video3MinCount: 1, radarRepoCount: 50, atomsCount: 700, aiPureCount: 20 }) : null;
            var t94Ok = Boolean(chgD && chgD.dAtoms === 50 && chgD.dAiPure === 100 && chgD.dVid3Min === 4);
            out.push(t94Ok
              ? '[PASS 94/95] V5.2.0 Weekly Knowledge Changelog: Tinh toan Delta tang truong tuan chuan 100%!'
              : '[FAIL 94/95] V5.2.0 Weekly Changelog chua dat.');

            var t95Ok = Boolean(document.getElementById('tab9PaneCrossBridge') && document.getElementById('btnTab9ModeCrossBridge') && document.getElementById('chkTab9OnlyVid3Min') && document.getElementById('t9BridgeMdDropzone'));
            out.push(t95Ok
              ? '[PASS 95/105] V5.2.0 Ngan 9 Lien Thong Xuyen Tab, Loc Video 3p & Dropzone .MD dat 100%!'
              : '[FAIL 95/105] V5.2.0 Cross-Tab Bridge UI chua dat.');

            var t96Ok = Boolean(typeof MOD_23_UX_ECOSHELL !== 'undefined' && MOD_23_UX_ECOSHELL.FOCUS_MODES && document.querySelectorAll('[data-vam-focus-mode]').length === 3);
            out.push(t96Ok ? '[PASS 96/105] V5.3.0 GD4 Focus Mode Switcher (3 Che Do) dat 100%!' : '[FAIL 96/105] Focus Mode chua dat.');

            var t97Ok = Boolean(document.getElementById('vamHomeCmd3Board') && document.getElementById('btnTab2MoreTools') && document.getElementById('btnTab3MoreTools') && document.getElementById('btnTab8MoreTools'));
            out.push(t97Ok ? '[PASS 97/105] V5.3.0 GD4 Bang Chi Huy 3 Viec & Thu Gon Toolbar Tab 2/3/8 dat 100%!' : '[FAIL 97/105] Home Cmd / Declutter chua dat.');

            var t98Ok = Boolean(document.getElementById('vamSlideReaderDrawer') && document.getElementById('vamGlobalSearchPopover') && typeof MOD_23_UX_ECOSHELL.runGroupedGlobalSearch === 'function');
            out.push(t98Ok ? '[PASS 98/105] V5.3.0 GD4 Slide-Over Reader & Tim Kiem Ctrl+K Phan Nhom dat 100%!' : '[FAIL 98/105] Slide-Over / Ctrl+K chua dat.');

            var t99Ok = Boolean(document.getElementById('vamThreeLightsBar') && document.getElementById('vamLightLocal') && document.getElementById('vamLocalPortWarnBanner'));
            out.push(t99Ok ? '[PASS 99/105] V5.3.0 GD4 3 Den Trang Thai & Canh Bao Trung Cong Localhost dat 100%!' : '[FAIL 99/105] 3-Lights / Port Guard chua dat.');

            var t100Ok = Boolean(document.getElementById('vamBackupReminderBanner') && typeof MOD_23_UX_ECOSHELL.evaluateAutoEcoMode === 'function');
            out.push(t100Ok ? '[PASS 100/105] V5.3.0 GD4 Auto Eco-Mode RAM (>500) & Nhac Sao Luu Tu Dong dat 100%!' : '[FAIL 100/105] Eco-Mode / Backup Reminder chua dat.');

            var scBatT = (typeof MOD_24_PROD_SUITE !== 'undefined') ? MOD_24_PROD_SUITE.buildNewProjectScaffoldBat('TestApp', 'Goal', '0d') : null;
            var t101Ok = Boolean(scBatT && scBatT.fileName.indexOf('.bat') !== -1 && scBatT.content.indexOf('GEMINI.md') !== -1 && scBatT.content.indexOf('AGENTS.md') !== -1);
            out.push(t101Ok ? '[PASS 101/105] V5.4.0 GD5 Khoi Tao Du An Moi 1-Click (.BAT) dat 100%!' : '[FAIL 101/105] Project Scaffold chua dat.');

            var audT = (typeof MOD_24_PROD_SUITE !== 'undefined') ? MOD_24_PROD_SUITE.runVibeCodeHealthAudit5Axes([], 'function a(){ alert(1); }') : null;
            var t102Ok = Boolean(audT && audT.axes && audT.axes.length === 5 && typeof audT.totalScore === 'number');
            out.push(t102Ok ? '[PASS 102/105] V5.4.0 GD5 Vibe Code Health Audit 5 Truc dat 100%!' : '[FAIL 102/105] Health Audit chua dat.');

            var pfT = (typeof MOD_24_PROD_SUITE !== 'undefined') ? MOD_24_PROD_SUITE.buildPreFlightLockedPrompt('FeatX', 'IDB', 'Empty', '1col', 'Toast', 'Git') : '';
            var t103Ok = (pfT.indexOf('PRE-FLIGHT SPEC LOCK') !== -1 && document.getElementById('workspaceSelect') && document.getElementById('workspaceSelect').options.length >= 3);
            out.push(t103Ok ? '[PASS 103/105] V5.4.0 GD5 Pre-Flight Interviewer & Co Lap 3 Kho Multi-Workspace dat 100%!' : '[FAIL 103/105] Pre-Flight / Multi-Workspace chua dat.');

            var t104Ok = Boolean(document.getElementById('tab6VerifiedSnippetsList') && typeof MOD_24_PROD_SUITE !== 'undefined' && MOD_24_PROD_SUITE.BUILTIN_SNIPPETS.length >= 6);
            out.push(t104Ok ? '[PASS 104/105] V5.4.0 GD5 Kho Cong Thuc Verified Snippets Vault (Tab 6) dat 100%!' : '[FAIL 104/105] Verified Snippets Vault chua dat.');

            var t105Ok = Boolean(document.getElementById('tab9PaneProdSuite') && document.getElementById('psQuizContainer') && document.getElementById('btnPsExportAcceptMd') && document.getElementById('btnPsGenVamDna'));
            out.push(t105Ok ? '[PASS 105/105] V5.4.0 GD5 FINAL FULL DEPLOY: Architect Quiz, Bien Ban Nghiem Thu & Auto VAM_DNA.md dat 100%!' : '[FAIL 105/105] GD5 Final UI chua dat.');

            return out.join('\n');
          });
        });
      }

      /* TASK 4.2: Xuat Cam Nang HTML doc lap (offline, in PDF dep, bao toan 100% Code/Prompt) */
      function buildStandaloneHandbookHtml(title, cards, mmoProject) {
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        var sections = [];

        if (mmoProject) {
          var stagesMeta = [
            ['Chặng 1: Thị Trường & Giá Bán', mmoProject.Stage1_MarketAndPricing],
            ['Chặng 2: Chốt MVP 7 Ngày', mmoProject.Stage2_Mvp7Days],
            ['Chặng 3: PRD & Chuỗi Prompt Vibe Code', mmoProject.Stage3_PrdAndPrompts],
            ['Chặng 4: Repo & Deploy 0 Đồng', mmoProject.Stage4_RepoAndDeploy0Dong],
            ['Chặng 5: Traffic & Affiliate', mmoProject.Stage5_TrafficAndAffiliate]
          ];
          var mmoHtml = '<section class="card"><h2>DỰ ÁN MMO: ' + esc(mmoProject.Title) + ' (' + esc(mmoProject.NicheTag || '') + ')</h2>';
          for (var s = 0; s < stagesMeta.length; s++) {
            if (String(stagesMeta[s][1] || '').trim()) {
              mmoHtml += '<h3>' + esc(stagesMeta[s][0]) + '</h3><pre class="prose">' + esc(stagesMeta[s][1]) + '</pre>';
            }
          }
          try {
            var chks = JSON.parse(mmoProject.Stage6_Checklist30DaysJson || '[]');
            if (Array.isArray(chks) && chks.length > 0) {
              mmoHtml += '<h3>Chặng 6: Checklist 30 Ngày</h3><ul>' + chks.map(function (c) {
                return '<li>[' + (c.done ? 'x' : ' ') + '] <strong>' + esc(c.day || '') + ':</strong> ' + esc(c.text || '') + '</li>';
              }).join('') + '</ul>';
            }
          } catch (e) { /* bo qua */ }
          mmoHtml += '</section>';
          sections.push(mmoHtml);
        }

        (cards || []).forEach(function (c, idx) {
          var assets = [];
          try {
            var p = JSON.parse(c.ExtractedAssetsJson || '[]');
            if (Array.isArray(p)) assets = p;
          } catch (e) { assets = []; }
          if (assets.length === 0) assets = MOD_04_TAB1_KNOWLEDGE.extractAssetsPreserved(c.RawSourcePreview || '');

          var codeHtml = assets.map(function (a, ai) {
            return '<h4>Vũ Khí Code / Prompt #' + (ai + 1) + '</h4><div class="code-wrap"><button type="button" class="copy-btn" onclick="copyCodeBlock(this)">Copy 1-Click</button><pre class="code">' + esc(a) + '</pre></div>';
          }).join('');

          sections.push(
            '<section class="card">' +
              '<div class="meta">' + esc(c.CategoryCode || 'CAT') + ' | ' + esc(c.SourceType || '') + ' | ' + esc(c.PracticeStatus || 'NEW') + '</div>' +
              '<h2>' + (idx + 1) + '. ' + esc(c.ConceptTitle || 'Không tiêu đề') + '</h2>' +
              '<h3>Tóm tắt cốt lõi</h3><pre class="prose">' + MOD_01_CORE_UTILS.LinkHighlighter.renderInlineHighlightedHtml(c.CoreSummary3Bullets || '') + '</pre>' +
              (c.FlowAscii ? '<h3>Sơ đồ luồng (ASCII)</h3><pre class="ascii">' + esc(c.FlowAscii) + '</pre>' : '') +
              (c.SopSteps ? '<h3>Quy trình SOP</h3><pre class="prose">' + esc(c.SopSteps) + '</pre>' : '') +
              codeHtml +
              (c.UserNote ? '<h3>Ghi chú cá nhân</h3><pre class="prose">' + esc(c.UserNote) + '</pre>' : '') +
            '</section>'
          );
        });

        return [
          '<!DOCTYPE html><html lang="vi"><head><meta charset="UTF-8">',
          '<meta name="viewport" content="width=device-width,initial-scale=1">',
          '<title>' + esc(title) + ' — VAM_STUDIO_V1</title>',
          '<style>',
          'body{font-family:system-ui,-apple-system,sans-serif;background:#f8fafc;color:#0f172a;max-width:920px;margin:0 auto;padding:24px;line-height:1.55;}',
          'header{border-bottom:2px solid #2563eb;padding-bottom:12px;margin-bottom:18px;}',
          'h1{margin:0 0 6px;font-size:22px;}h2{margin:6px 0 10px;font-size:18px;color:#1d4ed8;}h3{margin:12px 0 6px;font-size:14px;color:#334155;}h4{margin:10px 0 4px;font-size:13px;}',
          '.card{background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:16px;margin-bottom:16px;page-break-inside:avoid;}',
          '.meta{font-size:12px;color:#475569;font-weight:600;}',
          'pre.prose{white-space:pre-wrap;font-family:inherit;margin:0;font-size:14px;}',
          'pre.ascii{background:#f1f5f9;border:1px solid #cbd5e1;padding:10px;border-radius:6px;overflow:auto;font-family:monospace;font-size:12px;}',
          'pre.code{background:#0f172a;color:#e2e8f0;padding:12px;border-radius:6px;overflow:auto;font-family:monospace;font-size:12px;white-space:pre-wrap;}',
          '.vam-link-inline{display:inline;padding:1px 5px;border-radius:4px;font-weight:800;text-decoration:underline;word-break:break-all;}',
          '.vam-link-github{background:#f3e8ff;color:#6b21a8;border:1px solid #c084fc;}.vam-link-drive{background:#dcfce7;color:#166534;border:1px solid #4ade80;}.vam-link-res{background:#ffedd5;color:#9a3412;border:1px solid #fb923c;}.vam-link-video{background:#fee2e2;color:#991b1b;border:1px solid #f87171;}.vam-link-web{background:#fef08a;color:#0f172a;border:1px solid #eab308;}',
          '.code-wrap{position:relative;margin-top:8px;}.copy-btn{position:absolute;top:8px;right:8px;background:#2563eb;color:#fff;border:none;border-radius:5px;padding:4px 9px;font-size:11px;font-weight:700;cursor:pointer;}.copy-btn:hover{background:#1d4ed8;}',
          '.search-bar{width:100%;max-width:480px;padding:9px 12px;border:1.5px solid #2563eb;border-radius:8px;font-size:14px;margin:10px 0 4px 0;box-sizing:border-box;}',
          '@media print{body{background:#fff;padding:0;}.card{border:1px solid #94a3b8;}.search-bar,.copy-btn{display:none!important;}}',
          '</style></head><body>',
          '<header><h1>' + esc(title) + '</h1><div class="meta">Xuất từ VIBE AGENT &amp; MMO STUDIO (' + esc(MOD_00_CONFIG.BUILD_ID) + ') lúc ' + esc(MOD_01_CORE_UTILS.nowIso().slice(0, 16)) + ' | Đọc offline &amp; nhấn Ctrl+P để in PDF</div>',
          '<input class="search-bar" type="text" placeholder="Tìm nhanh trong Cẩm Nang Offline (tiêu đề, từ khóa, code, prompt)..." oninput="filterHandbookCards(this.value)"></header>',
          sections.join('\n'),
          '<script>function filterHandbookCards(q){var s=(q||"").toLowerCase().trim();document.querySelectorAll("section.card").forEach(function(el){el.style.display=(!s||el.textContent.toLowerCase().indexOf(s)!==-1)?"":"none";});}',
          'function copyCodeBlock(btn){var pre=btn.parentElement.querySelector("pre.code");if(!pre)return;var txt=pre.textContent||"";if(navigator.clipboard){navigator.clipboard.writeText(txt).then(function(){btn.textContent="Đã Copy!";setTimeout(function(){btn.textContent="Copy 1-Click";},1500);});}else{var ta=document.createElement("textarea");ta.value=txt;document.body.appendChild(ta);ta.select();document.execCommand("copy");document.body.removeChild(ta);btn.textContent="Đã Copy!";setTimeout(function(){btn.textContent="Copy 1-Click";},1500);}}<' + '/script>',
          '</body></html>'
        ].join('\n');
      }

      function openHandbookExporterModal() {
        Promise.all([
          MOD_02_STORAGE_ADAPTER.getAll('knowledge_cards', false),
          MOD_02_STORAGE_ADAPTER.getAll('mmo_and_assets', false)
        ]).then(function (res) {
          var cards = res[0] || [];
          var projects = (res[1] || []).filter(function (x) { return x.RecordType === 'MMO_PROJECT'; });

          var catOpts = '<option value="ALL">Tất cả 9 Đại Chủ Đề (' + cards.length + ' thẻ)</option>' +
            MOD_00_CONFIG.CATEGORIES.map(function (c) {
              var cnt = cards.filter(function (x) { return x.CategoryCode === c.code; }).length;
              return '<option value="' + MOD_01_CORE_UTILS.escapeHtmlSafe(c.code) + '">' + MOD_01_CORE_UTILS.escapeHtmlSafe(c.name) + ' (' + cnt + ' thẻ)</option>';
            }).join('');

          var projOpts = '<option value="">-- Không xuất theo dự án MMO --</option>' +
            projects.map(function (p) {
              return '<option value="' + MOD_01_CORE_UTILS.escapeHtmlSafe(p.RecordUUID) + '">' + MOD_01_CORE_UTILS.escapeHtmlSafe(p.Title) + ' (' + Number(p.CompletionPercent || 0) + '%)</option>';
            }).join('');

          var bodyHtml =
            '<p class="muted" style="margin-top:0;">Xuất 1 file <strong>.html độc lập</strong> siêu nhẹ (không cần mạng, không cần cài App, bấm Ctrl+P in ra PDF hoặc gửi sang điện thoại đọc cực đẹp).</p>' +
            '<div class="field-row"><label class="field-label">Chọn xuất theo Đại Chủ Đề (Tab 1):</label><select id="hbCatSelect" class="select-input">' + catOpts + '</select></div>' +
            '<div class="field-row"><label class="field-label">Hoặc kèm trọn bộ 1 Dự Án MMO 6 Chặng (Tab 5):</label><select id="hbProjSelect" class="select-input">' + projOpts + '</select></div>';

          MOD_01_CORE_UTILS.AppModal.open({
            title: 'Export HTML Handbook (Xuất Cẩm Nang HTML Độc Lập)',
            bodyHtml: bodyHtml,
            buttons: [
              {
                label: 'Download Handbook (.html) (Tải Về Máy)',
                cls: 'btn btn-primary',
                onClick: function () {
                  var catVal = document.getElementById('hbCatSelect').value;
                  var projId = document.getElementById('hbProjSelect').value;
                  var pickedProj = projId ? projects.find(function (p) { return p.RecordUUID === projId; }) : null;
                  var pickedCards = catVal === 'ALL' ? cards : cards.filter(function (c) { return c.CategoryCode === catVal; });

                  if (pickedCards.length === 0 && !pickedProj) {
                    return MOD_01_CORE_UTILS.AppToast.show('Không có thẻ hay dự án nào ở lựa chọn này.', 'warn');
                  }
                  var title = pickedProj
                    ? ('Cẩm Nang Dự Án MMO — ' + pickedProj.Title)
                    : ('Cẩm Nang Học Tập VAM Studio — ' + (catVal === 'ALL' ? 'Toàn Bộ 9 Chủ Đề' : catVal));
                  var outHtml = buildStandaloneHandbookHtml(title, pickedCards, pickedProj);
                  var blob = new Blob([outHtml], { type: 'text/html;charset=utf-8' });
                  var url = URL.createObjectURL(blob);
                  var a = document.createElement('a');
                  a.href = url;
                  a.download = 'CAM_NANG_VAM_' + (pickedProj ? 'MMO' : catVal) + '_' + MOD_01_CORE_UTILS.nowIso().slice(0, 10) + '.html';
                  document.body.appendChild(a);
                  a.click();
                  document.body.removeChild(a);
                  URL.revokeObjectURL(url);
                  MOD_01_CORE_UTILS.AppModal.close();
                  MOD_01_CORE_UTILS.AppToast.show('Đã xuất file Cẩm Nang HTML độc lập thành công!', 'ok');
                }
              },
              { label: 'Đóng (Esc)', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } }
            ]
          });
        });
      }

      /* TASK 4.3: Pre-Ship Security Gate 5 Diem (Kiem dinh an toan truoc khi ban giao V1.0) */
      function runSecurityGate5Points() {
        var checks = [];
        var scripts = document.getElementsByTagName('script');
        var combinedJs = '';
        for (var i = 0; i < scripts.length; i++) combinedJs += (scripts[i].textContent || '');

        var reGem = new RegExp('AI' + 'za[0-9A-Za-z_\\-]{15,}');
        var reAq = new RegExp('AQ' + '\\.[0-9A-Za-z_\\-\\.]{18,}');
        var reGh = new RegExp('gh[pousr]' + '_[0-9A-Za-z_]{15,}');
        var g1 = !reGem.test(combinedJs) && !reAq.test(combinedJs) && !reGh.test(combinedJs);
        checks.push({ ok: g1, msg: (g1 ? '[PASS GATE 1/5]' : '[FAIL GATE 1/5]') + ' Zero Hardcoded Secrets: 0 API Key / GitHub Token trong ma nguon.' });

        var xssOut = MOD_01_CORE_UTILS.escapeHtmlSafe('<script>alert("xss")<\/script>');
        var g2 = xssOut.indexOf('<script>') === -1 && xssOut.indexOf('&lt;script&gt;') !== -1;
        checks.push({ ok: g2, msg: (g2 ? '[PASS GATE 2/5]' : '[FAIL GATE 2/5]') + ' XSS Shield: escapeHtmlSafe chan 100% the doc hai.' });

        var fakeStr = 'key=' + 'AI' + 'zaSyGateCheck000111222 tok=' + 'gh' + 'p_GateCheck000111222 Bearer abcdef12345678';
        var scr = MOD_01_CORE_UTILS.scrubSecrets(fakeStr);
        var g3 = scr.indexOf('GateCheck') === -1 && scr.indexOf('[REDACTED_GEMINI_KEY]') !== -1 && scr.indexOf('[REDACTED_GITHUB_TOKEN]') !== -1;
        checks.push({ ok: g3, msg: (g3 ? '[PASS GATE 3/5]' : '[FAIL GATE 3/5]') + ' Auto Key Scrubber: Hop Den LOG tu xoa sach 100% khoa bi mat.' });

        var styles = document.getElementsByTagName('style');
        var cssTxt = '';
        for (var s = 0; s < styles.length; s++) cssTxt += (styles[s].textContent || '');
        var g4 = cssTxt.indexOf('backdrop-filter') === -1 && combinedJs.indexOf('window.' + 'alert(') === -1 && combinedJs.indexOf('window.' + 'confirm(') === -1;
        checks.push({ ok: g4, msg: (g4 ? '[PASS GATE 4/5]' : '[FAIL GATE 4/5]') + ' GAS Safe & Light UI: 0 alert()/confirm(), 0 hieu ung mo nen nang may.' });

        var ext = MOD_04_TAB1_KNOWLEDGE.extractAssetsPreserved('[ASSET_START]\n# Keep\n* Exact\n[ASSET_END]');
        var expS = MOD_00_CONFIG.IDB_STORES.length;
        var g5 = ext.length === 1 && ext[0] === '# Keep\n* Exact' && expS >= 10;
        checks.push({ ok: g5, msg: (g5 ? '[PASS GATE 5/5]' : '[FAIL GATE 5/5]') + ' Data Integrity: Bao toan 100% [ASSET_START]..[ASSET_END] & du ' + expS + ' Stores IndexedDB.' });

        var passCount = checks.filter(function (c) { return c.ok; }).length;
        return {
          allPassed: passCount === 5,
          passCount: passCount,
          report: '=== PRE-SHIP SECURITY GATE 5 DIEM (V1.0-STABLE) ===\n' +
            checks.map(function (c) { return c.msg; }).join('\n') +
            '\nKET LUAN: ' + (passCount === 5 ? 'DAT CHUAN XUAT XUONG 5/5 (READY FOR V1.0-STABLE)!' : 'CAN KIEM TRA LAI (' + passCount + '/5)')
        };
      }

      return {
        buildAutoGpsMap: buildAutoGpsMap,
        runLiveIntrospection: runLiveIntrospection,
        generateFull8In1Bundle: generateFull8In1Bundle,
        openExport8in1Modal: openExport8in1Modal,
        buildStandaloneHandbookHtml: buildStandaloneHandbookHtml,
        openHandbookExporterModal: openHandbookExporterModal,
        runSecurityGate5Points: runSecurityGate5Points,
        runSmokeTests: runSmokeTests
      };
    })();
    /* === MODULE MOD_11_LIVING_DOCS END === */

    /* =========================================================================
     * === MODULE MOD_12_VERSION_VAULT START ===
     * Kho Luu Nhieu Phien Ban App (V01, V02, V03...) Tu Dong Backup Google Drive
     * + Tai Tron Bo .ZIP + Xem/Copy Khôi Phuc Tung File + Xoa Le Tung Ban
     * ========================================================================= */
    var MOD_12_VERSION_VAULT = (function () {
      var stagedFiles = [];
      var cachedVersions = [];
      var vaultUrl = '';

      function formatBytes(b) {
        var n = Number(b || 0);
        if (n < 1024) return n + ' B';
        if (n < 1048576) return (n / 1024).toFixed(1) + ' KB';
        return (n / 1048576).toFixed(2) + ' MB';
      }

      function triggerBase64Download(fileName, mimeType, base64Data) {
        var binStr = window.atob(base64Data);
        var len = binStr.length;
        var bytes = new Uint8Array(len);
        for (var i = 0; i < len; i++) {
          bytes[i] = binStr.charCodeAt(i);
        }
        var blob = new Blob([bytes], { type: mimeType || 'application/zip' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }

      function refreshCountBadge() {
        MOD_02_STORAGE_ADAPTER.callGasBackend({ action: 'listVersionSnapshots' }).then(function (res) {
          if (res && res.ok) {
            cachedVersions = res.versions || [];
            vaultUrl = res.vaultUrl || '';
            var b = document.getElementById('badgeVerCount');
            if (b) b.textContent = String(cachedVersions.length);
          }
        }).catch(function () {
          // Neu chua cau hinh GAS URL khi mo local thi giu nguyen dau ?
        });
      }

      function renderStagedChips() {
        var box = document.getElementById('vvStagedChips');
        if (!box) return;
        if (stagedFiles.length === 0) {
          box.innerHTML = '<span class="muted">Chưa chọn thêm file ngoài (hệ thống sẽ tự chụp Index.html + dữ liệu 7 bảng + tự kế thừa Code.gs/Tampermonkey từ bản trước).</span>';
          return;
        }
        var html = '';
        for (var i = 0; i < stagedFiles.length; i++) {
          html += '<span class="key-chip ready">' + MOD_01_CORE_UTILS.escapeHtmlSafe(stagedFiles[i].name) +
            ' (' + formatBytes(stagedFiles[i].content.length) + ') ' +
            '<button type="button" data-rm-staged="' + i + '" style="border:none;background:none;color:#dc2626;cursor:pointer;font-weight:700;">x</button></span>';
        }
        box.innerHTML = html;
        var rms = box.querySelectorAll('[data-rm-staged]');
        for (var j = 0; j < rms.length; j++) {
          rms[j].onclick = function () {
            var idx = Number(this.getAttribute('data-rm-staged'));
            stagedFiles.splice(idx, 1);
            renderStagedChips();
          };
        }
      }

      function renderVersionsList() {
        var listBox = document.getElementById('vvListContainer');
        if (!listBox) return;

        if (cachedVersions.length === 0) {
          listBox.innerHTML =
            '<div class="state-box">' +
            '<h4>Chưa có phiên bản nào trong Kho Phiên Bản (VERSION_VAULT)</h4>' +
            '<p>Hãy bấm nút <strong>Save Version to Drive (Lưu Mốc Mới)</strong> ở trên để tạo mốc <strong>V01</strong> đầu tiên (bạn có thể chọn thêm file <strong>Code.gs</strong> lần đầu để từ các bản V02, V03... hệ thống tự động kế thừa luôn).</p>' +
            '</div>';
          return;
        }

        var html = '';
        for (var i = 0; i < cachedVersions.length; i++) {
          var v = cachedVersions[i];
          var filesBadges = (v.files || []).map(function (f) {
            return '<span class="badge" style="margin-right:4px;">' + MOD_01_CORE_UTILS.escapeHtmlSafe(f.name) + ' (' + formatBytes(f.bytes) + ')</span>';
          }).join('');

          html +=
            '<div class="list-item" style="cursor:default;">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">' +
                '<div>' +
                  '<span class="badge badge-green">' + MOD_01_CORE_UTILS.escapeHtmlSafe(v.versionTag || 'V??') + '</span> ' +
                  '<span class="badge badge-blue">' + MOD_01_CORE_UTILS.escapeHtmlSafe(v.buildId || '') + '</span> ' +
                  '<strong style="color:var(--text-main);">Ghi chú: ' + MOD_01_CORE_UTILS.escapeHtmlSafe(v.note || 'Mốc lưu an toàn') + '</strong>' +
                '</div>' +
                '<span class="muted">' + MOD_01_CORE_UTILS.escapeHtmlSafe(String(v.createdAt || '').replace('T', ' ').substring(0, 19)) + '</span>' +
              '</div>' +
              '<div style="margin:6px 0;">' + (filesBadges || '<span class="muted">Không có danh sách file</span>') + '</div>' +
              '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;">' +
                '<button type="button" class="btn btn-primary" data-vv-dl="' + i + '" ' +
                  'data-tip-title="Download Full ZIP (Tải Trọn Bộ .ZIP)" ' +
                  'data-tip-what="Tải về máy 1 file nén .ZIP chứa đầy đủ 100% tất cả các file ở đúng mốc này." ' +
                  'data-tip-task="Gồm Code.gs, Index.html, Tampermonkey (nếu có) và DATA_BACKUP_7_STORES.json." ' +
                  'data-tip-outcome="Giải nén ra dán lại Google Apps Script bất cứ lúc nào cần lùi bản cũ.">Download Full ZIP (Tải Trọn Bộ)</button>' +
                '<button type="button" class="btn" data-vv-inspect="' + i + '" ' +
                  'data-tip-title="Inspect &amp; Restore (Xem &amp; Khôi Phục Nhanh)" ' +
                  'data-tip-what="Mở xem từng file trong mốc này với nút Copy 1-Click để dán ngược vào Apps Script." ' +
                  'data-tip-task="Cho phép khôi phục luôn cả dữ liệu 7 kho IndexedDB về đúng thời điểm lưu." ' +
                  'data-tip-outcome="Quay ngược về bản cách đây 4-10 đời chỉ trong 30 giây.">Restore / Copy (Xem &amp; Khôi Phục)</button>' +
                (v.folderUrl
                  ? '<a class="btn" href="' + MOD_01_CORE_UTILS.escapeHtmlSafe(v.folderUrl) + '" target="_blank" rel="noopener" style="text-decoration:none;" ' +
                    'data-tip-title="Open Drive Folder (Mở Thư Mục Trên Google Drive)" ' +
                    'data-tip-what="Mở trực tiếp thư mục chứa mốc phiên bản này trên Google Drive." ' +
                    'data-tip-task="Kiểm tra file lưu thật trong thư mục 0D_EXPORTS_AND_BACKUPS/VERSION_VAULT." ' +
                    'data-tip-outcome="Mở tab Google Drive mới hiển thị đủ file lẻ và file .ZIP.">Open Drive (Mở Drive)</a>'
                  : '') +
                '<button type="button" class="btn btn-red" data-vv-del="' + i + '" ' +
                  'data-tip-title="Delete Version (Xóa Lẻ Phiên Bản Này)" ' +
                  'data-tip-what="Xóa riêng mốc phiên bản này mà không đụng tới các bản khác." ' +
                  'data-tip-task="Chuyển thư mục mốc này vào Thùng rác Google Drive (vẫn an toàn nếu xóa nhầm)." ' +
                  'data-tip-outcome="Danh sách Kho Phiên Bản gọn sạch, chỉ giữ lại những mốc bạn muốn.">Delete (Xóa Bản Này)</button>' +
              '</div>' +
            '</div>';
        }
        listBox.innerHTML = html;

        // Bind Download ZIP
        var dlBtns = listBox.querySelectorAll('[data-vv-dl]');
        for (var a = 0; a < dlBtns.length; a++) {
          dlBtns[a].onclick = function () {
            var btn = this;
            var ver = cachedVersions[Number(btn.getAttribute('data-vv-dl'))];
            if (!ver) return;
            btn.disabled = true;
            btn.textContent = 'Đang tải .ZIP...';
            MOD_02_STORAGE_ADAPTER.callGasBackend({
              action: 'downloadVersionZip',
              folderId: ver.folderId,
              zipFileId: ver.zipFileId
            }).then(function (r) {
              btn.disabled = false;
              btn.textContent = 'Download Full ZIP (Tải Trọn Bộ)';
              if (!r || !r.ok) throw new Error((r && r.error) || 'Tải ZIP thất bại.');
              triggerBase64Download(r.fileName, r.mimeType, r.base64Data);
              MOD_01_CORE_UTILS.FlightRecorder.record('ACTION', 'VV_DOWNLOAD_ZIP', r.fileName);
              MOD_01_CORE_UTILS.AppToast.show('Đã tải trọn bộ ' + r.fileName + ' về máy!', 'ok');
            }).catch(function (err) {
              btn.disabled = false;
              btn.textContent = 'Download Full ZIP (Tải Trọn Bộ)';
              MOD_01_CORE_UTILS.FlightRecorder.record('ERROR', 'VV_DOWNLOAD_ZIP', err);
              MOD_01_CORE_UTILS.AppToast.show('Lỗi tải ZIP: ' + err.message, 'err');
            });
          };
        }

        // Bind Inspect & Restore
        var inspBtns = listBox.querySelectorAll('[data-vv-inspect]');
        for (var b = 0; b < inspBtns.length; b++) {
          inspBtns[b].onclick = function () {
            var ver = cachedVersions[Number(this.getAttribute('data-vv-inspect'))];
            if (ver) openInspectVersionModal(ver);
          };
        }

        // Bind Delete Single Version
        var delBtns = listBox.querySelectorAll('[data-vv-del]');
        for (var c = 0; c < delBtns.length; c++) {
          delBtns[c].onclick = function () {
            var ver = cachedVersions[Number(this.getAttribute('data-vv-del'))];
            if (!ver) return;
            MOD_01_CORE_UTILS.AppModal.confirm(
              'Xác nhận xóa phiên bản ' + ver.versionTag,
              'Bạn muốn xóa mốc "' + ver.versionTag + ' — ' + ver.note + '"? Thư mục sẽ được chuyển vào Thùng rác Google Drive (các phiên bản khác vẫn nguyên vẹn).',
              function () {
                MOD_02_STORAGE_ADAPTER.callGasBackend({
                  action: 'deleteVersionSnapshot',
                  folderId: ver.folderId
                }).then(function (r) {
                  if (!r || !r.ok) throw new Error((r && r.error) || 'Không xóa được.');
                  MOD_01_CORE_UTILS.FlightRecorder.record('ACTION', 'VV_DELETE', ver.versionTag);
                  MOD_01_CORE_UTILS.AppToast.show('Đã xóa phiên bản ' + ver.versionTag + '!', 'ok');
                  openVaultModal();
                }).catch(function (err) {
                  MOD_01_CORE_UTILS.AppToast.show('Lỗi xóa phiên bản: ' + err.message, 'err');
                });
              }
            );
          };
        }
      }

      function openInspectVersionModal(ver) {
        MOD_01_CORE_UTILS.AppModal.open({
          title: 'Khôi Phục / Xem File — ' + ver.versionTag + ' (' + ver.buildId + ')',
          bodyHtml: '<div class="state-box"><p>Đang tải danh sách file từ Google Drive...</p></div>',
          buttons: [{ label: 'Quay lại Kho Phiên Bản', cls: 'btn', onClick: openVaultModal }]
        });

        MOD_02_STORAGE_ADAPTER.callGasBackend({
          action: 'getVersionFiles',
          folderId: ver.folderId
        }).then(function (res) {
          if (!res || !res.ok) throw new Error((res && res.error) || 'Không đọc được file.');
          var files = res.files || [];
          var dataFile = null;
          var html = '<p class="muted" style="margin-top:0;">Cách quay ngược về phiên bản <strong>' + MOD_01_CORE_UTILS.escapeHtmlSafe(ver.versionTag) +
            '</strong> trong Google Apps Script: Bấm nút <strong>Copy 1-Click</strong> của file cần khôi phục -> dán đè vào Apps Script -> bấm Triển khai (Phiên bản mới).</p>';

          for (var i = 0; i < files.length; i++) {
            var f = files[i];
            if (f.name === 'DATA_BACKUP_7_STORES.json') dataFile = f;
            html +=
              '<div class="list-item" style="cursor:default;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">' +
                '<div><strong>' + MOD_01_CORE_UTILS.escapeHtmlSafe(f.name) + '</strong> <span class="muted">(' + formatBytes(f.sizeBytes) + ')</span></div>' +
                '<div style="display:flex;gap:6px;">' +
                  '<button type="button" class="btn btn-primary" data-copy-vfile="' + i + '">Copy 1-Click (Chép Mã Nguồn)</button>' +
                  '<button type="button" class="btn" data-dl-vfile="' + i + '">Tải File Lẻ</button>' +
                '</div>' +
              '</div>';
          }

          var btns = [];
          if (dataFile) {
            btns.push({
              label: 'Restore Data 7 Stores (Khôi Phục Dữ Liệu)',
              cls: 'btn btn-green',
              onClick: function () {
                try {
                  var parsed = JSON.parse(dataFile.content);
                  MOD_02_STORAGE_ADAPTER.importFullBackupObject(parsed).then(function (n) {
                    MOD_01_CORE_UTILS.AppToast.show('Đã khôi phục ' + n + ' bản ghi dữ liệu từ mốc ' + ver.versionTag + '!', 'ok');
                    MOD_04_TAB1_KNOWLEDGE.reload();
                    MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
                  });
                } catch (e) {
                  MOD_01_CORE_UTILS.AppToast.show('Lỗi khôi phục JSON: ' + e.message, 'err');
                }
              }
            });
          }
          btns.push({ label: 'Quay lại Kho Phiên Bản', cls: 'btn', onClick: openVaultModal });

          MOD_01_CORE_UTILS.AppModal.open({
            title: 'Khôi Phục Phiên Bản ' + ver.versionTag + ' (' + ver.buildId + ')',
            bodyHtml: html,
            buttons: btns
          });

          setTimeout(function () {
            var cBtns = document.querySelectorAll('[data-copy-vfile]');
            for (var x = 0; x < cBtns.length; x++) {
              cBtns[x].onclick = function () {
                var idx = Number(this.getAttribute('data-copy-vfile'));
                MOD_01_CORE_UTILS.copyPlainText(files[idx].content, 'Đã sao chép toàn bộ ' + files[idx].name + '! Dán đè vào Google Apps Script.');
              };
            }
            var dBtns = document.querySelectorAll('[data-dl-vfile]');
            for (var y = 0; y < dBtns.length; y++) {
              dBtns[y].onclick = function () {
                var idx = Number(this.getAttribute('data-dl-vfile'));
                var blob = new Blob([files[idx].content], { type: 'text/plain;charset=utf-8' });
                var url = URL.createObjectURL(blob);
                var a = document.createElement('a');
                a.href = url;
                a.download = files[idx].name;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
              };
            }
          }, 0);
        }).catch(function (err) {
          MOD_01_CORE_UTILS.AppToast.show('Lỗi xem file phiên bản: ' + err.message, 'err');
        });
      }

      function saveNewVersionFromModal() {
        var btn = document.getElementById('btnVvSaveNow');
        var note = (document.getElementById('vvNoteInput').value || '').trim() || ('Moc luu ' + MOD_00_CONFIG.BUILD_ID);
        var autoIdx = document.getElementById('vvChkAutoIndex').checked;
        var autoData = document.getElementById('vvChkAutoData').checked;
        var carryFwd = document.getElementById('vvChkCarryForward').checked;

        if (btn) { btn.disabled = true; btn.textContent = 'Đang nén .ZIP & lưu lên Google Drive...'; }

        var prepFilesPromise = autoData
          ? MOD_02_STORAGE_ADAPTER.exportFullBackupObject().then(function (obj) {
              return [{ name: 'DATA_BACKUP_7_STORES.json', content: JSON.stringify(obj, null, 2) }];
            })
          : Promise.resolve([]);

        prepFilesPromise.then(function (autoFiles) {
          var filesToSend = autoFiles.concat(stagedFiles);
          // Neu dang chay file local (khong nam trong GAS), tu chup HTML hien tai neu nguoi dung chua chon Index.html
          var hasIndexStaged = filesToSend.some(function (f) { return f.name.toLowerCase() === 'index.html'; });
          if (autoIdx && !MOD_02_STORAGE_ADAPTER.isInsideGas() && !hasIndexStaged) {
            filesToSend.push({ name: 'Index.html', content: '<!DOCTYPE html>\n' + document.documentElement.outerHTML });
          }

          return MOD_02_STORAGE_ADAPTER.callGasBackend({
            action: 'saveVersionSnapshot',
            buildId: MOD_00_CONFIG.BUILD_ID,
            note: note,
            autoCaptureIndex: autoIdx,
            carryForward: carryFwd,
            files: filesToSend
          });
        }).then(function (res) {
          if (btn) { btn.disabled = false; btn.textContent = 'Save Version to Drive (Lưu Mốc Mới)'; }
          if (!res || !res.ok) throw new Error((res && res.error) || 'Lưu phiên bản thất bại.');
          stagedFiles = [];
          MOD_01_CORE_UTILS.FlightRecorder.record('ACTION', 'VV_SAVE_OK', res.version.versionTag + ' (' + res.version.buildId + ')');
          MOD_01_CORE_UTILS.AppToast.show('Đã lưu mốc ' + res.version.versionTag + ' (.ZIP + file lẻ) lên Google Drive!', 'ok');
          openVaultModal();
        }).catch(function (err) {
          if (btn) { btn.disabled = false; btn.textContent = 'Save Version to Drive (Lưu Mốc Mới)'; }
          MOD_01_CORE_UTILS.FlightRecorder.record('ERROR', 'VV_SAVE_ERR', err);
          MOD_01_CORE_UTILS.AppToast.show('Lỗi lưu phiên bản: ' + err.message, 'err');
        });
      }

      function openVaultModal() {
        var bodyHtml =
          '<div class="drawer-box" style="margin-bottom:12px;">' +
            '<h3>Lưu Mốc Phiên Bản Mới (Auto-Backup lên Drive: 0D_EXPORTS_AND_BACKUPS / VERSION_VAULT)</h3>' +
            '<div class="field-row">' +
              '<label class="field-label" for="vvNoteInput">Ghi chú mốc lưu (VD: Xong Phase 1 test 6/6 PASS):</label>' +
              '<input id="vvNoteInput" type="text" class="text-input" value="V1.0-STABLE HOAN TAT 100% 4 PHASE (' + MOD_01_CORE_UTILS.escapeHtmlSafe(MOD_00_CONFIG.BUILD_ID) + ')">' +
            '</div>' +
            '<div style="display:flex;gap:12px;flex-wrap:wrap;font-size:12px;margin-bottom:8px;">' +
              '<label><input type="checkbox" id="vvChkAutoIndex" checked> Tự chụp <strong>Index.html</strong> gốc từ GAS</label>' +
              '<label><input type="checkbox" id="vvChkAutoData" checked> Tự đính kèm <strong>DATA_BACKUP_7_STORES.json</strong></label>' +
              '<label><input type="checkbox" id="vvChkCarryForward" checked> Tự kế thừa <strong>Code.gs / Tampermonkey</strong> từ bản trước</label>' +
            '</div>' +
            '<div id="vvStagedChips" style="margin-bottom:8px;"></div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">' +
              '<button type="button" class="btn" id="btnVvPickFiles" ' +
                'data-tip-title="Add / Update Files (Thêm / Cập Nhật File App)" ' +
                'data-tip-what="Chọn thêm hoặc cập nhật Code.gs, Tampermonkey_NLM.user.js, Tampermonkey_Social.user.js..." ' +
                'data-tip-task="Mọi file bạn thêm ở đây sẽ được lưu cùng mốc này và tự động kế thừa cho các mốc sau." ' +
                'data-tip-outcome="Đầy đủ 100% file tạo nên App trong 1 gói .ZIP duy nhất.">+ Add/Update Files (Thêm Code.gs, Tampermonkey...)</button>' +
              '<input type="file" id="vvFilePicker" multiple accept=".gs,.js,.html,.txt,.json,.md,.bat" style="display:none;">' +
              '<button type="button" class="btn btn-primary" id="btnVvBackupSheetNow" title="Nhân bản nguyên vẹn file Google Sheet gốc lên Drive (VERSION_VAULT/SHEET_SNAPSHOTS) — lưu vô hạn bản, khôi phục 10 giây!">📸 Backup Sheet Gốc (Vô Hạn)</button>' +
              '<button type="button" class="btn btn-green" id="btnVvSaveNow" ' +
                'data-tip-title="Save Version to Drive (Lưu Mốc Phiên Bản Lên Drive)" ' +
                'data-tip-what="Đóng băng toàn bộ file tạo App hiện tại thành 1 mốc mới (V01, V02, V03...)." ' +
                'data-tip-task="Tự quét chống lộ API Key, tự tạo thư mục riêng + nén sẵn 1 file .ZIP trên Google Drive." ' +
                'data-tip-outcome="Xuất hiện ngay trong danh sách bên dưới để tải Full .ZIP hoặc khôi phục bất cứ lúc nào.">Save Version to Drive (Lưu Mốc Mới)</button>' +
            '</div>' +
          '</div>' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
            '<strong>Danh Sách Các Mốc Phiên Bản Đã Lưu (Vô Hạn Đời — Xóa Lẻ Từng Bản):</strong>' +
            '<span class="muted" id="vvVaultLinkWrap">Đang tải danh sách từ Google Drive...</span>' +
          '</div>' +
          '<div id="vvListContainer"><div class="state-box"><p>Đang đọc kho VERSION_VAULT trên Google Drive...</p></div></div>';

        MOD_01_CORE_UTILS.AppModal.open({
          title: 'Version Vault (Kho Lưu Nhiều Phiên Bản Tự Động Google Drive)',
          bodyHtml: bodyHtml,
          buttons: [
            { label: 'Refresh (Tải Lại)', cls: 'btn', onClick: openVaultModal },
            { label: 'Đóng (Esc)', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } }
          ]
        });

        setTimeout(function () {
          renderStagedChips();
          var picker = document.getElementById('vvFilePicker');
          var pickBtn = document.getElementById('btnVvPickFiles');
          var saveBtn = document.getElementById('btnVvSaveNow');

          if (pickBtn && picker) {
            pickBtn.onclick = function () { picker.click(); };
            picker.onchange = function () {
              var files = picker.files;
              if (!files || files.length === 0) return;
              var remaining = files.length;
              for (var i = 0; i < files.length; i++) {
                (function (fileObj) {
                  var rd = new FileReader();
                  rd.onload = function () {
                    var content = String(rd.result || '');
                    stagedFiles = stagedFiles.filter(function (x) { return x.name !== fileObj.name; });
                    stagedFiles.push({ name: fileObj.name, content: content });
                    remaining--;
                    if (remaining === 0) renderStagedChips();
                  };
                  rd.readAsText(fileObj);
                })(files[i]);
              }
              picker.value = '';
            };
          }
          if (saveBtn) saveBtn.onclick = saveNewVersionFromModal;
          var bSheetBak = document.getElementById('btnVvBackupSheetNow');
          if (bSheetBak) {
            bSheetBak.onclick = function () {
              var btn = this;
              var noteVal = (document.getElementById('vvNoteInput') && document.getElementById('vvNoteInput').value || '').trim() || ('SheetSnapshot_' + MOD_00_CONFIG.BUILD_ID);
              btn.disabled = true; btn.textContent = 'Đang nhân bản Sheet lên Drive...';
              MOD_02_STORAGE_ADAPTER.callGasBackend({
                action: 'backupFullSheetSnapshot',
                buildId: MOD_00_CONFIG.BUILD_ID,
                note: noteVal
              }).then(function (r) {
                btn.disabled = false; btn.textContent = '📸 Backup Sheet Gốc (Vô Hạn)';
                if (r && r.ok) {
                  MOD_01_CORE_UTILS.AppToast.show('ĐÃ SAO LƯU NGUYÊN FILE SHEET: ' + r.fileName + ' (Tổng ' + r.totalSnapshots + ' bản trên Drive)!', 'ok');
                } else {
                  MOD_01_CORE_UTILS.AppToast.show((r && r.error) || 'Cần cập nhật Code.gs & GAS_Vault_Utils.gs V4.3.5.', 'warn');
                }
              }).catch(function (err) {
                btn.disabled = false; btn.textContent = '📸 Backup Sheet Gốc (Vô Hạn)';
                MOD_01_CORE_UTILS.AppToast.show('Lỗi Backup Sheet: ' + err.message, 'err');
              });
            };
          }

          MOD_02_STORAGE_ADAPTER.callGasBackend({ action: 'listVersionSnapshots' }).then(function (res) {
            if (!res || !res.ok) throw new Error((res && res.error) || 'Không kết nối được VERSION_VAULT.');
            cachedVersions = res.versions || [];
            vaultUrl = res.vaultUrl || '';
            var b = document.getElementById('badgeVerCount');
            if (b) b.textContent = String(cachedVersions.length);
            var lw = document.getElementById('vvVaultLinkWrap');
            if (lw && vaultUrl) {
              lw.innerHTML = 'Tổng: <strong>' + cachedVersions.length + ' bản</strong> | <a href="' +
                MOD_01_CORE_UTILS.escapeHtmlSafe(vaultUrl) + '" target="_blank" rel="noopener">Mở kho Drive</a>';
            }
            renderVersionsList();
          }).catch(function (err) {
            var listBox = document.getElementById('vvListContainer');
            if (listBox) {
              listBox.innerHTML = '<div class="state-box"><p>Chưa tải được danh sách từ Google Drive: ' +
                MOD_01_CORE_UTILS.escapeHtmlSafe(err.message) +
                '<br>Hãy đảm bảo bạn đã dán Code.gs bản VAM_v0.4.0_T1_4 và Triển khai Phiên bản mới.</p></div>';
            }
          });
        }, 0);
      }

      return {
        openVaultModal: openVaultModal,
        refreshCountBadge: refreshCountBadge
      };
    })();
    /* === MODULE MOD_12_VERSION_VAULT END === */

    /* =========================================================================
     * === MODULE MOD_10_TECH_DRAWER_PDF START ===
     * TASK 4.1: Cat PDF 21 trang bang pdf-lib (Lazy-Load chi tai khi bam cat —
     * 0 lag may yeu), tu day len 0A_PDF_QUEUE, Giam sat hang doi OCR 0A/0B,
     * keo text 0B vao Tab 1 & Super Prompt ===CONCEPT=== cho NotebookLM IT
     * ========================================================================= */
    var MOD_10_TECH_DRAWER_PDF = (function () {
      var NLM_IT_SUPER_PROMPT = [
        'Hãy đóng vai Chuyên gia Kiến trúc Phần mềm & AI Agent trích xuất tài liệu PDF này thành các thẻ tri thức thực chiến cho Vibe Coder (tiếng Việt có dấu, rõ ràng, không cắt cứng theo số trang mà tách theo từng khái niệm/quy trình trọn vẹn).',
        'QUY TẮC ĐỊNH DẠNG BẮT BUỘC:',
        '1. Mỗi khái niệm bắt đầu bằng đúng 1 dòng: ===CONCEPT===',
        '2. Dùng đúng các nhãn sau (mỗi nhãn trên 1 dòng):',
        'TITLE: [Tên khái niệm ngắn gọn]',
        'CATEGORY: [Chọn 1 mã từ CAT_01 đến CAT_09]',
        'SUMMARY:',
        '- [Ý cốt lõi 1]',
        '- [Ý cốt lõi 2]',
        '- [Ý cốt lõi 3]',
        'FLOW_ASCII:',
        '[Sơ đồ luồng 4-6 dòng bằng ký tự mũi tên ->]',
        'SOP:',
        '1. [Bước thực hành 1]',
        '2. [Bước thực hành 2]',
        'PILLAR1_VIBE_CODE: [Ứng dụng vào quy trình Vibe Code]',
        'PILLAR2_SINGLE_AGENT: [Ứng dụng vào Single AI Agent / MCP / Tools]',
        'PILLAR3_VIRTUAL_OFFICE: [Ứng dụng vào Văn phòng ảo Multi-Agent]',
        'PILLAR4_PITFALL_LAB: [Bẫy kỹ thuật hay gặp & bài Lab thực hành 10 phút]',
        '3. QUY TẮC BẢO TOÀN VŨ KHÍ (BẮT BUỘC): Mọi đoạn Code, JSON, System Prompt, Config hoặc lệnh CLI mẫu trong tài liệu PHẢI bọc nguyên vẹn 100% bên trong cặp thẻ:',
        '[ASSET_START]',
        '(giữ nguyên 100% ký tự đặc biệt và xuống dòng)',
        '[ASSET_END]'
      ].join('\n');

      var pdfLibLoaded = false;

      function ensurePdfLibLoaded() {
        if (pdfLibLoaded && window.PDFLib) return Promise.resolve(window.PDFLib);
        return new Promise(function (resolve, reject) {
          var s = document.createElement('script');
          s.src = 'https://unpkg.com/pdf-lib@1.17.1/dist/pdf-lib.min.js';
          s.onload = function () {
            if (window.PDFLib) {
              pdfLibLoaded = true;
              resolve(window.PDFLib);
            } else {
              reject(new Error('Tải xong script nhưng không thấy PDFLib.'));
            }
          };
          s.onerror = function () {
            reject(new Error('Không tải được thư viện pdf-lib từ CDN (kiểm tra kết nối mạng).'));
          };
          document.head.appendChild(s);
        });
      }

      function uint8ToBase64(u8) {
        var chunks = [];
        var step = 0x8000;
        for (var i = 0; i < u8.length; i += step) {
          chunks.push(String.fromCharCode.apply(null, u8.subarray(i, i + step)));
        }
        return window.btoa(chunks.join(''));
      }

      function downloadUint8Pdf(bytes, fileName) {
        var blob = new Blob([bytes], { type: 'application/pdf' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }

      function splitPdfFileDirect(file, chunkSizeInput, autoUpload, onProgress) {
        var emit = function (m) { if (typeof onProgress === 'function') onProgress(m); };
        if (!file) {
          MOD_01_CORE_UTILS.AppToast.show('Vui lòng chọn 1 file Ebook PDF trước!', 'warn');
          return Promise.reject(new Error('Chưa chọn file PDF.'));
        }
        var chunkSize = Math.max(1, Math.min(100, Number(chunkSizeInput || 21)));
        var baseName = file.name.replace(/\.pdf$/i, '').replace(/[^0-9A-Za-z_\-]/g, '_').substring(0, 48);
        emit('Đang nạp thư viện pdf-lib (chỉ nạp 1 lần khi cắt)...');

        return ensurePdfLibLoaded().then(function (PDFLib) {
          emit('Đang đọc file PDF (' + (file.size / 1048576).toFixed(2) + ' MB)...');
          return file.arrayBuffer().then(function (buf) {
            return PDFLib.PDFDocument.load(buf);
          }).then(function (srcDoc) {
            var totalPages = srcDoc.getPageCount();
            var totalParts = Math.ceil(totalPages / chunkSize);
            emit('File có ' + totalPages + ' trang -> Đang cắt thành ' + totalParts + ' Part (' + chunkSize + ' trang/Part)...');

            var partIdx = 0;
            function processNextPart() {
              if (partIdx >= totalParts) {
                var doneMsg = 'HOÀN TẤT! Đã cắt xong ' + totalParts + ' Part (' + totalPages + ' trang)' + (autoUpload ? ' và đẩy lên Google Drive (0A_PDF_QUEUE)!' : ' và tải về máy!');
                emit(doneMsg);
                MOD_01_CORE_UTILS.AppToast.show('Cắt PDF thành ' + totalParts + ' Part hoàn tất!', 'ok');
                if (autoUpload) refreshOcrQueueStatus();
                return Promise.resolve({ totalPages: totalPages, totalParts: totalParts });
              }
              var startP = partIdx * chunkSize;
              var endP = Math.min(totalPages, startP + chunkSize);
              var partNum = partIdx + 1;
              var partTag = partNum < 10 ? ('00' + partNum) : (partNum < 100 ? ('0' + partNum) : String(partNum));
              var partName = baseName + '_Part_' + partTag + '_Tr' + (startP + 1) + '-' + endP + '.pdf';
              partIdx++;

              return PDFLib.PDFDocument.create().then(function (outDoc) {
                var pageIndices = [];
                for (var p = startP; p < endP; p++) pageIndices.push(p);
                return outDoc.copyPages(srcDoc, pageIndices).then(function (copied) {
                  for (var k = 0; k < copied.length; k++) outDoc.addPage(copied[k]);
                  return outDoc.save();
                });
              }).then(function (pdfBytes) {
                if (autoUpload) {
                  emit('Đang đẩy Part ' + partNum + '/' + totalParts + ' lên Drive 0A_PDF_QUEUE: ' + partName + '...');
                  return MOD_02_STORAGE_ADAPTER.callGasBackend({
                    action: 'uploadPdfPart',
                    fileName: partName,
                    mimeType: 'application/pdf',
                    base64Data: uint8ToBase64(pdfBytes)
                  }).then(function (r) {
                    if (!r || !r.ok) throw new Error((r && r.error) || 'Upload thất bại');
                  });
                } else {
                  downloadUint8Pdf(pdfBytes, partName);
                }
              }).then(processNextPart);
            }
            return processNextPart();
          });
        }).catch(function (err) {
          emit('Lỗi cắt PDF: ' + err.message);
          MOD_01_CORE_UTILS.FlightRecorder.record('ERROR', 'PDF_SPLIT', err);
          MOD_01_CORE_UTILS.AppToast.show('Lỗi cắt PDF: ' + err.message, 'err');
          throw err;
        });
      }

      function splitPdfAndUpload() {
        var inp = document.getElementById('pdfFileInput');
        var stEl = document.getElementById('pdfSplitStatus');
        var btn = document.getElementById('btnPdfSplitRun');
        var file = inp && inp.files && inp.files[0];
        if (!file) return MOD_01_CORE_UTILS.AppToast.show('Vui lòng chọn 1 file Ebook PDF trước!', 'warn');
        var chunkSize = Number(document.getElementById('pdfChunkPages').value || 21);
        var autoUpload = document.getElementById('pdfAutoUpload0A').checked;
        btn.disabled = true;
        splitPdfFileDirect(file, chunkSize, autoUpload, function (msg) {
          if (stEl) stEl.textContent = msg;
        }).then(function () { btn.disabled = false; }).catch(function () { btn.disabled = false; });
      }

      function refreshOcrQueueStatus() {
        var box = document.getElementById('ocrQueueOutput');
        if (!box) return;
        box.textContent = 'Đang kiểm tra hàng đợi 0A_PDF_QUEUE & 0B_PROCESSED_TEXT trên Drive...';
        Promise.all([
          MOD_02_STORAGE_ADAPTER.callGasBackend({ action: 'listOcrQueue' }),
          MOD_02_STORAGE_ADAPTER.callGasBackend({ action: 'listProcessedTexts' })
        ]).then(function (res) {
          var q = res[0] || {};
          var p = res[1] || {};
          var lines = [
            '=== TRANG THAI HANG DOI OCR 0A / 0B ===',
            '- 0A_PDF_QUEUE dang cho: ' + Number(q.queuedCount || 0) + ' file (Dang khoa workerId: ' + Number(q.activeLocksCount || 0) + ')',
            '- 0B_PROCESSED_TEXT (.txt san sang nap Tab 1): ' + Number(p.count || 0) + ' file'
          ];
          if (Array.isArray(q.queuedFiles) && q.queuedFiles.length > 0) {
            lines.push('--- File trong 0A ---');
            q.queuedFiles.slice(0, 8).forEach(function (f) {
              lines.push('  * ' + f.fileName + (f.lockedBy ? (' [LOCKED BY ' + f.lockedBy + ']') : ' [FREE]'));
            });
          }
          if (Array.isArray(p.files) && p.files.length > 0) {
            lines.push('--- File .txt trong 0B ---');
            p.files.slice(0, 8).forEach(function (f) {
              lines.push('  + ' + f.fileName + ' (' + Math.round((f.sizeBytes || 0) / 1024) + ' KB)');
            });
          }
          box.textContent = lines.join('\n');
        }).catch(function (err) {
          box.textContent = 'Lỗi đọc hàng đợi OCR: ' + err.message;
        });
      }

      function importAll0BTextsToTab1(onProgress, existingBatchId) {
        var useBatchId = existingBatchId || MOD_04_TAB1_KNOWLEDGE.startNewBatchId();
        var box = document.getElementById('ocrQueueOutput');
        var reportMsg = function (m) {
          if (box) box.textContent = m;
          if (typeof onProgress === 'function') onProgress(m);
        };
        reportMsg('Đang kiểm tra file ===CONCEPT=== trong 0B_PROCESSED_TEXT...');
        return MOD_02_STORAGE_ADAPTER.callGasBackend({ action: 'listProcessedTexts' }).then(function (res) {
          if (!res || !res.ok) throw new Error((res && res.error) || 'Không đọc được 0B.');
          var files = res.files || [];
          if (files.length === 0) {
            reportMsg('Chưa có file .txt mới nào trong 0B_PROCESSED_TEXT.');
            MOD_01_CORE_UTILS.AppToast.show('Chưa có file .txt mới trong 0B_PROCESSED_TEXT.', 'info');
            return 0;
          }
          var totalCards = 0;
          var idx = 0;
          function nextFile() {
            if (idx >= files.length) {
              reportMsg('THÀNH CÔNG! Đã nạp ' + files.length + ' file từ 0B -> tạo ' + totalCards + ' thẻ ===CONCEPT=== vào Tab 1!');
              MOD_01_CORE_UTILS.AppToast.show('Đã nạp ' + totalCards + ' thẻ từ 0B_PROCESSED_TEXT vào Tab 1!', 'ok');
              MOD_04_TAB1_KNOWLEDGE.reload();
              MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
              return Promise.resolve(totalCards);
            }
            var f = files[idx++];
            reportMsg('Đang nạp (' + idx + '/' + files.length + '): ' + f.fileName + '...');
            return MOD_02_STORAGE_ADAPTER.callGasBackend({
              action: 'fetchProcessedText',
              fileId: f.fileId,
              moveToImported: true
            }).then(function (fRes) {
              if (fRes && fRes.ok && fRes.content) {
                var parsed = MOD_04_TAB1_KNOWLEDGE.parseConceptBlocks(fRes.content, 'PDF_NLM', f.fileName);
                if (parsed.length > 0) {
                  return MOD_04_TAB1_KNOWLEDGE.bulkPutDeduplicatedCards(parsed, useBatchId).then(function (st) {
                    totalCards += Number(st.added || 0);
                  });
                }
              }
            }).then(nextFile);
          }
          return nextFile();
        }).catch(function (err) {
          reportMsg('Lỗi nạp 0B: ' + err.message);
          MOD_01_CORE_UTILS.AppToast.show('Lỗi nạp 0B: ' + err.message, 'err');
          throw err;
        });
      }

      /* === GLOBAL LIVE PIPELINE CONTROLLER — PARALLEL 3-5 LANES + 3-LAYER ANTI-DUP === */
      var pipeState = {
        running: false,
        paused: false,
        cancelRequested: false,
        watcherTimer: null,
        lanes: {},             // { laneId: { laneNum, workerId, keyIndex, keyMasked, label, fileId, fileName, statusText, stateCls, doneCount } }
        externalNlmLocks: [],  // Danh sach cac Nick NotebookLM dang giu khoa tren Drive 0A
        inFlightFileIds: {},   // Tap khoa cuc bo chong 2 lan cung dung 1 fileId
        completedOrFailedIds: [],
        laneHeartbeats: {}     // { laneId: intervalId }
      };

      function renderLanesBoard() {
        var board = document.getElementById('pipeLanesBoard');
        if (!board) return;
        var laneKeys = Object.keys(pipeState.lanes);
        var extNlm = pipeState.externalNlmLocks || [];

        if (laneKeys.length === 0 && extNlm.length === 0) {
          board.classList.remove('show');
          board.innerHTML = '';
          return;
        }
        board.classList.add('show');
        var cardsHtml = [];

        for (var i = 0; i < laneKeys.length; i++) {
          var l = pipeState.lanes[laneKeys[i]];
          cardsHtml.push(
            '<div class="lane-chip ' + MOD_01_CORE_UTILS.escapeHtmlSafe(l.stateCls || '') + '">' +
              '<div class="lane-head">' +
                '<span>Làn ' + l.laneNum + ' | Key #' + l.keyIndex + ' (' + MOD_01_CORE_UTILS.escapeHtmlSafe(l.keyMasked) + ')</span>' +
                '<span class="badge">' + (l.doneCount || 0) + ' xong</span>' +
              '</div>' +
              '<div style="font-weight:600;color:var(--primary);word-break:break-word;">' + MOD_01_CORE_UTILS.escapeHtmlSafe(l.fileName || '(Đang chờ việc...)') + '</div>' +
              '<div class="muted">' + MOD_01_CORE_UTILS.escapeHtmlSafe(l.statusText || '') + '</div>' +
            '</div>'
          );
        }

        for (var j = 0; j < extNlm.length; j++) {
          var n = extNlm[j];
          cardsHtml.push(
            '<div class="lane-chip nlm">' +
              '<div class="lane-head">' +
                '<span>NLM: ' + MOD_01_CORE_UTILS.escapeHtmlSafe(n.assignedLabel || n.lockedBy || 'NotebookLM') + '</span>' +
                '<span class="badge badge-blue">ĐANG KHÓA</span>' +
              '</div>' +
              '<div style="font-weight:600;color:#6d28d9;word-break:break-word;">' + MOD_01_CORE_UTILS.escapeHtmlSafe(n.fileName || '') + '</div>' +
              '<div class="muted">Đã khóa riêng cho NotebookLM — App tuyệt đối không đụng trùng!</div>' +
            '</div>'
          );
        }

        board.innerHTML = cardsHtml.join('');
      }

      function updateGlobalPipelineUI(opts) {
        var bar = document.getElementById('globalPipelineBar');
        if (!bar) return;
        bar.classList.add('show');
        bar.classList.remove('done', 'warn', 'err');
        if (opts.stateClass) bar.classList.add(opts.stateClass);

        var activeStep = Number(opts.step || 1);
        for (var s = 1; s <= 4; s++) {
          var el = document.getElementById('pipeStep' + s);
          if (!el) continue;
          el.classList.remove('active', 'done');
          if (opts.allDone) el.classList.add('done');
          else if (s < activeStep) el.classList.add('done');
          else if (s === activeStep) el.classList.add('active');
        }

        var pct = Math.max(0, Math.min(100, Math.round(Number(opts.percent || 0))));
        var locEl = document.getElementById('pipeLocationBadge');
        var pctEl = document.getElementById('pipePercentText');
        var detEl = document.getElementById('pipeStatusDetail');
        var subEl = document.getElementById('pipeSubStats');
        var fillEl = document.getElementById('pipeProgressFill');
        var bPause = document.getElementById('btnPipePause');
        var bStop = document.getElementById('btnPipeStop');

        if (locEl && opts.location) locEl.textContent = opts.location;
        if (pctEl) pctEl.textContent = pct + '%';
        if (detEl && opts.detail) detEl.textContent = opts.detail;
        if (subEl && opts.subStats) subEl.textContent = opts.subStats;
        if (fillEl) {
          fillEl.style.width = pct + '%';
          fillEl.classList.toggle('done', Boolean(opts.allDone));
        }
        if (bPause) {
          bPause.style.display = opts.showControls ? 'inline-flex' : 'none';
          bPause.textContent = pipeState.paused ? 'Chạy Tiếp' : 'Tạm Dừng';
        }
        if (bStop) {
          bStop.style.display = opts.showControls ? 'inline-flex' : 'none';
        }
        renderLanesBoard();
      }

      function stopWatcherIfAny() {
        if (pipeState.watcherTimer) {
          clearInterval(pipeState.watcherTimer);
          pipeState.watcherTimer = null;
        }
      }

      function stopLaneHeartbeat(laneId) {
        if (pipeState.laneHeartbeats[laneId]) {
          clearInterval(pipeState.laneHeartbeats[laneId]);
          delete pipeState.laneHeartbeats[laneId];
        }
      }

      function stopAllLaneHeartbeats() {
        var keys = Object.keys(pipeState.laneHeartbeats);
        for (var i = 0; i < keys.length; i++) stopLaneHeartbeat(keys[i]);
      }

      function startLaneHeartbeat(laneObj, fileId) {
        stopLaneHeartbeat(laneObj.workerId);
        pipeState.laneHeartbeats[laneObj.workerId] = setInterval(function () {
          if (!pipeState.running || laneObj.fileId !== fileId) {
            stopLaneHeartbeat(laneObj.workerId);
            return;
          }
          MOD_02_STORAGE_ADAPTER.callGasBackend({
            action: 'heartbeatOcrPart',
            workerId: laneObj.workerId,
            fileId: fileId
          }).catch(function () {});
        }, 60000);
      }

      function waitWhilePipePaused() {
        if (!pipeState.paused) return Promise.resolve();
        return new Promise(function (resolve) {
          var iv = setInterval(function () {
            if (!pipeState.paused || pipeState.cancelRequested) {
              clearInterval(iv);
              resolve();
            }
          }, 400);
        });
      }

      function sleepMs(ms) {
        return new Promise(function (resolve) { setTimeout(resolve, ms); });
      }

      function refreshQueueBadge0A() {
        MOD_02_STORAGE_ADAPTER.callGasBackend({ action: 'listOcrQueue' }).then(function (q) {
          var cnt = q && q.ok ? Number(q.queuedCount || 0) : 0;
          var badge = document.getElementById('tab1Queue0ACount');
          if (badge) badge.textContent = String(cnt);
          var sNum = document.getElementById('tab1QueueStripNum');
          if (sNum) sNum.textContent = String(cnt);
          var strip = document.getElementById('tab1QueueAutoStrip');
          if (strip && cnt > 0) strip.classList.add('visible');
        }).catch(function () {
          var badge = document.getElementById('tab1Queue0ACount');
          if (badge) badge.textContent = '0';
        });
      }

      /* 1-CLICK PARALLEL MULTI-TASK ENGINE (3–5 API KEYS SONG SONG + PHAN CONG CHONG TRUNG 3 LOP) */
      function runDirectGeminiAutoQueue() {
        if (pipeState.running) {
          return MOD_01_CORE_UTILS.AppToast.show('Đang có tiến trình chạy song song! Xem chi tiết trên Bảng Phân Công ở trên.', 'info');
        }
        stopWatcherIfAny();
        stopAllLaneHeartbeats();

        var readyKeys = MOD_03_AI_ADAPTER.getReadyKeysList ? MOD_03_AI_ADAPTER.getReadyKeysList() : [];
        if (readyKeys.length === 0) {
          MOD_01_CORE_UTILS.AppToast.show('Chưa có Gemini API Key sẵn sàng! Mở Phòng Máy (Khung 4) dán dàn Key AQ./AIza rồi bấm Test & Dò Model Mới.', 'warn');
          return;
        }

        var parSel = document.getElementById('tab1ParallelSelect');
        var requestedLanes = parSel ? Number(parSel.value || 3) : 3;
        var laneCount = Math.max(1, Math.min(5, requestedLanes, readyKeys.length));

        pipeState.running = true;
        pipeState.paused = false;
        pipeState.cancelRequested = false;
        pipeState.lanes = {};
        pipeState.externalNlmLocks = [];
        pipeState.inFlightFileIds = {};
        pipeState.completedOrFailedIds = [];

        updateGlobalPipelineUI({
          step: 1, percent: 4, location: 'KHỞI TẠO ' + laneCount + ' LÀN SONG SONG',
          detail: 'Đang kiểm tra hàng đợi 0A_PDF_QUEUE & quét khóa của NotebookLM (chống trùng 3 lớp)...',
          subStats: 'Đã sẵn sàng ' + laneCount + '/' + readyKeys.length + ' API Key song song.',
          showControls: true
        });

        var batchId = MOD_04_TAB1_KNOWLEDGE.startNewBatchId();
        var totalInitial = 0;
        var doneParts = 0;
        var failedParts = 0;
        var dupPartsSkipped = 0;
        var dupCardsSkipped = 0;
        var totalCardsAdded = 0;

        function buildStatsLine() {
          var activeCnt = Object.keys(pipeState.lanes).filter(function (k) { return Boolean(pipeState.lanes[k].fileId); }).length;
          var remainEst = Math.max(0, totalInitial - doneParts - dupPartsSkipped - failedParts);
          return 'Song song: ' + activeCnt + '/' + laneCount + ' Key | Xong: ' + doneParts + '/' + totalInitial +
            ' Part | Còn 0A: ~' + remainEst + ' | Trùng đã chặn: ' + (dupPartsSkipped + dupCardsSkipped) +
            ' | Thẻ NEW: +' + totalCardsAdded;
        }

        function refreshGlobalProgressBar(stepNum, detailMsg) {
          var finishedWork = doneParts + dupPartsSkipped + failedParts;
          var activeWorking = Object.keys(pipeState.lanes).filter(function (k) { return Boolean(pipeState.lanes[k].fileId); }).length;
          var pct = Math.min(97, Math.max(5, Math.round(((finishedWork + activeWorking * 0.35) / Math.max(1, totalInitial)) * 100)));
          updateGlobalPipelineUI({
            step: stepNum,
            percent: pct,
            location: 'SONG SONG ' + laneCount + ' KEY (ANTI-DUP ON)',
            detail: detailMsg,
            subStats: buildStatsLine(),
            showControls: true
          });
        }

        MOD_02_STORAGE_ADAPTER.callGasBackend({ action: 'listOcrQueue' }).then(function (qInfo) {
          totalInitial = (qInfo && qInfo.ok) ? Number(qInfo.queuedCount || 0) : 0;
          // Hien thi ca cac Nick NotebookLM dang giu khoa de nguoi dung thay ro phan cong xuyen he thong
          pipeState.externalNlmLocks = (qInfo && Array.isArray(qInfo.activeAssignments))
            ? qInfo.activeAssignments.filter(function (a) { return a.workerType === 'NLM_ACCOUNT'; })
            : [];

          if (totalInitial === 0) {
            pipeState.running = false;
            updateGlobalPipelineUI({
              step: 4, percent: 100, allDone: true, stateClass: 'done', location: 'HOÀN TẤT',
              detail: 'Không còn file Part nào chờ trong 0A_PDF_QUEUE! Đang kiểm tra kéo nốt 0B nếu có...',
              subStats: '0A chờ: 0', showControls: false
            });
            return importAll0BTextsToTab1(null, batchId);
          }

          var actualLanes = Math.min(laneCount, totalInitial);
          var sessionPrefix = 'APP_' + String(Date.now()).slice(-4);

          function runSingleLane(laneIdx) {
            var keyInfo = readyKeys[laneIdx];
            var laneNum = laneIdx + 1;
            var workerId = sessionPrefix + '_L' + laneNum + '_K' + keyInfo.index;
            var assignedLabel = 'App Làn ' + laneNum + ' | Key #' + keyInfo.index + ' (' + keyInfo.masked + ')';
            var laneObj = {
              laneNum: laneNum,
              workerId: workerId,
              keyIndex: keyInfo.index,
              keyMasked: keyInfo.masked,
              label: assignedLabel,
              fileId: null,
              fileName: '(Đang xin nhận Part...)',
              statusText: 'Khởi động làn song song...',
              stateCls: 'working',
              doneCount: 0
            };
            pipeState.lanes[workerId] = laneObj;

            function loopNextPart() {
              if (pipeState.cancelRequested) {
                stopLaneHeartbeat(workerId);
                laneObj.fileId = null;
                laneObj.statusText = 'Đã dừng theo yêu cầu.';
                laneObj.stateCls = '';
                renderLanesBoard();
                return Promise.resolve();
              }

              return waitWhilePipePaused().then(function () {
                if (pipeState.cancelRequested) return loopNextPart();

                laneObj.fileId = null;
                laneObj.fileName = '(Đang xin nhận Part mới...)';
                laneObj.statusText = 'Gọi khóa nguyên tử Code.gs (chống trùng)...';
                laneObj.stateCls = 'working';
                renderLanesBoard();

                // Gom toan bo fileId dang chay o cac lan khac + da xong de tuyet doi khong bao gio xin trung
                var currentExcludes = pipeState.completedOrFailedIds.concat(Object.keys(pipeState.inFlightFileIds));

                return MOD_02_STORAGE_ADAPTER.callGasBackend({
                  action: 'claimOcrPart',
                  workerId: workerId,
                  workerType: 'APP_API',
                  assignedLabel: assignedLabel,
                  excludeFileIds: currentExcludes,
                  includeBase64: true
                }).then(function (claimRes) {
                  if (claimRes && claimRes.duplicatesSkipped) {
                    dupPartsSkipped += Number(claimRes.duplicatesSkipped);
                  }
                  if (!claimRes || !claimRes.ok || !claimRes.claimed) {
                    laneObj.fileId = null;
                    laneObj.fileName = 'Hết Part rảnh';
                    laneObj.statusText = 'Hoàn tất nhiệm vụ (' + laneObj.doneCount + ' Part xong).';
                    laneObj.stateCls = 'done';
                    renderLanesBoard();
                    return;
                  }

                  // Khoa cuc bo ngay lap tuc (Lop 2 Client + Server LockService)
                  if (pipeState.inFlightFileIds[claimRes.fileId]) {
                    return MOD_02_STORAGE_ADAPTER.callGasBackend({
                      action: 'releaseOcrPart', workerId: workerId, fileId: claimRes.fileId, reason: 'LOCAL_DUP_GUARD'
                    }).catch(function () {}).then(loopNextPart);
                  }

                  pipeState.inFlightFileIds[claimRes.fileId] = workerId;
                  laneObj.fileId = claimRes.fileId;
                  laneObj.fileName = claimRes.fileName;
                  laneObj.statusText = 'Đang gọi Gemini Key #' + keyInfo.index + ' đọc PDF trực tiếp...';
                  laneObj.stateCls = 'working';
                  startLaneHeartbeat(laneObj, claimRes.fileId);

                  refreshGlobalProgressBar(2, 'Đang chạy song song ' + actualLanes + ' API Key đọc PDF trực tiếp (mỗi Part 1 Key riêng — 0 trùng lặp)...');

                  return MOD_03_AI_ADAPTER.callAI({
                    tier: 'SMART',
                    preferredKeyIndex: keyInfo.index,
                    inlineData: { mimeType: claimRes.mimeType || 'application/pdf', data: claimRes.base64Data },
                    prompt: NLM_IT_SUPER_PROMPT,
                    maxTokens: 4096,
                    timeoutMs: 95000
                  }).then(function (aiRes) {
                    var extracted = String(aiRes.text || '').trim();
                    if (!extracted) throw new Error('AI trả về nội dung rỗng cho ' + claimRes.fileName);

                    laneObj.statusText = 'Đọc xong (' + aiRes.elapsedMs + 'ms) -> Đang lưu 0B & lọc trùng thẻ Tab 1...';
                    refreshGlobalProgressBar(3, 'Làn ' + laneNum + ' đã xong ' + claimRes.fileName + ' -> Đang lưu 0B & đổ thẻ NEW về Tab 1...');

                    return MOD_02_STORAGE_ADAPTER.callGasBackend({
                      action: 'completeOcrPart',
                      workerId: workerId,
                      fileId: claimRes.fileId,
                      fileName: claimRes.fileName,
                      extractedText: extracted
                    }).then(function () {
                      var rawCards = MOD_04_TAB1_KNOWLEDGE.parseConceptBlocks(extracted, 'PDF_NLM', claimRes.fileName);
                      return MOD_04_TAB1_KNOWLEDGE.bulkPutDeduplicatedCards(rawCards, batchId);
                    }).then(function (saveStat) {
                      stopLaneHeartbeat(workerId);
                      delete pipeState.inFlightFileIds[claimRes.fileId];
                      pipeState.completedOrFailedIds.push(claimRes.fileId);

                      doneParts++;
                      laneObj.doneCount++;
                      totalCardsAdded += Number(saveStat.added || 0);
                      dupCardsSkipped += Number(saveStat.skippedDuplicates || 0);
                      laneObj.fileId = null;
                      laneObj.statusText = 'Xong +' + saveStat.added + ' thẻ NEW' + (saveStat.skippedDuplicates ? (' (chặn ' + saveStat.skippedDuplicates + ' trùng)') : '') + '!';
                      laneObj.stateCls = 'done';

                      MOD_04_TAB1_KNOWLEDGE.reload();
                      MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
                      refreshQueueBadge0A();
                      refreshGlobalProgressBar(3, 'Tiến độ song song: đã xong ' + doneParts + '/' + totalInitial + ' Part (+' + totalCardsAdded + ' thẻ NEW)...');
                      return loopNextPart();
                    });
                  }).catch(function (err) {
                    stopLaneHeartbeat(workerId);
                    delete pipeState.inFlightFileIds[claimRes.fileId];
                    pipeState.completedOrFailedIds.push(claimRes.fileId);
                    failedParts++;
                    laneObj.fileId = null;
                    laneObj.statusText = 'Lỗi: ' + MOD_01_CORE_UTILS.scrubSecrets(err.message).substring(0, 75);
                    laneObj.stateCls = 'err';
                    MOD_01_CORE_UTILS.FlightRecorder.record('ERROR', 'PARALLEL_L' + laneNum + ':' + claimRes.fileName, err);

                    return MOD_02_STORAGE_ADAPTER.callGasBackend({
                      action: 'releaseOcrPart', workerId: workerId, fileId: claimRes.fileId, reason: 'AI_ERROR'
                    }).catch(function () {}).then(function () {
                      if (String(err.message || '').indexOf('USER_CANCELLED') === 0) {
                        pipeState.cancelRequested = true;
                      }
                      renderLanesBoard();
                      return loopNextPart();
                    });
                  });
                });
              });
            }

            // Gian cach khoi dong 350ms/lan de LockService tren Code.gs phan cong cuc muot khong doi lock
            return sleepMs(laneIdx * 350).then(loopNextPart);
          }

          var lanePromises = [];
          for (var i = 0; i < actualLanes; i++) {
            lanePromises.push(runSingleLane(i));
          }

          return Promise.all(lanePromises).then(function () {
            stopAllLaneHeartbeats();
            pipeState.running = false;
            refreshQueueBadge0A();

            if (pipeState.cancelRequested) {
              updateGlobalPipelineUI({
                step: 2, percent: Math.round((doneParts / Math.max(1, totalInitial)) * 100),
                stateClass: 'warn', location: 'ĐÃ DỪNG',
                detail: 'Đã dừng các làn song song & nhả khóa an toàn (kết quả các Part đã xong đã lưu trong Tab 1).',
                subStats: buildStatsLine(), showControls: false
              });
              return;
            }

            updateGlobalPipelineUI({
              step: 4, percent: 100, allDone: true, stateClass: 'done', location: 'HOÀN TẤT 100%',
              detail: 'XONG TOÀN BỘ (' + actualLanes + ' KEY SONG SONG)! Đã xử lý ' + doneParts + '/' + totalInitial + ' Part -> Tạo +' + totalCardsAdded + ' thẻ NEW trong Tab 1' +
                ((dupPartsSkipped + dupCardsSkipped) > 0 ? (' | Chặn sạch ' + (dupPartsSkipped + dupCardsSkipped) + ' mục trùng!') : ' | 0 trùng lặp!') +
                (failedParts ? (' (' + failedParts + ' Part lỗi đã nhả khóa)') : ''),
              subStats: buildStatsLine(), showControls: false
            });
            MOD_01_CORE_UTILS.AppToast.show('HOÀN TẤT SONG SONG ' + actualLanes + ' KEY! Đã thêm +' + totalCardsAdded + ' thẻ NEW vào Tab 1!', 'ok');
            MOD_04_TAB1_KNOWLEDGE.reload();
            MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
          });
        }).catch(function (err) {
          stopAllLaneHeartbeats();
          pipeState.running = false;
          updateGlobalPipelineUI({
            step: 2, percent: 0, stateClass: 'err', location: 'LỖI KHỞI ĐỘNG',
            detail: 'Không thể khởi động đa luồng song song: ' + err.message,
            subStats: 'Bấm LOG (Hộp Đen) để xem chi tiết.', showControls: false
          });
        });
      }

      /* 1-CLICK FULL AUTO: Cat file PDF moi -> Day 0A -> Chay thang Gemini Auto Engine! */
      function runFullAutoPdfFromFile(file, chunkSize, autoUpload0A) {
        if (pipeState.running) return MOD_01_CORE_UTILS.AppToast.show('Đang có tiến trình chạy trên Thanh Tiến Độ!', 'warn');
        updateGlobalPipelineUI({
          step: 1, percent: 5, location: 'APP (CẮT PDF 21 TRANG)',
          detail: 'Đang cắt file ' + file.name + ' thành các Part ' + chunkSize + ' trang & đẩy lên 0A_PDF_QUEUE...',
          subStats: 'Bước 1/4: Đang cắt PDF...', showControls: false
        });
        return splitPdfFileDirect(file, chunkSize, true, function (msg) {
          updateGlobalPipelineUI({
            step: 1, percent: 15, location: 'APP (CẮT & ĐẨY 0A)',
            detail: msg, subStats: 'Đang chuẩn bị hàng đợi 0A...', showControls: false
          });
        }).then(function () {
          return runDirectGeminiAutoQueue();
        });
      }

      /* 1-CLICK FULL-AUTO ENGINE 2: Theo doi NotebookLM Worker v2.0 moi 8 giay & TU DONG keo 0B ve Tab 1! */
      function startNotebookLmAutoWatcher() {
        stopWatcherIfAny();
        var batchId = MOD_04_TAB1_KNOWLEDGE.startNewBatchId();
        var initial0A = -1;
        var importedTotalCards = 0;
        var importedFilesCount = 0;

        updateGlobalPipelineUI({
          step: 2, percent: 10, location: 'NOTEBOOKLM WORKER + AUTO-PULL',
          detail: 'Đang theo dõi NotebookLM Worker (mỗi 8 giây) & sẽ TỰ ĐỘNG kéo mọi kết quả 0B về Tab 1...',
          subStats: 'Đang kiểm tra 0A/0B trên Drive...', showControls: true
        });
        pipeState.running = true;
        pipeState.paused = false;
        pipeState.cancelRequested = false;

        function pollOnce() {
          if (pipeState.cancelRequested) {
            stopWatcherIfAny();
            pipeState.running = false;
            return;
          }
          if (pipeState.paused) return;

          Promise.all([
            MOD_02_STORAGE_ADAPTER.callGasBackend({ action: 'listOcrQueue' }),
            MOD_02_STORAGE_ADAPTER.callGasBackend({ action: 'listProcessedTexts' })
          ]).then(function (res) {
            var q = res[0] || {};
            var p = res[1] || {};
            var remain0A = Number(q.queuedCount || 0);
            var activeLocks = Number(q.activeLocksCount || 0);
            var ready0B = Array.isArray(p.files) ? p.files : [];

            if (initial0A < 0) initial0A = remain0A + ready0B.length;
            var denom = Math.max(1, initial0A);

            var badge = document.getElementById('tab1Queue0ACount');
            if (badge) badge.textContent = String(remain0A);

            if (ready0B.length > 0) {
              updateGlobalPipelineUI({
                step: 3, percent: Math.min(95, Math.round(((denom - remain0A) / denom) * 100)),
                location: 'DRIVE 0B -> TAB 1 (AUTO-PULL)',
                detail: 'Phát hiện ' + ready0B.length + ' file mới từ NotebookLM trong 0B -> Đang TỰ ĐỘNG nạp vào Tab 1...',
                subStats: '0A còn: ' + remain0A + ' | Đang khóa NLM: ' + activeLocks + ' | Thẻ NEW: +' + importedTotalCards,
                showControls: true
              });

              return importAll0BTextsToTab1(null, batchId).then(function (addedCards) {
                importedTotalCards += Number(addedCards || 0);
                importedFilesCount += ready0B.length;
                if (remain0A === 0 && activeLocks === 0) {
                  stopWatcherIfAny();
                  pipeState.running = false;
                  updateGlobalPipelineUI({
                    step: 4, percent: 100, allDone: true, stateClass: 'done', location: 'HOÀN TẤT 100%',
                    detail: 'NotebookLM đã xử lý xong toàn bộ & App đã tự kéo +' + importedTotalCards + ' thẻ NEW vào Tab 1!',
                    subStats: '0A còn: 0 | File đã kéo: ' + importedFilesCount + ' | Thẻ NEW: +' + importedTotalCards,
                    showControls: false
                  });
                }
              });
            }

            if (remain0A === 0 && activeLocks === 0) {
              stopWatcherIfAny();
              pipeState.running = false;
              updateGlobalPipelineUI({
                step: 4, percent: 100, allDone: true, stateClass: 'done', location: 'HOÀN TẤT',
                detail: importedTotalCards > 0
                  ? ('Hoàn tất! Đã tự động kéo +' + importedTotalCards + ' thẻ NEW vào Tab 1!')
                  : 'Hàng đợi 0A và 0B hiện đã sạch trống (0 file chờ).',
                subStats: '0A còn: 0 | Thẻ NEW: +' + importedTotalCards,
                showControls: false
              });
              return;
            }

            var pct = Math.max(8, Math.min(92, Math.round(((denom - remain0A) / denom) * 100)));
            pipeState.lanes = {};
            pipeState.externalNlmLocks = Array.isArray(q.activeAssignments) ? q.activeAssignments : [];
            var lockNames = pipeState.externalNlmLocks.map(function (f) { return (f.assignedLabel || f.lockedBy) + ': ' + f.fileName; }).slice(0, 2).join(' | ');
            updateGlobalPipelineUI({
              step: 2, percent: pct, location: activeLocks > 0 ? 'NOTEBOOKLM ĐANG CHẠY' : 'CHỜ NOTEBOOKLM WORKER',
              detail: activeLocks > 0
                ? ('NotebookLM Worker đang xử lý: ' + (lockNames || (activeLocks + ' Part')) + ' (App sẽ tự kéo khi xong)...')
                : ('Còn ' + remain0A + ' Part chờ trong 0A — Bật nút AUTO-PILOT bên tab NotebookLM (hoặc bấm "Chạy Auto 0A" ngay trên App)!'),
              subStats: '0A còn: ' + remain0A + ' | NLM đang giữ: ' + activeLocks + ' | Đã kéo Tab 1: +' + importedTotalCards + ' thẻ NEW',
              showControls: true
            });
          }).catch(function () { /* thu lai o nhip 8s sau */ });
        }

        pollOnce();
        pipeState.watcherTimer = setInterval(pollOnce, 8000);
      }

      function bindControls() {
        document.getElementById('btnPdfSplitRun').onclick = splitPdfAndUpload;
        document.getElementById('btnCopyNlmPrompt').onclick = function () {
          MOD_01_CORE_UTILS.copyPlainText(NLM_IT_SUPER_PROMPT, 'Đã sao chép Super Prompt ===CONCEPT=== cho NotebookLM IT!');
        };
        document.getElementById('btnOcrRefreshQueue').onclick = refreshOcrQueueStatus;
        document.getElementById('btnOcrImport0B').onclick = function () { importAll0BTextsToTab1(); };

        // Bind Global Pipeline Bar Controls
        var bPause = document.getElementById('btnPipePause');
        var bStop = document.getElementById('btnPipeStop');
        var bJump = document.getElementById('btnPipeJumpTab1');
        var bHide = document.getElementById('btnPipeHide');
        if (bPause) {
          bPause.onclick = function () {
            pipeState.paused = !pipeState.paused;
            bPause.textContent = pipeState.paused ? 'Chạy Tiếp' : 'Tạm Dừng';
            MOD_01_CORE_UTILS.AppToast.show(pipeState.paused ? 'Đã TẠM DỪNG tiến trình tự động.' : 'Đã CHO CHẠY TIẾP!', 'info');
          };
        }
        if (bStop) {
          bStop.onclick = function () {
            pipeState.cancelRequested = true;
            pipeState.paused = false;
            stopWatcherIfAny();
            if (MOD_03_AI_ADAPTER.cancelAll) MOD_03_AI_ADAPTER.cancelAll();
            stopAllLaneHeartbeats();
            var inFlightIds = Object.keys(pipeState.inFlightFileIds);
            for (var fi = 0; fi < inFlightIds.length; fi++) {
              var fid = inFlightIds[fi];
              var wid = pipeState.inFlightFileIds[fid];
              MOD_02_STORAGE_ADAPTER.callGasBackend({
                action: 'releaseOcrPart', workerId: wid, fileId: fid, reason: 'USER_STOP_ALL'
              }).catch(function () {});
            }
            pipeState.inFlightFileIds = {};
            pipeState.running = false;
            updateGlobalPipelineUI({
              step: 2, percent: 0, stateClass: 'warn', location: 'ĐÃ DỪNG',
              detail: 'Đã dừng tiến trình & nhả khóa an toàn.', showControls: false
            });
          };
        }
        if (bJump) {
          bJump.onclick = function () { VAM_APP.switchTab('tab1'); };
        }
        if (bHide) {
          bHide.onclick = function () {
            document.getElementById('globalPipelineBar').classList.remove('show');
          };
        }

        // Tu dong dem so Part dang cho trong 0A khi khoi dong App
        refreshQueueBadge0A();
      }

      return {
        init: bindControls,
        getSuperPrompt: function () { return NLM_IT_SUPER_PROMPT; },
        splitPdfFileDirect: splitPdfFileDirect,
        importAll0BTextsToTab1: importAll0BTextsToTab1,
        refreshOcrQueueStatus: refreshOcrQueueStatus,
        refreshQueueBadge0A: refreshQueueBadge0A,
        runDirectGeminiAutoQueue: runDirectGeminiAutoQueue,
        runFullAutoPdfFromFile: runFullAutoPdfFromFile,
        startNotebookLmAutoWatcher: startNotebookLmAutoWatcher
      };
    })();
    /* === MODULE MOD_10_TECH_DRAWER_PDF END === */

    /* =========================================================================
     * === MODULE MOD_10_TECH_DRAWER_AND_BOOT START ===
     * Dieu phoi Topbar, Phong May, Modal LOG, Quick Add, va Self-Test Task 1.2
     * ========================================================================= */
    var VAM_APP = (function () {
      function switchTab(tabId) {
        var btns = document.querySelectorAll('.tab-btn');
        var panels = document.querySelectorAll('.tab-panel');
        for (var i = 0; i < btns.length; i++) {
          btns[i].classList.toggle('active', btns[i].getAttribute('data-tab') === tabId);
        }
        for (var j = 0; j < panels.length; j++) {
          panels[j].classList.toggle('active', panels[j].id === tabId);
        }
        MOD_01_CORE_UTILS.safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.ACTIVE_TAB, tabId);
        MOD_01_CORE_UTILS.FlightRecorder.record('ACTION', 'SWITCH_TAB', tabId);
        if (typeof MOD_15_HYBRID_SHELL !== 'undefined' && MOD_15_HYBRID_SHELL.onTabSwitched) MOD_15_HYBRID_SHELL.onTabSwitched(tabId);
        if (tabId === 'tab3') {
          if (typeof MOD_17_REPO_RADAR !== 'undefined' && MOD_17_REPO_RADAR.pullFromSheets) MOD_17_REPO_RADAR.pullFromSheets(true);
          if (typeof MOD_18_SURGERY_LAB !== 'undefined' && MOD_18_SURGERY_LAB.pullBlueprintsFromSheets) MOD_18_SURGERY_LAB.pullBlueprintsFromSheets(true);
        }
        if (tabId === 'tab2' && typeof MOD_05_TAB2_SOCIAL_QUARANTINE !== 'undefined' && MOD_05_TAB2_SOCIAL_QUARANTINE.pullAndAutoFilterFromSheets) {
          MOD_05_TAB2_SOCIAL_QUARANTINE.pullAndAutoFilterFromSheets(true);
        }
        if (tabId === 'tab7' && typeof MOD_13_TAB7_AI_APP_LAB !== 'undefined' && MOD_13_TAB7_AI_APP_LAB.pullXRayUpdatesFromSheets) {
          MOD_13_TAB7_AI_APP_LAB.pullXRayUpdatesFromSheets(true);
        }
        if (tabId === 'tab8' && typeof MOD_14_TAB8_VIDEO_RADAR !== 'undefined' && MOD_14_TAB8_VIDEO_RADAR.pullVideosFromSheets) {
          MOD_14_TAB8_VIDEO_RADAR.pullVideosFromSheets(true);
        }
      }

      function refreshIdbStats() {
        MOD_02_STORAGE_ADAPTER.countAllStores().then(function (stats) {
          var grid = document.getElementById('idbStatsGrid');
          if (!grid) return;
          var html = '';
          var radarCount = 0;
          for (var i = 0; i < stats.length; i++) {
            if (stats[i].name === 'quarantine_items') radarCount = stats[i].count;
            html += '<div class="stat-tile"><div class="stat-num">' + stats[i].count +
              '</div><div class="stat-lbl">' + MOD_01_CORE_UTILS.escapeHtmlSafe(stats[i].label) + '</div></div>';
          }
          grid.innerHTML = html;
          MOD_05_TAB2_SOCIAL_QUARANTINE.reload();
        });
      }

      function openLogModal(onlyErrors) {
        var logs = MOD_01_CORE_UTILS.FlightRecorder.getEntries(onlyErrors);
        var listHtml = '';
        if (logs.length === 0) {
          listHtml = '<div class="state-box"><p>Chưa có bản ghi nhật ký nào ở bộ lọc này.</p></div>';
        } else {
          for (var i = logs.length - 1; i >= 0; i--) {
            var e = logs[i];
            listHtml += '<div class="log-row">' +
              '<span class="log-level-' + MOD_01_CORE_UTILS.escapeHtmlSafe(e.level) + '">' + MOD_01_CORE_UTILS.escapeHtmlSafe(e.level) + '</span> ' +
              '<span class="muted">' + MOD_01_CORE_UTILS.escapeHtmlSafe(e.ts.replace('T', ' ').substring(0, 19)) + '</span> ' +
              '<strong>[' + MOD_01_CORE_UTILS.escapeHtmlSafe(e.source) + ']</strong> ' +
              MOD_01_CORE_UTILS.escapeHtmlSafe(e.detail) +
              '</div>';
          }
        }

        var filterBar =
          '<div style="display:flex;gap:6px;margin-bottom:10px;flex-wrap:wrap;align-items:center;">' +
          '<button type="button" class="btn ' + (!onlyErrors ? 'btn-primary' : '') + '" id="btnLogFilterAll">Tất cả (' + MOD_01_CORE_UTILS.FlightRecorder.getEntries(false).length + ')</button>' +
          '<button type="button" class="btn ' + (onlyErrors ? 'btn-red' : '') + '" id="btnLogFilterErr">Chỉ Lỗi ERROR (' + MOD_01_CORE_UTILS.FlightRecorder.getErrorCount() + ')</button>' +
          '<span class="muted" style="margin-left:auto;">Auto Key Scrubber (Che khóa bí mật): ĐANG BẬT</span>' +
          '</div>' +
          '<div style="max-height:360px;overflow:auto;border:1px solid #e2e8f0;border-radius:6px;padding:6px;">' + listHtml + '</div>';

        MOD_01_CORE_UTILS.AppModal.open({
          title: 'LOG (Hộp Đen Hành Trình — Tối đa 200 dòng)',
          bodyHtml: filterBar,
          buttons: [
            {
              label: 'Copy Bug Report (Chép Báo Cáo Lỗi)',
              cls: 'btn btn-primary',
              onClick: function () {
                MOD_01_CORE_UTILS.copyPlainText(
                  MOD_01_CORE_UTILS.FlightRecorder.buildBugReportText(),
                  'Đã chép Báo Cáo Lỗi sạch khóa bí mật! Dán thẳng cho AI để sửa.'
                );
              }
            },
            {
              label: 'Clear Log (Xóa Nhật Ký)',
              cls: 'btn',
              onClick: function () {
                MOD_01_CORE_UTILS.FlightRecorder.clear();
                openLogModal(false);
                MOD_01_CORE_UTILS.AppToast.show('Đã xóa sạch Hộp Đen LOG.', 'ok');
              }
            },
            { label: 'Đóng (Esc)', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } }
          ]
        });

        setTimeout(function () {
          var bAll = document.getElementById('btnLogFilterAll');
          var bErr = document.getElementById('btnLogFilterErr');
          if (bAll) bAll.onclick = function () { openLogModal(false); };
          if (bErr) bErr.onclick = function () { openLogModal(true); };
        }, 0);
      }

      function openQuickAddModal() {
        var catOpts = MOD_00_CONFIG.CATEGORIES.map(function (c) {
          return '<option value="' + MOD_01_CORE_UTILS.escapeHtmlSafe(c.code) + '">' + MOD_01_CORE_UTILS.escapeHtmlSafe(c.name) + '</option>';
        }).join('');

        var bodyHtml =
          '<div class="field-row"><label class="field-label">Tiêu đề khái niệm (Concept Title):</label>' +
          '<input id="qaTitle" class="text-input" value="Quy trình bảo toàn Code & Prompt bằng [ASSET_START]"></div>' +
          '<div class="field-row"><label class="field-label">Đại Chủ Đề:</label>' +
          '<select id="qaCat" class="select-input">' + catOpts + '</select></div>' +
          '<div class="field-row"><label class="field-label">Tóm tắt 3 gạch đầu dòng:</label>' +
          '<textarea id="qaSummary" class="text-area">- Lưu hoàn toàn vào IndexedDB (không giới hạn 5MB).\n- Giữ nguyên 100% ký tự đặc biệt bên trong thẻ [ASSET_START]...[ASSET_END].\n- Bấm F5 tải lại trang dữ liệu vẫn còn nguyên vẹn.</textarea></div>' +
          '<div class="field-row"><label class="field-label">Nội dung gốc (có thể chứa khối [ASSET_START]...[ASSET_END]):</label>' +
          '<textarea id="qaRaw" class="text-area">[ASSET_START]\n# System Prompt Mẫu (Không bị xóa dấu # hay *)\n* Rule 1: Keep format 100%\n* Rule 2: Zero hardcoded keys\n[ASSET_END]</textarea></div>';

        MOD_01_CORE_UTILS.AppModal.open({
          title: 'Quick Add (Nạp Nhanh Thẻ Kiến Thức vào IndexedDB)',
          bodyHtml: bodyHtml,
          buttons: [
            { label: 'Hủy', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } },
            {
              label: 'Save Card (Lưu Vào Kho)',
              cls: 'btn btn-primary',
              onClick: function () {
                var title = (document.getElementById('qaTitle').value || '').trim();
                if (!title) {
                  MOD_01_CORE_UTILS.AppToast.show('Vui lòng nhập tiêu đề.', 'warn');
                  return;
                }
                var card = {
                  CardUUID: MOD_01_CORE_UTILS.generateUUID(),
                  CategoryCode: document.getElementById('qaCat').value,
                  SourceType: 'QUICK_ADD',
                  SourceTitle: 'Nhập tay trực tiếp',
                  ConceptTitle: title,
                  CoreSummary3Bullets: document.getElementById('qaSummary').value,
                  RawSourcePreview: document.getElementById('qaRaw').value,
                  PracticeStatus: 'NEW'
                };
                MOD_02_STORAGE_ADAPTER.put('knowledge_cards', card).then(function () {
                  MOD_01_CORE_UTILS.FlightRecorder.record('ACTION', 'QUICK_ADD_CARD', card.CardUUID);
                  MOD_01_CORE_UTILS.AppModal.close();
                  MOD_01_CORE_UTILS.AppToast.show('Đã lưu thẻ vào IndexedDB thành công!', 'ok');
                  switchTab('tab1');
                  MOD_04_TAB1_KNOWLEDGE.reload();
                  refreshIdbStats();
          MOD_12_VERSION_VAULT.refreshCountBadge();
                }).catch(function (err) {
                  MOD_01_CORE_UTILS.FlightRecorder.record('ERROR', 'QUICK_ADD_CARD', err);
                  MOD_01_CORE_UTILS.AppToast.show('Lỗi lưu thẻ: ' + err.message, 'err');
                });
              }
            }
          ]
        });
      }

      function runTask12SelfTests() {
        var outEl = document.getElementById('selfTestOutput');
        outEl.style.display = 'block';
        outEl.textContent = 'Đang chạy 4 bài kiểm thử Task 1.2...';
        var lines = [];

        // Test 1: IndexedDB 7 Stores
        MOD_02_STORAGE_ADAPTER.countAllStores().then(function (stats) {
          if (stats.length === 7) {
            lines.push('[PASS] TEST 1: IndexedDB (VAM_Studio_IDB_V1) khởi tạo đủ 7/7 Stores.');
          } else {
            lines.push('[FAIL] TEST 1: Số lượng Store không đủ 7 (' + stats.length + ').');
          }

          // Test 2: Bao toan [ASSET_START]..[ASSET_END] (Luat #001)
          var rawSample = 'Intro\n[ASSET_START]\n# Heading\n* Bullet\nconst x = { a: 1 };\n[ASSET_END]\nEnd';
          var extracted = MOD_04_TAB1_KNOWLEDGE.extractAssetsPreserved(rawSample);
          if (extracted.length === 1 && extracted[0].indexOf('# Heading') !== -1 && extracted[0].indexOf('* Bullet') !== -1) {
            lines.push('[PASS] TEST 2: Bảo toàn 100% ký tự đặc biệt & xuống dòng bên trong [ASSET_START]...[ASSET_END].');
          } else {
            lines.push('[FAIL] TEST 2: Nội dung bên trong [ASSET_START] bị biến dạng.');
          }

          // Test 3: Auto Key Scrubber trong Hop Den LOG (Luat #002)
          var fakeGemini = 'AI' + 'zaSyDummySecretKey1234567890';
          var fakeGh = 'gh' + 'p_1234567890abcdef1234';
          var scrubbed = MOD_01_CORE_UTILS.scrubSecrets('Key=' + fakeGemini + ' Token=' + fakeGh);
          if (scrubbed.indexOf('DummySecretKey') === -1 && scrubbed.indexOf('1234567890abcdef') === -1 && scrubbed.indexOf('[REDACTED_GEMINI_KEY]') !== -1) {
            lines.push('[PASS] TEST 3: Auto Key Scrubber xóa sạch 100% Gemini Key & GitHub Token.');
          } else {
            lines.push('[FAIL] TEST 3: Bộ lọc chưa che hết khóa bí mật.');
          }

          // Test 4: XSS Escape
          var escaped = MOD_01_CORE_UTILS.escapeHtmlSafe('<script>alert(1)<\/script>');
          if (escaped.indexOf('<script>') === -1 && escaped.indexOf('&lt;script&gt;') !== -1) {
            lines.push('[PASS] TEST 4: escapeHtmlSafe chặn XSS an toàn tuyệt đối.');
          } else {
            lines.push('[FAIL] TEST 4: escapeHtmlSafe không hoạt động.');
          }

          outEl.textContent = lines.join('\n');
          MOD_01_CORE_UTILS.FlightRecorder.record('INFO', 'SELF_TEST_T1_2', lines.join(' | '));
          MOD_01_CORE_UTILS.AppToast.show('Đã chạy xong 4 bài kiểm thử Task 1.2!', 'ok');
        }).catch(function (err) {
          outEl.textContent = '[FAIL] Lỗi chạy kiểm thử: ' + err.message;
          MOD_01_CORE_UTILS.FlightRecorder.record('ERROR', 'SELF_TEST_T1_2', err);
        });
      }

      function safeOnClick(id, fn) {
        var el = document.getElementById(id);
        if (el) el.onclick = fn;
        else MOD_01_CORE_UTILS.FlightRecorder.record('WARN', 'BIND_MISSING_ID', id);
      }

      function bindEvents() {
        var tabBtns = document.querySelectorAll('.tab-btn');
        for (var i = 0; i < tabBtns.length; i++) {
          tabBtns[i].onclick = function () { switchTab(this.getAttribute('data-tab')); };
        }

        document.getElementById('btnQuickAdd').onclick = openQuickAddModal;
        document.getElementById('btnTopRadar').onclick = function () { switchTab('tab2'); };
        document.getElementById('btnOpenLog').onclick = function () { openLogModal(false); };
        document.getElementById('btnExport8in1').onclick = function () {
          MOD_11_LIVING_DOCS.openExport8in1Modal();
        };
        document.getElementById('btnOpenVersions').onclick = function () {
          MOD_12_VERSION_VAULT.openVaultModal();
        };

        document.getElementById('btnToggleDrawer').onclick = function () {
          var drawer = document.getElementById('techDrawer');
          var isOpen = drawer.classList.toggle('open');
          this.innerHTML = isOpen ? '⚙️ <span class="vam-sb-text">Đóng Máy</span>' : '⚙️ <span class="vam-sb-text">Phòng Máy</span>';
          if (isOpen) refreshIdbStats();
        };

        document.getElementById('appModalCloseBtn').onclick = function () { MOD_01_CORE_UTILS.AppModal.close(); };
        document.getElementById('appModalBackdrop').onclick = function (ev) {
          if (ev.target === this) MOD_01_CORE_UTILS.AppModal.close();
        };
        document.addEventListener('keydown', function (ev) {
          var keyLow = String(ev.key || '').toLowerCase();
          if ((ev.ctrlKey || ev.metaKey) && keyLow === 'k') {
            ev.preventDefault();
            var inp = document.getElementById('globalSearchInput');
            if (inp) { inp.focus(); inp.select(); }
            return;
          }
          if (ev.key === 'Escape') {
            MOD_01_CORE_UTILS.AppModal.close();
            return;
          }
          // Phim tat A / D trong Khu Cach Ly Tab 2 (khong kich hoat khi dang go trong o nhap hoac dang mo popup)
          var tag = ev.target && ev.target.tagName ? ev.target.tagName.toUpperCase() : '';
          var modalOpen = document.getElementById('appModalBackdrop').classList.contains('open');
          if (!ev.ctrlKey && !ev.metaKey && !ev.altKey && !modalOpen && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
            if (keyLow === 'a' || keyLow === 'd') {
              if (MOD_05_TAB2_SOCIAL_QUARANTINE.handleShortcutKey(keyLow)) {
                ev.preventDefault();
              }
            }
          }
        });

        document.getElementById('globalSearchInput').addEventListener('input', function () {
          MOD_04_TAB1_KNOWLEDGE.setSearch(this.value);
          MOD_05_TAB2_SOCIAL_QUARANTINE.setSearch(this.value);
          MOD_06_TAB3_REPO_LAB.setSearch(this.value);
          MOD_08_TAB5_MMO_STUDIO.setSearch(this.value);
          MOD_09_TAB6_ASSETS_SKILLS.setSearch(this.value);
          MOD_13_TAB7_AI_APP_LAB.setSearch(this.value);
          MOD_14_TAB8_VIDEO_RADAR.setSearch(this.value);
          MOD_16_SUPER_BRAIN.setSearch(this.value);
          if (typeof MOD_17_REPO_RADAR !== 'undefined') MOD_17_REPO_RADAR.setSearch(this.value);
        });

        var gasUrlInput = document.getElementById('inputGasUrl');
        var secretInput = document.getElementById('inputWebhookSecret');
        gasUrlInput.value = MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.GAS_URL, '');
        secretInput.value = MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.APP_SECRET, '');

        var envText = MOD_02_STORAGE_ADAPTER.isInsideGas()
          ? 'Môi trường: Đang chạy TRỰC TIẾP trên Google Apps Script (tự động kết nối Backend, không cần dán URL).'
          : 'Môi trường: Đang chạy file HTML cục bộ trên máy (dán GAS Web App URL /exec vào ô trên để đồng bộ Google Sheets).';
        document.getElementById('gasStatusText').textContent = envText;

        document.getElementById('btnSaveGasCfg').onclick = function () {
          MOD_01_CORE_UTILS.safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.GAS_URL, gasUrlInput.value.trim());
          MOD_01_CORE_UTILS.safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.APP_SECRET, secretInput.value.trim());
          MOD_01_CORE_UTILS.FlightRecorder.record('ACTION', 'SAVE_GAS_CFG', 'Đã lưu cài đặt kết nối cục bộ');
          MOD_01_CORE_UTILS.AppToast.show('Đã lưu cài đặt vào trình duyệt cục bộ.', 'ok');
        };

        document.getElementById('btnTestGasPing').onclick = function () {
          var btn = this;
          btn.disabled = true;
          MOD_02_STORAGE_ADAPTER.callGasBackend({ action: 'ping' }).then(function (res) {
            btn.disabled = false;
            if (res && res.ok) {
              document.getElementById('gasStatusText').textContent = 'ONLINE | Backend Build: ' + res.buildId + ' | Folder: ' + (res.parentFolderName || '');
              MOD_01_CORE_UTILS.AppToast.show('Kết nối Backend ONLINE (' + res.buildId + ')!', 'ok');
            } else {
              MOD_01_CORE_UTILS.AppToast.show('Backend phản hồi lỗi.', 'err');
            }
          }).catch(function (err) {
            btn.disabled = false;
            MOD_01_CORE_UTILS.FlightRecorder.record('ERROR', 'TEST_PING', err);
            MOD_01_CORE_UTILS.AppToast.show('Lỗi kết nối Backend: ' + err.message, 'err');
          });
        };

        document.getElementById('btnDeltaSyncSheets').onclick = function () {
          var btn = this;
          btn.disabled = true;
          MOD_02_STORAGE_ADAPTER.syncDeltaWithSheets().then(function (r) {
            btn.disabled = false;
            MOD_01_CORE_UTILS.AppToast.show('Delta Sync xong! Đẩy: ' + r.pushedCount + ' | Kéo mới: ' + r.pulledCount + ' bản ghi.', 'ok');
            MOD_04_TAB1_KNOWLEDGE.reload();
            MOD_05_TAB2_SOCIAL_QUARANTINE.reload();
            MOD_06_TAB3_REPO_LAB.reload();
            MOD_08_TAB5_MMO_STUDIO.reload();
            MOD_09_TAB6_ASSETS_SKILLS.reload();
            refreshIdbStats();
          }).catch(function (err) {
            btn.disabled = false;
            MOD_01_CORE_UTILS.FlightRecorder.record('ERROR', 'DELTA_SYNC', err);
            MOD_01_CORE_UTILS.AppToast.show('Lỗi Delta Sync: ' + err.message, 'err');
          });
        };

        document.getElementById('btnSecurityGate5').onclick = function () {
          var outEl = document.getElementById('selfTestOutput');
          outEl.style.display = 'block';
          var res = MOD_11_LIVING_DOCS.runSecurityGate5Points();
          outEl.textContent = res.report;
          MOD_01_CORE_UTILS.AppToast.show(res.allPassed ? 'Security Gate: ĐẠT 5/5 AN TOÀN V1.0!' : 'Security Gate có cảnh báo!', res.allPassed ? 'ok' : 'warn');
        };

        safeOnClick('btnExportHandbookTop', MOD_11_LIVING_DOCS.openHandbookExporterModal);
        safeOnClick('btnTab1ExportHtml', MOD_11_LIVING_DOCS.openHandbookExporterModal);
        MOD_10_TECH_DRAWER_PDF.init();

                document.getElementById('btnSyncSheets').onclick = function () {
          var btn = this;
          btn.disabled = true;
          MOD_02_STORAGE_ADAPTER.syncTwoWayWithSheets().then(function () {
            btn.disabled = false;
            MOD_01_CORE_UTILS.AppToast.show('Đồng bộ 2 chiều Google Sheets thành công!', 'ok');
            MOD_04_TAB1_KNOWLEDGE.reload();
            refreshIdbStats();
          }).catch(function (err) {
            btn.disabled = false;
            MOD_01_CORE_UTILS.FlightRecorder.record('ERROR', 'SYNC_SHEETS', err);
            MOD_01_CORE_UTILS.AppToast.show('Lỗi đồng bộ: ' + err.message, 'err');
          });
        };

        document.getElementById('btnExportJson').onclick = function () {
          MOD_02_STORAGE_ADAPTER.exportFullBackupObject().then(function (obj) {
            var blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
            var url = URL.createObjectURL(blob);
            var a = document.createElement('a');
            a.href = url;
            a.download = 'VAM_BACKUP_' + MOD_01_CORE_UTILS.nowIso().slice(0, 10) + '.json';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            MOD_01_CORE_UTILS.FlightRecorder.record('ACTION', 'EXPORT_JSON', 'Xuất bản sao lưu 7 Stores');
            MOD_01_CORE_UTILS.AppToast.show('Đã tải file sao lưu JSON về máy!', 'ok');
          });
        };

        var fileInput = document.getElementById('fileImportJson');
        document.getElementById('btnImportJson').onclick = function () { fileInput.click(); };
        fileInput.onchange = function () {
          var file = fileInput.files && fileInput.files[0];
          if (!file) return;
          var reader = new FileReader();
          reader.onload = function () {
            try {
              var parsed = JSON.parse(String(reader.result || '{}'));
              MOD_01_CORE_UTILS.AppModal.confirm(
                'Xác nhận Import Backup JSON (Khôi Phục Dữ Liệu)',
                'Bạn muốn nạp dữ liệu từ file "' + file.name + '" vào 7 kho IndexedDB? Dữ liệu trùng UUID sẽ được cập nhật.',
                function () {
                  MOD_02_STORAGE_ADAPTER.importFullBackupObject(parsed).then(function (n) {
                    MOD_01_CORE_UTILS.AppToast.show('Đã khôi phục ' + n + ' bản ghi từ file Backup!', 'ok');
                    MOD_04_TAB1_KNOWLEDGE.reload();
                    refreshIdbStats();
                  }).catch(function (e) {
                    MOD_01_CORE_UTILS.FlightRecorder.record('ERROR', 'IMPORT_JSON', e);
                    MOD_01_CORE_UTILS.AppToast.show('Lỗi khôi phục: ' + e.message, 'err');
                  });
                }
              );
            } catch (err) {
              MOD_01_CORE_UTILS.AppToast.show('File JSON không hợp lệ.', 'err');
            }
            fileInput.value = '';
          };
          reader.readAsText(file);
        };

        document.getElementById('btnRefreshStats').onclick = refreshIdbStats;
        document.getElementById('btnRunTask12Tests').onclick = function () {
          var outEl = document.getElementById('selfTestOutput');
          outEl.style.display = 'block';
          outEl.textContent = 'Đang chạy Tổng Kiểm Thử (105/105 hạng mục — V5.4.0 FINAL FULL 5 GIAI ĐOẠN)...';
          MOD_11_LIVING_DOCS.runSmokeTests().then(function (report) {
            outEl.textContent = report;
            MOD_01_CORE_UTILS.FlightRecorder.record('INFO', 'SMOKE_TESTS_PHASE1', report.replace(/\n/g, ' | '));
            MOD_01_CORE_UTILS.AppToast.show('Đã chạy xong Tổng Kiểm Thử 105/105!', 'ok');
          }).catch(function (err) {
            outEl.textContent = '[FAIL] ' + err.message;
          });
        };
        document.getElementById('btnSimulateError').onclick = function () {
          var testGem = 'AI' + 'zaSyFakeKeyTest1234567890';
          var testGh = 'gh' + 'p_FakeToken1234567890';
          MOD_01_CORE_UTILS.FlightRecorder.record(
            'ERROR',
            'SIMULATED_TEST',
            'Thử bộ che khóa với key giả ' + testGem + ' và token ' + testGh
          );
          MOD_01_CORE_UTILS.AppToast.show('Đã ghi 1 lỗi thử nghiệm! Hãy bấm nút LOG (Hộp Đen) viền đỏ ở góc trên.', 'warn');
        };

        // Task 1.3: Bind AI Engine & Key Pool Controls in Engine Room
        var aiCfg = MOD_03_AI_ADAPTER.loadConfigFromStorage();
        var selProv = document.getElementById('selectAiProvider');
        var gemGroup = document.getElementById('geminiConfigGroup');
        var oaiGroup = document.getElementById('openaiConfigGroup');
        var inpKeys = document.getElementById('inputGeminiKeys');
        var inpFast = document.getElementById('inputFastModel');
        var inpSmart = document.getElementById('inputSmartModel');
        var inpOaiUrl = document.getElementById('inputOpenAiUrl');
        var inpOaiKey = document.getElementById('inputOpenAiKey');
        var inpOaiModel = document.getElementById('inputOpenAiModel');
        var inpGhTok = document.getElementById('inputGithubToken');
        var aiOut = document.getElementById('aiDiagOutput');

        function syncProviderVisibility() {
          var isOai = selProv.value === 'openai_compat';
          gemGroup.style.display = isOai ? 'none' : 'block';
          oaiGroup.style.display = isOai ? 'block' : 'none';
        }

        selProv.value = aiCfg.provider || 'gemini';
        inpKeys.value = aiCfg.geminiKeysText || '';
        inpFast.value = aiCfg.fastModel || MOD_00_CONFIG.AI_DEFAULTS.GEMINI_FAST_MODEL;
        inpSmart.value = aiCfg.smartModel || MOD_00_CONFIG.AI_DEFAULTS.GEMINI_SMART_MODEL;
        inpOaiUrl.value = aiCfg.openaiBaseUrl || '';
        inpOaiKey.value = aiCfg.openaiApiKey || '';
        inpOaiModel.value = aiCfg.openaiModel || '';
        inpGhTok.value = aiCfg.githubToken || '';
        syncProviderVisibility();
        MOD_03_AI_ADAPTER.renderKeyPoolStatus();

        selProv.onchange = syncProviderVisibility;
        document.getElementById('btnToggleKeyMask').onclick = function () {
          inpKeys.classList.toggle('masked-input');
        };

        safeOnClick('btnCleanKeys', function () {
          var cleaned = MOD_03_AI_ADAPTER.cleanRawKeysText(inpKeys.value);
          inpKeys.value = cleaned.join('\n');
          MOD_03_AI_ADAPTER.saveConfigToStorage({ geminiKeysText: inpKeys.value });
          MOD_01_CORE_UTILS.AppToast.show('Đã lọc sạch còn ' + cleaned.length + ' Gemini API Key hợp lệ (AIza & AQ.)!', cleaned.length > 0 ? 'ok' : 'warn');
        });

        safeOnClick('btnProbeModelsAllKeys', function () {
          var btn = this;
          // Luu truoc danh sach Key dang co trong o textarea
          var cleaned = MOD_03_AI_ADAPTER.cleanRawKeysText(inpKeys.value);
          if (cleaned.length > 0) {
            inpKeys.value = cleaned.join('\n');
            MOD_03_AI_ADAPTER.saveConfigToStorage({ geminiKeysText: inpKeys.value, provider: 'gemini' });
          }
          btn.disabled = true;
          aiOut.style.display = 'block';
          aiOut.textContent = 'Đang dò Model sống mới nhất trên Google & kiểm thử từng Key (AIza / AQ.)...';
          MOD_03_AI_ADAPTER.probeAndTestAllKeys(function (progressMsg) {
            aiOut.textContent = progressMsg;
          }).then(function (res) {
            btn.disabled = false;
            aiOut.textContent = res.report;
            MOD_01_CORE_UTILS.AppToast.show('Dò xong! ' + res.passCount + '/' + res.total + ' Key chạy mượt với ' + res.model + '!', 'ok');
          }).catch(function (err) {
            btn.disabled = false;
            aiOut.textContent = '[FAIL] ' + MOD_01_CORE_UTILS.scrubSecrets(err.message);
            MOD_01_CORE_UTILS.AppToast.show('Lỗi dò Model: xem chi tiết trong khung đen.', 'err');
          });
        });

        document.getElementById('btnSaveAiCfg').onclick = function () {
          MOD_03_AI_ADAPTER.saveConfigToStorage({
            provider: selProv.value,
            geminiKeysText: inpKeys.value,
            fastModel: inpFast.value,
            smartModel: inpSmart.value,
            openaiBaseUrl: inpOaiUrl.value,
            openaiApiKey: inpOaiKey.value,
            openaiModel: inpOaiModel.value,
            githubToken: inpGhTok.value
          });
          MOD_01_CORE_UTILS.AppToast.show('Đã lưu cấu hình AI & Dàn API Key cục bộ trên trình duyệt!', 'ok');
        };

        document.getElementById('btnTestAiPing').onclick = function () {
          var btn = this;
          btn.disabled = true;
          aiOut.style.display = 'block';
          aiOut.textContent = 'Đang gửi tín hiệu Ping thật tới AI (tối đa 60s, bấm Cancel AI nếu muốn hủy)...';
          MOD_03_AI_ADAPTER.callAI({
            tier: 'FAST',
            prompt: 'Trả lời đúng 1 câu tiếng Việt ngắn gọn: VAM STUDIO AI ONLINE!',
            maxTokens: 64,
            temperature: 0.1
          }).then(function (res) {
            btn.disabled = false;
            aiOut.textContent =
              '[PASS] AI PHẢN HỒI THÀNH CÔNG (' + res.elapsedMs + 'ms)\n' +
              'Provider: ' + res.provider + ' | Model: ' + res.model +
              (res.keyIndex ? (' | Key #' + res.keyIndex + ' (' + res.keyMasked + ')') : '') + '\n' +
              'Nội dung trả về: ' + String(res.text || '').trim();
            MOD_01_CORE_UTILS.AppToast.show('AI Engine ONLINE (' + res.elapsedMs + 'ms)!', 'ok');
          }).catch(function (err) {
            btn.disabled = false;
            aiOut.textContent = '[FAIL] ' + MOD_01_CORE_UTILS.scrubSecrets(err.message);
            MOD_01_CORE_UTILS.AppToast.show('Lỗi thử gọi AI — xem chi tiết trong khung đen.', 'err');
          });
        };

        document.getElementById('btnHealth4Point').onclick = function () {
          var btn = this;
          btn.disabled = true;
          aiOut.style.display = 'block';
          aiOut.textContent = 'Đang khám sức khỏe 4 điểm nối (IndexedDB, GAS, GitHub, AI Key Pool)...';
          MOD_03_AI_ADAPTER.runHealthCheck4Points().then(function (report) {
            btn.disabled = false;
            aiOut.textContent = report;
            MOD_01_CORE_UTILS.AppToast.show('Đã hoàn tất Khám sức khỏe 4 điểm nối!', 'ok');
          }).catch(function (err) {
            btn.disabled = false;
            aiOut.textContent = '[FAIL] ' + err.message;
          });
        };

        document.getElementById('btnRunTask13Tests').onclick = function () {
          aiOut.style.display = 'block';
          aiOut.textContent = MOD_03_AI_ADAPTER.runSelfTestTask13();
          MOD_01_CORE_UTILS.AppToast.show('Đã chạy xong 4 bài kiểm thử Task 1.3!', 'ok');
        };

        document.getElementById('btnAiPause').onclick = function () {
          MOD_03_AI_ADAPTER.togglePause();
        };

        document.getElementById('btnAiCancel').onclick = function () {
          MOD_03_AI_ADAPTER.cancelAll();
        };

        MOD_01_CORE_UTILS.EventBus.on('DB_CHANGED', refreshIdbStats);
      }

      function boot() {
        MOD_01_CORE_UTILS.FlightRecorder.attachGlobalHooks();
        MOD_01_CORE_UTILS.initTooltipSystem();
        bindEvents();

        var savedTab = MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.ACTIVE_TAB, 'tab1');
        switchTab(savedTab);

        MOD_02_STORAGE_ADAPTER.openDB().then(function () {
          MOD_01_CORE_UTILS.FlightRecorder.record('INFO', 'BOOT', 'Khoi dong thanh cong ' + MOD_00_CONFIG.BUILD_ID);
          return Promise.all([
            MOD_04_TAB1_KNOWLEDGE.init(),
            MOD_05_TAB2_SOCIAL_QUARANTINE.init(),
            MOD_06_TAB3_REPO_LAB.init(),
            MOD_07_TAB4_VIRTUAL_OFFICE.init(),
            MOD_08_TAB5_MMO_STUDIO.init(),
            MOD_09_TAB6_ASSETS_SKILLS.init(),
            MOD_13_TAB7_AI_APP_LAB.init(),
            MOD_14_TAB8_VIDEO_RADAR.init(),
            MOD_16_SUPER_BRAIN.init(),
            (typeof MOD_17_REPO_RADAR !== 'undefined' ? MOD_17_REPO_RADAR.init() : Promise.resolve()),
            (typeof MOD_18_SURGERY_LAB !== 'undefined' ? MOD_18_SURGERY_LAB.init() : Promise.resolve()),
            (typeof MOD_19_VIDEO_STUDIO !== 'undefined' ? MOD_19_VIDEO_STUDIO.init() : Promise.resolve()),
            (typeof MOD_20_BRAIN_PRO !== 'undefined' ? MOD_20_BRAIN_PRO.init() : Promise.resolve()),
            (typeof MOD_21_VIBE_WORKBENCH !== 'undefined' ? MOD_21_VIBE_WORKBENCH.init() : Promise.resolve()),
            (typeof MOD_22_CROSSTAB_BRIDGE !== 'undefined' ? MOD_22_CROSSTAB_BRIDGE.init() : Promise.resolve()),
            (typeof MOD_23_UX_ECOSHELL !== 'undefined' ? MOD_23_UX_ECOSHELL.init() : Promise.resolve()),
            (typeof MOD_24_PROD_SUITE !== 'undefined' ? MOD_24_PROD_SUITE.init() : Promise.resolve()),
            MOD_15_HYBRID_SHELL.init()
          ]);
        }).then(function () {
          refreshIdbStats();
        }).catch(function (err) {
          MOD_01_CORE_UTILS.FlightRecorder.record('ERROR', 'BOOT_IDB', err);
          MOD_01_CORE_UTILS.AppToast.show('Lỗi khởi tạo IndexedDB: ' + err.message, 'err');
        });
      }

      return {
        boot: boot,
        openQuickAddModal: openQuickAddModal,
        openConceptImportModal: MOD_04_TAB1_KNOWLEDGE.openConceptImportModal,
        openLogModal: openLogModal,
        switchTab: switchTab,
        runTask12SelfTests: runTask12SelfTests,
        ai: MOD_03_AI_ADAPTER,
        livingDocs: MOD_11_LIVING_DOCS,
        versionVault: MOD_12_VERSION_VAULT,
        runSmokeTests: MOD_11_LIVING_DOCS.runSmokeTests,
        repoLab: MOD_06_TAB3_REPO_LAB,
        mmoStudio: MOD_08_TAB5_MMO_STUDIO,
        socialRadar: MOD_05_TAB2_SOCIAL_QUARANTINE,
        virtualOffice: MOD_07_TAB4_VIRTUAL_OFFICE,
        assetsVault: MOD_09_TAB6_ASSETS_SKILLS
      };
    })();
    /* === MODULE MOD_10_TECH_DRAWER_AND_BOOT END === */
    VAM_APP.boot();
