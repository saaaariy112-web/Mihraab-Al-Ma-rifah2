// 8. إطلاق الاختبارات وتحديث الشاشة
function launchQuiz(title, questions, config = null) {
    stopTimer();
    if (autoNextTimeout) clearTimeout(autoNextTimeout);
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
    document.getElementById('scoreBadge').textContent = `النقاط: ${score}`;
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
    q.options.forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'touch-target w-full text-right p-4 rounded-2xl border-2 border-slate-200 hover:border-emerald-600 hover:bg-emerald-50/50 active:scale-[0.99] font-bold text-slate-800 text-sm sm:text-base transition flex items-center gap-3';
        btn.innerHTML = `<span class="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 font-extrabold text-xs flex items-center justify-center shrink-0">${idx + 1}</span><span class="leading-snug">${opt}</span>`;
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
    if (badge) {
        if (timeLeft <= 5) {
            badge.classList.remove('bg-rose-50', 'text-rose-700', 'border-rose-200');
            badge.classList.add('bg-rose-600', 'text-white', 'border-rose-700', 'animate-pulse');
        } else {
            badge.classList.remove('bg-rose-600', 'text-white', 'border-rose-700', 'animate-pulse');
            badge.classList.add('bg-rose-50', 'text-rose-700', 'border-rose-200');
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
    scheduleNextQuestion();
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
        clickedBtn.classList.remove('border-slate-200', 'hover:border-emerald-600');
        clickedBtn.classList.add('border-emerald-600', 'bg-emerald-100', 'text-emerald-950');
    } else {
        playTone('wrong');
        clickedBtn.classList.remove('border-slate-200', 'hover:border-emerald-600');
        clickedBtn.classList.add('border-rose-600', 'bg-rose-100', 'text-rose-950');
    }

    highlightCorrectAndShowFeedback(isCorrect, isCorrect ? 'إجابة صحيحة وموفقة!' : 'إجابة غير صحيحة', q.explanation, q.options);
    scheduleNextQuestion();
}

function highlightCorrectAndShowFeedback(isCorrect, title, explanation, optionsList) {
    const q = currentQuizQuestions[currentQuestionIndex];
    const btns = document.querySelectorAll('#optionsContainer button');
    btns.forEach((b, i) => {
        b.disabled = true;
        if (i === q.answer) {
            b.classList.remove('border-slate-200');
            b.classList.add('border-emerald-600', 'bg-emerald-50', 'text-emerald-950');
        }
    });

    const box = document.getElementById('feedbackBox');
    box.classList.remove('hidden', 'bg-emerald-50', 'border-emerald-300', 'text-emerald-950', 'bg-rose-50', 'border-rose-300', 'text-rose-950');
    if (isCorrect) {
        box.classList.add('bg-emerald-50', 'border-emerald-300', 'text-emerald-950');
        document.getElementById('feedbackIcon').textContent = '✅';
    } else {
        box.classList.add('bg-rose-50', 'border-rose-300', 'text-rose-950');
        document.getElementById('feedbackIcon').textContent = '💡';
    }
    document.getElementById('feedbackTitle').textContent = title;
    document.getElementById('feedbackExplanation').textContent = `${explanation} — الصواب: (${optionsList[q.answer]}).`;
}

function scheduleNextQuestion() {
    autoNextTimeout = setTimeout(() => {
        if (currentQuestionIndex + 1 < currentQuizQuestions.length) {
            currentQuestionIndex++;
            renderQuestion();
        } else {
            showResults();
        }
    }, 1900);
}

