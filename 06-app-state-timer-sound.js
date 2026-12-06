// 6. حالة التطبيق وإدارة المؤقت والصوت
let soundEnabled = true;
let selectedTimePerQuestion = 20;
let timerInterval = null;
let timeLeft = 20;
let autoNextTimeout = null;

let currentQuizTitle = '';
let currentQuizQuestions = [];
let currentQuestionIndex = 0;
let score = 0;
let userAnswers = [];
let isAnswered = false;
let lastQuizConfig = null;

document.querySelectorAll('.time-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        selectedTimePerQuestion = parseInt(btn.getAttribute('data-time'), 10);
        document.querySelectorAll('.time-btn').forEach(b => {
            b.classList.remove('border-amber-500', 'bg-amber-100', 'text-amber-950');
            b.classList.add('border-slate-200', 'bg-white', 'text-slate-700');
        });
        btn.classList.remove('border-slate-200', 'bg-white', 'text-slate-700');
        btn.classList.add('border-amber-500', 'bg-amber-100', 'text-amber-950');
        if (!isAnswered && !document.getElementById('quizScreen').classList.contains('hidden')) {
            startQuestionTimer();
        }
    });
});

function toggleSound() {
    soundEnabled = !soundEnabled;
    document.getElementById('soundIcon').textContent = soundEnabled ? '🔊' : '🔇';
    document.getElementById('soundText').textContent = soundEnabled ? 'الصوت مفعل' : 'الصوت مكتوم';
}

function playTone(type) {
    if (!soundEnabled || typeof Tone === 'undefined') return;
    try {
        if (Tone.context.state !== 'running') Tone.start();
        const synth = new Tone.Synth().toDestination();
        const now = Tone.now() + 0.01;
        if (type === 'correct') {
            synth.triggerAttackRelease('C5', '16n', now);
            synth.triggerAttackRelease('E5', '16n', now + 0.09);
            synth.triggerAttackRelease('G5', '8n', now + 0.18);
        } else if (type === 'wrong') {
            synth.triggerAttackRelease('E3', '8n', now);
            synth.triggerAttackRelease('C3', '4n', now + 0.13);
        } else if (type === 'finish') {
            synth.triggerAttackRelease('C5', '16n', now);
            synth.triggerAttackRelease('E5', '16n', now + 0.1);
            synth.triggerAttackRelease('G5', '16n', now + 0.2);
            synth.triggerAttackRelease('C6', '4n', now + 0.3);
        }
        setTimeout(() => {
            try { synth.dispose(); } catch (err) {}
        }, 1000);
    } catch (e) {}
}

function hideAllScreens() {
    const screens = ['startScreen', 'juzScreen', 'cumulativeScreen', 'asbabScreen', 'tajweedScreen', 'surahScreen', 'meaningsScreen', 'mutashabihatScreen', 'hidayatScreen', 'quizScreen', 'resultScreen'];
    screens.forEach(id => document.getElementById(id).classList.add('hidden'));
    document.getElementById('headerHomeBtn').classList.remove('hidden');
    document.getElementById('headerHomeBtn').classList.add('flex');
}

function goHome() {
    stopTimer();
    if (autoNextTimeout) clearTimeout(autoNextTimeout);
    hideAllScreens();
    document.getElementById('startScreen').classList.remove('hidden');
    document.getElementById('headerHomeBtn').classList.add('hidden');
    document.getElementById('headerHomeBtn').classList.remove('flex');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

