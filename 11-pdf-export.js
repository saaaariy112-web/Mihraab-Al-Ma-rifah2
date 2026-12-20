// 11. تصدير ملفات PDF والطباعة
// تصدير الأسئلة PDF (الإصدار 1.17): تُرسم صفحات A4 مباشرة على لوحة رسم (Canvas) بخطوط المنصة ثم تُجمع في ملف PDF.
// لا تصوير للصفحة (html2canvas)؛ فالنص العربي يُرسم بمحرّك المتصفح نفسه صحيحَ الاتجاه، ويعمل في الجوال والكمبيوتر
// مهما كبر الملف (الاختبار الجامع 600 سؤال)
function exportHtmlElementToPDF(element, filename) {
    // احتياط: الطباعة من المتصفح
    showToast('جاري فتح نافذة الطباعة...', '🖨️', 2000);
    const printArea = document.getElementById('printArea');
    printArea.innerHTML = element.outerHTML;
    window.print();
}

async function exportQuestionsPDF(title, questions, filename) {
    if (typeof html2pdf === 'undefined') { exportHtmlElementToPDF(buildQuestionsSheetElement(title, questions), filename); return; }
    showToast('جاري تجهيز ملف PDF...', '📥', 0);
    try {
        await loadCertFonts();
        const W = 1240, H = 1754, M = 72, CW = W - 2 * M, BOTTOM = H - 90;
        const TJ = '"Tajawal", "Amiri", "Segoe UI", Tahoma, sans-serif', AM = '"Amiri", "Traditional Arabic", serif';
        const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
        const ctx = cv.getContext('2d'); ctx.direction = 'rtl'; ctx.textBaseline = 'alphabetic';
        const pdf = await html2pdf().set({ margin: 0, jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' } }).from('<div style="height:1px"></div>', 'string').toPdf().get('pdf');
        // الملفات الكبيرة (أكثر من 300 عنصر): ضغط أعلى وبطاقات مختصرة حتى يبقى حجم الملف مناسباً للجوال
        const BIG = questions.length > 300;
        let pages = 0, y = M;
        const newPage = () => { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H); y = M; };
        const flush = () => {
            if (pages > 0) pdf.addPage();
            pdf.addImage(cv.toDataURL('image/jpeg', BIG ? 0.68 : 0.86), 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
            pages++;
        };
        const wrap = (text, font, maxW) => { ctx.font = font; return certWrap(ctx, String(text || ''), maxW); };
        newPage();
        // رأس الملف
        ctx.textAlign = 'right';
        ctx.fillStyle = '#b45309'; ctx.font = `700 24px ${TJ}`; ctx.fillText('منصة مِحراب المعرفة • الشيخ سارية عبدالله المكي', W - M, y + 24); y += 40;
        wrap(title, `800 38px ${TJ}`, CW).forEach(l => { ctx.fillStyle = '#064e3b'; ctx.font = `800 38px ${TJ}`; ctx.fillText(l, W - M, y + 38); y += 54; });
        ctx.fillStyle = '#475569'; ctx.font = `400 22px ${TJ}`; ctx.fillText(`عدد العناصر: ${questions.length}`, W - M, y + 22); y += 40;
        ctx.fillStyle = '#065f46'; ctx.fillRect(M, y, CW, 5); y += 26;
        const PAD = 22, IW = CW - 2 * PAD;
        for (let i = 0; i < questions.length; i++) {
            if (questions.length > 40 && i % 40 === 0) { hideToast(); showToast(`جاري تجهيز ملف PDF... ${Math.round(i * 100 / questions.length)}٪`, '📥', 0); await new Promise(r => setTimeout(r, 0)); }
            const q = questions[i];
            // أسطر البطاقة: [نص، خط، لون، ارتفاع السطر]
            const L = [];
            const add = (text, font, color, lh) => wrap(text, font, IW).forEach(t => L.push([t, font, color, lh]));
            add(`${i + 1}. ${q.question}`, `800 26px ${TJ}`, '#0f172a', 42);
            if (q.verse && !(BIG && q.category === 'meanings')) add(q.verse, `400 30px ${AM}`, '#065f46', 50);
            if (q.sheetNotes) q.sheetNotes.forEach(t => add(t, `400 21px ${TJ}`, '#334155', 34));
            else {
                if (!BIG) add('الخيارات: ' + q.options.join(' — '), `400 21px ${TJ}`, '#334155', 34);
                add('الإجابة الصحيحة: ' + q.options[q.answer], `700 22px ${TJ}`, '#047857', 36);
                if (q.source && q.explanation) add(q.explanation, `400 20px ${TJ}`, '#7f5a1c', 32);
            }
            const boxH = L.reduce((a, l) => a + l[3], 0) + 2 * PAD - 6;
            if (y + boxH > BOTTOM && y > M + 1) { flush(); newPage(); }
            if (boxH <= BOTTOM - M) {
                certRoundRect(ctx, M, y, CW, boxH, 16); ctx.fillStyle = '#ffffff'; ctx.fill();
                ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2; ctx.stroke();
                let ty = y + PAD;
                L.forEach(([t, f, c, lh]) => { ctx.font = f; ctx.fillStyle = c; ctx.textAlign = 'right'; ctx.fillText(t, W - M - PAD, ty + lh * 0.72); ty += lh; });
                y += boxH + 16;
            } else {
                // بطاقة أطول من صفحة (نادر جداً): تُكتب أسطرها متتابعة على الصفحات
                for (const [t, f, c, lh] of L) {
                    if (y + lh > BOTTOM) { flush(); newPage(); }
                    ctx.font = f; ctx.fillStyle = c; ctx.textAlign = 'right'; ctx.fillText(t, W - M - PAD, y + lh * 0.72); y += lh;
                }
                y += 16;
            }
        }
        flush();
        const n = pdf.internal.getNumberOfPages();
        for (let k = 1; k <= n; k++) { pdf.setPage(k); pdf.setFontSize(9); pdf.setTextColor(120); pdf.text(`${k} / ${n}`, 105, 291, { align: 'center' }); }
        if (window.__mhPdfHook) window.__mhPdfHook(pdf); else pdf.save(filename);
        hideToast();
        showToast('تم تحميل ملف PDF بنجاح!', '✅', 2500);
    } catch (e) {
        if (window.__mhPdfHook) { window.__mhPdfErr = String(e && e.stack || e); window.__mhPdfHook(null); }
        hideToast();
        showToast('تعذر إنشاء ملف PDF مباشرة، سنفتح نافذة الطباعة.', '⚠️', 3000);
        exportHtmlElementToPDF(buildQuestionsSheetElement(title, questions), filename);
    }
}

function buildQuestionsSheetElement(title, questions) {
    const box = document.createElement('div');
    box.style.padding = '20px';
    box.style.background = '#ffffff';
    box.style.color = '#0f172a';
    box.style.textAlign = 'right';
    box.innerHTML = `
        <div style="border-bottom: 3px solid #065f46; padding-bottom: 12px; margin-bottom: 18px;">
            <div style="font-size: 12px; color: #b45309; font-weight: bold;">منصة مِحراب المعرفة • الشيخ سارية عبدالله المكي</div>
            <h2 style="font-size: 20px; font-weight: 800; color: #064e3b; margin: 4px 0;">${title}</h2>
            <div style="font-size: 12px; color: #475569;">عدد العناصر: ${questions.length}</div>
        </div>
        ${questions.map((q, i) => `
            <div style="margin-bottom: 14px; padding: 12px; border: 1px solid #e2e8f0; border-radius: 10px; page-break-inside: avoid; break-inside: avoid;">
                <div style="font-weight: 800; font-size: 14px; margin-bottom: 6px;">${i + 1}. ${q.question}</div>
                ${q.verse ? `<div style="font-family: 'Amiri', serif; font-size: 16px; color: #065f46; margin-bottom: 6px;">${q.verse}</div>` : ''}
                ${q.sheetNotes ? q.sheetNotes.map(t => `<div style="font-size: 12px; color: #334155; margin-top: 4px;">${t}</div>`).join('') : `
                <div style="font-size: 12px; color: #334155;">الخيارات: ${q.options.join(' — ')}</div>
                <div style="font-size: 12px; color: #047857; font-weight: bold; margin-top: 6px;">الإجابة الصحيحة: ${q.options[q.answer]}</div>
                ${q.source && q.explanation ? `<div style="font-size: 11px; color: #7f5a1c; margin-top: 4px;">${q.explanation}</div>` : ''}`}
            </div>
        `).join('')}
    `;
    return box;
}

function downloadCurrentQuizPDF() {
    if (!currentQuizQuestions || currentQuizQuestions.length === 0) return;
    exportQuestionsPDF(currentQuizTitle, currentQuizQuestions, 'mihrab-quiz.pdf');
}

function downloadSurahPDF(surahNum) {
    const s = getSurahByNum(surahNum);
    const qs = buildSurahDynamicQuestions(s, getSurahQuizSize(s));
    exportQuestionsPDF(`أسئلة سورة ${s.name}`, qs, `surah-${surahNum}.pdf`);
}

function downloadJuzPDF(juzNum) {
    const j = juzData.find(x => x.num === juzNum) || juzData[0];
    const qs = buildJuzQuestions(juzNum, 15);
    exportQuestionsPDF(`أسئلة ${j.name}`, qs, `juz-${juzNum}.pdf`);
}

function downloadCumulativePDF(levelId) {
    const lvl = cumulativeLevels.find(x => x.id === levelId) || cumulativeLevels[0];
    const qs = buildCumulativeQuestions(lvl).slice(0, 20);
    exportQuestionsPDF(`${lvl.title} — نموذج أسئلة`, qs, `cumulative-${levelId}.pdf`);
}

function downloadSectionPDF(sectionKey, juzNum = null) {
    let title = 'نماذج أسئلة مِحراب المعرفة';
    let qs = [];
    if (sectionKey === 'surah_all') {
        title = 'نموذج أسئلة السور القرآنية';
        qs = buildSurahDynamicQuestions(allSurahs[1], 10);
    } else if (sectionKey === 'juz_all') {
        title = 'نموذج أسئلة الأجزاء القرآنية';
        qs = buildJuzQuestions(1, 15);
    } else if (sectionKey === 'asbab_all') {
        title = 'أسئلة أسباب النزول (روايات الصحيحين والسنن)';
        qs = verifiedQuestionsBank.filter(q => q.category === 'asbab');
    } else if (sectionKey === 'tajweed_all') {
        title = 'أسئلة أحكام التجويد';
        qs = verifiedQuestionsBank.filter(q => q.category === 'tajweed');
    } else if (sectionKey === 'mutashabihat_all') {
        if (juzNum) {
            const j = juzData.find(x => x.num === juzNum) || {};
            title = `أسئلة متشابهات القرآن الكريم — ${j.name || 'الجزء ' + juzNum}`;
            qs = getVerifiedMutashabihat().filter(q => q.juz === juzNum);
        } else {
            title = 'نماذج من أسئلة متشابهات القرآن الكريم (من الأجزاء الثلاثين)';
            qs = pickSpreadByJuz(getVerifiedMutashabihat(), 60).sort((a, b) => a.juz - b.juz);
        }
    } else if (sectionKey === 'meanings') {
        if (juzNum) {
            const j = juzData.find(x => x.num === juzNum) || {};
            title = `أسئلة معاني كلمات القرآن الكريم — ${j.name || 'الجزء ' + juzNum}`;
            qs = getVerifiedMeanings().filter(q => q.juz === juzNum);
        } else {
            title = 'أسئلة معاني كلمات القرآن الكريم (مرتبة بحسب الأجزاء)';
            qs = getVerifiedMeanings().slice().sort((a, b) => a.juz - b.juz);
        }
    } else if (sectionKey === 'parables') {
        title = 'أسئلة الأمثال في القرآن الكريم';
        qs = verifiedQuestionsBank.filter(q => q.category === 'parables');
    } else if (sectionKey === 'stories') {
        const lvl = juzNum ? STORIES_LEVELS.find(l => l.id === juzNum) : null;
        title = lvl ? `أسئلة قصص القرآن — المستوى ${lvl.id}: ${lvl.short}` : 'أسئلة القصص في القرآن الكريم (مرتبة على المستويات الستة)';
        qs = verifiedQuestionsBank.filter(q => q.category === 'stories' && (!lvl || q.level === lvl.id)).slice().sort((a, b) => (a.level || 0) - (b.level || 0));
    } else if (sectionKey === 'hidayat_all') {
        title = 'موسوعة الهدايات القرآنية — معالم التدبر (الأجزاء 1 – 30)';
        qs = getAllHidayatEntries().map(h => ({
            question: `الجزء ${h.juz} • سورة ${h.surahName} (${h.ayahNum}) — ${h.topic}: ${(h.hidayatList || []).join(' | ')}`,
            verse: h.verse,
            options: [''],
            answer: 0,
            sheetNotes: [h.application ? `التطبيق العملي: ${h.application}` : '', `المصدر: ${h.source}`].filter(Boolean)
        }));
    } else if (sectionKey === 'grand_all') {
        title = 'نموذج الاختبار الجامع الشامل لكل القرآن الكريم (600 سؤال)';
        qs = buildGrandAllQuestions();
    }
    if (!qs.length) { showToast('لا توجد بعدُ أسئلة موثقة لهذا الجزء', '📝', 3500); return; }
    exportQuestionsPDF(title, qs, `mihrab-${sectionKey}${juzNum ? (sectionKey === 'stories' ? '-level' : '-juz') + juzNum : ''}.pdf`);
}

// ===== الشهادات (الإصدار 1.15): تُرسم الشهادة مباشرة على لوحة رسم (Canvas) بدقة عالية ثم توضع في ملف PDF،
// بدل تصوير الصفحة بمكتبة html2canvas التي تُخرج صفحة فارغة في كثير من الجوالات =====
const CERT_W = 2339, CERT_H = 1650; // A4 أفقي تقريباً بدقة 200 نقطة في البوصة

function certText(id) {
    const el = document.getElementById(id);
    return el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
}

async function loadCertFonts() {
    if (!document.fonts || !document.fonts.load) return;
    const want = ['700 80px Amiri', '400 60px Amiri', '800 60px Tajawal', '700 40px Tajawal', '400 40px Tajawal'];
    try {
        await Promise.race([
            Promise.all(want.map(f => document.fonts.load(f, 'بسم الله'))),
            new Promise(r => setTimeout(r, 2500))
        ]);
    } catch (e) { /* يستمر بالخط الاحتياطي */ }
}

function certWrap(ctx, text, maxW) {
    const words = String(text).split(/\s+/).filter(Boolean);
    const lines = []; let line = '';
    for (const w of words) {
        const t = line ? line + ' ' + w : w;
        if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t;
    }
    if (line) lines.push(line);
    return lines;
}

function certStar(ctx, cx, cy, r, fill, stroke) {
    ctx.save(); ctx.translate(cx, cy);
    for (let k = 0; k < 2; k++) {
        ctx.beginPath();
        for (let i = 0; i < 4; i++) {
            const a = (Math.PI / 2) * i + (k ? Math.PI / 4 : 0);
            const x = Math.cos(a) * r, y = Math.sin(a) * r;
            i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
        ctx.lineWidth = 4; ctx.strokeStyle = stroke; ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(0, 0, r * 0.32, 0, Math.PI * 2); ctx.fillStyle = stroke; ctx.fill();
    ctx.restore();
}

function certRoundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
}

// kind: 'main' شهادة الاختبار، 'ach' شهادة الإنجاز التفصيلية للاختبار الجامع
async function drawCertificateCanvas(kind) {
    updateLiveCertificate();
    await loadCertFonts();
    const ach = kind === 'ach';
    const green = '#064e3b', gold = '#b7791f', ink = '#1f2937', soft = '#6b7280';
    const c = document.createElement('canvas'); c.width = CERT_W; c.height = CERT_H;
    const ctx = c.getContext('2d');
    ctx.direction = 'rtl';
    const AM = '"Amiri", "Traditional Arabic", serif', TJ = '"Tajawal", "Segoe UI", Tahoma, sans-serif';
    const W = CERT_W, H = CERT_H, cx = W / 2;

    // الخلفية
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, ach ? '#ecfdf5' : '#fffbeb'); bg.addColorStop(0.55, '#ffffff'); bg.addColorStop(1, ach ? '#fffbeb' : '#fefce8');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    // الإطارات المزدوجة
    const outer = ach ? gold : green, inner = ach ? green : gold;
    ctx.strokeStyle = outer; ctx.lineWidth = 22; ctx.strokeRect(40, 40, W - 80, H - 80);
    ctx.lineWidth = 5; ctx.strokeRect(78, 78, W - 156, H - 156);
    ctx.strokeStyle = inner; ctx.lineWidth = 3; ctx.setLineDash([14, 10]); ctx.strokeRect(100, 100, W - 200, H - 200); ctx.setLineDash([]);
    [[100, 100], [W - 100, 100], [100, H - 100], [W - 100, H - 100]].forEach(([x, y]) => certStar(ctx, x, y, 46, '#fff7e0', outer));

    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    let y = 215;
    ctx.fillStyle = green; ctx.font = `700 70px ${AM}`;
    ctx.fillText('بسم الله الرحمن الرحيم', cx, y);

    // شارة المنصة
    y += 70;
    const badge = ach ? 'منصة مِحراب المعرفة • وثيقة الإنجاز القرآني الشامل' : 'منصة مِحراب المعرفة للاختبارات القرآنية';
    ctx.font = `700 38px ${TJ}`;
    const bw = ctx.measureText(badge).width + 90;
    certRoundRect(ctx, cx - bw / 2, y, bw, 72, 36); ctx.fillStyle = ach ? green : gold; ctx.fill();
    ctx.fillStyle = ach ? '#fcd34d' : '#ffffff'; ctx.fillText(badge, cx, y + 50);

    // العنوان
    y += 205;
    ctx.fillStyle = ach ? '#78350f' : '#022c22'; ctx.font = `700 ${ach ? 118 : 128}px ${AM}`;
    ctx.fillText(ach ? 'شهادة إنجاز وتفوق' : (certText('certTitleDisplay') || 'شهادة شكر وتقدير'), cx, y);

    y += 85;
    ctx.fillStyle = soft; ctx.font = `400 42px ${TJ}`;
    ctx.fillText(ach ? 'تشهد إدارة منصة مِحراب المعرفة بأن الطالب/ـة:' : 'تتشرف إدارة المنصة بمنح هذه الشهادة إلى الطالب/ـة:', cx, y);

    // الاسم
    y += 120;
    const name = certText(ach ? 'achCertStudentNameDisplay' : 'certStudentNameDisplay') || 'طالب العلم الكريم';
    ctx.fillStyle = ach ? green : '#b45309'; ctx.font = `700 96px ${AM}`;
    ctx.fillText(name, cx, y);
    const nw = Math.max(ctx.measureText(name).width + 120, 700);
    ctx.strokeStyle = ach ? '#059669' : '#d97706'; ctx.lineWidth = 4; ctx.setLineDash([16, 12]);
    ctx.beginPath(); ctx.moveTo(cx - nw / 2, y + 32); ctx.lineTo(cx + nw / 2, y + 32); ctx.stroke(); ctx.setLineDash([]);

    // النص التفصيلي
    y += 115;
    ctx.fillStyle = ink; ctx.font = `500 44px ${TJ}`;
    const body = ach ? certText('achCertSummaryDisplay') : certText('certDetailsDisplay');
    certWrap(ctx, body, 1650).forEach(l => { ctx.fillText(l, cx, y); y += 72; });

    // التقدير لمن اجتاز
    if (!ach && certText('certTitleDisplay') !== 'شهادة مشاركة' && certText('finalRankText')) {
        y += 40;
        const rk = 'بتقدير: ' + certText('finalRankText');
        ctx.font = `700 64px ${AM}`;
        const rw = ctx.measureText(rk).width + 110;
        certRoundRect(ctx, cx - rw / 2, y - 70, rw, 100, 50); ctx.fillStyle = '#fff7e0'; ctx.fill();
        ctx.strokeStyle = gold; ctx.lineWidth = 4; ctx.stroke();
        ctx.fillStyle = green; ctx.fillText(rk, cx, y);
    }

    // نسب أقسام الاختبار الجامع
    if (ach) {
        const rows = [...document.querySelectorAll('#achCertBreakdownGrid > div')].map(d => {
            const sp = d.querySelectorAll('span'); return [sp[0] ? sp[0].textContent.trim() : '', sp[1] ? sp[1].textContent.trim() : ''];
        });
        const colW = 760, rowH = 66, gap = 30, x0 = cx + colW + gap / 2; // عمودان من اليمين
        rows.forEach((r, i) => {
            const col = i % 2, row = Math.floor(i / 2);
            const rx = x0 - colW - col * (colW + gap), ry = y - 20 + row * (rowH + 14);
            certRoundRect(ctx, rx, ry, colW, rowH, 16); ctx.fillStyle = '#ffffff'; ctx.fill();
            ctx.strokeStyle = '#a7f3d0'; ctx.lineWidth = 3; ctx.stroke();
            ctx.textAlign = 'right'; ctx.fillStyle = ink; ctx.font = `700 34px ${TJ}`; ctx.fillText(r[0], rx + colW - 26, ry + 45);
            ctx.textAlign = 'left'; ctx.direction = 'ltr'; ctx.fillStyle = green; ctx.font = `800 34px ${TJ}`; ctx.fillText(r[1], rx + 26, ry + 45);
            ctx.direction = 'rtl'; ctx.textAlign = 'center';
        });
    }

    // التذييل: التاريخ والتوقيع
    const fy = H - 260;
    ctx.strokeStyle = '#e5e7eb'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(220, fy); ctx.lineTo(W - 220, fy); ctx.stroke();
    ctx.textAlign = 'right';
    ctx.fillStyle = soft; ctx.font = `400 36px ${TJ}`; ctx.fillText('تاريخ الإصدار:', W - 230, fy + 70);
    ctx.fillStyle = ink; ctx.font = `700 36px ${TJ}`;
    certWrap(ctx, certText(ach ? 'achCertDateDisplay' : 'certDateDisplay'), 900).forEach((l, i) => ctx.fillText(l, W - 230, fy + 125 + i * 52));
    ctx.textAlign = 'center';
    const sx = 560;
    ctx.fillStyle = soft; ctx.font = `400 34px ${TJ}`; ctx.fillText('إعداد وتصميم فضيلة الشيخ:', sx, fy + 65);
    ctx.fillStyle = green; ctx.font = `700 58px ${AM}`; ctx.fillText('الشيخ: سارية عبدالله المكي', sx, fy + 140);
    certStar(ctx, cx, fy + 95, 40, '#fff7e0', gold);
    return c;
}

function certFileDownload(dataUrl, filename) {
    const a = document.createElement('a'); a.href = dataUrl; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
}

async function exportCertificate(kind, filename) {
    showToast('جاري تجهيز الشهادة...', '📜', 0);
    let canvas;
    try { canvas = await drawCertificateCanvas(kind); }
    catch (e) { hideToast(); showToast('تعذر رسم الشهادة، جرّب زر الطباعة.', '⚠️', 3500); return; }
    if (typeof html2pdf === 'undefined') {
        hideToast();
        certFileDownload(canvas.toDataURL('image/png'), filename.replace(/\.pdf$/, '.png'));
        showToast('تم حفظ الشهادة صورةً عالية الدقة.', '✅', 3000);
        return;
    }
    html2pdf().set({
        margin: 0,
        filename: filename,
        image: { type: 'jpeg', quality: 0.95 },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'landscape' },
        pagebreak: { mode: [] }
    }).from(canvas, 'canvas').save().then(() => {
        hideToast(); showToast('تم تحميل الشهادة بنجاح!', '✅', 2500);
    }).catch(() => {
        hideToast();
        certFileDownload(canvas.toDataURL('image/png'), filename.replace(/\.pdf$/, '.png'));
        showToast('حُفظت الشهادة صورةً عالية الدقة.', '✅', 3000);
    });
}

function downloadCertificatePDF() { exportCertificate('main', 'شهادة-محراب-المعرفة.pdf'); }
function downloadAchievementCertificatePDF() { exportCertificate('ach', 'شهادة-الإنجاز-محراب-المعرفة.pdf'); }

async function printCertificateDirect() {
    const canvas = await drawCertificateCanvas('main');
    const printArea = document.getElementById('printArea');
    printArea.innerHTML = '<img src="' + canvas.toDataURL('image/png') + '" style="width:100%;height:auto;display:block" alt="الشهادة">';
    const img = printArea.querySelector('img');
    const go = () => setTimeout(() => window.print(), 100);
    if (img.complete) go(); else img.onload = go;
}
