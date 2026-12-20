// 9. شاشة النتائج والشهادات
// نسبة النجاح التي تُستحق بها شهادة الشكر والتقدير (وما دونها شهادة مشاركة)
const PASS_PERCENT = 60;
function showResults() {
    stopTimer();
    playTone('finish');
    hideAllScreens();
    document.getElementById('resultScreen').classList.remove('hidden');

    const total = currentQuizQuestions.length || 1;
    const percent = Math.round((score / total) * 100);
    const passed = percent >= PASS_PERCENT;
    // سلّم التقدير المعتمد: ممتاز 90 فأعلى، جيد جداً 80، جيد 70، مقبول 60، وما دونها يحتاج إلى مراجعة
    let rank = 'يحتاج إلى مراجعة';
    let badge = 'seedling';
    if (percent >= 90) { rank = 'ممتاز'; badge = 'trophy'; }
    else if (percent >= 80) { rank = 'جيد جداً'; badge = 'medal'; }
    else if (percent >= 70) { rank = 'جيد'; badge = 'award'; }
    else if (percent >= 60) { rank = 'مقبول'; badge = 'star'; }

    setIcon(document.getElementById('resultBadgeIcon'), badge);
    document.getElementById('resultTitle').textContent = `أتممت: ${currentQuizTitle}`;
    document.getElementById('finalScoreText').textContent = `${score} من ${total}`;
    document.getElementById('finalPercentText').textContent = `${percent}%`;
    document.getElementById('finalRankText').textContent = rank;
    document.getElementById('resultSubtitle').textContent = passed
        ? 'أحسنت! اجتزت الاختبار، وهذه حصيلة إجاباتك:'
        : `لم تبلغ نسبة النجاح (${PASS_PERCENT}٪) بعد، وهذه حصيلة إجاباتك؛ راجع ثم أعد المحاولة:`;
    document.getElementById('thanksHead').textContent = passed ? 'كلمة شكر وتهنئة من المصمم:' : 'كلمة تشجيع من المصمم:';
    document.getElementById('thanksText').textContent = passed
        ? 'مباركٌ لك اجتياز هذا الاختبار القرآني! نشكرك على حرصك واجتهادك في مدارسة كتاب الله تعالى، ونسأل الله أن يجعله شفيعاً لك يوم القيامة. يمكنك الآن معاينة شهادتك أدناه وكتابة اسمك وتحميلها أو طباعتها.'
        : `بارك الله في حرصك على مدارسة كتاب الله تعالى. نسبة النجاح في المنصة ${PASS_PERCENT}٪، فراجع الأسئلة التي أخطأت فيها في قائمة المراجعة أدناه، ثم أعد الاختبار، وستنال شهادة الشكر والتقدير بإذن الله. ولك الآن شهادة مشاركة.`;
    document.getElementById('certBoxHead').textContent = passed ? 'شهادة الشكر والتقدير الفورية:' : 'شهادة المشاركة:';
    document.getElementById('certTitleDisplay').textContent = passed ? 'شهادة شكر وتقدير' : 'شهادة مشاركة';

    // التاريخ بالتقويمين: الهجري (أم القرى) والميلادي
    const d = new Date();
    let nowStr;
    try {
        const hijri = d.toLocaleDateString('ar-SA-u-ca-islamic-umalqura-nu-latn', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).replace(/\s*هـ$/, '');
        const greg = d.toLocaleDateString('ar-u-ca-gregory-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });
        nowStr = `${hijri}هـ، الموافق ${greg}م`;
    } catch (e) {
        nowStr = d.toLocaleDateString('ar-SA', { year: 'numeric', month: 'long', day: 'numeric' });
    }
    document.getElementById('certDateDisplay').textContent = nowStr;
    document.getElementById('achCertDateDisplay').textContent = nowStr;

    const achWrapper = document.getElementById('achievementCertificateWrapper');
    if (passed && lastQuizConfig && lastQuizConfig.type === 'special' && lastQuizConfig.specialKey === 'grand_all') {
        achWrapper.classList.remove('hidden');
        renderGrandBreakdownCertificate();
    } else {
        achWrapper.classList.add('hidden');
    }

    updateLiveCertificate();

    const reviewList = document.getElementById('reviewList');
    reviewList.innerHTML = userAnswers.map((ans, idx) => `
        <div class="p-3 rounded-xl border ${ans.isCorrect ? 'border-emerald-200 bg-emerald-50/50' : 'border-rose-200 bg-rose-50/50'} text-xs sm:text-sm">
            <div class="font-bold text-slate-800 mb-1">${idx + 1}. ${ans.question}</div>
            <div class="text-xs ${ans.isCorrect ? 'text-emerald-800' : 'text-rose-800'} font-bold">
                إجابتك: ${ans.selectedText} ${ans.isCorrect ? '✓' : `• الصواب: ${ans.correctText}`}
            </div>
        </div>
    `).join('');

    const nextBtn = document.getElementById('nextStageBtn');
    const canGoNext = (lastQuizConfig && (
        (lastQuizConfig.type === 'juz' && lastQuizConfig.juzNum < 30) ||
        (lastQuizConfig.type === 'hidayat_juz' && lastQuizConfig.juzNum < 30) ||
        (lastQuizConfig.type === 'surah' && lastQuizConfig.surahNum < 114) ||
        (lastQuizConfig.type === 'cumulative' && lastQuizConfig.levelId < cumulativeLevels.length)
    ));
    nextBtn.classList.toggle('hidden', !canGoNext || !passed);

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderGrandBreakdownCertificate() {
    const sections = [
        { key: 'ayahs', label: 'الآيات والسور (114 سورة)' },
        { key: 'asbab', label: 'أسباب النزول' },
        { key: 'stories', label: 'قصص القرآن' },
        { key: 'tajweed', label: 'أحكام التجويد' },
        { key: 'meanings', label: 'معاني الكلمات' },
        { key: 'parables', label: 'الأمثال القرآنية' },
        { key: 'mutashabihat', label: 'متشابهات القرآن' }
    ];
    const grid = document.getElementById('achCertBreakdownGrid');
    if (!grid) return;
    grid.innerHTML = sections.map(sec => {
        const items = userAnswers.filter(a => a.grandSection === sec.key);
        const secTotal = items.length || 1;
        const secCorrect = items.filter(a => a.isCorrect).length;
        const secPct = Math.round((secCorrect / secTotal) * 100);
        return `
            <div class="p-2.5 rounded-xl bg-white border border-emerald-200 flex items-center justify-between text-xs">
                <span class="font-bold text-slate-800">${sec.label}</span>
                <span class="font-extrabold text-emerald-800">${secCorrect}/${items.length} (${secPct}%)</span>
            </div>
        `;
    }).join('');
}

function updateLiveCertificate() {
    const rawName = (document.getElementById('studentNameInput').value || '').trim();
    const displayName = rawName || 'طالب العلم الكريم';
    const total = currentQuizQuestions.length || 1;
    const percent = Math.round((score / total) * 100);

    document.getElementById('certStudentNameDisplay').textContent = displayName;
    document.getElementById('achCertStudentNameDisplay').textContent = displayName;
    document.getElementById('certDetailsDisplay').textContent = percent >= PASS_PERCENT
        ? `وذلك لاجتيازه بنجاح اختبار «${currentQuizTitle}» وحصوله على درجة (${score} من ${total}) بنسبة (${percent}٪). سائلين الله أن ينفعه بما علّمه ويزيده علماً وهدى.`
        : `وذلك لمشاركته في اختبار «${currentQuizTitle}» وحصوله على درجة (${score} من ${total}) بنسبة (${percent}٪)، سائلين الله أن يوفقه لمواصلة المراجعة وبلوغ درجة النجاح.`;
}

function restartSameSettings() {
    if (!lastQuizConfig) {
        goHome();
        return;
    }
    if (lastQuizConfig.type === 'surah') startSurahQuiz(lastQuizConfig.surahNum);
    else if (lastQuizConfig.type === 'juz') startJuzQuiz(lastQuizConfig.juzNum);
    else if (lastQuizConfig.type === 'hidayat_juz') {
        activeHidayatJuz = lastQuizConfig.juzNum;
        startCurrentHidayatJuzQuiz();
    }
    else if (lastQuizConfig.type === 'hidayat_all') startAllHidayatQuiz();
    else if (lastQuizConfig.type === 'cumulative') startCumulativeQuiz(lastQuizConfig.levelId);
    else if (lastQuizConfig.type === 'asbab') startAsbabQuiz(lastQuizConfig.levelId);
    else if (lastQuizConfig.type === 'stories') startStoriesQuiz(lastQuizConfig.levelId);
    else if (lastQuizConfig.type === 'tajweed') startTajweedQuiz(lastQuizConfig.level);
    else if (lastQuizConfig.type === 'meanings_juz') startMeaningsJuzQuiz(lastQuizConfig.juzNum);
    else if (lastQuizConfig.type === 'mutashabihat_juz') startMutashabihatJuzQuiz(lastQuizConfig.juzNum);
    else if (lastQuizConfig.type === 'mutashabihat_all') startMutashabihatAllQuiz();
    else if (lastQuizConfig.type === 'special') startSpecialQuiz(lastQuizConfig.specialKey);
    else goHome();
}

function goToNextStage() {
    if (!lastQuizConfig) return;
    if (lastQuizConfig.type === 'juz' && lastQuizConfig.juzNum < 30) {
        startJuzQuiz(lastQuizConfig.juzNum + 1);
    } else if (lastQuizConfig.type === 'hidayat_juz' && lastQuizConfig.juzNum < 30) {
        activeHidayatJuz = lastQuizConfig.juzNum + 1;
        startCurrentHidayatJuzQuiz();
    } else if (lastQuizConfig.type === 'surah' && lastQuizConfig.surahNum < 114) {
        startSurahQuiz(lastQuizConfig.surahNum + 1);
    } else if (lastQuizConfig.type === 'cumulative' && lastQuizConfig.levelId < cumulativeLevels.length) {
        startCumulativeQuiz(lastQuizConfig.levelId + 1);
    }
}

