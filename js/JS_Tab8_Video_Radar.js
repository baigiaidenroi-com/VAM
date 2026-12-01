/* =========================================================================
     * === MODULE MOD_14_TAB8_VIDEO_RADAR START ===
     * TAB 8: VIDEO RADAR DA NEN TANG (V2.3.0 PHASE 1)
     * - 1-Click Quet da nen tang: YouTube (2-Stage chinh xac tung giay + xoay vong da Key),
     *   Google Drive (Drive API v3 + Quet de quy Thu muc khoa hoc + Google Dork),
     *   Dailymotion (0 Key), Vimeo (BYOK), FB Video (tu Tab 2) & link nhanh TikTok/FB Watch
     * - Smart Video Player: Popup Lite Facade (dong la huy RAM) + Inline Iframe + Link Goc
     * - Tick tung Video & Tick All -> 1-Click Luu Ve May (.BAT yt-dlp + .HTML Offline)
     *   + Upload Truc Tiep Len Drive 0H (01_BY_TOPIC / Chu de / YYYY-MM / Nen tang + _MASTER_VIDEO_INDEX.html)
     * ========================================================================= */
    var MOD_14_TAB8_VIDEO_RADAR = (function () {
      var PRESET_TOPICS = [
        '01_Vibe_Code_Workflow',
        '02_AI_Agent_MCP_Automation',
        '03_Cursor_ClaudeCode_Gemini',
        '04_EdTech_EMI_CLIL',
        '05_Medical_Clinical',
        '99_General_Topics'
      ];

      var PIPELINE_LABELS = {
        NEW: 'Chưa xem',
        NBLM_ADDED: 'Đã nạp NotebookLM',
        EXTRACTED: 'Đã rút kiến thức',
        SKIPPED: 'Bỏ qua'
      };


      /* === V4.8.0: SUA LOI THOI LUONG 1899 + CUSTOM DRIVE LINK + COLAB CLOUD 0-BYTE SSD + DEEP-DIVE NOTEBOOKLM === */
      function formatSecondsToCleanLabel(sec) {
        var s = Math.max(0, Math.floor(Number(sec || 0)));
        if (!s) return '00:00';
        var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
        var p = function (n) { return n < 10 ? ('0' + n) : String(n); };
        return h > 0 ? (h + ':' + p(m) + ':' + p(r)) : (p(m) + ':' + p(r));
      }

      function sanitizeDurationLabel(rawLabel, durSec) {
        var sec = Number(durSec || 0);
        if (sec > 0) return formatSecondsToCleanLabel(sec);
        var str = String(rawLabel || '').trim().replace(/^'+/, '');
        if (!str) return '00:00';
        if (/1899|1900|GMT[\+\-]/i.test(str)) {
          var m = str.match(/(\d{1,2}):(\d{2}):(\d{2})/);
          if (m) {
            if (m[3] === '00') return m[1] + ':' + m[2];
            return m[1] + ':' + m[2] + ':' + m[3];
          }
          return '00:00';
        }
        return str;
      }

      function extractDriveFolderIdClient(urlOrId) {
        var s = String(urlOrId || '').trim();
        if (!s) return '';
        var m = s.match(/\/folders\/([A-Za-z0-9_\-]{10,})/) || s.match(/[?&]id=([A-Za-z0-9_\-]{10,})/);
        if (m) return m[1];
        if (/^[A-Za-z0-9_\-]{15,60}$/.test(s)) return s;
        return '';
      }

      function loadCustomDriveUrl() {
        return String(MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.TAB8_CUSTOM_DRIVE_URL, '') || '').trim();
      }

      function saveCustomDriveUrl(val) {
        MOD_01_CORE_UTILS.safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.TAB8_CUSTOM_DRIVE_URL, String(val || '').trim());
      }

      function buildNotebookLmDeepDiveMasterPrompt(videosArr) {
        var list = Array.isArray(videosArr) ? videosArr : [];
        var titlesHint = list.slice(0, 15).map(function (v, i) {
          return (i + 1) + '. ' + v.Title + ' (' + sanitizeDurationLabel(v.DurationLabel, v.DurationSec) + ')';
        }).join('\n');
        return [
          'Bạn là Chuyên gia Nghiên cứu & Kiến trúc sư Hệ thống. Dựa 100% vào toàn bộ nguồn Video/Transcript trong Notebook này, hãy thực hiện PHÂN TÍCH DEEP-DIVE 5 LỚP (tiếng Việt thuần sạch, chi tiết tối đa, TUYỆT ĐỐI không bỏ sót chi tiết kỹ thuật quan trọng, trích dẫn rõ video nguồn):',
          '',
          '=== LỚP 1: BẢN CHẤT CỐT LÕI & MÔ HÌNH TƯ DUY (MENTAL MODELS) ===',
          '- Các tác giả đang giải quyết bài toán cốt lõi gì? Nguyên lý kiến trúc/tư duy nào làm nên sự khác biệt giữa cách làm nghiệp dư và chuyên gia?',
          '',
          '=== LỚP 2: QUY TRÌNH THỰC CHIẾN TỪNG BƯỚC (SOP + MỐC GIÂY VÀNG) ===',
          '- Lập hướng dẫn cầm tay chỉ việc từ Bước 1 -> Bước N để áp dụng được ngay. Ghi rõ các mốc giây quan trọng [MM:SS] hoặc tên video tương ứng.',
          '',
          '=== LỚP 3: KHO VŨ KHÍ ẨN TRONG VIDEO (GOM SẠCH 100%) ===',
          '- Liệt kê toàn bộ Prompt, System Rules, cấu trúc thư mục, lệnh Terminal/CLI, tên GitHub Repo, công cụ miễn phí vs trả phí được nhắc tới (giữ nguyên tên tiếng Anh chính xác).',
          '',
          '=== LỚP 4: PHẢN BIỆN, ĐIỂM MÙ & BẪY THỰC TẾ ===',
          '- Điểm nào tác giả nói lướt/tô hồng? Chi phí API ẩn, yêu cầu phần cứng (RAM/GPU) hay lỗi vặt nào sẽ gặp nếu làm trên laptop phổ thông 0 đồng? Các video có điểm nào mâu thuẫn nhau không?',
          '',
          '=== LỚP 5: BẢN ĐỒ ÁP DỤNG NGAY (ACTION PLAN 3 BƯỚC) ===',
          '- Chốt 3 hành động cụ thể làm được ngay trong 1–2 giờ tới để nâng cấp hệ thống / công việc thực tế + 5 câu hỏi kiểm tra độ hiểu sâu.',
          titlesHint ? ('\n(Danh sách ' + list.length + ' video mục tiêu:\n' + titlesHint + ')') : ''
        ].join('\n');
      }

      /* SINH GOOGLE COLAB NOTEBOOK (.ipynb) 1-CLICK: 0 BYTE O CUNG LAPTOP! */
      function buildColabCloudArchiveNotebook(videos, topicName, customDriveUrl) {
        var safeTopic = String(topicName || '01_Vibe_Code_Workflow').replace(/[^0-9A-Za-z_\-]/g, '_');
        var folderId = extractDriveFolderIdClient(customDriveUrl);
        var cleanList = (videos || []).map(function (v) {
          return {
            id: String(v.ExternalId || v.VideoUUID || ''),
            platform: String(v.Platform || 'YOUTUBE').toUpperCase(),
            title: String(v.Title || 'Video').substring(0, 120),
            channel: String(v.ChannelName || 'Unknown').substring(0, 50),
            duration: sanitizeDurationLabel(v.DurationLabel, v.DurationSec),
            published: String(v.PublishedAt || MOD_01_CORE_UTILS.nowIso()).slice(0, 10),
            url: String(v.VideoUrl || ''),
            thumb: String(v.ThumbnailUrl || '')
          };
        });

        var cell1Lines = [
          '# @title 🚀 BƯỚC 1: KẾT NỐI GOOGLE DRIVE & CÀI CÔNG CỤ CLOUD (CHẠY 1 LẦN — 0 BYTE Ổ CỨNG LAPTOP)',
          '# Bấm Ctrl+F9 (hoặc Runtime -> Run all) để chạy TỰ ĐỘNG 100% từ đầu đến cuối!',
          'import os, re, json, glob, html, shutil, subprocess, datetime',
          'from google.colab import drive, auth',
          'drive.mount("/content/drive")',
          'auth.authenticate_user()',
          '',
          'subprocess.run(["pip", "-q", "install", "-U", "yt-dlp", "faster-whisper", "google-api-python-client", "google-auth"], check=False)',
          '',
          'TARGET_DRIVE_FOLDER_ID = ' + JSON.stringify(folderId),
          'TOPIC_FOLDER = ' + JSON.stringify(safeTopic),
          'MAX_VIDEO_HEIGHT = 720',
          'ENABLE_WHISPER_FALLBACK = True',
          'VIDEOS = ' + JSON.stringify(cleanList, null, 2),
          '',
          'print("Da san sang xu ly", len(VIDEOS), "video tren Cloud! Thu muc dich ID:", TARGET_DRIVE_FOLDER_ID or "MyDrive/VAM_VIDEO_CLOUD_VAULT")'
        ];

        var cell2Lines = [
          '# @title 🎬 BƯỚC 2: TẢI .MP4 GỐC + BÓC SUB SẠCH + ĐẨY THẲNG VÀO CÂY THƯ MỤC GOOGLE DRIVE + TẠO GÓI NOTEBOOKLM',
          'from googleapiclient.discovery import build',
          'from googleapiclient.http import MediaFileUpload',
          '',
          'drive_service = build("drive", "v3")',
          '',
          'def slug(s, n=48):',
          '    s = re.sub(r"[^0-9A-Za-z\\-_ ]+", " ", str(s or "")).strip()',
          '    s = re.sub(r"\\s+", "_", s)',
          '    return (s or "video")[:n]',
          '',
          'def get_or_create_folder_api(parent_id, name):',
          '    safe_n = name.replace(chr(39), chr(92) + chr(39))',
          '    q = "mimeType=\'application/vnd.google-apps.folder\' and name=\'" + safe_n + "\' and \'" + parent_id + "\' in parents and trashed=false"',
          '    res = drive_service.files().list(q=q, fields="files(id, name, webViewLink)", pageSize=5).execute()',
          '    items = res.get("files", [])',
          '    if items: return items[0]',
          '    meta = {"name": name, "mimeType": "application/vnd.google-apps.folder", "parents": [parent_id]}',
          '    return drive_service.files().create(body=meta, fields="id, name, webViewLink").execute()',
          '',
          'def upload_or_update_file_api(parent_id, local_path, remote_name, mime_type="application/octet-stream"):',
          '    safe_n = remote_name.replace(chr(39), chr(92) + chr(39))',
          '    q = "name=\'" + safe_n + "\' and \'" + parent_id + "\' in parents and trashed=false"',
          '    res = drive_service.files().list(q=q, fields="files(id, webViewLink)", pageSize=3).execute()',
          '    media = MediaFileUpload(local_path, mimetype=mime_type, resumable=True)',
          '    if res.get("files"):',
          '        fid = res["files"][0]["id"]',
          '        return drive_service.files().update(fileId=fid, media_body=media, fields="id, webViewLink").execute()',
          '    meta = {"name": remote_name, "parents": [parent_id]}',
          '    return drive_service.files().create(body=meta, media_body=media, fields="id, webViewLink").execute()',
          '',
          'def clean_vtt_to_markdown(vtt_path):',
          '    lines, seen = [], set()',
          '    cur_ts = ""',
          '    with open(vtt_path, "r", encoding="utf-8", errors="ignore") as f:',
          '        for raw in f:',
          '            ln = raw.strip()',
          '            if not ln or ln.startswith(("WEBVTT", "Kind:", "Language:", "NOTE")) or ln.isdigit(): continue',
          '            m_ts = re.match(r"(\\d{2}:\\d{2}:\\d{2})\\.\\d+\\s*-->", ln)',
          '            if m_ts:',
          '                cur_ts = m_ts.group(1)',
          '                if cur_ts.startswith("00:"): cur_ts = cur_ts[3:]',
          '                continue',
          '            txt = re.sub(r"<[^>]+>", "", ln).strip()',
          '            if not txt or txt in seen: continue',
          '            seen.add(txt)',
          '            lines.append(("[" + cur_ts + "] " + txt) if cur_ts else txt)',
          '    return "\\n".join(lines)',
          '',
          'if TARGET_DRIVE_FOLDER_ID:',
          '    root_id = TARGET_DRIVE_FOLDER_ID',
          'else:',
          '    root_f = get_or_create_folder_api("root", "VAM_VIDEO_CLOUD_VAULT")',
          '    root_id = root_f["id"]',
          '',
          'by_topic_root = get_or_create_folder_api(root_id, "01_BY_TOPIC")["id"]',
          'nblm_pack_root = get_or_create_folder_api(root_id, "00_NOTEBOOKLM_MEGA_PACK")["id"]',
          'topic_dir_id = get_or_create_folder_api(by_topic_root, TOPIC_FOLDER)["id"]',
          '',
          'whisper_model = None',
          'catalog_rows = []',
          'today_str = datetime.date.today().isoformat()',
          'mega_md_parts = ["# KHO LOI THOAI VIDEO TONG HOP CHO NOTEBOOKLM DEEP-DIVE (" + TOPIC_FOLDER + ")\\n- Ngay tao: " + today_str + " | Tong so video: " + str(len(VIDEOS)) + "\\n"]',
          '',
          'os.makedirs("/content/vam_tmp", exist_ok=True)',
          'for idx, v in enumerate(VIDEOS, 1):',
          '    print("\\n========== [" + str(idx) + "/" + str(len(VIDEOS)) + "] " + str(v.get("title", "")) + " ==========")',
          '    work = "/content/vam_tmp/job_" + str(idx)',
          '    shutil.rmtree(work, ignore_errors=True)',
          '    os.makedirs(work, exist_ok=True)',
          '    month_key = str(v.get("published") or today_str)[:7]',
          '    plat_key = slug(v.get("platform") or "YOUTUBE", 20)',
          '    m_id = get_or_create_folder_api(topic_dir_id, month_key)["id"]',
          '    p_id = get_or_create_folder_api(m_id, plat_key)["id"]',
          '    folder_name = "[" + slug(v.get("duration", "00-00"), 10) + "]__" + str(v.get("published", "")) + "__" + slug(v.get("channel"), 18) + "__" + slug(v.get("title"), 38)',
          '    v_dir = get_or_create_folder_api(p_id, folder_name)',
          '',
          '    fmt_str = "bv*[height<=" + str(MAX_VIDEO_HEIGHT) + "]+ba/b[height<=" + str(MAX_VIDEO_HEIGHT) + "]/b"',
          '    cmd = [',
          '        "yt-dlp", "-f", fmt_str, "--merge-output-format", "mp4",',
          '        "--write-subs", "--write-auto-subs", "--sub-lang", "vi,vi-orig,en,en-orig",',
          '        "--sub-format", "vtt/srt/best", "-o", os.path.join(work, "01_VIDEO.%(ext)s"), v["url"]',
          '    ]',
          '    subprocess.run(cmd, check=False)',
          '    mp4_files = glob.glob(os.path.join(work, "*.mp4"))',
          '    sub_files = sorted(glob.glob(os.path.join(work, "*.vtt")) + glob.glob(os.path.join(work, "*.srt")))',
          '',
          '    transcript_text = ""',
          '    if sub_files:',
          '        vi_subs = [s for s in sub_files if ".vi" in os.path.basename(s).lower()]',
          '        chosen_sub = vi_subs[0] if vi_subs else sub_files[0]',
          '        transcript_text = clean_vtt_to_markdown(chosen_sub)',
          '        print("  OK: Da boc phu de sach tu", os.path.basename(chosen_sub), "(", len(transcript_text), "ky tu )")',
          '    elif ENABLE_WHISPER_FALLBACK and mp4_files:',
          '        print("  Video khong co phu de san -> Tu chay Faster-Whisper tren Cloud de boc bang...")',
          '        if whisper_model is None:',
          '            from faster_whisper import WhisperModel',
          '            import torch',
          '            dev = "cuda" if torch.cuda.is_available() else "cpu"',
          '            whisper_model = WhisperModel("small", device=dev, compute_type="float16" if dev == "cuda" else "int8")',
          '        segs, _ = whisper_model.transcribe(mp4_files[0], vad_filter=True)',
          '        transcript_text = "\\n".join(["[%02d:%02d] %s" % (int(sg.start // 60), int(sg.start % 60), sg.text.strip()) for sg in segs])',
          '        print("  OK: Whisper boc bang xong (", len(transcript_text), "ky tu )")',
          '',
          '    mp4_link, sub_link = "", ""',
          '    if mp4_files:',
          '        up_mp4 = upload_or_update_file_api(v_dir["id"], mp4_files[0], slug(v.get("title"), 55) + ".mp4", "video/mp4")',
          '        mp4_link = up_mp4.get("webViewLink", "")',
          '        print("  Cloud Drive MP4:", mp4_link)',
          '',
          '    sub_md_body = ("# " + str(v.get("title", "")) + "\\n- Kenh: " + str(v.get("channel", "")) + " | Thoi luong: " + str(v.get("duration", "")) + " | Ngay: " + str(v.get("published", "")) + "\\n- Link goc: " + str(v.get("url", "")) + "\\n- File MP4 Drive: " + mp4_link + "\\n\\n## LOI THOAI DAY DU (TRANSCRIPT SACH)\\n\\n" + (transcript_text or "(Khong lay duoc loi thoai)") + "\\n")',
          '    sub_local = os.path.join(work, "02_TRANSCRIPT_CLEAN.md")',
          '    with open(sub_local, "w", encoding="utf-8") as sf: sf.write(sub_md_body)',
          '    up_sub = upload_or_update_file_api(v_dir["id"], sub_local, "02_TRANSCRIPT_CLEAN.md", "text/markdown")',
          '    sub_link = up_sub.get("webViewLink", "")',
          '',
          '    mega_md_parts.append("\\n================================================================\\n" + sub_md_body)',
          '    row_copy = dict(v)',
          '    row_copy["mp4_link"] = mp4_link',
          '    row_copy["sub_link"] = sub_link',
          '    row_copy["folder_link"] = v_dir.get("webViewLink", "")',
          '    catalog_rows.append(row_copy)',
          '    shutil.rmtree(work, ignore_errors=True)',
          '',
          'mega_name = "MEGA_TRANSCRIPT_" + TOPIC_FOLDER + "_" + today_str + ".md"',
          'mega_path = "/content/vam_tmp/" + mega_name',
          'with open(mega_path, "w", encoding="utf-8") as mf: mf.write("\\n".join(mega_md_parts))',
          'up_mega = upload_or_update_file_api(nblm_pack_root, mega_path, mega_name, "text/markdown")',
          '',
          'cards_html = []',
          'for r in catalog_rows:',
          '    q_attr = html.escape((str(r.get("title", "")) + " " + str(r.get("channel", "")) + " " + str(r.get("platform", ""))).lower())',
          '    c_html = "<div class=\'card\' data-q=\'" + q_attr + "\'><img src=\'" + html.escape(str(r.get("thumb", ""))) + "\' loading=\'lazy\'><div class=\'body\'><div class=\'meta\'><b>" + html.escape(str(r.get("platform", ""))) + "</b> · " + html.escape(str(r.get("duration", ""))) + " · " + html.escape(str(r.get("published", ""))) + "</div><h3>" + html.escape(str(r.get("title", ""))) + "</h3><div class=\'ch\'>" + html.escape(str(r.get("channel", ""))) + "</div><div class=\'btns\'><a class=\'b1\' href=\'" + html.escape(str(r.get("mp4_link", ""))) + "\' target=\'_blank\'>MP4 Drive</a><a class=\'b2\' href=\'" + html.escape(str(r.get("sub_link", ""))) + "\' target=\'_blank\'>Sub .MD</a><a class=\'b3\' href=\'" + html.escape(str(r.get("folder_link", ""))) + "\' target=\'_blank\'>Folder</a></div></div></div>"',
          '    cards_html.append(c_html)',
          '',
          'cat_html = "<!DOCTYPE html><html lang=\'vi\'><head><meta charset=\'UTF-8\'><title>Kho Video Truc Quan - " + TOPIC_FOLDER + "</title><style>body{font-family:system-ui,sans-serif;background:#f8fafc;color:#0f172a;max-width:1220px;margin:0 auto;padding:20px;}input{width:100%;max-width:480px;padding:9px 13px;border:2px solid #2563eb;border-radius:8px;margin-bottom:16px;font-size:14px;}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:14px;}.card{background:#fff;border:1px solid #cbd5e1;border-radius:10px;overflow:hidden;display:flex;flex-direction:column;}.card img{width:100%;aspect-ratio:16/9;object-fit:cover;background:#0f172a;}.body{padding:11px;display:flex;flex-direction:column;gap:5px;flex:1;}.meta{font-size:11.5px;color:#475569;}h3{margin:0;font-size:14px;line-height:1.35;}.ch{font-size:12px;color:#64748b;}.btns{display:flex;gap:5px;flex-wrap:wrap;margin-top:auto;padding-top:8px;}a{text-decoration:none;padding:5px 9px;border-radius:6px;font-size:11.5px;font-weight:700;}.b1{background:#059669;color:#fff;}.b2{background:#7c3aed;color:#fff;}.b3{background:#e2e8f0;color:#0f172a;}</style></head><body><h1>KHO VIDEO TRUC QUAN (" + str(len(catalog_rows)) + " VIDEO - " + TOPIC_FOLDER + ")</h1><p>Goi Loi Thoai NotebookLM: <a class=\'b2\' href=\'" + html.escape(up_mega.get("webViewLink", "")) + "\' target=\'_blank\'>Mo " + mega_name + "</a></p><input placeholder=\'Tim nhanh theo tieu de, kenh, nen tang...\' oninput=\'var q=this.value.toLowerCase();document.querySelectorAll(\".card\").forEach(function(c){c.style.display=c.dataset.q.indexOf(q)!==-1?\"flex\":\"none\";});\'><div class=\'grid\'>" + "".join(cards_html) + "</div></body></html>"',
          'cat_path = "/content/vam_tmp/_VISUAL_CATALOG_" + TOPIC_FOLDER + ".html"',
          'with open(cat_path, "w", encoding="utf-8") as cf: cf.write(cat_html)',
          'up_cat = upload_or_update_file_api(root_id, cat_path, "_VISUAL_CATALOG_" + TOPIC_FOLDER + ".html", "text/html")',
          'print("\\nHOAN TAT 100%! KHONG TON 1 BYTE O CUNG LAPTOP!")',
          'print("Muc Luc Truc Quan tren Drive:", up_cat.get("webViewLink", ""))',
          'print("File MEGA_TRANSCRIPT nap thang NotebookLM:", up_mega.get("webViewLink", ""))'
        ];

        var nbObj = {
          nbformat: 4,
          nbformat_minor: 0,
          metadata: {
            colab: { name: 'VAM_Cloud_Video_Archive_' + safeTopic + '.ipynb', provenance: [] },
            kernelspec: { name: 'python3', display_name: 'Python 3' }
          },
          cells: [
            { cell_type: 'code', metadata: {}, execution_count: null, outputs: [], source: cell1Lines.map(function (l) { return l + '\n'; }) },
            { cell_type: 'code', metadata: {}, execution_count: null, outputs: [], source: cell2Lines.map(function (l) { return l + '\n'; }) }
          ]
        };

        return {
          fileName: 'VAM_COLAB_CLOUD_MP4_SUB_' + safeTopic + '_' + cleanList.length + 'vid.ipynb',
          content: JSON.stringify(nbObj, null, 2)
        };
      }

      /* SINH FILE .BAT ZERO-DISK CHO WINDOWS (TAI TAM -> RCLONE DAY THANG DRIVE DICH -> XOA SACH TAM!) */
      function buildZeroDiskRcloneBat(videos, topicName, customDriveUrl) {
        var safeTopic = String(topicName || '01_Vibe_Code_Workflow').replace(/[^0-9A-Za-z_\-]/g, '_');
        var folderId = extractDriveFolderIdClient(customDriveUrl);
        var rootFlag = folderId ? (' --drive-root-folder-id ' + folderId) : '';
        var remoteBase = folderId ? ('gdrive:01_BY_TOPIC/' + safeTopic) : ('gdrive:VAM_VIDEO_CLOUD_VAULT/01_BY_TOPIC/' + safeTopic);

        var lines = [
          '@echo off',
          'setlocal EnableExtensions',
          'chcp 65001 >nul',
          'title VAM STUDIO ZERO-DISK - TAI MP4+SUB -> DAY THANG GOOGLE DRIVE -> XOA TAM (' + videos.length + ' VIDEO)',
          'color 0B',
          'set "TMP_DIR=%TEMP%\\VAM_ZERO_DISK_' + safeTopic + '"',
          'if not exist "%TMP_DIR%" mkdir "%TMP_DIR%"',
          'echo ========================================================================',
          'echo   CHE DO ZERO-DISK: KHONG LUU VIDEO TREN O CUNG MAY TINH!',
          'echo   1. Tai tam MP4 + Sub -> 2. rclone move thang len Google Drive -> 3. Tu xoa file tam!',
          'echo   Drive Dich: ' + (folderId ? ('Folder ID ' + folderId) : 'gdrive:VAM_VIDEO_CLOUD_VAULT') + ' / ' + safeTopic,
          'echo ========================================================================',
          'where yt-dlp >nul 2>nul || (echo [THIEU yt-dlp] Cai yt-dlp truoc! & pause & exit /b 1)',
          'where rclone >nul 2>nul || (echo [THIEU rclone] Tai rclone (rclone.org) va chay "rclone config" tao remote ten gdrive! & pause & exit /b 1)',
          ''
        ];
        videos.forEach(function (v, idx) {
          var platDir = String(v.Platform || 'YOUTUBE').replace(/[^0-9A-Za-z_\-]/g, '_');
          var monthDir = String(v.PublishedAt || MOD_01_CORE_UTILS.nowIso()).slice(0, 7);
          var safeT = String(v.Title || 'video').replace(/[&|<>^%"'!]/g, '').substring(0, 55);
          lines.push('echo [' + (idx + 1) + '/' + videos.length + '] Dang tai & day thang len Drive: ' + safeT);
          lines.push('set "JOB_DIR=%TMP_DIR%\\job_' + (idx + 1) + '"');
          lines.push('if not exist "%JOB_DIR%" mkdir "%JOB_DIR%"');
          lines.push('yt-dlp -f "bv*[height<=720]+ba/b[height<=720]/b" --merge-output-format mp4 --write-subs --write-auto-subs --sub-lang "vi,en" --convert-subs srt -o "%JOB_DIR%\\[%(duration_string)s]__%(upload_date)s__%(title).55s__%(id)s.%(ext)s" "' + String(v.VideoUrl || '') + '"');
          lines.push('rclone move "%JOB_DIR%" "' + remoteBase + '/' + monthDir + '/' + platDir + '"' + rootFlag + ' --delete-empty-src-dirs -P');
          lines.push('rmdir /s /q "%JOB_DIR%" 2>nul');
          lines.push('');
        });
        lines.push('rmdir /s /q "%TMP_DIR%" 2>nul');
        lines.push('echo ========================================================================');
        lines.push('echo   HOAN TAT! TOAN BO VIDEO DA LEN GOOGLE DRIVE & DA DON SACH 100%% FILE TAM!');
        lines.push('pause');
        return {
          fileName: 'VAM_ZERO_DISK_DRIVE_' + safeTopic + '_' + videos.length + 'vid.bat',
          content: lines.join('\r\n')
        };
      }

      function downloadColabCloudNotebookForVideos(targetVideos) {
        if (!targetVideos || targetVideos.length === 0) {
          return MOD_01_CORE_UTILS.AppToast.show('Hãy tick chọn ít nhất 1 video (hoặc chọn 1 video đang xem) trước!', 'warn');
        }
        var topicFolder = String((document.getElementById('tab8TopicFolderInp') && document.getElementById('tab8TopicFolderInp').value) || '01_Vibe_Code_Workflow').trim();
        var customUrl = loadCustomDriveUrl();
        var nb = buildColabCloudArchiveNotebook(targetVideos, topicFolder, customUrl);
        triggerTextDownload(nb.fileName, nb.content, 'application/json;charset=utf-8');
        MOD_01_CORE_UTILS.AppModal.open({
          title: '☁️ Đã Tải File Colab Cloud Archive (.ipynb) — 0 Byte Ổ Cứng!',
          bodyHtml:
            '<p style="margin-top:0;">Đã đóng gói <strong>' + targetVideos.length + ' video</strong> vào file <code>' + MOD_01_CORE_UTILS.escapeHtmlSafe(nb.fileName) + '</code> (nằm trong thư mục <strong>Downloads</strong> của bạn).</p>' +
            '<div class="card" style="background:#f0fdf4;border-color:#86efac;font-size:12.5px;line-height:1.6;">' +
              '<strong>3 bước chạy 100% trên mây (0 tốn ổ cứng laptop):</strong><br>' +
              '1. Bấm nút <strong>Mở Google Colab ↗</strong> bên dưới → chọn thẻ <strong>Upload (Tải lên)</strong> → kéo file <code>.ipynb</code> vừa tải thả vào.<br>' +
              '2. Nhấn <strong>Ctrl + F9</strong> (hoặc <em>Runtime → Run all</em>) và bấm cho phép kết nối Google Drive.<br>' +
              '3. Colab sẽ tự tải toàn bộ <strong>.MP4 gốc</strong> + <strong>bóc Sub sạch (có AI Whisper dự phòng)</strong> + tạo <strong>_VISUAL_CATALOG.html</strong> + gom file <strong>MEGA_TRANSCRIPT.md</strong> (ném thẳng vào NotebookLM) ngay trong ' + (customUrl ? '<strong>thư mục Google Drive bạn vừa dán</strong>' : '<code>MyDrive/VAM_VIDEO_CLOUD_VAULT</code>') + '!' +
            '</div>',
          buttons: [
            { label: 'Đóng', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } },
            { label: '☁️ Mở Google Colab ↗', cls: 'btn btn-green', onClick: function () { window.open('https://colab.research.google.com/#create=true', '_blank', 'noopener'); } }
          ]
        });
      }

      function copyRawVideoLinksForNotebookLm(targetVideos) {
        var list = (targetVideos && targetVideos.length > 0) ? targetVideos : state.filteredVideos.slice(0, 30);
        if (list.length === 0) return MOD_01_CORE_UTILS.AppToast.show('Chưa có video nào để Copy link!', 'warn');
        var ytOnly = list.filter(function (v) { return String(v.Platform || '').toUpperCase() === 'YOUTUBE' && v.VideoUrl; });
        var useList = ytOnly.length > 0 ? ytOnly : list.filter(function (v) { return Boolean(v.VideoUrl); });
        var urlsText = useList.map(function (v) { return v.VideoUrl; }).join('\n');
        MOD_01_CORE_UTILS.copyPlainText(urlsText, '✓ Đã Copy ' + useList.length + ' link Video sạch (mỗi dòng 1 link)! Đang mở NotebookLM -> Add Sources -> YouTube/Website -> Ctrl+V!');
        useList.forEach(function (v) { v.PipelineStatus = 'NBLM_ADDED'; });
        MOD_02_STORAGE_ADAPTER.bulkPut('video_vault', useList).then(reload);
        window.open('https://notebooklm.google.com/', '_blank', 'noopener');
      }

      var state = {
        allVideos: [],
        filteredVideos: [],
        selectedId: null,
        activeDetailTab: 'overview', // 'overview' | 'drive' | 'nblm' | 'note'
        inlinePlayUuid: null,
        checkedIds: {},
        durPreset: 'ANY',
        timePreset: 'ANY',
        viewFilter: 'ALL',
        searchQuery: '',
        page: 1,
        isSearching: false,
        savedVaultMap: {},
        blockedChannelsMap: {},
        liteNoThumb: false,
        pendingVideoItems: [],
        savedRadars: [],
        rssChannels: [],
        lastPullVideosMs: 0,
        compareOpen: false,
        intelFilters: { onlyNew: false, noHype: false, hasChapters: false, freeCostOnly: false, highSignal: false, hasWeaponLinks: false },
        autoSyncEnabled: true,
        autoSyncBusy: false,
        autoSyncTimer: null,
        seenVideoMap: {},
        newBatchMap: {},
        localSortMode: 'default',
        commentsCacheByUuid: {},
        activeSummaryTpl: 'SOP',
        aiSummaryCacheByUuid: {},
        transcriptByUuid: {},
        goldenTsCacheByUuid: {},
        viewLayoutMode: 'cards'
      };

      /* === 1. QUAN LY YOUTUBE API KEY POOL (BYOK — 0 HARDCODE) & THANH DO QUOTA === */
      function loadYoutubeKeys() {
        var raw = MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.TAB8_YT_KEYS, '');
        return String(raw || '').split(/[\r\n,;]+/).map(function (k) { return k.trim(); }).filter(function (k) { return k.length >= 15; });
      }
      function loadVimeoToken() {
        return String(MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.TAB8_VIMEO_TOKEN, '') || '').trim();
      }
      function getTodayQuotaState() {
        var today = MOD_01_CORE_UTILS.nowIso().slice(0, 10);
        var raw = MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.TAB8_YT_QUOTA_LOG, '{}');
        try {
          var obj = JSON.parse(raw) || {};
          if (obj.date !== today) return { date: today, used: 0 };
          return { date: today, used: Number(obj.used || 0) };
        } catch (e) { return { date: today, used: 0 }; }
      }
      function recordYoutubeQuotaUsed(points) {
        var st = getTodayQuotaState();
        st.used += Number(points || 0);
        MOD_01_CORE_UTILS.safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.TAB8_YT_QUOTA_LOG, JSON.stringify(st));
        renderQuotaMeter();
      }
      function renderQuotaMeter() {
        var el = document.getElementById('tab8QuotaMeter');
        if (!el) return;
        var keys = loadYoutubeKeys();
        if (keys.length === 0) {
          el.textContent = 'Quota YT: Chưa nạp Key (Bấm "Key YT / Vimeo")';
          el.className = 'badge badge-amber';
          return;
        }
        var totalDaily = keys.length * 10000;
        var q = getTodayQuotaState();
        var remain = Math.max(0, totalDaily - q.used);
        var approxSearches = Math.floor(remain / 101);
        el.textContent = keys.length + ' Key YT | Còn ~' + approxSearches + ' lượt tìm (' + remain + '/' + totalDaily + ')';
        el.className = approxSearches > 20 ? 'badge badge-green' : 'badge badge-amber';
      }

      function openKeysConfigModal() {
        var curYt = MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.TAB8_YT_KEYS, '');
        var curVm = loadVimeoToken();
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        MOD_01_CORE_UTILS.AppModal.open({
          title: 'Cài Đặt YouTube Data API v3 Keys (Xoay Vòng) & Vimeo Token',
          bodyHtml:
            '<p class="muted" style="margin-top:0;">Mỗi YouTube API Key miễn phí có 10.000 điểm quota/ngày (~100 lượt tìm sâu). Bạn có thể dán 1–5 Key (mỗi dòng 1 Key) để xoay vòng 300–500 lượt/ngày hoàn toàn 0 đồng! <em>Lưu cục bộ trên trình duyệt, không hardcode trong code.</em></p>' +
            '<div class="field-row"><label class="field-label" for="inpT8YtKeys">Danh sách YouTube Data API v3 Keys (mỗi dòng 1 Key — bật YouTube Data API v3 tại Google Cloud Console):</label>' +
            '<textarea id="inpT8YtKeys" class="text-area" rows="4" placeholder="Dán 1–5 YouTube API Key miễn phí (mỗi dòng 1 Key)...">' + esc(curYt) + '</textarea></div>' +
            '<div class="field-row"><label class="field-label" for="inpT8VimeoTok">Vimeo Personal Access Token (Tùy chọn — miễn phí tại developer.vimeo.com):</label>' +
            '<input id="inpT8VimeoTok" type="password" class="text-input" placeholder="Để trống nếu không cần quét Vimeo" value="' + esc(curVm) + '"></div>',
          buttons: [
            { label: 'Hủy', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } },
            {
              label: 'Lưu Keys & Cập Nhật Quota',
              cls: 'btn btn-green',
              onClick: function () {
                var ytVal = (document.getElementById('inpT8YtKeys').value || '').trim();
                var vmVal = (document.getElementById('inpT8VimeoTok').value || '').trim();
                MOD_01_CORE_UTILS.safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.TAB8_YT_KEYS, ytVal);
                MOD_01_CORE_UTILS.safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.TAB8_VIMEO_TOKEN, vmVal);
                MOD_01_CORE_UTILS.AppModal.close();
                renderQuotaMeter();
                MOD_01_CORE_UTILS.AppToast.show('Đã lưu ' + loadYoutubeKeys().length + ' YouTube API Key' + (vmVal ? ' + Vimeo Token!' : '!'), 'ok');
              }
            }
          ]
        });
      }

      /* === 2. KHO DA LUU RIENG, CHAN KENH RAC & BO NHO DEM TRUY VAN 24 GIO === */
      function loadMetaMaps() {
        try { state.savedVaultMap = JSON.parse(MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.TAB8_SAVED_VAULT, '{}')) || {}; } catch (e) { state.savedVaultMap = {}; }
        try { state.blockedChannelsMap = JSON.parse(MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.TAB8_BLOCKED_CHANNELS, '{}')) || {}; } catch (e) { state.blockedChannelsMap = {}; }
        state.liteNoThumb = MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.TAB8_LITE_NO_THUMB, '0') === '1';
      }
      function saveVaultMap() { MOD_01_CORE_UTILS.safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.TAB8_SAVED_VAULT, JSON.stringify(state.savedVaultMap)); }
      function saveBlockedMap() { MOD_01_CORE_UTILS.safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.TAB8_BLOCKED_CHANNELS, JSON.stringify(state.blockedChannelsMap)); }
      function isProtectedVideo(v) {
        return Boolean(v && (v.IsSavedVault || state.savedVaultMap[v.VideoUUID] || v.DriveArchiveUrl));
      }

      function computeDurationBoundsSec() {
        var minInp = Number((document.getElementById('tab8DurMinInp') && document.getElementById('tab8DurMinInp').value) || 0);
        var maxInp = Number((document.getElementById('tab8DurMaxInp') && document.getElementById('tab8DurMaxInp').value) || 0);
        if (minInp > 0 || maxInp > 0) {
          return { minSec: Math.max(0, Math.round(minInp * 60)), maxSec: Math.max(0, Math.round(maxInp * 60)) };
        }
        var map = {
          '3_15':  { minSec: 180, maxSec: 900 },
          '15_30': { minSec: 900, maxSec: 1800 },
          '30_60': { minSec: 1800, maxSec: 3600 },
          '60_PLUS': { minSec: 3600, maxSec: 0 }
        };
        return map[state.durPreset] || { minSec: 0, maxSec: 0 };
      }

      function buildQueryCacheKey(query, platforms, minSec, maxSec, timePreset, dateFrom, dateTo, onlyCap) {
        return 't8_qcache_' + [query.toLowerCase(), platforms.slice().sort().join(','), minSec, maxSec, timePreset, dateFrom, dateTo, onlyCap ? '1' : '0'].join('|').substring(0, 120);
      }

      /* Quet nhanh cac link Video FB/YouTube/Drive da thu duoc san trong Tab 2 (0 quota!) */
      function collectVideosFromTab2Local(kwLower, minSec, maxSec) {
        return Promise.all([
          MOD_02_STORAGE_ADAPTER.getAll('quarantine_items', false),
          MOD_02_STORAGE_ADAPTER.getAll('knowledge_cards', false)
        ]).then(function (res) {
          var out = [];
          var seen = {};
          var rows = (res[0] || []).concat(res[1] || []);
          var nowIso = MOD_01_CORE_UTILS.nowIso();

          rows.forEach(function (r) {
            var txt = String(r.PostPreview || r.RawSourcePreview || '') + ' ' + String(r.PostUrl || r.SourceUrl || '');
            if (kwLower && txt.toLowerCase().indexOf(kwLower) === -1) return;
            var urls = MOD_01_CORE_UTILS.LinkHighlighter.extractAllUrls(txt);
            urls.forEach(function (u) {
              var mFb = u.match(/facebook\.com\/.*(?:videos|watch|reel)/i);
              if (!mFb) return;
              var key = u.toLowerCase().replace(/\/+$/, '');
              if (seen[key]) return;
              seen[key] = true;
              var id = 'fb_' + Math.abs(key.split('').reduce(function (a, c) { return ((a << 5) - a + c.charCodeAt(0)) | 0; }, 0)).toString(16);
              out.push({
                VideoUUID: id,
                Platform: 'FACEBOOK',
                ExternalId: id,
                Title: String(r.ConceptTitle || r.PostPreview || 'Facebook Video (Tab 2)').split(/\r?\n/)[0].substring(0, 95),
                VideoUrl: u,
                EmbedUrl: 'https://www.facebook.com/plugins/video.php?href=' + encodeURIComponent(u) + '&show_text=false',
                ChannelName: String(r.AuthorName || r.SourceName || 'Facebook Tab 2'),
                ChannelId: 'FB_TAB2',
                ThumbnailUrl: '',
                DurationSec: 0,
                DurationLabel: 'FB Video',
                PublishedAt: String(r.CapturedAt || r.CreatedAt || nowIso),
                ViewCount: 0, LikeCount: 0, CommentCount: 0, HasCaptions: false,
                TopicGroup: (document.getElementById('tab8TopicFolderInp') && document.getElementById('tab8TopicFolderInp').value) || '01_Vibe_Code_Workflow',
                QueryKeyword: kwLower,
                TechStackTags: 'Facebook',
                DescriptionPreview: String(r.PostPreview || r.RawSourcePreview || '').substring(0, 1200),
                PipelineStatus: 'NEW', IsSavedVault: false, DriveArchiveUrl: '', DriveFolderPath: '', LocalSavedFlag: false, UserNote: '', IsDeleted: false, UpdatedAt: nowIso
              });
            });
          });
          return out.slice(0, 20);
        }).catch(function () { return []; });
      }

      /* === 2B. PHASE 2 ENGINES: PENDING VIDEO INBOX (TAB 2) + PULL TAMPERMONKEY + SAVED RADARS + YOUTUBE RSS 0-QUOTA === */
      var STARTER_RSS_CHANNELS = [
        { name: 'Cole Medin (AI Agents & Vibe Code)', ref: '@ColeMedin', channelId: '' },
        { name: 'IndyDevDan (Agentic Coding / MCP)', ref: '@indydevdan', channelId: '' },
        { name: 'Matthew Berman (AI Models & Agents)', ref: '@matthew_berman', channelId: '' },
        { name: 'NetworkChuck (Tech / n8n / AI)', ref: '@NetworkChuck', channelId: '' },
        { name: 'Fireship (Dev & AI Fast)', ref: '@Fireship', channelId: '' }
      ];

      function normalizeVideoEntryFromUrl(itemObj) {
        var u = String((itemObj && itemObj.url) || itemObj || '').trim();
        if (!u) return null;
        var titleHint = String((itemObj && itemObj.titleHint) || '').trim();
        var authorHint = String((itemObj && itemObj.authorHint) || 'Tab 2 Social').trim();
        var now = MOD_01_CORE_UTILS.nowIso();
        var plat = 'OTHER', extId = '', embedUrl = '', thumb = '';

        var mYt = u.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_\-]{11})/i);
        var mGdF = u.match(/drive\.google\.com\/file\/d\/([A-Za-z0-9_\-]{12,})/i);
        var mGdD = u.match(/drive\.google\.com\/drive\/folders\/([A-Za-z0-9_\-]{12,})/i);
        var mTt = u.match(/tiktok\.com\/@([^\/]+)\/video\/(\d+)/i);
        var mFb = u.match(/facebook\.com\/.*(?:videos\/|v=|reel\/)(\d{6,})/i);
        var mDm = u.match(/dailymotion\.com\/video\/([A-Za-z0-9]+)/i);
        var mVm = u.match(/vimeo\.com\/(\d+)/i);

        if (mYt) {
          plat = 'YOUTUBE'; extId = mYt[1];
          embedUrl = 'https://www.youtube-nocookie.com/embed/' + extId + '?autoplay=1&rel=0';
          thumb = 'https://i.ytimg.com/vi/' + extId + '/mqdefault.jpg';
        } else if (mGdF) {
          plat = 'GOOGLE_DRIVE'; extId = mGdF[1];
          embedUrl = 'https://drive.google.com/file/d/' + extId + '/preview';
        } else if (mGdD) {
          plat = 'GOOGLE_DRIVE'; extId = mGdD[1];
        } else if (mTt) {
          plat = 'TIKTOK'; extId = mTt[2]; authorHint = '@' + mTt[1];
        } else if (mFb) {
          plat = 'FACEBOOK'; extId = mFb[1];
          embedUrl = 'https://www.facebook.com/plugins/video.php?href=' + encodeURIComponent(u) + '&show_text=false';
        } else if (mDm) {
          plat = 'DAILYMOTION'; extId = mDm[1];
          embedUrl = 'https://geo.dailymotion.com/player.html?video=' + extId;
        } else if (mVm) {
          plat = 'VIMEO'; extId = mVm[1];
          embedUrl = 'https://player.vimeo.com/video/' + extId + '?autoplay=1';
        } else {
          return null;
        }

        var pref = plat === 'YOUTUBE' ? 'yt_' : (plat === 'GOOGLE_DRIVE' ? 'gd_' : (plat === 'TIKTOK' ? 'tt_' : (plat === 'FACEBOOK' ? 'fb_' : (plat === 'DAILYMOTION' ? 'dm_' : 'vm_'))));
        return {
          VideoUUID: pref + extId,
          Platform: plat,
          ExternalId: extId,
          Title: titleHint || (plat + ' Video (' + extId.slice(0, 8) + ')'),
          VideoUrl: u,
          EmbedUrl: embedUrl,
          ChannelName: authorHint,
          ChannelId: plat,
          ThumbnailUrl: thumb,
          DurationSec: 0,
          DurationLabel: mGdD ? 'Folder Drive' : (plat === 'YOUTUBE' ? 'YouTube' : plat),
          PublishedAt: now,
          ViewCount: 0, LikeCount: 0, CommentCount: 0, HasCaptions: false,
          TopicGroup: (document.getElementById('tab8TopicFolderInp') && document.getElementById('tab8TopicFolderInp').value) || '01_Vibe_Code_Workflow',
          QueryKeyword: 'Tab 2 Inbox',
          TechStackTags: plat,
          DescriptionPreview: 'Tự động thu thập từ bài viết Tab 2 Social Radar.\nLink gốc: ' + u,
          PipelineStatus: 'NEW', IsSavedVault: false, DriveArchiveUrl: '', DriveFolderPath: '', LocalSavedFlag: false, UserNote: '', IsDeleted: false, UpdatedAt: now
        };
      }

      function loadPendingVideos() {
        var raw = MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.TAB8_PENDING_VIDEOS, '[]');
        try { var arr = JSON.parse(raw); state.pendingVideoItems = Array.isArray(arr) ? arr : []; } catch (e) { state.pendingVideoItems = []; }
        return state.pendingVideoItems;
      }
      function savePendingVideos() {
        MOD_01_CORE_UTILS.safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.TAB8_PENDING_VIDEOS, JSON.stringify(state.pendingVideoItems || []));
      }
      function registerIncomingPendingVideos(itemsList) {
        loadPendingVideos();
        var existingById = {};
        state.allVideos.forEach(function (v) { existingById[v.VideoUUID] = true; });
        var seenP = {};
        state.pendingVideoItems.forEach(function (p) { if (p && p.VideoUUID) seenP[p.VideoUUID] = true; });

        var added = 0;
        (itemsList || []).forEach(function (rawIt) {
          var norm = normalizeVideoEntryFromUrl(rawIt);
          if (norm && !existingById[norm.VideoUUID] && !seenP[norm.VideoUUID]) {
            seenP[norm.VideoUUID] = true;
            state.pendingVideoItems.unshift(norm);
            added++;
          }
        });
        if (state.pendingVideoItems.length > 50) state.pendingVideoItems = state.pendingVideoItems.slice(0, 50);
        if (added > 0) savePendingVideos();
        renderPendingVideosStrip();
        return added;
      }

      function renderPendingVideosStrip() {
        loadPendingVideos();
        var existingById = {};
        state.allVideos.forEach(function (v) { existingById[v.VideoUUID] = true; });
        var clean = state.pendingVideoItems.filter(function (v) { return v && v.VideoUUID && !existingById[v.VideoUUID]; });
        if (clean.length !== state.pendingVideoItems.length) {
          state.pendingVideoItems = clean;
          savePendingVideos();
        }
        var navB = document.getElementById('tab8PendingVidBadge');
        if (navB) {
          navB.textContent = String(clean.length);
          navB.style.display = clean.length > 0 ? 'inline-block' : 'none';
        }
        var strip = document.getElementById('tab8PendingInboxStrip');
        var cnt = document.getElementById('tab8PendingInboxCount');
        var pills = document.getElementById('tab8PendingInboxPills');
        if (cnt) cnt.textContent = String(clean.length);
        if (!strip || !pills) return;
        if (clean.length === 0) { strip.classList.remove('visible'); return; }
        strip.classList.add('visible');
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        pills.innerHTML = clean.slice(0, 14).map(function (v) {
          return '<span class="t8-plat-badge ' + getPlatformBadgeClass(v.Platform) + '" style="padding:3px 7px;">[' + esc(v.Platform) + '] ' + esc(String(v.Title || '').substring(0, 32)) + '</span>';
        }).join('');
      }

      /* Dong bo Video moi tu Sheet 7 (Tampermonkey TikTok/FB/Drive/YT-0Q & RSS Trigger chay ngam!) */

      /* === V4.9.0: TU DONG HUT VIDEO VE TAB 8 (HANDS-FREE AUTO-SYNC) + NHAN NEW + SAP MOI -> CU === */
      function loadNewAndSeenMaps() {
        try { state.seenVideoMap = JSON.parse(MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.TAB8_SEEN_MAP, '{}')) || {}; } catch (e) { state.seenVideoMap = {}; }
        try { state.newBatchMap = JSON.parse(MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.TAB8_NEW_BATCH, '{}')) || {}; } catch (e) { state.newBatchMap = {}; }
      }
      function saveNewAndSeenMaps() {
        var sKeys = Object.keys(state.seenVideoMap);
        if (sKeys.length > 3500) {
          var trimS = {};
          sKeys.slice(-2500).forEach(function (k) { trimS[k] = 1; });
          state.seenVideoMap = trimS;
        }
        MOD_01_CORE_UTILS.safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.TAB8_SEEN_MAP, JSON.stringify(state.seenVideoMap));
        MOD_01_CORE_UTILS.safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.TAB8_NEW_BATCH, JSON.stringify(state.newBatchMap));
      }
      function markVideosAsFreshNew(videosArr) {
        loadNewAndSeenMaps();
        var nowMs = Date.now();
        (videosArr || []).forEach(function (v, idx) {
          if (!v || !v.VideoUUID) return;
          state.newBatchMap[v.VideoUUID] = nowMs - idx;
          delete state.seenVideoMap[v.VideoUUID];
        });
        saveNewAndSeenMaps();
      }
      function markVideoSeen(uuid) {
        if (!uuid) return;
        state.seenVideoMap[uuid] = 1;
        if (state.newBatchMap[uuid]) delete state.newBatchMap[uuid];
        saveNewAndSeenMaps();
      }
      function markAllNewVideosSeen() {
        loadNewAndSeenMaps();
        (state.allVideos || []).forEach(function (v) { if (v && v.VideoUUID) state.seenVideoMap[v.VideoUUID] = 1; });
        state.newBatchMap = {};
        saveNewAndSeenMaps();
        MOD_01_CORE_UTILS.AppToast.show('Đã tắt toàn bộ nhãn NEW sau khi xem xong!', 'ok');
        render();
      }
      function isVideoBrandNew(v) {
        if (!v || !v.VideoUUID) return false;
        if (state.newBatchMap && state.newBatchMap[v.VideoUUID]) return true;
        if (state.seenVideoMap && state.seenVideoMap[v.VideoUUID]) return false;
        var st = String(v.PipelineStatus || 'NEW').toUpperCase();
        if (st !== 'NEW') return false;
        var updMs = Date.parse(v.UpdatedAt || '') || 0;
        return updMs > 0 && (Date.now() - updMs) <= 48 * 3600 * 1000;
      }
      function syncTab8AutoSyncBtnUI() {
        var b = document.getElementById('btnTab8AutoSyncToggle');
        if (!b) return;
        b.className = state.autoSyncEnabled ? 'btn btn-green' : 'btn';
        b.textContent = state.autoSyncEnabled ? 'Tự Nhận Video: BẬT' : 'Tự Nhận Video: TẮT';
      }
      function hasGasBackendConfigured() {
        return Boolean(String(MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.GAS_URL, '') || '').trim());
      }
      function setupTab8LiveAutoSyncHooks() {
        loadNewAndSeenMaps();
        state.autoSyncEnabled = MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.TAB8_AUTO_SYNC, 'true') !== 'false';
        syncTab8AutoSyncBtnUI();
        var triggerSilent = function () {
          if (!state.autoSyncEnabled || document.hidden || !hasGasBackendConfigured()) return;
          pullVideosFromSheets(true);
        };
        document.addEventListener('visibilitychange', function () { if (!document.hidden) triggerSilent(); });
        window.addEventListener('focus', triggerSilent);
        if (state.autoSyncTimer) clearInterval(state.autoSyncTimer);
        state.autoSyncTimer = setInterval(function () {
          var tab8El = document.getElementById('tab8');
          if (tab8El && tab8El.classList.contains('active')) triggerSilent();
        }, 20000);
      }

      function pullVideosFromSheets(silent) {
        if (state.autoSyncBusy) return Promise.resolve();
        var nowMs = Date.now();
        if (silent && (nowMs - state.lastPullVideosMs < 10000)) return Promise.resolve();
        if (silent && !hasGasBackendConfigured()) return Promise.resolve();
        state.autoSyncBusy = true;
        state.lastPullVideosMs = nowMs;

        return MOD_02_STORAGE_ADAPTER.callGasBackend({ action: 'pullVideosFromSheets' }).then(function (res) {
          state.autoSyncBusy = false;
          if (!res || !res.ok || !Array.isArray(res.records)) {
            if (!silent) MOD_01_CORE_UTILS.AppToast.show((res && res.error) || 'Chưa kết nối GAS URL hoặc cần cập nhật Code.gs.', 'warn');
            return;
          }
          if (res.records.length === 0) {
            if (!silent) MOD_01_CORE_UTILS.AppToast.show('Chưa có video mới nào trên Sheet 7.', 'info');
            return;
          }
          return MOD_02_STORAGE_ADAPTER.getAll('video_vault', true).then(function (localRows) {
            var locById = {};
            (localRows || []).forEach(function (lr) { locById[lr.VideoUUID] = lr; });
            var toUpsert = [];
            var brandNewOnes = [];
            res.records.forEach(function (sr) {
              sr.DurationLabel = sanitizeDurationLabel(sr.DurationLabel, sr.DurationSec);
              var loc = locById[sr.VideoUUID];
              if (!loc) {
                toUpsert.push(sr);
                brandNewOnes.push(sr);
              } else if (String(sr.UpdatedAt || '') > String(loc.UpdatedAt || '')) {
                var merged = Object.assign({}, loc, sr);
                merged.IsSavedVault = Boolean(loc.IsSavedVault) || Boolean(sr.IsSavedVault);
                merged.DriveArchiveUrl = loc.DriveArchiveUrl || sr.DriveArchiveUrl;
                merged.UserNote = loc.UserNote || sr.UserNote;
                merged.DeepDive3MinMd = loc.DeepDive3MinMd || sr.DeepDive3MinMd || '';
                merged.SentToBrainFlag = Boolean(loc.SentToBrainFlag || sr.SentToBrainFlag);
                toUpsert.push(merged);
              }
            });
            if (toUpsert.length === 0) {
              if (!silent) MOD_01_CORE_UTILS.AppToast.show('Tab 8 đã là danh sách Video mới nhất!', 'ok');
              return;
            }
            if (brandNewOnes.length > 0) {
              markVideosAsFreshNew(brandNewOnes);
              state.page = 1;
              state.selectedId = brandNewOnes[0].VideoUUID;
            }
            return MOD_02_STORAGE_ADAPTER.bulkPut('video_vault', toUpsert).then(function () {
              if (brandNewOnes.length > 0) {
                MOD_01_CORE_UTILS.AppToast.show(
                  (silent ? 'AUTO-SYNC TAB 8: ' : 'Đồng bộ xong! ') +
                  'Đã tự hút +' + brandNewOnes.length + ' video MỚI (gắn nhãn NEW & xếp lên đầu)!',
                  'ok'
                );
              } else if (!silent) {
                MOD_01_CORE_UTILS.AppToast.show('Đã cập nhật ' + toUpsert.length + ' video từ Sheets!', 'ok');
              }
              MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
              return reload();
            });
          });
        }).catch(function (err) {
          state.autoSyncBusy = false;
          if (!silent) MOD_01_CORE_UTILS.AppToast.show('Lỗi đồng bộ Video: ' + err.message, 'err');
        });
      }

      /* Dan JSON Video thu cong tu Tampermonkey_Video_Radar_V1 */
      function openPasteVideoJsonModal() {
        MOD_01_CORE_UTILS.AppModal.open({
          title: 'Dán JSON Video Từ Tampermonkey Video Radar (TikTok / FB / Drive / YT 0-Quota)',
          bodyHtml:
            '<p class="muted" style="margin-top:0;">Dán đoạn JSON bạn vừa bấm <strong>Copy JSON</strong> từ hộp nổi <em>VAM Video Radar v1.0</em> (Alt+Shift+V):</p>' +
            '<textarea id="t8PasteJsonArea" class="text-area" rows="9" placeholder="{\n  &quot;platform&quot;: &quot;TIKTOK&quot;,\n  &quot;videos&quot;: [...]\n}"></textarea>',
          buttons: [
            { label: 'Hủy', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } },
            {
              label: 'Nạp Video Vào Tab 8',
              cls: 'btn btn-green',
              onClick: function () {
                var raw = (document.getElementById('t8PasteJsonArea').value || '').trim();
                try {
                  var parsed = JSON.parse(raw);
                  var arr = Array.isArray(parsed) ? parsed : (Array.isArray(parsed.videos) ? parsed.videos : []);
                  if (arr.length === 0) throw new Error('Không thấy danh sách videos trong JSON');
                  var topic = (parsed && parsed.topicGroup) || ((document.getElementById('tab8TopicFolderInp') && document.getElementById('tab8TopicFolderInp').value) || '01_Vibe_Code_Workflow');
                  var now = MOD_01_CORE_UTILS.nowIso();
                  var clean = arr.map(function (v, idx) {
                    return Object.assign({
                      VideoUUID: v.VideoUUID || ('vd_' + Date.now() + '_' + idx),
                      Platform: String(v.Platform || (parsed && parsed.platform) || 'YOUTUBE').toUpperCase(),
                      ExternalId: v.ExternalId || ('id_' + idx),
                      Title: v.Title || 'Video',
                      VideoUrl: v.VideoUrl || '',
                      EmbedUrl: v.EmbedUrl || '',
                      ChannelName: v.ChannelName || 'Video',
                      ThumbnailUrl: v.ThumbnailUrl || '',
                      DurationSec: Number(v.DurationSec || 0),
                      DurationLabel: v.DurationLabel || '00:00',
                      PublishedAt: v.PublishedAt || now,
                      ViewCount: Number(v.ViewCount || 0),
                      LikeCount: Number(v.LikeCount || 0),
                      CommentCount: Number(v.CommentCount || 0),
                      HasCaptions: Boolean(v.HasCaptions),
                      TopicGroup: topic,
                      QueryKeyword: v.QueryKeyword || 'JSON Import',
                      TechStackTags: v.TechStackTags || '',
                      DescriptionPreview: v.DescriptionPreview || '',
                      PipelineStatus: 'NEW', IsSavedVault: false, DriveArchiveUrl: '', DriveFolderPath: '', LocalSavedFlag: false, UserNote: '', IsDeleted: false, UpdatedAt: now
                    }, v);
                  }).filter(function (x) { return Boolean(x.VideoUrl); });
                  markVideosAsFreshNew(clean);
                  state.page = 1;
                  MOD_02_STORAGE_ADAPTER.bulkPut('video_vault', clean).then(function () {
                    MOD_01_CORE_UTILS.AppModal.close();
                    MOD_01_CORE_UTILS.AppToast.show('Đã nạp +' + clean.length + ' video từ JSON vào Tab 8!', 'ok');
                    reload();
                    MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
                  });
                } catch (e) {
                  MOD_01_CORE_UTILS.AppToast.show('JSON Video chưa đúng định dạng: ' + e.message, 'err');
                }
              }
            }
          ]
        });
      }

      /* RADAR TU KHOA DA LUU (SAVED WATCH QUERIES) & KENH CHUYEN GIA RSS (0 QUOTA!) */
      function loadSavedRadars() {
        var raw = MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.TAB8_SAVED_RADARS, '[]');
        try { var arr = JSON.parse(raw); state.savedRadars = Array.isArray(arr) ? arr : []; } catch (e) { state.savedRadars = []; }
        return state.savedRadars;
      }
      function saveSavedRadars() {
        MOD_01_CORE_UTILS.safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.TAB8_SAVED_RADARS, JSON.stringify(state.savedRadars || []));
      }

      function loadRssChannels() {
        var raw = MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.TAB8_RSS_CHANNELS, '[]');
        try { var arr = JSON.parse(raw); state.rssChannels = Array.isArray(arr) ? arr : []; } catch (e) { state.rssChannels = []; }
        return state.rssChannels;
      }
      function saveRssChannels() {
        MOD_01_CORE_UTILS.safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.TAB8_RSS_CHANNELS, JSON.stringify(state.rssChannels || []));
      }

      function normalizeRssChannelInput(rawLine) {
        var s = String(rawLine || '').trim();
        if (!s) return null;
        var name = s, ref = s;
        if (s.indexOf('|') !== -1) {
          var p = s.split('|');
          name = p[0].trim(); ref = p[1].trim();
        }
        var cid = '';
        if (/^UC[A-Za-z0-9_\-]{20,}$/.test(ref)) cid = ref;
        var mCh = ref.match(/\/channel\/(UC[A-Za-z0-9_\-]{20,})/i);
        if (mCh) cid = mCh[1];
        return { name: name || ref, ref: ref, channelId: cid };
      }

      function buildCurrentRadarConfigObj() {
        var kw = String((document.getElementById('tab8KeywordInput') && document.getElementById('tab8KeywordInput').value) || '').trim();
        if (!kw) return null;
        var plats = [];
        if (document.getElementById('t8PlatYT') && document.getElementById('t8PlatYT').checked) plats.push('YOUTUBE');
        if (document.getElementById('t8PlatDrive') && document.getElementById('t8PlatDrive').checked) plats.push('GOOGLE_DRIVE');
        if (document.getElementById('t8PlatDM') && document.getElementById('t8PlatDM').checked) plats.push('DAILYMOTION');
        if (document.getElementById('t8PlatVimeo') && document.getElementById('t8PlatVimeo').checked) plats.push('VIMEO');
        var bounds = computeDurationBoundsSec();
        return {
          id: 'rad_' + Date.now(),
          query: kw,
          platforms: plats.length ? plats : ['YOUTUBE'],
          minSec: bounds.minSec,
          maxSec: bounds.maxSec,
          durLabel: state.durPreset !== 'ANY' ? state.durPreset : (bounds.minSec || bounds.maxSec ? (Math.round(bounds.minSec / 60) + '-' + Math.round(bounds.maxSec / 60) + 'p') : 'Mọi thời lượng'),
          timePreset: state.timePreset || '7D',
          topicGroup: String((document.getElementById('tab8TopicFolderInp') && document.getElementById('tab8TopicFolderInp').value) || '01_Vibe_Code_Workflow').trim(),
          lastScannedAt: ''
        };
      }

      function saveCurrentSearchAsRadar() {
        var obj = buildCurrentRadarConfigObj();
        if (!obj) return MOD_01_CORE_UTILS.AppToast.show('Gõ 1 từ khóa trước khi bấm + Lưu Radar!', 'warn');
        loadSavedRadars();
        state.savedRadars = state.savedRadars.filter(function (r) { return r.query.toLowerCase() !== obj.query.toLowerCase(); });
        state.savedRadars.unshift(obj);
        saveSavedRadars();
        MOD_01_CORE_UTILS.AppToast.show('Đã lưu Radar "' + obj.query + '" (' + obj.platforms.join(', ') + ')! Bấm "Radar & RSS (0đ)" để quét 1-Click.', 'ok');
      }

      function runScanAllRssChannels(statusEl) {
        loadRssChannels();
        if (state.rssChannels.length === 0) {
          return MOD_01_CORE_UTILS.AppToast.show('Chưa có Kênh RSS nào — bấm "Nạp 5 Kênh Vibe Code Mẫu" hoặc thêm kênh trước!', 'warn');
        }
        var bounds = computeDurationBoundsSec();
        var topic = (document.getElementById('tab8TopicFolderInp') && document.getElementById('tab8TopicFolderInp').value) || '01_Vibe_Code_Workflow';
        if (statusEl) statusEl.textContent = 'Đang quét XML RSS của ' + state.rssChannels.length + ' kênh YouTube (0 điểm Quota API)...';

        return MOD_02_STORAGE_ADAPTER.callGasBackend({
          action: 'scanYoutubeChannelsRss',
          channels: state.rssChannels,
          minSec: bounds.minSec,
          maxSec: bounds.maxSec,
          excludeShorts: Boolean(!document.getElementById('t8ExcludeShorts') || document.getElementById('t8ExcludeShorts').checked),
          timePreset: state.timePreset === 'ANY' ? '3M' : state.timePreset,
          topicGroup: topic,
          youtubeKeys: loadYoutubeKeys()
        }).then(function (r) {
          if (!r || !r.ok) {
            if (statusEl) statusEl.textContent = 'Lỗi RSS: ' + ((r && r.error) || 'Cần cập nhật Code.gs v2.4.0');
            return;
          }
          // Luu lai Channel ID (UC...) da giai ma de lan quet sau nhanh gap 5 lan!
          if (r.resolvedChannelIds) {
            var changed = false;
            state.rssChannels.forEach(function (ch) {
              var foundId = r.resolvedChannelIds[ch.ref] || r.resolvedChannelIds[ch.channelId];
              if (foundId && ch.channelId !== foundId) { ch.channelId = foundId; changed = true; }
            });
            if (changed) saveRssChannels();
          }
          if (r.quotaUsed > 0) recordYoutubeQuotaUsed(r.quotaUsed);
          var vids = Array.isArray(r.videos) ? r.videos : [];
          if (vids.length === 0) {
            if (statusEl) statusEl.textContent = 'Quét RSS xong: 0 video khớp mốc ngày/thời lượng hiện tại.';
            return;
          }
          return MOD_02_STORAGE_ADAPTER.bulkPut('video_vault', vids).then(function () {
            if (statusEl) statusEl.textContent = 'THÀNH CÔNG! Quét RSS lấy được ' + vids.length + ' video mới (Tốn ' + Number(r.quotaUsed || 0) + ' điểm quota)!';
            MOD_01_CORE_UTILS.AppToast.show('Quét RSS thành công ' + vids.length + ' video mới (tốn ' + Number(r.quotaUsed || 0) + ' quota)!', 'ok');
            reload();
            MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
          });
        }).catch(function (e) {
          if (statusEl) statusEl.textContent = 'Lỗi quét RSS: ' + e.message;
        });
      }

      function runAllSavedRadarsSequentially(statusEl) {
        loadSavedRadars();
        if (state.savedRadars.length === 0) return MOD_01_CORE_UTILS.AppToast.show('Chưa có Radar Từ Khóa nào được lưu.', 'warn');
        var idx = 0, totalFound = 0;
        function nextRad() {
          if (idx >= state.savedRadars.length) {
            saveSavedRadars();
            if (statusEl) statusEl.textContent = 'HOÀN TẤT! Quét ' + state.savedRadars.length + ' Radar -> Thu được tổng ' + totalFound + ' video mới!';
            MOD_01_CORE_UTILS.AppToast.show('Quét xong toàn bộ ' + state.savedRadars.length + ' Radar (' + totalFound + ' video)!', 'ok');
            reload();
            return;
          }
          var rd = state.savedRadars[idx];
          idx++;
          if (statusEl) statusEl.textContent = 'Đang chạy Radar ' + idx + '/' + state.savedRadars.length + ': "' + rd.query + '"...';
          MOD_02_STORAGE_ADAPTER.callGasBackend({
            action: 'searchVideosMultiPlatform',
            query: rd.query,
            platforms: rd.platforms || ['YOUTUBE'],
            minSec: rd.minSec || 0,
            maxSec: rd.maxSec || 0,
            excludeShorts: true,
            timePreset: rd.lastScannedAt ? 'CUSTOM' : (rd.timePreset || '7D'),
            publishedAfter: rd.lastScannedAt || '',
            topicGroup: rd.topicGroup || '01_Vibe_Code_Workflow',
            youtubeKeys: loadYoutubeKeys(),
            vimeoToken: loadVimeoToken()
          }).then(function (r) {
            if (r && r.stats && r.stats.quotaUsed) recordYoutubeQuotaUsed(r.stats.quotaUsed);
            rd.lastScannedAt = MOD_01_CORE_UTILS.nowIso();
            var vids = (r && Array.isArray(r.videos)) ? r.videos : [];
            totalFound += vids.length;
            return vids.length > 0 ? MOD_02_STORAGE_ADAPTER.bulkPut('video_vault', vids) : Promise.resolve();
          }).then(function () { setTimeout(nextRad, 350); }).catch(function () { setTimeout(nextRad, 350); });
        }
        nextRad();
      }

      function openRadarAndRssHubModal() {
        loadSavedRadars();
        loadRssChannels();
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;

        function buildModalHtml() {
          var rRows = state.savedRadars.length === 0
            ? '<div class="muted" style="font-size:12px;">Chưa có Radar Từ Khóa nào. Gõ từ khóa ở Tab 8 rồi bấm <strong>+ Lưu Radar</strong>!</div>'
            : state.savedRadars.map(function (r, idx) {
                return '<div class="t8-radar-row">' +
                  '<div><strong>' + esc(r.query) + '</strong> <span class="badge">' + esc((r.platforms || []).join(', ')) + '</span> <span class="badge badge-blue">' + esc(r.durLabel || 'Mọi') + ' | ' + esc(r.timePreset || '7D') + '</span>' +
                  (r.lastScannedAt ? (' <span class="muted" style="font-size:10.5px;">Quét cuối: ' + esc(r.lastScannedAt.slice(0, 10)) + '</span>') : '') + '</div>' +
                  '<button type="button" class="btn" data-del-rad="' + idx + '" style="padding:2px 7px;font-size:11px;color:var(--red);">Xóa</button>' +
                '</div>';
              }).join('');

          var cRows = state.rssChannels.length === 0
            ? '<div class="muted" style="font-size:12px;">Chưa có Kênh RSS nào. Bấm <strong>Nạp 5 Kênh Vibe Code Mẫu</strong> hoặc dán <code>@handle</code> / link kênh bên dưới!</div>'
            : state.rssChannels.map(function (c, idx) {
                return '<div class="t8-radar-row">' +
                  '<div><strong>' + esc(c.name) + '</strong> <span class="muted">(' + esc(c.channelId || c.ref) + ')</span></div>' +
                  '<button type="button" class="btn" data-del-ch="' + idx + '" style="padding:2px 7px;font-size:11px;color:var(--red);">Xóa</button>' +
                '</div>';
              }).join('');

          return '<div id="t8HubStatus" style="font-size:12px;font-weight:700;color:#1d4ed8;background:#eff6ff;border:1px solid #bfdbfe;border-radius:6px;padding:7px 10px;margin-bottom:10px;">Sẵn sàng — Quét Kênh RSS YouTube tốn 0 điểm Quota API!</div>' +
            '<div style="margin-bottom:12px;">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">' +
                '<strong style="font-size:13px;">1. Kênh Chuyên Gia YouTube — Quét XML RSS (0 Quota)</strong>' +
                '<div style="display:flex;gap:5px;">' +
                  '<button type="button" class="btn" id="btnT8SeedRss" style="padding:4px 8px;font-size:11px;">Nạp 5 Kênh Mẫu</button>' +
                  '<button type="button" class="btn btn-green" id="btnT8RunRssNow" style="padding:4px 9px;font-size:11.5px;">Quét RSS Tất Cả Kênh (0đ)</button>' +
                '</div>' +
              '</div>' +
              '<div style="max-height:145px;overflow-y:auto;margin-bottom:6px;">' + cRows + '</div>' +
              '<div style="display:flex;gap:6px;">' +
                '<input id="inpT8AddRssCh" type="text" class="text-input" placeholder="Dán @handle hoặc link kênh YouTube (VD: @ColeMedin hoặc Tên | https://youtube.com/@...)">' +
                '<button type="button" class="btn btn-primary" id="btnT8AddRssCh">+ Thêm Kênh</button>' +
              '</div>' +
            '</div>' +
            '<div style="margin-bottom:10px;padding-top:10px;border-top:1px solid #e2e8f0;">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">' +
                '<strong style="font-size:13px;">2. Radar Từ Khóa Đã Lưu (' + state.savedRadars.length + ')</strong>' +
                '<button type="button" class="btn btn-primary" id="btnT8RunAllRadars" style="padding:4px 9px;font-size:11.5px;">Quét Tất Cả Radar (Chỉ Video Mới)</button>' +
              '</div>' +
              '<div style="max-height:130px;overflow-y:auto;">' + rRows + '</div>' +
            '</div>' +
            '<div style="background:#f0fdf4;border:1px solid #86efac;border-radius:6px;padding:8px 10px;font-size:11.5px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">' +
              '<span><strong>Trigger Quét Ngầm 7h Sáng:</strong> Lưu cấu hình lên Drive 0H, sau đó trong Google Apps Script chọn hàm <code>setupVideoRadarTrigger</code> bấm Run 1 lần duy nhất!</span>' +
              '<button type="button" class="btn btn-green" id="btnT8SaveCfgDrive" style="padding:4px 9px;font-size:11px;">Lưu Cấu Hình Lên Drive 0H</button>' +
            '</div>';
        }

        MOD_01_CORE_UTILS.AppModal.open({
          title: 'Radar Từ Khóa Đã Lưu & Kênh Chuyên Gia RSS (0 Quota)',
          bodyHtml: buildModalHtml(),
          buttons: [{ label: 'Đóng', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } }]
        });

        setTimeout(function () {
          var stEl = document.getElementById('t8HubStatus');
          var bSeed = document.getElementById('btnT8SeedRss');
          if (bSeed) bSeed.onclick = function () {
            STARTER_RSS_CHANNELS.forEach(function (sc) {
              if (!state.rssChannels.some(function (x) { return x.ref.toLowerCase() === sc.ref.toLowerCase(); })) state.rssChannels.push(Object.assign({}, sc));
            });
            saveRssChannels();
            openRadarAndRssHubModal();
          };
          var bAdd = document.getElementById('btnT8AddRssCh');
          if (bAdd) bAdd.onclick = function () {
            var val = (document.getElementById('inpT8AddRssCh').value || '').trim();
            var norm = normalizeRssChannelInput(val);
            if (!norm) return;
            state.rssChannels.unshift(norm);
            saveRssChannels();
            openRadarAndRssHubModal();
          };
          var bRunRss = document.getElementById('btnT8RunRssNow');
          if (bRunRss) bRunRss.onclick = function () { runScanAllRssChannels(stEl); };
          var bRunRad = document.getElementById('btnT8RunAllRadars');
          if (bRunRad) bRunRad.onclick = function () { runAllSavedRadarsSequentially(stEl); };
          var bSvDr = document.getElementById('btnT8SaveCfgDrive');
          if (bSvDr) bSvDr.onclick = function () {
            if (stEl) stEl.textContent = 'Đang lưu cấu hình Radar & Kênh RSS lên Drive 0H...';
            MOD_02_STORAGE_ADAPTER.callGasBackend({
              action: 'saveVideoRadarConfigToDrive',
              channels: state.rssChannels,
              savedRadars: state.savedRadars
            }).then(function (r) {
              if (r && r.ok) {
                if (stEl) stEl.textContent = 'ĐÃ LƯU LÊN DRIVE 0H (' + r.channelsCount + ' kênh RSS, ' + r.radarsCount + ' Radar)! Sẵn sàng chạy Trigger ngầm 7h sáng.';
                MOD_01_CORE_UTILS.AppToast.show('Đã lưu cấu hình Video Radar lên Drive 0H!', 'ok');
              } else {
                if (stEl) stEl.textContent = 'Lỗi lưu cấu hình: ' + ((r && r.error) || 'Unknown');
              }
            });
          };
          var dCh = document.querySelectorAll('[data-del-ch]');
          for (var i = 0; i < dCh.length; i++) dCh[i].onclick = function () { state.rssChannels.splice(Number(this.getAttribute('data-del-ch')), 1); saveRssChannels(); openRadarAndRssHubModal(); };
          var dRd = document.querySelectorAll('[data-del-rad]');
          for (var j = 0; j < dRd.length; j++) dRd[j].onclick = function () { state.savedRadars.splice(Number(this.getAttribute('data-del-rad')), 1); saveSavedRadars(); openRadarAndRssHubModal(); };
        }, 40);
      }

      /* === 2C. PHASE 3 ENGINES — CHONG CLICKBAIT, MUC LUC CHUONG, CHI PHI 0D, BINH LUAN 1-QUOTA, SO SANH & LO TRINH HOC === */
      function parseVideoChapters(descText) {
        var lines = String(descText || '').split(/\r?\n/);
        var chapters = [];
        var seenSec = {};
        var lineRe = /^\s*(?:[-*•|\[\(]\s*)?(?:(\d{1,2}):)?(\d{1,2}):(\d{2})(?:\s*[\]\)\-–—:]\s*|\s+)(.+?)\s*$/;
        for (var i = 0; i < lines.length && chapters.length < 40; i++) {
          var m = lines[i].match(lineRe);
          if (!m) continue;
          var h = m[1] ? parseInt(m[1], 10) : 0;
          var mn = parseInt(m[2], 10);
          var sc = parseInt(m[3], 10);
          if (mn >= 60 || sc >= 60) continue;
          var totalSec = (h * 3600) + (mn * 60) + sc;
          var label = String(m[4] || '').replace(/^[-–—:|•\s]+/, '').trim().substring(0, 72);
          if (!label || label.length < 2) continue;
          if (seenSec[totalSec]) continue;
          seenSec[totalSec] = true;
          var pad = function (n) { return n < 10 ? ('0' + n) : String(n); };
          var timeStr = h > 0 ? (h + ':' + pad(mn) + ':' + pad(sc)) : (pad(mn) + ':' + pad(sc));
          chapters.push({ timeStr: timeStr, sec: totalSec, label: label });
        }
        chapters.sort(function (a, b) { return a.sec - b.sec; });
        return chapters;
      }

      function computeVideoIntelProfile(v, extraCommentUrls) {
        var title = String((v && v.Title) || '');
        var desc = String((v && v.DescriptionPreview) || '');
        var hay = (title + ' ' + desc + ' ' + String((v && v.TechStackTags) || '')).toLowerCase();
        var views = Number((v && v.ViewCount) || 0);
        var likes = Number((v && v.LikeCount) || 0);
        var comments = Number((v && v.CommentCount) || 0);
        var durSec = Number((v && v.DurationSec) || 0);

        // 1. Ty le tuong tac thuc (Like/View) & Van toc (Views/Ngay)
        var likeRatioPct = (views > 0 && likes > 0) ? ((likes / views) * 100) : 0;
        var pubMs = (v && v.PublishedAt) ? new Date(v.PublishedAt).getTime() : NaN;
        var ageDays = (!isNaN(pubMs) && pubMs > 0) ? Math.max(1, Math.round((Date.now() - pubMs) / 86400000)) : 30;
        var viewsPerDay = views > 0 ? Math.round(views / ageDays) : 0;
        var isBreakout = Boolean((ageDays <= 30 && viewsPerDay >= 1500) || viewsPerDay >= 3500);

        // 2. Boc Muc luc Chuong (Timestamps)
        var chapters = parseVideoChapters(desc);

        // 3. Bo loc Diet Hype AI vs Tutorial Xay That
        var hypeRe = /\b(rip\s+(coder|dev|programmer|lập trình)|hủy diệt|chết hết|thay thế hoàn toàn|kiếm \$?\d+k|make \$\d+k|insane news|shocking|is dead|over for|nobody knows|secret hack|phá sản|sập tiệm|đổi đời trong|không cần học code nữa)\b/gi;
        var tutRe = /\b(full course|build from scratch|step by step|end[- ]to[- ]end|walkthrough|tutorial|hands[- ]on|live coding|github repo|source code|architecture|workflow|deploy|cầm tay chỉ việc|hướng dẫn chi tiết|xây dựng từ đầu|thực chiến|tự làm)\b/gi;
        var hypeHits = (title + ' ' + desc.substring(0, 300)).match(hypeRe) || [];
        var tutHits = hay.match(tutRe) || [];
        var isTutorial = tutHits.length > 0 || chapters.length >= 3 || durSec >= 1200;
        var isHype = hypeHits.length > 0 && tutHits.length === 0 && chapters.length < 3;

        // 4. Nhan Chi Phi That (0d OK vs API/Tool Tra Phi)
        var paidHits = [];
        var paidChecks = [
          [/claude\s*code|anthropic\s*api|claude\s*max|claude\s*pro/, 'Claude trả phí'],
          [/cursor\s*pro|windsurf\s*pro|devin\s*ai|lovable\s*pro|bolt\s*pro/, 'IDE/Builder trả phí'],
          [/openai\s*api|gpt-4o|chatgpt\s*plus/, 'OpenAI API'],
          [/elevenlabs|heygen|runway|kling|fal\.ai|replicate/, 'Audio/Video trả phí'],
          [/zapier|make\.com|airtable\s*pro/, 'SaaS Automation phí tháng']
        ];
        for (var p = 0; p < paidChecks.length; p++) {
          if (paidChecks[p][0].test(hay)) paidHits.push(paidChecks[p][1]);
        }
        var hasFreeSignal = /\b(free|0 đồng|miễn phí|open[- ]source|gemini|ollama|local|apps script|google sheets|cloudflare|neon|pocketbase|self[- ]host|n8n|notebooklm)\b/i.test(hay);
        var isFreeFriendly = (paidHits.length === 0) || hasFreeSignal;
        var costLabel = paidHits.length === 0
          ? '0đ OK'
          : (hasFreeSignal ? ('0đ / Có thể đổi từ ' + paidHits[0]) : ('Dùng ' + paidHits.slice(0, 2).join(', ')));

        // 5. Hop Vu Khi an trong Mo ta + Binh luan
        var descUrls = MOD_01_CORE_UTILS.LinkHighlighter.extractAllUrls(desc);
        var allUrls = descUrls.slice();
        var seenU = {};
        allUrls.forEach(function (u) { seenU[u.toLowerCase()] = true; });
        (extraCommentUrls || []).forEach(function (u) {
          if (u && !seenU[u.toLowerCase()]) { seenU[u.toLowerCase()] = true; allUrls.push(u); }
        });

        var artifacts = [];
        if (allUrls.some(function (u) { return /github\.com/i.test(u); })) artifacts.push('GitHub Repo');
        if (allUrls.some(function (u) { return /drive\.google\.com|docs\.google\.com|\.pdf($|\?)/i.test(u); })) artifacts.push('Drive / PDF');
        if (/\.cursorrules|claude\.md|skill\.md|system prompt|prompt mẫu|rules/i.test(hay)) artifacts.push('Rules / Prompt');
        if (allUrls.some(function (u) { return !/github\.com|drive\.google|docs\.google|youtube\.com|youtu\.be|twitter\.com|x\.com|linkedin\.com|instagram\.com|facebook\.com|discord\.gg/i.test(u); })) artifacts.push('AI App / Tool');

        // 6. Canh bao Do moi Kien thuc (Obsolescence Flag) cho chu de AI/Vibe Code thay doi nhanh
        var isFastTopic = /vibe|agent|mcp|cursor|claude|gemini|n8n|llm|ai|openai|nextjs|windsurf/i.test(hay + ' ' + String((v && v.TopicGroup) || ''));
        var obsolescence = null;
        if (isFastTopic && ageDays >= 365) {
          obsolescence = { level: 'OLD_1Y', label: 'Cũ >1 năm (' + Math.round(ageDays / 30) + 'th) — Kiểm tra bản mới!' };
        } else if (isFastTopic && ageDays >= 180) {
          obsolescence = { level: 'OLD_6M', label: 'Trên 6 tháng (' + Math.round(ageDays / 30) + 'th)' };
        }

        // 7. Diem Mat Do Kien Thuc (Signal-to-Noise Score 0-100)
        var score = 50;
        if (chapters.length >= 6) score += 16;
        else if (chapters.length >= 3) score += 10;
        if (tutHits.length >= 2) score += 12;
        else if (tutHits.length === 1) score += 7;
        if (allUrls.some(function (u) { return /github\.com/i.test(u); })) score += 10;
        if (artifacts.indexOf('Rules / Prompt') !== -1) score += 6;
        if (likeRatioPct >= 4.0) score += 10;
        else if (likeRatioPct >= 2.5) score += 5;
        else if (views >= 5000 && likeRatioPct > 0 && likeRatioPct < 1.0) score -= 14;
        if (durSec >= 900 && durSec <= 5400) score += 6;
        if (v && v.HasCaptions) score += 4;
        if (isHype) score -= 28;
        if (obsolescence && obsolescence.level === 'OLD_1Y') score -= 8;
        score = Math.max(5, Math.min(100, Math.round(score)));

        var qualityLabel = isHype || score < 40
          ? 'Cảnh báo Hype/Clickbait'
          : (score >= 78 ? 'Cầm tay chỉ việc' : (score >= 60 ? 'Chuyên sâu' : 'Tổng quan'));
        var qualityCls = (isHype || score < 40) ? 't8-sig-hype' : (score >= 78 ? 't8-sig-high' : 't8-sig-mid');

        return {
          likeRatioPct: likeRatioPct,
          ageDays: ageDays,
          viewsPerDay: viewsPerDay,
          isBreakout: isBreakout,
          chapters: chapters,
          isHype: isHype,
          isTutorial: isTutorial,
          isFreeFriendly: isFreeFriendly,
          paidHits: paidHits,
          costLabel: costLabel,
          allUrls: allUrls,
          artifacts: artifacts,
          obsolescence: obsolescence,
          signalScore: score,
          qualityLabel: qualityLabel,
          qualityCls: qualityCls
        };
      }

      function buildVideoUrlAtSeconds(v, sec) {
        var s = Math.max(0, Math.floor(Number(sec || 0)));
        if (!v || !v.VideoUrl) return '';
        if (v.Platform === 'YOUTUBE' && s > 0) {
          return v.VideoUrl + (v.VideoUrl.indexOf('?') === -1 ? ('?t=' + s) : ('&t=' + s));
        }
        return v.VideoUrl;
      }

      function buildEmbedUrlAtSeconds(v, sec) {
        var s = Math.max(0, Math.floor(Number(sec || 0)));
        if (!v || !v.EmbedUrl) return '';
        if (v.Platform === 'YOUTUBE' && s > 0) {
          return v.EmbedUrl + (v.EmbedUrl.indexOf('?') === -1 ? ('?start=' + s) : ('&start=' + s));
        }
        return v.EmbedUrl;
      }

      /* DOC & CACHE TOP 20 BINH LUAN GIA TRI YOUTUBE (CHI 1 QUOTA — LUU INDEXEDDB APP_META!) */
      function buildVideoCommentsMetaKey(videoUuid) { return 't8_vcmt_' + String(videoUuid || '').trim(); }

      function loadCachedVideoComments(videoUuid) {
        if (!videoUuid) return Promise.resolve(null);
        if (state.commentsCacheByUuid[videoUuid]) return Promise.resolve(state.commentsCacheByUuid[videoUuid]);
        return Promise.resolve().then(function () {
          return MOD_02_STORAGE_ADAPTER.getByKey('app_meta', buildVideoCommentsMetaKey(videoUuid));
        }).then(function (rec) {
          if (rec && Array.isArray(rec.comments)) {
            state.commentsCacheByUuid[videoUuid] = rec;
            return rec;
          }
          return null;
        }).catch(function () { return null; });
      }

      function fetchAndCacheTopComments(videoRec, btnEl) {
        if (!videoRec || videoRec.Platform !== 'YOUTUBE') {
          return MOD_01_CORE_UTILS.AppToast.show('Chức năng đọc Top 20 bình luận (1 Quota) áp dụng cho video YouTube.', 'info');
        }
        var keys = loadYoutubeKeys();
        if (keys.length === 0) {
          return MOD_01_CORE_UTILS.AppToast.show('Hãy nạp ít nhất 1 YouTube API Key trong nút "Key YT / Vimeo" trước nhé!', 'warn');
        }
        if (btnEl) { btnEl.disabled = true; btnEl.textContent = 'Đang lọc Top 20 bình luận...'; }
        MOD_02_STORAGE_ADAPTER.callGasBackend({
          action: 'fetchYoutubeVideoTopComments',
          videoId: videoRec.ExternalId,
          channelId: videoRec.ChannelId || '',
          youtubeKeys: keys
        }).then(function (res) {
          if (btnEl) { btnEl.disabled = false; btnEl.textContent = 'Đọc Top 20 Bình Luận (1 Quota)'; }
          if (!res || !res.ok) {
            return MOD_01_CORE_UTILS.AppToast.show((res && res.error) || 'Chưa đọc được bình luận YouTube.', 'err');
          }
          if (res.quotaUsed > 0) recordYoutubeQuotaUsed(res.quotaUsed);
          var pack = {
            MetaKey: buildVideoCommentsMetaKey(videoRec.VideoUUID),
            comments: res.comments || [],
            allLinks: res.allLinks || [],
            droppedJunk: Number(res.droppedJunk || 0),
            note: res.note || '',
            fetchedAt: MOD_01_CORE_UTILS.nowIso()
          };
          state.commentsCacheByUuid[videoRec.VideoUUID] = pack;
          return MOD_02_STORAGE_ADAPTER.put('app_meta', pack).then(function () {
            MOD_01_CORE_UTILS.AppToast.show(
              'Đã lọc xong ' + pack.comments.length + ' bình luận giá trị (xóa ' + pack.droppedJunk + ' rác | gom ' + pack.allLinks.length + ' link — tốn 1 Quota)!',
              'ok'
            );
            render();
          });
        }).catch(function (err) {
          if (btnEl) { btnEl.disabled = false; btnEl.textContent = 'Đọc Top 20 Bình Luận (1 Quota)'; }
          MOD_01_CORE_UTILS.AppToast.show('Lỗi đọc bình luận: ' + err.message, 'err');
        });
      }

      /* AI CHAM DIEM MAT DO KIEN THUC CHO 1 VIDEO */
      function runAiSignalAuditModal(videoRec, intel, cmtPack) {
        var cmtText = (cmtPack && Array.isArray(cmtPack.comments) && cmtPack.comments.length)
          ? cmtPack.comments.slice(0, 8).map(function (c) { return '[' + c.tag + '] ' + c.author + ': ' + c.text.substring(0, 180); }).join('\n')
          : '(Chưa đọc bình luận)';
        var chapText = intel.chapters.length
          ? intel.chapters.slice(0, 15).map(function (c) { return c.timeStr + ' ' + c.label; }).join('\n')
          : '(Không có mục lục chương)';

        MOD_01_CORE_UTILS.AppModal.open({
          title: 'AI Thẩm Định Mật Độ Kiến Thức — ' + videoRec.Title,
          bodyHtml: '<div id="t8AiAuditBox" class="code-box" style="max-height:360px;min-height:110px;">Đang nhờ AI chấm mật độ thực chiến, phát hiện clickbait/phí ẩn &amp; chốt có nên dành ' + MOD_01_CORE_UTILS.escapeHtmlSafe(videoRec.DurationLabel || '') + ' để xem không...</div>',
          buttons: [{ label: 'Đóng', cls: 'btn btn-primary', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } }]
        });

        var prompt = [
          'Bạn là chuyên gia thẩm định học liệu Vibe Code & AI Agent (ưu tiên thực chiến 0 đồng, ghét video hype/clickbait).',
          'Hãy chấm thẩm định video sau trong 5 mục cực gọn (tiếng Việt thuần sạch, không dùng dấu ** thừa):',
          '- Tiêu đề: ' + videoRec.Title + ' (' + videoRec.Platform + ' | ' + videoRec.DurationLabel + ' | Đăng: ' + String(videoRec.PublishedAt || '').slice(0, 10) + ')',
          '- Thống kê: ' + videoRec.ViewCount + ' views | Like/View: ' + intel.likeRatioPct.toFixed(1) + '% | Views/Ngày: ' + intel.viewsPerDay,
          '- Mục lục chương:\n' + chapText,
          '- Mô tả:\n' + String(videoRec.DescriptionPreview || '').substring(0, 1400),
          '- Top bình luận:\n' + cmtText,
          '',
          'TRẢ LỜI 5 MỤC:',
          '1. CHỐT NHANH: Nên XEM HẾT / CHỈ XEM CHƯƠNG NÀO / hay BỎ QUA? (Chấm điểm 0–100 & gán 1 nhãn: Cầm tay chỉ việc / Chuyên sâu / Tổng quan / Clickbait).',
          '2. BẠN HỌC ĐƯỢC GÌ THẬT SỰ từ video này?',
          '3. CẢNH BÁO CHI PHÍ ẨN / CÔNG CỤ TRẢ PHÍ / KIẾN THỨC LỖI THỜI (nếu có).',
          '4. PHẢN BIỆN TỪ BÌNH LUẬN hoặc điểm cần lưu ý khi làm theo trên hạ tầng 0đ (Gemini Pro / GAS / Neon).',
          '5. ĐỀ XUẤT MỐC GIÂY NÊN NHẢY THẲNG TỚI (nếu có mục lục chương).'
        ].join('\n');

        MOD_03_AI_ADAPTER.callAI({ tier: 'FAST', maxTokens: 1400, prompt: prompt }).then(function (res) {
          var box = document.getElementById('t8AiAuditBox');
          if (box) box.textContent = res.text;
        }).catch(function (err) {
          var box = document.getElementById('t8AiAuditBox');
          if (box) box.textContent = 'Lỗi AI: ' + err.message + ' (kiểm tra API Key trong Phòng Máy).';
        });
      }

      /* BANG SO SANH CHEO 2-5 VIDEO + AI CHOT #1 + LO TRINH HOC AI (3-10 VIDEO) */
      function renderCompareMatrix() {
        var card = document.getElementById('tab8CompareCard');
        var box = document.getElementById('tab8CompareMatrixContainer');
        var cntLbl = document.getElementById('tab8CompareCountLbl');
        var picked = getCheckedVideosList();
        if (cntLbl) cntLbl.textContent = String(picked.length);
        if (!card || !box) return;
        card.style.display = state.compareOpen ? 'block' : 'none';
        if (!state.compareOpen) return;

        var top5 = picked.slice(0, 5);
        if (top5.length < 2) {
          box.innerHTML = '<div class="state-box"><p>Hãy tick chọn <strong>2–5 video</strong> ở cột trái để đặt lên Bảng So Sánh Chéo (hoặc tick <strong>3–10 video</strong> rồi bấm <strong>AI Xếp Lộ Trình Học</strong>)!</p></div>';
          return;
        }
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        var profiles = top5.map(function (v) { return computeVideoIntelProfile(v); });
        function buildRow(lbl, fn) {
          return '<tr><th style="width:155px;background:#f8fafc;">' + lbl + '</th>' + top5.map(function (v, idx) { return '<td>' + fn(v, profiles[idx]) + '</td>'; }).join('') + '</tr>';
        }
        var head = '<tr><th style="background:#f1f5f9;">Tiêu chí</th>' + top5.map(function (v) {
          return '<th style="background:#eff6ff;"><a href="' + esc(v.VideoUrl) + '" target="_blank" rel="noopener" style="color:var(--primary);text-decoration:none;">' + esc(String(v.Title || '').substring(0, 52)) + ' ↗</a></th>';
        }).join('') + '</tr>';

        var rows = [
          buildRow('Điểm Chất Lượng', function (v, pr) { return '<span class="' + pr.qualityCls + '">' + pr.signalScore + '/100 — ' + esc(pr.qualityLabel) + '</span>'; }),
          buildRow('Nền tảng & Thời lượng', function (v) { return '<span class="t8-plat-badge ' + getPlatformBadgeClass(v.Platform) + '">' + esc(v.Platform) + '</span> <span class="t8-dur-pill">' + esc(v.DurationLabel || '') + '</span>'; }),
          buildRow('Ngày đăng & Độ mới', function (v, pr) { return esc(String(v.PublishedAt || '').slice(0, 10)) + (pr.obsolescence ? (' <span class="t8-obs-warn">' + esc(pr.obsolescence.label) + '</span>') : ' <span class="badge badge-green">Mới</span>'); }),
          buildRow('Like/View & Tốc độ', function (v, pr) { return '<strong>' + (pr.likeRatioPct > 0 ? pr.likeRatioPct.toFixed(1) + '%' : '-') + '</strong> | ' + Number(pr.viewsPerDay || 0).toLocaleString() + ' v/ngày' + (pr.isBreakout ? ' <span class="t8-vel-hot">ĐỘT BIẾN</span>' : ''); }),
          buildRow('Mục Lục Chương', function (v, pr) { return pr.chapters.length > 0 ? ('<strong>' + pr.chapters.length + ' chương</strong><div class="muted" style="font-size:10.5px;">' + esc(pr.chapters.slice(0, 3).map(function (c) { return c.timeStr + ' ' + c.label; }).join(' | ')) + '</div>') : '<span class="muted">Không có chương</span>'; }),
          buildRow('Tech Stack & Chi phí', function (v, pr) { return '<span class="' + (pr.isFreeFriendly ? 't8-cost-free' : 't8-cost-paid') + '">' + esc(pr.costLabel) + '</span><div class="muted" style="font-size:11px;margin-top:2px;">' + esc(v.TechStackTags || '-') + '</div>'; }),
          buildRow('Hộp Vũ Khí & Link', function (v, pr) { return '<strong>' + pr.allUrls.length + ' link</strong> ' + (pr.artifacts.length ? ('(' + esc(pr.artifacts.join(', ')) + ')') : ''); })
        ].join('');

        box.innerHTML = '<div style="overflow-x:auto;"><table class="cmp-table"><thead>' + head + '</thead><tbody>' + rows + '</tbody></table></div>';
      }

      function runAiPickBestOrLearningPath(mode) {
        var picked = getCheckedVideosList();
        var minReq = mode === 'path' ? 3 : 2;
        if (picked.length < minReq) {
          return MOD_01_CORE_UTILS.AppToast.show('Hãy tick chọn ít nhất ' + minReq + ' video ở cột trái trước nhé!', 'warn');
        }
        var sliceList = picked.slice(0, mode === 'path' ? 10 : 5);
        var outEl = document.getElementById('tab8AiIntelOutput');
        if (outEl) {
          outEl.style.display = 'block';
          outEl.textContent = mode === 'path'
            ? ('Đang nhờ AI sắp xếp Lộ Trình Học 4 Cấp Độ cho ' + sliceList.length + ' video (tự lọc bỏ video trùng lặp)...')
            : ('Đang nhờ AI đối chiếu ' + sliceList.length + ' video để chốt ĐÚNG 1 VIDEO #1 đáng xem nhất...');
        }

        var digest = sliceList.map(function (v, idx) {
          var pr = computeVideoIntelProfile(v);
          return 'VIDEO #' + (idx + 1) + ': ' + v.Title + ' (' + v.Platform + ' | ' + v.DurationLabel + ' | Đăng: ' + String(v.PublishedAt || '').slice(0, 10) + ')\n' +
            '- Kênh: ' + v.ChannelName + ' | Signal: ' + pr.signalScore + '/100 (' + pr.qualityLabel + ') | Like/View: ' + pr.likeRatioPct.toFixed(1) + '% | Views/Ngày: ' + pr.viewsPerDay + '\n' +
            '- Tech Stack & Chi phí: ' + (v.TechStackTags || '-') + ' | ' + pr.costLabel + '\n' +
            '- Mục lục (' + pr.chapters.length + ' chương): ' + (pr.chapters.slice(0, 6).map(function (c) { return c.timeStr + ' ' + c.label; }).join(' ; ') || 'Không có') + '\n' +
            '- Mô tả ngắn: ' + String(v.DescriptionPreview || '').substring(0, 260);
        }).join('\n\n===\n\n');

        var prompt = mode === 'path'
          ? [
              'Bạn là Kiến trúc sư Lộ trình Học Tập cho người học Vibe Code & AI Agent (ưu tiên thực chiến 0 đồng, ghét xem trùng lặp).',
              'Dưới đây là ' + sliceList.length + ' video người dùng vừa chọn. Hãy sắp xếp thành LỘ TRÌNH XEM 4 CẤP ĐỘ rõ ràng bằng tiếng Việt thuần sạch:',
              'CẤP 1 — NỀN TẢNG TƯ DUY (Xem đầu tiên để hiểu bức tranh tổng thể)',
              'CẤP 2 — CÀI ĐẶT & CHẠY BÀI ĐẦU TIÊN (Cầm tay chỉ việc ra sản phẩm nhỏ)',
              'CẤP 3 — DỰ ÁN THỰC CHIẾN NÂNG CAO (Xây hệ thống trọn vẹn)',
              'CẤP 4 — DEBUG, TỐI ƯU & SCALE-UP (Xử lý lỗi, bảo mật, mở rộng)',
              'VIDEO TRÙNG NỘI DUNG / HYPE NÊN BỎ QUA (chỉ rõ vì sao nên skip để tiết kiệm thời gian).',
              '\nDANH SÁCH VIDEO:\n' + digest
            ].join('\n')
          : [
              'Bạn là cố vấn chọn lọc video học Vibe Code & AI Agent (ưu tiên thực chiến 0đ, cập nhật mới, có mục lục & code thật).',
              'Hãy so sánh trực tiếp ' + sliceList.length + ' video dưới đây bằng tiếng Việt thuần sạch (không dùng dấu ** thừa):',
              '1. CHỐT VIDEO SỐ #1 ĐÁNG XEM NHẤT (nêu 3 lý do cụ thể vượt trội các video còn lại).',
              '2. VIDEO XẾP #2 ĐỂ XEM BỔ SUNG (bổ khuyết gì cho video #1?).',
              '3. VIDEO NÊN BỎ QUA (nếu lỗi thời, hype hoặc đòi công cụ trả phí đắt).',
              '\nDANH SÁCH SO SÁNH:\n' + digest
            ].join('\n');

        MOD_03_AI_ADAPTER.callAI({ tier: 'SMART', maxTokens: 1800, prompt: prompt }).then(function (res) {
          if (outEl) outEl.textContent = res.text;
        }).catch(function (err) {
          if (outEl) outEl.textContent = 'Lỗi AI: ' + err.message;
        });
      }

      /* === 2D. PHASE 4 ENGINES — NOTEBOOKLM AUTO-BATCHER, 4 MAU TOM TAT AI, DICH CLAUDE->GEMINI, MOC GIAY VANG, WHISPER .BAT, CSV, DEAD CHECK & NEON SCALE === */
      var SUMMARY_TEMPLATES = {
        SOP: {
          label: '1. SOP Từng Bước',
          guide: 'Trích xuất thành QUY TRÌNH THỰC HIỆN TỪNG BƯỚC (Bước 1 -> Bước 2 -> Bước 3 -> Kiểm chứng kết quả) rõ ràng, cầm tay chỉ việc cho người không biết code.'
        },
        TECH: {
          label: '2. Kỹ Thuật / Code / Tools',
          guide: 'Tách rõ Kiến trúc hệ thống, Tech Stack (0đ vs trả phí), toàn bộ câu lệnh/Prompt/Rules (.cursorrules, CLAUDE.md) và các lỗi kỹ thuật cần tránh.'
        },
        ACADEMIC: {
          label: '3. Học Thuật / Chuyên Môn',
          guide: 'Hệ thống hóa theo chuẩn chuyên môn: Luận điểm cốt lõi, Tiêu chuẩn/Tiêu chí đánh giá, Bằng chứng/Ví dụ thực tế và Lưu ý giới hạn áp dụng.'
        },
        EDTECH: {
          label: '4. Giảng Dạy / EMI-CLIL',
          guide: 'Chuyển hóa thành học liệu giảng dạy EMI/CLIL: Bảng thuật ngữ Anh–Việt cốt lõi, 3 ý giảng dễ hiểu và 5 câu hỏi trắc nghiệm kiểm tra nhanh.'
        }
,
        DEEP_DIVE: {
          label: '5. Deep-Dive 5 Lớp (NotebookLM)',
          guide: 'Phân tích CỰC SÂU khai thác 100% giá trị từ lời thoại (transcript) theo đúng 5 lớp: (1) Bản chất cốt lõi & Mô hình tư duy (Mental Models); (2) Quy trình thực thi từng bước chi tiết kèm Mốc Giây Vàng [MM:SS]; (3) Kho Vũ Khí Ẩn (gom sạch mọi Prompt, System Rules, GitHub Repo, thư viện, lệnh CLI xuất hiện); (4) Phản biện & Điểm Mù (chỗ nào tác giả lướt nhanh, chi phí ẩn, rủi ro thực tế); (5) Kế Hoạch Áp Dụng Ngay vào hệ thống cá nhân (3 việc làm ngay hôm nay).'
        }      };

      function parseTimeInputToSec(str) {
        var s = String(str || '').trim();
        if (!s) return 0;
        if (/^\d+$/.test(s)) return parseInt(s, 10);
        var m = s.match(/^(?:(\d{1,2}):)?(\d{1,2}):(\d{2})$/);
        if (!m) return 0;
        return (parseInt(m[1] || '0', 10) * 3600) + (parseInt(m[2], 10) * 60) + parseInt(m[3], 10);
      }

      function formatSecNice(sec) {
        var s = Math.max(0, Math.floor(Number(sec || 0)));
        var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
        var pad = function (n) { return n < 10 ? ('0' + n) : String(n); };
        return h > 0 ? (h + ':' + pad(m) + ':' + pad(r)) : (pad(m) + ':' + pad(r));
      }

      /* 1) NOTEBOOKLM AUTO-BATCHER (CHIA LO 30-45 LINK CHO DA TAI KHOAN GOOGLE) */
      function splitVideosIntoNotebookLmBatches(videos, batchSize) {
        var size = Math.max(5, Math.min(50, Number(batchSize || 35)));
        var clean = (videos || []).filter(function (v) { return v && v.VideoUrl; });
        var batches = [];
        for (var i = 0; i < clean.length; i += size) {
          batches.push({
            lotNumber: batches.length + 1,
            videos: clean.slice(i, i + size)
          });
        }
        return batches;
      }

      function loadNblmBatchLog() {
        try { return JSON.parse(MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.TAB8_NBLM_BATCH_LOG, '{}')) || {}; } catch (e) { return {}; }
      }
      function saveNblmBatchLog(obj) {
        MOD_01_CORE_UTILS.safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.TAB8_NBLM_BATCH_LOG, JSON.stringify(obj || {}));
      }

      function openNotebookLmAutoBatcherModal() {
        var picked = getCheckedVideosList();
        var pool = picked.length > 0 ? picked : state.filteredVideos;
        if (pool.length === 0) {
          return MOD_01_CORE_UTILS.AppToast.show('Chưa có video nào để chia lô nạp NotebookLM!', 'warn');
        }
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        var batchSize = 35;

        var masterNblmPrompt = [
          'Dựa trên toàn bộ nguồn video trong Notebook này, hãy tổng hợp thành CẨM NANG THỰC CHIẾN VIBE CODE & AI AGENT bằng tiếng Việt thuần sạch:',
          '1. BẢN ĐỒ KIẾN TRÚC & CÔNG CỤ 0 ĐỒNG (tách rõ công cụ miễn phí vs trả phí).',
          '2. QUY TRÌNH CẦM TAY CHỈ VIỆC (Bước 1 -> Bước N, không bỏ sót thao tác quan trọng).',
          '3. KHO VŨ KHÍ (gom sạch mọi Prompt, System Rules, lệnh CLI, tên GitHub Repo & cấu trúc thư mục được nhắc tới).',
          '4. CÁC LỖI HAY GẶP & BÀI HỌC XƯƠNG MÁU khi triển khai thực tế.'
        ].join('\n');

        function renderBatcherHtml(curSize) {
          var batches = splitVideosIntoNotebookLmBatches(pool, curSize);
          var logMap = loadNblmBatchLog();
          var rows = batches.map(function (b) {
            var sig = 'lot_' + b.lotNumber + '_' + b.videos.length + '_' + (b.videos[0] ? b.videos[0].VideoUUID : '');
            var fedAcc = logMap[sig] || '';
            return '<div class="t8-nblm-lot ' + (fedAcc ? 'fed' : '') + '">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">' +
                '<div><strong>Lô #' + b.lotNumber + ' (' + b.videos.length + ' video)</strong> ' +
                  (fedAcc ? ('<span class="badge badge-green">✓ Đã nạp: ' + esc(fedAcc) + '</span>') : '<span class="badge">Chưa nạp</span>') +
                '</div>' +
                '<div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;">' +
                  '<input type="text" class="text-input t8-nblm-acc" data-lot-sig="' + esc(sig) + '" value="' + esc(fedAcc || ('Acc ' + String.fromCharCode(64 + b.lotNumber))) + '" style="width:92px;padding:3px 6px;font-size:11px;" placeholder="Acc A/B...">' +
                  '<button type="button" class="btn btn-primary" data-copy-lot="' + (b.lotNumber - 1) + '" data-lot-sig="' + esc(sig) + '" style="padding:4px 8px;font-size:11px;">Copy ' + b.videos.length + ' Link &amp; Mở NBLM ↗</button>' +
                '</div>' +
              '</div>' +
              '<div class="muted" style="font-size:11px;margin-top:4px;">Gồm: ' + esc(b.videos.slice(0, 3).map(function (v) { return String(v.Title || '').substring(0, 36); }).join(' | ')) + (b.videos.length > 3 ? (' ... (+' + (b.videos.length - 3) + ')') : '') + '</div>' +
            '</div>';
          }).join('');

          return '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">' +
            '<span class="muted">Đang chia <strong>' + pool.length + ' video</strong> (' + (picked.length > 0 ? 'đã tick' : 'toàn danh sách đang lọc') + ') thành <strong>' + batches.length + ' lô</strong> không trùng nhau cho đa tài khoản Google!</span>' +
            '<div style="display:flex;gap:5px;align-items:center;">' +
              '<label style="font-size:11.5px;font-weight:700;">Số link/lô:</label>' +
              '<select id="selT8NblmSize" class="ws-select" style="width:92px;"><option value="25"' + (curSize === 25 ? ' selected' : '') + '>25 link</option><option value="35"' + (curSize === 35 ? ' selected' : '') + '>35 link</option><option value="45"' + (curSize === 45 ? ' selected' : '') + '>45 link</option></select>' +
            '</div>' +
          '</div>' +
          '<div style="max-height:240px;overflow-y:auto;margin-bottom:10px;">' + rows + '</div>' +
          '<div class="section-label">Master Prompt Khai Thác Sâu Dán Vào NotebookLM:</div>' +
          '<div class="code-box" style="max-height:130px;font-size:11.5px;"><button type="button" class="code-copy-btn" id="btnT8CopyMasterNblmP">Copy Prompt</button>' + esc(masterNblmPrompt) + '</div>';
        }

        function mountBatcher(curSize) {
          MOD_01_CORE_UTILS.AppModal.open({
            title: 'NotebookLM Auto-Batcher — Chia Lô Đa Tài Khoản Google (0 Trùng Lặp)',
            bodyHtml: renderBatcherHtml(curSize),
            buttons: [{ label: 'Đóng', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } }]
          });
          setTimeout(function () {
            var batches = splitVideosIntoNotebookLmBatches(pool, curSize);
            var sel = document.getElementById('selT8NblmSize');
            if (sel) sel.onchange = function () { batchSize = Number(this.value) || 35; mountBatcher(batchSize); };
            var bMp = document.getElementById('btnT8CopyMasterNblmP');
            if (bMp) bMp.onclick = function () { MOD_01_CORE_UTILS.copyPlainText(masterNblmPrompt, 'Đã Copy Master Prompt khai thác NotebookLM!'); };

            var cBtns = document.querySelectorAll('[data-copy-lot]');
            for (var i = 0; i < cBtns.length; i++) {
              cBtns[i].onclick = function () {
                var idx = Number(this.getAttribute('data-copy-lot'));
                var sig = this.getAttribute('data-lot-sig');
                var lot = batches[idx];
                if (!lot) return;
                var accInp = document.querySelector('.t8-nblm-acc[data-lot-sig="' + sig + '"]');
                var accName = (accInp && accInp.value.trim()) || ('Acc ' + (idx + 1));
                var linksStr = lot.videos.map(function (v) { return v.VideoUrl; }).join('\n');
                MOD_01_CORE_UTILS.copyPlainText(linksStr, 'Đã Copy ' + lot.videos.length + ' link của Lô #' + lot.lotNumber + ' (' + accName + ')! Dán vào NotebookLM ngay.');
                var logMap = loadNblmBatchLog();
                logMap[sig] = accName;
                saveNblmBatchLog(logMap);
                // Danh dau PipelineStatus = NBLM_ADDED cho toan bo video trong lo
                var upd = lot.videos.map(function (v) {
                  v.PipelineStatus = 'NBLM_ADDED';
                  v.UpdatedAt = MOD_01_CORE_UTILS.nowIso();
                  return v;
                });
                MOD_02_STORAGE_ADAPTER.bulkPut('video_vault', upd).then(function () {
                  window.open('https://notebooklm.google.com/', '_blank', 'noopener');
                  mountBatcher(curSize);
                  reload();
                });
              };
            }
          }, 40);
        }
        mountBatcher(batchSize);
      }

      /* 2) 4 MAU TOM TAT AI CAU TRUC + DICH QUY TRINH CLAUDE/CURSOR -> GEMINI PRO 0D + GOP CAM NANG DA VIDEO */
      function buildStructuredSummaryPrompt(v, tplKey) {
        var tpl = SUMMARY_TEMPLATES[tplKey] || SUMMARY_TEMPLATES.SOP;
        var intel = computeVideoIntelProfile(v);
        var chaps = intel.chapters.length ? ('\nMục lục chương:\n' + intel.chapters.slice(0, 15).map(function (c) { return '- ' + c.timeStr + ' ' + c.label; }).join('\n')) : '';
        return [
          'Bạn là chuyên gia rút tri thức thực chiến (tiếng Việt thuần sạch, không dùng dấu ** trang trí thừa).',
          'MẪU TÓM TẮT YÊU CẦU: ' + tpl.label,
          'CHỈ DẪN CẤU TRÚC: ' + tpl.guide,
          '',
          'THÔNG TIN VIDEO:',
          '- Tiêu đề: ' + v.Title + ' (' + v.Platform + ' | ' + v.DurationLabel + ')',
          '- Link gốc: ' + v.VideoUrl,
          '- Kênh: ' + v.ChannelName + ' | Tech Stack: ' + (v.TechStackTags || '-'),
          chaps,
          (state.transcriptByUuid && state.transcriptByUuid[v.VideoUUID] ? ('- TOÀN BỘ LỜI THOẠI / TRANSCRIPT VIDEO (ĐỌC KỸ & PHÂN TÍCH DEEP-DIVE):\n' + String(state.transcriptByUuid[v.VideoUUID]).substring(0, 22000)) : ('- Mô tả chi tiết:\n' + String(v.DescriptionPreview || '').substring(0, 2200)))
        ].join('\n');
      }

      function openTranslateToGeminiProModal(v) {
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        var intel = computeVideoIntelProfile(v);
        var prompt = [
          'Hãy đóng vai Kiến trúc sư chuyển đổi quy trình 0 đồng cho Vibe Coder không biết code.',
          'Video sau hướng dẫn dùng công cụ/API trả phí (' + (intel.paidHits.length ? intel.paidHits.join(', ') : 'Claude Code / Cursor / OpenAI') + '):',
          '- Video: ' + v.Title + ' (' + v.VideoUrl + ')',
          '- Mô tả & Tech Stack: ' + (v.TechStackTags || '') + '\n' + String(v.DescriptionPreview || '').substring(0, 1600),
          '',
          'HÃY CHUYỂN ĐỔI 100% QUY TRÌNH TRONG VIDEO NÀY SANG HẠ TẦNG 0 ĐỒNG CỦA TÔI:',
          '1. Thay Claude Code / Cursor Pro / OpenAI -> bằng **Gemini Pro (gemini.google.com/app) + dàn Gemini API Key miễn phí** (xoay vòng 3–5 Key).',
          '2. Thay server/DB tốn tiền -> bằng **Google Sheets + Google Apps Script + Single-File HTML + IndexedDB** (hoặc **Neon Serverless Postgres Free Tier** nếu cần scale-up).',
          '3. Xuất sẵn **3 bước thực hành cầm tay chỉ việc** + **1 Prompt mẫu** để tôi làm ra kết quả tương đương 100% trong 15 phút với chi phí 0 đồng!'
        ].join('\n');

        MOD_01_CORE_UTILS.AppModal.open({
          title: 'Dịch Quy Trình Claude/Cursor -> Gemini Pro 0 Đồng',
          bodyHtml:
            '<p class="muted" style="margin-top:0;">Bấm <strong>Chạy AI Dịch Ngay Tại Đây</strong> hoặc <strong>Copy &amp; Mở Gemini Pro</strong> để chuyển toàn bộ quy trình trả phí trong video sang 0 đồng!</p>' +
            '<div id="t8TransGemOut" class="code-box" style="max-height:340px;">' + esc(prompt) + '</div>',
          buttons: [
            {
              label: 'Chạy AI Dịch Ngay',
              cls: 'btn btn-green',
              onClick: function () {
                var box = document.getElementById('t8TransGemOut');
                if (box) box.textContent = 'Đang dịch quy trình sang Gemini Pro + hạ tầng 0đ...';
                MOD_03_AI_ADAPTER.callAI({ tier: 'SMART', maxTokens: 1800, prompt: prompt }).then(function (r) {
                  if (box) box.textContent = r.text;
                }).catch(function (e) {
                  if (box) box.textContent = 'Lỗi AI: ' + e.message + '\n\n(Bấm Copy & Mở Gemini Pro bên cạnh!)';
                });
              }
            },
            {
              label: 'Copy & Mở Gemini Pro',
              cls: 'btn btn-primary',
              onClick: function () {
                var box = document.getElementById('t8TransGemOut');
                MOD_01_CORE_UTILS.copyPlainText((box && box.textContent) || prompt, 'Đã Copy! Sang Gemini Pro nhấn Ctrl+V -> Enter.');
                window.open('https://gemini.google.com/app', '_blank', 'noopener');
              }
            },
            { label: 'Đóng', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } }
          ]
        });
      }

      function openMultiVideoSynthesisModal() {
        var picked = getCheckedVideosList();
        if (picked.length < 2) {
          return MOD_01_CORE_UTILS.AppToast.show('Hãy tick chọn từ 2 đến 10 video ở cột trái để Gộp Cẩm Nang AI!', 'warn');
        }
        var slice = picked.slice(0, 10);
        MOD_01_CORE_UTILS.AppModal.open({
          title: 'Tổng Hợp 1 Bản Cẩm Nang Từ ' + slice.length + ' Video (Multi-Video Synthesis)',
          bodyHtml: '<div id="t8SynthMultiBox" class="code-box" style="max-height:380px;min-height:130px;">Đang gọi AI gộp kiến thức từ ' + slice.length + ' video (loại bỏ ý lặp, giữ các ý bổ sung &amp; dẫn link từng video gốc)...</div>',
          buttons: [
            {
              label: 'Lưu Cẩm Nang Thành Thẻ Tab 1',
              cls: 'btn btn-green',
              onClick: function () {
                var txt = (document.getElementById('t8SynthMultiBox') && document.getElementById('t8SynthMultiBox').textContent) || '';
                if (!txt || txt.indexOf('Đang gọi AI') === 0) return;
                var card = {
                  CardUUID: MOD_01_CORE_UTILS.generateUUID(),
                  CategoryCode: 'CAT_01',
                  SourceType: 'VIDEO_SYNTHESIS',
                  SourceTitle: 'Cẩm Nang Gộp ' + slice.length + ' Video (Tab 8)',
                  SourceUrl: slice[0].VideoUrl || '',
                  ConceptTitle: 'Cẩm Nang Gộp (' + slice.length + ' Video): ' + String(slice[0].TopicGroup || slice[0].Title || '').substring(0, 65),
                  CoreSummary3Bullets: txt.substring(0, 2200),
                  SopSteps: txt,
                  PracticeStatus: 'NEW',
                  RawSourcePreview: txt + '\n\nDANH SÁCH NGUỒN:\n' + slice.map(function (v) { return '- ' + v.Title + ' (' + v.VideoUrl + ')'; }).join('\n')
                };
                var bid = MOD_04_TAB1_KNOWLEDGE.startNewBatchId();
                MOD_04_TAB1_KNOWLEDGE.bulkPutDeduplicatedCards([card], bid).then(function () {
                  MOD_04_TAB1_KNOWLEDGE.reload();
                  MOD_01_CORE_UTILS.AppModal.close();
                  MOD_01_CORE_UTILS.AppToast.show('Đã lưu Cẩm Nang Gộp ' + slice.length + ' Video sang Tab 1!', 'ok');
                });
              }
            },
            {
              label: 'Copy Kết Quả',
              cls: 'btn btn-primary',
              onClick: function () {
                var t = (document.getElementById('t8SynthMultiBox') && document.getElementById('t8SynthMultiBox').textContent) || '';
                MOD_01_CORE_UTILS.copyPlainText(t, 'Đã Copy Cẩm Nang Gộp Đa Video!');
              }
            },
            { label: 'Đóng', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } }
          ]
        });

        var digest = slice.map(function (v, i) {
          var pr = computeVideoIntelProfile(v);
          return 'NGUỒN #' + (i + 1) + ': ' + v.Title + ' | ' + v.VideoUrl + ' (' + v.DurationLabel + ')\n' +
            '- Mục lục: ' + (pr.chapters.slice(0, 8).map(function (c) { return c.timeStr + ' ' + c.label; }).join(' ; ') || 'Không có') + '\n' +
            '- Mô tả: ' + String(v.DescriptionPreview || '').substring(0, 420);
        }).join('\n\n===\n\n');

        var prompt = [
          'Bạn là Biên tập viên Tri thức AI. Hãy tổng hợp ' + slice.length + ' video dưới đây thành 1 BẢN CẨM NANG MẠCH LẠC DUY NHẤT bằng tiếng Việt thuần sạch:',
          '1. TỔNG QUAN BỨC TRANH CHUNG (loại bỏ mọi ý trùng lặp giữa các video).',
          '2. QUY TRÌNH THỰC HIỆN HỢP NHẤT (ghép các bước mạnh nhất từ từng video theo đúng thứ tự A -> Z, ghi chú rõ [Nguồn #X] cho mỗi ý quan trọng).',
          '3. TỔNG HỢP CÔNG CỤ, REPO & TÀI NGUYÊN (phân biệt rõ 0đ vs trả phí).',
          '4. KẾ HOẠCH THỰC HÀNH 15 PHÚT ĐẦU TIÊN.',
          '\nDỮ LIỆU ' + slice.length + ' VIDEO:\n' + digest
        ].join('\n');

        MOD_03_AI_ADAPTER.callAI({ tier: 'SMART', maxTokens: 2400, prompt: prompt }).then(function (r) {
          var box = document.getElementById('t8SynthMultiBox');
          if (box) box.textContent = r.text;
        }).catch(function (e) {
          var box = document.getElementById('t8SynthMultiBox');
          if (box) box.textContent = 'Lỗi AI tổng hợp: ' + e.message;
        });
      }

      /* 3) MOC GIAY VANG (GOLDEN TIMESTAMP BOOKMARKS — LUU INDEXEDDB APP_META!) */
      function buildGoldenTsKey(videoUuid) { return 't8_golden_ts_' + String(videoUuid || '').trim(); }
      function loadGoldenTimestamps(videoUuid) {
        if (!videoUuid) return Promise.resolve([]);
        if (state.goldenTsCacheByUuid[videoUuid]) return Promise.resolve(state.goldenTsCacheByUuid[videoUuid]);
        return Promise.resolve().then(function () {
          return MOD_02_STORAGE_ADAPTER.getByKey('app_meta', buildGoldenTsKey(videoUuid));
        }).then(function (rec) {
          var arr = (rec && Array.isArray(rec.items)) ? rec.items : [];
          state.goldenTsCacheByUuid[videoUuid] = arr;
          return arr;
        }).catch(function () { return []; });
      }
      function saveGoldenTimestamps(videoUuid, items) {
        var sorted = (items || []).slice(0, 30).sort(function (a, b) { return Number(a.sec || 0) - Number(b.sec || 0); });
        state.goldenTsCacheByUuid[videoUuid] = sorted;
        return MOD_02_STORAGE_ADAPTER.put('app_meta', { MetaKey: buildGoldenTsKey(videoUuid), items: sorted, UpdatedAt: MOD_01_CORE_UTILS.nowIso() });
      }

      /* 4) SINH FILE .BAT TAI MP3 + TU BOC BANG FASTER-WHISPER CUC BO TREN WINDOWS! */
      function buildLocalWhisperBat(videos, topicName) {
        var safeTopic = String(topicName || '01_Vibe_Code_Workflow').replace(/[^0-9A-Za-z_\-]/g, '_');
        var lines = [
          '@echo off',
          'setlocal EnableExtensions',
          'chcp 65001 >nul',
          'title VAM STUDIO - TAI MP3 + BOC BANG FASTER-WHISPER (' + videos.length + ' VIDEO)',
          'color 0B',
          'set "BASE=%~dp0VAM_WHISPER\\' + safeTopic + '"',
          'if not exist "%BASE%" mkdir "%BASE%"',
          'echo ========================================================================',
          'echo   VAM STUDIO - TAI AM THANH MP3 + TU BOC PHU DE .SRT/.TXT (FASTER-WHISPER)',
          'echo   Thu muc ket qua: %BASE%',
          'echo ========================================================================',
          'where yt-dlp >nul 2>nul || (echo [THIEU yt-dlp] Cai yt-dlp truoc! & pause & exit /b 1)',
          'where ffmpeg >nul 2>nul || (echo [THIEU ffmpeg] Cai ffmpeg truoc! & pause & exit /b 1)',
          ''
        ];
        videos.forEach(function (v, idx) {
          var safeT = String(v.Title || 'audio').replace(/[&|<>^%"'!]/g, '').substring(0, 55);
          lines.push('echo [' + (idx + 1) + '/' + videos.length + '] Tai MP3: ' + safeT);
          lines.push('yt-dlp -x --audio-format mp3 --audio-quality 5 -o "%BASE%\\%(upload_date)s__%(title).55s__%(id)s.%(ext)s" "' + String(v.VideoUrl || '') + '"');
        });
        lines.push('');
        lines.push('echo ========================================================================');
        lines.push('echo [BUOC 2] Chay Faster-Whisper boc bang tat ca file .mp3 sang .txt & .srt...');
        lines.push('python -c "import glob,os; from faster_whisper import WhisperModel; m=WhisperModel(\'small\',device=\'cpu\',compute_type=\'int8\'); [open(f+\'.txt\',\'w\',encoding=\'utf-8\').write(\'\\n\'.join([s.text.strip() for s in m.transcribe(f)[0]])) for f in glob.glob(r\'%BASE%\\*.mp3\') if not os.path.exists(f+\'.txt\')]; print(\'HOAN TAT BOC BANG!\')" || echo [Luu y] Neu chua cai faster-whisper, chay 1 lan: pip install faster-whisper');
        lines.push('explorer "%BASE%"');
        lines.push('pause');
        lines.push('endlocal');
        return { fileName: 'VAM_WHISPER_BOC_BANG_' + safeTopic + '_' + videos.length + 'vid.bat', content: lines.join('\r\n') + '\r\n' };
      }

      /* 5) XUAT CSV EXCEL (UTF-8 BOM), QUET VIDEO SONG/CHET & SCALE-UP NEON POSTGRES (pgvector SQL) + PORTABILITY BACKUP */
      function buildVideosCsvText(videos) {
        var escCsv = function (val) {
          var s = String(val === null || val === undefined ? '' : val).replace(/"/g, '""');
          return '"' + s + '"';
        };
        var head = ['STT', 'Nền Tảng', 'Chủ Đề', 'Tiêu Đề', 'Thời Lượng', 'Ngày Đăng', 'Kênh', 'Views', 'Likes', 'Signal Score', 'Chi Phí', 'Link Gốc', 'Link Drive 0H', 'Trạng Thái', 'Ghi Chú'];
        var rows = [head.map(escCsv).join(',')];
        (videos || []).forEach(function (v, idx) {
          var pr = computeVideoIntelProfile(v);
          rows.push([
            idx + 1, v.Platform, v.TopicGroup, v.Title, v.DurationLabel, String(v.PublishedAt || '').slice(0, 10),
            v.ChannelName, v.ViewCount, v.LikeCount, pr.signalScore, pr.costLabel,
            v.VideoUrl, v.DriveArchiveUrl, v.PipelineStatus, v.UserNote
          ].map(escCsv).join(','));
        });
        return '\uFEFF' + rows.join('\r\n');
      }

      function buildNeonPgvectorScaleSql() {
        return [
          '-- ============================================================================',
          '-- VAM STUDIO TAB 8 — NEON SERVERLESS POSTGRESQL + pgvector SCALE-UP SCHEMA',
          '-- Dung khi kho vuot 10.000+ video hoac muon tim kiem ngu nghia xuyen phu de!',
          '-- Cach dung: Dan vao SQL Editor tren console.neon.tech -> Bam Run 1 lan.',
          '-- ============================================================================',
          'CREATE EXTENSION IF NOT EXISTS vector;',
          '',
          'CREATE TABLE IF NOT EXISTS video_research_vault (',
          '  video_uuid       TEXT PRIMARY KEY,',
          '  workspace_id     TEXT NOT NULL DEFAULT \'ws_default\',',
          '  owner_id         TEXT NOT NULL DEFAULT \'owner_local\',',
          '  platform         TEXT NOT NULL,',
          '  external_id      TEXT,',
          '  title            TEXT NOT NULL,',
          '  video_url        TEXT NOT NULL,',
          '  channel_name     TEXT,',
          '  duration_sec     INTEGER DEFAULT 0,',
          '  published_at     TIMESTAMPTZ,',
          '  view_count       BIGINT DEFAULT 0,',
          '  like_count       BIGINT DEFAULT 0,',
          '  signal_score     INTEGER DEFAULT 50,',
          '  topic_group      TEXT,',
          '  tech_stack_tags  TEXT,',
          '  drive_archive_url TEXT,',
          '  pipeline_status  TEXT DEFAULT \'NEW\',',
          '  user_note        TEXT,',
          '  updated_at       TIMESTAMPTZ DEFAULT NOW()',
          ');',
          '',
          'CREATE TABLE IF NOT EXISTS video_transcript_chunks (',
          '  chunk_id         BIGSERIAL PRIMARY KEY,',
          '  video_uuid       TEXT REFERENCES video_research_vault(video_uuid) ON DELETE CASCADE,',
          '  start_sec        INTEGER NOT NULL DEFAULT 0,',
          '  end_sec          INTEGER NOT NULL DEFAULT 0,',
          '  chunk_text       TEXT NOT NULL,',
          '  embedding        vector(768) -- Gemini text-embedding-004 (768 chieu)',
          ');',
          '',
          'CREATE INDEX IF NOT EXISTS idx_vid_topic_plat ON video_research_vault (topic_group, platform, published_at DESC);',
          'CREATE INDEX IF NOT EXISTS idx_vid_dur ON video_research_vault (duration_sec);',
          'CREATE INDEX IF NOT EXISTS idx_chunk_vec ON video_transcript_chunks USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);'
        ].join('\n');
      }

      function openTab8ToolsAndScaleModal() {
        var picked = getCheckedVideosList();
        var target = picked.length > 0 ? picked : state.filteredVideos;
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        var neonSql = buildNeonPgvectorScaleSql();

        MOD_01_CORE_UTILS.AppModal.open({
          title: 'Xuất Hồ Sơ, Quét Video Sống/Chết, Di Trú JSON & Scale-Up Neon Postgres',
          bodyHtml:
            '<div id="t8ToolsStatus" style="font-size:12px;font-weight:700;color:#1d4ed8;background:#eff6ff;border:1px solid #bfdbfe;border-radius:6px;padding:7px 10px;margin-bottom:10px;">Đang chọn: ' + target.length + ' video (' + (picked.length > 0 ? 'đã tick' : 'toàn bộ danh sách đang lọc') + ').</div>' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;">' +
              '<button type="button" class="btn btn-green" id="btnT8ExportCsv">Xuất Excel (.CSV)</button>' +
              '<button type="button" class="btn btn-primary" id="btnT8ExportHtmlOff">Xuất Cẩm Nang (.HTML Offline)</button>' +
              '<button type="button" class="btn" id="btnT8DeadLinkCheck">Quét Video Sống / Đã Xóa (Max 20)</button>' +
              '<button type="button" class="btn" id="btnT8FullJsonBackup">Sao Lưu Trọn Kho Tab 8 (.JSON)</button>' +
              '<input type="file" id="inpT8RestoreJson" accept=".json,application/json" style="display:none;">' +
              '<button type="button" class="btn" id="btnT8RestoreJson">Khôi Phục Từ .JSON</button>' +
            '</div>' +
            '<div class="section-label">Sẵn Sàng Scale-Up 10.000+ Video — SQL Neon Postgres + pgvector (Tìm Kiếm Ngữ Nghĩa Xuyên Phụ Đề):</div>' +
            '<div class="code-box" style="max-height:210px;font-size:11px;"><button type="button" class="code-copy-btn" id="btnT8CopyNeonSql">Copy SQL</button>' + esc(neonSql) + '</div>' +
            '<div style="margin-top:6px;"><button type="button" class="btn" id="btnT8DlNeonSql" style="font-size:11.5px;">Tải File neon_video_vault_pgvector.sql</button></div>',
          buttons: [{ label: 'Đóng', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } }]
        });

        setTimeout(function () {
          var stEl = document.getElementById('t8ToolsStatus');
          var topic = (document.getElementById('tab8TopicFolderInp') && document.getElementById('tab8TopicFolderInp').value) || 'VAM_Videos';
          var bCsv = document.getElementById('btnT8ExportCsv');
          if (bCsv) bCsv.onclick = function () {
            if (target.length === 0) return;
            triggerTextDownload('VAM_VIDEO_RADAR_' + topic.replace(/[^0-9A-Za-z_\-]/g, '_') + '.csv', buildVideosCsvText(target), 'text/csv;charset=utf-8');
          };
          var bHtml = document.getElementById('btnT8ExportHtmlOff');
          if (bHtml) bHtml.onclick = function () {
            if (target.length === 0) return;
            triggerTextDownload('VAM_VIDEO_OFFLINE_' + topic.replace(/[^0-9A-Za-z_\-]/g, '_') + '.html', buildLocalOfflineHtmlCatalog(target, topic), 'text/html;charset=utf-8');
          };
          var bDead = document.getElementById('btnT8DeadLinkCheck');
          if (bDead) bDead.onclick = function () {
            var toChk = target.slice(0, 20);
            if (toChk.length === 0) return;
            var idx = 0, alive = 0, dead = 0;
            function nextChk() {
              if (idx >= toChk.length) {
                if (stEl) stEl.textContent = 'HOÀN TẤT QUÉT LINK: ' + alive + ' video còn sống | ' + dead + ' video bị xóa / lỗi!';
                reload();
                return;
              }
              var v = toChk[idx]; idx++;
              if (stEl) stEl.textContent = 'Đang kiểm tra (' + idx + '/' + toChk.length + '): ' + String(v.Title || '').substring(0, 40) + '...';
              var chkPromise = v.Platform === 'YOUTUBE'
                ? fetch('https://www.youtube.com/oembed?url=' + encodeURIComponent(v.VideoUrl) + '&format=json').then(function (r) { return r.ok; }).catch(function () { return true; })
                : MOD_02_STORAGE_ADAPTER.callGasBackend({ action: 'probeAiAppUrl', url: v.VideoUrl }).then(function (r) { return !(r && r.aliveStatus === 'DEAD'); }).catch(function () { return true; });

              chkPromise.then(function (isOk) {
                if (isOk) { alive++; }
                else {
                  dead++;
                  v.UserNote = '[LINK CHẾT / ĐÃ XÓA ' + MOD_01_CORE_UTILS.nowIso().slice(0, 10) + '] ' + String(v.UserNote || '');
                  MOD_02_STORAGE_ADAPTER.put('video_vault', v);
                }
                setTimeout(nextChk, 180);
              });
            }
            nextChk();
          };
          var bBak = document.getElementById('btnT8FullJsonBackup');
          if (bBak) bBak.onclick = function () {
            var payload = {
              exportedAt: MOD_01_CORE_UTILS.nowIso(),
              buildId: MOD_00_CONFIG.BUILD_ID,
              videos: state.allVideos,
              savedRadars: loadSavedRadars(),
              rssChannels: loadRssChannels(),
              savedVaultMap: state.savedVaultMap,
              blockedChannelsMap: state.blockedChannelsMap
            };
            triggerTextDownload('VAM_TAB8_FULL_BACKUP_' + MOD_01_CORE_UTILS.nowIso().slice(0, 10) + '.json', JSON.stringify(payload, null, 2), 'application/json');
            if (stEl) stEl.textContent = 'Đã xuất bản sao lưu trọn kho Tab 8 (' + state.allVideos.length + ' video + Radar + RSS)!';
          };
          var bRest = document.getElementById('btnT8RestoreJson');
          var inpR = document.getElementById('inpT8RestoreJson');
          if (bRest && inpR) bRest.onclick = function () { inpR.click(); };
          if (inpR) inpR.onchange = function () {
            var f = this.files && this.files[0]; if (!f) return;
            var rd = new FileReader();
            rd.onload = function () {
              try {
                var p = JSON.parse(String(rd.result || '{}'));
                if (Array.isArray(p.savedRadars)) { state.savedRadars = p.savedRadars; saveSavedRadars(); }
                if (Array.isArray(p.rssChannels)) { state.rssChannels = p.rssChannels; saveRssChannels(); }
                if (p.savedVaultMap) { state.savedVaultMap = p.savedVaultMap; saveVaultMap(); }
                var vids = Array.isArray(p.videos) ? p.videos : [];
                MOD_02_STORAGE_ADAPTER.bulkPut('video_vault', vids).then(function () {
                  if (stEl) stEl.textContent = 'ĐÃ KHÔI PHỤC THÀNH CÔNG ' + vids.length + ' video + Radar + Kênh RSS!';
                  reload();
                });
              } catch (e) { if (stEl) stEl.textContent = 'File JSON backup không hợp lệ: ' + e.message; }
            };
            rd.readAsText(f);
            this.value = '';
          };
          var bCpSql = document.getElementById('btnT8CopyNeonSql');
          if (bCpSql) bCpSql.onclick = function () { MOD_01_CORE_UTILS.copyPlainText(neonSql, 'Đã Copy SQL Neon Postgres + pgvector!'); };
          var bDlSql = document.getElementById('btnT8DlNeonSql');
          if (bDlSql) bDlSql.onclick = function () { triggerTextDownload('neon_video_vault_pgvector.sql', neonSql, 'text/sql;charset=utf-8'); };
        }, 40);
      }

      /* === 3. TIM KIEM 1-CLICK DA NEN TANG (YOUTUBE + GOOGLE DRIVE + DAILYMOTION + VIMEO + FB TAB 2) === */
      function runMultiPlatformSearch1Click() {
        if (state.isSearching) return;
        var kw = String((document.getElementById('tab8KeywordInput') && document.getElementById('tab8KeywordInput').value) || '').trim();
        var platforms = [];
        if (document.getElementById('t8PlatYT') && document.getElementById('t8PlatYT').checked) platforms.push('YOUTUBE');
        if (document.getElementById('t8PlatDrive') && document.getElementById('t8PlatDrive').checked) platforms.push('GOOGLE_DRIVE');
        if (document.getElementById('t8PlatDM') && document.getElementById('t8PlatDM').checked) platforms.push('DAILYMOTION');
        if (document.getElementById('t8PlatVimeo') && document.getElementById('t8PlatVimeo').checked) platforms.push('VIMEO');
        var wantFbTab2 = Boolean(document.getElementById('t8PlatFBTab2') && document.getElementById('t8PlatFBTab2').checked);

        if (platforms.length === 0 && !wantFbTab2) {
          return MOD_01_CORE_UTILS.AppToast.show('Hãy tick ít nhất 1 nền tảng video cần tìm!', 'warn');
        }
        if (!kw && platforms.indexOf('GOOGLE_DRIVE') === -1 && !wantFbTab2) {
          return MOD_01_CORE_UTILS.AppToast.show('Hãy gõ từ khóa (hoặc bấm 1 Preset Vibe Code / AI Agent ở trên)!', 'warn');
        }

        var bounds = computeDurationBoundsSec();
        var dateFrom = (document.getElementById('tab8DateFromInp') && document.getElementById('tab8DateFromInp').value) || '';
        var dateTo = (document.getElementById('tab8DateToInp') && document.getElementById('tab8DateToInp').value) || '';
        var effTimePreset = (dateFrom || dateTo) ? 'CUSTOM' : state.timePreset;
        var excludeShorts = Boolean(!document.getElementById('t8ExcludeShorts') || document.getElementById('t8ExcludeShorts').checked);
        var onlyCap = Boolean(document.getElementById('t8OnlyCaptions') && document.getElementById('t8OnlyCaptions').checked);
        var bypassCache = Boolean(document.getElementById('t8BypassCache') && document.getElementById('t8BypassCache').checked);
        var sortBy = (document.getElementById('tab8SortSelect') && document.getElementById('tab8SortSelect').value) || 'relevance';
        var topicGroup = String((document.getElementById('tab8TopicFolderInp') && document.getElementById('tab8TopicFolderInp').value) || '01_Vibe_Code_Workflow').trim();

        var cacheKey = buildQueryCacheKey(kw, platforms, bounds.minSec, bounds.maxSec, effTimePreset, dateFrom, dateTo, onlyCap);
        var stEl = document.getElementById('tab8SearchStatus');
        var btn = document.getElementById('btnTab8Search1Click');
        state.isSearching = true;
        if (btn) { btn.disabled = true; btn.textContent = 'Đang quét đa nền tảng...'; }
        if (stEl) stEl.textContent = 'Đang quét ' + platforms.join(', ') + (wantFbTab2 ? ', FB Tab 2' : '') + ' (lọc chính xác từng giây & ngày)...';

        var checkCachePromise = (!bypassCache && platforms.length > 0)
          ? MOD_02_STORAGE_ADAPTER.getByKey('app_meta', cacheKey).catch(function () { return null; })
          : Promise.resolve(null);

        checkCachePromise.then(function (cached) {
          var isFresh = cached && cached.savedAtMs && (Date.now() - cached.savedAtMs < 86400000) && Array.isArray(cached.videos);
          if (isFresh) {
            if (stEl) stEl.textContent = 'Trả kết quả tức thì từ Cache 24h (0 điểm quota YouTube!): ' + cached.videos.length + ' video.';
            return { ok: true, videos: cached.videos, warnings: [], stats: { quotaUsed: 0 }, fromCache: true };
          }
          if (platforms.length === 0) return { ok: true, videos: [], warnings: [], stats: { quotaUsed: 0 } };
          return MOD_02_STORAGE_ADAPTER.callGasBackend({
            action: 'searchVideosMultiPlatform',
            query: kw,
            platforms: platforms,
            minSec: bounds.minSec,
            maxSec: bounds.maxSec,
            excludeShorts: excludeShorts,
            onlyCaptions: onlyCap,
            timePreset: effTimePreset,
            publishedAfter: dateFrom,
            publishedBefore: dateTo,
            sortBy: sortBy,
            topicGroup: topicGroup,
            youtubeKeys: loadYoutubeKeys(),
            vimeoToken: loadVimeoToken()
          });
        }).then(function (srvRes) {
          var fbJob = wantFbTab2 ? collectVideosFromTab2Local(kw.toLowerCase(), bounds.minSec, bounds.maxSec) : Promise.resolve([]);
          return fbJob.then(function (fbVids) {
            var incoming = (srvRes && Array.isArray(srvRes.videos) ? srvRes.videos : []).concat(fbVids || []);
            if (srvRes && srvRes.stats && srvRes.stats.quotaUsed > 0) recordYoutubeQuotaUsed(srvRes.stats.quotaUsed);

            // Luu Cache 24h cho truy van nay (0 ton quota khi bam lai)
            if (srvRes && srvRes.ok && !srvRes.fromCache && platforms.length > 0 && incoming.length > 0) {
              MOD_02_STORAGE_ADAPTER.put('app_meta', { MetaKey: cacheKey, savedAtMs: Date.now(), videos: srvRes.videos || [] }).catch(function () {});
            }

            // Gop vao IndexedDB ma BAO TOAN 100% Kho Luu, DriveArchiveUrl & Ghi Chu cu!
            var existingById = {};
            state.allVideos.forEach(function (ev) { existingById[ev.VideoUUID] = ev; });
            var toPut = incoming.map(function (v) {
              var old = existingById[v.VideoUUID];
              if (old) {
                v.IsSavedVault = Boolean(old.IsSavedVault) || Boolean(state.savedVaultMap[v.VideoUUID]);
                v.DriveArchiveUrl = old.DriveArchiveUrl || v.DriveArchiveUrl;
                v.DriveFolderPath = old.DriveFolderPath || v.DriveFolderPath;
                v.PipelineStatus = old.PipelineStatus || v.PipelineStatus;
                v.UserNote = old.UserNote || v.UserNote;
                v.LocalSavedFlag = Boolean(old.LocalSavedFlag);
              }
              return v;
            });

            var saveJob = toPut.length > 0 ? MOD_02_STORAGE_ADAPTER.bulkPut('video_vault', toPut) : Promise.resolve();
            return saveJob.then(function () {
              state.isSearching = false;
              if (btn) { btn.disabled = false; btn.textContent = 'Tìm Video 1-Click'; }
              var warnMsg = (srvRes && Array.isArray(srvRes.warnings) && srvRes.warnings.length) ? (' | Lưu ý: ' + srvRes.warnings.join(' ; ')) : '';
              if (stEl) stEl.textContent = 'Tìm thấy ' + toPut.length + ' video chuẩn bộ lọc' + (srvRes && srvRes.fromCache ? ' (từ Cache 24h — 0 quota)' : '') + warnMsg;
              if (toPut.length > 0) {
                state.selectedId = toPut[0].VideoUUID;
                state.page = 1;
                MOD_01_CORE_UTILS.AppToast.show('Đã tìm thấy ' + toPut.length + ' video khớp chính xác thời lượng & ngày đăng!', 'ok');
              } else if (warnMsg) {
                MOD_01_CORE_UTILS.AppToast.show(warnMsg.replace(/^ \| Lưu ý: /, ''), 'warn');
              } else {
                MOD_01_CORE_UTILS.AppToast.show('Không thấy video nào khớp bộ lọc — thử nới khoảng thời lượng hoặc mốc ngày!', 'info');
              }
              return reload().then(function () { MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED'); });
            });
          });
        }).catch(function (err) {
          state.isSearching = false;
          if (btn) { btn.disabled = false; btn.textContent = 'Tìm Video 1-Click'; }
          if (stEl) stEl.textContent = 'Lỗi quét video: ' + err.message;
          MOD_01_CORE_UTILS.AppToast.show('Lỗi quét video: ' + err.message, 'err');
        });
      }

      /* === 4. QUET DE QUY THU MUC KHOA HOC GOOGLE DRIVE & SAN DRIVE GOOGLE DORK === */
      function openScanDriveFolderModal() {
        var curTopic = (document.getElementById('tab8TopicFolderInp') && document.getElementById('tab8TopicFolderInp').value) || '01_Vibe_Code_Workflow';
        MOD_01_CORE_UTILS.AppModal.open({
          title: 'Quét Đệ Quy Thư Mục Khóa Học Google Drive (Đọc Toàn Bộ Thư Mục Con)',
          bodyHtml:
            '<p class="muted" style="margin-top:0;">Dán 1 link thư mục Google Drive chứa khóa học Vibe Code / AI Agent (công khai hoặc Shared with me). Hệ thống tự quét mọi thư mục con, đọc thời lượng từng video và nạp sạch vào Tab 8!</p>' +
            '<div class="field-row"><label class="field-label">Link Thư Mục Google Drive:</label><input id="inpT8DriveFolderUrl" type="text" class="text-input" placeholder="https://drive.google.com/drive/folders/..."></div>' +
            '<div class="field-row"><label class="field-label">Lọc từ khóa bên trong thư mục (Tùy chọn — bỏ trống để lấy HẾT video trong khóa):</label><input id="inpT8DriveFolderKw" type="text" class="text-input" placeholder="VD: agent, mcp, bài 1... (để trống lấy tất cả)"></div>',
          buttons: [
            { label: 'Hủy', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } },
            {
              label: 'Quét Đệ Quy Ngay',
              cls: 'btn btn-green',
              onClick: function () {
                var fUrl = (document.getElementById('inpT8DriveFolderUrl').value || '').trim();
                var fKw = (document.getElementById('inpT8DriveFolderKw').value || '').trim();
                if (!fUrl) return MOD_01_CORE_UTILS.AppToast.show('Dán link thư mục Google Drive trước nhé!', 'warn');
                MOD_01_CORE_UTILS.AppModal.close();
                MOD_01_CORE_UTILS.AppToast.show('Đang quét đệ quy thư mục khóa học Google Drive...', 'info');
                var bounds = computeDurationBoundsSec();
                MOD_02_STORAGE_ADAPTER.callGasBackend({
                  action: 'scanDriveVideoFolderRecursive',
                  folderUrl: fUrl,
                  query: fKw,
                  minSec: bounds.minSec,
                  maxSec: bounds.maxSec,
                  excludeShorts: Boolean(!document.getElementById('t8ExcludeShorts') || document.getElementById('t8ExcludeShorts').checked),
                  topicGroup: curTopic
                }).then(function (r) {
                  if (!r || !r.ok) return MOD_01_CORE_UTILS.AppToast.show((r && r.error) || 'Không đọc được thư mục Drive.', 'err');
                  var vids = Array.isArray(r.videos) ? r.videos : [];
                  if (vids.length === 0) return MOD_01_CORE_UTILS.AppToast.show('Không thấy video nào khớp bộ lọc trong "' + r.courseName + '" (' + r.foldersVisited + ' thư mục).', 'warn');
                  return MOD_02_STORAGE_ADAPTER.bulkPut('video_vault', vids).then(function () {
                    state.viewFilter = 'GOOGLE_DRIVE';
                    var sel = document.getElementById('tab8ViewFilterSel'); if (sel) sel.value = 'GOOGLE_DRIVE';
                    state.selectedId = vids[0].VideoUUID;
                    MOD_01_CORE_UTILS.AppToast.show('THÀNH CÔNG! Quét được ' + vids.length + ' video từ khóa học "' + r.courseName + '" (' + r.foldersVisited + ' thư mục con)!', 'ok');
                    reload();
                    MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
                  });
                }).catch(function (e) { MOD_01_CORE_UTILS.AppToast.show('Lỗi quét Drive: ' + e.message, 'err'); });
              }
            }
          ]
        });
      }

      function openDriveDorkModal() {
        var curKw = (document.getElementById('tab8KeywordInput') && document.getElementById('tab8KeywordInput').value || '').trim() || 'vibe coding ai agent';
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        var tbsMap = { '24H': 'qdr:d', '7D': 'qdr:w', '1M': 'qdr:m', '3M': 'qdr:m3', '6M': 'qdr:m6', '1Y': 'qdr:y' };
        var tbs = tbsMap[state.timePreset] || '';
        function buildGoogleUrl(dork) {
          return 'https://www.google.com/search?q=' + encodeURIComponent(dork) + (tbs ? ('&tbs=' + tbs) : '');
        }
        var d1 = 'site:drive.google.com/drive/folders "' + curKw + '" (mp4 OR video OR course OR tutorial)';
        var d2 = 'site:drive.google.com/file/d/ "' + curKw + '" (mp4 OR mkv OR mov OR course)';
        var d3 = 'site:drive.google.com ("vibe code" OR "ai agent" OR "cursor" OR "n8n") (mp4 OR khóa học OR tutorial)';

        MOD_01_CORE_UTILS.AppModal.open({
          title: 'Săn Video & Khóa Học Google Drive Công Khai (Google Dork 1-Click)',
          bodyHtml:
            '<p class="muted" style="margin-top:0;">Bấm mở link tìm kiếm chuyên sâu bên dưới -> thấy link thư mục Drive khóa học nào hay, copy dán vào nút <strong>Quét Thư Mục Drive</strong> để quét toàn bộ video &amp; Clone 1-Click về Drive của bạn!</p>' +
            '<div style="display:flex;flex-direction:column;gap:8px;">' +
              '<a class="btn btn-green" href="' + esc(buildGoogleUrl(d1)) + '" target="_blank" rel="noopener" style="text-decoration:none;justify-content:center;">1. Săn Thư Mục Khóa Học Drive theo từ khóa "' + esc(curKw) + '" ↗</a>' +
              '<a class="btn btn-primary" href="' + esc(buildGoogleUrl(d2)) + '" target="_blank" rel="noopener" style="text-decoration:none;justify-content:center;">2. Săn File Video Drive (.mp4/.mkv) theo từ khóa "' + esc(curKw) + '" ↗</a>' +
              '<a class="btn" href="' + esc(buildGoogleUrl(d3)) + '" target="_blank" rel="noopener" style="text-decoration:none;justify-content:center;">3. Săn Tổng Hợp Khóa Học Vibe Code / AI Agent / n8n trên Drive ↗</a>' +
            '</div>',
          buttons: [{ label: 'Đóng', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } }]
        });
      }

      /* === 5. SMART VIDEO PLAYER (POPUP LITE FACADE — DONG LA HUY RAM + INLINE + LINK GOC) === */
      function openVideoPopupPlayer(v, startSec) {
        if (!v) return;
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        var canEmbed = Boolean(v.EmbedUrl && v.Platform !== 'TIKTOK');
        var effEmbed = buildEmbedUrlAtSeconds(v, startSec || 0);
        var playerBody = canEmbed
          ? '<div class="t8-player-wrap"><iframe id="t8PopupIframe" src="' + esc(effEmbed) + '" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>'
          : '<div class="state-box"><p>Nền tảng <strong>' + esc(v.Platform) + '</strong> hạn chế nhúng iframe trực tiếp -> bấm nút <strong>Mở Video Gốc ↗</strong> bên dưới để xem mượt nhất!</p></div>';

        MOD_01_CORE_UTILS.AppModal.open({
          title: '▶ [' + v.Platform + ' | ' + (v.DurationLabel || '') + '] ' + (v.Title || ''),
          bodyHtml:
            playerBody +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;font-size:12px;">' +
              '<span><strong>Kênh:</strong> ' + esc(v.ChannelName || '') + ' | <strong>Ngày:</strong> ' + esc(String(v.PublishedAt || '').slice(0, 10)) + ' | <strong>Views:</strong> ' + Number(v.ViewCount || 0).toLocaleString() + '</span>' +
              '<span class="muted">Đóng cửa sổ này tự hủy iframe giải phóng 100% RAM!</span>' +
            '</div>',
          buttons: [
            {
              label: 'Mở Video Gốc (Tab Mới) ↗',
              cls: 'btn btn-primary',
              onClick: function () { window.open(v.VideoUrl, '_blank', 'noopener'); }
            },
            {
              label: 'Lưu Máy + Upload Drive 0H',
              cls: 'btn btn-green',
              onClick: function () {
                var fr = document.getElementById('t8PopupIframe'); if (fr) { fr.src = 'about:blank'; fr.remove(); }
                MOD_01_CORE_UTILS.AppModal.close();
                executeBatchSaveAndUpload([v], true, true);
              }
            },
            {
              label: 'Đóng & Giải Phóng RAM',
              cls: 'btn',
              onClick: function () {
                var fr = document.getElementById('t8PopupIframe'); if (fr) { fr.src = 'about:blank'; fr.remove(); }
                MOD_01_CORE_UTILS.AppModal.close();
              }
            }
          ]
        });
      }

      /* === 6. LUU VE MAY (.BAT YT-DLP + OFFLINE .HTML) + UPLOAD TRUC TIEP LEN DRIVE 0H === */
      function triggerTextDownload(fileName, content, mimeType) {
        var blob = new Blob([content], { type: mimeType || 'text/plain;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url; a.download = fileName;
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }

      function buildLocalYtDlpBat(videos, topicName) {
        var safeTopic = String(topicName || '01_Vibe_Code_Workflow').replace(/[^0-9A-Za-z_\-]/g, '_');
        var lines = [
          '@echo off',
          'setlocal EnableExtensions',
          'chcp 65001 >nul',
          'title VAM STUDIO - TAI ' + videos.length + ' VIDEO VE MAY (' + safeTopic + ')',
          'color 0A',
          'set "BASE=%~dp0VAM_VIDEOS\\' + safeTopic + '"',
          'echo ========================================================================',
          'echo   VAM VIDEO RADAR - TAI ' + videos.length + ' VIDEO + PHU DE .SRT VE MAY',
          'echo   Thu muc khoa hoc: %BASE%\\%NEN_TANG%\\',
          'echo ========================================================================',
          'where yt-dlp >nul 2>nul || (echo [THIEU yt-dlp] Dang mo trang tai yt-dlp mien phi... & start https://github.com/yt-dlp/yt-dlp/releases & pause & exit /b 1)',
          ''
        ];
        videos.forEach(function (v, idx) {
          var platDir = String(v.Platform || 'YOUTUBE').replace(/[^0-9A-Za-z_\-]/g, '_');
          var safeTitle = String(v.Title || 'video').replace(/[&|<>^%"'!]/g, '').substring(0, 60);
          lines.push('echo [' + (idx + 1) + '/' + videos.length + '] Dang tai (' + platDir + '): ' + safeTitle);
          lines.push('if not exist "%BASE%\\' + platDir + '" mkdir "%BASE%\\' + platDir + '"');
          lines.push('yt-dlp -f "bv*[height<=720]+ba/b[height<=720]/b" --merge-output-format mp4 --write-subs --write-auto-subs --sub-lang "vi,en" --convert-subs srt -o "%BASE%\\' + platDir + '\\[%(duration_string)s]__%(upload_date)s__%(title).60s__%(id)s.%(ext)s" "' + String(v.VideoUrl || '') + '"');
          lines.push('');
        });
        lines.push('echo ========================================================================');
        lines.push('echo [HOAN TAT] Da tai xong vao: %BASE%');
        lines.push('explorer "%BASE%"');
        lines.push('pause');
        lines.push('endlocal');
        return { fileName: 'VAM_TAI_VIDEO_' + safeTopic + '_' + videos.length + 'vid.bat', content: lines.join('\r\n') + '\r\n' };
      }

      function buildLocalOfflineHtmlCatalog(videos, topicName) {
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        var rows = videos.map(function (v, idx) {
          return '<tr><td>' + (idx + 1) + '</td><td><strong>' + esc(v.Platform) + '</strong></td><td>' + esc(v.DurationLabel || '') + '</td><td><a href="' + esc(v.VideoUrl) + '" target="_blank" style="color:#1d4ed8;font-weight:700;">' + esc(v.Title) + '</a></td><td>' + esc(v.ChannelName || '') + '</td><td>' + esc(String(v.PublishedAt || '').slice(0, 10)) + '</td><td>' + Number(v.ViewCount || 0).toLocaleString() + '</td></tr>';
        }).join('\n');
        return [
          '<!DOCTYPE html><html lang="vi"><head><meta charset="UTF-8"><title>Kho Video Offline: ' + esc(topicName) + '</title>',
          '<style>body{font-family:system-ui,sans-serif;background:#f8fafc;color:#0f172a;max-width:1180px;margin:0 auto;padding:22px;}',
          'input{width:100%;max-width:440px;padding:8px 12px;border:1.5px solid #2563eb;border-radius:7px;margin-bottom:12px;}',
          'table{width:100%;border-collapse:collapse;background:#fff;border:1px solid #cbd5e1;}th,td{padding:8px 10px;border-bottom:1px solid #e2e8f0;text-align:left;font-size:13px;}th{background:#eff6ff;}</style></head><body>',
          '<h1>KHO VIDEO OFFLINE — CHỦ ĐỀ: ' + esc(topicName) + ' (' + videos.length + ' VIDEO)</h1>',
          '<input type="text" placeholder="Tìm nhanh tiêu đề, kênh, nền tảng..." oninput="var q=this.value.toLowerCase();document.querySelectorAll(\'tbody tr\').forEach(function(tr){tr.style.display=tr.textContent.toLowerCase().indexOf(q)!==-1?\'\':\'none\';});">',
          '<table><thead><tr><th>#</th><th>Nền Tảng</th><th>Thời Lượng</th><th>Tên Video</th><th>Kênh</th><th>Ngày Đăng</th><th>Views</th></tr></thead><tbody>',
          rows, '</tbody></table></body></html>'
        ].join('\n');
      }

      function executeBatchSaveAndUpload(targetVideos, doSavePc, doUploadDrive) {
        if (!targetVideos || targetVideos.length === 0) {
          return MOD_01_CORE_UTILS.AppToast.show('Hãy tick chọn ít nhất 1 video (hoặc bấm Tick Trang Này / Tick Tất Cả) trước nhé!', 'warn');
        }
        var topicFolder = String((document.getElementById('tab8TopicFolderInp') && document.getElementById('tab8TopicFolderInp').value) || '01_Vibe_Code_Workflow').trim();

        var customDriveUrl = loadCustomDriveUrl();
        // 1. Luu file .BAT (Zero-Disk rclone -> Drive neu co Link Drive, hoac yt-dlp cuc bo)
        if (doSavePc) {
          var bat = customDriveUrl ? buildZeroDiskRcloneBat(targetVideos, topicFolder, customDriveUrl) : buildLocalYtDlpBat(targetVideos, topicFolder);
          triggerTextDownload(bat.fileName, bat.content, 'text/plain;charset=utf-8');
          var catHtml = buildLocalOfflineHtmlCatalog(targetVideos, topicFolder);
          setTimeout(function () {
            triggerTextDownload('VAM_KHO_VIDEO_' + topicFolder.replace(/[^0-9A-Za-z_\-]/g, '_') + '.html', catHtml, 'text/html;charset=utf-8');
          }, 350);
          targetVideos.forEach(function (v) { v.LocalSavedFlag = true; v.TopicGroup = topicFolder; });
        }

        // 2. Upload truc tiep len Google Drive 0H (01_BY_TOPIC / Chu de / YYYY-MM / Nen tang + _MASTER_VIDEO_INDEX.html)
        if (!doUploadDrive) {
          MOD_02_STORAGE_ADAPTER.bulkPut('video_vault', targetVideos).then(function () {
            MOD_01_CORE_UTILS.AppToast.show('Đã tải bộ Lưu Máy (.BAT yt-dlp + .HTML Offline) cho ' + targetVideos.length + ' video!', 'ok');
            reload();
          });
          return;
        }

        MOD_01_CORE_UTILS.AppToast.show('Đang Upload ' + targetVideos.length + ' video lên Drive 0H (' + topicFolder + ' / YYYY-MM / Nền tảng)...', 'info');
        MOD_02_STORAGE_ADAPTER.callGasBackend({
          action: 'archiveVideosToDriveSmart',
          topicFolder: topicFolder,
          customDriveFolderUrl: customDriveUrl,
          cloneDriveMedia: true,
          videos: targetVideos
        }).then(function (res) {
          if (!res || !res.ok) {
            return MOD_01_CORE_UTILS.AppToast.show((res && res.error) || 'Chưa Upload được lên Drive (kiểm tra đã cập nhật Code.gs v2.3.0 chưa).', 'err');
          }
          var byId = {};
          (res.items || []).forEach(function (it) { byId[it.VideoUUID] = it; });
          targetVideos.forEach(function (v) {
            v.TopicGroup = topicFolder;
            v.IsSavedVault = true;
            state.savedVaultMap[v.VideoUUID] = 1;
            if (byId[v.VideoUUID]) {
              v.DriveArchiveUrl = byId[v.VideoUUID].DriveArchiveUrl || '';
              v.DriveFolderPath = byId[v.VideoUUID].DriveFolderPath || '';
            }
            v.UpdatedAt = MOD_01_CORE_UTILS.nowIso();
          });
          saveVaultMap();
          return MOD_02_STORAGE_ADAPTER.bulkPut('video_vault', targetVideos).then(function () {
            MOD_01_CORE_UTILS.AppToast.show(
              'THÀNH CÔNG! Đã Upload ' + Number(res.archivedCount || 0) + ' video vào Drive 0H/' + topicFolder +
              (res.clonedMediaCount > 0 ? (' (Clone thẳng ' + res.clonedMediaCount + ' file video Drive thật!)') : '') +
              ' + Cập nhật _MASTER_VIDEO_INDEX.html!' + (doSavePc ? ' + Đã tải bộ .BAT & .HTML về máy!' : ''),
              'ok'
            );
            reload();
            MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
          });
        }).catch(function (err) {
          MOD_01_CORE_UTILS.AppToast.show('Lỗi Upload Drive 0H: ' + err.message, 'err');
        });
      }

      /* XOA TRIAL TAB 8 AN TOAN (GIU 100% KHO LUU & VIDEO DA LEN DRIVE) */
      function openPurgeTab8TrialModal() {
        var protUuids = [];
        var trialCnt = 0;
        state.allVideos.forEach(function (v) {
          if (isProtectedVideo(v)) protUuids.push(v.VideoUUID);
          else trialCnt++;
        });
        MOD_01_CORE_UTILS.AppModal.open({
          title: 'Xác Nhận Xóa Trial Tab 8 (Giữ 100% Kho Lưu & Video Đã Lên Drive)',
          bodyHtml:
            '<p style="margin-top:0;color:#b91c1c;font-weight:700;">Dọn sạch kết quả tìm kiếm tạm thời trên Tab 8:</p>' +
            '<ul style="font-size:13px;padding-left:18px;margin:6px 0;">' +
              '<li>Sẽ <strong>XÓA SẠCH ' + trialCnt + ' video tìm kiếm tạm</strong> trên cả trình duyệt và Sheet <code>7_Video_Research_Vault</code>.</li>' +
              '<li><strong>GIỮ NGUYÊN 100% ' + protUuids.length + ' video</strong> đã Lưu Kho Riêng hoặc Đã Upload Drive 0H!</li>' +
            '</ul>',
          buttons: [
            { label: 'Hủy', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } },
            {
              label: 'XÓA ' + trialCnt + ' VIDEO TRIAL',
              cls: 'btn btn-red',
              onClick: function () {
                MOD_01_CORE_UTILS.AppModal.close();
                var protMap = {};
                protUuids.forEach(function (id) { protMap[id] = true; });
                Promise.all([
                  MOD_02_STORAGE_ADAPTER.purgeVideoTrialLocalRecords(protMap),
                  MOD_02_STORAGE_ADAPTER.callGasBackend({ action: 'purgeVideoTrialData', protectedUuids: protUuids }).catch(function () { return { ok: false }; })
                ]).then(function (r) {
                  state.checkedIds = {};
                  state.selectedId = null;
                  state.inlinePlayUuid = null;
                  reload();
                  MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
                  MOD_01_CORE_UTILS.AppToast.show('Đã dọn sạch ' + Number((r[0] && r[0].removedCount) || 0) + ' video Trial! Giữ nguyên 100% video đã lưu.', 'ok');
                });
              }
            }
          ]
        });
      }

      /* === 7. RENDER MASTER-DETAIL 2 COT + SMART PLAYER + 4 TAB CON LAZY-RENDER === */
      function getPlatformBadgeClass(p) {
        var u = String(p || '').toUpperCase();
        if (u === 'YOUTUBE') return 't8-pl-youtube';
        if (u === 'GOOGLE_DRIVE') return 't8-pl-drive';
        if (u === 'DAILYMOTION') return 't8-pl-dm';
        if (u === 'VIMEO') return 't8-pl-vimeo';
        if (u === 'FACEBOOK') return 't8-pl-fb';
        return 't8-pl-tiktok';
      }

      function reload() {
        loadMetaMaps();
        loadPendingVideos();
        renderQuotaMeter();
        var chkLite = document.getElementById('t8LiteNoThumb');
        if (chkLite) chkLite.checked = state.liteNoThumb;
        return MOD_02_STORAGE_ADAPTER.getAll('video_vault', false).then(function (rows) {
          state.allVideos = (rows || []).map(function (v) {
            v.DurationLabel = sanitizeDurationLabel(v.DurationLabel, v.DurationSec);
            return v;
          }).sort(function (a, b) {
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

      function getCheckedVideosList() {
        return state.allVideos.filter(function (v) { return Boolean(state.checkedIds[v.VideoUUID]); });
      }

      function updateBatchCounters() {
        var cnt = getCheckedVideosList().length;
        var cEl = document.getElementById('tab8CheckedCountLbl');
        var fEl = document.getElementById('tab8FilteredTotalLbl');
        var cmpEl = document.getElementById('tab8CompareCountLbl');
        if (cEl) cEl.textContent = String(cnt);
        if (fEl) fEl.textContent = String(state.filteredVideos.length);
        if (cmpEl) cmpEl.textContent = String(cnt);
        var floatBar = document.getElementById('tab8FloatingBatchBar');
        if (floatBar) floatBar.classList.toggle('has-checked', cnt > 0);
        if (state.compareOpen) renderCompareMatrix();
      }

      function updateActiveFilterBadgeCount() {
        var cnt = 0;
        if (state.durPreset !== 'ANY') cnt++;
        if (state.timePreset !== 'ANY') cnt++;
        if ((document.getElementById('tab8DurMinInp') && document.getElementById('tab8DurMinInp').value) || (document.getElementById('tab8DurMaxInp') && document.getElementById('tab8DurMaxInp').value)) cnt++;
        if ((document.getElementById('tab8DateFromInp') && document.getElementById('tab8DateFromInp').value) || (document.getElementById('tab8DateToInp') && document.getElementById('tab8DateToInp').value)) cnt++;
        if (document.getElementById('t8ExcludeShorts') && document.getElementById('t8ExcludeShorts').checked) cnt++;
        if (document.getElementById('t8OnlyCaptions') && document.getElementById('t8OnlyCaptions').checked) cnt++;
        if (document.getElementById('tab8NegKwInput') && document.getElementById('tab8NegKwInput').value.trim()) cnt++;
        var bEl = document.getElementById('tab8ActiveFilterCnt');
        if (bEl) bEl.textContent = String(cnt);
      }

      function renderTableViewMode(pageItems) {
        var tWrap = document.getElementById('tab8TableViewWrap');
        var cWrap = document.getElementById('tab8CardsSplitWrap');
        var bCards = document.getElementById('btnTab8ViewCards');
        var bTable = document.getElementById('btnTab8ViewTable');
        var isTable = (state.viewLayoutMode === 'table' && window.innerWidth >= 768);
        if (bCards) bCards.classList.toggle('active', !isTable);
        if (bTable) bTable.classList.toggle('active', isTable);
        if (!tWrap || !cWrap) return;

        if (!isTable) {
          tWrap.style.display = 'none';
          cWrap.style.display = '';
          return;
        }
        tWrap.style.display = 'block';
        cWrap.style.display = 'none';

        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        var rowsHtml = pageItems.map(function (v) {
          var isChk = Boolean(state.checkedIds[v.VideoUUID]);
          var pr = computeVideoIntelProfile(v);
          return '<tr class="' + (v.VideoUUID === state.selectedId ? 'selected' : '') + '" data-t8-tr="' + esc(v.VideoUUID) + '">' +
            '<td><input type="checkbox" class="t8-tbl-chk" data-t8-chk="' + esc(v.VideoUUID) + '"' + (isChk ? ' checked' : '') + '></td>' +
            '<td style="max-width:340px;font-weight:700;">' + esc(v.Title || 'Video') + '<div class="muted" style="font-size:10.5px;font-weight:400;">' + esc(v.ChannelName || '') + '</div></td>' +
            '<td><span class="t8-plat-badge ' + getPlatformBadgeClass(v.Platform) + '">' + esc(v.Platform) + '</span></td>' +
            '<td><span class="t8-dur-pill">' + esc(v.DurationLabel || '') + '</span></td>' +
            '<td>' + esc(String(v.PublishedAt || '').slice(0, 10)) + '</td>' +
            '<td><span class="' + pr.qualityCls + '">' + pr.signalScore + '/100</span></td>' +
            '<td><span class="' + (pr.isFreeFriendly ? 't8-cost-free' : 't8-cost-paid') + '">' + (pr.isFreeFriendly ? '0đ OK' : 'Phí') + '</span></td>' +
            '<td style="white-space:nowrap;">' +
              '<button type="button" class="btn btn-primary" data-t8-tpop="' + esc(v.VideoUUID) + '" style="padding:3px 8px;font-size:11px;">▶ Xem</button> ' +
              '<button type="button" class="btn" data-t8-tdet="' + esc(v.VideoUUID) + '" style="padding:3px 7px;font-size:11px;">Chi tiết</button>' +
            '</td>' +
          '</tr>';
        }).join('');

        tWrap.innerHTML =
          '<div class="t8-table-wrap"><table class="t8-data-table">' +
            '<thead><tr><th>✓</th><th>Tiêu Đề Video &amp; Kênh</th><th>Nền Tảng</th><th>Thời Lượng</th><th>Ngày Đăng</th><th>Chất Lượng</th><th>Chi Phí</th><th>Thao Tác</th></tr></thead>' +
            '<tbody>' + rowsHtml + '</tbody>' +
          '</table></div>';

        var chks = tWrap.querySelectorAll('.t8-tbl-chk');
        for (var i = 0; i < chks.length; i++) {
          chks[i].onclick = function (ev) {
            ev.stopPropagation();
            var id = this.getAttribute('data-t8-chk');
            if (this.checked) state.checkedIds[id] = true; else delete state.checkedIds[id];
            updateBatchCounters();
          };
        }
        var pBtns = tWrap.querySelectorAll('[data-t8-tpop]');
        for (var j = 0; j < pBtns.length; j++) {
          pBtns[j].onclick = function (ev) {
            ev.stopPropagation();
            var vidId = this.getAttribute('data-t8-tpop');
            var v = state.allVideos.find(function (x) { return x.VideoUUID === vidId; });
            if (v) openVideoPopupPlayer(v, 0);
          };
        }
        var dBtns = tWrap.querySelectorAll('[data-t8-tdet]');
        for (var k = 0; k < dBtns.length; k++) {
          dBtns[k].onclick = function (ev) {
            ev.stopPropagation();
            state.selectedId = this.getAttribute('data-t8-tdet');
            state.viewLayoutMode = 'cards';
            render();
          };
        }
      }

      function render() {
        var listEl = document.getElementById('tab8ListContainer');
        updateActiveFilterBadgeCount();
        var detailEl = document.getElementById('tab8DetailContainer');
        if (!listEl || !detailEl) return;

        var setTxt = function (id, v) { var el = document.getElementById(id); if (el) el.textContent = String(v); };
        renderPendingVideosStrip();
        setTxt('tab8StatTotal', state.allVideos.length);
        setTxt('tab8StatYt', state.allVideos.filter(function (v) { return v.Platform === 'YOUTUBE'; }).length);
        setTxt('tab8StatDrive', state.allVideos.filter(function (v) { return v.Platform === 'GOOGLE_DRIVE'; }).length);
        setTxt('tab8StatOther', state.allVideos.filter(function (v) { return v.Platform !== 'YOUTUBE' && v.Platform !== 'GOOGLE_DRIVE'; }).length);
        setTxt('tab8StatVault', state.allVideos.filter(isProtectedVideo).length);
        setTxt('tab8StatArchived', state.allVideos.filter(function (v) { return Boolean(v.DriveArchiveUrl); }).length);

        var negKws = String((document.getElementById('tab8NegKwInput') && document.getElementById('tab8NegKwInput').value) || '')
          .split(',').map(function (x) { return x.trim().toLowerCase().replace(/^-/, ''); }).filter(Boolean);

        state.filteredVideos = state.allVideos.filter(function (v) {
          if (v.ChannelName && state.blockedChannelsMap[String(v.ChannelName).toLowerCase()]) return false;
          if (state.viewFilter === 'SAVED_VAULT' && !isProtectedVideo(v)) return false;
          else if (state.viewFilter === 'ARCHIVED_DRIVE' && !v.DriveArchiveUrl) return false;
          else if (state.viewFilter !== 'ALL' && state.viewFilter !== 'SAVED_VAULT' && state.viewFilter !== 'ARCHIVED_DRIVE' && v.Platform !== state.viewFilter) return false;

          var hay = (String(v.Title || '') + ' ' + String(v.ChannelName || '') + ' ' + String(v.DescriptionPreview || '') + ' ' + String(v.TopicGroup || '') + ' ' + String(v.TechStackTags || '')).toLowerCase();
          for (var n = 0; n < negKws.length; n++) {
            if (hay.indexOf(negKws[n]) !== -1) return false;
          }
          if (state.searchQuery && hay.indexOf(state.searchQuery) === -1) return false;

          if (state.intelFilters.onlyNew && !isVideoBrandNew(v)) return false;
          var anyIntelFlt = state.intelFilters.noHype || state.intelFilters.hasChapters || state.intelFilters.freeCostOnly || state.intelFilters.highSignal || state.intelFilters.hasWeaponLinks;
          if (anyIntelFlt) {
            var pr = computeVideoIntelProfile(v);
            if (state.intelFilters.noHype && (pr.isHype || pr.signalScore < 45)) return false;
            if (state.intelFilters.hasChapters && pr.chapters.length < 3) return false;
            if (state.intelFilters.freeCostOnly && !pr.isFreeFriendly) return false;
            if (state.intelFilters.highSignal && !(pr.isBreakout || pr.likeRatioPct >= 3.0 || pr.signalScore >= 78)) return false;
            if (state.intelFilters.hasWeaponLinks && pr.allUrls.length === 0) return false;
          }
          return true;
        });

        // Sap xep cuc bo theo Signal Score hoac Views/Ngay (Dot bien) ngay lap tuc 0 ton Quota!
        var sortModeNow = (document.getElementById('tab8SortSelect') && document.getElementById('tab8SortSelect').value) || 'newest_captured';
        if (sortModeNow === 'newest_captured') {
          state.filteredVideos.sort(function (a, b) {
            var aNew = isVideoBrandNew(a) ? 1 : 0;
            var bNew = isVideoBrandNew(b) ? 1 : 0;
            if (bNew !== aNew) return bNew - aNew;
            var aTs = Number((state.newBatchMap && state.newBatchMap[a.VideoUUID]) || 0);
            var bTs = Number((state.newBatchMap && state.newBatchMap[b.VideoUUID]) || 0);
            if (bTs !== aTs) return bTs - aTs;
            var aUpd = String(a.UpdatedAt || a.PublishedAt || '');
            var bUpd = String(b.UpdatedAt || b.PublishedAt || '');
            if (bUpd !== aUpd) return bUpd.localeCompare(aUpd);
            return String(b.PublishedAt || '').localeCompare(String(a.PublishedAt || ''));
          });
        } else if (sortModeNow === 'signal') {
          state.filteredVideos.sort(function (a, b) { return computeVideoIntelProfile(b).signalScore - computeVideoIntelProfile(a).signalScore; });
        } else if (sortModeNow === 'velocity') {
          state.filteredVideos.sort(function (a, b) { return computeVideoIntelProfile(b).viewsPerDay - computeVideoIntelProfile(a).viewsPerDay; });
        } else if (sortModeNow === 'views') {
          state.filteredVideos.sort(function (a, b) { return Number(b.ViewCount || 0) - Number(a.ViewCount || 0); });
        } else if (sortModeNow === 'date') {
          state.filteredVideos.sort(function (a, b) { return String(b.PublishedAt || '').localeCompare(String(a.PublishedAt || '')); });
        }

        renderCompareMatrix();

        setTxt('tab8CountBadge', state.filteredVideos.length);
        updateBatchCounters();

        var totalPages = Math.max(1, Math.ceil(state.filteredVideos.length / MOD_00_CONFIG.PAGE_SIZE));
        if (state.page > totalPages) state.page = totalPages;
        setTxt('tab8PageInfo', 'Trang ' + state.page + '/' + totalPages);
        document.getElementById('btnTab8Prev').disabled = (state.page <= 1);
        document.getElementById('btnTab8Next').disabled = (state.page >= totalPages);

        if (state.filteredVideos.length === 0) {
          listEl.innerHTML = '<div class="state-box"><p>Chưa có video nào khớp bộ lọc. Bấm 1 <strong>Preset Vibe Code / AI Agent</strong> rồi bấm <strong>Tìm Video 1-Click</strong>!</p></div>';
          detailEl.innerHTML = '<div class="state-box"><h4>Video Radar Đa Nền Tảng</h4><p>Kết quả quét từ YouTube, Google Drive, Dailymotion, Vimeo &amp; Facebook sẽ tập hợp tại đây để bạn xem nhanh, tick chọn và Lưu Máy + Upload Drive 0H chỉ bằng 1 cú bấm!</p></div>';
          return;
        }

        if (!state.selectedId || !state.filteredVideos.some(function (x) { return x.VideoUUID === state.selectedId; })) {
          state.selectedId = state.filteredVideos[0].VideoUUID;
          state.inlinePlayUuid = null;
        }

        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        var startIdx = (state.page - 1) * MOD_00_CONFIG.PAGE_SIZE;
        var pageItems = state.filteredVideos.slice(startIdx, startIdx + MOD_00_CONFIG.PAGE_SIZE);
        renderTableViewMode(pageItems);

        listEl.innerHTML = pageItems.map(function (v) {
          var isNewVid = isVideoBrandNew(v);
          var cls = (v.VideoUUID === state.selectedId ? 'list-item selected' : 'list-item') + (isNewVid ? ' t8-vid-is-new' : '');
          var isChk = Boolean(state.checkedIds[v.VideoUUID]);
          var pr = computeVideoIntelProfile(v);
          var thumbHtml = (!state.liteNoThumb && v.ThumbnailUrl)
            ? '<img class="t8-thumb" loading="lazy" src="' + esc(v.ThumbnailUrl) + '" data-t8-pop="' + esc(v.VideoUUID) + '" alt="thumb">'
            : '';

          return '<div class="' + cls + '" data-t8-id="' + esc(v.VideoUUID) + '">' +
            '<div class="t8-vid-row">' +
              '<input type="checkbox" class="t8-vid-chk" data-t8-chk="' + esc(v.VideoUUID) + '"' + (isChk ? ' checked' : '') + ' style="margin-top:3px;">' +
              thumbHtml +
              '<div style="flex:1;min-width:0;">' +
                '<div style="display:flex;gap:4px;flex-wrap:wrap;align-items:center;margin-bottom:3px;">' +
                  (isNewVid ? '<span class="badge-today-hot">NEW</span>' : '') +
                  (v.DeepDive3MinMd ? '<span class="badge badge-green" style="font-size:10px;">Đã xử lý 3p</span>' : '') +
                  '<span class="t8-plat-badge ' + getPlatformBadgeClass(v.Platform) + '">' + esc(v.Platform) + '</span>' +
                  '<span class="t8-dur-pill">' + esc(v.DurationLabel || '00:00') + '</span>' +
                  '<span class="' + pr.qualityCls + '" style="font-size:9.5px;padding:1px 5px;">' + pr.signalScore + 'đ</span>' +
                  '<span class="' + (pr.isFreeFriendly ? 't8-cost-free' : 't8-cost-paid') + '">' + (pr.isFreeFriendly ? '0đ' : 'Phí') + '</span>' +
                  (pr.chapters.length >= 3 ? '<span class="badge badge-blue" style="font-size:9.5px;padding:1px 4px;">' + pr.chapters.length + ' ch.</span>' : '') +
                  (pr.isBreakout ? '<span class="t8-vel-hot">ĐỘT BIẾN</span>' : '') +
                  (pr.obsolescence ? '<span class="t8-obs-warn">' + (pr.obsolescence.level === 'OLD_1Y' ? '>1 năm' : '>6th') + '</span>' : '') +
                  (v.DriveArchiveUrl ? '<span class="badge badge-green" style="font-size:9.5px;padding:1px 4px;">✓ Drive</span>' : '') +
                '</div>' +
                '<div style="font-weight:700;font-size:12.5px;line-height:1.35;word-break:break-word;">' + esc(v.Title || 'Video') + '</div>' +
                '<div class="muted" style="font-size:11px;margin-top:3px;display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">' +
                  '<span>' + esc(String(v.ChannelName || '').substring(0, 22)) + ' • ' + esc(String(v.PublishedAt || '').slice(0, 10)) +
                    (v.ViewCount > 0 ? (' • ' + Number(v.ViewCount).toLocaleString() + 'v') : '') +
                    (pr.likeRatioPct > 0 ? (' • 👍' + pr.likeRatioPct.toFixed(1) + '%') : '') +
                    (pr.viewsPerDay >= 500 ? (' • ' + pr.viewsPerDay.toLocaleString() + '/ng') : '') +
                  '</span>' +
                  '<div style="display:flex;gap:4px;"><button type="button" class="btn" data-t8-to-studio="' + esc(v.VideoUUID) + '" style="padding:2px 7px;font-size:10.5px;border-color:#7c3aed;color:#5b21b6;font-weight:700;">+ Xử Lý 3p</button><button type="button" class="btn btn-primary" data-t8-pop="' + esc(v.VideoUUID) + '" style="padding:2px 7px;font-size:10.5px;">Xem</button></div>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>';
        }).join('');

        var chks = listEl.querySelectorAll('.t8-vid-chk');
        for (var ci = 0; ci < chks.length; ci++) {
          chks[ci].onclick = function (ev) {
            ev.stopPropagation();
            var vid = this.getAttribute('data-t8-chk');
            if (this.checked) state.checkedIds[vid] = true;
            else delete state.checkedIds[vid];
            updateBatchCounters();
          };
        }
        var popBtns = listEl.querySelectorAll('[data-t8-pop]');
        for (var pi = 0; pi < popBtns.length; pi++) {
          popBtns[pi].onclick = function (ev) {
            ev.stopPropagation();
            var vid = this.getAttribute('data-t8-pop');
            var found = state.allVideos.find(function (x) { return x.VideoUUID === vid; });
            if (found) openVideoPopupPlayer(found);
          };
        }
        var stuBtns = listEl.querySelectorAll('[data-t8-to-studio]');
        for (var si = 0; si < stuBtns.length; si++) {
          stuBtns[si].onclick = function (ev) {
            ev.stopPropagation();
            var uid = this.getAttribute('data-t8-to-studio');
            if (typeof MOD_19_VIDEO_STUDIO !== 'undefined') MOD_19_VIDEO_STUDIO.addVideosToQueue([uid], true);
          };
        }
        var rowsDom = listEl.querySelectorAll('.list-item');
        for (var ri = 0; ri < rowsDom.length; ri++) {
          rowsDom[ri].onclick = function () {
            var nextId = this.getAttribute('data-t8-id');
            if (state.selectedId !== nextId) state.inlinePlayUuid = null;
            state.selectedId = nextId;
            markVideoSeen(nextId);
            render();
          };
        }

        /* === RENDER COT PHAI (SMART PLAYER + 4 TAB CON LAZY-RENDER) === */
        var active = state.filteredVideos.find(function (x) { return x.VideoUUID === state.selectedId; }) || pageItems[0];
        var tab = state.activeDetailTab || 'overview';
        var LH = MOD_01_CORE_UTILS.LinkHighlighter;
        var cachedCmtPack = state.commentsCacheByUuid[active.VideoUUID] || null;
        var extraCmtUrls = (cachedCmtPack && Array.isArray(cachedCmtPack.allLinks)) ? cachedCmtPack.allLinks : [];
        var activeIntel = computeVideoIntelProfile(active, extraCmtUrls);
        var showInline = (state.inlinePlayUuid === active.VideoUUID && active.EmbedUrl && active.Platform !== 'TIKTOK');

        var subHtml = '';
        if (tab === 'overview') {
          var inlinePlayerSlot = showInline
            ? '<div class="t8-player-wrap"><iframe src="' + esc(active.EmbedUrl) + '" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>' +
              '<div style="margin-bottom:8px;"><button type="button" class="btn" id="btnTab8CloseInline" style="padding:4px 9px;font-size:11px;">Tắt Trình Phát Inline (Giải Phóng RAM)</button></div>'
            : '';

          var intelStripHtml =
            '<div class="t8-intel-strip">' +
              '<span class="' + activeIntel.qualityCls + '">Signal: ' + activeIntel.signalScore + '/100 — ' + esc(activeIntel.qualityLabel) + '</span>' +
              '<span class="' + (activeIntel.isFreeFriendly ? 't8-cost-free' : 't8-cost-paid') + '">' + esc(activeIntel.costLabel) + '</span>' +
              (activeIntel.likeRatioPct > 0 ? '<span class="badge">👍 Like/View: <strong>' + activeIntel.likeRatioPct.toFixed(2) + '%</strong></span>' : '') +
              (activeIntel.viewsPerDay > 0 ? '<span class="badge">🚀 ' + activeIntel.viewsPerDay.toLocaleString() + ' views/ngày</span>' : '') +
              (activeIntel.isBreakout ? '<span class="t8-vel-hot">VIDEO ĐỘT BIẾN</span>' : '') +
              (activeIntel.obsolescence ? '<span class="t8-obs-warn">⚠ ' + esc(activeIntel.obsolescence.label) + '</span>' : '') +
              '<button type="button" class="btn btn-primary" id="btnTab8AiAuditOne" style="margin-left:auto;padding:3px 9px;font-size:11px;">AI Chấm Mật Độ Kiến Thức</button>' +
            '</div>';

          var artifactsHtml = activeIntel.artifacts.length > 0
            ? '<div style="margin-bottom:6px;"><span class="muted" style="font-size:11px;font-weight:700;margin-right:4px;">Hộp Vũ Khí phát hiện:</span>' +
                activeIntel.artifacts.map(function (ar) { return '<span class="t8-artifact-pill">' + esc(ar) + '</span>'; }).join('') +
              '</div>'
            : '';

          var chaptersHtml = activeIntel.chapters.length > 0
            ? '<div class="t8-chapters-box">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;font-size:11.5px;">' +
                  '<strong style="color:#1e40af;">Mục Lục Chương (' + activeIntel.chapters.length + ' mốc — bấm để nhảy đúng giây!):</strong>' +
                  '<span class="muted">Chuẩn video thực chiến có cấu trúc</span>' +
                '</div>' +
                '<div class="t8-chapters-grid">' +
                  activeIntel.chapters.map(function (ch) {
                    return '<button type="button" class="t8-chap-btn" data-t8-chap-sec="' + ch.sec + '" title="Mở video tại đúng giây ' + esc(ch.timeStr) + '"><strong>' + esc(ch.timeStr) + '</strong> ' + esc(ch.label) + '</button>';
                  }).join('') +
                '</div>' +
              '</div>'
            : '';

          var cmtSectionHtml = '';
          if (active.Platform === 'YOUTUBE') {
            var cmtBodyHtml = '';
            if (cachedCmtPack) {
              if (cachedCmtPack.comments.length === 0) {
                cmtBodyHtml = '<div class="muted" style="font-size:12px;">' + esc(cachedCmtPack.note || 'Chưa có bình luận giá trị nào (đã lọc bỏ ' + cachedCmtPack.droppedJunk + ' bình luận xã giao).') + '</div>';
              } else {
                cmtBodyHtml = cachedCmtPack.comments.map(function (cm) {
                  var cCls = cm.isAuthor ? 'is-author' : (cm.isCritique ? 'is-critique' : '');
                  var tagLbl = cm.isAuthor ? '[TÁC GIẢ]' : (cm.links && cm.links.length ? '[CÓ LINK]' : (cm.isCritique ? '[PHẢN BIỆN / LỖI]' : '[Ý HAY]'));
                  return '<div class="t8-cmt-card ' + cCls + '">' +
                    '<div style="display:flex;justify-content:space-between;font-size:11px;margin-bottom:3px;">' +
                      '<span><strong>' + tagLbl + ' ' + esc(cm.author) + '</strong></span>' +
                      '<span class="muted">👍 ' + Number(cm.likes || 0) + ' • ' + esc(cm.publishedAt || '') + '</span>' +
                    '</div>' +
                    '<div style="white-space:pre-wrap;line-height:1.45;">' + LH.renderInlineHighlightedHtml(cm.text || '') + '</div>' +
                  '</div>';
                }).join('');
              }
            } else {
              cmtBodyHtml = '<div class="muted" style="font-size:12px;">Bấm <strong>Đọc Top 20 Bình Luận (1 Quota)</strong> để lấy bình luận ghim chứa link của tác giả &amp; các góc nhìn phản biện lỗi/phí ẩn!</div>';
            }

            cmtSectionHtml =
              '<div class="section-block">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">' +
                  '<div class="section-label" style="margin:0;">Top Bình Luận Giá Trị &amp; Phản Biện (1 Quota YouTube)</div>' +
                  '<button type="button" class="btn btn-primary" id="btnTab8FetchComments" style="padding:4px 9px;font-size:11px;">' + (cachedCmtPack ? 'Cập Nhật Bình Luận (1 Quota)' : 'Đọc Top 20 Bình Luận (1 Quota)') + '</button>' +
                '</div>' +
                '<div id="tab8TopCommentsBox">' + cmtBodyHtml + '</div>' +
              '</div>';
          }

          subHtml =
            inlinePlayerSlot +
            intelStripHtml +
            artifactsHtml +
            LH.renderQuickLinkStripHtml(activeIntel.allUrls, active.ChannelName || 'Video') +
            chaptersHtml +
            '<div class="section-block">' +
              '<div class="section-label">Thông Số &amp; Tech Stack Phát Hiện</div>' +
              '<div style="font-size:12.5px;">' +
                '<strong>Kênh / Nguồn:</strong> ' + esc(active.ChannelName || '') + ' | <strong>Thời lượng:</strong> ' + esc(active.DurationLabel || '') + ' | <strong>Ngày đăng:</strong> ' + esc(String(active.PublishedAt || '').slice(0, 10)) + '<br>' +
                '<strong>Lượt xem:</strong> ' + Number(active.ViewCount || 0).toLocaleString() + ' | <strong>Thích:</strong> ' + Number(active.LikeCount || 0).toLocaleString() + ' | <strong>Bình luận:</strong> ' + Number(active.CommentCount || 0).toLocaleString() + ' | <strong>Phụ đề (CC):</strong> ' + (active.HasCaptions ? 'Có sẵn ✓' : 'Chưa xác nhận') + '<br>' +
                (active.TechStackTags ? ('<strong>Công nghệ phát hiện:</strong> <span class="badge badge-blue">' + esc(active.TechStackTags) + '</span>') : '') +
              '</div>' +
            '</div>' +
            '<div class="section-block">' +
              '<div class="section-label">Mô Tả Video &amp; Link Tài Nguyên (Tô 5 Màu Nổi Bật)</div>' +
              '<div class="quar-preview" style="max-height:240px;">' + LH.renderInlineHighlightedHtml(active.DescriptionPreview || '(Không có mô tả chi tiết)') + '</div>' +
            '</div>' +
            cmtSectionHtml;
        } else if (tab === 'drive') {
          var savedCustomDrv = loadCustomDriveUrl();
          var customFid = extractDriveFolderIdClient(savedCustomDrv);
          var checkedNowCnt = getCheckedVideosList().length;
          subHtml =
            '<div class="section-block" style="background:#f0fdf4;border:1.5px solid #86efac;border-radius:8px;padding:12px 13px;margin-bottom:10px;">' +
              '<div class="section-label" style="color:#166534;">1. Nhập Link Thư Mục Google Drive Đích (Lưu Vĩnh Viễn MP4 + Sub — Không Tốn Ổ Cứng Máy)</div>' +
              '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px;">' +
                '<input id="tab8CustomDriveUrlInp" type="text" class="text-input" style="flex:1;min-width:220px;font-size:12px;" value="' + esc(savedCustomDrv) + '" placeholder="Dán link thư mục Google Drive đích (VD: https://drive.google.com/drive/folders/1AbC...) — để trống dùng 0H mặc định">' +
                '<button type="button" class="btn btn-primary" id="btnTab8SaveCustomDrive" style="padding:5px 11px;font-size:12px;font-weight:700;">Lưu Link Drive</button>' +
                (customFid ? ('<a class="btn btn-green" href="https://drive.google.com/drive/folders/' + esc(customFid) + '" target="_blank" rel="noopener" style="padding:5px 9px;font-size:11.5px;text-decoration:none;">Mở Drive Đích ↗</a>') : '') +
              '</div>' +
              '<div style="font-size:12px;color:#065f46;line-height:1.5;margin-bottom:9px;">' +
                (customFid ? ('<strong>✓ Đã khóa thư mục Drive đích (ID: <code>' + esc(customFid) + '</code>)</strong> — ') : '<strong>Thư mục mặc định:</strong> <code>0H_VIDEO_RESEARCH</code> — ') +
                'Cây thư mục chuẩn tự sinh: <code>01_BY_TOPIC / ' + esc(active.TopicGroup || '01_Vibe_Code_Workflow') + ' / ' + esc(String(active.PublishedAt || MOD_01_CORE_UTILS.nowIso()).slice(0, 7)) + ' / ' + esc(active.Platform) + ' / [Thời lượng]__Ngày__Kênh__Tiêu đề/</code> (gồm <strong>video.mp4</strong> + <strong>02_TRANSCRIPT_CLEAN.md</strong> + <strong>_VISUAL_CATALOG.html</strong> + <strong>00_NOTEBOOKLM_MEGA_PACK/</strong>).' +
              '</div>' +
              '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;">' +
                '<button type="button" class="btn btn-green" id="btnTab8OneColabCloud" style="font-weight:800;background:#059669;border-color:#059669;">☁️ Colab Cloud: Tải .MP4 Gốc + Bóc Sub → Drive (' + (checkedNowCnt > 1 ? (checkedNowCnt + ' Video Đang Tick') : 'Video Này') + ')</button>' +
                '<button type="button" class="btn btn-primary" id="btnTab8OneZeroDiskBat" title="Tải tạm -> rclone đẩy thẳng lên Google Drive đích -> tự xóa sạch file tạm trên máy tính">🚀 .BAT Zero-Disk (rclone → Drive)</button>' +
              '</div>' +
              '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
                '<button type="button" class="btn" id="btnTab8OneUploadDrive" style="font-size:11.5px;">Lưu Thẻ Hồ Sơ .HTML Lên Drive</button>' +
                '<button type="button" class="btn" id="btnTab8OneSaveBoth" style="font-size:11.5px;">Lưu Hồ Sơ + Tải .BAT</button>' +
                '<button type="button" class="btn" id="btnTab8OneDlBat" style="font-size:11.5px;">Tải .BAT yt-dlp Cục Bộ</button>' +
                (active.DriveArchiveUrl ? '<a class="btn btn-green" href="' + esc(active.DriveArchiveUrl) + '" target="_blank" rel="noopener" style="text-decoration:none;font-size:11.5px;">Mở File Đã Lưu ↗</a>' : '') +
              '</div>' +
            '</div>';
        } else if (tab === 'nblm') {
          var curTpl = state.activeSummaryTpl || 'SOP';
          var aiSumCached = state.aiSummaryCacheByUuid[active.VideoUUID] || '';
          var tplPrompt = buildStructuredSummaryPrompt(active, curTpl);
          var tplBtnsHtml = Object.keys(SUMMARY_TEMPLATES).map(function (tk) {
            return '<button type="button" class="t8-pill-btn ' + (curTpl === tk ? 'active' : '') + '" data-t8-tpl="' + tk + '">' + esc(SUMMARY_TEMPLATES[tk].label) + '</button>';
          }).join('');

          subHtml =
            '<div class="section-block">' +
              '<div class="section-label">1. 4 Mẫu Tóm Tắt Cấu Trúc AI &amp; Dịch Quy Trình Claude/Cursor -&gt; Gemini Pro 0đ</div>' +
              '<div class="t8-pill-row" style="margin-bottom:8px;">' + tplBtnsHtml + '</div>' +
              '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;">' +
                '<button type="button" class="btn btn-primary" id="btnTab8RunAiSummary" style="font-weight:800;">⚡ Chạy AI Phân Tích Ngay</button>' +
                '<button type="button" class="btn" id="btnTab8CopyDeepDivePrompt" style="background:#faf5ff;border-color:#a855f7;color:#5b21b6;font-weight:800;">🧠 Copy Siêu Prompt Deep-Dive 5 Lớp (NBLM)</button>' +
                '<button type="button" class="btn btn-primary" id="btnTab8CopyBatchLinksSub3" style="background:#7c3aed;border-color:#7c3aed;">📋 Copy ' + (getCheckedVideosList().length > 0 ? (getCheckedVideosList().length + ' Link Đang Tick') : 'Link Video Này') + ' → NBLM ↗</button>' +
                '<button type="button" class="btn" id="btnTab8TranslateGem0d">Dịch Claude/Cursor -&gt; Gemini 0đ</button>' +
                '<button type="button" class="btn btn-green" id="btnTab8SendToTab1">Lưu Thẻ Học (Tab 1)</button>' +
                '<button type="button" class="btn" id="btnTab8SendToTab6">Lưu Prompt (Tab 6)</button>' +
                '<button type="button" class="btn" id="btnTab8CopyNblmOne" style="display:none;">Copy 1 Link</button>' +
              '</div>' +
              '<div style="margin-bottom:8px;padding:8px 10px;background:#f8fafc;border:1px dashed #94a3b8;border-radius:7px;">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:4px;">' +
                  '<strong style="font-size:11.5px;color:var(--primary);">📝 Dán hoặc Nạp File Lời Thoại / Sub (.txt / .srt / .md từ Colab/Whisper) để AI Deep-Dive 100% nội dung:</strong>' +
                  '<label class="btn" style="padding:2px 8px;font-size:11px;cursor:pointer;">📂 Nạp File .TXT/.SRT/.MD<input type="file" id="tab8TranscriptFileInp" accept=".txt,.srt,.vtt,.md" style="display:none;"></label>' +
                '</div>' +
                '<textarea id="tab8TranscriptPasteInp" class="text-area" rows="3" style="font-size:11.5px;" placeholder="Dán toàn bộ phụ đề / transcript video vào đây (nếu để trống AI sẽ đọc mô tả video; nếu có transcript AI sẽ phân tích sâu toàn bộ lời thoại!)...">' + esc(state.transcriptByUuid[active.VideoUUID] || '') + '</textarea>' +
              '</div>' +
              '<div class="code-box" id="tab8AiSummaryOutBox" style="max-height:280px;">' +
                '<button type="button" class="code-copy-btn" id="btnTab8CopyNblmPrompt">Copy</button>' +
                esc(aiSumCached || tplPrompt) +
              '</div>' +
            '</div>';
        } else {
          var goldList = state.goldenTsCacheByUuid[active.VideoUUID] || [];
          var goldHtml = goldList.length === 0
            ? '<div class="muted" style="font-size:12px;margin-bottom:8px;">Chưa lưu Mốc Giây Vàng nào cho video này (VD: 14:20 — Cách tách module không tràn token).</div>'
            : goldList.map(function (g, gi) {
                return '<div class="t8-gold-row">' +
                  '<div style="flex:1;">' +
                    '<button type="button" class="t8-chap-btn" data-t8-gold-sec="' + Number(g.sec || 0) + '" style="margin-right:6px;"><strong>▶ ' + esc(g.timeStr || '00:00') + '</strong></button>' +
                    '<span>' + esc(g.note || '') + '</span>' +
                  '</div>' +
                  '<button type="button" class="btn" data-t8-gold-del="' + gi + '" style="padding:2px 6px;font-size:10.5px;color:var(--red);">Xóa</button>' +
                '</div>';
              }).join('');

          subHtml =
            '<div class="section-block">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px;">' +
                '<div class="section-label" style="margin:0;">1. Mốc Giây Vàng (Golden Timestamp Bookmarks — Nhảy Đúng Giây)</div>' +
                (goldList.length > 0 ? '<button type="button" class="btn btn-green" id="btnTab8PushGoldTab1" style="padding:3px 8px;font-size:11px;">Đẩy Mốc Vàng -> Tab 1</button>' : '') +
              '</div>' +
              '<div id="tab8GoldenTsBox">' + goldHtml + '</div>' +
              '<div style="display:grid;grid-template-columns:95px 1fr auto;gap:6px;margin-top:6px;">' +
                '<input id="t8GoldTimeInp" type="text" class="text-input" placeholder="14:20">' +
                '<input id="t8GoldNoteInp" type="text" class="text-input" placeholder="Ghi chú ý đắt giá tại mốc giây này...">' +
                '<button type="button" class="btn btn-primary" id="btnTab8AddGoldTs">+ Lưu Mốc</button>' +
              '</div>' +
            '</div>' +

            '<div class="section-block">' +
              '<div class="section-label">2. Thư Mục Chủ Đề Drive 0H, .BAT Whisper &amp; Ghi Chú Cá Nhân</div>' +
              '<div class="field-row"><label class="field-label">Thư mục Chủ đề Drive 0H:</label><input id="tab8EditTopicInp" type="text" list="t8TopicFoldersDatalist" class="text-input" value="' + esc(active.TopicGroup || '01_Vibe_Code_Workflow') + '"></div>' +
              '<div class="field-row"><label class="field-label">Ghi chú cá nhân:</label><textarea id="tab8EditNoteArea" class="text-area" rows="3" placeholder="Ghi lại ý tưởng áp dụng vào dự án...">' + esc(active.UserNote || '') + '</textarea></div>' +
              '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
                '<button type="button" class="btn btn-green" id="btnTab8SaveNote">Lưu Ghi Chú &amp; Chủ Đề</button>' +
                '<button type="button" class="btn" id="btnTab8OneWhisperBat">Tải .BAT MP3 + Faster-Whisper</button>' +
              '</div>' +
            '</div>';
        }

        detailEl.innerHTML =
          '<div class="card-header">' +
            '<div>' +
              '<div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;">' +
                '<span class="t8-plat-badge ' + getPlatformBadgeClass(active.Platform) + '">' + esc(active.Platform) + '</span>' +
                '<span class="t8-dur-pill">' + esc(active.DurationLabel || '00:00') + '</span>' +
                '<span class="badge badge-blue">' + esc(active.TopicGroup || '01_Vibe_Code_Workflow') + '</span>' +
                (active.DriveArchiveUrl ? '<span class="badge badge-green">✓ Đã Lưu Drive 0H</span>' : '') +
              '</div>' +
              '<h2 class="card-title" style="margin-top:6px;"><a href="' + esc(active.VideoUrl) + '" target="_blank" rel="noopener" style="color:var(--primary);text-decoration:none;">' + esc(active.Title || 'Video') + ' ↗</a></h2>' +
            '</div>' +
            '<div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;">' +
              '<select id="tab8DetailPipeSel" class="ws-select" style="max-width:148px;font-weight:700;">' +
                '<option value="NEW"' + (active.PipelineStatus === 'NEW' ? ' selected' : '') + '>Chưa xem</option>' +
                '<option value="NBLM_ADDED"' + (active.PipelineStatus === 'NBLM_ADDED' ? ' selected' : '') + '>Đã nạp NotebookLM</option>' +
                '<option value="EXTRACTED"' + (active.PipelineStatus === 'EXTRACTED' ? ' selected' : '') + '>Đã rút kiến thức</option>' +
                '<option value="SKIPPED"' + (active.PipelineStatus === 'SKIPPED' ? ' selected' : '') + '>Bỏ qua</option>' +
              '</select>' +
              '<button type="button" class="btn ' + (isProtectedVideo(active) ? 'btn-green' : '') + '" id="btnTab8SaveVaultOne">' + (isProtectedVideo(active) ? '✓ Đã Lưu Kho' : '+ Lưu Kho') + '</button>' +
              '<button type="button" class="btn" id="btnTab8BlockChan" style="color:var(--red);">Chặn Kênh</button>' +
            '</div>' +
          '</div>' +

          /* 3 CHE DO XEM LINH HOAT TOI UU TRAI NGHIEM (POPUP / INLINE IFRAME / LINK GOC) */
          '<div style="display:flex;gap:7px;flex-wrap:wrap;margin-bottom:10px;">' +
            '<button type="button" class="btn btn-primary" id="btnTab8PlayPopup" style="font-weight:800;">▶ Phát Popup Lớn (Nhẹ RAM)</button>' +
            (active.EmbedUrl && active.Platform !== 'TIKTOK' ? '<button type="button" class="btn btn-green" id="btnTab8PlayInline">' + (showInline ? 'Tắt Phát Trong Khung' : '▶ Phát Ngay Trong Khung') + '</button>' : '') +
            '<a class="btn" href="' + esc(active.VideoUrl) + '" target="_blank" rel="noopener" style="text-decoration:none;">Mở Link Gốc ↗</a>' +
          '</div>' +

          '<div class="subtab-bar" style="margin-bottom:12px;">' +
            '<button type="button" class="subtab-btn ' + (tab === 'overview' ? 'active' : '') + '" data-t8-sub="overview">1. Thẩm Định, Chương &amp; CMT</button>' +
            '<button type="button" class="subtab-btn ' + (tab === 'drive' ? 'active' : '') + '" data-t8-sub="drive">2. Lưu Máy &amp; Drive 0H</button>' +
            '<button type="button" class="subtab-btn ' + (tab === 'nblm' ? 'active' : '') + '" data-t8-sub="nblm">3. NotebookLM &amp; AI Rút Tri Thức</button>' +
            '<button type="button" class="subtab-btn ' + (tab === 'note' ? 'active' : '') + '" data-t8-sub="note">4. Mốc Giây Vàng &amp; Whisper</button>' +
          '</div>' +

          subHtml;

        // Bind detail controls
        var sBtns = detailEl.querySelectorAll('[data-t8-sub]');
        for (var s = 0; s < sBtns.length; s++) {
          sBtns[s].onclick = function () { state.activeDetailTab = this.getAttribute('data-t8-sub'); render(); };
        }
        var bPop = document.getElementById('btnTab8PlayPopup');
        if (bPop) bPop.onclick = function () { openVideoPopupPlayer(active, 0); };

        // Click Chapter -> Mo Popup Player dung giay (hoac link YouTube ?t=Xs)
        var chapBtns = detailEl.querySelectorAll('[data-t8-chap-sec]');
        for (var chI = 0; chI < chapBtns.length; chI++) {
          chapBtns[chI].onclick = function () {
            var sec = Number(this.getAttribute('data-t8-chap-sec') || 0);
            if (active.EmbedUrl && active.Platform !== 'TIKTOK') openVideoPopupPlayer(active, sec);
            else window.open(buildVideoUrlAtSeconds(active, sec), '_blank', 'noopener');
          };
        }

        var bAudit = document.getElementById('btnTab8AiAuditOne');
        if (bAudit) bAudit.onclick = function () { runAiSignalAuditModal(active, activeIntel, cachedCmtPack); };

        var bFetchCmt = document.getElementById('btnTab8FetchComments');
        if (bFetchCmt) bFetchCmt.onclick = function () { fetchAndCacheTopComments(active, this); };

        // Lazy-load cached comments from IndexedDB if not in RAM cache yet
        if (tab === 'overview' && active.Platform === 'YOUTUBE' && !cachedCmtPack) {
          loadCachedVideoComments(active.VideoUUID).then(function (loaded) {
            if (loaded && state.selectedId === active.VideoUUID) render();
          });
        }
        var bInl = document.getElementById('btnTab8PlayInline');
        if (bInl) bInl.onclick = function () {
          state.inlinePlayUuid = (state.inlinePlayUuid === active.VideoUUID) ? null : active.VideoUUID;
          state.activeDetailTab = 'overview';
          render();
        };
        var bClsInl = document.getElementById('btnTab8CloseInline');
        if (bClsInl) bClsInl.onclick = function () { state.inlinePlayUuid = null; render(); };

        var selP = document.getElementById('tab8DetailPipeSel');
        if (selP) selP.onchange = function () {
          active.PipelineStatus = this.value;
          active.UpdatedAt = MOD_01_CORE_UTILS.nowIso();
          MOD_02_STORAGE_ADAPTER.put('video_vault', active).then(reload);
        };
        var bSv1 = document.getElementById('btnTab8SaveVaultOne');
        if (bSv1) bSv1.onclick = function () {
          var nextVal = !isProtectedVideo(active);
          active.IsSavedVault = nextVal;
          if (nextVal) state.savedVaultMap[active.VideoUUID] = 1;
          else delete state.savedVaultMap[active.VideoUUID];
          saveVaultMap();
          MOD_02_STORAGE_ADAPTER.put('video_vault', active).then(function () {
            MOD_01_CORE_UTILS.AppToast.show(nextVal ? 'Đã bảo vệ Video vào Kho Đã Lưu Riêng!' : 'Đã gỡ khỏi Kho Lưu Riêng.', 'ok');
            reload();
          });
        };
        var bBlk = document.getElementById('btnTab8BlockChan');
        if (bBlk) bBlk.onclick = function () {
          var ch = String(active.ChannelName || '').trim();
          if (!ch) return;
          MOD_01_CORE_UTILS.AppModal.confirm('Chặn Kênh Rác', 'Ẩn toàn bộ video từ kênh "' + ch + '" trong các lượt tìm sau?', function () {
            state.blockedChannelsMap[ch.toLowerCase()] = 1;
            saveBlockedMap();
            MOD_01_CORE_UTILS.AppToast.show('Đã chặn kênh "' + ch + '"!', 'info');
            render();
          });
        };

        // Bind cross-tab link pills inside Description!
        var ghP = detailEl.querySelectorAll('[data-hl-gh]');
        for (var g = 0; g < ghP.length; g++) ghP[g].onclick = function (ev) { ev.stopPropagation(); MOD_01_CORE_UTILS.EventBus.emit('SEND_REPO_TO_LAB', { repoText: this.getAttribute('data-hl-gh') }); };
        var aiP = detailEl.querySelectorAll('[data-hl-aiapp]');
        for (var a = 0; a < aiP.length; a++) aiP[a].onclick = function (ev) { ev.stopPropagation(); MOD_01_CORE_UTILS.EventBus.emit('SEND_AI_APP_TO_LAB', { urlText: this.getAttribute('data-hl-aiapp') }); };
        var clP = detailEl.querySelectorAll('[data-hl-clone]');
        for (var cl = 0; cl < clP.length; cl++) clP[cl].onclick = function (ev) {
          ev.stopPropagation();
          var u = this.getAttribute('data-hl-clone');
          MOD_02_STORAGE_ADAPTER.callGasBackend({ action: 'cloneResourceToDrive', url: u, sourceName: active.ChannelName || 'Video', sendToPdfQueue: /\.pdf($|\?)|drive\.google\.com/i.test(u) }).then(function (r) {
            MOD_01_CORE_UTILS.AppToast.show(r && r.ok ? ('Đã Clone vào Drive 0F: ' + r.fileName) : ((r && r.error) || 'Không thể Clone link này.'), r && r.ok ? 'ok' : 'warn');
          });
        };

        var bSvDrv = document.getElementById('btnTab8SaveCustomDrive');
        if (bSvDrv) {
          bSvDrv.onclick = function () {
            var val = String((document.getElementById('tab8CustomDriveUrlInp') && document.getElementById('tab8CustomDriveUrlInp').value) || '').trim();
            if (val && !extractDriveFolderIdClient(val)) {
              return MOD_01_CORE_UTILS.AppToast.show('Link Google Drive không hợp lệ (cần dạng https://drive.google.com/drive/folders/...)', 'warn');
            }
            saveCustomDriveUrl(val);
            MOD_01_CORE_UTILS.AppToast.show(val ? ('✓ Đã khóa Thư mục Google Drive đích! Mọi file Colab Cloud, rclone & Upload Drive sẽ lưu thẳng vào đây.') : 'Đã quay về thư mục mặc định 0H_VIDEO_RESEARCH.', 'ok');
            render();
          };
        }
        var bOneColab = document.getElementById('btnTab8OneColabCloud');
        if (bOneColab) {
          bOneColab.onclick = function () {
            var picked = getCheckedVideosList();
            downloadColabCloudNotebookForVideos(picked.length > 0 ? picked : [active]);
          };
        }
        var bOneZdBat = document.getElementById('btnTab8OneZeroDiskBat');
        if (bOneZdBat) {
          bOneZdBat.onclick = function () {
            var picked = getCheckedVideosList();
            var list = picked.length > 0 ? picked : [active];
            var topic = String((document.getElementById('tab8TopicFolderInp') && document.getElementById('tab8TopicFolderInp').value) || active.TopicGroup || '01_Vibe_Code_Workflow').trim();
            var zd = buildZeroDiskRcloneBat(list, topic, loadCustomDriveUrl());
            triggerTextDownload(zd.fileName, zd.content, 'text/plain;charset=utf-8');
            MOD_01_CORE_UTILS.AppToast.show('✓ Đã tải ' + zd.fileName + ' (trong thư mục Downloads) — tải tạm -> đẩy thẳng Google Drive -> tự xóa sạch file tạm!', 'ok');
          };
        }
        var bOneBoth = document.getElementById('btnTab8OneSaveBoth');
        if (bOneBoth) bOneBoth.onclick = function () { executeBatchSaveAndUpload([active], true, true); };
        var bOneDr = document.getElementById('btnTab8OneUploadDrive');
        if (bOneDr) bOneDr.onclick = function () { executeBatchSaveAndUpload([active], false, true); };
        var bOneBat = document.getElementById('btnTab8OneDlBat');
        if (bOneBat) bOneBat.onclick = function () {
          var topic = String((document.getElementById('tab8TopicFolderInp') && document.getElementById('tab8TopicFolderInp').value) || active.TopicGroup || '01_Vibe_Code_Workflow').trim();
          var bat = buildLocalYtDlpBat([active], topic);
          triggerTextDownload(bat.fileName, bat.content, 'text/plain;charset=utf-8');
          MOD_01_CORE_UTILS.AppToast.show('✓ Đã tải ' + bat.fileName + ' vào thư mục Downloads!', 'ok');
        };
        var bDeepP = document.getElementById('btnTab8CopyDeepDivePrompt');
        if (bDeepP) {
          bDeepP.onclick = function () {
            var picked = getCheckedVideosList();
            var pr = buildNotebookLmDeepDiveMasterPrompt(picked.length > 0 ? picked : [active]);
            MOD_01_CORE_UTILS.copyPlainText(pr, '✓ Đã Copy Siêu Prompt Deep-Dive 5 Lớp! Dán thẳng vào ô chat NotebookLM để khai thác 100% nội dung video!');
          };
        }
        var bBatchLnk3 = document.getElementById('btnTab8CopyBatchLinksSub3');
        if (bBatchLnk3) {
          bBatchLnk3.onclick = function () {
            var picked = getCheckedVideosList();
            copyRawVideoLinksForNotebookLm(picked.length > 0 ? picked : [active]);
          };
        }
        var trTa = document.getElementById('tab8TranscriptPasteInp');
        if (trTa) {
          trTa.oninput = function () { state.transcriptByUuid[active.VideoUUID] = this.value || ''; };
        }
        var trFile = document.getElementById('tab8TranscriptFileInp');
        if (trFile) {
          trFile.onchange = function (ev) {
            var f = ev.target.files && ev.target.files[0];
            if (!f) return;
            var rd = new FileReader();
            rd.onload = function () {
              var txt = String(rd.result || '');
              state.transcriptByUuid[active.VideoUUID] = txt;
              var ta = document.getElementById('tab8TranscriptPasteInp');
              if (ta) ta.value = txt;
              MOD_01_CORE_UTILS.AppToast.show('✓ Đã nạp ' + Math.round(txt.length / 1024) + ' KB lời thoại từ ' + f.name + '! Bấm "⚡ Chạy AI Phân Tích Ngay" để Deep-Dive 100% nội dung!', 'ok');
            };
            rd.readAsText(f, 'UTF-8');
          };
        }

        var bNblm1 = document.getElementById('btnTab8CopyNblmOne');
        if (bNblm1) bNblm1.onclick = function () {
          MOD_01_CORE_UTILS.copyPlainText(active.VideoUrl, 'Đã Copy link Video! Đang mở NotebookLM...');
          active.PipelineStatus = 'NBLM_ADDED';
          MOD_02_STORAGE_ADAPTER.put('video_vault', active).then(reload);
          window.open('https://notebooklm.google.com/', '_blank', 'noopener');
        };
        var bNblmP = document.getElementById('btnTab8CopyNblmPrompt');
        if (bNblmP) bNblmP.onclick = function () {
          MOD_01_CORE_UTILS.copyPlainText(bNblmP.parentElement.textContent.replace(/^Copy Prompt/, '').trim(), 'Đã Copy Master Prompt phân tích Video!');
        };
        var tplBtns = detailEl.querySelectorAll('[data-t8-tpl]');
        for (var tpI = 0; tpI < tplBtns.length; tpI++) {
          tplBtns[tpI].onclick = function () {
            state.activeSummaryTpl = this.getAttribute('data-t8-tpl');
            delete state.aiSummaryCacheByUuid[active.VideoUUID];
            render();
          };
        }
        var bRunSum = document.getElementById('btnTab8RunAiSummary');
        if (bRunSum) {
          bRunSum.onclick = function () {
            var btn = this; btn.disabled = true; btn.textContent = 'AI đang tóm tắt...';
            var outBox = document.getElementById('tab8AiSummaryOutBox');
            if (outBox) outBox.textContent = 'Đang gọi AI tóm tắt theo mẫu ' + (SUMMARY_TEMPLATES[state.activeSummaryTpl] ? SUMMARY_TEMPLATES[state.activeSummaryTpl].label : 'SOP') + '...';
            MOD_03_AI_ADAPTER.callAI({ tier: 'SMART', maxTokens: 2000, prompt: buildStructuredSummaryPrompt(active, state.activeSummaryTpl) }).then(function (r) {
              btn.disabled = false; btn.textContent = 'Chạy Tóm Tắt AI Ngay';
              state.aiSummaryCacheByUuid[active.VideoUUID] = r.text;
              render();
              MOD_01_CORE_UTILS.AppToast.show('Đã tóm tắt xong video!', 'ok');
            }).catch(function (e) {
              btn.disabled = false; btn.textContent = 'Chạy Tóm Tắt AI Ngay';
              if (outBox) outBox.textContent = 'Lỗi AI: ' + e.message;
            });
          };
        }
        var bTrGem = document.getElementById('btnTab8TranslateGem0d');
        if (bTrGem) bTrGem.onclick = function () { openTranslateToGeminiProModal(active); };

        var bToT6 = document.getElementById('btnTab8SendToTab6');
        if (bToT6) bToT6.onclick = function () {
          var contentToSave = state.aiSummaryCacheByUuid[active.VideoUUID] || buildStructuredSummaryPrompt(active, state.activeSummaryTpl);
          MOD_02_STORAGE_ADAPTER.put('mmo_and_assets', {
            RecordUUID: MOD_01_CORE_UTILS.generateUUID(),
            RecordType: 'PROMPT_ASSET',
            NicheTag: 'VIDEO_ASSET',
            Title: 'Video Asset: ' + String(active.Title || '').substring(0, 60),
            RawAssetContent: contentToSave + '\n\nNguồn: ' + active.VideoUrl,
            CompletionPercent: 100
          }).then(function () {
            MOD_01_CORE_UTILS.AppToast.show('Đã lưu Prompt/Tài sản Video vào Kho Vũ Khí (Tab 6)!', 'ok');
            MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
          });
        };

        var bToT1 = document.getElementById('btnTab8SendToTab1');
        if (bToT1) bToT1.onclick = function () {
          var aiTxt = state.aiSummaryCacheByUuid[active.VideoUUID] || '';
          var card = {
            CardUUID: MOD_01_CORE_UTILS.generateUUID(),
            CategoryCode: 'CAT_01',
            SourceType: 'VIDEO_' + active.Platform,
            SourceTitle: active.ChannelName + ' — ' + active.Platform,
            SourceUrl: active.VideoUrl,
            ConceptTitle: active.Title,
            CoreSummary3Bullets: aiTxt ? aiTxt.substring(0, 1500) : ('Thời lượng: ' + active.DurationLabel + ' | Ngày đăng: ' + String(active.PublishedAt || '').slice(0, 10) + '\n' + String(active.DescriptionPreview || '').substring(0, 600)),
            SopSteps: aiTxt || '',
            PracticeStatus: 'NEW',
            RawSourcePreview: (aiTxt ? (aiTxt + '\n\n--- MÔ TẢ GỐC ---\n') : '') + (active.DescriptionPreview || active.VideoUrl)
          };
          var bid = MOD_04_TAB1_KNOWLEDGE.startNewBatchId();
          MOD_04_TAB1_KNOWLEDGE.bulkPutDeduplicatedCards([card], bid).then(function () {
            active.PipelineStatus = 'EXTRACTED';
            return MOD_02_STORAGE_ADAPTER.put('video_vault', active);
          }).then(function () {
            MOD_04_TAB1_KNOWLEDGE.reload();
            MOD_01_CORE_UTILS.AppToast.show('Đã đẩy Video' + (aiTxt ? ' kèm Tóm tắt AI' : '') + ' thành Thẻ Học ở Tab 1!', 'ok');
            reload();
          });
        };

        // Bind Golden Timestamps in Tab con 4
        if (tab === 'note') {
          if (!state.goldenTsCacheByUuid[active.VideoUUID]) {
            loadGoldenTimestamps(active.VideoUUID).then(function (loaded) {
              if (loaded.length > 0 && state.selectedId === active.VideoUUID) render();
            });
          }
          var bAddG = document.getElementById('btnTab8AddGoldTs');
          if (bAddG) bAddG.onclick = function () {
            var tStr = (document.getElementById('t8GoldTimeInp').value || '').trim();
            var nStr = (document.getElementById('t8GoldNoteInp').value || '').trim();
            var sec = parseTimeInputToSec(tStr);
            if (!nStr) return MOD_01_CORE_UTILS.AppToast.show('Nhập ghi chú cho Mốc Giây Vàng trước nhé!', 'warn');
            loadGoldenTimestamps(active.VideoUUID).then(function (arr) {
              arr.push({ sec: sec, timeStr: formatSecNice(sec), note: nStr, at: MOD_01_CORE_UTILS.nowIso().slice(0, 10) });
              return saveGoldenTimestamps(active.VideoUUID, arr);
            }).then(function () {
              MOD_01_CORE_UTILS.AppToast.show('Đã lưu Mốc Giây Vàng [' + formatSecNice(sec) + ']!', 'ok');
              render();
            });
          };
          var gPlayBtns = detailEl.querySelectorAll('[data-t8-gold-sec]');
          for (var gp = 0; gp < gPlayBtns.length; gp++) {
            gPlayBtns[gp].onclick = function () {
              var s = Number(this.getAttribute('data-t8-gold-sec') || 0);
              if (active.EmbedUrl && active.Platform !== 'TIKTOK') openVideoPopupPlayer(active, s);
              else window.open(buildVideoUrlAtSeconds(active, s), '_blank', 'noopener');
            };
          }
          var gDelBtns = detailEl.querySelectorAll('[data-t8-gold-del]');
          for (var gd = 0; gd < gDelBtns.length; gd++) {
            gDelBtns[gd].onclick = function () {
              var idxDel = Number(this.getAttribute('data-t8-gold-del'));
              loadGoldenTimestamps(active.VideoUUID).then(function (arr) {
                arr.splice(idxDel, 1);
                return saveGoldenTimestamps(active.VideoUUID, arr);
              }).then(render);
            };
          }
          var bPushGold = document.getElementById('btnTab8PushGoldTab1');
          if (bPushGold) bPushGold.onclick = function () {
            var arr = state.goldenTsCacheByUuid[active.VideoUUID] || [];
            if (arr.length === 0) return;
            var body = arr.map(function (g) { return '- [' + g.timeStr + '] ' + g.note + ' (' + buildVideoUrlAtSeconds(active, g.sec) + ')'; }).join('\n');
            var bid = MOD_04_TAB1_KNOWLEDGE.startNewBatchId();
            MOD_04_TAB1_KNOWLEDGE.bulkPutDeduplicatedCards([{
              CardUUID: MOD_01_CORE_UTILS.generateUUID(),
              CategoryCode: 'CAT_01',
              SourceType: 'VIDEO_GOLDEN_TS',
              SourceTitle: active.ChannelName + ' (Mốc Giây Vàng)',
              SourceUrl: active.VideoUrl,
              ConceptTitle: 'Mốc Giây Vàng: ' + active.Title,
              CoreSummary3Bullets: body,
              PracticeStatus: 'NEW',
              RawSourcePreview: body
            }], bid).then(function () {
              MOD_04_TAB1_KNOWLEDGE.reload();
              MOD_01_CORE_UTILS.AppToast.show('Đã đẩy ' + arr.length + ' Mốc Giây Vàng thành Thẻ Học Tab 1!', 'ok');
            });
          };
          var bOneWh = document.getElementById('btnTab8OneWhisperBat');
          if (bOneWh) bOneWh.onclick = function () {
            var wb = buildLocalWhisperBat([active], active.TopicGroup || '01_Vibe_Code_Workflow');
            triggerTextDownload(wb.fileName, wb.content, 'text/plain;charset=utf-8');
          };
        }

        var bSaveN = document.getElementById('btnTab8SaveNote');
        if (bSaveN) bSaveN.onclick = function () {
          active.TopicGroup = (document.getElementById('tab8EditTopicInp').value || '').trim() || '01_Vibe_Code_Workflow';
          active.UserNote = (document.getElementById('tab8EditNoteArea').value || '').trim();
          active.UpdatedAt = MOD_01_CORE_UTILS.nowIso();
          MOD_02_STORAGE_ADAPTER.put('video_vault', active).then(function () {
            MOD_01_CORE_UTILS.AppToast.show('Đã lưu Ghi chú & Chủ đề Video!', 'ok');
            reload();
          });
        };
      }

      /* === 8. BIND STATIC CONTROLS === */
      function bindControls() {
        var kwInp = document.getElementById('tab8KeywordInput');
        document.getElementById('btnTab8Search1Click').onclick = runMultiPlatformSearch1Click;
        var bAdvFlt = document.getElementById('btnTab8ToggleAdvFilters');
        if (bAdvFlt) {
          bAdvFlt.onclick = function () {
            var dr = document.getElementById('tab8AdvFilterDrawer');
            if (dr) dr.classList.toggle('open');
          };
        }
        var bVCards = document.getElementById('btnTab8ViewCards');
        var bVTable = document.getElementById('btnTab8ViewTable');
        if (bVCards) bVCards.onclick = function () { state.viewLayoutMode = 'cards'; render(); };
        if (bVTable) bVTable.onclick = function () { state.viewLayoutMode = 'table'; render(); };
        if (kwInp) kwInp.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); runMultiPlatformSearch1Click(); } });

        var presetBtns = document.querySelectorAll('[data-t8-kw]');
        for (var p = 0; p < presetBtns.length; p++) {
          presetBtns[p].onclick = function () {
            if (kwInp) kwInp.value = this.getAttribute('data-t8-kw');
            var tp = this.getAttribute('data-t8-tp');
            var tpInp = document.getElementById('tab8TopicFolderInp');
            if (tp && tpInp) tpInp.value = tp;
            MOD_01_CORE_UTILS.AppToast.show('Đã điền Preset "' + this.textContent + '" -> Bấm "Tìm Video 1-Click"!', 'info');
          };
        }

        var durBtns = document.querySelectorAll('[data-t8-dur]');
        for (var d = 0; d < durBtns.length; d++) {
          durBtns[d].onclick = function () {
            state.durPreset = this.getAttribute('data-t8-dur');
            for (var x = 0; x < durBtns.length; x++) durBtns[x].classList.toggle('active', durBtns[x] === this);
            var m1 = document.getElementById('tab8DurMinInp'), m2 = document.getElementById('tab8DurMaxInp');
            if (m1) m1.value = ''; if (m2) m2.value = '';
          };
        }

        var timeBtns = document.querySelectorAll('[data-t8-time]');
        for (var t = 0; t < timeBtns.length; t++) {
          timeBtns[t].onclick = function () {
            state.timePreset = this.getAttribute('data-t8-time');
            for (var x = 0; x < timeBtns.length; x++) timeBtns[x].classList.toggle('active', timeBtns[x] === this);
            var f1 = document.getElementById('tab8DateFromInp'), f2 = document.getElementById('tab8DateToInp');
            if (f1) f1.value = ''; if (f2) f2.value = '';
          };
        }

        document.getElementById('btnTab8OpenTikTokSearch').onclick = function () {
          var q = String((kwInp && kwInp.value) || 'vibe coding ai agent').trim();
          window.open('https://www.tiktok.com/search/video?q=' + encodeURIComponent(q), '_blank', 'noopener');
        };
        document.getElementById('btnTab8OpenFbVideoSearch').onclick = function () {
          var q = String((kwInp && kwInp.value) || 'vibe coding ai agent').trim();
          window.open('https://www.facebook.com/watch/search/?q=' + encodeURIComponent(q), '_blank', 'noopener');
        };

        document.getElementById('btnTab8ScanDriveFolder').onclick = openScanDriveFolderModal;
        document.getElementById('btnTab8DriveDork').onclick = openDriveDorkModal;
        document.getElementById('btnTab8KeysModal').onclick = openKeysConfigModal;
        var bAutoT8 = document.getElementById('btnTab8AutoSyncToggle');
        if (bAutoT8) {
          bAutoT8.onclick = function () {
            state.autoSyncEnabled = !state.autoSyncEnabled;
            MOD_01_CORE_UTILS.safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.TAB8_AUTO_SYNC, state.autoSyncEnabled ? 'true' : 'false');
            syncTab8AutoSyncBtnUI();
            MOD_01_CORE_UTILS.AppToast.show(state.autoSyncEnabled ? 'ĐÃ BẬT Tự Nhận Video: Quay lại từ YouTube là tự hút về ngay!' : 'Đã tắt Tự Nhận Video tự động.', 'info');
            if (state.autoSyncEnabled) pullVideosFromSheets(true);
          };
        }
        var bSeenAll = document.getElementById('btnTab8MarkAllSeen');
        if (bSeenAll) bSeenAll.onclick = markAllNewVideosSeen;
        var bSendStu = document.getElementById('btnTab8SendToDeepStudio');
        if (bSendStu) {
          bSendStu.onclick = function () {
            var picked = getCheckedVideosList();
            if (picked.length === 0) return MOD_01_CORE_UTILS.AppToast.show('Hãy tick chọn ít nhất 1 video (hoặc bấm Tick Tất Cả)!', 'warn');
            if (typeof MOD_19_VIDEO_STUDIO !== 'undefined') MOD_19_VIDEO_STUDIO.addVideosToQueue(picked, true);
          };
        }
        var bMoreB = document.getElementById('btnTab8ToggleMoreBatch');
        if (bMoreB) {
          bMoreB.onclick = function () {
            var g = document.getElementById('tab8MoreBatchGroup');
            if (!g) return;
            var open = g.style.display === 'none';
            g.style.display = open ? 'inline-flex' : 'none';
            this.textContent = open ? 'Thu gọn ^' : 'Thêm công cụ v';
          };
        }
        document.getElementById('btnTab8PullVideos').onclick = function () {
          var b = this; b.disabled = true; b.textContent = 'Đang đồng bộ...';
          pullVideosFromSheets(false).then(function () { b.disabled = false; b.textContent = 'Đồng Bộ Video'; });
        };
        document.getElementById('btnTab8RadarHub').onclick = openRadarAndRssHubModal;
        document.getElementById('btnTab8ToggleCompare').onclick = function () { state.compareOpen = !state.compareOpen; renderCompareMatrix(); };
        document.getElementById('btnTab8CloseCompare').onclick = function () { state.compareOpen = false; renderCompareMatrix(); };
        document.getElementById('btnTab8AiPickBest').onclick = function () { runAiPickBestOrLearningPath('best'); };
        document.getElementById('btnTab8AiLearningPath').onclick = function () { runAiPickBestOrLearningPath('path'); };
        document.getElementById('btnTab8PickTop3Cmp').onclick = function () {
          var ranked = state.filteredVideos.slice().sort(function (a, b) { return computeVideoIntelProfile(b).signalScore - computeVideoIntelProfile(a).signalScore; }).slice(0, 3);
          state.checkedIds = {};
          ranked.forEach(function (v) { state.checkedIds[v.VideoUUID] = true; });
          state.compareOpen = true;
          render();
        };
        document.getElementById('tab8SortSelect').onchange = function () { state.page = 1; render(); };

        var ifBar = document.getElementById('tab8IntelFilterBar');
        if (ifBar) {
          var ifChips = ifBar.querySelectorAll('[data-t8-if]');
          for (var ii = 0; ii < ifChips.length; ii++) {
            ifChips[ii].onclick = function () {
              var k = this.getAttribute('data-t8-if');
              state.intelFilters[k] = !state.intelFilters[k];
              this.classList.toggle('on', Boolean(state.intelFilters[k]));
              state.page = 1;
              render();
            };
          }
        }
        document.getElementById('btnTab8PasteJson').onclick = openPasteVideoJsonModal;
        document.getElementById('btnTab8SaveCurrentRadar').onclick = saveCurrentSearchAsRadar;
        document.getElementById('btnTab8ImportPending').onclick = function () {
          loadPendingVideos();
          if (state.pendingVideoItems.length === 0) return MOD_01_CORE_UTILS.AppToast.show('Hộp chờ Video đang trống.', 'info');
          var toImport = state.pendingVideoItems.slice();
          MOD_02_STORAGE_ADAPTER.bulkPut('video_vault', toImport).then(function () {
            state.pendingVideoItems = [];
            savePendingVideos();
            MOD_01_CORE_UTILS.AppToast.show('Đã nạp +' + toImport.length + ' Video từ Tab 2 vào Tab 8!', 'ok');
            reload();
            MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
          });
        };
        document.getElementById('btnTab8ClearPending').onclick = function () {
          state.pendingVideoItems = [];
          savePendingVideos();
          renderPendingVideosStrip();
          MOD_01_CORE_UTILS.AppToast.show('Đã xóa sạch Hộp Chờ Video.', 'info');
        };
        MOD_01_CORE_UTILS.EventBus.on('REGISTER_PENDING_VIDEOS', function (payload) {
          if (payload && Array.isArray(payload.items)) registerIncomingPendingVideos(payload.items);
        });
        document.getElementById('btnTab8PurgeTrial').onclick = openPurgeTab8TrialModal;

        document.getElementById('t8LiteNoThumb').onchange = function () {
          state.liteNoThumb = Boolean(this.checked);
          MOD_01_CORE_UTILS.safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.TAB8_LITE_NO_THUMB, state.liteNoThumb ? '1' : '0');
          render();
        };
        document.getElementById('tab8NegKwInput').oninput = function () { state.page = 1; render(); };
        document.getElementById('tab8ViewFilterSel').onchange = function () { state.viewFilter = this.value; state.page = 1; render(); };
        document.getElementById('btnTab8Prev').onclick = function () { if (state.page > 1) { state.page--; render(); } };
        document.getElementById('btnTab8Next').onclick = function () { state.page++; render(); };

        // Tick Trang Nay / Tick Tat Ca / Bo Chon
        document.getElementById('btnTab8TickPage').onclick = function () {
          var startIdx = (state.page - 1) * MOD_00_CONFIG.PAGE_SIZE;
          state.filteredVideos.slice(startIdx, startIdx + MOD_00_CONFIG.PAGE_SIZE).forEach(function (v) { state.checkedIds[v.VideoUUID] = true; });
          render();
        };
        document.getElementById('btnTab8TickAll').onclick = function () {
          state.filteredVideos.forEach(function (v) { state.checkedIds[v.VideoUUID] = true; });
          render();
        };
        document.getElementById('btnTab8UntickAll').onclick = function () {
          state.checkedIds = {};
          render();
        };

        document.getElementById('btnTab8SavePcAndDrive').onclick = function () { executeBatchSaveAndUpload(getCheckedVideosList(), true, true); };
        document.getElementById('btnTab8UploadDriveOnly').onclick = function () { executeBatchSaveAndUpload(getCheckedVideosList(), false, true); };
        document.getElementById('btnTab8SavePcOnly').onclick = function () { executeBatchSaveAndUpload(getCheckedVideosList(), true, false); };
        var bColabB = document.getElementById('btnTab8ColabCloudBatch');
        if (bColabB) bColabB.onclick = function () { downloadColabCloudNotebookForVideos(getCheckedVideosList()); };
        var bRawLnkB = document.getElementById('btnTab8CopyRawLinksBatch');
        if (bRawLnkB) bRawLnkB.onclick = function () { copyRawVideoLinksForNotebookLm(getCheckedVideosList()); };
        document.getElementById('btnTab8CopyNblmBatch').onclick = openNotebookLmAutoBatcherModal;
        document.getElementById('btnTab8SynthMulti').onclick = openMultiVideoSynthesisModal;
        document.getElementById('btnTab8WhisperBat').onclick = function () {
          var picked = getCheckedVideosList();
          if (picked.length === 0) return MOD_01_CORE_UTILS.AppToast.show('Hãy tick ít nhất 1 video để sinh file .BAT MP3 + Faster-Whisper!', 'warn');
          var topic = (document.getElementById('tab8TopicFolderInp') && document.getElementById('tab8TopicFolderInp').value) || '01_Vibe_Code_Workflow';
          var wb = buildLocalWhisperBat(picked, topic);
          triggerTextDownload(wb.fileName, wb.content, 'text/plain;charset=utf-8');
          MOD_01_CORE_UTILS.AppToast.show('Đã tải file ' + wb.fileName + ' (tải MP3 + tự bóc băng Faster-Whisper)!', 'ok');
        };
        document.getElementById('btnTab8ToolsHub').onclick = openTab8ToolsAndScaleModal;
      }

      return {
        init: function () { bindControls(); setupTab8LiveAutoSyncHooks(); return reload(); },
        isVideoBrandNew: isVideoBrandNew,
        markVideosAsFreshNew: markVideosAsFreshNew,
        reload: reload,
        setSearch: setSearch,
        computeDurationBoundsSec: computeDurationBoundsSec,
        buildLocalYtDlpBat: buildLocalYtDlpBat,
        sanitizeDurationLabel: sanitizeDurationLabel,
        extractDriveFolderIdClient: extractDriveFolderIdClient,
        buildColabCloudArchiveNotebook: buildColabCloudArchiveNotebook,
        buildZeroDiskRcloneBat: buildZeroDiskRcloneBat,
        buildNotebookLmDeepDiveMasterPrompt: buildNotebookLmDeepDiveMasterPrompt,
        PRESET_TOPICS: PRESET_TOPICS,
        pullVideosFromSheets: pullVideosFromSheets,
        normalizeVideoEntryFromUrl: normalizeVideoEntryFromUrl,
        normalizeRssChannelInput: normalizeRssChannelInput,
        parseVideoChapters: parseVideoChapters,
        computeVideoIntelProfile: computeVideoIntelProfile,
        splitVideosIntoNotebookLmBatches: splitVideosIntoNotebookLmBatches,
        buildLocalWhisperBat: buildLocalWhisperBat,
        buildVideosCsvText: buildVideosCsvText,
        buildNeonPgvectorScaleSql: buildNeonPgvectorScaleSql
      };
    })();
    /* === MODULE MOD_14_TAB8_VIDEO_RADAR END === */
