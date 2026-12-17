// 11. تصدير ملفات PDF والطباعة
function exportHtmlElementToPDF(element, filename) {
    if (typeof html2pdf === 'undefined') {
        showToast('جاري فتح نافذة الطباعة...', '🖨️', 2000);
        const printArea = document.getElementById('printArea');
        printArea.innerHTML = element.outerHTML;
        window.print();
        return;
    }
    showToast('جاري تجهيز ملف PDF...', '📥', 0);
    const wrapper = document.createElement('div');
    wrapper.style.direction = 'rtl';
    wrapper.style.fontFamily = 'Tajawal, sans-serif';
    wrapper.appendChild(element.cloneNode(true));
    html2pdf().set({
        margin: 10,
        filename: filename,
        image: { type: 'jpeg', quality: 0.96 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    }).from(wrapper).save().then(() => {
        hideToast();
        showToast('تم تحميل ملف PDF بنجاح!', '✅', 2500);
    }).catch(() => {
        hideToast();
        showToast('تعذر إنشاء ملف PDF مباشرة، يمكنك الطباعة من المتصفح.', '⚠️', 3000);
    });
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
            <div style="margin-bottom: 14px; padding: 12px; border: 1px solid #e2e8f0; border-radius: 10px; page-break-inside: avoid;">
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
    const sheet = buildQuestionsSheetElement(currentQuizTitle, currentQuizQuestions);
    exportHtmlElementToPDF(sheet, 'mihrab-quiz.pdf');
}

function downloadSurahPDF(surahNum) {
    const s = getSurahByNum(surahNum);
    const qs = buildSurahDynamicQuestions(s, getSurahQuizSize(s));
    exportHtmlElementToPDF(buildQuestionsSheetElement(`أسئلة سورة ${s.name}`, qs), `surah-${surahNum}.pdf`);
}

function downloadJuzPDF(juzNum) {
    const j = juzData.find(x => x.num === juzNum) || juzData[0];
    const qs = buildJuzQuestions(juzNum, 15);
    exportHtmlElementToPDF(buildQuestionsSheetElement(`أسئلة ${j.name}`, qs), `juz-${juzNum}.pdf`);
}

function downloadCumulativePDF(levelId) {
    const lvl = cumulativeLevels.find(x => x.id === levelId) || cumulativeLevels[0];
    const qs = buildCumulativeQuestions(lvl).slice(0, 20);
    exportHtmlElementToPDF(buildQuestionsSheetElement(`${lvl.title} — نموذج أسئلة`, qs), `cumulative-${levelId}.pdf`);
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
        title = 'أسئلة أسباب النزول (روايات الصحيحين)';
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
        title = 'أسئلة القصص في القرآن الكريم';
        qs = verifiedQuestionsBank.filter(q => q.category === 'stories');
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
    exportHtmlElementToPDF(buildQuestionsSheetElement(title, qs), `mihrab-${sectionKey}${juzNum ? '-juz' + juzNum : ''}.pdf`);
}

function downloadCertificatePDF() {
    updateLiveCertificate();
    const certEl = document.getElementById('liveCertificateBox');
    exportHtmlElementToPDF(certEl, 'certificate-mihrab.pdf');
}

function downloadAchievementCertificatePDF() {
    updateLiveCertificate();
    const achEl = document.getElementById('liveAchievementCertificateBox');
    exportHtmlElementToPDF(achEl, 'achievement-certificate-mihrab.pdf');
}

function printCertificateDirect() {
    updateLiveCertificate();
    const certEl = document.getElementById('liveCertificateBox');
    const printArea = document.getElementById('printArea');
    printArea.innerHTML = certEl.outerHTML;
    window.print();
}
