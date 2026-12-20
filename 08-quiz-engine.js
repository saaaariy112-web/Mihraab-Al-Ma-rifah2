// 8. إطلاق الاختبارات وتحديث الشاشة
function launchQuiz(title, questions, config = null) {
    stopTimer();
    if (autoNextTimeout) clearTimeout(autoNextTimeout);
    if (typeof autoNextTick !== 'undefined' && autoNextTick) clearInterval(autoNextTick);
    currentQuizTitle = title;
    currentQuizQuestions = questions;
    currentQuestionIndex = 0;
    score = 0;
    userAnswers = [];
    lastQuizConfig = config;

    hideAllScreens();
    document.getElementById('quizScreen').classList.remove('hidden');
    document.getElementById('quizModeTitle').textContent = title;
    renderQuestion();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderQuestion() {
    isAnswered = false;
    const q = currentQuizQuestions[currentQuestionIndex];
    const total = currentQuizQuestions.length;

    document.getElementById('questionCounter').textContent = `${currentQuestionIndex + 1} من ${total}`;
    document.getElementById('scoreBadge').textContent = `${score}`;
    document.getElementById('progressBar').style.width = `${Math.round(((currentQuestionIndex + 1) / total) * 100)}%`;
    document.getElementById('questionCategoryTag').textContent = q.tag || 'اختبار قرآني';
    document.getElementById('questionText').textContent = q.question;

    const verseBox = document.getElementById('verseBox');
    if (q.verse) {
        verseBox.classList.remove('hidden');
        document.getElementById('verseText').textContent = q.verse;
    } else {
        verseBox.classList.add('hidden');
    }

    document.getElementById('feedbackBox').classList.add('hidden');

    const optionsContainer = document.getElementById('optionsContainer');
    optionsContainer.innerHTML = '';
    // خط المصحف للخيارات القرآنية فقط (أسئلة «أكمل الآيات»)، وخط واضح لبقية الأسئلة
    optionsContainer.classList.toggle('mh-opts-quran', (/^أكمل/.test(q.question || '') || q.category === 'mutashabihat') && !q.options.some(o => /[()]/.test(String(o))));
    q.options.forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'mh-opt';
        btn.innerHTML = `<span class="mh-opt-key">${['أ', 'ب', 'ج', 'د', 'هـ', 'و'][idx] || idx + 1}</span><span class="mh-opt-txt">${opt}</span>`;
        btn.onclick = () => selectAnswer(idx, btn);
        optionsContainer.appendChild(btn);
    });

    startQuestionTimer();
}

function startQuestionTimer() {
    stopTimer();
    timeLeft = selectedTimePerQuestion;
    updateTimerDisplay();
    timerInterval = setInterval(() => {
        timeLeft--;
        updateTimerDisplay();
        if (timeLeft > 0 && timeLeft <= 5) playWarningBell(timeLeft);
        if (timeLeft <= 0) {
            stopTimer();
            handleTimeOut();
        }
    }, 1000);
}

function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

function updateTimerDisplay() {
    const badge = document.getElementById('timerBadge');
    const text = document.getElementById('timerText');
    if (text) text.textContent = `${timeLeft} ث`;
    if (badge) badge.style.setProperty('--p', Math.max(0, Math.min(100, Math.round(timeLeft / (selectedTimePerQuestion || 20) * 100))));
    if (badge) {
        if (timeLeft <= 5) {
            badge.classList.add('is-urgent');
        } else {
            badge.classList.remove('is-urgent');
        }
    }
}

function handleTimeOut() {
    if (isAnswered) return;
    isAnswered = true;
    const q = currentQuizQuestions[currentQuestionIndex];
    userAnswers.push({
        question: q.question,
        selectedText: 'انتهى الوقت',
        correctText: q.options[q.answer],
        isCorrect: false,
        explanation: q.explanation,
        grandSection: q.grandSection || null
    });
    playTone('wrong');
    highlightCorrectAndShowFeedback(false, 'انتهى الوقت المحدد للسؤال!', q.explanation, q.options);
    scheduleNextQuestion(false);
}

function selectAnswer(selectedIdx, clickedBtn) {
    if (isAnswered) return;
    isAnswered = true;
    stopTimer();

    const q = currentQuizQuestions[currentQuestionIndex];
    const isCorrect = selectedIdx === q.answer;
    if (isCorrect) score++;

    userAnswers.push({
        question: q.question,
        selectedText: q.options[selectedIdx],
        correctText: q.options[q.answer],
        isCorrect: isCorrect,
        explanation: q.explanation,
        grandSection: q.grandSection || null
    });

    if (isCorrect) {
        playTone('correct');
        clickedBtn.classList.add('is-picked', 'is-correct');
    } else {
        playTone('wrong');
        clickedBtn.classList.add('is-picked', 'is-wrong');
    }

    highlightCorrectAndShowFeedback(isCorrect, isCorrect ? 'إجابة صحيحة وموفقة!' : 'إجابة غير صحيحة', q.explanation, q.options);
    scheduleNextQuestion(isCorrect);
}

function highlightCorrectAndShowFeedback(isCorrect, title, explanation, optionsList) {
    const q = currentQuizQuestions[currentQuestionIndex];
    const btns = document.querySelectorAll('#optionsContainer button');
    btns.forEach((b, i) => {
        b.disabled = true;
        if (i === q.answer) {
            b.classList.add('is-answer');
        }
    });

    const box = document.getElementById('feedbackBox');
    box.classList.remove('hidden', 'is-good', 'is-bad');
    if (isCorrect) {
        box.classList.add('is-good');
        setIcon(document.getElementById('feedbackIcon'), 'check');
    } else {
        box.classList.add('is-bad');
        setIcon(document.getElementById('feedbackIcon'), 'bulb');
    }
    document.getElementById('feedbackTitle').textContent = title;
    document.getElementById('feedbackExplanation').textContent = `${explanation} — الصواب: (${optionsList[q.answer]}).`;
}

// مهلة الانتقال: الإجابة الصحيحة ثانيتان، والخاطئة أو انتهاء الوقت 5 ثوانٍ على الأقل
// (تزيد حسب طول التعليق حتى 9 ثوانٍ) ليقرأ الطالب الإجابة الصحيحة، مع عدّ تنازلي وزر «التالي»
let autoNextTick = null;
function nextQuestionDelay(isCorrect) {
    if (isCorrect) return 2;
    const q = currentQuizQuestions[currentQuestionIndex] || {};
    const len = String(q.explanation || '').length + String((q.options || [])[q.answer] || '').length;
    return Math.min(9, 5 + Math.floor(len / 90));
}

function goNextQuestionNow() {
    if (autoNextTimeout) clearTimeout(autoNextTimeout);
    if (autoNextTick) clearInterval(autoNextTick);
    autoNextTimeout = null; autoNextTick = null;
    if (currentQuestionIndex + 1 < currentQuizQuestions.length) {
        currentQuestionIndex++;
        renderQuestion();
    } else {
        showResults();
    }
}

function scheduleNextQuestion(isCorrect) {
    if (autoNextTimeout) clearTimeout(autoNextTimeout);
    if (autoNextTick) clearInterval(autoNextTick);
    let left = nextQuestionDelay(isCorrect === true);
    const isLast = currentQuestionIndex + 1 >= currentQuizQuestions.length;
    const cnt = document.getElementById('feedbackCount');
    const skip = document.getElementById('feedbackSkip');
    if (skip) skip.textContent = isLast ? 'النتيجة ←' : 'التالي ←';
    const show = () => { if (cnt) cnt.textContent = (isLast ? 'تظهر النتيجة بعد ' : 'السؤال التالي بعد ') + left + ' ث'; };
    show();
    autoNextTick = setInterval(() => { left--; if (left > 0) show(); }, 1000);
    autoNextTimeout = setTimeout(goNextQuestionNow, left * 1000);
}



// زر «رجوع»: يعود من الاختبار (أو من شاشة النتيجة) إلى القسم الذي بدأ منه الطالب
function quizBack(fromHistory) {
    stopTimer();
    if (fromHistory !== true) { try { if (history.state && history.state.mhQuiz) history.back(); } catch (e) {} }
    if (autoNextTimeout) clearTimeout(autoNextTimeout);
    if (autoNextTick) clearInterval(autoNextTick);
    const c = lastQuizConfig || {};
    const routes = {
        surah: () => openSurahSelector(),
        juz: () => openJuzSelector(),
        cumulative: () => openCumulativeSelector(),
        asbab: () => openAsbabSelector(),
        stories: () => openStoriesSelector(),
        tajweed: () => openTajweedSelector(),
        meanings_juz: () => openMeaningsSelector(),
        mutashabihat_juz: () => openMutashabihatSelector(),
        mutashabihat_all: () => openMutashabihatSelector(),
        hidayat_juz: () => openHidayatSelector(c.juzNum),
        hidayat_all: () => openHidayatSelector()
    };
    (routes[c.type] || goHome)();
}

// زر الرجوع في الجوال والمتصفح: يرجع من الاختبار إلى قسمه بدل الخروج من المنصة
(function setupBackButton() {
    try {
        const _launch = launchQuiz;
        launchQuiz = function (...args) {
            if (!history.state || !history.state.mhQuiz) history.pushState({ mhQuiz: 1 }, '');
            return _launch.apply(this, args);
        };
        window.addEventListener('popstate', () => {
            const q = document.getElementById('quizScreen');
            const r = document.getElementById('resultScreen');
            if ((q && !q.classList.contains('hidden')) || (r && !r.classList.contains('hidden'))) quizBack(true);
        });
    } catch (e) {}
})();
