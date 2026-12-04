/* =========================================================================
     * === MODULE MOD_21_VIBE_WORKBENCH START ===
     * V5.1.0 GIAI DOAN 2 — XUONG VU KHI KY NANG VIBE CODE CHUYEN SAU (TAB 9)
     * 1. Spec Architect Wizard (Deep Reasoning 4 O -> SPEC.md day du Edge Cases & Phase)
     * 2. Thu Vien Luat UI/UX Chong AI Slop & Khung Responsive Mobile-First Bat Buoc
     * 3. Bo Khung Context Engineering & Trinh Sinh / Nen PROGRESS.md
     * 4. Kich Ban Go Loi Tan Goc 5 Buoc (Root-Cause Debugging Playbook + AI Chan Doan)
     * 5. Bo Phau Thuat App Cu Tu Phat (Legacy Refactor Workbench + X-Ray Tinh 0d)
     * 6. Trinh Kiem Tra Hop Dong Du Lieu (Schema Diff Guard — Chong Lech Cot Sheets/DB)
     * ========================================================================= */
    var MOD_21_VIBE_WORKBENCH = (function () {
      var STORAGE_KEY_PROGRESS = 'vam_v51_wb_progress_draft';

      var VAM_BUILTIN_SCHEMAS = {
        '1_Knowledge_Cards': ['CardUUID', 'WorkspaceId', 'CategoryCode', 'SourceType', 'SourceTitle', 'SourceUrl', 'ConceptTitle', 'CoreSummary3Bullets', 'FlowAscii', 'SopSteps', 'ExtractedAssetsJson', 'Pillar1_VibeCode', 'Pillar2_SingleAgent', 'Pillar3_VirtualOffice', 'Pillar4_PitfallAndLab', 'PracticeStatus', 'UserNote', 'QualityScore', 'RawSourcePreview', 'IsDeleted', 'CreatedAt', 'UpdatedAt', 'FeedOrder', 'ArchiveUrl', 'PostPublishedAt', 'ImageDriveUrlsJson'],
        '2_Social_Watchlist_And_Dedup': ['SourceUUID', 'Platform', 'SourceName', 'SourceUrl', 'TrustScore', 'ScanSchedule', 'IsActive', 'LastScannedAt', 'LastPostId', 'TotalCollected', 'SpamCount', 'DedupHashLogJson', 'OwnerId', 'BlockedDups'],
        '3_Quarantine_Spam_Review': ['ItemUUID', 'QuarantineBin', 'Platform', 'SourceName', 'AuthorName', 'PostUrl', 'ContentHash', 'PostPreview', 'DetectedToolOrRepoNames', 'FilterReason', 'AiScore', 'ReviewStatus', 'CapturedAt', 'FeedOrder', 'ArchiveUrl', 'PostPublishedAt', 'ImageDriveUrlsJson'],
        '4_Github_Repo_Vault': ['RepoUUID', 'RepoFullName', 'RepoUrl', 'Stars', 'Forks', 'LastCommitDate', 'HealthStatus', 'LicenseType', 'MmoCommercialOk', 'HardwareNeed', 'UserGoalContext', 'FitScore', 'CanDoSummary', 'CannotDoAndRisks', 'ScaleUpPotential', 'VibeCoderAdoptionGuide', 'AiInstallPrompt', 'IsStarred', 'IsDeleted', 'AnalyzedAt', 'IsSavedVault', 'VaultTag', 'UserNote'],
        '6_AI_App_Clone_Lab': ['AppUUID', 'AppName', 'AppUrl', 'DomainKey', 'CategoryGroup', 'CloneFeasibility', 'FeasibilityScore', 'IsVibeCoded', 'PricingTeardown', 'PainPoint1Line', 'CorePros', 'CoreCons', 'HowToUse3Steps', 'ExpansionAngle', 'Clone0DongScore', 'PipelineStatus', 'AliveStatus', 'LastCheckedAt', 'XRayDnaSummary', 'CloneDeployUrl', 'IsSavedVault', 'IsStarred', 'UserNote', 'SourceOrigin', 'IsDeleted', 'CreatedAt', 'UpdatedAt', 'TargetAudience', 'FeatureInventory', 'UserExperienceAudit', 'AllVisibleAspects'],
        '7_Video_Research_Vault': ['VideoUUID', 'Platform', 'ExternalId', 'Title', 'VideoUrl', 'EmbedUrl', 'ChannelName', 'ChannelId', 'ThumbnailUrl', 'DurationSec', 'DurationLabel', 'PublishedAt', 'ViewCount', 'LikeCount', 'CommentCount', 'HasCaptions', 'TopicGroup', 'QueryKeyword', 'TechStackTags', 'DescriptionPreview', 'PipelineStatus', 'IsSavedVault', 'DriveArchiveUrl', 'DriveFolderPath', 'LocalSavedFlag', 'UserNote', 'IsDeleted', 'UpdatedAt', 'SignalScore', 'QualityLabel', 'DeepDive3MinMd', 'DeepDiveStatus', 'SentToBrainFlag'],
        '8_Super_Brain_Atoms': ['AtomUUID', 'WorkspaceId', 'SourceCode', 'SourceStore', 'SourceRefId', 'SourceType', 'SourceTitle', 'SourceUrl', 'PillarCode', 'AtomType', 'AtomTitle', 'AtomTakeaway', 'Tags', 'BattleTested', 'ConsensusCount', 'PublishedAt', 'DistilledBy', 'IsDeleted', 'UpdatedAt'],
        '9_Repo_Radar_Pool': ['RepoKey', 'RepoUrl', 'SourcesJson', 'SourceCount', 'CategoryVi', 'CategoryTier', 'Language', 'Stars', 'Stars7d', 'Stars30d', 'ActivityStatus', 'Description', 'ViReviewNote', 'MatchedModule', 'LastScore', 'TriageVerdict', 'HardwareFlag', 'TriageWhyBetter', 'TriageStealHint', 'QueueStatus', 'FirstSeenAt', 'UpdatedAt', 'IsDeleted'],
        '10_Steal_Blueprints': ['BlueprintId', 'RepoKey', 'RepoUrl', 'TargetModule', 'FocusNote', 'OverallVerdict', 'VerdictHeadline', 'Stars', 'License', 'DaysSinceCommit', 'RedFlagsJson', 'IssuesJson', 'CoreFilesJson', 'Benchmark5AxesJson', 'LessonCardJson', 'StealLogicFlow', 'StealPrompt', 'VamStackTranslation', 'ImplementationSpec', 'QueueStatus', 'LessonSavedToBrain', 'CreatedAt', 'UpdatedAt', 'IsDeleted', 'LessonDriveUrl', 'AppliedVamVersion']
      };

      var state = {
        activeTool: 'spec', // 'spec' | 'uiux' | 'context' | 'debug' | 'refactor' | 'schema'
        loadedLegacyFiles: [], // [{ name, size, text }]
        lastSpecOutput: '',
        lastProgressOutput: '',
        lastDebugOutput: '',
        lastRefactorOutput: '',
        lastSchemaReport: null
      };

      function getBrainSnap() {
        if (typeof MOD_16_SUPER_BRAIN !== 'undefined' && MOD_16_SUPER_BRAIN.getBrainStateSnapshot) {
          return MOD_16_SUPER_BRAIN.getBrainStateSnapshot();
        }
        return { allAtoms: [], sourceCatalog: [] };
      }

      function triggerDownload(fileName, content, mime) {
        var blob = new Blob([content], { type: mime || 'text/plain;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url; a.download = fileName;
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }

      /* === BO LUAT UI/UX CHONG AI SLOP & RESPONSIVE MOBILE-FIRST (DUNG CHUNG TOAN HE THONG) === */
      function buildUiUxAndMobileGuardrailsText(includeBrainAtoms) {
        var lines = [
          '=== BO LUAT UI/UX CHONG "AI SLOP" (DESIGN SYSTEM GUARDRAILS) ===',
          '1. Thu bac hanh dong ro rang: Moi khu vuc chi co TOI DA 1-2 nut chinh noi bat; toan bo nut phu/it dung phai gom vao menu tha xuong hoac ngan keo (drawer) mac dinh dong.',
          '2. Tuong phan va mau sac sach: Chu noi dung mau den than (#0f172a) tren nen sang sach (#ffffff / #f8fafc), do tuong phan >= 4.5:1. CAM dung nen tim gradient sao rong, bong do loe loet hay gan qua 3 nhan badge tren 1 the.',
          '3. Khoang tho va du lieu thuc: Giu khoang cach (padding/gap) nhat quan; luon hien ro trang thai rong (Empty State huong dan 1 buoc lam ngay), trang thai dang tai (Loading) va trang thai loi co nut thu lai.',
          '4. Nhe RAM cho may yeu: Phan trang cung 15-20 muc/trang, bat loading="lazy" cho anh, khong render DOM cua các tab dang an, khong dung alert()/confirm()/prompt() mac dinh cua trinh duyet.',
          '',
          '=== KHUNG RESPONSIVE MOBILE-FIRST BAT BUOC (< 768px — 0 TRAN NGANG) ===',
          '1. The meta viewport co viewport-fit=cover; khung chinh dung min-height: 100dvh; moi cot flex/grid bat buoc co min-width: 0 va box-sizing: border-box.',
          '2. Danh sach 2 cot tren PC tu dong chuyen thanh 1 cot 100% tren man hinh < 768px; bang du lieu rong phai boc trong khung overflow-x: auto de cuon ngang an toan khong vo trang.',
          '3. O nhap lieu (input/textarea/select) dung font-size >= 16px tren mobile de chong tu dong phong to tren dien thoai; nut bam cao toi thieu 40px de bam tay khong truot.',
          '4. Dieu huong di dong: An thanh ben trai (sidebar) thanh menu truot va dat thanh dieu huong day (Bottom Nav toi da 5 nut chinh) co dem env(safe-area-inset-bottom).'
        ];

        if (includeBrainAtoms !== false) {
          var snap = getBrainSnap();
          var uiAtoms = (snap.allAtoms || []).filter(function (a) {
            if (!a || a.IsDeleted) return false;
            return a.PillarCode === 'P3_UX_UI' && (a.BattleTested || a.DistilledBy === 'GEMINI_AI' || a.DistilledBy === 'PERSONAL_WAR_STORY');
          }).slice(0, 6);
          if (uiAtoms.length > 0) {
            lines.push('', '=== BAI HOC UI/UX THUC CHIEN TU CHINH KHO SUPER BRAIN CUA BAN ===');
            uiAtoms.forEach(function (a) {
              lines.push('- [' + a.SourceCode + '] ' + a.AtomTitle + ': ' + String(a.AtomTakeaway || '').replace(/\r?\n/g, ' ').substring(0, 175));
            });
          }
        }
        return lines.join('\n');
      }

      function buildMobileFirstStarterCss() {
        return [
          '/* VAM MOBILE-FIRST & ANTI-SLOP STARTER CSS (COPY DUNG NGAY) */',
          '*, *::before, *::after { box-sizing: border-box; }',
          'html, body { margin: 0; padding: 0; min-height: 100dvh; background: #f8fafc; color: #0f172a; font-family: system-ui, -apple-system, sans-serif; overflow-x: hidden; }',
          '.layout-grid { display: grid; grid-template-columns: 320px 1fr; gap: 14px; align-items: start; }',
          '.layout-grid > * { min-width: 0; }',
          '.table-scroll-wrap { width: 100%; overflow-x: auto; -webkit-overflow-scrolling: touch; }',
          '.card { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 10px; padding: 14px; }',
          '.btn { min-height: 36px; padding: 6px 12px; border-radius: 7px; font-weight: 700; cursor: pointer; }',
          '@media (max-width: 768px) {',
          '  .layout-grid { grid-template-columns: 1fr; }',
          '  input, select, textarea { font-size: 16px !important; }',
          '  .btn { min-height: 42px; }',
          '  body { padding-bottom: calc(68px + env(safe-area-inset-bottom)); }',
          '  .mobile-bottom-nav { position: fixed; left: 0; right: 0; bottom: 0; height: calc(60px + env(safe-area-inset-bottom)); padding-bottom: env(safe-area-inset-bottom); display: grid; grid-template-columns: repeat(5, 1fr); background: #ffffff; border-top: 1px solid #cbd5e1; z-index: 999; }',
          '}'
        ].join('\n');
      }

      /* === CONG CU 1: SPEC ARCHITECT WIZARD (DEEP REASONING 4 O) === */
      function buildSpecDraftOffline(cfg) {
        var name = String(cfg.name || 'Du An Web App Moi').trim();
        var pain = String(cfg.pain || '(Nguoi dung va noi dau cot loi can giai quyet)').trim();
        var stack = String(cfg.stack || 'Web Tinh Modular (HTML/CSS/Vanilla JS) + IndexedDB + Google Apps Script + Google Sheets (0 dong)').trim();
        var features = String(cfg.features || '1. Tinh nang loi 1\n2. Tinh nang loi 2\n3. Tinh nang loi 3').trim();
        var antiTxt = (cfg.incAnti && typeof MOD_20_BRAIN_PRO !== 'undefined')
          ? ('\n' + MOD_20_BRAIN_PRO.buildTop20AntiPatternsBlock(getBrainSnap().allAtoms))
          : '';
        var uxTxt = cfg.incUx ? ('\n' + buildUiUxAndMobileGuardrailsText(true)) : '';

        return [
          '# TAI LIEU DAC TA KIEN TRUC SAU (SPEC.md — DEEP REASONING)',
          '- Ten du an: ' + name,
          '- Ngay lap: ' + MOD_01_CORE_UTILS.nowIso().slice(0, 10),
          '- Ha tang & Rang buoc: ' + stack,
          '',
          '## 1. BAI TOAN COT LOI & PHAM VI V1 (CHONG OM DOM)',
          '- Doi tuong su dung & Noi dau: ' + pain,
          '- Chi giu dung cac tinh nang loi cho ban V1 (cac tinh nang phu day sang V2):',
          features,
          '',
          '## 2. LUONG NGUOI DUNG (USER FLOW TU LUC MO APP DEN LUC RA KET QUA)',
          '- Buoc 1 (Khoi tao / Empty State): Khi chua co du lieu, hien huong dan 1 nut bam ro rang + du lieu mau (neu can).',
          '- Buoc 2 (Thao tac chinh): Nhap/loc du lieu -> Xu ly -> Luu ben vung vao IndexedDB + Dong bo Cloud (neu bat).',
          '- Buoc 3 (Kiem chung & Xuat ket qua): Hien thong bao Toast ro rang (khong dung alert), giu nguyen du lieu sau khi nhan F5.',
          '',
          '## 3. HOP DONG DU LIEU (DATA SCHEMA & AN TOAN NANG CAP)',
          '- Khoa chinh bat buoc: UUID duy nhat + UpdatedAt (ISO) + IsDeleted (xoa mem).',
          '- Luat thep tuong thich nguoc: CAM xoa, doi ten hoac chen cot moi vao giua bang cu. Moi cot mo rong chi duoc noi vao CUOI bang.',
          '- Gioi han o Google Sheets: Cat an toan <= 45.000 ky tu/o; noi dung dai hon day ra file Drive va luu link.',
          '',
          '## 4. MA TRAN CA LOI BIEN (EDGE CASES BAT BUOC XU LY)',
          '- Du lieu rong (0 ban ghi) -> Hien Empty State, khong bao loi undefined.',
          '- Mat mang / GAS ban / API qua tai -> Tu thu lai co gioi han, bao loi bang Toast, khong mat du lieu nguoi dung dang nhap.',
          '- Du lieu qua dai (tieu de 300 ky tu, kho > 500 ban ghi) -> Cat chu gon, phan trang 20 muc/trang, bat lazy-load chong tran RAM.',
          '- Trung lap du lieu / Bam nut luu 2 lan lien tiep -> Khoa nut khi dang xu ly (isBusy) va kiem tra chong trung theo UUID/Hash.',
          '',
          '## 5. CAU TRUC THU MUC MODULAR (MOI FILE <= 150KB — 0 FILE RAC O ROOT)',
          '- GEMINI.md / CLAUDE.md (Hien phap du an <= 40 dong)',
          '- index.html (Khung giao dien sach, 0 chen CSS/JS dai)',
          '- css/styles.css (Design tokens + Responsive Mobile-First)',
          '- js/JS_Core.js (Tien ich dung chung: escapeHtml, Toast, Modal, Storage, AI Key Pool)',
          '- js/JS_Feature_1.js ... js/JS_Feature_N.js (Moi nghiep vu 1 file doc lap)',
          '- js/JS_Boot.js (Khoi dong + Bo tu kiem thu Smoke Tests)',
          '',
          '## 6. LO TRINH CHIA 3 PHASE DOC LAP (CODE CUON CHIEU — 0 VO APP)',
          '- Phase 1 (Khung xuong & Luu tru): Dung cay thu muc, JS_Core.js, Schema IndexedDB/Sheets, giao dien khung + Smoke Tests nen.',
          '- Phase 2 (Nghiep vu loi V1): Thi cong dung cac tinh nang loi V1 da chot, kiem thu tung tinh nang qua F5.',
          '- Phase 3 (AI, Xuat File, Mobile & Backup): Gan luong AI xoay vong Key, toi uu Mobile <768px, Backup/Restore JSON & chot ban V1.0.',
          uxTxt,
          antiTxt,
          '',
          '=== LENH KHOA TRUOC KHI CODE ===',
          'KHONG viet code ngay khi nhan tai lieu nay. Hay doc ky Spec tren, chi ra 3 rui ro an lon nhat (neu co), chot danh sach file se tao o Phase 1 va cho toi xac nhan "OK BAT DAU PHASE 1"!'
        ].join('\n');
      }

      function runAiDeepSpecWizard() {
        var cfg = readSpecForm();
        if (!cfg.name || !cfg.pain) {
          return MOD_01_CORE_UTILS.AppToast.show('Hãy điền ít nhất Ô 1 (Tên/Mục tiêu) và Ô 2 (Người dùng & Nỗi đau)!', 'warn');
        }
        var outEl = document.getElementById('wbSpecOutput');
        var btn = document.getElementById('btnWbSpecRunAi');
        if (btn) { btn.disabled = true; btn.textContent = 'AI Deep Reasoning đang kiến trúc Spec...'; }
        if (outEl) outEl.value = 'Đang chạy Deep Reasoning đối chiếu với kho Super Brain để sinh tài liệu SPEC.md hoàn chỉnh...';

        var snap = getBrainSnap();
        var topRules = (snap.allAtoms || []).filter(function (a) {
          return a && !a.IsDeleted && (a.BattleTested || a.DistilledBy === 'GEMINI_AI' || a.DistilledBy === 'PERSONAL_WAR_STORY');
        }).slice(0, 18).map(function (a) {
          return '[' + a.SourceCode + '] ' + a.AtomTitle + ': ' + String(a.AtomTakeaway || '').substring(0, 140);
        }).join('\n');

        var prompt = [
          'Bạn là Principal Software Architect thực hiện phân tích DEEP REASONING để lập TÀI LIỆU ĐẶC TẢ KIẾN TRÚC (SPEC.md) chuẩn mực trước khi code cho dự án sau:',
          '- Tên & Mục tiêu: ' + cfg.name,
          '- Đối tượng & Nỗi đau lõi: ' + cfg.pain,
          '- Hạ tầng & Ràng buộc cứng: ' + cfg.stack,
          '- Tính năng lõi V1: ' + cfg.features,
          '',
          'Hãy viết trọn bộ SPEC.md bằng tiếng Việt có dấu, rõ ràng, thực chiến, KHÔNG viết code, gồm đúng 6 mục:',
          '1. Phân tích sâu bài toán & Cắt gọn phạm vi V1 (cái gì LÀM ở V1, cái gì CẮT sang V2).',
          '2. Luồng màn hình & Trải nghiệm người dùng (từ Empty State -> Thao tác chính -> Kết quả).',
          '3. Thiết kế Database Schema chi tiết (tên bảng, danh sách cột theo đúng thứ tự, khóa chính UUID, luật tương thích ngược).',
          '4. 8 Ca Lỗi Biên (Edge Cases) nguy hiểm nhất và cách phòng thủ cụ thể.',
          '5. Cây thư mục Modular (mỗi file JS <= 150KB, trách nhiệm từng file).',
          '6. Lộ trình chia 3 Phase độc lập (mỗi Phase nêu rõ File tạo/sửa + 3 bài Smoke Test bắt buộc PASS).',
          cfg.incUx ? ('\nÁP DỤNG BẮT BUỘC:\n' + buildUiUxAndMobileGuardrailsText(false)) : '',
          topRules ? ('\nKINH NGHIỆM THỰC CHIẾN TỪ SUPER BRAIN CẦN TUÂN THỦ:\n' + topRules) : ''
        ].join('\n');

        MOD_03_AI_ADAPTER.callAI({ tier: 'SMART', maxTokens: 4800, timeoutMs: 95000, prompt: prompt }).then(function (r) {
          if (btn) { btn.disabled = false; btn.textContent = 'AI Deep Reasoning Viết Spec'; }
          var finalMd = String(r.text || '').trim();
          if (cfg.incAnti && typeof MOD_20_BRAIN_PRO !== 'undefined') {
            finalMd += '\n\n' + MOD_20_BRAIN_PRO.buildTop20AntiPatternsBlock(getBrainSnap().allAtoms);
          }
          state.lastSpecOutput = finalMd;
          if (outEl) outEl.value = finalMd;
          MOD_01_CORE_UTILS.AppToast.show('Đã hoàn tất SPEC.md Deep Reasoning! Hãy duyệt kỹ trước khi bắt đầu Phase 1.', 'ok');
        }).catch(function (err) {
          if (btn) { btn.disabled = false; btn.textContent = 'AI Deep Reasoning Viết Spec'; }
          if (outEl) outEl.value = 'Lỗi gọi AI: ' + err.message + '\n\n' + buildSpecDraftOffline(cfg);
        });
      }

      function readSpecForm() {
        return {
          name: String((document.getElementById('wbSpecName') && document.getElementById('wbSpecName').value) || '').trim(),
          pain: String((document.getElementById('wbSpecPain') && document.getElementById('wbSpecPain').value) || '').trim(),
          stack: String((document.getElementById('wbSpecStack') && document.getElementById('wbSpecStack').value) || '').trim(),
          features: String((document.getElementById('wbSpecFeatures') && document.getElementById('wbSpecFeatures').value) || '').trim(),
          incUx: Boolean(document.getElementById('wbSpecIncUx') && document.getElementById('wbSpecIncUx').checked),
          incAnti: Boolean(document.getElementById('wbSpecIncAnti') && document.getElementById('wbSpecIncAnti').checked)
        };
      }

      /* === CONG CU 3: CONTEXT ENGINEERING & TRINH SINH / NEN PROGRESS.md === */
      function buildProgressMdFromForm() {
        var proj = String((document.getElementById('wbCtxProj') && document.getElementById('wbCtxProj').value) || 'VAM Studio').trim();
        var done = String((document.getElementById('wbCtxDone') && document.getElementById('wbCtxDone').value) || '').trim();
        var filesNow = String((document.getElementById('wbCtxFiles') && document.getElementById('wbCtxFiles').value) || '').trim();
        var schemaLock = String((document.getElementById('wbCtxSchema') && document.getElementById('wbCtxSchema').value) || 'Giu nguyen 100% cot cu, chi them cot moi o cuoi bang').trim();
        var nextTask = String((document.getElementById('wbCtxNext') && document.getElementById('wbCtxNext').value) || '').trim();

        var draft = { proj: proj, done: done, filesNow: filesNow, schemaLock: schemaLock, nextTask: nextTask };
        MOD_01_CORE_UTILS.safeStorage.set(STORAGE_KEY_PROGRESS, JSON.stringify(draft));

        return [
          '# PROGRESS.md — BAN NEN NGU CANH DU AN (TIET KIEM 80% QUOTA KHI MO PHIEN CHAT MOI)',
          '- Du an & Phien ban hien tai: ' + proj,
          '- Cap nhat luc: ' + MOD_01_CORE_UTILS.nowIso().slice(0, 16).replace('T', ' '),
          '',
          '## 1. CAC PHASE / TINH NANG DA HOAN THANH (KHONG DUNG VAO PHAN NAY)',
          done || '- (Dien cac Phase da chay on dinh)',
          '',
          '## 2. PHAM VI FILE DUOC PHEP DOC & SUA O PHIEN NAY (LUAT 2-4 FILE)',
          filesNow || '- (Chi liet ke 2-4 file lien quan truc tiep)',
          '',
          '## 3. HOP DONG DU LIEU DANG KHOA (CAM PHA VO)',
          '- ' + schemaLock,
          '',
          '## 4. MUC TIEU DUY NHAT CUA PHIEN LAM VIEC NAY',
          nextTask || '- (Dien 1 nhiem vu cu the can hoan thanh)',
          '',
          '## 5. LUAT DIEU PHOI CONTEXT BAT BUOC',
          '- Chi doc dung cac file o Muc 2; khong quet tran lan toan bo thu muc.',
          '- Sua theo Diff toi thieu; sau khi xong tra ve ket qua kiem dinh 0 loi cu phap, 0 thieu DOM ID, Smoke Tests PASS.'
        ].join('\n');
      }

      function runAiCompressChatToProgress() {
        var rawLog = String((document.getElementById('wbCtxRawChat') && document.getElementById('wbCtxRawChat').value) || '').trim();
        if (rawLog.length < 60) {
          return MOD_01_CORE_UTILS.AppToast.show('Hãy dán đoạn lịch sử chat dài (hoặc ghi chú phiên làm việc) vào ô bên dưới để AI nén thành PROGRESS.md!', 'warn');
        }
        var outEl = document.getElementById('wbCtxOutput');
        var btn = document.getElementById('btnWbCtxAiCompress');
        if (btn) { btn.disabled = true; btn.textContent = 'AI đang nén lịch sử thành PROGRESS.md...'; }
        if (outEl) outEl.value = 'Đang nén ngữ cảnh xuống bản PROGRESS.md gọn dưới 40 dòng...';

        var prompt = [
          'Bạn là Chuyên gia Context Engineering. Hãy nén đoạn lịch sử làm việc / chat dài dưới đây thành đúng 1 file PROGRESS.md cực gọn (<= 40 dòng, tiếng Việt có dấu, không lan man) để người dùng mở 1 phiên chat AI hoàn toàn mới mà AI vẫn hiểu 100% bối cảnh và tiết kiệm 80% token:',
          'Gồm đúng 5 mục: 1) Trạng thái & Phiên bản hiện tại; 2) Những gì đã xong & ổn định (không sửa lại); 3) Đúng 2-4 file đang liên quan; 4) Quy ước dữ liệu/Schema & Lỗi vừa gặp cần tránh lặp lại; 5) Đúng 1 việc cần làm tiếp theo ngay lập tức.',
          '',
          rawLog.substring(0, 18000)
        ].join('\n');

        MOD_03_AI_ADAPTER.callAI({ tier: 'FAST', maxTokens: 1600, timeoutMs: 65000, prompt: prompt }).then(function (r) {
          if (btn) { btn.disabled = false; btn.textContent = 'AI Nén Lịch Sử Dài -> PROGRESS.md'; }
          state.lastProgressOutput = String(r.text || '').trim();
          if (outEl) outEl.value = state.lastProgressOutput;
          MOD_01_CORE_UTILS.AppToast.show('Đã nén xong file PROGRESS.md gọn sạch! Hãy copy dán đầu phiên chat mới.', 'ok');
        }).catch(function (err) {
          if (btn) { btn.disabled = false; btn.textContent = 'AI Nén Lịch Sử Dài -> PROGRESS.md'; }
          if (outEl) outEl.value = 'Lỗi gọi AI: ' + err.message;
        });
      }

      /* === CONG CU 4: KICH BAN GO LOI TAN GOC 5 BUOC (ROOT-CAUSE DEBUGGING) === */
      function buildRootCauseDebugPrompt() {
        var cat = String((document.getElementById('wbDbgCategory') && document.getElementById('wbDbgCategory').value) || 'DOM / Giao diện').trim();
        var sym = String((document.getElementById('wbDbgSymptom') && document.getElementById('wbDbgSymptom').value) || '').trim();
        var log = String((document.getElementById('wbDbgLog') && document.getElementById('wbDbgLog').value) || '').trim();
        var snip = String((document.getElementById('wbDbgSnippet') && document.getElementById('wbDbgSnippet').value) || '').trim();

        var snap = getBrainSnap();
        var warStories = (snap.allAtoms || []).filter(function (a) {
          return a && !a.IsDeleted && (a.SourceType === 'WAR_STORY' || a.AtomType === 'ANTIPATTERN');
        }).slice(0, 6).map(function (a) {
          return '- [' + a.SourceCode + '] ' + a.AtomTitle + ': ' + String(a.AtomTakeaway || '').substring(0, 150);
        });

        var out = [
          '=== SUPER PROMPT GO LOI TAN GOC 5 BUOC (ROOT-CAUSE DEBUGGING — KHONG SUA MU) ===',
          'Hay dong vai Senior Debugging Engineer xu ly triet de loi sau theo dung 5 buoc (KHONG doan mo, KHONG viet lai ca file):',
          '',
          '1. THONG TIN LOI THUC TE:',
          '- Nhom loi: ' + cat,
          '- Hien tuong (Bam gi -> Mong doi gi -> Thuc te ra gi): ' + (sym || '(Chua dien mo ta)'),
          log ? ('- Log F12 Console / Thong bao loi:\n' + log) : '- Log F12 Console: (Khong co)',
          snip ? ('- Doan code / Ten ham / Ten file nghi ngo:\n' + snip) : '',
          '',
          '2. YEU CAU BAT BUOC TRA LOI DUNG 5 BUOC:',
          '- Buoc 1 (Tai hien & Xac dinh diem gay): Chi ro chinh xac ten ham, dong code va dieu kien kich hoat loi.',
          '- Buoc 2 (Co lap Nguyen nhan goc — Root Cause): Giai thich ngan gon vi sao sinh ra loi nay (khong chi che dau trieu chung).',
          '- Buoc 3 (Kiem tra Tac dung phu): Sua cho nay co anh huong toi Tab khac, bien dung chung hay du lieu dang luu khong?',
          '- Buoc 4 (Ban va Diff toi thieu): Chi sua dung khoi code bi loi, kiem tra 0 loi ngoac, 0 bien chua khai bao, 0 thieu DOM ID.',
          '- Buoc 5 (Chong tai phat — Regression Guard): De xuat 1 bai Smoke Test nho de dam bao loi nay khong bao gio quay lai.',
          '',
          '3. LUAT 3 LUOT (3-STRIKE RULE): Neu day la lan sua thu 3 van chua dut diem -> DUNG SUA TIEP, chi ra cach quay ve moc Backup sach va thiet ke lai cach tiep can khac.'
        ];
        if (warStories.length > 0) {
          out.push('', '4. CAC LOI XUONG MAU DA TUNG GAP TRONG HE THONG (DOI CHIEU DE KHONG LAP LAI):');
          out = out.concat(warStories);
        }
        return out.filter(function (x) { return x !== undefined; }).join('\n');
      }

      function runAiRootCauseDiagnose() {
        var promptTxt = buildRootCauseDebugPrompt();
        var outEl = document.getElementById('wbDbgOutput');
        var btn = document.getElementById('btnWbDbgRunAi');
        if (btn) { btn.disabled = true; btn.textContent = 'AI đang chẩn đoán nguyên nhân gốc...'; }
        if (outEl) outEl.value = 'Đang gửi dữ liệu lỗi cho Gemini phân tích Root-Cause 5 bước...';

        MOD_03_AI_ADAPTER.callAI({ tier: 'SMART', maxTokens: 3200, timeoutMs: 85000, prompt: promptTxt }).then(function (r) {
          if (btn) { btn.disabled = false; btn.textContent = 'AI Chẩn Đoán Nguyên Nhân Gốc Ngay'; }
          state.lastDebugOutput = String(r.text || '').trim();
          if (outEl) outEl.value = state.lastDebugOutput;
          MOD_01_CORE_UTILS.AppToast.show('AI đã hoàn tất chẩn đoán Root-Cause 5 bước!', 'ok');
        }).catch(function (err) {
          if (btn) { btn.disabled = false; btn.textContent = 'AI Chẩn Đoán Nguyên Nhân Gốc Ngay'; }
          if (outEl) outEl.value = 'Lỗi gọi AI: ' + err.message + '\n\n' + promptTxt;
        });
      }

      /* === CONG CU 5: BO PHAU THUAT APP CU TU PHAT (LEGACY REFACTOR WORKBENCH — 5 BUOC) === */
      function analyzeLegacyCodeStaticXRay(filesList, pastedCode) {
        var items = (filesList || []).slice();
        if (pastedCode && pastedCode.trim().length > 20) {
          items.push({ name: 'pasted_legacy_code.html', size: pastedCode.length, text: pastedCode });
        }
        if (items.length === 0) return null;

        var totalBytes = 0, totalLines = 0, fnCount = 0, alertCount = 0, innerHtmlCount = 0, secretHits = 0;
        var oversizedFiles = [];
        var storageKeys = {};
        var domIds = {};
        var fnNames = [];

        items.forEach(function (f) {
          var txt = String(f.text || '');
          totalBytes += txt.length;
          totalLines += txt.split('\n').length;
          if (txt.length > 150000) oversizedFiles.push(f.name + ' (' + Math.round(txt.length / 1024) + ' KB)');

          var mFns = txt.match(/function\s+([A-Za-z_$][A-Za-z0-9_$]*)\s*\(/g) || [];
          fnCount += mFns.length;
          mFns.slice(0, 20).forEach(function (x) { fnNames.push(x.replace(/^function\s+|\($/g, '')); });

          alertCount += (txt.match(/\b(?:alert|confirm|prompt)\s*\(/g) || []).length;
          innerHtmlCount += (txt.match(/\.innerHTML\s*[+]?=/g) || []).length;
          secretHits += (txt.match(/(?:AIza[0-9A-Za-z_\-]{20,}|AQ\.[0-9A-Za-z_\-\.]{20,}|ghp_[0-9A-Za-z_]{20,})/g) || []).length;

          var reLs = /(?:localStorage\.(?:get|set)Item|safeStorage\.(?:get|set)|createObjectStore)\s*\(\s*['"]([^'"]+)['"]/g;
          var ml;
          while ((ml = reLs.exec(txt)) !== null) storageKeys[ml[1]] = true;

          var reId = /\bid="([^"]+)"/g;
          var mi;
          while ((mi = reId.exec(txt)) !== null) domIds[mi[1]] = true;
        });

        var risks = [];
        if (oversizedFiles.length > 0) risks.push('File phình to vượt ngưỡng 150 KB (dễ đơ AI & tràn RAM): ' + oversizedFiles.join(', '));
        if (items.length === 1 && totalLines > 500) risks.push('Dồn toàn bộ ứng dụng vào 1 file duy nhất (' + totalLines + ' dòng) — sửa tính năng A rất dễ vỡ tính năng B.');
        if (secretHits > 0) risks.push('NGUY HIỂM BẢO MẬT: Phát hiện ' + secretHits + ' chuỗi nghi là API Key viết cứng trong mã nguồn!');
        if (alertCount > 0) risks.push('Có ' + alertCount + ' lệnh alert()/confirm()/prompt() gây đứng luồng giao diện.');
        if (innerHtmlCount > 15) risks.push('Có ' + innerHtmlCount + ' điểm gán .innerHTML — cần rà soát chống XSS và tách hàm render sạch.');
        if (risks.length === 0) risks.push('Cấu trúc cơ bản khá gọn — cần khóa Hợp Đồng Dữ Liệu và bổ sung Smoke Tests trước khi scale-up.');

        return {
          fileCount: items.length,
          totalKb: Math.round(totalBytes / 1024),
          totalLines: totalLines,
          fnCount: fnCount,
          domIdCount: Object.keys(domIds).length,
          storageKeys: Object.keys(storageKeys),
          sampleFns: fnNames.slice(0, 25),
          oversizedFiles: oversizedFiles,
          alertCount: alertCount,
          innerHtmlCount: innerHtmlCount,
          secretHits: secretHits,
          risks: risks,
          items: items
        };
      }

      function buildLegacyRefactorPrompt(phaseMode, xray) {
        var appName = String((document.getElementById('wbRefAppName') && document.getElementById('wbRefAppName').value) || 'App Vibe Code Cũ').trim();
        var goal = String((document.getElementById('wbRefGoal') && document.getElementById('wbRefGoal').value) || 'Tách module gọn nhẹ, dễ nâng cấp tính năng mới mà không mất dữ liệu hay hỏng chức năng cũ').trim();

        var xraySummary = xray
          ? [
              '- Tổng quy mô: ' + xray.fileCount + ' file | ' + xray.totalKb + ' KB | ' + xray.totalLines + ' dòng | ' + xray.fnCount + ' hàm | ' + xray.domIdCount + ' DOM ID.',
              '- Khóa lưu trữ / Bảng dữ liệu phát hiện: ' + (xray.storageKeys.length ? xray.storageKeys.join(', ') : '(Chưa phát hiện tự động — yêu cầu AI rà thêm)'),
              '- Các điểm nợ kỹ thuật phát hiện tự động:\n  * ' + xray.risks.join('\n  * ')
            ].join('\n')
          : '- (Hãy đính kèm file mã nguồn cũ cùng câu lệnh này)';

        if (phaseMode === 'STEP1_INVENTORY') {
          return [
            '=== BO PHAU THUAT APP CU TU PHAT — LUOT 1: CHUP X-QUANG & TACH SPEC (CAM VIET CODE NGAY!) ===',
            'Tôi có ứng dụng cũ "' + appName + '" làm tự phát từ lúc mới tập Vibe Code nhưng đang chạy có dữ liệu thật.',
            'Mục tiêu cải tạo: ' + goal,
            '',
            'THÔNG SỐ X-QUANG TĨNH ĐÃ QUÉT:',
            xraySummary,
            '',
            'LUẬT THÉP: TUYỆT ĐỐI KHÔNG ĐẬP ĐI XÂY LẠI — KHÔNG VIẾT CODE Ở LƯỢT NÀY. Hãy thực hiện đúng 4 việc:',
            '1. BẢNG KIỂM KÊ 100% TÍNH NĂNG CŨ: Liệt kê đầy đủ mọi màn hình, nút bấm, luồng xử lý hiện có để làm thước đo cam kết không làm rụng tính năng nào.',
            '2. HỢP ĐỒNG DỮ LIỆU (DATA CONTRACT): Liệt kê toàn bộ tên bảng (IndexedDB / Google Sheets / localStorage) và tên trường đang lưu — cam kết giữ tương thích ngược 100%.',
            '3. TOP 5 ĐIỂM NỢ KỸ THUẬT NGUY HIỂM NHẤT cần xử lý ưu tiên.',
            '4. LỘ TRÌNH BÓC TÁCH TỪNG NHỊP (STRANGLER PATTERN 3-4 NHỊP): Nhịp 1 chỉ tách CSS + Core Utils; Nhịp 2 tách Module A; Nhịp 3 tách Module B... sao cho sau MỖI nhịp app vẫn chạy bình thường 100% như bản gốc.',
            'Chờ tôi xác nhận "OK, THỰC HIỆN NHỊP 1" rồi mới viết code!'
          ].join('\n');
        }

        var waveLabels = {
          WAVE1_CSS_CORE: 'NHỊP 1: CHỈ tách toàn bộ CSS ra css/styles.css và các hàm tiện ích dùng chung (escapeHtml, Toast, Modal, Storage, AI Caller) ra js/JS_Core.js. GIỮ NGUYÊN 100% logic các chức năng còn lại để test chạy y hệt bản cũ.',
          WAVE2_MODULE_SPLIT: 'NHỊP 2: CHỈ bóc tách 1 nghiệp vụ / Tab lớn nhất ra thành 1 file js/JS_Module_X.js độc lập (dùng IIFE namespace rõ ràng, export hàm sạch). Không đụng vào các Tab khác đang chạy ổn.',
          WAVE3_QA_UI: 'NHỊP 3: Gắn bộ Smoke Tests tự kiểm định, dọn gọn thanh công cụ (tối đa 2 nút chính, gom nút phụ vào menu), khóa Responsive Mobile <768px và xuất file GEMINI.md chốt luật bảo trì lâu dài.'
        };
        return [
          '=== BO PHAU THUAT APP CU TU PHAT — THI CONG BÓC TÁCH AN TOÀN (0 BREAK CODE) ===',
          '- Ứng dụng: ' + appName,
          '- Nhiệm vụ duy nhất của lượt này: ' + (waveLabels[phaseMode] || waveLabels.WAVE1_CSS_CORE),
          '',
          'RÀNG BUỘC SỐNG CÒN:',
          '1. Đã đóng băng bản sao Backup trước khi chạy nhịp này — giữ nguyên 100% tên cột dữ liệu, khóa localStorage/IndexedDB và DOM ID đang dùng.',
          '2. Bàn giao file hoàn chỉnh 100% (cấm viết tắt "...giữ nguyên phần còn lại...").',
          '3. Tự kiểm định trước khi trả lời: 0 lỗi ngoặc cú pháp, 0 gọi hàm chưa export, 0 thiếu DOM ID, 0 hardcode API Key.',
          '4. Kèm đúng 3 bước kiểm chứng thực tế để tôi xác nhận nhịp này chạy mượt y hệt bản cũ rồi mới sang nhịp tiếp theo.'
        ].join('\n');
      }

      /* === CONG CU 6: TRINH KIEM TRA HOP DONG DU LIEU (SCHEMA DIFF GUARD — 0D CHINH XAC 100%) === */
      function parseSchemaColumnsInput(rawStr) {
        var s = String(rawStr || '').trim();
        if (!s) return [];
        // Truong hop 1: JSON object hoac JSON array
        if (s[0] === '{' || s[0] === '[') {
          try {
            var parsed = JSON.parse(s);
            if (Array.isArray(parsed)) {
              if (parsed.length > 0 && typeof parsed[0] === 'object' && parsed[0] !== null) return Object.keys(parsed[0]);
              return parsed.map(function (x) { return String(x || '').trim(); }).filter(Boolean);
            }
            if (parsed && typeof parsed === 'object') return Object.keys(parsed);
          } catch (e) {}
        }
        // Truong hop 2: Copy tu hang 1 Google Sheets (ngan cach Tab / phay / xuong dong / dau nhay)
        var cleaned = s.replace(/['"\[\]]/g, '');
        return cleaned.split(/[\t,\r\n;]+/).map(function (x) { return x.trim(); }).filter(Boolean);
      }

      function compareSchemasContract(oldColsInput, newColsInput) {
        var oldCols = Array.isArray(oldColsInput) ? oldColsInput : parseSchemaColumnsInput(oldColsInput);
        var newCols = Array.isArray(newColsInput) ? newColsInput : parseSchemaColumnsInput(newColsInput);

        var errors = [];
        var warnings = [];
        var addedTrailing = [];

        if (oldCols.length === 0 || newCols.length === 0) {
          return {
            verdict: 'INVALID',
            safe: false,
            oldCount: oldCols.length,
            newCount: newCols.length,
            errors: ['Vui lòng nhập đầy đủ cả Schema Cũ và Schema Mới để kiểm tra.'],
            warnings: [],
            addedTrailing: []
          };
        }

        // Kiem tra trung cot trong Schema Moi
        var seenNew = {};
        newCols.forEach(function (c, i) {
          var k = c.toLowerCase();
          if (seenNew[k] !== undefined) warnings.push('Cột "' + c + '" bị trùng lặp tại vị trí #' + (seenNew[k] + 1) + ' và #' + (i + 1) + '.');
          else seenNew[k] = i;
        });

        // Kiem tra 100% cot cu phai giu nguyen ten VA dung vi tri (0 -> oldCols.length - 1)!
        var newPosMap = {};
        newCols.forEach(function (c, idx) { newPosMap[c] = idx; });

        for (var i = 0; i < oldCols.length; i++) {
          var oc = oldCols[i];
          var ncAtSameIdx = newCols[i];
          if (newPosMap[oc] === undefined) {
            if (ncAtSameIdx && oldCols.indexOf(ncAtSameIdx) === -1) {
              errors.push('[PHÁ CỘT #' + (i + 1) + '] Cột cũ "' + oc + '" đã bị ĐỔI TÊN thành "' + ncAtSameIdx + '" hoặc bị xóa (sẽ làm hỏng code đọc dữ liệu cũ!).');
            } else {
              errors.push('[XÓA CỘT #' + (i + 1) + '] Cột cũ "' + oc + '" đã bị XÓA khỏi Schema mới (nguy cơ mất dữ liệu thật!).');
            }
          } else if (newPosMap[oc] !== i) {
            errors.push('[LỆCH VỊ TRÍ CỘT] Cột cũ "' + oc + '" bị đẩy từ vị trí #' + (i + 1) + ' sang #' + (newPosMap[oc] + 1) + ' (có cột mới bị chèn vào giữa làm lệch toàn bộ dữ liệu Google Sheets!).');
          }
        }

        // Kiem tra cac cot moi noi o cuoi
        for (var j = oldCols.length; j < newCols.length; j++) {
          if (oldCols.indexOf(newCols[j]) === -1) {
            addedTrailing.push('#' + (j + 1) + ' ' + newCols[j]);
          }
        }

        var isSafe = errors.length === 0;
        return {
          verdict: isSafe ? (warnings.length > 0 ? 'WARN' : 'SAFE') : 'DANGER',
          safe: isSafe,
          oldCount: oldCols.length,
          newCount: newCols.length,
          errors: errors,
          warnings: warnings,
          addedTrailing: addedTrailing,
          oldCols: oldCols,
          newCols: newCols
        };
      }

      /* === RENDER GIAO DIEN NGAN 8 (XUONG VU KHI VIBE CODE — 6 CONG CU GON SACH) === */
      function switchTool(toolKey) {
        state.activeTool = toolKey || 'spec';
        render();
      }

      function render() {
        var root = document.getElementById('tab9PaneWorkbench');
        if (!root) return;

        var toolBtns = root.querySelectorAll('[data-wb-tool]');
        for (var i = 0; i < toolBtns.length; i++) {
          var k = toolBtns[i].getAttribute('data-wb-tool');
          toolBtns[i].className = (k === state.activeTool) ? 'btn btn-primary' : 'btn';
        }

        var panes = ['spec', 'uiux', 'context', 'debug', 'refactor', 'schema'];
        panes.forEach(function (pk) {
          var el = document.getElementById('wbPane_' + pk);
          if (el) el.style.display = (pk === state.activeTool) ? 'block' : 'none';
        });

        if (state.activeTool === 'uiux') {
          var uBox = document.getElementById('wbUiUxPreviewBox');
          if (uBox) uBox.textContent = buildUiUxAndMobileGuardrailsText(true);
        }
        if (state.activeTool === 'context') {
          var cBox = document.getElementById('wbCtxOutput');
          if (cBox && !cBox.value) cBox.value = buildProgressMdFromForm();
        }
      }

      function bindControls() {
        var root = document.getElementById('tab9PaneWorkbench');
        if (!root) return;

        var toolBtns = root.querySelectorAll('[data-wb-tool]');
        for (var i = 0; i < toolBtns.length; i++) {
          toolBtns[i].onclick = function () { switchTool(this.getAttribute('data-wb-tool')); };
        }

        // 1. Spec Architect Wizard
        var bSpec0 = document.getElementById('btnWbSpecBuild0d');
        if (bSpec0) {
          bSpec0.onclick = function () {
            var md = buildSpecDraftOffline(readSpecForm());
            state.lastSpecOutput = md;
            var o = document.getElementById('wbSpecOutput');
            if (o) o.value = md;
            MOD_01_CORE_UTILS.AppToast.show('Đã sinh bản khung SPEC.md chuẩn Deep Reasoning (0đ)!', 'ok');
          };
        }
        var bSpecAi = document.getElementById('btnWbSpecRunAi');
        if (bSpecAi) bSpecAi.onclick = runAiDeepSpecWizard;
        var bSpecCp = document.getElementById('btnWbSpecCopy');
        if (bSpecCp) {
          bSpecCp.onclick = function () {
            var txt = (document.getElementById('wbSpecOutput') && document.getElementById('wbSpecOutput').value) || '';
            if (!txt.trim()) return MOD_01_CORE_UTILS.AppToast.show('Hãy bấm tạo SPEC trước!', 'warn');
            MOD_01_CORE_UTILS.copyPlainText(txt, 'Đã Copy trọn bộ SPEC.md Deep Reasoning!');
          };
        }
        var bSpecDl = document.getElementById('btnWbSpecDl');
        if (bSpecDl) {
          bSpecDl.onclick = function () {
            var txt = (document.getElementById('wbSpecOutput') && document.getElementById('wbSpecOutput').value) || '';
            if (!txt.trim()) return MOD_01_CORE_UTILS.AppToast.show('Hãy bấm tạo SPEC trước!', 'warn');
            triggerDownload('SPEC_' + MOD_01_CORE_UTILS.nowIso().slice(0, 10) + '.md', txt, 'text/markdown;charset=utf-8');
          };
        }

        // 2. UI/UX Anti-Slop & Mobile-First
        var bUxCp = document.getElementById('btnWbUiUxCopyAll');
        if (bUxCp) {
          bUxCp.onclick = function () {
            MOD_01_CORE_UTILS.copyPlainText(buildUiUxAndMobileGuardrailsText(true), 'Đã Copy Bộ Luật UI/UX Chống AI Slop + Mobile-First để dán kèm Prompt!');
          };
        }
        var bUxCss = document.getElementById('btnWbUiUxDlCss');
        if (bUxCss) {
          bUxCss.onclick = function () {
            triggerDownload('mobile_first_starter.css', buildMobileFirstStarterCss(), 'text/css;charset=utf-8');
            MOD_01_CORE_UTILS.AppToast.show('Đã tải mobile_first_starter.css!', 'ok');
          };
        }
        var bUxMd = document.getElementById('btnWbUiUxDlMd');
        if (bUxMd) {
          bUxMd.onclick = function () {
            triggerDownload('UI_UX_GUARDRAILS.md', buildUiUxAndMobileGuardrailsText(true), 'text/markdown;charset=utf-8');
          };
        }

        // 3. Context Engineering & PROGRESS.md
        try {
          var savedDraft = JSON.parse(MOD_01_CORE_UTILS.safeStorage.get(STORAGE_KEY_PROGRESS, 'null'));
          if (savedDraft) {
            if (document.getElementById('wbCtxProj')) document.getElementById('wbCtxProj').value = savedDraft.proj || '';
            if (document.getElementById('wbCtxDone')) document.getElementById('wbCtxDone').value = savedDraft.done || '';
            if (document.getElementById('wbCtxFiles')) document.getElementById('wbCtxFiles').value = savedDraft.filesNow || '';
            if (document.getElementById('wbCtxSchema')) document.getElementById('wbCtxSchema').value = savedDraft.schemaLock || '';
            if (document.getElementById('wbCtxNext')) document.getElementById('wbCtxNext').value = savedDraft.nextTask || '';
          }
        } catch (e) {}

        var bCtx0 = document.getElementById('btnWbCtxBuild0d');
        if (bCtx0) {
          bCtx0.onclick = function () {
            var md = buildProgressMdFromForm();
            state.lastProgressOutput = md;
            var o = document.getElementById('wbCtxOutput');
            if (o) o.value = md;
            MOD_01_CORE_UTILS.AppToast.show('Đã tạo PROGRESS.md chuẩn tiết kiệm 80% token!', 'ok');
          };
        }
        var bCtxAi = document.getElementById('btnWbCtxAiCompress');
        if (bCtxAi) bCtxAi.onclick = runAiCompressChatToProgress;
        var bCtxCp = document.getElementById('btnWbCtxCopy');
        if (bCtxCp) {
          bCtxCp.onclick = function () {
            var txt = (document.getElementById('wbCtxOutput') && document.getElementById('wbCtxOutput').value) || buildProgressMdFromForm();
            MOD_01_CORE_UTILS.copyPlainText(txt, 'Đã Copy PROGRESS.md! Dán lên đầu phiên chat mới để tiếp tục mượt mà.');
          };
        }
        var bCtxDl = document.getElementById('btnWbCtxDl');
        if (bCtxDl) {
          bCtxDl.onclick = function () {
            var txt = (document.getElementById('wbCtxOutput') && document.getElementById('wbCtxOutput').value) || buildProgressMdFromForm();
            triggerDownload('PROGRESS.md', txt, 'text/markdown;charset=utf-8');
          };
        }

        // 4. Root-Cause Debugging Playbook
        var bDbg0 = document.getElementById('btnWbDbgBuildPrompt');
        if (bDbg0) {
          bDbg0.onclick = function () {
            var pr = buildRootCauseDebugPrompt();
            state.lastDebugOutput = pr;
            var o = document.getElementById('wbDbgOutput');
            if (o) o.value = pr;
            MOD_01_CORE_UTILS.AppToast.show('Đã đóng gói Prompt Gỡ Lỗi Tận Gốc 5 Bước!', 'ok');
          };
        }
        var bDbgAi = document.getElementById('btnWbDbgRunAi');
        if (bDbgAi) bDbgAi.onclick = runAiRootCauseDiagnose;
        var bDbgCp = document.getElementById('btnWbDbgCopy');
        if (bDbgCp) {
          bDbgCp.onclick = function () {
            var txt = (document.getElementById('wbDbgOutput') && document.getElementById('wbDbgOutput').value) || buildRootCauseDebugPrompt();
            MOD_01_CORE_UTILS.copyPlainText(txt, 'Đã Copy Prompt Gỡ Lỗi 5 Bước!');
          };
        }

        // 5. Legacy Refactor Workbench
        var fRefInp = document.getElementById('wbRefFilesInp');
        if (fRefInp) {
          fRefInp.onchange = function (ev) {
            var fList = ev.target.files;
            if (!fList || fList.length === 0) return;
            state.loadedLegacyFiles = [];
            var done = 0;
            var maxFiles = Math.min(fList.length, 15);
            for (var fi = 0; fi < maxFiles; fi++) {
              (function (fileObj) {
                var rd = new FileReader();
                rd.onload = function () {
                  state.loadedLegacyFiles.push({ name: fileObj.name, size: fileObj.size, text: String(rd.result || '') });
                  done++;
                  if (done === maxFiles) {
                    var lbl = document.getElementById('wbRefLoadedFilesLbl');
                    if (lbl) lbl.textContent = 'Đã nạp ' + state.loadedLegacyFiles.length + ' file (' + state.loadedLegacyFiles.map(function (x) { return x.name; }).join(', ') + ')';
                    MOD_01_CORE_UTILS.AppToast.show('Đã nạp ' + state.loadedLegacyFiles.length + ' file code cũ! Bấm "Quét X-Quang & Lập Kế Hoạch Phẫu Thuật".', 'ok');
                  }
                };
                rd.readAsText(fileObj, 'UTF-8');
              })(fList[fi]);
            }
          };
        }

        var bRefScan = document.getElementById('btnWbRefScanXray');
        if (bRefScan) {
          bRefScan.onclick = function () {
            var pasted = String((document.getElementById('wbRefPasteCode') && document.getElementById('wbRefPasteCode').value) || '');
            var xray = analyzeLegacyCodeStaticXRay(state.loadedLegacyFiles, pasted);
            var sumBox = document.getElementById('wbRefXraySummaryBox');
            if (!xray) {
              return MOD_01_CORE_UTILS.AppToast.show('Hãy chọn file code cũ (.html/.js/.css/.gs) hoặc dán mã nguồn vào ô trước!', 'warn');
            }
            var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
            if (sumBox) {
              sumBox.style.display = 'block';
              sumBox.innerHTML =
                '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px;">' +
                  '<span class="badge badge-blue">Số file: ' + xray.fileCount + '</span>' +
                  '<span class="badge">Tổng: ' + xray.totalKb + ' KB (' + xray.totalLines + ' dòng)</span>' +
                  '<span class="badge">Số hàm: ' + xray.fnCount + '</span>' +
                  '<span class="badge">DOM ID: ' + xray.domIdCount + '</span>' +
                  '<span class="badge ' + (xray.secretHits > 0 ? 'badge-red' : 'badge-green') + '">Nghi lộ API Key: ' + xray.secretHits + '</span>' +
                '</div>' +
                '<div style="font-size:12px;margin-bottom:4px;"><strong>Khóa lưu trữ / Bảng dữ liệu phát hiện:</strong> ' + esc(xray.storageKeys.length ? xray.storageKeys.join(', ') : '(Chưa phát hiện tự động)') + '</div>' +
                '<div style="font-size:12px;color:#991b1b;"><strong>Điểm nợ kỹ thuật phát hiện tự động:</strong><br>• ' + xray.risks.map(esc).join('<br>• ') + '</div>';
            }
            var mode = (document.getElementById('wbRefPhaseSel') && document.getElementById('wbRefPhaseSel').value) || 'STEP1_INVENTORY';
            var pr = buildLegacyRefactorPrompt(mode, xray);
            state.lastRefactorOutput = pr;
            var outEl = document.getElementById('wbRefOutput');
            if (outEl) outEl.value = pr;
            MOD_01_CORE_UTILS.AppToast.show('Đã chụp X-Quang xong ' + xray.fileCount + ' file & sinh Prompt Phẫu Thuật An Toàn!', 'ok');
          };
        }

        var bRefAi = document.getElementById('btnWbRefRunAi');
        if (bRefAi) {
          bRefAi.onclick = function () {
            var pasted = String((document.getElementById('wbRefPasteCode') && document.getElementById('wbRefPasteCode').value) || '');
            var xray = analyzeLegacyCodeStaticXRay(state.loadedLegacyFiles, pasted);
            if (!xray) return MOD_01_CORE_UTILS.AppToast.show('Hãy nạp file hoặc dán code cũ trước!', 'warn');
            var btn = this;
            var outEl = document.getElementById('wbRefOutput');
            btn.disabled = true; btn.textContent = 'AI đang kiểm kê & lập kế hoạch Strangler...';
            var codePreview = xray.items.map(function (f) {
              return '=== FILE: ' + f.name + ' (' + Math.round(f.size / 1024) + ' KB) ===\n' + f.text.substring(0, 7500);
            }).join('\n\n').substring(0, 22000);
            var pr = buildLegacyRefactorPrompt('STEP1_INVENTORY', xray) + '\n\n=== TRÍCH ĐOẠN MÃ NGUỒN CŨ ===\n' + codePreview;
            MOD_03_AI_ADAPTER.callAI({ tier: 'SMART', maxTokens: 4200, timeoutMs: 95000, prompt: pr }).then(function (r) {
              btn.disabled = false; btn.textContent = 'Chạy AI Kiểm Kê 5 Bước Ngay';
              state.lastRefactorOutput = String(r.text || '').trim();
              if (outEl) outEl.value = state.lastRefactorOutput;
              MOD_01_CORE_UTILS.AppToast.show('AI đã lập xong Bản Kiểm Kê & Lộ Trình Bóc Tách An Toàn!', 'ok');
            }).catch(function (err) {
              btn.disabled = false; btn.textContent = 'Chạy AI Kiểm Kê 5 Bước Ngay';
              if (outEl) outEl.value = 'Lỗi gọi AI: ' + err.message;
            });
          };
        }

        var bRefCp = document.getElementById('btnWbRefCopy');
        if (bRefCp) {
          bRefCp.onclick = function () {
            var txt = (document.getElementById('wbRefOutput') && document.getElementById('wbRefOutput').value) || '';
            if (!txt.trim()) return MOD_01_CORE_UTILS.AppToast.show('Chưa có kết quả để Copy!', 'warn');
            MOD_01_CORE_UTILS.copyPlainText(txt, 'Đã Copy hồ sơ / Prompt Phẫu Thuật App Cũ!');
          };
        }

        // 6. Schema Diff Guard
        var selVamSch = document.getElementById('wbSchemaVamPresetSel');
        if (selVamSch) {
          selVamSch.onchange = function () {
            var key = this.value;
            if (!key || !VAM_BUILTIN_SCHEMAS[key]) return;
            var cols = VAM_BUILTIN_SCHEMAS[key].join(', ');
            var o1 = document.getElementById('wbSchemaOldInp');
            var o2 = document.getElementById('wbSchemaNewInp');
            if (o1) o1.value = cols;
            if (o2 && !o2.value.trim()) o2.value = cols + ', NewColumnExample';
            MOD_01_CORE_UTILS.AppToast.show('Đã nạp Schema chuẩn của bảng ' + key + ' (' + VAM_BUILTIN_SCHEMAS[key].length + ' cột)!', 'info');
          };
        }

        var bSchRun = document.getElementById('btnWbSchemaCompare');
        if (bSchRun) {
          bSchRun.onclick = function () {
            var oldRaw = String((document.getElementById('wbSchemaOldInp') && document.getElementById('wbSchemaOldInp').value) || '');
            var newRaw = String((document.getElementById('wbSchemaNewInp') && document.getElementById('wbSchemaNewInp').value) || '');
            var rep = compareSchemasContract(oldRaw, newRaw);
            state.lastSchemaReport = rep;
            var box = document.getElementById('wbSchemaResultBox');
            if (!box) return;
            var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
            var bg = rep.verdict === 'SAFE' ? '#f0fdf4' : (rep.verdict === 'WARN' ? '#fffbeb' : '#fef2f2');
            var bd = rep.verdict === 'SAFE' ? '#86efac' : (rep.verdict === 'WARN' ? '#fcd34d' : '#fca5a5');
            var titleClr = rep.verdict === 'SAFE' ? '#166534' : (rep.verdict === 'WARN' ? '#92400e' : '#991b1b');
            var titleLbl = rep.verdict === 'SAFE'
              ? 'AN TOÀN 100% — TƯƠNG THÍCH NGƯỢC HOÀN TOÀN (KHÔNG LỆCH CỘT CŨ!)'
              : (rep.verdict === 'WARN' ? 'CẢNH BÁO NHẸ — KIỂM TRA TRÙNG TÊN CỘT' : 'CẢNH BÁO ĐỎ — PHÁ VỠ HỢP ĐỒNG DỮ LIỆU (CẤM DEPLOY!)');

            box.style.display = 'block';
            box.style.background = bg;
            box.style.borderColor = bd;
            box.innerHTML =
              '<h4 style="margin:0 0 6px 0;color:' + titleClr + ';">' + titleLbl + '</h4>' +
              '<div style="font-size:12px;margin-bottom:6px;">Cột cũ: <strong>' + rep.oldCount + '</strong> | Cột mới: <strong>' + rep.newCount + '</strong>' +
                (rep.addedTrailing.length > 0 ? (' | Cột mới nối ở cuối (Hợp lệ): <strong style="color:#047857;">' + esc(rep.addedTrailing.join(', ')) + '</strong>') : '') +
              '</div>' +
              (rep.errors.length > 0 ? ('<div style="font-size:12.5px;color:#991b1b;font-weight:700;margin-bottom:6px;">Lỗi chí mạng:<br>• ' + rep.errors.map(esc).join('<br>• ') + '</div>') : '') +
              (rep.warnings.length > 0 ? ('<div style="font-size:12px;color:#92400e;margin-bottom:6px;">Cảnh báo:<br>• ' + rep.warnings.map(esc).join('<br>• ') + '</div>') : '') +
              '<button type="button" class="btn btn-primary" id="btnWbSchemaCopyRule" style="padding:4px 10px;font-size:11.5px;">Copy Lệnh Khóa Hợp Đồng Schema Gửi AI</button>';

            var bCpRule = document.getElementById('btnWbSchemaCopyRule');
            if (bCpRule) {
              bCpRule.onclick = function () {
                var ruleTxt = 'HOP DONG DU LIEU BAT BUOC (CAM PHA COT):\n- Giu nguyen chinh xac 100% thu tu ' + rep.oldCount + ' cot cu: ' + (rep.oldCols || []).join(', ') + '\n- Chi duoc noi cot moi vao CUOI bang, cam xoa/doi ten/chen giua!';
                MOD_01_CORE_UTILS.copyPlainText(ruleTxt, 'Đã Copy Lệnh Khóa Hợp Đồng Dữ Liệu gửi AI!');
              };
            }
          };
        }
      }

      return {
        init: function () { bindControls(); render(); return Promise.resolve(); },
        render: render,
        switchTool: switchTool,
        buildUiUxAndMobileGuardrailsText: buildUiUxAndMobileGuardrailsText,
        buildMobileFirstStarterCss: buildMobileFirstStarterCss,
        buildSpecDraftOffline: buildSpecDraftOffline,
        buildRootCauseDebugPrompt: buildRootCauseDebugPrompt,
        analyzeLegacyCodeStaticXRay: analyzeLegacyCodeStaticXRay,
        parseSchemaColumnsInput: parseSchemaColumnsInput,
        compareSchemasContract: compareSchemasContract,
        VAM_BUILTIN_SCHEMAS: VAM_BUILTIN_SCHEMAS
      };
    })();
    /* === MODULE MOD_21_VIBE_WORKBENCH END === */
