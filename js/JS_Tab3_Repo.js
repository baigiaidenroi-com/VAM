/* =========================================================================
     * === MODULE MOD_06_TAB3_REPO_LAB START ===
     * V1.4.0 T3_PRO: Phong Mo GitHub Repo Pro — Nap dxdiag.txt cau hinh may that,
     * Bang So Sanh Da Repo (Uu/Nhuoc/Cong nang/Giong-Khac + AI Chot Keo #1),
     * Huy Hieu Nen Tang / Phan Mem Can Cai, Danh Gia Ap Dung Vao VAM Studio,
     * Huong Dan Low-Tech A-Z + Lenh Moi Toi Uu Rieng Cho GEMINI PRO (kem phuong an
     * thay the Claude), va Khu 1-CLICK THUC THI (Cloud Sandbox / file .bat Windows)!
     * ========================================================================= */
    var MOD_06_TAB3_REPO_LAB = (function () {
      var state = {
        allRepos: [],
        filteredRepos: [],
        selectedId: null,
        compareIds: {},
        compareOpen: false,
        filterMode: 'ALL',
        searchQuery: '',
        page: 1,
        isScanning: false,
        cancelRequested: false,
        dxdiag: null,
        savedVault: [],
        vaultOpen: false,
        vaultSearch: '',
        vaultTagFilter: 'ALL',
        activeDetailTab: 'overview',
        installedLocalMap: {},
        pendingInboxUrls: [],
        pendingCheckedMap: {},
        pendingSearchQuery: '',
        pcEnv: null,
        recentIds: [],
        multiFilters: { mmoSafe: false, lightHw: false, hasWebUi: false, noHiddenCost: false, savedOnly: false, installedOnly: false }
      };

      /* === 1. DXDIAG PARSER (DOC CAU HINH MAY WINDOWS THAT) === */
      function parseDxDiagText(rawText) {
        var txt = String(rawText || '');
        if (!txt.trim()) return null;

        function matchVal(re) {
          var m = txt.match(re);
          return m ? String(m[1] || '').trim() : '';
        }

        var os = matchVal(/Operating System:\s*([^\r\n]+)/i);
        var model = matchVal(/System Model:\s*([^\r\n]+)/i);
        var manufacturer = matchVal(/System Manufacturer:\s*([^\r\n]+)/i);
        var cpu = matchVal(/Processor:\s*([^\r\n]+)/i);
        var memRaw = matchVal(/Memory:\s*([^\r\n]+)/i);
        var gpu = matchVal(/Card name:\s*([^\r\n]+)/i);
        var vramRaw = matchVal(/Dedicated Memory:\s*([^\r\n]+)/i) || matchVal(/Display Memory:\s*([^\r\n]+)/i);
        var directx = matchVal(/DirectX Version:\s*([^\r\n]+)/i);

        var ramMb = 0;
        var mMb = memRaw.match(/([0-9,]+)\s*MB/i);
        if (mMb) ramMb = parseInt(mMb[1].replace(/,/g, ''), 10) || 0;
        var ramGb = ramMb > 0 ? Math.round((ramMb / 1024) * 10) / 10 : 0;

        var vramMb = 0;
        var mv = vramRaw.match(/([0-9,]+)\s*MB/i);
        if (mv) vramMb = parseInt(mv[1].replace(/,/g, ''), 10) || 0;

        var hasDiscreteGpu = /nvidia|geforce|rtx|gtx|quadro|radeon rx|arc a/i.test(gpu);
        var isOldCpu = /core\(tm\)\s*i3\s*cpu\s*m|core\s*2|pentium|celeron|athlon|atom/i.test(cpu);

        var tier = 'MID';
        if ((ramGb > 0 && ramGb <= 4.5) || (isOldCpu && !hasDiscreteGpu)) tier = 'LOW';
        else if (ramGb >= 15 && hasDiscreteGpu) tier = 'HIGH';
        else if (ramGb >= 15) tier = 'MID_HIGH';

        var summaryLine = [
          (manufacturer && model && model.indexOf(manufacturer) === -1) ? (manufacturer + ' ' + model) : (model || 'Windows PC'),
          cpu ? cpu.replace(/\(R\)|\(TM\)/gi, '').split(',')[0].trim() : 'CPU chưa rõ',
          ramGb > 0 ? ('RAM ' + ramGb + ' GB') : (memRaw || 'RAM chưa rõ'),
          gpu ? (gpu.replace(/\(R\)|\(TM\)/gi, '').trim() + (hasDiscreteGpu ? ' (GPU Rời)' : ' (Onboard)')) : 'GPU Onboard'
        ].join(' | ');

        return {
          os: os || 'Windows',
          model: model || 'PC',
          cpu: cpu || 'Unknown CPU',
          ramMb: ramMb,
          ramGb: ramGb,
          gpu: gpu || 'Onboard Graphics',
          vramMb: vramMb,
          hasDiscreteGpu: hasDiscreteGpu,
          isOldCpu: isOldCpu,
          directx: directx,
          tier: tier,
          summaryLine: summaryLine,
          loadedAt: MOD_01_CORE_UTILS.nowIso()
        };
      }

      function loadSavedDxDiag() {
        var raw = MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.USER_DXDIAG_PROFILE, '');
        if (!raw) { state.dxdiag = null; return null; }
        try {
          state.dxdiag = JSON.parse(raw);
          return state.dxdiag;
        } catch (e) {
          state.dxdiag = null;
          return null;
        }
      }

      function saveDxDiag(profile) {
        state.dxdiag = profile || null;
        MOD_01_CORE_UTILS.safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.USER_DXDIAG_PROFILE, profile ? JSON.stringify(profile) : '');
        renderDxDiagBanner();
      }

      function renderDxDiagBanner() {
        var box = document.getElementById('tab3DxdiagBanner');
        var infoEl = document.getElementById('tab3DxdiagInfo');
        var btnReeval = document.getElementById('btnTab3ReevalHw');
        var btnClear = document.getElementById('btnTab3ClearDxdiag');
        if (!box || !infoEl) return;

        if (state.dxdiag && state.dxdiag.summaryLine) {
          box.classList.remove('missing');
          var tierLbl = state.dxdiag.tier === 'LOW'
            ? 'Cấu hình nhẹ/cũ (Ưu tiên Web/Cloud 0đ & tránh Docker/GPU local)'
            : (state.dxdiag.tier === 'HIGH' ? 'Cấu hình mạnh (Có GPU rời)' : 'Cấu hình trung bình (Ưu tiên nhẹ, tránh GPU nặng)');
          infoEl.innerHTML =
            '<span class="badge badge-green">ĐÃ NẠP DXDIAG THẬT</span> ' +
            '<strong>' + MOD_01_CORE_UTILS.escapeHtmlSafe(state.dxdiag.summaryLine) + '</strong> ' +
            '<span class="muted">— ' + MOD_01_CORE_UTILS.escapeHtmlSafe(state.dxdiag.os || '') + ' | Phân hạng: <strong>' + tierLbl + '</strong></span>';
          if (btnReeval) btnReeval.style.display = 'inline-flex';
          if (btnClear) btnClear.style.display = 'inline-flex';
        } else {
          box.classList.add('missing');
          infoEl.innerHTML =
            '<strong>Chưa nạp file cấu hình máy (dxdiag.txt):</strong> Đang tạm chấm theo chuẩn laptop cấu hình vừa (Core i3 / 4–8GB RAM / Không GPU rời). ' +
            '<span class="muted">Lấy file trong 5 giây: nhấn <strong>Win + R</strong> -&gt; gõ <strong>dxdiag</strong> -&gt; Enter -&gt; bấm <strong>Save All Information...</strong> rồi bấm <strong>+ Nạp file dxdiag.txt</strong>.</span>';
          if (btnReeval) btnReeval.style.display = 'none';
          if (btnClear) btnClear.style.display = 'none';
        }
        var envEl = document.getElementById('tab3PcEnvInfo');
        if (envEl) {
          var env = state.pcEnv || loadSavedPcEnv();
          if (env) {
            var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
            envEl.innerHTML = '<strong>Môi trường Windows:</strong> ' +
              '<span class="' + (env.git ? 't3-env-pill-ok' : 't3-env-pill-miss') + '">Git ' + (env.git ? '✓' : '✗') + '</span>' +
              '<span class="' + (env.node ? 't3-env-pill-ok' : 't3-env-pill-miss') + '">Node ' + esc(env.node || '✗') + '</span>' +
              '<span class="' + (env.python ? 't3-env-pill-ok' : 't3-env-pill-miss') + '">Python ' + (env.python ? '✓' : '✗') + '</span>' +
              '<span class="' + (env.ffmpeg ? 't3-env-pill-ok' : 't3-env-pill-miss') + '">FFmpeg ' + (env.ffmpeg ? '✓' : '✗') + '</span>' +
              '<span class="' + (env.docker ? 't3-env-pill-ok' : 't3-env-pill-miss') + '">Docker ' + (env.docker ? '✓' : '✗') + '</span>';
          } else {
            envEl.innerHTML = '<span class="muted">Môi trường Windows (Git/Node/Python/FFmpeg): Chưa quét — bấm nút <strong>Môi Trường PC</strong> ở góc trên phải để kiểm tra 1 lần.</span>';
          }
        }
      }

      /* === 1B. KHO REPO DA LUU RIENG (SAVED REPO VAULT — BAO VE 100% KHI XOA TRIAL) === */
      function loadSavedVault() {
        var raw = MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.SAVED_REPO_VAULT, '[]');
        try {
          var arr = JSON.parse(raw);
          state.savedVault = Array.isArray(arr) ? arr : [];
        } catch (e) {
          state.savedVault = [];
        }
        return state.savedVault;
      }

      function persistSavedVault() {
        MOD_01_CORE_UTILS.safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.SAVED_REPO_VAULT, JSON.stringify(state.savedVault || []));
      }

      function getProtectedVaultMap() {
        loadSavedVault();
        var map = {};
        for (var i = 0; i < state.savedVault.length; i++) {
          var fn = String(state.savedVault[i].repoFullName || '').toLowerCase().trim();
          if (fn) map[fn] = true;
        }
        for (var j = 0; j < state.allRepos.length; j++) {
          if (state.allRepos[j].IsSavedVault) {
            var rfn = String(state.allRepos[j].RepoFullName || '').toLowerCase().trim();
            if (rfn) map[rfn] = true;
          }
        }
        return map;
      }

      function isRepoInSavedVault(repoFullName) {
        var fn = String(repoFullName || '').toLowerCase().trim();
        if (!fn) return false;
        return state.savedVault.some(function (x) { return String(x.repoFullName || '').toLowerCase() === fn; });
      }

      function upsertSavedVaultEntries(entriesList) {
        loadSavedVault();
        var added = 0;
        var updated = 0;
        var now = MOD_01_CORE_UTILS.nowIso();

        (entriesList || []).forEach(function (item) {
          var fn = parseGithubFullName(item.repoFullName || item.repoUrl || '');
          if (!fn) return;
          var idx = -1;
          for (var i = 0; i < state.savedVault.length; i++) {
            if (String(state.savedVault[i].repoFullName || '').toLowerCase() === fn) { idx = i; break; }
          }
          if (idx === -1) {
            state.savedVault.unshift({
              repoFullName: fn,
              repoUrl: 'https://github.com/' + fn,
              tag: String(item.tag || 'Chung').trim() || 'Chung',
              note: String(item.note || '').trim(),
              savedAt: now
            });
            added++;
          } else {
            if (item.tag && String(item.tag).trim()) state.savedVault[idx].tag = String(item.tag).trim();
            if (item.note !== undefined && String(item.note).trim()) state.savedVault[idx].note = String(item.note).trim();
            updated++;
          }
        });
        persistSavedVault();
        return { added: added, updated: updated, total: state.savedVault.length };
      }

      function removeFromSavedVault(repoFullName) {
        var fn = String(repoFullName || '').toLowerCase().trim();
        loadSavedVault();
        state.savedVault = state.savedVault.filter(function (x) {
          return String(x.repoFullName || '').toLowerCase() !== fn;
        });
        persistSavedVault();

        // Bo co IsSavedVault tren ban ghi repo_profiles (neu co)
        var matchRec = state.allRepos.find(function (r) { return String(r.RepoFullName || '').toLowerCase() === fn; });
        if (matchRec) {
          matchRec.IsSavedVault = false;
          return MOD_02_STORAGE_ADAPTER.put('repo_profiles', matchRec).then(reload);
        }
        render();
        return Promise.resolve();
      }

      function toggleRepoSavedVault(repoRecord) {
        var fn = String(repoRecord.RepoFullName || '').toLowerCase().trim();
        if (isRepoInSavedVault(fn) || repoRecord.IsSavedVault) {
          return removeFromSavedVault(fn).then(function () {
            MOD_01_CORE_UTILS.AppToast.show('Đã gỡ "' + fn + '" khỏi Kho Đã Lưu Riêng.', 'info');
          });
        } else {
          var tagVal = String(repoRecord.VaultTag || '').trim() || (repoRecord.Language ? String(repoRecord.Language) : 'Chung');
          upsertSavedVaultEntries([{ repoFullName: fn, repoUrl: repoRecord.RepoUrl, tag: tagVal, note: repoRecord.UserNote || '' }]);
          repoRecord.IsSavedVault = true;
          repoRecord.VaultTag = tagVal;
          return MOD_02_STORAGE_ADAPTER.put('repo_profiles', repoRecord).then(function () {
            MOD_01_CORE_UTILS.AppToast.show('Đã LƯU "' + fn + '" vào Kho Riêng (bảo vệ 100% khỏi Xóa Trial)!', 'ok');
            reload();
          });
        }
      }

      function savePastedLinksToVault() {
        var ta = document.getElementById('repoBatchInput');
        var tagInp = document.getElementById('repoQuickSaveTag');
        var rawLines = String((ta && ta.value) || '').split(/\r?\n/);
        var customTag = String((tagInp && tagInp.value) || '').trim() || 'Đã Lưu';
        var toSave = [];
        for (var i = 0; i < rawLines.length; i++) {
          var fn = parseGithubFullName(rawLines[i]);
          if (fn) toSave.push({ repoFullName: fn, tag: customTag });
        }
        if (toSave.length === 0) {
          return MOD_01_CORE_UTILS.AppToast.show('Chưa có link GitHub hợp lệ nào trong ô dán để lưu vào Kho Riêng!', 'warn');
        }
        var stat = upsertSavedVaultEntries(toSave);

        // Dong bo co IsSavedVault cho cac Repo da duoc mo truoc do
        var syncJobs = [];
        toSave.forEach(function (item) {
          var exist = state.allRepos.find(function (r) { return String(r.RepoFullName || '').toLowerCase() === item.repoFullName; });
          if (exist) {
            exist.IsSavedVault = true;
            if (!exist.VaultTag) exist.VaultTag = customTag;
            syncJobs.push(MOD_02_STORAGE_ADAPTER.put('repo_profiles', exist));
          }
        });

        Promise.all(syncJobs).then(function () {
          state.vaultOpen = true;
          MOD_01_CORE_UTILS.AppToast.show(
            'Đã lưu vào Kho Riêng (bất tử khỏi Xóa Trial): +' + stat.added + ' mới' + (stat.updated ? (', cập nhật ' + stat.updated) : '') + ' | Tổng Kho: ' + stat.total + ' Repo!',
            'ok'
          );
          reload();
        });
      }

      function openEditVaultItemModal(vaultItem) {
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        var bodyHtml =
          '<div class="field-row"><label class="field-label">GitHub Repo:</label><div><strong>' + esc(vaultItem.repoFullName) + '</strong></div></div>' +
          '<div class="field-row"><label class="field-label" for="editVaultTag">Nhãn phân loại (Tag — VD: EdTech EMI, OCR PDF, Video AI):</label><input id="editVaultTag" type="text" class="text-input" value="' + esc(vaultItem.tag || 'Chung') + '"></div>' +
          '<div class="field-row"><label class="field-label" for="editVaultNote">Ghi chú cá nhân (để sau này nhớ ngay tại sao lưu):</label><textarea id="editVaultNote" class="text-area" rows="3" placeholder="VD: Dùng phần OCR bảng biểu để ghép vào App dạy Toán...">' + esc(vaultItem.note || '') + '</textarea></div>';

        MOD_01_CORE_UTILS.AppModal.open({
          title: 'Sửa Nhãn & Ghi Chú — Kho Repo Đã Lưu',
          bodyHtml: bodyHtml,
          buttons: [
            { label: 'Hủy', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } },
            {
              label: 'Lưu Thay Đổi',
              cls: 'btn btn-green',
              onClick: function () {
                var newTag = (document.getElementById('editVaultTag').value || '').trim() || 'Chung';
                var newNote = (document.getElementById('editVaultNote').value || '').trim();
                upsertSavedVaultEntries([{ repoFullName: vaultItem.repoFullName, tag: newTag, note: newNote }]);
                var exist = state.allRepos.find(function (r) { return String(r.RepoFullName || '').toLowerCase() === vaultItem.repoFullName.toLowerCase(); });
                var p = exist ? (exist.IsSavedVault = true, exist.VaultTag = newTag, exist.UserNote = newNote, MOD_02_STORAGE_ADAPTER.put('repo_profiles', exist)) : Promise.resolve();
                p.then(function () {
                  MOD_01_CORE_UTILS.AppModal.close();
                  MOD_01_CORE_UTILS.AppToast.show('Đã cập nhật nhãn & ghi chú trong Kho Đã Lưu!', 'ok');
                  reload();
                });
              }
            }
          ]
        });
      }

      function renderSavedVaultPanel() {
        loadSavedVault();
        var panel = document.getElementById('tab3SavedVaultPanel');
        var grid = document.getElementById('tab3SavedVaultGrid');
        var tagSel = document.getElementById('tab3VaultTagFilter');
        var btnCnt = document.getElementById('tab3VaultBtnCount');
        var statCnt = document.getElementById('tab3StatVault');

        if (btnCnt) btnCnt.textContent = String(state.savedVault.length);
        if (statCnt) statCnt.textContent = String(state.savedVault.length);
        if (!panel || !grid) return;

        panel.style.display = state.vaultOpen ? 'block' : 'none';
        if (!state.vaultOpen) return;

        // Hien thi Thu Muc Du An Thuc Te (Project Folders) tren Kho Da Luu!
        var folderBar = document.getElementById('tab3VaultProjectFolders');
        var tagsMap = {};
        state.savedVault.forEach(function (v) { tagsMap[v.tag || 'Chung'] = (tagsMap[v.tag || 'Chung'] || 0) + 1; });
        if (folderBar) {
          var folderNames = PRESET_PROJECT_FOLDERS.slice();
          Object.keys(tagsMap).forEach(function (tk) { if (folderNames.indexOf(tk) === -1) folderNames.push(tk); });
          var fEsc = MOD_01_CORE_UTILS.escapeHtmlSafe;
          folderBar.innerHTML =
            '<button type="button" class="t3-vf-pill ' + (state.vaultTagFilter === 'ALL' ? 'active' : '') + '" data-vf-tag="ALL">Tất cả (' + state.savedVault.length + ')</button>' +
            folderNames.map(function (fn) {
              var cnt = tagsMap[fn] || 0;
              return '<button type="button" class="t3-vf-pill ' + (state.vaultTagFilter === fn ? 'active' : '') + '" data-vf-tag="' + fEsc(fn) + '">' + fEsc(fn) + ' (' + cnt + ')</button>';
            }).join('');
          var vfBtns = folderBar.querySelectorAll('[data-vf-tag]');
          for (var vf = 0; vf < vfBtns.length; vf++) {
            vfBtns[vf].onclick = function () {
              state.vaultTagFilter = this.getAttribute('data-vf-tag');
              renderSavedVaultPanel();
            };
          }
        }

        // Populate tag dropdown
        if (tagSel) {
          var tagKeys = Object.keys(tagsMap).sort();
          if (state.vaultTagFilter !== 'ALL' && !tagsMap[state.vaultTagFilter]) state.vaultTagFilter = 'ALL';
          tagSel.innerHTML = '<option value="ALL">Tất cả nhóm Tag (' + state.savedVault.length + ')</option>' +
            tagKeys.map(function (t) {
              return '<option value="' + MOD_01_CORE_UTILS.escapeHtmlSafe(t) + '"' + (state.vaultTagFilter === t ? ' selected' : '') + '>' +
                MOD_01_CORE_UTILS.escapeHtmlSafe(t) + ' (' + tagsMap[t] + ')</option>';
            }).join('');
        }

        var list = state.savedVault.filter(function (v) {
          if (state.vaultTagFilter !== 'ALL' && (v.tag || 'Chung') !== state.vaultTagFilter) return false;
          if (state.vaultSearch) {
            var hay = (String(v.repoFullName) + ' ' + String(v.tag || '') + ' ' + String(v.note || '')).toLowerCase();
            if (hay.indexOf(state.vaultSearch) === -1) return false;
          }
          return true;
        });

        if (list.length === 0) {
          grid.innerHTML = '<div class="state-box" style="background:#fff;"><p>Kho Repo Đã Lưu đang trống. Hãy dán link vào ô bên dưới rồi bấm <strong>+ Lưu Link Vào Kho Riêng</strong> (hoặc bấm <strong>Lưu Kho Riêng</strong> trên bất kỳ Repo nào bạn thích) — nút Xóa Trial sẽ không bao giờ đụng tới kho này!</p></div>';
          return;
        }

        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        var htmlItems = list.map(function (v, idx) {
          var analyzed = state.allRepos.find(function (r) { return String(r.RepoFullName || '').toLowerCase() === String(v.repoFullName || '').toLowerCase(); });
          return '<div class="t3-vault-item">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">' +
              '<a href="' + esc(v.repoUrl) + '" target="_blank" rel="noopener" style="font-weight:700;font-size:12.5px;color:var(--primary);text-decoration:none;word-break:break-word;">' + esc(v.repoFullName) + ' ↗</a>' +
              '<span class="badge badge-green">' + esc(v.tag || 'Chung') + '</span>' +
            '</div>' +
            '<div class="muted" style="font-size:11px;">' +
              (analyzed ? ('Đã mổ: Fit <strong>' + analyzed.FitScore + '/100</strong> | ' + esc(analyzed.LicenseType)) : 'Đã lưu link (chưa mổ — bấm Đưa Lên Mổ để phân tích)') +
              (v.note ? ('<br>Ghi chú: ' + esc(v.note)) : '') +
            '</div>' +
            '<div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:2px;">' +
              (analyzed
                ? '<button type="button" class="btn btn-primary" data-v-focus="' + esc(analyzed.RepoUUID) + '" style="padding:3px 7px;font-size:11px;">Xem Hồ Sơ</button>'
                : '<button type="button" class="btn btn-primary" data-v-load="' + esc(v.repoUrl) + '" style="padding:3px 7px;font-size:11px;">Đưa Lên Ô Mổ</button>') +
              '<button type="button" class="btn" data-v-edit="' + idx + '" style="padding:3px 7px;font-size:11px;">Sửa Tag/Note</button>' +
              '<button type="button" class="btn" data-v-rm="' + esc(v.repoFullName) + '" style="padding:3px 7px;font-size:11px;color:var(--red);">Gỡ</button>' +
            '</div>' +
          '</div>';
        }).join('');

        grid.innerHTML = '<div class="t3-vault-grid">' + htmlItems + '</div>';

        var fBtns = grid.querySelectorAll('[data-v-focus]');
        for (var a = 0; a < fBtns.length; a++) {
          fBtns[a].onclick = function () {
            state.selectedId = this.getAttribute('data-v-focus');
            state.filterMode = 'ALL';
            var fs = document.getElementById('repoFilterSelect');
            if (fs) fs.value = 'ALL';
            render();
            var det = document.getElementById('tab3DetailContainer');
            if (det && det.scrollIntoView) det.scrollIntoView({ behavior: 'smooth', block: 'start' });
          };
        }
        var lBtns = grid.querySelectorAll('[data-v-load]');
        for (var b = 0; b < lBtns.length; b++) {
          lBtns[b].onclick = function () {
            var u = this.getAttribute('data-v-load');
            var ta = document.getElementById('repoBatchInput');
            if (ta) ta.value = ta.value.trim() ? (ta.value.trim() + '\n' + u) : u;
            MOD_01_CORE_UTILS.AppToast.show('Đã đưa ' + u + ' lên ô nhập — bấm "Analyze Repos" để mổ!', 'ok');
          };
        }
        var eBtns = grid.querySelectorAll('[data-v-edit]');
        for (var c = 0; c < eBtns.length; c++) {
          eBtns[c].onclick = function () {
            openEditVaultItemModal(list[Number(this.getAttribute('data-v-edit'))]);
          };
        }
        var rBtns = grid.querySelectorAll('[data-v-rm]');
        for (var d = 0; d < rBtns.length; d++) {
          rBtns[d].onclick = function () {
            var fn = this.getAttribute('data-v-rm');
            MOD_01_CORE_UTILS.AppModal.confirm('Gỡ khỏi Kho Đã Lưu', 'Gỡ "' + fn + '" khỏi Kho Repo Đã Lưu Riêng?', function () {
              removeFromSavedVault(fn);
            });
          };
        }
      }

      /* XOA TRIAL TAB 3 AN TOAN (CHI XOA REPO THU NGHIEM, BAO VE 100% KHO DA LUU + DXDIAG) */
      function openPurgeTab3TrialModal() {
        var protMap = getProtectedVaultMap();
        var trialCnt = 0;
        var keptCnt = 0;
        state.allRepos.forEach(function (r) {
          var fn = String(r.RepoFullName || '').toLowerCase().trim();
          if (r.IsSavedVault || protMap[fn]) keptCnt++;
          else trialCnt++;
        });

        var bodyHtml =
          '<p style="margin-top:0;color:#b91c1c;font-weight:700;">Xác nhận dọn sạch Repo thử nghiệm (Trial) trong Tab 3:</p>' +
          '<ul style="font-size:13px;padding-left:18px;margin:6px 0 10px 0;">' +
            '<li>Sẽ <strong>XÓA SẠCH ' + trialCnt + ' Repo thử nghiệm</strong> (chưa bấm Lưu Kho Riêng) trên cả trình duyệt (IndexedDB) và Google Sheets (<code>4_Github_Repo_Vault</code>).</li>' +
            '<li>Sẽ <strong>GIỮ NGUYÊN 100% ' + Math.max(keptCnt, state.savedVault.length) + ' Repo</strong> trong <strong>Kho Repo Đã Lưu Riêng (Saved Vault)</strong> của bạn!</li>' +
            '<li><strong>GIỮ NGUYÊN 100%</strong> file cấu hình máy <code>dxdiag.txt</code> và toàn bộ dữ liệu Tab 1, Tab 2, Tab 4, Tab 5, Tab 6!</li>' +
          '</ul>' +
          (trialCnt === 0 ? '<p class="muted">Hiện không còn Repo thử nghiệm nào chưa lưu để xóa.</p>' : '');

        MOD_01_CORE_UTILS.AppModal.open({
          title: 'Xác Nhận Xóa Trial Tab 3 (Bảo Vệ Kho Đã Lưu)',
          bodyHtml: bodyHtml,
          buttons: [
            { label: 'Hủy (Cancel)', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } },
            {
              label: 'XÓA ' + trialCnt + ' REPO TRIAL (GIỮ KHO ĐÃ LƯU)',
              cls: 'btn btn-red',
              onClick: function () {
                MOD_01_CORE_UTILS.AppModal.close();
                var protNames = Object.keys(protMap);
                MOD_01_CORE_UTILS.AppToast.show('Đang xóa Repo thử nghiệm trên trình duyệt & Google Sheets...', 'info');
                Promise.all([
                  MOD_02_STORAGE_ADAPTER.purgeRepoTrialLocalRecords(protMap),
                  MOD_02_STORAGE_ADAPTER.callGasBackend({ action: 'purgeRepoTrialData', protectedRepoNames: protNames })
                    .catch(function (e) { return { ok: false, error: e.message }; })
                ]).then(function (res) {
                  var loc = res[0] || {};
                  var srv = res[1] || {};
                  state.compareIds = {};
                  state.compareOpen = false;
                  state.selectedId = null;
                  var ta = document.getElementById('repoBatchInput');
                  if (ta) ta.value = '';
                  reload();
                  MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
                  if (srv.ok) {
                    MOD_01_CORE_UTILS.AppToast.show(
                      'ĐÃ XÓA SẠCH ' + Math.max(Number(loc.removedCount || 0), Number(srv.purgedCount || 0)) + ' Repo Trial! Giữ nguyên 100% ' + Math.max(Number(loc.keptCount || 0), state.savedVault.length) + ' Repo trong Kho Đã Lưu!',
                      'ok'
                    );
                  } else {
                    MOD_01_CORE_UTILS.AppToast.show(
                      'Đã xóa ' + Number(loc.removedCount || 0) + ' Repo Trial trên trình duyệt! (Cập nhật Code.gs v1.4.1 để dọn đồng bộ luôn trên Sheets).',
                      'warn'
                    );
                  }
                });
              }
            }
          ]
        });
      }

      /* Chon thong minh phuong an 1-Click KHUYEN DUNG NHAT theo cong nghe Repo & may DxDiag that */
      function getSmartRecommended1Click(repoRecord, plat) {
        var dx = state.dxdiag || loadSavedDxDiag();
        var vramLow = !dx || !dx.hasDiscreteGpu || Number(dx.vramMb || 0) < 4000;
        if (plat.needsGpu && vramLow) {
          return {
            bestKey: 'cloud',
            reason: 'Repo này cần GPU lớn hơn 2GB VRAM (MX130 chạy local sẽ tràn VRAM) -> Khuyên bấm Cách 1 (Google Colab GPU 0đ) hoặc Cách 3 (Gemini Pro rút gọn)!'
          };
        }
        if (plat.needsDocker && (!dx || Number(dx.ramGb || 0) <= 12)) {
          return {
            bestKey: 'gemini',
            reason: 'Repo gốc dùng Docker nặng RAM -> Khuyên bấm Cách 3 (nhờ Gemini Pro chỉ cách chạy nhẹ không cần Docker) hoặc Cách 1 (Codespaces Cloud PC)!'
          };
        }
        if (plat.hasHtmlOnly || plat.hasGo) {
          return {
            bestKey: 'win',
            reason: 'Repo siêu nhẹ (HTML/Go 1 file) chạy cực mượt trên máy bạn -> Khuyên bấm Cách 2 (Tải .BAT nhấp đúp chạy ngay)!'
          };
        }
        if (plat.needsClaude || plat.primaryRuntime === 'DOCS') {
          return {
            bestKey: 'gemini',
            reason: 'Repo là mẫu dự án / có nhắc Claude -> Khuyên bấm Cách 3 (Copy Lệnh A–Z & Mở Gemini Pro để chuyển thể 100% sang Gemini Pro)!'
          };
        }
        return {
          bestKey: 'cloud',
          reason: 'Người không biết code nên bấm Cách 1 (Chạy thử trên mây 0 cài đặt) hoặc Cách 3 (Gemini Pro cầm tay chỉ việc) trước khi cài lên Windows!'
        };
      }

      /* === 1C. THEO DOI REPO DA CAI TREN MAY & TRINH GO CAI DAT SACH (.BAT) === */
      function loadInstalledLocalMap() {
        var raw = MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.INSTALLED_REPOS_LOCAL, '{}');
        try {
          var obj = JSON.parse(raw);
          state.installedLocalMap = (obj && typeof obj === 'object') ? obj : {};
        } catch (e) {
          state.installedLocalMap = {};
        }
        return state.installedLocalMap;
      }

      function markRepoInstalledOnPc(repoFullName, isInstalled) {
        var fn = String(repoFullName || '').toLowerCase().trim();
        if (!fn) return;
        loadInstalledLocalMap();
        loadPendingInboxUrls();
        if (isInstalled) state.installedLocalMap[fn] = MOD_01_CORE_UTILS.nowIso();
        else delete state.installedLocalMap[fn];
        MOD_01_CORE_UTILS.safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.INSTALLED_REPOS_LOCAL, JSON.stringify(state.installedLocalMap));
      }

      function isRepoInstalledOnPc(repoFullName) {
        var fn = String(repoFullName || '').toLowerCase().trim();
        return Boolean(fn && state.installedLocalMap && state.installedLocalMap[fn]);
      }

      function generateUninstallRepoBat(repoRecord) {
        var fullName = String((repoRecord && repoRecord.RepoFullName) || 'owner/repo').trim();
        var dirName = fullName.replace(/[^0-9A-Za-z_\-]/g, '_');
        var installBatName = 'AUTO_INSTALL_' + dirName + '.bat';

        var lines = [
          '@echo off',
          'setlocal EnableExtensions',
          'title VAM STUDIO - GO SACH REPO KHOI MAY: ' + dirName,
          'color 0C',
          'echo ========================================================================',
          'echo   VAM STUDIO - TRINH GO CAI DAT TRIET DE REPO KHOI MAY WINDOWS',
          'echo   Repo se bi xoa sach: ' + dirName,
          'echo   Se xoa: thu muc VAM_REPOS\\' + dirName + ' [gom node_modules, .venv, out, cache]',
          'echo   Giu an toan: Node.js, Python, Git dung chung cho cac App khac!',
          'echo ========================================================================',
          'echo.',
          'set "BASE_DIR=%~dp0VAM_REPOS"',
          'set "REPO_DIR=%BASE_DIR%\\' + dirName + '"',
          'echo Thu muc muc tieu: %REPO_DIR%',
          'echo.',
          'set /p CONFIRM=Ban CHAC CHAN muon xoa sach Repo nay khoi o cung? Go Y roi Enter [Y/N]: ',
          'if /I not "%CONFIRM%"=="Y" goto :CANCELLED',
          '',
          'echo.',
          'echo [BUOC 1/4] Dang dung cac tien trinh dang chay rieng trong thu muc Repo nay...',
          'powershell -NoProfile -ExecutionPolicy Bypass -Command "Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -like \'*' + dirName + '*\' -and $_.Name -match \'node|python|remotion\' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }"',
          'timeout /t 2 /nobreak >nul',
          '',
          'echo [BUOC 2/4] Dang xoa triet de thu muc Repo [ke ca node_modules duong dan dai]...',
          'if not exist "%REPO_DIR%" goto :STEP_CLEAN_LEFTOVERS',
          'rmdir /s /q "%REPO_DIR%" >nul 2>nul',
          'if exist "%REPO_DIR%" powershell -NoProfile -ExecutionPolicy Bypass -Command "Remove-Item -LiteralPath \'%REPO_DIR%\' -Recurse -Force -ErrorAction SilentlyContinue"',
          'if exist "%REPO_DIR%" goto :WARN_LOCKED',
          'echo   - DA XOA SACH 100% thu muc %REPO_DIR%!',
          '',
          ':STEP_CLEAN_LEFTOVERS',
          'echo [BUOC 3/4] Dang don file tam .zip va file ' + installBatName + '...',
          'if exist "%BASE_DIR%\\' + dirName + '.zip" del /f /q "%BASE_DIR%\\' + dirName + '.zip" >nul 2>nul',
          'if exist "%BASE_DIR%\\_tmp_' + dirName + '" rmdir /s /q "%BASE_DIR%\\_tmp_' + dirName + '" >nul 2>nul',
          'if exist "%~dp0' + installBatName + '" del /f /q "%~dp0' + installBatName + '" >nul 2>nul',
          '',
          'echo [BUOC 4/4] Tuy chon giai phong them dung luong bo dem tai ve [npm / pip cache]...',
          'set /p CLEANCACHE=Ban co muon don sach bo dem cache tai thu vien cua npm va pip khong? [Y/N]: ',
          'if /I not "%CLEANCACHE%"=="Y" goto :OPTIONAL_SYS_TOOLS',
          'where npm >nul 2>nul && call npm cache clean --force',
          'where pip >nul 2>nul && call pip cache purge',
          'echo   - Da giai phong xong cache tai ve!',
          '',
          ':OPTIONAL_SYS_TOOLS',
          'echo.',
          'echo LUU Y VE CONG CU DUNG CHUNG [Node.js / Python / Git]:',
          'echo   - Cac phan mem nen nay chi ton it dung luong va dung chung cho nhieu App khac.',
          'echo   - He thong KHONG tu y go bo de tranh lam hong cac App khac cua ban.',
          'set /p OPENAPPS=Neu ban van muon tu go Node.js / Python / Git, go Y de mo Bang Go Cai Dat Windows [Y/N]: ',
          'if /I "%OPENAPPS%"=="Y" start appwiz.cpl',
          'goto :DONE_CLEAN',
          '',
          ':WARN_LOCKED',
          'color 0E',
          'echo [CANH BAO] Mot so file van dang bi khoa [co the ban chua tat cua so den CMD cua Repo].',
          'echo   Hay dong het cua so den dang chay Repo do, roi nhap dup lai file go cai dat nay!',
          'goto :END_PAUSE',
          '',
          ':CANCELLED',
          'echo Da huy thao tac - chua xoa file nao tren may cua ban.',
          'goto :END_PAUSE',
          '',
          ':DONE_CLEAN',
          'color 0A',
          'echo.',
          'echo ========================================================================',
          'echo   HOAN TAT! DA XOA SACH 100% REPO ' + dirName + ' KHOI O CUNG WINDOWS!',
          'echo   [Ban co the xoa luon chinh file UNINSTALL_CLEAN nay sau khi dong cua so]',
          'echo ========================================================================',
          '',
          ':END_PAUSE',
          'echo.',
          'pause',
          'endlocal'
        ];

        return {
          fileName: 'UNINSTALL_CLEAN_' + dirName + '.bat',
          content: lines.join('\r\n') + '\r\n'
        };
      }

      function generateUninstallAllBat() {
        var lines = [
          '@echo off',
          'setlocal EnableExtensions',
          'title VAM STUDIO - DON SACH TOAN BO THU MUC VAM_REPOS TREN WINDOWS',
          'color 0C',
          'echo ========================================================================',
          'echo   VAM STUDIO - DON SACH TOAN BO CAC REPO DA TAI TRONG VAM_REPOS',
          'echo   Se xoa: Toan bo thu muc VAM_REPOS va cac file AUTO_INSTALL_*.bat',
          'echo   Giu an toan: File ca nhan khac + Node.js, Python, Git dung chung!',
          'echo ========================================================================',
          'echo.',
          'set "BASE_DIR=%~dp0VAM_REPOS"',
          'echo Thu muc se bi xoa trang: %BASE_DIR%',
          'echo.',
          'set /p CONFIRM=Ban CHAC CHAN muon xoa sach TOAN BO thu muc VAM_REPOS? Go Y roi Enter [Y/N]: ',
          'if /I not "%CONFIRM%"=="Y" goto :CANCELLED',
          '',
          'echo [1/3] Dang dung tien trinh dang chay ben trong VAM_REPOS...',
          'powershell -NoProfile -ExecutionPolicy Bypass -Command "Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -like \'*VAM_REPOS*\' -and $_.Name -match \'node|python|remotion\' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }"',
          'timeout /t 2 /nobreak >nul',
          '',
          'echo [2/3] Dang xoa sach thu muc VAM_REPOS...',
          'if exist "%BASE_DIR%" rmdir /s /q "%BASE_DIR%" >nul 2>nul',
          'if exist "%BASE_DIR%" powershell -NoProfile -ExecutionPolicy Bypass -Command "Remove-Item -LiteralPath \'%BASE_DIR%\' -Recurse -Force -ErrorAction SilentlyContinue"',
          'echo [3/3] Dang xoa cac file AUTO_INSTALL_*.bat cung thu muc...',
          'del /f /q "%~dp0AUTO_INSTALL_*.bat" >nul 2>nul',
          'color 0A',
          'echo.',
          'echo ========================================================================',
          'echo   HOAN TAT! O CUNG WINDOWS DA SACH BONG TOAN BO REPO THU NGHIEM!',
          'echo ========================================================================',
          'goto :END_PAUSE',
          '',
          ':CANCELLED',
          'echo Da huy thao tac.',
          '',
          ':END_PAUSE',
          'echo.',
          'pause',
          'endlocal'
        ];
        return {
          fileName: 'UNINSTALL_ALL_VAM_REPOS.bat',
          content: lines.join('\r\n') + '\r\n'
        };
      }

      function triggerBatFileDownload(batObj, toastMsg) {
        var blob = new Blob([batObj.content], { type: 'text/plain;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = batObj.fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        if (toastMsg) MOD_01_CORE_UTILS.AppToast.show(toastMsg, 'ok');
      }

      function openUninstallRepoModal(repoRecord) {
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        var dirName = String(repoRecord.RepoFullName || '').replace(/[^0-9A-Za-z_\-]/g, '_');
        var bodyHtml =
          '<p style="margin-top:0;font-size:13px;">Chọn cách xóa Repo <strong>' + esc(repoRecord.RepoFullName) + '</strong>:</p>' +
          '<div class="t3-uninstall-card">' +
            '<div style="font-weight:700;color:#b91c1c;margin-bottom:4px;">Gỡ Sạch Khỏi Máy Windows + Xóa Khỏi App (Khuyên dùng khi Repo không hữu ích):</div>' +
            '<ul style="font-size:12px;margin:4px 0 8px 0;padding-left:18px;">' +
              '<li>Tải file <code>UNINSTALL_CLEAN_' + esc(dirName) + '.bat</code> -> đặt cùng thư mục với file cài cũ (VD: <strong>Downloads</strong>) -> nhấp đúp chuột -> gõ <strong>Y</strong> để xóa sạch toàn bộ thư mục <code>VAM_REPOS\\' + esc(dirName) + '</code> (kể cả <code>node_modules</code> hàng trăm MB, <code>.venv</code>, file <code>.zip</code> &amp; file <code>AUTO_INSTALL</code> cũ).</li>' +
              '<li><strong>An toàn phần mềm ngầm:</strong> KHÔNG tự gỡ Node.js / Python / Git (vì đây là công cụ dùng chung cho các Repo khác; trong file có sẵn câu hỏi [Y/N] nếu bạn muốn dọn thêm cache npm/pip hoặc mở bảng gỡ cài đặt Windows).</li>' +
            '</ul>' +
            '<label style="font-size:12.5px;display:flex;align-items:center;gap:6px;cursor:pointer;">' +
              '<input type="checkbox" id="chkUninstAlsoDelApp" checked> <strong>Đồng thời xóa luôn hồ sơ Repo này khỏi danh sách trên App</strong>' +
            '</label>' +
          '</div>';

        MOD_01_CORE_UTILS.AppModal.open({
          title: 'Xóa & Gỡ Sạch Repo — ' + repoRecord.RepoFullName,
          bodyHtml: bodyHtml,
          buttons: [
            { label: 'Hủy', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } },
            {
              label: 'Chỉ Xóa Khỏi App',
              cls: 'btn',
              onClick: function () {
                MOD_01_CORE_UTILS.AppModal.close();
                delete state.compareIds[repoRecord.RepoUUID];
                markRepoInstalledOnPc(repoRecord.RepoFullName, false);
                MOD_02_STORAGE_ADAPTER.softDelete('repo_profiles', repoRecord.RepoUUID).then(function () {
                  MOD_01_CORE_UTILS.AppToast.show('Đã xóa hồ sơ Repo khỏi App!', 'ok');
                  reload();
                  MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
                });
              }
            },
            {
              label: 'Tải File Gỡ Sạch (.BAT) & Xóa',
              cls: 'btn btn-red',
              onClick: function () {
                var alsoDelApp = Boolean(document.getElementById('chkUninstAlsoDelApp') && document.getElementById('chkUninstAlsoDelApp').checked);
                var bat = generateUninstallRepoBat(repoRecord);
                triggerBatFileDownload(bat, 'Đã tải ' + bat.fileName + '! Hãy nhấp đúp file này trong thư mục Downloads để xóa sạch khỏi ổ cứng Windows.');
                markRepoInstalledOnPc(repoRecord.RepoFullName, false);
                MOD_01_CORE_UTILS.AppModal.close();
                if (alsoDelApp) {
                  delete state.compareIds[repoRecord.RepoUUID];
                  MOD_02_STORAGE_ADAPTER.softDelete('repo_profiles', repoRecord.RepoUUID).then(function () {
                    reload();
                    MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
                  });
                } else {
                  render();
                }
              }
            }
          ]
        });
      }

      function buildQuickVerdict(repoRecord, plat, nature) {
        var sc = Number(repoRecord.FitScore || 0);
        var mmoOk = repoRecord.MmoCommercialOk === 'YES_COMMERCIAL_SAFE';
        var hwStr = String(repoRecord.HardwareNeed || '');
        var isHeavy = /^NẶNG/i.test(hwStr) || plat.needsGpu;

        var cls = 'go';
        var headline = 'NÊN DÙNG — Chạy mượt & An toàn thương mại MMO';
        var hwShort = 'Chạy tốt trên máy bạn';
        if (repoRecord.HealthStatus === 'RED' || repoRecord.MmoCommercialOk === 'NO_LICENSE_RISK') {
          cls = 'warn';
          headline = 'CẨN THẬN — Kiểm tra rủi ro bản quyền / bảo trì trước khi đầu tư';
        } else if (isHeavy) {
          cls = 'cloud';
          headline = 'NÊN CHẠY TRÊN MÂY (CLOUD 0đ) — Nặng GPU/RAM so với laptop';
          hwShort = 'Nên chạy Cloud / Colab';
        } else if (sc < 60) {
          cls = 'warn';
          headline = 'CHỈ NÊN THAM KHẢO Ý TƯỞNG — Nhờ Gemini Pro rút gọn lại';
        }
        if (plat.needsDocker && !isHeavy) hwShort = 'Tránh Docker, chạy bản nhẹ';

        var recBest = getSmartRecommended1Click(repoRecord, plat).bestKey;
        return {
          cls: cls,
          headline: headline,
          natureShort: nature.code === 'WEB_APP' ? 'Web App chạy ngay' : (nature.code === 'LOCAL_WEB_APP' ? 'App mở trên trình duyệt' : (nature.code === 'TEMPLATE' ? 'Bộ khung Code / Template' : (nature.code === 'PYTHON_TOOL' ? 'Công cụ Python / AI' : 'Tài liệu / Mẫu'))),
          hwShort: hwShort,
          mmoShort: mmoOk ? ('An toàn MMO (' + (repoRecord.LicenseType || 'MIT') + ')') : ('Cẩn thận (' + (repoRecord.LicenseType || 'No Lic') + ')'),
          recWay: recBest === 'cloud' ? 'Cách 1: Chạy Mây 0đ' : (recBest === 'win' ? 'Cách 2: File .BAT Windows' : 'Cách 3: Gemini Pro A–Z')
        };
      }

      /* === 1D. HOP CHO REPO MOI CHUA MO (TU DONG GOM TU TAB 2 SOCIAL RADAR) === */
      function normalizePendingInboxEntry(rawEntry) {
        if (!rawEntry) return null;
        if (typeof rawEntry === 'string') {
          var fn = parseGithubFullName(rawEntry);
          if (!fn) return null;
          return { url: 'https://github.com/' + fn, fullName: fn, sourceName: 'Tab 2 Social', postTitle: '', postUrl: '', addedAt: MOD_01_CORE_UTILS.nowIso().slice(0, 10) };
        }
        var fnObj = parseGithubFullName(rawEntry.url || rawEntry.fullName || '');
        if (!fnObj) return null;
        return {
          url: 'https://github.com/' + fnObj,
          fullName: fnObj,
          sourceName: String(rawEntry.sourceName || 'Tab 2 Social').substring(0, 48),
          postTitle: String(rawEntry.postTitle || '').substring(0, 90),
          postUrl: String(rawEntry.postUrl || ''),
          addedAt: String(rawEntry.addedAt || MOD_01_CORE_UTILS.nowIso().slice(0, 10))
        };
      }

      function loadPendingInboxUrls() {
        var raw = MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.TAB3_PENDING_REPOS, '[]');
        try {
          var arr = JSON.parse(raw);
          state.pendingInboxUrls = Array.isArray(arr) ? arr.map(normalizePendingInboxEntry).filter(Boolean) : [];
        } catch (e) { state.pendingInboxUrls = []; }
        return state.pendingInboxUrls;
      }

      function savePendingInboxUrls() {
        MOD_01_CORE_UTILS.safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.TAB3_PENDING_REPOS, JSON.stringify(state.pendingInboxUrls || []));
      }

      function registerIncomingPendingRepos(urlsOrItems) {
        loadPendingInboxUrls();
        var analyzedMap = {};
        state.allRepos.forEach(function (r) { analyzedMap[String(r.RepoFullName || '').toLowerCase()] = true; });
        var byFn = {};
        state.pendingInboxUrls.forEach(function (it) { byFn[it.fullName.toLowerCase()] = it; });

        var added = 0;
        (urlsOrItems || []).forEach(function (rawU) {
          var norm = normalizePendingInboxEntry(rawU);
          if (!norm) return;
          var key = norm.fullName.toLowerCase();
          if (analyzedMap[key]) return;
          if (!byFn[key]) {
            byFn[key] = norm;
            state.pendingInboxUrls.unshift(norm);
            added++;
          } else {
            if ((!byFn[key].postTitle && norm.postTitle) || (byFn[key].sourceName === 'Tab 2 Social' && norm.sourceName !== 'Tab 2 Social')) {
              byFn[key].sourceName = norm.sourceName;
              byFn[key].postTitle = norm.postTitle;
              byFn[key].postUrl = norm.postUrl;
            }
          }
        });
        if (state.pendingInboxUrls.length > 150) state.pendingInboxUrls = state.pendingInboxUrls.slice(0, 150);
        if (added > 0) savePendingInboxUrls();
        renderPendingInboxStrip();
        return added;
      }

      function savePendingReposToVault(itemsList) {
        if (!itemsList || itemsList.length === 0) {
          return MOD_01_CORE_UTILS.AppToast.show('Chưa chọn Repo nào trong Hộp Chờ để lưu!', 'warn');
        }
        var folderSel = document.getElementById('tab3PendingFolderSel');
        var folderName = (folderSel && folderSel.value) || 'Chung (Đã Lưu)';
        var entries = itemsList.map(function (it) {
          return {
            fullName: it.fullName,
            url: it.url,
            note: (it.sourceName ? ('[' + it.sourceName + '] ') : '') + (it.postTitle || 'Lưu nhanh từ Hộp Chờ GitHub'),
            folder: folderName
          };
        });
        var stat = upsertSavedVaultEntries(entries);
        state.vaultOpen = true;
        MOD_01_CORE_UTILS.AppToast.show('Đã LƯU +' + stat.added + ' Repo vào Kho Lưu Riêng (' + folderName + ' — bảo vệ 100% khỏi Xóa Trial)!', 'ok');
        renderSavedVaultPanel();
        renderPendingInboxStrip();
        return stat;
      }

      function renderPendingInboxStrip() {
        loadPendingInboxUrls();
        loadSavedVault();
        var analyzedMap = {};
        state.allRepos.forEach(function (r) { analyzedMap[String(r.RepoFullName || '').toLowerCase()] = true; });
        var cleanPending = state.pendingInboxUrls.filter(function (it) {
          return it && it.fullName && !analyzedMap[it.fullName.toLowerCase()];
        });
        if (cleanPending.length !== state.pendingInboxUrls.length) {
          state.pendingInboxUrls = cleanPending;
          savePendingInboxUrls();
        }

        var navBadge = document.getElementById('tab3PendingRepoBadge');
        if (navBadge) {
          navBadge.textContent = String(cleanPending.length);
          navBadge.style.display = cleanPending.length > 0 ? 'inline-block' : 'none';
        }
        var strip = document.getElementById('tab3PendingInboxStrip');
        var cntEl = document.getElementById('tab3PendingInboxCount');
        var pillsEl = document.getElementById('tab3PendingInboxPills');
        if (cntEl) cntEl.textContent = String(cleanPending.length);
        if (!strip || !pillsEl) return;
        if (cleanPending.length === 0) {
          strip.classList.remove('visible');
          return;
        }
        strip.classList.add('visible');

        var q = String(state.pendingSearchQuery || '').trim().toLowerCase();
        var visibleList = cleanPending.filter(function (it) {
          if (!q) return true;
          return (it.fullName + ' ' + it.sourceName + ' ' + it.postTitle).toLowerCase().indexOf(q) !== -1;
        });

        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        if (visibleList.length === 0) {
          pillsEl.innerHTML = '<div class="muted" style="font-size:12px;padding:6px;">Không có Repo nào trong Hộp Chờ khớp từ khóa "' + esc(q) + '".</div>';
          return;
        }

        pillsEl.innerHTML = visibleList.slice(0, 60).map(function (it) {
          var key = it.fullName.toLowerCase();
          var isSaved = isRepoInSavedVault(it.fullName);
          var isChk = Boolean(state.pendingCheckedMap[key]);
          return '<div class="t3-pending-card ' + (isSaved ? 'is-saved' : '') + '">' +
            '<div style="display:flex;align-items:flex-start;gap:7px;">' +
              '<input type="checkbox" class="t3-pend-chk" data-pend-key="' + esc(key) + '"' + (isChk ? ' checked' : '') + ' style="margin-top:4px;">' +
              '<div style="flex:1;min-width:0;">' +
                '<a class="t3-pending-repo-link" href="' + esc(it.url) + '" target="_blank" rel="noopener" title="Mở trực tiếp trang GitHub để kiểm tra ngay">' + esc(it.fullName) + ' ↗</a>' +
                '<div class="muted" style="font-size:11px;margin-top:3px;">' +
                  '<span class="badge" style="font-size:10px;padding:1px 5px;">' + esc(it.sourceName || 'Social') + '</span> ' +
                  (it.addedAt ? ('<span>' + esc(it.addedAt) + '</span>') : '') +
                '</div>' +
                (it.postTitle ? ('<div class="muted" style="font-size:11px;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" title="' + esc(it.postTitle) + '">' + esc(it.postTitle) + '</div>') : '') +
              '</div>' +
            '</div>' +
            '<div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:2px;">' +
              '<button type="button" class="btn ' + (isSaved ? 'btn-green' : '') + '" data-pend-save="' + esc(key) + '" style="padding:3px 8px;font-size:11px;font-weight:700;flex:1;">' + (isSaved ? '✓ Đã Lưu Kho' : '+ Lưu Kho') + '</button>' +
              '<button type="button" class="btn btn-primary" data-pend-run="' + esc(key) + '" style="padding:3px 8px;font-size:11px;background:#7c3aed;border-color:#7c3aed;">Mổ Ngay</button>' +
              '<button type="button" class="btn" data-pend-del="' + esc(key) + '" style="padding:3px 7px;font-size:11px;color:var(--red);" title="Bỏ Repo này khỏi Hộp Chờ">✕</button>' +
            '</div>' +
          '</div>';
        }).join('');

        var chks = pillsEl.querySelectorAll('.t3-pend-chk');
        for (var i = 0; i < chks.length; i++) {
          chks[i].onchange = function () {
            var k = this.getAttribute('data-pend-key');
            if (this.checked) state.pendingCheckedMap[k] = true; else delete state.pendingCheckedMap[k];
          };
        }
        var svBtns = pillsEl.querySelectorAll('[data-pend-save]');
        for (var j = 0; j < svBtns.length; j++) {
          svBtns[j].onclick = function () {
            var k = this.getAttribute('data-pend-save');
            var found = cleanPending.find(function (x) { return x.fullName.toLowerCase() === k; });
            if (found) savePendingReposToVault([found]);
          };
        }
        var rnBtns = pillsEl.querySelectorAll('[data-pend-run]');
        for (var r = 0; r < rnBtns.length; r++) {
          rnBtns[r].onclick = function () {
            var k = this.getAttribute('data-pend-run');
            var found = cleanPending.find(function (x) { return x.fullName.toLowerCase() === k; });
            if (!found) return;
            document.getElementById('repoBatchInput').value = found.url;
            runBatchAnalyze();
          };
        }
        var dlBtns = pillsEl.querySelectorAll('[data-pend-del]');
        for (var d = 0; d < dlBtns.length; d++) {
          dlBtns[d].onclick = function () {
            var k = this.getAttribute('data-pend-del');
            state.pendingInboxUrls = state.pendingInboxUrls.filter(function (x) { return x.fullName.toLowerCase() !== k; });
            delete state.pendingCheckedMap[k];
            savePendingInboxUrls();
            renderPendingInboxStrip();
          };
        }
      }

      /* === 1E. PHASE 3 REPO MASTER ENGINES (18 TINH NANG CHUYEN SAU CHO LOW-TECH) === */
      var REAL_USAGE_META = {
        UNTRIED: { label: 'Chưa thử', cls: '' },
        ACTIVE_GOOD: { label: 'Đang dùng rất ngon', cls: 'badge-green' },
        REMOVED_PC: { label: 'Đã gỡ khỏi máy', cls: 'badge-red' },
        LATER: { label: 'Để dành sau này', cls: 'badge-amber' }
      };

      var PRESET_PROJECT_FOLDERS = ['Bộ Video Remotion', 'Bộ EdTech EMI/CLIL', 'Bộ OCR Y Khoa', 'Bộ Tự Động Hóa', 'Chung'];

      /* 1) PC ENV CHECKER (CHECK_PC_ENV.bat + parse pc_env_report.txt) */
      function generateCheckPcEnvBat() {
        var lines = [
          '@echo off',
          'setlocal EnableExtensions',
          'title VAM STUDIO - KIEM TRA MOI TRUONG WINDOWS 1 LAN',
          'color 0B',
          'echo ========================================================================',
          'echo   VAM STUDIO - KIEM TRA PHAN MEM NEN DA CAI TREN WINDOWS [1 LAN]',
          'echo   Se xuat file: pc_env_report.txt ngay cung thu muc nay!',
          'echo ========================================================================',
          'set "OUT=%~dp0pc_env_report.txt"',
          'echo === VAM STUDIO PC ENV REPORT === > "%OUT%"',
          'echo CHECKED_AT=%DATE% %TIME% >> "%OUT%"',
          '',
          'where git >nul 2>nul && (for /f "delims=" %%V in (\'git --version\') do echo GIT=%%V >> "%OUT%") || echo GIT=MISSING >> "%OUT%"',
          'where node >nul 2>nul && (for /f "delims=" %%V in (\'node -v\') do echo NODE=%%V >> "%OUT%") || echo NODE=MISSING >> "%OUT%"',
          'where npm >nul 2>nul && (for /f "delims=" %%V in (\'npm -v\') do echo NPM=%%V >> "%OUT%") || echo NPM=MISSING >> "%OUT%"',
          'where python >nul 2>nul && (for /f "delims=" %%V in (\'python --version 2^>^&1\') do echo PYTHON=%%V >> "%OUT%") || echo PYTHON=MISSING >> "%OUT%"',
          'where pip >nul 2>nul && (for /f "delims=" %%V in (\'pip --version\') do echo PIP=%%V >> "%OUT%") || echo PIP=MISSING >> "%OUT%"',
          'where ffmpeg >nul 2>nul && (for /f "delims=" %%V in (\'ffmpeg -version ^| findstr /B /C:"ffmpeg version"\') do echo FFMPEG=%%V >> "%OUT%") || echo FFMPEG=MISSING >> "%OUT%"',
          'where docker >nul 2>nul && (for /f "delims=" %%V in (\'docker --version\') do echo DOCKER=%%V >> "%OUT%") || echo DOCKER=MISSING >> "%OUT%"',
          '',
          'echo.',
          'echo [HOAN TAT] Da xuat ket qua tai: %OUT%',
          'type "%OUT%"',
          'echo.',
          'echo Hay vao VAM Studio Tab 3 -^> nut "Moi Truong PC" -^> "+ Nap pc_env_report.txt"!',
          'pause',
          'endlocal'
        ];
        return { fileName: 'CHECK_PC_ENV.bat', content: lines.join('\r\n') + '\r\n' };
      }

      function parsePcEnvReportText(rawText) {
        var txt = String(rawText || '');
        if (!txt.trim()) return null;
        function pick(key) {
          var m = txt.match(new RegExp('^' + key + '=(.+)$', 'im'));
          var val = m ? String(m[1] || '').trim() : 'MISSING';
          return (!val || /^missing$/i.test(val)) ? '' : val;
        }
        return {
          git: pick('GIT'),
          node: pick('NODE'),
          npm: pick('NPM'),
          python: pick('PYTHON'),
          pip: pick('PIP'),
          ffmpeg: pick('FFMPEG'),
          docker: pick('DOCKER'),
          loadedAt: MOD_01_CORE_UTILS.nowIso()
        };
      }

      function loadSavedPcEnv() {
        var raw = MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.USER_PC_ENV_PROFILE, '');
        if (!raw) { state.pcEnv = null; return null; }
        try { state.pcEnv = JSON.parse(raw); return state.pcEnv; } catch (e) { state.pcEnv = null; return null; }
      }

      function savePcEnv(envObj) {
        state.pcEnv = envObj || null;
        MOD_01_CORE_UTILS.safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.USER_PC_ENV_PROFILE, envObj ? JSON.stringify(envObj) : '');
        renderDxDiagBanner();
      }

      function openPcEnvHubModal() {
        var env = loadSavedPcEnv();
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        var curHtml = env
          ? '<div style="background:#f0fdf4;border:1px solid #86efac;border-radius:6px;padding:8px 10px;margin-bottom:10px;font-size:12px;">' +
              '<strong>Đã nạp hồ sơ Môi Trường Windows:</strong><br>' +
              '<span class="' + (env.git ? 't3-env-pill-ok' : 't3-env-pill-miss') + '">Git: ' + esc(env.git || 'Chưa cài') + '</span> ' +
              '<span class="' + (env.node ? 't3-env-pill-ok' : 't3-env-pill-miss') + '">Node: ' + esc(env.node || 'Chưa cài') + '</span> ' +
              '<span class="' + (env.python ? 't3-env-pill-ok' : 't3-env-pill-miss') + '">Python: ' + esc(env.python || 'Chưa cài') + '</span> ' +
              '<span class="' + (env.ffmpeg ? 't3-env-pill-ok' : 't3-env-pill-miss') + '">FFmpeg: ' + esc(env.ffmpeg ? 'Có sẵn' : 'Chưa cài') + '</span> ' +
              '<span class="' + (env.docker ? 't3-env-pill-ok' : 't3-env-pill-miss') + '">Docker: ' + esc(env.docker ? 'Có sẵn' : 'Chưa cài') + '</span>' +
            '</div>'
          : '<p class="muted" style="margin-top:0;">Chưa nạp <code>pc_env_report.txt</code>. Làm đúng 2 bước trong 10 giây:</p>';

        MOD_01_CORE_UTILS.AppModal.open({
          title: 'Kiểm Tra Môi Trường Windows 1 Lần (CHECK_PC_ENV.bat)',
          bodyHtml: curHtml +
            '<ol style="font-size:12.5px;padding-left:18px;margin:0 0 10px 0;">' +
              '<li>Bấm <strong>Bước 1: Tải CHECK_PC_ENV.bat</strong> -> nhấp đúp file này trên Windows để tự quét Git, Node.js, Python, FFmpeg, Docker và xuất file <code>pc_env_report.txt</code>.</li>' +
              '<li>Bấm <strong>Bước 2: + Nạp pc_env_report.txt</strong> chọn file vừa tạo -> App lưu vĩnh viễn và đối chiếu chính xác từng Repo xem máy bạn còn thiếu gì!</li>' +
            '</ol>',
          buttons: [
            {
              label: 'Bước 1: Tải CHECK_PC_ENV.bat',
              cls: 'btn btn-primary',
              onClick: function () {
                triggerBatFileDownload(generateCheckPcEnvBat(), 'Đã tải CHECK_PC_ENV.bat! Nhấp đúp chạy 1 lần để tạo pc_env_report.txt.');
              }
            },
            {
              label: 'Bước 2: + Nạp pc_env_report.txt',
              cls: 'btn btn-green',
              onClick: function () {
                MOD_01_CORE_UTILS.AppModal.close();
                var inp = document.getElementById('tab3PcEnvFile');
                if (inp) inp.click();
              }
            },
            { label: 'Đóng', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } }
          ]
        });
      }

      /* 2) RECENTLY VIEWED REPOS (4-5 REPO VUA XEM GAN DAY) */
      function loadRecentRepos() {
        var raw = MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.TAB3_RECENT_REPOS, '[]');
        try { var arr = JSON.parse(raw); state.recentIds = Array.isArray(arr) ? arr : []; } catch (e) { state.recentIds = []; }
      }
      function pushRecentRepo(repoUuid) {
        if (!repoUuid) return;
        loadRecentRepos();
        state.recentIds = [repoUuid].concat(state.recentIds.filter(function (id) { return id !== repoUuid; })).slice(0, 5);
        MOD_01_CORE_UTILS.safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.TAB3_RECENT_REPOS, JSON.stringify(state.recentIds));
      }
      function renderRecentReposBar() {
        loadRecentRepos();
        var bar = document.getElementById('tab3RecentViewedBar');
        if (!bar) return;
        var items = state.recentIds.map(function (id) {
          return state.allRepos.find(function (r) { return r.RepoUUID === id; });
        }).filter(Boolean);
        if (items.length === 0) {
          bar.classList.remove('visible');
          bar.innerHTML = '';
          return;
        }
        bar.classList.add('visible');
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        bar.innerHTML = '<strong style="color:var(--text-sub);margin-right:3px;">Vừa xem gần đây:</strong>' +
          items.map(function (r) {
            return '<button type="button" class="t3-recent-pill" data-rec-id="' + esc(r.RepoUUID) + '">' + esc(r.RepoFullName) + ' (' + Number(r.FitScore || 0) + ')</button>';
          }).join('');
        var btns = bar.querySelectorAll('[data-rec-id]');
        for (var i = 0; i < btns.length; i++) {
          btns[i].onclick = function () {
            state.selectedId = this.getAttribute('data-rec-id');
            pushRecentRepo(state.selectedId);
            render();
          };
        }
      }

      /* 3) AUTO-DETECT LOCALHOST PORT (3000 / 5173 / 8090 / 5678 / 8501 / 7860 / 8000) */
      function detectRepoDefaultPort(repoRecord) {
        var hay = (String(repoRecord.RepoFullName || '') + ' ' + String(repoRecord.RootFilesJson || '') + ' ' + String(repoRecord.ReadmePreview || '').substring(0, 4000)).toLowerCase();
        if (/pocketbase|8090/.test(hay)) return '8090';
        if (/n8n|5678/.test(hay)) return '5678';
        if (/streamlit|8501/.test(hay)) return '8501';
        if (/gradio|7860/.test(hay)) return '7860';
        if (/vite\.config|5173/.test(hay)) return '5173';
        if (/fastapi|uvicorn|django|8000/.test(hay)) return '8000';
        if (/localhost:(\d{4})/.test(hay)) {
          var mp = hay.match(/localhost:(\d{4})/);
          if (mp) return mp[1];
        }
        return '3000';
      }

      /* 4) THANG DO "DO DE CHO NGUOI KHONG BIET CODE" (1 DEN 5 SAO) */
      function evaluateNonTechEaseStars(repoRecord, plat) {
        plat = plat || detectRepoPlatforms(repoRecord || {});
        var stars = 3;
        var note = 'Cài nhẹ trên Windows hoặc mở Cloud nhanh';
        if (plat.hasHtmlOnly || plat.primaryRuntime === 'DOCS') {
          stars = 5; note = 'Cực dễ (5/5): Mở thẳng trên trình duyệt / copy dùng ngay';
        } else if (plat.hasGo) {
          stars = 5; note = 'Cực dễ (5/5): Tải 1 file .exe duy nhất nhấp đúp chạy ngay';
        } else if (plat.needsGpu && plat.needsDocker) {
          stars = 1; note = 'Khó (1/5): Đòi cả GPU mạnh lẫn Docker — chỉ nên chạy Cloud hoặc rút ý tưởng';
        } else if (plat.needsGpu) {
          stars = 2; note = 'Hơi khó (2/5): Cần GPU mạnh -> nên chạy trên Google Colab miễn phí';
        } else if (plat.needsDocker) {
          stars = 2; note = 'Trung bình-Khó (2/5): Gốc dùng Docker -> nên dùng Codespaces hoặc nhờ Gemini rút gọn';
        } else if (plat.hasNode && !plat.hasPython) {
          stars = 4; note = 'Dễ (4/5): Chạy mượt bằng file AUTO_INSTALL.bat hoặc StackBlitz 1-Click';
        } else if (plat.hasPython) {
          stars = 3; note = 'Vừa (3/5): Cài bằng Python .venv hoặc chạy trên Google Colab 0đ';
        }
        var starStr = '';
        for (var i = 1; i <= 5; i++) starStr += (i <= stars ? '★' : '☆');
        return { stars: stars, starStr: starStr, note: note };
      }

      /* 5) UOC LUONG DUNG LUONG O CUNG & RAM CHIEM DUNG (DOI CHIEU DXDIAG RAM THAT) */
      function estimateDiskAndRamUsage(repoRecord, plat) {
        plat = plat || detectRepoPlatforms(repoRecord || {});
        var dx = state.dxdiag || loadSavedDxDiag();
        var pcRamGb = (dx && dx.ramGb > 0) ? dx.ramGb : 12;
        var hay = (String(repoRecord.RepoFullName || '') + ' ' + String(repoRecord.ReadmePreview || '').substring(0, 3000)).toLowerCase();

        var diskMb = 80;
        var diskLabel = '~30 – 80 MB';
        var ramGb = 0.3;
        var ramLabel = '~200 – 400 MB RAM';

        if (plat.hasHtmlOnly || plat.primaryRuntime === 'DOCS') {
          diskMb = 15; diskLabel = '~5 – 20 MB (Siêu nhẹ)'; ramGb = 0.2; ramLabel = '~150 MB RAM';
        } else if (plat.hasGo) {
          diskMb = 45; diskLabel = '~30 – 60 MB (1 file .exe)'; ramGb = 0.15; ramLabel = '~100 – 200 MB RAM';
        } else if (plat.needsGpu) {
          diskMb = 3500; diskLabel = '~2.5 – 6 GB (Model + CUDA)'; ramGb = 6.0; ramLabel = '~4 – 8 GB RAM + VRAM lớn';
        } else if (plat.needsDocker) {
          diskMb = 2200; diskLabel = '~1.5 – 3.5 GB (Docker Images)'; ramGb = 3.5; ramLabel = '~2.5 – 4.5 GB RAM';
        } else if (/remotion|playwright|puppeteer|electron|chromium/i.test(hay)) {
          diskMb = 750; diskLabel = '~550 – 950 MB (node_modules + Chromium)'; ramGb = 1.8; ramLabel = '~1.2 – 2.2 GB RAM';
        } else if (plat.hasNode) {
          diskMb = 320; diskLabel = '~200 – 450 MB (node_modules)'; ramGb = 0.8; ramLabel = '~500 MB – 1 GB RAM';
        } else if (plat.hasPython) {
          diskMb = 520; diskLabel = '~350 – 800 MB (.venv + thư viện)'; ramGb = 1.2; ramLabel = '~800 MB – 1.5 GB RAM';
        }

        var ramPct = Math.min(100, Math.max(4, Math.round((ramGb / pcRamGb) * 100)));
        var diskPct = Math.min(100, Math.max(5, Math.round((diskMb / 4000) * 100)));
        var ramColor = ramPct <= 25 ? '#059669' : (ramPct <= 55 ? '#d97706' : '#dc2626');
        var diskColor = diskMb <= 450 ? '#059669' : (diskMb <= 1500 ? '#d97706' : '#dc2626');
        return { diskMb: diskMb, diskLabel: diskLabel, diskPct: diskPct, diskColor: diskColor, ramGb: ramGb, ramLabel: ramLabel, ramPct: ramPct, ramColor: ramColor, pcRamGb: pcRamGb };
      }

      /* 6) CANH BAO "CO CHI PHI AN / DOI THE TIN DUNG" */
      function detectHiddenCostsAndPaidApis(repoRecord) {
        var hay = (String(repoRecord.ReadmePreview || '').substring(0, 7000) + ' ' + String(repoRecord.CanDoSummary || '') + ' ' + String(repoRecord.CannotDoAndRisks || '')).toLowerCase();
        var hits = [];
        var checks = [
          { re: /openai_api_key|api\.openai\.com|\bgpt-4o\b|\bgpt-4\b/, name: 'OpenAI API (trả phí theo token)' },
          { re: /anthropic_api_key|api\.anthropic\.com|claude-3|claude-sonnet|claude-opus/, name: 'Anthropic / Claude API (đòi thẻ nạp tiền)' },
          { re: /elevenlabs|xi_api_key/, name: 'ElevenLabs TTS (giới hạn miễn phí ít, trả phí)' },
          { re: /fal_key|fal\.ai|replicate_api_token|runwayml|heygen|kling/, name: 'API Video/Ảnh trả phí (Fal/Replicate/HeyGen)' },
          { re: /pinecone_api_key|tavily_api_key|firecrawl_api_key|serper_api_key/, name: 'Dịch vụ Search/Vector có giới hạn trả phí' },
          { re: /stripe_secret|billing|credit card required|paid plan/, name: 'Có tích hợp thanh toán / gói trả phí' }
        ];
        checks.forEach(function (c) { if (c.re.test(hay)) hits.push(c.name); });
        return {
          hasHiddenCost: hits.length > 0,
          items: hits,
          summary: hits.length > 0
            ? ('Phát hiện dấu hiệu API trả phí / thẻ tín dụng: ' + hits.join('; ') + ' -> Dùng nút "AI Chuyển Đổi 100% Sang Gemini API Key" ở Tab con 3 để chạy 0 đồng!')
            : 'Không thấy dấu hiệu ép buộc API trả phí / thẻ tín dụng (phù hợp mô hình 0 đồng).'
        };
      }

      /* 7) BANG DOI CHIEU "THAY THE DUOC PHAN MEM TRA PHI NAO?" (MUST HAVE!) */
      function detectPaidSoftwareReplaced(repoRecord) {
        var hay = (
          String(repoRecord.RepoFullName || '') + ' ' +
          String(repoRecord.CanDoSummary || '') + ' ' +
          String(repoRecord.ReadmePreview || '').substring(0, 3500)
        ).toLowerCase();

        var matches = [];
        var rules = [
          { re: /remotion|video|moviepy|ffmpeg|short-video|reels|tiktok/, paid: 'CapCut Pro / Adobe Premiere / After Effects', save: '~$15 – $35/tháng', why: 'Tự động dựng video dọc hàng loạt bằng code & AI miễn phí' },
          { re: /n8n|activepieces|windmill|dify|flowise|workflow|automation/, paid: 'Zapier Pro / Make.com / ManyChat', save: '~$29 – $69/tháng', why: 'Tự động hóa quy trình & AI Agent không giới hạn số lượt chạy' },
          { re: /pocketbase|supabase|appwrite|directus|strapi|nocodb/, paid: 'Firebase Blaze / Airtable Pro / Webflow CMS', save: '~$20 – $45/tháng', why: 'Cơ sở dữ liệu + đăng nhập + lưu file miễn phí để scale-up App MMO' },
          { re: /paddleocr|ocr|marker|mineru|docling|pdf2|tesseract|unstructured/, paid: 'Adobe Acrobat Pro / Mathpix / ABBYY FineReader', save: '~$15 – $25/tháng', why: 'Bóc tách chữ, công thức Toán & bảng biểu từ PDF/ảnh miễn phí' },
          { re: /open-webui|librechat|lobechat|anything-llm|jan|ollama|chatbox/, paid: 'ChatGPT Plus / Claude Pro / Poe Subscription', save: '~$20/tháng', why: 'Giao diện chat đa mô hình dùng trực tiếp dàn Gemini API Key miễn phí' },
          { re: /whisper|faster-whisper|tts|kokoro|edge-tts|fish-speech|f5-tts|voice/, paid: 'ElevenLabs Pro / Murf.ai / Otter.ai', save: '~$22 – $30/tháng', why: 'Chuyển văn bản thành giọng nói / tạo phụ đề chuẩn không tốn phí thuê bao' },
          { re: /excalidraw|mermaid|tldraw|drawio|mindmap|infographic|slidev|marp/, paid: 'Canva Pro / Miro / MindMeister / Gamma Pro', save: '~$12 – $20/tháng', why: 'Vẽ sơ đồ tư duy, slide bài giảng và infographic tự động miễn phí' },
          { re: /deeptutor|anki|flashcard|quiz|edtech|moodle|lms|tutor|learning/, paid: 'Quizlet Plus / Kahoot Pro / Duolingo Super', save: '~$10 – $25/tháng', why: 'Trợ lý học tập, ôn thẻ từ vựng & luyện đề tương tác trúng ngách EMI/CLIL' },
          { re: /crawl4ai|firecrawl|playwright|scrap|spider|rss|monitor/, paid: 'Apify / Browse AI / Phantombuster', save: '~$39 – $69/tháng', why: 'Tự thu thập dữ liệu web và tài liệu chuyên ngành với chi phí 0 đồng' },
          { re: /awesome-|curated|prompt|skills|claude-code|agent|mcp/, paid: 'Khóa học / Bộ Template & Prompt trả phí', save: '~$20 – $100/bộ', why: 'Kho tài nguyên, kỹ năng AI Agent & công thức làm sẵn miễn phí' }
        ];

        for (var i = 0; i < rules.length; i++) {
          if (rules[i].re.test(hay)) {
            matches.push(rules[i]);
            if (matches.length >= 2) break;
          }
        }
        if (matches.length === 0) {
          matches.push({ paid: 'Công cụ SaaS / Phần mềm dịch vụ chuyên ngách', save: '~$10 – $29/tháng', why: 'Tận dụng mã nguồn mở tự chủ hoàn toàn trên hạ tầng 0 đồng' });
        }
        return {
          primaryPaid: matches[0].paid,
          primarySave: matches[0].save,
          primaryWhy: matches[0].why,
          allMatches: matches
        };
      }

      /* 8) SO DO CAY THU MUC GIAI THICH BANG TIENG VIET */
      function renderVietnameseFolderTreeHtml(rootFilesJson) {
        var files = [];
        try { files = JSON.parse(rootFilesJson || '[]'); } catch (e) { files = []; }
        if (!Array.isArray(files) || files.length === 0) {
          return '<div class="muted">Chưa có danh sách thư mục gốc (bấm Mổ Xẻ lại Repo để nạp cấu trúc thư mục).</div>';
        }
        var dict = [
          { re: /^src\/?$/i, desc: 'Thư mục mã nguồn chính (nơi chứa giao diện, khung hình & logic hoạt động)' },
          { re: /^app\/?$/i, desc: 'Thư mục chứa các trang chính của ứng dụng Web' },
          { re: /^public\/?$/i, desc: 'Nơi chứa ảnh, âm thanh, font chữ và tài nguyên tĩnh' },
          { re: /^assets\/?$/i, desc: 'Ảnh minh họa, icon và dữ liệu mẫu của dự án' },
          { re: /^out\/?$/i, desc: 'Thư mục đầu ra (chứa video MP4 hoặc file kết quả sau khi chạy/Render)' },
          { re: /^docs\/?$/i, desc: 'Tài liệu hướng dẫn chi tiết từng tính năng' },
          { re: /^scripts\/?$/i, desc: 'Các kịch bản tự động hỗ trợ cài đặt & xử lý dữ liệu' },
          { re: /^(\.claude|prompts?|skills?|\.agents?)\/?$/i, desc: 'Kho Prompt, Luật & Kỹ năng AI Agent (có thể rút sang Gemini Pro Gem!)' },
          { re: /^package\.json$/i, desc: 'Bảng kê thư viện Node.js và danh sách lệnh chạy (npm run dev / start)' },
          { re: /^requirements\.txt$|^pyproject\.toml$/i, desc: 'Danh sách thư viện Python cần cài tự động qua pip' },
          { re: /^\.env(\.example|\.sample|\.template)?$/i, desc: 'File mẫu khai báo API Key & cấu hình (bấm nút Tạo .env.MAU để xem giải thích!)' },
          { re: /^readme/i, desc: 'Tài liệu giới thiệu & hướng dẫn cài đặt gốc của tác giả' },
          { re: /^license/i, desc: 'Giấy phép bản quyền (quyết định có được đóng gói bán MMO hay không)' },
          { re: /^dockerfile|^docker-compose/i, desc: 'File đóng gói chạy bằng Docker (nặng RAM trên laptop cũ)' },
          { re: /^index\.html$/i, desc: 'Trang web chính — mở trực tiếp bằng trình duyệt để chạy' },
          { re: /^remotion\.config/i, desc: 'Cấu hình khung hình & xuất video MP4 của Remotion Studio' },
          { re: /^next\.config|^vite\.config|^tailwind/i, desc: 'File cấu hình giao diện và máy chủ chạy Web cục bộ' },
          { re: /^\.gitignore$|^eslint|^tsconfig/i, desc: 'File cấu hình kỹ thuật phụ (người dùng không cần đụng tới)' }
        ];
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        var rows = files.slice(0, 22).map(function (fn) {
          var desc = fn.slice(-1) === '/' ? 'Thư mục con chứa mã nguồn / dữ liệu chức năng' : 'Tệp cấu hình hoặc mã nguồn của dự án';
          for (var i = 0; i < dict.length; i++) {
            if (dict[i].re.test(fn)) { desc = dict[i].desc; break; }
          }
          var icon = fn.slice(-1) === '/' ? '[Thư mục]' : '[File]';
          return '<div class="t3-tree-row"><span class="t3-tree-name">' + icon + ' ' + esc(fn) + '</span><span class="t3-tree-desc">' + esc(desc) + '</span></div>';
        }).join('');
        return '<div class="t3-tree-box">' + rows + '</div>';
      }

      /* 9) KIEM TRA SO BO DO AN TOAN TRUOC KHI TAI FILE .BAT */
      function evaluateRepoSafetyCheck(repoRecord) {
        var stars = Number(repoRecord.Stars || 0);
        var readme = String(repoRecord.ReadmePreview || '').toLowerCase();
        var warns = [];
        if (stars < 10) warns.push('Repo rất ít sao (' + stars + ' stars) — chưa được cộng đồng kiểm chứng rộng rãi.');
        if (/curl\s+[^|\n]+\|\s*(bash|sh)|iwr\s+[^|\n]+\|\s*iex|irm\s+[^|\n]+\|\s*iex/i.test(readme)) {
          warns.push('README có chứa lệnh tải và chạy script trực tiếp từ mạng (curl|sh hoặc irm|iex) — nên xem kỹ hoặc chạy thử trên Cloud trước.');
        }
        if (repoRecord.HealthStatus === 'RED') {
          warns.push('Repo đã lâu không cập nhật hoặc bị Archive — thư viện cũ có thể lỗi khi cài trên Windows.');
        }
        return {
          safe: warns.length === 0,
          level: warns.length === 0 ? 'SAFE' : (stars < 10 ? 'HIGH_WARN' : 'CAUTION'),
          badgeText: warns.length === 0 ? 'An toàn tải .BAT (' + stars + ' stars)' : ('Cảnh báo an toàn (' + warns.length + ' lưu ý)'),
          reasons: warns
        };
      }

      /* 10) SINH FILE MO_NHANH_APP.bat RIENG CHO LAN CHAY THU 2 (MO TRONG 3 GIAY!) */
      function generateQuickLaunchBat(repoRecord) {
        var fullName = String(repoRecord.RepoFullName || 'owner/repo').trim();
        var dirName = fullName.replace(/[^0-9A-Za-z_\-]/g, '_');
        var plat = detectRepoPlatforms(repoRecord);
        var port = detectRepoDefaultPort(repoRecord);

        var lines = [
          '@echo off',
          'setlocal EnableExtensions',
          'title VAM STUDIO - MO NHANH 3 GIAY: ' + dirName,
          'color 0B',
          'set "REPO_DIR=%~dp0VAM_REPOS\\' + dirName + '"',
          'if not exist "%REPO_DIR%" goto :NOT_INSTALLED',
          'cd /d "%REPO_DIR%"',
          'echo ========================================================================',
          'echo   MO NHANH APP [LAN CHAY THU 2 - BO QUA CAI DAT]: ' + dirName,
          'echo   Cong du kien: http://localhost:' + port,
          'echo ========================================================================'
        ];

        if (plat.hasHtmlOnly) {
          lines.push('if exist "index.html" start "" "index.html"');
          lines.push('goto :DONE');
        } else if (plat.hasNode) {
          lines.push('start "" cmd /c "timeout /t 3 /nobreak >nul & start http://localhost:' + port + '"');
          lines.push('findstr /C:"\\"dev\\"" package.json >nul 2>nul && (call npm run dev) || (call npm start)');
          lines.push('goto :DONE');
        } else if (plat.hasPython) {
          lines.push('if exist ".venv\\Scripts\\activate.bat" call ".venv\\Scripts\\activate.bat"');
          lines.push('explorer "%REPO_DIR%"');
          lines.push('if exist "app.py" (start "" cmd /c "timeout /t 4 /nobreak >nul & start http://localhost:' + port + '" & python app.py)');
          lines.push('goto :DONE');
        } else {
          lines.push('explorer "%REPO_DIR%"');
          lines.push('goto :DONE');
        }

        lines.push('');
        lines.push(':NOT_INSTALLED');
        lines.push('color 0E');
        lines.push('echo [CHUA CAI LAN DAU] Khong tim thay thu muc: %REPO_DIR%');
        lines.push('echo Hay chay file AUTO_INSTALL_' + dirName + '.bat 1 lan truoc roi dung file MO_NHANH nay!');
        lines.push('pause');
        lines.push(':DONE');
        lines.push('endlocal');

        return { fileName: 'MO_NHANH_' + dirName + '.bat', content: lines.join('\r\n') + '\r\n' };
      }

      /* 11) LENH 1-CLICK TOI UU RIENG CHO GITHUB CODESPACES (DAN 1 PHAT CHAY NGAY!) */
      function buildCodespacesOneLiner(repoRecord, plat) {
        var port = detectRepoDefaultPort(repoRecord);
        if (plat.hasNode) {
          return 'npm install && (npm run dev || npm start) # Sau 30s bam nut Open in Browser (cong ' + port + ')';
        }
        if (plat.hasPython) {
          return 'python -m venv .venv && source .venv/bin/activate && pip install -r requirements.txt && ls -la';
        }
        if (plat.hasGo) {
          return 'go mod download && go run .';
        }
        return 'python3 -m http.server ' + port + ' # Mo trinh duyet xem nhanh Web App tren cong ' + port;
      }

      /* 12) NUT "AI RUT RUOT THANH 1 FILE HTML DOC LAP 0 DONG" */
      function openGutToSingleHtmlModal(repoRecord) {
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        var prompt = [
          'Hãy đóng vai Senior Full-Stack Architect chuyên thiết kế Single-File HTML/CSS/Vanilla JS 0 đồng cho người KHÔNG BIẾT CODE.',
          'Tôi thấy GitHub Repo này quá nặng hoặc nhiều bước cài đặt trên laptop Windows 12GB RAM, nhưng tôi rất thích tính năng cốt lõi của nó:',
          '- GitHub Repo: ' + repoRecord.RepoUrl + ' (' + repoRecord.RepoFullName + ')',
          '- Công năng: ' + String(repoRecord.CanDoSummary || '').substring(0, 600),
          '- Nhu cầu của tôi: Trích xuất ("rút ruột") ĐÚNG 1 tính năng ăn tiền nhất của Repo này và viết lại thành DUY NHẤT 1 FILE index.html độc lập (không cần Node.js, không cần Docker, không cần server trả phí — mở thẳng trên trình duyệt hoặc nhúng vào Google Apps Script là chạy ngay!).',
          '- Nếu tính năng cần AI -> gọi trực tiếp Google Gemini REST API bằng ô nhập API Key của người dùng (tuyệt đối không hardcode Key).',
          '- Giao diện tiếng Việt thuần sạch, nhẹ RAM, có sẵn nút Copy kết quả và dữ liệu mẫu chạy thử ngay.'
        ].join('\n');

        MOD_01_CORE_UTILS.AppModal.open({
          title: 'AI Rút Ruột Repo Thành 1 File HTML Độc Lập 0 Đồng',
          bodyHtml:
            '<p class="muted" style="margin-top:0;">Dán lệnh này vào <strong>Gemini Pro</strong> (hoặc bấm Copy &amp; Mở Gemini Pro) để biến Repo nặng thành 1 file <code>.html</code> nhấp đúp chạy ngay trên trình duyệt!</p>' +
            '<textarea id="t3GutHtmlPrompt" class="text-area" rows="11" style="font-size:12px;">' + esc(prompt) + '</textarea>',
          buttons: [
            {
              label: 'Copy Lệnh & Mở Gemini Pro',
              cls: 'btn btn-primary',
              onClick: function () {
                var txt = (document.getElementById('t3GutHtmlPrompt') && document.getElementById('t3GutHtmlPrompt').value) || prompt;
                MOD_01_CORE_UTILS.copyPlainText(txt, 'Đã Copy lệnh Rút Ruột 1 File HTML! Sang Gemini Pro nhấn Ctrl+V -> Enter.');
                window.open('https://gemini.google.com/app', '_blank', 'noopener');
              }
            },
            { label: 'Đóng', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } }
          ]
        });
      }

      /* 13) NUT "AI CHUYEN DOI 100% SANG GEMINI API KEY" */
      function openConvertToGeminiApiModal(repoRecord) {
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        var hc = detectHiddenCostsAndPaidApis(repoRecord);
        var prompt = [
          'Hãy đóng vai Kỹ sư Chuyển Đổi API giúp người không biết code chuyển 100% mã nguồn Repo sau từ API trả phí (OpenAI/Claude/Anthropic...) sang dùng duy nhất GOOGLE GEMINI API MIỄN PHÍ (model gemini-2.5-flash hoặc gemini-3-flash-preview):',
          '- GitHub Repo: ' + repoRecord.RepoUrl,
          '- Các API trả phí phát hiện sơ bộ: ' + (hc.items.length ? hc.items.join(', ') : 'Kiểm tra toàn bộ file gọi LLM trong Repo'),
          '- Cấu trúc thư mục gốc: ' + String(repoRecord.RootFilesJson || '[]'),
          '',
          'Hãy trả lời tiếng Việt thuần sạch gồm 4 bước cầm tay chỉ việc:',
          '1. Liệt kê CHÍNH XÁC tên những file trong Repo đang gọi OpenAI/Claude cần sửa (và file .env cần đổi tên biến nào thành GEMINI_API_KEY).',
          '2. Xuất đoạn code thay thế hoàn chỉnh sử dụng endpoint OpenAI-compatible của Google Gemini (https://generativelanguage.googleapis.com/v1beta/openai/) hoặc Google GenAI SDK — chỉ rõ copy đoạn nào đè vào đoạn nào.',
          '3. Hướng dẫn cách kiểm tra chạy thử 1 lệnh đảm bảo không còn tốn $ nào cho OpenAI/Claude.',
          '4. Nếu Repo dùng CLAUDE.md / Skills -> viết sẵn cách chuyển sang Gem của Gemini Pro.'
        ].join('\n');

        MOD_01_CORE_UTILS.AppModal.open({
          title: 'AI Chuyển Đổi 100% Sang Gemini API Key (0 Đồng)',
          bodyHtml:
            '<p class="muted" style="margin-top:0;">Lệnh chuẩn giúp Gemini Pro chỉ từng file cần sửa để bỏ hẳn OpenAI/Claude trả phí và xài dàn Gemini API Key sẵn có của bạn.</p>' +
            '<textarea id="t3ConvertGemPrompt" class="text-area" rows="11" style="font-size:12px;">' + esc(prompt) + '</textarea>',
          buttons: [
            {
              label: 'Copy Lệnh & Mở Gemini Pro',
              cls: 'btn btn-green',
              onClick: function () {
                var txt = (document.getElementById('t3ConvertGemPrompt') && document.getElementById('t3ConvertGemPrompt').value) || prompt;
                MOD_01_CORE_UTILS.copyPlainText(txt, 'Đã Copy lệnh đổi sang Gemini API Key! Sang Gemini Pro nhấn Ctrl+V -> Enter.');
                window.open('https://gemini.google.com/app', '_blank', 'noopener');
              }
            },
            { label: 'Đóng', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } }
          ]
        });
      }

      /* 14) TU DONG TAO FILE CAU HINH ".env.MAU" CO HUONG DAN TIENG VIET (CHI GOI API KHI CO .env.example!) */
      function explainEnvVarVi(varName) {
        var u = String(varName || '').toUpperCase();
        if (/GEMINI|GOOGLE_AI|GOOGLE_API/.test(u)) return 'Khóa Google Gemini API — Lấy MIỄN PHÍ tại aistudio.google.com/apikey';
        if (/OPENAI/.test(u)) return 'Khóa OpenAI (trả phí) — Khuyên dùng nút "Đổi 100% sang Gemini API" để không tốn tiền';
        if (/ANTHROPIC|CLAUDE/.test(u)) return 'Khóa Claude Anthropic (trả phí) — Có thể đổi sang Gemini API miễn phí';
        if (/GITHUB|GH_TOKEN/.test(u)) return 'GitHub Personal Access Token (tùy chọn) — Lấy miễn phí tại github.com/settings/tokens';
        if (/SUPABASE/.test(u)) return 'URL/Key kết nối Supabase (gói Free 500MB) — Lấy tại supabase.com';
        if (/ELEVENLABS|TTS|VOICE/.test(u)) return 'Khóa tạo giọng đọc AI (TTS) — Có thể thay bằng Edge-TTS miễn phí';
        if (/PORT|HOST|URL/.test(u)) return 'Cổng hoặc địa chỉ chạy ứng dụng (thường giữ nguyên mặc định, không cần sửa)';
        if (/SECRET|PASSWORD|JWT|AUTH/.test(u)) return 'Chuỗi mật khẩu bảo mật nội bộ — Bạn tự đặt 1 chuỗi ngẫu nhiên bất kỳ (VD: vam_secret_2026)';
        if (/DB|DATABASE|SQLITE|POSTGRES|REDIS/.test(u)) return 'Đường dẫn kết nối Cơ sở dữ liệu (giữ mặc định nếu dùng SQLite nội bộ)';
        return 'Biến cấu hình của dự án (xem thêm ghi chú trong README hoặc để nguyên mặc định khi chạy thử)';
      }

      function openEnvGuideModal(repoRecord) {
        var files = [];
        try { files = JSON.parse(repoRecord.RootFilesJson || '[]'); } catch (e) { files = []; }
        var envFile = files.find(function (f) { return /^\.env(\.example|\.sample|\.template|\.local\.example)$/i.test(f); });

        MOD_01_CORE_UTILS.AppModal.open({
          title: 'Tạo File Cấu Hình .env.MAU Hướng Dẫn Tiếng Việt — ' + repoRecord.RepoFullName,
          bodyHtml: '<div id="t3EnvGuideBody" class="code-box" style="max-height:360px;">' +
            (envFile ? ('Đang đọc file ' + MOD_01_CORE_UTILS.escapeHtmlSafe(envFile) + ' từ GitHub...') : 'Repo này không có file .env.example ở thư mục gốc -> Đang tạo mẫu hướng dẫn cấu hình chung...') +
          '</div>',
          buttons: [
            {
              label: 'Tải File .env.MAU.txt',
              cls: 'btn btn-green',
              onClick: function () {
                var txt = (document.getElementById('t3EnvGuideBody') && document.getElementById('t3EnvGuideBody').textContent) || '';
                var dirName = String(repoRecord.RepoFullName || 'repo').replace(/[^0-9A-Za-z_\-]/g, '_');
                triggerBatFileDownload({ fileName: 'ENV_MAU_' + dirName + '.txt', content: txt }, 'Đã tải file ENV_MAU_' + dirName + '.txt! Đọc hướng dẫn tiếng Việt rồi điền Key thật vào file .env trên máy bạn.');
              }
            },
            { label: 'Đóng', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } }
          ]
        });

        function formatEnvWithVi(rawEnvText, srcName) {
          var out = [
            '# ==========================================================================',
            '# FILE CAU HINH .env.MAU HUONG DAN TIENG VIET (TAO BOI VAM STUDIO)',
            '# Repo: ' + repoRecord.RepoUrl + ' | File goc: ' + srcName,
            '# CACH DUNG: Doi ten file nay thanh ".env" dat vao thu muc VAM_REPOS, dien Key that roi luu.',
            '# LUU Y AN TOAN: Tuyet doi KHONG chia se file .env da dien Key that len mang!',
            '# ==========================================================================',
            ''
          ];
          var lines = String(rawEnvText || '').split(/\r?\n/);
          var varCount = 0;
          lines.forEach(function (ln) {
            var trim = ln.trim();
            if (!trim || trim.charAt(0) === '#') {
              out.push(ln);
              return;
            }
            var eq = trim.indexOf('=');
            if (eq > 0) {
              var keyName = trim.substring(0, eq).trim();
              varCount++;
              out.push('# -> GIAI THICH (' + keyName + '): ' + explainEnvVarVi(keyName));
              out.push(keyName + '=DIEN_GIA_TRI_CUA_BAN_VAO_DAY');
              out.push('');
            } else {
              out.push(ln);
            }
          });
          if (varCount === 0) {
            out.push('# Repo nay khong yeu cau bien moi truong phuc tap (hoac chay khong can API Key).');
            out.push('# -> Neu co dung Gemini AI, ban them dong sau:');
            out.push('GEMINI_API_KEY=DIEN_KEY_GEMINI_CUA_BAN_VAO_DAY');
          }
          return out.join('\n');
        }

        if (!envFile) {
          var el = document.getElementById('t3EnvGuideBody');
          if (el) el.textContent = formatEnvWithVi('', '(Không có .env.example — tạo mẫu chuẩn)');
          return;
        }

        var cfg = MOD_03_AI_ADAPTER.loadConfigFromStorage ? MOD_03_AI_ADAPTER.loadConfigFromStorage() : {};
        var headers = { 'Accept': 'application/vnd.github.raw+json' };
        if (cfg.githubToken) headers['Authorization'] = 'Bearer ' + cfg.githubToken.trim();
        fetch('https://api.github.com/repos/' + repoRecord.RepoFullName + '/contents/' + encodeURIComponent(envFile), { headers: headers })
          .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
          .then(function (rawTxt) {
            var el = document.getElementById('t3EnvGuideBody');
            if (el) el.textContent = formatEnvWithVi(rawTxt, envFile);
          })
          .catch(function () {
            var el = document.getElementById('t3EnvGuideBody');
            if (el) el.textContent = formatEnvWithVi('', envFile + ' (Không đọc trực tiếp được — tạo mẫu chuẩn)');
          });
      }

      /* 15) NUT "TAO LENH SINH KICH BAN / DU LIEU MAU CHAY NGAY" */
      function openSampleDataPromptModal(repoRecord) {
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        var hay = (String(repoRecord.RepoFullName || '') + ' ' + String(repoRecord.CanDoSummary || '')).toLowerCase();
        var taskSpecific = /remotion|video/.test(hay)
          ? 'Tạo ngay 1 file kịch bản JSON/TypeScript hoàn chỉnh cho 1 VIDEO DỌC 9:16 (35 giây) chủ đề dạy Tiếng Anh chuyên ngành (EMI/CLIL) để tôi dán vào thư mục src/ của Repo này là bấm nút Render ra video MP4 đầu tiên ngay lập tức!'
          : (/n8n|workflow|automation/.test(hay)
            ? 'Tạo ngay 1 file Workflow JSON mẫu hoàn chỉnh (import 1-Click được ngay) tự động đọc dữ liệu từ Google Sheets -> gọi Gemini Flash -> trả kết quả về để tôi chạy thử thành công trong 5 phút!'
            : (/ocr|pdf/.test(hay)
              ? 'Tạo sẵn 1 quy trình chạy thử 3 bước kèm lệnh mẫu để đưa 1 ảnh chụp trang sách / bài tập mẫu vào Repo này trích xuất ra văn bản sạch chuẩn tiếng Việt!'
              : 'Tạo ngay 1 bộ dữ liệu mẫu đầu vào (JSON/CSV/văn bản) đúng định dạng mà Repo này yêu cầu, gắn với ví dụ thực tế mảng EdTech EMI/CLIL, kèm đúng 3 bước nạp dữ liệu đó vào chạy ra sản phẩm demo đầu tiên!'));

        var prompt = [
          'Bạn là Trợ lý Triển Khai cho người không biết code đang chạy thành công GitHub Repo sau:',
          '- Link Repo: ' + repoRecord.RepoUrl,
          '- Công năng: ' + String(repoRecord.CanDoSummary || '').substring(0, 450),
          '- Nhiệm vụ ngay lúc này: ' + taskSpecific,
          '- Yêu cầu: Ghi rõ tên file cần lưu, đặt vào thư mục nào trong VAM_REPOS và nút nào cần bấm để thấy kết quả đầu tiên chạy thật.'
        ].join('\n');

        MOD_01_CORE_UTILS.AppModal.open({
          title: 'Tạo Lệnh Sinh Kịch Bản / Dữ Liệu Mẫu Chạy Ngay',
          bodyHtml:
            '<p class="muted" style="margin-top:0;">Dùng ngay sau khi đã bật chạy được Repo để tạo ra <strong>sản phẩm đầu tiên</strong> (video demo / workflow mẫu / dữ liệu test) trong 5 phút!</p>' +
            '<textarea id="t3SampleDataPrompt" class="text-area" rows="9" style="font-size:12px;">' + esc(prompt) + '</textarea>',
          buttons: [
            {
              label: 'Copy Lệnh & Mở Gemini Pro',
              cls: 'btn btn-primary',
              onClick: function () {
                var txt = (document.getElementById('t3SampleDataPrompt') && document.getElementById('t3SampleDataPrompt').value) || prompt;
                MOD_01_CORE_UTILS.copyPlainText(txt, 'Đã Copy lệnh sinh dữ liệu mẫu! Sang Gemini Pro nhấn Ctrl+V -> Enter.');
                window.open('https://gemini.google.com/app', '_blank', 'noopener');
              }
            },
            { label: 'Đóng', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } }
          ]
        });
      }

      /* 16) SO TAY "LOI DO DA GAP & CACH SUA" RIENG CHO TUNG REPO */
      function getRepoErrorLogs(repoRecord) {
        if (!repoRecord || !repoRecord.ErrorLogNotes) return [];
        if (Array.isArray(repoRecord.ErrorLogNotes)) return repoRecord.ErrorLogNotes;
        try {
          var arr = JSON.parse(String(repoRecord.ErrorLogNotes));
          return Array.isArray(arr) ? arr : [];
        } catch (e) { return []; }
      }

      /* === 2. PHAN TICH NEN TANG / PHAN MEM CAN CAI & CLAUDE DETECTION === */
      function parseGithubFullName(input) {
        var s = String(input || '').trim();
        if (!s) return null;
        s = s.replace(/\.git$/i, '').replace(/\/+$/, '');
        var m = s.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)/i);
        if (m) return (m[1] + '/' + m[2]).toLowerCase();
        var m2 = s.match(/^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)$/);
        if (m2) return (m2[1] + '/' + m2[2]).toLowerCase();
        return null;
      }

      function evaluateLicenseMmo(spdx) {
        var u = String(spdx || '').toUpperCase();
        var safe = ['MIT', 'APACHE-2.0', 'BSD-2-CLAUSE', 'BSD-3-CLAUSE', 'ISC', 'UNLICENSE', 'CC0-1.0', 'MPL-2.0'];
        var copyleft = ['GPL-2.0', 'GPL-3.0', 'AGPL-3.0', 'LGPL-2.1', 'LGPL-3.0'];
        if (safe.indexOf(u) !== -1) return 'YES_COMMERCIAL_SAFE';
        if (copyleft.indexOf(u) !== -1) return 'CAUTION_COPYLEFT';
        if (!u || u === 'NO_LICENSE' || u === 'NOASSERTION') return 'NO_LICENSE_RISK';
        return 'CHECK_MANUALLY';
      }

      function detectRepoPlatforms(meta) {
        var filesArr = Array.isArray(meta.rootFiles) ? meta.rootFiles : [];
        if (filesArr.length === 0 && meta.RootFilesJson) {
          try { filesArr = JSON.parse(meta.RootFilesJson || '[]'); } catch (e) { filesArr = []; }
        }
        var filesStr = filesArr.join(' ').toLowerCase();
        var lang = String(meta.language || meta.Language || '').toLowerCase();
        var textStr = (
          String(meta.description || '') + ' ' +
          String(meta.readmePreview || meta.ReadmePreview || '').substring(0, 6000) + ' ' +
          String(meta.CanDoSummary || '') + ' ' +
          (Array.isArray(meta.topics) ? meta.topics.join(' ') : '')
        ).toLowerCase();

        var stack = [];
        var addItem = function (name, kind, cls, note) {
          if (!stack.some(function (x) { return x.name === name; })) {
            stack.push({ name: name, kind: kind, cls: cls, note: note });
          }
        };

        var primaryRuntime = 'WEB';
        var needsClaude = /claude code|claude\.md|anthropic|claude-3|claude-sonnet|claude-opus|@anthropic-ai|claude desktop/i.test(textStr);
        var needsGpu = /cuda|nvidia|vram|pytorch|vllm|comfyui|stable-diffusion|diffusers|whisperx|tensorrt/i.test(textStr);
        var needsDocker = /docker-compose|dockerfile|docker run|kubernetes/i.test(filesStr + ' ' + textStr);
        var hasNode = /package\.json|pnpm|yarn|next\.config|vite\.config/i.test(filesStr) || lang === 'javascript' || lang === 'typescript';
        var hasPython = /requirements\.txt|pyproject\.toml|setup\.py|environment\.yml|\.ipynb/i.test(filesStr) || lang === 'python';
        var hasGo = /go\.mod/i.test(filesStr) || lang === 'go';
        var hasRust = /cargo\.toml/i.test(filesStr) || lang === 'rust';
        var hasHtmlOnly = /index\.html/i.test(filesStr) && !hasNode && !hasPython && !needsDocker;

        if (hasHtmlOnly) {
          primaryRuntime = 'STATIC_HTML';
          addItem('Trình duyệt Web (HTML/JS)', '0 cài đặt', 'free-cloud', 'Tải về mở trực tiếp không cần cài phần mềm');
        }
        if (hasNode) {
          primaryRuntime = 'NODE';
          addItem('Node.js (v18+) & npm', 'Cần cài nhẹ', '', 'Tải tại nodejs.org (~30MB) hoặc chạy Cloud StackBlitz');
        }
        if (hasPython) {
          primaryRuntime = hasNode ? 'NODE_PY' : 'PYTHON';
          addItem('Python 3.10+ & pip', 'Cần cài nhẹ', '', 'Tải tại python.org hoặc chạy miễn phí trên Google Colab');
        }
        if (hasGo) {
          primaryRuntime = 'GO_BINARY';
          addItem('Go Binary (1 file .exe siêu nhẹ)', 'Tải 1 file chạy ngay', 'free-cloud', 'Không cần cài môi trường rườm rà — cực hợp máy yếu');
        }
        if (hasRust) {
          primaryRuntime = 'RUST';
          addItem('Rust / Cargo (hoặc tải bản Release .exe)', 'Nên tải Release sẵn', 'warn', 'Nên tải file biên dịch sẵn ở mục Releases trên GitHub');
        }
        if (needsDocker) {
          addItem('Docker Desktop', 'Nặng RAM (>= 4GB)', 'heavy', 'Máy RAM <= 8GB KHÔNG nên cài Docker local — hãy chạy bản rút gọn hoặc Cloud');
        }
        if (needsGpu) {
          addItem('GPU NVIDIA / CUDA', 'Bắt buộc GPU mạnh', 'heavy', 'Laptop không card rời bắt buộc chạy miễn phí trên Google Colab / Cloud API');
        }
        if (/mcp|model context protocol/i.test(textStr)) {
          addItem('MCP Server / Tool', 'Giao thức AI Agent', '', 'Kết nối được qua Gemini API Function Calling / Node.js');
        }
        if (/supabase|firebase|cloudflare|vercel|netlify|google apps script/i.test(textStr)) {
          addItem('Cloud Free Tier (Cloudflare/Supabase/GAS)', 'Triển khai 0đ', 'free-cloud', 'Phù hợp mô hình hạ tầng 0 đồng');
        }
        if (needsClaude) {
          addItem('Có nhắc Claude / Claude Code', 'Có cách thay = Gemini Pro', 'warn', 'Xem hướng dẫn chuyển đổi sang Gemini Pro ngay bên dưới');
        }
        if (stack.length === 0) {
          addItem('Git & Trình duyệt / Tài liệu mẫu', 'Tham khảo kiến trúc', 'free-cloud', 'Chủ yếu là kho tài liệu, Prompt hoặc mã nguồn tham khảo');
          primaryRuntime = 'DOCS';
        }

        return {
          items: stack,
          primaryRuntime: primaryRuntime,
          needsClaude: needsClaude,
          needsGpu: needsGpu,
          needsDocker: needsDocker,
          hasNode: hasNode,
          hasPython: hasPython,
          hasGo: hasGo,
          hasHtmlOnly: hasHtmlOnly
        };
      }

      /* Cham Suc May Thuc Te doi chieu TRUC TIEP vao file dxdiag.txt cua nguoi dung */
      function estimateHardwareNeed(meta) {
        var plat = detectRepoPlatforms(meta);
        var dx = state.dxdiag || loadSavedDxDiag();
        var pcTag = dx ? (' [Máy bạn: ' + (dx.ramGb ? ('RAM ' + dx.ramGb + 'GB') : dx.model) + (dx.hasDiscreteGpu ? ', Có GPU rời' : ', Onboard') + ']') : '';

        if (plat.needsGpu) {
          if (dx && dx.hasDiscreteGpu && dx.vramMb >= 4000) {
            return 'TRUNG BÌNH - NẶNG (Máy bạn có GPU rời ' + dx.gpu + ' có thể chạy mức cơ bản; model lớn vẫn nên chạy Cloud Colab).' + pcTag;
          }
          return 'NẶNG — MÁY KHÔNG CHẠY NỔI LOCAL (Cần GPU NVIDIA/CUDA; bắt buộc chạy miễn phí trên Google Colab hoặc dùng API Gemini Pro).' + pcTag;
        }
        if (plat.needsDocker) {
          if (dx && dx.ramGb > 0 && dx.ramGb <= 6) {
            return 'NẶNG RAM — KHÔNG NÊN CÀI DOCKER LOCAL (Máy bạn chỉ có ' + dx.ramGb + 'GB RAM; cài Docker sẽ treo máy -> hãy chạy Cloud miễn phí hoặc nhờ Gemini Pro viết lại bản HTML/GAS nhẹ).' + pcTag;
          }
          return 'TRUNG BÌNH - NẶNG (Dùng Docker/VPS 2-4GB RAM; máy cấu hình cũ nên ưu tiên chạy Cloud Free hoặc bản cài trực tiếp không Docker).' + pcTag;
        }
        if (plat.hasHtmlOnly || plat.hasGo || plat.primaryRuntime === 'DOCS') {
          return 'RẤT NHẸ — CHẠY MƯỢT 100% TRÊN MÁY BẠN (Không tốn RAM, chạy ngay trên Windows/Trình duyệt/Cloud 0đ).' + pcTag;
        }
        if (plat.hasNode) {
          return (dx && dx.tier === 'LOW')
            ? ('NHẸ - VỪA (Chạy được trên máy bạn bằng Node.js nhẹ hoặc mở thử tức thì trên StackBlitz Cloud để khỏi tốn RAM máy cũ).' + pcTag)
            : ('NHẸ (Chạy mượt trên laptop Windows bằng Node.js hoặc deploy 0đ lên Cloudflare Pages).' + pcTag);
        }
        if (plat.hasPython) {
          return 'NHẸ - VỪA (Chạy tốt bằng Python cục bộ trên Windows nếu chỉ gọi API Gemini, hoặc chạy 1-Click trên Google Colab 0đ).' + pcTag;
        }
        return 'VỪA (Kiểm tra mục cài đặt trong README trước khi chạy trên máy cấu hình vừa).' + pcTag;
      }

      /* Danh gia muc do ap dung thuc te vao chinh VAM_STUDIO_V1 & EdTech EMI/CLIL */
      function evaluateVamAppFit(meta, plat, userGoal) {
        var text = (String(meta.description || '') + ' ' + String(meta.readmePreview || '').substring(0, 4000) + ' ' + (meta.topics || []).join(' ')).toLowerCase();
        var level = 'TRUNG BÌNH (Tham khảo ý tưởng & mẫu kiến trúc)';
        var how = [];

        if (/agent|mcp|workflow|automation|n8n|orchestrat|prompt|rag|notebook|llm/i.test(text)) {
          level = 'RẤT CAO (Áp dụng trực tiếp nâng cấp VAM_STUDIO_V1 & AI Agent)';
          how.push('- Học hỏi trực tiếp luồng chia bước Agent, System Prompt hoặc kiến trúc quản lý tri thức để ghép vào Tab 1 / Tab 4 / Tab 6 của VAM Studio.');
        }
        if (/pocketbase|supabase|sqlite|backend|auth|database|cms|api/i.test(text)) {
          level = 'CAO (Sẵn sàng làm Backend Scale-up cho sản phẩm MMO)';
          how.push('- Rất hợp làm bước nâng cấp từ Google Sheets lên hệ thống chịu tải 100–5.000 giáo viên khi thương mại hóa App dạy Tiếng Anh EMI/CLIL.');
        }
        if (/edtech|flashcard|quiz|speech|tts|audio|language|learn|education|english|slide|pdf/i.test(text)) {
          level = 'RẤT CAO (Trúng thẳng ngách MMO #1 EdTech EMI/CLIL)';
          how.push('- Có thể trích thẳng tính năng lõi (luyện nói, chấm phát âm, quản lý bài giảng) để nhúng vào sản phẩm dạy Tiếng Anh cho giáo viên Toán/Lý/Hóa/Sinh/Tin.');
        }
        if (how.length === 0) {
          how.push('- Trích xuất logic hay hoặc giao diện trực quan của Repo này rồi nhờ Gemini Pro chuyển thể thành 1 Module Single-file HTML + JS nhẹ chạy 0đ trên VAM Studio.');
        }
        if (plat.needsDocker || plat.needsGpu) {
          how.push('- Lưu ý vận hành hiện tại: Vì Repo gốc cần ' + (plat.needsGpu ? 'GPU' : 'Docker') + ', KHÔNG bê nguyên cục vào máy cũ — hãy dùng Gemini Pro "rút ruột" ý tưởng/API để chạy 0 đồng!');
        } else {
          how.push('- Tương thích tốt với triết lý 0 đồng & máy nhẹ hiện tại của VAM Studio.');
        }
        return 'Mức độ phù hợp hệ thống hiện tại: ' + level + '\n' + how.join('\n');
      }

      /* Sinh Huong Dan Low-Tech A-Z + Phuong An Thay The Claude -> Gemini Pro */
      function buildAdoptionGuideAZ(meta, plat, hw, userGoal) {
        var steps = [];
        var swList = plat.items.map(function (x) { return x.name; }).join(', ');
        steps.push('BƯỚC 1 — CHUẨN BỊ NỀN TẢNG / PHẦN MỀM:');
        steps.push('  + Cần dùng: ' + swList + '.');
        steps.push('  + Sức máy thực tế: ' + hw);
        steps.push('BƯỚC 2 — CHỌN CÁCH CHẠY NHÀN NHẤT (KHU 1-CLICK PHÍA TRÊN):');
        if (plat.needsGpu || plat.needsDocker) {
          steps.push('  + KHUYÊN DÙNG: Bấm nút "1-Click Chạy Trên Mây (Cloud Sandbox / Colab)" — không cần cài gì nặng lên máy tính của bạn.');
        } else {
          steps.push('  + Cách nhanh 0 cài đặt: Bấm "1-Click Chạy Trên Mây" để chạy thử ngay trên trình duyệt.');
          steps.push('  + Cách chạy trên Windows: Bấm "Tải File AUTO_INSTALL.bat" rồi nhấp đúp chuột 1 cái để Windows tự tải & cài đặt.');
        }
        steps.push('BƯỚC 3 — NHỜ GEMINI PRO TÙY BIẾN THÀNH SẢN PHẨM CỦA BẠN:');
        steps.push('  + Bấm nút "1-Click Chạy Trên Gemini Pro" (tự copy Lệnh Mồi ở mục 6 và mở sẵn gemini.google.com/app) -> nhấn Ctrl+V -> Enter.');
        steps.push('  + Mục tiêu đang áp dụng: ' + (userGoal || 'Học AI Agent, nâng cấp VAM Studio & làm MMO EdTech EMI/CLIL 0 đồng') + '.');
        return steps.join('\n');
      }

      function buildClaudeAlternativeText(meta, plat) {
        if (!plat.needsClaude) return '';
        return [
          'CẢNH BÁO REPO CÓ NHẮC TỚI CLAUDE / CLAUDE CODE — ĐÃ CÓ PHƯƠNG ÁN THAY THẾ 100% BẰNG GEMINI PRO:',
          '1. Nếu dùng Claude (bản gốc Repo): Cài Claude Code CLI hoặc dán file CLAUDE.md của Repo vào Claude Pro (tốn phí $20/tháng).',
          '2. PHƯƠNG ÁN THAY THẾ HIỆU QUẢ TƯƠNG ĐƯƠNG 100% BẰNG GEMINI PRO (BẠN ĐANG CÓ SẴN):',
          '   - Bước A: Tạo 1 Gem mới trên Gemini Pro (gemini.google.com) -> copy nội dung file CLAUDE.md hoặc System Prompt trong Repo dán vào phần "Hướng dẫn (Instructions)" của Gem (hiệu quả giữ luật y hệt CLAUDE.md!).',
          '   - Bước B: Nếu Repo dùng lệnh gọi API Anthropic (api.anthropic.com) -> dán Lệnh Mồi ở mục 6 vào Gemini Pro yêu cầu: "Đổi toàn bộ SDK Anthropic sang Google Gemini REST API (model gemini-3-flash-preview dùng dàn Key AQ. của tôi)".',
          '   - Bước C: Nếu Repo cần trợ lý sửa code trong thư mục máy tính như Claude Code -> dùng miễn phí Gemini CLI hoặc Google AI Studio (chạy bằng chính API Key Google sẵn có, 0 tốn thêm tiền mua Claude!).'
        ].join('\n');
      }

      /* Nhan dien ban chat Repo de Low-Tech biet truoc: day la App bam chay ngay hay Bo khung code/Template? */
      function classifyRepoNature(meta, plat) {
        var nameLow = String(meta.repoFullName || meta.RepoFullName || '').toLowerCase();
        var text = (String(meta.description || '') + ' ' + String(meta.CanDoSummary || '') + ' ' + String(meta.readmePreview || meta.ReadmePreview || '').substring(0, 2500)).toLowerCase();
        if (/awesome-|list|roadmap|curated|cheatsheet|prompts|handbook|guide|book/.test(nameLow + ' ' + text) && !plat.hasNode && !plat.hasPython) {
          return { code: 'DOCS', badge: 'KHO TÀI LIỆU / MẪU (Đọc & Copy, không phải phần mềm cài)', cls: 'badge-blue' };
        }
        if (/remotion|template|starter|boilerplate|skill|skills|kit|sdk|library|framework/.test(nameLow + ' ' + text)) {
          return { code: 'TEMPLATE', badge: 'BỘ KHUNG / TEMPLATE CODE (Chạy Studio cục bộ hoặc nhờ AI tùy biến — không phải file .exe cài sẵn)', cls: 'badge-amber' };
        }
        if (plat.hasHtmlOnly) {
          return { code: 'WEB_APP', badge: 'WEB APP SIÊU NHẸ (Mở thẳng trên trình duyệt như 1 App thực thụ)', cls: 'badge-green' };
        }
        if (plat.hasNode || plat.hasGo) {
          return { code: 'LOCAL_WEB_APP', badge: 'APP CHẠY LOCALHOST (Chạy lệnh khởi động -> tự mở giao diện trên trình duyệt)', cls: 'badge-green' };
        }
        if (plat.hasPython) {
          return { code: 'PYTHON_TOOL', badge: 'CÔNG CỤ PYTHON / AI (Chạy qua Colab GPU 0đ hoặc Python trên Windows)', cls: 'badge-blue' };
        }
        return { code: 'GENERAL', badge: 'MÃ NGUỒN MỞ GITHUB (Xem hướng dẫn chạy bên dưới)', cls: 'badge' };
      }

      /* Sinh Lenh Moi A-Z toi uu rieng cho GEMINI PRO (ghi ro dan vao dau + kem cau hinh DxDiag that!) */
      function buildGeminiProRepoPrompt(meta, plat, hw, userGoal, extraAiNote) {
        var dx = state.dxdiag || loadSavedDxDiag();
        var hwSummary = dx ? dx.summaryLine : 'Laptop Windows cấu hình vừa/cũ (4-12GB RAM, không GPU mạnh)';
        var platNames = (plat && plat.items ? plat.items : []).map(function (x) { return x.name; }).join(', ');
        var repoUrl = String(meta.repoUrl || meta.RepoUrl || ('https://github.com/' + (meta.repoFullName || meta.RepoFullName || ''))).trim();
        var nature = classifyRepoNature(meta, plat || { items: [] });

        var lines = [
          'Hãy đóng vai Senior Architect hướng dẫn cầm tay chỉ việc TỪ CON SỐ 0 (A đến Z) cho người KHÔNG BIẾT CODE (Low-Tech / Vibe Coder).',
          'LƯU Ý BẮT BUỘC: Tôi CHỈ dùng duy nhất GEMINI PRO (gemini.google.com) và dàn API Key Google miễn phí, KHÔNG mua Claude trả phí.',
          '',
          '=== 1. THÔNG TIN GITHUB REPO CẦN CHẠY ===',
          '- Link GitHub chính xác: ' + repoUrl,
          '- Bản chất Repo: ' + nature.badge,
          '- Ngôn ngữ & Giấy phép: ' + (meta.language || meta.Language || 'Unknown') + ' | License: ' + (meta.licenseType || meta.LicenseType || 'Unknown') + ' | Stars: ' + Number(meta.stars || meta.Stars || 0),
          '- Nền tảng / Phần mềm liên quan: ' + (platNames || 'Web/GitHub'),
          '- Cấu hình máy Windows thật của tôi (từ DxDiag): ' + hwSummary,
          '- Đánh giá sức máy: ' + (hw || 'Kiểm tra kỹ RAM/GPU'),
          '- Mục tiêu áp dụng: ' + (userGoal || 'Chạy được thành công Repo này trên máy hoặc Cloud 0đ, đánh giá áp dụng vào VAM Studio và làm MMO EdTech EMI/CLIL.'),
          extraAiNote ? ('- Gợi ý trọng tâm thêm: ' + extraAiNote) : '',
          '',
          '=== 2. YÊU CẦU TRẢ LỜI RÕ RÀNG TỪNG BƯỚC (TIẾNG VIỆT THUẦN SẠCH, KHÔNG DÙNG THUẬT NGỮ KHÓ HIỂU) ===',
          '1. Nói thẳng trong 3 dòng: Repo này khi chạy lên sẽ trông như thế nào (có giao diện bấm nút sẵn hay phải gõ lệnh/nạp file kịch bản)? Máy tính của tôi chạy nổi không?',
          '2. Cách chạy NHANH NHẤT cho người mù công nghệ (chọn 1 cách dễ nhất: chạy trên GitHub Codespaces / Google Colab / hay cài trực tiếp trên Windows 10) — ghi rõ TỪNG CÚ CLICK CHUỘT và TỪNG LỆNH COPY-PASTE (bước 1 bấm gì, bước 2 gõ gì, thấy gì là thành công).',
          '3. Liệt kê chính xác những phần mềm cần tải cài trước (nếu chạy trên Windows) kèm link tải chính chủ.',
          (plat && plat.needsClaude)
            ? '4. BẮT BUỘC: Repo này có nhắc tới Claude / Claude Code. Hãy hướng dẫn ngắn cách chạy gốc trên Claude, ĐỒNG THỜI chỉ rõ từng bước cách THAY THẾ hiệu quả tương đương 100% bằng duy nhất GEMINI PRO (dùng Gem thay CLAUDE.md, hoặc tạo file nội dung trực tiếp bằng Gemini Pro rồi dán vào chạy)!'
            : '4. Hướng dẫn tôi tạo ra SẢN PHẨM ĐẦU TIÊN (VD: 1 video demo / 1 file kết quả / 1 trang web chạy thử) từ Repo này trong 10 phút với sự trợ giúp của bạn (Gemini Pro).',
          '5. Đề xuất cách rút gọn tính năng hay nhất của Repo này thành bản nhẹ 0 đồng phục vụ dự án EdTech EMI/CLIL hoặc nâng cấp VAM Studio.'
        ];
        return lines.filter(function (x) { return x !== null && x !== undefined; }).join('\n');
      }

      /* Sinh File Windows AUTO_INSTALL_<repo>.bat an toan 100% (nhap dup chuot tu kiem tra moi truong -> clone -> cai -> chay!) */
      function sanitizeBatEcho(str) {
        return String(str || '')
          .replace(/&/g, ' va ')
          .replace(/\|/g, ' - ')
          .replace(/->/g, ' to ')
          .replace(/[<>^%!"'`]/g, ' ')
          .replace(/\(/g, '[')
          .replace(/\)/g, ']')
          .replace(/[^\x20-\x7E]/g, ' ')
          .replace(/\s+/g, ' ')
          .trim()
          .substring(0, 110);
      }

      /* FIX DUT DIEM LOI FILE .BAT HIEN ROI TAT NGAY:
         - Dung 100% cau truc goto label (0 dung ngoac nhon long nhau de crash CMD)
         - Loc sach ky tu cam (& | > < ( )) khoi tat ca dong echo
         - KHONG BAT BUOC CAI GIT: neu may chua co Git, tu dong tai file .ZIP tu GitHub bang curl + PowerShell co san tren Windows 10!
         - Tu tao san shortcut MO_APP_NGAY.bat va tu dong bat trinh duyet localhost:3000 cho app Web/Node/Remotion!
         - LUON giu cua so mo (pause) du thanh cong hay bao loi! */
      function generateAutoInstallBat(repoRecord) {
        var fullName = String(repoRecord.RepoFullName || 'owner/repo').trim();
        var repoUrl = String(repoRecord.RepoUrl || ('https://github.com/' + fullName)).replace(/\/+$/, '');
        var dirName = fullName.replace(/[^0-9A-Za-z_\-]/g, '_');
        var plat = detectRepoPlatforms(repoRecord);
        var platSafe = sanitizeBatEcho(plat.items.map(function (x) { return x.name; }).join(', '));
        var urlSafe = repoUrl.replace(/[^0-9A-Za-z:\/._\-]/g, '');
        var targetPort = detectRepoDefaultPort(repoRecord);

        var lines = [
          '@echo off',
          'setlocal EnableExtensions',
          'title VAM STUDIO - AUTO INSTALLER: ' + dirName,
          'color 0A',
          'echo ========================================================================',
          'echo   VAM STUDIO - TRINH TU DONG TAI, CAI DAT VA CHAY GITHUB REPO',
          'echo   Repo: ' + urlSafe,
          'echo   Nen tang: ' + platSafe,
          'echo ========================================================================',
          'echo.',
          'set "BASE_DIR=%~dp0VAM_REPOS"',
          'set "REPO_DIR=%BASE_DIR%\\' + dirName + '"',
          'if not exist "%BASE_DIR%" mkdir "%BASE_DIR%"',
          'cd /d "%BASE_DIR%"',
          '',
          'if exist "%REPO_DIR%" goto :STEP_ENV_CHECK',
          '',
          'echo [BUOC 1/3] Dang tai ma nguon Repo ve may...',
          'where git >nul 2>nul',
          'if errorlevel 1 goto :DOWNLOAD_ZIP_NO_GIT',
          'echo   - Phat hien may da co Git. Dang chay git clone...',
          'git clone --depth 1 "' + urlSafe + '.git" "%REPO_DIR%"',
          'if errorlevel 1 goto :DOWNLOAD_ZIP_NO_GIT',
          'goto :STEP_ENV_CHECK',
          '',
          ':DOWNLOAD_ZIP_NO_GIT',
          'echo   - Tai truc tiep goi ZIP tu GitHub [khong can cai Git]...',
          'set "ZIP_FILE=%BASE_DIR%\\' + dirName + '.zip"',
          'set "TMP_EXT=%BASE_DIR%\\_tmp_' + dirName + '"',
          'if exist "%ZIP_FILE%" del /f /q "%ZIP_FILE%" >nul 2>nul',
          'if exist "%TMP_EXT%" rmdir /s /q "%TMP_EXT%" >nul 2>nul',
          'curl -L -f -o "%ZIP_FILE%" "' + urlSafe + '/archive/refs/heads/main.zip"',
          'if errorlevel 1 curl -L -f -o "%ZIP_FILE%" "' + urlSafe + '/archive/refs/heads/master.zip"',
          'if not exist "%ZIP_FILE%" goto :ERR_DOWNLOAD',
          'echo   - Dang giai nen ma nguon...',
          'powershell -NoProfile -ExecutionPolicy Bypass -Command "Expand-Archive -Path \'%ZIP_FILE%\' -DestinationPath \'%TMP_EXT%\' -Force"',
          'if errorlevel 1 goto :ERR_UNZIP',
          'for /d %%D in ("%TMP_EXT%\\*") do move "%%~fD" "%REPO_DIR%" >nul',
          'del /f /q "%ZIP_FILE%" >nul 2>nul',
          'rmdir /s /q "%TMP_EXT%" >nul 2>nul',
          'if not exist "%REPO_DIR%" goto :ERR_UNZIP',
          '',
          ':STEP_ENV_CHECK',
          'cd /d "%REPO_DIR%"',
          'echo   - Da san sang thu muc du an: %REPO_DIR%',
          'echo.'
        ];

        if (plat.hasHtmlOnly) {
          lines.push('echo [BUOC 2/3] Day la Web App HTML sieu nhe [khong can cai them gi]!');
          lines.push('if exist "index.html" start "" "index.html"');
          lines.push('explorer "%REPO_DIR%"');
          lines.push('goto :DONE_OK');
        } else if (plat.hasNode) {
          lines.push('echo [BUOC 2/3] Dang kiem tra Node.js tren Windows...');
          lines.push('where node >nul 2>nul');
          lines.push('if errorlevel 1 goto :MISSING_NODE');
          lines.push('for /f "delims=" %%V in (\'node -v\') do echo   - Da co Node.js phien ban: %%V');
          lines.push('if exist "node_modules" goto :RUN_NODE_APP');
          lines.push('echo   - Lan dau cai dat thu vien [npm install], vui long doi 1-3 phut...');
          lines.push('call npm install');
          lines.push('if errorlevel 1 goto :ERR_NPM');
          lines.push('');
          lines.push(':RUN_NODE_APP');
          lines.push('echo.');
          lines.push('echo [BUOC 3/3] DANG KHOI CHAY APP TREN TRINH DUYET [KHONG DONG CUA SO DEN NAY]!');
          lines.push('echo   - Neu trinh duyet khong tu mo, hay mo http://localhost:' + targetPort + ' hoac xem dia chi o duoi.');
          lines.push('start "" cmd /c "timeout /t 6 /nobreak >nul & start http://localhost:' + targetPort + '"');
          lines.push('findstr /C:"\\"dev\\"" package.json >nul 2>nul');
          lines.push('if not errorlevel 1 call npm run dev');
          lines.push('if errorlevel 1 call npm start');
          lines.push('goto :DONE_OK');
          lines.push('');
          lines.push(':MISSING_NODE');
          lines.push('color 0E');
          lines.push('echo [THIEU PHAN MEM] May ban chua cai Node.js LTS!');
          lines.push('echo   1. Dang tu dong mo trang tai Node.js chinh chu: https://nodejs.org/');
          lines.push('echo   2. Hay tai ban LTS [nut mau xanh], bam Next cai xong -> nhap dup lai file .bat nay!');
          lines.push('start "" "https://nodejs.org/"');
          lines.push('goto :END_PAUSE');
          lines.push('');
          lines.push(':ERR_NPM');
          lines.push('color 0C');
          lines.push('echo [LOI] npm install gap su co. Hay chup anh man hinh nay gui Gemini Pro sua trong 10 giay!');
          lines.push('goto :END_PAUSE');
        } else if (plat.hasPython) {
          lines.push('echo [BUOC 2/3] Dang kiem tra Python tren Windows...');
          lines.push('where python >nul 2>nul');
          lines.push('if errorlevel 1 goto :MISSING_PYTHON');
          lines.push('echo   - Dang tao moi truong ao [.venv] tranh xung dot...');
          lines.push('if not exist ".venv" python -m venv .venv');
          lines.push('call ".venv\\Scripts\\activate.bat"');
          lines.push('if exist "requirements.txt" pip install -r requirements.txt');
          lines.push('echo [BUOC 3/3] Cai xong! Dang mo thu muc du an va file huong dan README...');
          lines.push('explorer "%REPO_DIR%"');
          lines.push('if exist "README.md" start notepad "README.md"');
          lines.push('goto :DONE_OK');
          lines.push('');
          lines.push(':MISSING_PYTHON');
          lines.push('color 0E');
          lines.push('echo [THIEU PHAN MEM] May ban chua cai Python 3.10+!');
          lines.push('echo   1. Dang mo trang tai Python: https://www.python.org/downloads/');
          lines.push('echo   2. Khi cai nho TICH O "Add python.exe to PATH" roi nhap dup lai file .bat nay!');
          lines.push('start "" "https://www.python.org/downloads/"');
          lines.push('goto :END_PAUSE');
        } else if (plat.hasGo) {
          lines.push('echo [BUOC 2/3] Repo Go nay co ban .EXE bien dich san rat nhe!');
          lines.push('echo   - Dang mo trang Releases de ban tai dung 1 file .exe chay ngay...');
          lines.push('start "" "' + urlSafe + '/releases"');
          lines.push('explorer "%REPO_DIR%"');
          lines.push('goto :DONE_OK');
        } else {
          lines.push('echo [BUOC 2/3] Da tai xong ma nguon ve thu muc: %REPO_DIR%');
          lines.push('explorer "%REPO_DIR%"');
          lines.push('if exist "README.md" start notepad "README.md"');
          lines.push('goto :DONE_OK');
        }

        lines.push('');
        lines.push(':ERR_DOWNLOAD');
        lines.push('color 0C');
        lines.push('echo [LOI TAI REPO] Khong tai duoc tu GitHub. Kiem tra mang hoac link Repo co phai Private khong.');
        lines.push('goto :END_PAUSE');
        lines.push('');
        lines.push(':ERR_UNZIP');
        lines.push('color 0C');
        lines.push('echo [LOI GIAI NEN] Khong giai nen duoc file ZIP. Kiem tra dung luong o cung.');
        lines.push('goto :END_PAUSE');
        lines.push('');
        lines.push(':DONE_OK');
        lines.push('echo.');
        lines.push('echo ========================================================================');
        lines.push('echo   HOAN TAT! Thu muc du an nam tai: %REPO_DIR%');
        lines.push('echo   Lan sau muon mo lai App chi can nhap dup lai dung file .bat nay!');
        lines.push('echo ========================================================================');
        lines.push('');
        lines.push(':END_PAUSE');
        lines.push('echo.');
        lines.push('pause');
        lines.push('endlocal');

        return {
          fileName: 'AUTO_INSTALL_' + dirName + '.bat',
          content: lines.join('\r\n') + '\r\n'
        };
      }

      /* Sinh link Cloud 1-Click phu hop nhat voi cong nghe Repo */
      function getBestCloudSandboxLinks(repoRecord) {
        var fullName = String(repoRecord.RepoFullName || '');
        var plat = detectRepoPlatforms(repoRecord);
        var links = [];
        if (plat.hasNode || plat.hasHtmlOnly) {
          links.push({ label: 'Chạy Ngay StackBlitz (Web 0đ)', url: 'https://stackblitz.com/github/' + fullName, cls: 'btn btn-primary' });
        }
        if (plat.hasPython || plat.needsGpu) {
          links.push({ label: 'Mở Trên Google Colab (GPU 0đ)', url: 'https://colab.research.google.com/github/' + fullName, cls: 'btn btn-primary' });
        }
        links.push({ label: 'Mở GitHub Codespaces (Cloud PC)', url: 'https://codespaces.new/' + fullName, cls: 'btn btn-green' });
        links.push({ label: 'Xem Code Nhanh (GitHub.dev)', url: 'https://github.dev/' + fullName, cls: 'btn' });
        return links;
      }

      function computeHeuristicRepoProfile(meta, userGoal) {
        var goal = String(userGoal || '').trim();
        var plat = detectRepoPlatforms(meta);
        var hw = estimateHardwareNeed(meta);
        var stars = Number(meta.stars || 0);
        var score = 50;

        if (meta.healthStatus === 'GREEN') score += 15;
        else if (meta.healthStatus === 'RED') score -= 20;

        if (meta.mmoCommercialOk === 'YES_COMMERCIAL_SAFE') score += 15;
        else if (meta.mmoCommercialOk === 'NO_LICENSE_RISK') score -= 12;
        else if (meta.mmoCommercialOk === 'CAUTION_COPYLEFT') score -= 5;

        if (hw.indexOf('RẤT NHẸ') === 0 || hw.indexOf('NHẸ') === 0) score += 12;
        else if (hw.indexOf('NẶNG') === 0) score -= 14;

        if (stars >= 5000) score += 8;
        else if (stars >= 500) score += 5;
        else if (stars < 20) score -= 5;

        score = Math.max(10, Math.min(98, score));

        var topicsStr = (meta.topics && meta.topics.length) ? meta.topics.join(', ') : (meta.language || 'Đa ngôn ngữ');
        var canDo =
          '- Công năng chính: ' + (meta.description || 'Kho mã nguồn mở trên GitHub (' + meta.repoFullName + ').') + '\n' +
          '- Ngôn ngữ & Chủ đề: ' + (meta.language || 'Unknown') + ' | Tags: ' + topicsStr + '.\n' +
          '- Điểm mạnh nổi trội: ' + (stars >= 1000 ? ('Cộng đồng lớn (' + stars + ' stars), nhiều ví dụ dễ nhờ AI tùy biến.') : 'Gọn tập trung vào bài toán ngách, dễ đọc cấu trúc.');

        var cannotDo =
          '- Bảo trì: ' + (meta.healthStatus === 'GREEN' ? 'Cập nhật đều (' + meta.daysSinceCommit + ' ngày trước).' : (meta.healthStatus === 'YELLOW' ? 'Cập nhật thưa (' + meta.daysSinceCommit + ' ngày trước).' : 'NGUY CƠ BỎ HOANG (' + meta.daysSinceCommit + ' ngày chưa commit hoặc Archive).')) + '\n' +
          '- Bản quyền MMO: ' + (meta.mmoCommercialOk === 'YES_COMMERCIAL_SAFE' ? 'An toàn thương mại (' + meta.licenseType + ').' : 'Cảnh báo bản quyền (' + meta.licenseType + ') — kiểm tra kỹ trước khi bán thương mại.') + '\n' +
          '- Nhược điểm / Rào cản Low-Tech: ' + (plat.needsGpu ? 'Đòi GPU mạnh (không chạy local máy cũ).' : (plat.needsDocker ? 'Cần Docker nặng RAM trên máy cấu hình thấp.' : 'Cần cài môi trường cơ bản hoặc dùng 1-Click Cloud Sandbox để đỡ cấu hình tay.'));

        var scaleUp =
          '- Ngắn hạn (0 đồng): Tận dụng ý tưởng/luồng xử lý gắn vào hệ thống HTML + GAS/Sheets hoặc PWA dạy học EMI/CLIL.\n' +
          '- Trung hạn (100–1.000 người dùng): Nếu giấy phép ' + meta.licenseType + ' cho phép, đóng gói thành Micro-SaaS trên Cloudflare Pages + Supabase/PocketBase Free.';

        var vamFit = evaluateVamAppFit(meta, plat, goal);
        var guide = buildAdoptionGuideAZ(meta, plat, hw, goal);
        var claudeAlt = buildClaudeAlternativeText(meta, plat);
        var installPrompt = buildGeminiProRepoPrompt(meta, plat, hw, goal);

        return {
          RepoFullName: meta.repoFullName,
          RepoUrl: meta.repoUrl,
          Language: meta.language || 'Unknown',
          Stars: stars,
          Forks: Number(meta.forks || 0),
          LastCommitDate: meta.lastCommitDate || '',
          HealthStatus: meta.healthStatus || 'YELLOW',
          LicenseType: meta.licenseType || 'NO_LICENSE',
          MmoCommercialOk: meta.mmoCommercialOk || 'CHECK_MANUALLY',
          HardwareNeed: hw,
          UserGoalContext: goal || 'Phân tích tổng thể (VAM Studio + AI Agent + MMO EMI/CLIL + Gemini Pro)',
          FitScore: score,
          CanDoSummary: canDo,
          CannotDoAndRisks: cannotDo,
          ScaleUpPotential: scaleUp,
          AppIntegrationFit: vamFit,
          VibeCoderAdoptionGuide: guide,
          ClaudeAlternativeGuide: claudeAlt,
          PlatformStackJson: JSON.stringify(plat.items),
          AiInstallPrompt: installPrompt,
          ReadmePreview: meta.readmePreview || '',
          RootFilesJson: JSON.stringify(meta.rootFiles || []),
          IsStarred: false,
          AnalyzedAt: MOD_01_CORE_UTILS.nowIso()
        };
      }

      /* Goi GitHub REST API truc tiep tu trinh duyet + fallback Code.gs */
      function fetchRepoMetaSmart(repoFullName) {
        var cfg = MOD_03_AI_ADAPTER.loadConfigFromStorage ? MOD_03_AI_ADAPTER.loadConfigFromStorage() : {};
        var token = (cfg.githubToken || '').trim();
        var headers = { 'Accept': 'application/vnd.github+json' };
        if (token) headers['Authorization'] = 'Bearer ' + token;

        var baseUrl = 'https://api.github.com/repos/' + repoFullName;

        return fetch(baseUrl, { headers: headers }).then(function (resp) {
          if (!resp.ok) throw new Error('BROWSER_GH_HTTP_' + resp.status);
          return resp.json().then(function (meta) {
            var pushedAt = meta.pushed_at || meta.updated_at || '';
            var daysSince = pushedAt ? Math.floor((Date.now() - new Date(pushedAt).getTime()) / 86400000) : 9999;
            var health = (meta.archived || daysSince > 365) ? 'RED' : (daysSince > 120 ? 'YELLOW' : 'GREEN');
            var spdx = (meta.license && meta.license.spdx_id) ? String(meta.license.spdx_id) : 'NO_LICENSE';

            var pReadme = fetch(baseUrl + '/readme', { headers: headers })
              .then(function (r) { return r.ok ? r.json() : null; })
              .then(function (j) {
                if (!j || !j.content) return '';
                try {
                  var bin = window.atob(String(j.content).replace(/\s+/g, ''));
                  var bytes = new Uint8Array(bin.length);
                  for (var bi = 0; bi < bin.length; bi++) bytes[bi] = bin.charCodeAt(bi);
                  return new TextDecoder('utf-8').decode(bytes).substring(0, 12000);
                } catch (e) { return ''; }
              }).catch(function () { return ''; });

            var pTree = fetch(baseUrl + '/contents', { headers: headers })
              .then(function (r) { return r.ok ? r.json() : []; })
              .then(function (arr) {
                if (!Array.isArray(arr)) return [];
                return arr.slice(0, 35).map(function (x) { return x.name + (x.type === 'dir' ? '/' : ''); });
              }).catch(function () { return []; });

            return Promise.all([pReadme, pTree]).then(function (extra) {
              return {
                ok: true,
                repoFullName: repoFullName,
                repoUrl: 'https://github.com/' + repoFullName,
                name: meta.name || repoFullName,
                description: meta.description || '',
                language: meta.language || 'Unknown',
                topics: Array.isArray(meta.topics) ? meta.topics : [],
                stars: Number(meta.stargazers_count || 0),
                forks: Number(meta.forks_count || 0),
                archived: Boolean(meta.archived),
                lastCommitDate: pushedAt,
                daysSinceCommit: daysSince,
                healthStatus: health,
                licenseType: spdx,
                mmoCommercialOk: evaluateLicenseMmo(spdx),
                readmePreview: extra[0],
                rootFiles: extra[1]
              };
            });
          });
        }).catch(function () {
          return MOD_02_STORAGE_ADAPTER.callGasBackend({
            action: 'fetchGithubRepoMeta',
            repoUrl: 'https://github.com/' + repoFullName,
            githubToken: token
          }).then(function (res) {
            if (res && res.ok && res.repos && res.repos[0] && res.repos[0].ok) return res.repos[0];
            var errMsg = (res && res.repos && res.repos[0] && res.repos[0].error) || (res && res.error) || 'Không lấy được metadata từ GitHub.';
            throw new Error(errMsg);
          });
        });
      }

      /* AI Deep Analyze (Tang SMART — doi chieu truc tiep DxDiag + VAM Studio + Gemini Pro + thay the Claude) */
      function enrichRepoWithAI(repoRecord) {
        var snap = MOD_03_AI_ADAPTER.getPoolSnapshot ? MOD_03_AI_ADAPTER.getPoolSnapshot() : [];
        var cfg = MOD_03_AI_ADAPTER.loadConfigFromStorage ? MOD_03_AI_ADAPTER.loadConfigFromStorage() : {};
        var hasAi = (cfg.provider === 'openai_compat' && cfg.openaiBaseUrl && cfg.openaiModel) || snap.length > 0;
        if (!hasAi) return Promise.resolve(repoRecord);

        var dx = state.dxdiag || loadSavedDxDiag();
        var hwLine = dx ? dx.summaryLine : 'Laptop Windows cấu hình vừa/cũ (Core i3, 4-8GB RAM, không GPU rời)';

        var prompt = [
          'Bạn là Senior System Architect đánh giá GitHub Repo cho Vibe Coder không biết code (CHỈ dùng duy nhất GEMINI PRO, ưu tiên hạ tầng 0 đồng, đang vận hành Web App VAM_STUDIO_V1 và ngách MMO #1 EdTech EMI/CLIL).',
          'THÔNG TIN REPO:',
          '- Tên: ' + repoRecord.RepoFullName + ' | Stars: ' + repoRecord.Stars + ' | License: ' + repoRecord.LicenseType + ' | Health: ' + repoRecord.HealthStatus,
          '- Thư mục gốc: ' + (repoRecord.RootFilesJson || '[]'),
          '- Cấu hình máy thật của người dùng (DxDiag): ' + hwLine,
          '- Nhu cầu: ' + (repoRecord.UserGoalContext || 'Tổng thể Vibe Coder + VAM Studio + MMO EMI/CLIL'),
          '- Trích README:\n' + String(repoRecord.ReadmePreview || repoRecord.CanDoSummary || '').substring(0, 6000),
          '\nHãy trả về ĐÚNG 1 đối tượng JSON (không bọc markdown ```json):',
          '{"fitScore":0-100,"hardwareNeed":"Đánh giá chính xác chạy nổi trên cấu hình máy DxDiag trên không","canDo":"3-4 gạch đầu dòng công năng & ưu điểm nổi bật","cannotDoAndRisks":"3 gạch đầu dòng nhược điểm, phần mềm nặng cần cài, rủi ro bản quyền","scaleUp":"Hữu ích hiện tại (0đ) và Scale-up sau này","appIntegrationFit":"Đánh giá cụ thể có áp dụng nâng cấp được cho hệ thống App VAM_STUDIO_V1 hiện tại & EMI/CLIL như thế nào","adoptionGuide":"Hướng dẫn cầm tay chỉ việc Bước 1 -> Bước 2 -> Bước 3 cho Low-Tech (ghi rõ cần cài phần mềm gì)","claudeAlternative":"Nếu Repo có dùng Claude/Claude Code thì ghi rõ cách làm THAY THẾ tương đương 100% bằng Gemini Pro; nếu không dùng Claude thì để chuỗi rỗng","aiInstallPrompt":"1 câu Lệnh Mồi hoàn chỉnh A-Z để người dùng dán thẳng vào GEMINI PRO (gemini.google.com) nhờ triển khai/rút gọn hộ"}'
        ].join('\n');

        return MOD_03_AI_ADAPTER.callAI({
          tier: 'SMART',
          jsonMode: true,
          maxTokens: 2400,
          prompt: prompt
        }).then(function (aiRes) {
          var raw = String(aiRes.text || '').trim();
          var jsonMatch = raw.match(/\{[\s\S]*\}/);
          if (!jsonMatch) return repoRecord;
          var parsed = JSON.parse(jsonMatch[0]);
          if (typeof parsed.fitScore === 'number') repoRecord.FitScore = Math.max(1, Math.min(100, Math.round(parsed.fitScore)));
          if (parsed.hardwareNeed) repoRecord.HardwareNeed = String(parsed.hardwareNeed);
          if (parsed.canDo) repoRecord.CanDoSummary = String(parsed.canDo);
          if (parsed.cannotDoAndRisks) repoRecord.CannotDoAndRisks = String(parsed.cannotDoAndRisks);
          if (parsed.scaleUp) repoRecord.ScaleUpPotential = String(parsed.scaleUp);
          if (parsed.appIntegrationFit) repoRecord.AppIntegrationFit = String(parsed.appIntegrationFit);
          if (parsed.adoptionGuide) repoRecord.VibeCoderAdoptionGuide = String(parsed.adoptionGuide);
          if (parsed.claudeAlternative) repoRecord.ClaudeAlternativeGuide = String(parsed.claudeAlternative);
          var aiTipNote = parsed.aiInstallPrompt ? String(parsed.aiInstallPrompt).substring(0, 350) : '';
          repoRecord.AiInstallPrompt = buildGeminiProRepoPrompt(repoRecord, detectRepoPlatforms(repoRecord), repoRecord.HardwareNeed, repoRecord.UserGoalContext, aiTipNote);
          repoRecord.AnalyzedAt = MOD_01_CORE_UTILS.nowIso();
          return repoRecord;
        }).catch(function () {
          return repoRecord;
        });
      }

      /* Quet 1 hoac hang loat 15 Repo — TU DONG BAT BANG SO SANH NEU NHAP >= 2 REPO! */
      function runBatchAnalyze() {
        if (state.isScanning) return;
        var rawLines = (document.getElementById('repoBatchInput').value || '').split(/\r?\n/);
        var userGoal = (document.getElementById('repoGoalInput').value || '').trim();
        var targets = [];

        for (var i = 0; i < rawLines.length; i++) {
          var fn = parseGithubFullName(rawLines[i]);
          if (fn && targets.indexOf(fn) === -1) targets.push(fn);
        }
        if (targets.length === 0) {
          return MOD_01_CORE_UTILS.AppToast.show('Vui lòng dán ít nhất 1 link GitHub hợp lệ (hoặc bấm "Load Sample").', 'warn');
        }
        if (targets.length > 15) targets = targets.slice(0, 15);

        state.isScanning = true;
        state.cancelRequested = false;
        var btnRun = document.getElementById('btnRepoAnalyzeBatch');
        var btnCan = document.getElementById('btnRepoCancel');
        var stEl = document.getElementById('repoScanStatus');
        btnRun.disabled = true;
        btnCan.style.display = 'inline-flex';

        var existingMap = {};
        state.allRepos.forEach(function (r) { existingMap[String(r.RepoFullName || '').toLowerCase()] = r; });

        var idx = 0;
        var okCount = 0;
        var errCount = 0;
        var scannedUuids = [];

        function nextRepo() {
          if (state.cancelRequested || idx >= targets.length) {
            state.isScanning = false;
            btnRun.disabled = false;
            btnCan.style.display = 'none';
            stEl.textContent = (state.cancelRequested ? 'Đã hủy. ' : 'Hoàn tất! ') + 'Thành công: ' + okCount + '/' + targets.length + (errCount ? (' | Lỗi: ' + errCount) : '');

            // Neu vua quet >= 2 Repo -> TU DONG dua tat ca len Bang So Sanh Da Repo!
            if (scannedUuids.length >= 2) {
              state.compareIds = {};
              scannedUuids.slice(0, 6).forEach(function (uid) { state.compareIds[uid] = true; });
              state.compareOpen = true;
            }
            reload().then(function () {
              MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
              if (scannedUuids.length >= 2) {
                var cCard = document.getElementById('tab3CompareCard');
                if (cCard && cCard.scrollIntoView) cCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }
            });
            return Promise.resolve();
          }

          var fullName = targets[idx++];
          stEl.textContent = 'Đang mổ Repo ' + idx + '/' + targets.length + ': ' + fullName + '...';

          return fetchRepoMetaSmart(fullName).then(function (meta) {
            var rec = computeHeuristicRepoProfile(meta, userGoal);
            var old = existingMap[fullName];
            rec.RepoUUID = old ? old.RepoUUID : MOD_01_CORE_UTILS.generateUUID();
            rec.IsStarred = old ? Boolean(old.IsStarred) : false;
            rec.IsSavedVault = (old && Boolean(old.IsSavedVault)) || isRepoInSavedVault(fullName);
            rec.VaultTag = (old && old.VaultTag) ? old.VaultTag : '';
            rec.UserNote = (old && old.UserNote) ? old.UserNote : '';
            stEl.textContent = 'Đang phân tích sâu AI + đối chiếu DxDiag (' + idx + '/' + targets.length + '): ' + fullName + '...';
            return enrichRepoWithAI(rec);
          }).then(function (finalRec) {
            return MOD_02_STORAGE_ADAPTER.put('repo_profiles', finalRec).then(function () {
              okCount++;
              state.selectedId = finalRec.RepoUUID;
              scannedUuids.push(finalRec.RepoUUID);
              MOD_01_CORE_UTILS.FlightRecorder.record('ACTION', 'REPO_ANALYZE_OK', finalRec.RepoFullName + ' (Fit=' + finalRec.FitScore + ')');
            });
          }).catch(function (err) {
            errCount++;
            MOD_01_CORE_UTILS.FlightRecorder.record('ERROR', 'REPO_ANALYZE:' + fullName, err);
            MOD_01_CORE_UTILS.AppToast.show('Lỗi mổ ' + fullName + ': ' + err.message, 'warn');
          }).then(nextRepo);
        }

        nextRepo();
      }

      /* === 3. BANG SO SANH DA REPO + AI CHOT KEO #1 === */
      function getSelectedCompareRepos() {
        return state.allRepos.filter(function (r) { return Boolean(state.compareIds[r.RepoUUID]); }).slice(0, 6);
      }

      function renderCompareMatrix() {
        var card = document.getElementById('tab3CompareCard');
        var box = document.getElementById('tab3CompareMatrixContainer');
        var cntLbl = document.getElementById('tab3CompareCountLbl');
        var picked = getSelectedCompareRepos();
        if (cntLbl) cntLbl.textContent = String(picked.length);
        if (!card || !box) return;

        card.style.display = state.compareOpen ? 'block' : 'none';
        if (!state.compareOpen) return;

        if (picked.length < 2) {
          box.innerHTML = '<div class="state-box"><p>Hãy tick vào ô vuông của ít nhất <strong>2 Repo</strong> ở cột trái bên dưới (hoặc bấm nút <strong>Chọn Top 3</strong> ở góc phải) để hiện Bảng So Sánh song song!</p></div>';
          return;
        }

        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        var headCells = picked.map(function (r) {
          var sc = Number(r.FitScore || 0);
          var scCls = sc >= 75 ? 'high' : (sc >= 50 ? 'mid' : 'low');
          return '<th>' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">' +
              '<a href="' + esc(r.RepoUrl) + '" target="_blank" rel="noopener" style="color:var(--primary);text-decoration:none;">' + esc(r.RepoFullName) + '</a>' +
              '<span class="score-pill ' + scCls + '">' + sc + '</span>' +
            '</div>' +
            '<div class="muted" style="font-weight:400;margin-top:2px;">Stars: ' + Number(r.Stars || 0) + ' | ' + esc(r.HealthStatus || 'YELLOW') + '</div>' +
          '</th>';
        }).join('');

        function buildRow(label, fn) {
          return '<tr><td class="metric-col">' + label + '</td>' + picked.map(function (r) { return '<td>' + fn(r) + '</td>'; }).join('') + '</tr>';
        }

        var rowsHtml = [
          buildRow('Nền tảng / Cần cài', function (r) {
            var p = detectRepoPlatforms(r);
            return p.items.map(function (it) {
              return '<span class="plat-badge ' + esc(it.cls) + '">' + esc(it.name) + '</span>';
            }).join('');
          }),
          buildRow('Sức máy (DxDiag)', function (r) {
            return '<div style="font-size:11.5px;">' + esc(r.HardwareNeed || estimateHardwareNeed(r)) + '</div>';
          }),
          buildRow('Độ dễ Low-Tech', function (r) {
            var e = evaluateNonTechEaseStars(r, detectRepoPlatforms(r));
            return '<strong style="color:#d97706;">' + e.starStr + ' (' + e.stars + '/5)</strong><div class="muted" style="font-size:11px;">' + esc(e.note) + '</div>';
          }),
          buildRow('Thay phần mềm trả phí', function (r) {
            var rep = detectPaidSoftwareReplaced(r);
            return '<strong style="color:#047857;">' + esc(rep.primaryPaid) + '</strong><div class="muted" style="font-size:11px;">Tiết kiệm: ' + esc(rep.primarySave) + '</div>';
          }),
          buildRow('Chi phí ẩn / Thẻ', function (r) {
            var hc = detectHiddenCostsAndPaidApis(r);
            return hc.hasHiddenCost
              ? '<span class="badge badge-red">CÓ PHÍ ẨN</span><div style="font-size:11px;color:#991b1b;margin-top:2px;">' + esc(hc.items.join(', ')) + '</div>'
              : '<span class="badge badge-green">0 ĐỒNG OK</span>';
          }),
          buildRow('Bản quyền MMO', function (r) {
            var cls = r.MmoCommercialOk === 'YES_COMMERCIAL_SAFE' ? 'badge-green' : (r.MmoCommercialOk === 'CAUTION_COPYLEFT' ? 'badge-amber' : 'badge-red');
            var txt = r.MmoCommercialOk === 'YES_COMMERCIAL_SAFE' ? 'An toàn MMO' : (r.MmoCommercialOk === 'CAUTION_COPYLEFT' ? 'Cẩn thận Copyleft' : 'Rủi ro bản quyền');
            return '<span class="badge ' + cls + '">' + esc(r.LicenseType || 'NO_LIC') + ' — ' + txt + '</span>';
          }),
          buildRow('Công năng & Ưu điểm', function (r) {
            return '<div style="white-space:pre-wrap;font-size:11.5px;">' + esc(String(r.CanDoSummary || '').substring(0, 280)) + '</div>';
          }),
          buildRow('Nhược điểm & Rủi ro', function (r) {
            return '<div style="white-space:pre-wrap;font-size:11.5px;">' + esc(String(r.CannotDoAndRisks || '').substring(0, 260)) + '</div>';
          }),
          buildRow('Áp dụng App hiện tại', function (r) {
            var fit = r.AppIntegrationFit || evaluateVamAppFit(r, detectRepoPlatforms(r), r.UserGoalContext);
            return '<div style="white-space:pre-wrap;font-size:11.5px;">' + esc(fit.substring(0, 260)) + '</div>';
          }),
          buildRow('1-Click Thực Thi', function (r) {
            var clouds = getBestCloudSandboxLinks(r);
            return '<div style="display:flex;flex-direction:column;gap:4px;">' +
              '<a class="btn btn-primary" href="' + esc(clouds[0].url) + '" target="_blank" rel="noopener" style="text-decoration:none;justify-content:center;padding:4px 7px;font-size:11px;">' + esc(clouds[0].label) + '</a>' +
              '<button type="button" class="btn btn-green" data-cmp-bat="' + esc(r.RepoUUID) + '" style="justify-content:center;padding:4px 7px;font-size:11px;">Tải AUTO_INSTALL.bat</button>' +
            '</div>';
          })
        ].join('');

        box.innerHTML =
          '<div class="t3-compare-wrap">' +
            '<table class="t3-compare-table">' +
              '<thead><tr><th class="metric-col">Tiêu Chí So Sánh</th>' + headCells + '</tr></thead>' +
              '<tbody>' + rowsHtml + '</tbody>' +
            '</table>' +
          '</div>';

        var batBtns = box.querySelectorAll('[data-cmp-bat]');
        for (var b = 0; b < batBtns.length; b++) {
          batBtns[b].onclick = function () {
            var r = state.allRepos.find(function (x) { return x.RepoUUID === this.getAttribute('data-cmp-bat'); }.bind(this));
            if (r) downloadBatForRepo(r);
          };
        }
      }

      function runAiHeadToHeadCompare() {
        var picked = getSelectedCompareRepos();
        if (picked.length < 2) {
          return MOD_01_CORE_UTILS.AppToast.show('Hãy chọn ít nhất 2 Repo để AI so sánh Giống/Khác & Chốt Kèo!', 'warn');
        }
        var outEl = document.getElementById('tab3AiCompareOutput');
        var btn = document.getElementById('btnTab3AiCompare');
        outEl.style.display = 'block';
        outEl.textContent = 'Đang gọi AI (tầng SMART) đối chiếu ' + picked.length + ' Repo theo cấu hình máy DxDiag của bạn...';
        btn.disabled = true;

        var dx = state.dxdiag || loadSavedDxDiag();
        var hwLine = dx ? dx.summaryLine : 'Laptop Windows cấu hình vừa/cũ (Core i3, 4-8GB RAM, không GPU rời)';
        var digest = picked.map(function (r, idx) {
          return (idx + 1) + '. ' + r.RepoFullName + ' (Fit=' + r.FitScore + ', Stars=' + r.Stars + ', License=' + r.LicenseType + ')\n' +
            '- Nền tảng: ' + detectRepoPlatforms(r).items.map(function (x) { return x.name; }).join(', ') + '\n' +
            '- Công năng: ' + String(r.CanDoSummary || '').substring(0, 320) + '\n' +
            '- Rủi ro: ' + String(r.CannotDoAndRisks || '').substring(0, 260);
        }).join('\n\n');

        var prompt = [
          'Bạn là Giám đốc Công nghệ (CTO) so sánh trực tiếp ' + picked.length + ' GitHub Repo sau cho người không biết code (Low-Tech), CHỈ dùng GEMINI PRO, hạ tầng 0 đồng, cấu hình máy thật: ' + hwLine + '.',
          'Mục tiêu: Nâng cấp VAM_STUDIO_V1 (Single-file HTML + GAS/Sheets) hoặc làm MMO EdTech EMI/CLIL.',
          '\nDANH SÁCH REPO:\n' + digest,
          '\nHãy trả lời tiếng Việt thuần sạch, rõ ràng, không dùng dấu ** trang trí thừa, gồm đúng 4 mục:',
          '1. ĐIỂM GIỐNG NHAU CỐT LÕI giữa các Repo này.',
          '2. ĐIỂM KHÁC NHAU QUAN TRỌNG (Công năng, độ nặng máy, phần mềm cần cài, bản quyền MMO).',
          '3. CHỐT KÈO SỐ #1: Với máy tính trên & trình độ Low-Tech, NÊN CHỌN Repo nào trước và NÊN BỎ Repo nào? Vì sao?',
          '4. BƯỚC HÀNH ĐỘNG NGAY HÔM NAY (10 phút) với duy nhất Gemini Pro.'
        ].join('\n');

        MOD_03_AI_ADAPTER.callAI({ tier: 'SMART', maxTokens: 2000, prompt: prompt }).then(function (res) {
          btn.disabled = false;
          outEl.textContent = '=== AI SO SÁNH GIỐNG/KHÁC & CHỐT KÈO (' + res.model + ' | ' + res.elapsedMs + 'ms) ===\n\n' + res.text;
          MOD_01_CORE_UTILS.AppToast.show('AI đã so sánh & chốt kèo #1 xong!', 'ok');
        }).catch(function (err) {
          btn.disabled = false;
          outEl.textContent = 'Lỗi AI so sánh: ' + err.message;
          MOD_01_CORE_UTILS.AppToast.show('Lỗi AI: ' + err.message, 'err');
        });
      }

      function executeBatDownloadConfirmed(repoRecord) {
        var bat = generateAutoInstallBat(repoRecord);
        triggerBatFileDownload(bat, 'Đã tải ' + bat.fileName + '! Nhấp đúp chuột 1 cái trên Windows để tự tải & chạy (đã gắn nhãn ĐÃ CÀI MÁY).');
        markRepoInstalledOnPc(repoRecord.RepoFullName, true);
        MOD_01_CORE_UTILS.FlightRecorder.record('ACTION', 'REPO_DL_BAT', bat.fileName);
        render();
      }

      function downloadBatForRepo(repoRecord) {
        var saf = evaluateRepoSafetyCheck(repoRecord);
        if (!saf.safe) {
          MOD_01_CORE_UTILS.AppModal.confirm(
            'Kiểm Tra An Toàn Trước Khi Tải .BAT — ' + repoRecord.RepoFullName,
            'CẢNH BÁO AN TOÀN WINDOWS:\n- ' + saf.reasons.join('\n- ') + '\n\nKhuyên bạn nên chạy thử trên GitHub Codespaces / Google Colab trước. Bạn vẫn muốn tải file AUTO_INSTALL.bat về máy?',
            function () { executeBatDownloadConfirmed(repoRecord); }
          );
          return;
        }
        executeBatDownloadConfirmed(repoRecord);
      }

      function sendRepoToMmo(repo) {
        MOD_02_STORAGE_ADAPTER.put('mmo_and_assets', {
          RecordUUID: MOD_01_CORE_UTILS.generateUUID(),
          RecordType: 'MMO_SEED_REPO',
          NicheTag: '8A_EDTECH_EMI_CLIL',
          Title: 'Repo Công Cụ MMO: ' + repo.RepoFullName + ' (Fit ' + repo.FitScore + ')',
          Stage4_RepoAndDeploy0Dong: repo.RepoUrl + ' | License: ' + repo.LicenseType + '\n' + repo.HardwareNeed + '\n\n' + repo.ScaleUpPotential,
          RawAssetContent: repo.AiInstallPrompt || '',
          CompletionPercent: 10
        }).then(function () {
          MOD_01_CORE_UTILS.AppToast.show('Đã gửi Repo "' + repo.RepoFullName + '" sang Xưởng MMO (Tab 5)!', 'ok');
          MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
        });
      }

      function updateTab3StepLights() {
        var s1 = document.getElementById('t3StepPill1');
        var s2 = document.getElementById('t3StepPill2');
        var s3 = document.getElementById('t3StepPill3');
        if (!s1 || !s2 || !s3) return;
        [s1, s2, s3].forEach(function (el) { el.classList.remove('active', 'done'); });
        if (!state.dxdiag && state.allRepos.length === 0) {
          s1.classList.add('active');
        } else if (state.allRepos.length === 0) {
          s1.classList.add('done');
          s2.classList.add('active');
        } else {
          if (state.dxdiag) s1.classList.add('done');
          s2.classList.add('done');
          s3.classList.add('active');
        }
      }

      function reload() {
        loadSavedDxDiag();
        loadSavedVault();
        loadInstalledLocalMap();
        renderDxDiagBanner();
        return MOD_02_STORAGE_ADAPTER.getAll('repo_profiles', false).then(function (rows) {
          rows.sort(function (a, b) {
            if (Boolean(b.IsStarred) !== Boolean(a.IsStarred)) return b.IsStarred ? 1 : -1;
            return Number(b.FitScore || 0) - Number(a.FitScore || 0);
          });
          state.allRepos = rows;
          render();
        });
      }

      function setSearch(q) {
        state.searchQuery = String(q || '').trim().toLowerCase();
        state.page = 1;
        render();
      }

      function render() {
        var listEl = document.getElementById('tab3ListContainer');
        var detailEl = document.getElementById('tab3DetailContainer');
        var badge = document.getElementById('tab3CountBadge');
        var pageInfo = document.getElementById('tab3PageInfo');
        if (!listEl || !detailEl) return;

        updateTab3StepLights();
        renderSavedVaultPanel();
        renderPendingInboxStrip();
        renderRecentReposBar();
        renderCompareMatrix();

        // Update KPI counters
        var setTxt = function (id, val) { var el = document.getElementById(id); if (el) el.textContent = String(val); };
        setTxt('tab3StatMmoSafe', state.allRepos.filter(function (x) { return x.MmoCommercialOk === 'YES_COMMERCIAL_SAFE'; }).length);
        setTxt('tab3StatLight', state.allRepos.filter(function (x) { return /^(RẤT NHẸ|NHẸ)/.test(String(x.HardwareNeed || '')); }).length);
        setTxt('tab3StatStar', state.allRepos.filter(function (x) { return Boolean(x.IsStarred); }).length);
        setTxt('tab3StatInstalled', state.allRepos.filter(function (x) { return isRepoInstalledOnPc(x.RepoFullName); }).length);

        state.filteredRepos = state.allRepos.filter(function (r) {
          if (state.filterMode === 'SAVED_VAULT' && !(r.IsSavedVault || isRepoInSavedVault(r.RepoFullName))) return false;
          if (state.filterMode === 'INSTALLED_PC' && !isRepoInstalledOnPc(r.RepoFullName)) return false;
          if (state.filterMode === 'STARRED' && !r.IsStarred) return false;
          if (state.filterMode === 'MMO_SAFE' && r.MmoCommercialOk !== 'YES_COMMERCIAL_SAFE') return false;
          if (state.filterMode === 'HEALTH_GREEN' && r.HealthStatus !== 'GREEN') return false;
          if (state.filterMode === 'HW_LIGHT' && !/^(RẤT NHẸ|NHẸ)/.test(String(r.HardwareNeed || ''))) return false;
          if (state.multiFilters.mmoSafe && r.MmoCommercialOk !== 'YES_COMMERCIAL_SAFE') return false;
          if (state.multiFilters.lightHw && !/^(RẤT NHẸ|NHẸ)/.test(String(r.HardwareNeed || ''))) return false;
          if (state.multiFilters.hasWebUi) {
            var mp = detectRepoPlatforms(r);
            var mn = classifyRepoNature(r, mp);
            if (mn.code !== 'WEB_APP' && mn.code !== 'LOCAL_WEB_APP') return false;
          }
          if (state.multiFilters.noHiddenCost && detectHiddenCostsAndPaidApis(r).hasHiddenCost) return false;
          if (state.multiFilters.savedOnly && !(r.IsSavedVault || isRepoInSavedVault(r.RepoFullName))) return false;
          if (state.multiFilters.installedOnly && !isRepoInstalledOnPc(r.RepoFullName)) return false;
          if (state.searchQuery) {
            var hay = (String(r.RepoFullName || '') + ' ' + String(r.CanDoSummary || '') + ' ' + String(r.UserGoalContext || '') + ' ' + String(r.AppIntegrationFit || '')).toLowerCase();
            if (hay.indexOf(state.searchQuery) === -1) return false;
          }
          return true;
        });

        if (badge) badge.textContent = state.filteredRepos.length + ' Repo';
        var totalPages = Math.max(1, Math.ceil(state.filteredRepos.length / MOD_00_CONFIG.PAGE_SIZE));
        if (state.page > totalPages) state.page = totalPages;
        if (pageInfo) pageInfo.textContent = 'Trang ' + state.page + '/' + totalPages;
        document.getElementById('btnTab3Prev').disabled = (state.page <= 1);
        document.getElementById('btnTab3Next').disabled = (state.page >= totalPages);

        if (state.filteredRepos.length === 0) {
          listEl.innerHTML = '<div class="state-box"><p>Chưa có Repo nào trong bảng xếp hạng.</p></div>';
          detailEl.innerHTML =
            '<div class="state-box">' +
            '<h4>Phòng Mổ GitHub Repo Pro đã sẵn sàng</h4>' +
            '<p>Dán 1 hoặc nhiều link GitHub vào ô phía trên (hoặc bấm <strong>Load Sample (3 Repo Mẫu)</strong>) -> bấm <strong>Analyze Repos (Mổ Xẻ Ngay)</strong> để xem phân tích DxDiag, Bảng So Sánh &amp; 1-Click Thực Thi.</p>' +
            '</div>';
          return;
        }

        var start = (state.page - 1) * MOD_00_CONFIG.PAGE_SIZE;
        var pageItems = state.filteredRepos.slice(start, start + MOD_00_CONFIG.PAGE_SIZE);
        if (!state.selectedId || !state.filteredRepos.some(function (x) { return x.RepoUUID === state.selectedId; })) {
          state.selectedId = pageItems[0].RepoUUID;
        }

        var listHtml = '';
        for (var i = 0; i < pageItems.length; i++) {
          var r = pageItems[i];
          var cls = r.RepoUUID === state.selectedId ? 'list-item selected' : 'list-item';
          var sc = Number(r.FitScore || 0);
          var scCls = sc >= 75 ? 'high' : (sc >= 50 ? 'mid' : 'low');
          var licBadge = r.MmoCommercialOk === 'YES_COMMERCIAL_SAFE' ? 'badge-green' : (r.MmoCommercialOk === 'CAUTION_COPYLEFT' ? 'badge-amber' : 'badge-red');
          var isCmp = Boolean(state.compareIds[r.RepoUUID]);
          var plats = detectRepoPlatforms(r).items.slice(0, 2);

          listHtml +=
            '<div class="' + cls + '" data-repo-id="' + MOD_01_CORE_UTILS.escapeHtmlSafe(r.RepoUUID) + '">' +
              '<div class="list-item-row">' +
                '<input type="checkbox" class="tab3-cmp-chk" data-cmp-id="' + MOD_01_CORE_UTILS.escapeHtmlSafe(r.RepoUUID) + '"' + (isCmp ? ' checked' : '') + ' title="Tick để đưa vào Bảng So Sánh Đa Repo" style="margin-top:3px;">' +
                '<div style="flex:1;min-width:0;">' +
                  '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">' +
                    '<div style="font-weight:700;font-size:13px;word-break:break-word;">' +
                      ((r.IsSavedVault || isRepoInSavedVault(r.RepoFullName)) ? '<span class="badge badge-green" style="font-size:9px;padding:1px 4px;margin-right:3px;">ĐÃ LƯU</span>' : '') + (isRepoInstalledOnPc(r.RepoFullName) ? '<span class="t3-installed-pill">ĐÃ CÀI MÁY</span>' : '') + (r.IsStarred ? '[*] ' : '') +
                      '<span class="health-dot health-' + MOD_01_CORE_UTILS.escapeHtmlSafe(r.HealthStatus || 'YELLOW') + '"></span>' +
                      MOD_01_CORE_UTILS.escapeHtmlSafe(r.RepoFullName) +
                    '</div>' +
                    '<span class="score-pill ' + scCls + '">' + sc + '</span>' +
                  '</div>' +
                  '<div class="muted" style="margin-top:4px;">' +
                    '<span style="color:#d97706;font-weight:700;">' + evaluateNonTechEaseStars(r, detectRepoPlatforms(r)).starStr + '</span> | ' +
                    (r.RealUsageStatus && r.RealUsageStatus !== 'UNTRIED' && REAL_USAGE_META[r.RealUsageStatus] ? '<span class="badge ' + REAL_USAGE_META[r.RealUsageStatus].cls + '">' + REAL_USAGE_META[r.RealUsageStatus].label + '</span> ' : '') +
                    'Stars: ' + Number(r.Stars || 0) + ' | ' +
                    '<span class="badge ' + licBadge + '">' + MOD_01_CORE_UTILS.escapeHtmlSafe(r.LicenseType || 'NO_LIC') + '</span> ' +
                    plats.map(function (p) { return '<span class="badge">' + MOD_01_CORE_UTILS.escapeHtmlSafe(p.name.split(' ')[0]) + '</span>'; }).join(' ') +
                  '</div>' +
                '</div>' +
              '</div>' +
            '</div>';
        }
        listEl.innerHTML = listHtml;

        var chks = listEl.querySelectorAll('.tab3-cmp-chk');
        for (var c = 0; c < chks.length; c++) {
          chks[c].onclick = function (ev) {
            ev.stopPropagation();
            var id = this.getAttribute('data-cmp-id');
            if (this.checked) state.compareIds[id] = true;
            else delete state.compareIds[id];
            if (Object.keys(state.compareIds).length >= 2) state.compareOpen = true;
            renderCompareMatrix();
          };
        }

        var rowsDom = listEl.querySelectorAll('.list-item');
        for (var j = 0; j < rowsDom.length; j++) {
          rowsDom[j].onclick = function () {
            state.selectedId = this.getAttribute('data-repo-id');
            pushRecentRepo(state.selectedId);
            render();
          };
        }

        /* === RENDER HO SO CHI TIET REPO PRO === */
        var active = state.filteredRepos.find(function (x) { return x.RepoUUID === state.selectedId; });
        if (!active) return;

        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        var plat = detectRepoPlatforms(active);
        var clouds = getBestCloudSandboxLinks(active);
        var hwText = active.HardwareNeed || estimateHardwareNeed(active);
        var vamFitText = active.AppIntegrationFit || evaluateVamAppFit(active, plat, active.UserGoalContext);
        var claudeAltText = active.ClaudeAlternativeGuide || buildClaudeAlternativeText(active, plat);
        var geminiPromptText = (active.AiInstallPrompt && active.AiInstallPrompt.indexOf('https://github.com/') !== -1)
          ? active.AiInstallPrompt
          : buildGeminiProRepoPrompt(active, plat, hwText, active.UserGoalContext, active.AiInstallPrompt ? String(active.AiInstallPrompt).substring(0, 300) : '');

        var mmoLicText = active.MmoCommercialOk === 'YES_COMMERCIAL_SAFE'
          ? 'AN TOÀN THƯƠNG MẠI MMO (' + active.LicenseType + ')'
          : (active.MmoCommercialOk === 'CAUTION_COPYLEFT' ? 'CẨN THẬN COPYLEFT (' + active.LicenseType + ')' : 'RỦI RO BẢN QUYỀN (' + active.LicenseType + ')');
        var mmoLicCls = active.MmoCommercialOk === 'YES_COMMERCIAL_SAFE' ? 'badge-green' : (active.MmoCommercialOk === 'CAUTION_COPYLEFT' ? 'badge-amber' : 'badge-red');
        var healthCls = active.HealthStatus === 'GREEN' ? 'badge-green' : (active.HealthStatus === 'YELLOW' ? 'badge-amber' : 'badge-red');

        var platBadgesHtml = plat.items.map(function (it) {
          return '<span class="plat-badge ' + esc(it.cls) + '" title="' + esc(it.note) + '">' +
            esc(it.name) + ' <span style="font-weight:400;opacity:0.85;">(' + esc(it.kind) + ')</span></span>';
        }).join('');

        var cloudBtnsHtml = clouds.slice(0, 2).map(function (cl) {
          return '<a class="' + cl.cls + '" href="' + esc(cl.url) + '" target="_blank" rel="noopener" style="text-decoration:none;justify-content:center;width:100%;font-size:12px;">' + esc(cl.label) + '</a>';
        }).join('');

        var natureObj = classifyRepoNature(active, plat);
        var verdict = buildQuickVerdict(active, plat, natureObj);
        var isInstalledPc = isRepoInstalledOnPc(active.RepoFullName);
        var rec1 = getSmartRecommended1Click(active, plat);
        var tab = state.activeDetailTab || 'overview';

        var easeInfo = evaluateNonTechEaseStars(active, plat);
        var meterInfo = estimateDiskAndRamUsage(active, plat);
        var hiddenCost = detectHiddenCostsAndPaidApis(active);
        var paidRep = detectPaidSoftwareReplaced(active);
        var safetyInfo = evaluateRepoSafetyCheck(active);
        var codespacesCmd = buildCodespacesOneLiner(active, plat);
        var curUsage = active.RealUsageStatus || 'UNTRIED';
        var errLogs = getRepoErrorLogs(active);
        var pcEnv = state.pcEnv || loadSavedPcEnv();

        // Doi chieu moi truong PC that xem thieu cong cu gi cho Repo nay
        var envCheckLine = '';
        if (pcEnv) {
          var missTools = [];
          if (plat.hasNode && !pcEnv.node) missTools.push('Node.js');
          if (plat.hasPython && !pcEnv.python) missTools.push('Python');
          if (plat.needsDocker && !pcEnv.docker) missTools.push('Docker');
          envCheckLine = missTools.length === 0
            ? '<span class="t3-env-pill-ok">✓ Máy bạn ĐÃ CÀI SẴN đủ công cụ chạy Repo này!</span>'
            : '<span class="t3-env-pill-miss">Máy bạn cần cài thêm: ' + esc(missTools.join(', ')) + ' (file .BAT sẽ tự mở link tải)</span>';
        }

        var subPaneHtml = '';
        if (tab === 'overview') {
          subPaneHtml =
            /* BANG DOI CHIEU THAY THE PHAN MEM TRA PHI (MUST HAVE!) */
            '<div class="t3-paid-replace-box">' +
              '<div style="font-weight:800;color:#065f46;margin-bottom:3px;">THAY THẾ MIỄN PHÍ PHẦN MỀM TRẢ PHÍ: ' + esc(paidRep.primaryPaid) + ' <span class="badge badge-green">Tiết kiệm ' + esc(paidRep.primarySave) + '</span></div>' +
              '<div style="color:#047857;">' + esc(paidRep.primaryWhy) + '</div>' +
            '</div>' +

            /* CANH BAO CHI PHI AN / DOI THE TIN DUNG */
            (hiddenCost.hasHiddenCost
              ? '<div class="t3-hidden-cost-box"><strong>CẢNH BÁO CHI PHÍ ẨN / API TRẢ PHÍ:</strong> ' + esc(hiddenCost.summary) + '</div>'
              : '') +

            /* THANH DO UOC LUONG O CUNG & RAM + NEN TANG */
            '<div class="section-block">' +
              '<div class="section-label">1. Độ Dễ, Nền Tảng Cần Cài &amp; Ước Lượng Ổ Cứng / RAM Trên Máy Bạn</div>' +
              '<div style="margin-bottom:6px;">' + platBadgesHtml + ' ' + envCheckLine + '</div>' +
              '<div style="font-size:12.5px;"><strong>Độ dễ Non-Tech:</strong> <span style="color:#d97706;font-weight:800;">' + easeInfo.starStr + ' (' + easeInfo.stars + '/5)</span> — ' + esc(easeInfo.note) + '</div>' +
              '<div class="t3-meter-grid">' +
                '<div class="t3-meter-box">' +
                  '<div><strong>Ổ cứng dự kiến:</strong> ' + esc(meterInfo.diskLabel) + '</div>' +
                  '<div class="t3-meter-track"><div class="t3-meter-fill" style="width:' + meterInfo.diskPct + '%;background:' + meterInfo.diskColor + ';"></div></div>' +
                '</div>' +
                '<div class="t3-meter-box">' +
                  '<div><strong>RAM dự kiến:</strong> ' + esc(meterInfo.ramLabel) + ' (' + meterInfo.ramPct + '% máy ' + meterInfo.pcRamGb + 'GB)</div>' +
                  '<div class="t3-meter-track"><div class="t3-meter-fill" style="width:' + meterInfo.ramPct + '%;background:' + meterInfo.ramColor + ';"></div></div>' +
                '</div>' +
              '</div>' +
              '<div style="font-size:12.5px;margin-top:6px;"><strong>Chạy trên máy bạn:</strong> ' + esc(hwText) + '</div>' +
            '</div>' +

            /* SO DO CAY THU MUC GIAI THICH TIENG VIET */
            '<div class="section-block">' +
              '<div class="section-label">2. Sơ Đồ Cây Thư Mục Giải Thích Bằng Tiếng Việt (Nhìn Biết Ngay File Nào Làm Gì)</div>' +
              renderVietnameseFolderTreeHtml(active.RootFilesJson) +
            '</div>' +

            '<div class="section-block">' +
              '<div class="section-label">3. Áp Dụng Vào Chính Hệ Thống App Hiện Tại (VAM Studio &amp; EMI/CLIL)</div>' +
              '<div class="vam-fit-box" style="white-space:pre-wrap;">' + esc(vamFitText) + '</div>' +
            '</div>' +
            '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;margin-bottom:12px;">' +
              '<div class="t1-step-card green" style="margin:0;">' +
                '<div class="section-label">Công Năng &amp; Ưu Điểm</div>' +
                '<div style="white-space:pre-wrap;font-size:12.5px;">' + esc(active.CanDoSummary || '') + '</div>' +
              '</div>' +
              '<div class="t1-step-card" style="margin:0;border-left-color:var(--red);">' +
                '<div class="section-label">Nhược Điểm &amp; Rủi Ro</div>' +
                '<div style="white-space:pre-wrap;font-size:12.5px;">' + esc(active.CannotDoAndRisks || '') + '</div>' +
              '</div>' +
            '</div>' +
            '<div class="section-block">' +
              '<div class="section-label">4. Hữu Ích Hiện Tại (0đ) &amp; Khả Năng Scale-Up</div>' +
              '<div style="white-space:pre-wrap;font-size:12.5px;">' + esc(active.ScaleUpPotential || '') + '</div>' +
            '</div>';
        } else if (tab === 'run') {
          subPaneHtml =
            '<div class="section-block">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">' +
                '<div class="section-label" style="margin:0;">Chọn 1 Trong 3 Cách Chạy Thử (Cổng dự kiến: localhost:' + detectRepoDefaultPort(active) + ')</div>' +
                '<div style="display:flex;gap:5px;align-items:center;">' +
                  '<span class="' + (safetyInfo.safe ? 't3-safety-ok' : 't3-safety-warn') + '">' + esc(safetyInfo.badgeText) + '</span>' +
                  '<button type="button" class="btn" id="btnToggleExecGuideAZ" style="padding:3px 9px;font-size:11px;">Khi Nào Chọn 1 / 2 / 3?</button>' +
                '</div>' +
              '</div>' +
              '<div style="font-size:12px;color:#065f46;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:6px;padding:7px 10px;margin-bottom:8px;"><strong>Gợi ý cho máy của bạn:</strong> ' + esc(rec1.reason) + '</div>' +
              '<div id="repoExecGuideAZBox" class="t3-az-guide-box">' +
                '<strong>1. Cách 1 (Chạy Trên Mây — 0 Cài Đặt):</strong> Bấm mở Codespaces/Colab, rồi copy đúng 1 dòng Lệnh Codespaces 1-Click bên dưới dán vào khung Terminal là chạy!<br>' +
                '<strong>2. Cách 2 (File .BAT Windows):</strong> Lần đầu chạy <code>AUTO_INSTALL.bat</code>; từ lần 2 trở đi chạy <code>MO_NHANH_...bat</code> mở App trong 3 giây; không hợp thì bấm <code>Gỡ Sạch Khỏi Máy (.BAT)</code>!<br>' +
                '<strong>3. Cách 3 (Gemini Pro A–Z):</strong> Dễ nhất cho Low-Tech — bấm 1 nút là Copy Lệnh + mở Gemini Pro.' +
              '</div>' +
              '<div class="exec-1click-grid">' +
                '<div class="exec-card cloud' + (rec1.bestKey === 'cloud' ? ' recommended' : '') + '">' +
                  '<div>' +
                    (rec1.bestKey === 'cloud' ? '<span class="rec-ribbon">★ KHUYÊN DÙNG</span>' : '') +
                    '<div class="action-card-title">Cách 1: Chạy Trên Mây (0 Cài Đặt)</div>' +
                    '<div class="action-card-meta">Chạy thử ngay trên trình duyệt / Cloud PC miễn phí, không tốn ổ cứng laptop.</div>' +
                  '</div>' +
                  '<div style="display:flex;flex-direction:column;gap:5px;">' +
                    cloudBtnsHtml +
                    '<button type="button" class="btn" id="btnCopyCodespacesCmd" style="width:100%;justify-content:center;font-size:11px;">Copy Lệnh 1-Click Codespaces</button>' +
                  '</div>' +
                '</div>' +
                '<div class="exec-card win' + (rec1.bestKey === 'win' ? ' recommended' : '') + '">' +
                  '<div>' +
                    (rec1.bestKey === 'win' ? '<span class="rec-ribbon">★ KHUYÊN DÙNG</span>' : '') +
                    '<div class="action-card-title">Cách 2: Cài, Mở Nhanh &amp; Gỡ (.BAT)</div>' +
                    '<div class="action-card-meta">Lần 1: <code>AUTO_INSTALL</code> | Lần 2+: <code>MO_NHANH</code> (3 giây) | Bỏ: <code>UNINSTALL_CLEAN</code>.</div>' +
                  '</div>' +
                  '<div style="display:flex;flex-direction:column;gap:5px;">' +
                    '<button type="button" class="btn btn-green" id="btnRepoDownloadBat" style="width:100%;justify-content:center;">Lần 1: Tải AUTO_INSTALL.bat</button>' +
                    '<button type="button" class="btn btn-primary" id="btnRepoQuickLaunchBat" style="width:100%;justify-content:center;font-size:11.5px;">Lần 2+: Tải MO_NHANH_APP.bat (3s)</button>' +
                    '<button type="button" class="btn btn-red" id="btnRepoQuickUninstallBat" style="width:100%;justify-content:center;font-size:11.5px;">Gỡ Sạch Khỏi Máy (.BAT)</button>' +
                  '</div>' +
                '</div>' +
                '<div class="exec-card gemini' + (rec1.bestKey === 'gemini' ? ' recommended' : '') + '">' +
                  '<div>' +
                    (rec1.bestKey === 'gemini' ? '<span class="rec-ribbon">★ KHUYÊN DÙNG</span>' : '') +
                    '<div class="action-card-title">Cách 3: Mở Gemini Pro &amp; File .env.MAU</div>' +
                    '<div class="action-card-meta">Copy Lệnh A–Z mở Gemini Pro, tạo file <code>.env.MAU</code> tiếng Việt hoặc tạo dữ liệu mẫu chạy ngay!</div>' +
                  '</div>' +
                  '<div style="display:flex;flex-direction:column;gap:5px;">' +
                    '<button type="button" class="btn btn-primary" id="btnRepoLaunchGemini" style="width:100%;justify-content:center;background:#7c3aed;border-color:#7c3aed;">Copy Lệnh &amp; Mở Gemini Pro</button>' +
                    '<button type="button" class="btn" id="btnRepoEnvGuide" style="width:100%;justify-content:center;font-size:11.5px;">Tạo File .env.MAU Tiếng Việt</button>' +
                  '</div>' +
                '</div>' +
              '</div>' +
              '<div class="code-box" style="margin-top:8px;padding:7px 10px;font-size:11.5px;">' +
                '<strong>Lệnh 1-Click dán vào Terminal GitHub Codespaces:</strong>\n' + esc(codespacesCmd) +
              '</div>' +
            '</div>' +
            (claudeAltText
              ? '<div class="section-block"><div class="section-label">Phương Án Thay Thế Claude Bằng Gemini Pro (100% Tương Đương)</div><div class="claude-alt-box" style="white-space:pre-wrap;">' + esc(claudeAltText) + '</div></div>'
              : '') +
            '<div class="section-block">' +
              '<div class="section-label">Hướng Dẫn Cầm Tay Chỉ Việc (A -&gt; Z)</div>' +
              '<div style="white-space:pre-wrap;font-size:12.5px;">' + esc(active.VibeCoderAdoptionGuide || '') + '</div>' +
            '</div>';
        } else if (tab === 'gemini') {
          subPaneHtml =
            '<div class="section-block">' +
              '<div class="section-label">4 Nút Vũ Khí Gemini Pro Chuyên Sâu Cho Repo Này (0 Đồng)</div>' +
              '<div class="t3-gemini-tools-grid">' +
                '<button type="button" class="btn btn-primary" id="btnRepoGutToHtml" style="justify-content:center;padding:8px;">AI Rút Ruột -> 1 File HTML 0đ</button>' +
                '<button type="button" class="btn btn-green" id="btnRepoConvertGeminiApi" style="justify-content:center;padding:8px;">AI Đổi 100% Sang Gemini API Key</button>' +
                '<button type="button" class="btn" id="btnRepoSampleDataPrompt" style="justify-content:center;padding:8px;background:#eff6ff;border-color:#93c5fd;color:#1d4ed8;">Tạo Lệnh Sinh Kịch Bản / Data Mẫu</button>' +
                '<button type="button" class="btn" id="btnRepoEnvGuide2" style="justify-content:center;padding:8px;">Tạo File .env.MAU Tiếng Việt</button>' +
              '</div>' +
            '</div>' +
            '<div class="section-block">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">' +
                '<div class="section-label" style="margin:0;">Lệnh Mồi Chuẩn A–Z Dán Thẳng Vào GEMINI PRO (gemini.google.com/app)</div>' +
                '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
                  '<button type="button" class="btn btn-primary" id="btnRepoLaunchGemini" style="background:#7c3aed;border-color:#7c3aed;">Copy &amp; Mở Gemini Pro</button>' +
                  '<button type="button" class="btn btn-green" id="btnRepoDeepAi">Deep AI (Mổ Sâu README)</button>' +
                '</div>' +
              '</div>' +
              '<div class="code-box" style="max-height:360px;">' +
                '<button type="button" class="code-copy-btn" id="btnCopyRepoPrompt">Copy 1-Click</button>' +
                esc(geminiPromptText) +
              '</div>' +
            '</div>';
        } else {
          var errLogsHtml = errLogs.length === 0
            ? '<p class="muted" style="margin:4px 0 8px 0;">Chưa ghi nhận lỗi cài đặt nào cho Repo này. Khi gặp lỗi đỏ trên Windows và sửa xong, hãy lưu lại ở đây để lần sau không mất công dò lại!</p>'
            : errLogs.map(function (el, ei) {
                return '<div class="t3-errlog-item">' +
                  '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">' +
                    '<strong style="color:#b91c1c;">Lỗi #' + (ei + 1) + ': ' + esc(el.err || '') + '</strong>' +
                    '<div style="display:flex;gap:4px;">' +
                      '<button type="button" class="btn" data-copy-fix="' + ei + '" style="padding:2px 6px;font-size:10.5px;">Copy Lệnh Sửa</button>' +
                      '<button type="button" class="btn" data-del-fix="' + ei + '" style="padding:2px 6px;font-size:10.5px;color:var(--red);">Xóa</button>' +
                    '</div>' +
                  '</div>' +
                  '<div style="margin-top:4px;white-space:pre-wrap;color:#065f46;"><strong>Cách sửa:</strong> ' + esc(el.fix || '') + '</div>' +
                '</div>';
              }).join('');

          subPaneHtml =
            '<div class="t3-uninstall-card">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">' +
                '<strong style="color:#b91c1c;font-size:13.5px;">Gỡ Cài Đặt Triệt Để Khỏi Máy Windows &amp; Xóa Khỏi App</strong>' +
                '<span class="badge ' + (isInstalledPc ? 'badge-amber' : '') + '">' + (isInstalledPc ? 'ĐANG ĐÁNH DẤU: ĐÃ CÀI TRÊN MÁY' : 'Chưa đánh dấu cài trên máy') + '</span>' +
              '</div>' +
              '<p style="margin:4px 0 8px 0;font-size:12.5px;">Bấm nút đỏ để tải file <strong>UNINSTALL_CLEAN_...bat</strong> xóa sạch 100% thư mục <code>VAM_REPOS\\' + esc(active.RepoFullName.replace(/[^0-9A-Za-z_\-]/g, '_')) + '</code> (kể cả <code>node_modules</code>, <code>.venv</code>, file <code>.zip</code> và file <code>AUTO_INSTALL</code> cũ), giữ an toàn Node.js/Python/Git dùng chung.</p>' +
              '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
                '<button type="button" class="btn btn-red" id="btnRepoOpenUninstallModal">Xóa Triệt Để (Tải File Gỡ .BAT + Xóa App)</button>' +
                '<button type="button" class="btn" id="btnRepoToggleInstalledFlag">' + (isInstalledPc ? 'Bỏ Nhãn Đã Cài Máy' : 'Đánh Dấu Đã Cài Trên Máy') + '</button>' +
              '</div>' +
            '</div>' +

            /* SO TAY LOI DO DA GAP & CACH SUA */
            '<div class="section-block">' +
              '<div class="section-label">Sổ Tay "Lỗi Đỏ Đã Gặp &amp; Cách Sửa" Riêng Cho Repo Này</div>' +
              errLogsHtml +
              '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:6px;">' +
                '<input id="t3NewErrInput" type="text" class="text-input" placeholder="Dán tên lỗi đỏ gặp phải (VD: EPERM / thiếu ffmpeg)...">' +
                '<input id="t3NewFixInput" type="text" class="text-input" placeholder="Cách sửa / Lệnh sửa đã thành công...">' +
              '</div>' +
              '<button type="button" class="btn btn-primary" id="btnTab3AddErrLog" style="margin-top:6px;padding:5px 10px;font-size:12px;">+ Lưu Vào Sổ Tay Lỗi Đỏ</button>' +
            '</div>' +

            '<div class="section-block">' +
              '<div class="section-label">Thư Mục Dự Án Kho Lưu Riêng &amp; Ghi Chú Cá Nhân</div>' +
              '<div style="display:grid;grid-template-columns:210px 1fr;gap:8px;margin-bottom:8px;">' +
                '<input id="tab3RepoVaultTagInput" type="text" list="t3ProjectFoldersDatalist" class="text-input" placeholder="Chọn/gõ Thư mục Dự án..." value="' + esc(active.VaultTag || '') + '">' +
                '<input id="tab3RepoUserNoteInput" type="text" class="text-input" placeholder="Ghi chú nhanh: Repo này dùng để làm gì, điểm nào đắt giá..." value="' + esc(active.UserNote || '') + '">' +
              '</div>' +
              '<datalist id="t3ProjectFoldersDatalist">' + PRESET_PROJECT_FOLDERS.map(function (pf) { return '<option value="' + esc(pf) + '">'; }).join('') + '</datalist>' +
              '<button type="button" class="btn btn-green" id="btnTab3SaveRepoNote">Lưu Ghi Chú &amp; Tự Giữ Trong Kho Riêng</button>' +
            '</div>';
        }

        detailEl.innerHTML =
          '<div class="card-header">' +
            '<div>' +
              '<div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;">' +
                '<span class="score-pill ' + (Number(active.FitScore) >= 75 ? 'high' : (Number(active.FitScore) >= 50 ? 'mid' : 'low')) + '">Fit: ' + Number(active.FitScore || 0) + '/100</span>' +
                '<span class="badge" style="background:#fef3c7;color:#92400e;border-color:#fcd34d;">Dễ: ' + easeInfo.starStr + '</span>' +
                '<span class="badge ' + healthCls + '">' + esc(active.HealthStatus) + '</span>' +
                '<span class="badge ' + mmoLicCls + '">' + esc(active.LicenseType || 'NO_LIC') + '</span>' +
                (hiddenCost.hasHiddenCost ? '<span class="badge badge-red">CÓ PHÍ ẨN</span>' : '<span class="badge badge-green">0đ OK</span>') +
                (isInstalledPc ? '<span class="t3-installed-pill">ĐÃ CÀI MÁY</span>' : '') +
              '</div>' +
              '<h2 class="card-title" style="margin-top:6px;"><a href="' + esc(active.RepoUrl) + '" target="_blank" rel="noopener" style="color:var(--primary);text-decoration:none;">' + esc(active.RepoFullName) + ' ↗</a></h2>' +
              '<div class="muted">Stars: ' + Number(active.Stars || 0) + ' | Forks: ' + Number(active.Forks || 0) + ' | Commit cuối: ' + esc(String(active.LastCommitDate || '').slice(0, 10)) + '</div>' +
            '</div>' +
            '<div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;">' +
              '<select id="tab3RealUsageSelect" class="ws-select" style="font-weight:700;max-width:155px;" title="Trạng thái dùng thật của bạn">' +
                '<option value="UNTRIED"' + (curUsage === 'UNTRIED' ? ' selected' : '') + '>Dùng thật: Chưa thử</option>' +
                '<option value="ACTIVE_GOOD"' + (curUsage === 'ACTIVE_GOOD' ? ' selected' : '') + '>Đang dùng rất ngon</option>' +
                '<option value="REMOVED_PC"' + (curUsage === 'REMOVED_PC' ? ' selected' : '') + '>Đã gỡ khỏi máy</option>' +
                '<option value="LATER"' + (curUsage === 'LATER' ? ' selected' : '') + '>Để dành sau này</option>' +
              '</select>' +
              '<button type="button" class="btn ' + ((active.IsSavedVault || isRepoInSavedVault(active.RepoFullName)) ? 'btn-green' : '') + '" id="btnRepoSaveVault">' + ((active.IsSavedVault || isRepoInSavedVault(active.RepoFullName)) ? '✓ Đã Lưu Kho' : '+ Lưu Kho') + '</button>' +
              '<button type="button" class="btn" id="btnRepoStar">' + (active.IsStarred ? 'Bỏ Sao' : 'Sao (*)') + '</button>' +
              '<button type="button" class="btn btn-green" id="btnRepoToMmo">Gửi MMO</button>' +
              '<button type="button" class="btn btn-red" id="btnRepoDel">Xóa / Gỡ</button>' +
            '</div>' +
          '</div>' +

          '<div class="t3-verdict-box ' + verdict.cls + '">' +
            '<div style="font-weight:800;font-size:13.5px;color:var(--text-main);">KẾT LUẬN 3 GIÂY: ' + esc(verdict.headline) + '</div>' +
            '<div class="t3-verdict-grid">' +
              '<div class="t3-verdict-tile"><div class="lbl">Thay phần mềm trả phí</div><div class="val" style="color:#047857;">' + esc(paidRep.primaryPaid) + '</div></div>' +
              '<div class="t3-verdict-tile"><div class="lbl">Độ dễ &amp; Sức máy</div><div class="val">' + easeInfo.starStr + ' | ' + esc(verdict.hwShort) + '</div></div>' +
              '<div class="t3-verdict-tile"><div class="lbl">Bản quyền &amp; Chi phí</div><div class="val">' + esc(verdict.mmoShort) + '</div></div>' +
              '<div class="t3-verdict-tile"><div class="lbl">Cách chạy dễ nhất</div><div class="val" style="color:var(--primary);">' + esc(verdict.recWay) + '</div></div>' +
            '</div>' +
          '</div>' +

          '<div class="subtab-bar" style="margin-bottom:12px;">' +
            '<button type="button" class="subtab-btn ' + (tab === 'overview' ? 'active' : '') + '" data-t3-sub="overview">1. Tổng Quan &amp; Cây Thư Mục</button>' +
            '<button type="button" class="subtab-btn ' + (tab === 'run' ? 'active' : '') + '" data-t3-sub="run">2. Chạy 1-Click &amp; Mở Nhanh</button>' +
            '<button type="button" class="subtab-btn ' + (tab === 'gemini' ? 'active' : '') + '" data-t3-sub="gemini">3. Vũ Khí Gemini Pro</button>' +
            '<button type="button" class="subtab-btn ' + (tab === 'uninstall' ? 'active' : '') + '" data-t3-sub="uninstall">4. Gỡ Máy &amp; Sổ Tay Lỗi (' + errLogs.length + ')</button>' +
          '</div>' +

          subPaneHtml;

        var subBtns = detailEl.querySelectorAll('[data-t3-sub]');
        for (var sb = 0; sb < subBtns.length; sb++) {
          subBtns[sb].onclick = function () {
            state.activeDetailTab = this.getAttribute('data-t3-sub');
            render();
          };
        }

        var selUsage = document.getElementById('tab3RealUsageSelect');
        if (selUsage) {
          selUsage.onchange = function () {
            active.RealUsageStatus = this.value;
            MOD_02_STORAGE_ADAPTER.put('repo_profiles', active).then(function () {
              MOD_01_CORE_UTILS.AppToast.show('Đã cập nhật trạng thái dùng thật: ' + (REAL_USAGE_META[active.RealUsageStatus] ? REAL_USAGE_META[active.RealUsageStatus].label : active.RealUsageStatus), 'ok');
              reload();
            });
          };
        }

        var bSaveV = document.getElementById('btnRepoSaveVault');
        if (bSaveV) bSaveV.onclick = function () { toggleRepoSavedVault(active); };
        var bStar = document.getElementById('btnRepoStar');
        if (bStar) bStar.onclick = function () {
          active.IsStarred = !active.IsStarred;
          MOD_02_STORAGE_ADAPTER.put('repo_profiles', active).then(reload);
        };
        var bMmo = document.getElementById('btnRepoToMmo');
        if (bMmo) bMmo.onclick = function () { sendRepoToMmo(active); };
        var bDel = document.getElementById('btnRepoDel');
        if (bDel) bDel.onclick = function () { openUninstallRepoModal(active); };

        var bCopyP = document.getElementById('btnCopyRepoPrompt');
        if (bCopyP) bCopyP.onclick = function () {
          MOD_01_CORE_UTILS.copyPlainText(geminiPromptText, 'Đã sao chép Lệnh Mồi chuẩn A–Z cho Gemini Pro!');
        };
        var bBat = document.getElementById('btnRepoDownloadBat');
        if (bBat) bBat.onclick = function () { downloadBatForRepo(active); };
        var bQuickBat = document.getElementById('btnRepoQuickLaunchBat');
        if (bQuickBat) bQuickBat.onclick = function () {
          var qBat = generateQuickLaunchBat(active);
          triggerBatFileDownload(qBat, 'Đã tải ' + qBat.fileName + '! Dùng cho lần chạy thứ 2 trở đi (bật App trong 3 giây).');
        };
        var bCsCmd = document.getElementById('btnCopyCodespacesCmd');
        if (bCsCmd) bCsCmd.onclick = function () {
          MOD_01_CORE_UTILS.copyPlainText(codespacesCmd, 'Đã Copy lệnh 1-Click Codespaces! Dán vào khung Terminal của Codespaces -> Enter.');
        };
        var bEnv1 = document.getElementById('btnRepoEnvGuide');
        if (bEnv1) bEnv1.onclick = function () { openEnvGuideModal(active); };
        var bEnv2 = document.getElementById('btnRepoEnvGuide2');
        if (bEnv2) bEnv2.onclick = function () { openEnvGuideModal(active); };
        var bGut = document.getElementById('btnRepoGutToHtml');
        if (bGut) bGut.onclick = function () { openGutToSingleHtmlModal(active); };
        var bConv = document.getElementById('btnRepoConvertGeminiApi');
        if (bConv) bConv.onclick = function () { openConvertToGeminiApiModal(active); };
        var bSamp = document.getElementById('btnRepoSampleDataPrompt');
        if (bSamp) bSamp.onclick = function () { openSampleDataPromptModal(active); };

        var bQUn = document.getElementById('btnRepoQuickUninstallBat');
        if (bQUn) bQUn.onclick = function () { openUninstallRepoModal(active); };
        var bOpenUn = document.getElementById('btnRepoOpenUninstallModal');
        if (bOpenUn) bOpenUn.onclick = function () { openUninstallRepoModal(active); };
        var bTglInst = document.getElementById('btnRepoToggleInstalledFlag');
        if (bTglInst) bTglInst.onclick = function () {
          markRepoInstalledOnPc(active.RepoFullName, !isInstalledPc);
          render();
        };
        var bGem = document.getElementById('btnRepoLaunchGemini');
        if (bGem) bGem.onclick = function () {
          MOD_01_CORE_UTILS.copyPlainText(geminiPromptText, 'Đã Copy Lệnh A–Z! Sang tab Gemini Pro nhấn Ctrl+V -> Enter.');
          window.open('https://gemini.google.com/app', '_blank', 'noopener');
        };
        var bGuideAz = document.getElementById('btnToggleExecGuideAZ');
        if (bGuideAz) bGuideAz.onclick = function () {
          var box = document.getElementById('repoExecGuideAZBox');
          if (box) box.classList.toggle('open');
        };
        var bDeep = document.getElementById('btnRepoDeepAi');
        if (bDeep) bDeep.onclick = function () {
          var b = this;
          b.disabled = true;
          b.textContent = 'AI đang mổ README...';
          enrichRepoWithAI(active).then(function (updated) {
            return MOD_02_STORAGE_ADAPTER.put('repo_profiles', updated);
          }).then(function () {
            b.disabled = false;
            MOD_01_CORE_UTILS.AppToast.show('Đã cập nhật phân tích sâu AI theo DxDiag & Gemini Pro!', 'ok');
            reload();
          }).catch(function (err) {
            b.disabled = false;
            b.textContent = 'Deep AI (Mổ Sâu README)';
            MOD_01_CORE_UTILS.AppToast.show('Lỗi AI: ' + err.message, 'err');
          });
        };

        // Bind Sổ Tay Lỗi Đỏ & Cách Sửa
        var bAddErr = document.getElementById('btnTab3AddErrLog');
        if (bAddErr) {
          bAddErr.onclick = function () {
            var eVal = (document.getElementById('t3NewErrInput').value || '').trim();
            var fVal = (document.getElementById('t3NewFixInput').value || '').trim();
            if (!eVal || !fVal) return MOD_01_CORE_UTILS.AppToast.show('Hãy điền cả tên Lỗi đỏ và Cách sửa nhé!', 'warn');
            var logs = getRepoErrorLogs(active);
            logs.unshift({ err: eVal, fix: fVal, at: MOD_01_CORE_UTILS.nowIso().slice(0, 10) });
            active.ErrorLogNotes = JSON.stringify(logs.slice(0, 30));
            MOD_02_STORAGE_ADAPTER.put('repo_profiles', active).then(function () {
              MOD_01_CORE_UTILS.AppToast.show('Đã lưu vào Sổ Tay Lỗi Đỏ của Repo!', 'ok');
              reload();
            });
          };
        }
        var cpFixBtns = detailEl.querySelectorAll('[data-copy-fix]');
        for (var cf = 0; cf < cpFixBtns.length; cf++) {
          cpFixBtns[cf].onclick = function () {
            var row = errLogs[Number(this.getAttribute('data-copy-fix'))];
            if (row) MOD_01_CORE_UTILS.copyPlainText(row.fix || '', 'Đã Copy lệnh sửa lỗi!');
          };
        }
        var dlFixBtns = detailEl.querySelectorAll('[data-del-fix]');
        for (var df = 0; df < dlFixBtns.length; df++) {
          dlFixBtns[df].onclick = function () {
            var idxDel = Number(this.getAttribute('data-del-fix'));
            var logs = getRepoErrorLogs(active);
            logs.splice(idxDel, 1);
            active.ErrorLogNotes = JSON.stringify(logs);
            MOD_02_STORAGE_ADAPTER.put('repo_profiles', active).then(reload);
          };
        }

        var bNote = document.getElementById('btnTab3SaveRepoNote');
        if (bNote) bNote.onclick = function () {
          var tagV = (document.getElementById('tab3RepoVaultTagInput').value || '').trim() || 'Chung';
          var noteV = (document.getElementById('tab3RepoUserNoteInput').value || '').trim();
          active.VaultTag = tagV;
          active.UserNote = noteV;
          active.IsSavedVault = true;
          upsertSavedVaultEntries([{ repoFullName: active.RepoFullName, repoUrl: active.RepoUrl, tag: tagV, note: noteV }]);
          MOD_02_STORAGE_ADAPTER.put('repo_profiles', active).then(function () {
            MOD_01_CORE_UTILS.AppToast.show('Đã lưu Ghi chú & bảo vệ "' + active.RepoFullName + '" trong Thư Mục Dự Án "' + tagV + '"!', 'ok');
            reload();
          });
        };
      }

      
      /* === V3.2.0: TRUC TIEP TRUY CAP GITHUB LOC TOP REPO PHU HOP YEU CAU & APP HIEN TAI === */
      var GH_DISCOVERY_PRESETS = [
        { label: 'Vibe Code & AI IDE', need: 'Công cụ Vibe Coding, AI coding assistant hoặc tự động sinh Web App nhẹ RAM chạy với Gemini API miễn phí' },
        { label: 'AI Agent & MCP', need: 'Framework AI Agent, MCP server hoặc Multi-Agent nhẹ, dễ chạy local/0 đồng' },
        { label: 'OCR & Xử Lý PDF', need: 'Công cụ OCR tài liệu PDF, trích xuất văn bản/bảng biểu chính xác, chạy nhẹ hoặc Colab 0đ' },
        { label: 'Video & Audio 0đ', need: 'Công cụ tạo video tự động, ghép phụ đề, TTS hoặc thay thế CapCut Pro hoàn toàn miễn phí' },
        { label: 'EdTech / Flashcard', need: 'Ứng dụng mã nguồn mở học tiếng Anh, flashcard, quiz trắc nghiệm cho giáo dục EMI/CLIL' },
        { label: 'Self-Host SaaS / DB', need: 'Backend/Database nhẹ mã nguồn mở thay thế phần mềm trả phí để scale-up Web App' }
      ];

      function buildFallbackGithubSearchQuery(needText, opts) {
        var low = String(needText || '').toLowerCase();
        var kws = [];
        var map = [
          [/video|capcut|remotion|ffmpeg|subtitle|phụ đề/, 'video generator automation'],
          [/ocr|pdf|scan|tài liệu|sách/, 'pdf ocr document parser'],
          [/flashcard|quiz|trắc nghiệm|tiếng anh|edtech|học tập|emi|clil/, 'flashcard quiz learning app'],
          [/agent|mcp|multi-?agent|tự động|workflow/, 'ai agent mcp automation'],
          [/vibe|web app|ui|dashboard|clone/, 'ai web app builder'],
          [/gemini|llm|chatbot|rag|notebook/, 'gemini llm rag'],
          [/database|backend|saas|self-?host|postgres|neon/, 'self-hosted backend database'],
          [/y khoa|medical|clinical|bệnh/, 'medical clinical ai']
        ];
        for (var i = 0; i < map.length; i++) {
          if (map[i][0].test(low)) kws.push(map[i][1]);
        }
        var baseQ = kws.length > 0 ? kws.slice(0, 2).join(' ') : String(needText || 'ai agent tool').replace(/[^\w\s-]/g, ' ').replace(/\s+/g, ' ').trim().split(' ').slice(0, 5).join(' ');
        return appendGithubQueryQualifiers(baseQ, opts);
      }

      function appendGithubQueryQualifiers(baseKeywords, opts) {
        var parts = [String(baseKeywords || 'ai tool').trim()];
        var minStars = Number((opts && opts.minStars) || 100);
        if (minStars > 0) parts.push('stars:>=' + minStars);
        if (opts && opts.language && opts.language !== 'ALL') parts.push('language:' + opts.language);
        if (opts && opts.mmoLicenseOnly) parts.push('(license:mit OR license:apache-2.0 OR license:bsd-3-clause)');
        var pushedMonths = Number((opts && opts.pushedMonths) || 0);
        if (pushedMonths > 0) {
          var cutoff = new Date(Date.now() - pushedMonths * 30 * 86400000).toISOString().slice(0, 10);
          parts.push('pushed:>=' + cutoff);
        }
        return parts.join(' ');
      }

      function scoreDiscoveredRepoForContext(rawRepo, needText, matchAppContext) {
        var fakeMeta = {
          fullName: rawRepo.full_name,
          description: rawRepo.description || '',
          language: rawRepo.language || 'Mixed',
          topics: rawRepo.topics || [],
          stars: Number(rawRepo.stargazers_count || 0),
          license: rawRepo.license || 'UNKNOWN',
          pushedAt: rawRepo.pushed_at || ''
        };
        var lic = evaluateLicenseMmo(fakeMeta.license);
        var hw = estimateHardwareNeed(fakeMeta);
        var ease = evaluateNonTechEaseStars({ RepoFullName: fakeMeta.fullName, Language: fakeMeta.language, HardwareNeed: hw, CanDoSummary: fakeMeta.description, ReadmeExcerpt: fakeMeta.description });
        var replaced = detectPaidSoftwareReplaced({ RepoFullName: fakeMeta.fullName, CanDoSummary: fakeMeta.description, ReadmeExcerpt: (fakeMeta.topics || []).join(' ') });

        var score = 55;
        if (fakeMeta.stars >= 5000) score += 14;
        else if (fakeMeta.stars >= 1000) score += 10;
        else if (fakeMeta.stars >= 300) score += 6;
        if (lic.safe) score += 10;
        if (/nhẹ|rất nhẹ|trung bình/i.test(hw)) score += 8;
        if (ease && ease.stars >= 4) score += 8;
        if (replaced && replaced.found) score += 6;

        var hay = (fakeMeta.fullName + ' ' + fakeMeta.description + ' ' + (fakeMeta.topics || []).join(' ') + ' ' + fakeMeta.language).toLowerCase();
        if (matchAppContext) {
          if (/javascript|typescript|html|python|go/.test(hay)) score += 6;
          if (/gemini|free|self-hosted|local|lightweight|browser|pwa|offline|static|mcp|agent/.test(hay)) score += 6;
          if (/cuda|nvidia-only|enterprise-only|a100|80gb/.test(hay)) score -= 18;
        }
        score = Math.max(10, Math.min(100, Math.round(score)));
        return {
          repo: rawRepo,
          fitScore: score,
          licSafe: lic.safe,
          licLabel: lic.label,
          hwLabel: hw,
          easeStars: ease ? ease.stars : 3,
          replacedPaid: replaced && replaced.found ? replaced.replaces : ''
        };
      }

      function translateNeedToGithubQueryWithAI(needText, opts) {
        var snap = MOD_03_AI_ADAPTER.getPoolSnapshot ? MOD_03_AI_ADAPTER.getPoolSnapshot() : [];
        var cfg = MOD_03_AI_ADAPTER.loadConfigFromStorage ? MOD_03_AI_ADAPTER.loadConfigFromStorage() : {};
        var hasAi = (cfg.provider === 'openai_compat' && cfg.openaiBaseUrl && cfg.openaiModel) || snap.length > 0;
        if (!hasAi) return Promise.resolve(buildFallbackGithubSearchQuery(needText, opts));

        var hwCtx = state.hwProfile ? ('Laptop ' + (state.hwProfile.ramGb || 12) + 'GB RAM, GPU: ' + (state.hwProfile.gpu || 'MX130 2GB')) : 'Laptop RAM trung bình, ưu tiên nhẹ';
        var appCtx = opts.matchAppContext
          ? ('Hệ thống hiện tại: VAM_STUDIO_V3 (HTML/CSS/Vanilla JS + Vercel PWA + Google Apps Script + Google Sheets + Neon Postgres + Gemini API 0đ; ngách EdTech EMI/CLIL, Vibe Code, AI Agent). Máy thật: ' + hwCtx)
          : 'Không ràng buộc hệ thống cũ.';

        var prompt = [
          'Bạn là chuyên gia tìm mã nguồn mở trên GitHub Search API.',
          'Nhu cầu người dùng: "' + needText + '"',
          'Bối cảnh hệ thống & máy thật: ' + appCtx,
          'Hãy chuyển thành ĐÚNG 1 cụm từ khóa tiếng Anh ngắn gọn (3–5 từ, KHÔNG chứa dấu ngoặc kép hay toán tử stars/language) để tìm được những GitHub Repo tốt nhất, nhẹ, chạy 0đ phù hợp nhất. Chỉ trả về JSON: {"keywords":"..."}'
        ].join('\n');

        return MOD_03_AI_ADAPTER.callAI({ tier: 'FAST', jsonMode: true, maxTokens: 160, prompt: prompt }).then(function (r) {
          var p = MOD_03_AI_ADAPTER.parseAiJsonSafe(r.text);
          var kw = (p && p.keywords) ? String(p.keywords).trim() : '';
          return kw ? appendGithubQueryQualifiers(kw, opts) : buildFallbackGithubSearchQuery(needText, opts);
        }).catch(function () {
          return buildFallbackGithubSearchQuery(needText, opts);
        });
      }

      function executeGithubLiveSearch(fullQuery, sortBy) {
        var ghTok = (MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.GITHUB_TOKEN, '') || '').trim();
        var apiUrl = 'https://api.github.com/search/repositories?q=' + encodeURIComponent(fullQuery) + '&sort=' + encodeURIComponent(sortBy || 'stars') + '&order=desc&per_page=20';
        var headers = { 'Accept': 'application/vnd.github+json' };
        if (ghTok) headers['Authorization'] = 'Bearer ' + ghTok;

        return fetch(apiUrl, { headers: headers }).then(function (resp) {
          if (!resp.ok) throw new Error('GitHub HTTP ' + resp.status);
          return resp.json();
        }).then(function (data) {
          var items = (Array.isArray(data.items) ? data.items : []).map(function (r) {
            return {
              full_name: r.full_name, html_url: r.html_url, description: r.description || '',
              stargazers_count: Number(r.stargazers_count || 0), forks_count: Number(r.forks_count || 0),
              language: r.language || 'Mixed', license: r.license ? (r.license.spdx_id || r.license.name) : 'UNKNOWN',
              topics: Array.isArray(r.topics) ? r.topics.slice(0, 8) : [], pushed_at: r.pushed_at || ''
            };
          });
          return { ok: true, items: items, total_count: Number(data.total_count || items.length) };
        }).catch(function () {
          return MOD_02_STORAGE_ADAPTER.callGasBackend({ action: 'searchTopGithubRepos', q: fullQuery, sort: sortBy || 'stars', perPage: 20, githubToken: ghTok });
        });
      }

      function openGithubSmartDiscoveryModal() {
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        var scoredResults = [];
        var pickedMap = {};

        var presetHtml = GH_DISCOVERY_PRESETS.map(function (pr, idx) {
          return '<button type="button" class="t8-preset-chip t3-gh-pre" data-gh-pre="' + idx + '">' + esc(pr.label) + '</button>';
        }).join('');

        MOD_01_CORE_UTILS.AppModal.open({
          title: 'Săn Top GitHub Trực Tiếp & Đối Chiếu App / Cấu Hình Máy (AI Filter)',
          bodyHtml:
            '<p class="muted" style="margin-top:0;">Mô tả nhu cầu bằng tiếng Việt -> hệ thống tự truy cập GitHub lọc ra các Top Repo nhiều sao, chấm sẵn độ hợp với <strong>VAM Studio &amp; máy thật (DxDiag)</strong> -> tick chọn để bấm 1 nút <strong>Mổ Sâu Toàn Bộ</strong> ở Tab 3!</p>' +
            '<div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:8px;">' + presetHtml + '</div>' +
            '<div class="field-row"><label class="field-label">Yêu cầu / Bài toán bạn muốn tìm Repo GitHub giải quyết:</label>' +
            '<textarea id="inpGhNeedText" class="text-area" rows="2" placeholder="VD: Tìm công cụ tạo video tự động nhẹ RAM thay CapCut Pro, hoặc công cụ OCR PDF y khoa / tạo flashcard EMI chạy 0đ..."></textarea></div>' +
            '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:6px;margin-bottom:8px;">' +
              '<div><label class="field-label">Sao tối thiểu:</label><select id="selGhMinStars" class="select-input"><option value="100">&gt;= 100 ★</option><option value="500" selected>&gt;= 500 ★</option><option value="1000">&gt;= 1.000 ★</option><option value="5000">&gt;= 5.000 ★</option></select></div>' +
              '<div><label class="field-label">Cập nhật trong:</label><select id="selGhPushed" class="select-input"><option value="3">3 tháng gần đây</option><option value="6" selected>6 tháng gần đây</option><option value="12">1 năm gần đây</option><option value="0">Mọi lúc</option></select></div>' +
              '<div><label class="field-label">Ngôn ngữ:</label><select id="selGhLang" class="select-input"><option value="ALL">Tất cả</option><option value="JavaScript">JavaScript</option><option value="TypeScript">TypeScript</option><option value="Python">Python</option><option value="HTML">HTML</option><option value="Go">Go</option></select></div>' +
              '<div><label class="field-label">Sắp xếp:</label><select id="selGhSort" class="select-input"><option value="stars">Nhiều Sao nhất</option><option value="updated">Mới cập nhật</option></select></div>' +
            '</div>' +
            '<div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center;margin-bottom:8px;font-size:12px;">' +
              '<label style="cursor:pointer;"><input type="checkbox" id="chkGhMatchApp" checked> Đối chiếu tình trạng VAM Studio &amp; DxDiag máy thật</label>' +
              '<label style="cursor:pointer;"><input type="checkbox" id="chkGhMmoLic" checked> Chỉ bản quyền MMO OK (MIT/Apache/BSD)</label>' +
              '<button type="button" class="btn btn-primary" id="btnGhExecSearch" style="margin-left:auto;">Truy Cập GitHub Lọc Ngay</button>' +
            '</div>' +
            '<div id="ghDiscStatus" style="font-size:12px;font-weight:700;color:var(--primary);background:#eff6ff;border:1px solid #bfdbfe;border-radius:6px;padding:7px 10px;margin-bottom:8px;">Nhập nhu cầu rồi bấm "Truy Cập GitHub Lọc Ngay"!</div>' +
            '<div id="ghDiscList" style="max-height:260px;overflow-y:auto;"></div>',
          buttons: [
            { label: 'Đóng', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } },
            {
              label: 'Chọn Top 5 & Mổ Sâu Ngay (Tab 3)',
              cls: 'btn btn-green',
              onClick: function () {
                var selectedUrls = Object.keys(pickedMap).filter(function (k) { return pickedMap[k]; });
                if (selectedUrls.length === 0) {
                  selectedUrls = scoredResults.slice(0, 5).map(function (s) { return s.repo.html_url; });
                }
                if (selectedUrls.length === 0) return MOD_01_CORE_UTILS.AppToast.show('Chưa có kết quả GitHub nào — bấm "Truy Cập GitHub Lọc Ngay" trước!', 'warn');
                var needGoal = (document.getElementById('inpGhNeedText').value || '').trim();
                var batchInp = document.getElementById('repoBatchInput');
                var goalInp = document.getElementById('repoGoalInput');
                if (batchInp) batchInp.value = selectedUrls.slice(0, 15).join('\n');
                if (goalInp && needGoal) goalInp.value = needGoal;
                MOD_01_CORE_UTILS.AppModal.close();
                MOD_01_CORE_UTILS.AppToast.show('Đã đưa ' + selectedUrls.length + ' Top Repo vào Phòng Mổ -> Đang tự động phân tích sâu!', 'ok');
                runBatchAnalyze();
              }
            }
          ]
        });

        setTimeout(function () {
          var preBtns = document.querySelectorAll('.t3-gh-pre');
          for (var p = 0; p < preBtns.length; p++) {
            preBtns[p].onclick = function () {
              var pr = GH_DISCOVERY_PRESETS[Number(this.getAttribute('data-gh-pre'))];
              if (pr) document.getElementById('inpGhNeedText').value = pr.need;
            };
          }
          var bRun = document.getElementById('btnGhExecSearch');
          if (bRun) {
            bRun.onclick = function () {
              var need = (document.getElementById('inpGhNeedText').value || '').trim();
              if (!need) return MOD_01_CORE_UTILS.AppToast.show('Nhập nhu cầu hoặc bấm 1 Preset ở trên trước nhé!', 'warn');
              var opts = {
                minStars: Number(document.getElementById('selGhMinStars').value || 500),
                pushedMonths: Number(document.getElementById('selGhPushed').value || 6),
                language: document.getElementById('selGhLang').value,
                mmoLicenseOnly: Boolean(document.getElementById('chkGhMmoLic').checked),
                matchAppContext: Boolean(document.getElementById('chkGhMatchApp').checked)
              };
              var sortBy = document.getElementById('selGhSort').value;
              var stEl = document.getElementById('ghDiscStatus');
              var listEl = document.getElementById('ghDiscList');
              bRun.disabled = true; bRun.textContent = 'Đang săn GitHub...';
              if (stEl) stEl.textContent = 'Bước 1/2: Đang dịch nhu cầu & đối chiếu cấu hình máy sang truy vấn GitHub...';

              translateNeedToGithubQueryWithAI(need, opts).then(function (fullQ) {
                if (stEl) stEl.textContent = 'Bước 2/2: Đang truy cập GitHub với lệnh: ' + fullQ;
                return executeGithubLiveSearch(fullQ, sortBy).then(function (res) { return { res: res, fullQ: fullQ }; });
              }).then(function (pack) {
                bRun.disabled = false; bRun.textContent = 'Truy Cập GitHub Lọc Ngay';
                var items = (pack.res && Array.isArray(pack.res.items)) ? pack.res.items : [];
                scoredResults = items.map(function (r) { return scoreDiscoveredRepoForContext(r, need, opts.matchAppContext); });
                scoredResults.sort(function (a, b) { return b.fitScore - a.fitScore; });
                pickedMap = {};
                scoredResults.slice(0, 3).forEach(function (s) { pickedMap[s.repo.html_url] = true; });

                if (scoredResults.length === 0) {
                  if (stEl) stEl.textContent = 'Không thấy Repo nào khớp bộ lọc quá chặt (thử hạ Sao tối thiểu về 100 hoặc bỏ lọc Ngôn ngữ).';
                  if (listEl) listEl.innerHTML = '';
                  return;
                }
                if (stEl) stEl.textContent = 'Tìm thấy ' + scoredResults.length + ' Top Repo (đã chấm độ hợp VAM Studio & DxDiag — tự tick sẵn Top 3)! Truy vấn: ' + pack.fullQ;
                if (listEl) {
                  listEl.innerHTML = scoredResults.map(function (s) {
                    var r = s.repo;
                    var isC = Boolean(pickedMap[r.html_url]);
                    return '<div style="display:flex;gap:8px;align-items:flex-start;padding:7px 6px;border-bottom:1px solid #e2e8f0;font-size:12px;">' +
                      '<input type="checkbox" class="t3-gh-pick" data-gh-url="' + esc(r.html_url) + '"' + (isC ? ' checked' : '') + ' style="margin-top:3px;">' +
                      '<div style="flex:1;min-width:0;">' +
                        '<div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;">' +
                          '<a href="' + esc(r.html_url) + '" target="_blank" rel="noopener" style="font-weight:800;color:var(--primary);">' + esc(r.full_name) + ' ↗</a>' +
                          '<span class="badge badge-green">Hợp ' + s.fitScore + '/100</span>' +
                          '<span class="badge">★ ' + Number(r.stargazers_count || 0).toLocaleString() + '</span>' +
                          '<span class="badge badge-blue">' + esc(r.language || 'Mixed') + '</span>' +
                          (s.licSafe ? '<span class="badge badge-green">MMO OK</span>' : '') +
                          (s.replacedPaid ? ('<span class="badge badge-amber">Thay ' + esc(s.replacedPaid) + '</span>') : '') +
                        '</div>' +
                        '<div class="muted" style="font-size:11.5px;margin-top:2px;">' + esc(String(r.description || '').substring(0, 150)) + '</div>' +
                        '<div class="muted" style="font-size:10.5px;">Độ dễ: ' + s.easeStars + '/5★ | Máy: ' + esc(s.hwLabel) + ' | Cập nhật: ' + esc(String(r.pushed_at || '').slice(0, 10)) + '</div>' +
                      '</div>' +
                    '</div>';
                  }).join('');
                  var cbs = listEl.querySelectorAll('.t3-gh-pick');
                  for (var ci = 0; ci < cbs.length; ci++) {
                    cbs[ci].onchange = function () { pickedMap[this.getAttribute('data-gh-url')] = Boolean(this.checked); };
                  }
                }
              }).catch(function (err) {
                bRun.disabled = false; bRun.textContent = 'Truy Cập GitHub Lọc Ngay';
                if (stEl) stEl.textContent = 'Lỗi truy cập GitHub: ' + err.message;
              });
            };
          }
        }, 40);
      }

      function bindControls() {
        var bGhDisc = document.getElementById('btnTab3DiscoverGithub');
        if (bGhDisc) bGhDisc.onclick = openGithubSmartDiscoveryModal;
        var bPcEnv = document.getElementById('btnTab3PcEnvHub');
        if (bPcEnv) bPcEnv.onclick = openPcEnvHubModal;
        var pcEnvFile = document.getElementById('tab3PcEnvFile');
        if (pcEnvFile) {
          pcEnvFile.onchange = function () {
            var f = this.files && this.files[0];
            if (!f) return;
            var rd = new FileReader();
            rd.onload = function () {
              var parsed = parsePcEnvReportText(String(rd.result || ''));
              if (!parsed) return MOD_01_CORE_UTILS.AppToast.show('Không đọc được file pc_env_report.txt.', 'warn');
              savePcEnv(parsed);
              MOD_01_CORE_UTILS.AppToast.show('Đã nạp Môi Trường Windows (Git/Node/Python/FFmpeg)!', 'ok');
              render();
            };
            rd.readAsText(f);
            this.value = '';
          };
        }
        var mfBar = document.getElementById('tab3MultiFilterBar');
        if (mfBar) {
          var mfChips = mfBar.querySelectorAll('[data-t3-mf]');
          for (var mfi = 0; mfi < mfChips.length; mfi++) {
            mfChips[mfi].onclick = function () {
              var key = this.getAttribute('data-t3-mf');
              state.multiFilters[key] = !state.multiFilters[key];
              this.classList.toggle('on', Boolean(state.multiFilters[key]));
              state.page = 1;
              render();
            };
          }
        }
        var qInp = document.getElementById('repoQuickUrlInput');
        var runQuickOne = function () {
          var val = String((qInp && qInp.value) || '').trim();
          if (!val) return MOD_01_CORE_UTILS.AppToast.show('Dán 1 link GitHub vào ô trên trước nhé!', 'warn');
          document.getElementById('repoBatchInput').value = val;
          if (qInp) qInp.value = '';
          runBatchAnalyze();
        };
        document.getElementById('btnRepoQuickAnalyze').onclick = runQuickOne;
        if (qInp) {
          qInp.addEventListener('keydown', function (ev) {
            if (ev.key === 'Enter') { ev.preventDefault(); runQuickOne(); }
          });
        }
        document.getElementById('btnRepoQuickSave').onclick = function () {
          var val = String((qInp && qInp.value) || '').trim();
          var fn = parseGithubFullName(val);
          if (!fn) return MOD_01_CORE_UTILS.AppToast.show('Dán 1 link GitHub hợp lệ vào ô trên trước khi lưu Kho!', 'warn');
          upsertSavedVaultEntries([{ repoFullName: fn, tag: 'Đã Lưu' }]);
          if (qInp) qInp.value = '';
          state.vaultOpen = true;
          MOD_01_CORE_UTILS.AppToast.show('Đã lưu "' + fn + '" vào Kho Đã Lưu Riêng (an toàn khỏi Xóa Trial)!', 'ok');
          reload();
        };
        document.getElementById('btnTab3ToggleBatch').onclick = function () {
          var dr = document.getElementById('tab3BatchDrawer');
          var isOpen = dr.classList.toggle('open');
          this.textContent = isOpen ? 'Thu Gọn Ô Nhập ^' : 'Nhập Nhiều Link / Mục Tiêu v';
        };
        document.getElementById('btnTab3CleanPcAll').onclick = function () {
          MOD_01_CORE_UTILS.AppModal.confirm(
            'Tải File Dọn Sạch Toàn Bộ VAM_REPOS Trên Windows',
            'Hệ thống sẽ tải file UNINSTALL_ALL_VAM_REPOS.bat. Khi nhấp đúp file này trong thư mục Downloads (gõ Y), toàn bộ thư mục VAM_REPOS và các file AUTO_INSTALL_*.bat sẽ bị xóa sạch để giải phóng ổ cứng (giữ nguyên Node.js, Python, Git dùng chung). Tiếp tục?',
            function () {
              var batAll = generateUninstallAllBat();
              triggerBatFileDownload(batAll, 'Đã tải ' + batAll.fileName + '! Nhấp đúp file này trong Downloads để dọn sạch toàn bộ Repo trên máy.');
              state.installedLocalMap = {};
              MOD_01_CORE_UTILS.safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.INSTALLED_REPOS_LOCAL, '{}');
              render();
            }
          );
        };

        document.getElementById('btnRepoAnalyzeBatch').onclick = runBatchAnalyze;
        document.getElementById('btnRepoCancel').onclick = function () {
          state.cancelRequested = true;
          if (MOD_03_AI_ADAPTER.cancelAll) MOD_03_AI_ADAPTER.cancelAll();
        };
        document.getElementById('btnRepoLoadSample').onclick = function () {
          document.getElementById('repoBatchInput').value = [
            'https://github.com/pocketbase/pocketbase',
            'https://github.com/n8n-io/n8n',
            'https://github.com/Shubhamsaboo/awesome-llm-apps'
          ].join('\n');
          document.getElementById('repoGoalInput').value = 'So sánh 3 Repo xem cái nào chạy mượt trên máy thật của tôi, áp dụng nâng cấp VAM Studio hoặc làm App dạy Tiếng Anh EMI/CLIL 0 đồng với duy nhất Gemini Pro.';
          MOD_01_CORE_UTILS.AppToast.show('Đã điền sẵn 3 Repo mẫu! Bấm "Analyze Repos (Mổ Xẻ Ngay)" để xem Bảng So Sánh Đa Repo.', 'ok');
        };
        document.getElementById('repoFilterSelect').onchange = function () {
          state.filterMode = this.value;
          state.page = 1;
          render();
        };
        document.getElementById('btnTab3Prev').onclick = function () { if (state.page > 1) { state.page--; render(); } };
        document.getElementById('btnTab3Next').onclick = function () { state.page++; render(); };

        // DxDiag Upload & Re-evaluate Hardware
        var dxFileInp = document.getElementById('tab3DxdiagFile');
        document.getElementById('btnTab3UploadDxdiag').onclick = function () {
          if (dxFileInp) dxFileInp.click();
        };
        if (dxFileInp) {
          dxFileInp.onchange = function () {
            var file = this.files && this.files[0];
            if (!file) return;
            var rd = new FileReader();
            rd.onload = function () {
              var parsed = parseDxDiagText(String(rd.result || ''));
              if (!parsed) return MOD_01_CORE_UTILS.AppToast.show('Không đọc được nội dung file dxdiag.txt.', 'warn');
              saveDxDiag(parsed);
              MOD_01_CORE_UTILS.AppToast.show('Đã nạp cấu hình máy thật: ' + parsed.summaryLine, 'ok');
              render();
            };
            rd.readAsText(file);
            this.value = '';
          };
        }
        document.getElementById('btnTab3ClearDxdiag').onclick = function () {
          saveDxDiag(null);
          MOD_01_CORE_UTILS.AppToast.show('Đã xóa hồ sơ DxDiag đã lưu.', 'info');
          render();
        };
        document.getElementById('btnTab3ReevalHw').onclick = function () {
          if (state.allRepos.length === 0) return MOD_01_CORE_UTILS.AppToast.show('Chưa có Repo nào để chấm lại.', 'info');
          var updated = state.allRepos.map(function (r) {
            var copy = Object.assign({}, r);
            var plat = detectRepoPlatforms(copy);
            copy.HardwareNeed = estimateHardwareNeed(copy);
            copy.AppIntegrationFit = evaluateVamAppFit(copy, plat, copy.UserGoalContext);
            copy.ClaudeAlternativeGuide = buildClaudeAlternativeText(copy, plat);
            copy.AiInstallPrompt = buildGeminiProRepoPrompt(copy, plat, copy.HardwareNeed, copy.UserGoalContext);
            return copy;
          });
          MOD_02_STORAGE_ADAPTER.bulkPut('repo_profiles', updated).then(function () {
            MOD_01_CORE_UTILS.AppToast.show('Đã chấm lại Sức Máy DxDiag & Lệnh Gemini Pro cho toàn bộ ' + updated.length + ' Repo!', 'ok');
            reload();
          });
        };

        // Compare Matrix controls
        document.getElementById('btnTab3ToggleCompare').onclick = function () {
          state.compareOpen = !state.compareOpen;
          if (state.compareOpen && Object.keys(state.compareIds).length < 2 && state.allRepos.length >= 2) {
            state.allRepos.slice(0, 3).forEach(function (r) { state.compareIds[r.RepoUUID] = true; });
          }
          render();
        };
        document.getElementById('btnTab3PickTopCompare').onclick = function () {
          state.compareIds = {};
          state.allRepos.slice(0, 3).forEach(function (r) { state.compareIds[r.RepoUUID] = true; });
          state.compareOpen = true;
          render();
        };
        document.getElementById('btnTab3CloseCompare').onclick = function () {
          state.compareOpen = false;
          renderCompareMatrix();
        };
        document.getElementById('btnTab3AiCompare').onclick = runAiHeadToHeadCompare;

        // Saved Repo Vault & Safe Trial Purge Controls
        document.getElementById('btnTab3ToggleVault').onclick = function () {
          state.vaultOpen = !state.vaultOpen;
          renderSavedVaultPanel();
        };
        document.getElementById('btnVaultClosePanel').onclick = function () {
          state.vaultOpen = false;
          renderSavedVaultPanel();
        };
        document.getElementById('btnRepoSaveInputLinks').onclick = savePastedLinksToVault;
        document.getElementById('btnTab3PurgeTrial').onclick = openPurgeTab3TrialModal;

        var vSearch = document.getElementById('tab3VaultSearchInput');
        if (vSearch) {
          vSearch.oninput = function () {
            state.vaultSearch = String(this.value || '').trim().toLowerCase();
            renderSavedVaultPanel();
          };
        }
        var vTagSel = document.getElementById('tab3VaultTagFilter');
        if (vTagSel) {
          vTagSel.onchange = function () {
            state.vaultTagFilter = this.value;
            renderSavedVaultPanel();
          };
        }
        document.getElementById('btnVaultLoadAllToInput').onclick = function () {
          loadSavedVault();
          if (state.savedVault.length === 0) return MOD_01_CORE_UTILS.AppToast.show('Kho Đã Lưu đang trống.', 'info');
          var links = state.savedVault.map(function (v) { return v.repoUrl; }).join('\n');
          document.getElementById('repoBatchInput').value = links;
          MOD_01_CORE_UTILS.AppToast.show('Đã đưa toàn bộ ' + state.savedVault.length + ' link từ Kho Đã Lưu lên ô Mổ/So Sánh!', 'ok');
        };
        document.getElementById('btnVaultCopyAllLinks').onclick = function () {
          loadSavedVault();
          if (state.savedVault.length === 0) return MOD_01_CORE_UTILS.AppToast.show('Kho Đã Lưu đang trống.', 'info');
          var txt = state.savedVault.map(function (v) { return '[' + (v.tag || 'Chung') + '] ' + v.repoUrl + (v.note ? (' — ' + v.note) : ''); }).join('\n');
          MOD_01_CORE_UTILS.copyPlainText(txt, 'Đã Copy toàn bộ ' + state.savedVault.length + ' link trong Kho Repo Đã Lưu!');
        };

        var pSearch = document.getElementById('tab3PendingSearchInp');
        if (pSearch) {
          pSearch.oninput = function () { state.pendingSearchQuery = this.value || ''; renderPendingInboxStrip(); };
        }
        var bPTickAll = document.getElementById('btnTab3PendingTickAll');
        if (bPTickAll) {
          bPTickAll.onclick = function () {
            loadPendingInboxUrls().forEach(function (it) { state.pendingCheckedMap[it.fullName.toLowerCase()] = true; });
            renderPendingInboxStrip();
          };
        }
        var bPUntick = document.getElementById('btnTab3PendingUntickAll');
        if (bPUntick) {
          bPUntick.onclick = function () { state.pendingCheckedMap = {}; renderPendingInboxStrip(); };
        }
        var bSavePendSel = document.getElementById('btnTab3SavePendingSelected');
        if (bSavePendSel) {
          bSavePendSel.onclick = function () {
            var allP = loadPendingInboxUrls();
            var picked = allP.filter(function (it) { return Boolean(state.pendingCheckedMap[it.fullName.toLowerCase()]); });
            savePendingReposToVault(picked.length > 0 ? picked : allP);
          };
        }
        var bAnPend = document.getElementById('btnTab3AnalyzePending');
        if (bAnPend) {
          bAnPend.onclick = function () {
            var allP = loadPendingInboxUrls();
            if (allP.length === 0) return MOD_01_CORE_UTILS.AppToast.show('Hộp chờ Repo đang trống.', 'info');
            var picked = allP.filter(function (it) { return Boolean(state.pendingCheckedMap[it.fullName.toLowerCase()]); });
            var target = picked.length > 0 ? picked : allP;
            document.getElementById('repoBatchInput').value = target.slice(0, 15).map(function (x) { return x.url; }).join('\n');
            runBatchAnalyze();
          };
        }
        var bClrPend = document.getElementById('btnTab3ClearPending');
        if (bClrPend) {
          bClrPend.onclick = function () {
            state.pendingInboxUrls = [];
            state.pendingCheckedMap = {};
            savePendingInboxUrls();
            renderPendingInboxStrip();
            MOD_01_CORE_UTILS.AppToast.show('Đã dọn sạch Hộp Chờ GitHub Repo.', 'info');
          };
        }
        MOD_01_CORE_UTILS.EventBus.on('REGISTER_PENDING_REPOS', function (payload) {
          if (payload && Array.isArray(payload.items) && payload.items.length > 0) registerIncomingPendingRepos(payload.items);
          else if (payload && Array.isArray(payload.urls)) registerIncomingPendingRepos(payload.urls);
        });

        // Lang nghe su kien tu Tab 1 & Tab 2 gui link Repo sang Tab 3
        MOD_01_CORE_UTILS.EventBus.on('SEND_REPO_TO_LAB', function (payload) {
          if (payload && payload.repoText) {
            var ta = document.getElementById('repoBatchInput');
            if (ta) ta.value = (ta.value ? (ta.value + '\n') : '') + payload.repoText;
            var dr = document.getElementById('tab3BatchDrawer');
            if (dr) dr.classList.add('open');
            VAM_APP.switchTab('tab3');
            MOD_01_CORE_UTILS.AppToast.show('Đã nạp link Repo sang Phòng Mổ (Tab 3)!', 'ok');
          }
        });
      }

      return {
        init: function () { bindControls(); return reload(); },
        reload: reload,
        setSearch: setSearch,
        parseGithubFullName: parseGithubFullName,
        evaluateLicenseMmo: evaluateLicenseMmo,
        estimateHardwareNeed: estimateHardwareNeed,
        parseDxDiagText: parseDxDiagText,
        detectRepoPlatforms: detectRepoPlatforms,
        generateAutoInstallBat: generateAutoInstallBat,
        buildGeminiProRepoPrompt: buildGeminiProRepoPrompt,
        upsertSavedVaultEntries: upsertSavedVaultEntries,
        getSmartRecommended1Click: getSmartRecommended1Click,
        generateUninstallRepoBat: generateUninstallRepoBat,
        generateUninstallAllBat: generateUninstallAllBat,
        evaluateNonTechEaseStars: evaluateNonTechEaseStars,
        detectPaidSoftwareReplaced: detectPaidSoftwareReplaced,
        generateQuickLaunchBat: generateQuickLaunchBat,
        generateCheckPcEnvBat: generateCheckPcEnvBat,
        parsePcEnvReportText: parsePcEnvReportText,
        buildFallbackGithubSearchQuery: buildFallbackGithubSearchQuery,
        scoreDiscoveredRepoForContext: scoreDiscoveredRepoForContext,
        normalizePendingInboxEntry: normalizePendingInboxEntry
      };
    })();
    /* === MODULE MOD_06_TAB3_REPO_LAB END === */
